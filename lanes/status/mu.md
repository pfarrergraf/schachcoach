# Spur mu – 30.12.2026

## Stand

`mu-sparen1` ist durch `mu-weiter1` (Integrator 04:30) aufgehoben. Diese Runde: eine Scheibe, das Grundreihenpaar als reine Steinversetzung. MU.3–MU.5 bleiben offen; TASKS.md unverändert.

- `grundreihe-drache-zweite-rb3` ersetzt durch `grundreihe-drache-zweite-g2`. Partner bleibt `grundreihe-drache-zweite`. Einziger Unterschied: weißer Bauer g2 statt g3. Die Zugspur ersetzt Halbzug 46 (`g3`) durch `h3`; der h-Bauer erreicht h4 danach über h3. Figuren- und Bauerninventar sind gleich, genau zwei Felder unterscheiden sich.
- Mechanismus `luft`: Der Bauer g2 verstellt dem schwarzen Turm c2 die zweite Reihe Richtung h2. Folge `Qd1+ Rxd1 Rxd1+ Kh2`; nach `Rxd1+` ist `Kh2` der einzige legale Zug. Tiefe 26: Qd1+ +10,34 aus Weißsicht, besser `Qd2` (Matt in 7 für Schwarz). Schwellen von `pruefeMuster3` erfüllt.
- Werkzeug: Der Inventarvergleich ist jetzt eine harte Paarbedingung in `pruefeMuster3` (vorher nur Warnung in `--check`). Die Ausnahme und ihr Hinweistext in der Dokumentation sind entfernt.
- Direkter Vergleich mit HEAD: alle übrigen 40 Stellungen und alle Katalogfelder außerhalb von geht/gehtNicht unverändert. Neu gerechnet wurden nur die zwei Stellungen des neuen Gegenbeispiels.
- Fundstelle: frühere Suche `$HOME/.local/share/schachcoach/kurse/muster/mu3/luft-snap.json` (Inventar damals nicht geprüft). Lauf dieser Runde unter `/tmp/mu-grund2/` (Cache-Kopie, `muster3.json`, Protokolle).

## Prüfung

- `node --test tests/kurs-plan-m*.test.mjs`: 21 bestanden, 0 fehlgeschlagen.
- `node tools/check.mjs`: Exit 0; 144 Lektionen, drei bekannte Hinweise.
- `node --test tests/*.test.mjs`: Exit 0; 1780 von 1780 bestanden.

## Übergabe

Commit `feat(mu): Grundreihenpaar als reine Steinversetzung` mit `ready` im Beiblatt. ka kann `m-grundreihe` ohne den Einwand zu rb3 verwenden.

## Nächster Schritt

Zuerst die offenen WERKZEUG-Punkte aus `mu-gegen1` in `tools/kurs-muster.mjs`: spätere Gegnerzüge jeder Folge gegen Alternativen rechnen und strukturierte Brettbehauptungen prüfen, damit neue Stellungen bei Ankunft geprüft sind. Danach gemäß `mu-weiter1` `m-gabel` vollständig machen: ein viertes geht mit echter Gabel (`mu-gabel1`: beide Ziele könnten ziehen, eines fällt), Paare mit gleichem Inventar. Dann MU.3 nach Rang (m-bauernhebel), danach `mu-patt1`.
