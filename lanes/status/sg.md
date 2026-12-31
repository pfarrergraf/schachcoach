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
- Nebenwirkung (nicht in dieser Scheibe gelöst): Ist eine Blase mit mehreren Sätzen ein einziger Clip, meldet `voice.js` `onseg` nur am Anfang
  und am Ende. BE.35 (`app.js vorfuehren`) bleibt dann beim ersten Satz stehen, solange der Clip läuft, und zeigt die übrigen Bilder erst danach.
  Abhilfe in `voice.js`: Satzanfänge anteilig nach Zeichen über `currentTime` melden (eigene Scheibe, vor dem Einspielen der neuen Clips).
- Unterschied ist in `tools/ton-ganz.mjs` weiter nicht gemessen; die Form der Blase (ein Satz je `say` in `baum.js ruHilfe`) ist aus dem Quelltext gelesen.
- `voice.js segments()` zerlegt jetzt mit den wenigsten Clips über alle Zerlegungen statt gierig: Mit den neuen ganzen Clips ließ die gierige Suche
  sonst einen Satz ohne Clip zurück (`tests/voice.test.mjs`, Nebenvarianten: „Sd6#. Ersticktes Matt.“ ganz, dann „Dein eigener Springer …“ allein).
  Geprüft über alle 17 579 Blasen von `tools/ton-ganz.mjs`: gegen die alte und die neue Sammlung ordnen gierig (main) und neu jede Form gleich ein
  (ganz / Satzgrenzen / im Satz / stumm), also kein zusätzlicher Schnitt im Satz, solange die neuen Clips noch nicht aufgenommen sind.
- `tools/ton-ganz.mjs` dauert jetzt ≈ 60 s allein (≈ 90 s neben dem Gate), weil `tools/stimme.mjs` ≈ 20 s länger lädt (vor allem `gegnerSatz` über 2 566 Gegnerzüge im Baum).

## Nächster Schritt
1. Eigene kleine Scheibe vor SG.3: `voice.js` meldet bei einem Clip über mehrere Sätze `onseg` anteilig nach Zeichen über `currentTime`
   (BE.35 in `app.js vorfuehren` bleibt sonst beim ersten Satz). Test mit gedachtem Index und erfundener Dauer.
2. SG.3: Stockfish-Antworten außerhalb der Daten (Widerlegung, Coach-Partie, Vertiefung, Sparring): Sätze so umformen, dass wenige ganze Sätze reichen
   („Der Springer geht nach e5.“ je Figur und Feld einmal; Grund als eigener Satz in eigener Blase). Die Regel „ganzer Clip zuerst, Schnitte nur an
   Satzgrenzen, im Satz nur gegen Stille“ gehört in die Kosten von `zerlege()` in `voice.js` (heute: wenigste Clips). Vorlagen in `widerlegung.js`/`warum.js`
   sind keine Spur-Dateien: unter `wiring`. Häufigste Fälle: `docs/ton-ganz.md`.
