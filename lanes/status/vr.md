# Spur VR – Vorrat: tief vorausgerechneter Baum und fertige Folgen

## Stand

- **VR.1 erledigt**: Format `vorrat/<system>.json` (Kopf von `vorrat.js`, `docs/vorrat.md`), reines Modul `vorrat.js`
  (nur `chess.js`): `lade`, `stellung`, `einordnen` (gibt `null`, wenn der Zug nicht im Vorrat steht; dann rechnet der
  Browser), `ziehe` (Gegnerzug nach Zahl der Partien, Zufall wird übergeben), `bester`, `weiter`, `weg`, `name`.
  Werkzeug `tools/vorrat.mjs schaetzen <system|alle> [--zeit N] [--tief M]` zählt den Baum ohne Engine und misst Zeit.
  Tests: `tests/vorrat.test.mjs` (handgebautes Paket, ohne Engine), `tests/vorrat-werkzeug.test.mjs` (Zählung, ohne Engine).

- **VR.2 in Arbeit** (29.12.): `tools/vorrat.mjs rechnen <system>` (Breitensuche, Engine-Pool 4×4 Fäden, `nice -n 15`,
  Zwischenstand `$HOME/.cache/schachcoach-vorrat/<system>.jsonl` mit rohen Engine-Werten, fortsetzbar, Sperrdatei
  `<system>.lock` mit PID), `packen <system>` (Paket `vorrat/<system>.json` aus dem Zwischenstand, gzip, Abdeckung) und
  `abdeckung()`. Englund-Fallen aus den Lektionen `englund` und `englund-nebenwege` (Hauptlinie, Nebenlinien, falsche
  Züge samt Strafe) laufen als Zwangslinien mit Tiefe 30 und ignorieren die Grenze ±300 bis zu ihrem Ende.
  Tests: `tests/vorrat-rechnen.test.mjs` (Ersatz-Engine, kein Stockfish im Gate).
- **Erster Lauf London** (Tiefe 24/30, Breitensuche) am 29.12. um 01:29 MEZ vom Integrator beendet (zu lang, etwa 30 h);
  seine 105 Stellungen gelten weiter (tiefere Werte werden übernommen).
- **Stufe 1** (TASKS.md VR.2/VR.3 neu, 29.12.): `rechnen <id> --stufe 1 --min P --stunden H --prozesse N --faeden T`.
  Wahrscheinlichste Stellung zuerst (Erreichenswahrscheinlichkeit p, Max-Heap), Fallenlinien zuerst und nie gekürzt,
  Tiefe 20, an Schlüsselstellen 24 (Fallen, Hauptlinie, p ab 1 %), kein Tiefe 30 wegen knappen Abstands; je EPD gilt die
  tiefste gespeicherte Zeile. Messung: 16 Prozesse zu 1 Faden 0,2 s je Stellung gegen 0,53 s bei 4 zu 4 → 16×1.
- **Kette Stufe 1** gestartet 29.12. 01:45 MEZ (`$HOME/.cache/schachcoach-vorrat/stufe1.sh`, Log `stufe1.log`):
  London (`--min 0.00001`, höchstens 3 h), dann Caro-Kann (2 h), Slawisch (1 h), Italienisch (2 h), je 16×1, `nice -n 15`.
  Nach 5 Minuten 511 Stellungen, etwa 130 je Minute; London (≈ 14 700 Stellungen) also gegen 03:45 MEZ, spätestens 04:45.
  Seit 01:56 MEZ wartet `stufe1-rest.sh` auf den London-Prozess (PID 2544418) und rechnet Caro-Kann, Slawisch und
  Italienisch aus dem festen Abzug `$HOME/.cache/schachcoach-vorrat/code-fd2ded8` (Code und Daten von Commit fd2ded8),
  damit Änderungen im Worktree die späteren Starts nicht stören. Seit 02:10 MEZ ersetzt durch `stufe1-rest2.sh`:
  der alte Wächter (`pgrep -f "vorrat.mjs rechnen"` ohne Anker) traf die Shell-Zeile der startenden Sitzung und hätte die
  Kette nach London beendet. Prüfen nur verankert: `pgrep -af '^node tools/vorrat.mjs rechnen'`, `pgrep -af stufe1-rest`.
  Stand 02:13 MEZ: London 6 385 Stellungen nach 28 min (≈ 230 je Minute), fertig also etwa 03:00 MEZ.
