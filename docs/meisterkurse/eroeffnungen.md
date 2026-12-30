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
Die London-Rechnung KE.3, Fallen und Muster KE.5 sowie Abweichungen und Fragen KE.4 liegen separat vor (siehe unten).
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

Gewählt: `yh8eWsbQ`. Die Originalzugfolge bleibt beim Kandidaten erhalten:
Ding spielt 2.Sf3 und 3.Lf4; die Buchlinie spielt 2.Lf4 und 4.Sf3.
Im Hauptfilm stammen die ersten 14 Halbzüge aus london-h (B); danach folgt die Partie (M).
Die gemeinsame Stellung nach 7…e6 ist legal geprüft; zugumstellung nennt die originale Reihenfolge.
8.Lb5 weicht von 8.Lg3 im Buch ab; ab hier wird kein Buchanschluss behauptet.
Die restlichen 73 Halbzüge stammen aus derselben belegten Meisterpartie.
Der Buchvergleich der unveränderten Kandidaten bleibt separat erhalten.
Je Halbzug stehen SAN (in `z`), FEN, EPD, Halbzugnummer und Quellenkennung im Plan.
Der Start ist gesondert erfasst, damit KE.3 auch den ersten Zug bewerten kann.
Die Folge geht bis 44.Df7 und Ergebnis 1–0, kein Matt auf dem Brett.
Das Ergebnis belegt den Partiegewinn, keine erzwungene Gewinnführung jedes einzelnen Zugs.

`hauptfilm.stand = meisterfolge-ungeprueft`: im Meistergerüst keine Werte, Zeichen oder Lehrtexte.
Die separate Rechnung übernimmt alle 88 Stellungen einschließlich Start.
`node tools/kurs-linien.mjs [--check]` erzeugt beziehungsweise prüft auch den Piloten offline.
`node --test tests/kurs-plan-e*.mjs` prüft Kandidaten, Zugumstellungen und Herkunft.

## London-Pilot KE.3 – Rechnung

Start und alle 87 Folgestellungen: Tiefe 22; 40 Schlüsselstellungen: Tiefe 26, MultiPV 3.
Engine: Stockfish dev-20261224-eddeb1ef by the Stockfish developers (see AUTHORS file); SHA-256: `73f21ad5e516e9573aaa1700235ef59964dedaac704b6aa5253032e106fe048a`. Acht Fäden, Hash 512 MiB, nice 15.
Alle Werte sind Centipawns aus Weißsicht; Matt = ±(10000 − 10 × Mattdistanz), wie tools/engine.mjs.
Gewinnaussicht = 100 / (1 + exp(−0,00368208 × cp)); Verlust in Prozentpunkten aus Sicht des Ziehenden, unten bei null begrenzt.
Zeichen ab 5 / 10 / 15 Punkten: ?! / ? / ??. Kein positives Zeichen allein aus einer Engine-Bewertung.
Schlüssel: vor/nach der Buchabweichung, Verlust ab fünf Punkten, Opferkandidaten, Materialübergang und Mattabschluss.
Opferkandidat heißt: angebotene Figur kann legal genommen werden oder der folgende Gegenzug nimmt mehr Material als der Zug gewinnt.
Materialübergang: Figurenwert ohne Bauern und Könige sinkt erstmals von über 26 auf höchstens 26 (S/L=3, T=5, D=9).
Das ist ein konservativer Rechenfilter, keine Lehrbehauptung über ein Opfer oder ein Endspiel. In dieser Partie bleiben die Damen auf dem Brett.
Nach Vertiefung werden neu sichtbare Fehler bis zum Fixpunkt ebenfalls vertieft; frühere Schlüssel bleiben erhalten.
Je Stellung: FEN, Wert, Tiefe, bester Zug und vollständige SAN-PV; je gespieltem Zug: Seite, Wert davor (cp) und danach (nach), Verlust und Zeichen.
Bei Fehlern: besteVerteidigung ist die stärkste Alternative vor dem Fehler; widerlegung ist die beste Antwortfolge nach dem Fehler.
Die Varianten sind Engine-Hauptvarianten, keine Behauptung, dass jede Antwort erzwungen ist.
Buchvergleich: alle erreichten Buchstellungen mit vom Engine-Zug abweichendem Buchzug, Folgestellung separat in derselben Tiefe gerechnet.
Rechnungen liegen separat in kurse[0].rechnung; hauptfilm selbst trägt keine Werte und bleibt unverändert.
Nach der Aufgabe bei 44.Df7 folgt ausschließlich Engine-Material (E), keine Fortsetzung der Meisterpartie.
Drohung zuerst: Qxg8+ Kxg8 Ra8+ Kf7 Rf8#. Nur zur Darstellung ist Weiß am Zug, Schwarz hat keinen Verteidigungszug ausgeführt.
Nach Ra8+ ist auch Kh7 legal; darauf folgt Rh8 matt. Beide Königszüge sind erfasst.
Beste Verteidigung ab der echten Schlussstellung: Qf4+ Nxf4 a1=Q Rxa1 Bf5 Ng6 Rd8 Ra7 Bd7 Rxd7 Rxd7 Qxd7 f5 Qc8 f4 Qh8#. Matt in 8 bei bester Gegenwehr, geprüft bis zum Brettmatt.
Gleichwertige Anfänge der drei Engine-Varianten: a1=Q, a1=R, Qf4+; gezeigt wird Rang 3 bei identischem Mattwert.
Diese Aussage gilt erst nach 44.Df7, nicht für einen früheren Partiestand.

