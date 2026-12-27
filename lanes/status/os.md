# Spur OS – Status

Stand: 27. Dezember 2026 · Konto x2 (codex) · Branch `os`

## Diese Runde: OS.3 abgeschlossen

- `docs/architektur.md`: alle 25 JavaScript-Dateien der Wurzel mit Aufgabe, vollständigen Exportnamen und Speicherverhalten dokumentiert.
- Ablaufdiagramm, Speicherübersicht und Grenzen des Fortschrittsexports ergänzt. Übergebener Lernstand, flüchtiger Zustand und eigener dauerhafter Speicher sind unterschieden.
- `kompetenz.js` als noch nicht in `app.js` importiertes Modul beschrieben; der Verweis im Modulkopf auf die hier fehlende `docs/kompetenz.md` ist als solcher genannt.
- Nur das eigene Häkchen OS.3 in `TASKS.md` gesetzt. Keine Laufzeitdatei geändert; kein Wiring erforderlich.

## Prüfung

- `node --test tests/*.test.mjs`: Exit 0, 272 Tests, 270 bestanden, 2 übersprungen (Stockfish-Engine-Helfertests; npm-Paket fehlt).
- Die Engine-Suche wurde per Umgebungsvariable `STOCKFISH` auf `engine/stockfish-19-lite-single.js` im Worktree begrenzt, damit das Gate keine tabuisierten Cache-Verzeichnisse untersucht. Das ersetzt keine Installation des npm-Pakets.
- Erster Testlauf in der Sandbox: der Variantentest scheiterte am blockierten Node-Unterprozess (`spawnSync EPERM`). Wiederholung mit freigegebenem Prozessstart vollständig grün; kein Quelltextfix nötig.
- `node tools/check.mjs`: Exit 0, 144 Lektionen, 16 bestehende Hinweise.
- Dokumentationsprüfung: 25 Modulabschnitte, 306 Exporte über ungefährliche Modulimporte und die übrigen drei Module statisch abgeglichen; alle 30 lokalen Links vorhanden.
- `git diff --check`: grün.
- Keine Installation, kein GPU-Lauf, kein Server, kein Netz und keine Live-Aufrufe. Tabu-Inhalte ungeöffnet.

## Übergabe

Der Runner erhält `handoff/lanes/os.commit.json`; kein eigener Commit.
`ready` bleibt bis zum Runner-Commit `null`. Die Commit-SHA kann erst danach eingetragen werden.
Die offene Datenschutzentscheidung OS-q1 bleibt im Beiblatt und blockiert OS.4 nicht.
Eine Antwortdatei im Haupt-Checkout lag bei Rundenbeginn nicht vor.

## Runde OS.4 · 27. Dezember 2026

