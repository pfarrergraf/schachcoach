# Schachcoach – Design und Bedienung: Befunde und Vorschläge

Stand 24.12.2026. Grundlage: Code (`index.html`, `style.css`, `app.js`, `board.js`), ein Durchgang mit Puppeteer
(Handy 390×844 hell und dunkel, 320×568, quer 844×390, PC 1280×800) und eine kurze Recherche zu Chessable, Lichess,
Chess.com, Duolingo und Apple HIG. Am Code wurde nichts geändert.

- Screenshots: `docs/forschung/shots/` (102 Dateien, Schema `<light|dark>-NN-name.png`; hell vollständig, dunkel ohne
  kleines Handy und Querformat). Arbeitsmaterial, muss nicht eingecheckt werden.
- Mock-ups: [`heute.svg`](heute.svg), [`lektion-ende.svg`](lektion-ende.svg),
  [`einstellungen-stimme.svg`](einstellungen-stimme.svg) (je 390×844).
- Aufwand: **S** bis ein halber Tag, **M** ein bis zwei Tage, **L** mehr. Priorität: **1** zuerst, **2** danach, **3** wenn Zeit ist.

## 1. Was schon gut ist

- **Eine Aufgabe, fest über den Knöpfen.** Die Frage steht im Daumenbereich und bleibt stehen, während der Verlauf
  darüber scrollt (`shots/light-07-lektion-frage.png`). Das ist klarer als bei Chessable, wo Text und Brett um den Platz streiten.
- **Fragen statt Züge abfragen.** 920 von 1222 Lernschritten haben eine eigene Frage. Genau das fehlt Chessable nach
  Andy Matuschaks Kritik (Züge allein festigen kein Verständnis).
- **Tipp-Leiter** (Wort, dann Figur, dann Pfeil, `shots/light-10a…10c`) und **„Was droht?“**. Chess.com macht es bei
  Aufgaben genauso: erst ein Hinweis in Worten.
- **Warnung in der Partie** mit rotem Pfeil und drei klaren Auswegen (`shots/light-16c-partie-warnung.png`).
- **Statistik echter Partien** als Begründung („33 % greifen daneben“). Das hat keine der Vergleichs-Apps.
- **HIG-Grundgerüst stimmt:** Systemschrift 17 px, eingerückte Listen, Tab-Leiste mit fünf Ein-Wort-Tabs, alle Tippziele
  mindestens 44 px (gemessen, einzige Ausnahme der Link „Quelltext“), Dunkelmodus mit guten Kontrasten
  (`shots/dark-09c-lektion-fehlzug-widerlegt.png`), Tastaturbedienung und Ansagen am Brett, weniger Bewegung wird beachtet.
- **Schnell und fehlerfrei:** erster Bildaufbau lokal nach 0,3 s, keine Konsolenfehler im ganzen Durchgang.

## 2. Die zehn wichtigsten Probleme

