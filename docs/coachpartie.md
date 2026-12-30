# Coach-Partie (`coachpartie.js`)

PLAN.md, Abschnitt 21: Eröffnungen mit dem Coach üben statt Linien pauken. Der Coach ordnet jeden eigenen Zug unter den
Möglichkeiten ein, begründet ihn, lässt die Wahl und spielt wie echte Gegner. Aufbau: Urteil (CO.1), Runde und Ablauf
(CO.2), Fallen-Runde (CO.3, CO.9), Einstiege (CO.4), Vertiefen (CO.5), Lernstand (CO.6), was der Coach sagt und was nicht,
alle Schwellen auf einen Blick, feste Sätze (CO.8). Die Browserprüfung (CO.7) steht im Statusbericht der Spur.

Module: `coachpartie.js` (rein: Urteil, Runde, Fallen, Lernstand, Sätze; kein DOM, keine Engine), `coachpartie-lauf.js`
(Ablauf auf dem Bildschirm über einen übergebenen Kontext), `app.js` `coLauf` (holt die Quellen an einer Stelle).

## Urteil über den Zug (CO.1)

```js
import * as Co from './coachpartie.js';
const r = await Co.urteil(fen, 'Bf4', {baum: {weiss, schwarz}, wert, rechne, warum, unterschied});
// r = {stufe, rang, abstand, bester, haupt, quelle, cp, bestCp, autopilot, weg, folge, mehr, gruende:[{art, text}], satz, fertig}
```

Wie `widerlegung.js` (WL.6) in zwei Teilen, damit der Coach sofort antwortet:

- `urteilKurz(fen, zug, quellen)`: Stufe, Rang, Abstand, Autopilot, Gründe und Satz nach **höchstens zwei** Aufrufen von
  `rechne` (Varianten vor dem Zug; ist der Zug nicht darunter, die Stellung danach), aus dem Baum ohne Aufruf. Keine
  Folge; bei `ungenau` und `fehler` steht `weg` (Ergebnis entlang der schon gelieferten Zeile, siehe Gründe) und
  `mehr: true`, wenn es etwas zum Nachrechnen gibt.
- `urteilMehr(r, quellen)`: rechnet die Folge (`widerlegung.js`, bis zu sieben Aufrufe), Gründe und Satz neu; die Stufe
  bleibt. Ohne `mehr` gibt es `r` unverändert zurück. Der Ablauf ruft es erst, wenn er die Folge zeigt, und sagt dann
  nur die Folge und `neu` (Gründe, die die Kurzfassung noch nicht hatte), nie den ganzen Satz noch einmal. Was die
  Kurzfassung gesagt hat, nimmt `urteilMehr` nicht zurück: trägt die Folge nicht (bricht ab oder bleibt offen), bleibt
  `weg` der Grund.
- `urteil` = beides nacheinander (Werkzeuge, Tests).

- `baum`: Bäume aus `baum.js` (`Bm.baum(daten,'weiss'|'schwarz')`), auch ein einzelner Baum. Gesucht wird über den
  FEN-Schlüssel, also auch nach Zugumstellung und ab einer benannten Stellung; genommen wird der Baum der Seite am Zug.
- `wert(fen)`: vorgerechnete Zeilen wie `rechne` oder `null`.
- `rechne(fen, {alle, multi})`: Stockfish im Browser, dieselbe Schnittstelle wie in `widerlegung.js` (`[{cp, pv, depth}]`,
  cp aus Sicht der Seite am Zug, Matt = ±(10000−10n)). Das Urteil fragt mit `multi: 3`.
- `warum` (optional): `warum.json`. `unterschied(fen, zug, bester)` (optional): Satz der Spur ru, wenn es sie gibt.

### Quellen in dieser Reihenfolge

1. **Repertoire-Baum.** Der eigene Zug `e.m` ist `bester` („Das ist der Zug deines Repertoires.“), ein Zug aus `e.ok`
   ist `gleich`. Dafür wird nicht gerechnet. Der Baum hat für `ok`-Züge keinen eigenen Wert; sie stehen dort, weil
   `tools/repertoire.py` sie mit Stockfish (Tiefe 16) als gleichwertig gefunden hat.
2. **Vorgerechnete Werte** (`wert`), heute der **Vorrat** (Spur vr, `vorrat/<paket>.json`, `docs/vorrat.md`): alle dort
   eingeordneten Züge einer Stellung als Zeilen (Wert der Stellung aus Sicht des Ziehenden minus Abstand `d`, Zeile = Zug
   und Folge `f`, sonst der Weg des Baums). Verglichen wird unter den ersten drei wie bei der Rechnung; ein Zug weiter
   hinten bekommt seinen Wert aus dem Vorrat (Rang `null`), ohne zu rechnen. Eine Folge, die nicht spielbar ist, gilt als
   fehlender Wert.
3. **Rechnung im Browser** (`rechne`, drei Varianten). Ist der gespielte Zug nicht unter den drei, wird die Stellung
   danach gerechnet und ihr Wert umgedreht; sein Rang ist dann `null` („nicht unter den drei besten“).

Ohne Baumtreffer und ohne Wert gibt es kein Urteil: `stufe: null`, `fertig: false`, Satz „Die Rechnung ist hier noch
nicht fertig.“

### Stufen und Schwellen

| Stufe | Bedingung | Begründung der Schwelle |
|---|---|---|
| `bester` | Zug des Repertoires oder Rang 1 (gleicher Wert wie der beste zählt als Rang 1) | – |
| `gleich` | `ok`-Zug im Baum oder höchstens **10** Hundertstel hinter dem besten | 10 cp liegen unter dem Rauschen einer Rechnung im Browser (Tiefe und Lauf ändern den Wert eines Zugs um diese Größe); TASKS CO.1 |
| `spielbar` | Rang 2 oder 3, höchstens **40** Hundertstel hinter dem besten, kein Materialverlust auf dem eigenen Weg | 40 cp ist auch die Grenze, ab der `tools/repertoire.py` einen Notizzug verwirft: Was darunter liegt, darf ein Repertoire sein. Materialverlust: `widerlegung.js` `vorschau` entlang der Zeile des Zugs, wie `urteilVon` |
| `ungenau` | sonst unter **150** Hundertstel | – |
| `fehler` | ab **150** Hundertstel | Dieselbe Grenze, ab der `repertoire.json` einen Gegnerzug als Fehler (`k:'f'`) führt (`sf.fehler`); Baum und Coach nennen dasselbe einen Fehler |

- **Außerhalb der drei Varianten** (Rang `null`) gilt ein Zug, der höchstens 40 Hundertstel verliert und kein Material
  hergibt, ebenfalls als `spielbar` („Dein Zug ist nicht unter den drei besten, aber nah dran.“). Er ist mindestens
  viertbeste Möglichkeit; ihn „ungenau“ zu nennen, weil die Rechnung nur drei Varianten zeigt, widerspräche dem Grundsatz
  „Urteil statt richtig oder falsch“ (Beispiel aus der Aufnahme: 1.e4 c5 2.c3 lag einmal 13 Hundertstel hinter 2.Sf3 und
  war nicht unter den drei).
- **Entschiedene Stellungen.** Werte werden bei ±10 Bauern gekappt (Matt eingeschlossen). Zwei Züge, die beide
  entschieden gewinnen, haben Abstand 0; der Unterschied zwischen zwei Matts ist kein Bauernabstand.
- **Autopilot** ist kein eigener Rang, sondern ein Zusatz zu `ungenau` oder `fehler`: Der gespielte Zug ist der Zug des
  Systems aus den verwandten Stellungen, und der Baum hat hier einen anderen Zug. Verwandt heißt: die anderen Antworten
  des Gegners auf denselben Zug (Geschwister im Baum). Zug des Systems ist der eigene Zug, den dort die meisten haben,
  wenn es mindestens zwei sind. Pflichtfall: nach 1.d4 ist Lf4 der Zug gegen …d5, …Sf6, …e6, …c6, …d6; nach 1…e5 ist
  2.Lf4 ein Fehler (…exf4), also „Jetzt bist du in den Autopiloten gefallen. Gegen …d5, …Sf6 und …e6 ist Lf4 dein Zug,
  hier nicht.“ Genannt werden höchstens drei Stellungen.

### Bester Zug und Zug des Repertoires

`bester` ist immer der Zug, an dem Rang und Abstand gemessen sind (die beste Zeile der Werte oder, bei Rang 1, der
gespielte Zug); jeder Vergleichssatz („Noch besser ist …“, „Stockfish zieht … vor“) nennt ihn. Der Zug des Baums steht
getrennt in `haupt` (für „Zurück zur Hauptvariante“). Weicht er vom besten ab, sagt der Coach das als Tatsache: „Dein
Repertoire spielt hier ….“ Sonst könnte er nach 1.d4 d5 2.Sc3 „Noch besser ist Lf4“ sagen, obwohl die Rechnung Lf4
schlechter sieht als Sc3 (der Baumzug darf bis 25, aus den Notizen bis 40 Hundertstel hinter dem besten liegen).

### Gründe

In dieser Reihenfolge, jeder höchstens einmal:

1. `warum`: der Satz aus `warum.json` zum gespielten Zug (bei `bester`/`gleich` sein `warum`, sonst der Satz aus `nicht`
   des besseren Zugs).
