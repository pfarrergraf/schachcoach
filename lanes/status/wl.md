# Spur WL – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `wl`

## Fortschritt

WL.1 bis WL.9 fertig (9 von 9). WL.9 in ec77bad (nach Rebase auf main 6a232e5, vorher 28cb8a0): `folge()` rechnet nach dem ersten Gewinn weiter, solange der Angreifer
mit Schach oder Schlagzug weiterzieht, und nennt den ganzen Gewinn (Pflichtfall …Td8: Dg4+ f5 Dxf5+ Kb8 Txd8+, Turm).
`faustregeln-wert.json` neu eingefroren: pflicht, ft1–ft3 und die elf Vorrang-Fälle (bt3, sr1, sr2, tl3, tl4, br1, br2,
ro3, ro4, sc1, sc2), denen die Werte der Verlängerung fehlten; 0 Abweichungen, ro3 endet jetzt mit fxg7.
Beim Rebase kollidierte `faustregeln-wert.json` mit gl (42e3cb9): Fassung von main genommen und die WL.9-Werte neu
erzeugt (`--anwendung --nur pflicht,ft1,ft2,ft3`, 4 Fälle, 0 Abweichungen, +87 Zeilen).
Gate nach Rebase: `node --test tests/*.test.mjs` 628 von 628, `node tools/check.mjs` in Ordnung (3 Hinweise).
Der Integrator hat `tests/faustregeln.test.mjs:164` auf `>=` umgestellt (6a232e5). `ready` = 272902c.
Eigene eingefrorene Werte: Fehlt in der Verlängerung ein Wert, gilt der alte Gewinn, darum bleiben sie grün. In
`widerlegung-wert.json` könnten zwei der 40 Fälle mit echter Engine länger werden (zXsxW: nach Nxe3 Kd2 Txc7; QRyyo: nach
Kh8 Le6 fxe4), weil dort der nächste Angreiferzug der Zeile schlägt; die Werte dahinter sind nicht eingefroren. Neu
erzeugen bräuchte die ganze WL.2-Rechnung (puzzle.csv); nicht gemacht. `tests/widerlegung-faelle.mjs`: kein Fall betroffen.

## WL.1: `widerlegung.js`

- Reines Modul ohne DOM und ohne eigene Rechnung. Die Rechenfunktion `rechne(fen)` liefert `[{cp, pv:[zug…], depth?}]`
  (auch als Promise), also genau das Format von `analyse` in `engine.js` und `tools/engine.mjs`: cp aus Sicht der
  Seite am Zug, Matt = ±(10000-10n), Züge als UCI oder SAN. Jeder Zug jeder Zeile wird mit chess.js geprüft; ein
  falscher Stub fällt mit einer Fehlermeldung auf.
- `folge(start, rechne)` ab der Stellung nach dem falschen Zug, `widerlegung(fen, falsch, rechne)` ab der Stellung davor
  (dazu `falsch` und „Deshalb war … ein Fehler.“). Ein Aufruf von `rechne` je Stellung der Folge.
- Ende nach einem Zug des Angreifers, der matt setzt oder Material gegenüber dem Start gewinnt, das der beste Zug des
  Verteidigers nicht zurückschlägt (wie `gain` in `explain.js`). Im Pflichtfall endet die Folge darum nicht bei Txg6.
- **Lesart 1, Länge:** PLAN.md sagt „bis zu sechs Halbzüge“, der Pflichtfall Tg4 Kf7 h7 Sg6+ Txg6 Kxg6 h8D hat sieben.
  `K.FOLGE_MAX = 7`: der erste Zug der Widerlegung und bis zu sechs weitere. Der Pflichtfall gilt.
