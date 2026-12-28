# Warum dieser Zug

„Warum dieser Zug, warum nicht die anderen“ aus `docs/vision-2500/PLAN.md`, Abschnitt 14: zu jedem eigenen Zug einer
Lektion (jede Zugkarte aus `lernen.js`, `zugKarten`) ein geprüfter Eintrag mit drei Teilen:

| Teil | Frage | Antwort kommt aus |
|---|---|---|
| `warum` | Was leistet der Zug? | Bausteine, geprüft auf dem Brett, dazu ein freier Satz aus den Notizen |
| `nicht` | Warum nicht die naheliegenden anderen Züge? | Wert (Stockfish) und `human.json`, Satz nach dem Verlust, dazu ein freier Satz |
| `plan` | Wie geht es weiter? | die nächsten zwei eigenen Züge der Lektion, dazu das Ziel aus den Notizen |

Das Modul `warum.js` ist rein: kein DOM, kein Speicher, keine Engine. Alles, was Stockfish braucht, liegt vorberechnet in
`warum-wert.json`; das Werkzeug `tools/warum.mjs` rechnet nur fehlende Werte und baut daraus mit den Notizen
`warum.json`. Das Gate (`node --test tests/*.test.mjs`, `node tools/check.mjs`) rechnet nichts neu, es liest nur die
Dateien. Dieses Dokument hält `tests/warum-doc.test.mjs` gleich mit dem Modul: jede Konstante aus `K` steht hier mit
ihrem Wert und jeder Satz aus `FEST` wörtlich.

Pilot (`PILOT` in `warum.js`): `evans-main`, `london-main` und `caro-vorstoss-schwarz` (Caro-Kann-Vorstoß aus Sicht von
Schwarz, weil Caro-Kann zum Repertoire gehört). Die Reihe über alle Lektionen folgt erst nach der Abnahme des Piloten.

## Formate

### Einträge (`warum.json`)

```
{v, e:{<Karten-ID>: Eintrag}}
Eintrag: {b:[Baustein], warum, nicht:[{m, cp, f:[san], s}], plan:{z:[san], f:[san], s}}
```

| Feld | Inhalt |
|---|---|
| `v` | Version des Formats (`V` in `warum.js`) |
| Karten-ID | `z\|<epd>\|<SAN>` wie `zugId` in `lernen.js`; `epd` = die ersten vier Felder der FEN vor dem Zug |
| `b` | Bausteine des ersten Satzes von `warum` (höchstens `BAUSTEINE_MAX`), siehe „Bausteine“ |
| `warum` | erster Satz = fester Satz aus `b` (`satz`), danach der freie Satz `w` aus den Notizen |
| `nicht[].m` | anderer Zug (SAN, englisch; die Anzeige übersetzt mit `de`) |
| `nicht[].cp` | Verlust des anderen Zugs gegen den besten Zug in Centibauern, nie negativ. Keine Bewertung der Stellung. |
| `nicht[].f` | Folge nach dem anderen Zug aus dem Wert, beginnt mit der Antwort des Gegners, `FOLGE_MIN` bis `FOLGE_MAX` Halbzüge |
| `nicht[].s` | fester Satz nach dem Verlust (`nichtSatz`), danach der freie Satz aus `n` der Notizen |
| `plan.z` | die nächsten eigenen Züge der Lektion (höchstens `PLAN_EIGENE`) |
| `plan.f` | alle Halbzüge bis zum letzten Zug aus `plan.z`, beginnt mit der Antwort des Gegners |
| `plan.s` | „Plan: … .“ (`planSatz`) und das Ziel `p` aus den Notizen; ohne `plan.z` nur `p`, ohne Notiz der Merksatz der Lektion |

### Werte (`warum-wert.json`)

```
{v, e:{<epd>: {t, z:{<san>: [cp, ...folge]}}}}
```

