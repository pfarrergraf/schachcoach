# Runde 2026-12-30 · x2 (codex): KN.6 Rang 50

Eine Scheibe: `n-dame-springerbauer` vollständig offline aufbereitet.
Rang 49 benötigt einen weiteren Beleg nach `Rd6+ Kc3`; FEN in
`/tmp/kn-fehlt-2.txt`, danach ohne Warten Rang 50 bearbeitet.

Vorführfolge `Ke4 Ka1 Qe5 Ka2 Qd5+ Ka3 Qb5 b1=Q+ Qxb1`,
danach bis `Qb4#`. Zwei motivbezogene Königszüge halten nur remis:
`Kd4` sofort und `Kd3` nach `Ke4 Ka1`. Alle gewinnenden Alternativen
und beste Gegenwehr sind enthalten. 123 Stellungsbelege liegen unter
`/tmp/schachcoach-kurse/tb/serie/n-dame-springerbauer.e3738f4a.json`.
Integrator: Datei in die gemeinsame externe Ablage übernehmen.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen.

## Prüfung

- `node --test tests/kurs-plan-n*.test.mjs`: beide Dateien grün.
- `node tests/kurs-plan-n-tb.test.mjs`: 116 bestanden, 0 Fehler,
  6 bereits fehlende externe Ablagen übersprungen; Rang 50 tief geprüft.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- `node --test tests/*.test.mjs`: gestartet, fremde Datei
  `tests/be-messung.test.mjs` rot; danach ohne weiteren Fortschritt
  beendet (Exit 130), kein vollständiges Suite-Ergebnis.
  Gemäß Antwort kn-gate keine Untersuchung fremder Tests;
  Runner muss das volle Gate außerhalb der Sandbox bestätigen.
- Logs: `/tmp/kn-50-own.log`, `/tmp/kn-50-direct.log`,
  `/tmp/kn-50-check.log`, `/tmp/kn-50-gate.log`.

Keine Shared Files geändert. KN.6 bleibt offen, da die Serie noch läuft.
Bereitmeldung über commit.json; der Runner trägt die tatsächliche SHA ein.
Keine neuen Abhängigkeiten.

## Nächster Schritt

KN.6 Rang 49 n-turm-frontal nach Nachlieferung erneut offline versuchen;
fehlt der Beleg weiterhin, sofort Rang 51 bearbeiten. Rang 50 ist fertig.
Turmtausch-Patch weiterhin erst gemeinsam mit dem KE-Umbau übernehmen.
Zurückgestellte Ränge und Details stehen im Beiblatt.
