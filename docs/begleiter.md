# Eröffnungsbegleiter (`begleiter.js`, `begleiter.json`)

Eine Schicht über dem Repertoire-Baum (`repertoire.json`, siehe [baum.md](baum.md)), wie in
`docs/vision-2500/PLAN.md`, Abschnitt 13.2, beschrieben. Für jede eigene Stellung im Baum gibt es einen Eintrag, dazu einen Eintrag
mit `x` für jede eigene Stellung nach einem Gegnerzug ab `ANTEIL_MIN`, den der Baum ohne Folgestellung führt. Ein Eintrag sagt:

- was der Gegner meist spielt (`ueblich`);
- was sein Zug auf dem Brett bewirkt (`erkennen`);
- welcher eigene Zug und welche Linie folgen (`zug`, `linie`);
- was droht, wenn man nichts tut (`droht`);
- was der Gegner vorhat und welche eigenen Pläne passen (`gegnerplan`, `plaene`).

Pilot: Londoner System mit Weiß gegen frühes …c5, bis Halbzug 16. `app.js` ist **nicht** geändert. Den Einbau macht die
Spur BE, die Checkliste steht unten.

Für den Einbau gilt:

- **Reines Modul.** Kein DOM, kein Speicher, keine Engine, kein Zufall.
- **Fairness.** Begleitung gibt es nur im Spiel gegen den Coach und in der Nachbesprechung beendeter Partien (`MODI`,
  `darf`). Während einer laufenden Partie gibt es Hinweise nur gegen den Coach. Eigene beendete Partien, auch importierte, dürfen
  nachbesprochen werden.
- **Kein erfundener Eintrag.** Ohne Eintrag liefert `eintrag()` `null`, und der Coach schweigt.

## Dateien

| Datei | Wer schreibt | Zur Laufzeit geladen |
|---|---|---|
| `begleiter.js` | von Hand | ja (Modul) |
| `begleiter.json` | `tools/begleiter.mjs` | ja |
| `begleiter-wert.json` | `tools/begleiter.mjs` (Stockfish-Werte, Zwischenspeicher) | **nein** |
| `tools/begleiter-notizen.json` | von Hand (`gegnerplan`, `plaene` nach Brettmustern) | nein |
| `repertoire.json` | `tools/repertoire.py` (siehe [baum.md](baum.md)) | ja, schon heute |

## Format von `begleiter.json`

```json
{"v":1,"aufbau":"london-c5","deckung":{"zuege":0.912,"partien":0.533},"e":{
"rnbqkb1r/pp1ppppp/5n2/2p5/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -":{"id":"16","ply":4,"zug":"e3",
 "linie":["e3","cxd4","exd4","d5","Nf3"],"droht":{"z":["Qb6","e3","Nd5"],"cp":162,"tiefe":18},
 "gegnerplan":"Mit ...c5 greift Schwarz sofort deinen Bauern d4 an.",
 "plaene":[{"t":"Stütze d4 mit deinen Bauern auf e3 und c3. Entwickle deine Springer.","l":"london-main"}],
 "k":{"c5":{"u":["g6",0.31],"er":[{"t":"f","f":"d8"},{"t":"v","z":"cxd4"}]}}},
"r1b1k2r/pp2bppp/1qn1p3/2pp3n/3P4/2PBPNB1/PP1N1PPP/R2QK2R w KQkq -":{"ply":16,"zug":"Rb1","linie":["Rb1","Nxg3","hxg3","Bd7","O-O"],
 "droht":{"z":["c4","Bxc4","Nxg3"],"cp":311,"tiefe":20},"gegnerplan":"Die Dame b6 greift deinen Bauern b2 an. Der Springer h5 wartet auf deinen Läufer g3.",
 "plaene":[{"t":"Decke b2 mit dem Turm von b1 oder mit der Dame von c2."}],"x":1,"q":"stockfish","k":{"Qb6":{"u":["g6",0.417],"er":[{"t":"a","f":"b6","z":"b2"}]}}}
}}
```

Kopf:

| Feld | Inhalt |
|---|---|
| `v` | Formatversion (1) |
| `aufbau` | `id` aus `AUFBAUTEN` |
| `deckung` | `zuege`: Anteil der Gegnerentscheidungen in der Region (gewichtet nach Ankunft), die in eine Stellung mit Eintrag führen (Einträge mit `x` zählen; das ist das Maß der Abnahme). `partien`: Anteil der Partien, die die Region betreten und bis Halbzug `bis` in Stellungen mit Eintrag bleiben. Nach einem Eintrag mit `x` gibt es keinen Baum mehr: Vor Halbzug `bis` zählt die Partie dort als verlassen |
| `e` | Einträge, Schlüssel = **EPD** der eigenen Stellung (siehe `epd`), nicht die Knoten-ID (die ändert sich bei jedem Lauf von `tools/repertoire.py`) |

