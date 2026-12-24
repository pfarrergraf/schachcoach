# Kommentare, Pläne und Fallen zu den Eröffnungen der App

Forschungsbericht vom 24.12.2026. Zweck: Grundlage für neue und bessere Lektionen (Zielperson Lichess rund 1300, Ziel 2000).

## Wie dieser Bericht entstanden ist

- **Quellen:** Netzrecherche (Lichess-Blogs von Großmeistern, Chess.com, ChessBase, Wikipedia englisch und deutsch, Wikibooks, Exeter Chess Club, Abschriften von Gesprächen). Jede Aussage trägt eine Quelle. Nichts ist wörtlich übernommen außer kurzen Zitaten unter 20 Wörtern.
- **Legalität:** Jede Zugfolge wurde mit `chess.js` aus dem Repo durchgespielt.
- **Bewertung:** Stockfish 19 (lite, dieselbe Maschine wie `tools/ask.mjs`), Tiefe 18 bis 22. Zahlen stehen **aus Sicht von Weiß** in Bauerneinheiten: `+1.2` heißt Weiß steht besser, `−2.5` heißt Schwarz steht besser.
- **„Menschen“:** Anteile aus `human.json` (1,64 Mio. Lichess-Partien 1200 bis 1499, ohne Bullet). Sie zeigen, was Gegner dieser Stärke wirklich ziehen.
- **Stand der Lektionen:** Beim Schreiben lagen 76 Lektionen vor (während der Recherche kamen `london-sc6` und `london-raid` dazu).

**Ehrliche Grenze:** Für Carlsen, Caruana, Giri und Firouzja ließ sich **keine belastbare eigene Aussage** zum Eröffnungslernen auf Klubniveau finden. Was im Netz dazu kursiert, sind meist Blogs aus zweiter Hand. Belegt sind nur: Carlsen und Nakamura bei Lex Fridman (Abschriften), Naroditsky (Abschriften seiner Speedruns durch einen Lichess-Nutzer), dazu die Großmeister Noël Studer, Max Illingworth, Sam Shankland, Gregory Serper, Avetik Grigoryan und Dorian Rogozenco. YouTube-Videos (GothamChess, Eric Rosen, ChessDojo) konnten nicht inhaltlich geprüft werden; zitiert sind nur Seiten, deren Text lesbar war.

---

## 1. Kurzfazit: Was raten die Besten für 1300 → 2000?