- Erstellt: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md` und `lessons/VORLAGE.md`.
- Beiträge: statische Architektur, kurze deutsche Lehrtexte, Datenschutz, Quellen, Einbindung neuer Pakete,
  Vorberechnung, Stimme, Gate und Sonderregeln für Spuren beschrieben. Gemeinsame Dateien blieben unverändert,
  abgesehen vom erlaubten Häkchen OS.4 in TASKS.md.
- Verhaltenskodex: respektvoller Umgang, vertrauliche Beschwerden und abgestufte Moderation. Sicherheitsregeln:
  privater Meldeweg nur bedingt beschrieben, keine erfundenen Kontakte oder Antwortfristen. Ohne privaten Kanal
  nur neutrales Kontaktgesuch ohne Details; Aktivierung eines privaten Kanals bleibt bei den Verantwortlichen.
- Vorlage: kopierbares Lektionsmodul und vorhandene Taktikaufgabe mit dokumentiertem FEN-/UCI-Format. Die Vorlage
  ist nicht im Katalog eingebunden. Kennungen, Lernfarbe, erster Gegnerzug, deutsche Notation, beste Verteidigung,
  Quellen und Trennung von Übung/Prüfung erklärt.
- Dokumentationsprüfung: 22 lokale Dateilinks vorhanden, Codeblöcke geschlossen, Beispielmodul importierbar.
  Alle 12 Lektions-Halbzüge legal; 6 Lernzüge laut vorhandenem book.json innerhalb 60 cp vom Bestzug.
  Aufgabenbeispiel identisch mit Bestand; alle 4 Halbzüge legal. Keine neuen Lektionsdaten, daher keine
  Vorberechnung nötig. Keine neuen Bibliotheken oder anderen Abhängigkeiten.
- Vorgeschriebenes Gate: `node --test tests/*.test.mjs` beim ersten Lauf durch Sandbox-EPERM im Node-Unterprozess
  von tests/varianten.test.mjs blockiert. Isoliert bestätigt: `spawnSync /usr/bin/node EPERM`, leere Ausgabe.
  Derselbe vollständige Gate-Befehl mit freigegebenem Unterprozesszugriff: Exit 0, 276/276 Tests bestanden.
  Log: `/tmp/os-tests-freigegeben.log` (lokal, nicht versioniert).
- `node tools/check.mjs`: Exit 0, 144 Lektionen, 16 bestehende Hinweise; keine Lektions-/Bewertungsdaten geändert.
  Einige Hinweise betreffen nicht mit gambit:true markierte Lernzüge (zum Beispiel london-main, ok Qxh7+).
  Dies verletzt die strengere Hinweisregel aus AGENTS.md bereits im Ausgangsstand. Bereinigung liegt außerhalb
  der Spur und wird dem Integrator übergeben; hier keine Bereitschafts-SHA gesetzt.
  Log: `/tmp/os-check.log` (lokal, nicht versioniert).
- Antwortdatei im Haupt-Checkout und templates/lane.json fehlen weiterhin; vorhandenes Beiblatt und
  handoff/lanes/BEISPIEL.json als Schema verwendet. Keine Live-Aufrufe, kein Netz, keine GPU.
- Commit-Auftrag: `handoff/lanes/os.commit.json`; Codex hat weder gestaged noch committet oder veröffentlicht.

## Runde OS.5 – 27.12.2026

- Drei Issue-Vorlagen (Fehler, Lehrinhalt, Vorschlag), PR-Vorlage, CI-Entwurf und Einrichtungsbeschreibung unter `docs/vision-2500/github/` angelegt. Keine Datei unter `.github/` verändert.
- CI-Vorschlag: Pfadfilter, Abbruch älterer PR-/Zweigläufe, npm-Cache mit `package.json` als Schlüsselgrundlage, 15 Minuten Job-Grenze, Leserechte, getrennte Tests und Lektionsprüfung, Fehlerprotokolle mit drei Tagen Aufbewahrung. Keine Veröffentlichung.
- Ohne versionierte Lockdatei ausdrücklich Installation ohne Installationsskripte und ohne neue Lockdatei; spätere Umstellung auf `npm ci` dokumentiert. Action-Tags vor Aktivierung verifizieren und durch Commit-SHAs ersetzen. Keine GitHub-Ausführung oder Netzprüfung behauptet.
- Lokal geprüft: YAML, Workflow-Struktur, Shell-Syntax aller vier Befehlsblöcke, Fehlerweitergabe mit `pipefail`, Issue-Köpfe und Vorlagenlinks für die späteren Zielorte.
- Gate: `node --test tests/*.test.mjs` nach Wiederholung mit freigegebenem Unterprozesszugriff erfolgreich (293 Tests, 291 bestanden, 2 Engine-Tests übersprungen, 0 Fehler; etwa 28 Sekunden). Zuvor Sandbox-Fehler `spawnSync EPERM`. Stockfish ist nicht installiert; `STOCKFISH=/tmp/os-no-engine.js` verhindert die Suche in gesperrten Engine-Caches und lässt die vorhandene Überspringregel greifen. Keine Ersatz-Engine angelegt.
- Gate: `node tools/check.mjs` Exit 0, 144 Lektionen, dieselben 16 bekannten Hinweise. Die strengere Hinweisregel bleibt beim Integrator offen; OS.5 ändert keine Schachdaten.
- OS.5 abgehakt. Die Antwortdatei im Haupt-Checkout fehlt weiterhin. Offene Datenschutzentscheidung aus OS.1 bleibt im Beiblatt erhalten. Kein eigener Commit; Dateiliste und Nachricht stehen im Commit-Auftrag für den Runner.

## Nächster Schritt

Keine offene OS-Scheibe mehr. Runner: `handoff/lanes/os.commit.json` verarbeiten; erst die neue Commit-SHA kann als `ready` eingetragen werden. Integrator: bestehende 16 check-Hinweise einschließlich der Hinweise ohne `gambit:true` klären und Datenschutzfrage os-q1 entscheiden. Die Vorlagen bleiben Entwürfe; eine spätere Aktivierung unter `.github/` ist gesonderte Integrationsarbeit mit Versionsprüfung gemäß `docs/vision-2500/github/README.md`.
