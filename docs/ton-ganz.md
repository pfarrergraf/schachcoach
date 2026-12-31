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
Stand 2026-12-31, `node tools/ton-ganz.mjs` (68 s): 19743 Blasen in 17 Übungsformen, davon 362 bewusst stumm.
Von den 19381 gesprochenen: ganz 98 %, in Stücken 2 % (davon an Satzgrenzen 0 %, zwei ganze Teile am Doppelpunkt 0 %, gesprochen umgeformt 0 %, im Satz 2 %), stumm 0 %.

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
| Coach-Partie | durchgespielt | 545 | 85 % | 5 % | 0 % | 9 % | 1 % | 0 % | 138 |
| Folgen | aus Daten | 147 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Kapitel | aus Daten | 2539 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Kofferpacken | aus Daten | 710 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Lektion | aus Daten | 9002 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Meisterkurs Endspiel | durchgespielt | 903 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Meisterkurs Eröffnung | durchgespielt | 1240 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 63 |
| Meisterkurs Muster | durchgespielt | 780 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 32 |
| Musterkarten | aus Daten | 16 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Repertoire | aus Daten | 317 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Sparring | durchgespielt | 165 | 92 % | 0 % | 0 % | 6 % | 1 % | 0 % | 86 |
| Vertiefung | durchgespielt | 398 | 81 % | 7 % | 8 % | 4 % | 1 % | 0 % | 43 |
| Vorrat-Folgen | aus Daten | 402 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Warum | aus Daten | 196 | 100 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 |
| Widerlegung | aus Daten | 352 | 13 % | 0 % | 0 % | 0 % | 86 % | 1 % | 0 |
| **alle** |  | 19743 | 98 % | 0 % | 0 % | 0 % | 2 % | 0 % | 362 |

### Häufigste Fälle je Übungsform

Am Doppelpunkt, umgeformt und Stücke im Satz mit „ | “ an jedem Schnitt, dazu wie viele verschiedene Blasen der Fall hatte; stumm mit dem ersten Satz, für den kein Clip passt. Züge, Felder und Zahlen gleichgemacht (‹Zug›, ‹Zahl›).

**Coach-Partie** – 0 am Doppelpunkt, 38 umgeformt, 3 Stücke im Satz, 0 stumm

- umgeformt (7×, 4 verschieden): „Zug 1. \| e4. \| Genauso gut ist dieser Zug. \| d4.“
- umgeformt (6×, 3 verschieden): „e4. \| Das ist so gut wie der Zug deines Repertoires. \| d4.“
- umgeformt (4×, 4 verschieden): „Zug 2. \| d6. \| Das geht auch. \| Besser ist dieser Zug. \| d5.“
- umgeformt (3×, 3 verschieden): „Da5. \| Das ist ungenau. \| Besser ist dieser Zug. \| exf6.“
- umgeformt (3×, 3 verschieden): „Du hast die zweitbeste Möglichkeit gewählt. \| Stockfish zieht diesen Zug vor. \| d5. \| Der Unterschied ist mit 0,3 Bauern klein. \| Dein Zug geht auch.“
- im Satz (1×, 1 verschieden): „Der Gegner spielt \| exf6.“
- im Satz (1×, 1 verschieden): „Dg3 \| droht \| Dxg7.“
- im Satz (1×, 1 verschieden): „Te8+. [2 Clips]“

**Sparring** – 0 am Doppelpunkt, 5 umgeformt, 1 Stücke im Satz, 0 stumm

- umgeformt (4×, 4 verschieden): „Gesucht war: \| exf4.“
- umgeformt (1×, 1 verschieden): „Bis Zug 7 ist das Theorie. \| Danach schlägt die Engine den Zug vor: Hier lernst du Stellungen, keine feste Theorie. \| Die Stellung ist ausgeglichen.“
- im Satz (1×, 1 verschieden): „Gut, aber in deinem Repertoire spielst du \| Sbd2.“

**Vertiefung** – 27 am Doppelpunkt, 14 umgeformt, 3 Stücke im Satz, 0 stumm

- am Doppelpunkt (4×, 3 verschieden): „Deine Antwort: \| hxg3.“
- am Doppelpunkt (3×, 3 verschieden): „Das erlaubt Schwarz: \| Txb8.“
- am Doppelpunkt (2×, 1 verschieden): „Das erlaubt Weiß: \| Sh4 greift den Läufer auf f5 an.“
- am Doppelpunkt (2×, 1 verschieden): „Deine Antwort: \| Sbd2. \| Sbd2 entwickelt eine Figur.“
- am Doppelpunkt (2×, 1 verschieden): „Deine Antwort: \| Sxe5. \| Sxe5 schlägt den Springer auf e5.“
- umgeformt (3×, 2 verschieden): „c3. \| Das ist so gut wie der beste Zug. \| Sf3.“
- umgeformt (2×, 2 verschieden): „Dein Zug ist nicht unter den drei besten, aber nah dran. \| Stockfish zieht diesen Zug vor. \| a6. \| Der Unterschied ist mit 0,3 Bauern klein. \| Dein Zug geht auc“
- umgeformt (2×, 2 verschieden): „Lf4. \| Das ist ungenau. \| Besser ist dieser Zug. \| Sf3.“
- umgeformt (1×, 1 verschieden): „Du hast die drittbeste Möglichkeit gewählt. \| Stockfish zieht diesen Zug vor. \| exd4. \| Der Unterschied ist mit 0,4 Bauern klein. \| Dein Zug geht auch.“
- umgeformt (1×, 1 verschieden): „Du hast die zweitbeste Möglichkeit gewählt. \| Stockfish zieht diesen Zug vor. \| e6. \| Der Unterschied ist mit 0,4 Bauern klein. \| Dein Zug geht auch.“
- im Satz (2×, 1 verschieden): „In sechs von hundert Partien spielt Schwarz: \| Lxf2+. [2 Clips] \| Das ist ein Fehler.“
- im Satz (1×, 1 verschieden): „Das erlaubt Schwarz: \| dxe4 \| schlägt den Bauern auf e4, greift mit der Dame auf d8 die Dame auf d1 an und greift den Springer auf f3 an.“

**Widerlegung** – 1 am Doppelpunkt, 0 umgeformt, 302 Stücke im Satz, 3 stumm

