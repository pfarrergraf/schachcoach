# Spur BE – Einbau von Blickschule und Begleiter

## Stand

- **BE.1 erledigt** (325486a, Nachtrag ceed226): Taktik › „Blickschule“ als Unterseite (`og='#blick'`) mit Stufe, Stand je Klasse und den
  drei Formen Zuschauen, Geführt (Stufe 1 und 2) und Frei mit Uhr (Stufe 3). Schritt in „Heute“: `kurSchritte()` hängt
  über `Ln.blickSchritt` einen Schritt `k|blick` hinter den letzten Kurschritt, wenn die Empfehlung (`kurPlan` →
  `empfehlung`) an `drohung` oder `sicherheit` arbeitet und nicht alle Stufen bestanden sind. Auslöser so gewählt, weil
  PLAN.md 13.1 die Wirkung der Blickschule an diesen beiden Kompetenzen misst; `transfer.js` bleibt unverändert.
- Nachtrag ceed226: Rückmeldung zum eigenen Zug (Schritt 4, Form F) über `Ln.blickRueck` mit demselben Bezug wie
  `kandidat()`. Vorher hätte die App in 88 Fällen fälschlich „Danach setzt er dich bald matt.“ gesagt und in 1273 Fällen
  eine verpasste Chance als Verlust nach seiner Antwort erklärt. Der Schritt in „Heute“ nimmt seine Zeit aus den Formen
  von drohung und sicherheit (jede behält 60 s), damit die Kur höchstens die Hälfte der Einheit bleibt.
- **BE.2 erledigt**: Blickschule-Seite zeigt „Deine Fehler“, sobald der Fehlervorrat (`X.F`) Fehler der Art `drohung` hat.
  Die Fehlereinträge aus `partien.js` kennen den letzten Gegnerzug nicht; `Ln.fehlerAufgabe` spielt dafür die Partie
  (`Pa.alle`, einmal je Start) nach, bis die Stellung vor einem eigenen Zug gleich der Fehlerstellung ist. Den Wert rechnet
  Stockfish im Browser wie `tools/blickschule.mjs` (MultiPV über alle Züge mit 300 000 Knoten, Freizug MultiPV 3 und stille
  Drohung mit je 100 000; `Ln.fehlerWert`). `Ln.fehlerFuehrung` lässt nur Stellungen zu, in denen Schritt 2 eine Drohung
  erwartet, jeder Zug einen Wert hat und der Zug aus der Partie auch nach dieser Rechnung ein Fehler ist; sonst nächster Fehler (höchstens fünf Versuche). Dann `bsGefuehrt` mit Stufe
  min(2, aktuelle) und danach „In der Partie hast du … gespielt.“ mit Widerlegung (`bsKontrolle`). Zählt **nicht** für die
  Stufen (`S.bs` bleibt unberührt), geht aber mit ids `bs:bf:<partie>:<zug>:<kompetenz>` ins Protokoll. Neuer Schlüssel
  `S.bf` (gesehene Fehlerstellungen, höchstens 400), lazy, alter Stand und Export laden unverändert.
  Fehler aus dem PC-Profil sind nicht dabei (anderes Format, ohne `art`). Im Browser nicht geprüft.
- **BE.3 erledigt**: Begleiter (`begleiter.js`, `begleiter.json`, beide auf `main`) in der Partie gegen den Coach (`game()`)
  und im Sparring (`Bm.baumSparring`). Stufe aus `S.help` (0 Begleiten, 1 Anstoßen, 2 Still). Was gesagt wird, rechnet
  `Ln.begleitung(eintrag, {stufe, modus, darf, de, zug, gesagt})` (rein, ohne Import von `begleiter.js`); ohne Eintrag `null`,
  der Coach schweigt. Begleiten: üblicher Zug (nur wenn der Gegner abwich), `erkennen` als Sätze (`Ln.bgBaustein`), Drohung,
  Gegnerplan, Repertoirezug (bei `x:1`: „Das steht nicht in deinem Repertoire. Gut ist hier …“), Pläne; Gegnerplan und Pläne
  einmal je Partie. Anstoßen: nur `erkennen` und „Was ist dein Zug?“. Partie: nur Weiß ab Grundstellung (`!fen`), einmal je
  Stellung (auch nach „Zurück“), der 8-s-Eröffnungstipp entfällt dann. Sparring: über `ctx.begleite(farbe, sans)` aus `ctxB`,
  ohne Zug und Pläne (das Sparring fragt selbst danach). Laden in `baumHol('weiss')` und `game()` über
  `need('begleiter','begleiter.json',null)`. `sw.js`: `sc-45`, `begleiter.js` und `begleiter.json` (nicht `begleiter-wert.json`).
  Test: alle Gegnerzüge der Region (auch Kanten ohne Ziel) gegen die Rohdaten, Bausteinsätze auf dem Brett, Sparring mit
  Attrappe. Im Browser nicht geprüft.
- **BE.4 erledigt**: Taktik › „Aus deinen Partien“ › „Londoner Partien nachbesprechen“ (`nbStart()`), sichtbar ab einer
  eigenen Weißpartie. Vor allem anderen `Bg.darf('nachbesprechung')`, dann `begl()`. Partien aus `Pa.alle()`, eigene mit Weiß
  im Aufbau (`Ln.londoner`: 1.d4 und Lf4 bis Halbzug 16), neueste zuerst, höchstens 30 mit etwas zu sagen. Je Partie
  `Ln.nachSchritte(Bg.nachbesprechung(G, sans))`: erster Abzweig des Gegners (gespielt mit Anteil gegen den häufigsten),
  Verlassen des Baums oder Lücke (falls später), erste eigene Abweichung (gespielt gegen Zug des Repertoires). Brett: Stellung,
  in der du am Zug warst, Pfeil auf den Repertoirezug (Eintrag des Begleiters, sonst Baumzug). „Du spielst hier meist …
  (n von m Partien).“ zählt `Ln.eigeneZuegeJe` auf dem Gerät über alle eigenen Londoner Partien (Schlüssel `Bg.epd`, also über
  Zugumstellung); nur ab 3 Partien und nur, wenn ein Zug allein vorn liegt (`Ln.NACH`). Kein neuer Schlüssel in `S`.
  Nur Partien durch die Region des Begleiters (`r.region`, Londoner gegen …c5), und nur Abzweige aus Knoten der Region
  (`imRegion`): `abzweig` aus `begleiter.js` wäre sonst fast immer schon 1…Sf6 (12 %, meist 1…d5). Die eigene Abweichung
  zählt auch vor der Region. Partien ganz nach Repertoire kommen nicht vor. Im Browser nicht geprüft.
- Speicher: `S.bs` (nur erste Versuche je Aufgabe und Stufe, höchstens 270 Einträge), `S.bz` (gesehene Folgen), `S.bse`
  (Antwort-ids mit erster Begegnung, höchstens 2000). Alter
  Stand und alter Export laden unverändert (Import prüft nur Typen vorhandener Schlüssel; Test in `tests/be.test.mjs`).
- **BE.6 erledigt**: Antworten der Blickschule (Form G, Form F, eigene Fehler) gehen über `Ln.blickLog` mit `kp` und
  `y:'blick'` ins Protokoll und zählen im Übungskanal von `drohung` und `sicherheit` (Test in `tests/be.test.mjs`).
  Behobener Fehler: Die erste Begegnung (`e`) galt je Aufgabe statt je Antwort-id. Lief eine Aufgabe zuerst in Form F (nur
  eine Kompetenz), zählte die andere später in Form G nie. Jetzt je id, gemerkt in `S.bse` (höchstens 2000), beim ersten
  Mal befüllt aus den ersten Antworten im Protokoll und beiden Kompetenzen jeder Aufgabe in `S.bs` (`Ln.blickGesehen`).
  Eigene Fehler, die schon in `S.bf` stehen, bekommen weiter kein `e` (`blickLog(…,{neu:false})`).
  Nicht meins und unverändert: `judge`/`urteil` (TE) schreiben ebenfalls `y:'blick'`, aber ohne `id` und `kp`; sie zählen
  weder im Übungskanal noch in den Minuten.
- `sw.js`: `sc-44`, dazu `blickschule.js`, `blickschule.json`, `blickschule-wert.json` (alle auf `main`).
- `tests/te.test.mjs`: Prüfung der Cache-Version von „genau sc-43“ auf „mindestens sc-43“ gelockert.
- **BE.5 erledigt**: feste Sätze in `saetze.js` (Liste `BE`, dazu die `BAUSTEINE` ohne Platzhalter über `alle()`), in `app.js`
  hörbar (ohne `null`); Liste unten unter „Nachvertonen“. `sw.js` unverändert: BE.5 bringt keine neue Datei. Test in
  `tests/be.test.mjs` (jeder neu hörbare Satz hat einen Text für die Stimme, `BE` ohne Zug und Zahl, jeder feste Satz aus
  `lernen.js` steht in `BE`).
- **BE.7 erledigt**: `messung(games)` in `tools/meine.py`, `profil` schreibt es als `p['messung']` vor der Größenbremse
  (die dünnt dann den Baum stärker aus). Quelle sind alle `fehl` jeder Partie, nicht die Auswahl in `fehler`. `matt` statt
  `drohung` nur, wenn der nächste Zug des Gegners die Partie mit Matt beendete (`st=='mate'` und `p==n-2`). `ops_mate` steht
  nicht in `analyse.jsonl`, so geht es ohne neue Analyse. `mx` ist begrenzt auf ±1000 wie `cl()` in `partien.js`. Je
  Stellung zählt ein Fehler nur einmal, wie bei `deckel()`. Test `tests/be-messung.test.mjs` mit erfundenen Partien über
  `uv run --with chess` (übersprungen nur ohne `uv`), Rundweg über `mitProfil` und `partie()`. Grenze: Ist `messung`
  allein über 1 MB, schreibt `profil` die Datei trotzdem (wie bisher bei leerem Baum). Grob 55 Bytes je Partie und
  45 Bytes je Fehler: Bei 5 Fehlern je Partie ist das bei etwa 3500 Partien ohne Bullet erreicht, bei 2 Fehlern bei etwa
  7000. Vorher löscht die Größenbremse schon den ganzen Baum. Das betrifft das Format von TE, deshalb nur als Hinweis, nicht
  geändert. Der Test fährt den echten Weg (`meine.py profil` mit `MEINE_DIR` auf einem leeren Ordner) und liest `profil.json`.
- Gate: `node --test tests/*.test.mjs` 503/503 grün, `node tools/check.mjs` grün (3 bekannte Hinweise an Gambits).

## Für den Integrator (Browser)

- Ablauf aller drei Formen ohne Konsolenfehler ist **nicht** im Browser geprüft (kein Browserplatz in dieser Runde).
  Bitte prüfen: Taktik › Blickschule › Zuschauen, Geführt (Schritt 1 Felder antippen, Schritt 2 Zug des Gegners ziehen),
  Frei mit Uhr; „Heute“ mit laufender Kur für drohung oder sicherheit.
- BE.3 im Browser prüfen: Partie mit Weiß (Stufe Begleiten und Anstoßen) mit 1.d4 Sf6 2.Lf4 c5 und Sparring Weiß. Möglicher
  Widerspruch: Der Begleiter nennt den Zug aus dem Baum (bei `x:1` oder ersetztem Baumzug aus Stockfish), die
  Eröffnungsreaktion in `game()` vergleicht mit dem Lektionszug `lx.x.m`. Weichen beide ab, hört man nach dem Zug des
  Begleiters „Abweichung“ (wegen der 25-cp-Grenze meist die milde Form).
- BE.4 im Browser prüfen: mit importierten Partien Taktik › „Londoner Partien nachbesprechen“: Pfeil, letzter Zug, „Weiter“,
  „Nächste Partie“. Ohne Lichess-Konto ist der Knopf nicht sichtbar.
- Bekannte Lücke: Schritt 1 (Felder antippen) geht nur mit Zeiger, nicht mit der Tastatur (das Brett aus `board.js`
  meldet ohne Zugrecht „nicht am Zug“).

## Befund im Modul (für den Integrator, kein Blocker)

- `blickschule.js`, Schritt 4: Die Frage f4 lautet „Mein Zug: Was antwortet er darauf mit Schach oder Schlagen?“, aber
  `werte(A, 4, …)` erwartet bei einem Fehler die gespeicherte Widerlegung, und die ist in 623 von 1652 Fehlerzügen der
  90 Aufgaben ein ruhiger Zug. Die App fragt darum nach „seiner stärksten Antwort“ und lässt jeden Zug des Gegners zu.
  Vorschlag: f4 auf „Was ist seine stärkste Antwort?“ ändern oder `werte` auf Schachs und Schlagzüge beschränken.

## Nachvertonen (BE.5)

