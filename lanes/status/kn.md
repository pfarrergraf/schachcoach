# Runde 2026-12-30 · x2 (codex): Merge-Gate 19fef3c385 repariert

Eine Scheibe: Die fünf roten Tests des Merge-Gates stammen aus der nur halb
übernommenen Umstellung von n-turm-abtausch-freibauer. Der KN-Plan und die
zugehörige Ablage enthalten die neue b-Bauern-Stellung, während KE-Kurs,
Wertdatei und Paket-B-Tests noch die alte e-Bauern-Stellung verlangen.

Die fünf KN-Dateien sind deshalb auf den kompatiblen main-Stand zurückgestellt.
Die vollständige neue Umsetzung bleibt in handoff/lanes/kn-abtausch.patch
verlustfrei erhalten (einschließlich Werkzeug, Plandaten, Dokumentation und
Regressionstests). git apply --check ist grün. Den Patch ausschließlich zusammen
mit dem KE-Umbau übernehmen. Externe Belege wurden weder gelesen noch geändert;
die vorhandenen Ablagen für beide Fassungen bleiben erhalten. Keine fremden
Kursdateien, Shared Files oder Tests geändert; keine Prüfung abgeschwächt.

## Prüfung

- node --test tests/*.test.mjs: durchgelaufen, 177/194 Testdateien grün;
  17 Fehler ausschließlich in gegenüber main unveränderten fremden Tests.
  Direkte Wiederholung bestätigt listen/spawnSync EPERM, bei be-messung den
  schreibgeschützten UV-Cache. profil/varianten scheitern an leerem stderr der
  gesperrten spawnSync-Aufrufe; minimale Probe bestätigt error=EPERM.
- node tools/check.mjs: grün, 144 Lektionen, drei vorhandene Hinweise.
- Betroffene Regression: node --test mit beiden kurs-plan-n-Testdateien und
  kurse-serie-b: 3/3 Dateien grün. Direkt: Paket B 22/22, KN-Plan 13/13,
  KN-Tablebase 107 bestanden und 6 fehlende externe Ablagen übersprungen.
- git diff --check und git apply --check handoff/lanes/kn-abtausch.patch grün.
- Logs: /tmp/kn-unit-repair.log, /tmp/kn-check-exact-repair.log,
  /tmp/kn-regression-repair.log, /tmp/kn-sandbox-diagnosis.log;
  Einzelbelege /tmp/kn-diag-*.log. Keine neuen Abhängigkeiten.

Bereitmeldung gemäß Sandbox-Ausnahme: commit.json enthält ready:true;
der Runner trägt erst die tatsächlich erzeugte Commit-SHA ins Beiblatt ein.

## Nächster Schritt

KN.6 Rang 47 n-dame-bauer, danach Rang 48 n-laeufer-diagonale wie im Beiblatt.
Turmtausch-Patch erst gemeinsam mit KE-Kurs, Wertdatei und Paket-B-Tests
übernehmen; allein angewandt erzeugt er wieder die fünf Merge-Gate-Fehler.
