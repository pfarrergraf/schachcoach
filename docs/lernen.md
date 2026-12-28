# Lehr-Systematik (`lernen.js`)

Reine Logik ohne DOM, Grundlage: `docs/forschung/paedagogik.md` (F1, F2, F4 bis F7, F11, F23, Messgrößen) und `lehrplan.md`.
Tests: `tests/lernen.test.mjs`, `tests/lernen-sim.test.mjs` (echte Daten, 30-Tage-Simulation), Testdaten in `tests/lernen-daten.mjs`.
Alle Zeiten sind Parameter (`jetzt` in ms), Zufall ist `rng`, damit alles in Node prüfbar bleibt.

## Karten

| Typ | `typ` | Quelle | Karten-ID | Zustand nötig? |
|---|---|---|---|---|
| Zugkarte | `zug` | je Schülerzug jeder Lektion und Nebenrunde (`alt`) | `z|<epd>|<SAN>` | ja (Zeitplan) |
| Taktik | `taktik` | `puzzles.json` | `t|<aufgabe>` | nur Verpatztes (Specht-Stapel) |
| Sicher oder Falle? | `sicher` | Falle: erster Zug jeder Aufgabe. Sicher: Lösungszug der Aufgabe, `book.json`, `human.json` (Verlust höchstens 30 cp, Stellung höchstens ±250 cp) | `s|f|…`, `s|l|…`, `s|b|…`, `s|h|…` | nur Verpatztes |
| Fehler | `fehler` | eigene Partien (`ernstfallAbschluss`), Migration von `S.mist` | `f|<epd>` | ja |
| Endspiel | `endspiel` | `endspiele.js` | `e|<id>` | ja |

- **Mehrdeutige Stellungen.** Dieselbe Stellung mit anderem Sollzug in einer anderen Lektion ist eine eigene Karte mit `mehrdeutig:true` und `andere:[{soll,ziel}]`.
  `zielText(k)` liefert den Satz für die Frage („Ziel: Italienisch: der ruhige Aufbau (Hauptvariante). In anderen Lektionen ist hier Nc3 das Ziel.“).
  `bewerte(k, san, {book})` unterscheidet `richtig`, `ok` (eigene Alternative `ok` der Lektion oder Buchzug mit höchstens 45 cp Verlust), `andereLinie` (Sollzug einer anderen Lektion: kein Fehler, aber nicht das Ziel; Vorschlag: Note „schwer“) und `falsch` (mit Widerlegung `text`, `folge` aus `w`).
- **Warum und Plan (TE.8).** Jeder Eintrag in `k.ziel` trägt die Erklärung `t` des Lektionszugs und `plan` (die nächsten zwei eigenen Züge derselben Runde, englische SAN). `erklaerung(k, lessons)` liefert `{t, idee, plan, ende, titel}` aus `ziel[0]`, `plan` mit Zugnummer (`5.d3`, `5…c6`) und `ende` (Schluss der Runde), wo weniger als zwei Züge folgen. Die Wiederholung zeigt nach der Lösung Erklärung, Idee und Plan, nach einem falschen Zug sofort nur die Idee (die Erklärung würde den Zug verraten). Der Zwischenspeicher der Zugkarten in `app.js` trägt deshalb die Fassung im Namen (`zugkarten-v2-…`).
- **Kartenvorspiel.** `k.vor = {fen, zuege:[san,san]}`: Brett auf `vor.fen` stellen, die zwei Halbzüge vorspielen, dann fragen.
- **Sicher-Karten** lösen Stellung und SAN erst bei Bedarf auf: `stellung(k)` setzt `k.fen`, `k.san` (bei Fallen `k.widerSan`, die Widerlegung).
  Die Lösungszüge der Aufgaben sind absichtlich dabei: Sie stammen wie die Fallen aus Mittelspielstellungen. Nur mit Buch- und Partienzügen (Eröffnungsstellungen) könnte man „Sicher“ an der Stellung erkennen statt am Zug.
