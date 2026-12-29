# Vorrat: tief vorausgerechneter Baum je System

Plan: [PLAN.md, Abschnitt 22](vision-2500/PLAN.md). Aufgaben: TASKS.md, Abschnitt VR.
Coach-Partie, Fallen-Runde, Vertiefung und „Zeig mir“ antworten aus vorgerechneten Daten. Stockfish im Browser rechnet
nur noch Züge, die nicht im Vorrat stehen. Die Daten erzeugt `tools/vorrat.mjs` auf dem PC.

## Format (`vorrat/<system>.json`, Fassung `v:1`)

```js
{v:1, id:'london', name:'Londoner System', seite:'w', erzeugt:'2026-12-29',
 sf:{tiefe:20, schluessel:24, multi:3},   // kleinste und größte Tiefe im Paket (Stufe 1: 20 und 24)
 k:{'<epd>': {n?:'Englund-Gambit', e:[170,30], p?:33600, z:[Zug, …]}},
 rep:{n:310, pruef:'e6b1776b274a0226', offen:0}}   // Wächter (VR.5), siehe unten
// Zug:
{m:'dxe5', k:'b', d:0, t:30, a?:.084, n?:33600, f?:'Nc6 Nf3 Qe7', r?:'Ein Satz.', fa?:'Name der Falle', rep?:1}
```

- **Schlüssel** ist die EPD aus den ersten vier Feldern der FEN, en passant nur bei schlagbarem Bauern, genau wie in
  `human.json` (`epd()` in `vorrat.js`).
- `e`: Bewertung der Stellung **aus Sicht der eigenen Seite** (`seite`), dazu die Tiefe. Matt = ±(10000−10n) wie in
  `book.json`.
- `d`: Abstand eines Zugs zum besten Zug in Hundertsteln, aus Sicht des Ziehenden, nie negativ. `t`: Tiefe dieses Werts.
- `k` (Art, gilt für beide Seiten): `b` bester, `g` gleich gut (unter 15), `s` spielbar (unter 50, wie `warum.js`),
  `u` ungenau, `f` Fehler (ab 150, wie `repertoire.json`). Schwellen in `K` (`vorrat.js`).
- `a`, `n`: Anteil und Zahl der Partien, nur mit Beleg aus `human.json` (1200 bis 1499). Ohne Beleg fehlen beide.
- `f`: Folge nach dem Zug (SAN, beginnt mit der Antwort). Fehlt, wenn der Baum nach dem Zug weitergeht; dann ergibt
  `weg()` die Folge aus dem Baum. `r`: Grund, ein Satz, am Brett geprüft. `fa`: Name der Falle. `rep:1`: Repertoirezug.
- **Baum:** Nach jedem Gegnerzug mit Anteil, nach der besten Verteidigung und nach jedem Fallenzug geht es weiter; nach
  eigenen Zügen nur mit dem Repertoirezug, ohne ihn mit dem besten (`folgezug()`). Weicht der Repertoirezug vom besten
  ab, steht er trotzdem im Baum; die Liste dieser Fälle geht an die Spur bt (VR.5). Alle anderen eigenen Züge stehen mit Abstand, Folge und Grund
  da, damit der Coach jeden naheliegenden Zug sofort einordnen kann.

## Abfragen (`vorrat.js`, rein, nur `chess.js`)

| Funktion | Ergebnis |
|---|---|
| `lade(id, {holen, basis})` | Paket, einmal je Sitzung; Fehler werden nicht gemerkt |
| `stellung(P, fen)` | Knoten mit `epd`, `am`, `eigen` oder `null` |
| `einordnen(P, fen, zug)` | `{m, k, art, d, t, a?, n?, f:[SAN], r?, fa?}` oder `null` (dann rechnet der Browser) |
| `ziehe(P, fen, zufall, {min, ohneFehler})` | Gegnerzug nach Zahl der Partien; ohne Beleg der beste Zug |
| `bester(P, fen)`, `folgezug(P, fen)`, `weiter(P, fen)`, `weg(P, fen, zug, max)`, `name(P, fen)` | bester Zug, Zug des Baums, Äste, Folge, Name |

