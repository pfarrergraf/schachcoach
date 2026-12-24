# Lehrplan: von Lichess 1300 auf 2000

Stand: 24.12.2026. Grundlage: Code-Stand `main` bei Commit `4b700a7` (76 Lektionen, 12 Endspiel-Grundstellungen, Partieblick, Begleitcoach), etablierte Lehrpläne und Trainerempfehlungen (Quellen am Ende, Zahlen in eckigen Klammern). Die Schwesterdatei `paedagogik.md` behandelt das Wie des Lernens (Funktionen F1 bis F23). Diese Datei behandelt das Was: Stoff, Reihenfolge, Prüfkriterien, fehlende Pakete.

Zielperson: Erwachsener, Lichess Bullet 1240, Blitz 1410, Rapid 1730, Aufgaben 1930. Über 14.000 Partien, davon 9.600 Bullet. Training: 30 Minuten am Tag am Handy, dazu 2 bis 3 echte Partien pro Woche.

Kennzeichnung der Stellungen: **TB** = Ergebnis mit der Lichess-Tablebase bestätigt [15], **SF** = Stockfish 19 (lite, Tiefe 18) als Orientierung, **M** = Matt durch vollständige Suche mit chess.js bestätigt, **L** = Aufgabe aus `puzzles.json`, Züge mit chess.js nachgespielt, **Z** = aus einer Zugfolge ab der Grundstellung erzeugt. Alle FEN in dieser Datei wurden mit chess.js geladen (gültig, Partie nicht beendet, Seite nicht am Zug steht nicht im Schach).

---

## 1. Diagnose

**Was die Zahlen sagen.**

- Aufgaben 1930 bei Rapid 1730 ist kein verstecktes Talent, sondern der übliche Abstand. Aufgaben haben keine Uhr, und man weiß, dass etwas drin ist. Belege dafür sind nur Erfahrungsberichte [14]. Die App schreibt es selbst auf die Fortschrittsseite.
- Das eigentliche Signal ist das Gefälle Rapid 1730, Blitz 1410, Bullet 1240. Mit Zeit spielt er wie ein 1700er, ohne Zeit wie ein 1300er. Das Wissen ist da, aber es wird nur durch langsames Nachdenken abgerufen. Was schnell gehen muss (ungedeckte Figuren, Schachs, einfache Drohungen sehen), ist nicht automatisiert.
- 69 % aller Partien sind Bullet. Dort gibt es keine Kontrolle vor dem Zug und keine Auswertung danach. Trainer raten für Lernende einhellig davon ab, weil Bullet Schnellschüsse einübt [9][10][5]. Die Menge an Partien hat also vor allem die falsche Gewohnheit gefestigt.
- Umrechnung zur Einordnung: Lichess-Zahlen liegen deutlich über Brettzahlen. ChessDojo setzt FIDE 1200 bis 1300 mit Lichess 1650 bis 1850 (lange Bedenkzeit) gleich [2], Noël Studer rechnet für die Stappenmethode 200 bis 300 Punkte Aufschlag [1]. Lichess 2000 entspricht damit grob Brettstärke 1700 bis 1800. Der nötige Stoff endet etwa bei Stufe 5 der Stappenmethode (bis 1900 [1]) und im blauen Band der Jussupow-Reihe (unter 1800 [12]). Najdorf-Theorie gehört nicht dazu.

**Stärken.** Muster kennt er (Aufgaben 1930). Mit Bedenkzeit rechnet er ordentlich (Rapid 1730). Sehr viel Spielpraxis, also viele Stellungstypen schon gesehen.

**Schwächen.** Keine feste Kontrolle vor dem Zug. Zeiteinteilung. Vermutlich dünnes Endspielwissen und Pläne nach der Eröffnung: beides fällt unter Zeitdruck zuerst auf, weil man es nicht errechnen kann, sondern wissen muss. Das ist eine Annahme aus dem Profil. Die Auswertung der eigenen Partien muss sie bestätigen.

**Größter Hebel.** Nicht mehr Stoff, sondern Übertragung: das vorhandene Taktikwissen in jede Partie bringen. Das heißt drei Dinge zugleich: Bullet weitgehend durch Rapid 15+10 ersetzen, vor jedem Zug dieselbe kurze Kontrolle (Was droht? Ist mein Zug sicher gegen Schach, Schlagen, Drohung?) [8], und jede Partie auswerten [5][2]. Erst danach lohnen neue Inhalte, und dort zuerst Endspiel-Pflichtwissen und Pläne zu den eigenen Eröffnungen.

**Ehrliche Erwartung (Schätzung, keine Zusage).** Rapid 2000 ist von 1730 aus mit 5 bis 6 Stunden pro Woche in etwa 12 bis 24 Monaten erreichbar. Blitz 2000 von 1410 aus ist ein Projekt von eher 2,5 bis 3,5 Jahren. ChessDojo nennt für 100 Punkte Monate bis ein Jahr [2]. Die Stufen unten messen deshalb an der Blitzzahl und nennen die erwartete Rapidzahl dazu.

---

## 2. Lehrplan in vier Stufen

Leitlinie für die Zeitaufteilung ist die Drittel-Regel: ein Drittel Taktik und Rechnen, ein Drittel Spielen und Auswerten, ein Drittel ein einziges Sachthema (Eröffnung oder Endspiel oder Strategie) [5]. Aufgaben sind richtig gewählt, wenn 60 bis 80 % gelingen [1][6]. Weiter geht es in einem Stoffgebiet erst bei etwa 85 % [4].

Repertoire für alle Stufen: je Farbe und Gegnerzug genau ein System. Vorschlag aus dem Lernweg der App: mit Weiß Italienisch (oder London, nicht beides gleichzeitig vertiefen), gegen 1.e4 entweder 1...e5 oder Beschleunigter Drachen, gegen 1.d4 Abgelehntes Damengambit. Die übrigen der 25 Gruppen bleiben Nachschlagewerk.

### Stufe 1: Blitz 1300 → 1500 (Rapid etwa 1750 → 1800)

**Ziel.** Keine Figur mehr in einem Zug einstellen. Kontrolle vor dem Zug wird Gewohnheit.

| Bereich | Inhalt |
|---|---|
| Taktikmotive | Hängende Figur, Gabel, Fesselung, Spieß, Abzug, Grundreihenmatt, Matt in 1 und 2. Leichte Aufgaben (300 bis 400 unter der Taktikzahl) in Serie, Genauigkeit vor Tempo. |
| Rechentechnik | Die Dreierfrage vor jedem Zug: Schach, Schlagzug, Drohung, erst für den Gegner, dann für mich. Partieblick täglich. |
| Endspiele | Matt mit Dame, Matt mit Turm, Quadratregel, König vor dem Bauern, Opposition, Bauernendspiel halten, Schlüsselfelder, Randbauer. |
| Mittelspiel | Noch keine Strukturen. Nur: alle Figuren entwickeln, Türme auf offene Linien, schlechteste Figur verbessern (das sagt der Begleitcoach schon). |
| Eröffnung | Nur die 10 Startlektionen des Lernwegs. Nichts Neues darüber hinaus. |
| Partiepraxis | 2 bis 3 Partien 15+10 pro Woche. Bullet höchstens an einem festen Tag, 10 Minuten. Nach jeder Partie: erste Abweichung vom eigenen Buch und die Wendepunkte ansehen [5]. |

**Prüfkriterien.**
- In 20 ausgewerteten Rapidpartien in Folge weniger als 1 Einsteller pro Partie (Verlust von mindestens 3 Bauerneinheiten in einem Zug).
- 20 Aufgaben im Band 1200 bis 1500 in 10 Minuten, mindestens 18 richtig, ohne Tipp.
- Partieblick: 40 von 50 richtig.
- Matt mit Dame und Matt mit Turm gegen Stockfish in je unter 60 Sekunden, ohne Patt.
- „Opposition“, „König vor dem Bauern“, „Quadratregel“, „Schlüsselfelder“, „Randbauer“: je 5 von 5 fehlerfrei an verschiedenen Tagen.
- Bullet unter 20 % der Partien des Monats.