2. `folge`: bei `ungenau` und `fehler` die Widerlegung aus `widerlegung.js` (`r.folge`); ihr Ergebnis („Schwarz gewinnt
   einen Läufer.“) ist nur dann ein Grund, wenn die Folge mit Matt oder gesichertem Gewinn endet (`ende` `matt` oder
   `gewinn`). Bei stillen Zügen bricht sie nach sieben Halbzügen ab, oft mitten in einem Tausch; dieses Material zu nennen
   wäre falsch (1.e4 e5 2.Sf3 Sc6 3.a3 endete so mit „gewinnt einen Springer“).
   Vor `urteilMehr` gilt stattdessen `weg`: die Zeile, die die Rechnung zum eigenen Zug schon geliefert hat, bis zu fünf
   Halbzüge; ein Grund nur bei Matt oder einem Gewinn, den der nächste Zug der Zeile nicht zurückschlägt. Endet die
   Zeile direkt nach dem Gewinn, bleibt es offen (kein Grund), weil das Zurückschlagen nicht zu prüfen ist.
3. `faustregel`: Warnregeln aus `faustregeln.js` (`erkenne`, Art `warnung`), nicht bei `spielbar`.
4. `unterschied`: Satz der Spur ru, wenn übergeben.
5. `warum` des besseren Zugs.
6. Sonst ehrlich der Abstand: „Stockfish zieht … vor, um 0,2 Bauern; der Unterschied ist klein.“ (bis 40 Hundertstel),
   „…; einen einfachen Grund dafür gibt es hier nicht.“ (darüber), „…; der Unterschied ist entscheidend.“ (ab 10 Bauern).
   Steht die Folge noch aus (`mehr`), sagt die Kurzfassung das nicht: erst `urteilMehr` weiß, ob es keinen Grund gibt.

### Tests

`tests/coachpartie.test.mjs` mit echten Werten aus `tests/coachpartie-faelle.mjs` (Stockfish nativ, Tiefe 16). Neu
aufnehmen: `STOCKFISH=$(which stockfish) node tests/coachpartie-aufnahme.mjs` (die Fälle der Tests stehen im Skript;
weitere als `'Züge|Zug'`, z. B. `'e4 e5|Qh5'`). Die Werte schwanken von Lauf zu Lauf um einige Hundertstel, danach die
Tests prüfen. Fehlt dem Test eine Stellung, bricht er ab.

## Die Runde (CO.2)

`runde(start, quellen, optionen)` ist der reine Zustand einer Coach-Partie; der Ablauf auf dem Bildschirm
(`coachpartie-lauf.js`) fragt ihn Schritt für Schritt ab. Start ab Zug 1 eines Systems (`{system}`; die Farbe folgt aus
dem Baum) oder ab einer Stellung (`{farbe, pfad}` oder `{farbe, fen}`: Lektion, Falle, benannte Stellung).
`quellen.system` geht auch an `urteilKurz`: an Knoten mit mehreren eigenen Zweigen (Wurzel von Weiß: d4 Londoner,
e4 Italienisch) ist der Zug des Repertoires der Zweig ins gewählte System (`eigenZug`).

### Gegnerzug

Erste Quelle mit Antwort, alles in `gegnerKandidaten` (eine Stelle, damit sich die Quelle leicht tauschen lässt):

1. `vorrat(fen)` (Spur vr): Gegnerzüge des Pakets mit Anteil ab 2 % oder Fallenzug (`fa`); eigene Stellungen nie.
2. Repertoire-Baum: Gegnerzüge `g` nach Anteil gewichtet (wie das Sparring), Linien, die du noch nicht kennst (`lu`),
   nur mit `luecken`; im gewählten System nur Züge, die darin bleiben (Caro-Kann: 1.e4, Slawisch: 1.d4).
3. `human.json`: Züge ab 2 % (`K.MENSCH_MIN`, wie die Gegnerknoten des Baums), nach Anteil.
4. `book.json`: Züge höchstens 30 Hundertstel hinter dem besten (`K.BUCH_CP`), gleich gewichtet – das Buch kennt
   keine Häufigkeit, nur Werte; 30 Hundertstel liegen im Rauschen der Buchwerte.
5. `vorrat(fen, {bester: true})`: ohne Beleg aus Partien der beste Zug des Vorrats (vorgerechnet).
6. `spiele(fen)`: Stockfish auf der gewählten Stufe.

Jede Runde anders: `gesehen` ist die Menge der Schlüssel `epd|SAN` (wie die Zugkarten `z|<epd>|<SAN>`). Ungesehene
Züge gehen vor, aber nur ab 2 % Anteil (`K.SELTEN`, wie der Vorrat): sonst käme ein Zug, den kaum jemand spielt, nur
deshalb früh, weil er neu ist. Sind alle gesehen, wieder nach Anteil.

### Ablauf und Schwellen

- Vor dem eigenen Zug sagt der Coach, wo man steht (`lage`): Name, wenn er neu ist, den Zug des Gegners, ob er vom
  Plan abweicht oder ein Fehler ist, den Hinweis des Baums. Nie den erwarteten Zug: Hinweise, die ihn englisch oder
  deutsch enthalten, und die Hinweise zu Fehlern des Gegners („bestrafen: dxe5“) entfallen. Was der Gegnerzug ändert,
  kommt aus den Hinweisen des Baums zur Stelle (Übergang, Zugumstellung; der Hinweis zum Gegnerfehler nicht, dafür
  steht „Das ist ein Fehler des Gegners“) und vom Begleiter (`quellen.begleite`, mit dem ganzen Weg ab Grundstellung,
  auch dem Startweg einer Lektion; ab bloßer Stellung ohne Weg schweigt er); alles durch denselben Filter, jeder Text
  einmal. Fallen-Notizen des Baums kommen erst, wenn der Zug steht (`hinweise` von `antworte` bzw. `waehle`): sie nennen
  oft die Lösung („Antworte sofort 4.d4!“), und der Coach stellt die Falle, statt sie anzukündigen (PLAN 21.5).
- `bester`, `gleich`: weiter. `spielbar`: Wahl „In meiner Variante weiter“ oder „Zurück zur Hauptvariante“ – nur im
  Baum; außerhalb gibt es keine Hauptvariante, zu der es zurückginge, dann geht es weiter.
  `ungenau`, `fehler`: Folge zeigen (`mehr`, `mehrSaetze`: nur Schritte und neue Gründe, nie der Satz der Kurzfassung
  noch einmal), zurücknehmen, neu versuchen. Nach dem zweiten Fehlversuch (`K.VERSUCHE`) zeigt der Coach den Zug und
  spielt ihn: eine dritte Runde Raten lehrt nichts mehr, und die Runde darf nie hängen.
- Ende vor dem eigenen Zug nach Zug 12 bis 15 (`K.ENDE_VON`, `K.ENDE_BIS`, je Runde per Zufall): der Baum reicht in
  den Kernsystemen bis Halbzug 20, danach ist die Eröffnung gespielt. Entschieden ab 300 Hundertsteln nach dem eigenen
  Zug (`K.ENTSCHIEDEN_CP`, eine Figur): weiter üben lehrt dann keine Eröffnung mehr. Matt, Remis und Wunsch immer.
- Abschluss: Abweichungen (erster Versuch nicht der Zug des Repertoires, bei `gleich` außerhalb des Baums nicht),
  was merken (Gründe der ungenauen Züge und Fehler, höchstens drei), Karten (Stellen mit `ungenau` oder `fehler` im
  ersten Versuch, mit dem Zug des Repertoires, sonst dem besten), neu gesehene Schlüssel für die nächste Runde.

Tests: `tests/coachpartie-runde.test.mjs` (ohne Rechnung: Züge im Baum brauchen keine, sonst Werte aus den Fällen oder von Hand).

### Auf dem Bildschirm (`coachpartie-lauf.js`)

`coachLauf(ctx, start, quellen, opt)` bekommt wie `baumSparring` alles übergeben (`ctx`: Brett `B`, `say`, `ask`, `acts`,
`input`, `choose`, `pause`, `alive`, `bar`, `de`, `talk`, `hint`, `begleite`); er rechnet nicht selbst und kennt weder
`engine.js` noch `app.js`. Je Schritt der Runde:

- Gegnerzug: Brett setzen.
- Eigener Zug: die Sätze der Lage, dann der Zug (oder „Runde beenden“, ohne Umweg über `app.js`: der Knopf und das Brett
  laufen um die Wette). Das Urteil der Kurzfassung genau einmal je Antwort. `wahl`: die zwei Knöpfe aus `WAHL`.
  `nochmal`: Folge über `s.mehr` und `mehrSaetze` auf dem Brett, dazu nur die neuen Gründe, „Zurücknehmen“, Brett vor den
  Zug, „Nimm den Zug zurück …“. `zeigen`: „Hier spielst du …“, Brett nach dem Zug; der Satz des Urteils nicht noch einmal,
  wenn er derselbe ist wie beim ersten Versuch.
- Weiter nach einem Zug, der steht (co-q4): bei `bester` und `gleich` ohne Klick, sobald der Satz gesprochen bzw.
  vorgeführt ist – `pause` mit der Lesezeit (`lesezeit`: `K.LESE_MS` 62 ms je Zeichen wie `zeigen.js` `ablauf`, mindestens
  `K.LESE_MIN` 1,8 s; Stimme und Vorführung verlängern, `pause` wartet auf beide). Ein Tipp aufs Brett (`ctx.ueberspring`,
  in `app.js` „Überspringen“ der ZG.8-Leiste) oder „Überspringen“ kürzt ab. Die Zeile der Angebote (CO.5) steht dabei ohne
  „Weiter“ und bleibt für diesen Zug bis zum nächsten eigenen Zug erreichbar: während des Gegnerzugs und neben dem Zug (vor
  Tipp und „Runde beenden“). Ein angetipptes Angebot hält den Ablauf an, `vertiefen` mit `zuerst` und `heim` (Brett von
  jetzt), danach die volle Zeile mit „Weiter“; der offene Zug bleibt offen. Mit 12 bis 15 eigenen Zügen je Runde sind das
  ebenso viele Klicks weniger (CO.7). Bei `spielbar` (Wahl), `zeigen`, `ungenau` und `fehler` wie vorher. Tests:
  `tests/coachpartie-q4.test.mjs`.