Beispiel Coach-Partie (Spur co): Gegnerzug ziehen, eigenen Zug einordnen.

```js
import * as Vr from './vorrat.js';
const P = await Vr.lade('london');
const g = Vr.ziehe(P, fen);                    // {m:'d5', a:.511, n:…}
const u = Vr.einordnen(P, fenNachher, 'Bg5');  // {k:'s', art:'spielbar', d:30, f:['h6','Bh4'], r:'…'} oder null
```

Beispiel Vertiefung (Spur vt): Name der Stellung und die Äste mit Anteil.

```js
Vr.name(P, fen);                               // 'Englund-Gambit'
Vr.weiter(P, fen).map(z => [z.m, z.a, z.k]);   // Gegnerantworten mit Anteil und Art
```

Offline (`sw.js`): Pakete stehen nicht in der Vorab-Liste. Der erste Abruf von `vorrat/<id>.json` legt sie im eigenen
Zwischenspeicher `sc-vorrat` ab, der einen Fassungswechsel (`sc-NN`) überlebt. Danach kommt die Kopie sofort, im
Hintergrund wird frisch geholt; ein neu gepacktes Paket wirkt also ab der nächsten Sitzung. Offline ohne Kopie scheitert
`lade()`, der Aufrufer rechnet dann wie bisher selbst. Test: `tests/vorrat-sw.test.mjs`.

## Umfang (Schätzung vom 29.12.2026, `node tools/vorrat.mjs schaetzen alle`)

Gezählt ohne Engine aus `human.json`, `elite.json`, `book.json`, `repertoire.json` und `traps.json`. Ab Halbzug 16
endet die Statistik (nur Stellungen ab 100 Partien); von dort läuft jede Linie mit bestem Spiel bis Zug 14 weiter.
Größe aus einem Ersatzpaket gleicher Form mit zufälligen Folgen (echte Folgen packen eher besser).

| System | mit Statistik | bis Zug 14 | gzip (Ersatz) |
|---|---|---|---|
| Londoner System samt Englund-Gambit | 1 546 | ≈ 14 600 | ≈ 580 kB |
| Caro-Kann | 987 | ≈ 8 550 | ≈ 340 kB |
| Slawisch | 214 | ≈ 1 360 | ≈ 60 kB |
| Italienisch | 772 | ≈ 6 530 | ≈ 260 kB |

Rechenzeit (`schaetzen alle --zeit 24 --tief 6`; je System 24 Stichproben aus den Stellungen mit Statistik, davon 6 mit
Tiefe 30; 4 Prozesse zu 4 Fäden, `nice -n 15`, andere Spuren rechneten gleichzeitig). Tiefe 30 gilt an allen eigenen
Stellungen, deren zwei beste Züge weniger als 15 Hundertstel auseinanderliegen (Anteil aus der Stichprobe, auch für die
Linien ohne Statistik angesetzt), und an Fallen.

| System | Tiefe 24 je Stellung | Tiefe 30 je Stellung | knappe eigene Stellungen | Stellungen mit Tiefe 30 | Stunden |
|---|---|---|---|---|---|
| Londoner System | 20 s | 59 s | 77 % | ≈ 5 800 | 37 |
| Caro-Kann | 27 s | 59 s | 75 % | ≈ 3 300 | 24 |
| Slawisch | 23 s | 64 s | 60 % | ≈ 400 | 3,5 |
| Italienisch | 30 s | 96 s | 37 % | ≈ 1 300 | 20,5 |

Zusammen etwa 85 Stunden bei 16 Fäden. Die Stichprobe ist klein (je System etwa 13 bis 19 eigene Stellungen, 6 mit
Tiefe 30), die Zahlen sind also grob. Linien ab ±300 enden früher, das senkt die Zeit. Das war zu lang; seit 29.12.
rechnet das Werkzeug in zwei Stufen (nächster Abschnitt).

### Zwei Stufen (seit 29.12.2026)