### Stufe 2: Blitz 1500 → 1700 (Rapid etwa 1800 → 1900)

**Ziel.** Drei Halbzüge sauber rechnen. Endspiel-Grundstellungen sitzen. Für die eigenen Eröffnungen ist der Plan danach bekannt.

| Bereich | Inhalt |
|---|---|
| Taktikmotive | Ablenkung, Hinlenkung, Verteidiger schlagen, gefangene Figur, Zwischenzug, Doppelschach, Schwachpunkt f2/f7, Königsangriff, Matt in 3, Verteidigungszüge. Dazu die benannten Mattbilder (Paket R3). |
| Rechentechnik | Kandidatenzüge aufzählen, dann die ganze Variante im Kopf, erst dann ziehen [5][6]. Abtauschfolgen zählen. Blindaufgaben mit 2 bis 4 Halbzügen (Paket R2). |
| Endspiele | Lucena, Philidor, Dame gegen Bauer, entfernter Freibauer, Durchbruch, Réti (alle vorhanden). Neu: Trébuchet, gedeckter Freibauer, falscher Läufer mit Randbauer, Turm hinter den Freibauern. |
| Mittelspiel | Pläne der eigenen Weiß-Eröffnung: Italienisch (Springermanöver, Hebel d3-d4, Reaktion auf ...d5) oder London (Se5 mit f4, h-Linie nach hxg3, Hebel e4). Mit Schwarz im Drachen: ...d5 in einem Zug, ...h5, Qualitätsopfer auf c3. |
| Eröffnung | Die gewählten Systeme bis Stufe 4 von 6 in der Wiederholung. Fallen der eigenen Systeme stellen und meiden. |
| Partiepraxis | 2 bis 3 Partien 15+10, dazu einmal pro Woche 3 bis 4 Partien 5+3 als Anwendungstest [9]. Coach in der App auf „Anstoßen“. Auswertung mit Zeitblick: Wo stand die Uhr bei Zug 20? |

**Prüfkriterien.**
- Lucena in 2 Minuten gegen Stockfish gewinnen. Philidor 20 Züge halten.
- Aufgaben im Band 1600 bis 1800: 80 % ohne Tipp. Blindaufgabe mit 4 Halbzügen: 7 von 10.
- Die 6 Stellungen aus Paket E1 und die ersten 4 aus E2 je 3-mal in Folge richtig.
- Zu jeder eigenen Hauptvariante drei Planpunkte aufsagen und die Musterstellung gegen Stockfish 1600 nicht verlieren.
- In 15+10 bei Zug 20 noch mindestens 40 % der Zeit, in keiner von 10 Partien unter 1 Minute vor Zug 30.
- Gewonnene Fallenstellungen (Paket T1) gegen Stockfish 1800: 5 von 6 gewonnen.

### Stufe 3: Blitz 1700 → 1850 (Rapid etwa 1900 → 1950)

**Ziel.** Strukturen lesen, Vorteile verwerten, Turmendspiele halten und gewinnen.

| Bereich | Inhalt |
|---|---|
| Taktikmotive | Stiller Zug, Räumung, Verstellung, Röntgenangriff, Zugzwang, Opfer, offener König, Freibauer und Umwandlung. Aufgaben ohne Motivhinweis, 6 Halbzüge und länger. |
| Rechentechnik | Variantenbaum mit zwei Verteidigungen. Erst alle Schachs des Gegners prüfen, dann die eigene Idee. 10 Minuten pro schwerer Stellung, Lösung vorher festlegen [6]. |
| Endspiele | Turmendspiele I vollständig: kurze Seite, passive Verteidigung, Vancura, Turm gegen Bauer, aktiver Turm, 4 gegen 3. Dazu Dreiecksmanöver, ungleichfarbige Läufer, guter Springer gegen schlechten Läufer. |
| Mittelspiel | Isolani (für und gegen), Carlsbad (Minoritätsangriff, Plan f3 und e4, vertauschte Farben aus Caro-Kann und London), Maroczy (dunkle Felder, richtige Abtäusche). Prinzip der zwei Schwächen, Gegenspiel verhindern. |
| Eröffnung | Ein zweites System je Farbe nur, wenn das erste auf Stufe 5 von 6 steht. Sonst Tiefe statt Breite. |
| Partiepraxis | 2 bis 3 Partien 15+10, Coach „Still“. Einmal im Monat eine Partie 30+20 und danach erst ohne Engine auswerten [7]. |

**Prüfkriterien.**
- „Kurze Seite“, „Vancura“, „Turm gegen Bauer“ erklären und gegen Stockfish halten oder gewinnen, je 3-mal in Folge.
- 4 gegen 3 auf einem Flügel gegen Stockfish 2000 remis halten, 2 von 3.
- Je Struktur (Isolani, Carlsbad, Maroczy) drei Pläne für jede Seite nennen. Musterstellung gegen Stockfish 1800 nicht verlieren.
- Stellungen mit Vorteil von mindestens 3 Bauerneinheiten in eigenen Rapidpartien zu 85 % gewonnen (20 Fälle).
- Aufgaben im Band 1800 bis 2000 ohne Tipp: 70 %.

### Stufe 4: Blitz 1850 → 2000 (Rapid über 2000)

**Ziel.** Fünf und mehr Halbzüge rechnen, verteidigen können, Tempo halten.

| Bereich | Inhalt |
|---|---|
| Taktikmotive | Gemischt und schwer: Verteidigung, stiller Zug, Zwischenzug, Endspieltaktik. Verpatzte Aufgaben kommen wieder (Specht-Stapel, `paedagogik.md` F6). |
| Rechentechnik | Ganze Varianten blind eingeben (F9). 10 bis 15 Minuten pro Stellung [6][5]. Prophylaxe: vor dem eigenen Plan den besten Zug des Gegners nennen. |
| Endspiele | Praktische Turmendspiele mit mehreren Bauern, Turm gegen Läufer, Dame gegen Läufer- und Randbauer, Abwickeln ins Bauernendspiel. Ausspielen gegen Stockfish in voller Stärke. |
| Mittelspiel | Hängende Bauern, Verteidigung gegen den Minoritätsangriff, Qualitätsopfer, Angriff bei ungleichen Rochaden. Je Struktur zwei Musterpartien nachspielen. |
| Eröffnung | Hauptvarianten 12 bis 14 Züge tief, Abgleich mit den eigenen Partien (F10). |
| Partiepraxis | 2 Partien 15+10 und eine Blitzsitzung 5+3 pro Woche, höchstens 8 Partien am Stück [6]. |

**Prüfkriterien.**
- Rechenaufgaben im Band 2000 bis 2200: 60 % bei 10 Minuten je Aufgabe, Lösung vor dem ersten Zug vollständig eingegeben.
- Alle Stellungen aus E1 bis E3 auf Wiederholungsstufe 5 von 6.
- Blitz 5+3 über 100 Partien im Schnitt mindestens 1950, Rapid mindestens 2000.
- Weniger als 0,3 Einsteller pro Rapidpartie über 30 Partien.

---

## 3. Abgleich mit der App

### 3.1 Übersicht

