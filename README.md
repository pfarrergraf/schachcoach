# Schachcoach

Interaktiver Schachtrainer auf Deutsch, gebaut fürs Handy. Läuft komplett im Browser, auch offline, ohne KI und ohne Konto.

**Starten:** https://pfarrergraf.github.io/schachcoach/ (auf dem Handy „Zum Startbildschirm hinzufügen“)

## Was er kann
- **Coach mit Stimme:** Er spricht alle Hinweise, Tempo einstellbar (0,8 bis 1,7), mit vorab erzeugten Clips auch offline
- **Partie mit Begleitcoach:** Er warnt, ohne die Lösung zu verraten, erinnert gestuft an die Eröffnung, meldet Chancen und nennt Pläne. Wer kritische Stellen allein löst, bekommt automatisch weniger Hilfe.
- **Geführte Einheit** (5, 15 oder 30 Minuten), unterbrechbar: Taktik, Partieblick, eigene Fehler, Wiederholung, neue Lektion, Endspiel, Partie
- **70 Lektionen** zu Eröffnungen und Fallen, die der Coach Zug für Zug mit dir bespricht
- **Fallen nach Statistik:** gezählt aus rund 692.000 Lichess-Partien (Nov. 2026) zwischen 1200 und 1499 (Blitz bis klassisch), dazu 846.000 Partien zwischen 1600 und 1899 für stärkere Gegner
- **Partieblick:** echte Züge beurteilen, sicher oder Fehler?
- **Taktik** aus der Lichess-Aufgabensammlung, angepasst an deine Stärke und deine schwachen Motive
- **12 Endspiel-Grundstellungen** gegen Stockfish
- **Eigene Partien** nach Lichess-Anmeldung abrufen oder als PGN einfügen und aus den Fehlern Übungen machen

Der Fortschritt liegt nur im Browser des Geräts (unter „Fortschritt“ übertragbar).

## Aufbau
`app.js` Ablauf, `board.js` Brett, `engine.js` Stockfish im Web Worker, `explain.js` regelbasierte Erklärungen, `coach.js` Auslöser des Begleitcoachs, `saetze.js` sein Satzvorrat, `voice.js` Stimme, `lichess.js` Anmeldung, `endspiele.js` Endspiele, `lessons/` Lektionen (siehe `lessons/ANLEITUNG.md`), `*.json` erzeugte Daten.

Lokal starten: `python3 -m http.server 8000`, dann http://localhost:8000

Daten neu erzeugen (Node, Python, npm-Paket `stockfish`): `tools/precompute.mjs`, `tools/openings.mjs`, `tools/puzzles.py`, `tools/extract.py` → `tools/tree.py` → `tools/human.mjs`. Prüfen: `node tools/check.mjs`.

Stimme neu erzeugen, wenn sich Texte ändern (piper-tts, ffmpeg): `tools/stimme.mjs` → `tools/stimme.py` → `tools/pakete.mjs`. Fehlt ein Clip, spricht die Stimme des Geräts.

## Quellen und Lizenz
Lizenz des Projekts: GPLv3 (siehe `LICENSE`), weil es Stockfish mitliefert.
Stimme: Thorsten-Voice (CC0) über Piper. Stockfish 19 über [stockfish.js](https://github.com/nmrugg/stockfish.js) (GPLv3), [chess.js](https://github.com/jhlywa/chess.js) (BSD-2), Aufgaben und Partien von [Lichess](https://database.lichess.org) (CC0), Eröffnungsnamen von [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0), Figuren von Colin M. L. Burnett (GPLv2+), Schrift Figtree (OFL).
