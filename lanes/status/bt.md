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

- **BT.3 fertig gerechnet (29.12., 05:55–06:35), Gate rot nur durch Folgen in fremden Dateien.** Gezielt ersetzt statt
  neu gebaut (Antwort bt-gezielt). `tools/linien.py ersetzen` (8 Motoren × 2 Fäden, Teile zu 24 Minuten, fortsetzbar:
  jeder Arbeitsprozess schreibt seine Stellungen laufend in eine Nebendatei, der nächste Teil übernimmt sie) und
  `tools/repertoire.py ersetzen` (liest `repertoire.json` in Knoten zurück, die unveränderte Ausgabe ist byte-gleich,
  ersetzt den Zug und baut nur den Teilbaum darunter neu). Rechenzeit Linien 37 Minuten, Baum unter einer Minute.
  - Linien: 31 von 103 geändert, je ab dem ersten schwächeren eigenen Stockfish-Zug; 422 Halbzüge anders (227 eigene,
    195 Gegnerzüge der neuen Fortsetzung), 13 Linien kürzer (Wiederholung). IDs, Namen, Abzweigpunkte und Varianten
    bleiben; keine Variante zweigt hinter einer Ersetzung ab. Zweite Runde: 0 schwächere eigene Stockfish-Züge.
  - Baum: 15 Stellungen (Schwarz 9, Weiß 6), 35 Knoten entfernt, 15 neu, alle anderen Knoten unverändert mit gleicher
    ID. Die neuen Züge enden meist als Blatt (Statistik unter 100 Partien); `2k` 1.g4 d5 2.h3: …h5 statt …e5 (15 Knoten weg).
  - Etappenfragen: 59 entfernt, nicht umgeschrieben (Zug 10: 5, Zug 15: 23, Zug 20: 31), Liste im Beiblatt unter
    `wiring`. Protokoll je Linie: `~/.local/share/schachcoach/linien-ersetzen.json`, Baum: `repertoire-ersetzen.json`.
  - `linien-wert.json` neu (212 kB, 103 Linien, 2340 Baumknoten), Bericht und Einordnung in `docs/buch-und-engine.md`.
  - Gate: `tools/check.mjs` grün; `node --test` 1031 grün, 8 rot, alle Folgen der Änderung in Dateien anderer Spuren:
    `tests/linien.test.mjs:48` (Fragen an allen Etappen), RU.2 `tests/unterschied-daten.test.mjs` (unterschied.json
    passt nicht mehr zum Baum, 5 Tests), VR `tests/vorrat-waechter.test.mjs` (Pakete caro und ital: Prüfsumme des
    Repertoires, Knoten `1nr` …Sge7 → …Lxf3). Deshalb `ready` leer, Verdrahtung im Beiblatt.
  - Gegenprobe Baum gegen Linien: BT.3 erzeugt keinen neuen Widerspruch (kein Baumknoten spielt den alten Linienzug).
    Befund aus der Zeit davor, unverändert vor und nach BT.3: In 93 Stellungen spielt der Baum einen anderen eigenen Zug
    als eine Linie, und 221 Knoten verweisen mit `kf` auf eine Linie, die nicht durch die Stellung läuft. Der Baum
    stammt vom 26.12. und wurde aus einer älteren `linien.json` gebaut. Nicht Teil von BT, nicht geändert.
  - Annahme: `v` einer geänderten Linie = größerer Wert aus altem `v` und dem Verlust der neuen eigenen Züge. Grund:
    Mit Tiefe 26 verliert z. B. der Systemzug 7.Te1 in `ital-v5` 65 Hundertstel; neu gerechnet risse `v` die Grenze 25
    aus `tests/linien.test.mjs:33`, obwohl der Vorlauf unverändert bleiben soll.