| Bereich | Vorhanden (Stand `4b700a7`) | Fehlt | Stufe |
|---|---|---|---|
| Eröffnungen | 76 Lektionen in 25 Gruppen, Wiederholung in 6 Stufen, `book.json`, Statistik echter Partien, 37 Fallen in `traps.json`, Begleitcoach erinnert an die Lektion. | Nichts am Stoff. Es ist eher zu breit: Najdorf, Sweschnikow, Taimanow, Königsindisch, Nimzo, Slawisch braucht dieser Spieler bis 2000 nicht gleichzeitig. Es fehlt die Pflichtwahl eines Repertoires (F23). | alle |
| Taktik | 7.680 Aufgaben von 900 bis 2500, 31 Motive in `THEME`, 13 davon einzeln wählbar, Taktikzahl passt sich an, in 45 % der Fälle wird gezielt ein schwaches Motiv gewählt. | Mattbilder: `tools/puzzles.py` filtert alle benannten Matt-Themen heraus (Lichess führt unter anderem `anastasiaMate`, `arabianMate`, `bodenMate`, `hookMate`, `dovetailMate`, `operaMate` [16]). Einige Motive sind zu dünn für gezieltes Üben: ersticktes Matt 8, Verstellung 36, Röntgenangriff 41, Schwachpunkt f2/f7 42, Grundreihenmatt 77, Verteidiger schlagen 79, Doppelschach 88 Aufgaben. Kein Tempo-Modus, kein Wiedersehen. | 1 bis 4 |
| Kontrolle vor dem Zug | Partieblick (`judge()`): echte Züge aus `human.json` als sicher oder Fehler beurteilen. „Was droht?“ als Knopf. Begleitcoach warnt gestuft. | `human.json` reicht nur bis Halbzug 16. Der Partieblick übt also nur Eröffnungsstellungen. Für Mittelspiel und Endspiel fehlt die Übung (Paket R1). | 1 |
| Rechnen, Visualisierung | Nichts Eigenes. Aufgaben geben nach jedem Zug Rückmeldung, Tipp und Lösung sind einen Fingertipp entfernt. | Ganze Variante vor der Rückmeldung, Blindzüge, Abtausch zählen, Kandidatenliste (Paket R2, F9, F21). | 2 bis 4 |
| Endspiele | 12 Grundstellungen in `endspiele.js` gegen volle Stärke mit Zielergebnis und Tipps: Matt mit Dame, Matt mit Turm, König vor dem Bauern, Opposition, Bauernendspiel halten, Quadratregel, Lucena, Philidor, Durchbruch, Dame gegen Bauer, entfernter Freibauer, Réti. Zehn davon hier mit der Tablebase nachgeprüft: neun bestätigt, der Durchbruch (8 Steine, außerhalb der Tablebase) als wahrscheinlicher Gewinn mit einzigem Zug b6 gemeldet. Aufgaben mit Etikett Turmendspiel (396) und Bauernendspiel (371). | Alles ab Stufe 2 aufwärts: Schlüsselfelder, Randbauer, Trébuchet, Dreieck, kurze Seite, passive Verteidigung, Vancura, Turm gegen Bauer, 4 gegen 3, falscher Läufer, ungleichfarbige Läufer (Pakete E1 bis E3). | 1 bis 4 |
| Mittelspielpläne | Merksatz `end` am Lektionsende. Neun allgemeine Planhinweise des Begleitcoachs (offene Linie, schlechteste Figur, ungleiche Rochaden und andere). In der 30-Minuten-Einheit Weiterspielen ab dem Ende einer Hauptvariante. | Pläne nach Bauernstruktur als Übung: London, Italienisch, Isolani, Carlsbad, Maroczy, Drachen (Pakete M1 bis M5). | 2 bis 4 |
| Vorteil verwerten | Begleitcoach sagt „Figuren tauschen“ bei Materialvorteil. Fehlertraining mit Antwort (`punish()`). | Gewonnene Stellungen gezielt ausspielen, mit Erfolgsquote (Paket T1). In der Auswertung fehlt die Kategorie „Gewinnstellung verschenkt“. | 2 bis 3 |
| Partie | Stockfish 900 bis 2000, Eröffnungszüge nach Statistik, drei Hilfestufen (Begleiten, Anstoßen, Still), Rückblick nach Phase und Muster. | Uhr. Ohne Uhr lässt sich Zeiteinteilung nicht üben (F2). Ausspielen ab beliebiger Stellung mit Zielergebnis für Mittelspielstellungen. | 1 bis 4 |
| Eigene Partien | Lichess-Anmeldung, jeweils die letzten 10 Partien aus Blitz, Rapid und Klassisch, Wendepunkte ab 200 Hundertstel Verlust, höchstens 3 je Partie, Fehlertraining mit Abständen 1, 3, 10, 30, 90 Tage. | Uhrzeiten und Phase werden nicht geholt, nur zwei Fehlerarten, 60 ms Rechenzeit je Zug sind knapp, kein Abgleich mit dem eigenen Repertoire (F3, F10). Damit sind die Prüfkriterien „Einsteller pro Partie“ und „Zeit bei Zug 20“ heute nicht messbar. | alle |
| Etappen | `stage()` mit drei Etappen nach Taktikzahl und Lektionszahl. | Mit Taktikzahl 1930 gilt Etappe 1 als erledigt. Die Stufen oben brauchen Partie-Messgrößen (F20). | alle |

### 3.2 Endspiel-Pakete: welche, in welcher Reihenfolge

| Reihenfolge | Paket | Inhalt | Format |
|---|---|---|---|
| 0 | Grundstellungen (vorhanden) | 12 Stellungen | `endspiele.js` |
| 1 | E1 Bauernendspiele II | Schlüsselfelder, Randbauer, Trébuchet, gedeckter Freibauer, Dreieck, Abwickeln | passt unverändert in `endspiele.js` |
| 2 | E2 Turmendspiele I | Kurze Seite, passive Verteidigung, Vancura, Turm gegen Bauer als Stellungen gegen Stockfish. Turm hinter den Freibauern, aktiver Turm, 4 gegen 3 als Planlektionen | 4 Stellungen `endspiele.js`, 3 brauchen Start ab FEN (F8, F13) |
| 3 | E3 Leichtfiguren, Dame, Festungen | Falscher Läufer, ungleichfarbige Läufer, Dame gegen Läuferbauer, Turm gegen Läufer, guter Springer gegen schlechten Läufer | 4 Stellungen `endspiele.js`, 1 Planlektion |
| später | Nicht nötig bis 2000 | Matt mit Läufer und Springer, Dame gegen Turm, Turm und Läufer gegen Turm | |

Hinweis zur Technik: `ending()` wertet Remis-Aufgaben nach 12 gehaltenen Zügen als bestanden und prüft jeden Zug mit 500 ms Stockfish. Für Festungen (ungleichfarbige Läufer, falscher Läufer) und Tablebase-Stellungen genügt das. Für „4 gegen 3“ nicht, dort zählt der Aufbau, nicht 12 Züge.

### 3.3 Mittelspielpläne zu den Eröffnungsstrukturen

| Struktur | Woher im Repertoire der App | Heute | Paket |
|---|---|---|---|
| London (Pyramide c3, d4, e3) | 9 London-Lektionen | Nur Zugfolgen und Merksatz | M1 |
| Carlsbad | Abgelehntes Damengambit (`qgd-main`), Caro-Kann-Abtausch (`caro-main`), London nach ...cxd4 exd4 | Nichts | M4, Brücke in M1 |
| Isolani | Italienisch mit c3 und d4 (`greco`, `ital-main`), Alapin (`alapin`, `sizi-schwarz-alapin`), Nimzo-Indisch (`nimzo-main`) | Nichts | M3 |
| Maroczy | `sizi-bdrachen-maroczy` | Eine Lektion, 28 Halbzüge | M5 |
| Drachen | `sizi-bdrachen-main`, `sizi-drachen-jugoslawisch`, mit Weiß `offen-angriffsplan` | Zugfolgen | M5 |
| Italienisch (d3, c3) | `ital-main`, `offen-italienisch` | Zugfolgen | M2 |

### 3.4 Rechen- und Visualisierungsübungen

Vorhanden ist nur der Partieblick. Es fehlen vier Bausteine, alle aus vorhandenen Daten baubar:

1. Partieblick II: Stellungen vor dem Fehler aus `puzzles.json` (Paket R1).
2. Rechnen: ganze Lösung eingeben, erst dann Rückmeldung (F9).
3. Blindzüge: die ersten Züge der Lösung nur als Text oder Ansage, Brett bleibt stehen (Paket R2, F21).
4. Mattbilder als benanntes Paket (R3), dazu die Matt-Themen in `tools/puzzles.py` zulassen.

---

## 4. Neue Pakete: Inhalt mit geprüften Stellungen

Priorität: **A** zuerst, **B** danach, **C** später.

### R1 Partieblick II: Ist mein Zug sicher? (Priorität A)