| Feld | Inhalt |
|---|---|
| `t` | kleinste erreichte Tiefe aller Züge der Stellung; jeder Wert braucht mindestens `TIEFE_MIN` |
| `z[san][0]` | Bewertung nach dem Zug aus Sicht des Ziehenden in Centibauern; Matt als ±(10000 − 10·n), wie `tools/engine.mjs` |
| `z[san][1..]` | Hauptvariante nach dem Zug (beginnt mit der Antwort), höchstens zehn Halbzüge |

Stockfish rechnet je Stellung alle legalen Züge (MultiPV über alle), Tiefe 20, zusammen höchstens 16 Fäden. Ist die
Folge eines ausgewählten anderen Zugs kürzer als `FOLGE_MAX` (MultiPV-Nebenzeilen enden oft früh), rechnet das Werkzeug
sie einzeln aus der Stellung nach dem Zug nach; `cp` bleibt aus der gemeinsamen Rangliste. Die Datei enthält nur
Stellungen der Karten, für die Einträge gebaut werden. Die App braucht sie nicht.

### Notizen (`tools/warum-notizen.json`)

```
{"_": Erklärung, <Karten-ID>: {b:[Baustein], w, n:{<san>: Satz}, p}}
```

| Feld | Inhalt |
|---|---|
| `b` | Bausteine für den ersten Satz von `warum`, höchstens `BAUSTEINE_MAX`, jeder muss auf dem Brett stimmen |
| `w` | zweiter Satz von `warum`: der Grund in Worten (Pflicht) |
| `n` | je ausgewähltem anderen Zug der Satz nach dem festen Satz. Ein Satz zu einem nicht ausgewählten Zug ist ein Fehler. |
| `p` | Ziel des Plans (Pflicht, wenn die Lektion noch eigene Züge hat; am Rundenende ersetzt `p` den Merksatz) |

Sätze neutral, du-Form, ohne Namen, der Gegner heißt Weiß oder Schwarz, Züge in SAN.

## Regeln

### Andere Züge (`andere`)

1. Der beste Zug von Stockfish, wenn er nicht der Lektionszug ist (`quelle: 'engine'`).
2. Dann die Züge aus `human.json` (Partien 1200 bis 1499) mit Anteil ab `ANTEIL_MIN`, nach Anteil absteigend, bei
   Gleichstand nach SAN, ohne den Lektionszug und ohne Doppelte (`quelle: 'partien'`).
3. Zusammen höchstens `NICHT_MAX`.
4. Bleibt die Auswahl leer, kommt der zweitbeste Zug von Stockfish dazu (`quelle: 'zweiter'`), damit `nicht` nie leer
   ist (Eigentümer 28.12., wa-q2: Es wird immer auch erklärt, warum die anderen Züge nicht). Liegt er weniger als
   `SPIELBAR_CP` hinter dem besten, gilt die Regel für spielbare Züge: ehrlich „spielbar“ sagen und die Wahl im freien
   Satz mit dem Plan der Lektion begründen.

### Wortwahl nach Verlust (`nichtSatz`)

`cp` = Verlust des anderen Zugs, `vSoll` = Verlust des Lektionszugs, beide gegen den besten Zug.

| Lage | Satz |
|---|---|
| `vSoll − cp > BESTER_CP` (der andere Zug ist deutlich besser als der Lektionszug) | `staerker` mit dem Vorsprung `vSoll − cp` in Bauern; nie „spielbar“ |
| sonst `cp < SPIELBAR_CP` | `spielbar` |
| sonst | `kostet` mit `cp` in Bauern |

„bester Zug“ steht in `warum` nur, wenn der Lektionszug höchstens `BESTER_CP` hinter dem besten liegt, und in `nicht`
nur beim besten Zug von Stockfish. Bauern mit einer Nachkommastelle und Komma (`bauern`: 23 cp → „0,2“). Liegt ein
Lektionszug mehr als `MELDEN_CP` hinter dem besten, meldet das Werkzeug ihn (`melden`); der Eintrag wird trotzdem
gebaut und sagt es ehrlich (`staerker`), statt zu warten.

