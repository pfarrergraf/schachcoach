# Meisterkurse: Format und Prüfung

PLAN.md, Abschnitt 26; Schnittstelle in TASKS.md („Schnittstelle Meisterkurse“). Ein Drehbuch, drei Ausgaben: aus
`kurse/<id>.json` entstehen die Lektion in der App, das Video (quer und hochkant) und der feste Link. Das Modul
`kurse.js` ist rein (ohne DOM, Speicher und Engine); `tools/kurs-pruef.mjs` liest die Dateien und rechnet die Werte.
Test: `tests/kurse.test.mjs`.

## Kurs `kurse/<id>.json`

```
{v:1, id, art:'eroeffnung'|'endspiel'|'muster', rang, stufe?, titel, kurz, seite:'w'|'b', gruppe, fen?, ziel?:'gewinn'|'remis', merksatz,
 quellen:[{k, art:'buch'|'partie'|'statistik'|'engine'|'tablebase', text, url?}], teile:[Teil], ueben:[Übung], kurzfassung?:[Teilnummern], muster?:['m-…'], probe?:true}
```

- **Kennung:** `e-<name>` für Eröffnungen, `n-<name>` für Endspiele, `m-<name>` für Muster (Kleinbuchstaben, Ziffern, Bindestrich), gleich dem Dateinamen.
  **Probekurse** heißen `probe-<name>` und tragen `probe:true`; sie stehen nie im Index (`kurse/probe-e.json`, `kurse/probe-n.json`, `kurse/probe-m.json`).
- `rang` ganze Zahl ab 1. Ein Endspiel braucht `fen`. `ueben` ist eine Liste und darf leer sein.
- **Teil** wie in `folgen.js`: `{k:'Kapitel', s?:'SAN bis zur Startstellung', fen?, art?:'abweichung'|'falle', stufe?, tiefer?, muster?, z:[Schritt]}` (Falle und Vertiefung: Abschnitt Nachtrag).
  Startstellung eines Teils: `T.fen`, sonst `K.fen`, sonst die Grundstellung, dann die Züge aus `T.s`.
  Ein Teil **ohne** `fen` und `s` läuft am Ende des letzten Hauptteils weiter (nie am Ende eines Nebenteils: Abweichung, Falle, Vertiefung).
