# Spur mu – 30.12.2026

## Stand

MU.3: m-gabel und m-grundreihe geliefert (Rang 1, 2), zuletzt 1b5ace05.
- m-grundreihe: geht Caro-Vorstoß Rxd8+, Slawisch Rxc8+, Drache Qxc1# (Matt in 1), neu Drache Qd1+ (Damenopfer; Turm c2 sperrt die zweite Reihe, Rxd1 Rxd1#); gehtNicht Slawisch Qa8 statt Qb6 (zugang, Verlust 4,25) und neu Drache Turm b3 statt c2 (luft: nach Qd1+ Rxd1 Rxd1+ Kf2, Verlust 7,89, besser Qe2). Tiefe 26.
- Nebenbefund behoben: Im warum von grundreihe-drache stand „Weiß droht Qg7 matt“ (falsch, f7 sperrt b7–g7); jetzt „Die Dame f6 greift die Dame g5 an“ (Stockfish: Drohung Dxg5).
- Suchwerkzeuge für weitere Muster unter `$HOME/.local/share/schachcoach/kurse/muster/mu3/`: opfer.mjs (Theorielinien aus linien.json, mit Engine-Selbstspiel um 40 Halbzüge verlängert, nach Fehlzug x Musterfilter) und luft.mjs (Einzelstein-Partner mit Brettbedingung, dann Engine). Vorlage für Überlastung, Abzug, Ablenkung.

## Prüfung

- node --test tests/kurs-plan-m*.test.mjs: 13/13 grün.
- npm run check: Exit 0 (144 Lektionen, drei bestehende Hinweise).
- Fremde Leser von muster.json: node --test tests/kurs-stufen.test.mjs tests/kurs-plan-e*.test.mjs: 41/41 grün. tools/stufen.mjs sammelt s/fen aus muster.json; die fünf neuen Gabelstellungen brauchen bei SF einen neuen Lauf `stufen.mjs bauen` (unter wiring).
- Volle Suite laut Integrator (mu-pilot) nicht in der Spur.

## Übergabe

ready = null: Nach TASKS „nach je fünf Mustern ready“; 9345861 ist bereits auf main. MU.3 nicht abgehakt.

## Nächster Schritt

m-ueberlastung (Rang 3, Bedingungen aufgaben, reihenfolge) nach demselben Schema: mindestens zwei geht, zwei gehtNicht mit verschiedenem fehlt, je Paar ein Stein anders. Dazu MUSTER3-Eintrag (motiv/fehlt am Brett), Stellungen in STELLEN3, rechnen3 bei t26, uebernehmen3, Test. Suche mit opfer.mjs/luft.mjs als Vorlage (Filter auf das Muster umschreiben). Danach Abzug, Ablenkung; nach dem fünften Muster ready.
