# Runde 2026-12-30 · x2 (codex): KN.6 Rang 53

Eine Scheibe: `n-turm-spiess-randbauer` vollständig offline aufbereitet.
Rang 49 benötigt weiterhin denselben Beleg nach `Rd6+ Kc3`; FEN erneut
in `/tmp/kn-fehlt-2.txt` vermerkt. Danach ohne Warten Rang 53 bearbeitet.

Nur `Rh8` gewinnt. Auf sofortiges `Rxa7` folgt der Spieß `Rh7+`;
nach jedem legalen Königszug fällt der schwarze Turm. Die zäheste
Verteidigung gibt stattdessen Schachs: `Rh8 Ra1+ Kf2 Ra2+ Ke1 Ra1+
Kd2 Ra2+ Kc3 Ra3+ Kb4 Ra1 a8=Q`. Nach `Rxa8 Rxa8` bleibt ein
gewonnenes Turmendspiel. 13 Halbzüge bis zur Umwandlung, weitere 28
bis `Ra1#`. Der plausible Fehlzug `Kf1` zu Beginn hält nach `Ra1+`
nur noch remis.

297 Stellungsbelege samt allen gewinnenden Alternativen und bester
Gegenwehr liegen unter
`/tmp/schachcoach-kurse/tb/serie/n-turm-spiess-randbauer.31717191.json`.
Integrator: Datei in die gemeinsame externe Ablage übernehmen.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen.
Plan-Datei jetzt 219359 Bytes; Größenentscheidung bleibt beim Integrator.

## Prüfung

- `node --test tests/kurs-plan-n*.test.mjs`: beide Dateien grün.
- `node tests/kurs-plan-n-tb.test.mjs`: 122 bestanden, 0 Fehler,
  6 bereits fehlende externe Ablagen übersprungen; Rang 53 tief geprüft.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- `node --test tests/*.test.mjs`: gestartet, nach fremdem Testfehler
  ohne weiteren Fortschritt beendet (Exit 130). Kein grünes Vollergebnis.
  Der Einzellauf der betroffenen, gegenüber main unveränderten Datei
  `tests/be-messung.test.mjs` bestätigt die Sandbox-Ursache:
  uv kann im schreibgeschützten Cache keine temporäre Datei anlegen
  (Read-only file system, os error 30). Keine fremden Dateien geändert.
  Runner muss das volle Gate außerhalb der Sandbox bestätigen.
- `git diff --check`: grün.
- Logs: `/tmp/kn-53-own.log`, `/tmp/kn-53-direct.log`,
  `/tmp/kn-53-check.log`, `/tmp/kn-53-gate.log`, `/tmp/kn-53-sandbox.log`.

Keine Shared Files geändert. KN.6 bleibt offen, da die Serie noch läuft.
Bereitmeldung über commit.json; der Runner trägt die tatsächliche SHA ein.
Keine neuen Abhängigkeiten.

## Nächster Schritt

KN.6 Rang 49 n-turm-frontal nach Nachlieferung erneut offline versuchen;
fehlt der Beleg weiterhin, sofort Rang 54 n-turm-umwandlung-schach
bearbeiten. Rang 51 bis 53 sind vollständig.
Rang 53 externe Ablage durch Integrator übernehmen lassen.
Turmtausch-Patch weiterhin erst gemeinsam mit dem KE-Umbau übernehmen.
Zurückgestellte Ränge und Details stehen im Beiblatt.