| # | Problem | Beleg |
|---|---|---|
| 1 | **Kein Einstieg.** Der erste Bildschirm fragt „Bereit für dein Training?“ und nebenbei nach der Aufgabenwertung. Ziel, Zeit pro Tag und Repertoire werden nie gefragt. „Vertiefen“ muss man im Tab Eröffnungen selbst entdecken. Ohne das zieht das Training stur die erste von 74 Lektionen. | `shots/light-01-start-neu.png`, `shots/light-02-eroeffnungen.png` |
| 2 | **Die Startseite ist kein „Heute“.** Kein Tagesziel, kein „schon erledigt / noch offen“, der Plan der Einheit (z. B. 10 Schritte) ist vor dem Start unsichtbar. Nach dem Training sieht die Karte fast gleich aus. Die Serie zählt schon nach einer einzelnen Aufgabe. Eine abgebrochene Einheit lässt sich nicht fortsetzen. Darunter schiebt eine Liste aus 12 Fallen die Seite auf 2.393 px. | `shots/light-17-start-mit-stand.png`, `shots/light-01b-start-neu-unten.png`, `shots/light-19-einheit-kopf.png` |
| 3 | **Fortschritt in Lektion und Einheit kaum lesbar.** Ein 3 px hoher Strich unter der Titelzeile, keine Angabe „Zug 4 von 9“. In der geführten Einheit zeigt derselbe Strich mal die Lektion, mal die Einheit; Restzeit fehlt, obwohl man Minuten gewählt hat. | `shots/light-09c-lektion-fehlzug-widerlegt.png` (Strich oben), `shots/light-19-einheit-kopf.png` |
| 4 | **Das Lektionsende ist nur weiterer Verlauf.** Drei grüne Blasen, dann eine Frage („Liegt dir das?“), die nach der Antwort als aktuelle Blase stehen bleibt, während die Knöpfe schon etwas anderes anbieten. Der Hauptknopf wechselt die Seite (erst links, dann rechts). Der eigene Stolperer wird nicht mehr gezeigt, nicht sofort wiederholt und nur als ganze Lektion neu terminiert. | `shots/light-11-lektion-ende.png`, `shots/light-11b-lektion-ende-2.png` |
| 5 | **Ein Fehlzug sieht aus wie ein richtiger Zug.** Gleiche gelbgrüne Markierung, kein Rot auf dem Brett, die Widerlegung läuft zeitgesteuert einmal ab und lässt sich nicht wiederholen. In der Taktik gibt es danach gut zwei Sekunden lang keinen Knopf. In zwei Lektionen wird die Widerlegung gar nicht gespielt (siehe Abschnitt 5). | `shots/light-09c-lektion-fehlzug-widerlegt.png`, `shots/light-15b-taktik-fehlzug.png` |
| 6 | **Dem Brett fehlen Werkzeuge, und Abbrechen kostet alles.** Keine Zugliste, kein Zurück/Vor, keine eigenen Pfeile, kein Drehen. In der Partie heißt der Knopf zum Zurücknehmen „Zurück“, direkt unter dem Zurück-Pfeil der Titelzeile. Dieser Pfeil und „Aufgeben“ beenden ohne Rückfrage; Partie und halbe Lektion sind dann weg (nichts wird gespeichert, auch nicht, wenn iOS die App im Hintergrund neu lädt). Die Koordinaten sind 9 px klein und liegen unter den Figuren. | `shots/light-16b-partie-zug1.png`, `shots/light-21-quer-lektion.png` |
| 7 | **Ton ist ein einzelner Textknopf.** „Ton aus“ kann Zustand oder Befehl sein. Er schaltet nur das Vorlesen; das Zuggeräusch (`tick()`) läuft immer. Mit Stimme wird alles in einer Warteschlange vorgelesen, auch Statistik; es gibt kein „Nochmal“, keine Wahl von Stimme, Tempo oder Umfang. | Titelzeile in jedem Bild, z. B. `shots/light-07-lektion-frage.png` |
| 8 | **Eröffnungen sind eine einzige Liste.** 26 Gruppen, 74 Lektionen, 99 Knöpfe, 7.792 px hoch (gut neun Bildschirme). Kein Fortschritt je Eröffnung, keine Trennung Weiß/Schwarz. Der Zustand „Wird vertieft“ ist größer als der Knopf und stößt an die Überschrift. | `shots/light-02-eroeffnungen.png`, `shots/light-12-eroeffnungen-nach-lektion.png` |
| 9 | **Fallen-Ansicht: Zahlen im Fließtext, Pointe fehlt.** Drei Blasen mit 33 %, 17 % und einer Bewertung in Worten; die Titelzeile heißt nur „Chance“. In der Liste sind Titel bis zu vier Zeilen lang, „99 % daneben“ ist grün, „29 % daneben“ rot, ohne Erklärung. Die Auflösung endet mit „e5 greift den Springer an“; der gemessene Gewinn (hier rund 3,9 Bauern) wird nicht gezeigt. Eine gelernte Falle wird nirgends gemerkt oder wiederholt. | `shots/light-13-start-fallenliste.png`, `shots/light-14b-falle-erklaerung.png`, `shots/light-14g-falle-geloest.png` |
| 10 | **Fortschritt zeigt nur die Taktikzahl.** Das Ziel 2000 kommt auf der Seite nicht vor, die echte Partiewertung auch nicht (obwohl Lichess angebunden ist). Kein Wochenblick, leere Zustände ohne nächsten Schritt, „Code kopieren“ ist Technik statt Sicherung. Das Ergebnis einer Aufgabe steht in Klammern im Satz („Aufgabe 1503, deine Taktikzahl 1386, -14“). | `shots/light-18-fortschritt.png`, `shots/light-05-fortschritt-leer.png`, `shots/light-15d-taktik-geloest.png` |