Nicht nachvertont (Grenze der Spur). Bis die Clips da sind, bleibt die Stimme bei diesen Sätzen still (`voice.js` überspringt
fehlende Clips). `node tools/stimme.mjs` sammelt jetzt **35 neue Clips** (10414 → 10449), keiner entfällt:

- Aus `saetze.js`, Liste `BE` (feste Sätze aus `app.js` und `lernen.js`): „Dafür fehlen die Daten. Öffne die App einmal mit
  Internet.“, „Tippe deine Figuren an, die er jetzt angreift, und seine, die ungedeckt sind.“, „Zieh seinen Zug oder tippe auf
  „Nichts droht“.“, „Zieh deinen stärksten Schach- oder Schlagzug oder deine Drohung. Sonst tippe auf „Nichts davon“.“, „Zieh
  deinen Zug.“, „Jetzt seine stärkste Antwort. Schadet dir keine, tippe auf „Keine“.“, „Diesen Zug kann ich nicht prüfen.“,
  „Nimm einen anderen.“, „Teilweise richtig.“, „Ich rechne die Stellung durch …“, „Gerade passt keiner deiner Fehler „Drohung
  übersehen“ zu den vier Fragen.“, „Ich finde keine eigene Londoner Partie mit Weiß, zu der es etwas zu besprechen gibt.“,
  „Was ist dein Zug?“, „Damit verließ die Partie dein Repertoire.“, „Diese Linie kennst du noch nicht.“
- Aus `blickschule.js`, alle `BAUSTEINE` ohne Platzhalter (20, `alle()` liest sie direkt, keine Kopie): „Geh mit mir die vier
  Fragen durch.“, die Fragen f1 bis f4, „Er gibt Schach.“, „Er greift damit nichts Neues an.“, „Du stehst im Schach.“,
  „Zuerst musst du das Schach abwehren.“, „Das ist Schach.“, „Das ist matt.“, „Danach setzt er dich bald matt.“, „Wenn du
  nichts tust, droht dir nichts Ernstes.“, „Du hast kein Schach und keinen Schlagzug.“, „Danach drohst du Matt.“, „Jeder
  andere Zug verliert die Partie.“, „Keiner davon ist deutlich besser als ein ruhiger Zug.“, „Nimm den Zug zurück.“, „Seine
  Schachs und Schlagzüge danach schaden dir nicht.“, „Danach hat er kein Schach und keinen Schlagzug.“
- Schon vorhanden und jetzt hörbar: „Richtig.“, „Nicht ganz.“, „Dein Zug.“

Bleiben stumm (`null`, Zug, Zahl oder Datum im Satz): „Stufe ….“, „Er spielt ….“, „In der Partie hast du … gespielt.“,
„Aus deiner Partie vom …“, „Deine Partie vom ….“, „Gut, kein Fehler, …“ / „Kein Fehler, aber …“, die übrigen Bausteine
mit Platzhalter, aus BE.3 „Meist kommt hier … (… %).“, „Ohne Gegenwehr droht ….“, „Das steht nicht in deinem Repertoire.
Gut ist hier ….“, „Diese Linie kennst du noch nicht. Im Repertoire folgt ….“, „Im Repertoire folgt ….“, die Sätze aus
`Ln.bgBaustein`; aus BE.4 Abzweig, „Im Repertoire folgt ….“, „Im … Zug hast du … gespielt. …“, „Du spielst hier meist ….“.
Gegnerplan und Pläne aus `begleiter.json` sind feste Sätze, liegen aber in JSON; `saetze.js` kann sie im Browser nicht
lesen. Sie gehören in `tools/stimme.mjs` (Wiring im Beiblatt), bis dahin stumm. In der Schleife wählen die Aufrufe die
Stimme je Satz: `say(x.t,…,BE.includes(x.t)?x.t:null)` (Partie gegen den Coach, Nachbesprechung). Im Sparring (`baum.js`)
kommen nur Bausteinsätze mit Figur und Feld vor, dort bleibt es bei `null`.

## BE.8: Erklärung nach einer Zugfrage im Bild (b78c553, 08ae613)

- `say()` in `app.js`: Nach einem Zug des Nutzers (`input` → `B.onmove`) wird die nächste Sprechblase zum Anker. Weitere
  Blasen rollen den Verlauf höchstens so weit, dass der Anker oben steht (`scrollTop = Anker.offsetTop − 10`, der Browser
  begrenzt; passt alles, steht das Ende im Bild). Der Anker bleibt hervorgehoben (`.now`), die folgenden Blasen (Idee,
  Plan, Merksatz, Zahlen) bekommen kein `.now` und bleiben klein.
- Gelöst wird der Anker durch eine neue Frage (`input`) und durch `pause()`: Wo das Brett weitererzählt (Lektion,
  Partie), rollt der Verlauf wieder mit. Ausnahme ist `wrongShow`: Die Widerlegung pausiert zwar, setzt den Anker am
  Ende aber zurück. Nach einem falschen Zug bleibt der Gegenzug deshalb oben, auch wenn danach „Die Idee der Lektion“
  und „Gesucht war …“ folgen. Ohne Zug (Lektionstext, Begrüßung) bleibt alles wie bisher.
- Keine neuen Sätze, keine geänderten Texte und keine Änderung an `kette.js`/`baum.js`: Kofferpacken und Sparring
  bekommen das Verhalten über dasselbe `input`.
- Wunsch des Integrators (BE.10, 28.12. 13:12): In `mistake()` steht nach „Genau.“ die Folge aus `gain()` nur noch,
  wenn der gespielte Zug der erste Zug der Engine ist. Sonst bleibt „Zug. Genau.“ plus Erklärkarte bzw. Motiv.
- Tests `tests/be.test.mjs` (BE.8): `say`/`input`/`pause` aus `app.js` mit einem Ersatz für `#talk`. Geprüft werden das Ende
  ohne Zug, der Anker bei sechs Blasen, das Lösen nach einer Pause und einer neuen Frage sowie der Rückfall auf die alte
  Regel bei entferntem Anker. Mit der alten Rollregel schlägt der Test fehl. Der Schnitt `let pend;function input(` aus
  `te.test.mjs` bleibt gültig. Zweiter Test: falscher Zug, `wrongShow` aus `app.js`, danach fünf Blasen. Cache `sc-46`. Suite 506/0, `check.mjs` in Ordnung.
- Für BE.10 notiert: `chance()` (Chancenkarte, „Stark! …“) beschreibt mit `gain(f,b.pv,…)` ebenfalls die Folge der Engine,
  auch wenn der angenommene Zug bis zu 60 cp davon abweicht, und zeigt sie mit `show(g.moves)`. Das bleibt bis BE.10 so.
- In der Partie gegen den Coach und im Sparring gilt der Anker ebenfalls bis zur nächsten Pause oder Frage. Bitte im
  Browser darauf achten, ob ein Hinweis des Begleiters (Stufe Anstoßen) unter einer langen ersten Blase verschwindet.
- Für die Browserprüfung (Integrator): Am Handy in der Wiederholung einen Zug richtig und einen falsch spielen. Die
  erste Antwortblase muss oben im Verlauf sichtbar bleiben.

## BE.9: Widerlegung als Folge mit Begründung

- `app.js`: `widerlegt(m,back,{stark,knopf})` rechnet mit `Wl.folge` (widerlegung.js) ab der Stellung nach dem falschen Zug.
  Stockfish bekommt je Stellung 1000 ms (PLAN: mindestens eine Sekunde statt 250 ms). In Stellungen des Verteidigers gibt es
  eine Zeile je legalem Zug (`multi`), sonst 4. Alle Stellungen zusammen dürfen höchstens `FOLGE_BIS` = 12 s brauchen.
  Danach endet die Folge mit den bisherigen Schritten, und der Ergebnissatz sagt „nicht rechtzeitig fertig“.
  `folgeZeig` zeigt einen Schritt je „Weiter“. Der Pfeil ist rot beim Angreifer und neutral beim Verteidiger. Jeder
  Schrittsatz wird zum Anker (BE.8). Am Ende stehen das Ergebnis aus dem Material und „Deshalb war … ein Fehler.“; der
  zweite Satz nur, wenn Material gewonnen ist. Danach „Nochmal zeigen“ und „Noch einmal versuchen“.
- Eingebaut in Taktik, Zugkarte (nur der Stockfish-Zweig von TE.9; Lektionstexte und `warum.json` bleiben), eigene Fehler,
  „Sicher oder Falle“ (Fehlurteil) und Kontrast. Kontrast und „Sicher oder Falle“ enden mit „Weiter“, weil es dort keinen
  zweiten Versuch gibt; das Brett bleibt dann stehen. Taktik behält „nicht schlecht, aber …“ ab −80 cp. Das entscheidet die App nach der ersten
  Stellung, also nach 1 s, ohne den Rest der Folge zu rechnen. Ohne Engine oder ohne Schritte bleibt `wrongShow` wie bisher.
- Bitte im Browser prüfen (Integrator): `engine.js analyse` meldet keine Tiefe, `W.tiefe` bleibt in der App `null`. In
  Stellungen des Verteidigers verteilt sich die eine Sekunde auf alle legalen Züge (MultiPV). Dort ist die Rechnung also
  flacher als eine Sekunde auf einer Zeile. Hält „kostet mindestens … Bauern mehr“ am Handy, oder braucht es dort mehr Zeit?
- Pflichtfall mit den eingefrorenen Werten: Tg4, Ke7, h7, Sfe6, h8=D. Ergebnis: „Der Bauer ist zur Dame geworden. Weiß hat
  jetzt Material im Wert von 8 Bauern mehr als vor der Folge.“ Kein „2 Bauern“ und kein „Darauf kommt“ mehr an diesen
  fünf Stellen. Stumm bleiben alle Sätze mit Zug; nur „Ich rechne die Stellung durch …“ (schon in `BE`) ist hörbar.
- `sw.js`: `widerlegung.js` ergänzt, Cache `sc-47`. Tests: vier neue in `tests/be.test.mjs`. Geprüft werden der Pflichtfall
  im Ablauf der App, „Nochmal zeigen“, der Schlussknopf „Weiter“, Zeit um, Engine aus, `stark` und die fünf Aufrufe.
  `te.test.mjs` TE.9: Die Zugkarte ruft `widerlegt` auf, der Kostensatz zum Lektionszug bleibt.
- Für die Browserprüfung (Integrator): Taktikaufgabe am Handy falsch lösen. Gemessen werden soll die Wartezeit bis zum
  ersten Schritt (bis zu 8 × 1 s). Danach mit „Weiter“ durchtippen; jeder Satz muss oben im Bild stehen.
- Offen für später: Lektionen (`userMove`), Partie gegen den Coach und Chancenkarte zeigen noch `gain` mit einem Zug.
  Sie gehören nicht zu BE.9.

## BE.10: Begründung des richtigen Zugs

- `app.js`: `richtigZeig(fen,m,{frueher,back,dann})` rechnet `Wl.begruendung` (widerlegung.js, WL.4) wie `wlFolge`: 1000 ms je
  Stellung, vor dem Zug eine Zeile je legalem Zug, zusammen höchstens `RICHTIG_BIS` = 15 s. Zuerst steht ein Absatz aus Lage,
  Zug und gleich guten Zügen (stumm, Züge mit `de()`). Danach kommt `dann()`, das sind die eigenen Sätze der Karte (Erklärkarte,
  Motiv). Bei Stufe 2 oder 3 folgt „Mehr“ / „Weiter“. „Mehr“ zeigt die Folge des einzigen Zugs ab der Stellung vor dem Zug,
  ohne rote Pfeile und ohne „Fehler“. Danach kommt jeder verlockende Zug mit Satz und Widerlegung; am Ende steht „Deshalb wäre
  … ein Fehler.“, beim früher gespielten Zug „Deshalb war …“.
- Den Absatz baut die App aus `lage.satz`, `satz` und `gleich.satz`, nicht aus `text`. `text` hängt „nicht rechtzeitig
  fertig“ an, sobald irgendeine Widerlegung fehlt. Jede abgebrochene Folge sagt das selbst. Liegt der Zug mehr als
  `GLEICH_GUT_CP` hinter dem besten oder fehlt sein Wert, sagt die App nichts. Diesen Fall übernimmt BE.11.
- `folgeZeig` hat zwei neue Optionen: `vor` (die Folge beginnt vor dem Zug) und `schluss` (eigener Schlusssatz, `null` heißt
  keiner). Ohne die Optionen verhält es sich wie in BE.9.
- Eingebaut an vier Stellen:
  - Eigene Fehler: „Genau.“, dann die Begründung mit `frueher` = Partiezug. Der `gain()`-Satz entfällt.
  - Taktik: Begründung des ersten Zugs erst nach der Lösung, auf der Stellung davor mit Pfeil. Sonst nähme „Mehr“ den Rest
    der Aufgabe vorweg.
  - Zugkarte: `zugKarte` gibt `zug` (SAN) zurück, die Begründung zeigt der Aufrufer in `heute`. So bleiben die TE-Tests mit
    ihrem nachgebauten `zugKarte` unberührt.
  - Blickschule: Form G Schritt 4 und Form F, wenn der Zug kein Fehler ist. In Form F wird erst gespeichert, dann gerechnet.