- Platz für den Text (CO.10, 390×844): Die Zeile der Angebote ist **eine** rollbare Reihe kleiner Knöpfe (44 px,
  `acts` mit `art:'reihe'`), „Weiter“ rechts fest (`position:sticky`); die Wahl steht als Paar nebeneinander (`'paar'`).
  „Runde beenden“ liegt auf der Zurück-Taste: `ctx.zurueck(f, Beschriftung)` (app.js setzt `halt` und den Namen der Taste
  für Vorleser), nur solange der eigene Zug offen ist; danach führt Zurück wie sonst aus dem Ablauf. Ohne `ctx.zurueck`
  (Tests, andere Aufrufer) bleibt der Knopf in der Zeile. Die Leiste der Vorführung (app.js, gilt für alle Abläufe) ist eine
  Zeile Zeichen in der Kopfzeile über dem Titel (Zurück und Ton bleiben frei) und nimmt dem Verlauf nichts; der Name der
  Eröffnung (`#vtname`, Spur vt) steht ebenfalls dort an Stelle des Titels und ist antippbar, sobald keine Vorführung läuft
  (also beim eigenen Zug). Auswahlen mit bis zu drei Knöpfen (Wahl, Ende einer Fallen-Variante, Ende der Runde, Menü der
  Vertiefung) stehen in einer Zeile (`'paar'`). „Zeig es mir“ ist ein ▶ im
  Text, Tippfläche 44 px. Nennt der Satz den Zug schon („Sf3 ist so gut wie …“), fällt der vorangestellte Zug eines
  Grundes weg (`satz`). Tests: `tests/coachpartie-co10.test.mjs`.
- Ende: der Satz des Endes, der Abschluss (wo abgewichen, was merken, Karten), „Noch eine Runde“ mit allem, was schon
  gesehen ist (Ungesehenes zuerst) oder „Fertig“. Rückgabe `{runden, abschluss, alle, gesehen}`; verbucht wird beim Einbau.

Alles Gesagte läuft über `say`, damit die Vorführung auf dem Brett (Spur zg) von selbst greift. Feste Sätze sprechen,
Sätze mit Zug oder Zahl bleiben stumm; Begleitersätze behalten Klasse und Stimme. Züge stehen in deutscher Notation, auch
nach „…“ (`deText`: `de` aus `explain.js` wandelt nur nach Leerzeichen, Punkt oder Klammer). Tests:
`tests/coachpartie-lauf.test.mjs` mit einem Schein-Kontext.

## Fallen-Runde (CO.3)

PLAN 21.5: „Selbst üben“ heißt eine Runde ab dem ersten Zug. Der Coach stellt die Falle, indem er ihre Züge spielt; er
kündigt sie nicht an und sagt den Zug nicht vor.

```js
const f = Co.falleAusLektion(L);            // oder Co.falleAusFolge(F, baum), Co.falleAusTrap(t)
const V = Co.varianten(f, {baum, mensch, buch, vorrat});
const s = Co.runde(Co.falleStart(f, V[0]), quellen, {rng});   // weiter wie jede Runde: schritt, antworte, waehle, abschluss
```

Quellen einer Falle, jede wird zu `{farbe, pfad, ab, ok, alt, extra}` (`pfad` in SAN ab der Grundstellung, `ab` = Stelle,
an der der Gegner abzweigen kann):

- **Lektion** (`istFallenLektion`: `kind` avoid oder „Falle“ in einer Frage): `pfad` ist die Zeile der Lektion. Abzweigung
  nach dem kritischen eigenen Zug: dem ersten mit `w` (vorgeführter Fehler), „Falle“ in `q` oder einer `v`-Variante der Art
  `falle`. `ok` der Lektion zählt als gleich gut, `alt` sind weitere Pfade. Ohne kritischen Zug gibt es nur Zeile und `alt`
  (etwa „Englund-Gambit: gegen …d6, …Lc5 und …f6“: drei Runden).
- **Folge „Zeig mir“**: die Teile als Ketten (neu ab jedem `s`; Teile mit `fen` beginnen nicht beim ersten Zug und
  entfallen). `pfad` ist die längste Kette, auf der jeder eigene Zug im Baum steht; Teile, die einen Fehler vorführen
  (`Bc3??`), fallen so weg. Der Pfad endet mit einem eigenen Zug. Abzweigung nach dem eigenen Zug an der letzten Stelle,
  an der eine Kette einen eigenen Fehler zeigt (`?`, `??`, `?!`), sonst nach dem ersten eigenen Zug mit `!` hinter dem
  Startweg.
- **traps.json**, nur Einträge im Repertoire (`trapsImRepertoire`: jede Stellung von `line` im Baum der eigenen Farbe;
  zur Zeit drei): `pfad` = `line`, `bad` (Fehler des Gegners), `punish` (deine Strafe). Abzweigung am Fehler; `best`
  gehört dazu.

`varianten`: zuerst der Pfad der Quelle, dann die anderen Antworten an der Abzweigung aus `gegnerKandidaten` (dieselbe
Stelle wie in der Partie: Vorrat, Baum, `human.json`, `book.json`), ab `K.SELTEN` (2 %), Fehler des Gegners eingeschlossen,
nach Anteil; dann die weiteren Pfade der Lektion. Eine Abzweigung läuft im Baum weiter (eigener Zug des Baums, Gegner mit
seinem häufigsten Zug), bis `K.FALLE_TIEFE` = 2 eigene Züge darauf stehen: genug, um zu zeigen, dass man die Antwort kennt
(gegen …Sb4 Sd4 und nach …c5 Tb1), ohne in eine neue Linie zu geraten. Höchstens `K.VARIANTEN_MAX` = 5 Varianten.
`vertiefung.json` (Spur vt) liegt noch nicht vor; sie käme als weitere Quelle an derselben Stelle dazu.

Pflichtfall Englund-Gambit (Lektion `englund` und Folge `zeig-london-autopilot`): Abzweigung nach 6.Sc3, drei Runden:
…Lb4 (Tb1, Tb3), …Sb4 (Sd4 hält c2, nach …c5 Tb1), …Da3 (Fehler, Sb5).

Die Runde mit `start.linie`:

- Solange die Partie der Linie folgt, spielt der Coach ihre Züge (`quelle: 'falle'`, mit der Kante des Baums für die
  Lage). Maßstab des eigenen Zugs ist der Zug der Linie (`quellen.soll`, Urteil mit `quelle: 'linie'`, wenn der Baum dort
  etwas anderes spielt: „Das ist der Zug dieser Übung.“); der Zug des Baums zählt dann als gleich gut.
- Ungenau oder Fehler: wie sonst zurücknehmen und neu versuchen, nach dem zweiten Versuch zeigt der Coach den Zug der
  Linie. Ein anderer brauchbarer Zug (bester, gleich, spielbar) verlässt die Falle: Wahl „In meiner Variante weiter“ oder
  „Zurück zur Falle“ (`WAHL.falle`). Ein Zug ohne Urteil (keine Werte) verlässt die Linie und zählt nie als bestanden.
- Ende `falle` („Hier endet die Variante.“), wenn die Linie gespielt ist und der eigene Zug darauf steht; endet sie mit
  dem Gegner (gut ein Viertel der Varianten, etwa der beste Zug aus `traps.json`, den der Baum nicht weiterkennt), nach
  der Antwort darauf: Die misst sich am Baum oder an der Rechnung, wie jeder Zug (zurücknehmen, zeigen); ohne Urteil zählt
  sie nicht. Endet die Linie mit Matt, bleibt „Matt“ das Ende, bestanden ist sie trotzdem. Das Ende nach Zug 12 bis 15
  und „entschieden“ gelten nur außerhalb der Linie (Fallen-Stellungen sind oft einseitig).
- Abschluss mit `bestanden`: `true`, wenn die Linie zu Ende gespielt ist und der Coach keinen Zug zeigen musste
  (Fehlversuche zählen nicht: PLAN 21.5, „nimmt zurück und versucht es neu“); `false` sonst (dieselbe Variante noch
  einmal); `null`, wenn die Wahl die Linie verlassen hat. Letzter Satz entsprechend `bestanden`, `nichtBestanden` oder
  `umgangen`; der Ablauf fügt nach dem Bestehen „Der Gegner kann auch anders angreifen. Nächste Variante?“ an, wenn es eine gibt
  (TASKS nennt den Satz mit „Er“; kein Satz nennt eine Person).

Annahme: Wer an einer Stelle der Linie einen gleich guten anderen Zug spielt (4.Sc3 statt Lf4), bekommt die Wahl; „meine“
spielt normal weiter, die Variante zählt dann nicht. Tests: `tests/coachpartie-falle.test.mjs`.

## Einstiege (CO.4)

