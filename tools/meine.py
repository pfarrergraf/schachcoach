#!/usr/bin/env python3
"""Eigene Lichess-Partien auswerten -> Profil für den Coach der Schachcoach-App.

Läuft auf dem PC (WSL2, native Stockfish), das Ergebnis wird privat aufs Handy übertragen.
Alle persönlichen Daten liegen nur unter .cache/meine/ (git-ignoriert), Ordner änderbar mit MEINE_DIR.

Aufruf (WSL2, aus dem Repo-Wurzelordner):
  uv run --no-project --with chess python tools/meine.py holen    [--name <Lichess-Name>]   # 1. Partien -> partien.ndjson (inkrementell); der Name wird privat gemerkt
  uv run --no-project --with chess python tools/meine.py analyse  [--tiefe 14] [--prozesse 36] [--max N]   # 2. -> analyse.jsonl
  uv run --no-project --with chess python tools/meine.py profil                    # 3. -> profil.json (< 1 MB)
  uv run --no-project --with chess python tools/meine.py bericht  [bericht.md]     # 4. ohne Datei: Kennzahlen als Text; mit Datei: Bericht ins Profil
  uv run --no-project --with chess python tools/meine.py teilen                    # Übertragung: uebertragen.html + profil.code.txt
  uv run --no-project --with chess python tools/meine.py pgn datei.pgn --name X    # Testhilfe: PGN (mit %clk) wie Lichess-NDJSON ablegen

Stufen
  holen    GET /api/games/user/<Name> (evals, clocks, opening, accuracy, division, pgnInJson), Schlüssel aus .env im
           Haupt-Checkout (LICHESS_TOKEN=lip_…), nie ausgegeben. Ein Strom, bei 429 eine Minute warten, danach weiter
           ab der letzten Partie. Erneuter Aufruf holt nur Neues (since = letzte Partie + 1).
  analyse  Je Partie jede Stellung mit Stockfish (1 Thread je Prozess, Tiefe 14; in entschiedenen Stellungen flacher).
           Hat Lichess die Partie schon analysiert, zählen dessen Bewertungen; Stockfish liefert dann nur den besten Zug
           an Fehlerstellen. Ergebnis je eigenem Zug: Bewertung vorher/nachher, Verlust in Gewinnprozent, Restzeit, Zeit
           des Zuges, Phase. Fehler (Verlust >= 10 Punkte) werden eingeteilt in: Einsteller, Drohung übersehen,
           Taktik verpasst (mit Motiv), Zeitnot (<10 % der Grundzeit übrig), Schnellschuss (<2 s bei kritischer Stellung),
           Eröffnungsabweichung (Zug nicht im Zugbaum echter Spieler deiner Stärke, human.json), sonstiges.
           Fortsetzbar: schon ausgewertete Partien (analyse.jsonl) werden übersprungen.
  aufgaben Aufgabenverlauf (/api/puzzle/activity) -> aufgaben.ndjson; profil wertet ihn je Thema aus, verknüpft mit Partiefehlern.
  profil   Kennzahlen je Zeitkontrolle und Farbe, Fehlstellungen (liegen schwarm/karten.json mit geprüften Erklärkarten vor, sind
           es diese samt `muster` aus schwarm/muster.md, sonst die 150 lehrreichsten), Eröffnungsbilanz, Eröffnungsbaum,
           Hinweise für den Coach, Wertungsverlauf -> profil.json.
  bericht  Der Coaching-Bericht wird von Claude aus den Kennzahlen geschrieben und hier ins Feld `bericht` gelegt.
  teilen   uebertragen.html (Profil als Download plus Code zum Einfügen) und profil.code.txt (gzip+base64).
"""
import sys, os, re, io, json, math, time, gzip, base64, argparse, subprocess, urllib.request, urllib.error
from collections import defaultdict, Counter
from multiprocessing import Pool
import chess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.environ.get('MEINE_DIR') or os.path.join(ROOT, '.cache', 'meine')
RAW = os.path.join(DIR, 'partien.ndjson')
ANA = os.path.join(DIR, 'analyse.jsonl')
PROF = os.path.join(DIR, 'profil.json')
DENKEN = os.path.join(DIR, 'denken', 'denken.json')   # von mitdenken.py pruefen
VERSION = 3
GRENZE = 1_000_000   # Profil höchstens so groß (Bytes)
CODE_MAX = 250_000   # längerer Code wird nicht angeboten, nur die Datei
VAL = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}
ATT = {**VAL, chess.KING: 100}
SPEED = {'ultraBullet': 'bullet', 'bullet': 'bullet', 'blitz': 'blitz', 'rapid': 'rapid', 'classical': 'klassisch', 'correspondence': 'klassisch'}
SPEEDS = ['bullet', 'blitz', 'rapid', 'klassisch']
LOSS_MIN = 10.0   # Gewinnprozent-Punkte: Fehler
LOSS_BIG = 20.0   # grober Fehler


def key4(fen):
    return ' '.join(fen.split(' ')[:4])


def wp(cp):
    return 50 + 50 * (2 / (1 + math.exp(-0.00368208 * max(-1500, min(1500, cp)))) - 1)


def mate_cp(n):
    return (10000 - 10 * abs(n)) * (1 if n >= 0 else -1)


# ------------------------------------------------------------------ holen
def find_env():
    d = ROOT
    for _ in range(4):
        p = os.path.join(d, '.env')
        if os.path.isfile(p) and os.path.getsize(p) > 0:
            return p
        d = os.path.dirname(d)
    return None


def read_token():
    p = find_env()
    if not p:
        return None
    for l in open(p, encoding='utf8'):
        l = l.strip()
        if l.startswith(('LICHESS_TOKEN=', 'api_access_token=')):
            t = l.split('=', 1)[1].strip().strip('"\'')
            return t or None
    return None


def last_created():
    t = 0
    if os.path.isfile(RAW):
        for l in open(RAW, encoding='utf8'):
            try:
                t = max(t, json.loads(l).get('createdAt', 0))
            except Exception:
                pass
    return t


def cmd_holen(a):
    os.makedirs(DIR, exist_ok=True)
    tok = read_token()
    if not tok:
        print('Kein LICHESS_TOKEN in .env gefunden (Haupt-Checkout).')
        return 2
    since = last_created()
    n = 0
    t0 = time.time()
    while True:
        q = 'evals=true&clocks=true&opening=true&accuracy=true&division=true&pgnInJson=true&sort=dateAsc'
        if since:
            q += f'&since={since + 1}'
        tok = read_token() or tok
        req = urllib.request.Request(f'https://lichess.org/api/games/user/{a.name}?{q}',
                                     headers={'Authorization': 'Bearer ' + tok, 'Accept': 'application/x-ndjson'})
        try:
            with urllib.request.urlopen(req, timeout=120) as r, open(RAW, 'a', encoding='utf8') as out:
                for raw in r:
                    line = raw.decode('utf8').strip()
                    if not line:
                        continue
                    g = json.loads(line)
                    since = max(since, g.get('createdAt', 0))
                    out.write(line + '\n')
                    n += 1
                    if n % 500 == 0:
                        out.flush()
                        print(f'{n} Partien geholt, {time.time() - t0:.0f}s', flush=True)
            break
        except urllib.error.HTTPError as e:
            if e.code == 429:
                print('Lichess bittet um Pause (429), warte 60 s …', flush=True)
                time.sleep(61)
                continue
            if e.code == 401:
                print('Schlüssel abgelehnt (401).')
                return 2
            print(f'HTTP-Fehler {e.code}')
            return 2
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            print('Verbindung unterbrochen, neuer Versuch in 20 s …', flush=True)
            time.sleep(20)
    print(f'Fertig: {n} neue Partien, {time.time() - t0:.0f}s', flush=True)
    return 0


