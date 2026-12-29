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
- **Fäden.** Motoren × Fäden nach der Freigabe des Integrators (Vorgabe 12, ohne Rückfrage bis 16; der erste Lauf ging
  mit dessen Freigabe zuletzt mit 14 × 2 = 28; Obergrenze im Werkzeug `MAXFAEDEN`), Hash 1024 MB je Motor. Mehrere
  Motoren mit wenigen Fäden rechnen eine feste Tiefe schneller als ein Motor mit vielen. Die Zahl steht im Kopf
  (`einst.faeden`).
- `schreiben --teil DATEI` schreibt, was schon gerechnet ist, in eine andere Datei. Damit lassen sich Format und Größe
  vor dem Ende des Laufs prüfen.
- Dauer beim ersten Lauf: 5539 Stellungen, 28.12. abends bis 29.12. 03:49, zuletzt mit 14 × 2 Fäden, 0 Fehler.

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
Stand: Stockfish dev-20261224-eddeb1ef, Tiefe 26 (knapp: 30), MultiPV 3. Erzeugt mit `tools/linien-pruef.py bericht`, nicht von Hand ändern.

### Buchtiefe und Quellen je System

Buchtiefe = Züge vor dem ersten Stockfish-Zug (`th`), als Zugnummer des letzten Buchzugs. Bewertung am Buchende in Bauern aus Sicht von Weiß, Mittel über die Linien.

| System | Seite | Linien | Buchtiefe kürzeste / mittlere / längste | Bewertung am Buchende (Mittel) | V | L | P | G | H | S |
|---|---|---|---|---|---|---|---|---|---|---|
| Londoner System | Weiß | 11 | Zug 4 / 6 / 8 | +0,13 | 11 | 20 | 91 | 42 | 28 | 242 |
| Italienisch | Weiß | 11 | Zug 4 / 7 / 10 | +0,67 | 55 | 16 | 55 | 32 | 18 | 264 |
| Caro-Kann: Vorstoß 3.e5 | Schwarz | 11 | Zug 5 / 6 / 9 | +0,21 | 66 | 10 | 47 | 24 | 19 | 274 |
| Slawisch | Schwarz | 11 | Zug 3 / 7 / 10 | +0,19 | 44 | 22 | 42 | 40 | 16 | 276 |
| Beschleunigter Drachen | Schwarz | 11 | Zug 5 / 7 / 10 | +0,02 | 88 | 23 | 31 | 9 | 26 | 263 |
| Caro-Kann: Abtausch und Panov | Schwarz | 7 | Zug 5 / 7 / 10 | +0,05 | 42 | 15 | 26 | 18 | 17 | 162 |
| Caro-Kann: Klassisch 3.Sc3 | Schwarz | 6 | Zug 5 / 5 / 10 | -0,03 | 48 | 6 | 24 | 6 | 5 | 151 |
| Caro-Kann: Zweispringer 2.Sc3 | Schwarz | 4 | Zug 4 / 6 / 6 | +0,17 | 20 | 0 | 16 | 8 | 5 | 111 |
| Caro-Kann: Fantasy 3.f3 | Schwarz | 1 | Zug 5 / 5 / 5 | +0,57 | 5 | 0 | 4 | 2 | 0 | 29 |
| Gegen Alapin (2.c3) | Schwarz | 6 | Zug 3 / 6 / 10 | -0,19 | 18 | 18 | 9 | 30 | 6 | 159 |
| Gegen den Grand-Prix-Angriff | Schwarz | 6 | Zug 5 / 7 / 7 | -0,35 | 30 | 21 | 10 | 17 | 4 | 143 |
| Gegen das Morra-Gambit | Schwarz | 6 | Zug 4 / 6 / 6 | -0,36 | 30 | 16 | 12 | 12 | 6 | 164 |
| Gegen Rossolimo (3.Lb5) | Schwarz | 6 | Zug 4 / 9 / 10 | +0,17 | 30 | 0 | 25 | 30 | 5 | 150 |
| Königsindisch | Schwarz | 6 | Zug 6 / 7 / 10 | +0,49 | 48 | 8 | 16 | 19 | 6 | 143 |

V Vorspann, L Lektion, P Systemzug, G Großmeisterpartien, H Spieler 1200–1499, S Stockfish (Halbzüge, über alle Linien gezählt).

