# Spur VT – Status

Stand: 29. Dezember 2026 · Konto c3 (claude, opus) · Branch `vt`

## Fortschritt

VT.1 fertig (1 von 7). Gate grün: `node --test tests/*.test.mjs` 671 von 671, `node tools/check.mjs` in Ordnung (3 Hinweise, schon auf `main`).
`ready` bleibt `null` bis VT.4 (Auftrag: „Nach VT.4 `ready` setzen“).

## Nächster Schritt

VT.2: `tools/vertiefung.mjs` schreibt `vertiefung.json` für den Piloten (Englund-Gambit nach 1.d4 e5 2.dxe5; London gegen ...c5
mit ...Db6 und gegen ...Ld6; Caro-Kann Vorstoß mit 3...Lf5). Engine `STOCKFISH=$HOME/.local/bin/stockfish`, höchstens 16 Fäden,
Tiefe ≥ 20. Antworten aus `human.json` (höchstens fünf, ab 3 % oder beste Verteidigung), Gründe mit `Vt.bausteine`, Prüfung mit
`Vt.pruefe(E, schluessel, {openings, human, traps, lektionen, folgen, person:[NAMEN, PERSON]})`. Test `tests/vertiefung-daten.test.mjs`.

## VT.1: Format und reines Modul (`vertiefung.js`)

- Schlüssel: EPD wie `begleiter.js` `epd` (vier Felder wie `human.json`); die Stellung ist immer eine, in der der Gegner am Zug ist.
  `zuege` (SAN ab Grundstellung) steht im Eintrag; daraus kommen Name, Prüfung und Anzeige.
- Eintrag: `name` (nur aus `openings.json`, nächste benannte Stellung auf dem Weg; `falle` aus `traps.json` oder dem Titel einer
  Lektion in `quellen`; `motiv` aus `traps.json` oder `THEME`), `versuch` (Art `zurueck`/`angriff`/`falle`, Satz aus `FEST`),
  `antworten` (Anteil und Partien nur aus `human.json`, `partien = round(n·anteil)`, `beste` höchstens einmal), `verwertung`
  (`schritte` ab der Stellung, erster Zug = beste Verteidigung; Ergebnis am Ende vom Brett gezählt), `matts` (`matt`/`falle`, Seite).
  Format im Kopf von `vertiefung.js`.
- Gründe sind Bausteine und werden am Brett geprüft: alle Arten aus `widerlegung.js` und dazu `deckt` und `entwickelt`.
  Ohne gespeicherten Grund leitet `satzZug` die Bausteine vom Brett ab; „stiller Zug“ nur, wenn das Brett nichts hergibt.
- Wörter: Skala aus `widerlegung.js` übernommen (eine Skala in der App): „gewonnen“ ab 995 cp oder Matt, „klarer Vorteil“ ab
  150, „bequemer“ ab 50, sonst „ausgeglichen“; schlechter als −50 aus Sicht des Lernenden: kein Wort. Begründung folgt in
  `docs/vertiefung.md` (VT.7).
- Anteile als Satz: „In vier von zehn Partien spielt Schwarz: Sc6.“, unter 9,5 % in Hundertsteln; die Zahl der Partien steht als
  stumme Zeile darunter („Grundlage: 20.908 Partien auf dieser Spielstärke.“).
- `texte(D)` liefert alle gesprochenen Sätze (mit `de()`), für `tools/stimme.mjs` (siehe Beiblatt `wiring`).
- Tests: `tests/vertiefung.test.mjs` (12), Englund nach 1.d4 e5 2.dxe5 mit den echten Anteilen (20908 Partien; Sc6 39,8 %, d6 25,9 %,
  Lc5 15,9 %, f6 9,0 %, De7 4,5 %), Gegenproben für jede Prüfung.

## Annahmen (offen, ohne Rückfrage getroffen)

- **Person:** „Kein Satz nennt eine Person“ gilt für alle Sätze außer dem Namen der Eröffnung selbst (Englund-Gambit,
  Caro-Kann sind Namen der Eröffnung). Geprüft mit `NAMEN` und `PERSON` aus `warum.js`; deshalb heißt der Gegner in den
  festen Sätzen „Weiß“ oder „Schwarz“, nie „er“ (auch in der Frage: „Schwarz spielt: Sc6. Was jetzt?“ statt „Er spielt …“).
- Die Muster werden `pruefe` übergeben, damit die App `warum.js` (nicht im Service Worker, zieht `lernen.js` nach) nicht mitlädt.

## Lücken

- `traps.json` kennt keine Falle im Englund-Gambit. Name der Falle nur über den Lektionstitel („Englund-Gambit: nicht in die
  Mattfalle laufen“) oder er entfällt.
- Nach 1.d4 e5 2.dxe5 hat `openings.json` keinen eigenen Namen; es gilt der Name nach 1...e5 („A40 Englund-Gambit“).