Weitere Befunde zu Barrierefreiheit, Ladezeit und PC stehen in den Abschnitten 3 und 5.

## 3. Vorschläge

| Bereich | Vorschlag | Warum / Vorbild | Aufwand | Prio |
|---|---|---|---|---|
| **Einstieg** | Drei Fragen beim ersten Start, jede überspringbar, später unter Einstellungen: **Stärke** (Lichess-Name eintragen, Blitz-Wertung öffentlich abrufen; ohne Netz Auswahl 1000 bis 1800), **Ziel** (Minuten pro Tag 5/15/30, Ziel 2000 steht fest), **Repertoire** (mit Weiß: Italienisch, Spanisch, Schottisch oder London; mit Schwarz gegen 1.e4 und gegen 1.d4 je eine Wahl). Füllt `S.r`, `S.mins`, `S.fav`. | HIG: Einstieg „fast, fun, optional“, sinnvolle Vorgaben, Unwichtiges später. Duolingo: Tagesziel als kleine Selbstverpflichtung, daraus entsteht die Serie. | M | 1 |
| Einstieg | Stärke nicht schätzen lassen: fünf Einstufungsaufgaben als erste Handlung. | HIG „Teach through interactivity“; Duolingo-Einstufungstest. Vorsicht: kurz halten, Fortschritt zeigen. | M | 3 |
| **Startseite „Heute“** | Tab in „Heute“ umbenennen. Oben Tagesring (Minuten von Ziel) und Serie; darunter der **Plan als Liste** mit Haken (Dein Fehler, Wiederholung, Neue Lektion, Taktik); ein Hauptknopf „Training starten“ bzw. „Weiter trainieren“. Mock-up `heute.svg`. | Apple Fitness (Ring, ein Blick), Duolingo (Ziel füllt sich nach jeder Lektion), Chessable („x fällig“). | M | 1 |
| Startseite | Einheit speichern (Plan und Position) und fortsetzen; Serie erst zählen, wenn das Tagesziel erreicht ist. | Heute geht eine abgebrochene Einheit verloren; die Serie verliert ihren Wert, wenn eine Aufgabe reicht. | M | 1 |
| Startseite | Fallenliste von der Startseite nehmen: dort nur „Falle des Tages“ (passend zum Repertoire), alle Fallen als eigener Abschnitt im Tab Eröffnungen. | Seite wird von 2.393 px auf etwa einen Bildschirm kürzer; die wichtigste Handlung bleibt oben. | S | 2 |
| **Lektion: Fortschritt** | Titelzeile zweizeilig: Eröffnung, darunter „Zug 4 von 9“. Strich 3 → 5 px. In der Einheit zeigt der Strich nur die Einheit („Schritt 3 von 10 · Neue Lektion · noch etwa 6 Min.“). | Duolingo-Fortschrittsbalken; Zielnähe motiviert. Heute mischt der Strich zwei Bedeutungen. | S | 1 |
| **Lektion: Fehlzug** | Fehlzug rot markieren (Feld und Kreuz, nicht nur Farbe), Widerlegung mit rotem Pfeil, danach Knöpfe „Nochmal zeigen“ und „Noch einmal versuchen“ statt Zeitablauf. Gilt auch für Taktik und Fallen. | HIG: nicht nur Farbe, keine rein zeitgesteuerten Abläufe. Chess.com und Lichess färben falsch/richtig sofort am Feld. | S | 1 |
| **Lektion: Zusammenfassung** | Abschlussseite statt Blasen: Titel, drei Zahlen (auf Anhieb, Tipps, Zeit), Merksatz mit „Anhören“, **Stolperer als Karte** mit kleinem Brett, nächste Wiederholung, Hauptknopf „Weiter“ immer unten in voller Breite. Die Frage „Liegt dir das?“ wird ein Schalter auf dieser Seite. Mock-up `lektion-ende.svg`. | Duolingo „Lesson complete“, Chess.com-Lektionswertung (Fehlzüge zählen mehr als Tipps, bester Versuch gilt), Fitness-Trainingsübersicht. | M | 1 |
| **Lektion: Wiederholungskarten** | Stolperer am Ende der Lektion sofort noch einmal stellen. Zusätzlich jede verfehlte Stellung als eigene Karte (Stellung, Frage, Zug) mit eigenem Abstand speichern; fällige Karten erscheinen in „Heute“ als „3 Karten“. Die ganze Lektion kommt seltener. Technik wie `mistake()` und `S.mist`. | Chessable plant auf Zug-Ebene und setzt bei Fehlern zurück. Zehn Sekunden pro Karte statt fünf Minuten pro Lektion. | L | 2 |
| Lektion | Tipp-Knopf zeigt die Stufe („Tipp 1 von 3“) und dass erst der Pfeil als Hilfe zählt. Bei Aufgaben den ersten Tipp (nur das Motiv) nicht als Hilfe werten. | Chess.com: Tipps kosten weniger als Fehlzüge. Heute weiß man nicht, was ein Tipp kostet. | S | 3 |
| **Brett: Zugliste, Zurück/Vor** | Eine Zeile unter dem Brett: Züge waagerecht scrollbar, links und rechts „‹“ „›“. In der Lektion nur ansehen (Tippen auf den letzten Zug führt zurück); in der Partie ersetzt „Zug zurück“ mit Pfeil-Symbol den Knopf „Zurück“. | Lichess und Chess.com haben genau diese Leiste; ohne sie kann man nicht nachsehen, wie die Stellung entstand. | M | 1 |
| **Brett: nichts verlieren** | Rückfrage vor „Aufgeben“ und vor dem Verlassen einer laufenden Partie oder Lektion (Action Sheet). Partie und Lektionsstand laufend speichern; im Tab Partie „Partie fortsetzen“. | HIG: schwer Umkehrbares bestätigen lassen. iOS lädt Web-Apps im Hintergrund oft neu. | M | 1 |
| **Brett: eigene Pfeile** | Stift-Knopf neben der Zugliste: im Zeichenmodus Tippen = Kreis, Ziehen = Pfeil, zweites Tippen löscht; am PC zusätzlich Rechtsklick-Ziehen. Zeichnungen verschwinden mit dem nächsten Zug. | Lichess am PC (Rechtsklick), auf dem Handy lange vermisst. Kein Zwei-Finger-Griff (HIG: einfache Gesten, Alternative als Knopf). | M | 2 |
| Brett | Koordinaten mindestens 11 px, in eine Ecke, die Figuren nicht verdeckt, oder außen neben das Brett, wenn Platz ist; abschaltbar. | HIG-Mindestgröße 11 pt; heute verschwinden a bis h hinter den Figuren. | S | 2 |
| Brett | Brett drehen, dunkleres Brett im Dunkelmodus, Erfolgs- und Fehlerton, Vibration wo vorhanden. | Lichess-Brettoptionen; HIG: Haptik zusätzlich zu Tönen. | S–M | 3 |
| **Ton: Knopf** | Lautsprecher-Symbol statt Text (durchgestrichen = aus), `aria-label` nennt den Zustand. Tippen schaltet die Stimme, das Symbol öffnet bei gedrücktem Halten oder über „Einstellungen“ das Sheet „Ton“. | Chess.com: Lautsprecher oben rechts schaltet den Coach stumm. | S | 1 |
| **Ton: Einstellungen** | Sheet „Ton“: **Stimme** Aus / B „klar und zügig“ / C „ruhig und geduldig“, je mit Hörprobe; **Tempo** Langsam / Normal / Zügig (`playbackRate`); **Vorlesen** Nur Fragen / Fragen und Erklärungen / Alles; **Geräusche** Zuggeräusch und Erfolg/Fehler getrennt. Mock-up `einstellungen-stimme.svg`. Die Stufen passen zu den vorhandenen Klassen in `say()` (`task`, `trap`, `good`, `stat`). | HIG: Wiedergabe steuerbar, Abschalten als Einstellung. Duolingo: langsames Abspielen pro Übung, „Kann gerade nicht zuhören“. | M | 1 |
| Ton: im Ablauf | Kleines Lautsprecher-Symbol an der Aufgabe („Nochmal“), Tippen auf eine Blase liest sie vor. Stimme stoppt beim Zug (ist schon so) und beim Verlassen. Statistik wird in „Nur Fragen“ nie gelesen. Text bleibt immer sichtbar. | HIG: Ton nie als einziger Weg. | S | 1 |
| Ton: Dateien | Stimme je Eröffnung laden und offline halten, mit Anzeige „3 von 26 geladen“; fehlt die Datei, Systemstimme als Ersatz. | Offline-Versprechen der App; HIG: große Downloads dürfen den Start nicht aufhalten. | M | 2 |
| **Eröffnungen** | Zwei Ebenen: Liste der Eröffnungen (oben „Mein Repertoire“, Umschalter Weiß / Schwarz, je Zeile Fortschritt „3 von 8“ und „heute fällig“), dahinter die Lektionen. „Vertiefen“ wird ein Stern oder Schalter „Im Repertoire“. | Apple Notizen: Ordner, dann Inhalt. Aus 7.792 px werden etwa zwei Bildschirme. | M | 1 |
| **Fallen-Ansicht** | Eine Statistik-Karte statt drei Blasen: Balken „33 von 100 greifen daneben“, häufigster Fehler, Preis des eigenen Zugs. Titelzeile nennt die Eröffnung. | Zahlen liest man schneller als Sätze; die Daten liegen in `traps.json` schon vor. | S–M | 2 |
| Fallen-Ansicht | Auflösung zu Ende zeigen: „Du gewinnst etwa 3,9 Bauern“ (`gain`), Folge mit „‹ ›“ wiederholbar. | Heute bleibt offen, warum der Zug stark ist. | S | 2 |
| Fallen-Ansicht | Gelöste Falle merken und wiederholen (Haken in der Liste, Karte wie oben). Liste nach Repertoire filtern, Titel kürzen („Schottisch: nach Dxd4“), Zahl mit Wort („33 % fallen rein“), eine Farbe. | Sonst lernt man jede Falle genau einmal. | M | 2 |
| **Fortschritt** | Zielkarte „Weg zu 2000“: Balken von Startwert bis 2000 mit den drei Etappen aus `stage()`, darauf die echte Blitz-Wertung von Lichess; Taktikzahl getrennt daneben. | Das Ziel steht im README, aber nicht in der App. Fitness: Ziel und Stand in einem Bild. | M | 1 |
| Fortschritt | Wochenbericht: sieben Tagesbalken aus `S.days`, Summen (Aufgaben, Lektionen, verlernte Fehler), Vergleich zur Vorwoche, ein Satz Empfehlung (schwächstes Motiv). Montags als Karte in „Heute“. | Fitness-Wochenübersicht und Trends; `S.days` zählt schon je Art. | M | 2 |
| Fortschritt | Ergebnis einer Aufgabe als Zeile („1386 · −14 · Aufgabe 1503“) statt im Satz; Trefferquote je Motiv auch in der Taktik-Liste, schwächstes Motiv oben als „Empfohlen“. | Zahl und Text trennen; die Motivliste ist heute ohne jede Auskunft (`shots/light-03-taktik.png`). | S | 2 |
| Fortschritt | Leere Zustände mit Handlung („Löse 5 Aufgaben, dann beginnt der Verlauf“). „Auf ein anderes Gerät mitnehmen“ über das Teilen-Menü oder als Datei, in die Einstellungen. | HIG: leere Bereiche erklären und weiterführen. | S | 3 |
| **Barrierefreiheit** | Schrift in `rem` und an die Systemgröße binden (`font: -apple-system-body` als Basis), Layout bei 200 % prüfen. Heute sind alle Größen in px; eine größere Systemschrift wirkt nicht (gemessen). | HIG: Text bis mindestens 200 % vergrößerbar. | M | 2 |
| Barrierefreiheit | Brettmarkierungen nicht nur farbig: letzter Zug als Eckwinkel oder Rahmen, Tipp als Ring, Fehlzug mit Kreuz. Helligkeitskontrast „letzter Zug“ zum Feld ist nur 1,1 bis 1,2 zu 1. | HIG: Information nie allein über Farbe. | S | 2 |
| Barrierefreiheit | Gegnerzüge immer ansagen („Schwarz: Springer c6“), auch ohne Kommentar, in Lektion, Taktik und Partie. Heute erfährt ein Screenreader-Nutzer unkommentierte Züge nicht; dasselbe gilt für das Vorlesen. | VoiceOver; nützt auch der Stimme. | S | 2 |
| Barrierefreiheit | Blau auf hellblauem Knopf („Tipp“, „Was droht?“) hat 4,3 zu 1; Hintergrund etwas heller oder Schrift dunkler für 4,5 zu 1. | HIG und WCAG AA bis 17 pt. | S | 3 |
| **Leistung** | Daten in Stufen laden: Kern sofort (rund 140 kB gzip), Stockfish erst, wenn er gebraucht wird (nicht bei jedem `start()`), `book.json` je Lektionspaket teilen, die Statistiksätze der Lektionen vorberechnen statt `human.json` (2,5 MB roh) beim ersten richtigen Zug zu holen. | Erster Lektionszug lädt heute 3,7 MB roh, etwa 1 MB gzip, dazu Stockfish 1,2 MB. | M | 2 |
| Leistung | Service Worker: zwei Speicher. Kern beim Installieren, große Dateien danach im Hintergrund, mit Anzeige „Offline bereit“ in den Einstellungen. | `addAll` lädt heute alles auf einmal (rund 7,6 MB roh, 2,8 MB gzip); scheitert eine Datei, gibt es gar keinen Offline-Stand. | S–M | 2 |
| Leistung | Sichtbares Warten: drei Punkte als Coach-Blase, solange Stockfish rechnet oder Aufgaben laden. | Bis zu einer halben Sekunde und mehr ohne Rückmeldung wirkt wie ein Hänger. | S | 3 |
| PC | Ab 860 px Tab-Leiste nach oben oder als Seitenleiste; Startseite zweispaltig. | HIG: auf dem iPad sitzt die Tab-Leiste oben. `shots/light-30-pc-start.png` | S–M | 3 |

