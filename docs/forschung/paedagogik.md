# Pädagogik: Wie der Schachcoach besser lehrt

Stand: 24.12.2026. Grundlage: Code-Stand `main` (`app.js`, `lessons.js`, `lichess.js`, `explain.js`, Daten), Lernforschung, Schachforschung und Trainerliteratur. Zahlen in eckigen Klammern verweisen auf die Quellen am Ende.

Zielperson: Erwachsener mit wenig Zeit, übt meist am Handy. Lichess: Bullet 1240, Blitz 1410, Rapid 1730, Aufgaben 1930. Ziel 2000.

Kennzeichnung der Belege: **(S)** = Studie oder Übersichtsarbeit, **(T)** = Trainererfahrung ohne kontrollierte Studie, **(W)** = Werkzeug oder Dokumentation.

---

## 0. Einordnung vorab

**Was die Zahlen sagen.** Aufgaben 1930 bei Rapid 1730 ist kein Ausreißer. Aufgabenwertungen liegen fast immer über Partiewertungen, die App sagt das selbst auf der Fortschrittsseite. Auffällig ist das Gefälle Rapid 1730, Blitz 1410, Bullet 1240. Das Wissen ist da, aber es ist nicht schnell genug abrufbar, und die Kontrolle vor dem Zug fällt weg, sobald die Uhr drückt.

**Was die Forschung dazu sagt.**
- Blitzleistung hängt stark an schnellen Erkennungsprozessen: Die Leistung mit unter 5 % der normalen Bedenkzeit erklärt bis zu 81 % der Unterschiede in der Wertung (S) [20].
- Aber: Auch starke Spieler verlieren unter Zeitdruck Qualität, langsames Nachrechnen bleibt für sie mindestens so wichtig wie für schwache (S) [21]. Es reicht also nicht, nur Muster zu pauken. Eine kurze, automatische Kontrolle gehört dazu.
- In einer Auswertung sehr vieler Züge aus Endspielen mit bekannter Wahrheit (Tablebase) sagt die Schwierigkeit der Stellung Fehler besser vorher als Spielstärke oder Restzeit (S) [23]. Folge: Die App muss herausfinden, in welchen Stellungstypen dieser Spieler patzt, und genau die üben.
- Ernsthaftes Üben allein ist einer der stärksten Prädiktoren für Spielstärke (S) [19], erklärt aber nur einen Teil (etwa ein Drittel der Varianz in der Neuauswertung) [19]. Partien spielen und auswerten gehört dazu (T) [33][34].

**Was die App heute tut (Befund am Code).**

| Stelle | Heute | Folge fürs Lernen |
|---|---|---|
| `plan(mins)` | Plant nach Stückzahl, nicht nach Zeit. 15 Min. = bis zu 14 Bausteine (8 Aufgaben, 3 Fehler, 2 Wiederholungen, 1 neue Lektion). Höchstens 1 bis 2 fällige Lektionen je Einheit, neue Lektion kommt trotzdem. | „15 Minuten“ dauern vermutlich deutlich länger (nicht gemessen). Wiederholungsschulden können wachsen, während Neues dazukommt. |
| `lesson()` | Bewertet die ganze Lektion (im Schnitt 16,5 eigene Züge, bis 30). Ein Fehler in Zug 11 wiederholt auch Zug 1 bis 10. Immer dieselbe Reihenfolge, immer von Zug 1. | Viel Zeit für längst Gekonntes. Die ersten Züge werden überlernt, die kritischen zu selten abgefragt. |
| `lesson()` im Abfragemodus | Fragen (`q`) werden ausgeblendet, Tipp und „Was droht?“ bleiben. | Guter Ansatz (Abruf), aber ohne Zeitmessung und ohne Mischung über Eröffnungen. |
| `puzzle()` | Ohne Uhr. Gelöste und verpatzte Aufgaben kommen nie wieder (`S.seen`). Jede Aufgabe enthält garantiert eine Taktik. | Kein Tempo-Training, kein Wiedersehen von Mustern, keine Übung für die Frage „Ist hier überhaupt etwas?“ |
| `game()` | Ohne Uhr. Coach ruft vor dem Fehler „Halt!“ und bietet Rücknahme an, meldet auch Chancen von sich aus. | Dauernde Sofort-Rückmeldung macht abhängig (S) [7]. Im Ernstfall warnt niemand. |
| `review()` | 60 ms Stockfish je Zug, höchstens 3 Wendepunkte je Partie, zwei Kategorien (Schlagzug oder Drohung übersehen). Uhrzeiten und Partiephase werden nicht geholt. | Kein Fehlerprofil. Die App weiß nicht, ob Zeitnot, Schnellschuss oder fehlendes Wissen die Ursache war. |
| `mistake()` | Abstände 1/3/10/30/90 Tage, Rückfall auf 0 bei Fehler. | Gut. Bleibt so. |
| Lektionen | 74 Lektionen in 25 Gruppen, 1222 eigene Züge in 1012 verschiedenen Stellungen. Alles Eröffnung, kein Endspiel, keine Pläne als Übung. | Sehr breit für 15 Minuten am Tag. Endspielwissen fehlt ganz. |
| `say()` mit Ton | Liest jeden angezeigten Text wortgleich vor. | Doppelung von Text und Sprache kann das Lernen stören (S) [11]. |
| `stage()` | Etappe hängt an der Taktikzahl. | Mit 1930 gilt „keine Figur mehr einstellen“ als erledigt, obwohl genau das in schnellen Partien das Problem ist. |

---

## 1. Kurzfazit: die fünf Hebel für genau diesen Nutzer

