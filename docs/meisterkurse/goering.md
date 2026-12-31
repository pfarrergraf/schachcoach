# Göring-Gambit – Blatt „wenn er a, dann du b“ (GG.5)

1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3, Weiß, ECO C44. Kurs `kurse/e-goering.json` (Stand `entwurf`), Übungskapitel `kapitel/goering.js`,
Üben und Meistern `kapitel/goering-stand.js`, Baum `kurse/plan/goering.json`. Alle Werte in diesem Blatt stammen aus dem Baum und sind
mit Stockfish gerechnet; die Tabellen weiter unten schreibt `node tools/goering-blatt.mjs` aus dem Plan, `tests/goering-blatt.test.mjs`
prüft, dass sie zum Plan passen.

**Ehrlich vorweg.** Das Gambit ist nicht belegt besser als andere Eröffnungen. Im Eröffnungsvergleich des Eigentümers brachte es
+1,39 Punkte je 100 Partien, der Bereich reicht aber von −1,32 bis +4,69. Bei bestem Spiel beider Seiten bekommt Weiß für den Bauern
Zeit und offene Linien, aber keinen Vorteil: Die Rechnung steht nach 4…dxc3 5.Sxc3 bei −0,08 und gegen die ruhigen Verteidigungen zwischen
0,00 und −0,24. Gewonnen wird, wenn Schwarz eine der Fallen unten übersieht, und das passiert im Band 1200 bis 1499 oft (7…Se4 nach
6…Sf6 7.e5 spielt fast jeder Dritte). Nie „immer gewonnen“ sagen.

## Die Idee

Weiß gibt einen Bauern und bekommt dafür Zeit: Springer c3, Läufer c4 und Rochade stehen, bevor Schwarz fertig ist, und die Linien
zum schwarzen König sind offen. Das Ziel ist f7, das nur der König deckt. Gegen eine ruhige, saubere Entwicklung reicht das nur zum
Ausgleich; dann spielt Weiß um Raum und aktive Figuren und hat keinen Bauern mehr zurück (Pläne unten).

## Sieben Angriffsmuster

Der Kurs gliedert nicht nach Varianten, sondern nach wenigen Mustern, die in vielen Ästen wiederkehren. Gezählt sind die Weißknoten im Baum,
an denen der Zug des Baums das Muster ist (die Kennungen sind die aus `MUSTER` in `kapitel/goering-stand.js`).

| Muster | Kennung | Weißknoten | Wo es wiederkehrt (Beispiele) |
|---|---|---|---|
| Läufer nach c4 | `lc4` | 12 | gegen 5…Lb4, Sf6, d6, Lc5, Sge7; mit 5.Lc4 sofort |
| Dame nach b3 (f7 und b7 zugleich) | `db3` | 31 | gegen 5…d6, Sf6, Lc5, Lb4, g6; nach 4…d5 im Endspiel; nach 4…Sf6 5.e5 |
| Springer nach g5 | `sg5` | 19 | gegen 5…Lb4 7…Sge7 und 7…d6, gegen 5…d6, Lc5, Sf6; im Zwei-Bauern-Ast |
| Damenschach auf a4 gegen einen losen Springer | `da4` | 8 | gegen 5…d6 6.Lc4 Le6 (Sd4 und Da4+), gegen 5…Sge7, im Zwei-Bauern-Ast |
| Stoß e5 gegen Sf6 | `e5` | 23 | gegen 5…Lb4 6.Lc4 Sf6, gegen 5…Sf6, gegen 4…Sf6, 4…d6, 4…Lc5 |
| Opfer auf f7 | `lxf7` | 10 | gegen 6…Sf6 7.e5 Sg4, gegen 5…Lc5 mit Sf6, im Zwei-Bauern-Ast mit 5…Lc5 |
| Turm auf die e-Linie | `te1` | 21 | nach der Rochade gegen 5…Lb4, im Zwei-Bauern-Ast, gegen 4…Sf6 5.e5 |

## Was die Rechnung zum Vorbild ergänzt

Das Vorbild (siehe Quellen) zeigt vor allem, wie Weiß gewinnt. Diese Antworten von Schwarz halten, sie stehen im Baum, in der Übung und
zählen fürs Meistern:

- **8…d5!** nach 5…Lb4 6.Lc4 Lxc3+ 7.bxc3 Sf6 8.e5: die kritische Antwort, +0,27 (Tiefe 30); 8…De7 und 8…Sg4 stehen dagegen bei
  etwa +2,1. Der Baum spielt deshalb 8.La3 (+0,59, Tiefe 24) statt 8.e5 (+0,33, 2,8 Punkte Verlust, also noch gesund).
- **9…Sd8** nach 5…d6 6.Lc4 Le6 7.Lxe6 fxe6 8.Db3 Dc8 9.Sg5: deckt e6 und f7, +0,23. Erst nach 9…Sd4 10.Da4+ Sc6 11.Sb5 muss der
  König mit 11…Ke7 helfen; 11…a6 verliert (Falle `db3-f7`).
- **7…Dd7** nach 5…d6 6.Lc4 Lg4 7.Db3: +0,53; 7…Lxf3 verliert sofort (8.Lxf7+ Ke7 9.De6 matt).
- **4…d5**, die wichtigste Ablehnung: 5.exd5 Dxd5 6.cxd4 steht bei 0,00 (Tiefe 30), Plan `abgelehnt-d5`.
- **5…Lc5** mit 6.Lc4 d6 7.0-0 Sf6, die ruhige Verteidigung: 0,00 (Tiefe 30), Plan `ruhig-lc5`. Dazu 5…d6 6.Lc4 Sf6 7.0-0 mit −0,24,
  Plan `ruhig-d6`.

## Das Blatt

<!-- blatt:anfang (erzeugt von tools/goering-blatt.mjs, nicht von Hand ändern) -->

27 Weggabelungen von Schwarz, in der Reihenfolge des Baums. „Anteil“ ist der Anteil der Antwort in der ersten Quelle mit n ≥ 100, die den Zug führt
(1200–1499 = `human.json`, roh = Rohpartien, Elite = `elite.json`), sonst kein Anteil. „Du spielst“ ist der Weg des Baums bis zur nächsten
Weggabelung (höchstens 8 Halbzüge), „Wert“ die Rechnung nach deinem ersten Zug (Sicht Weiß, Tiefe in Klammern). „Auch gut“ nennt bis zu zwei
weitere gesunde Züge für Weiß mit höchstens 2 Punkten Verlust; jeder gesunde Zug (unter 5 Punkten) zählt beim Üben als richtig.
Die Züge von Schwarz im Weg sind die häufigsten Antworten (sonst die von Stockfish), nicht immer die besten; „Muster“ nennt die Angriffsmuster von Weiß im Weg.

#### Nach 4.c3

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 4…dxc3 | 77 % (1200–1499, n=2080) | 5.Sxc3 | −0,08 (30) | weiter unter „Nach 4.c3 dxc3 5.Sxc3“; der Baum rechnet auch 5.Lc4 (−0,07, 30), weiter unter „Nach 4.c3 dxc3 5.Lc4“ |
| 4…d3 | 4,6 % (roh, n=883) | 5.Lxd3 a5 6.Sbd2 Lc5 7.e5 d5 8.exd6 Sge7 … | +0,64 (24) | Muster: Stoß e5 |
| 4…Sf6 | 5,9 % (1200–1499, n=2080) | 5.e5 | −0,06 (30) | weiter unter „Nach 4.c3 Sf6 5.e5“; auch gut: Ld3 (0,9); Muster: Stoß e5 |
| 4…Lc5 | 5,9 % (1200–1499, n=2080) | 5.cxd4 | +0,95 (30) | weiter unter „Nach 4.c3 Lc5 5.cxd4“ |
| 4…d5 | 3,1 % (1200–1499, n=2080) | 5.exd5 Dxd5 6.cxd4 Lb4+ 7.Sc3 Lg4 8.Le2 Lxf3 … | +0,05 (24) |  |
| 4…d6 | 3,6 % (1200–1499, n=2080) | 5.cxd4 | +1,01 (30) | weiter unter „Nach 4.c3 d6 5.cxd4“ |
| 4…Sge7 | 0,4 % (roh, n=883) | 5.Lc4 d5 6.exd5 Sxd5 7.O-O Le7 8.Sxd4 Se5 … | +0,06 (30) | auch gut: Sxd4 (0,4), Le2 (1,1); Muster: Läufer c4 |
| 4…De7 | 0,8 % (roh, n=883) | 5.Ld3 Sf6 6.O-O dxc3 7.e5 Sd5 8.Le4 cxb2 … | +1,05 (24) | Muster: Stoß e5 |

