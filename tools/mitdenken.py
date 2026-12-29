#!/usr/bin/env python3
"""Laut mitdenken: Auswertung auf dem PC (TASKS.md, Abschnitt MP; Schnittstelle im Abschnitt davor; PLAN Abschnitt 25).

Die App nimmt während der Partie auf und gibt ein verschlüsseltes Paket `mitdenken-<JJJJMMTT-HHMM>.scm` (SCME1) an den PC.
Hier wird es entschlüsselt, abgeschrieben, Zügen zugeordnet und eingeordnet; das Ergebnis geht als Feld `denken` ins Profil.

Aufruf (WSL2, aus dem Repo-Wurzelordner):
  uv run --no-project --with cryptography python tools/mitdenken.py schluessel [--pub mitdenken.pub]
  uv run --no-project --with cryptography python tools/mitdenken.py holen [--ordner PFAD]
  uv run --no-project --with chess python tools/mitdenken.py abschrift [--paket NAME] [--neu]
  uv run --no-project --with chess python tools/mitdenken.py zuordnen [--paket NAME] [--neu] [--tiefe 14]
  uv run --no-project --with chess python tools/mitdenken.py pruefen [ANTWORT.json …] [--paket NAME] [--neu]
  uv run --no-project --with cryptography --with chess python tools/mitdenken.py alles [--ordner PFAD] [--tiefe 14]

Stufen
  schluessel  Schlüsselpaar P-256 anlegen. Privat (PKCS#8, PEM) nach <Ordner>/mitdenken.key, nur für den Nutzer lesbar;
              öffentlich (Base64 der 65 Byte, unkomprimierter Punkt) nach mitdenken.pub im Repo-Wurzelordner – den liest die
              App. Ein vorhandener privater Schlüssel wird nie überschrieben und nie ausgegeben; fehlt nur die .pub, wird sie
              aus ihm neu abgeleitet, widerspricht sie ihm, bricht der Aufruf ab.
  holen       Jede neue *.scm aus dem Ordner in <Ordner>/mitdenken.json ({"ordner": …}) entschlüsseln (SCME1, ohne AAD),
              als SCM1 prüfen und in der privaten Ablage (Unterordner denken im meine.py-Ordner, MEINE_DIR beachtet) je Paket
              als kopf.json und ton.<endung> ablegen. Bekanntes (SHA-256 der Quelldatei in bekannt.json) wird übersprungen,
              Beschädigtes mit Dateinamen gemeldet (Rückgabe 1), die übrigen trotzdem abgelegt. Quelldateien werden nur
              gelesen. Ausgegeben werden nur Dateinamen, nie Ordnerpfade.
  abschrift   Jedes abgelegte Paket ohne abschrift.json lokal abschreiben: faster-whisper large-v3 (Deutsch, Zeit je Wort) im
              ASR-Venv (~/parakeet_uv, änderbar mit MITDENKEN_ASR_PY), GPU nur über `kai gpu run`; Coach- und Lückenzeiten
              werden vorher stummgeschaltet und danach verworfen, ebenso Wörter ohne Sprache (Silero-VAD), Floskeln und
              Schleifen. Züge werden nur richtiggestellt, wenn sie in der Stellung genau einen legalen Zug benennen
              („Springer eff drei“ → Sf3); der Wortlaut bleibt daneben erhalten. Ergebnis: roh.json und abschrift.json im Paket.
  zuordnen    Jeden Satz dem eigenen Zug zuordnen, vor dem er fiel; je eigenem Zug Stellung, gespielter Zug, Bedenkzeit (ohne
              Lücken) und Stockfish (~/sf19 oder SF=…, ein Thread, feste Tiefe): drei beste Züge, Verlust, Drohung des
              Gegners (Nullzug). Ergebnis: zuordnung.json (für die Prüfung) und arbeitsblatt.md (für die Einordnung) im Paket.
  pruefen     Die Antwort von Claude zum Arbeitsblatt gegen zuordnung.json prüfen (Zitate wörtlich, Züge möglich, Engine-
              Aussagen stimmig); angenommen → angenommen.json, sonst Gründe in pruefung.json. Alles Angenommene wird zu
              denken.json in der Ablage zusammengefasst und über meine.py als Feld `denken` ins Profil gelegt.
  alles       holen, abschrift und zuordnen nacheinander, bis zum Arbeitsblatt, mit der Dauer je Stufe. Fehlt Ordner oder
              Schlüssel (holen gibt 2), endet der Aufruf; sonst laufen alle Stufen für das, was geht. pruefen bleibt ein
              eigener Schritt, weil die Antwort erst von Claude kommt.

Private Daten liegen nur in <Ordner> = ~/.kai/schachcoach (änderbar mit MITDENKEN_DIR, z. B. für Tests) und unter
.cache/meine/denken/. Ton, Abschrift, Befunde, Schlüssel und Ordnerpfade nie ins Repository.
"""
import os, sys, re, json, glob, math, base64, hashlib, argparse, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRIV_DIR = os.environ.get('MITDENKEN_DIR') or os.path.join(os.path.expanduser('~'), '.kai', 'schachcoach')
KEY = os.path.join(PRIV_DIR, 'mitdenken.key')
PUB = os.path.join(ROOT, 'mitdenken.pub')
KONFIG = os.path.join(PRIV_DIR, 'mitdenken.json')
ABLAGE = os.path.join(os.environ.get('MEINE_DIR') or os.path.join(ROOT, '.cache', 'meine'), 'denken')
INFO = b'schachcoach-mitdenken-1'
ENDUNG = {'webm': 'webm', 'ogg': 'ogg', 'mp4': 'm4a', 'aac': 'aac', 'mpeg': 'mp3', 'wav': 'wav', 'x-wav': 'wav',
          'wave': 'wav'}  # Untertyp von audio/…


def ec():
    try:
        from cryptography.hazmat.primitives.asymmetric import ec as m
        from cryptography.hazmat.primitives import serialization as s
    except ImportError:
        sys.exit('cryptography fehlt: uv run --no-project --with cryptography python tools/mitdenken.py …')
    return m, s


def pub_raw(priv):
    _, s = ec()
    return priv.public_key().public_bytes(s.Encoding.X962, s.PublicFormat.UncompressedPoint)


def pub_text(priv):
    return base64.b64encode(pub_raw(priv)).decode('ascii') + '\n'


def lade_key(pfad=None):
    """Privaten Schlüssel laden (für holen). Bricht ab, wenn andere ihn lesen dürfen."""
    pfad = pfad or KEY
    _, s = ec()
    if os.stat(pfad).st_mode & 0o077:
        sys.exit('Privater Schlüssel ist für andere lesbar – erst „chmod 600“ setzen.')
    with open(pfad, 'rb') as f:
        return s.load_pem_private_key(f.read(), password=None)


def schreibe_pub(pfad, text):
    tmp = pfad + '.neu'
    with open(tmp, 'w', encoding='ascii') as f:
        f.write(text)
    os.replace(tmp, pfad)


def cmd_schluessel(a):
    m, s = ec()
    pub = a.pub
    if os.path.exists(KEY):
        text = pub_text(lade_key())
        if not os.path.exists(pub):
            schreibe_pub(pub, text)
            print(f'Privater Schlüssel war schon da (nicht verändert); öffentlicher neu abgeleitet: {os.path.basename(pub)}')
            return 0
        with open(pub, encoding='ascii') as f:
            if f.read().strip() == text.strip():
                print('Schlüsselpaar schon vorhanden, nichts geändert.')
                return 0
        print(f'{os.path.basename(pub)} passt nicht zum vorhandenen privaten Schlüssel. Nichts geändert; '
              'falsche .pub von Hand entfernen, dann neu aufrufen.', file=sys.stderr)
        return 1
    os.makedirs(PRIV_DIR, mode=0o700, exist_ok=True)
    priv = m.generate_private_key(m.SECP256R1())
    pem = priv.private_bytes(s.Encoding.PEM, s.PrivateFormat.PKCS8, s.NoEncryption())
    # O_EXCL: nie überschreiben, auch nicht, wenn zwischen Prüfung und Schreiben eine Datei entstanden ist.
    fd = os.open(KEY, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, 'wb') as f:
        f.write(pem)
    os.chmod(KEY, 0o600)
    if os.stat(KEY).st_mode & 0o077:
        print('Warnung: Das Dateisystem hält „nur für den Nutzer lesbar“ nicht ein (z. B. /mnt/c). '
              'Ordner mit MITDENKEN_DIR auf das Linux-Dateisystem legen.', file=sys.stderr)
    schreibe_pub(pub, pub_text(priv))
    print(f'Schlüsselpaar angelegt: privat nur für dich lesbar, öffentlich {os.path.basename(pub)} (65 Byte, Base64).')
    return 0


