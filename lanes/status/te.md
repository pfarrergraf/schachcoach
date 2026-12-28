# Spur TE – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `te`

## Fortschritt

TE.1, TE.2 und TE.3 fertig (3 von 7).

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
- `sw.js`: `kompetenz.js` in der Liste (lernen.js importiert es), Cache `sc-28`; mit TE.3 `sc-29` (neue Exporte in `meine.js`, `partien.js`).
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

## TE.3: Kompetenzprofil auf „Fortschritt“

- `meine.js`: `kompetenzStand({antworten, partien, fehler, modell, jetzt})` ruft `stand()` und filtert vorher
  unausgewertete Partien (`n == null`) heraus; `kompetenzHtml(st, {nachProfil})` zeichnet je Kompetenz Übung, Partie
  und Prüfung. Mit Einstufung: Wert, 80-%-Bereich als SVG (`role="img"`, Zahlen im `aria-label`) und Datenmenge;
  mit `text` nur „zu wenig Daten“ samt Menge gegen die Mindestmenge („12 von 20 ersten Begegnungen“, „800 von 1.500
  eigenen Zügen (Blitz)“), kein Wert. `rechnen` zeigt „erst in Stufe 2 messbar“, genäherte Partien „ungenau“.
- `partien.js`: `alleFehler()` (ohne die 3000er-Grenze von `fehler()`), `zaehlDaten()` liefert Partien und Fehler
  aus derselben Spanne; `alle(E)` nimmt den Vorrat optional entgegen (Export unverändert).
- `app.js`: Abschnitt „Kompetenzen“ über „Meine Partien“ (`#kp`). Partiedaten werden beim Öffnen von Fortschritt
  geladen und gelten 20 s, der Stand wird bei jedem Zeichnen neu berechnet (Übung aus `Ln.ersteAntworten(LZ)`).
  `sc-kompetenz` wird nur gelesen, falls vorhanden.
- PC-Profil: liefert heute keine Partienliste und keine Fehler mit Partie-`id` und `art`, darum zählt die Partie im
  Browser; mit Profil steht der Hinweis „nur die im Browser ausgewerteten, nach deinem PC-Profil“. Die Zuordnung
  in `tools/meine.py` (docs/kompetenz.md, Punkt 13) gehört zu TE.6.
- `style.css`: `.kp`, `.kz` mit Farben aus `--tint`, `--fill`, `--sep` (hell und dunkel).
- Tests: 3 neue in `tests/te.test.mjs`. Browser (Chromium, Port 8968): Fortschritt zeigt zehn Kompetenzen ohne
  Fehler in der Konsole.

## Prüfung

- `node --test tests/*.test.mjs`: 322 bestanden, 0 Fehler.
- `node tools/check.mjs`: alles in Ordnung, 144 Lektionen, 16 bekannte Hinweise (unverändert, keine Lektion geändert).

## Offen, nicht blockierend

- Ein noch offener alter Tab mit v1-Code baut beim nächsten Start aus dem alten Spielstand neu auf, wenn er den v2-Stand
  liest. Die App lädt sich bei neuer Fassung selbst neu (`controllerchange`, `app.js` letzte Zeile); Restrisiko nur bei
  gleichzeitig offenen Tabs.
- `sc-kompetenz` (Modell aus `kompetenz.js`) samt Export/Import kommt mit der ersten Scheibe, die es braucht (TE.4/TE.5).

## Nächster Schritt

TE.5: Heute bekommt Schritte aus `empfehlung` (docs/kompetenz.md, Punkte 9 bis 11): `sc-kompetenz` anlegen (lesen mit
`ladeModell`, schreiben nach `aktualisiere`/`starteKur`, Export und Import ergänzen), in `planNeu` vorher
`aktualisiere(modell, daten)`, dann `empfehlung(modell, minuten, {daten})` (beide aus `transfer.js`; `sw.js` kennt `transfer.js` noch nicht, also mit TE.5 eintragen, Cache hochzählen) an `planSchritte` hängen; `tue()` für
Kurschritte erweitern. Daten wie in TE.3 (`kompetenzStand`, `Pa.zaehlDaten()`). Danach TE.6, TE.4 (Frage zur Ursache, Kur).
