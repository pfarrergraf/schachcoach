#!/usr/bin/env python3
"""Was Großmeister spielen -> elite.json (Gegenstück zu human.py: dort Lichess 1200-1499, hier Großmeister).

Aufruf (WSL2 oder Git-Bash mit `env -u VIRTUAL_ENV`, aus dem Repo-Wurzelordner):
  uv run --no-project --with chess --with zstandard python tools/elite.py laden    # Rohdaten -> .cache/elite/ (rund 3,5 GB)
  uv run --no-project --with chess --with zstandard python tools/elite.py baum     # Zugbaum bis Halbzug 20 -> .cache/elite/baum.pkl (rund 9 min)
  uv run --no-project --with chess --with zstandard python tools/elite.py bauen    # elite.json
  uv run --no-project --with chess --with zstandard python tools/elite.py bericht  # Zahlen für docs/forschung/grossmeister.md

Quellen (nur die Statistik kommt ins Repo, nie die Roh-PGNs):
  - Lichess-Broadcasts, Monatsarchive ab 2023-01 (database.lichess.org/#broadcasts), CC BY-SA 4.0, Namensnennung: lichess.org.
    Stufe T: der Ziehende steht in der FIDE-Top-100 (ratings.fide.com, Liste beim Laden; Abgleich über FIDE-ID, sonst Name).
    Stufe K: wie T, nur klassische Bedenkzeit (für den Bericht). Stufe G: der Ziehende trägt den Titel GM,
    steht aber nicht in der Top 100. Schach960 und Partien ab vorgegebener Stellung zählen nicht.
  - Lichess Elite Database, Monatsarchive ab 2023-01 (database.nikonoel.fr, gefiltert aus database.lichess.org, CC0):
    Online-Blitz/Rapid ab 2500 gegen ab 2300, ohne Bullet. Stufe L: der Ziehende trägt auf Lichess den Titel GM.
    Stufe M: alle übrigen menschlichen Spieler dort (nur an Lektionsstellungen gezählt, nur für den Bericht).
    Partien mit BOT-Konten zählen nicht. In den Monaten 2023-02 bis 2024-02 fehlen die Titel in den Dateien;
    dort gilt der Titel, den das Konto in den übrigen Monaten trägt.
  - Carlsen: FIDE-ID 1503014 in den Broadcasts (Stufe B) und seine Lichess-Konten über die Lichess-API,
    Blitz/Rapid/Klassisch ohne Bullet (Stufe O, CC0).
  TWIC (theweekinchess.com) wird bewusst nicht verwendet: "free for personal use only, all rights reserved".

elite.json: { "<fen4>": [n, [[san, anteil, punkte], ...], c?] }
  fen4    erste 4 FEN-Felder wie chess.js 1.4 (En passant nur, wenn der Schlag legal ist), wie in human.json
  n       Züge von Großmeistern in dieser Stellung (Stufen T+G+L), gezählt wird nur der Zug des Großmeisters selbst;
          je Spieler zählen in einer Stellung höchstens 20 Partien, damit Vielspieler seltene Varianten nicht bestimmen
  anteil  Anteil des Zugs an n (ab 3 %, höchstens 5 Züge, absteigend; Züge, die eine Lektion dort nennt, stehen
          auch darunter drin, mindestens mit 0.001)
  punkte  Punkte des Ziehenden mit diesem Zug (Sieg 1, Remis 0,5), auf gleich starke Gegner umgerechnet:
          0,5 + Mittel aus Ergebnis minus Elo-Erwartung, nur aus Partien mit höchstens 200 Elo Abstand
          (gibt es keine, das rohe Mittel). Roh holen Großmeister mit fast jedem Zug um 60 %, weil sie oft
          Schwächere vor sich haben; umgerechnet sind Weiß- und Schwarzzüge vergleichbar.
  c       nur wenn Carlsen dort gezogen hat: [[san, anzahl], ...] (Stufen B+O, höchstens 4 Züge)
Enthalten sind Stellungen bis Halbzug 20, die in einer Lektion vorkommen (line und alt, auch mit kleinem n)
oder n >= 30 haben. Ist n klein, taugt die Zeile nur als Hinweis "kommt bei Großmeistern kaum vor".
Nach Änderungen an den Lektionen: baum und bauen neu laufen lassen (Stufe M und die Lektionszüge hängen daran).
"""
import sys, os, re, io, json, pickle, subprocess, time, zipfile, unicodedata, hashlib, html
import urllib.request
from collections import defaultdict
from multiprocessing import Pool
import chess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, '.cache', 'elite')
PLY = 20
SINCE = '2023-01'
MINN = 30
MINSHARE = 0.03
MAXMOVES = 5
MAXC = 4
CAP = 20  # je Spieler zählen in einer Stellung höchstens so viele Partien (sonst bestimmen Vielspieler seltene Varianten)
CAPPED = 'TKGL'
NAH = 200  # punkte nur aus Partien mit höchstens so viel Elo-Abstand (darüber überschätzt die Elo-Formel den Favoriten)
KEEP = 10  # baum.pkl: Stellungen unter diesem n (T+G+L) nur, wenn Lektion oder Carlsen
CARLSEN = '1503014'
CARLSEN_KONTEN = ['DrNykterstein', 'DrDrunkenstein', 'DrGrekenstein', 'DannyTheDonkey', 'manwithavan',
                  'damnsaltythatsport', 'STL_Carlsen', 'MagnusCarlsen']