Messung 29.12. (32 Stellungen aus dem London-Zwischenstand, Tiefe 20, drei Varianten, `nice -n 15`, Last um 40 durch
andere Spuren): 16 Prozesse zu je 1 Faden 0,2 s je Stellung (Durchsatz), 4 Prozesse zu 4 Fäden 0,53 s. Tiefe 24 mit 16
Prozessen etwa 0,7 s. Deshalb 16 Prozesse zu je 1 Faden.

Stellungen nach Erreichenswahrscheinlichkeit `p` (Anteil der Partien aus `human.json`, gezählt ohne Engine):

| System | p ≥ 1 % | ≥ 10⁻³ | ≥ 10⁻⁴ | ≥ 10⁻⁵ | alle |
|---|---|---|---|---|---|
| Londoner System | 438 | 3 554 | 11 562 | 14 672 | 14 892 |
| Caro-Kann | 178 | 2 993 | 7 610 | 8 661 | 8 675 |
| Slawisch | 673 | 2 180 | 2 676 | 2 676 | 2 676 |
| Italienisch | 1 305 | 5 780 | 7 883 | 8 105 | 8 105 |

Fallenlinien zählen immer mit. Stufe 1 rechnet mit `--min 0.00001` und einer harten Zeitgrenze je System
(London 3 h, Caro-Kann 2 h, Slawisch 1 h, Italienisch 2 h); erwartet etwa 1 bis 2 Stunden für London.

Gemessene Rechenzeit (29.12.2026, 16 Prozesse zu je 1 Faden, `nice -n 15`, andere Spuren rechneten zeitweise mit):

| System | Stufe 1 (Tiefe 20/24) | Stufe 2 (Tiefe 24/30) |
|---|---|---|
| Londoner System samt Englund-Gambit | 52 min (11 174 Stellungen) | 141 min (11 015) |
| Caro-Kann | 57 min (8 110) | 83 min (8 136) |
| Slawisch | 9 min (1 311) | 20 min (1 207) |
| Italienisch | 15 min (2 696) | 41 min (2 647) |
| Gegen Nebenzüge (`ander`, bis Halbzug 28) | 28 min (9 271) | 90 min (9 014) |
| zusammen | 2 h 41 min | 6 h 15 min |

Stufe 2 nimmt die Werte aus Stufe 1 mit (je EPD gilt die tiefste Zeile) und rechnet nur nach, was die höhere Tiefe
braucht; ohne Stufe 1 käme sie auf etwa die Summe beider Spalten. Stellungszahlen weichen ab, weil tiefere Werte
andere beste Züge und frühere Entscheidungen (±300) bringen und der Baum danach anders weitergeht.

### Rest des Repertoires: Gegen Nebenzüge (`ander`, gerechnet und gepackt 29.12.2026)

Schwarz gegen alles außer 1.e4 und 1.d4. Das System hat keine festen Startzüge (`vor: ''`), sondern `teil: 'ander'`:
an der Grundstellung stehen nur die Züge, deren Knoten in `repertoire.json` zum System gehören (Feld `s`). `human.json`
kennt an der Grundstellung nur die vier häufigsten Züge; `hVon()` setzt dort deshalb die Zahl der Partien nach dem Zug
ein und bezieht den Anteil auf alle Partien des Systems (185 017): Sf3 22 %, c4 18 %, e3 16 %, g3 11 %, b3 8 %, f4 7 %,
d3 5 %, b4 4 %, Sc3 4 %, g4 3 %; h3 und a3 (unter 1 %) entfallen. Dieselben Anteile stehen im Paket (`z[].a`, `p` der
Wurzel = Partien des Systems), so ziehen `ziehe()` und `abdeckung()` an der Wurzel innerhalb des Systems. Fallen aus
Caro-Kann, Slawisch und London gehören nicht dazu (erster Zug außerhalb des Systems); `traps.json` und die Lektionen
haben keine eigene Falle gegen die Nebenzüge.

Umfang ohne Engine (`zaehle`, wie oben „alle“ = bekannte Stellungen plus geschätzte Linien ohne Statistik):

