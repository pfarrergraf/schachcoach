# Spur ZG – Zeigen: jede Erklärung auch auf dem Brett

## Stand

- **ZG.1 erledigt**: `zeigen.js` (rein, nur `chess.js`), Tests in `tests/zeigen.test.mjs` (Pflichtfall, Satzgrenzen,
  20 Regeln mit je mindestens zwei Beispielen, die greifen, und zwei, die nicht greifen dürfen, Variante, „nichts Falsches
  zeigen“, EPD).
  - `schritte(text, fen, {seite, zugNr, letzter})` → je Satz
    `{text, von, bis, fen, variante, felder:[{feld, at, z, letzter?}], figuren:[{feld, figur, farbe, at, z}],
    pfeile:[{von, nach, art, z}], zuege:[{san, von, nach, fenVor, fenNach, variante, at}]}`. `fen` = Stellung zu Beginn des
    Satzes (frühere Züge des Absatzes eingerechnet); `z` = Marke gilt nach den ersten `z` Zügen des Satzes. Wer einen Satz
    einzeln zeigt (Antippen, ZG.3), startet bei `fen`, nicht bei der echten Stellung. `von`/`bis`/`at` sind Zeichenpositionen [Anfang, Ende) im
    ganzen Text (für Hervorhebung und Antippen in ZG.2/ZG.3). `san` englisch, Anzeige über `de()`. `art` der Pfeile:
    `hält` (auch kontrolliert), `deckt` (auch schützt), `greift` (auch bedroht), `fesselt`, `zielt`.
  - Weitere Exporte: `saetze(text)` (Satzgrenzen, `absatz:true` am letzten Satz eines Absatzes), `istVariante(satz)`,
    `beziehung(fen, von, nach, art)`, `wirkt(fen, von, nach)`.
  - Probe über alle Texte in `warum.json`: 441 Sätze, 228 Züge, 55 Pfeile, 0,2 s. Das ist **keine** Abdeckung: alle Texte
    liefen mit der Stellung vor dem Lektionszug, auch `plan.s` (richtig wäre nach Zug und Antwort aus `f`). ZG.4 muss je
    Text die richtige Stellung nehmen (`warum`, `nicht`: vor dem Zug; `plan`: nach Zug und Antwort) und prüfen, dass der
    erste gespielte Zug eines `warum`-Textes der Zug des Schlüssels ist (Teil nach dem letzten `|`).

- **ZG.2 erledigt**: Vorführung auf dem Brett, Tests in `tests/zeigen-ablauf.test.mjs` (Ablauf und Brett mit Ersatz-DOM).
  - `zeigen.js`: `ablauf(schritte, {last, msZeichen=62, msZug=1200, min=1800})` → Bilder
    `{satz, fen, last, zug, felder, figuren, letzt, pfeile:[[von,nach,farbe]], variante, ms}`: je Satz ein Bild der Stellung
    zu Satzbeginn mit den Marken `z=0`, dann je Zug ein Bild nach dem Zug (letzter Zug sichtbar, 1,2 s); Marken ab ihrem Zug.
    Satzdauer = max(min, Zeichen × msZeichen). Zeigt der Text nichts, ist der Ablauf leer (dann keine Vorführung, Brett
    bleibt frei). Farben der Pfeile: `ZFARBE` (hält blau, deckt grün, greift rot, fesselt violett, zielt gelb).
  - `board.js` (ergänzt): `zeig(bild)` / `zeig(null)`. Der echte Stand (`game`, `last`, Pfeile, Zeichen, Hinweise) bleibt
    immer aktuell; während der Vorführung ändern `set`/`arrows`/`badge`/`hint`/`flag` nur ihn und werden am Ende gezeigt.
    `can` liest während der Vorführung `null` (gesperrt, `input()` darf es trotzdem setzen). Antippen oder eine Taste ruft
    `onstop` (sonst `zeig(null)`), ohne auszuwählen. Klassen am Brett: `vf` (Rahmen), `zv` (Kennzeichen „Variante“).
  - `app.js`: `vorfuehren(t, {p, fen, ton})` spielt den Ablauf; `p` = Blase aus `say()`, deren Text in Satz-Spans geteilt
    wird (`.zs`, laufender Satz `.an`, Variante `.zv` kursiv). Beendet durch Antippen, jeden Knopf (`hush()` in `acts`),
    `start()`/`tab()` und den nächsten Aufruf. Mit Ton Takt nach geschätzter Sprechdauer (62 ms/Zeichen ÷ Tempo) und am
    Ende Warten auf `V.quiet()`. Noch **nicht** an `say()` angeschlossen – das ist ZG.3.
  - `prefers-reduced-motion`: die vorhandene Regel in `style.css` schaltet alle Übergänge ab, die Züge springen.
  - `sw.js`: `zeigen.js` in der Liste, `C`/`FASSUNG` = `sc-51`.

