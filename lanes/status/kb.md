# Spur KB – Pilot-Hauptfilm London (`e-london`)

## Stand

- **KB.1 erledigt**: `kurse/e-london.json` (12 Kapitel, 71 Schritte, 8 Fragen, davon 5 mit `karte`), Werte in
  `kurse/e-london.wert.json` (122 Stellungen, Stockfish 3 s, 4 Fäden). `node tools/kurs-pruef.mjs e-london`: gut, nur die
  Hinweise des Nachtrags (Merkspruch, Fallen, Muster), die KB.2 schließt. Test: `tests/kurse-london.test.mjs` (Prüfung ohne
  Fehler, Matt am Ende des Hauptfilms, Partiezüge ab Halbzug 15 gleich der Quelle, Zugumstellung, 6–12 Fragen im Kern,
  ≥ 4 Karten, Fragen nennen die Lage, kein SAN im Sprechtext, Stufen-Zahlen gleich `kurse/stufen.json`, Durchlauf mit
  `kurse-lauf.js` bis zum Ende).
- Aufbau: Schockeinstieg mit der Aufgabestellung → Läufer zuerst (Frage Lf4, Stufen-Tafel) → Pyramide (Stufen-Tafel, Frage Sbd2)
  → Zentrum hält (Frage exd4, Buchende, Zugumstellung, Plan beider Seiten) → Läufer und Springer werden aktiv (Frage Lb5 mit
  Fehlzug Ld3 und Widerlegung Lxd3, Frage Se5) → alle Figuren ins Spiel (Frage Dg3 mit Fehlzug Dh5/Lxh5) → Mitte bricht auf
  (Frage Sd6 mit Fehlzug Txe8+ und Widerlegung) → Wendepunkt (32.Tc5? und 32…Dc1+??) → Verwertung (Frage Df7) →
  „Was droht“ (Drohung Dxg8+ … Tf8#, gehört zum Hauptfilm, eigene fen mit Weiß am Zug) → beste Verteidigung nach Stockfish bis Dh8# → Mitnehmen.
- Dauer nach `kurs-film.mjs e-london --plan` (Lesezeit, ohne Stimme): Kern 12,2 min. Kapitel 51–98 s; kürzer sind nur
  der Einstieg (22 s, gewollt), „Was droht“ (33 s) und „Was du mitnimmst“ (19 s, bekommt in KB.2 die Merkspruch-Tafel).
- Zugzeichen nach den eigenen Werten (nicht nach ke-Tiefe 26): Te8?!, Tb3?! (Weiß, stärker b4), Lc2?!, Tc5? (stärker De1),
  Dc1+??, Lb1?!, Tf8?!, d5?! (stärker Sg6+), a2?!. e5 bleibt ohne Zeichen (eigener Wert 3,0, an der Grenze).
- Abweichung von TASKS: Drohung und beste Verteidigung tragen Herkunft **E** (Stockfish), nicht S; S heißt laut format.md
  Statistik, und ke führt die Folgen mit E.
- Stufen-Aussagen nur mit Daten und n: nach 2.Lf4 auf 1400 g6 28 %, d5 24 % (n = 1020); nach 3.e3 c5 nur 8 % (n = 737);
  die Buchendstellung kam auf 1400–2000 nur 18 Mal vor → „nicht erfasst“.

## Nächster Schritt

KB.2: Merkspruch `e-london` in `kurse/merksprueche.json` (Datei liegt bisher nur auf ka; beim Rebase beide Einträge
behalten), Fallen london-greek (für Weiß) und london-queen-trap (für Schwarz, Dxf5??) aus `kurse/plan/eroeffnungen.json`
`fallen`, Muster `m-griechisches-geschenk` geht/geht nicht (aus `muster`), 2–3 Abweichungen (`abweichungen`), ke-Frage 1
(De1 statt Tc5) als Abweichung, Vertiefung ab 1800, `kurzfassung`, zwei Übungen. Danach Werte nachrechnen
(`STOCKFISH=/home/benjamin_graf/.local/bin/stockfish nice -n 15 node tools/kurs-pruef.mjs e-london --wert`).
