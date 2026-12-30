# Runde 2026-12-30T12:45:20.980007+00:00 · x3 (codex): KN.6 Rang 40 vollständig

Genau eine Scheibe abgeschlossen: n-dame-schlaegt-turm (Rang 40).
Qxd8+ gewinnt den letzten schwarzen Turm; die vollständige Folge endet
nach 19 Halbzügen mit Qf1#. Kb1 verliert dagegen nach Rxd1+ die Dame
(Tablebase loss). 270 Stellungsbelege samt Alternativen und Übungsbaum:
/tmp/schachcoach-kurse/tb/serie/n-dame-schlaegt-turm.37b72534.json.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen. Rohcache ausdrücklich:
/home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh.
Plan-Datei jetzt 203460 Bytes. KN.6 insgesamt bleibt offen;
TASKS.md und Shared Files unverändert.

## Prüfung

- node --test tests/kurs-plan-n*.mjs: beide Testdateien grün.
- node tests/kurs-plan-n-tb.test.mjs: 95 bestanden, 3 bestehende Skips.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- git diff --check: grün.
- node --test tests/*.test.mjs: 175/191 Testdateien grün, 16 fremde
  Testdateien rot; exakter Vergleich mit Rang-36-Log: keine neuen Fehler.
  Keine KN-Fehler. Bekannte Sandbox-/Fremdbefunde im Beiblatt.
  ready:true in commit.json gemäß Vorgabe für bereits bestehende Befunde;
  der Runner muss vor dem Merge das volle Gate außerhalb der Sandbox fahren.
- Logs: /tmp/kn-40-own-tests.log, /tmp/kn-40-own-tb-direct.log,
  /tmp/kn-40-gate-tests.log, /tmp/kn-40-gate-check.log.

## Fehlende Belege

Rang 37: Rxa4 sofort ist vollständig bis Matt belegt, aber die gefundenen
Fehlzüge betreffen nur allgemeines Turmmatt. Keine themenfremde Frage
übernommen. Für den Nebenweg mit laufendem Freibauern fehlen:
- nach Rb1 a3: 8/7k/8/8/8/p7/6K1/1R6 w - - 0 1
- nach Rb1 a3 Rb2: 8/7k/8/8/8/p7/1R4K1/8 b - - 0 1
- nach Rb1 a3 Rb2 a2: 8/7k/8/8/8/8/pR4K1/8 w - - 0 1
Rang 39 nach Ra5+ Kd6:
8/8/3k4/R7/8/8/8/1R2K3 w - - 0 1.
Alle vier FENs in /tmp/kn-fehlt-2.txt angehängt. Sofort mit belegtem
Rang 40 weitergearbeitet. Rang 38 hat bereits Engine-Belege.
Rang 30/31 und 33/34 bleiben ebenfalls zurückgestellt. Keine Live-Aufrufe.

## Nächster Schritt

KN.6 Rang 41 als nächste einzelne Scheibe offline erzeugen; danach weiter nach Rang. Rang 37 und 39 brauchen zusätzliche Lehrplan-/Nebenweg-Belege in /tmp/kn-fehlt-2.txt; Rang 38 (n-durchbruch) hat bereits Engine-Belege, keinen Tablebase-Lauf erzwingen. Rang 30/31 und 33/34 bleiben bis zur Ergänzung zurückgestellt. Rohcache /home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh ausdrücklich setzen; fehlende FENs anhängen und sofort nächsten belegten Rang nehmen. Keine Live-Abfragen bei gesperrtem Netz. Paket 5 und Größenentscheidung zu Rang 25 bleiben zurückgestellt.
