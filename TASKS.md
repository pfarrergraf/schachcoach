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
- [x] Z7 (erledigt mit PW.1 und PW.2, 28.12.) Gezeigte Widerlegungen aller Lektionen (`w`, zweiter Eintrag) ganz mit Stockfish prüfen: `check.mjs` prüft nur den ersten Zug. Bei den Videos fielen zwei Lektionen auf, in denen beide Seiten danach patzten (behoben)
- [x] Z8 Kapitel „Caro-Kann: Vorstoß“ als Probe in voller Tiefe: 10 Fallenmuster mit Zwillingen, Spiel mit beiden Farben, 9 Hauptwege, Prüfstellungen, 4 Partien (docs/kapitel.md)
- [ ] Z9 Gefällt das Probekapitel: London, dann Slawisch nach demselben Muster
- [ ] Z5 Kanal für die Videos (Name, Konto und Freigabe durch Benjamin)
- [ ] Z2 Weitere Folgen nach Benjamins Rückmeldung (Schwarz gegen 1.d4, London gegen …g6)

## Schachcoach 2500, Stufe 1 (Eigentümer 27.12.)

Auftrag und Plan: [docs/vision-2500/AUFTRAG.md](docs/vision-2500/AUFTRAG.md), [docs/vision-2500/PLAN.md](docs/vision-2500/PLAN.md).
Jede Spur liest beide zuerst. KM, PW und OS laufen gleichzeitig; TE startet der Integrator, wenn KM und PW auf `main` sind.
Die Module der App (Liste `shared_files` in `.lanes/config.toml`) sind lesbar, aber nur der Integrator ändert sie.
Braucht eine Spur dort eine Änderung, beschreibt sie sie im Beiblatt unter `wiring`. Für alle gilt: kein Push, kein
Veröffentlichen, keine GPU, keine persönlichen Daten in Dateien des Repositorys, Schwellen als benannte Konstanten.

## KM – Kompetenzmodell, Diagnose, Transfer (reine Module)

**Ziel:** Die drei Module aus PLAN.md, Abschnitte 2 bis 5, als reine Funktionen mit Tests: Belege je Kompetenz mit
Unsicherheit, Hypothesen zur Ursache eines Fehlers, Kur, Prüfung und Status einer Schwäche, Empfehlung für den Planer.
Maßgeblich sind der Datenvertrag (PLAN.md, Abschnitt 1) und die Tabellen in den Abschnitten 3 bis 5.
**Grenzen:** nur neue Dateien `kompetenz.js`, `diagnose.js`, `transfer.js`, `tests/kompetenz*.mjs`,
`tests/diagnose*.mjs`, `tests/transfer*.mjs`, `docs/kompetenz.md`, dazu `lanes/status/`, `handoff/` und Häkchen hier.
Keine andere Datei ändern, kein Zugriff auf DOM, `localStorage` oder IndexedDB in den Modulen, keine neuen
Abhängigkeiten. Solange `kontrast.json` und `pruef.json` fehlen, arbeiten die Tests mit kleinen eigenen Beispieldaten
im Format aus PLAN.md, Abschnitt 5.
**Fertig heißt:** `npm test` und `npm run check` grün; jede Abnahme aus PLAN.md, Abschnitt 6 (KM.1 bis KM.6) ist durch
einen Test belegt; Zufall in Tests nur mit festem Startwert.

- [x] KM.1 `kompetenz.js`: zehn Kompetenzen, Zuordnung von Fehlerarten, Kartenarten und Aufgabenthemen, Modell v1 mit drei Kanälen, `stand()`, `rang()`, höchstens zwei Kuren
- [x] KM.2 Vergleich zweier Zählungen (bedingter Binomialtest) und Simulation von vier Lernertypen
- [x] KM.3 `diagnose.js`: Ursachen nach Tabelle mit Partie als Kontext, `unbekannt` ohne Daten, Selbstauskunft, Zählung
- [x] KM.4 `transfer.js`: Kur aus fünf Formen, Prüfung ziehen und werten (24 Paare, Mindestzahl je Klasse, kein Paar zweimal), Status mit `hinweis` und `rueckfall`
- [x] KM.5 `empfehlung(modell, minuten)` als Planschritte für 5, 15, 30, 45, 60 und 90 Minuten; Test ruft `plane` aus `lernen.js` damit auf
- [x] KM.6 `docs/kompetenz.md`: Formate mit Version, Regeln, jede Konstante mit Begründung, Liste der Einhängepunkte für TE

## PW – Prüfwerkzeuge und geprüfte Stellungen

**Ziel:** Jede gezeigte Widerlegung ist über die ganze Zugfolge mit Stockfish belegt (bisher Z7), und es gibt geprüfte
Übungspaare und eine davon getrennte Prüfdatei nach PLAN.md, Abschnitt 5.
**Grenzen:** nur `tools/` (neue Werkzeuge, `check.mjs`), neue Wertedateien in der Wurzel (`wider-wert.json`,
`kontrast.json`, `pruef.json`, Belegwerte dazu), `lessons/*.js`, `book.json`, `tests/`, `lanes/status/`, `handoff/` und
Häkchen hier. Rechnen nur über `tools/engine.mjs` mit nativem Stockfish, höchstens 16 Fäden. Netz nur für
`npm install` und für die Lichess-Aufgabentabelle (database.lichess.org, CC0); Rohdaten nach `/tmp/schachcoach-pw/`,
nie ins Repository. Lektionstexte nur dort ändern, wo PW.1 einen Fehler belegt, nach AGENTS.md „Widerlegungen ehrlich
zeigen“. `book.json` bei Konflikt: Fassung von `main` nehmen, `npm run precompute` neu.
**Fertig heißt:** `npm run precompute`, `npm test`, `npm run check` grün; das Gate rechnet nichts neu, es liest die
Wertedateien und meldet fehlende Werte als Fehler; Abnahmen PW.1 bis PW.4 aus PLAN.md, Abschnitt 6. PW.1 und PW.2
gehen zusammen nach `main`.

- [x] PW.1 Werkzeug rechnet jede Stellung aller Widerlegungen vor (`wider-wert.json`), `check.mjs` prüft damit jeden Zug des Bestrafenden (höchstens 60 cp Verlust gegenüber dem besten)
- [x] PW.2 Belegte Fehler in den Lektionen beheben; Liste der Folgen mit schwächerer Verteidigung in den Statusbericht
- [x] PW.3 `tools/kontrast.mjs`: `kontrast.json` und `pruef.json` aus Lichess-Aufgaben, die nicht in `puzzles.json` stehen, jede Angabe mit Tiefe 20 belegt
- [x] PW.4 Test der Trennung (Aufgabe, Partie, Stellung) und der Anteile von Schlagzug und Schach je Urteilsklasse

## OS – Offenes Projekt: Schutz, Lizenzen, Beitragsregeln

**Ziel:** Grundlagen dafür, dass andere beitragen können und nichts Persönliches öffentlich steht, nach PLAN.md,
Abschnitt 6 (OS.1 bis OS.5).
**Grenzen:** nur neue Dateien `docs/vision-2500/datenschutz.md`, `docs/lizenzen.md`, `docs/architektur.md`,
`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `lessons/VORLAGE.md`, Entwürfe unter
`docs/vision-2500/github/`, dazu `lanes/status/`, `handoff/` und Häkchen hier. Nichts unter `.github/`, keine
bestehende Datei ändern, nichts löschen. Fundstellen persönlicher Angaben ohne die Werte selbst nennen. Lizenzen nur
aus Dateien des Repositorys belegen; was sich so nicht klären lässt, als offen markieren. Für den CI-Entwurf gelten
Pfadfilter, Abbruch älterer Läufe, Cache und kurze Aufbewahrung von Artefakten. Kein Netz.
**Fertig heißt:** `npm test` und `npm run check` grün; die fünf Abnahmen aus PLAN.md belegt; alle Texte deutsch und in
Klartext.

- [x] OS.1 Fundliste zum Datenschutz über alle versionierten Dateien, je Fund ein Vorschlag (stehen lassen, neutral fassen, entfernen)
- [x] OS.2 Lizenzverzeichnis: Daten, Modelle, Bibliotheken, Figuren, Stimmen
- [x] OS.3 Architekturübersicht: jedes Modul der Wurzel mit Aufgabe, Exporten und Speicher
- [x] OS.4 `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, Vorlage für Lektion und Aufgabe
- [x] OS.5 Entwürfe für Issue-Vorlagen, PR-Vorlage und CI (`npm test`, `npm run check`)

## TE – Einbau des ersten Kreislaufs

**Ziel:** Der Kreislauf „Kontrolle vor dem Zug“ läuft in der App: Fehlerkarte fragt nach der Ursache, Fortschritt
zeigt das Kompetenzprofil mit Bereich und Datenmenge, Heute bekommt Schritte aus der Empfehlung, Kur und Prüfung sind
spielbar, die Messung hält Ausgangswert und Verlauf fest. Einhängepunkte: `docs/kompetenz.md`.
**Grenzen:** `app.js`, `lernen.js`, `partien.js`, `meine.js`, `index.html`, `style.css`, `sw.js`, `saetze.js`,
`tests/`, `docs/`, `lanes/status/`, `handoff/` und Häkchen hier; der Integrator nimmt diese Dateien vor dem Start aus
`shared_files`. Schmale Aufrufe, kein Umbau bestehender Abläufe, Oberfläche nach Apple HIG mit vorhandenen
Bausteinen, Grafiken als SVG. `speak` und `norm` nicht ändern. Persönliche Diagnosetexte bleiben stumm. Kein
Nachvertonen, kein Push.
**Reihenfolge:** KM liegt auf `main`. TE.1, TE.2, TE.3, TE.5, TE.6 und aus TE.4 die Frage zur Ursache und die Kur
brauchen PW nicht. Die Prüfung aus TE.4 und TE.7 erst, wenn `kontrast.json` und `pruef.json` auf `main` liegen (PW.3);
bis dahin mit den Testdaten aus `tests/` arbeiten. Nie eine Datei in `sw.js` eintragen, die es auf `main` nicht gibt.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen TE.1 bis TE.7 aus PLAN.md, Abschnitt 6; alter Stand und
alter Export laden verlustfrei. Danach prüft der Integrator im Browser, dann der Eigentümer am Gerät.

- [x] TE.1 Antwortprotokoll mit Karte, Tipp, Fehlversuchen und Kompetenz; Stand Version 2 mit Migration, auch für Export und Import
- [x] TE.2 Je neu ausgewerteter Partie Fehler je Art und Zahl eigener Züge speichern; alte Partien nähern und als ungenau markieren
- [x] TE.3 Fortschritt: Kompetenzprofil mit Bereich und Datenmenge, unter der Mindestmenge keine Einstufung
- [x] TE.4 Fehlerkarte mit Frage zur Ursache; Kur und Prüfung als Ablauf; feste Sätze in `saetze.js`
- [x] TE.5 Heute: Schritte aus `empfehlung` in den Tagesplan
- [x] TE.6 Messung: Verlauf je Woche und Bedenkzeitklasse, fester Ausgangswert, Minuten je Kompetenz; Profil vom PC hat Vorrang
- [x] TE.7 Neue Dateien in `sw.js`; `pruef.json` erst zur Prüfung laden
- [x] TE.8 Warum und Plan nach jeder Zugfrage (Eigentümer 28.12., PLAN.md Abschnitt 14): In der Wiederholung zeigt die Zugkarte nach jeder Antwort, richtig wie falsch, die Erklärung der Lektion (`t`), die Idee der Lektion und die nächsten zwei eigenen Züge. „Richtig.“ allein gibt es nicht mehr. Dasselbe in Kofferpacken und Sparring, soweit `app.js` die Texte hat; was eine Änderung in `kette.js` oder `baum.js` braucht, unter `wiring` melden
- [x] TE.9 Falscher Zug ohne `w`-Text: Stockfish im Browser zeigt die Widerlegung auf dem Brett wie in der Lektion, dazu ein Satz aus `explain.js`, was der Zug kostet. Kostet er unter 50 cp: „Spielbar. Das Repertoire nimmt …“ mit der Erklärung. Nie „bester Zug“ behaupten, wenn Stockfish einen anderen höher wertet
- [x] TE.10 `warum.json` aus dem Abschnitt WA einhängen, sobald die Datei auf `main` liegt: ihre Einträge (`warum`, `nicht`, `plan`) gehen vor `t`; Eintrag in `sw.js` erst dann

## Blickschule und Eröffnungsbegleiter (Eigentümer 28.12.)

Plan: [docs/vision-2500/PLAN.md](docs/vision-2500/PLAN.md), Abschnitt 13. BS und LB laufen gleichzeitig und legen nur
neue Dateien an. GL startet der Integrator, wenn beide auf `main` sind, BE, wenn TE und GL auf `main` sind. Für alle
gilt: kein Push, kein Veröffentlichen, keine GPU, kein Nachvertonen, keine persönlichen Daten und keine Namen in
Dateien des Repositorys, Schwellen als benannte Konstanten. Begleitung nie für laufende Partien gegen Menschen.
Engine: `STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 16 Fäden. Lichess-Aufgaben (CC0):
`$HOME/.local/share/schachcoach/puzzle.csv`. Kein Warten auf den Integrator, solange ein anderer Punkt des
Abschnitts geht (AGENTS.md, „Spuren“).

## BS – Blickschule (reines Modul und geprüfte Stellungen)

**Ziel:** Die Routine aus PLAN.md, Abschnitt 13.1, als reines Modul mit geprüften Stellungen: vier Schritte nach jedem
Gegnerzug, drei Formen (Zuschauen, Geführt, Frei), drei gleich große Klassen (`drohung`, `chance`, `ruhig`).
**Grenzen:** nur neue Dateien `blickschule.js`, `blickschule.json`, `blickschule-wert.json`, `tools/blickschule.mjs`,
`tests/blickschule*.mjs`, `docs/blickschule.md`, dazu `lanes/status/`, `handoff/` und Häkchen hier. Keine andere
Datei ändern, kein DOM, kein Speicherzugriff im Modul, keine neuen Abhängigkeiten. Sätze nur aus festen Bausteinen,
die ein Test gegen das Brett prüft; die Bausteine stehen bis zum Einbau im Modul. Lässt sich eine Klasse aus den
Quellen nicht ausgeglichen füllen: Pilot mit mindestens 20 Stellungen je Klasse liefern und den Befund in den
Statusbericht schreiben, nicht warten.
**Fertig heißt:** `npm test` und `npm run check` grün; das Gate rechnet nichts neu, es liest die Wertedatei; Abnahmen
BS.1 bis BS.5 aus PLAN.md, Abschnitt 13.3; Zufall in Tests nur mit festem Startwert.

- [x] BS.1 `blickschule.js`: die vier Schritte einer Aufgabe mit erwarteten Antworten und Wertung, Test an 30 von Hand geprüften Stellungen
- [x] BS.2 `tools/blickschule.mjs`: `blickschule.json` mit 90 Stellungen, 30 je Klasse, jede mit letztem Gegnerzug, jede Bedingung mit Tiefe 20 belegt, Klassen ausgeglichen, getrennt von `puzzles.json`, `kontrast.json`, `pruef.json`
- [x] BS.3 Zwölf Folgen zum Zuschauen, vier je Klasse, mit Pfeilen; jeder Satz aus Bausteinen und gegen das Brett geprüft
- [x] BS.4 Stufen 1 bis 3, Regel für das Bestehen, Zuordnung zu den Kompetenzen; Simulation von vier Lernertypen
- [x] BS.5 `docs/blickschule.md`: Formate, Regeln, Konstanten mit Begründung, Aufrufe für den Einbau, Liste der festen Sätze

## LB – London-Begleiter (reines Modul und geprüfte Einträge, Pilot)

**Ziel:** Der Eröffnungsbegleiter aus PLAN.md, Abschnitt 13.2, für den Piloten: Londoner System mit Weiß gegen frühes
…c5 (bis Halbzug 8), mit und ohne …Db6, bis Halbzug 16. Je eigener Stellung ein Eintrag mit `ueblich`, `erkennen`,
`zug`, `linie`, `droht`, `gegnerplan`, `plaene`.
**Grenzen:** nur neue Dateien `begleiter.js`, `begleiter.json`, `begleiter-wert.json`, `tools/begleiter.mjs`,
`tools/begleiter-notizen.json`, `tests/begleiter*.mjs`, `docs/begleiter.md`, dazu `lanes/status/`, `handoff/` und
Häkchen hier. `repertoire.json`, `baum.js`, `lessons/` und `human.json` nur lesen. Weicht der Baum von einer Lektion
ab oder ist ein Zug des Baums schlechter als erlaubt: im Statusbericht melden, mit dem besseren Zug im Eintrag
weiterarbeiten, nicht warten. `gegnerplan` und `plaene` je ein Satz, neutral, ohne Person.
**Fertig heißt:** `npm test` und `npm run check` grün; das Gate rechnet nichts neu; Abnahmen LB.1 bis LB.5 aus
PLAN.md, Abschnitt 13.3.

- [x] LB.1 `begleiter.js`: Eintrag zur Stellung, Abzweig vom häufigsten Weg, Nachbesprechung einer Zugfolge; Tests mit Zugumstellungen und Lücken
- [x] LB.2 `tools/begleiter.mjs` und Notizen: `begleiter.json` für den Piloten, jeder Gegnerzug ab 5 % Anteil hat einen Eintrag, mindestens 90 % der Partien der Region gedeckt, unter 150 kB
- [x] LB.3 Tests: jede `linie` spielbar, jede Drohung mit Tiefe 18 oder mehr belegt, jeder Baustein stimmt auf dem Brett, keine Person
- [x] LB.4 Lücke …Db6: eigener Zug mit Tiefe 20 geprüft, Widersprüche zu den vier Lektionen im Statusbericht
- [x] LB.5 `docs/begleiter.md`: Format, Anleitung für weitere Aufbauten, Aufrufe für den Einbau, Liste der festen Sätze

## GL – Gegenlesen von Blickschule und Begleiter (startet nach BS und LB)

**Ziel:** Ein zweites Modell prüft Schach und Sprache, bevor etwas in die App kommt.
**Grenzen:** die Dateien von BS, LB und WA, dazu `lanes/status/`, `handoff/` und Häkchen hier. Befunde in den Notizen und
Bausteinen beheben und die Daten mit den Werkzeugen neu erzeugen, nie von Hand in den erzeugten Dateien.
**Fertig heißt:** `npm test` und `npm run check` grün; Befundliste im Statusbericht, jeder Befund behoben oder
begründet stehen gelassen.

- [x] GL.1 Blickschule: jede Folge nachspielen, jeden Satz gegen die Stellung halten, 20 Stellungen je Klasse mit eigener Rechnung nachprüfen
- [x] GL.2 Begleiter: jeden Eintrag des Piloten prüfen, vor allem `gegnerplan` und `plaene`; 20 Drohungen mit eigener Rechnung
- [x] GL.3 Sprache: du-Form, ein Gedanke je Satz, verständlich bei 1400, deutsche Notation in der Anzeige
- [x] GL.4 Warum-Einträge des Piloten (`warum.json`, Abschnitt WA, PLAN.md Abschnitt 14): jeden Eintrag gegen die Stellung halten, 20 Folgen aus `nicht` mit eigener Rechnung; zuletzt bearbeiten, wenn WA.4 abgehakt ist, sonst den Stand auf `main` prüfen und das im Status vermerken
- [x] GL.5 Faustregeln (PLAN.md Abschnitt 16, startet nach FR): Katalog schachlich prüfen (jede Regel, jede Bedingung, jede Beispielstellung mit eigener Rechnung), Sprache bei 1400 verständlich; Befunde im Katalog beheben und Werte neu erzeugen

## BE – Einbau von Blickschule und Begleiter (startet nach TE und GL)

**Ziel:** Blickschule und Begleiter laufen in der App: eigene Seite und Schritt in „Heute“, eigene Fehler durch die
geführte Routine, Begleiter im Sparring und in der Partie gegen den Coach, Nachbesprechung eigener Londoner Partien.
**Grenzen:** `app.js`, `lernen.js`, `baum.js`, `saetze.js`, `index.html`, `style.css`, `sw.js`, `tools/meine.py`, `tests/`, `docs/`,
`lanes/status/`, `handoff/` und Häkchen hier; der Integrator nimmt diese Dateien vor dem Start aus `shared_files`.
Schmale Aufrufe, kein Umbau bestehender Abläufe, Oberfläche nach Apple HIG mit vorhandenen Bausteinen, Grafiken als
SVG. `speak` und `norm` nicht ändern. Kein Nachvertonen, kein Push. Nie eine Datei in `sw.js` eintragen, die es auf
`main` nicht gibt.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen BE.1 bis BE.6 aus PLAN.md, Abschnitt 13.3; alter Stand
und alter Export laden verlustfrei. Danach prüft der Integrator im Browser, dann der Eigentümer am Gerät.

- [x] BE.1 Blickschule als Seite mit den drei Formen; Schritt in „Heute“ über `empfehlung`
- [x] BE.2 Eigene Fehler der Art „Drohung übersehen“ laufen durch die geführte Routine
- [x] BE.3 Begleiter im Sparring und in der Partie gegen den Coach, Stufen Begleiten, Anstoßen, Still; wo es keinen Eintrag gibt, schweigt er
- [x] BE.4 Nachbesprechung eigener Londoner Partien: Abzweig, gespielter Zug, Zug des Repertoires, „Du spielst hier meist …“
- [x] BE.5 Feste Sätze in `saetze.js`, neue Dateien in `sw.js`, Liste zum Nachvertonen im Statusbericht
- [x] BE.6 Antworten gehen ins Antwortprotokoll und in die Kompetenzen `drohung` und `sicherheit`
- [x] BE.7 `tools/meine.py` schreibt den Schlüssel `messung` ins Profil (Format und Grenzen: `docs/kompetenz.md`, Punkt 13; Wunsch der Spur TE). Test nur mit erfundenen Partien, keine echten Daten, kein Lauf gegen Lichess
- [x] BE.8 Nach einer Zugfrage steht die Erklärung im Bild (Befund der Browserprüfung vom 28.12.): Am Handy rollen nach der Antwort bis zu sechs Sprechblasen durch, und die wichtigste (warum dieser Zug, was der falsche kostet) verschwindet unter dem Brett. Zum ersten neuen Satz rollen und die Antwort so gliedern, dass Grund und Gegenzug ohne Rollen lesbar sind; Idee, Plan und Merksatz dürfen darunter folgen
- [x] BE.9 Widerlegung als Folge mit Begründung (Eigentümer 28.12., PLAN.md Abschnitt 15): Taktik, Zugkarte, eigene Fehler, „Sicher oder Falle“ und Kontrast zeigen nach einem falschen Zug die nächsten Züge Schritt für Schritt, je Zug mit Satz, bei Zügen des Verteidigers mit dem Grund, warum sie erzwungen sind, am Ende das Ergebnis auf dem Brett. Baut auf `widerlegung.js` (Abschnitt WL); erst beginnen, wenn die Datei auf `main` liegt, bis dahin die anderen Punkte
- [x] BE.10 Auch der richtige Zug wird begründet (Eigentümer 28.12., PLAN.md Abschnitt 15.1): nach einem richtigen Zug in Taktik, Zugkarte, eigenen Fehlern und Blickschule Lage, Zug, gleich gute Züge, Folge und verlockende falsche Züge zeigen, Umfang nach Stufe, das Wichtige zuerst und der Rest hinter „Mehr“. Der alte Satz, der einen anderen Zug als den gespielten beschreibt („Tf5+. Genau. Tf4 gewinnt einen Bauern.“), entfällt. Braucht WL.4 auf `main`
- [x] BE.11 Vernünftiger Zug, aber es gab mehr (Eigentümer 28.12., PLAN.md Abschnitt 15.2): drei Urteile statt zwei, Absicht des Zugs anerkennen, deinen Weg und den besten Weg vergleichen, auf der Fehlerkarte am Ende den Partiezug erklären; „Das reicht nicht“ ohne Begründung entfällt. Braucht WL.5 auf `main`
- [x] BE.12 Erklärung ohne Wartezeit (braucht WL.6 auf `main`): Nach der Antwort steht der erste Absatz sofort da; Widerlegungen und der Vergleich der Wege werden erst auf „Mehr“ gerechnet, mit sichtbarem Hinweis, dass gerechnet wird. Test: nach einem richtigen Zug höchstens zwei Aufrufe der Engine bis zum ersten Absatz
- [x] BE.13 Ein Urteil, kein doppeltes (Browserprüfung des Integrators, 28.12.): Nach einem falschen Zug stehen heute zwei Urteile untereinander („Le3 ist es nicht.“ und „Le3 geht, aber es gab mehr.“ bzw. „f6. Das ist es nicht.“ und „f6 ist ein Fehler.“). Nur das dreistufige Urteil zeigen. Die Zeile „Ich rechne die Stellung durch …“ verschwindet, sobald das Ergebnis da ist, und steht nie doppelt
- [x] BE.14 Chance verpasst ist keine Widerlegung: Hat der Gegner nach dem falschen Zug keinen Schlag (mehrere stille Züge gleich gut, kein Materialgewinn in der Folge), zeigt die App keine Folge stiller Züge („b4 bereitet Sc5 vor. Ebenso gut: Dg3, Df2 …“), sondern sagt: Der Zug verliert nichts sofort, lässt aber die Chance der Stellung aus. In der Taktik bleibt die Lösung bis zum Lösen verdeckt; danach zeigt die Begründung, was möglich war. Braucht die Unterscheidung aus `widerlegung.js`; fehlt sie dort, unter `wiring` melden und mit dem Ergebnis der Folge (kein Gewinn auf dem Brett) entscheiden
- [x] BE.15 Auch die Widerlegung wartet nicht: In der Taktik standen nach einem falschen Zug rund zehn Sekunden lang nur zwei Zeilen „Ich rechne …“. Das Urteil kommt nach höchstens zwei Sekunden; die Folge wird Zug um Zug gezeigt, sobald der jeweilige Schritt gerechnet ist, oder erst auf „Warum?“. Test misst die Aufrufe bis zum Urteil
- [x] BE.16 Zugkarte mit geprüftem Eintrag aus `warum.json`: Der Eintrag (warum, nicht, plan) genügt als Antwort; der allgemeine Absatz aus `widerlegung.js` („Es drohte nichts … Gleich gut sind unter anderem …“) kommt dort nur auf „Mehr“, damit nicht zwei Erklärungen dasselbe sagen
- [x] BE.17 Faustregel-Absatz einbauen (PLAN.md Abschnitt 16): nach Urteil und Begründung der Gedanke hinter dem Zug, wann die Regel gilt, was hier herauskommt, mit Abwicklung und Knopf zum Weiterüben; Vorrang der Widerlegung, wenn der Zug taktisch scheitert. Braucht `faustregeln.js` (Abschnitt FR) auf `main`
- [x] BE.18 Kleinigkeiten: Urteil bei verpasster Chance heißt „<Zug> lässt die Chance aus.“; die festen Sätze der Urteile, der Wege und der verpassten Chance sprechen (kein `null` mehr), sobald ihre Clips auf `main` liegen (der Integrator meldet das in `handoff/answers/be.md`); bis dahin BE.17
- [x] BE.19 Rangliste, Gesamtlage, Pointe in der Folge und „Eigene Idee prüfen“ (PLAN.md Abschnitt 16.1): Rangliste und Gesamtlage hinter „Mehr“; die Folge hält an der Stelle an, an der der naheliegende Zug falsch ist; nach jeder Fehler-, Taktik- und Zugkarte kann der Lernende einen beliebigen anderen Zug ziehen und bekommt Urteil, Absicht, Widerlegung und Platz in der Rangliste. Braucht WL.7 auf `main`
- [x] BE.20 Denkimpuls, Folgeentscheidung, Wiedererkennung (PLAN.md Abschnitt 16.2): Denkimpuls als erste Stufe des Tipps (in der Blickschule Stufe 1 von selbst); an der Pointe zieht der Lernende selbst weiter, höchstens zwei Folgeentscheidungen je Aufgabe, als eigene Antworten im Protokoll; am Ende ein Merksatz zur Wiedererkennung. Braucht WL.8 und `faustregeln.js` auf `main`
- [x] BE.21 Faustregel-Absatz nur, wo er passt (Browserprüfung des Integrators, 28.12.): Nach einer richtig gelösten Gabel (Dc5+ mit Turmgewinn) stand „Dein Gedanke: Gegen einen offenen König zählt mit der Dame das Material weniger … Hier entsteht eine Stellung mit Dame und zwei Türme …, trotz des Materialrückstands.“ Der Lernende hatte diesen Gedanken nicht, und die Aussage stimmt nicht. Der Absatz kommt nur, wenn der Zug des Lernenden vom besten abweicht (Urteil „geht“ oder „Fehler“) oder er eine eigene Idee prüft, und nur, wenn `faustregeln.js` die Absicht als eindeutig meldet (FR.5); nach einer richtig gelösten Aufgabe nie
- [x] BE.22 Zahlen in Rangliste und eigener Idee: Jenseits von 9,9 Bauern keine Zahl, sondern nur das Wort („verloren“, „gewonnen“), Matt als „Matt in n“; derselbe Zug bekommt in Rangliste und „Eigene Idee prüfen“ denselben Wert (eine Rechnung, zwischengespeichert) – heute Dd4+ einmal −3,9 und einmal −8,1
- [x] BE.23 Sprechen, was Ton hat (Bericht der Vertonung, 28.12.): Alle festen Sätze haben jetzt Clips, aber `app.js` gibt für die Sätze aus `warum.json` (warum, nicht, plan) `null` als Sprechtext mit, und Gegnerplan und Pläne des Begleiters spricht sie nur zum Teil. Überall, wo ein Satz als Ganzes feststeht, ohne `null` sprechen; die ersten zwei Sätze des Faustregel-Absatzes („Dein Gedanke: …“, „Das gilt, wenn …“) getrennt vom dritten ausgeben, damit sie Ton bekommen können (der dritte enthält Züge und bleibt stumm). Liste der so neu sprechbaren Texte in den Statusbericht
- [x] BE.24 Tonpakete im Handy-Speicher aufräumen: Der Cache `sc-ton-b` löscht alte Pakete nie; nach der Neuvertonung haben fast alle Pakete neue Namen. Beim Aktivieren des Service Workers (und wenn `audio/index.json` neu geladen ist) alles aus `sc-ton-b` entfernen, was nicht mehr in `audio/index.json` steht; Test mit nachgestelltem Cache; Offline-Betrieb der noch gültigen Pakete bleibt
- [x] BE.25 Urteilsfrage eindeutig (Rückmeldung des Eigentümers von der Live-Seite, 28.12.): „Tae1: Sicher oder Fehler? Prüf die Antwort deines Gegners.“ wird missverstanden – unklar, wessen Zug das war, und „Prüf die Antwort“ klingt, als habe der Gegner schon gezogen. In Partieblick, „Sicher oder Falle?“, Kontrast, „Neue Stellungen“ und Prüfung dieselbe klare Fassung in drei kurzen Sätzen: wessen Zug („Dein Zug: Tae1.“), die Frage („Ist er sicher, oder verliert er etwas?“), die Methode („Überlege, was dein Gegner darauf antworten kann.“). Der Zug steht am Satzanfang oder nach einem Doppelpunkt (Regel für die Stimme). Nach der Antwort zeigt die Karte die stärkste Antwort des Gegners auf dem Brett. Alte Fassung aus `saetze.js` entfernen; neue Sätze im Statusbericht für die Vertonung nennen
- [x] BE.26 Partieblick erklärt wie die anderen Karten (Rückmeldung des Eigentümers von der Live-Seite, 28.12.): Im Partieblick steht nach der Antwort nur „Genau. Darauf kommt: Sxd4 gewinnt den Bauern. Dein eigener Zug, November 2026. Drohung übersehen.“ oder „Doch, der Zug ist spielbar. … Er sah riskant aus, war aber richtig.“ Auch hier die volle Erklärung aus `widerlegung.js`: bei „Fehler“ die Widerlegung als Folge mit Begründung und Ergebnis vom Brett; bei „spielbar“ der Grund, warum der Zug hält – die Antwort des Gegners, die gefährlich aussieht, und warum sie nichts einbringt; dazu Rangliste und „Eigene Idee prüfen“ hinter „Mehr“. Gilt für jede Karte mit Urteil „sicher oder Fehler“, auch mit eigenen Zügen aus Partien. Der alte Einzeiler aus `gain` entfällt überall; im Test prüfen, dass kein Aufrufer ihn mehr als Erklärung zeigt
- [x] BE.27 Messwerte im Profil kompakt (Befund des Integrators beim Neubau des Profils, 28.12.): `messung` ist rund 1 MB groß; die Größenbremse in `tools/meine.py` hat deshalb den ganzen Eröffnungsbaum gelöscht (der Integrator hat die Bremse vorerst ohne `messung` rechnen lassen), und das Profil passt nicht mehr in den Code zum Einfügen (gepackt 645 kB statt höchstens 250 kB). `messung` so verdichten, dass das gepackte Profil wieder unter 250 kB liegt (Partien per Index statt Kennung, Fehler je Partie gezählt statt einzeln, nur was `meine.js` wirklich liest); `mitProfil` liest altes und neues Format; Test mit erfundenen Partien: Baum bleibt erhalten, Größe unter der Grenze, Kennzahlen gleich wie mit dem alten Format
- [x] BE.28 Profil vom PC kommt von selbst aufs Gerät (Entscheidung des Eigentümers, 28.12.: verschlüsselt im Repository, wie der persönliche Plan). (1) `tools/profil-bin.mjs <profil.json> <schlüsseldatei>` schreibt `profil.bin` (gzip, dann AES-GCM mit vorangestelltem IV, wie `tools/plan.mjs`) und `profil.ver` (eine Zeile: Stand und Prüfsumme des Klartexts); die Schlüsseldatei (22 Zeichen) wird bei Bedarf angelegt und liegt nie im Repository; ohne Schlüsseldatei wird `profil.bin` nicht überschrieben. (2) App: Der Schlüssel kommt einmalig über den Link `#profil=<22 Zeichen>` (danach aus der Adresse entfernen) und bleibt in `localStorage` (`sc-profil-key`). Beim Start, höchstens einmal je Stunde, `profil.ver` ohne Zwischenspeicher holen; weicht sie vom übernommenen Stand ab, `profil.bin` holen, entschlüsseln, entpacken und über denselben Weg übernehmen wie „Profil übernehmen (Datei)“; danach eine Zeile „Neue Auswertung vom PC übernommen (Stand …)“. Fehler bleiben still, außer direkt nach dem Öffnen des Links. (3) `profil.bin` und `profil.ver` nicht in die Liste von `sw.js`; nie im Klartext zwischenspeichern außer im bestehenden Profilspeicher. (4) Tests mit erfundenem Profil und Testschlüssel: Hin- und Rückweg, falscher Schlüssel, unveränderte Fassung wird nicht neu geladen, älteres Profil überschreibt kein neueres. Dafür nimmt der Integrator `profil.js` aus `shared_files`. Die echte `profil.bin` baut der Integrator mit dem echten Schlüssel; die Spur arbeitet nur mit Testdaten
- [x] BE.29 Profilübernahme zeigt, dass sie geklappt hat (Rückmeldung des Eigentümers vom Handy, 28.12.: „hat nichts bestätigt“, „wenn ich jetzt auf Datei klicke, passiert nichts“, Knopf schwer zu finden). **Vor BE.28 und BE.27.** Befund des Integrators auf der Live-Seite (390×844, frischer Speicher, Profil 1,9 MB): Die Übernahme gelingt, aber die Seite springt danach an den Anfang, und die Bestätigung steht in `#pm` rund 12 000 px tiefer. Der Knopf liegt vor der Übernahme bei 3 160 px, danach bei 11 940 px. Dieselbe Datei ein zweites Mal zu wählen löst kein `change` aus. Während des Lesens gibt es keine Anzeige. `sc-profil` belegt 1,92 Mio. Zeichen in `localStorage` (zusammen 2,2 Mio., nahe der Grenze mancher Browser von rund 2,6 Mio.), und `save()` in `app.js` schluckt den Speicherfehler – danach ginge Trainingsfortschritt unbemerkt verloren. (1) Sichtbare Bestätigung: Solange ein Profil da ist, steht am Anfang von Fortschritt eine Statuszeile „Profil vom PC: Stand <Datum>, <n> Partien, <m> Fehlstellungen“ – daran erkennt man jederzeit, ob und welches Profil angekommen ist. Direkt nach der Übernahme erscheint dort zusätzlich einmal „Profil übernommen …“ (`role=status`), im sichtbaren Bereich. Fehler erscheinen an derselben Stelle in einem verständlichen Satz. (2) Sofort nach der Dateiwahl „Profil wird gelesen …“; die Knöpfe sind gesperrt, bis das Ergebnis da ist. (3) Dieselbe Datei lässt sich erneut wählen (Eingabefeld vor dem Öffnen leeren). (4) Der Zugang liegt oben: ohne Profil ein Knopf „Profil vom PC übernehmen“ am Anfang von Fortschritt, mit Profil an der Statuszeile „Aktualisieren“ und „Entfernen“; nicht erst am Seitenende. (5) Speicher: Das Profil liegt nicht mehr in `localStorage`, sondern in IndexedDB; ein vorhandenes `sc-profil` zieht einmalig um und wird danach entfernt. `profil()` bleibt für die Aufrufer synchron (beim Start laden, bevor gerendert wird, oder gleichwertig). Schlägt ein Schreiben fehl, sagt die App das in einem Satz; `save()` zeigt einen Fehlschlag sichtbar an, statt ihn zu schlucken. (6) Tests: Übernahme eines Profils von 2 MB (Statuszeile, Meldung, erneute Wahl derselben Datei, Umzug aus `localStorage`, Meldung bei vollem Speicher). Gate grün. BE.28 legt das Profil am selben Ort ab und zeigt dieselbe Statuszeile.
- [x] BE.30 Fassung sichtbar (Frage des Eigentümers, 28.12.: aktualisiert sich die installierte App von selbst, und woran sieht man es?). In den Einstellungen steht eine Zeile „Fassung: <Kennung>“ (z. B. die Nummer des Cache-Namens aus `sw.js`, an einer Stelle gepflegt, die `sw.js` und die Seite gemeinsam lesen, damit sie nicht auseinanderlaufen) und darunter ein Knopf „Nach neuer Fassung suchen“ (ruft `registration.update()`; Rückmeldung in einem Satz: „Du hast die neueste Fassung.“ oder „Neue Fassung wird geladen …“, danach lädt die Seite wie bisher neu, sobald keine Übung läuft). Ohne Service Worker (kein sicherer Kontext) steht dort nur die Fassung. Test: Kennung in Seite und `sw.js` gleich; `check.mjs` meldet, wenn sie abweichen. Gate grün. Nach BE.29, vor BE.28.
- [x] BE.31 Stand des Profils nachvollziehbar (Wunsch des Eigentümers, 28.12.: „klar, wie viele Dateien von mir importiert sind und was von wann der letzte Stand ist“). Die Statuszeile aus BE.29 nennt: Zeitraum der Partien (erste bis letzte Partie des Profils), Zahl der Partien, Zahl der Fehlstellungen, wann die Auswertung erstellt wurde (`erstellt`) und wann sie auf dieses Gerät übernommen wurde (Datum und Uhrzeit). Antippen öffnet „Übernahmen“: die letzten zehn Übernahmen mit Zeitpunkt, Weg (Datei, Code, Link), Stand und Zahl der Partien, dazu die Gesamtzahl („3 Übernahmen“). Die Liste liegt klein neben dem Profil in IndexedDB, nicht in `localStorage`. Wird ein älteres Profil über ein neueres gelegt, fragt die App nach („Dieses Profil ist älter als das vorhandene. Trotzdem übernehmen?“). Tests. Gate grün. Nach BE.30, vor BE.28; BE.28 trägt seine Übernahmen in dieselbe Liste ein.
- [x] BE.32 Karte „sicher oder Fehler“ nach richtigem Urteil (Browserprüfung des Integrators, 29.12., 390×844, Partieblick über Taktik): Frage „Dein Zug: exd4. Ist er sicher …?“, Antwort „Sicher“. Danach stand nur: „Stimmt.“ – „Stärkste Antwort deines Gegners: e5.“ – „Dxd4 liegt nahe, kostet aber 6,9 Bauern.“ – „Sxd4 schlägt die Dame auf d4 und greift den Springer auf f3 an.“ Zwei Lücken, allgemein zu lösen und nicht nur für diese Stellung: (a) **Wessen Zug?** „Dxd4“ ist ein Zug des Gegners, das steht nirgends; wer Notation noch nicht flüssig liest, hält ihn für den eigenen. Überall, wo eine Erklärung zwischen den Seiten wechselt, nennt der Satz den Spieler („Schlägt dein Gegner mit der Dame auf d4, verliert er sie: Du nimmst mit dem Springer.“). Das gilt für alle Sätze aus `widerlegung.js`, die in Karten erscheinen; braucht es dort eine Änderung, darfst du sie machen (die Spur wl ist fertig). (b) **Warum ist der Zug sicher?** Nach einem richtigen Urteil fehlt der Grund für das Urteil selbst: was der Zug leistet und warum die naheliegenden Schläge und Schachs des Gegners nichts gewinnen, dazu wie es nach seiner stärksten Antwort steht und was der eigene nächste Zug ist. Ebenso nach einem falschen Urteil. Feste Sätze über `saetze.js`, neue Sätze unter `wiring` mit Zahl. Tests: diese Stellung als Pflichtfall, dazu je eine Stellung mit sicherem Zug ohne naheliegenden Schlag und mit Fehlerzug; ein Test prüft, dass jeder Satz mit einem Gegnerzug den Gegner nennt. Gate grün.
- [x] BE.33 Karte „sicher oder Fehler“, Fehlerseite (Browserprüfung des Integrators, 29.12., sechs Karten aus der Statistik, 390×844). Die sichere Seite ist gut. Offen: (a) **Widerspruch.** Auf „Dein Zug: d4. Ist er sicher, oder verliert er etwas?“ gilt „Sicher“ als falsch („Nein, der Zug verliert etwas. Schau, was folgt.“), der nächste Satz sagt „Der Zug verliert nichts sofort, aber die Stellung bot mehr.“ Ebenso bei g3 („Leider ein Fehler“). Zwei von sechs Karten waren so. Eine verpasste Chance ist kein Zug, der etwas verliert: Solche Züge kommen in dieser Frage nicht als Fehler vor (Auswahl nach dem, was der Zug wirklich verliert, nicht nur nach dem Abstand zum besten Zug), in allen drei Quellen der Karte (Statistik, eigene Fehler, `kontrast.json`). Karten mit verpasster Chance bekommen eine eigene Frage („Dein Zug: d4. Geht hier mehr?“) oder fallen weg; die Kennzahl der Übung zählt sie nicht als Fehlurteil. (b) **Der Verlust bleibt offen.** Nach „Db4+“ steht nur „Dein Gegner: Ld2 greift die Dame auf b4 an.“, nach „Sge7“ nur „Dein Gegner: dxc5 schlägt den Bauern auf c5 und greift die Dame auf b6 an.“ Es fehlt, was am Ende verloren ist und was der bessere Zug war und warum; das gehört ohne „Mehr“ dazu. (c) „Se4 ist ein stiller Zug“ sagt nichts: nennen, was der Zug vorbereitet, deckt oder verhindert, sonst den Satz weglassen (die Spur vt löst dasselbe in VT.8; eine gemeinsame Funktion in `widerlegung.js` oder `explain.js` anlegen und ihr unter `wiring` nennen, `explain.js` darfst du dafür ergänzen). Tests: je Quelle keine Karte, deren Urteil und erster Satz sich widersprechen (über alle Einträge von `kontrast.json` und eine feste Stichprobe aus `human.json`, ohne Engine im Gate). Gate grün.
- [x] BE.34 Fertige Folgen aus dem Vorrat zeigen (VR.4; `vorrat/<system>-folgen.json`, Format wie `folgen.js`, 25 Folgen für London, Caro-Kann, Slawisch, Italienisch): Sie erscheinen bei ihrer Eröffnung in der Liste „Zeig mir“, hinter den handgeschriebenen, gruppiert nach Art (Fallen, Vorteil verwerten, häufige Fehler). Erst beim Öffnen der Eröffnung laden, danach offline verfügbar. Abspielen über den vorhandenen Ablauf (`Fo.zeige`), mit Namen, „Möchtest du mehr wissen?“ und „Selbst üben“, wo es einen Eintrag gibt; fehlt einer, fehlt der Knopf. Jede Folge vor dem Einbau lesen: Sätze, die nichts erklären oder sich wiederholen, über den Erzeuger in `tools/vorrat.mjs` verbessern (die Spur vr ruht; Dateien `vorrat/*-folgen.json` neu erzeugen, die Baumpakete nicht anfassen), nicht von Hand. Titel sagen, was man lernt, ohne Fachkürzel. Tests: jede Folge spielbar in der App, jede in der Liste, Laden erst bei Bedarf. Gate grün.
- [x] BE.35 Vorführung im Takt der Stimme (`wiring` der Spur zg): `voice.js` meldet beim Start jedes Clips, welcher Teil des Texts gerade gesprochen wird, als Zeichenposition im Text (`opt.onseg?.(text, pos)`); `segments()` fasst Sätze zusammen und teilt Sätze mit Zügen, ein Clipindex reicht deshalb nicht. `speak` und `norm` bleiben unverändert (die Clips hängen daran). `app.js` nutzt das Signal statt der geschätzten Dauer; ohne Signal (Ton aus, Gerätestimme) bleibt die Schätzung. Tests mit einer Attrappe für die Wiedergabe: Satzwechsel auf dem Brett folgt dem Signal, auch bei Tempo 1,5 und 2. Mit der Spur zg abstimmen (sie arbeitet an denselben Stellen): vorher main hereinholen, kleine Änderung. Gate grün.
- [x] BE.36 Erzeugte Folgen erklären, nicht nur zählen (Browserprüfung des Integrators, 29.12.; **vor BE.35**). Beispiel „Englund-Gambit: Mit dem Schlag auf b4 einen Läufer gewinnen“, vollständig: „Dein Gegner ist am Zug.“ – „Das ist ein grober Fehler. Etwa jeder neunte Spieler auf deiner Stufe zieht hier so.“ – „Weiß gewinnt einen Läufer für einen Bauern. Danach stehst du deutlich besser.“ – „Nach einem Fehler des Gegners such zuerst nach Schlagzügen.“ (a) Jeder gespielte Zug bekommt seinen Grund wie in den handgeschriebenen Folgen (was er angreift, deckt, zulässt, warum die Antwort erzwungen ist; Bausteine aus `widerlegung.js`, `warum.js`, `Wl.stillSatz`), und der Fehler wird benannt: was hat der Zug übersehen? (b) „du“ und „dein Gegner“ statt „Weiß“ und „Schwarz“, aus Sicht der Seite, die man lernt. (c) Am Anfang ein Satz zur Lage: wie die Stellung entsteht und was der Gegner will. (d) Am Ende ein Merksatz, der zu dieser Stellung passt, nicht ein allgemeiner; gibt es keinen, entfällt er. (e) „Selbst üben“ (Fallen-Runde ab der Stellung) und „Möchtest du mehr wissen?“ fehlen am Ende; die Fallen-Runde braucht nur die Folge als Quelle. (f) Titel ohne „(2)“: Zwei Folgen mit gleichem Titel unterscheiden sich im Titel durch das, was anders ist. (g) In der Übersicht „Eröffnungen“ steht unter jedem System nur „Linien festigen“; dort gehört „Mit dem Coach spielen“ an die erste Stelle (CO.4), „Linien festigen“ darunter. Alle 25 Folgen vorher und nachher lesen, zwei Beispiele im Statusbericht. Gate grün.

