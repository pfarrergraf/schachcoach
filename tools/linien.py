#!/usr/bin/env python3
"""Variantenbaum je Repertoire-System -> linien.json (Grundlage des Trainingsmodus „Kofferpacken“, kette.js).

Aufruf (WSL2, aus dem Repo-Wurzelordner; Stockfish nativ, Pfad per STOCKFISH oder Standardorte):
  node tools/linien-lek.mjs > .cache/linien-lek.json        # Lektionslinien (nur nötig, wenn node im WSL fehlt)
  uv run --no-project --with chess python tools/linien.py bauen [system …] [--tiefe 16] [--varianten 10]
  uv run --no-project --with chess python tools/linien.py bericht

Je System (Zeile in SYSTEME): fester Vorspann (Zugfolge, die das System festlegt), danach
  - Hauptlinie bis Halbzug 40: Gegnerzug = häufigster Zug bei 1200-1499 (human.json, ab n >= 30), tiefer der häufigste
    Großmeisterzug (elite.json), sonst Stockfish; Züge, die über 150 cp schlechter sind als der beste in der Statistik,
    werden in der Hauptlinie übergangen (kommen als Variante, wenn sie häufig sind).
  - eigene Züge: Lektionszug (Reihenfolge `lek`), dann Systemzug (`praef`), dann häufigster Großmeisterzug (höchstens
    3 Kandidaten), zuletzt Stockfish; jeder Kandidat wird geprüft und nur genommen, wenn er höchstens MAXV (40) cp
    schlechter ist als der beste Zug (Stockfish, MultiPV, Tiefe --tiefe); sonst der nächste, am Ende der beste Zug.
  - Top-N-Varianten (Vorgabe 10): Abzweigungen an Gegnerzügen, gereiht nach der Wahrscheinlichkeit, mit der ein Gegner
    dieser Spielstärke die Stellung erreicht und den Zug spielt (Produkt der Anteile aus human.json, tiefer elite.json).
    Jede Variante läuft wie die Hauptlinie bis Halbzug 40 weiter. Zugumstellungen (Stellung schon in einer Linie) zählen nicht.
  - Namen aus openings.json (tiefste benannte Stellung), Abzweigpunkte, Etappen-Fragen alle 5 Züge aus
    tools/linien-fragen.json (Schlüssel `<linien-id>@<zug>`).

linien.json (kompakt):
  {v, tiefe, sf:{tiefe, maxVerlust, schwach}, systeme:[{id, name, seite, gruppe, vor:"SAN…", linien:[L,…]}]}
  L = {id, n (Name), eco, lab (Abzweigzug, deutsch), von (Elternlinie), ab (Halbzug der Abweichung, 0-basiert),
       p (Wahrscheinlichkeit, dass ein Gegner 1200-1499 die Gegnerzüge der ersten 16 Halbzüge so spielt), z (SAN-Folge, Leerzeichen), q (Quelle je Halbzug:
       V Vorspann, L Lektion, P Systemzug, G Großmeister, H Statistik 1200-1499, S Stockfish), th (Halbzüge vor dem ersten
       Stockfish-Zug), v (größter Verlust eigener Züge in cp), e (Bewertung am Ende, Weiß-Sicht, cp), pf (Pflichtvariante trotz seltenem Zug), x (Ende vor Halbzug 40: w Wiederholung, m Matt/Remis), sw (Verlust des
       Abzweigzugs laut Statistik, nur ab 100 cp), az ([[halbzug, san, linien-id],…] Abzweigpunkte), f ({zug:{q,o,r,w}})}
"""
import sys, os, json, heapq, subprocess, time, re
import chess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAXPLY = 40
MAXV = 40          # eigener Zug höchstens so viel cp schlechter als der beste
SCHWACH = 150      # Gegnerzug gilt als Fehler, wenn er so viel schlechter ist als der beste Statistikzug
MIN_H = 30         # Mindestzahl Partien in human.json, damit die Stellung zählt
MIN_E = 10         # dasselbe für elite.json
MIN_ANTEIL = 0.03  # Abzweigung erst ab diesem Anteil
ETAPPE = 5

