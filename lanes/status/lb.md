# Spur LB – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `lb` · bereit: siehe Beiblatt

## Fortschritt

LB.1 bis LB.5 fertig, 5 von 5 abgehakt. LB.2 nach Entscheidung lb-q1 (b): Einträge mit `x:1` für Stellungen nach Gegnerzügen ohne
Ziel im Baum. Deckung je Gegnerentscheidung **91,2 %** (Abnahme), je Partie 53,3 % (nur gemeldet).

## LB.1: `begleiter.js`

- Reines Modul über dem Repertoire-Baum (`baum.js` nur importiert: `positionen`, `zuege`). Kein DOM, kein Speicher,
  keine Engine, kein Zufall.
- Einträge in `begleiter.json` (entsteht mit LB.2) unter der **EPD** der eigenen Stellung, nicht unter der Knoten-ID
  (IDs ändern sich bei jedem Lauf von `tools/repertoire.py`). `epd(fen)` streicht das en-passant-Feld, wenn kein
  legaler Schlag en passant besteht (auch beim gefesselten Bauern).
- Rohform eines Eintrags: `{id, ply, zug, linie[san], droht?:{z, cp, tiefe}, gegnerplan, plaene[{t, l?}], lu?,
  k:{<letzter Zug>: {u:[san, anteil], er:[Baustein]}}}`. `ueblich` und `erkennen` hängen am letzten Gegnerzug, weil
  eine Stellung über Zugumstellung aus verschiedenen Zügen entsteht (Beispiel `4y`: …c5, …Sf6 oder …d5).
- `KONST` (Schwellen aus PLAN.md 13.2/13.3), `AUFBAUTEN` mit `london-c5` (eigene Züge d4 und Lf4, Gegner …c5 bis
  Halbzug 8, bis Halbzug 16), `region(B, aufbau)`: 169 Knoten. Ohne Lf4 (1.d4 c5 2.d5, 1.d4 e5 2.dxe5, 1.d4 g6 … e4 c5)
  und mit …c5 erst nach Halbzug 8 gehört ein Knoten nicht dazu.
- `eintrag(G, sans)`, `gang(G, sans)` (je Halbzug: repertoire, alternative, zweig, abweichung, unbekannt bzw.
  haeufigst, selten, luecke, ausserhalb, unbekannt), `abzweig`/`abzweige`, `nachbesprechung(G, sans, {modus})`.
  Nach jedem Zug sucht der Gang die Stellung über die EPD und läuft auch außerhalb des Baums weiter: `verlassen`
  {ply, grund} unterscheidet `baumende` (bekannter Zug, der Baum geht dort nicht weiter, z. B. 4.h3 aus `e.ok`) von
  `ausserhalb` (Zug nicht im Baum); `zurueck` nennt die Rückkehr über Zugumstellung, auch ohne Kante im Baum
  (1.d4 c5 2.Lf4 d5 = 1.d4 d5 2.Lf4 c5). `ende` {ply, grund}: bis, illegal, partie.
- Fairness: `MODI = ['coach', 'nachbesprechung']`, `darf(modus)`; `nachbesprechung` wirft bei jedem anderen Modus.
- Tests: `tests/begleiter.test.mjs` (10 Tests: Konstanten, EPD, Region, Zugumstellungen, kein erfundener Eintrag, Lücke
  …Db6, Abzweig, Züge außerhalb des Baums samt Kante ohne Ziel und Baumende, Nachbesprechung, Fairness).

## LB.2: `tools/begleiter.mjs` (fertig)

- `node tools/begleiter.mjs` erzeugt `begleiter.json` (160 Einträge: 90 im Baum, 70 mit `x`; 74 kB; 52 Drohungen) und
  `begleiter-wert.json`. Fehlende Werte rechnet es mit `$HOME/.local/bin/stockfish` (ein Pool, 4 × 4 Fäden), `--ohne-engine` bricht
  stattdessen ab. Ein zweiter Lauf ergibt byte-gleiche Dateien (geprüft). Das Gate rechnet nichts.
- Einträge im Baum wie bisher (Region, Weiß am Zug, Halbzug ≤ 16; `zug` = Baumzug bis 25 cp hinter dem besten, sonst Tiefe 22).
  Die Erweiterung hat keinen dieser 90 Einträge verändert (Vergleich alt/neu), nur sieben bekamen einen Vorgänger in `k` dazu.