- Übungskarten (`taktik`, `sicher`) bekommen nur dann einen Zustand, wenn sie verpatzt, mit Tipp oder langsam gelöst wurden. So wächst der Wiederholungsberg nicht mit jeder neuen Aufgabe.

## Zeitplan (Begründung)

FSRS-artig, aber klein und fest: je Karte Stabilität `s` (Tage, nach denen das Behalten auf 90 % fällt) und Schwierigkeit `d` (1 bis 10).
Behalten nach `t` Tagen: `R = 1/(1 + t/(9 s))`. Nach richtiger Antwort wächst `s` mit der Formel von FSRS 4 (Faktor `5·(11−d)·s^−0,2·(e^(1,1(1−R))−1)`, schwer ×0,6, leicht ×1,3, Deckel 180 Tage).
Nach falscher Antwort fällt `s` stark, die Karte kommt morgen wieder. Typische Abstände einer „guten“ Karte: 1, 4, 16, 48, 125 Tage. Fälligkeit zählt in Kalendertagen (kein Warten bis zur Uhrzeit von gestern).
Die Parameter sind **nicht** trainiert, sondern Rundwerte. Das ist Absicht: Der Bericht (F11) sagt, der größere Gewinn komme aus F4 und F5, nicht aus dem Algorithmus. Gewinn bringen
1. die Wiederholung auf Zugebene statt je Lektion (kein Überlernen der ersten Züge),
2. **Wiederholung zuerst**: Fälliges vor Neuem, Neues nur wenn das Fällige in die halbe Einheit passt,
3. Mischung über Eröffnungen und Farben (`mische`) und Fehlzug sofort, am Ende der Einheit und morgen wieder.

Eine echte FSRS-Bibliothek lässt sich später gegen `lerne()` tauschen; die Schnittstelle (`antwort`, `plane`) bleibt gleich.

Taktik und Sicher-Karten laufen auf der Specht-Leiter 1, 3, 7, 21, 60 Tage (Fehler setzt auf Stufe 0 zurück, nach Stufe 60 gilt die Karte als erledigt).

Noten: 1 falsch, 2 schwer (Tipp oder langsam: Zugkarte über 8 s, Taktik über doppelter Medianzeit), 3 gut, 4 leicht (Zugkarte unter 2 s). `antwort(…, {note})` überschreibt.

## Planer

`plane(stand, kat, {minuten, jetzt, fokus, rng, blitz, taktikzahl})` liefert `{items, budget, minuten, faellig, neuErlaubt, neuStopp, text}`.

Reihenfolge der `items`: Musterblitz (ab 10 Minuten), Fälliges (gemischt), neue Lektion, Übungen (Sicher oder Falle? und Taktik, gemischt). Fehlzüge hängt `sitzung` am Ende einmal an.

- Zeitbedarf je Kartentyp: Startwerte (Zug 10 s, Fehler 35 s, Taktik 40 s, Sicher 8 s, Endspiel 120 s, Musterblitz 90 s, neue Lektion 30 s + 15 s je Zug), ab dann gleitend aus gemessenen Sekunden (`dauer`). Fällige Zugkarten werden mit der erwarteten Wiederholung nach Fehlern bewertet (`1 + 1,6·(1−R)`).
- Fälliges: zuerst die Karten mit dem geringsten Behalten (also die ältesten). Der Specht-Stapel belegt höchstens 25 % der Einheit, bleibt Zeit übrig, holt er Rückstand auf, bevor neue Übungen kommen.
- Neue Lektion nur, wenn Fälliges höchstens die halbe Einheit füllt, keine Sperre `neuStopp` (Behaltensquote der Zugkarten unter 80 %, wieder frei über 85 %) und die Lektion in den Rest passt (bis 29 Minuten eine, ab 30 zwei). Nur Lektionen aus dem Repertoire-Fokus.
- Übungen füllen den Rest, 45 % Sicher oder Falle? (65 % bei mehr als 1,5 Einsteller pro Partie in den letzten 10 Partien) und der Rest Taktik rund um die Taktikzahl, schwache Motive öfter.
- Repertoire-Fokus: `fokus` ist eine Liste von Gruppen-Anfängen, `FOKUS_BENJAMIN` = Italienisch und London (Weiß), alle „Sizilianisch…“-Gruppen und Königsindisch (Schwarz). Karten anderer Gruppen ruhen (kein Zustand geht verloren), sie erzeugen keine Wiederholungen und keine neuen Lektionen. `null` = alles.
- `sitzung(stand, kat, plan)`: `weiter()`, `antwort(item, {ok, tipp, sek})`, `zugabe(sek)`. Fehlzug: `sofort` (gleich nochmal fragen, macht die App ohnehin) und einmal am Ende. Ist die Zeit der Einheit herum, entfallen die restlichen Übungen, Fälliges bleibt.

