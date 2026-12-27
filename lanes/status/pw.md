# PW – Prüfwerkzeuge und geprüfte Stellungen

## Nächster Schritt

Integrator: einen ausführbaren nativen Stockfish außerhalb der Tabu-Pfade bereitstellen und seinen absoluten Pfad
in `handoff/answers/pw.md` nennen. Danach `STOCKFISH=/absoluter/pfad node tools/wider.mjs --workers=8` im Worktree
ausführen. Keine Suche unter `.cache/`, kein npm-Rückfall. Anschließend die Befunde aus
`lanes/status/pw-wider.json` prüfen, PW.1 in `tools/check.mjs` aktivieren und PW.2 gemeinsam abschließen;
beide Punkte gehen gemäß TASKS.md zusammen nach main. Noch kein Häkchen setzen, noch nicht bereit melden.

## Stand dieser Runde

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

`STOCKFISH` ist nicht gesetzt. `stockfish` ist nicht im PATH; `/usr/games/stockfish`, `/usr/bin/stockfish` und
`/usr/local/bin/stockfish` fehlen. Die automatische Suche des bestehenden Engine-Helfers würde `.cache/` lesen;
das ist ausdrücklich verboten. Native Downloads sind nach der Netzregel für PW nicht erlaubt. Benötigt wird
deshalb ein vom Integrator bereitgestellter Programmdateipfad außerhalb dieser Verzeichnisse.

Beiblatt, Statusbericht und Antwortdatei waren beim Start noch nicht vorhanden; Vorlage war
`handoff/lanes/BEISPIEL.json`. Plan: `docs/vision-2500/PLAN.md`, Abschnitte 5 und 6.

## Prüfung

Die sieben neuen Tests laufen lokal ohne Engine. Vollständiges Spur-Gate am 27.12.2026:

- `node --test tests/*.test.mjs`: Exit 0, 262 Tests bestanden, kein Fehler (31 Sekunden).
- `node tools/check.mjs`: Exit 0, 144 Lektionen, 16 bestehende Hinweise.
- `git diff --check`: grün.

Der erste vollständige Testlauf scheiterte am bestehenden Unterprozess-Test `varianten.test.mjs`; in der Sandbox
liefert `spawnSync /usr/bin/node EPERM`. Die erfolgreiche Wiederholung lief außerhalb dieser Einschränkung.

## Befunde zu Lektionen

Noch keine Stockfish-Belege erzeugt. Deshalb gibt es noch keine Liste schwächerer Verteidigungen und keine
belegten Textkorrekturen oder Vorher/Nachher-Werte für PW.2.