- **Einträge mit `x`** (Entscheidung lb-q1): für jede eigene Stellung nach einem Gegnerzug ab 5 % aus einem Gegnerknoten der Region
  (Halbzug < 16), dessen Kante im Baum kein Ziel hat. 79 solche Züge: 7 führen über Zugumstellung in eine Stellung des Baums
  (dort nur `k` ergänzt), zwei Stellungen werden über je zwei Züge erreicht, also 70 Einträge. Kein `id`; `x:1`, `q` = Quelle.
  - `zug`: Tiefe 20 (`KONST.TIEFE_AUSSERHALB`), MultiPV 8. Kandidaten in dieser Reihenfolge: Baumzug der Geschwisterstellungen
    (andere Gegnerzüge desselben Knotens, häufigster zuerst), dann Baumzug und `ok`-Züge der Elternstellung (eigene Stellung vor
    dem Gegnerknoten), soweit legal. Der erste Kandidat höchstens 25 cp hinter dem besten gilt, sonst der beste Zug.
    Kandidaten außerhalb der acht besten rechnet das Werkzeug einzeln (Feld `c` in `begleiter-wert.json`).
    **Quellen: 18 geschwister, 20 eltern, 32 stockfish.** „Elternstellung“ heißt hier die eigene Stellung vor dem Gegnerknoten.
    Ihr Baumzug ist dort schon gespielt, also tragen nur ihre `ok`-Züge bei.
  - `linie`: Anfang der Hauptvariante von Stockfish nach `zug`, höchstens 5 Halbzüge, endet mit eigenem Zug. Danach kein Eintrag mehr.
  - `k`: alle Kanten ohne Ziel dorthin (auch unter 5 %), `droht` wie im Baum, `gegnerplan`/`plaene` über die Notizen.
- `begleiter.js`: `eintrag()` liefert zusätzlich `ausserhalb` (Eintrag mit `x`, dann `id` null) und `quelle`. `gang()` setzt bei
  einem eigenen Zug aus einer Stellung mit `x` das `soll` auf den Zug des Eintrags (`art` bleibt `ausserhalb`).
- Notizen: zehn neue Gruppen nur für Stellungen mit `x` (`lxf4`, `c4-dc1`, `damen-b3`, `db6-sh5`, `db6-sc6`, `sh5-c5`, `ld6-d4`,
  `ld6-dc7`, `la6-f1`, `lb7`). `db6-sf3` gilt jetzt nur mit …e6 und …d5 (genau die Baumstellung). Anlass waren Sätze, die zur neuen
  Stellung nicht passten:
  - Nach 5.Db3 Sc6 u. ä. stand „…greift b2 an, den kein Läufer mehr deckt“, obwohl die Dame b3 b2 deckt.
  - Nach …Lxf4 hieß es „hält die Spannung“.
  - Nach …cxd4 mit Ld6 hieß es „Nimm mit dem e-Bauern zurück“, aber exd4 verliert dort die Figur f4: Lg3 −392, exd4 nicht unter den acht besten.
  - „Der Läufer weicht nach g3 aus“ stand auch nach …Sh5 ohne c3 und …e6, wo Lg3 45 cp verliert.
  - „Mit dxc5“ stand nach 4.Sf3 Sc6 Db6, wo dxc5 182 cp verliert, nach …g6 (32 cp) und nach 1.d4 Sf6 (47 cp).
  - „Läufer a6 gegen Läufer d3“ stand, obwohl der Läufer noch auf f1 steht.
  - „Mit …b6 bereitet Schwarz Lb7 vor“ stand, obwohl der Läufer schon auf b7 steht.
- Tests: `tests/begleiter-daten.test.mjs`. Schlüssel mit `x` haben keinen Knoten, Region und Halbzug prüft der Test über den
  Vorgänger. Jeder Gegnerzug ab 5 % führt zu einem Eintrag, `deckung.zuege` ≥ 0,9. Zug und Quelle rechnet der Test unabhängig nach,
  ebenso die Linie als Anfang der Hauptvariante und `k` gleich allen Kanten ohne Ziel.
  `tests/begleiter-pruefung.test.mjs`: Vorgänger über die EPD, auch über Kanten ohne Ziel. `tests/begleiter.test.mjs`: neuer Test
  für Einträge mit `x` (`ausserhalb`, `quelle`, `soll`, danach Schweigen).

### Deckung

Partien fließen von der Wurzel durch den Baum (eigener Zug ganz, Gegnerzüge nach Anteil; Kanten ohne Ziel, die über Zugumstellung in
den Baum führen, fließen dort weiter).
- je Gegnerentscheidung in der Region, gewichtet nach Ankunft: **91,2 %** (vorher 78,7 %). Der Rest sind Züge unter 5 % (größter
  Rest 0,3 % der Region: 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 Sc6 5.c3 Sge7, 4,8 %) und Züge, die der Baum nicht aufführt (5,5 %).