## WA – Warum dieser Zug, warum nicht die anderen (Eigentümer 28.12., Pilot)

**Ziel:** Zu jedem eigenen Zug der Lektionen ein geprüfter Eintrag nach PLAN.md, Abschnitt 14: warum dieser Zug, warum
die naheliegenden anderen nicht, wie der Plan weitergeht. Pilot: die Lektionen `evans-main`, `london-main` und eine
Lektion zum Caro-Kann-Vorstoß. Die Reihe über alle Lektionen folgt erst nach der Abnahme.
**Grenzen:** nur neue Dateien `warum.js`, `warum.json`, `warum-wert.json`, `tools/warum.mjs`,
`tools/warum-notizen.json`, `tests/warum*.mjs`, `docs/warum.md`, dazu `lanes/status/`, `handoff/` und Häkchen hier.
`lessons/`, `human.json`, `book.json` und `repertoire.json` nur lesen; die Texte `t` der Lektionen bleiben, wie sie
sind (ihre Clips hängen daran). Engine: `STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 16 Fäden. Kein Push, kein
Nachvertonen, keine Namen. Fällt auf, dass ein Lektionszug mehr als 60 cp schlechter ist als der beste: im
Statusbericht melden und den Eintrag ehrlich fassen, nicht warten.
**Fertig heißt:** `npm test` und `npm run check` grün; das Gate rechnet nichts neu; Abnahmen WA.1 bis WA.4 aus
PLAN.md, Abschnitt 14.

- [x] WA.1 `warum.js`: Eintrag zur Karte (`z|<epd>|<SAN>`), Auswahl der naheliegenden anderen Züge, Bausteine für Sätze mit Prüfung gegen das Brett; Tests
- [x] WA.2 `tools/warum.mjs` und Notizen: `warum.json` für den Piloten, jeder eigene Zug der drei Lektionen hat `warum`, `nicht` und `plan`; jede Folge in `nicht` mit Tiefe 18 oder mehr belegt
- [x] WA.3 Tests: jeder Baustein stimmt auf dem Brett, jede Folge ist spielbar, kein „bester Zug“ bei mehr als 30 cp Abstand zum besten, keine Person
- [x] WA.4 `docs/warum.md`: Format, Regeln, Konstanten mit Begründung, Anleitung für die Reihe, Liste der festen Sätze, Zahl der Lektionszüge je Paket für die Schätzung der Reihe

## LK – Lektionstexte, die nicht zur Stellung passen (Befund GL, 28.12.)

**Ziel:** Das Gegenlesen hat in drei Lektionen Sätze gefunden, die auf dem Brett nicht stimmen. Sie werden berichtigt,
nach der Regel aus AGENTS.md: Wer angegriffen, gedeckt oder gefesselt genannt wird, muss es auf dem Brett sein.
**Grenzen:** nur die genannten Texte in `lessons/london.js`, `lessons/ergaenzung.js`, `lessons/basis.js`, dazu
`tools/warum-notizen.json` und `warum.json` (neu erzeugen), wenn ein Eintrag denselben Fehler wiederholt, `tests/`,
`lanes/status/`, `handoff/` und Häkchen hier. Züge, Reihenfolge und Kennungen der Lektionen bleiben gleich. Jeden
Satz vor dem Ändern auf dem Brett prüfen (chess.js oder Stockfish, `STOCKFISH=$HOME/.local/bin/stockfish`). Kein
Nachvertonen: die geänderten Sätze mit Lektion und altem Wortlaut in den Statusbericht, damit der Integrator die
Stimme nach Freigabe nachführt. Findet sich beim Prüfen derselben Lektionen ein weiterer falscher Satz: mit beheben
und auflisten, nicht warten.
**Fertig heißt:** `npm test` und `npm run check` grün; je Befund ein Test, der die behauptete Beziehung auf dem Brett prüft.

- [x] LK.1 `london-main`, zweite Runde nach O-O: Der Springer e5 greift c6 an, nicht c5
- [x] LK.2 `caro-vorstoss-schwarz`, Runde mit …Sge7: Der Läufer f8 kann erst nach dem Wegzug des Springers e7 nach b4 oder d6; Text zu …c6: Die Diagonale c8–h3 ist zunächst noch durch d7 versperrt
- [x] LK.3 `evans-main`, Db3: Die Dame greift f7 nicht durch den Läufer c4 hindurch an; von einer Batterie sprechen statt von doppeltem Angriff (Frage, Tipp und Text)

## WL – Widerlegung als Folge mit Begründung (Eigentümer 28.12.)

**Ziel:** Das reine Modul aus PLAN.md, Abschnitt 15: Aus einer Stellung und einem falschen Zug wird eine Folge von
bis zu sechs Halbzügen mit einem Satz je Zug, der Angabe, warum ein Zug des Verteidigers erzwungen ist, und dem
Ergebnis auf dem Brett. Die Rechenfunktion (Stockfish) wird übergeben; das Modul selbst rechnet nicht und kennt kein DOM.
**Grenzen:** nur neue Dateien `widerlegung.js`, `widerlegung-wert.json`, `tools/widerlegung.mjs`,
`tests/widerlegung*.mjs`, `docs/widerlegung.md`, dazu `lanes/status/`, `handoff/` und Häkchen hier. `explain.js`,
`coach.js` und `app.js` nur lesen; was dort schon Sätze baut (`gain` in `app.js`, Regeln in `explain.js`), als Vorbild
nehmen, nicht ändern. Engine für WL.2: `STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 16 Fäden; Aufgaben:
`$HOME/.local/share/schachcoach/puzzle.csv`. Sätze nur aus festen Bausteinen, die ein Test gegen das Brett prüft.
Kein Push, kein Nachvertonen, keine Namen. Nicht warten: Fehlt etwas, mit dem Erreichbaren liefern und es im Status sagen.
**Fertig heißt:** `npm test` und `npm run check` grün; das Gate rechnet nichts neu; Abnahmen WL.1 bis WL.3 aus PLAN.md,
Abschnitt 15.

- [x] WL.1 `widerlegung.js`: Folge, Satz je Zug, Erzwungen-Angabe nach den drei Regeln, Ergebnis aus dem Materialvergleich; Tests mit nachgestellter Rechenfunktion, darunter der Pflichtfall aus PLAN.md
- [x] WL.2 `tools/widerlegung.mjs`: 40 falsche erste Züge aus Lichess-Aufgaben mit nativem Stockfish gerechnet (`widerlegung-wert.json`); Test prüft Sätze, Erzwungen-Angaben und Ergebnis gegen Brett und Werte
- [x] WL.3 `docs/widerlegung.md`: Bausteine, Konstanten mit Begründung, Aufrufe für den Einbau (BE.9), Liste der festen Sätze
- [x] WL.4 Begründung des richtigen Zugs (PLAN.md Abschnitt 15.1): Lage, Zug, gleich gute Züge, Folge, verlockende falsche Züge mit Widerlegung, dazu die Stufe für den Umfang; Tests mit den drei Fällen aus dem Plan; `docs/widerlegung.md` und die 40 Stellungen aus WL.2 um die Begründung ergänzen
- [x] WL.5 Urteil in drei Stufen, Absicht des Zugs aus festen Mustern, Vergleich zweier Wege mit festen Merkmalen (PLAN.md Abschnitt 15.2); Tests mit dem Fall aus dem Plan in beiden Fassungen
- [x] WL.6 Schnell antworten (Befund BE, 28.12.): `begruendung` und `urteil` liefern zuerst nur, was ohne weitere Rechnung feststeht (Lage, gespielter Zug, gleich gute Züge, Urteil), und rechnen Widerlegungen der verlockenden Züge und die beiden Wege erst auf Abruf (zweite Funktion oder Fortsetzung). Ziel: erster Absatz nach höchstens zwei Aufrufen der Rechenfunktion; Test zählt die Aufrufe. `docs/widerlegung.md` nachführen
- [x] WL.7 Rangliste der besten drei bis vier Züge mit Bewertung in Worten und Zahl, Gesamtlage nach dem besten Zug, Pointe in der Folge (PLAN.md Abschnitt 16.1); bestehende Aufrufe bleiben unverändert, Neues kommt als Zusatz; Tests mit der Stellung aus dem Plan; `docs/widerlegung.md` nachführen
- [x] WL.8 Denkimpuls aus der Lage (nennt nie den Lösungszug), Folgeentscheidung (Stelle, erwarteter Zug, verlockender Zug, Grund) und Wiedererkennung als Verweis auf Motiv oder Faustregel (PLAN.md Abschnitt 16.2); liegt `faustregeln.js` noch nicht auf `main`, den Verweis als Kennung liefern und nicht warten; Tests mit der Stellung aus 16.1
- [x] WL.9 Folge endet nicht beim ersten kleinen Gewinn (Befund FR, 28.12.): Im Pflichtfall …Td8 hört `folge()` nach Dxf5+ auf und meldet einen Bauern, obwohl mit Kb8 Txd8+ der Turm fällt. Weiterrechnen, solange der Angreifer innerhalb der Höchstlänge mit Schach oder Schlagzug mehr gewinnt; das Ergebnis nennt den ganzen Gewinn. Test mit dem Pflichtfall (Ergebnis: Turm). Danach die eingefrorenen Werte der Faustregeln neu erzeugen (`STOCKFISH=$HOME/.local/bin/stockfish node tools/faustregeln.mjs --anwendung --nur pflicht,ft1,ft2,ft3`); dafür darf diese Spur `faustregeln-wert.json` ändern, sonst nichts von FR
- [x] WL.10 Wort statt Zahl jenseits von 9,9 Bauern (Befund BE.22): `zahl(cp)` liefert dort keine Zahl; Rangliste, Gesamtlage und der Platz des eigenen Zugs nennen dann nur das Wort („verloren“, „gewonnen“), Matt bleibt „Matt in n“; dieselbe Grenze für Differenzen („kostet aber 31,7 Bauern“ wird „verliert entscheidend“). Bestehende Aufrufe bleiben; Tests und `docs/widerlegung.md` nachführen

## FR – Faustregeln mit Bedingungen (Eigentümer 28.12.)

**Ziel:** Das reine Modul aus PLAN.md, Abschnitt 16: ein Katalog von zwölf Faustregeln mit Erkennung, „gilt, wenn“,
„gilt nicht, wenn“, die Abwicklung eines Tauschs bis zum entstehenden Endspiel und die Anwendung auf die Stellung in
drei Sätzen. Die Rechenfunktion (Stockfish) wird übergeben.
**Grenzen:** nur neue Dateien `faustregeln.js`, `faustregeln-wert.json`, `tools/faustregeln.mjs`,
`tests/faustregeln*.mjs`, `docs/faustregeln.md`, dazu `lanes/status/`, `handoff/` und Häkchen hier. `widerlegung.js`,
`endspiele.js`, `blickschule.js`, `explain.js` nur lesen und benutzen, nicht ändern; braucht das Modul dort etwas,
unter `wiring` melden und mit eigener Hilfsfunktion weiterarbeiten. Engine: `STOCKFISH=$HOME/.local/bin/stockfish`,
höchstens 16 Fäden. Jeder Regelsatz gilt allgemein und nennt keine Person. Kein Push, kein Nachvertonen. Nicht warten.
**Fertig heißt:** `npm test` und `npm run check` grün; das Gate rechnet nichts neu; Abnahmen FR.1 bis FR.4 aus PLAN.md,
Abschnitt 16.

- [x] FR.1 `faustregeln.js`: Katalog mit zwölf Regeln, Erkennung der Absicht, Abwicklung, Anwendung; Tests je Regel und der Pflichtfall aus dem Plan
- [x] FR.2 `tools/faustregeln.mjs`: Beispielstellungen (je Regel zwei „gilt“, zwei „gilt nicht“) mit nativem Stockfish belegt, `faustregeln-wert.json`
- [x] FR.3 König und Bauer gegen König exakt als Funktion; Test gegen 200 Stellungen im Vergleich mit Stockfish
- [x] FR.4 `docs/faustregeln.md`: Katalog mit Begründung, Konstanten, Aufrufe für den Einbau (BE.17), Liste der festen Sätze
- [x] FR.5 Erkennung strenger (Browserprüfung des Integrators, 28.12.): Eine Absicht wird nur gemeldet, wenn das Muster eindeutig ist, mit Feld `eindeutig`; ein Schach mit der Dame, das Material gewinnt, ist kein „Dauerschach-Gedanke“. Für jede Regel zwei Stellungen ergänzen, in denen der Zug ähnlich aussieht, die Regel aber nicht gemeint ist (Erkennung muss schweigen). Sprache der Abwicklung prüfen: „mit Dame und zwei Türmen“, keine Aussage „trotz des Materialrückstands“, wenn keiner besteht. Pflichtfall: `6k1/p7/1pp2pP1/8/2q1n2Q/8/P6P/5RK1 b - - 0 1` mit Turm auf e7 (Aufgabe 1380 in `puzzles.json` nachschlagen), Zug Dc5+: keine Absicht

## RU – Repertoire: Stellung wiedererkennen und unterscheiden (Eigentümer 28.12.)

