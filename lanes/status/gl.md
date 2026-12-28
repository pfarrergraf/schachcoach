# Spur GL – Gegenlesen

## Nächster Schritt

GL.2: Alle Piloteinträge des Begleiters in `tools/begleiter-notizen.json` und `begleiter.json` prüfen, insbesondere
`gegnerplan` und `plaene`; 20 Drohungen unabhängig mit Stockfish nachrechnen. Nur diese Scheibe bearbeiten.
Vorher `handoff/lanes/gl.json` und, wenn vorhanden, `/mnt/c/ai/Schachcoach/handoff/answers/gl.md` lesen.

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

## Spur-Gate

Die vorgeschriebenen Befehle wurden im Worktree ausgeführt.
`node tools/check.mjs`: Exit 0, 144 Lektionen, drei bestehende Gambit-Hinweise (damiano, fishing-pole, kg-trap).
`node --test tests/*.test.mjs`: Exit 1, 47 Testdateien, 45 bestanden, ausschließlich die beiden oben beschriebenen
Sandboxfehler. Bereitmeldung gemäß ausdrücklicher Sandbox-Ausnahme; der Runner muss das volle Gate ausführen.

Keine Nachinstallation erforderlich. Die Gegenrechnung nutzt den vorhandenen nativen Stockfish.
