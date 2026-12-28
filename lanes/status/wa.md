# Spur WA – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `wa`

## Fortschritt

WA.1 und WA.2 fertig (2 von 4). Gate grün: `node --test tests/*.test.mjs` 420 von 420, `node tools/check.mjs` in
Ordnung (3 Hinweise an Gambit-Zügen, schon auf `main`).

## WA.1: `warum.js`

- Reines Modul ohne DOM, Speicher und Engine. Werte von Stockfish kommen vorberechnet (`warum-wert.json`, je EPD
  `{t, z:{san:[cp, ...folge]}}`, cp nach dem Zug aus Sicht des Ziehenden).
- Karten-ID über `zugId` aus `lernen.js` (`z|<epd>|<SAN>`). chess.js schreibt das en-passant-Feld nur, wenn der Schlag
  möglich ist; damit passt dieselbe EPD auch zu den Schlüsseln von `human.json` (Test mit 1.e4 und mit exd6 e.p.).
- `karten(lessons)` = `zugKarten` aus `lernen.js`: 59 Karten im Piloten (evans-main 19, london-main 23,
  caro-vorstoss-schwarz 17), die Runden aus `alt` eingeschlossen.
- `andere(fen, soll, {human, wert})`: der beste Zug von Stockfish zuerst (falls nicht der Lektionszug), dann die Züge aus
  `human.json` ab 8 % nach Anteil, höchstens drei. Der Engine-Zug fällt der Obergrenze nie zum Opfer.
- Bausteine (elf Arten, je eine eigene Prüfung auf dem Brett): `entwickelt`, `rochiert`, `schlaegt`, `zentrum`,
  `greift`, `deckt`, `kontrolliert`, `verhindert`, `frei`, `oeffnet`, `vor`. `greift`, `frei`, `oeffnet` und `vor`
  nutzen die geprüfte Geometrie aus `begleiter.js`. Zu den fünf Bausteinen aus dem Plan kommen sechs dazu, weil viele
  Lektionszüge Rochaden, Schlagzüge oder Bauernzüge ins Zentrum sind; ohne sie hätte so ein Zug keinen ersten Satz.
- `verhindert` zählt nicht: Ziel auf dem betretenen oder geräumten Feld („…d5 verhindert d5“), geschlagener Stein,
  Unmöglichkeit durch Schach, Schlagzüge, die nur angegriffen werden („c3 verhindert …cxd4“ wäre ein Tausch).
- Feste Sätze in `FEST`, der Zug am Satzanfang: „Bf4 entwickelt den Läufer und greift den Bauern auf c7 an.“,
  „e3 kostet etwa 0,8 Bauern.“, „Nf3 ist spielbar.“, „Plan: e3, dann Nf3.“ SAN bleibt englisch, Anzeige über `de()`.
- `plan(lessons, id)`: erstes Vorkommen der Karte (Lektion, Hauptlinie vor `alt`), die nächsten zwei eigenen Züge und
  die Folge bis dorthin; am Ende einer Runde ehrlich weniger (`ende`, dann der Merksatz der Lektion).
- `pruefeEintrag(e, {fen, soll, wert, human, P})`: Bausteine auf dem Brett, erster Satz aus den Bausteinen, Auswahl wie
  `andere`, Verlust aus dem Wert, Folge spielbar und aus dem Wert, „spielbar“ genau unter 50 cp, „bester Zug“ nur bei
  höchstens 30 cp Abstand, Tiefe ab 18, Plan wie in der Lektion. WA.3 wendet das auf alle Einträge an.
- Schwächerer Lektionszug: `nicht[].cp` ist der Verlust gegen den besten Zug. Liegt der Lektionszug mehr als 30 cp
  hinter einem anderen Zug, heißt dieser „X ist objektiv stärker, etwa {Vorsprung} Bauern.“ (`nichtSatz(m, cp, vSoll)`);
  `pruefeEintrag` verlangt das dann und lehnt „spielbar“ im Satz ab. Sonst „spielbar“ unter 50 cp, „kostet“ ab 50 cp.
- `melden(wert, soll)`: Lektionszug mehr als 60 cp hinter dem besten (für diesen Bericht, WA.2).
- Tests: `tests/warum.test.mjs` (13 Tests, Stellungen aus allen drei Lektionen, Verfälschungen jeder Prüfregel).

## WA.2: `tools/warum.mjs`, Notizen, `warum.json`

- `node tools/warum.mjs` rechnet fehlende Werte (Stockfish `$HOME/.local/bin/stockfish`, 4 Prozesse × 4 Fäden,
  Tiefe 20, MultiPV über alle legalen Züge) und baut `warum.json` aus `tools/warum-notizen.json`. `--ohne-engine`
  bricht ab, wenn ein Wert fehlt; `--vorlage` gibt je Karte Bausteine, andere Züge mit Folge und Plan als Hilfe für
  neue Notizen aus. Zweiter Lauf ohne Änderung liefert dieselben Dateien.