#### Nach 4.c3 dxc3 5.Sxc3

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 5…Lb4 | 45 % (1200–1499, n=1056) | 6.Lc4 | −0,11 (30) | weiter unter „Nach 4.c3 dxc3 5.Sxc3 Lb4 6.Lc4“; auch gut: Ld3 (0,6), Lb5 (1,0); Muster: Läufer c4 |
| 5…Sf6 | 20 % (1200–1499, n=1056) | 6.Lc4 | −0,12 (30) | weiter unter „Nach 4.c3 dxc3 5.Sxc3 Sf6 6.Lc4“; auch gut: e5 (0,0); Muster: Läufer c4 |
| 5…d6 | 18 % (1200–1499, n=1056) | 6.Lc4 | −0,11 (30) | weiter unter „Nach 4.c3 dxc3 5.Sxc3 d6 6.Lc4“; auch gut: Lb5 (0,0), Db3 (0,1); Muster: Läufer c4 |
| 5…Lc5 | 9,3 % (1200–1499, n=1056) | 6.Lc4 | −0,17 (30) | weiter unter „Nach 4.c3 dxc3 5.Sxc3 Lc5 6.Lc4“; Muster: Läufer c4 |
| 5…Sge7 | 1,0 % (roh, n=408) | 6.Lc4 Sg6 7.Dd5 De7 8.Le3 d6 9.O-O Sge5 … | +0,66 (24) | auch gut: Db3 (1,1), Le3 (1,3); Muster: Läufer c4 |
| 5…g6 | 1,2 % (roh, n=408) | 6.h4 d6 7.Db3 Lg7 8.h5 gxh5 9.Lg5 Sge7 … | +0,60 (24) | auch gut: Dc2 (0,7), Lc4 (0,8); Muster: Dame b3 |

#### Nach 4.c3 dxc3 5.Sxc3 Lb4 6.Lc4

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…Lxc3+ | 30 % (1200–1499, n=490) | 7.bxc3 | −0,03 (30) | weiter unter „Nach 4.c3 dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3“ |
| 6…Sf6 | 28 % (1200–1499, n=490) | 7.e5 | +0,07 (30) | weiter unter „Nach 4.c3 dxc3 5.Sxc3 Lb4 6.Lc4 Sf6 7.e5“; Muster: Stoß e5 |
| 6…h6 | 13 % (1200–1499, n=490) | 7.O-O Lxc3 8.bxc3 d6 9.Sd4 Sf6 10.Sxc6 bxc6 … | +0,15 (24) | auch gut: Db3 (0,9) |
| 6…d6 | 10 % (1200–1499, n=490) | 7.O-O Lxc3 8.bxc3 Sf6 9.h3 O-O 10.Te1 h6 … | −0,13 (24) | auch gut: Sg5 (0,0), Db3 (1,7); Muster: Turm e-Linie |
| 6…Sge7 | 8,0 % (1200–1499, n=490) | 7.O-O Lxc3 8.bxc3 O-O 9.Lb3 b6 10.Te1 d6 … | +0,10 (24) | Muster: Turm e-Linie |

#### Nach 4.c3 dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 7…Sf6 | 25 % (1200–1499, n=150) | 8.La3 Sa5 9.Ld3 d6 10.e5 Sd7 11.O-O O-O … | +0,67 (24) | Muster: Stoß e5 |
| 7…d6 | 25 % (1200–1499, n=150) | 8.Sg5 Se5 9.Lb3 h6 10.f4 hxg5 11.fxe5 De7 … | −0,08 (24) | auch gut: La3 (1,2), O-O (1,9); Muster: Springer g5 |
| 7…h6 | 16 % (1200–1499, n=150) | 8.O-O d6 9.Sd4 Sf6 10.Sxc6 bxc6 11.e5 Sd5 … | +0,16 (24) | auch gut: h3 (1,2), La3 (1,8); Muster: Stoß e5 |
| 7…Sge7 | 12 % (1200–1499, n=150) | 8.Sg5 d5 9.exd5 Se5 10.Lb3 O-O 11.O-O h6 … | +0,63 (30) | Muster: Springer g5 |
| 7…De7 | 7,3 % (1200–1499, n=150) | 8.O-O d6 9.La3 Le6 10.Db3 Dd7 11.Lxe6 fxe6 … | +0,49 (24) | Muster: Dame b3 |
| 7…Df6 | 7,3 % (1200–1499, n=150) | 8.O-O Sge7 9.e5 Sxe5 10.Sxe5 Dxe5 11.Te1 Df6 … | +0,67 (24) | Muster: Stoß e5, Turm e-Linie |

#### Nach 4.c3 dxc3 5.Sxc3 Lb4 6.Lc4 Sf6 7.e5

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 7…Se4 | 32 % (1200–1499, n=113) | 8.Dd5 De7 9.Dxe4 d6 10.O-O Lxc3 11.bxc3 dxe5 … | +6,67 (30) | **Fehler von Schwarz**, Falle `e5-dd5`: Strafe +6,52 |
| 7…De7 | 27 % (1200–1499, n=113) | 8.O-O Sg4 9.Sd5 Dc5 10.a3 Dxc4 11.axb4 Sxb4 … | +5,31 (24) |  |
| 7…Sg4 | 17 % (1200–1499, n=113) | 8.Lxf7+ Kxf7 9.Sg5+ Ke8 10.Dxg4 d6 11.e6 Df6 … | +1,41 (24) | **Fehler von Schwarz**, Falle `lxf7-sg5`: Strafe +1,68; Muster: Opfer f7, Springer g5 |
| 7…Lxc3+ | 13 % (1200–1499, n=113) | 8.bxc3 d5 9.exf6 dxc4 10.De2+ Le6 11.fxg7 Tg8 … | +0,27 (30) |  |
| 7…d5 | 5,3 % (1200–1499, n=113) | 8.exf6 dxc4 9.Dxd8+ Sxd8 10.fxg7 Tg8 11.Lh6 f6 … | 0,00 (30) |  |

#### Nach 4.c3 dxc3 5.Sxc3 Sf6 6.Lc4

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…Lb4 | 40 % (1200–1499, n=239) | 7.e5 | +0,07 (30) | weiter unter „Nach 4.c3 dxc3 5.Sxc3 Lb4 6.Lc4 Sf6 7.e5“; Muster: Stoß e5 |
| 6…Lc5 | 28 % (1200–1499, n=239) | 7.e5 Sg4 8.Lxf7+ Kxf7 9.Dd5+ Kf8 10.Dxc5+ d6 … | +1,09 (30) | Muster: Stoß e5, Opfer f7 |
| 6…d6 | 15 % (1200–1499, n=239) | 7.O-O Le7 8.h3 O-O 9.Le3 Se5 10.Lb3 c6 … | −0,24 (30) | auch gut: Db3 (0,0), Lb3 (1,7) |
| 6…h6 | 6,3 % (1200–1499, n=239) | 7.Db3 De7 8.O-O Sa5 9.Db5 Sxc4 10.Dxc4 c6 … | +1,26 (24) | Muster: Dame b3 |
| 6…Le7 | 5,0 % (1200–1499, n=239) | 7.e5 Sg4 8.Dd5 O-O 9.h3 Sh6 10.Lxh6 gxh6 … | +1,72 (24) | **Fehler von Schwarz**, Falle `e5-dd5`: Strafe +1,75; Muster: Stoß e5 |

