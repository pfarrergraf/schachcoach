#!/usr/bin/env python3
"""Statistik echter Lichess-Partien (Elo 1200-1499) -> human.json, traps.json.

Aufruf (WSL2, aus dem Repo-Wurzelordner):
  uv run --no-project --with chess python tools/human.py tree  [pgn.zst]   # Zugbaum bis Halbzug 16 -> .cache/tree.pkl
  uv run --no-project --with chess python tools/human.py eval  [tiefe]     # Stockfish-Bewertungen -> .cache/evals.json
  uv run --no-project --with chess python tools/human.py build             # human.json + traps.json

Quelle: lichess_db_standard_rated_2026-11.pgn.zst, per HTTP-Range die ersten ~4 GB nach .cache/lichess_head.pgn.zst.
Stockfish: $STOCKFISH (oder $SF), sonst .cache/engines/stockfish (nativer Build, README › Engine), zuletzt ~/sf19.
"""
import sys, os, re, json, pickle, subprocess, time, threading, queue
from collections import defaultdict
from multiprocessing import Pool
import chess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, '.cache')
PLY = 16
LO, HI = 1200, 1499
MINN = 100
MINSHARE = 0.02
MAXMOVES = 8
TRAPN = 200
CPRE = re.compile(r'\{[^}]*\}')
TOK = re.compile(r'^(\d+\.+|\$\d+|1-0|0-1|1/2-1/2|\*)$')
EVENT_OK = re.compile(r'Blitz|Rapid|Classical')


def key(b):
    return ' '.join(b.fen().split(' ')[:4])


def sans(text):
    return [t.rstrip('?!') for t in CPRE.sub(' ', text).split() if not TOK.match(t)]


def work(batch):
    nodes = {}
    ok = 0
    for text in batch:
        toks = sans(text)
        if len(toks) < 10:
            continue
        b = chess.Board()
        path = []
        try:
            for t in toks[:PLY]:
                k = key(b)
                m = b.parse_san(t)
                s = b.san(m)
                path.append((k, s, b.fen()))
                b.push(m)
        except Exception:
            continue
        ok += 1
        for k, s, f in path:
            nd = nodes.get(k)
            if nd is None:
                nd = nodes[k] = [f, {}]
            nd[1][s] = nd[1].get(s, 0) + 1
    return ok, nodes


def games(stream):
    """liefert Movetext der passenden Partien; letzte (evtl. abgeschnittene) Partie wird verworfen"""
    hdr = {}
    scanned = 0
    pend = None
    for raw in stream:
        if raw.startswith(b'['):
            if raw.startswith(b'[Event '):
                if pend is not None:
                    yield pend
                    pend = None
                hdr = {}
                scanned += 1
            i = raw.find(b' ')
            hdr[raw[1:i]] = raw[i + 2:-3].decode('utf8', 'replace') if i > 0 else ''
        elif raw.strip():
            try:
                w, bl = int(hdr.get(b'WhiteElo', 0)), int(hdr.get(b'BlackElo', 0))
            except ValueError:
                continue
            if LO <= w <= HI and LO <= bl <= HI and EVENT_OK.search(hdr.get(b'Event', '')):
                pend = raw.decode('utf8', 'replace')
            else:
                pend = None
    # letzte Partie nicht ausgeben (Strom endet abgeschnitten)
    games.scanned = scanned


