# Ganze Sätze statt Tonstücke (SG)

Eigentümer 31.12.: Die Stimme klingt abgehackt, weil kleine Tonstücke aneinandergereiht werden; jede angezeigte Blase soll als ganzer
Satz gesprochen werden. `node tools/ton-ganz.mjs --schreiben` misst je Übungsform, wie die Blasen heute klingen (Abschnitt „Stand“).

**Befund SG.1 (31.12.):** Gegen alles, was `tools/stimme.mjs` sammelt, bleibt fast nichts stumm. 37 % der gesprochenen Blasen kommen
in mehreren Clips, 5 % davon mit Schnitten mitten im Satz: dort, wo Coach-Runde, Widerlegung, Musterkarten und die Notizen des Repertoires
Züge, Zahlen und Namen an feste Satzteile kleben („Der Gegner spielt | g6.“, „Hier kannst du ihn bestrafen: | dxe5.“, „Deshalb war | Lxd5 |
ein Fehler.“). Die übrigen Stücke sind Blasen aus mehreren ganzen Sätzen (Lektion, Meisterkurse), die je Satz aufgenommen sind.
Vermutung, mit `--index` zu bestätigen: Dass am Handy oft gar nichts zu hören ist, liegt an Texten, die gesammelt, aber noch nicht
aufgenommen sind, und an den Bildschirmen in `app.js` (letzter Abschnitt).

<!-- stand:anfang -->
Stand 2026-12-31, `node tools/ton-ganz.mjs` (40 s): 17579 Blasen in 17 Übungsformen, davon 362 bewusst stumm.
Von den 17217 gesprochenen: ganz 63 %, in Stücken 37 % (davon an Satzgrenzen 32 %, im Satz 5 %), stumm 0 %.

Gemessen gegen alles, was `tools/stimme.mjs` sammelt, als wäre es aufgenommen. Ohne `--index` (die aufgenommenen Clips liegen unter `audio/`, für die Spur gesperrt); der Integrator ruft `node tools/ton-ganz.mjs --index <audio-index> --schreiben` und bekommt die Spalte **nur nicht aufgenommen** dazu.

**ganz** = ein Clip für die ganze Blase; **Stücke an Satzgrenzen** = mehrere Clips, nur an Satzenden (. ! ?) geschnitten; **Stücke im Satz** = mindestens ein Schnitt mitten im Satz
(Doppelpunkt, Semikolon, vor oder nach einem Zug, einer Zahl, einem Namen); **stumm** = soll sprechen, kein Clip passt; **bewusst stumm** = die Übung gibt keine Stimme mit.
Anteile ohne „bewusst stumm“. Durchgespielt mit festem Zufall (Saaten 7, 11): Coach-Partie, Sparring, Vertiefung (`tests/st4-lauf.mjs`), Meisterkurse (`kurse-lauf.js` spiele, gedachter Lernender).
Aus den Daten: Lektion, Warum, Kofferpacken, Repertoire (in der Sprechfassung wie im Sparring), Musterkarten, Begleiter, Blickschule, Widerlegung (wie `tools/zeigen-abdeckung.mjs`), Folgen, Vorrat-Folgen, Kapitel. Die Kürzung in `app.js` (zgKurz) ist nicht nachgebildet.
Nicht gemessen: Unterschiede üben (RU.4 bis RU.6), die Übungen der Meisterkurse („Geht das hier?“, Selbst spielen), die Göring-Übung, der Kinderzugang.