#### Nach 4.c3 dxc3 5.Sxc3 d6 6.Lc4

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…Sf6 | 25 % (1200–1499, n=305) | 7.O-O Le7 8.h3 O-O 9.Le3 Se5 10.Lb3 c6 … | −0,24 (30) | auch gut: Db3 (0,0), Lb3 (1,7) |
| 6…Lg4 | 24 % (1200–1499, n=305) | 7.Db3 Dd7 8.Sg5 Sh6 9.h3 Sa5 10.Lxf7+ Sxf7 … | +0,59 (24) | auch gut: O-O (1,4), h3 (2,0); Muster: Dame b3, Springer g5, Opfer f7 |
| 6…Le6 | 24 % (1200–1499, n=305) | 7.Lxe6 fxe6 8.Db3 Dd7 9.Dxb7 Tb8 10.Da6 Le7 … | +0,28 (24) | Muster: Dame b3 |
| 6…h6 | 12 % (1200–1499, n=305) | 7.b4 Sf6 8.Db3 Le6 9.Lxe6 fxe6 10.O-O De7 … | +0,48 (24) | Muster: Dame b3 |
| 6…Le7 | 8,2 % (1200–1499, n=305) | 7.Db3 Sa5 8.Lxf7+ Kf8 9.Da4 Kxf7 10.Dxa5 Sf6 … | +1,58 (30) | **Fehler von Schwarz**, Falle `db3-f7`: Strafe +1,26; Muster: Dame b3, Opfer f7, Damenschach a4 |

#### Nach 4.c3 dxc3 5.Sxc3 Lc5 6.Lc4

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…d6 | 35 % (1200–1499, n=249) | 7.O-O | −0,10 (30) | weiter unter „Nach 4.c3 dxc3 5.Sxc3 Lc5 6.Lc4 d6 7.O-O“; auch gut: Db3 (1,7) |
| 6…Sf6 | 30 % (1200–1499, n=249) | 7.e5 Sg4 8.Lxf7+ Kxf7 9.Dd5+ Kf8 10.Dxc5+ d6 … | +1,09 (30) | **Fehler von Schwarz**, Falle `lxf7-sg5`: Strafe +1,17; Muster: Stoß e5, Opfer f7 |
| 6…Sge7 | 12 % (1200–1499, n=249) | 7.Sg5 d5 8.exd5 Se5 9.Sge4 O-O 10.Lb3 Lb6 … | +0,20 (30) | Muster: Springer g5 |
| 6…h6 | 10 % (1200–1499, n=249) | 7.Lxf7+ Kxf7 8.Dd5+ Ke8 9.Dxc5 d6 10.Dc4 Sge7 … | +1,36 (24) | Muster: Opfer f7 |

#### Nach 4.c3 dxc3 5.Sxc3 Lc5 6.Lc4 d6 7.O-O

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 7…Sf6 | kein Anteil (n=4) | 8.Lg5 h6 9.Lxf6 Dxf6 10.Sd5 Dd8 11.b4 Lb6 … | 0,00 (30) | auch gut: Sd5 (1,2) |
| 7…Le6 | kein Anteil (n=4) | 8.Lxe6 fxe6 9.Db3 Dd7 10.Dxb7 Tb8 11.Da6 Sf6 … | −0,05 (24) | auch gut: Lg5 (0,7), Sd5 (0,8); Muster: Dame b3 |

#### Nach 4.c3 dxc3 5.Lc4

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 5…cxb2 | 32 % (1200–1499, n=1033) | 6.Lxb2 | −0,04 (30) | weiter unter „Nach 4.c3 dxc3 5.Lc4 cxb2 6.Lxb2“ |
| 5…Sf6 | 15 % (1200–1499, n=1033) | 6.Sxc3 | −0,12 (30) | weiter unter „Nach 4.c3 dxc3 5.Sxc3 Sf6 6.Lc4“; auch gut: O-O (0,6) |
| 5…h6 | 13 % (1200–1499, n=1033) | 6.Db3 Df6 7.Sxc3 Sa5 8.Da4 Sxc4 9.Dxc4 c6 … | +0,38 (30) | Muster: Dame b3, Damenschach a4 |
| 5…d6 | 12 % (1200–1499, n=1033) | 6.O-O | −0,10 (30) | weiter unter „Nach 4.c3 dxc3 5.Lc4 d6 6.O-O“; auch gut: Sxc3 (0,5) |
| 5…Lc5 | 8,1 % (1200–1499, n=1033) | 6.Lxf7+ | +1,07 (30) | weiter unter „Nach 4.c3 dxc3 5.Lc4 Lc5 6.Lxf7+“; Muster: Opfer f7 |
| 5…Lb4 | 7,7 % (1200–1499, n=1033) | 6.bxc3 | −0,03 (30) | weiter unter „Nach 4.c3 dxc3 5.Lc4 Lb4 6.bxc3“; auch gut: O-O (0,6), Sxc3 (1,1) |
| 5…De7 | 5,7 % (roh, n=194) | 6.Sxc3 d6 7.O-O Le6 8.Sd5 Dd7 9.Sg5 Sd8 … | +1,60 (24) | auch gut: O-O (0,0); Muster: Springer g5 |

#### Nach 4.c3 dxc3 5.Lc4 cxb2 6.Lxb2

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…Lb4+ | 27 % (1200–1499, n=527) | 7.Sc3 Sf6 8.O-O Lxc3 9.Lxc3 O-O 10.Sg5 h6 … | −0,10 (24) | Muster: Springer g5 |
| 6…d6 | 22 % (1200–1499, n=527) | 7.O-O | 0,00 (30) | weiter unter „Nach 4.c3 dxc3 5.Lc4 cxb2 6.Lxb2 d6 7.O-O“; auch gut: Sa3 (0,0), Sbd2 (0,0) |
| 6…Sf6 | 22 % (1200–1499, n=527) | 7.O-O Le7 8.e5 Sh5 9.Sc3 Sf4 10.Dc1 Se6 … | 0,00 (24) | auch gut: Db3 (2,0); Muster: Stoß e5 |
| 6…f6 | 7,2 % (1200–1499, n=527) | 7.O-O d6 8.a4 Sh6 9.a5 Le7 10.Db3 Se5 … | +1,29 (24) | auch gut: Sc3 (0,0); Muster: Dame b3 |

#### Nach 4.c3 dxc3 5.Lc4 cxb2 6.Lxb2 d6 7.O-O

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 7…Sf6 | 33 % (1200–1499, n=101) | 8.Sg5 Le6 9.Sxe6 fxe6 10.Lxe6 De7 11.Ld5 Se5 … | +3,56 (30) | **Fehler von Schwarz**, Falle `sg5-dh5`: Strafe +2,94; Muster: Springer g5 |
| 7…Lg4 | 30 % (1200–1499, n=101) | 8.Db3 Dd7 9.Sg5 Lh5 10.Lc3 Sd8 11.e5 d5 … | +1,11 (24) | auch gut: Sbd2 (1,0); Muster: Dame b3, Springer g5, Stoß e5 |
| 7…Le6 | 25 % (1200–1499, n=101) | 8.Sbd2 Sf6 9.Lxe6 fxe6 10.Sg5 e5 11.Db3 Dd7 … | 0,00 (30) | auch gut: Sa3 (0,0), Lb3 (0,0); Muster: Springer g5, Dame b3 |