Eintrag (Rohform):

| Feld | Inhalt |
|---|---|
| `id` | Knoten-ID im Baum beim Erzeugen (nur zur Kontrolle, zur Laufzeit gilt die EPD). Fehlt bei Einträgen mit `x` |
| `ply` | Halbzug der Stellung (gerade, höchstens `BIS`) |
| `zug` | eigener Zug = `linie[0]`. Der Baumzug, solange er höchstens `MAX_VERLUST` hinter dem besten liegt. Liegt er weiter zurück, entscheidet eine Rechnung mit `TIEFE_BESTAETIGUNG`, und der bessere Zug kommt in den Eintrag |
| `linie` | eigener Zug und häufigste Antwort im Wechsel, höchstens 2·`LINIE_EIGENE`−1 Halbzüge, endet mit eigenem Zug. Nach einem ersetzten Zug endet sie dort |
| `droht` | nur, wenn der Freizug mindestens `DROHUNG_MIN` kostet: `z` die ersten drei Halbzüge der Hauptvariante nach dem Freizug (beginnt mit dem Gegnerzug), `cp` die Kosten, `tiefe` die Rechentiefe (mindestens `TIEFE_DROHUNG`). Ohne Drohung fehlt das Feld |
| `gegnerplan` | kurze Sätze aus den Notizen, je ein Gedanke |
| `plaene` | höchstens `PLAENE_MAX` Pläne in kurzen Sätzen `{t, l?}`, `l` = Lektion (`id` in `lessons/*.js`) |
| `lu` | `1` in der Lücke …Db6 (Knoten mit `lu` im Baum). Zug dort mit mindestens `TIEFE_LUECKE` geprüft |
| `x` | `1` = Stellung außerhalb des Baums: eigene Stellung nach einem Gegnerzug ab `ANTEIL_MIN` aus einem Gegnerknoten der Region (Halbzug < `BIS`), dessen Kante im Baum kein Ziel hat. Führt die Kante über Zugumstellung in eine Stellung des Baums, gibt es keinen Eintrag mit `x`; der Eintrag dort bekommt den Zug in `k`. `zug` mit `TIEFE_AUSSERHALB` gewählt: der erste Kandidat, der höchstens `MAX_VERLUST` hinter dem besten liegt, sonst der beste Zug. Kandidaten in dieser Reihenfolge: der Baumzug der Geschwisterstellungen (die anderen Gegnerzüge desselben Knotens, häufigster zuerst), dann Baumzug und `ok`-Züge der Elternstellung (die eigene Stellung vor dem Gegnerknoten), soweit legal. Bei mehreren Vorgängern erst alle Kandidaten des ersten (nach Halbzug und Zugfolge). `linie` = Anfang der Hauptvariante von Stockfish nach diesem Zug (höchstens 2·`LINIE_EIGENE`−1 Halbzüge, endet mit eigenem Zug). Danach weiß der Begleiter nichts mehr: Die nächste Stellung hat keinen Eintrag |
| `q` | nur mit `x`: woher `zug` kommt, `geschwister`, `eltern` oder `stockfish` |
| `k` | je eingehendem Gegnerzug im Baum (auch über Zugumstellung, auch über eine Kante ohne Ziel) `{u, er}`: `u` = `[san, anteil]` des häufigsten Zugs im Vorgänger (also `ueblich`), `er` = höchstens vier Bausteine für `erkennen` |

**Schreibweise.** `zug`, `linie`, `droht.z`, `u` und die Schlüssel von `k` sind englische SAN von chess.js (`Nf3`, `Qb6`).
Die Sätze in `gegnerplan` und `plaene` schreiben deutsche Figurenbuchstaben (`Sf3`, `Db6`). Die Oberfläche muss die Züge für
die Anzeige und die Stimme umsetzen.

**Bausteine** (`er`, Ergebnis von `bausteine`). Sie haben keinen Text, nur Felder, die ein Test auf dem Brett nachprüft
(`pruefe`):