### Simulation (30 Tage, 15 Minuten, `tests/lernen-sim.test.mjs`)

Schüler vergisst nach dem Modell (wahre Stabilität je Karte zufällig), braucht streuende Zeiten, löst Aufgaben zu 75 bis 88 % richtig, macht jede 8. Lektionskarte falsch.

| Lauf | Ergebnis |
|---|---|
| 30 Tage à 15 Min. | Plan nie über 15 Min. (etwa 13,8), tatsächlich im Schnitt 13,9, Maximum 16,9 Min. an einem Tag mit vielen Fehlzügen; 12 neue Lektionen (343 Karten), Rückstand am Ende 0 |
| dazu 5 Tage Pause | 92 Karten liegen danach fällig, Neues pausiert, in drei Tagen abgebaut, Maximum 15,1 Min. |
| 20 Tage à 5 Min. mit Fokus | Maximum 5,3 Min. |

## Musterblitz

`blitzRunde(stand, kat, {rng, r})` gibt 10 Aufgaben (Wertung `Tempozahl ± 100`, am Anfang Taktikzahl − 500, keine aus den letzten 300) und das Zeitlimit für den ersten Zug (10 s).
`blitzErgebnis(stand, runde, [{id, ok, sek}])`: zu spät zählt falsch. Ab 90 % richtig sinkt das Limit auf 7, dann 5 s, unter 70 % steigt es wieder. Die **Tempozahl** ist eine Elo-Zahl über die Blitzaufgaben (`tempoZahl(stand)`), dazu die Medianzeit der richtigen Antworten. Verpatzte oder zu späte Aufgaben wandern in den Specht-Stapel.

## Ernstfall-Partie

- `neueUhr('3+2'|'5+3'|'10+5'|'15+10')`, `uhrStart(u, jetzt)`, `uhrZug(u, jetzt)` nach jedem gespielten Zug (beide Seiten, auch der Computerzug), `uhrStand(u, jetzt)` für die Anzeige. Vor dem ersten Zug jeder Seite läuft keine Zeit.
- Keine Warnungen, keine Rücknahme: das ist Sache der Oberfläche; die Logik kennt keinen Coach.
- Nach der Partie: Liste `zuege:[{san, farbe, fen (vor dem Zug), sek, rest, verlust (cp, optional), cpVor}]` an `ernstfallAbschluss(stand, {seite, uhr, ergebnis, zuege}, {jetzt})`. Gibt Einsteller (Verlust ab 200 cp, nicht in schon verlorener Stellung), Schnellschüsse (unter 3 s), Zeitnotfehler (unter 20 s Rest), Zeitverbrauch, Zeit bis Zug 20 und die höchstens drei schwersten Fehler als fällige Fehlerkarten zurück. `verlust` rechnet die App wie in `review()` mit `analyse` (besser 150 ms je Zug).

## Messgrößen (über dem Protokoll)

`log(stand, {k:'a'|'b'|'p'|'l', …})` schreibt ein kleines Ereignis (Rohereignisse: die letzten 1200; Tageswerte je Typ 120 Tage; Größe des gesamten Spielstands bei 5000 Antworten unter 250 KB).
`trefferquote(stand,{typ,tage})`, `einstellerProPartie(stand,{letzte})`, `tempoZahl`, `zeitBisZug20`, `behaltensquote`, `bericht(stand)` (alles zusammen inklusive Specht-Quote der Wiedersehen). `antwort`, `blitzErgebnis`, `lektionFertig` und `ernstfallAbschluss` protokollieren selbst.