#### Nach 4.c3 dxc3 5.Lc4 d6 6.O-O

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…Sf6 | 26 % (1200–1499, n=109) | 7.Db3 Dd7 8.Sxc3 Sa5 9.Db5 Sxc4 10.Dxc4 Le7 … | −0,08 (30) | auch gut: Sxc3 (1,5); Muster: Dame b3 |
| 6…Lg4 | 22 % (1200–1499, n=109) | 7.Db3 Dd7 8.Sg5 Sh6 9.Ld5 Sd8 10.h3 Lh5 … | +0,36 (24) | auch gut: Sxc3 (0,0); Muster: Dame b3, Springer g5 |
| 6…cxb2 | 17 % (1200–1499, n=109) | 7.Lxb2 | 0,00 (30) | weiter unter „Nach 4.c3 dxc3 5.Lc4 cxb2 6.Lxb2 d6 7.O-O“ |
| 6…Le6 | 15 % (1200–1499, n=109) | 7.Lxe6 fxe6 8.Sxc3 Le7 9.Db3 Dc8 10.Sg5 Lxg5 … | +0,09 (24) | auch gut: Lb3 (1,7); Muster: Dame b3, Springer g5 |
| 6…h6 | 7,3 % (1200–1499, n=109) | 7.b4 Lg4 8.Sxc3 Sf6 9.Db3 Dd7 10.Sd5 Le7 … | +0,21 (30) | auch gut: Sxc3 (0,0), Db3 (0,6); Muster: Dame b3 |
| 6…Le7 | 7,3 % (1200–1499, n=109) | 7.Db3 Sf6 8.Lxf7+ Kf8 9.Lc4 Sxe4 10.Sxc3 Sa5 … | +0,89 (30) | Muster: Dame b3, Opfer f7, Läufer c4 |

#### Nach 4.c3 dxc3 5.Lc4 Lc5 6.Lxf7+

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…Kxf7 | 82 % (1200–1499, n=850) | 7.Dd5+ | +0,81 (30) | weiter unter „Nach 4.c3 dxc3 5.Lc4 Lc5 6.Lxf7+ Kxf7 7.Dd5+“ |
| 6…Kf8 | 17 % (1200–1499, n=850) | 7.Sxc3 d6 8.Lc4 Sf6 9.O-O Lg4 10.h3 Lxf3 … | +2,05 (24) | auch gut: Lb3 (0,0), Lc4 (1,9); Muster: Läufer c4 |

#### Nach 4.c3 dxc3 5.Lc4 Lc5 6.Lxf7+ Kxf7 7.Dd5+

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 7…Ke8 | 82 % (1200–1499, n=685) | 8.Dh5+ | +0,94 (30) | weiter unter „Nach 4.c3 dxc3 5.Lc4 Lc5 6.Lxf7+ Kxf7 7.Dd5+ Ke8 8.Dh5+“ |
| 7…Kf8 | 14 % (1200–1499, n=685) | 8.Dxc5+ De7 9.De3 d5 10.exd5 Sb4 11.O-O Dxe3 … | +0,76 (24) |  |

#### Nach 4.c3 dxc3 5.Lc4 Lc5 6.Lxf7+ Kxf7 7.Dd5+ Ke8 8.Dh5+

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 8…g6 | 88 % (1200–1499, n=444) | 9.Dxc5 d6 10.De3 cxb2 11.Lxb2 Sf6 12.Sc3 Sg4 … | +1,77 (24) |  |
| 8…Kf8 | 10 % (1200–1499, n=444) | 9.Dxc5+ De7 10.De3 d5 11.exd5 Sb4 12.O-O Dxe3 … | +0,76 (24) |  |

#### Nach 4.c3 dxc3 5.Lc4 Lb4 6.bxc3

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…La5 | 45 % (1200–1499, n=286) | 7.O-O Lb6 8.a4 d6 9.Sbd2 Sa5 10.e5 Se7 … | −0,04 (24) | Muster: Stoß e5 |
| 6…Lc5 | 33 % (1200–1499, n=286) | 7.Lxf7+ Kxf7 8.Dd5+ Ke8 9.Dxc5 d6 10.Da3 Sge7 … | +0,62 (24) | Muster: Opfer f7 |
| 6…Le7 | 9,1 % (1200–1499, n=286) | 7.Dd5 Sh6 8.Lxh6 O-O 9.Le3 d6 10.O-O a6 … | +5,89 (30) |  |
| 6…Lxc3+ | 5,6 % (1200–1499, n=286) | 7.Sxc3 Sge7 8.O-O h6 9.Lb2 O-O 10.Sd5 d6 … | +6,49 (24) |  |

#### Nach 4.c3 Sf6 5.e5

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 5…Sd5 | 31 % (1200–1499, n=988) | 6.cxd4 | −0,02 (30) | weiter unter „Nach 4.c3 Sf6 5.e5 Sd5 6.cxd4“; auch gut: Lc4 (0,7), h3 (1,0) |
| 5…Sg4 | 22 % (1200–1499, n=988) | 6.cxd4 | +1,16 (30) | weiter unter „Nach 4.c3 Sf6 5.e5 Sg4 6.cxd4“ |
| 5…De7 | 21 % (1200–1499, n=988) | 6.cxd4 | +0,37 (30) | weiter unter „Nach 4.c3 Sf6 5.e5 De7 6.cxd4“ |
| 5…Se4 | 8,8 % (1200–1499, n=988) | 6.De2 f5 7.exf6 d5 8.Sbd2 Dxf6 9.Sxe4 dxe4 … | +0,14 (30) | auch gut: cxd4 (0,6), Sxd4 (1,1) |
| 5…Sg8 | 7,8 % (1200–1499, n=988) | 6.Lb5 a6 7.La4 dxc3 8.O-O b5 9.Lc2 d6 … | +0,88 (24) | auch gut: cxd4 (0,4) |

#### Nach 4.c3 Sf6 5.e5 Sd5 6.cxd4

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…Lb4+ | 58 % (1200–1499, n=239) | 7.Ld2 | −0,02 (30) | weiter unter „Nach 4.c3 Sf6 5.e5 Sd5 6.cxd4 Lb4+ 7.Ld2“; auch gut: Sbd2 (0,0) |
| 6…d6 | 31 % (1200–1499, n=239) | 7.Lb5 dxe5 8.Sxe5 Lb4+ 9.Ld2 O-O 10.Lxc6 bxc6 … | −0,03 (24) | auch gut: Lc4 (1,3), Le2 (1,8) |
| 6…Le7 | 5,0 % (1200–1499, n=239) | 7.Db3 Sb6 8.d5 Sb8 9.a4 d6 10.e6 fxe6 … | +0,71 (24) | Muster: Dame b3 |

#### Nach 4.c3 Sf6 5.e5 Sd5 6.cxd4 Lb4+ 7.Ld2

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 7…Lxd2+ | 53 % (1200–1499, n=109) | 8.Sbxd2 d6 9.Lb5 O-O 10.O-O Lf5 11.Te1 Sdb4 … | +0,05 (24) | auch gut: Dxd2 (1,1); Muster: Turm e-Linie |
| 7…O-O | 30 % (1200–1499, n=109) | 8.Lxb4 Sdxb4 9.Db3 d6 10.d5 Lf5 11.Sa3 Sxe5 … | +0,17 (24) | auch gut: Db3 (0,6), Sc3 (0,6); Muster: Dame b3 |
| 7…d6 | 8,3 % (1200–1499, n=109) | 8.Lb5 dxe5 9.O-O O-O 10.Lxc6 bxc6 11.dxe5 Te8 … | +0,01 (24) | auch gut: Lxb4 (0,0), Lc4 (0,2) |
| 7…De7 | 6,4 % (1200–1499, n=109) | 8.Sc3 Lxc3 9.bxc3 d6 10.Lc4 Le6 11.O-O Se3 … | +0,39 (24) | auch gut: Lb5 (1,6), a3 (2,0); Muster: Läufer c4 |

#### Nach 4.c3 Sf6 5.e5 Sg4 6.cxd4

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…Lb4+ | 51 % (1200–1499, n=190) | 7.Sc3 O-O 8.h3 Sh6 9.Lg5 Se7 10.Db3 Lxc3+ … | +2,20 (24) | Muster: Dame b3 |
| 6…d6 | 28 % (1200–1499, n=190) | 7.h3 Sh6 8.Lxh6 gxh6 9.Lb5 Lg7 10.d5 a6 … | +1,20 (30) |  |
| 6…d5 | 11 % (1200–1499, n=190) | 7.Sc3 Le7 8.Lb5 h5 9.Ld2 Sh6 10.Tc1 Tb8 … | +2,05 (24) | auch gut: Lb5 (0,0) |

