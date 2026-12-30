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

## Nächster Schritt

n-halten schreiben (Gate vorher immer ganz): KN.6-Daten in kurse/plan/endspiele.json, Baum in `tb/serie/n-halten.json`,
Merkspruch „Gerade zurück, dann gegenüber: So rettest du das Remis hinüber.“ Danach
n-turm-grundreihenmatt und n-fern (Bäume von kn auf main 80f5ee94), nach je zwei Kursen ready.
Paket 5 der Rechnung wartet weiter nur auf e-caro-vorstoss.json. Serienprozess niemals stoppen
oder neu starten.
