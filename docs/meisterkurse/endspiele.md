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

## Gewichtung (KN.5c: Lerngewinn)

Die Reihenfolge ist der Lerngewinn, in derselben Form wie bei den Mustern
(`kurse/plan/muster.json`, Feld `rechnung`):

**Gewicht = Häufigkeit × Verlust × Übertragbarkeit**

- **Häufigkeit** (0 bis 1): geschätzter Anteil der Partien zwischen 1200 und
  1800, in denen dieses Endspiel oder sein Kernmotiv auf dem Brett eine
  Entscheidung verlangt, für beide Farben. Bewertet wird die Materialklasse
  mit dem Motiv, nicht die genaue FEN.
- **Verlust** (0 bis 1): geschätzter Anteil des Ergebnisses, der beim
  Verkennen verloren geht (Gewinn zu Remis, Remis zu Verlust), keine Centipawns.
- **Übertragbarkeit** (0 bis 1): wie weit das Verfahren über die Stellung
  hinaus trägt; 1 heißt, es kehrt in vielen anderen Endspielen wieder
  (Opposition, Schlüsselfelder), kleine Werte stehen für Sonderfälle
  (Läufer und Springer, Unterverwandlung).

**Alle drei Werte sind redaktionelle Schätzungen** (`geschaetzt: true` je
Eintrag), keine gemessene Partiestatistik. Gleichstand: Kennung aufsteigend.
Ein Rangunterschied bei fast gleichem Gewicht behauptet keinen messbaren
Nutzenunterschied. Die bisherigen ordinalen Werte (Häufigkeit × Lernwert, 1
bis 5) sind ersetzt.

Bauernendspiele mit König und einem Bauern stehen vorn, weil fast jedes
andere Endspiel in sie abgewickelt wird und ein Tempo dort den ganzen Punkt
kostet. Dame- und Turmmatt folgen: häufig, aber mit kleinerer Übertragbarkeit.
Lucena und Philidor bleiben die wichtigsten Turmendspiele. Taktische
Abschlüsse im Endspiel (Grundreihe, Gabel, Spieß) haben einen hohen Verlust,
weil eine übersehene Gelegenheit sofort entscheidet. Sonderverfahren
(Vancura, Läufer und Springer, Unterverwandlung) stehen wegen geringer
Häufigkeit hinten.

**Stufe** (KN.5b, 1400 bis 2500) nennt die Spielstärke, ab der man das
Endspiel braucht und versteht. **Muster** verweist nur auf Kennungen aus
`kurse/plan/muster.json`. Für Patt als Rettung und für Unterverwandlungen
gibt es dort keine Kennung; diese Einträge bleiben ohne Muster, bis die
Musterliste eine bekommt.

Die Pilotkurse von ka (`kurse/n-*.json`) tragen noch die alten Ränge
2, 4 und 8; nach dieser Ordnung sind es 5, 2, 12.
Die Ränge 1–90 können beim Ausbau auf 200 neu geordnet werden. Kennungen
bleiben erhalten. KN.1 bleibt bis dahin offen.

## Auswahl

Urteil „offen“ bedeutet: noch kein in diesem Kursplan belegtes Ergebnis.
Die Spalte Ziel bezieht sich auf die Seite des Lernenden; die Zugfarbe steht in der FEN.

