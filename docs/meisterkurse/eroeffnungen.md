# Die 20 Eröffnungen – Auswahl KE.1

Die ersten fünf Kurse folgen der vorgegebenen Reihenfolge des App-Repertoires.
Danach folgen die 15 häufigsten Kernstellungen aus dem unten abgegrenzten Kandidatenkreis.
Die Kennungen bleiben für die späteren Hauptfolgen und Kursdateien stabil.
Dies ist die Auswahl, noch kein Drehbuch und noch keine Engine-Abnahme.

## Messung und Grenzen

Quelle ist ausschließlich `human.json`: 1.644.008 Ausgangspartien,
beide Spieler 1200–1499, Blitz/Rapid/Classical, ohne Bullet.
Die Erzeugung in `tools/human.py` zählt Stellungsbesuche in den ersten 16 Halbzügen.
Das Dateiformat ist `EPD: [Anzahl, [[SAN, bedingter Zuganteil, Wert], …]]`.
Für jeden Kurs gilt `anteil = human[kern][0] / human[start][0]`.
Die JSON-Datei enthält Zähler, Nenner, ungerundeten Anteil und SHA-256 der Quellen.
Es werden keine gerundeten Zuganteile entlang einer Folge multipliziert.

Die Zahl ist ein näherungsweiser Anteil der Partien, die genau die Kernstellung erreichen.
Zugumstellungen sind in derselben EPD enthalten, andere Stellungen derselben Eröffnungsfamilie nicht.
Die aggregierten Daten erlauben keine Deduplizierung wiederholter Besuche innerhalb einer Partie.
Daher ist die Zahl streng genommen Stellungsbesuche pro Ausgangspartie, kein exakt deduplizierter Partienanteil.
Kursanteile überschneiden sich, etwa Caro-Kann und Caro-Kann mit 2.Sf3, und dürfen nicht addiert werden.
Die vorgegebene Kernstellung des beschleunigten Drachen liegt später als die von Caro-Kann;
der direkte Vergleich misst die Reichweite dieser konkreten Kerne, nicht die Gesamtgröße der Familien.
Die Stichprobe ist ein Ausschnitt der Lichess-Datenbank November 2026 und keine allgemeine Häufigkeitsgarantie.

Die Seite bezeichnet die Farbe des Lernenden.
Mit Weiß werden London und die vorhandene Alternative Italienisch berücksichtigt.
Mit Schwarz gehören Caro-Kann, Slawisch und der spätere Drache zum Repertoire.
Zusätzlich wird der im Auftrag genannte Kontext 1.e4 e5 als schwarze Alternative berücksichtigt.
Eine schwarze Antwort auf Spanisch oder Schottisch verlangt also die bewusste Wahl 1…e5.
Frühe Abweichungen wie 1…Sf6 und 1…e6 gegen London bilden eigene Familien;
sie werden nicht als vollständige indische oder französische Theoriekurse ausgegeben.
Die London-Kernstellung ist die Variante nach 1.d4 d5 2.Lf4, nicht die Summe aller London-Aufbauten.

ECO wird aus `openings.json` übernommen: die letzte benannte Stellung auf der Kernfolge.
Fehlt der genaue Kern dort, wird die belegte übergeordnete Familie verwendet
(etwa B10 nach 1.e4 c6 für Caro-Kann mit 2.Sf3).
Die vollständige dortige Bezeichnung steht als `ecoQuelle` im JSON.
`ecoKern` benennt die zugehörige Stellung.
Bewusst verständlichere Kursnamen ändern den ECO-Code nicht.

## Reihenfolge