- `warum-wert.json`: 58 Stellungen (Grundstellung trägt e4 und d4), alle Tiefe 20, je Zug `[cp, …Folge]` mit bis zu
  zehn Halbzügen. Erster Lauf 7 Minuten. Kurze Folgen hätte ein zweiter Durchgang einzeln nachgerechnet; nötig war es
  bei Tiefe 20 nirgends.
- `warum.json`: 59 Einträge, 34 KB, jeder besteht `pruefeEintrag` leer; das Werkzeug bricht sonst ab.
  `nicht[].f` = die ersten vier Halbzüge der Folge (neue Konstante `K.FOLGE_MAX` = 4, von `pruefeEintrag` geprüft).
  `plan.s` am Rundenende ohne weitere eigene Züge: das Ziel aus der Notiz `p` (ersetzt den Merksatz der Lektion).
- Test `tests/warum-daten.test.mjs`: alle 59 Karten mit drei Feldern, Prüfung je Eintrag, Tiefe ab 18, jede gespeicherte
  Folge spielbar, keine Notiz ohne Karte, keine Namen.

## Befunde (WA.2)

- Kein Lektionszug liegt mehr als 60 cp hinter dem besten (Tiefe 20). Über 30 cp, Eintrag sagt deshalb „objektiv
  stärker“ statt „spielbar“: `evans-main` 7.O-O (36 cp hinter Qb3) und `caro-vorstoss-schwarz`, dritte Runde
  …Be7 (36 cp hinter …dxc4).
- 28 von 59 Karten haben ein leeres `nicht`: Der Lektionszug ist dort auch der beste, und `human.json` kennt die
  Stellung nicht (35 Karten ohne Eintrag) oder keinen anderen Zug ab 8 %. Betroffen sind vor allem die späten Züge
  (London ab Bg3, beide Angriffsrunden). Die Auswahl folgt PLAN.md, Abschnitt 14; der Eintrag erklärt dort nur
  `warum` und `plan`. Für die Beschwerde „warum die anderen nicht“ wäre ein zweitbester Zug von Stockfish als Ersatz
  denkbar, das ändert aber die Regel aus dem Plan (Entscheidung beim Eigentümer, siehe Frage wa-q2).
- Lektionstext falsch, `caro-vorstoss-schwarz`, vierte Runde, …Nge7: „Dein Läufer f8 geht als Nächstes nach b4 oder
  d6“. Der Springer e7 versperrt genau diese Diagonale. Der Eintrag in `warum.json` sagt es richtig; `t` bleibt nach
  TASKS.md unverändert (Clips). Für den Integrator bzw. die Lektionspflege.

## Entscheidungen ohne Rückfrage

- Caro-Kann-Lektion des Piloten: `caro-vorstoss-schwarz` (Schwarz, gehört zum Repertoire). Bestätigt am 28.12.
  (Antwort auf wa-q1).

## Wiring (für später, nichts davon jetzt nötig)

- Sobald TE.10 `warum.json` einhängt: `warum.js` und `warum.json` in die Liste von `sw.js`, Cache-Version erhöhen.
  `warum.js` importiert `lernen.js`, `explain.js` und `begleiter.js`; `begleiter.js` muss dann ebenfalls im Cache stehen.

## Nächster Schritt

WA.3: Tests über alle Einträge in `tests/warum-daten.test.mjs` (oder `tests/warum-pruefung.test.mjs`) ausbauen:
1. Jeder Baustein stimmt auf dem Brett (deckt `pruefeEintrag` schon ab, aber zusätzlich: jede im freien Satz genannte
   Figur mit Feld, z. B. „Läufer f8“, „Springer h7“, steht auf dem Brett vor oder nach dem Zug – Muster
   `(Bauer|Springer|Läufer|Turm|Dame|König) [a-h][1-8]`).
2. Jede Folge in `nicht` und `plan.f` spielbar (vorhanden), jeder in einem freien Satz genannte SAN-Zug ist in der
   Stellung, in der Folge oder im Plan spielbar.
3. „bester Zug“ nirgends bei mehr als 30 cp Abstand (vorhanden); dazu kein „spielbar“ für einen Zug, der der
   Lektion unter `ok` mit anderem Urteil widerspricht – Karte mit `ok`/`w` an die Prüfung geben (London Bf4: Nf3
   ist dort „Geht genauso“, Eintrag sagt „spielbar … nur eine andere Reihenfolge“, passt).
4. Keine Person: Liste der Namen aus `docs/` bzw. eine feste Liste, dazu keine Anrede in der dritten Person
   („er“, „ihm“) für den Gegner.

Vorgemerkt für WA.4:
- `verhindert {z}`, `bereitet {z} vor` und der zweite Zug in „Plan: e3, dann Nf3“ stehen mitten im Satz; die
  Stimme setzt Züge nur am Satzanfang oder nach Doppelpunkt zusammen. In `docs/warum.md` für die Stimme notieren.
- Zahl der Lektionszüge je Paket für die Schätzung der Reihe: Pilot 59 Karten, 58 Stellungen, 7 Minuten Engine,
  Notizen für alle 59 Karten in einer Runde von Hand, danach Gegenlesen durch GL.