| Übungsform | Quelle | Blasen | ganz | Stücke an Satzgrenzen | Stücke im Satz | stumm | bewusst stumm |
|---|---|--:|--:|--:|--:|--:|--:|
| Begleiter | aus Daten | 341 | 100 % | 0 % | 0 % | 0 % | 0 |
| Blickschule | aus Daten | 1690 | 100 % | 0 % | 0 % | 0 % | 0 |
| Coach-Partie | durchgespielt | 523 | 34 % | 4 % | 62 % | 0 % | 138 |
| Folgen | aus Daten | 147 | 100 % | 0 % | 0 % | 0 % | 0 |
| Kapitel | aus Daten | 407 | 100 % | 0 % | 0 % | 0 % | 0 |
| Kofferpacken | aus Daten | 710 | 100 % | 0 % | 0 % | 0 % | 0 |
| Lektion | aus Daten | 9002 | 60 % | 38 % | 1 % | 0 % | 0 |
| Meisterkurs Endspiel | durchgespielt | 903 | 25 % | 75 % | 0 % | 0 % | 0 |
| Meisterkurs Eröffnung | durchgespielt | 1240 | 29 % | 71 % | 0 % | 0 % | 63 |
| Meisterkurs Muster | durchgespielt | 780 | 40 % | 60 % | 0 % | 0 % | 32 |
| Musterkarten | aus Daten | 16 | 6 % | 38 % | 56 % | 0 % | 0 |
| Repertoire | aus Daten | 317 | 37 % | 0 % | 63 % | 0 % | 0 |
| Sparring | durchgespielt | 165 | 92 % | 1 % | 6 % | 0 % | 86 |
| Vertiefung | durchgespielt | 388 | 78 % | 7 % | 15 % | 0 % | 43 |
| Vorrat-Folgen | aus Daten | 402 | 100 % | 0 % | 0 % | 0 % | 0 |
| Warum | aus Daten | 196 | 100 % | 0 % | 0 % | 0 % | 0 |
| Widerlegung | aus Daten | 352 | 11 % | 0 % | 88 % | 1 % | 0 |
| **alle** |  | 17579 | 63 % | 32 % | 5 % | 0 % | 362 |

### Häufigste Fälle je Übungsform

Stücke im Satz mit „ | “ an jedem Schnitt; stumm mit dem ersten Satz, für den kein Clip passt. Züge, Felder und Zahlen gleichgemacht (‹Zug›, ‹Zahl›).

**Coach-Partie** – 239 Stücke im Satz, 0 stumm

- im Satz (97×): „Der Gegner spielt \| g6.“
- im Satz (21×): „Lg7 \| greift den Bauern auf d4 an.“
- im Satz (8×): „e5 \| droht \| exf6.“
- im Satz (8×): „Eröffnung: \| Damenbauernspiel.“
- im Satz (7×): „Zug \| 1: \| e4 \| ist so gut wie \| d4.“

**Lektion** – 123 Stücke im Satz, 0 stumm

- im Satz (2×): „Dh5+. [2 Clips] \| Doppelangriff auf König und Läufer c5.“
- im Satz (2×): „Dh8#. [2 Clips] \| Matt.“
- im Satz (1×): „d4+. [2 Clips] \| Abzugsschach. Nur ...g5 blockt.“
- im Satz (1×): „Da4+. [2 Clips] \| Die Dame gibt Schach und greift den Springer b4 zugleich an. Schwarz kann nicht beides decken.“
- im Satz (1×): „Da4+. [2 Clips] \| Schach und Angriff auf den Läufer b4. Er muss beides lösen.“

**Musterkarten** – 9 Stücke im Satz, 0 stumm