- **ZG.3 erledigt**: Einbau an einer Stelle (`say()` in `app.js`), Tests in `tests/zeigen-einbau.test.mjs`.
  - `zeigen.js`: `vorfuehrung(text, {fen, brett, seite, last, eingabe, msZeichen})` → `{schritte, bilder}`; `verdeckt(schritte,
    fen, seite)`. Regel 1 (Tipps verraten nichts): steht eine Eingabe aus, entfallen Züge dieser Seite aus der echten Stellung
    samt allem, was darauf aufbaut (Marken danach, folgende Sätze in der neuen Stellung); Marken, Pfeile, Drohungen und
    Varianten aus anderen Stellungen bleiben. Regel 3: kommt `fen` vom Aufrufer und ist nicht die Stellung des Bretts
    (verglichen ohne Zugzähler), gehören `last`/`letzter` nicht dazu.
  - `app.js`: `say(t, c, v, {fen})` – neuer optionaler Parameter für die Stellung, sonst das Brett in diesem Moment. Jede Blase
    und der Aufgabenkasten `#task` werden in Satz-Spans geteilt; Feldnamen, Figuren mit Feld und Züge sind antippbar (`.zt`):
    Satz → dieser Satz, Zug → Satz bis zu diesem Zug, Feld/Figur → nur dieses Feld mit seinen Pfeilen in der Stellung des Satzes.
    Knopf „Zeig es mir“ (`.zm`, in der Blase) führt die ganze Erklärung noch einmal vor, mit Stimme, wenn sie an ist. Der
    Bezug (Stellung, Brett, letzter Zug, Blickrichtung) wird beim Erscheinen festgehalten; Antippen alter Blasen zeigt ihre Stellung.
  - Von selbst nur, wenn Einstellung „Erklärungen vorführen“ an (Vorgabe, `S.zv!='tippen'`), kein Zug aussteht (`B._can`),
    keine Uhr läuft (`#timer` oder `#clocks` sichtbar), die Übung nicht selbst Pfeile, ein Zeichen oder Hinweise zeigt
    (`zgEigen`: ihre Darstellung hat Vorrang, z. B. „Zeig mir“ aus folgen.js, Blickschule, Lösungspfeile), nicht im
    Aufgabenkasten und nicht bei `stat`-Zeilen.
  - Mehrere `say()` hintereinander **reihen sich** (wie die Stimme, z. B. die Einleitung einer Lektion Satz für Satz); nur der
    letzte in der Reihe wartet mit Ton auf `V.quiet()`. `pause()` wartet zusätzlich auf das Ende der Reihe, `still()` nicht.
  - Beenden (laufende und alle wartenden), in `board.js`: ein erwarteter Zug (`can` gesetzt – deckt `input()`, `bsZugOder`,
    `varianten.js`), `set` mit neuer Stellung, nicht leere `arrows`/`badge`/`hint` der Übung, Antippen oder eine Taste; in
    `app.js`: jeder Knopf in `#acts`, `hush()`, `start()`. Folge: ein `say()` direkt vor `input()` oder vor einem neuen Stand ohne `pause()`
    wird nicht von selbst vorgeführt (bleibt antippbar). So zählt keine Zeitmessung (Start vor `input()`/`choose()` mit neuem
    Brett) die Vorführung mit, und das Brett ist nie gesperrt, wenn ein Zug erwartet wird.
  - Browser (Chromium headless, 390×844, Port 8978): Lektion Italienisch – Einleitung wird Satz für Satz markiert, nach 1.e4
    Grund mit Feldern und Pfeilen, Antippen von „d5“ zeigt d5 mit Pfeil, „Zeig es mir“ spielt erneut, Antippen des Bretts
    beendet; keine Konsolenfehler.
  - Browser „Zeig mir“ (London): Pfeile der Folge sichtbar, keine zweite Vorführung darüber, keine Konsolenfehler.
  - Einstellung: eigener Block „Erklärungen“ unter „Coach“ in den Einstellungen; Stellen der Spur be unverändert.

- **ZG.4 erledigt**: `tools/zeigen-abdeckung.mjs` (`texte()`, `messen()`, `bericht()`; `--schreiben` ersetzt den Abschnitt
  in `docs/zeigen.md`) läuft über 13961 feste Texte (22798 Sätze) mit ihrer Stellung: Lektionen, `warum.json`, Kofferpacken,
  Repertoire-Notizen, Musterkarten, Begleiter, Blickschule (alle Bilder), Widerlegung (Beispielstellungen).
  - Ergebnis: 0 Verstöße (Züge regelgerecht, Pfeile unabhängig über `chess.js attackers` geprüft). „Zeigt etwas“ 100 % (fast
    automatisch, jedes Feld bekommt eine Marke); aussagekräftig ist **„vollständig“: 61,7 % → 68,9 %** (jeder genannte Zug
    gespielt oder „steht schon“, jede Beziehung als Pfeil, jede Umschreibung als Zug). Je Form in `docs/zeigen.md`.
  - Neue Regeln in `zeigen.js` (je zwei Fälle, die greifen, zwei, die nicht greifen dürfen, `tests/zeigen.test.mjs`):
    Pronomen und Subjekt nach einem Zug, der schon auf dem Brett steht (auch `letzter` ohne Nennung im Text); Satz beginnt mit
    der Beziehung („Deckt e5.“, nicht bei Fragen); verneinte Beziehung ohne Pfeil (`R.verneint`); Plan einer Seite
    („Sf3, Lc4 und 0-0“, „Sd8 bereitet Dxa2 vor“: die andere Seite setzt aus, `z.plan`, Kennzeichen Variante); Drohung und
    Plan des Gegners („Jetzt droht ...a6“, „Gegen ...Db6“, „Dann folgen …“, nur am Satzanfang, nicht nach „oder“); Figur in
    Kurzform („den Sc6“, nur wenn sie dort steht und kein Zug passt); Ziel als Gattung („greift die Dame an“, nur bei genau
    einer passenden Figur); Subjekt vor dem Verb geht vor; zwei Ziele mit Besitzwort nach „und“ (Blickschule-Lücke behoben);
    Figur vor einer weiteren Beziehung ist deren Subjekt. Absturz bei Rochade, die schon auf dem Brett steht, behoben.
  - `pfeile[].at` (Position des Verbs) neu, `marken` exportiert (für die Messung).
  - `tests/zeigen-abdeckung.test.mjs`: über alle Texte 0 Verstöße, je Form ≥ 90 % „zeigt etwas“, „vollständig“ ≥ 66 %;
    Frage und Tipp jeder Lektion zeigen bei ausstehendem Zug den gesuchten Zug nicht (0 Treffer, auch mit Plan-/Drohungsregel).

- **Befund zg-tipp behoben** (Fallen-Runde, 29.12. 02:30):
  - (1) Ursache: `say()` reiht die Vorführung ein (`VQ`), ein `input()` direkt danach setzt `B.can`, solange noch nichts gezeigt
    wird – `set can` beendet nur eine laufende Vorführung, die wartende startete trotzdem und sperrte das Brett. Behoben in `app.js`:
    `zgFrei(d)` (Einstellung, kein ausstehender Zug, keine Uhr, keine eigenen Zeichen der Übung, Brett unverändert) gilt beim
    Erscheinen **und** beim Start (`vorfuehren(…, {auto})`); Test führt `vorZeig`/`vorfuehren` aus `app.js` aus (scheitert ohne den
    Fix). Zusätzlich `board.js` `down()`: läuft eine Vorführung bei ausstehendem Zug (nach Antippen eines Satzes, Feldes oder „Zeig es
    mir“), beendet der erste Tipp sie **und** gilt als Eingabe; `halt()` beendet sie auch, wenn `onstop` es nicht tut. Test stellt
    1.d4 e5, dann Lf4 nach. Die Annahme aus ZG.3 („ein `say()` direkt vor `input()` oder neuem Stand wird nicht vorgeführt“) gilt
    damit wirklich, auch für eingereihte Texte.
  - (2) `app.js` `zgRoll(el)`: die neueste Blase (nach dem Knopf „Zeig es mir“) und je Satz der laufende Satz der Vorführung werden
    ganz in den sichtbaren Bereich von `#talk` gerollt; ein `ResizeObserver` auf `#talk` rollt nach, wenn Aufgabenkasten oder Knöpfe
    die Höhe ändern: steht alles im Bild, bleibt die Position; sonst das Ende sichtbar, bei Platzmangel der Anfang. **BE.8 geht vor**
    (`tests/be.test.mjs` verlangt es): nach einem Zug rollt nichts weiter als bis zur ersten neuen Blase (`ank`); folgen danach so
    viele Blasen, dass die neueste nicht mehr passt, bleibt sie teils unten (Annahme; der Befund verlangt „nach jeder Ausgabe ganz
    sichtbar“ – wer anders will, ändert BE.8). `zgRoll` rechnet mit `offsetTop`/`offsetHeight` direkt in `app.js` (das Ersatz-DOM
    der BE.8-Tests kennt `Zg` nicht); der Test in `tests/zeigen-einbau.test.mjs` führt die echte Funktion aus `app.js` aus.
  - `tests/te.test.mjs` (TE.7, Startgröße): main lag 29 Byte unter dem Budget; nach dem Protokoll im Test („Ändert eine spätere Spur
    diese Dateien, zieht sie GRUND nach“) `GRUND['app.js']` um +469 (gzip-Wachstum dieser Scheibe) nachgezogen, sonst nichts geändert.
  - Nicht im Browser nachgeprüft (Ersatz-DOM-Test bildet den Ablauf nach); Prüfung im Browser gehört zu ZG.6.