| bis Halbzug | Stellungen bekannt | alle | Ersatzpaket gzip | Stufe 1 | Stufe 2 |
|---|---|---|---|---|---|
| 14 (`maxply` in `repertoire.json`) | 1 226 | 3 800 | 165 kB | 7–25 min | 19–36 min |
| 28 (wie die anderen Systeme) | 1 257 | 10 520 | 416 kB | 19–68 min | 53–100 min |

Die Zeiten rechnen die gemessenen Minuten je Stellung („alle“) der vier Systeme hoch (Stufe 1 0,11–0,39 s, Stufe 2
0,30–0,57 s). Rund 370 der bekannten Stellungen sind über Zugumstellung schon in `slaw.jsonl` und `caro.jsonl`
gerechnet (etwa 1.c4 c6 2.d4 d5); `rechne` übernimmt Zwischenstände anderer Systeme bisher nicht.

## Rechnen und Packen (`tools/vorrat.mjs`)

```bash
# Stufe 1, Hintergrund, überlebt die Sitzung; Zwischenstand und Log unter $HOME/.cache/schachcoach-vorrat
setsid nohup nice -n 15 env STOCKFISH=$HOME/.local/bin/stockfish node tools/vorrat.mjs rechnen london \
  --stufe 1 --min 0.00001 --stunden 3 >> $HOME/.cache/schachcoach-vorrat/london.log 2>&1 < /dev/null &
# Stufe 2 (unterbrechbar, nimmt alles aus Stufe 1 mit): --stufe 2; mehr Fäden: --prozesse 32
node tools/vorrat.mjs packen london   # schreibt vorrat/london.json, misst gzip und Abdeckung
```

- **Rechnen:** wahrscheinlichste Stellung zuerst (Max-Heap über `p`, je EPD einmal; Zugumstellungen addieren ihr `p`).
  `p` ist das Produkt der Anteile: eigener Zug 1, Gegnerzug sein Anteil, die beste Verteidigung mindestens 2 %; ohne
  Statistik (ab Halbzug 16) trägt der Zug des Baums alles weiter. Stellungen unter `--min` entfallen, Fallenlinien nie
  (sie kommen zuerst). Eigene Stellung: Repertoirezug, sonst bester Zug. Gegner: alle Züge ab 2 % und die beste
  Verteidigung. Drei Varianten. **Stufe 1:** Tiefe 20, an Schlüsselstellen 24; **Stufe 2:** 24 und 30. Schlüsselstellen:
  Fallenlinien, die Hauptlinie (Repertoirezug und häufigster Gegnerzug) und Stellungen mit `p` ab 1 %. Ein knapper
  Abstand ist kein Grund für mehr Tiefe: dann heißt der Zug „gleich gut“. Häufige eigene Züge außerhalb der drei
  Varianten rechnet das Werkzeug in der Stellung nach dem Zug (Tiefe − 1). Eine Linie endet ab ±300 (eigene Sicht) und
  bei Halbzug 28; Fallen- und Lektionslinien laufen bis zu ihrem Ende. `--stunden H`: danach keine neue Stellung mehr
  (Log `abgebrochen (Zeit)`), fortsetzbar.
- **Fallen:** `traps.json` und alle Lektionen außer `main`, deren Hauptlinie mit `vor` beginnt und deren erste eigene
  Züge dem Repertoire folgen (London: `englund`, `englund-nebenwege`; Caro-Kann 1, Slawisch 1, Italienisch 8 Lektionen). Aus einer Lektion zählen Hauptlinie, Nebenlinien (`alt`) und jeder falsche
  Zug (`w`) samt Strafe. `fa` steht nur am Fallenzug und den Zügen danach.
- **Zwischenstand:** `<id>.jsonl`, je fertige Stellung eine Zeile mit den rohen Engine-Werten; je EPD gilt die tiefste
  Zeile. Beim Fortsetzen werden Stellungen mit gespeicherter Zeile ab der nötigen Tiefe übersprungen (auch tiefere aus
  früheren Läufen), eine abgebrochene letzte Zeile wird ignoriert. `<id>.lock` enthält die PID; ein
  zweiter Start bricht ab, solange der Prozess lebt.