PUZ = os.path.join(DIR, 'aufgaben.ndjson')


def cmd_aufgaben(a):
    os.makedirs(DIR, exist_ok=True)
    tok = read_token()
    if not tok:
        print('Kein Schlüssel in .env gefunden.')
        return 2
    n, before, tmp = 0, None, PUZ + '.tmp'
    with open(tmp, 'w', encoding='utf8') as out:
        while True:
            q = 'max=500' + (f'&before={before}' if before else '')
            tries = 0
            while True:
                req = urllib.request.Request(f'https://lichess.org/api/puzzle/activity?{q}', headers={
                    'Authorization': 'Bearer ' + (read_token() or tok), 'Accept': 'application/x-ndjson'})
                try:
                    with urllib.request.urlopen(req, timeout=120) as r:
                        lines = [l.decode('utf8').strip() for l in r if l.strip()]
                    break
                except urllib.error.HTTPError as e:
                    if e.code == 429:
                        print('429, warte 60 s …', flush=True)
                        time.sleep(61)
                        continue
                    print(f'HTTP-Fehler {e.code}')
                    return 2
                except (urllib.error.URLError, TimeoutError, ConnectionError):
                    tries += 1
                    if tries > 5:
                        return 2
                    time.sleep(20)
            if not lines:
                break
            for l in lines:
                out.write(l + '\n')
            n += len(lines)
            before = json.loads(lines[-1])['date']
            print(f'{n} Aufgaben', flush=True)
            if len(lines) < 500:
                break
    os.replace(tmp, PUZ)
    print(f'Fertig: {n} Aufgaben im Verlauf')
    return 0


def aufgaben_auswerten(games):
    if not os.path.isfile(PUZ):
        return None
    th = defaultdict(lambda: [0, 0, 0, 0, 0])   # n, gelöst, Summe Wertung, Summe gelöst, Summe falsch
    mon = defaultdict(lambda: [0, 0, 0])
    tot = [0, 0]
    for g in iter_games(PUZ):
        p = g.get('puzzle') or {}
        w = bool(g.get('win'))
        rt = p.get('rating') or 0
        tot[0] += 1
        tot[1] += w
        m = mon[time.strftime('%Y-%m', time.gmtime(g.get('date', 0) / 1000))]
        m[0] += 1
        m[1] += w
        m[2] += rt
        for t in p.get('themes') or []:
            x = th[t]
            x[0] += 1
            x[1] += w
            x[2] += rt
            x[3 if w else 4] += rt
    if not tot[0]:
        return None
    themen = {}
    for t, x in th.items():
        if x[0] >= 15:
            themen[t] = {'n': x[0], 'q': pct(x[1] / x[0], 0), 'r': round(x[2] / x[0]),
                         'rg': round(x[3] / x[1]) if x[1] else None, 'rf': round(x[4] / (x[0] - x[1])) if x[0] > x[1] else None}
    miss = Counter(f['mo'] for g in games for f in g['fehl'] if f['k'] == 'Taktik' and f['mo'])
    nz = sum(len(g['rows']) for g in games) or 1
    ver = {}
    for mo, key in MOTIVE_KEY.items():
        if key in themen or miss.get(mo):
            ver[key] = {'motiv': mo, 'aufgQuote': themen.get(key, {}).get('q'), 'aufgN': themen.get(key, {}).get('n', 0),
                        'verpasst': miss.get(mo, 0), 'pro1000Zuege': round(1000 * miss.get(mo, 0) / nz, 2)}
    return {'n': tot[0], 'q': pct(tot[1] / tot[0], 0), 'themen': themen,
            'verlauf': [[k, v[0], pct(v[1] / v[0], 0), round(v[2] / v[0])] for k, v in sorted(mon.items())][-30:], 'verknuepfung': ver}




# ------------------------------------------------------------------ pgn -> ndjson (Testhilfe)/
CLK = re.compile(r'\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)\]')


def cmd_pgn(a):
    import chess.pgn
    os.makedirs(DIR, exist_ok=True)
    n = 0
    f = open(a.datei, encoding='utf8', errors='replace')
    with open(RAW, 'a', encoding='utf8') as out:
        while True:
            g = chess.pgn.read_game(f)
            if g is None:
                break
            h = g.headers
            if a.name.lower() not in (h.get('White', '').lower(), h.get('Black', '').lower()):
                continue
            if h.get('Variant', 'Standard') != 'Standard':
                continue
            sans, clocks, b = [], [], g.board()
            for nd in g.mainline():
                sans.append(b.san(nd.move))
                b.push(nd.move)
                m = CLK.search(nd.comment or '')
                clocks.append(int(round((int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])) * 100)) if m else None)
            if len(sans) < 6 or any(c is None for c in clocks):
                continue
            tc = h.get('TimeControl', '60+0').split('+')
            ini, inc = int(tc[0]), int(tc[1]) if len(tc) > 1 else 0
            tot = ini + 40 * inc
            speed = 'ultraBullet' if tot < 30 else 'bullet' if tot < 180 else 'blitz' if tot < 480 else 'rapid' if tot < 1500 else 'classical'
            res = h.get('Result')
            d = h.get('UTCDate', '2026.01.01').replace('.', '-') + 'T' + h.get('UTCTime', '12:00:00')
            ms = int(time.mktime(time.strptime(d, '%Y-%m-%dT%H:%M:%S')) * 1000) + n
            op = h.get('Opening', '')
            out.write(json.dumps({
                'id': h.get('Site', '')[-8:] or f'x{n}', 'rated': True, 'variant': 'standard', 'speed': speed, 'perf': speed,
                'createdAt': ms, 'status': 'mate' if res != '1/2-1/2' else 'draw',
                'players': {'white': {'user': {'name': h.get('White')}, 'rating': int(h.get('WhiteElo', 0) or 0)},
                            'black': {'user': {'name': h.get('Black')}, 'rating': int(h.get('BlackElo', 0) or 0)}},
                **({'winner': 'white' if res == '1-0' else 'black'} if res in ('1-0', '0-1') else {}),
                'opening': {'eco': h.get('ECO', ''), 'name': op, 'ply': 6}, 'moves': ' '.join(sans), 'clocks': clocks,
                'clock': {'initial': ini, 'increment': inc, 'totalTime': tot}}) + '\n')
            n += 1
            if a.max and n >= a.max:
                break
    print(f'{n} Testpartien abgelegt')
    return 0


# ------------------------------------------------------------------ Stockfish
class SF:
    def __init__(self, exe):
        self.p = subprocess.Popen([exe], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, bufsize=1)
        self.send('uci')
        self.wait('uciok')
        self.send('setoption name Hash value 64')
        self.send('setoption name Threads value 1')
        self.send('isready')
        self.wait('readyok')

    def send(self, s):
        self.p.stdin.write(s + '\n')
        self.p.stdin.flush()

    def wait(self, tok):
        for l in self.p.stdout:
            if l.startswith(tok):
                return l

    def search(self, fen, depth):
        """(cp aus Sicht der Seite am Zug, bester Zug UCI)"""
        self.send('position fen ' + fen)
        self.send(f'go depth {depth}')
        sc = 0
        for l in self.p.stdout:
            if l.startswith('info') and ' score ' in l and ' pv ' in l and 'bound' not in l:
                t = l.split()
                i = t.index('score')
                sc = mate_cp(int(t[i + 2])) if t[i + 1] == 'mate' else int(t[i + 2])
            elif l.startswith('bestmove'):
                bm = l.split()[1]
                return sc, (None if bm == '(none)' else bm)

    def close(self):
        try:
            self.send('quit')
            self.p.wait(timeout=3)
        except Exception:
            self.p.kill()


