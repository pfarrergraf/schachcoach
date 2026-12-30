# Endspielauswahl für die Meisterkurse

## Stand und Umfang

Drittes Paket von KN.1: 90 von geplanten 200 Stellungen. Alle 25 vorhandenen
Endspiele sind über `vorhanden` genau einmal zugeordnet. Die Kennungen
`n-turmmatt`, `n-schluesselfelder` und `n-lucena` sind für die Pilotkurse reserviert.
Die JSON-Datei ist eine Liste gemäß der Schnittstelle in TASKS.md.

Die drei Pilotendspiele werden gegen die Lichess-Tablebase geprüft.
Der achtsteinige Bauerndurchbruch ist mit Stockfish Tiefe 30 berechnet.
Die übrigen 86 Ziele bleiben Auswahlvorgaben (`pruefung: "offen"`), auch bei
übernommenen Stellungen. Historische Angaben in endspiele.js ersetzen
keinen reproduzierbaren Beleg in KN.2.
Tablebase-Abfragen für die Piloten (eindeutige Stellungen im Cache): **626**
(479 bis zum ersten Pilotstand, 32 für die Mattfolgen nach der Umwandlung, 115 neue für Lehrfolge, Fehlzüge, Widerlegungen und die Fehlersuche
am 30.12.). Wiederholungen lesen den Cache; zusätzliche HTTP-Aufrufe wegen
Drosselung sind darin nicht enthalten.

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
| 2 | Matt mit dem Turm | grundmatts | w | gewinn | win | 3 | 5 × 5 |
| 3 | Die Opposition gewinnen | bauernendspiele | w | gewinn | offen | 3 | 5 × 5 |
| 4 | Die Schlüsselfelder | bauernendspiele | w | gewinn | win | 3 | 5 × 5 |
| 5 | König vor dem Bauern | bauernendspiele | w | gewinn | offen | 3 | 5 × 4 |
| 6 | Bauernendspiel halten | bauernendspiele | b | remis | offen | 3 | 5 × 4 |
| 7 | Die Quadratregel | bauernendspiele | w | gewinn | offen | 3 | 5 × 4 |
| 8 | Lucena: die Brücke bauen | turmendspiele | w | gewinn | win | 5 | 4 × 5 |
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
| 24 | Der Bauerndurchbruch | bauernendspiele | w | gewinn | win | 8 | 3 × 5 |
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

## Pilotbelege und Wiederaufnahme

`node tools/kurs-tb.mjs --pilot` prüft ausschließlich die drei reservierten
Piloten. Alles Erzeugte außer den Kursdaten liegt außerhalb des Repos unter
`~/.local/share/schachcoach/kurse/tb/` (ist das nicht beschreibbar:
`/tmp/schachcoach-kurse/tb/`): `roh/` ist der Cache der Rohantworten
(`--cache /anderer/pfad` überschreibt ihn), `<id>.json` die vollen
Tablebase-Tabellen jeder berührten Stellung eines Piloten. Jede Stellung dort
enthält die abgefragte FEN, URL, Abrufzeit, SHA-256 der Rohantwort und die
vollständige Liste legaler Züge mit WDL, DTZ und DTM.

Im Repo bleiben je Endspiel nur `urteil` (mit Quelle der Startstellung),
`plan`, `folge`, `zaeh`, `auch`, `baum` und `fehler`, höchstens 20 KB je
Eintrag (Test). Mit drei Piloten schrumpft `endspiele.json` damit von 860 KB
auf 85 KB. Der ständige Test prüft Form, Legalität, Enden und Größe ohne Netz
und ohne Ablage; der tiefe Test vergleicht jede Linie, jede Alternative, den
Baum und jeden Fehlzug mit den Tabellen in der Ablage und wird übersprungen,
wenn sie fehlt. `node tools/kurs-tb.mjs --pilot --offline` erzeugt Ablage und
Einträge aus dem Cache neu; das Ergebnis ist byteweise gleich.
Bis zum Matt: Gewinnendspiele, deren Lehrfolge mit der Umwandlung endet, laufen
in `bisMatt` weiter bis zum Matt (Lernender: kürzestes Matt laut DTM, bei
Gleichstand alphabetisch; Gegner: längste Abwehr). Jede Stellung dieser Folge
samt aller Kinder liegt in der Ablage; `auch` und `baum` decken sie nicht ab,
damit der Eintrag klein bleibt. Schlüsselfelder: 15.e8=D Kd3 … 23.Db1# (16
Halbzüge), Lucena: 9.b8=D Kf5 … 17.De2# (16 Halbzüge).
Die Kategorien der Zugliste gelten jeweils für die danach ziehende Seite.
DTZ/DTM sind vorzeichenbehaftet aus Sicht der Zugseite, `urteil.tb` bezeichnet
das Zielergebnis der Lernseite. Ein fehlender DTM bleibt `null`.

