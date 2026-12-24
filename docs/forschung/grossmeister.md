# Was Großmeister spielen

Stand 24.12.2026. Werkzeug `tools/elite.py`, Ergebnis `elite.json` (Branch `e1`). Alle Zahlen stammen aus
`tools/elite.py bericht`; Züge in deutscher Notation.

## Datenbasis

| Quelle | Zeitraum | gelesen | gezählt | Lizenz |
|---|---|---|---|---|
| Lichess-Broadcasts, Monatsarchive (database.lichess.org) | 01/2023 bis 11/2026 | 1.132.749 Partien | 161.863 Partien mit Großmeister: 49.856 Auftritte von 99 der Top 100, 163.418 Auftritte von 2.350 weiteren GM | CC BY-SA 4.0, Namensnennung lichess.org |
| Lichess Elite Database (database.nikonoel.fr, gefiltert aus database.lichess.org) | 01/2023 bis 11/2025 | 9.935.894 Partien | 582.713 Partien mit GM-Konto: 606.233 Auftritte von rund 820 Konten | CC0 |
| Carlsen: Broadcasts (FIDE-ID 1503014) | 14.01.2023 bis 20.11.2026 | | 932 Partien: 166 klassisch, 412 Schnellschach, 352 Blitz | CC BY-SA 4.0 |
| Carlsen: Lichess-Konten über die Lichess-API | 07/2019 bis 11/2026 | | 721 Partien: DrNykterstein 614, STL_Carlsen 63, DrGrekenstein 44; fast nur Blitz 3+0, kein Bullet | CC0 |
| FIDE Top 100, Liste Dezember 2026 (ratings.fide.com) | | | nur als Filter (FIDE-ID, sonst Name) | |

Ein Auftritt ist eine Partie aus Sicht eines Großmeisters. Zusammen 819.507 Auftritte. Die Broadcasts sind zu zwei
Dritteln klassisches Schach (107.246 klassisch, 30.741 Schnellschach, 18.177 Blitz, 5.699 unklar), die Elite Database ist
Online-Blitz und Schnellschach ab 2500 gegen ab 2300 ohne Bullet. Von den Top 100 fehlt nur Morozevich (keine Partie).

**TWIC nicht verwendet.** Die Seite ist erreichbar, schreibt aber: „free for personal use only. All rights are reserved.“
Die App ist öffentlich und steht unter GPLv3, eine Statistik daraus wäre keine private Nutzung mehr. Die Broadcasts
decken dieselben Spitzenturniere ab.

Im Repo liegt nur die Statistik. Die Roh-PGNs (3,2 GB) liegen in `.cache/elite/` und sind von Git ausgenommen.

### Wie gezählt wird

- **Nur der Zug des Großmeisters zählt.** Sein Gegner zählt nur, wenn er selbst GM ist. Bots sind raus.
- **Höchstens 20 Partien je Spieler und Stellung.** Ohne diesen Deckel bestimmen einzelne Vielspieler seltene Varianten:
  im Albin-Gegengambit stand 3...Se7 bei 52 %, gespielt fast nur von einem Konto. In der Grundstellung werden so aus
  410.501 Zügen 44.754. Die Anteile heißen damit eher „so viele Großmeister spielen das“ als „so viele Partien“.
- **Punkte auf gleich starke Gegner umgerechnet.** Roh holen Großmeister mit fast jedem Zug über 60 %, auch mit Schwarz,
  weil sie oft Schwächere vor sich haben. `punkte` ist deshalb 0,5 plus das Mittel aus Ergebnis minus Elo-Erwartung, nur
  aus Partien mit höchstens 200 Elo Abstand. Grundstellung: roh 64 %, umgerechnet 53 % für Weiß, 45 bis 46 % für Schwarz.
  Die Summe liegt ein bis zwei Punkte unter 100, die Werte sind also eher etwas zu niedrig als zu hoch.