def find_sf():
    for c in [os.environ.get('SF'), os.path.expanduser('~/sf19')]:
        if c and os.path.isfile(c):
            return c
    raise SystemExit('Stockfish nicht gefunden (SF=… setzen oder ~/sf19).')


# ------------------------------------------------------------------ Stellungsregeln
def en_prise(board, color):
    """Felder von Steinen der Farbe, die ohne Gegenwehr oder gegen einen billigeren Angreifer schlagbar sind"""
    res = set()
    for sq, p in board.piece_map().items():
        if p.color != color or p.piece_type == chess.KING:
            continue
        att = board.attackers(not color, sq)
        if not att:
            continue
        low = min(ATT[board.piece_type_at(s)] for s in att)
        if not board.attackers(color, sq) or low < VAL[p.piece_type]:
            res.add(sq)
    return res


def material(board):
    return sum(VAL[p.piece_type] for p in board.piece_map().values() if p.piece_type not in (chess.PAWN, chess.KING))


def phase_of(ply, board):
    if ply < 20:
        return 'o'
    return 'e' if material(board) <= 16 else 'm'


def slider_lines(board, color):
    """(Schütze -> angegriffene gegnerische Felder) für Läufer, Türme, Damen"""
    out = {}
    for sq, p in board.piece_map().items():
        if p.color == color and p.piece_type in (chess.BISHOP, chess.ROOK, chess.QUEEN):
            out[sq] = board.attacks(sq) & chess.SquareSet([s for s, q in board.piece_map().items() if q.color != color])
    return out


def worth_hitting(board, sq, color):
    """Gegnerische Figur auf sq ist ein lohnendes Ziel für color: König, ungedeckt oder wertvoller als der billigste Angreifer"""
    p = board.piece_at(sq)
    if not p or p.color == color:
        return False
    if p.piece_type == chess.KING:
        return True
    att = board.attackers(color, sq)
    if not att:
        return False
    low = min(ATT[board.piece_type_at(s)] for s in att)
    return (not board.attackers(not color, sq) and p.piece_type != chess.PAWN) or low < VAL[p.piece_type]


def behind_piece(board, frm, tgt):
    df = (chess.square_file(tgt) > chess.square_file(frm)) - (chess.square_file(tgt) < chess.square_file(frm))
    dr = (chess.square_rank(tgt) > chess.square_rank(frm)) - (chess.square_rank(tgt) < chess.square_rank(frm))
    f, r = chess.square_file(tgt) + df, chess.square_rank(tgt) + dr
    while 0 <= f < 8 and 0 <= r < 8:
        p = board.piece_at(chess.square(f, r))
        if p:
            return p
        f, r = f + df, r + dr
    return None


def motive(board, move):
    """Grobes Motiv des Zuges `move` in der Stellung `board` (Seite am Zug) -> Name oder None"""
    me = board.turn
    mover = board.piece_type_at(move.from_square)
    cap = board.piece_at(move.to_square)
    ep = board.is_en_passant(move)
    before = slider_lines(board, me)
    pinned_before = {s for s, q in board.piece_map().items() if q.color != me and board.is_pinned(not me, s)}
    mate_bef = False
    b2 = board.copy(stack=False)
    b2.push(move)
    if b2.is_checkmate():
        k = b2.king(not me)
        back = chess.square_rank(k) in (0, 7) and all(
            b2.piece_at(s) and b2.piece_at(s).color == (not me)
            for s in chess.SquareSet(chess.BB_KING_ATTACKS[k]) if chess.square_rank(s) == (1 if chess.square_rank(k) == 0 else 6))
        return 'Grundreihe' if back else 'Matt'
    after = slider_lines(b2, me)
    # Abzug: ein anderer Schütze greift jetzt ein Ziel an, das er vorher nicht angriff (oder Schach durch Abzug)
    if b2.is_check() and not (b2.checkers() & chess.SquareSet([move.to_square])):
        return 'Abzug'
    for s, t in after.items():
        if s == move.to_square or s == move.from_square:
            continue
        for tgt in t - before.get(s, chess.SquareSet()):
            if worth_hitting(b2, tgt, me) and VAL[b2.piece_type_at(tgt)] >= 3:
                return 'Abzug'
    # Gabel: gezogene Figur greift zwei lohnende Ziele an und steht selbst sicher
    hits = [t for t in b2.attacks(move.to_square) if worth_hitting(b2, t, me) and b2.piece_type_at(t) != chess.PAWN]
    if len(hits) >= 2 and mover != chess.KING:
        lows = [ATT[b2.piece_type_at(s)] for s in b2.attackers(not me, move.to_square)]
        if not lows or min(lows) >= VAL[mover] and b2.attackers(me, move.to_square):
            return 'Gabel'
    if mover in (chess.BISHOP, chess.ROOK, chess.QUEEN):
        for tgt in b2.attacks(move.to_square):
            p = b2.piece_at(tgt)
            if not p or p.color == me:
                continue
            q = behind_piece(b2, move.to_square, tgt)
            if not q or q.color == me:
                continue
            a = VAL[p.piece_type] or 50
            b = VAL[q.piece_type] or 50
            if a > b and a >= 5:
                return 'Spieß'
            if b > a and (q.piece_type == chess.KING or b >= 5) and tgt not in pinned_before:
                return 'Fesselung'
    newly = [s for s in b2.piece_map() if b2.piece_at(s).color != me and b2.is_pinned(not me, s) and s not in pinned_before]
    if newly:
        return 'Fesselung'
    if cap or ep:
        if ep:
            return None
        if not board.attackers(not me, move.to_square) or VAL[cap.piece_type] > ATT[mover]:
            if cap.piece_type != chess.PAWN or not board.attackers(not me, move.to_square):
                return 'Hängende Figur'
    return None


MOTIVE_KEY = {'Gabel': 'fork', 'Fesselung': 'pin', 'Spieß': 'skewer', 'Abzug': 'discoveredAttack', 'Matt': 'mate',
              'Grundreihe': 'backRankMate', 'Hängende Figur': 'hangingPiece'}


# ------------------------------------------------------------------ analyse
G = {}


def init_worker(exe, depth, human_path):
    G['sf'] = SF(exe)
    G['depth'] = depth
    G['cache'] = {}
    try:
        G['human'] = json.load(open(human_path, encoding='utf8'))
    except Exception:
        G['human'] = {}


def search(fen, depth):
    k = (key4(fen), depth)
    c = G['cache']
    if k in c:
        return c[k]
    r = G['sf'].search(fen, depth)
    if len(c) < 400000:
        c[k] = r
    return r


def who_is_me(g, name):
    pl = g.get('players', {})
    for col in ('white', 'black'):
        if (pl.get(col, {}).get('user', {}).get('name') or '').lower() == name.lower():
            return col[0]
    return None