def stage_tree(path):
    t0 = time.time()
    p = subprocess.Popen(['zstd', '-dc', '-T0', path], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=1 << 24)
    tree = {}
    total_ok = 0
    n_sel = 0
    pool = Pool(28)
    pending = []
    BATCH = 4000

    def merge(res):
        nonlocal total_ok
        ok, nodes = res
        total_ok += ok
        for k, (f, mv) in nodes.items():
            nd = tree.get(k)
            if nd is None:
                tree[k] = nd = [f, {}]
            d = nd[1]
            for s, c in mv.items():
                d[s] = d.get(s, 0) + c

    batch = []
    gen = games(p.stdout)
    for text in gen:
        n_sel += 1
        batch.append(text)
        if len(batch) >= BATCH:
            pending.append(pool.apply_async(work, (batch,)))
            batch = []
            while len(pending) > 60:
                merge(pending.pop(0).get())
            if n_sel % 200000 < BATCH:
                print(f'{n_sel} passende Partien, {time.time()-t0:.0f}s', flush=True)
    if batch:
        pending.append(pool.apply_async(work, (batch,)))
    for r in pending:
        merge(r.get())
    pool.close()
    scanned = getattr(games, 'scanned', 0)
    print(f'Partien gelesen: {scanned}, passend: {n_sel}, brauchbar (>=10 Halbzuege, spielbar): {total_ok}, Stellungen: {len(tree)}', flush=True)
    keep = {k: v for k, v in tree.items() if sum(v[1].values()) >= MINN}
    print(f'Stellungen mit n>={MINN}: {len(keep)}', flush=True)
    with open(os.path.join(CACHE, 'tree.pkl'), 'wb') as f:
        pickle.dump({'games': total_ok, 'scanned': scanned, 'selected': n_sel, 'nodes': keep}, f)
    print(f'{time.time()-t0:.0f}s', flush=True)


# ---------------------------------------------------------------- Stockfish

def mate_cp(n):
    return (10000 - 10 * abs(n)) * (1 if n >= 0 else -1)


def stockfish_path():
    for p in (os.environ.get('STOCKFISH'), os.environ.get('SF'), os.path.join(CACHE, 'engines', 'stockfish')):
        if p and os.path.exists(p):
            return p
    try:  # Worktree: Build im Haupt-Checkout mitbenutzen
        common = subprocess.check_output(['git', 'rev-parse', '--git-common-dir'], cwd=ROOT, text=True, stderr=subprocess.DEVNULL).strip()
        p = os.path.join(os.path.dirname(os.path.abspath(os.path.join(ROOT, common))), '.cache', 'engines', 'stockfish')
        if os.path.exists(p):
            return p
    except Exception:
        pass
    return os.path.expanduser('~/sf19')


class SF:
    def __init__(self, depth, multipv=1):
        exe = stockfish_path()
        self.p = subprocess.Popen([exe], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, bufsize=1)
        self.depth = depth
        self.send('uci')
        self.wait('uciok')
        self.send('setoption name Hash value 128')
        self.send('setoption name Threads value 1')
        if multipv > 1:
            self.send(f'setoption name MultiPV value {multipv}')
        self.send('isready')
        self.wait('readyok')

    def send(self, s):
        self.p.stdin.write(s + '\n')
        self.p.stdin.flush()

    def wait(self, tok):
        for l in self.p.stdout:
            if l.startswith(tok):
                return l

    def search(self, fen):
        """(cp aus Sicht der Seite am Zug, bester Zug als UCI)"""
        self.send('position fen ' + fen)
        self.send(f'go depth {self.depth}')
        sc = 0
        for l in self.p.stdout:
            if l.startswith('info') and ' score ' in l and ' multipv 1 ' in l or (l.startswith('info') and ' score ' in l and 'multipv' not in l):
                t = l.split()
                i = t.index('score')
                sc = mate_cp(int(t[i + 2])) if t[i + 1] == 'mate' else int(t[i + 2])
            elif l.startswith('bestmove'):
                bm = l.split()[1]
                return sc, (None if bm == '(none)' else bm)


    def search_multi(self, fen):
        """[(cp, [uci...]), ...] je MultiPV-Linie (cp aus Sicht der Seite am Zug), beste zuerst"""
        self.send('position fen ' + fen)
        self.send(f'go depth {self.depth}')
        lines = {}
        for l in self.p.stdout:
            if l.startswith('info') and ' score ' in l and ' multipv ' in l and ' pv ' in l and 'bound' not in l:
                t = l.split()
                i = t.index('score')
                sc = mate_cp(int(t[i + 2])) if t[i + 1] == 'mate' else int(t[i + 2])
                lines[int(t[t.index('multipv') + 1])] = (sc, t[t.index('pv') + 1:])
            elif l.startswith('bestmove'):
                return [lines[i] for i in sorted(lines)]