- **VR.5 Wächter gebaut** (29.12., Commit e80d60d): `pruefe(P, D)` und `tests/vorrat-waechter.test.mjs` (alle Pakete in
  `vorrat/` plus Ersatzpaket mit Gegenproben je Prüfung), Prüfsumme `rep.pruef` im Paketkopf (nur Repertoirezüge an
  eigenen Stellungen des Pakets), `packen` meldet Repertoirezüge ohne gerechnetes Kind (`rep.offen`), `abweichungen(P)`
  und `node tools/vorrat.mjs pruefen` für die Liste an bt. Abhaken erst, wenn ein echtes Paket geprüft und die Liste
  unter `wiring` steht.
- **`sw.js` erledigt** (29.12., Commit bb96c24): `vorrat/<id>.json` nie in der Vorab-Liste; erster Abruf legt das Paket
  in `sc-vorrat` ab (überlebt Fassungswechsel, `C` unverändert), danach sofort die Kopie und im Hintergrund frisch geholt,
  404 und Netzfehler überschreiben die Kopie nicht. Test `tests/vorrat-sw.test.mjs` (Cache und Netz nachgebaut wie BE.24).
  Stand 02:26 MEZ: London 8 867 Stellungen, offen 125, p bis 1,4e-4; fertig etwa 03:00 MEZ.

- **Caro-Kann gepackt** (29.12. 03:55 MEZ): Stufe 1 in 57 min (16×1), 8 110 Stellungen, ungekürzt 484 kB gzip,
  Abdeckung 76,9 / 75,6 / 75,6 %; 51 Abweichungen für bt (50 spielbar, 1 ungenau ohne Partien), Abschnitt in
  `docs/vorrat-abweichungen.md`; 8 fertige Folgen in `vorrat/caro-folgen.json` (46 Kandidaten, 7 ohne Gewinn, 2 doppelt).
  Slawisch rechnete nur 9 min (1 311 Stellungen, passt zur Schätzung ≈ 1 360), Italienisch läuft seit 03:44 MEZ (≤ 2 h).
- **Slawisch gepackt** (29.12. 04:05 MEZ): Stufe 1 in 9 min (16×1), 1 311 Stellungen, 72 kB gzip, nicht gekürzt,
  Abdeckung 86,2 / 86,2 / 86,2 %, 0 Befunde, 0 Lücken; 20 Abweichungen für bt, alle spielbar (Abschnitt in
  `docs/vorrat-abweichungen.md`); 1 fertige Folge in `vorrat/slaw-folgen.json` (5 Kandidaten, 1 ohne Gewinn, 0 doppelt;
  die übrigen vier Fehler stehen in derselben Stellung nach 4. … dxc4 5. e4, die Folge zeigt drei davon).

- **London Stufe 2 und fremde Tests** (29.12., Freigabe vr-tests): Fünf Tests in co/vt erwarteten feste Werte des
  Stufe-1-Pakets; umgeschrieben auf Eigenschaften, grün mit altem und neuem Paket. `coachpartie-co5`: „Warum?“-Folge =
  Zeile des Pakets für den Zug (legal, `FOLGE_HALB` Halbzüge), kein fester Zugtext. `vertiefung` VT.8 c und
  `vertiefung-lauf` VT.8 c: Es gibt einen Weg bis Zug 10 mit Schluss, statt immer den ersten Zweig zu nehmen (der endet
  im neuen Paket an Zug 8, weil die Stellung nach 8…Lxd2+ beim Kürzen fiel; der Ablauf bietet dort nur „Weiter“, ohne
  Satz). VT.8 d: Zahl der Fehler je Eintrag ≥ 1 statt fester Zahl, London 2…c5 Db6: ein Bauer mehr, Folge ≥ 9 Halbzüge.
  Inhaltlich geändert durch Stufe 2: Englund 2…f6 3.Sf3 fxe5 4.Sxe5 Df6 bleibt „ungenau“ (86 statt 101 cp), aber die
  tiefere Folge gewinnt kein Material mehr, also kein „häufiger Fehler“ mehr (Englund 2 statt 3); neu in der
  London-Hauptlinie 7…Ld6 8.Lg3 Lxg3 9.hxg3 Se4 (ungenau, 8,8 %) als Fehler mit Bauerngewinn (2 statt 1); die Folge nach
  Db6 und die „Warum?“-Zeilen nach 2.dxe5 (…f6 Sc3 statt …Sge7 e3) und nach 1.d4 (…c5 statt …d5) sind andere.