UA = {'User-Agent': 'pgn-statistik/1.0'}
TAG = re.compile(rb'^\[(\w+) "(.*)"\]\s*$')
CPRE = re.compile(r'\{[^}]*\}')
PAREN = re.compile(r'\([^()]*\)')
NUM = re.compile(r'^\d+\.+')
CLK = re.compile(r'%clk (\d+:\d+:\d+)')
TOK = re.compile(r'^(\$\d+|1-0|0-1|1/2-1/2|\*)?$')
PTS = {'1-0': (2, 0), '0-1': (0, 2), '1/2-1/2': (1, 1)}


def key(b):
    return ' '.join(b.fen().split(' ')[:4])


def sans(text):
    text = CPRE.sub(' ', text)
    while '(' in text:
        text, n = PAREN.subn(' ', text)
        if not n:
            break
    out = []
    for t in text.split():
        t = NUM.sub('', t).rstrip('?!')
        if not TOK.match(t):
            out.append(t)
    return out


def norm(name):
    s = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode().lower()
    return ' '.join(sorted(re.sub(r'[^a-z]+', ' ', s).split()))


def open_any(path):
    if path.endswith('.zst'):
        import zstandard
        return io.BufferedReader(zstandard.ZstdDecompressor().stream_reader(open(path, 'rb')), 1 << 22)
    if path.endswith('.zip'):
        z = zipfile.ZipFile(path)
        return z.open(z.namelist()[0])
    return open(path, 'rb')


def read_games(stream):
    """liefert (tags, movetext) je Partie; Zugtext darf über mehrere Zeilen laufen"""
    tags, mv = {}, []
    for raw in stream:
        m = TAG.match(raw)
        if m:
            if mv:
                yield tags, ' '.join(mv)
                tags, mv = {}, []
            tags[m.group(1).decode()] = m.group(2).decode('utf8', 'replace')
        elif raw.strip():
            mv.append(raw.decode('utf8', 'replace').strip())
    if mv:
        yield tags, ' '.join(mv)


def lessons():
    """alle Stellungen entlang line und alt jeder Lektion, Schlüssel von chess.js"""
    js = r"""
import {Chess} from './chess.js';import {LESSONS} from './lessons.js';
const k=c=>c.fen().split(' ').slice(0,4).join(' '),M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,out=[];
for(const L of LESSONS)[{line:L.line,at:0},...[].concat(L.alt||[])].forEach((p,i)=>{const c=new Chess(),pre=L.line.slice(0,p.at).map(M),pos=[];pre.forEach(s=>c.move(s));let ply=p.at;
 for(const x of p.line){const me=typeof x=='object'&&!Array.isArray(x);pos.push({k:k(c),ply,m:M(x),me,gambit:!!(me&&x.gambit),ok:me?Object.keys(x.ok||{}):[],w:me?Object.keys(x.w||{}):[]});c.move(M(x));ply++}
 pos.push({k:k(c),ply});out.push({id:L.id,kind:L.kind,side:L.side,group:L.group,title:L.title,alt:i,pre,pos})});
console.log(JSON.stringify(out));
"""
    r = subprocess.run(['node', '--input-type=module', '-e', js], cwd=ROOT, capture_output=True, check=True)
    return json.loads(r.stdout.decode('utf8'))


def lesson_keys():
    return {p['k'] for L in lessons() for p in L['pos']}


# ---------------------------------------------------------------- laden

def fetch(url, dest, tries=4):
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return 'vorhanden'
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r, open(dest + '.part', 'wb') as f:
                while True:
                    buf = r.read(1 << 20)
                    if not buf:
                        break
                    f.write(buf)
            os.replace(dest + '.part', dest)
            return f'{os.path.getsize(dest) / 1e6:.1f} MB'
        except Exception as e:
            err = e
            time.sleep(5 * (i + 1))
    return f'FEHLER {err}'


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read().decode('utf8', 'replace')