- Tests: vier neue in `tests/be.test.mjs`, die den BE.8-Vorgriff ersetzen.
  - Pflichtfall: Der Text nennt Tf5+ sowie Tf2, Tf4 und Tf7 und keinen Bauerngewinn. Stufe 3 zeigt Txc6, a4+ und Tf6 (früher).
  - Einziger Zug mit Folge.
  - Zeit um, Engine aus, Zug zu weit hinter dem besten.
  - Die vier Aufrufe.
- Für die Browserprüfung (Integrator): Wartezeit nach einem richtigen Zug am Handy messen (mindestens zwei Stellungen à 1 s,
  bis 15 s mit verlockenden Zügen). Bei der Zugkarte im Repertoire-Drill prüfen, ob die Rechnung nach jedem Zug zu sehr
  bremst.

Gate-Fix 28.12. (992452b): Nach WL.4 (c1760b8, f13a58c) sind im Pflichtfall Ld3+ und Tc5+ statt Txc6 und a4+ verlockend
(Ld3+ mit drei Schritten Txd3+ cxd3 Lxf1), und die Fixture `RICHTIG.verlockend` heißt `RICHTIG.d72l2`. Die BE.10-Tests sind
darauf angepasst; `app.js` blieb unverändert.

## BE.11: Drei Urteile, Absicht, zwei Wege, Partiezug

- `app.js`, im Abschnitt BE.9 (dort greifen die Test-Nachbauten):
  - `urteilRechne(fen,m)` rechnet `Wl.urteil` (WL.5) wie `wlFolge`, mit 1000 ms je Stellung und zusammen höchstens
    `URTEIL_BIS` = 20 s (2 Aufrufe für das Urteil, bei „geht“ bis 10 mehr, bei „Fehler“ bis 8 mehr).
  - `beurteilt(m,back,{knopf,anders})` zeigt zuerst den Absatz `R.text` (Urteil, Absicht, Faustregel, „Besser ist …“,
    Unterschied; stumm). Dann folgt je nach Urteil:
    - „geht“: „Dein Weg:“ und „Der beste Weg:“, je als Folge ab der Stellung vor dem Zug (`folgeZeig` mit `vor`).
    - „Fehler“: die Widerlegung.
    - „genau“: nur der Absatz; mit `anders` dazu „Gesucht ist hier aber ein anderer Zug.“ und ein neuer Versuch.
    - Mit `anders` (Taktik, Zugkarte) nennt der Absatz nur Urteil, Absicht und Faustregel, ohne „Besser ist …“, ohne
      Unterschied und ohne Wege. Sonst verriete „geht“ in der Aufgabe die Lösung, und die Zugkarte nennte einen besten Zug
      der Engine statt des Lektionszugs (Regel TE.9). Danach neuer Versuch.
    - ohne Urteil (Zeit um, Engine aus): wie `widerlegt`.
  - `partieZeig(fen,san,v)`: „In der Partie kam …“, dann `widerlegt` mit „Weiter“. Mit `v`, dem verlockenden Eintrag aus
    `richtigZeig` (`frueher`), wird die Widerlegung ohne neue Rechnung gezeigt.
- Eigene Fehler (`mistake`):
  - Der schnelle Weg (`loss<=50`, „Genau.“ und Begründung) bleibt. `richtigZeig` bekommt dort `urteil:false`, damit nach
    „Genau.“ kein „geht, aber …“ folgt.
  - Sonst kommt `beurteilt`. „genau“ und „geht“ lösen die Karte, „geht“ mit Note 2 (wie „schwer“ in der Zugkarte; sonst wäre
    die Karte mit Note 1 sofort zurückgesetzt). „Fehler“ heißt neuer Versuch, mit der Erklärkarte beim ersten Mal.
  - Am Ende der Karte steht immer der Partiezug als Widerlegung. Ausnahmen: Der Lernende hat ihn hier selbst gespielt, oder
    er stand nach dem schnellen „Genau.“ schon unter „Mehr“ (`R.mehr`). „Das reicht nicht.“ steht nicht mehr in `app.js`.
- Taktik: Ein falscher Zug geht durch `beurteilt` mit `anders`. Der Satz „nicht schlecht, aber …“ (`stark:-80`) entfällt dort;
  `widerlegt` behält die Option, `stark` hat aber keinen Aufrufer mehr.
- Zugkarte: `widerlegt(m,…,{urteil:true})` im Zweig ohne Lektionstext. Der Rumpf von `zugKarte` bekommt keinen neuen freien
  Namen, sonst brächen die TE-Nachbauten. Der Satz „… ist es nicht. Gegenüber dem Lektionszug kostet das …“ bleibt davor.
- Richtiger Zug mehr als `GLEICH_GUT_CP` hinter dem besten (Taktik, Blickschule): `richtigZeig` schweigt nicht mehr. Die
  Zugkarte gibt `urteil:false` mit, dort gilt der Lektionszug.
  Ist das Urteil „geht“, zeigt es den Absatz und beide Wege; bei „Fehler“ bleibt es stumm, weil die Karte den Zug schon
  angenommen hat.
- Tests (vier neue in `tests/be.test.mjs`, eingefrorene Werte `URTEIL`):
  - Dd4 mit der Dame auf c4 und auf g4: Urteil „geht“, der Damentausch und die Faustregel, b4/d6 und das Turmendspiel,
    beide Wege in dieser Reihenfolge, am Ende „In der Partie kam Td5.“ mit der Widerlegung (c4: Da1+ Df1 Dxa2) und
    „Deshalb war Td5 ein Fehler.“
  - Td5 als Fehler; Da6 als genau mit und ohne `anders`; ohne Engine.
  - `richtigZeig` mit Dd4 und mit `urteil:false`; Dd4 mit `anders` ohne besten Zug.
  - Partiezug nach „Genau.“: unter „Mehr“ genau einmal, sonst aus der Begründung ohne neue Rechnung.
  - Die Aufrufe.
- Gate: `node --test tests/*.test.mjs` 568/568, `node tools/check.mjs` grün (3 bekannte Hinweise).
- Für die Browserprüfung (Integrator): Wartezeit nach einem nicht sicher richtigen Zug auf der Fehlerkarte am Handy (bis
  20 s, dazu bis 12 s für den Partiezug, wenn er nicht schon aus der Begründung kommt).

## Runde 28.12. abends

- `git merge main` (Konflikt TASKS.md: BE.11 abgehakt, BE.12 von main übernommen), Gate grün (568 Tests, check in Ordnung).
- „Das reicht nicht.“ aus `saetze.js` entfernt (Antwort Integrator, Punkt 3).
- Blickschule Frage 4: die App fragt schon über `Bs.BAUSTEINE.f4` mit dem Satz des Moduls; der Zusatz „Jetzt seine stärkste Antwort …“ passt zur neuen Frage, nichts zu ändern.

## BE.12: Erklärung ohne Wartezeit

- `app.js` nimmt die zweistufige Schnittstelle aus WL.6 und ruft `Wl.begruendung`/`Wl.urteil` nicht mehr auf (Test prüft das).
- `rechner(bis,c)`: Rechenfunktion wie bisher (1 s je Stellung), Zeitgrenze ab Aufruf; jeder Teil, auch „Mehr“, bekommt eine neue,
  sonst wäre nach 15 s Lesen jede Rechnung unter „Mehr“ sofort „Zeit“. `c` merkt sich Werte je Stellung, damit `urteilKurz` nach
  `begruendungKurz` (Zug mehr als 50 cp hinter dem besten) nichts doppelt rechnet.
- `richtigZeig`: Absatz nach `begruendungKurz` (höchstens zwei Aufrufe), dann `dann()`; auf „Mehr“ „Ich rechne die Stellung
  durch …“, `begruendungMehr`, Folge und verlockende Züge. Urteil „geht“: Absatz sofort, Unterschied und Wege auf „Mehr“.
- `beurteilt`: Absatz nach `urteilKurz`. „Fehler“ rechnet danach gleich die Widerlegung (mit Hinweis) – nach einem falschen Zug ist
  sie der Kern der Rückmeldung (BE.9). „geht“ (ohne anders): [Mehr | Weiter], „Mehr“ sagt den Unterschied (stumm) und zeigt die Wege.
- `partieZeig`: verlockender Zug ohne Widerlegung (kein „Mehr“) → wie `widerlegt`, rechnet erst jetzt.
- Tests: zwei neue BE.12-Tests (Aufrufe bis zum Absatz in allen RICHTIG-Fällen, Hinweis vor der Rechnung, falscher Zug); BE.10/BE.11
  an „Mehr“ angepasst. Gate grün (573 Tests, check in Ordnung).

## BE.15 Widerlegung ohne Wartezeit (288e360, d6f0006)

- `beurteilt` bei „Fehler“: statt `urteilMehr` (ganze Widerlegung, rund zehn Aufrufe à 1 s vorab) jetzt `stueckweise(m.after, rechner(URTEIL_BIS))`:
  `Wl.folge` mit max 1, 2, … über denselben Speicher, je Schritt ein neuer Aufruf; der erste Schritt steht nach zwei weiteren Aufrufen,
  der Rest rechnet im Hintergrund und endet mit der Karte (`halt`). `widerlegung.js` unverändert.
- `folgeZeig` nimmt die stückweise Folge (`da`/`schritt`/`W`) oder wie bisher eine fertige; „Weiter“ steht vor dem Warten, „Ich rechne …“
  erscheint nur, wenn der nächste Schritt noch fehlt.
- Test BE.15 (langsame Engine): Urteil nach ≤ 2 Aufrufen, erster Schritt vor dem Ende der Rechnung, Folge identisch mit der ganzen,
  keine Stellung doppelt, nach der Karte keine Rechnung mehr. Gegenprobe: auf dem alten Stand rot (6 Aufrufe bis zum ersten Schritt).
- Für den Integrator: `widerlegt()` ohne Urteil (Kontrast, Sicher/Falle) rechnet über `wlFolge` noch die ganze Folge vorab.

## BE.14 Chance verpasst statt Folge stiller Züge (8771de9, 4234b4f)

- `beurteilt` bei „Fehler“: vor `stueckweise` entscheidet `verpasst(R,m)` aus schon gerechneten Werten (keine weitere Rechnung):
  `Wl.vorschau(m.after, ich.pv.slice(1), FOLGE_MAX)` entlang der Zeile des gespielten Zugs; `art=='nichts'` (kein Material, kein Matt),
  der Zug selbst verliert nicht klar (Wert über -VERLOCKEND_CP; sonst liegt der Gewinn nur hinter dem Ende der Zeile, z. B.
  d72l2 b4 bei −460) und mindestens ein Gegenzug in der Zeile → Satz `CHANCE` („Der Zug verliert nichts sofort, lässt aber die
  Chance der Stellung aus.“, stumm), dann wie bisher neu versuchen bzw. Schlussknopf. Die Lösung bleibt verdeckt; nach dem Lösen zeigt
  `richtigZeig` (Taktik, Zugkarte, eigene Fehler) die Begründung, was möglich war.
- `widerlegung.js` unterscheidet die Fälle nicht (urteilKurz ruft `lageVon` ohne `e`, `lage.t` ist dort nie „chance“) → wiring.
- Test BE.14 (URTEIL.c4: f3, f4, Df4; FAELLE.pflicht: Kg3): Satz statt Folge, genau zwei Aufrufe, neu versuchen, Lösung verdeckt;
  Td5 und d72l2 b4 (−460) bleiben Widerlegung. Gegenprobe: auf dem alten Stand rot. Gate grün (577 Tests, check in Ordnung).
- Nicht angefasst: `widerlegt()` ohne Urteil (Kontrast, Sicher/Falle, Partiezug in `partieZeig`) zeigt bei Ergebnis „nichts“ weiter die Folge.

## BE.16 Zugkarte mit Eintrag aus warum.json (701ab7a, 7e7534b)

- `zugKarte` liefert `eintrag:!!W&&zug==k.soll` (nur wenn der Eintrag den gespielten Zug erklärt; „Auch gut“ und andere Mattzüge
  behalten den Absatz sofort). Aufruf `richtigZeig(k.fen,m,{…,urteil:false,eintrag:res.eintrag})`.
- `richtigZeig` mit `eintrag`: erst die Sätze der Karte (`dann`), dann „Mehr/Weiter“ ohne Rechnung; erst auf „Mehr“ `begruendungKurz`
  und der Absatz (Lage, Zug, gleich gut), dahinter wie bisher ein zweites „Mehr“ für Folge und Verlockendes.
- „Mehr“ bleibt nie leer: Engine aus → `FEST.offen`; Lektionszug mehr als GLEICH_GUT_CP hinter dem besten → Lage und
  „Stockfish sieht hier einen anderen Zug vorn; die Lektion folgt ihrem Plan.“ (stumm, → wiring Stimme).
