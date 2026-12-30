# Widerlegung als Folge mit Begründung (`widerlegung.js`)

Auftrag: `docs/vision-2500/PLAN.md`, Abschnitt 15 (Spur WL). Aus einer Stellung und einem falschen Zug entsteht die
Folge der nächsten Halbzüge, je Zug ein Satz aus festen Bausteinen, bei jedem Zug des Verteidigers die Angabe, warum er
nichts Besseres hat, und am Ende ein Satz, was auf dem Brett gewonnen ist. Das Modul ist rein: kein DOM, kein Speicher,
keine eigene Rechnung. Stockfish kommt als übergebene Funktion `rechne`. `app.js` ist **nicht** geändert; dieses
Dokument ist die Grundlage für den Einbau (BE.9). `tests/widerlegung-doku.test.mjs` hält es mit `K`, `FEST`, `ARTEN`
und den Daten aus WL.2 gleich.

Seit WL.4 begründet dasselbe Modul auch den **richtigen** Zug (PLAN.md, Abschnitt 15.1): `begruendung` nutzt dieselben
Bausteine, dieselbe `folge` und für verlockende falsche Züge dieselbe `widerlegung` (Abschnitt „Begründung des richtigen
Zugs“ unten). Seit WL.5 fällt es auch das **Urteil in drei Stufen** (PLAN.md, Abschnitt 15.2): `urteil` nennt die
Absicht des Zugs und vergleicht bei „Geht, aber es gab mehr“ zwei Wege, beide mit `folge` (Abschnitt „Urteil in drei
Stufen“ unten).

Begriffe: **Angreifer** ist die Seite, die nach dem falschen Zug am Zug ist; **Verteidiger** ist die Seite, die den
falschen Zug gespielt hat.

## Zweck und Aufruf

```js
import {widerlegung, folge} from './widerlegung.js';
const W = await widerlegung(fen, falsch, rechne);  // fen = Stellung VOR dem falschen Zug, falsch = SAN oder UCI
const F = await folge(start, rechne);              // start = Stellung NACH dem falschen Zug (Angreifer am Zug)
```

`widerlegung` wirft, wenn `falsch` nicht legal ist, und liefert alles von `folge`, dazu `fen`, `falsch` (SAN) und den
Schlusssatz `fehler` („Deshalb war Kg5 ein Fehler.“).

Ergebnis von `folge`:

| Feld | Inhalt |
|---|---|
| `start` | Stellung nach dem falschen Zug |
| `angreifer` | `'w'` oder `'b'` |
| `schritte` | Liste der Schritte (unten) |
| `ergebnis` | `{art, n, satz}`: `art` ist `matt`, `umwandlung`, `dame`, `turm`, `qualitaet`, `figur`, `bauern` oder `nichts`; `n` der Materialgewinn des Angreifers in Bauern (bei Matt `null`); `satz` der Schlusssatz |
| `fertig` | `false`, wenn eine Rechnung fehlte (Fehler, leer, Zeit um); dann hängt `FEST.offen` am Ergebnissatz |
| `ende` | `matt` (Angreifer setzt matt), `gewinn` (Material steht, der beste Zug des Verteidigers schlägt nicht zurück), `aus` (Partie vorbei, z. B. Patt), `offen` (Rechnung fehlt), `max` (`FOLGE_MAX` erreicht) |
| `tiefe` | kleinste gemeldete Rechentiefe aller Stellungen, `null`, wenn `rechne` keine meldet |

Schritt: `{fen, san, uci, nach, seite, cp, b, e?, gleich?, umw?, satz}`. `fen` ist die Stellung vor dem Zug, `nach`
die danach, `seite` ist `'a'` (Angreifer) oder `'v'` (Verteidiger), `cp` der Wert des Zugs aus Sicht der ziehenden Seite,
`b` die Bausteine, `e` die Erzwungen-Angabe (nur Verteidiger), `gleich` die gleich guten Züge (nur Angreifer), `umw` die
Figur einer Umwandlung, `satz` der fertige Satz. SAN bleibt englisch; die Anzeige übersetzt mit `de()` aus `explain.js`,
die Stimme teilt mit `segments()` aus `voice.js` (der Zug steht am Satzanfang).

Beispiel, Pflichtfall aus PLAN.md mit echten Werten (Stockfish, Tiefe 18, `tests/widerlegung-faelle.mjs`):

```
Rg4 sperrt die g-Linie und greift den Springer auf f4 an. Ebenso gut: Rg5, Rg1, Rg3.
Ke7 ist die beste Verteidigung.
h7 droht die Umwandlung mit h8=Q.
Nfe6 ist die beste Verteidigung.
h8=Q wandelt den Bauern in eine Dame um.
Der Bauer ist zur Dame geworden. Weiß hat jetzt Material im Wert von 8 Bauern mehr als vor der Folge.
```

## Rechenfunktion `rechne(fen, {alle})`

Liefert `[{cp, pv:[zug, …], depth?}]`, auch als Promise, eine Zeile je Kandidat (MultiPV). Das ist genau das Format von
`analyse` in `engine.js` und von `tools/engine.mjs`:

- `cp` aus Sicht der Seite am Zug nach dem ersten Zug der Zeile; Matt in n Zügen ist ±(10000 − 10·n).
- Züge als UCI oder SAN. Jeder Zug jeder Zeile wird mit chess.js geprüft; ein illegaler Zug wirft (falscher Stub).
- `alle = true` kommt nur in Stellungen des Verteidigers: Die Erzwungen-Regeln `verlust`, `verlustMatt` und `drohung`
  brauchen eine Zeile für **jeden** legalen Zug; fehlt einer, gilt `beste`. `alle = false` kommt in Stellungen des
  Angreifers: die besten Züge genügen (für „ebenso gut“).
- Ein Aufruf je Stellung der Folge, höchstens `FOLGE_MAX` + 1.
- Wirft `rechne`, liefert sie nichts oder eine leere Liste, endet die Folge mit `fertig: false` und `ende: 'offen'`; die
  bisherigen Schritte bleiben gültig.

## Bausteine (`ARTEN`)

Was ein Zug auf dem Brett tut, reine Geometrie aus der Stellung vor dem Zug und dem Zug. `pruefe(fen, san, b)` prüft
jeden Baustein gegen das Brett; `bausteine(fen, san, weiter, vor)` liefert sie in der Reihenfolge des Satzes, höchstens
`BAUSTEINE_MAX`.

| Art | Regel | Satz (`FEST`) |
|---|---|---|
| `matt` | der Zug setzt matt | `matt` |
| `schach` | der Zug gibt Schach (ohne Matt) | `schach` |
| `schlaegt` | schlägt die Einheit auf `z` (en passant: Feld des geschlagenen Bauern) | `schlaegt` |
| `umwandlung` | der Bauer wird umgewandelt; Figur aus dem Zug | `umwandlung` |
| `drohtMatt` | nach dem Zug wäre `z` Matt, wenn die andere Seite aussetzte (Nullzug); nicht bei Schach und nicht, wenn derselbe Zug schon vorher Matt war | `drohtMatt` |
| `drohtUmwandlung` | nach dem Zug wäre die Umwandlung `z` möglich (Nullzug); nicht bei Schach, nicht neben `drohtMatt`, nicht, wenn sie vorher schon möglich war | `drohtUmwandlung` |
| `fesselt` | der gezogene Läufer, Turm oder die Dame auf `f` fesselt die Einheit auf `z` an den König oder eine wertvollere Figur auf `h`, dazwischen nichts; `h` ist mehr wert als die Figur auf `f` oder ungedeckt, sobald `z` die Linie verlässt; ein Bauer auf `z` nur vor König oder Dame (DL.1: nach 1.d4 Sf6 2.Lf4 ist c7 nicht an b8 gefesselt) | `fesselt` |
| `sperrt` | stiller Turm- oder Damenzug (kein Schach, kein Schlagen, keine Umwandlung) auf Linie oder Reihe `l`; der gegnerische König steht daneben, und jedes Feld von `l` neben ihm ist angegriffen | `sperrt`, `sperrtReihe` |
| `greift` | die Figur auf `f` greift die Einheit auf `z` neu an (Regel aus `begleiter.js`: gleich- oder höherwertige Figur oder zu wenig gedeckte Einheit; auch Abzug); nie der König; Bauern nur, wenn sonst nichts zu sagen ist; Figuren nach Wert | `greift`, `abzug` |
| `vor` | bereitet den eigenen nächsten Zug `z` der Folge vor (`begleiter.js`: erst jetzt möglich oder jetzt gestützt); nur beim Angreifer und nur, wenn kein anderer Baustein stimmt | `vor` |
| `rettet` | nur in der Begründung, wenn der Drohzug der Lage die gezogene Figur schlägt: sie stand auf `z` und war dort angegriffen, auf dem Zielfeld ist sie nicht angegriffen; nie der König | `rettet` |
| `verhindert` | nur in der Begründung, sonst wie `rettet`: der Drohzug `z` war nach einem Nullzug möglich; nach dem Zug gibt es keinen Zug mit demselben Von- und Zielfeld mehr, oder `z` setzte matt und derselbe Zug setzt nicht mehr matt; nicht, wenn der Zug Schach gibt. Fällt nur das Schachzeichen weg, ist nichts verhindert | `verhindert` |

`rettet` und `verhindert` stehen hinter Schach, Schlagen und Umwandlung; `bausteine(fen, san, weiter, vor, drohung)`
bildet sie nur, wenn `drohung` gesetzt ist. Die Folgen aus WL.1 bis WL.3 bleiben darum unverändert.

