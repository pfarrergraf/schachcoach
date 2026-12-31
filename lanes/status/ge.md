# Spur GE – Eröffnung als Lernweg: erst Einführung, dann üben

## Nächster Schritt

Spur fertig (GE.1–GE.6, GE.4 abgehakt). Offen nur Verdrahtung durch den Integrator (Beiblatt `wiring`: sw.js mit den Kursdateien, Stimme neu aufnehmen).

## Stand 31.12. (GE.4 fertig)

- `kapitel/vorstoss.js`: `einfuehrung:'e-caro-kann'`, `einfuehrungBis:'Der Hebel gegen die Kette'` (Teil 13). Zuordnung: e-caro-kann ist der einzige
  Caro-Kann-Kurs, seine Hauptlinie ist genau 3.e5 Lf5. Einführung = sieben Kurskapitel ohne Vertiefung, sechs Minuten im Lesetempo (gesprochen etwa sieben,
  wie Göring): Wer steht besser?, Die Antwort auf e4, Springer f7, Läufer h5, Läufer vor e6 heraus, Weiß tauscht den Läufer, Hebel gegen die Kette.
  Nachteil offen benannt: Teil 1, 3 und 5 (etwa zwei Minuten) gehören zur klassischen Variante und zum Abtausch; der Film kann nur vom Anfang laufen (Teil 10
  knüpft an Teil 2 an), und wer Caro-Kann nicht kennt, sieht so „erst der Läufer, dann e6“. Mit Teil 14 („Den Bauern zurückholen“) wären es gesprochen über acht
  Minuten (dieselbe Grenze wie Göring); die Einführung endet darum mit Schwarz für den Moment einen Bauern zurück, wie Teil 13 selbst sagt. Das Zurückholen
  ist das erste Kapitel unter „Vertiefen“, dort stehen auch Abtausch, Lf4, Sf3 und Lc4.
- Fallen-Blick (GE.2) für Vorstoß: `erklaert.folge` für jagd, zuweit (zeig-caro-vorstoss, film-c-h4, Sturm auch film-c-bajonett), stoss, verpufft
  (kap-vorstoss-e6), gift, geschenk (kap-vorstoss-b2, geschenk auch film-c-f4). **Ohne Eintrag**, weil weder Folge noch Kurskapitel das Muster zeigt:
  zufrueh (c5 vor e6), springer (Sd4-f5, Sc3-b5), diagonale (Dh4+), fessel (Lb4; film-c-c4zug zeigt dort Da5+ Dd2). Sie bleiben im Blick wie bisher (sonst
  verschwänden sie für immer, sobald eine Nachbarfalle erklärt ist); die Folge am Brett nach der Antwort erklärt sie. Eine eigene Folge für diese vier wäre
  ein späterer Punkt.
- Tests `tests/ge-lernweg.test.mjs` (+3): Einführung aus e-caro-kann (Grenze, Dauer 5–8, jedes Kurskapitel genau einmal, Zurückholen zuerst unter
  Vertiefen), Film vom Anfang bis zur Grenze über `spiele` (Kursstand bis = Grenze), Fallen-Blick-Zuordnung und Lagesatz „Wir stehen im Caro-Kann nach 4… e6“.
  Gate: 2355 pass, 0 fail; check ok.
- Browserprobe `tests/ge-sicht.mjs` (nicht im Gate; Port 9005, 390×800 und 412×790, hell und dunkel; Bilder /tmp/ge-sicht): neuer Nutzer → Eröffnungen →
  Göring: Knopf „Einführung ansehen“, startet den Film „Matt in neun Zügen“; nach der Einführung „Weiter“ mit „Als Nächstes: Zeig mir: Die Dame auf b3
  gegen f7“; danach Fallen-Blick mit „Wir stehen im Göring-Gambit nach 7. 0-0, und Schwarz ist am Zug.“ vor der Frage; nach den Abfragen „Selbst spielen:
  Spiel du Schwarz, ich stelle Fallen“ mit Ankündigung der Falle, Muster und „Zuerst ziehe ich die Anfangszüge vor …“. Vorstoß: „Einführung ansehen“, Film
  beginnt mit „Wer steht besser?“. Keine Seitenfehler, kein waagrechtes Scrollen, Brett und Knöpfe im Bild. Film und Abfragen spielt die Probe nicht ganz
  durch: an ihren Grenzen setzt sie den Stand so, wie ihn das Ende des Schritts schreibt, und folgt wieder dem großen Knopf.