### Reihenfolge

1. **Paket „Ablauf“** (Prio 1, zusammen etwa eine Woche): Fehlzug-Rückmeldung, Fortschrittszeile, Lektionsende, „Heute“ mit Plan und Fortsetzen, Rückfragen und Speichern.
2. **Paket „Stimme“** (mit der neuen Stimme): Lautsprecher-Symbol, Sheet „Ton“, „Nochmal“, Gegnerzüge ansagen.
3. **Paket „Ordnung“**: Einstieg, Eröffnungen zweistufig, Zielkarte, Zugliste.
4. Danach: Wiederholungskarten, Fallen-Ansicht, Wochenbericht, Schriftgröße, Laden in Stufen, eigene Pfeile.

## 4. Mock-ups

| Datei | Zeigt | Gehört zu |
|---|---|---|
| [`heute.svg`](heute.svg) | Tagesring, Serie, Plan mit Haken, ein Hauptknopf, Zielkarte „Weg zu 2000“, Falle des Tages, Tab „Heute“ | Startseite, Fortschritt |
| [`lektion-ende.svg`](lektion-ende.svg) | Abschlussseite mit drei Zahlen, Merksatz zum Anhören, Stolperer als Karte, nächste Wiederholung, Repertoire-Schalter, fester Hauptknopf | Lektionsablauf |
| [`einstellungen-stimme.svg`](einstellungen-stimme.svg) | Sheet „Ton“: Stimme Aus/B/C mit Hörprobe, Tempo, Umfang des Vorlesens, Geräusche, Stimme offline laden | Audio-Steuerung |

