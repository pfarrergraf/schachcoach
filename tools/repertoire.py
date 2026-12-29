#!/usr/bin/env python3
"""Repertoire-Baum je Farbe -> repertoire.json (Grundlage von baum.js, „Mein Repertoire“).

Aufruf (WSL2, aus dem Repo-Wurzelordner; Stockfish nativ per STOCKFISH oder Standardorte):
  uv run --no-project --with chess python tools/repertoire.py bauen [schwarz|weiss] [--tiefe 12] [--prozesse 6] [--trocken]
  uv run --no-project --with chess python tools/repertoire.py bericht
  uv run --no-project --with chess python tools/repertoire.py pruefen [--tiefe 16] [--n 150]   # eigene Züge tiefer nachprüfen
  uv run --no-project --with chess python tools/repertoire.py ersetzen [--prozesse 12]
      # BT.3: eigene Stockfish-Züge, die in linien-wert.json `schwächer` sind, ersetzen; nur der Teilbaum darunter wird neu

Aufbau (Dokumentation: docs/baum.md):
  - Je Farbe ein Graph (Zugumstellungen verschmolzen über den FEN-Schlüssel der ersten vier Felder), Wurzel = Grundstellung.
  - Gegnerknoten: alle Züge mit mindestens 2 % bei 1200-1499 (human.json), dazu der häufigste Großmeisterzug (elite.json),
    wo die Menschenstatistik endet, die Großmeisterzüge. Je Zug: Anteil, Bewertung, Art (t typisch, a Abweichung, f Fehler).
  - Eigene Knoten: genau ein Zug, höchstens 25 cp (nach Gegnerfehlern 10 cp) schlechter als der beste (Stockfish MultiPV).
    Vorrang: eigene Festlegung (Notizen), Lektionen, Linien (linien.json), Systemzüge, Großmeister, Motor.
    Den Motorzug (q = S) wählt SF.wahl aus tools/linien.py mit den Werten des Prüfwerkzeugs tools/linien-pruef.py
    (Zwischenstand, Tiefe 26, knapp 30, MultiPV 3; fehlende Stellungen rechnet ein Motor mit 16 Fäden nach, während die
    Prozesse ruhen): der stabil beste, sonst innerhalb von 10 cp der Systemzug, sonst der beste. Die Kandidatenprüfung
    davor bleibt bei --tiefe. Reihenfolge: erst linien.py bauen (repertoire.py liest linien.json), dann dieses bauen.
  - Notizen: tools/repertoire-notizen.json (von Hand), Fallen aus traps.json, Übergänge aus Zugumstellungen und Namenswechseln.
"""
import sys, os, json, re, subprocess, time, random
from multiprocessing import Pool
import chess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import importlib.util
_spec = importlib.util.spec_from_file_location('linien', os.path.join(ROOT, 'tools', 'linien.py'))
L = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(L)   # L.SF: Stockfish-Zug aus dem Zwischenstand
CACHE = os.environ.get('REPERTOIRE_CACHE', os.path.expanduser('~/.local/share/schachcoach'))   # Zwischenspeicher der Tiefe-12-Suchen (außerhalb des Repos)
MAXV = 25          # eigener Zug höchstens so viel cp schlechter als der beste
MAXV_F = 10        # nach einem Gegnerfehler strenger (der Fehler soll voll bestraft werden)
MAXV_N = 40        # Festlegungen aus den Notizen (Wunschrepertoire, z. B. 1.c4 c6) dürfen etwas weiter vom besten Zug abweichen
FEHLER = 150       # Gegnerzug kostet mindestens so viel cp -> „Fehler“
MIN_ANTEIL = 0.02
MIN_H = 100        # Mindestzahl Partien (human.json enthält ohnehin nur Stellungen ab 100)
MIN_E = 15
CAP = 2000         # Bewertungen werden bei ±20 Bauerneinheiten gekappt
VOLL = 6           # bis zu diesem Halbzug kommen alle Züge ab 2 % in den Baum (ohne Wahrscheinlichkeitsgrenze)

DE = {'N': 'S', 'B': 'L', 'R': 'T', 'Q': 'D', 'K': 'K'}
def de(san):
    s = san
    if s and s[0] in DE and s[0].isupper() and s not in ('O-O', 'O-O-O'):
        s = DE[s[0]] + s[1:]
    return re.sub(r'=([NBRQ])', lambda m: '=' + DE[m.group(1)], s).replace('O-O-O', '0-0-0').replace('O-O', '0-0')

def fen4(b):
    return ' '.join(b.fen(en_passant='legal').split(' ')[:4])

def kap(x):
    return max(-CAP, min(CAP, x))

# ----------------------------------------------------------------------------------------------------------------------
# Systeme. vor = Zugfolge, die das System festlegt (Wurzel des Teilbaums). maxply = tiefster Halbzug, pmin = kleinste
# Wahrscheinlichkeit (relativ zum Teilbaum), mit der ein Gegnerzug noch in den Baum kommt (ab Halbzug VOLL).
# lek = Lektionen (Vorrang), lin = Systeme in linien.json, praef = Systemzüge in Vorrangreihenfolge.
SCHWARZ = dict(seite='b', systeme=[
  dict(id='caro', name='Caro-Kann', erste='e4', maxply=20, pmin=0.0008, kern=True,
       lek='caro-main caro-vorstoss-schwarz caro-abtausch caro-nebenwege',
       lin='caro', praef='c6 d5 cxd5 Bf5 e6 c5 Nf6 Nc6 Nd7 Ne7 Bg6 Qb6'),
  dict(id='slav', name='Slawisch', erste='d4', maxply=20, pmin=0.0008, kern=True,
       lek='slav-main slav-trap-c4 vs-london-main vs-london-trap-b2',
       lin='slav', praef='d5 c6 Nf6 dxc4 Bf5 e6 Nbd7 Be7 Bd6 c5 Nc6 Qb6'),
  dict(id='ander', name='Gegen Nebenzüge (1.c4, 1.Sf3 …)', erste='*', maxply=14, pmin=0.004, kern=False,
       lek='slav-main slav-trap-c4 caro-abtausch', lin='',
       praef='d5 c6 cxd5 Nf6 Bf5 e6 Nbd7 dxc4 Be7 Bg6'),
  dict(id='bdrachen', name='Beschleunigter Drache (später)', erste='*', maxply=16, pmin=0.004, kern=False,
       lek='sizi-bdrachen-main sizi-bdrachen-maroczy sizi-bdrachen-db6 sizi-schwarz-alapin sizi-schwarz-lc4 sizi-schwarz-grandprix siberian',
       lin='bdrachen alapin grandprix morra rossolimo', praef='Nc6 g6 Bg7 Nf6 O-O d6'),
], alt=[dict(pfad='e4', m='c5', sys='bdrachen', name='Beschleunigter Drache (später)')],
   extra={'': 'b3 f4 g3 Nc3 e3 d3 b4 g4 a3 h3'.split()})