## Migration

`ladeOderMigriere(S, kat)` lädt `localStorage['schachcoach-lernen']` oder baut ihn einmalig aus dem alten `S`:
`S.les` (Stufe und `next` werden zu Stabilität und Fälligkeit aller Zugkarten der gelernten Lektion; Endspiele `e-…` zu Endspielkarten), `S.mist` (Fehlerkarten mit Abstand der alten Stufe, Stufe 5 = erledigt), `S.seen` (gesehene Aufgaben), `S.th`, `S.r`, `S.ju`, `S.gb` (alte Partiezahlen als Partien für die Einsteller-Quote). `S` wird nicht verändert; nichts wird gelöscht.

## Einbau in `app.js` (Spur i1, erledigt)

- **Start.** `lernen()` (einmalig, nach dem ersten Bild) lädt Aufgaben, Buch und Partien, holt die Zugkarten aus dem Zwischenspeicher (Cache Storage `sc-katalog`, Schlüssel = Hash über `LESSONS`; ändern sich Lektionen, wird neu gebaut), baut `K` und lädt oder migriert `LZ` (`ladeOderMigriere`). „Heute“ erscheint sofort mit „Plan wird vorbereitet“ und baut sich neu auf, sobald `LZ` da ist (gleiches gilt für Eröffnungen, Taktik, Fortschritt). `save()` schreibt `LZ` mit. Export/Import („Auf ein anderes Gerät mitnehmen“) enthalten `LZ` als Feld `lz`; ein Code ohne `lz` löst eine neue Migration aus.
- **Fokus** = alle Gruppen mit Schalter „Im Repertoire“ (`inRep`), also auch „Gegen Sizilianisch (Weiß)“, wenn eingeschaltet. `FOKUS_BENJAMIN` wird in der App nicht benutzt.
- **Heute und `train()`:** `plan()` = `Ln.plane` (je Tag und Zustand zwischengespeichert, damit angezeigter und gestarteter Plan gleich sind), Liste je Kartentyp mit Minuten und Haken. `S.unit = {day, i, p: items, budget}`; Fortsetzen baut `Ln.sitzung` aus den restlichen Einträgen. Treffer bei Zugkarten und „Sicher oder Falle?“ schalten nach einer Sekunde selbst weiter, alles andere wartet auf „Weiter“.
- **Bildschirme:** `zugKarte` (Brett, Ziel-Text, Tipp; Bewertung nochmal/schwer/gut/leicht aus Zeit und Richtigkeit, danach „Wieder in n Tagen“), `sicherKarte` (geplanter Zug als gelber Pfeil, zwei große Knöpfe; bei erkannter Falle zieht man die Widerlegung selbst), `musterblitz` (Ring über `#timer`, 10 Aufgaben, Tempozahl). Außerhalb der Einheit: Taktik-Reiter hat Musterblitz und „Sicher oder Falle?“; Taktik und Endspiele dort melden ebenfalls an `Ln.antwort`.
- **Meldungen:** `lesson()` → `lektionFertig` (Fehlzüge als Karten-IDs), `puzzle()`, `mistake()`, `ending()`, `sicherKarte()` liefern `{ok, tipp, sek}` an `se.antwort`. Der Partieblick (`judge`) bleibt im Taktik-Reiter und schreibt ein Ereignis `y:'blick'` (Trefferquote), kommt aber nicht mehr in den Plan; seine Rolle übernimmt „Sicher oder Falle?“.
- **Fehlerkarten.** `Ln.fehlerHinzu(stand, fen, san, {best, motiv})` legt eine fällige Karte an (gleiche Stellung nur einmal), `Ln.fehlerKarte(fen, san, {best, motiv})` beschreibt sie. `addMistake()` in Partie und Auswertung, `ernstfallAbschluss` und der Profil-Import (`syncMist()`: Einträge in `S.mist` mit `pf`, Motiv `mo`, bester Zug `best`) nutzen das; `S.mist` wird sonst nicht mehr geschrieben. Die Karte zeigt das Motiv nach der Lösung.
- **Ernstfall** (Partie-Reiter): Schalter und Uhr (`Ln.uhrNamen`), `ernstGame()`: kein Coach, keine Rücknahme, Uhren in `#clocks`, Gegner denkt 1 bis 4 s (höchstens 4 % seiner Restzeit), Zeitablauf beendet die Partie. Danach Analyse der eigenen Züge (150 ms je Stellung, höchstens 40 Züge), `ernstfallAbschluss`, Auswertungsseite (Einsteller, Zeitverbrauch, Zeit bis Zug 20, teuerste Fehler) und „Fehler jetzt üben“.
- **Fortschritt:** `lernBericht()` aus `Ln.bericht` (Einsteller pro Partie, Tempozahl, Behalten, Trefferquote je Kartentyp, Zeit bis Zug 20, Specht-Quote, Fehlalarm/übersehene Falle). `antwort(…, {u})` speichert das Urteil des Nutzers bei „Sicher oder Falle?“.
- **Prüfhaken für Browsertests:** `globalThis.scKarte` und `scN` (aktuelle Karte, Zähler); Zeitmarken `sc-heute`, `sc-plan` in der Performance-Zeitleiste.

