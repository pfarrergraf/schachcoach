# Spur BS – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `bs`

## Fortschritt

BS.1 und BS.2 fertig (2 von 5). BS.2 mit 30 je Klasse, nach Bändern ausgeglichen, nach der Entscheidung zu bs-q1.

## BS.1: `blickschule.js`

- Eingabe: Aufgabe `{id, fen, zug, k}` (fen = Stellung **vor** dem Gegnerzug, zug in SAN, k = Klasse) und Wert
  `{t, e, fz, dz:[uci], z:{uci:[cp, antwortUci]}, st?}` aus Sicht des Lernenden: `e` bester Zug, `fz` Kosten des
  Freizugs (e minus Bewertung nach Passen), `dz` Züge, mit denen der Gegner nach dem Freizug die Drohung ausführt,
  `z` je eigener Zug Bewertung und beste Antwort, `st` bester Zug ist stille Drohung. Im Schach: `fz` null.
- Schritt 1 `veraendert(fen, zug)`: nur chess.js, Vergleich der Angriffe aller 64 Felder vor und nach dem Zug.
  `greift`, `offen` (Abzug), `deckt_nicht`, `ungedeckt` (ohne Könige), `fesselt` (Röntgenblick, neue Fesselungen),
  `mir_offen`; `felder` = Antwort zum Antippen (neu angegriffene eigene Figuren und ungedeckte gegnerische, die ich
  angreife), `auch` = darf zusätzlich genannt werden. Rochade (Turm zählt als gezogen), en passant, Umwandlung.
- Schritt 2 `droht`: ab `K.DROHT_CP` (150) droht etwas; im Schach droht das Schlagen des Königs (Antwort `schach`
  oder Zug des Schach gebenden Steins). Schritt 3 `kann`: Schachs und Schlagzüge, `chance` nach 13.1.
  Schritt 4 `kontrolle`: Verlust, ab `K.FEHLER_CP` (200) Fehler mit Widerlegung.
- `werte(A, n, antwort)` je Schritt, `fehlerSchritt` für Form F, `klasse(fen, wert)` nach 13.1.
- Test `tests/blickschule.test.mjs`: 30 Stellungen mit Abzug, Fesselung, en passant (für Gegner und Lernenden),
  Umwandlung und Unterverwandlung, Rochade kurz und lang, Schach, Schlagzug, ruhiger Zug. Vier meiner Handwerte
  waren falsch (Lb5+ übersehen, Lb2 deckt g7 weiter, Lf1 sieht a6); korrigiert nach Nachprüfen am Brett.

## BS.2: `tools/blickschule.mjs`

- Aufruf: `STOCKFISH=$HOME/.local/bin/stockfish BS_GRUPPE=5000 node tools/blickschule.mjs` (rund 15 min ohne
  Zwischenspeicher, 80 s mit). Zwischenspeicher `/tmp/schachcoach-bs/cache.jsonl`, Bericht `/tmp/schachcoach-bs/bericht.json`.
- Quellen: Lichess-Aufgaben mit `fnv(id) % 8 == 3` (feste Teilmenge), je Themengruppe (halten = equality oder
  defensiveMove, eroeffnung, endspiel, mitte) höchstens 5000; jede Stellung der Lösung nach einem Zug ist Kandidat.
  Dazu `elite.json` (Züge ab 5 %) und `repertoire.json`. Ausgeschlossen: Kennungen, Stellungen und Partien
  (`GameUrl`) aus `puzzles.json` (8191 Partien), dazu `kontrast.json`/`pruef.json`, sobald es sie gibt. Eine Stellung je Partie.
- Stufen: Vorfilter Tiefe 12 (sortiert nur), Bestätigung Tiefe 20 (multi 3, Freizug multi 3, `st`), Auswahl, volle
  Werte (multi 99 über alle Züge, Widerlegungen), danach `klasse()` noch einmal; wer herausfällt, wird ersetzt.
