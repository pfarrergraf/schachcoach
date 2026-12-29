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

- ST.2 Teil Coach-Runde (bereit 618d543, ST.2 noch nicht abgehakt): `coachpartie-lauf.js` `aufbau().sag` gibt jedem Satz ohne
  eigene Stimme die Sprechfassung (der deutsche Text; vorher `null` bei Zug, Zahl, Name). Fehlt ein Baustein, bleibt er über
  `segments()` stumm. Übersicht des Systems („N von M Varianten gesehen“) bleibt als Statistik stumm (`v=null`).
  „Dein Zug? (Zug N)“ spricht nur „Dein Zug?“, einmal je Runde (`spiele`, `abwaegenUeben`; „Selbst spielen“ ist eine eigene
  Runde). `voice.js` `sprechfassung()`: „Diese Stellung kennst du auch über …“ mit mehr als vier Halbzügen wird gesprochen zu
  `KURZ_UMSTELLUNG`. `MV`/`ZN` kennen jetzt auch „…“ (deText schreibt `…exf4`; vorher blieben solche Sätze stumm).
  Abbruch beim Ziehen: `app.js` `input` ruft schon `hush()` (B.onmove), nichts zu ändern.
  Test `tests/st2.test.mjs`. Gate grün: 1413/1413, `node tools/check.mjs` ohne Fehler (3 Hinweise wie auf main).
- ST.2 Teil Sparring (bereit 6f57ff5): `baum.js` `baumSparring` spricht Hinweise, Ende und Begleiter ohne `v` über `sprechfassung`;
  „Gesucht war X (Zug N).“ gesprochen „Gesucht war: X.“ (wie `kette.js`, `app.js`); „Dein Zug im Repertoire? (Zug N)“ gesprochen „Dein Zug?“; „Richtig.“ spricht.
  Dieselbe Sprechfassung („Dein Zug?“, „Richtig.“, gekürzte Zugumstellung, im Weiß-Baum zweimal hintereinander) höchstens einmal je Lauf.
  Buchende weiter über die Aufgabenzeile, Statistik stumm. Alte Tests BE.3/BE.23 (`tests/be.test.mjs`) und RU.9 (`tests/ru9.test.mjs`)
  verlangten „stumm“ bzw. genau eine gesprochene Aufgabe: auf die ST-Regel angepasst. Begleiter mit `v:null` sprechen die Sprechfassung (getestet). Gate grün: 1416/1416, check ohne Fehler.
- ST.2 Teil Kofferpacken (bereit 293a571): `kette.js` `kettenLauf`/`zugSpielen`: Blockansage, „Spiele alles von vorn bis Zug N.“,
  „Wie viele Züge weiter?“, „Gesucht war: X.“, Erklärung zum gesuchten Zug (über `sprechfassung`) und „Noch einmal ab Zug N.“ höchstens
  einmal je Lauf gesprochen (`einmal(s,v)`, Set je Kofferpacken-Zustand in einer WeakMap); Warum-Frage „Zug N: …“ gesprochen nur die Frage.
  „Geschafft: x von y Zügen.“ steht nur im Kopf (Statistik). Zahlen („bis Zug 8“) bleiben gesprochen (ST.1-Bausteine). Test in
  `tests/st2.test.mjs` (zwei Fehler am selben Zug). Gate grün: 1444/1444, check ohne Fehler.
- Beobachtet für ST.3: „Eröffnung: Damenbauernspiel: beschleunigt London-System.“

## Nächster Schritt

ST.2 erledigt für Coach-Runde, Sparring, Kofferpacken, Fallen (b664b1a), Vertiefung (186f3ed) und Lektion (1d27292: „Dein Zug?“
höchstens einmal je Lauf, dasselbe Gesagte auch für die Stolperer; übrige Lektionsmeldungen sprechen schon, Statistik stumm). Im Code
belegt: `input` ruft beim Zug `hush()` → `V.hush()`, der Ton bricht beim Ziehen ab. Offen vor dem Abhaken von ST.2: Browser-Prüfung
von Reihenfolge und Dauer (Port 8988, Coach-Runde „Selbst üben“ und eine Lektion; `V.talk` mitschneiden). Danach ST.3.