### Bewertung am Buchende je Linie

| Linie | Name | Buch bis | Bewertung | in Worten | Tiefe |
|---|---|---|---|---|---|
| `london-h` | Hauptlinie (Theorie) | 8.Bg3 | -0,02 | ausgeglichen | 30 |
| `london-v1` | Damenbauernspiel: beschleunigt London-System, Steinitz Gegengambit – ab 1.d4 d5 | 6…e5 | +0,05 | ausgeglichen | 26 |
| `london-v2` | Damenbauernspiel: beschleunigt London-System, Steinitz Gegengambit – ab 3.e3 Db6 | 4.Nc3 | +0,68 | etwas besser für Weiß | 30 |
| `london-v3` | Damenbauernspiel: London-System | 5.Nbd2 | +0,04 | ausgeglichen | 30 |
| `london-v4` | Damenbauernspiel: beschleunigt London-System – ab 2.Lf4 Sc6 | 4…Bxd3 | +0,16 | ausgeglichen | 30 |
| `london-v5` | Damenbauernspiel: beschleunigt London-System – ab 2.Lf4 e6 | 6.c3 | +0,07 | ausgeglichen | 30 |
| `london-v6` | Damenbauernspiel: beschleunigt London-System – ab 2.Lf4 Lf5 | 6.Nbd2 | -0,04 | ausgeglichen | 30 |
| `london-v7` | Damenbauernspiel: beschleunigt London-System – ab 3.e3 Sf6 | 6.Nc3 | +0,32 | etwas besser für Weiß | 26 |
| `london-v8` | London-System | 7.Nbd2 | +0,00 | ausgeglichen | 30 |
| `london-v9` | Damenbauernspiel: beschleunigt London-System – ab 3.e3 c5 | 8.Bd3 | +0,10 | ausgeglichen | 30 |
| `london-v10` | Indische Verteidigung: beschleunigt London-System | 8…Ba6 | +0,05 | ausgeglichen | 30 |
| `ital-h` | Hauptlinie (Theorie) | 10.a4 | +0,02 | ausgeglichen | 30 |
| `ital-v1` | Italienische Partie: Zweispringerspiel, modern Läuferspiel – ab 3.Lc4 h6 | 7.Nbd2 | +0,17 | ausgeglichen | 30 |
| `ital-v2` | Italienische Partie: Paris Verteidigung – ab 3.Lc4 d6 | 6.Nbd2 | +0,23 | ausgeglichen | 30 |
| `ital-v3` | Italienische Partie: Klassische Variante, Giuoco Pianissimo – ab 5.c3 0-0 | 10.Nbd2 | +0,15 | ausgeglichen | 30 |
| `ital-v4` | Italienische Partie: Zweispringerspiel, modern Läuferspiel – ab 4.d3 d5 | 9.c3 | +0,00 | ausgeglichen | 30 |
| `ital-v5` | Italienische Partie: Blackburne-Kostić Gambit | 6.c3 | +1,46 | deutlich besser für Weiß | 26 |
| `ital-v6` | Italienische Partie: Anti-Fried Liver Verteidigung | 5…Nf6 | +2,58 | klar besser für Weiß | 26 |
| `ital-v7` | Italienische Partie: Zweispringerspiel, modern Läuferspiel – ab 4.d3 d6 | 4…d6 | +0,89 | deutlich besser für Weiß | 26 |
| `ital-v8` | Italienische Partie: Zweispringerspiel, modern Läuferspiel – ab 4.d3 Le7 | 8.Nbd2 | +0,05 | ausgeglichen | 30 |
| `ital-v9` | Italienische Partie: Paris Verteidigung – ab 4.c3 Lg4 | 4…Bg4 | +1,36 | deutlich besser für Weiß | 26 |
| `ital-v10` | Italienische Partie: Klassische Variante, Giuoco Pianissimo – ab 6.0-0 Lg4 | 7.h3 | +0,44 | etwas besser für Weiß | 30 |
| `carovor-h` | Hauptlinie (Theorie) | 9.Bb5 | +0,41 | etwas besser für Weiß | 26 |
| `carovor-v1` | Caro-Kann: Vorstoßvariante, Van der Wiel Angriff | 7…h5 | +0,24 | ausgeglichen | 26 |
| `carovor-v2` | Caro-Kann: Vorstoßvariante, Tal Variante | 7…c5 | +0,26 | etwas besser für Weiß | 30 |
| `carovor-v3` | Caro-Kann: Vorstoßvariante – ab 3…Lf5 4.Le3 | 5…Ne7 | +0,20 | ausgeglichen | 30 |
| `carovor-v4` | Caro-Kann: Vorstoßvariante – ab 3…Lf5 4.Ld3 | 7…Ne7 | +0,39 | etwas besser für Weiß | 30 |
| `carovor-v5` | Caro-Kann: Vorstoßvariante, Short Variante – ab 4…e6 5.Ld3 | 6…Qa5+ | +0,26 | etwas besser für Weiß | 30 |
| `carovor-v6` | Caro-Kann: Vorstoßvariante, Short Variante – ab 4…e6 5.Sc3 | 6…Nd7 | +0,31 | etwas besser für Weiß | 26 |
| `carovor-v7` | Caro-Kann: Vorstoßvariante – ab 3…Lf5 4.f4 | 6…Qb6 | +0,00 | ausgeglichen | 30 |
| `carovor-v8` | Caro-Kann: Vorstoßvariante – ab 3…Lf5 4.c3 | 6…Ne7 | +0,08 | ausgeglichen | 30 |
| `carovor-v9` | Caro-Kann: Vorstoßvariante – ab 3…Lf5 4.c4 | 6…Nd7 | +0,19 | ausgeglichen | 30 |
| `carovor-v10` | Caro-Kann: Vorstoßvariante – ab 3…Lf5 4.h3 | 6…Nd7 | +0,00 | ausgeglichen | 30 |
| `slaw-h` | Hauptlinie (Theorie) | 8.Nxc4 | +0,29 | etwas besser für Weiß | 30 |
| `slaw-v1` | Slawisch: Abtauschvariante – ab 2…c6 3.cxd5 | 5…Bf5 | +0,34 | etwas besser für Weiß | 26 |
| `slaw-v2` | Slawisch – ab 2…c6 3.e3 | 10…Bb4 | +0,39 | etwas besser für Weiß | 26 |
| `slaw-v3` | Slawisch: Abtauschvariante – ab 3…cxd5 4.Sc3 | 8…Bb4 | +0,24 | ausgeglichen | 26 |
| `slaw-v4` | Slawisch – ab 2…c6 3.c5 | 3.c5 | -0,63 | etwas besser für Schwarz | 30 |
| `slaw-v5` | Slawisch: Geller Gambit | 7…Bb4 | +0,22 | ausgeglichen | 30 |
| `slaw-v6` | Slawisch: Quiet Variante, Schallopp Verteidigung | 8…dxc4 | +0,35 | etwas besser für Weiß | 30 |
| `slaw-v7` | Slawisch: Abtauschvariante – ab 4…Sf6 5.Sf3 | 6…Bb4 | +0,36 | etwas besser für Weiß | 30 |
| `slaw-v8` | Slawisch: Abtauschvariante – ab 4…Sf6 5.Lg5 | 5…Bf5 | +0,20 | ausgeglichen | 30 |
| `slaw-v9` | Katalanisch: offen Verteidigung | 8.Nfd2 | +0,52 | etwas besser für Weiß | 26 |
| `slaw-v10` | Slawisch: Bonet Gambit | 4…dxc4 | -0,20 | ausgeglichen | 26 |
| `bdrachen-h` | Hauptlinie (Theorie) | 10…Nxd4 | +0,47 | etwas besser für Weiß | 26 |
| `bdrachen-v1` | Sizilianisch: Beschleunigter Drache, Abtauschvariante – ab 4…g6 5.Sxc6 | 7…Nf6 | +0,03 | ausgeglichen | 30 |
| `bdrachen-v2` | Sizilianisch: Drachenvariante, Yugoslav Angriff, Hauptvariante | 10…Nxd4 | +0,11 | ausgeglichen | 26 |
| `bdrachen-v3` | Sizilianisch: Beschleunigter Drache, Abtauschvariante – ab 5…bxc6 6.Lc4 | 7…d6 | +0,00 | ausgeglichen | 30 |
| `bdrachen-v4` | Sizilianisch: Beschleunigter Drache, Abtauschvariante – ab 5…bxc6 6.Dd4 | 6…Nf6 | +0,00 | ausgeglichen | 26 |
| `bdrachen-v5` | Sizilianisch: Beschleunigter Drache, Abtauschvariante – ab 5…bxc6 6.Ld3 | 6…Bg7 | +0,00 | ausgeglichen | 30 |
| `bdrachen-v6` | Sizilianisch: Beschleunigter Drache – ab 4…g6 5.Lb5 | 5…Bg7 | -0,09 | ausgeglichen | 30 |
| `bdrachen-v7` | Sizilianisch: Beschleunigter Drache, Abtauschvariante – ab 6…Lg7 7.Lc4 | 7…d6 | +0,08 | ausgeglichen | 30 |
| `bdrachen-v8` | Sizilianisch: Beschleunigter Drache – ab 4…g6 5.c3 | 6…Nf6 | -0,17 | ausgeglichen | 30 |
| `bdrachen-v9` | Sizilianisch: Beschleunigter Drache, modern Variante | 7…O-O | +0,00 | ausgeglichen | 30 |
| `bdrachen-v10` | Sizilianisch: Beschleunigter Drache, Abtauschvariante – ab 6…Lg7 7.Df3 | 7…Nf6 | -0,19 | ausgeglichen | 30 |
| `caroabt-h` | Hauptlinie (Theorie) | 10…Qxd6 | +0,20 | ausgeglichen | 30 |
| `caroabt-v1` | Caro-Kann: Panov Angriff | 10…Bf6 | +0,01 | ausgeglichen | 30 |
| `caroabt-v2` | Caro-Kann: Abtauschvariante – ab 3…cxd5 4.Sc3 | 7.h3 | -0,11 | ausgeglichen | 26 |
| `caroabt-v3` | Caro-Kann: Abtauschvariante – ab 3…cxd5 4.Sf3 | 6…a6 | +0,39 | etwas besser für Weiß | 26 |
| `caroabt-v4` | Caro-Kann: Abtauschvariante – ab 4…Sc6 5.Lb5 | 7.h3 | +0,15 | ausgeglichen | 26 |
| `caroabt-v5` | Caro-Kann: Abtauschvariante – ab 4…Sf6 5.Lg5 | 5…Nc6 | -0,14 | ausgeglichen | 30 |
| `caroabt-v6` | Caro-Kann: Abtauschvariante – ab 5…Sc6 6.Lg5 | 7…e6 | -0,17 | ausgeglichen | 26 |
| `carokl-h` | Hauptlinie (Theorie) | 10…e6 | +0,09 | ausgeglichen | 30 |
| `carokl-v1` | Caro-Kann: Klassische Variante – ab 4…Lf5 5.Sg5 | 5…Nd7 | +0,00 | ausgeglichen | 30 |
| `carokl-v2` | Caro-Kann: Klassische Variante – ab 4…Lf5 5.Ld3 | 5.Bd3 | -0,18 | ausgeglichen | 26 |
| `carokl-v3` | Caro-Kann: Klassische Variante – ab 4…Lf5 5.f3 | 5…Nd7 | -0,15 | ausgeglichen | 30 |
| `carokl-v4` | Caro-Kann: Klassische Variante – ab 4…Lf5 5.Sc3 | 5…Nd7 | +0,06 | ausgeglichen | 30 |
| `carokl-v5` | Caro-Kann: Klassische Variante – ab 4…Lf5 5.Sc5 | 5…Nd7 | -0,01 | ausgeglichen | 30 |
| `carozs-h` | Hauptlinie (Theorie) | 6…dxe4 | +0,32 | etwas besser für Weiß | 26 |
| `carozs-v1` | Caro-Kann: Zwei Springer Angriff, Mindeno Variante – ab 3…Lg4 4.exd5 | 4.exd5 | -0,12 | ausgeglichen | 26 |
| `carozs-v2` | Caro-Kann: Zwei Springer Angriff, Mindeno Variante – ab 3…Lg4 4.Le2 | 4…dxe4 | +0,25 | etwas besser für Weiß | 30 |
| `carozs-v3` | Caro-Kann: Zwei Springer Angriff, Mindeno Variante, Abtausch Linie | 6…dxe4 | +0,24 | ausgeglichen | 30 |
| `carofant-h` | Hauptlinie (Theorie) | 5…exd4 | +0,57 | etwas besser für Weiß | 26 |
| `alapin-h` | Hauptlinie (Theorie) | 10…Qd7 | +0,09 | ausgeglichen | 30 |
| `alapin-v1` | Sizilianisch: Alapin Variante, Smith-Morra abgelehnt – ab 3…Sd5 4.d4 | 10…Qxd7 | +0,05 | ausgeglichen | 30 |
| `alapin-v2` | Sizilianisch: Alapin Variante, Smith-Morra abgelehnt – ab 4…cxd4 5.cxd4 | 6.Bc4 | +0,20 | ausgeglichen | 30 |
| `alapin-v3` | Sizilianisch: Alapin Variante – ab 2…Sf6 3.d4 | 3.d4 | -0,87 | deutlich besser für Schwarz | 26 |
| `alapin-v4` | Sizilianisch: Alapin Variante – ab 2…Sf6 3.d3 | 3…Nc6 | -0,07 | ausgeglichen | 30 |
| `alapin-v5` | Sizilianisch: Alapin Variante – ab 3…Sd5 4.c4 | 4.c4 | -0,52 | etwas besser für Schwarz | 30 |
| `grandprix-h` | Hauptlinie (Theorie) | 7…e6 | -0,40 | etwas besser für Schwarz | 30 |
| `grandprix-v1` | Sizilianisch: Grand Prix Angriff – ab 4…Lg7 5.Lc4 | 6…Nge7 | -0,28 | etwas besser für Schwarz | 30 |
| `grandprix-v2` | Sizilianisch: Grand Prix Angriff – ab 4…Lg7 5.e5 | 5.e5 | -0,86 | deutlich besser für Schwarz | 26 |
| `grandprix-v3` | Sizilianisch: Grand Prix Angriff, Schofman Variante | 7…d5 | -0,57 | etwas besser für Schwarz | 26 |
| `grandprix-v4` | Sizilianisch: Grand Prix Angriff – ab 4…Lg7 5.d3 | 5…e6 | +0,00 | ausgeglichen | 26 |
| `grandprix-v5` | Sizilianisch: Grand Prix Angriff – ab 6…a6 7.Ld3 | 7…e6 | -0,01 | ausgeglichen | 30 |
| `morra-h` | Hauptlinie (Theorie) | 6…Nf6 | -0,05 | ausgeglichen | 30 |
| `morra-v1` | Sizilianisch: Smith-Morra Gambit angenommen – ab 3…dxc3 4.Lc4 | 4.Bc4 | -1,16 | deutlich besser für Schwarz | 26 |
| `morra-v2` | Sizilianisch: Smith-Morra Gambit angenommen – ab 5…e6 6.Lb5 | 6…Qc7 | -0,10 | ausgeglichen | 30 |
| `morra-v3` | Sizilianisch: Smith-Morra Gambit angenommen – ab 5…e6 6.Ld3 | 6.Bd3 | -0,26 | etwas besser für Schwarz | 30 |
| `morra-v4` | Sizilianisch: Smith-Morra Gambit angenommen – ab 5…e6 6.Lf4 | 6.Bf4 | -0,23 | ausgeglichen | 30 |
| `morra-v5` | Sizilianisch: Smith-Morra Gambit angenommen – ab 5…e6 6.e5 | 6.e5 | -0,38 | etwas besser für Schwarz | 30 |
| `rossolimo-h` | Hauptlinie (Theorie) | 10.Nf6+ | +0,21 | ausgeglichen | 26 |
| `rossolimo-v1` | Sizilianisch: Nyezhmetdinov-Rossolimo Angriff, Fianchetto-Variante – ab 3…g6 4.Lxc6 | 9.Qd2 | +0,21 | ausgeglichen | 26 |
| `rossolimo-v2` | Sizilianisch: Nyezhmetdinov-Rossolimo Angriff, Fianchetto-Variante – ab 3…g6 4.Sc3 | 5…d6 | +0,10 | ausgeglichen | 30 |
| `rossolimo-v3` | Sizilianisch: Nyezhmetdinov-Rossolimo Angriff, Fianchetto-Variante – ab 4…Lg7 5.c3 | 10…Qb6 | +0,25 | etwas besser für Weiß | 30 |
| `rossolimo-v4` | Sizilianisch: Nyezhmetdinov-Rossolimo Angriff, Fianchetto-Variante – ab 3…g6 4.c3 | 5.d4 | +0,30 | etwas besser für Weiß | 30 |
| `rossolimo-v5` | Sizilianisch: Nyezhmetdinov-Rossolimo Angriff, Fianchetto-Variante – ab 3…g6 4.d4 | 4.d4 | -0,07 | ausgeglichen | 26 |
| `kid-h` | Hauptlinie (Theorie) | 6.Be3 | +0,37 | etwas besser für Weiß | 30 |
| `kid-v1` | Königsindisch: orthodox Variante, Bayonet Angriff, Sokolov's Linie | 10…f5 | +0,79 | etwas besser für Weiß | 26 |
| `kid-v2` | Königsindisch: normal Variante, Rare Defenses | 7…Nbd7 | +0,42 | etwas besser für Weiß | 30 |
| `kid-v3` | Königsindisch: Vier Pawns Angriff | 6…e5 | +0,23 | ausgeglichen | 30 |
| `kid-v4` | Königsindisch: beschleunigt Averbakh Variante | 6…Nbd7 | +0,45 | etwas besser für Weiß | 30 |
| `kid-v5` | Königsindisch: Karpov System | 7…Nbd7 | +0,66 | etwas besser für Weiß | 30 |

