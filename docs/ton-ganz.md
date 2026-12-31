# Ganze Sätze statt Tonstücke (SG)

Eigentümer 31.12.: Die Stimme klingt abgehackt, weil kleine Tonstücke aneinandergereiht werden; jede angezeigte Blase soll als ganzer
Satz gesprochen werden. `node tools/ton-ganz.mjs --schreiben` misst je Übungsform, wie die Blasen heute klingen (Abschnitt „Stand“).

**Befund SG.1 (31.12.):** Gegen alles, was `tools/stimme.mjs` sammelt, bleibt fast nichts stumm. 37 % der gesprochenen Blasen kommen
in mehreren Clips, 5 % davon mit Schnitten mitten im Satz: dort, wo Coach-Runde, Widerlegung, Musterkarten und die Notizen des Repertoires
Züge, Zahlen und Namen an feste Satzteile kleben („Der Gegner spielt | g6.“, „Hier kannst du ihn bestrafen: | dxe5.“, „Deshalb war | Lxd5 |
ein Fehler.“). Die übrigen Stücke sind Blasen aus mehreren ganzen Sätzen (Lektion, Meisterkurse), die je Satz aufgenommen sind.
Vermutung, mit `--index` zu bestätigen: Dass am Handy oft gar nichts zu hören ist, liegt an Texten, die gesammelt, aber noch nicht
aufgenommen sind, und an den Bildschirmen in `app.js` (letzter Abschnitt).

**Befund SG.2 (31.12.):** `tools/stimme.mjs` sammelt jede Blase aus festen Daten zusätzlich ganz (Lektion mit Zug und Erklärung, Meisterkurse je
Schritt, Unterschied je Satz, Coach-Partie im Baum, Fehler an der Kante, Musterkarten): 9 775 neue Clips, 889 535 Zeichen, bei angenommenen
14 Zeichen/s und 36 kbit/s rund 286 MB (Aufteilung in `lanes/status/sg.md`). Danach sind alle Formen aus Daten und alle Meisterkurse ganz; was in
Stücken bleibt, sind Antworten der Engine (Widerlegung, Coach-Partie außerhalb des Baums, Vertiefung, Sparring) – das ist SG.3.

<!-- stand:anfang -->
Stand 2026-12-31, `node tools/ton-ganz.mjs` (59 s): 18122 Blasen in 17 Übungsformen, davon 362 bewusst stumm.
Von den 17760 gesprochenen: ganz 97 %, in Stücken 3 % (davon an Satzgrenzen 0 %, zwei ganze Teile am Doppelpunkt 0 %, gesprochen umgeformt 0 %, im Satz 2 %), stumm 0 %.

Gemessen gegen alles, was `tools/stimme.mjs` sammelt, als wäre es aufgenommen. Ohne `--index` (die aufgenommenen Clips liegen unter `audio/`, für die Spur gesperrt); der Integrator ruft `node tools/ton-ganz.mjs --index <audio-index> --schreiben` und bekommt die Spalte **nur nicht aufgenommen** dazu.