#### Nach 4.c3 Sf6 5.e5 De7 6.cxd4

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…d6 | 49 % (1200–1499, n=181) | 7.Lb5 dxe5 8.dxe5 Lg4 9.O-O Sd7 10.Lxc6 bxc6 … | +0,48 (24) |  |
| 6…Sd5 | 25 % (1200–1499, n=181) | 7.Sc3 Sxc3 8.bxc3 d6 9.Lb5 dxe5 10.O-O Lg4 … | +1,98 (24) |  |
| 6…Db4+ | 7,2 % (1200–1499, n=181) | 7.Ld2 De7 8.Sc3 d5 9.De2 Sg8 10.Sxd5 Dd8 … | +4,17 (24) |  |

#### Nach 4.c3 Lc5 5.cxd4

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 5…Lb4+ | 54 % (1200–1499, n=1552) | 6.Sc3 | +1,01 (30) | weiter unter „Nach 4.c3 Lc5 5.cxd4 Lb4+ 6.Sc3“; auch gut: Ld2 (1,6) |
| 5…Lb6 | 40 % (1200–1499, n=1552) | 6.d5 | +0,83 (30) | weiter unter „Nach 4.c3 Lc5 5.cxd4 Lb6 6.d5“; auch gut: Lg5 (0,0), Sc3 (1,4) |

#### Nach 4.c3 Lc5 5.cxd4 Lb4+ 6.Sc3

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…Sf6 | 28 % (1200–1499, n=576) | 7.Ld3 d5 8.e5 Se4 9.O-O Lxc3 10.bxc3 Sxc3 … | +1,40 (24) | auch gut: d5 (0,0); Muster: Stoß e5 |
| 6…d6 | 22 % (1200–1499, n=576) | 7.d5 Lxc3+ 8.bxc3 Sce7 9.Ld3 Sf6 10.h3 Sd7 … | +1,99 (30) |  |
| 6…Lxc3+ | 19 % (1200–1499, n=576) | 7.bxc3 | +1,97 (30) | weiter unter „Nach 4.c3 Lc5 5.cxd4 Lb4+ 6.Sc3 Lxc3+ 7.bxc3“ |
| 6…d5 | 9,9 % (1200–1499, n=576) | 7.exd5 Dxd5 8.Ld3 Lxc3+ 9.bxc3 Lg4 10.O-O Lxf3 … | +0,94 (24) |  |
| 6…Sge7 | 6,8 % (1200–1499, n=576) | 7.d5 Lxc3+ 8.bxc3 Sb8 9.d6 cxd6 10.Dxd6 Db6 … | +1,91 (24) |  |
| 6…Df6 | 5,7 % (1200–1499, n=576) | 7.e5 Dg6 8.Ld3 Dxg2 9.Tg1 Dh3 10.d5 Sce7 … | +3,10 (24) | auch gut: Lc4 (1,8); Muster: Stoß e5 |
| 6…De7 | 5,4 % (1200–1499, n=576) | 7.Ld3 d6 8.O-O Lxc3 9.bxc3 Dd8 10.Tb1 Sge7 … | +3,95 (24) |  |

#### Nach 4.c3 Lc5 5.cxd4 Lb4+ 6.Sc3 Lxc3+ 7.bxc3

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 7…d6 | 38 % (1200–1499, n=107) | 8.Ld3 Sge7 9.Tb1 b6 10.Sh4 Dd7 11.O-O Dg4 … | +2,20 (24) | auch gut: Tb1 (0,1), h3 (1,0) |
| 7…Sf6 | 21 % (1200–1499, n=107) | 8.Ld3 d5 9.e5 Se4 10.Dc2 O-O 11.O-O a6 … | +2,17 (24) | auch gut: e5 (0,0); Muster: Stoß e5 |
| 7…Sge7 | 16 % (1200–1499, n=107) | 8.d5 Sb8 9.d6 cxd6 10.Dxd6 Db6 11.La3 Dxd6 … | +1,99 (24) | auch gut: Ld3 (0,0), c4 (0,6) |
| 7…d5 | 16 % (1200–1499, n=107) | 8.exd5 Dxd5 9.c4 Da5+ 10.Ld2 Da3 11.d5 Sb4 … | +1,91 (24) |  |

#### Nach 4.c3 Lc5 5.cxd4 Lb6 6.d5

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 6…Sce7 | 67 % (1200–1499, n=230) | 7.Sc3 d6 8.Lb5+ c6 9.dxc6 bxc6 10.La4 Sf6 … | +0,78 (24) | auch gut: d6 (0,0), a4 (1,6) |
| 6…Sb4 | 9,6 % (1200–1499, n=230) | 7.Lc4 Sa6 8.O-O Se7 9.a4 Lc5 10.d6 cxd6 … | +3,72 (24) | Muster: Läufer c4 |
| 6…Sb8 | 8,7 % (1200–1499, n=230) | 7.d6 cxd6 8.Sc3 Sf6 9.Lg5 h6 10.Lh4 Sc6 … | +1,86 (24) |  |
| 6…Sa5 | 7,4 % (1200–1499, n=230) | 7.Ld3 Se7 8.b4 Sac6 9.dxc6 Sxc6 10.Lg5 f6 … | +6,06 (24) | auch gut: Sc3 (0,0), b4 (1,0) |

#### Nach 4.c3 d6 5.cxd4

| Er spielt | Anteil | Du spielst | Wert | Hinweis |
|---|---|---|---|---|
| 5…Lg4 | 45 % (1200–1499, n=438) | 6.Sc3 Sf6 7.h3 Lxf3 8.gxf3 d5 9.e5 Sh5 … | +1,33 (24) | auch gut: Da4 (0,0), Le2 (0,7); Muster: Stoß e5 |
| 5…Sf6 | 21 % (1200–1499, n=438) | 6.Sc3 d5 7.e5 Se4 8.Ld3 Lf5 9.O-O Dd7 … | +1,06 (24) | auch gut: Ld3 (1,2); Muster: Stoß e5 |
| 5…d5 | 7,8 % (1200–1499, n=438) | 6.exd5 Dxd5 7.Sc3 Lb4 8.Ld3 Lxc3+ 9.bxc3 Lg4 … | +0,90 (24) |  |
| 5…Le7 | 7,1 % (1200–1499, n=438) | 6.Sc3 Sf6 7.Ld3 Lg4 8.Le3 d5 9.e5 Sd7 … | +1,15 (24) | auch gut: Lb5 (1,6), a3 (1,8); Muster: Stoß e5 |

### Fallen

6 Fallen, 4 davon stellt Weiß, 2 sind Fallen, in die Weiß tappt.
„Kostet“ ist der Verlust an Gewinnaussicht durch den Köder in Punkten (Tiefe 24); „Richtig“ sind alle gesunden Züge am Köderort mit ihrem Verlust.

#### Die Dame auf b3 gegen f7 (`db3-f7`, Weiß stellt sie)

Muster: Steht der weiße Läufer auf c4, schau, ob die Dame nach b3 kann. Dann greifen zwei Figuren f7 an. Schwarz muss f7 decken, bevor er etwas anderes tut.

Strafe: Dame und Läufer schlagen auf f7. Der schwarze König steht dann offen, oft geht eine Figur verloren oder es ist sofort matt.