- Bausteine mit Prüfung gegen das Brett: `matt`, `schach`, `schlaegt`, `umwandlung`, `drohtMatt`, `drohtUmwandlung`
  (Nullzug; nur neu: derselbe Zug war vorher nicht schon Matt bzw. möglich), `fesselt` (an König oder wertvollere Figur), `sperrt` (stiller Turm- oder Damenzug, König auf der
  Nachbarlinie, jedes Feld der Linie neben ihm angegriffen), `greift` (Regel aus `begleiter.js`; Bauern nur, wenn sonst
  nichts zu sagen ist), `vor` (nur Rückfall beim Angreifer). Höchstens drei je Satz.
- **Lesart 2, Erzwungen:** in dieser Reihenfolge `einziger` (einziger legaler Zug), `verlust` (jeder andere Zug mindestens
  150 cp schlechter; nicht, wenn der Zug selbst ins Matt führt), `verlustMatt` (jeder andere Zug führt zum Matt),
  `drohung` (nach jeder Antwort spielt der Angreifer denselben Zug; geprüft an der Hauptzeile jeder Antwort aus
  derselben MultiPV-Rechnung, also ohne einen Aufruf je Antwort, beim gespielten Zug am nächsten Zug der Folge),
  sonst `beste`. Der Zug der Drohung muss schlagen, Schach geben oder umwandeln. Verlust und Drohung brauchen eine Zeile für jeden legalen Zug; fehlt einer, gilt „beste Verteidigung“.
- Gleich gute Züge des Angreifers: höchstens 30 cp hinter dem besten (bei Matt nur gleich schnelles Matt) stehen als
  „Ebenso gut: Rg5, Rg1, Rg3.“ hinter dem Satz.
- Ergebnis nur aus dem Material: `matt`, `umwandlung` (mit Bilanz in Bauern), `dame`, `turm`, `qualitaet`, `figur`,
  `bauern`, `nichts`; getauschte Steine gleicher Art fallen heraus („Weiß gewinnt die Dame für einen Turm.“).
- `rechne(fen, {alle})`: `alle=true` nur in Stellungen des Verteidigers (dort braucht jede Erzwungen-Regel jeden Zug),
  sonst genügen die besten Züge für „ebenso gut“. Spart im Browser die meiste Rechenzeit.
- `pruefeFolge(W, wert)` prüft eine fertige Folge gegen Brett und gespeicherte Werte (Grundlage für WL.2).
- Tests (`tests/widerlegung.test.mjs`, 14): Pflichtfall in der Zugfolge aus PLAN.md mit nachgestellter Tabelle und
  zusätzlich mit echten Werten, Gabel (mit unparierbarer Drohung), Fesselung (beste Verteidigung), Matt in zwei (mit
  einzigem legalem Zug), Regeln einzeln, Ergebnisarten, Abbruch, Prüfung findet Fälschungen, Sprache.
  Echte Werte: natives Stockfish, Tiefe 18, MultiPV über alle Züge, eingefroren in `tests/widerlegung-faelle.mjs`.
- Befund: Mit echten Werten spielt Stockfish im Pflichtfall Tg4 Ke7 h7 Sfe6 h8D (Kf7 liegt 1 cp dahinter); auch diese
  Folge endet mit der Umwandlung, und Tg5, Tg1, Tg3 stehen als gleich gut daneben.

## WL.2: 40 echte Stellungen (`tools/widerlegung.mjs`, `widerlegung-wert.json`)

- Auswahl vor jeder Rechnung festgelegt (`AUSWAHL` im Werkzeug, in den Daten mitgespeichert und im Test verglichen):
  `puzzle.csv` zeilenweise (6 217 718 Aufgaben), Rating 1000–2000, Beliebtheit ≥ 80, ≥ 500 Lösungen, Abweichung ≤ 90;
  acht Themen zu je fünf (fork, pin, skewer, discoveredAttack, hangingPiece, mateIn2, backRankMate, promotion), eine
  Aufgabe zählt nur für ihr erstes Thema; Startwert FNV-1a(`wl-2026-12-28` + PuzzleId), kleinste Werte zuerst.
