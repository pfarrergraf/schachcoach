# Blickschule

Die Routine aus `docs/vision-2500/PLAN.md`, Abschnitt 13.1, als reines Modul `blickschule.js` mit geprüften Stellungen
in `blickschule.json` und vorberechneten Stockfish-Werten in `blickschule-wert.json`. Nach jedem Gegnerzug vier
Schritte, immer in dieser Reihenfolge:

| n | id | Frage | Antwort kommt aus |
|---|---|---|---|
| 1 | `veraendert` | Was hat sein Zug verändert? | chess.js: Angriffe vor und nach dem Zug |
| 2 | `droht` | Was spielt er, wenn ich nichts tue? | Wert: Freizug (`fz`, `dz`) |
| 3 | `kann` | Welche Schachs, Schlagzüge und Drohungen habe ich? | chess.js für die Liste, Wert für den besten Zug |
| 4 | `kontrolle` | Mein Zug: Was ist seine stärkste Antwort? Erst Schachs, dann Schlagzüge, dann Drohungen. | Wert: Verlust und Widerlegung je Zug (`z`) |

Das Modul ist rein: kein DOM, kein Speicher, keine Engine. Es braucht nur `chess.js` und `NAME`, `de` aus `explain.js`.
Dieses Dokument hält `tests/blickschule-doku.test.mjs` gleich mit dem Modul: jede Konstante aus `K`, jeder Satz aus
`BAUSTEINE` und jeder Export stehen hier genau einmal, mit dem Wert bzw. Text aus dem Modul.

## Formate

### Aufgabe (`blickschule.json`, Feld `a`)

```
{id, fen, zug, k, q, partie}
```

| Feld | Inhalt |
|---|---|
| `id` | `bs-` + FNV-Hash von Stellung (vier FEN-Felder) und Zug, Basis 36. Bleibt beim Neuerzeugen gleich. |
| `fen` | Stellung **vor** dem Gegnerzug |
| `zug` | der Gegnerzug (SAN) |
| `k` | Klasse: `drohung`, `chance` oder `ruhig` |
| `q` | Quelle: `lichess:<Aufgabe>:<Halbzug der Lösung>`, `elite` (Stellungsbaum `elite.json`) oder `repertoire` (`repertoire.json`) |
| `partie` | Lichess-Partie (acht Zeichen) oder `null`. Höchstens eine Stellung je Partie. |

Kopf der Datei: `{v, erzeugt, quelle, a}`. 90 Aufgaben, 30 je Klasse.

### Wert (`blickschule-wert.json`, Feld `w`, je `id`)

```
{t, e, fz, dz:[uci], z:{uci:[cp, antwortUci, ...weitere Widerlegungen]}, st?}
```

Alle Zahlen in Centipawn, aus Sicht des Lernenden (am Zug nach dem Gegnerzug).

| Feld | Inhalt |
|---|---|
| `t` | kleinste Tiefe aller Linien, die eine Bedingung tragen (Züge, Freizug, `st`); immer mindestens `K.TIEFE` |
| `e` | Bewertung nach dem besten Zug |
| `fz` | Kosten des Freizugs: `e` minus Bewertung, wenn der Lernende passt |
| `dz` | Züge, mit denen der Gegner nach dem Passen die Drohung ausführt, bester zuerst |
| `z` | je legalem eigenem Zug: Bewertung danach, beste Antwort und, wenn der Zug ein Fehler ist, weitere Antworten, nach denen er immer noch mindestens `K.FEHLER_CP` verliert |
| `st` | nur bei stillem bestem Zug: Gewinn, wenn der Gegner danach passt; ab `K.STILL_CP` ist der beste Zug eine stille Drohung |

Kopf der Datei: `{v, erzeugt, sf:{tiefe}, w}`. Das Gate rechnet nichts neu, es liest nur diese Datei.

### Aufgabe mit Antworten (`aufgabe(a, wert)`)