1. **Sicherheitskontrolle automatisieren und messen.** Vor jedem Zug: Was will ich ziehen, und was kann der Gegner danach mit Schach, Schlagzug oder Drohung? Das ist Trainerkonsens (T) [31][32] und lässt sich als Wenn-dann-Regel einschleifen (S) [10]. Heute übt die App nur „finde den Gewinnzug“, nie „ist mein Zug sicher?“. Neue Übung „Sicher oder Falle?“ aus den vorhandenen Aufgaben, dazu eine Messgröße „Einsteller pro Partie“.
2. **Tempo durch Wiedersehen statt immer Neues.** Schnelles Erkennen beruht auf gespeicherten Mustern (S) [15][16][17]. Muster festigen sich durch wiederholten Abruf mit Abstand (S) [1][2][3]. Also: verpatzte und langsam gelöste Aufgaben kommen wieder (Specht-Methode, T) [28], dazu kurze Runden mit leichten Aufgaben auf Zeit, Genauigkeit vor Tempo.
3. **Üben wie im Ernstfall, Rückmeldung danach.** Partie mit Uhr, ohne Warnungen, Auswertung erst am Ende. Hilfen stufenweise ausschleichen (S) [7]. Fehler aus den echten Lichess-Partien nach Ursache sortieren (eingestellt, Drohung übersehen, Zeitnot, Schnellschuss, Phase) und das Training danach gewichten (S) [23], (T) [34].
4. **Abruf klein schneiden, mischen, Wiederholung zuerst.** Wiederholung auf Zug-Ebene statt Lektions-Ebene (W) [27], gemischt über Eröffnungen und Farben (S) [4][5], Fehlzug sofort und am Ende der Einheit noch einmal (S) [8]. Die Einheit hält die Minuten ein und holt erst Fälliges, dann Neues. Repertoire vorerst eng halten.
5. **Fehlendes Pflichtwissen nachliefern: Endspiel-Grundstellungen und Pläne.** Rund 25 Stellungen (Opposition, Quadratregel, Schlüsselfelder, Lucena, Philidor und Verwandte) als geprüfte Pakete, jeweils mit Ausspielen gegen Stockfish (T) [36][37]. Wer die Stellung kennt, braucht mit 20 Sekunden auf der Uhr nicht mehr zu rechnen. Dazu zu jeder Hauptvariante ein Plan-Baustein.

Dazu als Rahmenbedingung: kurze, verlässliche Einheiten, Wochenziel statt Tagesserie, sichtbarer Fortschritt an Partie-Messgrößen (S) [13][14].

**Ehrliche Erwartung.** Von Blitz 1410 auf 2000 ist mit 15 Minuten am Tag kein 12-Wochen-Ziel. In 12 Wochen sollten sich die Prozessgrößen messbar bewegen (weniger Einsteller, schnellere Muster, stabile Eröffnungszüge). Wertungszahlen folgen verzögert, das berichten auch die Autoren der Wiederholungsmethoden selbst [29].

---

## 2. Funktionsliste

Aufwand: **S** = unter einem Tag, **M** = ein bis drei Tage, **L** = mehr oder viel Inhalt. Priorität: **A** = zuerst, **B** = danach, **C** = später oder nur bei Bedarf.

Alle Vorschläge bleiben innerhalb der Grundsätze aus `AGENTS.md`: keine KI zur Laufzeit, alles statisch und offline, neue Inhalte werden von Werkzeugen geprüft.

