# Spur GG – Göring-Gambit in voller Tiefe

## Nächster Schritt

GG.2 (gefährlichste Antworten und Fallen) aus `kurse/plan/goering.json` bauen: Pläne gegen die ruhige Verteidigung
(4…dxc3 5.Sxc3 Lc5/…d6 6.Lc4 d6 7.0-0 Sf6, Wert 0,00 bei Tiefe 30) und gegen 4…d5 5.exd5 Dxd5 6.cxd4 (0,00), dazu mindestens
vier Fallen für Weiß und zwei für Schwarz mit `gesund`, Strafe und richtiger Verteidigung. Ziel: neuer Abschnitt in
`kurse/plan/goering.json` (Werkzeug `tools/goering-fallen.mjs`, Test `tests/goering-fallen.test.mjs`), Zwischenstand der Engine in
`$HOME/.local/share/schachcoach/goering/arbeit/wert.jsonl` weiter nutzen.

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