Die Zahlen in den Mock-ups sind Beispiele (z. B. „1340 Blitz“, „3 von 26“).

## 5. Nebenbei gefundene Fehler

- **Widerlegung wird übersprungen**, wenn sie genauso heißt wie der Fehlzug (`app.js`, `userMove`: `if(w[1]!=m.san)`). Betrifft
  `ital-main` und `offen-schottisch`: Weiß spielt Sxe5, die Antwort …Sxe5 wird nicht gezeigt, der Springer bleibt stehen
  (`shots/light-09c-lektion-fehlzug-widerlegt.png`).
- **Knopf „Wird vertieft“** ist 14 px größer als „Vertiefen“ und stößt an die Überschrift: `button.p{background:…}` setzt
  `background-clip` der `.chip` zurück (`shots/light-12-eroeffnungen-nach-lektion.png`).
- **„Ton aus“ lässt das Zuggeräusch an** (`tick()` in `board.js` fragt die Einstellung nicht ab).
- **Texte:** „1 Stelle übe wir noch“ (`shots/light-16e-partie-ende.png`), „Fällig: 0 Lektionen und 1 eigene Fehler“
  (`shots/light-17-start-mit-stand.png`), „Was spielst du? (Zentrum.)“ bei Schritten ohne eigene Frage (302 von 1222;
  besser „Stichwort: Zentrum“, `shots/light-20b-klein-lektion.png`).
