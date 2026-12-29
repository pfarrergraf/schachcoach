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
- Darunter Weg, Spielen, Rätsel, Für Eltern; ganz unten immer „Nochmal hören“ und „Tempo“.
- Weg: die Stufen als Pfad, fertig, „Hier bist du“ oder später. Keine Zahlen, keine Punkte, keine Serie, kein Vergleich.
- Tippflächen mindestens 56 px, nur Farben der App, hell und dunkel. Hochkant auf dem Handy wird das Brett größer.
- Für Eltern öffnet die Elternseite hinter der Rechenfrage (KZ.6). Was es noch nicht gibt (Rätsel, solange kein
  Rätselthema gelernt ist), zeigt einen ruhigen Satz mit „Zurück“.

### Stand des Kindes

Schlüssel `sc-kinder` (je Zugang über `Zu.sk`):
`{v:1, einstieg:null|'ja'|'bisschen'|'nein', pruefung:null|{z, ergebnis?}, stufe:<Stufen-id, Zahl 0–6>|null, fertig:{<lektion-id>:'JJJJ-MM-TT'}, partie?:{staerke, farbe, warnen}, zeit?:{'JJJJ-MM-TT':sek}, turnier?:{datum:'JJJJ-MM-TT', minuten:10|15|20}|null}`.
Die Abläufe (`kinder/lauf.js`, KZ.3 ff.) schreiben ihn; die Ansicht schreibt nur `zeit` und auf der Elternseite `turnier` und `partie.warnen`.

### Stufen und Probedaten

`stufen()` lädt `kinder/stufen.js` (KL). Fehlt das Modul, gelten die Probedaten `PROBE` in derselben Form; hat eine echte
Stufe noch keine Lektionen, stehen ihre Themen als Probelektionen da (`mitProbe`), sonst gälte der Weg als geschafft. Probelektionen
tragen `probe:true`; die Lektion zeigt dann nur einen ruhigen Satz und hakt nichts ab.

Stufe 6 „Dein erstes Turnier“ hat keine Datei unter `kinder/stufen/`: `ladeStufen()` übergibt ihr `REGELN` aus `kinder/turnier.js`
(KG.4) als Lektionen (KZ.11 a). Ist bei den Eltern ein Turnier eingetragen, setzt `regelDran()` das Turnierwissen von selbst zwischen die
anderen Lektionen, gleich, wie weit der Weg ist: ab `REGEL_TAGE` (28) Tagen vorher abwechselnd, seit Beginn dieses Fensters also nie
mehr Lektionen Turnierwissen als andere, in der Reihenfolge von `REGELN`; bleiben weniger Tage als offene Lektionen Turnierwissen, nur
noch diese. Die Stufe des Kindes und sein Weg bleiben, wie sie sind. Ohne Termin, am Turniertag und danach gilt der Weg wie immer.
`naechster(stand, S, gruppe, heute)` bekommt dafür den Tag; Startseite, großer Knopf, Lektion und Elternseite geben denselben mit.

**Tagesplan (KZ.11 c).** Ist ein Turnier eingetragen, folgt der große Knopf dem Trainingsplan (`plan()` aus `kinder/turnier.js`, erst
geladen, wenn ein Termin da ist, mit dem Stand vom Morgen `vorHeute()`, damit heute Erledigtes den Tag nicht umbaut): `tagAus(plan, heute,
raetselThemen)` liefert die Bausteine von heute, `naechster(…, heute, tag)` den
ersten noch offenen (`planSchritt`); `regelDran()` gilt dann nicht, der Plan setzt das Turnierwissen selbst. Zuordnung: `lektion` → die
nächste Lektion des Wegs, `regeln` → die offene Lektion der Stufe 6 mit dem Thema, `aufgaben` → Rätsel mit `h.thema`, `partie` → Partie,
`leicht` → Rätsel nur mit Schwierigkeit 1 (`h.leicht`), `wiederholung` → in Lektion oder Rätsel danach enthalten (die fangen mit den
fälligen Karten an), nur vor einer Partie oder allein eine Rätselrunde. Ohne gelerntes Rätselthema fallen Rätsel, Wiederholen und Leichtes
weg. Erledigt ist, was im Stand unter `erledigt: {tag, l: [typ…]}` steht (`erledigtDazu`, nur beim regulären Ende: Lektion `lektion`
bzw. `regeln`, ganze Rätselrunde `aufgaben` – zählt auch für Wiederholen und Leichtes –, Partie `partie`, wenn sie zu Ende ging oder nach
zehn eigenen Zügen aufgehört wurde); am nächsten Tag gilt die Liste nicht mehr. Auch über die Kacheln Erledigtes zählt. Danach und an
einem freien Tag: „Für heute bist du fertig. Wenn du magst, spiel noch eine Partie.“ bzw. „Heute ist ein freier Tag. …“, der Knopf
startet nur eine Partie. Die Lektion startet genau die, die der Knopf zeigt (`h.schritt`). Die Elternseite nennt den Baustein von heute.
Feste Sätze: `HEUTE` (in `festeSaetze`, Bereich `oberflaeche`). Tests: `tests/kz11c.test.mjs`, Browser: `tests/kz11c-sicht.mjs`.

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
- `zusammen`: erst die Lösung auf dem Brett zeigen, dann macht das Kind es selbst, bis es klappt (zählt nicht). Der Satz steht
  dabei nur einmal da, als Aufgabe über dem Brett (einmal gesprochen), nicht zugleich im Verlauf. Ohne `ziel` wie `zeig`.
