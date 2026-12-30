# Spur KA – Meisterkurse: Pilot

## Stand 30.12.

**KA.2 fertig: drei Endspielkurse.** Die Dateien `kurse/n-turmmatt.json`, `kurse/n-schluesselfelder.json` und `kurse/n-lucena.json` liegen samt `.wert.json` vor. Dazu kommt `kurse/merksprueche.json` mit drei von fünf Sprüchen. Test: `tests/kurse-pilot.test.mjs`.

| Kurs | Stufe | Schritte | Fragen | Ende | Herkunft |
|---|---|---:|---:|---|---|
| n-turmmatt | 1400 | 20 | 4 | Matt (Ra6#), KN-Folge mit zähester Verteidigung | alles T |
| n-schluesselfelder | 1400 | 18 | 4 | Umwandlung e8=Q, KN-Folge | alles T |
| n-lucena | 1600 | 20 | 3 | Umwandlung b8=Q nach der Brücke Rb4 | T bis 4…Rb2+, ab 5.Kc6 E (Brücke mit Schachs liegt nicht in der Liste) |

- **Werte:** Sie stammen aus den Tablebase-Tabellen von KN. Seit kn d6213e8 liegen die vollen Tabellen nicht mehr in `kurse/plan/endspiele.json`, sondern in der Ablage außerhalb des Repos (`~/.local/share/schachcoach/kurse/tb/<id>.json`, erzeugt mit `node tools/kurs-tb.mjs --pilot`). Der Pilot-Test liest sie dort; fehlt die Ablage, überspringt er die drei Tablebase-Tests (Werte, Fragen, Herkunft T) statt rot zu werden. Die Tabellen rechnen aus Sicht der Seite am Zug, die Werte sind auf die Sicht von Weiß umgerechnet.
- **Fragen:** Der Test verlangt, dass der gesuchte Zug und jeder `ok`-Zug gewinnen und kein `w`-Zug gewinnt. Bei voller Zugliste der Tablebase gilt zusätzlich: Sagt `sonst` „gewinnt noch“, gewinnt jeder übrige Zug wirklich; sonst steht jeder gewinnende Zug in `ok`.
- **Verlockende Fehler mit Widerlegung** (alle aus Tablebase oder Stockfish):
  - Turmmatt: Rd4+/Rc4/Re4?? (Turm hängt), Ka6 und Rb7 (Patt).
  - Schlüsselfelder: e3/e4 zu früh, Ke3? ohne Opposition, e4? statt e3 (kein Wartezug).
  - Lucena: Ra1 (Turmtausch), der Turm neben dem König, und an der Brücke Kc5/Kc4/Ka5/Ka4?, die die b-Linie öffnen, worauf Rxb7 remis hält.
- **Lucena:** Der Hauptfilm ist die Lehrfolge mit der Brücke: Rd1+ Ke7 Rd4 Ke6 Kc7 Rc2+ Kb6 Rb2+ Kc6 Rc2+ Kb5 Rb2+ Rb4. Die DTM-zäheste Verteidigung 4…Rf2 läuft als zweite Linie (`art:'abweichung'`) bis Rxb7 Kxb7, also Turm gegen König.
  - **Lücke:** Den Versuch ohne Brücke behauptet der Kurs nicht als Fehler. Nach Rd1+ Ke7 gewinnen auch Kc7 und Kc8 laut Tablebase noch; sie stehen ehrlich als `ok` drin. Verlockende Fehler von kn fehlen noch und kommen später.
- **Texte aus `endspiele.js`:** Titel und Stellung stimmen überein (Test). Die Tipps sind als Tipp der Fragen übernommen, der Schlüsselfelder-Satz wörtlich.
- **Muster:** Schlüsselfelder verweist bei der Opposition auf `m-zugzwang`. Das ergibt einen Hinweis, bis es den Musterkurs gibt.
- **Merksprüche:**
  - n-turmmatt: „Turm sperrt, König drückt: Reihe für Reihe an den Rand.“
  - n-schluesselfelder: „Der König geht voran, der Bauer kommt nach.“
  - n-lucena: „Erst Schach, dann Brücke: Der Turm baut deinem König den Weg.“
- **Gate-Reparatur 30.12.:** Das volle Gate auf f27948b756 war rot, weil der Pilot-Test noch das alte Feld `stellungen` der Liste las. Behoben in 417051f. Der Lucena-Übungsbaum ist wie die neue Liste (167 statt 137 Stellungen).
- **Gate:** `node --test tests/*.test.mjs` mit 1650 von 1650 grün und `node tools/check.mjs` grün (drei alte Hinweise), beide im Worktree. Dazu `kurs-pruef` je Kurs: gut.

## Offen

- KA.3 (Durchsicht am Brett) wartet auf den Abspieler KU.2 und den Einbau KU.3.
- Musterkurs `m-griechisches-geschenk` und KA.1 `e-london` kommen in den nächsten Scheiben.

## Nächster Schritt

(30.12.: Gate-Rot auf cd51e5881a behoben: n-lucena Teil „Die zäheste Verteidigung“ startet über `fen` statt relativem `s`, weil tools/stufen.mjs `s` ab der Grundstellung spielt. kg-gegner-Zeitüberschreitung 1003 ms war Last auf der Gate-Maschine, lokal grün.)

Zuerst die Endspiele nacharbeiten. Das sind die drei Punkte aus der Integrator-Lesung vom 30.12. um 00:50: Kc5 im Turmmatt, aufgabennennende Fragen statt „Was spielst du?“ und die Begründung für Kc6 in der Lucena-Verteidigung. Dazu kommt der neue Lucena-Lehrweg der Liste (1.Td1+ Ke7 2.Td4 Ta1 … 7.Tb4) samt dem Fehlzug 6.b8=D? Txb8 von kn. Danach folgt der Musterkurs `kurse/m-griechisches-geschenk.json` aus `kurse/plan/muster.json` (Paar london-ja/london-nein, je mindestens drei `geht` und `gehtNicht` aus mindestens drei Eröffnungen, belegte Partie, Merkspruch), dann `e-london`.