| Nr. | Funktion | Nutzen und Quelle | Umsetzung in dieser App | Aufwand | Prio |
|---|---|---|---|---|---|
| F1 | **„Sicher oder Falle?“** (Sicherheitskontrolle als eigene Übung) | Trainiert die Frage vor dem Zug statt nur das Finden von Gewinnzügen. Kontrolle auf Schachs, Schlagzüge, Drohungen ist Trainerkonsens (T) [31][32]. Wenn-dann-Pläne erhöhen die Umsetzung guter Vorsätze deutlich, d = 0,65 (S) [10]. | Brett zeigt eine Stellung, ein Pfeil zeigt „deinen geplanten Zug“. Zwei Knöpfe: „Sicher“ oder „Verliert etwas“. Bei „Verliert etwas“ ziehst du die Widerlegung für den Gegner. Datenquelle liegt schon vor: Jede Lichess-Aufgabe beginnt mit dem echten Fehlzug eines Menschen (FEN plus erster Zug in `puzzles.json`) [30]. Sichere Gegenstücke rechnet ein Werkzeug vorab mit Stockfish (`safe.json`, von `check` geprüft). Gezählt werden Treffer, Fehlalarme und Zeit. | M | A |
| F2 | **Ernstfall-Partie** (Uhr, keine Warnungen, Auswertung danach) | Dauernde Sofort-Rückmeldung verbessert die Leistung beim Üben, schadet aber dem Behalten. Seltenere, zusammengefasste Rückmeldung ist besser (S) [7]. Üben unter den Bedingungen der Anwendung ist eine erwünschte Erschwernis (S) [6]. | Auf der Seite „Partie“ wählst du „Mit Coach“ (wie heute) oder „Ernstfall“ mit 3+2, 5+3 oder 10+5. Im Ernstfall läuft eine Uhr, es gibt kein „Halt!“, keine Rücknahme, keinen Chancen-Hinweis. Nach der Partie zeigt der Coach die Wendepunkte mit deinem Zeitverbrauch und legt sie ins Fehlertraining. Zwischenstufe: Coach fragt bei jedem dritten Zug nur „Sicher?“, auch bei guten Zügen, damit die Frage kein Signal ist. | M | A |
| F3 | **Fehlerprofil aus Lichess-Partien** | Fehler hängen stärker am Stellungstyp als an Zeit oder Stärke (S) [23]. Auswertung eigener Partien gilt als wirksamste Einzelmaßnahme (T) [34]. Fehler mit hoher Sicherheit begangen und dann korrigiert bleiben besonders gut haften (S) [9]. | `lichess.js` holt zusätzlich `clocks`, `evals`, `division`, `opening`, `accuracy` [30]. `review()` ordnet jeden Wendepunkt ein: Figur eingestellt, Drohung des Gegners übersehen (Nullzug-Prüfung wie in `threat()`), eigene Chance verpasst, Endspieltechnik. Dazu Marker: Zeitnot (unter 20 s Rest), Schnellschuss (Zug in unter 3 s), Phase. Seite „Fortschritt“ zeigt „Dein Fehlerprofil“ als Balken. `plan()` gewichtet danach (viele Einsteller: mehr F1, viele Endspielfehler: mehr F8). Rechenzeit je Zug von 60 ms auf mindestens 150 ms oder Lichess-Bewertungen nutzen. | M | A |
| F4 | **Einheit nach Zeit, Wiederholung zuerst, Schuldendeckel** | Abruf und verteiltes Üben sind die zwei am besten belegten Lerntechniken (S) [2]. Verteilte Wiederholung wirkt nur, wenn sie pünktlich stattfindet (S) [3]. Kurze, verlässliche Einheiten stützen das Kompetenzerleben (S) [13]. | Die App misst die Dauer jedes Bausteins und füllt die Einheit bis zur gewählten Minutenzahl. Reihenfolge: 1 Minute Musterblitz zum Aufwärmen, dann alles Fällige (Zugkarten, eigene Fehler, Specht-Stapel), dann erst Neues. Neue Lektionen gibt es nur, wenn die fälligen Karten in die halbe Einheit passen. Startseite sagt ehrlich: „Heute fällig: 14 Züge und 3 Fehler, etwa 6 Minuten.“ | S | A |
| F5 | **Zugkarten** (Wiederholung auf Zug-Ebene, gemischt) | Chessable führt je Zug einen eigenen Zeitplan (W) [27]. Gemischtes Üben schlägt geblocktes im späteren Test, auch wenn es sich beim Üben schwerer anfühlt (S) [4][5]. Abruf bis zum Erfolg und Wiederkehr in späteren Sitzungen hält am längsten (S) [8]. | Nach dem ersten Durchgang einer Lektion wird jeder eigene Zug eine Karte (`S.card`). In der Wiederholung springt die App direkt in fällige Stellungen, spielt die letzten zwei Halbzüge kurz als Zusammenhang vor und fragt „Dein Zug?“, quer durch alle Eröffnungen und beide Farben. Falscher Zug: Widerlegung wie heute, sofort noch einmal, dann am Ende der Einheit und morgen wieder. Antworten über 8 Sekunden zählen als „schwer“. Zu beachten: 24 Stellungen kommen in mehreren Lektionen mit verschiedenem Sollzug vor. Dort nennt die Frage das Ziel („Hauptvariante“ oder „Falle stellen“) und nimmt beide Züge an. | M | A |
| F6 | **Specht-Stapel** (verpatzte und langsame Aufgaben kommen wieder) | Dieselben Aufgaben mehrfach und jedes Mal schneller lösen (T) [28]. Deckt sich mit Abruf plus Abstand (S) [1][3]. Vorsicht: Belege sind Erfahrungsberichte, Kritiker halten reine Taktikschleifen für zu einseitig [29]. Darum nur als Teil der Einheit. | Jede Aufgabe mit Fehler, Tipp oder mehr als doppelter Medianzeit wandert in `S.woo`. Sie kommt nach 1, 3, 7, 21, 60 Tagen wieder, ohne Einfluss auf die Taktikzahl. Der Coach sagt: „Letztes Mal 48 Sekunden, jetzt 12.“ In jeder Einheit zuerst 2 bis 4 Aufgaben aus dem Stapel, dann neue. | S | A |
| F7 | **Musterblitz** (leichte Aufgaben auf Zeit) | Blitzstärke hängt an schneller Mustererkennung (S) [20], gespeichert als Chunks und Templates (S) [15][16]. Lichess Storm zeigt das Format (W) [30]. Einschränkung: Für Tempo-Aufgaben gibt es keine kontrollierte Studie. Raten unter Zeitdruck schadet, darum Genauigkeit vor Tempo. | 10 Aufgaben, 400 bis 600 Punkte unter deiner Taktikzahl (die Sammlung hat je 960 Aufgaben pro 200er-Band), 10 Sekunden für den ersten Zug, keine Tipps. Falsch oder zu spät: Lösung zeigen, ab in den Specht-Stapel. Ergebnis: Trefferquote und Medianzeit als eigene „Tempozahl“. Regel im Coach-Text: erst ab 90 % richtig wird die Zeit auf 7 Sekunden verkürzt. | S | A |
| F8 | **Endspiel-Pflichtpakete** | Dworezki trennt Pflichtwissen ausdrücklich vom Rest (T) [37]. De la Villa wählt nach Häufigkeit und Lernbarkeit (T) [37]. Jussupow arbeitet mit kurzen Kapiteln und Bestehensgrenze, sonst Kapitel wiederholen (T) [36]. Lichess-Übungen zeigen das Format „Stellung gegen den Computer ausspielen“ (W) [30]. | Lektionsformat bekommt ein Feld `fen` (Änderung in `lesson()`, `precompute.mjs`, `check.mjs` an je einer Stelle). Drei Pakete mit je 8 Stellungen: Bauernendspiele (Quadrat, Opposition, Schlüsselfelder, Randbauer, Dreieck, entfernter Freibauer, Durchbruch), Turmendspiele (Lucena, Philidor, Turm hinter den Freibauern, kurze und lange Seite, abgeschnittener König), Verschiedenes (Dame gegen Bauer auf der 7. Reihe, falscher Läufer, Grundmatts). Je Stellung drei Schritte: Idee mit Merksatz, dann „Gewinn oder Remis?“ in 5 Sekunden bei leicht veränderter Stellung, dann Ausspielen gegen Stockfish über das vorhandene `game({side,fen})`. Bestehensgrenze je Paket. Beim Schreiben prüft ein Werkzeug jede Stellung gegen die Lichess-Tablebase [30]. | M (Format) + L (Inhalt) | A |
| F9 | **Rechnen: ganze Variante blind eingeben** | Kandidatenzüge für beide Seiten suchen und die Variante zu Ende rechnen, bevor man zieht (T) [35]. Visualisierung ist das Bindeglied zwischen Mustererkennung und Zugwahl (S) [22]. Erschwerter Abruf lohnt sich später (S) [6]. | Eigener Baustein „Rechnen“ mit Aufgaben 100 bis 300 Punkte über deiner Zahl, 2 bis 3 Stück, ohne Uhr. Du gibst die ganze Lösung ein, auch die Antworten des Gegners, aber das Brett bleibt stehen. Erst am Ende spielt der Coach deine Variante neben der richtigen ab. Vorher optional: bis zu drei Kandidatenzüge antippen, der Coach sagt danach, ob der beste dabei war. Messgröße: Anteil vollständig richtiger Varianten. | M | B |
| F10 | **Repertoire-Abgleich mit eigenen Partien** | Schließt den Kreis lernen, spielen, auswerten (T) [34]. Zeigt, welche Karten im Ernstfall wirklich fehlen, statt alle gleich zu behandeln (S) [23]. | Bei der Lichess-Auswertung vergleicht die App jede Stellung der ersten 12 Züge mit den Lektionsstellungen. Meldung: „In 3 von 10 Partien mit Italienisch bist du in Zug 6 abgewichen. Sollzug Lb3.“ Die Karte wird sofort fällig. Stellungen, die oft vorkamen und in keiner Lektion stehen, erscheinen als Wunschliste für neue Lektionen. | M | B |
| F11 | **FSRS statt fester Stufen** | FSRS schätzt je Karte Stabilität und Schwierigkeit und plant auf eine Ziel-Behaltensquote (W) [26]. Im offenen Vergleich sagt es das Vergessen genauer vorher als SM-2. Die oft genannten 20 bis 30 % weniger Wiederholungen stammen laut Projekt selbst aus alten Simulationen und sind mit Vorsicht zu lesen [26]. | Erst nach F5 sinnvoll. Eine kleine FSRS-Umsetzung mit Standardparametern als eigene Datei einbinden (zum Beispiel aus `ts-fsrs` [26], fest abgelegt, kein Build). Ziel-Behaltensquote 90 %. Bewertung automatisch: falsch = „nochmal“, richtig mit Tipp oder langsam = „schwer“, richtig = „gut“, richtig unter 2 Sekunden = „leicht“. Gewinn bei gut 1000 Karten und einem Nutzer: saubere Behandlung überfälliger Karten nach Pausen und eine ehrliche Vorschau der Last. Der größere Gewinn kommt aus F4 und F5, nicht aus dem Algorithmus. | M | B |
| F12 | **Abrufstufen je Lektion** (lernen, Lücken, frei) | Sich testen schlägt erneutes Ansehen deutlich, sobald nach Tagen geprüft wird (S) [1]. Die Schwierigkeit soll steigen, solange der Abruf noch gelingt (S) [6]. | Stufe 1 wie heute mit Fragen. Stufe 2 „Lücken“: Die Linie läuft von selbst, hält nur an den kritischen Zügen (die mit `q` oder `w`). Stufe 3 „Aus dem Gedächtnis“: ganze Linie ohne Text, mit Zielzeit 3 Sekunden je Zug, am Ende nennst du den Merksatz, bevor er erscheint. Ab Stufe 4 weicht der Gegner manchmal nach `human.json` ab und du spielst fünf Züge weiter. | M | B |
| F13 | **Pläne und Musterpartien zu den Eröffnungen** | Hauptvarianten nützen erst, wenn der Plan danach klar ist. Aagaards drei Fragen: Wo sind die Schwächen, was will der Gegner, welche Figur steht am schlechtesten (T) [35]. Typische Stellungen mit Plan zu verknüpfen entspricht der Template-Theorie (S) [16][18]. | Mit dem Feld `fen` aus F8 entsteht `kind:"plan"`: Lektion ab der Endstellung einer Hauptvariante, 8 bis 12 Züge, Fragen nach Hebel, schlechtester Figur, Ziel des Gegners. In der Einheit folgt nach einer Hauptvariante regelmäßig „Eröffnung ausspielen“: 10 Züge gegen den menschlich ziehenden Gegner, danach die Bewertung und der erste Zug, der vom Plan abwich. | M + L (Inhalt) | B |
| F14 | **Serie ohne Fehler** | Gegenstück zum Musterblitz: Sorgfalt statt Tempo. Format bekannt von Lichess Streak (W) [30]. Übt genau die Haltung „erst prüfen, dann ziehen“ (T) [32]. | Aufgaben mit steigender Schwierigkeit ab 1200, ohne Uhr. Der erste Fehler beendet die Serie. Anzeige: aktuelle Serie, beste Serie, Median der letzten zehn. Keine Tipps. | S | B |
| F15 | **Wochenziel statt Tagesserie, sichtbarer Fortschritt** | Gebrochene Serien senken die Bereitschaft weiterzumachen, reparierbare Serien mildern das (S) [14]. Autonomie und Kompetenzerleben tragen die Motivation (S) [13]. | Statt „Tage in Folge“ zeigt die Startseite „4 von 5 Trainingstagen diese Woche“ mit frei wählbaren Ruhetagen und dazu die Summe aller Trainingstage. Ein verpasster Tag lässt sich mit einer 5-Minuten-Einheit am Folgetag ausgleichen. Seite „Fortschritt“ zeigt drei Kurven, die mit Partien zu tun haben: Einsteller pro Partie, Tempozahl, Behaltensquote. | S | B |
| F16 | **Ermüdung erkennen, Stopp-Regel** | Im Tagesverlauf entscheiden Spieler schneller und ungenauer (S) [24]. Ob Niederlagen weitere Niederlagen nach sich ziehen, ist über alle Spieler nicht belegt, bei einzelnen aber schon (S) [25]. Also persönlich messen statt behaupten. | In der Einheit: drei Fehler in Folge oder Antwortzeiten 50 % über deinem Schnitt, dann bietet der Coach an, mit einer leichten Aufgabe abzuschließen. Aus den Lichess-Partien rechnet die App deine eigene Quote nach zwei Niederlagen in Folge und nach Uhrzeit und sagt nur dann etwas, wenn der Unterschied deutlich ist: „Nach zwei Niederlagen holst du 31 % statt 49 %. Pause?“ | S bis M | B |
| F17 | **Ton neu gedacht** (sprechen statt doppeln, Ruhe beim Rechnen) | Gesprochene Erklärung zum Bild schlägt Text zum Bild, weil die Augen auf dem Brett bleiben. Wortgleicher Text plus Sprache kann schaden, kurze Stichworte nicht (S) [11]. Lange gesprochene Texte überlasten, weil Sprache flüchtig ist (S) [12]. | Bei „Ton an“ zeigt das Aufgabenfeld nur ein Stichwort („Gabel“, „Falle!“), der Satz wird gesprochen und ist per Antippen nachlesbar. Der Coach spricht vor der Aufgabe und nach der Antwort, nie während die Uhr läuft. Varianten werden nicht vorgelesen, sondern als Pfeile gezeigt. Merksätze (`end`) immer sprechen, sie sind das sprachliche Etikett fürs Muster. Vorab erzeugte Sprachdateien (`tools/tts`) statt Gerätestimme, damit Zugnamen sauber klingen. | S bis M | B |
| F18 | **„Was droht?“ als Frage statt als Knopf** | Die Drohung selbst zu finden ist Abruf, sie angezeigt zu bekommen ist Wiedererkennen (S) [1]. Entspricht der Frage „Was macht der letzte Zug alles?“ (T) [31]. | In Partie mit Coach und im Fehlertraining fragt der Coach in jedem vierten Zug zuerst: „Was droht dein Gegner? Tippe das Feld.“ Auch „nichts“ ist eine gültige Antwort. Richtig: weiter. Falsch: roter Pfeil wie heute in `threat()`. Zählt in die Messgröße „Drohungen erkannt“. | S bis M | B |
| F19 | **Wenn-dann-Karte vor der Lichess-Partie** | Wenn-dann-Pläne wirken gerade dann, wenn eine bekannte Handlung im entscheidenden Moment nicht abgerufen wird (S) [10]. Blumenfeld-Regel: Zug gedanklich festlegen, dann die Stellung mit Anfängeraugen ansehen (T) [32]. | Knopf „Ich spiele jetzt auf Lichess“. Der Coach zeigt eine Karte, die du einmal antippst: „Wenn ich den Zug weiß, dann frage ich: Was schlägt er, was gibt Schach, was hängt?“ Dazu eine 60-Sekunden-Runde „Sicher oder Falle?“ zum Einstimmen. Danach fragt die App beim nächsten Öffnen, ob sie die Partien holen soll. | S | B |
| F20 | **Etappen nach Partie-Messgrößen** | Die Rückmeldung soll an dem hängen, was verbessert werden soll (S) [7][13]. | `stage()` liest Einsteller pro Partie und Tempozahl statt nur der Taktikzahl. Etappe 1 gilt erst als geschafft, wenn in 20 ausgewerteten Partien weniger als ein Einsteller pro Partie steht. | S | B |
| F21 | **Blindzüge mit Ansage** | Rechnen heißt, Stellungen zu sehen, die nicht auf dem Brett stehen (S) [22]. Der Ton trägt hier echte Information und doppelt nichts (S) [11]. Einschränkung: Dass reines Blindspiel die Spielstärke hebt, ist nicht belegt [17][18]. | Die App zeigt eine Aufgabenstellung, sagt den Zug des Gegners nur an („Turm d1 nach d7“) und lässt das Brett stehen. Du löst aus dem Kopf. Stufe 2: zwei angesagte Halbzüge. Nur als Teil des Bausteins „Rechnen“, nicht als eigener Schwerpunkt. | M | C |
| F22 | **Stellung merken** | Klassische Messung von Schachwissen: Meister merken sich Partiestellungen in Sekunden, weil sie Chunks erkennen (S) [15]. Als Trainingsmethode schwach belegt, als Messung brauchbar [18]. | Stellung 5 Sekunden zeigen, dann ausblenden. Frage: „Welche Figuren stehen ungedeckt?“ Antippen auf leerem Brett. Höchstens einmal pro Woche als Messpunkt. | M | C |
| F23 | **Repertoire-Fokus** | Enges Repertoire mit typischen Stellungen und Plänen statt vieler Varianten (S/T) [18]. Weniger Karten heißt pünktlichere Wiederholung (S) [3]. | Die App fragt einmal: „Womit eröffnest du, was spielst du gegen 1.e4, was gegen 1.d4?“ Nur diese Gruppen liefern neue Lektionen und Karten (heutiges „Vertiefen“, aber als Pflichtwahl). Alles andere bleibt in der Übersicht, erzeugt aber keine Wiederholungen. | S | A (Einstellung, kein Bau) |