- **Kleines Handy (320×568):** Der Einleitungstext wird oben vom Brett abgeschnitten, ohne Hinweis, dass man scrollen kann
  (`shots/light-20b-klein-lektion.png`).
- **Balken in der Einheit** zeigt abwechselnd Lektions- und Einheitsfortschritt (`train()` und `lesson()` setzen beide `bar()`).

## 6. Messwerte

| Was | Wert |
|---|---|
| Start (lokal, ohne Zwischenspeicher) | 26 Dateien, 456 kB roh (etwa 140 kB gzip), erster Bildaufbau 0,3 s |
| Erster richtiger Zug in einer Lektion | zusätzlich `book.json` 1.264 kB und `human.json` 2.465 kB roh (356 + 654 kB gzip) |
| Start Taktik / Partie | `puzzles.json` 944 kB roh (361 gzip) / `openings.json` 435 kB roh (62 gzip) |
| Stockfish | 1.846 kB roh, 1.202 kB gzip, wird bei jedem Start einer Übung vorgewärmt |
| Seitenhöhe bei 390 px Breite | Training 2.393 px, Eröffnungen 7.792 px, Taktik 934 px, Partie 996 px, Fortschritt 886 px |
| Tippziele unter 44 px | nur der Link „Quelltext“ (50×17) |
| Kontraste hell | Sekundärtext 5,4; alte Blase 4,7; Knopf blau auf hellblau 4,3; rot 7,1; grün 7,4 |
| Kontraste dunkel | Sekundärtext 7,3; alte Blase 5,9; Knopf 6,3; rot 8,1; grün 9,4 |
| Fallen-Auflösung | 1,8 s ohne Knopf nach dem richtigen Zug |

