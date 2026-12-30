# Spur MU – Musterkatalog

Stand: 2026-12-30T13:50+01:00 · Konto c3 · eine Scheibe: MU.3 m-spiess

## Ergebnis dieser Runde

- Drei positive Spieß-Stellungen: spiess-spanisch (Rh8+ Kd7 Rxa8, +7,47), spiess-caro (Schwarz Ra4+ Kb3 Rxh4, aus Weißsicht -6,39), spiess-italienisch (Bg5+ Kg7 Bxe7, +6,37). Alle Abstand 0, T26/MultiPV 3, Folge bis zum Schlag hinten.
- Zwei Einzelstein-Gegenbeispiele mit gleichem Inventar: spiess-spanisch-bc8 (fehlt hinten: Läufer c8 statt a6, vom Turm a8 gedeckt; Rh8+ nur +0,68, besser Kxg2) und spiess-italienisch-qg8 (fehlt zwang: Dame g8 statt c8 schlägt den Läufer, Qxg5; besser Qf5+).
- Brettprädikate spiess/spiesszwang (Strahl, Wertfolge, Zwang, Gabel-Ausschluss, Deckung hinten). Folgeprüfung: der weichende Stein darf das hintere Ziel nicht zurückschlagen, außer es ist wertvoller als der Angreifer. Ein verworfener London-Kandidat (Rc8+ Kh7 Rxh8+ Kxh8, nur Tausch) dient als Negativtest.
- Hinweis für Filme: In Spanisch und Italienisch gewinnt die Seite am Zug auch ohne Spieß klar (zweitbeste Züge Kxg2 +6,93, b3 +6,13); der Spieß gewinnt zusätzliches Material, er ist nicht der einzige Gewinnzug. In Spanisch hängt außerdem der schwarze Turm g2.
- Übrige 33 Muster unverändert. Keine Shared Files geändert. MU.3/MU.4/MU.5 bleiben als Gesamtabnahmen offen.

## Prüfungen

- node --test tests/*.test.mjs: 1971/1971 grün (Exit 0), keine Sandbox-Ausfälle.
- node tools/check.mjs: Exit 0, 144 Lektionen, drei bekannte Hinweise.
- node tools/kurs-muster.mjs --check: grün.
- tests/kurs-plan-m3.test.mjs: 28/28 grün.
- Rechnung: /tmp/schachcoach-kurse/muster/spiess2/t26/muster3.json (Suche und Hilfsskripte im selben Ordner).

## Stellungsbelege in Rangfolge

Vollständig für die Stellungs-Scheibe (geht / gehtNicht, gerechnete Belege; eigenständige MU.4-Partiebezüge bleiben offen):

| Rang | Muster | geht | gehtNicht |
| ---: | --- | ---: | ---: |
| 1 | m-gabel | 4 | 2 |
| 2 | m-grundreihe | 4 | 2 |
| 3 | m-ueberlastung | 4 | 2 |
| 4 | m-abzug | 3 | 2 |
| 5 | m-ablenkung | 3 | 2 |
| 6 | m-bauernhebel | 3 | 2 |
| 7 | m-zwischenzug | 3 | 2 |
| 8 | m-koenig-im-zentrum | 3 | 2 |
| 9 | m-freibauer | 4 | 2 |
| 10 | m-spiess | 3 | 2 |
| 11 | m-f7-f2 | 3 | 2 |
| 26 | m-griechisches-geschenk | 6 | 8 |
| 31 | m-zugzwang | 3 | 2 |

Noch ohne Stellungsbelege, in Rangfolge:

- 12: m-hinlenkung
- 13: m-springervorposten
- 14: m-doppelschach
- 15: m-dauerschach
- 16: m-fesselung-e-linie
- 17: m-turm-siebte
- 18: m-ungleiche-rochaden
- 19: m-offene-linie
- 20: m-laeuferpaar
- 21: m-schlechter-laeufer
- 22: m-offene-h-linie
- 23: m-isolierter-damenbauer
- 24: m-schwache-felderfarbe
- 25: m-opfer-e6-f7
- 27: m-rueckstaendiger-bauer
- 28: m-blockade
- 29: m-ersticktes-matt
- 30: m-minoritaetsangriff
- 32: m-patt
- 33: m-festung
- 34: m-unterverwandlung

## Nächster Schritt

MU.3 nächste einzelne Scheibe: m-hinlenkung (Rang 12), danach m-springervorposten (13). Je mindestens drei geht aus drei Eröffnungen und zwei gehtNicht als Einzelsteinpaare mit gleichem Inventar (eine Bedingung je Gegenbeispiel), T26/MultiPV 3. Zuerst neueste Antwortdatei lesen. Vorhandene Stellungen unverändert lassen. Brettprädikat und MUSTER3/STELLEN3 in tools/kurs-muster.mjs ergänzen, nur das neue Muster rechnen (Muster: /tmp/schachcoach-kurse/muster/spiess2/rechne.mjs mit Filter auf die Muster-ID), dann --uebernehmen3. Kandidatensuche wie in spiess2/q.mjs (Zufallspartien je Eröffnung, Folgemuster in der PV) und Paare wie in spiess2/mut.mjs (ein früherer Zug desselben Steins geändert). Eine Scheibe je Runde. MU.4-Zweiquellenbelege bleiben offen.