| Baustein | Bedeutung |
|---|---|
| `{t:'a', f, z}` | greift an: der Stein auf `f` greift die Einheit auf `z` neu an. Zählt bei Schach, bei gleich- oder höherwertiger Figur, bei zu wenig gedeckter Einheit und bei einem Bauern, den eine Figur mit mindestens so vielen Angreifern wie Verteidigern angreift |
| `{t:'o', l}` | öffnet die Linie `l`, weil der letzte Bauer der ziehenden Seite sie verlässt |
| `{t:'f', f}` | gibt frei: Läufer oder Dame auf `f` sieht über das geräumte Feld weiter |
| `{t:'v', z}` | bereitet vor: Zug `z` derselben Seite wird nach einem Freizug möglich oder ist jetzt vom gezogenen Stein gestützt. Geprüft werden die Rochaden und die Antworten der Linie |

Die Sätze zu den Bausteinen gehören in `saetze.js` (Spur BE, Punkt BE.5), nicht in die Daten.

## Format von `begleiter-wert.json`

Zwischenspeicher des Werkzeugs, Schlüssel = EPD. Er wird nicht ausgeliefert.

```json
{"t":20,"l":[["Qc2",7],["Qc1",-7],["b3",-10]],"f":[-222,20,["Qxb2","Nbd2","c4","Rc1"]],
 "b":{"t":22,"l":[["Qc2",1],["Qc1",-7],["b3",-10]],"z":["Qb3",-29]}}
```

| Feld | Inhalt |
|---|---|
| `t` | Tiefe (`TIEFE_DROHUNG`, in der Lücke `TIEFE_LUECKE`, mit `x` `TIEFE_AUSSERHALB`) |
| `l` | beste Züge `[san, cp]` (MultiPV 8, cp aus Sicht von Weiß). Bei Stellungen mit `x` `[san, cp, pv]`, `pv` = der Zug und die Hauptvariante danach in SAN |
| `z` | Baumzug `[san, cp]`, wenn er nicht unter `l` steht |
| `c` | nur bei Stellungen mit `x`: Kandidaten `[san, cp, pv]`, die nicht unter `l` stehen (eine Tiefe weniger nach dem Zug gerechnet) |
| `f` | Freizug: `[cp aus Sicht von Weiß, Tiefe, Hauptvariante in SAN]`, `0`, wenn Weiß im Schach steht. Kosten = `l[0][1]` − `f[0]` |
| `b` | Bestätigung mit `TIEFE_BESTAETIGUNG` (`{t, l, z?}`), nur wenn der Baumzug mehr als `MAX_VERLUST` verliert |

## Konstanten (`KONST` in `begleiter.js`)

Ein Test hält diese Tabelle gleich mit `KONST`.

| Konstante | Wert | Bedeutung |
|---|---|---|
| `GEGNER_BIS` | 8 | Halbzug, bis zu dem der Gegner den Aufbau (…c5) gespielt haben muss |
| `BIS` | 16 | letzter Halbzug, den der Begleiter deutet |
| `ANTEIL_MIN` | 0.05 | jeder Gegnerzug ab diesem Anteil braucht einen Eintrag |
| `DECKUNG_MIN` | 0.9 | die Einträge decken mindestens diesen Anteil der Partien der Region |
| `MAX_VERLUST` | 25 | eigener Zug höchstens so viele cp schlechter als der beste |
| `DROHUNG_MIN` | 150 | `droht` nur, wenn der Freizug mindestens so viele cp kostet |
| `TIEFE_DROHUNG` | 18 | Mindesttiefe für Werte und Drohungen |
| `TIEFE_LUECKE` | 20 | Mindesttiefe für eigene Züge in der Lücke …Db6 |
| `TIEFE_BESTAETIGUNG` | 22 | Tiefe der Nachrechnung, wenn ein Baumzug mehr als `MAX_VERLUST` verliert |
| `TIEFE_AUSSERHALB` | 20 | Tiefe für den eigenen Zug in Stellungen außerhalb des Baums (Einträge mit `x`) |
| `LINIE_EIGENE` | 3 | eigene Züge in `linie` (der Zug und die nächsten zwei) |
| `PLAENE_MAX` | 2 | höchstens so viele Pläne |
| `GROESSE_MAX` | 150000 | Größe von `begleiter.json` in Byte |

## Notizen (`tools/begleiter-notizen.json`)

`{"_": Erklärung, "gruppen": [{id, wenn:[Muster], gegnerplan, plaene:[{t, l?}]}]}`. Für jede eigene Stellung gilt die
**erste** Gruppe, deren Muster alle passen. Die Reihenfolge ist also wichtig: Engere Gruppen stehen vor weiteren (Beispiel:
`db6-c3-sc6` vor `db6-c3`). Passt keine Gruppe, bricht das Werkzeug ab.