Die Stellung ist die Aufgabenstellung vor dem Fehlzug. Der Coach zeigt den geplanten Zug, der Schüler sagt „Sicher“ oder „Fehler“. Zur Hälfte gemischt mit sicheren Zügen (bester Stockfish-Zug), sonst lernt man nur „immer Fehler“. Lichess-Aufgaben beginnen stets mit dem Fehlzug des Gegners, die Daten liegen also schon in `puzzles.json`. Entspricht F1 in `paedagogik.md`. Hier die acht Prüffragen als Lektionsfolge mit je einem Beispiel (alle **L**).

| Nr. | Prüffrage | FEN | Geplanter Zug, Widerlegung | Lernziel |
|---|---|---|---|---|
| 1 | Was steht ungedeckt? | `1r1qr1k1/1ppn1p1p/p2p2pB/8/1PP3B1/P3P3/5PPP/Q4RK1 b - - 3 20` | ...Df6? Lxd7! Dxa1 Txa1 | Der Zug nimmt der Figur d7 den einzigen Schutz. Vor jedem Damenzug fragen: Was hat sie bewacht? |
| 2 | Hat mein König ein Luftloch? | `3rrk2/pp3pp1/2p4p/8/1q2B3/5Q2/P3RPPP/4R1K1 w - - 6 23` | Lg6? Dxe1+! Txe1 Txe1# | Erst die eigene Grundreihe, dann der Angriff. |
| 3 | Kann er mit Gewinn dazwischenschlagen? | `r2r2k1/ppp1qppp/4b3/2N1Q3/8/8/PPP2PPP/R3R1K1 b - - 4 15` | ...Td5? Dxd5! Lxd5 Txe7 | Ein Angriff auf die Dame ist kein Zug, wenn sie mit Tempo schlagen kann. |
| 4 | Ist ein Verteidiger gefesselt? | `2kr4/1p4pp/2p5/5b1q/5Q2/PB3P1P/1PP1r1PK/R4R2 w - - 3 28` | Tae1? Dxh3+! Kg1 Dxg2# | Der Bauer g2 ist gefesselt und deckt h3 nicht. Gefesselte Figuren decken nichts. |
| 5 | Kommt meine Figur wieder heraus? | `r1b2rk1/p4ppp/2p1p3/3pP3/5P2/P4B2/1qPQ2PP/R4R1K b - - 0 17` | ...La6? Tfb1! Tab8 Txb2 | Die Dame auf b2 hat kein Rückzugsfeld. Vor dem nächsten Zug erst die eigene Dame retten. |
| 6 | Gibt es eine Bauerngabel? | `q6r/4bpk1/4bnp1/p2pp2p/2P1P3/2Q1BP2/PP2B1PP/R3K2R w KQ - 0 22` | a3? d4! Lxd4 exd4 | Zwei Figuren auf einer Reihe mit einem Feld Abstand sind ein Ziel für Bauern. |
| 7 | Stehen König und Figur auf einer Linie? | `r3r3/1p4pp/p7/R7/3n4/kP6/P4PPP/2R3K1 b - - 1 28` | ...Kb4? Ta4+! Kb5 Txd4 | Vor jedem Königszug Reihe, Linie und Diagonale prüfen. |
| 8 | Kann er meine Deckung mit Schach lösen? | `8/8/3R2P1/2k1K1r1/2P1P3/1Pn5/8/8 w - - 1 65` | Ke6? Txg6+! Kf5 Txd6 | Im Endspiel zuerst alle Schachs des Gegners ansehen. |

### E2 Turmendspiele I (Priorität A)

Turmendspiele sind der häufigste Endspieltyp [6]. Lucena und Philidor sind vorhanden. Reihenfolge wie nummeriert.

| Nr. | Thema | FEN | Beleg | Lernziel |
|---|---|---|---|---|
| 1 | Kurze Seite | `4k3/R7/4K3/4P3/8/8/8/1r6 b - - 0 1` | TB: remis mit ...Kf8 (auch ...Tb6+), nach ...Kd8? gewinnt Weiß | Kann Philidor nicht mehr aufgebaut werden: König auf die kurze Seite, Turm auf die lange. |
| 2a | Passive Verteidigung, Springerbauer | `r5k1/1R6/6K1/6P1/8/8/8/8 w - - 0 1` | TB: remis | Gegen g- oder b-Bauern hält der Turm auf der Grundreihe. |
| 2b | Passive Verteidigung, Läuferbauer | `r5k1/1R6/6K1/5P2/8/8/8/8 w - - 0 1` | TB: Weiß gewinnt, etwa mit f6 | Gegen f-, e-, d-, c-Bauern verliert dieselbe Aufstellung. Also rechtzeitig aktiv werden. |
| 3 | Vancura | `R7/6k1/P4r2/8/3K4/8/8/8 w - - 0 1` | TB: remis | Gegen Turm vor dem a-Bauern auf a6: den Bauern von der Seite angreifen, König auf g7 oder h7. |
| 4 | Turm gegen Bauer | `7K/8/2k5/1p6/8/8/8/5R2 w - - 0 1` | TB: nur Tf5 gewinnt | Den König auf der fünften Reihe abschneiden. Der Bauer läuft allein und fällt. |
| 5 | Turm hinter den Freibauern | `1r6/5pkp/6p1/8/P7/6P1/5PKP/3R4 w - - 0 1` | SF: Ta1 oder a5 mit Ta1, etwa +2,4 | Der Turm gehört hinter den Freibauern, den eigenen wie den fremden. |
| 6 | Aktiver Turm | `8/pp3pkp/6p1/8/8/1P4P1/P1r2P1P/3R2K1 w - - 0 1` | SF: Td7 0,0, Ta1 −0,6 | Lieber einen Bauern geben und selbst auf die siebte Reihe gehen als passiv decken. |
| 7 | Vier gegen drei auf einem Flügel | `8/R4pkp/6p1/8/8/4P1P1/5PKP/1r6 b - - 0 1` | SF: 0,0, ...h5 unter den besten Zügen | Aufbau f7, g6, h5 merken. Mit Mehrbauer auf einem Flügel gewinnt man meist nicht. |

### M1 London-Strukturen und M2 Italienisch-Pläne (Priorität A)

Beide Pakete gehören zu seinen Weiß-Eröffnungen. Alle Stellungen entstehen aus Zugfolgen (Anhang A) und lassen sich im heutigen Lektionsformat schreiben: Linie ab Zug 1, Fragen erst am Ende.

**M1 London-Strukturen**

| Nr. | Thema | FEN | Beleg | Lernziel |
|---|---|---|---|---|
| 1 | Springer e5 und f4 | `r2q1rk1/pb3ppp/1pnbpn2/2ppN3/3P1P2/2PBP1B1/PP1N2PP/R2QK2R b KQ - 0 10` | Z, SF: ausgeglichen | Plan: Df3, Lh4, Rochade, Angriff am Königsflügel. Schwarz will den Springer mit ...Se7 und ...Sf5 befragen. |
| 2 | Die h-Linie nach hxg3 | `r1b2rk1/pp2qppp/2n1pn2/2pp4/3P4/2PBPNP1/PP1N1PP1/R2QK2R w KQ - 1 10` | Z, SF: Se5 +0,8 | Tauscht Schwarz auf g3, bleibt der König in der Mitte und der Turm h1 greift mit. |
| 3 | Carlsbad mit vertauschten Farben | `r4rk1/pp3ppp/2nqpn2/3p1b2/3P4/2P2N2/PP1NBPPP/R2Q1RK1 w - - 2 11` | Z, SF: 0,0 | Nach ...cxd4 exd4: e-Linie und Feld e5 für Weiß, Schwarz spielt ...b5 und ...b4. Brücke zu M4. |
| 4 | Die Kette nach ...c4 | `r1b1kb1r/pp2pppp/1qn2n2/3p4/2pP1B2/2P1P3/PPQN1PPP/R3KBNR b KQkq - 1 7` | Z, SF: Weiß +0,3 | Gegen die Kette c4, d5 helfen zwei Hebel: e4 und b3. |
| 5 | Gegen den Königsinder | `r1b1qrk1/pppn1pbp/3p1np1/4p3/2PP4/4PN1P/PP2BPPB/RN1Q1RK1 b - - 1 9` | Z, SF: Weiß +0,4 | Läufer bleibt auf h2, Raum am Damenflügel mit c4, Sc3, b4. Nicht früh auf e5 tauschen. |