def lichess_scores(g, n):
    """Bewertungen aus Lichess-Analyse als cp aus Sicht der Seite am Zug je Stellung 0..n, sonst None"""
    an = g.get('analysis')
    if not an or len(an) < n:
        return None
    s = [20]
    for i in range(n):
        e = an[i]
        if 'mate' in e:
            cp = mate_cp(e['mate'])
        elif 'eval' in e:
            cp = e['eval']
        else:
            return None
        s.append(cp)           # Weißsicht nach Zug i
    out = []
    for i, w in enumerate(s):  # Stellung i: Weißsicht w, Seite am Zug: Weiß bei geradem i
        out.append(w if i % 2 == 0 else -w)
    return out


def analyse_game(args):
    g, name = args
    try:
        return do_game(g, name)
    except Exception as e:  # eine kaputte Partie darf den Lauf nicht beenden
        return {'id': g.get('id'), 'fehler': repr(e)[:200]}


def do_game(g, name):
    col = who_is_me(g, name)
    if not col or g.get('variant', 'standard') != 'standard' or not g.get('moves'):
        return {'id': g.get('id'), 'skip': 1}
    depth = G['depth']
    sans = g['moves'].split()
    n = len(sans)
    board = chess.Board(g['initialFen']) if g.get('initialFen') and g['initialFen'] != 'startpos' else chess.Board()
    boards, moves = [board.copy(stack=False)], []
    for s in sans:
        m = board.parse_san(s)
        moves.append(m)
        board.push(m)
        boards.append(board.copy(stack=False))
    term = {}
    for i, b in enumerate(boards):
        if b.is_checkmate():
            term[i] = -10000
        elif b.is_stalemate() or b.is_insufficient_material():
            term[i] = 0
    lich = lichess_scores(g, n)
    sc, bst = [None] * (n + 1), [None] * (n + 1)
    prev = 20
    for i in range(n + 1):
        if i in term:
            sc[i] = term[i]
            continue
        if lich:
            sc[i] = lich[i]
            continue
        d = 8 if abs(prev) >= 1000 else depth
        sc[i], bst[i] = search(boards[i].fen(), d)
        prev = sc[i]
    clock = g.get('clock') or {}
    ini, inc = clock.get('initial', 0), clock.get('increment', 0)
    base = ini if ini > 0 else max(1, inc * 10)
    clocks = g.get('clocks') or []
    rows, fehl = [], []
    me_white = col == 'w'
    own_n = 0
    for i in range(n):
        if (i % 2 == 0) != me_white:
            continue
        own_n += 1
        b0, b1, m = boards[i], boards[i + 1], moves[i]
        cpb, cpa = sc[i], -sc[i + 1]
        loss = max(0.0, wp(cpb) - wp(cpa))
        left = spent = None
        if len(clocks) > i:
            left = clocks[i] / 100
            pv = clocks[i - 2] / 100 if i >= 2 and len(clocks) > i - 2 else (ini if ini else None)
            if pv is not None:
                spent = max(0.0, pv + inc - left)
        ph = phase_of(i, b0)
        uci = m.uci()
        fk = key4(b0.fen()) if i < 24 else ''
        rows.append([i, uci, round(loss, 1), cpb, cpa, left, None if spent is None else round(spent, 1), ph, fk])
        if loss < LOSS_MIN:
            continue
        # --- Fehler genauer ansehen
        fen = b0.fen()
        best = bst[i]
        if best is None or lich:
            r = search(fen, depth)
            best = r[1]
            bcp = r[0]
        else:
            bcp = cpb
        # Bewertung nach bestem Zug muss den Verlust bestätigen, sonst (Lichess-Wert abweichend) neu rechnen
        if best and wp(bcp) - wp(cpa) < LOSS_MIN * 0.6:
            continue
        bm = chess.Move.from_uci(best) if best else None
        bsan = b0.san(bm) if bm else None
        san = sans[i]
        me = b0.turn
        nxt = moves[i + 1] if i + 1 < n else None
        pre = en_prise(b0, me)
        if m.from_square in pre:
            pre = (pre - {m.from_square}) | {m.to_square}
        post = en_prise(b1, me)
        cap_next = nxt is not None and b1.is_capture(nxt) and nxt.to_square in post
        newly = [s for s in post if s not in pre]
        k = None
        ops_mate = False
        if nxt is not None:
            b3 = b1.copy(stack=False)
            b3.push(nxt)
            ops_mate = b3.is_checkmate()
        if cap_next and newly and nxt.to_square in newly:
            k = 'Einsteller'
        elif (cap_next and nxt.to_square in pre) or (ops_mate and best):
            k = 'Drohung'
        mo = motive(b0, bm) if bm else None
        crit = b0.is_check() or (i > 0 and boards[i].is_check()) or (i > 0 and boards[i - 1].is_capture(moves[i - 1]))
        if k is None and bm and (mo or (loss >= LOSS_BIG and (cpb >= 300 and wp(bcp) - 50 > 30 and b0.is_capture(bm)))):
            k = 'Taktik'
        z = left is not None and left < 0.1 * base
        sch = spent is not None and spent < 2 and (crit or (bm and (b0.is_capture(bm) or b0.gives_check(bm))))
        h = G['human'].get(key4(fen))
        abw = bool(ph == 'o' and h and san not in [x[0] for x in h[1]])
        if k is None:
            k = 'Zeitnot' if z else 'Schnell' if sch else 'Eroeffnung' if abw else 'Sonst'
        fehl.append({'p': i, 'fen': fen, 'san': san, 'uci': uci, 'b': best, 'bs': bsan, 'l': round(loss, 1), 'cb': cpb, 'ca': cpa,
                     'bc': bcp, 'k': k, 'mo': mo, 'z': int(z), 's': int(bool(sch)), 'ph': ph, 'a': int(abw)})
    pl = g['players']
    me, op = pl['white' if me_white else 'black'], pl['black' if me_white else 'white']
    w = g.get('winner')
    res = 1 if w and w[0] == col else 0 if w else 0.5
    return {'id': g['id'], 'v': VERSION, 't': SPEED.get(g.get('speed'), 'blitz'), 'c': col, 'at': g.get('createdAt'), 'r': res,
            'st': g.get('status'), 'ri': me.get('rating'), 'ro': op.get('rating'), 'rd': me.get('ratingDiff'),
            'eco': (g.get('opening') or {}).get('eco'), 'op': (g.get('opening') or {}).get('name'),
            'ini': ini, 'inc': inc, 'n': n, 'ly': int(bool(lich)), 'rows': rows, 'fehl': fehl}


def iter_games(path):
    for l in open(path, encoding='utf8'):
        l = l.strip()
        if l:
            try:
                yield json.loads(l)
            except Exception:
                pass