### Matt-Sätze

Ist einer der beiden Rohwerte (nach dem Lektionszug, nach dem anderen Zug; `roh`) ein Matt (Betrag ab `MATT_CP`), gilt ein
Matt-Satz statt Bauern. `n` = Zahl der Züge bis Matt = (10000 − |cp|) / 10, gerundet; „einem Zug“, sonst „n Zügen“.

| Lektionszug | anderer Zug | Satz |
|---|---|---|
| setzt matt | setzt später matt | `mattSpaeter` |
| setzt matt | setzt gleich schnell matt | `mattEbenso` |
| setzt matt oder nicht | setzt schneller matt | `mattStaerker` |
| setzt matt | setzt nicht matt | `mattAus` |
| wird matt gesetzt | wird nicht matt gesetzt | `mattAbwehr` |
| wird nicht matt gesetzt | wird matt gesetzt | `mattZu` |

Werden beide matt gesetzt, gibt es keinen Matt-Satz (Bauern wie sonst); im eigenen Lektionszug kommt das nicht vor.

### Bausteine

Reine Geometrie aus der Stellung vor dem Zug und dem Zug; `pruefe` sagt, ob ein Baustein stimmt, `bausteine` zählt alle
auf, die stimmen (als Vorlage für die Notizen).

| Baustein | stimmt, wenn |
|---|---|
| `{t:'entwickelt'}` | Springer oder Läufer verlässt sein Ausgangsfeld |
| `{t:'rochiert'}` | Rochade |
| `{t:'schlaegt', z}` | der Zug schlägt die Einheit auf `z` (en passant: das Feld des geschlagenen Bauern) |
| `{t:'zentrum'}` | ein Bauer zieht auf d4, e4, d5 oder e5 |
| `{t:'greift', f, z}` | die Figur auf `f` greift die Einheit auf `z` neu an (Regel aus `begleiter.js`: Schach, gleich- oder höherwertige Figur, zu wenig gedeckte Einheit; auch Abzug) |
| `{t:'deckt', z}` | der gezogene Stein deckt die eigene Einheit auf `z` neu (nicht den König) |
| `{t:'kontrolliert', z}` | der gezogene Stein greift das leere Feld `z` neu an (aufgezählt nur d4, e4, d5, e5) |
| `{t:'verhindert', z}` | der Gegnerzug `z` wäre ohne den Zug möglich und ist danach unmöglich oder landet auf einem Feld, das der gezogene Stein neu angreift, mit einem billigeren Stein oder ungedeckt |
| `{t:'frei', f}` | gibt den Läufer oder die Dame auf `f` frei (`begleiter.js`) |
| `{t:'oeffnet', l}` | der letzte eigene Bauer verlässt die Linie `l` |
| `{t:'vor', z}` | bereitet den eigenen Zug `z` vor: erst jetzt möglich oder jetzt gestützt (`begleiter.js`) |

Der erste Satz von `warum` ist „Zug Teil, Teil und Teil.“ (`satz`), doppelte Teilsätze fallen weg. Bei `greift` auf den
König heißt der Teil `schach` bzw. `matt`, bei Abzug `abzug`.

### Plan (`plan`)

Gesucht wird das erste Vorkommen der Karte in den Lektionen (Reihenfolge der Liste, je Lektion Hauptlinie vor den Runden
aus `alt`). Dort sind `z` die nächsten `PLAN_EIGENE` eigenen Züge der Runde und `f` alle Halbzüge bis zum letzten davon.
Hat die Runde weniger eigene Züge übrig, ist `ende` gesetzt und `z` ehrlich kürzer. Der Satz: mit Zügen
„Plan: z1, dann z2.“ und danach das Ziel `p`; ohne Züge (Rundenende) gilt die Notiz `p`, der Merksatz der Lektion
(`end`) nur ohne Notiz.

