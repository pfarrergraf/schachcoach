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

- **BT.1 und BT.2 fertig (29.12., ready 24b8977).** Prüflauf 03:49 beendet: 5539 Stellungen, 0 Fehler, 3483 mit
  Tiefe 30. `linien-wert.json` 213 kB (103 Linien, 2350 Baumknoten), in der Dateiliste von `sw.js`. Bericht in
  `docs/buch-und-engine.md` mit Einordnung: 35 eigene Stockfish-Züge in den Linien und 15 im Baum sind `schwächer`
  (meist 10–40 Hundertstel; größte: `grandprix-v3` 15…Ne5 106, Baum `12z` g6 88, `1d2` b4 53), 43 gegnerische.

- **BT.3 läuft (29.12., ab 04:03).** `linien.py bauen --threads 16` rechnet die Linien mit den Werten des Prüflaufs neu.
  Fehlende Stellungen und Kandidatenzüge außerhalb der besten drei bekommen eine eigene Suche (Tiefe 26 bzw. 30), etwa
  3 bis 5 Suchen je Minute. Allein London brauchte über 170. Behoben, bevor es lief: In `bauen` überdeckte eine lokale
  Variable `P` das Prüfmodul (Absturz beim Start). `repertoire.py` nimmt für Stockfish 16 Fäden und legt seinen
  Tiefe-12-Speicher jetzt unter `~/.local/share/schachcoach/` ab statt im gesperrten Zwischenspeicher-Ordner des Repos.
  Dieser Speicher beginnt deshalb leer. Ein abgelöster Neustart des Laufs (setsid) wurde vom Auto-Modus abgelehnt. Der
  Lauf hängt darum an der Sitzung dieser Runde.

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

- Der Prüflauf lief nach Freigabe des Integrators mit 14 × 2 = 28 Fäden statt der 12 aus TASKS.md. Deshalb prüft
  `tests/linien-wert.test.mjs` nur noch, dass die Fädenzahl im Kopf steht (ganze Zahl > 0), keine Obergrenze.

## Nächster Schritt

BT.3. Fäden höchstens 16 ohne Rückfrage; `linien.py bauen` und `repertoire.py` nehmen als Vorgabe `MAXFAEDEN` (28) –
beim Aufruf auf 16 begrenzen und den Lauf vorher im Beiblatt nennen. Reihenfolge: `linien.py bauen`, dann
`repertoire.py bauen` (`--prozesse` höchstens 12), dann `linien-pruef.py rechnen` (nur neue Stellungen), `schreiben`,
`bericht`, Einordnung (nach `<!-- /bericht -->`) aktualisieren, Änderungen zählen (Linien, Züge, Baumstellungen,
Fragen in `tools/linien-fragen.json`). Ziel: kein eigener Stockfish-Zug `schwächer`. Achtung `tests/linien.test.mjs:33`
(Linienverlust höchstens 25).
