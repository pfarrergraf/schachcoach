# Spur KG – Kinder: Gegner, Aufgaben, Turnier

## Stand

- **KG.1 erledigt**: `kinder/gegner.js` mit acht Stärken. 1 bis 5 ohne Engine (ein Kind, das je Zug nur einen Teil von
  Schlag, Deckung, hängenden Figuren und Matt sieht; Vorlieben Schach, Angriff, Figuren heraus, ab 3 Rochade), 6 bis 8
  wählen aus MultiPV-Kandidaten von `rechne` mit Streuung und gelegentlichem Kinderzug, ohne gedrosselte Engine.
  Geschenkregel über ein `gedaechtnis` je Partie (ohne Gedächtnis gar keine vermeidbaren Geschenke). `anpassen` nach
  zwei Siegen bzw. zwei Niederlagen seit der letzten Änderung.
- Turnier vorab (`tests/kg-turnier.mjs`, 7 Paare × 200 Partien, 393 s, Stockfish 1 Faden je Arbeiter, 8 Arbeiter):
  Sieg der stärkeren Seite 70,5 / 70,0 / 78,5 / 84,5 / 94,5 / 71,5 / 82,0 % (2–1 … 8–7), 0 Verstöße gegen die
  Geschenkregel, Rochade ab Stärke 3 in 53 bis 96 % der Partien. Ergebnis in `tests/kg-turnier-ergebnis.mjs`, Tabelle in
  `docs/kinder-gegner.md`; `tests/kg-gegner.test.mjs` prüft die Zahlen, rechnet aber nichts.

## Annahmen (ohne Rückfrage getroffen)

- `zug` liefert bis Stärke 5 sofort einen UCI-String, ab 6 mit `rechne` ein Promise: Aufrufer immer `await`.
- `rechne(fen, {multi, depth})` hat die Form von `analyse()` aus `engine.js` (`[{cp, pv}]`), in der App
  `(fen, o) => analyse(fen, {...o, bg: true})`.
- Zusätzlicher optionaler Parameter `gedaechtnis` (ein Objekt je Partie), weil „nie mehr als eine geschenkte Figur in vier
  Zügen“ aus der FEN allein nicht zu prüfen ist.
- `anpassen(staerke, ergebnisse)`: `ergebnisse` ist die Liste seit der letzten Änderung (aus Sicht des Kindes).
- „Gewinnt mindestens 60 %“ = echte Siege durch Matt; 300 Halbzüge Grenze, keine Wertung nach Material.

## Nächster Schritt

KG.2 `warnung(fen, uci)` in `kinder/gegner.js`: nur echte grobe Fehler (Figur ungedeckt eingestellt, Dame angegriffen,
Matt in einem Zug zugelassen), höchstens dreimal je Partie (Zähler über ein Gedächtnis wie bei `zug`), Grund statt
besserem Zug; Rückgabe `{art, felder, text:{k8, …}}`. Baustein: `einschaetzen(fen)` liefert schon Verlust nach Abtausch.
