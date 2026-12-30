# Runde 2026-12-30T12:35:29.541Z · x3 (codex): KN.6 Rang 36 vollständig

Genau eine Scheibe abgeschlossen: n-matt-statt-patt (Rang 36).
Qd8# setzt sofort matt; Qd6 ist dagegen sofort Patt. Die Fehlzugfrage
endet deshalb ohne weitere Widerlegungszüge. 28 Stellungsbelege samt
Alternativen und Übungsbaum liegen extern unter
/tmp/schachcoach-kurse/tb/serie/n-matt-statt-patt.fdfb6984.json.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen. Rohcache ausdrücklich:
/home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh.
Plan-Datei jetzt 202588 Bytes. KN.6 insgesamt bleibt offen;
TASKS.md und Shared Files unverändert.

## Prüfung

- node --test tests/kurs-plan-n*.mjs: beide Testdateien grün.
- node tests/kurs-plan-n-tb.test.mjs: 92 bestanden, 3 bestehende Skips.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- git diff --check: grün.
- node --test tests/*.test.mjs: 175/191 Testdateien grün, 16 fremde
  Testdateien rot, keine KN-Fehler. Keine fremden Fehler untersucht oder
  fremden Dateien geändert. Runner muss das volle Gate vor dem Merge
  außerhalb der Sandbox ausführen. ready:true in commit.json gemäß
  Vorgabe für bereits bekannte fremde Befunde.
- Logs: /tmp/kn-36-own-tests.log, /tmp/kn-36-own-tb-direct.log,
  /tmp/kn-36-gate-tests.log, /tmp/kn-36-gate-check.log.

## Fehlende Belege

Rang 33 und 34 haben auf den unmittelbar belegten Umwandlungswegen
keine motivbezogene Fehlzugfrage. Keine themenfremde Frage nach der
Umwandlung ergänzt. Nebenwege brauchen weitere Rohbelege:
- Rang 33 nach Kb1 Kg6: 8/8/3PP1k1/8/8/8/8/1K6 w - - 0 1.
- Rang 34 nach Ka2 Kc5: 8/8/8/1Pk2P2/8/8/K7/8 w - - 0 1.
Beide FENs nach /tmp/kn-fehlt-2.txt geschrieben und sofort nächsten
belegten Rang 36 bearbeitet (35 ist bereits fertig). Rang 30 und 31
bleiben ebenfalls zurückgestellt. Keine Live-Aufrufe.

## Nächster Schritt

KN.6 Rang 37 als nächste einzelne Scheibe offline erzeugen; danach weiter nach Rang. Rang 30/31 und 33/34 nur nach bestätigter Ergänzung der Lehrplan-/Nebenweg-FENs in /tmp/kn-fehlt-2.txt erneut versuchen. Rohcache /home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh ausdrücklich setzen. Bei fehlenden Belegen FEN anhängen und sofort nächsten belegten Rang nehmen. Keine Live-Abfragen bei gesperrtem Netz. Paket 5 und Größenentscheidung zu Rang 25 bleiben zurückgestellt.
