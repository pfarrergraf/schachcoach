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
- **Coach mit Stimme** (Schalter „Ton“, Tempo 0,8 bis 1,7): eine einzige Männerstimme aus vorab erzeugten Clips (`audio/`), auch offline; fehlt ein Clip, bleibt der Coach stumm
- **Geführte Einheit** (5, 15 oder 30 Minuten), unterbrechbar: Taktik, Partieblick, eigene Fehler, Wiederholung, neue Lektion, Endspiel, Partie
- **Eröffnungen und Fallen**, die der Coach Zug für Zug mit dir bespricht, Falsches wird auf dem Brett widerlegt
- **Chancen nach Statistik** (`traps.json`): gezählt aus rund 1,64 Mio. Lichess-Partien zwischen 1200 und 1499 (ohne Bullet)
- **Taktik** aus der Lichess-Aufgabensammlung, angepasst an deine Stärke und deine schwachen Motive
- **Partie mit Begleitcoach** (Begleiten, Anstoßen, Still): warnt ohne die Lösung zu verraten, erinnert gestuft an die Eröffnung, meldet Chancen und nennt Pläne; wer kritische Stellen allein löst, bekommt automatisch weniger Hilfe
- **Partieblick** (Reiter Taktik): echte Züge aus der Statistik beurteilen, sicher oder Fehler?
- **12 Endspiel-Grundstellungen** (Reiter Taktik) gegen Stockfish
- **Erklärung nach jedem Zug:** warum der Zug richtig ist, welche gleich gut sind, die nächsten Züge mit Grund, was verlockende andere Züge kostet; drei Urteile („Genau“, „Geht, aber es gab mehr“, „Fehler“); „Eigene Idee prüfen“ für jeden anderen Zug
- **Blickschule** (Reiter Taktik): vier Fragen nach jedem Gegnerzug, zum Zuschauen, geführt oder frei mit Uhr
- **Eröffnungsbegleiter** im Sparring (Pilot: Londoner System gegen frühes …c5): was der Gegnerzug bedeutet, die Linie dagegen, Drohung, Pläne
- **Faustregeln mit Bedingungen:** erkennt den Gedanken hinter einem Zug (zum Beispiel Abtausch mit Mehrbauer) und zeigt, wann die Regel gilt und was hier herauskommt
- **Kompetenzen, Kur und Prüfung** (Fortschritt): Messung in Übung, Prüfung und eigenen Partien, getrennt ausgewiesen
- **Eigene Partien:** mit Lichess anmelden (OAuth/PKCE, nur Leserechte, Schlüssel nur auf dem Gerät); alle Partien werden importiert, bei jedem Start kommen neue dazu, die Auswertung läuft im Hintergrund. Oder PGN einfügen; der Coach macht aus den Wendepunkten Übungen

