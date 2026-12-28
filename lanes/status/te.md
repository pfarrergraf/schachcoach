# Spur TE – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `te`

## Fortschritt

TE.1 bis TE.7 fertig (7 von 7). Mit dieser Runde: Prüfung als Ablauf, Form D „Kontrast“ in der Kur, `pruef.json` und `kontrast.json` erst bei Bedarf geladen, Startgrößen-Test. TE.6 im Browser vollständig; das Profil vom PC fließt ein, sobald `tools/meine.py` den Schlüssel `messung` schreibt (Wiring). Danach: Browserprüfung durch den Integrator, dann Gerät.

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

## TE.4 (Prüfung) und TE.7: Prüfung, Kontrast, Laden bei Bedarf

- Paarformat: `pruef.json` und `kontrast.json` (PW.3) haben unter `paare` genau `[id, partie, fen, zug, urteil, strafe]`;
  `paar()` bleibt unverändert, kein Adapter. `aufgaben` in `pruef.json` liest die App nicht.
- `app.js`: `ladePaare(n)` holt eine der beiden Dateien beim ersten Bedarf (einmal, bei Fehler beim nächsten Mal neu);
  keine steht in `sw.js`. Der Laufzeit-Cache von `sw.js` hebt sie nach dem ersten Laden für offline auf.
- `paarFrage(p)`: Stellung, Zug, „Sicher“ oder „Fehler“; bei „Fehler“ zieht man den bestrafenden Zug auf dem Brett.
  Antwort im Format von `werte()` (`{id, urteil, strafe, ms}`).
- `pruefung(komp)`: Knopf „Prüfung: <Kompetenz>“ auf „Fortschritt“ unter dem Kompetenzprofil, je laufender Kur aus
  `MIT_PAAREN` (`sicherheit`, `drohung`). `ziehe` → Modell **sofort** speichern (Abbruch verbraucht die Paare, 7-Tage-Sperre
  ab dem Ziehen) → 24 Paare ohne Rückmeldung, „3 von 24“ stumm → `werte` → `mitPruefung` speichern → „bestanden“ /
  „nicht bestanden“ mit Stimme, Zahlen stumm. Zu früh: Satz und Datum (stumm); Vorrat leer oder kein Netz: fester Satz.
  Kein Eintrag ins Antwortprotokoll, kein `bump`/`done`: Prüfung ist ein eigener Kanal.
- Form D `kontrast(k)` in `tue()`: eine Stellung aus `kontrast.json` mit beiden Zügen in zufälliger Reihenfolge,
  Rückmeldung sofort (Fehler erkannt, aber falsche Widerlegung: eigener Satz), beim Fehler wird die Widerlegung gezeigt. Antwort ins Protokoll `{k:'a', y:'blick', id:'kx|<Paar-id>',
  o, s, kp, e?}`; gesehene Stellungen in `S.kx` (Paar-ids, höchstens 600). `kurPlan` (meine.js) lässt D jetzt durch.
- `saetze.js`: neue feste Sätze `paar_strafe`, `paare_netz`, `pruef_start`, `pruef_bestanden`, `pruef_nicht`,
  `pruef_zu_frueh`, `pruef_vorrat`, `paar_strafe_falsch` (je ein Satz). **Zum Nachvertonen** (noch ohne Clip, Coach bleibt dort stumm):
  „Dann zieh den Zug, der ihn bestraft.“ · „Diese Stellungen lade ich einmal aus dem Netz. Versuch es mit Verbindung
  noch einmal.“ · „Prüfung: vierundzwanzig neue Stellungen. Ich sage erst am Ende, wie es lief.“ · „Prüfung bestanden.“ ·
  „Diesmal nicht bestanden. In sieben Tagen gibt es neue Stellungen.“ · „Diese Prüfung gibt es höchstens einmal in sieben
  Tagen.“ · „Für eine neue Prüfung sind nicht mehr genug unbekannte Stellungen da.“ · „Fehler erkannt, aber die Widerlegung ist eine
  andere. Schau.“ Dazu weiterhin die Sätze aus TE.4
  (Regeln, Formen, Schritttitel, Ursachen, „Was war los?“).
- `sw.js`: Cache `sc-33`, Dateiliste unverändert.
- Startgröße (TE.7): in Bytes, wie die Dateien im Cache liegen, gegen den Stand vor TE (`f810524^`): +58,8 kB für alles,
  was TE und KM in den ersten Start bringen (`kompetenz.js`, `transfer.js`, `diagnose.js` neu mit 37,4 kB; `app.js`,
  `meine.js`, `saetze.js`, `lernen.js`, `partien.js`, `style.css`, `sw.js` gewachsen). Vor dieser Runde lag es bei
  +61,8 kB; gekürzt wurden lange Kommentare in `meine.js`, `lernen.js`, `partien.js`, `app.js`, deren Inhalt in
  `docs/kompetenz.md` steht. Spielraum noch etwa 1,2 kB: BE muss die Grundlinie `GRUND` im Test nachziehen, sobald es
  dieselben Dateien ändert.
