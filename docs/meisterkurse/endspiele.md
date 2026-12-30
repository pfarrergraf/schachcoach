# Endspielauswahl für die Meisterkurse

## Stand und Umfang

Viertes Paket von KN.1: 120 von geplanten 200 Stellungen. Alle 25 vorhandenen
Endspiele sind über `vorhanden` genau einmal zugeordnet. Die Kennungen
`n-turmmatt`, `n-schluesselfelder` und `n-lucena` sind für die Pilotkurse reserviert.
Die JSON-Datei ist eine Liste gemäß der Schnittstelle in TASKS.md.

Die drei Pilotendspiele sind vollständig gegen die Lichess-Tablebase geprüft
(Lehrfolge, Fehler, Baum). Der achtsteinige Bauerndurchbruch ist mit Stockfish
Tiefe 30 berechnet. Für alle übrigen Einträge mit höchstens sieben Steinen
prüft `node tools/kurs-tb.mjs --liste` das Urteil der Startstellung
(`pruefung: "tablebase"`, `urteil` mit Quelle). Bisher ist das nur das Urteil:
Lehrfolge, Fehler und Baum fehlen dort überwiegend noch (KN.3).

### KN.6: Serienpakete

Für `n-opposition`, `n-quadrat`, `n-damenmatt`, `n-sechste`, `n-halten`,
`n-turm-grundreihenmatt`, `n-fern`, `n-reserve-tempo`, `n-springergabel-turm`
`n-turm-hinter-freibauer`, `n-philidor`, `n-vancura`, `n-kurze-seite`,
`n-falscher-laeufer`, `n-bauernrennen`, `n-koenigsdurchbruch`,
`n-turm-aktiver-koenig`, `n-turm-abschneiden`, `n-turm-siebte-reihe`,
`n-turm-spiess`, `n-gedeckter-freibauer`, `n-laeuferspiess-turm` und
`n-turm-bauer`, `n-ungleiche-laeufer`, `n-randbauer` und
`n-turm-abtausch-freibauer` erzeugt das Werkzeug zusätzlich die Vorführung und ein bis drei Fehlzugfragen.
Bei Gewinn geht es bis zum Matt: `folge` endet gegebenenfalls schon bei der
Umwandlung, `bisMatt` enthält dann den Rest. Im Remis endet die Vorführung
mit Patt, Materialremis, Zugwiederholung oder der 50-Züge-Regel; das genaue
Tablebase-Urteil bleibt nach jedem Halbzug erhalten.

Die Pläne beginnen mit dem seitlichen Königsschritt in die Opposition,
dem Lauf des entfernten Freibauern, dem Absperren mit der Dame, dem König
vor dem Bauern beziehungsweise der direkten Opposition beim Halten.
Jeder geplante Zug muss das Ziel halten. Danach folgt der kürzeste Gewinn,
der Gegner wählt die längste Gegenwehr (DTM, falls vorhanden, sonst DTZ).
Im Remis darf der Angreifer seinen Bauern vorbringen, solange das Remis
erhalten bleibt; identische Stellungen bekommen identische Antworten.
In den Remis-Kursen des dritten Pakets gibt `SERIENGEGNER` die Lehrbuchversuche
des Angreifers vor (jeder Zug muss das Remis halten, sonst gilt die alte
Regel). Weil jede Wahl je Stellung gilt, mündet die Folge in eine echte
Zugwiederholung beziehungsweise beim falschen Läufer ins Patt nach Kh6,
statt den Bauern sinnlos herzugeben.

Im Repository stehen nur `plan`, `folge`, `bisMatt`, `ende`, `fehler` und
das Starturteil. `auch`, `baum` und sämtliche Tablebase-Antworten liegen unter
`~/.local/share/schachcoach/kurse/tb/serie/<id>.json`; ist die Hauptablage
nicht beschreibbar, wird `/tmp/schachcoach-kurse/tb/serie/` verwendet.
Die Alternativen und Gegenantworten umfassen auch den Abschnitt nach der
Umwandlung. Fehlzugfragen betreffen falsche Königstempi, Bauernvorstöße
und Pattfallen. Sie wiederholen weder dieselbe Frage an derselben Stellung
noch denselben Fehlzug mehrfach und fragen keine themenfremden
Unterverwandlungen ab. Beim Damenmatt steht die Pattfalle in einem eigens
belegten Nebenweg (`fehler[].vor`): Der Hauptweg gegen zäheste Verteidigung
enthält keine solche Gelegenheit. Der Nebenweg erhält bei jedem Aufbauzug
das Gewinnurteil, behauptet aber keine zäheste Verteidigung.
Die Widerlegung eines Fehlers zeigt bis zu vier beste Halbzüge mit
anschließendem exaktem Tablebase-Urteil; sie behauptet kein erzwungenes Matt.
Beim Grundreihenmatt erzwingt Ta8+ Tb8 Txb8# das Matt. Die Fehlzugfrage
Ra7 lenkt auf die siebte Reihe ab und verpasst den zwingenden Gewinn;
die Widerlegung ist nur h6 (Luft): Gegen Turm und zwei Mehrbauern fällt
das Tablebase-Urteil auf Verlust, nicht bloß auf Remis.
Kuratierte Fehlzugfragen ersetzen die automatisch gesammelten Königstempi.
Beim Turmtausch vor der Umwandlung (neue Startstellung
`3r4/4k3/8/2K5/1P6/8/8/3R4 w`, Matt in 31) gewinnen nur `Rxd8`, `Re1+` und
`Rb1`; der Tausch ist der schnellste Weg. Nach `Rxd8 Kxd8` gewinnen nur die
Königszüge `Kb6`, `Kc6`, `Kb5` und `Kd6`, der Bauernzug `b5` hält nur remis.
Belegter Lehrweg: `Rxd8 Kxd8 Kb6 Kd7 b5 … b8=Q` (13 Halbzüge, 18 weitere bis
Matt): erst tauschen, dann der König vor den Bauern, erst danach zieht er.
Fehlzüge: das verfrühte `b5` nach dem Tausch (`Kc7` stellt sich vor den
Bauern) und `Rh1` statt des Tauschs (`Rc8+` treibt den König weg), beide
remis. 291 Stellungen sind offline belegt; der zweite Erzeugungslauf war
bytegleich und brauchte null neue Tablebase-Abfragen.
Beim Reservetempo gewinnt nur h3: Nach h4 h5 hat Weiß kein Tempo mehr und
steht selbst im Zugzwang (Verlust). Bei der Springergabel lässt a4 das
Schach Sf6+ aus und hält nur remis. Beim Turm hinter dem Freibauern sind
Kd4 (der Turm bleibt seitlich) und b7 zu früh (im belegten Nebenweg
Tb1 Kg6 b6 Kf5) je nur remis.
Philidor: Ta6, nach e6 Ta1 und Schach von hinten; Fehler sind der Turmtausch
Th3 ins verlorene Bauernendspiel, das passive Ta8 nach e6 und Kf8 statt Td1+.
Vancura: Der Turm greift a6 von der Seite an und schacht, sobald der König
naht; Fehler sind Kf7 (König zum Bauern), Tf1 (verlässt die sechste Reihe)
und das Warten Kg7, wenn der König b6 erreicht. Kurze Seite: Kf8, danach
Seitenschach von der langen Seite; Fehler sind Kd8 (lange Seite) und Te1
(Angriff von hinten). Falscher Läufer: Der König läuft nach h8; Kf6 und
Kf7 greifen den Bauern an und verlieren.
Bauernrennen: Weiß läuft sofort, a6, a7, a8=D; die Dame auf a8 deckt h1
über die lange Diagonale, Schwarz kommt nicht mehr zur Umwandlung. Der
Fehler Kb2 (der König will den h-Bauern aufhalten) kostet genau das Tempo:
h3 a6 h2 a7 h1=D, die schwarze Dame deckt a8, Weiß verliert.
Königsdurchbruch: Nur Kd4 hält den Gewinn; der Rückzug Kd2 gibt ihn zum
Remis ab. Aktiver König im Turmendspiel: Kf6 führt den König vor den Bauern;
das sofortige Schach Ta8+ hält nur remis. Beide Gewinnlinien führen gegen
zäheste Verteidigung bis zum Matt. Die Fehlzugfragen
stehen jeweils vor dem ersten Zug und sind mit Widerlegung belegt.
Abschneiden: Td1 sperrt den schwarzen König vom e-Bauern ab; e6 zu früh
gibt den Gewinn zum Remis ab. Siebte Reihe: Weiß steht im Bauernschach,
Kxg6 nimmt den Schach gebenden Bauern und hält den Gewinn. Der Turm auf
b7 sperrt dabei die siebte Reihe; Ke5 statt Schlagen hält nur remis.
Turmspieß: Th1+ zwingt den König von der h-Linie und gewinnt den Turm
auf h8. Das Schach Te5+ verpasst den Spieß und hält nur remis.