Muster `Figur@Feld`:

- Großbuchstabe = Weiß, Kleinbuchstabe = Schwarz (`p n b r q k`, englische Buchstaben): `n@g3` = schwarzer Springer auf g3.
- `*` statt der Reihe = irgendwo auf der Linie: `!p@c*` = kein schwarzer Bauer auf der c-Linie.
- `!` vorn = nicht: `!P@c3` = kein weißer Bauer auf c3.

Regeln für die Sätze (Tests in `tests/begleiter-daten.test.mjs` und `tests/begleiter-pruefung.test.mjs`):

- **Ein bis drei kurze Sätze** je `gegnerplan` und je Plan, mit einem Gedanken je Satz. Die Texte sind neutral,
  nennen keine Person, stehen in du-Form und schreiben deutsche Figurenbuchstaben.
- **Jede Gruppe wird gebraucht.** Jede Lektion `l` gibt es in `lessons/*.js`.
- **Genannte Züge halten die Schwelle.** Beginnt ein Plan-Satz mit „Mit <Zug>“ (ohne „sobald“) oder nennt er einen
  Schlagzug (vor einem warnenden „nicht“), und ist der Zug in der Stellung legal, liegt er höchstens `MAX_VERLUST` hinter
  dem besten. Aufbausätze wie „Nach Sbd2 und Ld3 …“ prüft der Test bewusst nicht.
- **Neue Gruppe heißt neuer Abschnitt.** Wer eine Gruppe anlegt oder einen Satz ändert, ändert auch die Liste unten. Ein Test
  vergleicht sie in beiden Richtungen je Gruppe.

## Weitere Aufbauten

1. Eintrag in `AUFBAUTEN` (`begleiter.js`):
   `{id, farbe, name, eigen:[SAN], gegner:[SAN], gegnerBis, bis}`. `eigen` sind die Züge, die man selbst gespielt haben muss
   (alle), `gegner` die Züge des Gegners bis Halbzug `gegnerBis` (einer genügt). `region(B, aufbau)` nimmt jeden Knoten,
   der auf irgendeinem Weg mit diesen Zügen erreicht wird, höchstens bis Halbzug `bis`. Die Farbe muss zum Baum passen
   (`baum(repertoire, farbe)`).
2. Gruppen in `tools/begleiter-notizen.json` für die neuen Stellungen (erste passende Gruppe gilt) und die Liste unten
   ergänzen.
3. `tools/begleiter.mjs` rechnet heute nur `AUFBAUTEN[0]` und schreibt fest `begleiter.json`. Für einen zweiten Aufbau
   braucht es eine Auswahl des Aufbaus und eine Datei je Aufbau (zum Beispiel `begleiter-<id>.json`). Die Tests lesen
   ebenfalls `begleiter.json`.
4. Werte rechnen (WSL2, nativer Stockfish, ein Pool mit höchstens 4 × 4 Fäden):

   ```bash
   node tools/begleiter.mjs                 # rechnet fehlende Werte mit $HOME/.local/bin/stockfish (oder $STOCKFISH)
   node tools/begleiter.mjs --ohne-engine   # bricht ab, wenn ein Wert fehlt; gibt Deckung, Einträge mit x und Lücken aus
   ```

   Nur fehlende Werte werden gerechnet, entfallene fliegen aus `begleiter-wert.json`. Ein zweiter Lauf ergibt dieselben
   Dateien. Das Gate rechnet nichts.
5. Abnahme wie beim Piloten: Jeder Gegnerzug ab `ANTEIL_MIN` hat einen Eintrag (im Baum oder mit `x`), `deckung.zuege`
   erreicht `DECKUNG_MIN`, und die Datei bleibt unter `GROESSE_MAX`. Fehlen Stellungen im Baum, legt das Werkzeug Einträge mit
   `x` an; besser ist es, den Baum über `tools/repertoire.py` zu erweitern (die Liste gibt `--ohne-engine` aus).

## Aufrufe für den Einbau

```js
import {baum} from './baum.js';
import * as Bg from './begleiter.js';
const G=Bg.begleiter(baum(repertoire,'weiss'),begleiterDaten);   // begleiterDaten = begleiter.json oder null
```

