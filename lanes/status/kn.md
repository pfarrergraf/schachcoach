# Runde 2026-12-30 · x2 (codex): KN.6 Rang 51

Eine Scheibe: `n-dreieck` vollständig offline aufbereitet.
Rang 49 benötigt weiterhin den Beleg nach `Rd6+ Kc3`; FEN erneut
in `/tmp/kn-fehlt-2.txt` vermerkt. Danach ohne Warten Rang 51 bearbeitet.

Vorführfolge `Kd4 Kc6 Kc4 Kd7 Kd5`: dieselbe Brettstellung wie am
Anfang, diesmal mit Schwarz am Zug. Nach bester Gegenwehr `Ke7`
folgt `c6 bxc6+ Kxc6`. 13 Halbzüge bis `b8=Q+`, weitere 14 bis
`Qe1#`. Zwei motivbezogene Fehlzüge: sofort `c6+` hält nach `Kc8`
nur remis; nach `Kd4 Kc6` lässt `Kc3` beide weißen Bauern fallen.
Die Variante über e5 im vorhandenen Endspiel bleibt unverändert;
für deren Nebenstellungen fehlen Offline-Belege. Der gelieferte
Dreiecksweg ist vollständig belegt und zeigt denselben Zugzwang.

241 Stellungsbelege samt allen gewinnenden Alternativen und bester
Gegenwehr liegen unter
`/tmp/schachcoach-kurse/tb/serie/n-dreieck.36e0c4a8.json`.
Integrator: Datei in die gemeinsame externe Ablage übernehmen.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen.
Plan-Datei jetzt 218114 Bytes; Größenentscheidung bleibt beim Integrator.

## Prüfung

- `node --test tests/kurs-plan-n*.test.mjs`: beide Dateien grün.
- `node tests/kurs-plan-n-tb.test.mjs`: 119 bestanden, 0 Fehler,
  6 bereits fehlende externe Ablagen übersprungen; Rang 51 tief geprüft.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- `node --test tests/*.test.mjs`: gestartet, kein vollständiges Ergebnis;
  nach fremdem Testfehler und ohne weiteren Fortschritt beendet (Exit 130).
  Gemäß Antwort kn-gate keine Untersuchung fremder Tests;
  Runner muss das volle Gate außerhalb der Sandbox bestätigen.
- `git diff --check`: grün.
- Logs: `/tmp/kn-51-own.log`, `/tmp/kn-51-direct.log`,
  `/tmp/kn-51-check.log`, `/tmp/kn-51-gate.log`.

Keine Shared Files geändert. KN.6 bleibt offen, da die Serie noch läuft.
Bereitmeldung über commit.json; der Runner trägt die tatsächliche SHA ein.
Keine neuen Abhängigkeiten.

## Nächster Schritt

KN.6 Rang 49 n-turm-frontal nach Nachlieferung erneut offline versuchen;
fehlt der Beleg weiterhin, sofort Rang 53 n-turm-spiess-randbauer
bearbeiten. Rang 51 und 52 sind vollständig.
Turmtausch-Patch weiterhin erst gemeinsam mit dem KE-Umbau übernehmen.
Zurückgestellte Ränge und Details stehen im Beiblatt.
