# Endspielauswahl für die Meisterkurse

## Stand und Umfang

Erstes Paket von KN.1: 30 von geplanten 200 Stellungen. Alle 25 vorhandenen
Endspiele sind über `vorhanden` genau einmal zugeordnet. Die Kennungen
`n-turmmatt`, `n-schluesselfelder` und `n-lucena` sind für die Pilotkurse reserviert.
Die JSON-Datei ist eine Liste gemäß der Schnittstelle in TASKS.md.

Ziele sind Auswahlvorgaben, noch keine neu geprüften Urteile.
`pruefung: "offen"` gilt auch für übernommene Stellungen: Die historischen
Angaben in endspiele.js ersetzen keinen reproduzierbaren Beleg in KN.2.
Urteil, DTZ, DTM, Quellen und Vorführfolgen folgen in KN.2/KN.3.
Tablebase-Abfragen in diesem Paket: **0**. Kein Onlinezugriff.

## Gewichtung

Priorität = Häufigkeit × Lernwert. Beide Größen sind redaktionelle ordinale
Einschätzungen von 1 (selten/geringer Übertrag) bis 5 (häufig/grundlegend)
für das Training von 1200 bis 2000, keine gemessenen Partiestatistiken.
Die Häufigkeit bewertet die Materialklasse und das wiederkehrende Motiv,
nicht die Wahrscheinlichkeit der exakten FEN. Lernwert bewertet den Nutzen
für weitere Endspiele und notwendige Grundlagen. Bei gleichem Produkt bleibt
die redaktionelle Reihenfolge erhalten; ein Rangunterschied bei Gleichstand
behauptet keinen messbaren Nutzenunterschied.

Grundmatts mit Dame oder Turm und elementare Bauernendspiele erhalten hohe
Werte als Voraussetzungen. Typische Turmendspiele folgen früh; Lucena und
Philidor haben hohen Übertrag. Seltene Spezialverfahren wie Läufer und
Springer stehen spät. Die fünf Ergänzungen ergänzen Materialklassen und
Unterverwandlung; sie sind keine Spiegelvarianten der vorhandenen Aufgaben.
Die Ränge 1–30 gelten für dieses erste Paket und können beim Ausbau auf 200
neu geordnet werden. Kennungen bleiben erhalten. KN.1 bleibt bis dahin offen.

## Auswahl

Urteil „offen“ bedeutet: noch kein in diesem Kursplan belegtes Ergebnis.
Die Spalte Ziel bezieht sich auf die Seite des Lernenden; die Zugfarbe steht in der FEN.

| Rang | Name | Gruppe | Seite | Ziel | Urteil | Steine | H × L |
| ---: | --- | --- | :---: | --- | --- | ---: | ---: |
| 1 | Matt mit der Dame | grundmatts | w | gewinn | offen | 3 | 5 × 5 |
| 2 | Matt mit dem Turm | grundmatts | w | gewinn | offen | 3 | 5 × 5 |
| 3 | Die Opposition gewinnen | bauernendspiele | w | gewinn | offen | 3 | 5 × 5 |
| 4 | Die Schlüsselfelder | bauernendspiele | w | gewinn | offen | 3 | 5 × 5 |
| 5 | König vor dem Bauern | bauernendspiele | w | gewinn | offen | 3 | 5 × 4 |
| 6 | Bauernendspiel halten | bauernendspiele | b | remis | offen | 3 | 5 × 4 |
| 7 | Die Quadratregel | bauernendspiele | w | gewinn | offen | 3 | 5 × 4 |
| 8 | Lucena: die Brücke bauen | turmendspiele | w | gewinn | offen | 5 | 4 × 5 |
| 9 | Philidor: das Turmendspiel halten | turmendspiele | b | remis | offen | 5 | 4 × 5 |
| 10 | Der Randbauer | bauernendspiele | w | remis | offen | 3 | 4 × 5 |
| 11 | Der entfernte Freibauer | bauernendspiele | w | gewinn | offen | 5 | 4 × 4 |
| 12 | Turm gegen Bauer | turmendspiele | w | gewinn | offen | 4 | 4 × 4 |
| 13 | Turm hinter dem eigenen Freibauern | turmendspiele | w | gewinn | offen | 4 | 4 × 4 |
| 14 | Der Bauerndurchbruch | bauernendspiele | w | gewinn | offen | 8 | 3 × 5 |
| 15 | Das Dreiecksmanöver | bauernendspiele | w | gewinn | offen | 5 | 3 × 5 |
| 16 | Der falsche Läufer | leichtfiguren | b | remis | offen | 4 | 3 × 5 |
| 17 | Ungleichfarbige Läufer | leichtfiguren | w | remis | offen | 6 | 3 × 5 |
| 18 | Die kurze Seite | turmendspiele | b | remis | offen | 5 | 3 × 4 |
| 19 | Passiv gegen den Springerbauern | turmendspiele | b | remis | offen | 5 | 3 × 4 |
| 20 | Passiv gegen den Läuferbauern | turmendspiele | w | gewinn | offen | 5 | 3 × 4 |
| 21 | Matt mit zwei Türmen | grundmatts | w | gewinn | offen | 4 | 3 × 4 |
| 22 | Die Vancura-Stellung | turmendspiele | b | remis | offen | 5 | 2 × 5 |
| 23 | Dame gegen Bauer | damenendspiele | w | gewinn | offen | 4 | 3 × 3 |
| 24 | Rétis Rettung | bauernendspiele | w | remis | offen | 4 | 2 × 4 |
| 25 | Trébuchet: wer zuerst zieht, verliert | bauernendspiele | w | gewinn | offen | 4 | 2 × 4 |
| 26 | Dame gegen Läuferbauer | damenendspiele | b | remis | offen | 4 | 2 × 4 |
| 27 | Turmunterverwandlung gegen Patt | umwandlungen-rettungen | w | gewinn | offen | 3 | 2 × 4 |
| 28 | Turm gegen Läufer: die richtige Ecke | leichtfiguren | b | remis | offen | 4 | 2 × 3 |
| 29 | Matt mit zwei Läufern | grundmatts | w | gewinn | offen | 4 | 2 × 3 |
| 30 | Matt mit Läufer und Springer | grundmatts | w | gewinn | offen | 4 | 1 × 2 |
