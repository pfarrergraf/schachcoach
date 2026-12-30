# Spur MU – Musterkatalog

## Ergebnis dieser Runde

Eine Scheibe: m-zugzwang (mu-vorrang2/3) vollständig geliefert.

- Drei geht: zugzwang-slawisch (e-slawisch), zugzwang-spanisch (e-spanisch), zugzwang-caro-kann (e-caro-kann).
- Zwei gehtNicht mit gleichem Inventar und genau einer geänderten Zugentscheidung: zugzwang-slawisch-wartezug (vollstaendig; besser Kf6), zugzwang-caro-kann-reserve (tempo; besser b4). Beim Caro-Paar ist der letzte Zug der Zuleitung a5/a6 der einzige Unterschied.
- 13 gezielte Tablebase-Abfragen: positive Stellung gewinnt vor dem Schlüsselzug, danach verliert der Verteidiger bei jedem legalen Zug; mit gedachtem Aussetzen hält er remis. Beide Gegenbeispiele vergeben Gewinn zu Remis; der bessere Zug gewinnt.
- Quelle, Abrufdatum, Hash, vollständige Zugprojektion und Originalantworten dauerhaft in rechnung.tablebase. Nullzugbelege bei den drei positiven Stellungen. Offlineprüfung ohne Netzwerk; spätere --rechnen3-Läufe übernehmen vorhandene Belege aus muster.json.
- Stockfish Tiefe 26, MultiPV 3, vier Fäden, nice 15 zusätzlich erhalten. Lehrfolge aus zwei Halbzügen nach Tablebase-Verteidigung; bei Verlust maximal verzögernd. Rechnung und Zugfolge dürfen deshalb von der Stockfish-PV abweichen.
- Keine Shared Files geändert. Kein TASKS-Häkchen: MU.3–MU.5 bleiben insgesamt offen. Neuer Partiebezug für Verteidigung/Zugzwang bleibt mangels Zweiquellen-Beleg offen.

## Gate

- node --test tests/kurs-plan-m*.mjs: drei von drei Dateien grün, einschließlich neuer Offline-, Nullzug-, Reservetempo- und Beschädigungsprüfungen (Endstand).
- node tools/kurs-muster.mjs --check: grün, 32 Muster aktuell.
- node tools/check.mjs: grün, 144 Lektionen, drei vorhandene Hinweise.
- Vorgeschriebenes node --test tests/*.test.mjs vollständig ausgeführt: 174/186 Testdateien grün, zwölf fremde Dateifehler. MU-Dateien 76–78 darin alle grün. Betroffen: be-messung, kurs-film-bild, kurs-film-kern, kurs-film, kurs-seite-browser, kurse-london, kurse-nachtrag, kurse-pilot-muster, kurse-serie-m, profil, syntax, varianten. Die kursbezogene Stichprobe kurse-pilot-muster besteht sieben Sachtests; allein der CLI-Unterprozess scheitert an spawnSync /usr/bin/node EPERM. Bekannte fremde Sandbox-Probleme gemäß Antwortdatei nicht weiter untersucht. Runner fährt das volle Gate vor dem Merge außerhalb dieser Sandbox.
- git diff --check: grün. ready:true im Commitauftrag gemäß Sandbox-Ausnahme; SHA trägt ausschließlich der Runner ein.

Logs und fortsetzbare Rechenablage: /tmp/mu-zugzwang/ (gate-tests.log, gate-check.log, eigene-final.log, pilot-direkt.log, t26/). Neue Tablebase-Rohantworten: /tmp/schachcoach-kurse/tb/roh; alle verwendeten Antworten stehen zusätzlich im Katalog.

## Nächster Schritt

Nach Übernahme dieser Scheibe mu-gabel1: ein viertes echtes Gabel-geht nur anhängen, keine vorhandenen Kennungen oder Stellungen umbauen (KA schreibt bereits darauf). Danach MU.3 m-bauernhebel nach Rang; anschließend mu-patt1 (Patt und Unterverwandlung ergänzen; Häufigkeit des griechischen Geschenks prüfen). Eine Scheibe je Runde. MU.4 und MU.5 bleiben offen.
