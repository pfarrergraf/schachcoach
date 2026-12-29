#!/usr/bin/env python3
"""Variantenbaum je Repertoire-System -> linien.json (Grundlage des Trainingsmodus „Kofferpacken“, kette.js).

Aufruf (WSL2, aus dem Repo-Wurzelordner; Stockfish nativ, Pfad per STOCKFISH oder Standardorte):
  node tools/linien-lek.mjs > .cache/linien-lek.json        # Lektionslinien (nur nötig, wenn node im WSL fehlt)
  uv run --no-project --with chess python tools/linien.py bauen [system …] [--varianten 10] [--threads 12]
  uv run --no-project --with chess python tools/linien.py bericht
  uv run --no-project --with chess python tools/linien.py ersetzen [--minuten 24] [--motoren 8] [--faeden 2]
      # BT.3: schwächere eigene Stockfish-Züge gezielt ersetzen, Linie nur ab dort neu (fortsetzbar, in Teilen)

Je System (Zeile in SYSTEME): fester Vorspann (Zugfolge, die das System festlegt), danach
  - Hauptlinie bis Halbzug 40: Gegnerzug = häufigster Zug bei 1200-1499 (human.json, ab n >= 30), tiefer der häufigste
    Großmeisterzug (elite.json), sonst Stockfish; Züge, die über 150 cp schlechter sind als der beste in der Statistik,
    werden in der Hauptlinie übergangen (kommen als Variante, wenn sie häufig sind).
  - eigene Züge: Lektionszug (Reihenfolge `lek`), dann Systemzug (`praef`), dann häufigster Großmeisterzug (höchstens
    3 Kandidaten), zuletzt Stockfish; jeder Kandidat wird geprüft und nur genommen, wenn er höchstens MAXV (40) cp
    schlechter ist als der beste Zug; sonst der nächste, am Ende der Stockfish-Zug (SF.wahl: der stabil beste, sonst
    innerhalb von 10 cp der Systemzug, sonst der beste). Stockfish-Werte aus dem Zwischenstand von tools/linien-pruef.py
    (Tiefe 26, knapp 30, MultiPV 3), fehlende Stellungen rechnet linien.py dort nach; erst nach dem Prüflauf bauen.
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
import importlib.util
_spec = importlib.util.spec_from_file_location('linien_pruef', os.path.join(ROOT, 'tools', 'linien-pruef.py'))
P = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(P)   # Prüfwerkzeug: Zwischenstand, Motor, Einstufung
MAXPLY = 40
MAXV = 25          # eigener Zug höchstens so viel cp schlechter als der beste
ENDE_MIN = {'w': -20, 'b': -60}   # Bewertung am Linienende für die eigene Seite mindestens (cp), sonst wird der Zug des größten Verlusts durch den besten ersetzt
MAXFIX = 5         # höchstens so viele Ersetzungen je Linie
SCHWACH = 150      # Gegnerzug gilt als Fehler, wenn er so viel schlechter ist als der beste Statistikzug
MIN_H = 30         # Mindestzahl Partien in human.json, damit die Stellung zählt
MIN_E = 10         # dasselbe für elite.json
MIN_ANTEIL = 0.03  # Abzweigung erst ab diesem Anteil
ETAPPE = 5

# id, Name, Seite, Gruppe, Vorspann (SAN), Lektionen (Reihenfolge = Vorrang), Systemzüge (Vorrang nach den Lektionen)
SYSTEME = [
  dict(id='london', name='Londoner System', seite='w', gruppe='Londoner System (Weiß)', vor='d4',
       lek='london-main london-sc6 london-b2 london-kid london-queen-trap london-trap london-modern london-greek london-raid',
       praef='Bf4 e3 Nf3 c3 Nbd2 Bd3 Bg3 h3 O-O Ne5 Qb3',
       erste=['d5', 'Nf6'],
       pflicht=['d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4', 'd5 Bf4 c5 e3 Qb6', 'Nf6 Bf4 d5 e3 c5 Nf3 Qb6']),
  dict(id='ital', name='Italienisch', seite='w', gruppe='Italienisch und Evans-Gambit (Weiß)', vor='e4 e5 Nf3 Nc6 Bc4',
       lek='ital-main ital-d3-main greco fried-liver two-knights-d4-main max-lange-trap blackburne evans-main evans-declined',
       praef='c3 d3 O-O Re1 h3 Nbd2 a4 Bb3'),
  dict(id='carovor', name='Caro-Kann: Vorstoß 3.e5', seite='b', gruppe='Caro-Kann (Schwarz)', vor='e4 c6 d4 d5 e5 Bf5',
       lek='caro-vorstoss-schwarz', praef='e6 c5 Ne7 Nd7 Qb6 Bg6',
       pflicht=['Nf3 e6 Be2', 'Nc3 e6 g4', 'h4', 'Be3']),
  dict(id='slaw', name='Slawisch', seite='b', gruppe='Slawisch (Schwarz)', vor='d4 d5 c4 c6',
       lek='slav-main slav-trap-c4', praef='Nf6 dxc4 Bf5 e6 Nbd7 Bb4', pflicht=['cxd5']),
  dict(id='bdrachen', name='Beschleunigter Drache', seite='b', gruppe='Sizilianisch: Beschleunigter Drache (Schwarz)', vor='e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6',
       lek='sizi-bdrachen-main sizi-bdrachen-maroczy sizi-bdrachen-db6', praef='Bg7 Nf6 O-O d6',
       haupt='c4', pflicht=['Nxc6', 'Nc3 Bg7 Be3 Nf6 Bc4']),
  dict(id='caroabt', name='Caro-Kann: Abtausch und Panov', seite='b', gruppe='Caro-Kann (Schwarz)', vor='e4 c6 d4 d5 exd5 cxd5',
       lek='caro-abtausch', praef='Nc6 Nf6 Bg4 e6 Qd7', pflicht=['c4', 'Bd3'], n=6),
  dict(id='carokl', name='Caro-Kann: Klassisch 3.Sc3', seite='b', gruppe='Caro-Kann (Schwarz)', vor='e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5',
       lek='caro-main', praef='Bg6 Nd7 Ngf6 e6 Bd6', n=5),
  dict(id='carozs', name='Caro-Kann: Zweispringer 2.Sc3', seite='b', gruppe='Caro-Kann (Schwarz)', vor='e4 c6 Nc3 d5 Nf3',
       lek='', praef='Bg4 dxe4 Nf6 e6 Nbd7', n=3),
  dict(id='carofant', name='Caro-Kann: Fantasy 3.f3', seite='b', gruppe='Caro-Kann (Schwarz)', vor='e4 c6 d4 d5 f3',
       lek='', praef='dxe4 e5 exd4 Nf6 Bd6', n=3),
  dict(id='alapin', name='Gegen Alapin (2.c3)', seite='b', gruppe='Sizilianisch: gegen Nebenvarianten (Schwarz)', vor='e4 c5 c3',
       lek='sizi-schwarz-alapin', praef='Nf6 d5 Nc6', n=5),
  dict(id='grandprix', name='Gegen den Grand-Prix-Angriff', seite='b', gruppe='Sizilianisch: gegen Nebenvarianten (Schwarz)', vor='e4 c5 Nc3 Nc6 f4',
       lek='sizi-schwarz-grandprix', praef='g6 Bg7 e6 Nge7 d5', n=5),
  dict(id='morra', name='Gegen das Morra-Gambit', seite='b', gruppe='Sizilianisch: gegen Nebenvarianten (Schwarz)', vor='e4 c5 d4 cxd4 c3',
       lek='siberian', praef='dxc3 Nc6 e6 Nf6 Qc7', n=5),
  dict(id='rossolimo', name='Gegen Rossolimo (3.Lb5)', seite='b', gruppe='Sizilianisch: gegen Nebenvarianten (Schwarz)', vor='e4 c5 Nf3 Nc6 Bb5',
       lek='', praef='g6 Bg7 Nf6 O-O d6', n=5),
  dict(id='kid', name='Königsindisch', seite='b', gruppe='Königsindisch (Schwarz)', vor='d4 Nf6 c4 g6 Nc3 Bg7 e4 d6',
       lek='kid-main kid-trap-e5', praef='O-O e5 Nbd7 c6', n=5),
]

DE = {'N': 'S', 'B': 'L', 'R': 'T', 'Q': 'D', 'K': 'K'}
def de(san):
    s = san.replace('O-O', '0-0').replace('0-0-O', '0-0-0')
    if s and s[0] in DE and s[0].isupper():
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
    """Stockfish über den Zwischenstand von tools/linien-pruef.py (Pfad per LINIEN_PRUEF): dieselben Suchen (Tiefe 26,
    bei knappem Abstand 30, MultiPV 3) und dieselben Zahlen, nach denen linien-wert.json die Züge einstuft. Eine fehlende
    Stellung rechnet ein eigener Motor wie das Prüfwerkzeug und trägt sie dort ein (vorher Sperre: kein Prüflauf daneben)."""
    def __init__(self, threads=P.MAXFAEDEN):
        self.threads = threads
        self.m = None
        self.z = P.lade_zwischen()
        self.neu = 0
        self.geaendert = set()   # Stellungen, deren Eintrag neu ist oder einen Zug dazubekam

    def motor(self):
        if self.m is None:
            P.sperre()
            self.z = P.lade_zwischen()   # Stand nach der Sperre; bis hierher wurde nichts geschrieben
            self.m = P.Motor(self.threads)
            if self.z.get('motor') and self.z['motor'] != self.m.name:
                sys.exit(f"Zwischenstand stammt von {self.z['motor']}, Motor ist {self.m.name}")
            self.z['motor'] = self.m.name
        return self.m

    def eintrag(self, b):
        k = fen4(b); e = self.z['p'].get(k)
        if e is None or 'p' not in e or len(e['r'][str(e['t'][-1])]) < min(P.MULTIPV, b.legal_moves.count()):
            e = self.z['p'][k] = P.pruefe_stellung(self.motor(), b.fen(), [])
            self.geaendert.add(k); self.gerechnet()
        return e

    def gerechnet(self):
        self.neu += 1
        if self.neu % 10 == 0:
            print("  SF", self.neu, time.strftime("%H:%M:%S"), flush=True)
            self.sichern()

    @staticmethod
    def liste(e):
        return e['r'][str(e['t'][-1])]

    def best(self, b):
        """cp des besten Zugs der Endtiefe; Maßstab für den Verlust wie in linien-wert.json"""
        return self.liste(self.eintrag(b))[0][1]

    def zug(self, b, san):
        """cp des Zugs san (Sicht des Ziehenden), außerhalb der besten drei mit eigener Suche gleicher Tiefe"""
        u = b.parse_san(san).uci()
        for frisch in (False, True):
            e = self.eintrag(b)
            for x, cp in self.liste(e):
                if x == u:
                    return cp
            if u in e['x']:
                return e['x'][u]
            if not frisch:
                self.motor()   # der erste Start lädt den Zwischenstand nach der Sperre neu: Eintrag neu holen
        e['x'][u] = self.m.suche(b.fen(), e['t'][-1], 1, [u])[0][0][1]
        self.geaendert.add(fen4(b)); self.gerechnet()
        return e['x'][u]

    def wahl(self, b, praef=()):
        """Stockfish-Zug: der stabil beste (vorn in jeder Iterationstiefe ab 22); sonst unter den Zügen höchstens
        GLEICH cp hinter dem besten der erste Systemzug (Reihenfolge praef); sonst der beste der Endtiefe.
        In linien-wert.json ist der gewählte Zug damit immer bester oder gleichwertig."""
        e = self.eintrag(b); end = self.liste(e)
        san = lambda u: b.san(chess.Move.from_uci(u))
        if all(x == end[0][0] for p in e['p'].values() for x in p.values()):
            return san(end[0][0])
        nah = {san(u) for u, cp in end if end[0][1] - cp <= P.GLEICH}
        return next((s for s in praef if s in nah), san(end[0][0]))

    def sichern(self):
        if self.neu:
            P.sichere(self.z)

    def ende(self):
        self.sichern()
        if self.m:
            self.m.send('quit')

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
        self.ersetzt = 0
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
        """(san, quelle, anteil, optionen) für den Hauptweg: Theorie = häufigster Großmeisterzug (elite.json), sonst häufigster Zug
        bei 1200-1499, sonst Stockfish. Anteil = Häufigkeit des Zugs bei 1200-1499 (für die Wahrscheinlichkeit der Linie)."""
        k = fen4(b)
        opt = self.optionen(b)
        e = self.E.get(k)
        if e and e[0] >= MIN_E:
            s = e[1][0][0]
            h = self.H.get(k)
            if h and h[0] >= MIN_H:
                a = next((x[1] for x in h[1] if x[0] == s), 0.01)
            else:
                a = e[1][0][1]
            return s, 'G', a, opt
        if opt:
            cps = [o[3] for o in opt if o[3] is not None]
            best = max(cps) if cps else None
            ok = [o for o in opt if best is None or o[3] is None or o[3] >= best - SCHWACH]
            s, a, q, _ = (ok or opt)[0]
            return s, q, a, opt
        return self.sf.wahl(b), 'S', 1.0, []

    # --- eigener Zug
    def eigen(self, b):
        k = fen4(b)
        best = self.sf.best(b)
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
        s = self.sf.wahl(b, self.praef)
        self.stat['eigene'] += 1; self.stat['sf'] += 1
        return s, 'S', 0

    def verlaengern(self, b, z, q, reach, opts, zwang=None, fest=(), bis=MAXPLY):
        """Linie bis Halbzug `bis` fortsetzen (b = Stellung nach z). reach[i] = Wahrscheinlichkeit, Halbzug i zu erreichen."""
        pos = set(); bb = chess.Board()
        for t in z:
            bb.push_san(t); pos.add(fen4(bb))
        self.grund = ''
        while len(z) < bis and not b.is_game_over():
            i = len(z)
            eigen = (i % 2 == 0) == (self.seite == 'w')
            if i in (zwang or {}):
                s = zwang[i]
                if eigen:
                    quelle = 'P' if i in fest else 'S'; opts.append(None); share = 1.0
                else:
                    opt = self.optionen(b); opts.append(opt)
                    m = next((o for o in opt if o[0] == s), None)
                    quelle = m[2] if m else 'G'; share = m[1] if m else 1.0
            elif eigen:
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
        n0 = len(self.vor)
        zw = {n0 + j: t for j, t in enumerate(self.s.get('haupt', '').split())}
        haupt = self.fortsetzen(z, q, reach, opts, None, None, '', None, zw)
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
                    if i == len(self.vor) and self.s.get('erste') and s not in self.s['erste']: continue
                    p = L['reach'][i] * a
                    cnt += 1
                    heapq.heappush(heap, (-p, cnt, L, i, s, qq, a, cp, opt))
        kandidaten(haupt, 0)
        def abzweigen(P, i, s, qq, a, cp, opt, wahr, zw=None):
            b = chess.Board()
            for t in P['z'][:i]: b.push_san(t)
            b.push_san(s)
            if fen4(b) in seen: return None
            cps = [o[3] for o in opt if o[3] is not None]
            sw = (max(cps) - cp) if cps and cp is not None and max(cps) - cp >= 100 else None
            z = P['z'][:i] + [s]; q = P['q'][:i] + [qq]
            reach = P['reach'][:i + 1] + [P['reach'][i] * a]
            opts = P['opts'][:i] + [opt]
            V = self.fortsetzen(z, q, reach, opts, P, i, abzweig_label(z, i), sw, zw)
            V['wahr'] = wahr
            # läuft die Variante später in eine schon bekannte Stellung (Zugumstellung), ist sie keine eigene Linie
            vb = chess.Board()
            for j, t in enumerate(V['z']):
                vb.push_san(t)
                if j > i and fen4(vb) in seen: return None
            linien.append(V); positionen(V); kandidaten(V, i + 1)
            return V
        # Pflichtvarianten (z. B. Maróczy im Beschleunigten Drachen): erste Abzweigung des Gegners nach dem Vorspann
        for r, pf in enumerate(self.s.get('pflicht', [])):
            n0 = len(self.vor); t = pf.split()
            # Elternlinie = die schon vorhandene Linie mit dem längsten gemeinsamen Anfang
            best = None
            for P in linien:
                j = 0
                while j < len(t) and n0 + j < len(P['z']) and P['z'][n0 + j] == t[j]: j += 1
                if best is None or j > best[0]: best = (j, P)
            j, P = best
            if j >= len(t): continue
            i = n0 + j
            if (i % 2 == 0) == (self.seite == 'w'):
                print('  Pflichtvariante beginnt mit eigenem Zug, übersprungen:', pf); continue
            opt = P['opts'][i] or []; m = t[j]
            e = next((o for o in opt if o[0] == m), None) or (m, 0.01, 'H', None)
            zw = {i + 1 + k: x for k, x in enumerate(t[j + 1:])}
            V = abzweigen(P, i, e[0], e[2], e[1], e[3], opt, P['reach'][i] * e[1], zw)
            if V: V['pf'] = r + 1
        while heap and len(linien) < n + 1:
            negp, _, P, i, s, qq, a, cp, opt = heapq.heappop(heap)
            abzweigen(P, i, s, qq, a, cp, opt, -negp)
        # Reihenfolge nach Wahrscheinlichkeit (Eltern stehen dabei immer vor ihren Kindern)
        linien[1:] = sorted(linien[1:], key=lambda V: (0, V['pf']) if V.get('pf') else (1, -V['wahr']))
        return linien

    def fortsetzen(self, z, q, reach, opts, von, ab, lab, sw, zwang=None):
        """Linie ab dem gemeinsamen Vorlauf z fortsetzen. Kippt die Bewertung für die eigene Seite am Ende unter ENDE_MIN,
        wird an der Stelle des größten Verlusts (nur Züge nach dem Vorlauf, nicht erzwungene) der beste Zug genommen und neu gebaut."""
        base = len(z); fest = set((zwang or {}).keys()); zw = dict(zwang or {}); eigen_seite = self.seite
        beste = None
        for versuch in range(MAXFIX + 1):
            z2, q2, r2, o2 = list(z), list(q), list(reach), list(opts)
            b = chess.Board()
            for t in z2: b.push_san(t)
            self.verlaengern(b, z2, q2, r2, o2, zw, fest)
            grund = self.grund
            # eigene Züge der Linie prüfen: Verlust gegen den besten Zug
            mv = 0; vb = chess.Board(); verl = []
            for i, t in enumerate(z2):
                if (i % 2 == 0) == (eigen_seite == 'w') and q2[i] != 'V':
                    l = max(0, self.sf.best(vb) - self.sf.zug(vb, t))
                    mv = max(mv, l)
                    if i >= base and i not in fest: verl.append((l, i, self.sf.wahl(vb, self.praef)))
                vb.push_san(t)
            end = endwert(self.sf, b)
            eig = end if eigen_seite == 'w' else -end
            erg = dict(z=z2, q=q2, reach=r2, opts=o2, ab=ab, von=von, lab=lab, sw=sw, b=b, v=mv, x=grund, eig=eig, ersetzt=versuch)
            if beste is None or eig > beste['eig']: beste = erg
            if eig >= ENDE_MIN[eigen_seite]: beste = erg; break
            # größten Verlust ersetzen (Zug, der noch nicht der beste ist und nicht schon ersetzt wurde)
            kand = [x for x in sorted(verl, reverse=True) if x[0] > 0 and x[1] not in zw and x[2] != z2[x[1]]]
            if not kand: break
            k0 = kand[0][1]
            for kk in [x for x in zw if x > k0 and x not in fest]: del zw[kk]
            zw[k0] = kand[0][2]
        self.grund = beste['x']
        self.ersetzt += beste['ersetzt']
        return beste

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

def endwert(sf, b):
    """Bewertung am Linienende, Weiß-Sicht (cp; Matt ±P.MATT wie in linien-wert.json)"""
    if b.is_checkmate():
        return -P.MATT if b.turn else P.MATT
    if b.is_game_over():
        return 0
    return sf.best(b) * (1 if b.turn else -1)

def bauen(ids, nvar, teil=False, threads=P.MAXFAEDEN):
    H, E, O, LEK, F = lade()
    sf = SF(threads)
    out = dict(v=1, tiefe=MAXPLY, sf=dict(tiefe=P.TIEFE, maxVerlust=MAXV, schwach=SCHWACH), systeme=[])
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
        linien[0]['n'] = 'Hauptlinie (Theorie)'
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
            e = endwert(sf, b)
            th = next((i for i, c in enumerate(L['q']) if c == 'S'), len(L['q']))
            p = L['reach'][min(16, len(L['reach']) - 1)]
            o = dict(id=L['id'], n=L['n'], eco=L['eco'], z=' '.join(L['z']), q=''.join(L['q']), th=th, v=L['v'], e=int(e), p=round(p, 4))
            if L['x'] and len(L['z']) < MAXPLY: o['x'] = L['x']
            if L.get('pf'): o['pf'] = 1
            o['ers'] = L['ersetzt']
            if L['von'] is not None:
                o.update(von=ids_[id(L['von'])], ab=L['ab'], lab=L['lab'])
                if L['sw']: o['sw'] = L['sw']
            L['o'] = o
        for L in linien:
            if L['von'] is not None:
                eo = L['von']['o']; eo.setdefault('az', []).append([L['ab'], L['z'][L['ab']], L['o']['id']])
        res = [L['o'] for L in linien]
        fragen_setzen(res, F)
        out['systeme'].append(dict(id=sd['id'], name=sd['name'], seite=sd['seite'], gruppe=sd['gruppe'], vor=sd['vor'], linien=res))
        allstat[sd['id']] = T.stat
        print(f"{sd['id']}: {len(res)} Linien, {time.time()-t0:.0f}s, SF neu {sf.neu}, Ersetzungen {T.ersetzt}, {T.stat}", flush=True)
        sf.sichern()
        if teil:
            json.dump(out['systeme'][-1], open(os.path.join(ROOT, '.cache', f"linien-teil-{sd['id']}.json"), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    sf.ende()
    if teil: return
    schreibe(out['sf'], out['systeme'])

def fragen_setzen(res, F):
    """Etappenfragen aus der Fragenliste, sonst von der Elternlinie geerbt, wenn der Marker im gemeinsamen Vorlauf liegt;
    Abzweigfrage <linie>@a an Varianten. res = Linien eines Systems (Elternlinien stehen vor ihren Varianten)."""
    by = {o['id']: o for o in res}
    for o in res:
        o.pop('f', None); o.pop('fa', None)
        n = len(o['z'].split()); P = by.get(o.get('von')); f = {}
        for zug in range(ETAPPE, MAXPLY // 2 + 1, ETAPPE):
            if n < 2 * zug: continue
            k = f"{o['id']}@{zug}"
            if k in F: f[str(zug)] = F[k]
            elif P is not None and 2 * zug <= o['ab'] and str(zug) in P.get('f', {}):
                f[str(zug)] = P['f'][str(zug)]
        if f: o['f'] = f
        ka = f"{o['id']}@a"
        if P is not None and ka in F:
            o['fa'] = dict(F[ka], z=(o['ab'] + 1) // 2 + 1)

def fragen():
    """Warum-Fragen aus tools/linien-fragen.json neu in linien.json eintragen (ohne Stockfish, Linien bleiben unverändert)."""
    p = os.path.join(ROOT, 'linien.json')
    d = json.load(open(p, encoding='utf-8'))
    F = json.load(open(os.path.join(ROOT, 'tools', 'linien-fragen.json'), encoding='utf-8'))
    for sy in d['systeme']: fragen_setzen(sy['linien'], F)
    schreibe(d['sf'], d['systeme'])

def schreibe(sf, systeme):
    p = os.path.join(ROOT, 'linien.json')
    with open(p, 'w', encoding='utf-8') as fh:
        fh.write('{"v":1,"tiefe":%d,"sf":%s,"systeme":[\n' % (MAXPLY, json.dumps(sf, separators=(',', ':'))))
        fh.write(',\n'.join(json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in systeme))
        fh.write('\n]}\n')
    print('geschrieben', p, os.path.getsize(p), 'Bytes')

def zusammen():
    sy = []
    for sd in SYSTEME:
        f = os.path.join(ROOT, '.cache', f"linien-teil-{sd['id']}.json")
        if os.path.exists(f): sy.append(json.load(open(f, encoding='utf-8')))
        else: print('fehlt noch:', sd['id'])
    fr = os.path.join(ROOT, 'tools', 'linien-fragen.json')
    F = json.load(open(fr, encoding='utf-8')) if os.path.exists(fr) else {}
    for s in sy: fragen_setzen(s['linien'], F)
    schreibe(dict(tiefe=P.TIEFE, maxVerlust=MAXV, schwach=SCHWACH), sy)

def zeige(lid):
    d = json.load(open(os.path.join(ROOT, 'linien.json'), encoding='utf-8'))
    for sy in d['systeme']:
        for l in sy['linien']:
            if l['id'] != lid: continue
            z = l['z'].split(); b = chess.Board(); out = []
            print(f"{l['id']} | {sy['name']} ({'Weiß' if sy['seite']=='w' else 'Schwarz'}) | {l['n']} | von {l.get('von','-')} ab Halbzug {l.get('ab','-')} ({l.get('lab','')}) | Ende e={l['e']} (Weiß-Sicht)")
            for i, t in enumerate(z):
                eigen = (i % 2 == 0) == (sy['seite'] == 'w')
                out.append(('' if i % 2 else f'{i//2+1}.') + de(t) + ('*' if eigen else '') + f"[{l['q'][i]}]")
                b.push_san(t)
            print(' '.join(out)); print('* = dein Zug; [V Vorspann, L Lektion, P Systemzug, G Großmeister, H häufigster Zug 1200-1499, S Stockfish]')
            for ply, san, vid in l.get('az', []): print('  Abzweig nach Halbzug', ply, de(san), '->', vid)
            return
    print('nicht gefunden', lid)


def bericht():
    d = json.load(open(os.path.join(ROOT, 'linien.json'), encoding='utf-8'))
    for s in d['systeme']:
        L = s['linien']
        print(f"{s['id']:12} {len(L):2} Linien, Tiefen {min(len(l['z'].split()) for l in L)}-{max(len(l['z'].split()) for l in L)}, "
              f"Theorie-Tiefe Hauptlinie {L[0]['th']}, Abdeckung (Summe p) {sum(l['p'] for l in L):.2f}, max Verlust {max(l['v'] for l in L)}, Ende Hauptlinie e={L[0]['e']}")
        for l in L:
            print('   ', l['id'], l['n'], '|', l.get('lab', ''), '| p=%.3f' % l['p'], 'th=%d' % l['th'], 'e=%d' % l['e'], 'f=%s' % ','.join(l.get('f', {})))

def bedarf(sid, datei=None):
    """Welche Warum-Fragen fehlen noch? Schlüssel <linie>@<zug> (Etappe 5/10/15/20) und <linie>@a (Abzweigpunkt), je nur einmal (Varianten erben aus dem Vorlauf)."""
    d = json.load(open(os.path.join(ROOT, 'linien.json'), encoding='utf-8'))
    fr = datei or os.path.join(ROOT, 'tools', 'linien-fragen.json')
    F = json.load(open(fr, encoding='utf-8')) if os.path.exists(fr) else {}
    for sy in d['systeme']:
        if sid and sy['id'] != sid: continue
        by = {l['id']: l for l in sy['linien']}
        def eigner(l, zug):
            while l.get('von') and 2 * zug <= l['ab']: l = by[l['von']]
            return l
        for l in sy['linien']:
            n = len(l['z'].split())
            for zug in range(ETAPPE, MAXPLY // 2 + 1, ETAPPE):
                if n < 2 * zug: continue
                o = eigner(l, zug)
                if o['id'] != l['id']: continue
                k = f"{l['id']}@{zug}"
                print(('ok    ' if k in F else 'FEHLT ') + k, '| Etappe: nach Zug', zug)
            if l.get('von'):
                k = f"{l['id']}@a"
                print(('ok    ' if k in F else 'FEHLT ') + k, '| Abzweig:', l['lab'], '(Elternlinie', l['von'] + ')')

# ---------------------------------------------------------------- gezielt ersetzen (BT.3)
PROTOKOLL = os.path.join(os.path.dirname(P.ZWISCHEN), 'linien-ersetzen.json')
TEIL = P.ZWISCHEN + '.teil-'

def mische(z, k, e):
    alt = z['p'].get(k)
    if alt and 'p' in alt and 'p' in e: e['x'] = {**alt.get('x', {}), **e.get('x', {})}
    z['p'][k] = e

def teile_mischen(z):
    """Nebendateien der Arbeitsprozesse in den Zwischenstand übernehmen (nur, wenn keiner mehr läuft)"""
    import glob
    ps = glob.glob(TEIL + '*[0-9]')
    for p in ps:
        try: neu = json.load(open(p))
        except ValueError: neu = {}
        for k, e in neu.items(): mische(z, k, e)
    if ps:
        P.sichere(z)
        for p in ps: os.remove(p)
        print(f'{len(ps)} Nebendateien übernommen', flush=True)

class SFTeil(SF):
    """Stockfish für einen Arbeitsprozess von `ersetzen`: Zwischenstand und Sperre hält der Elternprozess, jeder
    Arbeitsprozess hat einen eigenen Motor mit wenigen Fäden; neue Einträge gehen gesammelt an den Elternprozess."""
    def __init__(self, z, threads):
        self.threads = threads; self.m = None; self.z = z; self.neu = 0; self.geaendert = set(); self.alle = set()

    def motor(self):
        if self.m is None:
            self.m = P.Motor(self.threads)
        return self.m

    def gerechnet(self):
        """Neue Einträge laufend in eine Nebendatei je Prozess: endet ein Teil mitten in einer Linie, liest der nächste
        sie ein und rechnet die Linie aus dem Zwischenstand weiter, statt von vorn."""
        self.neu += 1; self.alle |= self.geaendert
        if self.neu % 3 == 0:
            p = f'{TEIL}{os.getpid()}'
            with open(p + '.tmp', 'w') as fh: json.dump({k: self.z['p'][k] for k in self.alle}, fh, separators=(',', ':'))
            os.replace(p + '.tmp', p)
        print(f'  [{os.getpid()}] SF {self.neu} {time.strftime("%H:%M:%S")}', flush=True)

    def sichern(self):
        pass

def erste_schwach(z, l, eig):
    """Halbzug des ersten eigenen Stockfish-Zugs, der laut Zwischenstand `schwächer` ist, sonst None"""
    b = chess.Board()
    for j, t in enumerate(l['z'].split()):
        mv = b.parse_san(t)
        if j % 2 == eig and l['q'][j] == 'S':
            r = P.fertig(z, b, mv)
            if r is None:
                sys.exit(f"{l['id']} Halbzug {j}: Stellung fehlt im Zwischenstand, erst linien-pruef.py rechnen")
            if r[6] == 's':
                return j
        b.push(mv)
    return None

_G = {}
def _ersetze(job):
    sid, lid, z, q, i = job
    sf = _G.get('sf')
    if sf is None:
        sf = _G['sf'] = SFTeil(_G['z'], _G['faeden'])
    sf.geaendert = set(); n0 = sf.neu
    T = Baum(next(x for x in SYSTEME if x['id'] == sid), _G['H'], _G['E'], _G['O'], _G['LEK'], sf)
    b = chess.Board()
    for t in z[:i]: b.push_san(t)
    neu = sf.wahl(b, T.praef)
    r = T.fortsetzen(z[:i] + [neu], list(q[:i]) + ['S'], [1.0] * (i + 2), [None] * (i + 1), None, None, '', None)
    e = endwert(sf, r['b'])
    # Verlust nur der eigenen Züge ab der Ersetzung (aus dem Zwischenstand, schon gerechnet); der unveränderte Vorlauf
    # behält seinen alten Wert, seine genauen Verluste stehen in linien-wert.json
    vb = chess.Board(); v = 0
    for j, t in enumerate(r['z']):
        if j >= i and (j % 2 == 0) == (T.seite == 'w'): v = max(v, sf.best(vb) - sf.zug(vb, t))
        vb.push_san(t)
    return dict(sid=sid, lid=lid, i=i, z=r['z'], q=''.join(r['q']), v=v, x=r['x'], e=int(e), ers=r['ersetzt'],
                neu={k: sf.z['p'][k] for k in sf.geaendert}, n=sf.neu - n0)

def ersetzen(minuten=24, motoren=8, faeden=2, runden=3):
    """In jeder Linie den ersten eigenen Stockfish-Zug, der `schwächer` ist, durch SF.wahl ersetzen und die Linie nur ab
    dort neu fortsetzen (fortsetzen wie beim Bauen). IDs, Namen, Abzweigpunkte und Wahrscheinlichkeit bleiben. Etappenfragen
    zu Zügen ab der Änderung fallen weg (aus tools/linien-fragen.json entfernt, im Protokoll gemeldet). v = größerer Wert aus
    altem v (unveränderter Vorlauf) und dem Verlust der neuen eigenen Züge. Fortsetzbar: jede
    fertige Linie landet sofort in linien.json und im Zwischenstand; nach `minuten` endet der Teil."""
    t0 = time.time()
    H, E, O, LEK, F = lade()
    pl = os.path.join(ROOT, 'linien.json'); pf = os.path.join(ROOT, 'tools', 'linien-fragen.json')
    d = json.load(open(pl, encoding='utf-8'))
    P.sperre(); z = P.lade_zwischen(); teile_mischen(z)
    prot = json.load(open(PROTOKOLL)) if os.path.exists(PROTOKOLL) else []
    _G.update(H=H, E=E, O=O, LEK=LEK, z=z, faeden=faeden)
    by = {l['id']: (s, l) for s in d['systeme'] for l in s['linien']}

    def sichern():
        for s in d['systeme']: fragen_setzen(s['linien'], F)
        schreibe(d['sf'], d['systeme'])
        with open(pf, 'w', encoding='utf-8') as fh: fh.write(json.dumps(F, ensure_ascii=False, indent=1) + '\n')
        json.dump(prot, open(PROTOKOLL, 'w'), ensure_ascii=False, indent=1)
        P.sichere(z)

    from multiprocessing import Pool, TimeoutError as Zeit
    for runde in range(runden + 1):
        jobs = []
        for s in d['systeme']:
            eig = 0 if s['seite'] == 'w' else 1
            for l in s['linien']:
                i = erste_schwach(z, l, eig)
                if i is not None:
                    if any(c['von'] == l['id'] and c['ab'] > i for c in s['linien'] if c.get('von')):
                        sys.exit(f"{l['id']}: Variante zweigt hinter Halbzug {i} ab, gezieltes Ersetzen nicht möglich")
                    jobs.append((s['id'], l['id'], l['z'].split(), l['q'], i))
        print(f'Runde {runde + 1}: {len(jobs)} Linien mit schwächerem eigenem Stockfish-Zug', flush=True)
        if not jobs: break
        if runde == runden:
            sys.exit(f'nach {runden} Runden noch schwächere eigene Stockfish-Züge')
        pool = Pool(min(motoren, len(jobs)))
        it = pool.imap_unordered(_ersetze, jobs, chunksize=1); fertig = 0
        try:
            for _ in jobs:
                rest = minuten * 60 - (time.time() - t0)
                r = it.next(timeout=max(1, rest))
                for k, e in r['neu'].items(): mische(z, k, e)
                s, l = by[r['lid']]
                alt = l['z'].split(); neu = r['z']; eig = 0 if s['seite'] == 'w' else 1
                weg = []
                for zug in range(ETAPPE, MAXPLY // 2 + 1, ETAPPE):
                    j = 2 * zug - 2 + eig   # Halbzug des eigenen Zugs, nach dem die Etappenfrage fragt
                    k = f"{l['id']}@{zug}"
                    if k in F and alt[:j + 1] != neu[:j + 1]:
                        weg.append(dict(k=k, q=F.pop(k)['q']))
                prot.append(dict(id=l['id'], i=r['i'], alt=alt[r['i']], neu=neu[r['i']], v_alt=l['v'], zuege=sum(1 for a, b in zip(alt, neu) if a != b) + abs(len(alt) - len(neu)),
                                 vorher=' '.join(alt), fragen=weg, zeit=time.strftime('%Y-%m-%d %H:%M')))
                l['z'] = ' '.join(neu); l['q'] = r['q']; l['v'] = max(l['v'], r['v']); l['e'] = r['e']
                l['th'] = next((j for j, c in enumerate(r['q']) if c == 'S'), len(r['q']))
                l['ers'] = l.get('ers', 0) + r['ers']
                if r['x'] and len(neu) < MAXPLY: l['x'] = r['x']
                else: l.pop('x', None)
                fertig += 1
                print(f"  {l['id']}: Halbzug {r['i']} {alt[r['i']]} -> {neu[r['i']]}, {r['n']} Suchen, Fragen weg {len(weg)}, "
                      f"{time.strftime('%H:%M:%S')}", flush=True)
                sichern()
        except Zeit:
            pool.terminate(); pool.join(); teile_mischen(z)
            print(f'Zeit um: {fertig} von {len(jobs)} Linien fertig, Rest im nächsten Teil (setzt fort)', flush=True)
            return False
        pool.close(); pool.join(); teile_mischen(z)
    print('fertig: kein eigener Stockfish-Zug mehr schwächer', flush=True)
    return True

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] == 'bericht':
        bericht()
    elif a[0] == 'bauen':
        nvar = 10; ids = []; teil = False; threads = P.MAXFAEDEN
        i = 1
        while i < len(a):
            if a[i] == '--varianten': nvar = int(a[i + 1]); i += 2
            elif a[i] == '--threads': threads = int(a[i + 1]); i += 2
            elif a[i] == '--teil': teil = True; i += 1
            else: ids.append(a[i]); i += 1
        bauen(ids, nvar, teil, threads)
    elif a[0] == 'ersetzen':
        opt = lambda n, std: int(a[a.index(n) + 1]) if n in a else std
        sys.exit(0 if ersetzen(opt('--minuten', 24), opt('--motoren', 8), opt('--faeden', 2)) else 3)
    elif a[0] == 'fragen':
        fragen()
    elif a[0] == 'zusammen':
        zusammen()
    elif a[0] == 'zeige':
        zeige(a[1])
    elif a[0] == 'bedarf':
        bedarf(a[1] if len(a) > 1 else None, a[2] if len(a) > 2 else None)
    else:
        print(__doc__)
