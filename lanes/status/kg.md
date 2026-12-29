# Spur KG – Kinder: Gegner, Aufgaben, Turnier

## Stand

- **KG.1 erledigt**: `kinder/gegner.js` mit acht Stärken. 1 bis 5 ohne Engine (ein Kind, das je Zug nur einen Teil von
  Schlag, Deckung, hängenden Figuren und Matt sieht; Vorlieben Schach, Angriff, Figuren heraus, ab 3 Rochade), 6 bis 8
  wählen aus MultiPV-Kandidaten von `rechne` (Tiefe 2, 3, 5) mit Streuung und gelegentlichem Kinderzug, ohne gedrosselte
  Engine. Geschenkregel über ein `gedaechtnis` je Partie, „geschenkt“ nach Abtausch oder nach der besten Antwort des
  Gegners (zwei Halbzüge, im Schach alle Antworten). `anpassen(staerke, ergebnis)` mit einem Ergebnis je Partie (die
  Stärke trägt den ersten Sieg als +0,25 mit) oder mit einer Liste.
- Turnier vorab (`tests/kg-turnier.mjs`, 7 Paare × 200 Partien, 11 min): Sieg der stärkeren Seite 71,0 / 77,5 / 75,5 /
  73,5 / 74,5 / 67,0 / 80,5 % (2–1 … 8–7), 0 Verstöße gegen die Geschenkregel, Rochade ab Stärke 3 in 59 bis 92 %.
- Unabhängige Messung (`--messung 40`, Stockfish Tiefe 10, gegen Stärke 4, nur offene Stellungen): mittlerer Verlust
  224 / 193 / 173 / 147 / 133 / 67 / 53 / 42 Hundertstel, grobe Fehler je Zug 0,255 … 0,013. Erste Fassung von 6–8
  (Tiefe 4–8) war viel zu stark (Stärke 8: 13 Hundertstel) und ist ersetzt. Doppelgeschenke nach der Engine bis
  Stärke 5 in 2 bis 6 von 40 Partien. Durchsicht von 42 Partien (Stärke 3–5): fünf Stellen, alle tiefer als zwei
  Halbzüge (Freibauer 2×, Mattnetz 1×, Drohung mit teurem Ausweichen 2×), keine Fesselungs- oder Abtauschlücke.
- Antwortzeit auf dem Handy ist nicht gemessen (PC: höchstens etwa 70 ms); gehört zu KZ.7 (Browser 390×800).
- Ergebnisse in `tests/kg-turnier-ergebnis.mjs` und `tests/kg-messung-ergebnis.mjs`, Tabellen in `docs/kinder-gegner.md`;
  `tests/kg-gegner.test.mjs` prüft die Zahlen, rechnet aber nichts. Antwortzeit Stärke 1–5 in Node höchstens etwa 70 ms
  (Zwei-Halbzug-Rechnung über `_moves/_makeMove/_undoMove` von chess.js).

## Annahmen (ohne Rückfrage getroffen)

- `zug` liefert bis Stärke 5 sofort einen UCI-String, ab 6 mit `rechne` ein Promise: Aufrufer immer `await`.
- `rechne(fen, {multi, depth})` hat die Form von `analyse()` aus `engine.js` (`[{cp, pv}]`), in der App
  `(fen, o) => analyse(fen, {...o, bg: true})`.
- Zusätzlicher optionaler Parameter `gedaechtnis` (ein Objekt je Partie), weil „nie mehr als eine geschenkte Figur in vier
  Zügen“ aus der FEN allein nicht zu prüfen ist.
- `anpassen(staerke, ergebnis)` wie in der Schnittstelle; die zurückgegebene Stärke kann ±0,25 tragen, zug und Anzeige runden.
- „Gewinnt mindestens 60 %“ = echte Siege durch Matt; 300 Halbzüge Grenze, keine Wertung nach Material.
- „Etwa Vereinsanfänger“ = Stärke 8 übersieht noch Figuren, aber selten (gemessen, siehe oben); keine Wertungszahl.

## Nächster Schritt

KG.2 `warnung(fen, uci)` in `kinder/gegner.js`: nur echte grobe Fehler (Figur ungedeckt eingestellt, Dame angegriffen,
Matt in einem Zug zugelassen), höchstens dreimal je Partie (Zähler über ein Gedächtnis wie bei `zug`), Grund statt
besserem Zug; Rückgabe `{art, felder, text:{k8, …}}`. Baustein: `einschaetzen(fen)` liefert schon Verlust nach Abtausch.