- **ZG.8 erledigt** (Tempo und Vorspulen): Leiste `#zgl` (aus `app.js` erzeugt, über `#line`/`#talk` direkt unter dem Brett) mit
  Zurück, Pause/Weiter, Vor, Tempo (1× → 1,5× → 2×) und „Überspringen“; sichtbar, solange `pause()` wartet oder eine Vorführung
  läuft bzw. angehalten ist (600 ms Nachlauf gegen Flackern). Eine Stelle für alle Abläufe: `pause()`/`still()` warten jetzt mit
  `zgWarte` (Tempo teilt die Zeit, `zgWeck` beendet sie, `zgHalt` hält bei Pause an); `baum.js`/`kette.js` bekommen `pause` aus
  `app.js`. Überspringen setzt `zgSpr=alive`: bis zum nächsten `input()` oder Knopf (`acts` mit Einträgen) enden alle Wartezeiten
  sofort, `say()` spricht nicht (außer Aufgabenkasten) und führt nicht von selbst vor; eine neue Übung (`alive`) beendet es.
  Zurück/Vor satzweise in der laufenden Vorführung (`Zg.sprung`), ohne Vorführung beendet Vor die Wartezeit, Zurück zeigt den
  letzten Satz der letzten Vorführung noch einmal. Tempo als Einstellung unter „Ton“ (`TEMPO=Zg.TEMPI`, vorher 0,8/1/1,25) und
  als Schalter; gilt für Stimme (`V.setRate`), Bilder der Vorführung und Wartezeiten. `start()` hebt eine Pause auf.
  Tests: `tests/zeigen-tempo.test.mjs` (Tempo, Schritte, Überspringen mit Ersatz-Uhr: Ablauf läuft bis zum nächsten Schritt,
  Stand unverändert, nur in derselben Übung; Pause hält Ablauf und Vorführung; je geführtem Ablauf keine eigene Uhr). Doku:
  `docs/zeigen.md`, „Tempo und Vorspulen“. TE.7: `GRUND` app.js +1152 (gegen main 0a1b8c9) und +27 für VT.8 (dort nicht nachgezogen), style.css +56.
  - Browser (390×844, Port 8978, Lektion Italienisch): Leiste direkt unter dem Brett, Knöpfe 44 px, Tempo schaltet auf 1,5×,
    Pause → „Weiter“. Vergleich zweier Läufe nach 1.e4 (Antwort des Coachs mit Erklärung und Pausen bis zur nächsten Frage):
    ohne Überspringen 7,6 s, mit Überspringen (getippt nach 1,3 s) 1,4 s; beim nächsten Zug des Lernenden dieselbe Stellung,
    dieselbe Aufgabe, gleich viele Blasen, Vorführung beendet, keine Konsolenfehler (Skript `/tmp/zgpw/z8b.mjs`, nicht im Repo).
    Lage: Die Leiste schiebt `#talk` beim Erscheinen und beim Verschwinden um ihre Höhe (im Lauf ohne Überspringen zweimal je
    Erklärung, innerhalb einer Pausenkette kein Flackern dank 600 ms Nachlauf); `zgRoll` hält den laufenden Satz dabei im Bild.
  - Überspringen endet auch, wenn ein Ablauf ohne `input()` auf einen Zug wartet: `board.js` meldet jedes `can` an `onwarte`
    (nur ergänzt). Gespeicherte alte Tempi (0,8/1,25) rundet `vo()` beim Laden auf 1×/1,5×.
- **zg-q1 umgesetzt** (Antwort 29.12. 03:46): `zgRoll` wendet den BE.8-Anker (`ank`) nur an, wenn keine Vorführung läuft (`zgL`)
  und die Stimme nicht spricht (`zgTon`, in `say()` beim Sprechen gezählt; `V.quiet()` meldet das Verstummen, nur der letzte
  Aufruf setzt zurück). Am Ende der Vorführung (`ende`) und beim Verstummen rollt `zgRoll()` erneut, dann bleibt die erste
  neue Blase oben. `tests/be.test.mjs` blieb unverändert (dort läuft keine Stimme und keine Vorführung). Tests in
  `tests/zeigen-einbau.test.mjs` (Vorführung, Stimme, Anker entfernt). TE.7: `GRUND` app.js +163. Nicht im Browser geprüft.
  Dazu Browserbefund von co (CO.9 f, `lanes/status/co.md`): Die Auto-Vorführung einer älteren Blase ließ den Verlauf an ihrem Satz
  stehen, der neueste Satz lag unter den Knöpfen. Jetzt rollt `ende` zur neuesten Blase (`#talk` letztes Kind), mit Anker höchstens bis
  zu ihm. Test mit Ersatz-Uhr in `tests/zeigen-tempo.test.mjs` (während: vorgeführter Satz; danach: neueste bzw. Anker; schlägt mit
  dem alten `zgRoll()` fehl). co kann CO.9 (f) danach im Browser wiederholen.

- **ZG.9 erster Teil** (Kurzfassung, „Ausführlich“, Fehler): Je Erklärung aus `say()` mit mehr als einem Satz (Rest mindestens 25 Zeichen) ein Eintrag im
  Lernstand `LZ.zg` (Schlüssel `Zg.kennung`: Stellung ohne Zugzähler + Wortlaut; `n` volle Anzeigen, `o` Ergebnis danach, `t` Tag;
  höchstens 500). Reine Regeln in `zeigen.js` (`kennung`, `kurz`, `gezeigt`, `verbuche`, `neueAntworten`, `erster`), Einbau in
  `app.js` an einer Stelle (`zgKurz` in `say()`, Knopf `zgAusf`). Nach drei vollen Anzeigen und seither richtig gelöst: erster Satz
  in Text, Stimme und Vorführung, dazu „Ausführlich“ (setzt den ganzen Text an dieselbe Stelle, zählt als volle Anzeige). Fehler:
  wieder voll. Tests `tests/zeigen-kurz.test.mjs`. Regeln in `docs/zeigen.md`. TE.7 zählt seit main 811ca3d mit fester Obergrenze, `GRUND` entfällt.
