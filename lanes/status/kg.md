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

- **KG.2 erledigt**: `warnung(fen, uci, {gedaechtnis})` in `kinder/gegner.js` → `null` oder `{art: matt|dame|figur,
  felder, text:{k8, k5}}`. Nur ein Halbzug weit (keine Gabeln), nur vermeidbar (ein anderer Zug ohne Matt kostet zwei
  Einheiten weniger), Angriffe gefesselter Figuren und Schläge, die ein Matt erlauben, zählen nicht; Bauern nie.
  Höchstens drei je Partie, dieselbe Frage zählt nicht neu. 21 feste Sätze ohne Felder, Tests `tests/kg-warnung.test.mjs`
  (auch: in Kinderpartien stimmt jede Warnung am Brett). Etwa 15 ms je Frage.

- **KG.3 erledigt**: `tools/kinder-aufgaben.mjs` → `kinder/aufgaben.json` (104 kB), je Thema `matt1 ungedeckt gabel
  fesselung spiess abzug grundreihe schaefermatt` 150 Aufgaben, Schwierigkeit 1..5 in Fünfteln (je 30), innerhalb einer
  Stufe wenige Figuren zuerst (mittlere Figurenzahl Stufe 1 → 5 etwa 9 → 23; Schäfermatt immer volles Brett). Filter:
  Wertung 400–1000, RD ≤ 90, Beliebtheit ≥ 85, ≥ 200 Mal gespielt, höchstens zwei Züge des Kindes; jede Aufgabe genau
  einem Thema (Vorrang schaefermatt, grundreihe, matt1, abzug, spiess, fesselung, gabel, ungedeckt; Taktik ohne Matt).
  Auswahl reihum über 5 Wertungsstufen × 5 Figurenbänder, damit nicht nur Endspiele mit drei Figuren kommen.
  Eindeutigkeit: chess.js (genau ein Mattzug am Ende) und Stockfish (MultiPV 2, Tiefe 18, 8 Fäden, nice 15) für jeden
  Zug des Kindes: bester Zug = Lösung, zweiter setzt nicht matt bzw. ≥ 200 cp schlechter. Je Thema 160 geprüft, 150
  behalten (Lichess-Aufgaben sind schon fast immer eindeutig). Bei Taktik muss der letzte Zug des Kindes schlagen,
  Schach geben oder umwandeln (sonst kamen stille Königszüge im Endspiel, die mit dem Thema nichts zu tun haben). Lauf etwa 5 min:
  `STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/kinder-aufgaben.mjs`. Gate-Test `tests/kg-aufgaben.test.mjs`
  ohne Engine und ohne CSV. Lizenzzeile in `docs/lizenzen.md` (Lichess-Aufgaben, CC0).

- **KG.4 erledigt**: `kinder/turnier.js` exportiert `REGELN`, neun Lektionen der Stufe 6 in der Form von
  `kinder/stufen/<n>.json` (`.l`), also `S.laden(6, {l: REGELN})`: uhr-1 Schachuhr und Zeitregel, beruehrt-1 berührt –
  geführt (auch Rochade: König zuerst), beruehrt-2 unmöglicher Zug und Schiedsrichter, notation-1/2 Aufschreiben mit
  Übung am Brett in beide Richtungen (Zettel lesen und Zug nachspielen, `ziel` SAN von chess.js; Zug sehen und
  die Schreibweise wählen), uhr-1 zeigt die Zeitregel mit K+D gegen K (der Gegner kann nicht matt setzen); remis-1 Patt und zu wenig Material, remis-2
  Remis anbieten und dreifache Wiederholung, ruhe-1 Ruhe vor dem Zug und Spielsaal, ruhe-2 Hand geben, Streit, nach einer
  Niederlage. 67 Schritte, kein `spiel` (lauf.js läuft ohne). „Frag vor dem Turnier nach“ bei Bedenkzeit, unmöglichem
  Zug, Mitschreiben im Schnellschach, frühem Remisangebot, Handy. `tests/kg-regeln.test.mjs`: Form wie kl-stufen,
  Sprachregeln wie KL, jede mit chess.js prüfbare Lösung über das Feld `regel` (lektionen() entfernt es) nachgerechnet.