- `allein`: erster Fehlversuch „Nicht ganz. Versuch es noch einmal.“, nach dem zweiten Hilfe (`hilfe`, beim Zug die Figur
  markiert), nach dem dritten zeigt die App die Lösung und stellt die Aufgabe am Ende der Lektion noch einmal.
- `spiel`: das Kind zieht, die Antworten kommen aus `zuege` (der Reihe nach), sonst ein Zufallszug; höchstens sechs Züge
  oder „Spiel beenden“ (der einzige Knopf, zurückhaltend: das Kind soll ziehen; führt zum Ergebnis). Im Aufgabenkasten das Ziel,
  darunter „Geholt: … · Verloren: …“ und in eigener Zeile „Noch … Züge“. Ab zehn Minuten fallen Spiel und Nachholen weg.
  Ein Matt in einem Zug nimmt der Gegner immer, vor allem anderen. Ein Eintrag in `zuege` darf eine Liste sein
  (`["Qh5","Qf3"]`): der erste, der erlaubt ist und nichts verschenkt; passt keiner, fällt er weg. Sonst zieht der Gegner der
  Kinder (Stärke 3), bei `ziel:'halten'` ohne Dame oder Turm einzustellen. Hat das Kind ein drohendes Matt verhindert, beginnt
  das Ergebnis mit „Du hast das Matt verhindert.“; wird es matt, heißt es „Diesmal hat er dich matt gesetzt.“, dann zeigt ein
  Pfeil in der Stellung davor einen Zug gegen das Matt, das Mattfeld markiert: „So schützt du dich vor dem Matt.“
- Ende: `fertig[id]` = Datum, ein Satz „Heute hast du gelernt: <ziel>.“ (`gelerntSatz`; endet das Ziel auf „?“ oder „!“, kein
  Punkt dahinter), Knopf zum Start. „Später weiter“ ist in jedem Schritt außer dem Spiel da (dort über den Pfeil oben links); abgebrochen wird nichts abgehakt, beim nächsten Mal beginnt dieselbe Lektion von vorn.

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
- Uhr (KZ.11 d) als Wahl, ohne Druck: vor der Partie „Spielen wir mit Uhr oder ohne?“ mit „Mit Uhr“ und „Ohne Uhr“.
  Vorgewählt ist „Ohne Uhr“, beim Baustein Partie zur Uhr aus dem Trainingsplan (`h.schritt` mit `heute:'partie'`,
  `thema:'uhr'`) „Mit Uhr“. Je Seite `UHR_MIN` = 10 Minuten; es läuft nur die Zeit der Seite am Zug, die des Gegners mit
  seiner Denkzeit. Anzeige als ruhige Statuszeile „Du 9:30 · Er 10:00“ (Minuten:Sekunden, ohne Rot, ohne Blinken, nicht
  gesprochen). Ist eine Zeit um, endet die Partie ruhig („Die Zeit ist um. Die Partie ist vorbei.“ bzw. „Seine Zeit ist
  um. …“; ein Zug nach Ablauf zählt nicht), die Stärke bleibt gleich, sie zählt als Baustein `partie`, der Rückblick
  folgt wie sonst. Die Elternseite schaltet die Uhr ab („Uhr: an/aus“, Standard an); dann fragt die App nicht.