- Falscher Zug: nicht die Lösung, ≥ 150 cp schlechter als der beste, kein Matt; der zweitbeste Zug, sonst der beste
  passende Schlagzug. Alle 40 ersten Kandidaten hatten einen; keiner fiel weg. Nicht nach dem Ausgang gefiltert.
- Natives Stockfish, 16 Prozesse zu einem Faden, Tiefe 18, MultiPV über alle Züge beim Verteidiger, sonst 8;
  Hauptzeilen auf 4 Züge gekürzt, bevor das Modul sie sieht (Erzeugung und Test sehen dieselben Werte). Lauf ≈ 4 Minuten.
- Verteilung: `ende` max 27, gewinn 13 (kein matt, kein offen). Erzwungen-Angaben: beste 65, verlust 25,
  verlustMatt 4, einziger 2, **drohung 0** (die Regel ist nur durch die Handfälle aus WL.1 belegt).
- `tests/widerlegung-daten.test.mjs` (7 Tests, rechnet nichts): Auswahlregel gegen `wahl`, Tiefe ≥ 18 und Legalität
  jeder Zeile, Folge neu aufgebaut gleich der Erzeugung und `pruefeFolge` leer, dazu eigene Prädikate nur mit chess.js:
  einziger, Verlust (kleinster Abstand selbst gerechnet), Verlust-Matt, Drohung (UCI-Vergleich wie im Modul), Material
  selbst gezählt, jede Figur „den/die/dem/der … auf Feld“ steht vor oder nach dem Zug dort.

### Befunde aus den echten Stellungen (für WL.4/WL.5 bzw. vor BE.9)

- 23 von 40 Folgen enden mit „Auf dem Brett ist noch kein Material gewonnen.“ (neu gezählt in WL.3 über `ergebnis.art`) (alle mit `ende: 'max'`): Ein Fehler von ≥ 150 cp
  zeigt sich oft nicht in sieben Halbzügen als Material. Es fehlt ein Schlusssatz aus der Bewertung (z. B. Urteil aus WL.5).
- Dauerschach wird nicht erkannt (vaIVJ, Kf2: Nh1+ Ke2 Ng3+ Kf2 …): Die Folge wiederholt sich bis `max`.
- Schnitt mitten im Abtausch: 5mwxu endet mit Qxf3 (schlägt die Dame), der Rückschlag fällt hinter `FOLGE_MAX`;
  „Schwarz gewinnt die Dame“ ist dann zu viel. Bei `ende:'max'` sollte das Ergebnis den nächsten Rückschlag abwarten.
- „Ebenso gut“ wird lang (bis sieben Züge, RCtpR), wenn der Gewinn klein ist; eine Obergrenze fehlt.

## WL.3: `docs/widerlegung.md`

- Aufruf und Ergebnisformat, Rechenfunktion `rechne(fen,{alle})`, Bausteine (alle `ARTEN` mit Regel und Satz),
  Erzwungen-Regeln in der Reihenfolge des Codes (einziger, **verlustMatt vor verlust**, drohung, beste; der Kommentar in
  `widerlegung.js` nennt verlust zuerst, geprüft wird verlustMatt zuerst), Ergebnis, Konstanten `K` mit Wert und
  Begründung, `FEST` wörtlich, Aufruf für BE.9, Datenlage WL.2, Befunde.
- Aufruf für BE.9 jetzt mit `multi: alle ? new Chess(fen).moves().length : 4` statt `99` (sonst fehlen bei mehr als
  99 legalen Zügen Zeilen und alles wird „beste Verteidigung“).
- `tests/widerlegung-doku.test.mjs` (6 Tests): K-Tabelle = `K` (Name, Wert, Begründung), FEST-Liste = `FEST` wörtlich
  und in Reihenfolge, Bausteine-Tabelle = `ARTEN`, Erzwungen-Reihenfolge (mit Fall verlustMatt vor verlust), Beispiel im
  Dokument = echte Ausgabe des Pflichtfalls, Datenlage-Tabellen = aus `widerlegung-wert.json` neu gezählt.
  Gegenprobe: geänderter Wert, geänderter Satz und geänderte Zahl fallen je auf.