Die gzip-Werte sind lokal mit `gzip -9` gerechnet; der Testserver selbst komprimiert nicht.

## 7. Recherche in Kürze

**Belegt durch die Quellen unten**

- **Chessable:** Einheit ist der einzelne Zug: Kommentar lesen, Zug nachspielen, am Ende die ganze Folge; Wiederholung in
  wachsenden Abständen, ein Fehler setzt den Abstand zurück; Punkte und Abzeichen. Kritik (Matuschak): Züge einzugeben
  festigt kein Verständnis. Die Abstände „4 Stunden, 1, 3, 7 Tage“ stammen aus einem Nutzerbericht.
- **Chess.com:** Lektionen sind vom Coach geführt und interaktiv; die Wertung sinkt vor allem durch Fehlzüge, weniger durch
  Tipps; man darf beliebig oft neu versuchen, der beste Versuch zählt. Bei Aufgaben ist der erste Tipp ein Satz, nicht die
  Figur. Ein Lautsprecher oben rechts schaltet den Coach stumm.
- **Duolingo:** Tagesziel wird beim Einstieg gewählt (z. B. 5, 10, 15 Minuten) und trägt die Serie; Einstufungstest für
  Fortgeschrittene; „Lektion geschafft“ mit Punkten und sich füllendem Tagesziel; „Kann gerade nicht zuhören“ überspringt
  Hörübungen; die Schildkröte spielt langsamer ab.