- **ZG.9 erledigt** (zweiter Teil, „Das kann ich schon“): Knopf in der ZG.8-Leiste `#zgl` (vor „Überspringen“, sichtbar nur,
  solange in dieser Übung eine gezählte Erklärung erschienen ist: `zgJ={k,a:alive}`, gesetzt in `zgKurz`, gelöscht von
  `B.onwarte`). `zgKann` setzt sie mit `Zg.bekannt` auf `n>=3, o:1` und speichert, dann wie `zgSkip` mit `zgBis`: `zgKurz` beendet
  das Überspringen bei der nächsten vollen Erklärung (sie läuft gesprochen und vorgeführt); Zug oder Knopf des Lernenden beenden es
  ohnehin. `zgSkip` hebt `zgBis` auf. Bucht keine Antwort, keine Karte, keine andere Erklärung; ein Fehler danach macht auch die
  markierte wieder voll. Leiste mit `flex-wrap` (390 px: „Überspringen“ rückt bei Bedarf in die zweite Zeile; im Browser noch nicht
  angesehen, bei ZG.6 prüfen). Tests in `tests/zeigen-kurz.test.mjs` (Gerüst jetzt mit `pause`, `zgSkip`, Uhr auf Abruf). Gate
  grün auf Merge mit main 0648031 (994 Tests).

- **ZG.10 zweiter Teil** (noch nicht abgehakt): Regel „bestimmte Figur ohne Feld“ in `schritte()` (`bestimmt`, `DET`, `WEG`):
  Marke nur bei fester Farbe (dein/sein/ihr/weiße/schwarze; Nominativ = Figur des eigenen letzten Zugs; Satz nur aus der Figur =
  eigene) und genau einer passenden Figur, nur in Sätzen ohne Zug. Gemessen: die Regel „einzige ihrer Art ohne Farbe“ traf in
  „Die Dame ist weg.“, „Schwarz gewinnt die Dame.“, „Dafür hast du den b-Bauern gegeben.“ die falsche Figur, deshalb
  weggelassen. Ebenso die Bindung an den letzten Zug im Tipp (dort der Zug des Gegners, gemeint die eigene Figur). Stichproben
  von je 25 gelösten Texten von Hand geprüft. Werkzeug zählt Frage und Tipp einer Lektion verdeckt (`verdeckt()`) wie die App;
  Ausnahme „Frage vor dem eigenen Zug“ zurückgenommen. Stand: 773 offen (Lektion 744: Tipps 371, Fragen 304; Kofferpacken 27),
  4 bewusst nicht gezeigt (Widerlegung). Vorher 678 offen + 250 Fragen als Ausnahme. Commit d87c5bb, Gate grün auf Merge 2b0a909
  (main 1d461cc, 1040 Tests).

- **ZG.10 dritter Teil** (noch nicht abgehakt): Tipp mit gesuchtem Zug. `app.js` gibt bei `x.h` den Zug als `{ziel}` an `say()`
  (Aufgabe ohne Frage über `ask(…,{ziel:x.h&&x.m})`, Knopf „Tipp“, `hint()` in der Partie mit Lektion); `say` → `zgText` →
  `zgBezug` (`d.ziel`) → `vorfuehrung` → `schritte(opt.ziel)`. In `zeigen.js` `gesucht(k)` vor `bestimmt(k)`: Startfeld des Zugs,
  wenn Art/Linie passen und der Satz die ziehende Figur nennt (`ZIEHT`: Nominativ oder bloßer Name am Satzanfang, dein…, „mit dem
  …“, Akkusativ nur nach Bring/Entwickle/Zieh/Stell/Setz/Hol/Opfere/Führ); nie nach Greif, Verneinung (`NEGVOR`), Nebensatz
  (`ZWEIT`), Mehrzahl, fremder Farbe; Geschlecht des Begleitworts geprüft. Gilt auch in Sätzen, die den Zug umschreiben (Marke z 0,
  `verdeckt()` nimmt nur den Zug). Fragen nie. Werkzeug: `texte()` gibt `ziel` bei h, `pruefen`/`zeigtEtwas` reichen es weiter.
  Alle 167 aufgelösten Texte und alle übrigen geänderten Marken (369 Zeilen) von Hand geprüft. Stand: 521 offen (Lektion 492:
  Fragen 304, Tipps 119; Kofferpacken 27), 4 bewusst nicht gezeigt. Commit 13cdf29, Gate grün auf Merge 201c6ef (main 6a4aa02,
  1052 Tests). Nicht verdrahtet: `say(x.h)` nach falschem Zug (`userMove`) – dort steht das Brett schon anders; mit `{fen}` würde
  die Vorführung ohne `eingabe` den Lösungszug zeigen, deshalb bewusst ohne `ziel`.

- **ZG.10 vierter Teil** (Commit b782c3a, Gate grün auf Merge 429d9d7, 1075 Tests): `bestimmt()` in `zeigen.js` klärt eine Figur
  ohne Farbe über die Beziehung im Satz. Nominativ: „ist angegriffen/bedroht/hängt“ → von der anderen Farbe angegriffen, „gibt
  Schach“ → greift den König an. Sonst das letzte Verb vor der Figur im Teilsatz, wenn der Lernende handelt (Befehl ohne -t, du-Form
  auf -st, „Welcher Zug …“), nur Füllwörter dazwischen (`WIRKT`, `handelt`, `LUECKE`): bring/zieh/stell/entwickle … eigen, greif/jag/
  frag/vertreib gegnerisch, nimm/schlag/hol dir|zurück → schlagbare gegnerische (nicht direkt nach eigenem Schlagzug); „mit dem …“
  eigen, „gegen die …“ gegnerisch (nicht beim Tausch); Ziel „nach f3“ nur für eine Figur, die dorthin kann. 145 Texte mit neuen
  Marken, alle von Hand geprüft (dabei sieben Fehlgriffe gefunden und per Regel samt Test ausgeschlossen: „Holt Schwarz …“,
  „Schlägt er …“, „Stellt er …“, „Nimmt“ als „Nimm“, „gegen“ beim Tausch, „Du nimmst den Läufer.“ nach Kxf7, „nach b8“
  unerreichbar). Ausnahme im Werkzeug (`ausnahme()`): Frage einer Lektion ohne Feld/Zug, deren Figuren in beiden Farben doppelt
  stehen. Stand: 308 offen (Lektion 281: Fragen 104, Tipps 109; Kofferpacken 27), 153 bewusst nicht gezeigt (149 Fragen, 4
  Materialbilanz). In der App erreichen Marken auf Fragen das Brett nur über Antippen und „Zeig es mir“: `zgFrei` sperrt die
  Vorführung von selbst, solange das Brett wartet (`B._can`).

