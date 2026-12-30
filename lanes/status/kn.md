# Spur kn – KN.6, zehntes Endspiel (Bauernrennen)

## Ergebnis

Bereit: 8c732212 (auf b9249ff9). Neu: `n-bauernrennen` (Rang 8, Gewinn). Damit sind die zehn
Endspiele aus der Vorgabe des Integrators vom 30.12. 04:10 fertig
(`n-dame-gegen-bauer-siebte` fehlt in `endspiele.json`, dafür die nach Rang
nächste Kennung `n-bauernrennen`); insgesamt 15 Serien-Endspiele.

Stellung berichtigt: Mit dem Bauern auf h5 (`7k/8/8/P6p/8/8/8/K7 w`) gewann
jeder weiße Zug, ein Fehlzug war nicht möglich. Jetzt `7k/8/8/P7/7p/8/8/K7 w`:
nur a6 gewinnt. Kennung, Rang, Titel, Lerngewinn, Stufe und Muster bleiben;
Zeile in der Berichtigungstabelle von `docs/meisterkurse/endspiele.md`.
Ein Kurs `kurse/n-bauernrennen.json` existiert noch nicht (auch nicht auf main).
- Folge: a6 Kg7 a7 Kf6 a8=D, danach 22 Halbzüge bis Matt (Dg6#).
- Fehler: Kb2 (König zum Bauern), Widerlegung h3 a6 h2 a7 h1=D, die schwarze Dame deckt a8 (Verlust).

## Prüfung

- Eigene Tests (`kurs-plan-n-tb`, `kurs-plan-n`, `kurse-pilot`, `kurse`, dazu `kurse-serie-a`,
  das den Eintrag liest): 103 bestanden, 0 Fehler, 0 übersprungen (mit externer Ablage).
  Volle Suite nicht gefahren (Integrator 30.12. 00:12).
- `node tools/check.mjs`: alles in Ordnung (3 vorhandene Hinweise), 144 Lektionen.
- `--serie` unter der Netzsperre: 282 neue Abfragen (Erkundung vorher 5 außerhalb des Repos);
  `--serie --offline` zweimal: 0 Abfragen, bytegleich; die übrigen Einträge unverändert.
- 2590 eindeutige belegte Stellungen; `endspiele.json` 180653 Bytes.

## Nächster Schritt

Angehalten (Vorgabe 30.12. 04:10): wartet auf „Integrator: x1 sparen“. Danach
KN.1 (Liste 121 bis 200) bzw. was der Integrator in `handoff/answers/kn.md` vorgibt.
KN.6 ohne TASKS-Haken (die Serie geht weiter, sobald freigegeben).