**Reihenfolge für die Umsetzung.** Fast alles berührt `app.js`, das für Spuren zurzeit gesperrt ist (`.lanes/config.toml`, `taboo_paths`). Sinnvoll ist eine Spur mit Schreibrecht auf `app.js`, die nacheinander arbeitet:

1. Messen (Zeit je Antwort und je Baustein speichern), dann F4, F6, F7, F23. Alles S, sofort spürbar.
2. F1 und F2. Das ist der Kern für diesen Nutzer.
3. F3, danach F20 und F16, weil sie auf dem Fehlerprofil aufbauen.
4. F5, danach F11 und F12.
5. F8 (Format), dann Inhalt als eigene Spur wie bei O1. F13 nutzt dasselbe Format.

---

## 3. Zwölf-Wochen-Plan, den die App führen kann

**Zeitrahmen pro Woche:** etwa 90 Minuten in der App und 60 bis 90 Minuten Partien auf Lichess. Bullet ruht in diesen 12 Wochen, weil dort keine Zeit für die Kontrolle bleibt, die gerade gelernt wird.

**Standardwoche**

| Tag | Minuten | Inhalt |
|---|---|---|
| Mo | 15 | Standard-Einheit |
| Di | 5 | Nur Fälliges und 1 Minute Musterblitz |
| Mi | 15 | Standard-Einheit |
| Do | 5 | Nur Fälliges und 1 Minute Musterblitz |
| Fr | 15 | Standard-Einheit |
| Sa | 30 | Lange Einheit: Partien der Woche auswerten, Rechnen, Endspiel |
| So | 0 bis 5 | Ruhetag, zählt nicht als Lücke |
| dazu | 60 bis 90 | 2 Partien Rapid 10+5 und 3 bis 4 Partien Blitz 5+3, nie mehr als 3 Partien am Stück |