- `docs/kompetenz.md`: Paarformat als festgelegt, Einbau von Prüfung und Form D vermerkt.
- Tests: 4 neue in `tests/te.test.mjs` (Ablauf vom Fehler über Kur und Ziehen bis zum Prüfungsergebnis mit dem echten
  `pruef.json`, Abbruch nach dem Ziehen, falscher Strafzug, „immer sicher“; Daten im Paarformat und legal; Einbau in
  `app.js`; Dateiliste und Startgröße); TE.5 und TE.6 an D und `sc-33` angepasst.

## Prüfung

- `node --test tests/*.test.mjs`: 379 bestanden, 0 Fehler; `node --check app.js` ohne Fehler.
- `node tools/check.mjs`: alles in Ordnung, 144 Lektionen, 3 Hinweise (keine Lektion geändert).
- Kein Browser-Lauf in dieser Spur (kein Browserwerkzeug im Repo); Prüfung und Kontrast im Browser prüft der Integrator.

## Offen, nicht blockierend

- Ein noch offener alter Tab mit v1-Code baut beim nächsten Start aus dem alten Spielstand neu auf, wenn er den v2-Stand
  liest. Die App lädt sich bei neuer Fassung selbst neu (`controllerchange`, `app.js` letzte Zeile); Restrisiko nur bei
  gleichzeitig offenen Tabs.
- Startgröße seit b91ad25 ausgeliefert gemessen (gzip je Datei, te-q1): +24,8 kB von 60 kB gegen den Stand vor TE.
- Form C ist `judge()` (Partieblick, Karte `sicher`): passt für `sicherheit`, für `drohung` nur genähert.
- Kurschritte starten die Kur automatisch, sobald Heute mit Partiedaten gezeichnet wird; eine Frage an den Nutzer gibt
  es dafür nicht (docs/kompetenz.md, Punkt 10).
- Form E (Ernstfall) ist eine ganze Partie ab der Fehlerstellung und kann länger dauern als ihre geplanten Sekunden.
- `ladeKp()` läuft jetzt auch auf Heute (Starttab): beim Öffnen der App liest sie alle Partien und Fehler aus IndexedDB
  (ohne 3000er-Grenze), bisher nur auf Fortschritt. Bei der Geräteprüfung auf die Startzeit achten.
- Kurverlauf: Wochenquoten sind dünn (eine Woche Blitz hat oft unter 1500 Zügen); die Aussage über den Erfolg trifft
  weiterhin `status()` mit dem Vergleich seit Kurbeginn. Der Verlauf zeigt nur die Richtung.
- Ausgangswert aus Browser-Daten und spätere Zählung aus dem Profil sind dank `deckel()` vergleichbar, aber nicht gleich.

- Selbstauskunft `us` geht seit b6467e9 mit Export und Import (te-q2). Auf dem zweiten Gerät wartet sie in `m:'us'`,
  bis die Hintergrundauswertung den Fehler anlegt.

## B1: angefangene Prüfung bleibt offen (1072b5a, f370623)

- `transfer.js`: `ziehe` legt `offen[komp]` {t, paare, antworten} an und gibt eine offene Prüfung mit `fort:true` zurück,
  statt neu zu ziehen (auch in der 7-Tage-Sperre, auch ohne `pruef.json`). `mitAntwort` hält jede Antwort fest,
  `mitPruefung` schließt ab. Format in docs/kompetenz.md.
- `app.js`: Speichern nach jeder Antwort, beantwortete Stellungen übersprungen, Knopf „Prüfung fortsetzen: …“ mit
  „n von 24 beantwortet“. Zurück und Zurück-Geste öffnen „Prüfung unterbrechen?“ mit „Später fortsetzen“ und „Weiter
  prüfen“. Neuer Satz `pruef_weiter`, Cache `sc-35`.
- Tests: B1 in tests/te.test.mjs; TE.4 und tests/transfer.test.mjs (Sperre nach dem Ziehen jetzt nach gewerteter
  Prüfung) angepasst. Suite 394/0, check.mjs in Ordnung.
- Für die Browser-Nachprüfung: Das Blatt „Prüfung unterbrechen?“ hat oben den allgemeinen Knopf „Fertig“ (schließt,
  Prüfung geht weiter).

### B2 (9f7fb53)

- `app.js`: Die Urteilsfrage nennt den Zug am Satzanfang in deutscher Notation („Sf3: Ist dieser Zug sicher oder ein
  Fehler?“), an allen drei Stellen: `paarFrage` (Prüfung und Form D), `judge` und `urteil` (Form C, Partieblick).
  Die Stimme setzt Zugansage und festen Satz zusammen (`segments`), kein neues Audio. Cache `sc-36`.
