# Lektionspakete schreiben

Ein Paket ist `lessons/<name>.js` mit `export const LESSONS=[...]`. Lies zuerst einige Lektionen in `lessons/basis.js` als Vorbild für Format und Ton.

Zielperson: Lichess 1200 bis 1400 (Schnellschach stärker), will 2000 erreichen. Der Coach duzt, fragt sokratisch ("Welche Figur ...?"), erklärt Pläne statt nur Züge und warnt vor Fallen.

Felder: `id` (eindeutig, ASCII), `kind` main|set|avoid, `side` w|b (Farbe des Schülers), `level`, `opening`, `group` (Überschrift in der Übersicht, für das ganze Paket gleich), `title`, `idea`, `line`, `end`, optional `alt` (ein Objekt ODER ein Array von Objekten {at,intro,line,end}).
`at` = Halbzug-Index in `line`, ab dem abgewichen wird; die alt-Linie beginnt mit diesem Halbzug (meist ein Gegnerzug).
Gegnerzüge: "e5" oder ["e5","Kommentar"]. Schülerzüge: {m,q,h,t,ok,w}. JEDER Schülerzug braucht t; ab dem Punkt, wo es interessant wird, auch q und h.
`ok`: andere gute Züge mit Text. `w`: {Zug:["Text","Widerlegung als SAN-Folge ohne den falschen Zug"]}, wird auf dem Brett vorgeführt.
Züge in `m`, Linien und Schlüsseln in englischer SAN mit + und #. In allen Texten deutsche Notation (S L T D K, 0-0).
Steht in `q` das Wort "Falle", färbt die App die Frage als Fallenwarnung. Nur dort verwenden, wo wirklich eine Falle ist.

Regeln
- Keine Behauptung ohne Prüfung: Stockfish und die Partiestatistik mit `node tools/ask.mjs "e4 c5 ..."` befragen (mehrere Stellungen in einem Aufruf möglich). Prozentzahlen nicht in Texte schreiben, die App zeigt sie selbst.
- Ehrlich sein: Ist ein Fallenzug objektiv schwächer, sag das im `end`.
- Nebenvarianten danach wählen, was Menschen dieser Stärke wirklich spielen (Zeile "Menschen").
- Hauptvarianten 8 bis 14 Züge tief, wenn die Theorie es hergibt, mit Plan für das Mittelspiel in `end`.
- Kurze Sätze, keine Floskeln, keine Gedankenstriche, echte Umlaute.
- Prüfen mit `tools/paket.sh <name>`. "SCHWACH" nur stehen lassen, wenn es ein bewusstes Gambit ist, und dann im Text benennen.
