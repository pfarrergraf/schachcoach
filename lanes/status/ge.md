# Spur GE – Eröffnung als Lernweg: erst Einführung, dann üben

## Nächster Schritt

GE.2 (Reihenfolge laut Antwort 31.12.: GE.1, GE.2, GE.5+GE.6 in einem Zug, GE.3, GE.4): „Gegen mich spielen“ und „Mit Uhr“ erst nach Einführung und
Abfragen, sonst kurze Wahl „Erst die Einführung“ / „Trotzdem spielen“ (Knöpfe `data-kf` in `kapLernweg`, `app.js`); erste Partie immer Stufe 1 mit
Ankündigung; Anfangszüge in Ruhe (antippen überspringt), in den ersten drei Partien sagt der Coach vorher, was passiert; Fallen-Blick nur mit erklärten
Mustern und einem Satz zur Lage vor der ersten Frage.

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
