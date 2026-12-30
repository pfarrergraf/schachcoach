# Spur kn – KN.6, drittes Serienpaket

## Ergebnis

Bereit: b80bf1dc. Neu: `n-philidor`, `n-vancura`, `n-kurze-seite`,
`n-falscher-laeufer` (Remis, Lernseite Schwarz). Damit 9 der 10 Endspiele
aus der Vorgabe des Integrators vom 30.12. 04:10; insgesamt 14 Serien-Endspiele.
`n-dame-gegen-bauer-siebte` gibt es in `endspiele.json` nicht; nach Rang
nächste offene Kennung ist `n-bauernrennen` (Rang 8).

Startstellungen unverändert (alle vier haben verlorene Züge für Schwarz).
Neu im Werkzeug: `SERIENGEGNER` gibt die Lehrbuchversuche des Angreifers vor,
je Stellung fest, so dass die Folge in eine echte Zugwiederholung mündet
(beim falschen Läufer ins Patt nach Kh6) statt den Bauern herzugeben.
- Philidor: Ta6 e6 Ta1 Kd6 Td1+ Ke5 Te1+ …; Fehler Th3 (Tausch), Ta8 nach e6, Kf8 statt Td1+.
- Vancura: Kh7 Kc5 Tf5+ Kb6 Tf6+ Kb7 Tf7+ Kb8 Tf8+ Kc7 …; Fehler Kf7, Tf1, Kg7 (wartet statt Schach).
- Kurze Seite: Kf8 Ta8+ Kg7 Ke7 Tb7+ Kd6 Tb6+ Kd7 …; Fehler Kd8 (lange Seite), Te1.
- Falscher Läufer: Ke7 h5 Kf7 h6 Kg8 Kg5 Kh8 Kg6 Kg8 h7+ Kh8 Kh6 patt; Fehler Kf6, Kf7.

## Prüfung

- Eigene Tests (`kurs-plan-n-tb`, `kurs-plan-n`, `kurse-pilot`, `kurse`): 92 bestanden, 0 Fehler,
  0 übersprungen (mit externer Ablage). Volle Suite nicht gefahren (Integrator 30.12. 00:12).
- `node tools/check.mjs`: alles in Ordnung (3 vorhandene Hinweise), 144 Lektionen.
- `--serie` unter der Netzsperre: 34 neue Abfragen (Erkundung vorher 484 außerhalb des Repos);
  `--serie --offline` zweimal: 0 Abfragen, bytegleich; die zehn älteren Einträge unverändert.
- 2308 eindeutige belegte Stellungen; `endspiele.json` 179567 Bytes.

## Nächster Schritt

KN.6: als zehntes `n-bauernrennen` (Rang 8, `7k/8/8/P6p/8/8/8/K7 w`, Gewinn).
Danach ready und anhalten mit waits_on „Integrator: x1 sparen“.