```
{id, k, vor, fen, ich, wert, schritte:{1, 2, 3}}
```

`vor` ist die Stellung vor, `fen` die nach dem Gegnerzug, `ich` die Farbe des Lernenden. Schritt 4 hängt am
gewählten Zug und steht darum nicht in `schritte` (`kontrolle`, `werte(A, 4, …)`).

- Schritt 1 (`veraendert`): `{zug, fen, greift, offen:[{von, auf}], deckt_nicht, ungedeckt, fesselt:[{von, auf, hinter}],
  mir_offen, felder, auch}`. `felder` soll der Lernende antippen, `auch` darf er zusätzlich antippen.
- Schritt 2 (`droht`): `{droht, schach, kosten, zuege}`. Im Schach droht das Schlagen des Königs (`zuege` dann als
  Angreifer + Königsfeld).
- Schritt 3 (`kann`): `{liste:[{san, uci, schach, schlag}], chance:{san, uci, art}|null}`, `art` ist `schach`,
  `schlag` oder `drohung` (still).
- Schritt 4 (`kontrolle`): `{san, uci, verlust, fehler, antwort, antworten}`; ohne Wert für den Zug `verlust: null`.

### Antworten des Lernenden (`werte(A, n, antwort)`)

| Schritt | Antwort | richtig, wenn |
|---|---|---|
| 1 | Liste von Feldern, `[]` heißt „nichts verändert“ | alle `felder` getroffen und keins außerhalb von `felder` und `auch`; sonst `teil`, wenn mindestens eins traf |
| 2 | Zug (SAN, UCI oder `{from, to}`), `NICHTS` oder im Schach `'schach'` | es droht und der Zug steht in `zuege`, oder es droht nichts und die Antwort ist `NICHTS` |
| 3 | Zug oder `NICHTS` | mit Chance genau die Chance; ohne Chance `NICHTS` oder ein Zug mit Verlust bis `K.OK_CP` |
| 4 | `{zug, antwort}`, `antwort` Zug oder `NICHTS` | bei Fehler steht `antwort` in `antworten`, sonst `NICHTS` |

`werte` gibt `null`, wenn die Antwort nicht wertbar ist (Zug illegal, in Schritt 4 kein Wert für den Zug).

### Ergebnis einer Aufgabe (`loese(A, s, antworten, sek)`)

- Form G (Stufe 1 und 2): `{id, k, s, richtig, schritte:{n: richtig}}`, `antworten` wie bei `werte`, je Schritt der Stufe.
- Form F (Stufe 3): `{id, k, s, richtig, zug, verlust, fehler, schritt, sek}`, `antworten` ist `{zug}`, `sek` die
  Sekunden bis zum Zug, `schritt` aus `fehlerSchritt` (der Schritt, der den Fehler gefunden hätte, sonst `null`).

### Folge zum Zuschauen (`folge(a, wert)`, Form Z)

```
{id, k, bilder:[{s, fen, zug?, pfeile, saetze:[{b, p, t}]}]}
```

`s` Schritt (0 Einstieg, 1 bis 4), `fen` die gezeigte Stellung, `zug` ein Zug (UCI), den das Brett zu Beginn des
Bildes spielt (er führt vom vorigen Bild hierher), `pfeile` im Format von `folgen.js` (`'e2e4'` grün, `'e2e4r'` rot),
`saetze` mit Baustein `b`, Werten `p` (Felder, Züge in UCI, Zahlen) und fertigem Text `t`. Schritt 4 hat drei
Bilder, wenn es einen geprüften Fehlerzug gibt (Zug, Antwort, zurück und der beste Zug), sonst eins.

### Kompetenz-Antwort (`kompetenzAntworten(e, t)`)

```
{t, id:'bs:<id>:<kp>', y:'blick', o, kp}
```

Für den Übungskanal von `uebung()` in `kompetenz.js`: `t` Zeitpunkt (ms), `o` 1 richtig, 0 falsch, `kp` die
Kompetenz. Je Aufgabe und Kompetenz höchstens eine Antwort; `uebung()` zählt nur die erste Begegnung mit einer `id`.