- **ZG.7 erledigt** (Doku, während app.js/style.css für CO.10 gesperrt sind, Antwort zg-co10): `docs/zeigen.md` hat jetzt
  „Regeln (ZG.1)“ mit Beispielen aus `tests/zeigen.test.mjs` (Sätze, Notation, nacktes Feld, Figur mit Feld, Beziehungen mit
  Farbtabelle und Bedingung am Brett, Subjekt, Umschreibungen, „steht schon“, Zugfolge, Varianten, Plan, Drohung),
  „Vorführung und Einbau (ZG.2, ZG.3)“, „Bewusst nicht gezeigt“ (gesammelt, mit Grund) und „Neue Texte schreiben“ (11 Hinweise).
  Test `tests/zeigen-doku.test.mjs`: Abschnitte und Marken der Werkzeuge vorhanden, Pfeiltabelle passt zu `ZFARBE`.

- **ZG.10 siebter Teil** (29.12., noch nicht abgehakt; nur Code, kein Satz geändert): Browserprüfung nach dem Merge von CO.10
  (Chromium headless, 390×844, Port 8978, Lektion Evans-Gambit, Frage bei 4.b4, Skript `/tmp/zgpw/zg10.mjs`, nicht im Repo).
  - Befund: Die Frage im Aufgabenkasten zeigte ihre Marken **nie** von selbst – `say()` gab dem Kasten `auto:false`
    (seit ZG.3). Die Angabe im fünften Teil („939 zeigen jetzt von selbst Marken“) war nur offline gemessen; der Test rief
    `vorZeig` direkt auf. Was im ersten Lauf lief, war die ältere Blase „Häufig ist hier auch 3…Sf6.“.
  - Behoben: Kasten mit `auto:'k'`; `vorfuehren` bricht bei `'k'` ab, wenn beim Start kein Zug aussteht (Zeitmessung, Lösung vor
    dem Verdecken). Sonst gelten `zgFrei`/`nurMarken` wie für Tipps. Dazu `ablauf()` in `zeigen.js`: Kennzeichen „Variante“ am
    Brett nur, wenn der Satz Züge spielt (eine Frage endet auf „?“ und galt als Variante, das Brett zeigte „Variante“ zur echten
    Stellung); im Text bleibt die Markierung.
  - Danach im Browser: Frage läuft Satz für Satz im Kasten, Läufer c5 markiert, kein Kennzeichen; (A) erster Tipp b2→b4 während der
    Vorführung wird sofort angenommen; (B) erste Taste ebenso (Pfeile/Enter, b4 angenommen); (C) Fehlzug b3: Widerlegung, „Noch
    einmal versuchen“, dann Tipp „Der b-Bauer greift ihn an.“ mit Marke b2 von selbst (etwa 1,5 s), danach b4 angenommen. Keine
    Konsolenfehler.
  - Dabei `zgRoll` korrigiert: Ein Satz im Aufgabenkasten wurde zum Rollziel, danach lief jedes `zgRoll()` ohne Argument
    (ResizeObserver, Stimme verstummt) ins Leere. Jetzt bleibt das bisherige Ziel in `#talk` (Test mit Ersatz-`#talk`).
  - Tests: `tests/zeigen-einbau.test.mjs` (Verdrahtung in `say()`, Kasten: ohne ausstehenden Zug nichts, mit Zug Marken, mit
    übrigem Zug nichts), `tests/zeigen-ablauf.test.mjs` (Kennzeichen). Doku `docs/zeigen.md`. Gate grün auf Merge mit main (Stand im Beiblatt).
- **ZG.10 achter Teil (29.12., 590063f)**: Aufgabenkasten-Texte bei ausstehendem Zug offline geprüft. Zieltext im Kofferpacken
  (`Ln.zielText`, alle 1957 Zugkarten, `vorfuehrung(…,{eingabe})`): kein eigener Zug aus der Kartenstellung, Lösungsfelder nur
  markiert, wo der Text sie selbst nennt (2 Fälle „deine Dame steht zentral“) – nichts zu tun. Dabei zwei Fehler in `schritte()`
  gefunden und behoben: (1) Nach einer Drohung/einem Plan des Gegners mit ausgesetztem Zug lief der nächste Satz in der gedachten
  Stellung weiter („Gegen ...c5 und ...Db6 … In anderen Lektionen ist hier c4 oder Nf3 das Ziel“ spielte Nf3 nach ...Db6; „Er
  droht ...Dxf2+. Wie wehrst du …?“). Jetzt beginnt der nächste Satz in der Stellung davor; Plan einer Seite nach echtem Zug läuft
  weiter. (2) Fehlerkarte „Aus deiner Partie: Sg5 war nicht gut. Was greift der Springer f6 an?“ zeigte bei ausstehendem Zug gar
  nichts (verdeckter Zug nahm die Frage mit). `VERWORFEN` („war nicht gut/schlecht/ein Fehler/falsch“, „Statt <Zug>“) macht den
  Satz zur Variante. Nachgeschärft: weiter in der gedachten Stellung, wenn der nächste Satz eine Figur nennt, die nur dort steht
  („Der Springer c6 …“ nach „Gegen ...Sc6“); `ALTERN`: Zug mit Nummer nach „gegen“ in einer Aufzählung mehrerer „gegen“ nur als
  Feld (sonst 1.e4 d5 c6 unter „Gegen 1.e4 spielst du Caro-Kann, …“). Vergleich alt/neu (Basis 6ec798a) über alle `texte()` +
  Zieltexte: 51 von 15 646 Texten anders; satzweise (Figur/Pfeil weg oder neue Züge) 6 Sätze, 5 richtiger oder gleichwertig,
  1 schlechter (Idee london-b2 „Tempo gegen die Dame“: d8 statt gedachter b6, zur Grundstellung) – in docs/zeigen.md. Keine
  nicht-Fälle gelockert. Tests: zwei neue Regeln in `tests/zeigen.test.mjs` und Fehlerkarte mit `vorfuehrung`. Abdeckung in `docs/zeigen.md` neu geschrieben (Textzahl kleiner durch Daten auf main).
- **ZG.10 neunter Teil (29.12.)**: Regel „Ziele anderer Lektionen“ in `schritte()` (`WAHL`): Ein Satz, der mit „In anderen
  Lektionen“ beginnt, startet in der Stellung der Karte (auch nach einem Titel mit Zug, „Ziel: Zweispringer mit 4.d3: …“), seine
  Züge sind Wahlen und werden nur als Zielfeld markiert (Rochade: Feld des Königs). Vorher war der Satz bei ausstehendem Zug in
  68 Zieltexten leer (verdeckt, weil eigene Züge aus der Kartenstellung oder nach dem verdeckten Titelzug), jetzt 0. Vergleich
  alt/neu über alle `texte()` und Zieltexte: nur diese 73 Sätze ändern sich; Lösungszug nie vorgespielt (Prüfung A 0, B 2 wie
  bisher). Test: neue Regel mit je zwei greift/nicht, im Test „Gedachter Zug“ prüft der Fall „Gegen ...c5 und ...Db6 …“ den
  Rückweg jetzt mit „Wer deckt b2?“ (schlägt vor 590063f fehl), weil „In anderen Lektionen …“ nun die eigene Regel trifft. Kein Satz geändert.