| Aufruf | Ergebnis |
|---|---|
| `begleiter(B, daten, aufbauId?)` | `G = {B, aufbau, daten, idx, region}`. `idx`: EPD → Knoten-ID, `region`: Menge der Knoten-IDs. Wirft bei unbekanntem Aufbau oder falscher Farbe |
| `eintrag(G, sans)` | Eintrag zur Stellung nach der Zugfolge ab Grundstellung oder `null` (außerhalb, Gegner am Zug, nach `bis`, kein Eintrag, illegaler Zug). Form: `{epd, id, ply, fen, gespielt, ueblich:{m, a}, erkennen:[Baustein], zug, linie, droht, gegnerplan, plaene, luecke, ausserhalb, quelle}`. `ueblich` und `erkennen` hängen am letzten Gegnerzug. `ausserhalb` = Eintrag mit `x` (dann `id` `null`), `quelle` = `q` |
| `gang(G, sans)` | `{schritte, verlassen, zurueck, ende}`. Je Halbzug `{ply, san, seite:'eigen' \| 'gegner', von, nach, art, soll?, ueblich?, anteil?, eintrag}` |
| `abzweige(G, sans)` | alle Stellen, an denen der Gegner den häufigsten Weg verließ: `[{ply, gespielt, ueblich, art, anteil, eintrag}]` |
| `abzweig(G, sans)` | die erste solche Stelle oder `null` |
| `nachbesprechung(G, sans, {modus})` | `{schritte, ende, verlassen, zurueck, abzweig, abzweige, eigen:{ply, gespielt, soll, art}, luecke, eintraege, region}`. Wirft, wenn `darf(modus)` falsch ist |
| `MODI`, `darf(modus)` | `['coach', 'nachbesprechung']`. Vor jeder Anzeige prüfen |
| `epd(fen)` | Schlüssel: FEN ohne Zugzähler. Das en-passant-Feld bleibt nur, wenn der Schlag legal ist |
| `knotenZu(G, fen)` | Knoten-ID zur Stellung oder `null` |
| `ueblich(knoten)` | häufigster Gegnerzug `{m, a}` oder `null` |
| `region(B, aufbau)` | Knoten des Aufbaus (siehe oben) |
| `KONST`, `AUFBAUTEN` | Schwellen und Aufbauten |
| `bausteine(fen, san, kandidaten)`, `pruefe(fen, san, baustein)` | Bausteine eines Zugs und Gegenprobe auf dem Brett |
| `brett`, `angriffe`, `angreifer`, `nullzug`, `WERT` | Brett-Geometrie für die Bausteine (Brett aus FEN, angegriffene Felder, Angreifer eines Felds, Freizug, Figurenwerte) |

`art` im Gang:

- Eigene Züge: `repertoire` (Zug des Eintrags, sonst Baumzug), `alternative` (Baumzug, wenn der Eintrag einen besseren Zug
  nennt, oder `e.ok`), `zweig` (`n.a`), `abweichung`, `unbekannt` (der Baum hat hier keinen eigenen Zug).
- Gegnerzüge: `haeufigst`, `selten` (im Baum, nicht der häufigste), `luecke` (führt in eine Lücke `lu`), `ausserhalb`
  (nicht unter den Gegnerzügen des Baums), `unbekannt` (der Baum kennt hier keine Gegnerzüge).
- Liegt schon die Stellung vor dem Zug außerhalb des Baums, heißt `art` `ausserhalb`. Bei einem eigenen Zug aus einer Stellung
  mit Eintrag `x` steht dessen Zug in `soll`, sonst ist `soll` `null`.

`verlassen` beim ersten Verlassen des Baums: `{ply, grund}`, `grund` `baumende` (bekannter Zug, der Baum geht dort nicht
weiter) oder `ausserhalb` (Zug nicht im Baum). `zurueck`: Halbzüge, an denen die Partie über Zugumstellung in den Baum
zurückkehrt. `ende`: `{ply, grund}`, `grund` `bis`, `illegal` oder `partie`.

Einbau-Checkliste (Spur BE):

- `sw.js`: `begleiter.js` und `begleiter.json` in die Liste `F`, Cache-Namen `C` erhöhen. `begleiter-wert.json` nicht.
- `app.js`: `begleiter.json` wie `repertoire.json` über `need('begleiter','begleiter.json',null)` laden.
- Sparring und Partie gegen den Coach: nach jedem Gegnerzug `eintrag(G, sans)`; bei `null` schweigt der Coach. Stufe
  „Anstoßen“ zeigt nur `erkennen` und fragt nach dem Zug.
