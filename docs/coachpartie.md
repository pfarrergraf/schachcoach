# Coach-Partie (`coachpartie.js`)

PLAN.md, Abschnitt 21: Eröffnungen mit dem Coach üben statt Linien pauken. Der Coach ordnet jeden eigenen Zug unter den
Möglichkeiten ein, begründet ihn, lässt die Wahl und spielt wie echte Gegner. Dieses Dokument wächst mit den Punkten CO.1
bis CO.8; vollständig wird es mit CO.8.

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
2. **Vorgerechnete Werte** (`wert`).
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

## Feste Sätze

`Co.FEST`. Sätze ohne `{…}` sind fest und können aufgenommen werden; Sätze mit Zug oder Zahl bleiben stumm.
