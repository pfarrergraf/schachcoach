# Runde 2026-12-30T13:03:08.614Z · x3 (codex): KN.6 Rang 42 vollständig

Genau eine Scheibe abgeschlossen: n-zwei-gegen-einen (Rang 42).
Lehrweg Kf2 Ke5 Ke3 Kd5 f4: König aktivieren, g-Bauer als Reservetempo.
35 Halbzüge bis g8=Q, danach weitere 18 bis Qd1#.
Drei belegte Fehlzüge f4/f4+/g4 halten nur remis.
323 Stellungsbelege samt Alternativen und Übungsbaum:
/tmp/schachcoach-kurse/tb/serie/n-zwei-gegen-einen.a2164431.json.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen. Rohcache ausdrücklich:
/home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh.
Plan-Datei jetzt 206970 Bytes; Größenentscheidung beim Integrator.
KN.6 insgesamt bleibt offen; TASKS.md und Shared Files unverändert.

## Prüfung

- node --test tests/kurs-plan-n*.mjs: beide Testdateien grün.
- node tests/kurs-plan-n-tb.test.mjs: 101 bestanden, 3 bestehende Skips.
- node tests/kurs-plan-n.test.mjs: 13 bestanden.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- git diff --check: grün.
- node --test tests/*.test.mjs: 176/192 Testdateien grün, 16 fremde rote
  Testdateien. Exakter Vergleich mit Rang-41-Log: keine neuen Fehler.
  Keine KN-Fehler. Bekannte Sandbox-/Fremdbefunde im Beiblatt.
  ready:true in commit.json gemäß Vorgabe für bereits bestehende Befunde;
  der Runner muss vor dem Merge das volle Gate außerhalb der Sandbox fahren.
- Logs: /tmp/kn-42-own-tests.log, /tmp/kn-42-own-direct.log,
  /tmp/kn-42-plan-direct.log, /tmp/kn-42-gate-tests.log,
  /tmp/kn-42-gate-check.log.

## Nächster Schritt

KN.6 Rang 43 (n-dame-dauerschach) als nächste einzelne Scheibe offline erzeugen; danach weiter nach Rang. Rang 30/31, 33/34, 37 und 39 bleiben bis zu ergänzten Lehrplan-/Nebenweg-Belegen zurückgestellt (FENs in /tmp/kn-fehlt-2.txt); Rang 38 hat bereits Engine-Belege. Rohcache /home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh ausdrücklich setzen; fehlende FENs anhängen und sofort nächsten belegten Rang nehmen. Keine Live-Abfragen bei gesperrtem Netz. Paket 5 und Größenentscheidung zu Rang 25 bleiben zurückgestellt.