- im Satz (1×): „Blockiere d4 möglichst auf d5 und tausche vor allem aktive gegnerische Leichtfiguren. \| Prüfe jeden Tausch: \| Er darf Weiß keinen befreienden Vorstoß d4-d5 ermö“
- im Satz (1×): „c3 \| bereitet d4 vor, d3 stützt e4. \| Entwickle deine Figuren und nutze Te1 zur Vorbereitung des Zentrumsdurchbruchs. \| Mit a4 erschwerst du ...b5. \| Der Spring“
- im Satz (1×): „Das Griechische Geschenk braucht drei Dinge: \| e5 \| vertreibt den Springer f6, h4 stützt den Springer auf g5, die Dame kommt über h5 dazu. \| Rechne vor Lxh7+ je“
- im Satz (1×): „Gegen ...c5 und ...Db6 verteidigst du b2 nicht passiv. \| Spiel Sc3 (nach ...Dxb2? \| folgt Sxd5!) oder dxc5. \| Tb1 \| geht in dieser Stellung nicht, dein Springer“
- im Satz (1×): „Gegen 2.Sf3 hast du den Zug ...Lg4: \| Er fesselt den Springer an die Dame. \| Nach h3 Lxf3 Dxf3 e6 hast du das Läuferpaar abgegeben, aber Weiß hat keinen Vorteil“

**Repertoire** – 199 Stücke im Satz, 0 stumm

- im Satz (106×): „Hier kannst du ihn bestrafen: \| dxe5.“
- im Satz (86×): „Das ist ein Fehler: \| er verliert etwa \| 1,5 \| Bauerneinheiten. \| Hier kannst du ihn bestrafen.“
- im Satz (7×): „Hier kannst du ihn bestrafen: \| Dxd8+. [2 Clips]“

**Sparring** – 5 Stücke im Satz, 0 stumm

- im Satz (4×): „Gesucht war: \| exf4.“
- im Satz (1×): „Gut, aber in deinem Repertoire spielst du \| Sbd2.“

**Vertiefung** – 53 Stücke im Satz, 0 stumm

- im Satz (5×): „Abstand zum besten Zug: \| 0,5 \| Bauern.“
- im Satz (3×): „c3 \| ist so gut wie \| Sf3.“
- im Satz (3×): „Das erlaubt Weiß: \| Sh4 \| greift den Läufer auf f5 an.“
- im Satz (3×): „Deine Antwort: \| hxg3. \| hxg3 \| schlägt den Läufer auf \| g3.“
- im Satz (2×): „Am Ende hast du \| einen Läufer \| mehr.“

**Widerlegung** – 310 Stücke im Satz, 3 stumm

- im Satz (37×): „Deshalb war \| Lxd5 \| ein Fehler.“
- im Satz (37×): „In der Partie kam \| Lxd5.“
- im Satz (22×): „La2 \| ist die beste Verteidigung.“
- im Satz (12×): „Sge7 \| ist ein stiller Zug.“
- im Satz (9×): „Kg1 \| ist ein stiller Zug. \| Ebenso gut: \| Kh1.“
- stumm (3×): „Jeder andere Zug führt zum Matt.“

### Bildschirme ohne Lauf (offene Stellen aus `tools/ton-luecken.mjs`)

Nur im Browser spielbar (`app.js` und Nachbarn): 41 offene Stellen im Quelltext, gezählt je Stelle, nicht je Blase. Einzelheiten in `docs/ton-luecken.md`.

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
| Kapitel | 2 | 2 | – | – | – | „`${o.opfer=='w'?'Weiß':'Schwarz'} will ${de(o.zug)} spielen.`“ |
| Lektion | – | 1 | – | – | 1 | „x.q&&(!quiz\|\|trap)?x.q:'Dein Zug?'“ |
| Musterblitz | 3 | 1 | – | – | – | „'Bereit?'“ |
| Nachbesprechung | – | 1 | – | – | – | „x.t“ |
| Nebenvarianten (Lektion) | 4 | 1 | – | – | – | „'Zurück zur Lektion.'“ |
| Sicher oder Falle? | 1 | – | – | – | – | „`${opp=='w'?'Weiß':'Schwarz'} ist am Zug. Wie nutzt du den Fehler aus?`“ |
| Taktik | – | – | – | – | 2 | „${side=='w'?'Weiß':'Schwarz'} am Zug. ${themes.includes('hangingPiece')?'Welche gegnerisch“ |
| Vertiefung | – | 1 | – | – | – | „w“ |
<!-- stand:ende -->
