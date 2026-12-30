# Spur KE – ke-philidor8: Philidor-Kurs und Kurzfassung n-halten

## Gate-Fix (30.12., aed088d0)

Das volle Gate auf 92dd50a0 war rot (5 Tests). Kein Fehler im Kursinhalt, sondern zwei Tests
anderer Spuren, die Paket B nicht kannten:

- `tests/kurse-serie-a.test.mjs` (ka) nahm n-damenmatt, n-sechste, n-halten noch in seine LISTE auf.
  Er liest nur `tb/serie/`, nicht `tb/zusatz/`, kennt keine Remisfrage („Am Rand“ verlangt ke-gegenB1)
  und las beim Patt-Fehlzug Dame f7 (Text statt Liste) `w[m][1]` als Buchstaben. Die drei Kennungen
  sind aus der LISTE genommen (sie gingen mit ke-baeume1 an ke); `tests/kurse-serie-b.test.mjs` prüft
  sie vollständig und prüft die Einmaligkeit der Fragen jetzt auch über die Serie-A-Kurse.
- `tests/kurs-stufen.test.mjs` (sf), SF.2: verglich die Schlüssel der Probe mit dem ganzen Repo;
  jede Kursdatei mit fen bringt eigene Schlüssel mit (Paket B: 4), Rand war 3. Jetzt Vergleich mit
  dem Plan allein (2283 gegen 2297).
- Lehre: vor „bereit“ immer das ganze Spur-Gate (`node --test tests/*.test.mjs`), nicht nur die
  eigenen Testdateien.

## Befund

Paket B ist nach den Lesungen von Integrator (ke-lesB1) und sonnet (ke-gegenB1) berichtigt, als
eigener Commit vor n-halten. main ist hereingeholt (der Runner konnte wegen offener Änderungen
nicht rebasen, jetzt auf 8e045d47).

- **n-sechste**
  - Fehlzug König c5: „der Bauer fällt“ ist ersetzt durch „Dein König entfernt sich. Der schwarze
    König stellt sich auf e6 vor den Bauern, und mehr als Remis ist nicht mehr drin.“
  - Fehlzug e7+: „hat keinen guten Zug mehr. Auf e6 deckt er den Bauern, aber Schwarz ist patt.
    Geht er woandershin, schlägt Schwarz den Bauern.“ (Widerlegung König e8, wie KN.6.)
  - Nach König f7: „Schwarz geht nach f7 und will an den Bauern heran“, Frage entsprechend.
  - „Zu früh, und es wird nur remis.“
  - Beide Verweise auf m-zugzwang sind entfernt (oben und in der Frage).
  - Neuer Teil **„Am Rand“** (Abweichung, fen König a6, Bauer a5, König a8): Frage „Wohin tritt
    dein König?“ (König b6, die einzige Seite; König b5 ist der Schritt zurück), dann König b8,
    a6, König a8 („Nur dort hält er remis“: König c8 verliert laut Tablebase), a7 patt, dazu ein
    Schlusssatz. König b5 (auch remis) heißt „Zurück statt zur Seite … und auch so bleibt es
    remis“. „Was du mitnimmst“ hat einen dritten Satz: „Mit dem Randbauern hilft das alles nicht:
    Der schwarze König hält in der Ecke remis.“ Kurzfassung 1–5.
  - Jeder `sonst`-Text nennt jetzt einen Grund.
- **n-damenmatt**: (e) „nach dem ersten Schach immer einen Springersprung entfernt“. (f) „sitzt
  im Kasten von e4 bis h8“, die Felder stehen mit `f` an der ersten Frage. (g) „dem schwarzen
  König bleibt“ (zweimal). (h) Dame d7: „sogar ein paar Züge kürzer; leichter zu merken ist aber
  der Kasten von d3 aus“. (i) „Zurück zur Stellung nach dem ersten Zug“. (j) Jede ok-Antwort hat
  einen eigenen Grund (Dame f3 und Dame g4 gespiegelt, König e2/f2/d2 je eigener Weg), kein
  „Auch gut“ mehr.
  - Zusätzlich verschoben: „Das Matt“ steht jetzt nach „Die Pattfalle“. So endet der Kurs mit dem
    Matt statt mit der Abweichung, und „Matt setzt sie erst mit deinem König“ führt direkt zum
    Matt. Der Teil beginnt mit „Die Dame hat den König an den Rand getrieben: Er steht auf h3,
    dein König auf e4.“ Der Satz trägt auch in der Kurzfassung, die „Zum Rand“ auslässt.
- **Tablebase-Belege außerhalb der KN.6-Folge** (der Rand-Teil) liegen in
  `~/.local/share/schachcoach/kurse/tb/zusatz/n-sechste.json`, im selben Format wie
  `serie/<id>.json`. Die Ablage von kn bleibt unberührt. Die Werte im Kurs stammen nur daraus.
  Erzeugt werden sie mit `flock …/tb/netz.lock node tests/kurse-serie-b-zusatz.mjs <id>` (nicht im
  Gate). Fehlen sie, überspringt der Test die Tablebase-Prüfungen, statt rot zu werden.
  Ein Abruf für n-damenmatt (13 Abfragen) lief versehentlich ohne flock auf netz.lock, wurde aber
  nicht gebraucht und ist gelöscht.

## Prüfung

- `tests/kurse-serie-b.test.mjs`: 10/10 grün. Neu:
  - **„Bauer fällt“ gegen die Stellung** (für alle künftigen Kurse in IDS): Nach der beschriebenen
    Folge ist der Bauer weg, oder jeder Zug seines Besitzers endet die Partie bzw. lässt ihn
    schlagen. Gegenprobe: Die alte Fassung (Kc5 Ke6, Kd4 deckt) fällt durch.
  - **Textbausteine**: kein Text doppelt, kein „Auch gut“, ok und sonst mit mindestens acht
    Wörtern, das Wort Tablebase nur in quellen, keine Felder mit Strich (e3–e4).
  - „Bauer fällt“ prüft den Bauern seines Besitzers (die Farbe mit Bauern, sonst die Seite des
    Kurses). So passt der Test auch für n-halten, wo der Bauer dem Gegner gehört.
  - **Muster** nur aus der Liste und nur auf Musterkurse, die im Repository liegen.
  - **Fragen in Remisstellungen**: Die Antwort verdirbt nichts, und der Text sagt, dass es remis
    bleibt.
  - Die Zusatz-Ablage wird eingelesen. „Ende matt“ prüft jetzt den letzten Zug aller Teile.
- `node tools/kurs-pruef.mjs`: n-sechste gut (20 Schritte, 4 Fragen), n-damenmatt gut (21, 4).
- Durchsicht `tests/kurse-sicht.mjs` auf Port 8995, KURSE=n-sechste,n-damenmatt, hell, 390×800, 412×790
  und 1280×800: 60 Prüfungen ok, alles sichtbar. Merkspruch steht auf der Schlusskarte.
- `node tools/check.mjs`: in Ordnung. Die ganze Suite lief nicht, nach ke-liefern fährt sie der Runner.
- Kurs-Tests (`tests/kurse*.test.mjs`, `tests/kurs-*.test.mjs`, stimme-kurse, stimme-kurston):
  stimme-export: 287/287 grün. Kein weiterer Test liest kurse/.

## n-halten (30.12. 05:55, d73c4960 + 030b6311)

- `kurse/n-halten.json` (+ `.wert.json`, 24 Werte): Hauptfilm genau die KN.6-Folge (Ke7 Kd4 Kd6 e5+ Kc6 e6 Kd6
  e7 Kd7 e8=Q+ Kxe8, endet König gegen König). Drei Fragen an den KN.6-Fehlerstellen (Kd7, Kf6, Kc7 als
  verlockende Fehlzüge mit Widerlegung). Abweichung „Gerade zurück“ (fen 8/4k3/4P3/3K4/8/8/8/8 b): nur Ke8 hält,
  dann Kd6 Kd8, e7+ Ke8, Ke6 patt. Belege aus der Tablebase in `tb/zusatz/n-halten.json` (6 Abfragen, flock).
  Kc6 der KN.6-Folge widerspricht dem Merkspruch nicht: Der Text sagt, dass es hier hält, weil der weiße König
  auf d4 bleibt, und dass gerade zurück nach d7 genauso hält.
- Keine Szene (ke-szene1): Philidors Verteidigung über die dritte Reihe gehört zum Turmendspiel, nicht zu König
  und Bauer gegen König. Für diese Stellung gibt es keinen anderen belegten Fall, also keine Szene.
- `tests/kurse-serie-b.test.mjs`: IDS um n-halten erweitert. Neuer Zweig für Kurse mit ziel remis: Jeder w-Zug
  verliert, jeder haltende Zug steht als Antwort oder in ok, der Hauptfilm endet remis (Patt oder zu wenig
  Material), kein Matt und kein „Bis zum Matt“.
- Prüfung: kurs-pruef gut (19 Schritte, 4 Fragen), Spur-Test 10/10 grün. Durchsicht auf 8995 bei 390×800,
  412×790 und 1280×800 hell: alles sichtbar, Merkspruch auf der Schlusskarte. Gate ganz: 1835/1835, check in Ordnung.

## n-turm-grundreihenmatt (30.12., Konto x2)

- Neue Kursdatei und sechs Tablebase-Werte aus der vorhandenen Ablage `tb/serie/n-turm-grundreihenmatt.json`;
  keine Netzabfrage. Hauptfolge genau KN.6: Ra8+ Rb8 Rxb8#. Zwei Fragen, der KN.6-Fehlzug Ra7 mit h6 als
  Widerlegung, beste Gegenwehr in der Übung. Alle übrigen Züge verlieren laut Zugliste; beide sonst-Texte sagen das.
- Sieben Schritte, drei Teile, kurze Fassung vollständig. Kein künstlicher Matt-Anhang: Die Hauptfolge endet schon
  matt, und KN.6 hat kein bisMatt. Der letzte Teil „Was du mitnimmst“ schließt mit erklärendem Text.
- Kein muster-Verweis: m-grundreihe liegt noch nicht als Kurs vor. Keine historische Szene: Für genau diese
  Stellung liegt in den zugelassenen lokalen Belegen keine Partie oder Studie mit Spielern, Ort und Jahr vor.
  Deshalb keine ungesicherte Zuschreibung und kein zusätzlicher Netzabruf.
- Tests Paket B kennen nun auch kurze Mattfolgen: Untergrenzen für Werte und Halbzüge richten sich bei kurzen
  Folgen nach dem Plan. Vollständigkeit jeder verwendeten Stellung bleibt geprüft. Vergleich mit endspiele.js
  nur bei vorhanden, sonst Titel gegen den Plan. Die zehn Paket-B-Tests sind ohne Auslassungen grün.
- Sandbox: tools/kurs-tb.mjs fällt mangels Schreibrecht auf /tmp/schachcoach-kurse/tb zurück. Die benötigten vier
  serie-Dateien und vorhandenen zusatz-Belege wurden nur dorthin kopiert, damit alle Tablebase-Tests laufen.
- Kursprüfung: gut (7 Schritte, 2 Fragen); einziger Hinweis ist der fehlende Merkspruch. check: alles in Ordnung
  (3 bestehende Hinweise), 144 Lektionen. git diff --check ohne Befund.
- Browserdurchsicht auf 8995 blockiert: zweimal PermissionError beim Anlegen des lokalen Server-Sockets.
  Kein Browser gestartet, kein alternativer Port verwendet. Durchsicht muss außerhalb der Sandbox erfolgen.
- Volles Spur-Gate ausgeführt, beide vorgeschriebenen Befehle im Worktree:
  `node --test tests/*.test.mjs` beendet mit Exit 1: 173/185 Testdateien grün, 12 rot (der Runner berichtet
  hier Testdateien statt einzelner Untertests). Paket B ist grün; zusätzlich direkt 10/10 ohne Auslassungen.
  Fremde rote Dateien: be-messung, kurs-film-bild, kurs-film-kern, kurs-film, kurs-seite-browser, kurse-london,
  kurse-nachtrag, kurse-pilot-muster, kurse-serie-m, profil, syntax, varianten.
  Ursache direkt nachgewiesen für be-messung: uv-Cache schreibgeschützt; für die vier inhaltlichen Kursdateien
  kurse-london/nachtrag/pilot-muster/serie-m ausschließlich spawnSync /usr/bin/node EPERM. Keine Änderung an
  diesen Dateien oder ihren Kursen. Die übrigen Fremdtests nicht weiter untersucht. Logs unter /tmp/ke-gate-tests.log,
  /tmp/ke-gate-check.log, /tmp/ke-direkt.log und /tmp/ke-kurse-*.log. Bereit nach Sandbox-Ausnahme; der Runner
  fährt das volle Gate außerhalb dieser Sperren. `node tools/check.mjs` Exit 0.

## n-fern (30.12., Konto x2)

- `kurse/n-fern.json` (+ `.wert.json`, 37 Werte): Hauptfolge genau KN.6 (a6 Ke6 a7 Kd5 a8=Q+),
  danach `bisMatt` unverändert in einem letzten Vertiefungsteil mit zwei Zugfolgen und Schlusssatz.
  Zwei Fragen, eigene Gründe für alle Alternativen; kein fehlender Musterkurs verlinkt.
- Abweichung „Wann der Köder nicht reicht“ spielt den KN.6-Vorlauf bis zum Fehlzug Kh5 nach. Die Frage
  bietet die sofortige Umwandlung; Kh5 Kxa7 verdirbt zu remis. Kg5 und f4 bleiben ausdrücklich als Gewinnzüge
  erlaubt. Der Kurs erklärt den Köderplan mit seiner Bedingung: Der eigene König muss den anderen Flügel
  rechtzeitig erreichen. Gegen die zäheste Verteidigung wird der Randbauer dagegen selbst zur Dame.
- Herkunft T und alle Werte nur aus `tb/serie/n-fern.json`, keine Netzabfrage. Keine historische Szene,
  weil für genau diese Stellung kein geprüfter Beleg vorliegt. Übungsbaum vollständig aus derselben Ablage.
- `node tools/kurs-pruef.mjs n-fern`: gut, 17 Schritte, 2 Fragen, nur Hinweis auf fehlenden Merkspruch.
  `node tests/kurse-serie-b.test.mjs`: 10/10 grün, keine Skips (mit lokalen Belegen im Sandbox-Fallback).
  `node --test tests/kurse-serie-b.test.mjs`: grün (Testdatei). `git diff --check`: grün.
- Browser auf Port 8995 zweimal versucht: Schon der lokale HTTP-Server darf keinen Socket anlegen
  (`PermissionError: [Errno 1] Operation not permitted`). Keine Browserdurchsicht möglich.
- Spur-Gate: `node --test tests/*.test.mjs` → `/tmp/ke-fern-gate.log`: 173/186 Testdateien grün,
  Paket B darin grün. 13 rote Dateien außerhalb der Scheibe: be-messung, kurs-film-bild, kurs-film-kern,
  kurs-film, kurs-seite-browser, kurse-london, kurse-nachtrag, kurse-pilot-muster, kurse-serie-e-italienisch,
  kurse-serie-m, profil, syntax, varianten. Diese Testdateien sind gegenüber main unverändert
  (`git diff --quiet main -- <Dateien>` grün). Sandboxfehler exemplarisch bestätigt: syntax meldet
  `spawnSync /usr/bin/node EPERM` (`/tmp/ke-fern-sandbox.log`); keine fremden Dateien geändert.
  Bereit nach Spurregel für Sandboxfehler/Befunde außerhalb der Grenzen; Runner fährt das volle Gate.
  `node tools/check.mjs` → `/tmp/ke-fern-check.log`: alles in Ordnung, 144 Lektionen, drei bekannte Hinweise.
- Integrator: Merkspruch nach dem Sachkern unten schreiben, `kurse/index.json` als Entwurf ergänzen.
  KE.6 bleibt offen; diese Runde liefert genau n-fern. Keine Shared Files geändert.

## KE.6 – n-reserve-tempo (30.12., Konto x2)

- Genau eine Scheibe: `kurse/n-reserve-tempo.json` und `.wert.json`, Paket-B-Test erweitert.
  16 Schritte, zwei Kartenfragen, 17 Halbzüge bis zur Umwandlung, danach die 16 Halbzüge
  von KN.6 bis Matt als Vertiefung. Kurzfassung Teile 1–4, Schluss jeweils mit Lehrsatz.
- Sachkern am Brett: Nur h3 gewinnt; h4 verliert nach h5. Die vollständige KN.6-Widerlegung
  h5 Kb5 Kxd4 Ka4 zeigt den Bauernverlust. Nach richtigem h3 h5 gewinnt nur h4: Schwarz
  muss mit dem König weichen und gibt d5 auf. Beide Fragen und alle sonstigen Antworten
  sind gegen die vollständigen Zuglisten geprüft.
- 34 Stellungswerte und Herkunft T ausschließlich aus `tb/serie/n-reserve-tempo.json` von KN.6;
  Übungsbaum mit allen 249 Verteidigungsstellungen übernommen. Keine Netzabfrage, keine
  historische Szene ohne Beleg, kein Verweis auf den fehlenden Musterkurs m-zugzwang.
- Test prüft Widerlegungen jetzt als vollständigen angegebenen Anfang der KN.6-Folge statt
  nur gegen deren ersten Zug. So ist sowohl die knappe Antwort als auch die ganze Folge prüfbar.
- `node tools/kurs-pruef.mjs n-reserve-tempo`: gut, 16 Schritte, zwei Fragen, nur der erwartete
  Hinweis auf den fehlenden Merkspruch. Keine Hinweise der Lesung.
- `node tests/kurse-serie-b.test.mjs`: 10/10 grün, keine Skips. Lokale serie-/zusatz-Belege der
  Paket-B-Kurse nach `/tmp/schachcoach-kurse/tb` kopiert, weil die Sandbox den normalen
  TB_ABLAGE-Schreibtest verweigert. `node --test tests/kurse-serie-b.test.mjs` ebenfalls grün.
- Browser auf Port 8995 zweimal versucht: Bereits der lokale HTTP-Server scheitert an
  `PermissionError: [Errno 1] Operation not permitted`. Logs `/tmp/ke-reserve-server.log`
  und `/tmp/ke-reserve-server-retry.log`. Keine Browserdurchsicht möglich.
- `node tools/check.mjs`: alles in Ordnung, 144 Lektionen, drei bekannte Hinweise;
  Log `/tmp/ke-reserve-gate-check.log`. `git diff --check` grün.
- Spur-Gate `node --test tests/*.test.mjs`: 173/186 Testdateien grün, Paket B grün, keine
  Skips. 13 rote Fremddateien entsprechen der vorigen Runde: be-messung, kurs-film-bild,
  kurs-film-kern, kurs-film, kurs-seite-browser, kurse-london, kurse-nachtrag, kurse-pilot-muster,
  kurse-serie-e-italienisch, kurse-serie-m, profil, syntax, varianten. Diese Dateien sind
  gegenüber main unverändert. Log `/tmp/ke-reserve-gate-tests.log`. Sandboxfehler exemplarisch
  mit `node tests/syntax.test.mjs` bestätigt: `spawnSync /usr/bin/node EPERM`, Log
  `/tmp/ke-reserve-sandbox.log`. Fremde Dateien nicht geändert. Bereit nach Spurregel für
  Sandboxfehler und fremde Befunde; der Runner fährt das volle Gate vor dem Merge.
- Integrator: Merkspruch nach dem Sachkern unter Sprüche schreiben und `kurse/index.json`
  als Entwurf ergänzen. KE.6 bleibt offen; keine Shared Files geändert.

## Sprüche

- n-ungleiche-laeufer, Sachkern für den Integrator: Der König hält den b-Bauern, der Läufer den d-Bauern. Auf d1 blockiert der Läufer, von c2 aus bewacht er das Umwandlungsfeld. Der gegnerische Läufer kann diese weißen Felder nicht angreifen; auf den gegnerischen König muss Weiß weiter achten. Bitte genau einen kurzen Spruch schreiben.

- n-turm-bauer, Sachkern für den Integrator: Der Turm sperrt die fünfte Reihe bis zum b-Bauern. Der schwarze König muss außen herum, während der eigene König herankommt. Erst ohne Königsdeckung wird der Bauer sicher geschlagen. Bitte genau einen kurzen Spruch schreiben.

- n-gedeckter-freibauer, Sachkern für den Integrator: Der Bauer e4 deckt den Freibauern d5. Dieser Schutz gibt dem König Zeit, zuerst den entfernten h-Bauern aufzuhalten. Danach übernimmt der König die Deckung vor dem Freibauern und begleitet ihn zur Umwandlung. Bitte genau einen kurzen Spruch schreiben.