| Halbzug ab Start | Gespielt | Verlust (Prozentpunkte) | Zeichen | Beste Alternative |
| ---: | --- | ---: | --- | --- |
| 42 | Re8 | 5.771 | ?! | Bf5 |
| 44 | e5 | 6.607 | ?! | Rac8 |
| 45 | Rb3 | 7.586 | ?! | b4 |
| 54 | Bc2 | 7.974 | ?! | Rxe5 |
| 63 | Rc5 | 11.424 | ? | Qe1 |
| 64 | Qc1+ | 21.546 | ?? | Qxc3 |
| 82 | a2 | 8.406 | ?! | Qb2 |

Fortsetzen: STOCKFISH=/home/benjamin_graf/.local/bin/stockfish nice -n 15 node tools/kurs-linien.mjs --rechnen /tmp/schachcoach-kurse/ke-london.json
Der Generator übernimmt nur zur Partie und zum Buch passende, vollständig geprüfte Rechnungen. Kein Netz, keine GPU.


## London-Pilot KE.5 – Fallen und Musterstellen

Zwei Fallen aus lessons/london.js: london-greek (Weiß stellt), london-queen-trap (Weiß meidet).
Alle acht Ausgangs- und Folgestellungen: Tiefe 26, drei Varianten an den Vergleichsstellen.
Gesund-Schwelle: höchstens fünf Prozentpunkte Verlust gegen den besten anderen Zug,
bei bester gegnerischer Antwort; Werte aus Weißsicht. Beide Fallen sind gesund: london-greek=true, london-queen-trap=true.
Strafe und beste Verteidigung sind getrennte Engine-PV, keine erzwungene Zugfolge.
Die beiden Fallenstellungen fehlen in human.json. n=0 bedeutet nicht erfasst, niemals null Prozent.
Unter n=100 oder ohne erfassten Fehlzug wird kein Anteil ausgegeben. n zählt Stellungsbesuche.
Mustervergleich Lxh7+: vor h4 (-453 cp) geht es nicht, nach h4 Bb7 (401 cp) geht es.
Die beste Verteidigung nach dem Opfer ist jeweils gerechnet; keine schwächere Lehrbuchantwort wird als beste ausgegeben.
Alle Musterstellen tragen die mu-Kennung m-griechisches-geschenk. muStelle markiert die mit mu
byte-identische FEN: eigene=geht nicht, geht=geht, gehtNicht=geht nicht.
Dritte Stelle ist das mu-Gegenstück (h3 statt h4, sonst wie die Stelle, an der es geht): Lxh7+ -511 cp.
Die mu-FEN stehen fest im Generator; kurse/plan/muster.json wird nur im Test gegengeprüft.
partie enthält die belegte Originalpartie, unabhängig vom Buchintro des Hauptfilms.
stat nennt Kern, erste Weggabelung nach 2.Lf4 und beide Fallenstellungen (EPD, ohne erfundene Häufigkeit).
abschnitte deckt Halbzüge 0 bis 87 lückenlos ab; 1800/2200 sind redaktionelle Vertiefungsstufen.
Fortsetzen: STOCKFISH=/home/benjamin_graf/.local/bin/stockfish nice -n 15 node tools/kurs-linien.mjs --zusatz /tmp/ke-london-zusatz-cache.json
Keine historische Zuschreibung ohne eigenen Beleg. Die weiteren 19 Eröffnungen bleiben offen.

