# Runde 2026-12-30T12:53:54.582Z · x3 (codex): KN.6 Rang 41 vollständig

Genau eine Scheibe abgeschlossen: n-bauernrennen-schach (Rang 41).
d8=Q+ gewinnt das Umwandlungstempo, bevor Schwarz g1=Q spielen kann.
Nach der Umwandlung führen 22 weitere Halbzüge bis Qh4# (insgesamt 23).
Ka2 hält nach g1=Q dagegen nur noch remis, auch nach d8=Q+.
271 Stellungsbelege samt Alternativen und Übungsbaum:
/tmp/schachcoach-kurse/tb/serie/n-bauernrennen-schach.3b0d27fa.json.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen. Rohcache ausdrücklich:
/home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh.
Plan-Datei jetzt 204469 Bytes. KN.6 insgesamt bleibt offen;
TASKS.md und Shared Files unverändert.

## Prüfung

- node --test tests/kurs-plan-n*.mjs: beide Testdateien grün.
- node tests/kurs-plan-n-tb.test.mjs: 98 bestanden, 3 bestehende Skips.
- node tests/kurs-plan-n.test.mjs: 13 bestanden.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- git diff --check: grün.
- node --test tests/*.test.mjs: 176/192 Testdateien grün, 16 fremde
  Testdateien rot; exakter Vergleich mit Rang-40-Log: keine neuen Fehler.
  Keine KN-Fehler. Bekannte Sandbox-/Fremdbefunde im Beiblatt.
  ready:true in commit.json gemäß Vorgabe für bereits bestehende Befunde;
  der Runner muss vor dem Merge das volle Gate außerhalb der Sandbox fahren.
- Logs: /tmp/kn-41-own-tests.log, /tmp/kn-41-own-tb-direct.log,
  /tmp/kn-41-own-plan-direct.log, /tmp/kn-41-gate-tests.log,
  /tmp/kn-41-gate-check.log.

## Nächster Schritt

KN.6 Rang 42 (n-zwei-gegen-einen) als nächste einzelne Scheibe offline erzeugen; danach weiter nach Rang. Rang 30/31, 33/34, 37 und 39 bleiben bis zu ergänzten Lehrplan-/Nebenweg-Belegen zurückgestellt (FENs in /tmp/kn-fehlt-2.txt); Rang 38 hat bereits Engine-Belege. Rohcache /home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh ausdrücklich setzen; fehlende FENs anhängen und sofort nächsten belegten Rang nehmen. Keine Live-Abfragen bei gesperrtem Netz. Paket 5 und Größenentscheidung zu Rang 25 bleiben zurückgestellt.