- **Packen:** liest nur den Zwischenstand, rechnet nichts. Ein Paket aus einem laufenden Lauf ist ein Teilbaum.
- **Kürzen (VR.3):** höchstens 600 kB gzip je Paket (gemessen in der Standardstufe 6, wie ausgeliefert). Ist es größer, kürzt `packen` zuerst seltene Gegnerzüge: die
  Erreichenswahrscheinlichkeit `p` jeder Stellung wird beim Packen wie beim Rechnen bestimmt, und ein Gegnerzug, dessen
  Weg (`p` der Stellung davor mal Anteil des Zugs) unter der Schwelle liegt, verliert seinen Teilbaum (erreicht eine
  Stellung auf einem anderen Weg das Paket, bleibt sie). Der Zug selbst bleibt in `z` (Wert und Tiefe aus
  dem gerechneten Kind, Folge `f` aus dessen Variante), `einordnen()` kennt ihn also weiter; `weiter()` geht dort nicht
  mehr weiter. Nie gekürzt: Fallen- und Lektionslinien, eigene Züge, Züge in Stellungen, die ohnehin im Paket stehen.
  Die Schwelle sucht `kuerze()` (kleinste, bei der das Paket unter 590 kB bleibt, Reserve fürs Neupacken nach Änderungen
  am Repertoire) und schreibt sie in den Kopf: `kurz: {p, zuege}` (Zahl der gekürzten Gegnerzüge). Ohne Kürzung fehlt
  `kurz`. Neupacken nach einer Änderung am Repertoire sucht die Schwelle von selbst neu.
- **Abdeckung:** Anteil der Partien aus `human.json`, die bis Zug N im Baum bleiben. Eigene Züge tragen alles weiter
  (Annahme: der Schüler spielt sein Repertoire), Gegnerzüge ihren Anteil. Linien, die vorher ab ±300 enden, stehen
  getrennt unter `entschieden`. `human.json` endet bei Halbzug 16; danach gibt eine Gegnerstellung ohne Anteile alles an den Zug des Baums weiter, der Wert
  für Zug 10 ist deshalb eine obere Schranke (`schranke: true`).

## Wächter (VR.5, `tests/vorrat-waechter.test.mjs`, `node tools/vorrat.mjs pruefen [system|alle]`)

Prüft jedes Paket in `vorrat/` ohne Rechnung (`pruefe(P, D)` in `tools/vorrat.mjs`, leere Liste = in Ordnung):
gültige EPD, jeder Zug legal, jede Folge `f` spielbar, jeder Wert (`e` und `t` je Zug) mit Tiefe, erster Zug ist der
beste, Art passt zum Abstand, `a`, `n` und `p` genau wie in `human.json` (`n = round(a · p)`), `rep:1` genau am
Repertoirezug, `sf` passt zu den Knoten und die **Prüfsumme** stimmt.

- **Prüfsumme `rep.pruef`:** SHA-256 (16 Zeichen) über die sortierten Zeilen „EPD Zug“ aller eigenen Stellungen des
  Pakets, für die `repertoire.json` einen Zug hat; `rep.n` ist ihre Zahl. Texte, Muster und andere Systeme in
  `repertoire.json` zählen nicht, eine Änderung an Italienisch berührt das London-Paket also nicht. Ändert die Spur bt
  einen Repertoirezug in einer Stellung, die im Paket steht, wird der Test rot, bis die Spur vr neu packt
  (`node tools/vorrat.mjs packen <system>`, rechnet nichts; nötige neue Stellungen rechnet der nächste Lauf).
- **Lücken `rep.offen`:** Repertoirezüge, die der Baum spielen würde, deren Folgestellung aber nicht gerechnet ist
  (Teilbaum, Zeitgrenze von Stufe 1). `packen` nennt die ersten zehn. Am Halbzug-Ende und ab ±300 ist nichts offen.
  Lücken sind eine Auskunft, kein Fehler.