**M2 Italienisch-Pläne**

| Nr. | Thema | FEN | Beleg | Lernziel |
|---|---|---|---|---|
| 1 | Das Springermanöver | `r2qr1k1/bpp2pp1/p1npbn1p/4p3/4P3/1BPP1N1P/PP3PP1/R1BQRNK1 w - - 4 12` | Z, SF: Sg3, Le3, Lc2 gleichwertig | Sbd2, f1, g3. Erst alle Figuren, dann das Zentrum. |
| 2 | Der Hebel d3-d4 | `3rr1k1/bppq1pp1/p1npbn1p/4p3/4P3/2PP1NNP/PPB2PP1/R1BQR1K1 w - - 8 14` | Z, SF: d4 bester Zug, +0,5 | d4 erst, wenn Sg3 und Lc2 stehen. Dann droht d5 mit Figurengewinn. |
| 3 | Schwarz spielt ...d5 | `r2qr1k1/bpp2pp1/p1n2n1p/3bp3/8/2PP1NNP/PPB2PP1/R1BQR1K1 b - - 1 14` | Z, SF: ausgeglichen | Nach exd5 hat Weiß Druck auf e5 und das Feld f5. Mit Schwarz: ...Dd6 und ...Tad8. |
| 4 | Die Fesselung Lg5 abschütteln | `r1bqk2r/ppp2pp1/2np1n1p/2b1p3/2B1P2B/2NP1N2/PPP2PPP/R2QK2R b KQkq - 1 7` | Z, SF: ...g5 bester Zug | ...g5 geht, solange Schwarz nicht kurz rochiert hat. Nach der Rochade wäre es eine Schwächung. |
| 5 | Der Aufbau mit Schwarz | `r1bq1rk1/bpp2ppp/p1np1n2/4p3/P1B1P3/2PP1N1P/1P3PP1/RNBQR1K1 b - - 0 9` | Z, SF: ...h6 und ...Le6, fast ausgeglichen | Spiegelbild: ...a6, ...La7, ...h6, ...Le6, ...Te8, dann ...d5. |

### E1 Bauernendspiele II (Priorität A, klein)

Ergänzt die sieben vorhandenen Bauernstellungen. Passt unverändert in `endspiele.js`.

| Nr. | Thema | FEN | Beleg | Lernziel |
|---|---|---|---|---|
| 1 | Schlüsselfelder | `8/8/2k5/8/8/8/4P3/5K2 w - - 0 1` | TB: Weiß gewinnt mit Kf2 oder Kg2. Mit Schwarz am Zug remis | Für den Bauern e2 sind d4, e4, f4 die Schlüsselfelder. Ein Tempo entscheidet. |
| 2 | Randbauer | `8/8/8/8/8/p7/k7/2K5 w - - 0 1` | TB: nur Kc2 hält remis | Den König vor dem Randbauern einsperren. |
| 3 | Trébuchet | `8/8/8/3p1K2/3P4/1k6/8/8 w - - 0 1` | TB: nur Ke6 gewinnt | Wer den blockierten Bauern zuerst angreift, verliert. Also das richtige Feld wählen. |
| 4 | Gedeckter Freibauer | `8/7p/8/1pPk4/1P6/5K2/7P/8 w - - 0 1` | TB: Weiß gewinnt | Der gedeckte Freibauer bindet den König. Der eigene König holt sich den anderen Flügel. |
| 5 | Dreiecksmanöver | `2k5/8/p1P5/P2K4/8/8/8/8 w - - 0 1` | TB: Weiß gewinnt. Dieselbe Stellung mit Schwarz am Zug ist für Schwarz verloren | Über d4 und c4 zurück nach d5 ein Tempo verlieren. Das vorschnelle c7 führt nur zum Patt. |
| 6 | Abwickeln | `8/8/6p1/4k3/P2r4/6P1/6K1/3R4 w - - 0 1` | TB: Txd4 gewinnt (auch Ta1, aber mühsamer) | Der entfernte Freibauer lenkt ab. Turmtausch ist der sauberste Gewinn. |

### M3 Isolani (Priorität B)

| Nr. | Thema | FEN | Beleg | Lernziel |
|---|---|---|---|---|
| 1 | Isolani aus dem Italiener | `r1bq1rk1/ppp1nppp/8/3n4/2BP4/1Q3N2/PP1N1PPP/R4RK1 w - - 4 12` | Z, SF: ausgeglichen | Figuren behalten, Türme auf d1 und e1, Springer nach e5. |
| 2 | Isolani aus Alapin | `r1b1k2r/pp2bppp/2nqpn2/8/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w kq - 3 10` | Z, SF: Weiß +0,4 | Batterie aus Läufer und Dame gegen h7, Türme auf c1 und e1. |
| 3 | Der Durchbruch d4-d5 | `r2q1rk1/pb2bppp/1pn1pn2/6B1/3P4/P1N2N2/BP1Q1PPP/3RR1K1 w - - 0 1` | SF: d5 gewinnt, etwa +3,7 | Stehen alle Figuren hinter dem Bauern und d5 ist nicht blockiert, öffnet d5 alle Linien zugleich. |
| 4 | Blockade auf d5 | `2rq1rk1/pb2bppp/1p2pn2/3n4/3P4/P1NB1N2/1P1BQPPP/R3R1K1 b - - 0 1` | SF: ausgeglichen | Gegen den Isolani: Springer auf d5, Leichtfiguren tauschen, Schwerfiguren behalten. |
| 5 | Das Endspiel | `3r2k1/pp3ppp/4pn2/8/3P4/4BP2/PP4PP/3R2K1 b - - 0 1` | SF: Schwarz etwas besser, ...Sd5 | Ohne Angriff ist d4 nur noch schwach. Darum tauscht der Verteidiger. |
| 6 | Hängende Bauern | `r2q1rk1/pb2bppp/1p2pn2/8/2PP4/3B1N2/PB2QPPP/R4RK1 b - - 0 1` | SF: ausgeglichen | Entstehen nach Tausch auf c3. Stark, solange sie nebeneinander stehen und d5 droht. |

### M4 Carlsbad (Priorität B)

| Nr. | Thema | FEN | Beleg | Lernziel |
|---|---|---|---|---|
| 1 | Der Minoritätsangriff | `r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 w - - 2 11` | Z, SF: Weiß +0,3 bis +0,5 | Tab1, b4, b5 und Tausch auf c6. Ergebnis: ein schwacher Bauer auf c6 oder d5. |
| 2 | Schwarz dagegen | `r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 b - - 3 11` | Z, SF: ...Sg6, ...Se4, ...a5 | Gegenspiel am Königsflügel mit ...Se4 und ...Sg6. Auf b4 folgt ...a6: Nach a4 und b5 verschwindet ein Bauernpaar mehr, und es bleibt nur eine Schwäche. |
| 3 | Plan f3 und e4 | `r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPP2/PPQ1N1PP/R4RK1 b - - 0 11` | Z, SF: Weiß +0,3 | Mit Springer auf e2 spielt Weiß im Zentrum. Schwarz antwortet mit ...c5 oder ...Se6. |
| 4 | Vertauschte Farben aus Caro-Kann | `r4rk1/pp3ppp/2nqpn2/3p4/3P4/1QPB1N2/PP3PPP/R4RK1 w - - 2 13` | Z, SF: Weiß +0,3 | Hier führt Schwarz den Minoritätsangriff mit ...Tab8 und ...b5. Weiß sucht e5 und den Königsflügel. |
| 5 | Das Ziel im Endspiel | `2r3k1/5ppp/2p5/3p4/3P4/4P3/5PPP/2R3K1 w - - 0 1` | SF: Weiß +0,3 | Die Schwäche c6 bindet den schwarzen Turm. Weiß drückt ohne Risiko, Schwarz muss genau stehen. |

### M5 Maroczy und Drachen (Priorität B)

