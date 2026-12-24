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
- [ ] O2.5 Königsindisch (Schwarz): gegen London/Trompowsky/Colle-Aufbauten, Vier-Bauern-Angriff kurz
- [ ] O2.6 Korrekturen aus `kommentare-fallen.md` (19 Zeilen) und Warnungen (z. B. Drachen 6…Sg4 Lb5+) in den Repertoire-Gruppen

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
- [ ] E2.5 Pläne Italienisch (5 Lektionen) und Königsindisch/Drachen/Maróczy (je 2–3)
- [ ] E2.6 Mattbilder: `tools/puzzles.py` filtert Matt-Themen nicht mehr heraus, dünne Motive (ersticktes Matt, Grundreihe) aufstocken, `puzzles.json` neu

## O3 – Benjamins echtes Repertoire (Benjamin 25.12.)

**Ziel:** Benjamin spielt London (Weiß, dazu etwas 1.e4), Caro-Kann und Sizilianisch (Schwarz), will mit Schwarz gegen 1.d4
künftig Slawisch. Er ist im Caro-Kann gegen den Vorstoß 3.e5 schnell verloren und kennt im London nur Linien ohne frühes
…Db6 (Angriff auf b2). Lektionen dafür vertiefen. Grundlage wie O2; zusätzlich `docs/forschung/kommentare-fallen.md`.
**Grenzen:** wie O2 (nur `lessons/*.js`, `lessons.js` Gruppen/`ORDER`, `book.json`, `tests/`, `lanes/status/`, `handoff/`,
Häkchen hier). Nie App-Module. Kein Push.
**Fertig heißt:** wie O2.

- [ ] O3.1 Caro-Kann Vorstoß 3.e5 vertiefen: 3…Lf5 mit 4.Sf3/Short, 4.Sc3 e6 5.g4 (Bayonet), 4.h4, typische Fallen und Pläne (…c5, …Db6, …Se7-f5)
- [ ] O3.2 Caro-Kann: Abtausch, Panov 4.c4, Klassisch 4…Lf5, Zweispringer, Fantasy 3.f3 – je Hauptlinie und häufigste Falle
- [ ] O3.3 London gegen frühes …c5 und …Db6 (b2-Angriff): alle sinnvollen Antworten, Fallen für beide Seiten
- [ ] O3.4 Slawisch (Schwarz): Hauptlinie 4.Sc3 dxc4 bzw. 4…a6, Abtausch, Londoner gegen Slawisch, typische Fallen
- [ ] O3.5 Übergänge: wie Slawisch und Caro-Kann ineinander übergehen (Panov → Slawisch/Damengambit-Strukturen, 1.c4 c6, 1.Sf3 d5 2.c4 c6, Londoner Aufbau gegen …c6/…d5), Erkennungsmerkmale und Pläne – Lektionen in eigener Gruppe „Übergänge (Schwarz)“
- [ ] O3.6 Typische Muster der ersten Züge mit Schwarz (Caro-Kann/Slawisch): Läufer vor …e6 heraus, …c5-Hebel, …Db6 gegen b2, Springer e7-f5; je kurze Musterlektion mit Falle