### Stockfish-Züge in den Linien, die nicht bester oder gleichwertig sind: eigene Züge (35)

| Linie | Zug | bester Zug | Verlust | Tiefe | Linien |
|---|---|---|---|---|---|
| `grandprix-v3` | 15…Ne5 | Be5 | 106 | 30 | 1 |
| `ital-v6` | 18.Nc3 | f4 | 38 | 26 | 1 |
| `ital-v5` | 19.Rc1 | d5 | 28 | 30 | 1 |
| `ital-v9` | 10.Nd2 | Rg1 | 23 | 30 | 1 |
| `slaw-v9` | 14…Qe7 | Qd8 | 23 | 26 | 1 |
| `alapin-v2` | 11…Nxc3 | dxe5 | 22 | 30 | 1 |
| `morra-v2` | 20…Bd7 | Bf5 | 20 | 30 | 1 |
| `alapin-v3` | 11…Qf6 | Bd6 | 19 | 30 | 1 |
| `slaw-v6` | 11…Qe7 | a5 | 18 | 30 | 1 |
| `slaw-v4` | 12…Bd7 | O-O | 16 | 30 | 1 |
| `morra-v1` | 10…Nxe5 | Be7 | 15 | 26 | 1 |
| `ital-v6` | 15.a5 | c4 | 14 | 30 | 1 |
| `carokl-h` | 13…Qc7 | Bxg3 | 14 | 30 | 1 |
| `carozs-v1` | 16…Qb6 | Be7 | 14 | 30 | 1 |
| `rossolimo-h` | 12…Qd5 | Ne6 | 14 | 30 | 1 |
| `ital-v8` | 12.Qc2 | a5 | 13 | 30 | 1 |
| `carovor-v3` | 16…O-O | Qxb2 | 13 | 30 | 1 |
| `carovor-v10` | 14…b6 | Bd3 | 13 | 30 | 1 |
| `caroabt-h` | 14…Bh5 | Ne7 | 13 | 30 | 1 |
| `caroabt-v2` | 13…Qc7 | Bd6 | 13 | 30 | 1 |
| `carokl-v2` | 14…Qf7 | Be7 | 13 | 30 | 1 |
| `morra-v4` | 9…O-O | Bxc3 | 13 | 30 | 1 |
| `carovor-v2` | 11…Nbc6 | dxc4 | 12 | 30 | 1 |
| `carovor-v7` | 15…Be4 | Nc4 | 12 | 30 | 1 |
| `bdrachen-v7` | 9…dxe5 | Nd7 | 12 | 30 | 1 |
| `caroabt-v4` | 14…e5 | b5 | 12 | 30 | 1 |
| `grandprix-v1` | 11…a5 | dxe4 | 12 | 30 | 1 |
| `morra-v2` | 18…Re8 | Qxd6 | 12 | 30 | 1 |
| `rossolimo-v2` | 14…Kd7 | Nh5 | 12 | 30 | 1 |
| `carovor-v7` | 8…Nc6 | c4 | 11 | 30 | 1 |
| `bdrachen-v8` | 17…f4 | Rfc8 | 11 | 30 | 1 |
| `carozs-v2` | 18…cxd5 | Qd6 | 11 | 30 | 1 |
| `carofant-h` | 17…f6 | Rae8 | 11 | 30 | 1 |
| `alapin-v3` | 18…Rc8 | Bc5 | 11 | 30 | 1 |
| `alapin-v4` | 19…Qd5 | Qh1 | 11 | 30 | 1 |