## WL.4: Begründung des richtigen Zugs (`begruendung`)

- `begruendung(fen, gespielt, rechne, {frueher})` im selben Modul, mit denselben Bausteinen, derselben `folge` und für
  verlockende Züge derselben `widerlegung`. Teile: Lage, Zug (immer der gespielte), gleich gut (≤ 50 cp, höchstens vier
  mit Namen), Folge (nur beim einzigen Zug, der gespielte Zug und bis zu vier weitere), verlockend aber schlechter
  (Schlagzüge und Schachs ≥ 150 cp schlechter, dann der früher gespielte Zug, höchstens drei, je mit Widerlegung),
  `stufe` 1/2/3 und `teile` für die Oberfläche, `text` = Lage + Zug + gleich gut. `pruefeBegruendung(B, wert)`.
- Neue Bausteine nur mit Drohung aus der Lage: `rettet` („bringt den Turm von f1 in Sicherheit“) und `verhindert`
  (nicht bei Schach). Die Folgen aus WL.1–WL.3 sind unverändert (Beispiel und Datenlage gleich).
- Pflichtfall 15.1 mit echten Werten (Tiefe 18): „Dein Turm auf f1 war angegriffen. Rf5+ gibt Schach und bringt den
  Turm von f1 in Sicherheit. Rf2, Rf4 und Rf7 sind gleich gut.“ (`de()`: Tf5+, Tf2 …); kein Bauerngewinn. Rf7 liegt
  genau 50 cp hinter Rf2. Stufe 3: Rxc6, a4+, Bd3+ verlieren ≥ 1,5 Bauern.
- **Lesart 3, Lage:** Freizug (Nullzug) kostet ≥ 150 cp, und der beste Zug des Gegners setzt matt, schlägt eine
  hängende Figur (mehr wert als die schlagende oder mehr Angreifer als Verteidiger), wandelt um oder gibt Schach. Beim
  einzigen Zug gegen den zweitbesten gemessen (wie die Klasse `chance` in `blickschule.js`). Grund: In den 40 Aufgaben
  stand sonst „Es drohte Kh1.“ – Passen kostet dort schon, weil die eigene Chance verfällt.
- **Lesart 4, früherer Zug:** PLAN nennt die Reihenfolge (erst Schlagzüge und Schachs, dann der früher gespielte Zug),
  nicht, was bei mehr als drei wegfällt. Der früher gespielte Zug behält immer einen Platz (er ist der Grund der
  Fehlerkarte). Frage wl-q1, beantwortet 28.12.: so lassen; unter den Schlagzügen und Schachs bei Gleichstand der
  Zug, den Spieler von 1200 bis 1499 laut `human.json` häufiger spielen. Umgesetzt (c9c78d3): Option `mensch` in
  `begruendung` (Zugliste der Stellung, `menschVon(human, fen)`), Reihenfolge Wert der geschlagenen Figur → Schachs →
  Häufigkeit → Wert; `pruefeBegruendung` rechnet mit `B.mensch` nach. Test +1. Keine der 40 Aufgabenstellungen steht in
  `human.json`, die Daten bleiben unverändert.
- Tests: `tests/widerlegung.test.mjs` +7 (Pflichtfall, jeder gleich gute Zug als gespielter, früherer Zug, einziger
  Zug mit Folge [Lichess uiyAL], zwei verlockende Schlagzüge [d72l2], Regeln einzeln, Prüfung findet Fälschungen und
  Abbruch). Daten: die 40 Stellungen aus WL.2 mit der Lösung als richtigem Zug und dem falschen als früher gespieltem
  (`tools/widerlegung.mjs --begruendung`, eigenes Feld `bwerte`, alte Felder unverändert geprüft); Datentest +2 mit
  eigenen Prädikaten; Doku-Test +2 (Beispiel, Datenlage). Alle 40: Stufe 3, einziger Zug; Lage chance 16, angriff 12,
  drohung 5, schach 4, matt 2, ruhig 1.
