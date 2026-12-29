# Spur VT – Status

Stand: 29. Dezember 2026 · Konto c3 (claude, opus) · Branch `vt`

## Fortschritt

VT.1, VT.2 und VT.3 fertig (3 von 7). Gate grün auf `c9986f2` (nach Rebase auf `main`): `node --test tests/*.test.mjs` 699 von
699, `node tools/check.mjs` in Ordnung (3 Hinweise, schon auf `main`). `ready` bleibt `null` bis VT.4 (Auftrag: „Nach VT.4
`ready` setzen“).

## Nächster Schritt

VT.4 „Mehr wissen“ in neuer Datei `vertiefung-lauf.js` (bekommt wie `baum.js` einen Kontext: `{B,say,ask,acts,choose,pause,
tick,alive,input,line,wert,sheet,hush,quiet}`). Zuerst die vier Wege als Funktionen mit Englund-Tests (Kontext als Attrappe wie
in den Tests zu `baum.js`/`folgen.js`): „Was er versuchen kann“ (je Antwort vorspielen, `satzAnteil`, `Deine Antwort`, Grund;
danach Frage „Schwarz spielt …: Was jetzt?“ mit `input`), „Vorteil auskosten“ (Schritte der Verwertung vorspielen, dann selbst
gegen die beste Verteidigung; ausblenden oder anders nennen, wenn `verwertung.cp < K.BEQUEM_CP`, z. B. London, Caro-Kann),
„Fallen und Matts“ (zuschauen, dann selbst setzen), „Ausspielen“ (gegen den Coach, Antworten nach Anteil gewichtet; nach der
Partie die Stelle der Abweichung; die Coach-Partie der Spur co nutzen, sobald sie auf `main` liegt). Jeder Weg mit „Zurück“
verlassbar, Stand der Lektion bleibt. Dann in `app.js` (bisher 11 von 20 Zeilen berührt: Import, 5 Zeilen Hülle um `B.set`,
`vtAn()` in 5 vorhandenen Zeilen; für VT.4 bleiben 9): Knopf „Möchtest du mehr wissen?“ am Ende von Lektion und „Zeig mir“ (über
`Vt.fuer(D,{lektion|folge})`) und in der Namenskarte (`sheet`, `bind`). Der Vorrat der Spur vr (`vorrat.js`) als erste Quelle,
sobald er auf `main` liegt: Zugriff auf Werte an einer Stelle halten.

## VT.3: Namen zeigen

- `vertiefung.js`: `nameNeu(O, fen, schon)` – Name der Stellung selbst (Schlüssel drei FEN-Felder wie `openings.json`), `null`,
  wenn er in `schon` (Set des Laufs) steht oder gleich dem zuletzt angesagten ist. `karte(D, O, H, fen, {last, seite})` – Zeilen:
  durch welchen Zug die Stellung entsteht, Anteil dieses Zugs (`human.json` an der Stellung davor), Zahl der Partien an der
  Stellung (stumm), was der Gegner will und wie es objektiv steht (beides nur aus `vertiefung.json`, Lage = `cp` der besten
  Verteidigung). `eintragZu` findet den Eintrag an der Stellung oder einen eigenen Zug weiter, nur für die Seite des Lernenden
  (die Sätze sagen „du“). `lektionFens`, `namenTexte` für die Stimme.
- `app.js`: eine Hülle um `B.set` (jede Stellung läuft dort durch, auch in `folgen.js` und `baum.js`, die VT nicht ändern
  darf). Wirkt bei jeder Stellung (auch Startstellungen eines Sparrings ohne Zug; die Karte lässt dann Zug und Anteil weg), aber nur in Läufen, die `vtAn()` einschalten: Lektion, „Zeig mir“ (auch im Kapitel), Sparring/Ansehen im Repertoire,
  Partie (mit Begleiter). Eigene Zeile `#vtname` über `#talk` (nicht als Blase: `Fo.zeige` leert `#talk` bei jedem Bild), Text =
  Name, gesprochen einmal „Das ist …“ (nach dem Zug, damit `hush()` beim eigenen Zug ihn nicht abschneidet). Antippen öffnet
  die Karte über `sheet()`.
- Browser (Chromium headless, 390×844, Port 8979): „Zeig mir“ `zeig-london-autopilot` zeigt nach 1.d4 „Damenbauernspiel“, nach
  1...e5 „Englund-Gambit“; die Karte zeigt: „Es entsteht durch den Zug von Schwarz: e5.“, „In acht von hundert Partien spielt
  Schwarz: e5.“, „Auf dieser Spielstärke kam die Stellung in 33.016 Partien vor.“, „Schwarz will den Bauern auf e5
  zurückgewinnen.“, „Deine Stellung ist bequemer zu spielen.“ Keine Konsolenfehler. Brett, Namenszeile und laufender Satz
  gleichzeitig sichtbar.

## VT.2: `vertiefung.json` für den Piloten (`tools/vertiefung.mjs`)

