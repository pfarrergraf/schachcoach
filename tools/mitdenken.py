#!/usr/bin/env python3
"""Laut mitdenken: Auswertung auf dem PC (TASKS.md, Abschnitt MP; Schnittstelle im Abschnitt davor; PLAN Abschnitt 25).

Die App nimmt während der Partie auf und gibt ein verschlüsseltes Paket `mitdenken-<JJJJMMTT-HHMM>.scm` (SCME1) an den PC.
Hier wird es entschlüsselt, abgeschrieben, Zügen zugeordnet und eingeordnet; das Ergebnis geht als Feld `denken` ins Profil.

Aufruf (WSL2, aus dem Repo-Wurzelordner):
  uv run --no-project --with cryptography python tools/mitdenken.py schluessel [--pub mitdenken.pub]
  uv run --no-project --with cryptography python tools/mitdenken.py holen [--ordner PFAD]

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


def main(argv=None):
    p = argparse.ArgumentParser(prog='mitdenken.py', description=__doc__.split('\n')[0])
    sub = p.add_subparsers(dest='cmd', required=True)
    k = sub.add_parser('schluessel', help='Schlüsselpaar anlegen (nie überschreiben)')
    k.add_argument('--pub', default=PUB, help='Ziel des öffentlichen Schlüssels (Standard: mitdenken.pub im Repo)')
    k.set_defaults(f=cmd_schluessel)
    h = sub.add_parser('holen', help='neue .scm-Pakete entschlüsseln, prüfen, ablegen')
    h.add_argument('--ordner', help='Eingangsordner statt des Eintrags in mitdenken.json')
    h.set_defaults(f=cmd_holen)
    a = p.parse_args(argv)
    return a.f(a)


if __name__ == '__main__':
    sys.exit(main())
