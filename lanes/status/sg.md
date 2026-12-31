# Spur sg – Ganze Sätze statt Tonstücke (Abschnitt SG)

## Stand
- SG.1 fertig (gemergt): `tools/ton-ganz.mjs`, Bericht `docs/ton-ganz.md`, Test `tests/sg1.test.mjs`. Vorher: ganz 63 %, Stücke 37 %.
- SG.2 fertig: `tools/stimme.mjs` sammelt jede Blase aus festen Daten zusätzlich ganz (Abschnitt „SG.2“, Zähler `GANZ`, Stand davor `VOR`),
  Test `tests/sg2.test.mjs` (Stichproben ein Clip; vorher Gesammeltes bleibt in Paket und Wortlaut; `speak`, `norm`, `hash` unverändert).
  Messung danach: ganz 97 %, Stücke im Satz 2 %. Alle Formen aus Daten und alle Meisterkurse 100 % ganz. Übrig (SG.3, Stockfish-Antworten):
  Widerlegung 87 % im Satz, Coach-Partie 16 %, Vertiefung 15 %, Sparring 6 %.
- **Schätzung SG.2** (Sprechtext nach `speak`, gezählt, nicht geschätzt): 9 775 neue Clips, 889 535 Zeichen. Annahme ≈ 14 Zeichen/s
  (nicht geeicht, der Tonordner ist für die Spur gesperrt) → ≈ 17,6 h Ton → bei 36 kbit/s (4,5 kB/s) ≈ **286 MB** (bei 12–16 Zeichen/s 250–334 MB).

  | Quelle | Clips | Zeichen | MB (14 Z/s) | Paket |
  |---|--:|--:|--:|---|
  | Meisterkurse (Schritte, Antworten, Wiederholungskarten) | 2 976 | 391 648 | 126 | `kurs-<id>` (Kurston-Ordner je Kurs) |
  | Lektion (Zug + Erklärung, Titel + Idee, „Wiederholung.“) | 3 267 | 292 278 | 94 | Paket der Lektion |
  | Unterschied (RU.6, je Satz von ruHilfe) | 2 715 | 163 371 | 53 | `ur-<system>` |
  | Coach-Partie im Baum („Der Gegner spielt …“, gegnerSatz, Name) | 704 | 32 457 | 10 | `co` |
  | Repertoire (Fehler an der Kante ganz) | 98 | 6 247 | 2 | `co` |
  | Musterkarten | 15 | 3 534 | 1 | Paket des ersten Satzes |

  Die Sammlung hat danach 37 679 Clips mit 2 547 882 Zeichen (vorher 27 904 / 1 658 347), bei derselben Annahme ≈ 820 MB.
  Die heutige Gesamtgröße des Tonordners kennt nur der Integrator; Eichung: Bytes im Index ÷ Zeichen der Texte.
- Gelöst (31.12., Scheibe nach SG.2): Deckt ein Clip mehrere Sätze, meldet `voice.js` jetzt jeden weiteren Satzanfang über `onseg`, sobald der Clip
  so weit ist (`timeupdate`, `currentTime / duration` gegen den Anteil der Sprechfassung, `satzZeiten()`; kein Schnitt nach nackter Zugnummer wie in
  `zeigen.js saetze`, dazu Schnitte an `…` und Zeilenumbruch; über alle 37 453 Sprechfassungen der Sammlung fehlt kein Satzanfang von `zeigen.js saetze`). Liefert der Browser
  keine endliche Dauer, bleibt es beim alten Verhalten (Meldung nur an den Clipgrenzen). BE.35 (`app.js vorfuehren`) läuft so im ganzen Clip mit; ein spätes `timeupdate` nach dem Clip meldet nichts mehr.
  Test: `tests/sg-onseg.test.mjs` (gedachter Index, Attrappe mit 10 s Dauer). `app.js` unverändert. Die neuen ganzen Clips dürfen nach dem Merge ausgeliefert werden.