- Test BE.16 (rzLauf, RICHTIG.pflicht): ohne „Mehr“ keine Rechnung und kein zweiter Absatz; mit „Mehr“ Absatz, Verlockendes auf dem
  zweiten „Mehr“; Engine aus und Rf6 mit Ausweichzeile. Gegenprobe auf 701ab7a rot. Gate grün (578 Tests, check in Ordnung).

## BE.19 Rangliste, Gesamtlage, Pointe, Eigene Idee (abd81c7, 31f0298)

- **Rangliste und Gesamtlage** (`rangZeig`): auf „Mehr“ nach einem richtigen Zug (`richtigZeig`, jetzt immer mit „Mehr“, wenn
  es einen Absatz gibt, auch bei Stufe 1) und bei „geht“ (`wegeZeig`), aus `R.w` ohne Rechnung, stumm (Zahlen). Nie mit
  `anders` (Aufgabe offen): sie nennen den besten Zug.
- **Pointe** (`pointeBei`, `pointeZeig`): `folgeZeig(…,{pointe:c})` prüft an jedem Schritt des Lernenden einer fertigen Folge mit
  `Wl.pointen` (auf die Folge bis zu diesem Schritt), ob ein naheliegender Zug falsch ist. Gerechnet wird höchstens diese eine
  Stellung mit allen Zügen (in Widerlegungen liegt sie schon im Speicher `c`, weil `folge` die Stellungen des Verteidigers so
  rechnet); alles andere nur aus dem Speicher, sonst leer. Die Widerlegung des verlockenden Zugs kommt erst auf „Widerlegung
  zeigen“, Zug um Zug (`stueckweise`), Knopf „Zurück zur Folge“, dann zurück auf die Stellung. Für Folge des einzigen Zugs,
  Widerlegungen verlockender Züge, besten Weg, Partiezug und die Widerlegung nach „Eigene Idee prüfen“. Nicht in der Widerlegung
  eines Versuchs, solange die Aufgabe offen ist (die Pointe könnte die Lösung nennen: bei …Td6 hieße sie „nicht Sxe3“).
  Erste Fassung (abd81c7) rechnete alle Pointen samt Widerlegungen vorab und wartete am Schritt darauf: verworfen.
- **Eigene Idee prüfen** (`mitIdee`, `ideeZeig`): ersetzt den Schlussknopf nach Taktik (`tactics`, Training), Fehlerkarte
  (Training, Kur über `tue`, „Eigene Fehler“, nach der Partie gegen den Coach und der Ernstpartie) und Zugkarte. Karten geben
  `idee:{fen,last}` zurück. Beurteilt ohne `anders`, mit Platz in der Rangliste (`rang`), Schlussknopf „Weiter“, danach wieder
  die Knöpfe der Karte. Zählt nicht.
- Tests mit der Planstellung (`tests/widerlegung-rang.mjs`): Sxe3 einziger Zug, Gesamtlage „deutlich schlechter (-3,4)“,
  Pointen bei Txd8 (gegen Sxf1, höchstens eine Rechnung bis dahin, Widerlegung Sc6 … auf Wunsch) und f5; Idee …Td6: „Td6 ist ein
  Fehler.“, Platz 6 von 21, Folge mit „Td1 fesselt den Springer auf d5 an den Turm“, Pointe Tc8 statt Sxe3, keine Stellung
  doppelt gerechnet. Sxf1 kostet Stellung, kein Material: ohne „Deshalb wäre …“ wie jede Folge ohne Gewinn.
- Im Browser nicht geprüft.

## BE.18 Verpasste Chance im Urteil, feste Sätze sprechen

- Urteil bei verpasster Chance (BE.14, `verpasst(R,m)`): „<Zug> lässt die Chance aus.“ statt „<Zug> ist ein Fehler.“, im Absatz
  mit und ohne `anders`; danach „Der Zug verliert nichts sofort, aber die Stellung bot mehr.“ (vorher „…, lässt aber die Chance
  der Stellung aus.“, das hätte das Urteil wiederholt).
- Die festen Sätze der Karten stehen jetzt in `saetze.js` als `KARTE` und am Anfang von `FEST` (also in `alle()`, ohne `{zug}`);
  `app.js` nimmt sie von dort (ANDERS, Wege, Chance, LEKTION_PLAN, IDEE_ZUG). Test „BE.18“ prüft, dass keiner mehr als Text in
  `app.js` steht.
- Kein `null` mehr bei Urteil, Absatz nach richtigem Zug, Folge (Schritte, Ergebnis, „Deshalb war …“), Pointe, verlockenden
  Zügen, Unterschied der Wege, „Dein Weg:“/„Der beste Weg:“, Partiezug, Chance, LEKTION_PLAN, „Zieh deine Idee aufs Brett.“.
  `voice.js` spricht nur, wenn alle Teile einen Clip haben, sonst bleibt der Satz stumm. Stumm (`null`) bleiben bewusst Sätze mit
  Zahl: Gesamtlage, Rangliste, Platz des Zugs, Taktikzahl. Mit `vorab` (Taktik) spricht der Absatz weiter den Vorab-Satz.
- **Neu zu vertonen** (Nachlauf des Integrators): „lässt die Chance aus.“ (nach dem Zug), „Der Zug verliert nichts sofort, aber
  die Stellung bot mehr.“, „Gesucht ist hier aber ein anderer Zug.“, „Stockfish sieht hier einen anderen Zug vorn; die Lektion
  folgt ihrem Plan.“, „Zieh deine Idee aufs Brett.“ (alle über `alle()`; „Dein Weg:“, „Der beste Weg:“ hat stimme.mjs schon).
- Bewusst stumm bleiben die Literale außerhalb der Karten, die nicht in `alle()` stehen: „Ich sehe die Partie durch …“,
  „Auswertung läuft.“, „Bereit?“ und „Finde den Zug.“ (Musterblitz läuft unter der Uhr). Die Folge staut die Stimme nicht:
  jeder Knopf (`acts`) ruft `hush()`.

## BE.17 Faustregel nach Urteil und Begründung (ffa2b16, df3e603)

- `Fr.anwendung` (faustregeln.js) über denselben Speicher `c` wie Urteil und Widerlegung (eine Zeile aus „alle“ ersetzt die vier Zeilen);
  gerechnet nur, wenn `Fr.erkenne` eine Zug-Regel findet oder `Fr.endRegel` schon jetzt greift, und nur, wenn die Aufgabe gelöst ist.
- **Regel: Vor der Lösung (Fehlerkarte, Taktik, Zugkarte, der Lernende versucht es neu) nur der Satz zur Kontrolle, ohne Rechnung**;
  den Vorrang entscheidet dann die gezeigte Folge (`faustFolge`: erkannte Absicht und Ergebnis der Folge nicht „nichts“). Satz drei
  der Anwendung kann den besten Zug nennen (`zugTeuer`), und die verpasste Chance rechnet weiter nichts (BE.14).
- **Vorrang**: Scheitert der Zug taktisch, kommt nach „Deshalb war … ein Fehler.“ nur `A.kontrolle` (Blickschule, Frage 4), vor den
  Knöpfen (neue Option `nach` in `folgeZeig`), auch nach der Lösung ohne Rechnung; keine zweite Widerlegung, kein „Weiterüben“ (Entscheidung zum Befund FR/GL: geübt wird
  dann die Kontrolle, nicht das Damenendspiel `sechste`).
- **Ohne Vorrang** die drei Sätze, nur wenn alles gerechnet ist (`A.fertig`), sonst nichts. Hat das Urteil die Faustregel zum Tausch
  schon gesagt (`urteilKurz.faustregel`), fehlt der erste Satz (doc: nur eine der beiden).
- Wo: Fehler mit Folge (`beurteilt`: Fehlerkarte, Taktik, Zugkarte nur Kontrolle; eigene Idee ganz, auch bei verpasster Chance), „geht“ auf
  „Mehr“ nach dem Unterschied (`wegeZeig`), richtiger Zug auf „Mehr“ nach der Rangliste (`richtigZeig`, eine Zeitgrenze mit der
  Begründung; die Faustregel steht dort vor Folge und verlockenden Zügen, sonst wäre die Zeitgrenze nach dem Lesen abgelaufen), Partiezug
  am Ende der Fehlerkarte (`partieZeig`, Pflichtfall …Td8). „Partie-Nachbesprechung“ ist hier der Partiezug der Fehlerkarte (auch
  aus der Auswertung eingefügter Partien); die Nachbesprechung des Begleiters (BE.4, `nbStart`) rechnet keine Engine und bleibt ohne.
- **Weiterüben**: `A.verweis` merkt sich die Karte (`UEBEN`); `mitIdee` bietet am Kartenende „Weiterüben: <Titel>“, die Übung
  (`ending`/`lesson`) läuft in derselben Sitzung, danach wieder die Knöpfe der Karte. `start()` setzt es zurück.
- `faustregeln.js` in `sw.js` (Cache `sc-49`). Tests: Pflichtfall als Partiezug und als Versuch (mit und ohne `anders`), Tc7 und
  Lucena (gilt, drei Sätze auf „Mehr“, Weiterüben), Kd5 König und Bauer gegen König (gilt nicht, ohne Taktik: drei Sätze bei der
  eigenen Idee, vor der Lösung nichts), Einbau und Verweise; vor der Lösung wirft `anwendung` im Test, wird also nie gerufen.
- Neu zu vertonen (Nachlauf, `tools/stimme.mjs`): die Sätze zur Kontrolle, `Fr.KATALOG.map(r=>Fr.kontrolle(r.id))`, fünf verschiedene
  („vor dem Tausch / dem Zug / dem Schach / dem Schlagen / der Rochade“). Die drei Sätze enthalten Züge und bleiben stumm.

## BE.20 Denkimpuls, Folgeentscheidung, Wiedererkennung

- **Ein Speicher je Aufgabe** (`wc` in `puzzle` und `mistake`), durchgereicht an Tipp, `beurteilt`, `richtigZeig` (neue Option `c`):
  `Wl.denkimpuls` rechnet dieselben zwei Stellungen (alle Züge, Nullzug) wie `urteilKurz`/`begruendungKurz`. Nach einem Tipp kostet der
  erste Absatz keine Rechnung, der Merksatz am Ende nie (Test zählt die Aufrufe).
- **Denkimpuls als erste Stufe des Tipps** (`tippMitImpuls`), auf Knopfdruck gerechnet: Taktik nur beim ersten Zug (danach Motiv, Figur,
  Pfeil wie bisher), Fehlerkarte (danach Tipp der Profilkarte, Figur, Pfeil). Kein Impuls (Engine aus, `Wl.verraet` findet einen guten Zug
  im Satz): der Tipp beginnt mit der alten ersten Stufe. Zieht der Lernende während der Rechnung, schweigt er. **Zugkarte bewusst ohne**:
  ihr Ziel ist der Lektionszug, nicht der beste Zug der Engine; der Impuls könnte in die falsche Richtung zeigen.
- **Blickschule von selbst**: PLAN 16.2 „in der Blickschule Stufe 1 von selbst“ gelesen als erste Stufe *des Tipps*, also in der geführten
  Form auf beiden Stufen (1 und 2), nie in Form F (frei mit Uhr). Soll es nur Stufe 1 der Blickschule sein: in `bsGefuehrt`
  `imp=s==1?impuls(…):null` (1 Zeile). Ab Start der Aufgabe im Hintergrund gerechnet, gesagt vor Frage 4 („Zieh deinen Zug“), nicht früher,
  weil `impulsAngriff` die angegriffene Figur nennt (Antwort auf Frage 1). `blickschule-wert.json` hat keine Zeilen und keinen Nullzug,
  darum Engine mit Zeitgrenze (`IMPULS_BIS` 8 s); ohne Ergebnis nichts.
- **Folgeentscheidung** in `folgeZeig` (Option `ent`, `entNeu`): an einer Pointe holt `pointeBei` mit derselben Rechnung `Wl.entscheidungen`
  statt `Wl.pointen`; `entscheidZeig` lässt das Brett nach dem Gegnerzug stehen, fragt („Nach Sxd8 bist du wieder am Zug.“), urteilt mit
  `Wl.entscheide` (ohne Rechnung), bei verlockend/Fehler die Widerlegung auf Wunsch (Zug um Zug, „Zurück zur Folge“), dann spielt die
  Folge den erwarteten Zug. Höchstens `ENTSCHEIDUNG_MAX` (2) je Aufgabe, nie an Stellungen, an denen der Lernende schon gezogen hat
  (Taktik: die Züge der Aufgabe; „Nochmal zeigen“ fragt nicht noch einmal); danach und ohne `ent` (eigene Idee, Zugkarte, Kontrast)
  erklärt die Folge wie BE.19. Wo: Folge auf „Mehr“ nach dem richtigen Zug (Taktik, Fehlerkarte); `partieZeig` reicht `ent` nur im
  seltenen Zweig mit vorab gerechneter Widerlegung durch, der übliche Weg (`widerlegt`) hat keine Pointen.
  Die Folge steht weiter erst auf „Mehr“ (BE.12: höchstens zwei Rechnungen bis zum ersten Absatz). Planstellung: nach Sxe3 spielt das
  Brett Sxd8 und wartet; Txd8 „ist genau“ mit dem Grund der Pointe, Td1+ an der zweiten Stelle verlockend.