Die Requests laufen seriell mit mindestens 500 ms Abstand. Bei HTTP 429
wartet das Werkzeug mindestens eine Minute; nach vier erfolglosen Versuchen
endet es, der Cache bleibt erhalten. Jeder fertige Pilot wird atomar
zurückgeschrieben. Ein Neustart setzt über den Cache fort.
`node tools/kurs-tb.mjs --pilot --offline` baut dieselben Daten ohne Netz;
fehlende oder beschädigte Belege führen zu einem Fehler.

`folge` ist der **Lehrweg**: Die Tablebase prüft nur, dass jeder eigene Zug das
Ziel hält, die Gegenzüge dürfen die Lehrbuchverteidigung sein. Wo die
Lehrbuchverteidigung von der zähesten abweicht, steht die nach DTM zäheste
Verteidigung als zweite Linie in `zaeh`; fehlt `zaeh`, spielt die Folge selbst
schon die zäheste Verteidigung (Turmmatt, Schlüsselfelder). `auch[EPD]` nennt
an jeder eigenen Stellung beider Linien alle weiteren Züge, die das Ziel
halten. `baum[EPD]` liefert die zäheste Gegenwehr an jeder Gegnerstellung
beider Linien sowie unmittelbar nach jedem Zug aus `auch`: maximale DTM,
ersatzweise maximale DTZ. Gleich lange Verteidigungen bleiben alle enthalten.
Beim Selberspielen folgt der Gegner also `zaeh`, nicht der Lehrbuchverteidigung.
Nach weiterem freiem Spiel greift wie im Kursformat die Browser-Engine. Der
Baum ist kein vollständiger Spielbaum für beliebig viele Abweichungen.

Ohne vorgegebenen Lehrweg folgt der Lernzug zuerst dem expliziten `plan`,
sofern er das Ziel hält: Ta4 schneidet den König ab, Kf2 führt den König zum
Bauern. Für weitere Entscheidungen wird unter den zielerhaltenden Zügen nach
DTM, ersatzweise DTZ gewählt; Gleichstände sind über SAN deterministisch.

Lucena zeigt die Brücke als Lehrweg: 1.Td1+ Ke7 2.Td4 Ta1 3.Kc7 Tc1+ 4.Kb6
Tb1+ 5.Kc6 Tc1+ 6.Kb5 Tb1+ 7.Tb4; danach zäheste Verteidigung bis zur
Umwandlung (7…Txb4+ 8.Kxb4 Ke6 9.b8=D). Jeder weiße Zug hält laut Tablebase
den Gewinn. Die zäheste Linie `zaeh` (Plan Td1+, Td4) zeigt 2…Ke6 und die
spätere Blockade der achten Reihe.

### Verlockende Fehler

Je Endspiel zwei kuratierte Fehlzüge, die das Ziel laut Tablebase wirklich
verlieren; `widerlegung` ist die geprüfte Antwort (jeder Gegenzug hält sein
Ergebnis), `ende: tablebase` bedeutet ein belegtes WDL-Ergebnis am Ende der
Widerlegung, `ende: patt` das Patt unmittelbar nach dem Fehlzug.

| Endspiel | Stellung | Fehlzug | Urteil | Widerlegung |
| --- | --- | --- | --- | --- |
| Turmmatt | Ka8 gegen Kb5, Tb6 | Ka6 | remis (Patt) | – |
| Turmmatt | Ka8 gegen Kc7, Tb6 | Tb7 | remis (Patt) | – |
| Schlüsselfelder | Start | 1.e4 | remis | 1…Kd6 2.Kf2 Ke5 |
| Schlüsselfelder | Start | 1.Ke1 | remis | 1…Kd5 2.Kd2 Kd4 |
| Lucena | nach 1.Td1+ Ke7 2.Kc7 Tc2+ 3.Kb6 Tb2+ | 4.Kc5 | remis | 4…Txb7 |
| Lucena | nach 1.Td1+ Ke7 2.Td4 Ke6 3.Kc7 Tc2+ 4.Kb6 Tf2 5.Kc6 Tf8 (Linie `zaeh`) | 6.b8=D (zu früh umgewandelt, Tf8 deckt b8) | remis | 6…Txb8 |