1. **Eröffnung begrenzen, Taktik und eigene Partien zuerst.** GM Noël Studer teilt die Trainingszeit in drei Drittel: Taktik, Spielen und Auswerten, und nur das dritte Drittel für Eröffnung *oder* Endspiel *oder* Strategie. Sein Satz: „Most chess improvers spend way too much time on openings.“ Er verweist darauf, dass zwischen 1800 und 2000 rund 72 % der Partien taktisch entschieden werden. Hikaru Nakamura sagt über sein eigenes Lernen als Kind: „Mostly tactics, actually.“
   Quellen: [Studer, One-Third-Rule](https://lichess.org/@/NoelStuder/blog/the-one-third-rule-how-to-take-control-of-your-chess-training/LMmytfrV); [Nakamura bei Lex Fridman, Abschrift ab etwa 34:00](https://lawwu.github.io/transcripts/oJNvxYEcVAY.html).

2. **Ein Repertoire, wenige Systeme, Abdeckung vor Vielfalt.** Studer: „You only need one opening!“ NM Nate Solon nennt als Regel, erst alle großen Antworten des Gegners abzudecken, bevor man eine zweite Waffe lernt („prioritize coverage over variety“). Der Chess.com-Studienplan für Fortgeschrittene verlangt dasselbe: eine Eröffnung mit Weiß, je eine gegen 1.e4 und 1.d4, und dabei bleiben.
   Quellen: [Studer, 3 Key Traits](https://lichess.org/@/NoelStuder/blog/choosing-the-right-chess-openings-for-beginners--3-key-traits/4nRnrPkW); [Studer, Simple not easy](https://nextlevelchess.com/simple-not-easy); [Solon, How to Learn an Opening](https://lichess.org/@/CheckRaiseMate/blog/how-to-learn-an-opening-in-2023/1Utogv4G); [Chess.com, Studienplan Fortgeschrittene](https://www.chess.com/de/article/view/study-plan-fur-fortgeschrittene-die-eroffnung).

3. **Pläne und Bauernstrukturen statt Zugketten.** GM Sam Shankland lässt Anfänger nur die ersten fünf Züge weniger Eröffnungen merken und fordert: „Learn to develop plans, not just pieces!“ Naroditsky rät, nach jeder gelernten Linie die Endstellung selbst zu untersuchen, bis man das Mittelspiel versteht. Dorian Rogozenco (ChessBase, früher Bundestrainer) sagt sinngemäß, niemand müsse mehr zahllose Varianten pauken. Der deutsche Chess.com-Studienplan nennt Bauernstrukturen wichtiger als Züge.
   Quellen: [Shankland, Study Plan: The Opening](https://www.chess.com/article/view/study-plan-for-beginners-the-opening); [Naroditsky-Zitate, gesammelt von Dsoul20](https://lichess.org/@/Dsoul20/blog/danyas-general-advice--tips-quotes-from-gm-daniel-naroditskys-speedrun-videos/fmPtUgTj); [ChessBase, Understanding instead of memorising](https://en.chessbase.com/post/understanding-instead-of-memorising).

4. **Lernen, was Gegner dieser Stärke wirklich spielen.** GM Max Illingworth baut sein Repertoire unter 1600 nach Lichess-Zahlen und zeigt je Eröffnung, wie man die häufigsten Fehler bestraft. Beispiel: Skandinavisch kommt unter 1600 in 11 % der Partien vor, bei Meistern in 2 %. Das ist genau der Ansatz von `human.json`. **Der größte Hebel dieser Recherche liegt hier:** Mehrere Lektionen behandeln die Meister-Hauptvariante, während die Klubgegner zu 40 bis 60 % etwas anderes ziehen (Abschnitt 4).
   Quelle: [Illingworth, The Best 1.e4 Openings For White Below 1600](https://lichess.org/@/Craze/blog/the-best-1e4-openings-for-white-below-1600/KMQqfqWw), [Studie dazu](https://lichess.org/study/w8FPB8TI).

5. **Fallen als Mustertraining, nicht als Hauptwaffe.** Studer rät, nicht „nur auf Tricks“ zu spielen: Wer die Abwehr kennt, lässt einen mit schlechter Figurenstellung zurück. Naroditsky erlaubt eine Falle ab und zu, wenn sie die eigene Stellung nicht verdirbt („it's fine to do it once in a while“). Solon nennt das Stafford-Gambit ausdrücklich eine schlechte Eröffnung, auch wenn es online gut punktet. Folgerung für die App: `set`-Lektionen bevorzugt dort, wo der Fallenzug ohnehin der beste Zug ist.
   Quellen: wie oben (Studer 3 Key Traits, Naroditsky-Zitate, Solon).

6. **Beweglich bleiben, wenn der Gegner abweicht.** Naroditsky: Bei einem System sei es wichtig, „not to be dogmatic“; wer immer denselben Aufbau spult, scheitert. Bei seltsamen Zügen: zurück zu den Grundsätzen. Das trifft besonders London und Alapin: Die App braucht dort Antworten auf die häufigen Abweichungen, nicht nur den Wunschaufbau.
   Quelle: [Naroditsky-Zitate](https://lichess.org/@/Dsoul20/blog/danyas-general-advice--tips-quotes-from-gm-daniel-naroditskys-speedrun-videos/fmPtUgTj).

7. **Nicht die Eröffnungen der Weltspitze kopieren.** GM Gregory Serper warnt davor, Carlsens Eröffnungen nachzuspielen; man lerne mehr aus Partien schwächerer Spieler mit typischen Fehlern. GM Avetik Grigoryan zählt Najdorf, Grünfeld und Russisch zu den Systemen, die Amateure wegen der nötigen Vorbereitung meiden sollten. Carlsen selbst beschreibt Spitzenvorbereitung als Suche nach Überraschungen („it's all about surprising your opponent“), also als etwas anderes als Klubschach. Folgerung: Najdorf, Sweschnikow, Königsindisch und Nimzo bleiben Überblick; die Tiefe gehört in das einfache Kernrepertoire.
   Quellen: [Serper, Should You Play Openings Like Magnus Carlsen?](https://www.chess.com/article/view/should-you-play-openings-like-magnus-carlsen); [Grigoryan, 5 costly amateur mistakes](https://nextlevelchess.com/5-costly-amateur-mistakes/); [Carlsen bei Lex Fridman, Abschrift ab etwa 24:00](https://lawwu.github.io/transcripts/0ZO28NtkwwQ.html).

8. **Eröffnungsarbeit an die eigenen Partien hängen.** Studer: Nach jeder Partie den ersten Zug außerhalb des eigenen Wissens nachschlagen; so entstehe die wichtigste Eröffnungsarbeit von selbst. Solon ergänzt: ein paar Stunden Überblick, dann spielen, nicht „dozens of hours memorizing lines before you ever play the opening“. Das passt zur Lichess-Auswertung der App: Aus dem ersten Abweichen könnte direkt die passende Lektion vorgeschlagen werden.
   Quellen: [Studer, One-Third-Rule](https://lichess.org/@/NoelStuder/blog/the-one-third-rule-how-to-take-control-of-your-chess-training/LMmytfrV); [Solon](https://lichess.org/@/CheckRaiseMate/blog/how-to-learn-an-opening-in-2023/1Utogv4G).

Deutschsprachig dazu: IM Christof Sielecki rät Einsteigern zu 1.e4 und aktiven Aufbauten statt zurückhaltender Systeme („Immer auf der aktiven Seite bleiben und etwas spielen, was aggressiv ist.“). Quelle: [Chess.com, Interview 2024](https://www.chess.com/de/article/view/christof-sielecki-exklusives-interview-2024).

---

## 2. Befunde je Eröffnungsgruppe

Schreibweise: Züge in englischer SAN wie in den Lektionen. „SF“ = Stockfish aus Sicht von Weiß.

### 2.1 Italienisch und Evans-Gambit (Weiß)

**Pläne**
- Ruhiger Aufbau c3, d3, 0-0, Te1, a4, h3, Springer über d2 und f1 nach g3, dann d4. Steht so in `ital-main`.
- Schnelles Zentrum mit c3 und d4 (Greco, Möller). Der Exeter Chess Club nennt c3 und d4 den Plan A und rät vom starren Aufbau 4.Nc3 mit 5.d3 ab, weil er blockiert und schwer zu gewinnen sei. Quelle: [Exeter CC, The Italian Game for beginners](https://www.exeterchessclub.org.uk/node/737).
- Gegen Zeitverlust des Gegners sofort die Mitte öffnen (d4).

**Was die Gegner wirklich ziehen** (nach 3.Bc4, n = 99.707): Nf6 33 %, Bc5 27 %, **h6 18 %**, d6 7 %, Nd4 4 %.

**Fallen und Motive**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| 3...h6 bestrafen | `e4 e5 Nf3 Nc6 Bc4 h6 d4 exd4 Nxd4 Nxd4 Qxd4` | +1.3 | Nur 25 % spielen 4.d4. Wikipedia nennt 3...h6 Zeitverlust ohne sofortige Widerlegung; d4 ist der beste Zug. |
| Läuferopfer nach 5...Bc5 | `e4 e5 Nf3 Nc6 Bc4 h6 d4 exd4 Nxd4 Bc5 Bxf7+ Kxf7 Qh5+ g6 Qxc5` | +3.5 | 14 % spielen 5...Bc5; nur 4 % der Weißen finden Bxf7+. |
| 4...Nf6 nach h6 | `e4 e5 Nf3 Nc6 Bc4 h6 d4 Nf6 dxe5 Nxe4 Qd5` | +6.1 | 83 % schlagen auf e4. |
| Traxler | `e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7+ Ke7 Bb3 Rf8 d3 d6 Nf3` | +1.0 | 10 % antworten auf Ng5 mit Bc5. Sicher ist Bxf7+. Nach `Nxf7 Bxf2+` gewinnt nur `Kf1` (+1.0); `Kxf2 Nxe4+` ist 0.00, und 60 % schlagen. |
| Fesselung Lg5 zur falschen Zeit | `e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 Bg5 h6 Bh4 g5 Bg3 h5 Nxg5 h4 Nxf7 hxg3 Nxd8 Bg4 Qd2 Nd4 Nc3 Nf3+ gxf3 Bxf3` | Matt in 5 | Richtig ist 9.h4 (+0.3). **Einschränkung:** Das berühmte Matt braucht Mithilfe. Nach `…Qd2 Nd4` hält `h3` (−0.5), und objektiv ist 10...Qe7 stärker als 10...hxg3. 17 % spielen in dieser Stellung 6.Bg5. |
| Gebratene Leber | wie `fried-liver` | +1.0 | 6.Nxf7 und 6.d4 (+0.85) sind beide gut; kein Änderungsbedarf. |

Quellen: [Wikipedia, Italian Game](https://en.wikipedia.org/wiki/Italian_Game); [Lichess-Video IM Astaneh, Anti-Fried-Liver Defense](https://lichess.org/video/_Wni9U2JorE); [Wikipedia, Traxler Counterattack](https://en.wikipedia.org/wiki/Traxler_Counterattack); [Lichess-Video IM Astaneh, Chigorin's Trap](https://lichess.org/video/a_qVyIACktM); [GameKnot, Dubois–Steinitz](https://gameknot.com/annotation.pl/the-1st-world-champion-doesnt-need-his-queen?gm=734); [Wikipedia, Fried Liver Attack](https://en.wikipedia.org/wiki/Fried_Liver_Attack).

**Abgleich:** Es fehlen 3...h6 (18 %), Traxler und das Fesselungsmotiv. Im Evans-Gambit behandelt `evans-main` nur 5...Ba5 (23 %); am häufigsten ist 5...Bc5 (65 %), danach `e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Bc5 d4 exd4 cxd4 Bb4+ Nbd2` (+0.4, `Bd2` nur −0.1, wird aber von 64 % gespielt).

### 2.2 Londoner System (Weiß)

**Pläne**
- Pyramide mit e3, c3, Ld3, Sbd2, Springer nach e5, f4 (in `london-main`).
- Gegen ...c5 und ...Qb6 aktiv mit dxc5 oder Sc3 statt b2 ängstlich zu decken (in `london-b2`, `london-modern`). Wikipedia nennt ...c5 mit ...Qb6 die häufigste Gegenidee und zitiert Georgiev: Nach `…Qb6 Qb3 c4 Qc2 Bf5` muss die Dame nach c1.
- Gegen den symmetrischen Aufbau mit ...Bf5 ist laut Wikipedia der Übergang ins Damengambit mit c4 die stärkste Antwort.

**Was die Gegner ziehen** (nach 2.Bf4, n = 51.717): Nc6 31 %, Nf6 23 %, e6 17 %, **Bf5 16 %**, c5 4 %.

**Fallen und Motive**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Raumgewinn gegen ...Bf5 | `d4 d5 Bf4 Bf5 c4 e6 Nc3 Nf6 e3 c6 Qb3 Qb6 c5 Qxb3 axb3` | +0.8 | Guter, einfacher Plan: b4, b5. |
| Figurengewinn | `… Qb3 Qb6 c5 Bxc5 dxc5 Qxc5` | +3.8 | Schwarz hat nur zwei Bauern für die Figur. |
| **Falsche Netz-Regel „c4 und sofort Db3“** | `d4 d5 Bf4 Bf5 c4 e6 Qb3 Nc6 Qxb7 Nxd4` | −2.2 | 4.Qb3 ist verfrüht: 4...Nc6 (−0.4), und wer b7 nimmt, verliert. Erst Sc3 und e3, Db3 erst nach ...c6. Das Lichess-Blog nennt ...Nc6 als Bauernopfer; die Maschine zeigt, dass es stark ist. |
| Läufer gibt sich auf | `d4 d5 Bf4 Bf5 c4 Bxb1 Rxb1` | +0.9 | Läuferpaar und Tempo. |

Quellen: [Wikipedia, London System](https://en.wikipedia.org/wiki/London_System); [Lichess-Blog, Beating the London System](https://lichess.org/@/CkickyCheck/blog/beating-the-london-system/9qw8qYFP); [de.wikipedia, Londoner System](https://de.wikipedia.org/wiki/Londoner_System).

**Was Starke sagen:** Carlsen, Kamsky und Ding Liren haben es gespielt (Ding gewann damit Partie 6 der WM 2023). Serper und Sielecki raten Lernenden trotzdem eher zu aktiveren Aufbauten; Naroditsky warnt vor sturem Abspulen. Quellen siehe Abschnitt 1.

**Abgleich:** Mit `london-sc6` und `london-raid` ist 2...Nc6 jetzt abgedeckt. Es fehlt 2...Bf5 (16 %). Die Lektionen sind inhaltlich stimmig; `london-modern` spielt mit 5.Nxd5 den besten Zug (+4.8).

### 2.3 Spanisch (Weiß)

**Pläne**
- c3 und d4 mit Te1, Springer über d2 und f1 nach g3 (in `spanisch-main`).
- Gegen passives ...d6 sofort d4 (als zweite Runde vorhanden).
- Gegen frühes ...b5 und ...Bc5: c3 und d4 mit Tempo auf den Läufer.

**Was die Gegner ziehen** (nach 3.Bb5, n = 40.772): d6 25 %, Nf6 21 %, a6 17 %, Bc5 12 %, **Nge7 7 %, Nd4 6 %, Qf6 4 %**. Nach 3...a6 4.Ba4: **b5 49 %**, Nf6 31 %.

**Fallen**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Springer nach d4 nach ...b5 | `e4 e5 Nf3 Nc6 Bb5 a6 Ba4 b5 Bb3 Nd4 Nxd4 exd4 Bxf7+ Kxf7 Qh5+ g6 Qd5+ Kg7 Qxa8` | +2.8 | 5 % spielen 5...Nd4. |
| Klassisch mit ...d6 | `e4 e5 Nf3 Nc6 Bb5 Bc5 c3 d6 d4` | +1.1 | Steht in `traps.json`; `…Bb6 d5` gewinnt eine Figur (+3.8). |
| Berliner Falle, Tarrasch-Falle | vorhanden | | geprüft, stimmig. |
| Arche-Noah (für Weiß meiden) | `… Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5` | | In der App nur aus schwarzer Sicht; Weiß sollte 8.c3 oder 8.Bd5 kennen. |

Quellen: [Wikipedia, Ruy Lopez](https://en.wikipedia.org/wiki/Ruy_Lopez); [Wikipedia, Noah's Ark Trap](https://en.wikipedia.org/wiki/Noah%27s_Ark_Trap); [Wikipedia, Tarrasch Trap](https://en.wikipedia.org/wiki/Tarrasch_Trap); [de.wikipedia, Spanische Partie](https://de.wikipedia.org/wiki/Spanische_Partie).

**Abgleich:** `spanisch-main` folgt der geschlossenen Hauptvariante bis Zug 12, die auf diesem Niveau kaum entsteht. Es fehlen 4...b5 (jede zweite Partie nach 3...a6), 3...Nge7 (bestes Rezept `Nc3`, +0.65), 3...Nd4 (`Nxd4 exd4 O-O`, +0.4) und 3...Qf6 (`Nc3`, +0.7).

### 2.4 Schottisch (Weiß)

**Pläne**
- Mitte öffnen, Dame oder Springer zentral, lange Rochade gegen ...d6-Aufbauten.
- Gegen 4...Nf6 die Mieses-Variante `Nxc6 bxc6 e5`. Wikipedia nennt sie die wohl prüfendste Linie; Kasparow hat Schottisch wiederbelebt und oft so gespielt.
- Gegen 4...Bc5 mit Le3, c3, Lc4 (vorhanden).

**Was die Gegner ziehen** (nach 4.Nxd4, n = 21.278): **Nxd4 54 %**, Bc5 15 %, Nf6 10 %, Qf6 6 %. Nach `Nxd4 Qxd4`: d6 32 %, **Nf6 22 %, c5 16 %, b6 10 %**.

**Fallen**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Vorstoß gegen den Springer | `e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4 Nf6 e5 Qe7 Be2 Ng8 Nc3` | +2.7 | Nur 39 % der Weißen finden 6.e5. |
| Springer am Rand | `… Nf6 e5 Nh5 g4` | +5.3 | 19 % ziehen nach h5. |
| ...c5 jagt die Dame | `… Qxd4 c5 Qe3` | +1.8 | Loch auf d5; danach Sc3, Dg3. |
| ...b6 | `… Qxd4 b6 Nc3 Bb7 Qe5+` | +1.3 | |
| 4...Qf6 sofort | `… Nxd4 Qf6 Nb5` | 0.0 | **Netz-Tipp „Sb5 gewinnt“ stimmt nicht**: `…Bc5` hält. Besser ruhig Sf3 (+0.3) oder Le3 mit c3 (+0.2). |

Quellen: [Wikipedia, Scotch Game](https://en.wikipedia.org/wiki/Scotch_Game); [de.wikipedia, Schottische Partie](https://de.wikipedia.org/wiki/Schottische_Partie); `traps.json` (Lolli-Variante).

**Abgleich:** Die Hauptlinie der Lektion (4...Bc5) trifft 15 % der Partien. 4...Nxd4 steht nur als dritte Runde mit ...d6. Die drei häufigsten Fehler danach und 4...Nf6 fehlen.

### 2.5 Damengambit (Weiß), mit Englund und Albin

**Pläne**
- Gegen 2...e6: Abtauschvariante mit Karlsbader Struktur und Minderheitsangriff (Tb1, b4, b5) oder Zentrum mit f3 und e4.
- Gegen 2...dxc4: e3, Lxc4, Rochade; den Bauern c4 lässt man sich nicht festhalten (`qga`).
- Gegen 2...Nf6 (Marshall): auf d5 nehmen und mit e4 das Zentrum besetzen.
- Gegen frühes ...Bf5 oder ...Bg4 im Slawen: cxd5 und Db3 beziehungsweise Se5.

**Was die Gegner ziehen** (nach 2.c4, n = 58.622): dxc4 32 %, e6 21 %, **Nf6 17 %**, c6 14 %, Bf5 4 %, Nc6 4 %, e5 3 %. Im Slawen nach 3.Nc3: **Bf5 21 %**; nach 3.Nf3 Nf6 4.Nc3: **Bg4 29 %, Bf5 28 %**. Englund: 1.d4 e5 kommt in **8 %** aller 1.d4-Partien; danach Nc6 40 %, **d6 26 %, Bc5 16 %, f6 9 %**.

**Fallen**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Marshall, Springer nach b4 | `d4 d5 c4 Nf6 cxd5 Nxd5 e4 Nb4 Qa4+ N8c6 d5` | +4.4 | 7 % spielen 4...Nb4. |
| Marshall Hauptweg | `d4 d5 c4 Nf6 cxd5 Nxd5 e4 Nf6 Nc3 e5 Nf3 exd4 Qxd4 Qxd4 Nxd4` | +0.5 | Die US-Chess-Spalte „GM Joel“ nennt 4.Nf3 genauer; die Maschine sieht 4.e4 (+0.6) und 4.Nf3 (+0.6 bis +0.9) gleichwertig. Für die App ist 4.e4 einfacher. |
| Slawisch, Läufer zu früh | `d4 d5 c4 c6 Nc3 Bf5 cxd5 cxd5 Qb3 Qb6 Qxb6 axb6 Nxd5` | +3.7 | Auch `…Qb3 Qc7 Nxd5` (+5.0). Gegen beste Abwehr `…Bc8` bleibt +0.6. |
| Dieselbe Idee mit Springern | `d4 d5 c4 c6 Nf3 Nf6 Nc3 Bf5 cxd5 cxd5 Qb3 Qb6 Nxd5 Nxd5 Qxd5 e6 Qb3` | +1.1 | Glatter Mehrbauer. |
| **Achtung Zwischenschach** | `… Qb3 Qb6 Nxd5 Qxb3 Nc7+ Kd7 axb3 Kxc7` | −3.6 | Erst `axb3` zurücknehmen, das Schach läuft nicht weg. |
| Slawisch mit ...Bg4 | `d4 d5 c4 c6 Nf3 Bg4 Ne5` | +1.2 | |
| Angenommen, Läufer e6 | `d4 d5 c4 dxc4 e3 Be6 Bxc4 Bxc4 Qa4+ b5` | −5.3 | Für Weiß meiden: nicht sofort auf c4 nehmen, erst Sc3 oder Sf3. |
| Baltisch | `d4 d5 c4 Bf5 cxd5 Bxb1 Qa4+` | +0.7 | |
| Englund 2...Bc5 | `d4 e5 dxe5 Bc5 Nf3 d6 exd6 Ne7 dxe7 Bxf2+ Kxf2 Qxd1` | −4.0 | Dame weg. Richtig `…Ne7 Nc3 cxd6 Ne4` (+2.0). |
| Englund 2...f6 | `d4 e5 dxe5 f6 e4 fxe5 Qh5+` | +7.4 | Sicherer Standard: `d4 e5 dxe5 f6 Nf3 fxe5 Nxe5 Nf6 Bg5` (+1.4). |
| Englund 2...d6 | `d4 e5 dxe5 d6 Nf3 Nc6 Bg5 Qd7 exd6 Bxd6 Nc3` | +1.6 | 71 % nehmen sofort auf d6 (+1.0); 3.Nf3 ist stärker. |
| Lasker-Falle (Albin) | `d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+` | −6.7 | vorhanden, stimmig. |

Quellen: [Wikipedia, Marshall Defense](https://en.wikipedia.org/wiki/Marshall_Defense); [US Chess, GM Joel on the Marshall Defense](https://uschess.org/content/view/8213/341) (nur über die Suchvorschau gelesen); [Chess.com-Blog, The Ever Popular (and Incorrect) Marshall Defense](https://www.chess.com/blog/Draconis/the-ever-popular-and-incorrect-marshall-defense); [Wikipedia, Slav Defense](https://en.wikipedia.org/wiki/Slav_Defense); [GameKnot, Slav 4...Bf5 refutation](https://gameknot.com/annotation.pl/slav-4-bf5-refutation?gm=14455); [de.wikipedia, Karlsbader Struktur](https://de.wikipedia.org/wiki/Karlsbader_Struktur); [de.wikipedia, Minoritätsangriff](https://de.wikipedia.org/wiki/Minorit%C3%A4tsangriff); [Chess.com, Carlsbad Pawn Structure](https://www.chess.com/terms/carlsbad-pawn-structure-chess); [ChessBase, How to Defend Against a Minority Attack](https://en.chessbase.com/post/the-winning-academy-28-how-to-defend-against-a-minority-attack); [Wikipedia, Englund Gambit](https://en.wikipedia.org/wiki/Englund_Gambit); [de.wikipedia, Englund-Gambit](https://de.wikipedia.org/wiki/Englund-Gambit); [Wikipedia, Lasker Trap](https://en.wikipedia.org/wiki/Lasker_Trap).

**Hinweis zur Netz-Aussage „Db3 gewinnt einen Bauern“:** Die englische Wikipedia nennt für Schwarz das Gambit `…Qb3 Nc6 Qxb7 Bd7`. Die Maschine gibt Weiß dort trotzdem klaren Vorteil (`…Nc6 Nf3 e6 Qxb7`, +1.5).

**Abgleich:** Die Gruppe besteht nur aus drei Fallen-Lektionen. Es gibt keine Hauptvariante für Weiß. Es fehlen: Marshall (17 %), Slawisch (14 %), Abtauschvariante, und die Hälfte der Englund-Partien.

### 2.6 Gegen Sizilianisch (Weiß)

**Pläne**
- Alapin: c3 und d4, volles Zentrum; gegen ...d6 oder ...g6 den Springer mit d5 vertreiben. Illingworth empfiehlt Alapin unter 1600 als bestpunktende und leicht verständliche Wahl. Laut Wikipedia spielten es auch Anand, Kasparow, Karpow, Kramnik und Carlsen (Weltcup 2023).
- Offen: gegen den Drachen Le3, f3, Dd2, lange Rochade (vorhanden).
- Morra: Türme auf c1 und d1, De2, e5-Motive (vorhanden).

**Was die Gegner ziehen:** Auf 2.c3 (n = 6.103): **Nc6 43 %, d6 16 %, e6 15 %**, d5 7 %, Nf6 6 %. Nach `Nc6 d4 cxd4 cxd4`: e6 36 %, d5 22 %, d6 12 %, g6 12 %. Im offenen Sizilianer nach 2...Nc6 4.Nxd4: g6 24 %, e5 23 %, **Nxd4 18 %**.

**Fallen**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Alapin, Dame geht verloren | `e4 c5 c3 Nc6 d4 cxd4 cxd4 d5 exd5 Qxd5 Nf3 Bg4 Be2 Bxf3 Bxf3 Qxd4 Bxc6+ bxc6 Qxd4` | +9.4 | Gleiches Motiv nach 2...d5. |
| Alapin, d5 gegen den Springer | `e4 c5 c3 Nc6 d4 cxd4 cxd4 d6 d5 Ne5 f4 Ng6 Nc3` | +2.6 | 90 % ziehen den Springer nach e5. |
| Alapin, ...g6 | `e4 c5 c3 Nc6 d4 cxd4 cxd4 g6 d5 Nb8 Qd4` | +2.0 | |
| **Achtung** | `… exd5 Qxd5 Nc3 Qxd4` | −0.4 | 6.Nc3 verliert den Bauern d4; erst 6.Nf3. |
| Netz-Falle „Sb5“ | `e4 c5 c3 d5 exd5 Qxd5 d4 Nc6 Nf3 cxd4 cxd4 Bg4 Nc3 Bxf3 gxf3 Qxd4 Qxd4 Nxd4 Nb5` | +0.6 | **Überschätzt:** kein Gewinn, nur kleiner Vorteil. |
| Magnus-Smith-Falle | `e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bc4 g6 Nxc6 bxc6 e5 dxe5 Bxf7+ Kxf7 Qxd8` | +6.5 | Auf `…e5 Ng4` bleibt es mit `Bf4` bei +0.6. 30 % spielen dort 6...g6. |
| Drache mit ...Ng4 | `e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Ng4 Bb5+ Bd7 Qxg4` | +6.2 | Klassiker; gehört als Widerlegung in beide Drachen-Lektionen. |
| Offener Sizilianer, 4...Nxd4 | `e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nxd4 Qxd4` | +1.05 | Einfacher Vorteil, fehlt. |

Quellen: [Illingworth](https://lichess.org/@/Craze/blog/the-best-1e4-openings-for-white-below-1600/KMQqfqWw); [Wikipedia, Alapin Variation](https://en.wikipedia.org/wiki/Sicilian_Defence,_Alapin_Variation); [Wikibooks, 2.c3](https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...c5/2._c3); [Chess.com, Alapin Sicilian](https://www.chess.com/openings/Alapin-Sicilian-Defense); [Wikipedia, Magnus Smith Trap](https://en.wikipedia.org/wiki/Magnus_Smith_Trap); [Wikipedia, Dragon Variation](https://en.wikipedia.org/wiki/Sicilian_Defence,_Dragon_Variation); [Wikipedia, Siberian Trap](https://en.wikipedia.org/wiki/Siberian_Trap).

**Abgleich:** `alapin` behandelt nur 2...Nf6 (6 % der Antworten). 2...Nc6, 2...d6 und 2...e6 (zusammen 74 %) fehlen. Im offenen Sizilianer fehlt 4...Nxd4.

### 2.7 Gegen Französisch (Weiß)

**Pläne**
- Vorstoß: d4 halten mit c3, Sf3; gegen ...Qb6 entweder a3 mit b4 oder Le2 mit Sa3 und Sc2.
- Milner-Barry (Ld3 mit Bauernopfer) als scharfe Alternative.
- Studer hält den Vorstoß für anspruchsvoll, weil jeder Zug zählt, und nennt 6.a3 als tiefe Idee; er empfiehlt Einsteigern den Abtausch. Illingworth empfiehlt 3.Nd2.

**Was die Gegner ziehen:** Nach `e5 c5 c3` (n = 6.372): Nc6 57 %, **cxd4 16 %, Qb6 13 %, c4 6 %**. Nach `…Nc6 Nf3 Qb6`: Weiße ziehen Be2 18 %, **Be3 16 % (schlecht, −1.4)**, Bd3 14 %, b3 12 %.

**Fallen**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Damenfalle auf d4 | wie `french-adv` | | vorhanden, stimmig. |
| Bauernopfer nach ...Bd7 | `… Bd3 cxd4 cxd4 Bd7 O-O Nxd4 Nxd4 Qxd4 Nc3` | −0.7 bis 0.0 | Gambit; die Lektion sagt das bereits ehrlich. |
| Ruhige Wege | `… Qb6 a3 c4 Nbd2 Na5 Be2 Bd7 O-O` | +0.2 | 6.a3 (+0.5) und 6.Be2 (+0.35) geben mehr als 6.Bd3 (+0.2). |
| Früh ...c4 | `e4 e6 d4 d5 e5 c5 c3 c4 b3` | +0.85 | Hebel b3 sofort. |

Quellen: [Studer, 3 Key Traits](https://lichess.org/@/NoelStuder/blog/choosing-the-right-chess-openings-for-beginners--3-key-traits/4nRnrPkW); [Illingworth](https://lichess.org/@/Craze/blog/the-best-1e4-openings-for-white-below-1600/KMQqfqWw); [Wikipedia, French Defence](https://en.wikipedia.org/wiki/French_Defence).

**Abgleich:** Es gibt nur die Fallen-Lektion. Eine Plan-Lektion (a3 oder Le2, dazu 4...cxd4, 4...c4, 5...Bd7) fehlt. Kein Fehler in der bestehenden Lektion.

### 2.8 Gegen Caro-Kann (Weiß)

- Geprüft: `caro-smother` und `caro-vorstoss` sind stimmig. Die Widerlegung `e4 c6 d4 d5 e5 Bf5 h4 e6 g4` steht bei +4.0.
- Illingworth nennt Caro-Kann die bestpunktende schwarze Verteidigung unter 1600 und empfiehlt 3.f3 als Gegenüberraschung. Für die App ist der Vorstoß mit h4 gut gewählt.
- Lücke: keine. Quellen: [Illingworth](https://lichess.org/@/Craze/blog/the-best-1e4-openings-for-white-below-1600/KMQqfqWw); [Wikipedia, Caro–Kann Defence](https://en.wikipedia.org/wiki/Caro%E2%80%93Kann_Defence).

### 2.9 Gegen Skandinavisch (Weiß)

- Verteilung nach 3.Nc3 (n = 42.348): Qa5 35 %, Qd8 33 %, Qe6+ 16 %, Qe5+ 11 %, Qd6 4 %. Alle vier häufigen Züge sind abgedeckt.
- Kleine Lücke: 3...Qd6, etwa `e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 Bg4 h3 Bh5 g4 Bg6 Ne5` (+1.0).
- Quellen: [Illingworth](https://lichess.org/@/Craze/blog/the-best-1e4-openings-for-white-below-1600/KMQqfqWw); [Wikipedia, Scandinavian Defense](https://en.wikipedia.org/wiki/Scandinavian_Defense).

### 2.10 Gegen Pirc und Modern (Weiß)

- Der Aufbau Le3, Dd2, f3, lange Rochade, h4 entspricht Illingworths Empfehlung unter 1600. Kein Änderungsbedarf. Quelle: [Illingworth](https://lichess.org/@/Craze/blog/the-best-1e4-openings-for-white-below-1600/KMQqfqWw).

### 2.11 Gegen Seltenes (Weiß): Philidor, Russisch, Damiano

**Was die Gegner ziehen** (nach 2.Nf3, n = 334.258): Nc6 65 %, **d6 16 %**, Nf6 9 %. Mit Weiß triffst du Philidor (53.581 Partien) öfter an, als du selbst Spanisch (40.772) oder Schottisch (46.465) aufs Brett bekommst. Nach 3.d4: exd4 45 %, **Bg4 22 %**, Nc6 9 %, f6 6 %. Russisch nach 3.Nxe5: Nc6 38 %, Nxe4 19 %, **d6 17 %, Qe7 15 %**.

**Fallen**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Opernpartie | `e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O` | +7.6 | 58 % spielen 6...Nf6. Morphys 8.Nc3 und 8.Qxb7 gewinnen beide. |
| Bauer weg | `e4 e5 Nf3 d6 d4 Bg4 dxe5 dxe5 Qxd8+ Kxd8 Nxe5` | +3.2 | |
| Hanham-Falle 1 | `e4 e5 Nf3 d6 d4 Nd7 Bc4 Be7 dxe5 Nxe5 Nxe5 dxe5 Qh5 g6 Qxe5` | +2.7 | |
| Hanham-Falle 2 | `e4 e5 Nf3 d6 d4 Nd7 Bc4 Be7 dxe5 dxe5 Qd5` | +6.1 | |
| Philidor Hauptweg | `e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Bf4 O-O Qd2 Nc6 O-O-O` | +0.9 | Plan: f3, g4, h4. |
| 3...Nc6 | `e4 e5 Nf3 d6 d4 Nc6 d5 Nce7 c4` | +1.1 | |
| Russisch 3...Qe7 | `e4 e5 Nf3 Nf6 Nxe5 Qe7 d4 d6 Nf3 Qxe4+ Be2` | +0.9 | fehlt. |
| Légal, Damiano, Stafford, Blackburne | vorhanden | | geprüft, stimmig. |

Quellen: [Wikipedia, Opera Game](https://en.wikipedia.org/wiki/Opera_Game); [de.wikipedia, Opernpartie](https://de.wikipedia.org/wiki/Opernpartie); [Wikipedia, Philidor Defence](https://en.wikipedia.org/wiki/Philidor_Defence); [de.wikipedia, Philidor-Verteidigung](https://de.wikipedia.org/wiki/Philidor-Verteidigung); [Wikipedia, Légal Trap](https://en.wikipedia.org/wiki/L%C3%A9gal_Trap); [de.wikipedia, Seekadettenmatt](https://de.wikipedia.org/wiki/Seekadettenmatt); [Wikipedia, Petrov's Defence](https://en.wikipedia.org/wiki/Petrov%27s_Defence).

**Abgleich:** Für die zweithäufigste Antwort auf 2.Nf3 gibt es nur das Légal-Matt. Hauptlinie, Opernpartie und Hanham-Fallen fehlen.

### 2.12 Offene Spiele 1.e4 e5 (Schwarz)

**Pläne**
- Gesunder Aufbau mit ...Lc5, ...d6, ...a6, ...La7, dann ...d5 (in `offen-italienisch`). Der Exeter Chess Club nennt ...d5 die Schlüsselidee für Schwarz.
- Gegen Gambits: Material zurückgeben und entwickeln (Schlechter gegen das Nordische Gambit).
- Gegen frühe Damenzüge (Mittelgambit, Schäfermatt): mit Tempo entwickeln.

**Was die Gegner ziehen:** Zweiter Zug von Weiß (n = 533.471): Nf3 63 %, Bc4 12 %, Nc3 7 %, **d4 6 %**, f4 4 %. Nach 2...Nc6: Bc4 42 %, d4 21 %, Bb5 18 %, **Nc3 12 %**. Im Zweispringerspiel: d3 31 %, Ng5 31 %, **Nc3 19 %**. Nach `…Nf6 d3 Bc5`: **Ng5 17 %**, Bg5 16 %. Im Vierspringerspiel: **Bc4 36 %**.

**Fallen und Motive**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Gabeltrick | `e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3 Nxe4 Nxe4 d5 Bd3 dxe4 Bxe4 Bd6 O-O O-O` | −0.05 | 4...Nxe4 ist der beste Zug; nur 13 % spielen ihn. |
| Weiß opfert auf f7 | `… Nxe4 Bxf7+ Kxf7 Nxe4 d5 Neg5+ Kg8` | −2.5 | 11 % der Weißen wählen das. |
| Läufer nach b5 | `… Nxe4 Nxe4 d5 Bb5 dxe4 Nxe5 Qg5 Nxc6 Qxb5` | −2.6 | steht in `traps.json`. |
| Über Vierspringer | `e4 e5 Nf3 Nc6 Nc3 Nf6 Bc4 Nxe4 Nxe4 d5 Bxd5 Qxd5 Nc3 Qa5` | −1.2 | Gleiche Idee, andere Zugfolge. |
| Springer g5 ins Leere | `e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 Ng5 O-O Nxf7 Rxf7 Bxf7+ Kxf7 O-O d5` | −3.2 | Zwei Figuren für Turm und Bauer. 24 % der Weißen nehmen auf f7. |
| Schlechter gegen Nordisch | `e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6 Bxf7+ Kxf7 Qxd8 Bb4+ Qd2 Bxd2+ Nxd2` | 0.0 | Laut Wikipedia von Schlechter empfohlen; gilt als ausgeglichen. 5...d5 gehört nicht einmal zu den acht häufigsten Zügen. |
| Mittelgambit | `e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4 Bd2 O-O O-O-O Re8` | −0.3 | Nach `…Qd1 Nf6 Nc3 Bb4` schon −0.75. |
| Halloween | `e4 e5 Nf3 Nc6 Nc3 Nf6 Nxe5 Nxe5 d4 Ng6 e5 Ng8 Bc4 d5` | −1.9 | Ruhig bleiben, Figur behalten. |
| Fesselungsfalle (aus schwarzer Sicht) | siehe 2.1 | | Als `set` nur mit dem Hinweis, dass das Matt Mithilfe braucht. |

Quellen: [Exeter CC](https://www.exeterchessclub.org.uk/node/737); [Wikipedia, Four Knights Game](https://en.wikipedia.org/wiki/Four_Knights_Game); [Wikipedia, Two Knights Defense](https://en.wikipedia.org/wiki/Two_Knights_Defense); [Wikipedia, Danish Gambit](https://en.wikipedia.org/wiki/Danish_Gambit); [de.wikipedia, Nordisches Gambit](https://de.wikipedia.org/wiki/Nordisches_Gambit); [Wikipedia, Center Game](https://en.wikipedia.org/wiki/Center_Game); [de.wikipedia, Mittelgambit](https://de.wikipedia.org/wiki/Mittelgambit); [Wikipedia, Fishing Pole Trap](https://en.wikipedia.org/wiki/Fishing_Pole_Trap); [Wikipedia, Mortimer Trap](https://en.wikipedia.org/wiki/Mortimer_Trap).

**Abgleich:** Die Gruppe ist breit, aber gegen die häufigsten ruhigen Züge dünn: 4.Nc3 (Gabeltrick), 4.d3 mit Ng5, 2.d4 (Mittelgambit und Nordisch) und das Vierspringerspiel fehlen. `fishing-pole` und die Mortimer-Falle sind ehrlich als schwächer gekennzeichnet; das passt zu Punkt 5 im Kurzfazit.

### 2.13 Sizilianisch (Schwarz): alle Systeme und Nebenvarianten

**Pläne**
- Beschleunigter Drache: Läufer g7, ...d5 in einem Zug, gegen Maroczy dunkle Felder (vorhanden).
- Gegen Nebenvarianten e6 und d5 (vorhanden gegen Lc4, Alapin, Grand Prix).
- Rossolimo: ...g6, ...Lg7, nach Lxc6 mit dem d-Bauern nehmen und ...e5 aufbauen.

**Was die Gegner ziehen:** Zweiter Zug (n = 115.602): Nf3 47 %, Bc4 16 %, **d4 9 %**, Nc3 8 %, c3 5 %, f4 4 %. Nach `d4 cxd4`: **Qxd4 60 %**, c3 25 %. Nach `Nf3 Nc6`: d4 31 %, Bc4 30 %, **Bb5 13 %**. Im Najdorf sagt Nakamura: „white is the one who has the choices“. Das spricht dafür, Najdorf nur als Überblick zu führen.

**Fallen und Motive**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Dame auf d4 | `e4 c5 d4 cxd4 Qxd4 Nc6 Qd1 Nf6 Nc3 g6 Nf3 Bg7 Bc4 O-O O-O d6` | +0.2 | Drachen-Aufbau mit Mehrtempo. 47 % ziehen die Dame nach d1. |
| Rossolimo | `e4 c5 Nf3 Nc6 Bb5 g6 Bxc6 dxc6 d3 Bg7 h3 Nf6 Nc3 O-O Be3 b6 Qd2 e5` | +0.5 | 43 % tauschen sofort. Fehler der eigenen Seite: 3...a6 (21 %) kostet nach `Bxc6` Struktur (+0.7). |
| Drache, ...Ng4 zu früh | `… g6 Be3 Ng4 Bb5+` | +4.7 | Erst ...Lg7. Fehlt als Warnung. |
| Levenfish, Sibirisch, ...Db6 | vorhanden | | geprüft, stimmig. |

Quellen: [ChessBase, The Rossolimo of the champions](https://en.chessbase.com/post/the-rossolimo-of-the-champions); [Lichess-Video, Rossolimo Attack](https://lichess.org/video/iddK1iAVP70); [Wikipedia, Sicilian Defence](https://en.wikipedia.org/wiki/Sicilian_Defence); [Nakamura bei Lex Fridman](https://lawwu.github.io/transcripts/oJNvxYEcVAY.html).

**Abgleich:** Es fehlen 2.d4 mit 3.Qxd4 (jede zwanzigste Sizilianisch-Partie) und Rossolimo. Die Überblicke Najdorf, Sweschnikow, Taimanow sind als solche gekennzeichnet und in Ordnung.

### 2.14 Caro-Kann (Schwarz)

**Pläne**
- Vorstoß: Läufer nach f5, ...e6, dann ...c5; den Läufertausch auf d3 begrüßen. Wikibooks und Chess.com nennen 5...c5 in der kurzen Variante als besten Gegenschlag.
- Abtausch: ...Sc6, ...Sf6, ...Lg4, ...e6, ...Ld6; Springer nicht nach b5 lassen.
- Gegen 2.Lc4 sofort ...d5.

**Was die Gegner ziehen:** Zweiter Zug (n = 84.515): d4 38 %, **Nf3 33 %, Bc4 10 %**. Nach `d4 d5`: **e5 52 %, exd5 23 %**, Nc3 18 %. Nach `e5 Bf5`: Nf3 37 %, Bd3 20 %, Nc3 9 %, f4 7 %, h4 4 %. Nach `exd5 cxd5`: Nc3 35 %, Nf3 31 %, c4 11 %, Bd3 11 %.

**Fallen und Motive**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Kurze Variante | `e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 cxd4 Nxd4 Ne7 O-O Nbc6` | +0.6 | |
| Läufertausch | `e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 Qxd3 e6 Nf3 Qa5+ c3 Qa6` | +0.3 | Idee Damentausch auf den weißen Feldern. |
| h4 richtig beantworten | `e4 c6 d4 d5 e5 Bf5 h4 h5` | +0.3 | `…h4 e6 g4` verliert den Läufer (+4.0); 39 % tappen hinein. |
| Springer b5 im Abtausch | `e4 c6 d4 d5 exd5 cxd5 Nc3 Nf6 Bf4 Nc6 Nb5` | +1.4 | Meiden mit `…Bf4 a6` (+0.1). Nach `…Nb5 Qa5+ c3` sogar +2.7. |
| 2.Lc4 | `e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Nc6 Nf3 Bg4` | −0.2 | Schwarz steht nach drei Zügen bequem. |
| Zweispringer | `e4 c6 Nf3 d5 Nc3 Bg4 h3 Bxf3 Qxf3 e6 d4 Nf6` | +0.3 | |

Quellen: [Wikibooks, Caro-Kann Advance](https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...c6/2._d4/2...d5/3._e5); [Chess.com, Knight Maneuvers Against the Advance Caro-Kann](https://www.chess.com/article/view/kt-maneuvers-against-the-advance-caro-kann); [Lichess-Video, Caro-Kann Advance: Ideas, Plans](https://lichess.org/video/kRmwIRYnm8A); [de.wikipedia, Caro-Kann-Verteidigung](https://de.wikipedia.org/wiki/Caro-Kann-Verteidigung); [Illingworth](https://lichess.org/@/Craze/blog/the-best-1e4-openings-for-white-below-1600/KMQqfqWw).

**Abgleich:** **Größte Lücke der App.** `caro-main` behandelt nur 3.Nc3 dxe4, also rund 7 % der Caro-Kann-Partien. Vorstoß, Abtausch, 2.Nf3 und 2.Bc4 fehlen ganz.

### 2.15 Damengambit abgelehnt (Schwarz)

**Pläne**
- Tartakower mit ...b6 und ...Lb7 (in `qgd-main`).
- Karlsbader Struktur aus schwarzer Sicht: ...c6, ...Te8, ...Sf8, Springer nach e4 oder g6, Läufer f5 tauschen; gegen b4 hilft ...a5 oder ...b5 mit Springer nach c4. Quellen: [ChessBase, Minority Attack](https://en.chessbase.com/post/the-winning-academy-28-how-to-defend-against-a-minority-attack); [de.wikipedia, Minoritätsangriff](https://de.wikipedia.org/wiki/Minorit%C3%A4tsangriff).
- Cambridge Springs mit ...Da5 als aktive Alternative.

**Was die Gegner ziehen** (nach `c4 e6 Nc3 Nf6`, n = 6.325): Bg5 31 %, Nf3 28 %, cxd5 12 %, e3 10 %, Bf4 7 %.

**Fallen**

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Cambridge-Springs-Falle | `d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5 Nd2 Bb4 Qc2 O-O Bd3 dxc4 Bxf6 cxd3 Qxd3 Nxf6` | −6.2 | Wikipedia und Exeter nennen 9.Bd3 den Fehler. ...Da5 ist gesund (+0.2). |
| Früh Ld3 | `… Nf3 Qa5 Bd3 Ne4 Bxe4 dxe4 Ne5 Bb4` | +0.3 | Kein Gewinn, aber bequemes Spiel. |
| Elefantenfalle | vorhanden | | stimmig; passt als Vorstufe zu Cambridge Springs (gleiche Zugfolge 4...Nbd7). |

Quellen: [Wikipedia, Cambridge Springs Defense](https://en.wikipedia.org/wiki/Queen%27s_Gambit_Declined,_Cambridge_Springs_Defense); [de.wikipedia, Cambridge-Springs-Variante](https://de.wikipedia.org/wiki/Cambridge-Springs-Variante); [Exeter CC, Cambridge Springs](https://exeterchessclub.org.uk/node/826); [Wikipedia, Elephant Trap](https://en.wikipedia.org/wiki/Elephant_Trap).

**Abgleich:** `qgd-main` endet nach sieben Zügen und hat keine zweite Runde. Abtausch (12 %), 4.Nf3 (28 %) und die Antworten auf 2.Nf3, 2.e3 und 2.Nc3 (zusammen 37 % aller 1.d4-d5-Partien) fehlen.

### 2.16 Königsindisch (Schwarz)

**Was die Gegner ziehen:** Nach `d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O` (n = 1.407): **Bd3 27 %**, Be2 24 %, Bg5 14 %, Be3 9 %, h3 8 %, e5 5 %. Die Mar-del-Plata-Hauptvariante der Lektion entsteht selten.

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Früher Vorstoß e5 | `d4 Nf6 c4 g6 Nc3 Bg7 e4 O-O e5 Ne8 f4 d6 Nf3 dxe5 fxe5 c5` | −0.4 | 23 % ziehen den Springer nach h5 und verlieren ihn nach `g4` (+4.4). |
| Vorstoß nach ...d6 | `d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 e5 dxe5 dxe5 Qxd1+ Kxd1 Ng4` | −2.8 | |
| Gegen Ld3 | `… Nf3 O-O Bd3 Bg4 Be2 Nfd7` oder `… Bd3 Nc6 O-O e5 d5 Nd4` | +0.5 | Der Läufer d3 deckt d4 nicht; Fesselung oder Springer nach d4. |
| Gegen Lg5 | `… Nf3 O-O Bg5 h6 Bh4 c5` | +0.4 | Passt zum Merksatz der Lektion. |

Quellen: [Wikipedia, King's Indian Defence](https://en.wikipedia.org/wiki/King%27s_Indian_Defence); Zahlen aus `human.json`.

**Abgleich:** `kid-main` ist richtig, trifft aber selten. Ergänzen: Antworten auf Ld3, Lg5, h3 und den frühen Vorstoß.

### 2.17 Slawisch (Schwarz)

- Hauptgefahr für die Zielgruppe: Läufer zu früh nach f5 oder g4 (siehe 2.5). In der Stellung der Lektion nach `d4 d5 c4 c6 Nf3 Nf6 Nc3` spielen 28 % Bf5 und 29 % Bg4; beides kostet (+0.7 und +0.9).
- Die Lektion `slav-main` zieht richtig erst ...dxc4. Der Ideentext („damit dein Damenläufer nach f5 kommt, bevor du ...e6 spielst“) lädt aber zum Fehler ein.
- Nach 4.e3 ist ...Bf5 dagegen in Ordnung (`…e3 Bf5 cxd5 cxd5 Qb3 Qc7`, +0.2); so steht es in der zweiten Runde.
- Quellen: [Wikipedia, Slav Defense](https://en.wikipedia.org/wiki/Slav_Defense); [de.wikipedia, Slawische Verteidigung](https://de.wikipedia.org/wiki/Slawische_Verteidigung); [GameKnot](https://gameknot.com/annotation.pl/slav-4-bf5-refutation?gm=14455).

### 2.18 Nimzo-Indisch (Schwarz)

**Was die Gegner ziehen** (nach 3...Bb4, n = 1.293): **Bd2 20 %**, Bg5 18 %, a3 17 %, **Nf3 16 %**, Qc2 8 %, e3 7 %. Im dritten Zug spielt Weiß in 15 % Nf3; dann gibt es kein Nimzo.

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Gegen Ld2 | `d4 Nf6 c4 e6 Nc3 Bb4 Bd2 O-O a3 Bxc3 Bxc3 Ne4 Qc2 Nxc3 Qxc3 d6` | +0.3 | Läuferpaar weg, danach ...e5. |
| Gegen Ld2 ruhig | `… Bd2 O-O e3 b6 Bd3 Bb7 Nf3 d5` | +0.1 | |
| Gegen Sf3 | `… Bb4 Nf3 b6 e3 Bb7 Bd3 O-O O-O d5` | +0.5 | |
| Gegen 3.Sf3 | `d4 Nf6 c4 e6 Nf3 d5` | +0.2 | Übergang ins abgelehnte Damengambit, das die App schon lehrt. |

Quelle: [Wikipedia, Nimzo-Indian Defence](https://en.wikipedia.org/wiki/Nimzo-Indian_Defence); Zahlen aus `human.json`.

**Abgleich:** Die Hauptlinie 4.e3 trifft 7 %. Der häufigste Zug 4.Bd2 und 4.Nf3 fehlen.

### 2.19 Budapester Gambit (Schwarz)

**Pläne**
- Gegen 4.Nf3: ...Lc5, ...Sc6, Bauer zurückholen, dann der „Budapester Turm“ über a6 nach h6. Wikipedia gibt als Beispiel `5.e3 Nc6 6.Nc3 0-0 7.Be2 Re8 8.0-0 Nxe5 9.Nxe5 Nxe5 10.b3 a5 11.Bb2 Ra6`.
- Gegen 4.Bf4: Kieninger-Falle (vorhanden).
- Einordnung: Auf höchster Ebene kommt das Gambit seit den 1920er Jahren kaum vor (Wikipedia). Als Überraschungswaffe unter 2000 vertretbar; die Maschine gibt Weiß +0.3 bis +0.7.

**Was die Gegner ziehen:** Dritter Zug (n = 549): dxe5 53 %, **d5 19 %**, Nc3 13 %, e3 10 %. Nach 3...Ng4: **Nf3 61 %**, Bf4 12 %.

| Motiv | Zugfolge | SF | Befund |
|---|---|---|---|
| Hauptweg mit Turmschwenk | `d4 Nf6 c4 e5 dxe5 Ng4 Nf3 Bc5 e3 Nc6 Be2 O-O O-O Re8 Nc3 Ngxe5 Nxe5 Nxe5 b3 a5 Bb2 Ra6` | +0.3 | |
| Abgelehnt mit d5 | `d4 Nf6 c4 e5 d5 Bc5 Bg5 Bxf2+ Kxf2 Ng4+ Ke1 Qxg5` | −2.7 | 12 % spielen 4.Bg5, weitere 5 % 4.h3 (ebenfalls `…Bxf2+`, −2.5). |
| Gierige Dame | `d4 Nf6 c4 e5 dxe5 Ng4 Qd4 d6 exd6 Bxd6 Qxg7 Be5` | −6.0 | |
| Alekhine-Variante | `d4 Nf6 c4 e5 dxe5 Ng4 e4 Nxe5 f4 Nec6 Nf3 Bc5` | +0.6 | |
| **Netz-Falle 5.Lg5** | `… Nf3 Bc5 Bg5 Bxf2+ Kd2 Qxg5+` | +0.6 | **Falsch:** Das Damenschach verliert. Richtig ist `…Kd2 f6` (−1.8). Nicht als Falle lehren. |

Quellen: [Wikipedia, Budapest Gambit](https://en.wikipedia.org/wiki/Budapest_Gambit); [de.wikipedia, Budapester Gambit](https://de.wikipedia.org/wiki/Budapester_Gambit); [Chess.com-Blog, Rook lifts in the Budapest](https://www.chess.com/blog/TitanChess666/rook-lifts-in-the-budapest); [Lichess-Video, How to play the Budapest Gambit](https://lichess.org/video/XQ1elENBpDI).

**Abgleich:** Die einzige Lektion deckt 4.Bf4 (12 %). 4.Nf3 (61 %) und 3.d5 (19 %) fehlen.

### 2.20 Gegen das Londoner System und andere Damenbauernspiele (Schwarz)

- `vs-london-main` und `vs-london-trap-b2` sind stimmig und folgen der von Wikipedia als kritisch genannten Idee ...c5 mit ...Db6.
- Weitere Systeme ohne Lektion: 2.Nf3 (16 %), 2.e3 (11 %), 2.Nc3 (10 %). Einfache Rezepte: gegen Colle den Läufer vor ...e6 entwickeln (`d4 d5 Nf3 Nf6 e3 Bf5 Bd3 Bxd3 Qxd3 e6 O-O c5`, +0.1); gegen Jobava ...a6 gegen den Springersprung nach b5 (`d4 d5 Nc3 Nf6 Bf4 a6 e3 e6 Nf3 c5`, 0.0).
- Gegen 1.c4 (2 %) und 1.Nf3 (3 %) gibt es nichts; niedrige Priorität.
- Quelle: [Wikipedia, London System](https://en.wikipedia.org/wiki/London_System); Zahlen aus `human.json`.

---

## 3. Neue Lektionen (25 Vorschläge, alle Linien geprüft)

„SF“ ist die Bewertung der Endstellung aus Sicht von Weiß. Weitere geprüfte Nebenlinien für `alt` und `w` stehen in Abschnitt 2.

| Nr. | id | kind | side | Hauptlinie | SF | Kernidee | Quelle | Prio |
|---|---|---|---|---|---|---|---|---|
| 1 | `caro-vorstoss-schwarz` | main | b | `e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 cxd4 Nxd4 Ne7 O-O Nbc6` | +0.6 | Läufer raus, dann ...e6 und ...c5. Zweite Runden: `e4 c6 d4 d5 e5 Bf5 Bd3 Bxd3 Qxd3 e6 Nf3 Qa5+ c3 Qa6`; `e4 c6 d4 d5 e5 Bf5 h4 h5` (nie ...e6). | [Wikibooks](https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...c6/2._d4/2...d5/3._e5), [Chess.com](https://www.chess.com/article/view/kt-maneuvers-against-the-advance-caro-kann) | hoch |
| 2 | `caro-abtausch` | main | b | `e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7 Nd2 e6 Ngf3 Bd6` | +0.25 | Entwicklungsschema; gegen `…cxd5 Nc3 Nf6 Bf4` erst ...a6. Zweite Runde Panow: `e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 cxd5 Nxd5 Bd3 Nc6 O-O O-O`. | [de.wikipedia](https://de.wikipedia.org/wiki/Caro-Kann-Verteidigung), [Wikipedia](https://en.wikipedia.org/wiki/Caro%E2%80%93Kann_Defence) | hoch |
| 3 | `caro-nebenwege` | main | b | `e4 c6 Nf3 d5 exd5 cxd5 d4 Nc6 Bb5 Bg4` | +0.3 | 2.Sf3 (33 %) und 2.Lc4 (10 %): immer ...d5. Runden: `e4 c6 Nf3 d5 e5 Bg4 d4 e6 Be2 c5`; `e4 c6 Nf3 d5 Nc3 Bg4 h3 Bxf3 Qxf3 e6 d4 Nf6`; `e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Nc6 Nf3 Bg4`. | [Wikipedia](https://en.wikipedia.org/wiki/Caro%E2%80%93Kann_Defence), `human.json` | hoch |
| 4 | `alapin-sc6` | main | w | `e4 c5 c3 Nc6 d4 cxd4 cxd4 d5 exd5 Qxd5 Nf3 Bg4 Be2 e6 Nc3 Qa5 O-O Nf6` | +0.4 | Die häufigste Antwort (43 %). Runden: Damengewinn `…Be2 Bxf3 Bxf3 Qxd4 Bxc6+`; `…cxd4 d6 d5 Ne5 f4`; `…cxd4 e6 Nf3 d5 e5` (Französisch-Struktur). | [Illingworth](https://lichess.org/@/Craze/blog/the-best-1e4-openings-for-white-below-1600/KMQqfqWw), [Wikipedia](https://en.wikipedia.org/wiki/Sicilian_Defence,_Alapin_Variation) | hoch |
| 5 | `schottisch-sxd4` | set | w | `e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4 Nf6 e5 Qe7 Be2 Ng8 Nc3` | +2.7 | Die zentrale Dame ist stark; e5 bestraft ...Sf6. Runden: `…e5 Nh5 g4`; `…Qxd4 c5 Qe3`; `…Qxd4 b6 Nc3 Bb7 Qe5+`. | [Wikipedia](https://en.wikipedia.org/wiki/Scotch_Game), `traps.json` | hoch |
| 6 | `ital-h6` | main | w | `e4 e5 Nf3 Nc6 Bc4 h6 d4 exd4 Nxd4 Nxd4 Qxd4 d6 Nc3 Nf6 Bf4 Be7 O-O-O` | +1.1 | Zeitverlust mit d4 bestrafen. Runden: `…Nxd4 Bc5 Bxf7+ Kxf7 Qh5+ g6 Qxc5`; `…d4 Nf6 dxe5 Nxe4 Qd5`; `…d4 d6 dxe5 dxe5 Qxd8+ Kxd8 Bxf7`. | [Wikipedia](https://en.wikipedia.org/wiki/Italian_Game), [Astaneh](https://lichess.org/video/_Wni9U2JorE) | hoch |
| 7 | `philidor-main` | main | w | `e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Bf4 O-O Qd2 Nc6 O-O-O` | +0.9 | 3.d4, lange Rochade, Bauernsturm. Runden: Hanham `…d4 Nd7 Bc4 Be7 dxe5 Nxe5 Nxe5 dxe5 Qh5 g6 Qxe5` und `…dxe5 dxe5 Qd5`; `…d4 Nc6 d5 Nce7 c4`. | [Wikipedia](https://en.wikipedia.org/wiki/Philidor_Defence), [de.wikipedia](https://de.wikipedia.org/wiki/Philidor-Verteidigung) | hoch |
| 8 | `philidor-oper` | set | w | `e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O` | +7.6 | Morphys Opernpartie: Doppelangriff auf f7 und b7. Runde: `…dxe5 dxe5 Qxd8+ Kxd8 Nxe5`. | [Wikipedia](https://en.wikipedia.org/wiki/Opera_Game), [de.wikipedia](https://de.wikipedia.org/wiki/Opernpartie) | hoch |
| 9 | `sizi-dxd4` | main | b | `e4 c5 d4 cxd4 Qxd4 Nc6 Qd1 Nf6 Nc3 g6 Nf3 Bg7 Bc4 O-O O-O d6` | +0.2 | Tempo gegen die Dame, dann dein Drachen-Aufbau. Runden: `…Qe3 Nf6 Nc3 g6 Nf3 Bg7`; `…Qa4 Nf6 Nc3 g6 Nf3 Bg7 Bc4 O-O`. | [Wikipedia](https://en.wikipedia.org/wiki/Sicilian_Defence), `human.json` | hoch |
| 10 | `ital-gabeltrick` | set | b | `e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3 Nxe4 Nxe4 d5 Bd3 dxe4 Bxe4 Bd6 O-O O-O` | −0.05 | Scheinopfer und Bauerngabel; der Fallenzug ist der beste Zug. Runden: `…Nxe4 Bxf7+ Kxf7 Nxe4 d5 Neg5+ Kg8`; `…d5 Bb5 dxe4 Nxe5 Qg5 Nxc6 Qxb5`; Vierspringer-Zugfolge. | [Wikipedia](https://en.wikipedia.org/wiki/Four_Knights_Game), `traps.json` | hoch |
| 11 | `ital-sg5-rochade` | set | b | `e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 Ng5 O-O Nxf7 Rxf7 Bxf7+ Kxf7 O-O d5` | −3.2 | Gegen den Springerausfall einfach rochieren; zwei Figuren sind mehr als Turm und Bauer. Runde: `…Ng5 O-O O-O h6 Nf3 d6`. | `traps.json`, [Wikipedia](https://en.wikipedia.org/wiki/Two_Knights_Defense) | hoch |
| 12 | `englund-nebenwege` | avoid | w | `d4 e5 dxe5 d6 Nf3 Nc6 Bg5 Qd7 exd6 Bxd6 Nc3` | +1.6 | Bauer behalten und entwickeln. Runden: `d4 e5 dxe5 Bc5 Nf3 d6 exd6 Ne7 Nc3 cxd6 Ne4` mit Widerlegung von `dxe7` durch `…Bxf2+ Kxf2 Qxd1`; `d4 e5 dxe5 f6 Nf3 fxe5 Nxe5 Nf6 Bg5`. | [Wikipedia](https://en.wikipedia.org/wiki/Englund_Gambit), [de.wikipedia](https://de.wikipedia.org/wiki/Englund-Gambit) | hoch |
| 13 | `dg-marshall` | main | w | `d4 d5 c4 Nf6 cxd5 Nxd5 e4 Nf6 Nc3 e5 Nf3 exd4 Qxd4 Qxd4 Nxd4` | +0.5 | Zentrum mit Tempo. Runden: `…e4 Nb4 Qa4+ N8c6 d5`; `…e4 Nb6 Nf3 Bg4 Be2 e6 O-O`; `…cxd5 Qxd5 Nc3 Qa5 Bd2`. | [Wikipedia](https://en.wikipedia.org/wiki/Marshall_Defense), [Chess.com-Blog](https://www.chess.com/blog/Draconis/the-ever-popular-and-incorrect-marshall-defense) | hoch |
| 14 | `slav-lf5-strafe` | set | w | `d4 d5 c4 c6 Nc3 Bf5 cxd5 cxd5 Qb3 Qb6 Qxb6 axb6 Nxd5` | +3.7 | Verlässt der Läufer c8 zu früh, hängen b7 und d5. Runden: `…Qb3 Qc7 Nxd5`; mit Springern `…Nf3 Nf6 Nc3 Bf5 cxd5 cxd5 Qb3 Qb6 Nxd5 Nxd5 Qxd5 e6 Qb3`; `…Nf3 Bg4 Ne5`. Widerlegung von `Nc7+` zeigen. | [Wikipedia](https://en.wikipedia.org/wiki/Slav_Defense), [GameKnot](https://gameknot.com/annotation.pl/slav-4-bf5-refutation?gm=14455) | hoch |
| 15 | `spanisch-b5` | main | w | `e4 e5 Nf3 Nc6 Bb5 a6 Ba4 b5 Bb3 Nf6 O-O Bc5 c3 d6 d4 Bb6` | +0.4 | Spanisch, wie es auf Klubniveau wirklich läuft. Runden: `…Bb3 Nd4 Nxd4 exd4 Bxf7+ Kxf7 Qh5+ g6 Qd5+ Kg7 Qxa8`; `…Bb3 Bc5 c3 d6 d4 exd4 cxd4 Bb6 Nc3`. | [Wikipedia](https://en.wikipedia.org/wiki/Ruy_Lopez), [de.wikipedia](https://de.wikipedia.org/wiki/Spanische_Partie) | hoch |
| 16 | `london-lf5` | main | w | `d4 d5 Bf4 Bf5 c4 e6 Nc3 Nf6 e3 c6 Qb3 Qb6 c5 Qxb3 axb3` | +0.8 | Gegen den Spiegel-Läufer c4 und Raum am Damenflügel. Runden: `…c5 Bxc5 dxc5 Qxc5`; Warnung `…c4 e6 Qb3 Nc6 Qxb7 Nxd4`; `…c4 Bxb1 Rxb1`. | [Wikipedia](https://en.wikipedia.org/wiki/London_System), [Lichess-Blog](https://lichess.org/@/CkickyCheck/blog/beating-the-london-system/9qw8qYFP) | hoch |
| 17 | `nimzo-ld2` | main | b | `d4 Nf6 c4 e6 Nc3 Bb4 Bd2 O-O a3 Bxc3 Bxc3 Ne4 Qc2 Nxc3 Qxc3 d6` | +0.3 | Der häufigste Klubzug: Läuferpaar wegnehmen, dann ...e5. Runden: `…Bd2 O-O e3 b6 Bd3 Bb7 Nf3 d5`; `…Bb4 Nf3 b6 e3 Bb7 Bd3 O-O O-O d5`. | [Wikipedia](https://en.wikipedia.org/wiki/Nimzo-Indian_Defence), `human.json` | hoch |
| 18 | `budapest-sf3` | main | b | `d4 Nf6 c4 e5 dxe5 Ng4 Nf3 Bc5 e3 Nc6 Be2 O-O O-O Re8 Nc3 Ngxe5 Nxe5 Nxe5 b3 a5 Bb2 Ra6` | +0.3 | Bauer zurück, Turm über a6 nach h6 (als Gambit kennzeichnen). Runden: `d4 Nf6 c4 e5 d5 Bc5 Bg5 Bxf2+ Kxf2 Ng4+ Ke1 Qxg5`; `…Ng4 Qd4 d6 exd6 Bxd6 Qxg7 Be5`. | [Wikipedia](https://en.wikipedia.org/wiki/Budapest_Gambit), [Chess.com-Blog](https://www.chess.com/blog/TitanChess666/rook-lifts-in-the-budapest) | mittel |
| 19 | `sizi-rossolimo` | main | b | `e4 c5 Nf3 Nc6 Bb5 g6 Bxc6 dxc6 d3 Bg7 h3 Nf6 Nc3 O-O Be3 b6 Qd2 e5` | +0.5 | Fianchetto, mit dem d-Bauern nehmen, ...e5. Runde: `…g6 O-O Bg7 Re1 e5 Bxc6 dxc6 d3 Qe7`. Fehler 3...a6 zeigen. | [ChessBase](https://en.chessbase.com/post/the-rossolimo-of-the-champions), [Lichess-Video](https://lichess.org/video/iddK1iAVP70) | mittel |
| 20 | `daenisch` | main | b | `e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6 Bxf7+ Kxf7 Qxd8 Bb4+ Qd2 Bxd2+ Nxd2` | 0.0 | Schlechters Rückgabe entschärft das Gambit. Runden Mittelgambit: `e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4 Bd2 O-O O-O-O Re8`; `…Qd1 Nf6 Nc3 Bb4`. | [Wikipedia](https://en.wikipedia.org/wiki/Danish_Gambit), [de.wikipedia](https://de.wikipedia.org/wiki/Nordisches_Gambit) | mittel |
| 21 | `traxler` | avoid | w | `e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7+ Ke7 Bb3 Rf8 d3 d6 Nf3` | +1.0 | Mit dem Läufer nehmen, Bauer behalten. Widerlegung zeigen: `e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Nxf7 Bxf2+ Kxf2 Nxe4+ Ke3 Qh4` (0.0). | [Wikipedia](https://en.wikipedia.org/wiki/Traxler_Counterattack) | mittel |
| 22 | `ital-lg5-fesselung` | avoid | w | `e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 Bg5 h6 Bh4 g5 Bg3 h5 h4 Nh7` | +0.3 | Nach kurzer Rochade nicht fesseln, solange Schwarz nicht rochiert hat; wenn doch, h4. Widerlegung von `Nxg5` als Mattbild. | [Astaneh](https://lichess.org/video/a_qVyIACktM), [GameKnot](https://gameknot.com/annotation.pl/the-1st-world-champion-doesnt-need-his-queen?gm=734) | mittel |
| 23 | `dg-karlsbad` | main | w | `d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Nbd7 Qc2 Re8 Nf3 Nf8 O-O c6 Rab1 a5 a3` | +0.3 | Minderheitsangriff b4 und b5; eine Struktur, ein Plan. | [de.wikipedia](https://de.wikipedia.org/wiki/Karlsbader_Struktur), [Chess.com](https://www.chess.com/terms/carlsbad-pawn-structure-chess) | mittel |
| 24 | `kid-fruehes-e5` | avoid | b | `d4 Nf6 c4 g6 Nc3 Bg7 e4 O-O e5 Ne8 f4 d6 Nf3 dxe5 fxe5 c5` | −0.4 | Springer nach e8, nie nach h5; dann das Zentrum unterminieren. Runden: `…e4 d6 e5 dxe5 dxe5 Qxd1+ Kxd1 Ng4`; gegen `Bd3`: `…Bg4 Be2 Nfd7`. | [Wikipedia](https://en.wikipedia.org/wiki/King%27s_Indian_Defence), `human.json` | mittel |
| 25 | `cambridge-springs` | set | b | `d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5 Nd2 Bb4 Qc2 O-O Bd3 dxc4 Bxf6 cxd3 Qxd3 Nxf6` | −6.2 | ...Da5 entfesselt und greift den Läufer g5 an. Runde: `…Qc2 O-O Be2 e5` (+0.5). | [Wikipedia](https://en.wikipedia.org/wiki/Queen%27s_Gambit_Declined,_Cambridge_Springs_Defense), [Exeter CC](https://exeterchessclub.org.uk/node/826) | niedrig |

Weitere Lücken ohne eigene Nummer (niedrige Priorität): Abtauschvariante aus schwarzer Sicht, Colle und Jobava mit Schwarz, Vierspringerspiel als eigene Hauptlinie, Russisch 3...d6 und 3...Qe7 mit Weiß, Französisch-Vorstoß als Plan-Lektion, 3...Qd6 im Skandinavier, 1.c4 und 1.Nf3.

---

## 4. Korrekturen an bestehenden Lektionen

Kein geprüfter Lernzug ist falsch; `tools/check.mjs` läuft ohne Fehler. Die Befunde betreffen Abdeckung, fehlende Warnungen und zwei Texte.

| id | Stelle | Befund | Quelle |
|---|---|---|---|
| `alapin` | 2...Nf6 als einzige Linie | Trifft 6 % der Antworten. Häufig sind Nc6 43 %, d6 16 %, e6 15 %. Hauptlinie tauschen oder `alapin-sc6` ergänzen. | `human.json`, [Illingworth](https://lichess.org/@/Craze/blog/the-best-1e4-openings-for-white-below-1600/KMQqfqWw) |
| `caro-main` | ganze Lektion | Deckt rund 7 % der Caro-Kann-Partien (3.Nc3 dxe4). Keine zweite Runde. Vorschläge 1 bis 3. | `human.json` |
| `schottisch-main` | Hauptlinie 4...Bc5 | 15 % der Partien; 4...Nxd4 (54 %) steht nur als dritte Runde mit ...d6. Reihenfolge umdrehen oder Vorschlag 5. Zusätzlich 4...Nf6: `e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4` (+0.1 bis +0.2; nach 6...Nd5 sofort +0.5). | [Wikipedia](https://en.wikipedia.org/wiki/Scotch_Game) |
| `spanisch-main` | 4...Nf6 und geschlossene Variante | Nach 3...a6 4.Ba4 spielt jeder zweite 4...b5. Zweite Runde oder Vorschlag 15. Außerdem fehlen 3...Nge7 (`Nc3`), 3...Nd4 (`Nxd4 exd4 O-O`), 3...Qf6 (`Nc3`). | `human.json`, [Wikipedia](https://en.wikipedia.org/wiki/Ruy_Lopez) |
| `evans-main` | 5...Ba5 | Nur 23 %; 65 % ziehen 5...Bc5. Runde ergänzen: `…c3 Bc5 d4 exd4 cxd4 Bb4+ Nbd2` (+0.4). `Bd2` wird von 64 % gespielt und gibt den Vorteil ab (−0.1). | `human.json` |
| `slav-main` | Ideentext und Zug 4 | Der Satz, der Läufer komme nach f5, bevor ...e6 gespielt wird, verleitet zu 4...Bf5 (28 % spielen es). An Zug 4 Widerlegungen eintragen (Format `w`, also ohne den falschen Zug): für `Bf5` die Folge `cxd5 cxd5 Qb3` (+0.6 bis +3.7), für `Bg4` die Folge `Ne5` (+0.9). | [Wikipedia](https://en.wikipedia.org/wiki/Slav_Defense) |
| `sizi-drachen-jugoslawisch`, `sizi-drachen-lb5` | 6...Bg7 | Widerlegung für `Ng4` fehlt (Format `w`): `Bb5+ Bd7 Qxg4` (+6.2). | [Wikipedia](https://en.wikipedia.org/wiki/Sicilian_Defence,_Dragon_Variation) |
| `nimzo-main` | Hauptlinie 4.e3 | 7 % der Partien. Häufigste Züge 4.Bd2 (20 %) und 4.Nf3 (16 %) fehlen; Vorschlag 17. Hinweis auf 3.Nf3 → abgelehntes Damengambit ergänzen. | `human.json` |
| `kieninger` | 4.Bf4 | 12 % der Partien; 4.Nf3 (61 %) und 3.d5 (19 %) fehlen; Vorschlag 18. Die im Netz verbreitete Falle `…Nf3 Bc5 Bg5 Bxf2+ Kd2 Qxg5+` nicht übernehmen (verliert, +0.6). | [Wikipedia](https://en.wikipedia.org/wiki/Budapest_Gambit) |
| `kid-main` | Mar-del-Plata bis Zug 17 | Richtig, aber selten: 6.Bd3 (27 %), 6.Bg5 (14 %), 6.h3 (8 %) fehlen. An Zug 5 Widerlegung für den Springer nach h5 nach `e5` ergänzen; Vorschlag 24. | `human.json` |
| `englund` | 2...Nc6 mit ...Qe7 | Deckt 40 % der Englund-Partien; d6 26 %, Bc5 16 %, f6 9 % fehlen; Vorschlag 12. Zur Linie selbst: 8.Rb3 (+1.9) und 8.Nd5 (+2.3) gewinnen beide; kein Fehler. | [Wikipedia](https://en.wikipedia.org/wiki/Englund_Gambit) |
| `qgd-main` | Länge | Endet nach sieben Zügen ohne zweite Runde. Ergänzen: 4.cxd5 (Abtausch, 12 %), 4.Nf3 (28 %). | `human.json` |
| `qga` | Zug 3 | Hinweis ergänzen: Nach `…e3 Be6` nicht `Bxc4` (es folgt `…Bxc4 Qa4+ b5`, −5.3), sondern erst Sc3 oder Sf3 (+0.5). | geprüft mit Stockfish |
| `french-adv` | 6.Bd3 | In Ordnung und ehrlich beschriftet. Ergänzung: 6.a3 (+0.5) und 6.Be2 (+0.35) sind objektiv die besseren Züge; das häufige 6.Be3 (16 %) ist ein Fehler (−1.4). Plan-Lektion empfohlen. | [Studer](https://lichess.org/@/NoelStuder/blog/choosing-the-right-chess-openings-for-beginners--3-key-traits/4nRnrPkW) |
| `fried-liver` | Zug 4 | Zweite Runde für 4...Bc5 (10 %) fehlt; Vorschlag 21. 6.Nxf7 bleibt gut (+1.0). | [Wikipedia](https://en.wikipedia.org/wiki/Traxler_Counterattack) |
| `two-knights-black`, `offen-italienisch` | Abdeckung | Behandeln 4.Ng5 und 4.c3. Es fehlen 4.Nc3 (19 %) und 4.d3 mit Ng5 (17 % danach); Vorschläge 10 und 11. | `human.json`, `traps.json` |
| `sizi-schwarz-alapin` | zweite Runde 2.d4 | Zeigt nur 3.c3. 60 % spielen 3.Qxd4; Vorschlag 9. | `human.json` |
| `petrov` | Zug 3 | 3...d6 (17 %) und 3...Qe7 (15 %) fehlen: `…Qe7 d4 d6 Nf3 Qxe4+ Be2` (+0.9). | [Wikipedia](https://en.wikipedia.org/wiki/Petrov%27s_Defence) |
| `london-trap` | Reihenfolge | Kein Fehler. `Bxd6` sofort gewinnt ebenfalls (+5.7 statt +6.5); als `ok` eintragen. | geprüft mit Stockfish |

---

## 5. Falsche oder überschätzte Netz-Fallen (zum Nicht-Übernehmen)

| Behauptung | Prüfung | Urteil |
|---|---|---|
| London: gegen ...Bf5 sofort c4 und Db3 | `d4 d5 Bf4 Bf5 c4 e6 Qb3 Nc6 Qxb7 Nxd4` −2.2 | Db3 erst nach ...c6. |
| Slawisch: nach Db3 Zwischenschach Sc7+ | `… Nxd5 Qxb3 Nc7+ Kd7 axb3 Kxc7` −3.6 | Erst zurücknehmen. |
| Alapin: Sb5 gewinnt nach Damentausch auf d4 | `… Qxd4 Nxd4 Nb5` +0.6 | Kleiner Vorteil, kein Gewinn. |
| Schottisch: 4...Qf6 5.Sb5 gewinnt | `… Qf6 Nb5 Bc5` 0.0 | Stimmt nicht. |
| Budapest: 5.Lg5 verliert sofort nach Lxf2+ und Dxg5+ | `… Bxf2+ Kd2 Qxg5+ Nxg5 Be3+` +0.6 | Das Damenschach verliert; nur `…Kd2 f6` hält den Vorteil. |
| Italienisch: Fesselungsfalle setzt matt | `… Qd2 Nd4 h3` −0.5 | Matt nur bei Mithilfe; als Mattbild lehren, nicht als Gewinnweg. |
| Traxler: Sxf7 widerlegt | `Nxf7 Bxf2+ Kxf2 Nxe4+` 0.0, `Kf1` +1.0 | Nur mit Kf1; einfacher ist Lxf7+. |
| Marshall: 4.e4 sei verfrüht | 4.e4 +0.6, 4.Nf3 +0.6 bis +0.9 | Beides gut; 4.e4 ist einfacher. |

---

## 6. Quellenverzeichnis

**Lernen und Training**
- GM Noël Studer: [The One-Third-Rule](https://lichess.org/@/NoelStuder/blog/the-one-third-rule-how-to-take-control-of-your-chess-training/LMmytfrV); [Choosing the Right Chess Openings for Beginners](https://lichess.org/@/NoelStuder/blog/choosing-the-right-chess-openings-for-beginners--3-key-traits/4nRnrPkW); [Simple not easy](https://nextlevelchess.com/simple-not-easy)
- GM Avetik Grigoryan: [5 costly amateur mistakes](https://nextlevelchess.com/5-costly-amateur-mistakes/)
- GM Max Illingworth: [The Best 1.e4 Openings For White Below 1600](https://lichess.org/@/Craze/blog/the-best-1e4-openings-for-white-below-1600/KMQqfqWw); [Studie](https://lichess.org/study/w8FPB8TI)
- GM Sam Shankland: [Study Plan: The Opening](https://www.chess.com/article/view/study-plan-for-beginners-the-opening)
- GM Gregory Serper: [Should You Play Openings Like Magnus Carlsen?](https://www.chess.com/article/view/should-you-play-openings-like-magnus-carlsen)
- GM Daniel Naroditsky (Abschriften durch Dsoul20): [Danya's General Advice](https://lichess.org/@/Dsoul20/blog/danyas-general-advice--tips-quotes-from-gm-daniel-naroditskys-speedrun-videos/fmPtUgTj)
- NM Nate Solon: [How to Learn an Opening in 2023](https://lichess.org/@/CheckRaiseMate/blog/how-to-learn-an-opening-in-2023/1Utogv4G)
- Magnus Carlsen bei Lex Fridman (Folge 315): [Abschrift](https://lawwu.github.io/transcripts/0ZO28NtkwwQ.html)
- Hikaru Nakamura bei Lex Fridman (Folge 330): [Abschrift](https://lawwu.github.io/transcripts/oJNvxYEcVAY.html); [Folgenseite](https://lexfridman.com/hikaru-nakamura/)
- ChessBase (Dorian Rogozenco): [Understanding instead of memorising](https://en.chessbase.com/post/understanding-instead-of-memorising)
- Deutsch: [Chess.com, Studienplan für Fortgeschrittene: Die Eröffnung](https://www.chess.com/de/article/view/study-plan-fur-fortgeschrittene-die-eroffnung); [Chess.com, Interview mit Christof Sielecki](https://www.chess.com/de/article/view/christof-sielecki-exklusives-interview-2024)

**Eröffnungen und Fallen**
- Wikipedia englisch: [Italian Game](https://en.wikipedia.org/wiki/Italian_Game), [Fried Liver Attack](https://en.wikipedia.org/wiki/Fried_Liver_Attack), [Traxler Counterattack](https://en.wikipedia.org/wiki/Traxler_Counterattack), [Two Knights Defense](https://en.wikipedia.org/wiki/Two_Knights_Defense), [Four Knights Game](https://en.wikipedia.org/wiki/Four_Knights_Game), [Blackburne Shilling Gambit](https://en.wikipedia.org/wiki/Blackburne_Shilling_Gambit), [London System](https://en.wikipedia.org/wiki/London_System), [Ruy Lopez](https://en.wikipedia.org/wiki/Ruy_Lopez), [Noah's Ark Trap](https://en.wikipedia.org/wiki/Noah%27s_Ark_Trap), [Tarrasch Trap](https://en.wikipedia.org/wiki/Tarrasch_Trap), [Mortimer Trap](https://en.wikipedia.org/wiki/Mortimer_Trap), [Fishing Pole Trap](https://en.wikipedia.org/wiki/Fishing_Pole_Trap), [Scotch Game](https://en.wikipedia.org/wiki/Scotch_Game), [Marshall Defense](https://en.wikipedia.org/wiki/Marshall_Defense), [Queen's Gambit Declined](https://en.wikipedia.org/wiki/Queen%27s_Gambit_Declined), [Queen's Gambit Accepted](https://en.wikipedia.org/wiki/Queen%27s_Gambit_Accepted), [Cambridge Springs Defense](https://en.wikipedia.org/wiki/Queen%27s_Gambit_Declined,_Cambridge_Springs_Defense), [Elephant Trap](https://en.wikipedia.org/wiki/Elephant_Trap), [Slav Defense](https://en.wikipedia.org/wiki/Slav_Defense), [Englund Gambit](https://en.wikipedia.org/wiki/Englund_Gambit), [Albin Countergambit](https://en.wikipedia.org/wiki/Albin_Countergambit), [Lasker Trap](https://en.wikipedia.org/wiki/Lasker_Trap), [Sicilian Defence](https://en.wikipedia.org/wiki/Sicilian_Defence), [Alapin Variation](https://en.wikipedia.org/wiki/Sicilian_Defence,_Alapin_Variation), [Dragon Variation](https://en.wikipedia.org/wiki/Sicilian_Defence,_Dragon_Variation), [Smith–Morra Gambit](https://en.wikipedia.org/wiki/Sicilian_Defence,_Smith%E2%80%93Morra_Gambit), [Siberian Trap](https://en.wikipedia.org/wiki/Siberian_Trap), [Magnus Smith Trap](https://en.wikipedia.org/wiki/Magnus_Smith_Trap), [French Defence](https://en.wikipedia.org/wiki/French_Defence), [Caro–Kann Defence](https://en.wikipedia.org/wiki/Caro%E2%80%93Kann_Defence), [Scandinavian Defense](https://en.wikipedia.org/wiki/Scandinavian_Defense), [Philidor Defence](https://en.wikipedia.org/wiki/Philidor_Defence), [Opera Game](https://en.wikipedia.org/wiki/Opera_Game), [Légal Trap](https://en.wikipedia.org/wiki/L%C3%A9gal_Trap), [Petrov's Defence](https://en.wikipedia.org/wiki/Petrov%27s_Defence), [Danish Gambit](https://en.wikipedia.org/wiki/Danish_Gambit), [Center Game](https://en.wikipedia.org/wiki/Center_Game), [King's Indian Defence](https://en.wikipedia.org/wiki/King%27s_Indian_Defence), [Nimzo-Indian Defence](https://en.wikipedia.org/wiki/Nimzo-Indian_Defence), [Budapest Gambit](https://en.wikipedia.org/wiki/Budapest_Gambit)
- Wikipedia deutsch: [Italienische Partie](https://de.wikipedia.org/wiki/Italienische_Partie), [Londoner System](https://de.wikipedia.org/wiki/Londoner_System), [Spanische Partie](https://de.wikipedia.org/wiki/Spanische_Partie), [Schottische Partie](https://de.wikipedia.org/wiki/Schottische_Partie), [Arche-Noah-Falle](https://de.wikipedia.org/wiki/Arche-Noah-Falle), [Tarrasch-Falle](https://de.wikipedia.org/wiki/Tarrasch-Falle), [Sibirische Falle](https://de.wikipedia.org/wiki/Sibirische_Falle), [Seekadettenmatt](https://de.wikipedia.org/wiki/Seekadettenmatt), [Opernpartie](https://de.wikipedia.org/wiki/Opernpartie), [Philidor-Verteidigung](https://de.wikipedia.org/wiki/Philidor-Verteidigung), [Englund-Gambit](https://de.wikipedia.org/wiki/Englund-Gambit), [Karlsbader Struktur](https://de.wikipedia.org/wiki/Karlsbader_Struktur), [Minoritätsangriff](https://de.wikipedia.org/wiki/Minorit%C3%A4tsangriff), [Cambridge-Springs-Variante](https://de.wikipedia.org/wiki/Cambridge-Springs-Variante), [Slawische Verteidigung](https://de.wikipedia.org/wiki/Slawische_Verteidigung), [Caro-Kann-Verteidigung](https://de.wikipedia.org/wiki/Caro-Kann-Verteidigung), [Nordisches Gambit](https://de.wikipedia.org/wiki/Nordisches_Gambit), [Mittelgambit](https://de.wikipedia.org/wiki/Mittelgambit), [Budapester Gambit](https://de.wikipedia.org/wiki/Budapester_Gambit)
- Wikibooks: [Alapin 2.c3](https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...c5/2._c3), [Caro-Kann 3.e5](https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...c6/2._d4/2...d5/3._e5), [Nordisches Gambit 3.c3](https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...e5/2._d4/2...exd4/3._c3)
- Exeter Chess Club (Autor dort „DrDave“): [The Italian Game for beginners](https://www.exeterchessclub.org.uk/node/737), [Cambridge Springs](https://exeterchessclub.org.uk/node/826)
- Chess.com: [Alapin Sicilian](https://www.chess.com/openings/Alapin-Sicilian-Defense), [Carlsbad Pawn Structure](https://www.chess.com/terms/carlsbad-pawn-structure-chess), [Knight Maneuvers Against the Advance Caro-Kann](https://www.chess.com/article/view/kt-maneuvers-against-the-advance-caro-kann), [Marshall Defense (Blog)](https://www.chess.com/blog/Draconis/the-ever-popular-and-incorrect-marshall-defense), [Rook lifts in the Budapest (Blog)](https://www.chess.com/blog/TitanChess666/rook-lifts-in-the-budapest), [Italian trap (Blog)](https://www.chess.com/blog/C_chess_T/the-bishop-s-and-queen-s-sacrifice-trap-in-the-chess-opening-italian-game)
- ChessBase: [The Rossolimo of the champions](https://en.chessbase.com/post/the-rossolimo-of-the-champions), [How to Defend Against a Minority Attack](https://en.chessbase.com/post/the-winning-academy-28-how-to-defend-against-a-minority-attack)
- Lichess: [Beating the London System (Blog)](https://lichess.org/@/CkickyCheck/blog/beating-the-london-system/9qw8qYFP); Videos: [Chigorin's Trap](https://lichess.org/video/a_qVyIACktM), [Anti-Fried-Liver Defense](https://lichess.org/video/_Wni9U2JorE), [Caro-Kann Advance](https://lichess.org/video/kRmwIRYnm8A), [Rossolimo](https://lichess.org/video/iddK1iAVP70), [Alapin](https://lichess.org/video/VGP0qWscORM), [Budapest Gambit](https://lichess.org/video/XQ1elENBpDI), [QGD Exchange](https://lichess.org/video/G2F8inwFmk0)
- GameKnot: [Slav 4...Bf5 refutation](https://gameknot.com/annotation.pl/slav-4-bf5-refutation?gm=14455), [Dubois–Steinitz](https://gameknot.com/annotation.pl/the-1st-world-champion-doesnt-need-his-queen?gm=734)
- US Chess: [GM Joel on the Marshall Defense](https://uschess.org/content/view/8213/341) (Seite ließ sich nicht direkt abrufen; Inhalt nur aus der Suchvorschau)

**Daten des Projekts**
- `human.json`, `traps.json`: Lichess-Partien 1200 bis 1499 ([database.lichess.org](https://database.lichess.org), CC0)
- Stockfish 19 über `tools/ask.mjs` und ein gleich gebautes Prüfskript mit höherer Tiefe

**Hinweis zu den Videos:** Die Lichess-Videoseiten sind als Fundstellen genannt. Ihr gesprochener Inhalt wurde nicht ausgewertet; alle Zugfolgen stammen aus der eigenen Prüfung.