- **Schlüssel wie in `human.json`** (erste 4 FEN-Felder, En passant nur wenn legal); der Test prüft das gegen chess.js.

`elite.json`: 21.817 Stellungen, 2,76 MB. 1.182 der 1.901 Lektionsstellungen sind drin (86 % derer bis Halbzug 20; die
übrigen hatte nie ein Großmeister auf dem Brett). 3.333 Stellungen tragen Carlsens Züge.

## Befunde zu den Linien der App

Zahlen: Anteil bei Großmeistern, in Klammern Top 100 allein, dahinter Lichess 1200 bis 1499 aus `human.json`.

### 1. Wo die Spitze anders spielt als die Lektion

| Stellung | Lektion | Großmeister | 1200 bis 1499 | Urteil |
|---|---|---|---|---|
| 1.e4 e5 2.Sf3 Sc6 | 3.Lc4: 29 % (38 %) | 3.Lb5 51 % | Lc4 42 %, d4 21 %, Lb5 18 % | in Ordnung, Italienisch ist die klare Nummer zwei |
| 3.Lc4 Sf6 | 4.Sg5: 10 % (7 %) und 4.d4: 4 % (2 %) | 4.d3 85 % (91 %) | Sg5 31 %, d3 31 % | größte Lücke: die ruhige Linie 4.d3 fehlt |
| Fried Liver nach 5...Sa5 6.Lb5+ c6 7.dxc6 bxc6 | 8.Le2: 10 % | 8.Ld3 81 % | Le2 12 % | Lektion nachziehen |
| 3.Lc4 Lc5 4.c3 Sf6 | 5.d3: 71 % (85 %) | wie Lektion | d4 51 % | `ital-main` liegt richtig |
| Greco nach 5.d4 exd4 | 6.cxd4: 33 %, dann 7.Sc3: 17 % (0 von 11) | 6.e5 57 %; 7.Ld2 40 %, 7.Sbd2 39 % | cxd4 73 %, Sc3 60 % | als Falle ehrlich benennen |
| 3.Lc4 Lc5 | 4.b4 Evans: 4 % (1 %) | 4.c3 44 %, 4.d3 36 % | b4 4 % | Gambit, punktet aber (0,57) |
| 1.d4 d5 und 1.d4 Sf6 | 2.Lf4: 6 % (2 %) und 4 % (3 %) | 2.c4 66 % und 63 % | Lf4 26 % und 24 % | London ist Klubschach, Carlsen spielt es trotzdem (siehe unten) |
| 1.e4 e5 2.Sf3 Sc6 | 3.d4 Schottisch: 8 % (4 %) | | d4 21 % | selten, aber gesund (0,56) |
| Schottisch nach 4...Lc5 | 5.Le3: 16 % | 5.Sb3 60 % | Sb3 4 % | Sb3 als gute Alternative nennen |
| 1.e4 c5 | 2.c3: 5 % (3 %), 2.d4 Morra: 1,6 % (0 %) | 2.Sf3 80 % (89 %) | Sf3 47 %, Lc4 16 % | Nebenwege, `offen-angriffsplan` deckt den Hauptweg |
| 1.e4 e6 2.d4 d5 | 3.e5: 21 % | 3.Sc3 44 %, 3.Sd2 23 % | e5 52 % | in Ordnung |
| 1.d4 Sf6 2.c4 | 2...e5 Budapester: 0,6 % (0 %) | 2...e6 64 %, 2...g6 23 % | e5 4 % | reine Trickwaffe |
| Gegen London nach 5.Sd2 | 5...Db6: 15 % (0 von 12) | 5...Lf5 37 %, 5...e6 24 % | | Lf5 als Alternative nennen |
| Sizilianisch 5.Sc3 | 5...g6 Drachen: 9 % | 5...a6 Najdorf 68 % | a6 53 %, g6 26 % | Najdorf-Lektion hochstufen |

