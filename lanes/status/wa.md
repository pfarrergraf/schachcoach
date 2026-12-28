# Spur WA – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `wa`

## Fortschritt

WA.1 fertig (1 von 4). Gate grün: `node --test tests/*.test.mjs` 414 von 414, `node tools/check.mjs` in Ordnung
(3 Hinweise an Gambit-Zügen, schon auf `main`).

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
- `melden(wert, soll)`: Lektionszug mehr als 60 cp hinter dem besten (für diesen Bericht, WA.2).
- Tests: `tests/warum.test.mjs` (12 Tests, Stellungen aus allen drei Lektionen, Verfälschungen jeder Prüfregel).

## Entscheidungen ohne Rückfrage

- Caro-Kann-Lektion des Piloten: `caro-vorstoss-schwarz` (Schwarz, gehört zum Repertoire). Andere Kandidaten:
  `caro-vorstoss` (Weiß gegen Caro-Kann), `caro-vorstoss-plaene`, `caro-bajonett`. Steht als Frage wa-q1 im Beiblatt.

## Wiring (für später, nichts davon jetzt nötig)

- Sobald TE.10 `warum.json` einhängt: `warum.js` und `warum.json` in die Liste von `sw.js`, Cache-Version erhöhen.
  `warum.js` importiert `lernen.js`, `explain.js` und `begleiter.js`; `begleiter.js` muss dann ebenfalls im Cache stehen.

## Nächster Schritt

Zuerst, bevor eine Engine läuft (Lücke in WA.1, im Gegenlesen gefunden):
0. „spielbar“ führt in die Irre, wenn der Lektionszug der schwächere ist: `nicht[].cp` ist der Verlust gegen den besten
   Zug, und `andere()` setzt den besten Zug immer an erste Stelle. Er bekommt also cp 0 und „X ist spielbar.“, auch wenn
   der Lektionszug selbst etwas kostet (wahrscheinlich Evans b4 gegen c3, d3 oder O-O). Abhilfe: fester Satz
   `staerker` („{zug} ist objektiv stärker, etwa {cp} Bauern.“, cp = Vorsprung vor dem Lektionszug); `nichtSatz(m, cp,
   vSoll)` wählt ihn, wenn der Lektionszug mehr als `BESTER_CP` hinter diesem Zug liegt; `pruefeEintrag` verlangt ihn
   dann und lehnt „spielbar“ dort ab. Test mit Stub-Wert, in dem der Lektionszug 70 cp zurückliegt. Bedeutung von `cp`
   (Verlust gegen den besten Zug) im Kopf von `warum.js` festhalten.
0b. Für WA.3 vormerken: `nicht` darf `ok` und `andere` der Karte nicht widersprechen (London Lf4 nennt Sf3 „geht
   genauso“). Karte an `pruefeEintrag` geben; echter Widerspruch kommt unter „Befunde“, die Lektion bleibt.
0c. Für WA.4 vormerken: `verhindert {z}`, `bereitet {z} vor` und der zweite Zug in „Plan: e3, dann Nf3“ stehen mitten im
   Satz; die Stimme setzt Züge nur am Satzanfang oder nach Doppelpunkt zusammen. In `docs/warum.md` für die Stimme notieren.

Danach WA.2: `tools/warum.mjs` und `tools/warum-notizen.json`.
1. Werkzeug: Karten des Piloten über `Wa.karten(P)`; je Karte `Wa.andere(...)` ohne Wert für die Partienzüge, dazu
   Stockfish über `tools/engine.mjs` (`STOCKFISH=$HOME/.local/bin/stockfish`, Pool mit höchstens 16 Fäden,
   Tiefe 20): MultiPV über alle Züge der Stellung liefert besten Zug, Lektionszug und jeden anderen Zug mit PV; PV nach
   SAN umrechnen und als `warum-wert.json` (`{v, e:{epd:{t, z:{san:[cp, ...pv]}}}}`) speichern. Fertige EPDs nicht neu
   rechnen; Schalter `--ohne-engine` baut nur aus vorhandenen Werten.
2. Notizen je Karten-ID: `b` (gewählte Bausteine, höchstens drei, aus `Wa.bausteine` mit den Planzügen als Kandidaten),
   `w` (freier zweiter Satz zu `warum`), `n:{san: freier Satz}` für `nicht`, `p` (Ziel des Plans in einem Satz).
3. `warum.json` aus Notizen und Werten bauen: `warum` = `Wa.satz` + `w`, `nicht[].s` = `Wa.nichtSatz` + Notiz,
   `plan.s` = `Wa.planSatz` + `p` (bei `ende` der Merksatz). Jeder Eintrag muss `Wa.pruefeEintrag` leer bestehen.
4. Lektionszüge mit `Wa.melden` hier unter „Befunde“ nennen und den Eintrag ehrlich fassen.