Bei Drohungen wählt `bausteine` den nächsten eigenen Zug der Folge, wenn er unter den Drohungen ist, sonst die erste
in Buchstabenfolge. Ohne Baustein und ohne Erzwungen-Angabe heißt der Zug `still`.

## Erzwungen (Verteidiger)

Bei jedem Zug des Verteidigers gilt die **erste** Regel, die stimmt, in dieser Reihenfolge:

| Reihenfolge | Art | Regel | Satz (`FEST`) |
|---|---|---|---|
| 1 | `einziger` | einziger legaler Zug | `einziger` |
| 2 | `verlustMatt` | der Zug führt nicht ins Matt, jeder andere schon (vor `verlust` geprüft, weil Abstände zu Matts keine Bauern sind) | `verlustMatt` |
| 3 | `verlust` | jeder andere Zug verliert mindestens `ERZWUNGEN_CP` mehr; `cp` = kleinster Abstand; nicht, wenn der Zug selbst ins Matt führt. Ab `LAGE_ENTSCHIEDEN_CP` steht statt der Zahl `verlustEntscheidend` (WL.10) | `verlust` |
| 4 | `drohung` | nach jeder Antwort spielt der Angreifer denselben Zug `z`: Hauptzeile jeder Antwort aus derselben MultiPV-Rechnung, beim gespielten Zug der nächste Zug der Folge; `z` muss schlagen, Schach geben oder umwandeln | `drohung` |
| 5 | `beste` | sonst: beste Verteidigung, nicht „erzwungen“ | `beste` |

Gleich gute Züge des Angreifers (`gleich`): höchstens `GLEICH_CP` hinter dem besten; ist der beste ein Matt, nur Matts
in gleich vielen Zügen. Sie stehen als „Ebenso gut: …“ hinter dem Satz.

## Ergebnis

Nur aus dem Material vor (Stellung nach dem falschen Zug) und nach der Folge, nie aus der Bewertung. Getauschte Steine
gleicher Art fallen heraus. Reihenfolge: Matt durch den Angreifer → Umwandlung des Angreifers in der Folge (mit Bilanz,
wenn sie positiv ist) → kein Gewinn (`nichts`) → Turm gegen Leichtfigur (`qualitaet`) → wertvollster gewonnener Stein
(`dame`, `turm`, `figur`, `bauern`), mit „für …“, wenn der Angreifer dafür etwas gegeben hat.

Ende der Folge nach einem Zug des Angreifers, der matt setzt oder Material gegenüber dem Start gewinnt, das der beste Zug
des Verteidigers nicht zurückschlägt (wie `gain` in `explain.js`); spätestens nach `FOLGE_MAX` Halbzügen. Im Pflichtfall
endet sie darum nicht bei Txg6, sondern mit der Umwandlung.

**Ganzer Gewinn (WL.9, Befund FR):** Nach dem ersten solchen Gewinn rechnet die Folge weiter, solange der Angreifer mit
Schach oder Schlagzug weiterzieht, und endet nach dem Zug des Angreifers mit dem größten Gewinn (ein Matt beendet sie
sofort). Ein stiller Zug des Angreifers beendet die Verlängerung; ein Rückschlag zählt nur, wenn danach mehr gewonnen ist
als vorher. Fehlt in der Verlängerung ein Wert (Zeit um), gilt der bisher größte Gewinn, und `fertig` bleibt `true`.
Schneidet `max` die Verlängerung ab und ist `max` < `FOLGE_MAX`, ist `ende` `'max'`: Die App rechnet mit `max` = 1, 2, …
und hört erst auf, wenn `ende` nicht `'max'` ist. Pflichtfall FR (`2k4r/1qp2p1p/1p6/8/Q7/1P6/2P4P/2KR4 b`, …Td8): früher
Ende nach Dxf5+ mit „gewinnt einen Bauern“, jetzt Dg4+ f5 Dxf5+ Kb8 Txd8+ mit dem Turm. `vorschau()` (Lage, eigener Weg im
ersten Absatz) bleibt bei der Regel ohne Verlängerung, damit sich die bestehenden Aufrufe nicht ändern.

## Begründung des richtigen Zugs (WL.4)

```js
import {begruendung} from './widerlegung.js';
const B = await begruendung(fen, gespielt, rechne, {frueher, mensch});  // fen = Stellung VOR dem richtigen Zug
// mensch = menschVon(human, fen): Zugliste der Stellung aus human.json oder null (nur für den Gleichstand der verlockenden Züge)
```

`gespielt` ist der Zug des Lernenden (SAN oder UCI). `frueher` ist der Zug, den der Lernende an dieser Stelle früher
gespielt hat (Fehlerkarte), sonst `null`. Die Teile in der Reihenfolge der Blickschule (PLAN.md 13.1):

| Teil | Feld | Regel |
|---|---|---|
| Lage | `lage` | Im Schach: `schach`. Sonst Nullzug: Kosten = Wert des besten Zugs (beim einzigen Zug: des zweitbesten, wie die Klasse `chance` in `blickschule.js`) plus bester Wert des Gegners nach dem Nullzug. Ab `DROHT_CP` droht dessen bester Zug `d`, wenn er matt setzt (`matt`), eine hängende Figur auf `z` schlägt (`angriff`; hängt: mehr wert als die schlagende Figur oder mehr Angreifer als Verteidiger, `haengt`), umwandelt (`umwandlung`) oder Schach gibt (`drohung`). Ein stiller Zug ist keine Drohung. Sonst beim einzigen Zug: `chance` mit `art` `matt` (die beste Zeile setzt matt oder nur dieser Zug führt zum Matt) oder `material` (die beste Zeile gewinnt Material). „Beste Zeile“ ist seit WL.6 die Zeile, die `rechne` für den besten Zug schon geliefert hat (`vorschau`, Endregeln wie `folge` vor WL.9, ohne Verlängerung, höchstens `FOLGE_RICHTIG` Halbzüge), nicht die gerechnete Folge. Sonst `ruhig`. |
| Zug | `b`, `satz` | Immer der gespielte Zug, Bausteine wie oben, mit dem Drohzug der Lage (`rettet`, `verhindert`) |
| Gleich gut | `gleich` | Alle anderen Züge höchstens `GLEICH_GUT_CP` hinter dem besten (beim Matt: gleich schnelles Matt), mit Namen, höchstens `GLEICH_GUT_MAX`; darüber „unter anderem“. Beim einzigen Zug dazu `einzig`: `legal` (einziger legaler Zug), `matt` (nur er setzt matt), `verlust` (jeder andere mindestens `ERZWUNGEN_CP` schlechter) |
| Folge | `folge` | Nur beim einzigen Zug: `folge` ab der Stellung vor dem Zug (der gespielte Zug ist dort der beste und Schritt 1), höchstens `FOLGE_RICHTIG` Halbzüge, mit Erzwungen-Angaben und Ergebnis wie oben |
| Verlockend, aber schlechter | `verlockend` | Züge, die auf den ersten Blick etwas gewinnen (`naheliegend`) und mindestens `VERLOCKEND_CP` verlieren (beim Matt: jeder Zug ohne Matt). Auf den ersten Blick (Antwort wl-q2, 28.12.): **(a)** ein Schlagzug, dessen Figur nach einfachem Abzählen auf dem Feld hängt (`haengt`, wie bei der Lage: mehr wert als die schlagende oder mehr Angreifer als Verteidiger); **(b)** ein Schach, das zugleich schlägt oder mit der ziehenden Figur eine zweite Figur angreift (wörtlich wie in der Antwort, ohne Abzählen; Bauern zählen nicht als Figur); **(c)** ein Zug, den die flache Rechnung `flach` (eigener Zug, dann der Schlagzug des Gegners, der am meisten nimmt; nur Material, Matt = 100) mit Gewinn unter die besten `FLACH_PLATZ` setzt (höchstens zwei Züge gewinnen mehr). Ein beliebiges Schach (a4+ im Pflichtfall) oder ein Schlagzug in eine gedeckte Figur (Qxc3 bxc3 in d72l2) zählt nicht. Reihenfolge: Schlagzüge nach Wert der geschlagenen Figur, dann Schachs, dann die übrigen; bei Gleichstand der Zug, den Spieler von 1200 bis 1499 laut `human.json` häufiger spielen (`mensch`, soweit die Stellung dort vorkommt), danach der Wert. Dazu der früher gespielte Zug, wenn er ebenso viel verliert, auch ohne ersten Blick. Höchstens `VERLOCKEND_MAX`; der früher gespielte Zug behält immer seinen Platz, dafür fällt der letzte der übrigen weg (Entscheidung des Integrators zu wl-q1, 28.12.: er ist der Grund der Fehlerkarte). Je Zug `widerlegung` und der Schlusssatz `waere` (beim früher gespielten `fehler`) |

Stufe (`stufe`) und Teile (`teile`) für die Oberfläche: **1** Lage, Zug, gleich gut (mehrere gleich gute Züge, nichts
Verlockendes); **2** dazu die Folge (einziger Zug); **3** dazu die verlockenden Züge. `teile` nennt nur Teile mit
Inhalt, in der Reihenfolge der Anzeige. `text` ist Lage, Zug und gleich gut als ein Absatz. Die Oberfläche zeigt `text`
zuerst und legt Folge und verlockende Züge hinter „Mehr“.