Der Fortschritt liegt nur im Browser des Geräts (unter „Fortschritt“ übertragbar). Oberfläche nach Apple HIG
(Tab Bar, Querformat, Tastaturbedienung, ARIA).

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Oberfläche (Handy zuerst, ab 860 px Brett links, Coach rechts) |
| `app.js` | Ablauf: geführte Einheit, Lektionen mit Wiederholung, Taktik, Partie mit Coach, eigene Fehler, Lichess-Auswertung |
| `lichess.js` | Anmeldung (OAuth mit PKCE) und Abruf der eigenen Partien |
| `muster.js` | Ordnet jeden Fehlzug nach festen Regeln einer Fehlerart zu |
| `meine.js` | Verdichtet alle ausgewerteten Partien zu Fehlerarten, Tempo, verspielten Gewinnstellungen und Eröffnungen |
| `profil.js` | Vom PC übernommenes Spielerprofil (Erklärkarten, Denkfehler, Muster); hat Vorrang vor der Browser-Auswertung |
| `matt.js` | Mattprüfung: Zufallsstellungen, Zug- und Zeitlimits für sechs Grundmatts |
| `plan.js`, `plan.bin` | Persönlicher Plan mit bis zu 200 Schritten, verschlüsselt; öffnet sich nur mit dem persönlichen Link |
| `partien.js` | Speicher aller Lichess-Partien (IndexedDB), Abgleich bei jedem Start, Auswertung im Hintergrund |
| `coach.js`, `saetze.js`, `endspiele.js` | Begleitcoach: Auslöser (reine Funktionen), fester Satzvorrat, Endspiel-Grundstellungen |
| `voice.js`, `audio/` | Stimme: Clips in Paketen (`audio/index.json`, `audio/*.bin`), keine Gerätestimme |
| `board.js`, `engine.js`, `explain.js` | Brett, Stockfish im Web Worker, regelbasierte Erklärungen und deutsche Notation |
| `lessons.js` | führt die Pakete zusammen, ordnet Gruppen zu, legt Übersicht (`ORDER`) und Lernweg (`PATH`) fest |
| `lessons/*.js` | Lektionspakete: `basis`, `offen`, `london`, `weiss-e4`, `sizi-drachen`, `sizi-klassisch`, `d4-schwarz`. Format: `lessons/ANLEITUNG.md` |
| `book.json` | Vorberechnet: jede legale Antwort in jeder Lektionsstellung mit Stockfish-Bewertung |
| `openings.json` | Deutsche Eröffnungsnamen (Lichess chess-openings, CC0) |
| `puzzles.json` | Taktikaufgaben aus der Lichess-Datenbank (CC0), 900–2500 |
| `human.json`, `traps.json` | Zugstatistik echter Partien 1200–1499 und daraus Fallen und zu verwertende Vorteile (`type`, `cum`, `punish`, `gain`, `motiv`) |
| `kompetenz.js`, `diagnose.js`, `transfer.js` | Kompetenzmodell, Ursache eines Fehlers, Kur und Prüfung (`docs/kompetenz.md`) |
| `widerlegung.js` | Begründung, Urteil, Widerlegung als Folge, Rangliste, Denkimpuls (`docs/widerlegung.md`) |
| `faustregeln.js` | Katalog der Faustregeln, Abwicklung, Anwendung (`docs/faustregeln.md`) |
| `blickschule.js`, `blickschule.json` | Blickschule mit geprüften Stellungen (`docs/blickschule.md`) |
| `begleiter.js`, `begleiter.json` | Eröffnungsbegleiter (`docs/begleiter.md`) |
| `warum.js`, `warum.json` | Geprüfte Einträge „warum dieser Zug, warum nicht die anderen“ (`docs/warum.md`) |
| `kontrast.json`, `pruef.json`, `wider-wert.json` | Übungspaare, Prüfaufgaben, Belege der Widerlegungen |
| `sw.js` | Offline-Betrieb (Netz zuerst, Zwischenspeicher; bei neuen Dateien Version `C` erhöhen und Liste ergänzen) |

## Werkzeuge (`tools/`)

```bash
npm install                                              # Stockfish für die Werkzeuge
npm test                                                 # Tests (ohne Netz, Konten, GPU)
npm run precompute                                       # book.json für alle Lektionen (nach jeder Änderung); nativ Tiefe 20, --depth=N --time=ms --workers=N
npm run check                                            # prüft alle Lektionen gegen book.json
tools/paket.sh london                                    # ein Paket allein prüfen
node tools/ask.mjs "e4 c5 Nf3"                           # Nachschlagen: was spielen 1200–1500er, was sagt Stockfish (Tiefe 22, D=…)
node tools/openings.mjs .cache/eco                       # openings.json
uv run --no-project --with zstandard python tools/puzzles.py .cache/puzzle.csv.zst puzzles.json
uv run --no-project --with chess python tools/human.py tree|…   # human.json, traps.json (Schritte siehe Kopf der Datei)
node tools/stimme.mjs texte.json roh.json                # alle festen Coach-Texte -> {paket:{hash:gesprochener Text}}
python tools/tts/serie.py b                              # Clips mit Qwen3-TTS, Whisper-geprüft (Ablauf: AGENTS.md, „Stimme und Begleitcoach“)
node tools/pakete.mjs texte.json <cache>/b/m4a           # Clips bündeln -> audio/*.bin, audio/index.json
```