| Rang | Kennung | Eröffnung | ECO | Du | Besuche | Anteil | Begründung |
| ---: | --- | --- | --- | --- | ---: | ---: | --- |
| 1 | e-london | Londoner System | D00 | Weiß | 51.717 | 3,146 % | Das Hauptsystem mit Weiß steht zuerst und wird der Pilotkurs. |
| 2 | e-italienisch | Italienische Partie | C50 | Weiß | 99.707 | 6,065 % | Die offene Weiß-Alternative der App übt Entwicklung und Königsangriff. |
| 3 | e-caro-kann | Caro-Kann | B10 | Schwarz | 84.515 | 5,141 % | Die erste schwarze Antwort auf 1.e4 ist das Hauptsystem der App. |
| 4 | e-beschleunigter-drache | Beschleunigter Drache | B32 | Schwarz | 1.732 | 0,105 % | Die sizilianische Erweiterung des schwarzen Repertoires folgt als viertes System. |
| 5 | e-slawisch | Slawische Verteidigung | D10 | Schwarz | 11.648 | 0,709 % | Gegen das Damengambit ergänzt Slawisch den schwarzen Aufbau mit c6 und d5. |
| 6 | e-laeuferspiel | Läuferspiel | C23 | Schwarz | 61.347 | 3,732 % | Der frühe Läuferzug ist die häufigste zusätzliche Familie nach 1.e4 e5 in der Kandidatenliste. |
| 7 | e-philidor | Philidor-Verteidigung | C41 | Weiß | 53.581 | 3,259 % | Wer Italienisch mit Weiß vorbereitet, begegnet auch der häufigen Antwort 2…d6. |
| 8 | e-schottisch | Schottische Partie | C44 | Schwarz | 46.465 | 2,826 % | Bei der schwarzen Alternative 1…e5 ist der frühe Vorstoß d4 besonders häufig. |
| 9 | e-indisch-gegen-london | Indische Aufbauten gegen London | A45 | Weiß | 45.443 | 2,764 % | Die häufige Antwort 1…Sf6 verlangt einen London-Aufbau gegen die verschiedenen indischen Systeme. |
| 10 | e-spanisch | Spanische Partie | C60 | Schwarz | 40.772 | 2,480 % | Bei der schwarzen Alternative 1…e5 gehört der Läuferdruck auf c6 zu den häufigsten Aufgaben. |
| 11 | e-damenbauer-e6 | Damenbauernspiel mit …e6 | A40 | Weiß | 37.532 | 2,283 % | Gegen 1…e6 bleibt der London-Aufbau möglich und Übergänge müssen erkennbar werden. |
| 12 | e-wien | Wiener Partie | C25 | Schwarz | 36.222 | 2,203 % | Die häufige weiße Alternative 2.Sc3 braucht bei 1…e5 eine eigene Antwort. |
| 13 | e-mittelgambit | Mittelgambit | C20 | Schwarz | 34.842 | 2,119 % | Bei 1…e5 muss Schwarz die sofortige Öffnung des Zentrums behandeln können. |
| 14 | e-englund | Englund-Gambit | A40 | Weiß | 33.016 | 2,008 % | Das häufige frühe Gambit unterbricht den üblichen London-Aufbau sofort. |
| 15 | e-russisch | Russische Verteidigung | C42 | Weiß | 31.250 | 1,901 % | Wer Italienisch mit Weiß vorbereitet, muss auf den Gegenangriff gegen e4 antworten können. |
| 16 | e-caro-sf3 | Caro-Kann mit 2.Sf3 | B10 | Schwarz | 28.257 | 1,719 % | Der häufige flexible Springerzug gegen Caro-Kann muss vor der Variantenwahl behandelt werden. |
| 17 | e-koenigsgambit | Königsgambit | C30 | Schwarz | 23.413 | 1,424 % | Bei 1…e5 ist das häufige Bauernopfer am Königsflügel eine eigene taktische Aufgabe. |
| 18 | e-vierspringer | Vierspringerspiel | C47 | Schwarz | 22.803 | 1,387 % | Die symmetrische Entwicklung ist eine häufige Fortsetzung der schwarzen Alternative 1…e5. |
| 19 | e-veresov | Damenbauernspiel mit Sc3 | D00 | Schwarz | 20.306 | 1,235 % | Gegen 1.d4 d5 kann Weiß mit Sc3 statt c4 den Vorstoß e4 vorbereiten. |
| 20 | e-caro-vorstoss | Caro-Kann: Vorstoßvariante | B12 | Schwarz | 17.929 | 1,091 % | Die Raumkette nach e5 bestimmt einen eigenständigen Plan für Schwarz. |

Die legalen SAN-Folgen zur Kernstellung stehen je Eintrag unter `z`, die EPD unter `kern`.
Die ersten fünf sind gesetzt; Rang 6–20 ist absteigend nach beobachteter Anzahl geordnet.

## Abgegrenzter Kandidatenkreis für Rang 6–20

Berücksichtigt werden frühe schwarze Antworten auf 1.d4 im London-Umfeld,
die benannten Familien nach 1.e4 e5, weiße Alternativen zum Damengambit nach 1.d4 d5
und die häufigen eigenständigen Familien gegen Caro-Kann, Slawisch und den Drachen.
Es ist keine globale Rangliste aller ECO-Stellungen: Eine solche Liste würde
Elternstellungen und beliebig viele Zugumstellungen derselben Eröffnung nebeneinander zählen.
Die Kandidaten sind deshalb explizit in `tools/kurs-linien.mjs` festgelegt.
Noch kleinere Antworten innerhalb eines Kurses werden später als Abweichungen in KE.4 behandelt.
Das gilt insbesondere für Caro-Kann-Abtausch und den Slawisch-Abtausch;
ihre niedrigere absolute Reichweite macht sie nicht unwichtig innerhalb ihres jeweiligen Systems.