- `verhindert` vergleicht Von- und Zielfeld des Drohzugs (nicht die SAN): Fällt nur das Schachzeichen weg, ist nichts
  verhindert; aus Matt wird Nicht-Matt zählt. Nicht bei Schach.
- Befund vor wl-q2: Pflichtfall und alle 40 Aufgaben hatten Stufe 3. Frage wl-q2, beantwortet 28.12.: enger fassen.

### Antwort wl-q2: verlockend heißt auf den ersten Blick gewinnend

- `naheliegend(fen, uci)`: (a) Schlagzug in eine hängende Figur (`haengt`, wie bei der Lage: mehr wert als die
  schlagende oder mehr Angreifer als Verteidiger), (b) Schach mit Schlag oder mit Angriff der ziehenden Figur auf eine
  zweite Figur (kein Bauer, kein König; wörtlich wie in der Antwort), (c) `flach`: zwei Halbzüge Material, Gewinn > 0
  und höchstens zwei Züge gewinnen mehr (`K.FLACH_PLATZ` = 3; ohne „Gewinn > 0“ wären in ruhigen Stellungen alle
  stillen Züge gleichauf unter den besten drei). Der früher gespielte Zug steht weiter immer da (ohne ersten Blick,
  wenn er ≥ 150 cp verliert). Reihenfolge wie wl-q1.
- Erste Fassung (c1760b8) verlangte in (b) zusätzlich, dass die angegriffene Figur hängt; das steht nicht in der Antwort,
  darum in der nächsten Fassung wörtlich. Unterschied nur beim Pflichtfall und einer Aufgabe (siehe unten).
- Verteilung auf die Stufen (wörtliche Regel): **Pflichtfall 15.1** Stufe 3 mit Bd3+ (greift Läufer e2 an, 1,9 Bauern)
  und Rc5+ (greift Springer c6 an); Rxc6 (Turm in gedeckten Springer) und a4+ (beliebiges Schach) fallen weg; mit
  früherem Zug Rf6 dazu Rf6. Text unverändert (Lage, Zug, gleich gut). **uiyAL** (einziger Zug) Stufe 2; **d72l2**
  Stufe 3 (nur noch Qxg2+, Qxc3 bxc3 fällt weg); **w3UTG** (neuer Fall, zwei verlockende Schlagzüge Rxb7, Nxg4) Stufe 3.
  **40 Aufgaben** mit dem falschen Zug als früher gespieltem: 40 × Stufe 3 (er steht immer da); ohne früheren Zug:
  Stufe 1: 0, Stufe 2: 14, Stufe 3: 26 (Aufgaben haben immer einen einzigen Zug). Mit „hängt“ in (b) wären es
  Pflichtfall Stufe 1 und 15/25.
- Befund (a): Abzählen nach Köpfen lässt ohne Schach zehn Schlagzüge in gedeckte, billigere Figuren zu (z. B. 4HarR
  Bxd5, zwei Angreifer gegen einen Verteidiger); nach Werten verlören sie. Steht in docs/widerlegung.md unter Befunde.
- Daten: `tools/widerlegung.mjs --begruendung` nutzt vorhandene `bwerte` weiter und rechnet nur Fehlendes (gegenüber
  dem Stand vor wl-q2 34 neue Stellungen, 158 nicht mehr gebrauchte entfallen, keine geänderte); übrige Felder unverändert.
  Pflichtfall-Fixture um die zwei Stellungen der Widerlegung von Rc5+ ergänzt (Stockfish, Tiefe 18).