- **VR.3 Rest vorbereitet** (29.12., ohne Rechnung): System `ander` (Schwarz gegen Nebenzüge, `teil: 'ander'`, ohne
  feste Startzüge) in `SYSTEME`. An der Grundstellung nur die Züge, deren Knoten in `repertoire.json` zum System
  gehören; Anteile aus `human.json` (Partien nach dem Zug), bezogen auf alle Partien des Systems (`hVon`). Annahme:
  „Gegnerzüge ab 2 %“ gilt dort relativ zum System (Sf3, c4, e3, g3, b3, f4, d3, b4, Sc3, g4; h3 und a3 entfallen).
  Keine Fallen aus anderen Systemen (erster Zug muss zum System gehören). Die vier gerechneten Systeme zählen
  unverändert (Vergleich gegen HEAD: gleiche Stellungen, gleiche Fallen). Umfang: bis Halbzug 14 3 800 Stellungen
  (Stufe 1 etwa 7–25 min, Stufe 2 19–36 min, 165 kB gzip), bis 28 10 520 (19–68 min, 53–100 min, 416 kB); rund 370
  bekannte Stellungen liegen per Zugumstellung schon in `slaw.jsonl`/`caro.jsonl`. Tests `tests/vorrat-ander.test.mjs`.
  `bdrachen` erst, wenn sein Repertoire steht. Rechnen erst nach Antwort `vr-rest`.

## Umfang vor dem Rechnen (gemessen 29.12.2026)

| System | Stellungen mit Statistik | bis Zug 14 | gzip (Ersatzpaket) |
|---|---|---|---|
| Londoner System samt Englund-Gambit | 1 546 (997 eigene, 549 Gegner) | ≈ 14 600 | ≈ 580 kB |
| Caro-Kann | 987 | ≈ 8 550 | ≈ 340 kB |
| Slawisch | 214 | ≈ 1 360 | ≈ 60 kB |
| Italienisch | 772 | ≈ 6 530 | ≈ 260 kB |

- Rechenzeit aus `node tools/vorrat.mjs schaetzen alle --zeit 24 --tief 6` (Ergebnis auch in
  `$HOME/.cache/schachcoach-vorrat/schaetzung.json`), 4 Prozesse zu 4 Fäden, `nice -n 15`, andere Spuren rechneten mit:
  London 37 h (Tiefe 24: 20 s, Tiefe 30: 59 s je Stellung, 77 % knappe eigene Stellungen), Caro-Kann 24 h, Slawisch
  3,5 h, Italienisch 20,5 h; zusammen etwa 85 h bei 16 Fäden.
- Tiefe 30 an knappen eigenen Stellungen (Abstand der zwei besten unter 15, Vorgabe VR.2) treibt die Zeit; der Anteil
  stammt aus je etwa 13 bis 19 eigenen Stichproben und gilt auch für die Linien ohne Statistik. Grob.
- Größe: London liegt im Ersatzpaket knapp unter 600 kB. Das gilt erst als eingehalten, wenn das echte Paket gemessen
  ist; wird es größer, kürze ich zuerst seltene Gegnerzüge (VR.3).
- Die beiden London-Fallen aus `traps.json` gehen über 3.Sc3 (Jobava), nicht über den Repertoirezug. Annahme: Fallenlinien
  dürfen vom Repertoire abweichen, wenn die ersten zwei eigenen Züge (1.d4, 2.Lf4) stimmen.

## Annahmen (statt Rückfragen)

1. Bewertung aus Sicht der eigenen Seite wie `repertoire.json`; Abstand aus Sicht des Ziehenden.
2. Schwellen aus vorhandenen Modulen: gleich gut unter 15 (Vorgabe VR.2), spielbar unter 50 (`warum.js`),
   Fehler ab 150 (`repertoire.json`), dazwischen „ungenau“.
3. `human.json` reicht bis Halbzug 16 (Stellungen ab 100 Partien). Danach keine Anteile: nur beste Verteidigung und
   Fallenzüge, eigene Seite bester Zug. Anteile stehen nie ohne Beleg.
4. „Entschieden“ heißt ab ±300 Hundertstel; dort endet die Linie.
5. Eine Falle aus `traps.json` gehört zum System, wenn ihre ersten eigenen Züge dem Repertoire folgen (London: 1.d4 und
   2.Lf4). London hat damit zwei Fallen aus `traps.json`; die Englund-Fallen stehen in `lessons/basis.js` und
   `lessons/ergaenzung.js` und kommen mit VR.2 dazu.
6. `f` (Folge) fehlt bei Zügen, nach denen der Baum weitergeht; `weg()` liest sie aus dem Baum. Das spart Platz.
7. `sw.js`: Pakete in einem eigenen Zwischenspeicher `sc-vorrat` beim ersten Abruf, ohne `C` zu ändern, weil `FASSUNG`
   in `app.js` sonst mitziehen müsste. Erst die Kopie, dann im Hintergrund neu: ein neu gepacktes Paket wirkt ab der
   nächsten Sitzung (die Wächter-Prüfsumme hält die Pakete ohnehin beim Repertoire).
