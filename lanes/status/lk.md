# Spur LK – Lektionstexte, die nicht zur Stellung passen

## Nächster Schritt

LK.3 `evans-main` (lessons/basis.js), Db3: Die Dame greift f7 nicht durch den Läufer c4 hindurch an; von einer
Batterie sprechen statt von doppeltem Angriff (Frage, Tipp und Text). Dabei alle Sätze der Lektion gegen das Brett
lesen, Test in tests/lk.test.mjs, warum-notizen auf denselben Fehler prüfen.

## Geänderte Sätze (für die Stimme, Nachvertonung nur nach Freigabe)

| Lektion | Stelle | Alter Wortlaut | Neuer Wortlaut |
|---|---|---|---|
| london-main | zweite Runde (alt 0), Text zu O-O | Dein Plan ist jetzt Se5 mit Druck auf c6 und c5. | Dein Plan ist jetzt Se5. Von dort greift der Springer den Bauern c6 an. |
| london-main | dritte Runde (alt 1), Text zu Dh5 | Droht Dxh7 matt. Auch f7 hängt. | Droht Dxh7 matt. Dazu greifen Dame und Springer f7 an. |
| caro-vorstoss-schwarz | Hauptlinie, Text zu ...c6 | Caro-Kann. Anders als im Französischen bleibt die Diagonale c8 bis h3 offen. | Caro-Kann. Anders als im Französischen sperrt kein Bauer e6 den Läufer c8 ein. Sobald der Bauer d7 nach d5 zieht, ist die Diagonale c8 bis h3 offen. |
| caro-vorstoss-schwarz | Runde mit c3 (alt 2), Frage zu ...Sge7 | Welcher Springer geht nach e7, damit dein Läufer f5 gedeckt bleibt und ...Sf5 vorbereitet ist? | Welcher Springer geht nach e7, damit d5 und dein Läufer f5 gedeckt sind? |
| caro-vorstoss-schwarz | Runde mit c3 (alt 2), Text zu ...Sge7 | … Beide Springer sind entwickelt. Dein Läufer f8 geht als Nächstes nach b4 oder d6, dann rochierst du. | … Beide Springer sind entwickelt. Der Springer e7 steht aber deinem Läufer f8 im Weg: Erst wenn er weiterzieht, etwa nach g6, kann der Läufer nach e7 oder b4. Dann rochierst du. |
| caro-vorstoss-schwarz | Runde mit c3 (alt 2), Schluss | Mit c3 steht d4 sicherer. Du spielst jetzt ...Lb4 oder ...Ld6, Rochade und ...Db6 und stehst solide. | Mit c3 steht d4 sicherer. Du ziehst den Springer e7 weiter, entwickelst den Läufer f8 nach e7 oder b4, rochierst, spielst ...Db6 und stehst solide. Nach d6 darf der Läufer nicht, dort schlägt ihn der Bauer e5. |
| caro-vorstoss-schwarz | Runde mit Ld3 (alt 0), Tipp zu ...Da6 | Die Dame bleibt auf der Diagonale und geht zurück. | Die Dame geht ein Feld zurück und stellt sich der weißen Dame auf der Diagonale a6 bis d3 gegenüber. |

## LK.2 – caro-vorstoss-schwarz (28.12.2026)

Abgeschlossen. Nach 1.e4 c6 steht d7 noch vor dem Läufer c8; die Diagonale c8–h3 ist erst nach ...d5 frei.
In der Runde mit c3 steht der Springer e7 vor dem Läufer f8 (f8 hat keinen Zug). **Abweichung vom Auftragstext:**
dort steht „nach b4 oder d6“; d6 ist vom Bauern e5 gedeckt, Stockfish nach ...Sg6 a3 Ld6: exd6 mit +6. Deshalb
heißt es jetzt „e7 oder b4“ (beide nach ...Sg6 möglich), auch im Schluss der Runde.
Beim Durchgehen zusätzlich: „...Sf5 vorbereitet“ (f5 ist vom eigenen Läufer besetzt; Stockfish bringt den Springer
erst nach ...Lg4 nach f5) und der Tipp zu ...Da6 („bleibt auf der Diagonale“: a6 liegt nicht auf a5–e1).
Geprüft und belassen: „c3 stützt d4 und e5“ (über die Kette), „Le7 macht den Weg für die Rochade frei“ (räumt f8,
Sg8 steht noch; keine Angriffs- oder Deckungsbehauptung).
warum-notizen: Karte …|Nge7 sagte in w und p „d6 oder b4“ → „e7 oder b4“; warum.json neu erzeugt (nur dieser Eintrag).
Tests: drei neue in tests/lk.test.mjs. Gate: 475 Tests grün, check grün.

## LK.1 – london-main (28.12.2026)

Abgeschlossen. Nach 12.O-O stehen schwarze Bauern auf c6 und c5; ein Springer auf e5 greift c6 an, c5 nicht.
Beim Durchgehen aller Sätze der Lektion zusätzlich gefunden: Nach …Sxh7 Dh5 ist f7 von Dame und Springer
angegriffen, aber von Turm f8 und König gedeckt; „hängt“ war falsch (Dxf7+ wirkt erst nach …Te8).
Alle übrigen Sätze von london-main gegen das Brett gelesen, ohne weiteren Befund.
warum-notizen/warum.json: Plan zu O-O sagt bereits „Ne5 greift c6 an“; der Satz „Bauern c6 und c5 sind Ziele“
behauptet keinen Angriff durch eine Figur (c5 steht unter d4) und bleibt.
Tests: tests/lk.test.mjs (Angreifer per chess.js). Gate: 472 Tests grün, check grün.
