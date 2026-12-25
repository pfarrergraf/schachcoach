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

Nebenvarianten und Fallen (`v`)
Wie im Schachbuch: an einem Knoten erwähnen, was bei einem anderen Zug passiert wäre. Die App zeigt sie als Chips unter dem Brett („Nebenvarianten“), spielt sie animiert vor und kehrt danach exakt zur Lektion zurück. Wichtige Varianten bekommen nach dem Zug einen Satz („Andere Linie: …, wir spielen aber …“, „Achtung: Nach …? gerätst du in eine Falle.“).
- Schülerzug: `{m:"O-O", …, v:[{z:"a4 a6 O-O", art:"linie", t:"…"}]}`. Gegnerzug: `["Qg6","Kommentar",{v:[{z:"Nxe5 Re1 Ne7 Rxe5", art:"fehler", t:"…"}]}]` (Kommentar darf `""` sein, dann sagt die App nichts).
- `z`: SAN-Folge ab der Stellung VOR dem Knotenzug; der erste Zug ist die Abweichung (nicht der Lektionszug), danach 3 bis 7 Halbzüge Fortsetzung.
- `art`: am Schülerzug `linie` (gleichwertiger anderer Zug, höchstens 60 cp schlechter als der beste) oder `falle` (verlockender Fehlzug, kostet mindestens 150 cp); am Gegnerzug `gegner` (anderer Gegnerzug) oder `fehler` (Gegnerfehler, kostet ihn mindestens 150 cp). `t` ist Pflicht, deutsche Notation mit Zugnummern (9…Sxe5, 10.Te1).
- Prüfung: `npm run precompute` (rechnet bei `fehler` die Stellung nach seinem Zug), dann `npm run check` (Legalität, Art passend zum Knoten, Bewertung).
- Automatische Varianten stehen in `varianten.json` (Schlüssel `<id>:<Halbzug>`, Nebenrunden `<id>~<k>:<Halbzug>`, Halbzug gezählt ab der Grundstellung; je Schlüssel `f` = Fingerabdruck der Stellung und `v` = Einträge mit `d`, `e`, `p`, `g`, `w`, `q`). Neu erzeugen nach Lektionsänderungen (in WSL2): `uv run --no-project --with chess python tools/varianten.py`. Veraltete Einträge meldet `check` als Hinweis, die App blendet sie aus. Handgeschriebene `v` gehen den automatischen vor.
