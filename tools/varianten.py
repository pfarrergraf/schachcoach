#!/usr/bin/env python3
"""Nebenvarianten und Fallen zu jeder Lektionsstellung -> varianten.json (gelesen von varianten.js).

Aufruf (WSL2, aus dem Repo-Wurzelordner; node im PATH, Stockfish nativ per STOCKFISH oder .cache/engines):
  uv run --no-project --with chess python tools/varianten.py [--tiefe 18] [--prozesse 40]

Schlüssel: "<Lektions-id>:<Halbzug>" für die Hauptlinie, "<id>~<k>:<Halbzug>" für die k-te Nebenrunde (alt).
Halbzug = Index in der vollständigen Zugfolge (bei alt: Vorlauf aus der Hauptlinie plus alt.line), die Variante beginnt
in der Stellung VOR diesem Halbzug. Wert je Schlüssel: {f: Fingerabdruck der Stellung (fp), v: [Eintrag]}. Eintrag: {z, art, d, e, t?, q?, p?, g?, w?}
  z   SAN-Folge ab der Stellung (erster Zug = die Abweichung)
  art linie (anderer eigener Zug), falle (eigener Fehlzug), gegner (anderer Gegnerzug), fehler (Gegnerfehler)
  d   Unterschied zum Lektionszug in cp aus Sicht des Schülers (falle <= -150, fehler >= 150, linie >= -60)
  e   Bewertung nach dem ersten Zug der Variante, cp aus Sicht des Schülers
  t   Text aus Daten (Lektion, Repertoire-Notizen, traps.json); fehlt er, setzt varianten.js einen Standardsatz
  q   Herkunft von t: lek (Lektionstext), notiz (Repertoire-Notiz), plan (Repertoire-Plan), trap (traps.json), runde (alt.intro)
  p   Anteil bei 1200-1499 (human.json), g Anteil bei Großmeistern (elite.json)
  w   1 = wichtig: der Coach erwähnt die Variante nach dem Zug in einem Satz

Auswahl:
  Gegnerzug: die bis zu 3 häufigsten anderen Züge bei 1200-1499 (ab 8 %), der Großmeister-Hauptzug, Notizen und
  traps.json. Fortsetzung 5 Halbzüge: eigener Zug aus dem Repertoire-Baum (sonst Stockfish), Gegner nach Stockfish.
  Schülerzug: bis zu 2 Fallen (Lektions-w, Notizen, häufige Fehlzüge ab 5 % mit >= 150 cp Verlust, Widerlegung aus
  book.json) und eine gleichwertige andere Linie (ok-Zug der Lektion oder Großmeister/Menschen ab 15 %, <= 40 cp).
  Nur Repertoire-Gruppen (REP_GRUPPEN) vollständig, alle anderen Lektionen nur Fallen.
"""
import sys, os, json, re, subprocess, datetime
from multiprocessing import Pool
import chess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, '.cache')
REP_GRUPPEN = re.compile(r'^(Londoner System|Italienisch|Caro-Kann \(Schwarz|Slawisch|Sizilianisch: Beschleunigter|Übergänge)')
FALLE = 150       # so viel cp muss ein Fehlzug kosten
LINIE = 40        # automatisch gewählte andere Linie höchstens so viel schlechter (check.mjs erlaubt 60)
LINIE_OK = 60     # ok-Züge der Lektion
MIN_GEGNER = 0.08
MIN_FALLE = 0.05
MIN_LINIE = 0.15
MIN_PLY_GEGNER = 3  # 1…c5 statt 1…e5 ist eine andere Eröffnung, keine Nebenvariante
MIN_PLY_LINIE = 4
FORT = 5          # Halbzüge Fortsetzung nach der Abweichung

def fen4(b):
    return ' '.join(b.fen(en_passant='legal').split(' ')[:4])

def fp(f4):
    """Fingerabdruck der Stellung (FNV-1a, 32 Bit, Basis 36) wie fp() in varianten.js: veraltete Einträge erkennen"""
    h = 2166136261
    for ch in f4:
        h = ((h ^ ord(ch)) * 16777619) & 0xffffffff
    return b36(h)

def b36(n):
    a = '0123456789abcdefghijklmnopqrstuvwxyz'; o = ''
    while True:
        n, r = divmod(n, 36); o = a[r] + o
        if not n: return o

def key4(fen):
    return ' '.join(fen.split(' ')[:4])

# ---------------------------------------------------------------------------------------------------------------- Stockfish
def sf_pfad():
    pf = [os.environ.get('STOCKFISH'), os.path.join(ROOT, '.cache', 'engines', 'stockfish'),
          '/mnt/c/ai/Schachcoach/.cache/engines/stockfish']
    return next(p for p in pf if p and os.path.exists(p))