- Stand: `partie: {staerke, farbe (die letzte), warnen, uhr}` im Stand des Kindes (`uhr:false` nur, wenn die Eltern sie
  abgeschaltet haben). Stärke 6 bis 8 rechnen mit der Engine (`analyse` aus app.js); ohne sie spielt der Gegner wie Stärke 5.

## Rätsel (KZ.11 b, `aufgaben` in `kinder/lauf.js`)

Die Kachel „Rätsel“ (Schlüssel `aufgaben`) startet fünf Aufgaben aus `kinder/aufgaben.json` (KG.3) am Stück.

- Nur Themen, die schon gelernt sind (`raetselThemen`, wie `plan()` in `kinder/turnier.js`): Stufe unter der des Kindes,
  in der Prüfung gekonnt oder alle echten Lektionen des Themas fertig. Ist keins gelernt, kommt `BALD.aufgaben` statt eines Bretts.
- Ablauf je Rätsel: Auftrag im Aufgabenkasten (`RSATZ.auftrag` je Thema), der Gegner zieht `zuege[0]` vor, das Kind zieht
  `zuege[1]` und gegebenenfalls `zuege[3]` (dazwischen zieht der Gegner). Beim letzten Zug eines Mattthemas (`matt1`,
  `grundreihe`, `schaefermatt`) gilt jeder Mattzug. Erster Fehlversuch an einem Zug: „Nicht ganz. Ich helfe dir ein bisschen.“
  und die Figur ist markiert; zweiter: ruhig „Schau, so geht es.“ mit dem Warum, Pfeil auf den Zug, dann der Rest vorgespielt.
  Richtig: „Richtig.“ und das Warum des Themas (`RSATZ.warum`). „Später weiter“ beendet die Runde ruhig.
- Auswahl (`raetselWahl`): je Rätsel das Thema, das in der Runde am seltensten dran war, darin das erste noch nicht gesehene
  der aktuellen Schwierigkeit (die Datei ordnet wenige Figuren zuerst). Schwierigkeit im Stand `raetsel: {stufe 1…5, gesehen}`
  (Beginn 1, höchstens 400 Kennungen): gleich gelöst +1, mit Hilfe gleich, gezeigt −1 (`neueStufe`), nach jeder Antwort gespeichert.
- Falsch Gelöstes kommt wieder: Was Hilfe brauchte, wird eine Karte `r|<id>` mit `typ: 'raetsel'` und der Stellung im
  Speicher `sc-kinder-karten` (lernen.js-Zeitplan, falsch: morgen). Fällige kommen zu Beginn der nächsten Runde, höchstens
  zwei, und ändern die Schwierigkeit nicht. Lektionswiederholung (`faellige`) und Elternseite zählen nur `typ: 'kind'`.
- Schluss ohne Zahl: „Das waren fünf Rätsel.“, nach einem Fehler dazu „Was nicht geklappt hat, kommt bald noch einmal.“;
  dann „Noch fünf Rätsel“ oder „Zum Start“. Alle Sätze sind fest (`festeSaetze`, Bereich `raetsel`).
- `h.thema` (für den Tagesplan, KZ.11 c) beschränkt die Runde auf ein Thema; ist es noch nicht gelernt, gelten alle gelernten. Tests: `tests/kz11b.test.mjs`.

## Für Eltern (KZ.6, `elternDaten`, `elternHtml` in `kinder/ansicht.js`)

„Für Eltern“ stellt zuerst die Rechenfrage auf die Seite (`Zu.frageHuerde`); falsch: „Das stimmt nicht.“, „Zurück“ führt zum Start.
Danach eine Seite für Erwachsene, nicht gesprochen (braucht keine Clips). Jede Zahl steht in einem Satz, der sie erklärt.

- Was schon sitzt: je Stufe „x von y Lektionen abgeschlossen“ mit Titeln, dazu was die erste Prüfung gezeigt hat (`ergebnis.kann`) und wie viele
  Aufgaben beim ersten Mal Hilfe brauchten (Karten in `sc-kinder-karten`).