- n-turm-spiess, Sachkern für den Integrator: Steht der König vor seinem ungedeckten Turm auf derselben Linie, vertreibt ein Turmschach den König und legt das zweite Ziel frei. Ein Schach auf einer anderen Linie genügt nicht. Bitte genau einen kurzen Spruch schreiben.

- n-turm-hinter-freibauer, Sachkern für den Integrator: Der Turm deckt den Freibauern von hinten; vor dem Schritt auf die siebte Reihe muss hier der eigene König heran. Deckt er den Bauern, kann der Turm die Linie wechseln. Bitte genau einen kurzen Spruch schreiben.

- n-philidor, Sachkern für den Integrator: Erst sperrt der Turm die sechste Reihe; nach dem
  Bauernvorstoß halten Schachs von hinten das Remis. Bitte genau einen Spruch schreiben.

- n-koenigsdurchbruch, Sachkern für den Integrator: Wenn nur die Könige ziehen, entscheidet die
  Opposition; weicht der andere König zur einen Seite aus, dringt deiner auf der anderen ein. Ein
  festgelegter Bauer bleibt als Köder stehen, während der König den anderen Flügel holt.

- n-bauernrennen, Sachkern für den Integrator: Bei gleich vielen Schritten gewinnt, wer am Zug ist;
  entschieden ist das Rennen, wenn die neue Dame Schach gibt oder das Umwandlungsfeld des Gegners bewacht.
  Vorschlag: „Zähl die Schritte, schau aufs Feld: Wer zuerst ankommt, hält den andern fest.“

- n-reserve-tempo, Sachkern für den Integrator: Den möglichen Doppelschritt in zwei Einzelzüge
  teilen; der aufgesparte Bauernzug zwingt den gegnerischen König, die Deckung aufzugeben.

- n-fern, Sachkern für den Integrator: Der entfernte Freibauer lenkt den König ab; als Köder gewinnt er
  nur, wenn der eigene König den anderen Flügel rechtzeitig erreicht. Sonst selbst umwandeln.

- n-turm-grundreihenmatt, Sachkern für den Integrator: Eigene Bauern nehmen dem König die Fluchtfelder;
  der Turm nutzt die offene Grundreihe sofort und schlägt einen ungedeckten Sperrturm mit Matt.
  Der Kurs verwendet bereits die Kennung, erfindet aber keinen zweiten Spruchautor.

## Entwurf n-fern (ke-fern1, 30.12. 07:10; umgesetzt in Runde 29, siehe dort)

Aufbau nach ke-fern1/ke-fern3. Startstellung `8/8/3k2p1/8/P3K1P1/8/8/8 w`
(Weiß: König e4, Bauern a4 und g4; Schwarz: König d6, Bauer g6). Alle Züge,
Urteile und Zählungen in eckigen Klammern erst aus den Belegen von kn
(kn-fern1, kurse/plan/endspiele.json + Ablage `tb/serie/n-fern.json`) eintragen;
nichts davon ist bisher geprüft. Regeln: keine Plattform-Wörter, kein Strich
zwischen Feldern, keine englische Notation in Sätzen, kein nackter Zug am Ende,
jedes ok/sonst mit Warum und einmalig, das Wort Tablebase nur in `quellen`.
Kein muster-Verweis, keine Szene (kein Beleg).

1. **Zwei Flügel, ein König** (Einführung, 2 Schritte)
   - „Auf beiden Flügeln steht je ein Bauer. Links ist dein a-Bauer frei, rechts
     stehen sich die g-Bauern gegenüber. Der schwarze König steht dazwischen.“
   - Felder a4, g4, g6 zeigen; Pfeil a4 nach a8.
   - **Frage 1** (Warum a5): „Welcher Zug stellt den schwarzen König vor eine
     Entscheidung?“ m: [a5]. t: „Der Bauer rückt nach a5. Jetzt muss sich der
     schwarze König entscheiden: Läuft er zum Bauern, bleibt g6 allein. Bleibt er
     am Königsflügel, wird der Bauer zur Dame.“ ok: [Kf4, g5 – nur wenn als
     Gewinn belegt; je eigener Grund]. sonst: Grund aus dem Fehlzug der Belege.
2. **Der Köder läuft** (Hauptfolge, aufgeteilt)
   - [a5 Kc5] „Schwarz geht nach c5 zum Bauern. Er muss, sonst läuft der Bauer
     durch.“ + ein Satz: „Läuft Schwarz nicht zum Bauern, wandelst du um.“
   - [Ke5] „Dein König geht nach e5, nicht hinterher zum a-Bauern, sondern zum
     anderen Flügel.“
   - **Frage 2**: „Schwarz holt deinen a-Bauern. Wohin geht dein König?“
     m: [Ke5 bzw. den belegten Zug]. t: „Zum Bauern auf g6. Was du links
     verlierst, holst du rechts zurück, und dein König steht dann näher an
     deinem g-Bauern als der schwarze.“
   - [Kb5 Kf6] „Schwarz ist schon fast am Ziel, dein König auch.“
   - [Kxa5 Kxg6] „Der a-Bauer ist weg, der g-Bauer auch. Zähle: Der schwarze
     König auf a5 braucht [n] Züge bis g8, dein Bauer nur [m] bis zur Dame.“
3. **Der g-Bauer wird Dame** (1 bis 2 Schritte, je ein Satz Absicht)
   - [Folge bis Umwandlung] „Dein König geht zur Seite, der Bauer läuft. Der
     schwarze König kommt nicht mehr heran.“
4. **Wann der Köder nicht reicht** (art abweichung, fen
   `8/8/2k5/8/1P1K3p/7P/8/8 w`, remis laut kn)
   - Einleitung: „Gleiche Idee, anderer Flügel: Dein b-Bauer ist der Köder,
     rechts stehen sich die h-Bauern gegenüber.“
   - Zählen auf dem Brett: Pfeile König d4 nach h4 und König c6 über b4 nach h8,
     Satz mit den Zügen beider Könige [aus Folge].
   - [belegte Remisfolge] „Dein König schlägt auf h4, aber übrig bleibt ein
     Randbauer. Der schwarze König erreicht die Ecke h8 rechtzeitig, und aus der
     Ecke kann ihn niemand vertreiben: remis.“
   - Zwilling `8/8/2k5/8/1P1K2p1/6P1/8/8 w` (gewonnen, Matt in 37) als ein
     Schritt oder Satz: „Eine Linie weiter, mit g-Bauern statt h-Bauern, gewinnst
     du.“ [Begründung erst aus der Zwillingsfolge ableiten.]
     [Nur wenn kn den Zwilling mit Folge belegt; sonst nur das Urteil nennen.]
5. **Was du mitnimmst** (2 Sätze, Merkspruch schreibt der Integrator)
   - „Der entfernte Freibauer ist ein Köder: Holt ihn der König, ist er am
     anderen Flügel zu spät.“
   - „Zähle vorher: Bleibt dir nach dem Tausch nur ein Randbauer und kommt der
     König in die Ecke, ist es remis.“
6. **Bis zum Matt** (tiefer, stufe 1800, 2 bis 3 Schritte statt neun Züge in
   einem): Dame kommt, Dame engt ein, König hilft, Matt [Züge aus bisMatt].

`ueben`: fen = Startstellung, Baum aus der Ablage, Ziel [umwandlung oder matt,
wie kn belegt]. `kurz`: „Der a-Bauer lockt den König weg. Dein König holt
inzwischen den anderen Flügel.“ quellen: tb-URL der neuen Startstellung und
der Remisstellung.

## Gate-Rot 678ec5ccde (30.12.)

Ein Test rot: `tests/be.test.mjs` „BE.35: ohne Signal … Tempo teilt sie“, gemessen 936 ms statt
unter 450 ms. Zeitmessung unter Last, kein Bezug zu ke (nur Kursdateien). Lokal 3× einzeln grün,
volles Spur-Gate auf 69c4ab14 grün (2062/0, check ok); main 276123e8 hatte ebenfalls ein grünes
Gate. `ready` neu auf den rebasten feat-Commit 498544a6. Tritt der Test erneut rot auf: BE-Spur
bitten, die Zeitgrenze lastfester zu machen (be.test.mjs gehört nicht ke).

## Nächster Schritt

Neue Lesebefunde in /mnt/c/ai/Schachcoach/handoff/answers/ke.md gehen vor. Am Rundenanfang prüfen, ob kurse/plan/endspiele.json für n-turm-spiess und n-turm-bauer bisMatt hat (dann MUSS 2 Aufbau „Bis zum Matt“). Sonst Rang 31 n-turm-seitenschach (remis), danach 33 n-verbundene-freibauern, 34 n-getrennte-freibauern, 45 n-springer-bauer-gabel: nur mit Folge und passender Ablage serieDatei(planEintrag), eintrag identisch mit Plan. Genau eine Scheibe. Maßstab Remiskurs n-philidor-von-hinten (Builder /tmp/ke-r68/bauen.mjs), Gewinnkurs mit Bis zum Matt n-damentausch-freibauer (/tmp/ke-r67/bauen.mjs). Sichtprüfung 390×800 nur Port 8995; letzte Runde Socket-EPERM zweimal bestätigt. Absicht und Gegnerhoffnung vor dem Schreiben notieren. Keine Live-Aufrufe.

## Runde 67 · n-damentausch-freibauer (Rang 44) (30.12., Konto c1)