- **Gruppenseite** (Eröffnungen → eine Gruppe): unter „Üben“ zuerst „Mit dem Coach spielen“ (`coachLauf` ab Zug 1 des Systems),
  darunter das Kofferpacken, jetzt „Linien festigen“. Die Gruppen in `lessons.js` und die Systeme in `repertoire.json` heißen
  verschieden; die Brücke ist fest (`SYSTEM_DER_GRUPPE`, mit Test gegen beide Dateien). `ander` (Gegen Nebenzüge) hat keine
  Gruppe und darum noch keinen Einstieg; Gruppen mit zwei Systemen (Muster) auch nicht. `baum.js` (Mein Repertoire als Baum)
  bleibt unverändert.
- **Ende jeder Lektion**: „Selbst üben“ führt in die Fallen-Runde (`falleAusLektion`). Ohne kritischen Zug (`ab` null) ist das
  die Übung der Zeile selbst ab dem ersten Zug: der Coach spielt die Züge der Gegenseite, der Kopf nennt keine Falle, und der
  Satz „Er kann auch anders angreifen“ entfällt (`falleStart` setzt `uebung`). Bei einem Nebenzug heißt die Wahl „Zurück zur
  Hauptvariante“, und wer die Linie verlässt, hört „Damit hast du die Linie der Übung verlassen.“ statt „… der Falle ausgewichen“.
  Weitere Pfade der Lektion (`alt`) folgen als nächste Varianten.
- **Heute**: Baustein `{typ:'coach', system, seite, sek}` aus `heuteItems(items, {stand, imRep})` im Format von `kette.heuteItems`.
  Fällig ist ein System mit Coach-Partie nach dem eigenen Lernstand (CO.6, unten); eines ohne, wenn der Plan des Tages eine seiner
  Kofferpacken-Linien zum Prüfen bringt (`typ 'kette'`, der Einstieg). Höchstens eines, ab 15 Minuten Tagesbudget. `plan.js` bleibt
  unverändert; `app.js` fügt den Baustein wie Kofferpacken und Sparring in den Plan ein (eine Zeile, Startgröße zählt: TE.7).
- Beide Abläufe holen ihre Quellen an einer Stelle (`coLauf` in `app.js`): Baum, `human.json`, `book.json`, Warum, Rechnung
  im Browser, Stockfish auf der Stufe; davor der Vorrat (`mitVorrat` in `coachpartie-lauf.js`): Pakete je System
  (`VORRAT_DES_SYSTEMS`: london, caro, slav → slaw), in der Fallen-Runde nach Farbe und erstem Zug (Weiß 1.d4: london; Schwarz 1.d4: slaw, 1.e4 c6: caro; Italienisch und Drachen: keins).
  `vorratQuellen` in `coachpartie.js` ist der einzige Zugriff auf die Pakete. Die Folge zu einem Urteil (`widerlegung.js`) nimmt
  die Zeilen des Vorrats ebenfalls zuerst; gerechnet wird nur mit `alle` (eine Zeile je legalem Zug) und an Stellungen ohne Knoten.
  Annahme: mit dem Vorrat zuerst greift der Filter `lu` (Linien, die du noch nicht kennst) des Baums in London und Caro-Kann kaum
  noch; der Gegner spielt, was echte Gegner spielen. Fehlt ein Paket (offline ohne Kopie,
  Italienisch, Drachen), bleibt es bei Baum, Büchern und Rechnung. `vorrat.js` steht in der Dateiliste von `sw.js`.

## Vertiefen an jeder Stelle (CO.5)

`vertiefen(ctx, stelle, quellen, opt)` in `coachpartie-lauf.js`: nach der Erklärung eines Zugs, der steht, die Zeile
„Warum?“, „Andere Variante“, „Was wäre, wenn …“, „Selbst spielen“, „Weiter“. Gebaut für jeden Ablauf (`stelle` = Stellung
vor dem Zug, Zug, Farbe, letzter Gegnerzug, Maßstab); eingebaut in Coach-Partie und Fallen-Runde. Die Angebote ändern den
Lauf nicht (keine Antwort, kein Gesehen), jedes endet mit „Zurück zur Stelle“ auf dem Brett nach dem Zug, dann kommt die
Zeile wieder: keine Sackgasse.

- **Warum?** (`kette`): die Folge des Zugs auf dem Brett (`K.FOLGE_HALB` = 6 Halbzüge: genug für Schlag und Rückschlag
  und den nächsten Plan, kürzer als jede Lektion), dann verlockende Züge, dann die Rangliste der `K.RANG_N` = 3 besten
  (wie die Rechnung, `K.MULTI`). Verlockend ist ein Zug, den mindestens `K.VERLOCKEND_MIN` = 4 von 100 Menschen der
  Stufe 1200 bis 1499 spielen (Vorrat `a`, sonst `human.json`) und der mehr als spielbar kostet (über `K.SPIELBAR_CP`);
  höchstens `K.VERLOCKEND_MAX` = 2. Ohne Vorrat braucht jeder eine Rechnung (je etwa eine Sekunde); darum höchstens
  `K.VERLOCKEND_RECHNE` = 1 davon: so antwortet „Warum?“ in Italienisch (kein Vorrat) nach höchstens 2,2 s statt bis
  3,5 s (CO.7). Grund eines verlockenden Zugs: Satz des Vorrats, Falle des Vorrats, `nicht` aus Warum, sonst der Weg
  der Rechnung, sonst sein Preis in Bauern. Ist der Zug der des Repertoires oder der Übung (`mass`), nennt die Rangliste
  keinen Platz, sondern ehrlich den Abstand („…; für dein Repertoire zählt das nicht.“).
- **Andere Variante** (`andere`): nur, wenn der Gegner vorher auch anders spielen konnte (Kandidaten wie `gegnerZug`).
  Die häufigste andere Antwort, beim nächsten Antippen die nächste; dazu der Anteil („in 12 von hundert Partien“, nur aus
  Daten), was sie will, und die eigene Antwort (Baum im System, sonst der beste Zug), vorgeführt `K.ANDERE_HALB` = 4
  Halbzüge.
- **Was wäre, wenn …**: Brett vor dem Zug, eigenen Zug ziehen, Urteil wie in der Runde (Kurzfassung, bei `mehr` die Folge
  auf dem Brett); Maßstab ist der Zug der Übung, wenn es einen gibt.
- **Selbst spielen**: eine Runde ab der Stelle über `K.SELBST_ZUEGE` = 3 eigene Züge (lang genug, um eine Idee
  auszuprobieren, kurz genug, um die Stelle nicht zu vergessen), dann „Genug probiert. Zurück zur Stelle.“

Mit co-q4 steht die Zeile bei `bester` und `gleich` ohne „Weiter“ und bleibt bis zum nächsten eigenen Zug erreichbar
(siehe „Auf dem Bildschirm“). Tests: `tests/coachpartie-co5.test.mjs`, `tests/coachpartie-q4.test.mjs`.

## Lernstand und Abwechslung (CO.6)

Liegt als `stand.co` im Lernstand von `lernen.js` (wie `stand.kette` und `stand.baum`) und wird mit ihm gespeichert. Die Abläufe
lesen und schreiben ihn über `ctx.stand`, `ctx.kat`, `ctx.save` (wie `kette.js`); ohne `ctx.stand` bleibt alles wie vorher.

- **Was eine Variante ist** (`systemVarianten`). Ein Gegnerzug an einer Stelle mit Wahl, den mindestens 5 von 100 Partien des Systems
  erreichen (`K.VAR_MIN`; die Anteile entlang des Wegs malgenommen, je Stelle auf 1 gebracht), bis Zug 12 (`K.VAR_TIEFE`, so weit
  geht jede Runde). Die Quellen sind dieselben wie für den Gegnerzug der Runde (`gegnerKandidaten`: Vorrat, Baum, `human.json`,
  `book.json`), die eigenen Züge kommen aus dem Baum, sonst der beste des Vorrats. So zählen „Ungesehenes zuerst“ und die Übersicht
  dasselbe, was der Coach auch spielt. Erzwungene Züge zählen nicht (1.e4 in Caro-Kann). Begründung der Schwelle: jeder Gegnerzug
  im Baum wären 350 bis 670 je System (nie zu überblicken); ab 5 % sind es 11 bis 17 (London 11, Italienisch 17, Caro-Kann 16, Slawisch 15, Drachen 11) – die Größe von „8 von 14“, und jede davon
  kommt in einer von zwanzig Partien wirklich aufs Brett. Annahme: in Italienisch zählen auch die Antworten auf 1.e4 außer 1…e5
  (Sizilianisch, Französisch …), weil die Coach-Partie „Italienisch“ ab 1.e4 genau diese Gegner spielt.
- **Gesehen und bestanden** (`verbuchen` nach jeder Runde, `abschluss().verlauf`). Jeder Gegnerzug der Runde gilt als gesehen
  (`g[schlüssel] = [Runden, bestanden in Folge, Tag, letztes Ergebnis]`, höchstens `K.CO_MAX` = 2000, die zuletzt gesehenen
  bleiben). Jede Variante bekommt das Ergebnis ihres Abschnitts: die eigenen Züge bis zur nächsten Variante, bestanden ohne
  ungenauen Zug, Fehler oder gezeigten Zug (erster Versuch); ohne eigenen Zug mit Urteil nur gesehen. **Sicher** ist eine Variante
  nach zwei Runden nacheinander ohne Fehler in ihrem Abschnitt (`K.SICHER`); ein Fehler setzt den Zähler zurück. In der
  Fallen-Runde (ohne Liste) ist jeder Gegnerzug eine Variante, der Abschnitt also die Antwort darauf.