### Stockfish-Züge in den Linien, die nicht bester oder gleichwertig sind: Gegnerzüge (43)

| Linie | Zug | bester Zug | Verlust | Tiefe | Linien |
|---|---|---|---|---|---|
| `ital-v5` | 19…Ne6 | Qd8 | 41 | 30 | 1 |
| `ital-v6` | 12…Qe7 | Kf7 | 38 | 26 | 1 |
| `london-v2` | 10…c4 | Nb8 | 33 | 30 | 1 |
| `ital-v5` | 6…c6 | Nf6 | 26 | 26 | 1 |
| `grandprix-v2` | 18.Kh1 | Rf2 | 25 | 30 | 1 |
| `ital-v9` | 19…Nf6 | Nb6 | 22 | 30 | 1 |
| `slaw-v5` | 8.Qc2 | Bg5 | 22 | 30 | 1 |
| `rossolimo-v2` | 7.Re1 | Bxc6+ | 22 | 26 | 1 |
| `caroabt-v4` | 11.Ba4 | Bxc6+ | 21 | 30 | 1 |
| `alapin-v3` | 5.dxc5 | Nbd2 | 20 | 30 | 1 |
| `kid-h` | 13.Bd3 | O-O | 20 | 26 | 1 |
| `rossolimo-v1` | 18.Ra1 | Qc3 | 19 | 30 | 1 |
| `caroabt-v2` | 19.a4 | Bxc6 | 18 | 30 | 1 |
| `ital-v5` | 18…Qc8 | Rc8 | 17 | 26 | 1 |
| `grandprix-v3` | 14.Be3 | Bg5 | 17 | 26 | 1 |
| `morra-v1` | 19.g4 | Kh1 | 17 | 30 | 1 |
| `ital-v5` | 7…Nf6 | Be7 | 16 | 26 | 1 |
| `carovor-h` | 19.Nb3 | Nf3 | 16 | 30 | 1 |
| `carokl-v5` | 7.Nxd7 | Nxb7 | 16 | 26 | 1 |
| `rossolimo-v3` | 18.Rc1 | dxe5 | 16 | 30 | 1 |
| `kid-v3` | 11.h3 | Qe2 | 16 | 30 | 1 |
| `london-v1` | 17…Nf6 | Re8 | 15 | 26 | 1 |
| `ital-v8` | 12…a5 | b6 | 15 | 30 | 1 |
| `carovor-v3` | 11.dxc5 | Rc1 | 14 | 30 | 1 |
| `alapin-v3` | 9.cxd5 | b5 | 14 | 30 | 1 |
| `alapin-v3` | 16.Qd4 | Rf2 | 14 | 30 | 1 |
| `morra-v4` | 10.e5 | h3 | 14 | 30 | 1 |
| `morra-v4` | 12.Qe2 | a3 | 14 | 30 | 1 |
| `carovor-v4` | 10.b4 | Nc2 | 13 | 30 | 1 |
| `london-v6` | 9…c6 | a5 | 12 | 30 | 1 |
| `london-v7` | 14…Bd6 | Bxc3 | 12 | 30 | 1 |
| `slaw-v10` | 17.f4 | a4 | 12 | 30 | 1 |
| `bdrachen-v5` | 8.Qe2 | e5 | 12 | 30 | 1 |
| `bdrachen-v6` | 14.Rfd1 | Bxd4 | 12 | 30 | 1 |
| `carokl-h` | 19.Rd3 | Rdh1 | 12 | 30 | 1 |
| `kid-v5` | 10.b4 | h4 | 12 | 30 | 1 |
| `carovor-v10` | 7.Be2 | Nbd2 | 11 | 30 | 1 |
| `slaw-h` | 19.Bf1 | Kg2 | 11 | 30 | 1 |
| `slaw-v4` | 5.a3 | dxe5 | 11 | 30 | 1 |
| `caroabt-v2` | 20.b4 | Rd1 | 11 | 30 | 1 |
| `carozs-h` | 8.Nxf6+ | d3 | 11 | 30 | 1 |
| `rossolimo-v3` | 11.Bxc6 | Qe2 | 11 | 30 | 1 |
| `rossolimo-v3` | 17.Qxe7 | Rc1 | 11 | 30 | 1 |

