# Spur mu – 30.12.2026

## Stand

MU.3 begonnen (b5896b1): allgemeines Gerüst und erstes Muster der Fünfergruppe.
- tools/kurs-muster.mjs: `STELLEN3` (Stellungsliste aller MU.3-Muster; Gegenbeispiel = Partner-Zugfolge mit Halbzug `i` durch `ersatz` ersetzt), `MUSTER3` (Brettmotiv je Muster, Mechanismus je Bedingung als `brett` nach dem Schlüsselzug oder `antwort` = bester Gegenzug), `rechneMuster3` (fortsetzbar, protokolliert verfehlte Schwellen statt abzubrechen), `pruefeMuster3`, `--rechnen3`/`--uebernehmen3`; `rechenwerk` und `pruefeRechnung` aus dem Piloten herausgelöst.
- m-gabel: geht Italienisch Sxf7 (+9,31), London Sc7+ (+6,72), Damengambit Da4+ (+4,57), je bester Zug; gehtNicht London d6 statt d5 (fehlt sicherheit, Dxc7, Verlust 5,90) und Damengambit Sd4 statt Sb4 (fehlt ziele, nur Ke8 im Angriff, besser Dxd4, Verlust 7,41). Tiefe 26, MultiPV 3, vier Fäden, nice 15.
- Keine Stellung doppelt, auch nicht gegen den Piloten.

## Prüfung

- node --test tests/kurs-plan-m*.test.mjs: 12/12 grün.
- npm run check: Exit 0 (144 Lektionen, drei bestehende Hinweise).
- Fremde Leser von muster.json: node --test tests/kurs-stufen.test.mjs tests/kurs-plan-e*.test.mjs: 41/41 grün. tools/stufen.mjs sammelt s/fen aus muster.json; die fünf neuen Gabelstellungen brauchen bei SF einen neuen Lauf `stufen.mjs bauen` (unter wiring).
- Volle Suite laut Integrator (mu-pilot) nicht in der Spur.

## Übergabe

ready = null: Nach TASKS „nach je fünf Mustern ready“; 9345861 ist bereits auf main. MU.3 nicht abgehakt.

## Nächster Schritt

MU.3 fortsetzen mit m-grundreihe (Bedingungen luft, zugang), dann m-ueberlastung (aufgaben, reihenfolge), m-abzug (linie, tempo), m-ablenkung (zwang, ersatz). Je Muster 3 geht aus 3 Eröffnungen + 2 gehtNicht (je eine Bedingung), in `STELLEN3` und `MUSTER3` eintragen. Kandidaten: /tmp/schachcoach-kurse/muster/mu3/suche.mjs `<seeds.json> <out.json>` (flach Tiefe 14, Einzelstein-Mutationen, Ziele/Schlagantwort); danach `STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/kurs-muster.mjs --rechnen3 /tmp/schachcoach-kurse/muster/mu3/t26`, `--uebernehmen3 …/muster3.json`. Seeds aus traps.json: Abzug Russisch `e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 d5 d3 Nf6` → Nc6+. Vorher je Muster Brettmotiv und `brett`/`antwort` je Bedingung in `MUSTER3` schreiben und die Ausgabe von suche.mjs (heute gabelspezifisch: ziele, schlagtZiel) daran anpassen; alle vier Muster in einem `--rechnen3`-Lauf.
