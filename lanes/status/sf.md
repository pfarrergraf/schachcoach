# Spur sf – Stand

## Erledigt
- SF.2: `kurse/stufen.json` (328 Stellungen, 97 kB): die 20 Kernstellungen samt Weg dorthin, je Kern die Stellungen nach den drei häufigsten Antworten jeder Stufe, London-Buchfolge, Filmpartie, Meisterabfragen, Muster-`s`/`fen`/`stat`. Sieben Stufen, online und Brett getrennt, unter n = 100 nur `[n]`.
- SF.3: `docs/meisterkurse/stufen.md` mit Quellen, Lizenzen, Partien je Stufe, Bedenkzeit, Grenzen, drei Beispielen (1.e4: 1400 e5, 2200 c5; 1.d4: 1400 d5, 2200 Sf6; Italienisch nach 2…Sc6: 1400 Lc4, 2200 Lb5).
- Werkzeug `tools/stufen.mjs`: kein Vollbaum mehr (Map-Überlauf), sondern feste Schlüsselmenge (`schluessel`, auch als Datei über `--schluessel`). `bauen` zählt aus den Rohdaten; `bauen --chargen` aus den Zählchargen des Rohdatenlaufs vom 29.12. Beide Pfade lieferten für eine Broadcast-Datei und Kopf-Teil 5/16 identische Zählungen.
- Gate in der Spur: `node --test tests/kurs-stufen.test.mjs` 16/16, `node tools/check.mjs` grün (volle Suite nach Anweisung nicht gefahren).

## Offen
- SF.1 nicht abgehakt: Zugbaum bis Halbzug 40 ist durch die Schlüsselmengen-Zählung ersetzt (Anweisung 30.12. 00:07); wartet auf Bestätigung.
- Englund: keine GM-Partie an der Kernstellung (Daten, kein Fehler).

## Nächster Schritt
Nach Merge SF.1 nach Bestätigung abhaken. Bei neuen Abweichungen/Fallen/stat oder Kursen `node tools/stufen.mjs bauen` neu laufen lassen und committen.