**Ziel:** PLAN.md, Abschnitt 17. Wo das Repertoire einen Zug erwartet (Musterkarten, Sparring, Kofferpacken,
Wiederholung), hilft die App beim Erkennen der Stellung, zeigt den Unterschied zu den verwandten Stellungen, benennt
eine Verwechslung und begründet den Zug wie die anderen Karten. Alles ist hörbar. Allgemeine Lösung über den ganzen
Repertoire-Baum, keine Einzelkarte.
**Grenzen:** neue Dateien `unterschied.js`, `unterschied.json`, `unterschied-wert.json`, `tools/unterschied.mjs`,
`tools/ton-luecken.mjs`, `tests/unterschied*.mjs`, `tests/ru*.mjs`, `docs/unterschied.md`, `docs/ton-luecken.md`; für
den Einbau `baum.js`, `kette.js`, `app.js`, `saetze.js`, `lernen.js`, `style.css`, `sw.js` (nur die Dateiliste), dazu
`lanes/status/`, `handoff/` und Häkchen hier. In `app.js` arbeitet gleichzeitig die Spur be (Profil, Einstellungen):
dort nur die Stellen des Repertoires und des Tons anfassen, bestehende Aufrufe und fremde Tests unverändert lassen,
vor jedem `ready` main hereinholen und Konflikte selbst lösen. `repertoire.json`, `begleiter.json`, `warum.json`,
`widerlegung.js`, `warum.js`, `begleiter.js`, `faustregeln.js`, `explain.js`, `voice.js`, `board.js` nur lesen und
benutzen; braucht es dort etwas, unter `wiring` melden und mit eigener Hilfsfunktion weiterarbeiten. `speak`/`norm`
nicht ändern, `audio/` nicht anfassen: neue feste Sätze kommen über `saetze.js` `alle()` bzw. eine eigene Liste, die
`tools/stimme.mjs` lesen kann (Aufruf unter `wiring` nennen, mit Zahl der Sätze); vertont wird vom Integrator. Engine:
`STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 16 Fäden; das Gate rechnet nichts neu. Kein Satz nennt eine Person.
Kein Push. Nicht warten: Bleibt eine Frage offen, die sinnvollste Annahme treffen, im Statusbericht nennen,
weiterarbeiten. Nach RU.3 und nach RU.6 jeweils `ready` setzen.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen RU.1 bis RU.8.

- [x] RU.1 Verwandte finden (`unterschied.js`, rein, ohne DOM, Speicher und Engine): Für jede Stellung des Repertoires mit eigenem Zug (beide Farben) die nächsten Verwandten bestimmen – Stellungen mit fast gleichem eigenen Aufbau (Maß für die Nähe festlegen und in `docs/unterschied.md` begründen: gemeinsame eigene Figurenfelder, gemeinsamer Anfang des Pfads, gleiche Bauernstruktur), in denen das Repertoire einen **anderen** Zug vorsieht. Dazu der sichtbare Unterschied als Liste von Feldern, in Worten („seine Dame steht auf e7 statt auf b6“, „dein Läufer steht schon auf g3“), höchstens drei, das Wichtigste zuerst (zuerst, was der letzte Zug des Gegners verändert hat). Tests: Pflichtfall aus PLAN 17 findet als Verwandte mindestens die Stellungen der Karten „Die Londoner Pyramide“ und „Das Läuferopfer auf h7“; jede genannte Figur steht wirklich dort; Verwandtschaft ist für beide Farben und alle Systeme berechenbar; Laufzeit über den ganzen Baum unter 5 s.
- [x] RU.2 Gründe belegen (`tools/unterschied.mjs` → `unterschied.json`, `unterschied-wert.json`): je Stellung `merkmal` (ein Satz: woran man sie erkennt; verrät den Zug nicht), `jetzt` (ein bis zwei Sätze: welche Bedingungen den Zug genau jetzt möglich oder nötig machen, jede am Brett geprüft – Feld frei, Feld gedeckt, Figur hat das Feld geräumt, Hebel steht, Drohung besteht), und je Verwandter `dortHier` (warum der Zug der Verwandten hier schlechter ist: Verlust in Bauern und die Folge über `widerlegung.js`) sowie `hierDort` (warum der Zug von hier dort nicht geht). Vorhandene Texte nutzen statt neu erfinden: Notizen des Baums (`no.p`), Musterkarten (`x`, `f`), `begleiter.json`, `warum.json`. Ist ein Unterschied kleiner als 30 cp oder steht der Zug der Verwandten hier in `ok`, heißt es ehrlich „geht hier auch“. Lässt sich ein Grund nicht belegen, entfällt der Satz; nichts wird geraten. Jede Folge mit Tiefe 18 oder mehr. Abdeckung im Statusbericht: wie viele Stellungen haben Merkmal, Verwandte, beide Gründe. Tests: jede Folge spielbar, jeder Baustein stimmt am Brett, keine Person, kein Satz über 220 Zeichen.
- [x] RU.3 Musterkarten (`baum.js`, `musterLauf`): (a) Die Frage nennt Seite und Aufgabe eindeutig: „Dein Zug. Welcher Zug setzt das Muster jetzt um?“; darüber das Merkmal der Stellung. (b) Der Kartentext wird gesprochen (Titel, Text, Falle), bisher bleibt er stumm. (c) Nach jedem Zug, richtig oder falsch, die Erklärkette wie auf den anderen Karten: warum der Zug jetzt geht (`jetzt`), was der gespielte Zug stattdessen bewirkt (über `erklaere` bzw. `widerlegung.js`, mit Folge), die nächsten Züge der Zugfolge mit je einem Grund; „Zeig es“ bleibt. (d) Knopf „Unterschied zeigen“: stellt nacheinander die ein bis zwei nächsten Verwandten aufs Brett, markiert die Felder, die sich unterscheiden, nennt Unterschied, Zug dort und Grund, und kehrt zur Karte zurück. Tests mit dem Pflichtfall: nach einem falschen Zug stehen `jetzt`, die Folge des gespielten Zugs und der Knopf da; nach dem richtigen Zug steht `jetzt` ebenfalls da.
- [x] RU.4 Sparring, Kofferpacken und Zugkarten des Repertoires (`baum.js`, `kette.js`, Karten in `app.js`): (a) Tipp in Stufen: erst das Merkmal („Woran erkennst du die Stellung?“), dann die Figur, dann der Zug. (b) Nach einem falschen Zug prüfen, ob er der Zug einer Verwandten ist. Wenn ja, die Verwechslung benennen (PLAN 17, Punkt 3) mit Unterschied und Grund; wenn nein, wie bisher `erklaere`. (c) Nach dem richtigen Zug in einer Stellung mit Verwandten ein kurzer Satz zum Unterschied, höchstens einmal je Stellung und Tag, abschaltbar über die vorhandene Einstellung für kurze Erklärungen, falls es eine gibt; sonst immer kurz. Der Fluss der Kette bleibt: keine zusätzliche Bestätigung nach richtigen Zügen. Tests je Übungsform.
- [x] RU.5 Zwillinge üben: Verwechslungen als Paar merken (im Lernstand, kleine Tabelle; Antwortart in `docs/kompetenz.md` unter `wiring` melden) und als eigene kurze Übung wiederholen: die Stellungen eines Paares oder Trios nacheinander, in zufälliger Reihenfolge, je mit Zugfrage; am Ende der Unterschied in einem Satz und beide Bretter im Wechsel. Einstieg in „Mein Repertoire“ („Ähnliche Stellungen unterscheiden“, auch ohne eigene Verwechslung: dann die Paare mit der größten Nähe) und als Baustein in „Heute“, sobald ein Paar offen ist. Ein Paar gilt als sicher nach drei fehlerfreien Durchgängen an drei Tagen. Tests.
- [x] RU.6 Hörbar: Alle Sätze aus RU.1 bis RU.5 sind feste Sätze oder „fester Satz, dann Zug“ und werden gesprochen. Liste der neuen festen Sätze so bereitstellen, dass `tools/stimme.mjs` sie mit einer Zeile aufnehmen kann; Zahl der Sätze und der Aufruf unter `wiring`. Test: kein Satz dieser Schicht wird mit stummem dritten Argument ausgegeben.
- [x] RU.7 Ton-Lücken in der ganzen App (`tools/ton-luecken.mjs` → `docs/ton-luecken.md`): je Bildschirm und Übungsform auflisten, welche Coach-Texte gezeigt, aber nicht gesprochen werden (stummes drittes Argument von `say`, Text nur über `innerHTML`, zusammengesetzte Sätze ohne Sprechform), mit Zahl und Beispiel. Danach schließen, was in den eigenen Dateien ohne neue Technik geht: feste Texte sprechen lassen, zusammengesetzte Sätze in „fester Satz, dann Zug“ umformen. Was bleibt (etwa Berichte mit vielen Zahlen), mit Grund und Vorschlag in der Liste lassen. `npm run check` meldet künftig neue stumme Coach-Texte als Hinweis.
- [x] RU.8 `docs/unterschied.md`: Format, Maß für die Nähe mit Begründung, Konstanten, Regeln für die Sätze, Abdeckung je System, Anleitung zum Neuberechnen nach Änderungen am Repertoire, Liste der festen Sätze.
- [x] RU.9 Buch und Engine im Kofferpacken und Sparring sichtbar (PLAN.md, Abschnitt 20; nach RU.3 einschieben, sobald `linien-wert.json` der Spur bt auf main liegt, sonst mit dem, was `linien.json` schon hergibt – Quelle `q`, Buchende `th`, Bewertung `e`): (a) In der Zugliste ist das Buchende markiert („Buch endet nach Zug 6 · es steht +0,3, etwas besser für Weiß“). (b) Jeder Zug der Liste ist antippbar und nennt seine Herkunft (Lektion, Systemzug, Großmeisterpartien, Spieler deiner Stärke, Stockfish mit Tiefe) und die Bewertung; bei Engine-Zügen den zweitbesten Zug mit Abstand oder „gleichwertig“; bei Buch- und Systemzügen, die nicht der beste sind, den Abstand zum besten. (c) Der Satz zum Buchende nennt Tiefe und Bewertung statt nur „Danach schlägt die Engine den Zug vor“. (d) Übersicht je System in „Mein Repertoire“: Zahl der Linien, Buchtiefe (kürzeste, mittlere, längste), Bewertung am Buchende. Die Züge werden beim Antippen auf dem Brett gezeigt. Tests.
- [x] RU.10 Nachbesserung RU.3 (Browserprüfung des Integrators, 29.12., 390×844, Musterkarte „Springer e5 und f4“, gespielt 0-0; **vor RU.4**, denn dort gilt dasselbe): (a) **Der laufende Text ist nicht zu sehen.** Nach der Antwort bleibt der Verlauf bei „Gesucht war Se5.“ stehen; alles Weitere und der ganze Text zu „Unterschied zeigen“ erscheint unterhalb des sichtbaren Bereichs, während das Brett schon die andere Stellung zeigt. Der neueste Satz steht immer sichtbar direkt unter dem Brett. (b) Die Frage „Dein Zug. Welcher Zug …?“ bleibt nach der Antwort und während der Vergleiche stehen; sie verschwindet mit der Antwort. (c) Der gespielte Zug wird nicht beurteilt: „Es folgt Lxg3 hxg3 e5 …“ sagt nicht, worauf das folgt, wer zieht und ob 0-0 schlecht ist. Zuerst das Urteil (wie bei den Zugkarten: gleich gut, spielbar, ungenau, Fehler, mit Abstand), dann ein Satz, was der Zug zulässt, dann die Folge mit Spieler je Zug, auf dem Brett vorgespielt. (d) Das Merkmal der Stellung aus RU.2 fehlt vor der Frage, obwohl die Karte es zeigen soll; fehlt zur Stellung ein Eintrag, sagt der Statusbericht, für wie viele Musterkarten das gilt, und die Lücke wird geschlossen. (e) Bei „Unterschied zeigen“ steht zuerst ein Satz, der sagt, was zu sehen ist („Sieht fast gleich aus, aber hier ist ein anderer Zug richtig.“), dann Unterschied, Zug dort, Grund. Zugfolgen über drei Halbzüge werden gespielt, nicht nur aufgezählt. Test: nach jeder Ausgabe ist der letzte Satz im sichtbaren Bereich (im Browser prüfen, Befund im Statusbericht). Gate grün.
- [x] RU.11 Linien heißen nach dem, was der Gegner tut (Browserprüfung des Integrators, 29.12.; der Eigentümer: „Ich weiß ja nie von 20 Linien, in welcher wir gerade sind“): In der Auswahl des Kofferpackens heißen neun von elf Londoner Linien fast gleich („Damenbauernspiel: beschleunigt London-System – ab 2.Lf4 Sc6“, „… – ab 2.Lf4 e6“). Jede Linie bekommt einen kurzen deutschen Namen aus dem, was sie unterscheidet („Er greift mit der Dame b2 an“, „Er stellt den Läufer nach f5“, „Er entwickelt früh den Springer nach c6“), darunter klein der Zug, an dem sie abzweigt; der Eröffnungsname steht höchstens in der Überschrift. Höchstens 40 Zeichen, je System eindeutig, für alle Systeme beider Farben, aus dem Abzweigzug abgeleitet und am Brett geprüft (nicht von Hand je Linie). `linien.json` nicht ändern (die Spur bt erzeugt sie neu): Der Name entsteht in der App oder in einer eigenen Funktion. Während der Übung steht er oben, damit man jederzeit weiß, wo man ist. Neue feste Sätze unter `wiring`. Tests: eindeutig je System, Länge, keine Person. Gate grün.

## ZG – Zeigen: jede Erklärung auch auf dem Brett (Eigentümer 28.12.)

**Ziel:** PLAN.md, Abschnitt 18. Jede Erklärung der App wird Satz für Satz auf dem Brett vorgeführt: Felder und
Figuren markiert, Beziehungen als Pfeile, genannte Züge gespielt. Eine Schicht an einer Stelle, die für alle
Übungsformen und alle vorhandenen und künftigen Texte gilt.
**Grenzen:** neue Dateien `zeigen.js`, `tests/zeigen*.mjs`, `tools/zeigen-abdeckung.mjs`, `docs/zeigen.md`; für den
Einbau `app.js` (nur die Ausgabe der Coach-Texte – `say`, die Textkästen, eine Einstellung – und was die Vorführung
braucht), `board.js` (nur ergänzen: Markierungen, Pfeile, Kennzeichen „Variante“; vorhandenes Verhalten bleibt),
`style.css`, `sw.js` (nur die Dateiliste), dazu `lanes/status/`, `handoff/` und Häkchen hier. In `app.js`, `baum.js`
und `kette.js` arbeiten gleichzeitig die Spuren be (Profil, Einstellungen) und ru (Repertoire): deren Stellen nicht
umbauen, fremde Tests unverändert lassen, vor jedem `ready` main hereinholen und Konflikte selbst lösen. `voice.js`
nur lesen und benutzen (`speak`/`norm` nicht ändern); fehlt dort etwas, etwa ein Signal am Ende eines Satzes, unter
`wiring` melden und bis dahin mit geschätzter Dauer arbeiten. `audio/` nicht anfassen, keine neuen Clips nötig. Die
Texte der Lektionen und Daten bleiben, wie sie sind (ihre Clips hängen daran); die Schicht liest sie nur. Kein Satz
nennt eine Person. Kein Push. Nicht warten: Bleibt eine Frage offen, die sinnvollste Annahme treffen, im
Statusbericht nennen, weiterarbeiten. Nach ZG.3 `ready` setzen, damit der Integrator im Browser prüfen kann.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen ZG.1 bis ZG.7.

- [x] ZG.1 `zeigen.js` (rein, ohne DOM, Speicher und Engine): `schritte(text, fen, {seite, zugNr})` zerlegt einen Text in Sätze und liefert je Satz `felder`, `figuren`, `pfeile` und `zuege` nach PLAN 18. Erkennt deutsche Notation mit und ohne Zugnummer, mit „...“, in Klammern, Rochade, Schach- und Mattzeichen; Figur mit Feld („Springer c6“, „Dame auf d4“, „der Läufer f1“); Beziehungen (hält, deckt, schützt, greift an, bedroht, fesselt, zielt auf, kontrolliert) nur, wenn sie am Brett stimmen; Umschreibungen (nimmt, schlägt, tauscht auf, zieht nach … zurück, rochiert, „nach ...a6“) nur, wenn genau ein regelgerechter Zug passt. Eine Zugfolge baut auf der Stellung auf, die die vorigen Züge desselben Satzes oder Absatzes ergeben; steht ein genannter Zug schon auf dem Brett (letzter Zug), wird er nicht noch einmal gespielt. Varianten („Nimmt …“, „Nach …?“, Konjunktiv) tragen `variante:true`. Was nicht auflösbar ist, bleibt Feldmarkierung oder entfällt. Tests: der Pflichtfall aus PLAN 18 (Satz 1: c6 markiert, Pfeile c6→e5 und c6→d4; Satz 2: Lxc6 als Variante, e5 markiert; Satz 3: Lxd6, Dxd6, Le2 in dieser Reihenfolge), dazu je Regel zwei Beispiele, die greifen, und zwei, die nicht greifen dürfen.
- [x] ZG.2 Vorführung auf dem Brett (`board.js` ergänzen, Ablauf in `app.js`): je Satz Markierungen und Pfeile; Zugfolgen Zug um Zug mit sichtbarem letzten Zug, Varianten erkennbar (Kennzeichen am Brett und im Text), danach wieder die echte Stellung. Der laufende Satz ist im Text hervorgehoben. Mit Ton läuft die Vorführung im Takt des gesprochenen Satzes, ohne Ton im ruhigen Tempo (Züge etwa 1,2 s). Während der Vorführung ist das Brett für Eingaben gesperrt; ein Antippen von „Weiter“ oder des Bretts beendet sie sauber. Die Vorführung ändert weder den Stand der Übung noch die Wertung. Bei „weniger Bewegung“ (prefers-reduced-motion) springen die Züge ohne Animation.
- [x] ZG.3 Einbau an einer Stelle: Jeder Coach-Text, der über `say` oder einen Textkasten erscheint, bekommt die Vorführung, in allen Übungsformen (Lektion, Kofferpacken, Sparring, Musterkarten, Fehlerkarte, Taktik-Folge, Partieblick, Blickschule, Begleiter), ohne Sondercode je Karte. Die Stellung, auf die sich ein Text bezieht, kommt vom Aufrufer oder ist die des Bretts in dem Moment. Sätze, Feldnamen und Züge im Text sind antippbar und zeigen sich erneut; ein Knopf „Zeig es mir“ führt die ganze Erklärung noch einmal vor. Einstellung „Erklärungen vorführen“: von selbst (Vorgabe) oder nur auf Tippen. Tests je Übungsform mit einem echten Text aus den Daten.
- [x] ZG.4 Abdeckung messen (`tools/zeigen-abdeckung.mjs` → Abschnitt in `docs/zeigen.md`): über alle festen Texte mit ihrer Stellung laufen (Lektionen, `warum.json`, `begleiter.json`, Notizen und Musterkarten in `repertoire.json`, Blickschule, feste Sätze der Widerlegung mit Beispielstellungen) und berichten: Anteil der Sätze, die ein Feld oder einen Zug nennen und etwas zeigen (Ziel mindestens 90 %); Liste der häufigsten nicht aufgelösten Wendungen. Danach die Regeln aus ZG.1 anhand dieser Liste nachschärfen. Test über alle Texte: jeder gezeigte Zug ist regelgerecht, jeder Pfeil stimmt am Brett (0 Verstöße).
- [ ] ZG.5 Erklärungen, die aus Daten mit eigener Folge kommen (Widerlegung, Warum, Faustregeln, Musterkarten, Taktik-Folge), führen diese Folge über dieselbe Vorführung vor, mit dem Grund je Zug als Satz zum Zug. Kein zweiter Mechanismus daneben: vorhandene Knöpfe wie „Zeig es“ nutzen die Schicht.
- [ ] ZG.6 Prüfung im Browser in Handybreite (390×844) an fünf Stellen: Pflichtfall im Kofferpacken, eine Lektion, eine Fehlerkarte, eine Taktik-Folge, eine Musterkarte; Bildschirmfotos nach `docs/forschung/shots/` nicht nötig, Befund im Statusbericht. Dabei prüfen: Text und Brett sind gleichzeitig sichtbar, ohne zu scrollen (der laufende Satz steht direkt unter dem Brett).
- [x] ZG.7 `docs/zeigen.md`: Regeln mit Beispielen, was bewusst nicht gezeigt wird, Abdeckung, Hinweise für das Schreiben neuer Texte (so formulieren, dass die Schicht sie zeigen kann).
- [x] ZG.8 Tempo und Vorspulen (PLAN.md, Abschnitt 21, Punkt 7; nach ZG.3): In jedem geführten Ablauf (Lektion, „Zeig mir“, Kofferpacken, Sparring, Musterkarten, Fehlerkarte, Taktik-Folge, Blickschule) gibt es dieselben Bedienelemente: Zurück, Pause, Vor für Schritte; „Überspringen“ beendet eine laufende Erklärung oder Vorführung sofort und sauber; Tempo 1×, 1,5×, 2× als Einstellung und als Schalter am Brett, es gilt für die Vorführung und für die Stimme (vorhandene Abspielrate in `voice.js` nutzen, nicht ändern). Tests je Ablauf: Überspringen lässt den Stand der Übung unverändert und führt zum nächsten Schritt.
- [x] ZG.9 Kurzfassung für Bekanntes: Wurde die Erklärung zu derselben Karte oder Stellung schon dreimal gezeigt und die Aufgabe seither richtig gelöst, erscheint nur der erste Satz mit dem Knopf „Ausführlich“; „Das kann ich schon“ springt in geführten Folgen zum nächsten Schritt, der noch nicht sitzt. Nach einem Fehler ist die Erklärung wieder vollständig. Der Zähler liegt beim vorhandenen Lernstand, keine zweite Buchführung. Tests.
- [ ] ZG.10 Kein Text ohne Brett: Ein Werkzeug oder Test listet je Übungsform die Coach-Ausgaben, die ein Feld, eine Figur oder einen Zug nennen und nichts zeigen; Ziel in geführten Abläufen: keine. `npm run check` meldet neue Fälle als Hinweis. Liste und Stand in `docs/zeigen.md`.

## VT – Vertiefung: Namen, Varianten, Verwertung (Eigentümer 28.12., Pilot)

**Ziel:** PLAN.md, Abschnitt 19. Zu einer Stellung der Lektionen und des Repertoires gibt es den Namen dessen, was
gespielt wird, und auf Wunsch eine Vertiefung: was der Gegner versuchen kann (mit Häufigkeit) und die eigene Antwort
darauf, der Weg zum greifbaren Vorteil, die Fallen und Mattbilder, und das Ausspielen gegen den Coach. Pilot: beide
Lektionen zum Englund-Gambit samt der Folge „Zeig mir“ dazu, im Londoner System die Stellungen gegen ...c5 mit ...Db6
und gegen ...Ld6, im Caro-Kann der Vorstoß mit 3...Lf5. Die Reihe über alle benannten Stellungen folgt nach der
Abnahme.
**Grenzen:** neue Dateien `vertiefung.js` (rein), `vertiefung-lauf.js` (Ablauf auf dem Bildschirm, bekommt wie
`baum.js` einen Kontext übergeben), `vertiefung.json`, `vertiefung-wert.json`, `tools/vertiefung.mjs`,
`tests/vertiefung*.mjs`, `docs/vertiefung.md`; in `app.js` höchstens 20 Zeilen (Knopf „Mehr wissen“ am Ende von
Lektion und „Zeig mir“, Namenszeile, Aufruf des Ablaufs), `style.css`, `sw.js` (nur die Dateiliste), dazu
`lanes/status/`, `handoff/` und Häkchen hier. In `app.js` arbeiten gleichzeitig die Spuren be, ru und zg: nichts
umbauen, fremde Tests unverändert lassen, vor jedem `ready` main hereinholen und Konflikte selbst lösen.
`openings.json` (Namen je Stellung), `traps.json`, `human.json`, `book.json`, `repertoire.json`, `lessons/`,
`folgen.js`, `widerlegung.js`, `faustregeln.js`, `matt.js`, `explain.js` nur lesen und benutzen; die Texte der
Lektionen bleiben, wie sie sind. Keine Daten aus dem Netz holen: fehlt ein Name oder eine Häufigkeit in den
vorhandenen Dateien, entfällt die Angabe und steht als Lücke im Statusbericht. Engine:
`STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 16 Fäden; das Gate rechnet nichts neu. Neue feste Sätze so
bereitstellen, dass `tools/stimme.mjs` sie mit einer Zeile aufnehmen kann (unter `wiring`, mit Zahl); `audio/` nicht
anfassen. Kein Satz nennt eine Person. Kein Push. Nicht warten: Bleibt eine Frage offen, die sinnvollste Annahme
treffen, im Statusbericht nennen, weiterarbeiten. Nach VT.4 `ready` setzen.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen VT.1 bis VT.7.

- [x] VT.1 `vertiefung.js` und Format: Eintrag je Stellung (Schlüssel EPD) mit `name` (Eröffnung, Variante, gegebenenfalls Falle und Motiv, aus `openings.json`, `traps.json` und den Lektionen), `versuch` (ein Satz: was der Gegner hier will), `antworten` (Züge des Gegners mit Anteil und Zahl der Partien, dazu der eigene Zug, ein Grund und die Folge), `verwertung` (Schritte bis zum greifbaren Ergebnis, je Schritt Zug und Grund, am Ende das Ergebnis vom Brett gezählt), `matts` (Mattbilder und Fallen beider Seiten als kurze Folgen). Funktionen zum Abfragen und zum Bilden der Sätze; jeder Satz wird gegen das Brett geprüft. Tests.
- [x] VT.2 `tools/vertiefung.mjs` → `vertiefung.json` für den Piloten: Antworten des Gegners aus den Partien echter Spieler (höchstens fünf, ab 3 % Anteil oder wenn Stockfish sie für die beste hält; die beste Verteidigung ist immer dabei, auch wenn sie selten gespielt wird), eigene Antwort und Folge mit Tiefe 20 oder mehr; Verwertung entlang der besten Verteidigung, bis Material oder Bewertung eindeutig sind (Schwellen in `docs/vertiefung.md` begründen) oder höchstens zwölf Halbzüge; Mattbilder aus den Varianten, in denen ein Matt in höchstens fünf Zügen erzwungen ist. Wörter nach Bewertung gestaffelt („gewonnen“, „klarer Vorteil“, „bequemer“, „ausgeglichen“), nie stärker als die Rechnung. Tests: jede Folge spielbar, jede Zahl aus den Daten belegt, kein „gewonnen“ unter der Schwelle, keine Person.
- [x] VT.3 Namen zeigen: In Lektion, „Zeig mir“, Sparring und Begleiter steht beim ersten Erreichen einer benannten Stellung der Name als Zeile über dem Text und wird einmal gesprochen („Das ist das Englund-Gambit.“). Antippen öffnet eine kurze Karte: was es ist, was der Gegner will, wie oft es auf dieser Spielstärke vorkommt, wie es objektiv steht. Kein Name wird zweimal hintereinander angesagt.
- [x] VT.4 „Mehr wissen“ (`vertiefung-lauf.js`): Am Ende einer Lektion und einer Folge „Zeig mir“ sowie an der Namenskarte der Knopf „Möchtest du mehr wissen?“. Dahinter vier Wege, einzeln wählbar: „Was er versuchen kann“ (Antworten nacheinander, jede auf dem Brett vorgespielt, mit Anteil, eigener Antwort und Grund; danach als Frage „Er spielt …: Was jetzt?“), „Vorteil auskosten“ (Verwertung Schritt für Schritt vorgespielt, dann selbst gegen die beste Verteidigung spielen), „Fallen und Matts“ (zuschauen, dann selbst setzen), „Ausspielen“ (gegen den Coach, Antworten nach Häufigkeit gewichtet; nach der Partie die Stelle, an der vom Weg abgewichen wurde). Alles wird auf dem Brett gezeigt, im Format der Folgen aus `folgen.js` (Züge, Pfeile, Zeichen), und gesprochen. Jeder Weg lässt sich jederzeit verlassen; der Stand der Lektion bleibt. Tests je Weg mit dem Englund-Gambit.
- [x] VT.5 Lernstand: Gelöste und verfehlte Fragen der Vertiefung zählen als Übung der Stellung (vorhandene Karten nutzen, keine zweite Buchführung); verfehlte Antworten kommen als Karte wieder. Antwortart für `docs/kompetenz.md` unter `wiring` melden.
- [x] VT.6 Prüfung im Browser in Handybreite (390×844): Englund-Gambit von der Lektion über den Namen in alle vier Wege; Befund im Statusbericht. Prüfen: Brett und laufender Satz gleichzeitig sichtbar, kein Weg endet in einer Sackgasse.
- [x] VT.7 `docs/vertiefung.md`: Format, Schwellen mit Begründung, Abdeckung des Piloten, Schätzung für die Reihe (Zahl der benannten Stellungen, Rechenzeit), Liste der festen Sätze, Lücken (fehlende Namen oder Häufigkeiten).
- [x] VT.8 Mehr Tiefe (Browserprüfung des Integrators, 29.12., 390×844, „London 6: Nicht im Autopilot spielen“ → „Möchtest du mehr wissen?“; **vor VT.5**). Aufbau, Namen und Häufigkeiten stimmen, die Erklärungen sind zu dünn. Allgemein lösen, für alle Einträge: (a) **Falscher Zug ohne Begründung.** Auf „Schwarz spielt: Sc6. Was jetzt?“ gespielt: Lf4. Antwort nur „Gesucht war: Sf3. …“, und sofort kommt die nächste Frage. Gebraucht: Urteil über den gespielten Zug mit Abstand (auch „geht auch“), was er zulässt, die Folge auf dem Brett, dann erst „Weiter“; nach einem Fehler dieselbe Frage später noch einmal. (b) **Leere Sätze.** „d5 ist ein stiller Zug“, „f6 ist ein stiller Zug“, „e4 ist ein stiller Zug“ erklären nichts. Kein Satz sagt nur, dass ein Zug still ist: Er nennt, was der Zug vorbereitet, freigibt, deckt, angreift oder verhindert (auch über den nächsten Zug der Folge); findet sich nichts, entfällt der Satz, und der nächste Zug wird gezeigt. Zahl der Einträge vorher und nachher im Statusbericht. (c) **Nur eine Ebene tief.** Je Antwort des Gegners werden nach dem eigenen Zug auch seine zwei, drei wahrscheinlichsten nächsten Züge und die eigene Antwort darauf gezeigt, mit Knopf „Hier weiter vertiefen“, bis Zug 8 bis 10 oder bis der Vorteil greifbar ist. Quelle: der Vorrat der Spur vr, sobald er da ist, sonst eigene Rechnung für den Piloten. (d) **Vorteil auskosten endet bei einem Bauern.** Neben der besten Verteidigung (ehrlich: „ein Bauer mehr, klarer Vorteil“) auch zeigen, was bei den häufigen Fehlern des Gegners zu gewinnen ist, bis das Ergebnis auf dem Brett steht. (e) **Matts für die eigene Seite fehlen.** „Fallen und Matts“ zeigt nur die Falle von Schwarz und lässt den Lernenden dann Schwarz spielen. Zuerst die Fallen, in die der Gegner läuft, und die Mattbilder für die eigene Seite; zur Falle des Gegners übt der Lernende die Abwehr aus eigener Sicht. Gibt es für eine Stellung kein erzwungenes Matt, sagt der Bericht das. (f) Der Name springt durch Zugumstellung („Englund-Gambit“ wird zu „Nimzowitsch-Verteidigung, Kennedy Variante, Hammer Gambit“): Innerhalb eines Eintrags bleibt der Name, den der Zugweg ergibt. (g) In den Fragen steht noch die Überschrift des letzten Abschnitts („De7“ bei der Frage nach Sc6). Tests je Punkt; Pflichtfall 1.d4 e5 2.dxe5 Sc6 3.Lf4. Gate grün.
- [x] VT.9 Eröffnungsnamen in richtigem Deutsch (Befund beim Vertonen, 29.12.; **sofort, vor allem anderen: der Schlusslauf der Stimme wartet darauf**). Von rund 330 Namenssätzen sind 28 grammatisch falsch („Das ist das Abgelehntes Damengambit“) und 62 enthalten englische oder ungebeugte Teile („normal Variante“, „modern Steinitz Verteidigung“, „Knight Angriff“, „Rare Defenses“). Eine Stelle für alle Anzeigen und Ansagen (Namenszeile, Karte, Titel der Vorrat-Folgen, Linien, Fortschritt): (a) Übersetzungstabelle für die Bestandteile, die in den Daten vorkommen (alle englischen Wörter in den Namen aus `openings.json`, die in der App auftauchen können, auflisten und übersetzen; Eigennamen bleiben, in deutscher Umschrift, wo üblich: Aljechin, Tschebanenko, Njeschmetdinow); üblicher deutscher Name, wo es einen gibt (Noahs Arche, Läuferspiel, Zweispringerspiel im Nachzug). (b) Artikel und Beugung aus dem Kopfwort („Das ist das abgelehnte Damengambit“, „Das ist die moderne Steinitz-Variante“), Bindestriche bei Personennamen („Najdorf-Variante“). (c) Lange Ketten kürzen: höchstens Eröffnung und eine Variante („Damenbauernspiel, beschleunigtes London-System“), der volle Name nur auf der Karte. (d) `openings.json` nicht ändern (Schlüssel), nur die Ausgabe. (e) `tools/stimme.mjs` holt die Sätze weiter über dieselbe Funktion. Tests: kein englisches Wort aus einer Sperrliste, kein ungebeugtes Adjektiv vor dem Kopfwort, Artikel passt, über alle Namen, die die App ansagen kann; 30 Beispiele vorher und nachher im Statusbericht. Gate grün, dann `ready`.

## BT – Buch und Engine: Tiefe und Gewissheit der Linien (Eigentümer 28.12.)

