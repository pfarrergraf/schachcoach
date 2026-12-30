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

- Nachprüfung 2 zu ST.2 erledigt (bereit a2933c1): Ursache des leeren `#acts` gefunden. Wer in den ersten Millisekunden eines Clips
  zieht, bekam die Absage (AbortError) des alten `play()` erst, als der neue Clip schon lief; ihr `end` löschte dessen Handler, `pump` hing,
  `pause()` wartete. Im Browser (Lektion ital-main, Zug 0 ms nach Clipstart) stand die Lektion 41 s. Jetzt beendet nur der Clip, dem
  `el.onended` gehört; `hush` beendet den laufenden Clip sofort (`opt.spricht` meldet das Ende auch beim Abbruch; `end` unverändert, der
  Textabgleich in `tests/ma-einbau.test.mjs` bleibt gültig). Test `ST.2: Zug mitten im Clipstart …` in `tests/st2.test.mjs` mit
  browsernaher Audio-Attrappe: rot ohne, grün mit der Korrektur. Browser danach: Abbruch nach 0,02–0,17 s, je Clip Beginn und Ende,
  Runden 3/4 je 12 s statt 20 s bzw. 41 s Stillstand. „Selbst üben“ nach der Lektion (9 Züge, Variante zu Ende): kein Stillstand, jeder Zug
  ruft `hush`, „Dein Zug?“ einmal je Runde, keine Konsolenfehler. Gate grün: 1505/1505, check ohne Fehler.
- Prüfskript liegt jetzt im Repo: `node tests/st-browser.mjs lektion|fallen|abbruch [lektions-id]` (`D=<ms>`: Zug so viele ms nach
  Clipstart). Port 8988, `audio/` und `sw.js` -> 404, gedachter Index: jeder Baustein „vorhanden“, spielt 2 s stilles AAC aus /tmp.
  **Nicht mit echten Clips geprüft** (die Antwort vom 29.12. wünscht das): `audio/` ist für die Spur Tabu-Pfad. Für den Lauf mit echten
  Clips muss der Integrator im Server `/audio/` durchreichen statt des gedachten Index (Zeilen `u=='/audio/index.json'` und
  `'/audio/still.m4a'` sowie die Ersetzung `segments(t,k=>…)` in `patch['voice.js']` entfernen).
- **Nicht bestanden** (Prüfung „Sätze einer Runde wiederholen sich nicht“): In „Selbst üben“ beginnt jede Antwort auf einen eigenen Zug mit
  „Das ist der Zug deines Repertoires.“ (9-mal in einer Variante, /tmp-Lauf ab Zug 2). Die Sperre aus Nachprüfung 1 vergleicht ganze
  Sprechfassungen; der Satz hängt jedes Mal an einer anderen Erklärung. Nach ST.2 („wiederholte Sätze höchstens einmal je Runde“) ein Verstoß,
  schon vor a2933c1 so. Behoben in Nachprüfung 3 (f241c3c).
- Beobachtet: In „Selbst üben“ heißt es „Eröffnung: Königsspringerspiel: normal Variante.“ (doppelter Doppelpunkt, ungebeugt), in der Lektion
  „Das ist das Königsspringerspiel, Normalvariante.“ – Testfall für ST.3. In der Lektion kommt der Name nach der Aufgabenfrage
  (`app.js` Kopfzeilenname über `queueMicrotask`), in „Selbst üben“ zuerst.

- Nachprüfung 3 zu ST.2 erledigt (bereit f241c3c): satzweise Sperre in `coachpartie-lauf.js` `aufbau().sag`. Ein fester Satz (FESTE, also
  `Co.FEST` ohne {…}) in einer längeren Sprechfassung spricht nur beim ersten Mal je Runde, danach die Fassung ohne ihn; die Schrift bleibt.
  Bei eigener Stimme (v) nichts herausgeschnitten. Test `ST.2 Fallen: der feste Satz zum eigenen Zug spricht einmal je Variante …` (Englund,
  alle Varianten): rot ohne, grün mit der Korrektur; die Prüfhilfe `einmalJeRunde` bildet die Satzregel nach. Browser
  (`node tests/st-browser.mjs fallen`): in „Selbst üben“ einmal „Das ist der Zug deines Repertoires. …“, danach nur noch die Erklärungen,
  keine Konsolenfehler. Gate grün: 1506/1506, check ohne Fehler.

- Nachprüfung 4 zu ST.2 erledigt (bereit 6fe6383): `abwaegenUeben` nimmt `opt.sag` (Sprecher des Laufs, neu `sprecher(ctx)` in
  `coachpartie-lauf.js`) und `opt.einmal` für „Dein Zug?“; `baumSparring` legt je Lauf einen Sprecher an und gibt ihn mit seinem `einmal`
  weiter. Zwei Abwägungen in einem Sparring-Lauf kommen mit den heutigen Tafeldaten **nicht** vor (die vier Tafelstellungen liegen auf
  getrennten Wegen: 4…Lg4 / 4…Sf6, London …c5/…e6 / …h6); die Änderung ist vorbeugend, nicht an einem echten Lauf nachgestellt.
  Musterkarten bleiben je Karte eine eigene Runde (keine echte Karte steht auf einer Tafelstellung). Test `ST.2 Abwägung: zwei Abwägungen
  mit dem Sprecher eines Laufs …` (rot ohne, grün mit), dazu Quelltextprüfung der Weitergabe in `baum.js`. Gate grün: 1507/1507, check ohne Fehler.

