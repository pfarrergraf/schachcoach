# Spur KL – Status

Stand: 29. Dezember 2026 · Konto c1 (claude, opus) · Branch `kl`

## Fortschritt

KL.1, KL.2 und KL.3 fertig (3 von 6; in TASKS.md abgehakt). KL.4 zur Hälfte: Stufe 4 fertig (`57aaba3`, Vorführung korrigiert in `aa98ee4`), Stufe 5 offen, daher
noch nicht abgehakt. Gate grün im Worktree: `node --test tests/*.test.mjs` 1244 von 1244, `node tools/check.mjs` in Ordnung
(3 Hinweise, schon auf `main`).

## Nächster Schritt

KL.4 Scheibe 2: Stufe 5 (`kinder/stufen/5.json`, `k8`): mitte, entwicklung, italienisch, schwarz_e4, schwarz_d4, fallen; Rochade gehört
zur Entwicklung. Plan (mit dem Berater abgestimmt):
- Eröffnungsthemen **nicht** in `ENGINE` aufnehmen. In Eröffnungsstellungen liegen viele Züge 20 bis 60 cp auseinander, die Lücke
  von 200 cp scheitert. Stattdessen feste Regeln in `soll()` (tools/kinder.mjs), alle Lösungen zugelassen, zum Beispiel: Bauer
  auf d4/e4/d5/e5 (mitte), Leichtfigur verlässt die Grundreihe oder Rochade (entwicklung), noch nicht entwickelte Figuren antippen
  (`felder`). Neue Felder- oder Wahl-Regeln auch in `FELDREGEL`/`WAHLREGEL` im Test eintragen.
- Stockfish-Fenster nur für `fallen`. Dort verliert der falsche Zug wirklich Material oder lässt Matt zu. `fallen` also in `ENGINE`
  oder als `regel` mit vorhandenem Engine-Thema.
- Italienisch bis Zug 6 mit Warum je Zug passt nicht in eine Lektion (höchstens 10 Schritte). Deshalb zwei Lektionen: Züge 1 bis 3
  und Züge 4 bis 6, oder zwei Züge je `zeig`.
- Keine Stellung doppelt, über alle Stufen hinweg (erste vier FEN-Felder). Die Grundstellung und 1.e4 e5 2.Nf3 Nc6 je nur einmal.
- Stufe 5 eintragen in `DATEIEN`, `STUFEN` (tools/kinder.mjs) und `STUFEN`/`MIN` im Test.
- Bauskript nach Muster `/tmp/kl04/bau4.mjs`. Es übernimmt vorhandene `sf` und füllt `ziel` aus `soll(a, sf)`. Ablauf: bau, dann
  `STOCKFISH=$HOME/.local/bin/stockfish node tools/kinder.mjs` im Hintergrund, dann noch einmal bau, dann `node tools/kinder.mjs`
  bis 0 Fehler. Schnellprobe für Kandidaten: `/tmp/kl04/pr.mjs` (Tiefe 16). Sprache prüfen: `/tmp/kl04/sprache.mjs`.

## KL.4 Stufe 4 Erste Taktik (kinder/stufen/4.json)

- 8 Lektionen, je Thema zwei: gabel (Springer; Bauer und Dame), fesselung (Läufer; Turm), spiess (Turm und Dame; Läufer),
  abzug (Springer; Läufer, Turm und Bauer). Jede Lektion: zeig, zusammen, dreimal allein, Spiel (`mehr`, 4 Züge).
- 32 Aufgaben im Stockfish-Fenster (Tiefe 20, OK 130, Lücke 200). Jede Lösung besteht `muster()`: Gabel trifft zwei Figuren ab
  Wert 3, Spieß und Abzug geben Schach, Fesselung bindet an den König. Ein Drittel der Aufgaben mit Schwarz.
- Material vorher meist ausgeglichen, damit nur der Taktikzug gewinnt. Steht eine Seite schon klar besser, liegen andere Züge
  im Fenster. Keine Stellung mit Mattmöglichkeit.
- 8 Spiele erreichen ihr Ziel (Tiefe 30, 268 bis 1258 cp).
- Vorführungen (zeig) prüft das Gate nicht. Alle acht wurden mit Stockfish nachgespielt: Keine Antwort des Gegners widerlegt die Vorführung.
- Sprache: `/tmp/kl04/sprache.mjs` ohne Befund. Häufigster Satzanfang in allen Stufen: „Der“ mit 14,9 %.

## KL.2 Lektionen Stufe 0 und 1 (kinder/stufen/0.json, 1.json)

- 14 Lektionen (je Figur und Regel eine), jede mit `zeig`, `zusammen`, drei `allein`, `spiel`: 56 Aufgaben, 14 Spiele.
  Stufe 0: Turm, Läufer, Dame, König, Springer, Bauer (Felder antippen), Schlagen (Zug). Stufe 1: Schach (Angreifer antippen),
  Abwehr (Fluchtfelder; einmal den Angreifer schlagen), Matt und Patt (`wahl`, der eigene König, Weiß am Zug, damit `seite` gleich
  der Seite am Zug bleibt), Rochade, Umwandlung, en passant (Zug; je einmal als Schwarz).
