# Spur mu – 30.12.2026

## Stand

MU.3: m-gabel, m-grundreihe und m-ueberlastung geliefert (Rang 1–3), zuletzt dieser Kopf.
- m-ueberlastung (neu): Brettbedingung `ueberlastet(c, zug)` – ein Verteidiger deckt das Zielfeld des Schlüsselzugs und ist einziger Verteidiger eines weiteren angegriffenen Steins.
  - geht: London Rxe4 (Bauer d5 deckt e4 und Turm c4; dxe4 Nxc4; Abstand 0,26), Slawisch Bxa5 (räumt c7, Turm a8 muss a5 und c8 decken; Rxa5 Rxc8#, deshalb Nxg3 statt Rückschlag; Überschneidung mit Abzug im warum genannt), Caro-Kann Zweispringer Rxa5 (aus: e-caro-kann) (Läufer c3 deckt a5 und d4; Bxa5 exd4), Italienisch Qxg6 (Bauer f7 deckt g6 und e6; fxg6 Bxe6). Werte 7,3–8,5, Tiefe 26.
  - gehtNicht: London Springer f4 statt e5 (aufgaben: c4 nicht angegriffen; Verlust 4,43, besser Nh5), Caro-Kann Turm f5 statt f1 (reihenfolge: Überlastung steht am Brett, doch Rxe5+ kommt dazwischen; Verlust 7,25, besser exd4).
- Suchwerkzeuge unter `$HOME/.local/share/schachcoach/kurse/muster/mu3/`: ueber.mjs (Theorielinien + Selbstspiel, Cache `ueber/spiele.json` mit 81 verlängerten Partien – für Abzug/Ablenkung wiederverwenden), ueber-echt.mjs (dynamischer Filter: Rücknahme des Verteidigers, dann schlägt der Angreifer den zweiten Stein), ueber-paar.mjs (Einzelstein-Partner, klassifiziert aufgaben/reihenfolge). Ältere Vorlagen opfer.mjs, luft.mjs.

## Prüfung

Aktuelle Runde (Konto x1, 30.12.2026):
- `node --test tests/kurs-plan-m*.test.mjs`: Exit 0; beide Testdateien bestanden.
- `node tools/check.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`: Exit 0; 144 Lektionen, drei bekannte Hinweise.
- `node --test tests/*.test.mjs`: Exit 1; Ausgabe nennt `tests/be-messung.test.mjs` als fehlgeschlagen und enthält keine abschließende Gesamtzählung. Diese Testdatei ist gegenüber main unverändert. Kein Eingriff in fremde Tests. Gemäß Integrator-Antwort mu-pilot übernimmt der Runner das volle Gate.
- `git diff --check`: grün.
- Protokolle dieser Runde: `/tmp/mu-own-tests.log`, `/tmp/mu-check.log`, `/tmp/mu-tests.log` (lokal, nicht Teil des Commits).

## Übergabe

Integrator-Antwort mu-ready1 verlangt die sofortige Übergabe der gelieferten Muster. Die bisherige Wartebedingung „erst nach fünf Mustern“ ist aufgehoben. MU.3 bleibt offen; Abzug und Ablenkung folgen in weiteren Runden. Der Runner setzt die ready-SHA nach dem Commit.
Offen aus Antwort mu-patt1 (kein Vorrang, nach den fünf Mustern): Patt als Rettung und Unterverwandlung als Muster aufnehmen; Rang des griechischen Geschenks prüfen.

## Nächster Schritt

m-abzug (Rang 4, Bedingungen linie, tempo; siehe kurse/plan/muster.json). Vorgehen wie Überlastung: Brettfunktion in tools/kurs-muster.mjs (Abzug: der gezogene Stein gibt eine Linie einer Langschrittfigur auf ein Ziel frei), MUSTER3-Eintrag, Suche mit Kopie von ueber.mjs (Cache spiele.json wiederverwenden, nur Filter tauschen), echt-Filter, Partner, STELLEN3, rechnen3 bei t26, uebernehmen3, Test. Danach m-ablenkung (zwang, ersatz). Zuvor den jetzigen Stand gemäß mu-ready1 integrieren lassen.