## Blickschule in `app.js` (Spur BE, BE.1)

- **Seite:** Taktik › „Blickschule“ (`og='#blick'`, `bsSeite()`): aktuelle Stufe aus `stufe()` mit Stand je Klasse, die drei
  Formen Zuschauen (Z), Geführt (G) und Frei mit Uhr (F), die vier Fragen. Regeln, Sätze und Wertung kommen aus
  `blickschule.js` (docs/blickschule.md); die Daten (`blickschule.json`, `blickschule-wert.json`) lädt `bsDaten()` beim Start.
- **Formen:** Z spielt die Bilder von `folge()` mit Pfeilen (`r` am Ende = rot) ab, die Reihenfolge wählt `Ln.blickFolge`
  (Klassen im Wechsel, gesehene in `S.bz`). G stellt die Fragen der Stufe (1: alle vier, 2: Frage 2 und 4): Schritt 1
  Felder antippen (eigener `pointerdown` am Brett, Auswahl als `hint`), Schritt 2 seinen Zug in der Stellung nach dem
  Passen ziehen oder „Nichts droht“, im Schach „Ich stehe im Schach“, Schritt 3 eigener Zug oder „Nichts davon“,
  Schritt 4 eigener Zug und seine stärkste Antwort oder „Keine“. Nach jeder Antwort steht die Erklärung aus dem Bild
  dieses Schritts der Folge. F: Stellung, Uhr (`K.UHR_S`), ein Zug; bei einem Fehler die Frage aus `fehlerSchritt`.
- **Rückmeldung zum eigenen Zug** (Schritt 4 und F): `Ln.blickRueck(A, u)` wählt die festen Sätze. Bezug wie `kandidat()`:
  Gab es eine Chance, misst der Verlust gegen den zweitbesten Zug; die verpasste Chance erklären „besser“ und
  „vorsprung“, die Antwort des Gegners erscheint nur, wenn der Zug auch danach mindestens `K.FEHLER_CP` verliert.
  „verlust_matt“ nur, wenn der Zug selbst ins Matt führt; ein Fehler heißt nie „sicher“. Der Test hält jeden Satz aller
  Züge der 90 Aufgaben gegen das Brett.
- **Speicher:** `S.bs` = `[{id, k, s, richtig}]`, nur der erste Versuch je Aufgabe und Stufe (`Ln.blickMerke`), daraus
  `stufe()`. Höchstens 270 Einträge. `S.bz` = gesehene Folgen. Beide gehen mit dem Export mit; ein alter Stand ohne sie
  beginnt bei Stufe 1. Die Auswahl (`Ln.blickWahl`) nimmt zufällig eine noch nicht versuchte Aufgabe der Stufe.
- **Protokoll:** jede Wertung schreibt die Antworten aus `kompetenzAntworten()` mit `kp` (`drohung`, `sicherheit`) und
  `y:'blick'` ins Protokoll; erste Begegnung (`e`) nur beim ersten Versuch einer Aufgabe.