- Fachwörter beim ersten Mal erklärt: Linie, Reihe, Schräge, schlagen, angreifen, Schach, Matt, Patt, Rochade, en passant.
- Jedes Spiel mit Stockfish (Tiefe 30) erreichbar; „mehr“-Spiele mit echter Beute (lose Bauern, Figur), Läufer und Springer mit
  eigenen Bauern, damit der Gewinn auch ein Vorteil ist.
- Neue Prüfungen im Test: Die Seite, die nicht am Zug ist, steht nie im Schach; die Seite am Zug nur in Lektionen und Aufgaben zu
  Schach, Abwehr, Matt, Patt. Gefunden: fünf ungültige Stellungen in Stufe 2 und 3 (wert-1-zeig, drohung-1-zus, drohung-1-a2,
  mattdame-2-a1, mattdame-2-a2), zwei in der Prüfung (drohung-3, mattdame-3) und `koenig-1-spiel` (Doppelschach durch Bauern);
  alle neu gestellt, Lösungen mit `soll()` neu bestimmt. Stockfish lehnt solche Stellungen ab, chess.js nicht. Das Doppelschach in
  `schach-1-a3` ist ein erreichbares Abzugsschach (Turm e7, Springer f3).
- Feste Texte Stufe 0 und 1: 262 (221 verschiedene, 343 Sätze), noch nicht vertont.

## KL.3 Lektionen Stufe 2 und 3 (kinder/stufen.js, kinder/stufen/2.json, 3.json)

- 20 Lektionen (je Thema zwei), jede mit `zeig`, `zusammen`, drei `allein`, `spiel`: 80 Aufgaben, 20 Spiele, alle Stellungen
  eigen und von Hand gebaut; keine gleicht einer anderen oder einer Prüfungsstellung (die Übung verrät die Prüfung nicht).
  Stufe 2: Werte (nimm die wertvollere, rette die wertvollere), gedeckt (antippen; schlag nicht, was gedeckt ist), ungedeckt
  (beim Gegner; bei dir selbst), Tausch (Angreifer und Verteidiger zählen; mit der kleinsten Figur schlagen), „Was will er?“
  (antippen, was in Gefahr ist; die Figur retten). Stufe 3: Matt in einem Zug (Dame und Turm; Springer und Läufer helfen),
  Dame und König (Matt am Rand; Vorsicht, Patt), zwei Türme (die Treppe; wenn der König einen Turm angreift), Grundreihe
  (setzen; Luftloch gegen die eigene), Schäfermatt (setzen; als Schwarz abwehren).
- Prüfung (`tools/kinder.mjs`, gleiche Regeln wie KL.1): jeder Schritt mit `ziel` prüft nach `regel` oder dem Thema.
  Neu: `deckt` (gedeckte Figuren des Gegners), `eigen` (eigene ungedeckte), `tausch` (Stockfish, muss schlagen), `retten`
  (Stockfish), `luft` (Stockfish, danach kein Matt in einem Zug). Matt-Aufgaben: alle Mattzüge zugelassen (chess.js).
  Stockfish-Fenster wie KL.1 (richtig bis 130 cp unter dem besten, alles andere mindestens 200 darunter, Tiefe 20).
  Spiele: Tiefe 30, `matt` = Stockfish sieht Matt innerhalb der Grenze, `mehr` = mindestens +150, `halten` = höchstens −60.
- Gelernt beim Bauen: ohne Bauern sind Figurengewinne für Stockfish oft remis (Turm gegen Läufer), deshalb haben alle
  Stockfish-Stellungen Bauern; offene Grundreihen erzeugen ungewollte Matts; beim Schäfermatt-Abwehren liegen Gegenopfer
  (…d5, …f6) oft zwischen 130 und 200 cp, solche Stellungen sind ersetzt.
- Schnittstelle, Ergänzungen: Schritt hat `id` (für Wiederholung über `lernen.js`), Aufgaben haben `aufgabe:'zug'|'felder'|'wahl'`
  (weil `art` schon zeig/zusammen/allein/spiel ist) und `warum`; Spiel hat `ziel:'matt'|'mehr'|'halten'` und `grenze`
  (eigene Züge). `laden(stufe, daten)` je Datei aus `DATEIEN`; `lektionen(stufe, gruppe)` liefert die Texte als Zeichenketten
  der Gruppe (sonst `k8`) und ohne `regel`; ohne Daten `[]`. `richtig(schritt, eingabe)` liegt jetzt in `stufen.js` und gilt
  für Schritte und Prüfungsaufgaben (`pruefung.js` reicht es weiter).
- Sprache: dieselben Tests wie KL.1 über Titel, Ziel, Texte, Hilfen und Erklärungen; danach ein Durchgang nur über die Sprache
  von Hand (Fachwörter wie gedeckt, Grundreihe, Luftloch, Patt, Treppe beim ersten Mal erklärt; Hilfen passend zu allen
  zugelassenen Zügen). Stimme: 340 feste Texte, 507 verschiedene Sätze, noch nicht vertont.

