#!/usr/bin/env python3
"""Laut mitdenken: Auswertung auf dem PC (TASKS.md, Abschnitt MP; Schnittstelle im Abschnitt davor; PLAN Abschnitt 25).

Die App nimmt während der Partie auf und gibt ein verschlüsseltes Paket `mitdenken-<JJJJMMTT-HHMM>.scm` (SCME1) an den PC.
Hier wird es entschlüsselt, abgeschrieben, Zügen zugeordnet und eingeordnet; das Ergebnis geht als Feld `denken` ins Profil.

Aufruf (WSL2, aus dem Repo-Wurzelordner):
  uv run --no-project --with cryptography python tools/mitdenken.py schluessel [--pub mitdenken.pub]

Stufen
  schluessel  Schlüsselpaar P-256 anlegen. Privat (PKCS#8, PEM) nach <Ordner>/mitdenken.key, nur für den Nutzer lesbar;
              öffentlich (Base64 der 65 Byte, unkomprimierter Punkt) nach mitdenken.pub im Repo-Wurzelordner – den liest die
              App. Ein vorhandener privater Schlüssel wird nie überschrieben und nie ausgegeben; fehlt nur die .pub, wird sie
              aus ihm neu abgeleitet, widerspricht sie ihm, bricht der Aufruf ab.

Private Daten liegen nur in <Ordner> = ~/.kai/schachcoach (änderbar mit MITDENKEN_DIR, z. B. für Tests) und unter
.cache/meine/denken/. Ton, Abschrift, Befunde, Schlüssel und Ordnerpfade nie ins Repository.
"""
import os, sys, stat, base64, argparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRIV_DIR = os.environ.get('MITDENKEN_DIR') or os.path.join(os.path.expanduser('~'), '.kai', 'schachcoach')
KEY = os.path.join(PRIV_DIR, 'mitdenken.key')
PUB = os.path.join(ROOT, 'mitdenken.pub')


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


def main(argv=None):
    p = argparse.ArgumentParser(prog='mitdenken.py', description=__doc__.split('\n')[0])
    sub = p.add_subparsers(dest='cmd', required=True)
    k = sub.add_parser('schluessel', help='Schlüsselpaar anlegen (nie überschreiben)')
    k.add_argument('--pub', default=PUB, help='Ziel des öffentlichen Schlüssels (Standard: mitdenken.pub im Repo)')
    k.set_defaults(f=cmd_schluessel)
    a = p.parse_args(argv)
    return a.f(a)


if __name__ == '__main__':
    sys.exit(main())
