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

- **ZG.2 erledigt**: Vorführung auf dem Brett, Tests in `tests/zeigen-ablauf.test.mjs` (Ablauf und Brett mit Ersatz-DOM).
  - `zeigen.js`: `ablauf(schritte, {last, msZeichen=62, msZug=1200, min=1800})` → Bilder
    `{satz, fen, last, zug, felder, figuren, letzt, pfeile:[[von,nach,farbe]], variante, ms}`: je Satz ein Bild der Stellung
    zu Satzbeginn mit den Marken `z=0`, dann je Zug ein Bild nach dem Zug (letzter Zug sichtbar, 1,2 s); Marken ab ihrem Zug.
    Satzdauer = max(min, Zeichen × msZeichen). Zeigt der Text nichts, ist der Ablauf leer (dann keine Vorführung, Brett
    bleibt frei). Farben der Pfeile: `ZFARBE` (hält blau, deckt grün, greift rot, fesselt violett, zielt gelb).
  - `board.js` (ergänzt): `zeig(bild)` / `zeig(null)`. Der echte Stand (`game`, `last`, Pfeile, Zeichen, Hinweise) bleibt
    immer aktuell; während der Vorführung ändern `set`/`arrows`/`badge`/`hint`/`flag` nur ihn und werden am Ende gezeigt.
    `can` liest während der Vorführung `null` (gesperrt, `input()` darf es trotzdem setzen). Antippen oder eine Taste ruft
    `onstop` (sonst `zeig(null)`), ohne auszuwählen. Klassen am Brett: `vf` (Rahmen), `zv` (Kennzeichen „Variante“).
  - `app.js`: `vorfuehren(t, {p, fen, ton})` spielt den Ablauf; `p` = Blase aus `say()`, deren Text in Satz-Spans geteilt
    wird (`.zs`, laufender Satz `.an`, Variante `.zv` kursiv). Beendet durch Antippen, jeden Knopf (`hush()` in `acts`),
    `start()`/`tab()` und den nächsten Aufruf. Mit Ton Takt nach geschätzter Sprechdauer (62 ms/Zeichen ÷ Tempo) und am
    Ende Warten auf `V.quiet()`. Noch **nicht** an `say()` angeschlossen – das ist ZG.3.
  - `prefers-reduced-motion`: die vorhandene Regel in `style.css` schaltet alle Übergänge ab, die Züge springen.
  - `sw.js`: `zeigen.js` in der Liste, `C`/`FASSUNG` = `sc-51`.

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

ZG.3: `vorfuehren` an einer Stelle einbauen: in `say()` (nicht `task`) nach dem Anhängen der Blase
`vorfuehren(t,{p,ton:!!v&&S.voice&&…})`, Stellung vom Aufrufer (neuer optionaler Parameter, sonst Brett). Prüfen, dass
`pause()` die Vorführung abwartet (sonst führt das Brett noch vor, während die Übung schon weiterzieht; deren `B.set` wird erst danach sichtbar):
`pause()` auf `V.quiet()` **und** Ende der Vorführung warten lassen, `still()` nicht. Mehrere `say()` hintereinander:
nur der letzte Text mit Brettbezug wird vorgeführt oder sie reihen sich (entscheiden, Annahme notieren). Sätze, Feldnamen
und Züge antippbar (Spans aus `zeigText` erweitern), Knopf „Zeig es mir“, Einstellung „Erklärungen vorführen“ (von selbst |
nur auf Tippen; Stelle der Spur be in den Einstellungen nicht umbauen). Tests je Übungsform mit echtem Text aus den Daten.
Danach `ready` setzen.

Regeln für ZG.3 (sonst bricht die Abnahme): Tipps verraten nichts (bei ausstehender Eingabe keine Züge der Seite am Zug aus
der aktuellen Stellung, Marken und Pfeile ja); keine automatische Vorführung, solange eine Uhr oder Zeitmessung läuft;
kommt die Stellung vom Aufrufer, gehören `B.last` und `letzter` nicht dazu. Erster Schritt: `board.js` einmal im echten
Browser (Port 8978) prüfen, bevor `say()` angeschlossen wird – bisher nur mit Ersatz-DOM getestet.
