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

## Pakete holen

    uv run --no-project --with cryptography python tools/mitdenken.py holen [--ordner PFAD]

- Der Eingangsordner (dorthin legt das Handy die `.scm`-Dateien, z. B. ein synchronisierter Ordner) steht in
  `~/.kai/schachcoach/mitdenken.json` als `{"ordner": "…"}`; `--ordner` ersetzt ihn für einen Aufruf. Der Pfad gehört nie
  ins Repository.
- Gelesen wird jede `*.scm` direkt im Ordner (ohne Unterordner). SCME1 wird entschlüsselt wie in der Schnittstelle
  festgelegt; zusätzliche Daten (AAD) gibt es nicht. Danach wird der Klartext als SCM1 geprüft: Kennung, Kopflänge,
  Kopf-JSON mit `v:1`, `id`, `art`, `beginn` (ISO), `seite`, `fen`, `mime`, `dauer`, `zuege[{ply, san, vor, t}]`, `coach`
  und `luecken` als Paare `[von, bis]`, `ergebnis` freiwillig; Ton darf nicht leer sein. Zeiten (`dauer`, `t`, `coach`,
  `luecken`) dürfen Bruchteile von ms haben, `ply` ist ganzzahlig.
- Abgelegt wird je Paket ein Ordner `<Dateiname>-<8 Zeichen Hash>` im Unterordner `denken` des meine.py-Ordners
  (`MEINE_DIR` gilt auch hier) mit `kopf.json` und `ton.<endung>` (webm, ogg, m4a, aac, mp3, wav; sonst `bin`). Der
  Ordnername kommt nie aus dem entschlüsselten Kopf.
- `bekannt.json` dort führt den SHA-256 jeder abgelegten Quelldatei; bekannte Dateien werden übersprungen. Eingetragen wird
  erst, wenn Kopf und Ton geschrieben sind.
- Beschädigtes (falscher Schlüssel, Tag falsch, Kopf kaputt, zu kurz) wird mit Dateinamen und Grund gemeldet und nicht
  eingetragen, die übrigen Pakete werden trotzdem abgelegt. Rückgabe: 0 alles gut, 1 mindestens eine Datei beschädigt,
  2 Eingangsordner oder Schlüssel fehlt.
- Quelldateien werden nur gelesen, nie verändert oder gelöscht. Ausgegeben werden nur Dateinamen, keine Ordnerpfade.
