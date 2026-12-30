# Runde 2026-12-30 · x2 (codex): KN.6 Rang 47

Eine Scheibe: `n-dame-bauer` vollständig aus dem vorhandenen Rohcache
aufbereitet. Lehrfolge `Qe4+ Kf1 Qd3+ Ke1 Qe3+ Kd1 Kd4`, insgesamt
15 Halbzüge bis `Qf2#`. Drei verfrühte Königszüge (Kc4, Kd4, Ke4)
erlauben die Umwandlung und halten nur noch remis. Alle Fehlervorläufe
sowie beste Gegenwehr und erhaltende Alternativen sind belegt.

139 Belege liegen unter
`/tmp/schachcoach-kurse/tb/serie/n-dame-bauer.b2a0c3cb.json`.
Integrator: Datei in die gemeinsame Ablage unter
`~/.local/share/schachcoach/kurse/tb/serie/` übernehmen; diese ist aus
der Sandbox nicht beschreibbar. Zwei Offline-Läufe sind bytegleich,
0 Netzabfragen. Der Turmtausch-Eintrag blieb unverändert. Keine Shared
Files geändert. KN.6 bleibt offen, da die Serie noch nicht vollständig ist.

## Prüfung

- `node --test tests/kurs-plan-n*.test.mjs`: beide Dateien grün.
- `node tests/kurs-plan-n-tb.test.mjs`: 110 bestanden, 0 Fehler,
  6 bereits fehlende externe Ablagen übersprungen; Rang 47 tief geprüft.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- `git diff --check`: grün.
- `node --test tests/*.test.mjs`: gestartet, fremde Datei
  `tests/be-messung.test.mjs` rot; nach rund drei Minuten ohne weiteren
  Fortschritt beendet, kein vollständiges Suite-Ergebnis. Gemäß Antwort
  kn-gate vom 30.12. 00:07 keine Untersuchung fremder Tests; Runner führt
  das volle Gate außerhalb der Sandbox aus. Eigene Tests und check grün.
- Logs: `/tmp/kn-47-own.log`, `/tmp/kn-47-direct.log`,
  `/tmp/kn-47-check.log`, `/tmp/kn-47-gate.log`.

Keine neuen Abhängigkeiten. Bereitmeldung erfolgt über commit.json;
der Runner trägt die tatsächliche Commit-SHA ins Beiblatt ein.

## Nächster Schritt

KN.6 Rang 48 n-laeufer-diagonale offline vorbereiten, danach Rang 49.
Turmtausch-Patch weiterhin erst gemeinsam mit dem KE-Umbau übernehmen.
Zurückgestellte Ränge und Details stehen im Beiblatt.