- **ZG.10 zehnter Teil (29.12.)**: Konditional nach Vorspann (`istVariante()`: Verb am Anfang auch nach „…:“ ohne Komma im
  Vorspann) und „geht nicht“ (`VERWORFEN`: nur wenn der Satz mit dem Zug beginnt, „...d5 geht vorerst nicht.“). Beide Sätze sind
  Varianten; die Frage danach steht in der Stellung der Karte und behält bei ausstehendem Zug ihre Figur (stafford 0.12 q: Läufer
  c5; sizi-bdrachen-maroczy 0.15 q: Läufer c8). Offen 305 → 303. Vergleich alt/neu über alle `texte()` und Zieltexte: 35 Sätze,
  davon 4 im Bild (diese beiden Texte), 31 Konditionale nach „Merke:“, „Merksatz:“ o. ä. nur im Kennzeichen Variante (gleiche
  Züge, kein Folgesatz anders). Test: neue Regel mit je zwei greift/nicht. Kein Satz geändert.

- **ZG.5 erster Teil (29.12., 6d0b119, Gate grün auf Merge ce7270f, 1139 Tests)**: `frageStellung(a, n, q, de)` in `kette.js`
  (vorher nur im Werkzeug): Stellung der Warum-Frage im Kofferpacken – vor dem Zug, den die Frage mit Nummer nennt, sonst nach dem
  eigenen Zug n, mit dem Zug davor als letztem Zug. `warumFrage` setzt das Brett für Frage und Erklärung dorthin und nach „Weiter“
  zurück auf das Ende des Blocks; die Abdeckung nutzt dieselbe Funktion (Zahlen unverändert). Test `tests/zeigen-koffer.test.mjs`
  (Beispiel london-h 5, alle Linien, Lauf mit Attrappen; ohne Fix rot). Kein Satz geändert. ZG.5 bleibt offen.
- **ZG.5 dritter Teil (29.12., a071d8e, Spur-Gate grün: 1143 Tests, check ok)**: `zeigZeile(fen, pv, n, ich, {erklaert})` in `app.js`
  ersetzt `show(pvLine(…))` beim Verwerten, im Endspiel (Zug daneben) und nach „Stark!“ in `chance()`: je Zug ein Satz `wer + zugSatz`
  über `say`, `still(700,p)` wartet auf die Vorführung, dann `B.set`. Den ersten Zug führt der Satz davor (`zeile`) vor. In `chance()`
  steht `B.set(f)` jetzt vor dem „Stark!“-Satz (vorher las die Schicht ihn in der Stellung nach dem Zug, und `B.set(f)` beendete die
  Vorführung). `show` bleibt nur für `antwortZeig` (be.test 990 injiziert es). Test in `tests/zeigen-tempo.test.mjs`. ZG.5 bleibt offen.
- **ZG.5 vierter Teil (29.12., bc9f8a5, Gate grün auf Merge f92327e: 1144 Tests, check ok)**: Browserprüfung der „Stark!“-Folge
  (Giuoco-Falle, Txf7, 390×844, Protokoll je gezeichnetem Bild): Die Figur zog doppelt, aber nicht wegen der Übergabe `ende()` →
  `B.zeig(null)` → `B.set(z.after)` (läuft ganz in Mikrotasks, kein Zwischenbild), sondern weil `zeigen.js` in „Txf7 schlägt den
  Springer auf f7.“ die Umschreibung „schlägt … auf f7“ als zweiten Zug las und Lxf7 dazuspielte; der nächste Satz setzte zurück und
  zog Lxf7 noch einmal (ebenso Kxf7). Behoben in `teil()`: Nach einem genannten Zug desselben Teilsatzes beschreibt eine Umschreibung
  mit gleichem Ziel ohne eigenes Subjekt, andere Seite oder „zurück“ diesen Zug. Alt/neu über alle `texte()`: 25 Sätze (Warum,
  Widerlegung), nur weggefallene Phantomzüge, dadurch stimmen dort jetzt Pfeile. Browser danach: jeder Zug genau einmal. Neue
  Regel in `tests/zeigen.test.mjs` (ohne Fix rot). Beobachtet, so gewollt: nach dem eigenen Zug setzt „Stark!“ das Brett auf die
  Stellung davor, die Vorführung spielt ihn dann mit Satz. ZG.5 bleibt offen.

## Annahmen (ohne Rückfrage getroffen)

- ZG.5 (29.12., 7aaf4e3): Folgen aus Daten laufen über `folgeZeig` → `say` → Schicht; `still(ms, p)` (mit Pfeil) wartet auf die
  Vorführung des Satzes zum Zug, wenn sie genau diesen Zug spielt (`Zg.spieltZug`), sonst Pfeil wie bisher. Der Weg über `still`
  ist gewählt, weil die be-Tests `folgeZeig` mit fester Namensliste ausführen (keine neuen Namen im Abschnitt BE.9 möglich) und
  den `say`-Aufruf per Regex festhalten. Pfeil des vorigen Schritts wird vor dem Satz gelöscht (`B.arrows([])`), sonst liefe ab
  Schritt 2 nichts von selbst. Bleibt Pfeil: Bauernzug als nacktes Feld („h7 droht die Umwandlung“), Einstellung „nur auf Tippen“.
  Im Browser (ZG.6) prüfen: bei Schritt 2+ zieht die Figur genau einmal (Ende der Vorführung, dann `B.set`, nur Mikroaufgaben dazwischen).
- ZG.5 (29.12.): `kette.js` gehört nicht zu den ZG-Dateien, nur `warumFrage` und ein neuer Export `frageStellung` daneben sind
  geändert (RU.4/RU.9-Teile unberührt); bei einem Konflikt mit ru dort nachsehen.

- Züge eines Satzes ohne Variante gelten für die folgenden Sätze desselben Absatzes; Züge einer Variante nur im eigenen
  Satz, danach wieder die Stellung davor. Ein neuer Absatz (Zeilenumbruch) beginnt wieder bei der übergebenen Stellung.
- Variante: Verb am Satzanfang mit Subjekt danach und Komma („Nimmt der Läufer ihn, …“), „Wenn“/„Falls“, Frage am Satzende,
  „Nach …?“ (Zug mit Fragezeichen), Konjunktiv und „kann/kannst/können“.