- Test B2 in tests/te.test.mjs (Wortlaut in allen drei Funktionen, vertonbar für Figurenzug, Schlag, Rochaden, Matt,
  Umwandlung mit Schach). Suite 396/0, check.mjs in Ordnung.

### B3 (bb4f526)

- `app.js`, `paarFrage` (Prüfung und Form D): Nach „Fehler“ steht neben dem Brett der Knopf „Doch sicher“, solange
  kein Strafzug gezogen ist (Muster `pend` wie „Neu beginnen“). Antippen sperrt das Brett und wertet als „sicher“
  ohne Strafzug; nach dem Zug verschwindet der Knopf. Form C (`judge`, `urteil`) verlangt nach „Fehler“ keinen Zug,
  dort nichts nötig. Cache `sc-37`.
- Test B3 in tests/te.test.mjs läuft den echten Text von `input`, `choose` und `paarFrage` mit Attrappen (Doch sicher,
  Strafzug, Sicher). Suite 417/0, check.mjs in Ordnung.

## TE.8: Warum und Plan nach jeder Zugfrage (bccef54, 43125b5)

- `lernen.js`: Jeder Eintrag in `k.ziel` trägt `t` (Erklärung des Lektionszugs) und `plan` (nächste zwei eigene Züge
  derselben Runde, auch in Nebenrunden). `erklaerung(k, lessons)` → `{t, idee, plan, ende, titel}`, Plan mit Zugnummer,
  `ende` = Schluss der Runde, wenn weniger als zwei Züge folgen. Alle 1957 Zugkarten haben eine Erklärung.
- `app.js`, `zugKarte`: Nach der Lösung „Zug. t“ (derselbe Text wie in der Lektion, also derselbe Clip), dann „Die Idee: …“
  und „Als Nächstes: 5.d3, dann 6.0-0.“ stumm. Bei `ok` zusätzlich „Sollzug. t“. Nach einem falschen Zug kommt sofort
  nur die Idee der Lektion (einmal): `t` nennt meist den Zug und würde den zweiten Versuch verraten; die Karte endet erst
  mit dem richtigen Zug, dann steht die Erklärung da. „Richtig.“ allein gibt es nicht mehr.
- `train`: Eine richtige Zugkarte springt nicht mehr nach einer Sekunde weiter (der Text würde verschwinden), es kommt
  der Knopf „Weiter“. Zwischenspeicher der Zugkarten heißt jetzt `zugkarten-v2-…`, sonst fehlten am Handy `t` und `plan`.
- `erklaere(fen,san)` in `ctxK` und `ctxB` für Kofferpacken und Sparring; die Texte dort liegen in `kette.js`/`baum.js`
  (Shared Files), Einbau unter `wiring`. Cache `sc-38`.
- Tests TE.8 (Daten, Nebenrunde, Schwarz mit „…“, Zwischenspeicher; `zugKarte` mit Attrappen richtig sowie falsch dann
  richtig; Plan für Schwarz in deutscher Notation). Suite 420/0, check.mjs in Ordnung.

## TE.9 (3aff27c)

- `zugKarte`, falscher Zug ohne `w`-Text: Stockfish rechnet den Zug und den Sollzug (je 300 ms, parallel). Verlust
  = Wert für den Gegner nach dem Zug minus nach dem Sollzug. Ab 50 cp: „X ist es nicht. Darauf kommt: <Satz aus
  `gain()`>. Gegenüber dem Lektionszug kostet das etwa n,n Bauern.“ und die Widerlegung auf dem Brett (`wrongShow`,
  ab 150 cp drei Halbzüge, sonst einer). Bei Mattwerten keine Bauernzahl. Unter 50 cp: „X. Spielbar. Das Repertoire
  nimmt hier: Sc3.“ (bei mindestens 30 cp Vorsprung für den Zug ehrlich „Stockfish wertet ihn sogar höher“), danach
  die Erklärung `t` und ein Pfeil auf den Repertoirezug. „Bester Zug“ wird nie behauptet. Ohne Engine bleibt
  „X ist es nicht.“, mit `w`-Text läuft alles wie bisher ohne Engine. Schwellen als Konstanten in `zugKarte`.
- Stimme: Zug am Satzanfang bzw. nach dem Doppelpunkt; die Bauernzahl steht nur im Text, nicht in der gesprochenen
  Fassung. Für die neuen festen Sätze gibt es noch keine Clips (wie bei den übrigen Engine-Sätzen der Lektion).
