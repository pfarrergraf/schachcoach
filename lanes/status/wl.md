# Spur WL – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `wl`

## Fortschritt

WL.1 bis WL.3 fertig (3 von 5). Gate grün: `node --test tests/*.test.mjs` 533 von 533, `node tools/check.mjs` in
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

## Nächster Schritt

WL.4 (PLAN.md 15.1): Begründung des richtigen Zugs in `widerlegung.js` mit denselben Bausteinen und derselben `folge`:
Lage, Zug (immer der gespielte), gleich gut (≤ 50 cp, höchstens vier), Folge, verlockend aber schlechter (≥ 150 cp,
Schlagzüge und Schachs zuerst, dann früher gespielter Zug, höchstens drei, je mit Widerlegung), Stufe. Tests: Pflichtfall
`8/ppp3p1/2n3B1/1k6/1P6/2R3K1/P1Prb1PP/5R2 w - - 0 1` (Tf5+, gleich gut Tf7 Tf4 Tf2, kein Bauerngewinn), einziger Zug mit
Folge, zwei verlockende Schlagzüge. Danach `docs/widerlegung.md` und die 40 Stellungen aus WL.2 ergänzen.

## Für den Einbau (BE.9)

- Aufruf: siehe `docs/widerlegung.md`, Abschnitt „Aufruf für den Einbau (BE.9)“ (`multi` = Zahl der legalen Züge beim Verteidiger).
  `analyse` liefert keine Tiefe je Zeile; `tiefe` ist in der App dann `null`. Wirft `analyse`
  (Zeit um), liefert das Modul die bisherigen Schritte mit `fertig:false` und dem Satz `FEST.offen`.
- Neue feste Sätze in `FEST` sind noch nicht in `saetze.js` und nicht vertont (gehört zu BE.9 und zur Stimme).
