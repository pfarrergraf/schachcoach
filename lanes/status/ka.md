# Spur KA – Meisterkurse: Pilot

## Stand 30.12. (Musterkurs, ready 43844b5b)

**Musterkurs `m-griechisches-geschenk` fertig** (ka-muster1). `kurs-pruef` meldet „gut“: 30 Schritte und 3 Fragen. Es bleiben nur drei Hinweise, `in: Kurs e-london/e-colle/e-alapin gibt es nicht`. Deshalb bleibt der Kurs `entwurf`, bis diese Kurse existieren. Test: `tests/kurse-pilot-muster.test.mjs`.

- **Stellen:** 6 `geht` und 8 `gehtNicht` aus der Liste von mu, aus vier Eröffnungen (e-london, Französisch, e-colle, e-alapin). `fen`, `m`, `fehlt` und `besser` sind wie in der Liste. `folge` sind die ersten zehn Halbzüge der Rechnung nach dem Opfer. Jedes `warum` ist neu als Satz für den Lernenden geschrieben. Der Test prüft, dass jedes `geht` laut Liste mit mindestens +200 bewertet ist und jedes `gehtNicht` negativ.
- **Film:**
  1. london-ja: Frage Lxh7+ (Karte), Kxh7, Frage Sg5+ (Karte, laut Stockfish der einzige Zug). Danach Kg6 als zäheste Antwort, bis zur Springergabel Sf7+ und Sxd8.
  2. Abweichung „Nimmt Schwarz den Springer“: Lxg5?? hxg5+. Der Bauer h4 öffnet die h-Linie mit Schach, es folgt Matt. Das ist der Unterschied zu h3.
  3. Abweichung „Zurück nach g8“: Kg8?? Dh5.
  4. london-nein: Zuerst kommt Lxh7+?? Kxh7 Sg5+? mit Pfeilen f3g5 und d1h5, dann Lxg5 mit rotem Pfeil e7g5. Alle Züge tragen E. Danach folgt die Bilanz: vorher +0,5, nach Kxh7 etwa −5 (auch mit Dc2+), nach Lxg5 etwa −7,6. Besser ist die kurze Rochade.
  5. Französisch, Läufer e7: Frage h4 (Karte). Der verlockende Fehler Lxh7+ wird mit Kxh7 Sg5+ Lxg5 widerlegt.
  6. Vertiefung (1800): Lasker gegen Bauer, Amsterdam 1889, Halbzüge 29 bis 45 der belegten Partie (M). Sie ist als Verwandter des Musters eingeordnet: zwei Läufer, kein Springer.
- **Merkspruch:** „Erst g5 prüfen, dann h7 nehmen.“ Damit stehen 4 von 5 Sprüchen in `kurse/merksprueche.json`; den fünften (e-london) trägt kb ein.
- **Gemischte Übung:** Sie ist `Ku.mischung(K)` über geht und gehtNicht, `ueben` bleibt leer. Der Test prüft, dass alle 14 Stellen vorkommen und nie zweimal hintereinander dieselbe Eröffnung. Die App ruft `mischung` noch nicht auf (siehe Wiring).
- **Werte:** `node tools/kurs-pruef.mjs m-griechisches-geschenk --wert` mit `STOCKFISH=~/.local/bin/stockfish`, `KURS_SEKUNDEN=5` und nice 15. 52 Stellungen.
- **Nach dem Gegenlesen (43844b5b):** Nach h5+ hat der König drei Felder. Kf5 und Kf6 laufen laut Stockfish ins Matt, das sagt jetzt der Text. In der Lasker-Partie steht „Bauer gab die Dame“, denn auch Lh4 war möglich. Die `sonst`-Texte sagen nicht mehr „solide“, weil sie auch auf grobe Fehler antworten. Die Bedingung `dame` hat keinen Pfeil mehr, denn bei alapin-dame-nein steht die Dame auf b3.
- **Gate:** `node --test tests/*.test.mjs` 1691 von 1691 grün, `node tools/check.mjs` grün (drei alte Hinweise).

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

- KA.3: Durchsicht am Brett per Link `#kurs=<id>&zug=<nr>` für n-turmmatt, n-schluesselfelder, n-lucena und m-griechisches-geschenk, bei 390×800, 412×790 und 1280×800. `e-london` baut seit 30.12. 01:15 die Spur kb.

## Nächster Schritt

KA.3: Durchsicht am Brett. Testserver auf Port 8997, Playwright. Für jeden der vier Kurse jede Frage einmal richtig und einmal mit dem verlockenden Fehler beantworten. Bilder in den Status, Schwächen des Werkzeugs unter `wiring` (für KU, KF). Danach `ready`, dann KA.3 in TASKS.md abhaken.