Ergebnis: `{fen, zug, uci, frueher, mensch, cp, verlust, lage, b, satz, gleich, folge, verlockend, stufe, teile, text, fertig,
tiefe, w}` (`w`: Werte vor dem Zug für `begruendungMehr`). `verlust` ist der Abstand zum besten Zug (beim richtigen Zug höchstens `GLEICH_GUT_CP`). Fehlen die Werte der
Stellung, stehen nur der Zug mit Bausteinen vom Brett und `FEST.offen` da (`fertig: false`, `teile: ['zug']`).

Rechnungen in zwei Schritten (WL.6, Befund BE: die Erklärung kam erst nach allen Folgen):

- `begruendungKurz(fen, gespielt, rechne, {frueher, mensch})`: höchstens **zwei** Aufrufe, die Stellung vor dem Zug mit
  `alle = true` (gleich gute und verlockende Züge brauchen jeden legalen Zug) und die Stellung nach dem Nullzug mit
  `alle = false` (im Schach gibt es keinen Nullzug: ein Aufruf). Danach stehen Lage, Zug, gleich gut, `text`, die Auswahl
  der verlockenden Züge mit ihren Sätzen, `stufe` und `teile` fest; `folge` ist `null`, `verlockend[].widerlegung` fehlt.
- `begruendungMehr(B, rechne)`: auf Abruf die Folge (bis `FOLGE_RICHTIG` Aufrufe, die erste Stellung wird nicht neu
  gerechnet) und je verlockendem Zug eine Widerlegung (bis `FOLGE_MAX` + 1 Aufrufe). `text`, `lage`, `stufe` und `teile`
  ändern sich dadurch nicht; was nicht fertig wird, sagt der Ergebnissatz der jeweiligen Folge (`FEST.offen`), `fertig`
  wird `false`.
- `begruendung(…)` ist beides nacheinander (Werkzeug, Tests).

`pruefeBegruendung(B, wert)` prüft eine vollständige Begründung gegen Brett und Werte.

Beispiel, Pflichtfall aus PLAN.md 15.1 mit echten Werten (Stockfish, Tiefe 18, `tests/widerlegung-faelle.mjs`), `text`:

```
Dein Turm auf f1 war angegriffen. Rf5+ gibt Schach und bringt den Turm von f1 in Sicherheit. Rf2, Rf4 und Rf7 sind gleich gut.
```

Rf2 (+6,7), Rf4, Rf5+ und Rf7 (+6,2) liegen innerhalb von 50 cp. Stufe 3: Bd3+ und Rc5+ geben Schach und greifen je
eine zweite Figur an (den Läufer e2, den Springer c6), verlieren aber („Bd3+ liegt nahe, kostet aber 1,9 Bauern.“ mit
der Widerlegung Rxd3+ cxd3 Bxf1). Rxc6 (Turm in einen von b7 gedeckten Springer) und a4+ (beliebiges Schach) verlieren
auch, gewinnen aber auf den ersten Blick nichts. Mit dem früher gespielten Zug Rf6 kommt „Rf6 liegt nahe, verliert aber
entscheidend.“ dazu, mit der Widerlegung gxf6. Rf6 kostet 11,0 Bauern; jenseits von 9,9 Bauern nennt der Satz
keine Zahl mehr (`verlockendEntscheidend`, WL.10), ebenso `einzigEntscheidend` für „Jeder andere Zug ist mindestens …
schlechter“.

## Urteil in drei Stufen (WL.5)

```js
import {urteil} from './widerlegung.js';
const R = await urteil(fen, gespielt, rechne, {partie});  // fen = Stellung VOR dem Zug; partie = Zug aus der Partie (Fehlerkarte) oder null
```

Ablauf: die Stellung vor dem Zug mit allen Zügen, dazu die Stellung nach einem Nullzug (für die Lage und das Muster
„pariert“). Das Urteil kommt aus der **Gewinnaussicht** `aussicht(cp) = 100 / (1 + e^(−AUSSICHT_F · cp))`, wie bei den
Zugzeichen der Folgen (`tests/folgen.test.mjs`):

| Urteil | Regel | Satz |
|---|---|---|
| `genau` | höchstens `GENAU_PKT` Punkte hinter dem besten Zug | `urtGenau` |
| `geht` | sonst, wenn der Zug höchstens `GEHT_PUNKTE` Punkte verliert **oder** selbst noch mindestens `GEHT_CP` wert ist (der Lernende steht danach so viel besser), jeweils ohne Materialverlust auf dem eigenen Weg (`ergebnis.n >= 0`; seit WL.6 aus der Zeile des gespielten Zugs, `vorschau`, höchstens `WEG_MAX` Halbzüge) | `urtGeht` |
| `fehler` | alles andere | `urtFehler` |

**Regel nach wl-q3:** Die erste Fassung im Plan („hält mindestens die Hälfte des Vorteils“) traf den eigenen Beispielfall
nicht, und ein Anteil knapp über dem Fall kippt im Browser bei anderer Tiefe. Deshalb zwei feste Grenzen: höchstens
`GEHT_PUNKTE` (10) Punkte Gewinnaussicht verloren, oder der Zug ist noch mindestens `GEHT_CP` (80) cp wert. Bei Tiefe 18
verliert Dd4 auf c4 19,3 Punkte und hält 114 cp, auf g4 14,8 Punkte und 136 cp (Tiefe 24 laut Plan: bis 197 cp); beides ist
über die cp-Grenze sicher „Geht“. „Verliert nichts“ heißt: Am Ende des eigenen Wegs hat die ziehende Seite nicht weniger
Material als vor dem Zug; der Weg ist dafür die Zeile, die `rechne` für den gespielten Zug schon geliefert hat (WL.6),
damit das Urteil im ersten Absatz feststeht und nach „Mehr“ nicht kippt. Td5 hält nur 10 cp (c4) bzw. 55 cp (g4), verliert 28,7 bzw. 22 Punkte und dazu den Bauern a2:
„Fehler“.

Ergebnis:

| Feld | Inhalt |
|---|---|
| `zug`, `uci`, `cp` | der gespielte Zug (SAN, UCI) und sein Wert |
| `best` | `{san, uci, cp}` des besten Zugs |
| `urteil` | `{t, abstand, satz}`: `t` ist `genau`, `geht` oder `fehler`; `abstand` in Punkten Gewinnaussicht (eine Nachkommastelle) |
| `lage` | wie bei `begruendung` (`lageVon`) |
| `absicht` | Muster mit `satz` oder `null` (unten) |
| `faustregel` | `{n, satz}` oder `null`: nur beim Tauschangebot mit mehr Material (`n` = Vorsprung in Bauern vor dem Zug) |
| `wege` | nur bei `geht`: `{dein, best}`, je wie `folge` ab der Stellung vor dem Zug, höchstens `WEG_MAX` Halbzüge. `dein` beginnt mit dem gespielten Zug, `best` mit dem besten. Beide enden nach einem eigenen Zug, damit Material und Merkmale nicht mitten im Tausch gezählt werden |
| `unterschied` | nur bei `geht`: `{m, satz}`, die Merkmale (unten) und ihr Satz |
| `widerlegung` | nur bei `fehler`: `widerlegung(fen, gespielt)` wie in Abschnitt 15 |
| `partie` | wenn `partie` gesetzt ist und vom gespielten Zug abweicht: `widerlegung(fen, partie)` mit `satz` („In der Partie kam …“) |
| `text`, `fertig`, `tiefe` | Urteil, Absicht, Faustregel und „Besser ist …“ als ein Absatz (der Unterschied braucht die Wege: bei `urteilKurz`/`urteilMehr` nur in `unterschied.satz`, bei `urteil` zusätzlich in `text` hinter „Besser ist …“); `fertig` und `tiefe` wie bei `folge` |
| `partieZug`, `w` | der Partiezug (SAN) oder `null`, und die Werte vor dem Zug; beide braucht `urteilMehr` |

**Absicht** (`absicht`, das erste Muster, das stimmt; reine Geometrie, gegen das Brett geprüft):

| Muster | Regel | Satz |
|---|---|---|
| `pariert` | Es drohte etwas (Lage), und der Zug rettet die angegriffene Figur oder verhindert den Drohzug (Bausteine `rettet`, `verhindert`) | `absPariert` |
| `tausch` | Dame, Turm oder Leichtfigur zieht ohne zu schlagen auf ein Feld, das eine gegnerische Figur derselben Art angreift (Springer und Läufer gelten als gleich) und eine eigene Einheit deckt | `absTausch` |
| `bauer` | schlägt einen Bauern, der nach einfachem Abzählen hängt (`haengt`) | `absBauer` |
| `rochade` | rochiert | `absRochade` |
| `luft` | Bauernzug, nach dem die eigene Grundreihe nicht mehr ohne Luft ist; der König steht nicht mehr auf e1/e8 | `absLuft` |
| `entwickelt` | Springer oder Läufer verlässt sein Ausgangsfeld | `absEntwickelt` |

Faustregel: Ist die Absicht ein Tausch und hat die ziehende Seite mehr Material, folgt `faustBauer` (genau ein Bauer
mehr) oder `faustMehr`.

**Merkmale** (`merkmale(fen, ich)`, am Ende jedes Wegs): `material` (Vorsprung in Bauern), `damen` (beide Seiten haben
eine), `schwach` (gegnerische Bauern ohne Bauern derselben Farbe auf einer Nachbarlinie), `turm` (eigene Bauern, die ein
gegnerischer Turm angreift), `grundreihe` (König auf der eigenen Grundreihe, alle Felder vor ihm mit eigenen Einheiten
besetzt, Gegner hat Turm oder Dame), `endspiel` (`'turm'`: nur Türme und Bauern, jede Seite mit Turm).
**Unterschied** (`unterschiede(M, B)`, M = dein Weg, B = bester Weg), in dieser Reihenfolge, höchstens
`UNTERSCHIED_MAX`:

| Merkmal | Regel | Satz |
|---|---|---|
| `material` | der beste Weg endet mit mehr Material | `uMaterial` |
| `schwach` | im besten Weg bleiben die Damen und es gibt schwache Bauern, in deinem sind die Damen getauscht | `uSchwach` |
| `endspiel` | dein Weg endet im Turmendspiel mit genau einem Mehrbauern, der beste nicht | `uEndspiel` |
| `turm` | in deinem Weg greift ein gegnerischer Turm einen Bauern an, im besten nicht | `uTurm` |
| `grundreihe` | in deinem Weg ist die Grundreihe ohne Luft, im besten nicht | `uGrundreihe` |

Die Teile stehen mit Semikolon in `unterschied`; stimmt keines, steht `uKeiner` mit dem Abstand in Bauern, ab
`LAGE_ENTSCHIEDEN_CP` `uKeinerEntscheidend` ohne Zahl (WL.10).

Beispiel, Fall aus PLAN.md 15.2 mit der weißen Dame auf c4 (Stockfish, Tiefe 18, `URTEIL` in
`tests/widerlegung-faelle.mjs`); mit der Dame auf g4 ist der Text derselbe:

```
Qd4 geht, aber es gab mehr. Du bietest den Damentausch an. Mit einem Mehrbauern zu tauschen ist eine gute Faustregel. Besser ist g3.
```

Nach `urteilMehr` dazu `unterschied.satz`: „Der Unterschied: Mit den Damen auf dem Brett bleiben die einzelnen Bauern b4
und d6 schwach; dein Weg führt in ein Turmendspiel mit einem Mehrbauern, und das ist oft nicht zu gewinnen; in deinem Weg
greift der gegnerische Turm den Bauern auf a2 an.“

Dein Weg: Qd4 Qxd4 Rxd4 Ra8 Kf1; bester Weg: g3 Qd8 Rd5 Rb6 Ra5 (Dame g4: g3 Qd8 Qe4 Rb6 Rd4). Der Partiezug Td5
(`partie: 'Rd5'`) kommt als Widerlegung Qa1+ Qf1 Qxa2, „Schwarz gewinnt einen Bauern.“ Da6 liegt 0,2 Punkte hinter g3:
„Qa6 ist genau.“

## Rangliste, Gesamtlage, Pointe (WL.7)

PLAN.md 16.1: drei Bestandteile aus dem Muster des Eigentümers, als Zusatz. `folge`, `widerlegung`, `begruendung*` und
`urteil*` antworten unverändert; neu sind `wort`, `zahl`, `rangliste`, `gesamtlage`, `pointen`, `ueberblick` und
`pruefeUeberblick`. `verlockende` hat einen sechsten Parameter `grenze` (ohne Angabe `VERLOCKEND_CP` wie bisher).

| Teil | Regel | Sätze |
|---|---|---|
| Wort | Wert aus Sicht der Seite am Zug: unter `LAGE_LEICHT_CP` „ausgeglichen“, ab da „leicht besser/schlechter“, ab `LAGE_DEUTLICH_CP` „deutlich besser/schlechter“, ab `LAGE_ENTSCHIEDEN_CP` oder Matt „gewonnen/verloren“ | – |
| Zahl | Bauern mit Vorzeichen und Komma („+1,2“, „-3,4“, „0,0“); Matt als Zahl der Züge. WL.10: ab `LAGE_ENTSCHIEDEN_CP` ohne Matt keine Zahl (`zahl` liefert `null`), dann steht nur das Wort „gewonnen“ oder „verloren“ da | `mattFuer`, `mattGegen` |
| Rangliste | `rangliste(w, u)` aus den Werten vor dem Zug mit allen Zügen (`B.w`, `R.w`, rechnet nichts): die besten `RANG_MAX` Züge mit Platz, Wort und Zahl, auch wenn alle schlecht sind. Platz = 1 + Zahl der Züge mit höherem Wert (gleiche Werte teilen ihn). Mit `u` der Platz des gespielten Zugs unter allen | `rang`, `rangWort`, `rangliste`, `rangIch`, `rangIchWort` (die zweiten ohne Zahl, WL.10) |
| Gesamtlage | `gesamtlage(w)`: das Wort zum Wert des besten Zugs | `gesamt`, `gesamtGleich`, `gesamtEnde`, `gesamtEndeWort` (ohne Zahl, WL.10) |
| Pointe | `pointen(F, rechne, {lernender})` auf einer fertigen Folge: an jedem Schritt des Lernenden außer dem ersten Zug der Folge (dessen verlockende Züge nennt die Begründung) die Stellung mit allen Zügen; ist der Zug der Folge dort der beste und liegt ein verlockender Zug (Regel aus WL.4, Grenze `POINTE_CP`) mindestens `POINTE_CP` dahinter, hält die Erklärung an: der verlockendste mit Satz, Widerlegung und „Deshalb wäre … ein Fehler.“ Lernender ohne Angabe: bei einer Widerlegung der Verteidiger, sonst die Seite, die die Folge beginnt | `pointe`, dazu `verlockend…` und `waere` |
| Überblick | `ueberblick(fen, rechne, {w, gespielt})`: Rangliste, Gesamtlage, die Folge des besten Zugs (bis `FOLGE_RICHTIG` Halbzüge) und ihre Pointen; `text` = Gesamtlage, Rangliste, Platz des eigenen Zugs | – |

Planstellung `k2r3r/p5pp/PpN2p2/1P1n4/4p3/R1P1P3/6PP/5RK1 b`, Tiefe 18 (`tests/widerlegung-rang.mjs`, gerechnet mit
`tools/widerlegung.mjs --rang`), `ueberblick(fen, rechne, {gespielt: 'Rd6'})`:

```
Nach dem besten Zug Nxe3 stehst du deutlich schlechter (-3,4). Die besten Züge: Nxe3 (-3,4, deutlich schlechter), Rde8 (-5,0, deutlich schlechter), Nc7 (-5,4, deutlich schlechter) und Rc8 (-6,4, deutlich schlechter). Dein Zug Rd6 steht auf Platz 6 von 21 (-7,1, deutlich schlechter).
```

Folge des besten Zugs: Nxe3 Nxd8 Rxd8 Rc1 f5. Pointe beim dritten Halbzug: „Hier ist Rxd8 richtig, nicht Nxf1. Nxf1 liegt
nahe, kostet aber 1,7 Bauern.“ mit der Widerlegung Nc6 Ne3 Ra4 Nd5 Rxe4 Nxc3 Re7 (der Springer kehrt nach c6 zurück und
greift a7 an; Material gewinnt die Folge nicht, der Wert kommt aus der Stellung). Pointe beim fünften: f5 statt Rd1+.
…Td6 wird mit Rd1 widerlegt: „Rd1 fesselt den Springer auf d5 an den Turm.“ Ab Platz drei weicht Tiefe 18 vom Plan ab (Tiefe
26: Tc8 vor Sc7); die Tests prüfen nur, was bei beiden Tiefen gilt.

## Denkimpuls, Folgeentscheidung, Wiedererkennung (WL.8)

PLAN.md 16.2: drei Bausteine, damit der Lernende nach jeder Aufgabe sagen kann, warum der richtige Zug richtig ist, warum
der naheliegende schlechter ist und woran er die Lage wiedererkennt. Wieder als Zusatz: `pointen` antwortet unverändert
(ohne `w`), alle älteren Aufrufe ebenso; neu sind `impulsSatz`, `denkimpuls`, `verraet`, `entscheidungen`, `entscheide`,
`MERK`, `motiv` und `wiedererkennung`.

| Teil | Regel | Sätze |
|---|---|---|
| Denkimpuls | `denkimpuls(fen, rechne)` vor dem Zug, zwei Aufrufe (alle Züge, Nullzug) wie `begruendungKurz`. Die Lage ist dieselbe wie in der Begründung des besten Zugs (`lageVon`, „Chance“ nur beim einzigen Zug), aber im Präsens und mit einer Frage aus der Blickschule. Der Satz nennt höchstens die eigene angegriffene Figur und ihr Feld, nie einen Zug; `verraet(fen, w, satz)` sucht den besten und jeden gleich guten Zug als SAN, mit deutschen Figurenbuchstaben und als Zielfeld | `impuls…` |
| Folgeentscheidung | `entscheidungen(F, rechne, {lernender})` an den Pointen einer fertigen Folge (Regel und Rechnung wie `pointen`), höchstens `ENTSCHEIDUNG_MAX`: Stellung vor dem Zug des Lernenden, der Zug, den das Brett vorher spielt (`vorher`), der erwartete Zug, gleich gute Züge (`auch`, `GLEICH_GUT_CP`), der verlockende Zug (`nicht`) mit Satz der Pointe als Grund und Widerlegung, dazu die Werte `w` | `entFrage`, dazu `pointe`, `verlockend…`, `waere` |
| Antwort | `entscheide(E, zug)` rechnet nichts: der erwartete Zug „richtig“ (`urtGenau` und der Grund), der verlockende „verlockend“ (Urteil, Grund, Widerlegung), ein gleich guter aus `auch` „gleich“, sonst das Urteil und „Besser ist …“. Außerhalb von `auch` heißt kein Zug „genau“: nahe Matt oder bei großem Vorsprung liegen auch Hunderte cp unter `GENAU_PKT`, dann gilt „geht“ | `urtGenau`, `urtGeht`, `urtFehler`, `gleichEins`, `besser` |
| Wiedererkennung | `wiedererkennung(I, {pointe, faustregel})` aus dem Denkimpuls: genau ein Merksatz aus `MERK`, der die Lage beschreibt, nicht den Zug. Reihenfolge: Schach; angegriffene Figur (der beste Zug zieht sie weg: `retten`, sonst `gegen`, mit Pointe `gegenTausch`); Drohung; Motiv des besten Zugs aus seinen Bausteinen (`motiv`: Matt, Umwandlung, Fesselung, Abzug, Gabel, hängende Figur); Pointe (`tausch`); eine Faustregel, die der Aufrufer mitgibt, nur in ruhiger Lage (Satz = Regelsatz aus dem Katalog); sonst `kann` | `merk…` |