- je Partie (Region betreten und bis Halbzug 16 in Stellungen mit Eintrag geblieben): **53,3 %** (vorher 48,7 %). Nach einem
  Eintrag mit `x` gibt es keinen Baum mehr. Vor Halbzug 16 zählt die Partie dort als verlassen.

### Befunde zu den Einträgen mit `x` (für GL.2)

- 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 Sc6 5.c3 cxd4 6.exd4 Db6: Kein Kandidat aus dem Baum hält die Schwelle (Sbd2, Lg3, Ld3). Stockfish
  nimmt b4 (38), Db3 ist gleich gut (38). **Widerspruch im selben Eintrag:** Der Zug b4 zieht den Bauern von b2 weg, der
  Plan-Satz der Gruppe `db6-c3` sagt „Decke b2 mit der Dame von b3 oder c2“. Behebung für GL.2: engere Gruppe für diese Stellung
  (zum Beispiel `q@b6`, `P@c3`, `!P@e*`, `n@c6`) mit einem Satz zu b4, oder die Regel um einen Gleichstand mit einem Zug des Plans erweitern.
- Gruppe `lf5` empfiehlt „Mit Db3“ auch dort, wo Db3 noch nicht legal ist (c-Bauer auf c2). Nach dem Eintragszug c3 ist Db3 möglich.
  In 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 cxd4 5.exd4 Lf5 ist der Zug Ld3.

### Liste für die Erweiterung des Baums (79 Gegnerzüge ab 5 % ohne Ziel im Baum)

Gegnerzug, Anteil im Knoten, Zug des Eintrags (Quelle; Abstand zum besten Zug, wenn nicht der beste). `--ohne-engine` gibt die
Liste ebenfalls aus.