- Vier Schlüssel (Gegner am Zug): Englund `d4 e5 dxe5` (Weiß), London `d4 d5 Bf4 c5 e3` (gegen ...c5), London
  `d4 d5 Bf4 Nf6 e3 e6 Nf3` (vor ...Ld6), Caro-Kann `e4 c6 d4 d5 e5 Bf5` (Schwarz, Weiß am Zug).
- Stockfish 16 Fäden, Tiefe 22, 447 Stellungen in rund 25 Minuten; jede Rechnung steht in `vertiefung-wert.json` (86 kB), der
  Test schlägt dort nach und rechnet nichts. Ein zweiter Lauf des Werkzeugs braucht Sekunden.
- `quellen` werden vom Brett bestimmt (jede Lektion und Folge der Seite, deren Weg durch die Stellung führt, auch über
  Zugumstellung, z. B. `plaene-london-e5`).
- Beste Verteidigung je Schlüssel: Sc6 (Englund), cxd4 (London ...c5), c5 (London vor ...Ld6), Sf3 (Caro-Kann); jede war schon
  unter den häufigen Zügen. Verwertung überall zwölf Halbzüge (keine Stellung wurde vorher eindeutig): Englund endet mit
  klarem Vorteil (+155), die drei anderen ausgeglichen.