- **KG.5 erledigt**: `plan({heute, turnier, minuten, stand})` in `kinder/turnier.js` → `[{tag, bausteine:[{typ, thema,
  minuten}]}]`, von heute bis zum Tag vor dem Turnier, `[]` bei vorbei oder kaputtem Datum; Minuten 10/15/20 (sonst 15).
  Rein und fest (UTC, keine Uhrzeit): die Woche hängt am Turniertag (`rest % 7`: 2 frei, 0 und 5 Partie mit Uhr ab vier
  Wochen vorher und erst nach der Uhr-Lektion, 6 Rätsel, sonst neue Lektion), davor fünf Minuten Wiederholung oder
  Turnierwissen (`regeln`, fünf Minuten je Lektion aus `REGELN` in deren Reihenfolge, alle neun vor der letzten Woche;
  reichen die Plätze nicht, ein zweiter Block statt Teilen der Lektion). Mehrere Bausteine eines Themas am selben Tag
  werden zusammengelegt (`minuten/5` = Zahl der Lektionen).
  Letzte Woche fünf Minuten kürzer ohne Neues, am Tag davor `leicht` (höchstens 10 min). Lektionen in der Reihenfolge der
  App ab `stand.stufe`, mit geladenen Stufen je Lektion, sonst je Thema (fertig = `<thema>-<n>` in `stand.fertig`);
  Rätselthemen nur aus `kinder/aufgaben.json` und erst nach der letzten Lektion des Themas. Aufholen ohne Druck: fehlende
  Tage kürzen nur neue Lektionen am Ende; nach drei Tagen ohne `stand.zeit` vor heute ein leichter Wiedereinstieg
  (10 min: Wiederholung oder Turnierwissen, dann Leichtes; bleibt den ganzen Tag gleich). Lektionen je Thema, solange
  die Stufen nicht geladen sind; danach je Lektion (der Plan wird dann genauer, nicht anders gebaut). Übt das
  Kind wie geplant (eine Lektion je Baustein), ist der Plan von morgen gleich dem Rest von heute (Test über alle vier Termine). `typ` nur aus `TYP` in
  `kinder/ansicht.js`. Tests `tests/kg-plan.test.mjs` (14/30/61/92 Tage × vier Stände, Grenzfälle, Aufholen,
  geladene Stufen). Weil `turnierPlan()` in ansicht.js jetzt `plan` nimmt, läuft auch kz6 damit (grün).

## Annahmen (ohne Rückfrage getroffen)

- `zug` liefert bis Stärke 5 sofort einen UCI-String, ab 6 mit `rechne` ein Promise: Aufrufer immer `await`.
- `rechne(fen, {multi, depth})` hat die Form von `analyse()` aus `engine.js` (`[{cp, pv}]`), in der App
  `(fen, o) => analyse(fen, {...o, bg: true})`.
- Zusätzlicher optionaler Parameter `gedaechtnis` (ein Objekt je Partie), weil „nie mehr als eine geschenkte Figur in vier
  Zügen“ aus der FEN allein nicht zu prüfen ist.
- `warnung` bekommt als dritten, optionalen Parameter `{gedaechtnis}` (ein eigenes Objekt je Partie für das Kind), weil
  „höchstens dreimal je Partie“ aus der FEN allein nicht zu prüfen ist. Zieht das Kind nach der Warnung trotzdem, fragt
  die App nicht neu (eine neue Frage bekäme dieselbe Antwort).
- `anpassen(staerke, ergebnis)` wie in der Schnittstelle; die zurückgegebene Stärke kann ±0,25 tragen, zug und Anzeige runden.
- „Gewinnt mindestens 60 %“ = echte Siege durch Matt; 300 Halbzüge Grenze, keine Wertung nach Material.
- `kinder/aufgaben.json`: `fen` und `zuege` wie `puzzles.json` (Lichess-Form): `fen` ist die Stellung vor dem Zug des
  Gegners, `zuege` (UCI, Leerzeichen) beginnt mit diesem Zug; das Kind zieht `zuege[1]` und ggf. `zuege[3]`. So kann die
  Kinderansicht den Zug des Gegners zeigen und dieselbe Logik wie die Aufgaben der App nehmen.
- „Etwa Vereinsanfänger“ = Stärke 8 übersieht noch Figuren, aber selten (gemessen, siehe oben); keine Wertungszahl.

## Nächster Schritt

KG.6 `docs/kinder-gegner.md`: Aufbau, gemessene Stärken, Quellen, Zahl der festen Sätze. Tabellen (Turnier, Messung)
stehen schon dort; prüfen gegen `tests/kg-turnier-ergebnis.mjs`/`tests/kg-messung-ergebnis.mjs`, ergänzen um Aufbau von
`gegner.js` (Stärken 1–5 ohne Engine, 6–8 mit `rechne`), `warnung` (21 feste Sätze), Aufgaben (Quelle Lichess CC0,
Filter, Eindeutigkeit), `REGELN` (Quelle FIDE-Regeln in eigenen Worten) und `plan`. Nichts neu rechnen. Danach `done: true`.