def stage_laden():
    from concurrent.futures import ThreadPoolExecutor
    t = get('https://ratings.fide.com/a_top.php?list=open')
    titel = re.search(r'Top 100 Players ([^<]+)', t)
    top = [dict(rang=int(r), id=i, name=html.unescape(n).strip(), elo=int(e)) for r, i, n, e in re.findall(
        r'rank_span">(\d+)</span>.*?/profile/(\d+)>([^<]+)</a>.*?rating_column>(\d+)<', t, flags=re.S)]
    assert len(top) == 100, len(top)
    json.dump({'liste': titel.group(1).strip() if titel else '', 'spieler': top}, open(os.path.join(CACHE, 'top100.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print('FIDE', titel.group(1).strip() if titel else '', len(top), 'Spieler', flush=True)
    jobs = []
    for u in get('https://database.lichess.org/broadcast/list.txt').split():
        m = re.search(r'broadcast_(\d{4}-\d{2})\.pgn\.zst$', u)
        if m and m.group(1) >= SINCE:
            jobs.append(u)
    for u in sorted(set(re.findall(r'href="(https://database\.nikonoel\.fr/lichess_elite_(\d{4}-\d{2})\.zip)"', get('https://database.nikonoel.fr/')))):
        if u[1] >= SINCE:
            jobs.append(u[0])
    with ThreadPoolExecutor(4) as ex:
        for u, r in zip(jobs, ex.map(lambda u: fetch(u, os.path.join(CACHE, u.rsplit('/', 1)[1])), jobs)):
            print(u.rsplit('/', 1)[1], r, flush=True)
    for a in CARLSEN_KONTEN:  # Lichess-API: nur eine Anfrage zur selben Zeit
        print(a, fetch(f'https://lichess.org/api/games/user/{a}?perfType=blitz,rapid,classical&tags=true&clocks=false&evals=false',
                       os.path.join(CACHE, f'carlsen_{a}.pgn')), flush=True)
        time.sleep(2)


# ---------------------------------------------------------------- baum

G = {}


def init(top, seeds, lk):
    G['top'], G['seeds'], G['lk'] = top, seeds, lk


def scan_broadcast(path):
    """Kandidaten eines Broadcast-Monats: Partien mit GM, Top-100-ID oder passendem Namen"""
    top, seeds = G['top'], G['seeds']
    names, cand, n = defaultdict(set), [], 0
    for tags, text in read_games(open_any(path)):
        n += 1
        if tags.get('Variant', 'Standard') != 'Standard' or 'FEN' in tags or tags.get('Result') not in PTS:
            continue
        side, keep = [], False
        for c in ('White', 'Black'):
            name, fid, title = tags.get(c, ''), tags.get(c + 'FideId', ''), tags.get(c + 'Title', '')
            e = elo(tags, c)
            if fid in top:
                names[fid].add(name)
            if title == 'GM' or fid in top or (not fid and (e >= 2600 or norm(name) in seeds)):
                keep = True
            side.append((name, fid, title, e))
        if not keep:
            continue
        toks = sans(text)
        if len(toks) < 10:
            continue
        date = (tags.get('Date') or tags.get('UTCDate', '')).replace('-', '.')
        cand.append((date, side[0], side[1], tags['Result'], toks[:PLY], hashlib.md5(' '.join(toks).encode()).hexdigest()[:16],
                     tags.get('Event', ''), tags.get('TimeControl') or 'clk ' + (CLK.search(text) or [0, ''])[1]))
    return os.path.basename(path), n, dict(names), cand


def elo(tags, c):
    try:
        return int(tags.get(c + 'Elo', 0))
    except ValueError:
        return 0


def add(out, tier, k, pl, s, p, na, adj):
    d = out.setdefault(tier, {}).setdefault(k, {}).setdefault(pl if tier in CAPPED else '', {})
    e = d.get(s)
    if e is None:
        d[s] = [1, p, na, adj]
    else:
        e[0] += 1
        e[1] += p
        e[2] += na
        e[3] += adj


def play(out, wt, bt, res, toks, we=0, be=0, wp='', bp=''):
    """zählt die Züge einer Partie; wt/bt = Stufen des Weißen/Schwarzen ('' = nicht zählen), we/be = Wertungszahlen,
    wp/bp = Spieler. Je Stufe, Stellung, Spieler und Zug:
    [Anzahl, Punkte*2, Partien mit höchstens NAH Elo-Abstand, deren Summe aus Ergebnis minus Elo-Erwartung]"""
    lk = G['lk']
    b = chess.Board()
    path = []
    try:
        for i, t in enumerate(toks[:PLY]):
            tiers = bt if i & 1 else wt
            m = b.parse_san(t)
            if tiers:
                k = key(b)
                if tiers != 'M' or k in lk:
                    path.append((tiers, k, b.san(m), i & 1))
            b.push(m)
    except ValueError:
        return False
    na, adj = 0, (0, 0)
    if we > 0 and be > 0 and abs(we - be) <= NAH:
        ew = 1 / (1 + 10 ** ((be - we) / 400))
        na, adj = 1, (PTS[res][0] / 2 - ew, PTS[res][1] / 2 - (1 - ew))
    for tiers, k, s, c in path:
        for tier in tiers:
            add(out, tier, k, bp if c else wp, s, PTS[res][c], na, adj[c])
    return True


def work(batch):
    out, ok = {}, 0
    for g in batch:
        ok += play(out, *g)
    return ok, out


def titles_elite(path):
    """Titel je Lichess-Konto aus einem Monat (GM, BOT, ...)"""
    t, name = {}, {}
    for raw in open_any(path):
        if raw.startswith(b'[White "') or raw.startswith(b'[Black "'):
            name[raw[1:6]] = raw[8:raw.rindex(b'"')]
        elif raw.startswith(b'[WhiteTitle "') or raw.startswith(b'[BlackTitle "'):
            t[name[raw[1:6]]] = raw[13:raw.rindex(b'"')].decode()
    return os.path.basename(path), {k.decode('utf8', 'replace'): v for k, v in t.items()}


def tree_elite(arg):
    """ein Monat Lichess Elite Database: GM-Züge (L), übrige Menschen nur an Lektionsstellungen (M).
    Monate ohne Titel-Angaben (2023-02 bis 2024-02) bekommen die Titel aus den übrigen Monaten."""
    path, titles = arg
    out, n, cnt, dates = {}, 0, defaultdict(int), [None, None]
    for tags, text in read_games(open_any(path)):
        n += 1
        wt, bt = tags.get('WhiteTitle', ''), tags.get('BlackTitle', '')
        if titles is not None:
            wt, bt = titles.get(tags.get('White', ''), ''), titles.get(tags.get('Black', ''), '')
        if 'BOT' in (wt, bt) or tags.get('Result') not in PTS or 'FEN' in tags:
            continue
        toks = sans(text)
        if len(toks) < 10:
            continue
        a, b = 'L' if wt == 'GM' else 'M', 'L' if bt == 'GM' else 'M'
        if play(out, a, b, tags['Result'], toks, elo(tags, 'White'), elo(tags, 'Black'), tags.get('White', ''), tags.get('Black', '')):
            cnt['partien'] += 1
            cnt['gm_seiten'] += (a == 'L') + (b == 'L')
            cnt['gm_partien'] += 'L' in (a, b)
            d = tags.get('UTCDate') or tags.get('Date', '')
            dates = [min(dates[0] or d, d), max(dates[1] or d, d)]
    return os.path.basename(path), n, dict(cnt), dates, out


def merge(tree, out):
    for tier, nodes in out.items():
        T = tree.setdefault(tier, {})
        for k, players in nodes.items():
            P = T.setdefault(k, {})
            for pl, mv in players.items():
                d = P.get(pl)
                if d is None:
                    P[pl] = mv
                else:
                    for s, v in mv.items():
                        e = d.get(s)
                        if e is None:
                            d[s] = v
                        else:
                            for i in range(4):
                                e[i] += v[i]


def collapse(players, cap):
    """{spieler: {san: [..]}} -> {san: [..]}; je Spieler zählen in einer Stellung höchstens cap Partien"""
    out = {}
    for mv in players.values():
        tot = sum(v[0] for v in mv.values())
        w = min(1, cap / tot) if cap else 1
        for s, v in mv.items():
            e = out.setdefault(s, [0, 0, 0, 0])
            for i in range(4):
                e[i] += w * v[i]
    return out


def speed(tc):
    """grobe Einteilung der Bedenkzeit aus dem frei geschriebenen TimeControl der Broadcasts (sonst erste Uhrzeit)"""
    tc = (tc or '').lower()
    m = re.match(r'clk (\d+):(\d+):(\d+)', tc)
    if m:
        est = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3))
    else:
        inc = 0
        m = re.match(r'\s*\d+\s*/\s*(\d+)', tc)  # 40/6600:1800+30
        if m:
            base = int(m.group(1))
        else:
            m = re.search(r"(\d+)\s*(min|m\b|')", tc)  # 90 min + 30 sec, 90m+30s, 10'+5
            if m:
                base = int(m.group(1)) * 60
            else:
                m = re.match(r'\s*(\d+)\s*(?:\+\s*(\d+))?\s*$', tc)  # 180+2 (Sekunden), 90+30 (Minuten)
                if not m:
                    return '?'
                base = int(m.group(1))
                inc = int(m.group(2) or 0)
        if base <= 180 and not (m.re.pattern.endswith('$') and (base in (120, 180) and inc <= 5 or base == 60 and 0 < inc <= 2)):  # 180+2 = Sekunden
            base *= 60
        est = base + 60 * min(inc, 60)
    return 'klassisch' if est >= 3600 else 'schnell' if est >= 600 else 'blitz'


def stage_baum():
    t0 = time.time()
    fide = json.load(open(os.path.join(CACHE, 'top100.json'), encoding='utf8'))
    top = {p['id'] for p in fide['spieler']}
    seeds = {norm(p['name']): p['id'] for p in fide['spieler']}
    lk = lesson_keys()
    print(f'Lektionsstellungen: {len(lk)}', flush=True)
    files = sorted(os.listdir(CACHE))
    bfiles = [os.path.join(CACHE, f) for f in files if f.startswith('lichess_db_broadcast_') and f.endswith('.zst')]
    efiles = [os.path.join(CACHE, f) for f in files if f.startswith('lichess_elite_') and f.endswith('.zip')]
    cfiles = [os.path.join(CACHE, f) for f in files if f.startswith('carlsen_') and f.endswith('.pgn')]
    tree, meta = {}, {'fide': fide['liste'], 'broadcast': {}, 'elite': {}, 'carlsen': {}}
    carlsen = []
    init(top, seeds, lk)
    pool = Pool(min(28, os.cpu_count() or 4), init, (top, seeds, lk))

    # Broadcasts: erst Kandidaten und Namensformen sammeln, dann doppelte entfernen und zählen
    names, cand, scanned = defaultdict(set), [], 0
    for f, n, nm, cd in pool.imap_unordered(scan_broadcast, bfiles):
        scanned += n
        cand += cd
        for fid, s in nm.items():
            names[fid] |= s
        print(f'  {f}: {n} Partien, {len(cd)} Kandidaten', flush=True)
    alias = dict(seeds)
    for fid, s in names.items():
        for x in s:
            alias.setdefault(norm(x), fid)
    seen, games, cnt, dates = set(), [], defaultdict(int), [None, None]
    spieler, gms = defaultdict(int), set()
    for date, w, b, res, toks, h, event, tc in sorted(cand):
        ident, tiers = [], []
        for name, fid, title, el in (w, b):
            if not fid and norm(name) in alias and (el == 0 or el >= 2500):
                fid = alias[norm(name)]
            ident.append(fid or norm(name))
            tiers.append(('TB' if fid == CARLSEN else 'T') + ('K' if speed(tc) == 'klassisch' else '') if fid in top else 'G' if title == 'GM' else '')
        dk = (ident[0], ident[1], date, h)
        if dk in seen:
            cnt['doppelt'] += 1
            continue
        seen.add(dk)
        if not tiers[0] and not tiers[1]:
            continue
        games.append((tiers[0], tiers[1], res, toks, w[3], b[3], ident[0], ident[1]))
        cnt['partien'] += 1
        cnt['top_partien'] += 'T' in tiers[0] + tiers[1]
        cnt['top_seiten'] += ('T' in tiers[0]) + ('T' in tiers[1])
        cnt['gm_seiten'] += (tiers[0] == 'G') + (tiers[1] == 'G')
        cnt[speed(tc)] += 1
        for i in (0, 1):
            if tiers[i] == 'G':
                gms.add(ident[i])
            if 'T' in tiers[i]:
                spieler[ident[i]] += 1
            if 'B' in tiers[i]:
                carlsen.append(('B', 'wb'[i], res, toks, date, event, speed(tc)))
        if len(date) == 10 and date[:2] == '20' and '?' not in date:
            dates = [min(dates[0] or date, date), max(dates[1] or date, date)]
    ok = 0
    for o, out in pool.imap_unordered(work, [games[i:i + 2000] for i in range(0, len(games), 2000)]):
        ok += o
        merge(tree, out)
    meta['broadcast'] = dict(cnt, gelesen=scanned, spielbar=ok, von=dates[0], bis=dates[1], dateien=len(bfiles),
                             top_spieler_mit_partien=len(spieler), uebrige_gm=len(gms), spieler=dict(spieler))
    print(f'Broadcasts: {scanned} gelesen, {dict(cnt)}, spielbar {ok}, {dates}, {time.time()-t0:.0f}s', flush=True)

    # Lichess Elite Database: ein Prozess je Monat
    titles, mit = {}, set()
    for f, t in pool.imap_unordered(titles_elite, efiles):
        titles.update(t)
        if t:
            mit.add(f)
    print(f'Elite: Titel für {len(titles)} Konten, GM {sum(v == "GM" for v in titles.values())}, Monate ohne Titel: {len(efiles) - len(mit)}, {time.time()-t0:.0f}s', flush=True)
    tot, dates = defaultdict(int), [None, None]
    jobs = [(p, None if os.path.basename(p) in mit else titles) for p in efiles]
    for f, n, c, d, out in pool.imap_unordered(tree_elite, jobs):
        tot['gelesen'] += n
        for k, v in c.items():
            tot[k] += v
        if d[0]:
            dates = [min(dates[0] or d[0], d[0]), max(dates[1] or d[1], d[1])]
        merge(tree, out)
        print(f'  {f}: {n} Partien, {c}, {time.time()-t0:.0f}s', flush=True)
    meta['elite'] = dict(tot, von=dates[0], bis=dates[1], dateien=len(efiles), monate_ohne_titel=len(efiles) - len(mit))
    print(f'Elite: {dict(tot)} {dates}', flush=True)

    # Carlsens Lichess-Konten
    konten = {a.lower() for a in CARLSEN_KONTEN}
    cg, ccnt, dates = [], defaultdict(int), [None, None]
    for path in cfiles:
        for tags, text in read_games(open_any(path)):
            if tags.get('Variant', 'Standard') != 'Standard' or 'FEN' in tags or tags.get('Result') not in PTS:
                continue
            toks = sans(text)
            if len(toks) < 10:
                continue
            i = 0 if tags.get('White', '').lower() in konten else 1
            ev = tags.get('Event', '')
            d = tags.get('UTCDate') or tags.get('Date', '')
            cg.append(('O' if i == 0 else '', 'O' if i == 1 else '', tags['Result'], toks[:PLY], elo(tags, 'White'), elo(tags, 'Black')))
            carlsen.append(('O', 'wb'[i], tags['Result'], toks[:PLY], d, ev, speed(tags.get('TimeControl', ''))))
            ccnt[os.path.basename(path)[8:-4]] += 1
            dates = [min(dates[0] or d, d), max(dates[1] or d, d)]
    ok, out = work(cg)
    merge(tree, out)
    meta['carlsen'] = dict(konten=dict(ccnt), online=ok, von=dates[0], bis=dates[1], broadcast=sum(1 for x in carlsen if x[0] == 'B'))
    print(f'Carlsen: {meta["carlsen"]}', flush=True)
    pool.close()

    # je Spieler und Stellung höchstens CAP Partien, dann kleine Stellungen verwerfen
    k0 = key(chess.Board())
    meta['roh_grundstellung'] = {t: sum(v[0] for mv in tree.get(t, {}).get(k0, {}).values() for v in mv.values()) for t in CAPPED}
    meta['gm_konten_lichess'] = len({pl for k in tree.get('L', {}) for pl in tree['L'][k]})
    for tier in tree:
        tree[tier] = {k: collapse(players, CAP if tier in CAPPED else 0) for k, players in tree[tier].items()}
    need = set(lk) | set(tree.get('B', {})) | set(tree.get('O', {}))
    n = defaultdict(float)
    for tier in 'TGL':
        for k, mv in tree.get(tier, {}).items():
            n[k] += sum(v[0] for v in mv.values())
    for tier in list(tree):
        before = len(tree[tier])
        tree[tier] = {k: v for k, v in tree[tier].items() if n[k] >= KEEP or k in need}
        print(f'  Stufe {tier}: {before} -> {len(tree[tier])} Stellungen', flush=True)
    with open(os.path.join(CACHE, 'baum.pkl'), 'wb') as f:
        pickle.dump({'meta': meta, 'tree': tree, 'carlsen': carlsen, 'lk': sorted(lk)}, f)
    print(f'{time.time()-t0:.0f}s', flush=True)


# ---------------------------------------------------------------- bauen

def load():
    with open(os.path.join(CACHE, 'baum.pkl'), 'rb') as f:
        return pickle.load(f)


def pooled(tree, k, tiers='TGL'):
    """{san: [n, punkte*2, n mit höchstens NAH Elo-Abstand, deren Summe aus Ergebnis minus Elo-Erwartung]} über mehrere Stufen"""
    out = {}
    for tier in tiers:
        for s, v in tree.get(tier, {}).get(k, {}).items():
            e = out.setdefault(s, [0, 0, 0, 0])
            for i in range(4):
                e[i] += v[i]
    return out


def punkte(v):
    """Punkte des Ziehenden, auf gleich starke Gegner umgerechnet: 0,5 + Mittel(Ergebnis - Elo-Erwartung) über die
    Partien mit höchstens NAH Elo-Abstand; gibt es keine, das rohe Mittel. Roh holen Großmeister mit jedem Zug
    rund 60 %, weil sie oft Schwächere vor sich haben; das sagt nichts über den Zug."""
    x = 0.5 + v[3] / v[2] if v[2] else v[1] / (2 * v[0])
    return round(min(1, max(0, x)), 2)


def row(mv, must=()):
    """n und [[san, anteil, punkte]] wie in elite.json; must = Züge der Lektion, die auch unter MINSHARE bleiben"""
    n = sum(v[0] for v in mv.values())
    srt = sorted(mv.items(), key=lambda x: (-x[1][0], x[0]))
    top = [s for s, v in srt if v[0] / n >= MINSHARE][:MAXMOVES]
    return round(n), [[s, max(0.001, round(v[0] / n, 3)), punkte(v)] for s, v in srt if s in top or s in must]


def lesson_moves(LS):
    """je Lektionsstellung alle Züge, die die Lektion dort nennt (m, ok, w)"""
    must = defaultdict(set)
    for L in LS:
        for p in L['pos']:
            if 'm' in p:
                must[p['k']] |= {p['m'], *p['ok'], *p['w']}
    return must


def stage_bauen():
    D = load()
    tree, lk = D['tree'], set(D['lk'])
    must = lesson_moves(lessons())
    keys = set()
    for tier in 'TGL':
        keys |= set(tree.get(tier, {}))
    E, nl, nc = {}, 0, 0
    for k in keys:
        n, r = row(pooled(tree, k), must.get(k, ()))
        if not r or n < 1 or (n < MINN and k not in lk):
            continue
        e = [n, r]
        c = pooled(tree, k, 'BO')
        if c:
            e.append([[s, round(x[0])] for s, x in sorted(c.items(), key=lambda x: (-x[1][0], x[0]))[:MAXC]])
            nc += 1
        nl += k in lk
        E[k] = e
    E = dict(sorted(E.items(), key=lambda x: (-x[1][0], x[0])))
    p = os.path.join(ROOT, 'elite.json')
    with open(p, 'w', encoding='utf8', newline='\n') as f:
        json.dump(E, f, ensure_ascii=False, separators=(',', ':'))
    print(f'elite.json: {len(E)} Stellungen, {os.path.getsize(p)/1e6:.2f} MB, davon Lektionsstellungen {nl} von {len(lk)}, mit Carlsen {nc}')
    print(json.dumps({k: {a: b for a, b in v.items() if a != 'spieler'} if isinstance(v, dict) else v for k, v in D['meta'].items()}, ensure_ascii=False))


# ---------------------------------------------------------------- bericht

def de_san(s):
    t = {'N': 'S', 'B': 'L', 'R': 'T', 'Q': 'D'}
    s = s.replace('O-O-O', '0-0-0').replace('O-O', '0-0')
    return (t.get(s[0], s[0]) + s[1:]).replace('=N', '=S').replace('=B', '=L').replace('=R', '=T').replace('=Q', '=D')


def fmt(mv, k=4):
    if not mv:
        return 'n=0'
    n = sum(v[0] for v in mv.values())
    return f'n={n:.0f}: ' + ', '.join(f'{de_san(s)} {v[0]/n*100:.0f}% ({punkte(v):.2f})' for s, v in sorted(mv.items(), key=lambda x: -x[1][0])[:k])


def zugfolge(moves):
    return ' '.join((f'{i//2+1}.' if i % 2 == 0 else '') + de_san(m) for i, m in enumerate(moves))


def stage_bericht():
    """Zahlen für den Bericht: P| je Lektionszug, A| Spitze spielt anders, N| bei GM beliebt und bei 1200-1499 selten,
    F| Fallen- und Gambitzüge, C| Carlsen, T| Stufen im Vergleich"""
    D = load()
    tree = D['tree']
    H = json.load(open(os.path.join(ROOT, 'human.json'), encoding='utf8'))
    O = json.load(open(os.path.join(ROOT, 'openings.json'), encoding='utf8'))
    cnt = lambda mv: sum(v[0] for v in mv.values())
    sh = lambda mv, s: mv[s][0] / cnt(mv) if s in mv else 0
    hsh = lambda h, s: next((m[1] for m in h[1] if m[0] == s), 0)
    print('## Meta\n', json.dumps({k: {a: b for a, b in v.items() if a != 'spieler'} if isinstance(v, dict) else v for k, v in D['meta'].items()}, ensure_ascii=False))
    sp = D['meta']['broadcast'].get('spieler', {})
    fide = json.load(open(os.path.join(CACHE, 'top100.json'), encoding='utf8'))['spieler']
    print('Top-100-Spieler mit Partien:', len(sp), 'Median', sorted(sp.values())[len(sp) // 2], 'ohne Partien:', [p['name'] for p in fide if p['id'] not in sp])
    k0 = key(chess.Board())
    for tier, name in (('TGL', 'Großmeister gesamt'), ('T', 'Top 100 Broadcasts'), ('K', 'Top 100 klassisch'), ('G', 'übrige GM Broadcasts'), ('L', 'GM auf Lichess')):
        print('T|', name, '| Weiß:', fmt(pooled(tree, k0, tier), 6))
        for first in ('e4', 'd4'):
            b = chess.Board()
            b.push_san(first)
            print('T|', name, '| Schwarz gegen 1.' + first + ':', fmt(pooled(tree, key(b), tier), 7))
    r = pooled(tree, k0)
    n, raw, na, adj = (sum(v[i] for v in r.values()) for i in range(4))
    print(f'T| Eichung Grundstellung: Weiß roh {raw/2/n:.3f}, umgerechnet {0.5+adj/na:.3f}, Partien mit höchstens {NAH} Elo Abstand {na:.0f} von {n:.0f}')

    LS = lessons()
    seen, A, N, F = set(), [], [], []
    for L in LS:
        lid = L['id'] + ('' if not L['alt'] else f'/alt{L["alt"]}')
        path = list(L['pre'])
        for p in L['pos']:
            if 'm' not in p:
                break
            here = zugfolge(path)
            path.append(p['m'])
            if p['ply'] >= PLY or (p['k'], p['m']) in seen:
                continue
            seen.add((p['k'], p['m']))
            gm, tp, me = pooled(tree, p['k']), pooled(tree, p['k'], 'T'), pooled(tree, p['k'], 'M')
            n, h, c = cnt(gm) if gm else 0, H.get(p['k']), pooled(tree, p['k'], 'BO')
            s = sh(gm, p['m']) if n else 0
            hs = hsh(h, p['m']) if h else None
            wer = 'ICH' if p['me'] else 'geg'
            cs = ', '.join(f'{de_san(m)} {x[0]:.0f}' for m, x in sorted(c.items(), key=lambda x: -x[1][0])[:4])
            ht = f'{hs*100:.0f}% von n={h[0]}: ' + ', '.join(f'{de_san(m[0])} {m[1]*100:.0f}%' for m in h[1][:4]) if h else '-'
            print('|'.join(['P', lid, L['kind'], str(p['ply'] + 1), wer, de_san(p['m']) + ('!g' if p.get('gambit') else ''), f'GM {s*100:.1f}%',
                            fmt(gm), 'Top ' + fmt(tp, 3), 'Rest ' + fmt(me, 3), 'Mensch ' + ht, 'Carlsen ' + cs]))
            if p['me'] and n >= 100 and s < 0.15:
                A.append((lid, L['kind'], f'{here} -> Lektion {de_san(p["m"])} (GM {s*100:.1f}%, Top {sh(tp, p["m"])*100:.0f}%, Mensch {"-" if hs is None else f"{hs*100:.0f}%"})', fmt(gm), 'Top ' + fmt(tp, 3), 'Carlsen ' + cs))
            if h and n >= 100 and h[0] >= 300:
                for m, v in gm.items():
                    if v[0] / n >= 0.2 and hsh(h, m) < 0.06:
                        N.append((v[0] / n - hsh(h, m), lid, wer, f'{here} -> {de_san(m)}: GM {v[0]/n*100:.0f}% ({punkte(v):.2f}), Top {sh(tp, m)*100:.0f}%, Mensch {hsh(h, m)*100:.0f}% von {h[0]}; Lektion {de_san(p["m"])}', fmt(gm)))
            if L['kind'] in ('set', 'avoid') or p.get('gambit'):
                F.append('|'.join(['F', lid, L['kind'], wer, f'{here} -> {de_san(p["m"])}' + ('!g' if p.get('gambit') else ''), f'GM {s*100:.1f}% von {n:.0f}',
                                   f'Top {sh(tp, p["m"])*100:.0f}% von {cnt(tp) if tp else 0:.0f}', f'Rest {sh(me, p["m"])*100:.0f}% von {cnt(me) if me else 0:.0f}', 'Mensch ' + ('-' if hs is None else f'{hs*100:.0f}% von {h[0]}'), 'GM: ' + fmt(gm, 3)]))
    print('\n## A: Schülerzug der Lektion bei GM unter 15 % (n >= 100)')
    for x in A:
        print('A|' + '|'.join(x))
    print('\n## N: bei GM >= 20 %, bei 1200-1499 unter 6 %')
    done = set()
    for x in sorted(N, key=lambda x: -x[0]):
        if x[3] not in done:
            done.add(x[3])
            print('N|' + '|'.join(x[1:]))
    print('\n## F: Fallen-Lektionen und Gambitzüge')
    print('\n'.join(F))

    print('\n## Carlsen')
    for src, name in (('B', 'Broadcasts 2023-2026'), ('O', 'Lichess-Konten'), ('BO', 'zusammen')):
        print('C|', name, '| Weiß:', fmt(pooled(tree, k0, src), 8))
        for seq in ('e4', 'd4', 'c4', 'Nf3', 'e4 e5 Nf3', 'e4 e5 Nf3 Nc6', 'e4 e5 Nf3 Nc6 Bb5', 'e4 e5 Nf3 Nc6 Bc4', 'e4 c5', 'e4 c5 Nf3', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3',
                    'e4 c5 Nf3 Nc6', 'e4 c5 Nf3 e6', 'e4 e6', 'e4 c6', 'd4 Nf6', 'd4 Nf6 c4', 'd4 Nf6 c4 e6', 'd4 Nf6 c4 e6 Nf3', 'd4 Nf6 c4 e6 Nc3', 'd4 d5', 'd4 d5 c4', 'd4 Nf6 c4 g6', 'd4 Nf6 Nf3'):
            b = chess.Board()
            for t in seq.split():
                b.push_san(t)
            mv = pooled(tree, key(b), src)
            if mv:
                print('C|', name, '| nach', zugfolge(seq.split()), '|', fmt(mv, 6))

    def name_of(toks):
        b, nm = chess.Board(), None
        for t in toks:
            try:
                b.push_san(t)
            except ValueError:
                break
            nm = O.get(' '.join(b.fen().split(' ')[:3]), nm)
        return nm[4:] if nm else '?'
    for src in ('B', 'O'):
        for col in 'wb':
            fam, tot = defaultdict(lambda: [0, 0]), [0, 0]
            for s, c, res, toks, date, ev, spd in D['carlsen']:
                if s == src and c == col:
                    e = fam[name_of(toks).split(':')[0]]
                    e[0] += 1
                    e[1] += PTS[res][c == 'b']
                    tot[0] += 1
                    tot[1] += PTS[res][c == 'b']
            print(f'C| Carlsen {src} {col}: {tot[0]} Partien, roh {tot[1]/2/max(1,tot[0])*100:.0f}% | ' + '; '.join(f'{nm} {c} ({p/2/c*100:.0f}%)' for nm, (c, p) in sorted(fam.items(), key=lambda x: -x[1][0])[:16]))
    spd = defaultdict(int)
    for x in D['carlsen']:
        spd[x[0] + ' ' + x[6]] += 1
    print('C| Bedenkzeit:', dict(spd), '| Zeitraum Broadcasts:', min(x[4] for x in D['carlsen'] if x[0] == 'B' and x[4][:2] == '20'), max(x[4] for x in D['carlsen'] if x[0] == 'B' and x[4][:2] == '20'))


if __name__ == '__main__':
    os.makedirs(CACHE, exist_ok=True)
    {'laden': stage_laden, 'baum': stage_baum, 'bauen': stage_bauen, 'bericht': stage_bericht}[sys.argv[1]]()