- **Heute:** `kurSchritte()` hängt mit `Ln.blickSchritt` einen Schritt `{id:'k|blick', x:['blick']}` hinter den letzten
  Kurschritt, wenn die Empfehlung (`kurPlan` aus `empfehlung`) an `drohung` oder `sicherheit` arbeitet und nicht alle
  Stufen bestanden sind. Seine Zeit (bis `BLICK.SEK`) geben die Formen dieser Kompetenzen ab, jede behält
  `EMPF.MIN_SEK`; so bleibt die Kur in ihrem Anteil `EMPF.ANTEIL`. Unter `EMPF.MIN_SEK` frei: kein Schritt. `tue(['blick'])` spielt beim ersten Mal eine Folge, dann `BLICK.JE_RUNDE` Aufgaben der
  aktuellen Stufe.

## Nachbesprechung eigener Londoner Partien (Spur BE, BE.4)

- **Einstieg:** Taktik › „Aus deinen Partien“ › „Londoner Partien nachbesprechen“ (`#nbs`, `nbStart()`), sichtbar,
  sobald eine eigene Partie mit Weiß importiert ist. Vor jeder Anzeige `Bg.darf('nachbesprechung')`.
- **Partien:** `Pa.alle()`, davon die eigenen mit Weiß im Aufbau (`Ln.londoner`: erster Zug und alle Züge aus
  `aufbau.eigen` bis Halbzug `aufbau.bis`) und durch die Region des Begleiters (`r.region`), neueste zuerst, höchstens
  `NACH.MAX` mit etwas zu sagen.
- **Schritte** (`Ln.nachSchritte` aus `Bg.nachbesprechung`): der erste Abzweig des Gegners aus einem Knoten der Region
  (`imRegion`, sonst wäre es fast immer 1…Sf6; gespielt mit Anteil gegen den häufigsten Zug), die Stelle, an der er den Baum verließ oder in eine Lücke ging (falls später), und die erste eigene
  Abweichung (gespielt gegen den Zug des Repertoires). Das Brett zeigt die Stellung, in der du am Zug warst, mit Pfeil
  auf den Zug des Repertoires (Eintrag des Begleiters, sonst Baumzug).
- **„Du spielst hier meist …“:** `Ln.eigeneZuegeJe` zählt die eigenen Züge je Stellung über alle eigenen Londoner
  Partien auf dem Gerät (Schlüssel `Bg.epd`, also über Zugumstellung). `Ln.meist` nennt einen Zug nur ab
  `NACH.MEIST_MIN` Partien und nur, wenn er allein vorn liegt.
- Die Sätze laufen stumm (`say(t, cls, null)`); feste Sätze und Nachvertonen folgen mit BE.5.

## Offene Punkte

- Parameter des Zeitplans sind Rundwerte; mit echten Antworten (Protokoll) nachführen oder gegen trainiertes FSRS tauschen.
- Aufgabenzüge als „Falle“: Lichess garantiert nicht, dass jeder erste Zug einer Aufgabe objektiv ein grober Fehler ist (selten Opfer oder Zwangszüge). Prüfung mit Stockfish je Karte wäre ein Werkzeug (`safe.json` im Bericht).
- Zeitbedarf je Kartentyp sind Schätzwerte, bis die App echte Sekunden meldet; Musterblitz und Lektion messen ihre Dauer erst ab dem ersten Durchlauf.
- Endspiel-Urteilskarten („Gewinn oder Remis?“ in 5 s) und „Rechnen“ (F9) sind nicht enthalten.
- Katalogbau (Zugkarten etwa 0,5 s am Rechner) ist durch den Zwischenspeicher aus dem Startpfad; die erste Seite „Heute“ braucht mit 4-facher CPU-Drosselung etwa 1,1 s, fast nur Laden und Übersetzen von etwa 500 KB JavaScript (Lektionspakete 285 KB). Für unter 300 ms müssten die Lektionspakete nach dem ersten Bild per `import()` kommen.