## Regeln

### Klassen (`klasse(fen, wert)`)

Nach PLAN.md 13.1 (mit der Berichtigung aus bs-q1). `e0`, `e1`, `e2` sind die Bewertungen des besten, zweit- und
drittbesten Zugs. Geprüft wird in dieser Reihenfolge:

1. **Im Schach:** `drohung`, wenn es mindestens drei Züge gibt, `e0 − e2 ≥ DROHUNG_ABSTAND` und `|e0| ≤ OFFEN_CP`, sonst keine Klasse.
2. **chance:** Schritt 3 hat eine Chance (bester Zug mindestens `CHANCE_ABSTAND` vor dem zweitbesten und Schach,
   Schlagzug oder stille Drohung), es droht nichts (`fz − (e0 − e1) < RUHIG_FREI`, also Passen gegen den
   **zweitbesten** Zug gemessen) und `e1 > −CHANCE_ZWEIT`. Gegen den besten gemessen zählte die verpasste Chance
   selbst als Drohung; darum kommt chance vor drohung.
3. **drohung:** `fz ≥ DROHUNG_FREI`, `e0 − e2 ≥ DROHUNG_ABSTAND`, `|e0| ≤ OFFEN_CP`; ein fehlender zweit- oder drittbester Zug zählt hier als −10000, der Abstand ist dann erfüllt.
4. **ruhig:** `fz < RUHIG_FREI`, mindestens drei Züge, `e0 − e2 ≤ RUHIG_BAND`, `|e0| ≤ OFFEN_CP`.

Sonst `null`; solche Stellungen nimmt das Werkzeug nicht. In Klasse chance droht in Schritt 2 nie etwas
(`aufgabe()` setzt die Grenze auf `Infinity`); in drohung und ruhig gilt `DROHT_CP`, das zwischen `RUHIG_FREI` und
`DROHUNG_FREI` liegt und darum genau die Klasse trifft.

### Ausgleich (`band`, `merkmale`, `ausgleich`)

Die Klasse soll nicht am Aussehen zu erkennen sein. Merkmale je Aufgabe: Gegnerzug ist Schlagzug, Gegnerzug ist
Schach, Band der Stellung nach dem Zug (1: mindestens `BAND_VIEL` Steine, 3: höchstens `BAND_WENIG`, sonst 2; Bauern
und Könige zählen mit). Der Anteil jedes Merkmals weicht zwischen den Klassen höchstens `AUSGLEICH` Prozentpunkte ab.
Das Werkzeug wählt je Klasse dieselbe Zahl je Band.

### Form F: welcher Schritt hätte den Fehler gefunden (`fehlerSchritt`)

Nur für Fehler (Verlust ab `FEHLER_CP`): 3, wenn es eine Chance gab und der Zug sie nicht ist; 1, wenn die
Widerlegung von der gezogenen Figur oder einer Figur kommt, deren Linie sein Zug geöffnet hat (`offen[].von`), und auf ein Feld aus Schritt 1 geht; 2, wenn die
Widerlegung die Drohung aus Schritt 2 ist; sonst 4.

### Stufen (`STUFEN`)

| Stufe | Form | Schritte | Uhr |
|---|---|---|---|
| 1 | G (geführt) | 1, 2, 3, 4 | – |
| 2 | G (geführt) | 2, 4 | – |
| 3 | F (frei) | – | `UHR_S` Sekunden |

Form G ist gelöst, wenn jeder Schritt der Stufe richtig ist. Form F ist gelöst, wenn der Zug kein Fehler ist und
höchstens `UHR_S` Sekunden dauert.

### Bestehen (`bestehen`, `stufe`)

