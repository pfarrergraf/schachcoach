# Spur BT – Buch und Engine: Tiefe und Gewissheit der Linien

## Stand

- **BT.1 in Arbeit.** `tools/linien-pruef.py` (0b9a783) prüft jeden Halbzug jeder Linie in `linien.json` und jeden
  eigenen Zug im Baum `repertoire.json`: Stockfish MultiPV 3, Tiefe 26, bei Abstand unter 15 Hundertsteln zusätzlich
  Tiefe 30. Mitgeschrieben wird der beste Zug jeder Iterationstiefe ab 22. `bester` heißt deshalb: vorn in jeder Tiefe
  ab 22 in allen gerechneten Suchen. Steht der Zug der Linie nicht unter den drei besten, bekommt er eine eigene Suche
  (searchmoves). Test `tests/linien-wert.test.mjs` und Doku `docs/buch-und-engine.md` sind committet. Der Test ist rot,
  bis `linien-wert.json` da ist. Mit künstlichen Daten geprüft: grün, Gegenprobe rot, Größe 218 kB (Ziel unter 300 kB).
- **Lauf gestartet** 29.12.2026, 00:12, 6 Motoren × 2 Fäden, 5539 Stellungen (davon 3438 aus den Linien),
  gut drei Sekunden je Stellung, Ende gegen 05:30 erwartet. Der Zwischenstand liegt außerhalb des Repos, weil der
  Zwischenspeicher-Ordner des Repos für die Spur tabu ist: `~/.local/share/schachcoach/linien-pruef.json`, Protokoll
  `~/.local/share/schachcoach/linien-pruef.log`, Sperrdatei `~/.local/share/schachcoach/linien-pruef.json.lock` mit der
  Prozessnummer.
- Erster Befund: In der Eröffnung liegen die besten Züge oft nur 0 bis 5 Hundertstel auseinander und wechseln zwischen
  den Tiefen. Dort steht fast immer `gleichwertig`, kaum `bester`. Das ist gewollt: „bester Zug“ nur, wenn es stimmt.
- **BT.3 vorbereitet** (nur Code, nichts gerechnet). Die Engine-Klasse in `tools/linien.py` liest jetzt den
  Zwischenstand von `linien-pruef.py`. Das Prüfwerkzeug ist als Modul eingebunden: Motor, Einstufung, Sperre und Speichern
  kommen aus einem Code. Bewertet wird nur nach der Liste der Endtiefe (26, knapp 30). Als Maßstab für den Verlust gilt
  der beste Zug dieser Liste, wie in `linien-wert.json`. Alle Stockfish-Wahlen laufen über `SF.wahl`: der eigene
  Zug, der Gegnerzug ohne Statistik und der Ersatz bei schlechtem Linienende. Die Wahl nimmt den stabil besten Zug.
  Sonst nimmt sie unter den Zügen höchstens 10 Hundertstel dahinter den Systemzug, sonst den besten. Den Motor startet
  sie erst bei einer fehlenden Stellung, nach der Sperre. Ohne Engine an 397 schon gerechneten Stellungen geprüft: Die
  Wahl ist immer `bester` oder `gleichwertig`, der Verlust ist derselbe wie in der Prüfung. `--tiefe` entfällt;
  `sf.tiefe` in `linien.json` wird 26.

## Annahmen (ohne Rückfrage getroffen)

- Werte stehen je Linie vollständig (auch der gemeinsame Vorlauf der Varianten), damit jede Linie für sich lesbar ist.
  Die Größe reicht dafür.
- Bewertungen in Weiß-Sicht wie `e` in `linien.json`, Verlust und Abstand aus Sicht des Ziehenden.
- Die Werte des Baums stehen mit in `linien-wert.json` (`baum.<farbe>.<Knoten-ID>`), weil die Grenzen keine weitere
  Datendatei vorsehen.
- BT.3: `tools/linien.py` legt seinen Engine-Speicher bisher im tabu gestellten Zwischenspeicher-Ordner ab. Plan: Die
  Engine-Klasse in `linien.py` liest und füllt stattdessen denselben Zwischenstand wie `linien-pruef.py` (Tiefe 26/30,
  Pfad per `LINIEN_PRUEF`). Dann sind die Stockfish-Züge der neuen Linien genau die besten der Prüfung, und ein zweiter
  Prüflauf rechnet nur neue Stellungen. Auswahl bei Gleichstand (nicht stabil, innerhalb von 10 Hundertsteln): der
  Systemzug, sonst der erste.

## Nächster Schritt

Lauf prüfen: `uv run --no-project --with chess python tools/linien-pruef.py stand` und
`tail ~/.local/share/schachcoach/linien-pruef.log`. Keinen zweiten Lauf starten, solange die Sperrdatei einen lebenden
Prozess nennt (`kill -0 <pid>`). Ist der Prozess tot und der Lauf nicht fertig, mit demselben Befehl neu starten (setzt
fort): `setsid nohup env STOCKFISH=$HOME/.local/bin/stockfish uv run --no-project --with chess python tools/linien-pruef.py rechnen --motoren 14 --faeden 2 >> ~/.local/share/schachcoach/linien-pruef.log 2>&1 < /dev/null &`.
Ist der Lauf fertig: `linien-pruef.py schreiben`, `node --test tests/linien-wert.test.mjs`, `linien-wert.json` in die
Dateiliste von `sw.js`, `linien-pruef.py bericht` (BT.2), Spur-Gate, BT.1 und BT.2 abhaken, committen, `ready` setzen.
BT.3 ist im Code vorbereitet (linien.py 6b3b267/76dccd5, repertoire.py 7580270): beide wählen Stockfish-Züge über
`SF.wahl` aus dem Zwischenstand. Reihenfolge in BT.3: `linien.py bauen`, dann `repertoire.py bauen`, dann `rechnen`, `schreiben`.