**Ziel:** PLAN.md, Abschnitt 20. Für jede Linie in `linien.json` und jeden eigenen Zug in `repertoire.json` steht
fest, belegt mit hoher Tiefe: Bewertung vor dem Zug, bester und zweitbester Zug, Verlust des gespielten Zugs, und ob
ein als Engine-Zug geführter Zug wirklich der beste ist. Abweichungen werden behoben, nicht nur gemeldet.
**Grenzen:** neue Dateien `tools/linien-pruef.py` (oder `.mjs`), `linien-wert.json`, `tests/linien-wert*.mjs`,
`docs/buch-und-engine.md`; ändern darf die Spur `tools/linien.py`, `tools/repertoire.py`, `linien.json` und
`repertoire.json` (nur über die Werkzeuge neu erzeugt, nie von Hand) und `sw.js` (nur die Dateiliste), dazu
`lanes/status/`, `handoff/` und Häkchen hier. Keine Oberfläche: `app.js`, `kette.js`, `baum.js` nicht anfassen (die
Anzeige baut die Spur ru in RU.9; ihr das Format unter `wiring` und in der Dokumentation nennen). Engine:
`STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 12 Fäden, lange Läufe fortsetzbar und in Teilen (Zwischenstand
speichern); das Gate rechnet nichts neu. Kein Satz nennt eine Person. Kein Push. Nicht warten: Bleibt eine Frage
offen, die sinnvollste Annahme treffen, im Statusbericht nennen, weiterarbeiten. Nach BT.2 `ready` setzen.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen BT.1 bis BT.5.

- [x] BT.1 Prüfwerkzeug und `linien-wert.json`: für jeden Halbzug jeder Linie mit Stockfish, drei Varianten, Tiefe 26 (bei knappen Abständen unter 15 Hundertsteln zusätzlich Tiefe 30): Bewertung vor dem Zug, bester Zug, zweitbester Zug mit Abstand, Verlust des Zugs der Linie; dazu die Fassung der Engine und die Einstellungen. Einstufung je Zug: `bester` (stabil vorn über die gerechneten Tiefen), `gleichwertig` (innerhalb von 10 Hundertsteln zum besten, der beste steht dabei), `schwächer` (mit Abstand). Format so kompakt, dass die App es mitladen kann (Zielgröße unter 300 kB); Beschreibung in `docs/buch-und-engine.md`. Tests: jeder Zug spielbar, Einstufung folgt aus den Zahlen.
- [x] BT.2 Bericht (`docs/buch-und-engine.md`): je System die Buchtiefe in Zügen (kürzeste, mittlere, längste Linie), die Bewertung am Buchende je Linie, die Zahl der Züge je Quelle, und die Liste aller als Stockfish-Zug geführten Züge (`q` = S), die bei Tiefe 26 nicht `bester` oder `gleichwertig` sind – eigene und gegnerische getrennt. Ebenso die eigenen Züge im Baum `repertoire.json` mit Quelle Stockfish.
- [x] BT.3 Beheben, gezielt statt Neubau (geändert 29.12.: der vollständige Neubau hätte viele Stunden gebraucht und auch Linien verändert, die in Ordnung sind; damit gingen Lernstand und Clips verloren). Linien ohne schwächeren eigenen Stockfish-Zug bleiben Zug für Zug, wie sie sind. In jeder betroffenen Linie wird der erste eigene Stockfish-Zug, der `schwächer` ist, durch den stabil besten ersetzt (bei Gleichstand der Zug, der zum System passt), und die Linie nur ab dieser Stelle neu fortgesetzt; danach die neuen Stellungen prüfen und wiederholen, bis keiner mehr `schwächer` ist. Ebenso die 15 Stellungen im Baum `repertoire.json`: Zug ersetzen, nur den Teilbaum darunter anpassen. Gegnerzüge bleiben, auch wenn sie schwächer sind (echte Gegner spielen so), ihr Abstand steht in den Werten. Linien parallel rechnen (mehrere Motoren zu je zwei Fäden, zusammen höchstens 16) statt ein Motor mit 16 Fäden; Zeitziel höchstens 90 Minuten. Linien-IDs bleiben gleich. Im Statusbericht zählen: geänderte Linien, Züge, Baumstellungen, betroffene Etappen-Fragen in `tools/linien-fragen.json` (Fragen, deren Zug wegfällt, entfernen und melden, nicht umschreiben). Buch-, Lektions- und Systemzüge bleiben, auch wenn sie nicht die besten sind; ihr Abstand steht in `linien-wert.json`.
- [x] BT.4 Wächter: ein Test liest `linien.json` und `linien-wert.json` und schlägt fehl, wenn eine Linie ohne Werte ist, wenn ein als Stockfish geführter eigener Zug `schwächer` ist oder wenn die Dateien nicht zueinander passen (Prüfsumme der Linien in `linien-wert.json`). Der Test rechnet nichts.
- [x] BT.5 Vertonung und Folgen melden: Welche festen Sätze und Zugansagen durch geänderte Linien neu gebraucht werden, unter `wiring` für den Integrator (mit Zahl); ebenso, was sich für den Lernstand ändert (Karten zu Stellungen, deren Zug wechselt).

## CO – Coach-Partie: Eröffnungen flexibel üben statt Linien pauken (Eigentümer 29.12.)

**Ziel:** PLAN.md, Abschnitt 21. Eine neue Übungsform „Mit dem Coach spielen“: eine Partie ab dem ersten Zug oder ab
einer benannten Stellung, in der der Coach jeden eigenen Zug unter den Möglichkeiten einordnet, begründet, die Wahl
lässt (eigene Variante weiter oder zurück zur Hauptvariante), wie echte Gegner antwortet, Fallen stellt und an jeder
Stelle Vertiefung anbietet. Dazu die Fallen-Runde, in die „Selbst üben“ führt.
**Grenzen:** neue Dateien `coachpartie.js` (rein: Urteil über Kandidaten, Wahl der Gegnerantwort, Zustand der Runde),
`coachpartie-lauf.js` (Ablauf auf dem Bildschirm, bekommt wie `baum.js` einen Kontext übergeben),
`tests/coachpartie*.mjs`, `docs/coachpartie.md`; in `app.js` höchstens 40 Zeilen (Einstiege, Aufruf, „Selbst üben“
nach „Zeig mir“ und am Ende von Fallen-Lektionen), `style.css`, `sw.js` (nur die Dateiliste), dazu `lanes/status/`,
`handoff/` und Häkchen hier. In `app.js` arbeiten gleichzeitig die Spuren be, ru, zg und vt: nichts umbauen, fremde
Tests unverändert lassen, vor jedem `ready` main hereinholen und Konflikte selbst lösen. Nur lesen und benutzen:
`engine.js` (Stockfish im Browser), `baum.js`, `kette.js`, `begleiter.js`, `warum.js`, `widerlegung.js`,
`faustregeln.js`, `explain.js`, `folgen.js`, `lessons/`, `repertoire.json`, `human.json`, `book.json`,
`traps.json`, `openings.json`. Die Dateien anderer laufender Spuren (`unterschied.json`, `vertiefung.json`,
`linien-wert.json`, `zeigen.js`) nutzen, wenn sie da sind; alles muss auch ohne sie arbeiten. Erklärungen laufen über
`say`, damit die Vorführung auf dem Brett (Spur zg) von selbst greift; keine eigene Vorführung daneben. Neue feste
Sätze so bereitstellen, dass `tools/stimme.mjs` sie mit einer Zeile aufnehmen kann (unter `wiring`, mit Zahl);
`audio/` nicht anfassen. Kein Satz nennt eine Person. Begleitung nur gegen den Coach, nie in Partien gegen Menschen.
Kein Push. Nicht warten: Bleibt eine Frage offen, die sinnvollste Annahme treffen, im Statusbericht nennen,
weiterarbeiten. Nach CO.3 `ready` setzen, damit der Integrator im Browser prüfen kann.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen CO.1 bis CO.8.

- [x] CO.1 Urteil über den Zug (`coachpartie.js`): `urteil(fen, zug, quellen)` ordnet einen Zug ein als `bester`, `gleich` (höchstens 10 Hundertstel hinter dem besten), `spielbar` (zweit- oder drittbeste Möglichkeit, höchstens 40 Hundertstel und kein Materialverlust), `ungenau`, `fehler`, mit Rang unter den Möglichkeiten, Abstand, dem besten Zug und Gründen. Quellen in dieser Reihenfolge: Repertoire-Baum (Zug und `ok`), vorgerechnete Werte, Rechnung im Browser mit drei Varianten (als Funktion übergeben). Gründe aus den vorhandenen Bausteinen (Warum, Widerlegung als Folge, Faustregeln, Unterschied); gibt es keinen einfachen Grund, sagt der Satz das ehrlich mit dem Abstand. „Autopilot“ wird erkannt, wenn der gespielte Zug der Zug des eigenen Systems aus den verwandten Stellungen ist und hier schlechter. Schwellen in `docs/coachpartie.md` begründen. Tests mit dem Pflichtfall (1.d4 e5: dxe5 `bester`, Lf4 `autopilot` mit Folge).
- [x] CO.2 Die Runde (`coachpartie-lauf.js`): Start ab Zug 1 eines Systems, ab einer Lektion, ab einer Falle oder ab einer benannten Stellung. Je eigenem Zug: Urteil, Erklärung, dann je nach Urteil – bei `bester` und `gleich` kurz weiter; bei `spielbar` die Wahl „In meiner Variante weiter“ oder „Zurück zur Hauptvariante“; bei `ungenau` und `fehler` die Folge zeigen, zurücknehmen, neu versuchen (nach dem zweiten Versuch den Zug zeigen). Vor dem eigenen Zug sagt der Coach, wo man steht (Name, letzter Zug des Gegners, was er ändert), nicht den Zug. Gegnerzug: im Baum nach Häufigkeit gewichtet, außerhalb nach `human.json`/`book.json`, sonst Stockfish auf der gewählten Stufe; in jeder Runde anders, Ungesehenes zuerst. Ende nach Zug 12 bis 15, bei entschiedener Stellung oder auf Wunsch. Abschluss: wo abgewichen wurde, was merken, welche Stellen als Karten wiederkommen; „Noch eine Runde mit anderer Variante“. Tests.
- [x] CO.3 Fallen-Runde und „Selbst üben“: Zu jeder Fallen-Lektion (`kind` avoid oder Falle), jeder Folge „Zeig mir“ und jedem Eintrag aus `traps.json`, der zum Repertoire gehört, gibt es eine geführte Runde: ab dem ersten Zug, der Coach stellt die Falle, der Lernende spielt selbst. Der Knopf „Selbst üben“ nach „Zeig mir“ und am Ende der Lektion führt hierhin (bisher öffnet er das Kofferpacken der Gruppe). Nach dem Bestehen: „Er kann auch anders angreifen. Nächste Variante?“ – alle sinnvollen Abzweigungen des Gegners nacheinander (aus Lektion, Baum, Vertiefung, sonst nach Häufigkeit und Rechnung). Pflichtfall aus PLAN 21 als Test, Zug für Zug.
- [x] CO.4 Einstiege: In „Mein Repertoire“ ist „Mit dem Coach spielen“ der erste Weg je System (Kofferpacken bleibt als „Linien festigen“ darunter); am Ende von Lektionen „Selbst üben“; in „Heute“ ein Baustein Coach-Partie, wenn ein System fällig ist (über die vorhandene Schnittstelle der Bausteine; `plan.js` nicht ändern – was dort nötig wäre, unter `wiring`).
- [x] CO.5 Vertiefen an jeder Stelle: Nach jeder Erklärung dieselbe Zeile von Angeboten – „Warum?“ (die ganze Kette: Folge, verlockende Züge, Rangliste), „Andere Variante“ (was der Gegner sonst spielt, vorgeführt), „Was wäre, wenn …“ (eigenen Zug aufs Brett ziehen und prüfen lassen), „Selbst spielen“, „Weiter“. Als Funktion gebaut, die auch andere Abläufe aufrufen können; in der Coach-Partie und der Fallen-Runde eingebaut. Kein Angebot führt in eine Sackgasse, jedes kehrt zur Stelle zurück.
- [x] CO.6 Lernstand und Abwechslung: gesehene und bestandene Varianten merken (vorhandene Karten nutzen), Ungesehenes zuerst, Verfehltes kommt als Karte wieder; je System eine Übersicht „8 von 14 Varianten gesehen, 5 sicher“. Antwortart für `docs/kompetenz.md` unter `wiring` melden.
- [x] CO.7 Prüfung im Browser in Handybreite (390×844): Fallen-Runde Englund-Gambit mit drei Abzweigungen; Coach-Partie Londoner System mit einem spielbaren Nebenzug (beide Wege der Wahl); Coach-Partie Caro-Kann als Schwarz. Befund im Statusbericht: Brett und laufender Satz gleichzeitig sichtbar, keine Sackgasse, Rechnung im Browser antwortet in unter drei Sekunden.
- [x] CO.8 `docs/coachpartie.md`: Ablauf, Schwellen mit Begründung, Quellen der Gegnerzüge, was der Coach sagen darf und was nicht, Liste der festen Sätze.
- [x] CO.9 Fallen-Runde vertiefen (Browserprüfung des Integrators, 29.12., 390×844, „London 6: Nicht im Autopilot spielen“ → „Selbst üben“, Variante 1; **vor CO.4**). Ablauf, Autopilot-Hinweis, Zurücknehmen und „Nächste Variante“ sind sehr gut. Offen: (a) **Richtige Züge ohne Grund.** Nach dxe5, Sf3, Lf4, Ld2, Sc3, Sd4 steht nur „Das ist der Zug deines Repertoires.“ Dazu gehört je ein Satz, warum er hier richtig ist („Ld2 stellt sich ins Schach und greift die Dame an. Den Bauern b2 darf Schwarz nehmen.“), aus Lektion, Folge, Warum oder Begleiter; bei Wiederholung kurz (ZG.9). (b) **Züge des Gegners ohne Absicht.** „Der Gegner spielt Sb4.“ sagt nicht, was droht. Nach jedem Gegnerzug ein Satz zur Drohung oder Absicht („Sb4 droht Schlagen auf c2 mit Schach.“), ohne den eigenen Zug zu verraten. Stellt er eine Falle, sagt der Coach nach dem Bestehen, worin sie bestand. (c) **Zu früh zu Ende.** Die Runde endet nach Tb1; die Pointe der Folge (Sdb5 mit Angriff auf die Dame und Drohung auf c7) und der Weg bis zum greifbaren Vorteil fehlen. Weiterspielen bis zum Ergebnis auf dem Brett, mindestens so weit wie die gezeigte Folge. (d) **Falscher Zug (h3 statt Sd4):** „Schwarz gewinnt die Dame und einen Bauern für einen Springer.“ nennt nur das Ergebnis; dazu die Folge auf dem Brett und der Grund, was der Zug übersehen hat. (e) Der Abschluss reiht Sätze ohne Bezug („Schwarz gewinnt einen Läufer.“): je Abweichung Zug, was geschah, was richtig war, in einem Satz. (f) Der letzte Satz ist vom Knopfbereich halb verdeckt; der neueste Satz ist immer ganz zu sehen. Tests mit dem Pflichtfall; Browserprüfung. Gate grün.
- [x] CO.10 Platz für den Text (Schlussprobe des Integrators, 29.12., 390×844; **blockiert den nächsten Push**). In der Coach-Partie bleiben für den Verlauf nur 129 px: Unter dem Brett stehen die Leiste der Vorführung (mit „Das kann ich schon“ zweizeilig), darunter drei Zeilen Knöpfe („Warum?“, „Andere Variante“, „Was wäre, wenn …“, „Selbst spielen“, „Weiter“ bzw. „Runde beenden“), dazu der Kasten „Dein Zug?“. (a) Die Angebote stehen in **einer** waagerechten Reihe kleiner Knöpfe (44 px hoch, seitlich rollbar), „Weiter“ in derselben Zeile rechts fest, „Runde beenden“ wandert zur Zurück-Taste. (b) Die Leiste der Vorführung ist immer eine Zeile (Zurück, Pause, Vor, Tempo, Überspringen als Zeichen mit Beschriftung für Vorleser; „Das kann ich schon“ als Zeichen oder hinter Überspringen) und nimmt keinen Platz ein, wenn nichts läuft; die Höhe des Verlaufs springt dabei nicht (Platz reservieren oder überlagern). Das gilt für alle Abläufe, die Leiste gehört sonst der Spur zg – sie weiß Bescheid und ändert dort gerade nichts. (c) „Zeig es mir“ als kleines Zeichen in der Zeile statt als eigene Knopfzeile, Tippfläche weiter 44 px. (d) Ziel: Verlauf mindestens 220 px bei 390×844 und 180 px bei 390×760 in Coach-Partie, Fallen-Runde, Vertiefung, Kofferpacken und Sparring, mit laufender Vorführung; Test im Browser mit Zahlen im Statusbericht. (e) Doppelter Rest im Satz: „Sf3 ist so gut wie der Zug deines Repertoires, Lf4. **Sf3.** Du entwickelst den Springer.“ (f) Keine festen Sätze ändern (die Stimme läuft gerade). Gate grün.
- [x] CO.11 Plan und Engine abwägen (PLAN.md, Abschnitt 23; Entscheidung des Eigentümers, 29.12.: „beide erwähnen und abwägen lehren“). (a) **Pilotstellungen:** nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 d6 4.c3 gegen 4…Lg4 (Plan d3, stärker Db3: Läufer hat b7 verlassen, Dame greift b7 und f7 an) und gegen 4…Sf6 (Plan d3, stärker Sg5: Springer und Läufer gegen f7). Dazu aus `docs/vorrat-abweichungen.md` alle Stellungen des Repertoires, in denen ein anderer Zug um mindestens 40 Hundertstel stärker ist und die in `human.json` vorkommen; Zahl im Statusbericht. (b) **Ablauf in Coach-Partie, Sparring, Musterkarten und Vertiefung:** Kommt man in eine solche Stellung, sind beide Züge richtig. Nach dem eigenen Zug stellt der Coach beide nebeneinander: Plan (was der eigene Aufbau will, was der Gegner mit seinem Aufbau will, was der Zug dazu beiträgt), Gegenvorschlag (was er sofort bringt, was man danach können muss, die Folge über drei bis sechs Halbzüge auf dem Brett), und **die Frage zum Abwägen**: „Woran erkennst du, dass sich das Abweichen hier lohnt?“ mit drei Antworten, eine richtig (das Merkmal am Brett), Begründung in einem Satz. Danach Wahl, womit man weiterspielt. (c) **Urteil und Sprache:** Ein Zug des eigenen Systems oder Repertoires heißt nie „ungenau“ oder „nicht unter den besten“, solange er nichts verliert (kein Material, kein Matt, höchstens 100 Hundertstel); Satzform „Das ist dein Plan. Stockfish sieht noch mehr in {zug}, weil …“. Der Plan steht im ersten Satz, die Zahl höchstens im zweiten. Auch die Vertiefung (vt) und die Zugkarten halten sich daran; Fundstellen in deren Dateien darfst du ändern. (d) **Absicht des Gegners:** In benannten Stellungen sagt der Coach, was der Aufbau des Gegners will (Begleiter-Einträge, Notizen des Baums), bevor er nach dem Zug fragt; Abdeckung zählen, Lücken als Liste. (e) `repertoire.json` bleibt, wie es ist. Tests mit beiden Pilotstellungen, dazu: kein Systemzug bekommt ein abwertendes Wort. Neue feste Sätze unter `wiring` mit Zahl. Browserprüfung 390×800. Gate grün.
- [x] CO.12 Was der Gegner vorhat (Antwort auf co-q6: ja; PLAN 23, Punkt 2): Für die 60 wahrscheinlichsten benannten Stellungen ohne Satz (`node tools/co-absicht.mjs 60`) je ein bis zwei Sätze: Was baut der Gegner mit diesen Zügen auf, wohin will er in den nächsten zehn Zügen, worauf muss ich achten? Lehrbuchwissen über den Aufbau (typische Hebel, Felder, Figurenwege), am Brett geprüft (jedes genannte Feld, jede Figur, jeder mögliche Zug stimmt), nichts, was nicht zur Stellung passt; kein Satz verrät den eigenen Zug. Reihenfolge: Londoner, Caro-Kann, Slawisch, Italienisch. Ablage in einer eigenen Datei (`absicht.json`, Schlüssel EPD), Zugriff an einer Stelle, damit Sparring, Vertiefung und Namenskarte sie ebenfalls zeigen. Höchstens 200 Zeichen je Satz; ein zweiter Durchgang prüft nur Richtigkeit und Sprache. Abdeckung vorher und nachher, feste Sätze unter `wiring`. Gate grün.

## VR – Vorrat: tief vorausgerechneter Baum und fertige Folgen (Eigentümer 29.12.)

**Ziel:** PLAN.md, Abschnitt 22. Coach-Partie, Fallen-Runde, Vertiefung und „Zeig mir“ antworten sofort aus
vorgerechneten Daten. Die Rechnung im Browser bleibt nur für Züge, die niemand erwartet.
**Grenzen:** neue Dateien `vorrat.js` (rein: laden, abfragen), `vorrat/<system>.json`, `tools/vorrat.mjs` (oder
`.py`), `tests/vorrat*.mjs`, `docs/vorrat.md`, dazu `sw.js` (Pakete erst bei Bedarf in den Zwischenspeicher),
`lanes/status/`, `handoff/` und Häkchen hier. Keine Oberfläche: `app.js`, `baum.js`, `kette.js` und die Dateien der
Spuren co, vt, ru, zg und bt nicht ändern, das Format unter `wiring` und in `docs/vorrat.md` nennen. Quellen nur
lesen: `repertoire.json`, `linien.json`, `human.json`, `book.json`, `elite.json`, `traps.json`, `openings.json`,
`lessons/`, `widerlegung.js`, `warum.js`, `faustregeln.js`, `explain.js`, `folgen.js`. Nichts aus dem Netz holen.
Engine: `STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 16 Fäden mit `nice -n 15` (andere Spuren rechnen
gleichzeitig), feste Tiefe statt Zeit, Zwischenstand außerhalb des Repositorys unter `$HOME/.cache/schachcoach-vorrat`,
fortsetzbar; lange Läufe im Hintergrund, währenddessen an Modul, Tests und Doku arbeiten. Das Gate rechnet nichts neu.
Kein Satz nennt eine Person. Kein Push. Nicht warten: offene Fragen mit der sinnvollsten Annahme lösen und im
Statusbericht nennen. Nach VR.2 und danach je fertigem System `ready` setzen.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen VR.1 bis VR.6.

- [x] VR.1 Format und Modul: je Stellung (EPD) Name, falls bekannt, Bewertung mit Tiefe, Antworten des Gegners mit Anteil und Zahl der Partien, eigene Möglichkeiten (bester, gleich gute, spielbare, häufige Fehler) je mit Abstand, Folge und Grund. `vorrat.js`: Paket laden, Stellung abfragen, Zug einordnen, Gegnerzug nach Häufigkeit ziehen. Umfang vor dem Rechnen schätzen (Stellungen, Rechenzeit, Dateigröße) und im Statusbericht nennen. Tests.
- [x] VR.2 Pilot: Londoner System samt Englund-Gambit. Gegnerzüge ab 2 % Anteil sowie die beste Verteidigung und alle bekannten Fallen, bis Zug 14 oder bis die Stellung entschieden ist; in zwei Stufen (geändert 29.12.). **Stufe 1, höchstens 3 Stunden bei 16 Fäden:** Stellungen nach der Wahrscheinlichkeit ordnen, mit der sie erreicht werden (Produkt der Anteile), sehr seltene weglassen, bis das Zeitbudget passt; Tiefe 20 mit drei Varianten, die wahrscheinlichsten Stellungen, die Hauptzüge und die Fallen Tiefe 24. Knapper Abstand ist kein Grund für Tiefe 30: dann heißt es „gleich gut“. **Stufe 2, unterbrechbar:** dieselben Stellungen nach Wahrscheinlichkeit auf 24, Fallen und Hauptzüge auf 30. Gemessen im Statusbericht: Anteil der Partien aus `human.json`, die der Baum bis Zug 6, 8 und 10 abdeckt.
- [x] VR.3 Übrige Systeme, zuerst für alle Stufe 1 (zusammen höchstens 8 Stunden), dann Stufe 2, in dieser Reihenfolge: Caro-Kann (alle Abspiele), Slawisch, Italienisch, danach der Rest des Repertoires. Je System ein Paket, Zielgröße höchstens 600 kB ausgeliefert (gzip); wird es größer, zuerst seltene Gegnerzüge kürzen und das nennen.
- [x] VR.4 Fertige Folgen: aus dem Baum je System die lehrreichsten Folgen im Format von `folgen.js` erzeugen (Fallen beider Seiten, Verwertung bis zum greifbaren Vorteil, Mattbilder, häufige eigene Fehler mit Widerlegung). Jeder Satz am Brett geprüft; keine Bewertung in Worten, die stärker ist als die Rechnung. Doppelte zu vorhandenen Folgen entfallen.
- [x] VR.5 Wächter: Test prüft ohne Rechnung, dass jede Folge spielbar ist, jeder Wert eine Tiefe trägt, jede Häufigkeit belegt ist und die Pakete zum Repertoire passen (Prüfsumme). Abweichungen zwischen Vorrat und `repertoire.json` (anderer bester Zug bei höherer Tiefe) als Liste an die Spur bt unter `wiring`.
- [x] VR.6 `docs/vorrat.md`: Format, Abfragen mit Beispiel für co und vt, Abdeckung und Größe je System, Rechenzeit, Anleitung zum Nachrechnen, Zahl der festen Sätze für die Vertonung.

## Schnittstelle der Kinder-Spuren (KZ, KL, KG) – festgelegt, damit niemand wartet

Alles unter `kinder/`, reine Module ohne DOM, Speicher und Engine, außer `kinder/lauf.js` und `kinder/ansicht.js` (KZ).
Altersgruppen: `k5` (5–7), `k8` (8–10), `k11` (11–13), `k14` (ab 14). Text ist immer `{k8:"…", k5?, k11?, k14?}`; fehlt
eine Gruppe, gilt `k8`. Jede Spur baut gegen diese Formen mit eigenen Probedaten und tauscht sie aus, sobald die
echten auf main liegen. Änderungen an der Form nur, wenn nötig, und dann hier und in `docs/kinder.md` nachtragen.

- `kinder/pruefung.js` (KL): `start({gruppe})` → Zustand; `naechste(z)` → `{id, thema, art, fen, text, ziel, hilfe}` oder
  `null`; `antwort(z, {ok, tipp, sek})` → Zustand; `ergebnis(z)` → `{stufe, kann:[thema], ueben:[thema], satz}`.
- `kinder/stufen.js` (KL): `STUFEN` `[{id, titel, themen}]`; `lektionen(stufe, gruppe)` → `[{id, stufe, thema, titel, ziel,
  schritte}]`; Schritt `{art:'zeig'|'zusammen'|'allein'|'spiel', fen, seite, text, zuege?, pfeile?, felder?, ziel?, hilfe?,
  aufgabe?:'zug'|'felder'|'wahl', wahl?:[Text], warum?}` (docs/kinder.md, Abschnitt Lektion).
  `art` einer Aufgabe: `zug` (ziel = erlaubte SAN), `felder` (ziel = Felder zum Antippen), `wahl` (ziel = Index).
- `kinder/gegner.js` (KG): `zug(fen, {staerke:1..8, rng, rechne})` → UCI; `anpassen(staerke, ergebnis)` → Stärke;
  `warnung(fen, uci)` → `null` oder `{art, felder, text}` (vor groben Fehlern des Kindes).
- `kinder/aufgaben.json` (KG): `{v, themen:{<thema>:[[id, fen, zuege, schwierigkeit 1..5]]}}`.
- `kinder/turnier.js` (KG): `plan({heute, turnier, minuten, stand})` → `[{tag, bausteine:[{typ, thema, minuten}]}]`; `REGELN`
  (Turnierwissen als Lektionen im Format der Stufen).
- Themen (gemeinsame Kennungen): `turm laeufer dame koenig springer bauer schlagen schach abwehr matt patt rochade
  umwandlung enpassant wert gedeckt ungedeckt tausch drohung matt1 mattdame mattturm grundreihe schaefermatt gabel
  fesselung spiess abzug mitte entwicklung italienisch schwarz_e4 schwarz_d4 fallen uhr beruehrt notation remis ruhe`.

## KZ – Kinder: Zugang und Oberfläche (Eigentümer 29.12., Pilot 8 bis 10)

**Ziel:** PLAN.md, Abschnitt 24, Punkte 1, 4, 6, 7, 8. „Wer spielt?“, getrennte Daten, die Kinderansicht und die
Abläufe für Prüfung, Lektionen, Partie und Elternseite.
**Grenzen:** neue Dateien `zugang.js`, `kinder/lauf.js`, `kinder/ansicht.js`, `kinder/kinder.css`, `tests/kz*.mjs`,
`docs/kinder.md`; in `app.js`, `lernen.js`, `profil.js`, `partien.js`, `plan.js`, `lichess.js` nur, was für getrennte Zugänge
nötig ist (Schlüssel über eine Funktion aus `zugang.js`), `index.html`, `sw.js` (nur Dateiliste, Nummer nicht), dazu
`lanes/status/`, `handoff/`, Häkchen. In `app.js` arbeitet gleichzeitig co (CO.11): fremde Stellen nicht umbauen, vor
jedem `ready` main hereinholen. Kein Name, kein Alter, kein Fortschritt im Repository, auch nicht in Tests („Kind A“).
Kein Push. Nicht warten, Annahmen nennen. `ready` nach KZ.1, KZ.3 und KZ.5.