- **Abweichungen für bt** (`abweichungen(P)`): eigene Stellungen, an denen der Repertoirezug nach dem Vorrat (Tiefe 20
  bis 30, `repertoire.json` rechnete mit 16) spielbar, ungenau oder ein Fehler ist, mit bestem Zug, Abstand und Tiefe.
  „Gleich gut“ zählt nicht. `pruefen <system>` gibt die Liste als Tabellenzeilen für
  [vorrat-abweichungen.md](vorrat-abweichungen.md) aus (nach Abstand); sie geht unter `wiring` an die Spur bt.

## Fertige Folgen (VR.4, `node tools/vorrat.mjs folgen <system|alle>`, `tests/vorrat-folgen.test.mjs`)

Je System eine Datei `vorrat/<system>-folgen.json`, erzeugt **nur aus dem Paket**, ohne Engine (das Gate erzeugt sie zur
Probe neu und vergleicht). Format wie `folgen.js` (`teile`, `k`, `s`, Schritte `'Text'` oder `[Züge, Text, {m, a}]`):

```js
{v:1, id:'london', gruppe:'Londoner System (Weiß)', paket:'<rep.pruef des Pakets>',
 folgen:[{id:'vr-london-1', gruppe, side:'w', titel:'Englund-Gambit: Vorsicht im 5. Zug',
          kurz:'Schwarz gewinnt …', teile:[…], q:{e:'<EPD vor dem Fehler>', w:[cp, tiefe], z:[{m, d, t, a?, n?, fa?}]}}]}
```

- **Quellen:** Züge der Art `f` an Stellungen des Baums (Breitensuche entlang `weiter()`), die mindestens 2 % der Partien
  spielen oder ein Fallenzug (`fa`) sind, auf beiden Seiten. `q` nennt Stellung, Wert und die Fehlerzüge genau wie im Paket.
- **Je Stellung eine Folge:** der häufigste Fehler (Fallen zuerst) ganz, bis zu zwei weitere Fehler derselben Stellung mit
  ihrer Strafe dahinter. Reihenfolge: Fallen, dann Erreichenswahrscheinlichkeit mal Anteil der Fehler; höchstens acht je System.
- **Eigener Fehler:** „Hier darfst du nicht hineintappen“ (Fehlerzug mit Zeichen, Häufigkeit, Strafe), „So geht es richtig“
  (Zug des Baums, `folgezug()`, wenn er bester oder gleich gut ist, sonst der beste), „Merksatz“. **Fehler des Gegners:** „Der Fehler des Gegners“, „So nutzt du den Fehler“
  (Verwertung bis zum greifbaren Vorteil), wenn es einen häufigen eigenen Fehler danach gibt „Hier darfst du nicht
  hineintappen“ (die Chance auslassen), „Merksatz“. Matt am Ende ergibt ein Mattbild mit eigenem Merksatz.
- **Strafe:** Folge des Zugs (`f`, sonst je Stellung der beste Zug des Baums und dessen `f`), geschnitten wie `folge()` in
  `widerlegung.js`: Gewinn zählt, wenn der nächste Zug ihn nicht zurückschlägt, danach weiter, solange der Angreifer schlägt
  oder Schach gibt, Ende nach dem größten Gewinn, Matt sofort, höchstens sieben Halbzüge; ein am Rand angefangener
  Abtausch wird zu Ende gespielt (bis vier Halbzüge mehr), sonst zählte ein Schlag, den der nächste Zug zurückschlägt. Der Satz dazu ist `ergebnis().satz`
  aus `widerlegung.js` (Material vor und nach der Strafe, gezählt ab der Stellung nach dem Fehler). Ohne Materialgewinn oder
  Matt entfällt der Kandidat: London 22 von 71, dazu 2 doppelte; Caro-Kann 14 von 48, dazu 2 doppelte; Slawisch 2 von 5, kein
  doppelter (die übrigen drei Fehler stehen alle in derselben Stellung, daher nur eine Folge; der Baum ist klein); Italienisch
  47 von 111, kein doppelter.
