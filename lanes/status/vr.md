# Spur VR – Vorrat: tief vorausgerechneter Baum und fertige Folgen

## Stand

- **VR.1 erledigt**: Format `vorrat/<system>.json` (Kopf von `vorrat.js`, `docs/vorrat.md`), reines Modul `vorrat.js`
  (nur `chess.js`): `lade`, `stellung`, `einordnen` (gibt `null`, wenn der Zug nicht im Vorrat steht; dann rechnet der
  Browser), `ziehe` (Gegnerzug nach Zahl der Partien, Zufall wird übergeben), `bester`, `weiter`, `weg`, `name`.
  Werkzeug `tools/vorrat.mjs schaetzen <system|alle> [--zeit N] [--tief M]` zählt den Baum ohne Engine und misst Zeit.
  Tests: `tests/vorrat.test.mjs` (handgebautes Paket, ohne Engine), `tests/vorrat-werkzeug.test.mjs` (Zählung, ohne Engine).

## Umfang vor dem Rechnen (gemessen 29.12.2026)

| System | Stellungen mit Statistik | bis Zug 14 | gzip (Ersatzpaket) |
|---|---|---|---|
| Londoner System samt Englund-Gambit | 1 546 (997 eigene, 549 Gegner) | ≈ 14 600 | ≈ 580 kB |
| Caro-Kann | 987 | ≈ 8 550 | ≈ 340 kB |
| Slawisch | 214 | ≈ 1 360 | ≈ 60 kB |
| Italienisch | 772 | ≈ 6 530 | ≈ 260 kB |

- Rechenzeit (16 Stichproben aus dem London-Baum, 4 Prozesse zu 4 Fäden, `nice -n 15`): Tiefe 24 mit MultiPV 3 im
  Mittel 15,3 s je Stellung, Tiefe 30 im Mittel 38,5 s (4 Stichproben).
- An 73 % der eigenen Stellungen liegen die beiden besten Züge unter 15 Hundertsteln auseinander; dort Tiefe 30 (Vorgabe).
  Das treibt die Zeit: London ≈ 25 Stunden, alle vier ≈ 53 Stunden bei 16 Fäden. Linien ab ±300 enden früher.
- Größe: London liegt knapp unter 600 kB; echte Folgen packen besser als die zufälligen im Ersatzpaket. Wird es größer,
  kürze ich zuerst seltene Gegnerzüge (VR.3).

## Annahmen (statt Rückfragen)

1. Bewertung aus Sicht der eigenen Seite wie `repertoire.json`; Abstand aus Sicht des Ziehenden.
2. Schwellen aus vorhandenen Modulen: gleich gut unter 15 (Vorgabe VR.2), spielbar unter 50 (`warum.js`),
   Fehler ab 150 (`repertoire.json`), dazwischen „ungenau“.
3. `human.json` reicht bis Halbzug 16 (Stellungen ab 100 Partien). Danach keine Anteile: nur beste Verteidigung und
   Fallenzüge, eigene Seite bester Zug. Anteile stehen nie ohne Beleg.
4. „Entschieden“ heißt ab ±300 Hundertstel; dort endet die Linie.
5. Eine Falle aus `traps.json` gehört zum System, wenn ihre ersten eigenen Züge dem Repertoire folgen (London: 1.d4 und
   2.Lf4). London hat damit zwei Fallen aus `traps.json`; die Englund-Fallen stehen in `lessons/basis.js` und
   `lessons/ergaenzung.js` und kommen mit VR.2 dazu.
6. `f` (Folge) fehlt bei Zügen, nach denen der Baum weitergeht; `weg()` liest sie aus dem Baum. Das spart Platz.
7. `sw.js`: Pakete später in einem eigenen Zwischenspeicher beim ersten Abruf (wie die Tonpakete), ohne `C` zu ändern,
   weil `FASSUNG` in `app.js` sonst mitziehen müsste.

## Nächster Schritt

VR.2: `tools/vorrat.mjs rechnen london` bauen (Engine-Pool 4×4 Fäden, `nice -n 15`, Zwischenstand je Stellung in
`$HOME/.cache/schachcoach-vorrat/london.jsonl`, fortsetzbar), Englund-Fallen aus den Lektionen einlesen, Lauf im
Hintergrund starten, währenddessen Paketbau aus dem Zwischenstand und Abdeckungsmessung (Anteil der Partien aus
`human.json` bis Zug 6, 8, 10) schreiben.
