# Spur KA – Meisterkurse: Pilot

## Stand 30.12.

**KA.2 fertig: drei Endspielkurse.** Die Dateien `kurse/n-turmmatt.json`, `kurse/n-schluesselfelder.json` und `kurse/n-lucena.json` liegen samt `.wert.json` vor. Dazu kommt `kurse/merksprueche.json` mit drei von fünf Sprüchen. Test: `tests/kurse-pilot.test.mjs`.

| Kurs | Stufe | Schritte | Fragen | Ende | Herkunft |
|---|---|---:|---:|---|---|
| n-turmmatt | 1400 | 20 | 4 | Matt (Ra6#), KN-Folge mit zähester Verteidigung | alles T |
| n-schluesselfelder | 1400 | 18 | 4 | Umwandlung e8=Q, KN-Folge | alles T |
| n-lucena | 1600 | 20 | 3 | Umwandlung b8=Q nach der Brücke Rb4 | T bis 4…Rb2+, ab 5.Kc6 E (Brücke mit Schachs liegt nicht in der Liste) |

- **Werte:** Sie stammen aus den Tablebase-Daten von KN (`kurse/plan/endspiele.json`, `stellungen` samt Zuglisten). Die Liste rechnet aus Sicht der Seite am Zug, die Werte sind auf die Sicht von Weiß umgerechnet. Nur die 14 Lucena-Stellungen der Brücke mit Schachs fehlen in der Liste. Sie sind mit Stockfish gerechnet (`kurs-pruef --wert`, 20 s je Stellung, Matt gefunden, die Remiszüge 0,00), und die Züge dorthin tragen `E`. Erzeugt hat die Werte ein Skript außerhalb des Repos: `~/.local/share/schachcoach/kurse/ka/` (`gen.mjs` + `quelle.mjs` schreiben die Kurse, `wert.mjs` die Tablebase-Werte). Der Test prüft jeden `tb`-Wert gegen die Liste. Ein Halbzug mit Herkunft `T` muss aus einer Stellung kommen, deren Zugliste ihn enthält (Test). Deshalb tragen 5…Rc2+ und 6…Rb2+ jetzt `E`. Die Quellentexte sind für Zuschauer geschrieben, ohne Spur und ohne Pfad.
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
- **Gate:** `node --test tests/*.test.mjs` mit 1602 von 1602 grün und `node tools/check.mjs` grün (drei alte Hinweise), beide im Worktree. Dazu `kurs-pruef` je Kurs: gut.

## Offen

- KA.3 (Durchsicht am Brett) wartet auf den Abspieler KU.2 und den Einbau KU.3.
- Musterkurs `m-griechisches-geschenk` und KA.1 `e-london` kommen in den nächsten Scheiben.

## Nächster Schritt

Musterkurs `kurse/m-griechisches-geschenk.json` aus `kurse/plan/muster.json` (Eintrag m-griechisches-geschenk, zehn gerechnete Stellungen, Paar london-ja/london-nein). Er braucht Erkennungszeichen, Bedingungen, je mindestens drei `geht` und `gehtNicht` aus mindestens drei Eröffnungen, eine belegte Partie, eine gemischte Übung und einen Merkspruch in `kurse/merksprueche.json`. Danach den Pilot-Test erweitern und `ready` setzen. Dann folgt `e-london`.
