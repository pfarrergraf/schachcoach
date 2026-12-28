# PW – Prüfwerkzeuge und geprüfte Stellungen

## Nächster Schritt

Integrator: einen ausführbaren nativen Stockfish außerhalb der Tabu-Pfade bereitstellen und seinen absoluten Pfad
in `handoff/answers/pw.md` nennen. Danach `STOCKFISH=/absoluter/pfad node tools/wider.mjs --workers=8` im Worktree
ausführen. Keine Suche unter `.cache/`, kein npm-Rückfall. Anschließend die Befunde aus
`lanes/status/pw-wider.json` prüfen, PW.1 in `tools/check.mjs` aktivieren und PW.2 gemeinsam abschließen;
beide Punkte gehen gemäß TASKS.md zusammen nach main. Noch kein Häkchen setzen, noch nicht bereit melden.

## Stand dieser Runde (28.12.2026, 06:03 MEZ, x1)

- Antwortdatei im Haupt-Checkout fehlt weiterhin.
- `STOCKFISH` ist nicht gesetzt; `command -v stockfish` findet keine Engine. Die sechs geprüften Programmdateipfade liefern keine ausführbare Datei.
- PW.1/PW.2 bleiben blockiert; auch PW.3/PW.4 benötigen native Enginebelege. Keine Lektionen oder Wertedateien geändert, keine Häkchen gesetzt.
- Gate nicht wiederholt, da nur Übergabe und Status geändert wurden. `ready` bleibt `null`.

## Bisheriger Arbeitsstand

- PW.1 vorbereitet: `tools/wider.mjs` sammelt alle 170 Widerlegungen, 553 tatsächlich gezeigte Halbzüge und
  715 verschiedene Stellungen einschließlich der Endstellungen. Das historische Format `w[1] == Fehlzug`
  bedeutet keine weiteren Züge; daher sind es zwei Halbzüge weniger als bei bloßem Aufteilen der Texte.
- Es berücksichtigt sämtliche alternativen Runden, prüft SAN und fordert für jede Stellung alle legalen Züge
  mit endlichen Stockfish-Werten in mindestens Tiefe 20. Endstellungen ohne legalen Zug haben eine leere Zugliste.
- Vorberechnung über `tools/engine.mjs`, ausschließlich mit expliziter nativer Engine; 1 bis 16 Arbeiter, je ein
  Faden. Nach jeder Stellung atomar speichern, bei erneutem Start vollständige vorhandene Werte übernehmen.
- `inspect()` prüft jeden Zug des Bestrafenden gegen den besten Wert, auch spätere Züge. Mehr als 60 unveränderte
  cp Verlust ist ein Fehler, ohne Dämpfung in Gewinnstellungen. Fehlende Werte sind Fehler. Schwächere
  Verteidigungszüge erscheinen separat mit Verlust, bestem Zug und genauer Stellung im maschinenlesbaren Bericht.
- Sieben Tests: vollständiger Bestand, Nebenrunden, Platzhalter, spätere Bestrafungszüge und 60/61-cp-Grenze,
  Verteidigerbericht, fehlende/ungültige Werte, Matt-Endstellung und sichere Engine-Vorauswahl.
- `tools/check.mjs` bleibt bis zur echten Vorberechnung unverändert. Keine synthetischen Enginewerte im Repository,
  keine Lektionen geändert, kein neuer Wertedatensatz vorgetäuscht. PW.1 und PW.2 bleiben offen.

## Blocker

Erneut geprüft am 27.12.2026 (Konto x2): Die Antwortdatei
`/mnt/c/ai/Schachcoach/handoff/answers/pw.md` fehlt weiterhin. `STOCKFISH` ist nicht gesetzt,
`command -v stockfish` liefert keinen Treffer. Auch `/opt/stockfish/stockfish` fehlt.
Kein Tabu-Pfad wurde dafür gelesen. PW.3 braucht ebenfalls echte Tiefe-20-Belege; PW.4 braucht die
getrennten Datensätze aus PW.3. Deshalb kann aktuell kein weiterer offener Punkt vollständig abgeschlossen
werden. Keine Häkchen, keine Bereitmeldung, keine Änderung an Werkzeugen oder Lektionsdaten.

`STOCKFISH` ist nicht gesetzt. `stockfish` ist nicht im PATH; `/usr/games/stockfish`, `/usr/bin/stockfish` und
`/usr/local/bin/stockfish` fehlen. Die automatische Suche des bestehenden Engine-Helfers würde `.cache/` lesen;
das ist ausdrücklich verboten. Native Downloads sind nach der Netzregel für PW nicht erlaubt. Benötigt wird
deshalb ein vom Integrator bereitgestellter Programmdateipfad außerhalb dieser Verzeichnisse.

Beiblatt, Statusbericht und Antwortdatei waren beim Start noch nicht vorhanden; Vorlage war
`handoff/lanes/BEISPIEL.json`. Plan: `docs/vision-2500/PLAN.md`, Abschnitte 5 und 6.

## Prüfung dieser Runde (27.12.2026, 23:54 MEZ)

- Antwortdatei fehlt weiterhin; `STOCKFISH` ist nicht gesetzt. PATH sowie
  `/usr/games/stockfish`, `/usr/bin/stockfish`, `/usr/local/bin/stockfish`,
  `/opt/stockfish/stockfish` und `/tmp/schachcoach-pw/stockfish` liefern keine ausführbare Engine.