- **Ungesehenes zuerst** (`gesehenAus`). Über Runden und Tage hinweg sind alle gemerkten Gegnerzüge gesehen, außer denen, deren
  Abschnitt zuletzt verfehlt war: die kommen wie ungesehene wieder (`gegnerZug` zieht zuerst unter den ungesehenen).
- **Verfehltes als Karte** (`kartenVerbuchen`). Der richtige Zug einer ungenauen oder falschen Stelle als Zugkarte des Katalogs
  (`z|<epd>|<SAN>`: Baum, Lektion, Linie; `Ln.antwort` falsch, fällig am nächsten Tag), sonst als Fehlerkarte mit dem besten Zug
  (`Ln.fehlerHinzu`). Richtige Züge gehen nicht durch die Karten: sie zählten sonst in die Behaltensquote und bremsten neue
  Lektionen (`neuStopp`).
- **Antwort im Protokoll.** Je Variante mit Ergebnis `{k:'a', id:'co|<schlüssel>', y:'coach', o, s, kp:'eroeffnung', e?}`
  (`s`: Dauer der Runde geteilt durch die Abschnitte, `e` bei der ersten Begegnung der Variante). `kp` steht dabei, darum braucht
  `kompetenzKarte` die Art nicht zu kennen.
- **Übersicht je System.** Nach jeder Runde sagt der Coach „Londoner System: 8 von 14 Varianten gesehen, 5 sicher.“ und merkt sich
  die Zahlen (`s[system] = {l, n, u:[Varianten, gesehen, sicher], o: zuletzt verfehlte}`). Die Gruppenseite zeigt sie unter „Mit dem
  Coach spielen“ (`coachKnopf(g, k, stand)`), ohne Baum oder Vorrat zu laden; vor der ersten Runde steht dort nichts.
- **Fallen-Runde.** Ergebnis je Variante (`f[falle.id|Zug der Abzweigung] = [Runden, je bestanden, letztes]`), beim nächsten Mal
  zuerst die ungesehenen, dann die nie bestandenen, dann die bestandenen (`falleReihenfolge`), sonst in der Reihenfolge der Lektion.
- **Heute.** Ein System mit Coach-Partie ist fällig nach drei Tagen ohne Runde (`K.HEUTE_ABSTAND`) oder, mit einer zuletzt
  verfehlten Variante, schon am nächsten Tag; zuerst das mit den meisten verfehlten Varianten, dann die längste Pause.

Tests: `tests/coachpartie-lernstand.test.mjs` (Schwellen an einem Schein-Vorrat, am echten Baum nur die Größenordnung).

## Fallen-Runde vertiefen (CO.9)

Aus der Browserprüfung (London 6 „Nicht im Autopilot spielen“ → „Selbst üben“, Variante Springer nach b4):

- **Grund zu jedem richtigen Zug.** `gruende` gibt auch `bester` und `gleich` einen Grund: die Notiz der Übung
  (`start.notiz`, aus der Erklärung `t` der Lektion oder dem Satz des Folge-Stücks, das mit diesem Zug endet), sonst Warum,
  sonst was der Zug auf dem Brett tut (`zugSatz`: Bausteine aus `widerlegung.js`, sonst der stille Satz – deckt, rettet,
  entwickelt). Bei Wiederholung im selben Lauf sagt der Ablauf nur den Kopf („Das ist der Zug deines Repertoires.“), nach einem
  Fehler alles (`satz(o, bekannt)`). Annahme: der Zähler aus ZG.9 (dreimal gezeigt) gilt erst mit ZG.9; bis dahin zählt der Lauf.
- **Absicht nach jedem Gegnerzug.** In der Lage hinter „Der Gegner spielt …“: die Notiz zum Gegnerzug ohne Sätze, die die Falle
  ankündigen (`ohneAnkuendigung`: Fragen, „Falle“, „Achtung“, „Moment“ …; PLAN 21.5), sonst die Drohung (`drohung`: nach einem
  Nullzug Matt oder Schlag auf eine hängende Einheit, mit Schach vor ohne: „Sb4 droht …Sxc2+.“), sonst die Bausteine des Zugs.
  Durch denselben Filter wie die übrigen Sätze der Lage: nie der eigene Zug. Nach dem Bestehen sagt der Abschluss, worin die Falle
  bestand (`war`: der Fehler `w` der Lektion oder der als Fehler markierte eigene Zug der Folge mit dem Satz dazu und dem danach),
  wenn die Runde an der Stelle vorbeikam.
- **Bis zum Ergebnis.** `falleAusFolge` wählt die Kette wie bisher (jeder eigene Zug im Baum), führt sie dann aber weiter bis zum
  ersten eigenen Zug, den sie als Fehler vorführt (`?`): im Pflichtfall bis …Da3 Sdb5 …Da5 a3. Diese Züge misst die Runde an der
  Übung (Quelle `linie`).
- **Fehlerzug.** Die Folge läuft auf dem Brett, jeder Zug des Gegners mit seinem Satz (`schritte[i].satz`), danach was der Zug
  übersehen hat (`mehrSaetze(m, drohung)`: „h3 übersieht die Drohung …Sxc2+.“, war der Zug vorher nicht gedroht: „… übersieht …“).
- **Abschluss.** Je Abweichung ein Satz (`abwSatz`): „Zug 7, h3: Schwarz gewinnt die Dame und einen Bauern für einen Springer;
  richtig war Sd4.“ Die Folge aus „Zurücknehmen“ bleibt am Urteil der Stelle (`s.mehr`).
- **Neuester Satz ganz sichtbar.** Leistet `say` selbst für alle Abläufe (`zgRoll` in `app.js`, Spur zg: die neueste Blase steht
  ganz im Bild von `#talk`, BE.8 bleibt, solange alles passt, auch wenn danach Knöpfe die Höhe ändern); der Ablauf ändert nichts.

Tests: `tests/coachpartie-vertiefen.test.mjs` (Werte für h3 aus `tests/coachpartie-faelle.mjs`, Fall `autopilot-h3`).

## Plan und Engine abwägen (CO.11, PLAN 23)

Gelernt wird der Zug, der zum Plan passt; Stockfish prüft den Plan, es ersetzt ihn nicht. Beide Züge sind richtig, der
Coach stellt sie nebeneinander und lehrt das Abwägen (Entscheidung des Eigentümers, 29.12.). `repertoire.json` bleibt, wie es ist.

- **Abwägestellung** (`abwaegung(fen, quellen, plan)`): Der Zug des Baums (Plan) ist nicht der beste, ein anderer ist
  mindestens `K.ABWAEG_CP` = 40 Hundertstel stärker (TASKS CO.11), und der Planzug kostet höchstens `K.PLAN_MAX_CP` = 100
  und kein Material entlang seiner Zeile (PLAN 23.4: sonst ist er kein Planzug). Es entscheiden die vorgerechneten Werte
  (`quellen.wert`, Vorrat); ohne Werte gilt die Tafel `ABWAEGEN`. Keine Rechnung im Browser, auch nicht beim Zug des Baums.
- **Tafel `ABWAEGEN`** (je EPD): Plan, stärkerer Zug, Abstand, Folge nach dem stärkeren Zug (Anfang der Vorratsfolge, 4 bis
  6 Halbzüge), was der eigene Aufbau will, was der Aufbau des Gegners will, was der Planzug beiträgt, der zweite Satz („Stockfish
  sieht noch mehr in …, weil …“), was der stärkere Zug sofort bringt, was man danach können muss, die Frage zum Abwägen mit drei
  Antworten (die erste ist das Merkmal am Brett) und die Begründung in einem Satz. Jede Aussage ist am Brett geprüft
  (`tests/coachpartie-abwaegen.test.mjs`: Deckung, Angriffe, freie Felder, legale Züge; die falschen Antworten sind falsch).
- **Welche Stellungen:** die Pilotstellungen 1.e4 e5 2.Sf3 Sc6 3.Lc4 d6 4.c3 gegen 4…Lg4 (d3 / Db3) und 4…Sf6 (d3 / Sg5),
  dazu aus `docs/vorrat-abweichungen.md` alle Stellungen mit mindestens 40 Hundertstel Abstand und Partien in `human.json`:
  **4 Stellungen**, die beiden Piloten und zwei im Londoner System (…Lf5, …e6, …c5: Sbd2 / Lxb8; …Lf5, …h6: Sbd2 / c4).
  Der Test liest die Liste aus der Doku und vergleicht sie mit der Tafel. Gemeinsames Merkmal: der Gegner hat etwas
  ungedeckt gelassen (b7 nach dem Läufer von c8, f7, die Diagonale a4–e8).
- **Urteil:** Beide Züge sind richtig (`bester`; keine neue Stufe). Am Planzug: „Das ist dein Plan.“, dann der zweite Satz der
  Tafel (ohne Eintrag: „Stockfish sieht noch mehr in …, etwa … Bauern.“), dann was der Zug beiträgt. Der Plan steht im ersten
  Satz, die Zahl höchstens im zweiten. Am stärkeren Zug: „Das ist der beste Zug.“, „Dein Plan ist … Beide Züge sind richtig.“,
  was er sofort bringt. `urteil.abwaegen` trägt die ganze Abwägung für den Ablauf.
