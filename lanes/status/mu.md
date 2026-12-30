# Spur MU – Stand nach m-zwischenzug (30.12.)

## Ergebnis dieser Runde

`m-zwischenzug` (Rang 7) vollständig, Commits f127e108 und 8347e563:

- Neues Brettprädikat `zwischenzug(c, zug)` in `tools/kurs-muster.mjs`: Der Gegner hat eben auf X geschlagen, die Rücknahme auf X wäre legal, stattdessen kommt ein anderer Zug mit Schach oder Angriff auf ein lohnendes Ziel (`ziele`). Braucht die Zugfolge im Verlauf.
- geht (je T26/MultiPV 3, Verlust 0): `zwischen-slawisch` (Rxc8+ Nf8 Qxb3, Matt in 9), `zwischen-caro-vorstoss` (Schwarz Nxd4+ Nxd4 Nxc5, −4,22), `zwischen-caro-kann` (Schwarz Rxe2+ Kxe2 Bxf4, −10,20). Jede Folge endet mit dem Rückschlag auf dem ursprünglichen Schlagfeld (Test).
- gehtNicht: `zwischen-slawisch-ke7` (fehlt `tempo`: König e7 statt g8, Rxc8 ist kein Schach, Qd1#) und `zwischen-caro-vorstoss-be3` (fehlt `rueckkehr`: Läufer e3 statt d2 deckt d4, Bxd4; der Turm kommt auf c5 zurück, verloren ist der Springer für einen Bauern). Beide Einzelsteinpaare mit gleichem Inventar; Bedingungen = Katalogschlüssel `tempo`/`rueckkehr`, unverändert.
- `in` von m-zwischenzug um `e-caro-vorstoss` ergänzt (automatisch aus den Stellungen).

## Vollständige Stellungsreihen in Rangfolge

| Rang | Muster | geht | gehtNicht | Beleg |
| ---: | --- | ---: | ---: | --- |
| 1 | m-gabel | 4 | 2 | Stockfish |
| 2 | m-grundreihe | 4 | 2 | Stockfish |
| 3 | m-ueberlastung | 4 | 2 | Stockfish |
| 4 | m-abzug | 3 | 2 | Stockfish |
| 5 | m-ablenkung | 3 | 2 | Stockfish |
| 6 | m-bauernhebel | 3 | 2 | Stockfish |
| 7 | m-zwischenzug | 3 | 2 | Stockfish |
| 11 | m-f7-f2 | 3 | 2 | Stockfish |
| 26 | m-griechisches-geschenk | 6 | 8 | Stockfish |
| 31 | m-zugzwang | 3 | 2 | Stockfish und Tablebase |

Zehn Stellungsreihen, 62 Stellungen (36 geht, 26 gehtNicht).

## Offene Stellungsreihen in Rangfolge

Rang 8 `m-koenig-im-zentrum`, 9 `m-freibauer`, 10 `m-spiess`, 12 `m-hinlenkung`, 13 `m-springervorposten`, 14 `m-doppelschach`, 15 `m-dauerschach`, 16 `m-fesselung-e-linie`, 17 `m-turm-siebte`, 18 `m-ungleiche-rochaden`, 19 `m-offene-linie`, 20 `m-laeuferpaar`, 21 `m-schlechter-laeufer`, 22 `m-offene-h-linie`, 23 `m-isolierter-damenbauer`, 24 `m-schwache-felderfarbe`, 25 `m-opfer-e6-f7`, 27 `m-rueckstaendiger-bauer`, 28 `m-blockade`, 29 `m-ersticktes-matt`, 30 `m-minoritaetsangriff`, 32 `m-patt`, 33 `m-festung`, 34 `m-unterverwandlung`.

## Weitere offene Abnahmen

- MU.4: nur der Pilot hat einen Partiebezug (eine Quelle); der Zweiquellen-Beleg fehlt überall.
- MU.3/MU.5 bleiben offen; keine TASKS-Häkchen.

## Gate

- `node --test tests/*.test.mjs`: 1920 bestanden, 0 Fehler (ein Lauf davor: Zeitgrenze in `kg-warnung` unter Last, einzeln und im Wiederholungslauf grün).
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise.
- `node tools/kurs-muster.mjs --check`: aktuell (34 Muster).

Suchwerkzeuge und Kandidaten (nicht im Repo): `~/.local/share/schachcoach/kurse/muster/mu3/hebel*.mjs`, `zw*.mjs`, `lauf-zw.mjs`, `/tmp/schachcoach-kurse/muster/hebel/`. T26-Cache: `~/.local/share/schachcoach/kurse/muster/mu3/t26`.

## Nächster Schritt

MU.3 weiter nach Rang: `m-koenig-im-zentrum` (Rang 8), danach `m-freibauer` (9), `m-spiess` (10). Je drei geht und zwei gehtNicht als Einzelsteinpaare mit gleichem Inventar, T26/MultiPV 3, Folge bis zum Motivgewinn. Vorlage: `zw.mjs` (Kandidaten aus linien.json + eroeffnungen.json), `zw-paar.mjs` (Einzelsteinpaare), `zw-pv.mjs` (flache PV-Probe), `lauf-zw.mjs` (STELLEN3 filtern), dann `--uebernehmen3 <ordner>/muster3.json`. Für König im Zentrum braucht es ein Brettprädikat (König auf e1/e8 bzw. d/e-Linie ohne Rochaderecht, offene Linie davor) und einen MUSTER3-Eintrag; Katalogschlüssel der Bedingungen zuerst lesen.
