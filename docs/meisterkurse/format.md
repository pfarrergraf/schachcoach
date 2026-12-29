# Meisterkurse: Format und Prüfung

PLAN.md, Abschnitt 26; Schnittstelle in TASKS.md („Schnittstelle Meisterkurse“). Ein Drehbuch, drei Ausgaben: aus
`kurse/<id>.json` entstehen die Lektion in der App, das Video (quer und hochkant) und der feste Link. Das Modul
`kurse.js` ist rein (ohne DOM, Speicher und Engine); `tools/kurs-pruef.mjs` liest die Dateien und rechnet die Werte.
Test: `tests/kurse.test.mjs`.

## Kurs `kurse/<id>.json`

```
{v:1, id, art:'eroeffnung'|'endspiel', rang, titel, kurz, seite:'w'|'b', gruppe, fen?, ziel?:'gewinn'|'remis', merksatz,
 quellen:[{k, art:'buch'|'partie'|'statistik'|'engine'|'tablebase', text, url?}], teile:[Teil], ueben:[Übung], kurzfassung?:[Teilnummern], probe?:true}
```

- **Kennung:** `e-<name>` für Eröffnungen, `n-<name>` für Endspiele (Kleinbuchstaben, Ziffern, Bindestrich), gleich dem Dateinamen.
  **Probekurse** heißen `probe-<name>` und tragen `probe:true`; sie stehen nie im Index (`kurse/probe-e.json`, `kurse/probe-n.json`).
- `rang` ganze Zahl ab 1. Ein Endspiel braucht `fen`. `ueben` ist eine Liste und darf leer sein.
- **Teil** wie in `folgen.js`: `{k:'Kapitel', s?:'SAN bis zur Startstellung', fen?, art?:'abweichung', z:[Schritt]}`.
  Startstellung eines Teils: `T.fen`, sonst `K.fen`, sonst die Grundstellung, dann die Züge aus `T.s`.
  Ein Teil **ohne** `fen` und `s` läuft am Ende des letzten Hauptteils weiter (nie am Ende einer Abweichung).
- **Hauptfilm** = alle Teile ohne `art:'abweichung'`. Eine Eröffnung muss im Hauptfilm Matt oder Zug 30 erreichen (Zugnummer der
  letzten Stellung), ein Endspiel endet in Matt, Umwandlung (letzter Zug) oder Remis (Patt, zu wenig Material oder `tb:'draw'` in den
  Werten). Mit `ziel:'remis'` muss es remis enden, mit `ziel:'gewinn'` nicht.

## Schritte

1. `'Text'` – nur sprechen, Brett bleibt.
2. `[Züge, Text, {a, f, m, h, v}]` – Züge in SAN (Leerzeichen getrennt, `''` für keinen Zug), Text beim letzten Zug.
   `a:'e2e4 d6f4r'` Pfeile (grün, `r` rot), `f:'e5 d4'` Felder, `m` Zeichen zum letzten Zug (`!!` `!` `!?` `?!` `?` `??`); ein Zeichen für
   einen früheren Zug hängt direkt am Zug (`'axb5?? Rxa8'`). `h` Herkunft, ein Buchstabe je Halbzug. `v:1` Text schon beim ersten Zug.
3. **Frage** `{q, m, t, h?, ok?, w?, sonst, a?, f?, hk?, karte?}` – der Lernende (Seite des Kurses, muss am Zug sein) zieht.
   `m` gesuchter Zug (Zeichen darf anhängen: `'Bxh7+!!'`), `t` Erklärung danach, `h` Tipp, `ok:{SAN:'warum auch gut'}`,
   `w:{SAN:'warum nicht' | ['warum nicht','Widerlegung als SAN-Folge']}`, `sonst` Antwort auf jeden anderen Zug, `a`/`f` Pfeile und Felder
   **nach** der Antwort, `hk` Herkunft von `m`, `karte:true` trägt Stellung und Zug in die Wiederholung ein. Danach läuft der Film mit `m` weiter.

Jeder SAN-Zug wird genau so geschrieben, wie chess.js ihn schreibt (mit `+` und `#`); sonst meldet die Prüfung „schreibe … statt …“.

## Herkunft `h` / `hk`

`B` Buch/Theorie, `M` Meisterpartie (verlangt eine Quelle `art:'partie'`), `S` Statistik (`human.json`, `elite.json`), `E` Stockfish,
`T` Tablebase (verlangt eine Quelle `art:'tablebase'`). Ohne Herkunft darf ein Zug nur sein, solange er in `book.json` steht
(Stellung und Zug). Vorlaufzüge in `s` und Widerlegungen in `w` brauchen keine Herkunft.

## Werte `kurse/<id>.wert.json`

Erzeugt, nie von Hand: `node tools/kurs-pruef.mjs <id> --wert` (rechnet nur fehlende Stellungen, Stockfish aus `STOCKFISH`,
ein Prozess mit 4 Fäden, `KURS_SEKUNDEN` je Stellung, Voreinstellung 3; mit `nice -n 15` aufrufen).

```
{v:1, k:{<EPD>:{cp, t} | {matt, t} | {tb:'win'|'draw'|'loss', dtz?, dtm?}}}
```