- Keine Code- oder Datenänderungen. Alle vier offenen PW-Punkte hängen weiterhin an echten Enginebelegen.
- `node --test tests/*.test.mjs`: Exit 1; 26 von 27 Dateisuiten bestanden (30,1 Sekunden).
  Nur `tests/varianten.test.mjs` scheitert mit `ERR_TEST_FAILURE`; die zusammengefasste Ausgabe
  nennt keine genauere Ursache. Die sieben PW-Tests in `tests/wider.test.mjs` sind grün.
- `node tools/check.mjs`: Exit 0, 144 Lektionen, 16 bestehende Hinweise.
- `ready` bleibt `null`; keine Häkchen in TASKS.md, keine Änderungen an Shared Files.
- Nur Status und Beiblatt aktualisiert; Commitauftrag für diese beiden Dateien an den Runner geschrieben.

## Prüfung

Aktuelle Wiederholung am 27.12.2026 (ohne Codeänderungen):

- `node --test tests/*.test.mjs`: Exit 1; 24 Dateisuiten bestanden, eine fehlgeschlagen
  (`tests/varianten.test.mjs`, insgesamt 25 Dateisuiten; rund 30 Sekunden).
- Einzeldiagnose `node tests/varianten.test.mjs`: derselbe Unterprozess-Test scheitert erneut.
  `r.stdout` ist leer, erwartet wird `/v falle kostet nur/` (Zeile 48). Fünf andere Einzeltests bestehen.
  Die aktuelle Ausgabe belegt keinen EPERM-Fehler; die unten genannte EPERM-Diagnose stammt aus der Vorrunde.
- `node tools/check.mjs`: Exit 0, 144 Lektionen, 16 bestehende Hinweise.
- `git diff --check`: grün. Keine Bereitschaft, solange Enginebelege fehlen und das volle Gate nicht grün ist.

Die sieben neuen Tests laufen lokal ohne Engine. Vollständiges Spur-Gate am 27.12.2026:

- `node --test tests/*.test.mjs`: Exit 0, 262 Tests bestanden, kein Fehler (31 Sekunden).
- `node tools/check.mjs`: Exit 0, 144 Lektionen, 16 bestehende Hinweise.
- `git diff --check`: grün.

Der erste vollständige Testlauf scheiterte am bestehenden Unterprozess-Test `varianten.test.mjs`; in der Sandbox
liefert `spawnSync /usr/bin/node EPERM`. Die erfolgreiche Wiederholung lief außerhalb dieser Einschränkung.

## Befunde zu Lektionen

Noch keine Stockfish-Belege erzeugt. Deshalb gibt es noch keine Liste schwächerer Verteidigungen und keine
belegten Textkorrekturen oder Vorher/Nachher-Werte für PW.2.

## Prüfung dieser Runde (28.12.2026, 00:02 MEZ)

- Antwortdatei fehlt weiterhin. `STOCKFISH` ist nicht gesetzt; PATH und die bereits benannten
  fünf Programmdateipfade liefern keine native Engine außerhalb der Tabu-Pfade.
- Keine Code- oder Datenänderungen, keine Häkchen. Alle PW-Punkte bleiben blockiert.
- `node --test tests/*.test.mjs`: vollständige Wiederholung mit Exit 1, 27 von 28 Dateisuiten
  bestanden (28,6 Sekunden). Nur `tests/varianten.test.mjs` scheitert mit `ERR_TEST_FAILURE`;
  die Sammelausgabe nennt keine genauere Ursache. Der erste Lauf meldete Exit 0, enthielt
  aber keinen vollständigen TAP-Abschluss und wird deshalb nicht als erfolgreicher Gate-Lauf gewertet.
- `node tools/check.mjs`: Wiederholung Exit 0, 144 Lektionen, 16 bestehende Hinweise.
  Der erste Lauf hatte denselben positiven Schluss, aber einen widersprüchlichen Prozessstatus (Exit 1).
- `ready` bleibt `null`. Nur Status und Beiblatt aktualisiert; Commitauftrag an den Runner.

## Prüfung dieser Runde (28.12.2026, 03:02 MEZ)

- Antwortdatei im Haupt-Checkout fehlt weiterhin; `STOCKFISH` ist nicht gesetzt, im PATH steht kein Stockfish.
  Auch `/usr/games/stockfish`, `/usr/bin/stockfish`, `/usr/local/bin/stockfish`,
  `/opt/stockfish/stockfish` und `/tmp/schachcoach-pw/stockfish` sind nicht vorhanden.
- Damit weiterhin kein offener PW-Punkt vollständig ausführbar. Benötigt wird ein ausführbarer nativer
  Stockfish außerhalb der Tabu-Pfade mit absolutem Pfad in der Antwortdatei.
- Keine Code- oder Datenänderungen, keine Häkchen, keine erneuten Gate-Läufe.
  Der zuletzt protokollierte Testfehler bleibt ungeklärt; frühere Gate-Ergebnisse gelten nicht als neue Prüfung.
- `ready` bleibt `null`, `done` bleibt `false`. Nur Status und Beiblatt aktualisiert; Commitauftrag an den Runner.
