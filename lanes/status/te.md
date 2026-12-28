# Spur TE – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `te`

## Fortschritt

TE.1, TE.2, TE.3, TE.5 und TE.6 fertig (5 von 7). TE.4 ohne Prüfung eingebaut (Ursachenfrage, feste Sätze, Regel gesprochen); die Prüfung wartet auf `pruef.json`/`kontrast.json` aus PW.3. TE.6 im Browser vollständig; das Profil vom PC fließt ein, sobald `tools/meine.py` den Schlüssel `messung` schreibt (Wiring).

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

## TE.5: Heute bekommt Schritte aus der Empfehlung

- `meine.js`: `kurPlan(modell, minuten, {daten, pool, jetzt})` → `{modell, schritte, geaendert}`. Mit Daten erst
  `aktualisiere`, dann für jede Kompetenz aus `rang().neu` `starteKur` (Punkt 10: der Ausgangswert steht vor dem ersten
  Kurschritt), danach `empfehlung` **ohne** Daten, also nur laufende Kuren: eine Kompetenz, deren Start an der Basis
  scheitert, bekommt keinen Schritt. Ohne Daten (noch nicht geladen) nur laufende Kuren. Heraus fallen D (`kontrast.json`
  fehlt) und A, B, E ohne eigenen Fehler der Kompetenz im Vorrat (`kompetenzenFehler`), weil `leer()` die Einheit beendet.
  Kurschritte `x = ['kur', komp, form]`, Regel `x = ['regel', regel-id]`.
- `app.js`: `planNeu` gibt `Ln.plane` die Planschritte und danach die Kurschritte; die Kur bekommt die Minuten, die nach
  den Planschritten übrig sind (davon `empfehlung` höchstens die Hälfte). Daten wie auf Fortschritt (`KPD`,
  `Ln.ersteAntworten(LZ)`); `ladeKp()` jetzt auch auf Heute, nach dem Laden zeichnet Heute neu, wenn sich die Kurschritte
  ändern. `sc-kompetenz` wird nur bei Änderung geschrieben (`kspeichern`), nie über `save()`.
- `tue([a,k,f])`: `kur` A eigener Fehler der Kompetenz (`vorrat` nimmt jetzt auch eine Bedingung), B Widerlegung
  (`punish`) aus Fehlern der Kompetenz, C `judge()`, E Ernstfall aus der Stellung eines eigenen Fehlers mit `game()`
  (nicht `play()`: das springt zur Startseite und bräche die Einheit ab; Wechsel über `S.ez`). `regel`: Text aus
  `REGELN` anzeigen, stumm (Text steht noch nicht in `saetze.js`, das bringt TE.4), dann „Weiter“.
- Export enthält `kz` (sc-kompetenz), wenn vorhanden. Import prüft `kz` mit `ladeModell`, schreibt es und nimmt es aus
  `S`; ein alter Export ohne `kz` lässt das vorhandene `sc-kompetenz` stehen (laufende Kuren gehen nicht verloren).
- `sw.js`: `transfer.js` in der Liste (auf `main` vorhanden), Cache `sc-30`. `diagnose.js` importiert noch niemand.
- Tests: 3 neue in `tests/te.test.mjs` (Start vor dem Schritt mit Basis 80/1600/40, nur laufende Kuren, Formfilter,
  Zeitgrenze; kein Start ohne Basis, unausgewertete Partien, Regel zuerst bei `hinweis`; Einbau). `tests/einbau.test.mjs`
  prüft jetzt `ps=planSchritte(mins)` … `schritte:[...ps,` statt `schritte:planSchritte`.
- Nicht im Browser geprüft (keine Browser-Runde in dieser Scheibe); der Integrator prüft Heute im Browser.

## TE.6: Messung auf „Fortschritt“

- `meine.js`: `kurVerlauf(modell, daten, {jetzt, wochen, minuten})` je Kompetenz mit Kur (laufend oder früher):
  Kalenderwochen ab Montag (`wochenStart`, robust über die Zeitumstellung), die erste ab Kurbeginn, damit keine Partie
  des Ausgangszeitraums hineinrutscht; je Bedenkzeitklasse `zaehlung()` (Messklasse zuerst, Bullet nie), `basis` fest
  aus dem Modell, `seit` seit Kurbeginn, Minuten über den Rückruf (`Ln.minutenJeKompetenz`). Höchstens 12 Wochen
  (`VERLAUF.WOCHEN`), `seit` zählt alles. `kurVerlaufHtml`: SVG-Kurve der Messklasse, Ausgangswert gestrichelt,
  Wochen unter 200 Zügen (`VERLAUF.DUENN`) hohl, Tabelle je Woche und Klasse in `details`.
- `mitProfil(browser, profil)`: kompaktes `profil.messung` (Format und Zuordnung der meine.py-Kategorien in
  docs/kompetenz.md, Punkt 13) zu Partien/Fehlern; je Partie hat das Profil Vorrang, unbekannte (jüngere)
  Browser-Partien kommen dazu, `profil:true`. Ohne gültige `messung` unverändert die Browser-Daten.
- `app.js`: `kpd()` = `mitProfil(KPD.d, Pr.profil())`; Fortschritt (Profil + Verlauf in `#kp`) und `kurSchritte`
  lesen dieselbe Quelle, damit Ausgangswert und Verlauf aus einer Zählung kommen. `kompetenzStand` reicht `profil` an
  `stand()` durch; der Hinweistext nennt die Quelle.
