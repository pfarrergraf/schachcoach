# Spur MU – Stand nach mu-patt1 (30.12.)

## Ergebnis dieser Runde

mu-patt1 erledigt (Commits ecc5f07d und Nachbesserung):

- Neue Katalogeinträge in MU.1-Form: `m-patt` „Patt als Rettung“ (Verteidigung, 1600, H 0,08 · V 0,45 · Ü 0,6 → Rang 32) und `m-unterverwandlung` (Umwandlung, 1800, H 0,02 · V 0,40 · Ü 0,5 → Rang 34). Je drei Bedingungen, darunter `ausweg` (wann es nicht geht). Zusatzfeld `endspiele` mit Kennungen aus `kurse/plan/endspiele.json` (Patt: n-patt-damenopfer, n-patt-turmopfer, n-matt-statt-patt; Unterverwandlung: n-turmunterverwandlung, n-springerunterverwandlung-schach, n-springerunterverwandlung-gabel). `in` nennt drei Eröffnungskennungen (keine Daten dazu, Endspiele entstehen aus jeder Eröffnung).
- Rangfolge: Ränge 1–31 unverändert; `m-festung` rückt von 32 auf 33. Katalog jetzt 34 Muster.
- Griechisches Geschenk: `zaehlung` trägt je SAN-Regel zusätzlich `gelegenheiten` (EPDs, in denen ein passender Zug legal ist, gespielt oder nicht). Bxh7+/Bxh2+ ist in 10 EPDs legal und wird in keiner gespielt (keine Besuchssumme, weil eine Partie viele solche EPDs durchläuft). `human.json` reicht dafür nicht tief genug; der geschätzte Faktor H 0,16 meint bereits jede Prüfgelegenheit. Rang 26 bleibt; Begründung steht in `docs/meisterkurse/muster.md` unter den zählbaren Teilbeobachtungen.

## Vollständige Stellungsreihen in Rangfolge

| Rang | Muster | geht | gehtNicht | Beleg |
| ---: | --- | ---: | ---: | --- |
| 1 | m-gabel | 4 | 2 | Stockfish |
| 2 | m-grundreihe | 4 | 2 | Stockfish |
| 3 | m-ueberlastung | 4 | 2 | Stockfish |
| 4 | m-abzug | 3 | 2 | Stockfish |
| 5 | m-ablenkung | 3 | 2 | Stockfish |
| 6 | m-bauernhebel | 3 | 2 | Stockfish |
| 11 | m-f7-f2 | 3 | 2 | Stockfish |
| 26 | m-griechisches-geschenk | 6 | 8 | Stockfish |
| 31 | m-zugzwang | 3 | 2 | Stockfish und Tablebase |

Neun Stellungsreihen, 57 Stellungen (33 geht, 24 gehtNicht).

## Offene Stellungsreihen in Rangfolge

Rang 7 `m-zwischenzug`, 8 `m-koenig-im-zentrum`, 9 `m-freibauer`, 10 `m-spiess`, 12 `m-hinlenkung`, 13 `m-springervorposten`, 14 `m-doppelschach`, 15 `m-dauerschach`, 16 `m-fesselung-e-linie`, 17 `m-turm-siebte`, 18 `m-ungleiche-rochaden`, 19 `m-offene-linie`, 20 `m-laeuferpaar`, 21 `m-schlechter-laeufer`, 22 `m-offene-h-linie`, 23 `m-isolierter-damenbauer`, 24 `m-schwache-felderfarbe`, 25 `m-opfer-e6-f7`, 27 `m-rueckstaendiger-bauer`, 28 `m-blockade`, 29 `m-ersticktes-matt`, 30 `m-minoritaetsangriff`, 32 `m-patt`, 33 `m-festung`, 34 `m-unterverwandlung`.

## Weitere offene Abnahmen

- MU.4: nur der Pilot hat einen Partiebezug (eine Quelle); der Zweiquellen-Beleg fehlt überall.
- MU.3/MU.5 bleiben offen; keine TASKS-Häkchen.

## Gate

- `node --test tests/*.test.mjs`: 1906 Tests, 1902 bestanden, 0 Fehler (Rest übersprungen).
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise.
- `node tools/kurs-muster.mjs --check`: aktuell (34 Muster).

Suchwerkzeuge und Kandidaten (nicht im Repo): `~/.local/share/schachcoach/kurse/muster/mu3/hebel*.mjs`, `/tmp/schachcoach-kurse/muster/hebel/`. T26-Cache: `~/.local/share/schachcoach/kurse/muster/mu3/t26`.

## Nächster Schritt

MU.3 weiter nach Rang: `m-zwischenzug` (Rang 7), drei geht und zwei gehtNicht als Einzelsteinpaare mit gleichem Inventar, Tiefe 26 / MultiPV 3, Folge bis zum Motivgewinn. Vorlage: Suchwerkzeuge `~/.local/share/schachcoach/kurse/muster/mu3/hebel*.mjs` und `lauf-hebel.mjs` (STELLEN3 filtern), dann `--uebernehmen3 <ordner>/muster3.json`. Prüfprädikat für Zwischenzug in `tools/kurs-muster.mjs` ergänzen (MUSTER3-Eintrag).