- **Protokoll**: jede Folgeentscheidung als eigene Antwort `{k:'a', y:'folge', id:'fe:<epd>:<erwarteter uci>', o, s}` (o = 1 bei
  genau oder gleich gut), ohne `kp` und `e`: getrennt von Note und Übungskanal der Karte, `trefferquote({typ:'folge'})` zählt sie.
- **Merksatz** (`merkSag`, `Wl.wiedererkennung`) am Ende von Taktik und Fehlerkarte, höchstens einer: in der Fehlerkarte nicht, wenn die
  Profilkarte schon ihren `merksatz` gesagt hat. `faustregel` nur, wenn die Anwendung in der Aufgabe ganz gezeigt wurde und die Regel
  galt (`MERK_REGEL` aus `faustSag`, `pruefung.gilt===true`).
- Neu zu vertonen (Nachlauf, `tools/stimme.mjs` sammelt `WL` nur nach Liste): `impulsSchach`, `impulsMatt`, `impulsUmwandlung`,
  `impulsDrohung`, `impulsChanceMatt`, `impulsChance`, `impulsRuhig` und die 13 `merk…`-Sätze aus `Wl.FEST`. `impulsAngriff` und
  `entFrage` enthalten Feld oder Zug und bleiben stumm, ebenso die Urteile der Entscheidung.

## BE.21: Faustregel-Absatz nur, wo er passt

- `richtigZeig` (Taktik, Fehlerkarte, Zugkarte, Blickschule nach dem richtigen Zug) ruft die Faustregel nicht mehr, auch nicht auf „Mehr“.
  Der Absatz kommt nur noch bei einem abweichenden Zug (Urteil „geht“ auf „Mehr“, `wegeZeig`), bei einem Fehler als Partiezug
  (`partieZeig`) oder bei „Eigene Idee prüfen“ (`beurteilt` mit Knopf).
- Vorgriff auf FR.5: Eine erkannte Absicht mit `eindeutig:false` gilt als nicht erkannt (`klar` in app.js: `faustMag`, `faustFolge`,
  `faustSag`); dann auch kein Satz zur Kontrolle. Endspiel-Regeln (keine Absicht) bleiben. Solange FR.5 das Feld nicht setzt, gilt jede Absicht als eindeutig.
- Merksatz (BE.20): `MERK_REGEL` kommt damit nur noch aus einem gezeigten Absatz zu einem abweichenden Zug.
- Tests: BE.17 „Regel gilt“ prüft jetzt, dass nach dem richtigen Zug auch auf „Mehr“ nichts kommt und nichts gerechnet wird; neuer Test BE.21 (mehrdeutige Absicht).

## BE.22: Zahlen in Rangliste und eigener Idee (Teil a)

- Ursache des doppelten Werts (Dd4+ einmal −3,9, einmal −8,1): Rangliste (`begruendungKurz`) und Idee (`urteilKurz`) lesen beide
  `werte(rechne,fen,true)`, also denselben Schlüssel `fen+' alle'` im Speicher. Die Idee bekam aber einen leeren Speicher
  (`idee` ohne `c`, `ideeZeig` legt dann einen neuen an) und rechnete die Stellung mit allen Zügen bei `FOLGE_MS` neu – je Lauf
  ein anderer Wert. Die Zugkarte rechnete auch ihre Begründung (stepItem) über einen eigenen neuen Speicher.
- Jetzt: `puzzle()`, `mistake()`, `zugKarte()` geben `c:wc` in `idee` mit; die Zugkarte rechnet Urteil (über `widerlegt(…,{c})`) und
  Begründung (`richtigZeig(…,{c:res.idee.c})`) über denselben Speicher. Test: die Idee rechnet die Stellung der Karte nicht neu,
  Platz und Zahl stimmen mit der Rangliste überein.
- Teil b (Wort statt Zahl jenseits von 9,9 Bauern) liegt in `widerlegung.js` (`zahl`, `FEST.rang`/`rangIch`/`gesamt…`), Spur wl;
  als wiring beschrieben. „Matt in n“ macht `zahl()` schon. app.js formatiert diese Zahlen nicht selbst. BE.22 bleibt offen, bis
  das auf main liegt; dann nur noch prüfen und abhaken.

## BE.23 Sprechen, was Ton hat (3977cf6)

- Zugkarte (`zugKarte`): `warum`, jeder Satz aus `nicht` und `plan.s` aus warum.json sprechen jetzt (ohne `null`); ebenso das
  Lektionsende `E.ende` und in der Fehlerkarte das Motiv (`THEME`, jetzt „Gabel. …“ statt „Gabel: …“, wie in der Taktik).
- Begleiter: `begleite` in app.js gibt je Satz `v` mit; Gegnerplan und Pläne (k `gegnerplan`/`plan`) und Sätze aus `BE` sprechen,
  Sätze mit Zug oder Zahl (droht, Repertoirezug, „Meist kommt …“) bleiben stumm. Gilt in der Partie gegen den Coach und im
  Sparring (`baum.js` nimmt `b.v`).
- Faustregel-Absatz (`faustSag`): drei Blasen statt einer; Satz 1 („Dein Gedanke: …“ bzw. „Dazu gibt es eine Faustregel: …“) und
  Satz 2 („Das gilt, wenn …“) mit Stimme, Satz 3 (enthält Züge) mit `null`.
- Neu sprechbare Texte: 196 Sätze aus warum.json (warum, nicht, plan; haben Ton, Paket warum), 341 Sätze aus begleiter.json
  (Gegnerplan und Pläne; haben Ton, Paket begleiter), 24 Faustregel-Sätze (je Regel aus `Fr.REGEL` Satz 1 und Satz 2; **noch ohne
  Ton**, als wiring an tools/stimme.mjs gemeldet; bis dahin stumm mit Text).
- Tests: neuer BE.23-Test (Ton für warum/begleiter über tools/stimme.mjs, `begleite` mit dem echten Begleiter, Faustregel-Sätze ohne
  Zug), BE.17-Test prüft die drei Blasen und ihre Stimme, TE.10-Test erwartet jetzt Stimme statt `null`.

## BE.24 Alte Tonpakete aus sc-ton-b aufräumen

- `sw.js`: `putzen(index)` löscht aus `sc-ton-b` jeden Eintrag, dessen Dateiname nicht in `packs` des Tonindex steht. Läuft beim
  Aktivieren (Index aus dem frisch installierten App-Cache) und nach jedem erfolgreich aus dem Netz geladenen Tonindex
  (`e.waitUntil`, die Antwort an die Seite wartet nicht darauf). Ohne Netz, bei 404, unlesbarem Index oder leerer Paketliste wird
  nichts gelöscht. Der Netzabruf im App-Cache-Zweig startet jetzt parallel zum Cache-Treffer; Verhalten sonst gleich.
- Nachtrag: Gewinnt beim Laden des Tonindex der gespeicherte alte Index das 1,5-s-Rennen, behält die Seite ihn für die Sitzung.
  Deshalb bleiben nach einem neu geladenen Index auch die Pakete des bisher gespeicherten liegen; sie gehen beim nächsten
  Laden, wenn gespeicherter und neuer Index übereinstimmen (eine Sitzung Verzug, sonst wäre der Coach in dieser Sitzung stumm).
- Test `tests/be.test.mjs` „BE.24“: nachgestellter Cache, Netz und Ereignisse im `vm`; scheitert mit dem alten sw.js.
  Gültige Pakete kommen offline aus dem Cache, ein neues Paket wird nach dem Laden offline nachgereicht.
- Gate: 647/647, check.mjs in Ordnung.

## BE.25 Urteilsfrage eindeutig

- `app.js`: eine Fassung für Partieblick und „Neue Stellungen“ (Form C, `judge`, `urteil`), Kontrast und Prüfung (`paarFrage`)
  und „Sicher oder Falle?“ (`sicherKarte`, bisher „Weiß will … spielen. Ist das sicher oder verliert es etwas?“ ohne Stimme):
  `urteilFrage(san)` = „Dein Zug: Te1. Ist er sicher, oder verliert er etwas? Überlege, was dein Gegner darauf antworten kann.“
  Knöpfe überall „Sicher“ / „Verliert etwas“ (vorher „Fehler“), Überschrift „Partieblick: sicher oder verliert er etwas?“.
- Nach der Antwort steht die stärkste Antwort des Gegners auf dem Brett: bei einem Fehler wie bisher über „Darauf kommt“ bzw.
  die Widerlegung; bei einem sicheren Zug neu `antwortZeig(fen)` (300 ms Rechnung, „Stärkste Antwort deines Gegners: Sf6.“,
  Zug aufs Brett; nach Matt oder Patt ohne Rechnung und still). Die Prüfung zeigt sie bewusst nicht: Ergebnis erst am Ende.
- `saetze.js`: `uebung_urteil` alt („Ist dieser Zug sicher oder ein Fehler?“, „Sicher oder Fehler? Prüf die Antwort deines
  Gegners.“) entfernt. **Neu zu vertonen** (2 Sätze, Zug steht davor bzw. danach und kommt aus den Zugclips; „Dein Zug“ hat schon Ton):
  - „Ist er sicher, oder verliert er etwas? Überlege, was dein Gegner darauf antworten kann.“ (`SATZ.uebung_urteil`)
  - „Stärkste Antwort deines Gegners:“ (`FEST`)
- Tests: `tests/be.test.mjs` „BE.25“ (zwei), `tests/te.test.mjs` B2 und B3 auf die neue Fassung umgestellt.
- Gate: 649/649, check.mjs in Ordnung.

## BE.26 Partieblick und jede Karte „sicher oder Fehler“ mit voller Erklärung

- `app.js`: neuer Helfer `urteilErklaer(fen, m, fehler, {stat, c})` für Partieblick (`judge`, `urteil` mit eigenen Zügen),
  Kontrast (`kontrast`) und „Sicher oder Falle?“ (`sicherKarte`: Falle verkannt und sicher). Er sagt kein eigenes Urteil (das
  sagt die Karte, sonst doppelt wie in BE.13).
  - **Fehler:** Widerlegung Zug um Zug mit Begründung, Ergebnis vom Brett und „Deshalb war … ein Fehler.“ (`stueckweise` +
    `folgeZeig`; ohne Engine nur die stärkste Antwort). Kontrast und Sicher/Falle gingen vorher über `widerlegt` (ganze Folge
    vorab gerechnet). Gewinnt der Gegner entlang der Zeile des Zugs nichts (verpasste Chance, Stellung verschlechtert; `verpasst`
    wie BE.14, aus den Werten aller Züge vor dem Zug), keine Folge stiller Züge: „Der Zug verliert nichts sofort, aber die
    Stellung bot mehr.“, „Der beste Weg:“, Zeile des besten Zugs mit Ergebnis und Pfeil. Höchstens zwei Rechnungen vor dem
    ersten Satz; die erste ist zugleich die Rangliste hinter „Mehr“.
  - **Sicher („spielbar“):** eine Rechnung mit allen Zügen nach dem Zug; daraus zuerst die stärkste Antwort auf dem Brett
    (`antwortZeig(fen, r)`, BE.25, Brett und Text aus derselben Rechnung), dann der Grund: die Antwort, die gefährlich aussieht
    (`Wl.verlockende`), mit „cxd5 liegt nahe, kostet aber
    6,0 Bauern.“, ihrer Widerlegung als Folge und „Deshalb wäre cxd5 ein Fehler.“; gibt es keine, Grund und Ergebnis der
    stärksten Antwort entlang ihrer Zeile.
  - Dann der Satz der Karte (Monat, Quelle, „Er sah riskant aus …“), danach **„Mehr“**: Gesamtlage und Rangliste vor dem Zug,
    „Eigene Idee prüfen“ (`mitIdee`). Ist die Partie nach dem Zug vorbei, gibt es nichts zu erklären.
- **Der Einzeiler aus `gain()` entfällt überall** (nicht mehr importiert). Neuer Helfer `zeile(fen, pv)`: erster Zug mit Grund
  (Bausteine wie ein Schritt der Folge) und Ergebnis entlang der Zeile (`Wl.vorschau`, keine Rechnung). Ersetzt in „Was droht?“,
  Lektion (falscher Zug), Tipp der Partie (`tipKey`, Gabel aus den Bausteinen), Fehlerstopp in der Partie und Rückblick
  („Nach … gilt:“), „Vorteil verwerten“ und „Stark!“ der Fallenübung (dort jetzt der Zug des Lernenden, nicht der der Engine).
