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
Stand 2026-12-31, `node tools/ton-ganz.mjs` (132 s): 17799 Blasen in 17 Übungsformen, davon 362 bewusst stumm.
Von den 17437 gesprochenen: ganz 97 %, in Stücken 3 % (davon an Satzgrenzen 0 %, im Satz 2 %), stumm 0 %.

Gemessen gegen alles, was `tools/stimme.mjs` sammelt, als wäre es aufgenommen. Ohne `--index` (die aufgenommenen Clips liegen unter `audio/`, für die Spur gesperrt); der Integrator ruft `node tools/ton-ganz.mjs --index <audio-index> --schreiben` und bekommt die Spalte **nur nicht aufgenommen** dazu.

**ganz** = ein Clip für die ganze Blase; **Stücke an Satzgrenzen** = mehrere Clips, nur an Satzenden (. ! ?) und nach Doppelpunkt geschnitten (SG.3: „Gesucht war: exf4.“ sind dieselben zwei Clips wie „Gesucht war. exf4.“); **Stücke im Satz** = mindestens ein Schnitt mitten im Satz
(Semikolon, vor oder nach einem Zug, einer Zahl, einem Namen, zwischen Zug und „Schach!“); **stumm** = soll sprechen, kein Clip passt; **bewusst stumm** = die Übung gibt keine Stimme mit.
Anteile ohne „bewusst stumm“. Durchgespielt mit festem Zufall (Saaten 7, 11): Coach-Partie, Sparring, Vertiefung (`tests/st4-lauf.mjs`), Meisterkurse (`kurse-lauf.js` spiele, gedachter Lernender).
Aus den Daten: Lektion, Warum, Kofferpacken, Repertoire (in der Sprechfassung wie im Sparring), Musterkarten, Begleiter, Blickschule, Widerlegung (wie `tools/zeigen-abdeckung.mjs`), Folgen, Vorrat-Folgen, Kapitel. Die Kürzung in `app.js` (zgKurz) ist nicht nachgebildet.
Nicht gemessen: Unterschiede üben (RU.4 bis RU.6), die Übungen der Meisterkurse („Geht das hier?“, Selbst spielen), die Göring-Übung, der Kinderzugang.

| Übungsform | Quelle | Blasen | ganz | Stücke an Satzgrenzen | Stücke im Satz | stumm | bewusst stumm |
|---|---|--:|--:|--:|--:|--:|--:|
| Begleiter | aus Daten | 341 | 100 % | 0 % | 0 % | 0 % | 0 |
| Blickschule | aus Daten | 1690 | 100 % | 0 % | 0 % | 0 % | 0 |
| Coach-Partie | durchgespielt | 523 | 80 % | 4 % | 16 % | 0 % | 138 |
| Folgen | aus Daten | 147 | 100 % | 0 % | 0 % | 0 % | 0 |
| Kapitel | aus Daten | 627 | 100 % | 0 % | 0 % | 0 % | 0 |
| Kofferpacken | aus Daten | 710 | 100 % | 0 % | 0 % | 0 % | 0 |
| Lektion | aus Daten | 9002 | 100 % | 0 % | 0 % | 0 % | 0 |
| Meisterkurs Endspiel | durchgespielt | 903 | 100 % | 0 % | 0 % | 0 % | 0 |
| Meisterkurs Eröffnung | durchgespielt | 1240 | 100 % | 0 % | 0 % | 0 % | 63 |
| Meisterkurs Muster | durchgespielt | 780 | 100 % | 0 % | 0 % | 0 % | 32 |
| Musterkarten | aus Daten | 16 | 100 % | 0 % | 0 % | 0 % | 0 |
| Repertoire | aus Daten | 317 | 100 % | 0 % | 0 % | 0 % | 0 |
| Sparring | durchgespielt | 165 | 92 % | 6 % | 1 % | 0 % | 86 |
| Vertiefung | durchgespielt | 388 | 80 % | 12 % | 7 % | 0 % | 43 |
| Vorrat-Folgen | aus Daten | 402 | 100 % | 0 % | 0 % | 0 % | 0 |
| Warum | aus Daten | 196 | 100 % | 0 % | 0 % | 0 % | 0 |
| Widerlegung | aus Daten | 352 | 12 % | 0 % | 87 % | 1 % | 0 |
| **alle** |  | 17799 | 97 % | 0 % | 2 % | 0 % | 362 |

### Häufigste Fälle je Übungsform

Stücke im Satz mit „ | “ an jedem Schnitt; stumm mit dem ersten Satz, für den kein Clip passt. Züge, Felder und Zahlen gleichgemacht (‹Zug›, ‹Zahl›).

**Coach-Partie** – 60 Stücke im Satz, 0 stumm

- im Satz (7×): „Zug \| 1: \| e4 \| ist so gut wie \| d4.“
- im Satz (6×): „e4 \| ist so gut wie der Zug deines Repertoires, \| d4.“
- im Satz (4×): „Ld6 \| greift den Bauern auf h2 an.“
- im Satz (3×): „Da5 \| ist ungenau. \| Besser ist \| exf6.“
- im Satz (3×): „Du hast die zweitbeste Möglichkeit gewählt. \| Stockfish zieht \| d5 \| vor, um \| 0,3 \| Bauern; der Unterschied ist klein. \| Dein Zug geht auch.“

**Sparring** – 1 Stücke im Satz, 0 stumm

- im Satz (1×): „Gut, aber in deinem Repertoire spielst du \| Sbd2.“

**Vertiefung** – 25 Stücke im Satz, 0 stumm

- im Satz (3×): „c3 \| ist so gut wie \| Sf3.“
- im Satz (3×): „Deine Antwort: \| hxg3. \| hxg3 \| schlägt den Läufer auf \| g3.“
- im Satz (2×): „Dein Zug ist nicht unter den drei besten, aber nah dran. \| Stockfish zieht \| a6 \| vor, um \| 0,3 \| Bauern; der Unterschied ist klein. \| Dein Zug geht auch.“
- im Satz (2×): „In sechs von hundert Partien spielt Schwarz: \| Lxf2+. [2 Clips] \| Das ist ein Fehler.“
- im Satz (2×): „Lf4 \| ist ungenau. \| Besser ist \| Sf3.“

**Widerlegung** – 306 Stücke im Satz, 3 stumm

- im Satz (37×): „Deshalb war \| Lxd5 \| ein Fehler.“
- im Satz (37×): „In der Partie kam \| Lxd5.“
- im Satz (22×): „La2 \| ist die beste Verteidigung.“
- im Satz (12×): „Sge7 \| ist ein stiller Zug.“
- im Satz (9×): „Kg1 \| ist ein stiller Zug. \| Ebenso gut: \| Kh1.“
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