## London-Pilot KE.4 – Abweichungen und Fragen

Regel: Knoten sind die Stellungen mit Schwarz am Zug ab 2.Lf4, auf der Hauptfolge und auf der Kernfolge 1.d4 d5 2.Lf4.
Gezählt wird human.json: Stellungsbesuche des Knotens × Zuganteil (Knoten mit n unter 100 entfallen).
Was per EPD in die Hauptfolge zurückführt (etwa 1…d5 2.Lf4 Sf6), ist Zugumstellung, keine Abweichung.
Die drei größten Zahlen werden genommen; Knoten: kern, kern, kern.
Antwort aus linien.json (B), Stellung per EPD gesucht; bei mehreren Linien die mit dem häufigeren nächsten schwarzen Zug.
Je Abweichung 14 Buchhalbzüge, jede Stellung Tiefe 22, Knoten, Abweichung und Antwort Tiefe 26 (drei Varianten).
Ab fünf Prozentpunkten Verlust für Schwarz steht eine Strafe als Engine-PV, sonst nur die Antwort des Repertoires (hier: antwort, antwort, antwort). Werte aus Weißsicht.

| Rang | Zug | Besuche | Anteil | Verlust Schwarz | Antwort (Linie) | Engine | Abstand | Wert nach Folge |
| ---: | --- | ---: | ---: | ---: | --- | --- | ---: | ---: |
| 1 | 2…Nc6 | 15.903 | 30,750 % | 2.12 | e3 (london-v7) | e3 | 0.46 | +9 cp |
| 2 | 2…e6 | 8.642 | 16,710 % | 0.83 | e3 (london-v5) | e3 | 0.46 | 0 cp |
| 3 | 2…Bf5 | 8.306 | 16,060 % | 0.28 | e3 (london-v6) | c4 | 0.00 | -4 cp |

Anteil ist der bedingte Zuganteil an der Kernstellung, nicht der Anteil aller Partien.
stat erhält dazu die Kernstellung 1.d4 d5 2.Lf4 (art abweichung), an der alle drei abzweigen.
Weicht der Buchzug vom Engine-Zug ab, stehen beide mit Abstand in Prozentpunkten (PLAN.md, Abschnitt 23).

Fragen (Weiß am Zug, schon mit drei Varianten Tiefe 26 gerechnet): bester Zug gegen einen verlockenden falschen,
Widerlegung als Engine-PV (E). Der verlockende Zug verliert mindestens fünf Prozentpunkte.

| Nr. | Ort | Bester | Wert | Verlockend | Wert | Verlust | Grund |
| ---: | --- | --- | ---: | --- | ---: | ---: | --- |
| 1 | hauptfilm  62 | Qe1 | +177 | Rc5 | +41 | 12.0 | partiezug |
| 2 | hauptfilm  56 | Nd6 | +171 | Rxe8+ | +39 | 11.7 | schlagen-mit-schach |
| 3 | falle london-greek 20 | h4 | +70 | Bxh7+ | -453 | 40.5 | opfer-zu-frueh |
| 4 | falle london-queen-trap 14 | Qc1 | -29 | Qxf5 | -480 | 32.7 | figur-schlagen |

Frage 1 ist ein Partiezug von Weiß (Halbzug 63): gespielt Rc5 (?), stärker Qe1.
Fortsetzen: STOCKFISH=/home/benjamin_graf/.local/bin/stockfish nice -n 15 node tools/kurs-linien.mjs --abweichungen ~/.local/share/schachcoach/kurse/ke-london-abw.json


## Serie: die übrigen Eröffnungen (KE.2–KE.5)

`STOCKFISH=… nice -n 15 node tools/kurs-linien.mjs --serie <externer Ordner>` rechnet alle Kurse nacheinander
(fortsetzbar, je Kurs `<id>.json` und `<id>.cache.json` außerhalb des Repos, höchstens 8 Fäden).
`node tools/kurs-linien.mjs --einsammeln <externer Ordner>` übernimmt fertige Ergebnisse einmalig in den Plan,
ohne Engine. Danach liest `erstelle()` diese Felder nur noch aus der Datei; `--check` leitet sie nie neu ab.
Beim Einsammeln wird jedes Ergebnis gegen `SERIE`, Kern, Seite und die SHA-256 von `human.json` und `linien.json` geprüft.

