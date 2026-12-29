# Spur mu – 29.12.2026

## Stand

MU.1 abgeschlossen und in TASKS.md ausschließlich dessen Checkbox abgehakt.
32 Muster in kurse/plan/muster.json, alle Pflichtmotive, mindestens drei Eröffnungen je Muster.
Stichpunkte und Bedingungen; keine Lehrtexte oder Merksprüche.
Rang = Häufigkeit × verlorene Gewinnaussicht × Übertragbarkeit, vollständig als Schätzung gekennzeichnet.
Messdaten nur 1200–1499; keine behaupteten Messwerte für 1500–1800.
Zählbare SAN-Spuren und vorhandenes Gabel-Label separat ausgewertet, mit Quellhashes und dokumentierten Grenzen.
Generator und lesbare Rechnung sind reproduzierbar. Keine Engine, GPU oder Netzaufrufe für diese Scheibe.
Beiblatt, Status und Antwortdatei fehlten zu Beginn; Muster aus handoff/lanes/BEISPIEL.json verwendet.

## Prüfung

- node --test tests/kurs-plan-m.test.mjs: grün; direkter Aufruf bestätigt 5/5 fachliche Tests.
- node tools/kurs-muster.mjs --check: grün.
- node --test tests/*.test.mjs: Exit 1; 151/155 Testdateien grün, 4 fehlgeschlagen, ca. 154 Sekunden.
- node tools/check.mjs: Exit 0; 144 Lektionen, 3 bestehende Hinweise (damiano, fishing-pole, kg-trap).
- git diff --check: grün.

Fehlschläge im Gesamtlauf: be-messung (uv-Cache schreibgeschützt), syntax (spawnSync EPERM),
profil und varianten (erwartete Fehlermeldung im Kindprozess fehlt). Alle vier auch einzeln reproduziert;
betroffene Tests/Werkzeuge gegenüber main unverändert. Details unter wiring im Beiblatt.
Logs: /tmp/mu-gate-tests.log, /tmp/mu-gate-check.log, /tmp/mu-katalog-direct.log,
/tmp/mu-gate-be-direct.log, /tmp/mu-gate-profil-direct.log,
/tmp/mu-gate-syntax-direct.log, /tmp/mu-gate-varianten-direct.log.

## Übergabe

Commit-Auftrag: handoff/lanes/mu.commit.json. Kein eigener Commit, kein Push.
ready bleibt null: ausdrückliche Abschnittsvorgabe MU.1 → MU.2 → ready.
Keine Abhängigkeit zum Weiterarbeiten und keine Rückfrage.

## Nächster Schritt

MU.2 vollständig: m-griechisches-geschenk mit je fünf geht/gehtNicht aus mindestens vier Eröffnungen, je eine London-Stellung pro Gruppe. Zuerst kurse/plan/eroeffnungen.json auf main und gegebenenfalls die Antwortdatei erneut lesen; derzeit nur KE.1-Auswahl, keine London-Hauptfolge. Legale s-Folgen, ähnliche Gegenbeispiele, beste Verteidigung einschließlich Kg6/Kg8, Tiefe 26 / MultiPV 3 mit höchstens vier Stockfish-Fäden unter nice -n 15; belegte Partie für den Piloten. Zwischenstände unter /tmp/schachcoach-kurse/muster/ (außerhalb des Worktrees keine Schreibrechte). Erst nach vollständigem MU.2 ready:true im Commit-Auftrag.
