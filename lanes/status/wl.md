# Spur WL – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `wl`

## Fortschritt

WL.1 fertig (1 von 3). Gate grün: `node --test tests/*.test.mjs` 515 von 515, `node tools/check.mjs` in Ordnung
(3 Hinweise, schon auf `main`).

## WL.1: `widerlegung.js`

- Reines Modul ohne DOM und ohne eigene Rechnung. Die Rechenfunktion `rechne(fen)` liefert `[{cp, pv:[zug…], depth?}]`
  (auch als Promise), also genau das Format von `analyse` in `engine.js` und `tools/engine.mjs`: cp aus Sicht der
  Seite am Zug, Matt = ±(10000-10n), Züge als UCI oder SAN. Jeder Zug jeder Zeile wird mit chess.js geprüft; ein
  falscher Stub fällt mit einer Fehlermeldung auf.
- `folge(start, rechne)` ab der Stellung nach dem falschen Zug, `widerlegung(fen, falsch, rechne)` ab der Stellung davor
  (dazu `falsch` und „Deshalb war … ein Fehler.“). Ein Aufruf von `rechne` je Stellung der Folge.
- Ende nach einem Zug des Angreifers, der matt setzt oder Material gegenüber dem Start gewinnt, das der beste Zug des
  Verteidigers nicht zurückschlägt (wie `gain` in `explain.js`). Im Pflichtfall endet die Folge darum nicht bei Txg6.
- **Lesart 1, Länge:** PLAN.md sagt „bis zu sechs Halbzüge“, der Pflichtfall Tg4 Kf7 h7 Sg6+ Txg6 Kxg6 h8D hat sieben.
  `K.FOLGE_MAX = 7`: der erste Zug der Widerlegung und bis zu sechs weitere. Der Pflichtfall gilt.
- Bausteine mit Prüfung gegen das Brett: `matt`, `schach`, `schlaegt`, `umwandlung`, `drohtMatt`, `drohtUmwandlung`
  (Nullzug), `fesselt` (an König oder wertvollere Figur), `sperrt` (stiller Turm- oder Damenzug, König auf der
  Nachbarlinie, jedes Feld der Linie neben ihm angegriffen), `greift` (Regel aus `begleiter.js`; Bauern nur, wenn sonst
  nichts zu sagen ist), `vor` (nur Rückfall beim Angreifer). Höchstens drei je Satz.
- **Lesart 2, Erzwungen:** in dieser Reihenfolge `einziger` (einziger legaler Zug), `verlust` (jeder andere Zug mindestens
  150 cp schlechter; nicht, wenn der Zug selbst ins Matt führt), `verlustMatt` (jeder andere Zug führt zum Matt),
  `drohung` (nach jeder Antwort spielt der Angreifer denselben Zug; geprüft an der Hauptzeile jeder Antwort aus
  derselben MultiPV-Rechnung, also ohne einen Aufruf je Antwort, beim gespielten Zug am nächsten Zug der Folge),
  sonst `beste`. Verlust und Drohung brauchen eine Zeile für jeden legalen Zug; fehlt einer, gilt „beste Verteidigung“.
- Gleich gute Züge des Angreifers: höchstens 30 cp hinter dem besten (bei Matt nur gleich schnelles Matt) stehen als
  „Ebenso gut: Rg5, Rg1, Rg3.“ hinter dem Satz.
- Ergebnis nur aus dem Material: `matt`, `umwandlung` (mit Bilanz in Bauern), `dame`, `turm`, `qualitaet`, `figur`,
  `bauern`, `nichts`; getauschte Steine gleicher Art fallen heraus („Weiß gewinnt die Dame für einen Turm.“).
- `pruefeFolge(W, wert)` prüft eine fertige Folge gegen Brett und gespeicherte Werte (Grundlage für WL.2).
- Tests (`tests/widerlegung.test.mjs`, 13): Pflichtfall in der Zugfolge aus PLAN.md mit nachgestellter Tabelle und
  zusätzlich mit echten Werten, Gabel (mit unparierbarer Drohung), Fesselung (beste Verteidigung), Matt in zwei (mit
  einzigem legalem Zug), Regeln einzeln, Ergebnisarten, Abbruch, Prüfung findet Fälschungen, Sprache.
  Echte Werte: natives Stockfish, Tiefe 18, MultiPV über alle Züge, eingefroren in `tests/widerlegung-faelle.mjs`.
- Befund: Mit echten Werten spielt Stockfish im Pflichtfall Tg4 Ke7 h7 Sfe6 h8D (Kf7 liegt 1 cp dahinter); auch diese
  Folge endet mit der Umwandlung, und Tg5, Tg1, Tg3 stehen als gleich gut daneben.

## Nächster Schritt

WL.2: `tools/widerlegung.mjs` – 40 falsche erste Züge aus Lichess-Aufgaben (`$HOME/.local/share/schachcoach/puzzle.csv`,
Spalten PuzzleId,FEN,Moves,…; Stellung = FEN nach Moves[0], Lernender am Zug, richtiger Zug = Moves[1]). Falscher Zug:
naheliegend, aber nicht der Lösungszug und mindestens 150 cp schlechter (z. B. der zweitbeste Zug oder ein Schlagzug).
Mit nativem Stockfish (`STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 16 Fäden, Tiefe ≥ 18, MultiPV über alle Züge)
`widerlegung()` rechnen, je Fall die Werte aller Stellungen in `widerlegung-wert.json` speichern. Test
`tests/widerlegung-daten.test.mjs`: jede Folge besteht `pruefeFolge` gegen die gespeicherten Werte, rechnet nichts neu.

## Für den Einbau (BE.9)

- Aufruf: `await widerlegung(fen, falsch, fen=>analyse(fen,{ms:1000,multi:99}))` oder mit `depth:14`. Wirft `analyse`
  (Zeit um), liefert das Modul die bisherigen Schritte mit `fertig:false` und dem Satz `FEST.offen`.
- Neue feste Sätze in `FEST` sind noch nicht in `saetze.js` und nicht vertont (gehört zu BE.9 und zur Stimme).
