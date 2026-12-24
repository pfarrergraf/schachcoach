# Schachcoach

Persönlicher Schachtrainer als Web-App (Handy zuerst, auch PC). Läuft komplett im Browser und offline,
ohne KI-Aufrufe: Stockfish 19 (WASM) rechnet auf dem Gerät, alle Lektionsantworten sind vorberechnet.
Ziel: von ca. 1200–1400 (Lichess Blitz) auf 2000.

**Starten:** https://pfarrergraf.github.io/schachcoach/ (auf dem Handy „Zum Startbildschirm hinzufügen“)

Lokal:

```powershell
cd C:\ai\Schachcoach
py -3 -m http.server 8765 --bind 127.0.0.1   # dann http://127.0.0.1:8765
```

## Was er kann
- **Geführte Einheit** (5, 15 oder 30 Minuten): eigene Fehler, Wiederholung, neue Lektion, Taktik
- **Eröffnungen und Fallen**, die der Coach Zug für Zug mit dir bespricht, Falsches wird auf dem Brett widerlegt
- **Chancen nach Statistik** (`traps.json`): gezählt aus rund 1,64 Mio. Lichess-Partien zwischen 1200 und 1499 (ohne Bullet)
- **Taktik** aus der Lichess-Aufgabensammlung, angepasst an deine Stärke und deine schwachen Motive
- **Partie mit Coach:** Stockfish warnt vor groben Fehlern und weist auf Chancen hin
- **Eigene Partien:** mit Lichess anmelden (OAuth/PKCE, nur Leserechte, Schlüssel nur auf dem Gerät) oder PGN einfügen; der Coach macht aus den Wendepunkten Übungen

Der Fortschritt liegt nur im Browser des Geräts (unter „Fortschritt“ übertragbar). Oberfläche nach Apple HIG
(Tab Bar, Querformat, Tastaturbedienung, ARIA).

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Oberfläche (Handy zuerst, ab 860 px Brett links, Coach rechts) |
| `app.js` | Ablauf: geführte Einheit, Lektionen mit Wiederholung, Taktik, Partie mit Coach, eigene Fehler, Lichess-Auswertung |
| `lichess.js` | Anmeldung (OAuth mit PKCE) und Abruf der eigenen Partien |
| `board.js`, `engine.js`, `explain.js` | Brett, Stockfish im Web Worker, regelbasierte Erklärungen und deutsche Notation |
| `lessons.js` | führt die Pakete zusammen, ordnet Gruppen zu, legt Übersicht (`ORDER`) und Lernweg (`PATH`) fest |
| `lessons/*.js` | Lektionspakete: `basis`, `offen`, `london`, `weiss-e4`, `sizi-drachen`, `sizi-klassisch`, `d4-schwarz`. Format: `lessons/ANLEITUNG.md` |
| `book.json` | Vorberechnet: jede legale Antwort in jeder Lektionsstellung mit Stockfish-Bewertung |
| `openings.json` | Deutsche Eröffnungsnamen (Lichess chess-openings, CC0) |
| `puzzles.json` | Taktikaufgaben aus der Lichess-Datenbank (CC0), 900–2500 |
| `human.json`, `traps.json` | Zugstatistik echter Partien 1200–1499 und daraus Fallen und zu verwertende Vorteile (`type`, `cum`, `punish`, `gain`, `motiv`) |
| `sw.js` | Offline-Betrieb (Netz zuerst, Zwischenspeicher; bei neuen Dateien Version `C` erhöhen und Liste ergänzen) |

## Werkzeuge (`tools/`)

```bash
npm install                                              # Stockfish für die Werkzeuge
npm test                                                 # Tests (ohne Netz, Konten, GPU)
npm run precompute                                       # book.json für alle Lektionen (nach jeder Änderung)
npm run check                                            # prüft alle Lektionen gegen book.json
tools/paket.sh london                                    # ein Paket allein prüfen (STOCKFISH=Pfad zu stockfish/index.js)
node tools/ask.mjs "e4 c5 Nf3"                           # Nachschlagen: was spielen 1200–1500er, was sagt Stockfish (STOCKFISH=…)
node tools/openings.mjs .cache/eco                       # openings.json
uv run --no-project --with zstandard python tools/puzzles.py .cache/puzzle.csv.zst puzzles.json
uv run --no-project --with chess python tools/human.py tree|…   # human.json, traps.json (Schritte siehe Kopf der Datei)
```

`check.mjs` trennt harte Fehler (Exit 1) von Hinweisen. Hinweise bei bewussten Gambits sind in Ordnung
(`gambit:true`: Evans-Gambit, Budapester Gambit).

## Lektionen schreiben

Siehe `lessons/ANLEITUNG.md` und `AGENTS.md`. Neue Pakete in `lessons.js` und `sw.js` eintragen.

## Quellen und Lizenz

Lizenz des Projekts: GPLv3 (siehe `LICENSE`), weil es Stockfish mitliefert.
Stockfish 19 über [stockfish.js](https://github.com/nmrugg/stockfish.js) (GPLv3), [chess.js](https://github.com/jhlywa/chess.js) (BSD-2, `LICENSE-chess.js.txt`),
Aufgaben und Partien von [Lichess](https://database.lichess.org) (CC0), Eröffnungsnamen von
[lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0), Figuren von Colin M. L. Burnett (GPLv2+).