- `saetze.js`: fester Satz „Darauf kommt:“ entfernt (kein Aufrufer mehr). „Darauf kommt“ als Einleitung des Fehlerstopps
  (`fehler_stopp_stufe2_dann_zug`) bleibt. **Nicht neu zu vertonen**: alle neuen Sätze kommen aus `widerlegung.js` (FEST) oder
  enthalten Züge.
- Tests: `tests/be.test.mjs` „BE.26“ (vier, mit `urteilErklaer` und `zeile` aus app.js und erfundenen Werten), BE.9- und
  BE.25-Prüfungen auf die neue Form umgestellt.
- Gate: 653/653, check.mjs in Ordnung.

## BE.29 Profilübernahme zeigt, dass sie geklappt hat

- `profil.js` (nicht mehr in `shared_files` laut `.lanes/config.toml`; die Liste im Runner-Prompt nennt es noch):
  - Speicher: IndexedDB `sc-profil` (eigene Datenbank, Store `p`; `sc-partien` unverändert). `laden()` holt das Profil; ein
    altes `sc-profil` aus `localStorage` zieht einmalig um und wird **erst nach geglücktem Schreiben** entfernt (schlägt das
    Schreiben fehl, bleibt es dort und gilt weiter). `profil()` bleibt synchron. `speichern()` und `loeschen()` sind jetzt
    async und werfen einen Satz („Auf diesem Gerät ist nicht genug Platz für das Profil …“ bei `QuotaExceededError`).
  - `kopf()`: Anfang von Fortschritt. Mit Profil Statuszeile „Profil vom PC: Stand 20.12.2026, 321 Partien, 1.234
    Fehlstellungen“ (Stand = `erstellt`, sonst `stand.bis`), Knöpfe „Aktualisieren“ und „Entfernen“; ohne Profil ein Satz und
    „Profil vom PC übernehmen“. Darunter „Mit Code statt Datei“ (aufklappbar). Meldungen (`#pm`, `role=status`) stehen in der
    Karte der Statuszeile. `abschnitt()` zeigt nur noch die Auswertung, keine Knöpfe.
  - `binden()`: sofort „Profil wird gelesen …“, alle drei Knöpfe gesperrt bis zum Ergebnis; Dateifeld vor dem Öffnen geleert
    (dieselbe Datei geht wieder); ins Fehlertraining erst nach geglücktem Speichern; Fehler oben in einem Satz, Knöpfe wieder frei.
- `app.js`: vor `tab('home',0)` wird `Pr.laden()` abgewartet (höchstens 4 s), sonst sähen `ladeMeine`/`abgleich` kein Profil
  (`profilBis(0)` nähme gedeckte Partien wieder in die Auswertung). `${Pr.kopf()}` direkt nach der Überschrift Fortschritt.
  `save()`: Schlägt `localStorage` fehl, erscheint einmal ein Hinweis (`role=alert`, unten über der Leiste); beim nächsten
  geglückten Speichern verschwindet er.
- `tools/meine.py`: Anleitungssatz nennt den neuen Knopf.
- Tests (`tests/profil.test.mjs`, sechs „BE.29“): Umzug eines 2-MB-Profils aus `localStorage`, nächster Start liest aus IndexedDB,
  Entfernen; fehlgeschlagener Umzug behält das alte Profil; voller Speicher; Übernahme von 2 MB mit Leseanzeige, gesperrten
  Knöpfen, Meldung und zweimaliger Wahl derselben Datei; Fehlertexte oben; Quellprüfung app.js.
- Browser (headless Chrome, 390×844, Port 8972): Umzug aus `localStorage`, Statuszeile oben (104 px), Entfernen bleibt nach
  Neuladen, dieselbe 2,2-MB-Datei zweimal gewählt, beide Male übernommen, Seite oben, keine Konsolenfehler. Zweiter Lauf
  (frisches Profil): Datei gewählt, dann zweimal echt neu geladen; beide Male Statuszeile mit 500 Partien und 4.000
  Fehlstellungen aus IndexedDB, `sc-profil` in `localStorage` leer.
- Grenzfall (nicht geändert): Gewinnt beim Start die 4-s-Grenze gegen `laden()` (sehr langsames Gerät), sieht diese eine Sitzung
  kein Profil; `profilBis(0)` nimmt gedeckte Partien vorübergehend in die Auswertung, der nächste Start macht das rückgängig.
- **Befund (alt, wichtig vor BE.28):** `save()` kürzt `S.mist` auf die letzten 400. Ein Profil mit mehr Fehlstellungen
  verdrängt dabei **alle** eigenen früheren Einträge des Fehlertrainings, und die Übernahme meldet „4.000 neue
  Fehlstellungen“, behalten werden 400 (eine zweite Übernahme derselben Datei meldet wieder 3.600). BE.28 ruft denselben Weg
  bei jeder neuen PC-Fassung selbst auf; der Integrator muss vorher entscheiden, wie das Fehlertraining begrenzt wird.
- Keine Vertonung nötig: die neuen Texte sind Anzeige (Statuszeile, Meldungen, Knöpfe).
- Gate: 659/659, check.mjs in Ordnung.

## BE.30 Fassung sichtbar

- `app.js`: `const FASSUNG='sc-49'` steht direkt vor `setSheet()`; Einstellungen haben unten einen Abschnitt „App“ mit
  „Fassung: 49“ und (nur mit Service Worker im sicheren Kontext) dem Knopf „Nach neuer Fassung suchen“. Der Knopf ruft
  `neueFassung()`: `registration.update()`, danach „Neue Fassung wird geladen …“ (wenn ein Worker installiert oder wartet)
  oder „Du hast die neueste Fassung.“; offline „Gerade keine Verbindung. Versuch es später noch einmal.“. Meldung in
  `role=status`, Knopf gesperrt, solange gesucht wird. Das Neuladen bleibt das bisherige (`controllerchange`, erst ohne
  laufende Übung).
- Eine Stelle: Die Kennung ist der Cache-Name `C` in `sw.js` (der wird ohnehin hochgezählt). `sw.js` wird als klassischer
  Worker ohne Import geladen und im BE.24-Test über `const C=` ausgewertet; ein gemeinsamer Import hätte den Update-Weg
  verändert. Deshalb steht die Kennung zusätzlich in `app.js`, und `tools/check.mjs` meldet einen **Fehler**, wenn
  `FASSUNG` und `C` abweichen (Kommentar in `sw.js` sagt, dass beide mitzuziehen sind).
- Test „BE.30“ in `tests/be.test.mjs`: gleiche Kennung, Prüfung in `check.mjs`, `neueFassung()` mit erfundenen
  Registrierungen (aktuell, neu, offline, keine), ohne Service Worker nur die Fassung, Neuladen wie bisher.
- Browser (headless Chromium, 390×844, Port 8972, Testserver liefert `sw.js` auf Wunsch mit `sc-50`): „Fassung: 49“,
  Knopf → „Du hast die neueste Fassung.“; mit geänderter `sw.js` → „Neue Fassung wird geladen …“, Cache `sc-50`, Seite lädt
  einmal neu; keine Konsolenfehler.
- Keine Vertonung nötig (nur Anzeige).

## BE.31 Stand des Profils nachvollziehbar

- `profil.js`: Die Statuszeile heißt jetzt „Profil vom PC: 120 Partien vom 1.1.2025 bis 31.12.2025, 2 Fehlstellungen.
  Erstellt am 1.1.2026, übernommen am 29.12.2026, 09:05 Uhr.“ (Zeitraum aus `stand.von`/`stand.bis`, erstellt aus
  `erstellt`, übernommen = jüngster Eintrag der Liste). Sie steht als `<details id="pue">` am Anfang von Fortschritt;
  Antippen öffnet „Übernahmen“: Gesamtzahl („3 Übernahmen“, ab elf „…, die letzten 10“) und die letzten zehn mit Zeitpunkt,
  Weg (Datei, Code, Link), Stand und Partien.
- Liste: `{n, l}` in IndexedDB `sc-profil`, Store `p`, Schlüssel `u`, in **derselben** Transaktion wie das Profil
  geschrieben (`speichern(o, weg)`, `weg` = `datei` | `code` | `link`, Vorgabe `datei`). `uebernahmen()` liefert sie
  synchron nach `laden()`. Entfernen des Profils lässt die Liste stehen. Ein aus `localStorage` umgezogenes Profil hat
  keinen Vermerk: dann keine Übernahmezeit, die Liste sagt „Noch keine Übernahme vermerkt …“.
- Rückfrage: `aelter(o, vorhanden)` vergleicht `erstellt`, bei gleichem Tag `stand.bis`. Ist das neue älter, fragt
  `binden` „Dieses Profil ist älter als das vorhandene. Trotzdem übernehmen?“ (`confirm`, im Test über `frage`); Nein →
  „Nicht übernommen. Das vorhandene Profil bleibt.“, nichts wird geschrieben.
- BE.28 ruft `speichern(o,'link')` und prüft vorher `aelter()` (still, ohne Rückfrage).
- Tests „BE.31 …“ in `tests/profil.test.mjs` (5), BE.29-Erwartungen an die neue Statuszeile angepasst. Gate grün
  (665 Tests, check.mjs in Ordnung). Keine Vertonung nötig (nur Anzeige). Im Browser nicht geprüft.

## be-q1 Profil-Fehlstellungen getrennt von S.mist (08709e1, eigener Punkt vor BE.28)

- Entscheidung des Integrators (answers 28.12. 23:47) umgesetzt. Die „eigene kleine Tabelle, Schlüssel EPD“ ist der
  bestehende Übungsstand des Planers: `LZ.karten['f|<EPD>']` (lernen.js). Dort lag der Übungsstand aller Fehlerkarten
  schon vorher; eine zweite Tabelle hätte für dieselbe Stellung zwei Wiederholungsstände bedeutet. Weder im Profil noch
  in `S.mist`. Bitte widersprechen, falls eine getrennte IndexedDB-Tabelle gewünscht ist.
- `profil.js`: `uebernehmen(S,o)` entfällt, keine Kopien mit `pf:1` mehr. `binden(root,{save,neu,frage})`: `save(alt)`
  bekommt das bisherige Profil und liefert die Zahl neuer Fehlerkarten (oder `null`, wenn das Fehlertraining noch nicht
  geladen ist → „Profil übernommen. Die Fehlstellungen kommen gleich ins Fehlertraining.“, nur Anzeige).
- `lernen.js` `profilAbgleich(stand, neu, alt, {eigen})`: legt fehlende Karten für die Profil-Stellungen an
  (best, motiv aus `mo`, wie vorher). Stellungen des alten Profils, die im neuen fehlen, fallen weg, wenn nie geübt
  (`!n`), ohne `art` (eigene Partien) und nicht in `S.mist`; geübte behalten ihren Stand.
- `app.js` `profilKarten(alt)` (ersetzt `syncMist`): nach `ladeOderMigriere` werden `pf`-Einträge aus `S.mist` entfernt
  (sicher an `pf` erkennbar; `migriere()` liest ein altes `S.mist` vorher noch einmal), dann Abgleich mit `Pr.profil()`.
  Eigene Einträge in `S.mist` bleiben (Grenze 400). Doppelte Stellungen gibt es nicht (eine Karte je EPD).
- Keine Portionierung: `lehrreichste` liefert höchstens 150, die Schwarmkarten (ersetzen sie, wenn vorhanden) haben keine
  Obergrenze. Wie vorher (`syncMist`) kommen alle Profil-Stellungen auf einmal in den Planer; keine Verschlechterung.
- Tests „be-q1 …“ in `tests/profil.test.mjs` (3), BE.29/BE.31-Tests auf `save(alt)` umgestellt. Gate grün (668 Tests,
  check.mjs in Ordnung). Im Browser nicht geprüft.

## BE.28 Profil vom PC kommt von selbst aufs Gerät (f7f30e3, aa178a1)

- `tools/profil-bin.mjs <profil.json> <schlüsseldatei> [zielordner]`: prüft das Profil (`pruefen`), gzip, dann AES-GCM mit
  12 Byte IV vorn, Schlüssel 22 Zeichen base64url (wie `tools/plan.mjs`). Schreibt erst `profil.bin`, dann `profil.ver`
  (eine Zeile `<erstellt> <sha256 des Klartexts>`). Die Schlüsseldatei wird nur angelegt, solange es noch keine `profil.bin`
  gibt; fehlt sie bei vorhandener `profil.bin`, bricht das Werkzeug ab (ein neuer Schlüssel sperrte alle Geräte aus).
  Der Schlüssel steht nie in der Ausgabe. Die Zeile `*.key` in `.gitignore` ist wieder zurückgenommen (geschützte Datei,
  12d9a5f); sie steht als wiring beim Integrator.