def cmd_analyse(a):
    if not os.path.isfile(RAW):
        print('partien.ndjson fehlt (erst „holen“).')
        return 2
    done = set()
    if os.path.isfile(ANA):
        for l in open(ANA, encoding='utf8'):
            try:
                d = json.loads(l)
                if d.get('v') == VERSION or d.get('skip'):
                    done.add(d['id'])
            except Exception:
                pass
    todo = (g for g in iter_games(RAW) if g.get('id') not in done)
    items = []
    for g in todo:
        items.append((g, a.name))
        if a.max and len(items) >= a.max:
            break
    total = len(items)
    print(f'{len(done)} schon ausgewertet, {total} offen, {a.prozesse} Prozesse, Tiefe {a.tiefe}', flush=True)
    if not total:
        return 0
    t0 = time.time()
    exe = find_sf()
    human = os.path.join(ROOT, 'human.json')
    k = 0
    with Pool(a.prozesse, initializer=init_worker, initargs=(exe, a.tiefe, human)) as pool, open(ANA, 'a', encoding='utf8') as out:
        for r in pool.imap_unordered(analyse_game, items, chunksize=2):
            if r.get('fehler'):
                print('Partie übersprungen (Fehler):', r['fehler'], flush=True)
                continue
            out.write(json.dumps(r, separators=(',', ':')) + '\n')
            k += 1
            if k % 200 == 0:
                out.flush()
                el = time.time() - t0
                print(f'{k}/{total} Partien, {el:.0f}s, Rest ca. {el / k * (total - k) / 60:.0f} min', flush=True)
    print(f'Fertig: {k} Partien in {time.time() - t0:.0f}s ({(time.time() - t0) / 60:.1f} min)', flush=True)
    return 0


# ------------------------------------------------------------------ profil
def read_ana():
    seen = {}
    if os.path.isfile(ANA):
        for l in open(ANA, encoding='utf8'):
            try:
                d = json.loads(l)
            except Exception:
                continue
            if d.get('skip') or d.get('fehler') or 'rows' not in d:
                continue
            seen[d['id']] = d
    return sorted(seen.values(), key=lambda d: d.get('at') or 0)


def pct(x, d=1):
    return round(100 * x, d)


def opening_family(name):
    if not name:
        return 'Unbekannt'
    return re.split(r'[:,]', name)[0].strip()


def kennzahlen(games):
    out = {}
    for t in SPEEDS:
        for c in ('w', 'b', 'alle'):
            gs = [g for g in games if g['t'] == t and (c == 'alle' or g['c'] == c)]
            if not gs:
                continue
            nm = sum(len(g['rows']) for g in gs)
            fehl = [f for g in gs for f in g['fehl']]
            grob = [f for f in fehl if f['l'] >= LOSS_BIG]
            by_k = Counter(f['k'] for f in fehl)
            ph_f, ph_n = Counter(), Counter()
            for g in gs:
                for r in g['rows']:
                    ph_n[r[7]] += 1
            for f in fehl:
                ph_f[f['ph']] += 1
            # Zeitverbrauch bis Zug 20: Anteil der Grundzeit
            use, usen = 0.0, 0
            zn = 0
            for g in gs:
                base = g['ini'] if g['ini'] else max(1, g['inc'] * 10)
                s = sum(r[6] for r in g['rows'][:20] if r[6] is not None)
                if any(r[6] is not None for r in g['rows'][:20]):
                    use += s / base
                    usen += 1
                if any(r[5] is not None and r[5] < 0.1 * base for r in g['rows']):
                    zn += 1
            w = sum(1 for g in gs if g['r'] == 1)
            d = sum(1 for g in gs if g['r'] == .5)
            lost = [g for g in gs if g['r'] == 0]
            avg_loss = sum(r[2] for g in gs for r in g['rows']) / max(1, nm)
            out[f'{t}-{c}'] = {
                'partien': len(gs), 'zuege': nm, 'siege': w, 'remis': d, 'niederlagen': len(lost),
                'punkte': pct((w + d / 2) / len(gs)),
                'fehlerPro100': round(100 * len(fehl) / max(1, nm), 1), 'grobPro100': round(100 * len(grob) / max(1, nm), 1),
                'einstellerProPartie': round(by_k['Einsteller'] / len(gs), 2),
                'drohungProPartie': round(by_k['Drohung'] / len(gs), 2),
                'taktikProPartie': round(by_k['Taktik'] / len(gs), 2),
                'fehlerKlassen': dict(by_k),
                'fehlerNachPhase': {p: round(100 * ph_f[p] / max(1, ph_n[p]), 1) for p in 'oem'},
                'zuegeNachPhase': dict(ph_n),
                'zeitBisZug20': round(use / usen, 2) if usen else None,
                'zeitnotPartien': pct(zn / len(gs)),
                'zeitverlust': pct(sum(1 for g in lost if g['st'] == 'outoftime') / max(1, len(lost))),
                'zeitFehlerAnteil': pct(sum(f['z'] for f in fehl) / max(1, len(fehl))),
                'schnellFehlerAnteil': pct(sum(f['s'] for f in fehl) / max(1, len(fehl))),
                'verlustProZug': round(avg_loss, 2),
                'lichessAnalysiert': pct(sum(g['ly'] for g in gs) / len(gs)),
            }
    return out


def verlauf(games):
    out = {}
    for t in SPEEDS:
        m = {}
        for g in games:
            if g['t'] == t and g.get('ri') and g.get('at'):
                m[time.strftime('%Y-%m', time.gmtime(g['at'] / 1000))] = g['ri']
        if m:
            out[t] = [[k, v] for k, v in sorted(m.items())]
    return out


def lehr_score(f, g):
    """Wie lehrreich ist die Fehlstellung für Fehlertraining?"""
    if f['l'] < LOSS_BIG or not f.get('b'):
        return -1
    if f['cb'] > 900 or f['cb'] < -450:        # schon entschieden: kein klarer Lernpunkt
        return -1
    if f['bc'] < -150:                          # auch der beste Zug rettet nicht
        return -1
    if f['san'] == f.get('bs'):
        return -1
    s = f['l']
    s *= {'Einsteller': 1.25, 'Drohung': 1.2, 'Taktik': 1.3, 'Eroeffnung': 0.9, 'Sonst': 0.8, 'Zeitnot': 0.35, 'Schnell': 0.5}[f['k']]
    s *= {'bullet': 0.5, 'blitz': 1.0, 'rapid': 1.4, 'klassisch': 1.5}[g['t']]
    if f['ph'] == 'o' and f['k'] == 'Eroeffnung':
        s *= 0.7
    if f['mo']:
        s *= 1.1
    s *= 1 + 0.15 * min(1.0, max(0.0, (g['at'] or 0) / 1000 - (time.time() - 180 * 86400)) / (180 * 86400))
    return s


def lehrreichste(games, n=150):
    cand = []
    for g in games:
        for f in g['fehl']:
            sc = lehr_score(f, g)
            if sc > 0:
                cand.append((sc, f, g))
    cand.sort(key=lambda x: -x[0])
    seen, per_k, per_mo, out = set(), Counter(), Counter(), []
    cap_k = n * 0.45
    for sc, f, g in cand:
        fk = key4(f['fen'])
        if fk in seen:
            continue
        if per_k[f['k']] >= cap_k or (f['mo'] and per_mo[f['mo']] >= n * 0.2):
            continue
        seen.add(fk)
        per_k[f['k']] += 1
        if f['mo']:
            per_mo[f['mo']] += 1
        out.append({'fen': f['fen'], 'san': f['san'], 'best': f['bs'], 'uci': f['b'], 'k': f['k'], 'mo': MOTIVE_KEY.get(f['mo']) if f['mo'] else None,
                    'motiv': f['mo'], 'v': round(f['l']), 'd': time.strftime('%Y-%m-%d', time.gmtime(g['at'] / 1000)), 'tc': g['t'],
                    'ph': f['ph'], 'f': g['c']})
        if len(out) >= n:
            break
    return out