| Nr. | Thema | FEN | Beleg | Lernziel |
|---|---|---|---|---|
| 1 | Maroczy: der Aufbau | `r2q1rk1/1p1nppbp/2bp2p1/p7/2PBP3/1PN2P2/P2QB1PP/R4RK1 w - - 1 14` | Z, SF: Weiß +0,6 | ...Sxd4, ...Lc6, ...a5, ...Sd7 nach c5. Schwarz spielt auf den dunklen Feldern. |
| 2 | Maroczy: die Hebel | `r2q1rk1/1p2ppbp/2bp2p1/p1n5/2P1P3/1PN1BP2/P2QB1PP/1R3RK1 b - - 4 15` | Z, SF: ...e6, ...Db6, ...Le5 | Geduld. Hebel sind ...a4, ...b5 und ...f5, aber nur vorbereitet. |
| 3 | Maroczy: das Wunschendspiel | `8/pp2pp1p/3p2p1/2n1k3/2P1P3/1P3P2/P3BKPP/8 b - - 0 1` | SF: ...Kd4 gewinnt | Sind die schwarzfeldrigen Läufer getauscht, ist der Läufer e2 schlecht. Darum tauscht Schwarz gern auf d4 und g7. |
| 4 | Drachen: ...d5 in einem Zug | `r1bq1rk1/pp1pppbp/2n2np1/8/3NP3/2N1BP2/PPPQ2PP/R3KB1R b KQ - 2 8` | Z, SF: ...d5 bester Zug | Im Beschleunigten Drachen spart Schwarz ...d6. Gegen f3 und Dd2 sofort ...d5. |
| 5 | Drachen: Qualitätsopfer auf c3 | `2rq1rk1/pp1bpp2/3p1npQ/4n2p/3NP2P/1BN2P2/PPP3P1/2KR3R b - - 0 14` | Z, SF: ...Txc3 einziger guter Zug | Der Turm für den Springer zerstört den Königsschutz und rettet den eigenen König. |
| 6 | Drachen: ...h5 bremst den h-Bauern | `2rq1rk1/pp1bppbp/3p1np1/4n3/3NP2P/1BN1BP2/PPPQ2P1/2KR3R b - - 0 12` | Z, SF: ...h5 klar bester Zug | Ohne ...h5 öffnet Weiß die h-Linie von selbst. |

### R2 Blind rechnen (Priorität B)

