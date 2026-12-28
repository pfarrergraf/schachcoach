# Spur BS – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `bs`

## Fortschritt

BS.1 fertig (1 von 5). BS.2 als Pilot geliefert (20 je Klasse), nicht abgehakt: wartet auf die Entscheidung bs-q1.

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

## BS.2: `tools/blickschule.mjs` (Pilot)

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

### Befund: Die Klasse `chance` gibt es nach 13.1 fast nur im Endspiel

Bestätigt mit Tiefe 20 (Band 1/2/3 = ab 25 / 15–24 / bis 14 Steine): drohung 79/60/20, chance **0/0/61**,
ruhig 60/11/29. Grund: `fz` = beste Bewertung minus Bewertung nach Passen. Der zweitbeste Zug ist fast immer
mindestens so gut wie Passen, also ist `fz` mindestens „bester minus zweitbester Zug“. `chance` verlangt, dass der
beste Zug 200 cp vor dem zweitbesten liegt, und zugleich `fz < 80`; das geht nur, wenn Passen 120 cp besser ist als
jeder andere Zug, also bei Zugzwang. Im Vorfilter hatten von 93 425
Kandidaten nur 315 die Klasse chance. Die verpasste eigene Chance zählt so als Drohung des Gegners.
Folge: Ausgeglichen nach Bändern geht nur fast ohne Band 1 und 2. Geliefert ist deshalb der Pilot: 20 je Klasse,
je Klasse 18 oder 20 Stellungen mit wenigen Steinen; Abstand Schlagzug 10, Schach 10, Bänder 10/0/10 Punkte.
Dazu enthält chance Stellungen, in denen der Lernende verloren steht und der beste Zug nur Schlimmeres verhindert
(Ka7 bei −506, Freizug −503). Frage bs-q1 schlägt vor, den Freizug für chance gegen den zweitbesten Zug zu messen.

### Restrisiko Trennung von PW

`tools/kontrast.mjs` gibt es noch nicht (auch nicht im Zweig `pw`), also keine Auswahlregel zum Ausschließen.
`blickschule.json` führt je Aufgabe `q` (`lichess:<Kennung>:<Halbzug>`) und `partie`; PW.3 muss diese Kennungen,
Partien und Stellungen ausschließen, sonst schlägt der Trennungstest von BS an, sobald `kontrast.json` auf `main` liegt.

## Prüfung

`node --test tests/*.test.mjs`: 349 bestanden. `node tools/check.mjs`: in Ordnung (16 Hinweise aus Lektionen, schon auf
`main`).

## Befunde

- `kontrast.json` und `pruef.json` gibt es auf `main` noch nicht (Spur PW). BS.2 schließt sie aus, wenn vorhanden,
  und der Trennungstest prüft sie nur, wenn die Dateien da sind.

## Nächster Schritt

BS.4 (Stufen 1 bis 3, Regel für das Bestehen, Zuordnung zu den Kompetenzen, Simulation von vier Lernertypen): braucht
nur Klassen und Anzahlen aus `blickschule.json` und übersteht das Neuerzeugen. BS.3 erst nach bs-q1, weil die
Folgen an konkreten Stellungen hängen und chance dann neu gewählt wird. Nach der Antwort auf bs-q1: `klasse()`
anpassen, `tools/blickschule.mjs` neu laufen lassen (Zwischenspeicher bleibt), BS.2 mit 30 je Klasse abhaken.
