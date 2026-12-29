# Gegner für Kinder und Einsteiger (`kinder/gegner.js`)

PLAN.md, Abschnitt 24, Punkt 5: eine Partie gegen einen Gegner, den man schlagen kann. Er spielt wie ein Anfänger,
nicht wie eine gedrosselte Maschine, passt sich an und verschenkt nichts Unsinniges.

## Schnittstelle

```js
import {zug, anpassen, einschaetzen, zufall, STAERKEN} from './kinder/gegner.js';
const gedaechtnis = {};                       // eines je Partie und Seite des Gegners
const uci = await zug(fen, {staerke: 3, rng, rechne, gedaechtnis});
const neu = anpassen(staerke, ['sieg', 'sieg']);   // → staerke + 1
```

- `zug(fen, {staerke 1..8, rng, rechne, gedaechtnis})` → UCI-Zug (`'e2e4'`, `'e7e8q'`), `null`, wenn es keinen Zug gibt.
  Bis Stärke 5 kommt der Zug sofort und ohne Engine. Ab Stärke 6 und mit `rechne` kommt ein Promise; darum **immer mit
  `await` aufrufen**.
- `rechne(fen, {multi, depth})` liefert dieselbe Form wie `analyse()` in `engine.js`: `[{cp, pv: [uci, …]}]` aus Sicht
  der Seite am Zug. In der App genügt `rechne: (fen, o) => analyse(fen, {...o, bg: true})`. Fehlt `rechne`, zieht
  Stärke 6 bis 8 wie ein starkes Kind (Stärke 5).
- `gedaechtnis`: ein leeres Objekt, das die App für die ganze Partie aufhebt und bei jedem Zug des Gegners mitgibt. Es
  sorgt dafür, dass er nie mehr als eine Figur in vier Zügen verschenkt. Ohne Gedächtnis verschenkt er gar nichts
  Vermeidbares; das ist sicher, macht die schwachen Stufen aber stärker, als sie sein sollen.
- `rng`: Zufallsquelle `() => [0, 1)`, Vorgabe `Math.random`. `zufall(seed)` liefert eine reproduzierbare.
- `anpassen(staerke, ergebnis)` → neue Stärke. `ergebnis` aus Sicht des Kindes: `'sieg' | 'remis' | 'niederlage'` (oder
  `1 | 0.5 | 0`). Zwei Siege nacheinander: eine Stufe stärker. Zwei Niederlagen nacheinander: eine Stufe schwächer. Den
  ersten Sieg trägt die Stärke selbst als +0,25 mit (die erste Niederlage als −0,25), darum genügt es, nach jeder Partie
  `staerke = anpassen(staerke, ergebnis)` zu speichern; `zug` rundet, die Anzeige rundet ebenso. Statt eines
  Ergebnisses darf auch die Liste der Partien seit der letzten Änderung kommen.
- `einschaetzen(fen)`: jeder legale Zug mit dem, was er am Brett bedeutet (Gewinn, Verlust nach Abtausch, Schach, Matt).
  `geschenkt(fen, uci)`: verschenkt der Zug vermeidbar eine Figur (siehe unten)? Beides für Tests und das Turnier.
- `warnung(fen, uci, {gedaechtnis})` → `null` oder `{art, felder, text: {k8, k5}}`, bevor der Zug des Kindes ausgeführt
  wird (siehe „Warnung“). `gedaechtnis` ist ein eigenes leeres Objekt je Partie für das Kind (nicht das des Gegners).

## Aufbau

**Stärke 1 bis 5: ein Kind am Brett.** Für jeden legalen Zug rechnet das Modul eine Halbzugtiefe: was geschlagen
wird, und was der Gegner danach mit dem billigsten Abtausch auf jedem Feld gewinnt (Abtauschfolge mit Röntgen). Das ist
die Wirklichkeit. Das Kind sieht davon nur einen Teil, je nach Stärke und bei jedem Zug neu ausgewürfelt:

| Stärke | sieht Schlag | prüft Deckung des Zielfelds | prüft, ob etwas anderes hängt | sieht Matt in 1 | prüft Matt des Gegners | Streuung |
|---|---|---|---|---|---|---|
| 1 | 35 % | nie | nie | 20 % | nie | 3,5 Bauern |
| 2 | 75 % | 15 % | 10 % | 70 % | 10 % | 1,3 |
| 3 | 90 % | 55 % | 55 % | 85 % | 35 % | 0,8 |
| 4 | immer | 80 % | 80 % | 95 % | 70 % | 0,5 |
| 5 | immer | 92 % | 92 % | immer | 85 % | 0,4 |