| Zugfolge | Anteil | Eintrag |
|---|---|---|
| 1.d4 d5 2.Lf4 c5 3.e3 cxd4 4.exd4 Lf5 | 14 % | c3 (geschwister, 13 cp hinter c4) |
| 1.d4 d5 2.Lf4 c5 3.e3 cxd4 4.exd4 Sf6 | 14 % | Zugumstellung in den Baum (Eintrag Sf3) |
| 1.d4 d5 2.Lf4 c5 3.e3 cxd4 4.exd4 e6 | 6 % | c3 (geschwister, 4 cp hinter Sf3) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 a6 | 6 % | c3 (geschwister, 3 cp hinter c4) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 Db6 | 6 % | Sc3 (eltern) |
| 1.d4 e6 2.Lf4 c5 3.e3 cxd4 4.exd4 d5 | 16 % | c3 (geschwister, 4 cp hinter Sf3) |
| 1.d4 e6 2.Lf4 c5 3.e3 cxd4 4.exd4 Db6 | 11 % | Sf3 (geschwister, 2 cp hinter Sc3) |
| 1.d4 Sf6 2.Lf4 c5 3.e3 cxd4 4.exd4 Db6 | 21 % | Sf3 (geschwister, 4 cp hinter Sa3) |
| 1.d4 Sf6 2.Lf4 c5 3.e3 cxd4 4.exd4 g6 | 13 % | Sf3 (geschwister) |
| 1.d4 Sf6 2.Lf4 c5 3.e3 g6 4.Sf3 Lg7 | 73 % | c3 (eltern, 1 cp hinter Le2) |
| 1.d4 Sf6 2.Lf4 c5 3.e3 g6 4.Sf3 Db6 | 17 % | c3 (eltern, 12 cp hinter Sc3) |
| 1.d4 Sf6 2.Lf4 c5 3.e3 g6 4.Sf3 cxd4 | 10 % | exd4 (stockfish) |
| 1.d4 Sf6 2.Lf4 c5 3.e3 Sd5 4.Lg3 Db6 | 98 % | c4 (stockfish) |
| 1.d4 Sf6 2.Lf4 e6 3.Sf3 c5 4.e3 Db6 | 7 % | Sc3 (eltern, 17 cp hinter Sa3) |
| 1.d4 d5 2.Lf4 c5 3.e3 cxd4 4.exd4 Sc6 5.c3 f6 | 18 % | Sf3 (eltern) |
| 1.d4 d5 2.Lf4 c5 3.e3 cxd4 4.exd4 Sc6 5.c3 Sf6 | 11 % | Zugumstellung in den Baum (Eintrag Ld3) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 cxd4 5.exd4 Lg4 | 43 % | c3 (stockfish) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 cxd4 5.exd4 Lf5 | 20 % | Ld3 (stockfish) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 cxd4 5.exd4 Sf6 | 15 % | c3 (eltern) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 cxd4 5.exd4 e6 | 9 % | Zugumstellung in den Baum (Eintrag c3) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 Sf6 5.Sbd2 cxd4 | 31 % | exd4 (stockfish) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 Sf6 5.Sbd2 Lg4 | 23 % | c3 (eltern) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 Sf6 5.Sbd2 e6 | 21 % | c3 (eltern) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 Sf6 5.Sbd2 Sh5 | 13 % | dxc5 (stockfish) |
| 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 Sf6 5.Sbd2 Db6 | 10 % | dxc5 (stockfish) |
| 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 c4 5.c3 Sf6 | 17 % | Zugumstellung in den Baum (Eintrag Se5) |
| 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 c4 5.c3 Sc6 | 14 % | a4 (geschwister, 18 cp hinter b3) |
| 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 c4 5.c3 Ld6 | 11 % | a4 (geschwister, 19 cp hinter Lxd6) |
| 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 cxd4 5.exd4 Ld6 | 11 % | Lxd6 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Sc6 5.Sf3 Lf5 | 11 % | dxc5 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Sc6 5.Sf3 cxd4 | 7 % | exd4 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Db6 5.Db3 Sc6 | 70 % | Sd2 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Db6 5.Db3 c4 | 30 % | Dc2 (stockfish) |
| 1.d4 Sf6 2.Lf4 c5 3.e3 cxd4 4.exd4 d5 5.Sf3 Sc6 | 36 % | c3 (eltern) |
| 1.d4 Sf6 2.Lf4 c5 3.e3 cxd4 4.exd4 d5 5.Sf3 Lg4 | 30 % | c3 (eltern) |
| 1.d4 Sf6 2.Lf4 c5 3.e3 cxd4 4.exd4 d5 5.Sf3 e6 | 15 % | Zugumstellung in den Baum (Eintrag c3) |
| 1.d4 Sf6 2.Lf4 c5 3.e3 cxd4 4.exd4 d5 5.Sf3 Lf5 | 12 % | c3 (eltern, 5 cp hinter Se5) |
| 1.d4 Sf6 2.Lf4 e6 3.Sf3 c5 4.e3 cxd4 5.exd4 Le7 | 16 % | c3 (geschwister, 5 cp hinter h3) |
| 1.d4 Sf6 2.Lf4 e6 3.Sf3 c5 4.e3 Sc6 5.c3 d5 | 49 % | Zugumstellung in den Baum (Eintrag Sbd2) |
| 1.d4 Sf6 2.Lf4 e6 3.Sf3 c5 4.e3 Sc6 5.c3 h6 | 17 % | Sbd2 (eltern, 2 cp hinter Lg3) |
| 1.d4 Sf6 2.Lf4 e6 3.Sf3 c5 4.e3 Sc6 5.c3 Sh5 | 16 % | Lg5 (stockfish) |
| 1.d4 d5 2.Lf4 c5 3.e3 cxd4 4.exd4 Sc6 5.c3 Lf5 6.Db3 Db6 | 39 % | Sf3 (geschwister, 1 cp hinter h4) |
| 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 Sc6 5.c3 Ld6 6.Lg3 Sge7 | 75 % | Ld3 (stockfish) |
| 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 Sc6 5.c3 Ld6 6.Lg3 Sf6 | 14 % | Sbd2 (stockfish) |
| 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 Sc6 5.c3 cxd4 6.exd4 Ld7 | 9 % | Sbd2 (geschwister) |
| 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 Sc6 5.c3 cxd4 6.exd4 Db6 | 9 % | b4 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 cxd4 5.exd4 Sc6 6.Ld3 Lg4 | 51 % | Sf3 (eltern, 10 cp hinter Db3) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 cxd4 5.exd4 Sc6 6.Ld3 e6 | 26 % | Sf3 (eltern, 14 cp hinter Sd2) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 cxd4 5.exd4 Sc6 6.Ld3 Db6 | 9 % | Db3 (eltern) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Ld6 6.Sbd2 Dc7 | 16 % | Lxd6 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Ld6 6.Sbd2 Lxf4 | 14 % | exf4 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Ld6 6.Sbd2 Sc6 | 10 % | Zugumstellung in den Baum (Eintrag Lg3) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Ld6 6.Sbd2 cxd4 | 10 % | Lxd6 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 cxd4 6.exd4 Db6 | 5 % | Sbd2 (geschwister, 22 cp hinter Sa3) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 c4 | 5 % | Lg3 (geschwister, 20 cp hinter e4) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Db6 6.Db3 Sc6 | 36 % | Dc2 (eltern, 22 cp hinter Sbd2) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Db6 6.Db3 Ld7 | 32 % | Dc2 (eltern, 19 cp hinter Le2) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Db6 6.Db3 c4 | 18 % | Dc2 (eltern) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Db6 6.Db3 Le7 | 14 % | Dc2 (eltern, 12 cp hinter Sbd2) |
| 1.d4 Sf6 2.Lf4 e6 3.Sf3 c5 4.e3 cxd4 5.exd4 b6 6.c3 Lb7 | 22 % | Sbd2 (geschwister, 15 cp hinter h3) |
| 1.d4 Sf6 2.Lf4 e6 3.Sf3 c5 4.e3 cxd4 5.exd4 b6 6.c3 La6 | 9 % | Sbd2 (geschwister, 6 cp hinter Lxa6) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Ld6 6.Sbd2 O-O 7.Ld3 Lxf4 | 33 % | exf4 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Ld6 6.Sbd2 O-O 7.Ld3 Dc7 | 31 % | Lxd6 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Ld6 6.Sbd2 O-O 7.Ld3 b6 | 21 % | Lg3 (eltern, 14 cp hinter Lxd6) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Sh5 7.Lg3 Db6 | 19 % | Lh4 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Sh5 7.Lg3 Le7 | 12 % | dxc5 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Sh5 7.Lg3 g6 | 10 % | Lh4 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Db6 7.Db3 Ld7 | 28 % | h3 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Db6 7.Db3 Le7 | 20 % | h3 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Db6 7.Db3 Sh5 | 12 % | Dxb6 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Sc6 5.Sf3 Db6 6.Db3 c4 7.Dc2 Lf5 8.Dc1 e6 | 47 % | h3 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Sc6 5.Sf3 Db6 6.Db3 c4 7.Dc2 Lf5 8.Dc1 Sh5 | 37 % | Lg3 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Sc6 5.Sf3 Db6 6.Db3 c4 7.Dc2 Lf5 8.Dc1 h6 | 14 % | Sbd2 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Le7 7.Ld3 Sh5 8.Lg3 O-O | 22 % | O-O (geschwister, 3 cp hinter dxc5) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Le7 7.Ld3 Sh5 8.Lg3 Sxg3 | 19 % | hxg3 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Le7 7.Ld3 Sh5 8.Lg3 Db6 | 11 % | Tb1 (stockfish) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Sh5 7.Lg3 Sxg3 8.hxg3 g6 | 29 % | Db3 (geschwister, 19 cp hinter Lb5) |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Sh5 7.Lg3 Sxg3 8.hxg3 Ld7 | 15 % | Db3 (geschwister, 16 cp hinter Lb5) |
| 1.d4 Sf6 2.Lf4 e6 3.Sf3 c5 4.e3 cxd4 5.exd4 b6 6.c3 Le7 7.Sbd2 O-O 8.Ld3 Lb7 | 11 % | Lg3 (eltern, 14 cp hinter h3) |