**ganz** = ein Clip für die ganze Blase; **Stücke an Satzgrenzen** = mehrere Clips, nur an Satzenden (. ! ?) geschnitten; **am Doppelpunkt** = ebenso, aber mindestens ein Schnitt genau am Doppelpunkt, beide Teile ganz („Gesucht war: | exf4.“; KAI 31.12.: Übergang, getrennt ausweisen); **umgeformt** = die Stimme spricht nur ganze Sätze, aber ein angezeigter Satz ist dafür geteilt („Besser ist exf6.“ gesprochen „Besser ist dieser Zug. | exf6.“, `coachpartie.js` sprich), zwei ganze Teile, kein ganzer Satz; **Stücke im Satz** = mindestens ein Schnitt mitten im Satz
(Semikolon, vor oder nach einem Zug, einer Zahl, einem Namen, zwischen Zug und „Schach!“); **stumm** = soll sprechen, kein Clip passt; **bewusst stumm** = die Übung gibt keine Stimme mit.
Anteile ohne „bewusst stumm“. Durchgespielt mit festem Zufall (Saaten 7, 11): Coach-Partie, Sparring, Vertiefung (`tests/st4-lauf.mjs`), Meisterkurse (`kurse-lauf.js` spiele, gedachter Lernender).
Aus den Daten: Lektion, Warum, Kofferpacken, Repertoire (in der Sprechfassung wie im Sparring), Musterkarten, Begleiter, Blickschule, Widerlegung (wie `tools/zeigen-abdeckung.mjs`), Folgen, Vorrat-Folgen, Kapitel. Die Kürzung in `app.js` (zgKurz) ist nicht nachgebildet.
Nicht gemessen: die Fragen im Blatt „Coach fragen“ (Warum?, andere Variante; `tests/st4-lauf.mjs` tippt sie nicht, ihre Sätze prüft `tests/sg2.test.mjs` je Vorlage gegen die Sammlung), Unterschiede üben (RU.4 bis RU.6), die Übungen der Meisterkurse („Geht das hier?“, Selbst spielen), die Göring-Übung, der Kinderzugang.

| Übungsform | Quelle | Blasen | ganz | Stücke an Satzgrenzen | am Doppelpunkt | umgeformt | Stücke im Satz | stumm | bewusst stumm |
|---|---|--:|--:|--:|--:|--:|--:|--:|--:|
| Begleiter | aus Daten | 341 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Blickschule | aus Daten | 1690 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Coach-Partie | durchgespielt | 523 | 80 % | 4 % | 0 % | 10 % | 6 % | 0 % | 138 |
| Folgen | aus Daten | 147 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Kapitel | aus Daten | 950 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Kofferpacken | aus Daten | 710 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Lektion | aus Daten | 9002 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Meisterkurs Endspiel | durchgespielt | 903 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Meisterkurs Eröffnung | durchgespielt | 1240 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 63 |
| Meisterkurs Muster | durchgespielt | 780 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 32 |
| Musterkarten | aus Daten | 16 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Repertoire | aus Daten | 317 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Sparring | durchgespielt | 165 | 92 % | 0 % | 0 % | 6 % | 1 % | 0 % | 86 |
| Vertiefung | durchgespielt | 388 | 80 % | 7 % | 6 % | 4 % | 3 % | 0 % | 43 |
| Vorrat-Folgen | aus Daten | 402 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Warum | aus Daten | 196 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Widerlegung | aus Daten | 352 | 12 % | 0 % | 0 % | 0 % | 87 % | 1 % | 0 |
| **alle** |  | 18122 | 97 % | 0 % | 0 % | 0 % | 2 % | 0 % | 362 |

### Häufigste Fälle je Übungsform

Am Doppelpunkt, umgeformt und Stücke im Satz mit „ | “ an jedem Schnitt, dazu wie viele verschiedene Blasen der Fall hatte; stumm mit dem ersten Satz, für den kein Clip passt. Züge, Felder und Zahlen gleichgemacht (‹Zug›, ‹Zahl›).

**Coach-Partie** – 0 am Doppelpunkt, 38 umgeformt, 22 Stücke im Satz, 0 stumm

- umgeformt (7×, 4 verschieden): „Zug 1. \| e4. \| Genauso gut ist dieser Zug. \| d4.“
- umgeformt (6×, 3 verschieden): „e4. \| Das ist so gut wie der Zug deines Repertoires. \| d4.“
- umgeformt (4×, 4 verschieden): „Zug 2. \| d6. \| Das geht auch. \| Besser ist dieser Zug. \| d5.“
- umgeformt (3×, 3 verschieden): „Da5. \| Das ist ungenau. \| Besser ist dieser Zug. \| exf6.“
- umgeformt (3×, 3 verschieden): „Du hast die zweitbeste Möglichkeit gewählt. \| Stockfish zieht diesen Zug vor. \| d5. \| Der Unterschied ist mit 0,3 Bauern klein. \| Dein Zug geht auch.“
- im Satz (4×, 3 verschieden): „Ld6 \| greift den Bauern auf h2 an.“
- im Satz (2×, 2 verschieden): „exf6 \| schlägt den Bauern auf \| f6.“
- im Satz (2×, 2 verschieden): „exf6 \| schlägt den Springer auf f6.“
- im Satz (2×, 2 verschieden): „Lf5 \| greift den Springer auf e4 an.“
- im Satz (1×, 1 verschieden): „0-0 \| deckt den Bauern auf \| g7.“

