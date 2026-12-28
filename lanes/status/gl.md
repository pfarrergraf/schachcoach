# Spur GL – Gegenlesen

## Nächster Schritt

GL.3: Sprache der Blickschule und des Begleiter-Piloten prüfen: du-Form, ein Gedanke je Satz,
verständlich bei 1400, deutsche Notation in der Anzeige. Nur diese Scheibe bearbeiten.
Vorher `handoff/lanes/gl.json` und, wenn vorhanden, `/mnt/c/ai/Schachcoach/handoff/answers/gl.md` lesen.
GL.4 erst danach und nach dem im Plan verlangten WA-Stand bearbeiten.

## GL.2 – Begleiter (28.12.2026)

Abgeschlossen. Alle 160 Einträge des Piloten nach Stellung und Textgruppe gegengelesen, alle 36 Gruppen erfasst.
Neun Texte in acht Gruppen korrigiert; dadurch ändern sich 48 Einträge. `begleiter.json` ausschließlich mit
`node tools/begleiter.mjs --ohne-engine` neu erzeugt; Satzliste in `docs/begleiter.md` nachgeführt.
Die Bewertungen und die empfohlenen Repertoirezüge bleiben unverändert.

### Befunde und Korrekturen

1. **Falsche Fesselung nach …Lg4:** Mit Bauer e2 zwischen Springer f3 und Dame d1 liegt keine Fesselung an die Dame
   vor. Der Text benennt jetzt den tatsächlichen Angriff auf f3. Der Plan setzt einen Springer auf d2 voraus,
   statt ihn auch dann erneut dorthin zu schicken, wenn er schon dort steht.
2. **Falsche Deckung von Db6 durch c5:** Der schwarze Bauer c5 deckt b4 und d4, nicht b6. Die Begründung zu dxc5
   erklärt jetzt den Bauerngewinn vor der Entwicklung gegen die Dame.
3. **Db3 nach …Lf5 zum Teil illegal:** In drei der vier Stellungen versperrt Bauer c2 noch den Weg d1–b3.
   Der Plan nennt deshalb zuerst c3.
4. **Bauernhebel zu früh empfohlen:** Zusätzliche eigene Rechnungen prüfen 53 konkrete Alternativen, davon acht
   mit mehr als 25 cp Verlust. Bei der Kette c4/d5 verliert sofortiges e4 in einem Fall 656 cp, bei anderen
   53–130 cp. Der Text verlangt jetzt ausdrücklich die Vorbereitung der Hebel; er befiehlt sie nicht sofort.
5. **Se5 vor Abschluss der Entwicklung:** Drei Gegenrechnungen liegen 36–67 cp hinter dem besten Zug.
   Die Anweisung nennt jetzt die Entwicklung als Voraussetzung.
6. **c3 deckt b2 nicht:** Der Text zu …c5/…Sc6 unterscheidet jetzt die Stütze für d4 von der nötigen Antwort gegen
   …Db6. Der Text zu …Db6/c3 verlangt anhaltende Deckung von b2, statt vor der Rückkehr nach d1 zu warnen,
   obwohl die Dame in allen acht Ausgangsstellungen noch auf d1 steht.
7. **Schon gespieltes Sf3:** Die Aufbauanweisung beschreibt jetzt Zielfelder für die Figuren statt einer
   Zugfolge, deren erster Zug in einer der beiden Stellungen bereits erledigt ist.
8. **Drohungs-Grenzfall begründet stehen gelassen:** Alle 20 ausgewählten Drohungen bestätigt, darunter beide
   Kostenextreme. 19 Fälle erfüllen die Schwelle mit frischer Tiefe 20. Bei `6h` ergeben sich zunächst nur
   128 cp statt der gespeicherten 180 cp. Die Wiederholung mit Tiefe 24 und MultiPV 8 für die eigene Stellung
   ergibt 164 cp; …cxd4 bleibt der beste Freizug und bestätigt somit die gespeicherte Drohung. Die separate
   Suche nach dem Drohzug bei Tiefe 23 ergibt 133 cp Verlust: Such- und Horizonteffekt, kein exakter Messwert.
   Beide Rechnungen sind erhalten; die Produktionswerte wurden deshalb nicht ersetzt.

### Prüfung und Belege GL.2

- `tests/begleiter-gegenprobe.test.mjs`: 2/2 direkt grün. Unabhängige Brettprüfungen für alle 160 Einträge und
  jede der 36 Textgruppen; außerdem Legalität, Tiefe, Rechenweg und unveränderter Quellenstand der 20 Gegenrechnungen.
- `handoff/lanes/gl-begleiter-pruefung.json`: alle frischen Drohungsrechnungen samt SAN-/UCI-Hauptvarianten,
  Erstprüfung und gesonderter Vertiefung. Werkzeug: `tools/begleiter-gegenprobe.mjs` mit explizitem `STOCKFISH`;
  erst ohne Zusatz, bei Grenzfällen anschließend `--vertiefen`. Acht Fäden für die Stichprobe, vier für die Vertiefung.
- `handoff/lanes/gl-begleiter-planproben.json`: 53 zusätzliche eigene Alternativrechnungen mit EPD, Zug und Verlust;
  normal Tiefe 20, nach dem Kandidaten Tiefe 19, vier Prozesse mit je einem Faden. Dient als Befundbeleg,
  nicht als neue Bewertung der Produktionsdaten.