Schlüssel EPD (die ersten vier Felder der FEN, wie `book.json`), alles aus Sicht von Weiß: `matt:+3` heißt Weiß setzt in 3 matt,
`matt:-2` Schwarz in 2. `wertVon()` rechnet in Centipawns: Matt in n = ±(10000−10n), Tablebase gewonnen/verloren = ±10000, remis = 0.
Matt- und Pattstellungen und zu wenig Material brauchen keinen Eintrag. Werte braucht jede Stellung des Films (vor und nach jedem Zug)
und jede Stellung nach einem `ok`- oder `w`-Zug (`stellungen(K)`).

## Zugzeichen

Verlust an Gewinnaussicht (Lichess-Formel) für die Seite, die zieht, mit den Toleranzen aus `tests/folgen.test.mjs`:
`?!` 3 bis 12 Punkte, `?` 8 bis 18, `??` ab 14; ohne Zeichen höchstens 6,5, mit `!` oder `!!` höchstens 4. Verliert ein Zug ohne Zeichen
mehr, muss der nächste Text den stärkeren Zug nennen („stärker wäre“, „besser ist“). Ein `ok`-Zug darf höchstens 6,5 verlieren.
Passt ein Zeichen nicht, wird das Zeichen geändert, nie die Rechnung.

## Aussagen gegen die Stellung (vorsichtig)

`aussagen(text, vor, nach)` meldet nur klare Widersprüche:

- „<Figur> (auf) <Feld> greift/bedroht/deckt/schützt/fesselt … <Feld>“ (bis zu drei Wörter dazwischen): die Beziehung muss vor oder nach
  dem Schritt bestehen (`beziehung()` aus `zeigen.js`).
- „ist matt“, „setzt matt“, „steht matt“, „Schachmatt“ (nicht „matt in …“): die Stellung danach ist matt.
- „Schach!“, „gibt Schach“, „ist Schach“: danach steht ein König im Schach.

Sätze mit Verneinung oder Vorbehalt (nicht, kein, droht, würde, wäre, sonst, wenn, falls, könnte, soll) zählen nicht. Grenzen: Beziehungen ohne
Feld beim Subjekt („Der Läufer greift f7 an.“), Pronomen und Gattungen („greift die Dame an“) prüft die Stelle nicht; das bleibt dem
Gegenlesen und der Zeigen-Schicht im Abspieler. Fragen werden in der Stellung vor dem Zug geprüft, `t` vor und nach `m`, `ok`- und
`w`-Texte vor und nach ihrem Zug.

## Modul `kurse.js`

| Funktion | Ergebnis |
|---|---|
| `pruefe(K, {wert, buch})` | Liste von Fehlern (leer = gut). Ohne `wert` keine Zeichenprüfung, ohne `buch` braucht jeder Zug Herkunft. |
| `bilder(K)` | je Zug ein Bild wie `Fo.bilder` (`k, anfang, fen, last, zug, text, m, neben, h, a`), dazu `nr`, `teil`, `abweichung`, `felder`, `hk`, `vor` (Stellung vor dem Schritt), `roh`. Eine Frage gibt zwei Bilder: `frage:{…Frage, fen, seite, nr}` ohne Zug und ohne Pfeile (nichts verrät die Antwort), dann die Antwort mit `zug`, `text:t`, `a`, `felder`, `antwort:true`. |
| `schritte(K)` | `[{nr, teil, k, abweichung, x, fen}]`, `x` = Schritt wie im Kurs, `fen` = Stellung davor |
| `kapitel(K)` | `[{k, nr}]` – erste Schrittnummer je Teil |
| `texte(K)` | alle Sätze für die Stimme ohne Doppelte (Schritte, Fragen mit `q h t ok w sonst`, Merksatz, Übungen) |
| `karten(K)` | `[{id:'kurs|<id>|<EPD>|<SAN>', kurs, nr, fen, seite, san, q, t}]` aus Fragen mit `karte:true` |
| `link(K, nr)`, `ausLink(hash)` | `#kurs=<id>&zug=<nr>` (immer mit `zug`, Voreinstellung 1) und zurück `{id, nr}` oder `null` (fehlt `zug`: 1) |
| `kurz(K)` | Kurs nur mit den Teilen aus `kurzfassung` (ab 1); weiterlaufende Teile bekommen ihre Startstellung als `fen` |
| `stellungen(K)`, `wertVon(W, fen)`, `verlust(W, vor, nach)`, `aussagen(…)`, `epd(fen)`, `anzahl(K)` | Helfer für Werte, Prüfung und Werkzeuge |

`nr` ist die laufende Nummer des Schritts über alle Teile, ab 1; beide Bilder einer Frage tragen dieselbe Nummer.

## Werkzeug und Index

```
node tools/kurs-pruef.mjs <id|alle>          # prüfen (Rückgabe 1 bei Fehlern)
node tools/kurs-pruef.mjs <id|alle> --wert   # fehlende Werte rechnen, dann prüfen
node tools/kurs-pruef.mjs <id> --texte       # Sätze für die Stimme
node tools/kurs-pruef.mjs alle --index       # kurse/index.json schreiben
```

`kurse/index.json` `[{id, art, rang, titel, kurz, seite, gruppe, stand}]` ohne Probekurse, sortiert nach Art und Rang; `stand` ist
`geprueft`, wenn die Prüfung mit Werten fehlerfrei ist, sonst `entwurf` (`plan` bleibt den Listen unter `kurse/plan/` vorbehalten).
Nur der Integrator committet den Index. Der Test verlangt: jeder Eintrag hat eine gültige Datei, ein geprüfter besteht die Prüfung.
