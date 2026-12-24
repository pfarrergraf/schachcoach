# Schachcoach

Persönlicher Schachtrainer als Web-App (Handy zuerst, auch PC). Läuft komplett im Browser und offline,
ohne KI-Aufrufe: Stockfish 19 (WASM) rechnet auf dem Gerät, alle Lektionsantworten sind vorberechnet.
Ziel: von ca. 1200–1400 (Lichess Blitz/Bullet) auf 2000.

## Starten

```powershell
cd C:\ai\Schachcoach
py -3 -m http.server 8765 --bind 127.0.0.1   # dann http://127.0.0.1:8765
```

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Oberfläche (Handy zuerst, ab 860 px Brett links, Coach rechts) |
| `app.js` | Ablauf: geführte Einheit (5/15/30 Min.), Lektionen mit Wiederholung, Taktik, Partie mit Coach, eigene Fehler |
| `board.js` | Brett: Tippen oder Ziehen, Pfeile, Markierungen, Umwandlung |
| `engine.js` | Stockfish im Web Worker |
| `explain.js` | Regelbasierte Erklärungen (Gabel, Materialgewinn, Matt), deutsche Notation, Sprachausgabe |
| `lessons.js` | 21 Lektionen: Hauptvarianten, Fallen stellen, Fallen meiden, je mit zweiter Runde |
| `book.json` | Vorberechnet: jede legale Antwort in jeder Lektionsstellung mit Stockfish-Bewertung |
| `openings.json` | Eröffnungsnamen (Lichess chess-openings, CC0) |
| `puzzles.json` | Taktikaufgaben aus der Lichess-Datenbank (CC0), 900–2500 |
| `human.json`, `traps.json` | **fehlt noch**: Zugstatistik echter Partien 1200–1500 und daraus Fallen mit Fehlerquote |

## Werkzeuge (`tools/`)

```bash
node tools/openings.mjs .cache/eco                       # openings.json
node tools/precompute.mjs <stockfish>/package/index.js   # book.json (nach jeder Lektionsänderung)
node tools/check.mjs                                     # prüft alle Lektionen gegen book.json
uv run --no-project --with zstandard python tools/puzzles.py .cache/puzzle.csv.zst puzzles.json
```

`check.mjs` meldet derzeit 4 gewollte Befunde: Evans-Gambit (b4) und Budapester Gambit (e5) sind
objektiv etwas schwächer als der beste Zug, Greco erlaubt Se5 als Alternative.

## Nächste Schritte

1. `human.json`/`traps.json` aus einem Lichess-Monatsarchiv (database.lichess.org) bauen: je Stellung,
   wie Spieler 1200–1500 antworten; Fallen = Zug, nach dem ≥ X % grob fehlgreifen.
2. Weitere Eröffnungen: London, 1.e4 e5 mit Schwarz vertiefen, Sizilianisch (mehrere Systeme), Antworten
   auf 1.d4 – erst alle kurz zeigen, dann „Vertiefen“ wählen.
3. Eigene Lichess-Partien (PfGraf) automatisch holen; heute nur per PGN-Einfügen.
4. Veröffentlichen als GitHub Pages (öffentliches Repo) – nur nach Freigabe.

## Lizenzen

Stockfish (GPLv3, `engine/LICENSE-GPLv3.txt`) – damit steht das ganze Projekt unter GPLv3.
Lichess-Daten und Eröffnungsnamen CC0, Figuren „cburnett“ (Colin M. L. Burnett, GPLv2+), chess.js (BSD-2).
