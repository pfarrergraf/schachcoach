# Spur LK – Lektionstexte, die nicht zur Stellung passen

## Nächster Schritt

LK.2 `caro-vorstoss-schwarz` (lessons/ergaenzung.js): Runde mit …Sge7 (Lf8 erst nach Wegzug von Se7 nach b4/d6)
und Text zu …c6 (Diagonale c8–h3 zunächst durch d7 versperrt). Jeden Satz der Lektion mit chess.js
auf dem Brett prüfen, Test in tests/lk.test.mjs ergänzen, warum-notizen auf denselben Fehler prüfen.

## Geänderte Sätze (für die Stimme, Nachvertonung nur nach Freigabe)

| Lektion | Stelle | Alter Wortlaut | Neuer Wortlaut |
|---|---|---|---|
| london-main | zweite Runde (alt 0), Text zu O-O | Dein Plan ist jetzt Se5 mit Druck auf c6 und c5. | Dein Plan ist jetzt Se5. Von dort greift der Springer den Bauern c6 an. |
| london-main | dritte Runde (alt 1), Text zu Dh5 | Droht Dxh7 matt. Auch f7 hängt. | Droht Dxh7 matt. Dazu greifen Dame und Springer f7 an. |

## LK.1 – london-main (28.12.2026)

Abgeschlossen. Nach 12.O-O stehen schwarze Bauern auf c6 und c5; ein Springer auf e5 greift c6 an, c5 nicht.
Beim Durchgehen aller Sätze der Lektion zusätzlich gefunden: Nach …Sxh7 Dh5 ist f7 von Dame und Springer
angegriffen, aber von Turm f8 und König gedeckt; „hängt“ war falsch (Dxf7+ wirkt erst nach …Te8).
Alle übrigen Sätze von london-main gegen das Brett gelesen, ohne weiteren Befund.
warum-notizen/warum.json: Plan zu O-O sagt bereits „Ne5 greift c6 an“; der Satz „Bauern c6 und c5 sind Ziele“
behauptet keinen Angriff durch eine Figur (c5 steht unter d4) und bleibt.
Tests: tests/lk.test.mjs (Angreifer per chess.js). Gate: 472 Tests grün, check grün.
