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
- ST.2 abgehakt (bereit 2a618a5), mit offenen Nachprüfungen (siehe Nächster Schritt): Browserprüfung mit Chromium (headless, Port 8988, `voice.js` `talk`/`hush` im Server
  mitgeschnitten, `audio/` nicht ausgeliefert). Coach-Runde „Mit dem Coach spielen“ (8 Züge, dreimal „Selbst spielen“) und Lektion
  ital-main (als gelernt, 9 Züge, ein Fehlzug): Ton in der Reihenfolge der Schrift („Eröffnung: …“, „Der Gegner spielt …“, Absicht),
  jeder eigene Zug ruft `hush` (Ton bricht ab), keine Konsolenfehler. Gefunden und behoben: nach „Selbst spielen“ (`vertiefen`,
  `abwaegenUeben`) kam „Dein Zug?“ noch einmal, direkt nach „Spiel von hier aus selbst weiter.“; jetzt nur in der Schrift
  (`spiele` o.zugGesagt). Danach im Browser einmal „Dein Zug?“ je Runde. Dauer der Clips nicht messbar (keine Clips, `audio/` tabu):
  die Hörprobe mit echten Clips macht der Integrator nach dem Einsprechen (ST.4). Ohne Index läuft `pump` sofort durch: geprüft sind Reihenfolge und der Aufruf von `hush`, nicht der Abbruch eines laufenden Clips. Gate grün: 1483/1483, check ohne Fehler.
- Nachprüfung 1 zu ST.2 erledigt (bereit 6f39b82): Coach-Runde und Fallen sprechen dieselbe Sprechfassung höchstens einmal je Runde bzw.
  Variante (`coachpartie-lauf.js` `aufbau`: Set des Gesagten, `neueRunde()` in `coachLauf`/`fallenLauf`; `sag` gibt zurück, ob gesprochen).
  Gilt auch für „Selbst spielen“ und Vertiefung innerhalb der Runde (dasselbe `sag`). Ist FEST.selbst stumm (zweites „Selbst spielen“),
  spricht das erste „Dein Zug?“ danach (`vertiefen` zugGesagt nur bei gesprochenem Satz; `abwaegenUeben` ebenso). Die gekürzte
  Zugumstellung kommt jetzt im Test vor (London, zweimal in einer Runde: einmal `KURZ_UMSTELLUNG`, dann stumm). Tests in
  `tests/st2.test.mjs` (alte Tests „jede Meldung spricht“ auf die Regel angepasst). Gate grün: 1504/1504, check ohne Fehler.
- Beobachtet in der Lektion (nicht ST): ein bewusst falscher erster Zug (a3 statt e4) zählt als „Weiter geht es mit: e4“, am Ende
  „Fehlerfrei. Stark!“; gesprochen wird dabei „a3.“ allein.

## Nächster Schritt

Vor ST.3 noch zwei Nachprüfungen zu ST.2 (die erste ist erledigt, bereit 6f39b82):
1. Dauer und Abbruch mit gedachtem Index: im Prüfserver `voice.js` `load`/`pack` auf einen erfundenen Index mit kurzem stillen AAC
   (ffmpeg nach /tmp) umbiegen, nie `audio/`; dann prüfen, dass ein laufender Clip beim Ziehen abbricht und `quiet()` wartet.
2. Den Fall des Eigentümers fahren: „Selbst üben“ (`fallenLauf`, über das Menü am Ende einer Lektion, app.js `[data-l]`), nicht nur
   „Mit dem Coach spielen“; im Lektionslauf blieb `#acts` am Ende 40 s leer (Ursache klären). Im Browser auch prüfen, dass sich
   Sätze einer Runde nicht mehr wiederholen.
Danach ST.3 (Eröffnungsnamen beugen, „Beschleunigtes London-System“).
