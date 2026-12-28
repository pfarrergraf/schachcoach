# Spur BS – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `bs`

## Fortschritt

BS.1 bis BS.5 fertig (5 von 5). BS.2 mit 30 je Klasse, nach Bändern ausgeglichen, nach der Entscheidung zu bs-q1.
Die Spur ist übergeben (`done: true`).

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

## BS.3: Form Z, zwölf Folgen zum Zuschauen

- `FOLGEN` in `blickschule.js`: `{drohung, chance, ruhig}` mit je vier festen ids aus `blickschule.json`. Von Hand
  gewählt; Regel im Test festgehalten: jede Klasse in allen drei Bändern, Schritt 1 mit mindestens einem Feld,
  chance mit Schach, Schlagzug und stiller Drohung, drohung einmal im Schach, Schritt 4 immer mit Widerlegung.
- `folge(a, wert)` → `{id, k, bilder:[{s, fen, zug?, pfeile, saetze:[{b, p, t}]}]}`. Bild 0 Stellung vor seinem
  Zug (Pfeil rot), Bild 1 bis 3 nach dem Zug, Schritt 4 in drei Bildern: geprüfter Zug, Brett spielt ihn und zeigt
  die Antwort (rot), zurück und der beste Zug (grün). `zug` führt vom vorigen Bild hierher; Sätze und Pfeile gelten
  in `fen`. Pfeile im Format von `folgen.js` (`'e2e4'` grün, `'e2e4r'` rot).
- `BAUSTEINE` (48 feste Sätze mit Platzhaltern), `satz(b, p, fen)` füllt sie aus dem Brett (Figur und Possessiv im
  Akkusativ, deutsche Notation über `de()` aus `explain.js`). Zahlen nur als „etwa n Bauern“ (gerundet, immer ≥ 2);
  ab `K.MATT_CP` (neu, 5000) eigene Mattsätze.
- `kandidat(A)`: Schritt 4 prüft den verlockendsten Fehler: Verlust ≥ `FEHLER_CP`, beste Antwort Schach oder
  Schlagzug, kleinster Verlust, dann UCI. In Klasse chance gegen den **zweitbesten** Zug gemessen (der Abstand zum
  besten ist die verpasste Chance aus Schritt 3). Nach der Notiz aus BS.2 baut Klasse chance keinen Satz aus `kosten`.
- `tests/blickschule-folgen.test.mjs`: je Baustein ein eigener Prüfer, der die Aussage mit chess.js oder den Werten
  nachrechnet und den Text aus eigenen Wörtern neu baut (unabhängig von `satz()`); Pfeile aus den geprüften Sätzen.
  Läuft über die zwölf Folgen und alle 90 Aufgaben. Gegenprobe mit vier Mutationen (Zahl, Artikel, Fesselungspfeil,
  Auswahlregel): jede wird gefunden.
- Nachbesserung (eigene Durchsicht): „Keiner davon ist deutlich besser als ein ruhiger Zug“ stand nach einem
  Damenschlag, obwohl Zurückschlagen 9 Bauern besser war; jetzt vergleicht der Satz Schachs/Schlagzüge mit dem besten
  ruhigen Zug, sonst neuer Baustein „… sind deutlich besser als jeder ruhige Zug“. Der Schlusssatz behauptete „kein
  Schach“ in 63 von 90 Stellungen zu Unrecht; jetzt zwei Bausteine (`sicher_nichts` mit chess.js geprüft, `sicher`
  „Seine Schachs und Schlagzüge danach schaden dir nicht“ über den besten Zug). Zahlen heißen jetzt „stehst du etwa
  n Bauern schlechter“ (Bewertung, nicht Material). Zwei weitere Mutationen werden gefunden.
- Offen für GL.3 (Sprache): die vier Fragen bleiben in der Ich-Form aus `SCHRITTE` („wenn ich nichts tue“), die
  Antworten in der du-Form; „etwa 9 Bauern“ statt „die Dame“.

## BS.4: Stufen, Bestehen, Kompetenzen

- `STUFEN`: 1 = Form G mit Schritt 1 bis 4, 2 = Form G mit Schritt 2 und 4, 3 = Form F mit Uhr (`K.UHR_S` 15).
- `loese(A, s, antworten, sek)`: Form G gelöst, wenn jeder Schritt der Stufe richtig ist (`werte`); Form F gelöst,
  wenn der Zug kein Fehler ist und höchstens 15 s dauert, dazu `schritt` aus `fehlerSchritt`.
- `bestehen(ergebnisse)`: je Aufgabe nur der erste Versuch, je Klasse die letzten `K.FENSTER` (10) davon; bestanden,
  wenn jede Klasse mindestens `K.MIN_JE_KLASSE` (8) hat und mindestens `K.AUFSTIEG` (80 %) richtig. `FENSTER` ist eine
  eigene Ergänzung: frühe Fehler verfallen, ohne dass Wiederholen derselben Aufgabe zählt.
- `stufe(ergebnisse)`: erste nicht bestandene Stufe. `SCHRITT_KOMPETENZ`: 1, 2 → `drohung`; 3, 4 → `sicherheit`
  (Plan nennt nur diese beiden). `kompetenzAntworten(e, t)` → `{t, id:'bs:<id>:<kp>', y:'blick', o, kp}` für
  `uebung()` aus `kompetenz.js`; `kp` muss im Einbau (BE.6) mitgehen, `blick` steht nicht in `KARTE_KOMPETENZ`.
- Simulation (`tests/blickschule-stufen.test.mjs`, Startwert 20261228 und 1 bis 3): Stufe 1, richtig je Klasse
  drohung/chance/ruhig: immer „Drohung“ 17/30, 0/30, 0/30; immer „nichts“ 0/30, 0/30, 12/30; Raten 0/30 überall.
  Der gute Lerner besteht alle drei Stufen. Jede Form G hält die drei schwachen Typen auch allein auf.

## BS.5: `docs/blickschule.md`

- Formate (Aufgabe, Wert, Aufgabe mit Antworten, Antworten je Schritt, Ergebnis Form G/F, Folge, Kompetenz-Antwort),
  Regeln (Klassen in Prüfreihenfolge, Ausgleich, `fehlerSchritt`, Stufen, Bestehen, Kompetenzen), Tabelle aller
  20 Konstanten aus `K` mit Wert, Einheit und Begründung, Aufrufe (Einbau / Werkzeug und Tests), 48 feste Sätze mit
  erklärten Platzhaltern, Auswahl der zwölf Folgen.
- `tests/blickschule-doku.test.mjs`: Konstanten, Bausteine, Exporte und `FOLGEN` in beide Richtungen; jeder
  Platzhalter erklärt; Stufen, `SCHRITT_KOMPETENZ` und `SCHRITTE` wie im Modul. Gegenprobe mit fünf Mutationen
  (Wert, Text, fehlender Export, fehlende Konstante, falsche id): jede wird gefunden.

## Prüfung

`node --test tests/*.test.mjs`: 444 bestanden, 0 fehlgeschlagen. `node tools/check.mjs`: in Ordnung (3 Hinweise aus
Lektionen, schon auf `main`).

## Befunde

- BS.2 schließt `kontrast.json` und `pruef.json` aus, wenn vorhanden; der Trennungstest prüft sie nur dann.

## Nächster Schritt

Keiner in dieser Spur. Für den Einbau (BE.1 bis BE.6) steht alles in `docs/blickschule.md`; offen bleiben GL.1/GL.3
(Gegenlesen) und die Trennung von PW (PW.3 muss `q`/`partie` aus `blickschule.json` ausschließen, siehe oben).
