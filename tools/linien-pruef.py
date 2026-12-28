#!/usr/bin/env python3
"""Buch und Engine: jeden Halbzug jeder Linie in linien.json und jeden eigenen Zug im Baum repertoire.json mit hoher
Tiefe prüfen -> linien-wert.json.

Aufruf (WSL2, aus dem Repo-Wurzelordner):
  STOCKFISH=$HOME/.local/bin/stockfish uv run --no-project --with chess python tools/linien-pruef.py rechnen [--motoren 6] [--faeden 2] [--max N]
  uv run --no-project --with chess python tools/linien-pruef.py stand                    # wie viele Stellungen fehlen noch
  uv run --no-project --with chess python tools/linien-pruef.py schreiben [--teil DATEI] # linien-wert.json aus dem Zwischenstand
  uv run --no-project --with chess python tools/linien-pruef.py bericht                  # Bericht in docs/buch-und-engine.md

Rechnen ist fortsetzbar: Jede fertige Stellung landet im Zwischenstand (Vorgabe ~/.local/share/schachcoach/linien-pruef.json,
anders per LINIEN_PRUEF). Abbrechen und neu starten verliert höchstens die letzten zehn Stellungen. Eine Sperrdatei
(<Zwischenstand>.lock mit der Prozessnummer) verhindert zwei gleichzeitige Läufe. Höchstens 12 Fäden (Motoren × Fäden).
`schreiben --teil DATEI` schreibt, was schon gerechnet ist, in DATEI (Stellungen ohne Werte fehlen dort), zum Prüfen von
Format und Größe vor dem Ende des Laufs.

Je Stellung: Stockfish MultiPV 3, Tiefe 26; ist der Abstand zwischen bestem und zweitbestem Zug unter 15 Hundertstel,
zusätzlich Tiefe 30. Der Zug der Linie bekommt, wenn er nicht unter den drei besten steht, eine eigene Suche gleicher
Tiefe (searchmoves). Mitgeschrieben wird der beste Zug jeder Iterationstiefe ab 22 (für „stabil vorn“).
Format und Einstufung: docs/buch-und-engine.md.
"""
import sys, os, json, time, hashlib, subprocess, atexit
from multiprocessing import Pool
import chess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TIEFE = 26
KNAPP_TIEFE = 30
KNAPP = 15        # Abstand bester – zweitbester unter diesem Wert (cp): zusätzlich KNAPP_TIEFE
GLEICH = 10       # Verlust bis hierher: gleichwertig
FENSTER = 22      # „stabil“: bester Zug vorn in jeder Iterationstiefe ab hier bis zur Endtiefe
MULTIPV = 3
HASH = 1024       # MB je Motor
MAXFAEDEN = 12
MATT = 10000      # Matt in n Zügen = ±(MATT - n)
ZWISCHEN = os.environ.get('LINIEN_PRUEF', os.path.expanduser('~/.local/share/schachcoach/linien-pruef.json'))
BAEUME = ('schwarz', 'weiss')


def fen4(b):
    return ' '.join(b.fen(en_passant='legal').split(' ')[:4])


def summe(d):
    """Prüfsumme der Linien: sha256 über 'id z' je Linie (Reihenfolge wie in der Datei), erste 16 Hex-Zeichen.
    Dieselbe Rechnung steht in tests/linien-wert.test.mjs."""
    t = ''.join(f"{l['id']} {l['z']}\n" for s in d['systeme'] for l in s['linien'])
    return hashlib.sha256(t.encode('utf-8')).hexdigest()[:16]


def motorpfad():
    for p in (os.environ.get('STOCKFISH'), os.path.expanduser('~/.local/bin/stockfish')):
        if p and os.path.exists(p):
            return p
    sys.exit('Stockfish fehlt: STOCKFISH=… setzen')


