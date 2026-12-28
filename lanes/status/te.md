# Spur TE – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `te`

## Fortschritt

TE.1 und TE.2 fertig (2 von 7).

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

## TE.2: Partie-Zählung

- `partien.js`: `pruefe()` liefert zusätzlich `zn` (eigene Züge) und `fa` (gefundene Fehler je Art, ohne `gut`);
  `eine()` speichert beide neben `n` und `mx`. Keine neue IndexedDB-Fassung: der Upgrade-Zweig setzt Fassung 1 voraus
  und würde bei 2→3 werfen.
- Alte Partien werden beim Lesen genähert, nicht gespeichert: `zaehlung(g, fa)` gibt bei vorhandenem `zn` die
  gespeicherte Zählung zurück, bei `n` ohne `zn` `zn` aus `mv`/`me` (`eigeneZuege`), `fa` aus dem Fehlervorrat
  (`artenJePartie`, einmal über Speicher `e`) und `ungenau:true`; unausgewertete Partien (ohne `n`) bekommen nichts.
  Fiel `pruefe()` aus (Ersatz `n:0` ohne `zn`), gilt die Partie ebenfalls als genähert.
- `alle()` liefert jetzt auch `v, n, mx, zn, fa, ungenau` (Auswahl unverändert, auch für den Export).
- Tests: 3 neue in `tests/te.test.mjs` (pruefe mit Bewertungsattrappe für beide Farben, Näherung alt/neu/offen samt
  `partie()` mit `ungenau` und `verspielt`, Einbau).

## Prüfung

- `node --test tests/*.test.mjs`: 319 bestanden, 0 Fehler.
- `node tools/check.mjs`: alles in Ordnung, 144 Lektionen, 16 bekannte Hinweise (unverändert, keine Lektion geändert).

## Offen, nicht blockierend

- Ein noch offener alter Tab mit v1-Code baut beim nächsten Start aus dem alten Spielstand neu auf, wenn er den v2-Stand
  liest. Die App lädt sich bei neuer Fassung selbst neu (`controllerchange`, `app.js` letzte Zeile); Restrisiko nur bei
  gleichzeitig offenen Tabs.
- `sc-kompetenz` (Modell aus `kompetenz.js`) samt Export/Import kommt mit der ersten Scheibe, die es braucht (TE.4/TE.5).

## Nächster Schritt

TE.3: Fortschritt zeigt `stand()` aus `kompetenz.js` (Übung aus `Ln.ersteAntworten(stand)`, Partie aus `Pa.alle()`
und `Pa.fehler()`, mit PC-Profil dessen Partien und Fehler samt `profil:true`), je Kanal Bereich und Datenmenge, unter
der Mindestmenge „zu wenig Daten“. Wichtig: nur Partien mit `n != null` an `stand()` geben, denn `zaehlt()` filtert
unausgewertete Partien nicht und ihre Züge würden ohne Fehler zählen.