Gedeckter Freibauer (neue Startstellung 8/8/3k4/3Pp3/4P2p/3K4/8/8 w,
Matt in 51 Halbzügen; die alte Stellung hatte den weißen König im Schach
durch e5, jeder Zug gewann und Kxe5 nahm die Idee vorweg): e4 deckt d5,
der schwarze König muss vor dem Bauern bleiben. Nur Ke2 und Ke3 gewinnen,
der König holt den h-Bauern (Kxh2) und kehrt dann über c4 und c5 zurück.
Der Fehlzug Kc4 stützt den Freibauern, statt den h-Bauern aufzuhalten, und
verliert (h3, h2, h1=D). Läuferspieß: Lb2+ spießt König und Turm auf der
langen Diagonale, Lxh8, der c-Bauer läuft bis zur Umwandlung mit Matt (c8=D#);
Kf4 statt des Schachs hält nur remis. Turm gegen Bauer: Tf5 sperrt die
fünfte Reihe, der Bauer läuft ohne seinen König, Matt in 41 Halbzügen;
Tb1 hinter den Bauern lässt den König nach vorn und hält nur remis.

Entfernter Freibauer (neue Startstellung 8/8/3k2p1/8/P3K1P1/8/8/8 w,
Matt in 29): a5 ist der Köder, Weiß geht mit Kf4, Kg5 zum g-Bauern,
Schwarz nimmt a5, Kxg6 und der g-Bauer läuft durch. Die Stellung verzeiht
in den ersten Zügen jeden König- und Bauernzug; der Fehlzug steht deshalb
auf einem belegten Nebenweg am Ende: Mit Bauer g5 gegen König d6 hält nur
Kf6 (bzw. g6, Kg6, Kg4) den Gewinn, der Rückzug Kf4 lässt Ke6 zu, remis.
`vergleich` liefert zwei belegte Gegenbeispiele mit bester Gegenwehr:
8/8/2k5/8/1P1K3p/7P/8/8 w ist remis (nach b5+ Kxb5 holt Weiß den h-Bauern,
Schwarz erreicht h8), der Zwilling 8/8/2k5/8/1P1K2p1/6P1/8/8 w gewinnt
(Matt in 37; nach Kxg4 wird der König vom g-Bauern verdrängt, Folge bis
zur Umwandlung). Belege beider Folgen liegen mit in serie/n-fern.json.

Fortsetzbar wiederholen, stets unter der gemeinsamen Netzsperre:

```sh
flock "$HOME/.local/share/schachcoach/kurse/tb/netz.lock" node tools/kurs-tb.mjs --serie
```

Jedes fertige Endspiel wird einzeln gespeichert. Wiederholungen lesen den
Rohcache; `--offline` verbietet neue Abfragen. Die Tests prüfen die legalen
Folgen und Enden ohne Netz und vergleichen sie bei vorhandener externer
Ablage zusätzlich mit jedem Tablebase-Beleg, den Alternativen und der
zähesten Gegenwehr. Die bisherige Grenze von 40 Halbzügen nach der
Umwandlung entfällt; der gesamte Lauf bleibt auf 240 Halbzüge begrenzt.

Serienpakete einschließlich der beiden aktiven Könige (30.12.):

| Kennung | Folge | Nach Umwandlung bis Matt | Ende | Fehler | Tablebase-Belege |
| --- | ---: | ---: | --- | ---: | ---: |
| n-opposition | 25 | 16 | Matt | 3 | 283 |
| n-quadrat | 7 | 18 | Matt | 1 | 252 |
| n-damenmatt | 17 | 0 | Matt | 1 | 244 |
| n-sechste | 9 | 12 | Matt | 3 | 191 |
| n-halten | 11 | 0 | blanke Könige nach e8=D+ Kxe8 | 3 | 35 |
| n-turm-grundreihenmatt | 3 | 0 | Matt | 1 | 6 |
| n-fern | 17 | 14 | Matt | 1 | 328 |
| n-reserve-tempo | 17 | 16 | Matt | 1 | 273 |
| n-springergabel-turm | 17 | 14 | Matt | 1 | 294 |
| n-turm-hinter-freibauer | 21 | 34 | Matt | 2 | 332 |
| n-philidor | 13 | 0 | Zugwiederholung | 3 | 52 |
| n-vancura | 21 | 0 | Zugwiederholung | 3 | 40 |
| n-kurze-seite | 14 | 0 | Zugwiederholung | 2 | 22 |
| n-falscher-laeufer | 12 | 0 | Patt nach Kh6 | 2 | 26 |
| n-bauernrennen | 5 | 22 | Matt | 1 | 282 |
| n-koenigsdurchbruch | 39 | 10 | Matt | 1 | 215 |
| n-turm-aktiver-koenig | 33 | 30 | Matt | 1 | 376 |
| n-turm-abschneiden | 25 | 28 | Matt | 1 | 325 |
| n-turm-siebte-reihe | 29 | 18 | Matt | 1 | 305 |
| n-turm-spiess | 33 | 0 | Matt | 1 | 299 |
| n-gedeckter-freibauer | 39 | 12 | Matt | 1 | 314 |
| n-laeuferspiess-turm | 33 | 0 | Matt (c8=D#) | 1 | 230 |
| n-turm-bauer | 41 | 0 | Matt | 1 | 310 |

Längen sind Halbzüge. Die 23 Endspiele belegen **5021 unterschiedliche Stellungen**;
die Zählung umfasst die Alternativen und Fehlerwege. Diese Belege stammen
aus zwischengespeicherten Tablebase-Abfragen, nicht aus Engine-Schätzungen.
Die vollständige Liste mit 120 Einträgen belegt jetzt 193660 Bytes.
Eine Offline-Wiederholung des Pakets erzeugt dieselbe Datei bytegleich und
verursacht null neue Tablebase-Abfragen. Neue Belege wurden in mehreren
fortsetzbaren Läufen ergänzt; die Zahl 5021 zählt daher die eindeutigen
belegten Stellungen, nicht nur die Abfragen des letzten Teilaufrufs.

Die 30 Stellungen des vierten Pakets wurden vor der Aufnahme gegen die
Tablebase geprüft. Entwürfe, deren Ziel nicht stimmte, wurden gestrichen
(Blockade-Schlüsselfelder, Bauer auf der fünften) oder mit neuem Titel und
neuem Ziel aufgenommen: Bei ungleichen Läufern und bei zwei Bauern auf der
zweiten Reihe gegen den Turm gewinnen die Bauern. Das Ziel wurde also nicht
schöngeredet, sondern die Lehre neu benannt.

Auch `n-vierte-reihe-opposition` und `n-zwei-gegen-einen` entstanden aus
Entwürfen, deren erstes Ziel die Tablebase widerlegt hatte.

**Berichtigung der 15 älteren Einträge (30.12.).** Die Startstellungen von 15
älteren Einträgen widersprachen der Tablebase. Alle 15 sind jetzt so
umgestellt, dass Titel, Lehre und Ziel stimmen; Kennung, Gruppe und
Lerngewinn bleiben, die Ränge verschieben sich nicht.
Im zweiten Serienpaket kamen zwei weitere Einträge hinzu, mit dem
Bauernrennen ein dritter: Ihre alten Stellungen stimmten mit der Tablebase
überein, ließen aber keinen Fehlzug zu (n-reserve-tempo,
n-turm-hinter-freibauer, n-bauernrennen; die drei Zeilen vor der
Springerunterverwandlung).

| Eintrag | Fehler der alten Stellung | Berichtigung |
| --- | --- | --- |
| n-koenigsdurchbruch | f4/f5 allein: remis | dazu a4/a5, König e3 gegen d6; nur Kd4 gewinnt, der König dringt über c4–b5 oder e5 ein |
| n-ferne-opposition | Bauer e3, König dahinter: remis | f4/f5 und h4/h5, König e3 gegen d8; nur Kd4 (ferne Opposition, drei Felder dazwischen) gewinnt |
| n-turm-aktiver-koenig | Schwarzer König auf g8 hält remis | König auf d8, Weiß gewinnt nur mit f5 oder Kf6 |
| n-turm-abschneiden | remis | Ra1, Lehrzug Rd1 schneidet den König auf der c-Linie ab |
| n-turm-siebte-reihe | für Weiß verloren | Bauer a2 statt Turm auf b1; nur Kxg6 gewinnt |
| n-laeuferspiess-turm | a-Bauer mit falschem Läufer: remis | Bauer c2; nur Bb2+ gewinnt |
| n-bauernhebel | Bauern starr blockiert, kein Hebel | a4/b5 gegen b6; nur der Hebel a5 gewinnt |
| n-turm-seitenschach | für den Verteidiger verloren | König kurze Seite f8, Turm lange Seite a5 |
| n-doppelbauer | Doppelbauer auf der e-Linie gewinnt | Doppelter Randbauer a2/a3; Lernseite jetzt Schwarz |
| n-dame-randbauer-remis | weißer König zu nah | weißer König auf h8 |
| n-randbauer-abgedraengt | a8=D gewinnt sofort | König a8 vor dem Bauern, nur Kc8 hält; Lernseite jetzt Schwarz |
| n-turm-randbauer-remis | König schlägt den Turm auf b1 | Turm c1; nur Kb2 oder Kb3 hält |
| n-laeufer-randbauer-richtig | Läufer auf g4 ist der falsche | Läufer auf f4 (Farbe des Umwandlungsfelds) |
| n-springerunterverwandlung-gabel | a-Bauer: remis nach der Gabel | Bauer c2; nur g8=N+ gewinnt |
| n-reserve-tempo | jeder Zug gewinnt, Schwarz hat kein Tempo (kein Fehlzug möglich) | Trebuchet d4/d5, Könige c5 und e4, Bauern h2 gegen h6; nur h3 gewinnt, h4 verliert |
| n-turm-hinter-freibauer | a8=D ist Matt in einem Zug, jeder Zug gewinnt | Turm und b5 gegen Turm b8, König h7 abgeschnitten; nur Tb1 (hinter den Bauern) oder Th1+ gewinnt |
| n-bauernrennen | Bauer h5: jeder Zug gewinnt (kein Fehlzug möglich) | Bauer h4; nur a6 gewinnt, nach jedem Königszug wandelt Schwarz auf h1 um und deckt a8 |
| n-springerunterverwandlung-schach | g8=D gewinnt, die Gabel hält nur remis | Schwarz verteidigt: Bauer e2 gegen König f3 und Dame d3; nur e1=N+ hält, e1=D verliert; Lernseite jetzt Schwarz |

Bei n-doppelbauer, n-randbauer-abgedraengt und
n-springerunterverwandlung-schach bleibt das Ziel remis. Die Lehre ist aber
eine Verteidigung, darum ist die Lernseite jetzt Schwarz. Das Ziel wurde
nicht an die alte Stellung angepasst: Die Stellungen sind neu, und die
Tablebase bestätigt das Remis für Schwarz.

Die Ersatzstellungen für Königsdurchbruch, ferne Opposition und
Springerunterverwandlung stammen aus Suchläufen über die Tablebase.
Gefiltert wurde nach: gewonnen bzw. gehalten, und nur der Lehrzug (höchstens
drei gleichwertige Königszüge) erreicht das Ziel. Ohne brauchbaren Treffer
blieben: f4/f5 allein (gewinnt nur durch sofortiges Kxf5), König und Bauer
auf e4/d4 gegen König (ferne Opposition entscheidet dort nie allein) und der
weiße Springer mit Schach auf g8 gegen Turm und Bauer.

Tablebase-Abfragen (eindeutige Stellungen im Cache) bis zum vierten Paket: **754**. Davon 626 für
die Piloten (479 bis zum ersten Pilotstand, 32 für die Mattfolgen nach der
Umwandlung, 115 für Lehrfolge, Fehlzüge, Widerlegungen und die Fehlersuche am
30.12.), 42 für die Kandidaten des vierten Pakets und 86 für die
Startstellungen der älteren Einträge. Für die Berichtigung der 15 älteren
Einträge kamen Kandidatenproben und Suchläufe über die Tablebase hinzu; der
Cache umfasst damit **2624** Stellungen (Stand 30.12.). Wiederholungen lesen den Cache;
zusätzliche HTTP-Aufrufe wegen Drosselung sind darin nicht enthalten.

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

`--liste` ordnet bei jedem Lauf neu nach Gewicht und bricht ab, wenn sich
dabei der Rang eines Pilotkurses (`kurse/n-*.json`, Spur ka) verschieben
würde. Deshalb liegen alle Gewichte des vierten Pakets unter dem von Lucena
(0,036). Die Ränge der übrigen Einträge können sich beim Ausbau auf 200
weiter verschieben; die Kennungen bleiben. KN.1 bleibt bis dahin offen.

## Auswahl

Urteil „offen“ bedeutet: noch kein in diesem Kursplan belegtes Ergebnis. Die
Tabelle schreibt `node tools/kurs-tb.mjs --liste` aus der JSON-Datei neu.
Die Spalte Ziel bezieht sich auf die Seite des Lernenden; die Zugfarbe steht in der FEN.

| Rang | Name | Gruppe | Seite | Ziel | Urteil | Steine | H × V × Ü = Gewicht | Stufe | Muster |
| ---: | --- | --- | :---: | --- | --- | ---: | ---: | ---: | --- |
| 1 | Die Opposition gewinnen | bauernendspiele | w | gewinn | win | 3 | 0,2 × 0,5 × 1 = 0,1 | 1400 | m-zugzwang |
| 2 | Die Schlüsselfelder | bauernendspiele | w | gewinn | win | 3 | 0,18 × 0,5 × 1 = 0,09 | 1400 | m-zugzwang |
| 3 | Die Quadratregel | bauernendspiele | w | gewinn | win | 3 | 0,2 × 0,45 × 0,9 = 0,081 | 1400 | m-freibauer |
| 4 | Matt mit der Dame | grundmatts | w | gewinn | win | 3 | 0,15 × 0,5 × 0,9 = 0,0675 | 1400 | – |
| 5 | Matt mit dem Turm | grundmatts | w | gewinn | win | 3 | 0,12 × 0,5 × 0,9 = 0,054 | 1400 | – |
| 6 | König vor dem Bauern | bauernendspiele | w | gewinn | win | 3 | 0,12 × 0,5 × 0,8 = 0,048 | 1400 | m-zugzwang |
| 7 | Bauernendspiel halten | bauernendspiele | b | remis | draw | 3 | 0,12 × 0,5 × 0,75 = 0,045 | 1400 | m-zugzwang |
| 8 | Das Bauernrennen berechnen | bauernendspiele | w | gewinn | win | 4 | 0,12 × 0,5 × 0,7 = 0,042 | 1400 | m-freibauer |
| 9 | Der entfernte Freibauer | bauernendspiele | w | gewinn | win | 5 | 0,1 × 0,5 × 0,8 = 0,04 | 1600 | m-freibauer |
| 10 | Grundreihenmatt im Turmendspiel | turmendspiele | w | gewinn | win | 6 | 0,08 × 0,6 × 0,8 = 0,0384 | 1400 | m-grundreihe |
| 11 | Der aktive König dringt ein | bauernendspiele | w | gewinn | win | 6 | 0,1 × 0,45 × 0,8 = 0,036 | 1600 | m-zugzwang |
| 12 | Lucena: die Brücke bauen | turmendspiele | w | gewinn | win | 5 | 0,08 × 0,5 × 0,9 = 0,036 | 1600 | – |
| 13 | Das Reservetempo des Bauern | bauernendspiele | w | gewinn | win | 6 | 0,1 × 0,5 × 0,7 = 0,035 | 1600 | m-zugzwang |
| 14 | Die Springergabel gewinnt den letzten Turm | leichtfiguren | w | gewinn | win | 5 | 0,06 × 0,6 × 0,95 = 0,0342 | 1400 | m-gabel |
| 15 | Philidor: das Turmendspiel halten | turmendspiele | b | remis | draw | 5 | 0,08 × 0,5 × 0,85 = 0,034 | 1600 | – |
| 16 | Der aktive König im Turmendspiel | turmendspiele | w | gewinn | win | 5 | 0,1 × 0,4 × 0,8 = 0,032 | 1600 | – |
| 17 | Den König mit dem Turm abschneiden | turmendspiele | w | gewinn | win | 5 | 0,1 × 0,35 × 0,9 = 0,0315 | 1600 | – |
| 18 | Turm hinter dem eigenen Freibauern | turmendspiele | w | gewinn | win | 5 | 0,08 × 0,4 × 0,8 = 0,0256 | 1600 | m-freibauer |
| 19 | Der Turm auf der siebten Reihe | turmendspiele | w | gewinn | win | 7 | 0,08 × 0,4 × 0,75 = 0,024 | 1600 | m-turm-siebte |
| 20 | Der Turmspieß gegen den ungedeckten Turm | turmendspiele | w | gewinn | win | 4 | 0,05 × 0,6 × 0,8 = 0,024 | 1400 | m-spiess |
| 21 | Der gedeckte Freibauer | bauernendspiele | w | gewinn | win | 6 | 0,08 × 0,4 × 0,7 = 0,0224 | 1600 | m-freibauer |
| 22 | Der Läuferspieß gewinnt den Turm | leichtfiguren | w | gewinn | win | 5 | 0,04 × 0,6 × 0,9 = 0,0216 | 1400 | m-spiess |
| 23 | Turm gegen Bauer | turmendspiele | w | gewinn | win | 4 | 0,06 × 0,5 × 0,7 = 0,021 | 1600 | – |
| 24 | Ungleichfarbige Läufer | leichtfiguren | w | remis | draw | 6 | 0,06 × 0,5 × 0,7 = 0,021 | 1600 | m-festung, m-blockade |
| 25 | Der Bauernhebel schafft einen Freibauern | bauernendspiele | w | gewinn | win | 5 | 0,06 × 0,45 × 0,7 = 0,0189 | 1600 | m-bauernhebel, m-freibauer |
| 26 | Der Randbauer | bauernendspiele | w | remis | draw | 3 | 0,06 × 0,5 × 0,6 = 0,018 | 1400 | – |
| 27 | Turmtausch vor der Umwandlung | turmendspiele | w | gewinn | win | 5 | 0,05 × 0,5 × 0,7 = 0,0175 | 1600 | m-freibauer |
| 28 | Bauer auf der vierten: Opposition vor dem König | bauernendspiele | b | remis | draw | 3 | 0,06 × 0,45 × 0,6 = 0,0162 | 1600 | m-zugzwang |
| 29 | Die entfernte Opposition | bauernendspiele | w | gewinn | win | 6 | 0,05 × 0,5 × 0,6 = 0,015 | 1800 | m-zugzwang |
| 30 | Philidor: Schachs von hinten | turmendspiele | b | remis | draw | 5 | 0,05 × 0,5 × 0,6 = 0,015 | 1800 | – |
| 31 | Seitenschachs gegen den Freibauern | turmendspiele | b | remis | draw | 5 | 0,05 × 0,5 × 0,6 = 0,015 | 1800 | – |
| 32 | Der Damenspieß gewinnt die Dame | damenendspiele | w | gewinn | win | 5 | 0,03 × 0,6 × 0,8 = 0,0144 | 1400 | m-spiess |
| 33 | Verbundene Freibauern ohne Königshilfe | bauernendspiele | w | gewinn | win | 4 | 0,06 × 0,4 × 0,6 = 0,0144 | 1400 | m-freibauer |
| 34 | Getrennte Freibauern halten den König fern | bauernendspiele | w | gewinn | win | 4 | 0,05 × 0,4 × 0,6 = 0,012 | 1600 | m-freibauer |
| 35 | Die kurze Seite | turmendspiele | b | remis | draw | 5 | 0,04 × 0,5 × 0,6 = 0,012 | 1800 | – |
| 36 | Matt statt Patt mit der Dame | grundmatts | w | gewinn | win | 3 | 0,05 × 0,6 × 0,4 = 0,012 | 1400 | – |
| 37 | Den gegnerischen Freibauern von hinten angreifen | turmendspiele | w | gewinn | win | 4 | 0,05 × 0,4 × 0,6 = 0,012 | 1600 | m-freibauer |
| 38 | Der Bauerndurchbruch | bauernendspiele | w | gewinn | win | 8 | 0,03 × 0,6 × 0,6 = 0,0108 | 1600 | m-freibauer, m-ablenkung |
| 39 | Matt mit zwei Türmen | grundmatts | w | gewinn | win | 4 | 0,06 × 0,3 × 0,6 = 0,0108 | 1400 | – |
| 40 | Mit Schach den letzten Turm gewinnen | damenendspiele | w | gewinn | win | 4 | 0,03 × 0,5 × 0,7 = 0,0105 | 1400 | – |
| 41 | Im Bauernrennen mit Schach umwandeln | bauernendspiele | w | gewinn | win | 4 | 0,04 × 0,5 × 0,5 = 0,01 | 1600 | m-freibauer |
| 42 | Zwei gegen einen: das Reservetempo behalten | bauernendspiele | w | gewinn | win | 5 | 0,05 × 0,4 × 0,5 = 0,01 | 1800 | m-zugzwang, m-freibauer |
| 43 | Dauerschach mit der Dame | umwandlungen-rettungen | w | remis | draw | 6 | 0,03 × 0,6 × 0,5 = 0,009 | 1600 | m-dauerschach |
| 44 | Damentausch in das gewonnene Bauernendspiel | damenendspiele | w | gewinn | win | 5 | 0,03 × 0,5 × 0,6 = 0,009 | 1600 | m-freibauer |
| 45 | Mit der Springergabel den Bauern stoppen | leichtfiguren | w | remis | draw | 4 | 0,03 × 0,5 × 0,6 = 0,009 | 1600 | m-gabel |
| 46 | Zwei verbundene Bauern im Turmendspiel | turmendspiele | w | gewinn | win | 6 | 0,04 × 0,4 × 0,55 = 0,0088 | 1800 | m-freibauer |
| 47 | Dame gegen Bauer | damenendspiele | w | gewinn | win | 4 | 0,03 × 0,5 × 0,55 = 0,00825 | 1600 | – |
| 48 | Der Läufer stoppt den Freibauern von fern | leichtfiguren | w | remis | draw | 4 | 0,04 × 0,4 × 0,5 = 0,008 | 1400 | – |
| 49 | Frontalschachs gegen den Freibauern | turmendspiele | b | remis | draw | 5 | 0,04 × 0,4 × 0,5 = 0,008 | 1800 | – |
| 50 | Dame gegen Springerbauer auf der siebten Reihe | damenendspiele | w | gewinn | win | 4 | 0,03 × 0,5 × 0,5 = 0,0075 | 1600 | – |
| 51 | Das Dreiecksmanöver | bauernendspiele | w | gewinn | win | 5 | 0,03 × 0,5 × 0,5 = 0,0075 | 1800 | m-zugzwang |
| 52 | Der falsche Läufer | leichtfiguren | b | remis | draw | 4 | 0,03 × 0,5 × 0,5 = 0,0075 | 1600 | m-festung |
| 53 | Der Turmspieß hinter dem Randbauern | turmendspiele | w | gewinn | win | 5 | 0,03 × 0,5 × 0,5 = 0,0075 | 1800 | m-spiess, m-freibauer |
| 54 | Umwandlung mit Schach im Turmendspiel | turmendspiele | w | gewinn | win | 5 | 0,03 × 0,5 × 0,5 = 0,0075 | 1400 | m-freibauer |
| 55 | Der Turm gegen verbundene Freibauern | turmendspiele | w | gewinn | win | 5 | 0,03 × 0,5 × 0,5 = 0,0075 | 1800 | – |
| 56 | Den Freibauern mit Schach erobern | turmendspiele | w | gewinn | win | 4 | 0,04 × 0,4 × 0,45 = 0,0072 | 1400 | – |
| 57 | Ein Bauernopfer öffnet dem König den Weg | bauernendspiele | w | gewinn | win | 5 | 0,03 × 0,45 × 0,5 = 0,00675 | 1800 | m-zugzwang |
| 58 | Passiv gegen den Läuferbauern | turmendspiele | w | gewinn | win | 5 | 0,03 × 0,45 × 0,5 = 0,00675 | 2000 | – |
| 59 | Der König auf g7 hält den Randbauern | turmendspiele | b | remis | draw | 5 | 0,03 × 0,5 × 0,45 = 0,00675 | 1800 | m-festung |
| 60 | Den König vom Randbauern abschneiden | bauernendspiele | w | gewinn | win | 3 | 0,04 × 0,4 × 0,4 = 0,0064 | 1400 | m-freibauer |
| 61 | Gegen den Randbauern nach c8 | bauernendspiele | b | remis | draw | 3 | 0,04 × 0,4 × 0,4 = 0,0064 | 1600 | – |
| 62 | Das Treppenmatt mit Dame und Turm | grundmatts | w | gewinn | win | 4 | 0,04 × 0,3 × 0,5 = 0,006 | 1400 | – |
| 63 | Doppelbauern gegen den Blockadekönig | bauernendspiele | b | remis | draw | 4 | 0,04 × 0,3 × 0,5 = 0,006 | 1600 | – |
| 64 | Der Läufer gegen getrennte Freibauern | leichtfiguren | w | remis | draw | 5 | 0,03 × 0,4 × 0,5 = 0,006 | 1800 | – |
| 65 | Passiv gegen den Springerbauern | turmendspiele | b | remis | draw | 5 | 0,03 × 0,4 × 0,5 = 0,006 | 2000 | – |
| 66 | Der Springerbauer: der einzige Gewinnzug | bauernendspiele | w | gewinn | win | 3 | 0,03 × 0,5 × 0,4 = 0,006 | 1600 | m-zugzwang |
| 67 | Trébuchet: wer zuerst zieht, verliert | bauernendspiele | w | gewinn | win | 4 | 0,02 × 0,6 × 0,5 = 0,006 | 1600 | m-zugzwang |
| 68 | Abtausch gleichfarbiger Läufer gegen den letzten Bauern | leichtfiguren | w | remis | draw | 5 | 0,03 × 0,4 × 0,45 = 0,0054 | 1600 | – |
| 69 | Ungleiche Läufer: verbundene Freibauern mit dem König | leichtfiguren | w | gewinn | win | 6 | 0,03 × 0,4 × 0,45 = 0,0054 | 1800 | m-freibauer |
| 70 | Schlagend mit Schach umwandeln | umwandlungen-rettungen | w | gewinn | win | 4 | 0,02 × 0,5 × 0,52 = 0,0052 | 1400 | m-freibauer |
| 71 | Der Läufer sichert die Umwandlung | leichtfiguren | w | gewinn | win | 4 | 0,03 × 0,4 × 0,42 = 0,00504 | 1400 | m-freibauer |
| 72 | Der Randbauer auf der siebten Reihe hält remis | damenendspiele | b | remis | draw | 4 | 0,02 × 0,5 × 0,5 = 0,005 | 1600 | – |
| 73 | Die neue Dame kommt mit Schach | damenendspiele | w | gewinn | win | 5 | 0,02 × 0,5 × 0,48 = 0,0048 | 1600 | m-freibauer |
| 74 | Gleichfarbige Läufer: der König vor dem Bauern | leichtfiguren | b | remis | draw | 5 | 0,03 × 0,4 × 0,4 = 0,0048 | 1800 | m-blockade |
| 75 | Der eigene König sperrt den Randbauern | bauernendspiele | b | remis | draw | 3 | 0,03 × 0,4 × 0,4 = 0,0048 | 1600 | – |
| 76 | Der Springer blockiert den Randbauern | leichtfiguren | w | remis | draw | 4 | 0,03 × 0,4 × 0,4 = 0,0048 | 1600 | m-blockade |
| 77 | Der Springer deckt das Umwandlungsfeld | leichtfiguren | w | gewinn | win | 4 | 0,03 × 0,4 × 0,4 = 0,0048 | 1400 | m-freibauer |
| 78 | Turm gegen Bauer: den König auf der Reihe abschneiden | turmendspiele | w | gewinn | win | 4 | 0,03 × 0,4 × 0,4 = 0,0048 | 1800 | – |
| 79 | Turm gegen den Läuferbauern auf der zweiten Reihe | turmendspiele | b | remis | draw | 4 | 0,03 × 0,4 × 0,4 = 0,0048 | 1600 | – |
| 80 | Der König vor dem Randbauern hält | turmendspiele | b | remis | draw | 5 | 0,03 × 0,4 × 0,4 = 0,0048 | 1800 | m-festung |
| 81 | Der Randbauer rettet sich gegen den Turm | turmendspiele | b | remis | draw | 4 | 0,03 × 0,4 × 0,4 = 0,0048 | 1600 | – |
| 82 | Den Freibauern mit König und Springer stoppen | leichtfiguren | w | remis | draw | 4 | 0,03 × 0,4 × 0,38 = 0,00456 | 1600 | – |
| 83 | Dame gegen Läuferbauer | damenendspiele | b | remis | draw | 4 | 0,02 × 0,5 × 0,45 = 0,0045 | 1600 | – |
| 84 | Der Springer beseitigt den letzten Bauern | leichtfiguren | w | remis | draw | 4 | 0,03 × 0,4 × 0,35 = 0,0042 | 1400 | – |
| 85 | Der nahe König gegen den Läuferbauern | damenendspiele | w | gewinn | win | 4 | 0,02 × 0,5 × 0,4 = 0,004 | 1800 | – |
| 86 | Zwei Bauern auf der sechsten schlagen den Turm | turmendspiele | w | gewinn | win | 5 | 0,02 × 0,5 × 0,4 = 0,004 | 1800 | m-freibauer |
| 87 | Die Vancura-Stellung | turmendspiele | b | remis | draw | 5 | 0,02 × 0,5 × 0,4 = 0,004 | 2200 | – |
| 88 | Patt nach dem Damenopfer | umwandlungen-rettungen | w | remis | draw | 4 | 0,01 × 0,7 × 0,52 = 0,00364 | 1600 | – |
| 89 | Der richtige Läufer beim Randbauern | leichtfiguren | w | gewinn | win | 4 | 0,02 × 0,4 × 0,45 = 0,0036 | 1600 | – |
| 90 | Patt nach dem Turmopfer | umwandlungen-rettungen | w | remis | draw | 4 | 0,01 × 0,7 × 0,5 = 0,0035 | 1600 | – |
| 91 | Das Läuferopfer gegen den letzten Bauern | umwandlungen-rettungen | w | remis | draw | 4 | 0,02 × 0,4 × 0,41 = 0,00328 | 1600 | – |
| 92 | Turm gegen Springer am König | turmendspiele | b | remis | draw | 4 | 0,02 × 0,4 × 0,4 = 0,0032 | 2000 | m-festung |
| 93 | Der König unterstützt den Turm gegen den Randbauern | turmendspiele | w | gewinn | win | 4 | 0,02 × 0,4 × 0,4 = 0,0032 | 1600 | – |
| 94 | Zwei Bauern auf der zweiten Reihe schlagen den Turm | turmendspiele | b | gewinn | win | 5 | 0,02 × 0,4 × 0,4 = 0,0032 | 1800 | m-freibauer |
| 95 | Das Springeropfer gegen den letzten Bauern | umwandlungen-rettungen | w | remis | draw | 4 | 0,02 × 0,4 × 0,39 = 0,00312 | 1600 | – |
| 96 | Der Läufer opfert sich gegen verbundene Bauern | leichtfiguren | w | remis | draw | 5 | 0,02 × 0,4 × 0,38 = 0,00304 | 1600 | – |
| 97 | Der Turm gegen weit getrennte Freibauern | turmendspiele | w | gewinn | win | 5 | 0,02 × 0,4 × 0,35 = 0,0028 | 1800 | – |
| 98 | Der blockierte Randbauer auf der siebten Reihe | bauernendspiele | w | remis | draw | 3 | 0,03 × 0,3 × 0,3 = 0,0027 | 1400 | – |
| 99 | Springer und Randbauer gegen den König | leichtfiguren | w | gewinn | win | 4 | 0,02 × 0,4 × 0,3 = 0,0024 | 1800 | – |
| 100 | Dame gegen Turm | damenendspiele | w | gewinn | win | 4 | 0,01 × 0,5 × 0,4 = 0,002 | 2000 | m-spiess |
| 101 | Die Festung mit Turm und Bauer gegen die Dame | umwandlungen-rettungen | b | remis | draw | 5 | 0,01 × 0,5 × 0,4 = 0,002 | 2000 | m-festung |
| 102 | Die Dame gegen den Randbauern mit nahem König | damenendspiele | w | gewinn | win | 4 | 0,01 × 0,5 × 0,35 = 0,00175 | 1800 | – |
| 103 | Der Läufer beseitigt die Springerblockade | leichtfiguren | w | gewinn | win | 5 | 0,01 × 0,4 × 0,42 = 0,00168 | 1800 | m-blockade |
| 104 | Der Springer beseitigt die Blockade | leichtfiguren | w | gewinn | win | 5 | 0,01 × 0,4 × 0,4 = 0,0016 | 1800 | m-blockade |
| 105 | Die Dame blockiert verbundene Freibauern | damenendspiele | w | gewinn | win | 5 | 0,01 × 0,4 × 0,38 = 0,00152 | 1800 | – |
| 106 | Die Springerumwandlung gabelt König und Dame | umwandlungen-rettungen | w | gewinn | win | 5 | 0,005 × 0,6 × 0,5 = 0,0015 | 1800 | m-gabel |
| 107 | Matt mit zwei Läufern | grundmatts | w | gewinn | win | 4 | 0,01 × 0,5 × 0,3 = 0,0015 | 2000 | – |
| 108 | Turmunterverwandlung gegen Patt | umwandlungen-rettungen | w | gewinn | win | 3 | 0,005 × 0,6 × 0,42 = 0,00126 | 1800 | – |
| 109 | Rétis Rettung | bauernendspiele | w | remis | draw | 4 | 0,005 × 0,5 × 0,5 = 0,00125 | 2000 | – |
| 110 | Der rasende Turm | umwandlungen-rettungen | b | remis | draw | 5 | 0,005 × 0,6 × 0,4 = 0,0012 | 1800 | – |
| 111 | Springerunterverwandlung mit Schach | umwandlungen-rettungen | b | remis | draw | 4 | 0,005 × 0,6 × 0,4 = 0,0012 | 1800 | – |
| 112 | Turm gegen Läufer: die richtige Ecke | leichtfiguren | b | remis | draw | 4 | 0,01 × 0,4 × 0,3 = 0,0012 | 2200 | m-festung |
| 113 | Turm gegen Springer: der Springer in der Ecke | turmendspiele | w | gewinn | win | 4 | 0,01 × 0,4 × 0,3 = 0,0012 | 1800 | – |
| 114 | Turm und Läufer gegen Turm halten | turmendspiele | b | remis | draw | 5 | 0,01 × 0,35 × 0,3 = 0,00105 | 2200 | – |
| 115 | Turm und Springer gegen Turm halten | turmendspiele | b | remis | draw | 5 | 0,01 × 0,3 × 0,3 = 0,0009 | 2200 | – |
| 116 | Zwei Springer setzen nicht matt | grundmatts | b | remis | draw | 4 | 0,01 × 0,3 × 0,3 = 0,0009 | 1600 | – |
| 117 | Dame gegen Springer | damenendspiele | w | gewinn | win | 4 | 0,005 × 0,4 × 0,3 = 0,0006 | 2000 | – |
| 118 | Die Saavedra-Studie | umwandlungen-rettungen | w | gewinn | win | 4 | 0,002 × 0,6 × 0,5 = 0,0006 | 2200 | – |
| 119 | Turm gegen Läufer: die falsche Ecke | turmendspiele | w | gewinn | win | 4 | 0,005 × 0,4 × 0,3 = 0,0006 | 2200 | – |
| 120 | Matt mit Läufer und Springer | grundmatts | w | gewinn | win | 4 | 0,003 × 0,5 × 0,2 = 0,0003 | 2200 | – |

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

`n-durchbruch` (Rang 38) ist die einzige Startstellung mit mehr als sieben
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
Antworten, `auch`, Fehlzugfragen und ein vollständiger Übungsbaum waren damit
noch nicht abgenommen. Die folgende Serienergänzung schließt diesen Punkt.

### KN.6: Engine-Serie für den achtsteinigen Durchbruch

```sh
STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/kurs-tb.mjs --durchbruch-serie
```

Die bisherige Rechnung unter `engine` bleibt erhalten. Zusätzlich stehen
`folge`, `bisMatt` und zwei `fehler` direkt am Eintrag. Beide Schlagantworten
auf `b6` werden gesondert bis Matt berechnet und liegen unter
`engineSerie.varianten`. Die Hauptfolge folgt der besten berechneten Antwort;
die beiden Schlagvarianten behaupten keine gleiche oder exakte Mattdistanz.

Vor der ersten Umwandlung werden an jeder Lernstellung alle legalen Züge
mit MultiPV und Tiefe 30 geprüft. `auch` enthält alle weiteren Züge ab
200 cp für Weiß. `baum` enthält die beste berechnete Antwort an jeder
Gegnerstellung der drei Vorführlinien sowie nach jedem Zug aus `auch`.
Nach der Umwandlung wird die beste Engine-Linie bis Matt weitergeführt.
Die Fehlerfragen `a6` und `c6` verlangen jeweils eine Bewertung unter
oder gleich −200 cp, auch nach vier besten Halbzügen der Widerlegung.

Das bleibt eine Engine-Einschätzung: kein `tb`, kein exaktes WDL, keine
Tablebase-Mattdistanz. Fehler tragen `ergebnis:'loss'`, `cp`, `sicht:'weiss'`
und die Engine-Quelle statt `tb`. Die alte Startbewertung behält ihre
ursprüngliche Quelle; neue Rechnungen nennen ihre eigene Quelle unter
`engineSerie.quelle`. Ein Kurs muss diese Züge mit Herkunft `E` zeigen.

Vollständige Zugtabellen, `auch` und `baum` liegen ausschließlich außerhalb
des Repos in der nach Eintragsinhalt benannten Datei
`tb/serie/n-durchbruch.<sha256-8>.json`. Einzelsuchen werden fortsetzbar
unter `tb/engine/<binarySha256>/` gespeichert; der Name berücksichtigt
FEN und Suchparameter. Acht Fäden, 256 MB Hash, Tiefe 30. Eine Wiederholung
mit demselben Cache benötigt keine neuen Rechnungen. Die Tests brauchen
weder Netz noch Engine: Sie spielen beide Opfer bis Matt nach und prüfen
vorhandene externe Zugtabellen gegen Alternativen, Gegenwehr und Fehler.

Erzeugter Stand: 97 Stellungsbelege in
`serie/n-durchbruch.a6978131.json`. Hauptfolge: neun Halbzüge bis `c8=Q`,
weitere 28 bis Matt. Nach `axb6`: neun plus 28; nach `cxb6`: neun plus 26.
Zwei Wiederholungsläufe benötigen keine neuen Rechnungen; die externe
Ablage ist bytegleich. Die Plan-Datei umfasst nun 234401 Bytes.

KN.5 bleibt offen: `stufe`/`muster` für die restlichen Einträge und die neue
Rechnung Häufigkeit × Punktverlust × Übertragbarkeit folgen in einer eigenen
Scheibe. Die bisherige Reihenfolge wird in dieser Teilprüfung nicht geändert.

## KN.6: Opposition auf der vierten Reihe (Rang 28)

`n-vierte-reihe-opposition` ist vollständig offline aus den gespeicherten
Tablebase-Antworten erzeugt: neun Halbzüge bis zum Materialremis, drei
Fehlzüge (`Ke6`, `Kb7`, `Kd6`) mit Verlusturteil und bester Gegenwehr.
Schwarz hält mit `Kc6` die Opposition und fängt nach dem Bauernvorstoß die
Umwandlung auf d8 ab. Alle Alternativen und Antworten liegen mit 30
Stellungsbelegen in der externen, nach Inhalt benannten Serienablage
`serie/n-vierte-reihe-opposition.d9a62643.json`. Zwei Erzeugungsläufe sind
bytegleich; neue Tablebase-Abfragen: 0. Die Plan-Datei umfasst danach
198737 Bytes; vollständige Antworttabellen bleiben außerhalb des Repos.

## KN.6: Ferne Opposition (Rang 29)

`n-ferne-opposition` ist vollständig offline belegt. Nur `Kd4` hält den
Gewinn in der Startstellung. Der Lehrweg führt über `Ke5` und `Kxf5` zur
Umwandlung nach 29 Halbzügen; acht weitere Halbzüge zeigen das Matt gegen
zäheste Gegenwehr. Drei Fehler mit Remisurteil und bester Gegenwehr sind
enthalten: der Rückzug `Kd2` am Anfang und zwei verfrühte Bauernvorstöße
(`f7+`, `f7`) im weiteren Verlauf.

258 Stellungsbelege samt Alternativen und Übungsbaum liegen extern unter
`serie/n-ferne-opposition.6a595f59.json`. Zwei Erzeugungsläufe sind bytegleich,
neue Tablebase-Abfragen: 0. Die Plan-Datei umfasst nun 201041 Bytes und
überschreitet damit die bisherige Zielmarke von 200 KB; die Entscheidung
über eine weitere Verlagerung der kompakten Folgen bleibt beim Integrator.

## KN.6: Damenspieß (Rang 32)

`n-dame-spiess` ist vollständig offline belegt: `Qb2+` vertreibt den König
von f6, `Qxh8` gewinnt die Dame. Die Folge führt gegen zäheste Gegenwehr
in 21 Halbzügen bis `Qg1#`. Der verlockende Bauernvorstoß `g7` hält nur
remis: `Qxg7` nimmt den Bauern; die beste Fortsetzung ist mitgeliefert.
Die Fehlzugfrage bleibt beim Spießmotiv, statt ein späteres Damenpatt abzufragen.

246 Stellungsbelege samt Alternativen und Übungsbaum liegen extern unter
`serie/n-dame-spiess.1d3f7984.json` (in dieser Sandbox unter
`/tmp/schachcoach-kurse/tb/`). Zwei Erzeugungsläufe sind bytegleich,
neue Tablebase-Abfragen: 0. Die Plan-Datei umfasst nun 202006 Bytes.
Rang 30 und 31 sind zurückgestellt: Für die Lehrfolgen mit wiederholten
Schachs fehlt jeweils ein Rohbeleg; die FENs stehen in `/tmp/kn-fehlt-2.txt`.

## KN.6: Matt statt Patt (Rang 36)

`n-matt-statt-patt` ist vollständig offline belegt: `Qd8#` setzt sofort matt.
Der verlockende Zug `Qd6` sperrt dagegen den letzten Fluchtweg a7,
ohne Schach zu geben: sofortiges Patt. Eine Widerlegung mit weiteren
Zügen wäre falsch; die Folge endet unmittelbar mit dem Remis.
28 Stellungsbelege samt Alternativen und Übungsbaum liegen extern unter
`serie/n-matt-statt-patt.fdfb6984.json` (in dieser Sandbox unter
`/tmp/schachcoach-kurse/tb/`). Zwei Erzeugungsläufe sind bytegleich,
neue Tablebase-Abfragen: 0. Die Plan-Datei umfasst nun 202588 Bytes.

Rang 33 und 34 bleiben vorerst zurückgestellt: Auf den unmittelbar
belegten Umwandlungswegen gibt es keine motivbezogene Fehlzugfrage.
Für Nebenwege, auf denen der König näherkommt, fehlen Rohbelege nach
`Kb1 Kg6` (Rang 33) beziehungsweise `Ka2 Kc5` (Rang 34).
Die FENs stehen in `/tmp/kn-fehlt-2.txt`; keine neuen Netzabfragen.

## KN.6: Im Bauernrennen mit Schach umwandeln (Rang 41)

`n-bauernrennen-schach` ist vollständig offline belegt: `d8=Q+` zwingt
den schwarzen König zum Antworten, bevor der g-Bauer umwandeln kann.
Die Folge führt in 23 Halbzügen bis `Qh4#`; nach der Umwandlung stehen
die verbleibenden 22 Halbzüge in `bisMatt`. Der Königszug `Ka2` lässt
dagegen `g1=Q` zu. Auch `d8=Q+` im nächsten Zug reicht dann nur zum Remis.
Die Widerlegung enthält die beste Gegenwehr samt belegtem Schlussurteil.

271 Stellungsbelege samt Alternativen und Übungsbaum liegen extern unter
`serie/n-bauernrennen-schach.3b0d27fa.json` (in dieser Sandbox unter
`/tmp/schachcoach-kurse/tb/`). Zwei Erzeugungsläufe sind bytegleich,
neue Tablebase-Abfragen: 0. Die Plan-Datei umfasst nun 204469 Bytes;
die offene Größenentscheidung bleibt beim Integrator.

## KN.6: Zwei gegen einen, Reservetempo bewahren (Rang 42)

`n-zwei-gegen-einen` ist vollständig offline belegt. Der Lehrweg beginnt
mit `Kf2 Ke5 Ke3 Kd5 f4`: Erst wird der König aktiviert, der g-Bauer
bleibt als Reservetempo stehen. Sofortiges `f4` gibt nach `gxf4+` den
Gewinn ab. Zwei weitere belegte Fehlzüge im späteren Verlauf sind
`f4+` und `g4`; beide halten ebenfalls nur remis.

Die Folge führt in 35 Halbzügen zur Umwandlung `g8=Q`, danach in
18 weiteren Halbzügen bis `Qd1#`. 323 Stellungsbelege samt Alternativen
und Übungsbaum liegen extern unter `serie/n-zwei-gegen-einen.a2164431.json`
(in dieser Sandbox unter `/tmp/schachcoach-kurse/tb/`). Zwei Erzeugungsläufe
sind bytegleich, neue Tablebase-Abfragen: 0. Die Plan-Datei umfasst nun
206970 Bytes; die Größenentscheidung bleibt beim Integrator.

## KN.6: Dauerschach mit der Dame (Rang 43)

`n-dame-dauerschach` ist vollständig offline belegt. Nur `Qe6+` und
`Qe8+` halten das Remis; jeder ruhige Zug verliert, weil Schwarz den
a-Bauern umwandelt. Die Folge beginnt mit `Qe6+`: Der schwarze König
flieht über f8, e8, d8 und c7 bis zu seinem Bauern nach a3, die Dame
gibt in jedem weißen Zug Schach. Nach 27 Halbzügen steht die dreimalige
Wiederholung (`Qa5+ Kb3 Qb5+ Ka3`). Der belegte Fehlzug `Kf1` lässt
`a1=Q` zu (Tablebase: Verlust).

Die Nebenwege mit `Kh7` und die verlockenderen Damenzüge `Qd1`, `Qf1`,
`Qa5` (Bauern aufhalten statt Schach geben) sind noch nicht im Rohcache;
die FENs stehen in `/tmp/kn-fehlt-2.txt`. 35 Stellungsbelege liegen unter
`serie/n-dame-dauerschach.577794fe.json`. Zwei Erzeugungsläufe sind
bytegleich, neue Tablebase-Abfragen: 0. Die Plan-Datei umfasst nun
207968 Bytes.

## KN.6: Damentausch in das gewonnene Bauernendspiel (Rang 44)

`n-damentausch-freibauer` ist vollständig offline belegt. Weiß steht zu
Beginn im Schach (`Qd8` gegen `Kf6`); nur `Qxd8+` gewinnt, alle
Königszüge verlieren die Dame. Folge: `Qxd8+ Kxd8 Kf7 Kc7 e7 Kb6 e8=Q`,
danach 14 Halbzüge bis `Qa8#`. Belegte Fehlzüge: `e7` (den Schach mit
dem Bauern abdecken) verliert nach `Qxd1`; nach dem Tausch hält das
voreilige `e7+` nur remis, weil `Ke8` sich vor den Bauern stellt und
`Ke5 Kxe7` folgt. Der König gehört zuerst nach f7.

202 Stellungsbelege liegen unter
`serie/n-damentausch-freibauer.a54a6181.json`. Zwei Erzeugungsläufe sind
bytegleich, neue Tablebase-Abfragen: 0. Die Plan-Datei umfasst nun
209514 Bytes.

## KN.6: Zwei verbundene Bauern im Turmendspiel (Rang 46)

`n-turm-bauern-viertere` ist vollständig offline belegt (Matt in 45).
Folge: `g5 Ra4+ Rd4`: Der Turm deckt das Seitenschach und schützt den
f-Bauern, danach laufen die Bauern gemeinsam (`f5`, `f6+`), der König
bleibt dicht dahinter. Mit `Rh8+ Kd7 Rxc8` gewinnt ein Spieß den
schwarzen Turm; `f8=Q` nach 31 Halbzügen, weitere 14 bis `Qfa3#`.
Belegte Fehlzüge: `g6` zerreißt das Bauernpaar, nach `Kxf6` hält
Schwarz remis; `f7` lässt den Turm auf e7 hängen (`Kxe7`, verloren).
Die lehrreicheren Fehler `Kd4`/`Kd5` (Spieß `Rd8+`) und `Kd5` nach
`Ra4+` (`Rxf4`) brauchen noch Belege; FENs in `/tmp/kn-fehlt-2.txt`.

457 Stellungsbelege liegen unter
`serie/n-turm-bauern-viertere.f58c7787.json`. Zwei Erzeugungsläufe sind
bytegleich, neue Tablebase-Abfragen: 0. Die Plan-Datei umfasst nun
211898 Bytes.

Rang 45 `n-springer-bauer-gabel` ist zurückgestellt: Der Rohcache
enthält nur die Pendellinie `Ka2 h4 Ka1 h3 Nf6+`; für die Gabel
`Nf6+` und `Nxh5` fehlen 108 Stellungen (an `/tmp/kn-fehlt-2.txt`
angehängt).

## KN.6: Dame gegen Bauer auf der vorletzten Reihe (Rang 47)

`n-dame-bauer` ist vollständig offline belegt (Matt in 15).
Die Lehrfolge beginnt mit `Qe4+ Kf1 Qd3+ Ke1 Qe3+ Kd1 Kd4`:
Die Dame zwingt den schwarzen König auf das Umwandlungsfeld vor den
Bauern. Erst dann rückt der eigene König heran, während der schwarze
König den Bauern blockiert. Nach `Kc2 Qc3+ Kd1 Ke3 Ke1 Qxd2+ Kf1 Qf2#`
ist die Verwertung abgeschlossen.

Drei verlockende Königszüge sind separat belegt: sofort `Kc4`, nach
`Qe4+ Kf1` zu früh `Kd4` und nach `Qd3+ Ke1` zu früh `Ke4`.
Jeder erlaubt `d1=Q` (bei `Kd4` mit Schach) und hält nur noch remis.
Die letzte Widerlegung führt über den Damentausch zu blanken Königen.

139 Stellungsbelege samt allen erhaltenden Alternativen und bester
Gegenwehr liegen in der externen Ablage
`serie/n-dame-bauer.b2a0c3cb.json` (in dieser Sandbox unter
`/tmp/schachcoach-kurse/tb/`). Zwei Erzeugungsläufe sind bytegleich,
0 Netzabfragen. Plan-Datei jetzt 214094 Bytes; die bereits gemeldete
Größenentscheidung bleibt beim Integrator. Vollständige Antworttabellen
stehen weiterhin ausschließlich außerhalb des Repositories.


## KN.6: Läufer gegen entfernten Freibauern (Rang 48)

`n-laeufer-diagonale` hält remis. Die Vorführfolge lautet intern
`Ba3 e2 Bb4 e1=Q+ Bxe1`: Der Läufer bewacht von b4 das Umwandlungsfeld
e1. Auch eine Umwandlung mit Schach hilft Schwarz nicht; nach dem
Schlagen bleiben nur König und Läufer gegen König (Materialremis).
Der weiße König bleibt währenddessen auf a1.

Die belegte Fehlerfrage folgt nach `Ba3 e2`: `Ka2` verliert nach
`e1=Q`. Das verspätete `Bb4` rettet dann nicht mehr: `Qxb4`.
Alle haltenden Alternativen, die besten Antworten und 16 Stellungsbelege
liegen in `serie/n-laeufer-diagonale.a5ad82ee.json` (in dieser Sandbox
unter `/tmp/schachcoach-kurse/tb/serie/`; vom Integrator in die gemeinsame
Ablage zu übernehmen). Zwei Offline-Läufe sind bytegleich; keine neuen
Tablebase-Abfragen. Die sofortige Alternative `Bxe3` hält ebenfalls remis
und bleibt ausdrücklich als zulässiger Zug in der Ablage enthalten.


## KN.6: Dame gegen Springerbauer auf der siebten Reihe (Rang 50)

`n-dame-springerbauer` gewinnt. Die Vorführfolge beginnt intern mit
`Ke4 Ka1 Qe5 Ka2 Qd5+ Ka3 Qb5 b1=Q+ Qxb1` und endet nach
`Ka4 Kd4 Ka3 Kc3 Ka4 Qb4#` im Matt. Der König nähert sich zuerst;
die Dame fängt den umgewandelten Bauern auf der b-Linie ab.
`folge` endet bei der gegnerischen Umwandlung mit Schach, `bisMatt`
enthält das sofortige Schlagen der neuen Dame und die Verwertung.

Die belegten Fehlzüge `Kd4` sofort und `Kd3` nach `Ke4 Ka1` halten
nur noch remis. Der erste lässt nach `Ka1 Kc3` eine sichere Umwandlung
zu; der zweite erlaubt sofort `b1=Q+`. Alle gewinnenden Alternativen
und besten Antworten sind in 123 Stellungsbelegen enthalten:
`serie/n-dame-springerbauer.e3738f4a.json`, in dieser Sandbox unter
`/tmp/schachcoach-kurse/tb/serie/`. Der Integrator übernimmt die Datei
in die gemeinsame Ablage. Zwei Offline-Läufe sind bytegleich,
0 neue Tablebase-Abfragen.

Rang 49 bleibt bis zur Nachlieferung eines Stellungsbelegs zurückgestellt:
nach `Rd6+ Kc3` fehlt `4k3/R7/3r4/8/8/2K1P3/8/8 b - - 0 1`.
Die FEN steht in `/tmp/kn-fehlt-2.txt`; keine Netzabfrage ausgelöst.

## KN.6: Dreiecksmanöver (Rang 51)

`n-dreieck` gewinnt. Die belegte Vorführfolge beginnt intern mit
`Kd4 Kc6 Kc4 Kd7 Kd5`: Nach fünf Halbzügen stehen alle Steine wieder
auf denselben Feldern, doch diesmal ist Schwarz am Zug. Nach bester
Gegenwehr `Ke7` gewinnt `c6 bxc6+ Kxc6` und der b-Bauer wandelt um.
13 Halbzüge bis `b8=Q+`, weitere 14 bis `Qe1#`.

Zwei Fehler zeigen den Zweck des Manövers: Sofort `c6+` hält nach
`Kc8` nur remis. Nach `Kd4 Kc6` lässt der Rückzug `Kc3` den Bauern
c5 fallen; nach `Kxc5 Kb3 Kxb6` bleiben Weiß keine Bauern mehr.
Beide Widerlegungen und alle gewinnenden Alternativen samt bester
Gegenwehr sind in 241 Stellungsbelegen enthalten:
`serie/n-dreieck.36e0c4a8.json`, in dieser Sandbox unter
`/tmp/schachcoach-kurse/tb/serie/`. Der Integrator übernimmt die Datei
in die gemeinsame Ablage. Zwei Offline-Läufe sind bytegleich,
0 neue Tablebase-Abfragen. Die Alternative über e5 aus `endspiele.js`
bleibt unangetastet; für deren Nebenstellungen fehlen noch Offline-Belege.

## KN.6: Turmspieß hinter dem Randbauern (Rang 53)

`n-turm-spiess-randbauer` gewinnt nur mit `Rh8`. Nimmt Schwarz nun
auf a7, folgt `Rh7+`: Nach dem erzwungenen Königszug fällt der Turm
a7. Die zäheste Verteidigung nimmt den Bauern deshalb nicht sofort,
sondern gibt Schachs: `Rh8 Ra1+ Kf2 Ra2+ Ke1 Ra1+ Kd2 Ra2+
Kc3 Ra3+ Kb4 Ra1 a8=Q`. Nach `Rxa8 Rxa8` bleibt ein gewonnenes
Turmendspiel. Die Folge umfasst 13 Halbzüge bis zur Umwandlung,
`bisMatt` weitere 28 bis `Ra1#`.

Der plausible Königszug `Kf1` zu Beginn hält nur remis. Die belegte
Widerlegung beginnt mit `Ra1+ Ke2 Ra2+ Kd1`; der Turm steht weiter
vor dem eigenen Bauern. Alle gewinnenden Alternativen und besten
Antworten liegen mit 297 Stellungsbelegen in
`serie/n-turm-spiess-randbauer.31717191.json`, in dieser Sandbox unter
`/tmp/schachcoach-kurse/tb/serie/`. Der Integrator übernimmt die Datei
in die gemeinsame Ablage. Zwei Offline-Läufe sind bytegleich,
0 neue Tablebase-Abfragen. Die Plan-Datei hat jetzt 219359 Bytes.
Rang 49 bleibt mangels desselben Belegs nach `Rd6+ Kc3` zurückgestellt.

## KN.6: Springer gegen Randbauer (Rang 45)

`n-springer-bauer-gabel` hält remis. Die belegte Vorführfolge lautet
intern `Ka2 h4 Ka1 h3 Nf6+ Kg6 Ng4 h2 Nxh2`. Das Schach gewinnt
das Tempo für den Springerweg nach g4; dort kontrolliert er h2.
Nach dem Schlagen bleiben König und Springer gegen König: Materialremis.
Auf dieser Vorführfolge ist `Nf6+` ein Tempogewinn, keine Gabel gegen
den bereits auf h3 stehenden Bauern.

Zwei motivbezogene Fehler sind vollständig aufgebaut und widerlegt:
Nach `Ka2 h4 Ka1 h3` verliert `Kb2` gegen `h2 Ka1 h1=Q+`.
Nach `Ka2 h4 Ka1 h3 Nf6+ Kg6 Ng4 h2` verliert `Ka2` gegen
`h1=Q Nf6 Kxf6`. Beide Schlussstellungen sind laut Tablebase verloren;
die Widerlegungen zeigen eine Umwandlung, kein behauptetes Matt.

Alle haltenden Alternativen und besten Antworten liegen mit 38
Stellungsbelegen in `serie/n-springer-bauer-gabel.f50ec0d4.json`,
in dieser Sandbox unter `/tmp/schachcoach-kurse/tb/serie/`.
Der Integrator übernimmt die Datei in die gemeinsame externe Ablage.
Zwei Offline-Läufe sind bytegleich, 0 neue Tablebase-Abfragen.

## KN.6: Den König vom Randbauern abschneiden (Rang 60)

`n-randbauer-abschneiden` gewinnt. Der König auf b6 hält c7 und b7,
der Bauer läuft ohne Umweg: belegte Vorführfolge `a6 Ke7 a7 Kd6 a8=Q`,
danach 14 Halbzüge bis `Qe7#`. In der Ausgangsstellung gewinnt laut
Tablebase jeder weiße Zug; der Fehler liegt deshalb später.

Ein motivbezogener Fehler ist vollständig aufgebaut: Nach
`a6 Ke7 a7 Kd6 Ka6 Kc7` gewinnen nur `a8=Q` und `a8=R`.
`Kb5` (ebenso `Ka5`) gibt b7 frei; nach `Kb7` ist die Stellung laut
Tablebase remis, der König holt den Randbauern. Die Widerlegung endet
bewusst nach `Kb7`, weil die Tablebase danach unter den gleichwertigen
Remiszügen eine Unterverwandlung zuerst nennen würde.

Alle gewinnenden Alternativen und besten Antworten liegen mit 217
Stellungsbelegen in `serie/n-randbauer-abschneiden.08d6122e.json`
in der gemeinsamen Ablage. Zwei Offline-Läufe sind bytegleich;
für diesen Eintrag waren 5 neue Tablebase-Abfragen nötig
(3 zur Prüfung des Fehlers, 2 im Serienlauf).

Nachtrag: Für Rang 60 waren es 6 Live-Abfragen, nicht 5 (dazu ein
ungecachter Netztest vor dem Lauf).

## KN.6: Seitenschach von der langen Seite (Rang 31)

`n-turm-seitenschach` hält remis, Schwarz am Zug. Laut Tablebase halten
in der Ausgangsstellung nur `Ra6+` und die ruhigen Turmzüge `Ra1` bis
`Ra4`. Die Vorführfolge nimmt das Seitenschach: `Ra6+ Kd5 Ra5+ Kd6
Ra6+ Kd5 Ra5+ Kd6 Ra6+ Kd5`, der König bleibt auf f8, jeder schwarze Zug
ist ein Schach aus der Ferne, die Stellung wiederholt sich dreimal
(`ende: tablebase`).

Drei Fehler, jeder gegen die Tablebase belegt:

- `Ra8` in der Ausgangsstellung: passiv auf der Grundreihe verliert
  nach dem Spieß `Rh8+ Kg7 Rxa8`.
- Nach `Ra6+ Kf5 Ra1 Kf6` hält nur `Rf1+`; das Seitenschach `Ra6+`
  verliert, weil `e6` dazwischenzieht und `Rh8#` folgt.
- Nach `Ra6+ Kd5 Ra5+ Kd6` verliert `Ke8` (König vor den weißen König)
  nach `Rh8+ Kf7 e6+`.

Alle haltenden Alternativen und besten Antworten liegen mit 41
Stellungsbelegen in `serie/n-turm-seitenschach.c5de561c.json` in der
gemeinsamen Ablage. Serienlauf ohne neue Abfrage, zwei Offline-Läufe
bytegleich. Für die Erkundung der Seitenlinien und Fehler waren 123
neue Tablebase-Abfragen nötig (einzeln unter `flock`, je eine halbe
Sekunde Abstand über das Werkzeug).

## KN.6: Frontalschachs gegen den Freibauern (Rang 49)

`n-turm-frontal` hält remis, Schwarz am Zug. Laut Tablebase halten in
der Ausgangsstellung `Rd6+`, die übrigen Turmzüge auf der sechsten
Reihe sowie `Kd8` und `Kf8`. Die Vorführfolge nimmt das Frontalschach:
`Rd6+ Kc5 Rd8 e4 Rc8+ Kb6 Rb8+ Kc6 Rc8+ Kb6 Rb8+ Kc6 Rc8+ Kb6`. Jedes
Schach kommt von vorn, also auf der Linie des Königs aus Laufrichtung
des Bauern. Greift der König den Turm an, zieht dieser auf die achte
Reihe und schacht von dort; der schwarze König bleibt vor dem Bauern
auf e8, die Stellung wiederholt sich dreimal (`ende: tablebase`).

Zwei Fehler, beide gegen die Tablebase belegt:

- `Re7` in der Ausgangsstellung bietet den Turmtausch an: nach
  `Rxe7+ Kxe7` ist das Bauernendspiel verloren.
- Nach `Rd6+ Kc5 Rd8 e4 Rc8+ Kd6` verliert das Frontalschach `Rd8+`:
  `Ke6` droht `Ra8#`. Hier halten nur `Kf8`, `Rb8` und die Turmzüge
  `Rc1` bis `Rc4`.

Beide Widerlegungen sind auf einen Halbzug gekürzt: Das Werkzeug wählt
für die eigene Seite sonst den schnellsten Verlust (`Kd8` statt
`Kxe7`, `Ra8` statt einer Verteidigung) und nicht die zäheste.

Alle haltenden Alternativen und besten Antworten liegen mit 48
Stellungsbelegen in `serie/n-turm-frontal.ef5f743a.json` in der
gemeinsamen Ablage (die ältere `f06ecbcf` mit Schachs von hinten bleibt
liegen). Serienlauf ohne neue Abfrage, zwei Offline-Läufe bytegleich.
Für Netztest, Erkundung und Fehlerprüfung waren 347 neue
Tablebase-Abfragen nötig (einzeln unter `flock`, je eine halbe Sekunde
Abstand über das Werkzeug). `kurse/plan/endspiele.json` hat jetzt
240667 Bytes.

## KN.6: Verbundene Freibauern ohne Königshilfe (Rang 33)

`n-verbundene-freibauern` gewinnt, Weiß am Zug. Der schwarze König auf
h7 steht zu weit weg; laut Tablebase gewinnt in der Ausgangsstellung
jeder Zug, am schnellsten `d7` und `e7` (Matt in 12). Die Vorführfolge
nimmt `e7`, weil der Bauer dort sofort von d6 gedeckt ist:
`e7 Kg6 d7 Kf5 d8=Q`, danach `bisMatt` mit acht Halbzügen bis `Qdg2#`.

Die Fehlerfragen liegen auf einem belegten Nebenweg, in dem Weiß zuerst
den König holt und Schwarz herankommt (`Kb2 Kg6 Kc3 Kf6`):

- Greift der König e6 an, decken sich die nebeneinander stehenden Bauern
  nicht. Nur `e7` und `d7` gewinnen; jeder Königszug hält nur remis.
  Fehler `Kd4`, Widerlegung `Kxe6` (Tablebase-Remis).
- Nach `e7 Kf7` deckt d6 den Bauern e7; jetzt gewinnen nur Königszüge.
  Die verlockende Umwandlung mit Schach `e8=Q+` gibt die Deckung auf:
  `Kxe8` (Tablebase-Remis). Ebenso hält `d7` nur remis.

Beide Widerlegungen sind auf einen Halbzug gekürzt (`n: 1`): Danach hält
jeder weiße Zug remis, das Werkzeug wählte sonst alphabetisch `d7` und
gäbe ohne Not auch den zweiten Bauern her (`Kc5` behält ihn).

Die allgemeine Prüfung verbot bisher jedes `=` im Fehlzug; gemeint ist
die themenfremde Unterverwandlung. Sie verbietet jetzt nur `=R`, `=B`
und `=N`, die Damenumwandlung mit Schach ist hier das Thema.

Alle Alternativen und besten Antworten liegen mit 196 Stellungsbelegen
in `serie/n-verbundene-freibauern.684d3231.json` in der gemeinsamen
Ablage. Serienlauf ohne neue Abfrage, zwei Offline-Läufe bytegleich.
Für Netztest, Erkundung und Trockenläufe waren 37 neue
Tablebase-Abfragen nötig (einzeln unter `flock`). `kurse/plan/endspiele.json`
hat jetzt 242196 Bytes.

## KN.6: Getrennte Freibauern halten den König fern (Rang 34)

`n-getrennte-freibauern` gewinnt, Weiß am Zug. Zwischen b5 und f5
liegen drei Linien; der König auf d6 kann nicht beide Bauern zugleich
aufhalten. Laut Tablebase gewinnt in der Ausgangsstellung jeder Zug, am
schnellsten `b6`, `f6`, `Ka2` und `Kb2` (Matt in 24). Die Vorführfolge
nimmt `b6` und zeigt den Gedanken: Greift der König einen Bauern an,
zieht der andere. `b6 Kc6 f6 Kd6 b7 Ke6 b8=Q`, danach `bisMatt` mit 18
Halbzügen bis `Qh4#`.

Die geplante Fehlerfrage „König greift einen Bauern an“ gibt es nicht:
Nach `Ka2 Kc5` gewinnt jeder weiße Zug, auch `Kb3`, das b5 preisgibt.
Der Fehler kommt erst, wenn ein Bauer gefallen ist. Dann muss der andere
sofort laufen (Quadratregel), jeder Königszug hält nur remis:

- Nebenweg `Ka2 Kc5 Kb3 Kxb5`: Nur `f6` gewinnt. Fehler `Kc3` (der König
  will den f-Bauern begleiten), Widerlegung `Kc5` (Tablebase-Remis).
- Nebenweg `f6 Ke6 f7 Kxf7`: `f7` ist ein Köder, der König geht nach f7
  aus dem Weg des b-Bauern. Nur `b6` gewinnt. Fehler `Kb2`, Widerlegung
  `Ke6` (Tablebase-Remis), der König erreicht das Quadrat des b-Bauern.

Beide Widerlegungen sind auf einen Halbzug gekürzt (`n: 1`), wie bei
Rang 33. Der Plan `b6` ist in `SERIENPLAN` festgelegt, damit die Wahl
nicht vom alphabetischen Gleichstand abhängt.

Alle Alternativen und besten Antworten liegen mit 280 Stellungsbelegen
in `serie/n-getrennte-freibauern.d97ccb2c.json` in der gemeinsamen
Ablage. Serienlauf ohne neue Abfrage, zwei Offline-Läufe bytegleich.
Für Erkundung und Trockenläufe waren rund 150 neue Tablebase-Abfragen
nötig (einzeln unter `flock`). `kurse/plan/endspiele.json` hat jetzt
243840 Bytes.

## KN.6: Den Freibauern von hinten angreifen (Rang 37)

`n-turm-bauern-von-hinten` gewinnt, Weiß am Zug. Der schwarze a-Bauer
läuft nach a1; der Turm auf a1 steht also vor ihm, auf dem
Umwandlungsfeld. Laut Tablebase gewinnt in der Ausgangsstellung jeder
weiße Zug, am schnellsten `Rxa4` (Matt in 19 Halbzügen). Die
Vorführfolge nimmt `Rxa4` und führt das Turmmatt bis `Rf8#` vor
(`SERIENPLAN` legt `Rxa4` fest). Das Thema des Titels, der Angriff von
hinten, zeigt die Ausgangsstellung selbst nicht; es kommt nur in den
Fehlerfragen vor (an KAI/ke gemeldet).

Der Fehler kommt erst auf Nebenwegen, auf denen der Turm die a-Linie
verlassen hat und der Bauer auf a2 steht. Der eingestellte Turm auf b2
(`Rb1 a3 Rb2? axb2`) und reine Turmmattfehler sind bewusst keine Fragen:

- Nebenweg `Rb1 a3 Rb3 a2`: Nur `Ra3` (hinter den Bauern) und die
  Schachs `Rh3+`, `Rb7+` gewinnen. Fehler `Kf3` (der König will helfen),
  Widerlegung `a1=Q`; Dame gegen Turm gewinnt für Schwarz.
- Nebenweg `Rc1 a3 Kf3 a2`: Der Turm auf c1 deckt a1 über die
  Grundreihe; jeder Königszug und jeder Turmzug auf der Grundreihe außer
  `Rb1` (`axb1=Q`) gewinnt. Fehler `Rc2`: Der Seitenangriff auf a2 gibt
  a1 frei, Widerlegung `a1=Q`. Ebenso verliert jeder andere Turmzug auf
  der c-Linie außer dem Schach `Rc7+`.

Beide Widerlegungen sind auf einen Halbzug gekürzt (`n: 1`): Die
Umwandlung zeigt den Gedanken, die Dame-gegen-Turm-Linie gehört nicht
in diesen Kurs.

Alle Alternativen und besten Antworten liegen mit 184 Stellungsbelegen
in `serie/n-turm-bauern-von-hinten.933fc0aa.json` in der gemeinsamen
Ablage. Serienlauf ohne neue Abfrage, zwei Offline-Läufe bytegleich.
Für Erkundung und Trockenlauf waren 15 neue Tablebase-Abfragen nötig
(einzeln unter `flock`). `kurse/plan/endspiele.json` hat jetzt 245380
Bytes.
