# Spur kn – KN.6: gedeckter Freibauer, Läuferspieß, Turm gegen Bauer (Rang 21 bis 23)

## Ergebnis

Drei weitere Serien-Endspiele; jetzt 23. Alle gegen die Tablebase belegt,
Folge gegen längste Gegenwehr bis zum Matt.

| Kennung | Rang | Bis Umwandlung | Danach bis Matt | Fehler | Belegte Stellungen |
| --- | ---: | ---: | ---: | --- | ---: |
| n-gedeckter-freibauer | 21 | 39 | 12 | Kc4 verliert (h3, h2, h1=D) | 314 |
| n-laeuferspiess-turm | 22 | 33 (c8=D#) | – | Kf4 hält nur remis | 230 |
| n-turm-bauer | 23 | 41 (Matt, keine Umwandlung) | – | Tb1 hält nur remis | 310 |

- **n-gedeckter-freibauer: neue Startstellung** 8/8/3k4/3Pp3/4P2p/3K4/8/8 w
  (Matt in 51 Halbzügen). Die alte Stellung 8/5k2/8/3Pp3/3KP3/8/8/8 w hatte
  den weißen König im Schach durch e5; jeder Zug gewann, Kxe5 nahm die Idee
  vorweg, es gab keinen Fehlzug. Jetzt deckt e4 den Freibauern d5, der
  schwarze König bleibt gebunden; nur Ke2 und Ke3 gewinnen (Weiß holt den
  h-Bauern: Ke3 Ke7 Kf3 h3 Kg3 h2 Kxh2 …). Kc4 (den Freibauern stützen)
  verliert. Kein Kurs, kein endspiele.js-Eintrag betroffen (nicht `vorhanden`).
  Zwei verworfene Versuche (Tablebase remis): c4/d5 gegen g5/h5 bzw. g6/h5
  (Schwarz greift c4 an) und d5/e4 gegen e5/h5 (h-Bauer zu weit).
- n-laeuferspiess-turm: Lb2+ Ke6 Lxh8, der c-Bauer läuft bis c8=D#.
- n-turm-bauer (Stellung unverändert, `vorhanden: turm-bauer`): Tf5 sperrt die
  fünfte Reihe; Tb1 hinter den Bauern hält nur remis. Passt zu den Tipps in
  endspiele.js.

Werkzeug, zwei kleine Berichtigungen in `serie()`:
- Ist die Umwandlung selbst Matt, heißt das Ende `matt`, ohne leeres
  `bisMatt` (Läuferspieß).
- Ein `bisMatt` aus einem früheren Lauf bleibt nicht stehen, wenn die neue
  Folge keines hat. Das betrifft außerdem **n-halten**: dort stand ein leeres
  `bisMatt: []`, das jetzt fehlt. Damit hat n-halten einen neuen
  Ablage-Namen (serie/n-halten.ec130018.json, schon geschrieben; der alte
  bleibt liegen). ke prüft nur `bisMatt?.length`, also unverändert.

## Prüfung

- 207 neue Tablebase-Abfragen, alle unter flock netz.lock nacheinander;
  der erste Lauf wurde nach 10 Minuten vom Zeitlimit beendet und aus dem
  Zwischenspeicher fortgesetzt.
- Zwei Offline-Läufe: 0 Abfragen, endspiele.json bytegleich (193660 Bytes).
  Geändert gegenüber main nur n-halten (s. o.) und die drei neuen Einträge.
- Eigene Tests (kurs-plan-n-tb, kurs-plan-n): 89 von 89 bestanden.
- Gate: node --test tests/*.test.mjs 1912 Tests, 1908 bestanden, 0 Fehler,
  4 übersprungen (ke, Paket B, wie bisher); node tools/check.mjs grün.

## Größe

endspiele.json hat jetzt 193660 Bytes. Die nächsten drei Gewinn-Endspiele
überschreiten 200 KB. Remis-Einträge sind kurz (etwa 0,6 KB). Entscheidung
offen (wiring): bisMatt/vergleich in die Ablage verlagern?

## Nächster Schritt

Nach dem Merge Antwortdatei lesen (Größe!). Dann KN.6 nach Rang:
n-ungleiche-laeufer (24, remis, vorhanden), n-bauernhebel (25),
n-randbauer (26, remis, vorhanden), n-turm-abtausch-freibauer (27).
Ohne Antwort zur Größe zuerst die zwei Remis-Einträge 24 und 26.
Abfragen nur unter flock; Läufe mit langem Zeitlimit im Hintergrund.
Paket 5 (121 bis 160) bleibt liegen.

Stand: 30.12.2026, rund 09:00 Uhr; Konto c3 (claude).