## LB.3: unabhängige Gegenprobe (`tests/begleiter-pruefung.test.mjs`)

- Prüft jeden Baustein in `begleiter.json` (119 Stück, alle vier Arten) nur mit chess.js, ohne `bausteine()`/`pruefe()`/`brett()`/`angriffe()`:
  `a` über `attackers()` vor und nach dem Zug (neuer Angriff, Gewicht wie dokumentiert), `f` über `moves({square})` der Figur mit
  der ziehenden Seite am Zug (Weg über das geräumte Feld, neues Ziel auf diesem Strahl), `v` über die Legalität nach eigenem
  Freizug (vorher nicht möglich oder neu vom gezogenen Stein gestützt), `o` über die Bauern der Linie.
- Die Gegenprobe greift: von 5866 verfälschten Bausteinen (anderes Feld, andere Linie) verwirft sie 5840; die übrigen 26 sind
  zutreffende Aussagen, die der Erzeuger nicht ausgewählt hat (höchstens vier je Zug).
- Jede Linie spielbar mit wechselnden Seiten; jede Drohung: Kosten = `l[0][1] − f[0]` ≥ 150, Tiefe ≥ 18, Züge = Anfang der
  Hauptvariante nach dem Freizug und spielbar; umgekehrt fehlt keine Drohung ab 150 cp. 29 Drohungen.
- Keine Person: jedes großgeschriebene Wort in `gegnerplan`/`plaene` steht in einer festen Liste (Figuren, Brettbegriffe,
  Satzanfänge) oder ist ein deutscher Zug. Neue Wörter in den Notizen müssen dort ergänzt werden.
