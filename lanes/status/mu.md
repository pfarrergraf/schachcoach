# Spur mu – 30.12.2026

## Stand

MU.2 vollständig. Ausschließlich dessen Checkbox in TASKS.md geändert.
Pilot m-griechisches-geschenk: fünf geht und fünf ähnliche gehtNicht aus London, Französisch, Colle und Sizilianisch-Alapin.
Je Paar genau ein versetzter Stein. Alle Startstellungen über legale s-Folgen erreichbar.
45 Stellungsrechnungen: Stockfish Tiefe 26, angefordert MultiPV 3, vier Fäden, nice -n 15, Werte aus Weißsicht und SHA-256 der Engine.
Bei weniger als drei legalen Zügen werden alle legalen Antworten gespeichert. Keine erfundene dritte Variante.
Alle fünf positiven Opfer sind jeweils bester Zug; Werte +3,79 bis +7,06. Auch die separate Suche nach dem Opfer liegt jeweils über +2,00.
Gegenbeispiele verlieren 2,75 bis 5,48 Bauern gegenüber dem besten Zug; besserer Zug und verletzte Bedingung g5 sind gespeichert.
Hauptfolgen zeigen die beste Verteidigung. Kg8 und Kg6 nach Lxh7+ Kxh7 Sg5+ sind separat berechnete bedingte Alternativen.
Für jedes Gegenbeispiel zusätzlich Lxg5 gerechnet: Werte -5,77 bis -7,82. Brettprüfung belegt die Rolle von h4/h3 beziehungsweise Le7/Lb4.
Alle zehn Beispiele sind ausdrücklich konstruierte Übungsstellungen; keine behauptete Häufigkeit.
London-Hauptfilm auf main gelesen (Quelle yh8eWsbQ); beide Pilotstellungen liegen außerhalb seiner Hauptfolge. Quellenkennung, Zugfolgenhash und Einordnung gespeichert.
Partiebezug: Lasker–Bauer, Amsterdam 1889; öffentliche Wikipedia-Partieseite geprüft. Nur Stammdaten und Züge, keine Kommentare übernommen.
Die vollständige Partie mit 75 Halbzügen ist legal nachgespielt; als verwandtes Doppelläuferopfer ausgewiesen.
Generator, fortsetzbare Rechnung, Übernahmeprüfung und Mutationstests ergänzt. Keine Lehrtexte oder Merksprüche.

## Prüfung

- node tests/kurs-plan-m.test.mjs: Exit 0, 8/8 fachliche Tests grün.
- node --test tests/kurs-plan-m.test.mjs: Exit 0.
- node tools/kurs-muster.mjs --check: Exit 0; JSON und Dokumentation reproduzierbar.
- node --test tests/*.test.mjs: Exit 1; 153/157 Testdateien grün, vier bestehende Fehlschläge, ca. 200 Sekunden.
- node tools/check.mjs: Exit 0; 144 Lektionen, drei bestehende Hinweise (damiano, fishing-pole, kg-trap).
- git diff --check: grün.

Fehlschläge gegenüber main unverändert und einzeln bestätigt: be-messung (uv-Cache schreibgeschützt), syntax (spawnSync /usr/bin/node EPERM),
profil (erwartete Meldung Schlüsseldatei fehlt, tatsächliche Kindprozessausgabe leer), varianten (erwartete Meldung v falle kostet nur, tatsächliche Kindprozessausgabe leer).
Die Ursache der beiden leeren Kindprozessausgaben ist nicht abschließend eingegrenzt. Alle vier Testdateien sind gegenüber main unverändert.
Der Gesamtlauf ist regulär beendet; be.test.mjs ist grün.
Diese Befunde außerhalb MU verhindern gemäß Spurregel die Übergabe nicht; der Runner prüft das volle Gate vor dem Merge.

Logs: /tmp/mu-gate-tests-mu2.log, /tmp/mu-gate-check-mu2.log, /tmp/mu-pilot-direct.log, /tmp/mu-pilot-check.log,
/tmp/mu-gate-be-mu2-direct.log, /tmp/mu-gate-profil-mu2-direct.log, /tmp/mu-gate-syntax-mu2-direct.log, /tmp/mu-gate-varianten-mu2-direct.log.
Rechnungen und Zwischenstände: /tmp/schachcoach-kurse/muster/t26/; keine Schreibrechte im vorgesehenen Home-Ziel.

## Übergabe

Commit-Auftrag handoff/lanes/mu.commit.json mit ready:true. Kein eigener Commit, kein Push.
Beiblatt ready bleibt null; die Commit-SHA trägt ausschließlich der Runner ein. MU.3–MU.5 bleiben offen.
Keine neuen Pakete. Native Stockfish-Datei nur zum erneuten Rechnen erforderlich. Keine GPU, kein Testserver, keine Live-Aufrufe.

## Nächster Schritt

MU.3: erste Fünfergruppe nach Rang vollständig bearbeiten: m-gabel, m-grundreihe, m-ueberlastung, m-abzug, m-ablenkung. Je Muster mindestens zwei geht und zwei gehtNicht aus mindestens drei Eröffnungen; legale s-Folgen, ähnliche Gegenbeispiele, beste Verteidigung, Werte aus Weißsicht, Tiefe 26 / MultiPV 3. Native Engine mit höchstens vier Fäden unter nice -n 15; fortsetzbare Rechnungen nur unter /tmp/schachcoach-kurse/muster/. Bestehenden Pilot und stabile Kennungen erhalten; Tests und Dokumentation erweitern. Danach die Fünfergruppe übergeben. Vorher Beiblatt, Abschnitt MU und gegebenenfalls die Antwortdatei erneut lesen.