Abweichung vom Vorschlag des Integrators (Eintrag 29.12. 23:58): Der Versuch
ohne Brücke ist laut Tablebase **kein** Gewinnverlust. 2.Kc7 (DTM 42 statt 38
bei 2.Td4) und auch 4.Ka6 nach den Seitenschachs (DTM 46) gewinnen noch, weil
der König zurückgehen und die Brücke später bauen kann. Erst wenn der König
den Bauern verlässt (4.Ka5 oder 4.Kc5), ist der Gewinn weg. Ebenso ist beim
Turmmatt ein Schach, das den König aus dem Kasten lässt, nur ein Umweg (zum
Beispiel 7.Ta7+ mit DTM 22 statt 16), kein Fehler im Sinne der Tablebase;
deshalb stehen dort zwei Patts. Auf beiden Lucena-Linien verlieren sonst fast nur
Turmeinsteller den Gewinn (Durchsuchung aller weißen Züge beider Linien gegen
die Tablebase); ein zu früher Brückenzug wie 5.Tb4 bei Kb6 lässt den Turm
ungedeckt und ist deshalb nicht aufgenommen.

`stufe` ist bei Turmmatt und Schlüsselfeldern 1400, bei Lucena 1600.
`muster: []` bleibt bis zum vorliegenden Musterkatalog leer; es werden keine
Kennungen erfunden. KN.2 und KN.3 bleiben als Gesamtabnahmen offen; der Durchbruch besitzt
nur den unten beschriebenen Engine-Nachweis, keinen vollständigen Übungsbaum.

| Pilot | Halbzüge | Abschluss | Stellungen | Alternative Lernzüge | DTZ / DTM am Start |
| --- | ---: | --- | ---: | ---: | --- |
| n-turmmatt | 29 | matt | 252 | 227 | 27 / 27 |
| n-schluesselfelder | 29 (+16 bis Matt) | umwandlung, dann matt | 99 | 46 | 13 / 45 |
| n-lucena | 17 (zäh 19, +16 bis Matt) | umwandlung, dann matt | 207 | 155 | 15 / 41 |


## KN.5a: Bauerndurchbruch mit acht Steinen

`n-durchbruch` (Rang 24) ist die einzige Startstellung mit mehr als sieben
Steinen. Sie trägt `pruefung: "engine"` und `urteil.ergebnis: "win"`,
keinen Tablebase-Wert `tb`. „win“ heißt hier **berechnet**, nicht exakt
von einer Tablebase bewiesen. Das Ziel und die ursprüngliche FEN bleiben erhalten.

Wiederholen (CPU, keine GPU, keine Netzabfragen):

```sh
STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/kurs-tb.mjs --durchbruch
```

Das Werkzeug verlangt einen ausdrücklichen absoluten Engine-Pfad und verwendet
acht Fäden, 256 MB Hash und Tiefe 30. Die Quelle enthält den SHA-256 der
Engine-Datei und den Zeitpunkt. Fünf Stellungen sind mit vollständiger legaler
Hauptvariante belegt: Start, beide Schlagantworten nach b6 sowie beide
Umwandlungsstellungen. `cp` ist immer aus Sicht von Weiß. Mattwerte sind wie
im gemeinsamen Engine-Helfer als ±(10000 − 10 × Mattzüge) kodiert.
Mehrfädige Wiederholungen können andere gleichwertige Hauptvarianten ergeben.

| Prüfung | Wert für Weiß | Folge bis zur Umwandlung (interne SAN) |
| --- | ---: | --- |
| Start | +1097 cp | bester Zug b6 |
| b6 axb6 | +1180 cp | c6 bxc6 a6 Kf8 a7 Ke8 Kf2 c5 a8=Q+ |
| b6 cxb6 | +1152 cp | a6 bxa6 c6 Kf7 c7 Ke6 c8=Q+ |

Beide Umwandlungsstellungen sind zusätzlich mit Tiefe 30 als Matt in zwölf
für Weiß berechnet (kodierter Wert +9880). Die Varianten stehen unter
`engine.varianten`, die Rechnungen unter `engine.stellungen[EPD]`.
Die Vorführung nutzt jeweils die beste Engine-Gegenwehr innerhalb dieser
Schlagvariante; sie behauptet keine exakte Tablebase-Distanz. Die Engine
bestätigt b6 auch als besten Zug an der Startstellung. Weitere schwarze
Antworten, `auch`, Fehlzugfragen und ein vollständiger Übungsbaum sind damit
noch nicht abgenommen (KN.3).

KN.5 bleibt offen: `stufe`/`muster` für die restlichen Einträge und die neue
Rechnung Häufigkeit × Punktverlust × Übertragbarkeit folgen in einer eigenen
Scheibe. Die bisherige Reihenfolge wird in dieser Teilprüfung nicht geändert.