| Kandidat | Kernfolge (SAN) | Besuche | Anteil | Auswahl |
| --- | --- | ---: | ---: | --- |
| Läuferspiel | e4 e5 Bc4 | 61.347 | 3,732 % | ja |
| Philidor-Verteidigung | e4 e5 Nf3 d6 | 53.581 | 3,259 % | ja |
| Schottische Partie | e4 e5 Nf3 Nc6 d4 | 46.465 | 2,826 % | ja |
| Indische Aufbauten gegen London | d4 Nf6 | 45.443 | 2,764 % | ja |
| Spanische Partie | e4 e5 Nf3 Nc6 Bb5 | 40.772 | 2,480 % | ja |
| Damenbauernspiel mit …e6 | d4 e6 | 37.532 | 2,283 % | ja |
| Wiener Partie | e4 e5 Nc3 | 36.222 | 2,203 % | ja |
| Mittelgambit | e4 e5 d4 | 34.842 | 2,119 % | ja |
| Englund-Gambit | d4 e5 | 33.016 | 2,008 % | ja |
| Russische Verteidigung | e4 e5 Nf3 Nf6 | 31.250 | 1,901 % | ja |
| Caro-Kann mit 2.Sf3 | e4 c6 Nf3 | 28.257 | 1,719 % | ja |
| Königsgambit | e4 e5 f4 | 23.413 | 1,424 % | ja |
| Vierspringerspiel | e4 e5 Nf3 Nc6 Nc3 Nf6 | 22.803 | 1,387 % | ja |
| Damenbauernspiel mit Sc3 | d4 d5 Nc3 | 20.306 | 1,235 % | ja |
| Caro-Kann: Vorstoßvariante | e4 c6 d4 d5 e5 | 17.929 | 1,091 % | ja |
| Moderne Verteidigung gegen London | d4 g6 | 15.902 | 0,967 % | spätere Abweichung / Reserve |
| Damenbauernspiel mit …c6 | d4 c6 | 15.145 | 0,921 % | spätere Abweichung / Reserve |
| Altindischer Aufbau gegen London | d4 d6 | 12.948 | 0,788 % | spätere Abweichung / Reserve |
| Benoni-Verteidigung | d4 c5 | 10.446 | 0,635 % | spätere Abweichung / Reserve |
| Geschlossener Sizilianer | e4 c5 Nc3 | 8.968 | 0,545 % | spätere Abweichung / Reserve |
| Caro-Kann: Abtauschvariante | e4 c6 d4 d5 exd5 | 7.865 | 0,478 % | spätere Abweichung / Reserve |
| Blackmar-Diemer-Gambit | d4 d5 e4 | 7.764 | 0,472 % | spätere Abweichung / Reserve |
| Caro-Kann mit 3.Sc3 | e4 c6 d4 d5 Nc3 | 6.915 | 0,421 % | spätere Abweichung / Reserve |
| Holländische Verteidigung | d4 f5 | 6.183 | 0,376 % | spätere Abweichung / Reserve |
| Alapin-Variante | e4 c5 c3 | 6.103 | 0,371 % | spätere Abweichung / Reserve |
| Colle-System | d4 d5 Nf3 Nf6 e3 | 5.281 | 0,321 % | spätere Abweichung / Reserve |
| Rossolimo-Variante | e4 c5 Nf3 Nc6 Bb5 | 3.656 | 0,222 % | spätere Abweichung / Reserve |
| Caro-Kann: Zweispringerangriff | e4 c6 Nc3 d5 Nf3 | 2.733 | 0,166 % | spätere Abweichung / Reserve |
| Morra-Gambit | e4 c5 d4 cxd4 c3 | 2.168 | 0,132 % | spätere Abweichung / Reserve |
| Slawisch: Abtauschvariante | d4 d5 c4 c6 cxd5 | 1.448 | 0,088 % | spätere Abweichung / Reserve |
| Caro-Kann: Fantasy-Variante | e4 c6 d4 d5 f3 | 890 | 0,054 % | spätere Abweichung / Reserve |
| Grand-Prix-Angriff | e4 c5 Nc3 Nc6 f4 | 564 | 0,034 % | spätere Abweichung / Reserve |

## Reproduzieren

`node tools/kurs-linien.mjs` erzeugt Plan und diese Tabelle ohne Netz und ohne Engine.
`node tools/kurs-linien.mjs --check` prüft beide Dateien ohne Schreibzugriff.
`node --test tests/kurs-plan-e.test.mjs` prüft Legalität, Herkunft der Häufigkeiten,
ECO, Rangfolge und die vollständige Reproduzierbarkeit.
## London-Pilot KE.2