- `profil.js`: `linkLesen()` nimmt `#profil=<22>` sofort beim Start aus der Adresse (`history.replaceState`), noch vor
  `laden()`. `abholen()` holt höchstens einmal je Stunde (`sc-profil-zeit`; mit Link sofort) `profil.ver` mit
  `cache:'no-store'`. Ist die Fassung gleich der gemerkten (`sc-profil-ver`), wird `profil.bin` nicht geholt. Sonst:
  holen, entschlüsseln, entpacken, Prüfsumme gegen `profil.ver` (passt sie nicht, etwa neue ver zu alter bin, wird nichts
  gemerkt, und beim nächsten Start versucht die App es gleich wieder). Ist das Profil älter (`aelter`), wird es still
  übersprungen, die Fassung aber gemerkt. Sonst `speichern(o,'link')` (Liste „Übernahmen“, Weg Link). Der Schlüssel wird
  erst nach geglücktem Entschlüsseln gespeichert, bei einem reinen Netzfehler nach dem Link aber auch (sonst wäre er weg,
  weil die Adresse schon bereinigt ist). Fehler bleiben still, außer direkt nach dem Link.
- `app.js`: `abholen` erst, wenn `laden()` wirklich fertig ist (nicht nach den 4 s), beim Start und beim Zurückkehren in
  die App (Stundenbremse in `profil.js`). Danach wie bei der Datei: `pcKarten(alt)` (wartet jetzt auf `lernen()`, damit das
  bisherige Profil beim Abgleich nicht verloren geht; gilt auch für Datei und Code) und `Pa.profilBis`. Die Zeile „Neue
  Auswertung vom PC übernommen (Stand …)“ steht auf Heute (unter „Jetzt dran“) bzw. oben in Fortschritt; mitten in einer
  Übung wird nichts neu aufgebaut.
- `sw.js`: `profil.bin` und `profil.ver` stehen nicht in der Liste und werden im fetch-Handler vor jedem Zwischenspeicher
  durchgereicht (der Handler hätte sonst jede Datei gleicher Herkunft zwischengespeichert und nach 1,5 s die alte gezeigt).
  C nicht hochgezählt, weil keine Datei dazukommt.
- Tests (`tests/profil.test.mjs`, BE.28): Hin- und Rückweg Werkzeug → App, Stundenbremse auch nach Neustart, unveränderte
  Fassung ohne Abruf von `profil.bin`, neueres übernommen, älteres still übersprungen und nicht stündlich neu geladen,
  falscher Schlüssel, Netz weg beim Link, Prüfsumme passt nicht, Werkzeug ohne Schlüsseldatei, async `save` in `binden`.
- Für den Integrator: echte Datei bauen mit `node tools/profil-bin.mjs <profil.json> <schlüsseldatei außerhalb des Repos>`,
  `profil.bin` und `profil.ver` committen, Link `<App-Adresse>#profil=<Inhalt der Schlüsseldatei>` einmal am Handy öffnen.
  „Entfernen“ in Fortschritt löscht nur das Profil, nicht den Schlüssel: dieselbe Fassung kommt danach nicht von selbst
  zurück, eine neue schon. Der Link übernimmt immer (auch eine schon gesehene Fassung) und bestätigt mit der Zeile; nur ein
  älteres Profil übernimmt er nicht und sagt das („Das Profil vom PC ist älter als das auf diesem Gerät. Das vorhandene bleibt.“).

## BE.27 Messwerte im Profil kompakt

- `tools/meine.py messung()` schreibt Version 2: Spalten (`t0`, `dt`, `s`, `zn`, `f`) statt Zeilen, ohne Lichess-Kennungen,
  je Fehler ein kurzes Wort (Art, Phase, Ursache, Verwertungsfehler, gedeckelter Verlust), Format in
  `docs/kompetenz.md` Punkt 13. Bei 9 000 erfundenen Partien (7 228 ohne Bullet): 216 statt 966 KB roh, 80 statt 218 KB
  gepackt (Version 1 aus demselben Satz mit der alten `meine.py` gemessen). Die Kennungen allein wären gepackt rund 60 KB.
- Bremse `messung_bremse()` nur für den Code zum Einfügen (in `meine.py teilen`, nicht in `profil`): `profil.json`,
  Datei und `profil.bin` (BE.28) behalten alle Messwerte, denn diese Wege haben keine Grenze. Liegt der Code
  (`SCP1:` + base64(gzip 9)) über `CODE_MAX`, gehen dort je Schritt ein Zehntel der ältesten Partien aus `messung` –
  aber nur, wenn der Rest des Profils allein schon passt; sonst bleibt `messung` ganz und es gibt wie bisher keinen Code.
  Der Baum bleibt immer. `uebertragen.html` sagt, wenn der Code Messwerte weglässt. Die Zeile `profil.json: …` nennt
  `Code … KB, ohne messung … KB (höchstens 250)`.
- `meine.js mitProfil` liest Version 1 und 2. Version 2: Profilpartien bekommen die Kennung `'pc'+at`, Browser-Partien
  gleichen über `at` ab (beide Lichess `createdAt` in ms; samt ihren Fehlern). `vor`/`nach` werden so gesetzt, dass
  `partie()` Verlust und Verwertungsfehler wie mit Version 1 rechnet (Grenzwerte aus `K` in `kompetenz.js`; `meine.py`
  hat dieselben Zahlen als `VORTEIL_CP`, `VERWERTET_UNTER_CP`, `VERLUST_DECKEL`). Unvollständige Version 2 (z. B.
  `{v:2,partien:[],fehler:[]}` aus `tests/te.test.mjs`) gilt als ungültig: Browser-Daten unverändert.
- Tests (`tests/be-messung.test.mjs`): genaue Ausgabe von `meine.py profil` für die vier Beispielpartien; 3 000 erfundene
  Partien (Verlust über 1000, mx genau 300 und 299, auf Zeit, Remis, ohne Fehler) in Version 1 und 2: `partie()` und
  `kurVerlauf()` mit laufender Kur je Klasse und Kompetenz gleich; Abgleich mit Browser-Partien; 9 000 erfundene Partien
  durch `meine.py profil`: Code ≤ 250 000, Baum nicht leer, nichts weggelassen, `partie()` gleich wie Version 1; Bremse
  mit aufgeblähtem Profil: Baum unverändert, Code unter der Grenze, genau die ältesten fehlen.
- Gemessen ist nur mit erfundenen Partien: messung roh etwa 3,5-mal, gepackt etwa 2,7-mal kleiner, Baum bleibt,
  Kennzahlen gleich. **Ob das echte Profil damit unter 250 kB Code kommt, ist fraglich:** BE.29 hat das echte Profil mit
  1,92 Mio. Zeichen gemessen, davon rund 1 MB messung; der Rest (Karten, Texte, Baum, Verlauf) ist also etwa 0,9 MB und
  gepackt nach grober Schätzung schon allein über 250 000 Zeichen Code. Dann gibt `teilen` weiter keinen Code (Datei und
  Link gehen). Die Zeile `profil.json: …` beim Neubau zeigt beide Zahlen; Frage be-q2 im Beiblatt.

## BE.32 Karte „sicher oder Fehler“: wer zieht, warum das Urteil stimmt

- be-q2 beantwortet mit (a): so lassen, Datei und Link reichen; kein neuer Punkt.
- **Wer zieht** (`app.js`): `wer(fen,ich)` setzt „Dein Zug:“ oder „Dein Gegner:“ vor einen Satz mit Zug, nach der Farbe am Zug
  (nie nach Angreifer und Verteidiger, die je Folge wechseln). `folgeZeig` nimmt `ich` (Farbe des Lernenden; sonst die des
  Zugs der Karte, bei den Wegen ohne Zug die Seite am Zug vor der Folge) und nennt bei **jedem Schritt jeder Folge** den
  Spieler – auch in Taktik, Fehler- und Zugkarte, eigener Idee, Pointe und Folgeentscheidung. Der Vorsatz ist ein eigener
  Satz (Doppelpunkt), der Zug bleibt am Satzanfang (Stimme: `segments`); „Dein Zug:“ nutzt den Clip von „Dein Zug.“.
  `widerlegung.js` ist unverändert: Die Sätze bekommen den Spieler dort, wo die Karte sie zusammensetzt.
- **Warum sicher** (Zweig „sicher“ in `urteilErklaer`, nach richtigem wie falschem Urteil, denn er hängt am Zug, nicht an der
  Antwort), alles aus der einen Rechnung nach dem Zug: (1) „Dein Zug: exd4 schlägt den Bauern auf d4.“ (ohne Baustein die
  Absicht: „Dein Zug: Sf3. Du entwickelst den Springer.“); (2) die naheliegenden Schläge und Schachs des Gegners (`schlaege`:
  jeder Schlag aufs Feld des Zugs und was `Wl.naheliegend` nennt, höchstens drei, die verlockenden immer ausgewählt und
  zuletzt gezeigt): verlockend mit `verlockendSatz` und – der
  erste – seiner Widerlegung als Folge, Schluss „Dxd4 wäre für deinen Gegner ein Fehler.“; sonst „… holt das Material nur
  zurück.“ oder „… gewinnt nichts.“ (Material entlang der Zeile ab der Stellung **vor** dem Zug gezählt; gewinnt der Gegner
  dort doch etwas, fällt der Zug weg); keiner: „Dein Gegner hat keinen Schlag und kein Schach, mit dem er etwas gewinnt.“;
  (3) die stärkste Antwort auf dem Brett (`antwortZeig`, BE.25), (4) „Danach stehst du …“ (Wort aus `Wl.wort`, Wert aus Sicht
  des Lernenden, ohne Zahl, damit der Satz Ton hat), (5) „Dein nächster Zug: d5 greift den Läufer auf c4 an.“ mit Pfeil.
  Fehlerzug: unverändert die Widerlegung als Folge, jetzt mit Spieler je Schritt.
- Pflichtfall (r1bqkb1r/pppp1ppp/2n2n2/4p3/2BPP3/5N2/PPP2PPP/RNBQK2R b, exd4; Werte erfunden): „Dein Zug: exd4 schlägt den
  Bauern auf d4. | Dein Gegner: Sxd4 holt das Material nur zurück. | Dein Gegner: Lxf7+ gewinnt nichts. | Dein Gegner: Dxd4
  liegt nahe, kostet aber 7,2 Bauern. | Dein Zug: Sxd4 schlägt die Dame auf d4 und greift den Springer auf f3 an. | Dein Gegner:
  Sxd4 schlägt den Springer auf d4 und ist die beste Verteidigung. | Dein Zug: Lc5 … | Schwarz gewinnt die Dame für einen
  Springer. | Dxd4 wäre für deinen Gegner ein Fehler. | Stärkste Antwort deines Gegners: e5. | Danach ist die Stellung
  ausgeglichen. | Dein nächster Zug: d5 greift den Läufer auf c4 an.“
- Tests (`tests/be.test.mjs`, BE.32 und BE.26 neu gefasst): Pflichtfall wörtlich; sicherer Zug ohne Schlag (Sf3); Fehlerzug
  Dd4; Auswahl der Schläge (verlockendes stilles Schach hinter drei Schlägen bleibt); ein Test prüft in allen Läufen (auch
  hinter „Mehr“), dass jeder Satz, der mit einem Zug beginnt, den nur der Gegner ziehen kann, den
  Gegner nennt; Stimme (Vorsatz, Zug, Rest als getrennte Clips). Die Tests vor BE.32 prüfen Inhalt und Reihenfolge der
  Schritte ohne den Vorsatz (`ohneWer`). Gate: 707 Tests grün, `check.mjs` in Ordnung.
- Nicht geändert: Ergebnissätze nennen weiter die Farbe („Schwarz gewinnt die Dame.“); sie enthalten keinen Zug.

## BE.33 – Fehlerkarte „sicher oder Fehler“ (b4e6749, c51c4e8)

- (a) **Keine verpasste Chance als Fehler.** `Wl.verliert(cp, after, pv)`: Wert danach höchstens −1,5 oder der Gegner gewinnt
  entlang der Zeile Material bzw. setzt matt. Statistik (`judge`) wählt Fehler nur noch mit `Wl.verliert`; eigene Fehler nur
  einsteller/drohung/aufgemacht/matt oder `Wl.verliert`; `kontrast.json` ohne die Fehlerpaare in `chance` (`tools/kontrast.mjs`).
  `urteilErklaer` kennt keine verpasste Chance mehr, also auch keinen Satz „verliert nichts sofort“.
- (b) **Verlust und bester Weg zuerst.** Gewinnt der Gegner auf der Zeile des Zugs Material oder setzt matt: das Ergebnis
  („Schwarz gewinnt die Dame.“), „Der beste Weg:“ mit Grund, dann die Folge Zug um Zug – alles ohne „Mehr“. Kostet der Zug
  nur Stellung (c51c4e8): keine Folge stiller Züge, sondern die Lage danach (nur „schlechter“/„verloren“, sonst kein Satz,
  der dem Urteil widerspräche), die stärkste Antwort aus derselben Zeile (keine zweite Rechnung), der beste Weg mit Grund und
  Pfeil auf der Stellung vor dem Zug. Ohne Rechnung (Engine aus) bleibt die Widerlegung als Folge.