### Eigene Züge im Baum `repertoire.json` mit Quelle Stockfish

Schwarz: 224 Stockfish-Züge, davon 9 nicht bester oder gleichwertig.

| Knoten | Zug | bester Zug | Verlust | Tiefe |
|---|---|---|---|---|
| `12z` | g6 | Bg6 | 88 | 26 |
| `12u` | Bg4 | exd3 | 44 | 26 |
| `92` | Nd7 | Bd6 | 39 | 30 |
| `2k` | e5 | h5 | 23 | 26 |
| `88` | Nxe4 | dxe4 | 22 | 26 |
| `2l` | h5 | e5 | 16 | 30 |
| `n3` | Nxe4 | e5 | 16 | 26 |
| `bv` | exd4 | e4 | 12 | 30 |
| `1nr` | Nge7 | Bxf3 | 11 | 30 |

Weiß: 186 Stockfish-Züge, davon 6 nicht bester oder gleichwertig.

| Knoten | Zug | bester Zug | Verlust | Tiefe |
|---|---|---|---|---|
| `1d2` | b4 | Bxf7+ | 53 | 30 |
| `1dy` | Be3 | Be2 | 40 | 26 |
| `1d6` | Qd5 | Qd3 | 30 | 26 |
| `1k0` | g4 | Nc3 | 19 | 26 |
| `qi` | d5 | dxe5 | 18 | 26 |
| `1og` | f3 | e5 | 13 | 30 |