- [x] KZ.1 Zugänge: `zugang.js` liefert je Zugang die Speicherschlüssel und Datenbanknamen. Der erste Zugang behält die heutigen Schlüssel **unverändert** (kein Umzug, kein Verlust; Test: alter Stand vor und nach der Einführung bytegleich). Weitere Zugänge haben eigene Schlüssel für Lernstand, Einstellungen, Kompetenz, Partien, Profil; der persönliche Plan, das Profil vom PC und die Lichess-Anmeldung gehören nur zum ersten. Anlegen (Name frei wählbar, Altersgruppe, Zeichen aus eigenen SVG), Wechseln, Umbenennen, Löschen mit Rückfrage; Export und Import je Zugang. Gibt es nur einen Zugang, startet die App wie bisher; in den Einstellungen steht „Weiteren Zugang anlegen“. Ab zwei Zugängen fragt sie beim Start „Wer spielt?“ (merkt sich den letzten, ein Tipp genügt). Wechsel vom Kinderzugang zum ersten nur mit einer kleinen Hürde für Erwachsene.
- [x] KZ.2 Kinderansicht: eine Startseite mit einem großen nächsten Schritt („Weiter mit: Nichts verschenken“), darunter Weg, Spielen, Aufgaben, Für Eltern. Große Tippflächen (mindestens 56 px), Brett so groß wie möglich, ein Gedanke je Bildschirm, alles gesprochen, Tempo und Wiederholen immer da. Eigene, ruhige Gestaltung mit den vorhandenen Farben und Figuren, hell und dunkel; keine Punktejagd, keine Serie, die reißt, kein Vergleich.
- [x] KZ.3 Einstieg und Prüfung: „Weißt du schon, wie man Schach spielt?“ – „Ja“, „Ein bisschen“, „Noch nicht“. Bei „Ja“ und „Ein bisschen“ die Prüfung (`kinder/pruefung.js`), bei „Noch nicht“ gleich Stufe 0. Aufgaben am Brett (ziehen, Felder antippen, wählen), nach jeder Aufgabe eine kurze, ehrliche Rückmeldung mit Erklärung auf dem Brett; jederzeit abbrechen und später fortsetzen. Am Ende: was schon klappt, wo es losgeht, ein Knopf zum Start.
- [x] KZ.4 Lektionsablauf: zeigen, zusammen, allein, kleines Spiel; Erklärungen über `say`, damit die Vorführung greift; nach zwei Fehlversuchen Hilfe in Stufen, nach dem dritten zeigen und später noch einmal; Wiederholung über `lernen.js` in kleinen Portionen; Ende nach fünf bis zehn Minuten mit einem Satz, was gelernt wurde.
- [x] KZ.5 Partie gegen den Anfänger-Gegner (`kinder/gegner.js`): Farbe und Stärke wählt die App, „leichter“ und „schwerer“ gehen immer; Warnung vor groben Fehlern mit Zurücknehmen (abstellbar); auf Wunsch „Was will er?“; nach der Partie genau eine Sache, die gut war, und eine zum Üben, aus dieser Partie, auf dem Brett.
- [x] KZ.6 Für Eltern (hinter der kleinen Hürde): was sitzt, was als Nächstes kommt, wie man am echten Brett helfen kann; Turniertermin, Trainingsplan (`kinder/turnier.js`), Minuten je Tag; Export. Keine Zahl ohne Erklärung.
- [x] KZ.7 Prüfung im Browser: Handy 390×800 und Tablet 820×1180, hell und dunkel, vom ersten Öffnen bis zum Ende der Prüfung und einer Lektion; Wechsel der Zugänge ohne Datenverlust. Befund im Statusbericht. `docs/kinder.md`.
- [x] KZ.8 Pilot schließen (Browserprüfung des Integrators, 29.12., 390×800, vom Anlegen bis zur Partie; **vor KZ.6**). Zugang, Startseite, Prüfung, Ergebnis und Partie sind gut; ein Kind, das die Regeln kennt und Figuren übersieht, landet richtig bei „Nichts verschenken“. Offen: (a) **Die Lektionen erscheinen nicht.** Nach der Prüfung führt der große Knopf zu „Das kommt sehr bald.“: `stufen()` in `kinder/ansicht.js` importiert `kinder/stufen.js`, ruft aber nie `laden(stufe, daten)` für `DATEIEN` auf, `lektionen()` liefert deshalb `[]`, und `mitProbe` springt ein. Dateien laden (die Stufe des Kindes zuerst), in die Dateiliste von `sw.js`, `PROBE` entfernen, sobald alles echt ist. Test ohne Probedaten: vom Ergebnis der Prüfung bis in den ersten Schritt der ersten echten Lektion, für die Stufen 0 bis 3. (b) **Antworten und Hilfsknöpfe sehen gleich aus:** Bei „Was siehst du?“ stehen „Matt“, „Schach, aber kein Matt“, „Kein Schach“ neben „Tipp“ und „Später weiter“. Antworten groß und untereinander, Tipp und Später klein und abgesetzt. (c) „Fertig“ bei Aufgaben mit Feldern klingt nach Aufhören: „Prüfen“. (d) Eine falsche Antwort erscheint in einem roten Kasten mit Warndreieck; für Kinder ruhiger (neutrale Farbe, kein Warnzeichen), die Markierung auf dem Brett bleibt. (e) Nach einer falschen Antwort auch sagen, warum die gewählte Figur nicht stimmt („Den Läufer beschützt der Bauer auf f7.“), vom Brett berechnet, dann erst die Lösung. (f) Doppeltes Satzzeichen: „Heute: Was ist eine Figur wert?. Tipp auf …“. (g) Die erste Aufgabe setzt das Wort „ungedeckt“ voraus; für `k8` „Welche schwarze Figur wird von niemandem beschützt?“ (Text gehört kl, dort in `kinder/pruefung.json` ändern ist freigegeben; „gedeckt“ und „ungedeckt“ führt die Lektion ein). Danach `ready`.
- [x] KZ.9 Lektion abrunden (zweite Browserprüfung des Integrators, 29.12., Lektion „Was ist eine Figur wert?“ bis zum Ende; **sofort, danach kommt der Pilot zum Kind**). Der Weg vom Anlegen bis „Heute hast du gelernt …“ trägt. Offen: (a) **Die alte Frage bleibt stehen:** nach der richtigen Antwort, im kleinen Spiel („Dein Springer hat die Wahl“, obwohl kein Springer da ist) und bis zur Auswertung. Der Aufgabenkasten verschwindet mit der Antwort; im kleinen Spiel steht dort dessen Ziel. (b) Die Frage steht doppelt, als Blase und im Kasten: nur im Kasten. (c) „Richtig. Richtig gewählt: …“: Beginnt die Erklärung selbst mit einem Lob, entfällt das erste Wort; über alle Texte geprüft. (d) **Das kleine Spiel gibt keine Rückmeldung.** Nach jedem Schlag kurz sagen, was gewonnen ist („Turm, das sind 5.“), sichtbar mitzählen und die übrigen Züge zeigen („noch 3 Züge“); verliert das Kind etwas, ebenso ehrlich. Am Ende ein Satz zum Ergebnis („Du hast 6 Punkte geholt: einen Turm und einen Bauern.“) und, wenn es deutlich mehr gab, ein Zug, der besser war, auf dem Brett. „Fertig“ heißt dort „Ich höre auf“. (e) Der Einstieg nennt sechs Werte in einer Blase: einzeln zeigen, je Figur ein Satz mit der Figur auf dem Brett, danach alle nebeneinander zum Behalten; allgemein: höchstens zwei Sätze je Blase bei `k8`. (f) Nach dem ersten Fehlversuch mehr als „Versuch es noch einmal.“: ein Hinweis, worauf zu schauen ist (`hilfe` des Schritts). Tests; drei weitere Lektionen (gedeckt, ungedeckt, „Was will er?“) selbst im Browser bis zum Ende spielen, Befund im Statusbericht. Alle festen Kindersätze der Stufen 0 bis 3, der Prüfung, der Partie und der Oberfläche als eine Liste für die Vertonung (Aufruf und Zahl unter `wiring`). Dann `ready`.
- [x] KZ.10 Kleinigkeiten aus der dritten Browserprüfung des Integrators (29.12.; vier Lektionen der Stufe 2 bis zum Ende gespielt, 390×800 und 820×1180, hell und dunkel: Spiel, Zähler, Ergebnis und Pfeil tragen). (a) Schlusssatz „… Was will er?.“: endet das Ziel mit „?“, kein Punkt dahinter; über alle Ziele geprüft. (b) Im kleinen Spiel ist „Ich höre auf“ der große blaue Knopf, obwohl das Kind ziehen soll: beide Knöpfe zurückhaltend, keiner als Hauptknopf; „Später weiter“ und „Ich höre auf“ klingen gleich, also dort nur einer („Spiel beenden“, führt zum Ergebnis), „Später weiter“ bleibt über den Pfeil oben links bzw. im nächsten Schritt erreichbar. (c) Der Zähler bricht auf dem Handy mit einem Punkt am Zeilenende um: Zug-Zahl in eine eigene Zeile oder ohne Trennpunkt. Tests, dann `ready`.
- [x] KZ.12 **Zuerst, vor KZ.11: Zugang finden und wechseln** (Rückmeldung vom Handy, 29.12.: Zugang angelegt, danach war nirgends zu sehen, wie man ihn öffnet; die alten Daten blieben geladen). (a) Ab zwei Zugängen steht auf der Startseite oben links bzw. neben Lautsprecher und Zahnrad das Zeichen des aktiven Zugangs mit Namen; Antippen öffnet „Wer spielt?“. Aus dem Kinderzugang heraus weiter nur mit der kleinen Hürde. (b) Im Formular schließt „Fertig“ oben rechts das Fenster, ohne etwas anzulegen, und das sieht wie Speichern aus: dort „Abbrechen“; ist schon ein Name eingetragen, vorher fragen. Fehlt der Name, das Feld markieren, den Hinweis direkt darunter zeigen und die Tastatur öffnen. (c) Nach dem Anlegen: „Kind A ist angelegt. Jetzt öffnen?“ mit „Jetzt öffnen“ als Hauptknopf, darunter „Später“ und der Hinweis, wo man wechselt. Schließen über den Rand oder die Zurück-Taste nach dem Anlegen lässt den Zugang bestehen und zeigt den Hinweis auf der Startseite. (d) In den Einstellungen steht „Zugänge“ ganz oben, nicht nach den Repertoirelisten, als Liste mit „Wechseln“ je Zugang. (e) Browserprüfung 412×790 mit Berührung: anlegen, wechseln, zurück, mit Fertig/Zurück-Taste an jeder Stelle. Erlaubt dafür: `zugang.js` und die nötigen Zeilen in `app.js`, `index.html`, `style.css`. Danach sofort `ready`.
- [x] KZ.11 Turnier und Rätsel für das Kind erreichbar machen (Befund des Integrators, 29.12.: `REGELN` aus `kinder/turnier.js` und `kinder/aufgaben.json` sind fertig, aber nirgends angeschlossen; nur der Plan auf der Elternseite ist es). (a) Stufe 6 „Dein erstes Turnier“: `lektionen(6, gruppe)` liefert `REGELN`; ist ein Turniertermin eingetragen, erscheinen sie rechtzeitig von selbst (spätestens ab vier Wochen vorher je eine zwischen den anderen Lektionen), auch wenn die Stufen davor nicht fertig sind. (b) Rätsel: auf der Startseite „Rätsel“ mit fünf Aufgaben am Stück, passend zu dem, was schon gelernt ist, Schwierigkeit steigt und fällt mit den Antworten, falsch Gelöstes kommt wieder; ruhige Rückmeldung mit Lösung auf dem Brett. (c) Der große nächste Schritt folgt dem Trainingsplan, wenn einer da ist: heute Lektion, Rätsel oder Partie, danach „Für heute bist du fertig“. (d) Partie mit einfacher Uhr als Wahl (10 Minuten je Seite), ohne Druck: Ablauf der Zeit beendet die Partie ruhig, die Elternseite kann sie ausschalten. Dateien in `sw.js` Liste `F` nachtragen (`turnier.js` steht schon), neue feste Sätze in `festeSaetze` aufnehmen. Tests, Browserprüfung 390×800 und 820×1180, `docs/kinder.md`.

## KL – Kinder: Prüfung, Lernweg und Texte (Eigentümer 29.12., Pilot 8 bis 10)

**Ziel:** PLAN.md, Abschnitt 24, Punkte 2, 3, 6. Inhalte und Texte, geprüft am Brett.
**Grenzen:** neue Dateien `kinder/pruefung.js`, `kinder/pruefung.json`, `kinder/stufen.js`, `kinder/stufen/*.json`,
`tools/kinder.mjs`, `tests/kl*.mjs`, `docs/kinder-lernweg.md`, dazu `lanes/status/`, `handoff/`, Häkchen. Übrige Module nur lesen
(`matt.js`, `faustregeln.js`, `blickschule.js`, `widerlegung.js`). Engine `STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 8
Fäden, vorab; das Gate rechnet nichts. Keine Texte, Level oder Figuren anderer Lern-Apps oder Bücher übernehmen;
eigene Stellungen und Geschichten. Kein Push. Nicht warten. `ready` nach KL.1 und KL.3.
**Sprache:** gutes Deutsch wie von einer Deutschlehrerin: kurze, vollständige Sätze, höchstens 12 Wörter bei `k8`, ein
Gedanke je Satz, abwechslungsreiche Satzanfänge, keine Kette von „dann“, keine Verniedlichung, kein Lob ohne Grund
(„Gut gesehen: Der Turm war ungedeckt.“), Fachwörter beim ersten Mal erklärt. Ein zweiter Durchgang prüft nur die Sprache.

- [x] KL.1 Prüfung: mindestens 36 Aufgaben zu den Themen der Stufen 0 bis 4, je Thema drei verschiedene Stellungen, damit eine Wiederholung nicht dieselben zeigt; Beginn in der Mitte, Auswahl nach den Antworten, 8 bis 14 Aufgaben je Durchgang, höchstens fünf Minuten; einmal Pech führt nicht zur niedrigsten Stufe. Ergebnis mit Stufe, Können, Übungsthemen und einem freundlichen, wahren Satz. Simulation mit fünf gedachten Kindern (kennt nichts, kennt Züge, kennt Regeln, verschenkt Figuren, kann einfache Taktik): jedes landet auf der richtigen Stufe.
- [x] KL.2 Stufe 0 und 1 (`k8`): je Figur eine Lektion, dann Schach, Abwehr, Matt, Patt, Rochade, Umwandlung, en passant.
- [x] KL.3 Stufe 2 und 3 (`k8`), das Herz des Piloten: Wert, gedeckt, ungedeckt, Tausch, „Was will er?“; Matt in einem Zug, mit Dame und König, mit zwei Türmen, Grundreihe, Schäfermatt setzen und abwehren. Je Thema mindestens zwei Lektionen mit je drei Aufgaben „allein“; jede Lösung eindeutig oder alle Lösungen zugelassen, mit chess.js und Stockfish geprüft.
- [x] KL.4 Stufe 4 und 5 (`k8`): Gabel, Fesselung, Spieß, Abzug; Mitte, Entwicklung, Rochade; Italienisch mit Weiß bis Zug 6 mit dem Warum je Zug; mit Schwarz 1…e5 und 1…d5; die Fallen, die auf Kinderturnieren vorkommen, und wie man ihnen ausweicht.
- [x] KL.5 Texte für `k5`, `k11`, `k14` zu Stufe 0 bis 3 (`k5`: sehr kurz, fast alles gezeigt; `k11`: mehr Hintergrund; `k14`: sachlich).
- [x] KL.6 `docs/kinder-lernweg.md`: Reihenfolge mit Begründung, Quellen zur Didaktik ohne Zitate, Zahl der festen Sätze für die Vertonung, offene Punkte.

## KG – Kinder: Gegner, Aufgaben, Turnier (Eigentümer 29.12., Pilot 8 bis 10)

**Ziel:** PLAN.md, Abschnitt 24, Punkte 3 (Stufe 6) und 5.
**Grenzen:** neue Dateien `kinder/gegner.js`, `kinder/aufgaben.json`, `kinder/turnier.js`, `kinder/turnier.json`,
`tools/kinder-aufgaben.mjs`, `tests/kg*.mjs`, `docs/kinder-gegner.md`, dazu `lanes/status/`, `handoff/`, Häkchen. Aufgabenquelle:
`$HOME/.local/share/schachcoach/puzzle.csv` (Lichess, CC0; in `docs/lizenzen.md` ergänzen). Engine wie KL, höchstens 8
Fäden. Kein Push. Nicht warten. Sprache wie KL. `ready` nach KG.1 und KG.3.

- [x] KG.1 Gegner in acht Stärken vom ersten Spiel bis etwa Vereinsanfänger: spielt wie ein Kind (sieht einfache Schläge, übersieht Deckungen, zieht Figuren heraus, greift gern an), Fehler nehmen mit der Stärke ab, nie sinnlose Selbstaufgabe in Serie, nie mehr als eine geschenkte Figur in vier Zügen; ab Stärke 3 rochiert er meist. Antwort unter einer Sekunde ohne Engine bis Stärke 5, darüber mit `rechne`. Turnier der Stärken gegeneinander (vorab, 200 Partien je Paar): jede Stärke gewinnt mindestens 60 % gegen die nächstschwächere. `anpassen`: nach zwei Siegen etwas stärker, nach zwei Niederlagen etwas schwächer.
- [x] KG.2 `warnung`: warnt nur vor echten groben Fehlern (Figur ungedeckt eingestellt, Dame angegriffen, Matt in einem Zug zugelassen), höchstens dreimal je Partie, nennt den Grund, nicht den besseren Zug.
- [x] KG.3 Aufgaben: je Thema `matt1 ungedeckt gabel fesselung spiess abzug grundreihe schaefermatt` mindestens 120 leichte Aufgaben (Wertung 400 bis 1000, kurze Lösung, wenige Figuren zuerst), nach Schwierigkeit 1 bis 5 geordnet, eindeutige Lösung geprüft, Dateigröße höchstens 250 kB.
- [x] KG.4 Turnierwissen (`REGELN`, `k8`): Schachuhr, berührt – geführt, Aufschreiben der Züge (mit Übung am Brett), Remis und Patt, was bei einem unmöglichen Zug geschieht, Schiedsrichter rufen, Hand geben, Ruhe vor dem Zug, nach einer Niederlage. Nach den Grundsätzen der FIDE-Regeln in eigenen Worten; wo Kinderturniere abweichen können, sagt der Text „Frag vor dem Turnier nach“.
- [x] KG.5 `plan`: Trainingsplan vom heutigen Tag bis zum Turniertermin (zwei Wochen bis drei Monate, 10 bis 20 Minuten je Tag, ein freier Tag je Woche): Aufbau, Wiederholung, Partien mit Uhr, letzte Woche ruhiger, am Tag davor nur Leichtes. Aufholen ohne Druck, wenn Tage ausfallen. Tests mit vier Terminen.
- [x] KG.6 `docs/kinder-gegner.md`: Aufbau, gemessene Stärken, Quellen, Zahl der festen Sätze.


## Schnittstelle Laut mitdenken (MA, MP) – festgelegt, damit niemand wartet

- **Paket (Klartext)** `SCM1`: 4 Byte `SCM1`, 4 Byte Länge des Kopfs (uint32, little endian), Kopf als JSON (UTF-8), danach
  die Tonbytes. Kopf: `{v:1, id, art:'spiel'|'coach'|'sparring', beginn:ISO, seite:'w'|'b', fen, mime, dauer:ms,
  zuege:[{ply, san, vor:FEN, t:ms}], coach:[[von,bis]], luecken:[[von,bis]], ergebnis?}`. Alle Zeiten in ms ab Beginn des
  Tons; `coach` = Zeiten, in denen der Coach spricht; `luecken` = Unterbrechungen (App im Hintergrund, Anruf).
- **Verschlüsselt** `SCME1`: 5 Byte `SCME1`, 65 Byte flüchtiger öffentlicher Schlüssel (P-256, unkomprimiert), 12 Byte IV,
  dann AES-256-GCM (Schlüssel: HKDF-SHA-256 über das ECDH-Geheimnis, Salz leer, Info `schachcoach-mitdenken-1`).
  Dateiname `mitdenken-<JJJJMMTT-HHMM>.scm`. Öffentlicher Schlüssel: `mitdenken.pub` (Base64, 65 Byte).
- **Rückweg:** zusätzliches Feld `denken` im Profil: `{v:1, partien:n, ursachen:[{art, n, satz}], stellen:[{fen, zug, besser,
  ursache, gesagt, satz, tag}]}`; `ursache` ∈ `nicht_gesehen`, `falsch_bewertet`, `falsch_gerechnet`, `nicht_getraut`,
  `ohne_plan`, `richtig_gedacht`. Fehlt das Feld, ändert sich nichts.

## MA – Laut mitdenken: Aufnahme in der App (Eigentümer 29.12.)

**Ziel:** PLAN.md, Abschnitt 25. **Grenzen:** neue Dateien `mitdenken.js` (rein: Paket, Verschlüsselung, Zeitmarken),
`mitdenken-lauf.js` (Mikrofon, Speicher, Anzeige), `tests/ma*.mjs`, `docs/mitdenken.md` (Teil App); kleine Haken in
`app.js`, `coachpartie-lauf.js`, `baum.js` (Sparring), `voice.js` (nur Beginn und Ende des Sprechens melden, falls `onseg`
nicht reicht), `profil.js` (Feld `denken` durchlassen), `style.css`, `sw.js` nur Liste `F`. Nicht: `kinder/`, `zugang.js`,
`tools/`, `audio/`, Cache-Nummer. Keine Netzaufrufe, kein Sprachmodell, keine Spracherkennung des Browsers. Texte nie
auf eine Person beziehen. Kein Push. Nicht warten: Gegen die Schnittstelle mit eigenem Testschlüssel bauen.

- [x] MA.1 `mitdenken.js`: Paket packen und lesen, verschlüsseln mit WebCrypto, Zeitmarken je Zug; Tests mit Testschlüssel
  (nur im Test erzeugt), Rundreise bytegleich, falscher Schlüssel scheitert sauber. Fehlt `mitdenken.pub`, ist die
  Funktion ausgeblendet.
- [x] MA.2 Aufnahme: Mikrofon erst nach Antippen von „Laut mitdenken“ (Mono, Opus etwa 24 kbit/s, Echounterdrückung an),
  Ton laufend in Stücken in einer eigenen IndexedDB sichern, sodass nach einem Absturz höchstens fünf Sekunden fehlen; Bildschirm
  wach halten; App im Hintergrund oder Mikrofon weg: Lücke vermerken, beim Zurückkommen ehrlich melden und weiter
  aufnehmen. Deutliches Zeichen „Aufnahme läuft“ mit Dauer, Pause und Stopp, ohne das Brett zu verkleinern. Freigabe
  verweigert: ein klarer Satz, die Partie läuft ohne Aufnahme weiter. Im Kinderzugang gibt es die Funktion nicht (Test).
- [x] MA.3 Einbau in Partie gegen den Coach (`play`), Coach-Partie und Sparring: Schalter vor dem Start, gemerkt; je Zug
  eine Zeitmarke; Zeiten, in denen der Coach spricht, stehen im Kopf. Eine kurze Einladung zum Denken einmal zu Beginn
  („Sag, was der Gegner will, welche Züge du siehst und warum du dich entscheidest.“), danach keine Rückmeldung zum Gesagten.
- [x] MA.4 Nach der Partie und unter „Ich“: Liste der Aufnahmen (Datum, Dauer, Übergabestand), anhören, löschen (mit Rückfrage),
  „An den PC geben“ über das Teilen-Menü des Geräts, sonst als Datei speichern; immer verschlüsselt. Nach dem Teilen gilt eine
  Aufnahme als „übergeben“, gelöscht wird nur von Hand. Speicherbedarf anzeigen.
- [x] MA.5 Rückweg: Feld `denken` anzeigen. An der Stelle im Partieblick bzw. bei der Fehlstellung „Das hast du gedacht:
  …“, die Ursache in einem Satz, der bessere Zug auf dem Brett gezeigt; unter „Ich“ die häufigsten Ursachen. Fehlerstellen
  mit Ursache speisen die passende Übung (Drohung sehen, Rechnen, Bewerten, Plan). Probedaten in den Tests.
- [x] MA.6 Browserprüfung mit künstlichem Mikrofon (Chromium: `--use-fake-device-for-media-stream`), 390×800 hell und dunkel: Partie
  mit Aufnahme, Pause, Hintergrund, Ende, Übergabe; Datei mit dem Testschlüssel lesen. Befund im Statusbericht,
  `docs/mitdenken.md`.

## MP – Laut mitdenken: Auswertung auf dem PC (Eigentümer 29.12.)

**Ziel:** PLAN.md, Abschnitt 25. **Grenzen:** neue Dateien `tools/mitdenken.py`, `tests/mp*.mjs` bzw. `tests/mp*.py`,
`docs/mitdenken-pc.md`; `tools/meine.py` nur, um das Feld `denken` ins Profil zu übernehmen. Keine App-Dateien. Private Daten
nur unter `.cache/meine/denken/` und `~/.kai/schachcoach/`; Ton, Abschrift, Befunde, Schlüssel und Ordnerpfade nie ins
Repository, nie in Commit-Texte oder Statusberichte. Alles lokal, keine Netzaufrufe außer dem Laden schon vorhandener
Modelle; GPU nur über `kai gpu run`, Modell danach entladen. Python nur mit `uv`. Kein Push. Nicht warten: Testpakete
selbst nach der Schnittstelle bauen, Ton dafür mit der vorhandenen TTS-Umgebung sprechen lassen (erfundene Partie).

- [x] MP.1 `mitdenken.py schluessel`: Schlüsselpaar anlegen, privat nach `~/.kai/schachcoach/mitdenken.key` (nur für den Nutzer
  lesbar, nie überschreiben, nie ausgeben), öffentlich nach `mitdenken.pub`. In dieser Spur nur mit Testschlüsseln in einem
  Zwischenordner ausführen; das echte Paar legt der Integrator an.
- [x] MP.2 `holen`: neue `.scm`-Dateien aus dem in `~/.kai/schachcoach/mitdenken.json` eingetragenen Ordner lesen, entschlüsseln,
  prüfen, ablegen; schon Bekanntes überspringen, Beschädigtes melden, Quelldateien nie löschen.
- [x] MP.3 `abschrift`: lokal abschreiben, Deutsch, mit Zeit je Wort (vorhanden: faster-whisper large-v3, large-v3-german,
  CrisperWhisper, Parakeet v3; an drei Testaufnahmen mit Schachwörtern vergleichen, das beste nehmen). Feldnamen und
  Figuren richtigstellen („Springer eff drei“ → Sf3), nur wenn der Zug in der Stellung möglich ist, sonst Wortlaut lassen.
  Stellen, in denen der Coach spricht, ausblenden. Erfundene Sätze in Stille erkennen und verwerfen.
- [x] MP.4 `zuordnen`: jeder Satz zum Zug, vor dem er fiel; dazu Stellung, gespielter Zug, Bedenkzeit, Stockfish (die drei besten
  Züge, Verlust, Drohung des Gegners). Ausgabe je Partie als Arbeitsblatt für die Einordnung durch Claude, mit Anweisung und
  strengem Antwortformat.
- [x] MP.5 `pruefen`: die Antwort annehmen, wenn jede Ursache mit wörtlichem Zitat aus der Abschrift belegt ist, jeder genannte Zug in
  der Stellung geht und die Engine-Aussage stimmt; sonst mit Grund zurückweisen. Schweigen heißt „nichts gesagt“, nie
  „nicht gesehen“. Angenommenes zu `denken` zusammenfassen (Muster erst ab drei Belegen) und über `meine.py` ins Profil geben.
- [x] MP.6 Ganzer Weg mit zwei erfundenen Partien vom Paket bis zum Profil, ein Aufruf `mitdenken.py alles` bis zum Arbeitsblatt;
  gemessene Zeiten, Fehlerquote der Abschrift bei Zügen, `docs/mitdenken-pc.md`.

## ST – Stimme für Sätze mit Zügen, Zahlen und Namen (Eigentümer 29.12., vom Handy)

**Befund:** In der Runde „Selbst üben“ bleibt der Coach stumm: „Eröffnung: …“, „Der Gegner spielt Sf6.“, „Diese Stellung kennst du
auch über 1.d4 Sf6 2.Lf4 d5.“, „Dein Zug? (Zug 3)“. Gesprochen werden dort nur feste Sätze (`FESTE`, `TAFEL` in
`coachpartie-lauf.js`), alles mit Zug, Zahl oder Name bekommt `null`. Für den Lernenden ist das ein Fehler: **Was der Coach in
einer Übung sagt, ist zu hören**, wenn der Ton an ist.
**Ziel:** Sätze werden aus aufgenommenen Bausteinen zusammengesetzt: Satzteil + Zugansage + Satzteil. **Grenzen:** `voice.js`
(`segments`, Zerlegung in der Satzmitte), `tools/stimme.mjs`, `tools/ton-luecken.mjs`, `docs/ton-luecken.md`, `tests/st*.mjs`,
`tests/voice.test.mjs`; Ton-Argumente in `coachpartie-lauf.js`, `coachpartie.js`, `baum.js`, `kette.js`, `vertiefung-lauf.js`,
`vertiefung.js`, `app.js`. Nicht: `speak`, `norm` und `hash` (vorhandene Clips bleiben gültig), `audio/` (der Integrator lässt einsprechen),
`kinder/`, Cache-Nummer. Keine Sprachausgabe des Geräts, nur Stimme B. Spur ma arbeitet gleichzeitig an kleinen Haken in
`app.js`, `coachpartie-lauf.js` und `voice.js`: kleine Änderungen, oft mergen. Kein Push. Nicht auf Clips warten: mit
gedachtem Index testen.

- [x] ST.1 `segments`: Züge und Zugfolgen mitten im Satz erkennen („Der Gegner spielt“ + „Springer nach f6“), Zugnummern in Folgen
  weglassen, Zahlen („Zug 3“, „noch 4 Züge“) als eigene Bausteine; ganze Sätze gehen vor. Fehlt ein Baustein, bleibt es wie
  bisher stumm (`miss`), nie ein halber Satz. Position für das Mitlaufen (`at`) stimmt je Baustein. Eindeutigkeit: „a“ und
  „b“ als Wörter nicht mit Feldern verwechseln.
- [x] ST.2 **Zuerst die Coach-Runde**, dann Sparring, Kofferpacken, Fallen, Vertiefung, Lektion: jede Meldung bekommt eine
  Sprechfassung. Lange Zugfolgen gesprochen kürzen, wenn mehr als vier Halbzüge („Diese Stellung kennst du auch aus einer
  anderen Zugfolge.“); „Dein Zug?“ statt der Zugnummer; Statistik darf stumm bleiben. Nicht mehr sagen als nötig: wiederholte Sätze
  („Dein Zug?“) höchstens einmal je Runde sprechen. Reihenfolge und Dauer im Browser prüfen: Der Lernende darf jederzeit
  ziehen, der Ton bricht dann ab.
- [x] ST.3 Eröffnungsnamen: richtiges Deutsch in Schrift und Ton („Beschleunigtes London-System“ statt „beschleunigt
  London-System“); Regel in `vertiefung.js` für Beugung vor dem Nomen, über alle Namen des Repertoires und des Vorrats geprüft. Liste der
  Namen, die in den Übungen vorkommen können, für die Vertonung.
- [x] ST.4 `stimme.mjs`: alle neuen Bausteine sammeln (Zahl nennen, Satzteile so geschnitten, dass sie natürlich klingen; Satzmelodie: offene
  Teile vor einem Zug als solche kennzeichnen). `ton-luecken.mjs` kennt die Bausteine; ein Test spielt zehn Coach-Runden, fünf Sparrings
  und fünf Vertiefungen durch und verlangt, dass jede Meldung (außer Statistik) zusammensetzbar ist. Zahl der neuen Clips und
  Aufruf unter `wiring`, dann `ready`.

## Schnittstelle Meisterkurse (KU, KF, KE, KN, KA) – festgelegt, damit niemand wartet (Eigentümer 29.12., Nachtauftrag)

PLAN.md, Abschnitt 26. **Ein Drehbuch, drei Ausgaben:** aus einer Datendatei je Kurs entstehen die Lektion in der App, das Video
(quer 1920×1080, hochkant 1080×1920 als Kurzfassung) und der feste Link. Jede Spur baut gegen diese Formen mit eigenen Probedaten
und tauscht sie aus, sobald die echten auf main liegen. Änderungen an der Form nur, wenn nötig, dann hier und in
`docs/meisterkurse/format.md` nachtragen (das macht KU; die anderen nennen den Wunsch unter `wiring`).

- **Kurs** `kurse/<id>.json` (reine Daten, je Kurs genau eine Datei; Kennung `e-<name>` Eröffnung, `n-<name>` Endspiel):
  `{v:1, id, art:'eroeffnung'|'endspiel', rang, titel, kurz, seite:'w'|'b', gruppe, fen?, ziel?:'gewinn'|'remis', merksatz,
  quellen:[{k, art:'buch'|'partie'|'statistik'|'engine'|'tablebase', text, url?}], teile:[Teil], ueben:[Übung], kurzfassung?:[Teilnummern]}`.
  Teil wie in `folgen.js`: `{k:'Kapitel', s?:'SAN bis zur Startstellung', fen?, art?:'abweichung', z:[Schritt]}`.
- **Schritt**, drei Formen: (1) `'Text'`; (2) `[Züge in SAN, Text, {a:'e2e4 d6f4r' Pfeile, f:'e5 d4' Felder, m:'!'…'??', h:'BBSE'}]`
  wie in `folgen.js`, neu `f` und `h`; (3) **Frage** zum Mitmachen im Format der Lektionen:
  `{q:'Was spielst du?', m:'Bxh7+', t:'warum dieser Zug', h?:'Tipp', ok?:{SAN:'warum auch gut'}, w?:{SAN:'warum nicht' | ['warum nicht','Widerlegung als SAN-Folge']},
  sonst:'Antwort auf jeden anderen Zug', a?, f?, hk?:'B', karte?:true}`. Der Film hält an der Frage an, nimmt den Zug auf dem Brett, erklärt
  und läuft mit `m` weiter. `karte:true` trägt Stellung und Zug in die Wiederholung ein.
- **Herkunft** `h`: ein Buchstabe je Halbzug des Schritts: `B` Buch/Theorie, `M` Meisterpartie (Quelle in `quellen`), `S` Statistik
  (`human.json`, `elite.json`), `E` Stockfish, `T` Tablebase. Fehlt `h` an einem Zug nach dem Buch, schlägt die Prüfung fehl.
- **Werte** `kurse/<id>.wert.json` (erzeugt, nie von Hand): `{v:1, k:{<EPD>:{cp|matt, t:Tiefe} | {tb:'win'|'draw'|'loss', dtz?, dtm?}}}`, aus Sicht von Weiß wie
  `folgen-wert.json`. Zugzeichen entstehen aus den Werten (Schwellen wie in `folgen.js`), nie von Hand gegen die Rechnung.
- **Übung** (Selberspielen): `{fen, seite, ziel:'matt'|'gewinn'|'remis'|'umwandlung', text, zuege?:Höchstzahl, baum?:{<EPD>:[beste Gegenwehr als SAN, …]}}`;
  der Gegner zieht aus `baum` (Tablebase), sonst rechnet Stockfish im Browser (`engine.js`).
- **Modul** `kurse.js` (KU; rein, ohne DOM, Speicher und Engine): `pruefe(K)` → Liste von Fehlern (Form, Legalität, Herkunft, Zeichen); `bilder(K)` →
  Bilder wie `Fo.bilder`, dazu `{frage:{…}, felder:[…], nr}` (`nr` = laufende Nummer des Schritts); `schritte(K)`; `texte(K)` (alle Sätze für die Stimme);
  `karten(K)`; `link(K,nr)` → `#kurs=<id>&zug=<nr>` und `ausLink(hash)`; `kapitel(K)` → `[{k, nr}]`; `kurz(K)` → Kurs nur mit den Teilen der Kurzfassung.
  `kurse/index.json` `[{id, art, rang, titel, kurz, seite, gruppe, stand:'plan'|'entwurf'|'geprueft'}]` erzeugt `node tools/kurs-pruef.mjs --index`;
  nur der Integrator committet es. Der Test verlangt: jeder Eintrag hat eine gültige Datei (nicht umgekehrt).
- **Abspieler** `kurse-lauf.js` (KU): `spiele(ctx, K, {ab:nr, wert})` mit dem `ctx` von `Fo.zeige`, dazu `ctx.zug()` (Zug des Lernenden vom Brett).
- **Listen** (KE, KN): `kurse/plan/eroeffnungen.json`, `kurse/plan/endspiele.json` – Auswahl, Rang, Stellungen, Zugfolgen, Rechnungen; keine Lehrtexte.
- **Regeln für alle:** Kursdaten werden einzeln nachgeladen (`fetch`, `import()`), nie in die Startliste `F` von `sw.js`; Cache-Nummer ändert nur KAI.
  `speak`, `norm`, `hash` bleiben. Dateien der Spur st nicht ändern: `voice.js`, `coachpartie*.js`, `baum.js`, `kette.js`, `vertiefung*.js`,
  `tools/stimme.mjs`. Nichts ins Netz senden; lesen erlaubt nur, wo der Abschnitt es nennt. Kein Satz nennt eine Person, außer belegten Meistern in
  `quellen`. Videos und Zwischenstände nie ins Repo: `$HOME/.local/share/schachcoach/kurse/` (ist das nicht beschreibbar: `/tmp/schachcoach-kurse/`, im Status nennen).
  Stockfish: `STOCKFISH=$HOME/.local/bin/stockfish`, `nice -n 15`, Fäden laut Abschnitt (alle zusammen höchstens 28). Kein Push. Nicht warten:
  offene Fragen mit der sinnvollsten Annahme lösen und im Status nennen. Oft `ready` setzen (nach jedem Punkt), damit die anderen darauf bauen.
