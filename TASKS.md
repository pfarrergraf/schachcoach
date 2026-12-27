# Schachcoach – Aufgaben

## G1 – Grundgerüst (erledigt 24.12.)

- [x] G1.1 App: Brett, Lektionen mit Wiederholung, Taktik, Partie mit Coach, eigene Fehler, geführte Einheit
- [x] G1.2 21 Lektionen, `book.json`, `openings.json`, `puzzles.json` (7.680 Aufgaben)
- [x] G1.3 Gate: `npm test` und `npm run check`

## S1 – Statistik echter Partien (KAI im Chat)

Ziel: `human.json` (wie Spieler 1200–1500 in häufigen Eröffnungsstellungen ziehen, mit Bewertung) und `traps.json`
(Züge, nach denen der Gegner auf diesem Niveau oft grob fehlgreift). Formate wie in `app.js` › `people()` und `chance()`.

- [x] S1.1 Werkzeug `tools/human.py`: Lichess-Monatsarchiv streamen, Partien 1200–1500 ohne Bullet, Zugbaum bis Halbzug 16
- [x] S1.2 Bewertung aller häufigen Antworten mit Stockfish, `human.json`
- [x] S1.3 `traps.json`: Fehlerquote, Kosten, beste Antwort, typische Widerlegung
- [x] S1.4 Gegenprüfung durch x1 (Codex): 48 → 37 Fallen, Felder cum, type, punish, motiv

## D1 – Oberfläche nach Apple HIG (KAI im Chat)

- [x] D1.1 Entwurf nach HIG (Handy zuerst), alle Grafiken SVG, Prüfung durch x1
- [x] D1.2 Umsetzung ohne Funktionsverlust, Test mit Handy-Ansicht (Aufgabenzeile, Querformat, Tastatur, ARIA)

## O1 – Weitere Eröffnungen

**Ziel:** Repertoire erweitern. Jede neue Eröffnung bekommt eine Hauptvariante (`kind:"main"`) und, wo es eine bekannte,
auf Klubniveau häufige Falle gibt, eine Fallen-Lektion (`set` oder `avoid`) mit zweiter Runde (`alt`). Überblicks-
Lektionen (`level:3`, 8–10 Züge, nur der Plan) für Systeme, die Benjamin erst später vertiefen will.
**Grenzen:** darf nur `lessons.js`, `book.json`, `tests/`, `lanes/status/`, `handoff/` und Häkchen in diesem Abschnitt
ändern. Nie `app.js`, `board.js`, `style.css`, `index.html`, `explain.js` (werden parallel umgebaut). Kein Push, kein
Veröffentlichen, Netz nur für `npm install`.
**Fertig heißt:** `npm run precompute`, `npm test` und `npm run check` grün, keine neuen Hinweise außer an Zügen mit
`gambit:true`; jede neue Lektion hat `group` gesetzt (z. B. „Sizilianisch (Schwarz)“), damit sie gruppiert erscheint.

- [x] O1.1 London-System (Weiß): Hauptvariante gegen …d5/…Sf6/…e6/…c5 und eine Falle
- [x] O1.2 1.e4 e5 mit Schwarz: Spanisch (Morphy-Verteidigung) und Schottisch als Hauptvarianten
- [x] O1.3 1.e4 e5 mit Schwarz: zwei Fallen (z. B. Fishing-Pole gegen Spanisch, Falle gegen das Königsgambit)
- [x] O1.4 Sizilianisch mit Schwarz: Beschleunigter Drache, Hauptvariante und eine Falle
- [x] O1.5 Sizilianisch-Überblick: Najdorf, Drachen, Sweschnikow, Taimanow (je eine `level:3`-Lektion)
- [x] O1.6 Gegen 1.d4 Überblick: Königsindisch, Slawisch, Nimzo-Indisch (je eine `level:3`-Lektion)
- [x] O1.7 Italienisch-Varianten nachziehen: Möller-Angriff/Zweispringer mit 4.d4 aus weißer Sicht, eine Falle

## O2 – Lücken im Repertoire (Benjamin 24.12.)

