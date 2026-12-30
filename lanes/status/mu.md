# Spur mu – 30.12.2026

## Stand

Eine Scheibe dieser Runde: MU.3 m-abzug (Rang 4) vollständig geliefert. Damit sind m-gabel, m-grundreihe, m-ueberlastung und m-abzug vorhanden; MU.3–MU.5 bleiben insgesamt offen.

- Brettprüfung `abzug(c, zug)` in `tools/kurs-muster.mjs`: eigene Linienfigur greift nach dem Schlüsselzug durch dessen geräumtes Ausgangsfeld einen König, wertvolleren oder ungedeckten Stein an. Bereits offene Linien, verbleibende Blocker und der gezogene Angreifer selbst zählen nicht.
- Drei geht: Italienisch Ng5 (+6,27), Caro-Kann-Vorstoß Nxf5 (+6,23), London mit Schwarz Nxd2 (−6,41 aus Weißsicht). Alle drei sind in der Wurzelrechnung bester Zug.
- Zwei gehtNicht: Caro-Kann mit Läufer g5 statt e3 (`linie`, Nxf5 Qxg5, −2,67; Abstand 11,91; besser Bxd8); Italienisch mit Bauer e3 statt e4 (`tempo`, Ng5 Qxg5, −6,29; Abstand 7,07; besser e4). Beide Paare versetzen tatsächlich nur einen Stein, ohne Materialänderung.
- Sämtliche Rechnungen: nativer Stockfish, Tiefe 26, MultiPV 3, vier Fäden, nice 15. Cache und Rohrechnungen dieser Runde: `/tmp/mu-abzug/t26/`. Kein Netz, keine GPU.
- `kurse/plan/muster.json` und `docs/meisterkurse/muster.md` aus dem Werkzeug erzeugt. Tests prüfen die drei konkreten Abzugslinien, beste Verteidigungen, verletzte Bedingungen, reine Einzelstein-Paare und falsch vertauschte Bedingungen.

## Prüfung

- `node --test tests/kurs-plan-m*.test.mjs`: Exit 0, beide Testdateien bestanden.
- `node tools/check.mjs`: Exit 0; 144 Lektionen, drei bekannte Hinweise.
- `node --test tests/*.test.mjs`: Exit 1; 179 Testdateien, 170 bestanden, neun fehlgeschlagen (be-messung, kurs-film-bild, kurs-film, kurs-seite-browser, kurse-london, kurse-nachtrag, profil, syntax, varianten). Keine der fehlgeschlagenen Testdateien wurde geändert. Der Datei-Reporter nennt nur ERR_TEST_FAILURE; eine konkrete Sandbox-Ursache wird daher nicht behauptet. Fremde Tests gemäß mu-pilot nicht untersucht. Der Runner prüft das volle Gate vor dem Merge.
- `git diff --check`: grün.
- Protokolle: `/tmp/mu-abzug/own-tests.log`, `/tmp/mu-abzug/check.log`, `/tmp/mu-abzug/all-tests.log`, `/tmp/mu-abzug/t26.log`.

## Übergabe

`handoff/lanes/mu.commit.json` fordert den gezielten Commit der sechs geänderten Dateien und `ready: true` an. Die ready-SHA trägt ausschließlich der Runner ein. TASKS.md bleibt unverändert, weil noch kein weiterer vollständiger MU-Abnahmepunkt abgeschlossen ist.

## Nächster Schritt

MU.3 m-ablenkung (Rang 5; Bedingungen zwang und ersatz) als nächste einzelne Scheibe liefern. Suchgrundlage: 81 legale verlängerte Partiefolgen unter `/tmp/mu-abzug/spiele.json` (dauerhaftes Original nur lesend unter `$HOME/.local/share/schachcoach/kurse/muster/mu3/ueber/spiele.json`). Vorgehen: Brettprüfung/MUSTER3-Eintrag, mindestens zwei geht und zwei reine Einzelstein-Gegenbeispiele aus drei Eröffnungen; beide Bedingungen abdecken; STELLEN3 ergänzen; nur neue Stellungen über `rechneMuster3(ordner, auswahl)` bei Tiefe 26 rechnen, `--uebernehmen3`, Tests und Doku. Danach mu-patt1: Patt als Rettung und Unterverwandlung aufnehmen, Rang des griechischen Geschenks prüfen.
