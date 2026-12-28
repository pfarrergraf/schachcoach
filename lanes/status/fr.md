# Spur FR – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `fr`

## Fortschritt

FR.3 und FR.1 fertig (2 von 4). Gate grün: `node --test tests/*.test.mjs` 593 von 593, `node tools/check.mjs` in Ordnung (3 Hinweise, schon auf `main`).

## FR.3: König und Bauer gegen König exakt

- `kpk(fen)` in `faustregeln.js` -> `{ergebnis:'gewinn'|'remis', bauer:'w'|'b', grund, endspiel}` oder `null` (keine KPK-Stellung oder illegal).
  „gewinn“ = die Seite mit dem Bauern gewinnt.
- Ergebnis aus einer Rückwärtsanalyse über alle 196 608 Stellungen (Bauer normiert auf Weiß, Linien a–d), beim ersten Aufruf gerechnet
  (gut 250 ms), danach im Speicher. Umwandlung: Dame oder Turm gewinnt, außer die Figur hängt oder Schwarz ist patt. Damit exakt, auch bei
  Patt, Randbauer und Zugzwang.
- `grund` erklärt nur und entscheidet nichts: Gewinn `quadrat` (König außerhalb des Quadrats, Zugrecht eingerechnet), `schluesselfelder`
  (König der Bauernseite auf einem Schlüsselfeld), sonst `opposition`; Remis `randbauer`, `opposition` (Verteidiger vor dem Bauern), sonst
  `quadrat`. `endspiel` = Übung aus `endspiele.js` (quadrat, schluesselfelder, opposition, halten, randbauer).
- Beleg: `tools/faustregeln.mjs --kpk`, 200 Zufallsstellungen (Auswahl fest vor der Rechnung, mulberry32 mit FNV-1a(SAAT)), natives
  Stockfish Tiefe 26, Grauzone 50..300 cp würde auf Tiefe 40 nachgerechnet (kam nicht vor). In `faustregeln-wert.json` unter `kpk`.
  `tests/faustregeln-kpk.test.mjs`: alle 200 gleich (122 Gewinn, 78 Remis), Übungen aus `endspiele.js`, Zugrecht-Fälle, `null`-Fälle.

## FR.1: Katalog, Erkennung, Abwicklung, Anwendung

- `KATALOG` (zwölf Regeln) in `faustregeln.js`: je `regel`, `gilt`, `nicht`, `art` ('rat' = der Zug folgt ihr, 'warnung' = er verstößt),
  `pruefung` ('endspiel' = Vorhersage gegen das Ergebnis der Abwicklung, 'zug' = Abstand zum besten Zug, `K.GUT_CP` 50), `verweis`
  (Übung aus `endspiele.js` oder Lektion), `vor` (Wort für den Kontrollsatz). Alle festen Sätze in `FEST`, Schwellen in `K`.
- `erkenne(fen, zug)`: Zug-Regeln nur vom Brett (Tausch-Gedanke über `widerlegung.absicht` plus Materialvorsprung; Bauerntausch im
  Nachteil; Dame gegen offenen König; Quadrat als Läufer oder Jäger; Bauernraub in der Eröffnung; Rochade; Turm auf offene/halboffene
  Linie oder siebte Reihe; Springer an den Rand; Schach). `endRegel(fen, ich)`: KPK, Turmendspiel mit genau einem Mehrbauern,
  ungleichfarbige Läufer – aus dem Material am Ende der Abwicklung.
- `abwicklung(fen, zug, rechne, {tausch})`: beste Folge, solange geschlagen oder umgewandelt wird oder das Schach eines Schlagzugs
  pariert wird (stille Schachs zählen nicht, sonst läuft jede Dauerschach-Folge mit; beim Pflichtfall waren es sonst 12 Halbzüge). Beim
  Tausch-Gedanken nimmt der Gegner zuerst auf dem angebotenen Feld. Endspielname aus dem Material, Ergebnis über `kpk()` exakt, sonst
  `K.GEWINN_CP` ±200.
- `anwendung(fen, zug, rechne)`: Vorrang = `urteilKurz` sagt „fehler“ und `widerlegung()` gewinnt Material oder setzt matt; dann ist
  `text` nur der Kontrollsatz (Frage 4 aus `blickschule.SCHRITTE`), die Widerlegung liefert der Aufrufer zuerst. Sonst drei Sätze
  (Gedanke/Faustregel, Bedingung, „Hier …“ mit Abwicklung oder Zugabstand und Grund). SAN bleibt englisch wie in `widerlegung.js`,
  übersetzt mit `de()`.
- Pflichtfall eingefroren: `tools/faustregeln.mjs --pflicht` (Stockfish nativ, Tiefe 22, MultiPV alle) zeichnet jede Stellung auf, nach
  der `anwendung()` fragt (8 Stellungen) -> `faustregeln-wert.json` unter `anwendung.pflicht`. Ergebnis: Absicht Turmtausch mit
  Mehrbauer, Vorrang (Widerlegung beginnt Dg4+ f5), Kontrollsatz; Abwicklung Txd8+ Kxd8, Damenendspiel ausgeglichen, „Der Vorsprung
  bleibt, reicht hier aber nicht zum Gewinn.“
- Tests `tests/faustregeln.test.mjs` (9): Katalog und Verweise, Erkennung je Zug-Regel passt/passt nicht, Endspiel-Regeln, Ergebnis,
  Prüfung je Regel gilt/gilt nicht mit Grund, Abwicklung mit Stub, Pflichtfall, Anwendung ohne Regel.
- `widerlegung.folge` endet im Pflichtfall nach Dxf5+ mit „gewinnt einen Bauern“ (Endregel: erster Materialgewinn ohne Rückschlag); der
  Turmverlust (Kb8 Txd8+) steht dahinter. Eigene Hilfe `verlustLinie()` geht die schon gerechnete Zeile des Zugs bis FOLGE_MAX entlang und
  nimmt den größten Gewinn: `vorrang.verlust` = Turm und Bauer (n 6, bis Txd8+). Unter `wiring` für WL gemeldet.
- Abnahme FR.1 „Tests je Regel mit den vier belegten Stellungen“ schließt der Test aus FR.2 (anwendung() auf allen 48 Stellungen, Regel
  und `pruefung.gilt`); FR.1 testet je Regel die Erkennung und gilt/gilt nicht mit erfundenem Ergebnis.
- Für GL.5: Satz drei im Pflichtfall („Der Vorsprung bleibt, reicht hier aber nicht zum Gewinn.“) folgt der Zeile auf Tiefe 22 (Dauerschach
  nach Dd4+); PLAN 16 nennt auf Tiefe 26 Dh4+ und Dxh7. Verweis 'sechste' beim Tausch in ein Damenendspiel passt schwach; mit Vorrang
  wäre die Blickschule das natürlichere Weiterüben (BE.17).

## Nächster Schritt

FR.2: In `tools/faustregeln.mjs` je Regel vier Beispielstellungen (zwei „gilt“, zwei „gilt nicht“, je `{fen, zug}`) neben
`ANW_FAELLE` eintragen und mit `--pflicht` (umbenennen in `--anwendung`, rechnet alle Fälle) einfrieren; Test: `anwendung()` mit
`anwendungRechne` ergibt für jede Stellung die Regel, `pruefung.gilt` wie erwartet und keine offenen Platzhalter. Vorher jede Stellung
einmal mit Stockfish prüfen. Dieser Test schließt auch die Abnahme von FR.1. Danach FR.4 (`docs/faustregeln.md`, Test hält `KATALOG`, `K` und `FEST` mit dem Dokument gleich).
