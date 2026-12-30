# Spur MU – Musterkatalog

Stand: 2026-12-30T10:40:45.717Z · Konto x2 · eine Scheibe: mu-ablenkung1

## Ergebnis dieser Runde

- Gegenlesung bestätigt: Die drei alten Materialbeispiele vermischten Ablenkung mit hängendem Material, Abzug beziehungsweise Überlastung. Nach Freigabe ersetzt.
- Drei echte Ablenkungen aus Italienisch, London und Caro-Kann-Vorstoß: Qg8+ Rxg8 Nf7#. Der Turm muss die Deckung von f7 aufgeben. Alle drei T26/MultiPV 3, Matt in zwei, Abstand null.
- Gesonderte T26-Rechnung beweist: Nf7+ ohne Ablenkung wird durch Rxf7 widerlegt; Weißwerte -4,53 / -1,99 / -5,55. Auch die beiden besten Alternativen zum Opfer bleiben unter +2,00.
- Zwei Gegenbeispiele, je genau ein Springer versetzt: e3 statt h6 (Folgeschritt fehlt), e7 statt b8 (zweite Annahme Nxg8 erhält den Turm f8). Fehlzugverluste 9,71 und 6,25.
- Neues Brettprädikat mattablenkung, zusätzlicher Ursachenbeleg rechnung.ablenkung, vollständige Annahmeprüfung. 24 MU.3-Tests einschließlich beschädigter Belege und der drei verworfenen Materialbeispiele grün.
- Vollständiger JSON-Vergleich: übrige 33 Muster unverändert. Keine Shared Files geändert. MU.3/MU.4/MU.5 bleiben als Gesamtabnahmen offen; kein Häkchen vorzeitig gesetzt.

## Prüfungen

- node --test tests/kurs-plan-m*.mjs: 3/3 eigene Testdateien grün.
- node tests/kurs-plan-m3.test.mjs: 24/24 Einzelprüfungen grün.
- node --test tests/*.test.mjs: 173/187 Testdateien bestanden; exakt dieselben 14 bereits im vorherigen Status belegten fremden Sandbox-Ausnahmen. Keine erneute Fremduntersuchung. Diese Runde ändert keine der betroffenen Testdateien. Gegenüber dem inzwischen weitergelaufenen main weicht tests/kurse-serie-e-italienisch.test.mjs ab; kein lokaler Diff an dieser Datei.
- node tools/check.mjs: grün, 144 Lektionen, drei bekannte Hinweise.
- git diff --check: grün.
- Logs: /tmp/mu-eigene-tests.log, /tmp/mu-m3-direkt.log, /tmp/mu-gate-tests.log, /tmp/mu-check.log, /tmp/mu-ablenkung-rechnen.log, /tmp/mu-vergleich.log.
- Gemäß Sandbox-Regel bereit; Runner wiederholt das volle Gate außerhalb der Sandbox und trägt die Commit-SHA ein.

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
| 11 | m-f7-f2 | 3 | 2 |
| 26 | m-griechisches-geschenk | 6 | 8 |
| 31 | m-zugzwang | 3 | 2 |

Noch ohne Stellungsbelege, in Rangfolge:

- 9: m-freibauer
- 10: m-spiess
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

MU.3 nächste einzelne Scheibe: m-freibauer (Rang 9), danach m-spiess (10). Je drei geht aus drei Eröffnungen und zwei gehtNicht als Einzelsteinpaare mit gleichem Inventar, T26/MultiPV 3, Folge bis zum Motivgewinn. Zuerst neueste Antwortdatei lesen, dann Katalog-Bedingungsschlüssel, Brettprädikat und MUSTER3/STELLEN3 ergänzen. rechneMuster3 auf das neue Muster filtern, Zwischenstände unter /tmp/schachcoach-kurse/muster/, dann --uebernehmen3. Vorhandene Stellungen unverändert lassen. Eine Scheibe je Runde; MU.4-Zweiquellenbelege bleiben offen. mu-ablenkung1 ist mit dieser Runde abgeschlossen; Rechnung /tmp/schachcoach-kurse/muster/ablenkung-neu/t26/muster3.json.
