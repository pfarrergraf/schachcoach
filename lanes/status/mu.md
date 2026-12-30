# Spur MU – Stand nach m-bauernhebel (30.12., Arbeitsfreigabe mu-weiter1 06:53)

## Ergebnis dieser Runde

`m-bauernhebel` (Rang 6) hat jetzt eine vollständige Stellungsreihe: drei geht, zwei gehtNicht, Stockfish Tiefe 26, MultiPV 3, Werte aus Weißsicht. Alle bisherigen Reihen, Kennungen und Rechnungen sind unverändert (JSON-Vergleich vor der Übernahme: nur m-bauernhebel geändert).

Prüfbare Bedingungen in `tools/kurs-muster.mjs`:

- `hebel(c, zug)`: Bauer schlägt einen Bauern oder greift nach dem Zug einen gegnerischen Bauern an. Ein Bauer, der eine Figur schlägt, ist kein Hebel.
- `hebellinie(c, zug)`: eigene Linienfigur sieht durch das geräumte Ausgangsfeld hindurch.
- motiv = Hebel und mindestens eine geöffnete eigene Linie.
- fehlt `oeffnung`: Hebel ohne eigene Linie (am Brett). fehlt `ruecknahme`: Linie offen, aber der beste Gegenzug schlägt den Hebelbauern (am Brett und als bester Gegenzug). Beide Brettbedingungen schließen einander aus; der Vertauschungstest scheitert.

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| hebel-spanisch | geht | e-spanisch | d5 (Schwarz) | -4,73 | 0 | – | – |
| hebel-caro-vorstoss | geht | e-caro-vorstoss | dxc5 | 5,02 | 0 | – | – |
| hebel-slawisch | geht | e-slawisch | dxe5 | 4,02 | 0 | – | – |
| hebel-spanisch-nh6 | geht nicht | e-spanisch | d5 | -0,11 | 3,18 | ruecknahme | Nxg4 |
| hebel-caro-vorstoss-bh6 | geht nicht | e-caro-vorstoss | dxc5 | -2,88 | 3,67 | oeffnung | Be3 |

Folgen enden beim Motivgewinn: d5 exd5 Bxg4 (Läufer über die geöffnete Diagonale, fesselt f3), dxc5 a6 c3 (Läufer e3 hält c5), dxe5 Ne4 Qxd5 (Dame über die d-Linie).

Einschränkung: Das oeffnung-Gegenbeispiel verliert hauptsächlich, weil der Läufer auf h6 hängt (gleiche Form wie abzug-caro-vorstoss-bg5). Eine automatische Paarsuche über rund 450 Kandidaten fand keine Einzelstein-Paare, in denen der Hebel ohne hängende Figur mindestens 1,50 verliert. Für Strukturmuster passt die taktische Schwelle schlecht; „Plan trägt / trägt nicht“ (TASKS MU.3) wäre dort die bessere Form, ist aber noch nicht gebaut.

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

Rang 7 `m-zwischenzug`, 8 `m-koenig-im-zentrum`, 9 `m-freibauer`, 10 `m-spiess`, 12 `m-hinlenkung`, 13 `m-springervorposten`, 14 `m-doppelschach`, 15 `m-dauerschach`, 16 `m-fesselung-e-linie`, 17 `m-turm-siebte`, 18 `m-ungleiche-rochaden`, 19 `m-offene-linie`, 20 `m-laeuferpaar`, 21 `m-schlechter-laeufer`, 22 `m-offene-h-linie`, 23 `m-isolierter-damenbauer`, 24 `m-schwache-felderfarbe`, 25 `m-opfer-e6-f7`, 27 `m-rueckstaendiger-bauer`, 28 `m-blockade`, 29 `m-ersticktes-matt`, 30 `m-minoritaetsangriff`, 32 `m-festung`.

## Weitere offene Abnahmen

- mu-patt1: Patt als Rettung und Unterverwandlung fehlen im Katalog; Häufigkeit des griechischen Geschenks überprüfen. Keine manuelle Rangkorrektur.
- MU.4: nur der Pilot hat einen Partiebezug (eine Quelle); der Zweiquellen-Beleg fehlt überall.
- MU.3/MU.5 bleiben offen; keine TASKS-Häkchen.

## Gate

Nach Rebase auf main (7d508a3a):

- `node --test tests/*.test.mjs`: 1902 Tests, 1898 bestanden, 0 Fehler (Rest übersprungen).
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise.
- `node tools/kurs-muster.mjs --check`: aktuell.

Vor dem Rebase schlug KN.6 n-fern fehl: Die externe Ablage `~/.local/share/schachcoach/kurse/tb/serie/n-fern.json` (07:38) passte schon zur neuen n-fern-Fassung auf main (397dd1b1, 07:44). Nach dem Rebase grün; keine mu-Ursache.

Suchwerkzeuge und Kandidaten (nicht im Repo): `~/.local/share/schachcoach/kurse/muster/mu3/hebel*.mjs`, `/tmp/schachcoach-kurse/muster/hebel/`. T26-Cache: `~/.local/share/schachcoach/kurse/muster/mu3/t26`.

## Nächster Schritt

mu-patt1 (Integrator 02:22, freigegeben mit mu-weiter1 06:53): (1) „Patt als Rettung“ und „Unterverwandlung“ als MU.1-Katalogeinträge aufnehmen (Erkennungszeichen, Bedingungen, wann es nicht geht, Rang aus der Formel); kn braucht die Kennungen für Endspiele. (2) Prüfen, ob die Häufigkeit von m-griechisches-geschenk zu eng gezählt wird (nur Lxh7+ statt aller Stellungen, in denen das Opfer zu prüfen ist); bleibt Rang 26, einen Satz Begründung in docs. Nichts von Hand hochsetzen. Danach MU.3 weiter mit m-zwischenzug (Rang 7).