- Je Aufgabe zählt nur der **erste** Versuch (kein Auswendiglernen).
- Je Klasse zählen die letzten `FENSTER` ersten Versuche.
- Bestanden, wenn jede Klasse mindestens `MIN_JE_KLASSE` Aufgaben hat und davon mindestens den Anteil `AUFSTIEG`
  richtig.
- `stufe(ergebnisse)` ist die erste nicht bestandene Stufe (Ergebnisse nach Feld `s` getrennt); `fertig`, wenn alle
  drei bestanden sind.

Die Simulation in `tests/blickschule-stufen.test.mjs` zeigt: wer immer „Drohung“ oder immer „nichts“ sagt oder rät,
besteht keine Stufe; wer richtig antwortet, besteht alle drei.

### Kompetenzen (`SCHRITT_KOMPETENZ`, `kompetenzAntworten`)

| Schritt | Kompetenz | Grund |
|---|---|---|
| 1, 2 | `drohung` | Blick auf den Gegner: was sein Zug ändert und was er vorhat |
| 3, 4 | `sicherheit` | Kontrolle vor dem eigenen Zug: eigene Möglichkeiten und die Antwort darauf |

PLAN.md 13.1 und BE.6 nennen nur diese beiden; `taktik` hat eigene Aufgaben. Form G: je Kompetenz der gestellten
Schritte eine Antwort, richtig, wenn alle ihre Schritte richtig sind. Form F: ein Fehler zählt bei der Kompetenz des
Schritts aus `fehlerSchritt`; ein Zug ohne Fehler zählt in Klasse drohung bei `drohung`, sonst bei `sicherheit`.
**Die Uhr zählt nur für das Bestehen, nicht für die Kompetenz.**

`y: 'blick'` steht nicht in `KARTE_KOMPETENZ` von `kompetenz.js`. Der Einbau (BE.6) muss `kp` mitgeben, sonst wirft
`kompetenzKarte`, und `uebung()` verwirft die Antwort still.

## Konstanten (`K`)

Schwellen in Centipawn (cp), sofern nicht anders angegeben. Annahmen aus PLAN.md 13.1, wo nicht anders begründet.