- Keine GPU, keine Live-Aufrufe, keine Tabu-Pfade benutzt. Antwortdatei war bei Rundenbeginn nicht vorhanden.
- Gate: `node tools/check.mjs` Exit 0, 144 Lektionen und die drei bekannten Gambit-Hinweise.
  `node --test tests/*.test.mjs` Exit 1: 47/49 Testdateien grün, ausschließlich `syntax.test.mjs` und
  `varianten.test.mjs` scheitern erneut an Kindprozessen in der Sandbox. Details direkt geprüft; Protokolle
  `/tmp/gl-tests-final.log`, `/tmp/gl-check-final.log`, `/tmp/gl-syntax.log`, `/tmp/gl-varianten.log`.
  Gemäß ausdrücklicher Sandbox-Ausnahme bereit; der Runner führt das volle Gate vor dem Merge aus.
- Keine Nachinstallation erforderlich. BE/Stimme übernimmt die neun neuen festen Sätze bei der ohnehin
  vorgesehenen Einbindung; Vertonung erst nach Freigabe. Die App hat weiterhin Text als Rückfall.

## GL.1 – Blickschule (28.12.2026)

Abgeschlossen. Keine sachliche Korrektur an den Produktionsdaten erforderlich.

- Alle zwölf festen Folgen vollständig durchgegangen: 84 Bilder und 234 Sätze. Gegnerzug, neu angegriffene Figuren,
  offene Linien, relative und absolute Fesselungen, ungedeckte Figuren, Drohung, Schachs und Schlagzüge,
  Fehlerzug, Widerlegung und empfohlener Zug passen zur gezeigten Stellung. Notation der ausgegebenen Züge deutsch.
- Zusätzlich prüfen die fünf vorhandenen Folgentests alle 90 erzeugbaren Folgen: 618 Bilder und 1690 Sätze,
  einschließlich Pfeilen, Bausteinen, Platzhaltern, legalen Übergängen und Bewertungen. Direkter Testlauf: 5/5 grün.
- Eigene Gegenrechnung: genau 20 Aufgaben je Klasse, darunter alle zwölf festen Folgen und je 16 über die übrigen
  Aufgaben verteilte Stellungen. Native Stockfish-Rechnungen mit Tiefe 20, MultiPV 3, Freizug und bei stillem bestem Zug
  zusätzlicher Drohungsrechnung. Acht Prozesse mit je einem Faden, keine GPU, kein Zugriff auf den BS-Zwischenspeicher.
- Ergebnis: 60/60 Klassen unabhängig bestätigt. Für Drohung und Chance bleibt auch der stärkste Zug in jeder der
  40 Stichproben gleich. Die beiden neuen Tests prüfen die Stichprobendeckung, den aktuellen Produktionsdatenstand,
  die Legalität aller gespeicherten Hauptvarianten und die Klassifikation aus den frischen Rechenwerten. Direkt: 2/2 grün.

## Befundliste GL.1

1. **Keine falsche Brettbehauptung in den Folgen gefunden.** Die Aussagen stimmen mit Figuren, Angriffen und
   Zugfolgen überein. Relative Fesselungen an wertvollere Figuren sind korrekt als solche zugrunde gelegt;
   die Fesselung an den König wird getrennt sprachlich benannt. Keine Produktionsdatei von Hand verändert.
2. **Abweichende Engine-Zahlen bewusst stehen gelassen.** Gegen die vorberechnete Vollanalyse (MultiPV 99) schwanken
   die frischen Bewertungen mit MultiPV 3 um höchstens 66 cp bei Drohung, 192 cp bei Chance und 24 cp bei Ruhig.
   Alle 60 Klassenbedingungen bleiben erfüllt. In zwölf ruhigen Stellungen wechselt der bevorzugte Zug;
   diese Klasse verlangt mehrere ähnlich gute Züge. Das ist kein Beleg für falsche Daten und rechtfertigt keinen
   Neuaufbau des gesamten Aufgabenpakets. Die Gegenprobe ersetzt deshalb keine Produktionswerte.
3. **Zwei bestehende Sandboxfehler im Gesamt-Gate.** `tests/syntax.test.mjs`: `spawnSync /usr/bin/node EPERM`.
   `tests/varianten.test.mjs`: Kindprozess liefert bei der CLI-Prüfung leere Ausgabe statt des erwarteten Fehlertexts.
   Ein isolierter `spawnSync(process.execPath, ['--version'])` meldet ebenfalls `error: EPERM`.
   Keine Änderung an diesen fachfremden Tests; gemäß Spurregel bereitzumelden, volles Gate durch den Runner.

## Reproduktion und Belege

- `STOCKFISH=$HOME/.local/bin/stockfish node tools/blickschule-gegenprobe.mjs`
- Frische Rechnungen: `handoff/lanes/gl-blickschule-pruefung.json` (FEN, Bestandswerte, neue Bewertungen und PVs).
- Offlineprüfung: `tests/blickschule-gegenprobe.test.mjs` und `tests/blickschule-folgen.test.mjs`.
- Gateprotokolle dieser Runde: `/tmp/gl-tests-final.log`, `/tmp/gl-check-final.log`.
  Sandboxdetails: `/tmp/gl-syntax.log`, `/tmp/gl-varianten.log`.

## Spur-Gate GL.1 (vorherige Runde)

Die vorgeschriebenen Befehle wurden im Worktree ausgeführt.
`node tools/check.mjs`: Exit 0, 144 Lektionen, drei bestehende Gambit-Hinweise (damiano, fishing-pole, kg-trap).
`node --test tests/*.test.mjs`: Exit 1, 47 Testdateien, 45 bestanden, ausschließlich die beiden oben beschriebenen
Sandboxfehler. Bereitmeldung gemäß ausdrücklicher Sandbox-Ausnahme; der Runner muss das volle Gate ausführen.

Keine Nachinstallation erforderlich. Die Gegenrechnung nutzt den vorhandenen nativen Stockfish.
