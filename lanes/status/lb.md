# Spur LB – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `lb` · bereit: `09719ea`

## Fortschritt

LB.1 und LB.3 fertig, LB.2 gebaut, Abnahme offen (Deckung unter 90 %, wartet auf den Baum). 2 von 5 abgehakt.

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

## LB.2: `tools/begleiter.mjs` (gebaut, Häkchen offen)

- `node tools/begleiter.mjs` erzeugt `begleiter.json` (90 Einträge, 39,7 kB, 29 Drohungen) und `begleiter-wert.json`. Fehlende Werte
  rechnet es mit `$HOME/.local/bin/stockfish` (ein Pool, 4 × 4 Fäden), `--ohne-engine` bricht stattdessen ab. Ein zweiter Lauf
  ergibt dieselben Dateien. Das Gate rechnet nichts.
- Einträge nur für eigene Stellungen **im Baum** (Region, Weiß am Zug, Halbzug ≤ 16). Für Gegnerzüge ohne Stellung im Baum gibt es
  keinen Eintrag: Der Begleiter soll außerhalb des Baums schweigen (BE.3), und `repertoire.json` ist für LB nur zum Lesen da.
- `zug`: Baumzug, solange er höchstens 25 cp hinter dem besten liegt (Tiefe 18, in Lücken 20, MultiPV 8). Liegt er weiter
  zurück, entscheidet eine Rechnung mit Tiefe 22 (`KONST.TIEFE_BESTAETIGUNG`, Feld `b` in `begleiter-wert.json`).
  `linie`: eigener Zug und häufigste Antwort im Wechsel, höchstens 5 Halbzüge, endet mit eigenem Zug; nach einem ersetzten Zug
  endet sie dort.
- `k[san]`: je eingehender Gegnerkante im Baum (auch Zugumstellungen), SAN von chess.js. `u` = `ueblich(Vorgänger)`, `er` =
  `bausteine(fen, san, [linie[1], linie[3]])`.
- Neu in `begleiter.js`: `brett`, `angriffe`, `angreifer`, `nullzug`, `bausteine`, `pruefe`, `WERT`. Bausteine: `a` greift an
  (neu angegriffene Einheit: Schach, gleich- oder höherwertige Figur, zu wenig gedeckt, Bauer unter Figurendruck),
  `o` öffnet (letzter Bauer verlässt die Linie), `f` gibt frei (nur Läufer und Dame), `v` bereitet vor (Folgezug wird nach einem
  Freizug legal oder ist jetzt gestützt; Kandidaten: Rochaden und die Antworten der Linie).
- `droht`: Freizug (Seite tauschen, en passant streichen, nicht im Schach). Kosten = Wert der Stellung − Wert nach dem Freizug
  (Sicht von Weiß), nur ab 150 cp; `z` = erste drei Halbzüge der Hauptvariante nach dem Freizug.
- `gegnerplan`/`plaene` aus `tools/begleiter-notizen.json`: 23 Brettmuster (erste passende Gruppe gilt), je ein Satz, Lektionen
  `london-*` und `plaene-london-*`. Fehlt für eine Stellung ein Muster, bricht das Werkzeug ab.
- `gang()`: `soll` ist jetzt der Zug des Eintrags, sonst der Baumzug; der ersetzte Baumzug gilt als `alternative`.
- Tests: `tests/begleiter-daten.test.mjs` (6 Tests: Bausteine an Hand geprüften Stellungen, Schlüssel und Region, Gegnerzüge
  ab 5 % mit Stellung im Baum, Zug und Linie samt Verlust und Vorgängern, Eintrag über das Modul, Notizen) und ein neuer Test in
  `tests/begleiter.test.mjs` (ersetzter Baumzug).

### Deckung (Abnahme LB.2 nicht erfüllt)

Partien fließen von der Wurzel durch den Baum (eigener Zug ganz, Gegnerzüge nach Anteil; bei Summe über 1 normiert).
- je Gegnerentscheidung in der Region, gewichtet nach Ankunft: **78,7 %** führen in eine Stellung mit Eintrag;
- je Partie (Region betreten und bis Halbzug 16 in Stellungen mit Eintrag geblieben): **48,7 %**.
Beide Werte stehen in `begleiter.json` unter `deckung`. Alle Gegnerzüge ab 5 %, deren Stellung im Baum steht, haben einen
Eintrag. **79 Gegnerzüge ab 5 % haben aber keine Stellung im Baum.** Die Lücken bilden einen langen Schwanz (je etwa 0,2 bis
0,3 % der Region): Für 90 % je Entscheidung wären 54 Erweiterungen nötig, 90 % je Partie sind allein mit den aufgeführten Zügen
nicht erreichbar. Die 25 größten Lücken (Anteil an der Region, in Klammern der Anteil des Zugs):