| Konstante | Wert | Einheit | Begründung |
|---|---|---|---|
| `TIEFE` | 20 | Halbzüge | Plan 13.1: jede Bedingung der Klassen mit Stockfish Tiefe 20 belegt |
| `DROHUNG_FREI` | 200 | cp | Plan 13.1, drohung: der Freizug kostet mindestens zwei Bauern; darunter ist es keine Drohung, die man sehen muss |
| `DROHUNG_ABSTAND` | 150 | cp | Plan 13.1, drohung: bester Zug mindestens so viel vor dem drittbesten, damit nur wenige Züge die Drohung abwehren und die Antwort eindeutig ist |
| `RUHIG_FREI` | 80 | cp | Plan 13.1, ruhig: der Freizug kostet weniger als ein Bauer (mit Abstand zu `DROHUNG_FREI`, damit keine Stellung knapp zwischen den Klassen liegt); chance: Passen gegen den zweitbesten Zug ebenso (Entscheidung bs-q1) |
| `CHANCE_ABSTAND` | 200 | cp | Plan 13.1, chance: bester Zug mindestens zwei Bauern vor dem zweitbesten, damit die Chance eindeutig ist; Form Z nennt Schachs und Schlagzüge ab diesem Abstand „deutlich besser“ als jeder ruhige Zug |
| `CHANCE_ZWEIT` | 150 | cp | Entscheidung bs-q1: der zweitbeste Zug steht über −150, die Stellung ist ohne die Chance nicht verloren; sonst ist es eine Drohung |
| `RUHIG_BAND` | 50 | cp | Plan 13.1, ruhig: die drei besten Züge liegen innerhalb eines halben Bauern, es gibt keinen einzigen richtigen Zug |
| `OFFEN_CP` | 150 | cp | Plan 13.1, drohung und ruhig: bei bestem Spiel zwischen −150 und +150, damit die Stellung offen ist und nicht entschieden |
| `DROHT_CP` | 150 | cp | Schritt 2 außerhalb der Klassen (eigene Partien im Einbau, BE.2): ab diesen Kosten des Freizugs droht etwas; wie `droht` im Begleiter (Plan 13.2); liegt zwischen `RUHIG_FREI` und `DROHUNG_FREI` |
| `FEHLER_CP` | 200 | cp | Schritt 4: ab diesem Verlust ist der eigene Zug ein Fehler; dieselbe Grenze wie `partien.js` und `kontrast.json` |
| `OK_CP` | 50 | cp | Schritt 3 ohne Chance: ein Zug bis zu einem halben Bauern Verlust ist keine falsche Antwort (wie `RUHIG_BAND`) |
| `MATT_CP` | 5000 | cp | Form Z: ab diesem Betrag ist eine Bewertung Matt (Stockfish meldet Matt um 10000); dann eigene Mattsätze statt einer Zahl |
| `STILL_CP` | 150 | cp | Schritt 3: stille Drohung, wenn der Lernende nach seinem besten Zug und einem Passen des Gegners mindestens anderthalb Bauern gewinnt (wie `DROHT_CP`, aus Sicht des Lernenden) |
| `BAND_VIEL` | 25 | Steine | Ausgleich: ab so vielen Steinen (mit Bauern und Königen) Band 1, etwa Eröffnung und frühes Mittelspiel |
| `BAND_WENIG` | 14 | Steine | Ausgleich: bis zu so vielen Steinen Band 3, etwa Endspiel; dazwischen Band 2 |
| `AUSGLEICH` | 10 | Prozentpunkte | Plan 13.1: die Klassen sind nach Band, Schlagzug und Schach auf zehn Punkte ausgeglichen |
| `AUFSTIEG` | 0.8 | Anteil | Plan 13.3, BS.4: Aufstieg ab 80 % richtig, in jeder Klasse |
| `MIN_JE_KLASSE` | 8 | Aufgaben | Plan 13.3, BS.4: mindestens acht je Klasse; weniger Aufgaben ließen Raten zu oft durch |
| `FENSTER` | 10 | Aufgaben | eigene Ergänzung: je Klasse zählen die letzten zehn ersten Versuche; frühe Fehler verfallen, Wiederholen derselben Aufgabe zählt nicht |
| `UHR_S` | 15 | Sekunden | Plan 13.1, Stufe 3: Ziel höchstens 15 Sekunden je Stellung; zählt nur fürs Bestehen |

## Aufrufe

### Für den Einbau

- `aufgabe(a, wert)`: Aufgabe aus `blickschule.json` mit ihrem Wert → Aufgabe mit den erwarteten Antworten für Schritt 1 bis 3.
- `werte(A, n, antwort)`: Wertung einer Antwort auf Schritt `n` (Form G).
- `kontrolle(fen, wert, zug)`: Verlust und Widerlegung des gewählten Zugs (Schritt 4, Form F).
- `fehlerSchritt(A, zug)`: Form F, der Schritt, der den Fehler gefunden hätte.
- `folge(a, wert)`: Folge zum Zuschauen (Form Z).
- `FOLGEN`: die zwölf ids für Form Z, `{drohung, chance, ruhig}` mit je vier.
- `satz(b, p, fen)`: ein fester Satz aus Baustein `b` mit Werten `p`; wirft, wenn ein Platzhalter fehlt oder ein Zug nicht geht.
- `BAUSTEINE`: die festen Sätze (Liste unten), für `saetze.js` und das Nachvertonen (BE.5).
- `loese(A, s, antworten, sek)`: Ergebnis einer Aufgabe auf Stufe `s`; gehört ins Antwortprotokoll.
- `bestehen(ergebnisse)`: ob eine Stufe bestanden ist, mit Zahlen je Klasse.
- `stufe(ergebnisse)`: aktuelle Stufe aus allen Ergebnissen.
- `kompetenzAntworten(e, t)`: Antworten für `uebung()` in `kompetenz.js` (BE.6).
- `STUFEN`: die drei Stufen mit Form, Schritten und Uhr.
- `SCHRITT_KOMPETENZ`: Schritt → Kompetenz.
- `NICHTS`: die Antwort „nichts“ in Schritt 2 bis 4.
- `SCHRITTE`: die vier Schritte mit `n`, `id` und Frage.
- `KLASSEN`: `['drohung', 'chance', 'ruhig']`.
- `K`: die Konstanten (Tabelle oben).
- `V`: Version des Moduls.