| Nr. | Thema | FEN | Aufgabe | Lernziel |
|---|---|---|---|---|
| 1 | Springerwege | `7k/7p/8/8/8/8/P7/KN6 w - - 0 1` | In wie vielen Zügen erreicht der Springer e5, g7, a8? Felder antippen. | Brett im Kopf: Felderfarben und Springerabstand. |
| 2 | Abtausch zählen | `3r2k1/p3qppp/1p2bn2/3p4/8/1QN1P1P1/PP3PBP/3R2K1 w - - 0 1` | Gewinnt Sxd5 einen Bauern? (SF: ja, +0,9) | Angreifer und Verteidiger zählen, billigste Figur zuerst. |
| 3 | Zwei Halbzüge voraus | `2r2rk1/2R2p1p/6p1/p7/1p2B3/nP2PP2/4KP1P/3R4 w - - 2 24` | Nach Ta7 Sb5 Txa5 nur als Text: Welcher Zug gewinnt? (...Sc3+, L) | Die neue Stellung sehen, ohne dass sie auf dem Brett steht. |
| 4 | Vier Halbzüge voraus | `4r1k1/5pp1/1p1bb2p/p2N4/8/1PB4P/P4KP1/3R4 w - - 1 38` | Nach Sxb6 Lc5+ Ld4 Td8 Lxc5 nur als Text: Was spielt Schwarz? (...Txd1, L) | Fesselung über mehrere Züge im Kopf halten. |
| 5 | Variantenbaum | `5rk1/5Rpp/p3R2B/3p4/3qn1Q1/2r4P/6PK/8 b - - 0 27` | Nach ...Txf7: Matt in 3 vollständig eingeben (Te8+ Tf8 De6+ Kh8 Txf8#, L) | Jede Antwort des Gegners bis zum Ende rechnen. |
| 6 | Alle Schachs zuerst | `5rk1/4bpp1/1pr2n2/p1p1P3/P2P3p/1P1P1BPq/1Q1B1P2/2R2RK1 w - - 0 24` | Nach Lxc6: Liste alle Schachs und Drohungen, dann die Lösung (...Sg4! Tfe1 Dh2+ Kf1 Dxf2#, L) | Kandidatenliste vor dem Rechnen. |

### R3 Mattbilder (Priorität B)

Kleine Schaustellungen zum Einprägen, danach passende Aufgaben aus der Sammlung. Voraussetzung: Matt-Themen in `tools/puzzles.py` zulassen.

| Nr. | Mattbild | FEN | Beleg | Lernziel |
|---|---|---|---|---|
| 1 | Anastasia | `5r1k/4Nppp/8/7Q/8/8/8/K2R4 w - - 0 1` | M: Dxh7+ Kxh7 Th1# | Springer e7 nimmt g8 und g6, der Turm kommt über die h-Linie. |
| 2 | Arabisches Matt | `7k/8/5N2/8/8/8/8/K5R1 w - - 0 1` | M: Tg8# | Springer f6 deckt g8 und h7. |
| 3 | Bodens Matt | `2kr4/pp1n4/2p5/8/5B2/5Q2/8/K4B2 w - - 0 1` | M: Dxc6+ bxc6 La6# | Zwei Läufer kreuzen sich vor dem langen Rochadekönig. |
| 4 | Epaulettenmatt | `3rkr2/8/8/8/8/1Q6/8/4K3 w - - 0 1` | M: De6# | Die eigenen Türme nehmen dem König die Felder. |
| 5 | Damianos Matt | `5rk1/6p1/6P1/8/8/8/8/K6Q w - - 0 1` | M: Dh7# | Bauer g6 als Stütze, die Dame kommt über die h-Linie. |
| 6 | Ersticktes Matt | `5r1k/6pp/7N/8/8/1Q6/8/K7 w - - 0 1` | M: Dg8+ Txg8 Sf7# | Damenopfer auf g8, der Springer setzt matt. |
| 7 | Opernmatt | `4kb1r/5ppp/8/6B1/8/8/8/K2R4 w - - 0 1` | M: Td8# | Turm auf der Grundreihe, vom Läufer gedeckt. |

### E3 Leichtfiguren, Dame, Festungen (Priorität B)

| Nr. | Thema | FEN | Beleg | Lernziel |
|---|---|---|---|---|
| 1 | Falscher Läufer | `7k/8/6K1/7P/8/3B4/8/8 w - - 0 1` | TB: remis | Randbauer mit Läufer, der das Umwandlungsfeld nicht beherrscht: remis, wenn der König die Ecke erreicht. Rettung in vielen verlorenen Stellungen. |
| 2 | Ungleichfarbige Läufer | `8/8/8/2k1b3/1p1p4/1K6/6B1/8 w - - 0 1` | TB: remis | Zwei Bauern weniger und trotzdem remis: König blockiert einen, der Läufer den anderen. |
| 3 | Dame gegen Läuferbauer | `7K/8/8/8/8/8/1kp5/4Q3 w - - 0 1` | TB: remis | Gegen c-, f-, a-, h-Bauern auf der vorletzten Reihe reicht die Dame nicht, wenn der König weit weg ist (Patt in der Ecke). |
| 4 | Turm gegen Läufer | `7k/R7/6K1/8/2b5/8/8/8 w - - 0 1` | TB: remis | In die Ecke gehen, die der eigene Läufer nicht beherrscht. |
| 5 | Springer gegen schlechten Läufer | `8/8/p1bk2p1/1p1p1p1p/1P1K1P1P/P1N1P1P1/8/8 w - - 0 1` | SF: Weiß etwa +1,5 | Stehen die Bauern auf der Farbe des Läufers, ist der Springer stärker. Lehre für die Abtäusche im Mittelspiel. |

### T1 Gewonnene Stellungen gewinnen (Priorität B)

Die Endstellungen der eigenen Fallenlektionen gegen Stockfish 1800 ausspielen. Heute endet die Lektion mit dem Materialgewinn. In der Partie beginnt dort die Arbeit. Die App kann das fast schon: `game()` nimmt eine Startstellung an und die 30-Minuten-Einheit nutzt das für Hauptvarianten.

| Nr. | Aus Lektion | FEN | Beleg | Lernziel |
|---|---|---|---|---|
| 1 | `french-adv` | `r3kbnr/pp1b1ppp/4p3/1B1pP3/3Q4/8/PP3PPP/RNB1K2R b KQkq - 0 10` | Z, SF: Weiß +6 | Mit Mehrdame: entwickeln, rochieren, nichts Schlaues. |
| 2 | `london-trap` | `r1b1k2r/1p3ppp/1pnBpn2/2pp4/3P4/2P1PN2/PP1N1PPP/R3KB1R b KQkq - 0 9` | Z, SF: Weiß +6 | Mehrfigur: Figuren tauschen, Bauern behalten. |
| 3 | `qga` | `r1bqkbnr/p3pppp/2Q5/1p6/2pP4/4P3/1P3PPP/RNB1KBNR b KQkq - 0 7` | Z, SF: Weiß +4 | Die Dame rechtzeitig zurückholen, dann entwickeln. |
| 4 | `elephant` | `r1bk3r/pppn1ppp/8/3n4/3P4/8/PP1KPPPP/R4BNR w - - 0 10` | Z, SF: Schwarz +4,5 | Mehrfigur ohne Damen: König in die Mitte, Türme auf offene Linien. |
| 5 | `noah` | `r2qkbnr/3b1ppp/p2p4/1p1Q4/2p1P3/1B6/PPP2PPP/RNB1K2R w KQkq - 0 12` | Z, SF: Schwarz +4 | Erst die eigene Entwicklung nachholen, dann den Gewinn einsammeln. |
| 6 | `fried-liver` | `r1bq1b1r/ppp3pp/2n1k3/3np3/2B5/2N2Q2/PPPP1PPP/R1B1K2R b KQ - 3 8` | Z, SF: Weiß nur etwa +1 | Kein Materialgewinn, sondern Angriff. Ehrlich üben, wie man ihn führt: d4, 0-0, Te1. |

### Reihenfolge der Umsetzung

1. **R1 Partieblick II** (A): größter Hebel, Daten vorhanden, braucht aber `app.js`.
2. **E1 und die Stellungen 1 bis 4 aus E2** (A): reiner Inhalt für `endspiele.js`, sofort als Spur möglich.
3. **M1 und M2** (A): reiner Inhalt im heutigen Lektionsformat (`lessons/plaene-weiss.js`), sofort als Spur möglich.
4. E3 (Stellungen 1 bis 4), R3, M5 (Stellungen 1, 2, 4, 5, 6): Inhalt ohne Formatänderung.
5. M3, M4, T1, R2 und die Planstellungen aus E2 und E3: brauchen Lektionen mit Start ab FEN (F8, F13) oder neue Übungsformen.

---

## 5. Wochenplan: 30 Minuten am Tag plus 2 bis 3 Partien

**Bedenkzeit.** Hauptformat Rapid 15+10 auf Lichess (eine Partie dauert bis zu einer Stunde). Wenn die Zeit fehlt, 10+5. Für Lernpartien möglichst nicht schneller als 5+3 [5][9]. Bullet für mindestens acht Wochen streichen oder auf zehn Minuten an einem festen Tag begrenzen [10]. Vor jeder Partie die Wenn-dann-Karte: „Wenn ich meinen Zug weiß, prüfe ich Schach, Schlagzug, Drohung.“

| Tag | 30 Minuten in der App | Partie |
|---|---|---|
| Montag | Leichte Aufgaben in Serie 10, Partieblick 5, eigene Fehler 10, fällige Lektion 5 | |
| Dienstag | Endspiel 15 (eine neue Stellung, eine Wiederholung gegen Stockfish), Taktik gemischt 10, eigene Fehler 5 | |
| Mittwoch | Auswertung der Partie von heute 15: Partien holen, Wendepunkte üben. Rest frei | 1 Partie 15+10 |
| Donnerstag | Rechnen 15 (drei Aufgaben über der eigenen Zahl, ganze Variante im Kopf, kein Tipp), Planlektion zur eigenen Eröffnung 15 | |
| Freitag | Fällige Lektionen und höchstens eine neue 15, Motiv der Woche 15 | |
| Samstag | Auswertung 20, Partie ab Lektionsende oder gewonnene Stellung gegen Stockfish 10 | 1 bis 2 Partien 15+10 |
| Sonntag | Wochenrückblick 15: fällige Fehler, Endspiel-Wiederholung, Kennzahlen notieren (Einsteller pro Partie, Uhr bei Zug 20). Sonst frei | |

Summe: etwa 70 Minuten Taktik und Rechnen, 2 bis 3 Stunden Spielen mit 35 bis 50 Minuten Auswertung, 60 Minuten Sachthema. Das entspricht der Drittel-Regel [5], mit Übergewicht beim Spielen und Auswerten, weil dort der größte Hebel liegt.

**Sachthema je Stufe.** Immer nur eines zugleich [5]: Stufe 1 Endspiel-Grundstellungen. Stufe 2 Pläne der Weiß-Eröffnung, dann E1 und E2. Stufe 3 abwechselnd vier Wochen Struktur (M3, M4, M5), vier Wochen Turmendspiele. Stufe 4 Rechnen und Technik.

**Was die geführte Einheit dafür braucht.** `plan(mins)` stellt heute jeden Tag dieselbe Mischung zusammen. Für den Wochenplan braucht sie Wochentags-Schwerpunkte (Endspieltag, Rechentag, Auswertungstag) und einen Baustein „Partie auswerten“, der an Partietagen zuerst kommt.

---

## Grenzen dieser Recherche

- Die Aufgabenlisten von ChessDojo je Wertungsband liegen hinter der Anmeldung und wurden nicht eingesehen. Belegt sind nur Aufbau, Grundsatz und die Zahl 40 lange Partien pro Jahr [2][3].
- Die Lektionslisten der Stappenmethode je Stufe waren nicht abrufbar. Belegt sind die Wertungsbänder, die Arbeitsweise und einzelne Themen der Stufe 5 aus Suchtreffern [1][4][13].
- De la Maza und Jussupow nur aus zweiter Hand [11][12].
- Stockfish-Werte stammen aus der kleinen Engine-Fassung mit Tiefe 18. Sie zeigen die Richtung, sind aber kein Beweis. Vor dem Einbau prüft `tools/check.mjs` ohnehin jede Lektion.
- Die Lehrtexte der Pakete sind nicht geschrieben. Hier stehen Themen, Stellungen und Lernziele.
- Die Einschätzung der Schwächen folgt aus den Wertungszahlen, nicht aus seinen Partien. Die Lichess-Auswertung sollte sie prüfen.
- Am Repository wurde nichts geändert außer dieser Datei.

---

## Anhang A: Zugfolgen zu den Stellungen mit Kennzeichen Z

| Stellung | Zugfolge |
|---|---|
| M1.1 | 1.d4 d5 2.Sf3 Sf6 3.Lf4 e6 4.e3 Ld6 5.Lg3 0-0 6.Sbd2 c5 7.c3 Sc6 8.Ld3 b6 9.Se5 Lb7 10.f4 |
| M1.2 | 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 Ld6 5.Lg3 0-0 6.Sbd2 c5 7.c3 Sc6 8.Ld3 Lxg3 9.hxg3 De7 |
| M1.3 | 1.d4 Sf6 2.Lf4 d5 3.e3 c5 4.c3 Sc6 5.Sd2 cxd4 6.exd4 Lf5 7.Sgf3 e6 8.Le2 Ld6 9.Lxd6 Dxd6 10.0-0 0-0 |
| M1.4 | 1.d4 d5 2.Lf4 Sf6 3.e3 c5 4.c3 Sc6 5.Sd2 Db6 6.Db3 c4 7.Dc2 |
| M1.5 | 1.d4 Sf6 2.Lf4 g6 3.Sf3 Lg7 4.e3 0-0 5.Le2 d6 6.h3 Sbd7 7.0-0 De8 8.c4 e5 9.Lh2 |
| M2.1 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d3 d6 6.0-0 0-0 7.Te1 a6 8.Lb3 La7 9.h3 h6 10.Sbd2 Te8 11.Sf1 Le6 |
| M2.2 | wie M2.1, dann 12.Lc2 Dd7 13.Sg3 Tad8 |
| M2.3 | wie M2.1, dann 12.Lc2 d5 13.exd5 Lxd5 14.Sg3 |
| M2.4 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.d3 Sf6 5.Sc3 d6 6.Lg5 h6 7.Lh4 |
| M2.5 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d3 d6 6.0-0 a6 7.a4 La7 8.Te1 0-0 9.h3 |
| M3.1 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d4 exd4 6.cxd4 Lb4+ 7.Ld2 Lxd2+ 8.Sbxd2 d5 9.exd5 Sxd5 10.Db3 Sce7 11.0-0 0-0 |
| M3.2 | 1.e4 c5 2.c3 d5 3.exd5 Dxd5 4.d4 Sf6 5.Sf3 e6 6.Ld3 Sc6 7.0-0 cxd4 8.cxd4 Le7 9.Sc3 Dd6 |
| M4.1 | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.cxd5 exd5 5.Lg5 Le7 6.e3 0-0 7.Ld3 Sbd7 8.Dc2 Te8 9.Sf3 c6 10.0-0 Sf8 |
| M4.2 | wie M4.1, dann 11.Tab1 |
| M4.3 | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.cxd5 exd5 5.Lg5 Le7 6.e3 0-0 7.Ld3 Sbd7 8.Sge2 Te8 9.Dc2 Sf8 10.0-0 c6 11.f3 |
| M4.4 | 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Ld3 Sc6 5.c3 Sf6 6.Lf4 Lg4 7.Db3 Dd7 8.Sd2 e6 9.Sgf3 Lxf3 10.Sxf3 Ld6 11.Lxd6 Dxd6 12.0-0 0-0 |
| M5.1 | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.c4 Lg7 6.Le3 Sf6 7.Sc3 0-0 8.Le2 d6 9.0-0 Ld7 10.Dd2 Sxd4 11.Lxd4 Lc6 12.f3 a5 13.b3 Sd7 |
| M5.2 | wie M5.1, dann 14.Le3 Sc5 15.Tab1 |
| M5.4 | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.f3 0-0 8.Dd2 |
| M5.6 | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.0-0-0 Tc8 11.Lb3 Se5 12.h4 |
| M5.5 | wie M5.6, dann 12...h5 13.Lh6 Lxh6 14.Dxh6 |
| T1 | jeweils die Hauptlinie der genannten Lektion bis zum Ende |

---

## Quellen

Nichts wurde wörtlich übernommen. „Suchtreffer“ heißt: Inhalt nur aus der Trefferzusammenfassung, Seite selbst nicht abrufbar.

1. Noël Studer: The Chess Step Method Explained (Wertungsbänder der Stufen, 60 bis 80 % Trefferquote, Aufschlag für Lichess). https://lichess.org/@/NoelStuder/blog/the-chess-step-method-explained/QCCUDwgt
2. ChessDojo: Launching the Dojo Training Program (Aufbau nach Wertungsbändern, Umrechnungstabelle, lange Partien und eigene Analyse als Kern). https://www.chess.com/blog/ChessDojo/launching-the-dojo-training-program-0-2400
3. ChessDojo: Training Program 4.0 (40 lange Partien pro Jahr als Mindestmaß, Wochenziel in Stunden). https://www.chessdojo.club/blog/dojo-blog/4-0
4. UK Chess Challenge: Step 4 Extra, Guidance (Themenblöcke der Stufe 4, Lösungen aufschreiben, weiter erst ab 85 %). https://ukchesschallenge.co.uk/wp-content/uploads/2020/01/Step-4-Workgroup-Information.pdf und Stappenmethode: https://www.stappenmethode.nl/en/
5. Noël Studer: The One-Third Rule (Drittel-Regel, Bedenkzeiten, zwei Fragen der Partieanalyse, Lösung vor dem Ziehen festlegen). https://lichess.org/@/NoelStuder/blog/the-one-third-rule-how-to-take-control-of-your-chess-training/LMmytfrV
6. Can Kabadayi: Intermediate-Advanced Study Guide 1400 bis 1800 (Wochenplan, 10 bis 15 Minuten je Rechenaufgabe, Lucena und Philidor, Turmendspiele am häufigsten, Blitz höchstens 8 bis 10 Partien). https://www.chess.com/article/view/cm-can-kabadayis-intermediate-advanced-study-guide-1400-1800-elo
7. Arturs Neiksans: Advanced Study Guide 1800+ (erst ohne Engine analysieren, Strukturen und Themen des Mittelspiels, Bullet ist kein Training). https://www.chess.com/article/view/gm-arturs-neiksans-advanced-study-guide-1800-elo und Übersicht der Lehrpläne: https://www.chess.com/article/view/study-plan-directory
8. Dan Heisman: „Hope Chess“ gegen „Real Chess“ (Suchtreffer). https://www.danheisman.com/ und https://lichess.org/@/TomEaton/blog/hope-chess/SxRLomNz
9. Avetik Grigoryan: What chess time control to choose (5+3 als Lernformat, Inkrement, lange Partien für den Anfang). https://chessmood.com/blog/what-chess-time-control-to-choose
10. Avetik Grigoryan: Does bullet chess make you better or worse? https://chessmood.com/blog/does-bullet-chess-make-you-better
11. Michael de la Maza, Rapid Chess Improvement: Darstellung und Kritik (Suchtreffer). https://highgroundchess.substack.com/p/rapid-chess-improvement und https://www.chess.com/article/the-michael-de-la-maza-story
12. Artur Jussupow, Reihe bei Quality Chess: Stufen unter 1500, unter 1800, unter 2100 (Suchtreffer). https://blog.qualitychess.co.uk/5895 und https://www.chess.com/forum/view/general/what-levels-are-yusupovs-build-up-your-chess-actually-aimed-at
13. Stappenmethode Stufe 5, Handbuch (Suchtreffer: Material und Zeit, Durchbruch, Bauernwettlauf, siebte Reihe, starkes Feld, offene Linie). https://www.newinchess.com/manual-for-chess-trainers-step-5
14. Lichess-Forum: Aufgabenwertung weit über Partiewertung (Erfahrungsberichte, keine Studie). https://lichess.org/forum/general-chess-discussion/anyone-else-have-a-puzzle-rating-way-higher-than-their-game-ratings
15. Lichess-Tablebase (Prüfung aller Stellungen mit höchstens 7 Steinen). https://tablebase.lichess.ovh und Lichess Practice (Gliederung in Matt, Taktik, Bauern- und Turmendspiele). https://lichess.org/practice
16. Lichess: Themen der Aufgabensammlung. https://lichess.org/training/themes und https://database.lichess.org/#puzzles
17. Charness, Tuffiash, Krampe, Reingold, Vasyukova (2005): The role of deliberate practice in chess expertise (Suchtreffer, Zusammenfassung). https://zendy.io/title/10.1002/acp.1106 und Neuauswertung Burgoyne u. a. (2019): https://englelab.gatech.edu/articles/2019/Burgoyne_et_al_2019_AJP.pdf
18. Jesús de la Villa: 100 Endgames You Must Know (Suchtreffer, Kapitelfolge). https://www.newinchess.com/100-endgames-you-must-know
19. Mauricio Flores Ríos: Chess Structures (Suchtreffer, 28 Strukturen in fünf Familien). https://www.newinchess.com/chess-structures-a-grandmaster-guide
20. Nate Solon: 1-1-1 Study Plan (eine Aufgabe am Tag, eine ernste Partie pro Woche, ein Thema im Monat). https://www.chess.com/article/view/chess-1-1-1-study-plan