- **Hauptfilm** = alle Teile außer den Nebenteilen (`art:'abweichung'`, `art:'falle'`, `tiefer:true`). Ein Musterkurs braucht kein bestimmtes Ende. Eine Eröffnung muss im Hauptfilm Matt oder Zug 30 erreichen (Zugnummer der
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
4. **Statistik** `{stat:true|'<EPD>', text?, muster?, stufen?}` – Tafel der Stufen zur Stellung, kein Zug (Abschnitt Nachtrag).

Schritt (im Objekt `{…}`) und Frage dürfen `muster:['m-…']` tragen. Ein Objekt mit `stat` ist ein Statistik-Schritt, jedes andere Objekt eine Frage.

Jeder SAN-Zug wird genau so geschrieben, wie chess.js ihn schreibt (mit `+` und `#`); sonst meldet die Prüfung „schreibe … statt …“.

## Übungen

`{fen, seite, ziel:'matt'|'gewinn'|'remis'|'umwandlung'|'halten', text, zuege?, schwelle?, baum?:{<EPD>:[Gegenwehr als SAN, …]}}` – der Lernende spielt
ab `fen` selbst (`seite` muss am Zug sein); der Gegner antwortet aus `baum` (Schlüssel EPD, dort zieht der Gegner), sonst Stockfish. `zuege` ist die Höchstzahl eigener Züge.

- **`ziel:'halten'`** (Übung ab einer Planstellung): `zuege` und `schwelle` sind Pflicht. `schwelle` in Bauern aus Sicht der Übungsseite (−10 bis 10; `-0.5` = höchstens
  ein halber Bauer schlechter). Bestanden, wenn die Bewertung nach `zuege` eigenen Zügen nicht unter `schwelle` liegt; endet die Partie vorher, zählt die Bewertung am Ende.
  Die Startstellung braucht einen Wert in `<id>.wert.json` (`stellungen(K)` nimmt sie auf, `--wert` rechnet sie) und darf nicht schon unter der Schwelle liegen.
  Sätze für den Lernenden in Klartext, ohne Notation und ohne das Wort Remis: `zielText(u)` vor der Übung („Halte die Stellung 15 Züge lang. Danach darfst du höchstens
  einen halben Bauern schlechter stehen.“, gehört zu `texte(K)`), `haltenErgebnis(u, cp, n, vorbei)` danach.

**Im Abspieler** (`kurse-lauf.js`): nach dem Film bietet die App „Selbst üben“ an (nur mit `ueben`), die Übungen laufen der Reihe nach (`uebung(ctx, u, {nr, von})`,
Knöpfe „Neu beginnen“ und „Beenden“, Leiste aus, keine Notation). Das Ende entscheidet die reine Funktion `uebungEnde(u, c, n, m, cp?)`:

- `matt`: Matt gesetzt. `umwandlung`: ein eigener Zug wandelt um. Bei beiden ist `zuege` die Höchstzahl eigener Züge (ohne: bis die Partie endet).
- `gewinn`: Matt, oder nach `zuege` eigenen Zügen eine Bewertung von mindestens `GEWINN` (3 Bauern) aus Sicht der Übungsseite; ohne Bewertung zählt nur Matt.
- `remis`: nach `zuege` (ohne: 12) eigenen Zügen oder bei Spielende bestanden, solange der Lernende nicht matt ist und die Bewertung nicht unter `VERLOREN` (−2,5 Bauern) liegt.
- `halten`: `haltenErgebnis` nach `zuege` eigenen Zügen oder bei Spielende.
- Matt des Gegners ist immer nicht bestanden. Endstellungen werden ohne Engine bewertet (Matt ±10000, Patt und Remis 0); sonst holt der Abspieler genau eine Bewertung,
  wenn sie fällig ist, über `ctx.bewerte(fen)` → cp aus Sicht von Weiß (in `app.js` eine eigene Rechnung von 1,5 s, nicht `<id>.wert.json`).
- Der Gegner antwortet aus `u.baum[epd]`, sonst mit `ctx.engine(fen)`; ohne beides endet die Übung mit einem Hinweis. Ergebnis `{ziel, bestanden: true|false|null, n, v?}`.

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
| `pruefe(K, {wert, buch})` | Liste von harten Fehlern (leer = gut). Ohne `wert` keine Zeichenprüfung, ohne `buch` braucht jeder Zug Herkunft. |
| `hinweise(K, {sprueche, stufen, kurse})` | zusätzliche Meldungen des Nachtrags für einen Kurs (siehe unten); `sprueche` = `kurse/merksprueche.json`, `stufen` = `kurse/stufen.json`, `kurse` = `{<id>: Kurs}` aller Kurse (ohne `kurse` kein Urteil über Verweise) |
| `hinweise(K, {…, eroeffnungen})` | `eroeffnungen` = `eroeffnungen(plan, linien)`: Kennungen, die `in` auch ohne Kurs nennen darf (ohne die Liste gilt jede Kennung ohne Kurs als Hinweis) |
| `eroeffnungen(plan, linien)` · `inKurse(M, kurse)` · `eintrag(K, stand, sprueche, vorhanden?)` | Set der geplanten Eröffnungen · `[{id, kurs}]` für `in` (Link oder Text) · Eintrag in `kurse/index.json` |
| `liste(index, endspiele)` · `GRUPPEN` | Liste „Meisterkurse“ der App: `[{art, titel, eintraege}]`, Gruppen Eröffnungen, Endspiele, Muster (dann jede andere Art), je nach `rang`; leere Gruppen fehlen. Hinter den Endspielkursen stehen die Übungen aus `endspiele.js` als `{alt, titel, kurz}` (`alt` = Stelle im Feld), außer ein Kurs ersetzt sie (`vorhanden`). |
| `regeln(K, {plan, linien})` | Hinweise der Gegenlesung (Notation, Bedingungen ohne `fehlt`, `aus` gegen `s`, Schlag- und Deckungssätze, gleiche Fragen, Felder mit Strich; siehe Nachtrag), nie Fehler |
| `quer(Ks, {sprueche})` | kursübergreifende Meldungen `{<id>: [Meldung]}` (Merkspruch doppelt, gleicher Spruchtext) |
| `anfaenge(Ks, {sprueche})` | gleicher Satzanfang (erste vier Wörter) als Info `{<id>: [Meldung]}`, nie Fehler, ohne Wirkung auf den Stand; nur wenn er in mehr als einem Drittel der Kurse (mindestens 5) oder mehr als dreimal im selben Kurs steht |
| `zielText(u)` · `haltenErgebnis(u, cp, n, vorbei?)` | Satz zum Ziel einer Übung mit `ziel:'halten'` (sonst `null`) · nach dem `n`-ten eigenen Zug mit Bewertung `cp` (Centipawns aus Sicht von Weiß, wie `wertVon`): `null`, solange `n < zuege` und die Partie läuft, sonst `{bestanden, v, satz}` (`v` in Bauern aus Sicht der Übungsseite) |
| `merkspruch(K, sprueche)` | Text des Merkspruchs: Kennung in `sprueche`, ein alter Satz in `merksatz` gilt weiter; `null`, wenn er fehlt |
| `mischung(M, n, zufall)` | „Geht das hier?“ aus `geht` und `gehtNicht` eines Musterkurses: höchstens `n` Stellen (fehlt `n`: alle), nie zweimal hintereinander dieselbe Eröffnung (`aus`), solange es geht; `zufall()` wie `Math.random`. Jede Stelle `{…Stelle, id:'<muster>|geht|<i>'` bzw. `'<muster>|nicht|<i>', muster, geht, seite, bedingung}` (`bedingung` = die verletzte bei `gehtNicht`). Vierter Wert `vorn` (Kennungen, meist `Ln.kursMuster(stand, id)` = zuletzt falsch): diese Stellen kommen zuerst, soweit die Regel es erlaubt; bei kleinem `n` sind sie damit dabei |
| `tafel(S, epd, {zuege=3, seite})` | Zeilen der Statistik-Tafel aus `kurse/stufen.json` `S`: in der Reihenfolge von `S.stufen` je Stufe `{k, art:'online'\|'brett', n, wenig, zuege:[{san, anteil, punkte, anzahl, von, nach}]}`; `punkte` gelten für die Seite am Zug, mit `seite` für die Seite des Lernenden (`1 − p`, wenn die andere Seite zieht); `von`/`nach` = Felder für den Pfeil (`null`, wenn der Zug in `epd` nicht geht); Zug alt `[san, anteil, punkte]` oder neu `[san, anteil, punkte\|null, anzahl]` (`punkte:null` = unter 100 Partien des Zugs, die App nennt dann `n` des Zugs); `wenig` unter `n` = 100; fehlt die Stellung: `null`. Der Abspieler zeigt sie nach dem Satz des Statistik-Schritts (je Stufe 1,5 s mehr Lesezeit) über `ctx.tafel(zeilen, {seite, ep})`, online und am Brett getrennt, am Handy zwei Züge je Stufe; der Kopf sagt „Punkte für Weiß“ bzw. „für Schwarz“ (Seite des Lernenden), Antippen einer Zeile zeigt deren sichtbare Züge als farbige Pfeile, solange das Brett die Stellung `ep` zeigt |
| `stufenFuer(K, echt, probe)` | Probekurse sehen zusätzlich `kurse/probe-stufen.json` (wie `tools/kurs-pruef.mjs`), echte Kurse nur `kurse/stufen.json` |
| `kern(K)` | Kurs ohne `tiefer`-Teile (für das Video); weiterlaufende Teile bekommen ihre Startstellung als `fen`, `kurzfassung` zeigt auf die neuen Teilnummern |
| `bilder(K)` | je Zug ein Bild wie `Fo.bilder` (`k, anfang, fen, last, zug, text, m, neben, h, a`), dazu `nr`, `teil`, `abweichung`, `felder`, `hk`, `vor` (Stellung vor dem Schritt), `roh`; seit dem Nachtrag `haupt` (gehört zum Hauptfilm), `stufe` (des Teils, sonst des Kurses), `tiefer`, `falle:{fuer, haeufig, gesund, verteidigung, fehlzug}` oder `null`, `stat` (EPD der Tafel) oder `null`, `statStufen` (Stufen des Statistik-Schritts als Schlüssel aus `kurse/stufen.json`, Kursstufe 2500 als `'2500+'`) oder `null`, `muster` (Verweise des Schritts, beim Bild mit dem Text; bei einer Frage beim Antwortbild). Eine Frage gibt zwei Bilder: `frage:{…Frage, fen, seite, nr}` ohne Zug und ohne Pfeile (nichts verrät die Antwort), dann die Antwort mit `zug`, `text:t`, `a`, `felder`, `antwort:true`. |
| `schritte(K)` | `[{nr, teil, k, abweichung, x, fen}]`, `x` = Schritt wie im Kurs, `fen` = Stellung davor |
| `kapitel(K)` | `[{k, nr}]` – erste Schrittnummer je Teil, dazu `tiefer:true` bzw. `falle:true` |
| `texte(K, {sprueche})` | alle Sätze für die Stimme ohne Doppelte (Schritte, Fragen mit `q h t ok w sonst`, Text der Statistik-Schritte, Verteidigung der Fallen, Merkspruch, Übungen; beim Musterkurs `zeichen`, Bedingungen und `warum` der Stellen) |
| `karten(K)` | `[{id:'kurs|<id>|<EPD>|<SAN>', kurs, art, nr, fen, seite, san, q, t, merk, h?, ok?, w?}]` aus Fragen mit `karte:true`; `merk` = Kennung des Merkspruchs, `art` = Kursart. `lernen.js` legt daraus Karten vom Typ `kurs` an (`kursFrage`: gleiche Stellung nie doppelt mit Zugkarten oder der Karte eines anderen Kurses, falsche Antwort morgen wieder) und führt den Fortschritt je Kurs (`kursGesehen`, `kursStand`: gesehen bis, Fragen richtig beim ersten Versuch) und die Wahl vor Vertiefungen je Teil (`kursTiefer(stand, id, nr, wahl?)` in `stand.ku[id].tiefer = {nr: true|false}`, `nr` = erste Schrittnummer des Teils aus `kapitel(K)`; die alte Form `true|false` gilt beim Lesen für jeden Teil). Der Abspieler fragt vor jedem `tiefer`-Teil ohne gemerkte Wahl „Ja, zeigen“ / „Nein, weiter“ (Stufe und Titel), merkt die Wahl über `ctx.tiefer(nr, wahl)` (`ctx.tiefer(nr)` liest sie); Nein springt hinter den Teil, Zurück und Vor lassen ihn dann aus, ein Link in den Teil spielt ihn ohne Frage; nach dem Film bietet die App „Vertiefung ansehen“ an, solange ein Teil ausgelassen ist, und startet am ersten ausgelassenen |
| `uebe(ctx, M, L)` (`kurse-lauf.js`) | Übung „Geht das hier?“ eines Musterkurses über `L = Ku.mischung(M, n, zufall, vorn)`; die App bietet sie nach dem Film eines Musterkurses an. Je Stelle erst Ja/Nein (das Brett nimmt noch keinen Zug), dann der Zug: bei `geht` der Schlüsselzug `m`, bei `gehtNicht` der bessere Zug `besser` (fehlt er, endet die Stelle nach der Erklärung). `gehtNicht`: Überschrift „Bedingung: …“ (`SAETZE.fehlt` mit `bedingungKurz`, ohne Felder und Pfeile der Bedingung), dann `warum` mit den Feldern, die es nennt (`felderIn`), dann die Widerlegung (`m` und `folge`, rote Pfeile); nach dem besseren Zug „Besser ist: …“ (`SAETZE.besser` mit `zugWorte`) und dieser mit grünem Pfeil. `geht`: nach dem Zug `warum` mit der `folge`. Nach der Antwort Knopf „Weiter“ (und „Beenden“), erst dann die nächste Stelle; `Beenden` dort zählt die Stelle schon. Falsche Züge: `sonst`, nach zwei Fehlversuchen Tipp mit Startfeld, nach dem dritten oder mit „Lösung“ die Lösung. Bewertungsleiste aus, keine Notation. `ctx.muster?(e)` je Stelle mit `{id, muster, geht, jaNein, zug, erst}`; `lernen.js` `kursMuster(stand, id, e?)` merkt `erst` als 1/0 in `stand.ku[id].g[e.id]` und liefert ohne `e` die zuletzt falschen Kennungen |
| `zugWorte(fen, san)`, `felderIn(t)`, `bedingungKurz(b)` | Für „Geht das hier?“ (ku-sicht1): Zug in Worten ohne Notation („die kurze Rochade“, „Der Springer zieht von f3 nach g5“, „Die Dame schlägt von h5 auf f7, matt“, Umwandlung „… und wird Dame“; illegal: `null`); Felder, die ein Satz nennt (ohne `b1-h7` und `h-Linie`); Überschrift einer Bedingung = `kurz`, sonst `text`. Beide Sätze sammelt `tools/stimme.mjs` je Kurs (`kurs-<id>`) |
| Ton (`kurse-lauf.js`) | Alle festen Sätze stehen in der exportierten Liste `SAETZE` und gehen über `ctx.say(t, farbe)` auch an die Stimme (nie nur Schrift, Reihenfolge über `ctx.quiet`); nur die Zugzeile eines bewerteten Zugs (`Lxg5!`) bleibt stumm. Beim Kursstart ruft die App `V.preload('kurs-'+id)` und, wenn vorhanden, `V.kursTon(id)`. |
| `ctx.link(nr)` (`kurse-lauf.js`, `spiele`) | In der Pause des Films der Knopf „Link zu dieser Stelle“ (nur mit `ctx.link`); `nr` = Schritt, der gerade steht. Die App kopiert `<Adresse>#kurs=<id>&zug=<nr>` (`link(K, nr)`), ohne Zwischenablage steht der Link als Satz da. |
| `verweisAm(K, P, n, index, namen)` · `planNamen(...plaene)` · `ctx.index`, `ctx.namen`, `ctx.verweis(id, nr)` (`spiele`) | Verweis „Das kennst du aus …“ (KU.7b) am Bild `n` von `P = bilder(K)`: die `muster` des Teils (an jedem seiner Bilder) und des Schritts, je Kennung `{id, titel, kurs}`; `kurs` = der Kurs steht in `index` (`kurse/index.json`) → Link, sonst nur Text mit dem Namen aus `namen` (`planNamen` aus `kurse/plan/muster.json` und `eroeffnungen.json`: `kurse`, `auswahl.kandidaten`, `muster`, je `{id, name}`); ohne Namen kein Verweis. `K.muster` bleibt Kursangabe und wird nicht gesprochen. Der Film spricht beim ersten Auftreten im Teil `SAETZE.kennst` („Das kennst du aus „…“.“, auch an Fragen nicht, damit nichts die Antwort verrät) und zeigt, solange das Bild steht, je Kurs aus dem Index den Knopf `SAETZE.zumKurs` → `ctx.verweis(id, nr)` (`nr` = Schritt, der gerade steht); ohne `ctx.verweis` nur der Satz, ohne `ctx.index` kein Verweis. Die App startet den Musterkurs mit `kursStart(id, 1, {id, nr, titel})`; an dessen Ende führt „Zurück zu „…““ an dieselbe Stelle des Ausgangskurses |
| `inVerweise(K, index, namen)` · `aufzaehlen(titel)` (`spiele`) | Musterkurs (KU.7b, ku-index2): die Eröffnungen aus `in`, je `{id, titel, kurs}`; `titel` = kurzer Name aus `namen` (`planNamen`, jetzt auch `linien.json` `systeme` als `e-<id>`; Pläne aus `kurse/plan` gewinnen), sonst der Titel im Index; `kurs` = steht in `index` → Link, sonst nur Text; ohne Namen fällt die Eröffnung weg, kein Musterkurs → `[]`. Der Film spricht am ersten Bild ohne Frage einmal `KOMMT_IN` (Vorlage außerhalb von `SAETZE`, damit `tools/stimme.mjs` sie nicht roh einsammelt; „Dieses Muster kommt in diesen Eröffnungen vor: „A“, „B“ und „C“.“) und zeigt, solange es steht, je Eröffnung mit Kurs den Knopf `SAETZE.zumKurs` → `ctx.verweis(id, nr)` (Rückweg wie beim Verweis). Die App lädt dafür Index, `kurse/plan/*.json` und `linien.json` |
| `link(K, nr)`, `ausLink(hash)` | `#kurs=<id>&zug=<nr>` (immer mit `zug`, Voreinstellung 1) und zurück `{id, nr}` oder `null` (fehlt `zug`: 1) |
| `kurz(K)` | Kurs nur mit den Teilen aus `kurzfassung` (ab 1); weiterlaufende Teile bekommen ihre Startstellung als `fen` |
| `stellungen(K)`, `wertVon(W, fen)`, `verlust(W, vor, nach)`, `aussagen(…)`, `epd(fen)`, `anzahl(K)` | Helfer für Werte, Prüfung und Werkzeuge |

`nr` ist die laufende Nummer des Schritts über alle Teile, ab 1; beide Bilder einer Frage tragen dieselbe Nummer.

## Nachtrag des Eigentümers (29.12.): Stufen, Vertiefung, Muster, Fallen, Statistik, Partien, Merksprüche

Alles kommt dazu, nichts Altes ändert sich. Die Probekurse zeigen jede Form: `probe-e.json` (Falle, `stat`-Schritt, `tiefer`-Teil,
Verweise auf `probe-m`), `probe-m.json` (Musterkurs), `probe-merksprueche.json` und `probe-stufen.json` (Probedaten in der Form von
`kurse/merksprueche.json` und `kurse/stufen.json`; das Werkzeug liest sie nur für Probekurse, damit Probedaten keinen echten Kurs bestehen lassen).

- **Stufe** `stufe` an Kurs und Teil: `1400`, `1600`, `1800`, `2000`, `2200` oder `2500`; am Teil gilt sonst die des Kurses.
- **Vertiefung** Teil `tiefer:true` mit einer `stufe` über der des Kurses. Ein solcher Teil ist ein **Nebenteil** wie eine Abweichung: Er gehört
  nicht zum Hauptfilm, und der nächste Teil ohne `fen` und `s` geht am Ende des letzten Hauptteils weiter. Darum landet „Nein, weiter“ in der App
  dort, wo der Kern weitergeht. `kern(K)` lässt die Vertiefungen weg (Video).
- **Falle** Teil `art:'falle'`, ebenfalls ein Nebenteil: `fuer:'w'|'b'` (wer sie stellt), `gesund:true|false`, `haeufig?:{n, anteil?, stufe}`
  (`anteil` 0 bis 1 erst ab `n` = 100; auch ab `n` = 100 darf `anteil` fehlen, wenn `kurse/stufen.json` den Fehlzug in dieser Stellung und Stufe
  nicht ausweist, er also unter der Zählschwelle liegt: dann „selten“, ohne Zahl; `stufe` wie am Kurs oder als Schlüssel aus `kurse/stufen.json`,
  also auch `'2500+'`, `'GM'`, Kursstufe `2500` liest `'2500+'`; fehlt `haeufig`, ist das ein Hinweis) und **`verteidigung:{s:'SAN-Folge', t:'warum'}`**. **Fehlzug** ist der erste Zug im Teil von der Seite, die hineintappt
  (davor darf der Köder der stellenden Seite stehen); `verteidigung.s` ist die richtige Folge ab der Stellung vor dem Fehlzug, mit einem anderen
  ersten Zug. `bilder()` liefert dazu `falle.fehlzug:{nr, san, fen}` (`fen` = Stellung davor).
- **Statistik-Schritt** `{stat:true|'<EPD>', text?, muster?, stufen?}`: Tafel „So spielen es die Stufen“ für die Stellung auf dem Brett (`true`) oder die genannte;
  `stufen:[…]` (eine bis drei verschiedene Stufen, Schlüssel aus `kurse/stufen.json` oder Kursstufe als Zahl) wählt die Zeilen der Tafel im Film (`bilder()` → `statStufen`);
  sonst wählt der Film selbst. Mehr als drei oder doppelt = Fehler; eine Stufe, die `kurse/stufen.json` nicht kennt = Hinweis;
  kein Zug, die Nummer zählt wie jeder Schritt. Daten aus `kurse/stufen.json` (Spur sf).
- **Verweis** `muster:['m-<name>', …]` an Kurs, Teil, Schritt (im Objekt `{…}` des Schritts), Frage und Statistik-Schritt.
- **Musterkurs** `art:'muster'`, Kennung `m-<name>`, alle Kursfelder (Film in `teile`, `ueben` darf leer sein, kein Ende des Films verlangt) und
  `zeichen:[Satz]`, `bedingungen:[{k, text, kurz?, f?, a?}]` (`kurz` höchstens 40 Zeichen, Überschrift in „Geht das hier?“, z. B. „Dame zur h-Linie“), `in:['e-…']`, `geht:[Stelle]`, `gehtNicht:[Stelle]`.
  **Stelle** `{fen, s?, aus, m, folge:[SAN], warum, fehlt?, besser?}`: `s` vom Anfang muss zur `fen` führen, `m` ist der Schlüsselzug in
  genauer SAN, `folge` geht nach `m` regelgerecht weiter; `fehlt` (die Kennung `k` der verletzten Bedingung) und `besser` nur bei `gehtNicht`.
- **Belegte Partie** in `quellen`: `{k, art:'partie', text, weiss, schwarz, ort, jahr, ergebnis:'1-0'|'0-1'|'1/2-1/2', url, zuege?, legende?}`;
  `zuege` (SAN der ganzen Partie, ohne Zugnummern) muss sich vom Anfang regelgerecht nachspielen lassen. `legende:true` heißt im Text „der Überlieferung nach“.
- **Merkspruch** `merksatz` ist die Kennung in `kurse/merksprueche.json` `{<kennung>:{text, fuer:'<kurs-id>'}}` (üblich: die Kurskennung).
  Ein alter Satz in `merksatz` gilt weiter (Hinweis). Die Datei schreibt in der Pilotphase nur KA.

**Fehler** (`pruefe`): falsche Form dieser Felder, `tiefer` ohne höhere Stufe, Falle ohne `fuer`, `gesund` oder `verteidigung`,
Falle ohne Zug der Seite, die hineintappt, Verteidigung nicht regelgerecht oder mit dem Fehlzug, `anteil` unter `n` = 100, Partie ohne Spieler, Ort, Jahr, Ergebnis,
Beleg oder mit falschen Zügen, Stelle mit falscher Folge oder falschem `fehlt`. Außerdem in jedem Satz für die Stimme (`texte(K)`) eine englische Figur
(`R`, `N`, `B`, `Q` vor einem Feld wie `Rd4`, `Nxe5`, `Rad1` oder als Umwandlung `e8=Q`; `englisch(t)` liefert die Fundstellen). Ein Text, der nur aus einem Zug
besteht (auch `Rd4?!`), ist ein Zugfeld und zählt nicht; die Zugfelder selbst (`m`, Schlüssel von `ok` und `w`, `s`, `folge`) bleiben englisches SAN.

**Hinweise** (`hinweise`, `quer`; Fehler bei Kursen, die `kurse/index.json` als `geprueft` führt): `stufe` fehlt; Merkspruch fehlt, gehört zu
einem anderen Kurs, ist doppelt vergeben oder hat denselben Text wie ein anderer;
Eröffnungskurs ohne Falle, die die Seite des Kurses stellt, ohne Falle, in die sie tappen kann, ohne Verweis auf ein Muster, ohne Statistik-Schritt,
ohne belegte Partie; Falle ohne `haeufig`; Falle mit `haeufig.n` ab 100 ohne `anteil`, obwohl `kurse/stufen.json` den Fehlzug dort ausweist (der Hinweis nennt den Anteil); Musterkurs mit weniger als zwei `geht` oder zwei `gehtNicht`, aus weniger als drei Eröffnungen, mit
weniger als drei Eröffnungen in `in` oder einer Kennung in `in`, die es weder als Kurs noch in `kurse/plan/eroeffnungen.json` (Kurse und Kandidaten)
oder `linien.json` (System `<id>` als `e-<id>`) gibt; eine geplante Eröffnung ohne Kurs ist erlaubt (Info des Werkzeugs, kein Hinweis; der Abspieler
zeigt sie als Text statt als Link, `inKurse(M, kurse)`); `muster`-Verweis auf eine Kennung ohne Musterkurs; `stat` ohne Eintrag
in `kurse/stufen.json`; `stat`-Stufe, die `kurse/stufen.json` nicht kennt; Kapitel mit mehr als einer Frage vor dem ersten Zug. Seit KU.9f: mehr als zwei Statistik-Schritte
im Hauptfilm (Nebenteile zählen nicht); Tafel, deren Stufen (die gewählten `stufen`, sonst alle) alle unter 100 Partien liegen oder keinen Zug zeigen;
die Wörter „nicht erfasst“, „zu wenig Partien“, „in deinen Partien“ in einem gesprochenen Feld (`texte(K)`, Groß/klein egal; die Statistik stammt
nie aus den eigenen Partien, fehlende Zahlen zeigt die Tafel selbst); Merkspruch mit mehr als zwölf Wörtern (Striche zählen nicht).

**Hinweise der Gegenlesung** (`regeln(K, {plan, linien})`, Integrator 30.12.; nie Fehler, auch nicht bei `geprueft`, ändern den Stand im Index nicht;
das Werkzeug zeigt sie als `Hinweis (Lesung)`): (a) deutsche Kurznotation in einem Satz aus `texte(K)` (`Lxg5`, `Ke3`, `Dc2+`, `e8=D`; `deutsch(t)`;
die Stimme soll es in Worten sagen, „der Läufer schlägt auf g5“), mit Fundstelle; Zugfelder aus nur einem Zug zählen nicht. (b) Musterkurs: eine Bedingung `k`,
die in keinem `gehtNicht` als `fehlt` vorkommt. (c) Musterkurs: `aus` einer Stelle, das als Kennung oder Name (auch `Name:`-Anfang) in
`kurse/plan/eroeffnungen.json` steht (sonst `linien.json` mit `vor`), dessen Kernstellung aber auf dem Weg von `s` nicht vorkommt (Zugumstellung zählt);
nicht auffindbar = still. (d) Satz mit „ungedeckt“ / „niemand deckt“ und einem Feld, auf dem eine Figur steht, die ihre Seite deckt; Satz mit „niemand schlägt“ /
„kann … nicht (zurück)schlagen“ und einem Feld, auf das vor und nach dem Schritt ein regelgerechter Schlagzug geht (Felder aus dem Satzteil mit dem Stichwort,
sonst aus dem ganzen Satz; bei `ok`/`w` nach dem Zug, bei Stellen eines Musterkurses in `fen`). (e) dieselbe Frage `q` mehr als zweimal in einem Kurs.
(f) zwei Felder mit Strich ohne Leerzeichen in einem gesprochenen Satz (`e3–e4`, `b1-h7`, auch Bindestrich; `strich(t)`), Vorschlag „von e3 nach e4“,
weil die Stimme den Strich verschluckt; `zeichen` eines Musterkurses und `quellen` gelten nicht, ein Strich mit Leerzeichen („e4 – d5“) ist ein Gedankenstrich.

## Werkzeug und Index

```
node tools/kurs-pruef.mjs <id|alle>          # prüfen (Rückgabe 1 bei Fehlern)
node tools/kurs-pruef.mjs <id|alle> --wert   # fehlende Werte rechnen, dann prüfen
node tools/kurs-pruef.mjs <id> --texte       # Sätze für die Stimme
node tools/kurs-pruef.mjs alle --index       # kurse/index.json schreiben
```

`kurse/index.json` `[{id, art, rang, titel, kurz, seite, gruppe, stufe?, merkspruch?, schritte, vorhanden?, stand}]` (Eintrag aus `eintrag(K, stand, sprueche, vorhanden)`;
`stufe` = `K.stufe`, `merkspruch` = Text aus `kurse/merksprueche.json`, beide fehlen, wenn der Kurs sie nicht hat; Leser kommen ohne sie aus;
`schritte` = `anzahl(K)` für den Stand in der Liste; `vorhanden` = Kennung der Übung in `endspiele.js`, die der Kurs ersetzt, aus `kurse/plan/endspiele.json`)
ohne Probekurse, mit Musterkursen, sortiert nach Art und Rang; `stand` ist
`geprueft`, wenn die Prüfung mit Werten fehlerfrei ist und keine Hinweise bleibt, sonst `entwurf` (`plan` bleibt den Listen unter `kurse/plan/` vorbehalten).
Nur der Integrator committet den Index. Der Test verlangt: jeder Eintrag hat eine gültige Datei, ein geprüfter besteht die Prüfung und hat keine Hinweise.

**Stimme (KU.6).** `--texte` liefert die Sätze, die `tools/stimme.mjs` als Clips aufnimmt (je Satz zerlegt wie `zeigen.js saetze`, Züge aus dem Paket `zuege`).
`stimmLuecken(K, {sprueche})` nennt Texte, die `voice.js segments()` mit genau diesen Clips nicht zerlegen kann; `kurs-pruef` zeigt sie als
„Hinweis (Stimme)“, nie als Fehler. Zerlegbar ist ein Satz als Ganzes, mit dem Zug am Satzanfang oder nach einem Doppelpunkt; ein „…“ mitten im Satz vor einem
Zug („Warte … Jetzt kommt Sf3.“) ist es nicht. Ohne Clips läuft der Film stumm mit Lesezeit. Stand 30.12.: keine Lücke in den 19 Kursen auf main.
Das Werkzeug zählt als Kurse nur `e-`, `n-`, `m-` und `probe-<name>.json` ohne `.wert.json` und ohne die Probedaten.