class Kaputt(Exception):
    pass


def entschluessele(priv, daten):
    """SCME1 → Klartext. 5 Byte Kennung, 65 Byte flüchtiger Punkt, 12 Byte IV, AES-256-GCM (Tag am Ende, ohne AAD)."""
    from cryptography.hazmat.primitives.asymmetric import ec as m
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.kdf.hkdf import HKDF
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.exceptions import InvalidTag
    if len(daten) < 5 + 65 + 12 + 16 or daten[:5] != b'SCME1':
        raise Kaputt('keine SCME1-Datei oder zu kurz')
    try:
        eph = m.EllipticCurvePublicKey.from_encoded_point(m.SECP256R1(), daten[5:70])
    except ValueError:
        raise Kaputt('flüchtiger Schlüssel ungültig')
    geheim = priv.exchange(m.ECDH(), eph)
    key = HKDF(algorithm=hashes.SHA256(), length=32, salt=b'', info=INFO).derive(geheim)
    try:
        return AESGCM(key).decrypt(daten[70:82], daten[82:], None)
    except InvalidTag:
        raise Kaputt('Entschlüsselung fehlgeschlagen (falscher Schlüssel oder beschädigt)')


def _ganz(x):
    return isinstance(x, int) and not isinstance(x, bool) and x >= 0


def _ms(x):
    # Zeiten dürfen Bruchteile haben (performance.now, AudioContext); NaN/Infinity lässt json.loads durch
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x) and x >= 0


def _paare(x):
    return isinstance(x, list) and all(isinstance(p, list) and len(p) == 2 and all(_ms(v) for v in p) and p[0] <= p[1]
                                       for p in x)


def pruefe_scm1(klar):
    """SCM1 → (kopf, ton). Wirft Kaputt mit Grund."""
    if len(klar) < 8 or klar[:4] != b'SCM1':
        raise Kaputt('Klartext ist kein SCM1')
    n = int.from_bytes(klar[4:8], 'little')
    if 8 + n > len(klar):
        raise Kaputt('Kopflänge passt nicht')
    try:
        kopf = json.loads(klar[8:8 + n].decode('utf-8'))
    except (UnicodeDecodeError, ValueError):
        raise Kaputt('Kopf ist kein JSON')
    ton = klar[8 + n:]
    if not isinstance(kopf, dict) or kopf.get('v') != 1:
        raise Kaputt('Kopf: v ist nicht 1')
    fehler = []
    if not isinstance(kopf.get('id'), str) or not kopf['id']:
        fehler.append('id')
    if kopf.get('art') not in ('spiel', 'coach', 'sparring'):
        fehler.append('art')
    try:
        if not isinstance(kopf.get('beginn'), str):
            raise ValueError
        datetime.datetime.fromisoformat(kopf['beginn'].replace('Z', '+00:00'))
    except ValueError:
        fehler.append('beginn')
    if kopf.get('seite') not in ('w', 'b'):
        fehler.append('seite')
    for f in ('fen', 'mime'):
        if not isinstance(kopf.get(f), str) or not kopf[f]:
            fehler.append(f)
    if not _ms(kopf.get('dauer')):
        fehler.append('dauer')
    z = kopf.get('zuege')
    if not (isinstance(z, list) and all(isinstance(e, dict) and _ganz(e.get('ply')) and _ms(e.get('t'))
                                        and isinstance(e.get('san'), str) and isinstance(e.get('vor'), str) for e in z)):
        fehler.append('zuege')
    for f in ('coach', 'luecken'):
        if not _paare(kopf.get(f)):
            fehler.append(f)
    if 'ergebnis' in kopf and not isinstance(kopf['ergebnis'], str):
        fehler.append('ergebnis')
    if fehler:
        raise Kaputt('Kopf: ' + ', '.join(fehler) + ' fehlt oder falsch')
    if not ton:
        raise Kaputt('kein Ton')
    return kopf, ton


def endung(mime):
    haupt, _, unter = mime.split(';')[0].strip().lower().partition('/')
    return ENDUNG.get(unter, 'bin') if haupt == 'audio' else 'bin'


def _schreibe(pfad, daten):
    tmp = pfad + '.neu'
    with open(tmp, 'wb') as f:
        f.write(daten)
    os.replace(tmp, pfad)


