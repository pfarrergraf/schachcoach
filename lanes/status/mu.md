# Spur MU – Musterkatalog

Stand: 2026-12-30T15:59+01:00 · Konto x2 · eine Scheibe: MU.3 m-hinlenkung

## Ergebnis dieser Runde

- Drei positive Hinlenkungen aus Caro-Kann, Mittelgambit und Russisch: Qd8+ Kxd8 Bg5+, Matt in drei Zügen. Alle Abstand 0, T26/MultiPV 3. Im Caro-Beispiel zeigt die beste Folge Kc7 Bd8#, in den anderen Ke8 Rd8#.
- Zwei Einzelstein-Gegenbeispiele mit gleichem Inventar: hin-caro-re2 (Turm e2 statt d1, fehlt annahme: kein Doppelschach, Opferwert −10,21, Verlust 18,88, besser Rxe4) und hin-caro-qb6 (Dame b6 statt e5, fehlt alternativen: Qxd8, Opferwert −10,76, Verlust 16,71, besser Qxe4+).
- Die drei positiven Zugspuren führen absichtlich zu demselben Mattnetz. Keine Aussage über unabhängige Häufigkeit; keine historischen Partiebelege. Zusätzliche Tempi im Caro-Paar ermöglichen den Vergleich mit nur einem veränderten Zug.
- Brettprädikat koenigshinlenkung prüft die legale Königsannahme auf dem Angebotsfeld und das anschließende Doppelschach. Positive Folgen enden matt. Alle legalen Annahmen sind separat T26/MultiPV 3 gerechnet; eine legale Ablehnung würde ebenfalls gerechnet. Tests prüfen sämtliche Königsauswege nach dem Doppelschach sowie unvollständige und vertauschte Belege.
- Zweite Bedingung heißt jetzt alternativen (vorher ablehnung), damit auch die alternative Annahme durch die Dame ehrlich erfasst wird. Im Gegenbeispiel kann die Dame später d8 decken; auch die Königsannahme verliert deshalb nicht. Ein mögliches Doppelschach allein beweist hier keinen Gewinn.
- Rangtest angepasst: Rang 11 zählt seit Lieferung von Rang 12 wieder zur lückenlosen Rangfolge; nur Rang 31 bleibt vorgezogen.
- Vollständiger JSON-Vergleich: übrige 33 Muster und alle übrigen Planfelder unverändert. Keine Shared Files geändert. MU.3/MU.4/MU.5 bleiben als Gesamtabnahmen offen.

## Prüfungen

- node tools/check.mjs: Exit 0, 144 Lektionen, drei bekannte Hinweise.
- node tools/kurs-muster.mjs --check: Exit 0.
- node --test tests/*.test.mjs: Exit 1, 177/194 Testdateien grün; 17 fremde Ausfälle. Eigene drei Dateien auch im Gesamtlauf grün. Stichproben kurs-film und kurse-pilot-muster belegen listen EPERM beziehungsweise spawnSync /usr/bin/node EPERM. Bekannte Sandbox-Fälle be-messung/profil/syntax/varianten sind in der Integrator-Antwort genannt. Keine fremden Dateien geändert.
- node --test tests/kurs-plan-m*.mjs: Exit 0, drei von drei Testdateien grün. Direkter Lauf tests/kurs-plan-m3.test.mjs: 30/30 grün.
- Rechnung: /tmp/schachcoach-kurse/muster/hinlenkung/t26/muster3.json; letzter Lauf t26-final.log: eine Lieferung, keine verworfenen Stellungen, keine Fehler.

Fremde Ausfälle im abschließenden Gesamtlauf:

- tests/be-messung.test.mjs
- tests/kurs-film-bild.test.mjs
- tests/kurs-film-kern.test.mjs
- tests/kurs-film-meta.test.mjs
- tests/kurs-film-reihe.test.mjs
- tests/kurs-film.test.mjs
- tests/kurs-seite-browser.test.mjs
- tests/kurse-london.test.mjs
- tests/kurse-nachtrag.test.mjs
- tests/kurse-pilot-muster.test.mjs
- tests/kurse-serie-e-caro-kann.test.mjs
- tests/kurse-serie-e-italienisch.test.mjs
- tests/kurse-serie-m.test.mjs
- tests/kurse-ton-adresse.test.mjs
- tests/profil.test.mjs
- tests/syntax.test.mjs
- tests/varianten.test.mjs

Unter der erlaubten Sandbox-Ausnahme bereit. Der Runner fährt vor dem Merge das volle Gate. Logs liegen unter /tmp/schachcoach-kurse/muster/hinlenkung/ (gate-tests-final.log, own-tests-final.log, m3-final.log, gate-check.log, generated-check.log, foreign-film.log, foreign-pilot.log).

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
| 12 | m-hinlenkung | 3 | 2 |
| 26 | m-griechisches-geschenk | 6 | 8 |
| 31 | m-zugzwang | 3 | 2 |

Noch ohne Stellungsbelege, in Rangfolge:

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

MU.3 nächste einzelne Scheibe: m-springervorposten (Rang 13), danach m-doppelschach (14). Zuerst neueste Antwortdatei lesen. Je mindestens drei geht aus drei Eröffnungen und zwei gehtNicht als Einzelsteinpaare mit gleichem Inventar, je eine verletzte Bedingung; bei Strukturmustern den tragenden beziehungsweise scheiternden Plan mit gerechnetem Abstand zeigen. T26/MultiPV 3, vorhandene Stellungen unverändert lassen. MUSTER3/STELLEN3 und Brettprädikate in tools/kurs-muster.mjs ergänzen, nur das neue Muster rechnen, dann --uebernehmen3. Rechenvorlage /tmp/schachcoach-kurse/muster/hinlenkung/rechne.mjs (Filter ändern); für Kandidatensuche gegebenenfalls spiess2/q.mjs und spiess2/mut.mjs. Eine Scheibe je Runde. MU.4-Zweiquellenbelege bleiben offen. m-hinlenkung abgeschlossen; Rechnung /tmp/schachcoach-kurse/muster/hinlenkung/t26/muster3.json.
