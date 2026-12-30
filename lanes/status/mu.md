# Spur mu – 30.12.2026

## Stand

Diese Runde hatte eine Scheibe: `m-f7-f2` vollständig. Es ist vorgezogen laut Integratorantwort `mu-vorrang2` (05:07), die den älteren Plan „viertes Gabel-geht“ überholt. MU.3–MU.5 bleiben offen, TASKS.md ist unverändert.

- geht (3):
  - `f7-laeuferspiel`: Schäfermatt Qxf7#.
  - `f7-philidor-legall`: Legalls Matt Bxf7+ Ke7 Nd5#.
  - `f7-zweispringer-h6`: Italienisch/Zweispringer, 4…h6 Nxf7 Qe7 Nxh8, +7,16.
- gehtNicht (2), je ein versetzter Stein mit gleichem Inventar:
  - `f7-laeuferspiel-nh6`: fehlt `deckung`, der Springer auf h6 deckt f7. Qxf7+ Nxf7, −10,45, besser Nc3.
  - `f7-zweispringer-bb5`: fehlt `angreifer`, der Läufer auf b5 stützt den Springer auf f7 nicht. Nxf7 Kxf7, −5,25, besser Nf3.
- `MUSTER3['m-f7-f2']`:
  - motiv: Schlag auf f7/f2; außer dem König deckt kein Stein das Feld; ein zweiter eigener Stein greift es an.
  - `deckung`: ein anderer Verteidiger als der König.
  - `angreifer`: keine Rückendeckung.
  - Katalogbedingungen von `m-f7-f2` jetzt `deckung`/`angreifer` statt `angreifer`/`flucht`.
- Test für den Rang: Vorgezogene Muster (`m-zugzwang`, `m-f7-f2`) sind von der Lückenprüfung ausgenommen.
- Partiebezug: `m-f7-f2` gehört zur Familie Königsangriff. Deren Beleg ist schon Lasker–Bauer 1889 (Pilot), deshalb keine neue Partie.
- Rechnung unter `/tmp/mu-f7/t26`. Neue Cachedateien liegen in `$HOME/.local/share/schachcoach/kurse/muster/mu3/t26`. Suchskripte: `/tmp/mu-f7/suche.mjs`, `/tmp/mu-f7/paar.mjs`.

## Prüfung

- `node --test tests/*.test.mjs`: 1783 bestanden, 0 fehlgeschlagen.
- `node tools/check.mjs`: Exit 0; 144 Lektionen, drei bekannte Hinweise.

## Übergabe

- f7/f2 in 21e8a767 (vormals 2cbafe0b), Statusbericht in 3e8fc686.
- `ready` = 3e8fc686 (mu-vorrang3: einzeln committen und ready setzen). Gate dort grün: 1841/1841, check ok.

## Nächster Schritt

Runde 05:40: Gate auf 3e8fc686 grün (1841/1841, check ok), `ready` = 3e8fc686 (f7/f2), wie mu-vorrang3 verlangt. Keine weitere Scheibe, damit f7/f2 vor ka's 07:30 auf main kommt.

`m-zugzwang` vollständig machen (mu-vorrang2/3):
- **Drei geht, zwei gehtNicht**, je aus `e-caro-kann`, `e-slawisch`, `e-spanisch` (Test verlangt `aus ∈ in`, drei verschiedene). Spanisch hat keine Linie in linien.json: Präfix aus `e-spanisch.hauptfolge` in kurse/plan/eroeffnungen.json, dann Engine-Selbstspiel. Caro: carokl/caroabt als `e-caro-kann`.
- **gehtNicht deckt beide Bedingungen ab:** `tempo` (Verteidiger hat einen freien Bauernzug) und `vollstaendig` (Verteidiger hat einen haltenden Wartezug ohne Bauern, etwa einen Königszug).
- **Paar = eine geänderte Zugentscheidung nahe dem Ende von s** (etwa der letzte Bauernzug …h5 statt …h6), gleiches Inventar, genau zwei Felder anders, gleiches m.
- **gehtNicht verliert echt:** m fällt eine Ergebnisklasse (Gewinn→Remis oder Remis→Verlust), `besser` hält sie. Beim Suchen gleich so filtern.
- **Urteil aus der Tablebase**, offline prüfbar: Projektionen wie `projektion` in tools/kurs-tb.mjs (url, stand, sha256, volle Zugliste) in der Stellung speichern. Prüfen: vor m ist m bester Zug (geht) bzw. schlechter als besser (gehtNicht); nach m Verteidiger am Zug verloren, Zugliste = legale Züge (`vollstaendig`); dieselbe Stellung mit Zugrecht beim Angreifer (Nullzug) für den Verteidiger nicht verloren (eigentlicher Zugzwangbeweis). Folge kurz (bis ≤ 3), jede Verteidigerantwort unter den Tablebase-besten.
- **Abfragen sparen:** Suche mit Stockfish (Nullzugvergleich), nur Finalisten an die Tablebase (etwa vier je Stellung), erst `Tablebase({offline:true})`, dann ein kurzer Lauf unter `flock ~/.local/share/schachcoach/kurse/tb/netz.lock`.
- Format: Stockfish-`rechnung` zusätzlich behalten, wenn möglich; sonst vorher fremde Leser von `rechnung.motor`/`rechnung.vorher` suchen und unter `wiring` melden.

Danach `ready`, dann `mu-gabel1` (viertes Gabel-geht nur anhängen), dann MU.3 nach Rang (`m-bauernhebel`), dann `mu-patt1`.
