# Schachcoach

Interaktiver Schachtrainer auf Deutsch, gebaut fürs Handy. Läuft komplett im Browser, auch offline, ohne KI und ohne Konto.

**Starten:** https://pfarrergraf.github.io/schachcoach/ (auf dem Handy „Zum Startbildschirm hinzufügen“)

## Was er kann
- **Geführte Einheit** (5, 15 oder 30 Minuten): eigene Fehler, Wiederholung, neue Lektion, Taktik
- **Eröffnungen und Fallen**, die der Coach Zug für Zug mit dir bespricht. Falsche Züge werden auf dem Brett widerlegt.
- **Fallen nach Statistik:** gezählt aus rund 692.000 Lichess-Partien (Nov. 2026) zwischen 1200 und 1499 (Blitz bis klassisch)
- **Taktik** aus der Lichess-Aufgabensammlung, angepasst an deine Stärke und deine schwachen Motive
- **Partie mit Coach:** Stockfish warnt vor groben Fehlern und weist auf Chancen hin
- **Eigene Partien** als PGN einfügen und aus den Fehlern Übungen machen

Der Fortschritt liegt nur im Browser des Geräts (unter „Fortschritt“ übertragbar).

## Aufbau
`app.js` Ablauf, `board.js` Brett, `engine.js` Stockfish im Web Worker, `explain.js` regelbasierte Erklärungen, `lessons/` Lektionen (siehe `lessons/ANLEITUNG.md`), `*.json` erzeugte Daten.

Lokal starten: `python3 -m http.server 8000`, dann http://localhost:8000

Daten neu erzeugen (Node, Python, npm-Paket `stockfish`): `tools/precompute.mjs`, `tools/openings.mjs`, `tools/puzzles.py`, `tools/extract.py` → `tools/tree.py` → `tools/human.mjs`. Prüfen: `node tools/check.mjs`.

## Quellen und Lizenz
Lizenz des Projekts: GPLv3 (siehe `LICENSE`), weil es Stockfish mitliefert.
Stockfish 19 über [stockfish.js](https://github.com/nmrugg/stockfish.js) (GPLv3), [chess.js](https://github.com/jhlywa/chess.js) (BSD-2), Aufgaben und Partien von [Lichess](https://database.lichess.org) (CC0), Eröffnungsnamen von [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0), Figuren von Colin M. L. Burnett (GPLv2+), Schrift Figtree (OFL).