def run_evals(fens, depth, out, label):
    """fens: dict key -> fen. Ergebnis out[key]=[cp,best]; schon vorhandene werden uebersprungen"""
    todo = [(k, f) for k, f in fens.items() if k not in out]
    print(f'{label}: {len(todo)} zu bewerten (schon {len(fens)-len(todo)})', flush=True)
    if not todo:
        return
    q = queue.Queue()
    for it in todo:
        q.put(it)
    done = [0]
    lock = threading.Lock()
    t0 = time.time()

    def runner():
        e = SF(depth)
        while True:
            try:
                k, f = q.get_nowait()
            except queue.Empty:
                break
            b = chess.Board(f)
            if b.is_checkmate():
                r = [-10000, None]
            elif b.is_stalemate() or b.is_insufficient_material():
                r = [0, None]
            else:
                sc, bm = e.search(f)
                r = [sc, bm]
            with lock:
                out[k] = r
                done[0] += 1
                if done[0] % 5000 == 0:
                    print(f'  {done[0]}/{len(todo)} {time.time()-t0:.0f}s', flush=True)
        e.send('quit')

    ths = [threading.Thread(target=runner) for _ in range(int(os.environ.get('NSF', 30)))]
    for t in ths:
        t.start()
    for t in ths:
        t.join()
    print(f'  {label} fertig {time.time()-t0:.0f}s', flush=True)


def child(fen, san):
    b = chess.Board(fen)
    m = b.parse_san(san)
    b.push(m)
    return key(b), b.fen()


def load_tree():
    with open(os.path.join(CACHE, 'tree.pkl'), 'rb') as f:
        return pickle.load(f)


def human_moves(nd):
    n = sum(nd[1].values())
    mv = sorted(nd[1].items(), key=lambda x: -x[1])
    return n, [(s, c, c / n) for s, c in mv if c / n >= MINSHARE][:MAXMOVES]


def stage_eval(depth):
    T = load_tree()
    nodes = T['nodes']
    evp = os.path.join(CACHE, 'evals.json')
    ev = json.load(open(evp)) if os.path.exists(evp) else {}
    ev = {k: v for k, v in ev.items()}
    meta = ev.pop('_depth', None)
    if meta not in (None, depth):
        print('Tiefe weicht ab, beginne neu'); ev = {}
    # A: Stellungen nach den haeufigen Zuegen (human) und nach jedem Zug mit >= TRAPN Partien (Fallenkandidaten)
    A = {}
    P = {}
    for k, nd in nodes.items():
        n = sum(nd[1].values())
        want = {s for s, c, sh in human_moves(nd)[1]} | {s for s, c in nd[1].items() if c >= TRAPN}
        if not want:
            continue
        P[k] = nd[0]
        for s in want:
            ck, cf = child(nd[0], s)
            A[ck] = cf
    print(f'P-Stellungen {len(P)}, Folgestellungen {len(A)}', flush=True)
    def save():
        d = dict(ev); d['_depth'] = depth
        json.dump(d, open(evp, 'w'))
    run_evals(A, depth, ev, 'Folgestellungen'); save()
    # B: Ausgangsstellungen der Fallenkandidaten (bester Zug der stellenden Seite)
    Bf = {}
    for k, nd in nodes.items():
        if any(c >= TRAPN for c in nd[1].values()):
            Bf[k] = nd[0]
    run_evals(Bf, depth, ev, 'Ausgangsstellungen'); save()
    # C: Antworten in Kandidaten (Filter cost<=80, safe>=-60)
    C = {}
    for k, nd in nodes.items():
        if k not in ev:
            continue
        for s, c in nd[1].items():
            if c < TRAPN:
                continue
            ck, cf = child(nd[0], s)
            if ck not in ev or ck not in nodes:
                continue
            mover = -ev[ck][0]
            best = ev[k][0]
            if best - mover > 80 or mover < -60:
                continue
            for r, rc in nodes[ck][1].items():
                if rc >= max(3, 0.003 * sum(nodes[ck][1].values())):
                    rk, rf = child(cf, r)
                    C[rk] = rf
    run_evals(C, depth, ev, 'Antworten'); save()


def start_key():
    return key(chess.Board())


