# Spur MU – Musterkatalog

Stand: 2026-12-30T11:03:42.320304+00:00 · Konto x2 · eine Scheibe: MU.3 m-freibauer

## Ergebnis dieser Runde

- Vier positive Freibauer-Stellungen aus Slawisch, Spanisch und Caro-Kann. Zwei Gegenbeispiele als Einzelsteinpaare mit gleichem Inventar. Ausschließlich legale Analysefortsetzungen, keine Partiequellen.
- Durchbruch g5: schwarzer Bauer h5 lässt den Freibauern zu, Bauer h6 schlägt ihn. Positiv +9,52, Abstand null; Gegenbeispiel remis statt +5,16.
- Rennen b7: Weißer König g2 kann die auf h1 entstehende Figur schlagen, König f2 nicht. Positiv Matt in 17, Abstand 0,20; Gegenbeispiel remis statt +4,85. Besser Kg2. Beste Verteidigung positiv Kf6, danach b8=D.
- Slawisch und Spanisch: sofortige Umwandlung mit Schach, erzwungenes Matt in vier bzw. sechs Zügen, Abstand null.
- Brettprädikat freibauernzug: gegnerische Bauern auf gleicher/Nachbarlinie in Laufrichtung, legale Rücknahmen und sämtliche sofortigen gegnerischen Umwandlungen samt möglicher Königsschläge. Zwei neue Tests einschließlich Schwarzrichtung, neuem Freibauern, nicht passierten Bauern, Umwandlung und beschädigten Bedingungen.
- Übrige 33 Muster unverändert. Keine Shared Files geändert. MU.3/MU.4/MU.5 bleiben als Gesamtabnahmen offen; kein Häkchen vorzeitig gesetzt.

## Prüfungen

- node tests/kurs-plan-m3.test.mjs: 26/26 Einzelprüfungen grün (Exit 0).
- node --test tests/kurs-plan-m*.mjs: 3/3 Testdateien grün.
- node --test tests/*.test.mjs: 175/190 Testdateien bestanden (Exit 1). Die 15 Fehler liegen in fremden Tests und wurden einmal einzeln nachgeprüft: listen EPERM bei lokalen Browser-/Filmservern, spawnSync git/ffmpeg/node EPERM, schreibgeschützter uv-Cache. Bei nachtrag/profil/varianten bleibt infolge synchroner Unterprozesse die erwartete Ausgabe leer. Separater Minimalaufruf spawnSync(node --version) meldet ebenfalls error=EPERM. Kein eigener Muster-Test unter den Fehlern.
- node tools/check.mjs mit STOCKFISH=$HOME/.local/bin/stockfish: Exit 0, 144 Lektionen, drei bekannte Hinweise.
- node tools/kurs-muster.mjs --check: grün, JSON und Dokumentation aktuell.
- Vollständiger JSON-Vergleich gegen HEAD: ausschließlich m-freibauer geändert; alle übrigen 33 Muster unverändert.
- git diff --check: grün.
- Logs: /tmp/mu-gate-tests.log, /tmp/mu-gate-exits.log, /tmp/mu-check.log, /tmp/mu-m3-final.log, /tmp/mu-fremd-zusammenfassung.log, /tmp/mu-fremd-<testdatei>.log, /tmp/mu-generator-check.log. Rechnungen: /tmp/schachcoach-kurse/muster/freibauer/t26/muster3.json.
- Gemäß Sandbox-Ausnahme bereit; Runner wiederholt das volle Gate außerhalb der Sandbox und trägt die Commit-SHA ein.

Betroffene fremde Testdateien:

- tests/be-messung.test.mjs
- tests/kurs-film-bild.test.mjs
- tests/kurs-film-kern.test.mjs
- tests/kurs-film-meta.test.mjs
- tests/kurs-film.test.mjs
- tests/kurs-seite-browser.test.mjs
- tests/kurse-london.test.mjs
- tests/kurse-nachtrag.test.mjs
- tests/kurse-pilot-muster.test.mjs
- tests/kurse-serie-e-italienisch.test.mjs
- tests/kurse-serie-m.test.mjs
- tests/kurse-ton-adresse.test.mjs
- tests/profil.test.mjs
- tests/syntax.test.mjs
- tests/varianten.test.mjs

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
| 11 | m-f7-f2 | 3 | 2 |
| 26 | m-griechisches-geschenk | 6 | 8 |
| 31 | m-zugzwang | 3 | 2 |

Noch ohne Stellungsbelege, in Rangfolge:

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

MU.3 nächste einzelne Scheibe: m-spiess (Rang 10), danach m-hinlenkung (12). Je mindestens drei geht aus drei Eröffnungen und zwei gehtNicht als Einzelsteinpaare mit gleichem Inventar, T26/MultiPV 3. Zuerst neueste Antwortdatei lesen. Vorhandene Stellungen unverändert lassen. MUSTER3/STELLEN3 und Brettprädikate in tools/kurs-muster.mjs ergänzen, neues Muster isoliert rechnen und --uebernehmen3. Eine Scheibe je Runde. MU.4-Zweiquellenbelege bleiben offen. m-freibauer ist mit dieser Runde abgeschlossen; Rechnung /tmp/schachcoach-kurse/muster/freibauer/t26/muster3.json.
