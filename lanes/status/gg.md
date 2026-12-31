# Spur GG – Göring-Gambit in voller Tiefe

## Nächster Schritt

GG.3 Meisterkurs `kurse/e-goering.json` (`seite:'w'`, `stand:'entwurf'`) nach KB.1/KB.2, Vorbilder `kurse/e-london.json`, `kurse/e-italienisch.json`.
Aufbau nach dem Vorbild aus answers/gg.md (gg-vorbild1): erst die Idee, dann nach Angriffsmustern gegliedert (Lc4, Db3, Sg5, e5, Lxf7+,
offene Linien), je Antwort von Schwarz Muster und Verteidigungen. Stoff steht fertig gerechnet in `kurse/plan/goering.json` unter `plaene`
(3 Pläne) und `fallen` (6 Fallen, 14 Köder, 8 Zwillinge). GG.6(a) gilt schon hier: nach jedem Kapitel eigene Züge ohne Pfeile; geht das mit
Fragen/`ueben` nicht, Daten in `kapitel/goering.js` und den Einbau unter `wiring`. Prüfung `node tools/kurs-pruef.mjs e-goering`.

## Stand 31.12. (GG.2 abgehakt: Pläne und Fallen)

- Werkzeug `tools/goering-fallen.mjs` (Fallen und Pläne deklarativ, jede Zahl mit Stockfish Tiefe 24 über `wert.jsonl` nachgerechnet,
  bricht ab, wenn eine Regel nicht hält). Schreibt `plaene` und `fallen` in `kurse/plan/goering.json`; `tools/goering-baum.mjs` lässt beide
  Abschnitte beim Neubau stehen (gemeinsamer Serializer `dateiText`, Knotenzeilen unverändert). Test `tests/goering-fallen.test.mjs` ohne Engine.
