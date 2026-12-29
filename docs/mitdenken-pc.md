# Laut mitdenken: Auswertung auf dem PC

Spur MP (TASKS.md), Schnittstelle zur App im Abschnitt „Schnittstelle Laut mitdenken“, Ziel in PLAN Abschnitt 25.
Werkzeug: `tools/mitdenken.py` (WSL2, nur mit `uv`). Alles läuft lokal.

## Wo was liegt

| Was | Ort | Ins Repository? |
| --- | --- | --- |
| privater Schlüssel | `~/.kai/schachcoach/mitdenken.key` (PKCS#8, PEM, Rechte 600) | nie (`*.key` ist ignoriert) |
| öffentlicher Schlüssel | `mitdenken.pub` im Repo-Wurzelordner (Base64 der 65 Byte, P-256 unkomprimiert) | ja, die App liest ihn |
| Ton, Abschrift, Befunde | `.cache/meine/denken/` | nie |

Der Ordner für Privates lässt sich mit `MITDENKEN_DIR` verlegen (Tests nehmen einen Zwischenordner). Er muss auf dem
Linux-Dateisystem liegen; auf `/mnt/c` gelten die Rechte 600 nicht, das Werkzeug warnt dann.

## Schlüsselpaar anlegen (einmal, macht der Integrator)

    uv run --no-project --with cryptography python tools/mitdenken.py schluessel

- Legt das Paar an und gibt nie den privaten Schlüssel aus.
- Ein vorhandener privater Schlüssel wird nie überschrieben. Fehlt nur `mitdenken.pub`, wird sie aus ihm neu
  abgeleitet; passt eine vorhandene `.pub` nicht zu ihm, bricht der Aufruf ab und ändert nichts.
- Ist der private Schlüssel für andere lesbar, wird er nicht benutzt (erst `chmod 600`).
- Geht der private Schlüssel verloren, sind alle damit verschlüsselten Aufnahmen unlesbar. Sicherung nur offline.