- Beobachtungen außerhalb der Spur (app.js, Abspieler/Knopfleiste): (1) Zu Beginn einer Partie kommen alle Ansagen auf einmal, die Liste rollt im Lesetempo
  nach; bei 412×790 ist die letzte Blase („Wir steigen ein paar Züge später ein.“) etwa zwei Sekunden lang 16 px angeschnitten. (2) Im Fallen-Blick steht
  während der Ansage „Weiterspielen“ neben „Guter Zug“; bei 390 px ist „Guter Zug“ halb verdeckt und „Falle!“ erst nach dem Rollen der Reihe oder nach der
  Ansage zu sehen (so gebaut, app.js Z. 218). (3) Vorstoß hat 27 Abfragen (13 Folgen, 5 Blicke, 5 Vorausschauen, 4 Musterpartien), Göring 10; frei spielen braucht davon nur Folgen und Blicke (18 gegen 6); „Gegen mich spielen“ schlägt
  also lange zuerst die Abfragen vor (nie gesperrt, „Trotzdem spielen“).

## Stand 31.12. (GE.3 fertig)

- `kapitel.js`: keine Blase mehr aus Zug plus Rest. „Darauf kommt:“ + Zug → `daraufSatz` („Darauf kommt Sxe5.“), „In der Partie kam:“ + Zug → `partieSatz`
  (ohne Zugnummer: „20. Sxe5“ und „20… Sxe5“ sind für die Stimme derselbe Clip), Rochade in Worten. Fallen-Blick: `lage()` und `willSatz` („Schwarz will
  kurz rochieren.“) jetzt mit Stimme; Vorausschauen: `vorausSatz` („Es folgen 7. Lc4 Sf6.“) mit Stimme; „Du bist am Zug.“ ist `SATZ.dran`.
- `texte(K,T)`: mit Baum zusätzlich Lage und Zug je Ort, „Darauf kommt …“ nach jedem teuren Zug im Baum, „Besser als …“ nach jedem ungenauen, jede Frage,
  die `vorausFrage` stellen kann, Partiezüge der Musterpartien (Göring 325 → 878, Vorstoß 692 → 1672 Sätze). Rückfall bleiben nur Stockfish-Züge abseits
  des Baums (pruefen, Partie nach dem Baum). `tools/stimme.mjs` und `tools/ton-ganz.mjs` geben den Baum mit.
- `tests/ge-saetze.test.mjs`: zehn geloste Runden je Übungsform (Blick, Partie Weiß/Schwarz mit Stufe 1–3, Hauptweg, Vorausschauen, Gegen Stockfish,
  Musterpartie), beide Kapitel; Mutationsprobe: ohne Baum-Sätze werden 10 von 12 Tests rot. Vorstoß-Schrittsätze („greift/deckt …“) gegen die Stellungen
  geprüft: keine leere Behauptung gefunden.
- Sechs Titel, die mit einem Zug anfingen („f4: Hol dir den Bauern b2“, „Lxf7+ zur falschen Zeit“ …), sind jetzt ganze Sätze; geschenk (Lg5): der Satz
  über die Dame b2 steht beim Schritt Dxb2. `tests/kapitel.test.mjs` prüft `texte(K,T)` gegen `tools/stimme.mjs`.
