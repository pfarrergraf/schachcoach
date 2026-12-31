# Spur GG – Göring-Gambit in voller Tiefe

## Nächster Schritt

GG.6 (geht vor GG.4): reine Logik in `kapitel/goering.js` (erlaubt auch `kapitel/goering-stand.js`) mit Test `tests/goering-stand.test.mjs`.
(a) Üben nach jedem Kapitel des Kurses: je Kapitel von `kurse/e-goering.json` (Nummer aus `Ku.kapitel(K)`) eine Übung ab der Stellung vor dem
Kapitel, drei bis sechs eigene Züge ohne Pfeile, Schwarz weicht über die Äste des Baums ab (`kurse/plan/goering.json`, Knoten über EPD).
Richtig = gesund ∪ {z[0]} (gg-gesund1); gesunder Zug ohne Teilbaum: ein Satz, zurück auf den Baumzug, zählt richtig; Zugumstellung über EPD.
Nach einem Fehler: Grund und Widerlegung (`strafe` der Falle bzw. Baum-pv), dann dieselbe Stelle noch einmal. (b) Meistern: jede Falle nach
`docs/kapitel.md` (drei Erfolge, zwei Wege, einmal schnell) und jeder Ast ≥ 5 % (dazu 4…d5, ruhige Verteidigung) dreimal richtig an zwei Tagen.
(c) Stand je Ast/Falle (neu, in Arbeit, sitzt) und was als Nächstes dran ist, `PAUSEN`. Einbau in den Abspieler unter `wiring`.

## Stand 31.12. (GG.3 abgehakt: Meisterkurs e-goering)

- `tools/goering-kurs.mjs` erzeugt `kurse/e-goering.json` (Herkunft je Halbzug automatisch: B aus `book.json`, S wenn der Zug in den
  human.json-Daten des Baumknotens steht, sonst E) und legt Werte des Baums (Stockfish Tiefe 24/30) in `kurse/e-goering.wert.json`; den Rest
  rechnete `kurs-pruef --wert` (63 Stellungen, 3 s). `node tools/kurs-pruef.mjs e-goering`: gut, 111 Schritte, 17 Fragen, 4 Hinweise
  (Merkspruch fehlt – Integrator; keine belegte Partie; zwei Fallen ohne `haeufig`, weil human.json dort nichts zählt: roh n = 13 bzw. 4).
- Aufbau nach gg-vorbild1: Schock (Matt in neun Zügen), Idee (ein Bauer für Zeit, Ziel f7), dann nach Mustern: Läufer nach c4, Dame nach b3
  (mit 7…Dd7! 8.Sg5), Bauer nach e5 (mit 7…d5! bis zum gleichen Endspiel), ruhige Verteidigung (Plan Lg5/Lxf6/Sd5/b4/a4, 0,00), Ablehnung 4…d5
  (Plan Sc3/Le2/Db3, 0,00), „Wenn der Angriff versandet“ (h3/Le3/Tc1/Te1/Sd5, −0,24 ehrlich genannt), Tafel, Hauptweg bis 30.Dc7+ (Wiederholung,
  Weiß etwa +0,5), „Was du mitnimmst“. Kern 10 Haltepunkte, 17 Fragen (9 mit Karte), jede `ok`-Antwort im Baum gesund (Test). Verweise: `m-f7-f2` (Idee, Dame nach b3),
  `m-koenig-im-zentrum` (Matt-Falle); der Test verlangt, dass jede Kennung aus `K.muster` an einem Teil oder Schritt steht.
- GG.6(a) steht nicht im Film, weil der Kern an der Zeitgrenze liegt; die Übungen nach jedem Kapitel kommen als Daten und Logik in GG.6
  (`kapitel/goering.js`), wie GG.6(a) es erlaubt.
- Fallen: Kern Lxf3?? (Matt), Se4?? (Dd5, 32 %, n = 113) für Weiß, Gabel auf c3 (9,4 %, n = 138) gegen Weiß; Vertiefung ab 1600: Sg4? (17 %),
  Lxf7+?? zu früh (4,3 %, n = 234), Sg5/Dh5 (offene Linien). Vertiefungen: 5.Lc4 cxb2 (1800), 4…Sf6 mit Ld2 statt Sc3 (1600).
- Nachtrag erledigt: `lxf7-sg5` Muster nennt jetzt auch „die Dame gibt auf d5 Schach und nimmt einen losen Läufer“; im Kurs steht das als Satz.
- Annahmen: keine Partie (kein Netz, roh/elite nur Lichess-Namen); nur eine Tafel, weil `kurse/stufen.json` nur die Stellung nach 3…exd4 führt
  (c3: 5 bis 13 %, 0,58 bis 0,63 Punkte; Sxd4 0,53 bis 0,56); Übung 1 mit `ziel:'remis'` statt `halten` (Stimmpaket kennt die halten-Sätze nicht).
  Laufzeit grob geschätzt (140 Wörter je Minute, 1,2 s je Zug, 8 s je Frage), nach dem Straffen: Kern 15,0 min, Kern samt Fallen 18,0 min;
  dieselbe Formel gibt e-london 14,8/17,8 und e-italienisch 13,2/16,0, die Formel schätzt also hoch, e-goering liegt auf Höhe des Piloten.
- Durchsicht 390×800 hell und dunkel (Kopie von `tests/kurse-serie-e-sicht.mjs` außerhalb des Repos, Port 9003, Fehlzüge für alle 17 Fragen):
  jede Frage mit Fehlzug (Grund erscheint) und richtig („Richtig.“), Vertiefungsfrage Ja/Nein richtig. Meldung „blase“ nur bei Fragen in
  Fallen und im Teil mit Musterverweis, wenn das Skript per Link direkt in die Frage springt: Dann kommen die Fallen-Sätze und „Das kennst du
  aus …“ erst bei der Antwort. Gegenprobe (Sprung auf den Schritt davor, Film läuft in die Frage, Fragen Db3 und Dd5): alle Blasen sichtbar. Tafel: die App zeigt am Handy alle sechs Online-Stufen plus Großmeister, `stufen` wirkt
  nur im Film; der Großmeister-Block ragt bei 390×800 hinaus (unter `wiring`). Bilder: /tmp/kurse-serie-e-sicht/e-goering/.

## Sprüche

Sachkern für `e-goering`: Ein Bauer für Zeit; Läufer nach c4, Dame nach b3, Ziel f7. Fassung: „Gib den Bauern, hol dir Zeit – f7 ist nicht mehr weit.“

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
