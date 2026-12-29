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
- `anpassen(staerke, ergebnisse)` → neue Stärke. `ergebnisse` sind die Partien seit der letzten Änderung aus Sicht des
  Kindes (`'sieg' | 'remis' | 'niederlage'` oder `1 | 0.5 | 0`), die letzte zuletzt. Zwei Siege nacheinander: eine Stufe
  stärker. Zwei Niederlagen nacheinander: eine Stufe schwächer. Nach jeder Änderung beginnt die App eine neue Liste.
- `einschaetzen(fen)`: jeder legale Zug mit dem, was er am Brett bedeutet (Gewinn, Verlust nach Abtausch, Schach, Matt,
  `geschenkt`). Für Tests, das Turnier und später die Warnung.

## Aufbau

**Stärke 1 bis 5: ein Kind am Brett.** Für jeden legalen Zug rechnet das Modul eine Halbzugtiefe: was geschlagen
wird, und was der Gegner danach mit dem billigsten Abtausch auf jedem Feld gewinnt (Abtauschfolge mit Röntgen). Das ist
die Wirklichkeit. Das Kind sieht davon nur einen Teil, je nach Stärke und bei jedem Zug neu ausgewürfelt:

| Stärke | sieht Schlag | prüft Deckung des Zielfelds | prüft, ob etwas anderes hängt | sieht Matt in 1 | prüft Matt des Gegners | Streuung |
|---|---|---|---|---|---|---|
| 1 | 40 % | nie | nie | 30 % | nie | 3 Bauern |
| 2 | 70 % | 15 % | 10 % | 60 % | 10 % | 1,3 |
| 3 | 85 % | 50 % | 50 % | 75 % | 35 % | 0,9 |
| 4 | 95 % | 75 % | 75 % | 90 % | 60 % | 0,6 |
| 5 | immer | 92 % | 92 % | immer | 85 % | 0,4 |

Dazu kommen Vorlieben wie bei Kindern: Schach geben, Figuren angreifen, Leichtfiguren und früh auch die Dame
herausziehen; ab Stärke 3 zur Mitte statt an den Rand und meist rochieren. Mit klarem Vorsprung engt er den König ein
(Fluchtfelder, Rand, eigener König heran), schiebt Freibauern und meidet das Patt, so gut er es auf seiner Stufe sieht.
Alle Werte stehen in `KIND` am Anfang des Moduls.

**Stärke 6 bis 8: Kandidaten der Engine.** `rechne` liefert vier oder fünf Kandidaten (Tiefe 4, 6, 8). Er wählt mit
Streuung unter denen, die höchstens 300, 200 oder 120 Hundertstel unter dem besten liegen, mit leichter Vorliebe für
Schach, Angriff und Entwicklung. Mit 15, 7 oder 2 % zieht er stattdessen wie ein Kind der Stärke 5. Die Engine wird
nicht gedrosselt (`UCI_LimitStrength` bleibt aus).

**Geschenkt** heißt: Der Zug verliert nach dem Abtausch mindestens zwei Bauerneinheiten (eine Leichtfigur gegen höchstens
einen Bauern), und ein anderer Zug hätte mindestens zwei Einheiten weniger gekostet. Ein Verlust, der sich nicht mehr
vermeiden lässt, ist kein Geschenk. Ab Stärke 6 zählen auch echte Opfer der Engine mit, weil eine Halbzugtiefe sie
nicht von Geschenken unterscheidet.

## Turnier der Stärken

`node tests/kg-turnier.mjs --partien 200 --aus tests/kg-turnier-ergebnis.mjs` (vorab, acht Arbeiter, Stockfish mit
einem Faden je Arbeiter und `nice -n 15`; das Gate liest nur das Ergebnis). Je Paar 200 Partien, jede Seite 100-mal
mit Weiß, höchstens 300 Halbzüge, danach remis; keine Wertung nach Material. Gezählt werden echte Siege.

Stand 2026-12-29, Rechenzeit gut 6 Minuten. Keine Partie verletzt die Geschenkregel.

| Paar | Siege | Remis | Niederlagen | Sieg | Punkte | Ø Halbzüge | Rochade (stark / schwach) | Geschenke je Zug (stark / schwach) |
|---|---|---|---|---|---|---|---|---|
| 2 gegen 1 | 141 | 52 | 7 | 70,5 % | 83,5 % | 132 | 10,0 % / 4,0 % | 0,098 / 0,079 |
| 3 gegen 2 | 140 | 48 | 12 | 70,0 % | 82,0 % | 126 | 56,0 % / 7,0 % | 0,070 / 0,075 |
| 4 gegen 3 | 157 | 30 | 13 | 78,5 % | 86,0 % | 110 | 79,0 % / 53,0 % | 0,051 / 0,069 |
| 5 gegen 4 | 169 | 15 | 16 | 84,5 % | 88,2 % | 100 | 91,0 % / 70,0 % | 0,026 / 0,058 |
| 6 gegen 5 | 189 | 9 | 2 | 94,5 % | 96,8 % | 74 | 81,0 % / 77,0 % | 0,028 / 0,033 |
| 7 gegen 6 | 143 | 24 | 33 | 71,5 % | 77,5 % | 113 | 90,0 % / 81,0 % | 0,028 / 0,036 |
| 8 gegen 7 | 164 | 23 | 13 | 82,0 % | 87,7 % | 110 | 96,0 % / 89,0 % | 0,025 / 0,033 |

- Jede Stärke gewinnt 70 bis 95 % ihrer Partien gegen die nächstschwächere (Ziel: mindestens 60 %).
- Ab Stärke 3 rochiert er in mehr als der Hälfte der Partien, ab Stärke 4 in drei von vier.
- Die Geschenke je Zug fallen von etwa 0,09 (Stärke 2) über 0,07 (3) und 0,055 (4) auf 0,03 (5) und 0,025 (8).
  Stärke 1 verschenkt etwas weniger als Stärke 2, weil sie Schläge oft gar nicht sieht und darum seltener eine gedeckte
  Figur schlägt; sie verliert ihre Partien durch Züge ohne Sinn, nicht durch Geschenke.
- Remis entstehen unten vor allem durch Patt und abgetauschtes Material, wie bei Kindern.

Antwortzeit ohne Engine (Stärke 1 bis 5): etwa 5 bis 20 ms je Zug in Node, der Test verlangt unter einer Sekunde.