Verweise sind Kennungen, damit `widerlegung.js` `faustregeln.js` nicht lädt (das lädt schon `widerlegung.js`):
`{art: 'blick', id}` ist eine Frage aus `SCHRITTE` in `blickschule.js` (`droht`, `kann`, `kontrolle`), `{art: 'motiv', id}`
ein Thema der Lichess-Aufgaben wie in `puzzles.json` (`hangingPiece`, `promotion`, `pin`, `discoveredAttack`, `fork`),
`{art: 'faustregel', id}` ein Eintrag aus `KATALOG` in `faustregeln.js`. Der Test prüft jede Kennung gegen diese Quellen.

Planstellung aus 16.1 (Tiefe 18): Denkimpuls „Dein Turm auf d8 ist angegriffen. Musst du ihn wegziehen, oder hast du eine
eigene Drohung?“ (nicht Sxe3). Folgeentscheidungen in der Folge des besten Zugs: nach Nxd8 Rxd8 statt Nxf1, nach Rc1 f5
statt Rd1+. Merksatz mit Pointe: „Wird eine Figur angegriffen, prüfe zuerst den Gegenangriff. Rechne bis zum Ende des
Schlagabtauschs.“ (Verweis `blick`/`kontrolle`).

An den 40 Stellungen aus WL.2 (`bwerte`, Lösung als bester Zug): kein Denkimpuls und kein Merksatz nennt die Lösung.
Lage des Denkimpulses in den 40 Stellungen: `chance` 13, `angriff` 12, `drohung` 5, `ruhig` 4, `schach` 4, `matt` 2.
Merksatz ohne Pointe in den 40 Stellungen: `gegen` 11, `drohung` 7, `haengt` 5, `schach` 4, `gabel` 3, `abzug` 2, `kann` 2, `matt` 2, `umwandlung` 2, `fesselung` 1, `retten` 1.

## Konstanten (`K`)

| Konstante | Wert | Begründung |
|---|---|---|
| `FOLGE_MAX` | 7 | PLAN: „bis zu sechs Halbzüge“; der Pflichtfall Tg4 Kf7 h7 Sg6+ Txg6 Kxg6 h8D hat sieben. Lesart: der erste Zug der Widerlegung und bis zu sechs weitere. Der Pflichtfall gilt. |
| `ERZWUNGEN_CP` | 150 | PLAN: „jeder andere Zug verliert mindestens 150 cp mehr“. Anderthalb Bauern sind mehr als jede Messungenauigkeit bei Tiefe 14 bis 18. |
| `GLEICH_CP` | 30 | Ein knapper Drittelbauer ist bei dieser Tiefe Rauschen; der Pflichtfall nennt Tg3, Tg4, Tg5 als gleich gut (PLAN: die Idee nennen, nicht den einen Zug). |
| `MATT_CP` | 9000 | Matt wird als ±(10000 − 10·n) gemeldet; ab 9000 ist ein Wert ein Matt (bis Matt in 100). Abstände zwischen zwei Matts sind keine Bauern und zählen nicht für `verlust`. |
| `TIEFE_MIN` | 14 | PLAN: mindestens Tiefe 14 oder eine Sekunde je Stellung. Das Modul rechnet nicht; es meldet `tiefe`, die App entscheidet. |
| `BAUSTEINE_MAX` | 3 | Ein Satz je Zug muss vorlesbar bleiben; mit der Erzwungen-Angabe sind es höchstens vier Teilsätze. |
| `GLEICH_GUT_CP` | 50 | PLAN 15.1: „Alle Züge innerhalb von 50 cp“. Weiter als `GLEICH_CP`, weil hier ein richtiger Zug neben anderen guten steht, nicht eine Widerlegung. Im Pflichtfall liegt Rf7 genau 50 hinter Rf2 und zählt. |
| `GLEICH_GUT_MAX` | 4 | PLAN 15.1: „namentlich, höchstens vier“. Darüber heißt es „unter anderem“. |
| `DROHT_CP` | 150 | Lage: ab so viel Kosten des Freizugs droht etwas; derselbe Wert wie `DROHT_CP` in `blickschule.js` (Schritt 2 für eigene Partien). |
| `VERLOCKEND_CP` | 150 | PLAN 15.1: verlockende Züge „verlieren mindestens 150 cp“; gleich `ERZWUNGEN_CP`, damit der zweitbeste Zug beim einzigen Zug immer schon verlockend sein kann. |
| `VERLOCKEND_MAX` | 3 | PLAN 15.1: „kommen sie alle dazu, höchstens drei“. Jede braucht eine eigene Widerlegung mit bis zu acht Rechnungen. |
| `FLACH_PLATZ` | 3 | PLAN 15.1 (nach wl-q2): „ein Zug, den eine flache Rechnung (zwei Halbzüge) unter die besten drei setzt“. Dazu muss die Rechnung Material gewinnen, sonst wären in ruhigen Stellungen alle stillen Züge mit 0 gleichauf unter den besten drei. Gleichstand zählt mit. |
| `FOLGE_RICHTIG` | 5 | PLAN 15.1: „die nächsten drei bis vier Halbzüge“. Lesart wie bei `FOLGE_MAX`: der gespielte Zug und bis zu vier weitere. |
| `AUSSICHT_F` | 0.00368208 | Faktor der Gewinnaussicht wie bei Lichess und den Zugzeichen der Folgen (`tests/folgen.test.mjs`); +1 Bauer ist rund 59 %, +3,7 rund 80 %. |
| `GENAU_PKT` | 5 | PLAN 15.2: „Genau“ heißt höchstens 5 Punkte Gewinnaussicht hinter dem besten Zug, wie das Zeichen `?!` ab 5 Punkten in `folgen.js`. |
| `GEHT_PUNKTE` | 10 | PLAN 15.2 nach wl-q3: „Geht, aber es gab mehr“, wenn der Zug höchstens 10 Punkte Gewinnaussicht verliert (doppelt so viel wie `GENAU_PKT`). |
| `GEHT_CP` | 80 | PLAN 15.2 nach wl-q3: oder der Lernende steht danach noch mindestens 80 cp besser. Der Planfall liegt mit 114 bis 197 cp bei Tiefe 18 wie 24 sicher darüber; 79 cp mit mehr als 10 Punkten Verlust ist „Fehler“ (Test). |
| `WEG_MAX` | 5 | PLAN 15.2: je Weg „bis zu sechs Halbzüge“. Ungerade, damit jeder Weg nach dem eigenen Zug endet; mit sechs endete Dd4 (Dame g4) mit …Txa2 vor Txb4 und zählte einen Bauern zu wenig. |
| `UNTERSCHIED_MAX` | 3 | PLAN 15.2: „der Unterschied in einem Satz“. Mehr als drei Merkmale sind nicht mehr ein Satz zum Vorlesen. |
| `RANG_MAX` | 4 | PLAN 16.1: „die drei bis vier besten Züge“. Vier, solange es so viele legale Züge gibt; der Platz des eigenen Zugs kommt dazu, wenn er nicht darunter ist. |
| `LAGE_LEICHT_CP` | 50 | Unter einem halben Bauern ist die Stellung „ausgeglichen“; das liegt bei Tiefe 14 bis 18 im Rauschen. Ab hier „leicht besser“ bzw. „leicht schlechter“. |
| `LAGE_DEUTLICH_CP` | 150 | Ab anderthalb Bauern „deutlich besser/schlechter“, dieselbe Größe wie `ERZWUNGEN_CP` und `VERLOCKEND_CP`. Die Planstellung (−3,4 bei Tiefe 18, −5,1 bei Tiefe 26) liegt weit darüber: Abnahme „deutlich schlechter“. |
| `LAGE_ENTSCHIEDEN_CP` | 995 | Ab zehn Bauern oder Matt „gewonnen/verloren“ (Gewinnaussicht unter 3 %). 995 statt 1000, weil ab 996 cp die Zahl schon als „10,0“ erschiene: WL.10 (Befund BE.22) zeigt jenseits von 9,9 Bauern keine Zahl mehr, nur das Wort, und 9,9 ist so noch „deutlich“. So hoch, dass die Planstellung bei jeder Tiefe „deutlich schlechter“ bleibt und nicht „verloren“; `muster.js` zählt für die Statistik schon ab 250 als verloren, das ist kein Satz für den Lernenden. |
| `POINTE_CP` | 100 | PLAN 16.1: Pointe, wo ein verlockender Zug mindestens 100 cp schlechter ist als der beste. Niedriger als `VERLOCKEND_CP`, weil der Planfall Sxf1 gegen Txd8 bei Tiefe 26 nur 140 cp hinten liegt (Tiefe 18: 172). |
| `ENTSCHEIDUNG_MAX` | 2 | PLAN 16.2: „höchstens zwei Folgeentscheidungen je Aufgabe“. Jede ist eine eigene Antwort im Protokoll; mehr würden aus einer Aufgabe eine Partie machen. In der Planstellung gibt es genau zwei (Txd8, f5). |