- Befund: `f` heißt „bekommt über das geräumte Feld neue Felder“, nicht „mehr Felder“. Beispiel 1.d4 d5 2.Lf4 e6 3.e3 c5
  4.Sf3 Sc6 5.c3 Ld7: „gibt die Dame d8 frei“ (sie sieht c8 und b8 neu, verliert d7 und d6). Für GL.3 prüfen, ob der Satz dazu
  für 1400 so stimmt.

## LB.4: Lücke …Db6 (fertig)

Test `tests/begleiter-daten.test.mjs`, „Lücke …Db6 (LB.4)“: `lu` im Eintrag genau dann, wenn der Baum die Stellung als Lücke
markiert; jede Lücke hat …Db6 als Vorgänger, einen Wert mit Tiefe ≥ `TIEFE_LUECKE` (20) und einen eigenen Zug höchstens
`MAX_VERLUST` (25 cp) hinter dem besten; mindestens neun Lücken. Die Werte stehen schon in `begleiter-wert.json`, das Gate
rechnet nichts. Neun Lücken, alle Tiefe 20, eine mit Bestätigung Tiefe 22:

| Stellung (Weiß am Zug) | Eintrag | bester Zug (cp) | Verlust |
|---|---|---|---|
| 1.d4 d5 2.Lf4 c5 3.e3 Db6 | Sc3 | Sc3 (72) | 0 |
| 1.d4 e6 2.Lf4 c5 3.e3 Db6 | Sf3 | Sc3 (4) | 5 |
| 1.d4 Sf6 2.Lf4 c5 3.e3 Db6 | Sf3 | Sa3 (5) | 5 |
| 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 Db6 | Sbd2 | c4 (14) | 7 |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Db6 | Db3 | Dc2 (9) | 8 |
| 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 Sc6 5.c3 Db6 | Db3 | Dc2 (16) | 5 |
| 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Sc6 5.Sf3 Db6 | **Dc2** (Baum: Db3) | Dc2 (1, Tiefe 22) | 0 |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Db6 | Db3 | Db3 (11) | 0 |
| 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Db6 | Db3 | Tb1 (26) | 15 |

Abgleich mit den Lektionen aus PLAN.md 13.3 (`london-b2`, `london-c3-db6`, `london-sf6-db6`, `london-c5`), dazu
`london-modern`, `london-queen-trap` und `london-trap`, die genau eine Lücke treffen. Nur drei Lücken stehen wörtlich in
einer Lektion; die übrigen sind nach Bauernbild verglichen (mit c3 / ohne c3):

- **Plan-Satz „Mit dxc5 …“ widerspricht dem Wert (Widerspruch in den eigenen Notizen).** Die Gruppe `db6-frueh` (…Db6 ohne
  c3) übernimmt aus `london-b2` „Mit dxc5 schlägst du den Bauern, der die Dame stützt, und gewinnst Tempo gegen sie.“ Das
  steht in allen vier Lücken ohne c3, dxc5 verliert dort aber 72 cp (1.d4 d5 2.Lf4 c5 3.e3 Db6), 73 cp (1.d4 Sf6 …
  3.e3 Db6), 21 cp (1.d4 e6 …) und 11 cp (…4.Sf3 Db6). `london-b2` lehrt dxc5 erst nach Sc6, Sf3, Sf6 und Sbd2; diese
  Stellung ist nicht im Baum. In den beiden frühen Lücken nach …d5 bzw. …Sf6 ist der Satz falsch. Behoben, siehe „Notizen nach LB.4 berichtigt“.
- **`london-c3-db6`** (Db3 als Hauptzug, „Dc2 genauso gut“): Nach 4.c3 Sc6 5.Sf3 Db6 (die Lektion spielt ohne Sf3) ist
  Db3 bei Tiefe 22 30 cp hinter Dc2, weil …c4 die Dame mit Tempo weiter jagt (Db3 c4 Dc2: −29 bei Tiefe 18). Der Eintrag nimmt Dc2. Der
  Plan-Satz der Gruppe `db6-c3` sagt dort aber weiter „von b3 oder c2“: behoben mit Gruppe `db6-c3-sc6`. In 4.c3 Db6 und
  5.c3 Db6 (mit …e6, Sc6) ist Dc2 5–8 cp besser als der Baumzug Db3; innerhalb der Grenze, kein Widerspruch.
- **`london-queen-trap`** spielt in genau dieser Stellung (5.Sf3 Db6) Db3 als Hauptzug, Dc2 nur unter `ok`, außerdem
  Sbd2 unter `ok` (Tiefe 20: 36 cp hinter Dc2). Widerspruch Lektion gegen Wert; `lessons/` ändert LB nicht.