def baum_und_bilanz(games, human):
    nodes = {}      # fk -> {n, w, d, l, m:{san:[n, summe_verlust, punkte]}, eig:bool}
    fam = defaultdict(lambda: {'n': 0, 'p': 0.0, 'w': 0, 'd': 0, 'l': 0, 'prob': Counter(), 'probl': Counter()})
    for g in games:
        ucis = {r[0]: r for r in g['rows']}
        # Zugfolge nur für eigene Züge (SAN stammt aus Fehlern oder wird über Zugbaum nicht benötigt) -> aus UCI per Brett
        b = chess.Board()
        first = g['rows'][:12]
        try:
            for r in g['rows'][:12]:
                pass
        except Exception:
            pass
        key = (opening_family(g.get('op')), g['c'])
        f = fam[key]
        f['n'] += 1
        f['p'] += g['r']
        f['w'] += g['r'] == 1
        f['d'] += g['r'] == .5
        f['l'] += g['r'] == 0
        for r in g['rows']:
            if r[0] >= 24 or not r[8]:
                continue
            nd = nodes.setdefault(r[8], {'n': 0, 'w': 0, 'd': 0, 'l': 0, 'm': {}})
            nd['n'] += 1
            nd['w'] += g['r'] == 1
            nd['d'] += g['r'] == .5
            nd['l'] += g['r'] == 0
            mv = nd['m'].setdefault(r[1], [0, 0.0, 0.0])
            mv[0] += 1
            mv[1] += r[2]
            mv[2] += g['r']
            if r[2] >= LOSS_MIN:
                f['prob'][(r[8], r[1])] += 1
                f['probl'][(r[8], r[1])] += r[2]
    return nodes, fam


def san_of(fk, uci):
    try:
        b = chess.Board(fk + ' 0 1')
        return b.san(chess.Move.from_uci(uci))
    except Exception:
        return uci


def profil_bauen(games, human):
    nodes, fam = baum_und_bilanz(games, human)
    # Eröffnungsbilanz je Familie und Farbe
    bil = []
    for (name, c), f in fam.items():
        if f['n'] < 8:
            continue
        pm = None
        if f['prob']:
            (fk, u), cnt = f['prob'].most_common(1)[0]
            if cnt >= 3:
                pm = {'k': fk, 's': san_of(fk, u), 'n': cnt, 'v': round(f['probl'][(fk, u)] / cnt)}
        bil.append({'o': name, 'f': c, 'n': f['n'], 'w': f['w'], 'd': f['d'], 'l': f['l'], 'p': pct(f['p'] / f['n'], 0), 'pm': pm})
    bil.sort(key=lambda x: -x['n'])
    bil = bil[:60]
    # Baum: Knoten mit genug Partien, eigene Züge nach Häufigkeit
    keep = sorted(((k, v) for k, v in nodes.items() if v['n'] >= 10), key=lambda kv: -kv[1]['n'])[:260]
    baum = {}
    hinw = []
    for k, v in keep:
        h = human.get(k)
        top = [x[0] for x in h[1][:3]] if h else []
        moves = sorted(v['m'].items(), key=lambda kv: -kv[1][0])[:4]
        ms = []
        for u, (c, sl, sp) in moves:
            s = san_of(k, u)
            ms.append([s, c, round(sl / c, 1), pct(sp / c, 0), int(bool(h) and s not in [x[0] for x in h[1]])])
            if c >= 3 and sl / c >= 8 and sp / c <= 0.46 and c >= 0.06 * v['n']:
                hinw.append({'k': k, 's': s, 'n': c, 'v': round(sl / c), 'p': pct(sp / c, 0), 'b': top[0] if top and top[0] != s else (top[1] if len(top) > 1 else None)})
        baum[k] = {'n': v['n'], 'p': pct((v['w'] + v['d'] / 2) / v['n'], 0), 'z': ms}
    hinw.sort(key=lambda x: -(x['n'] * x['v']))
    return baum, bil, hinw[:120]


# ------------------------------------------------------------------ Schwarm-Karten
ZEITNOT_S = 20.0     # echte Restzeit bis hierhin: Zeitnot
SCHNELL_S = 4.0      # echte Bedenkzeit bis hierhin: Schnellschuss
ZEITDENK = 'Schnellschuss/Zeitdruck'
UHR = re.compile(r'Restzeit|auf der Uhr|\bUhr\b|nur noch (?:etwa )?(?:1|eine|einer|\d+) Sekunden?|\b(?:1|eine|einer|0) Sekunden?\b|kaum (?:noch )?Zeit|fast leere[rn]? Uhr|Zeitnot|Zeitdruck|wenig Zeit|knapper? Zeit')
VORSPANN = re.compile(r'^(?:Auch )?(?:[Bb]ei|[Mm]it) (?:wenig Zeit|Zeitnot|knapper Zeit)[:,]? ')
EINS = re.compile(r'\b(?:einer|eine|ein|1|0) Sekunden?\b')


def satz_zerlegen(t):
    return re.split(r'(?<=[.!?])\s+', t)


def uhr_bereinigen(t, links, druck, ganz=False):
    """Aussagen über die Uhr nur behalten, wenn sie zu den echten Uhrwerten passen."""
    out = []
    for s in satz_zerlegen(t):
        if not UHR.search(s):
            out.append(s)
            continue
        if not druck:
            if ganz:
                continue
            s2 = VORSPANN.sub('', s)
            if s2 != s and not UHR.search(s2):
                out.append(s2[:1].upper() + s2[1:])
            continue
        n = max(1, round(links))
        out.append(EINS.sub(f'{n} Sekunde' + ('n' if n != 1 else ''), s))
    return ' '.join(out).strip()


def echte_uhr(games):
    idx = {g['id']: g for g in games}
    def f(kid, k):
        gid, _, i = kid.rpartition('-')
        g = idx.get(gid)
        if g and i.isdigit():
            for r in g['rows']:
                if r[0] == int(i):
                    return r[5], r[6]
        return k.get('uhr_s'), k.get('dauer_s')
    return f


def schwarm_karten(games):
    """Karten der Erklär-Agenten (schwarm/karten.json) -> kompakte Fehlstellungen fürs Profil. Gibt (Liste, Muster-Text, Zähler) zurück."""
    fn = os.path.join(DIR, 'schwarm', 'karten.json')
    if not os.path.isfile(fn):
        return [], '', {}
    karten = json.load(open(fn, encoding='utf8'))
    uhr = echte_uhr(games)
    out, seen, z = [], set(), Counter()
    for k in karten:
        if not k.get('geprueft') or not k.get('fen') or not k.get('gespielt'):
            z['ungeprueft'] += 1
            continue
        fk = key4(k['fen'])
        if fk in seen:
            z['doppelt'] += 1
            continue
        seen.add(fk)
        links, dauer = uhr(k['id'], k)
        druck = links is not None and links <= ZEITNOT_S
        txt = {f: (k.get(f) or '').strip() for f in ('warum', 'uebersehen', 'frage', 'tipp', 'merksatz')}
        for f in txt:
            if links is not None:
                neu = uhr_bereinigen(txt[f], links, druck, ganz=f in ('warum', 'uebersehen', 'frage'))
                txt[f] = neu or txt[f]
        df = (k.get('denkfehler') or '').strip()
        if df == 'Schlagzug des Gegners übersehen':
            df = 'Schach/Schlagzug des Gegners übersehen'
        if df == ZEITDENK and links is not None and not druck and (dauer is None or dauer > SCHNELL_S):
            df = 'Kandidatenzüge zu früh abgebrochen'
            z['zeitetikett_entfernt'] += 1
        e = {'fen': k['fen'], 'san': k['gespielt'], 'best': k.get('bester'), 'motiv': k.get('motiv'), 'denkfehler': df, **txt,
             'schwer': k.get('schwer'), 'lehrwert': k.get('lehrwert')}
        mo = MOTIVE_KEY.get(k.get('motiv'))
        if mo:
            e['mo'] = mo
        out.append({a: b for a, b in e.items() if b not in (None, '')})
    mfn = os.path.join(DIR, 'schwarm', 'muster.md')
    muster = open(mfn, encoding='utf8').read().strip() if os.path.isfile(mfn) else ''
    muster = muster.replace('Die Restzeit in den Paketen war fehlerhaft (überall 0 oder 1 Sekunde). Mit den echten Uhrdaten sieht es anders aus: Du', 'Du')   # Hinweis auf einen Pipeline-Fehler gehört nicht in die App
    z['karten'] = len(out)
    return out, muster, z