- **Ablauf** (`abwaegenZeigen(ctx, urteil.abwaegen, {sag, schon, rng, last})` in `coachpartie-lauf.js`, zuerst in der Coach-Partie):
  Nach dem Urteil der Plan (eigener Aufbau, Aufbau des Gegners, was der Planzug beiträgt), der Gegenvorschlag (was er sofort
  bringt, was man danach können muss), die Folge des stärkeren Zugs auf dem Brett, „Zurück zur Stelle“, dann die Frage
  „Woran erkennst du, dass sich das Abweichen hier lohnt?“ mit den drei Antworten der Tafel, gemischt und keine hervorgehoben, in
  der einzeiligen Reihe (CO.10). Danach die Begründung (grün bei der richtigen Antwort, sonst als Hinweis) und die Wahl
  „Mit d3 weiter“ / „Mit Db3 weiter“ (`WAHL_ABW`). Was das Urteil schon gesagt hat, kommt nicht doppelt. Den Zug setzt erst die
  Wahl: `runde(…, {abwaegen: true})` (nur `coachLauf`; nicht in Fallen-Runde, Übung und „Selbst spielen“) antwortet mit
  `aktion: 'abwaegen'`, `s.waehle('plan' | 'stark')`. Kein automatisches Weiter (co-q4). Ohne Eintrag in der Tafel (nur Werte des
  Vorrats) bleibt es beim Satz des Urteils. Im Abschluss gilt „im Repertoire geblieben“ nur, wenn mit dem Plan weitergespielt
  wurde, sonst „… auch außerhalb deines Repertoires“; keine Abweichung, kein „so gut wie“.
- **Sparring und Musterkarten** (`baum.js`, `abwaegenUeben(ctx, A, zug, {rng, last})` in `coachpartie-lauf.js`, nur Stellungen
  der Tafel, `Co.abwaegung(fen, {}, Repertoire-Zug)`): Plan- und stärkerer Zug zählen beide als richtig (`s.antworte(san, {auch})`,
  keine Karte als Fehler, kein „Gesucht war …“). Urteil wie in der Coach-Partie (Planzug: „Das ist dein Plan.“ und der zweite
  Satz der Tafel; stärkerer Zug: „Das ist der beste Zug.“, „Dein Plan ist … Beide Züge sind richtig.“ und was er bringt), dann `abwaegenZeigen`. „Mit d3
  weiter“: der Baum bzw. die Karte geht mit dem Planzug weiter. „Mit Db3 weiter“: Db3 steht auf dem Brett, „Spiel von hier aus
  selbst weiter. Der Coach antwortet.“, du spielst die eigenen Züge der Folge der Tafel selbst (der Coach antwortet mit ihr; ein
  anderer Zug: „Hier spielst du …“ und der Zug der Folge), „Genug probiert. Zurück zur Stelle.“, das Brett steht wieder an der
  Stelle, „Hier spielst du d3.“, dann geht der Baum mit dem Planzug weiter (nach dem stärkeren Zug kennt der Baum keine Stellung; die Coach-Partie spielt dort frei weiter). Keine neuen
  festen Sätze. Im Sparring liegt 4…Lg4 auf dem Nebenzug 1.e4 (Zweig „alt“ oder „zufall“).
- **Vertiefung:** „Weg ausspielen“ ist eine Coach-Partie (`coachLauf`), die Abwägung läuft dort von selbst; „Zur Auswahl“ steht
  in jeder Knopfzeile daneben (drei Antworten und „Zur Auswahl“ als Reihe) und verlässt auch die Abwägung sauber.
- **Zug des Systems** (aus den verwandten Stellungen, `systemZug`) in der freien Coach-Partie, bis 100 Hundertstel hinter dem
  besten, ohne Materialverlust: Stufe `spielbar` mit `urteil.plan`, Satz „Gegen …d5, …Sf6 und …e6 ist Lf4 dein Zug; hier spielt
  dein Repertoire dxe5. dxe5 ist hier etwa 0,6 Bauern stärker.“ – nie „ungenau“, nie „nicht unter den drei besten“, aber auch
  nicht „Plan“, denn das Repertoire spielt hier anderes. Verliert er Material oder mehr als 100 Hundertstel, bleibt es der
  Autopilot (Pflichtfall 1.d4 e5 Lf4). **In einer Übung** (Fallen-Runde, Lektion: `quellen.soll`) bleibt es immer der Autopilot:
  Ein Durchlauf über alle 79 Fallen fand 38 Stellen, an denen der Systemzug sonst weich geworden wäre, darunter London 5
  (Sf3 statt Sc3 gegen …Db6), wo genau dieser Zug die Lehre ist. Die Gegnerzüge im Satz tragen „…“ nur, wenn Schwarz sie zieht.
- **Wächter:** ein Test geht alle eigenen Stellungen der Bäume mit Vorratsknoten durch (London, Italienisch, Caro-Kann,
  Slawisch, Nebenzüge) und prüft für den Zug des Repertoires und den Zug des Systems, dass kein abwertendes Wort fällt.
- Der Vorrat des Italienischen (`vorrat/ital.json`) ist jetzt Quelle der Coach-Partie (`VORRAT_DES_SYSTEMS`, Weiß ab 1.e4).
- **Sprache (c), „Warum?“ und Zugkarten:** `planZug(baum, fen, san, {abstand, pv})` sagt, ob ein Zug ein Planzug ist: `'baum'`
  (Zug des Repertoires) oder `'system'` (Zug des Systems aus den verwandten Stellungen), jeweils höchstens `K.PLAN_MAX_CP` hinter dem
  besten und ohne Materialverlust entlang der Zeile, sonst `null`. `kette()` („Warum?“) setzt bei einem Planzug einen Kopf
  (`planKopf`) gleich nach der Folge und vor die verlockenden Züge: an Abwägestellungen „Das ist dein Plan.“ und der zweite Satz der
  Tafel (ohne Tafel `planMehr`: „Stockfish sieht noch mehr in {zug}, etwa {cp} Bauern.“), am stärkeren Zug `bester`, `planStark`
  und was er bringt; beim Systemzug `systemWo` und `systemMehr` statt `kNicht`. Keine Rangliste mit Abständen vor dem Plan. In der
  Übung (`soll`, Maß `linie`) bleibt alles wie bisher. Die Zugkarte nennt einen Planzug „Das ist dein Plan.“ und das Ziel der
  Karte (`planKarte`) statt „… ist es nicht“. Der Wächter prüft für jede Stellung der Bäume mit Vorratsknoten, dass weder
  „ungenau“ noch „nicht unter den …“ noch „Autopilot“ an einem Planzug fällt.
- **Absicht des Gegners (d)** (`gegnerAufbau(fen, {B, begleiter, absicht, soll})`): An einer benannten Stelle (der Name der Eröffnung ist
  neu) sagt die Lage gleich hinter dem Zug des Gegners, was sein Aufbau will, bevor sie nach dem eigenen Zug fragt. Quellen in
  dieser Reihenfolge: Tafel `ABWAEGEN` (`gegner`), der Gegnerplan des Begleiters (`begleiter.json`, `e[epd].gegnerplan`; app.js
  gibt ihn über `coQuellen` als `begleiter` mit), Sätze aus den Notizen des Baums (Plan und Übergang dieser Stellung), deren
  Gegenstand der Gegner ist („Schwarz …“, „Weiß …“, „Sein …“) und die keine Auswahl aufzählen. Nie ein Satz, der den erwarteten
  eigenen Zug nennt oder eine Falle ankündigt. Der Satz ersetzt die Bausteine des Gegnerzugs, nicht aber eine Drohung oder die
  Notiz der Übung. Was zum Aufbau einmal gesagt ist, kommt in derselben Runde nicht wieder, auch wenn der Name wechselt (Befund
  der Browserprüfung: nach 1.d4 d5 2.Lf4 c5 3.e3 e6 stand „Mit ...c5 greift Schwarz …“ sonst ein zweites Mal); Die Abwägung sagt
  den Satz der Tafel zum Gegner nicht, wenn die Lage schon gesagt hat, was der letzte Gegnerzug will oder droht (`x.absicht`: „Lg4
  fesselt den Springer auf f3 an die Dame.“, „Sf6 droht …Sxe4.“); jeder andere Satz der Abwägung entfällt, wenn ein schon gesagter
  Satz alle seine Inhaltswörter enthält.
- **Was der Gegner vorhat (CO.12)** (`absicht.json`, `{<EPD>: {t, s}}`, vierte Quelle von `gegnerAufbau` als `absicht`; app.js gibt
  die Datei über `coQuellen` mit, damit auch die Vertiefung sie über `coachLauf` bekommt): je ein bis zwei Sätze für die
  wahrscheinlichsten benannten Stellungen ohne Satz aus den drei anderen Quellen. Was baut der Gegner auf, wohin will er, worauf
  achten: Hebel, Felder, Figurenwege; Züge des Gegners in deutscher Notation, bei Schwarz mit „...“, bei Weiß ohne Punkte (wie die
  Notizen des Baums), nie der eigene erwartete Zug, keine Falle,
  höchstens 200 Zeichen. Die Ziel-Liste der 60 Lücken (Stand vor CO.12) steht fest in `tests/coachpartie-absicht12.test.mjs`; dort
  hat jeder Satz einen Prüfeintrag: jede genannte Figur steht auf ihrem Feld, jeder genannte Zug des Gegners ist der Reihe nach
  legal (die eigenen Züge dazwischen übersprungen), jedes genannte Feld wird am Brett geprüft, und kein Schlüssel überschneidet
  sich mit Tafel, Begleiter oder Baum (darum ist der Platz in der Reihenfolge gleichgültig). Stand: London 12 von 12, Caro-Kann 9 von 9, Slawisch 5 von 5, Italienisch 23 von 23, Sizilianisch 11 von 11.