| Weg | Köder | Anteil des Köders | Richtig | Kostet | Strafe |
|---|---|---|---|---|---|
| 4…dxc3 5.Sxc3 d6 6.Lc4 Lg4 7.Db3 | 7…Lxf3 | kein Anteil | Dd7 (0,0) | 44,6 | 8.Lxf7+ Ke7 9.De6# (Matt in 2) |
| 4…dxc3 5.Sxc3 d6 6.Lc4 | 6…Le7 | 8,2 % (1200–1499, n=305) | Sf6 (0,0), Dd7 (2,4), Le6 (2,8), a6 (3,7), g6 (4,4) | 12,3 | 7.Db3 Sa5 8.Lxf7+ Kf8 9.Da4 Kxf7 10.Dxa5 Sf6 11.e5 Sg4 (+1,26) |
| 4…dxc3 5.Sxc3 d6 6.Lc4 Le6 7.Lxe6 fxe6 8.Db3 Dc8 9.Sg5 Sd4 10.Da4+ Sc6 11.Sb5 | 11…a6 | kein Anteil | Ke7 (0,0) | 31,6 | 12.Sxe6 axb5 13.Dxa8 Dxa8 14.Sxc7+ Kd7 15.Sxa8 Sf6 16.Sb6+ Kc7 (+5,73) |

- Nach 4…dxc3 5.Sxc3 d6 6.Lc4 Lg4 7.Db3: Richtig ist Dd7. Nach Lxf7+ schlägt die Dame zurück. Schlägt Schwarz dagegen auf f3, kommt Lxf7+, Ke7 und De6 ist matt.
- Nach 4…dxc3 5.Sxc3 d6 6.Lc4: Richtig ist Sf6. Nach Le7 kommt Db3, und f7 ist zweimal angegriffen. Der Läufer auf e7 hilft dort nicht.
- Nach 4…dxc3 5.Sxc3 d6 6.Lc4 Le6 7.Lxe6 fxe6 8.Db3 Dc8 9.Sg5 Sd4 10.Da4+ Sc6 11.Sb5: Richtig ist Ke7. Der König deckt e6 selbst. Nach a6 schlägt der Springer auf e6. Nimmt Schwarz dann den Springer b5, schlägt die Dame über die offene a-Linie den Turm a8, und der Springer gabelt auf c7 König und Dame. Am einfachsten war vorher Sd8, das e6 und f7 deckt. Schon früher, nach 4…dxc3 5.Sxc3 d6 6.Lc4 Le6 7.Lxe6 fxe6 8.Db3 Dc8 9.Sg5, hält Sd8 alles (+0,23).
- Nicht verwechseln: 7…Lxf3 nach 4…dxc3 5.Sxc3 d6 6.Lc4 Lg4 7.h3: Ohne Dame auf b3 darf der Läufer tauschen. f7 ist nur einmal angegriffen. (Verlust 3,4, +0,63)
- Nicht verwechseln: 7…Le7 nach 4…dxc3 5.Sxc3 d6 6.Lc4 Sf6 7.O-O: Hier ist Le7 gut. Der Springer f6 steht schon, und nach der Rochade deckt der Turm f7. (Verlust 0,4, −0,23)

#### Der Stoß e5 und die Dame auf d5 (`e5-dd5`, Weiß stellt sie)

Muster: Steht ein schwarzer Springer auf f6 und der d-Bauer noch auf d7, prüft Weiß den Stoß e5. Der Springer muss weg. Auf e4 steht er lose, und die Dame kommt nach d5.

Strafe: Die Dame auf d5 greift den Springer auf e4 an und zusammen mit dem Läufer c4 auch f7. Beides kann Schwarz nicht decken.

| Weg | Köder | Anteil des Köders | Richtig | Kostet | Strafe |
|---|---|---|---|---|---|
| 4…dxc3 5.Sxc3 Lb4 6.Lc4 Sf6 7.e5 | 7…Se4 | 32 % (1200–1499, n=113) | d5 (0,0), Lxc3+ (1,4) | 41,2 | 8.Dd5 Lxc3+ 9.bxc3 De7 10.Dxe4 d6 11.Ld5 Sxe5 12.O-O O-O (+6,52) |
| 4…dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3 Sf6 8.e5 | 8…Se4 | kein Anteil | d5 (0,0) | 39,8 | 9.Dd5 De7 10.Dxe4 d6 11.O-O dxe5 12.Lb5 Ld7 13.Lxc6 Lxc6 (+6,47) |
| 4…dxc3 5.Sxc3 Sf6 6.Lc4 | 6…Le7 | 5,0 % (1200–1499, n=239) | d6 (0,0), Ld6 (0,6), Lb4 (2,1) | 16,1 | 7.e5 Sg4 8.Dd5 O-O 9.h3 Sh6 10.Lxh6 gxh6 11.O-O-O Kh8 (+1,75) |

- Nach 4…dxc3 5.Sxc3 Lb4 6.Lc4 Sf6 7.e5: Richtig ist d5! Der Bauer greift den Läufer c4 an. Weiß hat keine Zeit für Dd5, das Spiel bleibt gleich.
- Nach 4…dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3 Sf6 8.e5: Auch hier ist d5 richtig. Der Läufer c4 hängt, und Weiß muss sich zuerst um ihn kümmern.
- Nach 4…dxc3 5.Sxc3 Sf6 6.Lc4: Richtig ist d6. Dann hat der Stoß e5 keine Kraft. Nach Le7 kommt e5, der Springer muss weg, und die Dame zielt von d5 auf f7.
- Nicht verwechseln: 5…Se4 nach 4…Sf6 5.e5: Hier steht der Springer auf e4 gut. Weiß hat keinen Läufer auf c4 und damit keinen zweiten Angriff auf f7. (Verlust 0,5, +0,09)

#### Lxf7+ und der Springer auf g5 (`lxf7-sg5`, Weiß stellt sie)

Muster: Steht ein schwarzer Springer auf g4 und der König noch auf e8, prüft Weiß das Opfer auf f7. Nach Kxf7 kommt der Springer mit Schach nach g5, und die Dame schlägt auf g4. Oder die Dame gibt auf d5 Schach und nimmt einen losen Läufer.

Strafe: Weiß gibt den Läufer auf f7 und holt mit Schach eine Figur zurück. Schwarz hat den Bauern f7 verloren und kann nicht mehr rochieren.

| Weg | Köder | Anteil des Köders | Richtig | Kostet | Strafe |
|---|---|---|---|---|---|
| 4…dxc3 5.Sxc3 Lb4 6.Lc4 Sf6 7.e5 | 7…Sg4 | 17 % (1200–1499, n=113) | d5 (0,0), Lxc3+ (1,4) | 14,5 | 8.Lxf7+ Kxf7 9.Sg5+ Ke8 10.Dxg4 Lxc3+ 11.bxc3 Sxe5 12.Dh5+ g6 (+1,68) |
| 4…dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3 Sf6 8.e5 | 8…Sg4 | kein Anteil | d5 (0,0) | 14,4 | 9.Lxf7+ Kxf7 10.Sg5+ Ke8 11.Dxg4 Sxe5 12.Dh5+ g6 13.De2 De7 (+1,82) |
| 4…dxc3 5.Sxc3 Lc5 6.Lc4 | 6…Sf6 | 30 % (1200–1499, n=249) | d6 (0,0), Lb6 (2,9), Sge7 (3,9) | 11,3 | 7.e5 Sg4 8.Lxf7+ Kxf7 9.Dd5+ Kf8 10.Dxc5+ d6 11.exd6 cxd6 (+1,17) |

- Nach 4…dxc3 5.Sxc3 Lb4 6.Lc4 Sf6 7.e5: Richtig ist d5! Der Bauer greift den Läufer c4 an, bevor er auf f7 schlagen kann.
- Nach 4…dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3 Sf6 8.e5: Auch hier ist d5 richtig. Auf g4 steht der Springer lose, und nach Lxf7+ fällt er.
- Nach 4…dxc3 5.Sxc3 Lc5 6.Lc4: Richtig ist d6. Nach Sf6 kommt e5, der Springer muss weg, dann Lxf7+ und die Dame gibt auf d5 Schach und schlägt den Läufer c5.
- Nicht verwechseln: 6…Sf6 nach 4…dxc3 5.Sxc3 d6 6.Lc4: Hier ist Sf6 gut. Der Bauer d6 steht schon, und auf e5 schlägt er einfach. (Verlust 0,0, −0,13)