## Feste Sätze (`FEST`)

Wörtlich aus `widerlegung.js`. Platzhalter: `{art}` Figur mit Artikel vom Brett, `{z}` Feld oder Zug (SAN), `{f}` Feld
der angreifenden Figur, `{mit}` Figur im Dativ, `{hinter}` Figur hinter der Fesselung, `{l}` Linie oder Reihe, `{cp}`
Bauern mit Komma, `{seite}` Weiß/Schwarz, `{was}` und `{gegen}` Steine als Liste, `{zug}` der falsche Zug, `{n}` Bauern, `{wer}` eigene
Figur mit „Dein“/„Deine“ vom Brett. In WL.5: `{was}` auch die Art des Tauschs („den Damentausch“), `{u}` die Teilsätze
des Unterschieds (der erste groß), `{zug}` auch der gespielte oder der Partiezug. In WL.7: `{zahl}` Wert als Zahl
(`zahl`), `{wort}` Wort der Skala (`wort`), `{platz}` Platz, `{n}` auch die Zahl der legalen Züge oder der Züge bis Matt,
`{nicht}` der verlockende Zug der Pointe, `{z}` in `rangliste` die Liste der Einträge. In WL.8: `{ihn}` Fürwort der
angegriffenen Figur („sie“ für die Dame, sonst „ihn“), `{zug}` in `entFrage` der Zug, den das Brett vor der Entscheidung spielt.
Schrittsätze beginnen mit dem Zug (`Rg4 sperrt …`); mehrere Teile werden mit Komma und „und“ verbunden. Neue Sätze
brauchen vor dem Hochladen eine Vertonung (PLAN.md, Abschnitt 6).

- `matt`: setzt matt
- `schach`: gibt Schach
- `schlaegt`: schlägt {art} auf {z}
- `umwandlung`: wandelt den Bauern in {art} um
- `drohtMatt`: droht Matt mit {z}
- `drohtUmwandlung`: droht die Umwandlung mit {z}
- `fesselt`: fesselt {art} auf {z} an {hinter}
- `sperrt`: sperrt die {l}-Linie
- `sperrtReihe`: sperrt die {l}. Reihe
- `greift`: greift {art} auf {z} an
- `abzug`: greift mit {mit} auf {f} {art} auf {z} an
- `vor`: bereitet {z} vor
- `deckt`: deckt {art} auf {z}
- `still`: ist ein stiller Zug
- `einziger`: ist der einzige legale Zug
- `verlust`: ist erzwungen: Jeder andere Zug kostet mindestens {cp} Bauern mehr
- `verlustEntscheidend`: ist erzwungen: Jeder andere Zug verliert entscheidend
- `verlustMatt`: ist erzwungen: Jeder andere Zug führt zum Matt
- `drohung`: ist erzwungen: Gegen {z} hilft kein Zug
- `beste`: ist die beste Verteidigung
- `ebenso`: Ebenso gut: {z}.
- `ergMatt`: {seite} setzt matt.
- `ergUmwandlung`: Der Bauer ist zur {art} geworden.
- `bilanz`: {seite} hat jetzt Material im Wert von {n} mehr als vor der Folge.
- `gewinnt`: {seite} gewinnt {was}.
- `gewinntFuer`: {seite} gewinnt {was} für {gegen}.
- `qualitaet`: {seite} gewinnt die Qualität.
- `nichts`: Auf dem Brett ist noch kein Material gewonnen.
- `offen`: Die Rechnung ist nicht rechtzeitig fertig geworden. Bis hierher reicht sie.
- `fehler`: Deshalb war {zug} ein Fehler.
- `rettet`: bringt {art} von {z} in Sicherheit
- `verhindert`: verhindert {z}
- `lageSchach`: Dein König stand im Schach.
- `lageAngriff`: {wer} auf {z} war angegriffen.
- `lageMatt`: Es drohte Matt mit {z}.
- `lageUmwandlung`: Es drohte die Umwandlung mit {z}.
- `lageDrohung`: Es drohte {z}.
- `lageChanceMatt`: Hier gab es ein Matt.
- `lageChance`: Hier war Material zu gewinnen.
- `lageRuhig`: Es drohte nichts.
- `gleichEins`: {z} ist gleich gut.
- `gleichMehr`: {z} sind gleich gut.
- `gleichViele`: Gleich gut sind unter anderem {z}.
- `einzig`: Jeder andere Zug ist mindestens {cp} Bauern schlechter.
- `einzigEntscheidend`: Jeder andere Zug verliert entscheidend.
- `einzigMatt`: Nur dieser Zug führt zum Matt.
- `einzigLegal`: Es war der einzige legale Zug.
- `verlockend`: {zug} liegt nahe, kostet aber {cp} Bauern.
- `verlockendEntscheidend`: {zug} liegt nahe, verliert aber entscheidend.
- `verlockendMatt`: {zug} liegt nahe, lässt aber das Matt aus.
- `verlockendMattGegen`: {zug} liegt nahe, führt aber ins Matt.
- `frueher`: Diesen Zug hast du hier früher gespielt.
- `waere`: Deshalb wäre {zug} ein Fehler.
- `urtGenau`: {zug} ist genau.
- `urtGeht`: {zug} geht, aber es gab mehr.
- `urtFehler`: {zug} ist ein Fehler.
- `absTausch`: Du bietest {was} an.
- `absBauer`: Du willst einen Bauern gewinnen.
- `absPariert`: Du parierst die Drohung {z}.
- `absEntwickelt`: Du entwickelst {art}.
- `absRochade`: Du bringst deinen König in Sicherheit.
- `absLuft`: Du gibst deinem König Luft.
- `faustBauer`: Mit einem Mehrbauern zu tauschen ist eine gute Faustregel.
- `faustMehr`: Mit mehr Material zu tauschen ist eine gute Faustregel.
- `besser`: Besser ist {z}.
- `unterschied`: Der Unterschied: {u}.
- `uMaterial`: der beste Weg gewinnt Material im Wert von {n} mehr
- `uSchwach`: mit den Damen auf dem Brett bleiben die einzelnen Bauern {z} schwach
- `uEndspiel`: dein Weg führt in ein Turmendspiel mit einem Mehrbauern, und das ist oft nicht zu gewinnen
- `uTurm`: in deinem Weg greift der gegnerische Turm den Bauern auf {z} an
- `uGrundreihe`: in deinem Weg hat dein König auf der Grundreihe keine Luft
- `uKeiner`: Der beste Weg ist um {cp} Bauern besser.
- `uKeinerEntscheidend`: Der beste Weg ist entscheidend besser.
- `partie`: In der Partie kam {zug}.
- `rang`: {z} ({zahl}, {wort})
- `rangWort`: {z} ({wort})
- `rangliste`: Die besten Züge: {z}.
- `rangIch`: Dein Zug {z} steht auf Platz {platz} von {n} ({zahl}, {wort}).
- `rangIchWort`: Dein Zug {z} steht auf Platz {platz} von {n} ({wort}).
- `mattFuer`: Matt in {n}
- `mattGegen`: Matt gegen dich in {n}
- `gesamt`: Nach dem besten Zug {z} stehst du {wort} ({zahl}).
- `gesamtGleich`: Nach dem besten Zug {z} ist die Stellung ausgeglichen ({zahl}).
- `gesamtEnde`: Nach dem besten Zug {z} ist die Partie für dich {wort} ({zahl}).
- `gesamtEndeWort`: Nach dem besten Zug {z} ist die Partie für dich {wort}.
- `pointe`: Hier ist {zug} richtig, nicht {nicht}.
- `impulsSchach`: Dein König steht im Schach. Prüfe jede Antwort: wegziehen, dazwischenziehen, schlagen.
- `impulsAngriff`: {wer} auf {z} ist angegriffen. Musst du {ihn} wegziehen, oder hast du eine eigene Drohung?
- `impulsMatt`: Es droht Matt. Was spielt der Gegner, wenn du nichts tust?
- `impulsUmwandlung`: Es droht eine Umwandlung. Was spielt der Gegner, wenn du nichts tust?
- `impulsDrohung`: Es droht etwas. Was spielt der Gegner, wenn du nichts tust?
- `impulsChanceMatt`: Schau auf den König des Gegners. Welche Schachs hast du?
- `impulsChance`: Hier ist etwas zu holen. Welche Schachs, Schlagzüge und Drohungen hast du?
- `impulsRuhig`: Es droht nichts. Welche Schachs, Schlagzüge und Drohungen hast du?
- `entFrage`: Nach {zug} bist du wieder am Zug.
- `merkSchach`: Steht dein König im Schach, prüfe jede Antwort, nicht nur die erste.
- `merkRetten`: Ist eine Figur angegriffen und du hast nichts Stärkeres, bring sie in Sicherheit.
- `merkGegen`: Wird eine Figur angegriffen, prüfe zuerst den Gegenangriff.
- `merkGegenTausch`: Wird eine Figur angegriffen, prüfe zuerst den Gegenangriff. Rechne bis zum Ende des Schlagabtauschs.
- `merkDrohung`: Frag dich vor jedem Zug, was der Gegner spielt, wenn du nichts tust.
- `merkMatt`: Prüfe zuerst alle Schachs: Manchmal steht am Ende ein Matt.
- `merkUmwandlung`: Ein Bauer kurz vor der Umwandlung ist oft mehr wert als eine Figur.
- `merkFesselung`: Stehen zwei Figuren des Gegners auf einer Linie, prüfe die Fesselung.
- `merkAbzug`: Zieht eine Figur von einer Linie weg, kann die Figur dahinter angreifen.
- `merkGabel`: Greift ein Zug zwei Ziele zugleich an, rettet der Gegner nur eines.
- `merkHaengt`: Schau vor jedem Zug, welche Figur des Gegners ungedeckt ist.
- `merkTausch`: Rechne einen Schlagabtausch bis zum Ende.
- `merkKann`: Prüfe vor jedem Zug alle Schachs, Schlagzüge und Drohungen.