Dazu kommen Vorlieben wie bei Kindern: Schach geben, Figuren angreifen, Leichtfiguren und früh auch die Dame
herausziehen; ab Stärke 3 zur Mitte statt an den Rand und meist rochieren. Mit klarem Vorsprung engt er den König ein
(Fluchtfelder, Rand, eigener König heran), schiebt Freibauern und meidet das Patt, so gut er es auf seiner Stufe sieht;
ab fünf Bauern Vorsprung streut er nur noch 40 % so stark.
Alle Werte stehen in `KIND` am Anfang des Moduls.

**Stärke 6 bis 8: Kandidaten der Engine.** `rechne` liefert sechs, sechs und fünf Kandidaten mit Tiefe 2, 3 und 5. Er
wählt mit Streuung (0,9, 0,7 und 0,5 Bauern) unter denen, die höchstens 400, 300 oder 220 Hundertstel unter dem besten
liegen, mit leichter Vorliebe für Schach, Angriff und Entwicklung. Mit 45, 30 oder 18 % zieht er stattdessen wie ein
Kind der Stärke 5. Die Engine wird nicht gedrosselt (`UCI_LimitStrength` bleibt aus); schwach machen sie die geringe
Tiefe, die Streuung und die Kinderzüge. Eine erste Fassung mit Tiefe 4 bis 8 war viel zu stark (Stärke 8 verlor im
Mittel nur 13 Hundertstel je Zug, so spielt kein Anfänger).

**Geschenkt** heißt: Der Zug kostet mindestens zwei Bauerneinheiten (eine Leichtfigur gegen höchstens einen Bauern), und
ein anderer Zug hätte mindestens zwei Einheiten weniger gekostet. Was ein Zug kostet, rechnet das Modul auf zwei Arten
und nimmt das Schlimmere: nach dem Abtausch auf jedem Feld, und nach der besten Antwort des Gegners (Gabel, Fesselung,
Abzug, Schach, nach dem nur ein teurer Zug bleibt; im Schach werden alle eigenen Antworten ausgerechnet). Ein Verlust,
der sich nicht mehr vermeiden lässt, ist kein Geschenk. Ist gerade kein Geschenk erlaubt, nimmt der Gegner den ersten
Zug seiner Wunschliste, der keines ist. Tiefere Kombinationen (Matt in drei, ein Bauer läuft durch) sieht diese Rechnung
nicht; die Messung unten zählt sie mit.

Für die Geschwindigkeit nutzt die Rechnung über zwei Halbzüge die inneren Zuglisten von chess.js (`_moves`,
`_makeMove`, `_undoMove`); `moves({verbose: true})` baut für jeden Zug zwei FEN und war zwanzigmal langsamer. Die Datei
`chess.js` liegt fest im Repository; wer sie erneuert, prüft das mit `tests/kg-gegner.test.mjs`.

## Turnier der Stärken

`node tests/kg-turnier.mjs --partien 200 --aus tests/kg-turnier-ergebnis.mjs` (vorab, acht Arbeiter, Stockfish mit
einem Faden je Arbeiter und `nice -n 15`; das Gate liest nur das Ergebnis). Je Paar 200 Partien, jede Seite 100-mal
mit Weiß, höchstens 300 Halbzüge, danach remis; keine Wertung nach Material. Gezählt werden echte Siege. „Geschenke“
und „Verstöße“ nach der Rechnung des Moduls (`geschenkt`).

Stand 2026-12-29. Verstöße gegen die Geschenkregel: 0.

| Paar | Siege | Remis | Niederlagen | Sieg | Punkte | Ø Halbzüge | Rochade (stark / schwach) | Geschenke je Zug (stark / schwach) |
|---|---|---|---|---|---|---|---|---|
| 2 gegen 1 | 142 | 58 | 0 | 71,0 % | 85,5 % | 142 | 10,0 % / 7,0 % | 0,112 / 0,097 |
| 3 gegen 2 | 155 | 34 | 11 | 77,5 % | 86,0 % | 122 | 61,0 % / 6,0 % | 0,081 / 0,092 |
| 4 gegen 3 | 151 | 40 | 9 | 75,5 % | 85,5 % | 113 | 80,0 % / 59,0 % | 0,066 / 0,087 |
| 5 gegen 4 | 147 | 28 | 25 | 73,5 % | 80,5 % | 120 | 92,0 % / 83,0 % | 0,054 / 0,074 |
| 6 gegen 5 | 149 | 25 | 26 | 74,5 % | 80,7 % | 123 | 88,0 % / 83,0 % | 0,056 / 0,068 |
| 7 gegen 6 | 134 | 28 | 38 | 67,0 % | 74,0 % | 127 | 86,0 % / 78,0 % | 0,058 / 0,069 |
| 8 gegen 7 | 161 | 13 | 26 | 80,5 % | 83,8 % | 111 | 84,0 % / 73,0 % | 0,059 / 0,069 |