#### Offene Linien: Springer g5 und Dame h5 (`sg5-dh5`, Weiß stellt sie)

Muster: Nach dem Gambit sind die Wege zum schwarzen König offen. Steht ein weißer Springer auf g5 und der Läufer auf c4 oder b2, prüft Schwarz vor jedem Zug: Was schlägt Weiß auf f7 oder h7?

Strafe: Springer, Läufer und Dame greifen f7 und h7 zugleich an. Schwarz verliert Material, und sein König steht ohne Schutz.

| Weg | Köder | Anteil des Köders | Richtig | Kostet | Strafe |
|---|---|---|---|---|---|
| 4…dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3 Sge7 8.Sg5 | 8…O-O | kein Anteil | Se5 (0,0), d5 (0,7) | 31,5 | 9.Dh5 h6 10.Sxf7 Txf7 11.Lxf7+ Kh7 12.O-O Sg8 13.Lb3 Sf6 (+5,99) |
| 4…dxc3 5.Lc4 cxb2 6.Lxb2 d6 7.O-O | 7…Sf6 | 33 % (1200–1499, n=101) | Le6 (0,0) | 24,7 | 8.Sg5 Le6 9.Sxe6 fxe6 10.Lxe6 De7 11.Ld5 h5 12.Db3 Sd8 (+2,94) |

- Nach 4…dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3 Sge7 8.Sg5: Erst Se5 oder d5, dann rochieren. Beide Züge nehmen dem Läufer c4 den Blick auf f7. Nach der Rochade kommt Dh5.
- Nach 4…dxc3 5.Lc4 cxb2 6.Lxb2 d6 7.O-O: Richtig ist Le6. Der Läufer stellt sich vor f7. Nach Sf6 kommt Sg5, und zwei Figuren greifen f7 an.
- Nicht verwechseln: 8…O-O nach 4…dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3 Sge7 8.O-O: Ohne Springer auf g5 hat die Dame keinen Partner. Hier ist die Rochade richtig. (Verlust 0,5, +0,10)

#### Lxf7+ zur falschen Zeit (`lxf7-zu-frueh`, Weiß tappt hinein)

Muster: Das Opfer auf f7 lohnt nur, wenn danach etwas kommt: ein Schach mit Gewinn, ein loser Springer, ein loser Läufer. Prüf vor dem Opfer, was Weiß nach Kxf7 hat.

Strafe: Nach Kxf7 hat Weiß nur einen Bauern für den Läufer. Der schwarze König findet ein sicheres Feld, und Weiß fehlt eine Figur.

| Weg | Köder | Anteil des Köders | Richtig | Kostet | Strafe |
|---|---|---|---|---|---|
| 4…dxc3 5.Sxc3 Lb4 6.Lc4 Sf6 | 7.Lxf7+ | 4,3 % (1200–1499, n=234) | e5 (0,0), O-O (2,6), Lg5 (3,9) | 37,1 | 7…Kxf7 8.e5 Lxc3+ 9.bxc3 Te8 10.Lf4 d6 11.Db3+ Kf8 12.O-O-O (−4,99) |
| 4…dxc3 5.Lc4 cxb2 6.Lxb2 d6 | 7.Lxf7+ | 3,7 % (1200–1499, n=134) | Sa3 (0,0), Sbd2 (0,0), O-O (0,0), Db3 (0,1), h3 (3,4), h4 (3,4), Sc3 (3,7), a3 (4,1) | 29,1 | 7…Kxf7 8.Db3+ Le6 9.Dxb7 Tb8 10.Dxc6 Txb2 11.Sbd2 Tb6 12.Dc2 (−3,61) |

- Nach 4…dxc3 5.Sxc3 Lb4 6.Lc4 Sf6: Richtig ist e5. Erst muss der Springer f6 weg, dann wird das Opfer mit Sg5 eine echte Drohung.
- Nach 4…dxc3 5.Lc4 cxb2 6.Lxb2 d6: Richtig ist ruhige Entwicklung, etwa Sa3, Sbd2 oder die Rochade. Ohne Springer auf g5 bringt das Opfer nichts: Nach Db3+ stellt sich der Läufer auf e6 dazwischen.
- Nicht verwechseln: 8.Lxf7+ nach 4…dxc3 5.Sxc3 Lb4 6.Lc4 Sf6 7.e5 Sg4: Jetzt passt es: Nach Kxf7 kommt Sg5 mit Schach, und die Dame schlägt den Springer g4. (Verlust 2,3, +1,41)
- Nicht verwechseln: 6.Lxf7+ nach 4…dxc3 5.Lc4 Lc5: Hier steht der Läufer c5 lose. Nach Kxf7 holt die Dame ihn mit zwei Schachs zurück. (Verlust 0,2, +0,85)

#### Das Schach auf b4 und die Gabel auf c3 (`gabel-c3`, Weiß tappt hinein)

Muster: Gibt Schwarz auf b4 Schach, prüf vor Sc3: Kann ein schwarzer Springer auf c3 schlagen? Dann schlägt der Läufer mit Schach weiter und trifft den Turm a1.

Strafe: Der Springer tauscht auf c3, der Läufer schlägt mit Schach nach und greift den Turm a1 an. Weiß verliert den Turm für den Läufer und dazu einen Bauern.

| Weg | Köder | Anteil des Köders | Richtig | Kostet | Strafe |
|---|---|---|---|---|---|
| 4…Sf6 5.e5 Sd5 6.cxd4 Lb4+ | 7.Sc3 | 9,4 % (1200–1499, n=138) | Sbd2 (0,0), Ld2 (0,0) | 32,9 | 7…Sxc3 8.bxc3 Lxc3+ 9.Ld2 Lxa1 10.Dxa1 d6 11.d5 Sxe5 12.Sxe5 (−4,25) |

- Nach 4…Sf6 5.e5 Sd5 6.cxd4 Lb4+: Richtig ist Ld2 oder Sbd2. Die Figur stellt sich dazwischen, und auf c3 steht nichts, was der Springer schlagen kann.
- Nicht verwechseln: 7.Sc3 nach 4…d5 5.exd5 Dxd5 6.cxd4 Lb4+: Hier steht kein Springer auf d5, sondern die Dame. Sc3 greift sie an und gewinnt Zeit. (Verlust 0,0, +0,01)

### Pläne ohne Fehler des Gegners

Jeder Zug beider Seiten ist gesund (unter 5 Punkten Verlust, Tiefe 24), Weiß fällt nie unter 45 % Gewinnaussicht. Wert am Ende Tiefe 30, Sicht Weiß.

#### Gegen 4…dxc3 5.Sxc3 Lc5 6.Lc4 d6 7.O-O Sf6 (`ruhig-lc5`)

Schwarz entwickelt sich ruhig und stellt nichts ein. Weiß tauscht mit Lg5 und Lxf6 den Springer, der d5 deckt, und stellt den eigenen Springer auf d5. Dann drängen b4 und a4 den Läufer c5 zurück. Nach dem Tausch auf b6 hat Schwarz einen Doppelbauern, und b5 vertreibt den Springer c6. Für den Bauern hat Weiß Raum und aktive Figuren, mehr nicht: Die Rechnung steht bei etwa 0,00. Das ist Ausgleich, kein Vorteil.

Folge: 8.Lg5 h6 9.Lxf6 Dxf6 10.Sd5 Dd8 11.b4 Lb6 12.a4 a6 13.Sxb6 cxb6 14.b5 Se7. Wert 0,00 (Tiefe 30), Weiß nie unter 49,1 % Gewinnaussicht.

#### Gegen 4…dxc3 5.Sxc3 d6 6.Lc4 Sf6 7.O-O (`ruhig-d6`)

Mit h3 nimmt Weiß dem Läufer c8 das Feld g4. Danach kommen Le3, die Türme nach c1 und e1 und der Springer nach d5. Weiß spielt um Raum im Zentrum. Der Bauer bleibt weg. Stockfish sieht Schwarz hier minimal vorn, etwa 0,2 Bauern; praktisch ist das ausgeglichen. Weiß hat Raum und Spiel, aber keinen Vorteil.

