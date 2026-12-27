# Kapitel: eine Variante in voller Tiefe

Ein Kapitel führt durch eine Variante: zuschauen, Fallen erkennen, selbst spielen, wiederholen. Erstes Kapitel ist der Caro-Kann-Vorstoß (`vorstoss`). Alles läuft ohne KI: Züge kommen aus einem vorberechneten Stellungsbaum, außerhalb davon urteilt Stockfish im Browser.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `kapitel.js` | Logik ohne DOM (Baum, Steuerung, Fortschritt) und Oberfläche der Übungen |
| `kapitel/<id>.js` | `KAPITEL`: Fallen, Hauptwege, Prüfstellungen, Partien, eigene Folgen, Stationen |
| `kapitel/<id>.json` | Stellungsbaum aus `tools/kapitel-baum.mjs` |
| `kapitel/<id>-folgen.json` | aus den Drehbüchern übernommene Folgen und Bewertungen, aus `tools/kapitel-folgen.mjs` |
| `app.js` | Seite, Knöpfe, Tagesplan (`kapSeite`, `kapSchritt`, `kapKnopf`, `KAPN`) |

## Wie das Spiel lenkt

- `naehe()` rechnet für jede Stellung, wie wahrscheinlich eine Zielstellung (Falle) noch aufs Brett kommt. Der Coach wählt gesunde Züge (Verlust unter 10 Punkten Gewinnaussicht), die dorthin führen, gewichtet nach Häufigkeit.
- Jeder Zug des Spielers mit weniger als 5 Punkten Verlust gilt als gut, 5 bis 10 als ungenau, ab 10 folgt die Widerlegung und ein neuer Versuch.
- Wege, die von selbst selten entstehen, beginnen an oder kurz vor der kritischen Stelle (`einstieg()`).
- Stufe 1 kündigt eine Falle an, Stufe 2 mischt ohne Ankündigung, Stufe 3 zeigt an der kritischen Stelle eine Uhr, und der Coach tappt nur in vier von fünf Fällen hinein.
- Jede Falle hat zwei Fähigkeiten: meiden (`m`) und stellen (`s`). Sie sitzt nach drei Erfolgen über zwei Wege, davon einer in höchstens zehn Sekunden. Abstände der Wiederholung: `PAUSEN`.
- Stand: `LZ.kap[<id>]` = `{f:{falle:{m,s}}, s:{schritt:[Anzahl, Tag]}}`.

## Neues Kapitel

1. `kapitel/<id>.js` nach dem Muster von `vorstoss.js` schreiben. `orte` sind Köderzüge, `frei` ähnliche Stellungen, in denen derselbe Zug gut ist. Texte neutral („Weiß“, „Schwarz“), denn jede Falle wird von beiden Seiten gespielt.
2. `.cache/kap-gm.json` (Zählung von Meisterpartien) für die neue Startstellung erzeugen.
3. In WSL2: `node tools/kapitel-baum.mjs <id> 3400 600`, dann `node tools/kapitel-folgen.mjs <id>`.
4. `KAPN` in `app.js`, die Liste in `tools/stimme.mjs` und `F` in `sw.js` ergänzen, `C` erhöhen.
5. `tests/kapitel.test.mjs` für das neue Kapitel erweitern. Der Test verlangt: Köder kosten mindestens 9,5 Punkte, Zwillinge unter 5, Hauptwege verlieren nie viel, und die Steuerung bringt jede Falle mit beiden Farben aufs Brett.
6. Nachvertonen (AGENTS.md, Abschnitt Stimme).