- Jede Stärke gewinnt zwei Drittel bis vier Fünftel ihrer Partien gegen die nächstschwächere (Ziel: mindestens 60 %).
- Ab Stärke 3 rochiert er in mehr als der Hälfte der Partien, ab Stärke 4 in drei von vier bis neun von zehn.
- Remis entstehen unten vor allem durch Patt und abgetauschtes Material, wie bei Kindern.
- Antwortzeit ohne Engine (Stärke 1 bis 5) in Node auf dem PC: im Mittel 5 bis 10 ms, selten bis etwa 70 ms; der Test
  verlangt unter einer Sekunde. Ein Handy kann zehnmal langsamer sein; das prüft KZ.7 im Browser (390×800).

## Unabhängige Messung mit Stockfish

`node tests/kg-turnier.mjs --messung 40 --aus tests/kg-messung-ergebnis.mjs`. Jede Stärke spielt 40 Partien gegen
Stärke 4 (Farben im Wechsel). Ein zweiter Stockfish bewertet jede Stellung mit Tiefe 10. Verlust eines Zugs = Bewertung
davor minus Bewertung danach, jede auf ±1000 Hundertstel begrenzt. Gezählt werden nur Züge, solange die Partie offen ist
(Bewertung davor höchstens ±500): Im verlorenen Stand kostet sonst nichts mehr etwas, und die schwachen Stufen sähen
besser aus, als sie sind. Grober Fehler ab 300. Geschenk nach der Engine: mindestens 200 Verlust, und nach dem Zug und
den ersten Halbzügen der Hauptvariante (bis zum eigenen Zurückschlagen) fehlen mindestens zwei Bauerneinheiten; eine
verpasste Chance zählt dort nicht. Doppelgeschenk: zwei davon in vier eigenen Zügen.

Stand 2026-12-29, Tiefe 10.

| Stärke | gemessene Züge | mittlerer Verlust | Median | grobe Fehler je Zug | Geschenke je Zug | Doppelgeschenke (Partien) |
|---|---|---|---|---|---|---|
| 1 | 377 | 224 | 128 | 0,255 | 0,095 | 2 (2) |
| 2 | 538 | 193 | 122 | 0,210 | 0,087 | 5 (4) |
| 3 | 694 | 173 | 92 | 0,167 | 0,102 | 8 (6) |
| 4 | 712 | 147 | 68 | 0,143 | 0,074 | 7 (4) |
| 5 | 1036 | 133 | 64 | 0,114 | 0,041 | 6 (4) |
| 6 | 667 | 67 | 31 | 0,031 | 0,012 | 0 (0) |
| 7 | 450 | 53 | 31 | 0,016 | 0,002 | 0 (0) |
| 8 | 372 | 42 | 23 | 0,013 | 0,005 | 0 (0) |

- Der mittlere Verlust fällt von 224 (Stärke 1) über 147 (4) auf 42 (8), die groben Fehler von einem in vier Zügen auf
  einen in achtzig. Stärke 8 übersieht also noch Figuren, aber selten; das ist als „etwa Vereinsanfänger“ gemeint. Eine
  Zuordnung zu einer Wertungszahl ist das nicht.
- Die Stufen 1 bis 5 liegen dicht beieinander und verlieren deutlich mehr als 6 bis 8: Bis 5 entscheidet, was das Kind sieht, ab 6 die
  Engine mit Streuung. Der Sprung zwischen 5 und 6 ist der größte, im Turnier gewinnt 6 trotzdem nur drei von vier.