Deckungsgleich mit der Spitze sind `spanisch-main` (bis zum 9. Zug jeder Schülerzug 51 bis 100 %; erst 9...Sa5 ist mit
15 % eine Nebenlinie), `caro-vorstoss` (3.e5 50 %, 4.h4 36 %), `caro-main`, `sweschnikow-main`, `najdorf-be3`,
`nimzo-main`, `kid-main`, `slav-main` und `qgd-main`.

### 2. Bei Großmeistern beliebt, bei 1200 bis 1499 fast unbekannt

| Stellung | Zug | Großmeister | 1200 bis 1499 | In der App |
|---|---|---|---|---|
| Beschleunigter Drache nach 4...g6 | 5.c4 Maróczy | 66 % (78 %) | 3 % (dort 5.Sxc6 40 %) | `sizi-bdrachen-maroczy` vorhanden |
| London 1.d4 d5 2.Lf4 | 2...c5 | 40 % | 4 % (dort 2...Sc6 31 %) | nur in `london-b2`, in `london-main` fehlt es |
| Skandinavisch 3.Sc3 | 3...Dd6 | 34 % | 4 % | fehlt; Carlsen spielt es 13-mal von 17 |
| Caro-Kann Vorstoß 3...Lf5 | 4.h4 | 36 % | 4 % | Lektion spielt es |
| Italienisch nach 5.d3 d6 6.0-0 | 6...a5 und 6...a6 | 38 % und 31 % | 0 % und 5 % | Lektion zeigt 6...0-0 (16 %) |
| Schottisch 4...Lc5 | 5.Sb3 | 60 % | 4 % | fehlt |
| Alapin 2.c3 | 2...Sf6 | 41 % | 6 % (dort 2...Sc6 43 %) | Lektion spielt es als Gegnerzug |
| Slawisch 4.e3 Lf5 5.Sc3 e6 | 6.Sh4 | 87 % | 5 % | in `slav-main` vorhanden |
| Französisch 2...d5 | 3.Sd2 | 23 % | unter 1 % | fehlt |
| Königsgambit 2.f4 | 2...d5 | 27 % | 5 % | fehlt, Lektion nimmt an |
| Berliner 3...Sf6 4.0-0 | 4...Sxe4 | 95 % | 22 % (dort 4...Lc5 30 %) | nur aus weißer Sicht |
| Russisch 3.Sxe5 | 3...d6 | 90 % | 17 % (dort 3...Sc6 38 %) | `petrov` und `stafford` decken die Fehler ab |
| Taimanow 5.Sc3 | 5...Dc7 | 57 % | 6 % | Lektion spielt es |

### 3. Fallenzüge, die Großmeister nie spielen

**In Ordnung, weil die Falle einen Fehler bestraft, den es nur im Klub gibt.** Der eigene Zug ist gesund, der Gegnerfehler
kommt bei Großmeistern nicht vor, bei 1200 bis 1499 aber ständig:

- Fried Liver: 5...Sxd5 spielen 0,5 % der GM (776 Züge), im Klub 48 %. Das Opfer 6.Sxf7 gibt es oben deshalb nicht.
- Stafford 3...Sc6: 1,2 % gegen 38 %. Petrov 3...Sxe4: 7 % gegen 19 %; 4.De2 Sf6 kam 0-mal in 112 vor.
- Légal (…Lg4 0 von 98), Blackburne 3...Sd4, Damiano 2...f6, Schäfermatt 2.Dh5 und Englund 1...e5 (je unter 0,3 %).
- Greco 8...Sxc3: 8 % gegen 63 %. Noahs Arche 5.d4: 2 % gegen 28 %. Angenommenes Damengambit 3...b5: 0 von 598 gegen 24 %.
- Französisch 7...Sxd4 und Spanisch 6...Sxb5: je 0-mal (38 und 763 Züge). Modern 4...Sd7: 0 von 467.

**In Ordnung mit Preisschild.** Der eigene Zug ist selten, hält aber:

- Evans 4.b4 (4 %, Punkte 0,57), Morra (1,6 %, 0,57), Caro-Kann 5.De2 (7,5 %, kein Top-100-Spieler), Berliner 4...Se7 (4 %).

**Nicht in Ordnung als Repertoire, nur als Überraschung:**

- Fishing Pole 4...Sg4: 0 von 1.648. Großmeister nehmen zu 95 % auf e4. Die Lektion sollte den Hauptzug daneben zeigen.
- Budapester 2...e5: 0,6 %, Top 100 nie; `npm run check` meldet den Zug schon als schwach.
- Königsgambit 2...Lc5: 4,5 %, Punkte 0,32 bei kleiner Stichprobe. Die Fehlantwort 3.fxe5 kam bei GM 0-mal in 48 vor und im
  Klub auch nur zu 8 %. Die Falle lohnt kaum.
- Greco 7.Sc3: Großmeister antworten zu 92 % richtig mit 8...Lxc3. Der `end`-Text sollte sagen, dass Weiß dann nichts hat.

## Carlsens Repertoire in Zahlen

**Mit Weiß** (474 Broadcast-Partien, roh 72 % der Punkte): 1.e4 52 %, 1.d4 27 %, 1.Sf3 9 %, 1.c4 8 %, 1.b3 2 %.

- Nach 1.e4 e5 2.Sf3 Sc6 (96 Partien): 3.Lb5 74 %, 3.Lc4 16 %, 3.Sc3 10 %.
- Gegen Sizilianisch (82): 2.Sf3 79 %, 2.c3 13 %, 2.h3 5 %. Gegen Caro-Kann (16): 2.d4 50 %, 2.Sf3 38 %.
- Nach 1.d4 Sf6 (81): 2.c4 72 %, 2.Lf4 15 %, 2.Sc3 9 %. Nach 1.d4 d5 (43): 2.c4 60 %, 2.Sf3 23 %, 2.Lf4 12 %.
- Häufigste Eröffnungen: Sizilianisch 85 (78 %), Spanisch 71 (79 %), Englisch 38 (72 %), Damengambit abgelehnt 26 (77 %),
  Russisch 21 (71 %), Caro-Kann 17 (56 %), Katalanisch 16 (72 %), Italienisch 15 (60 %).

**Mit Schwarz** (458 Partien, roh 64 %):

- Gegen 1.e4 (230): 1...c5 40 %, 1...e5 37 %, 1...c6 9 %, 1...g6 4 %. Im Sizilianer nach 2.Sf3 (86): Sc6 45 %, e6 37 %, d6 10 %.
- Gegen Spanisch (39): 3...a6 79 %, 3...Sf6 21 %. Gegen Italienisch (32): 3...Sf6 69 %, 3...Lc5 25 %.
- Gegen 1.d4 (157): 1...Sf6 70 %, 1...d5 20 %. Nach 2.c4 (94): e6 80 %, g6 18 %. Gegen 3.Sc3: Lb4 53 %, d5 41 %.
- Häufigste Eröffnungen: Sizilianisch 93 (59 %), Damengambit abgelehnt 42 (62 %), Spanisch 39 (55 %), Italienisch 33 (70 %),
  Englisch 28 (79 %), Caro-Kann 20 (57 %), Königsindisch 19 (66 %), Nimzo-Indisch 17 (68 %).

**Auf Lichess** (721 Partien, roh 80 % mit Weiß, 77 % mit Schwarz): bunter. Weiß 1.e4 44 %, 1.d4 25 %, 1.Sf3 10 %, 1.b3 6 %,
1.f3 3 %. Schwarz gegen 1.e4: c5 33 %, e5 17 %, c6 13 %, d5 12 %. Das ist Spaß und Übung, kein Turnierrepertoire.