### Für Werkzeug und Tests

- `zug(fen, m)`: Zug (SAN, UCI oder Objekt) → chess.js-Zug oder `null`.
- `uci(x)`: chess.js-Zug → UCI.
- `freiFen(fen)`: Stellung, in der der Lernende passt.
- `veraendert(fen, san)`: Schritt 1.
- `droht(fen, wert, grenze)`: Schritt 2.
- `kann(fen, wert)`: Schritt 3.
- `klasse(fen, wert)`: Klasse aus den Werten oder `null`.
- `band(fen)`: Band nach Zahl der Steine.
- `merkmale(a)`: Merkmale einer Aufgabe für den Ausgleich.
- `ausgleich(liste)`: Anteile je Klasse und größte Abweichung je Merkmal.
- `kandidat(A)`: der Zug, den Form Z in Schritt 4 prüft.

Erzeugen (nur bei Änderung der Daten oder Regeln):
`STOCKFISH=$HOME/.local/bin/stockfish BS_GRUPPE=5000 node tools/blickschule.mjs`.

## Feste Sätze (`BAUSTEINE`)

Platzhalter, die `satz()` aus dem Brett füllt:

- `{zug}`, `{zuege}`: Züge (UCI in `p`) in deutscher Notation in der Stellung des Bildes; bei `droht` in der Stellung
  nach dem Passen. Mehrere Züge als „a, b und c“.
- `{n}`: Zahl, immer „etwa n Bauern“ (Centipawn durch 100, gerundet) oder eine Anzahl.
- `{dein}`, `{hinter}`, `{ziele}`: Felder mit eigenen Figuren, im Akkusativ mit „deinen/deine“ und Feld („deinen
  Läufer auf c4“); beim König in `{hinter}` ohne Feld.
- `{Sein}`, `{sein}`: Feld mit einer gegnerischen Figur im Nominativ („Sein Springer auf e5“), `{Seinen}` im
  Akkusativ am Satzanfang, `{ihn}` das Pronomen dazu (bei der Dame „sie“).

Die Possessive hängen am Baustein, nicht an den Werten. `tests/blickschule-folgen.test.mjs` prüft jeden Satz der
zwölf Folgen und aller 90 Aufgaben gegen das Brett.