### Prüfung eines Eintrags (`pruefeEintrag`)

Gegen Brett, Wert und Lektion; jeder Eintrag muss sie leer bestehen, sonst schreibt das Werkzeug `warum.json` nicht.

- Wert der Stellung da und mindestens `TIEFE_MIN` tief, Wert für den Lektionszug da.
- 1 bis `BAUSTEINE_MAX` Bausteine, jeder stimmt auf dem Brett, `warum` beginnt mit dem festen Satz aus ihnen.
- „bester Zug“ in `warum` nur bei höchstens `BESTER_CP` Abstand.
- `nicht` ist genau die Auswahl aus `andere`, in derselben Reihenfolge; `cp` gleich dem Verlust aus dem Wert; jede Folge
  spielbar, `FOLGE_MIN` bis `FOLGE_MAX` Halbzüge lang und genau der Anfang der Folge im Wert; jeder Satz beginnt mit dem
  festen Satz nach dem Verlust; nie „spielbar“, wenn der andere Zug stärker ist; „bester Zug“ nur beim besten Zug.
- `plan` da, gleich dem Plan aus der Lektion, spielbar, beginnt mit dem festen Satz; ohne Züge braucht er ein Ziel.

### Prüfung der freien Sätze (`pruefeText`)

Vier Regeln für jeden Satz (`warum`, jeder Satz in `nicht`, `plan.s`), dazu: kein Platzhalter übrig.

1. **Figur mit Feld** („Läufer f1“, „Springern d2“) steht vor oder nach dem Lektionszug auf dem Feld, gleich welcher
   Farbe; im Satz zu einem anderen Zug auch entlang dessen Folge, im Plan-Satz auch entlang des Plans. „Dame auf f7“ ist
   ein Ziel und wird nicht geprüft.
2. **Züge im Satz** (Figurenzüge, Schlagzüge, Rochaden, Bauernzüge mit „...“; ein bloßes „d4“ ist auch ein Feld und
   zählt nicht) sind in einer Stellung der Karte geometrisch möglich: vor und nach dem Lektionszug, nach jeder Antwort
   darauf, entlang des Plans und jeder Folge in `nicht`, je für beide Seiten.
3. **Keine Person:** keine Namen (`NAMEN`), keine dritte Person für den Gegner (`PERSON`: „sein König“, „Er“ am
   Satzanfang, „er“ als zweites oder drittes Wort). „er“ und „ihn“ für eine Figur sind richtiges Deutsch.
4. **Urteil der Lektion:** Was die Lektion unter `ok` gelten lässt, „kostet“ nicht; was sie unter `w` als falsch führt,
   ist nicht „spielbar“.

## Konstanten

Alle Schwellen stehen in `K` in `warum.js`.

| Name | Wert | Einheit | Begründung |
|---|---|---|---|
| `ANTEIL_MIN` | 0.08 | Anteil | Ab etwa jeder zwölften Partie (1200 bis 1499) ist ein Zug für Lernende naheliegend genug, um ihn zu erklären; darunter wäre es Rauschen. |
| `NICHT_MAX` | 3 | Züge | Mehr als drei andere Züge hört niemand bis zum Ende; drei decken Engine-Zug und die häufigsten Partiezüge ab. |
| `TIEFE_MIN` | 18 | Halbzüge | Ab Tiefe 18 sind Rangfolge und Verlust in Eröffnung und frühem Mittelspiel stabil genug für einen Satz mit Bauern (PLAN.md, Abschnitt 14). |
| `SPIELBAR_CP` | 50 | Centibauern | Unter einem halben Bauern entscheidet Stil, nicht Qualität; wer so etwas spielt, hat keinen Fehler gemacht. |
| `BESTER_CP` | 30 | Centibauern | „bester Zug“ ist eine harte Aussage; bis 30 cp liegt der Unterschied im Rauschen der Engine, darüber wäre sie falsch. |
| `MELDEN_CP` | 60 | Centibauern | Mehr als 60 cp hinter dem besten ist ein Lektionszug fragwürdig; das Werkzeug meldet ihn, der Eintrag sagt es ehrlich. |
| `MATT_CP` | 9000 | Centibauern | `tools/engine.mjs` schreibt Matt als ±(10000 − 10·n); ab diesem Betrag sind Abstände in Bauern sinnlos, dann gilt ein Matt-Satz. |
| `PLAN_EIGENE` | 2 | Züge | Zwei eigene Züge zeigen die Richtung, ohne die Lektion vorwegzunehmen. |
| `BAUSTEINE_MAX` | 3 | Bausteine | Drei Teilsätze sind ein vorlesbarer Satz; mehr wird zur Aufzählung. |
| `FOLGE_MIN` | 2 | Halbzüge | Mindestens Antwort und eigener Zug, sonst zeigt die Folge den Grund nicht. |
| `FOLGE_MAX` | 4 | Halbzüge | Zwei Antworten und zwei eigene Züge: genug für den Grund, kurz genug zum Vorlesen. |

