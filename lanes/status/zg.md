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

- **ZG.3 erledigt**: Einbau an einer Stelle (`say()` in `app.js`), Tests in `tests/zeigen-einbau.test.mjs`.
  - `zeigen.js`: `vorfuehrung(text, {fen, brett, seite, last, eingabe, msZeichen})` → `{schritte, bilder}`; `verdeckt(schritte,
    fen, seite)`. Regel 1 (Tipps verraten nichts): steht eine Eingabe aus, entfallen Züge dieser Seite aus der echten Stellung
    samt allem, was darauf aufbaut (Marken danach, folgende Sätze in der neuen Stellung); Marken, Pfeile, Drohungen und
    Varianten aus anderen Stellungen bleiben. Regel 3: kommt `fen` vom Aufrufer und ist nicht die Stellung des Bretts
    (verglichen ohne Zugzähler), gehören `last`/`letzter` nicht dazu.
  - `app.js`: `say(t, c, v, {fen})` – neuer optionaler Parameter für die Stellung, sonst das Brett in diesem Moment. Jede Blase
    und der Aufgabenkasten `#task` werden in Satz-Spans geteilt; Feldnamen, Figuren mit Feld und Züge sind antippbar (`.zt`):
    Satz → dieser Satz, Zug → Satz bis zu diesem Zug, Feld/Figur → nur dieses Feld mit seinen Pfeilen in der Stellung des Satzes.
    Knopf „Zeig es mir“ (`.zm`, in der Blase) führt die ganze Erklärung noch einmal vor, mit Stimme, wenn sie an ist. Der
    Bezug (Stellung, Brett, letzter Zug, Blickrichtung) wird beim Erscheinen festgehalten; Antippen alter Blasen zeigt ihre Stellung.
  - Von selbst nur, wenn Einstellung „Erklärungen vorführen“ an (Vorgabe, `S.zv!='tippen'`), kein Zug aussteht (`B._can`),
    keine Uhr läuft (`#timer` oder `#clocks` sichtbar), die Übung nicht selbst Pfeile, ein Zeichen oder Hinweise zeigt
    (`zgEigen`: ihre Darstellung hat Vorrang, z. B. „Zeig mir“ aus folgen.js, Blickschule, Lösungspfeile), nicht im
    Aufgabenkasten und nicht bei `stat`-Zeilen.
  - Mehrere `say()` hintereinander **reihen sich** (wie die Stimme, z. B. die Einleitung einer Lektion Satz für Satz); nur der
    letzte in der Reihe wartet mit Ton auf `V.quiet()`. `pause()` wartet zusätzlich auf das Ende der Reihe, `still()` nicht.
  - Beenden (laufende und alle wartenden), in `board.js`: ein erwarteter Zug (`can` gesetzt – deckt `input()`, `bsZugOder`,
    `varianten.js`), `set` mit neuer Stellung, nicht leere `arrows`/`badge`/`hint` der Übung, Antippen oder eine Taste; in
    `app.js`: jeder Knopf in `#acts`, `hush()`, `start()`. Folge: ein `say()` direkt vor `input()` oder vor einem neuen Stand ohne `pause()`
    wird nicht von selbst vorgeführt (bleibt antippbar). So zählt keine Zeitmessung (Start vor `input()`/`choose()` mit neuem
    Brett) die Vorführung mit, und das Brett ist nie gesperrt, wenn ein Zug erwartet wird.
  - Browser (Chromium headless, 390×844, Port 8978): Lektion Italienisch – Einleitung wird Satz für Satz markiert, nach 1.e4
    Grund mit Feldern und Pfeilen, Antippen von „d5“ zeigt d5 mit Pfeil, „Zeig es mir“ spielt erneut, Antippen des Bretts
    beendet; keine Konsolenfehler.
  - Browser „Zeig mir“ (London): Pfeile der Folge sichtbar, keine zweite Vorführung darüber, keine Konsolenfehler.
  - Einstellung: eigener Block „Erklärungen“ unter „Coach“ in den Einstellungen; Stellen der Spur be unverändert.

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

- ZG.3: Zeitmessung heißt Zeit von der Frage bis zur Antwort (Taktik `fast`, Fehlerkarte `sek`, Sicher/Falle, Partieblick,
  Entscheidung); geprüft: vor keiner dieser Messungen läuft eine Vorführung (neuer Stand, `can` oder Aufgabenkasten ohne
  Vorführung). Die Dauer ganzer Abläufe (`sek` in `lektionFertig`, geführte Blickschule `bsMerke`) zählt nicht dazu; sie
  enthält schon heute Stimme und Pausen.
- ZG.3: Grenzwert der Vorführung ohne Ton = Lesedauer (62 ms je Zeichen, mindestens 1,8 s je Satz); Lektionen werden dadurch
  ruhiger, weil `pause()` die Vorführung abwartet.

## Nächster Schritt

ZG.3 ist bereit (Integrator prüft im Browser). Weiter mit ZG.4: `tools/zeigen-abdeckung.mjs` über alle festen Texte mit
ihrer richtigen Stellung (Wege je Übungsform stehen in `tests/zeigen-einbau.test.mjs`, `formen()`); Ergebnis als Abschnitt in
`docs/zeigen.md`; danach Regeln nachschärfen. Bekannte Lücke aus dem Test: Blickschule „Sein Springer auf c6 greift deinen
Bauern auf a7 und deine Dame auf d8 an.“ ergibt drei Figuren, aber keine Pfeile (Verb „greift … an“ mit Besitzwort vor den Zielen).