- Nachbesprechung eigener Londoner Partien: `nachbesprechung(G, sans)`. Zeigt Abzweig, gespielten Zug und Zug des
  Repertoires. „Du spielst hier meist …“ rechnet die App auf dem Gerät aus den eigenen Partien.
- Feste Sätze (unten, dazu die Sätze zu den Bausteinen) in `saetze.js`. Nachvertonen nur mit Freigabe.

## Feste Sätze

Alle Sätze aus `tools/begleiter-notizen.json`, je Gruppe in der Reihenfolge der Notizen, mit Muster und Lektion.
Ein Test in `tests/begleiter-daten.test.mjs` hält diese Liste gleich mit den Notizen.

### `lxf4`

wenn: `b@f4`

- gegnerplan: Schwarz tauscht auf f4 die Läufer und nimmt dir so deinen aktivsten Läufer.
- plan: Nimm mit dem e-Bauern zurück. Dein Bauer auf f4 hält dann e5 fest.

### `springer-g3`

wenn: `n@g3`

- gegnerplan: Der Springer hat deinen Läufer auf g3 geschlagen, damit Schwarz das Läuferpaar bekommt.
- plan (`plaene-london-hlinie`): Nimm mit dem h-Bauern zurück. Dein Turm bekommt dadurch die halboffene h-Linie.

### `c4-dame`

wenn: `p@c4` `Q@b3`

- gegnerplan: Mit ...c4 vertreibt Schwarz deine Dame von b3. Zugleich schließt er den Damenflügel.
- plan (`london-c3-db6`): Die Dame weicht nach c2 aus und deckt von dort weiter den Bauern b2.

### `c4-dc1`

wenn: `p@c4` `Q@c1`

- gegnerplan: Mit ...c4 und ...Lf5 hat Schwarz deine Dame nach c1 zurückgedrängt. Am Damenflügel hat er Raum gewonnen.
- plan: Deine Dame auf c1 deckt jetzt b2. Entwickle danach den Springer b1 und den Läufer f1.

### `dame-c2-lf5`

wenn: `b@f5` `Q@c2` `q@b6`

- gegnerplan: Der Läufer f5 greift deine Dame an und bietet sich zum Schlagen an.
- plan (`london-queen-trap`): Nimm den Läufer nicht: Nach Dxf5 Dxb2 fällt dein Turm a1. Weiche mit der Dame nach c1 aus.

### `c4-kette`

wenn: `p@c4` `p@d5`

- gegnerplan: Mit ...c4 legt Schwarz seine Bauernkette auf c4 und d5 fest. Mit ...b5 will er am Damenflügel Raum gewinnen.
- plan (`plaene-london-c4`): Bereite deine Bauernvorstöße sorgfältig vor. Mit b3 greifst du c4 an. Mit e4 greifst du d5 an.

### `damen-b3`

wenn: `q@b6` `Q@b3`

- gegnerplan: Die Dame b6 bleibt deiner Dame b3 gegenüber stehen und wartet, ob du auf b6 tauschst.
- plan: Nach dem Damentausch auf b6 nimmt der a-Bauer zurück. Dadurch bekommt der Turm a8 die halboffene a-Linie.

### `db6-c3-sc6`

wenn: `q@b6` `P@c3` `n@c6` `!p@e6` `N@f3`

- gegnerplan: Die Dame b6 greift deinen Bauern b2 an. Eine Dame auf b3 kann Schwarz mit ...c4 vertreiben.
- plan (`london-c3-db6`): Decke b2 mit der Dame von c2. Auf b3 würde ...c4 deine Dame erneut angreifen.

### `db6-sh5`

wenn: `q@b6` `P@c3` `n@h5` `B@g3`

- gegnerplan: Die Dame b6 greift deinen Bauern b2 an. Der Springer h5 wartet auf deinen Läufer g3.
- plan: Decke b2 mit dem Turm von b1 oder mit der Dame von c2.

### `db6-c3`

wenn: `q@b6` `P@c3`

- gegnerplan: Die Dame b6 greift den Bauern b2 an, den kein Läufer mehr deckt.
- plan (`london-c3-db6`): Decke b2 mit der Dame von b3 oder c2 und halte den Bauern auch später gedeckt.

### `db6-sc6`

wenn: `q@b6` `n@c6` `!P@c3` `N@b1`

- gegnerplan: Die Dame b6 greift deinen Bauern b2 an. Der Springer c6 verstärkt den Druck auf d4.
- plan (`london-modern`): Du musst b2 nicht passiv decken. Nimmt die Dame dort, gewinnst du Zeit durch Angriffe mit deinen Springern und deinem Turm.