- Tests: Fixture `RICHTIG.verlockend` heißt jetzt `d72l2`, neu `RICHTIG.zwei` (w3UTG); Regeltests mit gebauter
  Stellung (zwei hängende Springer, Gabelschach Qh3+, beliebiges Schach Qd4+, Umwandlung für (c)); Datentest mit eigenem
  Prädikat `blick` in beide Richtungen (nichts zu viel, nichts fehlt; Gegenprobe: jedes Schach zählen fällt auf);
  Doku-Test zählt die Stufen mit und ohne früheren Zug nach.
- Neue feste Sätze (`rettet` … `waere`) sind nicht in `saetze.js` und nicht vertont (BE.10 und Stimme).

## WL.5: Urteil in drei Stufen (`urteil`)

- `urteil(fen, gespielt, rechne, {partie})` im selben Modul: Urteil aus der Gewinnaussicht (Formel wie
  `tests/folgen.test.mjs`), Absicht aus festen Mustern (pariert, Tausch, Bauer, Rochade, Luft, entwickelt) mit
  Faustregel „mit Mehrmaterial tauschen“, bei „geht“ zwei Wege mit `folge` und der Unterschied aus Merkmalen am Ende
  (Material, schwache = vereinzelte Bauern bei Damen auf dem Brett, Turmendspiel mit einem Mehrbauern, angreifender
  gegnerischer Turm, Grundreihe ohne Luft; höchstens drei). Bei „fehler“ die Widerlegung, mit `partie` auch der
  Partiezug als Widerlegung. `pruefeUrteil` prüft alles gegen Brett und Werte.
- Fall aus PLAN 15.2, Werte eingefroren (`tools/widerlegung.mjs --urteil`, natives Stockfish, Tiefe 18, 16 Fäden,
  `URTEIL` in `tests/widerlegung-faelle.mjs`): Dame c4 und g4 – Dd4 „geht, aber es gab mehr“, „Du bietest den
  Damentausch an.“, Faustregel, „Besser ist g3.“, Unterschied nennt b4 und d6, das Turmendspiel und den Turm gegen a2.
  „Fehler“: Td5 (c4: Qa1+ Qf1 Qxa2, die Grundreihe). „Genau“: Da6 (0,2 Punkte hinter g3).
- **wl-q3 beantwortet und umgesetzt:** „Geht, aber es gab mehr“ gilt, wenn der Zug höchstens `GEHT_PUNKTE` = 10
  Punkte Gewinnaussicht verliert oder noch mindestens `GEHT_CP` = 80 cp wert ist, jeweils ohne Materialverlust am Ende
  des eigenen Wegs; `GEHT_ANTEIL` und das Feld `urteil.anteil` entfallen. Bei Tiefe 18: Dd4 auf c4 19,3 Punkte / 114 cp,
  auf g4 14,8 Punkte / 136 cp („Geht“ über die cp-Grenze); Td5 10 bzw. 55 cp, 28,7 bzw. 22 Punkte („Fehler“). Grenzfälle
  im Test: 79 cp mit mehr als 10 Punkten Verlust ist „Fehler“, 80 cp „Geht“ (mit Materialverlust „Fehler“); 10 Punkte
  Verlust ohne Vorteil „Geht“, mehr „Fehler“.
- `WEG_MAX` = 5 statt 6: Mit sechs Halbzügen endete der eigene Weg (Dame g4) mit …Txa2 vor Txb4 und zählte einen
  Bauern Verlust; ungerade Länge endet nach dem eigenen Zug.
- „Luft“ nur, wenn der König nicht mehr auf e1/e8 steht (sonst wäre e4 aus der Grundstellung „Luft“).
- Neue feste Sätze (`urtGenau` … `partie`) sind nicht in `saetze.js` und nicht vertont (BE.11 und Stimme).

## WL.6: Schnell antworten (`begruendungKurz`/`Mehr`, `urteilKurz`/`Mehr`)