- Doppelgeschenke nach der Engine gibt es bis Stärke 5 in wenigen Partien (siehe Tabelle). Eine Durchsicht von 42
  Partien (Stärke 3 bis 5, je 14 gegen Stärke 4) fand fünf solche Stellen. Alle hatten eine tiefere Ursache, die eine
  Rechnung über zwei Halbzüge nicht sieht: zweimal ein durchlaufender Bauer, einmal ein Mattnetz um den König, zweimal
  eine Drohung, bei der das Ausweichen erst nach mehreren Zügen etwas kostet. Beispiel: Nach
  `r3q2r/p1p2p1p/b1pkp2p/4N3/3PP3/P1P5/P5PP/R2QK2R w KQ - 0 13` greift Da4 den Läufer a6 an. Er könnte weg, aber dann
  folgt Db4+ mit Mattangriff; also bleibt der Läufer stehen und fällt. Eine Lücke in der Rechnung über einen oder zwei
  Halbzüge (etwa eine übersehene Fesselung) war nicht darunter. Im Turnier zählt die Rechnung des Moduls keinen Verstoß.

Die Messung lief mit dem großen Stockfish auf dem PC. In der App rechnet `analyse()` mit der Engine, die gerade aktiv ist
(oft die kleine); bei so geringer Tiefe unterscheiden sie sich wenig, die Abstände bei Stärke 6 bis 8 können sich
dort aber etwas verschieben.

## Warnung (KG.2)

Die App fragt vor jedem Zug des Kindes `warnung(fen, uci, {gedaechtnis})`. Gewarnt wird nur vor drei groben Fehlern, und
nur, wenn ein anderer Zug sie vermeidet:

| `art` | wann | `felder` |
|---|---|---|
| `matt` | Danach setzt der Gegner in einem Zug matt; ein anderer Zug verhindert das. | Mattfeld, eigener König |
| `dame` | Danach gewinnt der Gegner durch einen legalen Schlag die Dame (mindestens zwei Einheiten nach Abtausch). | Dame, Angreifer |
| `figur` | Ebenso für Turm, Läufer oder Springer, die neu eingestellt sind oder angegriffen stehen bleiben. | Figur, Angreifer |

Für `dame` und `figur` muss der Zug netto mindestens zwei Einheiten kosten (ein gleicher Tausch oder ein Schlag, der
mehr gewinnt, schweigt), und ein anderer Zug, der kein Matt zulässt, kostet zwei Einheiten weniger. Gerechnet wird nur
ein Halbzug weit: Gabeln, Fesselungen und Abzüge bleiben stumm, damit kein Text etwas behauptet, was am Brett nicht zu
sehen ist (`geschenkt` sieht zwei Halbzüge weit und meldet mehr). Ein Angriff durch eine gefesselte Figur zählt nicht,
ebenso ein Schlag, nach dem das Kind selbst in einem Zug mattsetzt (Opfer statt Fehler). Bauern lösen keine Warnung aus.

Der Text nennt den Grund, nie den besseren Zug, und keine Felder; die zeigt `felder` am Brett. Angreifer und „kleinere
Figur“ kommen nur aus legalen Schlägen, eine gefesselte Figur wird nie genannt. Höchstens drei Warnungen
je Partie: Das Gedächtnis zählt nur ausgesprochene Warnungen. Dieselbe Frage (gleiche Stellung, gleicher Zug) bekommt
dieselbe Antwort und zählt nicht neu; zieht das Kind nach der Warnung trotzdem, führt die App den Zug ohne neue Frage
aus. Ohne Gedächtnis gibt es keine Grenze. Rechenzeit in Node etwa 15 ms je Frage.

## Feste Sätze

Der Gegner spricht nicht. Die Warnung hat 21 feste Sätze, alle höchstens zwölf Wörter:

- `k8`, Matt (1): „Achtung! Dann kann dich dein Gegner sofort mattsetzen.“
- `k8`, nicht gedeckt (4, je Springer, Läufer, Turm, Dame): „Achtung! Dein Läufer ist nicht gedeckt. Er kann geschlagen
  werden.“
- `k8`, kleinere Figur greift an (7: Bauer gegen Springer, Läufer, Turm, Dame; kleinere Figur gegen Turm, Dame; Turm
  gegen Dame): „Achtung! Ein Bauer kann deinen Turm schlagen.“, „Achtung! Eine kleinere Figur kann deine Dame
  schlagen.“, „Achtung! Ein Turm kann deine Dame schlagen.“
- `k8`, sonst (4; gedeckt, aber nach dem Abtausch verloren, auch über Batterien oder gefesselte Verteidiger):
  „Achtung! Dein Turm ist nicht sicher. Er kann verloren gehen.“
- `k5`, Matt (1): „Halt! Pass auf deinen König auf.“ – sonst (4): „Halt! Dein Springer ist in Gefahr.“
