# Spur CO – Coach-Partie: Eröffnungen flexibel üben statt Linien pauken

## Stand

- **CO.1 erledigt** (b0e1e1a, Nachtrag: Vergleich nur mit dem gemessenen Zug): `coachpartie.js` mit `urteil(fen, zug, {baum, wert, rechne, warum, unterschied})` → Stufe
  (`bester`, `gleich`, `spielbar`, `ungenau`, `fehler`), Rang, Abstand, bester Zug, Zug des Repertoires, Quelle,
  Autopilot, Folge (`widerlegung.js`), Gründe und Satz. Quellen: Baum (Zug und `ok`, ohne Rechnung), vorgerechnete Werte,
  Rechnung (MultiPV 3; Zug außerhalb der drei: Stellung danach gerechnet). Schwellen 10 / 40 / 150 cp, begründet in
  `docs/coachpartie.md`. Pflichtfall 1.d4 e5: dxe5 `bester` (Baum), 2.Lf4 `fehler` mit Autopilot („Gegen …d5, …Sf6 und
  …e6 ist Lf4 dein Zug, hier nicht.“) und Folge …exf4 („Schwarz gewinnt einen Läufer.“). 14 Tests mit echten
  Stockfish-Werten (Tiefe 16, `tests/coachpartie-faelle.mjs`, Aufnahme `tests/coachpartie-aufnahme.mjs`).

- **CO.2 Teil 1** (39025eb): `urteilKurz` (Stufe, Satz, höchstens zwei Aufrufe von `rechne`, keine Folge) und
  `urteilMehr` (Folge aus `widerlegung.js` auf Abruf, Gründe und Satz neu, Stufe bleibt); `urteil` = beides. Die
  Kurzfassung nimmt als Grund den Weg entlang der schon gelieferten Zeile (`weg`: Matt oder Gewinn, den die Zeile nicht
  zurückschlägt), so steht „Schwarz gewinnt einen Läufer.“ beim Pflichtfall schon ohne Folge. `urteilMehr` nimmt nichts
  zurück (trägt die Folge nicht, bleibt `weg` Grund) und liefert `neu`: nur das sagt der Ablauf beim Zeigen der Folge. 20 Tests.
- Vorrat (Spur vr, Antwort 29.12.): wird als Quelle `wert` übergeben – die Werte kommen an einer Stelle herein
  (`zeilen()` in `coachpartie.js`: erst `wert`, dann `rechne`); gerechnet wird nur, was der Vorrat nicht kennt.

## Annahmen (ohne Rückfrage getroffen)

- Zug des Repertoires = `bester`, auch wenn Stockfish im Baum einen Verlust bis 25 (Notizen 40) cp vermerkt: das liegt
  unter dem Rauschen der Tiefe 16, und der Coach soll niemanden für so wenig aus dem Repertoire drängen.
- Zug außerhalb der drei Varianten mit höchstens 40 cp Abstand und ohne Materialverlust heißt `spielbar` (Rang `null`),
  nicht `ungenau` (TASKS sagt „zweit- oder drittbeste“; mit nur drei Varianten wäre z. B. 1.e4 c5 2.c3 sonst „ungenau“).
- Grenze ungenau/Fehler 150 cp wie `sf.fehler` im Baum.
- Die Folge aus `widerlegung.js` ist nur Grund, wenn sie mit Matt oder gesichertem Gewinn endet; bei stillen Zügen bricht
  sie mitten im Tausch ab (3.a3 hätte sonst „Schwarz gewinnt einen Springer“ ergeben).
- In der Kurzfassung fehlt der ehrliche Satz „einen einfachen Grund gibt es hier nicht“, solange die Folge noch aussteht;
  sonst widerspräche ihm die Folge danach („gewinnt einen Läufer“).
- Autopilot: Zug des Systems = häufigster eigener Zug in den Geschwisterstellungen (andere Gegnerantworten auf denselben
  Zug), mindestens zwei; nur als Zusatz zu `ungenau`/`fehler`.

## Nächster Schritt

CO.2 Teil 2: reiner Zustand der Runde in `coachpartie.js` mit Tests in `tests/coachpartie-runde.test.mjs` (Start ab Zug
1/Lektion/Falle/Stellung, Gegnerzug im Baum nach Anteil gewichtet, außerhalb `human.json`/`book.json`, sonst Stockfish;
jede Runde anders, Ungesehenes zuerst; Wahl bei `spielbar`, Zurücknehmen bei `ungenau`/`fehler`, nach dem zweiten
Versuch Zug zeigen; Ende nach Zug 12–15 oder entschieden; Abschluss). Danach `coachpartie-lauf.js`.