`check.mjs` trennt harte Fehler (Exit 1) von Hinweisen. Hinweise bei bewussten Gambits sind in Ordnung
(`gambit:true`: Evans-Gambit, Budapester Gambit). Ab ±4 Bauern zählen Bewertungsunterschiede nur zu 30 %, weil das große Netz Gewinnstellungen höher bewertet.

## Engine

**Werkzeuge** (`tools/engine.mjs`, benutzt von `precompute.mjs`, `ask.mjs`, `paket.sh`; `human.py` nimmt denselben Pfad): ein nativer Stockfish für diese CPU liegt in
`.cache/engines/stockfish` (git-ignoriert; Worktrees finden den im Haupt-Checkout mit). Bauen in WSL2: `tools/engine-bauen.sh [Tag-oder-Commit]`
(Stand: Entwicklungsstand dev-20261224-eddeb1ef, `x86-64-avx512icl`, Profil-Build; `stockfish-sf19` daneben zum Vergleich). Suchreihenfolge: `$STOCKFISH`
(Programm, oder `…/stockfish/index.js` für das npm-Paket) → `.cache/engines/stockfish` → npm-Paket (WASM lite, Tiefe 12; Rückfall in Spur-Worktrees und unter Windows).
Ein Linux-Build läuft nur unter Linux/WSL2 (`wsl.exe -e …`); `node tools/engine-teilen.mjs` erzeugt `engine/voll/` neu.

**Browser** (`engine.js`): „Schnell“ = Stockfish 19 lite (2 MB, immer im Cache). „Voll“ = Stockfish 19 mit großem NNUE-Netz (stockfish.js 19.0.2, Einzel-Thread, ~99 MB WASM,
`engine/voll/`, in 6 Teilen zu 16 MiB wegen der 100-MB-Grenze von GitHub; `node tools/engine-teilen.mjs` erzeugt sie aus `node_modules`). Geladen wird erst nach Wahl
(`setEngine('full')`, Fortschritt in Bytes per `loadProgress`, Teile geprüft per SHA-256 und fortsetzbar), danach liegen die Teile im Cache `sc-engine` (von `sw.js` nie gelöscht)
und laufen offline; `getEngine()`, `engines()` für die Oberfläche. Schlägt Voll beim Start fehl, springt die App auf Schnell zurück.

*Mehr-Thread-Fassung geprüft, nicht übernommen:* Sie braucht Cross-Origin-Isolation; ein Service Worker kann COOP/COEP nachrüsten (funktioniert, wirksam ab dem zweiten Aufruf; Bilder, Ton und
Lichess-CORS blieben heil). Aber 8 Threads rechnen zwar 8x so viele Knoten pro Sekunde, kamen in 0,3 bis 8 s aber höchstens eine Zugtiefe weiter als ein Thread, und die zweite WASM wären
nochmal 99 MB im Repo.

## Lektionen schreiben

Siehe `lessons/ANLEITUNG.md` und `AGENTS.md`. Neue Pakete in `lessons.js` und `sw.js` eintragen.

## Quellen und Lizenz

Stimme: künstlich erzeugt mit Qwen3-TTS (Apache 2.0).

Lizenz des Projekts: GPLv3 (siehe `LICENSE`), weil es Stockfish mitliefert.
Stockfish 19 über [stockfish.js](https://github.com/nmrugg/stockfish.js) (GPLv3), [chess.js](https://github.com/jhlywa/chess.js) (BSD-2, `LICENSE-chess.js.txt`),
Aufgaben und Partien von [Lichess](https://database.lichess.org) (CC0), Eröffnungsnamen von
[lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0), Figuren von Colin M. L. Burnett (GPLv2+).