8. Tiefe 30 nur an knappen **eigenen** Stellungen und an Fallen (wie in der Zeitschätzung); an Gegnerstellungen genügt
   Tiefe 24, weil dort die Anteile aus `human.json` den Baum bestimmen.
9. Abdeckung: eigene Züge tragen alles weiter (Repertoire), Gegnerzüge ihren Anteil; Zug N = Halbzug 2N. Jenseits von
   Halbzug 16 fehlen Anteile, dort trägt der Zug des Baums alles weiter: Zug 10 ist eine obere Schranke. Linien, die
   vorher ab ±300 enden, stehen getrennt unter `entschieden`.
10. Fallenlinien laufen auch nach eigenen Fehlern weiter (wie `traps.json` mit `bad` und `punish`); `fa` steht nur am
   Fallenzug und danach, nicht am gemeinsamen Anfang.

- **London Stufe 1 fertig und gepackt** (29.12. 02:38 MEZ, 52 min, 11 174 Stellungen; Commits a5d29cb, 2cf8400): ungekürzt 691 kB
  gzip (Standardstufe 6, wie ausgeliefert), also kürzt `packen` jetzt selbst seltene Gegnerzüge (VR.3): Erreichenswahrscheinlichkeit wie beim Rechnen,
  Gegnerzug unter der Schwelle verliert den Teilbaum, bleibt aber mit Wert und Folge in `z`; nie Fallen-, Lektionslinien
  oder eigene Züge. `kuerze()` sucht die kleinste Schwelle bis 590 kB (gzip Stufe 6), Kopf `kurz:{p, zuege}`. chess.js-Hilfen gemerkt
  (ein Packlauf 2 s statt 90 s nach dem ersten). **`vorrat/london.json`: 9 291 Stellungen, 578 kB gzip, 108 Gegnerzüge
  unter p = 1,5 · 10⁻⁴ gekürzt; Abdeckung Zug 6 / 8 / 10: 73,7 / 72,4 / 72,2 %** (ungekürzt 74,5 / 73,3 / 73,1 %; obere
  Schranken), 0 Befunde, 0 Lücken. **99 Abweichungen für bt, alle spielbar** (15–49 cp, keine ungenau, kein Fehler):
  `docs/vorrat-abweichungen.md`. VR.5 abgehakt. Wächtertest mit echtem Paket 33 s.
- **Caro-Kann Stufe 1** läuft seit 02:38 MEZ (Grenze 2 h, also bis spätestens 04:38), dann Slawisch (1 h, bis ≈ 05:40),
  Italienisch (2 h, bis ≈ 07:40). Stand 03:07: 2 886 Stellungen nach 28 min, p bis 5,2e-4 (langsamer als London).
- **Caro-Kann Stufe 1 fertig** (29.12. 03:35 MEZ, 8 110 Stellungen, 13 ausgelassen, offen 0); Slawisch rechnet seit 03:35 (≤ 1 h).
  Packen von Caro-Kann ist die nächste Scheibe.
- **VR.4 London fertig** (29.12. 03:50 MEZ, Commits bbaa340, cdc9405): `node tools/vorrat.mjs folgen <system|alle>` schreibt
  `vorrat/<system>-folgen.json` nur aus dem Paket, ohne Engine (Format wie `folgen.js`, Beschreibung `docs/vorrat.md`,
  Abschnitt „Fertige Folgen“). London: 68 Kandidaten (Art `f`, ab 2 % oder Falle), 2 doppelt zu `folgen.js`, 16 ohne
  Materialgewinn oder Matt (entfallen: Satz wäre stärker als die Rechnung), 8 Folgen (je Stellung eine, bis zu drei
  Fehler): fünf eigene Fehler (Englund dreimal, Mittelgambit, Moderne), drei Fehler des Gegners. 26 verschiedene feste
  Sätze. `tests/vorrat-folgen.test.mjs` erzeugt die Datei zur Probe neu und prüft Quelle, Zeichen, Strafe, Sätze, Doppelte.
  Annahmen: (a) eigene Datei statt Feld im Paket (London 578 von 600 kB; „Zeig mir“ braucht den Baum nicht); (b) Strafe
  gezählt ab der Stellung nach dem Fehler wie `widerlegung.js`; (c) Fehlerzeichen erst ab `?` (10 Prozentpunkte), sonst
  entfällt der Kandidat; „So geht es richtig“ nur mit bestem oder gleich gutem Zug (nicht mit einem spielbaren Repertoirezug); (d) Folgen des Gegners haben nur dann „Hier darfst du nicht hineintappen“, wenn ein eigener
  Fehler danach mindestens 2 % hat (folgen.test.mjs verlangt den Teil für `FOLGEN`; die Vorrat-Folgen sind eine eigene Liste).
  VR.4 bleibt offen, bis Caro-Kann, Slawisch und Italienisch ihre Folgen haben.

