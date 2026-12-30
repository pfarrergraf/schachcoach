# Spur KE – Gate 92dd50a0 behoben, weiter mit n-halten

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

## Nächster Schritt

n-turm-grundreihenmatt, dann n-fern (Bäume von kn in `tb/serie/`, plan in kurse/plan/endspiele.json). Gewinnkurse
laufen wieder durch den Matt-Zweig des Tests, also mit „Bis zum Matt“ wie bisMatt. Je Kurs höchstens eine Szene,
nur mit Spielern, Ort und Jahr, legal nachgespielt und mit Quelle, sonst weglassen und hier begründen.
Annahmeschluss für neue Kurse ist 07:30. Paket 5 der Rechnung wartet weiter nur auf e-caro-vorstoss.json.
Serienprozess niemals stoppen oder neu starten.
