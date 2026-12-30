# Runde 2026-12-30T12:22:06.683Z · x3 (codex): KN.6 Rang 32 vollständig

Genau eine Scheibe abgeschlossen: n-dame-spiess (Rang 32).
Lehrfolge Qb2+ Kf5 Qxh8, insgesamt 21 Halbzüge bis Qg1# gegen
zäheste Gegenwehr. Der vorzeitige Bauernvorstoß g7 hält nach Qxg7
nur remis; eine motivbezogene Fehlzugfrage mit Widerlegung ist enthalten.
246 Stellungsbelege samt Alternativen und Übungsbaum liegen extern:
/tmp/schachcoach-kurse/tb/serie/n-dame-spiess.1d3f7984.json.
Zwei vollständige Offline-Läufe bytegleich, 0 Netzabfragen. Rohcache:
/home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh.
Plan-Datei jetzt 202006 Bytes; Größenentscheidung weiter beim Integrator.
KN.6 bleibt insgesamt offen; TASKS.md und Shared Files unverändert.

## Prüfung

- node --test tests/kurs-plan-n*.mjs: beide Testdateien grün, 0 Fehler.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- git diff --check: grün.
- node --test tests/*.test.mjs: abgeschlossen mit 175/191 Testdateien
  grün, 16 rot; beide KN-Testdateien grün. Dieselben 16 fremden roten
  Testdateien wie im vorigen Sandbox-Lauf. Keine fremden Tests untersucht
  oder geändert. Log: /tmp/kn-32-gate-tests.log.
  Der Runner muss das volle Gate vor dem Merge außerhalb der Sandbox
  ausführen; gemäß Regel für bekannte fremde Befunde ready:true gesetzt.
- Eigene Testausgabe: /tmp/kn-32-own-tests.log;
  Check-Ausgabe: /tmp/kn-32-gate-check.log.

## Fehlende Belege

Rang 30: Für die Lehrfolge mit Rf1+ Ke5 Re1+ Kf6 fehlt
4k3/7R/4PK2/8/8/8/8/4r3 b - - 0 1.
Rang 31: Nach Ra6+ Kd5 fehlt
5k2/7R/r7/3KP3/8/8/8/8 b - - 0 1.
Beide FENs in /tmp/kn-fehlt-2.txt angehängt und sofort zum nächsten
belegten Rang gewechselt. KAI unter wiring um Ergänzung gebeten.
Keine Live-Aufrufe, keine Netzumgehung.

## Nächster Schritt

KN.6 Rang 33 n-verbundene-freibauern als nächste einzelne Scheibe offline erzeugen; danach weiter nach Rang. Rang 30 und 31 nur nach neuer Bestätigung der Ergänzung der beiden Lehrplan-FENs in /tmp/kn-fehlt-2.txt erneut versuchen. Rohcache ausdrücklich /home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh verwenden. Bei fehlendem Lehrplan-Beleg FEN an /tmp/kn-fehlt-2.txt anhängen und sofort nächsten belegten Rang nehmen. Keine Live-Abfrage bei weiter gesperrtem Netz. Paket 5 und Größenentscheidung zu Rang 25 bleiben zurückgestellt.