- (c) **Kein „ist ein stiller Zug“.** `Wl.stillSatz(fen, san, weiter)` nennt, was der Zug rettet, verhindert, deckt,
  vorbereitet oder beabsichtigt, sonst `null`; `Wl.zeigSatz(schritt)` nimmt das in Folge, Zeile und Karte. Gemeinsame
  Funktion für VT.8 (b) (wiring).
- Tests: alle 599 Fehlerpaare aus `kontrast.json` (Beleg Tiefe 20) und eine feste Stichprobe aus `human.json`
  (`tests/karte-stichprobe.json`, Tiefe 18, `tools/karte-stichprobe.mjs`) ohne Engine im Gate: kein Urteil-Widerspruch;
  eigene Fehler; stiller Zug; Fehlerkarte mit Stellungsverlust (Lage, Antwort aus der Zeile, Pfeil, eine Rechnung, keine
  Folge). Gate: 797 Tests grün, `check.mjs` in Ordnung.

## BE.34 – Fertige Folgen aus dem Vorrat in „Zeig mir“ (068cf9f, 40be2cd, bereit d8827e1)

- **App:** Auf der Seite einer Eröffnung (London, Caro-Kann, Slawisch, Italienisch) stehen die 25 Folgen aus
  `vorrat/<system>-folgen.json` hinter den handgeschriebenen, je Art unter „Zeig mir: Fallen“, „Zeig mir: Vorteil verwerten“,
  „Zeig mir: Häufige Fehler“ (Zuordnung und Gruppierung in `vorrat.js`: `FOLGEN_VON`, `FOLGEN_ART`, `folgenNachArt`).
  Geladen erst beim Öffnen der Eröffnung (`vrHol` in `app.js`), danach zeichnet die Seite neu, wenn sie noch offen ist;
  offline über die vorhandene sw.js-Regel für `vorrat/*.json` (sc-vorrat), nichts in der Dateiliste.
- Abspielen über `Fo.zeige`; „Nächste Folge“ aus derselben Liste. „Selbst üben“ nur, wenn `falleAusFolge` eine Abzweigung
  (`ab`) findet (12 von 25; ohne fehlt der Knopf, kein Rückfall auf den Koffer). „Möchtest du mehr wissen?“ über `vtKnopf`,
  also nur mit Eintrag in `vertiefung.json` (heute keiner für `vr-…`).
- **Erzeuger** (`tools/vorrat.mjs`, Dateien neu erzeugt, Baumpakete unberührt): Titel nach Motiv, Feld und Gewinn
  („Englund-Gambit: Das Schach auf f2 kostet die Dame und einen Bauern“, „Caro-Kann: Mit dem Schlag auf h1 einen Turm
  gewinnen“), gleiche Titel mit „(2)“; statt „Schau dir diese Stellung genau an.“ „Du bist am Zug.“ bzw. „Dein Gegner ist am
  Zug.“; nach jeder Strafe und beim richtigen Zug die Lage danach aus dem Baumwert (`KARTE['danach …']`); weitere Fehler mit
  „Auch dieser Zug ist …“, gleiches Ergebnis als „Das Ergebnis ist dasselbe.“, Fehler mit lauter schon gesagten Sätzen
  entfallen; Kandidaten, deren Strafe mit einem stillen Zug ohne Baustein beginnt (Rochade), entfallen (Merksatz und Pfeil
  stimmten sonst nicht); „Richtig ist dieser Zug aus deinem Repertoire.“; neues Feld `art`. Wächter `pruefeFolgen` prüft das mit.
- Tests: `tests/be-vorrat-folgen.test.mjs` (Liste je Eröffnung, jede Folge läuft durch, Titel und Sätze, Selbst üben, Laden
  bei Bedarf). Gate nach Merge von main grün: 1066 Tests, check.mjs in Ordnung.
- Ton: `tools/stimme.mjs` sammelt die Folgen schon je id (6a4aa02); die neuen Sätze brauchen einen Tonlauf für die `vr-…`-Pakete.

## BE.35 – Vorführung im Takt der Stimme (2560d69, 07d9600, bereit f229509)

- `voice.js`: `segments(text, has, at)` füllt optional `at` mit der Zeichenposition jedes Clips im Text (Rückgabe, `speak`, `norm`
  unverändert; zusammengefasste Sätze ein Clip, eine Position; Zug am Satzanfang, Rest danach eigene Position). `pump` meldet vor
  jedem Clip `opt.onseg?.(text, pos)` und danach bzw. beim Überspringen (fehlender Clip, Paket fehlt) `pos = text.length`.
- `app.js` `vorfuehren`: Spricht die Stimme den gezeigten Text (`d.v === d.t`, `L.ton`), wechselt der Satz auf dem Brett erst, wenn sie
  beim nächsten Satz ist, und springt vor, wenn sie voraus ist (nur vorwärts). Züge innerhalb eines Satzes behalten ihre Zeit (ein
  Signal unterbricht ihren Takt nicht). Ohne Signal (Ton aus, Gerät ohne Clips, Text zu Ende, `hush`, Text ≠ gesprochener Text)
  bleibt die geschätzte Dauer; verstummt die Stimme, ohne den Text zu beenden, fällt die Vorführung auf die Schätzung zurück.
  Die Meldungen liegen je Text mit laufender Nummer (`zgSt`, höchstens 30); eine Vorführung zählt nur Meldungen nach ihrem `vorZeig`
  (also nach dem `talk` dazu) – sonst hing eine Blase an der Stimme der nächsten bzw. sprang nach erneutem Abspielen auf eine alte
  Position (beides mit Test nachgestellt, dann behoben). Das Ende wartet nur noch, bis dieser Text gesprochen ist.
- Reihenfolge: BE.35 war fertig, bevor BE.36 („vor BE.35“) auf main kam; BE.36 folgt als nächster Punkt.
- Vertrag wie im `wiring` der Spur zg verlangt (Zeichenposition in t). `V.opt.onseg` ist ein einziger Platz: wer ihn sonst braucht, reicht weiter.
- Verdrahtung `V.opt.onseg=…` steht vor `const vo=` (außerhalb der Ausschnitte, die Tests der Spuren zg und te aus app.js ziehen).
- Tests (`tests/be.test.mjs`, BE.35): Positionen; Attrappe für Audio, fetch und Blob-URLs, Clipdauer = Bytes/Tempo: Meldungen und
  Zeiten bei Tempo 1, 1,5 und 2; Brett folgt der Stimme (Abstand ≤ 30 ms, Schätzung bewusst falsch gesetzt); Stimme voraus; ohne
  Signal Schätzung geteilt durch Tempo; fehlender Clip; zwei Blasen nacheinander; erneutes Abspielen nach `hush`.

## BE.36 Erzeugte Folgen erklären (a1a1737)

Erzeuger `tools/vorrat.mjs folgen alle` neu, Wächter (`pruefeFolgen`) zieht mit, 0 Befunde. Alle 25 Folgen vorher und nachher gelesen.
(a) Strafe Zug für Zug mit Grund aus widerlegung.js (Bausteine ohne Fesselung von Bauern und ohne doppelten Abzugsangriff, sonst
stillSatz), im Stil der Karte „Dein Zug: …“ / „Dein Gegner: …“; Züge ohne Grund gehen im nächsten Schritt mit; ein schon gesagter Grund
zählt nicht noch einmal. Der Fehler sagt, was er übersieht (fehlerGrund: Matt, stellt hin, nimmt Deckung, öffnet Linie, lässt stehen,
sonst „Der Zug übersieht …“). Der richtige Zug bekommt seinen Grund. (b) „Du gewinnst …“ / „Dein Gegner gewinnt …“ auch im Kurztext;
der Wächter lehnt Weiß/Schwarz in Sätzen ab. (c) neuer Teil „Die Lage“: Name (nicht bei Namen von Personen wie Caro-Kann), letzter Zug
mit Grund, Drohung nach Nullzug, wer am Zug ist. (d) Merksatz aus dem Motiv des ersten Strafzugs (Gabel, Fesselung, Abzug, Matt) oder der
Fehlerart, sonst keiner (4 von 25 ohne). (e) „!“ am ersten Strafzug: „Selbst üben“ jetzt bei 24 von 25 (vorher 9); ohne bleibt
vr-london-1 (der richtige Zug Lf4 steht nicht im Repertoire, die Runde misst am Baum). „Möchtest du mehr wissen?“ sucht bei
Vorrat-Folgen den Eintrag der Stellung (vertiefung.json hat bisher nur Englund, London c5, London Plan, Caro Vorstoß). (f) gleiche Titel
mit dem Fehlerzug in Worten („Nach dem Bauernzug nach a6 …“), sonst mit der Variante; nie „(2)“. (g) Übersicht Eröffnungen: „Mit dem
Coach spielen“ vor „Linien festigen“. Tests: tests/be-folgen-erklaeren.test.mjs (neu), be-vorrat-folgen, vorrat-folgen. Gate grün
(1093 Tests, check.mjs in Ordnung).

Beispiel 1, vr-london-6 „Englund-Gambit: Mit dem Schlag auf b4 einen Läufer gewinnen“ (das Beispiel aus dem Punkt).
Vorher: „Dein Gegner ist am Zug.“ – Da5?? „Das ist ein grober Fehler. Etwa jeder neunte Spieler …“ – Sxb4 Sxb4 Txb4 Dxa2 e3 „Weiß gewinnt
einen Läufer für einen Bauern. Danach stehst du deutlich besser.“ – „Nach einem Fehler des Gegners such zuerst nach Schlagzügen.“
Nachher: „Das ist das Englund-Gambit.“ – Sd5 „Dein Zug: Sd5 greift den Läufer auf b4 an.“ – „Du drohst Lxb4.“ – „Dein Gegner ist am
Zug.“ – Da5?? „Das ist ein grober Fehler. Der Läufer auf b4 bleibt angegriffen. Etwa jeder neunte …“ – Sxb4! „Dein Zug: Sxb4 schlägt den
Läufer auf b4 und greift den Springer auf c6 an.“ – Sxb4 „Dein Gegner: Sxb4 schlägt den Springer auf b4.“ – Txb4 „Dein Zug: Txb4 schlägt
den Springer auf b4.“ – Dxa2 „Dein Gegner: Dxa2 schlägt den Bauern auf a2.“ – e3 „Du gewinnst einen Läufer für einen Bauern. Danach stehst
du deutlich besser.“ – Merksatz „Rechne einen Schlagabtausch bis zum Ende.“

Beispiel 2, vr-london-2 „Englund-Gambit: Der Schlag auf f4 kostet einen Läufer“.
Vorher: „Du bist am Zug.“ – Sc3?? „Das ist ein grober Fehler. Etwa jeder sechste …“ – Dxf4 „Schwarz gewinnt einen Läufer. …“ (dazu c3??,
Dd2??) – Ld2 „Richtig ist dieser Zug aus deinem Repertoire. …“ – „Prüf vor jedem Zug, was der Gegner danach schlagen kann.“
Nachher: „Das ist das Englund-Gambit.“ – Db4+ „Dein Gegner: Db4+ gibt Schach und greift den Läufer auf f4 an.“ – „Du bist am Zug.“ –
Sc3?? „Das ist ein grober Fehler. Der Läufer auf f4 bleibt ungedeckt stehen. Etwa jeder sechste …“ – Dxf4! „Dein Gegner: Dxf4 schlägt den
Läufer auf f4. Dein Gegner gewinnt einen Läufer. Danach ist die Stellung ausgeglichen.“ – (c3??, Dd2?? mit „Der Zug übersieht Dxb2.“ und
Dxb2 / c3 / Dxa1 Zug für Zug) – Ld2 „Dein Zug: Ld2 greift die Dame auf b4 an. Richtig ist dieser Zug aus deinem Repertoire. …“ – Merksatz
„Gibt dein Gegner Schach und greift zugleich etwas an, such die Antwort, die beides löst.“

Grenzen: Gründe sagen nur, was auf dem Brett stimmt; manche Sätze sind lang (zwei Bausteine, z. B. „fesselt … und greift … an“), manche
Züge des Verteidigers haben keinen eigenen Satz. „Erzwungen“ nennt die Folge nicht (der Baum kennt nicht jeden Zug einer Stellung).

## Nächster Schritt

BE.36 fertig, bereit a1a1737 (auf main ebe56e6, Gate grün: 1093 Tests, check.mjs in Ordnung). Alle Punkte im Abschnitt BE sind
abgehakt; der Runner endet (done). Neue Punkte vom Integrator: Beiblatt auf done:false setzen lassen.