- **Lichess (App):** Stand der Aufgaben-Serie als Abzeichen am Aufgaben-Tab, Navigation in Aufgaben, Brett-Einstellung „Zug beim Loslassen“,
  Wischen über die Zugknöpfe springt zu Anfang oder Ende. Pfeile auf dem Handy waren laut Forum lange ein offener Wunsch.
- **Apple HIG:** Einstieg kurz, freiwillig, durch Ausprobieren; Einstellungen aufschieben; große Downloads dürfen den Start
  nicht bremsen. Barrierefreiheit: Text bis 200 %, mindestens 11 pt, Kontrast 4,5 zu 1 bis 17 pt, nie nur Farbe,
  Tippziele 44×44 pt, Haptik zusätzlich zu Tönen, Wiedergabe steuerbar, zeitgesteuerte Elemente vermeiden, schwer Umkehrbares
  bestätigen. Tab-Leiste: sichtbar halten, Ein-Wort-Beschriftung, auf dem iPad oben oder als Seitenleiste.

**Aus eigener Kenntnis der Apps, in dieser Recherche nicht neu belegt**

- Duolingo stellt verfehlte Übungen am Ende derselben Lektion noch einmal.
- Apple Fitness zeigt Tagesziel als Ring und eine Wochenübersicht mit Trends; Apple Notizen ordnet in Ordner und Inhalt.
- Lichess am PC zeichnet Pfeile mit Rechtsklick-Ziehen und hat eine Zugliste mit Pfeiltasten unter dem Brett.

Nicht erreichbar war der Lichess-Blogbeitrag zur App (HTTP 403).

**Quellen**

- Chessable MoveTrainer, Notizen von Andy Matuschak: https://notes.andymatuschak.org/zDr94hP6bG3jJYrdYy8B5hx
- Chessable, App-Store-Eintrag: https://apps.apple.com/us/app/chessable/id1523279049
- Chess.com, Wiederholungsabstände im MoveTrainer: https://support.chess.com/en/articles/10319267-when-will-the-variations-be-ready-for-my-review
- Chess.com, neue Lektionen: https://www.chess.com/announcements/view/here-at-last-new-chess-lessons
- Chess.com, wie Lektionen funktionieren: https://support.chess.com/en/articles/8609703-how-do-lessons-work
- Chess.com, Coach bei Aufgaben: https://www.chess.com/announcements/view/level-up-your-puzzle-practice-with-coach
- Duolingo-Einstieg (Appcues): https://goodux.appcues.com/blog/duolingo-user-onboarding
- Duolingo-Einstieg (UX Collective): https://uxdesign.cc/the-duolingo-diaries-an-honest-ux-review-part-1-onboarding-ed0165d44c58
- Duolingo, Wachstum und Serie (First Round): https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker
- Duolingo, Hörübungen: https://blog.duolingo.com/covering-all-the-bases-duolingos-approach-to-listening-skills/
- Lichess, Änderungsprotokoll: https://lichess.org/changelog
- Lichess-App, Version 0.25.3: https://newreleases.io/project/github/lichess-org/mobile/release/v0.25.3
- Lichess-Forum, Pfeile in der App: https://lichess.org/forum/team-lichess-beta-testers/draw-arrow-on-the-mobile-app
- Apple HIG, Onboarding: https://developer.apple.com/design/human-interface-guidelines/onboarding
- Apple HIG, Accessibility: https://developer.apple.com/design/human-interface-guidelines/accessibility
- Apple HIG, Tab bars: https://developer.apple.com/design/human-interface-guidelines/tab-bars
