# Spur FR – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `fr`

## Fortschritt

FR.3 fertig (1 von 4). Gate grün: `node --test tests/*.test.mjs` 583 von 583, `node tools/check.mjs` in Ordnung (3 Hinweise, schon auf `main`).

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

## Nächster Schritt

FR.1: Katalog der zwölf Regeln in `faustregeln.js` (Erkennung der Absicht aus Zug und Stellung, Abwicklung der besten Folge bis kein
Schlagzug mehr, Endspielname und Ergebnis – für KPK `kpk()`, Anwendung in drei Sätzen, Vorrang der Widerlegung). Tests mit
Stub-`rechne`; der Pflichtfall `2k4r/1qp2p1p/1p6/8/Q7/1P6/2P4P/2KR4 b - - 0 1`, …Td8. Danach FR.2 (Beispielstellungen belegen, dieselbe
Datei `faustregeln-wert.json`, neuer Schlüssel), dann FR.4 (`docs/faustregeln.md`, Test hält Dokument und Katalog gleich).
