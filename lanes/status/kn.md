# Runde 2026-12-30 · x2 (codex): KN.6 Rang 48

Eine Scheibe: `n-laeufer-diagonale` vollständig offline aufbereitet.
Vorführfolge `Ba3 e2 Bb4 e1=Q+ Bxe1`: Der Läufer bewacht aus der
Ferne das Umwandlungsfeld. Nach dem Schlagen bleibt Materialremis.
Fehlzug `Ka2` nach `Ba3 e2` verliert nach `e1=Q`; das verspätete
`Bb4` scheitert an `Qxb4`. Auch das sofortige `Bxe3` hält und ist in
`auch` enthalten; alle haltenden Alternativen und besten Antworten belegt.

16 Belege liegen unter
`/tmp/schachcoach-kurse/tb/serie/n-laeufer-diagonale.a5ad82ee.json`.
Integrator: Datei in die gemeinsame Ablage unter
`~/.local/share/schachcoach/kurse/tb/serie/` übernehmen; diese ist aus
der Sandbox nicht beschreibbar. Zwei Offline-Läufe sind bytegleich,
0 Netzabfragen. Keine Shared Files geändert. KN.6 bleibt offen, da die
Serie noch nicht vollständig ist. Keine neuen Abhängigkeiten.

## Prüfung

- `node --test tests/kurs-plan-n*.test.mjs`: beide Dateien grün.
- `node tests/kurs-plan-n-tb.test.mjs`: 113 bestanden, 0 Fehler,
  6 bereits fehlende externe Ablagen übersprungen; Rang 48 tief geprüft.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- `git diff --check`: grün.
- `node --test tests/*.test.mjs`: gestartet, fremde Datei
  `tests/be-messung.test.mjs` rot; nach mehreren Minuten ohne weiteren
  Fortschritt beendet (Exit 130), kein vollständiges Suite-Ergebnis.
  Gemäß Antwort kn-gate vom 30.12. 00:07 keine Untersuchung fremder
  Tests; Runner führt das volle Gate außerhalb der Sandbox aus.
- Logs: `/tmp/kn-48-own.log`, `/tmp/kn-48-direct.log`,
  `/tmp/kn-48-check.log`, `/tmp/kn-48-gate.log`.

Bereitmeldung über commit.json; der Runner trägt die tatsächliche SHA ein.

## Nächster Schritt

KN.6 Rang 49 n-turm-frontal offline vorbereiten, danach Rang 50.
Turmtausch-Patch weiterhin erst gemeinsam mit dem KE-Umbau übernehmen.
Zurückgestellte Ränge und Details stehen im Beiblatt.