**Aufbau einer 15-Minuten-Einheit (Anteile ändern sich je Phase)**

| Baustein | Phase 1 | Phase 2 | Phase 3 | Phase 4 |
|---|---|---|---|---|
| Musterblitz zum Aufwärmen | 1 | 2 | 1 | 1 |
| Fälliges: Zugkarten, eigene Fehler, Specht-Stapel | 5 | 5 | 4 | 5 |
| Sicher oder Falle? | 4 | 2 | 2 | 2 |
| Neue Taktik gemischt oder Serie ohne Fehler | 3 | 3 | 2 | 3 |
| Rechnen | 0 | 0 | 3 | 2 |
| Neues: Lektion, Endspielstellung oder Plan | 2 | 3 | 3 | 2 |

**Phase 1, Woche 1 bis 2: Messen und sichern**
- Tag 1: 30 Lichess-Partien einlesen, Fehlerprofil erstellen. Ausgangswerte für alle Messgrößen aus Abschnitt 4 festhalten.
- Repertoire festlegen (F23): ein System mit Weiß, eine Antwort auf 1.e4, eine auf 1.d4.
- Täglich „Sicher oder Falle?“. Wenn-dann-Karte vor jeder Lichess-Partie.
- Samstag: eine Ernstfall-Partie 10+5 in der App, danach Auswertung.
- Ziel der Phase: Die Kontrollfrage wird zur Gewohnheit. Noch kein Tempo.