Im Werkzeug, nicht in `K`: Rechentiefe 20 (über `TIEFE_MIN`, weil Nebenzeilen bei MultiPV oft eine Stufe flacher enden),
16 Fäden zusammen, zehn gespeicherte Halbzüge je Folge.

## Feste Sätze

`FEST` in `warum.js`. Der Zug steht am Satzanfang; SAN bleibt englisch, die Anzeige übersetzt mit `zeige` (`de` aus
`explain.js`). Platzhalter:

- `{zug}` anderer Zug (SAN)
- `{art}` Figur im Akkusativ mit Artikel („den Läufer“), vom Brett
- `{mit}` Figur im Dativ mit Artikel („dem Turm“), die beim Abzug angreift
- `{z}` Feld (Bausteine) oder Zug (SAN, bei `verhindert`, `vor`, `plan`)
- `{f}` Feld der Figur
- `{l}` Linie (a bis h)
- `{cp}` Bauern mit einer Nachkommastelle („0,6“)
- `{n}` Züge bis Matt („einem Zug“, „3 Zügen“)

| Schlüssel | Satz |
|---|---|
| `entwickelt` | entwickelt {art} |
| `rochiert` | bringt den König aus der Mitte |
| `schlaegt` | schlägt {art} auf {z} |
| `zentrum` | besetzt das Zentrum |
| `greift` | greift {art} auf {z} an |
| `schach` | gibt Schach |
| `matt` | setzt matt |
| `abzug` | greift mit {mit} auf {f} {art} auf {z} an |
| `deckt` | deckt {art} auf {z} |
| `kontrolliert` | kontrolliert das Feld {z} |
| `verhindert` | verhindert {z} |
| `frei` | gibt {art} auf {f} frei |
| `oeffnet` | öffnet die {l}-Linie |
| `vor` | bereitet {z} vor |
| `spielbar` | {zug} ist spielbar. |
| `staerker` | {zug} ist objektiv stärker, etwa {cp} Bauern. |
| `kostet` | {zug} kostet etwa {cp} Bauern. |
| `plan` | Plan: {z}. |
| `bester` | Das ist der beste Zug. |
| `mattAus` | {zug} lässt das Matt aus. |
| `mattSpaeter` | {zug} setzt erst in {n} matt. |
| `mattEbenso` | {zug} setzt ebenso schnell matt. |
| `mattStaerker` | {zug} ist stärker: Damit setzt du in {n} matt. |
| `mattAbwehr` | {zug} ist stärker und wehrt das Matt ab. |
| `mattZu` | {zug} lässt ein Matt zu. |

### Für die Stimme

