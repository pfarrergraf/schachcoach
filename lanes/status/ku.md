# Spur ku – Meisterkurse: Format, Prüfung, Abspieler (Abschnitt KU)

Stand 29.12.2026, Runde 2 (Konto c1).

## Erledigt

- **KU.1** (bereit `2f5c847`, Arbeit in `7d145b7`): `kurse.js` (rein), `tools/kurs-pruef.mjs <id|alle> [--wert] [--texte] [--index]`,
  `kurse/probe-e.json` (London, Opfer auf h7, Hauptfilm endet in Matt, zwei Fragen, eine Abweichung, Kurzfassung Teil 3),
  `kurse/probe-n.json` (zwei Türme setzen matt, zwei Fragen, Übung mit `baum`), erzeugte Werte `kurse/probe-*.wert.json`,
  `docs/meisterkurse/format.md`, `tests/kurse.test.mjs` (13 Tests, darunter je Prüfregel ein Gegenbeispiel).
- Gate: `node --test tests/*.test.mjs` 1520/1520 grün, `node tools/check.mjs` in Ordnung (3 Hinweise, schon auf main).
- **KU.7a** (bereit `462d254`, Arbeit in `4f1f150` und `462d254`): Nachtrag in `kurse.js`: `stufe`, `tiefer`, `muster`-Verweise, Musterkurs `art:'muster'`, Falle `art:'falle'`,
  Schritt `{stat}`, Quelle `art:'partie'` (Züge nachgespielt), Merkspruch als Kennung; neu `hinweise()`, `quer()`, `mischung()`, `kern()`, `merkspruch()`.
  `kurs-pruef` zeigt Hinweise (kursübergreifend bei `alle`). Probekurs `kurse/probe-m.json`, `probe-e.json` mit Falle, `stat`-Schritt und `tiefer`-Teil,
  Probedaten `kurse/probe-stufen.json`, `kurse/probe-merksprueche.json`. `format.md` nachgetragen. Tests `tests/kurse-nachtrag.test.mjs` (12; der Werkzeug-Test läuft je Probekurs, damit Entwürfe anderer Spuren ihn nicht berühren).
  KU.7 bleibt offen, bis (b) im Abspieler fertig ist. Gate: 1553/1553 grün, check in Ordnung.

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
- KU.7a: `pruefe` bleibt bei harten Fehlern (`[]` = gut), die Meldungen des Nachtrags liefern `hinweise()`/`quer()`. „Fehler bei `stand:'geprueft'`“
  heißt: Führt `kurse/index.json` einen Kurs als geprüft, zählen seine Hinweise als Fehler; `geprueft` schreibt das Werkzeug nur ohne Hinweise.
- Falle und Vertiefung sind Nebenteile wie Abweichungen (nicht im Hauptfilm, kein Weiterlaufen von dort); so landet „Nein, weiter“ dort, wo der Kern weitergeht.
- „Richtige Verteidigung als Folge“ als Feld `verteidigung:{s, t}` der Falle. Fehlzug = erster Zug im Teil von der Seite, die hineintappt (davor darf der Köder
  der stellenden Seite stehen); `s` beginnt in der Stellung vor dem Fehlzug. `haeufig.stufe` auch als Schlüssel aus `stufen.json` (`'2500+'`, `'GM'`).
- `haeufig` an der Falle optional (Hinweis, bis `kurse/stufen.json` da ist); Partie-Quelle: `weiss, schwarz, ort, jahr, ergebnis, url` Pflicht.
- `kurse/merksprueche.json` und `kurse/stufen.json` nicht angelegt (KA bzw. SF); Probekurse lesen `probe-merksprueche.json`/`probe-stufen.json`.
  Alter Satz in `merksatz` gilt weiter (Hinweis). Probedaten (Häufigkeiten, Stufenzahlen) sind erfunden und als Probe gekennzeichnet.

## Nächster Schritt

KU.2: `kurse-lauf.js` mit `spiele(ctx, K, {ab, wert})` auf `Ku.bilder(K)`; Film wie `Fo.zeige`, Halt an Fragen, Antwort über `ctx.zug()`,
`m`/`ok`/`w` (Widerlegung vorspielen, zurück zur Frage)/`sonst`, nach zwei Fehlversuchen Tipp, dann Auflösung; „Ab hier selbst spielen“
gegen `baum`, sonst eine hereingereichte Engine, Rückweg an dieselbe `nr`. Tests `tests/kurse-lauf.test.mjs` mit gedachtem `ctx`.
Statistik-Schritte (`b.stat`) im Film vorerst nur mit Text durchlaufen; Tafel, Vertiefungsfrage, Fallen-Kennzeichen, Verweise und Mischung folgen in KU.7b
(nach KU.6). Einzelheiten im Beiblatt (`next`).
