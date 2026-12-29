# Endspielauswahl für die Meisterkurse

## Stand und Umfang

Drittes Paket von KN.1: 90 von geplanten 200 Stellungen. Alle 25 vorhandenen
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
Springer stehen spät. Das zweite Paket ergänzt 30 eigenständige Stellungen:
zehn Bauernendspiele,
acht Turmendspiele, sechs Leichtfigurenendspiele, drei Damenendspiele und drei
Umwandlungs- oder Rettungsmotive. Reservetempo, verbundene Freibauern und
aktiver König erhalten hohe Werte wegen ihres Übertrags. Frontalschachs,
Blockade und die Ausnahmen bei Dame gegen Bauer folgen dahinter.
Unterverwandlung und Pattopfer stehen wegen der geringeren Häufigkeit später.
Alle neuen Stellungen haben höchstens sieben Steine. Es sind keine bloßen
Spiegelvarianten; der Test berücksichtigt auch Farbtausch und Drehungen.
Das dritte Paket ergänzt acht Turmendspiele, zehn Leichtfigurenendspiele,
fünf Damenendspiele sowie sieben Bauern- und Rettungsstellungen. Neben
Verwertungsverfahren stehen der Abtausch in ein Bauernendspiel, das
Beseitigen einer Blockade, Materialgewinn mit Tempo und die Rettung durch
ein Opfer gegen den letzten Bauern. Taktische Motive mit häufigem Übertrag
erhalten Lernwert 5; die seltenere Springerumwandlung bleibt wegen ihrer
geringen Häufigkeit weiter hinten. Die Ziele dieses Pakets bleiben ebenfalls
unbestätigte Auswahlvorgaben bis KN.2.
Die Ränge 1–90 gelten für diese drei Pakete und können beim Ausbau auf 200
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
| 11 | Das Reservetempo des Bauern | bauernendspiele | w | gewinn | offen | 5 | 4 × 5 |
| 12 | Den König mit dem Turm abschneiden | turmendspiele | w | gewinn | offen | 5 | 4 × 5 |
| 13 | Seitenschachs gegen den Freibauern | turmendspiele | b | remis | offen | 5 | 4 × 5 |
| 14 | Der entfernte Freibauer | bauernendspiele | w | gewinn | offen | 5 | 4 × 4 |
| 15 | Turm gegen Bauer | turmendspiele | w | gewinn | offen | 4 | 4 × 4 |
| 16 | Turm hinter dem eigenen Freibauern | turmendspiele | w | gewinn | offen | 4 | 4 × 4 |
| 17 | Die entfernte Opposition | bauernendspiele | w | gewinn | offen | 3 | 4 × 4 |
| 18 | Der gedeckte Freibauer | bauernendspiele | w | gewinn | offen | 5 | 4 × 4 |
| 19 | Verbundene Freibauern ohne Königshilfe | bauernendspiele | w | gewinn | offen | 4 | 4 × 4 |
| 20 | Das Bauernrennen berechnen | bauernendspiele | w | gewinn | offen | 4 | 4 × 4 |
| 21 | Der aktive König dringt ein | bauernendspiele | w | gewinn | offen | 4 | 4 × 4 |
| 22 | Der aktive König im Turmendspiel | turmendspiele | w | gewinn | offen | 5 | 4 × 4 |
| 23 | Der Turm auf der siebten Reihe | turmendspiele | w | gewinn | offen | 6 | 4 × 4 |
| 24 | Der Bauerndurchbruch | bauernendspiele | w | gewinn | offen | 8 | 3 × 5 |
| 25 | Das Dreiecksmanöver | bauernendspiele | w | gewinn | offen | 5 | 3 × 5 |
| 26 | Der falsche Läufer | leichtfiguren | b | remis | offen | 4 | 3 × 5 |
| 27 | Ungleichfarbige Läufer | leichtfiguren | w | remis | offen | 6 | 3 × 5 |
| 28 | Der Bauernhebel schafft einen Freibauern | bauernendspiele | w | gewinn | offen | 6 | 3 × 5 |
| 29 | Der richtige Läufer beim Randbauern | leichtfiguren | w | gewinn | offen | 4 | 3 × 5 |
| 30 | Grundreihenmatt im Turmendspiel | turmendspiele | w | gewinn | offen | 6 | 3 × 5 |
| 31 | Die Springergabel gewinnt den letzten Turm | leichtfiguren | w | gewinn | offen | 5 | 3 × 5 |
| 32 | Der Läuferspieß gewinnt den Turm | leichtfiguren | w | gewinn | offen | 5 | 3 × 5 |
| 33 | Die kurze Seite | turmendspiele | b | remis | offen | 5 | 3 × 4 |
| 34 | Passiv gegen den Springerbauern | turmendspiele | b | remis | offen | 5 | 3 × 4 |
| 35 | Passiv gegen den Läuferbauern | turmendspiele | w | gewinn | offen | 5 | 3 × 4 |
| 36 | Matt mit zwei Türmen | grundmatts | w | gewinn | offen | 4 | 3 × 4 |
| 37 | Getrennte Freibauern halten den König fern | bauernendspiele | w | gewinn | offen | 4 | 3 × 4 |
| 38 | Der eigene König sperrt den Randbauern | bauernendspiele | w | remis | offen | 3 | 3 × 4 |
| 39 | Doppelbauern gegen den Blockadekönig | bauernendspiele | w | remis | offen | 4 | 3 × 4 |
| 40 | Frontalschachs gegen den Freibauern | turmendspiele | b | remis | offen | 5 | 3 × 4 |
| 41 | Der Turm gegen verbundene Freibauern | turmendspiele | w | gewinn | offen | 5 | 3 × 4 |
| 42 | Der Randbauer rettet sich gegen den Turm | turmendspiele | b | remis | offen | 4 | 3 × 4 |
| 43 | Zwei verbundene Bauern im Turmendspiel | turmendspiele | w | gewinn | offen | 6 | 3 × 4 |
| 44 | Springer und Randbauer gegen den König | leichtfiguren | w | gewinn | offen | 4 | 3 × 4 |
| 45 | Der Springer blockiert den Randbauern | leichtfiguren | w | remis | offen | 4 | 3 × 4 |
| 46 | Der Läufer stoppt den Freibauern von fern | leichtfiguren | w | remis | offen | 4 | 3 × 4 |
| 47 | Der Läufer gegen getrennte Freibauern | leichtfiguren | w | remis | offen | 5 | 3 × 4 |
| 48 | Dame gegen Springerbauer auf der siebten Reihe | damenendspiele | w | gewinn | offen | 4 | 3 × 4 |
| 49 | Der Randbauer auf der siebten Reihe hält remis | damenendspiele | b | remis | offen | 4 | 3 × 4 |
| 50 | Der nahe König gegen den Läuferbauern | damenendspiele | w | gewinn | offen | 4 | 3 × 4 |
| 51 | Der Turmspieß gegen den ungedeckten Turm | turmendspiele | w | gewinn | offen | 4 | 3 × 4 |
| 52 | Den Freibauern mit Schach erobern | turmendspiele | w | gewinn | offen | 4 | 3 × 4 |
| 53 | Umwandlung mit Schach im Turmendspiel | turmendspiele | w | gewinn | offen | 5 | 3 × 4 |
| 54 | Den gegnerischen Freibauern von hinten angreifen | turmendspiele | w | gewinn | offen | 4 | 3 × 4 |
| 55 | Turmtausch vor der Umwandlung | turmendspiele | w | gewinn | offen | 5 | 3 × 4 |
| 56 | Der König unterstützt den Turm gegen den Randbauern | turmendspiele | w | gewinn | offen | 4 | 3 × 4 |
| 57 | Mit der Springergabel den Bauern stoppen | leichtfiguren | w | remis | offen | 4 | 3 × 4 |
| 58 | Abtausch gleichfarbiger Läufer gegen den letzten Bauern | leichtfiguren | w | remis | offen | 5 | 3 × 4 |
| 59 | Der Springer deckt das Umwandlungsfeld | leichtfiguren | w | gewinn | offen | 4 | 3 × 4 |
| 60 | Der Läufer sichert die Umwandlung | leichtfiguren | w | gewinn | offen | 4 | 3 × 4 |
| 61 | Der Damenspieß gewinnt die Dame | damenendspiele | w | gewinn | offen | 5 | 3 × 4 |
| 62 | Mit Schach den letzten Turm gewinnen | damenendspiele | w | gewinn | offen | 4 | 3 × 4 |
| 63 | Damentausch in das gewonnene Bauernendspiel | damenendspiele | w | gewinn | offen | 5 | 3 × 4 |
| 64 | Der blockierte Randbauer auf der siebten Reihe | bauernendspiele | w | remis | offen | 3 | 3 × 4 |
| 65 | Im Bauernrennen mit Schach umwandeln | bauernendspiele | w | gewinn | offen | 4 | 3 × 4 |
| 66 | Schlagend mit Schach umwandeln | umwandlungen-rettungen | w | gewinn | offen | 4 | 3 × 4 |
| 67 | Ein Bauernopfer öffnet dem König den Weg | bauernendspiele | w | gewinn | offen | 5 | 3 × 4 |
| 68 | Die Vancura-Stellung | turmendspiele | b | remis | offen | 5 | 2 × 5 |
| 69 | Springerunterverwandlung mit Schach | umwandlungen-rettungen | w | remis | offen | 4 | 2 × 5 |
| 70 | Die Springerumwandlung gabelt König und Dame | umwandlungen-rettungen | w | gewinn | offen | 5 | 2 × 5 |
| 71 | Dame gegen Bauer | damenendspiele | w | gewinn | offen | 4 | 3 × 3 |
| 72 | Den Freibauern mit König und Springer stoppen | leichtfiguren | w | remis | offen | 4 | 3 × 3 |
| 73 | Der Springer beseitigt den letzten Bauern | leichtfiguren | w | remis | offen | 4 | 3 × 3 |
| 74 | Rétis Rettung | bauernendspiele | w | remis | offen | 4 | 2 × 4 |
| 75 | Trébuchet: wer zuerst zieht, verliert | bauernendspiele | w | gewinn | offen | 4 | 2 × 4 |
| 76 | Dame gegen Läuferbauer | damenendspiele | b | remis | offen | 4 | 2 × 4 |
| 77 | Turmunterverwandlung gegen Patt | umwandlungen-rettungen | w | gewinn | offen | 3 | 2 × 4 |
| 78 | Patt nach dem Turmopfer | umwandlungen-rettungen | w | remis | offen | 4 | 2 × 4 |
| 79 | Das Läuferopfer gegen den letzten Bauern | umwandlungen-rettungen | w | remis | offen | 4 | 2 × 4 |
| 80 | Der Turm gegen weit getrennte Freibauern | turmendspiele | w | gewinn | offen | 5 | 2 × 4 |
| 81 | Der Springer beseitigt die Blockade | leichtfiguren | w | gewinn | offen | 5 | 2 × 4 |
| 82 | Der Läufer beseitigt die Springerblockade | leichtfiguren | w | gewinn | offen | 5 | 2 × 4 |
| 83 | Der Läufer opfert sich gegen verbundene Bauern | leichtfiguren | w | remis | offen | 5 | 2 × 4 |
| 84 | Die Dame blockiert verbundene Freibauern | damenendspiele | w | gewinn | offen | 5 | 2 × 4 |
| 85 | Die neue Dame kommt mit Schach | damenendspiele | w | gewinn | offen | 5 | 2 × 4 |
| 86 | Patt nach dem Damenopfer | umwandlungen-rettungen | w | remis | offen | 4 | 2 × 4 |
| 87 | Das Springeropfer gegen den letzten Bauern | umwandlungen-rettungen | w | remis | offen | 4 | 2 × 4 |
| 88 | Turm gegen Läufer: die richtige Ecke | leichtfiguren | b | remis | offen | 4 | 2 × 3 |
| 89 | Matt mit zwei Läufern | grundmatts | w | gewinn | offen | 4 | 2 × 3 |
| 90 | Matt mit Läufer und Springer | grundmatts | w | gewinn | offen | 4 | 1 × 2 |