**Sparring** – 0 am Doppelpunkt, 5 umgeformt, 1 Stücke im Satz, 0 stumm

- umgeformt (4×, 4 verschieden): „Gesucht war: \| exf4.“
- umgeformt (1×, 1 verschieden): „Bis Zug 7 ist das Theorie. \| Danach schlägt die Engine den Zug vor: Hier lernst du Stellungen, keine feste Theorie. \| Die Stellung ist ausgeglichen.“
- im Satz (1×, 1 verschieden): „Gut, aber in deinem Repertoire spielst du \| Sbd2.“

**Vertiefung** – 19 am Doppelpunkt, 14 umgeformt, 11 Stücke im Satz, 0 stumm

- am Doppelpunkt (2×, 1 verschieden): „Das erlaubt Weiß: \| Sh4 greift den Läufer auf f5 an.“
- am Doppelpunkt (2×, 1 verschieden): „Deine Antwort: \| Sbd2. \| Sbd2 entwickelt eine Figur.“
- am Doppelpunkt (2×, 1 verschieden): „Deine Antwort: \| Sxe5. \| Sxe5 schlägt den Springer auf e5.“
- am Doppelpunkt (2×, 1 verschieden): „In drei von zehn Partien spielt Schwarz: \| Sxe5. \| Das ist ein Fehler.“
- am Doppelpunkt (1×, 1 verschieden): „Das erlaubt Schwarz: \| fxe5 schlägt den Bauern auf e5.“
- umgeformt (3×, 2 verschieden): „c3. \| Das ist so gut wie der beste Zug. \| Sf3.“
- umgeformt (2×, 2 verschieden): „Dein Zug ist nicht unter den drei besten, aber nah dran. \| Stockfish zieht diesen Zug vor. \| a6. \| Der Unterschied ist mit 0,3 Bauern klein. \| Dein Zug geht auc“
- umgeformt (2×, 2 verschieden): „Lf4. \| Das ist ungenau. \| Besser ist dieser Zug. \| Sf3.“
- umgeformt (1×, 1 verschieden): „Du hast die drittbeste Möglichkeit gewählt. \| Stockfish zieht diesen Zug vor. \| exd4. \| Der Unterschied ist mit 0,4 Bauern klein. \| Dein Zug geht auch.“
- umgeformt (1×, 1 verschieden): „Du hast die zweitbeste Möglichkeit gewählt. \| Stockfish zieht diesen Zug vor. \| e6. \| Der Unterschied ist mit 0,4 Bauern klein. \| Dein Zug geht auch.“
- im Satz (3×, 2 verschieden): „Deine Antwort: \| hxg3. \| hxg3 \| schlägt den Läufer auf \| g3.“
- im Satz (2×, 1 verschieden): „In sechs von hundert Partien spielt Schwarz: \| Lxf2+. [2 Clips] \| Das ist ein Fehler.“
- im Satz (1×, 1 verschieden): „Das erlaubt Schwarz: \| dxe4 \| schlägt den Bauern auf e4, greift mit der Dame auf d8 die Dame auf d1 an und greift den Springer auf f3 an.“
- im Satz (1×, 1 verschieden): „Das erlaubt Schwarz: \| Dxf6 \| schlägt den Bauern auf \| f6 \| und \| greift den Läufer auf f4 an.“
- im Satz (1×, 1 verschieden): „Das erlaubt Schwarz: \| gxf4 \| schlägt den Läufer auf f4.“