def messung_art(f, g):
    k = f['k']
    if k == 'Einsteller':
        return 'einsteller'
    if k == 'Drohung':  # matt: der nächste Zug des Gegners setzte matt und beendete die Partie
        return 'matt' if g.get('st') == 'mate' and f['p'] == g['n'] - 2 else 'drohung'
    if k == 'Taktik':
        return 'geschenk' if f.get('mo') == 'Hängende Figur' else 'chance'
    return 'stellung'


ART_KURZ = {'einsteller': 'e', 'aufgemacht': 'a', 'drohung': 'd', 'matt': 'm', 'chance': 'c', 'geschenk': 'g', 'stellung': 's'}
VORTEIL_CP, VERWERTET_UNTER_CP, VERLUST_DECKEL = 300, 100, 1000   # wie K in kompetenz.js


def messung(games):
    """Schlüssel `messung` für meine.js mitProfil, Version 2 (Format: docs/kompetenz.md, Punkt 13).
    Spalten statt Zeilen, ohne Kennungen: meine.js gleicht Browser-Partien über `at` ab. Je Fehler nur, was partie() liest."""
    gs = sorted((g for g in games if g['t'] != 'bullet' and g.get('at') is not None), key=lambda g: g['at'])
    dt, s, zn, f, vor = [], [], [], [], gs[0]['at'] if gs else 0
    for g in gs:
        c = g['c']
        win = c if g['r'] == 1 else ('b' if c == 'w' else 'w') if g['r'] == 0 else '='
        cps = [r[3] for r in g['rows'] if r[3] is not None]
        dt.append(g['at'] - vor)
        vor = g['at']
        s.append(g['t'][0] + c + win + ('t' if g.get('st') == 'outoftime' else '.') + ('+' if cps and max(cps) >= VORTEIL_CP else '.'))
        zn.append(len(g['rows']))
        fens, l = set(), []
        for x in sorted(g['fehl'], key=lambda x: x['p']):
            if len(l) >= 5:
                break
            if x['fen'] in fens:
                continue
            fens.add(x['fen'])
            l.append(ART_KURZ[messung_art(x, g)] + x['ph'] + ('z' if x['z'] else 'v' if x['s'] else '')
                     + ('w' if x['cb'] >= VORTEIL_CP and x['ca'] < VERWERTET_UNTER_CP else '') + str(min(VERLUST_DECKEL, max(0, x['cb'] - x['ca']))))
        f.append(' '.join(l))
    return {'v': 2, 't0': gs[0]['at'] if gs else 0, 'dt': dt, 's': ''.join(s), 'zn': zn, 'f': f}


def teilcode(p):
    """Code zum Einfügen aus dem Profil `p`, wie die App ihn liest"""
    return 'SCP1:' + base64.b64encode(gzip.compress(json.dumps(p, ensure_ascii=False, separators=(',', ':')).encode('utf8'), 9)).decode()


