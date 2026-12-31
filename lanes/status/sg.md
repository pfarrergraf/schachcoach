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

## Nächster Schritt
1. SG.3: Stockfish-Antworten außerhalb der Daten (Widerlegung, Coach-Partie, Vertiefung, Sparring): Sätze so umformen, dass wenige ganze Sätze reichen
   („Der Springer geht nach e5.“ je Figur und Feld einmal; Grund als eigener Satz in eigener Blase). Die Regel „ganzer Clip zuerst, Schnitte nur an
   Satzgrenzen, im Satz nur gegen Stille“ gehört in die Kosten von `zerlege()` in `voice.js` (heute: wenigste Clips). Vorlagen in `widerlegung.js`/`warum.js`
   sind keine Spur-Dateien: unter `wiring`. Häufigste Fälle: `docs/ton-ganz.md`.