- Gate: 2332 pass, 0 fail; `tools/check.mjs` ok. `ton-ganz`: 98 % ganz. Bereit: 10054a15.

## Stand 31.12. (GE.5/GE.6 fertig, auch Vorstoß)

- `kapitel/vorstoss.js`: alle 39 Orte `{f, b}`, alle 22 freien Züge `{f}`, Sätze je Schritt in Gegenwart, Drohungen im Satz des Zuges, erster Satz von b
  = `Kp.besserSatz`. Linien aus `tools/kapitel-orte.mjs vorstoss --linien` (Tiefe 24), `--pruef` ohne Meldung, Werte Tiefe 28 in `kapitel/vorstoss-folgen.json`.
- Texte korrigiert, die nicht stimmten: jagd `Sc3 e6 g4|Le4` (lobte e4, richtig ist g6), springer `…Dxb2 De1|Da3` (c4 kostet 6,6 Punkte, nur cxd4),
  stoss `…Dxd3|Sd7` (kein Matt auf g6 nötig, der Springer d7 geht verloren), gift frei (Läufer e3 statt „nicht mehr auf c1“), geschenk `Le3 Db6|Sc3` (b3 fiel weg),
  zuweit `h4 h5|g4` (c4 fiel weg), diagonale frei, stoss `Sf3 Sd7 Ld3|Lg6`.
- `kapitel.js`: Folgen-ID enthält den Köderzug (Falle und Zwilling am selben Weg hatten dieselbe ID). Partie: das Spiel endet erst, wenn die gezeigte Folge
  gespielt ist (bei `nach:0` fehlte sonst der letzte Satz des Coachs, z. B. geschenk `…Db6|Lg5` 12.Lxd2).
- Tests: `tests/ge-folgen.test.mjs` prüft Göring und Vorstoß (Daten Pflicht, Länge, Textprüfung mit Zeitform, Leiste, Bilanz in `texte()`), dazu Partie mit
  Schwarz gegen eine Falle von Schwarz (Coach-Satz vor dem eigenen Zug). Gate 2314 pass, check ok.

## Stand 31.12. (GE.5/GE.6 Göring fertig, Vorstoß offen)