**Ziel:** Benjamins Repertoire (Weiß: 1.e4 Italienisch und London; Schwarz: Sizilianisch und Königsindisch) gegen das
abdecken, was Gegner um 1300 wirklich spielen, und falsche oder veraltete Lernzüge korrigieren. Grundlage:
`docs/forschung/kommentare-fallen.md` (Vorschläge, Korrekturen, falsche Netz-Fallen), `docs/forschung/grossmeister.md`
und `elite.json`, `human.json`, `traps.json`. Jede Zugfolge mit `node tools/ask.mjs` prüfen, Texte nach
`lessons/ANLEITUNG.md`. Nicht an Repertoire-fremden Gruppen arbeiten.
**Grenzen:** nur `lessons/*.js`, `lessons.js` (Gruppen/`ORDER`/`PATH`), `book.json`, `tests/`, `lanes/status/`, `handoff/`
und Häkchen hier. Nie `app.js`, `board.js`, `style.css`, `index.html`, `explain.js`, `voice.js`, `audio/`. Kein Push.
`book.json` bei Merge-Konflikt: main-Fassung nehmen und `npm run precompute` neu laufen lassen.
**Fertig heißt:** `npm run precompute`, `npm test`, `npm run check` grün, keine neuen Hinweise außer an `gambit:true`.

- [x] O2.1 Italienisch (Weiß): ruhige Linie gegen 3…Sf6 mit 4.d3 (häufigster GM-Zug), Fried Liver mit 8.Ld3 statt Le2 prüfen/umstellen
- [x] O2.2 Italienisch (Weiß): Antworten auf 3…h6 und auf Philidor (2…d6) inkl. Opernpartie-Falle; Petrow kurz
- [x] O2.3 London (Weiß): gegen 2…c5 (GM-Hauptzug) und 2…Lf5; falsche Netz-Falle (c4/Db3 gegen …Lf5) als Warnung
- [x] O2.4 Sizilianisch (Schwarz): gegen Alapin 2.c3 (…Sf6 und …d5), Smith-Morra, Grand Prix (f4), 2.d4 cxd4 3.Dxd4, Rossolimo
- [x] O2.5 entfällt: Königsindisch ist nicht mehr Kern (Benjamin 25.12., stattdessen Slawisch in O3.4)
- [x] O2.6 Korrekturen aus `kommentare-fallen.md` (19 Zeilen) und Warnungen (z. B. Drachen 6…Sg4 Lb5+) in den Repertoire-Gruppen

## E2 – Endspiele, Pläne und Mattbilder (Benjamin 24.12.)

**Ziel:** Pflichtwissen nach `docs/forschung/lehrplan.md`: Endspiele über die 12 Grundstellungen hinaus (Stellungen dort
sind mit der Lichess-Tablebase geprüft), Mittelspielpläne zu Benjamins Strukturen, Mattbilder in den Aufgaben.
**Grenzen:** nur `endspiele.js`, neue Pakete `lessons/plaene-*.js` (+ Eintrag in `lessons.js`), `tools/puzzles.py`,
`puzzles.json`, `book.json`, `tests/`, `lanes/status/`, `handoff/` und Häkchen hier. Nie `app.js`, `board.js`,
`style.css`, `index.html`, `explain.js`, `voice.js`, `audio/`. Kein Push. `book.json` bei Konflikt wie in O2.
**Fertig heißt:** `npm test`, `npm run check` grün; Endspielstellungen gültig (chess.js) und Urteil per Tablebase belegt
(Netz zu tablebase.lichess.ovh erlaubt), neue Lektionen ohne Hinweise außer `gambit:true`.

- [x] E2.1 Bauernendspiele II (Schlüsselfelder, Randbauer, Trébuchet, Dreieck) in `endspiele.js`
- [x] E2.2 Turmendspiele I (kurze Seite, passive Verteidigung, Vancura, Turm gegen Bauer) in `endspiele.js`
- [x] E2.3 Falscher Läufer, ungleichfarbige Läufer, Festungen
- [x] E2.4 Pläne London-Strukturen (5 Lektionen, `lessons/plaene-london.js`)
- [x] E2.5 Pläne Italienisch (5 Lektionen) und Königsindisch/Drachen/Maróczy (je 2–3)
- [x] E2.6 Mattbilder: `tools/puzzles.py` filtert Matt-Themen nicht mehr heraus, dünne Motive (ersticktes Matt, Grundreihe) aufstocken, `puzzles.json` neu

## O3 – Benjamins echtes Repertoire (Benjamin 25.12.)

**Ziel:** Benjamin spielt London (Weiß, dazu etwas 1.e4), Caro-Kann und Sizilianisch (Schwarz), will mit Schwarz gegen 1.d4
künftig Slawisch. Er ist im Caro-Kann gegen den Vorstoß 3.e5 schnell verloren und kennt im London nur Linien ohne frühes
…Db6 (Angriff auf b2). Lektionen dafür vertiefen. Grundlage wie O2; zusätzlich `docs/forschung/kommentare-fallen.md`.
**Grenzen:** wie O2 (nur `lessons/*.js`, `lessons.js` Gruppen/`ORDER`, `book.json`, `tests/`, `lanes/status/`, `handoff/`,
Häkchen hier). Nie App-Module. Kein Push.
**Fertig heißt:** wie O2.