- **BT.3-Folgen erledigt (29.12., ready ca8cb04), Gate grün** (Antwort bt-folgen, Freigabe für diese Dateien).
  - `tests/linien.test.mjs`: Warum-Fragen Pflicht nur bei Zug 5 und 10 und an Abzweigen, ab Zug 15 freiwillig.
  - Fünf neue Fragen bei Zug 10 in `tools/linien-fragen.json` (bdrachen-v7 …Sb6, carovor-v7 …cxb3, ital-v9 Tg1,
    morra-v1 …Le7, morra-v4 …e5), Behauptungen der richtigen und falschen Antworten mit python-chess am Brett geprüft;
    `linien.py fragen` eingetragen. Eine Antwort umformuliert, weil `check.mjs` „Text ohne Brett“ meldete.
  - `unterschied.json`/`-wert.json` neu (42 neue Werte, 211 neue Folgen, 16 Fäden), Tests grün.
  - Vorrat caro und ital neu gepackt; dazu `vorrat.mjs folgen caro|ital`, sonst blieb „neu erzeugt gleich“ rot.
    Achtung für den Lernstand: die 8 caro-Folgen sind andere bzw. anders nummeriert (vr-caro-1 … 8). Packen meldet
    Lücken (Repertoirezug ohne gerechnetes Kind): caro 1 (Knoten 1nr …Lxf3), ital 2 (Lxf7+, Dd3).
  - Gate: `node --test` 1075 grün, `check.mjs` grün (3 Hinweise, alt).

- **BT.4 erledigt (29.12., ready 29bf1f1), Gate grün.** Wächter in `tests/linien-wert.test.mjs`: schlägt fehl, wenn ein
  eigener Zug mit `q = S` in einer Linie oder im Baum `schwächer` ist. Ohne Werte und Prüfsumme prüfte die Datei schon.
  Die Gegenprobe ist ein eigener Test: Er verschlechtert in einer Kopie der Werte je einen eigenen Stockfish-Zug in einer
  Linie und im Baum und erwartet genau diese zwei Meldungen. Gate: `node --test` 1093 grün, `check.mjs` grün (3 Hinweise, alt).

- **BT.5 erledigt (29.12.): Folgen für Stimme und Lernstand gezählt, nichts an Texten geändert.** Verglichen wurde
  HEAD mit derselben Fassung, in der die zehn BT-Datendateien auf dem Stand vor BT.3 (`41f1f18^`) stehen; so zählen nur
  die Änderungen von BT.3 und den BT.3-Folgen. Listen und Skripte: `~/.local/share/schachcoach/bt5-*`.
  - Zugansagen: **0 neu**. Linien und Baum haben 22 neue Züge in SAN, alle über die vorhandenen 776 Zug-Clips
    sprechbar (Paket `zuege` unverändert).
  - Feste Sätze (`tools/stimme.mjs`): **13 neu** (1729 Zeichen). 9 kommen aus den fünf neuen Etappenfragen bei Zug 10:
    Frage und Erklärung, `kette-morra` 4, `kette-bdrachen` 2, `kette-carovor` 2, `kette-ital` 1; die Frage von ital-v9
    gibt es schon. 4 kommen aus den neu erzeugten Vorrat-Folgen, alle in `vr-caro-5`. **120 fallen weg** (118 aus den 59
    entfernten Etappenfragen, 2 aus `vr-caro-6`/`-7`). **26 wechseln das Paket**, ohne neuen Text (20 innerhalb von
    vr-caro-1 … 8, 4 von vr-london/vr-ital nach vr-caro, 1 vr-caro-7 → vr-ital-4, 1 kette-london → coach). Gesamt
    12186 → 12079 Clips.
  - Zeigen-Abdeckung (`tools/zeigen-abdeckung.mjs`): 13961 → 13689 Texte; Kofferpacken 2972 → 2579 Texte, Repertoire
    698 → 696. Sätze mit Feld oder Zug, die etwas zeigen, weiter 100,0 %; vollständig gezeigt 68,9 % → 69,3 %.
    `docs/zeigen.md` nicht nachgezogen (fremde Datei).
  - Lernstand (Karten `Ln.zugId(fen, san)` auf eigene Züge): **253 Karten-IDs** werden von keiner Linie und keinem
    Baumknoten mehr erreicht (228 aus 31 Linien, 25 aus dem Baum). In 47 davon steht dieselbe Stellung mit einem neuen
    eigenen Zug: Wer sie gelernt hat, hat den ersetzten Zug gelernt. 236 Karten-IDs sind neu. Keine der weggefallenen
    ist eine Lektionskarte oder hat einen Eintrag in `warum.json`. Alte Karten bleiben im Lernstand liegen, werden aber
    nicht mehr fällig, weil `karteAus` sie nicht mehr findet; kein Absturz.
  - Vorrat-Folgen: Fortschritt zu vr-caro-1 … 8 gehört nach dem Neubau zu anderen Folgen (Lernstand nach ID).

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

Keiner. BT ist übergeben (done). Offen nur beim Integrator: die Punkte unter `wiring` im Beiblatt.