def lade_bekannt():
    try:
        with open(os.path.join(ABLAGE, 'bekannt.json'), encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


def cmd_holen(a):
    ordner = a.ordner
    if not ordner:
        try:
            with open(KONFIG, encoding='utf-8') as f:
                ordner = json.load(f).get('ordner')
        except (FileNotFoundError, ValueError, AttributeError):
            ordner = None
        if not ordner or not isinstance(ordner, str):
            print('Kein Eingangsordner: mitdenken.json im privaten Ordner mit {"ordner": "…"} anlegen.', file=sys.stderr)
            return 2
    ordner = os.path.expanduser(ordner)
    if not os.path.isdir(ordner):
        print('Den Eingangsordner gibt es nicht.', file=sys.stderr)
        return 2
    if not os.path.exists(KEY):
        print('Kein privater Schlüssel – erst „mitdenken.py schluessel“.', file=sys.stderr)
        return 2
    priv = lade_key()
    os.makedirs(ABLAGE, mode=0o700, exist_ok=True)
    bekannt = lade_bekannt()
    neu = alt = 0
    kaputt = []
    for quelle in sorted(glob.glob(os.path.join(glob.escape(ordner), '*.scm'))):
        name = os.path.basename(quelle)
        with open(quelle, 'rb') as f:
            daten = f.read()
        h = hashlib.sha256(daten).hexdigest()
        if h in bekannt:
            alt += 1
            continue
        try:
            kopf, ton = pruefe_scm1(entschluessele(priv, daten))
        except Kaputt as e:
            kaputt.append(name)
            print(f'beschädigt: {name} – {e}', file=sys.stderr)
            continue
        # Ordnername nur aus dem Dateinamen (bereinigt) und dem Hash, nie aus dem entschlüsselten Kopf.
        stamm = re.sub(r'[^A-Za-z0-9_-]', '_', os.path.splitext(name)[0])[:60] or 'paket'
        ziel = f'{stamm}-{h[:8]}'
        pfad = os.path.join(ABLAGE, ziel)
        os.makedirs(pfad, mode=0o700, exist_ok=True)
        _schreibe(os.path.join(pfad, 'ton.' + endung(kopf['mime'])), ton)
        _schreibe(os.path.join(pfad, 'kopf.json'), json.dumps(kopf, ensure_ascii=False, indent=1).encode('utf-8'))
        # erst nach beiden Dateien als bekannt eintragen: ein Abbruch dazwischen markiert nichts
        bekannt[h] = {'quelle': name, 'paket': ziel}
        _schreibe(os.path.join(ABLAGE, 'bekannt.json'),
                  json.dumps(bekannt, ensure_ascii=False, indent=1, sort_keys=True).encode('utf-8'))
        neu += 1
        print(f'abgelegt: {name} → {ziel} ({kopf["art"]}, {len(kopf["zuege"])} Züge, {int(kopf["dauer"] // 1000)} s Ton)')
    print(f'holen: {neu} neu, {alt} schon bekannt, {len(kaputt)} beschädigt.')
    return 1 if kaputt else 0


# ---------------------------------------------------------------- MP.3 abschrift: Nachbearbeitung (stdlib + python-chess)

LINIE = {'a': 'a', 'ah': 'a', 'b': 'b', 'be': 'b', 'bee': 'b', 'beh': 'b', 'c': 'c', 'ce': 'c', 'cé': 'c', 'zeh': 'c',
         'ze': 'c', 'd': 'd', 'de': 'd', 'dee': 'd', 'deh': 'd', 'e': 'e', 'eh': 'e', 'f': 'f', 'eff': 'f', 'ef': 'f',
         'g': 'g', 'ge': 'g', 'geh': 'g', 'h': 'h', 'ha': 'h', 'hah': 'h'}
REIHE = {'eins': 1, 'zwei': 2, 'zwo': 2, 'drei': 3, 'vier': 4, 'fünf': 5, 'fuenf': 5, 'sechs': 6, 'sieben': 7, 'acht': 8,
         **{str(i): i for i in range(1, 9)}}
FIGUR = {'könig': 'K', 'koenig': 'K', 'dame': 'Q', 'turm': 'R', 'läufer': 'B', 'laeufer': 'B', 'springer': 'N',
         'pferd': 'N', 'bauer': 'P'}
SCHLAG = {'schlägt', 'nimmt', 'schlage', 'nehme', 'schlagen', 'nehmen', 'x'}
DEUTSCH = str.maketrans('NBRQ', 'SLTD')  # SAN-Figuren → deutsch; die Linie b ist klein und bleibt
ENGLISCH = str.maketrans('SLTD', 'NBRQ')
VERB = {'kommt', 'geht', 'zieht', 'springt', 'läuft', 'ziehe', 'gehe', 'kann', 'könnte', 'soll', 'sollte', 'muss', 'will'}
ROCHADE = re.compile(r'^roch|^ro\w*cha\w*de$')  # auch „Rorschade“ (faster-whisper)
SAN_WORT = re.compile(r'^([KDTLSNBRQ])?([a-h])?([1-8])?([x:])?([a-h][1-8])(?:=?([DTLSQRBN]))?[+#]?$')
FLOSKEL = re.compile(r'untertitel|zuschauen|zuhören|abonnier|bis zum nächsten mal|amara\.org|copyright|\bzdf\b|\bswr\b|'
                     r'\bard\b|vielen dank\.?$', re.I)
RAND_COACH = 200  # ms um Coach- und Lückenzeiten
SATZ_PAUSE = 1500  # ms Pause trennt Sätze


def _rein(w):
    return w.strip(' .,;:!?"„“”‚‘’()[]…«»-').lower()  # auch „E -vier“ (primeline)


def stellung_bei(kopf, ms):
    """FEN der Stellung auf dem Brett zur Zeit ms: vor dem ersten Zug mit t > ms; nach dem letzten Zug dessen Folge."""
    import chess
    zuege = sorted(kopf.get('zuege') or [], key=lambda z: z['t'])
    for z in zuege:
        if z['t'] > ms:
            return z['vor']
    if not zuege:
        return kopf['fen']
    b = chess.Board(zuege[-1]['vor'])
    try:
        b.push_san(zuege[-1]['san'])
    except ValueError:
        return zuege[-1]['vor']
    return b.fen()


def _feld(t, i):
    """Feld ab Token i → (feld, verbraucht) oder None. 'e5', 'F3', 'eff drei', 'e 5'."""
    if i < len(t) and re.fullmatch(r'[a-h][1-8]', t[i]):
        return t[i], 1
    if i + 1 < len(t) and t[i] in LINIE and t[i + 1] in REIHE:
        return LINIE[t[i]] + str(REIHE[t[i + 1]]), 2
    return None


def _linie_allein(t, i):
    return i < len(t) and t[i] in LINIE and _feld(t, i) is None


def _passende(board, figur, ziel, von_linie=None, von_feld=None, schlag=None, umw=None):
    import chess
    zf = chess.parse_square(ziel)
    treffer = []
    for m in board.legal_moves:
        p = board.piece_at(m.from_square)
        if m.to_square != zf or chess.piece_symbol(p.piece_type).upper() != figur:
            continue
        if von_linie and chess.square_file(m.from_square) != 'abcdefgh'.index(von_linie):
            continue
        if von_feld and m.from_square != chess.parse_square(von_feld):
            continue
        if schlag is not None and board.is_capture(m) != schlag:
            continue
        if umw and (m.promotion is None or chess.piece_symbol(m.promotion).upper() != umw):
            continue
        treffer.append(m)
    return treffer


def _versuch(t, i, board):
    """Zugbeschreibung ab Token i → (move oder None, verbraucht) oder None; move nur, wenn genau ein legaler Zug passt."""
    import chess
    w = t[i]
    # Rochade: [kurze|lange|große] Rochade
    if ROCHADE.match(w) or (w.rstrip('enr') in ('kurz', 'lang', 'groß', 'gross') and i + 1 < len(t)
                            and ROCHADE.match(t[i + 1])):
        lang = w.startswith(('lang', 'groß', 'gross'))
        art = None if ROCHADE.match(w) else ('O-O-O' if lang else 'O-O')
        n = 1 if ROCHADE.match(w) else 2
        kand = [m for m in board.legal_moves if board.is_castling(m)
                and (art is None or (board.is_queenside_castling(m) == (art == 'O-O-O')))]
        return (kand[0] if len(kand) == 1 else None), n
    # Kurzschrift in einem Wort: Sf3, Lxe5, Nf3, dxe5, exd5
    m = SAN_WORT.match(t.roh[i])
    if m and (m.group(1) or m.group(4)):
        ok = _passende(board, (m.group(1) or 'P').translate(ENGLISCH), m.group(5), von_linie=m.group(2),
                       schlag=True if m.group(4) else None, umw=(m.group(6) or '').translate(ENGLISCH) or None)
        return (ok[0] if len(ok) == 1 else None), 1
    j = i
    fig = FIGUR.get(w)
    if fig:
        j += 1
        while j < len(t) and j - i <= 2 and t[j] in VERB:  # „Läufer kommt nach f4“
            j += 1
    else:
        fig = 'P'
    von_linie = von_feld = None
    schlag = None
    # Ausgang: Feld oder Linie vor einem Schlag-/Zielwort („e4 nimmt d5“, „d nimmt e5“, „Springer b d2“)
    f = _feld(t, j)
    if f and j + f[1] < len(t) and (t[j + f[1]] in SCHLAG or _feld(t, j + f[1])):
        von_feld, j = f[0], j + f[1]
    elif _linie_allein(t, j) and j + 1 < len(t) and (t[j + 1] in SCHLAG or _feld(t, j + 1)):
        von_linie, j = LINIE[t[j]], j + 1
    if j < len(t) and t[j] in SCHLAG:
        schlag, j = True, j + 1
        if j < len(t) and t[j] == 'auf':
            j += 1
    elif j > i and j < len(t) and t[j] == 'nach':  # „Läufer nach f4“, „Bauer nach e4“
        j += 1
    elif j > i and j < len(t) and t[j] == 'auf':  # „Läufer auf c4“ beschreibt nur: Wortlaut, auch kein Bauernzug c4
        f = _feld(t, j + 1)
        return None, j + 1 - i + (f[1] if f else 0)
    f = _feld(t, j)
    if not f:
        return None
    ziel, j = f[0], j + f[1]
    if fig == 'P' and schlag is None and von_linie is None and von_feld is None:
        schlag = False  # bloßes Feld: nur ein Bauernzug ohne Schlag
        if j - i == f[1] and any(FIGUR.get(x, 'P') != 'P' for x in t[max(0, i - 3):i]):
            return None, j - i  # kurz nach einer Figur gemeint, nicht der Bauer („Springer greift dann e4 an“)
    umw = None
    if fig == 'P' and ziel[1] in '18' and j < len(t) and FIGUR.get(t[j]) in ('Q', 'R', 'B', 'N'):
        umw, j = FIGUR[t[j]], j + 1
    ok = _passende(board, fig, ziel, von_linie, von_feld, schlag, umw)
    # auch ohne Treffer die ganze Wortfolge überspringen: sonst würde aus „Dame d drei“ der Bauernzug d3
    return (ok[0] if len(ok) == 1 else None), j - i


class _Token(list):
    pass


def finde_zuege(woerter, fen):
    """Wörter [{w, von, bis}] einer Stelle → [(i, n, move)] für jede Wortfolge, die genau einen legalen Zug benennt."""
    import chess
    board = chess.Board(fen)
    t = _Token(_rein(x['w']) for x in woerter)
    t.roh = [x['w'].strip(' .,;:!?"„“”()…') for x in woerter]
    aus, i = [], 0
    while i < len(t):
        r = _versuch(t, i, board) if t[i] else None
        if r:
            if r[0]:
                aus.append((i, r[1], r[0]))
            i += r[1]
        else:
            i += 1
    return aus


def deutsch_san(board, move):
    return board.san(move).translate(DEUTSCH)


def _in(ms, paare, rand=0):
    return any(a - rand <= ms <= b + rand for a, b in paare)


def _ueberlapp(von, bis, sprache):
    return sum(max(0, min(bis, b) - max(von, a)) for a, b in sprache)


def nachbearbeite(woerter, kopf, sprache=None, modell=None):
    """Rohe Wörter [{w, von, bis, p?}] (ms ab Tonbeginn) → Abschrift.

    Coach- und Lückenzeiten fallen weg (Wortmitte, ±RAND_COACH), ebenso Wörter ohne Sprache laut VAD (sprache = [[von,bis]],
    None = unbekannt), Sätze mit Floskeln, die Whisper in Stille erfindet, und Schleifen. Züge werden nur richtiggestellt,
    wenn die Wortfolge in der Stellung zu dem Zeitpunkt (Seite am Zug) genau einen legalen Zug benennt.
    """
    import chess
    weg = {'coach': 0, 'luecken': 0, 'stille': 0, 'floskel': 0, 'schleife': 0}
    gut = []
    for x in woerter:
        w = str(x.get('w', '')).strip()
        if not w:
            continue
        von, bis = float(x['von']), float(x['bis'])
        mitte = (von + bis) / 2
        if _in(mitte, kopf.get('coach') or [], RAND_COACH):
            weg['coach'] += 1
        elif _in(mitte, kopf.get('luecken') or [], RAND_COACH):
            weg['luecken'] += 1
        elif sprache is not None and _ueberlapp(von, bis, sprache) < 0.25 * max(bis - von, 1):
            weg['stille'] += 1
        else:
            gut.append({'w': w, 'von': round(von), 'bis': round(bis), **({'p': round(x['p'], 3)} if 'p' in x else {})})
    # Sätze: Satzzeichen oder lange Pause
    saetze, cur = [], []
    for k, x in enumerate(gut):
        if cur and x['von'] - cur[-1]['bis'] > SATZ_PAUSE:
            saetze.append(cur)
            cur = []
        cur.append(x)
        if x['w'][-1:] in '.?!':
            saetze.append(cur)
            cur = []
    if cur:
        saetze.append(cur)
    aus, behalten = [], []
    for s in saetze:
        wortlaut = ' '.join(x['w'] for x in s)
        rein = [_rein(x['w']) for x in s]
        if FLOSKEL.search(wortlaut):
            weg['floskel'] += len(s)
            continue
        if len(rein) >= 4 and len(set(rein)) <= max(1, len(rein) // 3):
            weg['schleife'] += len(s)
            continue
        fen = stellung_bei(kopf, s[0]['von'])
        board = chess.Board(fen)
        zuege, teile, i = [], [], 0
        for (a, n, m) in finde_zuege(s, fen):
            teile += [x['w'] for x in s[i:a]]
            san = deutsch_san(board, m)
            satzzeichen = re.search(r'[.,;:!?]+$', s[a + n - 1]['w'])
            teile.append(san + (satzzeichen.group(0) if satzzeichen else ''))
            zuege.append({'wortlaut': ' '.join(x['w'] for x in s[a:a + n]), 'san': san, 'uci': m.uci(), 'vor': fen,
                          'von': s[a]['von'], 'bis': s[a + n - 1]['bis']})
            i = a + n
        teile += [x['w'] for x in s[i:]]
        aus.append({'von': s[0]['von'], 'bis': s[-1]['bis'], 'wortlaut': wortlaut, 'text': ' '.join(teile),
                    'zuege': zuege})
        behalten += s
    return {'v': 1, 'modell': modell, 'woerter': behalten, 'saetze': aus, 'verworfen': weg}


ASR_MODELL = 'Systran/faster-whisper-large-v3'  # Vergleich der vier Modelle: docs/mitdenken-pc.md
ASR_PY = os.environ.get('MITDENKEN_ASR_PY') or os.path.expanduser('~/parakeet_uv/.venv/bin/python')
KAI = os.environ.get('MITDENKEN_KAI') or os.path.expanduser('~/.local/bin/kai')


def cmd_asr(a):
    """Interner Schritt im ASR-Venv (faster-whisper, GPU, über kai): je Auftrag Ton → roh.json {modell, woerter, sprache}.
    Coach- und Lückenzeiten werden vorher stummgeschaltet; sprache = Silero-VAD-Intervalle in ms. Prozessende entlädt das Modell."""
    from huggingface_hub import snapshot_download
    from faster_whisper import WhisperModel, decode_audio
    from faster_whisper.vad import get_speech_timestamps, VadOptions
    with open(a.auftrag, encoding='utf-8') as f:
        auftraege = json.load(f)
    modell = WhisperModel(snapshot_download(ASR_MODELL, local_files_only=True), device='cuda', compute_type='float16')
    for job in auftraege:
        with open(job['kopf'], encoding='utf-8') as f:
            kopf = json.load(f)
        x = decode_audio(job['ton'], sampling_rate=16000)
        for von, bis in kopf['coach'] + kopf['luecken']:
            x[int(von * 16):int(bis * 16)] = 0
        sprache = [[round(s['start'] / 16), round(s['end'] / 16)]
                   for s in get_speech_timestamps(x, VadOptions(min_silence_duration_ms=500))]
        segs, _ = modell.transcribe(x, language='de', word_timestamps=True, condition_on_previous_text=False, beam_size=5,
                                    vad_filter=False)
        woerter = [{'w': w.word.strip(), 'von': w.start * 1000, 'bis': w.end * 1000, 'p': w.probability}
                   for s in segs for w in s.words]
        _schreibe(job['aus'], json.dumps({'modell': ASR_MODELL, 'woerter': woerter, 'sprache': sprache},
                                         ensure_ascii=False).encode('utf-8'))
    return 0


def cmd_abschrift(a):
    pakete = sorted(d for d in glob.glob(os.path.join(glob.escape(ABLAGE), '*', 'kopf.json')))
    pakete = [os.path.dirname(k) for k in pakete if not a.paket or os.path.basename(os.path.dirname(k)) == a.paket]
    offen = [d for d in pakete if a.neu or not os.path.exists(os.path.join(d, 'abschrift.json'))]
    if not offen:
        print(f'abschrift: nichts zu tun ({len(pakete)} Pakete schon abgeschrieben).')
        return 0
    jobs = []
    for d in offen:
        ton = [t for t in glob.glob(os.path.join(glob.escape(d), 'ton.*')) if not t.endswith('.neu')]
        if len(ton) == 1:
            jobs.append({'ton': ton[0], 'kopf': os.path.join(d, 'kopf.json'), 'aus': os.path.join(d, 'roh.json')})
        else:
            print(f'kein Ton: {os.path.basename(d)}', file=sys.stderr)
    auftrag = os.path.join(ABLAGE, 'asr-auftrag.json')
    _schreibe(auftrag, json.dumps(jobs).encode('utf-8'))
    import subprocess
    env = {**os.environ, 'HF_HUB_OFFLINE': '1', 'TRANSFORMERS_OFFLINE': '1'}
    r = subprocess.run([KAI, 'gpu', 'run', '--klasse', 'stapel', '--name', 'mitdenken', '--', ASR_PY, '-B',
                        os.path.abspath(__file__), '_asr', auftrag], env=env, stdout=subprocess.DEVNULL,
                       stderr=subprocess.PIPE, text=True)
    os.remove(auftrag)
    if r.returncode:
        # nur die letzte Zeile (Fehlerart), nie Pfade oder Text aus dem Ton
        art = re.match(r'\w*(Error|Exception)\b', (r.stderr.strip().splitlines() or [''])[-1])
        print(f'Abschrift fehlgeschlagen: {art.group(0) if art else "unbekannt"} (Rückgabe {r.returncode})', file=sys.stderr)
        return 1
    for job in jobs:
        d = os.path.dirname(job['kopf'])
        with open(job['kopf'], encoding='utf-8') as f:
            kopf = json.load(f)
        with open(job['aus'], encoding='utf-8') as f:
            roh = json.load(f)
        ab = nachbearbeite(roh['woerter'], kopf, roh['sprache'], roh['modell'])
        _schreibe(os.path.join(d, 'abschrift.json'), json.dumps(ab, ensure_ascii=False, indent=1).encode('utf-8'))
        weg = ', '.join(f'{k} {n}' for k, n in ab['verworfen'].items() if n) or 'nichts'
        print(f'abgeschrieben: {os.path.basename(d)} – {len(ab["saetze"])} Sätze, '
              f'{sum(len(s["zuege"]) for s in ab["saetze"])} Züge erkannt; verworfen: {weg}')
    print(f'abschrift: {len(jobs)} abgeschrieben.')
    return 0 if len(jobs) == len(offen) else 1


# ------------------------------------------------------------------ zuordnen
URSACHEN = {
    'nicht_gesehen': 'Etwas Wichtiges (Drohung, Schlagzug, Antwort des Gegners) kommt im Gesagten nicht vor, obwohl über '
                     'genau diese Stelle gesprochen wird.',
    'falsch_bewertet': 'Die Stellung oder ein Zug wurde gesehen, aber falsch eingeschätzt („steht gut“, „ist egal“).',
    'falsch_gerechnet': 'Eine Folge wurde vorausgerechnet, aber mit einem Fehler (Zug übersehen, Reihenfolge, Ergebnis).',
    'nicht_getraut': 'Der bessere Zug wurde genannt oder erwogen, aber aus Vorsicht oder Zweifel nicht gespielt.',
    'ohne_plan': 'Gezogen ohne Ziel: das Gesagte nennt keinen Grund, keine Absicht, nur Raten oder Abwarten.',
    'richtig_gedacht': 'Der Gedanke stimmt: Bewertung oder Rechnung passen zur Engine (auch bei einem guten Zug).',
}
TIEFE = 14            # wie meine.py analyse
DROHUNG_MIN = 10.0    # Gewinnprozent-Punkte, ab denen ein Nullzug-Ergebnis als Drohung gilt (wie LOSS_MIN in meine.py)


def wp(cp):  # Gewinnchance in Prozent, dieselbe Formel wie meine.py
    return 50 + 50 * (2 / (1 + math.exp(-0.00368208 * max(-1500, min(1500, cp)))) - 1)


def mate_cp(n):
    return (10000 - 10 * abs(n)) * (1 if n >= 0 else -1)


def _zug(board, san):
    """Zug aus dem Kopf (englische SAN der App; deutsche Kurzschrift wird auch genommen)."""
    try:
        return board.parse_san(san)
    except ValueError:
        return board.parse_san(san.translate(str.maketrans('SLTD', 'NBRQ')))


def _luecke(von, bis, luecken):
    return sum(max(0, min(bis, b) - max(von, a)) for a, b in luecken)


def find_sf():  # wie meine.py
    for c in [os.environ.get('SF'), os.path.expanduser('~/sf19')]:
        if c and os.path.isfile(c):
            return c
    raise SystemExit('Stockfish nicht gefunden (SF=… setzen oder ~/sf19).')


class Engine:
    """Stockfish über python-chess: ein Thread, feste Tiefe, jede Suche frisch – wiederholbar für die Prüfung in MP.5."""

    def __init__(self, exe, tiefe=TIEFE):
        import subprocess, chess.engine
        self.e = chess.engine.SimpleEngine.popen_uci([exe], stderr=subprocess.DEVNULL)
        self.e.configure({'Threads': 1, 'Hash': 64})
        self.tiefe = tiefe

    def __call__(self, fen, n=3, zuege=None):
        """[(uci, cp aus Sicht der Seite am Zug)] der n besten (nur unter zuege, wenn gegeben)."""
        import chess, chess.engine
        b = chess.Board(fen)
        kw = {'root_moves': [chess.Move.from_uci(u) for u in zuege]} if zuege else {}
        # game=object(): jede Suche mit ucinewgame, ohne Reste früherer Stellungen in der Hash-Tabelle
        infos = self.e.analyse(b, chess.engine.Limit(depth=self.tiefe), multipv=n, game=object(), **kw)
        aus = []
        for i in infos:
            if 'pv' not in i or not i['pv']:
                continue
            s = i['score'].pov(b.turn)
            aus.append((i['pv'][0].uci(), mate_cp(s.mate()) if s.is_mate() else s.score()))
        return aus

    def close(self):
        self.e.quit()


def _ende(b):
    """Bewertung ohne Engine für beendete Stellungen (Seite am Zug), sonst None."""
    if b.is_checkmate():
        return -10000
    if b.is_stalemate() or b.is_insufficient_material():
        return 0
    return None


def bewerte(fen, zug, analyse):
    """Engine-Befund vor dem eigenen Zug: drei beste, gespielter Zug, Verlust, Drohung des Gegners (Nullzug)."""
    import chess
    b = chess.Board(fen)
    beste = analyse(fen, 3)
    werte = dict(beste)
    if zug.uci() in werte:
        cp_zug = werte[zug.uci()]
    else:
        nach = b.copy(stack=False)
        nach.push(zug)
        e = _ende(nach)
        cp_zug = -e if e is not None else analyse(fen, 1, [zug.uci()])[0][1]
    cp_best = max(beste[0][1], cp_zug)
    drohung = None
    if not b.is_check():
        nb = b.copy(stack=False)
        nb.push(chess.Move.null())
        if _ende(nb) is None:
            d = analyse(nb.fen(), 1)
            if d:
                u, cp_gegner = d[0]
                m = chess.Move.from_uci(u)
                gewinn = round(max(0.0, wp(cp_gegner) - wp(-cp_best)), 1)
                drohung = {'san': deutsch_san(nb, m), 'uci': u, 'cp': -cp_gegner, 'gewinn': gewinn,  # Sicht des Spielers
                           'ernst': gewinn >= DROHUNG_MIN}
    return {'beste': [{'san': deutsch_san(b, chess.Move.from_uci(u)), 'uci': u, 'cp': cp} for u, cp in beste],
            'cp_zug': cp_zug, 'verlust_cp': max(0, cp_best - cp_zug),
            'verlust': round(max(0.0, wp(cp_best) - wp(cp_zug)), 1), 'drohung': drohung}


def zuordne(kopf, abschrift, analyse, tiefe=None):
    """Jeden Satz dem eigenen Zug zuordnen, vor dem er fiel (erster eigener Zug mit t > Satzbeginn); je eigenem Zug Stellung,
    gespielter Zug, Bedenkzeit (ohne Lücken) und Engine-Befund. analyse(fen, n, zuege=None) → [(uci, cp)] (Seite am Zug)."""
    import chess
    seite = chess.WHITE if kopf['seite'] == 'w' else chess.BLACK
    zuege = sorted(kopf.get('zuege') or [], key=lambda z: z['t'])
    luecken = kopf.get('luecken') or []
    stellen, prev_t = [], 0
    for k, z in enumerate(zuege):
        b = chess.Board(z['vor'])
        if b.turn == seite:
            m = _zug(b, z['san'])
            st = {'nr': len(stellen) + 1, 'ply': z['ply'], 'zugnr': b.fullmove_number, 'fen': z['vor'],
                  'zug': deutsch_san(b, m), 'uci': m.uci(), 't': z['t'],
                  'bedenkzeit': round(max(0, z['t'] - prev_t - _luecke(prev_t, z['t'], luecken))),
                  'gegner_t': prev_t if k else None, 'saetze': []}
            e = _ende(b)
            st.update(bewerte(z['vor'], m, analyse) if e is None else {})
            stellen.append(st)
        prev_t = z['t']
    nachher = []
    for i, s in enumerate(abschrift.get('saetze') or []):
        satz = {'id': f's{i + 1}', 'von': s['von'], 'bis': s['bis'], 'wortlaut': s['wortlaut'], 'text': s['text'],
                'zuege': [z['san'] for z in s.get('zuege') or []]}
        ziel = next((st for st in stellen if st['t'] > s['von']), None)
        if ziel is None:
            nachher.append(satz)
            continue
        # vor dem Zug des Gegners gesprochen, der diesem eigenen Zug vorausging: in der Bedenkzeit des Gegners
        satz['waehrend_gegner'] = ziel['gegner_t'] is not None and s['von'] < ziel['gegner_t']
        ziel['saetze'].append(satz)
    return {'v': 1, 'id': kopf.get('id'), 'art': kopf.get('art'), 'beginn': kopf.get('beginn'), 'seite': kopf['seite'],
            'ergebnis': kopf.get('ergebnis'), 'tiefe': tiefe, 'stellen': stellen, 'nachher': nachher}


def _bauern(cp):
    if abs(cp) >= 9000:
        n = (10000 - abs(cp)) // 10
        return ('+' if cp > 0 else '−') + f'M{n}'
    return ('+' if cp >= 0 else '−') + f'{abs(cp) / 100:.2f}'.replace('.', ',')


def _sek(ms):
    return f'{ms / 1000:.1f}'.replace('.', ',') + ' s'


def arbeitsblatt(z, paket):
    """Arbeitsblatt (Markdown) für die Einordnung durch Claude, mit Anweisung und strengem Antwortformat."""
    farbe = 'Weiß' if z['seite'] == 'w' else 'Schwarz'
    mit = [st for st in z['stellen'] if st['saetze']]
    still = [st for st in z['stellen'] if not st['saetze'] and st.get('verlust', 0) >= DROHUNG_MIN]
    L = [f'# Arbeitsblatt Laut mitdenken – {paket}', '',
         f'Partie: {z.get("art") or "?"}, Beginn {z.get("beginn") or "?"}, der Spieler hat {farbe}'
         + (f', Ergebnis {z["ergebnis"]}' if z.get('ergebnis') else '')
         + f'. Engine: Stockfish, Tiefe {z.get("tiefe")}; Bewertungen in Bauern aus Sicht des Spielers '
         '(+ gut für ihn), Verlust und Drohung in Prozentpunkten Gewinnchance.',
         '', '## Anweisung', '',
         'Der Spieler hat während der Partie laut gedacht. Unten steht je eigenem Zug, was er davor gesagt hat, dazu die '
         'Stellung und der Befund der Engine. Ordne jede Stelle mit Gesagtem ein: Warum kam der Zug so zustande?', '',
         '- Nur die Stellen unter „Stellen mit Gesagtem“ einordnen, jede genau einmal (Feld `nr`).',
         '- Schweigen heißt „nichts gesagt“, nie „nicht gesehen“. Stellen ohne Gesagtes bekommen keine Ursache.',
         '- Jede Ursache braucht ein wörtliches Zitat: eine zusammenhängende Wortfolge, Zeichen für Zeichen aus dem '
         '„Wortlaut“ eines Satzes genau dieser Stelle (nicht aus „gelesen“), mit der Satz-ID (`satz`).',
         '- `nicht_gesehen` nur, wenn der Spieler über genau die Sache spricht und das Entscheidende darin fehlt, und nur, '
         'wenn das Blatt eine Drohung des Gegners oder einen Verlust ab 10 Prozentpunkten zeigt.',
         '- `richtig_gedacht` nicht bei einem Verlust ab 10 Prozentpunkten. `nicht_getraut` nur mit einem Zug in `besser`.',
         '- Lässt das Gesagte keine Ursache erkennen, ist `ursachen` leer.',
         '- Züge nur in deutscher Kurzschrift (Sf3, Lxe5, O-O) und nur Züge, die in der Stellung der Stelle möglich sind, '
         'dazu die Drohung des Gegners. `besser` ist einer der besten Züge der Engine, der mehr bringt als der gespielte, '
         'oder null.',
         '- Engine-Aussagen (Bewertung, Verlust, Drohung) nur aus diesem Blatt, nichts selbst rechnen.',
         '- `satz`: ein kurzer Satz an den Spieler, in Du-Form, ohne Fachjargon.', '',
         '### Ursachen', '']
    L += [f'- `{k}`: {v}' for k, v in URSACHEN.items()]
    L += ['', '## Antwortformat', '',
          'Antworte nur mit diesem JSON, ohne Text davor oder danach:', '', '```json',
          json.dumps({'v': 1, 'paket': paket, 'stellen': [
              {'nr': 1, 'zug': 'Lxe5', 'ursachen': [{'art': 'falsch_gerechnet', 'satz': 's1',
                                                       'zitat': 'wörtlich aus dem Wortlaut'}],
               'besser': 'Sf3', 'satz': 'Ein kurzer Satz an den Spieler.'}]}, ensure_ascii=False, indent=1),
          '```', '',
          f'`art` ∈ {", ".join(URSACHEN)}. `zug` ist der gespielte Zug der Stelle. Höchstens zwei Ursachen je Stelle.', '',
          f'## Stellen mit Gesagtem ({len(mit)})', '']
    for st in mit:
        L += [f'### Stelle {st["nr"]} – Zug {st["zugnr"]}{"." if z["seite"] == "w" else "…"} {st["zug"]}', '',
              f'- Stellung (FEN): `{st["fen"]}`', f'- Gespielt: {st["zug"]}, Bedenkzeit {_sek(st["bedenkzeit"])}']
        if 'beste' in st:
            L.append('- Engine: beste Züge ' + ', '.join(f'{x["san"]} ({_bauern(x["cp"])})' for x in st['beste'])
                     + f'; gespielt {st["zug"]} ({_bauern(st["cp_zug"])}); Verlust {st["verlust"]:.1f}'.replace('.', ',')
                     + ' Prozentpunkte Gewinnchance')
            d = st['drohung']
            L.append('- Drohung des Gegners: ' + (
                f'{d["san"]} (gewönne {d["gewinn"]:.1f} Prozentpunkte)'.replace('.', ',') if d and d['ernst']
                else 'keine' + (f' (bester Gegnerzug wäre {d["san"]})' if d else '')))
        else:
            L.append('- Engine: Partie zu Ende, keine Bewertung')
        L += ['- Gesagt:', '']
        for s in st['saetze']:
            wann = ', in der Bedenkzeit des Gegners' if s['waehrend_gegner'] else ''
            L.append(f'  - `{s["id"]}` [{_sek(s["von"])}{wann}] Wortlaut: „{s["wortlaut"]}“')
            if s['text'] != s['wortlaut']:
                L.append(f'    gelesen: „{s["text"]}“')
        L.append('')
    if still:
        L += [f'## Ohne Gesagtes – nicht einordnen ({len(still)})', '',
              'Hier hat der Spieler nichts gesagt. Keine Ursache vergeben, auch nicht `nicht_gesehen`.', '']
        L += [f'- Stelle {st["nr"]}: Zug {st["zugnr"]} {st["zug"]}, Verlust {st["verlust"]:.1f}'.replace('.', ',')
              for st in still]
        L.append('')
    if z['nachher']:
        L += ['## Nach dem letzten eigenen Zug – nicht einordnen', '']
        L += [f'- `{s["id"]}` [{_sek(s["von"])}] „{s["wortlaut"]}“' for s in z['nachher']]
        L.append('')
    return '\n'.join(L)


def cmd_zuordnen(a):
    pakete = sorted(glob.glob(os.path.join(glob.escape(ABLAGE), '*', 'abschrift.json')))
    pakete = [os.path.dirname(k) for k in pakete if not a.paket or os.path.basename(os.path.dirname(k)) == a.paket]
    offen = [d for d in pakete if a.neu or not os.path.exists(os.path.join(d, 'arbeitsblatt.md'))]
    if not offen:
        print(f'zuordnen: nichts zu tun ({len(pakete)} Pakete schon zugeordnet).')
        return 0
    eng = Engine(find_sf(), a.tiefe)
    fehler = 0
    try:
        for d in offen:
            name = os.path.basename(d)
            try:
                with open(os.path.join(d, 'kopf.json'), encoding='utf-8') as f:
                    kopf = json.load(f)
                with open(os.path.join(d, 'abschrift.json'), encoding='utf-8') as f:
                    ab = json.load(f)
                z = zuordne(kopf, ab, eng, a.tiefe)
            except (ValueError, KeyError, TypeError, OSError) as e:  # nur Art des Fehlers, nie Inhalt aus dem Paket
                print(f'nicht zugeordnet: {name} ({type(e).__name__})', file=sys.stderr)
                fehler += 1
                continue
            _schreibe(os.path.join(d, 'zuordnung.json'), json.dumps(z, ensure_ascii=False, indent=1).encode('utf-8'))
            _schreibe(os.path.join(d, 'arbeitsblatt.md'), arbeitsblatt(z, name).encode('utf-8'))
            mit = sum(1 for st in z['stellen'] if st['saetze'])
            print(f'zugeordnet: {name} – {len(z["stellen"])} eigene Züge, {mit} mit Gesagtem, '
                  f'{sum(len(st["saetze"]) for st in z["stellen"])} Sätze zugeordnet, {len(z["nachher"])} danach')
    finally:
        eng.close()
    print(f'zuordnen: {len(offen) - fehler} Arbeitsblätter geschrieben.')
    return 1 if fehler else 0


# ------------------------------------------------------------------ pruefen
NICHT_ROT = 10.0  # Verlust (Prozentpunkte), ab dem richtig_gedacht nicht mehr gilt und nicht_gesehen erlaubt ist
ZUG_WORT = re.compile(r'(?<![\wÄÖÜäöüß])(?:([KDTLSNBRQ])([a-h])?([1-8])?(x)?([a-h][1-8])|([a-h])x([a-h][1-8])'
                      r'|O-O(?:-O)?|0-0(?:-0)?)(?:=[DTLSQRBN])?[+#]?(?![\wÄÖÜäöüß-])')
MUSTER_AB = 3     # Belege, ab denen eine Ursache als Muster gilt
MUSTER_SATZ = {
    'nicht_gesehen': 'Du übersiehst öfter, was der Gegner vorhat, obwohl du über die Stelle sprichst.',
    'falsch_bewertet': 'Du siehst das Richtige, schätzt es aber öfter falsch ein.',
    'falsch_gerechnet': 'Du rechnest Folgen voraus, dabei schleichen sich öfter Fehler ein.',
    'nicht_getraut': 'Du findest den besseren Zug, traust dich aber öfter nicht, ihn zu spielen.',
    'ohne_plan': 'Du ziehst öfter ohne Ziel, nur abwartend oder ratend.',
    'richtig_gedacht': 'Dein lautes Denken passt oft zur Engine: Bewertung und Rechnung stimmen.',
}
STELLEN_MAX = 60  # so viele eingeordnete Stellen höchstens im Profil (die neuesten)


def _norm(s):
    import unicodedata
    return ' '.join(unicodedata.normalize('NFC', s).split())


def _zitat_in(zitat, wortlaut):
    """Zitat als zusammenhängende Teilfolge des Wortlauts, nach Leerraum-Normalisierung, an Wortgrenzen."""
    z, w = _norm(zitat), _norm(wortlaut)
    if not z:
        return False
    vor = r'(?<!\w)' if z[0].isalnum() else ''
    nach = r'(?!\w)' if z[-1].isalnum() else ''
    return re.search(vor + re.escape(z) + nach, w) is not None


def _zug_oder_none(board, san):
    try:
        return _zug(board, san)
    except ValueError:
        return None


def _genannt(text):
    """Zugmarken im Text: nur eindeutige (Figurbuchstabe, Schlag, Rochade); ein bloßes Feld wie „e5“ zählt nicht."""
    return [m.group(0) for m in ZUG_WORT.finditer(text or '')]


def _zug_erlaubt(san, st):
    """Ein genannter Zug ist erlaubt, wenn er in der Stellung geht oder nach einem Nullzug (ein Zug des Gegners wie die
    Drohung im Blatt). Gespielter Zug und beste Züge gehen in der Stellung. Englische Figurbuchstaben werden nicht genommen."""
    import chess
    if re.match(r'^[NBRQ]', san):
        return False
    b = chess.Board(st['fen'])
    roh = san.replace('0', 'O')
    if _zug_oder_none(b, roh) is not None:
        return True
    if b.is_check():
        return False
    b.push(chess.Move.null())
    return _zug_oder_none(b, roh) is not None


def pruefe(z, antwort, paket):
    """Antwort gegen zuordnung.json prüfen. Gibt [(nr|None, grund)] zurück, leer = angenommen. Gründe ohne Inhalt aus dem Ton."""
    import chess
    g = []
    if not isinstance(antwort, dict) or antwort.get('v') != 1:
        return [(None, 'Version fehlt oder ist nicht 1')]
    if antwort.get('paket') != paket:
        g.append((None, 'Paketname passt nicht'))
    liste = antwort.get('stellen')
    if not isinstance(liste, list):
        return g + [(None, 'stellen fehlt')]
    stellen = {st['nr']: st for st in z['stellen']}
    gesehen = set()
    for a in liste:
        if not isinstance(a, dict):
            g.append((None, 'Stelle ist kein Objekt'))
            continue
        nr = a.get('nr')
        st = stellen.get(nr) if isinstance(nr, int) and not isinstance(nr, bool) else None
        if st is None:
            g.append((nr, 'keine solche Stelle'))
            continue
        if not st['saetze']:
            g.append((nr, 'Stelle ohne Gesagtes eingeordnet (Schweigen heißt nichts gesagt)'))
            continue
        if nr in gesehen:
            g.append((nr, 'Stelle doppelt'))
            continue
        gesehen.add(nr)
        b = chess.Board(st['fen'])
        m = _zug_oder_none(b, a.get('zug')) if isinstance(a.get('zug'), str) else None
        if m is None or m.uci() != st['uci']:
            g.append((nr, 'zug ist nicht der gespielte Zug'))
        ursachen = a.get('ursachen')
        if not isinstance(ursachen, list):
            g.append((nr, 'ursachen fehlt'))
            ursachen = []
        if len(ursachen) > 2:
            g.append((nr, 'mehr als zwei Ursachen'))
        arten = []
        saetze = {s['id']: s for s in st['saetze']}
        for u in ursachen:
            if not isinstance(u, dict) or u.get('art') not in URSACHEN:
                g.append((nr, 'unbekannte Ursache'))
                continue
            if u['art'] in arten:
                g.append((nr, f'Ursache {u["art"]} doppelt'))
            arten.append(u['art'])
            s = saetze.get(u.get('satz'))
            if s is None:
                g.append((nr, f'{u["art"]}: Satz gehört nicht zu dieser Stelle'))
            elif not isinstance(u.get('zitat'), str) or not _zitat_in(u['zitat'], s['wortlaut']):
                g.append((nr, f'{u["art"]}: Zitat steht nicht wörtlich im Wortlaut von {s["id"]}'))
        beste = st.get('beste')
        besser = a.get('besser')
        if besser is not None:
            mb = _zug_oder_none(b, besser) if isinstance(besser, str) else None
            werte = {x['uci']: x['cp'] for x in beste or []}
            if not beste:
                g.append((nr, 'besser ohne Engine-Befund (Partie zu Ende)'))
            elif mb is None:
                g.append((nr, 'besser geht in der Stellung nicht'))
            elif mb.uci() == st['uci']:
                g.append((nr, 'besser ist der gespielte Zug'))
            elif mb.uci() not in werte:
                g.append((nr, 'besser ist keiner der besten Engine-Züge'))
            elif werte[mb.uci()] <= st['cp_zug']:
                g.append((nr, 'besser bringt laut Engine nicht mehr als der gespielte Zug'))
        if beste:
            verlust = st['verlust']
            if 'nicht_getraut' in arten and besser is None:
                g.append((nr, 'nicht_getraut ohne besser'))
            if 'richtig_gedacht' in arten and verlust >= NICHT_ROT:
                g.append((nr, f'richtig_gedacht bei Verlust ab {NICHT_ROT:.0f}'))
            if 'nicht_gesehen' in arten and verlust < NICHT_ROT and not (st['drohung'] or {}).get('ernst'):
                g.append((nr, 'nicht_gesehen ohne Drohung und ohne Verlust'))
        if not isinstance(a.get('satz'), str) or not a['satz'].strip():
            g.append((nr, 'satz fehlt'))
        texte = [a.get('satz') if isinstance(a.get('satz'), str) else '']
        for san in _genannt(' '.join(texte)):
            if not _zug_erlaubt(san, st):
                g.append((nr, 'satz nennt einen Zug, der in der Stellung nicht geht oder nicht deutsch ist'))
                break
    for nr in sorted(n for n, st in stellen.items() if st['saetze'] and n not in gesehen):
        g.append((nr, 'Stelle mit Gesagtem fehlt'))
    return g


def angenommen(z, antwort):
    """Angenommene Antwort mit dem, was das Profil braucht (Stellung, Zug, besser deutsch, Tag)."""
    import chess
    stellen = {st['nr']: st for st in z['stellen']}
    aus = []
    for a in antwort['stellen']:
        st = stellen[a['nr']]
        mb = _zug(chess.Board(st['fen']), a['besser']) if a.get('besser') else None
        aus.append({'nr': a['nr'], 'fen': st['fen'], 'zug': st['zug'],
                    'besser': deutsch_san(chess.Board(st['fen']), mb) if mb else None,
                    'verlust': st.get('verlust'), 'ursachen': [{k: u[k] for k in ('art', 'satz', 'zitat')}
                                                              for u in a['ursachen']], 'satz': a['satz'].strip()})
    return {'v': 1, 'paket': antwort['paket'], 'tag': (z.get('beginn') or '')[:10] or None, 'stellen': aus}


def zusammenfassen(liste):
    """Angenommenes aller Partien → Feld denken fürs Profil. Muster erst ab drei Belegen (Stellen je Ursache)."""
    zahl, stellen = {}, []
    for an in liste:
        for st in an['stellen']:
            for u in st['ursachen']:
                zahl[u['art']] = zahl.get(u['art'], 0) + 1
            if st['ursachen']:
                u = st['ursachen'][0]
                stellen.append({'fen': st['fen'], 'zug': st['zug'], 'besser': st['besser'], 'ursache': u['art'],
                                'gesagt': u['zitat'], 'satz': st['satz'], 'tag': an.get('tag')})
    stellen.sort(key=lambda s: s['tag'] or '')
    ursachen = [{'art': k, 'n': n, 'satz': MUSTER_SATZ[k]}
                for k, n in sorted(zahl.items(), key=lambda x: (-x[1], list(URSACHEN).index(x[0]))) if n >= MUSTER_AB]
    return {'v': 1, 'partien': len(liste), 'ursachen': ursachen, 'stellen': stellen[-STELLEN_MAX:]}


def _lies_antwort(pfad):
    """Antwort-JSON; ein Codezaun (```json … ```) drumherum wird abgestreift, sonst nichts."""
    with open(pfad, encoding='utf-8') as f:
        t = f.read().strip()
    m = re.fullmatch(r'```(?:json)?\s*\n(.*)\n\s*```', t, re.S)
    return json.loads(m.group(1) if m else t)


def cmd_pruefen(a):
    import shutil
    auftraege = []  # (Paketordner, Antwortdatei)
    if a.datei:
        for p in a.datei:
            try:
                name = _lies_antwort(p).get('paket')
            except (ValueError, OSError, AttributeError) as e:
                print(f'nicht lesbar: {os.path.basename(p)} ({type(e).__name__})', file=sys.stderr)
                return 1
            d = os.path.join(ABLAGE, str(name))
            if not isinstance(name, str) or '/' in name or name.startswith('.') or not os.path.isfile(
                    os.path.join(d, 'zuordnung.json')):
                print(f'kein zugeordnetes Paket zur Antwort: {os.path.basename(p)}', file=sys.stderr)
                return 1
            if os.path.abspath(p) != os.path.abspath(os.path.join(d, 'antwort.json')):
                shutil.copyfile(p, os.path.join(d, 'antwort.json'))
            auftraege.append(d)
    else:
        for k in sorted(glob.glob(os.path.join(glob.escape(ABLAGE), '*', 'antwort.json'))):
            d = os.path.dirname(k)
            if a.paket and os.path.basename(d) != a.paket:
                continue
            pr = os.path.join(d, 'pruefung.json')  # auch neu, wenn die Antwort nach der letzten Prüfung geändert wurde
            if a.neu or not os.path.exists(pr) or os.path.getmtime(k) > os.path.getmtime(pr):
                auftraege.append(d)
    zurueck = 0
    for d in auftraege:
        name = os.path.basename(d)
        try:
            with open(os.path.join(d, 'zuordnung.json'), encoding='utf-8') as f:
                z = json.load(f)
            antwort = _lies_antwort(os.path.join(d, 'antwort.json'))
        except (ValueError, OSError) as e:
            gruende = [(None, f'Antwort nicht lesbar ({type(e).__name__})')]
        else:
            try:
                gruende = pruefe(z, antwort, name)
            except (TypeError, KeyError, AttributeError) as e:  # Felder mit falschem Typ: zurückweisen, nicht abbrechen
                gruende = [(None, f'Antwort fehlerhaft ({type(e).__name__})')]
        _schreibe(os.path.join(d, 'pruefung.json'), json.dumps(
            {'v': 1, 'angenommen': not gruende, 'gruende': [{'nr': n, 'grund': t} for n, t in gruende]},
            ensure_ascii=False, indent=1).encode('utf-8'))
        if gruende:
            zurueck += 1
            print(f'zurückgewiesen: {name} – {len(gruende)} Gründe')
            for n, t in gruende:
                print(f'  {"Stelle " + str(n) if n is not None else "Antwort"}: {t}')
            continue
        an = angenommen(z, antwort)
        _schreibe(os.path.join(d, 'angenommen.json'), json.dumps(an, ensure_ascii=False, indent=1).encode('utf-8'))
        print(f'angenommen: {name} – {len(an["stellen"])} Stellen, '
              f'{sum(len(s["ursachen"]) for s in an["stellen"])} Ursachen')
    alle = []
    for k in sorted(glob.glob(os.path.join(glob.escape(ABLAGE), '*', 'angenommen.json'))):
        with open(k, encoding='utf-8') as f:
            alle.append(json.load(f))
    if alle:
        dk = zusammenfassen(alle)
        _schreibe(os.path.join(ABLAGE, 'denken.json'), json.dumps(dk, ensure_ascii=False, indent=1).encode('utf-8'))
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import meine
        im = meine.denken_ins_profil()
        print(f'denken: {dk["partien"]} Partien, {len(dk["ursachen"])} Muster, {len(dk["stellen"])} Stellen'
              + ('; ins Profil gelegt' if im else '; kommt beim nächsten „meine.py profil“ ins Profil'))
    print(f'pruefen: {len(auftraege) - zurueck} angenommen, {zurueck} zurückgewiesen.')
    return 1 if zurueck else 0


def cmd_alles(a):
    import time
    a.paket, a.neu = None, False
    rc, zeiten = 0, []
    for name, f in (('holen', cmd_holen), ('abschrift', cmd_abschrift), ('zuordnen', cmd_zuordnen)):
        t0 = time.monotonic()
        r = f(a)
        zeiten.append(f'{name} {time.monotonic() - t0:.1f} s')
        if r == 2:
            print(f'alles: abgebrochen bei {name}.', file=sys.stderr)
            return 2
        rc = max(rc, r)
    print('alles: ' + ', '.join(zeiten) + ('.' if not rc else ' – nicht alles gelungen, Meldungen oben.'))
    return rc


def main(argv=None):
    p = argparse.ArgumentParser(prog='mitdenken.py', description=__doc__.split('\n')[0])
    sub = p.add_subparsers(dest='cmd', required=True)
    k = sub.add_parser('schluessel', help='Schlüsselpaar anlegen (nie überschreiben)')
    k.add_argument('--pub', default=PUB, help='Ziel des öffentlichen Schlüssels (Standard: mitdenken.pub im Repo)')
    k.set_defaults(f=cmd_schluessel)
    h = sub.add_parser('holen', help='neue .scm-Pakete entschlüsseln, prüfen, ablegen')
    h.add_argument('--ordner', help='Eingangsordner statt des Eintrags in mitdenken.json')
    h.set_defaults(f=cmd_holen)
    s = sub.add_parser('abschrift', help='abgelegte Pakete lokal abschreiben (faster-whisper, GPU über kai)')
    s.add_argument('--paket', help='nur dieses Paket (Ordnername in der Ablage)')
    s.add_argument('--neu', action='store_true', help='auch schon Abgeschriebenes neu abschreiben')
    s.set_defaults(f=cmd_abschrift)
    z = sub.add_parser('zuordnen', help='Sätze den eigenen Zügen zuordnen, Stockfish dazu, Arbeitsblatt je Partie')
    z.add_argument('--paket', help='nur dieses Paket (Ordnername in der Ablage)')
    z.add_argument('--neu', action='store_true', help='auch schon Zugeordnetes neu zuordnen')
    z.add_argument('--tiefe', type=int, default=TIEFE, help=f'Suchtiefe (Standard {TIEFE})')
    z.set_defaults(f=cmd_zuordnen)
    q = sub.add_parser('pruefen', help='Antwort der Einordnung prüfen, Angenommenes zu denken zusammenfassen, ins Profil')
    q.add_argument('datei', nargs='*', help='Antwort-JSON (Paket aus dem Feld paket); ohne: antwort.json je Paket')
    q.add_argument('--paket', help='nur dieses Paket (Ordnername in der Ablage)')
    q.add_argument('--neu', action='store_true', help='auch schon Geprüftes neu prüfen')
    q.set_defaults(f=cmd_pruefen)
    al = sub.add_parser('alles', help='holen, abschrift, zuordnen nacheinander bis zum Arbeitsblatt')
    al.add_argument('--ordner', help='Eingangsordner statt des Eintrags in mitdenken.json')
    al.add_argument('--tiefe', type=int, default=TIEFE, help=f'Suchtiefe (Standard {TIEFE})')
    al.set_defaults(f=cmd_alles)
    r = sub.add_parser('_asr')  # intern, läuft im ASR-Venv
    r.add_argument('auftrag')
    r.set_defaults(f=cmd_asr)
    a = p.parse_args(argv)
    return a.f(a)


if __name__ == '__main__':
    sys.exit(main())