- 0.3 % d4 e6 Bf4 c5 e3 cxd4 exd4 d5 (16 %)
- 0.3 % d4 d5 Bf4 Nf6 e3 c5 c3 Qb6 Qb3 Nc6 (70 %)
- 0.3 % d4 d5 Bf4 e6 e3 c5 Nf3 cxd4 exd4 Bd6 (11 %)
- 0.3 % d4 d5 Bf4 c5 e3 cxd4 exd4 Bf5 (14 %)
- 0.3 % d4 d5 Bf4 c5 e3 cxd4 exd4 Nf6 (14 %)
- 0.3 % d4 d5 Bf4 c5 e3 cxd4 exd4 Nc6 c3 Bf5 Qb3 Qb6 (39 %)
- 0.3 % d4 d5 Bf4 e6 e3 c5 Nf3 Nc6 c3 Bd6 Bg3 Nge7 (75 %)
- 0.3 % d4 d5 Bf4 e6 e3 c5 Nf3 Nc6 c3 Nge7 (5 %)
- 0.3 % d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nf3 Qb6 Qb3 c4 Qc2 Bf5 Qc1 e6 (47 %)
- 0.3 % d4 d5 Bf4 e6 e3 c5 Nf3 c4 c3 Nf6 (17 %)
- 0.3 % d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nf3 Bf5 (11 %)
- 0.3 % d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Nh5 Bg3 Qb6 (19 %)
- 0.2 % d4 d5 Bf4 c5 e3 Nc6 Nf3 a6 (6 %)
- 0.2 % d4 d5 Bf4 Nf6 e3 c5 c3 cxd4 exd4 Nc6 Bd3 Bg4 (51 %)
- 0.2 % d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 c4 (5 %)
- 0.2 % d4 d5 Bf4 c5 e3 Nc6 Nf3 Qb6 (6 %)
- 0.2 % d4 d5 Bf4 c5 e3 cxd4 exd4 Nc6 c3 f6 (18 %)
- 0.2 % d4 d5 Bf4 Nf6 e3 c5 c3 c4 (5 %)
- 0.2 % d4 d5 Bf4 c5 e3 Nc6 Nf3 Nf6 Nbd2 cxd4 (31 %)
- 0.2 % d4 e6 Bf4 c5 e3 cxd4 exd4 Qb6 (11 %)
- 0.2 % d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nf3 Qb6 Qb3 c4 Qc2 Bf5 Qc1 Nh5 (37 %)
- 0.2 % d4 Nf6 Bf4 c5 e3 cxd4 exd4 Qb6 (21 %)
- 0.2 % d4 d5 Bf4 e6 e3 c5 Nf3 c4 c3 Nc6 (14 %)
- 0.2 % d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Nh5 Bg3 Nxg3 hxg3 g6 (29 %)
- 0.2 % d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Qb6 Qb3 Bd7 (28 %)

Die volle Liste gibt `node tools/begleiter.mjs --ohne-engine` aus.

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

`node --test tests/*.test.mjs`: 391 bestanden, 0 fehlgeschlagen. `node tools/check.mjs`: alles in Ordnung (3 Hinweise, nicht aus LB).

## Datenvertrag für LB.2 und LB.3

- `tools/begleiter.mjs` importiert `epd()`, `region()`, `ueblich()` und `KONST` aus `begleiter.js` und rechnet sie nicht
  nach. Passen die Schlüssel nicht, liefert `eintrag()` immer null, und die Tests mit Vorlage bleiben trotzdem grün.
- `linie`: Züge abwechselnd ab dem eigenen Zug (eigener Zug, häufigste Antwort, eigener Zug, …), höchstens
  2·`LINIE_EIGENE`−1 = 5 Halbzüge, als Folge spielbar; `zug` = `linie[0]`.
- `begleiter.json` = `{v, aufbau, deckung:{zuege, partien}, e:{epd: Eintrag}}`; `begleiter-wert.json` = `{epd: {t, l:[[san, cp]], z?, f, b?}}`.
- LB.3 prüft: jeder Schlüssel führt über `G.idx` zu einem Knoten in `G.region`, Weiß am Zug, Halbzug ≤ 16; jeder
  Schlüssel in `k` ist ein legaler Zug aus einem Vorgängerknoten im Baum, der zu dieser EPD führt, und `u` gleicht
  `ueblich()` dieses Vorgängers.

## Nächster Schritt

LB.4 (nicht blockiert): Die neun Einträge mit `lu` (Lücke …Db6) stehen in `begleiter-wert.json` schon mit Tiefe 20 (einer mit 22).
Im Test (`tests/begleiter*.mjs`) festhalten: jeder `lu`-Eintrag hat Wert mit `t` ≥ 20 und höchstens 25 cp Verlust. Dann den eigenen
Zug je Lücke mit den vier Lektionen zu …Db6 vergleichen (`london-c3-db6`, `london-b2`, `london-modern`, `london-queen-trap` in
`lessons/`), Widersprüche hier unter Befunde (z. B. Db3 gegen Dc2), danach LB.4 abhaken.
LB.2 abhaken, sobald der Baum in der Region erweitert ist und die Deckung 90 % erreicht (Werkzeug neu laufen lassen).