- Hauptfolge: Kern, dann Buchzüge (`linien.json`, B), sonst der häufigste Zug ab n ≥ 100, wenn er weniger als
  5 Punkte verliert (S), sonst Stockfish (E); bis Halbzug 60, bei Mattwert weiter bis Matt (höchstens 120). Herkunft je Halbzug.
- Rechnung: jede Stellung Tiefe 22, Schlüsselstellungen Tiefe 26 mit 3 Varianten.
- Abweichungen: höchstens 3 belegte Gegnerzüge (n ≥ 100, Anteil ≥ 5 %) mit Antwort oder Strafe.
- Fallen: je Seite der häufigste Zug ab dem Kern auf Hauptfolge und Abweichungen mit Verlust ab 10 Punkten;
  fehlt er, der human.json-Teilbaum ab dem Kern (Knoten n ≥ 100, Züge ≥ 5 %) nach Besuchen,
  gedeckelt bei 400 Paaren je Seite. `gesund`: Abstand zum besten anderen Zug höchstens 5 Punkte.
- `muster`: nur SAN-Treffer der Regeln aus `kurse/plan/muster.json` (`zaehlung` mit `san`), mit Halbzug; kein Urteil, ob das Motiv trägt.
- `abschnitte`: Vorschlag – Kern und Buch 1400, bis Halbzug 30 1400, 30–60 1800, danach 2200.
- `stat`: Status gegen `kurse/stufen.json` (gezaehlt, erfasst-ohne-besuche, stellung-nicht-erfasst, jenseits-ply); keine Zahl geschätzt.
- `partie`: Meisterpartie als Bezug (ke-q1, Tabelle unten); die Hauptfolge bleibt B/S/E.

| Kurs | Halbzüge (Ende) | Herkunft | Abw. | Fallen | Fragen | stat gezählt | Muster |
| --- | --- | --- | ---: | --- | ---: | ---: | --- |
| e-italienisch | 60 (laenge) | B 40, S 0, E 20 | 3 | stellen ja, meiden ja | 2 | 2/4 | m-f7-f2, m-opfer-e6-f7 |
| e-caro-kann | 60 (laenge) | B 40, S 0, E 20 | 3 | stellen ja, meiden ja | 2 | 2/4 | m-f7-f2, m-opfer-e6-f7 |
| e-beschleunigter-drache | 60 (laenge) | B 40, S 0, E 20 | 3 | stellen ja, meiden ja | 1 | 2/4 | – |
| e-slawisch | 60 (laenge) | B 40, S 0, E 20 | 3 | stellen ja, meiden ja | 4 | 3/4 | – |
| e-laeuferspiel | 60 (laenge) | B 1, S 14, E 45 | 3 | stellen ja, meiden ja | 4 | 3/4 | m-f7-f2, m-opfer-e6-f7 |
| e-philidor | 60 (laenge) | B 3, S 6, E 51 | 3 | stellen ja, meiden ja | 4 | 2/4 | m-opfer-e6-f7, m-f7-f2 |
| e-schottisch | 60 (laenge) | B 1, S 11, E 48 | 3 | stellen ja, meiden ja | 4 | 3/4 | m-opfer-e6-f7 |
| e-indisch-gegen-london | 60 (laenge) | B 40, S 0, E 20 | 3 | stellen ja, meiden ja | 1 | 2/4 | – |
| e-spanisch | 60 (laenge) | B 1, S 11, E 48 | 3 | stellen ja, meiden ja | 3 | 2/4 | – |
| e-damenbauer-e6 | 60 (laenge) | B 1, S 11, E 48 | 3 | stellen ja, meiden ja | 4 | 2/4 | – |
| e-wien | 60 (laenge) | B 1, S 15, E 44 | 3 | stellen ja, meiden ja | 4 | 2/4 | m-f7-f2, m-opfer-e6-f7 |
| e-mittelgambit | 60 (laenge) | B 1, S 9, E 50 | 3 | stellen ja, meiden ja | 4 | 3/4 | m-opfer-e6-f7 |
| e-englund | 60 (laenge) | B 1, S 8, E 51 | 3 | stellen ja, meiden ja | 4 | 3/4 | m-f7-f2, m-opfer-e6-f7 |
| e-russisch | 60 (laenge) | B 3, S 13, E 44 | 3 | stellen ja, meiden ja | 4 | 3/4 | m-f7-f2, m-opfer-e6-f7 |
| e-caro-sf3 | 60 (laenge) | B 35, S 5, E 20 | 3 | stellen ja, meiden ja | 2 | 2/4 | m-f7-f2, m-opfer-e6-f7 |
| e-koenigsgambit | 60 (laenge) | B 1, S 5, E 54 | 3 | stellen ja, meiden ja | 4 | 2/4 | – |

