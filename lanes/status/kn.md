# Runde 2026-12-30 · c1 (claude): KN.6 Rang 58

Eine Scheibe: `n-passiv-laeuferbauer` vollständig bis Matt belegt.

Startstellung `r5k1/1R6/6K1/5P2/8/8/8/8 w` (Matt in 29): Fast jeder Zug
gewinnt; remis halten Rf7, Rh7, Kg5, Kh5, Kf6, Kh6, verlieren Ra7 und
Rb8+. Lehrzug `f6` (Matt in 28, wie der vorhandene Kurs „Schieb den
Bauern nach f6“): Danach verliert jeder schwarze Zug (Tablebase, alle 16
Antworten). Folge 15 Halbzüge `f6 Rd8 Ra7 Rc8 Rd7 Kf8 Rh7 Ke8 Rh8+ Kd7
Rxc8 Kxc8 f7 Kb7 f8=Q`, danach `bisMatt` 14 Halbzüge bis `Qb8#`.

Zwei kuratierte Fehlzüge (SERIENFEHLER): `Kf6` sofort verstellt dem
Bauern das Feld f6 (Ra1, Remis); `f7+` nach `f6 Rd8` zu früh, `Kf8` und
der König steht vor dem Bauern (Remis).

286 Belege unter
`~/.local/share/schachcoach/kurse/tb/serie/n-passiv-laeuferbauer.1882f363.json`.
4 neue Tablebase-Abfragen unter `flock netz.lock` (Freigabe kn-tb9),
danach Offline-Lauf mit 0 Abfragen, `endspiele.json` und Ablage
bytegleich (sha256). Plan-Datei 226418 Bytes.

## Prüfung

- `node --test tests/*.test.mjs`: 2088/2088 grün, 0 übersprungen.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- Logs: `/tmp/kn-gate.log`, `/tmp/kn-check.log`, `/tmp/kn-serie58*.log`.

Keine Shared Files geändert. KN.6 bleibt offen, die Serie läuft bis 60.

## Nächster Schritt

KN.6 Rang 59 `n-turm-randbauer-g7` (Remis, braucht SERIENGEGNER: Lehrbuch-
versuche des Angreifers) mit `/tmp/kn-probe/probe.mjs` und Trockenlauf
`KID=<kennung> node /tmp/kn-probe/dry.mjs <plan…>` prüfen, dann
SERIENPLAN/SERIENGEGNER/SERIENFEHLER, Name in SERIE, `--serie` unter flock,
`--offline` bytegleich, Test. Danach Rang 60 `n-randbauer-abschneiden`.
Rang 49 `n-turm-frontal` kann online geholt werden. Turmtausch-Patch
weiterhin erst gemeinsam mit dem KE-Umbau übernehmen. Zurückgestellte Ränge
und Details stehen im Beiblatt.