def messung_bremse(p, m):
    """Für den Code zum Einfügen: `m` als p['messung'] einsetzen, höchstens CODE_MAX. Es gehen die ältesten Messwerte, je
    Schritt ein Zehntel. Passt der Rest des Profils allein nicht, bleibt `m` ganz. Ergebnis: Zahl der weggelassenen Partien."""
    p['messung'], weg = m, 0
    if len(teilcode({k: v for k, v in p.items() if k != 'messung'})) > CODE_MAX:
        return 0
    while len(teilcode(p)) > CODE_MAX and weg < len(m['dt']) - 1:
        weg = min(len(m['dt']) - 1, weg + max(1, (len(m['dt']) - weg) // 10))
        p['messung'] = messung_kuerzen(m, weg)
    return weg


def messung_kuerzen(m, n):
    """die ältesten n Partien aus `messung` entfernen"""
    if n <= 0:
        return m
    t0 = m['t0'] + sum(m['dt'][:n + 1])
    return {'v': 2, 't0': t0, 'dt': [0] + m['dt'][n + 1:], 's': m['s'][5 * n:], 'zn': m['zn'][n:], 'f': m['f'][n:]}


def cmd_profil(a):
    games = read_ana()
    if not games:
        print('Keine ausgewerteten Partien (erst „analyse“).')
        return 2
    try:
        human = json.load(open(os.path.join(ROOT, 'human.json'), encoding='utf8'))
    except Exception:
        human = {}
    t0 = time.time()
    old = {}
    if os.path.isfile(PROF):
        try:
            old = json.load(open(PROF, encoding='utf8'))
        except Exception:
            pass
    baum, bil, hinw = profil_bauen(games, human)
    fehler = lehrreichste(games)
    karten, muster, zk = schwarm_karten(games)
    if karten:
        fehler = karten
    aufg = aufgaben_auswerten(games)
    p = {'v': 1, 'erstellt': time.strftime('%Y-%m-%d'), 'stand': {
            'partien': len(games), 'zuege': sum(len(g['rows']) for g in games),
            'von': time.strftime('%Y-%m-%d', time.gmtime(games[0]['at'] / 1000)), 'bis': time.strftime('%Y-%m-%d', time.gmtime(games[-1]['at'] / 1000)),
            'nachZeit': dict(Counter(g['t'] for g in games))},
         'kennzahlen': kennzahlen(games), 'aufgaben': aufg, 'verlauf': verlauf(games), 'fehler': fehler, 'bilanz': bil, 'baum': baum, 'hinweise': hinw}
    if old.get('bericht'):
        p['bericht'] = old['bericht']
    if muster:
        p['muster'] = muster
    denken_einlegen(p)
    s = json.dumps(p, ensure_ascii=False, separators=(',', ':'))
    # Größenbremse: Baum ausdünnen, bis < 1 MB. Die Messwerte zählen nicht mit: Sie sind allein schon rund 1 MB,
    # und mit ihnen in der Rechnung fiel am 28.12.2026 der ganze Baum weg.
    while len(s.encode('utf8')) > GRENZE and p['baum']:
        ks = sorted(p['baum'], key=lambda k: p['baum'][k]['n'])[:20]
        for k in ks:
            del p['baum'][k]
        s = json.dumps(p, ensure_ascii=False, separators=(',', ':'))
    p['messung'] = messung(games)
    s = json.dumps(p, ensure_ascii=False, separators=(',', ':'))
    open(PROF, 'w', encoding='utf8').write(s)
    if zk:
        print('Schwarm-Karten:', dict(zk))
    rest = {k: v for k, v in p.items() if k != 'messung'}
    print(f'profil.json: {len(s.encode("utf8")) / 1024:.0f} KB, Code {len(teilcode(p)) // 1000} KB, ohne messung {len(teilcode(rest)) // 1000} KB (höchstens {CODE_MAX // 1000}), '
          f'{len(games)} Partien, {len(fehler)} Fehlstellungen, {len(p["baum"])} Baumknoten, {len(hinw)} Hinweise, '
          f'messung {len(json.dumps(p["messung"], separators=(",", ":"))) // 1024} KB, {len(p["messung"]["dt"])} Partien ({time.time() - t0:.0f}s)')
    return 0


def denken_einlegen(p):
    """Feld `denken` (Laut mitdenken, von mitdenken.py pruefen zusammengefasst) ins Profil, wenn es vorliegt."""
    if os.path.isfile(DENKEN):
        p['denken'] = json.load(open(DENKEN, encoding='utf8'))
        return True
    return False


def denken_ins_profil():
    """denken in ein schon gebautes profil.json legen, ohne es neu zu bauen. False, wenn kein Profil oder kein denken da ist."""
    if not os.path.isfile(PROF):
        return False
    p = json.load(open(PROF, encoding='utf8'))
    if not denken_einlegen(p):
        return False
    open(PROF, 'w', encoding='utf8').write(json.dumps(p, ensure_ascii=False, separators=(',', ':')))
    return True


# ------------------------------------------------------------------ bericht
def cmd_bericht(a):
    if not os.path.isfile(PROF):
        print('profil.json fehlt (erst „profil“).')
        return 2
    p = json.load(open(PROF, encoding='utf8'))
    if not a.datei:
        print(json.dumps({'stand': p['stand'], 'kennzahlen': {k: v for k, v in p['kennzahlen'].items()},
                          'verlauf': {k: v[-6:] for k, v in p['verlauf'].items()},
                          'bilanz': p['bilanz'][:12], 'fehlerKlassen': dict(Counter((f.get('k') or f.get('denkfehler'), f.get('mo')) for f in p['fehler']).most_common(12)).__repr__()},
                         ensure_ascii=False, indent=1))
        return 0
    txt = open(a.datei, encoding='utf8').read().strip()
    p['bericht'] = txt
    open(PROF, 'w', encoding='utf8').write(json.dumps(p, ensure_ascii=False, separators=(',', ':')))
    open(os.path.join(DIR, 'bericht.md'), 'w', encoding='utf8').write(txt + '\n')
    print('Bericht ins Profil gelegt, bericht.md geschrieben.')
    return 0


# ------------------------------------------------------------------ teilen
def cmd_teilen(a):
    if not os.path.isfile(PROF):
        print('profil.json fehlt.')
        return 2
    raw = open(PROF, 'rb').read()
    code, weg = 'SCP1:' + base64.b64encode(gzip.compress(raw, 9)).decode(), 0
    p = json.loads(raw)
    # Zu lang: nur im Code die ältesten Messwerte weglassen (BE.27); Datei, profil.json und profil.bin behalten alles.
    if len(code) > CODE_MAX and isinstance(p.get('messung'), dict) and p['messung'].get('v') == 2:
        weg = messung_bremse(p, p['messung'])
        if weg:
            code = teilcode(p)
    cf = os.path.join(DIR, 'profil.code.txt')
    kurz = len(code) <= CODE_MAX
    if kurz:
        open(cf, 'w', encoding='utf8').write(code)
    elif os.path.isfile(cf):
        os.remove(cf)
    b64 = base64.b64encode(raw).decode()
    frage = 'Speichere die Datei und wähle sie in der App ganz oben unter Fortschritt, „Profil vom PC übernehmen“ (mit Profil: „Aktualisieren“).' + (' Oder kopiere den Code und füge ihn dort unter „Mit Code statt Datei“ ein.' if kurz else ' Der Code wäre für die Zwischenablage zu lang, nimm die Datei.')
    teil = f'<button id="c">Code kopieren</button><textarea id="t" readonly>{code}</textarea><small>Der Code enthält dasselbe Profil, gepackt' + (f', aber ohne die Messwerte der ältesten {weg} Partien; die Datei enthält alles' if weg else '') + '.</small>' if kurz else ''
    skript = "<script>c.onclick=async()=>{t.select();try{await navigator.clipboard.writeText(t.value);c.textContent='Kopiert'}catch{document.execCommand('copy');c.textContent='Kopiert'}}</script>" if kurz else ''
    html = f'''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dein Schachprofil</title>
<style>body{{font:17px/1.45 -apple-system,system-ui,sans-serif;max-width:34em;margin:2em auto;padding:0 1em;color:#1c1c1e}}a.b,button{{display:block;width:100%;box-sizing:border-box;margin:.6em 0;padding:.9em;border:0;border-radius:12px;background:#ff6a4d;color:#fff;font:inherit;font-weight:600;text-align:center;text-decoration:none}}textarea{{width:100%;height:6em;font:12px monospace}}small{{color:#6c6c70}}</style>
<h1>Dein Schachprofil</h1><p>Privat, nur für dich. {frage}</p>
<a class="b" id="d" download="profil.json" href="data:application/json;base64,{b64}">Profil speichern (profil.json, {len(raw) // 1024} KB)</a>{teil}{skript}'''
    open(os.path.join(DIR, 'uebertragen.html'), 'w', encoding='utf8').write(html)
    print(f'uebertragen.html ({len(html) // 1024} KB), ' + (f'profil.code.txt ({len(code) // 1024} KB' + (f', ohne die Messwerte der ältesten {weg} Partien' if weg else '') + ')' if kurz else f'kein Code (gepackt {len(code) // 1024} KB, über {CODE_MAX // 1000} KB' + (', auch ohne messung' if p.get('messung', {}).get('v') == 2 else '') + '), nur Datei'))
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    for n in ('holen', 'analyse'):
        q = sp.add_parser(n)
        q.add_argument('--name', default=None)
    sp.choices['analyse'].add_argument('--tiefe', type=int, default=14)
    sp.choices['analyse'].add_argument('--prozesse', type=int, default=36)
    sp.choices['analyse'].add_argument('--max', type=int, default=0)
    sp.add_parser('aufgaben')
    sp.add_parser('profil')
    q = sp.add_parser('bericht')
    q.add_argument('datei', nargs='?')
    sp.add_parser('teilen')
    q = sp.add_parser('pgn')
    q.add_argument('datei')
    q.add_argument('--name', required=True)
    q.add_argument('--max', type=int, default=0)
    a = ap.parse_args()
    if a.cmd in ('holen', 'analyse'):
        # Der Lichess-Name steht nie im Repository: Parameter, Umgebung oder die private Datei .cache/meine/name.
        nf = os.path.join(DIR, 'name')
        a.name = a.name or os.environ.get('LICHESS_USER') or (open(nf, encoding='utf8').read().strip() if os.path.isfile(nf) else '')
        if not a.name:
            print('Lichess-Name fehlt: einmal mit --name <Name> aufrufen, er wird privat gemerkt.')
            sys.exit(2)
        os.makedirs(DIR, exist_ok=True)
        open(nf, 'w', encoding='utf8').write(a.name + '\n')
    sys.exit({'holen': cmd_holen, 'analyse': cmd_analyse, 'profil': cmd_profil, 'aufgaben': cmd_aufgaben, 'bericht': cmd_bericht, 'teilen': cmd_teilen, 'pgn': cmd_pgn}[a.cmd](a))


if __name__ == '__main__':
    main()