### Einstufung der eigenen Züge je Quelle

| Quelle | bester | gleichwertig | schwächer | größter Verlust |
|---|---|---|---|---|
| Linien: Vorspann | 8 | 12 | 3 | 23 |
| Linien: Lektion | 41 | 58 | 8 | 46 |
| Linien: Systemzug | 58 | 221 | 102 | 69 |
| Linien: Großmeister | 28 | 14 | 2 | 34 |
| Linien: Stockfish | 686 | 436 | 35 | 106 |
| Baum: Lektion | 153 | 134 | 32 | 70 |
| Baum: Systemzug | 283 | 682 | 465 | 75 |
| Baum: Großmeister | 81 | 22 | 3 | 16 |
| Baum: Stockfish | 342 | 53 | 15 | 88 |
| Baum: Festlegung | 25 | 47 | 13 | 31 |

Jede Stellung zählt einmal, auch wenn mehrere Linien durch sie laufen.
<!-- /bericht -->

### Einordnung (Stand 29.12., vor BT.3)

- Eigene Stockfish-Züge: 35 in den Linien und 15 im Baum sind bei Tiefe 26/30 `schwächer`. Sie stammen aus der
  früheren, flacheren Erzeugung. Die meisten verlieren 10 bis 40 Hundertstel; deutlich sind `grandprix-v3` 15…Ne5
  (106), im Baum `12z` g6 (88) und `1d2` b4 (53). BT.3 erzeugt Linien und Baum mit der höheren Tiefe neu und wählt
  den stabil besten Zug; danach gilt: kein eigener Stockfish-Zug ist `schwächer`.
- Gegnerische Stockfish-Züge (43 `schwächer`): Sie zeigen, wo die Linie eine schwächere Antwort des Gegners
  vorführt. BT.3 wählt sie mit derselben Regel neu; für die Abnahme zählen die eigenen Züge.
- System-, Lektions-, Vorspann- und Großmeisterzüge bleiben, auch wenn sie `schwächer` sind (Systemzüge in den
  Linien 102, im Baum 465): Das System geht vor dem Rechnerzug. Ihr Abstand steht in `linien-wert.json` und kann in
  der Anzeige (RU.9) genannt werden.