- **`london-sf6-db6`** (1.d4 Sf6 2.Lf4 c5 3.e3 Db6): Lektion Sc3 (ok Sa3), Eintrag Baumzug Sf3. Sa3 5, Sc3 0, Sf3 0:
  Abweichung, kein Fehler. Der Plan-Satz aus `london-modern` („Du musst b2 nicht passiv decken …“) passt zu beiden.
- **`london-modern`** (1.d4 d5 2.Lf4 c5 3.e3 Db6 4.Sc3): gleich dem Eintrag. **`london-trap`** (…5.c3 Db6 6.Db3, ok Dc2):
  gleich dem Eintrag.
- **Tb1 nach 6.Sbd2 Db6** (mit c3) ist bester Zug, 15 cp vor Db3. Das widerspricht nicht `london-b2` („nicht mit b3 oder
  Tb1 verkriechen“), denn diese Regel gilt ohne c3, wo d4 nach Tb1 fällt.
- **`london-c5`** enthält kein …Db6, auch nicht in den Nebenlinien: kein Vergleich möglich.
- Späte …Db6 (1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 Sh5 7.Lg3 Sxg3 8.hxg3 Db6) ist im Baum keine Lücke und
  hat deshalb nur Tiefe 18.

## Notizen nach LB.4 berichtigt

- Gruppe `db6-frueh` geteilt: `db6-sf3` (…Db6 nach Sf3, ohne c3, gleicher gegnerplan) behält beide Sätze (dxc5 dort 11 cp hinter c4), `db6-frueh`
  ohne Sf3 nur den Satz aus `london-modern` (dxc5 verlor dort 21 bis 73 cp).
- Neue Gruppe `db6-c3-sc6` vor `db6-c3` (`q@b6, P@c3, n@c6, !p@e6, N@f3`), trifft genau 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Sc6
  5.Sf3 Db6: Satz nur mit Dc2, weil …c4 die Dame auf b3 weiter jagt.
- Der neue Test fand einen zweiten Fehler: Gruppe `lf5` („Mit Db3 greifst du den Bauern b7 an …“) traf auch
  1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Lf5, dort ist Db3 51 cp hinter dxc5 (Tiefe 18; Tiefe 20: Db3 Dc8 = 0, dxc5 +36). Neue Gruppe
  `lf5-c5` (`b@f5, p@c5, p@e7`, solange …e6 fehlt und c5 ungedeckt ist) für diese Stellung, 1.d4 d5 2.Lf4 c5 3.e3 Lf5 und
  1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 Lf5: „Nach dxc5 muss Schwarz Zeit aufwenden, um den Bauern zurückzugewinnen.“ dxc5 liegt
  dort 0, 23 und 22 cp hinter dem besten. `lf5` gilt jetzt nur noch nach …cxd4 (Db3 16 cp hinter Sd2).
- Test `Plan-Sätze: genannte eigene Züge …` in `tests/begleiter-daten.test.mjs`: Beginnt ein Plan-Satz mit „Mit <Zug>“ (ohne
  „sobald“) oder nennt er einen Schlagzug (vor einem warnenden „nicht“), und ist der Zug in der Stellung legal, liegt er
  höchstens `MAX_VERLUST` hinter dem besten. Aufbausätze wie „Nach Sbd2 und Ld3 …“ prüft er bewusst nicht. Der Test
  „jede Gruppe wird gebraucht“ vergleicht jetzt gegnerplan und plaene zusammen.

## LB.5: `docs/begleiter.md` (fertig)

- Format von `begleiter.json` (Kopf, Eintrag, Schreibweise englische SAN gegen deutsche Sätze, Bausteine ohne Text) und
  `begleiter-wert.json` (Zwischenspeicher, nicht ausgeliefert), Tabelle `KONST`, Notizen samt Mustern und Satzregeln,
  Anleitung für weitere Aufbauten, Aufrufe für den Einbau mit allen `art`-Werten, Einbau-Checkliste für BE, Liste der festen
  Sätze je Gruppe (26 Gruppen, mit Muster und Lektion).
- Befund für weitere Aufbauten: `tools/begleiter.mjs` rechnet nur `AUFBAUTEN[0]` und schreibt fest `begleiter.json`; im
  Dokument als nötige Änderung genannt.
- Test `docs/begleiter.md: …` in `tests/begleiter-daten.test.mjs`: Tabelle gleich `KONST`, jeder Export des Moduls im
  Abschnitt Aufrufe, jedes Feld aus `begleiter.json` und `begleiter-wert.json` im Format, Liste der festen Sätze je Gruppe in
  beiden Richtungen gleich den Notizen (id, Muster, gegnerplan, plaene mit Lektion). Gegenprobe: geänderte Konstante,
  fehlende Lektion und fehlender Aufruf lassen ihn rot werden.

