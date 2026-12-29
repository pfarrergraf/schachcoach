# Spur ku – Meisterkurse: Format, Prüfung, Abspieler (Abschnitt KU)

Stand 29.12.2026, Runde 1 (Konto c1).

## Erledigt

- **KU.1** (bereit `2f5c847`, Arbeit in `7d145b7`): `kurse.js` (rein), `tools/kurs-pruef.mjs <id|alle> [--wert] [--texte] [--index]`,
  `kurse/probe-e.json` (London, Opfer auf h7, Hauptfilm endet in Matt, zwei Fragen, eine Abweichung, Kurzfassung Teil 3),
  `kurse/probe-n.json` (zwei Türme setzen matt, zwei Fragen, Übung mit `baum`), erzeugte Werte `kurse/probe-*.wert.json`,
  `docs/meisterkurse/format.md`, `tests/kurse.test.mjs` (13 Tests, darunter je Prüfregel ein Gegenbeispiel).
- Gate: `node --test tests/*.test.mjs` 1520/1520 grün, `node tools/check.mjs` in Ordnung (3 Hinweise, schon auf main).

## Annahmen (selbst entschieden)

- Probekurse heißen `probe-<name>` mit `probe:true` (die Schnittstelle kennt nur `e-`/`n-`); sie stehen nie im Index.
- `pruefe(K, {wert, buch})`: das Modul ist rein, Werkzeug und Tests reichen `book.json` und Werte herein. Ohne Herkunft darf ein Zug nur sein,
  solange Stellung und Zug in `book.json` stehen.
- Herkunft `B` für übliche London-Theoriezüge, die nicht in `book.json` stehen (Probe), `E` für die geprüften Fortsetzungen.
- Werte: nativer Stockfish (`STOCKFISH=$HOME/.local/bin/stockfish`), ein Prozess mit 4 Fäden, 3 s je Stellung, `nice -n 15`.
  Matt aus Sicht von Weiß als `{matt:±n}`; Mattstellungen, Patt und zu wenig Material brauchen keinen Eintrag.
- Zeichen-Toleranzen wie `tests/folgen.test.mjs`; `!?` als Zeichen erlaubt; ein `ok`-Zug darf höchstens 6,5 Punkte verlieren.
- Aussagen-Prüfung bewusst vorsichtig (nur „Figur auf Feld greift/deckt/fesselt … Feld“, „ist matt“, „Schach!“), Grenzen in format.md.
- `link(K, nr)` schreibt immer `&zug=<nr>` (Voreinstellung 1); `nr` ab 1, beide Bilder einer Frage tragen dieselbe Nummer.
- `kurse/index.json` nicht committet (nur Integrator); `stand` = `geprueft`, wenn die Prüfung mit Werten fehlerfrei ist, sonst `entwurf`.

## Nächster Schritt

KU.2: `kurse-lauf.js` mit `spiele(ctx, K, {ab, wert})` auf `Ku.bilder(K)`; Film wie `Fo.zeige`, Halt an Fragen, Antwort über `ctx.zug()`,
`m`/`ok`/`w` (Widerlegung vorspielen, zurück zur Frage)/`sonst`, nach zwei Fehlversuchen Tipp, dann Auflösung; „Ab hier selbst spielen“
gegen `baum`, sonst eine hereingereichte Engine, Rückweg an dieselbe `nr`. Tests `tests/kurse-lauf.test.mjs` mit gedachtem `ctx`.
Einzelheiten im Beiblatt (`next`).
