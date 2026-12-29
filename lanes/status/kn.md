# Spur KN – drei geprüfte Endspielpiloten

## Ergebnis

Scheibe KN.2/KN.3 für die drei Piloten gemäß Antwort kn-pilot vom 29.12.,
23:36 abgeschlossen. Die Liste bleibt bei 90; 87 übrige Einträge vollständig
unverändert, alle IDs und 25 vorhanden-Zuordnungen erhalten.

| Pilot | Urteil | Folge | Belege | Alternative Lernzüge |
| --- | --- | --- | ---: | ---: |
| n-turmmatt | win, DTZ 27 / DTM 27 | 29 Halbzüge, Matt | 252 | 227 |
| n-schluesselfelder | win, DTZ 13 / DTM 45 | 29 Halbzüge, gewonnene Umwandlung | 77 | 46 |
| n-lucena | win, DTZ 15 / DTM 41 | 19 Halbzüge, gewonnene Umwandlung | 150 | 128 |

Jeder Pilot hat stufe, muster:[], plan, folge, auch, baum, fehler,
stellungen mit Quellen-URL, Abrufzeit und SHA-256 der Rohantwort.
Baum: zäheste Gegenwehr entlang der Vorführung und direkt nach jeder
akzeptierten Alternative; danach Browser-Engine gemäß Kursformat.
Lucena: Td1+/Td4, dann gegen die längste Verteidigung zur Umwandlung;
keine erzwungene Seitenschachserie behauptet (Einzelheiten in der Doku).
Musterkatalog fehlt im Worktree; keine Kennungen erfunden.

## Reproduzierbarkeit

Werkzeug: `node tools/kurs-tb.mjs --pilot`.
479 unterschiedliche belegte Stellungen, davon in dieser Runde 321 neue
HTTP-Abfragen; vorhandene Cache-Antworten wiederverwendet.
Rohcache außerhalb des Repositories:
`/tmp/schachcoach-kurse/kn-tablebase/` (mit --cache änderbar).
Serielle Requests, mindestens 500 ms Abstand, bei 429 mindestens 60 Sekunden
Pause, vier Versuche, fortsetzbar; atomare Ausgabe je abgeschlossenem Pilot.
`node tools/kurs-tb.mjs --pilot --offline`: null Netzabfragen,
Datei gegenüber dem Online-Ergebnis per SHA-256 identisch.
Keine neuen Abhängigkeiten, keine GPU, kein Server, kein Push oder Upload.

## Spur-Gate

- `node --test tests/*.test.mjs`: 154/158 Testdateien grün,
  vier fremde gegen main unveränderte Dateien scheitern wie im vorigen Stand.
  Beide KN-Testdateien grün, separat insgesamt 21 interne Tests grün.
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise
  (damiano, fishing-pole, kg-trap).
- `git diff --check`: grün. Unveränderte 87 Nicht-Piloten separat verglichen.

Fremde Fehler einzeln erneut festgestellt:
be-messung: uv-Cache ist schreibgeschützt; syntax: spawnSync node EPERM.
profil und varianten: erwartete Kindprozess-Fehlerausgabe ist leer;
Ursache dort nicht abschließend belegt. Keine fremden Dateien geändert.
Befunde unter wiring; gemäß Spurregel bereit für das volle Runner-Gate.
Logs außerhalb des Repos: /tmp/kn-final-tests.log, /tmp/kn-final-check.log,
/tmp/kn-own-plan.log, /tmp/kn-own-tb.log, /tmp/kn-offline.log sowie
/tmp/kn-foreign-{be-messung,profil,syntax,varianten}.log.

## Übergabe

Commit-Auftrag: `handoff/lanes/kn.commit.json`, ready:true.
Kein eigener Commit; ready-SHA trägt ausschließlich der Runner ein.
KN.1 bis KN.5 bleiben offen, weil die Gesamtabnahmen noch nicht erfüllt sind.

## Nächster Schritt

Zuerst KN.5: n-durchbruch (aktuell Rang 24, acht Steine) mit Stockfish Tiefe 30,
maximal acht Fäden, 1.b6 mit beiden Schlagantworten untersuchen, Quelle engine.
Danach KN.1 um 30–40 eigenständige Stellungen erweitern; alle bisherigen IDs,
vorhanden-Zuordnungen und drei belegten Pilotdaten erhalten. stufe und neue
Lerngewinngewichtung gemäß KN.5 berücksichtigen. KN.1 erst bei 200 abhaken.
