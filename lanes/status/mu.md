# Spur MU – Musterkatalog

Stand: 2026-12-30T16:45+01:00 · Konto c3 · eine Scheibe: MU.3 m-springervorposten

## Ergebnis dieser Runde

- Drei positive Vorposten aus London, Slawisch und Caro-Kann: Ne5, gedeckt vom Bauern d4, kein schwarzer Nachbarbauer kann e5 erreichen; der Springer greift zugleich den Turm f7 an. Werte +2,34/+2,37/+2,87, jeweils Abstand 0, T26/MultiPV 3.
- Viertes geht vorposten-london-tausch: Ne5 Bxe5 dxe5, Bauernrücknahme auf dem Vorposten (+2,29, 0,04 hinter dem Bestzug).
- Zwei Einzelstein-Gegenbeispiele mit gleichem Inventar: vorposten-london-f6 (Bauer f6 statt f5, fehlt halt, Ne5 fxe5, −4,19, Verlust 5,71, besser Bxh6) und vorposten-london-tausch-d3 (Bauer d3 statt d4, fehlt deckung, Ne5 Bxe5, −3,76, Verlust 5,61, besser d4).
- Neues Brettprädikat springervorposten (Deckung, mögliche Vertreiberbauern, Rücknahmen). Katalogbedingungen jetzt halt/deckung (vorher halt/wirkung).
- Ehrlichkeitshinweis für die Filme: Der Abstand zum Zweitbesten ist klein (Slawisch cxd5 +2,17, Caro Nb3 +2,52, London Bxh6 +1,56); in london-tausch sind c5/Bxh6 je +2,33. Der Vorteil kommt großteils aus der konstruierten schwarzen Stellung (Bxh6 gxh6). Der eigentliche Beleg ist der Paarabstand (5,71 / 5,61).
- Vollständiger JSON-Vergleich gegen HEAD: nur m-springervorposten geändert (bedingungen, in +e-slawisch, geht, gehtNicht).

## Prüfungen

- node tools/check.mjs: Exit 0, 144 Lektionen, drei bekannte Hinweise.
- node tools/kurs-muster.mjs --check: Exit 0.
- node --test tests/*.test.mjs: Exit 0, 2064 Tests, 2061 pass, 0 fail.
- Rechnung: /tmp/schachcoach-kurse/muster/vorposten/t26/muster3.json (eine Lieferung, nichts verworfen, keine Fehler). Logs unter /tmp/schachcoach-kurse/muster/vorposten/.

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
| 13 | m-springervorposten | 4 | 2 |
| 26 | m-griechisches-geschenk | 6 | 8 |
| 31 | m-zugzwang | 3 | 2 |

Noch ohne Stellungsbelege, in Rangfolge:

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

MU.3 nächste einzelne Scheibe: m-doppelschach (Rang 14), danach m-dauerschach (15). Zuerst neueste Antwortdatei lesen. Je mindestens drei geht aus drei Eröffnungen und zwei gehtNicht als Einzelsteinpaare mit gleichem Inventar, je eine verletzte Bedingung. T26/MultiPV 3, vorhandene Stellungen unverändert lassen. MUSTER3/STELLEN3 und Brettprädikate in tools/kurs-muster.mjs ergänzen, nur das neue Muster rechnen (Vorlage /tmp/schachcoach-kurse/muster/vorposten/rechne.mjs, Filter ändern), dann --uebernehmen3 und JSON-Vergleich gegen HEAD. Eine Scheibe je Runde. MU.4-Zweiquellenbelege bleiben offen.