- Was als Nächstes kommt (`naechster()`), Hilfe am echten Brett (`HILFE` je Stufe, eigene Texte, dazu zwei Sätze, die immer gelten).
- Übungszeit der letzten sieben Tage aus `zeit`: ein Ablauf (Einstieg, Prüfung, Lektion, Partie, Rätsel) zählt vom Start bis zur Rückkehr zum Start
  (`home()`), höchstens 30 Minuten je Mal, unter fünf Sekunden nicht, nach dem Tag auf dem Gerät; 60 Tage bleiben. Wird die App mitten im
  Ablauf geschlossen, zählt dieser nicht.
- Turnier: Tag (bis drei Monate voraus) und Minuten je Tag; der Plan kommt aus `kinder/turnier.js` `plan()` (KG.5), bis dahin aus
  `probePlan` in derselben Form: jeder siebte Tag frei, Partien mit Uhr ab vier Wochen vorher, die letzte Woche kürzer, am Tag davor nur
  Leichtes. Gezeigt werden die nächsten sieben Tage und ein Satz mit Zahl der Tage und Übungstage.
- Schalter Warnung (`partie.warnen`) und Uhr (`partie.uhr`, KZ.11 d), Sichern und mitnehmen: `Zu.exportieren`/`Zu.importieren` nehmen alle Schlüssel des Zugangs
  (`…@<id>`) als Code mit; der Import ersetzt den Stand ganz, ein fremder oder kaputter Code ändert nichts, danach lädt die App neu. Die
  Partien-Datenbank gehört nicht dazu.
- Zugänge verwalten (ohne zweite Hürde, `Zu.verwalten({ohneHuerde:true})`).

### Stimme

Die Stimme spielt nur vorab gesprochene Clips (`voice.js`); Sätze ohne Clip bleiben stumm, der Text steht immer da. Für
Kinderzugänge ist die Stimme an, solange nichts anderes gespeichert ist. Die Sätze der Kinderansicht brauchen eigene Clips.

## Browserprüfung

`tests/kz1-sicht.mjs` (Zugänge), `tests/kz2-sicht.mjs` (Kinderansicht), `tests/kz3-sicht.mjs` (Prüfung) und
`tests/kz4-sicht.mjs` (Lektion, Probelektion als `kinder/stufen/0.json` eingespielt), `tests/kz5-sicht.mjs` (Partie), `tests/kz6-sicht.mjs` (Für Eltern),
`tests/kz8-sicht.mjs` (echte Lektionen der Stufen 0 bis 3, Antworten und Hilfsknöpfe), `tests/kz11c-sicht.mjs` (Trainingsplan, KZ.11 c),
`tests/kz11d-sicht.mjs` (Stufe 6, Rätsel, Partie mit Uhr und Schalter der Eltern; KZ.11 a, b, d; geprüft 390×800 und 820×1180),
Server auf Port 8983; nicht im Gate.

Der ganze Weg in einem Lauf (KZ.7): `tests/kz7-sicht.mjs [hell|dunkel] [breite höhe]`, geprüft mit 390×800 und 820×1180, je hell
und dunkel. Erstes Öffnen mit altem Stand des ersten Zugangs (dazu eine erfundene Partie in `sc-partien`), Kinderzugang anlegen,
Startseite, Einstieg „Ein bisschen“, Prüfung bis zum Ende (Regeln richtig, ab Stufe 2 falsch, also Start bei „Nichts verschenken“),
mittendrin „Später weiter“ und Wechsel zum ersten Zugang (Für Eltern → Hürde → Zugänge verwalten) und über „Wer spielt?“ zurück,
Ergebnis, die erste echte Lektion bis zum Schlusssatz, danach noch einmal hin und zurück. Je Bildschirm: Tippflächen ≥ 56 px,
nichts ragt seitlich heraus, Brett und Knöpfe ganz im Bild, Hintergrund passend zum Farbschema. Daten: Schlüssel des ersten
Zugangs bytegleich, seine Datenbanken mit gleicher Zahl an Einträgen, alle Schlüssel des Kindes nach dem Wechsel unverändert.
Die Prüfung wählt ihre Aufgaben zufällig; ob die Umwandlungsauswahl drankommt, hängt davon ab. Bilder nach `/tmp/kz7-*.png`.
