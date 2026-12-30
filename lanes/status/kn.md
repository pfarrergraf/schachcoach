# Runde 2026-12-30 · c3 (claude): KN.6 Rang 55

Eine Scheibe: `n-turm-verbundene-bauern` vollständig bis Matt belegt.

Startstellung `8/8/8/5k2/8/3pp3/8/K6R w`: Laut Tablebase gewinnen nur
`Kb2` (Matt in 38) und `Kb1`; `Ka2` und **jeder** Turmzug verlieren,
weil zwei verbundene Bauern auf der dritten Reihe den Turm allein
überrennen. Lehrgedanke: erst der König, und zwar über b2 zum Bauern hin, dann der Turm. Folge
`Kb2 Ke4 Kc3 d2 Ra1 d1=Q`, endet mit der schwarzen Umwandlung (wie
Rang 50); `bisMatt` beginnt mit `Rxd1` und läuft 33 Halbzüge bis `Rh3#`.
Verlockender Fehler `Rh3` (den e-Bauern angreifen) verliert nach `d2`:
Weder König noch Turm erreichen d1.

244 Belege unter
`~/.local/share/schachcoach/kurse/tb/serie/n-turm-verbundene-bauern.56fa7238.json`.
4 neue Tablebase-Abfragen unter `flock netz.lock` (Freigabe kn-tb9),
danach Offline-Lauf mit 0 Abfragen, `endspiele.json` und Ablage
bytegleich (sha256). Plan-Datei 221503 Bytes; Größenentscheidung
bleibt beim Integrator.

## Prüfung

- `node --test tests/*.test.mjs`: 2078/2078 grün, 0 übersprungen.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- Logs: `/tmp/kn-gate.log`, `/tmp/kn-check.log`, `/tmp/kn-serie55*.log`.

Keine Shared Files geändert. KN.6 bleibt offen, die Serie läuft bis 60.

## Nächster Schritt

KN.6 Rang 56 `n-turm-bauer-mit-schach` (8/2p4k/8/8/8/8/8/K1R5 w):
Netzabfragen für Rang 27 bis 60 sind erlaubt (flock, Tool pausiert
selbst). Rang 49 `n-turm-frontal` (Remis, Schwarz verteidigt) kann
ebenfalls online geholt werden: SERIENGEGNER für die Frontalverteidigung
anlegen. Turmtausch-Patch weiterhin erst gemeinsam mit dem KE-Umbau
übernehmen. Zurückgestellte Ränge und Details stehen im Beiblatt.