- **Italienisch gepackt** (29.12. 04:10 MEZ): Stufe 1 in 15 min (16×1), 2 696 Stellungen, 177 kB gzip, nicht gekürzt,
  Abdeckung 76,4 / 72,1 / 71,6 % (entschieden 4,7 / 8,6 / 9,1 %), 0 Befunde, 0 Lücken; 19 Abweichungen für bt (15 spielbar,
  4 ungenau: zweimal 4. c3 d6 mit d3 statt Db3 bzw. Sg5, beide mit über 300 Partien; zwei ohne Partien). 8 fertige Folgen in
  `vorrat/ital-folgen.json` (106 Kandidaten, 38 ohne Gewinn, 0 doppelt, 27 verschiedene Schritttexte). **Stufe 1 ist damit
  für alle vier Systeme fertig** (zusammen 2 h 14 min statt der erlaubten 8 h); VR.4 abgehakt.
- **Stufe 2 gestartet** (29.12. 04:10 MEZ): Kette `$HOME/.cache/schachcoach-vorrat/stufe2.sh` aus dem festen Abzug
  `code-1405bdc` (Code und Daten von 1405bdc), Log `stufe2.log`; London ≤ 4 h, Caro-Kann ≤ 3 h, Slawisch ≤ 1 h,
  Italienisch ≤ 1,5 h, je 16×1 Faden mit `nice -n 15` (bt rechnet BT.3, daher nicht 36). Schätzung etwa 6 h
  (0,7 s je Stellung bei Tiefe 24, dazu Tiefe 30 an Schlüsselstellen und Last um 65).
- **London Stufe 2 fertig und gepackt** (29.12., Lauf 04:10–06:32 MEZ, 141 min, 16×1): 11 015 Stellungen, davon 10 861 neu
  auf Tiefe 24/30 gerechnet, 31 ausgelassen, offen 0. `vorrat/london.json`: 9 415 Stellungen, 585 kB gzip, 92 Gegnerzüge
  unter p = 1,4 · 10⁻⁴ gekürzt, 0 Befunde, 0 Lücken. Abdeckung (Anteil der Partien aus `human.json`) bis Zug 6 / 8 / 10:
  73,8 / 71,6 / 71,6 % (entschieden 0,4 / 2,4 / 2,4 %); ungekürzt 74,4 / 72,3 / 72,2 %. 95 Abweichungen für bt, alle spielbar
  (Tiefe 82 × 24, 13 × 30). Folgen neu (`vorrat/london-folgen.json`, 8 Folgen, 0 Befunde). VR.2 abgehakt.
  **Gate rot nur durch 5 fremde Tests**, die Werte des Stufe-1-Pakets fest erwarten (mit dem alten Paket 59/59 grün):
  co: `coachpartie-co5.test.mjs` „1.d4 e5 dxe5“ und „Fallen-Runde Englund“ (Folgezeilen); vt: `vertiefung.test.mjs`
  „VT.8 c tiefer bis Zug 10“ und „VT.8 d“ (Zahl der Fehler je Fall), `vertiefung-lauf.test.mjs` „VT.8 c im Ablauf“.
  Darum noch kein `ready`; Einzelheiten im Beiblatt unter `wiring`.

- **Caro-Kann Stufe 2 gepackt** (29.12., Lauf 06:32–07:55 MEZ, 83 min, 16×1; Commit 6be87aa, Gate grün 1113/1113):
  `vorrat/caro.json` 8 136 Stellungen, 484 kB gzip, nicht gekürzt, 0 Befunde, 1 Lücke (Repertoirezug Lxf3 ohne gerechnetes
  Kind). Abdeckung bis Zug 6 / 8 / 10: 76,9 / 74,7 / 74,4 % (entschieden 0,2 / 0,6 / 0,9 %). 48 Abweichungen für bt (47
  spielbar, 1 ungenau: weiterhin c5 statt Le7 bei Springer g5, jetzt 53 cp); gegenüber Stufe 1: 34 in beiden, 17 entfallen,
  14 neu. Geändertes Urteil in den Folgen: „Mit Schach auf a5 einen Läufer gewinnen“ wird zu „… einen Springer gewinnen“
  (andere Fortsetzung nach dxc3), in einer zweiten Folge schlägt der Springer statt der Dame auf g4. **Kein `ready`**:
  `vorrat/caro-folgen.json` ändert 4 gesprochene Sätze und einen Titel, Textschluss seit 07:45 (vr-schluss); Frage
  `vr-caro-text` im Beiblatt.