- `kapitel/goering.js`: je Ort ein viertes Feld `{f, b}` (Format wie folgen.js): f = nach dem Köder die Strafe Zug für Zug, b = statt des Köders der
  bessere Zug; frei `{f}` = wie es nach dem guten Zug weitergeht. Sätze in Gegenwart zum Zug auf dem Brett, Drohungen des Gegners im Satz seines Zuges
  (7…Sg4: „Zusammen mit dem Läufer c5 greift er f2 an.“). Erster Satz von b: „Besser als 7… Lxf3 ist für Schwarz 7… Dd7. …“ (Antwort ge-bestens1),
  Dame b3 bis 8…Ke7 9.De6 matt. `falle.strafe` bleibt nur für den Kurs (gleich wie im Plan, `tests/goering-kapitel.test.mjs`), das Kapitel sagt ihn nicht.
  Texte korrigiert, die nicht zur Stellung passten (e5-dd5 #2: Springer geht nach g4, nicht e4; sg5-dh5 #0: d5 vor Se5 laut Tiefe 24; Gabel frei: Sc3 ist gefesselt).
- `kapitel.js`: `ortFolge` (ohne Daten: beste Folge aus dem Baum ohne Sätze, besserer Zug mit `besserSatz`), `folgeWerte` (W aus
  `kapitel/<id>-folgen.json`, sonst Baum; der Baum sagt bei 10.Lxe6 +2,3, Tiefe 28 +3,5), `bilanz`/`wertSatz`/`materialSatz` (Bewertung in halben Bauern und
  Material getrennt, endlich viele Sätze, alle in `texte()`), `vorfuehren`: Abspieler, dann Bilanz, „Weiter“ oder „Noch einmal zeigen“.
  Fallen-Blick: nach jeder Antwort Folge; bei Falle erst die Strafe (wer „Falle!“ sagt, zieht sie zuerst selbst), dann der bessere Zug auf der Stellung davor.
  Partie: in die Falle getappt → Strafe am Brett; nach dem Köder des Coachs spielt der Coach die Folge (`skr`), sein Satz kommt vor dem Zug des Lernenden.
  „Am besten ist:“ entfällt überall (Partie: `besserSatz` mit Pfeil auf der Stellung davor; Vorausschauen: `besserSatz` bei falscher Wahl).
  `zeigeFolge` lässt die Leiste mitlaufen; Leiste vor jeder Frage leer.
- `app.js` `ctxKap`: `zeig(F,w)` = `Fo.zeige` mit `zgPlayer`, eigene Leistenwerte, kein `bar`; `wert(w)` = Leiste mit Platz; `kapSchritt` reserviert die Leiste.
- `tools/kapitel-orte.mjs` (neu): Werte, `--pruef` (jeder Zug jeder Folge gegen den besten, Tiefe 24: Göring ohne Meldung), `--linien`.
  `tools/goering-folgen.mjs`, `tools/kapitel-folgen.mjs`: behalten die Werte der Orte (eine Zeile je Datei).
- Browser (Port 9005, 390×800 hell, 412×790 dunkel): Leiste leer vor der Antwort, dann läuft sie mit; Folge mit Zurück/Pause/Vor, Bilanz, keine Seitenfehler.
- Nachtrag: alle Folgen mindestens zwei Züge je Seite (14 verlängert, `--pruef` ohne Meldung); Partie: nach der Strafe erst die Folge im Abspieler aus der
  eigenen Sicht, dann „Jetzt spielst du die Folge selbst weiter.“ (`SATZ.selbst`), mit Uhr ohne Unterbrechung.
- Tests: `tests/ge-folgen.test.mjs` (9, mit Zeitform-Prüfung je Schritt). Gate 2304 pass, check ok.

## Stand 31.12. (GE.2 fertig)

- `kapitel.js`: `vorFrei` – frei spielen erst nach Einführung und Abfragen; Abfragen erledigt = alle Schritte `zeig` und `blick` (jede Falle gezeigt und
  erkannt), `voraus`/Musterpartien zählen nicht (voraus kommt erst nach der Theorie). `partien(st)` = `st.p` (zu Ende gespielte Partien; wer vorher pb:/pw:
  oder Wiederholungen hatte, gilt als erfahren). `spiel`: erste Partie immer Stufe 1 mit Satz `erste`, in den ersten drei `vorab`/`vorab_schnell`,
  Anfangszüge über `ctx.pause(VOR_MS=900)` (Weiterspielen/Tippen spult vor), danach `ctx.sprungEnde()`. `erklaert`/`blickWahl`: Fallen-Blick nur mit Fallen,
  deren Folge oder Kurskapitel gesehen ist, sonst zuerst die Folge. `lage`: Satz vor der ersten Blick-Frage („Wir stehen im Göring-Gambit nach 7. Db3, und
  Schwarz ist am Zug.“).
- `kapitel/goering.js`: `erklaert:{kurs,folge}` je Falle; lxf7-sg5, sg5-dh5, lxf7-zu-frueh nur in Vertiefungen (Teil 9–11).
- `app.js`: `data-kf` mit `frei:1`; in `kapSchritt` die Wahl „Erst die Einführung“/„Erst die Abfragen“ (vorgeschlagen) oder „Trotzdem spielen“;
  Hinweistexte an den Knöpfen; `ctxKap.sprungEnde`.
- `lernweg`: mit Einführung führt der große Knopf nach ihr erst durch alle offenen `zeig`/`blick` (sechs Schritte beim Göring), dann Station für
  Station wie bisher; sonst stünde frei spielen erst nach rund 15 Schritten. `spiel` setzt `B.can=null` vor den Anfangszügen (nach „Aufhören“ blieb es stehen
  und verdeckte „Weiterspielen“).
- Offen für später: neue SATZ-Sätze (`erste`, `vorab*`, `frei_*`, `erst_zeigen`) noch ohne Aufnahme; `lage()` steht ohne Stimme (wie „… will X spielen“), in
  GE.3 klären. Die Vorstoß-Seite zeigt die Wahl auch, ihr Wortlaut „Abfragen“ passt erst mit GE.4.
- Tests: `tests/ge-lernweg.test.mjs` (+5). Gate 2295 pass, check ok.

## Stand 31.12. (GE.1 fertig)

- `kapitel/goering.js`: `einfuehrung:'e-goering'`, Grenze als Daten `einfuehrungBis:'Der Springer springt nach e4'` (Teil 8) mit Begründung im Kommentar:
  Einführung = Kurskapitel 1, 2, 4–8 ohne die Vertiefung „Zwei Bauern statt einem“ (Idee, Zugfolge, drei Muster und die zwei Fallen daraus), geschätzt
  6 Minuten im Lesetempo des Films (gesprochen eher 7); mit der ruhigen Verteidigung wären es über 8.
- `kapitel.js`: `einfuehrung(K,kurs,Ku)` (Film = Kurs bis zur Grenze, Kapitel der Einführung, Vertiefen = alle übrigen, Dauer), `einfGesehen`,
  `lernweg(K,st,tag,stand,E)` (Abfragen/Üben, Vertiefen mit „gesehen“, großer Knopf: Einführung bis gesehen, weiter am Anfang des ersten ungesehenen
  Kapitels, sonst `naechstes`). Gesehen nur aus `stand.ku['e-goering'].bis` (im Fluss gezählt).
- `app.js`: `kapHol` lädt den Kurs der Einführung mit (`kurse.js` erst dann); `kapEinf` spielt den gekürzten Kurs im Abspieler des Kurses
  (`Kl.spiele`, Vertiefungen still übersprungen, ohne die gemerkte Wahl zu ändern; gebucht wie im Kurs). `kapSeite` zeigt für Kapitel mit Einführung
  `kapLernweg`: 1. Einführung, 2. Abfragen, 3. Selbst üben und spielen (mit „Gegen mich spielen“), 4. Vertiefen (`data-kvt` → `kursStart(kurs,nr)`).
  Großer Knopf `data-kn`: „Einführung ansehen“ / „Einführung weiter ansehen“ / „Weiter“ mit „Als Nächstes: …“. Vorstoß unverändert (keine Einführung, GE.4).
- Test `tests/ge-lernweg.test.mjs` (Grenze, Dauer 5–8 min, Knopf leer/teilweise/ganz, Vertiefen-Stand, Film läuft bis zur Grenze ohne Vertiefungsfrage).
- Browser kurz (390×800 hell/dunkel, 412×790, Port 9005): Seite mit vier Abschnitten, Knopf startet den Film „Matt in neun Zügen“; mit Kursstand bis 20
  „Einführung weiter ansehen“, bis 44 „Weiter“ + „Als Nächstes: Zeig mir: Die Dame auf b3 gegen f7“, startet „Zeig mir“; keine Seitenfehler.
- Offline: ohne `kurse.js`/Kurs im Cache fällt die Seite auf die bisherige Form zurück (Einführung erst, wenn `sw.js` sie vorhält, siehe `wiring`).
- Für GE.2 zu klären: `naechstes` geht Station für Station (Zeig, Blick, Spiel, Theorie, Voraus), wechselt also zwischen Abschnitt 2 und 3. „Nach den
  Abfragen“ für die Sperre von „Gegen mich spielen“ festlegen (alle Abfragen oder die der ersten Station); `voraus` nicht vor die Theorie ziehen.
- Gate: 2286 pass, 0 fail; check ok.