def paths(nodes):
    """kuerzeste SAN-Folge je Stellung (bei Gleichstand die haeufigere), Eltern-Schluessel"""
    from collections import deque
    sk = start_key()
    path = {sk: []}
    parent = {sk: None}
    dq = deque([sk])
    while dq:
        k = dq.popleft()
        nd = nodes.get(k)
        if not nd:
            continue
        for s, c in sorted(nd[1].items(), key=lambda x: -x[1]):
            if c < MINN:
                continue
            ck, _ = child(nd[0], s)
            if ck in nodes and ck not in path:
                path[ck] = path[k] + [s]
                parent[ck] = k
                dq.append(ck)
    return path, parent


def de_san(s):
    t = {'N': 'S', 'B': 'L', 'R': 'T', 'Q': 'D'}
    s = s.replace('O-O', '0-0')
    s = (t.get(s[0], s[0]) + s[1:]) if s else s
    return s.replace('=N', '=S').replace('=B', '=L').replace('=R', '=T').replace('=Q', '=D')


def opening_name(ck, parent, openings):
    while ck is not None:
        nm = openings.get(' '.join(ck.split(' ')[:3]))
        if nm:
            return nm[4:]
        ck = parent.get(ck)
    return None


DEPTH = 16
# Gutachten s2-review: ausdruecklich ausgeschlossen (Zugfolge als Schluessel)
EXCLUDE = {
    'e4 f5 exf5',  # Duras-Gambit: Bestrafung nicht klar abgegrenzt
    'd4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Nc3 Qxf4',  # Englund: Schwarz laesst vorher +2 zu
}
# Gutachten: Fallen, die nach ihrem Motiv statt nach dem Zug benannt werden
MOTIV = {
    'e4 e5 Nf3 Nc6 d4 exd4 Ng5 h6': 'Unkorrektes Springeropfer widerlegen',
    'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5': 'Gambit mit Risiko: Fehlantwort widerlegen',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Nxd4 Qxd4': 'Entwicklungsrückstand bestrafen',
    'e4 e5 Nc3 Nf6 f4 exf4 e5': 'Gegenfesselung',
    'e4 d5 d4 c6 Nc3 dxe4 Nxe4 Nf6 Ng5 h6': 'Springeropfer auf f7 widerlegen',
    'd4 d5 c4 dxc4 Nc3 Nc6 Nf3': 'Voreilige Läuferentwicklung bestrafen',
}
VAL = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9}


def derive_motiv(fen, pv, gain):
    """Motiv aus dem besten Zug und der Hauptvariante; nur wenn eindeutig, sonst None"""
    b = chess.Board(fen)
    us = b.turn
    if gain >= 9000:
        return 'Matt'
    moves = [chess.Move.from_uci(u) for u in pv[:10]]
    first = moves[0]
    fork = False
    if not b.is_capture(first):
        pc = b.piece_at(first.from_square)
        b2 = b.copy()
        b2.push(first)
        t = 0
        for sq in b2.attacks(first.to_square):
            q = b2.piece_at(sq)
            if q and q.color != us and q.piece_type != chess.PAWN:
                if q.piece_type == chess.KING or VAL[q.piece_type] > VAL.get(pc.piece_type, 99) or not b2.is_attacked_by(not us, sq):
                    t += 1
        fork = t >= 2 and pc.piece_type != chess.KING
    got = {}
    lost = {}
    for i, m in enumerate(moves):
        if b.is_capture(m):
            if b.is_en_passant(m):
                pt = chess.PAWN
            else:
                pt = b.piece_at(m.to_square).piece_type
            (got if b.turn == us else lost)[pt] = (got if b.turn == us else lost).get(pt, 0) + 1
        b.push(m)
    net = {pt: got.get(pt, 0) - lost.get(pt, 0) for pt in VAL}
    tot = sum(VAL[pt] * v for pt, v in net.items())
    if len(moves) < 3:
        return None
    if net[chess.QUEEN] >= 1 and tot >= 5:
        return 'Damengewinn'
    if net[chess.ROOK] >= 1 and tot >= 4:
        return 'Turmgewinn'
    if net[chess.KNIGHT] + net[chess.BISHOP] >= 1 and tot >= 3:
        return 'Gabel' if fork else 'Figurengewinn'
    return None


