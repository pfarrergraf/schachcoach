# Buch und Engine: Tiefe und Gewissheit der Linien

Aus `docs/vision-2500/PLAN.md`, Abschnitt 20, Abschnitt BT in `TASKS.md`. Für jeden Halbzug jeder Linie in
`linien.json` und für jeden eigenen Zug im Baum `repertoire.json` steht in `linien-wert.json` fest, mit hoher Tiefe
belegt: die Bewertung vor dem Zug, der beste und der zweitbeste Zug mit Abstand, der Verlust des gespielten Zugs und eine
Einstufung (`bester`, `gleichwertig`, `schwächer`). Das Gate rechnet nichts neu; `tests/linien-wert.test.mjs` liest nur
die Dateien.

## Rechnen

```
STOCKFISH=$HOME/.local/bin/stockfish uv run --no-project --with chess python tools/linien-pruef.py rechnen --motoren 6 --faeden 2
uv run --no-project --with chess python tools/linien-pruef.py stand
uv run --no-project --with chess python tools/linien-pruef.py schreiben
```

- **Fortsetzbar.** Jede fertige Stellung kommt in den Zwischenstand außerhalb des Repos
  (`~/.local/share/schachcoach/linien-pruef.json`, anders per `LINIEN_PRUEF`), gespeichert nach jeweils zehn
  Stellungen. Ein abgebrochener Lauf setzt beim nächsten Aufruf dort fort. Die Sperrdatei `<Zwischenstand>.lock` hält
  die Prozessnummer und verhindert einen zweiten Lauf gleichzeitig.
- **Nur Neues.** Ändern sich die Linien, rechnet `rechnen` nur Stellungen, die noch fehlen, und in schon gerechneten
  Stellungen nur neue Züge (eigene Suche gleicher Tiefe).
- **Fäden.** Höchstens 12 (Motoren × Fäden), Hash 1024 MB je Motor. Mehrere Motoren mit wenigen Fäden rechnen eine
  feste Tiefe schneller als ein Motor mit vielen.
- `schreiben --teil DATEI` schreibt, was schon gerechnet ist, in eine andere Datei. Damit lassen sich Format und Größe
  vor dem Ende des Laufs prüfen.
- Dauer beim ersten Lauf: etwa 5500 Stellungen, gut drei Sekunden je Stellung bei 6 × 2 Fäden, rund fünf Stunden.

## Einstellungen

| Wert | Bedeutung |
|---|---|
| Tiefe 26 | jede Stellung, Stockfish MultiPV 3 |
| Tiefe 30 | zusätzlich, wenn der Abstand zwischen bestem und zweitbestem Zug bei Tiefe 26 unter 15 Hundertstel liegt (`knapp`) |
| Iterationstiefe ab 22 | ab hier wird je Tiefe der beste Zug mitgeschrieben (`fenster`), Grundlage für „stabil vorn“ |
| 10 Hundertstel | Grenze für `gleichwertig` (`gleich`) |
| eigene Suche | Steht der Zug der Linie nicht unter den drei besten der Endtiefe, bekommt er eine eigene Suche gleicher Tiefe (`searchmoves`) |

Die Fassung der Engine (`motor`) und diese Einstellungen (`einst`) stehen im Kopf von `linien-wert.json`. Stockfish mit
mehreren Fäden rechnet nicht ganz gleich, wenn man dieselbe Stellung noch einmal rechnet; bei knappen Abständen kann
ein zweiter Lauf deshalb einen anderen besten Zug nennen. Genau dafür gibt es die Tiefe 30 und die Stabilitätsprüfung.

## Format (`linien-wert.json`)

```
{v:1, motor:"Stockfish …", einst:{tiefe, knappTiefe, knapp, gleich, fenster, multipv, faeden, hash},
 summe:"<16 Hex>",
 linien:{<Linien-ID>:{h:[Eintrag je Halbzug], ez}},
 baum:{schwarz:{<Knoten-ID>:Eintrag}, weiss:{<Knoten-ID>:Eintrag}}}

Eintrag = [t, e, b, z, d, v, k, u]
```

