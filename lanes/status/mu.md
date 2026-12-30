# Spur MU – Musterkatalog

Stand: 2026-12-30T18:10+01:00 · Konto c3 · eine Scheibe: MU.3 m-doppelschach

## Ergebnis dieser Runde

- Vier positive Doppelschach-Stellungen, T26/MultiPV 3, jeweils Abstand 0:
  - doppel-italienisch (Zweispringer/Max Lange, 8…Qa5 9.Nxe4 Bf5?): Nf6+ Kd8 Re8#.
  - doppel-schottisch (Schottisches Gambit, 8…Qh5 9.Nxe4 Bg4?): Nf6+ Kd8 Re8#.
  - doppel-schottisch-dame (8…Qd6 9.Nxe4 Bg4?): Nf6+ Kd8 Re8#.
  - doppel-russisch (Russisch, konstruiert): Nxd6# sofort. Nf6# ist ein gleichwertiges zweites Doppelschachmatt.
- Zwei Einzelstein-Gegenbeispiele mit gleichem Inventar:
  - doppel-italienisch-be6 (Buchzug 9…Be6 statt Bf5, fehlt doppelt): Der Läufer sperrt die e-Linie, Nf6+ gxf6, −7,75, Verlust 7,77, besser Neg5.
  - doppel-schottisch-dame-bd7 (Läufer d7 statt g4, fehlt koenig): Der Läufer deckt e8, nach Kd8 ist Re8 kein Matt; +0,61, Verlust 12,49. Besser ist Nxd6+, selbst ein Doppelschach (Springer und Abzug des Turms e1), das die Dame gewinnt.
- Neues Brettprädikat doppelschach (Schachgeber, angegriffener gezogener Stein, Fluchtzüge ohne Matt in eins). Bedingungsschlüssel doppelt/koenig unverändert, kurz-Texte präzisiert; in ergänzt um e-schottisch.
- Ehrlichkeitshinweis: Drei der vier geht zeigen dasselbe Max-Lange-Netz (zwei Zugfolgen: Zweispringer und Schottisches Gambit). Nur doppel-russisch hat ein eigenes Netz; dessen schwarze Wartezüge …b6/a6/h6/b5 sind konstruiert.
- Vollständiger JSON-Vergleich gegen HEAD: nur m-doppelschach geändert (bedingungen, in, geht, gehtNicht).

## Prüfungen

- node tools/check.mjs: Exit 0, 144 Lektionen, drei bekannte Hinweise.
- node tools/kurs-muster.mjs --check: Exit 0.
- node --test tests/*.test.mjs: Exit 0, 2072 Tests, 2072 pass, 0 fail.
- Rechnung: /tmp/schachcoach-kurse/muster/doppel/t26/muster3.json (eine Lieferung, nichts verworfen, keine Fehler). Logs unter /tmp/schachcoach-kurse/muster/doppel/.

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
| 26 | m-griechisches-geschenk | 6 | 8 |
| 31 | m-zugzwang | 3 | 2 |

Noch ohne Stellungsbelege, in Rangfolge:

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

MU.3 nächste einzelne Scheibe: m-dauerschach (Rang 15), danach m-fesselung-e-linie (16). Zuerst neueste Antwortdatei lesen. Je mindestens drei geht aus drei Eröffnungen und zwei gehtNicht als Einzelsteinpaare mit gleichem Inventar, je eine verletzte Bedingung. T26/MultiPV 3, vorhandene Stellungen unverändert lassen. MUSTER3/STELLEN3 und Brettprädikate in tools/kurs-muster.mjs ergänzen, nur das neue Muster rechnen (Vorlage /tmp/schachcoach-kurse/muster/doppel/rechne.mjs mit STOCKFISH=/home/benjamin_graf/.local/bin/stockfish und nice -n 15, Filter ändern; Kandidatensuche: doppel/q.mjs, doppel/mut.mjs, doppel/ml.mjs), dann --uebernehmen3 und JSON-Vergleich gegen HEAD. Eine Scheibe je Runde. MU.4-Zweiquellenbelege bleiben offen.