- [x] O3.1 Caro-Kann Vorstoß 3.e5 vertiefen: 3…Lf5 mit 4.Sf3/Short, 4.Sc3 e6 5.g4 (Bayonet), 4.h4, typische Fallen und Pläne (…c5, …Db6, …Se7-f5)
- [x] O3.2 Caro-Kann: Abtausch, Panov 4.c4, Klassisch 4…Lf5, Zweispringer, Fantasy 3.f3 – je Hauptlinie und häufigste Falle
- [x] O3.3 London gegen frühes …c5 und …Db6 (b2-Angriff): alle sinnvollen Antworten, Fallen für beide Seiten
- [x] O3.4 Slawisch (Schwarz): Hauptlinie 4.Sc3 dxc4 bzw. 4…a6, Abtausch, Londoner gegen Slawisch, typische Fallen
- [x] O3.5 Übergänge: wie Slawisch und Caro-Kann ineinander übergehen (Panov → Slawisch/Damengambit-Strukturen, 1.c4 c6, 1.Sf3 d5 2.c4 c6, Londoner Aufbau gegen …c6/…d5), Erkennungsmerkmale und Pläne – Lektionen in eigener Gruppe „Übergänge (Schwarz)“
- [x] O3.6 Typische Muster der ersten Züge mit Schwarz (Caro-Kann/Slawisch): Läufer vor …e6 heraus, …c5-Hebel, …Db6 gegen b2, Springer e7-f5; je kurze Musterlektion mit Falle

## Arbeitsstränge außerhalb der Spuren (KAI mit Agenten, Stand 25.12.)

Jeder Strang läuft auf einem eigenen Branch/Worktree unter `.worktrees/<kennung>`; KAI merged nach Tests nach `main`.
Übergabe und Befehle: [HANDOFF.md](HANDOFF.md).

### A1 – Eigene Partien analysieren (PC, privat)
- [x] A1.1 `tools/meine.py` holen/analyse/aufgaben/profil/bericht/teilen (14.732 Partien, 488 Aufgaben)
- [x] A1.2 Schwarm: 100 Agenten erklären 1.000 Fehlstellungen → `.cache/meine/schwarm/karten.json`, `muster.md`
- [x] A1.3 Profil mit 999 erklärten Karten, Muster und Denkfehlern in der App (`profil.js`)
- [ ] A1.4 (Datei am 25.12. geschickt, Import am Handy noch zu bestätigen) Profil an Benjamin schicken (Datei `.cache/meine/profil.json`) und Import am Handy bestätigen lassen
- [ ] A1.5 Monatlich: neue Partien holen, analysieren, Schwarm nur für neue Fehlstellungen, Profil neu

### L1 – Lernsystem
- [x] L1.1 `lernen.js` (Zugkarten, Sicher-oder-Falle, Musterblitz, Ernstfall-Uhr, Planer nach Minuten) mit Tests
- [x] L1.2 Einbau in die App, Migration des alten Spielstands
- [ ] L1.3 Startzeit < 0,3 s: Lektionspakete nach dem ersten Bild nachladen (größerer Umbau in `app.js`)

### K – Kofferpacken (Linien auswendig)
- [x] K1 Modul `kette.js`, `linien.json`, Recherche `docs/forschung/eroeffnung-auswendig.md`
- [x] K2 Linien Tiefe 18 und strenger; Kernsysteme London (mit …c5/…Db6 vorn), Italienisch, Caro-Kann (Vorstoß zuerst), Slawisch, Beschleunigter Drache; Warum-Fragen je Etappe (x1-geprüft); Einbau in `app.js` (Branch `k2`, 482 Fragen, x1-geprüft)

### B1 – Mein Repertoire (Entscheidungsbaum)
- [x] B1 `repertoire.json` je Farbe mit Abweichungen, Fallen, Übergängen (Transpositionen), `baum.js` mit Ansicht und Sparring, x1-geprüft; Einbau in `app.js` nach `docs/baum.md` (Branch `k2`, Lücken standardmäßig an)

