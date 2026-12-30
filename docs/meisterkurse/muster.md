# Musterkatalog – MU.1 und Pilot MU.2

34 Muster; Stichpunkte, Bedingungen und Schätzrechnung. Keine Lehrtexte oder Merksprüche.
Stand: Auswahl mit geprüftem Pilot m-griechisches-geschenk; Stellungsurteile außerdem für m-gabel, m-grundreihe, m-ueberlastung, m-abzug, m-ablenkung, m-bauernhebel, m-zwischenzug, m-koenig-im-zentrum, m-freibauer, m-spiess, m-f7-f2, m-hinlenkung, m-springervorposten, m-doppelschach, m-dauerschach, m-fesselung-e-linie, m-turm-siebte, m-zugzwang.

## Rechnung und Grenzen

Rang absteigend nach `haeufig × verlust × uebertragbar`, bei Gleichstand Kennung aufsteigend.
Geschätzter Partienanteil mit lehrreicher Gelegenheit, 0 bis 1; beide Farben, 1200–1800.
Geschätzte verlorene Gewinnaussicht beim Verkennen der Gelegenheit, 0 bis 1; keine Centipawns.
Geschätzter Nutzwert über Eröffnungen und Phasen, 0 bis 1; 1 = sehr breit.
Alle drei Faktoren sind fachliche Schätzungen, keine kalibrierten Wahrscheinlichkeiten.
Beispiel Gabel: 0,45 × 0,35 × 1 = 0,1575. Das Produkt ist eine Auswahlhilfe, keine Erfolgsprognose.
Die Startstufe bezeichnet den Einstieg; weder universelle Wertungsgrenze noch Obergrenze der Vertiefung.
Grundmotive beginnen bei 1400, Strukturabwägungen bei 1800; Zugzwang bei 2000 und Festung bei 2200.
Eine pauschale Einstufung auf 2500 ist für diese Grundmotive nicht begründet.

Quellen: `human.json` (1644008 Ausgangspartien) und `traps.json`;
Lichess 1200–1499, ohne Bullet. SHA-256 im JSON. Zielbereich der Schätzung: 1200–1800.
Die Rangfaktoren werden nicht aus den folgenden Zugspuren abgeleitet.

- Nur frühe Stellungen; keine Stichprobe für 1500–1800.
- Keine vollständigen Motivlabels oder Ergebnisdaten je Motiv; alle Rangfaktoren geschätzt.
- Zugspuren sind keine geprüften Motive; Zugbesuche aus gerundeten Anteilen näherungsweise.
- Stellungs- und Fallenbesuche überlappen; weder summieren noch als Partienhäufigkeit ausgeben.

## Zählbare Teilbeobachtungen

Je SAN-Regel: Anzahl passender EPDs und Summe `n × Zuganteil` aus human, zuletzt gerundet.
Bei Fallen: Treffer auf `punish`; bei Gabel exaktes vorhandenes Label `motiv=Gabel`.
Fallenbesuche = Summe `n` der Treffer, ohne Gewichtung mit der Fehlzughäufigkeit.
Ein Schlag auf f7 ist weder automatisch ein Opfer noch ein korrektes Motiv.
Die Bxh7+/Bxh2+-Spur beweist insbesondere kein griechisches Geschenk.
Ein fehlender Treffer bedeutet keine Abwesenheit des Motivs.
Legal = EPDs, in denen ein passender Zug legal ist, gespielt oder nicht; ohne Besuchssumme, weil eine Partie viele solche EPDs durchläuft.