- Ein nacktes Feld („e4 besetzt das Zentrum“, „hält e5 und d4“) ist ein Feld, kein Bauernzug – außer mit Zugnummer, mit
  „...“ oder direkt neben anderen Zügen („1.e4 e5 2.Sf3“). Ein Zug mit Zugnummer wird nur gespielt, wenn Nummer und Farbe
  zur Stellung passen (bei EPD ohne `zugNr` zählt nur die Farbe). Scheitert ein Zug einer Folge, entfällt der Rest der Folge.
- Ein genannter Zug, der schon auf dem Brett steht (Nummer und Farbe des vorigen Halbzugs, passende Figur auf dem Zielfeld,
  oder `letzter`), wird nicht gespielt; sein Feld trägt `letzter:true`.
- Umschreibung und Notation desselben Zugs („tauschst du auf d6 (11.Lxd6 …)“) ergeben einen Zug.
- „zielt auf“ verlangt vorerst freie Linie (kein Röntgen); in ZG.4 anhand der Abdeckung prüfen.
- ZG.4: Ein Plan aus Zügen einer Seite („Plan: Nf3, dann Bc4“) wird ganz gezeigt; die andere Seite setzt aus (Zug mit
  getauschter Seite am Zug, nur ohne Schach), die Züge tragen das Kennzeichen Variante.
- ZG.4: Kofferpacken-Fragen gemessen zur Stellung vor dem Zug, nach dem die Frage fragt; die App zeigt sie heute zur Stellung
  des Bretts (`warumFrage` in `kette.js` übergibt keine Stellung) – für ZG.5 notiert.

- ZG.10 (siebter Teil): Der Aufgabenkasten führt nur dann von selbst vor, wenn beim Start ein Zug aussteht und reine Marken
  bleiben; ohne ausstehenden Zug bleibt er still wie seit ZG.3.
- ZG.3: Zeitmessung heißt Zeit von der Frage bis zur Antwort (Taktik `fast`, Fehlerkarte `sek`, Sicher/Falle, Partieblick,
  Entscheidung); geprüft: vor keiner dieser Messungen läuft eine Vorführung (neuer Stand, `can` oder Aufgabenkasten ohne
  Vorführung). Seit ZG.10 (siebter Teil) zeigt der Aufgabenkasten bei ausstehendem Zug reine Marken von selbst; der erste
  Tipp oder die erste Taste beendet sie und zählt als Eingabe, eine laufende Uhr (`zgUhr`) sperrt sie weiter. Die Dauer ganzer Abläufe (`sek` in `lektionFertig`, geführte Blickschule `bsMerke`) zählt nicht dazu; sie
  enthält schon heute Stimme und Pausen.
- ZG.3: Grenzwert der Vorführung ohne Ton = Lesedauer (62 ms je Zeichen, mindestens 1,8 s je Satz); Lektionen werden dadurch
  ruhiger, weil `pause()` die Vorführung abwartet.
- ZG.8: „Schritte“ für Zurück/Vor sind die Sätze der laufenden Erklärung, nicht die Schritte der Übung (eine Lektion
  zurückzuspulen hieße Sondercode je Ablauf und änderte den Stand). Pause lässt die Stimme verstummen (voice.js kann nicht
  anhalten, Verdrahtung gemeldet); nach Weiter läuft die Vorführung still. Überspringen geht bis zum nächsten Schritt des
  Lernenden, nicht nur bis zum Ende der einen Wartezeit (sonst einmal tippen je Zug einer gezeigten Folge).

- ZG.9: „Dieselbe Karte oder Stellung“ = gleiche Stellung (Brett beim Erscheinen, ohne Zugzähler) und gleicher Wortlaut. Die
  Aufrufer übergeben keine Kartenstellung (`fen` meist nach dem Zug), daher kein Abgleich über Karten-IDs. Stattdessen bekommt
  jede Erklärung seit der letzten Antwort in derselben Übung (`alive`) das Ergebnis der nächsten Antwort im Protokoll
  (`k:'a'` mit `o`, Lektion `k:'l'` ohne Fehler; mehrere: alle müssen richtig sein). Eine Erklärung nach der Antwort (z. B. Idee
  nach einer Taktikaufgabe) zählt zur nächsten Aufgabe derselben Übung. Darum gilt zusätzlich ein Fehler-Merker (`zgFehl`): Nach einer
  falschen Antwort ist jede Erklärung voll, bis eine richtige Antwort derselben Übung verbucht ist, gleich ob sie vor oder nach der
  Antwort erscheint. Eine neue Übung löscht den Merker. Kurzfassung nur, wenn der Rest nach dem ersten Satz mindestens 25 Zeichen
  hat (nie nur „Lxc6.“ aus „Lxc6. Genau.“). Fehler- und Taktikkarten melden `ok` nur ohne Fehlversuch (geprüft). Gezählt wird beim
  nächsten `say()`, gespeichert mit dem nächsten `save()`.
- ZG.9: Die Stimme spricht in der Kurzfassung nur den ersten Satz. Gibt es dafür keinen eigenen Clip, bleibt sie still
  (`voice.js` bildet keine Ersatzstimme).

- ZG.10 (erster Teil): `node tools/zeigen-abdeckung.mjs --ohne` listet je Übungsform die festen Texte, die ein Feld, einen Zug
  oder eine bestimmte Figur („den Turm“, „deinen e-Bauern“) nennen und auf dem Brett nichts zeigen (Bedingung wie `zgText`).
  Bewusst ausgenommen: Frage der Lektion vor dem eigenen Zug, Materialbilanz am Ende der Widerlegung. Stand: 678 offen
  (Lektion 642, davon 480 Tipps; Kofferpacken 34; Warum 1; Begleiter 1), 254 ausgenommen. Felder und Züge ohne Bild: keine.
  Bekannte Fälle in `tools/zeigen-ohne.json`, `npm run check` meldet neue als Hinweis (kostet rund 20 s). Laufzeittexte
  (Taktik-Folge, Fehlerkarte, Coach-Partie, Vertiefung, Matt, Endspiele, Sparring) und Ausgaben an `say()` vorbei sind nicht
  erfasst; so in `docs/zeigen.md` vermerkt. ZG.10 bleibt offen, bis die geführten Abläufe 0 offene Fälle haben.

