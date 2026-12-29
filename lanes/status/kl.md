# Spur KL – Status

Stand: 29. Dezember 2026 · Konto c1 (claude, opus) · Branch `kl`

## Fortschritt

KL.1 fertig (1 von 6; in TASKS.md abgehakt). Gate grün im Worktree: `node --test tests/*.test.mjs` 1163 von 1163,
`node tools/check.mjs` in Ordnung (3 Hinweise, schon auf `main`).

## Nächster Schritt

KL.3 (Stufe 2 und 3, `k8`): `lektionen(stufe, gruppe)` in `kinder/stufen.js` mit Daten in `kinder/stufen/2.json` und
`kinder/stufen/3.json`. Themen wert, gedeckt, ungedeckt, tausch, drohung („Was will er?“); matt1, mattdame, mattturm,
grundreihe, schaefermatt (setzen und abwehren). Je Thema mindestens zwei Lektionen mit je drei Aufgaben „allein“, Schritte
`zeig`, `zusammen`, `allein`, `spiel`. Lösungen in `tools/kinder.mjs` mit derselben Prüfung wie die Prüfung (`soll`, `fehler`,
Stockfish-Fenster OK 130 / LÜCKE 200, Tiefe 20) prüfen und als `sf` speichern; Test `tests/kl-stufen.test.mjs`. Danach `ready`.
Offen: wie `lektionen()` im Browser an die JSON kommt (Vorschlag wie bei der Prüfung: `laden(daten)` je Stufe).

## KL.1 Prüfung (kinder/pruefung.js, kinder/pruefung.json)

- 69 Aufgaben, 23 Themen aus Stufe 0 bis 4, je Thema drei eigene Stellungen (alle von Hand gebaut, keine fremden Vorlagen).
  Arten: `felder` (Züge einer Figur, Schach gebende Figur, Fluchtfelder, ungedeckte Figur, „Was will er?“), `zug` (schlagen,
  Rochade, Umwandlung, en passant, Wert, gedeckt, Matt in einem Zug, Dame, Grundreihe, Schäfermatt setzen und abwehren,
  Gabel, Fesselung, Spieß, Abzug), `wahl` (Matt/Schach/kein Schach; Matt/Patt/weiter).
- Prüfung der Lösungen (`tools/kinder.mjs`): Regeln, Felder und Matt leitet chess.js ab (`soll`), der Test vergleicht jede
  Aufgabe damit. Wert, gedeckt, Taktik und Schäfermatt-Abwehr: Stockfish Tiefe 20, MultiPV über alle Züge; richtig ist jeder
  Zug höchstens 130 cp unter dem besten, jeder andere liegt mindestens 200 cp darunter (gespeichert unter `sf`, das Gate
  rechnet nichts). Dazu die Gestalt: Gabel greift zwei Figuren an, Spieß und Abzug geben Schach (Abzug durch eine andere
  Figur), Fesselung bindet eine Figur an den König, Wert und gedeckt schlagen.
- Ablauf (`kinder/pruefung.js`): Beginn in Stufe 2, Block je Stufe bis vier Aufgaben zu verschiedenen Themen; bestanden mit
  drei richtigen, nicht bestanden mit zwei falschen, nach vier reichen 2,5 (Tipp zählt halb). Bestanden eine Stufe höher,
  sonst tiefer, bis die Grenze steht; Ergebnis = erste Stufe, die noch nicht sitzt (5, wenn bis 4 alles sitzt). Aufgaben aus
  Ergebnis-Stufe und Nachbarn füllen bis 8 auf, höchstens 14, ab 270 s keine neue (offener Block zählt dann als nicht bestanden).
  Zustand ist reines JSON, Zufall aus `seed` und Zahl der Antworten; `vorher` (Kennungen des letzten Laufs) sorgt für andere
  Stellungen bei der Wiederholung.
- Simulation (Test, 200 Läufe je Kind): kennt nichts → 0, kennt die Züge → 1, kennt die Regeln → 2, verschenkt Figuren
  (kann aber Matt) → 2, kann einfache Taktik (Gabel, Fesselung, nicht Spieß, Abzug) → 4; immer genau, 8 bis 14 Aufgaben,
  bei 30 s je Aufgabe unter fünf Minuten. Einmal Pech: Stufe bleibt in allen Läufen gleich.
  Mit Zufall (sicher 90 %, sonst Raten nach Art der Aufgabe), 2000 Läufe: richtige Stufe 96,7 / 92,2 / 94,0 / 94,0 / 79,0 %,
  im Mittel 8,1 bis 9,6 Aufgaben. Das Taktik-Kind landet in 10,6 % eine Stufe höher (Spieß oder Abzug erraten) und in 5,8 %
  zwei tiefer (zweimal Pech in Stufe 2).
- Sprache: Test prüft höchstens 12 Wörter je Satz (`k8`), kein „Dann“ am Satzanfang, kein Lob ohne Grund, keine
  Verniedlichung, keine zwei gleichen Satzanfänge hintereinander, kein Satzanfang in mehr als einem Viertel der Erklärungen;
  Ergebnis ohne Zahl. Zweiter Durchgang nur über die Sprache von Hand: Bruchstücke zu Sätzen gemacht, Satzanfänge gestreut.
- Schnittstelle, Ergänzungen (nur zusätzliche Felder): Aufgabe hat `stufe`, `seite` (Farbe des Kindes, unten; bei Matt und
  Patt erkennen ist Schwarz am Zug, `seite` bleibt `w`), `warum` (Erklärung nach der Antwort) und bei
  `art:'wahl'` die Liste `wahl:[{k8}]`. Daten kommen über `laden(daten)` (JSON einmal holen, dann `start` usw.). `richtig(a,
  eingabe)` prüft eine Eingabe. `start({gruppe, seed?, vorher?})`. `kinder/stufen.js` hat schon `STUFEN`, `NAMEN`,
  `stufeVon`, `text`; `lektionen()` liefert bis KL.2/KL.3 `[]`.
- Stimme: 122 feste Texte (188 verschiedene Sätze) in `pruefung.json`, noch nicht vertont. Der Ergebnissatz setzt sich aus
  „Das klappt schon: X und Y.“ und „Wir starten mit: <Stufe>.“ zusammen; ein `texte()` wie `vtTexte` folgt bei Bedarf.