## Aufruf für den Einbau (BE.9)

```js
import {Chess} from './chess.js';
import {analyse} from './engine.js';
import {widerlegung} from './widerlegung.js';

// Verteidiger: eine Zeile je legalem Zug; Angreifer: vier Zeilen reichen für „ebenso gut“
const rechne = (fen, {alle}) => analyse(fen, {ms: 1000, multi: alle ? new Chess(fen).moves().length : 4});
const W = await widerlegung(fen, falsch, rechne);
```

- **Tiefe:** `analyse` in `engine.js` liest aus der Stockfish-Ausgabe nur `multipv`, `score` und `pv`, keine Tiefe. In
  der App ist `W.tiefe` deshalb `null`; die Regel aus PLAN.md (eine Sekunde oder Tiefe 14) erfüllt `ms: 1000`. Wer die
  Tiefe sehen will, ergänzt in `analyse` ein `depth` je Zeile; `widerlegung.js` nimmt es ohne Änderung auf.
- **Rechenzeit:** höchstens `FOLGE_MAX` + 1 = 8 Aufrufe, also gut acht Sekunden mit `ms: 1000`. Die Rechnungen laufen
  über die Warteschlange von `analyse` nacheinander. Die erste Stellung (Angreifer, `alle = false`) kann schon die
  Rechnung sein, die die App für den Zug ohnehin macht.
- **Zeit um:** `analyse` wirft nach `ms` + 20 s („Stockfish antwortet nicht“); dann ist `W.fertig === false`,
  `W.ende === 'offen'`, und `W.ergebnis.satz` endet mit `FEST.offen`. Eine eigene Frist für die ganze Folge geht mit
  einer Hülle um `rechne`, die nach Ablauf wirft. Die App zeigt die bisherigen Schritte.
- **Anzeige:** je Schritt das Brett `s.fen` mit Pfeil `s.uci`, darunter `de(s.satz)`, „Weiter“ zeigt `s.nach`. Am Ende
  `W.ergebnis.satz` und `W.fehler`. Der Pflichtfall nennt die Umwandlung (`ergebnis.art === 'umwandlung'`), nicht
  „2 Bauern“ (Abnahme BE.9).
- **Prüfung:** `pruefeFolge(W, wert)` prüft eine fertige Folge gegen Brett und gespeicherte Werte; für Tests des Einbaus
  mit nachgestellter Rechenfunktion wie in `tests/widerlegung.test.mjs`.

## Aufruf für den Einbau (BE.10, seit WL.6 für BE.12)

```js
const rechne = (fen, {alle}) => analyse(fen, {ms: 1000, multi: alle ? new Chess(fen).moves().length : 4});
const K = await begruendungKurz(fen, gespielt, rechne, {frueher: karte?.falsch ?? null, mensch: menschVon(await human(), fen)});
// sofort: de(K.text); bei K.stufe >= 2 „Mehr“ anbieten
const B = await begruendungMehr(K, rechne);   // erst nach „Mehr“, mit sichtbarem „Ich rechne …“
```

- **Anzeige:** zuerst `de(K.text)` (Lage, Zug, gleich gut), sobald `begruendungKurz` zurück ist. Nach „Mehr“
  `begruendungMehr`: bei `B.teile.includes('folge')` die Schritte von `B.folge` wie oben, dann `B.folge.ergebnis.satz`;
  je verlockendem Zug `de(v.satz)`, die Schritte von `v.widerlegung`, ihr Ergebnissatz und `v.fehler`. Der alte Satz aus
  `gain` für einen anderen Zug entfällt (Abnahme BE.10).
- **Rechenzeit:** `begruendungKurz` höchstens zwei Aufrufe (im Schach einer); `begruendungMehr` bei Stufe 2 bis zu fünf,
  bei Stufe 3 dazu bis zu acht je verlockendem Zug (höchstens rund 30 s mit `ms: 1000`). Die Lage `chance` kommt aus der
  Zeile des besten Zugs, die der erste Aufruf schon liefert; der Absatz steht darum vor jeder Folge fest.
- **Prüfung:** `pruefeBegruendung(B, wert)` wie `pruefeFolge`, auf der vollständigen Begründung.

## Aufruf für den Einbau (BE.11, seit WL.6 für BE.12)

```js
const K = await urteilKurz(fen, gespielt, rechne, {partie: karte?.partie ?? null});
// sofort: de(K.text)
const R = await urteilMehr(K, rechne);        // erst nach „Mehr“ bzw. für die Fehlerkarte
```

- **Anzeige:** zuerst `de(K.text)` (Urteil, Absicht, Faustregel, „Besser ist …“). Nach „Mehr“ `urteilMehr`: bei `geht`
  beide Wege nacheinander („Dein Weg“, „Der beste Weg“), je Schritte und `ergebnis.satz` wie bei BE.9, danach
  `de(R.unterschied.satz)`. Bei `fehler` die Schritte von `R.widerlegung` und `R.widerlegung.fehler`. Auf der
  Fehlerkarte am Ende `R.partie.satz`, die Schritte von `R.partie` und `R.partie.fehler` (Abnahme BE.11: „erklärt am Ende
  Td5“). Bei `genau` folgt die Begründung aus BE.10, `urteil` zeigt dann nur `K.urteil.satz` (kein `urteilMehr` nötig,
  außer für den Partiezug). „Das reicht nicht“ gibt es nicht mehr.
- **Rechenzeit:** `urteilKurz` höchstens zwei Aufrufe (im Schach einer); `urteilMehr` bei `geht` bis zu zehn (zwei Wege),
  bei `fehler` bis zu acht, der Partiezug bis zu acht. Das Urteil steht nach `urteilKurz` fest: „ohne Materialverlust“
  liest es aus der Zeile des gespielten Zugs.
- **Prüfung:** `pruefeUrteil(R, wert)` wie `pruefeFolge`, auf dem vollständigen Urteil; der eigene Weg wird gegen die
  Zeile des gespielten Zugs geprüft.

## Aufruf für den Einbau (BE.19)

```js
// hinter „Mehr“ einer Karte: K = begruendungKurz(…) oder urteilKurz(…) hat die Werte vor dem Zug schon (K.w)
const R = rangliste(K.w, K.uci), G = gesamtlage(K.w);          // sofort, ohne Rechnung: de(G.satz), de(R.satz), de(R.ich.satz)
const U = await ueberblick(fen, rechne, {w: K.w, gespielt: K.uci}); // Folge des besten Zugs mit Pointen, „Ich rechne …“
const P = await pointen(F, rechne);   // Pointen in einer schon gezeigten Folge F (R.widerlegung, B.folge, R.wege.best)
```

- **Anzeige:** Rangliste und Gesamtlage hinter „Mehr“. In einer Folge hält die Anzeige beim Schritt `F.schritte[p.i]` an
  und zeigt `de(p.satz)`, auf Wunsch die Schritte von `p.widerlegung`, ihr Ergebnissatz und `p.fehler`; dann geht die
  Folge weiter. „Eigene Idee prüfen“: Zug des Lernenden auf dem Brett, dann `urteil`/`begruendung` für diesen Zug wie bei
  BE.10/BE.11 und `rangliste(K.w, uci).ich.satz` für seinen Platz.
- **Rechenzeit:** `rangliste` und `gesamtlage` keine. `pointen` ein Aufruf mit allen Zügen je Schritt des Lernenden
  (höchstens drei bei `FOLGE_MAX`) und bis zu acht je Pointe. `ueberblick` dazu bis zu fünf für die Folge.
- **Prüfung:** `pruefeUeberblick(U, wert)` wie `pruefeFolge`; sie findet auch fehlende oder überzählige Pointen.

## Aufruf für den Einbau (BE.20)

```js
const I = await denkimpuls(fen, rechne);       // erste Stufe des Tipps: de(I.satz); in der Blickschule Stufe 1 von selbst
// nach der Lösung: Folge des besten Zugs aus ueberblick (BE.19) oder B.folge / R.widerlegung
const E = await entscheidungen(U.folge, rechne);   // höchstens zwei Stellen, „Ich rechne …“
for (const e of E.e) {                         // das Brett spielt e.vorher, zeigt de(e.frage) und wartet auf den Zug
  const A = entscheide(e, zugDesLernenden);    // sofort: de(A.satz); A.t == 'verlockend': Schritte von A.widerlegung
}                                              // A.t == 'fehler' oder 'geht': widerlegung(e.fen, A.zug, rechne) auf Abruf
const M = wiedererkennung(I, {pointe: E.e.length > 0});   // am Ende: de(M.satz), Knopf nach M.verweis
```

- **Anzeige:** Der Denkimpuls ist nur auf Wunsch die erste Stufe des Tipps, damit das Abrufen ohne Hilfe bleibt; in der
  Blickschule kommt er von selbst. Jede Folgeentscheidung ist eine eigene Antwort im Protokoll (richtig bei `richtig` und
  `gleich`). Der Merksatz steht einmal am Ende der Aufgabe; mit einer Faustregel aus `faustregeln.js` (`anwendung(…).regel`)
  übergibt der Aufrufer `{faustregel: REGEL[id]}`.