# id, Name, Seite, Gruppe, Vorspann (SAN), Lektionen (Reihenfolge = Vorrang), Systemzüge (Vorrang nach den Lektionen)
SYSTEME = [
  dict(id='ital', name='Italienisch', seite='w', gruppe='Italienisch und Evans-Gambit (Weiß)', vor='e4 e5 Nf3 Nc6 Bc4',
       lek='ital-main ital-d3-main greco fried-liver two-knights-d4-main max-lange-trap blackburne evans-main evans-declined',
       praef='c3 d3 O-O Re1 h3 Nbd2 a4 Bb3'),
  dict(id='london', name='Londoner System', seite='w', gruppe='Londoner System (Weiß)', vor='d4',
       lek='london-main london-sc6 london-b2 london-kid london-queen-trap london-trap london-modern london-greek london-raid',
       praef='Bf4 e3 Nf3 c3 Nbd2 Bd3 Bg3 h3 O-O Ne5 Qb3'),
  dict(id='bdrachen', name='Beschleunigter Drachen', seite='b', gruppe='Sizilianisch: Beschleunigter Drachen (Schwarz)', vor='e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6',
       lek='sizi-bdrachen-main sizi-bdrachen-maroczy sizi-bdrachen-db6', praef='Bg7 Nf6 O-O d6', pflicht=['c4']),
  dict(id='alapin', name='Gegen Alapin (2.c3)', seite='b', gruppe='Sizilianisch: gegen Nebenvarianten (Schwarz)', vor='e4 c5 c3',
       lek='sizi-schwarz-alapin', praef='Nf6 d5 Nc6', n=5),
  dict(id='grandprix', name='Gegen den Grand-Prix-Angriff', seite='b', gruppe='Sizilianisch: gegen Nebenvarianten (Schwarz)', vor='e4 c5 Nc3 Nc6 f4',
       lek='sizi-schwarz-grandprix', praef='g6 Bg7 e6 Nge7 d5', n=5),
  dict(id='morra', name='Gegen das Morra-Gambit', seite='b', gruppe='Sizilianisch: gegen Nebenvarianten (Schwarz)', vor='e4 c5 d4 cxd4 c3',
       lek='siberian', praef='dxc3 Nc6 e6 Nf6 Qc7', n=5),
  dict(id='rossolimo', name='Gegen Rossolimo (3.Lb5)', seite='b', gruppe='Sizilianisch: gegen Nebenvarianten (Schwarz)', vor='e4 c5 Nf3 Nc6 Bb5',
       lek='', praef='g6 Bg7 Nf6 O-O d6', n=5),
  dict(id='kid', name='Königsindisch', seite='b', gruppe='Königsindisch (Schwarz)', vor='d4 Nf6 c4 g6 Nc3 Bg7 e4 d6',
       lek='kid-main kid-trap-e5', praef='O-O e5 Nbd7 c6'),
]

DE = {'N': 'S', 'B': 'L', 'R': 'T', 'Q': 'D', 'K': 'K'}
def de(san):
    s = san
    if s and s[0] in DE and s[0].isupper() and s not in ('O-O', 'O-O-O'):
        s = DE[s[0]] + s[1:]
    return re.sub(r'=([NBRQ])', lambda m: '=' + DE[m.group(1)], s)

def fen4(b):
    return ' '.join(b.fen(en_passant='legal').split(' ')[:4])

def label(ply, san):
    n = ply // 2 + 1
    return f'{n}.{de(san)}' if ply % 2 == 0 else f'{n}…{de(san)}'

def abzweig_label(z, i):
    """Abzweigzug mit dem Zug davor: '4.d3 d6' oder '3…Sf6 4.d3'"""
    s = z[i]
    return f'{label(i-1, z[i-1])} {de(s)}' if i % 2 == 1 else f'{label(i-1, z[i-1])} {label(i, s)}'