**Bezug zur App:** Carlsen spielt Spanisch gut viermal so oft wie Italienisch, London in jeder siebten d4-Partie, Alapin in
jeder achten Partie gegen Sizilianisch. Gegen 3...Sf6 im Italiener zog er 9-mal 4.d3 und 2-mal 4.Sg5, Evans einmal.

## Vorschläge für die App

1. **Zeile im Coach nach jedem Lernzug:** „Großmeister: 85 % d3, 10 % Sg5. Carlsen: d3 (9 von 11).“ Ab n 30; darunter
   „Bei Großmeistern kaum auf dem Brett (7 Partien).“ Fehlt die Stellung, nichts zeigen.
2. **Zwei Balken nebeneinander:** „Dein Niveau“ aus `human.json`, „Großmeister“ aus `elite.json`. Liegt der häufigste Zug
   30 Punkte oder mehr auseinander, ein Abzeichen „Hier trennt sich Klub von Meister“.
3. **Ehrliches Abzeichen an Fallen und Gambits:** spielt unter 3 % der GM den Lektionszug, „Trickwaffe: gut gegen 1300,
   gegen Starke riskant“ (Fishing Pole, Budapester, Morra). Spielt der Gegner den Fehlzug bei GM nie, „Diesen Fehler macht
   kein Meister, dein Gegner schon“ (Fried Liver, Stafford).
4. **Hinweis „Das kommt später“:** Gegnerzüge mit mindestens 20 % bei GM und unter 6 % im Klub markieren. Daraus neue
   Zweitrunden: London 2...c5, Skandinavisch 3...Dd6, Italienisch 6...a5, Königsgambit 2...d5, Französisch 3.Sd2.
5. **Lektionen nachziehen:** `fried-liver` 8.Ld3 als Hauptzug, 8.Le2 als `ok`; `greco` 6.e5 und 7.Ld2 als `ok`;
   `schottisch-main` 5.Sb3 als `ok`; `fishing-pole` 4...Sxe4 als `ok`; neue Hauptlektion Zweispringer mit 4.d3.
6. **Carlsen-Karte je Gruppe** in der Übersicht: „Carlsen mit Weiß gegen Sizilianisch: 79 % Sf3, 13 % c3 (82 Partien)“.
   Die Zahlen stehen oben; je Stellung liefert `c` in `elite.json` seine Züge.
7. **Punkte sparsam zeigen:** nur wenn der Zug mindestens 100 gezählte Partien hat (n mal Anteil), als „holt 54 %“ ohne
   Ampelfarbe. Unterschiede von ein, zwei Punkten sind Zufall. Immer aus Sicht des Ziehenden.
8. **Stufe „Auf dem Weg zu 2000“:** nach bestandener Falle den Meisterzug derselben Stellung als nächste Lektion anbieten
   und im Fortschritt zeigen, in wie vielen Lernstellungen der eigene Zug der häufigste GM-Zug ist.
9. **Technik:** `elite.json` erst beim Öffnen einer Lektion laden, in `sw.js` eintragen und `C` erhöhen. In README unter
   Quellen „Partien der Lichess-Broadcasts (CC BY-SA 4.0)“ ergänzen; laut Creative Commons einseitig mit GPLv3 vereinbar.

## Grenzen

- Roh sind 74 % der Auftritte Online-Blitz. Der Deckel senkt das in der Grundstellung auf 32 %, in seltenen Varianten
  bleibt Lichess-Blitz aber die Hauptquelle. Die Top 100 allein stehen nicht in `elite.json`, nur in diesem Bericht.
- Die Elite Database endet im November 2025. In 13 Monaten fehlen dort die Titel; sie sind aus den anderen Monaten ergänzt.
- Carlsen je Stellung: meist einstellige Zahlen, also Anekdote statt Statistik. Seine Lichess-Partien enthalten Spaßzüge.
- Nach Änderungen an Lektionen `baum` und `bauen` neu laufen lassen (rund 10 Minuten), sonst fehlen neue Stellungen.
