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

## Nächster Schritt
1. SG.3 Schritt 3: Satzvorlagen der Engine-Antworten so umformen, dass ganze Sätze reichen („Der Springer geht nach e5.“ je Figur und Feld einmal;
   Grund als eigener Satz in eigener Blase). Vorher prüfen: (a) Welchen Wortlaut haben die 768 Zugansagen, die der Integrator baut (TASKS.md SG,
   „Sprechweise steht fest“)? Die Zugsätze müssen genau diesen Schlüssel treffen; keinen eigenen Satz dafür sammeln, Abweichung unter `wiring`.
   (b) Widerlegung in `tools/ton-ganz.mjs` stammt aus `widerlegung-wert.json` (Beispielstellungen); in der App sind die Fälle offen, also Vorlagen
   in `widerlegung.js`/`warum.js` nur unter `wiring`. In Spur-Dateien selbst: `coachpartie*.js`, `vertiefung*.js`, `baum.js`, `kette.js`
   (häufigste Fälle in `docs/ton-ganz.md`: „Zug 1: e4 ist so gut wie d4.“, „Abstand zum besten Zug: 0,5 Bauern.“, „Deine Antwort: hxg3. …“).
   Neue feste Sätze in `tools/stimme.mjs` sammeln, `tools/ton-ganz.mjs --schreiben` danach.