**Phase 2, Woche 3 bis 6: Tempo**
- Specht-Stapel läuft, Ziel sind zwei bis drei Wiedersehen je Aufgabe, jedes Mal schneller.
- Musterblitz täglich, Zeitgrenze erst senken, wenn 90 % richtig sind.
- Endspielpaket 1 (Bauernendspiele): zwei neue Stellungen pro Woche, samstags Ausspielen.
- Ernstfall-Partie 5+3 in der App einmal pro Woche, Lichess-Blitz 5+3 mit Auswertung.
- Neue Eröffnungslektionen nur aus dem Kernrepertoire, höchstens zwei pro Woche.

**Phase 3, Woche 7 bis 10: Rechnen, Endspiel, Pläne**
- Rechnen zweimal pro Woche kurz und samstags lang (3 bis 4 Aufgaben blind eingegeben).
- Endspielpaket 2 (Turmendspiele): zwei Stellungen pro Woche. Paket 1 läuft in der Wiederholung weiter.
- Zu jeder Hauptvariante des Kernrepertoires ein Plan-Baustein, samstags „Eröffnung ausspielen“.
- Musterblitz und Specht-Stapel laufen kleiner weiter, damit das Tempo bleibt.

**Phase 4, Woche 11 bis 12: Anwenden und nachmessen**
- Keine neuen Inhalte. Nur Fälliges, Sicherheitskontrolle, Rechnen.
- Mehr Partien: drei Rapid und sechs Blitz pro Woche, jede ausgewertet.
- Ende Woche 12: alle Messungen wie an Tag 1 wiederholen. Die App zeigt Vorher und Nachher und schlägt aus dem neuen Fehlerprofil die Gewichte für die nächsten 12 Wochen vor.

**Mischung über die 12 Wochen (App und Partien zusammen):** etwa 40 % Spielen und Auswerten, 30 % Taktik (Sicherheit, Tempo, Rechnen), 15 % Eröffnung (fast nur Wiederholung), 15 % Endspiel und Pläne. Das liegt nah an der Drittel-Regel (Taktik, Spielen mit Auswertung, Rest) [33] und am Schwerpunkt Partieanalyse im ChessDojo-Programm [34].

**Regeln, nach denen die App den Plan anpasst**
- Mehr als 1,5 Einsteller pro Partie in den letzten 10 Partien: „Sicher oder Falle?“ bekommt die doppelte Zeit, Rechnen pausiert.
- Behaltensquote der Zugkarten unter 80 %: keine neuen Lektionen, bis sie wieder über 85 % liegt.
- Fälliges füllt mehr als die halbe Einheit: Neues pausiert (F4).
- Zwei Wochen ohne Lichess-Partie: Coach erinnert, dass ohne Partien nichts gemessen werden kann.
- Verpasste Tage: kein Nachholen von Neuem, nur Fälliges, älteste Karten zuerst.

---

## 4. Messgrößen, an denen die App Fortschritt erkennt

Zielwerte sind Richtwerte. Maßgeblich ist die Veränderung gegenüber dem eigenen Ausgangswert aus Woche 1.