| Baustein | Text |
|---|---|
| `start` | Geh mit mir die vier Fragen durch. |
| `er_spielt` | Er spielt {zug}. |
| `er_schlaegt` | Er schlägt {dein}. |
| `er_schach` | Er gibt Schach. |
| `f1` | Was hat sein Zug verändert? |
| `f2` | Was spielt er, wenn ich nichts tue? |
| `f3` | Welche Schachs, Schlagzüge und Drohungen habe ich? |
| `f4` | Mein Zug: Was ist seine stärkste Antwort? Erst Schachs, dann Schlagzüge, dann Drohungen. |
| `greift` | {Sein} greift {ziele} an. |
| `offen` | Jetzt greift auch {sein} {ziele} an. |
| `fesselt` | {Sein} fesselt {dein} an {hinter}. |
| `ungedeckt` | {Seinen} deckt jetzt niemand mehr. |
| `du_greifst` | Du greifst {ihn} an. |
| `nichts_neu` | Er greift damit nichts Neues an. |
| `im_schach` | Du stehst im Schach. |
| `schach_abwehren` | Zuerst musst du das Schach abwehren. |
| `droht` | Wenn du nichts tust, spielt er {zug}. |
| `droht_schlag` | Damit schlägt er {dein}. |
| `droht_schach` | Das ist Schach. |
| `droht_matt` | Das ist matt. |
| `kosten` | Danach stehst du etwa {n} Bauern schlechter. |
| `kosten_matt` | Danach setzt er dich bald matt. |
| `nichts_droht` | Wenn du nichts tust, droht dir nichts Ernstes. |
| `liste_keine` | Du hast kein Schach und keinen Schlagzug. |
| `liste_eins` | Du hast genau einen Schach- oder Schlagzug: {zuege}. |
| `liste` | Du hast {n} Schachs und Schlagzüge: {zuege}. |
| `liste_viele` | Du hast {n} Schachs und Schlagzüge. |
| `chance` | Der stärkste ist {zug}. |
| `chance_still` | Du stellst eine Drohung auf: {zug}. |
| `still_droht` | Danach drohst du etwas, das dir etwa {n} Bauern bringt. |
| `still_matt` | Danach drohst du Matt. |
| `vorsprung` | Dieser Zug ist etwa {n} Bauern besser als jeder andere. |
| `vorsprung_matt` | Jeder andere Zug verliert die Partie. |
| `keine_chance` | Keiner davon ist deutlich besser als ein ruhiger Zug. |
| `besser_als_ruhig_eins` | {zuege} ist deutlich besser als jeder ruhige Zug. |
| `besser_als_ruhig` | {zuege} sind deutlich besser als jeder ruhige Zug. |
| `angenommen` | Angenommen, du spielst {zug}. |
| `antwort` | Dann antwortet er {zug}. |
| `antwort_schlag` | Er schlägt {dein}. |
| `antwort_schach` | Das ist Schach. |
| `antwort_matt` | Das ist matt. |
| `verlust` | Damit stehst du etwa {n} Bauern schlechter. |
| `verlust_matt` | Danach setzt er dich bald matt. |
| `zurueck` | Nimm den Zug zurück. |
| `besser` | Spiel lieber {zug}. |
| `spiel` | Du spielst {zug}. |
| `sicher` | Seine Schachs und Schlagzüge danach schaden dir nicht. |
| `sicher_nichts` | Danach hat er kein Schach und keinen Schlagzug. |

## Auswahl der zwölf Folgen (`FOLGEN`)

Vier feste Aufgaben je Klasse aus `blickschule.json`, von Hand gewählt nach diesen Regeln (der Folgentest hält sie fest):

- jede Klasse in allen drei Bändern;
- Schritt 1 mit mindestens einem Feld, damit „verändert“ etwas zu zeigen hat;
- Schritt 4 mit Widerlegung: jede Folge zeigt einen verlockenden Fehler (`kandidat`), seine Antwort mit Schach oder
  Schlagen und danach den besten Zug;
- kein Satz mit einer Mattbewertung als Zahl;
- chance einmal mit Schach, einmal mit Schlagzug und einmal mit stiller Drohung;
- drohung einmal im Schach.

| Klasse | ids |
|---|---|
| `drohung` | `bs-162kpe1`, `bs-ai9o3p`, `bs-4a0xr1`, `bs-13doamm` |
| `chance` | `bs-1nb2lom`, `bs-xqnjbn`, `bs-3cnrbt`, `bs-1yzhsg5` |
| `ruhig` | `bs-6k7hjx`, `bs-1jgeazv`, `bs-es2kyg`, `bs-qox8d8` |

`kandidat(A)` wählt den Fehler: Verlust mindestens `FEHLER_CP`, beste Antwort Schach oder Schlagzug, von allen der mit
dem kleinsten Verlust (der verlockendste), bei Gleichstand nach UCI. In Klasse chance zählt der Verlust gegen den
zweitbesten Zug, denn der Abstand zum besten ist schon die verpasste Chance aus Schritt 3.