WEISS = dict(seite='w', systeme=[
  dict(id='london', name='Londoner System', erste='d4', maxply=20, pmin=0.0008, kern=True,
       lek='london-main london-sc6 london-b2 london-kid london-queen-trap london-trap london-modern london-greek london-raid london-c5 london-lf5 plaene-london-e5 plaene-london-hlinie plaene-london-carlsbad plaene-london-c4 plaene-london-kid',
       lin='london', praef='d4 Nf3 Bf4 e3 c3 Nbd2 Bd3 Bg3 h3 O-O Ne5 Qb3 Nc3 c4'),
  dict(id='ital', name='Italienisch', erste='e4', maxply=20, pmin=0.0008, kern=True,
       lek='ital-main ital-d3-main greco fried-liver two-knights-d4-main max-lange-trap blackburne evans-main evans-declined ital-h6 ital-lg5-fesselung traxler plaene-ital-manoever plaene-ital-d4 plaene-ital-d5 plaene-ital-lg5 plaene-ital-spiegel alapin alapin-sc6 french-adv french-plan french-sd2 caro-vorstoss caro-smother skandi-main skandi-dame skandi-qd6 pirc-angriff modern-falle philidor-main philidor-oper petrov petrov-main damiano stafford legal',
       lin='ital', praef='e4 Nf3 Bc4 c3 d3 O-O Re1 h3 Nbd2 a4 Bb3 d4 Nc3'),
], alt=[dict(pfad='', m='e4', sys='ital', name='Italienisch (Weiß, 1.e4)')], extra={'': []},
   luecken={'london': ['Qb6']})

SYS_ERSTE_SCHWARZ = {'e4': 'caro', 'd4': 'slav'}   # Gegnerzug am Wurzelknoten -> System; sonst „ander“

# ----------------------------------------------------------------------------------------------------------------------
# Stockfish
def sf_pfad():
    pf = [os.environ.get('STOCKFISH'),
          '/mnt/c/ai/Schachcoach/.worktrees/g1/.cache/engines/stockfish',
          '/mnt/c/ai/Schachcoach/.worktrees/s1/.cache/sf/stockfish/stockfish-linux-x86-64-universal']
    return next(p for p in pf if p and os.path.exists(p))