- Wertformat erweitert: `z:{uci:[cp, antwort, ...]}`; weitere Antworten, nach denen der Fehlerzug immer noch
  mindestens `FEHLER_CP` verliert (aus multi 4 nach dem Zug). `kontrolle()` liefert `antworten`, `werte(…,4)` nimmt
  jede davon. `st` ist jetzt eine Zahl: Gewinn, wenn der Gegner nach dem stillen besten Zug passt; ab `K.STILL_CP`
  (150) stille Drohung. Neu in `K`: `STILL_CP`, `BAND_VIEL` (25), `BAND_WENIG` (14), `AUSGLEICH` (10); neu
  `band()`, `merkmale()`, `ausgleich()`. `t` = kleinste Tiefe aller Linien, die eine Bedingung tragen (Züge, Freizug, `st`).
- Kennung `bs-` + fnv(Stellung vor dem Zug und Zug) in Basis 36: bleibt beim Neuerzeugen für dieselbe Stellung gleich.
- `tests/blickschule-daten.test.mjs` liest nur die beiden Dateien: Anzahl (30, als Pilot 20 bis 30 mit Befund),
  Klasse aus den Werten, `t >= 20`, `z` deckt jeden legalen Zug, Widerlegung je Fehlerzug, Ausgleich, Trennung.

### Klasse `chance` nach bs-q1 (PLAN.md 13.1 berichtigt)

Vorher maß der Freizug gegen den besten Zug; die verpasste Chance zählte so als Drohung, chance gab es fast nur im
Endspiel (Band 1/2/3 = 0/0/61). Jetzt in `klasse()`: bester Zug mindestens `CHANCE_ABSTAND` (200) vor dem
zweitbesten und Schach, Schlagzug oder stille Drohung; es droht nichts, wenn `fz − (e0 − e1) < RUHIG_FREI` (80);
zweitbester Zug über `−CHANCE_ZWEIT` (neu, 150). Zwei Folgen, die aus „es droht nichts“ kommen:
- chance wird **vor** drohung geprüft. Sonst fiele jede chance mit `fz ≥ 200` und offener Stellung in drohung,
  obwohl der Freizug dort nur die verpasste Chance misst. Steht der zweitbeste Zug bei −150 oder tiefer, bleibt es
  drohung (ohne den besten Zug verloren); die Grenzen prüft der Klassentest.
- Schritt 2 in `aufgabe()`: für Klasse chance droht nichts (Grenze `Infinity`), sonst stünde dort bei `fz ≥ 150`
  eine Drohung. Der Datentest prüft je Aufgabe: Schritt 2 droht genau bei drohung, chance hat eine Chance in Schritt 3.

Lauf vom 28.12. (`lauf9.log`, 580 s mit Zwischenspeicher): Vorfilter ruhig 8360, chance 4209, drohung 3585 von
93 241 Kandidaten (9391 ausgeschlossene Partien). Bestätigt mit Tiefe 20 je Band 1/2/3: drohung 80/60/23,
chance 70/79/80, ruhig 60/11/29. Auswahl je Klasse 6/10/14 nach Bändern, drei Runden (6 ersetzt).
Abstand zwischen den Klassen: Schlagzug 6,7, Schach 10, Bänder 0/0/0 Punkte; kein Pilot. Arten der Chance:
9 Schlagzug, 11 Schach, 10 stille Drohung. Knapp ist ruhig in Band 2 (11 bestätigt).

### Restrisiko Trennung von PW

`tools/kontrast.mjs` gibt es noch nicht (auch nicht im Zweig `pw`), also keine Auswahlregel zum Ausschließen.
`blickschule.json` führt je Aufgabe `q` (`lichess:<Kennung>:<Halbzug>`) und `partie`; PW.3 muss diese Kennungen,
Partien und Stellungen ausschließen, sonst schlägt der Trennungstest von BS an, sobald `kontrast.json` auf `main` liegt.

## Prüfung

`node --test tests/*.test.mjs`: 402 bestanden. `node tools/check.mjs`: in Ordnung (16 Hinweise aus Lektionen, schon auf
`main`).

## Befunde

- BS.2 schließt `kontrast.json` und `pruef.json` aus, wenn vorhanden; der Trennungstest prüft sie nur dann.

## Nächster Schritt

BS.3: zwölf Folgen zum Zuschauen, vier je Klasse, mit Pfeilen; jeder Satz aus festen Bausteinen im Modul, gegen das
Brett geprüft (Test). Stellungen aus `blickschule.json` (über `id`, bleibt beim Neuerzeugen gleich). Danach BS.4
(Stufen, Bestehen, Kompetenzen, vier Lernertypen) und BS.5 (`docs/blickschule.md`).