- **Maßstab für Texte** (gilt für KA und jede Serie): jede Erklärung zugleich am Brett (Pfeile, Felder, Züge); nie nur „richtig“ oder „falsch“, sondern
  warum dieser Zug, warum der verlockende andere nicht, was der Plan ist, was der Gegner will; der Plan geht vor dem Engine-Zug (ist etwas deutlich
  stärker: beides nennen und abwägen); Stellung wiedererkennen statt auswendig lernen; ein Gedanke pro Satz, du-Form, keine Textbausteine;
  Fehler des Gegners heißen Fehler, zuerst die beste Verteidigung zeigen, nie ein Matt als erzwungen ausgeben, das es nicht ist.
- **Nachtrag des Eigentümers (29.12., gilt vorrangig; Wortlaut in PLAN.md, Abschnitt 26, Punkt 10): übertragbare Muster als Rückgrat, Stufen bis 2500,
  Fallen für beide Seiten, Statistik 1400 bis 3000, belegte Partien, Dramaturgie, Merksprüche.** Die Form wächst so (alles zusätzlich, nichts Altes ändert sich):
  - **Stufe:** Kurs und Teil tragen `stufe` (`1400|1600|1800|2000|2200|2500`; fehlt sie am Teil, gilt die des Kurses). Der Kern jedes Kurses ist für 1400 verständlich.
    Teil mit `tiefer:true` = freiwillige Vertiefung einer höheren Stufe: Die App fragt davor („Willst du wissen, was ein Meister hier sieht?“; Ja spielt den Teil, Nein springt
    weiter), das Video zeigt nur den Kern und nennt den Link. Keine getrennten Filme je Stufe.
  - **Muster:** dritte Kursart `art:'muster'`, Datei `kurse/m-<name>.json`, zusätzlich zu den Kursfeldern: `zeichen:['Erkennungszeichen, ein Satz', …]`,
    `bedingungen:[{k, text, f?, a?}]` („geht nur, wenn …“, mit Feldern und Pfeilen), `geht:[Stelle]`, `gehtNicht:[Stelle]`, `in:[mindestens drei Kennungen e-…]`.
    **Stelle** = `{fen, s?:'SAN vom Anfang bis zur Stellung', aus:'e-<id>' oder Name der Eröffnung, m:'Schlüsselzug', folge:[SAN…], warum, fehlt?:'k der verletzten Bedingung', besser?:'SAN'}`.
    Verweis: `muster:['m-…']` an Kurs, Teil und im Objekt eines Schritts oder einer Frage; der Abspieler zeigt dort „Das kennst du aus …“ mit Sprung in den Musterkurs.
    `kurse.js`: `mischung(M, n, zufall)` → gemischte Übung „Geht das hier?“ aus `geht` und `gehtNicht` (erst Ja/Nein, dann der Zug beziehungsweise der bessere Zug; Begründung über die
    verletzte Bedingung). Übertragung statt Auswendiglernen: nie zweimal hintereinander dieselbe Eröffnung.
  - **Falle:** Teil `art:'falle'` mit `fuer:'w'|'b'` (wer sie stellt), `haeufig:{n, anteil, stufe}` (wie oft der Fehlzug in den Daten kommt; unter n = 100 kein Anteil),
    `gesund:true|false` (`true`: der Zug ist auch gegen die beste Antwort gut; `false`: er hofft nur auf den Fehler) und der richtigen Verteidigung als Folge. Jeder
    Eröffnungskurs hat mindestens eine Falle, die die Seite des Lernenden stellt, und eine, in die sie selbst tappen kann.
  - **Statistik nach Stufen:** Schritt `{stat:'<EPD>'|true, text?}` (`true` = die Stellung, die gerade auf dem Brett steht): Tafel „So spielen es 1400 … 2500+ … Großmeister“
    unter oder neben dem Brett, Daten aus `kurse/stufen.json` (Spur sf; Form im Abschnitt SF). Kein Satz nennt eine Häufigkeit, die nicht dort oder in `human.json` steht.
  - **Partiebezug:** `quellen`-Eintrag `{k, art:'partie', weiss, schwarz, ort, jahr, ergebnis, url, zuege?:'SAN der ganzen Partie', legende?:true}`. Spieler, Ort, Jahr und Züge müssen
    belegt und legal nachgespielt sein (Test); ohne Beleg weglassen. Keine erfundenen Zitate oder Anekdoten; was nur überliefert ist, trägt `legende:true` und heißt im Text
    „der Überlieferung nach“. Lebende Personen sachlich. Fremde Kommentare nie übernehmen.
  - **Merksprüche:** eine gemeinsame Datei `kurse/merksprueche.json` `{<kennung>:{text, fuer:'<kurs-id>'}}`; `merksatz` im Kurs ist die Kennung dort (üblich: die Kurskennung).
    Genau ein Spruch je Muster, Eröffnung und Endspiel: kurz, bildhaft, richtig, gern mit Rhythmus, kein erzwungener Reim; er kehrt in Film, Übung und Karte wieder.
    Die Datei schreibt in der Pilotphase nur KA, in der Serie nur das Spruch-Paket (eine Spur, damit kein Spruch doppelt vorkommt); ein zweites Modell prüft Deutsch und Sinn.
  - **Dramaturgie:** Der erste Teil beginnt mit einer Frage oder einem Schockmoment (höchstens drei Sätze bis dahin). Vor jeder Auflösung erst raten lassen. Höchstens ein neuer
    Hauptgedanke je Kapitel, Kapitel von ein bis zwei Minuten, Hauptfilm 8 bis 15 Minuten (Kern). Trockener Humor ist erlaubt, nie albern, nie auf Kosten des Lernenden.
  - **Die Prüfung meldet zusätzlich** (als Fehler bei Kursen mit `stand:'geprueft'`, sonst als Hinweis): Merkspruch fehlt oder doppelt; derselbe Satzanfang (erste vier Wörter) in mehr als
    drei Kursen; Eröffnungskurs ohne Falle für jede Seite, ohne Muster, ohne Statistik-Schritt, ohne belegte Partie; Musterkurs mit weniger als zwei `geht` oder zwei `gehtNicht`
    oder aus weniger als drei Eröffnungen; `muster`-Verweis auf eine Kennung, die es nicht gibt; `stat` ohne Eintrag in `kurse/stufen.json`; Kapitel mit mehr als einer Frage vor dem ersten Zug.


## KU – Meisterkurse: Format, Prüfung, Abspieler mit Mitmachen (Nachtauftrag 29.12.)

**Ziel:** Schnittstelle oben. Ein Kurs läuft in der App als Film zum Mitmachen und ist über einen festen Link erreichbar.
**Grenzen:** neu `kurse.js`, `kurse-lauf.js`, `kurse/probe-*.json`, `kurse/index.json`, `tools/kurs-pruef.mjs`, `tests/kurse*.mjs`, `docs/meisterkurse/format.md`;
kleine Haken in `app.js`, `index.html`, `style.css`, `lernen.js` (Kartentyp `kurs`) und `sw.js` (Kurse bei Bedarf in den Zwischenspeicher, ohne
Cache-Nummer und ohne Startliste). In `app.js` arbeitet gleichzeitig die Spur st an Ton-Argumenten: nur anfügen, keine Umbauten, oft mergen.
Nicht: Dateien von st, `folgen.js`, `zeigen.js`, `board.js` (nur lesen und benutzen; fehlt dort etwas, unter `wiring` nennen und in `kurse-lauf.js` lösen),
`audio/`, `kurse/plan/`, `tools/kurs-film*`, `kurse.html`. Stockfish höchstens 4 Fäden.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen KU.1 bis KU.6.

- [x] KU.1 `kurse.js` nach der Schnittstelle, `tools/kurs-pruef.mjs <id|alle> [--index]` (Form, Legalität jeder Folge, jeder Frage und jeder Widerlegung,
  Herkunft je Zug, Zugzeichen gegen `<id>.wert.json`, Aussagen „greift an/deckt/fesselt/Matt/Schach“ über `zeigen.js` gegen die Stellung, wo es geht; Eröffnung: Hauptfilm
  erreicht Matt oder Zug 30; Endspiel: Vorführung endet in Matt, Umwandlung oder Tablebase-Remis) und zwei Probekurse `kurse/probe-e.json`, `kurse/probe-n.json`
  (kurz, mit je zwei Fragen; als Probe gekennzeichnet). `docs/meisterkurse/format.md`. Tests. **Danach sofort `ready`** (KF, KA warten auf `kurse.js`).
- [x] KU.2 Abspieler `kurse-lauf.js`: Film läuft wie „Zeig mir“ (Pfeile, Felder, Zeichen, Leiste, Zurück/Pause/Vor); an einer Frage hält er an, der Lernende zieht auf dem
  Brett; richtige Antwort, gleich gute (`ok`), bekannte falsche (`w`: Grund, Widerlegung wird vorgespielt, dann zurück zur Frage) und jeder andere Zug (`sonst`) werden erklärt;
  nach zwei Fehlversuchen Tipp, dann Auflösung. Jederzeit „Ab hier selbst spielen“: gegen `baum`, sonst Stockfish, mit Rückweg in den Film an dieselbe Stelle. Tests mit gedachtem `ctx`.
- [x] KU.3 Einbau: Eintrag „Meisterkurse“ (Liste aus `kurse/index.json`, Eröffnungen und Endspiele getrennt, Stand je Kurs), Start eines Kurses, fester Link
  `#kurs=<id>&zug=<nr>` (öffnet die App genau an der Stelle, auch beim ersten Besuch und bei schon offener App), Knopf „Link zu dieser Stelle“ (kopiert). Vorhandene
  Endspiele aus `endspiele.js` erscheinen in derselben Liste und werden nicht doppelt gebaut.
- [x] KU.4 Wiederholung: Fragen mit `karte:true` werden Karten in `lernen.js` (Kennung stabil, gleiche Stellung nie doppelt mit vorhandenen Zugkarten); falsche Antworten kommen früher wieder.
  Fortschritt je Kurs (gesehen bis, Fragen richtig beim ersten Versuch) im Stand der App.
- [x] KU.5 Browserprüfung `tests/kurse-sicht.mjs` (Playwright wie `tests/*-sicht.mjs`): beide Probekurse bei 390×800, 412×790 und 1280×800, hell und dunkel, je ein Bild von Film, Frage,
  falscher Antwort mit Widerlegung, Selberspielen und Link-Einstieg; Bilder ansehen (nichts überlappt, Text ohne Scrollen lesbar, Brett nicht verdeckt). Pfade der Bilder im Status.
- [x] KU.6 Stimme vorbereiten: `texte(K)` so, dass `voice.js` jeden Satz zerlegen kann (Zug am Satzanfang oder nach Doppelpunkt); Liste der Sätze je Kurs für den Integrator
  (`node tools/kurs-pruef.mjs <id> --texte`), Zahl unter `wiring`. Ohne Clips läuft der Film stumm mit Lesezeit.
- [x] KU.7 **Nachtrag (Schnittstelle, letzter Punkt). Reihenfolge: KU.1 → `ready` → KU.7a → `ready` → KU.2 und weiter.**
  (a) `kurse.js`: `pruefe`, `bilder`, `schritte`, `texte`, `karten`, `kurz` kennen `stufe`, `tiefer`, `muster`, `art:'muster'` (`zeichen`, `bedingungen`, `geht`, `gehtNicht`, `in`),
  `art:'falle'` (`fuer`, `haeufig`, `gesund`), Schritt `{stat}`, Quelle `art:'partie'`, `merksatz` als Kennung in `kurse/merksprueche.json`; neu `mischung(M, n, zufall)` und `kern(K)`
  (Kurs ohne `tiefer`-Teile, für das Video). `tools/kurs-pruef.mjs` mit den zusätzlichen Meldungen der Schnittstelle (kursübergreifende Prüfungen bei `alle`). Probekurs `kurse/probe-m.json`
  (Muster, mit je zwei `geht`/`gehtNicht`), in `probe-e.json` ein `tiefer`-Teil, eine Falle und ein `stat`-Schritt (mit Probedaten, als Probe gekennzeichnet). `format.md` nachtragen. Tests.
  (b) Abspieler: Frage vor einem `tiefer`-Teil (Ja/Nein, Wahl je Kurs merken), Tafel für `{stat}` (Stufen als Zeilen, je Stufe die zwei bis drei häufigsten Züge mit Anteil und Punkten,
  `n` klein darunter; unter 100 „zu wenig Partien“; Online- und Brett-Wertung sichtbar getrennt), Kennzeichen einer Falle (wer stellt sie, gesund oder nicht), Verweis „Das kennst du aus …“
  mit Sprung in den Musterkurs und zurück, gemischte Übung „Geht das hier?“ (Ja/Nein, dann Zug; Ergebnis je Muster im Stand der App, falsche kommen früher wieder), Merkspruch als
  Schlusstafel und auf der Karte. Sichtprüfung dieser Teile in `tests/kurse-sicht.mjs` (Tafel bei 390×800 ohne Scrollen neben dem Brett lesbar).

- [x] KU.9 **Aus `PILOT OK` (KAI 30.12. 03:37), in dieser Reihenfolge, nach je einem Punkt `ready`:** (a) **Brett springt nicht:** Bei offener Frage bleibt der Platz der Bewertungsleiste frei
  (leer, neutral), das Brett behält seine Größe (heute 382 → 412 → 382 Pixel bei 412×790). Sichttest misst die Brettbreite vor, in und nach der Frage. (b) **Merkspruch als Schlusskarte** über den
  Knöpfen „Noch einmal / Selbst üben / Fertig“, mit dem Brett der letzten Stellung, gesprochen wie jeder Satz; damit endet auch ein Kurs mit `tiefer`-Schlussteil nicht mit einem Zug. (c) Wahl vor
  einer Vertiefung **je Teil** merken, nicht für alle `tiefer`-Teile (Wunsch kb). (d) `haeufig.anteil` optional, wenn der Fehlzug unter der Zählschwelle liegt (Wunsch kb). (e) `{stat}`-Schritt darf
  `stufen:[…]` (höchstens drei) tragen, `bilder()` reicht es als `statStufen` durch (Wunsch kf). (f) Prüfregeln in `hinweise`: mehr als zwei `{stat}`-Schritte im Hauptfilm; Tafel, deren Stufen alle
  unter n = 100 liegen; die Wörter „nicht erfasst“, „zu wenig Partien“, „in deinen Partien“ in gesprochenen Feldern; Merkspruch mit mehr als zwölf Wörtern.

## KF – Meisterkurse: Film quer und hochkant, Metadaten, Kursübersicht (Nachtauftrag 29.12.)

**Ziel:** Aus demselben Kurs entstehen das Video quer (1920×1080, ganzer Kurs) und hochkant (1080×1920, `kurz(K)`, höchstens drei Minuten), die Metadaten und eine Kursübersicht als Seite.
**Grenzen:** neu `tools/kurs-film.mjs`, `tools/kurs-film.html`, `tools/kurs-meta.mjs`, `kurse.html`, `kurse-seite.js`, `tests/kurs-film*.mjs`, `tests/kurs-seite*.mjs`,
`docs/meisterkurse/film.md`. Nur lesen: `tools/film.mjs`, `tools/film.html`, `tools/filme.mjs`, `tools/film-liste.mjs` (Vorbild; nicht ändern), `kurse.js`, `folgen.js`, `board.js`, `voice.js`, `audio/`.
Ausgabe nur nach `$HOME/.local/share/schachcoach/kurse/film/` (sonst `/tmp/schachcoach-kurse/film/`), nie ins Repo. Rendern höchstens zwei zugleich; NVENC nur über `kai gpu run`, sonst
libx264. Keine Effekte, keine Filter. Nichts hochladen, kein Konto, kein Schlüssel. Bis `kurse.js` auf main liegt: Layout und Ablauf mit `Fo.bilder` an vorhandenen Folgen bauen (ein Kurs ohne
Fragen hat dieselbe Form), danach auf `kurse.bilder` umstellen. Stockfish nicht nötig.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen KF.1 bis KF.7.

- [x] KF.1 `tools/kurs-film.mjs <id> --format quer|hoch [--stumm]`: quer mit Brett links und Text rechts (Kapitel, Zugzeile, Satz groß genug für den Fernseher und für das Handy quer),
  hochkant wie `tools/film.html`. Bewertungsleiste, Pfeile, Felder, Zeichen. Eine Frage zeigt „Was spielst du?“ mit sichtbarer Denkpause (fünf Sekunden, Balken), dann die Auflösung mit Begründung;
  im Bild steht dabei der kurze Hinweis „Zum Mitspielen: Link in der Beschreibung“. Ohne Clips stumm mit Lesezeit (`--stumm`), mit Clips wie `tools/film.mjs`. Je Film eine Zeitleiste
  `<id>.<format>.json` (`[{nr, k, t0, t1}]`) neben dem Video.
- [x] KF.2 Prüfung: Test rendert drei Einzelbilder je Format aus einer Folge (ohne ffmpeg, falls nicht vorhanden: überspringen und nennen) und prüft Maße, dass kein Text abgeschnitten ist
  (Textkasten läuft nicht über) und dass das Brett voll im Bild ist. Je Format ein Probevideo einer vorhandenen Folge; Pfade und drei Standbilder im Status (Bilder ansehen).
- [x] KF.3 `tools/kurs-meta.mjs <id|alle>`: Titel (höchstens 70 Zeichen, ohne Reißer), Beschreibung (zwei Sätze Inhalt, Zeile „Hier mitspielen: <Basis>#kurs=<id>“, Kapitelmarken aus der Zeitleiste
  mit Link je Kapitel `#kurs=<id>&zug=<nr>`, erste Marke 0:00, mindestens drei Marken, jede mindestens zehn Sekunden; Quellen; Hinweis auf die Stimme aus dem Rechner), Stichwörter, Dateiname.
  Ausgabe als JSON und Text nach `…/kurse/film/meta/`. Basisadresse als Parameter (Standard: die Live-Adresse aus AGENTS.md). Tests ohne Video (gedachte Zeitleiste).
- [x] KF.4 Kursübersicht `kurse.html` mit `kurse-seite.js` (statisch, ohne Framework, lädt nur `kurse/index.json`; hell und dunkel, Handy zuerst): Eröffnungen und Endspiele, je Kurs Titel, ein Satz,
  Stand, Knopf „Mitspielen“ (`index.html#kurs=<id>`), Platz für das eingebettete Video (erst, wenn eine Adresse in den Daten steht; nichts von fremden Servern laden). Aus dieser Seite soll eine
  Website werden können: je Kurs eine eigene Adresse (`kurse.html?k=<id>`), Titel und Beschreibung im Kopf. Browserprüfung bei 390×800 und 1280×800, Bilder im Status.
- [x] KF.5 Umstellen auf `kurse.bilder`/`kurz` und die Probekurse von KU, sobald sie auf main liegen; `docs/meisterkurse/film.md` (Aufruf, Formate, Dauer je Film, Größe, Reihenfolge der Schritte bis
  zum fertigen Video samt Ton vom Integrator).
- [x] KF.6 **Nachtrag (Schnittstelle, letzter Punkt):** Das Video zeigt den Kern (`kurse.kern(K)`, ohne `tiefer`-Teile; an deren Stelle zwei Sekunden „Vertiefung für Stufe <n>: Link in der
  Beschreibung“). Tafel für `{stat}` im Bild (quer rechts unter dem Satz, hochkant unter dem Brett; groß genug für das Handy), Kennzeichen „Falle“ mit Seite, Merkspruch als Schlusstafel
  (drei Sekunden, quer und hochkant), Musterverweis als kleine Zeile („Muster: griechisches Geschenk“). Metadaten: Stufe im Titel oder in der ersten Zeile, Muster als Stichwörter,
  Partiebezug mit Quelle in der Beschreibung, Kapitelmarken auch für Fallen. Kursübersicht: dritte Gruppe „Muster“, Filter nach Stufe, je Kurs der Merkspruch. Dauer des Kerns im Status
  nennen (Ziel 8 bis 15 Minuten; liegt ein Kurs darüber oder darunter, meldet `tools/kurs-film.mjs` es).
- [x] KF.7 **Pilotfilme (ab 30.12. 01:20, `kurse/index.json` liegt auf main):** `n-turmmatt`, `n-schluesselfelder`, `n-lucena` je quer (Kern) und hochkant (`kurz`), stumm, nach
  `$HOME/.local/share/schachcoach/kurse/film/` (nicht `/tmp`), samt Zeitleiste und Metadaten (`tools/kurs-meta.mjs alle`). Höchstens zwei Renderläufe zugleich. Vorher im Werkzeug:
  (a) bei offener Frage keine Bewertungsleiste im Bild (sie verrät die Antwort), erst mit der Auflösung wieder; (b) keine Notationszeile, höchstens der letzte Zug in Worten;
  (c) Statistiktafel mit Herkunft je Zeile und echten Daten aus `kurse/stufen.json` (antworten/kf.md, kf-bilder1). Je Film drei Standbilder ansehen (Frage, Auflösung, Schlusstafel
  mit Merkspruch), Dauer des Kerns und Pfade im Status. `e-london` und `m-griechisches-geschenk` folgen als zweite Scheibe, sobald sie im Index stehen; die Texte der Endspiele
  bekommen noch eine Nacharbeit (Teil „Bis zum Matt“), danach genügt ein erneuter Aufruf: den Lauf als ein Skript mit Liste halten.

- [x] KF.8 **Aus `PILOT OK` (KAI 30.12. 03:37) und Serie:** (a) Die Zeile „Muster: …“ nur in den Teilen zeigen, die das Muster behandeln (Schritt oder Teil mit `muster`), nicht auf jedem Bild.
  (b) `e-london` endgültig rendern, sobald kb die drei Punkte aus kb-pilot1 auf main hat; `m-griechisches-geschenk` quer und hochkant jetzt (liegt auf main, 334858d5). (c) Serie als ein Skriptlauf:
  jeder Kurs, der in `kurse/index.json` neu oder geändert ist, wird quer und hochkant stumm gerendert (höchstens zwei Läufe zugleich, GPU nur über `kai gpu run`), Dauer und Standbilder im Status;
  Metadaten (`tools/kurs-meta.mjs alle`) und die Kursübersicht danach neu. Liegt Kurston unter `$HOME/.local/share/schachcoach/kurse/stimme/<id>/`, mit Ton rendern (`--clips-dir`), sonst stumm.

## KE – Meisterkurse: die 20 Eröffnungen, Zugfolgen und Rechnungen (Nachtauftrag 29.12.)

**Ziel:** Begründete Auswahl der 20 Eröffnungen und je Eröffnung das Gerüst des Hauptfilms bis zum Matt oder mindestens bis Zug 30 (30 Züge beider Seiten), dazu zwei bis drei häufige
Abweichungen mit Strafe oder Antwort. Nur Auswahl, Stellungen, Zugfolgen, Herkunft und Rechnungen; **keine Lehrtexte** (die schreibt KA nach der Abnahme des Piloten).
**Grenzen:** neu `kurse/plan/eroeffnungen.json`, `docs/meisterkurse/eroeffnungen.md`, `tools/kurs-linien.mjs` (oder `.py`), `tests/kurs-plan-e*.mjs`. Nur lesen: `human.json`, `elite.json`,
`linien.json`, `repertoire.json`, `openings.json`, `vorrat/`, `lessons/`, `folgen.js`, `traps.json`. Netz nur lesend und sparsam: der Meister-Explorer von Lichess (`explorer.lichess.ovh/masters`,
eine Abfrage je Sekunde, Antworten zwischenspeichern, bei 429 eine Minute Pause, kein Schlüssel, keine Anmeldung; geht es nicht ohne Anmeldung: weglassen und nennen). Stockfish höchstens 10 Fäden,
feste Tiefe, Zwischenstand fortsetzbar außerhalb des Repos.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen KE.1 bis KE.4.

- [x] KE.1 Auswahl: Häufigkeit bei 1200–1500 aus `human.json` (Anteil der Partien, die die Kernstellung erreichen; Zahl nennen). Reihenfolge: zuerst das Repertoire der App (London, Italienisch,
  Caro-Kann, Beschleunigter Drache, Slawisch), danach die häufigsten Eröffnungen der Gegner, gegen die der Lernende spielen muss (aus Sicht des Repertoires: was kommt nach 1.d4, nach 1.e4 e5,
  gegen 1.e4 c6, gegen 1.d4 d5 c4 c6 …). Je Eröffnung: Kennung `e-<name>`, Name, ECO, Seite des Lernenden, Kernstellung (EPD), Anteil, Begründung in einem Satz. `docs/meisterkurse/eroeffnungen.md` mit Tabelle. **Dann `ready`.**
- [ ] KE.2 **Zuerst London (Pilot), danach in der Reihenfolge der Liste:** Hauptfolge bis Matt oder Zug 30+. Bevorzugt eine echte Meisterpartie, die der Hauptlinie des Repertoires folgt, die der Lernende
  gewinnt und die den typischen Plan zeigt (Quelle: Spieler, Ort/Turnier, Jahr, Kennung im Explorer, Adresse; Züge sind Tatsachen, fremde Kommentare nie übernehmen). Zwei bis drei Kandidaten je
  Eröffnung, Wahl begründet. Gibt es keine passende: Buchlinie (`linien.json`, `B`), dann Züge nach Statistik (`S`), dann Stockfish (`E`), ehrlich gekennzeichnet. Herkunft je Halbzug.
- [ ] KE.3 Rechnen: jede Stellung der Hauptfolge Tiefe 22, Schlüsselstellungen (Abweichung vom Buch, jeder Zug mit Verlust ab 5 Punkten Gewinnaussicht, Opfer, Übergang ins Endspiel) Tiefe 26 mit drei
  Varianten. Ergebnis je Stellung: Wert, Tiefe, bester Zug, Verlust des gespielten Zugs, Zeichen. Fehler beider Seiten als solche ausweisen; je Fehler die beste Verteidigung als Folge. Wo der
  Lehrbuchzug nicht der Engine-Zug ist: beide mit Abstand notieren (PLAN.md, Abschnitt 23).
- [ ] KE.4 Abweichungen: je Eröffnung die zwei bis drei häufigsten Züge des Gegners, die von der Hauptfolge abweichen (Anteil aus `human.json`), mit der Antwort des Repertoires oder der Strafe
  (Folge bis zum greifbaren Vorteil, gerechnet), dazu je Eröffnung zwei bis vier Stellen, die sich als Frage eignen (ein klar bester oder plantypischer Zug, ein verlockender falscher mit
  gerechneter Widerlegung). Test: alle Folgen legal, jede Stellung mit Wert und Tiefe, jede Häufigkeit belegt, Hauptfolge erreicht Matt oder Zug 30.
- [ ] KE.5 **Nachtrag (Schnittstelle, letzter Punkt), zuerst London, zusammen mit KE.2:** je Eröffnung in `kurse/plan/eroeffnungen.json`
  (a) `fallen`: mindestens eine Falle, die die Seite des Lernenden stellt, und eine, in die sie tappen kann (aus `traps.json`, `lessons/`, `human.json`; sonst selbst gefunden und gerechnet):
  Stellung, Fehlzug, Häufigkeit des Fehlzugs (`n`, Anteil aus `human.json`; unter n = 100 kein Anteil), Strafe als gerechnete Folge, die richtige Verteidigung als Folge, `gesund` (Wert nach der
  besten Antwort gegen den Wert des besten anderen Zugs; Schwelle nennen);
  (b) `muster`: Kennungen aus `kurse/plan/muster.json` (Spur mu), die in Hauptfolge, Abweichungen oder Fallen vorkommen, mit Halbzug; für London Pflicht: eine Stellung, in der Lxh7+ geht,
  und eine ähnliche, in der es nicht geht (mit mu abstimmen: gleiche Stellungen verwenden, Wunsch unter `wiring`);
  (c) `partie`: ein belegter Bezug je Eröffnung (Spieler, Ort, Jahr, Ergebnis, Adresse, Züge legal nachgespielt), bevorzugt die Partie der Hauptfolge; dazu, wenn belegbar, wer die Eröffnung
  geprägt hat (ein Satz Tatsache mit Quelle, kein Zitat). Ohne Beleg weglassen;
  (d) `stat`: die EPD der Stellen, an denen der Film die Stufen-Tafel zeigen soll (Kernstellung, erste echte Weggabelung, Fallenstellung), damit sf sie zählt;
  (e) `stufe` je Abschnitt der Hauptfolge (Kern 1400; was erst ab 1800 oder 2200 verständlich ist, als Vertiefung vormerken).

- [x] KE.6 **Serie Endspiele, Paket B (Integrator 30.12. 03:50; ersetzt den Satz „keine Lehrtexte“ für diese Kennungen; läuft neben dem Serienlauf, den der Wecker meldet).** Wortlaut der Aufgabe: KA.5
  (Grenzen, Form, Herkunft der Züge, Sprache, Takt) und die Regeln aus `PILOT OK` unter KB.5. Vorbild Satz für Satz: `kurse/n-lucena.json`, `kurse/n-turmmatt.json`, `kurse/n-schluesselfelder.json`
  auf main (von KAI abgenommen); vor dem ersten eigenen Kurs alle drei ganz lesen. Kennungen in dieser Reihenfolge: `n-turm-grundreihenmatt`, `n-fern`, `n-reserve-tempo`, `n-springergabel-turm`,
  `n-turm-hinter-freibauer`, danach `n-turm-spiess`, `n-gedeckter-freibauer`, `n-turm-bauer`, `n-ungleiche-laeufer`, `n-turm-abtausch-freibauer`. Neu nur `kurse/<id>.json`, `.wert.json`,
  `tests/kurse-serie-b*.mjs`. **Nach den ersten zwei Kursen `ready` und anhalten** (`waits_on: Integrator liest Paket B`): Der Integrator liest beide ganz, erst danach weiter.

## KN – Meisterkurse: die 200 Endspiele, Stellungen und geprüftes Urteil (Nachtauftrag 29.12.)

**Ziel:** Geordnete Liste von 200 Endspielen nach Nutzen für 1200–2000, jede Stellung mit geprüftem Urteil und einer Vorführfolge bis Matt, Umwandlung oder gesichertem Remis.
Nur Auswahl, Stellungen, Zugfolgen und Urteile; **keine Lehrtexte**.
**Grenzen:** neu `kurse/plan/endspiele.json`, `docs/meisterkurse/endspiele.md`, `tools/kurs-tb.mjs`, `tests/kurs-plan-n*.mjs`. Nur lesen: `endspiele.js`, `faustregeln.js`, `matt.js`, `tests/e2.test.mjs`.
Netz nur lesend: Lichess-Tablebase (`tablebase.lichess.ovh/standard?fen=…`, höchstens sieben Steine, Abfragen nacheinander mit einer halben Sekunde Abstand, jede Antwort zwischenspeichern,
bei 429 eine Minute Pause, kein Schlüssel). Keine Tablebase-Dateien laden. Stellungen mit mehr als sieben Steinen: Stockfish Tiefe 30, höchstens 8 Fäden. Bekannte Lehrstellungen dürfen
nach ihrem üblichen Namen heißen (Lucena, Philidor, Vancura, Réti-Studie …); Stellungen sind Tatsachen, fremde Erklärungen nie übernehmen.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen KN.1 bis KN.4.

- [ ] KN.1 Liste mit 200 Einträgen, Rang 1 bis 200 nach Nutzen (Häufigkeit in der Praxis mal Lernwert bei 1200–2000; Gewichtung in `docs/meisterkurse/endspiele.md` begründen), Gruppen: Grundmatts
  (Dame, Turm, zwei Türme, zwei Läufer, Läufer und Springer spät), Bauernendspiele (Opposition, Schlüsselfelder, Quadrat, entfernter Freibauer, Durchbruch, Dreiecksmanöver, Randbauer …),
  Turmendspiele (Lucena, Philidor, Vancura, Abschneiden, Turm hinter den Freibauern, kurze Seite, Turm gegen Bauer …), Leichtfiguren (falscher Läufer, ungleiche Läufer, guter Springer gegen schlechten
  Läufer …), Damenendspiele (Dame gegen Bauer auf der siebten Reihe, Dauerschach …), Umwandlungen und Rettungen (Patt, Festung, Unterverwandlung, Dauerschach). Die 25 vorhandenen aus `endspiele.js`
  aufnehmen (Feld `vorhanden:<id>`), nicht doppelt. Je Eintrag: Kennung `n-<name>`, Rang, Gruppe, Name, FEN, Seite des Lernenden, Ziel. **Die ersten 30 zuerst, dann `ready`**, danach in Paketen zu 30 bis 40.