- **Absicht im Sparring und auf der Namenskarte (CO.12 Scheibe 6):** Einziger Zugriff auf die Datei ist `Co.absichtSatz(absicht, fen,
  seite)`: jeder Satz spricht zu der Seite am Zug; ist mit `seite` (deine Farbe) die andere Seite am Zug, gibt es keinen Satz. Im
  Sparring (`baum.js`, `baumSparring`) fragt der Coach an jeder eigenen Stelle, deren Name im Baum neu ist, `Co.sparAufbau`
  (`gegnerAufbau` mit `soll` = erwarteter eigener Zug, aber nur Tafel und `absicht`: Begleiter und Notizen des Baums sagt das Sparring
  schon selbst) und sagt den Satz vor der Frage nach dem Zug; was der Lauf schon gezeigt hat, kommt nicht noch einmal, und kam der
  Satz von der Tafel, lässt `abwaegenUeben` ihn danach weg. app.js lädt `absicht.json` in `baumHol` (vor beiden Einstiegen ins
  Sparring: Heute, Mein Repertoire) und gibt sie mit `begleiter` in `ctxB` mit. Die Namenskarte (Antippen des Namens in der Kopfzeile,
  `Vt.karte(…, {absicht: Co.absichtSatz(A, fen, seite)})`) zeigt den Satz als Zeile `absicht` gleich nach Zug und Anteil, nach
  deinem eigenen Zug nicht. Die Muster-Karte sagt keinen Namen an und bleibt ohne. Tests: `tests/coachpartie-sparring12.test.mjs`.
- **Abdeckung zählen:** `node tools/co-absicht.mjs [n]` geht alle benannten Stellungen der Bäume durch (wie der Ablauf: Name neu
  gegenüber der eigenen Stellung davor), fragt `gegnerAufbau` und gewichtet mit der Wahrscheinlichkeit, mit der die Stellung
  erreicht wird (Produkt der Anteile der Gegnerzüge im Baum). Stand vor CO.12: 390 benannte Stellungen, 14 mit Satz (Baum 4, Begleiter
  10), gewichtet 2,2 %; nach London (CO.12 Scheibe 1): 26 mit Satz (Absicht 12), gewichtet 19,4 %; nach Caro-Kann (Scheibe 2): 35 mit Satz (Absicht 21), gewichtet 38,6 %; nach Slawisch (Scheibe 3): 40 mit Satz (Absicht 26), gewichtet 44,2 %; nach Italienisch, erste Hälfte (Scheibe 4a): 52 mit Satz (Absicht 38), gewichtet 65,7 %; nach Italienisch (Scheibe 4b): 63 mit Satz (Absicht 49), gewichtet 70,7 %; nach Sizilianisch (Scheibe 5): 74 mit Satz (Absicht 60), gewichtet 81,8 %; dazu die `n` wahrscheinlichsten Lücken als Liste. `abdeckung()` liefert dieselbe Liste für Tests und
  `tools/stimme.mjs`.
- **Browserprüfung 390×800** (29.12., Playwright, Chromium headless, Port 8981, Gegnerzüge im Test erzwungen): Coach-Partie
  Italienisch gegen 4…Lg4 (mit d3 und mit Db3 weiter) und gegen 4…Sf6, London gegen …Lf5, …e6, …c5 (Sbd2 / Lxb8), Sparring über
  den Zweig 1.e4 bis 4…Lg4, „Warum?“ an d3. Die drei Antworten stehen in `#acts.reihe` ohne Umbruch und rollen seitlich, keine ist
  abgeschnitten oder hervorgehoben (der angeschnittene zweite Knopf zeigt, dass es weitergeht); die Wahl steht als Paar; in der
  Vertiefung kommt „Zur Auswahl“ dazu, drei Knöpfe zu je 117 px (zweizeilig, gemessen mit `.vtl` und diesen Knöpfen in `#acts`, nicht
  im ganzen Weg bis „Weg ausspielen“). Der neueste Satz ist bei der Frage und bei der Wahl ganz
  sichtbar, auch im Sparring. Keine Seiten- oder Konsolenfehler.

## Was der Coach sagt und was nicht

Der Coach sagt nur, was eine Quelle trägt; was er nicht belegen kann, sagt er ehrlich oder gar nicht.

**Er sagt:**

- Das **Urteil** über den eigenen Zug in fünf Stufen (`bester` bis `fehler`), mit Rang („zweitbeste Möglichkeit“) und
  Abstand in Bauern mit einer Nachkommastelle („um 0,2 Bauern“). Nie nur „richtig“ oder „falsch“: auch ein schwächerer Zug
  bekommt seinen Platz.
- **Gründe** nur aus Quellen, in der Reihenfolge von CO.1: Notiz der Übung (Lektion, Folge), `warum.json`, die Folge aus
  `widerlegung.js`, Warnregeln aus `faustregeln.js`, Satz der Spur ru, Satz und Falle des Vorrats, Bausteine am Brett
  (`zugSatz`, `drohung`: geprüft an der Stellung, nicht geraten). Gibt es keinen einfachen Grund, sagt er das mit dem
  Abstand („einen einfachen Grund dafür gibt es hier nicht“).
- Die **Lage** vor dem eigenen Zug: Name der Eröffnung (wenn neu), Zug des Gegners, was er will oder droht, ob er vom Plan
  abweicht oder ein Fehler ist, ob die Stellung das Repertoire verlässt oder zurückkehrt, Übergang und Zugumstellung aus
  dem Baum, den Begleiter.
- **Häufigkeiten** nur aus Daten (Vorrat `a`, `human.json`, Baum) und nur als „in 12 von hundert Partien“; unter einem
  halben oder über 99,5 Prozent nennt er keine Zahl.
- Am **Planzug** zuerst den Plan („Das ist dein Plan.“), dann, was Stockfish noch sieht, und warum (CO.11); ein Zug des eigenen
  Systems, der nichts verliert, heißt in der freien Partie nie „ungenau“ oder „nicht unter den drei besten“.
- Den **Zug des Repertoires** als Tatsache („Dein Repertoire spielt hier Lf4.“), wenn die Rechnung einen anderen Zug
  vorzieht; der Vergleichssatz nennt immer den Zug, an dem Rang und Abstand gemessen sind.
- Im **Abschluss** je Abweichung einen Satz (Zug, was geschah, was richtig war), die Karten, die Übersicht des Systems.
  „Du bist die ganze Partie im Repertoire geblieben.“ nur, wenn jedes Urteil aus dem Baum oder der Übung kam; hat der
  Gegner den Baum verlassen und kamen eigene Züge aus Vorrat oder Rechnung: „Du hast keinen schwächeren Zug gespielt,
  auch außerhalb deines Repertoires.“ (Befund CO.7).

**Er sagt nicht:**

- Den **erwarteten eigenen Zug** vor dem Zug (`enthaelt`, englisch und deutsch: Hinweise, Begleiter und Absicht, die ihn
  nennen, entfallen; „bestrafen: dxe5“ ebenso). Erst nach zwei Fehlversuchen zeigt er ihn („Hier spielst du …“).
- Eine **Falle im Voraus**: Fallen-Notizen des Baums kommen erst nach dem Zug, Notizen der Übung ohne ankündigende Sätze
  (`ohneAnkuendigung`: Fragen, „Falle“, „Achtung“, „Moment“ …); in der Fallen-Runde auch nicht „Diese Stellung steht nicht
  mehr in deinem Repertoire.“ (Antwort co-co9ok). Worin die Falle bestand, sagt er nach dem Bestehen.
- **Material aus einer abgebrochenen Folge**: das Ergebnis einer Folge ist nur ein Grund bei Matt oder gesichertem Gewinn
  (CO.1, Gründe).
- **Einen Abstand zwischen entschiedenen Stellungen** (über ±10 Bauern, Matt): dann „der Unterschied ist entscheidend“.
- **Personen** (kein Satz nennt einen Spieler; Test), **Stockfish-Zahlen ohne Wort** (immer „Bauern“) und **Werte aus
  einer Rechnung, die nicht fertig ist** („Die Rechnung ist hier noch nicht fertig.“).

## Schwellen auf einen Blick

Alle in `Co.K` (eine Stelle), begründet in den Abschnitten oben.