- **Fehlerzeichen** aus dem Verlust an Gewinnaussicht wie bei Lichess (Formel von `folgen.test.mjs`): `?` ab 10, `??` ab 15
  Prozentpunkten; weniger als 10 entfällt (bei +7 ist ein Zug mit 200 Abstand nur ungenau).
- **Doppelte** entfallen: gleiche Stellung (EPD) und gleicher Fehlerzug wie in `folgen.js` oder den Kapitelfolgen
  (`kapitel/*-folgen.json`, `KAPITEL.folgen`), also auch bei anderer Zugfolge.
- **Sätze:** nur feste Sätze (`FS`, `MERK`, `HAEUFIG` in `tools/vorrat.mjs`) und `ergebnis().satz`; keine englische Zugschrift,
  keine Person (`PERSON`, `NAMEN` aus `warum.js`). Der Eröffnungsname im Titel kommt aus `openings.json`.
- **Laden:** `lade()` nimmt die Datei nicht (kein `k`); sie ist JSON wie `kapitel/vorstoss-folgen.json`. `sw.js` legt sie
  wie die Pakete beim ersten Abruf in `sc-vorrat` ab.

**Feste Sätze für die Vertonung** (gezählt am 29.12.2026 nach dem Schnitt-Fix, 15441ee): 19 in `FS`, 5 in `MERK`,
17 in `HAEUFIG` (`HAEUFIG[0]` ist `FS.halb`). Davon stehen 27 wirklich in den Folgen; `ander` bringt keinen neuen dazu. Die übrigen Sätze setzt das
Werkzeug aus Zug und Erklärung zusammen (`Dein Gegner: Se7. Dein Gegner entwickelt den Springer.`) oder sie kommen als
`ergebnis().satz` aus `widerlegung.js`; sie stehen fest in der Datei, ändern sich aber, wenn die Folgen neu erzeugt
werden. Zählweise: ein Schritttext ist der Text eines Eintrags in `z` (Zeichenkette oder zweites Feld des Paares),
ein Satz ein Stück davon bis `.`, `!` oder `?`; je Datei ohne Doppelte.

| Datei | Folgen | Schritttexte | Sätze | Größe | gzip |
|---|---|---|---|---|---|
| `vorrat/london-folgen.json` | 8 | 79 | 111 | 21 kB | 3 kB |
| `vorrat/caro-folgen.json` | 8 | 87 | 106 | 18 kB | 3 kB |
| `vorrat/slaw-folgen.json` | 1 | 12 | 20 | 3 kB | 1 kB |
| `vorrat/ital-folgen.json` | 8 | 81 | 102 | 23 kB | 3 kB |
| `vorrat/ander-folgen.json` | 8 | 86 | 108 | 18 kB | 3 kB |
| alle fünf, ohne Doppelte | 33 | 317 | 342 | | |

Dazu 51 verschiedene Titel, Kurztexte (`kurz`) und Teilüberschriften (`k`) (ohne `ander`: 43). Frühere Zählungen (London 25, Caro-Kann 22,
Slawisch 7, Italienisch 27 Schritttexte) stammen aus der ersten Fassung der Folgen ohne den Teil „Die Lage“ und ohne
Satz zu jedem Zug; sie gelten nicht mehr.

## Pakete: Größe und Abdeckung

Abdeckung: Anteil der Partien aus `human.json`, die bis Zug 6, 8 und 10 im Baum bleiben (eigene Züge nach dem
Repertoire); in Klammern Linien, die vorher entschieden sind (±300). Alle Werte für Zug 6 bis 10 sind obere Schranken
(`human.json` endet bei Halbzug 16). Der Rest bis 100 % sind Gegnerzüge unter 2 % Anteil.

