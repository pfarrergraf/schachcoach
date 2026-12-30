# Spur MU – König im Zentrum (30.12.)

## Ergebnis dieser Runde

Eine Scheibe von MU.3: `m-koenig-im-zentrum` (Rang 8), drei geht und zwei gehtNicht, T26/MultiPV 3, vier Fäden, nice 15. Keine Quellenbehauptung und keine Änderung an Shared Files.

- `zentrum-caro`: Damenopfer, Doppelschach und Matt in drei; Abstand 0. Folge: Qd8+ Kxd8 Bg5+ Ke8 Rd8#. Die Zuleitung enthält legale Turm-/Springertempi, um das Einzelsteinpaar d1/e2 zu ermöglichen; konstruierte Analysevariation, keine historische Partie.
- `zentrum-hollaendisch`: Staunton-Gambit, Qh5#, Abstand 0. Gegenbeispiel `zentrum-hollaendisch-g6`: g6 statt g5 versperrt die Diagonale, Qh5 gxh5; fehlt linien. Schlüsselzug −9,63 aus Weißsicht, Verlust 14,16; besser fxg6.
- `zentrum-spanisch`: schwarzer Schlüsselzug Qxe4+, beste Verteidigung Qe2 Qxe2+ Kxe2 Kxf7. Wert −6,31 aus Weißsicht, Abstand 0. Die Folge endet mit dem Springergewinn.
- `zentrum-caro-re2`: Turm e2 statt d1, Qd8+ Kxd8 verliert die Dame ohne ausreichende Kompensation; fehlt opfer. Wert −10,48, Verlust 18,83; besser Rxe4.
- Brettprädikat `zentrumschach`: Linienfigur gibt Schach gegen König auf d/e in seinen drei hinteren Reihen. Tests schließen blockierte Linie, Flügelkönig, zentrales Endspiel und reines Springerschach aus. Beide Bedingungen und das Doppelschach sind geprüft.
- Regressionstest für gekürzte Lehrfolgen berücksichtigt jetzt vollständige Mattfolgen und sofortiges Matt ohne nachfolgende PV. Für nicht beendete Folgen bleibt die bisherige strenge Kürzungsbedingung erhalten.
- Vollständiger JSON-Vergleich vor/nach Übernahme: alle bisherigen Muster und sämtliche übrigen Katalogmetadaten unverändert.

## Vollständige Stellungsreihen in Rangfolge

| Rang | Muster | geht | gehtNicht | Beleg |
| ---: | --- | ---: | ---: | --- |
| 1 | m-gabel | 4 | 2 | Stockfish |
| 2 | m-grundreihe | 4 | 2 | Stockfish |
| 3 | m-ueberlastung | 4 | 2 | Stockfish |
| 4 | m-abzug | 3 | 2 | Stockfish |
| 5 | m-ablenkung | 3 | 2 | Stockfish |
| 6 | m-bauernhebel | 3 | 2 | Stockfish |
| 7 | m-zwischenzug | 3 | 2 | Stockfish |
| 8 | m-koenig-im-zentrum | 3 | 2 | Stockfish |
| 11 | m-f7-f2 | 3 | 2 | Stockfish |
| 26 | m-griechisches-geschenk | 6 | 8 | Stockfish |
| 31 | m-zugzwang | 3 | 2 | Stockfish und Tablebase |

11 Stellungsreihen, 67 Stellungen (39 geht, 28 gehtNicht).

## Offene Stellungsreihen in Rangfolge

9 `m-freibauer`, 10 `m-spiess`, 12 `m-hinlenkung`, 13 `m-springervorposten`, 14 `m-doppelschach`, 15 `m-dauerschach`, 16 `m-fesselung-e-linie`, 17 `m-turm-siebte`, 18 `m-ungleiche-rochaden`, 19 `m-offene-linie`, 20 `m-laeuferpaar`, 21 `m-schlechter-laeufer`, 22 `m-offene-h-linie`, 23 `m-isolierter-damenbauer`, 24 `m-schwache-felderfarbe`, 25 `m-opfer-e6-f7`, 27 `m-rueckstaendiger-bauer`, 28 `m-blockade`, 29 `m-ersticktes-matt`, 30 `m-minoritaetsangriff`, 32 `m-patt`, 33 `m-festung`, 34 `m-unterverwandlung`.

## Weitere offene Abnahmen

- MU.4: nur der Pilot hat einen Partiebezug mit einer Quelle; Zweiquellen-Belege fehlen. Für das neue Muster kein Quellenfeld erfunden.
- MU.3/MU.5 bleiben offen; keine TASKS-Häkchen.

## Gate

- `node --test tests/*.test.mjs`: vollständig gelaufen, 173/187 Testdateien bestanden, 14 Sandbox-Ausnahmen. Zweiter voller Lauf nach Korrektur des Matt-Regressionschecks.
- Eigene Datei `node tests/kurs-plan-m3.test.mjs`: 23 Tests bestanden, 0 Fehler; im vollen Schlusslauf ebenfalls grün.
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise.
- Fremde fehlgeschlagene Testdateien sind mit main identisch. Gezielt wiederholt: lokale Server `listen EPERM`, synchrone Unterprozesse (`git`, `ffmpeg`, Node) `spawnSync … EPERM`, `be-messung` schreibgeschützter uv-Cache (os error 30). Bei profil/varianten bestätigt ein Diagnose-Wrapper an den betroffenen spawnSync-Aufrufen ebenfalls error.code EPERM und leere erwartete Prozessausgaben. Keine Fremddatei geändert. Runner muss das volle Gate außerhalb der Sandbox fahren; bereit gemäß Spurregel.
- Betroffen: `be-messung.test.mjs`, `kurs-film-bild.test.mjs`, `kurs-film-kern.test.mjs`, `kurs-film-meta.test.mjs`, `kurs-film.test.mjs`, `kurs-seite-browser.test.mjs`, `kurse-london.test.mjs`, `kurse-nachtrag.test.mjs`, `kurse-pilot-muster.test.mjs`, `kurse-serie-e-italienisch.test.mjs`, `kurse-serie-m.test.mjs`, `profil.test.mjs`, `syntax.test.mjs`, `varianten.test.mjs`.
- Logs: `/tmp/mu-gate-tests-final.log`, `/tmp/mu-gate-check.log`, `/tmp/mu-eigene-tests.log`, `/tmp/mu-gate-diagnose.log`, `/tmp/mu-be-messung-detail.log`, `/tmp/mu-profil-spawn.log`, `/tmp/mu-varianten-spawn.log`.

Rechnungen und fortsetzbare Zwischenstände: `/tmp/schachcoach-kurse/muster/zentrum/t26/`; Suche `/tmp/mu-zentrum-suche*.mjs`, Vorprobe `/tmp/mu-zentrum-probe.mjs`, gefilterter Rechenlauf `/tmp/mu-zentrum-lauf.mjs`. Keine neuen Abhängigkeiten.

## Nächster Schritt

MU.3 nächste einzelne Scheibe: m-freibauer (Rang 9), danach m-spiess (10). Je drei geht aus drei Eröffnungen und zwei gehtNicht als Einzelsteinpaare mit gleichem Inventar, T26/MultiPV 3, Folge bis zum Motivgewinn. Zuerst Katalog-Bedingungsschlüssel lesen, Brettprädikat und MUSTER3/STELLEN3 ergänzen. rechneMuster3 auf das neue Muster filtern, Zwischenstände unter /tmp/schachcoach-kurse/muster/, dann --uebernehmen3. Vorhandene Stellungen unverändert lassen. Eine Scheibe je Runde; MU.4-Zweiquellenbelege bleiben offen.