Die Stimme (`segments` in `voice.js`) setzt Züge nur am Satzanfang oder nach einem Doppelpunkt zusammen. Mitten im Satz
stehen dagegen `{z}` in `verhindert` und `vor` und der zweite Zug in „Plan: e3, dann Nf3.“; diese Sätze brauchen eigene
Clips oder einen Umbau, bevor sie vorgelesen werden. Die Texte `t` der Lektionen bleiben unverändert (ihre Clips hängen
daran); `warum.json` ist eine eigene Quelle.

## Anleitung für die Reihe

Nach der Abnahme des Piloten, Paket für Paket:

1. Lektionen festlegen: `PILOT` in `warum.js` um die Lektionen des Pakets erweitern (oder durch eine Liste ersetzen).
   Karten, die schon einen Eintrag haben, bleiben; gleiche Stellungen aus mehreren Lektionen teilen sich eine Karte.
2. `node tools/warum.mjs --vorlage` – rechnet fehlende Werte mit `$STOCKFISH` (sonst `$HOME/.local/bin/stockfish`,
   höchstens 16 Fäden; GPU wird nicht gebraucht) und gibt je Karte aus: Lektion, Runde, besten Zug, Verlust des
   Lektionszugs (mit `MELDEN` über `MELDEN_CP`), `ok` der Lektion, stimmende Bausteine, die Auswahl der anderen Züge mit
   Quelle, Anteil, Verlust und Folge, den Plan und die Texte `t` der Lektion.
3. Notizen in `tools/warum-notizen.json` schreiben: je Karte `b` (aus den stimmenden Bausteinen die treffendsten,
   höchstens drei), `w`, `n` für jeden ausgewählten Zug, `p`. Die Texte `t` der Lektion sind die beste Quelle für den Grund.
4. `node tools/warum.mjs --ohne-engine` – baut `warum.json` ohne Engine und bricht ab, wenn ein Wert fehlt, eine Notiz
   fehlt oder ein Eintrag `pruefeEintrag` oder `pruefeText` nicht besteht. Fehler in den Notizen beheben, wiederholen.
5. Lektionszüge, die das Werkzeug meldet, im Statusbericht nennen.
6. Tests: `node --test tests/*.test.mjs` und `node tools/check.mjs`. `tests/warum-daten.test.mjs` und
   `tests/warum-pruefung.test.mjs` prüfen alle Einträge gegen Brett, Wert und Lektion.

### Zahl der Lektionszüge je Paket

Zugkarten je Paket (`zugKarten` über die Lektionen des Pakets, Stand 28.12.); über alle Pakete zusammen zählen gleiche
Karten nur einmal.

| Paket | Lektionen | Karten | Stellungen |
|---|---|---|---|
| `basis` | 21 | 167 | 160 |
| `offen` | 9 | 168 | 165 |
| `london` | 13 | 186 | 184 |
| `weiss-e4` | 17 | 274 | 270 |
| `sizi-drachen` | 12 | 204 | 201 |
| `sizi-klassisch` | 9 | 161 | 158 |
| `d4-schwarz` | 18 | 293 | 288 |
| `ergaenzung` | 27 | 418 | 404 |
| `plaene-london` | 5 | 65 | 64 |
| `plaene-italienisch` | 5 | 52 | 50 |
| `plaene-drachen` | 5 | 54 | 53 |
| `plaene-koenigsindisch` | 3 | 46 | 46 |
| zusammen | 144 | 2088 | |
| ohne Doppelte | | 1957 | 1897 |

Schätzung aus dem Pilot (59 Karten, 58 Stellungen): Die Engine brauchte 7 Minuten, also etwa 7 Sekunden je Stellung;
für die übrigen rund 1840 Stellungen sind das etwa 3,5 bis 4 Stunden. Die Notizen für 59 Karten passten in eine Runde,
danach waren 28 Ergänzungen nötig (Sätze nach der Prüfung nachgeschärft). Für die übrigen rund 1900 Karten heißt das
etwa 32 Runden Notizen und noch einmal halb so viele Runden für Ergänzungen.