- Fallen für Weiß (je Köder ≥ 9,5 Punkte, Zwilling < 5, jeder Zug des Stellers gesund):
  `db3-f7` (7…Lxf3?? 8.Lxf7+ Ke7 9.De6#, richtig 7…Dd7; 6…Le7? 7.Db3; 11…a6?? 12.Sxe6 mit 9…Sd8! als frühere Abwehr),
  `e5-dd5` (7./8.e5 Se4?? 9.Dd5, richtig …d5!; 6…Le7? 7.e5), `lxf7-sg5` (e5 Sg4? Lxf7+ Kxf7 Sg5+; 5…Lc5 6.Lc4 Sf6? 7.e5),
  `sg5-dh5` (8…0-0?? 9.Dh5 im Ast 7…Sge7 8.Sg5, richtig 8…Se5/8…d5; 5.Lc4 cxb2 6.Lxb2 d6 7.0-0 Sf6? 8.Sg5).
  Häufigkeit (Lichess 1200–1499): 7…Se4?? 32 % (n = 113), 6…Sf6? nach 5…Lc5 30 % (n = 249), 7…Sg4? 17 %.
- Fallen für Schwarz: `lxf7-zu-frueh` (6…Sf6 7.Lxf7+?? −4,99, richtig 7.e5; Zwilling 8.Lxf7+ nach 7…Sg4 und 6.Lxf7+ gegen 5…Lc5),
  `gabel-c3` (4…Sf6 5.e5 Sd5 6.cxd4 Lb4+ 7.Sc3?? −4,25, richtig 7.Ld2/Sbd2; Zwilling 7.Sc3 nach 4…d5, 0,00).
- Pläne (jeder Zug beider Seiten gesund, Weiß nie unter 45 % Aussicht): gegen 5…Lc5 … 7…Sf6 Lg5/Lxf6/Sd5/b4/a4 (0,00);
  gegen 5…d6 … 7.0-0 h3/Le3/Tc1/Te1/Sd5 (−0,24 bei Tiefe 30, ehrlich so im Text); gegen 4…d5 Sc3/Le2/Db3 ins gleiche Endspiel (0,00).
- Annahme: KAIs Kandidat 7…De7 nach 6…Sf6 7.Db3 ist keine Falle (Schwarz nicht verloren, wie KAI schreibt) und fehlt deshalb.
- Hinweis für GG.6: `gesund` steht je Weißknoten, der Baum verzweigt nur über z[0]. Beim Üben gesund ∪ {z[0]} als richtig nehmen
  (2 Knoten, Halbzug 24 gxf5 und 26 Bxe5 im Ast 4…Sf6 5.e5, haben z[0] nicht in gesund). Nach einem gesunden Zug außerhalb von z[0]
  gibt es keinen Teilbaum: in GG.6(c) festlegen, ob der Versuch dann als richtig endet oder zum Baumzug zurückgesetzt wird.

## Stand 31.12. (GG.1 abgehakt, mit gesunden Weißzügen für GG.6)

- Commit 14867844: GG.1 wie unten. Danach nachgerüstet (Wunsch GG.6, Nachricht gg-ueben1): jeder Weißknoten ab Halbzug 8 mit Fortsetzung
  (767 Knoten) trägt `gesund` = alle Züge mit weniger als 5 Punkten Verlust an Gewinnaussicht, Tiefe 24, MultiPV 8, wenn alle gesund
  sind 16, dann alle legalen Züge. Zusammen 4607 Züge, Median 3 je Knoten, höchstens 40 (ruhige Stellungen wie nach 5…d6: 24).
  Jeder gesunde Zug zählt beim Üben als richtig; der Baum folgt weiter nur dem Zug unter `z` (sonst wird er zu groß). Nach einem
  anderen gesunden Zug muss die Übung den Weg verlassen oder per Zugumstellung zurückfinden; das klärt GG.6(c).
- Annahme: Zwei tiefe Engine-Züge unter `z` (Halbzug 24 und 26, Ast 4…Sf6 5.e5) fehlen in `gesund`, weil die breitere Suche einen
  anderen vorzieht; der Test lässt das nur für `grund: engine` zu. Der übrige Baum ist Byte für Byte gleich geblieben.
- Beispiele (Sicht Weiß): nach 5…d6 6.Lc4 Lg4 7.Db3 +0,57, 7.0-0 +0,42, 7.h3 +0,35 und sieben weitere; nach 7…Sf6 (5…Lb4-Ast) 8.La3 +0,53,
  8.e5 +0,22 (2,8 Punkte); nach 4…dxc3 5.Lc4 −0,09, 5.Sxc3 −0,15, 5.Db3 −0,49 (Tiefe 24, MultiPV 8).

## Stand 31.12. 01:10 (GG.1 fertig)

**Baum** `kurse/plan/goering.json`, erzeugt von `tools/goering-baum.mjs` (Partien vorher mit `tools/goering-roh.mjs` aus den Rohdaten),
Test `tests/goering-baum.test.mjs` (7 Tests, ohne Engine).

- 1613 Stellungen, 303 davon mit Häufigkeiten, 236 Schlüsselstellungen (28 Weggabelungen, 106 Opfer, 85 einzige Züge, 28 gefährlichste
  Antworten). Jede Stellung Tiefe 24 mit zwei Varianten, jede Schlüsselstellung Tiefe 30 mit drei Varianten (Stockfish dev-20261224).
- Äste: angenommen 4…dxc3 5.Sxc3 mit 5…Lb4, Sf6, d6, Lc5 und den seltenen 5…Sge7, 5…g6; abgelehnt 4…d5, Sf6, d3, Lc5, d6, Sge7, De7;
  dazu jede Antwort mit mindestens 5 % in einer Quelle mit n ≥ 100 und immer der beste Zug von Stockfish. Alle Wege bis Halbzug 30.
- **Hauptfolge** (immer die häufigste Antwort): 4…dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3 Sf6 8.La3 … bis 30.Dc7+; sie endet in einem
  Dauerschach (die Stellung nach 28.Dc7+ kehrt wieder). Das zählt als „Zug 30+“; ein Matt gibt es bei bestem Spiel nicht.
- **5.Lc4 gegen 5.Sxc3** (Tiefe 30, Sicht Weiß): 5.Sxc3 −0,08, 5.Lc4 −0,07, nach 5…cxb2 6.Lxb2 −0,04. Kein Unterschied über 15 cp,
  also bleibt 5.Sxc3 die Empfehlung (ein Bauer statt zwei). Steht unter `abwaegung`.
- Nachgerechnet aus BERICHT.md: ruhige Verteidigung nach 7…Sf6 0,00 (Bericht 0,00 bis −0,18), 4…d5-Linie nach 6.cxd4 0,00 (Bericht 0,00),
  nach 5.Sxc3 −0,08 (Bericht −0,10).

**Annahmen (ohne Rückfrage getroffen):**
- Häufigkeiten aus drei Quellen, jede mit n: `human.json` (Lichess 1200 bis 1499, der übliche Maßstab der App), `elite.json`, und
  die Rohpartien `roh/lichess_head.pgn.zst` (Lichess 11/2026, gewertet, ohne Bullet, alle Stufen; 883 Göring-Partien, Median Schwarz etwa 1620).
  BERICHT.md zählt Schwarz 1500 bis 1999, das weicht ab. In den Rohpartien sind Zugumstellungen aus anderen Folgen nicht enthalten.
- Unter n = 100 steht `anteil: null`, `n` bleibt stehen. 4…d5, 4…d3, 4…Sge7, 4…De7 haben in keiner Quelle n ≥ 100 im Folgeknoten.
- Weiß spielt den häufigsten Zug einer Quelle mit n ≥ 100, wenn er höchstens 30 cp unter dem besten liegt, sonst den Zug von Stockfish.
- „Opfer“ = 4.c3 und 5.Lc4 ausdrücklich, sonst nach Materialrechnung entlang der Hauptfortsetzung; „einziger Zug“ ohne einfaches Zurückschlagen.