London: 2 häufigkeitsbelegte Fallen ergänzt (`fallenSerie`, `fallenSuche`, `statSerie`); Hauptfilm unverändert.

Für sf noch nicht gezählt: e-italienisch falle (Halbzug 9); e-italienisch falle (Halbzug 10); e-caro-kann falle (Halbzug 10); e-caro-kann falle (Halbzug 13); e-beschleunigter-drache falle (Halbzug 12); e-beschleunigter-drache falle (Halbzug 11); e-slawisch falle (Halbzug 6); e-laeuferspiel falle (Halbzug 14); e-philidor falle (Halbzug 9); e-philidor falle (Halbzug 10); e-schottisch falle (Halbzug 9); e-indisch-gegen-london falle (Halbzug 5); e-indisch-gegen-london falle (Halbzug 8); e-spanisch falle (Halbzug 12); e-spanisch falle (Halbzug 7); e-damenbauer-e6 falle (Halbzug 9); e-damenbauer-e6 falle (Halbzug 8); e-wien falle (Halbzug 10); e-wien falle (Halbzug 9); e-mittelgambit falle (Halbzug 9); e-englund falle (Halbzug 5); e-russisch falle (Halbzug 10); e-caro-sf3 falle (Halbzug 10); e-caro-sf3 falle (Halbzug 11); e-koenigsgambit falle (Halbzug 8); e-koenigsgambit falle (Halbzug 5).

### Meisterpartien je Eröffnung (ke-q1)

Quelle: Masters-Explorer, Abfrage der Kernstellung mit `since=2023&topGames=15`, nur Siege der Lernseite; Abruf 2026-12-30,
19 Stellungs- und 53 PGN-Abfragen (eine je Sekunde, ohne Anmeldung), keine Wikipedia-Abfrage nötig.
Zweite Quelle: lokaler Broadcast-Auszug (~/.local/share/schachcoach/roh/elite/lichess_db_broadcast_*.pgn.zst (36 Monatsdateien gelesen)); eine Partie gilt nur als belegt, wenn ihre vollständige Zugfolge dort
mit denselben Spielern exakt gleich steht. Wahl unter den belegten: am Brett vor online und Armageddon, dann klassisch vor schnell
(Tempo aus der ersten Uhrzeit im Auszug: ab 60 min klassisch, ab 10 min schnell), dann Explorer-Rang. Kommentare des Auszugs werden nicht übernommen.
Die Partie ist der Bezug zur Eröffnung, nicht die Hauptfolge; `hauptfolgeGemeinsamBis` nennt, wie lange beide gleich laufen.

