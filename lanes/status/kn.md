# Runde 2026-12-30 · c1 (claude): KN.6 Rang 56

Eine Scheibe: `n-turm-bauer-mit-schach` vollständig bis Matt belegt.

Startstellung `8/2p4k/8/8/8/8/8/K1R5 w`: Laut Tablebase gewinnt **jeder**
Startzug (Matt in 25 über `Rg1`). Lehrzug ist trotzdem `Rxc7+`: Der
schwarze König steht auf der siebten Reihe, der Bauer fällt mit Schach,
Schwarz gewinnt kein Tempo (Matt in 30). Danach Turmmatt, Folge 31
Halbzüge bis `Rd1#`, `ende: matt`, kein `bisMatt` (keine Umwandlung).

Weil am Start kein Zug nur remis hält, kommen die Fehlzüge aus dem
Turmmatt: `Kb3` bzw. `Ka2` (Stellung Turm d2, schwarzer König c1) lassen
den Turm ungedeckt, `Kxd2` und Remis. Kein kuratierter SERIENFEHLER;
die automatische Auswahl (Königszüge, die das Ergebnis kosten) greift.

283 Belege unter
`~/.local/share/schachcoach/kurse/tb/serie/n-turm-bauer-mit-schach.780a4d4a.json`.
257 neue Tablebase-Abfragen unter `flock netz.lock` (Freigabe kn-tb9),
danach Offline-Lauf mit 0 Abfragen, `endspiele.json` und Ablage
bytegleich (sha256). Plan-Datei 223023 Bytes; Größenentscheidung
bleibt beim Integrator.

## Prüfung

- `node --test tests/*.test.mjs`: 2082/2082 grün, 0 übersprungen.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- Logs: `/tmp/kn56-gate.log`, `/tmp/kn56-check.log`, `/tmp/kn-serie56*.log`.

Keine Shared Files geändert. KN.6 bleibt offen, die Serie läuft bis 60.

## Nächster Schritt

KN.6 Rang 57 `n-opposition-bauernopfer` (8/4k3/5p2/4K1P1/5P2/8/8/8 w):
erst mit der Probe Lehrzug und verlockende Fehlzüge bestimmen, dann
SERIENPLAN/SERIENFEHLER, `--serie` unter flock, `--offline` bytegleich,
Test. Rang 49 `n-turm-frontal` (Remis, Schwarz verteidigt) kann online
geholt werden: SERIENGEGNER für die Frontalverteidigung anlegen.
Turmtausch-Patch weiterhin erst gemeinsam mit dem KE-Umbau übernehmen.
Zurückgestellte Ränge und Details stehen im Beiblatt.