Folge: 7…Le7 8.h3 O-O 9.Le3 h6 10.Tc1 a6 11.Te1 Le6 12.Sd5. Wert −0,24 (Tiefe 30), Weiß nie unter 47,6 % Gewinnaussicht.

#### Gegen 4…d5 5.exd5 Dxd5 6.cxd4 (`abgelehnt-d5`)

Weiß hat den Bauern d4 im Zentrum. Der Springer c3 deckt das Schach und greift die Dame mit Zeitgewinn an. Le2 löst die Fesselung des Springers f3. Geht die schwarze Dame nach c4, bietet Weiß mit Db3 den Damentausch an. Im Endspiel öffnet axb3 die a-Linie, und Weiß hat das Läuferpaar. Schwarz holt den Bauern d4, Weiß dafür die Bauern b7 und a7. Das Spiel ist gleich: kein Vorteil, aber auch kein Bauer weniger.

Folge: 6…Lb4+ 7.Sc3 Lg4 8.Le2 Lxf3 9.Lxf3 Dc4 10.Db3 Dxb3 11.axb3 Sxd4 12.Lxb7 Tb8 13.Txa7. Wert 0,00 (Tiefe 30), Weiß nie unter 49,7 % Gewinnaussicht.

### 5.Sxc3 oder 5.Lc4

| Stellung | Wert (Sicht Weiß) | Tiefe |
|---|---|---|
| nach 4.c3 dxc3 | −0,08 | 30 |
| nach 4.c3 dxc3 5.Sxc3 | −0,08 | 30 |
| nach 4.c3 dxc3 5.Lc4 | −0,07 | 30 |
| nach 4.c3 dxc3 5.Lc4 cxb2 6.Lxb2 | −0,04 | 30 |

Nach 4…dxc3 rechnet Stockfish (Tiefe 30) 5.Sxc3 mit −0,08, 5.Lc4 mit −0,07 und nach 5…cxb2 6.Lxb2 −0,04 (Sicht Weiß). 5.Sxc3 bleibt die Empfehlung: ein Bauer weniger statt zwei, bei höchstens 15 cp Unterschied.

<!-- blatt:ende -->

## Quellen

- **`human.json`** (SHA-256 `0e25ac0ae1cffb9a531c52dc687aff8917882637598a201024401ef896991756`): Lichess, beide Spieler 1200 bis 1499,
  Blitz, Rapid und Classical ohne Bullet, 1.644.008 Ausgangspartien, gezählt in den ersten 16 Halbzügen. In der Kernstellung n = 2080.
  Das ist der Maßstab der App für Anteile.
- **`elite.json`** (SHA-256 `e8bc80eca1cb90ddd6ae4528a245923c154342d3ff6f2bd38d28415478074172`): Lichess-Elite, in der Kernstellung
  n = 130; nur dort mit n ≥ 100, tiefer meist darunter.
- **Rohpartien** `roh/lichess_head.pgn.zst` (Lichess 11/2026, gewertet, alle Wertungszahlen), Auszug mit `tools/goering-roh.mjs`:
  1.460.220 Partien gelesen (die Datei endet vorzeitig), 1133 mit genau der Zugfolge 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3, davon **883 ohne
  Bullet**; nur diese 883 zählen (Median Schwarz etwa 1620).
- **Stockfish** dev-20261224-eddeb1ef, `nice -n 15`, höchstens 12 Fäden, Zwischenstand in `~/.local/share/schachcoach/goering/arbeit/`.
- **Material zu GG** (`BERICHT.md`, `goering.json`, `a|b|c.json`): nur Hinweise; jede übernommene Zahl wurde neu gerechnet
  (ruhige Verteidigung 0,00, 4…d5 nach 6.cxd4 0,00, nach 5.Sxc3 −0,08 statt −0,10).
- **Linien des Integrators** (Nachricht gg-vorbild1, Tiefe 24): im Baum nachgerechnet, kleine Abweichungen (7.Db3 gegen 6…Lg4: Baum +0,59,
  Nachricht +0,62).
- **Vorbild der Erklärweise:** Video der Remote Chess Academy zum Göring-Gambit, youtu.be/wOqswMlR6X8, vom Eigentümer genannt. Übernommen ist
  nur der Aufbau (erst die Idee, dann wenige wiederkehrende Muster, je Antwort von Schwarz Absicht, Muster und Verteidigungen, nach jeder
  Antwort selbst üben); keine Sätze, Witze, Bilder oder Zahlen daraus.

## Rechentiefe

- **Baum:** 1613 Stellungen bis Halbzug 30 (Hauptfolge bis Halbzug 58, endet im Dauerschach). Jede Stellung Tiefe 24 mit zwei Varianten.
  322 Stellungen tragen Tiefe 30 mit drei Varianten: alle 236 Schlüsselstellungen (28 Weggabelungen, 106 Opfer, 85 einzige Züge,
  28 gefährlichste Antworten; eine Stellung kann mehreres sein) und 86 weitere, für die Tiefe 30 schon im Zwischenstand lag.
- **Gesunde Züge:** an 767 Weißknoten ab Halbzug 8 alle Züge unter 5 Punkten Verlust an Gewinnaussicht
  (100/(1+exp(−0,00368208·cp))), Tiefe 24 mit MultiPV 8, wenn alle gesund sind 16, dann alle legalen Züge; zusammen 4607 Züge.
- **Fallen:** Köder, gesunde Antworten, Abwehr und Strafe Tiefe 24 (Köder kostet mindestens 9,5 Punkte, Zwillinge unter 5, jeder Zug des
  Stellers auf dem Weg unter 5).
- **Pläne:** jeder Zug Tiefe 24, Wert am Ende Tiefe 30.
- **Abwägung 5.Sxc3 gegen 5.Lc4:** Tiefe 30.
- **Übungskapitel** `kapitel/goering.json`: 3400 Stellungen, 1 s je Stellung (feste Wege 2 s, MultiPV 10); wo der Plan einen Wert hat, gilt der Plan.

## Was ungeprüft ist

- **Anteile tief im Baum.** `human.json` zählt nur die ersten 16 Halbzüge; danach gibt es nur Rohpartien und `elite.json`, meist unter
  n = 100 und damit ohne Anteil. Die Rohpartien enthalten keine Zugumstellungen aus anderen Folgen.
- **Seltene Ablehnungen.** 4…d5, 4…d3, 4…Sge7 und 4…De7 haben in keiner Quelle n ≥ 100 im Folgeknoten; sie stehen als Pflichtäste
  im Baum, ihr Anteil im Blatt kommt aus der Kernstellung.
- **Meisterpartien.** Die pgnmentor-Zählung liegt in einem gesperrten Zwischenspeicher und wurde nicht benutzt; Meisterzüge nur aus
  `elite.json`. Eine belegte Meisterpartie gibt es nicht, deshalb hat das Kapitel keine Musterpartien.
- **Tiefe ändert Werte.** Im Kapitelbaum (2 s je Stellung) kostete der Köder 8…Sg4 (nach 6…Lxc3+ 7.bxc3 Sf6 8.e5) nur 5,9 Punkte, im Plan mit Tiefe 24 aber 14,4 (Falle `lxf7-sg5`). Werte mit
  Tiefe 24 sind Hinweise, keine Beweise; Unterschiede unter 0,3 Bauern sind praktisch gleich.
- **Zwei Engine-Züge** im Ast 4…Sf6 5.e5 (Halbzug 24 und 26) stehen im Baum, aber nicht unter `gesund`, weil die breitere Suche einen
  anderen Zug vorzieht. Beim Üben zählen sie trotzdem als richtig.
- **Wirkung der Erklärweise und der Übung** auf echte Lernende ist nicht gemessen.
- **Noch nicht eingebaut** (Verdrahtung, siehe Status): Ton für Kurs und Kapitel, Kapitel und Üben in der App, Service Worker,
  Kursliste und Merkspruch.