# ---------------------------------------------------------------- Stockfish
class SF:
    def __init__(self, tiefe, pfad=None, threads=8, hashmb=1024):
        pfade = [pfad, os.environ.get('STOCKFISH'),
                 '/mnt/c/ai/Schachcoach/.worktrees/g1/.cache/engines/stockfish',
                 '/mnt/c/ai/Schachcoach/.worktrees/s1/.cache/sf/stockfish/stockfish-linux-x86-64-universal']
        self.pfad = next(p for p in pfade if p and os.path.exists(p))
        self.p = subprocess.Popen([self.pfad], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
        self.tiefe = tiefe
        self.send('uci'); self.warte('uciok')
        self.send(f'setoption name Threads value {threads}')
        self.send(f'setoption name Hash value {hashmb}')
        self.send('isready'); self.warte('readyok')
        self.cache_pfad = os.path.join(ROOT, '.cache', f'linien-sf{tiefe}.json')
        self.cache = {}
        if os.path.exists(self.cache_pfad):
            self.cache = json.load(open(self.cache_pfad))
        self.neu = 0

    def send(self, s):
        self.p.stdin.write(s + '\n'); self.p.stdin.flush()

    def warte(self, w):
        for l in self.p.stdout:
            if l.startswith(w):
                return

    def lauf(self, fen, multipv, moves=None):
        self.send('setoption name MultiPV value %d' % multipv)
        self.send('position fen ' + fen)
        self.send(f'go depth {self.tiefe}' + (' searchmoves ' + ' '.join(moves) if moves else ''))
        res = {}
        for l in self.p.stdout:
            if l.startswith('info') and ' pv ' in l and ' score ' in l and 'multipv' in l:
                t = l.split()
                mp = int(t[t.index('multipv') + 1]); d = int(t[t.index('depth') + 1])
                i = t.index('score')
                cp = int(t[i + 2]) if t[i + 1] == 'cp' else (100000 - abs(int(t[i + 2]))) * (1 if int(t[i + 2]) > 0 else -1)
                if 'lowerbound' in t or 'upperbound' in t:
                    continue
                res[mp] = (d, t[t.index('pv') + 1], cp)
            elif l.startswith('bestmove'):
                break
        return {u: cp for (d, u, cp) in res.values()}

    def bewerte(self, b, multipv=8):
        """{san: cp} aus Sicht des Ziehenden, die besten Züge (MultiPV)"""
        k = fen4(b)
        if k not in self.cache:
            r = self.lauf(b.fen(), min(multipv, b.legal_moves.count()))
            self.cache[k] = {b.san(chess.Move.from_uci(u)): cp for u, cp in r.items()}
            self.neu += 1
            if self.neu % 25 == 0:
                print("  SF", self.neu, time.strftime("%H:%M:%S"), flush=True)
                self.sichern()
        return self.cache[k]

    def zug(self, b, san):
        """cp des Zugs san (Sicht des Ziehenden), nötigenfalls mit eigener Suche"""
        e = self.bewerte(b)
        if san in e:
            return e[san]
        m = b.parse_san(san)
        r = self.lauf(b.fen(), 1, [m.uci()])
        e[san] = list(r.values())[0]
        return e[san]

    def sichern(self):
        os.makedirs(os.path.dirname(self.cache_pfad), exist_ok=True)
        json.dump(self.cache, open(self.cache_pfad, 'w'), separators=(',', ':'))

    def ende(self):
        self.sichern()
        self.send('quit')

# ---------------------------------------------------------------- Daten
def lade():
    H = json.load(open(os.path.join(ROOT, 'human.json')))
    E = json.load(open(os.path.join(ROOT, 'elite.json')))
    O = json.load(open(os.path.join(ROOT, 'openings.json')))
    lp = os.path.join(ROOT, '.cache', 'linien-lek.json')
    try:
        lek = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools', 'linien-lek.mjs')], capture_output=True, text=True, check=True).stdout)
    except Exception:
        lek = json.load(open(lp))
    fr = os.path.join(ROOT, 'tools', 'linien-fragen.json')
    F = json.load(open(fr, encoding='utf-8')) if os.path.exists(fr) else {}
    return H, E, O, {l['id']: l for l in lek}, F

class Baum:
    def __init__(self, sysd, H, E, O, LEK, sf):
        self.s = sysd; self.H = H; self.E = E; self.O = O; self.sf = sf
        self.seite = sysd['seite']
        self.vor = sysd['vor'].split()
        self.praef = sysd['praef'].split()
        # Lektionszüge je Stellung (eigene Seite), in Vorrangreihenfolge
        self.LM = {}
        for lid in sysd['lek'].split():
            L = LEK[lid]
            for line in L['linien']:
                b = chess.Board()
                for i, san in enumerate(line):
                    if (i % 2 == 0) == (self.seite == 'w'):
                        a = self.LM.setdefault(fen4(b), [])
                        if san not in a:
                            a.append(san)
                    b.push_san(san)
        self.stat = dict(ersetzt=0, eigene=0, lektion=0, systemzug=0, gm=0, sf=0)

    # --- Gegner
    def optionen(self, b):
        """[(san, anteil, quelle, cp|None)] absteigend; leer, wenn keine Statistik"""
        k = fen4(b)
        h = self.H.get(k)
        if h and h[0] >= MIN_H:
            return [(s, a, 'H', cp) for s, a, cp in h[1]]
        e = self.E.get(k)
        if e and e[0] >= MIN_E:
            return [(s, a, 'G', None) for s, a, _ in e[1]]
        return []

    def gegner(self, b):
        """(san, quelle, anteil, optionen) für den Hauptweg"""
        opt = self.optionen(b)
        if opt:
            cps = [o[3] for o in opt if o[3] is not None]
            best = max(cps) if cps else None
            ok = [o for o in opt if best is None or o[3] is None or o[3] >= best - SCHWACH]
            s, a, q, _ = (ok or opt)[0]
            return s, q, a, opt
        e = self.sf.bewerte(b)
        s = max(e, key=e.get)
        return s, 'S', 1.0, []

    # --- eigener Zug
    def eigen(self, b):
        k = fen4(b)
        e = self.sf.bewerte(b)
        best = max(e.values())
        cand = [(s, 'L') for s in self.LM.get(k, [])]
        legal = {b.san(m) for m in b.legal_moves}
        cand += [(s, 'P') for s in self.praef if s in legal]
        el = self.E.get(k)
        if el and el[0] >= MIN_E:
            cand += [(s, 'G') for s, a, _ in el[1][:3]]
        seen = set()
        for s, q in cand:
            if s in seen or s not in legal:
                continue
            seen.add(s)
            cp = self.sf.zug(b, s)
            if best - cp <= MAXV:
                self.stat['eigene'] += 1
                self.stat[{'L': 'lektion', 'P': 'systemzug', 'G': 'gm'}[q]] += 1
                return s, q, max(0, best - cp)
            if q == 'L':
                self.stat['ersetzt'] += 1
        s = max(e, key=e.get)
        self.stat['eigene'] += 1; self.stat['sf'] += 1
        return s, 'S', 0

    def verlaengern(self, b, z, q, reach, opts, bis=MAXPLY):
        """Linie bis Halbzug `bis` fortsetzen (b = Stellung nach z). reach[i] = Wahrscheinlichkeit, Halbzug i zu erreichen."""
        pos = set(); bb = chess.Board()
        for t in z:
            bb.push_san(t); pos.add(fen4(bb))
        self.grund = ''
        while len(z) < bis and not b.is_game_over():
            i = len(z)
            eigen = (i % 2 == 0) == (self.seite == 'w')
            if eigen:
                s, quelle, _ = self.eigen(b)
                opts.append(None); share = 1.0
            else:
                s, quelle, share, opt = self.gegner(b)
                opts.append(opt)
            z.append(s); q.append(quelle)
            b.push_san(s)
            reach.append(reach[-1] * (share if quelle in 'HG' else 1.0))
            k = fen4(b)
            if k in pos:
                self.grund = 'w'   # Stellung wiederholt sich: Linie endet (sonst läuft Stockfish im Kreis)
                break
            pos.add(k)
        if not self.grund and b.is_game_over():
            self.grund = 'm'
        return b

    def bauen(self, n):
        # Vorspann
        b = chess.Board(); z = []; q = []; reach = [1.0]; opts = []
        for s in self.vor:
            b.push_san(s); z.append(s); q.append('V'); reach.append(1.0); opts.append(None)
        # Vorspann: Optionen/Verlust fehlen; für Kandidaten zählen nur Halbzüge ab Ende des Vorspanns
        haupt = self.fortsetzen(z, q, reach, opts, None, None, '', None)
        linien = [haupt]
        seen = set()
        def positionen(L):
            b = chess.Board()
            for i, s in enumerate(L['z']):
                b.push_san(s)
                if i >= len(self.vor): seen.add(fen4(b))
        positionen(haupt)
        heap = []; cnt = 0
        def kandidaten(L, von_ply):
            nonlocal cnt
            for i in range(max(von_ply, len(self.vor)), len(L['z'])):
                opt = L['opts'][i] if i < len(L['opts']) else None
                if not opt: continue
                for s, a, qq, cp in opt:
                    if s == L['z'][i] or a < MIN_ANTEIL: continue
                    p = L['reach'][i] * a
                    cnt += 1
                    heapq.heappush(heap, (-p, cnt, L, i, s, qq, a, cp, opt))
        kandidaten(haupt, 0)
        def abzweigen(P, i, s, qq, a, cp, opt, wahr):
            b = chess.Board()
            for t in P['z'][:i]: b.push_san(t)
            b.push_san(s)
            if fen4(b) in seen: return None
            cps = [o[3] for o in opt if o[3] is not None]
            sw = (max(cps) - cp) if cps and cp is not None and max(cps) - cp >= 100 else None
            z = P['z'][:i] + [s]; q = P['q'][:i] + [qq]
            reach = P['reach'][:i + 1] + [P['reach'][i] * a]
            opts = P['opts'][:i] + [opt]
            V = self.fortsetzen(z, q, reach, opts, P, i, abzweig_label(z, i), sw)
            V['wahr'] = wahr
            # läuft die Variante später in eine schon bekannte Stellung (Zugumstellung), ist sie keine eigene Linie
            vb = chess.Board()
            for j, t in enumerate(V['z']):
                vb.push_san(t)
                if j > i and fen4(vb) in seen: return None
            linien.append(V); positionen(V); kandidaten(V, i + 1)
            return V
        # Pflichtvarianten (z. B. Maróczy im Beschleunigten Drachen): erste Abzweigung des Gegners nach dem Vorspann
        for m in self.s.get('pflicht', []):
            i = len(self.vor); opt = haupt['opts'][i] or []
            e = next((o for o in opt if o[0] == m), None) or (m, 0.01, 'H', None)
            V = abzweigen(haupt, i, e[0], e[2], e[1], e[3], opt, haupt['reach'][i] * e[1])
            if V: V['pf'] = True
        while heap and len(linien) < n + 1:
            negp, _, P, i, s, qq, a, cp, opt = heapq.heappop(heap)
            abzweigen(P, i, s, qq, a, cp, opt, -negp)
        # Reihenfolge nach Wahrscheinlichkeit (Eltern stehen dabei immer vor ihren Kindern)
        linien[1:] = sorted(linien[1:], key=lambda V: -V['wahr'])
        return linien

    def fortsetzen(self, z, q, reach, opts, von, ab, lab, sw):
        b = chess.Board()
        for s in z: b.push_san(s)
        self.verlaengern(b, z, q, reach, opts)
        # alle eigenen Züge der Linie (auch geerbte) prüfen: größter Verlust gegen den besten Zug
        mv = 0; vb = chess.Board()
        for i, s in enumerate(z):
            if (i % 2 == 0) == (self.seite == 'w') and q[i] != 'V':
                e = self.sf.bewerte(vb)
                mv = max(mv, max(e.values()) - self.sf.zug(vb, s))
            vb.push_san(s)
        return dict(z=z, q=q, reach=reach, opts=opts, ab=ab, von=von, lab=lab, sw=sw, b=b, v=mv, x=self.grund)

    # --- Ausgabe
    def name(self, z):
        b = chess.Board(); best = None
        for s in z:
            b.push_san(s)
            k = fen4(b).rsplit(' ', 1)[0]
            if k in self.O: best = self.O[k]
        if not best: return '', ''
        eco, _, n = best.partition(' ')
        return eco, n

def bauen(ids, tiefe, nvar):
    H, E, O, LEK, F = lade()
    sf = SF(tiefe)
    out = dict(v=1, tiefe=MAXPLY, sf=dict(tiefe=tiefe, maxVerlust=MAXV, schwach=SCHWACH), systeme=[])
    allstat = {}
    for sd in SYSTEME:
        if ids and sd['id'] not in ids: continue
        t0 = time.time()
        T = Baum(sd, H, E, O, LEK, sf)
        linien = T.bauen(sd.get('n', nvar))
        res = []
        namen = {}
        for r, L in enumerate(linien):
            lid = sd['id'] + ('-h' if r == 0 else f'-v{r}')
            L['id'] = lid
        for L in linien:
            eco, n = T.name(L['z'])
            L['eco'] = eco; L['n'] = n
        # eindeutige Namen: Abzweigzug anhängen
        zaehl = {}
        for L in linien: zaehl[L['n']] = zaehl.get(L['n'], 0) + 1
        for L in linien:
            if L['von'] is None: continue
            if zaehl[L['n']] > 1 or not L['n']:
                L['n'] = (L['n'] + ' – ' if L['n'] else sd['name'] + ' – ') + 'ab ' + L['lab']
        ids_ = {id(L): L['id'] for L in linien}
        for L in linien:
            b = L['b']
            ev = sf.bewerte(b) if not b.is_game_over() else {}
            e = (max(ev.values()) if ev else (0 if not b.is_checkmate() else -100000)) * (1 if b.turn else -1)
            th = next((i for i, c in enumerate(L['q']) if c == 'S'), len(L['q']))
            p = L['reach'][min(16, len(L['reach']) - 1)]
            o = dict(id=L['id'], n=L['n'], eco=L['eco'], z=' '.join(L['z']), q=''.join(L['q']), th=th, v=L['v'], e=int(e), p=round(p, 4))
            if L['x'] and len(L['z']) < MAXPLY: o['x'] = L['x']
            if L.get('pf'): o['pf'] = 1
            if L['von'] is not None:
                o.update(von=ids_[id(L['von'])], ab=L['ab'], lab=L['lab'])
                if L['sw']: o['sw'] = L['sw']
            L['o'] = o
        for L in linien:
            if L['von'] is not None:
                P = L['von']['o']; P.setdefault('az', []).append([L['ab'], L['z'][L['ab']], L['o']['id']])
        # Etappenfragen: aus der Fragenliste, sonst von der Elternlinie geerbt, wenn der Marker im gemeinsamen Vorlauf liegt
        for L in linien:
            o = L['o']; f = {}
            for zug in range(ETAPPE, MAXPLY // 2 + 1, ETAPPE):
                if len(L['z']) < 2 * zug: continue
                k = f"{o['id']}@{zug}"
                if k in F: f[str(zug)] = F[k]
                elif L['von'] is not None and 2 * zug <= L['ab'] and str(zug) in L['von']['o'].get('f', {}):
                    f[str(zug)] = L['von']['o']['f'][str(zug)]
            if f: o['f'] = f
        res = [L['o'] for L in linien]
        out['systeme'].append(dict(id=sd['id'], name=sd['name'], seite=sd['seite'], gruppe=sd['gruppe'], vor=sd['vor'], linien=res))
        allstat[sd['id']] = T.stat
        print(f"{sd['id']}: {len(res)} Linien, {time.time()-t0:.0f}s, SF neu {sf.neu}, {T.stat}", flush=True)
        sf.sichern()
    sf.ende()
    p = os.path.join(ROOT, 'linien.json')
    with open(p, 'w', encoding='utf-8') as fh:
        fh.write('{"v":1,"tiefe":%d,"sf":%s,"systeme":[\n' % (MAXPLY, json.dumps(out['sf'], separators=(',', ':'))))
        fh.write(',\n'.join(json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in out['systeme']))
        fh.write('\n]}\n')
    print('geschrieben', p, os.path.getsize(p), 'Bytes')

def bericht():
    d = json.load(open(os.path.join(ROOT, 'linien.json'), encoding='utf-8'))
    for s in d['systeme']:
        L = s['linien']
        print(f"{s['id']:12} {len(L):2} Linien, Tiefen {min(len(l['z'].split()) for l in L)}-{max(len(l['z'].split()) for l in L)}, "
              f"Theorie-Tiefe Hauptlinie {L[0]['th']}, Abdeckung (Summe p) {sum(l['p'] for l in L):.2f}, max Verlust {max(l['v'] for l in L)}")
        for l in L:
            print('   ', l['id'], l['n'], '|', l.get('lab', ''), '| p=%.3f' % l['p'], 'th=%d' % l['th'], 'e=%d' % l['e'], 'f=%s' % ','.join(l.get('f', {})))

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] == 'bericht':
        bericht()
    elif a[0] == 'bauen':
        tiefe = 16; nvar = 10; ids = []
        i = 1
        while i < len(a):
            if a[i] == '--tiefe': tiefe = int(a[i + 1]); i += 2
            elif a[i] == '--varianten': nvar = int(a[i + 1]); i += 2
            else: ids.append(a[i]); i += 1
        bauen(ids, tiefe, nvar)
    else:
        print(__doc__)
