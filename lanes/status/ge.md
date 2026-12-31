# Spur GE – Eröffnung als Lernweg: erst Einführung, dann üben

## Nächster Schritt

GE.5 + GE.6 in einem Zug (Reihenfolge laut Antwort 31.12.): nach jeder Antwort im Kapitel die Folge am Brett zeigen (Abspieler wie Zeig mir), Bewertungsbalken
im ganzen Kapitel; „Am besten ist:“ immer mit wem und anstelle welches Zuges, Brett auf diese Stellung zurückstellen; in der Falle Dame b3 8…Ke7 9.De6 matt
wirklich zeigen (Antwort ge-bestens1). Danach GE.3, GE.4.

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
