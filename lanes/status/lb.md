# Spur LB – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `lb`

## Fortschritt

LB.1 fertig (1 von 5).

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

## Befunde

- Im Baum gibt es keinen Zweig `a`, der nicht auch unter `e.ok` steht (nur 1.e4 an der Wurzel); die Art `zweig` tritt
  deshalb derzeit nicht auf.
- Der häufigste Weg nach 1.d4 d5 2.Lf4 ist …Sc6 (31 %); …c5 hat 4 %.

## Prüfung

`node --test tests/*.test.mjs`: 329 bestanden, 0 fehlgeschlagen. `node tools/check.mjs`: alles in Ordnung.

## Datenvertrag für LB.2 und LB.3

- `tools/begleiter.mjs` importiert `epd()`, `region()`, `ueblich()` und `KONST` aus `begleiter.js` und rechnet sie nicht
  nach. Passen die Schlüssel nicht, liefert `eintrag()` immer null, und die Tests mit Vorlage bleiben trotzdem grün.
- `linie`: Züge abwechselnd ab dem eigenen Zug (eigener Zug, häufigste Antwort, eigener Zug, …), höchstens
  2·`LINIE_EIGENE`−1 = 5 Halbzüge, als Folge spielbar; `zug` = `linie[0]`.
- LB.3 prüft: jeder Schlüssel führt über `G.idx` zu einem Knoten in `G.region`, Weiß am Zug, Halbzug ≤ 16; jeder
  Schlüssel in `k` ist ein legaler Zug aus einem Vorgängerknoten im Baum, der zu dieser EPD führt, und `u` gleicht
  `ueblich()` dieses Vorgängers.

## Nächster Schritt

LB.2: `tools/begleiter.mjs` und `tools/begleiter-notizen.json`. Region aus `Bg.region(B, AUFBAUTEN[0])`, Einträge je
eigener Stellung (Weiß am Zug, Halbzug ≤ 16) mit `zug`/`linie` aus dem Baum, `ueblich` je eingehendem Gegnerzug,
Bausteine für `erkennen` (greift an, gibt frei, öffnet, bereitet vor) mit Prüffunktion gegen das Brett im Modul,
`droht` über Freizug mit Stockfish (`$HOME/.local/bin/stockfish`, Tiefe ≥ 18, höchstens 16 Fäden) nach
`begleiter-wert.json`; Deckung ≥ 90 % und jeder Gegnerzug ≥ 5 % prüfen; Datei < 150 kB.