- **Rechenzeit:** `denkimpuls` zwei Aufrufe (dieselben wie `begruendungKurz` vor dem besten Zug; `I.w` kann `ueberblick`
  als `w` bekommen). `entscheidungen` wie `pointen`. `entscheide` und `wiedererkennung` keine.
- **Neue Sätze:** `impuls…`, `entFrage` und `merk…` brauchen Einträge in `saetze.js` und Vertonung.

## Aufruf für den Einbau (BE.33)

```js
verliert(cp, after, pv)     // Karte „sicher oder Fehler“: als Fehler nur, wenn der Zug wirklich etwas verliert -> true | false
stillSatz(fen, san, weiter) // Zug ohne Baustein: was er rettet, verhindert, deckt, vorbereitet oder beabsichtigt -> Satz | null
zeigSatz(schritt)           // Satz eines Schritts zum Zeigen: satz(schritt), statt „ist ein stiller Zug“ stillSatz oder nur der Zug
```

- **`verliert`:** `cp` ist der Wert nach dem Zug aus Sicht des Ziehenden, `after` die Stellung danach, `pv` die beste Zeile des
  Gegners ab dort (wenn bekannt). Ja, wenn `cp` höchstens `-VERLOCKEND_CP` ist oder der Gegner entlang der Zeile Material gewinnt
  oder matt setzt (`vorschau`). Das ist das Gegenstück zur verpassten Chance (`verpasst` in `app.js`, BE.14). Der Abstand zum
  besten Zug allein reicht nicht.
- **`stillSatz`:** In dieser Reihenfolge, das erste, das auf dem Brett stimmt: `rettet` oder `verhindert` gegen einen Drohzug nach
  einem Nullzug (Schlag auf eine hängende Einheit oder Matt, das wertvollste Ziel zuerst), `deckt` (eine eigene Figur, die danach
  angegriffen ist, hatte vorher weniger Verteidiger als Angreifer, jetzt nicht mehr, und der gezogene Stein deckt sie), `vor` mit
  dem nächsten eigenen Zug, die Absicht (`absichtSatz`). Sonst `null`: kein Satz. `FEST.still` und `satz` bleiben unverändert
  (gespeicherte Folgen und `pruefeFolge` hängen daran); die Anzeige nimmt `zeigSatz`. Gemeinsam für BE.33 und VT.8.
- **Rechenzeit:** keine.

## Datenlage aus WL.2 (`widerlegung-wert.json`)

40 falsche erste Züge aus Lichess-Aufgaben (CC0), natives Stockfish, Tiefe 18, MultiPV über alle Züge beim Verteidiger,
sonst 8 (Werkzeug `tools/widerlegung.mjs`, Auswahl dort und in den Daten festgehalten). Zahlen aus den gespeicherten
Werten neu aufgebaut; der Doku-Test vergleicht sie.

### Ende der Folge

| Ende | Fälle |
|---|---|
| `max` | 27 |
| `gewinn` | 13 |

### Erzwungen-Angaben (alle Züge des Verteidigers)

| Art | Züge |
|---|---|
| `beste` | 65 |
| `verlust` | 25 |
| `verlustMatt` | 4 |
| `einziger` | 2 |

`drohung` kommt in den 40 Stellungen nicht vor; die Regel ist nur durch die Handfälle aus WL.1 belegt.

### Ergebnis

| Art | Fälle |
|---|---|
| `nichts` | 23 |
| `bauern` | 6 |
| `figur` | 5 |
| `dame` | 4 |
| `turm` | 2 |

### Begründung der Lösung (WL.4)

Dieselben 40 Stellungen, die Lösung der Aufgabe als richtiger Zug, der falsche Zug aus WL.2 als früher gespielt
(`tools/widerlegung.mjs --begruendung`, eigene Werte in `bwerte`, Tiefe 18, vor dem Zug alle Züge; schon gerechnete
Stellungen werden wiederverwendet). Alle 40 Lösungen sind einzige Züge (Aufgaben), deshalb hat jede eine Folge und keine
einen gleich guten Zug; gleich gute Züge belegt nur der Pflichtfall aus 15.1. Mit dem falschen Zug als früher gespieltem
haben alle 40 Stufe 3, denn er verliert nach der Auswahlregel mindestens 150 cp und steht immer da. Ohne früheren Zug
(Taktik, Zugkarte) gilt die engere Regel aus wl-q2 allein: siehe „Stufe ohne früheren Zug“. Keine der 40 Stellungen steht
in `human.json` (die Statistik reicht bis Halbzug 16), die Auswahl der verlockenden Züge rechnet dort also ohne `mensch`.

#### Lage vor der Lösung

| Lage | Fälle |
|---|---|
| `chance` | 13 |
| `angriff` | 12 |
| `drohung` | 5 |
| `schach` | 4 |
| `matt` | 2 |
| `ruhig` | 4 |

#### Verlockende Züge je Stellung

Mit dem falschen Zug als früher gespieltem.

| Anzahl | Fälle |
|---|---|
| `3` | 14 |
| `2` | 9 |
| `1` | 17 |

#### Stufe ohne früheren Zug

| Stufe | Fälle |
|---|---|
| `3` | 26 |
| `2` | 14 |

## Befunde vor dem Einbau

- **Lage aus der Zeile statt aus der Folge (WL.6):** Damit der erste Absatz nach zwei Aufrufen feststeht, liest die Lage
  `chance` und das Urteil „ohne Materialverlust“ die Zeile, die `rechne` schon geliefert hat (`vorschau`). In der App ist
  die Zeile von Stockfish lang genug. Die gespeicherten Werte (`widerlegung-wert.json`, `tests/widerlegung-faelle.mjs`)
  halten aber nur vier Züge je Zeile; liegt der Gewinn erst im fünften Halbzug, steht dort `ruhig` statt `chance`
  (zXsxW, uiyAL, oE9a5: vorher 16 `chance` und ein `ruhig`). Die Folge hinter „Mehr“ zeigt den Gewinn wie vorher. Im
  Fall `einzig` (uiyAL) in `tests/widerlegung-faelle.mjs` ist die beste Zeile darum um den fünften Halbzug verlängert
  (Qxh8, der beste Zug der gespeicherten Stellung nach Kf7), so wie die App sie bekommt; ein Test kürzt sie wieder und
  zeigt `ruhig`.
- **Oft kein Material in sieben Halbzügen:**
  23 von 40 Folgen enden mit „Auf dem Brett ist noch kein Material gewonnen.“ (alle mit `ende: 'max'`; `gewinn` setzt einen Materialgewinn voraus). Ein Fehler von mindestens 150 cp zeigt sich oft erst später als Material. Für einen
  Zug, der nicht falsch, aber schwächer ist, sagt jetzt `urteil` (WL.5) mit Absicht und zwei Wegen, warum.
- **Dauerschach wird nicht erkannt** (Aufgabe vaIVJ, Kf2: Nh1+ Ke2 Ng3+ Kf2 …): Die Folge wiederholt sich bis `max`.
- **Schnitt mitten im Abtausch:** Aufgabe 5mwxu endet mit Qxf3 (schlägt die Dame), der Rückschlag fiele hinter
  `FOLGE_MAX`; „Schwarz gewinnt die Dame“ ist dann zu viel. Bei `ende: 'max'` sollte das Ergebnis den nächsten
  Rückschlag abwarten.
- **Lage in Aufgaben (WL.4):** Passen kostet in Aufgaben fast immer viel, weil die eigene Chance verfällt. Der beste
  Zug des Gegners nach dem Nullzug war in der ersten Rechnung oft still („Es drohte Kh1.“) oder schlug eine gedeckte
  gleichwertige Figur. Deshalb gilt als Drohung nur Matt, Schach, Umwandlung oder das Schlagen einer hängenden Figur,
  und beim einzigen Zug zählt der Freizug gegen den zweitbesten Zug. `verhindert` gilt nicht bei Schach.
- **Stufe nach der engeren Regel (wl-q2):** Vorher hatten der Pflichtfall und alle 40 Aufgaben Stufe 3, weil fast
  immer ein Schlagzug oder Schach mindestens 150 cp verlor. Ohne früheren Zug haben jetzt 14 der 40 Aufgaben Stufe 2
  (nur die Folge des einzigen Zugs) und 26 Stufe 3. Der Pflichtfall aus 15.1 bleibt Stufe 3 (Bd3+ und Rc5+ greifen mit
  Schach eine zweite Figur an); verlangte (b) zusätzlich, dass die angegriffene Figur hängt, hätte er Stufe 1 und die
  Aufgaben 15 und 25. Der Text (Lage, Zug, gleich gut) ist in beiden Fällen derselbe. In Aufgaben liegt
  oft wirklich eine Falle: Meist hängt ein Bauer oder eine Figur, deren Schlagen die Lösung verpasst (z. B. w3UTG: Rxb7
  und Nxg4 nehmen je einen ungedeckten Bauern, statt Nf5+ den Turm e2 zu gewinnen).
- **Abzählen in (a) zählt Köpfe, nicht Werte:** Ohne Schach lässt (a) in den 40 Aufgaben zehn Schlagzüge in eine
  gedeckte, weniger wertvolle Figur zu, weil mehr Angreifer als Verteidiger da sind (z. B. 4HarR Bxd5 mit zwei
  Angreifern gegen einen Verteidiger). Mit Werten gerechnet (Abtauschfolge) verlören sie; so locken sie aber auf den
  ersten Blick.
- **Lange „Ebenso gut“-Listen:** bis sieben Züge (Aufgabe RCtpR), wenn der Gewinn klein ist; eine Obergrenze fehlt.