- Bekannt: Im Zweig „Spielbar“ steht `t` des Repertoirezugs, beim anschließenden richtigen Zug noch einmal (gewollt
  laut Auftrag, die Karte endet erst mit dem Repertoirezug).
- Tests TE.9 (Attrappe für `analyse`): Ba6 verliert den Läufer (Satz, Kosten 3,3 Bauern, Folge bxa6 d3 auf dem
  Brett, Stimme ohne Zahl), Sc3 spielbar (Satz, Erklärung, Pfeil, keine Widerlegung; Variante „sogar höher“),
  `w`-Text ohne Engine, Engine aus. Die `zugKarte`-Tests reichen jetzt `analyse`, `gain`, `sonst` per
  `new Function` herein. Cache `sc-39`. Suite 429/0, check.mjs in Ordnung.

## B4 (60c1c29): Kompetenzen ohne Daten einzeilig

- `kompetenzHtml` (meine.js): Hat eine Kompetenz in keinem Kanal eine Messung (keine erste Begegnung, keine Prüfung,
  keine ausgewertete Partie mit eigenen Zügen), steht sie als eine Zeile `<div class="kp ko">` mit Name und „noch keine
  Daten“; für Rechnen dazu „(Partie: erst in Stufe 2 messbar)“. Sobald ein Kanal Daten hat, erscheinen alle drei wie
  bisher. Reihenfolge der Kompetenzen bleibt. CSS `.kp.ko` (Flex, Text rechts) in style.css.
- Test B4: leerer Stand zehn Zeilen ohne Kanäle; eine Begegnung bzw. eine Prüfung schaltet die Kanäle der einen
  Kompetenz frei. Cache `sc-40`. Suite 434/0, check.mjs in Ordnung.

## B5 (4e9e56e): Kurverlauf erst mit Daten

- `kurve` (meine.js): Hat die Hauptklasse in keiner gezeigten Woche einen Wert, gibt es kein Diagramm (vorher leeres
  SVG mit unbeschrifteter gestrichelter Linie). Der Text darunter sagt dann „Seit Kurbeginn noch keine Partie in
  <Klasse>, die Kurve erscheint mit der ersten Woche mit Partien.“ Mit Daten trägt die gestrichelte Linie die
  Beschriftung „Ausgangswert x“ (`<text class="bt">`, CSS `.kv .bt` in style.css).
- Test B5: leere Daten und nur Schnellschach ohne Diagramm; mit Daten Linie samt Beschriftung. Cache `sc-41`.
  Suite 435/0, check.mjs in Ordnung.

## TE.10 (3825548): warum.json eingehängt

- `lernen.js`: `erklaerung(k, lessons, warum)` hängt den Eintrag aus `warum.json` als `w` an (Karten-ID `z|epd|SAN`), ohne
  Datei `null`; `t` bleibt erhalten.
- `app.js`, `zugKarte`: Mit Eintrag steht nach der richtigen Antwort `warum` statt `${Zug}. ${t}` (der Satz beginnt schon
  mit dem Zug), danach die Sätze aus `nicht`, die Idee und `plan.s` statt „Als Nächstes“. Ein falscher Zug aus `nicht`
  bekommt seinen Satz und seine Folge (`f`) auf dem Brett, ohne Engine; unter 50 cp keine Widerlegung, Pfeil auf den
  Repertoirezug. Lektionstext `w` geht weiter allem vor. Alle Sätze aus `warum.json` bleiben stumm (`v=null`), bis sie
  vertont sind. `warum.json` lädt mit den Lernkarten (`lade(..., null)`); `warum.js` und `warum-wert.json` lädt die App
  nicht.
- `sw.js`: `warum.json` eingetragen, Cache `sc-43`.
- Stimme: Auf den 59 Karten des Piloten spielte die richtige Antwort bisher den Clip `${Zug}. ${t}`; jetzt steht dort
  `warum`, stumm. Wer mit Stimme übt, hört auf diesen Karten nach der richtigen Antwort nichts, bis `warum.json` vertont
  ist. Entscheidung beim Integrator (Wiring): so lassen oder bis dahin den Clip von `t` zu `warum` abspielen.
- `erklaereZug` (Kofferpacken, Sparring; Integrator 792a164) liefert jetzt auch `w`; `kette.js` und `baum.js` nutzen
  weiter `t` (mit Clip).
- Tests (drei): Eintrag geht vor `t`, stumm, kein doppelter Zug; falscher Zug aus `nicht` ohne Engine mit Folge, spielbar
  ohne Widerlegung; ohne Eintrag und ohne Datei wie TE.8.

## Nächster Schritt

Alle Punkte des Abschnitts TE erledigt (TE.1 bis TE.10, B1 bis B6), `done: true`. Beim Integrator: Wiring
`tools/meine.py`, Audio für die neuen Sätze aus B6 und später aus `warum.json` (siehe Beiblatt).
