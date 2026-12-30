# Runde 2026-12-30 · c3 (claude): KN.6 Rang 57

Eine Scheibe: `n-opposition-bauernopfer` vollständig bis Matt belegt.

Startstellung `8/4k3/5p2/4K1P1/5P2/8/8/8 w`: Weiß steht im Schach durch
f6, legal sind nur `gxf6+` und Königszüge. `gxf6+` (Matt in 24) und `Kf5`
(Matt in 32) gewinnen, Kd4/Ke4/Kd5 halten nur remis. Lehrzug `gxf6+`;
nach `Kf7` gewinnt **nur** `Kf5` (Opposition). Folge 15 Halbzüge bis
`f8=Q+`, danach `bisMatt` 10 Halbzüge bis `Qf5#`.

Zwei kuratierte Fehlzüge (SERIENFEHLER), beide geben die Opposition ab:
`f5` nach `gxf6+ Kf7` (Kf8, Remis) und `fxg5` nach `Kf5 fxg5` (nur
`Kxg5` gewinnt; nach `fxg5 Kf7` hat Schwarz die Opposition).

236 Belege unter
`~/.local/share/schachcoach/kurse/tb/serie/n-opposition-bauernopfer.3fbd667d.json`.
4 neue Tablebase-Abfragen unter `flock netz.lock` (Freigabe kn-tb9),
danach Offline-Lauf mit 0 Abfragen, `endspiele.json` und Ablage
bytegleich (sha256). Plan-Datei 224713 Bytes.

## Prüfung

- `node --test tests/*.test.mjs`: 2085/2085 grün, 0 übersprungen.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- Logs: `/tmp/kn-gate57.log`, `/tmp/kn-check57.log`, `/tmp/kn-serie57*.log`.

Keine Shared Files geändert. KN.6 bleibt offen, die Serie läuft bis 60.

## Nächster Schritt

KN.6 Rang 58 `n-passiv-laeuferbauer` (r5k1/1R6/6K1/5P2/8/8/8/8 w, gewinn):
erst mit `/tmp/kn-probe/probe.mjs` (Trockenlauf: `/tmp/kn-probe/dry57.mjs`,
Kennung anpassen) Lehrzug und verlockende Fehlzüge bestimmen, dann
SERIENPLAN/SERIENFEHLER, `--serie` unter flock, `--offline` bytegleich,
Test. Danach Rang 59 `n-turm-randbauer-g7` (Remis, braucht SERIENGEGNER)
und Rang 60 `n-randbauer-abschneiden`. Rang 49 `n-turm-frontal` kann
online geholt werden. Turmtausch-Patch weiterhin erst gemeinsam mit dem
KE-Umbau übernehmen. Zurückgestellte Ränge und Details stehen im Beiblatt.
