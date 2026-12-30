# Spur MU – Musterkatalog

Stand: 2026-12-30T20:50+01:00 · Konto c3 · eine Scheibe: MU.3 m-fesselung-e-linie

## Ergebnis dieser Runde

- m-fesselung-e-linie (Rang 16), vier geht, T26/MultiPV 3, Abstand 0:
  - fessel-russisch (e-russisch, Halbzug 22): Turm e1 fesselt Springer e5 an König e8, d4 O-O-O dxe5 (+6,03; ohne Fesselzug Nbd2 +1,18).
  - fessel-russisch-dame (e-russisch, Halbzug 17, Schwarz): Dame e7 fesselt Springer e4 an König e1, d5 Be3 dxe4 (−4,85; ohne Nxe4 −0,52).
  - fessel-vierspringer (e-vierspringer, Halbzug 20): Re1 fesselt Springer e4, Re1 O-O Rxe4 (+6,27).
  - fessel-philidor (e-philidor, Halbzug 33, Schwarz): Turm e8 fesselt Läufer e4 an Dame e1, Bf5 Nd2 d5 Bf2 c5 b4 dxe4 (−2,85; ohne Fesselangriff a5 +4,13).
- Zwei Einzelstein-Gegenbeispiele mit gleichem Inventar:
  - fessel-russisch-be6 (fehlt bindung): schwarzer Läufer e6 statt g4 steht zwischen Springer und König, d4 Nxf3+ (+0,04), besser Ng5 (+4,09).
  - fessel-philidor-f3 (fehlt druck): weißer Bauer f3 statt f4 deckt Läufer e4, Bf5 Qb1 (+5,13), besser d5 (0,00).
- Neue Prädikate eFesselung, tausch (Schlagabtausch mit legalen Zügen), reingewinn (Material über die Folge minus bester Rückschlag). Italienisch f4 verworfen: Weiß holt den Läufer d5 sofort zurück (reingewinn 1).
- Katalog: in jetzt e-russisch, e-philidor, e-vierspringer; Bedingungstexte präzisiert. JSON-Vergleich gegen HEAD: nur m-fesselung-e-linie (bedingungen, in, geht, gehtNicht).

## Prüfungen

- node --test tests/*.test.mjs: Exit 0, 2124 Tests, 2124 pass, 0 fail (auch nach Testnachschärfung 90ddc3c0).
- node tools/check.mjs: Exit 0, 144 Lektionen, drei bekannte Hinweise.
- node tools/kurs-muster.mjs --check: Exit 0.
- Rechnung: /tmp/schachcoach-kurse/muster/fessel/t26/muster3.json. Logs unter /tmp/schachcoach-kurse/muster/fessel/.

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
| 14 | m-doppelschach | 4 | 2 |
| 15 | m-dauerschach | 4 | 2 |
| 16 | m-fesselung-e-linie | 4 | 2 |
| 26 | m-griechisches-geschenk | 6 | 8 |
| 31 | m-zugzwang | 3 | 2 |

Noch ohne Stellungsbelege, in Rangfolge:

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

MU.3 nächste Scheibe: m-turm-siebte (Rang 17), danach m-ungleiche-rochaden (18). Zuerst neueste Antwortdatei lesen. Je mindestens drei geht aus drei Eröffnungen (aus = tatsächliche Zugfolge, nicht der Scan-Startpunkt) und zwei gehtNicht als Einzelsteinpaare, je eine verletzte Bedingung. Vorlagen unter /tmp/schachcoach-kurse/muster/fessel/: scan.mjs (Detektor über alle legalen Züge, Engine nur bei Treffer), dbg2.mjs (Paarsuche ohne Engine über alle Treffer), mut.mjs (Paare mit Engine), pruef.mjs (T18 + bis), rechne.mjs (T26; STOCKFISH=/home/benjamin_graf/.local/bin/stockfish, nice -n 15, höchstens 4 Fäden insgesamt), dann --uebernehmen3 und JSON-Vergleich gegen HEAD. Prozesse nur per PID beenden (pkill -f trifft die eigene Shell). m-turm-siebte ist ein Strukturmuster: „Plan trägt“/„Plan trägt nicht“ mit gerechnetem Abstand; eventuell Folge-Prädikat über reingewinn. MU.4 bleibt offen.