**Widerlegung** – 1 am Doppelpunkt, 0 umgeformt, 306 Stücke im Satz, 3 stumm

- am Doppelpunkt (1×, 1 verschieden): „De6+ gibt Schach. \| Ebenso gut: \| Te3.“
- im Satz (37×, 37 verschieden): „Deshalb war \| Lxd5 \| ein Fehler.“
- im Satz (37×, 37 verschieden): „In der Partie kam \| Lxd5.“
- im Satz (22×, 21 verschieden): „La2 \| ist die beste Verteidigung.“
- im Satz (12×, 11 verschieden): „Sge7 \| ist ein stiller Zug.“
- im Satz (9×, 9 verschieden): „Kg1 \| ist ein stiller Zug. \| Ebenso gut: \| Kh1.“
- stumm (3×): „Jeder andere Zug führt zum Matt.“

### Bildschirme ohne Lauf (offene Stellen aus `tools/ton-luecken.mjs`)

Nur im Browser spielbar (`app.js` und Nachbarn): 43 offene Stellen im Quelltext, gezählt je Stelle, nicht je Blase. Einzelheiten in `docs/ton-luecken.md`.

| Bildschirm | stumm | bedingt | nur HTML | ohne Sprechform | zusammengesetzt | Beispiel |
|---|--:|--:|--:|--:|--:|---|
| app · kursKarte | – | – | – | – | 1 | „${de(k.san)}. ${k.t\|\|''}`.trim(“ |
| app · zeigZeile | – | – | – | – | 1 | „${wer(fen,ich)} ${zugSatz(fen,z.san,pv[i+2])}“ |
| Auswertung eigener Partien | 3 | – | – | – | 1 | „`${h.White\|\|'?'} gegen ${h.Black\|\|'?'}: ${hits?`${hits} ${hits==1?'Wendepunkt':'Wendepunkt“ |
| Blickschule | – | – | – | – | 2 | „${x?.titel\|\|`Stufe ${s}.`} ${Bs.satz('er_spielt',{zug:A.schritte[1].zug.uci},A.vor).t}“ |
| Coach-Partie | 1 | 1 | – | – | – | „'Was wäre, wenn …?'“ |
| Deine Fehler | 1 | – | – | – | – | „`In der Partie hast du ${de(x.a.san)} gespielt.`“ |
| Erklärung nach dem Zug | 3 | – | – | – | 4 | „${wer(s.fen,ich)} ${de(Wl.zeigSatz(s))}“ |
| Ernstfall | 2 | – | – | – | – | „`Ernstfall ${name}. Die Uhr läuft ab deinem ersten Zug. Keine Hinweise, keine Rücknahme.`“ |
| Folgen | 1 | – | – | – | – | „`${de(b.zug.san)}${b.m}`“ |
| Kapitel | 4 | 2 | – | – | – | „lage(T.K,c)“ |
| Lektion | – | 1 | – | – | 1 | „x.q&&(!quiz\|\|trap)?x.q:'Dein Zug?'“ |
| Musterblitz | 3 | 1 | – | – | – | „'Bereit?'“ |
| Nachbesprechung | – | 1 | – | – | – | „x.t“ |
| Nebenvarianten (Lektion) | 4 | 1 | – | – | – | „'Zurück zur Lektion.'“ |
| Sicher oder Falle? | 1 | – | – | – | – | „`${opp=='w'?'Weiß':'Schwarz'} ist am Zug. Wie nutzt du den Fehler aus?`“ |
| Taktik | – | – | – | – | 2 | „${side=='w'?'Weiß':'Schwarz'} am Zug. ${themes.includes('hangingPiece')?'Welche gegnerisch“ |
| Vertiefung | – | 1 | – | – | – | „w“ |
<!-- stand:ende -->