_E = {}
def _init(pfad, tiefe, threads, hashmb):
    p = subprocess.Popen([pfad], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
    _E.update(p=p, tiefe=tiefe)
    def send(s): p.stdin.write(s + '\n'); p.stdin.flush()
    def warte(w):
        for l in p.stdout:
            if l.startswith(w): return
    _E['send'] = send
    send('uci'); warte('uciok')
    send(f'setoption name Threads value {threads}'); send(f'setoption name Hash value {hashmb}')
    send('isready'); warte('readyok')

def _lauf(fen, multipv, moves=None):
    send = _E['send']; p = _E['p']
    send('setoption name MultiPV value %d' % multipv)
    send('position fen ' + fen)
    send(f"go depth {_E['tiefe']}" + (' searchmoves ' + ' '.join(moves) if moves else ''))
    res = {}
    for l in p.stdout:
        if l.startswith('info') and ' pv ' in l and ' score ' in l and 'multipv' in l:
            t = l.split()
            if 'lowerbound' in t or 'upperbound' in t: continue
            mp = int(t[t.index('multipv') + 1]); i = t.index('score')
            cp = int(t[i + 2]) if t[i + 1] == 'cp' else (100000 - abs(int(t[i + 2]))) * (1 if int(t[i + 2]) > 0 else -1)
            pv = t[t.index('pv') + 1:t.index('pv') + 9]
            res[mp] = (pv[0], kap(cp), pv)
        elif l.startswith('bestmove'):
            break
    return [res[k] for k in sorted(res)]

def arbeit(job):
    """job = (fen, multipv, [uci,...]) -> {'t': [(uci, cp, pv)], 'x': {uci: (cp, pv)}}  (cp aus Sicht des Ziehenden)"""
    fen, n, extra = job
    b = chess.Board(fen)
    n = min(n, b.legal_moves.count())
    top = _lauf(fen, n) if n else []
    seen = {u for u, _, _ in top}
    x = {}
    miss = [u for u in extra if u not in seen]
    if miss:
        for u, cp, pv in _lauf(fen, len(miss), miss):
            x[u] = (cp, pv)
    return {'t': top, 'x': x}

class Motor:
    def __init__(self, tiefe, prozesse, trocken=False):
        self.tiefe = tiefe
        self.cp = os.path.join(CACHE, f'repertoire-sf{tiefe}.json')
        self.cache = json.load(open(self.cp)) if os.path.exists(self.cp) else {}
        self.pool = None if trocken else Pool(prozesse, initializer=_init, initargs=(sf_pfad(), tiefe, 1, 256))
        self.trocken = trocken; self.neu = 0

    @staticmethod
    def k(fen, n):
        return ' '.join(fen.split(' ')[:4]) + f'|{n}'

    def batch(self, jobs):
        """jobs = [(fen, n, [uci])] -> Ergebnisse in gleicher Reihenfolge (aus dem Zwischenspeicher oder neu)"""
        if self.trocken:
            return [{'t': [], 'x': {}} for _ in jobs]
        out = [None] * len(jobs); todo = []
        for i, (fen, n, ex) in enumerate(jobs):
            c = self.cache.get(self.k(fen, n))
            if c is not None and all(u in {t[0] for t in c['t']} or u in c['x'] for u in ex):
                out[i] = c
            else:
                have = c['x'] if c else {}
                todo.append((i, (fen, n, [u for u in ex if u not in have]), c))
        if todo:
            res = self.pool.map(arbeit, [t[1] for t in todo], chunksize=1)
            for (i, job, c), r in zip(todo, res):
                if c:   # alte Suche behalten, neue Zusatzzüge ergänzen
                    r = {'t': c['t'], 'x': {**c['x'], **r['x']}}
                self.cache[self.k(job[0], job[1])] = r; out[i] = r; self.neu += 1
            self.sichern()
        return out

    def sichern(self):
        os.makedirs(CACHE, exist_ok=True)
        json.dump(self.cache, open(self.cp, 'w'), separators=(',', ':'))

    def ende(self):
        self.sichern()
        if self.pool: self.pool.terminate()

# ----------------------------------------------------------------------------------------------------------------------
# Daten
def lade():
    H = json.load(open(os.path.join(ROOT, 'human.json')))
    E = json.load(open(os.path.join(ROOT, 'elite.json')))
    O = json.load(open(os.path.join(ROOT, 'openings.json'), encoding='utf-8'))
    T = json.load(open(os.path.join(ROOT, 'traps.json'), encoding='utf-8'))
    lek = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools', 'linien-lek.mjs')], capture_output=True, text=True, check=True, encoding='utf-8').stdout)
    lin = json.load(open(os.path.join(ROOT, 'linien.json'), encoding='utf-8'))
    np_ = os.path.join(ROOT, 'tools', 'repertoire-notizen.json')
    N = json.load(open(np_, encoding='utf-8')) if os.path.exists(np_) else {}
    return H, E, O, T, {l['id']: l for l in lek}, {s['id']: s for s in lin['systeme']}, N

def folge(b, sans):
    for s in sans:
        b.push_san(s)
    return b

def pfad_key(pfad):
    b = chess.Board()
    folge(b, pfad.split())
    return fen4(b)

class Wissen:
    """Lektions- und Linienzüge je System: eigene Zugkandidaten und erwartete Gegnerzüge je Stellung"""
    def __init__(self, seite, systeme, LEK, LIN, notizen):
        self.seite = seite
        self.eigen = {}     # sys -> key -> [san] (Vorrangreihenfolge)
        self.gegner = {}    # sys -> key -> set(san)
        self.lektion = {}   # key -> [lektions-id]
        self.linie = {}     # key -> [linien-id]
        for S in systeme:
            e = self.eigen.setdefault(S['id'], {}); g = self.gegner.setdefault(S['id'], {})
            for lid in S['lek'].split():
                L = LEK.get(lid)
                if not L or L['seite'] != seite: continue
                for line in L['linien']:
                    b = chess.Board()
                    for i, san in enumerate(line):
                        k = fen4(b)
                        if (i % 2 == 0) == (seite == 'w'):
                            a = e.setdefault(k, [])
                            if san not in a: a.append(san)
                        else:
                            g.setdefault(k, set()).add(san)
                        if lid not in self.lektion.setdefault(k, []): self.lektion[k].append(lid)
                        try: b.push_san(san)
                        except Exception: break
            cnt = {}
            for lsys in S['lin'].split():
                SY = LIN.get(lsys)
                if not SY: continue
                for L in SY['linien']:
                    b = chess.Board()
                    for i, san in enumerate(L['z'].split()):
                        k = fen4(b)
                        if (i % 2 == 0) == (seite == 'w'):
                            cnt.setdefault(k, {}); cnt[k][san] = cnt[k].get(san, 0) + 1
                        else:
                            g.setdefault(k, set()).add(san)
                        if L['id'] not in self.linie.setdefault(k, []) and len(self.linie[k]) < 3: self.linie[k].append(L['id'])
                        b.push_san(san)
            for k, d in cnt.items():
                a = e.setdefault(k, [])
                for san, _ in sorted(d.items(), key=lambda x: -x[1]):
                    if san not in a: a.append(san)

# ----------------------------------------------------------------------------------------------------------------------
class Knoten:
    def __init__(self, id, key, ply, sys, p):
        self.id = id; self.key = key; self.ply = ply; self.sys = sys; self.p = p
        self.eltern = None; self.san = None          # erzeugende Kante (erste Ankunft)
        self.ank = []                                 # (Elternknoten-id, san) aller Ankünfte
        self.kanten = []                              # Gegnerknoten: Kantenliste
        self.eigen = None                             # eigener Knoten: {m, ok, q, v, bs}
        self.alt = []                                 # [(san, kind-id, name)]
        self.nm = None; self.ende = None; self.fehler_vor = False
        self.no = {}; self.lu = False; self.l = None; self.kf = None; self.u = None

def b36(n):
    s = ''
    while True:
        s = '0123456789abcdefghijklmnopqrstuvwxyz'[n % 36] + s; n //= 36
        if not n: return s

PLAN_ANTEIL = 0.30   # ab diesem Anteil gilt ein Gegnerzug als typisch, auch wenn er in keiner Lektion steht

class Bauer:
    def __init__(self, cfg, farbe, D, motor, sf=None):
        self.cfg = cfg; self.seite = cfg['seite']; self.farbe = farbe
        self.H, self.E, self.O, self.T, LEK, LIN, N = D
        self.motor = motor; self.sf = sf
        self.S = {s['id']: s for s in cfg['systeme']}
        self.W = Wissen(self.seite, cfg['systeme'], LEK, LIN, N)
        self.N = N.get(farbe, {})
        self.eig = {}
        for e in self.N.get('eintraege', []):
            k = pfad_key(e.get('pfad', ''))
            self.eig.setdefault(k, {}).update({x: e[x] for x in e if x != 'pfad'})
        self.alt = {pfad_key(a['pfad']): a for a in cfg.get('alt', [])}
        self.force = set(); self.eigenpfad = {}
        def gehe(pfad):
            b = chess.Board()
            for san in pfad.split():
                k = fen4(b); eigen = (b.turn == chess.WHITE) == (self.seite == 'w')
                if eigen:
                    a = self.alt.get(k)
                    if (a and a['m'] == san) or (pfad_key('') == k):
                        pass
                    elif self.eigenpfad.setdefault(k, san) != san:
                        print('  Notizpfade widersprechen sich bei', pfad, ':', san, 'gegen', self.eigenpfad[k])
                else:
                    self.force.add((k, san))
                b.push_san(san)
        for e in self.N.get('eintraege', []): gehe(e.get('pfad', ''))
        for m in self.N.get('muster', []): gehe(m['pfad'])
        self.force_k = {}
        for kk, sn in self.force: self.force_k.setdefault(kk, []).append(sn)
        self.knoten = {}; self.liste = []
        self.stat = {}
        self.t0 = time.time()

    def zaehle(self, k):
        self.stat[k] = self.stat.get(k, 0) + 1

    def name(self, b):
        v = self.O.get(' '.join(fen4(b).split(' ')[:3]))
        return v.split(' ', 1)[1] if v else None

    def maxply(self, nd):
        return self.S[nd.sys]['maxply'] if nd.sys else max(s['maxply'] for s in self.S.values())

    # ------------------------------------------------------------------ Gegnerknoten
    def gegner_zuege(self, b, nd):
        k = nd.key; h = self.H.get(k); e = self.E.get(k)
        mh = bool(h and h[0] >= MIN_H)
        cand = {}
        if mh:
            for san, a, cp in h[1]:
                cand[san] = dict(m=san, a=a, cp=cp, q='H')
        gm_top = None
        if e and e[0] >= MIN_E and e[1]:
            gm_top = max(e[1], key=lambda x: x[1])
            for san, a, _ in e[1]:
                if san in cand: cand[san]['g'] = a
            if gm_top[0] not in cand and (gm_top[1] >= 0.25 or not cand):
                cand[gm_top[0]] = dict(m=gm_top[0], a=None, cp=None, q='G', g=gm_top[1])
            if not mh:
                for san, a, _ in e[1]:
                    if a >= 0.08 and san not in cand: cand[san] = dict(m=san, a=None, cp=None, q='G', g=a)
        if gm_top and gm_top[0] in cand and gm_top[1] >= 0.2: cand[gm_top[0]]['gm'] = 1
        extra = list(self.eig.get(k, {}).get('extra', [])) + self.force_k.get(k, [])
        if nd.ply == 0: extra += self.cfg.get('extra', {}).get('', [])
        for san in extra:
            if san in cand: continue
            try: m = b.parse_san(san)
            except Exception: print('  Extra unlegal', san, k); continue
            bb = b.copy(); bb.push(m); ch = self.H.get(fen4(bb))
            a = (ch[0] / h[0]) if (ch and h) else None
            cand[san] = dict(m=san, a=a, cp=None, q='H' if a else 'G', x=1)
        cps = [c['cp'] for c in cand.values() if c['cp'] is not None]
        best = max(cps) if cps else None
        for c in cand.values():
            c['ch'] = (best - c['cp']) if (best is not None and c['cp'] is not None) else None
        return sorted(cand.values(), key=lambda c: -(c['a'] if c['a'] is not None else c.get('g', 0)))

    def teil(self, c):
        return c['a'] if c['a'] is not None else c.get('g', 0.05)

    # ------------------------------------------------------------------ eigener Knoten
    def kandidaten(self, nd, b):
        k = nd.key; legal = {b.san(m): m for m in b.legal_moves}
        c = []
        o = self.eig.get(k, {})
        if k in self.eigenpfad: c.append((self.eigenpfad[k], 'N'))
        if o.get('m'): c.append((o['m'], 'N'))
        c += [(s, 'L') for s in self.W.eigen.get(nd.sys, {}).get(k, [])]
        if nd.sys in self.S: c += [(s, 'P') for s in self.S[nd.sys]['praef'].split()]
        for sid, d in self.W.eigen.items():
            if sid != nd.sys: c += [(s, 'L') for s in d.get(k, [])]
        e = self.E.get(k)
        if e and e[0] >= MIN_E: c += [(s, 'G') for s, a, _ in sorted(e[1], key=lambda x: -x[1])[:3]]
        seen = set(); out = []
        for s, q in c:
            if s in seen or s not in legal: continue
            seen.add(s); out.append((s, q, legal[s].uci()))
        return out

    # ------------------------------------------------------------------ Aufbau
    def bauen(self):
        b0 = chess.Board()
        root = self.neu(fen4(b0), 0, None, 1.0)
        cur = [(root, b0)]; ply = 0
        while cur:
            cur = self.ebene(cur, ply); ply += 1
            print(f'  Halbzug {ply}: {len(cur)} neue Knoten, gesamt {len(self.liste)}, {time.time()-self.t0:.0f}s, SF neu {self.motor.neu}', flush=True)
        return root

    def neu(self, key, ply, sys, p):
        nd = Knoten(b36(len(self.liste)), key, ply, sys, p)
        self.knoten[key] = nd; self.liste.append(nd)
        return nd

    def kind(self, nd, b, san, share, sysid, neue):
        """Zug san von nd aus. Gibt Zielknoten zurück (neu oder vorhanden) oder None (Umweg, keine Kante)."""
        bb = b.copy(); bb.push_san(san)
        key = fen4(bb); ply = nd.ply + 1
        ex = self.knoten.get(key)
        wurzel = nd.ply == 0
        if ex is not None:
            if ex.ply != ply: return None
            ex.p += (1.0 if wurzel else nd.p * share)
            ex.ank.append((nd.id, san))
            return ex
        nn = self.neu(key, ply, sysid, 1.0 if wurzel else nd.p * share)
        nn.eltern = nd.id; nn.san = san; nn.ank = [(nd.id, san)]
        nn.nm = self.name(bb) or nd.nm
        neue.append((nn, bb))
        return nn

    def ebene(self, cur, ply):
        jobs = []; plan = []
        for nd, b in cur:
            if b.is_game_over(): nd.ende = 'm'; continue
            ms = self.maxply(nd)
            if nd.ply >= ms: nd.ende = 't'; continue
            eigen = (b.turn == chess.WHITE) == (self.seite == 'w')
            if eigen:
                cands = self.kandidaten(nd, b)
                jobs.append((b.fen(), 6, [u for _, _, u in cands[:6]]))
                plan.append((nd, b, 'e', cands))
            else:
                gz = self.gegner_zuege(b, nd)
                if not gz: nd.ende = 's'; continue
                ex = []
                for c in gz:
                    if self.teil(c) < MIN_ANTEIL and not c.get('x'): continue
                    if c['cp'] is None or (c['ch'] is not None and c['ch'] >= FEHLER - 50):
                        ex.append(b.parse_san(c['m']).uci())
                jobs.append((b.fen(), 1, ex))
                plan.append((nd, b, 'g', gz))
        res = self.motor.batch(jobs)
        neue = []
        for (nd, b, art, daten), r in zip(plan, res):
            if art == 'e': self.eigener(nd, b, daten, r, neue)
            else: self.gegnerischer(nd, b, daten, r, neue)
        return neue

    def eigener(self, nd, b, cands, r, neue):
        top = r['t']; x = r['x']
        cpmap = {u: cp for u, cp, _ in top}; cpmap.update({u: v[0] for u, v in x.items()})
        pvmap = {u: pv for u, _, pv in top}; pvmap.update({u: v[1] for u, v in x.items()})
        trocken = self.motor.trocken
        best = top[0][1] if top else None
        thr = MAXV_F if nd.fehler_vor else MAXV
        wahl = None; ok = []
        for san, q, u in cands:
            if trocken: cp = 0
            elif u in cpmap: cp = cpmap[u]
            else: continue
            if best is not None and best - cp > (max(thr, MAXV_N) if (q == 'N' and not nd.fehler_vor) else thr):
                if q in 'LN': self.zaehle('ersetzt')
                if q == 'N': print('  Notizzug verworfen (zu schwach):', self.deutsch(self.pfad_von(nd)), san, best - cp)
                continue
            if wahl is None: wahl = (san, q, u, max(0, (best or 0) - cp))
            elif len(ok) < 3: ok.append(san)
        if wahl is None:
            if not top:
                nd.ende = 'k'; return
            san = self.sf.wahl(b, self.S[nd.sys]['praef'].split() if nd.sys in self.S else ())
            cps = self.sf.zug(b, san); u = b.parse_san(san).uci()
            wahl = (san, 'S', u, max(0, self.sf.best(b) - cps))
        san, q, u, v = wahl
        self.zaehle('eigen' + q)
        e = dict(m=san, q=q, v=v)
        if ok: e['ok'] = ok
        if nd.fehler_vor and pvmap.get(u):
            bb = b.copy(); s = []
            for uu in pvmap[u][:5]:
                try: s.append(bb.san(chess.Move.from_uci(uu))); bb.push(chess.Move.from_uci(uu))
                except Exception: break
            e['bs'] = s
        if best is not None: e['b'] = int(max(-999, min(999, cps if q == 'S' else cpmap.get(u, best))))
        nd.eigen = e
        sysid = nd.sys
        if nd.sys is None: sysid = self.system_erste(san)
        ch = self.kind(nd, b, san, 1.0, sysid, neue)
        e['_n'] = ch
        a = self.alt.get(nd.key)
        if a:
            ca = self.kind(nd, b, a['m'], 1.0, a['sys'], neue)
            if ca is not None: nd.alt.append((a['m'], ca, a['name']))

    def system_erste(self, san):
        for s in self.S.values():
            if s['erste'] == san: return s['id']
        return next(s['id'] for s in self.S.values() if s['erste'] == '*' and s['id'] != 'bdrachen')

    def gegnerischer(self, nd, b, gz, r, neue):
        top = r['t']; x = r['x']
        bestE = top[0][1] if top else None
        plan = self.plan_von(nd)
        ed = self.eig.get(nd.key, {}).get('edge', {})
        for c in gz:
            teil = self.teil(c)
            if teil < MIN_ANTEIL and not c.get('x'): continue
            san = c['m']; u = b.parse_san(san).uci()
            cp = c['cp']; ch = c['ch']; q = c['q']
            if u in x:                     # Motor hat den Zug einzeln bewertet
                cpe = x[u][0]
                if cp is None:
                    cp = cpe
                    if bestE is not None: ch = max(0, bestE - cpe)
                elif bestE is not None and ch is not None and ch >= FEHLER - 50:
                    ch = max(0, bestE - cpe)       # Fehler nachprüfen: Motorwert zählt
                    cp = cpe
            if cp is None and top and top[0][0] == u: cp = top[0][1]; ch = 0
            kant = dict(m=san)
            if c['a'] is not None: kant['a'] = round(c['a'], 3)
            elif 'g' in c: kant['a'] = round(c['g'], 3); kant['q'] = 'G'
            if cp is not None: kant['b'] = int(max(-999, min(999, -cp)))
            if ch is not None: kant['c'] = int(ch)
            if c.get('gm'): kant['gm'] = 1
            # Art
            if ch is not None and ch >= FEHLER: art = 'f'
            elif san in plan or c.get('gm') or teil >= PLAN_ANTEIL: art = 't'
            else: art = 'a'
            ov = ed.get(san, {})
            art = ov.get('k', art)
            kant['k'] = art
            if ov.get('h'): kant['h'] = ov['h']
            # Zielknoten
            sysid = nd.sys
            if nd.ply == 0: sysid = SYS_ERSTE_SCHWARZ.get(san, 'ander') if self.seite == 'b' else None
            s2 = self.S.get(sysid)
            erlaubt = nd.ply + 1 <= (s2['maxply'] if s2 else 99)
            pc = (1.0 if nd.ply == 0 else nd.p * teil)
            pmin = s2['pmin'] if s2 else 0
            weit = nd.ply + 1 <= VOLL or pc >= pmin or (art == 'f' and pc >= pmin / 3) or c.get('x') or 'k' in ov or (nd.key, san) in self.force
            if erlaubt and weit:
                ziel = self.kind(nd, b, san, teil, sysid, neue)
                if ziel is not None:
                    kant['_n'] = ziel
                    if san in self.cfg.get('luecken', {}).get(nd.sys or '', []) and nd.ply <= 12 and ziel.eltern == nd.id:
                        ziel.lu = True
                        kant.setdefault('h', 'Frühes ...Db6 greift b2 an. Diese Linien kennst du noch nicht: erst die Lektionen zum Londoner gegen ...Db6 lernen.')
                    if art == 'f': ziel.fehler_vor = ziel.fehler_vor or ziel.eltern == nd.id
            nd.kanten.append(kant)

    def plan_von(self, nd):
        s = self.W.gegner.get(nd.sys, {}).get(nd.key, set()) if nd.sys else set()
        if not s:
            for d in self.W.gegner.values(): s = s | d.get(nd.key, set())
        return s

    # ------------------------------------------------------------------ Nachbereitung
    def pfad_von(self, nd, memo={}):
        """kanonische Zugfolge (SAN) von der Grundstellung"""
        k = (id(self), nd.id)
        if k in memo: return memo[k]
        r = [] if nd.eltern is None else self.pfad_von(self.liste[int(nd.eltern, 36)]) + [nd.san]
        memo[k] = r
        return r

    @staticmethod
    def deutsch(sans, start=0):
        o = []
        for i, s in enumerate(sans):
            ply = start + i
            o.append((f'{ply//2+1}.' if ply % 2 == 0 else (f'{ply//2+1}…' if i == 0 else '')) + de(s))
        return ' '.join(o)

    def knoten_zu(self, pfad):
        return self.knoten.get(pfad_key(pfad))

    FAM_ZIEL = {'Caro-Kann', 'Slawisch', 'Halbslawisch', 'Abgelehntes Damengambit', 'Angenommenes Damengambit', 'Sizilianisch',
                'Französisch', 'Skandinavisch', 'Königsindisch', 'Nimzo-Indisch', 'Katalanisch', 'Italienische Partie',
                'Tarrasch-Verteidigung', 'Damenindisch', 'Moderne Verteidigung', 'Pirc-Verteidigung', 'Philidor-Verteidigung',
                'Englische Eröffnung', 'Londoner System', 'London-System', 'Spanische Partie', 'Russische Verteidigung'}

    @staticmethod
    def familie(nm):
        return nm.split(':')[0].strip() if nm else None

    def nachbereiten(self, nur=None):
        """nur = Menge von Knoten-IDs (gezieltes Ersetzen): nur diese Knoten nachbereiten, alle anderen bleiben, wie sie sind"""
        notizen = self.eig
        liste = [nd for nd in self.liste if nd is not None and (nur is None or nd.id in nur)]
        # Zugumstellungen
        for nd in liste:
            nd.tr = []
            if len(nd.ank) > 1:
                for pid, san in nd.ank:
                    if pid == nd.eltern: continue
                    P = self.liste[int(pid, 36)]
                    nd.tr.append(self.deutsch(self.pfad_von(P) + [san]))
                nd.tr = nd.tr[:4]
        # Übergänge nach Namenswechsel
        ut = {(u['von'], u['nach']): u['t'] for u in self.N.get('uebergaenge', [])}
        for nd in liste:
            if nd.eltern is None: continue
            P = self.liste[int(nd.eltern, 36)]
            a, b = self.familie(P.nm), self.familie(nd.nm)
            if b and a != b and b in self.FAM_ZIEL and a not in ('Königsbauernspiel', 'Damenbauernspiel', 'Königsspringerspiel', 'Indische Verteidigung') and nd.ply > 2:
                t = ut.get((a, b)) or ut.get((None, b))
                nd.u = (f'Das ist jetzt {b}' + (f' (vorher: {a})' if a else '') + '.' + (' ' + t if t else ''))
        # Fallen aus traps.json (nur, wenn der Nutzer davon profitiert)
        for t in self.T:
            if t['side'] != self.seite or t.get('badp', 0) < 0.10: continue
            try: nd = self.knoten_zu(t['line'])
            except Exception: continue
            if nd is None or (nur is not None and nd.id not in nur): continue
            kante = next((k for k in nd.kanten if k['m'] == t['bad']), None)
            if kante is None and nd.eigen: continue
            txt = (f"{t['name'].replace(' – ', ': ')}: {int(round(t['badp']*100))} % der Spieler ziehen hier {de(t['bad'])}. Du antwortest {de(t['punish'])}."
                   if t['type'] == 'falle' else f"{t['name'].replace(' – ', ': ')}: Wenn er hier {de(t['bad'])} spielt, antwortest du {de(t['punish'])}.")
            nd.no.setdefault('f', txt); nd.no.setdefault('fz', [t['bad'], t['punish']])
        # Notizen von Hand
        for k, e in notizen.items():
            nd = self.knoten.get(k)
            if nur is not None and (nd is None or nd.id not in nur): continue
            if nd is None:
                print('  Notiz ohne Knoten:', e.get('pfad', k)); continue
            for src, dst in (('p', 'p'), ('f', 'f'), ('fz', 'fz'), ('fart', 'fa'), ('mu', 'm'), ('u', 'u')):
                if e.get(src):
                    if dst == 'u': nd.u = e[src]
                    else: nd.no[dst] = e[src]
            if e.get('luecke'): nd.lu = True
        # Fallenzüge prüfen (legal, Bewertung am Ende aus Sicht des Nutzers)
        jobs = []; zu = []
        for nd in liste:
            fz = nd.no.get('fz')
            if not fz: continue
            b = chess.Board()
            try:
                folge(b, self.pfad_von(nd)); folge(b, fz)
            except Exception as ex:
                print('  Fallenzug unlegal:', self.deutsch(self.pfad_von(nd)), fz, ex); del nd.no['fz']; continue
            if b.is_checkmate():
                nd.no['fe'] = 2000 if ((b.turn == chess.WHITE) != (self.seite == 'w')) else -2000
            elif not b.is_game_over():
                jobs.append((b.fen(), 1, [])); zu.append((nd, b))
        for (nd, b), r in zip(zu, self.motor.batch(jobs)):
            if not r['t']: continue
            cp = r['t'][0][1]; w = cp if b.turn == chess.WHITE else -cp
            nd.no['fe'] = int(w if self.seite == 'w' else -w)
        # Hinweise an Fehlerkanten
        for nd in liste:
            for kt in nd.kanten:
                z = kt.get('_n')
                if kt['k'] == 'f' and 'h' not in kt:
                    if z is not None and z.eigen:
                        bs = z.eigen.get('bs')
                        s = f"Hier kannst du ihn bestrafen: {de(z.eigen['m'])}."
                        if bs and len(bs) > 1: s += ' Mögliche Fortsetzung: ' + self.deutsch(bs, z.ply - 1 if False else z.ply) + '.'
                        kt['h'] = s
                    else:
                        c = kt.get('c')
                        kt['h'] = 'Das ist ein Fehler' + (f': er verliert etwa {c/100:.1f} Bauerneinheiten'.replace('.', ',') if c else '') + '. Hier kannst du ihn bestrafen.'
        # Lektion und Kofferpacken
        for nd in liste:
            ls = self.W.lektion.get(nd.key)
            if ls: nd.l = ls[0]
            ks = self.W.linie.get(nd.key)
            if ks: nd.kf = ks[0]

    def kante_aus(self, nd, kt):
        o = {x: kt[x] for x in ('m', 'a', 'b', 'c', 'k', 'q', 'gm', 'h') if x in kt}
        z = kt.get('_n')
        if z is not None:
            o['n'] = z.id
            if z.eltern != nd.id or (z.ank and z.ank[0][0] != nd.id): o['t'] = 1
        return o

    def ausgabe(self):
        sysliste = list(self.S)
        out_k = {}
        for nd in filter(None, self.liste):
            o = {}
            if nd.sys: o['s'] = sysliste.index(nd.sys)
            if nd.eltern is None or nd.nm != self.liste[int(nd.eltern, 36)].nm:
                if nd.nm: o['nm'] = nd.nm
            if nd.kanten:
                o['g'] = [self.kante_aus(nd, kt) for kt in nd.kanten]
            if nd.eigen:
                e = {x: nd.eigen[x] for x in ('m', 'ok', 'q', 'v', 'bs') if x in nd.eigen}
                z = nd.eigen.get('_n')
                if z is not None:
                    e['n'] = z.id
                    if z.eltern != nd.id: e['t'] = 1
                o['e'] = e
            if nd.alt:
                o['a'] = [dict(m=m, n=c.id, t=n) for m, c, n in nd.alt]
            if nd.no: o['no'] = nd.no
            if nd.u: o['u'] = nd.u
            if nd.tr: o['tr'] = nd.tr
            if nd.lu: o['lu'] = 1
            if nd.l: o['l'] = nd.l
            if nd.kf: o['kf'] = nd.kf
            if nd.ende and not nd.kanten and not nd.eigen: o['x'] = nd.ende
            out_k[nd.id] = o
        syst = [dict(id=s['id'], name=s['name'], kern=1 if s['kern'] else 0, maxply=s['maxply']) for s in self.S.values()]
        tr = dict(seite=self.seite, wurzel=self.liste[0].id, systeme=syst, k=out_k)
        return tr

    def pruefe_graph(self):
        """Zyklen, Erreichbarkeit"""
        n = len(self.liste); seen = set(); err = []
        def ziele(nd):
            z = [kt['_n'] for kt in nd.kanten if kt.get('_n') is not None]
            if nd.eigen and nd.eigen.get('_n') is not None: z.append(nd.eigen['_n'])
            z += [c for _, c, _ in nd.alt]
            return z
        for nd in filter(None, self.liste):
            for z in ziele(nd):
                if z.ply != nd.ply + 1: err.append((nd.id, z.id))
                seen.add(z.id)
        return err, n

def muster_pruefen(N, farbe):
    out = []
    for m in N.get(farbe, {}).get('muster', []):
        b = chess.Board()
        try:
            folge(b, m['pfad'].split())
            fz = m.get('fz') or []
            bb = b.copy(); folge(bb, fz)
        except Exception as ex:
            print('  Muster unlegal:', m.get('id'), ex); continue
        o = dict(id=m['id'], t=m['titel'], pfad=m['pfad'], x=m['text'])
        if fz: o['fz'] = fz
        if m.get('falle'): o['f'] = m['falle']
        if m.get('lektion'): o['l'] = m['lektion']
        out.append(o)
    return out

def bauen(farben, tiefe, prozesse, trocken):
    D = lade()
    os.makedirs(CACHE, exist_ok=True)
    motor = Motor(tiefe, prozesse, trocken)
    sf = None if trocken else L.SF(16)
    out = dict(v=1, erzeugt=time.strftime('%Y-%m-%d'), sf=dict(tiefe=tiefe, maxVerlust=MAXV, maxVerlustNachFehler=MAXV_F, fehler=FEHLER))
    for farbe, cfg in (('schwarz', SCHWARZ), ('weiss', WEISS)):
        if farben and farbe not in farben: continue
        print('==', farbe)
        B = Bauer(cfg, farbe, D, motor, sf)
        B.bauen()
        B.nachbereiten()
        err, n = B.pruefe_graph()
        print('  Knoten', n, 'Fehlkanten', err[:5], 'Statistik', B.stat)
        t = B.ausgabe()
        t['muster'] = muster_pruefen(D[6], farbe)
        t['stat'] = dict(B.stat)
        out[farbe] = t
        motor.sichern()
        if sf: sf.sichern()
        if trocken:
            import collections
            tiefen = collections.Counter(nd.ply for nd in B.liste)
            print('  je Halbzug', dict(sorted(tiefen.items())))
            sy = collections.Counter(nd.sys for nd in B.liste); print('  je System', dict(sy))
    motor.ende()
    if sf: sf.ende()
    if trocken:
        s = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
        print('Größe (trocken)', len(s)); return
    p = os.path.join(ROOT, 'repertoire.json')
    old = {}
    if farben and os.path.exists(p):
        old = json.load(open(p, encoding='utf-8'))
        for f in ('schwarz', 'weiss'):
            if f not in out and f in old: out[f] = old[f]
    with open(p, 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(',', ':'))
    print('geschrieben', p, os.path.getsize(p), 'Bytes')

# ----------------------------------------------------------------------------------------------------------------------
# Gezielt ersetzen (BT.3): eigene Stockfish-Züge, die in linien-wert.json `schwächer` sind, durch SF.wahl ersetzen und nur
# den Teilbaum darunter neu bauen. Alle übrigen Knoten behalten Inhalt und ID.
def einlesen(B, t):
    """eine Farbe aus repertoire.json zurück in Knoten (Graph, Wahrscheinlichkeiten, Systeme, Namen, Stellungen);
    B.ausgabe() ergibt danach dieselben Knoten. Gibt {id: Brett} zurück."""
    K = t['k']; sysliste = list(B.S)
    B.liste = [None] * (max(int(i, 36) for i in K) + 1); B.knoten = {}
    def nd_von(i): return B.liste[int(i, 36)]
    w = t['wurzel']; b0 = chess.Board()
    r = Knoten(w, fen4(b0), 0, None, 1.0); B.liste[int(w, 36)] = r; B.knoten[r.key] = r
    brett = {w: b0}; ebene = [w]; ply = 0
    while ebene:
        nxt = []
        for i in ebene:
            o = K[i]; nd = nd_von(i); b = brett[i]
            nd.sys = sysliste[o['s']] if 's' in o else None
            nd.nm = o.get('nm') or (nd_von(nd.eltern).nm if nd.eltern else None)
            nd.no = dict(o.get('no', {})); nd.u = o.get('u'); nd.tr = list(o.get('tr', [])); nd.lu = bool(o.get('lu'))
            nd.l = o.get('l'); nd.kf = o.get('kf'); nd.ende = o.get('x')
            kanten = [(kt['m'], kt['n'], kt.get('a', 0.05), not kt.get('t'), kt.get('k') == 'f') for kt in o.get('g', []) if 'n' in kt]
            if 'e' in o and 'n' in o['e']: kanten.append((o['e']['m'], o['e']['n'], 1.0, not o['e'].get('t'), False))
            kanten += [(a['m'], a['n'], 1.0, True, False) for a in o.get('a', [])]
            for san, ci, share, kan, fehler in kanten:
                c = nd_von(ci)
                if c is None:
                    bb = b.copy(); bb.push_san(san)
                    c = Knoten(ci, fen4(bb), ply + 1, None, 0.0); B.liste[int(ci, 36)] = c; B.knoten[c.key] = c
                    brett[ci] = bb; nxt.append(ci)
                c.p += 1.0 if ply == 0 else nd.p * share
                if kan and c.eltern is None:
                    c.eltern = i; c.san = san; c.ank.insert(0, (i, san)); c.fehler_vor = fehler
                else:
                    c.ank.append((i, san))
        for i in ebene:
            o = K[i]; nd = nd_von(i)
            for kt in o.get('g', []):
                k = {x: kt[x] for x in ('m', 'a', 'b', 'c', 'k', 'q', 'gm', 'h') if x in kt}
                if 'n' in kt: k['_n'] = nd_von(kt['n'])
                nd.kanten.append(k)
            if 'e' in o:
                nd.eigen = {x: o['e'][x] for x in ('m', 'ok', 'q', 'v', 'bs') if x in o['e']}
                if 'n' in o['e']: nd.eigen['_n'] = nd_von(o['e']['n'])
            nd.alt = [(a['m'], nd_von(a['n']), a['t']) for a in o.get('a', [])]
        ebene = nxt; ply += 1
    return brett

def ersetzen(prozesse=12, tiefe=12):
    D = lade(); d = json.load(open(os.path.join(ROOT, 'repertoire.json'), encoding='utf-8'))
    motor = Motor(tiefe, prozesse); sf = L.SF(16); sf.motor()
    prot = []
    for farbe, cfg in (('schwarz', SCHWARZ), ('weiss', WEISS)):
        t = d[farbe]
        B = Bauer(cfg, farbe, D, motor, sf)
        brett = einlesen(B, t)
        probe = B.ausgabe()['k']
        if probe != t['k']:
            diff = [i for i in t['k'] if probe.get(i) != t['k'][i]][:5]
            sys.exit(f'{farbe}: Einlesen gibt nicht dieselben Knoten zurück ({diff})')
        schwach = []
        for nd in sorted(filter(None, B.liste), key=lambda n: (n.ply, int(n.id, 36))):
            if not nd.eigen or nd.eigen['q'] != 'S': continue
            b = brett[nd.id]; r = L.P.fertig(sf.z, b, b.parse_san(nd.eigen['m']))
            if r is None: sys.exit(f'{farbe} {nd.id}: Stellung fehlt im Zwischenstand, erst linien-pruef.py rechnen')
            if r[6] == 's': schwach.append(nd)
        print(f'== {farbe}: {len(schwach)} schwächere eigene Stockfish-Züge', flush=True)
        ank0 = {nd.id: len(nd.ank) for nd in filter(None, B.liste)}
        neu_ids = set(); geloescht = []
        for W in schwach:
            if B.liste[int(W.id, 36)] is None: continue   # lag im Teilbaum einer früheren Ersetzung
            b = brett[W.id]; alt = W.eigen; ch0 = alt.get('_n')
            praef = B.S[W.sys]['praef'].split() if W.sys in B.S else ()
            san = sf.wahl(b, praef); u = b.parse_san(san).uci()
            # alte Kante weg, nicht mehr erreichbare Knoten löschen
            W.eigen = None
            if ch0 is not None: ch0.ank = [a for a in ch0.ank if a != (W.id, alt['m'])]
            erreicht = set(); st = [B.liste[0]]
            while st:
                n = st.pop()
                if n.id in erreicht: continue
                erreicht.add(n.id)
                st += [kt['_n'] for kt in n.kanten if kt.get('_n') is not None]
                if n.eigen and n.eigen.get('_n') is not None: st.append(n.eigen['_n'])
                st += [c for _, c, _ in n.alt]
            weg = [n for n in filter(None, B.liste) if n.id not in erreicht]
            for n in weg:
                B.liste[int(n.id, 36)] = None; del B.knoten[n.key]; geloescht.append(n.id)
            for n in filter(None, B.liste):
                if any(a[0] not in erreicht for a in n.ank):
                    n.ank = [a for a in n.ank if a[0] in erreicht]
                if n.eltern is not None and (n.eltern, n.san) not in n.ank:
                    n.eltern, n.san = n.ank[0]
            # neuer Zug, Teilbaum darunter wie beim Bauen
            cps = sf.zug(b, san)
            e = dict(m=san, q='S', v=max(0, sf.best(b) - cps))
            if W.fehler_vor:
                x = motor.batch([(b.fen(), 1, [u])])[0]
                pv = next((p for uu, _, p in x['t'] if uu == u), None) or (x['x'].get(u) or [0, []])[1]
                bb = b.copy(); bs = []
                for uu in pv[:5]:
                    try: bs.append(bb.san(chess.Move.from_uci(uu))); bb.push(chess.Move.from_uci(uu))
                    except Exception: break
                if bs: e['bs'] = bs
            W.eigen = e; neue = []; n0 = len(B.liste)
            sysid = W.sys or B.system_erste(san)
            ch = B.kind(W, b, san, 1.0, sysid, neue)
            if ch is not None: e['_n'] = ch
            cur = neue; ply = W.ply + 1
            for nn, bb in neue: brett[nn.id] = bb
            while cur:
                cur = B.ebene(cur, ply); ply += 1
                for nn, bb in cur: brett[nn.id] = bb
            neu_ids |= {n.id for n in B.liste[n0:] if n is not None}
            Bauer.pfad_von.__defaults__[0].clear()
            prot.append(dict(farbe=farbe, id=W.id, pfad=' '.join(B.pfad_von(W)), alt=alt['m'], neu=san, weg=len(weg),
                             neu_knoten=len(B.liste) - n0))
            print(f"  {W.id} {B.deutsch(B.pfad_von(W))}: {alt['m']} -> {san}, {len(weg)} Knoten weg, "
                  f"{prot[-1]['neu_knoten']} neu", flush=True)
        neu_ids -= set(geloescht)
        # Umstellungen der alten Knoten, deren Ankünfte sich geändert haben
        geaendert = {nd.id for nd in filter(None, B.liste) if nd.id in ank0 and len(nd.ank) != ank0[nd.id]}
        B.nachbereiten(neu_ids)
        for nd in filter(None, B.liste):   # bei alten Knoten nur die Umstellungen neu; alles andere bleibt
            if nd.id in geaendert:
                nd.tr = [B.deutsch(B.pfad_von(B.liste[int(pid, 36)]) + [san]) for pid, san in nd.ank if pid != nd.eltern][:4]
        err, n = B.pruefe_graph()
        if err: sys.exit(f'{farbe}: Fehlkanten {err[:5]}')
        neu_t = B.ausgabe(); neu_t['muster'] = t['muster']; neu_t['stat'] = t['stat']
        d[farbe] = neu_t
        print(f'  {farbe}: {len(geloescht)} Knoten entfernt, {len(neu_ids)} neu, {len(geaendert)} mit geänderten Umstellungen', flush=True)
    motor.ende(); sf.ende()
    p = os.path.join(ROOT, 'repertoire.json')
    with open(p, 'w', encoding='utf-8') as fh:
        json.dump(d, fh, ensure_ascii=False, separators=(',', ':'))
    json.dump(prot, open(os.path.join(CACHE, 'repertoire-ersetzen.json'), 'w'), ensure_ascii=False, indent=1)
    print('geschrieben', p, os.path.getsize(p), 'Bytes')

def bericht():
    d = json.load(open(os.path.join(ROOT, 'repertoire.json'), encoding='utf-8'))
    for f in ('schwarz', 'weiss'):
        t = d[f]; K = t['k']
        tief = {}; fallen = ueb = tr = fe = lu = 0
        for i, n in K.items():
            if 'no' in n and 'f' in n['no']: fallen += 1
            if 'u' in n: ueb += 1
            if 'tr' in n: tr += 1
            if 'lu' in n: lu += 1
            for kt in n.get('g', []):
                if kt.get('k') == 'f': fe += 1
        print(f, 'Knoten', len(K), 'Fallen', fallen, 'Übergänge', ueb, 'Umstellungen', tr, 'Fehlerkanten', fe, 'Lücken', lu, 'Muster', len(t['muster']), t['stat'])

def pfade(farbe, tiefe=99):
    """Hilfsausgabe zum Schreiben der Notizen: kanonische Pfade der Knoten (nach Wahrscheinlichkeit)"""
    d = json.load(open(os.path.join(ROOT, 'repertoire.json'), encoding='utf-8'))
    t = d[farbe]; K = t['k']
    def lauf(i, pfad, dep):
        n = K[i]
        yield i, pfad, n
        if dep >= tiefe: return
        kids = []
        for kt in n.get('g', []):
            if 'n' in kt and not kt.get('t'): kids.append((kt['m'], kt['n']))
        if 'e' in n and 'n' in n['e'] and not n['e'].get('t'): kids.append((n['e']['m'], n['e']['n']))
        for a in n.get('a', []): kids.append((a['m'], a['n']))
        for m, c in kids: yield from lauf(c, pfad + [m], dep + 1)
    for i, p, n in lauf(t['wurzel'], [], 0):
        print(i, ' '.join(p) or '-', '|', 'E:' + n['e']['m'] if 'e' in n else '', ' '.join(f"{k['m']}{int(k.get('a',0)*100)}{k.get('k','')}" for k in n.get('g', [])), n.get('nm', ''))

def pruefen(tiefe, n):
    """eigene Züge mit größerer Tiefe nachprüfen: Verlust gegen den besten Zug"""
    d = json.load(open(os.path.join(ROOT, 'repertoire.json'), encoding='utf-8'))
    motor = Motor(tiefe, 6)
    jobs = []; info = []
    for f in ('schwarz', 'weiss'):
        t = d[f]; K = t['k']
        b0 = chess.Board()
        def lauf(i, b, pfad, dep, seen):
            if i in seen: return
            seen.add(i)
            nd = K[i]
            if 'e' in nd:
                jobs.append((b.fen(), 4, [b.parse_san(nd['e']['m']).uci()])); info.append((f, ' '.join(pfad), nd['e']['m'], nd['e']['v']))
                if 'n' in nd['e']:
                    bb = b.copy(); bb.push_san(nd['e']['m']); lauf(nd['e']['n'], bb, pfad + [nd['e']['m']], dep + 1, seen)
            for kt in nd.get('g', []):
                if 'n' in kt:
                    bb = b.copy(); bb.push_san(kt['m']); lauf(kt['n'], bb, pfad + [kt['m']], dep + 1, seen)
            for a in nd.get('a', []):
                bb = b.copy(); bb.push_san(a['m']); lauf(a['n'], bb, pfad + [a['m']], dep + 1, seen)
        lauf(t['wurzel'], b0, [], 0, set())
    idx = list(range(len(jobs))); random.Random(1).shuffle(idx); idx = idx[:n]
    res = motor.batch([jobs[i] for i in idx])
    schlecht = []
    for i, r in zip(idx, res):
        best = r['t'][0][1]; u = jobs[i][2][0]
        cp = next((c for uu, c, _ in r['t'] if uu == u), None)
        if cp is None: cp = r['x'][u][0]
        if best - cp > 40: schlecht.append((best - cp, info[i]))
    print(f'{len(idx)} Züge geprüft (Tiefe {tiefe}), über 40 cp Verlust: {len(schlecht)}')
    for x in sorted(schlecht, reverse=True): print(' ', x)
    motor.ende()

if __name__ == '__main__':
    a = sys.argv[1:]
    def opt(n, dflt):
        return type(dflt)(a[a.index(n) + 1]) if n in a else dflt
    cmd = a[0] if a else 'bauen'
    if cmd == 'bauen':
        bauen([x for x in a[1:] if x in ('schwarz', 'weiss')], opt('--tiefe', 12), opt('--prozesse', 6), '--trocken' in a)
    elif cmd == 'bericht': bericht()
    elif cmd == 'ersetzen': ersetzen(opt('--prozesse', 12))
    elif cmd == 'pfade': pfade(a[1], tiefe=opt('--tiefe', 99))
    elif cmd == 'pruefen': pruefen(opt('--tiefe', 16), opt('--n', 150))
