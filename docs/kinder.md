# Kinder: Zugang und Oberfläche (KZ)

Die gemeinsame Schnittstelle der Kinder-Spuren (KZ, KL, KG) steht in `TASKS.md`, Abschnitt „Schnittstelle der Kinder-Spuren“.
Dieses Dokument beschreibt, was KZ daraus baut. Keine Namen, kein Alter, kein Fortschritt im Repository; Tests nehmen „Kind A“.

## Zugänge (KZ.1, `zugang.js`)

- Der erste Zugang behält alle bisherigen Schlüssel und Datenbanknamen; jeder weitere hängt `@<id>` an (`Zu.sk(k)`).
- Persönlicher Plan, Profil vom PC und Lichess gehören nur zum ersten Zugang.
- Ab zwei Zugängen fragt die App beim Start „Wer spielt?“. Vom Kinderzugang zu einem Zugang ohne Altersgruppe und in die
  Verwaltung geht es nur über eine kleine Rechenfrage für Erwachsene.

## Kinderansicht (KZ.2, `kinder/ansicht.js`, `kinder/kinder.css`)

- Hat der aktive Zugang eine Altersgruppe, ersetzt `app.js` die Seite „Heute“ (`PAGES.home`) durch die Kinderansicht. Jeder
  Weg zurück nach „Heute“ landet damit dort; das Hauptmenü der Erwachsenen ist verborgen (`body.kind`).
- Oben ein großer nächster Schritt: ohne Einstieg „Wir fangen an“, bei angefangener Prüfung „Was kannst du schon?“, sonst
  „Weiter mit: <Stufe>“ mit der ersten offenen Lektion darunter, am Ende des Wegs „Eine Partie spielen“.
- Darunter Weg, Spielen, Aufgaben, Für Eltern; ganz unten immer „Nochmal hören“ und „Tempo“.
- Weg: die Stufen als Pfad, fertig, „Hier bist du“ oder später. Keine Zahlen, keine Punkte, keine Serie, kein Vergleich.
- Tippflächen mindestens 56 px, nur Farben der App, hell und dunkel. Hochkant auf dem Handy wird das Brett größer.
- Für Eltern öffnet bis KZ.6 die Verwaltung der Zugänge (hinter der Rechenfrage). Was noch nicht gebaut ist
  (Aufgaben), zeigt einen ruhigen Satz mit „Zurück“.

### Stand des Kindes

Schlüssel `sc-kinder` (je Zugang über `Zu.sk`):
`{v:1, einstieg:null|'ja'|'bisschen'|'nein', pruefung:null|{z, ergebnis?}, stufe:<Stufen-id, Zahl 0–6>|null, fertig:{<lektion-id>:'JJJJ-MM-TT'}, partie?:{staerke, farbe, warnen}}`.
Die Ansicht liest ihn nur; die Abläufe (`kinder/lauf.js`, KZ.3 ff.) schreiben ihn.

### Stufen und Probedaten

`stufen()` lädt `kinder/stufen.js` (KL). Fehlt das Modul, gelten die Probedaten `PROBE` in derselben Form; hat eine echte
Stufe noch keine Lektionen, stehen ihre Themen als Probelektionen da (`mitProbe`), sonst gälte der Weg als geschafft. Probelektionen
tragen `probe:true`; die Lektion zeigt dann nur einen ruhigen Satz und hakt nichts ab.

## Einstieg und Prüfung (KZ.3, `kinder/lauf.js`)

Der große Knopf führt beim ersten Mal auf die Bühne: „Weißt du schon, wie man Schach spielt?“. „Noch nicht“ setzt Stufe 0,
„Ja“ und „Ein bisschen“ starten die Prüfung (`kinder/pruefung.js`, KL). Aufgaben am Brett: ziehen, Felder antippen (dann
„Fertig“), wählen. „Tipp“ zeigt die Hilfe und zählt halb, „Später weiter“ ist immer da. Nach jeder Antwort steht der Zustand
im Stand; beim nächsten Mal geht es mit derselben Aufgabe weiter. Eine Aufgabe zählt höchstens 60 Sekunden. Am Ende eine
Seite: was schon klappt, wo es losgeht, „Zum Start“. Einbau in app.js über `app:()=>({B, say, ask, acts, choose, input,
pause, alive, start, tab, talk})`; die Abläufe lädt die Ansicht erst beim Tippen.

## Lektion (KZ.4, `lektion` in `kinder/lauf.js`)

Der große Knopf startet die erste offene Lektion der aktuellen Stufe (`naechster()`). Schritte der Schnittstelle, ergänzt um
drei freiwillige Felder: `aufgabe:'zug'|'felder'|'wahl'` (Art der Eingabe; fehlt sie: Zahl als `ziel` → wählen, lauter
erlaubte Züge → ziehen, sonst Felder antippen; `['e4']` ist ein Zug, für das Feld also `aufgabe:'felder'`), `wahl:[Text]`
(Antworten zum Wählen) und `warum` (Erklärung nach der Antwort).