| Kennung | Regel (SAN oder Label) | EPDs | Zugbesuche ≈ | Legal | Fallen | Fallenbesuche |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| m-f7-f2 | ^[BNRQ]xf[27][+#]?$ | 446 | 22647 | 1853 | 4 | 2765 |
| m-griechisches-geschenk | ^Bxh[27]\+$ | 0 | 0 | 10 | 0 | 0 |
| m-opfer-e6-f7 | ^[BNRQ]x(e6\|f7\|e3\|f2)[+#]?$ | 514 | 34457 | 2103 | 4 | 2765 |
| m-gabel | motiv=Gabel | – | – | – | 1 | 255 |

Griechisches Geschenk (mu-patt1): Gezählt sind auch alle Stellungen, in denen Bxh7+/Bxh2+ legal ist und das Opfer also zu prüfen wäre,
nicht nur die gespielten: legal in 10 EPDs, gespielt in 0.
`human.json` reicht nur bis in die frühe Eröffnung, in der rochierter König und Läufer auf d3 noch selten zusammentreffen; die breitere Zählung kann den Faktor daher weder stützen noch anheben.
Die geschätzte Häufigkeit 0.16 meint bereits jede Prüfgelegenheit, auch die, in denen das Opfer nicht geht; deshalb bleibt Rang 26.

## Rang und Rechnung

H = Häufigkeit; V = Verlust an Gewinnaussicht; Ü = Übertragbarkeit. Alle geschätzt.

| Rang | Kennung | Muster | Familie | Einstieg | H | V | Ü | H × V × Ü |
| ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | m-gabel | Gabel | Doppelangriff | 1400 | 0.45 | 0.35 | 1 | 0.15750 |
| 2 | m-grundreihe | Grundreihe | Mattnetz | 1400 | 0.3 | 0.45 | 0.95 | 0.12825 |
| 3 | m-ueberlastung | Überlastung | Verteidiger | 1600 | 0.32 | 0.32 | 0.95 | 0.09728 |
| 4 | m-abzug | Abzugsangriff | Doppelangriff | 1400 | 0.28 | 0.34 | 0.95 | 0.09044 |
| 5 | m-ablenkung | Ablenkung | Verteidiger | 1600 | 0.28 | 0.34 | 0.9 | 0.08568 |
| 6 | m-bauernhebel | Bauernhebel | Bauernstruktur | 1600 | 0.5 | 0.18 | 0.95 | 0.08550 |
| 7 | m-zwischenzug | Zwischenzug | Zugfolge | 1600 | 0.3 | 0.3 | 0.95 | 0.08550 |
| 8 | m-koenig-im-zentrum | König im Zentrum | Königsangriff | 1400 | 0.32 | 0.3 | 0.85 | 0.08160 |
| 9 | m-freibauer | Freibauer | Bauernstruktur | 1400 | 0.4 | 0.22 | 0.9 | 0.07920 |
| 10 | m-spiess | Spieß | Linienmotiv | 1400 | 0.25 | 0.35 | 0.9 | 0.07875 |
| 11 | m-f7-f2 | Schwäche f7/f2 | Königsangriff | 1400 | 0.35 | 0.27 | 0.8 | 0.07560 |
| 12 | m-hinlenkung | Hinlenkung | Verteidiger | 1600 | 0.23 | 0.35 | 0.85 | 0.06842 |
| 13 | m-springervorposten | Springervorposten | Figurenqualität | 1600 | 0.38 | 0.18 | 0.9 | 0.06156 |
| 14 | m-doppelschach | Doppelschach | Doppelangriff | 1600 | 0.16 | 0.45 | 0.85 | 0.06120 |
| 15 | m-dauerschach | Dauerschach als Rettung | Verteidigung | 1600 | 0.18 | 0.4 | 0.85 | 0.06120 |
| 16 | m-fesselung-e-linie | Fesselung auf der e-Linie | Linienmotiv | 1400 | 0.25 | 0.28 | 0.85 | 0.05950 |
| 17 | m-turm-siebte | Turm auf der siebten Reihe | Turmaktivität | 1600 | 0.3 | 0.22 | 0.9 | 0.05940 |
| 18 | m-ungleiche-rochaden | Königsangriff bei ungleichen Rochaden | Königsangriff | 1600 | 0.24 | 0.3 | 0.8 | 0.05760 |
| 19 | m-offene-linie | Offene Linie besetzen | Turmaktivität | 1400 | 0.44 | 0.14 | 0.9 | 0.05544 |
| 20 | m-laeuferpaar | Läuferpaar | Figurenqualität | 1600 | 0.4 | 0.15 | 0.9 | 0.05400 |
| 21 | m-schlechter-laeufer | Schlechter Läufer | Figurenqualität | 1600 | 0.36 | 0.16 | 0.9 | 0.05184 |
| 22 | m-offene-h-linie | Offene h-Linie | Königsangriff | 1600 | 0.18 | 0.32 | 0.8 | 0.04608 |
| 23 | m-isolierter-damenbauer | Isolierter Damenbauer | Bauernstruktur | 1800 | 0.28 | 0.2 | 0.8 | 0.04480 |
| 24 | m-schwache-felderfarbe | Schwache Felderfarbe | Felderschwächen | 1800 | 0.3 | 0.18 | 0.8 | 0.04320 |
| 25 | m-opfer-e6-f7 | Opfer auf e6/f7 | Königsangriff | 1800 | 0.18 | 0.3 | 0.75 | 0.04050 |
| 26 | m-griechisches-geschenk | Griechisches Geschenk | Königsangriff | 1600 | 0.16 | 0.34 | 0.7 | 0.03808 |
| 27 | m-rueckstaendiger-bauer | Rückständiger Bauer | Bauernstruktur | 1800 | 0.24 | 0.17 | 0.8 | 0.03264 |
| 28 | m-blockade | Blockade | Bauernstruktur | 1800 | 0.25 | 0.16 | 0.8 | 0.03200 |
| 29 | m-ersticktes-matt | Ersticktes Matt | Mattnetz | 1600 | 0.1 | 0.45 | 0.7 | 0.03150 |
| 30 | m-minoritaetsangriff | Minoritätsangriff | Bauernstruktur | 1800 | 0.18 | 0.2 | 0.75 | 0.02700 |
| 31 | m-zugzwang | Zugzwang | Verteidigung | 2000 | 0.12 | 0.32 | 0.7 | 0.02688 |
| 32 | m-patt | Patt als Rettung | Verteidigung | 1600 | 0.08 | 0.45 | 0.6 | 0.02160 |
| 33 | m-festung | Festung | Verteidigung | 2200 | 0.08 | 0.4 | 0.65 | 0.02080 |
| 34 | m-unterverwandlung | Unterverwandlung | Umwandlung | 1800 | 0.02 | 0.4 | 0.5 | 0.00400 |

## Erkennungszeichen, Bedingungen und Übertragung

### 1. Gabel (m-gabel)

Zeichen: Zwei Ziele im Angriff einer Figur; König oder ungedeckte Schwerfigur als Ziel.

- ziele: Mindestens zwei lohnende Ziele
- sicherheit: Gabelzug nicht mit Tempo widerlegbar

Eröffnungen: e-italienisch; e-caro-kann; e-london; Damengambit.

### 2. Grundreihe (m-grundreihe)

Zeichen: König hinter eigenen Bauern; Turm oder Dame mit Zugang zur letzten Reihe.

- luft: Kein nutzbares Fluchtfeld
- zugang: Schlagen und Dazwischenziehen widerlegen den Einbruch nicht

Eröffnungen: e-caro-kann; e-slawisch; e-spanisch; e-caro-vorstoss; e-beschleunigter-drache.

### 3. Überlastung (m-ueberlastung)

Zeichen: Ein Stein erfüllt mehrere Deckungsaufgaben; Matt- oder Materialdrohung bindet den Verteidiger.

- aufgaben: Beide Aufgaben des Verteidigers benennen
- reihenfolge: Rücknahme, Ablehnung und wirksame Zwischenzüge prüfen

Eröffnungen: e-london; e-italienisch; e-slawisch; e-caro-kann.

### 4. Abzugsangriff (m-abzug)

Zeichen: Eigene Figur vor einer Linienfigur; Ziel hinter dem abziehenden Stein.

- linie: Linie nach dem Abzug offen
- tempo: Abziehende Figur schafft eine zweite Drohung oder rettet sich

Eröffnungen: e-russisch; e-italienisch; e-caro-kann; e-caro-vorstoss; e-london.

### 5. Ablenkung (m-ablenkung)

Zeichen: Ein Verteidiger hält ein wichtiges Feld; Schlagangebot entfernt den Verteidiger.

- zwang: Nach jeder Annahme ist der geplante Folgeschritt möglich und gewinnt
- ersatz: Keine zweite Annahme erhält die ursprüngliche Deckung

Eröffnungen: e-italienisch; e-london; e-schottisch; e-caro-vorstoss.

### 6. Bauernhebel (m-bauernhebel)

Zeichen: Bauernkontakt an einer Kette; Linienöffnung durch Vorstoß oder Abtausch.

- ruecknahme: Beide Schlagrichtungen berechnet
- oeffnung: Geöffnete Linie nützt den eigenen Figuren

Eröffnungen: e-caro-vorstoss; e-slawisch; e-spanisch.

### 7. Zwischenzug (m-zwischenzug)

Zeichen: Erwartetes Zurückschlagen; Schach oder stärkere Drohung verfügbar.

- tempo: Zwischendrohung zwingender als die gegnerische
- rueckkehr: Ursprüngliches Material danach noch rückgewinnbar oder kompensiert

Eröffnungen: e-russisch; e-caro-kann; e-slawisch; e-caro-vorstoss.

### 8. König im Zentrum (m-koenig-im-zentrum)

Zeichen: Unrochierter König; Entwicklungsvorsprung und zentrale Hebel.

- linien: Zentrum vor der gegnerischen Konsolidierung zu öffnen
- opfer: Materialgabe durch konkrete Drohungen gedeckt

Eröffnungen: e-italienisch; e-schottisch; e-mittelgambit; e-caro-kann; Holländisch: Staunton-Gambit; e-spanisch.

### 9. Freibauer (m-freibauer)

Zeichen: Kein gegnerischer Bauer vor dem Bauern auf gleicher oder benachbarter Linie; Umwandlungsfeld als Ziel.

- blockade: Kein gegnerischer Bauer oder König stoppt den Vorstoß durch Schlagen
- rennen: Gegnerisches Bauernrennen nicht schneller

Eröffnungen: e-caro-kann; e-slawisch; e-spanisch.

### 10. Spieß (m-spiess)

Zeichen: Wertvolle Figur vor einem zweiten Ziel; Offene Linie oder Diagonale.

- zwang: Vorderes Ziel muss weichen
- hinten: Hinteres Ziel danach nicht ausreichend gedeckt

Eröffnungen: e-spanisch; e-caro-kann; e-slawisch; e-italienisch.

### 11. Schwäche f7/f2 (m-f7-f2)

Zeichen: Früher Druck gegen f7 beziehungsweise f2; König als einziger oder gebundener Verteidiger.

- deckung: Feld f7 beziehungsweise f2 nur vom König gedeckt
- angreifer: Ein zweiter eigener Stein stützt den Schlag

Eröffnungen: e-italienisch; e-laeuferspiel; e-russisch; e-philidor.

### 12. Hinlenkung (m-hinlenkung)

Zeichen: Zielfeld für Gabel oder Mattnetz; Schlagangebot mit Tempo.

- annahme: Königsannahme ermöglicht das geplante Doppelschach
- alternativen: Andere Annahmen und Ausweichzüge retten die Stellung nicht

Eröffnungen: e-italienisch; e-london; e-koenigsgambit; e-caro-kann; e-mittelgambit; e-russisch.

### 13. Springervorposten (m-springervorposten)

Zeichen: Bauerngedecktes Feld im gegnerischen Lager; Gegnerischer Bauer kann den Springer nicht leicht vertreiben.

- halt: Kein gegnerischer Bauer auf einer benachbarten Linie kann das Feld erreichen
- deckung: Ein eigener Bauer deckt den Springer; Rücknahmen geprüft

Eröffnungen: e-london; e-caro-kann; e-spanisch; e-slawisch.

### 14. Doppelschach (m-doppelschach)

Zeichen: Abziehende Figur gibt selbst Schach; Linienfigur gibt gleichzeitig Schach.

- doppelt: Beide Schachgebote nach dem Zug vorhanden; der angegriffene Schachgeber darf nicht geschlagen werden
- koenig: Alle legalen Königszüge geprüft; nach jedem folgt Matt

Eröffnungen: e-italienisch; e-russisch; e-koenigsgambit; e-schottisch.

### 15. Dauerschach als Rettung (m-dauerschach)

Zeichen: Offener gegnerischer König; Schachserie trotz Materialnachteil.

- zyklus: Schachserie gegen alle Königsfluchten aufrechtzuerhalten
- schutz: Kein Schachblock oder Damentausch beendet die Serie
- notlage: Ohne die Schachserie ist die eigene Stellung verloren; ein ungedeckter Stein zum Schlagen gewinnt mehr als Remis

Eröffnungen: e-koenigsgambit; e-schottisch; e-spanisch; e-wien.

### 16. Fesselung auf der e-Linie (m-fesselung-e-linie)

Zeichen: Turm oder Dame auf offener e-Linie; Figur vor König oder Dame auf der e-Linie.

- bindung: Hinter dem Springer oder Läufer steht König oder wertvollerer Stein, Wegziehen öffnet die Linie
- druck: Zusätzlicher Angriff gewinnt den Stein im Schlagabtausch

Eröffnungen: e-russisch; e-philidor; e-vierspringer.

### 17. Turm auf der siebten Reihe (m-turm-siebte)

Zeichen: Offene Einbruchslinie; Bauern auf der vorletzten Reihe oder abgeschnittener König.

- einbruch: Einbruchsfeld sicher: Kein Schlagabtausch auf dem Feld gewinnt den Turm
- aktivitaet: Ziele auf der Reihe, und der Gegner hat kein schnelleres Gegenspiel wie Schach oder Abzug

Eröffnungen: e-caro-kann; e-spanisch; e-italienisch.

### 18. Königsangriff bei ungleichen Rochaden (m-ungleiche-rochaden)

Zeichen: Könige auf verschiedenen Flügeln; Bauernvorstöße mit Linienöffnung.

- tempo: Eigener Angriff erreicht ein konkretes Ziel rechtzeitig
- zentrum: Gegnerische Öffnung im Zentrum geprüft

Eröffnungen: Sizilianisch: Drachenvariante; Französisch; Damengambit.

### 19. Offene Linie besetzen (m-offene-linie)

Zeichen: Linie ohne Bauern; Turmzug oder Verdopplung möglich.

- eindringen: Einbruchsfeld oder konkretes Angriffsziel
- kontrolle: Abtauschfolge auf der Linie und Gegenspiel geprüft

Eröffnungen: e-caro-kann; e-slawisch; e-spanisch.

### 20. Läuferpaar (m-laeuferpaar)

Zeichen: Zwei Läufer gegen Läufer und Springer oder zwei Springer; Öffnungsfähiges Zentrum.

- raum: Beide Läufer erhalten wirksame Diagonalen
- stabilitaet: Keine dauerhafte Blockade oder akute Taktik dagegen

Eröffnungen: e-spanisch; e-slawisch; Damengambit.

### 21. Schlechter Läufer (m-schlechter-laeufer)

Zeichen: Eigene festgelegte Bauern auf Läuferfarbe; Wenige aktive Diagonalen.

- festgelegt: Bauernkette nicht kurzfristig mit günstigem Hebel zu lösen
- aufgabe: Defensive Rolle des Läufers vor Abtausch berücksichtigen

Eröffnungen: e-caro-vorstoss; Französisch; e-slawisch.

### 22. Offene h-Linie (m-offene-h-linie)

Zeichen: h-Linie offen oder durch Schlagzug zu öffnen; Gegnerischer König am Königsflügel.

- zugang: Turm oder Dame erreicht die h-Linie
- flucht: Flucht über Zentrum und Verteidiger am Einbruchsfeld geprüft

Eröffnungen: e-london; Sizilianisch: Drachenvariante; e-koenigsgambit.

### 23. Isolierter Damenbauer (m-isolierter-damenbauer)

Zeichen: d-Bauer ohne eigene Bauern auf c- und e-Linie; Aktive Figuren oder Blockadefeld vor dem Bauern.

- aktivitaet: Entwicklung und Linienaktivität kompensieren die Schwäche
- hebel: Vorstoß d4–d5 beziehungsweise d5–d4 konkret möglich oder verhindert

Eröffnungen: Damengambit: Tarrasch; Caro-Kann: Panow; Sizilianisch: Alapin.

### 24. Schwache Felderfarbe (m-schwache-felderfarbe)

Zeichen: Mehrere ungedeckte Felder gleicher Farbe; Passender Läufer fehlt oder ist abgetauscht.

- zugang: Eigene Figuren erreichen die schwachen Felder
- dauer: Bauern können die Felder nicht günstig zurückkontrollieren

Eröffnungen: e-beschleunigter-drache; e-caro-kann; Französisch.

### 25. Opfer auf e6/f7 (m-opfer-e6-f7)

Zeichen: Kontakt gegen e6 oder f7; Läufer, Springer oder Turm mit Zugang.

- kompensation: Konkreter Angriff oder Materialrückgewinn gegen beste Annahme
- ablehnung: Beste Ablehnung ebenfalls berechnet

Eröffnungen: e-italienisch; Französisch; Sizilianisch: Scheveningen.

### 26. Griechisches Geschenk (m-griechisches-geschenk)

Zeichen: Läuferdiagonale b1–h7 beziehungsweise b8–h2; Rochierter König mit Bauer auf h7 beziehungsweise h2.

- diagonale: Läufer erreicht h7/h2 mit Schach
- springer: Nach Annahme ist Sg5+/Sg4+ legal
- dame: Nach Springerabzug ist Dh5/Dh4 legal; Verteidigung vorher berechnen
- f6: Kein wirksamer Springer-Verteidiger auf f6/f3
- g5: Falls Lxg5/Lxg4 legal: Rücknahme und Fortsetzung müssen den Angriff erhalten
- flucht: Königswege über g6/h6/f5 beziehungsweise g3/h3/f4 konkret geprüft
- zentrum: Bauer e5/e4 kontrolliert f6/f3; freie Diagonalen des Läufers c1/f4 beziehungsweise c8/f5 und Königsflucht über f5/f4 einzeln prüfen
- verteidigung: Annahme, Ablehnung, Kg8 und Kg6 jeweils mit bester Fortsetzung berechnet

Eröffnungen: e-london; Französisch; Colle-System; Damengambit; Sizilianisch: Alapin.

### 27. Rückständiger Bauer (m-rueckstaendiger-bauer)

Zeichen: Bauer hinter den Nachbarbauern; Vorrückfeld vom Gegner kontrolliert.

- fixieren: Bauer kann nicht günstig vorstoßen oder abtauschen
- angreifen: Halboffene Linie oder Figurenweg zum Bauern verfügbar

Eröffnungen: Sizilianisch: Sweschnikow; Französisch; e-spanisch.

### 28. Blockade (m-blockade)

Zeichen: Angreifbarer Bauer mit freiem Feld davor; Springer oder König als Blockadefigur.

- halt: Blockadefigur nicht günstig vertreibbar
- freiheit: Eigene Figuren bleiben aktiv; kein überlegener Hebel dagegen

Eröffnungen: Französisch; Damengambit: Tarrasch; Sizilianisch: Alapin.

### 29. Ersticktes Matt (m-ersticktes-matt)

Zeichen: König von eigenen Steinen eingeschlossen; Springer mit Schachzug zum König.

- flucht: Alle Fluchtfelder blockiert oder gedeckt
- schlagen: Mattgebender Springer nicht schlagbar; Opferablehnung geprüft

Eröffnungen: e-italienisch; e-caro-kann; Budapester Gambit.

### 30. Minoritätsangriff (m-minoritaetsangriff)

Zeichen: Bauernminorität gegen Bauernmehrheit am Flügel; Carlsbader Struktur oder vergleichbare Hebel.

- schwaeche: Hebel schafft angreifbaren rückständigen oder isolierten Bauern
- gegenangriff: Gegnerischer Zentrums- oder Königsangriff nicht schneller

Eröffnungen: Damengambit: Abtausch; Caro-Kann: Abtausch; Nimzoindisch: Carlsbader Struktur.

### 31. Zugzwang (m-zugzwang)

Zeichen: Jeder Zug gibt eine Deckung oder ein Schlüsselfeld auf; Wenige freie Tempozuege.

- vollstaendig: Alle legalen Wartezüge geprüft
- tempo: Zugrecht, Opposition und Bauernreserven berücksichtigt

Eröffnungen: e-caro-kann; e-slawisch; e-spanisch.

### 32. Patt als Rettung (m-patt)

Zeichen: König ohne legalen Zug, eigene Bauern blockiert; Letzte bewegliche Schwerfigur kann sich mit Schach aufdrängen.

- zugrecht: Nach Wegfall der Opferfigur hat die Verteidigung keinen legalen Zug und steht nicht im Schach
- annahme: Jede Annahme des Opfers ergibt Patt oder Dauerschach; Ablehnung und Ausweichen des Königs geprüft
- ausweg: Geht nicht, wenn die stärkere Seite ein Feld freigeben oder mit einem Ruhezug das Patt vermeiden kann

Eröffnungen: e-caro-kann; e-slawisch; e-london.

Endspiele: n-patt-damenopfer; n-patt-turmopfer; n-matt-statt-patt.

### 33. Festung (m-festung)

Zeichen: Materielles Ungleichgewicht ohne Einbruchsfeld; Stabile Blockade und Wartezüge.

- durchbruch: Alle Bauernhebel und Opferdurchbrüche geprüft
- halten: Verteidigungsaufstellung gegen Zugzwang haltbar

Eröffnungen: e-caro-kann; e-spanisch; Damengambit.

### 34. Unterverwandlung (m-unterverwandlung)

Zeichen: Bauer auf der vorletzten Reihe; Damenumwandlung setzt patt, verliert gegen Schach oder lässt eine Gabel aus.

- dame: Damenumwandlung konkret geprüft: Patt, Schach des Gegners oder verlorener Gewinn
- figur: Turm vermeidet das Patt beziehungsweise Springer gibt Schach oder Gabel
- ausweg: Geht nicht, wenn die Dame dasselbe erreicht oder der Bauer vorher geschlagen wird

Eröffnungen: e-caro-kann; e-spanisch; e-london.

Endspiele: n-turmunterverwandlung; n-springerunterverwandlung-schach; n-springerunterverwandlung-gabel.

## Pilot MU.2 – griechisches Geschenk

Fünf Paare, vier Eröffnungen; nur eine veränderte Figurenstellung je Paar.
Positive Stellung: Opfer mindestens +2,00 aus Weißsicht und höchstens 0,30 hinter dem besten Zug.
Negative Stellung: mindestens 1,50 Verlust gegenüber dem besten Zug derselben Stellung.
Abstand aus derselben Wurzelrechnung, falls das Opfer unter den drei besten Zügen steht;
sonst Vergleich mit der besten Antwort auf das erzwungene Opfer (separate Suche, mögliche Suchschwankung).
Mattwerte stehen gesondert. Alle Rechnungen Tiefe 26, angefordert MultiPV 3.
Weniger als drei legale Züge: alle legalen Antworten statt erfundener dritter Variante.
In jeder Rechnung stehen FEN, Tiefe, Bewertung aus Weißsicht und legale SAN-PVs.
Eine gewonnene Stellung wird nicht als erzwungenes Matt bezeichnet.

| Gegenbeispiel | Eröffnung | Opfer geht | Abstand | Opfer geht nicht | Verlust | Fehlt | Besser | Unterschied |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| london-nein | e-london | 4.01 | 0 | -4.53 | 5.07 | g5 | O-O | h-Bauer h4 statt h3; auf g5 Rücknahme mit Öffnung der h-Linie |
| franz-b4-nein | Französisch | 7.06 | 0 | -1.44 | 4.98 | g5 | h4 | Schwarzer Läufer b4 statt e7; von e7 kann er auf g5 schlagen |
| colle-nein | Colle-System | 6.12 | 0 | -4.81 | 5.48 | g5 | b4 | h-Bauer h4 statt h3; auf g5 Rücknahme mit Öffnung der h-Linie |
| alapin-nein | Sizilianisch: Alapin | 3.79 | 0 | -3.71 | 4.63 | g5 | h4 | Schwarzer Läufer b4 statt e7; von e7 kann er auf g5 schlagen |
| franz-h4-nein | Französisch | 6.93 | 0 | -1.78 | 2.75 | g5 | O-O | h-Bauer h4 statt h3; auf g5 Rücknahme mit Öffnung der h-Linie |
| colle-f6-nein | Colle-System | 6.12 | 0 | -0.67 | 5.53 | f6 | Ng5 | Schwarzer Springer e8 statt c6; von e8 kann ein zweiter Springer nach f6 |
| london-flucht-nein | e-london | 4.01 | 0 | -2.26 | 2.59 | flucht | Bh2 | Schwarzer Springer h5 statt d7; er deckt f4 und greift Lg3 an |
| alapin-dame-nein | Sizilianisch: Alapin | 5.23 | 0 | -3.50 | 5.01 | dame | O-O | Weiße Dame e2 statt b3; nur von e2 erreicht sie h5 |

Die Hauptfolge jeder Stellung beginnt mit Lxh7+ und zeigt dann die beste Verteidigung.
Die getrennten Königswege beginnen jeweils nach Lxh7+ Kxh7 Sg5+ mit Kg8 oder Kg6;
sie sind bedingte Alternativen, keine Behauptung, Schwarz müsse vorher auf h7 nehmen.
Bei jedem Gegenbeispiel ist zusätzlich der Zweig der verletzten Bedingung berechnet:
g5 mit Lxg5 nach Sg5+, f6 mit Kg8 Dh5 und Sf6 als bestem Zug, flucht mit dem besten Königsweg nach Sg5+,
dame mit Kg8, nach dem die Dame h5 nicht erreicht.
Auch in diesen Zweigen wird die stärkste Fortsetzung zuerst gespeichert, daneben die beiden anderen PVs.
Keine Aussage über Häufigkeit; alle 14 Beispiele sind konstruierte legale Übungsstellungen.

London-Abgleich: Hauptfilmquelle yh8eWsbQ;
die Stellungen werden gegen die aktuelle Hauptfolge geprüft.
Zusätzliche London-Abweichung; nicht Stellung der gewählten Meisterpartie. Kein Beleg für ihre Häufigkeit.
Das h7-Muster benötigt daher einen eigenen Abweichungsteil bei KE/KA, keine Änderung der Meisterpartie.

Partiebezug: [Emanuel Lasker – Johann Hermann Bauer, Amsterdam 1889, 1-0](https://en.wikipedia.org/wiki/Lasker_versus_Bauer,_Amsterdam,_1889), Musterzug 15. Lxh7+.
Doppelläuferopfer als verwandte Erweiterung; nicht identisch mit der Springer-g5-Aufgabe.
Vollständige Partie und alle Züge bis zur Musterstellung stehen im JSON, legal im Test nachgespielt.
Nur Stammdaten und Züge übernommen, keine fremden Kommentare.

## MU.3 – weitere Muster nach Rang

Je Muster mindestens zwei Stellungen, in denen der Schlüsselzug geht, und zwei ähnliche, in denen er nicht geht,
aus mindestens drei Eröffnungen. Taktische Muster: gleiche Schwellen und Rechnung wie im Pilot (Tiefe 26, MultiPV 3, Werte aus Weißsicht).
Jedes Gegenbeispiel ändert genau eine Zugentscheidung seines Partners und nennt die verletzte Bedingung.
Jedes Paar versetzt genau einen Stein; Figuren- und Bauerninventar beider Stellungen sind gleich. Höchstens zwei Gegenbeispiele je Bedingung.
Ein Gegenbeispiel verliert mindestens 1,50 gegenüber dem besten Zug und gewinnt selbst nicht mehr klar (unter 2,00 für die ziehende Seite).
Setzt der Schlüsselzug sofort matt, bleibt die Rechnung nach dem Zug leer; Wert und Folge stammen aus der Rechnung davor.
Der Mechanismus der Bedingung ist geprüft: am Brett nach dem Schlüsselzug oder als bester Gegenzug der Rechnung.
Jede Folge endet beim belegten Motivgewinn. Jede spätere Entscheidung des Gegners in der Folge ist eigens gerechnet
(`rechnung.gegner`, Tiefe 26, MultiPV 3; außerhalb der drei Varianten zusätzlich die Stellung nach dem Zug) und liegt höchstens 0,50 hinter seinem besten Zug.
Brettbehauptungen in `warum` sind geprüft: „ungedeckt … auf“, „nur“ und „frei“ beim Schlüsselzug (davor oder direkt danach),
„nur eine Deckungsaufgabe“ vor dem Schlüsselzug, Feldbeziehungen in einer Stellung der Folge.
Bei Ablenkung werden sämtliche legalen Annahmen des Angebots sowie, falls legal, eine Ablehnung als eigene Zweige gerechnet
(`rechnung.zweige`, jeweils Tiefe 26, MultiPV 3). Die Ablehnung ist die beste in den drei Hauptvarianten enthaltene;
fehlt dort eine legale Ablehnung, muss die Suchvorlage sie ausdrücklich nennen. Die Hauptrechnung nach dem Angebot
bleibt unbeschränkt und bestimmt die beste Verteidigung über alle Züge. Eine zweite Annahme zählt als Ersatz,
wenn der geplante Folgezug danach nicht mattsetzt; die Zugfolge und der gerechnete Abstand entscheiden über das Urteil.
Die drei Ablenkungsbeispiele sind jetzt reine Mattfeld-Ablenkungen: Der Turm auf f8 hält f7,
das Damenopfer auf g8 erzwingt seinen Wegzug, erst dann setzt der Springer matt.
Der sofortige Springerzug wird separat bei Tiefe 26 gerechnet (`rechnung.ablenkung`):
Der stehen gebliebene Turm schlägt ihn legal; der Zug liegt mindestens 1,50 hinter dem Opfer
und unter der klaren Gewinnschwelle von +2,00 aus Sicht des Angreifers. Auch die beiden besten
Alternativen zum Schlüsselzug bleiben darunter; das Opfer ist der einzige klare Gewinn in der Rechnung.
Die alten Materialbeispiele entfielen nach Gegenlesung: London gewann bereits durch den sofortigen
Springerschlag; Italienisch vermischte Abzug mit einem bereits angreifbaren Turm; im Caro-Beispiel
war das angebliche Ziel doppelt angegriffen. Keine historischen Partien.
Die Gegenbeispiele ändern ausschließlich einen Springer: Auf e3 fehlt Weiß der Folgeschritt;
auf e7 kann Schwarz die Dame mit dem Springer nehmen und den Turm auf f8 stehen lassen.
`zwang` prüft deshalb die Verfügbarkeit des erzwungenen Folgeschritts, `ersatz` eine zweite Annahme.
Es gibt nach dem Schachangebot keine legale Ablehnung. Sämtliche Annahmen werden gerechnet.
In der JSON heißen die Felder `zug`, `zugwert` und `zugwertAus`; im Pilot `opfer`, `opferwert` und `opferwertAus`.
Die gezeigten Folgen enden beim Motivgewinn beziehungsweise seiner Widerlegung.
Die vollständigen Enginevarianten bleiben als Rechnungsbelege erhalten; spätere Züge darin sind keine Lehrfolge.
Alle Beispiele sind konstruierte legale Übungsstellungen; keine Aussage über Häufigkeit.

Hinlenkung: drei konstruierte Zugspuren aus Caro-Kann, Mittelgambit und Russisch, keine historischen Partien.
Sie zeigen dasselbe Mattnetz nach Damenopfer auf d8. Der König wird auf die d-Linie gezogen;
der Läufer öffnet sie mit Doppelschach, danach setzt Turm oder Läufer matt. Die unterschiedliche Eröffnungsherkunft
ist kein Beleg für unabhängige Häufigkeit. Die Annahme durch den König und jede weitere legale Annahme
werden bei Tiefe 26 separat gerechnet, ebenso die beste Ablehnung, falls eine legal ist (`rechnung.zweige`).
Im Caro-Paar mit Turm e2 fehlt nach der Königsannahme das Doppelschach. Im Paar mit Dame b6
kann die Dame selbst nehmen. Nach der Königsannahme bleibt das Doppelschach möglich,
aber die Dame deckt später d8 und verhindert auch dort das schnelle Matt. Die zweite Bedingung heißt deshalb
jetzt `alternativen`: Sie umfasst andere Annahmen ebenso wie echte Ablehnungen des Materials.
Jeder positive Zweig muss Matt ergeben, die Hauptfolge beim Matt enden. Im alternativen Gegenbeispiel
ist das Doppelschach noch kein Gewinnbeleg; beide Annahmen werden separat gerechnet.

Springervorposten: konstruierte Planbeispiele aus London, Slawisch und Caro-Kann.
Sie zeigen bewusst denselben Stützpunkt e5 mit Bauerndeckung d4 und Tempo gegen den Turm f7;
das ist kein Häufigkeitsbeleg und keine Behauptung, dass ein Vorposten allein jede Stellung gewinnt.
Auch hier bleiben die Schwellen unverändert: mindestens +2,00 aus Sicht der ziehenden Seite,
höchstens 0,30 hinter dem Bestzug. Die kurze Folge zeigt die Besetzung und den nächsten Planzug,
gegebenenfalls einen günstigen Läufertausch mit Bauernrücknahme statt eines bleibenden Springers.
Die Brettprüfung ist bewusst streng: ruhiger Springerzug auf die fünfte/sechste Reihe
(für Schwarz vierte/dritte), eigener deckender Bauer, kein gegnerischer Bauer auf einer Nachbarlinie,
der das Feld durch Vorstoß erreichen könnte. Eine solche Möglichkeit zählt auch bei noch blockiertem Vorstoß.
Das ersetzt nicht die Rechnung von Figurenabtausch und Gegenspiel. Die beiden Bedingungen heißen
`halt` (gegnerische Bauern) und `deckung` (eigene Bauerndeckung); das frühere allgemeine `wirkung` entfällt.
Im f-Paar nimmt der schwarze Bauer von f6 den Springer, von f5 geht das nicht.
Im d-Paar fehlt mit Bauer d3 die Rücknahme nach dem Läuferschlag; mit d4 ist sie möglich.
Alle Paarstellungen behalten dasselbe Inventar und unterscheiden sich durch genau einen Bauernzug.

König im Zentrum: Die Brettprüfung verlangt ein Schach durch Läufer, Turm oder Dame gegen den König
auf der d-/e-Linie in seinen drei hinteren Reihen. Ein zentrales Endspiel oder ein Springerschach allein genügt nicht.
Das Caro-Paar enthält zusätzliche legale Turm-/Springertempi zum Vergleich Turm d1/e2;
es behauptet keine historische Partiefolge. Das Gegenbeispiel auf e2 verliert nach Annahme des Damenopfers.
Im Staunton-Paar steht derselbe g-Bauer auf g5 beziehungsweise g6; auf g6 unterbricht er die Schachdiagonale.

Freibauer: vier positive Stellungen aus Slawisch, Spanisch und Caro-Kann sowie zwei Einzelsteinpaare.
Die legalen Analysefortsetzungen stammen aus denselben Eröffnungsspuren wie die Zugzwang-Beispiele,
behaupten aber keine historische Partie. Die Brettprüfung betrachtet die gleiche und beide Nachbarlinien
in Laufrichtung nach dem Schlüsselzug, einschließlich neu gebildeter Freibauern und Umwandlungen.
Legale Rücknahmen auf dem Zielfeld und sämtliche sofortigen gegnerischen Umwandlungen werden geprüft.
Im Durchbruchspaar steht der schwarze Bauer auf h5 beziehungsweise h6: Nur von h6 kann er den Vorstoß schlagen.
Im Rennpaar steht der weiße König auf g2 beziehungsweise f2: Nur auf g2 kann er die auf h1 entstehende Figur nehmen.
Die beste Verteidigung im positiven Rennbeispiel zieht stattdessen den König; die Folge endet bei der weißen Umwandlung.
Die Umwandlungsvarianten sind Brettmerkmale, keine isolierten Gewinnbeweise. Das Urteil liefern die gespeicherten
Stockfish-Rechnungen mit den unveränderten Gewinn- und Verlustschwellen, keine neu abgefragte Tablebase.

Ausnahme Dauerschach: Das Muster rettet, es gewinnt nicht. Eine positive Stellung hält Remis:
Zugwert und beste Antwort höchstens 0,50 von 0,00 entfernt, höchstens 0,30 hinter dem Bestzug,
und der beste Zug ohne Schach unter den drei Varianten verliert mindestens 2,00 für die ziehende Seite.
Weil die Varianten absteigend sortiert sind, verliert damit jeder Zug ohne Schach mindestens so viel.
Am Brett: Nach dem Schlüsselzug hat der Gegner nur Königszüge, nach jedem bleibt ein Schach, dessen Geber nicht angegriffen ist.
Jeder eigene Zug der Folge gibt Schach, und eine Stellung oder ein Schachzug kehrt wieder: Stockfish bricht die Variante oft vor der Stellungswiederholung ab.
Die Gegenbeispiele nutzen die gewöhnlichen Schwellen (mindestens 1,50 hinter dem Bestzug); der bessere Zug ist kein anderes Remisschach.
`schutz`: Ein Stein kann dazwischenziehen oder den Schachgeber schlagen. `notlage`: Vor dem Schach steht ein ungedeckter Stein
ab Springerwert zum Schlagen; das Dauerschach verschenkt den Gewinn. `zyklus` prüft jede positive Stellung über das Motiv;
ein Einzelstein-Gegenbeispiel mit Königsflucht fand die Suche nicht: Bricht dort die Serie, verliert fast immer auch jeder andere Zug,
der Abstand von 1,50 kommt dann nicht zustande. Alle Stellungen stammen aus legalen Enginepartien mit Zufallszügen, keine historischen Partien.
Drei der vier positiven Stellungen zeigen das Dauerschach mitten in einer schon laufenden Schachserie (Schottisch, Königsgambit, Wien).

Ausnahme Zugzwang: drei positive Stellungen und zwei Gegenbeispiele, höchstens sieben Steine.
Das Urteil stammt aus der Lichess-Tablebase und gilt aus Sicht der jeweils ziehenden Seite.
Vor dem Schlüsselzug gewinnt der Angreifer; danach verliert der Verteidiger bei jedem legalen Zug.
Mit gedachtem Aussetzen hält er mindestens remis. Die Nullzugstellung ändert ausschließlich das Zugrecht.
Im Gegenbeispiel vergibt derselbe Schlüsselzug eine Ergebnisklasse; der bessere Zug erhält sie.
Ein freier Bauernzug beziehungsweise ein haltender Königszug belegt die fehlende Bedingung.
Die Folgen aus zwei Halbzügen zeigen die beste Verteidigung, in Verluststellung mit größter Mattdistanz (sonst Nullzugdistanz).
`rechnung.tablebase` enthält vorher, zug und bei positiven Stellungen nullzug; jeweils Quelle, Abrufdatum, SHA-256,
vollständige Zugprojektion und die vollständige Antwort für die Offlineprüfung des Hashs.
Die Quellenadresse ist eine Herkunftsangabe, keine kryptografische Signatur des Anbieters.
Stockfish Tiefe 26 bleibt als Zusatzrechnung erhalten; seine Centipawns sind hier keine Urteilsschwelle.
Beim erneuten `--rechnen3` werden die Tablebase-Belege aus der vorhandenen JSON übernommen, ohne neue Abfragen.

### 1. Gabel (m-gabel)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| gabel-italienisch | geht | e-italienisch | Nxf7 | 9.31 | 0 | – | – | – |
| gabel-london | geht | e-london | Nc7+ | 6.72 | 0 | – | – | – |
| gabel-damengambit | geht | Damengambit | Qa4+ | 4.57 | 0 | – | – | – |
| gabel-london-koenig-turm | geht | e-london | Nc7+ | 6.19 | 0 | – | – | – |
| gabel-london-d6 | geht nicht | e-london | Nc7+ | -7.01 | 5.9 | sicherheit | Na3 | Schwarzer d-Bauer d6 statt d5 |
| gabel-damengambit-d4 | geht nicht | Damengambit | Qa4+ | -0.62 | 7.41 | ziele | Qxd4 | Schwarzer Springer d4 statt b4 |

### 2. Grundreihe (m-grundreihe)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| grundreihe-caro-vorstoss | geht | e-caro-vorstoss | Rxd8+ | Matt 2 | 0 | – | – | – |
| grundreihe-slawisch | geht | e-slawisch | Rxc8+ | Matt 3 | 0 | – | – | – |
| grundreihe-drache | geht | e-beschleunigter-drache | Qxc1# | Matt -1 | 0 | – | – | – |
| grundreihe-drache-zweite | geht | e-beschleunigter-drache | Qd1+ | Matt -2 | 0 | – | – | – |
| grundreihe-slawisch-qa8 | geht nicht | e-slawisch | Rxc8+ | 0.22 | 4.25 | zugang | f3 | Schwarze Dame a8 statt b6 |
| grundreihe-drache-zweite-g2 | geht nicht | e-beschleunigter-drache | Qd1+ | 10.34 | 109.64 | luft | Qd2 | Weißer Bauer g2 statt g3; der h-Bauer erreicht h4 über h3 |

### 3. Überlastung (m-ueberlastung)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| ueberlastung-london | geht | e-london | Rxe4 | 7.42 | 0.26 | – | – | – |
| ueberlastung-slawisch | geht | e-slawisch | Bxa5 | 7.53 | 0 | – | – | – |
| ueberlastung-caro-zweispringer | geht | e-caro-kann | Rxa5 | -8.45 | 0 | – | – | – |
| ueberlastung-italienisch | geht | e-italienisch | Qxg6 | 7.27 | 0 | – | – | – |
| ueberlastung-london-nf4 | geht nicht | e-london | Rxe4 | -4.36 | 4.43 | aufgaben | Nh5 | Weißer Springer f4 statt e5 |
| ueberlastung-caro-zweispringer-rf5 | geht nicht | e-caro-kann | Rxa5 | 0.00 | 7.25 | reihenfolge | exd4 | Weißer Turm f5 statt f1 |

### 4. Abzugsangriff (m-abzug)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| abzug-italienisch | geht | e-italienisch | Ng5 | 6.27 | 0 | – | – | – |
| abzug-caro-vorstoss | geht | e-caro-vorstoss | Nxf5 | 6.23 | 0 | – | – | – |
| abzug-london | geht | e-london | Nxd2 | -6.41 | 0 | – | – | – |
| abzug-caro-vorstoss-bg5 | geht nicht | e-caro-vorstoss | Nxf5 | -2.67 | 11.91 | linie | Bxd8 | Weißer Läufer g5 statt e3 |
| abzug-italienisch-e3 | geht nicht | e-italienisch | Ng5 | -6.29 | 7.07 | tempo | e4 | Weißer Bauer e3 statt e4 |

### 5. Ablenkung (m-ablenkung)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| ablenkung-italienisch | geht | e-italienisch | Qg8+ | Matt 2 | 0 | – | – | – |
| ablenkung-london | geht | e-london | Qg8+ | Matt 2 | 0 | – | – | – |
| ablenkung-caro-vorstoss | geht | e-caro-vorstoss | Qg8+ | Matt 2 | 0 | – | – | – |
| ablenkung-italienisch-ne3 | geht nicht | e-italienisch | Qg8+ | -10.27 | 9.71 | zwang | Qxc4 | Weißer Springer e3 statt h6 |
| ablenkung-italienisch-ne7 | geht nicht | e-italienisch | Qg8+ | -11.33 | 6.25 | ersatz | Nf7+ | Schwarzer Springer e7 statt b8 |

### 6. Bauernhebel (m-bauernhebel)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| hebel-spanisch | geht | e-spanisch | d5 | -4.73 | 0 | – | – | – |
| hebel-caro-vorstoss | geht | e-caro-vorstoss | dxc5 | 5.02 | 0 | – | – | – |
| hebel-slawisch | geht | e-slawisch | dxe5 | 4.02 | 0 | – | – | – |
| hebel-spanisch-nh6 | geht nicht | e-spanisch | d5 | -0.11 | 3.18 | ruecknahme | Nxg4 | Schwarzer Springer h6 statt f6 |
| hebel-caro-vorstoss-bh6 | geht nicht | e-caro-vorstoss | dxc5 | -2.88 | 3.67 | oeffnung | Be3 | Weißer Läufer h6 statt e3 |

### 7. Zwischenzug (m-zwischenzug)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| zwischen-slawisch | geht | e-slawisch | Rxc8+ | Matt 10 | 0 | – | – | – |
| zwischen-caro-vorstoss | geht | e-caro-vorstoss | Nxd4+ | -4.22 | 0 | – | – | – |
| zwischen-caro-kann | geht | e-caro-kann | Rxe2+ | -10.20 | 0 | – | – | – |
| zwischen-slawisch-ke7 | geht nicht | e-slawisch | Rxc8 | Matt -1 | 110.09 | tempo | axb3 | Schwarzer König e7 statt g8; Schwarz rochiert nicht |
| zwischen-caro-vorstoss-be3 | geht nicht | e-caro-vorstoss | Nxd4+ | 5.62 | 6.62 | rueckkehr | Bxc5 | Weißer Läufer e3 statt d2 |

### 8. König im Zentrum (m-koenig-im-zentrum)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| zentrum-caro | geht | e-caro-kann | Qd8+ | Matt 3 | 0 | – | – | – |
| zentrum-hollaendisch | geht | Holländisch: Staunton-Gambit | Qh5# | Matt 1 | 0 | – | – | – |
| zentrum-spanisch | geht | e-spanisch | Qxe4+ | -6.31 | 0 | – | – | – |
| zentrum-caro-re2 | geht nicht | e-caro-kann | Qd8+ | -10.48 | 18.83 | opfer | Rxe4 | Weißer Turm e2 statt d1. |
| zentrum-hollaendisch-g6 | geht nicht | Holländisch: Staunton-Gambit | Qh5 | -9.63 | 14.16 | linien | fxg6 | Schwarzer Bauer g6 statt g5. |

### 9. Freibauer (m-freibauer)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| frei-caro-durchbruch | geht | e-caro-kann | g5 | 9.52 | 0 | – | – | – |
| frei-slawisch | geht | e-slawisch | g8=Q+ | Matt 4 | 0 | – | – | – |
| frei-spanisch | geht | e-spanisch | d8=Q+ | Matt 6 | 0 | – | – | – |
| frei-caro | geht | e-caro-kann | b7 | Matt 17 | 0.2 | – | – | – |
| frei-caro-durchbruch-h6 | geht nicht | e-caro-kann | g5 | 0.00 | 5.16 | blockade | Kf4 | Schwarzer Bauer h6 statt h5. |
| frei-caro-kf2 | geht nicht | e-caro-kann | b7 | 0.00 | 4.85 | rennen | Kg2 | Weißer König f2 statt g2. |

### 10. Spieß (m-spiess)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| spiess-spanisch | geht | e-spanisch | Rh8+ | 7.47 | 0 | – | – | – |
| spiess-caro | geht | e-caro-kann | Ra4+ | -6.39 | 0 | – | – | – |
| spiess-italienisch | geht | e-italienisch | Bg5+ | 6.37 | 0 | – | – | – |
| spiess-spanisch-bc8 | geht nicht | e-spanisch | Rh8+ | 0.68 | 6.17 | hinten | Kxg2 | Schwarzer Läufer c8 statt a6. |
| spiess-italienisch-qg8 | geht nicht | e-italienisch | Bg5+ | -5.64 | 12.86 | zwang | Qf5+ | Schwarze Dame g8 statt c8. |

### 11. Schwäche f7/f2 (m-f7-f2)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| f7-laeuferspiel | geht | e-laeuferspiel | Qxf7# | Matt 1 | 0 | – | – | – |
| f7-philidor-legall | geht | e-philidor | Bxf7+ | Matt 2 | 0 | – | – | – |
| f7-zweispringer-h6 | geht | e-italienisch | Nxf7 | 7.16 | 0 | – | – | – |
| f7-laeuferspiel-nh6 | geht nicht | e-laeuferspiel | Qxf7+ | -10.45 | 10.61 | deckung | Nc3 | Schwarzer Springer h6 statt f6 |
| f7-zweispringer-bb5 | geht nicht | e-italienisch | Nxf7 | -5.25 | 4.78 | angreifer | Nf3 | Weißer Läufer b5 statt c4 |

### 12. Hinlenkung (m-hinlenkung)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| hin-caro | geht | e-caro-kann | Qd8+ | Matt 3 | 0 | – | – | – |
| hin-mittelgambit | geht | e-mittelgambit | Qd8+ | Matt 3 | 0 | – | – | – |
| hin-russisch | geht | e-russisch | Qd8+ | Matt 3 | 0 | – | – | – |
| hin-caro-re2 | geht nicht | e-caro-kann | Qd8+ | -10.21 | 18.88 | annahme | Rxe4 | Weißer Turm e2 statt d1. |
| hin-caro-qb6 | geht nicht | e-caro-kann | Qd8+ | -10.76 | 16.71 | alternativen | Qxe4+ | Schwarze Dame b6 statt e5. |

### 13. Springervorposten (m-springervorposten)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| vorposten-london | geht | e-london | Ne5 | 2.34 | 0 | – | – | – |
| vorposten-slawisch | geht | e-slawisch | Ne5 | 2.37 | 0 | – | – | – |
| vorposten-caro | geht | e-caro-kann | Ne5 | 2.87 | 0 | – | – | – |
| vorposten-london-tausch | geht | e-london | Ne5 | 2.29 | 0.04 | – | – | – |
| vorposten-london-f6 | geht nicht | e-london | Ne5 | -4.19 | 5.71 | halt | Bxh6 | Schwarzer Bauer f6 statt f5. |
| vorposten-london-tausch-d3 | geht nicht | e-london | Ne5 | -3.76 | 5.61 | deckung | d4 | Weißer Bauer d3 statt d4. |

### 14. Doppelschach (m-doppelschach)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| doppel-italienisch | geht | e-italienisch | Nf6+ | Matt 2 | 0 | – | – | – |
| doppel-schottisch | geht | e-schottisch | Nf6+ | Matt 2 | 0 | – | – | – |
| doppel-schottisch-dame | geht | e-schottisch | Nf6+ | Matt 2 | 0 | – | – | – |
| doppel-russisch | geht | e-russisch | Nxd6# | Matt 1 | 0 | – | – | – |
| doppel-italienisch-be6 | geht nicht | e-italienisch | Nf6+ | -7.75 | 7.77 | doppelt | Neg5 | Schwarzer Läufer e6 statt f5. |
| doppel-schottisch-dame-bd7 | geht nicht | e-schottisch | Nf6+ | 0.61 | 12.49 | koenig | Nxd6+ | Schwarzer Läufer d7 statt g4. |

### 15. Dauerschach als Rettung (m-dauerschach)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| dauer-schottisch | geht | e-schottisch | Qh6+ | 0.00 | 0 | – | – | – |
| dauer-spanisch | geht | e-spanisch | Qg5+ | 0.00 | 0 | – | – | – |
| dauer-koenigsgambit | geht | e-koenigsgambit | Qe1+ | 0.00 | 0 | – | – | – |
| dauer-wien | geht | e-wien | Bg7+ | 0.00 | 0 | – | – | – |
| dauer-koenigsgambit-qe3 | geht nicht | e-koenigsgambit | Qe1+ | Matt 9 | 98.86 | schutz | Ne6 | Weiße Dame e3 statt h6. |
| dauer-spanisch-qa4 | geht nicht | e-spanisch | Qg5+ | 0.00 | 8.94 | notlage | Qxa4 | Schwarze Dame a4 statt c5. |

### 16. Fesselung auf der e-Linie (m-fesselung-e-linie)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| fessel-russisch | geht | e-russisch | d4 | 6.03 | 0 | – | – | – |
| fessel-russisch-dame | geht | e-russisch | d5 | -4.85 | 0 | – | – | – |
| fessel-vierspringer | geht | e-vierspringer | Re1 | 6.27 | 0 | – | – | – |
| fessel-philidor | geht | e-philidor | Bf5 | -2.85 | 0 | – | – | – |
| fessel-russisch-be6 | geht nicht | e-russisch | d4 | 0.04 | 4.05 | bindung | Ng5 | Schwarzer Läufer e6 statt g4. |
| fessel-philidor-f3 | geht nicht | e-philidor | Bf5 | 5.13 | 5.13 | druck | d5 | Weißer Bauer f3 statt f4. |

### 17. Turm auf der siebten Reihe (m-turm-siebte)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| turm-caro | geht | e-caro-kann | Rxb7 | 3.57 | 0 | – | – | – |
| turm-caro-laeufer | geht | e-caro-kann | Re7 | 4.72 | 0 | – | – | – |
| turm-spanisch | geht | e-spanisch | Rd7 | 4.53 | 0 | – | – | – |
| turm-spanisch-doppel | geht | e-spanisch | Ree7 | 7.76 | 0 | – | – | – |
| turm-italienisch | geht | e-italienisch | Rd7+ | 3.70 | 0 | – | – | – |
| turm-italienisch-schwarz | geht | e-italienisch | Re2 | -5.85 | 0 | – | – | – |
| turm-italienisch-e1 | geht nicht | e-italienisch | Rd7+ | -8.16 | 9.67 | einbruch | Kh1 | Weißer Turm e1 statt d4. |
| turm-caro-laeufer-d3 | geht nicht | e-caro-kann | Re7 | -5.59 | 5.59 | aktivitaet | d5 | Weißer Läufer d3 statt f3. |

### 31. Zugzwang (m-zugzwang)

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| zugzwang-slawisch | geht | e-slawisch | Kf5 | 5.32 | 0 | – | – | – |
| zugzwang-spanisch | geht | e-spanisch | Kc4 | 5.42 | 0 | – | – | – |
| zugzwang-caro-kann | geht | e-caro-kann | Kd8 | 5.66 | 0.02 | – | – | – |
| zugzwang-slawisch-wartezug | geht nicht | e-slawisch | Kf5 | 0.00 | 5.06 | vollstaendig | Kf6 | Schwarzer König e8 statt f7 |
| zugzwang-caro-kann-reserve | geht nicht | e-caro-kann | Kd8 | 0.00 | 5.45 | tempo | b4 | Schwarzer Bauer a6 statt a5 |

## Noch offene Belege

MU.3–MU.5: Stellungen der übrigen Muster, Partiebezüge je Familie sowie deren Abnahme.
Nur der Pilot trägt eine Partiequelle. Die übrigen Quellenfelder bleiben weg.

Erzeugen: `node tools/kurs-muster.mjs`; bestehende Pilotmessungen bleiben erhalten.
Prüfen: `node tools/kurs-muster.mjs --check`.
Neu rechnen (fortsetzbar, genau ein Stockfish mit vier Fäden, keine GPU):

`STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/kurs-muster.mjs --rechnen /tmp/schachcoach-kurse/muster/t26`

Nach vollständiger Rechnung: `node tools/kurs-muster.mjs --uebernehmen /tmp/schachcoach-kurse/muster/t26/pilot.json`.
MU.3 ebenso mit `--rechnen3 /tmp/schachcoach-kurse/muster/mu3/t26` und `--uebernehmen3 /tmp/schachcoach-kurse/muster/mu3/t26/muster3.json`.
Keine zusätzlichen Pakete. Native Stockfish-Datei nur für die Rechnung; Tests bleiben ohne Engine und Netz.