def run_multi(fens, depth, out, label):
    """MultiPV 2; out[key] = [[cp, [uci..]], ...]"""
    todo = [(k, f) for k, f in fens.items() if k not in out]
    print(f'{label}: {len(todo)} zu bewerten (schon {len(fens)-len(todo)})', flush=True)
    if not todo:
        return
    q = queue.Queue()
    for it in todo:
        q.put(it)
    lock = threading.Lock()

    def runner():
        e = SF(depth, 2)
        while True:
            try:
                k, f = q.get_nowait()
            except queue.Empty:
                break
            r = e.search_multi(f)
            with lock:
                out[k] = [[c, pv] for c, pv in r]
        e.send('quit')

    ths = [threading.Thread(target=runner) for _ in range(int(os.environ.get('NSF', 30)))]
    for t in ths:
        t.start()
    for t in ths:
        t.join()


def stage_build():
    T = load_tree()
    nodes = T['nodes']
    ev = json.load(open(os.path.join(CACHE, 'evals.json')))
    openings = json.load(open(os.path.join(ROOT, 'openings.json'), encoding='utf8'))
    H = {}
    for k, nd in nodes.items():
        n, mv = human_moves(nd)
        if n < MINN or not mv:
            continue
        row = []
        for s, c, sh in mv:
            ck, cf = child(nd[0], s)
            e = ev.get(ck)
            if e is None:
                break
            row.append([s, round(sh, 4), -e[0]])
        else:
            H[k] = [n, row]
    with open(os.path.join(ROOT, 'human.json'), 'w', encoding='utf8') as f:
        json.dump(H, f, ensure_ascii=False, separators=(',', ':'))
    print('human.json Stellungen:', len(H), 'Partien:', T['games'])

    path, parent = paths(nodes)
    cand = []
    for k, nd in nodes.items():
        if k not in ev or k not in path:
            continue
        for s, c in nd[1].items():
            if c < TRAPN:
                continue
            ck, cf = child(nd[0], s)
            if ck not in ev or ck not in nodes:
                continue
            mover = -ev[ck][0]
            cost = ev[k][0] - mover
            if cost > 80 or mover < -60:
                continue
            qn = nodes[ck]
            tot = sum(qn[1].values())
            rows = []
            for r, rc in qn[1].items():
                rk, rf = child(cf, r)
                if rk in ev:
                    rows.append((r, rc, -ev[rk][0], ev[rk][0], rk, rf))
            if not rows:
                continue
            bestopp = max(ev[ck][0], max(x[2] for x in rows))
            grob = [(r, rc, after, rk, rf) for r, rc, opp, after, rk, rf in rows if bestopp - opp >= 200]
            p = sum(x[1] for x in grob) / tot
            bad = sorted([x for x in grob if x[2] >= 250], key=lambda x: -x[1])
            if p < 0.25 or not bad or bad[0][1] / tot < 0.05:
                continue
            bm = ev[ck][1]
            if not bm:
                continue
            best = chess.Board(cf).san(chess.Move.from_uci(bm))
            name = opening_name(ck, parent, openings)
            if not name:
                continue
            cand.append(dict(name=f'{name} \u2013 Falle nach {de_san(s)}', side='w' if chess.Board(nd[0]).turn else 'b',
                             line=' '.join(path[k] + [s]), n=c, p=round(p, 3), bad=bad[0][0], badp=round(bad[0][1] / tot, 3),
                             best=best, cost=max(0, cost), safe=mover, _fam=name.split(':')[0], _on=name,
                             _pre=ev[k][0], _rk=bad[0][3], _rf=bad[0][4]))
    print('Kandidaten:', len(cand), flush=True)
    cand.sort(key=lambda x: -x['n'] * x['p'])
    cand = [x for x in cand if x['line'] not in EXCLUDE]

    # Vorfilter mit vorhandenen Bewertungen: Ausgangslage nicht schlechter als -80
    for x in cand:
        if x['_pre'] < -80:
            print('  gestrichen (Ausgangslage %d):' % x['_pre'], x['line'], flush=True)
    cand = [x for x in cand if x['_pre'] >= -80]
    print('nach Ausgangslage >= -80:', len(cand), flush=True)

    # Bewertungen entlang der ganzen Zugfolge (fehlende nachrechnen, Zwischenstand .cache/trapevals.json)
    tp = os.path.join(CACHE, 'trapevals.json')
    ev2 = json.load(open(tp)) if os.path.exists(tp) else {}
    ev2.pop('_depth', None)
    ev2.update(ev)
    ev2.pop('_depth', None)
    need = {}
    for x in cand:
        b = chess.Board()
        x['_pos'] = [key(b)]
        for m in x['line'].split():
            b.push_san(m)
            x['_pos'].append(key(b))
            if x['_pos'][-1] not in ev2:
                need[x['_pos'][-1]] = b.fen()
    extra = {k: v for k, v in ev2.items() if k not in ev}
    run_evals(need, DEPTH, extra, 'Zugfolgen')
    json.dump(extra, open(tp, 'w'))
    ev2.update(extra)
    keep = []
    for x in cand:
        mine = 0 if x['side'] == 'w' else 1
        losses = []
        for i in range(len(x['_pos']) - 1):
            if i % 2 == mine:
                losses.append(max(0, ev2[x['_pos'][i]][0] + ev2[x['_pos'][i + 1]][0]))
        x['cum'] = sum(losses)
        x['_max'] = max(losses)
        if x['cum'] > 120 or x['_max'] > 80:
            print('  gestrichen (cum %d, groesster Einzelverlust %d):' % (x['cum'], x['_max']), x['line'], flush=True)
            continue
        keep.append(x)
    print('nach cum <= 120 und Einzelzug <= 80:', len(keep), flush=True)
    cand = keep

    # Bestrafung: MultiPV 2 nach dem Fehlzug
    mp = os.path.join(CACHE, 'trapmulti.json')
    mv2 = json.load(open(mp)) if os.path.exists(mp) else {}
    need = {x['_rk']: x['_rf'] for x in cand if x['_rk'] not in mv2}
    run_multi(need, DEPTH, mv2, 'Bestrafung')
    json.dump(mv2, open(mp, 'w'))
    keep = []
    for x in cand:
        lines = mv2[x['_rk']]
        if not lines:
            continue
        x['_pv'] = ' '.join(lines[0][1][:10])
        gain = lines[0][0]
        margin = gain - lines[1][0] if len(lines) > 1 else 10000
        if margin < 100 or gain < 200:
            print('  gestrichen (Vorsprung %d, Gewinn %d):' % (margin, gain), x['line'], flush=True)
            continue
        b = chess.Board(x['_rf'])
        x['punish'] = b.san(chess.Move.from_uci(lines[0][1][0]))
        x['gain'] = gain
        x['type'] = 'falle' if x['_pre'] <= 150 else 'verwerten'
        mt = MOTIV.get(x['line']) or derive_motiv(x['_rf'], lines[0][1], gain)
        if mt:
            x['motiv'] = mt
        keep.append(x)
    print('nach eindeutiger Bestrafung:', len(keep), flush=True)

    out, fam, seen = [], defaultdict(int), set()
    for x in keep:
        if x['_on'] in seen or fam[x['_fam']] >= 3:
            continue
        seen.add(x['_on'])
        fam[x['_fam']] += 1
        out.append(x)
        if len(out) >= 60:
            break
    for x in out:
        for f in [f for f in x if f.startswith('_')]:
            x.pop(f)
    order = ['name', 'motiv', 'type', 'side', 'line', 'n', 'p', 'bad', 'badp', 'best', 'cost', 'cum', 'safe', 'punish', 'gain']
    out = [{f: x[f] for f in order if f in x} for x in out]
    with open(os.path.join(ROOT, 'traps.json'), 'w', encoding='utf8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print('traps.json:', len(out), '| w:', sum(x['side'] == 'w' for x in out), 'b:', sum(x['side'] == 'b' for x in out),
          '| falle:', sum(x['type'] == 'falle' for x in out), 'verwerten:', sum(x['type'] == 'verwerten' for x in out))


if __name__ == '__main__':
    os.makedirs(CACHE, exist_ok=True)
    st = sys.argv[1]
    if st == 'tree':
        stage_tree(sys.argv[2] if len(sys.argv) > 2 else os.path.join(CACHE, 'lichess_head.pgn.zst'))
    elif st == 'eval':
        stage_eval(int(sys.argv[2]) if len(sys.argv) > 2 else 14)
    elif st == 'build':
        stage_build()