| Rang | Name | Gruppe | Seite | Ziel | Urteil | Steine | H × V × Ü = Gewicht | Stufe | Muster |
| ---: | --- | --- | :---: | --- | --- | ---: | ---: | ---: | --- |
| 1 | Die Opposition gewinnen | bauernendspiele | w | gewinn | offen | 3 | 0,2 × 0,5 × 1 = 0,1 | 1400 | m-zugzwang |
| 2 | Die Schlüsselfelder | bauernendspiele | w | gewinn | win | 3 | 0,18 × 0,5 × 1 = 0,09 | 1400 | m-zugzwang |
| 3 | Die Quadratregel | bauernendspiele | w | gewinn | offen | 3 | 0,2 × 0,45 × 0,9 = 0,081 | 1400 | m-freibauer |
| 4 | Matt mit der Dame | grundmatts | w | gewinn | offen | 3 | 0,15 × 0,5 × 0,9 = 0,0675 | 1400 | – |
| 5 | Matt mit dem Turm | grundmatts | w | gewinn | win | 3 | 0,12 × 0,5 × 0,9 = 0,054 | 1400 | – |
| 6 | König vor dem Bauern | bauernendspiele | w | gewinn | offen | 3 | 0,12 × 0,5 × 0,8 = 0,048 | 1400 | m-zugzwang |
| 7 | Bauernendspiel halten | bauernendspiele | b | remis | offen | 3 | 0,12 × 0,5 × 0,75 = 0,045 | 1400 | m-zugzwang |
| 8 | Das Bauernrennen berechnen | bauernendspiele | w | gewinn | offen | 4 | 0,12 × 0,5 × 0,7 = 0,042 | 1400 | m-freibauer |
| 9 | Der entfernte Freibauer | bauernendspiele | w | gewinn | offen | 5 | 0,1 × 0,5 × 0,8 = 0,04 | 1600 | m-freibauer |
| 10 | Grundreihenmatt im Turmendspiel | turmendspiele | w | gewinn | offen | 6 | 0,08 × 0,6 × 0,8 = 0,0384 | 1400 | m-grundreihe |
| 11 | Der aktive König dringt ein | bauernendspiele | w | gewinn | offen | 4 | 0,1 × 0,45 × 0,8 = 0,036 | 1600 | m-zugzwang |
| 12 | Lucena: die Brücke bauen | turmendspiele | w | gewinn | win | 5 | 0,08 × 0,5 × 0,9 = 0,036 | 1600 | – |
| 13 | Das Reservetempo des Bauern | bauernendspiele | w | gewinn | offen | 5 | 0,1 × 0,5 × 0,7 = 0,035 | 1600 | m-zugzwang |
| 14 | Die Springergabel gewinnt den letzten Turm | leichtfiguren | w | gewinn | offen | 5 | 0,06 × 0,6 × 0,95 = 0,0342 | 1400 | m-gabel |
| 15 | Philidor: das Turmendspiel halten | turmendspiele | b | remis | offen | 5 | 0,08 × 0,5 × 0,85 = 0,034 | 1600 | – |
| 16 | Der aktive König im Turmendspiel | turmendspiele | w | gewinn | offen | 5 | 0,1 × 0,4 × 0,8 = 0,032 | 1600 | – |
| 17 | Den König mit dem Turm abschneiden | turmendspiele | w | gewinn | offen | 5 | 0,1 × 0,35 × 0,9 = 0,0315 | 1600 | – |
| 18 | Turm hinter dem eigenen Freibauern | turmendspiele | w | gewinn | offen | 4 | 0,08 × 0,4 × 0,8 = 0,0256 | 1600 | m-freibauer |
| 19 | Der Turm auf der siebten Reihe | turmendspiele | w | gewinn | offen | 6 | 0,08 × 0,4 × 0,75 = 0,024 | 1600 | m-turm-siebte |
| 20 | Der Turmspieß gegen den ungedeckten Turm | turmendspiele | w | gewinn | offen | 4 | 0,05 × 0,6 × 0,8 = 0,024 | 1400 | m-spiess |
| 21 | Der gedeckte Freibauer | bauernendspiele | w | gewinn | offen | 5 | 0,08 × 0,4 × 0,7 = 0,0224 | 1600 | m-freibauer |
| 22 | Der Läuferspieß gewinnt den Turm | leichtfiguren | w | gewinn | offen | 5 | 0,04 × 0,6 × 0,9 = 0,0216 | 1400 | m-spiess |
| 23 | Turm gegen Bauer | turmendspiele | w | gewinn | offen | 4 | 0,06 × 0,5 × 0,7 = 0,021 | 1600 | – |
| 24 | Ungleichfarbige Läufer | leichtfiguren | w | remis | offen | 6 | 0,06 × 0,5 × 0,7 = 0,021 | 1600 | m-festung, m-blockade |
| 25 | Der Bauernhebel schafft einen Freibauern | bauernendspiele | w | gewinn | offen | 6 | 0,06 × 0,45 × 0,7 = 0,0189 | 1600 | m-bauernhebel, m-freibauer |
| 26 | Der Randbauer | bauernendspiele | w | remis | offen | 3 | 0,06 × 0,5 × 0,6 = 0,018 | 1400 | – |
| 27 | Turmtausch vor der Umwandlung | turmendspiele | w | gewinn | offen | 5 | 0,05 × 0,5 × 0,7 = 0,0175 | 1600 | m-freibauer |
| 28 | Die entfernte Opposition | bauernendspiele | w | gewinn | offen | 3 | 0,05 × 0,5 × 0,6 = 0,015 | 1800 | m-zugzwang |
| 29 | Seitenschachs gegen den Freibauern | turmendspiele | b | remis | offen | 5 | 0,05 × 0,5 × 0,6 = 0,015 | 1800 | – |
| 30 | Der Damenspieß gewinnt die Dame | damenendspiele | w | gewinn | offen | 5 | 0,03 × 0,6 × 0,8 = 0,0144 | 1400 | m-spiess |
| 31 | Verbundene Freibauern ohne Königshilfe | bauernendspiele | w | gewinn | offen | 4 | 0,06 × 0,4 × 0,6 = 0,0144 | 1400 | m-freibauer |
| 32 | Getrennte Freibauern halten den König fern | bauernendspiele | w | gewinn | offen | 4 | 0,05 × 0,4 × 0,6 = 0,012 | 1600 | m-freibauer |
| 33 | Die kurze Seite | turmendspiele | b | remis | offen | 5 | 0,04 × 0,5 × 0,6 = 0,012 | 1800 | – |
| 34 | Den gegnerischen Freibauern von hinten angreifen | turmendspiele | w | gewinn | offen | 4 | 0,05 × 0,4 × 0,6 = 0,012 | 1600 | m-freibauer |
| 35 | Der Bauerndurchbruch | bauernendspiele | w | gewinn | win | 8 | 0,03 × 0,6 × 0,6 = 0,0108 | 1600 | m-freibauer, m-ablenkung |
| 36 | Matt mit zwei Türmen | grundmatts | w | gewinn | offen | 4 | 0,06 × 0,3 × 0,6 = 0,0108 | 1400 | – |
| 37 | Mit Schach den letzten Turm gewinnen | damenendspiele | w | gewinn | offen | 4 | 0,03 × 0,5 × 0,7 = 0,0105 | 1400 | – |
| 38 | Im Bauernrennen mit Schach umwandeln | bauernendspiele | w | gewinn | offen | 4 | 0,04 × 0,5 × 0,5 = 0,01 | 1600 | m-freibauer |
| 39 | Damentausch in das gewonnene Bauernendspiel | damenendspiele | w | gewinn | offen | 5 | 0,03 × 0,5 × 0,6 = 0,009 | 1600 | m-freibauer |
| 40 | Mit der Springergabel den Bauern stoppen | leichtfiguren | w | remis | offen | 4 | 0,03 × 0,5 × 0,6 = 0,009 | 1600 | m-gabel |
| 41 | Zwei verbundene Bauern im Turmendspiel | turmendspiele | w | gewinn | offen | 6 | 0,04 × 0,4 × 0,55 = 0,0088 | 1800 | m-freibauer |
| 42 | Dame gegen Bauer | damenendspiele | w | gewinn | offen | 4 | 0,03 × 0,5 × 0,55 = 0,00825 | 1600 | – |
| 43 | Der Läufer stoppt den Freibauern von fern | leichtfiguren | w | remis | offen | 4 | 0,04 × 0,4 × 0,5 = 0,008 | 1400 | – |
| 44 | Frontalschachs gegen den Freibauern | turmendspiele | b | remis | offen | 5 | 0,04 × 0,4 × 0,5 = 0,008 | 1800 | – |
| 45 | Dame gegen Springerbauer auf der siebten Reihe | damenendspiele | w | gewinn | offen | 4 | 0,03 × 0,5 × 0,5 = 0,0075 | 1600 | – |
| 46 | Das Dreiecksmanöver | bauernendspiele | w | gewinn | offen | 5 | 0,03 × 0,5 × 0,5 = 0,0075 | 1800 | m-zugzwang |
| 47 | Der falsche Läufer | leichtfiguren | b | remis | offen | 4 | 0,03 × 0,5 × 0,5 = 0,0075 | 1600 | m-festung |
| 48 | Umwandlung mit Schach im Turmendspiel | turmendspiele | w | gewinn | offen | 5 | 0,03 × 0,5 × 0,5 = 0,0075 | 1400 | m-freibauer |
| 49 | Der Turm gegen verbundene Freibauern | turmendspiele | w | gewinn | offen | 5 | 0,03 × 0,5 × 0,5 = 0,0075 | 1800 | – |
| 50 | Den Freibauern mit Schach erobern | turmendspiele | w | gewinn | offen | 4 | 0,04 × 0,4 × 0,45 = 0,0072 | 1400 | – |
| 51 | Ein Bauernopfer öffnet dem König den Weg | bauernendspiele | w | gewinn | offen | 5 | 0,03 × 0,45 × 0,5 = 0,00675 | 1800 | m-zugzwang |
| 52 | Passiv gegen den Läuferbauern | turmendspiele | w | gewinn | offen | 5 | 0,03 × 0,45 × 0,5 = 0,00675 | 2000 | – |
| 53 | Doppelbauern gegen den Blockadekönig | bauernendspiele | w | remis | offen | 4 | 0,04 × 0,3 × 0,5 = 0,006 | 1600 | – |
| 54 | Der Läufer gegen getrennte Freibauern | leichtfiguren | w | remis | offen | 5 | 0,03 × 0,4 × 0,5 = 0,006 | 1800 | – |
| 55 | Passiv gegen den Springerbauern | turmendspiele | b | remis | offen | 5 | 0,03 × 0,4 × 0,5 = 0,006 | 2000 | – |
| 56 | Trébuchet: wer zuerst zieht, verliert | bauernendspiele | w | gewinn | offen | 4 | 0,02 × 0,6 × 0,5 = 0,006 | 1600 | m-zugzwang |
| 57 | Abtausch gleichfarbiger Läufer gegen den letzten Bauern | leichtfiguren | w | remis | offen | 5 | 0,03 × 0,4 × 0,45 = 0,0054 | 1600 | – |
| 58 | Schlagend mit Schach umwandeln | umwandlungen-rettungen | w | gewinn | offen | 4 | 0,02 × 0,5 × 0,52 = 0,0052 | 1400 | m-freibauer |
| 59 | Der Läufer sichert die Umwandlung | leichtfiguren | w | gewinn | offen | 4 | 0,03 × 0,4 × 0,42 = 0,00504 | 1400 | m-freibauer |
| 60 | Der Randbauer auf der siebten Reihe hält remis | damenendspiele | b | remis | offen | 4 | 0,02 × 0,5 × 0,5 = 0,005 | 1600 | – |
| 61 | Die neue Dame kommt mit Schach | damenendspiele | w | gewinn | offen | 5 | 0,02 × 0,5 × 0,48 = 0,0048 | 1600 | m-freibauer |
| 62 | Der eigene König sperrt den Randbauern | bauernendspiele | w | remis | offen | 3 | 0,03 × 0,4 × 0,4 = 0,0048 | 1600 | – |
| 63 | Der Springer blockiert den Randbauern | leichtfiguren | w | remis | offen | 4 | 0,03 × 0,4 × 0,4 = 0,0048 | 1600 | m-blockade |
| 64 | Der Springer deckt das Umwandlungsfeld | leichtfiguren | w | gewinn | offen | 4 | 0,03 × 0,4 × 0,4 = 0,0048 | 1400 | m-freibauer |
| 65 | Der Randbauer rettet sich gegen den Turm | turmendspiele | b | remis | offen | 4 | 0,03 × 0,4 × 0,4 = 0,0048 | 1600 | – |
| 66 | Den Freibauern mit König und Springer stoppen | leichtfiguren | w | remis | offen | 4 | 0,03 × 0,4 × 0,38 = 0,00456 | 1600 | – |
| 67 | Dame gegen Läuferbauer | damenendspiele | b | remis | offen | 4 | 0,02 × 0,5 × 0,45 = 0,0045 | 1600 | – |
| 68 | Der Springer beseitigt den letzten Bauern | leichtfiguren | w | remis | offen | 4 | 0,03 × 0,4 × 0,35 = 0,0042 | 1400 | – |
| 69 | Der nahe König gegen den Läuferbauern | damenendspiele | w | gewinn | offen | 4 | 0,02 × 0,5 × 0,4 = 0,004 | 1800 | – |
| 70 | Die Vancura-Stellung | turmendspiele | b | remis | offen | 5 | 0,02 × 0,5 × 0,4 = 0,004 | 2200 | – |
| 71 | Patt nach dem Damenopfer | umwandlungen-rettungen | w | remis | offen | 4 | 0,01 × 0,7 × 0,52 = 0,00364 | 1600 | – |
| 72 | Der richtige Läufer beim Randbauern | leichtfiguren | w | gewinn | offen | 4 | 0,02 × 0,4 × 0,45 = 0,0036 | 1600 | – |
| 73 | Patt nach dem Turmopfer | umwandlungen-rettungen | w | remis | offen | 4 | 0,01 × 0,7 × 0,5 = 0,0035 | 1600 | – |
| 74 | Das Läuferopfer gegen den letzten Bauern | umwandlungen-rettungen | w | remis | offen | 4 | 0,02 × 0,4 × 0,41 = 0,00328 | 1600 | – |
| 75 | Der König unterstützt den Turm gegen den Randbauern | turmendspiele | w | gewinn | offen | 4 | 0,02 × 0,4 × 0,4 = 0,0032 | 1600 | – |
| 76 | Das Springeropfer gegen den letzten Bauern | umwandlungen-rettungen | w | remis | offen | 4 | 0,02 × 0,4 × 0,39 = 0,00312 | 1600 | – |
| 77 | Der Läufer opfert sich gegen verbundene Bauern | leichtfiguren | w | remis | offen | 5 | 0,02 × 0,4 × 0,38 = 0,00304 | 1600 | – |
| 78 | Der Turm gegen weit getrennte Freibauern | turmendspiele | w | gewinn | offen | 5 | 0,02 × 0,4 × 0,35 = 0,0028 | 1800 | – |
| 79 | Der blockierte Randbauer auf der siebten Reihe | bauernendspiele | w | remis | offen | 3 | 0,03 × 0,3 × 0,3 = 0,0027 | 1400 | – |
| 80 | Springer und Randbauer gegen den König | leichtfiguren | w | gewinn | offen | 4 | 0,02 × 0,4 × 0,3 = 0,0024 | 1800 | – |
| 81 | Der Läufer beseitigt die Springerblockade | leichtfiguren | w | gewinn | offen | 5 | 0,01 × 0,4 × 0,42 = 0,00168 | 1800 | m-blockade |
| 82 | Der Springer beseitigt die Blockade | leichtfiguren | w | gewinn | offen | 5 | 0,01 × 0,4 × 0,4 = 0,0016 | 1800 | m-blockade |
| 83 | Die Dame blockiert verbundene Freibauern | damenendspiele | w | gewinn | offen | 5 | 0,01 × 0,4 × 0,38 = 0,00152 | 1800 | – |
| 84 | Die Springerumwandlung gabelt König und Dame | umwandlungen-rettungen | w | gewinn | offen | 5 | 0,005 × 0,6 × 0,5 = 0,0015 | 1800 | m-gabel |
| 85 | Matt mit zwei Läufern | grundmatts | w | gewinn | offen | 4 | 0,01 × 0,5 × 0,3 = 0,0015 | 2000 | – |
| 86 | Turmunterverwandlung gegen Patt | umwandlungen-rettungen | w | gewinn | offen | 3 | 0,005 × 0,6 × 0,42 = 0,00126 | 1800 | – |
| 87 | Rétis Rettung | bauernendspiele | w | remis | offen | 4 | 0,005 × 0,5 × 0,5 = 0,00125 | 2000 | – |
| 88 | Springerunterverwandlung mit Schach | umwandlungen-rettungen | w | remis | offen | 4 | 0,005 × 0,6 × 0,4 = 0,0012 | 1800 | – |
| 89 | Turm gegen Läufer: die richtige Ecke | leichtfiguren | b | remis | offen | 4 | 0,01 × 0,4 × 0,3 = 0,0012 | 2200 | m-festung |
| 90 | Matt mit Läufer und Springer | grundmatts | w | gewinn | offen | 4 | 0,003 × 0,5 × 0,2 = 0,0003 | 2200 | – |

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

`n-durchbruch` (Rang 35) ist die einzige Startstellung mit mehr als sieben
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
