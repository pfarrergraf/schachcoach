# Spur ZG – Zeigen: jede Erklärung auch auf dem Brett

## Stand

- **ZG.1 erledigt**: `zeigen.js` (rein, nur `chess.js`), Tests in `tests/zeigen.test.mjs` (Pflichtfall, Satzgrenzen,
  20 Regeln mit je mindestens zwei Beispielen, die greifen, und zwei, die nicht greifen dürfen, Variante, „nichts Falsches
  zeigen“, EPD).
  - `schritte(text, fen, {seite, zugNr, letzter})` → je Satz
    `{text, von, bis, fen, variante, felder:[{feld, at, z, letzter?}], figuren:[{feld, figur, farbe, at, z}],
    pfeile:[{von, nach, art, z}], zuege:[{san, von, nach, fenVor, fenNach, variante, at}]}`. `fen` = Stellung zu Beginn des
    Satzes (frühere Züge des Absatzes eingerechnet); `z` = Marke gilt nach den ersten `z` Zügen des Satzes. Wer einen Satz
    einzeln zeigt (Antippen, ZG.3), startet bei `fen`, nicht bei der echten Stellung. `von`/`bis`/`at` sind Zeichenpositionen [Anfang, Ende) im
    ganzen Text (für Hervorhebung und Antippen in ZG.2/ZG.3). `san` englisch, Anzeige über `de()`. `art` der Pfeile:
    `hält` (auch kontrolliert), `deckt` (auch schützt), `greift` (auch bedroht), `fesselt`, `zielt`.
  - Weitere Exporte: `saetze(text)` (Satzgrenzen, `absatz:true` am letzten Satz eines Absatzes), `istVariante(satz)`,
    `beziehung(fen, von, nach, art)`, `wirkt(fen, von, nach)`.
  - Probe über alle Texte in `warum.json`: 441 Sätze, 228 Züge, 55 Pfeile, 0,2 s. Das ist **keine** Abdeckung: alle Texte
    liefen mit der Stellung vor dem Lektionszug, auch `plan.s` (richtig wäre nach Zug und Antwort aus `f`). ZG.4 muss je
    Text die richtige Stellung nehmen (`warum`, `nicht`: vor dem Zug; `plan`: nach Zug und Antwort) und prüfen, dass der
    erste gespielte Zug eines `warum`-Textes der Zug des Schlüssels ist (Teil nach dem letzten `|`).

## Annahmen (ohne Rückfrage getroffen)

- Züge eines Satzes ohne Variante gelten für die folgenden Sätze desselben Absatzes; Züge einer Variante nur im eigenen
  Satz, danach wieder die Stellung davor. Ein neuer Absatz (Zeilenumbruch) beginnt wieder bei der übergebenen Stellung.
- Variante: Verb am Satzanfang mit Subjekt danach und Komma („Nimmt der Läufer ihn, …“), „Wenn“/„Falls“, Frage am Satzende,
  „Nach …?“ (Zug mit Fragezeichen), Konjunktiv und „kann/kannst/können“.
- Ein nacktes Feld („e4 besetzt das Zentrum“, „hält e5 und d4“) ist ein Feld, kein Bauernzug – außer mit Zugnummer, mit
  „...“ oder direkt neben anderen Zügen („1.e4 e5 2.Sf3“). Ein Zug mit Zugnummer wird nur gespielt, wenn Nummer und Farbe
  zur Stellung passen (bei EPD ohne `zugNr` zählt nur die Farbe). Scheitert ein Zug einer Folge, entfällt der Rest der Folge.
- Ein genannter Zug, der schon auf dem Brett steht (Nummer und Farbe des vorigen Halbzugs, passende Figur auf dem Zielfeld,
  oder `letzter`), wird nicht gespielt; sein Feld trägt `letzter:true`.
- Umschreibung und Notation desselben Zugs („tauschst du auf d6 (11.Lxd6 …)“) ergeben einen Zug.
- „zielt auf“ verlangt vorerst freie Linie (kein Röntgen); in ZG.4 anhand der Abdeckung prüfen.
- Ein Plan aus eigenen Zügen hintereinander („Plan: Nf3, dann Bc4“) zeigt nur den ersten Zug; der zweite wäre ohne
  Gegenzug nicht regelgerecht. In ZG.4/ZG.5 prüfen, ob solche Pläne mit Gegenzug aus den Daten vorgeführt werden.

## Nächster Schritt

ZG.2: Vorführung auf dem Brett. `board.js` nur ergänzen (Markierungen für Felder/Figuren, Pfeile mit `art`, Kennzeichen
„Variante“; vorhandenes Verhalten bleibt), Ablauf in `app.js`: je Satz aus `schritte()` Markierungen und Pfeile, `zuege`
Zug um Zug (`fenVor` → `fenNach`, letzter Zug sichtbar, etwa 1,2 s ohne Ton), danach echte Stellung; Brett während der
Vorführung gesperrt, „Weiter“ oder Antippen des Bretts beendet sie; Stand der Übung unverändert; prefers-reduced-motion
springt. Vorher `board.js` und `say()` in `app.js` lesen; die Stellen der Spuren be und ru nicht umbauen. `zeigen.js` dann
in die Dateiliste von `sw.js` (Cache-Version `C` erhöhen). Für ein Satzende-Signal aus `voice.js` unter `wiring` melden,
bis dahin geschätzte Dauer je Satz.