# ---------------------------------------------------------------- Stockfish
class Motor:
    def __init__(self, faeden):
        self.p = subprocess.Popen([motorpfad()], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
        self.send('uci')
        self.name = ''
        for l in self.p.stdout:
            if l.startswith('id name '):
                self.name = l[8:].strip()
            if l.startswith('uciok'):
                break
        self.send(f'setoption name Threads value {faeden}')
        self.send(f'setoption name Hash value {HASH}')
        self.send('isready'); self.warte('readyok')

    def send(self, s):
        self.p.stdin.write(s + '\n'); self.p.stdin.flush()

    def warte(self, w):
        for l in self.p.stdout:
            if l.startswith(w):
                return

    def suche(self, fen, tiefe, multipv, moves=None):
        """([[uci, cp], …] nach Rang bei der Endtiefe, {tiefe: uci} bester Zug je Iterationstiefe ab FENSTER);
        cp aus Sicht des Ziehenden"""
        self.send(f'setoption name MultiPV value {multipv}')
        self.send('position fen ' + fen)
        self.send(f'go depth {tiefe}' + (' searchmoves ' + ' '.join(moves) if moves else ''))
        res = {}; pv1 = {}
        for l in self.p.stdout:
            if l.startswith('info') and ' pv ' in l and ' score ' in l:
                t = l.split()
                if 'lowerbound' in t or 'upperbound' in t:
                    continue
                d = int(t[t.index('depth') + 1])
                mp = int(t[t.index('multipv') + 1]) if 'multipv' in t else 1
                i = t.index('score')
                v = int(t[i + 2])
                cp = v if t[i + 1] == 'cp' else (MATT - abs(v)) * (1 if v > 0 else -1)
                res[mp] = (d, t[t.index('pv') + 1], cp)
                if mp == 1 and d >= FENSTER:
                    pv1[str(d)] = t[t.index('pv') + 1]
            elif l.startswith('bestmove'):
                break
        ok = [res[k] for k in sorted(res) if res[k][0] == tiefe]
        if not ok:   # Matt in wenigen Zügen: Stockfish hört vor der Endtiefe auf
            ok = [res[k] for k in sorted(res)]
        return [[u, cp] for (_, u, cp) in ok], pv1


def pruefe_stellung(m, fen, zuege):
    """{'t':[26] oder [26,30], 'r':{tiefe:[[uci,cp],…]}, 'p':{tiefe:{iterationstiefe:uci}}, 'x':{uci:cp}}
    (x = eigene Suche bei der Endtiefe für Linienzüge außerhalb der drei besten)"""
    n = chess.Board(fen).legal_moves.count()
    r = {}; p = {}
    r[str(TIEFE)], p[str(TIEFE)] = m.suche(fen, TIEFE, min(MULTIPV, n))
    t = [TIEFE]
    a = r[str(TIEFE)]
    if len(a) > 1 and a[0][1] - a[1][1] < KNAPP:
        r[str(KNAPP_TIEFE)], p[str(KNAPP_TIEFE)] = m.suche(fen, KNAPP_TIEFE, min(MULTIPV, n))
        t.append(KNAPP_TIEFE)
    end = [u for u, _ in r[str(t[-1])]]
    x = {u: m.suche(fen, t[-1], 1, [u])[0][0][1] for u in zuege if u not in end}
    return dict(t=t, r=r, p=p, x=x)


_M = None
def _init(faeden):
    global _M
    _M = Motor(faeden)

def _arbeit(job):
    k, fen, zuege, tiefe = job
    t0 = time.time()
    try:
        if tiefe:   # Stellung schon gerechnet, nur neue Züge nachtragen
            e = dict(x={u: _M.suche(fen, tiefe, 1, [u])[0][0][1] for u in zuege})
        else:
            e = pruefe_stellung(_M, fen, zuege)
    except Exception as ex:
        return k, None, f'{type(ex).__name__}: {ex} | {fen} {zuege}', _M.name
    return k, e, time.time() - t0, _M.name


# ---------------------------------------------------------------- Daten
def lade(name):
    return json.load(open(os.path.join(ROOT, name), encoding='utf-8'))


def baum_stellungen(R):
    """{baum: {knoten-id: (Board, eigener Zug als Move)}} für jeden Knoten mit eigenem Zug, Weg ab der Wurzel"""
    out = {}
    for f in BAEUME:
        T = R[f]; K = T['k']; seen = {}; stack = [(T['wurzel'], chess.Board())]
        while stack:
            nid, b = stack.pop()
            if nid in seen:
                continue
            seen[nid] = b
            n = K[nid]
            for g in n.get('g', []) + n.get('a', []) + ([n['e']] if n.get('e') else []):
                if g.get('n') is not None:
                    c = b.copy(); c.push_san(g['m']); stack.append((g['n'], c))
        out[f] = {nid: (b, b.parse_san(K[nid]['e']['m'])) for nid, b in seen.items() if K[nid].get('e')}
    return out


def stellungen(d, R):
    """{fen4: (fen, {uci der zu prüfenden Züge})}: erst alle Linien (Endstellungen ohne Zug), dann die eigenen Züge im Baum"""
    out = {}
    for s in d['systeme']:
        for l in s['linien']:
            b = chess.Board()
            for t in l['z'].split():
                mv = b.parse_san(t)
                out.setdefault(fen4(b), (b.fen(), set()))[1].add(mv.uci())
                b.push(mv)
            if not b.is_game_over():
                out.setdefault(fen4(b), (b.fen(), set()))
    for f, kn in baum_stellungen(R).items():
        for nid, (b, mv) in kn.items():
            out.setdefault(fen4(b), (b.fen(), set()))[1].add(mv.uci())
    return out


def lade_zwischen():
    if os.path.exists(ZWISCHEN):
        return json.load(open(ZWISCHEN))
    return {'motor': None, 'p': {}}


def sichere(z):
    os.makedirs(os.path.dirname(ZWISCHEN), exist_ok=True)
    tmp = ZWISCHEN + '.tmp'
    with open(tmp, 'w') as fh:
        json.dump(z, fh, separators=(',', ':'))
    os.replace(tmp, ZWISCHEN)


def sperre():
    lock = ZWISCHEN + '.lock'
    if os.path.exists(lock):
        try:
            pid = int(open(lock).read().strip())
            os.kill(pid, 0)
            sys.exit(f'Es rechnet schon ein Lauf (Prozess {pid}, {lock}). Kein zweiter Lauf.')
        except (ValueError, ProcessLookupError):
            pass
    os.makedirs(os.path.dirname(lock), exist_ok=True)
    open(lock, 'w').write(str(os.getpid()))
    atexit.register(lambda: os.path.exists(lock) and open(lock).read().strip() == str(os.getpid()) and os.remove(lock))


def fehlend(st, z):
    jobs = []
    for k, (fen, zuege) in st.items():
        e = z['p'].get(k)
        # fehlt, alt (ohne Iterationstiefen) oder mit zu kurzer Liste der Endtiefe: ganz neu rechnen
        if e is None or 'p' not in e or len(e['r'][str(e['t'][-1])]) < min(MULTIPV, chess.Board(fen).legal_moves.count()):
            jobs.append((k, fen, sorted(zuege), None))
            continue
        drin = {u for u, _ in e['r'][str(e['t'][-1])]} | set(e['x'])
        nach = sorted(u for u in zuege if u not in drin)
        if nach:   # neuer Zug in schon gerechneter Stellung: nur dieser Zug fehlt
            jobs.append((k, fen, nach, e['t'][-1]))
    return jobs


def rechnen(motoren, faeden, maxn):
    if motoren * faeden > MAXFAEDEN:
        sys.exit(f'höchstens {MAXFAEDEN} Fäden (Motoren × Fäden)')
    sperre()
    st = stellungen(lade('linien.json'), lade('repertoire.json'))
    z = lade_zwischen()
    jobs = fehlend(st, z)
    if maxn:
        jobs = jobs[:maxn]
    print(f'{len(st)} Stellungen, {len(jobs)} zu rechnen, {motoren} Motoren × {faeden} Fäden, {time.strftime("%Y-%m-%d %H:%M:%S")}', flush=True)
    if not jobs:
        return
    t0 = time.time(); n = 0; fehler = 0
    z['einst'] = dict(tiefe=TIEFE, knapp=KNAPP, knappTiefe=KNAPP_TIEFE, fenster=FENSTER, multipv=MULTIPV, faeden=faeden, motoren=motoren, hash=HASH)
    with Pool(motoren, initializer=_init, initargs=(faeden,)) as pool:
        for k, e, dt, name in pool.imap_unordered(_arbeit, jobs):
            n += 1
            if e is None:
                fehler += 1
                print('  FEHLER', dt, flush=True)
                continue
            if 'r' in e:
                z['p'][k] = e
            else:
                z['p'][k]['x'].update(e['x'])
            z['motor'] = name
            if n % 10 == 0 or n == len(jobs):
                sichere(z)
                rest = (time.time() - t0) / n * (len(jobs) - n)
                print(f'  {n}/{len(jobs)} {time.strftime("%H:%M:%S")} letzte {dt:.0f}s, Rest etwa {rest/60:.0f} min, Fehler {fehler}', flush=True)
    sichere(z)
    print(f'fertig {time.strftime("%Y-%m-%d %H:%M:%S")}, Fehler {fehler}', flush=True)


# ---------------------------------------------------------------- Auswertung
def eintrag(b, e, mv):
    """[t, e, b, z, d, v, k, u] für den Zug mv in Stellung b (Bedeutung: docs/buch-und-engine.md)"""
    uci = mv.uci()
    t = e['t'][-1]
    end = e['r'][str(t)]
    cp = dict((u, c) for u, c in end).get(uci, e['x'].get(uci))
    if cp is None:
        raise KeyError(f'Zug {uci} fehlt im Zwischenstand: {b.fen()}')
    best = end[0][1]
    weiss = 1 if b.turn == chess.WHITE else -1
    san = lambda u: b.san(chess.Move.from_uci(u))
    zweit = san(end[1][0]) if len(end) > 1 else None
    d = best - end[1][1] if len(end) > 1 else None
    v = max(0, best - cp)
    # stabil: der beste Zug der Endtiefe führt in jeder Iterationstiefe ab FENSTER, in allen gerechneten Suchen
    vorn = [u for p in e['p'].values() for u in p.values()]
    u = 1 if all(x == end[0][0] for x in vorn) else 0
    if b.legal_moves.count() == 1:
        u, v = 1, 0
    k = 'b' if end[0][0] == uci and u else ('g' if v <= GLEICH else 's')
    return [t, best * weiss, san(end[0][0]), zweit, d, v, k, u]


def endwert(b, z):
    if b.is_checkmate():
        return -MATT * (1 if b.turn == chess.WHITE else -1)
    if b.is_game_over():
        return 0
    e = z['p'].get(fen4(b))
    if not e or 'p' not in e:
        return None
    return e['r'][str(e['t'][-1])][0][1] * (1 if b.turn == chess.WHITE else -1)


def fertig(z, b, mv):
    e = z['p'].get(fen4(b))
    if not e or 'p' not in e:
        return None
    try:
        return eintrag(b, e, mv)
    except KeyError:
        return None


def schreiben(teil=None):
    d = lade('linien.json'); R = lade('repertoire.json')
    z = lade_zwischen()
    st = stellungen(d, R)
    fehlt = fehlend(st, z)
    if fehlt and not teil:
        sys.exit(f'{len(fehlt)} Stellungen fehlen noch im Zwischenstand ({ZWISCHEN}); erst rechnen')
    ei = z.get('einst', {})
    out = dict(v=1, motor=z['motor'], einst=dict(tiefe=TIEFE, knappTiefe=KNAPP_TIEFE, knapp=KNAPP, gleich=GLEICH,
               fenster=FENSTER, multipv=MULTIPV, faeden=ei.get('faeden', 0) * ei.get('motoren', 0), hash=HASH),
               summe=summe(d), linien={}, baum={})
    for s in d['systeme']:
        for l in s['linien']:
            b = chess.Board(); h = []
            for t in l['z'].split():
                mv = b.parse_san(t)
                h.append(fertig(z, b, mv))
                b.push(mv)
            if teil and None in h:
                continue
            out['linien'][l['id']] = dict(h=h, ez=endwert(b, z))
    for f, kn in baum_stellungen(R).items():
        out['baum'][f] = {}
        for nid, (b, mv) in kn.items():
            r = fertig(z, b, mv)
            if r is not None:
                out['baum'][f][nid] = r
    p = teil or os.path.join(ROOT, 'linien-wert.json')
    with open(p, 'w', encoding='utf-8') as fh:
        kopf = {k: v for k, v in out.items() if k not in ('linien', 'baum')}
        j = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
        fh.write(j(kopf)[:-1] + ',"linien":{\n')
        fh.write(',\n'.join(j(k) + ':' + j(v) for k, v in out['linien'].items()))
        fh.write('\n},"baum":{\n')
        fh.write(',\n'.join(j(f) + ':' + j(v) for f, v in out['baum'].items()))
        fh.write('\n}}\n')
    print('geschrieben', p, os.path.getsize(p), 'Bytes,', len(out['linien']), 'Linien,',
          sum(len(v) for v in out['baum'].values()), 'Baumknoten')


QUELLE = dict(V='Vorspann', L='Lektion', P='Systemzug', G='Großmeister', H='Spieler 1200–1499', S='Stockfish', N='Festlegung')

def worte(cp):
    """Bewertung (Weiß-Sicht) in Worten"""
    a = abs(cp); f = 'Weiß' if cp > 0 else 'Schwarz'
    if a >= MATT - 100: return f'Matt für {f}'
    if a < 25: return 'ausgeglichen'
    if a <= 80: return f'etwas besser für {f}'
    if a <= 200: return f'deutlich besser für {f}'
    return f'klar besser für {f}'

def bauern(cp):
    return f'{cp / 100:+.2f}'.replace('.', ',') if abs(cp) < MATT - 100 else ('+M' if cp > 0 else '−M')

def zuglabel(i, san):
    return f'{i // 2 + 1}.{san}' if i % 2 == 0 else f'{i // 2 + 1}…{san}'

def bericht_text():
    d = lade('linien.json'); R = lade('repertoire.json'); W = lade('linien-wert.json')
    assert W['summe'] == summe(d), 'linien-wert.json passt nicht zu linien.json'
    o = []
    o.append(f"Stand: {W['motor']}, Tiefe {W['einst']['tiefe']} (knapp: {W['einst']['knappTiefe']}), MultiPV {W['einst']['multipv']}. "
             f"Erzeugt mit `tools/linien-pruef.py bericht`, nicht von Hand ändern.\n")
    # Buchtiefe und Quellen je System
    o.append('### Buchtiefe und Quellen je System\n')
    o.append('Buchtiefe = Züge vor dem ersten Stockfish-Zug (`th`), als Zugnummer des letzten Buchzugs. '
             'Bewertung am Buchende in Bauern aus Sicht von Weiß, Mittel über die Linien.\n')
    o.append('| System | Seite | Linien | Buchtiefe kürzeste / mittlere / längste | Bewertung am Buchende (Mittel) | V | L | P | G | H | S |')
    o.append('|---|---|---|---|---|---|---|---|---|---|---|')
    def buchende(l):
        w = W['linien'][l['id']]
        return w['h'][l['th']][1] if l['th'] < len(w['h']) else w['ez']
    def zugnr(th):
        return (th - 1) // 2 + 1 if th else 0
    for s in d['systeme']:
        th = sorted(l['th'] for l in s['linien'])
        med = th[len(th) // 2]
        q = {c: sum(l['q'].count(c) for l in s['linien']) for c in 'VLPGHS'}
        ev = round(sum(buchende(l) for l in s['linien']) / len(s['linien']))
        o.append(f"| {s['name']} | {'Weiß' if s['seite'] == 'w' else 'Schwarz'} | {len(s['linien'])} | "
                 f"Zug {zugnr(th[0])} / {zugnr(med)} / {zugnr(th[-1])} | {bauern(ev)} | " + ' | '.join(str(q[c]) for c in 'VLPGHS') + ' |')
    o.append('\nV Vorspann, L Lektion, P Systemzug, G Großmeisterpartien, H Spieler 1200–1499, S Stockfish (Halbzüge, über alle Linien gezählt).\n')
    # Buchende je Linie
    o.append('### Bewertung am Buchende je Linie\n')
    o.append('| Linie | Name | Buch bis | Bewertung | in Worten | Tiefe |')
    o.append('|---|---|---|---|---|---|')
    for s in d['systeme']:
        for l in s['linien']:
            z = l['z'].split(); w = W['linien'][l['id']]
            ev = buchende(l)
            bis = zuglabel(l['th'] - 1, z[l['th'] - 1]) if l['th'] else '–'
            t = w['h'][l['th']][0] if l['th'] < len(z) else W['einst']['tiefe']
            o.append(f"| `{l['id']}` | {l['n']} | {bis} | {bauern(ev)} | {worte(ev)} | {t} |")
    # Stockfish-Züge, die nicht bester oder gleichwertig sind
    def liste(eigen):
        seen = {}
        for s in d['systeme']:
            for l in s['linien']:
                z = l['z'].split(); b = chess.Board()
                for i, m in enumerate(z):
                    mein = (i % 2 == 0) == (s['seite'] == 'w')
                    r = W['linien'][l['id']]['h'][i]
                    if l['q'][i] == 'S' and mein == eigen and r[6] == 's':
                        key = (fen4(b), m)
                        if key in seen: seen[key][3] += 1
                        else: seen[key] = [l['id'], zuglabel(i, m), r, 1]
                    b.push_san(m)
        return list(seen.values())
    for eigen, titel in ((True, 'eigene Züge'), (False, 'Gegnerzüge')):
        L = liste(eigen)
        o.append(f'\n### Stockfish-Züge in den Linien, die nicht bester oder gleichwertig sind: {titel} ({len(L)})\n')
        if not L:
            o.append('Keine.'); continue
        o.append('| Linie | Zug | bester Zug | Verlust | Tiefe | Linien |')
        o.append('|---|---|---|---|---|---|')
        for lid, lab, r, n in sorted(L, key=lambda x: -x[2][5]):
            o.append(f'| `{lid}` | {lab} | {r[2]} | {r[5]} | {r[0]} | {n} |')
    # Baum
    o.append('\n### Eigene Züge im Baum `repertoire.json` mit Quelle Stockfish\n')
    for f, kn in baum_stellungen(R).items():
        K = R[f]['k']; s_ = [nid for nid in kn if K[nid]['e']['q'] == 'S']
        schw = [(nid, W['baum'][f][nid]) for nid in s_ if W['baum'][f][nid][6] == 's']
        o.append(f"{'Schwarz' if f == 'schwarz' else 'Weiß'}: {len(s_)} Stockfish-Züge, davon {len(schw)} nicht bester oder gleichwertig.\n")
        if schw:
            o.append('| Knoten | Zug | bester Zug | Verlust | Tiefe |')
            o.append('|---|---|---|---|---|')
            for nid, r in sorted(schw, key=lambda x: -x[1][5]):
                o.append(f"| `{nid}` | {K[nid]['e']['m']} | {r[2]} | {r[5]} | {r[0]} |")
            o.append('')
    # Übersicht der Einstufung je Quelle (eigene Züge)
    o.append('### Einstufung der eigenen Züge je Quelle\n')
    o.append('| Quelle | bester | gleichwertig | schwächer | größter Verlust |')
    o.append('|---|---|---|---|---|')
    zahl = {}
    for s in d['systeme']:
        for l in s['linien']:
            b = chess.Board()
            for i, m in enumerate(l['z'].split()):
                if (i % 2 == 0) == (s['seite'] == 'w'):
                    key = (fen4(b), m)
                    zahl.setdefault(l['q'][i], {})[key] = W['linien'][l['id']]['h'][i]
                b.push_san(m)
    for f, kn in baum_stellungen(R).items():
        for nid, (b, mv) in kn.items():
            zahl.setdefault('Baum ' + R[f]['k'][nid]['e']['q'], {})[(fen4(b), b.san(mv))] = W['baum'][f][nid]
    for q in sorted(zahl, key=lambda x: (x.startswith('Baum'), 'VLPGHSN'.find(x[-1]))):
        rs = list(zahl[q].values())
        name = ('Baum: ' if q.startswith('Baum') else 'Linien: ') + QUELLE[q[-1]]
        o.append(f"| {name} | {sum(r[6] == 'b' for r in rs)} | {sum(r[6] == 'g' for r in rs)} | {sum(r[6] == 's' for r in rs)} | {max(r[5] for r in rs)} |")
    o.append('\nJede Stellung zählt einmal, auch wenn mehrere Linien durch sie laufen.')
    return '\n'.join(o) + '\n'


def bericht():
    p = os.path.join(ROOT, 'docs', 'buch-und-engine.md')
    t = open(p, encoding='utf-8').read()
    a, b = '<!-- bericht -->', '<!-- /bericht -->'
    if a not in t:
        sys.exit('Markierung fehlt in docs/buch-und-engine.md')
    vor, rest = t.split(a, 1); _, nach = rest.split(b, 1)
    open(p, 'w', encoding='utf-8').write(vor + a + '\n' + bericht_text() + b + nach)
    print('Bericht geschrieben:', p)


def stand():
    st = stellungen(lade('linien.json'), lade('repertoire.json')); z = lade_zwischen()
    f = fehlend(st, z)
    knapp = sum(1 for e in z['p'].values() if len(e['t']) > 1)
    lock = ZWISCHEN + '.lock'
    print(f'{len(st)} Stellungen, {len(st) - len(f)} fertig, {len(f)} fehlen; {knapp} mit Tiefe {KNAPP_TIEFE}; Motor {z.get("motor")}; '
          f'Sperre {open(lock).read().strip() if os.path.exists(lock) else "-"}')


if __name__ == '__main__':
    a = sys.argv[1:]
    def opt(name, std):
        return a[a.index(name) + 1] if name in a else std
    if not a or a[0] == 'stand':
        stand()
    elif a[0] == 'rechnen':
        rechnen(int(opt('--motoren', 6)), int(opt('--faeden', 2)), int(opt('--max', 0)))
    elif a[0] == 'schreiben':
        schreiben(opt('--teil', None))
    elif a[0] == 'bericht':
        bericht()
    else:
        print(__doc__)
