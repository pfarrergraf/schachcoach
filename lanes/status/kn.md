# KN – zweites Auswahlpaket (29.12.2026)

## Ergebnis

KN.1 auf 60 von 200 Stellungen erweitert, genau 30 neue Einträge:
zehn Bauern-, acht Turm-, sechs Leichtfiguren-, drei Damenendspiele und
drei Umwandlungs-/Rettungsmotive. Alle 25 vorhandenen Zuordnungen und
sämtliche bisherigen Kennungen erhalten; Rang 1–60 anhand Häufigkeit ×
Lernwert neu sortiert. Gewichtung und vollständige Tabelle aktualisiert.
Die Pilotkennungen bleiben n-turmmatt, n-schluesselfelder und n-lucena.
Alle neuen Stellungen haben höchstens sieben Steine. Ziele bleiben
Auswahlvorgaben mit pruefung:offen; keine Tablebase-Urteile behauptet.
Keine Onlineabfragen, GPU-Arbeit oder neuen Abhängigkeiten.
TASKS.md bleibt unverändert: KN.1 ist bei 60/200 noch offen.
Antwortdatei im Haupt-Checkout fehlt weiterhin; templates/lane.json fehlt.
Vorhandenes Beiblatt als Schema fortgeführt.

## Tests

- `node tests/kurs-plan-n.test.mjs`: 6/6 grün. Pflichtfelder und Ränge,
  FEN-Legalität, Dubletten unter Spiegelung/Drehung/Farbtausch,
  Übernahme aller 25 vorhandenen Stellungen, Dokumentation und konkrete
  Rettungsmotive (Springerumwandlung mit Schach, Patt nach Turmopfer,
  Läuferopfer gegen den letzten Bauern).
- `node --test tests/kurs-plan-n.test.mjs`: grün (isolierte Dateiprüfung).
- Vorgeschrieben: `node --test tests/*.test.mjs`: Exit 1, 148/152 Dateien
  grün, darunter KN; etwa 114 Sekunden. Dieselben vier fremden Dateien
  wie in der vorherigen Runde scheitern. Gegen main unverändert.
- Vorgeschrieben: `node tools/check.mjs`: Exit 0, 144 Lektionen,
  drei bekannte Hinweise (damiano, fishing-pole, kg-trap).
- `git diff --check`: grün.

Die fremden Fehler wurden einzeln nachgestellt:

- be-messung.test.mjs: uv kann unter /home/benjamin_graf/.cache/uv keine
  temporäre Datei anlegen (Read-only file system).
- syntax.test.mjs: spawnSync /usr/bin/node EPERM.
- profil.test.mjs: BE.28 erwartet „Schlüsseldatei fehlt“, erhält leeres
  stderr vom Kindprozess. Ursache nicht abschließend belegt.
- varianten.test.mjs: check.mjs-Negativtest erwartet „v falle kostet nur“,
  erhält leeres stdout vom Kindprozess. Ursache nicht abschließend belegt.

Keine fremden Dateien repariert. Gemäß Spurenregel hindern bestehende
Befunde außerhalb der Grenzen die Übergabe nicht. ready:true steht nur
im Commitauftrag; die SHA im Beiblatt trägt ausschließlich der Runner ein.
Logs: /tmp/kn-gate-tests.log, /tmp/kn-gate-check.log,
/tmp/kn-final-focused.log sowie /tmp/kn-{be-messung,syntax,profil,varianten}.log.

## Nächster Schritt

KN.1 um weitere 30–40 eigenständige Stellungen erweitern (Ziel 90–100).
Weitere typische Turmendspiele, Leichtfigurenkonstellationen und Rettungen
aufnehmen, keine Spiegelvarianten. Vorhandene 60 Kennungen und die 25
vorhanden-Zuordnungen erhalten, Nutzenränge und Tabelle aktualisieren.
KN.1 erst mit 200 abhaken. Danach KN.2 reproduzierbare Tablebase-Urteile
und KN.3 zuerst drei vollständig geprüfte Pilotfolgen.
