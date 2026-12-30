# Spur kn – KN.6: n-fern neu (Vorrang kn-fern1) und drei Turmmotive

## Ergebnis

n-fern steht auf der neuen Startstellung 8/8/3k2p1/8/P3K1P1/8/8/8 w
(Tablebase: Gewinn, Matt in 29). Dazu sind die drei Turmmotive aus der
Vorrunde fertig; jetzt 20 Serien-Endspiele.

| Kennung | Rang | Bis Umwandlung | Danach bis Matt | Fehler | Belegte Stellungen |
| --- | ---: | ---: | ---: | --- | ---: |
| n-fern | 9 | 17 Halbzüge | 14 Halbzüge | Kf4 hält nur remis (Nebenweg) | 328 |
| n-turm-abschneiden | 17 | 25 | 28 | e6 hält nur remis | 325 |
| n-turm-siebte-reihe | 19 | 29 | 18 | Ke5 hält nur remis | 305 |
| n-turm-spiess | 20 | 33 (Matt) | – | Te5+ hält nur remis | 299 |

n-fern, Vorführfolge: a5 Kc5 Kf4 Kb5 Kg5 Kxa5 Kxg6 … g8=D, dann bis Matt.
Der a-Bauer ist Köder, Schwarz nimmt ihn, Weiß schlägt auf g6 und verwandelt
den g-Bauern. Schwarz wählt stets die längste Gegenwehr (Kxa5 ist gleich zäh).

Befund: Die neue Startstellung verzeiht früh jeden Zug. Drei Breitensuchen
(rund 740 Abfragen, alle Zugfolgen bis zum dritten weißen Zug, auch nach
1.a5 g5, 1.Kf4 g5+, 1.a5 Ke6, 1.g5 Ke6) fanden keinen einzigen weißen Zug,
der den Gewinn abgibt. Der einzige Fehlzug steht deshalb auf einem belegten
Nebenweg (vor: a5 Kc6 Kd4 Kb5 g5 Kxa5 Ke5 Kb5 Kf6 Kc6 Kxg6 Kd7 Kf5 Kd6):
Bauer g5 und König f5 gegen König d6; Kf4 lässt Ke6 zu, remis. Als
Lernkontrast eignen sich die Gegenbeispiele besser.

Gegenbeispiele im Feld `vergleich` des n-fern-Eintrags, jeder Halbzug belegt:

- 8/8/2k5/8/1P1K3p/7P/8/8 w: remis bestätigt. b5+ Kxb5 Ke4 Kc6 Kf4 Kd7 Kg4
  Ke7 Kxh4 Kf7 Kg5 Kg8 Kh6 Kh8 – Schwarz steht in der Ecke, Tablebase remis.
- 8/8/2k5/8/1P1K2p1/6P1/8/8 w: Gewinn, Matt in 37 bestätigt. b5+ Kxb5 Ke4
  Kc4 Kf4 Kd5 Kxg4 Ke6 Kg5 Kf7 Kh6 Ke6 g4 Kf7 g5 Kg8 Kg6 Kf8 Kh7 Ke7 g6 Kd6
  g7 Kc5 g8=D, längste Gegenwehr.

Belege in /home/benjamin_graf/.local/share/schachcoach/kurse/tb/serie/n-fern.json
(auch die der Gegenbeispiele). Die alte Ablage liegt als Sicherung unter
/tmp/kn-x/n-fern.alt.json.

Wichtig für ke und den Integrator: Weil serie/n-fern.json jetzt die neue
Stellung belegt, findet tests/kurse-serie-b.test.mjs die Stellungen des alten
Kurses kurse/n-fern.json nicht mehr und überspringt seine vier
Tablebase-Tests (Skip „Zusatz-Belege fehlen“), überall, auch auf main.
Rot wird nichts. Erst wenn ke n-fern neu baut, laufen sie wieder; dann
prüfen sie auch k.fen gegen endspiele.js (fern), das der Integrator
nachziehen muss (siehe wiring).

## Prüfung

- Eigene Tests (kurs-plan-n-tb, kurs-plan-n): 81 bestanden, 0 Fehler.
- Offline-Wiederholung des ganzen Serienlaufs: 0 neue Abfragen,
  endspiele.json bytegleich. Log /tmp/kn-offline.log.
- node tools/check.mjs: alles in Ordnung (3 bekannte Hinweise).
- Volles Gate node --test tests/*.test.mjs: 1894 Tests, 1890 bestanden,
  0 Fehler, 4 übersprungen (die Paket-B-Tablebase-Tests von ke, s. o.).
  Log /tmp/kn-gate-tests.log.
- 287 neue Tablebase-Abfragen im Serienlauf plus Erkundung, alles unter
  flock netz.lock, nacheinander. endspiele.json 189936 Bytes.

## Ablage nach Inhalt (kn-ablage1, bcf9aed1)

- tools/kurs-tb.mjs --serie schreibt nur noch serie/<id>.<sha8>.json
  (sha256 über JSON.stringify des Eintrags aus endspiele.json); serieName und
  serieDatei exportiert. Alte serie/<id>.json bleiben unberührt.
- Offline-Lauf: 0 Abfragen, endspiele.json bytegleich, 20 Dateien unter neuem
  Namen. Eigene Tests 69/69; mit leerer Ablage 23 übersprungen, Text nennt
  „20 von 20 übersprungen“.
- Gate: node --test tests/*.test.mjs 1895 Tests, 0 Fehler, 4 übersprungen
  (ke, Paket B); node tools/check.mjs grün.

## Nächster Schritt

Nach Merge von bcf9aed1 Antwortdatei lesen, dann KN.6 nach Rang:
n-gedeckter-freibauer (21), n-laeuferspiess-turm (22), n-turm-bauer (23);
Abfragen nur unter flock. Paket 5 (121 bis 160) bleibt liegen.

Stand: 30.12.2026, rund 08:15 Uhr; Konto c3 (claude).