- **Slawisch Stufe 2 gepackt** (29.12., Lauf 07:55–08:15 MEZ, 20 min, 16×1; Commit 741dea8, Gate grün 1113/1113):
  `vorrat/slaw.json` 1 207 Stellungen (Stufe 1: 1 311), 65 kB gzip, nicht gekürzt, 0 Befunde, 0 Lücken. Abdeckung
  unverändert 86,2 % bis Zug 10. Nur 381 Stellungen in beiden Paketen: in 105 davon ist bei Tiefe 24/30 ein anderer Zug
  der beste, der Baum geht dort anders weiter; Repertoirezüge unverändert. 20 Abweichungen für bt, alle spielbar (15–32 cp;
  14 in beiden Stufen, 6 entfallen, 6 neu). Geändertes Urteil in der Folge „Der Schlag auf c4 kostet einen Bauern“: als
  zweiter Fehler steht jetzt Sbd7 (`?`, etwa jeder dreißigste) statt Le6 (`??`) mit langer Zugfolge. **Kein `ready`**:
  1 neuer gesprochener Satz, 5 entfallen (Textschluss); Frage `vr-slaw-text` im Beiblatt.

- **Italienisch Stufe 2 gepackt** (29.12., Lauf 08:15–08:56 MEZ, 41 min, 16×1): `vorrat/ital.json` 2 647 Stellungen
  (Stufe 1: 2 696), 175 kB gzip, nicht gekürzt, 0 Befunde, 1 Lücke (Repertoirezug Lxf7+ ohne gerechnetes Kind). Abdeckung
  bis Zug 6 / 8 / 10: 76,4 / 71,5 / 70,5 % (entschieden 4,7 / 9,0 / 10,1 %). 19 Abweichungen für bt (16 spielbar,
  3 ungenau): weiter d3 statt Db3 gegen 4…Lg4 (jetzt 71 cp, Tiefe 30) und d3 statt Sg5 gegen 4…Sf6 (57 cp, Tiefe 30); neu
  ungenau dxe5 statt Sxe5 nach 3…f5 4.d4 f4 (57 cp, ohne Partien); die zwei Stellungen mit Dame auf d4 entfallen; 13 in
  beiden Stufen, 6 entfallen, 6 neu. Folgen neu (8, 0 Befunde): vr-ital-4/5/6 meinen jetzt andere Folgen (Reihenfolge),
  „Mit dem Schlag auf c5 einen Bauern gewinnen“ entfällt, neu „Mit dem Schlag auf d5 einen Bauern gewinnen“; in
  „Der Schlag auf c6 kostet einen Springer“ ein weiterer eigener Fehler (c3). Dabei fanden sich zwei Fehler im Werkzeug (beide behoben, Tests dazu):
  (1) der Folgen-Wächter suchte den Fehlerzug über die Zugschrift quer über alle Teile (c3 stand vorher in einer Strafe;
  45f03b2); (2) `schnitt` brach nach sieben Halbzügen mitten im Abtausch ab, das Material am Rand zählte dann als Gewinn,
  obwohl der nächste Zug zurückschlägt (Le3-Teil: „Lxe3 … Dein Gegner gewinnt einen Läufer. Danach ist die Stellung
  ausgeglichen.“, fxe3 fehlte). Jetzt wird ein am Rand angefangener Abtausch zu Ende gespielt (bis vier Halbzüge mehr).
  Wirkung: London und Slawisch unverändert; Italienisch verliert den Le3-Teil; Caro-Kann verliert vier Scheingewinne
  (Lb5+ … dxe6, Lb4 … Sgxf7, Sxf7 … Sxg4, f6 … gxf5 – jeweils schlägt der nächste Zug zurück), die h4-Folge zeigt jetzt
  den ganzen Abtausch Dxf3 Dxf3 Lxf3, neu „Mit dem Schlag auf f7 einen Springer gewinnen“ und eine Folge mit cxd4.
  Gegen main (heute gesprochen): Caro-Kann 9 Sätze neu, 29 entfallen, Titel „Mit Schach auf a5 einen Läufer gewinnen“ →
  „… einen Springer gewinnen“, „Der Schlag auf f7 kostet einen Bauern“ → „Mit dem Schlag auf f7 einen Springer gewinnen“;
  Italienisch 20 neu, 9 entfallen, Titel „Mit dem Schlag auf c5 einen Bauern gewinnen“ → „… auf d5 …“.
  **Kein `ready`** (Textschluss);
  Frage `vr-texte-alle` im Beiblatt.
  Caro-Kann gegen main, entfallen:
  - Dein Gegner: Lxc6+ gibt Schach und schlägt den Springer auf c6.
  - Dein Zug: bxc6 schlägt den Läufer auf c6.
  - Dein Zug: dxc3 schlägt den Springer auf c3. Du gewinnst einen Läufer. Danach stehst du deutlich besser.
  - Dein Zug: Dxf3 schlägt den Springer auf f3 und greift den Turm auf h1 an. Du gewinnst einen Springer. Danach stehst du deutlich besser.
  - Auch dieser Zug ist ein grober Fehler. Der Zug übersieht Lb5+. Etwa jeder fünfundzwanzigste Spieler auf deiner Stufe zieht hier so.
  - Dein Gegner: Lb5+ gibt Schach.
  - Dein Zug: Ld7 greift den Läufer auf b5 an.
  - Dein Gegner: Lc4 droht Matt mit Lxf7#.
  - Dein Zug: e6 bereitet Df6 vor.
  - Dein Gegner: d5 bereitet dxe6 vor.
  - Dein Zug: Df6 greift den Springer auf e5 an.
  - Dein Gegner: dxe6 schlägt den Bauern auf e6 und greift den Läufer auf d7 an. Dein Gegner gewinnt einen Bauern. Danach stehst du leicht schlechter.
  - Dein Gegner: S1f3. Dein Gegner entwickelt den Springer.
  - Das ist ein grober Fehler. Der Bauer auf f7 bleibt angegriffen. Etwa jeder fünfte Spieler auf deiner Stufe zieht hier so.
  - Dein Zug: Lb4 fesselt den Läufer auf d2 an den König.
  - Dein Gegner: Sgxf7 schlägt den Bauern auf f7 und greift den Turm auf h8 an. Dein Gegner gewinnt einen Bauern. Danach stehst du deutlich schlechter.
  - Auch dieser Zug ist ein grober Fehler. Auf g4 ist der Läufer nicht sicher. Etwa jeder zwanzigste Spieler auf deiner Stufe zieht hier so.
  - Dein Gegner: Sxf7 schlägt den Bauern auf f7, greift die Dame auf d8 an und greift den Turm auf h8 an.
  - Dein Zug: Kxf7 schlägt den Springer auf f7.
  - Dein Gegner: Se5+ gibt Schach und greift den Läufer auf g4 an.
  - Dein Gegner: Dxg4 schlägt den Läufer auf g4. Dein Gegner gewinnt einen Läufer und einen Bauern für einen Springer. Danach stehst du deutlich schlechter.
  - Auch dieser Zug ist ein grober Fehler. Der Zug übersieht Se5. Etwa jeder dreißigste Spieler auf deiner Stufe zieht hier so.
  - Dein Zug: f6 greift den Springer auf e5 an und greift den Springer auf g5 an.
  - Dein Gegner: g4 greift den Läufer auf f5 an.
  - Dein Zug: Dxd4 schlägt den Bauern auf d4 und greift die Dame auf d1 an.
  - Dein Gegner: Dxd4 schlägt die Dame auf d4.
  - Dein Zug: cxd4 schlägt die Dame auf d4.
  - Dein Gegner: gxf5 schlägt den Läufer auf f5. Dein Gegner gewinnt einen Läufer für einen Bauern. Danach stehst du deutlich schlechter.
  - Dein Zug: h6 greift den Springer auf g5 an. Richtig ist dieser Zug aus deinem Repertoire. Danach ist die Stellung ausgeglichen.
  Caro-Kann gegen main, neu:
  - Dein Zug: dxc3 schlägt den Springer auf c3.
  - Dein Gegner: Sxc3 schlägt den Bauern auf c3.
  - Du gewinnst einen Springer für einen Bauern. Danach stehst du deutlich besser.
  - Dein Zug: Dxf3 schlägt den Springer auf f3 und greift den Turm auf h1 an.
  - Dein Gegner: Dxf3 schlägt die Dame auf f3.
  - Dein Zug: Lxf3 schlägt die Dame auf f3 und greift den Turm auf h1 an. Du gewinnst einen Springer. Danach stehst du deutlich besser.
  - Das ist ein grober Fehler. Auf f7 ist der Springer nicht sicher. Etwa jeder sechste Spieler auf deiner Stufe zieht hier so.
  - Dein Zug: Kxf7 schlägt den Springer auf f7. Du gewinnst einen Springer. Danach stehst du deutlich besser.
  - Schau vor jedem Zug, welche Figur des Gegners ungedeckt ist.
  Italienisch gegen main, entfallen:
  - Das ist ein Fehler. Auf c5 ist der Bauer nicht sicher. Etwa jeder siebte Spieler auf deiner Stufe zieht hier so.
  - Dein Gegner: Se7 greift die Dame auf d5 an.
  - Dein Zug: Dxc5 schlägt den Bauern auf c5. Du gewinnst einen Bauern. Danach stehst du deutlich besser.
  - Das ist ein grober Fehler. Der Zug übersieht Dd5. Etwa jeder zwanzigste Spieler auf deiner Stufe zieht hier so.
  - Dein Zug: c3 droht Matt mit Dxf7# und greift den Läufer auf b4 an.
  - Dein Gegner: Dh4 verhindert Dxf7#.
  - Dein Zug: cxb4 schlägt den Läufer auf b4.
  - Dein Gegner: Sf6 greift die Dame auf d5 an.
  - Dein Zug: Dxf7+ gibt Schach und schlägt den Bauern auf f7. Du gewinnst einen Läufer und einen Bauern. Danach stehst du deutlich besser.
  Italienisch gegen main, neu:
  - Das ist ein grober Fehler. Der Zug übersieht Dd3. Etwa jeder siebte Spieler auf deiner Stufe zieht hier so.
  - Dein Zug: Dd3 bringt die Dame von d4 in Sicherheit.
  - Dein Zug: Lxd5 schlägt den Bauern auf d5. Du gewinnst einen Bauern. Danach stehst du deutlich besser.
  - Das ist ein Fehler. Damit lässt du die Chance aus.
  - Auch dieser Zug ist ein grober Fehler. Der Zug übersieht Dd5. Etwa jeder zwanzigste Spieler auf deiner Stufe zieht hier so.
  - Dein Zug: Ld2 droht Matt mit Dxf7# und greift den Läufer auf b4 an.
  - Dein Zug: Lxb4 schlägt den Läufer auf b4. Du gewinnst einen Läufer. Danach stehst du deutlich besser.
  - Auch dieser Zug ist ein grober Fehler. Der Zug übersieht Sf6. Etwa jeder zwölfte Spieler auf deiner Stufe zieht hier so.
  - Dein Gegner: Sf6 greift den Bauern auf e4 an.
  - Dein Zug: Sxc6 schlägt den Springer auf c6 und greift die Dame auf d8 an.
  - Dein Gegner: bxc6 schlägt den Springer auf c6.
  - Dein Zug: e5 greift den Springer auf f6 an.
  - Dein Gegner: Se4 greift den Bauern auf f2 an.
  - Dein Zug: Lxf7+ gibt Schach und schlägt den Bauern auf f7.
  - Dein Gegner: Kxf7 schlägt den Läufer auf f7. Dein Gegner gewinnt einen Läufer für einen Bauern. Danach ist die Stellung ausgeglichen.
  - Das ist ein Fehler. Der Zug übersieht Te1. Etwa jeder dreißigste Spieler auf deiner Stufe zieht hier so.
  - Dein Gegner: Le7. Dein Gegner entwickelt den Läufer.
  - Dein Zug: Sxe5 schlägt den Bauern auf e5 und greift den Springer auf c6 an.
  - Dein Gegner: Sxe5 schlägt den Springer auf e5 und greift den Läufer auf c4 an.
  - Dein Zug: Txe5 schlägt den Springer auf e5 und fesselt den Läufer auf e7 an den König. Du gewinnst einen Bauern. Danach stehst du deutlich besser.

## Nächster Schritt

`ready` steht auf dem Commit „VR.3 Rest vorbereitet“ (System `ander` in `tools/vorrat.mjs`, Tests, Umfang in
`docs/vorrat.md`; Gate 1134/1134, check ok). 95ad72b ist auf main. Offen: `vr-rest` (Freigabe und Tiefe für `ander`,
Schätzung jetzt im Text der Frage) und `vr-ital` (Eigentümer). Nach Freigabe: Stufe 1 rechnen
(`setsid nohup nice -n 15 env STOCKFISH=$HOME/.local/bin/stockfish node tools/vorrat.mjs rechnen ander --stufe 1 --min 0.00001
[--grenze 14] >> $HOME/.cache/schachcoach-vorrat/ander.log 2>&1 < /dev/null &`), dann packen; vor `folgen ander` braucht
`ander` eine `gruppe` (Lektionsgruppe in lessons.js) und einen Eintrag in `FOLGEN_VON` (vorrat.js), sonst wird
`tests/be-vorrat-folgen.test.mjs` rot. Prüfen nur verankert: `pgrep -af '^node tools/vorrat.mjs rechnen'`.