- [ ] KN.2 `tools/kurs-tb.mjs`: Urteil je Stellung aus der Tablebase (`win`/`draw`/`loss`, DTZ, DTM falls vorhanden), Zwischenspeicher außerhalb des Repos, fortsetzbar. Stimmt das Urteil nicht mit dem
  Ziel überein, die Stellung berichtigen oder streichen, nie das Ziel schönreden. Mehr als sieben Steine: Stockfish, als `engine` gekennzeichnet.
- [ ] KN.3 Vorführfolge je Endspiel: beste Züge des Lernenden nach dem **Plan** (bei mehreren gewinnenden Zügen den lehrbuchmäßigen, nicht blind den kürzesten; alle anderen gewinnenden
  beziehungsweise haltenden Züge je Stellung in `auch`), Gegner mit der zähesten Verteidigung (größte DTM/DTZ), bis Matt, Umwandlung mit gewonnener Stellung oder gesichertem Remis (Patt, Dauerschach,
  blanke Könige, bekannte Remisstellung laut Tablebase). Dazu je Endspiel ein bis drei verlockende Fehlzüge mit Urteil und Widerlegung aus der Tablebase (für die Fragen) und der `baum` für das
  Selberspielen: beste Gegenwehr für jede Stellung der Vorführfolge und nach jedem Zug aus `auch`. **Zuerst drei Pilotendspiele vollständig** (ein Grundmatt: Turm; ein Bauernendspiel: Schlüsselfelder
  oder Opposition; ein Turmendspiel: Lucena), dann `ready`.
- [ ] KN.4 Test: jede FEN legal, höchstens ein Eintrag je Stellung (auch gespiegelt), Urteil = Ziel, jede Folge legal und endet wie angegeben, jede Stellung mit Quelle des Urteils, Rang lückenlos 1 bis 200.
  `docs/meisterkurse/endspiele.md`: Tabelle (Rang, Name, Gruppe, Ziel, Urteil, Steine), Gewichtung, Zahl der Tablebase-Abfragen.
- [x] KN.5 **Nachtrag und Befund des Gegenlesens:** (a) Rang 14 (Bauerndurchbruch) hat acht Steine: Urteil mit Stockfish Tiefe 30, Folge 1.b6 mit **beiden** Schlagantworten durchgerechnet,
  Vermerk `engine` („berechnet“) statt Tablebase. Dasselbe für jede Stellung über sieben Steinen. (b) Je Eintrag `stufe` (1400 bis 2500: ab welcher Spielstärke man das braucht und versteht) und,
  wo es passt, `muster:[Kennungen aus kurse/plan/muster.json]` (zum Beispiel Turm auf der siebten Reihe, Abzug, Patt als Rettung). (c) Die Reihenfolge ist Lerngewinn: Häufigkeit in der Praxis
  mal verlorene halbe und ganze Punkte bei 1200–1800 mal Übertragbarkeit; die Rechnung steht in `docs/meisterkurse/endspiele.md` (Schätzwerte als solche kennzeichnen).
- [ ] KN.6 **Vorrang vor der Liste 161 bis 200 (Integrator 30.12. 03:35): KN.3 für die Serie.** Die Textspuren ka und kb schreiben ab jetzt Endspielkurse und brauchen je Endspiel `folge`
  (Lehrbuchzug des Lernenden, zäheste Verteidigung), `bisMatt` beziehungsweise das gesicherte Remis, ein bis drei `fehler` (verlockender Fehlzug, Urteil, Widerlegung) im Repo und `auch` und `baum`
  in der Ablage `$HOME/.local/share/schachcoach/kurse/tb/serie/<id>.json` (dein Vorschlag zur Größe ist angenommen). Reihenfolge, je fünf dann `ready`: (1) `n-opposition`, `n-quadrat`,
  `n-damenmatt`, `n-sechste`, `n-halten`; (2) `n-turm-grundreihenmatt`, `n-fern`, `n-reserve-tempo`, `n-springergabel-turm`, `n-turm-hinter-freibauer`; (3) `n-bauernrennen`, `n-philidor`,
  `n-randbauer`, `n-matt-statt-patt`, `n-zwei-tuerme`; (4) `n-turm-spiess`, `n-gedeckter-freibauer`, `n-turm-bauer`, `n-ungleiche-laeufer`, `n-turm-abtausch-freibauer`; danach weiter nach Rang
  bis 60. Testgrenze `bisMatt.length<=40` lockern, bei `dtm:null` auf DTZ zurückfallen. Abfragen nur über `flock $HOME/.local/share/schachcoach/kurse/tb/netz.lock …` (die Textspuren dürfen im
  Notfall selbst abfragen, nie zwei zugleich). Einträge ohne Urteil (Rang 11, 16, 17, 19, 22, 25, 29, 31) zuerst mit Urteil versehen oder ersetzen, bevor sie in ein Paket kommen.

## KA – Meisterkurse: Pilot (London und drei Endspiele) – startet der Integrator, sobald KU.1 und die Pilotdaten auf main liegen

**Ziel:** Fünf fertige Kurse als Maßstab für die Serie (London, das Muster „griechisches Geschenk“, drei Endspiele). **Grenzen:** neu `kurse/m-griechisches-geschenk.json`,
`kurse/merksprueche.json`, `kurse/e-london.json`, `kurse/n-turmmatt.json`, `kurse/n-schluesselfelder.json`, `kurse/n-lucena.json` (Kennungen wie in der Liste von KN),
je `<id>.wert.json` (erzeugt), `tests/kurse-pilot*.mjs`. Nur lesen: alles andere, vor allem `kurse/plan/*.json`, `folgen.js` (Ton der vorhandenen Folgen), `lessons/`, `endspiele.js`.
Nichts aus dem Netz. Stockfish höchstens 4 Fäden. Maßstab für Texte: Schnittstelle oben, samt Nachtrag (letzter Punkt).

- [ ] KA.1 **(seit 30.12. 01:15 bei der Spur kb, Abschnitt KB; ka baut `e-london` nicht)** `e-london`: Hauptfilm aus der Folge von KE bis Matt oder Zug 30+: Absicht der Eröffnung, Plan beider Seiten, Mittelspiel, Übergang, Verwertung bis zum Ende; Kapitel so, dass jedes für sich
  verständlich ist; mindestens sechs Fragen an Entscheidungen (davon vier mit `karte`), zwei bis drei Abweichungen (`art:'abweichung'`) mit Strafe oder Antwort; `kurzfassung` (ein Gedanke, höchstens drei
  Minuten); zwei Übungen (Selberspielen ab der Planstellung und ab der Gewinnstellung). `node tools/kurs-pruef.mjs e-london` ohne Fehler.
- [x] KA.2 Drei Endspiele: je Ziel, Merksatz, Vorführung bis Matt, Umwandlung oder Remis mit der zähesten Verteidigung, zwei bis vier Fragen, ein bis zwei verlockende Fehlzüge mit Widerlegung,
  Übung gegen beste Gegenwehr (`baum` von KN). Die vorhandenen Texte aus `endspiele.js` (Titel, Tipps) aufnehmen, nicht widersprechen.
- [x] KA.3 Eigene Durchsicht am Brett: jeden Kurs in der App durchspielen (Playwright, 390×800 und 1280×800), jede Frage einmal richtig und einmal mit dem verlockenden Fehler; Bilder im Status.
  Liste der Schwächen, die das Werkzeug betreffen (für KU, KF), unter `wiring`. Dann `ready`.
- [ ] KA.4 **Nachtrag (Schnittstelle, letzter Punkt), gilt für KA.1 bis KA.3 mit:** `e-london` beginnt mit einer Frage oder einem Schockmoment und enthält: das Muster „griechisches Geschenk“
  einmal, wo es geht, und einmal in einer ähnlichen Stellung, wo es nicht geht (Stellungen von mu und ke), je eine Falle für jede Seite (`art:'falle'`, mit Häufigkeit, richtiger Verteidigung,
  `gesund`), mindestens zwei Statistik-Schritte (`{stat}`; Sätze dazu nennen nur Zahlen aus `kurse/stufen.json`), einen belegten Partiebezug (aus `kurse/plan/eroeffnungen.json`), genau einen
  Merkspruch, einen Kern für 1400 von 8 bis 15 Minuten in Kapiteln von ein bis zwei Minuten und ein bis zwei Vertiefungen (`tiefer:true`, Stufe 1800 oder höher). Dazu der Musterkurs
  `m-griechisches-geschenk` (Erkennungszeichen, Bedingungen am Brett, je mindestens drei `geht` und `gehtNicht` aus mindestens drei Eröffnungen, Merkspruch, belegte Partie, gemischte Übung).
  Die drei Endspiele verweisen auf Muster, wo es passt, und tragen je einen Merkspruch. Fünf Sprüche in `kurse/merksprueche.json`. Fehlen Daten von sf, mu oder ke noch: mit dem bauen, was auf
  main liegt, die Lücke unter `wiring` nennen, nichts erfinden (keine Zahl, keine Partie ohne Quelle).
- [ ] KA.5 **Serie Endspiele, Paket A (Integrator 30.12. 03:35; beginnt, sobald KA.3 `ready` ist).** KAI hat die drei Pilotendspiele als Maßstab abgenommen (Lucena 02:12, Turmmatt und
  Schlüsselfelder 03:12); die Endspieltexte dürfen deshalb in Serie. Reihenfolge nach Rang, je Kurs eine Datei: `n-opposition`, `n-quadrat`, `n-damenmatt`, `n-sechste`, `n-halten`, danach
  `n-bauernrennen`, `n-philidor`, `n-randbauer`, `n-matt-statt-patt`, `n-zwei-tuerme`. **Grenzen zusätzlich zu oben:** neu nur `kurse/<id>.json` und `kurse/<id>.wert.json` dieser Kennungen und
  `tests/kurse-serie-a*.mjs`; `kurse/merksprueche.json` und `kurse/index.json` in der Serie **nicht** anfassen (der Integrator trägt ein). **Form und Güte wie `n-lucena` auf main:** Ziel, ein
  belegter Haken (Herkunft, berühmte Stellung oder verbreiteter Irrtum; ohne Quelle weglassen), Vorführung mit der zähesten Verteidigung, zwei bis vier Fragen, die die Lage nennen (nie wortgleich
  „Was spielst du?“), ein bis zwei verlockende Fehlzüge mit Widerlegung am Brett, ein Satz „Worauf hofft der Verteidiger?“, bei Gewinnendspielen ein letzter Teil „Bis zum Matt“ (`tiefer:true`,
  höchstens drei Sätze, kein neuer Stoff), bei Remisendspielen bis zum gesicherten Remis (Patt, blanke Könige); `kurzfassung`; Übung gegen beste Gegenwehr (`ueben` mit `baum`); `muster` und `stufe`
  aus `kurse/plan/endspiele.json`. Steht das Endspiel schon in `endspiele.js` (`vorhanden`), Titel und Tipps aufnehmen, nicht widersprechen. **Züge und Urteile nie aus dem Kopf:** Vorführfolge,
  `bisMatt`, Fehlzüge und `baum` kommen aus KN.6 (`kurse/plan/endspiele.json`, Baum in `$HOME/.local/share/schachcoach/kurse/tb/serie/<id>.json`). Fehlt KN.6 für ein Endspiel noch, das nächste
  der Liste nehmen; ist keines da, die Daten selbst mit `tools/kurs-tb.mjs` holen (nur lesend, nur über `flock $HOME/.local/share/schachcoach/kurse/tb/netz.lock …`, damit nie zwei Abfragen
  zugleich laufen; Zwischenspeicher nutzen; bei 429 eine Minute Pause). **Sprache:** keine Zugschrift in gesprochenen Sätzen („König nach e3“, nicht „Ke3“), ein Gedanke pro Satz, kein Satzanfang,
  der in mehr als drei Kursen gleich ist. **Merkspruch:** `merksatz` ist die Kurskennung; den Spruch (genau einer, kurz, bildhaft, richtig) als Zeile `<id>: <Spruch>` unter „Sprüche“ in
  `lanes/status/<spur>.md` vorschlagen. **Takt:** `node tools/kurs-pruef.mjs <id>` ohne Fehler, eigene Durchsicht am Brett bei 390×800 (jede Frage einmal richtig, einmal mit dem Fehlzug), dann
  nach **je zwei Kursen `ready`** (`stand:'entwurf'`). Ein anderes Modell liest gegen; die Befunde kommen als Antwort, nach der Berichtigung `stand:'geprueft'`. Lieber fünf sehr gute als zehn mittlere.
- [ ] KA.6 **Serie Musterkurse (Integrator 30.12. 03:50, nach `PILOT OK`).** KAI: `m-griechisches-geschenk` (713121cc) ist der Maßstab für alle Musterkurse, vor allem „Ein Bauer Unterschied“ und die
  Prüfliste. **Reihenfolge für ka ab jetzt im Wechsel:** zwei Endspiele aus KA.5 (`n-opposition`, `n-quadrat`), `ready`; dann zwei Musterkurse (`m-gabel`, `m-grundreihe`), `ready`; dann wieder zwei
  Endspiele, dann `m-ueberlastung` und die nächsten Muster, die mu liefert. Muster sind laut Eigentümer das Rückgrat; fehlt die Zeit, gehen Muster vor Endspielen. **Grenzen:** neu nur `kurse/m-<name>.json`,
  `.wert.json`, `tests/kurse-serie-m*.mjs`. Stellungen, Bedingungen, Rechnung nur aus `kurse/plan/muster.json` (mu); die Gegenlesung von Codex dazu (mu-paket1) kommt als Antwort, bis dahin `m-gabel` mit den
  Stellungen bauen, die du selbst am Brett bestätigt hast. Je Kurs: Haken (belegt, sonst weglassen), Erkennungszeichen, Bedingungen einzeln mit Feldern, ein Paar „geht / geht nicht“ mit genau einem
  Unterschied, Prüfliste (höchstens vier gesprochene Punkte), ein Satz, wie der Verteidiger das Muster von vornherein nimmt, gemischte Übung „Geht das hier?“, Verweise auf mindestens drei Eröffnungen.
  **Regeln aus `PILOT OK` (KAI 30.12. 03:37), gelten für jeden Serienkurs:** (1) Statistik nur mit Pointe: höchstens zwei Tafeln je Kurs, die erste nicht vor Minute zwei, je Tafel ein Satz, der
  etwas Überraschendes sagt; keine Tafel und kein Satz über fehlende oder zu wenige Daten (das steht in `quellen`). (2) Kein Bezug auf eine Person („in deinen Partien“); das Repo ist öffentlich.
  (3) Merkspruch: Die Spur schlägt unter „Sprüche“ im Status vor, **was** der Spruch tragen muss (ein Satz Sachkern) und gern eine Fassung; der Integrator schreibt alle Sprüche (ein Autor: Reim oder
  Rhythmus, höchstens zwölf Wörter, sachlich richtig) nach `kurse/merksprueche.json`. (4) Der Kurs endet nie mit einem nackten Zug: nach „Bis zum Matt“ ein Schlusssatz.

## KB – Meisterkurse: Pilot-Hauptfilm London (aus KA herausgelöst 30.12. 01:15, damit ka und kb gleichzeitig schreiben)

**Ziel:** `e-london` als Maßstab für die 20 Eröffnungsfilme. KB übernimmt KA.1 und den London-Teil von KA.4; ka behält die drei Endspiele, den Musterkurs und KA.3.
**Grenzen:** neu `kurse/e-london.json`, `kurse/e-london.wert.json` (erzeugt), `tests/kurse-london*.mjs`; in `kurse/merksprueche.json` genau **einen** Eintrag `e-london` ergänzen (sonst
nichts in dieser Datei, sie gehört ka; Konflikt beim Rebase: beide Einträge behalten). Nur lesen: alles andere, vor allem `kurse/plan/eroeffnungen.json` (Hauptfolge, Rechnung, Abweichungen,
Fallen, Fragen von ke), `kurse/plan/muster.json` (Paar london-ja/london-nein von mu), `kurse/stufen.json`, `kurse/n-*.json` (Ton und Form der abgenommenen Endspiele), `docs/meisterkurse/format.md`,
`folgen.js`. Nichts aus dem Netz. Stockfish höchstens 4 Fäden. Maßstab für Texte: Schnittstelle oben samt Nachtrag. Tests lauschen auf Port 0 und prüfen Eigenschaften, keine Hashes fremder Dateien.

- [x] KB.1 Gerüst und Kern: Einstieg mit Frage oder Schockmoment (erste 15 Sekunden), Absicht der Eröffnung, Plan beider Seiten, Mittelspiel, Übergang, Verwertung bis zum Ende (Partie von ke bis
  44.Df7, danach Drohung und beste Verteidigung bis Matt mit Herkunft S; Fehler heißen Fehler, die Wendepunkte von ke nennen). **Kern für 1400: höchstens 8 bis 12 Haltepunkte**, der Rest läuft zügig
  mit je einem Satz zum Plan; der Lernende nimmt den Plan mit, nicht 44 Züge. Nach dem Buch jeweils sagen, was Spieler auf 1400 bis 2000 hier häufig anders machen und was dann gut ist (nur Zahlen
  aus `kurse/stufen.json`, mit n). Kapitel von ein bis zwei Minuten, ein Hauptgedanke je Kapitel, Kern 8 bis 15 Minuten. Mindestens sechs Fragen (vier mit `karte`); jede Frage nennt die Lage, nie
  nur „Was spielst du?“; jeder verlockende Fehlzug bekommt Grund und Widerlegung am Brett (Felder, Pfeile). `node tools/kurs-pruef.mjs e-london` ohne Fehler, dann `ready` (Zwischenstand genügt).
- [x] KB.2 Nachtrag vollständig: Muster „griechisches Geschenk“ einmal, wo es geht, einmal, wo es nicht geht (im Gegenbeispiel zuerst der gedachte Zug Sg5+ und warum er scheitert, dann die
  Bilanz), Verweis `muster:['m-griechisches-geschenk']`; zwei bis drei Abweichungen (`art:'abweichung'`); je eine Falle für jede Seite (`art:'falle'`, Häufigkeit nur aus Daten, sonst ehrlich
  „nicht erfasst“, richtige Verteidigung, `gesund`); mindestens zwei `{stat}`-Schritte; der belegte Partiebezug mit Quelle; genau ein Merkspruch; ein bis zwei Vertiefungen (`tiefer:true`, ab 1800);
  `kurzfassung` (ein Gedanke, höchstens drei Minuten); zwei Übungen (ab der Planstellung, ab der Gewinnstellung). Trockener Humor erlaubt, nie albern, nie auf Kosten des Lernenden.
- [x] KB.3 Durchsicht am Brett wie KA.3 (Playwright, 390×800, 412×790, 1280×800, hell und dunkel; jede Frage einmal richtig, einmal mit dem verlockenden Fehler), Bilder im Status, Schwächen des
  Werkzeugs unter `wiring`. Dann `ready` und `done`.
- [ ] KB.4 **Serie Endspiele, Paket B (Integrator 30.12. 03:35; beginnt, sobald KB.3 `ready` ist).** Alles wie KA.5 (dort lesen: Grenzen, Form, Herkunft der Züge, Sprache, Merkspruch, Takt), mit
  diesen Kennungen in dieser Reihenfolge: `n-turm-grundreihenmatt`, `n-fern`, `n-reserve-tempo`, `n-springergabel-turm`, `n-turm-hinter-freibauer`, danach `n-turm-spiess`,
  `n-gedeckter-freibauer`, `n-turm-bauer`, `n-ungleiche-laeufer`, `n-turm-abtausch-freibauer`. Tests in `tests/kurse-serie-b*.mjs`. `kurse/merksprueche.json` und `kurse/index.json` nicht anfassen.
  Die Eröffnungsserie beginnt erst nach `PILOT OK` von KAI für `e-london`; dann geht dieser Punkt vor, was der Integrator dazu schreibt.
- [ ] KB.5 **Serie Eröffnungen, Paket 1 (Integrator 30.12. 03:50, nach `PILOT OK`; geht vor KB.4, das an ke geht).** Zuerst die drei Punkte aus kb-pilot1 in `e-london` (Tafeln, Personenbezug,
  Datenlücken-Sätze), `ready`. Dann je Kurs eine Datei in dieser Reihenfolge: `e-italienisch`, `e-caro-kann`, `e-beschleunigter-drache`, `e-slawisch`, danach `e-laeuferspiel`, `e-philidor`,
  `e-schottisch`. **Grenzen:** neu nur `kurse/<id>.json`, `kurse/<id>.wert.json`, `tests/kurse-serie-e*.mjs`; `kurse/merksprueche.json` und `kurse/index.json` nicht anfassen. **Form und Güte wie
  `e-london` nach den Nacharbeiten** (KB.1 und KB.2 gelten Punkt für Punkt: Einstieg mit Frage oder Schockmoment, Absicht, Plan beider Seiten, Mittelspiel, Übergang, Verwertung bis Matt oder Zug 30+,
  Kern 8 bis 12 Haltepunkte, je Haltepunkt im Mittelteil ein Satz zum Warum des Plans, sechs Fragen, die die Lage nennen, die beste Lehrstelle als Frage aus Sicht der Seite, die fehlgreift, je eine
  Falle für jede Seite mit Verteidigung und `gesund`, zwei bis drei Abweichungen als `tiefer:true`, Musterverweise aus `muster` mit „Das kennst du aus …“, belegter Partiebezug, `kurzfassung`,
  zwei Übungen; Hauptfilm samt Fallen höchstens 16 Minuten). **Alle Züge, Werte, Fallen, Abweichungen, Partie und Quellen nur aus `kurse/plan/eroeffnungen.json`** (ke, Pakete 1 bis 3 liegen auf main),
  Zahlen nur aus `kurse/stufen.json`. Bei Schwarz-Eröffnungen (`seite:'b'`) aus Sicht von Schwarz erzählen und fragen. Keine Zugschrift in gesprochenen Sätzen. **Takt:** `node tools/kurs-pruef.mjs <id>`
  ohne Fehler, Durchsicht am Brett bei 390×800 (jede Frage richtig und mit Fehlzug), nach **jedem** Kurs `ready` (`stand:'entwurf'`); Codex liest gegen, Befunde als Antwort, danach `geprueft`.
  **Regeln aus `PILOT OK` (KAI 30.12. 03:37), gelten für jeden Serienkurs:** (1) Statistik nur mit Pointe: höchstens zwei Tafeln je Kurs, die erste nicht vor Minute zwei, je Tafel ein Satz, der
  etwas Überraschendes sagt; keine Tafel und kein Satz über fehlende oder zu wenige Daten (das steht in `quellen`). (2) Kein Bezug auf eine Person („in deinen Partien“); das Repo ist öffentlich.
  (3) Merkspruch: Die Spur schlägt unter „Sprüche“ im Status vor, **was** der Spruch tragen muss (ein Satz Sachkern) und gern eine Fassung; der Integrator schreibt alle Sprüche (ein Autor: Reim oder
  Rhythmus, höchstens zwölf Wörter, sachlich richtig) nach `kurse/merksprueche.json`. (4) Der Kurs endet nie mit einem nackten Zug: nach „Bis zum Matt“ ein Schlusssatz.

## MU – Meisterkurse: Musterkatalog (Nachtrag des Eigentümers 29.12.)

**Ziel:** Ein Katalog von 30 bis 40 übertragbaren Mustern, geordnet nach Lerngewinn, jedes mit Erkennungszeichen, Bedingungen, Stellungen, in denen es geht, und ähnlichen, in denen es
**nicht** geht. Nur Auswahl, Stellungen, Zugfolgen, Bedingungen als Stichpunkte und Rechnungen; **keine ausformulierten Lehrtexte und keine Merksprüche** (die schreibt KA beziehungsweise die Serie).
**Grenzen:** neu `kurse/plan/muster.json`, `docs/meisterkurse/muster.md`, `tools/kurs-muster.mjs`, `tests/kurs-plan-m*.mjs`. Nur lesen: `muster.js`, `traps.json`, `lessons/`, `folgen.js`,
`matt.js`, `faustregeln.js`, `human.json`, `linien.json`, `vorrat/`, `kurse/plan/eroeffnungen.json`, `kurse/plan/endspiele.json`. Netz nur lesend und sparsam: Meister-Explorer von Lichess
(`explorer.lichess.ovh/masters`, eine Abfrage je Sekunde, zwischenspeichern, bei 429 eine Minute Pause) und für ältere Partien eine belegbare öffentliche Seite (zum Beispiel der Wikipedia-Artikel
der Partie; nur Tatsachen: Spieler, Ort, Jahr, Züge; keine Kommentare übernehmen). Kein Schlüssel, keine Anmeldung, nichts herunterladen. Stockfish höchstens 4 Fäden, `nice -n 15`, Zwischenstand
fortsetzbar unter `$HOME/.local/share/schachcoach/kurse/muster/` (sonst `/tmp/schachcoach-kurse/muster/`). Schnittstelle Meisterkurse gilt (Regeln für alle, Nachtrag).
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen MU.1 bis MU.5.

- [x] MU.1 Katalog in `kurse/plan/muster.json`: 30 bis 40 Einträge `{id:'m-<name>', rang, name, familie, stufe, zeichen:[Stichpunkte], bedingungen:[{k, kurz}], in:[mindestens drei Eröffnungen,
  als Kennung e-… aus der Liste oder mit Namen], lerngewinn:{haeufig, verlust, uebertragbar, geschaetzt:true|false}}`. Pflicht darin: Schwäche f7/f2, griechisches Geschenk (Lxh7+), Grundreihe,
  Abzug und Doppelschach, Turm auf der siebten Reihe, Fesselung auf der e-Linie, Springervorposten, Minoritätsangriff, isolierter Damenbauer, schlechter Läufer, offene h-Linie, Königsangriff bei
  ungleichen Rochaden, Gabel, Spieß, Überlastung, Ablenkung, Hinlenkung, ersticktes Matt, Läuferpaar, Freibauer, Bauernhebel, schwache Felderfarbe, Zwischenzug, Opfer auf e6/f7, Dauerschach als Rettung.
  Rang = Häufigkeit mal verlorene Gewinnaussicht bei 1200–1800 mal Übertragbarkeit; wo sich die Häufigkeit zählen lässt (`human.json`, `traps.json`), zählen, sonst schätzen und `geschaetzt:true`.
  Stufen 1400 bis 2500 ehrlich vergeben. `docs/meisterkurse/muster.md` mit Tabelle und Rechnung. **Zuerst die Liste, dann sofort MU.2, dann `ready`.**
- [x] MU.2 **Pilotmuster `m-griechisches-geschenk` vollständig:** Bedingungen als prüfbare Stichpunkte (Läufer auf der Diagonale b1–h7, Springer kann nach g5, Dame kann nach h5, kein Verteidiger auf f6,
  das Feld g5 ist nicht gedeckt beziehungsweise Lxg5 kostet nichts, Fluchtweg des Königs über g6/f5, Rolle des Bauern e5 und des Läufers c1/f4 …), mindestens fünf Stellungen `geht` und fünf
  `gehtNicht` aus mindestens vier Eröffnungen, **davon je eine aus dem Londoner System** (für den Pilotfilm; mit ke abstimmen, was in dessen Hauptfolge und Abweichungen vorkommt: lies
  `kurse/plan/eroeffnungen.json` auf main) und weitere etwa aus Französisch, Colle, Damengambit, Sizilianisch-Alapin. Jede Stellung mit `s` (legale Zugfolge vom Anfang), Schlüsselzug, Folge gegen die
  **beste** Verteidigung (Kg6 und Kg8 beide), Stockfish Tiefe 26 mit drei Varianten; `geht` nur, wenn das Opfer der beste Zug ist oder höchstens 0,3 Bauern hinter dem besten liegt und klar gewinnt;
  `gehtNicht` nur, wenn das Opfer mindestens 1,5 Bauern verliert, mit Widerlegung, verletzter Bedingung (`fehlt`) und dem besseren Zug. Jede `gehtNicht`-Stellung soll einer `geht`-Stellung
  ähnlich sehen (ein Unterschied, der die Bedingung verletzt). Dazu der Partiebezug (MU.4) für dieses Muster. **Dann `ready`.**
- [ ] MU.3 Die übrigen Muster in der Reihenfolge des Rangs: je mindestens zwei `geht` und zwei `gehtNicht` (bei Strukturmustern wie Minoritätsangriff oder isolierter Bauer: „Plan trägt“ / „Plan trägt
  nicht“, mit gerechnetem Abstand) aus mindestens drei Eröffnungen, gerechnet wie in MU.2. Nach je fünf Mustern `ready`.
- [ ] MU.4 Partiebezug je Musterfamilie: eine echte Partie, in der das Muster entscheidet, mit Weiß, Schwarz, Ort, Jahr, Ergebnis, Adresse der Quelle und allen Zügen bis zur Musterstellung
  (legal nachgespielt im Test). Was nur überliefert ist, als `legende:true`. Findet sich kein Beleg: Feld weglassen und in `muster.md` nennen. Keine Zitate, keine Anekdoten.
- [ ] MU.5 Test: jede FEN legal und über `s` erreichbar, jede Folge legal, jedes Urteil mit Wert und Tiefe, `geht`/`gehtNicht` halten die Schwellen, jedes Muster in mindestens drei Eröffnungen, Rang lückenlos,
  keine Stellung doppelt. Wünsche an die Form unter `wiring` (für KU).

## SF – Meisterkurse: Statistik nach Stufen, 1400 bis Großmeister (Nachtrag des Eigentümers 29.12.)

**Ziel:** `kurse/stufen.json`: was jede Spielstärke in den Stellungen der Kurse spielt und wie oft sie damit gewinnt. Rohdaten liegen auf dem PC, **nichts herunterladen:**
`$HOME/.local/share/schachcoach/roh/lichess_head.pgn.zst` (gewertete Lichess-Partien, alle Wertungen; Vorbild `tools/human.py`) und `$HOME/.local/share/schachcoach/roh/elite/`
(Online ab 2500 und Großmeister am Brett; Vorbild `tools/elite.py`, dort stehen Quellen und Lizenzen).
**Grenzen:** neu `tools/stufen.py` (oder `.mjs`), `kurse/stufen.json`, `docs/meisterkurse/stufen.md`, `tests/kurs-stufen*.mjs`. Nur lesen: `tools/human.py`, `tools/elite.py`, `human.json`, `elite.json`,
`kurse/plan/*.json`, `kurse/*.json`. `human.json` und `elite.json` bleiben unverändert. Zwischenstand (Zugbaum je Stufe) nur unter `$HOME/.local/share/schachcoach/kurse/stufen/`
(sonst `/tmp/schachcoach-kurse/stufen/`), nie `.cache/`. Python über `uv run --no-project --with chess --with zstandard` (ist der uv-Zwischenspeicher nicht beschreibbar: `UV_CACHE_DIR=/tmp/uv-sf`);
läuft das nicht, in Node zählen. Kein Stockfish. Nichts ins Netz. Schnittstelle Meisterkurse gilt.
**Fertig heißt:** `npm test` und `npm run check` grün; Abnahmen SF.1 bis SF.3.

- [x] SF.1 Stufen festlegen und zählen: `1400` (Lichess 1300–1499), `1600` (1500–1699), `1800` (1700–1899), `2000` (1900–2099), `2200` (2100–2399), `2500+` (online ab 2500, aus `elite/`; im Text immer
  „online“; „3000“ gibt es fast nur dort) und `GM` (Großmeister am Brett, FIDE, aus den Broadcasts). Lichess-Wertung und FIDE-Wertung nie in einer Stufe mischen; in `stufen.md` nennen, dass Lichess-Zahlen
  höher liegen als FIDE-Zahlen. Gezählt wird der Zug des Spielers der Stufe (wie `elite.py`), Bullet ausgelassen, Bedenkzeit nennen. Ein Durchlauf baut je Stufe einen Zugbaum bis Halbzug 40
  (Stellungen ab n = 20 behalten) als fortsetzbaren Zwischenstand außerhalb des Repos; `tools/stufen.py baum`. Zahl der Partien je Stufe in `stufen.md`.