- Rundenanfang: main (dd594fa6) per Fast-forward geholt. n-turm-spiess/n-turm-bauer: Plan hat weiter kein bisMatt, MUSS 2 (Aufbau) wartet weiter auf KN/KU.
- Ablage n-damentausch-freibauer.a54a6181.json passt genau zum Planeintrag (folge 7, bisMatt 14, 202 Stellungen, Baum 183 Stellungen, 166 davon mit Dame → Übung ziel matt).
- Absicht des Schülers (Weiß): Am Start steht Weiß im Schach (Dame d8 über e7), beide Damen greifen sich an. Nur der Tausch auf d8 mit Schach gewinnt, jeder andere Zug verliert die Dame auf d1. Die eigentliche Lehre danach: Nur der König nach f7 gewinnt, weil er e7 und e8 bewacht (d7 bewacht der Bauer); dann läuft der Bauer durch.
- Hoffnung des Gegners (Schwarz): Weiß blockt das Schach mit e7 (dann Dame schlägt d1), oder schiebt nach dem Tausch zu früh e7+ (König e8, Deckung von e6 ist Patt), oder lässt den schwarzen König auf e7/e8 vor den Bauern.
- Vorbeugung (Lehre n-turm-abtausch): Hier gewinnt am Start nur der Tausch (Ablage: alle anderen Züge verlieren), es gibt kein übersehenes schnelleres Matt; dtm 21 ist genau folge + bisMatt.
- Fragen (Ablage): Start nur Tausch auf d8 mit Schach (w e7 → Dame schlägt d1, alle Königszüge verlieren ebenso die Dame); nach dem Rückschlag nur König nach f7 (w e7+ → König e8, Deckung von e6 ist Patt, sonst Kxe7; übrige Königszüge remis, Schwarz kommt nach e7/e8). Keine Frage nach c7 oder an der Umwandlung, dort gewinnen sieben Königszüge bzw. auch der Turm.
- Umgesetzt: kurse/n-damentausch-freibauer.json + .wert.json (23 Werte aus der Ablage, Baum 183 Stellungen), fünf Teile, 14 Schritte, zwei Fragen (Muster m-freibauer an Frage 2, Antwort 96 Zeichen), Kurzfassung [1,2,3,4], „Bis zum Matt“ (stufe 2000) mit zwei Zugschritten und Schlusssatz, Übung ziel matt. kurs-pruef gut, nur Merkspruch offen. IDS und zwei Tests in tests/kurse-serie-b.test.mjs (Brett: Schach am Start, Damenverlust auf d1, f7 bewacht e7/e8, Patt nach e7+ Ke8 Ke6, Umwandlung, Übung bis Matt; Ablage: je ein Gewinnzug, dtm Start = Folge + Bis zum Matt, Fehler, Herkunft, Baum).
- Sichtprüfung 390×800 hell/dunkel auf Port 8995 (/tmp/ke-r64/sicht-endspiel.mjs): 22 Bilder, „alles sichtbar“, Musterblase nach Frage 2 sichtbar (/tmp/ke-r67/sicht.log).
- Spur-Gate: node --test tests/*.test.mjs 2205 Tests, 2204 bestanden, 0 Fehler, 1 Skip (/tmp/ke-r67/gate.log); node tools/check.mjs grün (144 Lektionen, drei alte Hinweise). Keine Shared Files, keine Live-Aufrufe.
- Nachbesserung (Folgecommit): Satz nach dem Ausweichen hieß „Schwarz muss nach c7 ausweichen.“, Schwarz darf aber auch nach c8 (Ablage: beide verlieren). Neu: „Schwarz weicht nach c7 aus. Auch über c8 käme sein König nicht mehr vor den Bauern.“ Gate danach erneut: 2205 Tests, 0 Fehler, 1 Skip; check grün (/tmp/ke-r67/gate2.log).
- Befund für die Reihenfolge: Rang 30 n-philidor-von-hinten, 31 n-turm-seitenschach, 33 n-verbundene-freibauern, 34 n-getrennte-freibauern haben inzwischen Folge und passende Ablage, aber noch keinen Kurs (auf keinem Zweig, in TASKS.md keiner anderen Spur zugeordnet). Die Folgen kamen erst am 30.12. zwischen 17:45 und 20:37 von kn (716c975b, 0ed659f9, 7d955895, 3c7f4fc5), deshalb haben frühere Runden sie übersprungen. Sie gehen vor Rang 45.

### Sprüche · Runde 67

n-damentausch-freibauer: Sachkern: Ist das Bauernendspiel nach dem Damentausch gewonnen, tausche (hier zugleich die Abwehr des Schachs); danach geht der König neben den Bauern nach vorn und bewacht dessen Felder, erst dann läuft der Bauer. Vorschlag: Erst tauschen, dann der König vor, dann der Bauer.


## Runde 66 · n-dame-dauerschach (Rang 43) (30.12., Konto c3)

- Rundenanfang: n-turm-abtausch-freibauer ist schon umgebaut (cd20e4ca, kn-Belege b65ac730 auf main), ke-abtausch13 damit erledigt. n-turm-spiess/n-turm-bauer: Plan hat weiter kein bisMatt, MUSS 2 (Aufbau) wartet weiter auf KN/KU.
- Hauptfilm endet remis: Nach 27 Halbzügen steht die Stellung nach Da5+ (König a3) zum dritten Mal auf dem Brett (chess.js isThreefoldRepetition). Paket-B-Remistest erfüllbar, deshalb Rang 43 statt 44.
- Absicht des Schülers (Weiß): Zwei Bauern weniger, der a-Bauer steht vor der Umwandlung. Mit Schach um Schach die Umwandlung verhindern; jedes Schach mit Abstand und nur von Feldern, die weder König noch schwarze Dame schlagen können; die Wiederholung sichert das Remis.
- Hoffnung des Gegners (Schwarz): ein einziger ruhiger Zug (etwa Kf1), dann a1=D; oder ein Schach, das König oder Dame schlagen kann (Db4+ Dxb4), oder ein gieriges Dxa2+ (Kxa2); sonst mit dem König zur eigenen Dame laufen und dort Schutz finden.
- Fragen (Ablage): Start Dauerschach mit De6+ (ok De8+, w Kf1 a1=D); König b6 nur De6+ (alle anderen Schachs sind schlagbar); König b3 neben der Dame nur Dd5+ (w Dxa2+ Kxa2).
- Umgesetzt (fd4d1960, Nachbesserung im Folgecommit): kurse/n-dame-dauerschach.json + .wert.json (27 Werte aus der Ablage n-dame-dauerschach.577794fe.json, Baum 21 Stellungen), fünf Teile, 19 Schritte, drei Fragen, Kurzfassung [1,3,5], Übung ziel remis mit dem Baum der Ablage. Alle haltenden Züge stehen als Antwort oder ok (an der Ablage geprüft), alle w-Züge verlieren. IDS und ein eigener Test in tests/kurse-serie-b.test.mjs (Schachs am Start, schlagbare Schachs an b6, Dd5+ ohne Zwischenstellen, Dxa2+ Kxa2, jeder weiße Zug Schach, Wiederholung erst am letzten Zug).
- Sichtprüfung 390×800 hell/dunkel auf Port 8995 mit /tmp/ke-r64/sicht-endspiel.mjs: erster Lauf verdeckte nach Frage 1 die Musterblase „Das kennst du aus ‚Das Dauerschach‘“ (Antwort 170 Zeichen, wie Runde 63). Antwort auf 113 Zeichen gekürzt, danach 26 Bilder „alles sichtbar“ (/tmp/ke-r66/sicht2.log, Bilder /tmp/kurse-serie-e-sicht/n-dame-dauerschach/).
- kurs-pruef: gut (19 Schritte, 3 Fragen), einziger Hinweis: Merkspruch fehlt.
- Spur-Gate nach der letzten Änderung: `node --test tests/*.test.mjs` 2182 Tests, 2181 grün, 0 Fehler, 1 Skip; `node tools/check.mjs` grün (144 Lektionen, 3 alte Hinweise). Logs /tmp/ke-r66/gate2.log, check2.log. Keine Shared Files, keine Live-Aufrufe.
- Integrator: einen Merkspruch nach Sachkern (unten) in kurse/merksprueche.json, danach Entwurfseintrag in kurse/index.json (je 1 Eintrag). Alle Texte neu für Nachvertonung.

### Sprüche · Runde 66

n-dame-dauerschach: Sachkern: Weit im Nachteil rettet die Dame mit Schach um Schach; jedes Schach mit Abstand und nur von Feldern, die weder König noch gegnerische Dame erreichen, bis sich die Stellung dreimal wiederholt. Vorschlag: Schach um Schach, mit Abstand, bis zum dritten Mal.

## Runde 65 · Lesebefunde n-turm-spiess und n-turm-bauer, Textteil (30.12., Konto c3)

- Befund: Seit Runde 53 waren bei beiden Kursen nur die Aufbau-Punkte (MUSS 2) als blockiert gemeldet; die reinen Text-/Pfeilpunkte waren noch offen. Jetzt umgesetzt, je Kurs ein Commit.
- ke-les-n-turm-spiess (726120d3): MUSS 1 geprüft und übernommen: Der Pfeil in Schritt 2 zeigte h1→h8, also das Lösungsfeld der Frage Th1+. Jetzt h5→h8 (König zum Turm, gleiche Linie). KANN übernommen, eigene Fassung: Nach Kb2 Ke4 Kc2 Kd4 stehen die Könige im Abstand zwei; „Näher dürfen sich die Könige nie kommen, deshalb hilft jetzt dein Turm.“ (danach folgt Te8). Test: kein Pfeil vor der ersten Frage berührt h1 (schlägt auf dem alten Stand fehl).
- ke-les-n-turm-bauer (6a5a1efc): MUSS 1 an der Ablage geprüft: Nach Tf5 Kb6 gewinnen nur Kg7, Kh7, Kg8; Tg5 und Th5 halten die fünfte Reihe und sind remis, ebenso Tf1–Tf4, Td5, Te5, Tf6+, Tf7, Tf8 und Txb5+; Tc5 verliert. sonst neu: „Damit geht der Gewinn verloren. Jetzt braucht dein Turm keinen Zug, dein König muss helfen.“ KANN a übernommen: „Jetzt hast du König und Turm gegen den König allein.“ KANN b nicht übernommen: Nach Kg7 Ka5 gewinnen Tf7 und Tf8 gleich schnell (DTM 36), Kf6 und Tf4 ebenfalls, Tf6 ist remis; einen kurzen, belegbaren Grund, warum der Turm gerade jetzt die fünfte Reihe verlassen darf, gibt die Ablage nicht her, ein erfundener Halbsatz wäre schlechter als keiner. Neuer Test: an der zweiten Frage gewinnen laut Ablage genau m und ok; Tg5/Th5 sperren weiter c5–f5; sonst nennt keine Sperr-Regel.
- Für die Stimme (falls einer der Kurse schon vertont ist, diese Sätze neu aufnehmen): n-turm-spiess Schritt 7 „Dein König kommt von a1 über b2 nach c2. Schwarz stellt sich auf d4 entgegen. Näher dürfen sich die Könige nie kommen, deshalb hilft jetzt dein Turm.“; n-turm-bauer Fragen-sonst (s. o.) und Schritt 16 „… Jetzt hast du König und Turm gegen den König allein.“ Kurzfassungen unverändert (kf nichts zu tun).
- kurs-pruef: n-turm-spiess gut (17 Schritte, 2 Fragen), n-turm-bauer gut (23 Schritte, 2 Fragen).
- Spur-Gate nach Rebase auf main 65db1925: `node --test tests/*.test.mjs` 2181 Tests, 2180 grün, 0 Fehler, 1 fremder Skip; `node tools/check.mjs` grün (144 Lektionen, 3 alte Hinweise). Logs /tmp/ke-r65-gate2.log, /tmp/ke-r65-check2.log. Keine Shared Files, keine Live-Aufrufe.

## Runde 64 · n-zwei-gegen-einen (Rang 42): Absicht vor dem Schreiben (30.12., Konto c3)

- Absicht des Schülers: Mit f- und g-Bauer gegen den g-Bauern zuerst den König über f2 nach e3 bringen und dem schwarzen König gegenüberstellen. Der Bruch nach f4 kommt erst, wenn der König ihn deckt. Der g-Bauer bleibt auf g2: Nach dem Tausch auf f4 stehen sich die Könige auf der f-Linie gegenüber, und der kleine Schritt nach g3 gibt den Zug an Schwarz weiter. Danach geht der König vor dem Bauern voran bis zur Umwandlung.
- Hoffnung des Gegners: Weiß schiebt zu früh. Nach f4 sofort schlägt der g-Bauer mit Schach, nach f4+ von f2 schlägt der König. Nach dem Doppelschritt nach g4 fehlt Weiß der Wartezug, und es bleibt remis. Dazu passive Königszüge auf die erste Reihe.
- Plan: Fragen an allen drei KN.6-Fehlerstellungen (Start, nach Kf2 Ke5, nach Ke3 Kd5) und als vierte Frage der aufgesparte Schritt nach g3 bei Kf4 gegen Kf6 (g4 hält dort nur remis). Alle Gewinnzüge als m oder ok. Ausschließlich Belege aus `serieDatei(planEintrag)` (`n-zwei-gegen-einen.a2164431.json`), keine Live-Aufrufe.

- Basis: Runner-Rebase hatte wegen des offenen Beiblatts nicht gegriffen; main per Fast-forward von 73b69beb auf 352349fc geholt, Ablage danach erneut gegen die Planzeile geprüft (gleich).
- Ergebnis: `kurse/n-zwei-gegen-einen.json` + `.wert.json` (66 Werte, alle aus der Ablage, erzeugt durch `/tmp/ke-r64/bauen.mjs`). Sechs Teile: „Der König geht voran“ (Frage Kf2, ok Kh2, w f4 mit gxf4+; Frage Ke3, ok g3/Kg3, w f4+ mit Kxf4), „Der Bruch auf f4“ (Frage f4, ok g3 gleich schnell und vier Königszüge, w g4 mit Ke5), „Der aufgesparte Schritt“ (Frage g3 nach Kxf4 Kf6, ok Kg4 gleich schnell, w g4 als Remis, Muster m-zugzwang), „Mit dem g-Bauern zur Dame“, „Was du mitnimmst“, „Bis zum Matt“ (Stufe 2000, zwei Zugblöcke plus Schlusssatz). Hauptfilm genau die 35 Halbzüge der Folge, Übung ziel matt mit unverändertem Baum (279 Stellungen, deckt alle schwarzen Stellungen bis Matt). Kurzfassung [1,2,3,5]. Gleich schnelle Gewinnzüge heißen im Text „genauso schnell“, nie „langsamer“.
- Tests in `tests/kurse-serie-b.test.mjs`: IDS ergänzt, zwei eigene Tests (Brettaussagen: Schlagen mit Schach nach f4, Gegenüberstellung und gesperrtes e4, ungedecktes f4+, gedeckter Bruch, nach g4 nur noch f4+ als Bauernzug, nach g3 nur Königszüge und g4 frei, Gegenüberstellung auf g4/g5, h7 bewacht g8, Übung bis Matt; zweiter Test gegen Zuglisten, Werte, KN.6-Fehler und Baum). Eigene Datei 40/40, 0 Skips. Kursprüfung gut (24 Schritte, 4 Fragen), einziger Hinweis fehlender Merkspruch.
- Sichtprüfung 390×800 hell/dunkel auf Port 8995: 36 Bilder „alles sichtbar“ (`/tmp/ke-r64/sicht2.log`, Bilder `/tmp/kurse-serie-e-sicht/n-zwei-gegen-einen/`). Das Sichtskript liest die Vertiefungsstufe jetzt aus dem Kurs (`/tmp/ke-r64/sicht-endspiel.mjs`); der erste Lauf scheiterte nur an der fest eingetragenen Stufe 1800.
- Exaktes Spur-Gate: `node --test tests/*.test.mjs` 2168 Tests, 2167 bestanden, 0 Fehler, 1 Skip (fremd); `node tools/check.mjs` grün (144 Lektionen, 3 Hinweise). Logs `/tmp/ke-r64/gate-tests.log`, `gate-check.log`. Keine Shared Files geändert.
- Nachbesserung (zweiter Commit): Zwei sonst-Texte stellten eine Regel auf, die ein ok-Zug widerlegt (Start: „Kurs auf die Mitte“ trotz Kh2; aufgesparter Schritt: „Königszug zur Seite hält remis“ trotz Kg4). Jetzt nur noch über die tatsächlichen Remiszüge (h3; Rückzug auf die dritte Reihe oder e4). Gate danach erneut grün: 2168/0/1 Skip, check grün (`/tmp/ke-r64/gate-tests2.log`, `gate-check2.log`).

### Sprüche · Runde 64

n-zwei-gegen-einen: Sachkern: Mit zwei Bauern gegen einen geht zuerst der König voran und deckt den Bruch; der zweite Bauer bleibt zu Hause, damit sein kleiner Schritt später den Zug an den Gegner abgibt. Vorschlag: Erst der König, dann der Bruch, der kleine Schritt zuletzt.

## Runde 63 · n-bauernrennen-schach (Rang 41) aus der KN.6-Ablage (30.12., Konto c3)

- Vorher notiert: Absicht des Schülers: Beide Bauern stehen einen Schritt vor der Umwandlung. Wer zuerst umwandelt, gewinnt nur, wenn die neue Figur Schach gibt: Dann muss Schwarz den König bewegen und verliert den Zug für seinen eigenen Bauern. Danach muss die Dame sofort g1 bewachen oder den g-Bauern mit sicherem Schach angreifen. Hoffnung des Gegners: Weiß zieht erst den König aus der ersten Reihe (Ka2) oder wandelt ohne Schach um; dann wird auch der g-Bauer zur Dame (remis, bei Kb1/Leichtfigur sogar mit Schach und Verlust). Nach dem Damenschach hofft Schwarz auf ein Schach neben seinem König (Qf6+, Qh8+ …) oder einen Zug, der g1 freilässt.
- Plan: folge ist nur d8=Q+ (ende umwandlung), bisMatt 22 Halbzüge. Hauptteil endet daher mit der Antwort der ersten Frage; zweite Frage als Abweichung mit eigener fen nach Kg7 (einzige weiße Stellung mit Zugliste außer dem Start); „Bis zum Matt“ als letzter Teil.
- Ergebnis: `kurse/n-bauernrennen-schach.json` + `.wert.json` (32 Werte, alle aus `serie/n-bauernrennen-schach.3b0d27fa.json` über `serieDatei`, erzeugt durch `/tmp/ke-r63/bauen.mjs`, keine Live-Aufrufe). Vier Teile: „Zwei Bauern vor dem Ziel“ (Frage d8=Q+, ok d8=R+ mit Grund, w Ka2 mit KN.6-Widerlegung g1=Q d8=Q+, sonst für Kb2/Kb1/d8=B/d8=N), Abweichung „Die Dame hält den Bauern auf“ ab der Stellung nach Kg7 (Frage Qg5+ als einziger schnellster Gewinn, ok alle sechs übrigen Gewinnzüge mit eigenem Grund, w Qf6+ Kxf6), „Was du mitnimmst“, „Bis zum Matt“ (tiefer, Stufe 1800, bisMatt in zwei Schritten plus Schlusssatz). Muster m-freibauer am Kurs und an Frage 1. Übung ziel matt mit unverändertem Baum (253 Stellungen, deckt die Linie bis Matt). Kurzfassung [1,2,3].
- Tests in `tests/kurse-serie-b.test.mjs`: IDS ergänzt, dazu zwei eigene (Schach erzwingt Königszug, Turm deckt nach Rd1 g1, Ka2 lässt die zweite Dame zu, Kb1 bringt die schwarze Dame mit Schach, Qg5+ greift g2 an und sieht nach der Umwandlung g1, Qd2/Qd5/Qh4 lassen Umwandlung mit Schach zu, Übung bis Matt; zweiter Test gegen die Zuglisten der Ablage). Eigene Datei 38/38, 0 Skips.
- Sichtprüfung 390×800 hell/dunkel auf Port 8995 (Server lief diesmal): angepasste Kopie von `tests/kurse-serie-e-sicht.mjs` unter `/tmp/ke-r63/sicht-endspiel.mjs` (ohne Statistik-Tafel, Vertiefungsstufe 1800, ohne Folgeteil nach der Vertiefung). Erster Lauf: Nach der richtigen Antwort auf Frage 1 verdeckte die Knopfzeile „Zu ‚Der Freibauer‘“ die Musterblase, beim Wiederholen gleich; Ursache war der lange Antworttext (167 Zeichen; n-laeuferspiess-turm mit 106 Zeichen zum Vergleich sichtbar). Antwort auf 112 Zeichen gekürzt, danach 22 Bilder „alles sichtbar“ (`/tmp/ke-r63/sicht3.log`, Bilder `/tmp/kurse-serie-e-sicht/n-bauernrennen-schach/`).
- Nachbesserung nach Gegenlesen (zweiter Commit): ok-Text zu Qb6 nannte b6–g1 fälschlich „lange Diagonale“, jetzt „Diagonale über d4 bis g1“; Überschrift Teil 1 „Wer zuerst Schach gibt“ verriet die Lösung, jetzt „Zwei Bauern vor dem Ziel“.
- Spur-Gate nach der letzten Änderung: `node --test tests/*.test.mjs` 2161 Tests, 2160 bestanden, 0 Fehler, 1 Skip (fremde KN.6-Ablage); `node tools/check.mjs` grün (144 Lektionen, 3 Hinweise). Logs `/tmp/ke-r63/gate-tests3.log`, `gate-check3.log` (nach der Nachbesserung).

### Sprüche · Runde 63

n-bauernrennen-schach: Sachkern: Laufen beide Bauern um die Wette, gewinnt die Umwandlung mit Schach den entscheidenden Zug; danach bewacht die neue Dame sofort das Umwandlungsfeld des Gegners. Vorschlag: Erst mit Schach zur Dame, dann sein Feld bewacht.

## Runde 58 · Absicht vor dem Schreiben (Konto x1)

- Schülerabsicht: Mit Schwarz ohne Bauern remis halten. Der König stellt sich dem weißen König gegenüber, solange der Bauer auf d4 steht. Nach dessen Vorrücken muss der König rechtzeitig wieder an den Bauern heran; auf d7 kann er ihn schlagen oder das Umwandlungsfeld kontrollieren.
- Gegnerhoffnung: Weiß hofft auf einen seitlichen Königszug wie nach e6, der den Weg über c5 freigibt, oder auf einen Rückzug nach b7, der den Bauern auf d6 ohne Kontrolle lässt. Die Folge zeigt nur haltende Antworten; alle Urteile und Züge kommen aus der vorhandenen KN.6-Ablage.
- n-randbauer vorgezogen geprüft: noch keine Kursdatei. Serie-A-Test nimmt bei Fragen zwingend Gewinn an und verlangt mindestens 25 Werte sowie 10 T-Züge, während diese Remisfolge nur 5 Halbzüge hat. Änderung dieser fremden Testdatei an den Integrator melden; unabhängig mit Rang 28 weiter.

- Ergebnis: neuer Kurs `kurse/n-vierte-reihe-opposition.json` samt `.wert.json`, vier Teile, 12 Schritte, drei Kartenfragen. KN.6-Folge mit 9 Halbzügen bis Materialremis, unveränderter Übungsbaum mit 9 Verteidigungsstellungen. Drei Fehlzüge als w-Array mit dem ersten Zug der belegten Widerlegung: Ke6 → Kc5, Kb7 → Kd5, Kd6 → d8=Q+. Letzte Frage akzeptiert Kxd7 als sofortiges Remis neben Kc7 mit anschließendem Abfangen der Dame. Kurzfassung [1,2,4].
- Test ergänzt: Opposition sperrt c5, nach Ke6 ist c5 zugänglich und der König deckt d4; Rückkehr nach c6 greift d6 an und bewacht d7; nach Kb7 Kd5 ist d6 gedeckt; Bauer d7 ungedeckt, sofortiges Schlagen oder Abfangen der neuen Dame ergeben Materialremis; nach Kd6 ist d8 unerreichbar; Übung läuft bis zum Materialremis. Zweiter Test vergleicht alle haltenden Antworten mit den Tablebase-Zuglisten.
- Kursprüfung grün, einziger Hinweis fehlender Merkspruch. Paket-B-Test direkt: 24 bestanden, 0 Fehler, 4 bestehende Sammelprüfungen wegen unvollständiger externer Ablage übersprungen; beide neuen Tests laufen ohne Skip. Zusätzlich separater Offline-Abgleich `/tmp/ke-r58/tb-einzeln.log`: alle 12 Werte (auf Weiß umgerechnet), 9 Halbzüge mit Herkunft T, alle drei KN.6-Fehlzüge und kompletter Baum stimmen mit der versionsgebundenen Ablage überein. Werte erzeugt durch `/tmp/ke-r58/bauen.mjs`, nicht von Hand.
- Browserdurchsicht 390×800 auf Port 8995 blockiert: lokaler HTTP-Server zweimal mit `PermissionError: [Errno 1] Operation not permitted` am Server-Socket gescheitert. Kein anderer Port, kein Live-Aufruf. Logs `/tmp/ke-r58/server.log` und `server-wiederholung.log`. Runner/Integrator muss die Sichtprüfung außerhalb der Sandbox nachholen.
- `node tools/check.mjs` grün: 144 Lektionen, 3 bestehende Hinweise. Log `/tmp/ke-r58/gate-check.log`. Volles Test-Gate abgeschlossen: 178/196 Testdateien bestanden, 18 fehlgeschlagen (Datei-Isolationsbericht, keine Behauptung über 196 Einzeltests). Alle 18 separat erneut ausgeführt: Sandbox-Sperren `listen EPERM`, `spawnSync node/git/ffmpeg EPERM`, uv-Lock auf schreibgeschütztem Dateisystem; bei Kindprozessen teils leere Ausgabe statt erwarteter Fehlermeldung bzw. `Unexpected end of JSON input`. Logs `/tmp/ke-r58/<testdatei>.log`, insbesondere `be-messung.test.mjs.log`, sowie `sandbox-beleg.log` (`spawnSync node` liefert error.code EPERM). Keine fehlgeschlagene Testdatei in dieser Runde geändert. Gegen main unterscheiden sich die schon vorhandenen Stände von kurs-film-kern, kurse-serie-e-beschleunigter-drache und kurse-serie-m; sie gehören nicht zu dieser Scheibe. Bereitmeldung nach der ausdrücklichen Sandbox-Ausnahme; der Runner muss das volle Gate außerhalb der Sandbox fahren.

- Fehlgeschlagene Dateien des vollen Gates: `tests/be-messung.test.mjs`, `tests/kurs-film-bild.test.mjs`, `tests/kurs-film-kern.test.mjs`, `tests/kurs-film-meta.test.mjs`, `tests/kurs-film-reihe.test.mjs`, `tests/kurs-film.test.mjs`, `tests/kurs-seite-browser.test.mjs`, `tests/kurse-london.test.mjs`, `tests/kurse-nachtrag.test.mjs`, `tests/kurse-pilot-muster.test.mjs`, `tests/kurse-serie-e-beschleunigter-drache.test.mjs`, `tests/kurse-serie-e-caro-kann.test.mjs`, `tests/kurse-serie-e-italienisch.test.mjs`, `tests/kurse-serie-m.test.mjs`, `tests/kurse-ton-adresse.test.mjs`, `tests/profil.test.mjs`, `tests/syntax.test.mjs`, `tests/varianten.test.mjs`.
- Keine Shared Files und keine TASKS-Haken geändert: KE.6 ist bereits abgehakt, KE.2 bis KE.5 betreffen andere Arbeit. Keine neuen Abhängigkeiten. Commit-Auftrag mit `ready:true`, Beiblatt-`ready:null`; die SHA setzt ausschließlich der Runner.

### Sprüche · Runde 58

n-vierte-reihe-opposition: Sachkern: Gegen den Bauern auf der vierten Reihe stellt sich der Verteidiger hier dem König gegenüber; rückt der ungedeckte Bauer vor, kehrt der König rechtzeitig zu ihm zurück. Vorschlag: Stell dich dem König entgegen, bleib dem Bauern nah.

## Runde 57 · n-laeuferspiess-turm (Rang 22) aus der KN.6-Ablage (30.12., Konto c1)

- Vorher notiert: Absicht des Schülers: König und Turm stehen auf derselben Diagonale; mit Schach vom Läufer (Spieß) muss der König weichen, dann fällt der Turm. Danach führen Läufer und König den c-Bauern: Der Läufer läuft auf dunklen Feldern, der Bauer muss über die hellen Felder c6 und c8, dort hilft nur der König. Am Schluss ein Wartezug des Läufers statt eines Königszugs, der Patt setzen würde. Hoffnung des Gegners: Weiß gibt kein Schach (Kf4 Rh1, der Turm entkommt; Ba3?? Rh3+ und der Läufer fällt), später den Bauern auf einem hellen Feld schlagen oder in der Ecke Patt erreichen.
- Kurs aus `serie/n-laeuferspiess-turm.256992ab.json` (über `serieDatei`, keine Live-Aufrufe): fünf Teile, drei Kartenfragen. Frage 1 Start: nur Bb2+ gewinnt (muster m-spiess); w Kf4 mit KN.6-Widerlegung (Rh1 greift den Läufer c1 an) und Ba3 (verliert: Rh3+, danach Rxa3, mit chess.js geprüft); „sonst“ remis. Frage 2 nach Kc7 (Stellung 14): König d5 deckt das helle Feld c6, als einziger schnellster Zug (dtm 18, alle anderen Gewinnzüge ≥ 20); w c6 mit Kxc6 (danach zu wenig Material); „gewinnt noch, aber langsamer“. Frage 3 in der Ecke (Stellung 28): Wartezug des Läufers; Bc5 plus ok Bd4, Be3, Bf2, Bg1 = genau alle Züge mit dtm 4; w Kc7 und Kc8 (Patt); übrige Züge gewinnen langsamer. Keine Frage an Bxh8 (zu leicht) und an Stellung 10 (sieben Gewinnzüge).
- Hauptfilm = die ganze Folge (33 Halbzüge) bis c8=Q#; kein bisMatt im Plan, also kein Teil „Bis zum Matt“, „Was du mitnimmst“ steht zuletzt. Kurzfassung [1,4,5]. Übung ziel umwandlung, Baum unverändert aus der Ablage (207 Stellungen). 40 Werte aus derselben T-Map wie `tb()`.
- Test: IDS um n-laeuferspiess-turm ergänzt, dazu ein eigener Test (jede Königsantwort auf das Schach verliert den Turm, nach Kf4 Rh1 hängt c1 und der Turm steht sicher, nach Ba3 Rh3+ fällt der Läufer immer, dunkler Läufer und helle Felder c6/c8, König d5 deckt c6, c6 Kxc6 bringt zu wenig Material, Kc7/Kc8 Patt, Wartezüge lassen nur Kb8 und bewachen a7, Matt am Ende, Gewinnlisten gegen die Ablage).
- Kursprüfung: gut (37 Schritte, 3 Fragen, Hinweis nur Merkspruch). Spur-Gate: `node --test tests/*.test.mjs` 2119/2119 grün, 0 Skips; `node tools/check.mjs` grün (144 Lektionen, 3 Hinweise).
- Nachbesserung nach Gegenlesen (eigener Commit): vier Sätze mit falscher Geometrie berichtigt (König c4 steht hinter dem Bauern, nicht daneben; nach c4 kommt der König nicht heran, weil der Läufer c5 und der Bauer d5 bewacht; „sonst“ bei Frage 2 nennt d5, denn König b5 deckt c6 auch, ist aber langsamer; Weg des Königs über c5 und d6 nach d7). Gate danach erneut 2119/2119, 0 Skips; check grün.

### Sprüche · Runde 57

n-laeuferspiess-turm: Sachkern: Stehen König und Turm hintereinander auf einer Diagonale, gewinnt ein Läuferschach den Turm; danach hilft der König dem Bauern auf den Feldern, die der Läufer nicht erreicht. Vorschlag: Schach dem König, der Turm dahinter fällt.

## Runde 55 · n-turm-siebte-reihe (Rang 19) aus der KN.6-Ablage (30.12., Konto c1)

- Vorher notiert: Absicht des Schülers: den Schach gebenden, ungedeckten Bauern g6 mit dem König schlagen, den Turm auf der siebten Reihe lassen (er sperrt den schwarzen König auf der Grundreihe), den a-Bauern von a7 aus decken und beide Bauern vorschieben; läuft der schwarze König zum a-Bauern, rennt der g-Bauer. Hoffnung des Gegners: Weiß lässt den Bauern g6 stehen oder eilt zum a-Bauern (Ke5 Rxa2, remis); später Schachs von der Seite und von hinten, ein ungedeckter Bauer g5 oder ein König, der sich am Rand selbst einsperrt (g6?? Rh5#).
- Kurs aus `serie/n-turm-siebte-reihe.03386b49.json` (keine Live-Aufrufe): drei Fragen. Frage 1 Start (Weiß im Schach durch g6): nur Kxg6 gewinnt, w Ke5 mit KN.6-Widerlegung Rxa2 Kd4 Ra1 Kc3, „sonst“ remis. Frage 2 nach Rc5 (g5 angegriffen): Kh6, ok genau Ra8+ (gleich schnell, Schwarz kann im Schach nicht schlagen), Kg6, Rg7; w a5 (Text nur: g5 ungedeckt, Schwarz kann schlagen, kein Gewinn; ohne Zugfolge, weil die Ablage die Stellung nicht kennt) und g6 mit Rh5# (chess.js). Frage 3 nach Kd8: g6, w Rc7/Re7 (remis, a6 ungedeckt) und Rd7+ (verliert), „sonst“ „gewinnt noch, aber langsamer“ (alle übrigen 11 Züge gewinnen, dtm ≥ 32 > 28). Keine Frage an der Ra7-Stellung (19 Gewinnzüge). Hauptfilm = folge bis g8=Q+, Bis zum Matt = bisMatt (Spieß Ra8+ und Turmgewinn, dann Matt) in zwei Einträgen plus Schlusssatz. Übungsbaum unverändert aus der Ablage, 56 Werte aus derselben T-Map wie `tb()`. Kein `muster` (kurse/m-turm-siebte.json gibt es nicht). Der Spieß von a8 wird schon bei der Umwandlung genannt, damit die Kurzfassung nicht mit einer eingestellten Dame endet; Kf8 nur als Ausweichen vor der Mattdrohung (nach Rf1 blockt Schwarz auf f8).
- Test: IDS um n-turm-siebte-reihe ergänzt, eigener Test (Schach vom ungedeckten Bauern, Turm sperrt f7/g7/h7, Mattdrohung von b8, a7 deckt a2, g6 läuft ins Matt, nach a5 Rxg5, nach dem Schach kein Schlagen, a6 nach Rc7/Re7/Rd7+ ungedeckt, ok-Mengen gegen die Ablage).
- Kursprüfung: gut (31 Schritte, 3 Fragen, Hinweis nur Merkspruch). Spur-Gate: `node --test tests/*.test.mjs` 2089/2089 grün, 0 Skips; `node tools/check.mjs` grün (144 Lektionen, 3 Hinweise).

## Runde 54 · ke-abtausch13 umgesetzt: n-turm-abtausch-freibauer auf neuer Startstellung (30.12., Konto c3)

- **kn-Stand per Cherry-pick, nicht per Merge.** 825e631f ist **kein** Vorfahr des bereit-Kopfs. `main..825e631f` sind nur zwei Commits: der Kern 825e631f (= f96135ec, rebased) und bb14d3aa (chore, nur kn-Übergabedateien). Die frühere Kollision kam allein aus bb14d3aa. Der Kern ließ sich konfliktfrei übernehmen und ist inhaltlich identisch mit `handoff/lanes/kn-abtausch.patch` auf main (geprüft per Zeilenvergleich). Commit b65ac730 trägt die Nachricht von 825e631f plus Herkunftsvermerk; kn-Übergabedateien unverändert.
- Absicht des Schülers: den angegriffenen, ungedeckten Turm d1 nicht retten, sondern tauschen und dann mit dem König vor den Bauern. Hoffnung des Gegners: nach dem Zurückschlagen schiebt Weiß den Bauern sofort vor, und der schwarze König stellt sich davor (b5 Kc7 b6+ Kb7, remis).
- Kurs neu aus `serie/n-turm-abtausch-freibauer.5fb49e1b.json`: Frage 1 Tausch (schnellster Gewinn, 30 Halbzüge), ok Te1+ (50) und Tb1 (64) ohne „schneller“, Th1 mit Widerlegung Tc8+ Kb5 Tb8+ Ka4 (remis); „sonst“: remis oder Verlust. Frage 2 nach Txd8 Kxd8: König b6, ok c6/b5/d6, b5 mit Widerlegung (remis), „sonst“ (Kc4, Kd4, Kd5) remis. Hauptfilm = folge bis b8=Q, Bis zum Matt = bisMatt in zwei Einträgen plus Schlusssatz. Übungsbaum und 38 Werte aus der Ablage (Skript wie `tb()` im Test). Geometrische Aussagen mit chess.js geprüft (Turm d1 angegriffen und ungedeckt, König a7 bewacht b7/b8 und deckt b6/b8, König b6 deckt b5, Widerlegungen enden wie beschrieben).
- Lesebefund ke-les-n-turm-abtausch-freibauer: MUSS 1 umgesetzt. MUSS 2 und 3 sowie KANN (e7+ patt) entfallen, weil Teil 2 der alten Stellung nicht mehr existiert.
- Kurstest in tests/kurse-serie-b.test.mjs auf die neue Stellung umgeschrieben (Turm ungedeckt, Tausch ohne Schach und schnellster Gewinn, Gewinnzüge nach dem Tausch genau Kb5/Kb6/Kc6/Kd6, b5 remis, Widerlegung endet mit König b7 vor Bauer b6).
- Kursprüfung: gut (17 Schritte, 2 Fragen). Fokussiert serie-b + kurs-plan-n + kurs-plan-n-tb: 165/165. Spur-Gate: `node --test tests/*.test.mjs` 2069/2069 grün, 0 Skips; `node tools/check.mjs` grün (144 Lektionen, 3 Hinweise). Nachtrag 64948f9f: ok-Texte König b5/c6 (je einen Zug länger, c6 „schräg vor dem Bauern“); Gate erneut 2069/2069 grün, check.mjs grün. Bereit: 64948f9f (enthält b65ac730, cd20e4ca).

## Runde 53 · Lesebefund n-turm-hinter-freibauer (30.12., Konto x2)

- Priorität ke-abtausch13 befolgt: main lokal per Fast-forward von 162bc4b4 auf d9234867 übernommen. `git merge --no-commit 825e631f` hatte Inhaltskonflikte ausschließlich in den fremden Übergabedateien `handoff/lanes/kn.json` und `lanes/status/kn.md`. Gemäß Antwort mit `git merge --abort` abgebrochen. Der kn-Stand ist **nicht** enthalten; n-turm-abtausch-freibauer bleibt unverändert. Kein eigener Commit, kein Netz. Nur diese Scheibe ist blockiert; keine Wartezeile für die ganze Spur, solange andere Lesebefunde möglich sind.
- n-turm-spiess / n-turm-bauer: Der gewünschte Aufbau endet im Kern beim Turmgewinn und verschiebt das Matt nach „Was du mitnimmst“. `kurse.js` prüft derzeit nur den Hauptfilm auf Matt/Umwandlung/Remis und lehnt diesen Aufbau ab. Zusätzlich vergleichen Paket-B-Tests die Hauptfolge mit KNs ganzer `folge` (bei n-turm-spiess noch samt Matt). Daher keine halbe Änderung; Anpassungsbedarf an KU/KN unter wiring. Sonstige gemeinsame Dateien unverändert.
- Genau eine abgeschlossene Textscheibe: ke-les-n-turm-hinter-freibauer, MUSS 1 und KANN a/b umgesetzt. Das erste Tc8+ kommt von b8 und trifft den weißen König c5 auf der c-Linie. Das zweite trifft ihn auf c6. Offline-Ablage bestätigt beide Stellungen als win für Weiß; Folge mit chess.js legal nachgespielt. Nach Kb5 Tb8 steht der schwarze Turm b8 vor dem Bauern b6. Text jetzt „auf der c-Linie“, „vor b8 aufzuhalten“, „Der schwarze Turm stellt sich wieder vor den Bauern.“
- KANN c nicht übernommen: Der Mattteil hat schon zwei Zugschritte plus Schlusssatz, also die derzeit erlaubten drei Einträge. Eine weitere Aufteilung überschreitet die Paket-B-Regel; kein MUSS-Befund bleibt an diesem Kurs offen. Züge, Kurzfassung, Werte und Übungsbaum unverändert. Drei geänderte Sätze für die Nachvertonung unter wiring.
- Kursprüfung: gut (20 Schritte, zwei Fragen). Paket-B-Testdatei separat und im Gesamtgate grün (ohne Skip). `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise. `git diff --check`: grün.
- Exakte Spur-Gates ausgeführt: `node --test tests/*.test.mjs` → 176/194 Testdateien grün, 18 rot, keine Skips (155,3 s). Alle 18 roten Testdateien sind gegenüber main unverändert. Separate Diagnose bestätigt bei be-messung schreibgeschützten uv-Cache (os error 30); bei kurse-ton-adresse listen EPERM. Keine Änderung an fremden Dateien. Keine Behauptung, alle übrigen Fehler seien einzeln als Sandboxursache nachgewiesen. Eigene Textscheibe berührt keine Laufzeitlogik; Runner muss das volle Gate außerhalb der Sandbox bestätigen. Bereit nach Sandbox-/Fremdbefund-Regel.
- Rote Dateien: be-messung, be, kurs-film-bild, kurs-film-kern, kurs-film-meta, kurs-film-reihe, kurs-film, kurs-seite-browser, kurse-london, kurse-nachtrag, kurse-pilot-muster, kurse-serie-e-caro-kann, kurse-serie-e-italienisch, kurse-serie-m, kurse-ton-adresse, profil, syntax, varianten (jeweils tests/<Name>.test.mjs).
- Logs außerhalb des Repos: /tmp/ke-tests.log, /tmp/ke-check.log, /tmp/ke-eigene-tests.log, /tmp/ke-kurs-pruef.log, /tmp/ke-be-direkt.log, /tmp/ke-ton-diagnose.log. Commit-Auftrag in handoff/lanes/ke.commit.json; nicht selbst committet. Keine Abhängigkeiten nachzuinstallieren.

## Runde 52 · Lesebefunde n-gedeckter-freibauer, n-koenigsdurchbruch (30.12.)

- n-turm-abtausch-freibauer: Planeintrag auf main noch alt (3rk3/8/4PK2/…), nicht umgebaut.
- ke-les-n-gedeckter-freibauer (244ec3ca), alle vier MUSS geprüft und übernommen: (1) nach d6+ Kxd6 steht Ke3 im Quadrat von h4 (e4–h4–h1–e1); d6+ trotzdem verloren (Ablage: d6+ win für Schwarz), Text jetzt „verschenkt deinen Freibauern“. (2) Absicht von h3 neu. (3) „Wohin geht dein König zuerst?“ (4) Hinweis „Geh nach rechts und bleib auf der dritten Reihe.“ KANN Schritt 22 übernommen („und das mit Schach“; e8=Q+ ist Schach, mit chess.js geprüft). KANN Kc4-Widerlegung nicht übernommen: eine Folge bis zur schwarzen Dame braucht Stellungen nach h3 Kd3 h2, die nicht in der Ablage liegen, und Live-Aufrufe sind tabu; die alte Folge h3 Kb3 h2 Ka2 ist belegt (nach h2 alle Königszüge gleich verloren, DTM 13).
- ke-les-n-koenigsdurchbruch (430d4442), alle drei MUSS geprüft und übernommen: (1) Kc3 und Ke3 decken d4 weiter; frei wird d5. Ablage: Kc3/Ke3 remis, nach Kc3 Kd5 remis; nach Ke3 Kd5 Stockfish 0 (Tiefe 114, Kd3 Kc5 Kc3 Kd5). (2) Nach Kb5 Kb7 ist a6+ legal und gewinnt, Frage neu. (3) Kd7 ist legal → „muss weichen“. KANN: muster m-zugzwang an Kurs und Frage. Geänderte Sätze für die Stimme unter wiring.
- kurs-pruef gut (24 und 23 Schritte); Gate: node --test 2046/2046 grün, check.mjs grün (144 Lektionen, drei alte Hinweise).

## Runde 51 · Lesebefund n-ungleiche-laeufer (30.12.)

- ke-abtausch12 umgesetzt: waits_on geleert; n-turm-abtausch-freibauer kommt, sobald kn die neue Planzeile auf main hat.
- ke-les-n-ungleiche-laeufer, alle fünf MUSS am Brett geprüft und übernommen: (1) Lf3 greift d3 nicht an (f3–e2–d1 und f3–e4–d5), Antwort jetzt „bewacht von f3 aus über e2 das Feld d1“; dazu den Pfeil f3→d3 (für einen Läufer unmöglich) auf f3→d1 gesetzt. (2) ok Le4: „bewacht d3“ statt „greift d5 an“ (d5 ist leer); den Nachsatz „gegen d3 oder d1 umgruppieren“ durch „Dein König bleibt vor dem b-Bauern.“ ersetzt. (3) ok Ka2: Ablage 8/8/8/2k1b3/1p6/3p1B2/K7/8 b remis, nach d2 Ld1 über e2. (4) ok Ld1 bei Bauer d3: „wartest schon am Umwandlungsfeld“. (5) „Trotzdem muss dein König nicht hinterher …“.
- KANN übernommen: Wiederholung angezählt (Ld1/Kd4 mit Weiß am Zug: Teil 3 erstes, Teil 5 Schritt 1 zweites, Schritt 3 drittes Mal; Lc2/Ke3: Teil 4 erstes, Teil 5 Schritt 2 zweites Mal); Schluss „Nicht jedes Endspiel mit ungleichfarbigen Läufern ist remis.“
- kurs-pruef gut (15 Schritte, 2 Fragen); Gate: node --test 2046/2046 grün, check.mjs grün (144 Lektionen, drei alte Hinweise).

## Runde 50 · Lesebefunde: n-fern, n-philidor, n-turm-abtausch-freibauer (30.12.)

- ke-fernkurz9: n-fern Kurzfassung [1,2,3,5,7] → [1,2,5,7], sonst nichts geändert (cb098618).
- ke-les-n-philidor (66434665), an der Ablage geprüft: Nach Kd6 verlieren Rb1, Rc1, Re1, Ra2 bis Ra8 und Kd8 mit DTM 1 (Th8 matt), nur Rd1+ und Ra6+ halten. Schritt 5 jetzt „Jetzt droht Matt mit dem Turm auf h8.“, Frage „Weiß droht Matt auf h8. Wie kommst du ihm zuvor?“ (Kartenfrage, muss für sich stehen; verrät die Lösung nicht), Antwort, sonst und Ra6+-Grund auf die Mattabwehr umgestellt. Schritt 4: „Schachs von hinten“ statt „auf der ersten Reihe“. KANN: ok-Gründe für Rc3 (sperrt die c-Linie, die Baumliste bestätigt: kein Kc4/Kc5/Kc6) und Rf3 (sperrt die f-Linie, König bleibt vor dem Bauern). Einen Wartezug-Schritt nicht eingebaut: Die Stellungen nach Ra6 und einem weißen Wartezug liegen nicht in der Ablage. Szene Philidor 1777 weggelassen (keine sichere Quelle). kurs-pruef gut. Geänderte Sätze für die Stimme: siehe wiring.
- ke-les-n-turm-abtausch-freibauer: Befund stimmt (Ablage: Th1 DTM −2, Tg1 −12, Txd8+ erst −20). Umbau braucht eine neue Startstellung samt Folge und Übungsbaum. Die vorgeschlagenen Stellungen 3r4/4k3/8/2K5/1P6/8/8/3R4 w und 3rk3/8/1PK5/8/8/8/8/3R4 w liegen nicht in der Rohablage, und die Belege holt laut ke-fern2 der Integrator. Die Planzeile in kurse/plan/endspiele.json gehört zu kn. Wartet deshalb auf neue serie/<id>-Belege (waits_on). Bis dahin bleibt der Kurs unverändert.
- Gate: node --test 2035/2035 grün, check.mjs grün (144 Lektionen, drei alte Hinweise).

## Runde 30 · n-koenigsdurchbruch (ke-weiter4, 30.12.)

- Kurs und Werte lagen aus der vorigen Runde ungestagt vor (offline aus Plan und Ablage erzeugt);
  diese Runde gegengelesen, DTM-Aussagen der Fragen an der Ablage nachgeprüft, einen Satz berichtigt
  („freie Bahn“, obwohl der eigene König auf f5 vor dem Bauern steht → „weit weg von deinem f-Bauern“).
- Absicht: Opposition nehmen (nur König d4 gewinnt; d2 remis, d3 verliert, weil Schwarz nach König d5
  dieselbe Stellung mit vertauschten Farben hat), dann auf der freien Seite eindringen, den festgelegten
  a-Bauern als Köder stehen lassen und den f-Bauern holen. Hoffnung des Verteidigers: den f-Bauern
  schützen und rechtzeitig zum a-Bauern zurück; später den weißen König am Rand einsperren (b4, b5, b6).
- Aufbau: Nur die Könige ziehen (Frage 1: König d4) · Schwarz muss ausweichen (Frage 2: c4 oder c5;
  c3/e3 remis, d3 verliert) · Der a-Bauer als Köder (Frage 3: alle fünf Züge gewinnen, je eigener
  Grund nach DTM: c4 = c5 34, a6+ und b4 36, a4 38) · Der f-Bauer wird Dame · Was du mitnimmst ·
  Bis zum Matt (zwei Schritte). Kurzfassung 1, 2, 3, 5. Übung bis Umwandlung mit dem Baum der Ablage.
- Kein muster-Verweis (m-zugzwang fehlt auf main), keine Szene (kein Beleg).
- Gate: unit 1908/1908, 0 Skip; check grün (144 Lektionen, 3 Hinweise). kurs-pruef: gut, 23 Schritte,
  3 Fragen, einziger Hinweis Merkspruch fehlt (schreibt der Integrator).
- Integrator: Merkspruch nach Sachkern unter Sprüche (1 Eintrag), dann kurse/index.json als Entwurf
  (`node tools/kurs-pruef.mjs n-koenigsdurchbruch --index`). Keine Shared Files.

## Runde 29 · ke-reserve2, ke-fern1 (30.12.)

- **ke-reserve2** (d031f033, eigener Commit): Satz in n-reserve-tempo genau wie vorgegeben ersetzt
  („… hast du daraus nur einen einzigen Zug gemacht.“). Gate 1897/1897, check grün, ready gesetzt.
- **Merge-Notiz 07ea54e417**: einziger Fehler `tests/kg-gegner.test.mjs` (kg, fremd) „langsamster Zug
  1002 ms“ bei Grenze 1000 ms (Wanduhr unter Last), im Spur-Gate grün. Die 4 Skips in serie-b kamen vom
  alten n-fern (Teil-fen nicht in der neuen Ablage) und sind jetzt weg.
- **ke-fern1** (fee49506) n-fern neu auf `8/8/3k2p1/8/P3K1P1/8/8/8 w`, alles offline aus kurse/plan/endspiele.json
  (folge, bisMatt, fehler, vergleich) und der Ablage tb/serie/n-fern.json; Kurs und Werte erzeugt ein
  Skript, kein Zug von Hand. Aufbau: Zwei Flügel, ein König (Frage 1 nach dem Plan: a5, alle sechs
  übrigen Gewinnzüge in ok mit eigenem Grund) · Der Köder läuft · Der g-Bauer wird Dame · Wenn der
  König zurückkommt (Fehler-Stellung von kn, Frage 2: König f6; g6, König g6, König g4 in ok; König f4
  mit Widerlegung Ke6 g6 Kf6) · Wann der Köder nicht reicht (h-Bauern, remis, Zählung 4+3 gegen 6) ·
  Eine Linie weiter (g-Bauern, Frage 3: nur König g6 gewinnt) · Was du mitnimmst · Bis zum Matt
  (bisMatt in zwei Schritten). Kein muster-Verweis (m-freibauer fehlt), keine Szene (kein Beleg).
- Test: `tests/kurse-serie-b.test.mjs` hat eine Ausnahme für `fern` in endspiele.js (wie
  kurs-plan-n.test.mjs) und einen eigenen n-fern-Test (Plan-Frage, ok vollständig, Zählung, Ecke h8).

## Runde 28 · Merge-Notiz 48b28458ee (30.12. 07:50)

Volles Gate auf 48b28458ee rot nur an `tests/kg-warnung.test.mjs` (fremd, kg): Zeitgrenze
„langsamste Warnung 409 ms“ < 300 bei Last ~60. Einzeln im Worktree grün (5/5). Nach dem Rebase ist
die Arbeit von 94e13090 jetzt `e83d9375` (n-bauernrennen nachgelesen); `ready` darauf neu gesetzt.

Spur-Gate jetzt: check grün (144 Lektionen, 3 Hinweise); unit 1888/1893, 1 Fehler, 4 Skip, beide
Ursachen fremd und vorübergehend: kn hat um 07:38 die externe Ablage `tb/serie/n-fern.json` schon auf
die neue Stellung 8/8/3k2p1/8/P3K1P1/8/8/8 w umgeschrieben, Plan und Commit liegen aber erst
ungestagt im Worktree kn. Darum (a) `KN.6 n-fern: … gegen externe Belege` (Test von kn) rot,
(b) vier Paket-B-Prüfungen in tests/kurse-serie-b.test.mjs übersprungen (alter n-fern-Kurs hat
Teil-fen ohne Beleg in der neuen Ablage). `kurse/plan/endspiele.json` und `kurse/n-fern.json` sind auf
ke und main gleich, also ist main gleich rot. Nicht von ke behebbar; löst sich mit dem kn-Commit,
danach ist ke-fern1 sofort dran (der alte n-fern-Kurs passt dann nicht mehr zum Plan).
Gewartet bis 07:49 auf kn, ohne Ergebnis.

## Runde 27 · n-bauernrennen (ke-weiter4, 30.12. 07:25)

Absicht für den Schüler: Bei zwei Freibauern die Schritte zählen (hier beide drei), wer am Zug ist, ist
vorn; dann prüfen, was die neue Dame tut (Schach auf der achten Reihe, Wache über die lange Diagonale
von a8 nach h1). Hoffnung von Schwarz: ein verschenktes Tempo, dann ist seine Dame zuerst da und
bewacht von h1 aus a8. Die Startstellung zeigt genau das: nur a6 gewinnt, alle drei Königszüge verlieren.

- `kurse/n-bauernrennen.json` (+ `.wert.json`, 31 Tablebase-Werte aus tb/serie/n-bauernrennen.json,
  auf Weiß umgerechnet). Hauptfilm = KN.6-Folge (a6 Kg7 a7 Kf6 a8=Q), Bis zum Matt = bisMatt in zwei
  Schritten mit Absicht und Schlusssatz. Zwei Fragen: Start (nur a6; Fehlzug Kb2 mit Widerlegung h3 der
  Liste; übrige Königszüge verlieren laut Zugliste) und Umwandlung (nur Dame; Turm und Läufer remis,
  Springer verliert, Königszüge gewinnen noch, `sonst` sagt das). Keine Szene (kein Beleg), kein
  muster-Verweis (m-freibauer fehlt auf main). Übung ziel `umwandlung` mit dem Baum der Ablage
  (wie n-quadrat). Bekannter Mangel: `uebungEnde` (kurse-lauf.js) wertet bei `umwandlung` jede
  Umwandlung als bestanden, auch a8=S (verliert) und a8=T/L (remis) – Wunsch an KU unter wiring.
- Nachgelesen (Folge-Commit): Patt-Satz in „Bis zum Matt“ richtig herum (ohne h3 wäre es Patt, Test
  prüft es), Frage 2 fragt nach der Figur, die aufhält und gewinnt (der Läufer bewacht h1 auch),
  Einstieg verrät nicht mehr, wer vorn ist.
- Formprüfung läuft automatisch über tests/kurse-serie-a.test.mjs (Liste von ka); neu in
  tests/kurse-serie-b.test.mjs ein Test der Textaussagen am Brett (Schach und Wache über h1 nach a8=D,
  schwarze Dame auf h1 bewacht a8 nach Kb2, Zugliste bei der Umwandlung, vor h3 nur der Bauernzug).
- Gate: volles `node --test tests/*.test.mjs` 1892/1893, 0 Skip; einziger Fehler fremd
  (tests/kg-warnung.test.mjs, „langsamste Warnung 308 ms“ bei Last 74), einzeln wiederholt grün 5/5.
  `node tools/check.mjs` grün (144 Lektionen, 3 bekannte Hinweise). `kurs-pruef n-bauernrennen`: gut,
  18 Schritte, 2 Fragen, nur Hinweis Merkspruch fehlt.
- Keine Shared Files. Integrator: Merkspruch nach Sachkern unter Sprüche (1 Eintrag), dann
  kurse/index.json als Entwurf (1 Eintrag). ka: n-bauernrennen ist gebaut, bitte nicht doppelt.

## Runde 26 · ke-tempo1 (30.12.)

Eine Scheibe: die zehn Berichtigungen aus `ke-tempo1` an `n-reserve-tempo`.
`ke-fern1` wäre zuerst dran, ist aber unter dem aktuellen Live-Verbot ohne neue
lokale Belege nicht ausführbar. Die unabhängige Tempo-Berichtigung wurde deshalb
vorgezogen; keine neue Kurskennung begonnen, keine Shared Files geändert.
KE.6 bleibt offen; kein Haken in TASKS.md.

- Einstieg und erste Frage verraten den Einzelzug nicht mehr. Die Auflösung erklärt,
  dass Schwarz noch einen Bauernzug hat; Fehlzugtext sagt „Spielt Schwarz genau …“.
- Rückmeldung erklärt die Deckung von d4. Nach h5 wird der letzte Bauernzug benannt;
  h4 wird ohne wiederholende Frage vorgespielt und als Zugzwang erklärt.
- Zwei Fragen bleiben erhalten: die zweite steht jetzt beim angegriffenen Freibauern
  auf d4. Nur d5 und König c5 gewinnen (lokale KN.6-Zugliste); alle anderen Königszüge
  lassen König schlägt d4 zu. Der Wert nach König c5 wurde aus genau dieser lokalen
  Zugliste übernommen (auf Weiß umgerechnet: Gewinn, DTZ 2, DTM 26).
- König d6 nimmt e5 und e6; Schwarz greift von e4 aus d4 an. Nach der Umwandlung
  kommt der schwarze h-Bauer zu spät. Schluss benennt den entschiedenen Zugzwang.
- Übungsziel ist `umwandlung`. Der vorhandene Baum bleibt vollständig erhalten.
  Der Regressionstest spielt die Hauptfolge mit `uebungEnde` durch: vorher läuft
  die Übung weiter, bei der Umwandlung besteht sie ohne vorheriges Matt.
- Eigene Paket-B-Prüfung direkt: **11/11 bestanden, 0 Skip**
  (`/tmp/ke-tempo-direkt.log`); Tablebase-Urteile und Texte gegen lokale Belege geprüft.

### Gate Runde 26

- `node --test tests/*.test.mjs`: **1882/1882 grün, 0 Skip**, Exit 0,
  nach Ausführung mit erweiterter Berechtigung (`/tmp/ke-tempo-gate-frei.log`, 178 s).
- `node tools/check.mjs`: **grün**, 144 Lektionen, drei vorhandene erlaubte
  Gambit-Hinweise (`/tmp/ke-tempo-check.log`), Exit 0.
- `git diff --check`: grün.
- Erster Vollsuite-Versuch innerhalb der Sandbox nach mehreren Minuten ohne
  Fortschritt abgebrochen; vorher fremder Dateifehler. Kontrolllauf der Syntaxprüfung
  bestätigt `spawnSync /usr/bin/node EPERM` (`/tmp/ke-tempo-sandbox.log`).
  Der vollständige Lauf mit erweiterter Berechtigung löst das vollständig auf.

Runner-Auftrag: `handoff/lanes/ke.commit.json` mit `ready:true`.
Keine Commit-SHA selbst als ready eingetragen; der Runner committet und trägt sie ein.

## Runde 31 · n-philidor (ke-philidor8, Konto x2, 30.12.)

Absicht vor dem Schreiben: Schwarz sperrt mit dem Turm die sechste Reihe, solange der Bauer
auf e5 steht. Nach e6 wechselt der Turm nach hinten und gibt Schach. Weiß hofft, seinen König
vor den Bauern zu bringen; der vorgerückte Bauer schützt ihn nicht vor Schachs von hinten.

Umgesetzt: n-philidor aus der KN.6-Folge, ohne Live-Aufruf. Vier Teile, drei Kartenfragen,
13 Halbzüge; alle haltenden Antworten stehen in ok, die drei Fehlzüge mit vollständiger
Widerlegung aus dem Plan. 31 Tablebase-Werte aus vorhandenen Offline-Belegen; Übungsbaum mit
32 Verteidigungsstellungen. Der Hauptfilm endet durch echte dreifache Wiederholung, geprüft
durch Nachspielen der ganzen Partie. Kein Bis-zum-Matt-Teil in diesem Remiskurs.

Wie ausdrücklich genehmigt nur n-philidor aus LISTE in tests/kurse-serie-a.test.mjs genommen;
die vollständige Prüfung liegt in serie-b. Dort Remis-Endprüfung um Stellungswiederholung
erweitert und Kurskennungen für die Fragen-Einmaligkeit dedupliziert. Neuer Bretttest prüft
Sperre, Deckung des Bauern, Schachzwang und erfolgreiche Remisübung. n-halten.kurzfassung ist
wie beauftragt [1,3,4]; alle übrigen Kursdaten unverändert.

Eigene Prüfung: node tools/kurs-pruef.mjs n-philidor grün (12 Schritte laut Zählung des Werkzeugs,
3 Fragen), nur der erwartete fehlende Merkspruch. serie-b: 15/15 grün, kein Skip. Die Sandbox
verweigert W_OK auf die Ablage im Home; deshalb wählt kurs-tb.mjs /tmp/schachcoach-kurse/tb.
Die vorhandenen serie-/zusatz-JSON wurden offline dorthin kopiert, danach alle Belege geprüft.
Browserdurchsicht 390×800 blockiert: HTTP-Socket 127.0.0.1:8995 zweimal listen EPERM
(/tmp/ke-browser-probe.log). Keine Live-Seite geöffnet. Keine GPU, keine neuen Abhängigkeiten.

Spur-Gate (exakt im Worktree ausgeführt):

- `node --test tests/*.test.mjs`: 171/187 Testdateien grün, 16 rot, 0 Skip
  (216 Sekunden; /tmp/ke-gate-tests.log). Eigene Serie A und Serie B im Gate grün.
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise
  (/tmp/ke-gate-check.log).
- Die 16 roten Dateien einzeln nachgeprüft, ohne Änderungen an fremden Dateien:
  be-messung: uv-Home-Zwischenspeicher schreibgeschützt. kurs-film-bild, kurs-film,
  kurs-seite-browser: listen EPERM. kurs-film-meta/-kern: spawnSync ffmpeg bzw. git EPERM.
  kurse-london, kurse-nachtrag, kurse-pilot-muster, kurse-serie-e-italienisch,
  kurse-serie-m und syntax: spawnSync node EPERM. profil und varianten erwarten
  Fehlermeldungen aus Unterprozessen, bekommen in der Sandbox leere Ausgabe; eine separate
  spawnSync-Probe mit node --version bestätigt EPERM. Logs /tmp/ke-fremd-<Testname>.log,
  be-messung unter /tmp/ke-fremd-be.log.
- kg-gegner und kg-warnung: im vollen Gate rot, einzeln 12/12 bzw. 5/5 grün ohne Skip.
  Die beiden Testdateien stimmen mit main überein; bekannte Wanduhr-Zeitgrenzen unter Last.
  /tmp/ke-fremd-kg-gegner.log und /tmp/ke-fremd-kg-warnung.log.
- `git diff --check` grün. Bereitmeldung gemäß Sandbox-/Fremdbefund-Regel. Runner fährt
  das volle Gate vor dem Merge außerhalb der Sandbox; Browserabnahme 390×800 bleibt offen.

KE.6 bleibt offen, weil weitere Kurse fehlen. TASKS.md unverändert.

## Laufende Scheibe: n-turm-hinter-freibauer

Absicht des Schülers: Den angegriffenen Freibauern zuerst von hinten decken, dann den König heranholen und die Blockade auf b8 lösen. Hoffnung des Gegners: Den Bauern auf b8 aufhalten und den weißen König mit Schachs fernhalten. Plan und vollständige Offline-Ablage liegen vor; keine Live-Abfragen.

## Runde 32 · n-turm-hinter-freibauer (KE.6, Konto x1, 30.12.)

Ein Kurs vollständig aus der vorhandenen KN.6-Liste und Offline-Ablage: sieben Teile,
zwei Kartenfragen, 21 Halbzüge Hauptfolge und 34 weitere bis zum Matt. 59 Tablebase-Werte;
Übungsbaum mit 293 Verteidigungsstellungen. Alle gewinnenden Antworten stehen als m oder ok,
beide KN.6-Fehlzüge mit vollständiger Widerlegung am jeweiligen Ort. Kein unbelegter historischer
Haken und kein Verweis auf den noch fehlenden Musterkurs m-freibauer.

Die Paket-B-Tests prüfen zusätzlich diesen Kurs (Hauptfolge, Mattfortsetzung, Herkunft,
Fragen gegen alle legalen Züge, Bewertungen gegen die Ablage, Übungsbaum und Sprache).
Ein neuer Bretttest prüft Angriff auf b5, Deckung von hinten auch nach b6, das freigehaltene
Feld b7 und die Zwischenzugfolge nach der Umwandlung: Nach Rxb8 deckt König c7 den Turm;
erst Rc1+ Kd6 erlaubt Kxb8. Keine Shared Files geändert. KE.6 bleibt offen; TASKS.md unverändert.

Gezielt: node tests/kurse-serie-b.test.mjs 16/16 grün, keine Skips.
node tools/kurs-pruef.mjs n-turm-hinter-freibauer gut (20 Schritte laut Werkzeug, zwei Fragen),
nur erwarteter Hinweis auf den fehlenden Merkspruch. git diff --check grün.
Browserdurchsicht 390×800 offen: Der HTTP-Server auf 127.0.0.1:8995 scheitert zweimal bereits
beim Socket-Anlegen (PermissionError EPERM); Logs /tmp/ke-hinter-server.log und
/tmp/ke-hinter-server-retry.log. Kein Browser gestartet, kein anderer Port verwendet.

Integrator: Merkspruch nach Sachkern unter „Sprüche“ schreiben, danach kurse/index.json als
Entwurf ergänzen (je ein Eintrag). Muster erst verknüpfen, wenn m-freibauer vorhanden ist.
Keine neuen Abhängigkeiten, keine GPU, keine Live-Aufrufe.

Spur-Gate dieser Runde (exakte Befehle im Worktree, STOCKFISH auf die freigegebene lokale Engine gesetzt):

- `node --test tests/*.test.mjs`: 173/187 Testdateien grün, 14 rot, keine Skips,
  246,5 Sekunden; /tmp/ke-hinter-gate-tests.log. Eigene Serie A und B grün.
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise;
  /tmp/ke-hinter-gate-check.log.
- Alle 14 roten Dateien stimmen mit main überein und wurden einzeln nachgeprüft:
  be-messung (uv-Zwischenspeicher schreibgeschützt), kurs-film-bild, kurs-film und
  kurs-seite-browser (listen EPERM), kurs-film-kern/-meta (spawnSync git/ffmpeg EPERM),
  kurse-london, kurse-nachtrag, kurse-pilot-muster, kurse-serie-e-italienisch,
  kurse-serie-m und syntax (spawnSync node EPERM). profil und varianten erwarten
  Fehlermeldungen aus Unterprozessen, erhalten jedoch leere Ausgabe; separate
  spawnSync-Probe meldet ebenfalls error EPERM. Einzelprotokolle:
  /tmp/ke-hinter-<Testdatei>.log. Keine fremden Dateien geändert.
- Bereitmeldung nach der ausdrücklichen Sandbox-Ausnahme. Runner führt das volle Gate
  vor dem Merge außerhalb der Sandbox aus; Browserabnahme bei 390×800 bleibt offen.

## Laufende Scheibe: n-turm-spiess

Absicht des Schülers: Auf einer Linie König und ungedeckten Turm erkennen; mit Schach zuerst den König vertreiben, dann den Turm schlagen. Hoffnung des Gegners: Weitere Schachs statt des sofortigen Turmgewinns; beim verlockenden Schach auf e5 bleibt sein Turm verschont. Die Startstellung zeigt genau diese Anordnung auf der h-Linie. Nur vorhandene Offline-Belege, keine Live-Aufrufe.

## Runde 33 · n-turm-spiess (KE.6, Konto x1, 30.12.)

Ein Kurs aus der vorhandenen KN.6-Liste und Offline-Ablage: acht Teile, zwei Kartenfragen,
33 Halbzüge bis zum Matt, 34 Tablebase-Werte und Übungsbaum mit 276 Verteidigungsstellungen.
Nur Turm h1 gewinnt in der Startstellung; nach König g4 gewinnt nur das sofortige Schlagen
auf h8. Der verlockende Fehlzug Turm e5 mit Schach steht samt vollständiger KN.6-Widerlegung
in der ersten Frage. Der Mattweg zeigt anschließend Königshilfe, Absperren und Randmatt.
Kurzfassung [1,2,7]. Keine unbelegte Geschichte, kein Verweis auf den fehlenden Musterkurs
m-spiess. Keine Shared Files geändert; KE.6 bleibt offen, TASKS.md unverändert.

Gezielte Tests: node tests/kurse-serie-b.test.mjs 17/17 grün, keine Skips.
Zusätzlicher Bretttest: König vor ungedecktem Turm; jede legale Antwort auf das Spießschach
räumt die h-Linie und erlaubt den Turmgewinn; das andere Schach auf e5 tut dies nicht;
die Felder b6, b7 und b8 sind beim Randmatt tatsächlich angegriffen.
node tools/kurs-pruef.mjs n-turm-spiess gut (17 Schritte, zwei Fragen), nur Merkspruch fehlt.
git diff --check grün. Browserdurchsicht durch zweimaliges Socket-EPERM auf 8995 blockiert.
Keine neuen Abhängigkeiten, keine GPU, keine Live-Aufrufe.

Spur-Gate (exakte Befehle im Worktree; STOCKFISH auf freigegebene lokale Engine):

- node --test tests/*.test.mjs: 172/187 Testdateien grün, 15 rot, keine Skips,
  177,9 Sekunden. Eigene Serie B grün. Log /tmp/ke-spiess-gate-tests.log.
- node tools/check.mjs: grün, 144 Lektionen, drei vorhandene Hinweise.
  Log /tmp/ke-spiess-gate-check.log.
- Alle 15 roten Dateien sind gegenüber main unverändert (Diff leer). Jede separat geprüft:
  kg-warnung einzeln 5/5 grün (bekannte fremde Zeitgrenze unter Last); die übrigen 14
  durch Sandbox blockiert: be-messung schreibgeschützter uv-Zwischenspeicher;
  kurs-film-bild, kurs-film, kurs-seite-browser listen EPERM; kurs-film-kern/-meta
  spawnSync git/ffmpeg EPERM; kurse-london, kurse-nachtrag, kurse-pilot-muster,
  kurse-serie-e-italienisch, kurse-serie-m und syntax spawnSync node EPERM.
  profil und varianten erwarten Unterprozess-Fehlermeldungen, erhalten leere Ausgabe;
  separate spawnSync-Node-Probe bestätigt error EPERM. Einzelprotokolle
  /tmp/ke-spiess-<Testdatei>.log.
- Bereitmeldung nach Sandbox-/Fremdbefund-Regel. Runner fährt volles Gate außerhalb
  der Sandbox; Browserabnahme bleibt offen.

Integrator: genau einen Merkspruch nach Sachkern unter „Sprüche“ schreiben, danach
kurse/index.json als Entwurf ergänzen (je ein Eintrag). Muster erst verknüpfen, wenn vorhanden.

## Runde 34 · Merge-Gate 5e00d33859 (30.12.)

Diese Runde behandelt nur die Merge-Notiz, keinen neuen Kurs. Ausgangspunkt: Branch ke,
HEAD d521368b. Im Runner-Log sind genau zwei Fehler ausgewiesen, beide in KG:
`kg-gegner` (langsamster Zug 1134 ms, Grenze 1000 ms) und `kg-warnung`
(langsamste Warnung 5526 ms, Grenze 300 ms). Beide Testdateien und ihre Module
sind gegenüber main unverändert. Änderungen daran liegen außerhalb der Spur KE.
Systemlast beim Nachprüfen: 86,57 / 81,05 / 75,25.

Prüfungen im Worktree, unveränderte Gate-Befehle:

- `node --test tests/*.test.mjs`: 173/187 Testdateien grün, 14 rot, keine Skips,
  163,9 Sekunden. Beide KG-Dateien und Serie B im vollständigen Lauf grün.
  Log: `/tmp/ke-unit-5e00d33859.log`.
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise;
  STOCKFISH auf `/home/benjamin_graf/.local/bin/stockfish` gesetzt.
  Log: `/tmp/ke-check-5e00d33859.log`.
- Eigene Tests zusätzlich direkt: `node tests/kurse-serie-b.test.mjs`, 17/17 grün,
  keine Skips. Log: `/tmp/ke-eigene-direkt-5e00d33859.log`.
- Die 14 roten Dateien entsprechen den bereits in Runde 33 dokumentierten
  Sandboxfehlern: be-messung, kurs-film-bild, kurs-film-kern, kurs-film-meta,
  kurs-film, kurs-seite-browser, kurse-london, kurse-nachtrag, kurse-pilot-muster,
  kurse-serie-e-italienisch, kurse-serie-m, profil, syntax und varianten.
  Aktuell erneut bestätigt: spawnSync node meldet EPERM; be-messung kann den
  uv-Zwischenspeicher nicht beschreiben; kurse-nachtrag direkt 25/26 grün,
  allein der Werkzeug-Unterprozess scheitert mit spawnSync /usr/bin/node EPERM.
  Logs: `/tmp/ke-be-direkt-5e00d33859.log`, `/tmp/ke-nachtrag-direkt-5e00d33859.log`.
  13 dieser Testdateien sind gegenüber main unverändert. Bei kurse-nachtrag
  enthält main zusätzlich einen KU-Test zu standNeu; die aktuelle rote Stelle
  betrifft den unveränderten Werkzeug-Unterprozess.
- Separater gemeinsamer KG-Lauf: Warnung grün, Gegner-Dateiprozess rot,
  `/tmp/ke-kg-5e00d33859.log`; zeigt die Schwankung gegenüber dem vollen Lauf.
  Gegner danach direkt ohne Dateiprozess-Kapselung: 12/12 grün, keine Skips,
  `/tmp/ke-kg-gegner-direkt-5e00d33859.log`.

Keine Kursdaten und keine Shared Files geändert. Keine neuen Abhängigkeiten.
Bereitmeldung nach Sandbox-/Fremdbefund-Regel: Der Runner muss das volle Gate
außerhalb der Sandbox erneut ausführen. Die fremden KG-Zeitgrenzen bleiben unter
wiring gemeldet; keine Grenzlockerung durch KE.

## Runde 35 · n-gedeckter-freibauer: Absicht vor dem Bau

Der Schüler soll erkennen: e4 deckt den Freibauern auf d5. Dieser Schutz gibt
dem König Zeit, zuerst den entfernten h-Bauern aufzuhalten. Danach hilft der
König den verbundenen Bauern von der anderen Seite. Nicht vorschnell d6 ziehen:
Auf d6 ist der Bauer nicht mehr durch e4 geschützt.
Schwarz hofft auf Ablenkung: Geht der weiße König sofort am Damenflügel vor,
läuft h4 über h3 und h2 zur Umwandlung. Die Startstellung zeigt genau diesen
Wettstreit; Ke3 und Ke2 gewinnen, Kc4 verliert laut lokalem Beleg.
Quelle ist ausschließlich die zum Planeintrag passende versionierte Offline-
Ablage n-gedeckter-freibauer.406dd025.json, 314 Stellungen, Baum 282 Stellungen.

### Ergebnis Runde 35

n-gedeckter-freibauer ist zur Lesung fertig: acht Teile, 24 Schritte, drei
Kartenfragen, 54 Stellungswerte aus der zum Plan passenden Offline-Ablage.
Vorführfolge, Bis zum Matt und Fehlzug folgen KN.6. Die Übung endet bei der
Umwandlung und nutzt den vollständigen Baum mit 282 Verteidigungsstellungen.
Die erste Frage akzeptiert beide Gewinnzüge (Ke3, Ke2); die weiteren Fragen
haben jeweils genau einen Gewinnzug. Kein Verweis auf das fehlende m-freibauer.

Der eigene Regressionstest prüft die Deckung von d5, das Aufhalten des h-Bauern,
die rechtzeitige Königshilfe vor d6, den Angriff auf e5, den Wartezug und das
Übungsende bei der Dame. Der Pakettest liest jetzt bevorzugt die zu KN.6
passende versionierte Ablage, mit Rückfall auf die bisherigen Serien-Dateien.
Es wurden keine neuen Belege abgerufen; alles stammt aus der lokalen Ablage.

Prüfungen im Worktree:

- `node tests/kurse-serie-b.test.mjs`: 18/18 grün, keine Skips.
  Log `/tmp/ke-gedeckt-eigene.log`.
- `node tools/kurs-pruef.mjs n-gedeckter-freibauer`: gut (24 Schritte, drei Fragen),
  nur erwarteter Hinweis auf den fehlenden Merkspruch. Log `/tmp/ke-gedeckt-pruef.log`.
- `node --test tests/*.test.mjs`: 174/188 Testdateien grün, 14 rot, keine Skips,
  177,9 Sekunden. Eigene Serie B auch im vollen Gate grün.
  Log `/tmp/ke-gedeckt-gate-tests.log`.
- `node tools/check.mjs` mit STOCKFISH=/home/benjamin_graf/.local/bin/stockfish:
  grün, 144 Lektionen, drei vorhandene Hinweise. Log `/tmp/ke-gedeckt-gate-check.log`.
- Die 14 roten Dateien sind derselbe Dateisatz wie in Runde 34: be-messung,
  kurs-film-bild, kurs-film-kern, kurs-film-meta, kurs-film, kurs-seite-browser,
  kurse-london, kurse-nachtrag, kurse-pilot-muster, kurse-serie-e-italienisch,
  kurse-serie-m, profil, syntax und varianten. Keine davon in dieser Runde geändert.
  13 sind gegenüber main unverändert; kurse-serie-e-italienisch ist auf main
  inzwischen weiterentwickelt. Aktuelle separate spawnSync-Node-Probe: EPERM.
  Fremde Tests gemäß Anweisung nicht erneut bearbeitet. Beide KG-Testdateien grün.
- Browserdurchsicht 390×800 offen: lokales Binden auf 127.0.0.1:8995 zweimal
  mit listen EPERM blockiert. Log `/tmp/ke-gedeckt-browser.log`.
- `git diff --check` grün. Keine neuen Abhängigkeiten, keine GPU, keine Live-Aufrufe.

Bereitmeldung nach ausdrücklicher Sandbox-Ausnahme. Runner muss das volle Gate
außerhalb der Sandbox ausführen. Integrator: genau einen Merkspruch nach dem
Sachkern unter „Sprüche“ schreiben und den Indexeintrag als Entwurf ergänzen
(je ein Eintrag). KE.6 bleibt offen; weitere Kurse fehlen. Nächste Scheibe:
n-turm-bauer mit der passenden versionierten Offline-Ablage.

## Runde 36 · n-turm-bauer: Absicht vor dem Bau

Der Schüler soll erkennen: Der entfernte eigene König braucht Zeit. Nur Turm f5
gewinnt; die fünfte Reihe trennt den schwarzen König vom Vormarsch seines
Bauern. Danach kommt der eigene König heran, und erst ohne gegnerische
Königsdeckung wird der Bauer geschlagen. Schwarz hofft, den Bauern mit seinem
König begleiten zu dürfen. Turm b1 sieht wie ein naheliegender Angriff auf den
Bauern aus, erlaubt aber König c5 und hält nur remis bei bester Gegenwehr.
Quelle ausschließlich serieDatei(planEintrag): n-turm-bauer.b72981c7.json,
310 Stellungen und ein Übungsbaum mit 283 Verteidigungsstellungen. Keine
Live-Abfragen. Hauptfolge einschließlich Matt bleibt genau wie im Plan.

### Ergebnis Runde 36

n-turm-bauer ist zur Lesung fertig: sieben Teile, 23 Schritte, zwei Kartenfragen,
34 Texte und 45 Stellungswerte aus der passenden Offline-Ablage. Hauptfolge
bis zum Matt und Fehlzug folgen KN.6. Die Übung spielt mit dem vollständigen
Baum (283 Verteidigungsstellungen) bis zum Matt. Kein historischer oder
Muster-Bezug ergänzt. Keine Shared Files geändert. KE.6 bleibt offen, weil
weitere Kurse fehlen.

Die erste Frage prüft die einzige gewinnende Reihensperre. Die zweite fragt
nach der Königshilfe und akzeptiert alle drei gewinnenden Königszüge. Die
Brettprüfung präzisiert die Grenze der Sperre: b5 unterbricht die Turmlinie,
also bleibt Schwarz der Umweg über a5. Der Text behauptet keine vollständige
Sperre bis zum a-Rand. Der Regressionstest prüft diesen Umweg, den gedeckten
Bauern nach dem verlockenden Turm b1, das sofortige Remis nach vorzeitigem
Schlagen auf b5, den später sicheren Bauerngewinn und die Mattstellung.

- Eigene Tests: `node tests/kurse-serie-b.test.mjs`: 19/19 grün, null Skips.
  Log `/tmp/ke-turm-bauer-direkt.log`.
- `node tools/kurs-pruef.mjs n-turm-bauer`: gut (23 Schritte, zwei Fragen), nur
  der erwartete fehlende Merkspruch. Log `/tmp/ke-turm-bauer-pruef.log`.
- `node tools/check.mjs` mit STOCKFISH=/home/benjamin_graf/.local/bin/stockfish:
  grün, 144 Lektionen, drei vorhandene Hinweise.
  Log `/tmp/ke-turm-bauer-gate-check.log`.
- Browserdurchsicht 390×800 durch zweimaliges Socket-EPERM auf 8995 blockiert;
  Log `/tmp/ke-turm-bauer-browser.log`. Separate Unterprozessprobe bestätigt
  `spawnSync /usr/bin/node EPERM`, Log `/tmp/ke-turm-bauer-sandbox.log`.
- Keine neuen Abhängigkeiten, keine GPU, keine Live-Aufrufe.

Integrator: genau einen Merkspruch nach dem Sachkern unter „Sprüche“ schreiben
und n-turm-bauer in kurse/index.json als Entwurf ergänzen (je ein Eintrag).
Nächste Scheibe: n-ungleiche-laeufer aus Plan und passender Offline-Ablage.
- Endgültiger isolierter Aufruf `node --test tests/kurse-serie-b.test.mjs`:
  grün (Testdatei 1/1, keine Skips). Log `/tmp/ke-turm-bauer-isoliert.log`.
  Der erste Gesamtlauf hatte den noch unkorrigierten a5-Test eingelesen;
  deshalb wurde das vollständige Gate mit dem endgültigen Stand neu gestartet.

Abschließendes Spur-Gate am endgültigen Stand:

- `node --test tests/*.test.mjs`: 175/190 Testdateien grün, 15 rot, keine
  Skips, 230,2 Sekunden. Eigene Serie B auch hier grün (39,3 Sekunden).
  Log `/tmp/ke-turm-bauer-gate-final.log`.
- Rote fremde Dateien: be-messung, kurs-film-bild, kurs-film-kern,
  kurs-film-meta, kurs-film, kurs-seite-browser, kurse-london, kurse-nachtrag,
  kurse-pilot-muster, kurse-serie-e-italienisch, kurse-serie-m,
  kurse-ton-adresse, profil, syntax, varianten. Keine davon wurde geändert;
  der Vergleich dieser Dateien gegen main ist leer. Die ersten 14 bekannten
  Sandboxfälle aus Runde 35 sind erneut dabei, zusätzlich kurse-ton-adresse.
  Fremde Fehler gemäß Antwort ke-liefern nicht weiter untersucht. Bestätigte
  aktuelle Sandbox-Sperren: spawnSync EPERM und zweimal listen EPERM.
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise.
- `git diff --check`: grün.

Bereitmeldung nach Sandbox-/Fremdbefund-Regel. Das vollständige Gate und die
Browserdurchsicht müssen außerhalb dieser Sandbox bestätigt werden. Der
Commit-Auftrag enthält nur die zwei Kursdateien, den eigenen Pakettest und
die Spurübergabe. Der Runner committet und trägt die SHA ein. Kein eigener
Commit, Merge, Push oder Veröffentlichung.

## Runde 37 · n-ungleiche-laeufer: Absicht vor dem Bau

Weiß soll die Aufgaben verteilen: Der König hält den b-Bauern auf, der
weißfeldrige Läufer bewacht das Umwandlungsfeld d1 des anderen Bauern.
Der schwarze Läufer läuft auf schwarzen Feldern und kann den weißen Läufer
auf d1 nicht vertreiben. Schwarz hofft, Weiß mit dem Vormarsch des d-Bauern
von dieser Aufgabenteilung abzubringen. König a4 verliert nach König c4;
der Läufer darf nicht ungedeckt neben den schwarzen König ziehen.
Alle haltenden Antworten kommen in ok; kein allein richtiger Zug wird
behauptet. Die Hauptfolge endet durch dreifache Wiederholung, nicht durch
eine bloße Behauptung, Schwarz könne nichts mehr versuchen.

Quelle ausschließlich die passende Offline-Ablage aus serieDatei(planEintrag):
/tmp/schachcoach-kurse/tb/serie/n-ungleiche-laeufer.5afd4f90.json,
45 Stellungen und 36 Verteidigungsstellungen. Keine Live-Abfragen.


### Ergebnis Runde 37

n-ungleiche-laeufer ist zur Lesung fertig: sechs Teile, 15 Schritte, zwei
Kartenfragen, 41 Texte und 29 Offline-Stellungswerte. Hauptfolge genau KN.6,
Übung mit dem vollständigen Baum (36 Verteidigungsstellungen), Ziel remis.
Alle haltenden Antworten sind ausdrücklich angenommen. Kein Musterverweis
auf die fehlenden m-festung/m-blockade, keine unbelegte historische Szene.
Keine Shared Files geändert. KE.6 bleibt offen; weitere Kurse fehlen.

Die eigene Brettprüfung verifiziert die zwei Aufgaben, den versperrten
Rückweg nach König a4 und König c4, den sofortigen Läuferverlust auf d5,
die echte Blockade auf d1, das Schlagen jeder Umwandlungsfigur von c2 aus
und das Remis genau am letzten Halbzug durch dreifache Wiederholung.

- Eigene Pakettests: `node tests/kurse-serie-b.test.mjs`: 20/20 grün,
  null Skips. Log `/tmp/ke-ungleiche-direkt.log`.
- `node tools/kurs-pruef.mjs n-ungleiche-laeufer`: gut (15 Schritte,
  zwei Fragen); einziger Hinweis ist der noch fehlende Merkspruch.
  Log `/tmp/ke-ungleiche-pruef.log`.
- Browserdurchsicht auf Port 8995 durch zweimaliges Socket-EPERM blockiert.
  Log `/tmp/ke-ungleiche-browser.log`. Außerhalb der Sandbox nachholen.
- Keine neuen Abhängigkeiten, keine GPU, keine Live-Aufrufe.

Integrator: genau einen Merkspruch nach dem Sachkern unter „Sprüche“ schreiben
und n-ungleiche-laeufer in kurse/index.json als Entwurf ergänzen (je ein Eintrag).
Neue Texte danach im üblichen Stimm-Lauf nachvertonen. Nächste Scheibe:
n-turm-abtausch-freibauer aus Plan und passender Offline-Ablage.

Abschließendes Spur-Gate am endgültigen Stand:

- `node --test tests/*.test.mjs`: 175/190 Testdateien grün, 15 rot,
  null Skips, 193,3 Sekunden. Eigene Serie B auch hier grün.
  Log `/tmp/ke-ungleiche-gate-tests.log`. Genau dieselben 15 fremden
  Fehlerdateien wie Runde 36; alle gegenüber main unverändert.
  Gemäß ke-liefern nicht weiter untersucht und nicht einzeln erneut gemeldet.
- `node tools/check.mjs` mit STOCKFISH=/home/benjamin_graf/.local/bin/stockfish:
  grün, 144 Lektionen, drei vorhandene Hinweise.
  Log `/tmp/ke-ungleiche-gate-check.log`.
- Separate aktuelle Unterprozessprobe bestätigt `spawnSync /usr/bin/node EPERM`.
  Log `/tmp/ke-ungleiche-sandbox.log`.
- `git diff --check`: grün.

Bereitmeldung nach Sandbox-/Fremdbefund-Regel. Runner bitte das vollständige
Gate und die Browserdurchsicht außerhalb der Sandbox bestätigen. Der
Commit-Auftrag enthält nur die zwei neuen Kursdateien, den eigenen Pakettest
und die Spurübergabe. Kein eigener Commit, Merge, Push oder Veröffentlichung.

## Runde 38 · n-turm-abtausch-freibauer (30.12., x3)

- Absicht des Schülers: vor dem Vormarsch den ungedeckten Turm sichern, durch den Tausch vereinfachen und mit König f7 beide Felder vor dem Bauern kontrollieren.
- Hoffnung des Gegners: sofort e7 erlaubt den Turmgewinn; nach dem Tausch hält voreiliges e7+ nur remis.

- Fertig: 13 Schritte, zwei Kartenfragen, 28 Tablebase-Werte, 188 Verteidigungsstellungen. Folge und Mattteil unverändert aus KN.6. Kein Musterverweis auf einen fehlenden Musterkurs, keine unbelegte historische Szene.
- Eigene Paketprüfung: 21/21, kein Skip (`/tmp/ke-eigen-direkt.log`); kurs-pruef gut, nur der erwartete fehlende Merkspruch.
- Browserdurchsicht 390×800 blockiert: Socket 127.0.0.1:8995 zweimal PermissionError EPERM (`/tmp/ke-server.log`). Keine andere Adresse/kein anderer Port verwendet.

### Sprüche

- n-turm-abtausch-freibauer: Sachkern: Vor dem Bauernvormarsch den angegriffenen Turm tauschen; danach König f7 vor dem Bauern, erst dann umwandeln. Der Tausch ist ein einfacher Lehrweg, nicht der einzige oder schnellste Gewinnzug.

- Spur-Gate exakt ausgeführt: `node --test tests/*.test.mjs` → 174/190 Testdateien grün, 16 fremde Testdateien rot; `node tools/check.mjs` → grün, 144 Lektionen, drei vorhandene Hinweise. Vollständige Protokolle `/tmp/ke-gate-tests.log`, `/tmp/ke-gate-check.log`.
- Sandbox einzeln bestätigt: be-messung kann den uv-Cache nicht beschreiben (Read-only file system); kurs-film-bild scheitert an listen EPERM; kurse-london und syntax an spawnSync /usr/bin/node EPERM. profil und varianten bekommen aus spawnSync leere Ausgaben. Eigener Pakettest nach der letzten Textkorrektur erneut 21/21 ohne Skip (`/tmp/ke-final-eigen.log`). Die 16 roten Dateien sind unverändert; der neue Kurs ist noch nicht im Index. Bereit nach Sandbox-/Fremdbefund-Regel; Runner muss das volle Gate außerhalb der Sandbox ausführen. Ein versehentlich parallel gestarteter zweiter Gate-Lauf wurde abgebrochen, nicht als Ergebnis gewertet.
- KE.6 bleibt offen: n-springergabel-turm ist ausdrücklich gesperrt. Kein Haken in TASKS.md geändert, keine Shared Files geändert.

## Runden 39 bis 49 · Leerlauf (30.12., x3)

- Elf Runden ohne Arbeit: n-springergabel-turm galt als gesperrt. Das ging auf ke-tempo1 (06:42) zurück; ke-weiter4 (07:06, „Freigabe trotz ke-tempo1“) und ke-philidor8 (10:12, „Nicht warten … weiter nach Rang“) hatten die Sperre bereits aufgehoben.

## Runde 50 · n-springergabel-turm (KE.6, c1, 30.12.)

Absicht des Schülers: Ein Springerzug gibt Schach und greift zugleich den Turm an (Gabel); danach zählt nicht der Springer, sondern die Ecke vor dem Randbauern. Dein König sperrt den Weg dorthin, der Bauer läuft. Hoffnung des Gegners: den Springer zurückschlagen und mit dem König rechtzeitig in die Ecke a8 kommen (Randbauer, remis).

- `kurse/n-springergabel-turm.json` (+ `.wert.json`, 33 Werte aus tb/serie/n-springergabel-turm.json, offline): sieben Teile, zwei Kartenfragen, Hauptfilm genau die KN.6-Folge (17 Halbzüge bis zur Umwandlung), Bis zum Matt (14 Halbzüge, Stufe 1600) in zwei Schritten.
- Frage 1 an der Startstellung: nur Nf6+ gewinnt (alle 14 anderen Züge remis); Fehlzug a4 mit KN.6-Widerlegung (Turm hinter den Bauern). Frage 2 nach Nxg8 Kf7: Ke5 ist der kürzeste Gewinn, alle Züge außer Ne7 gewinnen („gewinnt noch, aber langsamer“), Ne7 remis (Kxe7, König nah an a8). Bei Nxg8 keine Frage, weil dort sieben weitere Züge gewinnen.
- muster m-gabel (liegt auf main) an Kurs und Frage 1. Übung: ziel umwandlung, Baum aus der Ablage. Kurzfassung [1,2,3,6].
- Test: n-springergabel-turm in IDS von tests/kurse-serie-b.test.mjs, dazu ein eigener Test (Gabel, Turm hinter dem Bauern nach a4, Springer hängt, Ne7 schlagbar, c7/d7 versperrt, Zuglisten der Ablage).
- `node tools/kurs-pruef.mjs n-springergabel-turm`: gut (18 Schritte, 2 Fragen), nur Merkspruch fehlt.
- Gate: `node --test tests/*.test.mjs` 1989 bestanden, 0 Fehler, 1 übersprungen; `node tools/check.mjs` grün (144 Lektionen, drei bekannte Hinweise).
- KE.6 in TASKS.md abgehakt (alle zehn Kennungen liegen vor). Keine Shared Files sonst, keine Live-Aufrufe.
- Nachbesserung nach Gegenlesen (eigener Commit): Tipp zu Frage 1 widersprach dem folgenden Schritt (Kg7 deckt den Turm); Teil 5 sprach vom Quadrat und vom Hinterherjagen, beides falsch begründet (Kg6 entfernt sich vom Bauern, entscheidend ist der König auf d6); Kf7-Schritt sagt jetzt, warum Schwarz nicht sofort schlägt (verliert schneller, f7 näher an a8); Randbauer-Satz auf den Fall ohne Springer beschränkt. Kurzfassung 407 Wörter (n-halten nach Kürzung 513), bleibt [1,2,3,6]. Gate danach erneut: 1990 bestanden, 0 Fehler; check grün.


## Runde 54 · Lesebefund n-bauernrennen (30.12., Konto x2)

Absicht des Schülers: Schritte bis zur Dame zählen und prüfen, ob sie den gegnerischen Bauern aufhalten kann. Hoffnung des Gegners: zuerst umwandeln oder trotz der weißen Dame mit dem h-Bauern durchkommen.

- Genau eine Scheibe: alle MUSS aus ke-les-n-bauernrennen umgesetzt. Keine neue Antwort auf ke-abtausch13; der bereits abgebrochene fremde Merge-Konflikt bleibt offen, ohne diese unabhängige Scheibe zu blockieren.
- Frage bei a7 gegen h4: Ka2, Kb2 und Kb1 als ok mit je eigenem Grund ergänzt. Die Offline-Ablage bestätigt alle drei als Gewinn; Ka2 und Kb2 haben wie a8=D DTM 22, Kb1 DTM 24. Keine Behauptung, sie seien alle langsamer. Drei zugehörige Stellungswerte aus der vorhandenen Ablage ergänzt (jetzt 34). sonst behandelt nur die bereits benannten Unterverwandlungen.
- Zwei Lehrsätze berichtigt: Ein Zug Vorsprung genügt nicht immer; die Dame muss den anderen Bauern auch aufhalten können. In „Was du mitnimmst“ entscheidet kein beliebiges Schach mehr das Rennen; stattdessen wird das Aufhalten des Bauern geprüft. Hauptfolge, Kurzfassung [1,2,3,4], Übungsbaum und Mattteil unverändert.
- KANN-Aufteilung des ersten Matt-Schritts nicht übernommen: Der Mattteil enthält bereits zwei Zugschritte plus Schlusssatz, also die in Paket A erlaubten drei Einträge. Keine Shared Files geändert. Geänderte feste Texte müssen vom Integrator nachvertont werden.
- Regressionstest in tests/kurse-serie-b.test.mjs: m + ok entspricht genau allen Gewinnzügen der Ablage; jeder zusätzliche Zug besitzt einen Gewinnwert und einen eigenen Grund; m + ok + w deckt alle legalen Züge dieser Stellung ab.
- Eigene Testdateien (Paket A und B) separat sowie im Gesamtgate grün, kein Skip. Kursprüfung: gut (18 Schritte, zwei Fragen). `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise.
- Genau vorgegebenes Vollgate `node --test tests/*.test.mjs`: 177/194 Testdateien grün, 17 fremde Dateien rot, kein Skip. Alle roten Testdateien gegenüber main unverändert. Separate Unterprozessprobe bestätigt `spawnSync /usr/bin/node EPERM`; keine fremden Fehler weiter untersucht. Bereit nach Sandbox-/Fremdbefund-Regel; Runner muss das volle Gate außerhalb der Sandbox bestätigen.
- Logs: /tmp/ke-r54-eigen.log, /tmp/ke-r54-gate.log, /tmp/ke-r54-check.log, /tmp/ke-r54-kurs.log. Keine Live-Aufrufe, keine GPU, kein eigener Commit.


## Runde 56 · n-turm-abschneiden: Absicht vor dem Bau

Absicht des Schülers: Den schwarzen König mit einer Turmsperre vom Freibauern fernhalten, dann den eigenen König und den Bauern vorbringen. Hoffnung des Gegners: Den weißen König mit Schachs vertreiben und den ungeschützten Bauern angreifen. Die zweite Frage entsteht nach Turm e2: Der Bauer e6 braucht Deckung, König f7 gibt sie von vorn. König f6, König f5 und Turm d6 gewinnen ebenfalls und werden als Alternativen erklärt. Ausschließlich Plan und vorhandene Offline-Belege; keine Live-Aufrufe.

- Keine neue Freigabe auf ke-abtausch13; die alte Startstellung liegt weiter auf main. Den bereits abgebrochenen Merge nicht wiederholt. Stattdessen nächster unabhängiger Kurs nach Rang gemäß dem bisherigen nächsten Schritt. TASKS.md unverändert, KE.6 ist bereits abgehakt.
- n-turm-abschneiden: 17 Schritte, zwei Kartenfragen, 58 Tablebase-Werte, vollständiger Übungsbaum mit 292 Verteidigungsstellungen. Folge, bisMatt, Fehler und Baum ausschließlich aus Plan/Offline-Ablage (`n-turm-abschneiden.c9e9adfe.json`, über `serieDatei` aufgelöst). Hauptfilm endet mit e8=D; Matt als Vertiefung mit zwei Zugschritten und Schlusssatz. Die Dame darf beim anschließenden Turmtausch fallen: Der König schlägt zurück.
- Alle Gewinnalternativen der Fragen erklärt: am Anfang König f6; bei der Deckung von e6 König f6, König f5 und Turm d6. Neuer Test prüft die komplette Sperre auf der d-Linie, die Schachs der Widerlegung, die fehlende/erneuerte Deckung auf e6 und den Rücktausch nach der Umwandlung. Die gemeinsamen Serienprüfungen prüfen zusätzlich Werte, Herkunft, Vollständigkeit der Antworten, Folge und Übungsbaum gegen die Ablage.
- Formprüfung `node tools/kurs-pruef.mjs n-turm-abschneiden`: gut, nur erwarteter fehlender Merkspruch. Paket-B-Prüfung direkt und mit `node --test tests/kurse-serie-b.test.mjs`: 24/24, kein Skip (`/tmp/ke-abschneiden-direkt2.log`, `/tmp/ke-abschneiden-eigen2.log`). `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise (`/tmp/ke-abschneiden-check.log`). `git diff --check`: grün.
- Browserdurchsicht auf Port 8995 zweimal schon am Server-Socket durch PermissionError EPERM blockiert (`/tmp/ke-abschneiden-server.log`, `/tmp/ke-abschneiden-server2.log`). Kein anderer Port, keine Live-Aufrufe, keine GPU.

- Exaktes Spur-Gate auf dem endgültigen Stand: `node --test tests/*.test.mjs` → 177/194 Testdateien grün, 17 rot, kein Skip, 207,3 s (`/tmp/ke-abschneiden-gate2.log`). Eigene Paket-B-Datei grün. Alle 17 roten Dateien sind gegenüber main unverändert. Separate Einzelprüfungen bestätigen `spawnSync /usr/bin/node EPERM` (syntax und kurse-nachtrag) sowie den schreibgeschützten uv-Cache (be-messung). Keine Behauptung, alle übrigen Fehler seien einzeln als Sandboxursache nachgewiesen. Keine fremden Dateien geändert. Bereit nach Sandbox-/Fremdbefund-Regel; Runner muss das volle Gate außerhalb der Sandbox bestätigen.
- Rote fremde Testdateien: be-messung.test.mjs, kurs-film-bild.test.mjs, kurs-film-kern.test.mjs, kurs-film-meta.test.mjs, kurs-film-reihe.test.mjs, kurs-film.test.mjs, kurs-seite-browser.test.mjs, kurse-london.test.mjs, kurse-nachtrag.test.mjs, kurse-pilot-muster.test.mjs, kurse-serie-e-caro-kann.test.mjs, kurse-serie-e-italienisch.test.mjs, kurse-serie-m.test.mjs, kurse-ton-adresse.test.mjs, profil.test.mjs, syntax.test.mjs, varianten.test.mjs.
- Runner-Auftrag: `handoff/lanes/ke.commit.json` mit `ready:true`; Beiblatt `ready:null` bis zur SHA des Runners. Kein eigener Commit, kein Merge, keine Veröffentlichung.

### Sprüche · Runde 56

n-turm-abschneiden: Sachkern: Der Turm hält den gegnerischen König vom Freibauern fern. Der eigene König begleitet und deckt den Bauern, bis er umwandelt. Vorschlag: Den König sperrt der Turm, den Bauern führt der König.

## Runde 55 · n-turm-aktiver-koenig (30.12., Konto x2)

Absicht vor dem Schreiben: Den König vor den Freibauern holen und beim Ausweichen vor Turmschachs nahe beim Bauern bleiben. Hoffnung des Gegners: Den Bauern von hinten blockieren und seinen Begleiter durch Schachs vertreiben. Der erste Bauernzug f5 gewinnt ebenso schnell wie König f6; der Kurs behauptet deshalb keinen einzigen Gewinnzug.

- Keine neue Antwort auf ke-abtausch13; die schon gemeldeten Konflikte in den fremden Übergabedateien bleiben ohne neue Freigabe unangetastet. Startstellung von n-turm-abtausch-freibauer auf main weiter die alte. Stattdessen nächster Kurs nach Rang gemäß dem bisherigen nächsten Schritt.
- n-turm-aktiver-koenig: 22 Schritte, zwei Kartenfragen, 66 Tablebase-Werte, vollständiger Übungsbaum mit 338 Verteidigungsstellungen. Folge, bisMatt, Fehler und Baum ausschließlich aus Plan/Offline-Ablage (n-turm-aktiver-koenig.8c5545ac.json). Hauptfilm endet mit f8=D+, Matt nur als Vertiefung mit zwei Zugschritten und Schlusssatz. Alle Gewinnalternativen der Fragen sind aufgenommen: f5 am Anfang, König f5 bei der Schachabwehr auf g6.
- Formprüfung `node tools/kurs-pruef.mjs n-turm-aktiver-koenig`: gut, nur erwarteter fehlender Merkspruch. Keine Shared Files geändert. Keine Live-Aufrufe, keine GPU.
- Browserdurchsicht 390×800 auf Port 8995 nicht möglich: Serverstart zweimal PermissionError EPERM (`/tmp/ke-aktiv-server.log`, `/tmp/ke-aktiv-server2.log`). Keine andere Adresse/kein anderer Port.
- Eigene Paket-B-Prüfung direkt: 23/23, kein Skip (`/tmp/ke-aktiv-direkt.log`); zusätzlich `node --test tests/kurse-serie-b.test.mjs` grün. `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise (`/tmp/ke-aktiv-check.log`). Unterprozessprobe bestätigt `spawnSync`-Fehler EPERM. Volles Testgate `node --test tests/*.test.mjs`: 177/194 Testdateien grün, 17 rot, kein Skip (`/tmp/ke-aktiv-gate.log`, Laufzeit 188 s). Alle 17 roten Dateien sind gegenüber main unverändert. Separate Direktläufe bestätigen Sandboxursachen: syntax `spawnSync /usr/bin/node EPERM`, be-messung Schreibsperre des uv-Caches, kurs-film-bild `listen EPERM` (`/tmp/ke-aktiv-syntax.log`, `/tmp/ke-aktiv-be.log`, `/tmp/ke-aktiv-bild.log`). Kein eigener Fehler offen. Bereit nach Sandbox-/Fremdbefund-Regel; Runner muss das volle Gate außerhalb der Sandbox bestätigen.

### Sprüche · Runde 55

n-turm-aktiver-koenig: Sachkern: Der König begleitet den Freibauern und bleibt auch beim Ausweichen vor Turmschachs in seiner Nähe. Vorschlag: Bleib beim Bauern, auch im Schach.

- Rote fremde Testdateien im vollen Gate: be-messung.test.mjs, kurs-film-bild.test.mjs, kurs-film-kern.test.mjs, kurs-film-meta.test.mjs, kurs-film-reihe.test.mjs, kurs-film.test.mjs, kurs-seite-browser.test.mjs, kurse-london.test.mjs, kurse-nachtrag.test.mjs, kurse-pilot-muster.test.mjs, kurse-serie-e-caro-kann.test.mjs, kurse-serie-e-italienisch.test.mjs, kurse-serie-m.test.mjs, kurse-ton-adresse.test.mjs, profil.test.mjs, syntax.test.mjs, varianten.test.mjs.
- Runner-Auftrag: `handoff/lanes/ke.commit.json` mit `ready:true`; keine eigene SHA gesetzt, kein eigener Commit/Merge, keine Veröffentlichung. TASKS.md unverändert, KE.6 ist bereits abgehakt.

## Runde 59 · Absicht vor dem Schreiben (Konto x1)

- Schülerabsicht: Mit dem König über d4 und e5 an die blockierten Bauern gelangen. Die entfernte Opposition auf der d-Linie zwingt Schwarz zuerst zum Ziehen; nach dem Bauerngewinn den f-Bauern decken und mit dem h-Bauern einen zweiten Freibauern schaffen.
- Gegnerhoffnung: Schwarz hofft auf einen Königsschritt zurück oder einen zu frühen Vorstoß des f-Bauern. Dann kommt sein König vor den Bauern oder schlägt ihn, und der Gewinn ist weg. Nur vorhandene KN.6-Belege, keine neuen Abfragen.
- n-randbauer weiterhin zurückgestellt: tests/kurse-serie-a.test.mjs verlangt unverändert mindestens 25 Werte und zehn T-Halbzüge; der Befund ist bereits beim Integrator.

- Ergebnis Runde 59: `kurse/n-ferne-opposition.json` und `.wert.json`, fünf Teile, 24 Schritte, vier Kartenfragen. Hauptfolge 29 Halbzüge bis Umwandlung, Matt-Vertiefung acht Halbzüge und zwei Sätze mit Schlusssatz, Kurzfassung [1,2,4]. Alle drei KN.6-Fehlzüge mit belegtem Widerlegungspräfix; alle gewinnenden Alternativen in ok. Übungsbaum mit 220 Verteidigungsstellungen unverändert aus `serieDatei(planEintrag)` übernommen; 46 Werte ausschließlich aus der vorhandenen Ablage auf Weiß umgerechnet (Erzeuger `/tmp/ke-r59/bauen.mjs`). Kein noch fehlender Musterkurs verlinkt; keine unbelegte historische Szene.
- Zwei neue Tests: entfernte Opposition mit drei freien Zwischenfeldern, seitlicher Bauerngewinn, Deckung von f4/f6, zweiter Freibauer, früher f-Vorstoß nur remis, spätes Schach erlaubt das Schlagen mit anschließender Umwandlung des anderen Bauern, zwei Damen und Matt; Übung endet mit der ersten Umwandlung. Eigener Offline-Abgleich prüft alle Gewinnzüge, jeden Wert inklusive DTZ/DTM, alle drei Fehlzüge, Folge, Mattfolge, Herkunft T und den ganzen Baum gegen KN.6. Beide neuen Tests ohne Skip bestanden. Paket-B-Datei direkt 26 bestanden, 0 Fehler, vier bestehende Sammelprüfungen wegen unvollständiger externer Ablage übersprungen; `node --test tests/kurse-serie-b.test.mjs` auf korrigiertem Stand grün (Datei-Isolationsbericht 1/1; `/tmp/ke-r59/eigene-final.log`).
- Kursprüfung grün, einziger Hinweis fehlender Merkspruch (`/tmp/ke-r59/kurs-final.log`). `node tools/check.mjs` grün: 144 Lektionen, drei bestehende Hinweise (`/tmp/ke-r59/gate-check.log`). `git diff --check` ohne Befund. Keine Shared Files und keine TASKS-Haken geändert: KE.6 ist bereits abgehakt.
- Browserdurchsicht 390×800 auf Port 8995 blockiert: lokaler HTTP-Server zweimal mit `PermissionError: [Errno 1] Operation not permitted` am Server-Socket gescheitert. Logs `/tmp/ke-r59/server.log` und `server-wiederholung.log`. Integrator/Runner: jede Frage einmal richtig und falsch außerhalb der Sandbox prüfen.
- Erster Vollgate-Lauf noch mit dem inzwischen korrigierten neuen Bretttest: 177/196 Testdateien bestanden; deshalb auf endgültigem Stand erneut gestartet (`/tmp/ke-r59/gate-tests-final.log`). Eigene Datei separat bereits grün. Unabhängiger Sandbox-Beleg `/tmp/ke-r59/sandbox-beleg.log`: `spawnSync node/git` liefert `error.code EPERM`; `be-messung-direkt.log` bestätigt schreibgeschützten uv-Cache. Keine fremden Tests geändert.

### Sprüche · Runde 59

n-ferne-opposition: Sachkern: Auch mit drei Zwischenfeldern zwingt die Opposition den anderen König zum Ziehen; nach dem Eindringen beide Freibauern nutzen und den vorgerückten Bauern gedeckt lassen. Vorschlag: König voraus, Bauern gedeckt: Zwei Freibauern bringen den Sieg.

- Abschluss Vollgate auf endgültigem Stand: 178/196 Testdateien bestanden, 18 fehlgeschlagen (Datei-Isolationsbericht, keine Behauptung über 196 Einzeltests). Eigene Paket-B-Datei darin grün. Die 18 fehlgeschlagenen Dateien sind exakt dieselben wie in Runde 58, keine davon in dieser Runde geändert. Deren einzeln bestätigte Sandboxbefunde sind im vorigen Rundeneintrag dokumentiert; in dieser Runde Kindprozess-EPERM und schreibgeschützter uv-Cache nochmals separat bestätigt. Log `/tmp/ke-r59/gate-tests-final.log`. Keine fremden Tests nachgebessert. Bereitmeldung nach ausdrücklicher Sandbox-Ausnahme; der Runner muss das volle Gate und die Browserdurchsicht außerhalb der Sandbox durchführen.
- Runner-Auftrag: `feat(ke): Kurs zur entfernten Opposition ergänzen`. Beiblatt `ready:null`, Commit-Auftrag `ready:true`; ausschließlich der Runner setzt die SHA. Keine neuen Abhängigkeiten.

## Runde 60 · Absicht vor dem Schreiben (Konto x1)

- Schülerabsicht: König und Dame auf derselben Diagonale erkennen. Erst mit der Dame Schach geben, dann die dahinter stehende Dame schlagen. Beide Gewinnzüge, Dame b2 und Dame c3, gelten; der Bauer wartet.
- Gegnerhoffnung: Schwarz hofft auf den verlockenden Bauernzug nach g7. Dann schlägt seine Dame den Bauern, und der Gewinn ist weg. Nach dem Damengewinn darf der Bauer fallen: Dame und König setzen auch ohne ihn matt.
- n-randbauer weiterhin blockiert durch unveränderte Gewinn-/Mindestlängen-Annahmen im fremden Serie-A-Test. Keine fremden Tests ändern. Für n-dame-spiess liegen Folge, Fehlzug und 225 Baumstellungen offline vor; keine Live-Abfragen.


### Sprüche · Runde 60

n-dame-spiess: Sachkern: Ein Damenschach auf der Diagonale zwingt den König vor seiner Dame zum Weichen. Danach fällt die Dame; ein Bauernzug davor verpasst den Gewinn. Vorschlag: Erst den König jagen, dann die Dame schlagen.

- Ergebnis Runde 60: neuer Entwurf n-dame-spiess, vier Teile, elf Schritte, zwei Kartenfragen, 24 Werte und 225 Verteidigungsstellungen. Folge und Übungsbaum unverändert aus KN.6; Kurzfassung [1,2,4]. Beide gewinnenden Schachs der ersten Frage zugelassen, nur der Damenschlag gewinnt bei der zweiten Frage. Der Kurs nennt keine unbelegte historische Herkunft.
- Zwei neue Tests: Beide Spieße gewinnen gegen jede legale Antwort des Königs die Dame; der Fehlzug g7 lässt beide Damen auf dem Brett. Der verlorene eigene Bauer hindert das abschließende Matt nicht; die Übung läuft bis Matt. Zweiter Test gleicht jeden Wert einschließlich DTZ/DTM, alle Gewinnantworten, Herkunft T, Widerlegungspräfix und Baum mit der Offline-Ablage ab. Beide ohne Skip bestanden.
- Eigene Datei direkt: 28 bestanden, 0 Fehler, vier bestehende Sammelprüfungen wegen unvollständiger externer Belege übersprungen; node --test tests/kurse-serie-b.test.mjs ebenfalls grün. Logs /tmp/ke-r60/eigene-direkt.log und eigene.log. Kursprüfung gut, nur fehlender Merkspruch (/tmp/ke-r60/kurs.log). node tools/check.mjs grün, 144 Lektionen und drei bestehende Hinweise (/tmp/ke-r60/gate-check.log).
- Browser auf Port 8995 zweimal schon beim Server-Socket mit PermissionError EPERM blockiert (/tmp/ke-r60/server.log und server-wiederholung.log). Runner/Integrator: bei 390×800 jede Frage einmal richtig und falsch prüfen. Kindprozessprobe bestätigt separat spawnSync EPERM.
- Grenze KN/KU: Die gegebene Folge enthält das gesamte Damenmatt, bisMatt fehlt. Hauptfilm deshalb unverändert alle 21 Halbzüge, keine erfundene Trennung. Für freiwilliges Matt nach dem Damengewinn muss KN folge/bisMatt trennen und KU belegten Materialgewinn als Kern-Ende zulassen (bestehender Befund wie n-turm-spiess/n-turm-bauer). Bis dahin ist die abweichende Form ausdrücklich Entwurf und unter wiring gemeldet. Keine Shared Files, keine TASKS-Haken geändert; KE.6 ist bereits abgehakt. Alle Texte neu für Nachvertonung.

- Exaktes Spur-Gate Runde 60: `node --test tests/*.test.mjs` abgeschlossen, 179/197 Testdateien bestanden, 18 fehlgeschlagen, 148,0 s, kein Skip im Datei-Isolationsbericht. Eigene Paket-B-Datei darin grün. Log `/tmp/ke-r60/gate-tests.log`. Die 18 fremden Fehlerdateien entsprechen der Liste aus Runde 59; keine davon in dieser Runde geändert. Fremde Fehler gemäß Integratoranweisung nicht erneut untersucht. `node tools/check.mjs` separat grün. Bereitmeldung nach Sandbox-/Fremdbefund-Regel; Runner muss das volle Gate und die Browserdurchsicht außerhalb der Sandbox bestätigen.
- Fremde rote Dateien: be-messung.test.mjs, kurs-film-bild.test.mjs, kurs-film-kern.test.mjs, kurs-film-meta.test.mjs, kurs-film-reihe.test.mjs, kurs-film.test.mjs, kurs-seite-browser.test.mjs, kurse-london.test.mjs, kurse-nachtrag.test.mjs, kurse-pilot-muster.test.mjs, kurse-serie-e-beschleunigter-drache.test.mjs, kurse-serie-e-caro-kann.test.mjs, kurse-serie-e-italienisch.test.mjs, kurse-serie-m.test.mjs, kurse-ton-adresse.test.mjs, profil.test.mjs, syntax.test.mjs, varianten.test.mjs.
- Runner-Auftrag: `feat(ke): Endspielkurs zum Damenspieß ergänzen`. Keine eigenen Commits, kein Merge, keine Veröffentlichung. Keine neuen Abhängigkeiten.


## Runde 61 · Absicht vor dem Schreiben (Konto x1)

- Schülerabsicht: Mit Schwarz das Turmendspiel remis halten. Der König geht rechts vom e-Bauern auf die kurze Seite; der Turm bleibt links auf der langen Seite und gibt mit Abstand seitliche Schachs. König und Turm brauchen dafür getrennte Seiten des Bauern.
- Gegnerhoffnung: Weiß hofft auf den Königszug nach d8 auf die lange Seite oder auf einen stillen Turmzug nach e1 statt des nötigen Schachs. Dann gewinnt Weiß. Die Vorführfolge zeigt haltende Antworten und endet mit dreifacher Stellungswiederholung; ausschließlich vorhandene KN.6-Belege.
- n-randbauer weiterhin zurückgestellt: Der fremde Serie-A-Test verlangt Gewinnantworten sowie mindestens 25 Werte und zehn T-Halbzüge. Keine fremden Tests ändern.


### Sprüche · Runde 61

n-kurze-seite: Sachkern: Der König verteidigt auf der kurzen Seite des Bauern. Der Turm braucht auf der langen Seite Abstand für seitliche Schachs; ein stiller Zug kann das Remis verlieren. Vorschlag: König kurz, Turm mit Weite: Schachs von der langen Seite.

- Ergebnis Runde 61: neuer Entwurf `kurse/n-kurze-seite.json` und `.wert.json`, vier Teile, 13 Schritte, zwei Kartenfragen, 13 verschiedene bewertete Stellungen. Die 14 Halbzüge und der Übungsbaum mit sieben Verteidigungsstellungen stammen unverändert aus `serieDatei(planEintrag)`; wiederholte Stellungen bekommen keinen erfundenen zweiten Wert. Kurzfassung [1,2,4]. Kein Mattteil im Remiskurs. Alle haltenden Antworten sind zugelassen; beide KN.6-Fehlzüge mit belegtem Widerlegungspräfix. Keine Live-Abfragen.
- Zwei neue Tests: Königsweg nach f8/g7 rechts vom e-Bauern, seitliche Turmschachs von b6/b7 mit Abstand, Bauer bleibt auf e5, beide Fehlerfolgen, dreifache Wiederholung und bestandenes Remis-Übungsziel; zusätzlich jeder Wert inklusive DTZ/DTM, alle haltenden Antworten, Herkunft T, Fehler, Folge und Baum gegen die Offline-Belege. Beide Tests ohne Skip bestanden. Die Mindestzahl der Werte im eigenen Sammeltest zählt jetzt verschiedene Hauptstellungen statt wiederholte Halbzüge; die vollständige Wertabdeckung bleibt zwingend.
- Eigene Testdatei: `node --test tests/kurse-serie-b.test.mjs` grün; direkter Lauf 30 bestanden, 0 Fehler, vier bestehende Sammelprüfungen wegen unvollständiger externer Belege übersprungen. Logs `/tmp/ke-r61/eigene.log` und `eigene-direkt.log`. Kursprüfung gut (nur fehlender Merkspruch), `/tmp/ke-r61/kurs.log`. `node tools/check.mjs` grün, 144 Lektionen und drei bestehende Hinweise, `/tmp/ke-r61/gate-check.log`.
- Browserdurchsicht auf Port 8995 durch zweimal bestätigtes Socket-EPERM blockiert. Runner/Integrator: 390×800, jede Frage einmal richtig und falsch prüfen. Integrator ergänzt einen Merkspruch nach obigem Sachkern und danach `kurse/index.json` als Entwurf (je ein Eintrag). Alle Kurstexte sind neu für die Nachvertonung. Keine Shared Files und keine TASKS-Haken geändert; KE.6 ist bereits abgehakt. Keine neuen Abhängigkeiten.

- Exaktes Spur-Gate Runde 61: `node --test tests/*.test.mjs` abgeschlossen, 179/197 Testdateien bestanden, 18 fehlgeschlagen, 108,8 s. Eigene Paket-B-Datei darin grün. Log `/tmp/ke-r61/gate-tests.log`. Die 18 fremden Fehlerdateien sind dieselben wie in Runde 60; keine davon geändert, gemäß Integratoranweisung nicht erneut untersucht. `node tools/check.mjs` grün. Bereitmeldung nach Sandbox-/Fremdbefund-Regel; Runner muss das volle Gate und die Browserdurchsicht außerhalb der Sandbox bestätigen.
- Runner-Auftrag: `feat(ke): Endspielkurs zur kurzen Seite ergänzen`. Beiblatt `ready:null`; Commit-Auftrag `ready:true`, SHA setzt ausschließlich der Runner. Kein eigener Commit, kein Merge, keine Veröffentlichung.


## Runde 62 · Absicht vor dem Schreiben (Konto x1)

- Schülerabsicht: Auf der offenen d-Linie zuerst den ungedeckten schwarzen Turm mit Schach schlagen. Danach den eigenen König aus der Ecke holen und mit der Dame bis zum Matt zusammenarbeiten. Andere belegte Gewinnzüge bleiben als Antworten zugelassen.
- Gegnerhoffnung: Schwarz hofft, dass Weiß zuerst den König nach b1 zieht und die Dame auf d1 stehen lässt. Dann schlägt der Turm die Dame mit Schach, und Schwarz gewinnt. Nur vorhandene KN.6-Belege via serieDatei(planEintrag), keine Live-Aufrufe.
- Die gegebene Folge enthält das ganze Damenmatt, bisMatt fehlt. Wie bei n-dame-spiess bleibt der Hauptfilm deshalb unverändert; die nötige Trennung und Unterstützung eines Materialgewinn-Endes werden unter wiring gemeldet.


### Sprüche · Runde 62

n-dame-schlaegt-turm: Sachkern: Auf der offenen Linie den ungedeckten Turm mit Schach schlagen, bevor ein Königszug die eigene Dame verliert. Danach hilft der König beim Damenmatt. Vorschlag: Erst den Turm mit Schach kassieren, dann den König hinzuführen.

- Ergebnis Runde 62: neuer Entwurf `kurse/n-dame-schlaegt-turm.json` und `.wert.json`, vier Teile, zwölf Schritte, zwei Kartenfragen, 52 bewertete Stellungen. Alle 19 Halbzüge und der Übungsbaum mit 257 Verteidigungsstellungen unverändert aus `serieDatei(planEintrag)` (versionsgebundene Datei `n-dame-schlaegt-turm.37b72534.json`), keine Live-Aufrufe. Kurzfassung [1,2,4]. Alle gewinnenden Antworten stehen als m oder ok; sofortiger Turmgewinn ist der schnellste Gewinnweg. Kein unbelegter Musterverweis und keine erfundene historische Herkunft.
- Zwei neue Tests: gegenseitiger Angriff auf der d-Linie, Turmgewinn mit Schach und erzwungenem Königszug, Damenverlust nach König b1, Königshilfe, vier verlockende Damenschachs mit Remis durch Damenschlag, geschlossene Fluchtfelder beim Matt und Übung bis Matt. Zusätzlich vollständiger Vergleich aller Werte inklusive DTZ/DTM, Gewinnantworten, Herkunft T, KN.6-Widerlegung, Hauptfolge und Baum mit den Offline-Belegen. Beide Tests ohne Skip bestanden. Eigene Datei direkt 32 bestanden, 0 Fehler, vier bestehende Sammelprüfungen wegen unvollständiger externer Belege übersprungen; Log `/tmp/ke-r62/eigene-final-direkt.log`.
- Kursprüfung gut (zwölf Schritte, zwei Fragen), einziger Hinweis fehlender Merkspruch (`/tmp/ke-r62/kurs.log`). `node tools/check.mjs` grün, 144 Lektionen und drei bestehende Hinweise (`/tmp/ke-r62/gate-check.log`). Keine Shared Files und keine TASKS-Haken geändert; KE.6 ist bereits abgehakt. Alle Texte neu für Nachvertonung, keine neuen Abhängigkeiten.
- Browserdurchsicht 390×800 auf Port 8995 durch zweimal bestätigtes Socket-EPERM blockiert (`/tmp/ke-r62/server.log`, `server-wiederholung.log`). Runner/Integrator: jede Frage einmal richtig und falsch außerhalb der Sandbox prüfen.
- Grenze KN/KU wie n-dame-spiess: Die Folge enthält bereits das ganze Damenmatt, bisMatt fehlt. Hauptfilm deshalb unverändert bis Matt. KN muss für einen freiwilligen Mattteil folge/bisMatt trennen, KU einen belegten Materialgewinn als Kern-Ende zulassen; keine eigenmächtige Quellen- oder Shared-File-Änderung. Bis dahin ausdrücklich Entwurf.
- Integrator: einen Merkspruch nach obigem Sachkern und danach `kurse/index.json` als Entwurf ergänzen (je ein Eintrag).

- Exaktes Spur-Gate Runde 62 auf endgültigem Stand: `node --test tests/*.test.mjs` abgeschlossen, 179/197 Testdateien bestanden, 18 fehlgeschlagen, 156,5 s. Eigene Paket-B-Datei darin grün. Log `/tmp/ke-r62/gate-tests-final.log`. Die 18 fremden Fehlerdateien sind genau dieselben wie in Runde 61; keine davon geändert, gemäß Integratoranweisung nicht erneut untersucht. Separater Kindprozessbeleg bestätigt `spawnSync node: EPERM` (`/tmp/ke-r62/sandbox-beleg.log`). `node tools/check.mjs` grün. Erster Gate-Lauf war noch auf dem inzwischen korrigierten neuen Teststand; maßgeblich ist der vollständige Wiederholungslauf. Bereitmeldung nach Sandbox-/Fremdbefund-Regel; Runner muss das volle Gate und die Browserdurchsicht außerhalb der Sandbox bestätigen.
- Runner-Auftrag: `feat(ke): Endspielkurs zum Turmgewinn mit Schach ergänzen`. Beiblatt `ready:null`; Commit-Auftrag `ready:true`, SHA setzt ausschließlich der Runner. Kein eigener Commit, kein Merge, keine Veröffentlichung.


## Runde 68 · n-philidor-von-hinten (Rang 30), Konto x2

- Absicht des Schülers (Schwarz): Mit dem Turm von hinten Schach geben, den weißen König vom Bauern wegtreiben und den eigenen König am Umwandlungsfeld halten. Nach dem Bauernschach nach d7 oder e8 gehen; auf d7 kann der König die neue Dame schlagen.
- Hoffnung des Gegners (Weiß): Schwarz zieht sofort den König weg, statt Schach zu geben; dann treibt der Turm ihn von der achten Reihe, und der Bauer läuft. Oder Schwarz weicht nach dem Bauernschach nach c7 aus und lässt die neue Dame am Leben.
- Offline-Beleg vor dem Schreiben: n-philidor-von-hinten.36aca282.json, eintrag identisch mit Plan, 98 Stellungen, 79 Verteidigungsstellungen. Start nur Rf1+ remis; nach e7+ halten Kd7 und Ke8. Hauptfolge 22 Halbzüge, Remis durch dritte Wiederholung erst am Ende. Keine Live-Aufrufe. n-turm-spiess/n-turm-bauer weiterhin ohne bisMatt; deren Aufbau bleibt als fremde Datenabhängigkeit offen.

- Ergebnis Runde 68: neuer Entwurf `kurse/n-philidor-von-hinten.json` und `.wert.json`, vier Teile, 15 Schritte, zwei Kartenfragen, 21 bewertete Stellungen, Kurzfassung [1,2,4]. Alle 22 Halbzüge und der Übungsbaum mit 79 Verteidigungsstellungen unverändert aus der passenden Offline-Ablage. Keine Shared Files und keine TASKS-Haken geändert; KE.6 ist bereits abgehakt.
- Zwei neue Tests: Rückenschach zwingt den König von f6, Feld e7 nach e5 nicht mehr vom König bewacht (Turm h7 separat entfernt), sofortiges Kd8 verliert, späteres Kd8 hält; Kd7 bewacht e8, Ke8 blockiert, Kc7 lässt die neue Dame am Leben; König schlägt nach d7 die neue Dame; Übung läuft bis zur tatsächlichen dritten Wiederholung, nicht nur bis zum Materialausgleich. Zweiter Test vergleicht sämtliche Kurswerte mit der Ablage aus Weißsicht, alle haltenden Antworten, Verlustfehler, vollständige KN.6-Widerlegungen, Hauptfolge, Herkunft T und Baum. Beide neuen Tests ohne Skip bestanden.
- Eigene Datei direkt grün: `node tests/kurse-serie-b.test.mjs`, 40 bestanden, 0 Fehler, sechs bestehende Prüfungen wegen fehlender externer Belege übersprungen; Log `/tmp/ke-r68/eigene-final-direkt.log`. Erster Direktlauf fand zwei eigene Prüfprobleme (zu breite Formulierung „Bauer ist weg“ nach bereits erfolgter Umwandlung; Königsschutz im Test nicht vom Turmschutz getrennt); korrigiert und vollständig wiederholt. Kursprüfung gut, einziger Hinweis fehlender Merkspruch (`/tmp/ke-r68/kurs-final.log`).
- Brettdurchsicht auf 390×800 blockiert: Server auf 127.0.0.1:8995 zweimal durch Socket-EPERM verweigert (`/tmp/ke-r68/server.log`, `server-wiederholung.log`). Kein Browser gestartet. Runner/Integrator: jede Frage einmal richtig und einmal falsch außerhalb der Sandbox prüfen.

### Sprüche · Runde 68

n-philidor-von-hinten: Sachkern: Erst treibt der Turm den gegnerischen König mit Schach von hinten von seinem guten Feld; dann bleibt der eigene König nahe genug am Umwandlungsfeld, um die neue Dame zu schlagen oder die Umwandlung zu blockieren. Vorschlag: Von hinten Schach, am Ziel hält der König Wacht.

- Integrator: einen Merkspruch nach obigem Sachkern und danach `kurse/index.json` als Entwurf ergänzen (je ein Eintrag). Alle Texte neu für Nachvertonung, Kurzfassung [1,2,4]. Keine neuen Abhängigkeiten.

- Abschließendes exaktes Spur-Gate auf endgültigem Stand: `node --test tests/*.test.mjs` abgeschlossen, 181/200 Testdateien bestanden, 19 fehlgeschlagen, 154,5 s; eigene Paket-B-Datei darin grün. Log `/tmp/ke-r68/gate-tests-final.log`. `node tools/check.mjs` grün: 144 Lektionen, drei bestehende Hinweise; Log `/tmp/ke-r68/gate-check-final.log`. Der erste Vollgate-Lauf lag noch vor der letzten eigenen Testkorrektur und ist nicht maßgeblich.
- Die 19 Fehler betreffen ausschließlich fremde Dateien. Sandboxbeleg: `spawnSync /usr/bin/node EPERM` (`/tmp/ke-r68/sandbox-beleg.log`), dazu zweimal Socket-EPERM. Zusätzliche Gegenproben: `node tests/be.test.mjs` direkt 86/86 grün (`/tmp/ke-r68/fremd-be-direkt.log`); `node tests/varianten.test.mjs` direkt 5/6 grün, einziger Fehler testet die stdout-Ausgabe eines spawnSync-Prozesses, die in der Sandbox leer bleibt (`/tmp/ke-r68/fremd-varianten-direkt.log`, Zeile 48 im Test). Diese fremden Tests sind unverändert gegenüber main. Keine fremden Fehler behoben.
- Bereitmeldung nach Sandbox-/Fremdbefund-Regel. Runner muss das volle Gate und die Brettdurchsicht außerhalb der Sandbox bestätigen. Commit-Auftrag `feat(ke): Philidor-Kurs zu Schachs von hinten ergänzen`. Beiblatt `ready:null`; Commit-Auftrag `ready:true`, SHA setzt ausschließlich der Runner. Kein eigener Commit, kein Merge, keine Veröffentlichung.