| Messgröße | So misst die App | Richtwert nach 12 Wochen | Wozu |
|---|---|---|---|
| **Einsteller pro Partie** (Züge mit Verlust ab 2 Bauern) | `review()` über Lichess-Partien, getrennt nach Blitz und Rapid und nach Phase | ein Drittel weniger als zu Beginn, Fernziel unter 1 pro Partie | Hauptgröße für Hebel 1 und 3 |
| **Anteil Schnellschüsse und Zeitnot-Fehler** | Uhrzeiten aus `clocks`: Fehler bei Zug unter 3 s, Fehler bei Rest unter 20 s | Schnellschüsse halbiert | zeigt, ob Tempo oder Sorgfalt fehlt |
| **Sicher oder Falle?** | Trefferquote, Fehlalarmquote und Medianzeit je Runde | über 85 % Treffer bei unter 15 % Fehlalarm, Zeit sinkend | beide Quoten nötig, sonst lohnt sich Dauer-Misstrauen |
| **Tempozahl** | Musterblitz: Medianzeit bei mindestens 90 % richtig, Band 1300 bis 1600 | Medianzeit um ein Drittel kürzer | Hebel 2 |
| **Specht-Stapel** | Zeit beim Wiedersehen gegen Zeit beim ersten Mal, Anteil jetzt fehlerfrei | 80 % fehlerfrei beim dritten Wiedersehen | zeigt, ob Muster hängen bleiben |
| **Taktikzahl ohne Uhr** | wie heute (`S.r`) | halten oder leicht steigen | Gegenprobe: Tempo darf Genauigkeit nicht kosten |
| **Rechnen** | Anteil vollständig richtiger Varianten bei Blindeingabe | steigend, Richtwert 50 % bei Aufgaben 200 über Taktikzahl | Hebel für Rapid |
| **Behaltensquote Eröffnung** | Anteil richtiger Antworten bei fälligen Zugkarten | 85 bis 90 % | steuert Neues gegen Wiederholung |
| **Buchtiefe in echten Partien** | Halbzug der ersten Abweichung vom Repertoire (F10), nur wenn der Gegner in der Lektion blieb | zwei Halbzüge mehr | zeigt, ob Gelerntes am Brett ankommt |
| **Endspielpakete** | Bestanden beim Ausspielen gegen Stockfish im ersten Versuch, Urteil „Gewinn oder Remis?“ in 5 s | Pakete 1 und 2 bestanden, 90 % richtige Urteile | Hebel 5 |
| **Drohungen erkannt** | Anteil richtiger Antworten auf „Was droht?“ (F18) | über 80 % | Vorstufe zu weniger Einstellern |
| **Regelmäßigkeit** | Trainingstage und Minuten pro Woche, Anteil Einheiten in der gewählten Zeit | 4 bis 5 Tage pro Woche über 12 Wochen | Voraussetzung für alles andere |
| **Lichess-Wertungen** | öffentliche Wertungen Blitz und Rapid, gleitender Schnitt über 20 Partien | nachlaufend, kein Wochenziel | Ergebnis, nicht Steuergröße |

**Was die App nicht als Fortschritt werten sollte:** Zahl gelöster Aufgaben, Zahl „gelernter“ Lektionen, Länge der Tagesserie. Diese Zahlen steigen auch ohne Lerngewinn.

---

## Grenzen dieser Recherche

- Für Tempo-Aufgaben, die Specht-Methode, Blindzüge und „Stellung merken“ gibt es keine kontrollierten Studien mit Spielstärke als Ergebnis. Die Empfehlungen stützen sich dort auf allgemeine Lernforschung und Trainerberichte.
- Die Lernforschung zu Abruf, Abstand und Mischung stammt überwiegend aus Schule und Labor mit Fakten- und Aufgabenwissen. Die Übertragung auf Schach ist plausibel und wird von Schachforschern so vertreten [17][18], aber nicht für jede einzelne Funktion belegt.
- Gobet und Jansen [18] sowie einige Lichess-Blogbeiträge [28][32][33] ließen sich nicht im Volltext abrufen. Aussagen daraus sind auf das beschränkt, was Zusammenfassungen und Zweitquellen stützen.
- Die Befunde am Code sind gelesen, nicht gemessen. Insbesondere die tatsächliche Dauer einer 15-Minuten-Einheit sollte zuerst gemessen werden.

---

## Quellen

**Lernforschung**

1. Roediger, Karpicke (2006): Test-Enhanced Learning. Psychological Science 17, 249–255. https://pubmed.ncbi.nlm.nih.gov/16507066/
2. Dunlosky, Rawson, Marsh, Nathan, Willingham (2013): Improving Students' Learning With Effective Learning Techniques. Psychological Science in the Public Interest 14, 4–58. https://doi.org/10.1177/1529100612453266
3. Cepeda, Vul, Rohrer, Wixted, Pashler (2008): Spacing Effects in Learning: A Temporal Ridgeline of Optimal Retention. Psychological Science 19, 1095–1102. https://pubmed.ncbi.nlm.nih.gov/19076480/
4. Rohrer, Taylor (2007): The shuffling of mathematics problems improves learning. Instructional Science 35, 481–498. https://doi.org/10.1007/s11251-007-9015-8
5. Firth, Rivers, Boyle (2021): A systematic review of interleaving as a concept learning strategy. Review of Education. https://strathprints.strath.ac.uk/75711/7/Firth_etal_RE_2021_A_systematic_review_of_interleaving.pdf (dort auch Kornell, Bjork 2008)
6. Bjork, Bjork (2011): Making Things Hard on Yourself, But in a Good Way: Creating Desirable Difficulties to Enhance Learning. https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf
7. Schmidt, Bjork (1992): New Conceptualizations of Practice. Psychological Science 3, 207–217. https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Schmidt_RBjork_1992.pdf
8. Rawson, Dunlosky (2022): Successive Relearning. Current Directions in Psychological Science. https://journals.sagepub.com/doi/full/10.1177/09637214221100484
9. Metcalfe (2017): Learning from Errors. Annual Review of Psychology 68, 465–489. https://pubmed.ncbi.nlm.nih.gov/27648988/
10. Gollwitzer, Sheeran (2006): Implementation Intentions and Goal Achievement: A Meta-Analysis. Advances in Experimental Social Psychology 38, 69–119. https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes
11. Kalyuga, Chandler, Sweller (2004): When redundant on-screen text in multimedia technical instruction can interfere with learning. Human Factors 46. https://pubmed.ncbi.nlm.nih.gov/15573552/ ; Yue, Bjork, Bjork (2013): Reducing verbal redundancy in multimedia learning. https://sites.lifesci.ucla.edu/psych-bjorklab/wp-content/uploads/sites/13/2016/07/YueBjorkBjork2013_redundancy.pdf ; Gegenstimmen und Randbedingungen: https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1148035/full
12. Leahy, Sweller (2016): Cognitive load theory and the effects of transient information on the modality effect. Instructional Science 44. https://doi.org/10.1007/s11251-015-9362-9
13. Ryan, Deci (2000): Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. American Psychologist 55, 68–78. https://pubmed.ncbi.nlm.nih.gov/11392867/
14. Silverman, Barasch (2023): On or Off Track: How (Broken) Streaks Affect Consumer Decisions. Journal of Consumer Research 49, 1095–1117. https://doi.org/10.1093/jcr/ucac029

**Schachforschung**

