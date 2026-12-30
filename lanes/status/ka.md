# Spur KA – Meisterkurse: Pilot

## Stand 30.12. (Nacharbeit Endspiele, ready 3667345602)

**KA.2 fertig und nachgearbeitet** nach der Integrator-Lesung (ka-lesung1) und der Rückmeldung von KAI (ka-kai0055). Die drei Endspielkurse liegen unter `kurse/n-turmmatt.json`, `kurse/n-schluesselfelder.json` und `kurse/n-lucena.json`, jeweils mit `.wert.json`. `kurse/merksprueche.json` enthält drei von fünf Sprüchen. Test: `tests/kurse-pilot.test.mjs`.

| Kurs | Stufe | Schritte | Fragen | Ende | Herkunft |
|---|---|---:|---:|---|---|
| n-turmmatt | 1400 | 21 | 4 | Matt (Ra6#) im Hauptfilm | alles T |
| n-schluesselfelder | 1400 | 21 | 4 | Umwandlung e8=Q, dann „Bis zum Matt“ (tiefer, 1600) Qh1# | T; nach der Umwandlung ab dem 2. Halbzug E |
| n-lucena | 1600 | 29 | 4 | Umwandlung b8=Q (Folge der Liste), dann „Bis zum Matt“ (tiefer, 1800) Qc7# | Hauptfilm und zäheste Verteidigung alles T; nach der Umwandlung ab dem 2. Halbzug E |

**Was sich in dieser Scheibe geändert hat**
- **Turmmatt:** Statt über c4 geht es mit Kc5 Kb7 Kb5 weiter. Laut Tablebase ist das gleich schnell, und der Turm bleibt gedeckt. Der Satz „war über c4 schon unterwegs“ ist gestrichen. Für Kb5 fehlt in der Ablage die Zugliste der Stellung davor. Belegt ist der Zug trotzdem: Die Stellung danach steht mit DTM 8 in der Ablage, die Stellung davor hat DTM 9. Der Test erkennt diesen Beleg jetzt an.
- **Lucena:** Der Hauptfilm ist jetzt genau die Folge der Liste: 1.Td1+ Ke7 2.Td4 Ta1 3.Kc7 … 7.Tb4 Txb4+ Kxb4 Ke6 b8=D. Alle Züge tragen T, die alten E-Züge ab 5.Kc6 sind weg.
  - Die zäheste Verteidigung zweigt nach 2.Td4 ab: Ke6 Kc7 Tc2+ Kb6 Tf2 Kc6 Tf8, dann Ta4 Tb8 Ta5 Td8 Ta8 Td1 Te8+ Kf7 b8=D. Diese Linie kommt aus der Liste (`zaeh`), alles T.
  - Warum Kc6: Der König deckt b7 weiter und macht die b-Linie frei. Der Turm kann dann hinter den Bauern oder über die a-Linie nach a8.
  - Neue Frage nach 5…Tf8 mit dem verlockenden Fehler 6.b8=D? Txb8 von kn. Auch b8=T/L/S und Td8 sind als Fehler erklärt.
- **Bis zum Matt:** Lucena und Schlüsselfelder haben einen letzten Teil mit `tiefer:true`: drei Etappen, je ein Satz, kein neuer Lehrstoff.
  - Der erste Halbzug nach der Umwandlung ist T, weil die Ablage hier endet. Danach rechnet Stockfish (E, Tiefe 32). Der Test prüft, dass der Mattabstand nie wächst.
  - KAI wollte Tablebase-Züge. Das scheitert an der Ablage, nicht an mir; siehe Wiring.
- **Haken:**
  - Turmmatt: das Patt als Einstieg.
  - Schlüsselfelder: „Von deinen sechs Zügen gewinnen nur zwei.“ Das stimmt laut Tablebase, nur Kf2 und Kg2 gewinnen.
  - Lucena: „Die Stellung steht nicht in Lucenas Buch von 1497.“ Quelle: `buch`, Lucena, Repetición de Amores y Arte de Ajedrez, Salamanca 1497.
  - **Bitte gegenlesen:** Die Lucena-Aussage stammt aus allgemeinem schachhistorischem Wissen und ließ sich offline nicht prüfen. Im Repo belegt sie nichts. Stimmt sie nicht, bitte den ersten Satz des Kurses und die Quelle streichen.
- **Hoffnung des Verteidigers:** je ein Satz. Im Turmmatt ist es das Patt, bei den Schlüsselfeldern der zu frühe Bauernzug, bei Lucena die Schachs von hinten.
- **Fragen:** Jede Frage nennt die Lage. „Was spielst du?“ kommt nicht mehr vor. Der Test verlangt, dass jede Frage über alle drei Kurse nur einmal vorkommt.
- **Gate:** `node --test tests/*.test.mjs` 1677 von 1677 grün und `node tools/check.mjs` grün (drei alte Hinweise), beide im Worktree. `kurs-pruef` gibt für jeden Kurs „gut“; als Hinweis bleibt nur m-zugzwang bei den Schlüsselfeldern.

## Offen

- Musterkurs `m-griechisches-geschenk` ist die nächste Scheibe, danach KA.3, die Durchsicht am Brett per Link `#kurs=<id>&zug=<nr>`, auch bei 412×790. `e-london` baut seit 30.12. 01:15 die Spur kb.

## Nächster Schritt

Musterkurs `kurse/m-griechisches-geschenk.json` aus `kurse/plan/muster.json`, wie in ka-muster1 bestellt:
- Paar london-ja/london-nein, je mindestens drei `geht` und drei `gehtNicht` aus mindestens drei Eröffnungen.
- In `gehtNicht` zuerst den Zug zeigen, den der Lernende im Kopf hat (Sg5+), mit Pfeil. Dazu, warum er scheitert: Lxg5, weil Le7 g5 deckt und kein h-Bauer zurückschlägt. Mit Stockfish prüfen und als E kennzeichnen. Erst danach kommt die ehrliche Bilanz mit Wert.
- Belegte Partie, Merkspruch in `kurse/merksprueche.json`, gemischte Übung.

Danach KA.3: Durchsicht am Brett für die vier Kurse, auch bei 412×790.
