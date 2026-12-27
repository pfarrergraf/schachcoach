# Spur os – Abschnitt OS

## Stand

OS.1 abgeschlossen: `docs/vision-2500/datenschutz.md` enthält 23 eingeordnete Befunde mit Vorschlag und Fundstellen
sowie das vollständige Inventar der 191 zugänglichen versionierten Dateien (181 Text, 10 Binär).
286 versionierte Dateien in Tabu-Pfaden wurden nur gezählt, nicht geöffnet. Historie, gesperrte Bereiche,
Bildinhalt und vollständige Binärmetadaten sind ausdrücklich keine geprüfte Freigabe.
Keine persönlichen Werte im Bericht; bestehende Inhalte unverändert. In TASKS.md ausschließlich OS.1 abgehakt.

Die Eigentümerentscheidung zu Kontovorgabe, persönlichen Wertungen und Namen ist in `handoff/lanes/os.json`
als Frage vorgemerkt. Sie blockiert OS.2 nicht. Öffentliche Projektadressen und Herkunftsnachweise werden im Bericht
von privaten Angaben unterschieden. Änderungen an Shared Files sind in dieser Runde nicht nötig.

## Prüfung

- `node --test tests/*.test.mjs`: 255 bestanden, 0 fehlgeschlagen, 0 übersprungen (rund 29 Sekunden).
- `node tools/check.mjs`: Exit 0, 144 Lektionen, 16 bestehende Hinweise; keine Lektionsdaten geändert.
- Dokumentprüfung: Inventar entspricht allen zugänglichen versionierten Dateien, Zählung 477 = 181 + 10 + 286,
  referenzierte Zeilen existieren, keine Namens-/Kontaktwerte übernommen, nur erlaubtes Häkchen geändert.
- `git diff --check`: grün.

Der erste Testlauf in der eingeschränkten Sandbox scheiterte in `tests/varianten.test.mjs`, weil dessen
`spawnSync` mit `EPERM` blockiert wurde. Diagnose mit derselben temporären Testlektion bestätigte die Sperre.
Der unveränderte vollständige Gate-Befehl lief danach mit erlaubten Kindprozessen erfolgreich.
Keine Installation, kein Netz, keine GPU, kein Testserver, kein eigener Commit und kein Push.
Gate-Protokolle liegen nur temporär unter `/tmp/os-unit.log` und `/tmp/os-check.log`.

## Übergabe

`handoff/lanes/os.commit.json` nennt genau die vier zu commit­tenden Dateien und die Commit-Nachricht.
`ready` bleibt bis zum Runner-Commit `null`: Der bisherige HEAD enthält diese Arbeit noch nicht.
Der Runner setzt nach seinem Commit die tatsächliche übergabefähige SHA.

## Runde OS.2 – Lizenzverzeichnis (27.12.2026)

OS.2 abgeschlossen: `docs/lizenzen.md` erfasst Projektlizenz, Daten samt Ableitungen, Modelle, Bibliotheken,
Herstellungswerkzeuge, Figuren, Symbole und Stimme. Jeder Eintrag nennt Repository-Nachweise und unterscheidet
belegte Lizenztexte, bloße Lizenzangaben und offene Zuordnungen. 44 lokale Verweise einschließlich aller
verwendeten Abschnittsanker geprüft. Keine externen Quellen abgerufen, keine neuen Tests für die reine Dokumentation.

Besonders offen: Broadcast-Anteile in Mischdaten, PGN-Mentor-Meisterzählungen für Kapitel, FIDE-Rangliste,
Tablebase-Antworten, genaue Modell-/Netzfassungen, Python-/Codec-Lizenzunterlagen sowie Stimmreferenzen und Clip-Rechte.
Maia/Maia-2 und eine externe FSRS-Bibliothek sind als geplant und ungeklärt erfasst. Es wird keine neue Freigabe erklärt.

Validierung im Worktree:

- `node --test tests/*.test.mjs`: 255 bestanden, 0 fehlgeschlagen, 0 übersprungen (rund 30 Sekunden).
- `node tools/check.mjs`: Exit 0, 144 Lektionen, 16 bestehende Hinweise; keine Lektionsdaten geändert.
- Lokale Markdown-Verweise und Abschnittsanker vorhanden; nur das OS.2-Häkchen in TASKS.md geändert.

Der erste Testlauf in der eingeschränkten Sandbox scheiterte bei `tests/engine.test.mjs` und
`tests/varianten.test.mjs`; derselbe vollständige Testbefehl lief danach mit erlaubten Kindprozessen grün.
Um den automatischen Cache-Zugriff von `tools/engine.mjs` zu vermeiden, war `STOCKFISH` auf einen temporären
Launcher unter `/tmp/os-gate-engine/stockfish` gesetzt. Dieser startet eine unveränderte Kopie der versionierten
Lite-JS/WASM-Engine (JS als `.cjs`) unter `/tmp`. Alle Engine-Tests liefen mit, ohne Installation, Netz oder GPU.
Protokolle: `/tmp/os-unit-childprocess.log`, `/tmp/os-unit.log`, `/tmp/os-check.log` (nicht im Commit).

Antwortdatei `/mnt/c/ai/Schachcoach/handoff/answers/os.md` war weiterhin nicht vorhanden.
OS-q1 aus der Datenschutzrunde bleibt offen und blockiert die nächste Scheibe nicht.
Keine Shared Files geändert außer dem erlaubten Häkchen; kein Wiring nötig.
Commit wird vom Runner über `handoff/lanes/os.commit.json` erzeugt. Bis dahin bleibt `ready` null.

## Nächster Schritt

OS.3: `docs/architektur.md` erstellen. Zuerst Beiblatt und nur diesen nächsten Schritt lesen, dann Abschnitt OS
und die möglicherweise vorhandene Antwortdatei `/mnt/c/ai/Schachcoach/handoff/answers/os.md`.
Jedes JavaScript-Modul der Wurzel mit Aufgabe, Exporten und Speicher dokumentieren; nur nötige Dateien lesen.
Shared Files ausschließlich lesen, Tabu-Pfade ungeöffnet lassen. Genau OS.3 bearbeiten, beide Gate-Befehle
im Worktree ausführen, OS.3-Häkchen setzen und Status/Beiblatt/Commit-Auftrag aktualisieren.