### G1 – Engine
- [x] G1.1 Neuester Stockfish (dev 20261224, avx512icl) nativ für alle Werkzeuge, `tools/engine.mjs`
- [x] G1.2 Browser: Wahl „Voll“ (NNUE, 99 MB in Teilen) mit Ladefortschritt (`engine.js`)
- [ ] G1.3 Auswahl Schnell/Voll in den Einstellungen der App anbieten (`app.js`, Ton-/Einstellungs-Sheet)
- [ ] G1.4 `book.json` mit nativer Engine Tiefe 20 neu rechnen, wenn die Spuren ruhen; danach `check.mjs`-Befunde (z. B. `sweschnikow-falle` Lg7) prüfen

### T1 – Stimme
- [x] T1.1 Stimme B (Qwen3-TTS, AAC) für alle festen Texte, Whisper-geprüft; einzige Stimme der App (keine Gerätestimme, kein Piper)
- [ ] T1.2 Wiedergabe auf einem echten iPhone prüfen
- [x] T1.3 Neue Texte (Lektionen seit 24.12., Kofferpacken-Fragen, Nebenvarianten) vertont; später inkrementell nach Hash (AGENTS.md)

### M – Zusammenführung mit der Cloud-Sitzung
- [x] M1/M2 GitHub-Stand und Cloud-Neuerungen bis 4b700a7 eingearbeitet
- [x] M3 Cloud-Commits 639afc5…60f7998 (Lichess-Import im Browser, persönlicher Plan, Mattprüfung, schnelle Auswertung) einarbeiten (läuft, Branch `m3`)

### R – Veröffentlichen
- [x] R1 Stand c17c5c1 gemergt, Tests grün, Browser-Test (25.12. nachts); Rest folgt mit K2, B1, T1
- [x] R2 Push c17c5c1 mit Benjamins Ja, Live-Seite geprüft (25.12.); nächster Push nach K2, B1, T1
- [ ] R3 Echtes iPhone: Laden, Ton, Cache, Lichess-Anmeldung, Profil-Import

### V1 – Nebenvarianten und Fallen wie im Schachbuch (Benjamin 25.12.)
- [x] V1.1 Format `v` an Lektionsknoten, Prüfung in `check.mjs`, Doku in `lessons/ANLEITUNG.md`
- [x] V1.2 `varianten.json` automatisch aus Statistik, Großmeistern, Repertoire-Notizen und Stockfish (Repertoire-Gruppen vollständig)
- [x] V1.3 Chips „Nebenvarianten“ mit Animation und Rückkehr, Buch-Sätze („Andere Linie: …, wir spielen aber …“), „Was wäre wenn?“ (Branch `v1`, x1 hat 40 Texte geprüft, Befunde eingearbeitet)
- [ ] V1.4 Danach in den Spuren: handgeschriebene `v`-Einträge für die wichtigsten Stellen der Repertoire-Lektionen

### Z – „Zeig mir“: Folgen zum Zuschauen (Benjamin 25.12.)
- [x] Z1 Modul `folgen.js` (Daten und Abspieler), 9 Folgen: 6 London, 2 Caro-Kann, 1 Sizilianisch; Einbau unter Eröffnungen, Test `tests/folgen.test.mjs`
- [x] Z3 Bewertungsleiste neben dem Brett, Zeichen am Zielfeld, alle Züge und Sätze gegen Stockfish nachgeprüft, Zugnummern im Kofferpacken je Zugpaar (26.12.)
- [x] Z4 `tools/film.mjs`: Folgen als hochkante Videos mit Stimme
- [x] Z6 100 Drehbücher in zwei Büchern (London-System 52, Caro-Kann 48), langsameres Tempo, Notationszeile, Test `tests/filme.test.mjs` (27.12.)
- [ ] Z7 Gezeigte Widerlegungen aller Lektionen (`w`, zweiter Eintrag) ganz mit Stockfish prüfen: `check.mjs` prüft nur den ersten Zug. Bei den Videos fielen zwei Lektionen auf, in denen beide Seiten danach patzten (behoben)
- [x] Z8 Kapitel „Caro-Kann: Vorstoß“ als Probe in voller Tiefe: 10 Fallenmuster mit Zwillingen, Spiel mit beiden Farben, 9 Hauptwege, Prüfstellungen, 4 Partien (docs/kapitel.md)
- [ ] Z9 Gefällt das Probekapitel: London, dann Slawisch nach demselben Muster
- [ ] Z5 Kanal für die Videos (Name, Konto und Freigabe durch Benjamin)
- [ ] Z2 Weitere Folgen nach Benjamins Rückmeldung (Schwarz gegen 1.d4, London gegen …g6)