- `begruendungKurz` und `urteilKurz` rufen `rechne` höchstens zweimal auf (alle Züge vor dem Zug, dann der Nullzug; im
  Schach einmal). Danach stehen Lage, Zug, gleich gut, verlockende Züge mit Sätzen, Stufe bzw. Urteil, Absicht,
  Faustregel und „Besser ist …“ fest. `begruendungMehr`/`urteilMehr` rechnen auf Abruf Folge, Widerlegungen, beide Wege
  mit Unterschied und den Partiezug. `begruendung`/`urteil` sind beides nacheinander (Werkzeug, alte Tests unverändert).
- Damit der erste Absatz nach „Mehr“ nicht kippt, lesen Lage `chance` und Urteil „ohne Materialverlust“ jetzt die Zeile,
  die der erste Aufruf schon liefert (`vorschau`, Endregeln wie `folge`), nicht die gerechnete Folge. `pruefeBegruendung`
  und `pruefeUrteil` prüfen dieselbe Regel. Tests: `text`, `lage`, `urteil` sind nach Kurz und nach Mehr gleich.
- Folge davon in den gespeicherten Daten (Zeilen nur vier Züge lang): zXsxW, uiyAL, oE9a5 haben jetzt Lage `ruhig`
  statt `chance` (Gewinn erst im fünften Halbzug; Lage-Tabelle 13/4 statt 16/1, `begruendung.lage` in
  `widerlegung-wert.json` nachgeführt). Der Fixture-Fall `einzig` (= uiyAL) hat seine beste Zeile um den fünften Halbzug
  verlängert (Qxh8, bester Zug der gespeicherten Stellung danach), damit er wie in der App aussieht; `be.test.mjs` bleibt
  damit unverändert grün. Ein Test kürzt die Zeile wieder und zeigt `ruhig`.
- Preis des festen Absatzes: Die Lage liest die Zeile des ersten Aufrufs, die Folge hinter „Mehr“ rechnet jede Stellung
  neu und kann anders enden (in der Probe an den 43 Fällen mehrfach andere Züge, meist dasselbe Ergebnis). Selten sagt
  der Absatz dann „Hier war Material zu gewinnen“, und die Folge endet mit „noch kein Material gewonnen“. Das Werkzeug
  (`--begruendung`) rechnet die Kurzfassung aus den gekürzten Zeilen; neu erzeugt bleibt `ruhig` bei den drei Fällen.
- Der Unterschied der Wege steht nicht mehr in `urteil.text`, sondern nur in `unterschied.satz` (braucht die Wege).
- `tiefe` nimmt jetzt auch die Tiefe der Folgen mit (vorher nur die beiden ersten Aufrufe; die Doku sagte schon „alle
  Stellungen“).

## WL.7: Rangliste, Gesamtlage, Pointe (`rangliste`, `gesamtlage`, `pointen`, `ueberblick`)

- Neu dazu, bestehende Aufrufe antworten unverändert (Test). `verlockende` hat den sechsten Parameter `grenze`, Standard wie bisher.
- Skala `wort`: ausgeglichen unter 50, leicht ab 50, deutlich ab 150, gewonnen/verloren ab 1000 oder Matt. Die Planstellung
  (−3,4 bei Tiefe 18, −5,1 bei Tiefe 26) bleibt bei beiden Tiefen „deutlich schlechter“. `muster.js` (`lage`, ±250) ist eine
  Statistik-Klasse, nicht übernommen; sonst hat die App keine Skala in Worten.
- Pointe: Schritte des Lernenden ab dem zweiten der Folge, Stellung mit allen Zügen neu gerechnet, Grenze `POINTE_CP` 100
  (Planfall bei Tiefe 26 nur 140 cp, bei 18: 172). Planstellung: Pointe bei Rxd8 gegen Nxf1 (Widerlegung Nc6 …, kein
  Material, der Wert ist Stellung) und bei f5 gegen Rd1+. …Td6: Rd1 fesselt den Springer auf d5 an den Turm.
- Werte: `tools/widerlegung.mjs --rang` → `tests/widerlegung-rang.mjs` (eigene Datei, weil `--urteil` den Rest von
  `widerlegung-faelle.mjs` ab WL.5 abschneidet). Tests in `tests/widerlegung-rang.test.mjs` (9).