| Feld | Inhalt |
|---|---|
| `t` | Endtiefe dieser Stellung: 26 oder 30 |
| `e` | Bewertung vor dem Zug, Hundertstel aus Sicht von Weiß (wie `e` in `linien.json`); Matt in n Zügen = ±(10000 − n) |
| `b` | bester Zug bei der Endtiefe (SAN) |
| `z` | zweitbester Zug (SAN), `null` bei nur einem legalen Zug |
| `d` | Abstand bester – zweitbester in Hundertsteln aus Sicht des Ziehenden, `null` bei nur einem legalen Zug |
| `v` | Verlust des Zugs der Linie gegen den besten, Hundertstel aus Sicht des Ziehenden, mindestens 0 |
| `k` | Einstufung: `b` bester, `g` gleichwertig, `s` schwächer |
| `u` | 1, wenn der beste Zug `b` in jeder Iterationstiefe ab 22 bis zur Endtiefe vorn lag (in allen gerechneten Suchen), sonst 0 |
| `ez` | Bewertung der Endstellung der Linie (Weiß-Sicht), Matt ±10000, Patt 0 |

- `linien.<id>.h[i]` gehört zum Halbzug `i` von `linien.json` (`z.split(' ')[i]`, Stellung vor dem Zug). `h` hat genau
  so viele Einträge wie die Linie Halbzüge. Varianten wiederholen die Einträge ihres gemeinsamen Vorlaufs, damit jede
  Linie für sich lesbar ist.
- `baum.<farbe>.<Knoten-ID>` gehört zum eigenen Zug `e.m` dieses Knotens in `repertoire.json`.
- `summe`: sha256 über alle Linien in Dateireihenfolge, je Linie `"<id> <z>\n"`, die ersten 16 Hex-Zeichen. Passt sie
  nicht zu `linien.json`, sind die Werte veraltet (`rechnen`, dann `schreiben`).

## Einstufung

Die Einstufung folgt allein aus den Zahlen im Eintrag:

1. `bester` (`b`): Der Zug der Linie ist `b`, und `u` ist 1, der Zug lag also stabil vorn über die gerechneten Tiefen.
   Bei nur einem legalen Zug immer `bester`.
2. `gleichwertig` (`g`): sonst, wenn `v` höchstens 10 ist. Der beste Zug `b` steht dabei.
3. `schwächer` (`s`): sonst, also mit `v` über 10.

Folge: Ein Zug, der bei der Endtiefe vorn liegt, aber nicht in jeder Tiefe ab 22, heißt `gleichwertig`, nicht `bester`.

## Anzeige (Spur ru, RU.9)

Was die Anzeige braucht, steht so in der Datei:

- **Buchende.** `th` in `linien.json` ist die Zahl der Halbzüge vor dem ersten Stockfish-Zug. Die Bewertung dort ist
  `h[th][1]` (Weiß-Sicht), am Linienende (`th` gleich Länge) `ez`. In Bauern: Wert / 100. Tiefe: `h[th][0]`.
- **Herkunft je Zug:** `q[i]` in `linien.json` (V Vorspann, L Lektion, P Systemzug, G Großmeister, H Spieler 1200–1499,
  S Stockfish). Bei S: Tiefe `h[i][0]`, zweitbester `h[i][3]` mit Abstand `h[i][4]`, oder „gleichwertig“ (`k` = `g`).
  Bei Buch- und Systemzügen, die nicht der beste sind (`k` ≠ `b`): Abstand `v` zum besten `b`.
- **Nachprüfbar:** `motor` und `einst` aus dem Kopf.
- **In Worten** (so im Bericht): Betrag unter 25 ausgeglichen, bis 80 etwas besser, bis 200 deutlich besser, darüber
  klar besser für die Seite mit dem Vorteil.

## Bericht (BT.2)

<!-- bericht -->
Noch nicht erzeugt: Der erste Lauf von `tools/linien-pruef.py rechnen` ist noch nicht fertig.
<!-- /bericht -->