- Nachprüfung co-q4 im Browser erledigt: `node tests/st-browser.mjs fallen` schneidet jetzt `vonSelbst` mit (Lesezeit, Start, „weiter“) und
  zieht Bilanz. „Selbst üben“ nach ital-main, 9 Züge: 9-mal von selbst weiter, 0-mal vor der Lesezeit; 7-mal teils stumm („Das ist der Zug
  deines Repertoires.“ schon gesagt, steht nur in der Schrift), gewartet trotzdem die volle Lesezeit über die ganze Schrift (z. B. 3968 ms bei
  3968 ms, 15761 bei 15748). Der 2-s-Clip der gedachten Stimme endet lange vorher; `pause` wartet auf Zeit **und** Stimme. Ganz stumm (kein
  talk nach dem Zug) kam im Lauf nicht vor; die Wartezeit hängt nicht an der Stimme. Keine Konsolenfehler. Gate grün: 1507/1507, check ohne Fehler.
- Beobachtet (nicht ST, für CO): die ersten Züge warten 16–17 s (Schrift mit rund 260 Zeichen × 62 ms); ohne Tipp aufs Brett wirkt das lang.

- ST.3 erledigt (bereit 9839344, abgehakt): `vertiefung.js` `nameDe` macht aus dem rohen Namen (repertoire.json `nm`, openings.json, mit
  oder ohne ECO) die Namenszeile wie `nameText`: „Damenbauernspiel, beschleunigtes London-System“, „Königsspringerspiel, Normalvariante“,
  „Caro-Kann, beschleunigter Panow-Angriff“. Eingebaut: Coach-Runde und „Selbst üben“ (`coachpartie.js` lage, Schrift = Ton), Kartentitel
  und Überschrift von „Baum ansehen“ (`baum(daten,farbe,{nameDe})`, app.js `baumHol` gibt `Vt.nameDe` mit; baum.js kann vertiefung.js
  nicht laden, Zyklus vertiefung -> begleiter -> baum mit `Bg.epd` auf oberster Ebene), Spieltitel (`app.js` game, zeigt jetzt Eröffnung
  und eine Variante statt des vollen rohen Namens).
  Neu im Verhalten: wechselt roh nur eine Untervariante hinter dem zweiten Teil (Steinitz-Gegengambit), kommt keine zweite gleiche Zeile
  „Eröffnung: …“; der Satz zum Aufbau des Gegners folgt weiter dem rohen Namen. Dafür eine Prüfung in `tests/coachpartie-absicht.test.mjs`
  (außerhalb tests/st*) angepasst: statt „der Name wechselt“ jetzt „derselbe Name nicht zweimal“; die Prüfung „Gegnerplan nur einmal“ bleibt.
  Vertonung: `tools/stimme.mjs` sammelt alle 171 Namen als Bausteine („Eröffnung:“ + „Name.“) im Paket co, **165 neue Clips**
  (`node tools/stimme.mjs <aus.json>`). Die Zahl gehört zu ST.4 (wiring dort).
  Test `tests/st3.test.mjs`: alle 229 rohen Namen des Repertoires und die Namen der Vorrat-Folgentitel durch `nameDe` ohne ungebeugtes
  Adjektiv, englische Reste, Name ohne Bindestrich oder Doppelpunkt; Coach-Runde London/Italienisch/Caro-Kann sagt deutsch an, je Name
  einmal; jeder Name ist aus der Liste zusammensetzbar. **Vorrat: geprüft ist die Regel, nicht die Anzeige.** Die Folgentitel stehen fertig in
  `vorrat/*-folgen.json` und werden roh gezeigt und gesprochen; einer ist falsch: vr-ital-2 „Italienische Partie, Anti-Fried Liver
  Verteidigung: …“ (deutsch: „Italienische Partie, Verteidigung gegen die Gebratene Leber“). Ursache `tools/vorrat.mjs` `nameVon` (nicht ST),
  siehe wiring. Gate grün: 1513/1513, check ohne Fehler.