## KL.1 Prüfung (kinder/pruefung.js, kinder/pruefung.json)

- 69 Aufgaben, 23 Themen aus Stufe 0 bis 4, je Thema drei eigene Stellungen (alle von Hand gebaut, keine fremden Vorlagen).
  Arten: `felder` (Züge einer Figur, Schach gebende Figur, Fluchtfelder, ungedeckte Figur, „Was will er?“), `zug` (schlagen,
  Rochade, Umwandlung, en passant, Wert, gedeckt, Matt in einem Zug, Dame, Grundreihe, Schäfermatt setzen und abwehren,
  Gabel, Fesselung, Spieß, Abzug), `wahl` (Matt/Schach/kein Schach; Matt/Patt/weiter).
- Prüfung der Lösungen (`tools/kinder.mjs`): Regeln, Felder und Matt leitet chess.js ab (`soll`), der Test vergleicht jede
  Aufgabe damit. Wert, gedeckt, Taktik und Schäfermatt-Abwehr: Stockfish Tiefe 20, MultiPV über alle Züge; richtig ist jeder
  Zug höchstens 130 cp unter dem besten, jeder andere liegt mindestens 200 cp darunter (gespeichert unter `sf`, das Gate
  rechnet nichts). Dazu die Gestalt: Gabel greift zwei Figuren an, Spieß und Abzug geben Schach (Abzug durch eine andere
  Figur), Fesselung bindet eine Figur an den König, Wert und gedeckt schlagen.
- Ablauf (`kinder/pruefung.js`): Beginn in Stufe 2, Block je Stufe bis vier Aufgaben zu verschiedenen Themen; bestanden mit
  drei richtigen, nicht bestanden mit zwei falschen, nach vier reichen 2,5 (Tipp zählt halb). Bestanden eine Stufe höher,
  sonst tiefer, bis die Grenze steht; Ergebnis = erste Stufe, die noch nicht sitzt (5, wenn bis 4 alles sitzt). Aufgaben aus
  Ergebnis-Stufe und Nachbarn füllen bis 8 auf, höchstens 14, ab 270 s keine neue (offener Block zählt dann als nicht bestanden).
  Zustand ist reines JSON, Zufall aus `seed` und Zahl der Antworten; `vorher` (Kennungen des letzten Laufs) sorgt für andere
  Stellungen bei der Wiederholung.
- Simulation (Test, 200 Läufe je Kind): kennt nichts → 0, kennt die Züge → 1, kennt die Regeln → 2, verschenkt Figuren
  (kann aber Matt) → 2, kann einfache Taktik (Gabel, Fesselung, nicht Spieß, Abzug) → 4; immer genau, 8 bis 14 Aufgaben,
  bei 30 s je Aufgabe unter fünf Minuten. Einmal Pech: Stufe bleibt in allen Läufen gleich.
  Mit Zufall (sicher 90 %, sonst Raten nach Art der Aufgabe), 2000 Läufe: richtige Stufe 96,7 / 92,2 / 94,0 / 94,0 / 79,0 %,
  im Mittel 8,1 bis 9,6 Aufgaben. Das Taktik-Kind landet in 10,6 % eine Stufe höher (Spieß oder Abzug erraten) und in 5,8 %
  zwei tiefer (zweimal Pech in Stufe 2).
- Sprache: Test prüft höchstens 12 Wörter je Satz (`k8`), kein „Dann“ am Satzanfang, kein Lob ohne Grund, keine
  Verniedlichung, keine zwei gleichen Satzanfänge hintereinander, kein Satzanfang in mehr als einem Viertel der Erklärungen;
  Ergebnis ohne Zahl. Zweiter Durchgang nur über die Sprache von Hand: Bruchstücke zu Sätzen gemacht, Satzanfänge gestreut.
- Schnittstelle, Ergänzungen (nur zusätzliche Felder): Aufgabe hat `stufe`, `seite` (Farbe des Kindes, unten; bei Matt und
  Patt erkennen ist Schwarz am Zug, `seite` bleibt `w`), `warum` (Erklärung nach der Antwort) und bei
  `art:'wahl'` die Liste `wahl:[{k8}]`. Daten kommen über `laden(daten)` (JSON einmal holen, dann `start` usw.). `richtig(a,
  eingabe)` prüft eine Eingabe. `start({gruppe, seed?, vorher?})`. `kinder/stufen.js` hat schon `STUFEN`, `NAMEN`,
  `stufeVon`, `text`; `lektionen()` siehe KL.3.
- Stimme: 122 feste Texte (188 verschiedene Sätze) in `pruefung.json`, noch nicht vertont. Der Ergebnissatz setzt sich aus
  „Das klappt schon: X und Y.“ und „Wir starten mit: <Stufe>.“ zusammen; ein `texte()` wie `vtTexte` folgt bei Bedarf.