- Neue Sätze in `FEST` (rang, rangliste, rangIch, mattFuer, mattGegen, gesamt*, pointe) sind nicht in `saetze.js` und nicht vertont.

## WL.8: Denkimpuls, Folgeentscheidung, Wiedererkennung (`denkimpuls`, `entscheidungen`, `entscheide`, `wiedererkennung`)

- `denkimpuls(fen, rechne)`: zwei Aufrufe, Lage wie `lageVon` für den besten Zug, Satz im Präsens mit Frage; nennt nie die
  Lösung (`verraet` prüft SAN, deutsche Figurenbuchstaben, Zielfeld). Planstellung 16.1: „Dein Turm auf d8 ist angegriffen.
  Musst du ihn wegziehen, oder hast du eine eigene Drohung?“
- `entscheidungen(F, rechne)`: an den Pointen (höchstens `ENTSCHEIDUNG_MAX` = 2), mit `vorher`, `erwartet`, `auch` (gleich gut),
  `nicht`, Grund, Widerlegung, `w`. Planstellung: nach Nxd8 Rxd8 statt Nxf1, nach Rc1 f5 statt Rd1+. `entscheide(E, zug)`
  rechnet nichts (richtig, verlockend, gleich nur aus `auch`, sonst geht oder fehler; nahe Matt heißt kein anderer Zug „genau“).
  Der verlockende Zug bekommt das Urteil in drei Stufen: Nxf1 in der Planstellung „geht“ (rund 9 Punkte, wl-q3), bleibt aber
  an der Pointe verlockend.
- `wiedererkennung(I, {pointe, faustregel})`: genau ein Merksatz aus `MERK` (feste Sätze `merk…`), Verweis als Kennung auf
  Blickschule, Lichess-Thema oder Faustregel (kein Import von `faustregeln.js`, das importiert schon `widerlegung.js`).
- 40 Stellungen aus WL.2: kein Impuls und kein Merksatz verrät die Lösung; Verteilungen in `docs/widerlegung.md`.
- `tools/widerlegung.mjs --rang` rechnet jetzt nur fehlende Werte (neu: Nullzug der Planstellung); `pointen` antwortet unverändert.

## Nächster Schritt

Keiner in dieser Spur: WL.1–WL.9 fertig, `ready` = 272902c (WL.9, Gate grün), `done: true`.
Einbau BE.12/BE.19/BE.20 bleibt beim Integrator bzw. Spur be (siehe Beiblatt `wiring`).

## Für den Einbau (BE.9, BE.10, BE.11, BE.12)

- BE.12: `richtigZeig` in `app.js` auf `begruendungKurz` umstellen, Absatz sofort zeigen, bei „Mehr“ erst
  `begruendungMehr(R, rechne)` mit „Ich rechne …“; für BE.11 ebenso `urteilKurz`/`urteilMehr`. Aufrufe in
  `docs/widerlegung.md`, „Aufruf für den Einbau (BE.10, seit WL.6 für BE.12)“ und „(BE.11, …)“.

- BE.10 übergibt `mensch: menschVon(await human(), fen)` an `begruendung` (sonst ordnen nur die Werte).
- Aufruf: siehe `docs/widerlegung.md`, Abschnitte „Aufruf für den Einbau (BE.9)“, „(BE.10)“ und „(BE.11)“ (`multi` = Zahl der legalen Züge, wo `alle`).
  `analyse` liefert keine Tiefe je Zeile; `tiefe` ist in der App dann `null`. Wirft `analyse`
  (Zeit um), liefert das Modul die bisherigen Schritte mit `fertig:false` und dem Satz `FEST.offen`.
- Neue feste Sätze in `FEST` sind noch nicht in `saetze.js` und nicht vertont (gehört zu BE.9/BE.10 und zur Stimme).
