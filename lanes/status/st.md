# Spur st – Stimme für Sätze mit Zügen, Zahlen und Namen

## Stand

- ST.1 erledigt (bereit 2dbc451). `voice.js` `segments()`: Gibt es für einen Satz weder einen ganzen Clip noch passt
  „Zug am Satzanfang + Rest“, zerlegt `teile()` ihn in Satzteile, Zugansagen und Zahlen, mit möglichst wenigen Clips
  („Der Gegner spielt“ + „Springer nach f6“; „Zug“ + „3“). Zugnummern in Folgen fallen weg (auch `2...d5`), Schach/Matt
  bleiben eigene Bausteine. Ein bloßes Feld (`e4`) zählt nur am Satzanfang, nach einem Verb des Ziehens („spielt“, „ist“, …)
  oder direkt neben einem anderen Zug (ohne Komma) als Bauernzug; „auf f7“, „die Felder e4, d5“ bleiben Felder. „a“/„b“
  sind nie Felder, englische Figurbuchstaben (`Bf4`) nie Züge. Fehlt ein Baustein, bleibt der ganze Text stumm; `at` wird
  nur bei Erfolg gefüllt, je Baustein mit der Position seines Tokens. `speak`, `norm`, `hash` unverändert.
- Test `tests/st1.test.mjs` mit gedachtem Index. Gate grün: 1390/1390, `node tools/check.mjs` ohne Fehler (3 Hinweise wie auf main).

## Nächster Schritt

ST.2 Coach-Runde: jede Meldung bekommt eine Sprechfassung (siehe Beiblatt `next`).