- `style.css`: `.kv` (Kurve), `.kvw` (Wochentabelle). `sw.js`: Cache `sc-31`.
- Tests: 4 neue in `tests/te.test.mjs` (Wochenbeginn, Verlauf, Darstellung, Profil-Vorrang) plus Einbau.

## TE.4 (ohne Prüfung): Frage zur Ursache, feste Sätze, Regel gesprochen

- `app.js` `uebe()`: nach jeder Fehlerkarte `ursacheFragen(x)`. Gefragt wird nur bei Fehlern aus eigenen Partien im
  Browser (`X.F`, nicht `gut`), einmal je Fehler, solange kein `us` gespeichert ist; in einer Sitzung nie zweimal
  (`GEFRAGT`). Frage `URSACHE_FRAGE` („Was war los?“) mit Stimme, Antworten aus `SELBST`. „Weiß nicht“ schreibt
  nichts. Sonst `Pa.aendereFehler(fen, y=>selbst(y, id))`, danach `us` am Eintrag in `X.F` und `KPD.t=0`, damit
  Fortschritt neu zählt. Karten aus dem PC-Profil und Schlüsselstellungen des persönlichen Plans haben keinen Eintrag
  und werden nicht gefragt.
- `partien.js`: `aendereFehler(fen, f)` ändert einen Eintrag in Store `e` (Schlüssel `fen`); fehlt er, `null`.
  `eine()` schreibt vorhandene Einträge nicht über, `us` bleibt also bei neuer Auswertung stehen.
- `saetze.js`: `URSACHE_FRAGE`, `REGEL_TITEL`; `alle()` erzeugt aus den Quellmodulen (kein Abschreiben): `REGELN`,
  `URSACHEN`, `SELBST`, `FORMEN` (Name und Inhalt mit Punkt), Schritttitel `<Kompetenz>: <Form>` für alle Paare.
  Persönliche Gründe aus `diagnose()` stehen nicht darin und werden nirgends gezeigt. Clips gibt es dafür noch nicht
  (kein Nachvertonen); ohne Clip bleibt der Coach stumm.
- `tue()` `regel`: Regeltext jetzt mit Stimme.
- `sw.js`: `diagnose.js` in der Liste (saetze.js und app.js laden es), Cache `sc-32`.
- Tests: 3 neue in `tests/te.test.mjs`.

## Prüfung

- `node --test tests/*.test.mjs`: 351 bestanden, 0 Fehler (nach TE.4 ohne Prüfung); `node --check app.js` ohne Fehler.
- `node tools/check.mjs`: alles in Ordnung, 144 Lektionen, 16 bekannte Hinweise (unverändert, keine Lektion geändert).

## Offen, nicht blockierend

- Ein noch offener alter Tab mit v1-Code baut beim nächsten Start aus dem alten Spielstand neu auf, wenn er den v2-Stand
  liest. Die App lädt sich bei neuer Fassung selbst neu (`controllerchange`, `app.js` letzte Zeile); Restrisiko nur bei
  gleichzeitig offenen Tabs.
- Form C ist `judge()` (Partieblick, Karte `sicher`): passt für `sicherheit`, für `drohung` nur genähert.
- Kurschritte starten die Kur automatisch, sobald Heute mit Partiedaten gezeichnet wird; eine Frage an den Nutzer gibt
  es dafür nicht (docs/kompetenz.md, Punkt 10).
- Form E (Ernstfall) ist eine ganze Partie ab der Fehlerstellung und kann länger dauern als ihre geplanten Sekunden.
- `ladeKp()` läuft jetzt auch auf Heute (Starttab): beim Öffnen der App liest sie alle Partien und Fehler aus IndexedDB
  (ohne 3000er-Grenze), bisher nur auf Fortschritt. Bei der Geräteprüfung auf die Startzeit achten.
- Kurverlauf: Wochenquoten sind dünn (eine Woche Blitz hat oft unter 1500 Zügen); die Aussage über den Erfolg trifft
  weiterhin `status()` mit dem Vergleich seit Kurbeginn. Der Verlauf zeigt nur die Richtung.
- Ausgangswert aus Browser-Daten und spätere Zählung aus dem Profil sind dank `deckel()` vergleichbar, aber nicht gleich.

- Selbstauskunft `us` steht nur im IndexedDB-Store `e`, nicht im Export (Code mit `lz`). Auf einem neuen Gerät oder
  nach gelöschtem Browserspeicher sind die Antworten weg; neu abgleichen bringt sie nicht zurück. Vor der Geräteprüfung
  entscheiden, ob der Export sie mitnehmen soll.

## Nächster Schritt

PW.3 liegt auf `main` (`pruef.json`, `kontrast.json`, `tools/kontrast.mjs`); nach dem Rebase: Prüfung als Ablauf in
`app.js` (`pruef.json` erst beim Ziehen laden, `ziehe` → Paare spielen → `werte` → `mitPruefung`, Abbruch nach dem
Ziehen speichert das Modell; Form D `kontrast` in `tue()`), `pruef.json`/`kontrast.json` nicht in `sw.js` vorladen,
Startgrößen-Test (höchstens 60 kB mehr). Danach TE.4 und TE.7 abhaken.
Wiring offen: `tools/meine.py` schreibt `messung` (docs/kompetenz.md, Punkt 13).