- Unterschied ist in `tools/ton-ganz.mjs` weiter nicht gemessen; die Form der Blase (ein Satz je `say` in `baum.js ruHilfe`) ist aus dem Quelltext gelesen.
- `voice.js segments()` zerlegt jetzt mit den wenigsten Clips über alle Zerlegungen statt gierig: Mit den neuen ganzen Clips ließ die gierige Suche
  sonst einen Satz ohne Clip zurück (`tests/voice.test.mjs`, Nebenvarianten: „Sd6#. Ersticktes Matt.“ ganz, dann „Dein eigener Springer …“ allein).
  Geprüft über alle 17 579 Blasen von `tools/ton-ganz.mjs`: gegen die alte und die neue Sammlung ordnen gierig (main) und neu jede Form gleich ein
  (ganz / Satzgrenzen / im Satz / stumm), also kein zusätzlicher Schnitt im Satz, solange die neuen Clips noch nicht aufgenommen sind.
- `tools/ton-ganz.mjs` dauert jetzt ≈ 60 s allein (≈ 90 s neben dem Gate), weil `tools/stimme.mjs` ≈ 20 s länger lädt (vor allem `gegnerSatz` über 2 566 Gegnerzüge im Baum).
- SG.3 Schritt 2 (b77b0889): `voice.js zerlege()` vergleicht [Schnitte im Satz, Clips] statt nur Clips: ganzer Clip zuerst, dann Schnitte an Satzgrenzen
  (wie `tools/ton-ganz.mjs grenzen`: nach . ! ? …; Doppelpunkt, Semikolon und Zug + „Schach!“ an einer Stelle zählen als im Satz), im Satz nur gegen Stille.
  Test mit gedachtem Index: `tests/sg3.test.mjs` (2 von 4 Tests scheitern mit dem alten `voice.js`). Gegenprobe Blase für Blase gegen main über alle
  17 Formen von `tools/ton-ganz.mjs`: 0 besser, 0 schlechter, 0 anders. Heute gibt es für die Engine-Antworten keine ganzen Sätze neben den Bausteinen;
  alle Schnitte im Satz kommen aus den Satzvorlagen (Schritt 3).

- SG.3 Schritt 3a, Vertiefung (dieser Commit):
  - **Zugansagen:** Die 768 Zugsätze des Integrators sind die Schlüssel aus `tools/stimme.mjs` Zeile 12 („Springer nach e5.“, „Bauer schlägt f4.“,
    6 Namen × 64 Felder × nach/schlägt), dieselben, die `moveParts()` bildet. Steht ein Zug als eigener Satz, trifft er sie schon; kein neuer Satz,
    kein `wiring`.
  - **Messregel geändert (offen):** Ein Doppelpunkt zählt jetzt als Satzgrenze, in `tools/ton-ganz.mjs grenzen` und in `voice.js imSatz` gleich.
    Grund: `norm()` behandelt „:“ wie „.“, also sind „Gesucht war: exf4.“ und „Gesucht war. exf4.“ dieselben zwei Clips („Gesucht war“ +
    „Bauer schlägt f4“) und klingen gleich. Die alte Regel zählte nur das Satzzeichen auf dem Schirm. „Label: Zug.“ ist genau die Form, die SG.3
    vorsieht (Zug als eigener ganzer Satz). Weiter im Satz zählen: Semikolon, Zug oder Zahl im Satz, Zug + „Schach!“ an einer Stelle.
    `tests/sg1.test.mjs` und `tests/sg3.test.mjs` entsprechend umgestellt.
  - `voice.js sprechfassung`: „…: Dxb2. Dxb2 ist ungenau.“ wird gesprochen „…: Dxb2. Das ist ungenau.“ (auch „ist ein Fehler.“; beide Clips
    gibt es in `saetze.js`). Die Anzeige bleibt (von `tests/vertiefung.test.mjs` festgehalten).
  - `tools/stimme.mjs` sammelt ganz (Quelle „Engine-Sätze (SG.3)“, Paket `vertiefung`): „Abstand zum besten Zug: 0,0 … 10,0 Bauern.“ und
    „Am Ende hast du / hat Weiß|Schwarz … mehr“ (ggf. „, dafür hat … mehr“) mit `vertiefung.js was` (jetzt exportiert). **331 neue Clips,
    16 260 Zeichen, ≈ 5,2 MB** (14 Zeichen/s, 36 kbit/s).
  - Messung: Vertiefung Stücke im Satz 15 % → 7 % (53 → 25 Blasen), Sparring 6 % → 1 %, Coach-Partie unverändert 16 %. **Davon echt besser klingend:**
    Gegenprobe Blase für Blase gegen dbeb80c5 (alle 17 799 Blasen, Clips je Blase, unabhängig von der Doppelpunkt-Regel): 13 Vertiefungs-Blasen
    brauchen weniger Clips, 0 mehr, 0 neu stumm, 0 Schlüssel verloren (331 dazu). Der Rest des Rückgangs (Sparring ganz, Vertiefung zum größeren Teil)
    ist nur die geänderte Zählung am Doppelpunkt, kein anderer Klang. Ob das der Wunsch des Eigentümers erfüllt, ist Frage sg-q1.
    Rest in der Vertiefung kommt aus `coachpartie.js` FEST (gleich, ungenau, klein) und aus den Gründen von `widerlegung.js satz` („hxg3 schlägt den Läufer auf g3.“).
- **sg-q1 beantwortet (KAI 31.12.):** „Gesucht war: exf4.“ aus zwei ganzen Clips gilt als Übergang, wenn Schnitt und Pause genau am Doppelpunkt liegen
  und im Satzteil nichts geklebt ist. Wunsch des Eigentümers bleibt: jeder angezeigte Satz eine ganze Aufnahme. Umgesetzt: `tools/ton-ganz.mjs` zählt
  diese Form eigens (Art `doppelpunkt`, Spalte „am Doppelpunkt“, zwischen „an Satzgrenzen“ und „im Satz“; Doppelpunkt und Punkt in einer Blase = Doppelpunkt),
  je Fall mit der Zahl verschiedener Blasen („3×, 2 verschieden“). Stand: Sparring 5 %, Vertiefung 6 % am Doppelpunkt; „ganz“ unverändert.
  Offen für das Ende von SG.3: unter `wiring` die Satzvorlagen nach Häufigkeit, je mit Zahl der wirklich vorkommenden Züge und Größe (KAI entscheidet).

- SG.3 Schritt 3b, Coach-Partie (dieser Commit): `coachpartie.js SPRICH` + `sprich(t)`: Sätze mit zwei Zügen oder einer Zahl (gleich, gleichBaum,
  gleichLinie, nochBesser, ungenau, fehler, repertoire, linieHier, klein, ohneGrund, entschieden, abw*, zeigen, uebersieht, uebersiehtDrohung) werden
  **gesprochen** als ganze Sätze, jeder Zug als eigener Satz (eine der 768 Zugansagen), die Zahl in einem ganzen Satz je Wert:
  „Da5 ist ungenau. Besser ist exf6.“ → „Da5. Das ist ungenau. Besser ist dieser Zug. exf6.“; „Stockfish zieht d5 vor, um 0,3 Bauern; der Unterschied
  ist klein.“ → „Stockfish zieht diesen Zug vor. d5. Der Unterschied ist mit 0,3 Bauern klein.“; „Zug 6: Da5 war ungenau, richtig war exf6.“ →
  „Zug 6. Da5. Das war ungenau. Richtig war dieser Zug. exf6.“ Die **Anzeige bleibt** (kein Test, kein Shared File berührt). Angewandt in
  `coachpartie-lauf.js aufbau sag` (Coach-Partie, Sparring) und `vertiefung-lauf.js sag`, vor `sprechfassung`. Längere Vorlagen zuerst
  („Zug 3: … ist so gut wie …“ vor „… ist so gut wie …“). Nicht umgeformt: `lageZug` und `droht` (im Baum schon ganz gesammelt), Gründe aus `widerlegung.js`.
  Gesprochen ist der Satz damit länger als angezeigt; nimmt KAI einzelne Vorlagen ganz auf (Liste kommt am Ende von SG.3), fällt dort `sprich` weg.
- `tools/stimme.mjs` sammelt dazu ganz (Quelle „Engine-Sätze (SG.3)“, Paket `co`): die festen Sätze aus `SPRICH`, „Zug 1.“ … „Zug 40.“, „Der Unterschied
  ist mit 0,0 … 0,4 Bauern klein.“, „Der Unterschied beträgt 0,4 … 10,0 Bauern.“ (`SPRICH_WERTE`). **157 neue Clips, 4 412 Zeichen, ≈ 1,4 MB**.
- Messung danach: Coach-Partie im Satz 16 % → 6 % (60 → 23 Blasen; an Satzgrenzen 4 % → 14 %), Vertiefung 7 % → 3 %; „ganz“ unverändert.
  Rest der Coach-Partie im Satz: nur Gründe aus `widerlegung.js satz` („Ld6 greift den Bauern auf h2 an.“), dazu je einmal „Der Gegner spielt exf6.“
  und „Dg3 droht Dxg7.“ außerhalb des Baums. Test: `tests/sg2.test.mjs` (jede Vorlage aus `SPRICH` gegen die Sammlung: nur Satzgrenzen).
  Angepasst (Erwartung der Sprechfassung = `sprechfassung(sprich(t))`): `tests/st2.test.mjs`, `tests/vertiefung-lauf.test.mjs` (Test der Spur-Datei `vertiefung-lauf.js`).

- SG.3 Schritt 3c, Messung ehrlich (dieser Commit): `tools/ton-ganz.mjs blase(v, has, t)` bekommt den angezeigten Text dazu. Neue Art **umgeformt**
  (Spalte zwischen „am Doppelpunkt“ und „im Satz“): die Stimme spricht nur ganze Sätze, aber mehr Clips, als die angezeigte Blase Sätze hat
  (`sentences` trennt auch am Doppelpunkt) – ein angezeigter Satz ist also geteilt. „Besser ist exf6.“ gesprochen „Besser ist dieser Zug. | exf6.“ zählte
  bisher als „an Satzgrenzen“, ist aber kein ganzer Satz. **Korrektur zu 3b:** Der Rückgang der Coach-Partie im Satz 16 % → 6 % war zum Teil diese
  Umbenennung; die gesprochenen Sätze sind ganz, der angezeigte Satz aber zweigeteilt. Stand jetzt: Coach-Partie ganz 80 %, an Satzgrenzen 4 %,
  umgeformt 10 %, im Satz 6 %; Sparring 92 / 0 / 0 am Doppelpunkt / 6 umgeformt / 1 % („Gesucht war exf4 (Zug 5).“ gesprochen „Gesucht war: | exf4.“
  war bisher „am Doppelpunkt“); Vertiefung 80 / 7 / 6 / 4 / 3 %. Test: `tests/sg1.test.mjs`.
  Hinweis (kein Fehler, nur notiert): `app.js vorfuehren` hält den Takt der Stimme nur bei `d.v===d.t`; bei `sprich`-Blasen gilt die Schätzung.

- SG.3 Schritt 3d, Fragen „Warum?“ und „andere Variante“ (dieser Commit): `tests/st4-lauf.mjs` tippt das Blatt „Coach fragen“ (ctx.fragen) nie an, die
  Sätze aus `coachpartie.js kette`/`planKopf`/`andere` waren ungemessen (jetzt unter „Nicht gemessen“ in `docs/ton-ganz.md`). `SPRICH` deckt sie ab:
  kBest, kPlatz, kNicht, kVerlockend, kKostet, kFalle, kRep, kLinie, planMehr, systemMehr, planStark, falleWar, aStatt, aAnteil, aAntwort
  („Am stärksten ist hier Sf3.“ → „Am stärksten ist hier dieser Zug. Sf3.“; „Sf3 kostet 1,2 Bauern.“ → „Sf3. Dieser Zug ist schwächer. Der Unterschied
  beträgt 1,2 Bauern.“). Alle Abstände sprechen denselben Satz „Der Unterschied beträgt {cp} Bauern.“ (0,0 … 20,0: `kette` kappt jede Seite einzeln,
  der Abstand reicht also bis zur doppelten Kappe); Platz und Rangliste 1 … 3, Anteil
  1 … 99 von hundert, Fallen je Name aus dem Vorrat (14). `aAntwort` läuft über `vorfuehren` mit `C={...ctx,sag}`, also auch über `sprich`.
  `FELD_RE` kennt jetzt anders/antwort/plan/platz/n/p/name (Fallennamen haben Doppelpunkte: `[^;]+?`). `tools/stimme.mjs`: Zahlensätze allgemein aus
  `SPRICH_WERTE` je Schlüssel. **234 neue Clips, 9 755 Zeichen, ≈ 3,1 MB** (Paket `co` jetzt 391 Clips, 14 167 Zeichen, ≈ 4,6 MB). Test `tests/sg2.test.mjs`:
  jede Vorlage hat Probe und Werte, wird umgeformt und spricht nur an Satzgrenzen.
  **Bleibt offen** (Länge offen, nicht über `SPRICH`): kFolge („So geht es nach Sf3 weiter: Sc6 Lb5 a6.“), kDanach (Rangliste mit Abständen),
  systemWo und autopilotWo („Gegen e4, d4 oder c4 ist c6 dein Zug …“), dazu lageZug/droht außerhalb des Baums. Vorschlag für KAI: Zugfolgen als je ein
  Satz pro Zug sprechen („So geht es weiter. Sc6. Lb5. a6.“), die Gegnerliste aus den Daten des Repertoires ganz sammeln (endlich).

- SG.3 Schritt 3e, Liste für KAI zu sg-q1 (dieser Commit): `node tools/ton-ganz.mjs --vorlagen --schreiben` schreibt in `docs/ton-ganz.md` den Abschnitt
  „Satzvorlagen mit Zug nach Häufigkeit“: jede Vorlage aus FEST von `coachpartie.js`, `vertiefung.js`, `widerlegung.js`, `warum.js` mit Zug-Platz und jeder
  Grund (Teilsatz), gezählt im angezeigten Text (Coach-Partie, Sparring, Vertiefung mit Saaten 7, 11, 13, 17, 19, 23; Widerlegung und Warum aus Daten),
  gleicher Wortlaut aus mehreren Dateien eine Zeile. Je Vorlage: Treffer, davon heute schon ganz, verschiedene Füllungen, je Platz die gemessenen Werte und
  die Grenze (Zug aus Daten: Vorrat 586 Gegnerzüge / 578 Antworten, Auswahl wie `Vt.ebene`; Baum 247; Fallen 14; sonst 768 als Obergrenze; Plätze ohne bekannte Menge: „offen“, kein Vorschlag), ganze Aufnahmen = Produkt, Größe (14 Zeichen/s,
  36 kbit/s), heute gesprochen (umgeformt / am Doppelpunkt / im Satz / Grund), Vorschlag (ganz bis 5 000 Clips). **Ergebnis:** 33 gemessene Vorlagen, die heute
  nicht ganz klingen, wären mit **15 965 Clips, ≈ 188 MB** ganz (Obergrenze; alle 80 kleinen Vorlagen zusammen 50 842 Clips, ≈ 688 MB). Zwei Züge oder Zug × Zahl
  (gleich, ungenau, fehler, abw*, droht, klein, kostet …): Hunderttausende Clips → umgeformt lassen. Zweite Ebene der Vertiefung (13 925 Stellungen im Vorrat):
  578 + 20 + 678 Sätze zu Anteil, „Fast immer“, „beste Verteidigung“; 4 500 Antwort-Blasen mit Grund als ein Clip (≈ 99 MB). Test: `tests/sg3.test.mjs` (Plätze, Zählen, Zusammenlegen, Produkt, Zeile; Wortplätze nur aus ihrer Liste, Abzug zählt nicht als „greift“; gemessen ≤ Grenze; Zugfolge unbegrenzt; unbekannte Menge offen).
  Die zweite Hälfte von SG.3 („`segments()` bevorzugt den ganzen Clip … Test mit gedachtem Index“) steht in `tests/sg3.test.mjs` (erste Tests) und `tests/sg2.test.mjs`.

- SG.3 Schritt 3f, Gründe als eigener Satz (dieser Commit): `coachpartie.js GRUND` (Teilsätze im Wortlaut von `widerlegung.js`, `warum.js`, `vertiefung.js`
  FEST, je mit seinen Werten), `grundSaetze()`, `grundSprich(t, ganz)`: „Ld6 greift den Bauern auf h2 an und ist die beste Verteidigung.“ spricht
  „Ld6. Das greift den Bauern auf h2 an. Das ist die beste Verteidigung.“; Teile mit Zug „Das bereitet diesen Zug vor. 0-0.“; steht der Zug schon als Satz
  davor, fällt er weg („Deine Antwort: hxg3. Das schlägt den Läufer auf g3.“). Umgeformt nur, wenn **jeder** Teil bekannt ist (Abzug, „nimmt … das Feld“,
  „die 4. Reihe“, „fesselt ihn“ bleiben), der Satz bzw. die Blase **nicht schon ganz aufgenommen** ist und jeder neue Satz ganz da ist. Wichtig: Gründe im
  Baum sind seit SG.2 ganz gesammelt (`gegnerSatz`, „Lg7 greift den Bauern auf d4 an.“) – eine erste Fassung ohne diese Prüfung machte 63 ganze Blasen
  schlechter. Die Prüfung macht `voice.js ganz(t)` (neu: Clip für den ganzen Text im geladenen Hauptindex; ohne Index false, so spricht vor der Aufnahme
  alles wie bisher). Angewandt als letzter Schritt vor `ctx.say` in `coachpartie-lauf.js aufbau sag` und `vertiefung-lauf.js sag` über
  `coachpartie-lauf.js grund` (ersetzbar durch `ctx.grund`). Messlauf: `tests/st4-lauf.mjs` setzt `ctx.grund` (spricht nichts um, merkt `g: true`),
  `tools/ton-ganz.mjs mitGrund` formt diese Blasen gegen die Sammlung um (die Worker haben sie nicht; sie zu laden dauert 60 s).
  Werte: art ohne König, Bauer nie auf Reihe 1/8, frei nur Läufer/Turm/Dame, fesselt nur vor König oder Wertvollerem (wie `widerlegung.js fesselbar`).
  `tools/stimme.mjs` sammelt `grundSaetze()` ganz (Quelle „Engine-Sätze (SG.3)“, Paket `co`): **2 182 neue Clips, 77 262 Zeichen, ≈ 24,8 MB**.
- Messung (Saaten 7, 11): Coach-Partie im Satz **6 % → 1 %** (ganz 80 % unverändert; an Satzgrenzen 4 → 7 %, umgeformt 10 → 12 %), Vertiefung im Satz
  **3 % → 1 %** (umgeformt 4 → 6 %), Sparring unverändert. Gegenprobe Blase für Blase (Saaten 7, 11, 13, 17; 2 095 Blasen): 47 besser, **0 schlechter**,
  keine Blase mit mehr Clips. Rest im Satz: „Der Gegner spielt exf6.“ und „Dg3 droht Dxg7.“ außerhalb des Baums, „Lxf2+.“ (Zug + „Schach!“ zwei Clips).
  **Gegenprobe für jede weitere Scheibe:** `node tools/ton-ganz.mjs --blasen vorher.json` (vor der Änderung, z. B. auf dem alten Kopf), nach der Änderung
  `--blasen nachher.json`, dann `--vergleich vorher.json nachher.json`: gleiche Blasen in gleicher Reihenfolge (Saaten 7, 11, 13, 17, durchgespielt), Wechsel
  je Art, schlechtere Blasen (Rang ganz < Satzgrenzen < Doppelpunkt < umgeformt < im Satz < stumm) und gleiche Art mit mehr Clips; Ziel: 0 schlechter.
  Vorlagenliste (`--vorlagen --schreiben`): Gründe aus `GRUND` stehen dort jetzt als „gesammelt (grundSaetze)“, nicht mehr in der Summe (KAI muss nicht
  noch einmal entscheiden): 16 gemessene Vorlagen, die heute nicht ganz klingen, 9 351 Clips, ≈ 98,6 MB (vorher 33 / 15 965 / 188 MB).
  Tests: `tests/sg3.test.mjs` (Wortlaut gegen die drei FEST, Werte, Umformung, was bleibt, ganz Aufgenommenes bleibt, ohne Index nichts), `tests/sg2.test.mjs`
  (jeder Satz gesammelt, umgeformt nur Satzgrenzen, alle Gründe des Baums bleiben).
- **SG.3 (d) Grund als eigener Satz in eigener Blase (Anzeige):** `coachpartie.js grundBlasen(angezeigt, gesprochen, ganz)` -> `[[angezeigt, gesprochen], …]`:
  wird die Sprechfassung umgeformt (wie `grundSprich`, nur mit Index), steht jeder Grund in einer eigenen Blase, angezeigt wie gesprochen („exf6.“ |
  „Das schlägt den Springer auf f6.“; „Deine Antwort: hxg3.“ | „Das schlägt den Läufer auf g3.“); was davor/danach steht, bleibt je eine Blase. Passen Anzeige
  und Sprechfassung nicht Grund für Grund zueinander, bleibt es eine Blase wie bisher. `coachpartie-lauf.js sag` und `vertiefung-lauf.js sag` sagen jede Blase
  einzeln (`ctx.grund(d, w)` liefert jetzt Paare). Messung: `mitGrund` teilt wie die App (Teile tragen `von`, `teil`); `vergleich` zählt geteilte Blasen als
  eine (schlechteste Art, Clips zusammen). Gegenprobe gegen 746287eb (2 095 → 2 153 Blasen): umgeformt → ganz 6, umgeformt → Satzgrenzen 5, Satzgrenzen → ganz 24,
  umgeformt → Doppelpunkt 9 (Vertiefung, „Deine Antwort: …“), **0 schlechter**, keine mit mehr Clips. Messung (Saaten 7, 11): Coach-Partie ganz **80 % → 85 %**,
  umgeformt 12 → 9 %; Vertiefung ganz 80 → 81 %, umgeformt 6 → 4 %. Tests `tests/sg3.test.mjs` (3 neue; einer spielt Coach-Partie und Vertiefung mit
  gedachtem Index durch: `tests/st4-lauf.mjs laufe({grund})`). Vorlagenliste neu gerechnet: Summe für KAI unverändert (16 Vorlagen, 9 351 Clips, ≈ 98,6 MB).
- **Gate 746287eb rot nur durch BE.35** (`tests/be.test.mjs`, nicht sg): misst mit `Date.now()`, die Wanduhr springt im Gate (884 ms für einen Schritt bei
  637 ms für den ganzen Test); ebenso in 5 Gate-Läufen anderer Spuren. Fix (BE/Integrator): `performance.now()`; steht unter `wiring`.
- **SG.3 (b) Zugfolge und Rangliste aus „Warum?“:** `coachpartie.js grundSprich/grundBlasen` formen auch kFolge und kDanach um (nur mit Index: fester Satz
  ganz da, Satz nicht schon ganz, jeder Listeneintrag ein Zug): „So geht es nach Sf3 weiter: Sc6 Lb5 a6.“ → „Sf3. So geht es weiter. Sc6. Lb5. a6.“, „Danach
  kommen Sc6, Lb5 (0,3 Bauern dahinter) und a6.“ → „Danach kommen diese Züge. Sc6. Lb5. Der Unterschied beträgt 0,3 Bauern. a6.“ (ein Zug: „Danach kommt dieser
  Zug. Sc6.“), eine Blase, angezeigt wie gesprochen. Neu gesammelt `FOLGE_SPRICH` (3 Sätze, Paket co); der Satz mit der Zahl ist schon je Wert gesammelt (kRep).
  Gegenprobe: 2 149 → 2 149 Blasen, 0 schlechter, 0 geändert (die durchgespielten Läufe drücken „Warum?“ nicht); dafür spielt ein Test `kette` aus dem
  Vorrat (1.d4 e5 dxe5) durch den Sprecher des Laufs (`sprecher` → `ctx.grund`) mit gedachtem Index: Folge und Rangliste umgeformt, angezeigt wie gesprochen.
- **SG.3 (c) Gegnerzüge aus den verwandten Stellungen (systemWo, autopilotWo):** `coachpartie.js grundSprich/grundBlasen` formen auch diese um (nur mit
  Index: feste Sätze ganz da, Satz nicht schon ganz, jeder Gegnerzug ein Zug): „Gegen …d5, …Sf6 und …e6 ist Lf4 dein Zug; hier spielt dein Repertoire dxe5.“ →
  „Lf4. Das ist dein Zug gegen diese Züge. …d5. …Sf6. …e6. Dein Repertoire spielt hier einen anderen Zug.“ (nennt systemMehr danach dxe5 zuerst, sonst
  zusätzlich „dxe5.“), „Gegen …c5 ist Lf4 dein Zug, hier nicht.“ → „Lf4. Das ist dein Zug gegen diesen Zug. …c5. Hier aber nicht.“; eine Blase, angezeigt wie
  gesprochen. Neu gesammelt `WO_SPRICH` (3 Sätze, Paket co, ≈ 80 Zeichen); „Dein Repertoire spielt hier einen anderen Zug.“ war schon gesammelt (SPRICH).
  Test `tests/sg3.test.mjs` „SG.3 (c)“ mit echtem Zug des Systems aus `repertoire.json` (1.d4 e5: Lf4). Gegenprobe: 2 149 → 2 149 Blasen, 0 schlechter, 0
  geändert (die Läufe erreichen diese Sätze nicht, „nur auf Knopfdruck“). Vorlagenliste neu: systemWo/autopilotWo „umgeformt (sprich)“, Summe unverändert.
- **SG.3 abgehakt** (a–d fertig).
- **SG.4 Größe (abgehakt):** `node tools/ton-ganz.mjs --groesse [--index …] [--schreiben]` rechnet die Sammlung je Ort (Hauptordner, Kurston) gegen die
  Grenzen, mit Index geeicht (Byte je Zeichen der aufgenommenen Clips); Abschnitt „Größe und Laden (SG.4)“ in `docs/ton-ganz.md` mit Befund und Vorschlag.
  Ungeeicht: Ton 788 / 900 / 1 050 MB bei 16 / 14 / 12 Z/s (42 687 Clips, 2 800 575 Zeichen; Hauptordner 631, Kurston 270 MB bei 14 Z/s), übrige
  Seite 147 MB (davon `engine/` 101 MB) → Seite 934–1 197 MB gegen 1 GB. Cloudflare-Grenzen greifen nicht (≈ 1 929 Dateien, größte 16 MiB).
  Vorschlag: erst eichen (Integrator), über ≈ 900 MB Kurston auf eine zweite Pages-Seite derselben Herkunft (nur `KURSTON`/`KT`; Umzug nur auf
  Benjamins Wort), `preload` nur zwei Teile und `packs` begrenzen (Folgescheibe, wenn KAI zustimmt), `tools/pakete.mjs` neue Clips in neue Teile.
  Test `tests/sg4.test.mjs`.

## Nächster Schritt
1. Spur fertig (`done: true`). Offen nur beim Integrator/KAI: Eichung (`--groesse --index …`), Aufnahme der gesammelten Sätze, Entscheidung zu den
   Vorschlägen 2–5 in `docs/ton-ganz.md` „Größe und Laden (SG.4)“ und zu sg-q1. Stimmt KAI Vorschlag 3 zu, ist das eine neue Scheibe in `voice.js`.