Nur das Zuggerüst des Piloten liegt vor. KE.2 bleibt für die übrigen 19 Kurse offen.
KE.3 und KE.4 sind noch offen; keine Stellung trägt bereits eine Engine-Abnahme.
Abrufdatum: 2026-12-29. Zwischenstände und rohe Antworten liegen nur unter `/tmp/ke-*`.
Sechs lesende Explorer-Abfragen, nacheinander mit mindestens einer Sekunde Abstand;
keine Anmeldung, kein Schlüssel, kein 429. Die erste orientierende Aufbauabfrage wird
nicht als Buchvergleich verwendet; danach zwei gezielte Stellungsabfragen und drei PGN.
Der Generator benötigt kein Netz; die ausgewerteten Tatsachen sind im Skript festgehalten.

Die genaue Buchstellung nach 8…Ld6 enthält im Explorer sieben Partien:
0 Weißsiege, 4 Remis, 3 Schwarzsiege. Deshalb wird der frühere gemeinsame Aufbau verglichen.
Die Stellung nach 6…Lf5 enthält 137 Weißsiege, 175 Remis und 94 Schwarzsiege.
Das sind Meisterdaten zur Kandidatensuche, keine Häufigkeiten für 1200–1499.
URLs, Antwort-Hashes, Ergebniszahlen und Kennungen der angezeigten Top-Partien stehen im JSON.
Die drei Kandidaten sind eine gezielte Auswahl aus diesen Top-Partien, keine Vollsuche.

| Kennung / PGN | Weiß – Schwarz | Turnier, Ort, Datum | Halbzüge | Vergleich / Wahl |
| --- | --- | --- | ---: | --- |
| [yh8eWsbQ](https://explorer.lichess.ovh/masters/pgn/yh8eWsbQ) | Ding Liren – Nepomniachtchi, I. | WCh 2023, Astana KAZ, 2023.04.16 | 87 | Gewählt: gemeinsame Buchstellung bis 7…e6 per Zugumstellung; 8.Lb5 statt 8.Lg3. Vollständiger Weißsieg über 44 Züge mit Se5, Turmschwenk über a3 und Königsangriff. |
| [Z3VMQkkX](https://explorer.lichess.ovh/masters/pgn/Z3VMQkkX) | Kramnik, V. – Sjugirov, S. | Qatar Masters Open 2015, Doha QAT, 2015.12.28 | 111 | Reserve: gleiche Buchstellung bis 7…e6 per Zugumstellung, dann 8.Db3 statt 8.Lg3. Weiß gewinnt erst im 56. Zug; lange Rochade und Endspiel weichen vom gewählten Angriffsaufbau ab. |
| [ZMuBkS0f](https://explorer.lichess.ovh/masters/pgn/ZMuBkS0f) | Erigaisi, Arjun – Le, Quang Liem | 56th Biel GM Rapid 2023, Biel SUI, 2023.07.16 | 75 | Reserve: erste zwölf Halbzüge exakt wie london-h, dann 7.Lb5 statt 7.c3. Weiß gewinnt im 38. Zug; frühes c4 und Damentausch verlassen den c3-Aufbau früher. |

Gewählt: `yh8eWsbQ`. Die Originalzugfolge bleibt erhalten, auch ihre Zugumstellung:
Ding spielt 2.Sf3 und 3.Lf4; die Buchlinie spielt 2.Lf4 und 4.Sf3.
Nach vier vollen Zügen und erneut bis 7…e6 sind die Stellungen identisch.
8.Lb5 weicht von 8.Lg3 im Buch ab; ab hier wird kein Buchanschluss behauptet.
Alle 87 Halbzüge stammen aus derselben belegten Meisterpartie und tragen `M`.
`B` wird nicht zusätzlich behauptet; der Buchvergleich steht separat je Kandidat.
Je Halbzug stehen SAN (in `z`), FEN, EPD, Halbzugnummer und Quellenkennung im Plan.
Der Start ist gesondert erfasst, damit KE.3 auch den ersten Zug bewerten kann.
Die Folge geht bis 44.Df7 und Ergebnis 1–0, kein Matt auf dem Brett.
Das Ergebnis belegt den Partiegewinn, keine erzwungene Gewinnführung jedes einzelnen Zugs.

`hauptfilm.stand = meisterfolge-ungeprueft`: noch keine Werte, Zeichen oder Lehrtexte.
KE.3 kann alle 88 Stellungen einschließlich Start aus `hauptfilm` übernehmen.
`node tools/kurs-linien.mjs [--check]` erzeugt beziehungsweise prüft auch den Piloten offline.
`node --test tests/kurs-plan-e*.mjs` prüft Kandidaten, Zugumstellungen und Herkunft.