15. Chase, Simon (1973): Perception in chess. Cognitive Psychology 4, 55–81. https://doi.org/10.1016/0010-0285(73)90004-2 (Grundlage: de Groot, Thought and Choice in Chess, 1965)
16. Gobet, Simon (1996): Templates in Chess Memory: A Mechanism for Recalling Several Boards. Cognitive Psychology 31. https://gwern.net/doc/psychology/chess/1996-gobet.pdf
17. Gobet, Charness (2006): Expertise in chess. Cambridge Handbook of Expertise and Expert Performance, 523–538. https://bura.brunel.ac.uk/handle/2438/1475
18. Gobet, Jansen (2006): Training in chess: A scientific approach. In: Redman (Hrsg.), Chess and Education. https://core.ac.uk/download/334186.pdf
19. Charness, Tuffiash, Krampe, Reingold, Vasyukova (2005): The role of deliberate practice in chess expertise. Applied Cognitive Psychology 19, 151–165. https://doi.org/10.1002/acp.1106 ; Neuauswertung: Burgoyne u. a. (2019). https://englelab.gatech.edu/articles/2019/Burgoyne_et_al_2019_AJP.pdf
20. Burns (2004): The Effects of Speed on Skilled Chess Performance. Psychological Science 15, 442–447. https://doi.org/10.1111/j.0956-7976.2004.00699.x
21. van Harreveld, Wagenmakers, van der Maas (2007): The effects of time pressure on chess skill. Psychological Research 71, 591–597. https://link.springer.com/article/10.1007/s00426-006-0076-0
22. Chabris, Hearst (2003): Visualization, pattern recognition, and forward search: Effects of playing speed and sight of the position on grandmaster chess errors. Cognitive Science 27, 637–648. Diskussion dazu von Gobet: https://bura.brunel.ac.uk/handle/2438/1391
23. Anderson, Kleinberg, Mullainathan (2016): Assessing Human Error Against a Benchmark of Perfection. KDD 2016. https://arxiv.org/abs/1606.04956
24. Leone, Fernández Slezak, Golombek, Sigman (2017): Time to decide: Diurnal variations on the speed and quality of human decisions. Cognition 158, 44–55. https://doi.org/10.1016/j.cognition.2016.10.007
25. Investigating Experiential Effects in Online Chess using a Hierarchical Bayesian Analysis (2025). https://arxiv.org/abs/2503.21713 ; Chowdhary u. a.: Quantifying human performance in chess. https://arxiv.org/abs/2207.07780

**Verfahren, Werkzeuge, Trainer**

26. FSRS: Einführung https://github.com/open-spaced-repetition/awesome-fsrs/wiki/ABC-of-FSRS ; Vergleich der Algorithmen https://expertium.github.io/Benchmark.html ; Anki-Dokumentation https://faqs.ankiweb.net/what-spaced-repetition-algorithm ; Umsetzung in TypeScript https://github.com/open-spaced-repetition/ts-fsrs
27. Chessable MoveTrainer, Abstände je Stufe (4 Stunden, 1 Tag, 3 Tage, 1 Woche, 2 Wochen, 1 Monat, 3 Monate, 6 Monate), Zeitplan je Zug: https://support.chess.com/en/articles/10319267-when-will-the-variations-be-ready-for-my-review
28. Smith, Tikkanen: The Woodpecker Method (Quality Chess, 2018). Darstellung: https://en.chessbase.com/post/the-woodpecker-method-how-to-get-the-best-of-both-worlds ; kritische Nachbetrachtung: https://lichess.org/@/CheckRaiseMate/blog/the-woodpecker-method-revisited/ClV6CvGE
29. de la Maza: Rapid Chess Improvement (Seven Circles). Darstellung und Kritik: https://www.chess.com/article/the-michael-de-la-maza-story
30. Lichess: Puzzle Storm https://lichess.org/page/storm ; Streak https://lichess.org/streak ; Übungen (Endspiele gegen den Computer) https://lichess.org/practice ; Format der Aufgabensammlung https://database.lichess.org/#puzzles ; Partie-Export mit `clocks`, `evals`, `accuracy`, `division` https://github.com/lichess-org/api/blob/master/doc/specs/tags/games/api-games-user-username.yaml ; Tablebase https://lichess.org/api#tag/Tablebase
31. Dan Heisman (Novice Nook, „Real Chess“, Is Your Move Safe?): https://en.wikipedia.org/wiki/Dan_Heisman ; https://www.simonandschuster.com/books/Is-Your-Move-Safe/Dan-Heisman/9781936277711
32. Blumenfeld-Regel: https://lichess.org/@/mlatb/blog/blumenfelds-rule-how-to-avoid-blunders/b0rglCog ; Noël Studer, Blunder Check: https://lichess.org/@/NoelStuder/blog/chess-blunder-check-stop-hanging-pieces-and-avoid-frustration/cBKjkANe
33. Noël Studer, The One-Third Rule: https://lichess.org/@/NoelStuder/blog/the-one-third-rule-how-to-take-control-of-your-chess-training/LMmytfrV
34. ChessDojo Training Program: https://www.chessdojo.club/training-program-faq ; https://www.chess.com/blog/ChessDojo/the-real-philosophy-of-the-dojo-training-program
35. Aagaard: Grandmaster Preparation, Calculation (Quality Chess). https://www.newinchess.com/gm-preparation-calculation ; drei Fragen aus „Positional Play“: https://www.chess.com/blog/snits/jacob-aagaards-3-questions ; Kandidatenzüge nach Kotow: https://mail.exeterchessclub.org.uk/sites/exeterchessclub.org.uk/files/CandidateMoves.pdf
36. Jussupow: Build Up Your Chess (Quality Chess), Aufbau mit Lehrteil, Aufgaben und Bestehensgrenze. https://www.simonandschuster.ca/books/Build-Up-Your-Chess-1/Artur-Yusupov/9781906552671
37. Dworezki: Endgame Manual, Trennung von Pflichtwissen und Vertiefung. https://en.wikipedia.org/wiki/Chess_endgame_literature ; de la Villa: 100 Endgames You Must Know. https://www.newinchess.com/100-endgames-you-must-know