- [x] SF.2 `tools/stufen.py bauen` schreibt `kurse/stufen.json` `{v:1, stufen:[{k, von, bis, art:'online'|'brett', quelle, partien}], k:{<EPD>:{<stufe>:[n, [[san, anteil, punkte], …]]}}}`
  (EPD = erste vier FEN-Felder wie in `human.json`; höchstens vier Züge je Stufe, Anteil ab 3 %; `punkte` = Ergebnis des Ziehenden mit diesem Zug, 0 bis 1; **unter n = 100 nur `[n]` ohne Züge**).
  Stellungen: die Kernstellungen und jede Stellung der Hauptfolgen, Abweichungen, Fallen und `stat`-Stellen aus `kurse/plan/eroeffnungen.json`, die `s`-Stellungen aus `kurse/plan/muster.json`, alle
  `{stat:'<EPD>'}` in `kurse/*.json`, dazu je Kernstellung die Stellungen nach den drei häufigsten Antworten. Der Lauf ist wiederholbar (neue Stellungen kommen dazu, sobald ke und mu liefern; der
  Integrator ruft ihn später selbst auf). Datei höchstens 600 kB. **Erste Fassung mit den 20 Kernstellungen und allem, was für London auf main liegt, dann sofort `ready`.**
- [x] SF.3 `docs/meisterkurse/stufen.md`: Quellen, Lizenzen, Stufen, Partien je Stufe, Grenzen (Monat der Daten, Online gegen Brett, kleine Mengen), drei Beispiele „wo sich das Spiel der Starken
  unterscheidet“ (Stellungen, in denen der häufigste Zug von 1400 und von 2200+ auseinanderfallen, mit Zahlen). Test: jede EPD gültig, Anteile je Stufe höchstens 1, kein Zug unter n = 100, jeder
  Zug in der Stellung legal, jede Kernstellung der Liste vorhanden, Stufen vollständig beschrieben.

## DL – Bedienung im Daumenbereich (Eigentümer 30.12., Coach-Partie am Handy)

**Wunsch des Eigentümers:** Beim Spielen mit dem Coach liegen die entscheidenden Knöpfe unten beim rechten Daumen: Erklärung abbrechen und einfach weiterspielen, Ton an und aus, schneller sprechen.
Heute liegt die Leiste der Erklärung oben in der Kopfzeile (CO.10), unten stehen „Warum?“, „Andere Variante“, „Was wäre, wenn …“, „Selbst spielen“. Das wird umgedreht.
**Grenzen:** `app.js` (nur Leiste, `acts`, `zg*`), `coachpartie-lauf.js`, `style.css`, `index.html`, `widerlegung.js` (nur DL.1), eigene Tests, `docs/zeigen.md` (Abschnitt Leiste). Nicht `kurse*.js`, `sw.js`-Nummer, `FASSUNG`,
`voice.js` (`speak`, `norm`, `hash`), `audio/`. Texte für neue Clips unter `wiring` nennen. Kein Lernstand ändert sich, Kinderzugang und Kurse laufen weiter. Nichts pushen oder veröffentlichen. Auf niemanden warten: Fehlt etwas, im Status notieren und den nächsten Punkt nehmen.
**Maß:** 412 × 790 und 390 × 700 (Chrome mit Adresszeile), hell und dunkel; Ziel je Knopf mindestens 48 px, der Hauptknopf 60 px hoch und unten rechts; das Brett bleibt so groß wie heute, der Verlauf behält mindestens drei Zeilen.

- [x] DL.1 Falscher Satz: „Lf4 fesselt den Bauern auf c7 an den Springer“ (nach 1.d4 Sf6 2.Lf4) stimmt nicht, denn der Springer b8 ist vom Turm gedeckt. `fesselungen` in `widerlegung.js` zählt heute jede wertvollere Figur dahinter.
  Neu: Eine Fesselung gilt nur, wenn dahinter der König steht oder das Schlagen der hinteren Figur wirklich Material gewinnt (Wert höher als der des Angreifers, oder ungedeckt). Bauern als vordere Einheit nur vor König oder Dame. Dazu Tests mit diesem Fall,
  einer echten Fesselung an Dame und König und einem Spieß; alle festen Sätze und Vorratsdaten zählen, die sich dadurch ändern, zehn davon selbst nachprüfen. Gibt es für Lf4 keinen Baustein mehr, muss trotzdem ein wahrer Grund kommen
  (der Läufer ist entwickelt, bevor der Bauer nach e3 ihn einsperrt). Als erstes, eigener Commit, `ready`.
- [x] DL.2 Leiste nach unten: In allen geführten Abläufen steht unten eine feste Zeile, links kleine Knöpfe (Ton, Tempo), rechts der Hauptknopf. Läuft eine Erklärung, heißt er „Weiterspielen“ (heute „Überspringen“, gleiche Wirkung), sonst trägt er den nächsten Schritt.
  Kopfzeile: nur Zurück, Titel, Fortschritt. Vor, Zurück, Pause und „Das kann ich schon“ bleiben erreichbar (Blatt von unten oder zweite Reihe beim Halten), Tastatur und Vorlesehilfe wie bisher. Tippt der Lernende während der Erklärung auf eine eigene Figur, bricht sie ab und er kann sofort ziehen, sobald er dran ist.
- [x] DL.3 Die vier Fragen als ein Knopf „Coach fragen“ (Sprechblase) neben Ton und Tempo; er öffnet ein Blatt von unten mit ganzen Sätzen: „Warum ist der Zug gut?“, „Was hätte der Gegner noch spielen können?“, „Einen anderen Zug ausprobieren“, „Ab hier allein spielen“. Die Partie läuft ohne „Weiter“ von selbst weiter.
  Nur wenn sich eine Frage wirklich lohnt (nach einem Fehler, bei einer verpassten Chance), steht sie als einzelner Vorschlag im Verlauf.
- [x] DL.4 Wie viel der Coach redet: ausführlich, kurz, nur bei Fehlern; im selben Blatt, wird gemerkt. „Kurz“ sagt nur den ersten Satz, „nur bei Fehlern“ zeigt bei guten Zügen ein Häkchen am Feld und spielt sofort weiter. Fehler werden immer erklärt. Daumen rechts oder links als Wahl.
- [x] DL.5 Browserprobe über eine ganze Runde (zwölf Züge) mit und ohne Ton in beiden Maßen: Bilder ansehen, nichts verdeckt, kein Knopf springt zwischen zwei Schritten an eine andere Stelle; Zahl der Tipper für zwölf Züge vorher und nachher nennen.

Welche der drei Bedienungen aus dem Modell der Eigentümer nimmt (Fernbedienung, Ein Knopf, Spielmodus mit Trefferserie und Raten des Gegnerzugs), sagt der Integrator über `handoff/answers/dl.md`; DL.1 bis DL.4 gelten für alle drei.

## GG – Göring-Gambit in voller Tiefe (Eigentümer 30.12.)

**Wunsch des Eigentümers:** Das Göring-Gambit (1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3) kommt mit großer Tiefe in die App. Bisher gibt es nur den Namen in `openings.json` und einen Halbsatz in `lessons/weiss-e4.js`.
Anlass: In einem Eröffnungsvergleich sind drei unabhängige Entwürfe bei diesem Gambit gelandet. **Belegt überlegen ist es nicht** (+1,39 Punkte je 100 Partien, Bereich −1,32 bis 4,69); das steht ehrlich im Kurs.
**Material (nur lesen, WSL2):** `$HOME/.local/share/schachcoach/goering/`: `BERICHT.md` (gemeinsamer Kern, Zahlen, gefährlichste Antwort), `goering.json`, `a|b|c.json` und `.md` (Bäume). Werte dort sind Hinweise, jede Zahl selbst nachrechnen.
Rohpartien für Zählungen: `$HOME/.local/share/schachcoach/roh/`. Fehlt etwas davon, aus `human.json`, `elite.json` und Stockfish arbeiten und es im Status nennen.
**Grenzen:** neu nur `kurse/plan/goering.json`, `kurse/e-goering.json`, `kurse/e-goering.wert.json` (erzeugt), `kapitel/goering.js`, `kapitel/goering.json`, `kapitel/goering-folgen.json`, `tools/goering*.mjs`, `tests/goering*.test.mjs`,
`docs/meisterkurse/goering.md`. Alles andere nur lesen; Verdrahtung (`app.js`, `sw.js`, `kapitel.js`, `tools/stimme.mjs`, `kurse/index.json`, `kurse/merksprueche.json`, `kurse/stufen.json`) unter `wiring` nennen, das macht KAI.
Es gelten die Schnittstelle Meisterkurse samt Nachtrag, KB.1, KB.2, die Regeln aus `PILOT OK` (KB.5) und `docs/kapitel.md`. Vorbilder: `kurse/e-london.json`, `kurse/e-italienisch.json`, `kapitel/vorstoss.js`.
Stockfish: `STOCKFISH=$HOME/.local/bin/stockfish`, `nice -n 15`, höchstens 12 Fäden, Zwischenstand fortsetzbar in `$HOME/.local/share/schachcoach/goering/arbeit/`. Nichts aus dem Netz, kein Push, kein Ton. Auf niemanden warten:
offene Fragen mit der sinnvollsten Annahme lösen und im Status nennen, dann den nächsten Punkt nehmen. `ready` nach jedem Punkt.

- [x] GG.1 **Tiefer Baum** `kurse/plan/goering.json`. Weiß: 4…dxc3 5.Sxc3 mit 5…Lb4, 5…Lc5, 5…d6, 5…Sf6 und seltenen Zügen; abgelehnt mit 4…d5 (wichtigste Antwort), 4…Sf6, 4…d3, 4…Lc5, 4…d6, 4…Sge7, 4…De7.
  Auch 5.Lc4 mit zweitem Bauernopfer (5…cxb2 6.Lxb2) rechnen und abwägen, Empfehlung bleibt 5.Sxc3, wenn die Rechnung nichts anderes zeigt. Hauptwege bis mindestens Zug 15, je Antwort mit mindestens 5 % Anteil ein Ast; Hauptfolge bis Matt oder Zug 30+.
  Jede Stellung Tiefe 24, Schlüsselstellungen (Weggabelung, Opfer, einziger Zug, gefährlichste Antwort) Tiefe 30 mit drei Varianten. Häufigkeit nur aus Daten mit n; unter n = 100 kein Anteil. Test: alles legal, jede Stellung mit Wert und Tiefe.
- [x] GG.2 **Gefährlichste Antworten und Fallen:** Was tun gegen die ruhige Verteidigung (4…dxc3 5.Sxc3 Lc5 oder …d6, 6.Lc4 d6 7.0-0 Sf6) und gegen 4…d5 5.exd5 Dxd5 6.cxd4? Je ein Plan, der auch ohne Fehler des Gegners trägt.
  Mindestens vier Fallen für Weiß (Themen: Db3 gegen f7, Lxf7+, e5, offene Linien) und zwei, in die Weiß tappt; `gesund` und Strafe gerechnet, richtige Verteidigung als Folge.
- [x] GG.3 **Meisterkurs** `kurse/e-goering.json` (`seite:'w'`, `stand:'entwurf'`) nach KB.1 und KB.2: Einstieg, wofür der Bauer gegeben wird, Kern für 1400 mit 8 bis 12 Haltepunkten, angenommen und abgelehnt, Mittelspielpläne,
  was tun, wenn der Angriff versandet (Bauer weniger, trotzdem spielbar), Vertiefungen `tiefer:true`, Musterverweise (`m-f7-f2`, `m-koenig-im-zentrum`), zwei Übungen, Partiebezug nur wenn belegt. Ehrlicher Satz zu Chancen und Preis.
  `node tools/kurs-pruef.mjs e-goering` ohne Fehler; Durchsicht am Brett bei 390×800, jede Frage richtig und mit Fehlzug.
- [x] GG.4 **Übungskapitel** `kapitel/goering.js` mit Baum und Folgen nach `docs/kapitel.md`: zuschauen, Fallen erkennen, mit beiden Farben gegen den Coach, Hauptwege, Vorausschauen, Prüfstellungen. Baum mit `tools/kapitel-baum.mjs`
  (Knotenzahl wie `vorstoss` oder mehr). Lässt sich ein Werkzeug nur für `vorstoss` nutzen: Kopie als `tools/goering-*.mjs`, nicht das Original ändern. Eigener Test mit den Forderungen aus `docs/kapitel.md`, Punkt 5.
- [x] GG.6 **Zwischendurch selbst üben, Meistern mit Nachweis (Eigentümer 30.12., geht vor GG.4 und gilt für GG.3 und GG.4).** Wortlaut: „zwischendurch will ich selbst üben. und ich meistere die eröffnung erst,
  wenn ich keine fallen mehr übersehe und je nach zug die richtigen folgezüge spiele“.
  (a) **Üben im Kurs:** Nach jedem Kapitel, spätestens nach zwei Minuten Zuschauen, spielt der Lernende das eben Gezeigte selbst: ab der Stellung vor dem Kapitel drei bis sechs eigene Züge, ohne Pfeile, Schwarz weicht dabei auch ab.
  Nach einem Fehler: Grund und Widerlegung am Brett, dann dieselbe Stelle noch einmal. Lässt sich das mit Fragen und `ueben` im Format nicht ausdrücken, Daten in `kapitel/goering.js` ablegen und den nötigen Einbau unter `wiring` beschreiben.
  (b) **Gemeistert** heißt beides zusammen, ohne Tipp und ohne Ankündigung gemischt: jede Falle (stellen und meiden) nach der Regel in `docs/kapitel.md` (drei Erfolge, zwei Wege, einmal schnell) **und** jeder Ast des Baums mit
  mindestens 5 % Anteil (dazu 4…d5 und die ruhige Verteidigung) dreimal richtig weitergespielt, an mindestens zwei verschiedenen Tagen. Jeder gesunde Zug zählt als richtig (Verlust unter 5 Punkten), nicht nur der Hauptzug.
  Ein Fehler setzt nur diesen Ast oder diese Falle zurück. Zuschauen allein zählt nie.
  (c) **Anzeige als Daten:** Stand je Ast und Falle (neu, in Arbeit, sitzt) und was als Nächstes dran ist; Schwaches kommt zuerst, Gemeistertes nach den Abständen aus `PAUSEN` wieder. Reine Logik mit Tests in `kapitel/goering.js`
  (erlaubt auch `kapitel/goering-stand.js`): Test mit einem Lernenden, der eine Falle übersieht (nicht gemeistert), einem, der einen Ast nicht kennt (nicht gemeistert), und einem, der alles kann (gemeistert).
- [x] GG.5 `docs/meisterkurse/goering.md`: ein Blatt „wenn er a, dann du b“, Quellen, Rechentiefe, was ungeprüft ist; im Status Sachkern für den Merkspruch und vollständige Verdrahtungsliste. Dann `done`.
- [x] GG.7 **Einbau in die App (Integrator 31.12., Wortlaut in `handoff/answers/gg.md`, gg-einbau1):** Üben (GG.6) und Kapitel (GG.4) laufen in der App; Stand je Ast und Falle sichtbar, samt dem, was zum Meistern noch fehlt;
  schlanker Export höchstens 150 KB, Laden blockiert die Oberfläche nicht; andere Kurse und `vorstoss` unverändert. Browserprobe 390×800 und 412×790, hell und dunkel. `sw.js`, `kapitel.js`, `kurse/index.json` und Merkspruch macht der Integrator.

## KV – Meisterkurse: springen, gezielt üben, Varianten abfragen (Eigentümer 31.12., nach dem London-Kurs)

Wunsch: „Ich will an eine bestimmte Stelle im Kurs springen und sie immer wieder vertiefen“, „direkt zur Übung ‚15 Züge durchhalten‘“ und
„je nachdem, was Schwarz macht, soll ich so oder so reagieren, da muss es eine Abfrage geben“. Gilt für alle Meisterkurse (`kurse/*.json`).

- [x] KV.1 **Springen im Kurs:** (a) Leiste unter dem Brett zum Ziehen und Antippen, mit Marken an den Kapitelgrenzen (`teile[].k`); beim Ziehen steht der
  Kapitelname da, Loslassen springt an den Schritt. (b) Kapitelliste („Inhalt“) aus dem laufenden Kurs und vor dem Start: Kapitel, Fallen und Vertiefungen erkennbar, dazu die Übungen
  aus `ueben` als eigene Einträge („15 Züge durchhalten“, „Matt setzen“), Tippen startet sie sofort. (c) Ist ein Kurs schon bis zum Ende gesehen, öffnet die Karte
  zuerst diesen Inhalt statt den Film von vorn. (d) Kapitel merken („Immer wieder üben“), Gemerktes steht oben. Springen verfälscht den Lernstand nicht: übersprungene Fragen gelten
  nicht als beantwortet. Trefferfläche mindestens 44 px, bedienbar mit Tastatur und Vorlesehilfe.
- [ ] KV.2 **„Was machst du, wenn …?“ – Pilot London** (`e-london`, der Lernende hat Weiß): Er spielt die ersten Züge selbst, dann nennt der Coach je Runde eine Antwort
  von Schwarz in Worten („Was machst du, wenn Schwarz deinen Läufer mit dem Läufer angreift?“, „… wenn die Dame nach b6 kommt?“), führt sie aus, und der Lernende zieht.
  Vier bis sechs Hauptantworten von Schwarz und alle belegten Fallen beider Seiten; Auswahl nach Häufigkeit (mit n) und nach Gefahr. Danach je Antwort zwei bis vier Folgezüge weiter. Bei einem schlechten Zug:
  Widerlegung zeigen, Grund in einem Satz, dieselbe Stelle noch einmal; gleich gute Züge gelten. Reihenfolge gemischt, Schwaches kommt öfter. Karte am Ende:
  welche Antwort und welche Falle sitzt (dreimal hintereinander richtig, an mindestens zwei Tagen), was noch fehlt. Zusätzlicher Einstieg im Inhalt (KV.1) als
  „Varianten abfragen“ und „Fallen vermeiden“. Vorbild und Wiederverwendung: `kapitel/goering-stand.js`, `goeringUebung`/`goeringStand` in `kurse-lauf.js`;
  daraus einen allgemeinen Teil für alle Kurse machen, Göring bleibt im Verhalten gleich. Daten: `kurse/varianten/e-london.json`, jede Stellung und jeder akzeptierte Zug mit Stockfish Tiefe 24 oder mehr geprüft
  (`~/.local/bin/stockfish`), Häufigkeit nur mit Quelle und n. Export höchstens 150 KB, Laden blockiert die Oberfläche nicht.
- [ ] KV.3 **Göring in denselben Einstieg:** Inhalt, Varianten und Fallen des Göring-Kurses erscheinen an derselben Stelle wie bei London. Danach `done`.
  Italienisch, Caro-Kann, Drache und Slawisch folgen erst, wenn der Eigentümer London abgenommen hat (eigener Abschnitt).

Grenzen: Dateien `kurse-lauf.js`, `kurse-seite.js`, `kurse.html`, `app.js` (nur Kurskarte und Einstieg), `style.css` (eigene Klassen), `kapitel/goering-stand.js`, neue Module, `kurse/varianten/**`, eigene Tests,
`lanes/status/kv.md`. Nicht: `sw.js`, `kapitel.js`, `kurse/index.json`, `audio/**`, `kinder/**`, andere Kurse; was dort nötig ist, als Verdrahtung im Beiblatt, darauf nicht warten. Kein Push, kein Deploy, keine GPU.
Neue feste Sätze für die Stimme sammeln (`tools/stimme.mjs`), aufnehmen macht der Integrator. Browserprobe 390×800 und 412×790, hell und dunkel, Bilder ansehen; Gate grün je Punkt.

## GE – Eröffnung als Lernweg: erst Einführung, dann üben (Eigentümer 31.12., am Handy mit Göring)

**Wortlaut:** „Ich dachte, ich kriege jetzt eine ganz große Einführung in dieses Göring-Gambit. Stattdessen fangen wir mittendrin irgendwo an, wo eine Falle ist.“ „Da geht es direkt klack, klack, klack mit den Zügen los.“
„Ich brauche erstmal die Einführung. Ein erstes Video zu der Eröffnung und dann Abfragen und Übungen und danach weitere Vertiefungen.“
**Befund (Integrator):** Die Einführung gibt es: Meisterkurs `kurse/e-goering.json`, 19 Kapitel, beginnt mit „Matt in neun Zügen“ und „Ein Bauer für die Zeit“. Die Kapitelseite (`kapSeite` in `app.js`) nennt ihn nicht; der große Knopf führt nach dem
ersten Zuschauen in den Fallen-Blick, „Gegen mich spielen“ (`data-kf`) startet sofort eine gemischte Partie ohne Ankündigung (Stufe 2), und `spiel` spult die ersten Züge mit 330 ms ab. Kurs und Kapitel wirken wie zwei fremde Dinge.

- [ ] GE.1 **Ein Weg in vier Abschnitten** auf der Kapitelseite: 1. Einführung (Film), 2. Abfragen, 3. Selbst üben und spielen, 4. Vertiefen. Neues Feld `einfuehrung:'e-goering'` am Kapitel, allgemein gebaut (jedes Kapitel kann eines haben). Solange die
  Einführung nicht gesehen ist, startet der große Knopf genau sie und heißt „Einführung ansehen“ (danach „Weiter“, mit dem nächsten Schritt im Klartext). Einführung = die Kapitel des Kurses ohne `tiefer:true`, die Idee, Zugfolge und die Muster erklären;
  Umfang etwa fünf bis acht Minuten, Grenze als Daten festlegen und begründen. Der Rest des Kurses steht unter „Vertiefen“. Fortschritt aus dem Kursstand (`stand.ku`) lesen, „gesehen“ nur, wenn wirklich gesehen.
- [ ] GE.2 **Nichts Unerklärtes:** „Gegen mich spielen“ und „Mit Uhr“ stehen erst nach Einführung und Abfragen; wer sie vorher antippt, bekommt eine kurze Wahl „Erst die Einführung“ (vorgeschlagen) oder „Trotzdem spielen“, nie eine Sperre. Die erste
  Partie eines Lernenden ist immer Stufe 1 mit Ankündigung, gleich über welchen Knopf. Die Anfangszüge einer Partie laufen in Ruhe (gut mitverfolgbar, antippen überspringt); in den ersten drei Partien sagt der Coach vorher, was gleich passiert.
  Der Fallen-Blick zeigt nur Fallen, deren Muster in Einführung oder Folge schon erklärt wurde, und sagt vor der ersten Frage in einem Satz, wo in der Eröffnung wir stehen und wer dran ist.
- [ ] GE.5 **Nach jedem richtigen Zug: warum, und wie es weitergeht (vor GE.3)**. Meldung des Eigentümers 31.12., Partie 4.c3 dxc3 5.Sxc3 Lc5 6.Lc4 Sf6 7.e5: „Genau, das bestraft meinen Fehler. … Dann zieht er mit dem Springer auf g4 und bedroht zusammen mit seinem Läufer f2.
  Wovon spricht er da? Soll ich jetzt mit dem Springer auf g5 ziehen? Wo ist denn die Erklärung?“ Drei Fehler: (a) `falle.strafe` erzählt das Ende der Folge als schon geschehen („Schwarz hat den Bauern f7 verloren“), obwohl erst 7.e5 gespielt ist. (b) Der Text gehört zur Falle, nicht zur Stellung:
  „Lxf7+ und der Springer auf g5“ passt hier nicht. Hier ist der Weg 7…Sg4 8.Lxf7+ Kxf7 9.Dd5+ und 10.Dxc5; damit ist auch der Angriff auf f2 vorbei (Stockfish Tiefe 24: +1,1, ruhige Züge wie 8.0-0 nur ausgeglichen). (c) Drohungen des Gegners bleiben unerwähnt.
  Bauen: `strafe` je Ort statt je Falle, in Gegenwart und Zukunft richtig („Dein Bauer greift den Springer an. Zieht er nach g4, greift er f2 an, aber dann …“), Folge zum Ansehen am Brett, danach spielt der Lernende sie selbst weiter; droht der Gegner etwas, sagt der Coach es, bevor der Lernende zieht.
  Beste Verteidigungen nennen (hier 7…d5, kostet Schwarz mehr: +1,4). Test: Jeder Text zu einer Falle nennt nur Figuren und Felder, die in genau dieser Stellung oder ihrer Folge stimmen; alle Orte von `goering` und `vorstoss` geprüft, Folgen mit Stockfish Tiefe 24.
- [ ] GE.6 **Immer am Brett zeigen, mit Bewertungsbalken (vor GE.3)**. Eigentümer 31.12., Fallen-Blick nach 5.Lc4 cxb2 6.Lxb2 d6 7.0-0 Sf6: „Egal, was ich antworte, mir müssen die Folgezüge gezeigt werden. Speziell wenn es eine Falle ist, will ich nicht nur den Text sehen, sondern wie sich die Figuren
  bewegen und warum ich danach schlechter dastehe. Und mir fehlt rechts der Analysebalken: wer stärker ist und mit wie vielen Bauern.“ (a) Nach **jeder** Antwort, richtig oder falsch, Falle oder guter Zug, spielt das Brett die Folge Zug um Zug (zwei bis vier Züge je Seite, bis der Nachteil oder der Plan sichtbar ist),
  je Zug ein Satz mit Grund, Pfeile und Felder dazu, mit Pause, Zurück und „Noch einmal zeigen“ wie bei „Zeig mir“ (`Fo.zeige`/`zgPlayer` wiederverwenden). Erst danach „Weiter“. (b) Der vorhandene Balken (`wert` in `app.js`, heute im Kapitel auf `null`) steht in allen Übungsformen des Kapitels rechts am Brett und läuft
  bei jedem gezeigten Zug mit; vor der Antwort ist er leer, damit er nichts verrät. Dazu in Worten, was sich ändert („vorher ausgeglichen, jetzt steht Weiß um dreieinhalb Bauern besser“), Bewertung und Material auseinanderhalten: Hier hat Weiß zwei Bauern **weniger** und steht trotzdem +3,5.
  Werte aus dem Baum, sonst vorab gerechnet, nicht live am Handy. (c) Beispiel, das stimmen muss: 7…Sf6? 8.Sg5 greift f7 zweimal an, Schwarz kann nicht beides halten, 8…Le6 9.Sxe6 fxe6 10.Lxe6 (Stockfish Tiefe 24: +3,5); der allgemeine Text „Steht ein weißer Springer auf g5 …“ reicht nicht, er steht dort noch gar nicht.
- [ ] GE.3 **Ganze Sätze im Kapitel:** Jede Blase in `kapitel.js` ist ein vollständiger Satz, der als ein Clip aufgenommen werden kann; keine Blase besteht aus Zug plus angehängtem Rest („Se5. Erst Se5 oder d5 …“ wird „Am besten ist Springer nach e5. …“), „Am besten ist:“ steht nicht
  allein. Alle Fassungen, die aus Baum und Fallen folgen können („Schwarz will rochieren.“, bester Zug je Falle), in `texte(K)` aufzählen, damit `tools/stimme.mjs` sie sammelt. Test: Aus zehn gelosten Runden je Übungsform kommt keine Blase (außer Zahlen und Uhr), die nicht in `texte(K)` steht.
- [ ] GE.4 **Vorstoß-Kapitel gleich behandeln** (Einführung aus dem vorhandenen Material, Zuordnung begründen), danach Browserprobe wie ein neuer Nutzer: leerer Lernstand, Göring antippen, dem großen Knopf folgen bis zur ersten eigenen Partie; bei 390×800 und 412×790, hell und dunkel,
  Bilder ansehen. Wer die Eröffnung nicht kennt, muss an jeder Stelle wissen, was gerade geschieht und warum. Dann `done`.

Grenzen: `app.js` (nur Kapitelseite, `kapSchritt`, `kapStart`, `data-k*`-Knöpfe), `kapitel.js`, `kapitel/goering.js`, `kapitel/vorstoss.js`, `style.css` (eigene Klassen), eigene Tests, `lanes/status/ge.md`. Nicht: `kurse-lauf.js`, `kurse-seite.js`, Kursleiste und Inhalt
(Spur kv arbeitet dort gleichzeitig; ihre Aufrufe `kursStart(id,ab,zu,{…})` benutzen), `voice.js`, `tools/stimme.mjs` (Spur sg), `sw.js`, `audio/**`, `kurse/*.json`. Alter Lernstand bleibt gültig. Kein Push, keine GPU, auf niemanden warten; Verdrahtung im Beiblatt nennen.

## SG – Ganze Sätze statt Tonstücke (Eigentümer 31.12., am Handy)

**Wortlaut:** „An vielen Stellen gibt es gar keinen Sound.“ „Kleine Audio-Stückchen, die aneinandergereiht werden … die Audios hören sich irgendwie abgehackt an. Besser wäre, wenn die ganzen Sätze, die eingeblendet werden, auch vollständig als eine Audiodatei gesprochen werden.
Das mag etwas mehr Platz kosten, aber das ist dann halt so für bessere Qualität.“ Ersetzt die Bausteinlösung aus ST als Regelfall; Bausteine bleiben nur Rückfall.

**Sprechweise steht fest (Eigentümer, Hörprobe 30.12., 23 von 26 passten):** Figur, Buchstabe und Zahl in einem Atemzug, voller Schlusslaut. Gilt in der ganzen App; die 768 Zugansagen baut der Integrator ein, nicht die Spur.

- [x] SG.1 **Messen:** `tools/ton-ganz.mjs` spielt mit festem Zufall je Übungsform genug Runden durch (ohne Browser, wie `tools/ton-luecken.mjs`) und zählt jede angezeigte Blase: ganzer Clip, Stücke, stumm. Ausgabe `docs/ton-ganz.md`: je Übungsform Anteil und die häufigsten Fälle.
  Texte, die nur noch nicht aufgenommen sind (in `stimme.mjs` gesammelt), getrennt ausweisen: Das ist Arbeit des Integrators, kein Fehler im Code. Laufzeit höchstens etwa eine Minute, sonst in Teile zerlegen, die gleichzeitig laufen.
- [ ] SG.2 **Endliches ganz aufzählen:** Alles, was aus festen Daten entsteht (Lektionen, Folgen, Warum, Unterschied, Begleiter, Repertoire, Vorrat, Coach-Partie im Baum, Meisterkurse), sammelt `tools/stimme.mjs` als vollständige Blase, wie sie auf dem Schirm steht, nicht als Satzteile. Der Schlüssel bleibt
  `hash(norm(text))`; `speak`, `norm`, `hash` nicht ändern, alte Clips bleiben gültig. Doppelte vermeiden. Vorher schätzen und im Status nennen: neue Clips, Zeichen, MB (36 kbit/s), Gesamtgröße von `audio/`.
- [ ] SG.3 **Wirklich Offenes** (Stockfish-Antworten außerhalb der Daten): Sätze so umformen, dass wenige ganze Sätze reichen (Figur und Feld als vollständiger Satz „Der Springer geht nach e5.“, je Figur und Feld einmal; Grund als eigener Satz in eigener Blase). Kein Zug wird mitten in einen Satz geklebt.
  `segments()` bevorzugt den ganzen Clip und klebt nur noch an Satzgrenzen; mitten im Satz nur, wenn sonst Stille wäre. Test mit gedachtem Index.
- [ ] SG.4 **Größe:** Vorschlag, wie der Ton unter den Grenzen bleibt (GitHub Pages 1 GB je Seite, Cloudflare 25 MiB je Datei und 20.000 Dateien): Rechnung, Laden erst bei Bedarf, was am Handy im Speicher bleibt; Vorschlag als Text in `docs/ton-ganz.md`, kein Umzug. Liste der neuen Texte und Aufruf unter `wiring`, dann `done`.

Grenzen: `voice.js`, `tools/stimme.mjs`, `tools/ton-luecken.mjs`, `tools/ton-ganz.mjs`, `docs/ton-luecken.md`, `docs/ton-ganz.md`, `coachpartie-lauf.js`, `coachpartie.js`, `baum.js`, `kette.js`, `vertiefung-lauf.js`, `vertiefung.js`, `tests/sg*.mjs`, `tests/voice.test.mjs`, `tests/st*.mjs`, `lanes/status/sg.md`.
Nicht: `app.js`, `kapitel.js` (Spur ge), `kurse-lauf.js` (Spur kv), `audio/**`, `tools/tts/**`, `sw.js`; was dort nötig ist, unter `wiring`. Aufnehmen macht der Integrator. Kein Push, keine GPU, auf niemanden warten.