- ZG.10 (fünfter Teil, 29.12.): Steht ein Zug aus, läuft die Vorführung einer Frage oder eines Tipps von selbst, wenn sie nur
  Marken in der echten Stellung zeigt (`Zg.nurMarken`, Bilder beim Start mit `verdeckt()` neu berechnet); bleibt ein Zug übrig
  (Drohung des Gegners), nur auf Tippen. Solche Bilder sperren `B.can` nicht (Namenskarte und `vtMehr` lesen bzw. sichern es).
  Befund „erster Tipp verlor den Zug“: Tipp war schon abgedeckt, jetzt auch die erste Taste (beendet und wirkt). Lauf über die
  Lektionsfragen mit Eingabe: 939 zeigen jetzt von selbst Marken, 262 haben einen Zug (nur auf Tippen); Stichprobe der 163 mit
  Marke auf einem nicht wörtlich genannten Feld: es ist die genannte Figur („Seine Dame“, „Sein König“), kein Lösungsfeld.

- (29.12.) ZG.10 sechster Teil – Lücken der Tipp-Verdrahtung geschlossen (nur Code, kein Satz geändert; Textschluss beachtet):
  Nach einem falschen Zug (ohne eigene Fallen-Antwort `x.w`) kommt der Tipp `x.h` jetzt erst nach `wrongShow`, wenn das Brett
  wieder auf der Aufgabe steht, und mit `ziel:x.m` – vorher bezog er sich auf die Stellung nach dem Fehlzug, und der erste
  Widerlegungszug brach seine Vorführung ab. Bei ausstehendem Zug zeigt er wie der erste Tipp nur reine Marken. „Ausführlich“
  (`zgAusf`) gibt `ziel` weiter. Test in `tests/zeigen-einbau.test.mjs` (jede Ausgabe von `x.h` mit `ziel:x.m`). main hereingeholt,
  Gate grün (1099 Tests, check ok).

- (29.12.) ZG.10 zwölfter Teil – Figur, die der Zug angreift: Tipps und „Auch gut“-Antworten nennen die angegriffene Figur
  nur mit Artikel („Greif den Läufer an.“, „Du vertreibst den Springer.“, „Die Dame muss ziehen.“). `bestimmt()` in `zeigen.js`
  nimmt dafür den gesuchten Zug (Tipp, `opt.ziel`) bzw. den eigenen letzten Zug (`opt.letzter`) und markiert die gegnerische
  Figur der Art, die er angreift, wenn es genau eine ist (Greif/Jag/Frag/Vertreib/Verjag/Fessel/Triff davor oder „wird
  vertrieben“, „muss ziehen/weichen“, „zur Rede“ danach). Vergleich alte/neue Bilder über alle `texte()`: 77 geändert, alle
  durchgesehen (immer die gemeinte Figur). Offen 278 → 253. Neue Regel in `tests/zeigen.test.mjs` (4 greift, 3 nicht);
  der nicht-Fall „Nach 4.c3 geht ...d5 nicht mehr.“ prüft nur noch Kennzeichen und c3. main 250a989 hereingeholt, Gate grün
  (1131 Tests, check ok, `--ohne` 0 NEU).

- (29.12.) ZG.10 dreizehnter Teil – Schlagen im Tipp: „Nimm den Läufer.“, „Schlag den Bauern.“, „Nimm seinen Bauern.“, „Hol
  dir den Bauern.“ markieren die Figur, die der gesuchte Zug (`opt.ziel`) schlägt (neue Funktion `geschlagen()` in `zeigen.js`
  neben `gesucht()`; auch wenn der Satz den Zug umschreibt, dann nimmt `verdeckt()` den Zug, die Marke z 0 bleibt; en passant der
  Bauer neben dem Ziel). Nur Befehl/du-Form (`handelt`), Art/Farbe/Linie passend, nicht „dein…“, nicht Mehrzahl, nicht WEG.
  Vergleich alt/neu über alle `texte()`: 8 Bilder geändert, alle richtig. Offen 253 → 245. Tests: 3 greift, 2 nicht. Gate grün
  (1136 Tests, check ok, `--ohne` 0 NEU).

- (29.12.) ZG.5 Plan-Satz der Zugkarte (dbd2ec9): `zugKarte` in app.js gibt `W.plan.s` die Stellung nach Lektionszug und erster
  Antwort (`plan.f[0]`) über `say(p,'stat',p,{fen})` mit, so wie `tools/zeigen-abdeckung.mjs` ihn misst. Vorher stand das Brett nach
  dem eigenen Zug und „Plan: Sf3, dann Lc4“ war für die Seite am Zug nicht spielbar: über alle 59 Plan-Sätze in warum.json spielt die
  Schicht jetzt in 50 Fällen Züge (vorher 24). Test „ZG.5 Plan-Satz der Zugkarte …“ in tests/zeigen-einbau.test.mjs (führt
  `zugKarte` mit echten Karten aus). Gate grün (1146 Tests, check ok).

## Nächster Schritt
Textschluss 13:00 (Integrator, zg-schluss2): Spur übergeben, `done` gesetzt. **Was noch fehlt:**
1. **ZG.5 Musterkarten (Spur ru, baum.js):** `musterLauf` spielt seine Folgen selbst (`spiele`, `K.weiter`, Unterschied-Folge:
   `Br.arrows` + `Br.set` je Zug, die Sätze gehen über `ctx.say` ohne Stellung). Das ist der letzte zweite Mechanismus neben der
   Schicht. Vorschlag an ru: je Zug `say(t,'',t,{fen:<Stellung vor dem Zug>})` statt eigenem Pfeil/Set, oder die Folge über
   `fzSpielen` (folgen.js). Bis dahin ZG.5 nicht abgehakt; alle anderen Quellen (Widerlegung, Warum, Faustregeln, Taktik-Folge,
   Plan-Satz) laufen über die Schicht.
2. **ZG.6 Browser (390×844), nicht gemacht:** fünf Stellen (Kofferpacken-Pflichtfall ist vom Integrator geprüft), dazu ungeprüft:
   `antwortZeig`, Faustregel Satz drei, Plan-Satz der Zugkarte, Widerlegung Schritt 2+ (Figur genau einmal gezogen), Folge nach
   „Stark!“ in der Falle des Tages, Tipp-Pfeil in `B.pf` nach dem Zug. Skript-Vorlage `/tmp/zgpw/zg10.mjs` (falls noch vorhanden).
3. **ZG.10, 242 offene Texte** (alle Lektion; `node tools/zeigen-abdeckung.mjs --ohne | grep OFFEN`): 101 Fragen, 82 Tipps,
   25 „Auch gut“, 11 Fallen-Antworten, 23 Intros/Ideen/Schlüsse. Designfrage: 45 Fragen nennen einen eigenen künftigen Zug, den
   `verdeckt()` herausnimmt – darf dann nur das Feld bleiben? `verdeckt()` nicht pauschal lockern. Rest: König/Dame ohne prüfbare
   Beziehung, Mehrzahl („Tausche die Damen“), Pronomen („Fessle ihn …“), „ist weg“. Texte der Lektionen bleiben unverändert.
4. **voice.js pause/resume** (wiring, Integrator): damit die Stimme nach „Weiter“ mitläuft statt bei Pause zu verstummen.
