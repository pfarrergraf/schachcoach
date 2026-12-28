# Spur TE – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `te`

## Fortschritt

TE.1 fertig (1 von 7).

## TE.1: Antwortprotokoll und Stand Version 2

- `lernen.js`: Stand `v:2` (`V`). `hebe(s)` hebt Version 1 verlustfrei (nur die Nummer ändert sich),
  gibt Version 2 unverändert zurück und alles andere als `null`. `laden()` und der Import in `app.js` nutzen `hebe`;
  vorher hätte `laden()` einen v1-Stand verworfen und aus dem alten Spielstand neu aufgebaut.
- Antwort `{t,k:'a',id,y,o,s,h?,f?,kp?,art?,e?,u?}`: Karte, Tipp, Fehlversuche, Kompetenz (`kompetenzKarte` aus
  `kompetenz.js`), Fehlerart, erste Begegnung `e`. Felder mit 0 entfallen (Größentest 250 kB bleibt grün).
- `ersteAntworten(stand)` für `uebung()`: das Protokoll ist gekürzt, ohne Markierung gälte eine Wiederholung als erste
  Begegnung. Erste Begegnung: Übungskarte weder in `g` noch in `karten`, sonst Karte ohne Zeitplan (`n` 0); die erste
  Abfrage einer Zugkarte nach ihrer Lektion misst das Behalten und zählt nicht. Alle 8191 Aufgaben haben eine
  Kompetenz (keine unbekannten Themen). `minutenJeKompetenz(stand,{von,bis})`; Lektionen tragen `s` und `kp:'eroeffnung'`, aber keine `id`.
- `app.js`: Aufgabe, Fehlerkarte, Zugkarte und Endspiel melden `fehl`; Import hebt `lz` statt v2 abzulehnen.
- `sw.js`: `kompetenz.js` in der Liste (lernen.js importiert es), Cache `sc-28`.
- `docs/kompetenz.md`: Antwortformat auf den eingebauten Stand gebracht.
- Tests: `tests/te.test.mjs` (7 Tests: alter Stand, Speichern/Laden, alter Export, Felder, Übungskanal nach Kürzen,
  Minuten je Kompetenz, Einbau).

## Prüfung

- `node --test tests/*.test.mjs`: 316 bestanden, 0 Fehler.
- `node tools/check.mjs`: alles in Ordnung, 144 Lektionen, 16 bekannte Hinweise (unverändert, keine Lektion geändert).

## Offen, nicht blockierend

- Ein noch offener alter Tab mit v1-Code baut beim nächsten Start aus dem alten Spielstand neu auf, wenn er den v2-Stand
  liest. Die App lädt sich bei neuer Fassung selbst neu (`controllerchange`, `app.js` letzte Zeile); Restrisiko nur bei
  gleichzeitig offenen Tabs.
- `sc-kompetenz` (Modell aus `kompetenz.js`) samt Export/Import kommt mit der ersten Scheibe, die es braucht (TE.4/TE.5).

## Nächster Schritt

TE.2: in `partien.js` je neu ausgewerteter Partie `zn` (eigene Züge), `mx` (höchster Vorteil) und Fehler je Art
speichern; `alle()` liefert `zn`, `mx`, `n`, `v`, `ungenau`. Alte Partien ohne `zn` aus `mv`/`me` und dem Fehlervorrat
nähern und `ungenau:true` setzen, ohne Neuauswertung. Test mit alter und neuer Partie in `tests/te.test.mjs`.