- Matts: erzwungen nur, wo Stockfish Matt in ≤ 5 meldet (Läuferopfer auf h7 mit Dh8#). Fallen mit dem Titel der Lektion, eigene
  nur aus Lektionen der Art `set`, die des Gegners nur aus `avoid` (sonst sagte ein Satz „Die Falle von Schwarz: … Wer b2 frisst,
  verliert.“); jeder Titel einmal je Eintrag; ein Matt, das wie eine Falle endet, entfällt (Englund: Dc1# steht in der Falle).
  Englund: Falle von Schwarz (Lc3?? Lb4 … Dc1#). London ...c5: Falle von Weiß (...Db6 Sc3 Dxb2 Sxd5 … Sxa8), zwei Fallen von
  Schwarz. London ...Ld6: Matt auf h8, London-Falle (Ld6 hängt), Griechisches Geschenk. Caro-Kann: keine (Lücke).
- Schwellen mit Begründung: `docs/vertiefung.md` (Rest der Datei mit VT.7). 116 gesprochene Sätze (`texte`), siehe `wiring`.
- Für VT.4: Die Verwertung endet bei London und Caro-Kann ausgeglichen (+9, +22, −31). Den Weg „Vorteil auskosten“ dort
  ausblenden oder anders nennen, wenn `verwertung.cp < K.BEQUEM_CP`.
- Tests: `tests/vertiefung-daten.test.mjs` (9), Gegenprobe: eine verfälschte Bewertung und ein falscher Schritt machen drei Tests rot.

## VT.1: Format und reines Modul (`vertiefung.js`)

- Schlüssel: EPD wie `begleiter.js` `epd` (vier Felder wie `human.json`); die Stellung ist immer eine, in der der Gegner am Zug ist.
  `zuege` (SAN ab Grundstellung) steht im Eintrag; daraus kommen Name, Prüfung und Anzeige.
- Eintrag: `name` (nur aus `openings.json`, nächste benannte Stellung auf dem Weg; `falle` aus `traps.json` oder dem Titel einer
  Lektion in `quellen`; `motiv` aus `traps.json` oder `THEME`), `versuch` (Art `zurueck`/`angriff`/`falle`, Satz aus `FEST`),
  `antworten` (Anteil und Partien nur aus `human.json`, `partien = round(n·anteil)`, `beste` höchstens einmal), `verwertung`
  (`schritte` ab der Stellung, erster Zug = beste Verteidigung; Ergebnis am Ende vom Brett gezählt), `matts` (`matt`/`falle`, Seite).
  Format im Kopf von `vertiefung.js`.
- Gründe sind Bausteine und werden am Brett geprüft: alle Arten aus `widerlegung.js` und dazu `deckt` und `entwickelt`.
  Ohne gespeicherten Grund leitet `satzZug` die Bausteine vom Brett ab; „stiller Zug“ nur, wenn das Brett nichts hergibt.
- Wörter: Skala aus `widerlegung.js` übernommen (eine Skala in der App): „gewonnen“ ab 995 cp oder Matt, „klarer Vorteil“ ab
  150, „bequemer“ ab 50, sonst „ausgeglichen“; schlechter als −50 aus Sicht des Lernenden: kein Wort. Begründung folgt in
  `docs/vertiefung.md` (VT.7).
- Anteile als Satz: „In vier von zehn Partien spielt Schwarz: Sc6.“, unter 9,5 % in Hundertsteln; die Zahl der Partien steht als
  stumme Zeile darunter („Grundlage: 20.908 Partien auf dieser Spielstärke.“).
- `texte(D)` liefert alle gesprochenen Sätze (mit `de()`), für `tools/stimme.mjs` (siehe Beiblatt `wiring`).
- Tests: `tests/vertiefung.test.mjs` (12), Englund nach 1.d4 e5 2.dxe5 mit den echten Anteilen (20908 Partien; Sc6 39,8 %, d6 25,9 %,
  Lc5 15,9 %, f6 9,0 %, De7 4,5 %), Gegenproben für jede Prüfung.

## Annahmen (offen, ohne Rückfrage getroffen)

- **Caro-Kann-Schlüssel nach 3...Lf5** (nicht davor wie im letzten Beiblatt): Der Lernende hat im Caro-Kann Schwarz
  (`zeig-caro-vorstoss`, `side:'b'`); der Schlüssel muss eine Stellung mit dem Gegner am Zug sein, also nach 3...Lf5.
- **London gegen ...c5 mit ...Db6:** Der Schlüssel bleibt `d4 d5 Bf4 c5 e3`. ...Db6 steht dort nur in 2,2 % der Partien (Platz 8)
  und ist nicht die beste Verteidigung, also keine Antwort (Regel: ab 3 %, höchstens fünf). Die Linie ...Db6 Sc3 Dxb2 Sxd5 steht
  als Falle von Weiß unter `matts` (Titel der Lektion `london-modern`). Der Versuch heißt deshalb „Angriff auf d4“, nicht b2.
- Die Caro-Falle 4.h4 e6?? (`zeig-caro-vorstoss`) hat keinen Titel aus `traps.json` oder einer Lektion der Seite Schwarz und
  4.h4 ist mit 4,2 % nur Platz 6: Sie fehlt in den Daten (Lücke unten).

- **Person:** „Kein Satz nennt eine Person“ gilt für alle Sätze außer dem Namen der Eröffnung selbst (Englund-Gambit,
  Caro-Kann sind Namen der Eröffnung). Geprüft mit `NAMEN` und `PERSON` aus `warum.js`; deshalb heißt der Gegner in den
  festen Sätzen „Weiß“ oder „Schwarz“, nie „er“ (auch in der Frage: „Schwarz spielt: Sc6. Was jetzt?“ statt „Er spielt …“).
- Die Muster werden `pruefe` übergeben, damit die App `warum.js` (nicht im Service Worker, zieht `lernen.js` nach) nicht mitlädt.

- **Namen ab dem ersten Zug:** Nach 1.e4 bzw. 1.d4 steht „Königsbauernspiel“ bzw. „Damenbauernspiel“ (openings.json hat dort
  einen Namen; die Aufgabe sagt „beim ersten Erreichen einer benannten Stellung“). Kein Filter; je Lauf jeder Name nur einmal.
- **Karte stumm:** Gesprochen wird nur der Name. Die Karte ist zum Lesen (keine neuen Clips nötig).
- **Lage in der Karte nur auf der eigenen Seite:** Spielt der Lernende die andere Farbe (Sparring), entfallen Versuch und Lage.

## Lücken

- Stimme für Namen: `namenTexte` deckt die Stellungen der Lektionen und Folgen ab (334 Sätze). Die Folgen des Kapitels (`kapitel/vorstoss-folgen.json`) bringen derzeit keinen weiteren Namen. Namen, die nur im Sparring oder
  in der Partie erreicht werden, stehen da, bleiben aber stumm, bis sie gerendert sind (`voice.js` spielt nur vorhandene Clips).
- Einige Namen in `openings.json` sind holprig übersetzt (z. B. „Königsspringerspiel, normal Variante“); VT zeigt sie wie
  vorhanden.

- Nach 1.d4 d5 2.Lf4 c5 3.e3 Db6 4.Sc3 kennt `human.json` keine Häufigkeiten; deshalb dort kein eigener Schlüssel.
- Caro-Kann 4.h4 (4,2 %) und die Falle 4...e6?? 5.g4: kein Titel in `traps.json` oder einer Lektion mit Schwarz; fehlt. Die
  Caro-Lektionen durch den Schlüssel sind alle von der Art `main`: Der Caro-Eintrag hat keine Falle und kein Matt.
- Lektionen der Art `main` (z. B. „Hauptaufbau: Pyramide und Springer nach e5“) liefern keine Fallen, auch wenn der Gegner
  dort einen Fehler macht.
- Die Namen der London-Stellungen kommen aus `openings.json` und heißen „Damenbauernspiel, beschleunigt London-System(,
  Steinitz Gegengambit)“; einen Namen „Londoner System“ gibt es dort für diese Stellungen nicht.

- `traps.json` kennt keine Falle im Englund-Gambit. Name der Falle nur über den Lektionstitel („Englund-Gambit: nicht in die
  Mattfalle laufen“) oder er entfällt.
- Nach 1.d4 e5 2.dxe5 hat `openings.json` keinen eigenen Namen; es gilt der Name nach 1...e5 („A40 Englund-Gambit“).
