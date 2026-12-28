# Spur WL – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `wl`

## Fortschritt

WL.1 bis WL.4 fertig (4 von 5). Gate grün: `node --test tests/*.test.mjs` 549 von 549, `node tools/check.mjs` in
Ordnung (3 Hinweise, schon auf `main`).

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

## Nächster Schritt

WL.5 (PLAN.md 15.2): Urteil in drei Stufen („Genau“ ≤ 5 Punkte Gewinnaussicht hinter dem besten, „Geht, aber es gab
mehr“: hält mindestens die Hälfte des Vorteils und verliert nichts, „Fehler“), Absicht des Zugs aus festen Mustern
(bietet Abtausch an, gewinnt einen Bauern, pariert die Drohung, entwickelt, sichert den König; Faustregel „mit Mehrbauer
tauschen“), Vergleich zweier Wege mit festen Merkmalen (Material, schwache Bauern, aktiver Turm, Grundreihe, Art des
Endspiels). Fall: `1r4k1/5pp1/3p1q1p/8/1p6/1P2P3/P4PPP/3R2K1 w` mit weißer Dame auf c4 und auf g4 (beide Fassungen);
Dd4 hält +1,7, mit Damen +4 bis +5. Im selben Modul `widerlegung.js`, Werte mit nativem Stockfish (Tiefe 18, höchstens
16 Fäden) in `tests/widerlegung-faelle.mjs` einfrieren, `docs/widerlegung.md` nachziehen (Doku-Test).

## Für den Einbau (BE.9, BE.10)

- BE.10 übergibt `mensch: menschVon(await human(), fen)` an `begruendung` (sonst ordnen nur die Werte).
- Aufruf: siehe `docs/widerlegung.md`, Abschnitte „Aufruf für den Einbau (BE.9)“ und „(BE.10)“ (`multi` = Zahl der legalen Züge, wo `alle`).
  `analyse` liefert keine Tiefe je Zeile; `tiefe` ist in der App dann `null`. Wirft `analyse`
  (Zeit um), liefert das Modul die bisherigen Schritte mit `fertig:false` und dem Satz `FEST.offen`.
- Neue feste Sätze in `FEST` sind noch nicht in `saetze.js` und nicht vertont (gehört zu BE.9/BE.10 und zur Stimme).
