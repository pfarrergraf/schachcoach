# Spur MU – Musterkatalog

## Ergebnis dieser Runde

Eine Scheibe: mu-gabel1 vollständig geliefert.

- Viertes positives Gabelbeispiel angehängt: `gabel-london-koenig-turm`, Eröffnung `e-london`, zehn Halbzüge bis zur Übungsstellung.
- Echte König-Turm-Gabel: `Nc7+ Kd7 Nxa8`. Vor dem Schlüsselzug haben König und Turm legale Züge; keine bereits gefangene Figur als zweites Ziel.
- Stockfish Tiefe 26, MultiPV 3, vier Fäden, nice 15: +6,19 aus Weißsicht, Abstand zum besten Zug 0. Folge endet nach drei Halbzügen beim Turmgewinn; vollständige Varianten bleiben im Rechnungsbeleg.
- Neuer Sachtest prüft bewegliche Ziele, Schach, beste Königsantwort und den Schlag des Turms auf a8.
- Alle bisherigen Kennungen, Stellungen, Folgen, Rechnungen und Katalogeinträge bleiben unverändert. Beim Übernehmen wurde die vollständige vorherige JSON gegen das Ergebnis ohne den einzigen neuen Eintrag verglichen.
- Keine Shared Files geändert. Kein TASKS-Häkchen: MU.3–MU.5 bleiben insgesamt offen.

## Gate

- `node --test tests/kurs-plan-m*.mjs`: 3/3 Dateien grün.
- `node tools/kurs-muster.mjs --check`: grün, 32 Muster aktuell.
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise.
- Vorgeschriebenes `node --test tests/*.test.mjs` vollständig ausgeführt: 174/187 Testdateien grün, 13 fremde Dateifehler. Alle drei MU-Dateien auch in diesem Lauf grün. Fremde Fehler gemäß Antwortdatei nicht untersucht. Der Runner fährt das volle Gate außerhalb dieser Sandbox vor dem Merge; bekannte fremde Befunde hindern die Übergabe nicht.
- `git diff --check`: grün.
- `ready:true` im Commitauftrag; die SHA trägt ausschließlich der Runner ins Beiblatt ein.

Logs, Kandidatenprüfung und fortsetzbare Rechenablage: `/tmp/mu-gabel/` (eigene.log, aktuell.log, gate-tests.log, gate-check.log, t26/).

## Nächster Schritt

MU.3: m-bauernhebel als nächstes Muster nach Rang bearbeiten. Danach mu-patt1 (Patt und Unterverwandlung ergänzen; Häufigkeit des griechischen Geschenks prüfen). mu-gabel1 ist erledigt: viertes echtes Gabel-geht angehängt, vorhandene Kennungen und Stellungen unverändert. Eine Scheibe je Runde. MU.4 und MU.5 bleiben offen.