| Schwelle | Wert | Wofür | Begründung |
|---|---|---|---|
| `MULTI` | 3 | Varianten der Rechnung im Browser | PLAN 21 |
| `GLEICH_CP` | 10 | `gleich` | Rauschen einer Rechnung im Browser |
| `SPIELBAR_CP`, `SPIELBAR_RANG` | 40, 3 | `spielbar` | Grenze von `tools/repertoire.py` für Notizzüge |
| `FEHLER_CP` | 150 | `fehler` statt `ungenau` | wie `sf.fehler` in `repertoire.json` |
| `KAPPE_CP` | 1000 | Werte kappen | darüber ist entschieden, kein Abstand |
| `AUTOPILOT_MIN`, `AUTOPILOT_NENNEN` | 2, 3 | Zug des Systems, genannte Stellungen | ein Zug ist erst ab zwei Stellungen „dein Zug“; drei Beispiele reichen |
| `ENDE_VON`, `ENDE_BIS` | 12, 15 | Ende der Runde | Baum der Kernsysteme bis Halbzug 20 |
| `ENTSCHIEDEN_CP` | 300 | Ende bei entschiedener Stellung | eine Figur |
| `VERSUCHE` | 2 | danach zeigt der Coach den Zug | eine dritte Runde Raten lehrt nichts, die Runde hängt nie |
| `SELTEN`, `MENSCH_MIN` | 2 % | Ungesehenes zuerst, Züge aus `human.json` | wie die Gegnerknoten des Baums und der Vorrat |
| `BUCH_CP` | 30 | Züge aus `book.json` | Rauschen der Buchwerte |
| `FALLE_TIEFE`, `VARIANTEN_MAX` | 2, 5 | Länge einer Abzweigung, Varianten je Falle | Antwort zeigen ohne neue Linie; mehr ist Abfrage |
| `HEUTE_SEK`, `HEUTE_ABSTAND` | 240, 3 | Baustein in „Heute“ | eine Runde mit Erklärungen; fällig nach drei Tagen |
| `VAR_MIN`, `VAR_TIEFE` | 5 %, 24 | was eine Variante ist | 11 bis 17 je System, jede kommt in einer von zwanzig Partien |
| `SICHER`, `CO_MAX` | 2, 2000 | sicher, Größe des Lernstands | zwei Runden nacheinander ohne Fehler |
| `RANG_N`, `FOLGE_HALB` | 3, 6 | „Warum?“: Rangliste, Folge | wie `MULTI`; Schlag, Rückschlag, nächster Plan |
| `VERLOCKEND_MIN`, `VERLOCKEND_MAX`, `VERLOCKEND_RECHNE` | 4 %, 2, 1 | verlockende Züge | „Warum?“ antwortet in unter drei Sekunden |
| `ANDERE_HALB`, `SELBST_ZUEGE` | 4, 3 | „Andere Variante“, „Selbst spielen“ | kurz genug, um zur Stelle zurückzukehren |
| `LESE_MS`, `LESE_MIN` | 62 ms je Zeichen, 1,8 s | weiter ohne Klick (co-q4) | Takt von `zeigen.js` `ablauf`; kurze Sätze nicht zu schnell |
| `ABWAEG_CP`, `PLAN_MAX_CP`, `ABWAEG_HALB` | 40, 100, 6 | Abwägestellung, Grenze des Planzugs, Folge | TASKS CO.11; PLAN 23.4 (etwa ein Bauer); drei bis sechs Halbzüge |

## Feste Sätze

`Co.FEST`, alle Sätze des Coachs an einer Stelle (der Test `tests/coachpartie-doku.test.mjs` prüft, dass diese Liste
vollständig ist). Sätze ohne `{…}` sind fest und können aufgenommen werden (`tools/stimme.mjs`); Sätze mit Zug oder Zahl
bleiben stumm. Kein Satz nennt eine Person.

| Schlüssel | Satz |
|---|---|
| `bester` | Das ist der beste Zug. |
| `haupt` | Das ist der Zug deines Repertoires. |
| `gleich` | {zug} ist so gut wie {best}. |
| `gleichBaum` | {zug} ist so gut wie der Zug deines Repertoires, {best}. |
| `rang2` | Du hast die zweitbeste Möglichkeit gewählt. |
| `rang3` | Du hast die drittbeste Möglichkeit gewählt. |
| `rangWeiter` | Dein Zug ist nicht unter den drei besten, aber nah dran. |
| `nochBesser` | Noch besser ist {best}. |
| `gehtAuch` | Dein Zug geht auch. |
| `ungenau` | {zug} ist ungenau. Besser ist {best}. |
| `fehler` | {zug} ist ein Fehler. Richtig ist {best}. |
| `autopilot` | Jetzt bist du in den Autopiloten gefallen. |
| `autopilotWo` | Gegen {gegen} ist {zug} dein Zug, hier nicht. |
| `repertoire` | Dein Repertoire spielt hier {haupt}. |
| `klein` | Stockfish zieht {best} vor, um {cp} Bauern; der Unterschied ist klein. |
| `ohneGrund` | Stockfish zieht {best} vor, um {cp} Bauern; einen einfachen Grund dafür gibt es hier nicht. |
| `entschieden` | Stockfish zieht {best} vor; der Unterschied ist entscheidend. |
| `offen` | Die Rechnung ist hier noch nicht fertig. |
| `droht` | {zug} droht {z}. |
| `uebersieht` | {zug} übersieht {z}. |
| `uebersiehtDrohung` | {zug} übersieht die Drohung {z}. |
| `falleWar` | Die Falle war {zug}. |
| `abwGrund` | Zug {nr}, {zug}: {was}; richtig war {best}. |
| `abwUngenau` | Zug {nr}: {zug} war ungenau, richtig war {best}. |
| `abwFehler` | Zug {nr}: {zug} war ein Fehler, richtig war {best}. |
| `abwSpielbar` | Zug {nr}: {zug} geht auch, besser ist {best}. |
| `abwGleich` | Zug {nr}: {zug} ist so gut wie {best}. |
| `lageName` | Eröffnung: {name}. |
| `lageZug` | Der Gegner spielt {zug}. |
| `lageAbweichung` | Damit weicht der Gegner vom Plan deines Repertoires ab. |
| `lageFehler` | Das ist ein Fehler des Gegners. Findest du die Strafe? |
| `lageAussen` | Diese Stellung steht nicht mehr in deinem Repertoire. |
| `lageZurueck` | Die Stellung steht wieder in deinem Repertoire. |
| `nochmal` | Nimm den Zug zurück und versuch es noch einmal. |
| `zeigen` | Hier spielst du {best}. |
| `endeZug` | Die Eröffnung ist gespielt. Hier endet die Runde. |
| `endeEntschieden` | Die Stellung ist entschieden. Hier endet die Runde. |
| `endeMatt` | Matt. Die Partie ist zu Ende. |
| `endeRemis` | Remis. Die Partie ist zu Ende. |
| `endeWunsch` | Du hast die Runde beendet. |
| `endeOffen` | Hier kennt der Coach keinen Zug mehr. Die Runde endet. |
| `treu` | Du bist die ganze Partie im Repertoire geblieben. |
| `treuAussen` | Du hast keinen schwächeren Zug gespielt, auch außerhalb deines Repertoires. |
| `treuOffen` | Nicht jeder Zug ließ sich beurteilen; bei den anderen hast du keinen schwächeren Zug gespielt. |
| `karten` | Diese Stellungen kommen als Karten wieder. |
| `nochEine` | Noch eine Runde mit anderer Variante? |
| `linie` | Das ist der Zug dieser Übung. |
| `gleichLinie` | {zug} ist so gut wie der Zug dieser Übung, {best}. |
| `linieHier` | Diese Übung spielt hier {haupt}. |
| `endeFalle` | Hier endet die Variante. |
| `bestanden` | Geschafft. Diese Variante sitzt. |
| `nichtBestanden` | Diese Variante üben wir noch einmal. |
| `umgangen` | Damit bist du der Falle ausgewichen. |
| `linieVerlassen` | Damit hast du die Linie der Übung verlassen. |
| `naechste` | Der Gegner kann auch anders angreifen. Nächste Variante? |
| `uebersicht` | {name}: {g} von {z} Varianten gesehen, {s} sicher. |
| `kFolge` | So geht es nach {zug} weiter: {folge}. |
| `kBest` | Am stärksten ist hier {best}. |
| `kDanach` | Danach kommen {liste}. |
| `kPlatz` | Dein Zug {zug} steht auf Platz {platz}. |
| `kNicht` | Dein Zug {zug} ist nicht unter den {n} besten. |
| `kVerlockend` | Verlockend ist {zug}, viele spielen ihn hier. |
| `kKostet` | {zug} kostet {cp} Bauern. |
| `kFalle` | {zug} läuft in die Falle {name}. |
| `kNichts` | Mehr weiß der Coach zu dieser Stelle nicht. |
| `kRep` | Stockfish zieht {best} um {cp} Bauern vor; für dein Repertoire zählt das nicht. |
| `kLinie` | Stockfish zieht {best} um {cp} Bauern vor; die Übung bleibt bei {zug}. |
| `aStatt` | Statt {zug} spielt der Gegner auch {anders}. |
| `aAnteil` | {anders} kommt in {p} von hundert Partien. |
| `aAntwort` | Darauf spielst du {antwort}. |
| `wennZieh` | Zieh einen Zug. Der Coach prüft ihn. |
| `selbst` | Spiel von hier aus selbst weiter. Der Coach antwortet. |
| `selbstEnde` | Genug probiert. Zurück zur Stelle. |
| `plan` | Das ist dein Plan. |
| `systemWo` | Gegen {gegen} ist {zug} dein Zug; hier spielt dein Repertoire {haupt}. |
| `systemMehr` | {haupt} ist hier etwa {cp} Bauern stärker. |
| `planMehr` | Stockfish sieht noch mehr in {zug}, etwa {cp} Bauern. |
| `planStark` | Dein Plan ist {plan}. Beide Züge sind richtig. |
| `abwFrage` | Woran erkennst du, dass sich das Abweichen hier lohnt? |

Knöpfe (Beschriftung, nicht gesprochen): „In meiner Variante weiter“, „Zurück zur Hauptvariante“, „Zurück zur Falle“, „Nächste Variante“, „Diese Variante noch einmal“, „Noch eine Runde“, „Fertig“, „Runde beenden“, „Zurücknehmen“, „Weiter“, „Tipp“, „Warum?“, „Andere Variante“, „Was wäre, wenn …“, „Selbst spielen“, „Zurück zur Stelle“.
