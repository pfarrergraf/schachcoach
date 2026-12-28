# Spur RU – Status

Stand: 29. Dezember 2026 · Konto c3 (claude, opus) · Branch `ru`

## Fortschritt

RU.1 fertig (1 von 8). Gate grün: `node --test tests/*.test.mjs` 666 von 666, `node tools/check.mjs` in Ordnung
(3 Hinweise, schon auf `main`). `ready` bleibt bis RU.3 leer (Abschnitt RU: ready nach RU.3 und nach RU.6).

## RU.1: Verwandte finden (`unterschied.js`, Commit 73aa53a)

- Nähe = .45 eigener Aufbau + .15 Gegner + .2 Bauernstruktur + .2 gemeinsamer Weg (je Jaccard bzw. Anteil),
  Schwellen `minEigen` .6, `minNaehe` .6; höchstens drei Verwandte, zuerst bis zu zwei Musterkarten mit Nähe ab .7,
  je Zug eine Verwandte. Begründung in `docs/unterschied.md`.
- Annahme: Vorgänger auf demselben Weg zählen als Verwandte (die Pyramide liegt im Pflichtfall sechs Halbzüge weiter
  vorn; der Satz „dein Läufer steht schon auf …“ aus dem Auftrag setzt das voraus).
- Pflichtfall „Springer e5 und f4“: Läuferopfer (…b6 statt …De7, e4 hier spielbar), Pyramide, dann Ld3 (Vorgänger).
- Abdeckung: alle 1 115 Weiß- und 1 235 Schwarz-Stellungen mit eigenem Zug haben Verwandte, über 90 % mit hier
  spielbarem Zug der Verwandten. Laufzeit beider Bäume rund 2 s. Gleicher Zug heißt gleiches Von- und Nach-Feld oder gleicher SAN-Text (Sbd2 und Sd2 sind derselbe Zug).

## Nächster Schritt

RU.2: `tools/unterschied.mjs` → `unterschied.json`, `unterschied-wert.json` (Merkmal, jetzt, dortHier, hierDort mit
Stockfish-Folgen, Tiefe ≥ 18). Einzelheiten im Beiblatt unter `next`.