### `db6-sf3`

wenn: `q@b6` `!P@c3` `N@f3` `p@e6` `p@d5`

- gegnerplan: Die Dame b6 greift den Bauern b2 an, den dein Läufer seit Lf4 nicht mehr deckt.
- plan (`london-modern`): Du musst b2 nicht passiv decken. Nimmt die Dame dort, gewinnst du Zeit durch Angriffe mit deinen Springern und deinem Turm.
- plan (`london-b2`): Mit dxc5 nimmst du den Bauern c5, bevor du deine Figuren gegen die Dame entwickelst.

### `db6-frueh`

wenn: `q@b6` `!P@c3`

- gegnerplan: Die Dame b6 greift den Bauern b2 an, den dein Läufer seit Lf4 nicht mehr deckt.
- plan (`london-modern`): Du musst b2 nicht passiv decken. Nimmt die Dame dort, gewinnst du Zeit durch Angriffe mit deinen Springern und deinem Turm.

### `sh5-c5`

wenn: `n@h5` `B@f4` `p@c5` `p@e7` `!P@c3`

- gegnerplan: Der Springer h5 jagt deinen Läufer f4, um ihn abzutauschen.
- plan: Mit dxc5 nimmst du zuerst den Bauern c5. Der Läufer f8 deckt ihn noch nicht.

### `sh5-f4`

wenn: `n@h5` `B@f4`

- gegnerplan: Der Springer h5 jagt deinen Läufer f4, um ihn abzutauschen.
- plan (`plaene-london-hlinie`): Weiche mit dem Läufer nach g3 aus. Schlägt der Springer dort, öffnest du mit hxg3 deinem Turm die h-Linie.

### `sh5-g3`

wenn: `n@h5` `B@g3`

- gegnerplan: Der Springer h5 wartet darauf, deinen Läufer g3 zu schlagen.
- plan: Schlägt der Springer auf g3, nimmst du mit dem h-Bauern zurück. Dein Bauer auf g3 deckt dann f4 und h4.

### `sd5-f4`

wenn: `n@d5` `B@f4`

- gegnerplan: Der Springer d5 greift deinen Läufer f4 an.
- plan: Der Läufer weicht nach g3 aus und bleibt auf der Diagonale nach b8.

### `ld6-d4`

wenn: `p@d4` `b@d6` `B@f4`

- gegnerplan: Schwarz hat auf d4 geschlagen. Nach exd4 wäre dein Läufer f4 ungedeckt gegen den Läufer d6.
- plan: Mit Lxd6 tauschst du zuerst die Läufer und nimmst erst danach auf d4 zurück.

### `ld6-dc7`

wenn: `b@d6` `q@c7` `B@f4`

- gegnerplan: Läufer d6 und Dame c7 zielen gemeinsam auf deinen Läufer f4.
- plan: Mit Lxd6 tauschst du selbst, bevor Schwarz auf f4 nimmt.

### `ld6-tausch`

wenn: `b@d6` `B@f4`

- gegnerplan: Der Läufer d6 bietet den Tausch gegen deinen Läufer f4 an.
- plan (`plaene-london-hlinie`): Weicht dein Läufer nach g3 aus und tauscht Schwarz dort, öffnet hxg3 deinem Turm die h-Linie.

### `ld6-fertig`

wenn: `b@d6` `B@g3`

- gegnerplan: Der Läufer d6 steht deinem Läufer g3 gegenüber. Schwarz kann jederzeit auf g3 tauschen.
- plan (`plaene-london-e5`): Stelle erst nach der Entwicklung einen Springer nach e5 und stütze ihn dann mit f4.
- plan (`london-main`): Mit e4 öffnest du die Mitte, sobald Läufer d3 und Springer d2 bereitstehen.

### `la6-f1`

wenn: `b@a6` `B@f1`

- gegnerplan: Der Läufer a6 will deinen Läufer f1 abtauschen, bevor er nach d3 kommt.
- plan: Mit Lxa6 tauschst du selbst. Der Springer b8 muss auf a6 zurückschlagen.

### `la6`

wenn: `b@a6`

- gegnerplan: Der Läufer a6 will deinen Läufer d3 abtauschen, deinen besten Angreifer gegen den König.
- plan (`plaene-london-e5`): Stelle einen Springer nach e5, bevor Schwarz auf d3 tauscht.

### `zurueck-d4`