- `zeig`: Erklärung über `say` (die Vorführung greift), Pfeile und Felder auf dem Brett, `zuege` werden vorgespielt.
- `zusammen`: erst die Lösung auf dem Brett zeigen, dann macht das Kind es selbst, bis es klappt (zählt nicht).
- `allein`: erster Fehlversuch „Nicht ganz. Versuch es noch einmal.“, nach dem zweiten Hilfe (`hilfe`, beim Zug die Figur
  markiert), nach dem dritten zeigt die App die Lösung und stellt die Aufgabe am Ende der Lektion noch einmal.
- `spiel`: das Kind zieht, die Antworten kommen aus `zuege` (der Reihe nach), sonst ein Zufallszug; höchstens sechs Züge
  oder „Fertig“. Ab zehn Minuten fallen Spiel und Nachholen weg.
- Ende: `fertig[id]` = Datum, ein Satz „Heute hast du gelernt: <ziel>.“, Knopf zum Start. „Später weiter“ ist in jedem
  Schritt da; abgebrochen wird nichts abgehakt, beim nächsten Mal beginnt dieselbe Lektion von vorn.

Wiederholung: Jede Aufgabe „allein“, die einen Fehlversuch hatte, wird eine Karte im eigenen Lernstand des Kindes
(`sc-kinder-karten` je Zugang über `Zu.sk`, Form von `lernen.js`, Kartenart `kind`, Zeitplan über `Ln.antwort`). Die Karte
trägt die Stelle selbst (`a`: fen, seite, text, ziel, …), bleibt also gültig, wenn sich die Lektion ändert. Zu Beginn der
nächsten Lektion kommen die fälligen Karten, höchstens zwei, nur diese eine Stelle. Der Lernstand der App
(`schachcoach-lernen`) bleibt unberührt.

## Partie (KZ.5, `spielen` in `kinder/lauf.js`)

„Spielen“ (und am Ende des Wegs der große Knopf) startet eine Partie gegen den Anfänger-Gegner `kinder/gegner.js` (KG).

- Farbe und Stärke wählt die App: die erste Partie mit Weiß, danach abwechselnd; die erste Stärke folgt der Stufe (Stufe 0
  und 1 → 1, 2 → 2, 3 und 4 → 3, ab 5 → 4), danach `G.anpassen` nach jeder entschiedenen Partie (zwei Siege: stärker, zwei
  Niederlagen: schwächer; gesagt wird es nur, wenn sich die ganze Stufe ändert). „Aufhören“ ändert die Stärke nicht.
- Immer da: „Was will er?“, „Leichter“, „Schwerer“ (ganze Stufe, sofort gespeichert, 1 bis 8), „Warnung aus/an“, „Aufhören“.
- Warnung: nach dem Zug des Kindes, vor der Antwort des Gegners, über `G.warnung(fen, uci)` (KG.2); bis es sie gibt, über
  `probeWarnung` in derselben Form `{art, felder, text}` (Matt in einem zugelassen, Dame verloren, Figur vermeidbar
  verloren). Höchstens dreimal je Partie, mit dem Grund und markierten Feldern, nie dem besseren Zug; „Zurücknehmen“ stellt
  die Stellung wieder her, „Weiterspielen“ lässt den Zug stehen.
- „Was will er?“: seine beste Drohung als Pfeil (Matt, sonst ein Schlag, der etwas gewinnt) mit einem festen Satz; im Schach
  der Hinweis, sich zuerst darum zu kümmern.
- Danach (ab zwei Zügen des Kindes) genau eine Sache, die gut war (Matt, Figur gewonnen, nach der Warnung besser gezogen,
  Rochade, Bauer gewonnen, Figur ins Spiel, sonst ein sicherer Zug), und eine zum Üben (das Matt, das er setzen konnte,
  eine verlorene Figur, eine freie Figur, die stehen blieb, sein Schlag, sonst „Was will er?“), beide aus dieser Partie, auf
  dem Brett. Bei der verlorenen und der freien Figur ein Versuch am Brett („Weiter“ überspringt). Dann „Noch eine Partie“
  oder „Zum Start“.
- Stand: `partie: {staerke, farbe (die letzte), warnen}` im Stand des Kindes. Stärke 6 bis 8 rechnen mit der Engine
  (`analyse` aus app.js); ohne sie spielt der Gegner wie Stärke 5.

### Stimme

Die Stimme spielt nur vorab gesprochene Clips (`voice.js`); Sätze ohne Clip bleiben stumm, der Text steht immer da. Für
Kinderzugänge ist die Stimme an, solange nichts anderes gespeichert ist. Die Sätze der Kinderansicht brauchen eigene Clips.

## Browserprüfung

`tests/kz1-sicht.mjs` (Zugänge), `tests/kz2-sicht.mjs` (Kinderansicht), `tests/kz3-sicht.mjs` (Prüfung) und
`tests/kz4-sicht.mjs` (Lektion, mit eingespielter Probelektion), `tests/kz5-sicht.mjs` (Partie), Server auf Port 8983; nicht im Gate.