- am Doppelpunkt (1×, 1 verschieden): „De6+ gibt Schach. \| Ebenso gut: \| Te3.“
- im Satz (37×, 37 verschieden): „Deshalb war \| Lxd5 \| ein Fehler.“
- im Satz (33×, 33 verschieden): „In der Partie kam \| Lxd5.“
- im Satz (22×, 21 verschieden): „La2 \| ist die beste Verteidigung.“
- im Satz (12×, 11 verschieden): „Sge7 \| ist ein stiller Zug.“
- im Satz (9×, 9 verschieden): „Kg1 \| ist ein stiller Zug. \| Ebenso gut: \| Kh1.“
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
| Kapitel | 2 | 2 | – | – | – | „SATZ.dran“ |
| Lektion | – | 1 | – | – | 1 | „x.q&&(!quiz\|\|trap)?x.q:'Dein Zug?'“ |
| Musterblitz | 3 | 1 | – | – | – | „'Bereit?'“ |
| Nachbesprechung | – | 1 | – | – | – | „x.t“ |
| Nebenvarianten (Lektion) | 4 | 1 | – | – | – | „'Zurück zur Lektion.'“ |
| Sicher oder Falle? | 1 | – | – | – | – | „`${opp=='w'?'Weiß':'Schwarz'} ist am Zug. Wie nutzt du den Fehler aus?`“ |
| Taktik | – | – | – | – | 2 | „${side=='w'?'Weiß':'Schwarz'} am Zug. ${themes.includes('hangingPiece')?'Welche gegnerisch“ |
| Vertiefung | – | 1 | – | – | – | „w“ |
<!-- stand:ende -->

## Satzvorlagen mit Zug nach Häufigkeit (SG.3, für KAI zu sg-q1)

KAI 31.12.: „Am Ende von SG.3 die Satzvorlagen nach Häufigkeit auflisten, je mit Zahl der wirklich vorkommenden Züge und geschätzter Größe.
KAI entscheidet dann, welche ganz aufgenommen werden.“ `node tools/ton-ganz.mjs --vorlagen --schreiben` erneuert den Abschnitt (gut eine Minute).

**Lesart.** Ganz aufnehmbar sind nur Vorlagen mit einem Zug oder mit Plätzen aus kleinen Mengen (Figur × Feld): je höchstens 768 oder 320 Clips.
Vorlagen mit zwei Zügen (gleich, ungenau, fehler, abw*, droht, übersieht) oder Zug × Zahl (klein, ohneGrund, kostet) brauchen Hunderttausende
Clips; sie bleiben umgeformt (jeder Zug ein eigener ganzer Satz, `coachpartie.js` sprich). Endlich aus den Daten: die Sätze der Vertiefung zu
Anteil, Frage und Antwort (Vorrat und `vertiefung.json`), die Züge des Repertoires. Die zweite Ebene der Vertiefung (Auswahl wie `Vt.ebene`:
13 925 Stellungen im Vorrat, dazu `vertiefung.json`) ergibt 586 Züge des Gegners und 578 eigene Antworten; ganz wären das 578 + 20 + 678 Sätze zu
Anteil, „Fast immer“ und „Die beste Verteidigung“. Die Antwort-Blase mit Grund als ein Clip („Deine Antwort: d5. d5 gibt den Läufer auf c8 frei.“)
wären 4 500 verschiedene (≈ 99 MB, mit `Vt.ebene` gezählt); die Tabelle rechnet die Antwort ohne Grund (578 Züge), den Grund als eigenen Satz.

**Gründe** (`widerlegung.js` satz, `warum.js`, `vertiefung.js`): heute „Ld6 greift den Bauern auf h2 an und ist die beste Verteidigung.“ in einem Satz,
`liste()` verbindet die Teile. Vorschlag: ein Grund je Satz, „Ld6. Das greift den Bauern auf h2 an. Das ist die beste Verteidigung.“ Dann
reichen je Grund Figur × Feld (320) bzw. ein Clip; „greift mit … auf … an“ (Abzug, 122 880) und „nimmt … das Feld …“ (24 576) bleiben in Stücken
oder brauchen einen anderen Wortlaut.

<!-- vorlagen:anfang -->
Stand 2026-12-31, `node tools/ton-ganz.mjs --vorlagen --schreiben`: Coach-Partie, Sparring, Vertiefung durchgespielt (Saaten 7, 11, 13, 17, 19, 23), Widerlegung und Warum aus Daten.
**Ganze Aufnahmen** = so viele Clips bräuchte die Vorlage, damit jeder angezeigte Satz eine Aufnahme ist: Produkt der Plätze. Ein Zug zählt mit den Zügen, die die Daten kennen („aus Daten“: Vorrat, Baum), sonst mit 768 (Engine oder Lernender: **Obergrenze**, mit ≤ markiert). Gründe als eigener Satz „Das schlägt den Läufer auf g3.“ (Zug davor als eigener Satz). Größe: mittlere Länge des gesprochenen Satzes × Zahl × 321 Byte je Zeichen (14 Zeichen/s, 36 kbit/s).
**davon schon ganz** = Treffer in Blasen, die heute schon ein ganzer Clip sind (aus Daten gesammelt, etwa im Baum). **Vorschlag** (KAI entscheidet): ganz aufnehmen, wenn höchstens 5 000 Clips; sonst so lassen (umgeformt: jeder Zug ein eigener ganzer Satz). **offen** = ein Platz hat keine bekannte Menge (Name, Bewertung in Worten …): keine Zahl, kein Vorschlag, nicht in der Summe. „Nur auf Knopfdruck“ = Blatt „Coach fragen“, nie durchgespielt (Werte aus den Daten, wo endlich).

| Vorlage | Quelle | gemessen | davon schon ganz | verschieden | Plätze | ganze Aufnahmen | Größe ganz | heute gesprochen | Vorschlag |
|---|---|--:|--:|--:|---|--:|--:|---|---|
| „Der Gegner spielt {zug}.“ | `coachpartie.js.lageZug` | 300 | 299 | 67 | zug: zug 67 gemessen, bis 768 | ≤ 768 | ≤ 7,5 MB | im Satz | ganz aufnehmen |
| „greift {art} auf {z} an“ | `vertiefung.js.zielt, widerlegung.js.greift, warum.js.greift` | 274 | 180 | 87 | art: wort 5 gemessen, bis 5; z: feld 54 gemessen, bis 64 | 320 | 3,8 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „schlägt {art} auf {z}“ | `widerlegung.js.schlaegt, warum.js.schlaegt` | 186 | 93 | 76 | art: wort 5 gemessen, bis 5; z: feld 46 gemessen, bis 64 | 320 | 3,6 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „{anteil} spielt {gegner}: {zug}.“ | `vertiefung.js.anteil` | 147 | 123 | 39 | anteil: wort 13 gemessen, Menge offen; gegner: wort 2 gemessen, bis 2; zug: zug 27 gemessen, 586 aus Daten | 578 | 10,3 MB | am Doppelpunkt | ganz aufnehmen |
| „Deine Antwort: {zug}.“ | `vertiefung.js.antwort` | 147 | 120 | 15 | zug: zug 15 gemessen, 578 aus Daten | 578 | 5,1 MB | am Doppelpunkt | ganz aufnehmen |
| „deckt {art} auf {z}“ | `vertiefung.js.deckt, widerlegung.js.deckt, warum.js.deckt` | 141 | 99 | 13 | art: wort 3 gemessen, bis 5; z: feld 12 gemessen, bis 64 | 320 | 3,4 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „entwickelt eine Figur“ | `vertiefung.js.entwickelt` | 122 | 89 | 1 |  | 1 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „gibt {art} auf {f} frei“ | `vertiefung.js.frei, warum.js.frei` | 68 | 55 | 5 | art: wort 2 gemessen, bis 5; f: feld 5 gemessen, bis 64 | 320 | 3,8 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „{gegner} spielt: {zug}.“ | `vertiefung.js.frage` | 66 | 64 | 17 | gegner: wort 2 gemessen, bis 2; zug: zug 17 gemessen, 586 aus Daten | 799 | 7,6 MB | am Doppelpunkt | ganz aufnehmen |
| „ist die beste Verteidigung“ | `widerlegung.js.beste` | 65 | 0 | 1 |  | 1 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „{zug} ist spielbar.“ | `warum.js.spielbar` | 57 | 57 | 35 | zug: zug 35 gemessen, bis 768 | ≤ 768 | ≤ 6,5 MB | im Satz | ganz aufnehmen |
| „gibt Schach“ | `widerlegung.js.schach, warum.js.schach` | 40 | 5 | 1 |  | 1 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „Deshalb war {zug} ein Fehler.“ | `widerlegung.js.fehler` | 40 | 0 | 40 | zug: zug 40 gemessen, bis 768 | ≤ 768 | ≤ 9,5 MB | im Satz | ganz aufnehmen |
| „In der Partie kam {zug}.“ | `widerlegung.js.partie` | 40 | 4 | 40 | zug: zug 40 gemessen, bis 768 | ≤ 768 | ≤ 8,3 MB | im Satz | ganz aufnehmen |
| „bereitet {z} vor“ | `widerlegung.js.vor, warum.js.vor` | 39 | 23 | 26 | z: zug 25 gemessen, bis 768 | ≤ 768 | ≤ 7,7 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „{zug} ist so gut wie {best}.“ | `coachpartie.js.gleich` | 37 | 0 | 19 | zug: zug 14 gemessen, bis 768; best: zug 13 gemessen, bis 768 | ≤ 589 824 | ≤ 7035,2 MB | umgeformt (sprich) | so lassen |
| „Gesucht war: {zug}.“ | `vertiefung.js.gesucht` | 36 | 11 | 9 | zug: zug 9 gemessen, bis 768 | ≤ 768 | ≤ 6,6 MB | am Doppelpunkt | ganz aufnehmen |
| „ist ein stiller Zug“ | `widerlegung.js.still` | 29 | 0 | 1 |  | 1 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „Ebenso gut: {z}.“ | `widerlegung.js.ebenso` | 29 | 0 | 27 | z: zug 26 gemessen, bis 768 | ≤ 768 | ≤ 6,4 MB | am Doppelpunkt | ganz aufnehmen |
| „{zug} droht {z}.“ | `coachpartie.js.droht` | 28 | 28 | 19 | zug: zug 17 gemessen, bis 768; z: zug 15 gemessen, bis 768 | ≤ 589 824 | ≤ 7800,1 MB | im Satz | so lassen |
| „Zug {nr}: {zug} ist so gut wie {best}.“ | `coachpartie.js.abwGleich` | 26 | 0 | 10 | nr: zahl 5 gemessen, bis 40; zug: zug 10 gemessen, bis 768; best: zug 9 gemessen, bis 768 | ≤ 23 592 960 | ≤ 300421,3 MB | umgeformt (sprich) | so lassen |
| „ist erzwungen: Jeder andere Zug kostet mindestens {cp} Bauern mehr“ | `widerlegung.js.verlust` | 25 | 0 | 21 | cp: zahl 21 gemessen, bis 201 | 201 | 4,4 MB | im Satz (Grund) | ganz aufnehmen |
| „{zug} ist so gut wie der Zug deines Repertoires, {best}.“ | `coachpartie.js.gleichBaum` | 25 | 0 | 9 | zug: zug 9 gemessen, bis 768; best: zug 8 gemessen, 247 aus Daten | ≤ 189 696 | ≤ 3682,8 MB | umgeformt (sprich) | so lassen |
| „fesselt {art} auf {z} an {hinter}“ | `widerlegung.js.fesselt` | 23 | 12 | 9 | art: wort 4 gemessen, bis 5; z: feld 8 gemessen, bis 64; hinter: wort 3 gemessen, bis 6 | 1 920 | 30,5 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „Besser ist {z}.“ | `widerlegung.js.besser` | 20 | 0 | 13 | z: zug 13 gemessen, bis 768 | ≤ 768 | ≤ 6,8 MB | im Satz | ganz aufnehmen |
| „Stockfish zieht {best} vor, um {cp} Bauern; der Unterschied ist klein.“ | `coachpartie.js.klein` | 20 | 0 | 17 | best: zug 12 gemessen, bis 768; cp: zahl 4 gemessen, bis 201 | ≤ 154 368 | ≤ 3607,2 MB | umgeformt (sprich) | so lassen |
| „{zug} ist ungenau. Besser ist {best}.“ | `coachpartie.js.ungenau` | 20 | 0 | 17 | zug: zug 15 gemessen, bis 768; best: zug 13 gemessen, bis 768 | ≤ 589 824 | ≤ 10285,1 MB | umgeformt (sprich) | so lassen |
| „entwickelt {art}“ | `warum.js.entwickelt` | 17 | 17 | 2 | art: wort 2 gemessen, bis 5 | 5 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „{zug} kostet etwa {cp} Bauern.“ | `warum.js.kostet` | 16 | 16 | 15 | zug: zug 12 gemessen, bis 768; cp: zahl 11 gemessen, bis 201 | ≤ 154 368 | ≤ 1885,5 MB | im Satz | so lassen |
| „{zug} ist ungenau.“ | `vertiefung.js.fehlerU` | 13 | 0 | 8 | zug: zug 8 gemessen, bis 768 | ≤ 768 | ≤ 6,5 MB | im Satz | ganz aufnehmen |
| „nimmt {dem} auf {f} das Feld {z}“ | `vertiefung.js.nimmt` | 12 | 6 | 4 | dem: wort 3 gemessen, bis 6; f: feld 4 gemessen, bis 64; z: feld 4 gemessen, bis 64 | 24 576 | 411,4 MB | im Satz (Grund) | so lassen |
| „kontrolliert das Feld {z}“ | `warum.js.kontrolliert` | 11 | 11 | 3 | z: feld 3 gemessen, bis 64 | 64 | 0,7 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „droht Matt mit {z}“ | `widerlegung.js.drohtMatt` | 11 | 0 | 7 | z: zug 7 gemessen, bis 768 | ≤ 768 | ≤ 10,2 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „Plan: {z}.“ | `warum.js.plan` | 10 | 10 | 9 | z: zug 9 gemessen, bis 768 | ≤ 768 | ≤ 5,6 MB | am Doppelpunkt | ganz aufnehmen |
| „greift mit {mit} auf {f} {art} auf {z} an“ | `widerlegung.js.abzug, warum.js.abzug` | 10 | 1 | 10 | mit: wort 3 gemessen, bis 6; f: feld 10 gemessen, bis 64; art: wort 5 gemessen, bis 5; z: feld 10 gemessen, bis 64 | 122 880 | 2480,4 MB | im Satz (Grund) | so lassen |
| „Zug {nr}: {zug} geht auch, besser ist {best}.“ | `coachpartie.js.abwSpielbar` | 10 | 0 | 10 | nr: zahl 5 gemessen, bis 40; zug: zug 9 gemessen, bis 768; best: zug 10 gemessen, bis 768 | ≤ 23 592 960 | ≤ 414056,4 MB | umgeformt (sprich) | so lassen |
| „besetzt das Zentrum“ | `warum.js.zentrum` | 9 | 9 | 1 |  | 1 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „bringt {art} von {z} in Sicherheit“ | `widerlegung.js.rettet` | 8 | 8 | 3 | art: wort 2 gemessen, bis 5; z: feld 3 gemessen, bis 64 | 320 | 5,0 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „{zug} ist ein Fehler.“ | `vertiefung.js.fehlerF, widerlegung.js.urtFehler` | 8 | 0 | 5 | zug: zug 5 gemessen, bis 768 | ≤ 768 | ≤ 8,6 MB | im Satz | ganz aufnehmen |
| „Dein Repertoire spielt hier {haupt}.“ | `coachpartie.js.repertoire` | 5 | 0 | 4 | haupt: zug 4 gemessen, 247 aus Daten | 247 | 3,3 MB | umgeformt (sprich) | ganz aufnehmen |
| „Stockfish zieht {best} vor, um {cp} Bauern; einen einfachen Grund dafür gibt es hier nicht.“ | `coachpartie.js.ohneGrund` | 5 | 0 | 5 | best: zug 5 gemessen, bis 768; cp: zahl 5 gemessen, bis 201 | ≤ 154 368 | ≤ 4981,7 MB | umgeformt (sprich) | so lassen |
| „ist erzwungen: Jeder andere Zug führt zum Matt“ | `widerlegung.js.verlustMatt` | 4 | 0 | 1 |  | 1 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „sperrt die {l}. Reihe“ | `widerlegung.js.sperrtReihe` | 4 | 0 | 3 | l: wort 3 gemessen, bis 16 | 16 | 0,1 MB | im Satz (Grund) | ganz aufnehmen |
| „{zug} ist ein Fehler. Richtig ist {best}.“ | `coachpartie.js.fehler` | 4 | 0 | 3 | zug: zug 3 gemessen, bis 768; best: zug 3 gemessen, bis 768 | ≤ 589 824 | ≤ 11043,4 MB | umgeformt (sprich) | so lassen |
| „Zug {nr}: {zug} war ungenau, richtig war {best}.“ | `coachpartie.js.abwUngenau` | 4 | 0 | 4 | nr: zahl 3 gemessen, bis 40; zug: zug 4 gemessen, bis 768; best: zug 4 gemessen, bis 768 | ≤ 23 592 960 | ≤ 502403,7 MB | umgeformt (sprich) | so lassen |
| „bringt den König aus der Mitte“ | `warum.js.rochiert` | 3 | 3 | 1 |  | 1 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „Zug {nr}, {zug}: {was}; richtig war {best}.“ | `coachpartie.js.abwGrund` | 3 | 0 | 3 | nr: zahl 3 gemessen, bis 40; zug: zug 3 gemessen, bis 768; was: wort 2 gemessen, Menge offen; best: zug 3 gemessen, bis 768 | > 23 592 960 | offen | umgeformt (sprich) | so lassen |
| „ist der einzige legale Zug“ | `widerlegung.js.einziger` | 2 | 0 | 1 |  | 1 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „öffnet die {l}-Linie“ | `vertiefung.js.oeffnet, warum.js.oeffnet` | 2 | 2 | 2 | l: wort 2 gemessen, bis 16 | 16 | 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „sperrt die {l}-Linie“ | `widerlegung.js.sperrt` | 2 | 0 | 2 | l: wort 2 gemessen, bis 16 | 16 | 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „Hier spielst du {best}.“ | `coachpartie.js.zeigen` | 2 | 0 | 2 | best: zug 2 gemessen, bis 768 | ≤ 768 | ≤ 7,3 MB | umgeformt (sprich) | ganz aufnehmen |
| „{zug} lässt das Matt aus.“ | `warum.js.mattAus` | 2 | 2 | 2 | zug: zug 2 gemessen, bis 768 | ≤ 768 | ≤ 11,5 MB | im Satz | ganz aufnehmen |
| „droht die Umwandlung mit {z}“ | `widerlegung.js.drohtUmwandlung` | 2 | 0 | 2 | z: zug 2 gemessen, bis 768 | ≤ 768 | ≤ 12,5 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „{zug} ist objektiv stärker, etwa {cp} Bauern.“ | `warum.js.staerker` | 2 | 2 | 2 | zug: zug 2 gemessen, bis 768; cp: zahl 1 gemessen, bis 201 | ≤ 154 368 | ≤ 2654,6 MB | im Satz | so lassen |
| „setzt matt“ | `widerlegung.js.matt, warum.js.matt` | 1 | 1 | 1 |  | 1 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „Fast immer spielt {gegner}: {zug}.“ | `vertiefung.js.fastImmer` | 1 | 0 | 1 | gegner: wort 1 gemessen, bis 2; zug: zug 1 gemessen, 586 aus Daten | 20 | 0,3 MB | am Doppelpunkt | ganz aufnehmen |
| „verhindert {z}“ | `widerlegung.js.verhindert, warum.js.verhindert` | 1 | 1 | 1 | z: zug 1 gemessen, bis 768 | ≤ 768 | ≤ 6,9 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „Zug {nr}: {zug} war ein Fehler, richtig war {best}.“ | `coachpartie.js.abwFehler` | 1 | 0 | 1 | nr: zahl 1 gemessen, bis 40; zug: zug 1 gemessen, bis 768; best: zug 1 gemessen, bis 768 | ≤ 23 592 960 | ≤ 500507,8 MB | umgeformt (sprich) | so lassen |
| „Selten gespielt, aber die beste Verteidigung: {zug}.“ | `vertiefung.js.selten` | 0 | 0 | 0 | zug: zug 0 gemessen, 586 aus Daten | 0 | < 0,1 MB | am Doppelpunkt | ganz aufnehmen |
| „der beste Weg gewinnt Material im Wert von {n} mehr“ | `widerlegung.js.uMaterial` | 0 | 0 | 0 | n: zahl 0 gemessen, bis 3 | 3 | < 0,1 MB | im Satz (Grund) | ganz aufnehmen |
| „wandelt den Bauern in {art} um“ | `widerlegung.js.umwandlung` | 0 | 0 | 0 | art: wort 0 gemessen, bis 5 | 5 | < 0,1 MB | eigener Satz „Das …“ (Coach-Partie, Vertiefung) | gesammelt (grundSaetze) |
| „in deinem Weg greift der gegnerische Turm den Bauern auf {z} an“ | `widerlegung.js.uTurm` | 0 | 0 | 0 | z: feld 0 gemessen, bis 64 | 64 | 1,3 MB | im Satz (Grund) | ganz aufnehmen |
| „Darauf spielst du {antwort}.“ | `coachpartie.js.aAntwort` | nur auf Knopfdruck | 0 | 0 | antwort: zug 0 gemessen, 247 aus Daten | 247 | 3,1 MB | umgeformt (sprich) | ganz aufnehmen |
| „Die beste Verteidigung: {zug}.“ | `vertiefung.js.beste` | 0 | 0 | 0 | zug: zug 0 gemessen, 586 aus Daten | 678 | 8,7 MB | am Doppelpunkt | ganz aufnehmen |
| „Stockfish zieht {best} vor; der Unterschied ist entscheidend.“ | `coachpartie.js.entschieden` | 0 | 0 | 0 | best: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 17,5 MB | umgeformt (sprich) | ganz aufnehmen |
| „Die Falle war {zug}.“ | `coachpartie.js.falleWar` | nur auf Knopfdruck | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 7,7 MB | umgeformt (sprich) | ganz aufnehmen |
| „Am stärksten ist hier {best}.“ | `coachpartie.js.kBest` | nur auf Knopfdruck | 0 | 0 | best: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 9,9 MB | umgeformt (sprich) | ganz aufnehmen |
| „Verlockend ist {zug}, viele spielen ihn hier.“ | `coachpartie.js.kVerlockend` | nur auf Knopfdruck | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 13,6 MB | umgeformt (sprich) | ganz aufnehmen |
| „Diese Übung spielt hier {haupt}.“ | `coachpartie.js.linieHier` | 0 | 0 | 0 | haupt: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 10,6 MB | umgeformt (sprich) | ganz aufnehmen |
| „Noch besser ist {best}.“ | `coachpartie.js.nochBesser` | 0 | 0 | 0 | best: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 8,4 MB | umgeformt (sprich) | ganz aufnehmen |
| „Dein Plan ist {plan}. Beide Züge sind richtig.“ | `coachpartie.js.planStark` | nur auf Knopfdruck | 0 | 0 | plan: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 13,8 MB | umgeformt (sprich) | ganz aufnehmen |
| „{zug} ist stärker und wehrt das Matt ab.“ | `warum.js.mattAbwehr` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 12,6 MB | im Satz | ganz aufnehmen |
| „{zug} setzt ebenso schnell matt.“ | `warum.js.mattEbenso` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 10,6 MB | im Satz | ganz aufnehmen |
| „{zug} lässt ein Matt zu.“ | `warum.js.mattZu` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 8,6 MB | im Satz | ganz aufnehmen |
| „Du parierst die Drohung {z}.“ | `widerlegung.js.absPariert` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 9,6 MB | im Satz | ganz aufnehmen |
| „ist erzwungen: Gegen {z} hilft kein Zug“ | `widerlegung.js.drohung` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 13,3 MB | im Satz (Grund) | ganz aufnehmen |
| „Nach {zug} bist du wieder am Zug.“ | `widerlegung.js.entFrage` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 10,9 MB | im Satz | ganz aufnehmen |
| „{z} ist gleich gut.“ | `widerlegung.js.gleichEins` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 7,4 MB | im Satz | ganz aufnehmen |
| „{z} sind gleich gut.“ | `widerlegung.js.gleichMehr` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 7,7 MB | im Satz | ganz aufnehmen |
| „Gleich gut sind unter anderem {z}.“ | `widerlegung.js.gleichViele` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 11,1 MB | im Satz | ganz aufnehmen |
| „Es drohte {z}.“ | `widerlegung.js.lageDrohung` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 6,2 MB | im Satz | ganz aufnehmen |
| „Es drohte Matt mit {z}.“ | `widerlegung.js.lageMatt` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 8,4 MB | im Satz | ganz aufnehmen |
| „Es drohte die Umwandlung mit {z}.“ | `widerlegung.js.lageUmwandlung` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 10,9 MB | im Satz | ganz aufnehmen |
| „Die besten Züge: {z}.“ | `widerlegung.js.rangliste` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 7,7 MB | am Doppelpunkt | ganz aufnehmen |
| „{zug} geht, aber es gab mehr.“ | `widerlegung.js.urtGeht` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 9,6 MB | im Satz | ganz aufnehmen |
| „{zug} ist genau.“ | `widerlegung.js.urtGenau` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 6,7 MB | im Satz | ganz aufnehmen |
| „mit den Damen auf dem Brett bleiben die einzelnen Bauern {z} schwach“ | `widerlegung.js.uSchwach` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 20,7 MB | im Satz (Grund) | ganz aufnehmen |
| „{zug} liegt nahe, verliert aber entscheidend.“ | `widerlegung.js.verlockendEntscheidend` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 13,6 MB | im Satz | ganz aufnehmen |
| „{zug} liegt nahe, lässt aber das Matt aus.“ | `widerlegung.js.verlockendMatt` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 12,8 MB | im Satz | ganz aufnehmen |
| „{zug} liegt nahe, führt aber ins Matt.“ | `widerlegung.js.verlockendMattGegen` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 11,8 MB | im Satz | ganz aufnehmen |
| „Deshalb wäre {zug} ein Fehler.“ | `widerlegung.js.waere` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768 | ≤ 768 | ≤ 10,1 MB | im Satz | ganz aufnehmen |
| „Es entsteht durch den Zug von {seite}: {zug}.“ | `vertiefung.js.karteZug` | 0 | 0 | 0 | seite: wort 0 gemessen, bis 2; zug: zug 0 gemessen, bis 768 | ≤ 1 536 | ≤ 26,2 MB | am Doppelpunkt | ganz aufnehmen |
| „Dein Zug {zug} ist nicht unter den {n} besten.“ | `coachpartie.js.kNicht` | nur auf Knopfdruck | 0 | 0 | zug: zug 0 gemessen, bis 768; n: zahl 0 gemessen, bis 3 | ≤ 2 304 | ≤ 40,7 MB | umgeformt (sprich) | ganz aufnehmen |
| „Dein Zug {zug} steht auf Platz {platz}.“ | `coachpartie.js.kPlatz` | nur auf Knopfdruck | 0 | 0 | zug: zug 0 gemessen, bis 768; platz: zahl 0 gemessen, bis 3 | ≤ 2 304 | ≤ 35,5 MB | umgeformt (sprich) | ganz aufnehmen |
| „{zug} setzt erst in {n} matt.“ | `warum.js.mattSpaeter` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768; n: zahl 0 gemessen, bis 3 | ≤ 2 304 | ≤ 28,1 MB | im Satz | ganz aufnehmen |
| „{zug} ist stärker: Damit setzt du in {n} matt.“ | `warum.js.mattStaerker` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768; n: zahl 0 gemessen, bis 3 | ≤ 2 304 | ≤ 40,0 MB | im Satz | ganz aufnehmen |
| „{zug} läuft in die Falle {name}.“ | `coachpartie.js.kFalle` | nur auf Knopfdruck | 0 | 0 | zug: zug 0 gemessen, bis 768; name: wort 0 gemessen, 14 aus Daten | ≤ 10 752 | ≤ 141,7 MB | umgeformt (sprich) | so lassen |
| „{anders} kommt in {p} von hundert Partien.“ | `coachpartie.js.aAnteil` | nur auf Knopfdruck | 0 | 0 | anders: zug 0 gemessen, 247 aus Daten; p: zahl 0 gemessen, bis 99 | 24 453 | 400,9 MB | umgeformt (sprich) | so lassen |
| „{zug} kostet {cp} Bauern.“ | `coachpartie.js.kKostet` | nur auf Knopfdruck | 0 | 0 | zug: zug 0 gemessen, bis 768; cp: zahl 0 gemessen, bis 201 | ≤ 154 368 | ≤ 1687,0 MB | umgeformt (sprich) | so lassen |
| „Stockfish zieht {best} um {cp} Bauern vor; für dein Repertoire zählt das nicht.“ | `coachpartie.js.kRep` | nur auf Knopfdruck | 0 | 0 | best: zug 0 gemessen, bis 768; cp: zahl 0 gemessen, bis 201 | ≤ 154 368 | ≤ 4316,8 MB | umgeformt (sprich) | so lassen |
| „Stockfish sieht noch mehr in {zug}, etwa {cp} Bauern.“ | `coachpartie.js.planMehr` | nur auf Knopfdruck | 0 | 0 | zug: zug 0 gemessen, bis 768; cp: zahl 0 gemessen, bis 201 | ≤ 154 368 | ≤ 3026,7 MB | umgeformt (sprich) | so lassen |
| „{haupt} ist hier etwa {cp} Bauern stärker.“ | `coachpartie.js.systemMehr` | nur auf Knopfdruck | 0 | 0 | haupt: zug 0 gemessen, bis 768; cp: zahl 0 gemessen, bis 201 | ≤ 154 368 | ≤ 2530,5 MB | umgeformt (sprich) | so lassen |
| „Nach dem besten Zug {z} ist die Stellung ausgeglichen ({zahl}).“ | `widerlegung.js.gesamtGleich` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768; zahl: zahl 0 gemessen, bis 201 | ≤ 154 368 | ≤ 3473,3 MB | im Satz | so lassen |
| „{zug} liegt nahe, kostet aber {cp} Bauern.“ | `widerlegung.js.verlockend` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768; cp: zahl 0 gemessen, bis 201 | ≤ 154 368 | ≤ 2480,9 MB | im Satz | so lassen |
| „Statt {zug} spielt der Gegner auch {anders}.“ | `coachpartie.js.aStatt` | nur auf Knopfdruck | 0 | 0 | zug: zug 0 gemessen, bis 768; anders: zug 0 gemessen, 247 aus Daten | ≤ 189 696 | ≤ 4085,2 MB | umgeformt (sprich) | so lassen |
| „{zug} ist so gut wie der Zug dieser Übung, {best}.“ | `coachpartie.js.gleichLinie` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768; best: zug 0 gemessen, bis 768 | ≤ 589 824 | ≤ 13650,2 MB | umgeformt (sprich) | so lassen |
| „{zug} übersieht {z}.“ | `coachpartie.js.uebersieht` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768; z: zug 0 gemessen, bis 768 | ≤ 589 824 | ≤ 8152,2 MB | umgeformt (sprich) | so lassen |
| „{zug} übersieht die Drohung {z}.“ | `coachpartie.js.uebersiehtDrohung` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768; z: zug 0 gemessen, bis 768 | ≤ 589 824 | ≤ 10427,2 MB | umgeformt (sprich) | so lassen |
| „Hier ist {zug} richtig, nicht {nicht}.“ | `widerlegung.js.pointe` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768; nicht: zug 0 gemessen, bis 768 | ≤ 589 824 | ≤ 11375,2 MB | im Satz | so lassen |
| „Stockfish zieht {best} um {cp} Bauern vor; die Übung bleibt bei {zug}.“ | `coachpartie.js.kLinie` | nur auf Knopfdruck | 0 | 0 | best: zug 0 gemessen, bis 768; cp: zahl 0 gemessen, bis 201; zug: zug 0 gemessen, bis 768 | ≤ 118 554 624 | ≤ 3429615,9 MB | umgeformt (sprich) | so lassen |
| „Gegen {gegen} ist {zug} dein Zug, hier nicht.“ | `coachpartie.js.autopilotWo` | nur auf Knopfdruck | 0 | 0 | gegen: wort 0 gemessen, Menge offen; zug: zug 0 gemessen, bis 768 | offen | offen | umgeformt (sprich) | Größe offen |
| „So geht es nach {zug} weiter: {folge}.“ | `coachpartie.js.kFolge` | nur auf Knopfdruck | 0 | 0 | zug: zug 0 gemessen, bis 768; folge: zug 0 gemessen, Zugfolge | ≤ unbegrenzt | – | umgeformt (sprich) | so lassen |
| „Gegen {gegen} ist {zug} dein Zug; hier spielt dein Repertoire {haupt}.“ | `coachpartie.js.systemWo` | nur auf Knopfdruck | 0 | 0 | gegen: wort 0 gemessen, Menge offen; zug: zug 0 gemessen, bis 768; haupt: zug 0 gemessen, bis 768 | > 589 824 | offen | umgeformt (sprich) | so lassen |
| „Noch etwas stärker: {zug}, um {z} Zehntel Bauern.“ | `vertiefung.js.staerker` | 0 | 0 | 0 | zug: zug 0 gemessen, bis 768; z: zahl 0 gemessen, Menge offen | offen | offen | am Doppelpunkt | Größe offen |
| „Nach dem besten Zug {z} stehst du {wort} ({zahl}).“ | `widerlegung.js.gesamt` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768; wort: wort 0 gemessen, Menge offen; zahl: zahl 0 gemessen, bis 201 | > 154 368 | offen | im Satz | so lassen |
| „Nach dem besten Zug {z} ist die Partie für dich {wort} ({zahl}).“ | `widerlegung.js.gesamtEnde` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768; wort: wort 0 gemessen, Menge offen; zahl: zahl 0 gemessen, bis 201 | > 154 368 | offen | im Satz | so lassen |
| „Nach dem besten Zug {z} ist die Partie für dich {wort}.“ | `widerlegung.js.gesamtEndeWort` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768; wort: wort 0 gemessen, Menge offen | offen | offen | im Satz | Größe offen |
| „{z} ({zahl}, {wort})“ | `widerlegung.js.rang` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768; zahl: zahl 0 gemessen, bis 201; wort: wort 0 gemessen, Menge offen | > 154 368 | offen | im Satz | so lassen |
| „Dein Zug {z} steht auf Platz {platz} von {n} ({zahl}, {wort}).“ | `widerlegung.js.rangIch` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768; platz: zahl 0 gemessen, bis 3; n: zahl 0 gemessen, bis 3; zahl: zahl 0 gemessen, bis 201; wort: wort 0 gemessen, Menge offen | > 1 389 312 | offen | im Satz | so lassen |
| „Dein Zug {z} steht auf Platz {platz} von {n} ({wort}).“ | `widerlegung.js.rangIchWort` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768; platz: zahl 0 gemessen, bis 3; n: zahl 0 gemessen, bis 3; wort: wort 0 gemessen, Menge offen | > 6 912 | offen | im Satz | so lassen |
| „{z} ({wort})“ | `widerlegung.js.rangWort` | 0 | 0 | 0 | z: zug 0 gemessen, bis 768; wort: wort 0 gemessen, Menge offen | offen | offen | im Satz | Größe offen |

Summe „ganz aufnehmen“: 56 Vorlagen, 44 135 Clips, 597,7 MB (Obergrenze). Davon gemessen und heute nicht ganz: 16 Vorlagen, 9 351 Clips, 98,5 MB.
<!-- vorlagen:ende -->

## Größe und Laden (SG.4)

Grenzen: GitHub Pages veröffentlicht `main` ohne Bauschritt, also zählt jede verfolgte Datei gegen **1 GB je Seite**. Cloudflare (nur zum Vergleich, kein Umzug):
**25 MiB je Datei, 20 000 Dateien**. Die Rechnung erneuert `node tools/ton-ganz.mjs --groesse [--index …] --schreiben` (Abschnitt „groesse“, ≈ 60 s).

<!-- groesse:anfang -->
Stand 2026-12-31, `node tools/ton-ganz.mjs --groesse` (56 s). Gezählt: alles, was `tools/stimme.mjs` sammelt (Sprechtext), als wäre es aufgenommen.
Ohne Index (der Tonordner ist für die Spur gesperrt): Schätzung bei 12, 14 und 16 Zeichen je Sekunde, 36 kbit/s = 4 500 B/s, **ohne** die Hülle je M4A-Clip (Kopf, Moov; Größe offen). Eichen: `node tools/ton-ganz.mjs --groesse --index audio/index.json [--index audio/kurse/<id>/index.json …]` (Bytes der Clips ÷ ihre Zeichen).

| Ort | Pakete | Clips | Zeichen | MB bei 16 / 14 / 12 Z/s | Dateien (≈, bei 14 Z/s) |
|---|--:|--:|--:|--:|--:|
| Hauptordner `audio/` | 224 | 32 406 | 1 961 935 | 552 / 631 / 736 | 754 |
| Kurston `audio/kurse/<id>/` | 60 | 10 281 | 838 640 | 236 / 270 / 314 | 363 |
| **Ton zusammen** | 284 | 42 687 | 2 800 575 | 788 / 900 / 1 050 | 1 117 |
| Rest der Seite (`git ls-files` ohne `audio/`, ohne `plan.bin`) |  |  |  | 147 | 812 |

**Seite gesamt:** 934 / 1 047 / 1 197 MB bei 16 / 14 / 12 Z/s gegen die Grenze von GitHub Pages (1 GB = 1 000 MB je veröffentlichter Seite).
Vor SG.2 (Stand `VOR` in `tools/stimme.mjs`): 30 001 Clips, 1 789 712 Zeichen, ≈ 575 MB bei 14 Z/s.
Index `audio/index.json` (im Vorab-Cache des Service Workers, lädt vor dem ersten Satz): ≈ 1,1 MB (32 406 Einträge × 33 B).
Dazu, falls KAI sie ganz aufnehmen lässt (Abschnitt „Satzvorlagen mit Zug“): 16 Vorlagen, 9 351 Clips, 98,5 MB.

Cloudflare (nur zum Vergleich, kein Umzug): größte Datei 16 MiB (`engine/voll/stockfish-19-single.wasm.0`), Tonpakete ≈ 1 MB – unter 25 MiB. Dateien ≈ 1 929 von 20 000; ein Clip je Datei wären 42 687 allein für den Ton.

Größte Pakete (bei 14 Z/s; `preload()` in `voice.js` lädt beim Öffnen einer Lektion, eines Kapitels oder einer Folge alle Teile ihres Pakets):

| Paket | Clips | Zeichen | ≈ MB | Teile |
|---|--:|--:|--:|--:|
| `co` | 4 452 | 196 831 | 63 | 64 |
| `kap-vorstoss` | 1 548 | 99 959 | 32 | 33 |
| `ur-ital` | 1 653 | 99 917 | 32 | 33 |
| `ur-london` | 1 448 | 82 286 | 26 | 27 |
| `kurs-e-italienisch` | 944 | 79 196 | 25 | 26 |
| `kurs-e-slawisch` | 755 | 73 532 | 24 | 24 |
| `ur-caro` | 1 213 | 72 686 | 23 | 24 |
| `coach` | 1 662 | 68 769 | 22 | 23 |
| `kurs-e-caro-kann` | 667 | 59 819 | 19 | 20 |
| `kurs-e-beschleunigter-drache` | 587 | 56 158 | 18 | 19 |
<!-- groesse:ende -->

### Befund (31.12., ungeeicht)

- **Die Seite liegt an der 1-GB-Grenze, ehe die Vorlagen dazukommen.** Ton allein 788 bis 1 050 MB (bei 14 Z/s 900 MB), dazu 147 MB übrige
  Dateien, davon 101 MB `engine/` (voller Stockfish in sechs Teilen zu 16 MiB). Seite gesamt 934 bis 1 197 MB. Vor SG.2 waren es ≈ 575 + 147 MB.
  Die 16 Vorlagen aus sg-q1 (≈ 98,5 MB) gingen heute nicht mehr hinein. Welche Seite der Grenze gilt, entscheidet die Zahl Zeichen je Sekunde,
  dazu die Hülle je M4A-Clip (bei 42 687 Clips nicht vernachlässigbar). Beides misst nur die Eichung am echten Index (Schritt 1).
- **Die Grenzen von Cloudflare greifen nicht:** Tonpakete teilt `tools/pakete.mjs` ab 1 MB (Zeile 5, `MAX=1e6`), die größte Datei hat 16 MiB, zusammen
  ≈ 1 900 Dateien von 20 000. Brechen würde das nur, wenn jeder Clip eine eigene Datei wäre (42 687). Die Pakete müssen also bleiben.
- **Die Git-Geschichte wächst mit jeder Aufnahmerunde.** Ein Teil heißt nach seinem Inhalt (`<paket>~2.<sha>.bin`). Ein neuer Clip mitten im Paket
  verschiebt alle folgenden 1-MB-Grenzen, also schreibt jede Runde viele Teile neu: Das Handy lädt sie neu, die alten bleiben in der Geschichte.
  Der gemeinsame Objektspeicher des Repos hat heute ≈ 976 MiB gepackt (alle Zweige und Worktrees zusammen; GitHub empfiehlt Repos unter 1 GB). Bitte prüfen.

### Laden erst bei Bedarf (so ist es heute)

- `audio/index.json` steht im Vorab-Cache (`sw.js:3`, Liste `F`) und wird vor dem ersten Satz gebraucht: ≈ 1,1 MB, je neuem Clip ≈ 33 B mehr.
- Ein Satz lädt nur den Teil (≈ 1 MB), in dem sein Clip liegt (`voice.js:78` `pack`, aus `pump`).
- `preload()` (`voice.js:81`) lädt beim Öffnen einer Lektion, einer Folge oder eines Kapitels **alle** Teile ihres Pakets und dazu `zuege`. Beim
  Kapitel Vorstoß sind das ≈ 32 MB auf einmal, bei Göring ≈ 15 MB. `preload('kurs-…')` (`app.js:1077`, `app.js:1371`) lädt nur `zuege`, nichts vom Kurs:
  Kurston hat eigene Indizes (`tools/pakete.mjs:6` lässt `kurs-*` aus dem Hauptindex), `preload` sucht nur dort. Meisterkurse laden also schon heute Satz für Satz.

### Was am Handy bleibt

- **Arbeitsspeicher:** `voice.js:78` `packs` behält jeden geladenen Teil (ArrayBuffer) bis zum Neuladen der Seite. Nach dem Kapitel Vorstoß
  sind das ≈ 32 MB, nach einer langen Sitzung alles, was gehört wurde.
- **Gerätespeicher:** `sw.js:29` legt jeden abgespielten Teil in den Cache `sc-ton-b`. Dort bleibt er, bis ein neuer Index ihn nicht mehr nennt
  (`sw.js:11` `putzen`). Wer alles übt, hat am Ende den ganzen Ton (≈ 0,8–1 GB) auf dem Gerät. `navigator.storage.persist()` wird nicht
  aufgerufen. Der Browser darf den Cache bei Platzmangel also räumen; dann lädt der Teil beim nächsten Satz neu.
- **Vorab-Cache `sc-59`:** App, Daten, `audio/index.json` und die kleine Engine. Der volle Stockfish liegt getrennt in `sc-engine`.

### Vorschlag (Reihenfolge; kein Umzug in dieser Spur)

1. **Erst eichen, dann entscheiden.** Der Integrator ruft auf:
   `node tools/ton-ganz.mjs --groesse --index audio/index.json --index audio/kurse/<id>/index.json … --schreiben`. Damit stehen hier Byte je Zeichen,
   die echte Tongröße und die hochgerechnete Seite. Liegt die Seite mit allem Gesammelten **unter ≈ 900 MB** (10 % Luft für die nächsten Runden),
   ist nichts zu tun.
2. **Darüber: Kurston auf eine zweite Pages-Seite derselben Herkunft** (`pfarrergraf.github.io/<zweites-repo>/`). Jede Pages-Seite hat ihre eigene
   1-GB-Grenze. Gleiche Herkunft heißt: kein CORS, und der Service Worker fängt die Abrufe weiter ab (`sc-ton-b`). Zu ändern wären nur `KURSTON`
   (`voice.js:71`, dafür gebaut: „Der Ordner darf später woandershin zeigen“) und `KT` (`sw.js:10`). Das entlastet um ≈ 270 MB (bei 14 Z/s)
   und trennt die wachsende Geschichte des Tons vom App-Repo. Mit `engine/voll` (101 MB) ginge es genauso, es brächte aber nur gut ein Drittel davon.
   **Umzug nur auf Benjamins Wort.**
3. **Laden bei Bedarf schärfen** (`voice.js`; eine kleine Scheibe dieser Spur, wenn KAI zustimmt):
   - `preload` lädt nur die ersten zwei Teile eines Pakets statt aller. Beim Kapitel Vorstoß wären das 2 statt 32 MB beim Öffnen. Nachteil: Offline gibt es dann
     nur, was schon gehört wurde.
   - Höchstens etwa acht Teile im Arbeitsspeicher (`packs`, die zuletzt benutzten). Ältere liefert der Service Worker ohne Netz sofort wieder. So
     bleibt der Arbeitsspeicher unter ≈ 8 MB.
4. **Pakete stabil halten** (`tools/pakete.mjs`, nicht Spur sg): Neue Clips kommen in einen neuen Teil am Ende des Pakets, statt die Grenzen der
   alten Teile zu verschieben. Dann schreibt eine Aufnahmerunde nur neue Teile, das Handy lädt nur Neues, und Git wächst nur um Neues.
5. **Die 16 Vorlagen aus sg-q1 (≈ 98,5 MB)** erst nach Schritt 1, wenn nötig nach Schritt 2.
6. **Nicht empfohlen:**
   - Die Bitrate senken (36 → 24 kbit/s spart ein Drittel). Das widerspricht dem Wunsch des Eigentümers nach besserer Qualität, und alles müsste neu
     kodiert werden.
   - Die Bausteine löschen. Sie bleiben der Rückfall, und alte Clips sollen gültig bleiben.
   - Entwicklerordner aus der Seite nehmen (`tests/`, `tools/`, `docs/`, `lanes/`, `handoff/` zusammen ≈ 8 MB). Das lohnt nicht.