wenn: `p@d4`

- gegnerplan: Schwarz tauscht auf d4 und öffnet sich die c-Linie.
- plan (`london-c5`): Nimm mit dem e-Bauern zurück. So bekommen deine Türme die halboffene e-Linie. Dein Springer kann später nach e5 kommen.

### `lf5-dd7`

wenn: `b@f5` `Q@b3` `q@d7`

- gegnerplan: Die Dame d7 deckt b7 und macht den Weg für die lange Rochade frei.
- plan: Entwickle den Springer nach f3 und bring deinen König mit der kurzen Rochade in Sicherheit.

### `lf5-c5`

wenn: `b@f5` `p@c5` `p@e7`

- gegnerplan: Schwarz entwickelt den Läufer f5 vor ...e6. Deshalb deckt der Läufer f8 den Bauern c5 noch nicht.
- plan: Nach dxc5 muss Schwarz Zeit aufwenden, um den Bauern zurückzugewinnen.

### `lf5`

wenn: `b@f5`

- gegnerplan: Der Läufer f5 steht außerhalb der Bauernkette. Er deckt den Bauern b7 nicht mehr.
- plan (`london-lf5`): Nach c3 kann deine Dame über b3 den Bauern b7 angreifen, den der Läufer nicht mehr deckt.

### `lg4`

wenn: `b@g4` `N@f3`

- gegnerplan: Der Läufer g4 greift deinen Springer f3 an.
- plan: Mit einem Springer auf d2 kannst du nach ...Lxf3 mit dem Springer zurücknehmen und deine Bauern heil halten.

### `lb7`

wenn: `b@b7` `p@b6` `!p@c*`

- gegnerplan: Der Läufer b7 zielt über die lange Diagonale auf das Feld e4 und deinen Springer f3.
- plan: Die halboffene e-Linie und das Feld e5 gehören dir: Stelle einen Springer nach e5.

### `fianchetto-b6`

wenn: `p@b6` `!p@c*`

- gegnerplan: Mit ...b6 bereitet Schwarz den Läufer auf b7 oder a6 vor.
- plan (`london-c5`): Dir steht die halboffene e-Linie zur Verfügung. Entwickle mit c3, Sbd2 und Ld3. Stelle dann einen Springer nach e5.

### `carlsbad`

wenn: `!p@c*` `p@d5` `P@d4` `!P@e*`

- gegnerplan: Schwarz nutzt die halboffene c-Linie gegen deinen Damenflügel.
- plan (`plaene-london-carlsbad`): Dir steht die halboffene e-Linie zur Verfügung. Bringe einen Turm nach e1 und einen Springer nach e5.

### `offen-d4`

wenn: `!p@c*` `P@d4` `!P@e*`

- gegnerplan: Schwarz hat die halboffene c-Linie und richtet seine Figuren gegen deinen Bauern d4.
- plan (`london-c5`): Dir steht die halboffene e-Linie zur Verfügung. Entwickle deine Figuren zügig. Stelle dann einen Springer nach e5.

### `sc6-d5`

wenn: `n@c6` `n@f6` `p@c5` `!p@d5` `!p@d6` `!p@e6` `!N@f3`

- gegnerplan: Schwarz greift d4 mit Bauer und Springer an, hat das Feld d5 aber nicht besetzt.
- plan: Mit d5 gewinnst du Raum und vertreibst den Springer c6.

### `sc6-druck`

wenn: `n@c6` `p@c5`

- gegnerplan: Mit ...c5 und ...Sc6 setzt Schwarz deinen Bauern d4 unter Druck. Oft folgt ...Db6 gegen b2.
- plan (`london-c3-db6`): Mit c3 stützt du d4. Gegen ...Db6 braucht dein Bauer b2 eine eigene Deckung.
- plan (`london-main`): Nach Sbd2 und Ld3 kommt ein Springer nach e5.

### `c5-frueh`

wenn: `p@c5` `!P@c3`

- gegnerplan: Mit ...c5 greift Schwarz sofort deinen Bauern d4 an.
- plan (`london-main`): Stütze d4 mit deinen Bauern auf e3 und c3. Entwickle deine Springer.

### `c5-aufbau`

wenn: `p@c5` `P@c3`

- gegnerplan: Schwarz hält die Spannung zwischen c5 und d4 und entwickelt seine Figuren.
- plan (`plaene-london-e5`): Entwickle deine Springer nach f3 und d2 sowie den Läufer nach d3. Danach kommt ein Springer nach e5.