| Kurs | Partie | Turnier, Ort, Datum | Erg. | Tempo | Halbzüge | Kern bei | gleich mit Hauptfolge |
| --- | --- | --- | --- | --- | ---: | ---: | ---: |
| e-italienisch | [Caruana, F. – Carlsen, M.](https://explorer.lichess.ovh/masters/pgn/O9l9DaGM) | CCT Final KO 2023, Toronto CAN, 2023.12.14 | 1-0 | schnell | 71 | 5 | 8 |
| e-caro-kann | [Carlsen, M. – Rapport, R.](https://explorer.lichess.ovh/masters/pgn/xaWW1Qbq) | FIDE World Rapid Team, Almaty KAZ, 2024.08.02 | 0-1 | schnell | 45 | 2 | 4 |
| e-beschleunigter-drache | [Firouzja, Alireza – Abdusattorov, Nodirbek](https://explorer.lichess.ovh/masters/pgn/99jlOhc5) | FIDE World Rapid Team, London ENG, 2025.06.13 | 0-1 | schnell | 168 | 8 | 3 |
| e-slawisch | [Carlsen, M. – Firouzja, Alireza](https://explorer.lichess.ovh/masters/pgn/760Lo8sq) | CCT Final Playoff 2023, Toronto CAN, 2023.12.12 | 0-1 | schnell | 72 | 4 | 4 |
| e-laeuferspiel | [Aravindh, Chithambaram VR. – Artemiev, V.](https://explorer.lichess.ovh/masters/pgn/dK25MFyF) | 10th Gashimov Mem Rapid, Shusha AZE, 2024.09.27 | 0-1 | schnell | 154 | 3 | 3 |
| e-philidor | [Karthikeyan, M2. – Panchanathan, M.](https://explorer.lichess.ovh/masters/pgn/jkjtZQxS) | 58th Biel Master Open, Biel SUI, 2025.07.18 | 1-0 | klassisch | 91 | 4 | 4 |
| e-schottisch | [Christiansen, Johan-Sebastian – Tabatabaei, M.](https://explorer.lichess.ovh/masters/pgn/o2Y0j68p) | Bundesliga 2024-25, Deggendorf GER, 2025.04.26 | 0-1 | klassisch | 174 | 5 | 7 |
| e-indisch-gegen-london | [Nakamura, Hi – Caruana, F.](https://explorer.lichess.ovh/masters/pgn/RX7gmxPB) | Clutch Chess: Champions, Saint Louis USA, 2025.10.27 | 1-0 | schnell | 97 | 2 | 2 |
| e-spanisch | [Caruana, F. – Carlsen, M.](https://explorer.lichess.ovh/masters/pgn/Xt4rw0tc) | 85th Tata Steel Masters, Wijk aan Zee NED, 2023.01.22 | 0-1 | klassisch | 66 | 5 | 5 |
| e-damenbauer-e6 | [Wojtaszek, R. – Fedoseev, Vl3](https://explorer.lichess.ovh/masters/pgn/CLt0AoUA) | FIDE World Cup 2025, Goa IND, 2025.11.08 | 1-0 | klassisch | 39 | 2 | 3 |
| e-wien | [Dubov, Daniil – Keymer, Vincent](https://explorer.lichess.ovh/masters/pgn/Ng8yM8in) | Tata Steel India Rapid, Kolkata IND, 2024.11.15 | 0-1 | schnell | 150 | 3 | 3 |
| e-mittelgambit | [Pechac, Jergus – Fedoseev, Vl3](https://explorer.lichess.ovh/masters/pgn/CyREtBm4) | FIDE World Cup 2023, Baku AZE, 2023.08.04 | 0-1 | schnell | 102 | 3 | 4 |
| e-englund | [Grinev, V. – Vinogradnik, V.](https://explorer.lichess.ovh/masters/pgn/0ve7NWm3) | Ukrainian Chess Warriors, Lviv UKR, 2024.03.15 | 1-0 | unbekannt | 51 | 2 | 3 |
| e-russisch | [Carlsen, M. – Rapport, R.](https://explorer.lichess.ovh/masters/pgn/FSzHFHOH) | 85th Tata Steel Masters, Wijk aan Zee NED, 2023.01.21 | 1-0 | klassisch | 71 | 4 | 4 |
| e-caro-sf3 | [Piorun, K. – Donchenko, Alexa](https://explorer.lichess.ovh/masters/pgn/LgpE3FNm) | 25th Sants Open 2024, Barcelona ESP, 2024.08.28 | 0-1 | klassisch | 80 | 3 | 4 |
| e-koenigsgambit | [Pechac, Jergus – Tabatabaei, M.](https://explorer.lichess.ovh/masters/pgn/UyvfCll9) | Tata Steel Challengers, Wijk aan Zee NED, 2023.01.15 | 0-1 | klassisch | 90 | 3 | 5 |
| e-vierspringer | [Caruana, F. – Firouzja, Alireza](https://explorer.lichess.ovh/masters/pgn/3FpbQwaw) | Chessable Masters Winners, chess.com INT, 2025.02.18 | 0-1 | schnell, online | 152 | 6 | – |
| e-veresov | [Bortnyk, Olexandr – Hovhannisyan, R.](https://explorer.lichess.ovh/masters/pgn/ZBsBFTwy) | World Rapid 2025, Doha QAT, 2025.12.26 | 0-1 | schnell | 97 | 3 | – |
| e-caro-vorstoss | [Caruana, F. – Carlsen, M.](https://explorer.lichess.ovh/masters/pgn/sm9dMfv9) | SuperUnited CRO Rapid 2025, Zagreb CRO, 2025.07.04 | 0-1 | schnell | 114 | 5 | – |