## Befunde

- Baumzüge über 25 cp, mit Tiefe 22 bestätigt; der Eintrag nimmt den besseren Zug:
  1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Sc6 5.Sf3 Db6: Db3 30 cp hinter **Dc2** (Lücke, LB.4 prüft mit Tiefe 20 nach);
  1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.Sf3 Lf5: c3 43 cp hinter **Lb5**;
  1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 c4: c3 35 cp hinter **b3** (passt zur Lektion `plaene-london-c4`).
  Nicht bestätigt: 1.d4 d5 2.Lf4 e6 3.e3 c5 4.Sf3 cxd4 5.exd4 Sf6: c3 bei Tiefe 18 30 cp hinter Ld3, bei Tiefe 22 nur 22 cp; c3 bleibt.
- Anteile über 1: Der Knoten nach 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 c5 5.c3 Sc6 6.Sbd2 hat zusammen 1,21 (Zugumstellungen
  zusammengezählt?). Das Werkzeug normiert dort.
- Im Baum gibt es keinen Zweig `a`, der nicht auch unter `e.ok` steht (nur 1.e4 an der Wurzel); die Art `zweig` tritt
  deshalb derzeit nicht auf.
- Der häufigste Weg nach 1.d4 d5 2.Lf4 ist …Sc6 (31 %); …c5 hat 4 %.
- Ein früher Lauf hat versehentlich vier Engine-Pools zugleich geöffnet (bis 64 Fäden); behoben, jetzt ein Pool je Lauf.

## Prüfung

`node --test tests/*.test.mjs`: 424 bestanden, 0 fehlgeschlagen. `node tools/check.mjs`: alles in Ordnung (3 Hinweise, nicht aus LB).

## Datenvertrag für LB.2 und LB.3

- `tools/begleiter.mjs` importiert `epd()`, `region()`, `ueblich()` und `KONST` aus `begleiter.js` und rechnet sie nicht
  nach. Passen die Schlüssel nicht, liefert `eintrag()` immer null, und die Tests mit Vorlage bleiben trotzdem grün.
- `linie`: Züge abwechselnd ab dem eigenen Zug (eigener Zug, häufigste Antwort, eigener Zug, …), höchstens
  2·`LINIE_EIGENE`−1 = 5 Halbzüge, als Folge spielbar; `zug` = `linie[0]`. Bei Einträgen mit `x`: Anfang der Hauptvariante von Stockfish.
- `begleiter.json` = `{v, aufbau, deckung:{zuege, partien}, e:{epd: Eintrag}}`; `begleiter-wert.json` = `{epd: {t, l:[[san, cp, pv?]], z?, c?, f, b?}}` (`pv`, `c` nur bei Stellungen mit `x`).
- LB.3 prüft: jeder Schlüssel ohne `x` führt über `G.idx` zu einem Knoten in `G.region`, jeder mit `x` hat keinen Knoten und
  einen Vorgänger (Gegnerknoten der Region, Kante ohne Ziel); Weiß am Zug, Halbzug ≤ 16; jeder Schlüssel in `k` ist ein legaler
  Zug aus einem Vorgängerknoten im Baum (auch über eine Kante ohne Ziel), der zu dieser EPD führt, und `u` gleicht `ueblich()`
  dieses Vorgängers.

## Nächster Schritt

LB ist fertig. Für GL.2 bereit (Einträge mit `x` und die zehn neuen Gruppen besonders prüfen). Die Erweiterung des Baums über
`tools/repertoire.py` macht der Integrator mit der Liste oben. Danach werden aus Einträgen mit `x` Baumeinträge. Dafür
`node tools/begleiter.mjs` neu laufen lassen.

**Die Erweiterung des Baums und die Neuerzeugung des Begleiters gehören in dieselbe Scheibe, sonst wird das Gate rot.** Gründe:
- Ein neuer Lauf von `tools/repertoire.py` vergibt neue Knoten-IDs, `r.id` passt dann nicht mehr (Test „Schlüssel = EPD …“).
- Frühere Schlüssel mit `x` werden zu Knoten, der Test meldet dann „x, aber im Baum“.
- `node tools/begleiter.mjs` muss mit Stockfish laufen, weil neue Baumstellungen Werte mit Tiefe 18 bzw. 20 brauchen.
- Das Werkzeug kann mit „Ohne passende Notiz“ abbrechen. Oder eine frühere x-Stellung bekommt jetzt eine andere erste Gruppe.
  Dann die Notizen anpassen und die Liste „Feste Sätze“ in `docs/begleiter.md` nachziehen; der Doku-Test verlangt das.