| System | Stufe | gerechnet | im Paket | gekürzt | gzip | Zug 6 | Zug 8 | Zug 10 | Abweichungen für bt |
|---|---|---|---|---|---|---|---|---|---|
| Londoner System samt Englund-Gambit | 2 (141 min, 16 Prozesse) | 11 015 | 9 415 | 92 Gegnerzüge unter p = 1,4 · 10⁻⁴ | 585 kB | 73,8 % (0,4 %) | 71,6 % (2,4 %) | 71,6 % (2,4 %) | 95, alle spielbar |
| Caro-Kann | 2 (83 min, 16 Prozesse) | 8 136 | 8 136 | nicht nötig | 484 kB | 76,9 % (0,2 %) | 74,7 % (0,6 %) | 74,4 % (0,9 %) | 48, davon 1 ungenau |
| Slawisch | 2 (20 min, 16 Prozesse) | 1 207 | 1 207 | nicht nötig | 65 kB | 86,2 % (0 %) | 86,2 % (0 %) | 86,2 % (0 %) | 20, alle spielbar |
| Italienisch | 2 (41 min, 16 Prozesse) | 2 647 | 2 647 | nicht nötig | 175 kB | 76,4 % (4,7 %) | 71,5 % (9,0 %) | 70,5 % (10,1 %) | 19, davon 3 ungenau |
| Gegen Nebenzüge (`ander`) | 2 (90 min, 16 Prozesse) | 9 014 | 9 014 | nicht nötig | 560 kB | 77,8 % (0,8 %) | 77,6 % (0,9 %) | 77,6 % (1,0 %) | 91, davon 2 ungenau |

Ungekürzt (11 015 Stellungen) läge London bei 74,4 / 72,3 / 72,2 % Abdeckung; das Kürzen kostet also etwa 0,6
Prozentpunkte (Stufe 1: 691 kB ungekürzt, 0,8 Prozentpunkte). Stufe 2 entscheidet mehr Linien früher (Zug 8: 2,4 statt
1,3 %), daher liegt „weiter“ ab Zug 8 knapp unter Stufe 1.
Caro-Kann Stufe 2 genauso: Zug 8 und 10 liegen 0,9 und 1,2 Prozentpunkte unter Stufe 1, weil mehr Linien früher entschieden
sind (Zug 10: 0,9 statt 0,6 %); eine Lücke beim Packen (Repertoirezug Lxf3 ohne gerechnetes Kind).
Slawisch Stufe 2: Abdeckung wie Stufe 1, aber 104 Stellungen weniger (1 207 statt 1 311). Nur 381 Stellungen stehen in
beiden Paketen; in 105 davon ist bei Tiefe 24/30 ein anderer Zug der beste als bei 20/24, und wo kein Repertoirezug
festliegt, geht der Baum danach anders weiter. Repertoirezüge unverändert, keine Lücke beim Packen.
Italienisch Stufe 2: Zug 6 wie Stufe 1, Zug 8 und 10 liegen 0,6 und 1,1 Prozentpunkte darunter, weil mehr Linien früher
entschieden sind (Zug 10: 10,1 statt 9,1 %); 49 Stellungen weniger (2 647 statt 2 696). Eine Lücke beim Packen
(Repertoirezug Lxf7+ ohne gerechnetes Kind).
Liste der Abweichungen: [vorrat-abweichungen.md](vorrat-abweichungen.md).

Gegen Nebenzüge (`ander`) Stufe 2: ohne Kürzung unter 600 kB, keine Lücke beim Packen. Die Abdeckung bezieht sich auf die
Partien des Systems (Wurzel = Grundstellung, `p` = 185 017 Partien nach den Zügen des Systems statt aller 1 644 008).
Von 91 Abweichungen sind 2 ungenau, beide in Stellungen ohne Partien: nach 1.Sf3 d5 2.e4 dxe4 3.Se5 Sf6 4.Sc3 Lf5 statt
Dd4 (76 cp) und dieselbe Stellung wie in Caro-Kann (c5 statt Le7, 53 cp, über Zugumstellung). Folgen: 8 (davon 1 ohne
„Selbst üben“, weil der richtige Zug Sd7 nach 1.Sf3 d5 2.e4 dxe4 3.Se5 nicht im Repertoire steht).
`bdrachen` folgt, sobald sein Repertoire steht; der Rest von VR.3 ist damit erledigt.