_E = {}
def _init(pfad, tiefe):
    p = subprocess.Popen([pfad], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
    _E.update(p=p, tiefe=tiefe)
    def send(s): p.stdin.write(s + '\n'); p.stdin.flush()
    _E['send'] = send
    send('uci'); send('setoption name Threads value 1'); send('setoption name Hash value 64'); send('isready')
    for l in p.stdout:
        if l.startswith('readyok'): break

def arbeit(fen):
    """-> (cp aus Sicht der Seite am Zug, [uci]) oder None (Partie zu Ende)"""
    b = chess.Board(fen)
    if b.is_game_over(): return None
    send = _E['send']; p = _E['p']
    send('position fen ' + fen); send(f"go depth {_E['tiefe']}")
    best = None
    for l in p.stdout:
        if l.startswith('info') and ' pv ' in l and ' score ' in l:
            t = l.split()
            if 'lowerbound' in t or 'upperbound' in t: continue
            i = t.index('score'); v = int(t[i + 2])
            cp = v if t[i + 1] == 'cp' else (1 if v > 0 else -1) * (10000 - 10 * abs(v))
            best = (cp, t[t.index('pv') + 1:t.index('pv') + 10])
        elif l.startswith('bestmove'):
            break
    return best

class Motor:
    def __init__(self, tiefe, prozesse):
        self.cp = os.path.join(CACHE, f'varianten-sf{tiefe}.json')
        self.cache = json.load(open(self.cp)) if os.path.exists(self.cp) else {}
        self.tiefe, self.prozesse, self.pool = tiefe, prozesse, None

    def alle(self, fens):
        todo = sorted({f for f in fens if key4(f) not in self.cache})
        if todo:
            print(f'  Stockfish: {len(todo)} Stellungen, Tiefe {self.tiefe}', flush=True)
            if not self.pool: self.pool = Pool(self.prozesse, initializer=_init, initargs=(sf_pfad(), self.tiefe))
            for f, r in zip(todo, self.pool.map(arbeit, todo, chunksize=1)):
                self.cache[key4(f)] = r
            os.makedirs(CACHE, exist_ok=True)
            json.dump(self.cache, open(self.cp, 'w'), separators=(',', ':'))

    def __getitem__(self, fen):
        return self.cache.get(key4(fen))

    def ende(self):
        if self.pool: self.pool.terminate()

# ---------------------------------------------------------------------------------------------------------------- Daten
LEK_JS = r"""
import {LESSONS} from './lessons.js';
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const node=x=>typeof x=='string'?{m:x}:Array.isArray(x)?{m:x[0],c:x[1]||''}:{m:x.m,u:1,ok:x.ok||{},w:x.w||{},t:x.t||''};
console.log(JSON.stringify(LESSONS.map(L=>({id:L.id,side:L.side,group:L.group,
 parts:[{at:0,nodes:L.line.map(node)},...[].concat(L.alt||[]).map(a=>({at:a.at,intro:a.intro||'',nodes:[...L.line.slice(0,a.at),...a.line].map(node)}))]}))));
"""

def lade():
    j = lambda n: json.load(open(os.path.join(ROOT, n), encoding='utf-8'))
    lek = json.loads(subprocess.run(['node', '--input-type=module', '-e', LEK_JS], cwd=ROOT, capture_output=True, text=True,
                                    check=True, encoding='utf-8').stdout)
    return lek, j('book.json'), j('human.json'), j('elite.json'), j('traps.json'), j('repertoire.json')

def baum_index(R):
    """Repertoire-Baum je Farbe: fen4 -> Knoten (für eigenen Zug, Notizen, Pläne)"""
    out = {}
    for farbe, s in (('w', 'weiss'), ('b', 'schwarz')):
        K = R[s]['k']; idx = {}; q = [(R[s]['wurzel'], chess.Board())]; seen = set()
        while q:
            nid, b = q.pop()
            if nid in seen or nid not in K: continue
            seen.add(nid); nd = K[nid]; idx.setdefault(fen4(b), nd)
            kids = [(g['m'], g.get('n')) for g in nd.get('g', [])]
            if nd.get('e'): kids.append((nd['e']['m'], nd['e'].get('n')))
            for m, n in kids:
                if not n: continue
                bb = b.copy()
                try: bb.push_san(m)
                except ValueError: continue
                q.append((n, bb))
        out[farbe] = idx
    return out

def san_folge(b, sans, n=99):
    """prüft eine SAN-Folge, gibt die gültigen SAN (normalisiert) zurück"""
    bb = b.copy(); o = []
    for s in sans[:n]:
        try: m = bb.parse_san(s)
        except ValueError: break
        o.append(bb.san(m)); bb.push(m)
    return o

def uci_san(b, ucis, n):
    bb = b.copy(); o = []
    for u in ucis[:n]:
        try: m = chess.Move.from_uci(u)
        except ValueError: break
        if m not in bb.legal_moves: break
        o.append(bb.san(m)); bb.push(m)
    return o

RUNDE = re.compile(r'^(Zweite|Dritte|Vierte|Fünfte|Sechste|Siebte|Achte|Neunte|Zehnte|Nächste|Letzte) Runde[.:]\s*')

# ---------------------------------------------------------------------------------------------------------------- Aufbau
def bauen(tiefe, prozesse):
    lek, BK, H, E, T, R = lade()
    IDX = baum_index(R)
    TR = {}
    for t in T:
        try:
            b = chess.Board()
            for s in t['line'].split(): b.push_san(s)
            TR.setdefault(fen4(b), []).append(t)
        except ValueError:
            pass
    motor = Motor(tiefe, prozesse)

    def bk(b): return BK.get(fen4(b))
    def hum(b):
        h = H.get(fen4(b)); return {m[0]: m[1] for m in h[1]} if h and h[0] >= 100 else {}
    def eli(b):
        e = E.get(fen4(b)); return [(m[0], m[1]) for m in e[1]] if e and e[0] >= 30 and e[1] else []
    def rnd(x): return round(x, 2)

    # 1. Durchlauf: Stellungen sammeln, Kandidaten festlegen
    jobs = []      # (key, ply, b, kind, cand dict)
    for L in lek:
        rep = bool(REP_GRUPPEN.match(L['group'])); side = chess.WHITE if L['side'] == 'w' else chess.BLACK
        for k, P in enumerate(L['parts']):
            b = chess.Board(); nodes = P['nodes']
            for j, x in enumerate(nodes):
                if j >= P['at']:
                    key = f"{L['id']}:{j}" if k == 0 else f"{L['id']}~{k}:{j}"
                    jobs.append(dict(key=key, L=L, k=k, j=j, b=b.copy(), x=x, rep=rep, user=b.turn == side, nodes=nodes))
                b.push_san(x['m'])

    # 2. Stellungen, die Stockfish braucht
    need = []
    for J in jobs:
        b = J['b']; x = J['x']; nd = IDX[J['L']['side']].get(fen4(b), {})
        if J['user']: continue
        if not J['rep'] and fen4(b) not in TR: continue
        h = hum(b); el = eli(b)
        cand = [m for m, a in sorted(h.items(), key=lambda q: -q[1]) if m != x['m'] and a >= MIN_GEGNER][:3]
        if el and el[0][0] != x['m'] and el[0][0] not in cand and el[0][1] >= 0.1: cand.append(el[0][0])
        if not J['rep'] or J['j'] < MIN_PLY_GEGNER: cand = []
        for t in TR.get(fen4(b), []):
            if t['bad'] != x['m'] and t['bad'] not in cand: cand.append(t['bad'])
        no = nd.get('no') or {}
        if no.get('fz') and no['fz'][0] != x['m'] and no['fz'][0] not in cand: cand.append(no['fz'][0])
        ok = []
        for m in cand:
            try: mv = b.parse_san(m)
            except ValueError: continue
            ok.append(b.san(mv))
        J['cand'] = ok
        bm = b.copy(); bm.push_san(x['m'])
        if not bk(bm): need.append(bm.fen())
        for m in ok:
            b2 = b.copy(); b2.push_san(m); need.append(b2.fen())
    motor.alle(need)

    def ev_student(b2):
        """Bewertung (cp, Schüler am Zug) und beste Folge (uci) in b2; Buch zuerst"""
        v = bk(b2)
        if v:
            best = max(v, key=lambda s: v[s][0]); return v[best][0], [b2.parse_san(best).uci()] + [m.uci() for m in _sanpv(b2, best, v[best][1])]
        r = motor[b2.fen()]
        return (r[0], r[1]) if r else (0, [])

    # 3. Gegnerknoten: Fortsetzungen mit Repertoirezug brauchen evtl. eine zweite Suche
    zweit = []
    for J in jobs:
        if J['user'] or not J.get('cand'): continue
        J_side = J['L']['side']
        for m in J['cand']:
            b2 = J['b'].copy(); b2.push_san(m)
            nd = IDX[J_side].get(fen4(b2)); own = nd['e']['m'] if nd and nd.get('e') else None
            if own:
                try: b3 = b2.copy(); b3.push_san(own); zweit.append(b3.fen())
                except ValueError: pass
    motor.alle(zweit)

    out = {}; zahl = {'linie': 0, 'falle': 0, 'gegner': 0, 'fehler': 0}
    for J in jobs:
        L, b, x = J['L'], J['b'], J['x']; res = []
        nd = IDX[L['side']].get(fen4(b), {}); no = nd.get('no') or {}
        h = hum(b); el = dict(eli(b))
        if J['user']:
            v = bk(b)
            if not v or x['m'] not in v: continue
            best = max(q[0] for q in v.values())
            def loss(m): return best - v[m][0]
            fal = []
            # Notiz mit Fallenfolge an dieser Stellung
            if no.get('fz') and no.get('f') and no['fz'][0] != x['m'] and no['fz'][0] in v and loss(no['fz'][0]) >= FALLE:
                z = san_folge(b, no['fz'], 10)
                if len(z) >= 2: fal.append(dict(z=z, t=no['f'], q='notiz'))
            for m, w in (x.get('w') or {}).items():
                if m in v and loss(m) >= FALLE and m not in [f['z'][0] for f in fal]:
                    bb = b.copy(); bb.push_san(m); z = [m] + san_folge(bb, (w[1] or '').split(), 8)
                    if len(z) < 3: z = [m] + san_folge(bb, v[m][1].split())
                    fal.append(dict(z=z, t=w[0], q='lek'))
            for m, a in sorted(h.items(), key=lambda q: -q[1]):
                if m != x['m'] and a >= MIN_FALLE and m in v and loss(m) >= FALLE and m not in [f['z'][0] for f in fal]:
                    bb = b.copy(); bb.push_san(m); fal.append(dict(z=[m] + san_folge(bb, v[m][1].split())))
            for f in fal[:2]:
                m = f['z'][0]
                if len(f['z']) < 2: continue
                if not f.get('q') and v[m][0] > 50: continue   # automatisch nur, wenn der Vorteil wirklich weg ist (x1: sonst keine Falle)
                e = dict(z=' '.join(f['z']), art='falle', d=-min(2000, loss(m)), e=max(-2000, min(2000, v[m][0])))
                if f.get('t'): e['t'] = f['t']; e['q'] = f['q']
                if h.get(m): e['p'] = rnd(h[m])
                if el.get(m): e['g'] = rnd(el[m])
                if f.get('q') or h.get(m, 0) >= 0.10: e['w'] = 1
                res.append(e)
            if J['rep'] and J['j'] >= MIN_PLY_LINIE:
                lin = None
                for m, t in (x.get('ok') or {}).items():
                    if m in v and loss(m) <= LINIE_OK and m != x['m']:
                        lin = (m, t, 'lek'); break
                if not lin:
                    for m, g in sorted(el.items(), key=lambda q: -q[1]):
                        if m != x['m'] and g >= MIN_LINIE and m in v and loss(m) <= LINIE: lin = (m, None, None); break
                if not lin:
                    for m, a in sorted(h.items(), key=lambda q: -q[1]):
                        if m != x['m'] and a >= MIN_LINIE and m in v and loss(m) <= LINIE: lin = (m, None, None); break
                if lin:
                    m = lin[0]; bb = b.copy(); bb.push_san(m); z = [m] + san_folge(bb, v[m][1].split(), FORT - 1)
                    e = dict(z=' '.join(z), art='linie', d=-loss(m), e=v[m][0])
                    if lin[1]: e['t'] = lin[1]; e['q'] = lin[2]
                    if h.get(m): e['p'] = rnd(h[m])
                    if el.get(m): e['g'] = rnd(el[m])
                    if el.get(m, 0) >= 0.3: e['w'] = 1
                    res.append(e)
        else:
            if not J.get('cand'): continue
            J_side = L['side']
            bm = b.copy(); bm.push_san(x['m']); e_main, _ = ev_student(bm)
            for m in J['cand']:
                b2 = b.copy(); b2.push_san(m)
                if b2.is_game_over(): continue
                e_alt, pv = ev_student(b2)
                d = max(-2000, min(2000, e_alt)) - max(-2000, min(2000, e_main)); art = 'fehler' if d >= FALLE and e_alt >= 100 else 'gegner'
                t = q = None; z = None
                trap = next((t_ for t_ in TR.get(fen4(b), []) if t_['bad'] == m), None)
                if no.get('fz') and no['fz'][0] == m and no.get('f'):
                    z = san_folge(b, no['fz'], 10); t, q = no['f'], 'notiz'
                if not z or len(z) < 2:
                    own = None
                    if art == 'gegner':
                        nd2 = IDX[J_side].get(fen4(b2)); own = nd2['e']['m'] if nd2 and nd2.get('e') else None
                    if own and pv and b2.parse_san(own).uci() != pv[0]:
                        b3 = b2.copy(); b3.push_san(own); r = motor[b3.fen()]
                        z = [m, b2.san(b2.parse_san(own))] + (uci_san(b3, r[1], FORT - 1) if r else [])
                    else:
                        z = [m] + uci_san(b2, pv, FORT)
                if trap and trap.get('motiv') and not t:
                    t, q = trap['motiv'].rstrip('.') + '.', 'trap'
                if not t:
                    nd2 = IDX[J_side].get(fen4(b2)) or {}
                    g = next((g for g in nd.get('g', []) if g['m'] == m and g.get('h') and 'Fortsetzung' not in g['h'] and 'Bauerneinheiten' not in g['h']), None)
                    if g: t, q = g['h'], 'notiz'
                for k2, P2 in enumerate(L['parts'][1:], 1):
                    if P2['at'] == J['j'] and P2['nodes'][J['j']]['m'] == m and J['k'] == 0:
                        t, q = f'Diese Linie übst du in Runde {k2 + 1} dieser Lektion.', 'runde'
                if len(z) < 2: continue
                e = dict(z=' '.join(z), art=art, d=d, e=max(-2000, min(2000, e_alt)))
                if t: e['t'] = t; e['q'] = q
                if h.get(m): e['p'] = rnd(h[m])
                if el.get(m): e['g'] = rnd(el[m])
                if (art == 'fehler' and (h.get(m, 0) >= MIN_GEGNER or q in ('notiz', 'trap'))) or (art == 'gegner' and h.get(m, 0) >= 0.3): e['w'] = 1
                res.append(e)
        if res:
            out[J['key']] = dict(f=fp(fen4(b)), v=res, _fen=b.fen())
            for e in res: zahl[e['art']] += 1
    # Folgen von Fallen und Fehlern nicht mitten im Abtausch enden lassen: schlägt der beste nächste Zug, anhängen (bis 8 Halbzüge)
    for _ in range(3):
        ends = []
        for o in out.values():
            for e in o['v']:
                if e['art'] in ('falle', 'fehler') and e.get('q') not in ('notiz', 'lek') and len(e['z'].split()) < 8:
                    e['_b'] = chess.Board(o['_fen']) if '_fen' in o else None
        # Stellung am Ende jeder Folge
        for k_, o in out.items():
            for e in o['v']:
                if e.pop('_b', None) is not None:
                    bb = chess.Board(o['_fen'])
                    for s_ in e['z'].split(): bb.push_san(s_)
                    if not bb.is_game_over(): ends.append((e, bb))
        motor.alle([bb.fen() for _, bb in ends])
        neu = 0
        for e, bb in ends:
            r = motor[bb.fen()]
            if r and r[1]:
                mv = chess.Move.from_uci(r[1][0])
                if mv in bb.legal_moves and bb.is_capture(mv):
                    e['z'] += ' ' + bb.san(mv); neu += 1
        if not neu: break
    for o in out.values(): o.pop('_fen', None)
    motor.ende()
    # eine Zeile je Stellung, damit Git-Diffs und Merges lesbar bleiben
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    s = '{"v":1,"erzeugt":%s,"sf":%s,"k":{\n%s\n}}\n' % (j(datetime.date.today().isoformat()), j(dict(tiefe=tiefe)),
                                                    ',\n'.join(f'{j(k)}:{j(v)}' for k, v in out.items()))
    open(os.path.join(ROOT, 'varianten.json'), 'w', encoding='utf-8').write(s)
    print(f"{len(out)} Stellungen, {sum(zahl.values())} Varianten {zahl}, {len(s.encode('utf-8')) / 1024:.0f} KB -> varianten.json")

def _sanpv(b, first, rest):
    bb = b.copy(); bb.push_san(first); o = []
    for s in rest.split():
        try: m = bb.parse_san(s)
        except ValueError: break
        o.append(m); bb.push(m)
    return o

if __name__ == '__main__':
    a = sys.argv[1:]
    def opt(n, d):
        return int(a[a.index(n) + 1]) if n in a else d
    bauen(opt('--tiefe', 18), opt('--prozesse', max(1, (os.cpu_count() or 4) - 8)))