- ST.4 abgehakt (bereit 09540e0): `tools/stimme.mjs` zerlegt die Vorlagen von `coachpartie.js`, `vertiefung.js`, `widerlegung.js`, `warum.js`
  an den Platzhaltern; Figur, Seite, Linie und Anteil stehen ausgeschrieben im Baustein („deckt den Läufer auf“), Zug, Feld, Zahl, Material,
  Name und Titel sind eigene Bausteine, Teilsätze auch mit „und“ davor. Dazu Felder a1–h8, Zahlen 41–100, Bauernwerte 0,1–9,9, Material
  („einen Turm“, „zwei Bauern“, „und“), Rest von kFalle mit den 14 Fallennamen des Vorrats, die 144 Notizen des Repertoires samt Fehlern an
  den Kanten und Baumenden (als ganze Sätze, wie gesprochen: deText, sprechfassung), die Faustregel allein, „ist auch ein guter Zug“.
  **935 neue Clips** gegenüber 9839344 (co 911, wl 12, vertiefung 12); dazu die 165 Namen aus ST.3, die nach f3b9c51 kamen. Satzmelodie:
  279 offene Teile enden im gesprochenen Text auf „ …“ (`OFFEN`, norm lässt es weg, Schlüssel gleich); 49 davon sind schon gesammelt
  (Stücke der CO-Vorlagen aus f3b9c51, etwa „Der Gegner spielt“, „Stockfish zieht“, „ist so gut wie“): neu einsprechen, wenn sie
  geschlossen klingen. Ein Schlüssel, der schon als ganzer Satz da ist („Dein Zug?“), bekommt kein „…“.
  Gefunden und behoben: im Abschluss der Coach-Runde stand „Zug 3: e4 ist so gut wie {best}.“, wenn die Rechnung offen blieb (Zug ohne
  Urteil zählte als Abweichung, `abwSatz` fiel auf abwGleich ohne best); jetzt keine Abweichung ohne Urteil. `voice.js` teile: ein Feld als
  letztes Wort nach einem Komma ist ein Bauernzug, wenn davor weder Zug noch Feld steht („… der Zug deines Repertoires, c6.“).
  Lektion: „Sf3 ist auch ein guter Zug.“ spricht ganz (vorher nur „Sf3.“).
  Test `tests/st4.test.mjs` mit `tests/st4-lauf.mjs` (fester Zufall): zehn Coach-Runden (fünf Systeme, je zwei, Vorrat geladen, ein Viertel der
  Züge abweichend, Angebote zufällig), fünf Sparrings, fünf Vertiefungen (vier „Was der Gegner versuchen kann“, ein „Vorteil auskosten“): alle
  gesprochenen Meldungen zusammensetzbar, stumm nur Statistik und Wiederholung. Vorlagen mit echten Werten: 169 Namen (lageName), Pläne der
  Tafel, Fallennamen (kFalle), {gegen} und {was} an Beispielen – alle zusammensetzbar. `docs/ton-luecken.md` neu geschrieben (Abschnitt
  „Bausteine (ST.4)“, BE.3- und Zahlen-Grund aktualisiert). Gate grün: 1566/1566, check ohne Fehler.
  Beobachtet (nicht ST): ein Fallenname im Vorrat ist halb englisch: „Vierspringerspiel: Italian Variante – Falle nach 0-0.“ (traps.json bzw.
  `tools/vorrat.mjs`, wie vr-ital-2).

- Nacharbeit ST.4 (bereit 2e2a4b4), ersetzt die Zahl oben: **727 neue Clips** gegenüber 9839344 (co 703, wl 12, vertiefung 12), dazu 165 Namen
  aus ST.3 (nach f3b9c51), zusammen 892; 49 schon gesammelte Teile neu einsprechen (jetzt offen, „ …“). Geändert: `segments` zerlegt, wenn
  es satzweise nicht geht, auch am Semikolon – „Zug 7, Sxe5: {was}; richtig war Sc3.“ setzt sich mit allen 140 Gründen aus warum.json
  zusammen (vorher 134 nicht). „6…Sxe5“ (Zugnummer ohne Punkt) gilt als Zugnummer. `sprechfassung` lässt „Mögliche Fortsetzung:“ mit mehr
  als vier Halbzügen weg; die Fehler an den Kanten setzen sich aus „Hier kannst du ihn bestrafen:“ + Zug bzw. „Das ist ein Fehler:“ +
  „er verliert etwa“ + Zahl + „Bauerneinheiten.“ zusammen (statt rund 150 langer Einzelclips). Figurwerte je Vorlage aus den
  Aufrufstellen (Umwandlung: EIN, ergUmwandlung: Nomen, Entwicklung: ART), kein König als Angriffsziel, Material bis zwei Figuren bzw.
  acht Bauern. Test zusätzlich: kein gesprochener Satz endet mit einem offenen Teil; {was} mit echten Werten. Gate grün: 1567/1567.
  Bekannt, nicht geändert: „sperrt die 4. Reihe“ wird an der Ordnungszahl geteilt (sentences), also Clip „sperrt die 4.“ + „Reihe“.
  Nicht in ST: coachpartie.js abschluss – ein Zug ohne Urteil ist keine Abweichung mehr; endet so eine Runde sonst gut, sagt sie
  `treuAussen` („Du hast keinen schwächeren Zug gespielt …“), was ohne Urteil nicht belegt ist (wiring an CO).

## Nächster Schritt

1. Warten auf Einsprechen (Integrator) und Antwort auf st-q4 (Browserprüfung mit echten Clips: Spur selbst oder Integrator).
