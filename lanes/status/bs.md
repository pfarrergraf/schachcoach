# Spur BS – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `bs`

## Fortschritt

BS.1 fertig (1 von 5).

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

## Prüfung

`node --test tests/*.test.mjs`: 327 bestanden. `node tools/check.mjs`: in Ordnung (16 Hinweise aus Lektionen, schon auf
`main`).

## Befunde

- `kontrast.json` und `pruef.json` gibt es auf `main` noch nicht (Spur PW). BS.2 schließt sie aus, wenn vorhanden,
  und der Trennungstest prüft sie nur, wenn die Dateien da sind.

## Nächster Schritt

BS.2: `tools/blickschule.mjs` schreiben. Kandidaten aus `$HOME/.local/share/schachcoach/puzzle.csv` (nicht in
`puzzles.json`, `kontrast.json`, `pruef.json`; Stellung nach dem ersten Zug = Gegnerzug, auch tiefer in der
Lösung), aus `repertoire.json` und versionierten Meisterpartien. Je Kandidat mit `tools/engine.mjs`
(`STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 16 Fäden, Tiefe `K.TIEFE`) `multi:99` für `z` und Freizug mit
`multi:3` für `fz`/`dz`; `klasse()` aus `blickschule.js` entscheidet. Ausgleich nach drei Figurenbändern und Art des
Gegnerzugs (Schlag, Schach) auf zehn Punkte. Ausgabe `blickschule.json` (90, 30 je Klasse) und
`blickschule-wert.json`; Test liest nur die Dateien. Rohdaten nach `/tmp/schachcoach-bs/`.
