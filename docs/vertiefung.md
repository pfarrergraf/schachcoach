# Vertiefung: Namen, Varianten, Verwertung

Stand: VT.2 (29. Dezember 2026). Format, Abdeckung, Schätzung für die Reihe, Liste der festen Sätze und Lücken folgen mit VT.7.
Das Format steht bis dahin im Kopf von `vertiefung.js`, die Regeln der Erzeugung im Kopf von `tools/vertiefung.mjs`.

## Erzeugung

```
STOCKFISH=$HOME/.local/bin/stockfish node tools/vertiefung.mjs > log
```

Ein Stockfish-Prozess mit 16 Fäden, Tiefe 22, eine Hauptvariante je Stellung. Jede Rechnung landet in `vertiefung-wert.json`
(Schlüssel EPD, `cp` aus Sicht der Seite am Zug, Hauptvariante in UCI). Ein zweiter Lauf rechnet nur, was fehlt. Der Test
`tests/vertiefung-daten.test.mjs` rechnet nichts: Er schlägt jeden besten Zug und jede Bewertung dort nach, jede Häufigkeit in
`human.json` und prüft jeden Grund und jede Folge auf dem Brett.

## Schwellen und warum

Alle Werte stehen an einer Stelle: `K` in `vertiefung.js` (Wörter, Anteile, Längen) und `R` in `tools/vertiefung.mjs`
(Rechnung).

| Schwelle | Wert | Begründung |
|---|---|---|
| „gewonnen“ | ab 995 cp oder Matt | Dieselbe Skala wie die Widerlegung (`widerlegung.js`, WL.10): Die App hat nur eine Skala. Unter knapp zehn Bauerneinheiten sagt kein Satz „gewonnen“, weil eine Stellung mit einer Figur mehr auf dieser Spielstärke noch oft verloren wird. |
| „klarer Vorteil“ | ab 150 cp | Anderthalb Bauern: mehr als ein gesunder Mehrbauer, auch nach Ungenauigkeiten noch spürbar. |
| „bequemer zu spielen“ | ab 50 cp | Ein halber Bauer: messbar, aber kein Material. Darunter „ausgeglichen“. |
| kein Wort | unter −50 cp | Steht der Lernende schlechter, lobt kein Wort die Stellung. |
| Antworten | ab 3 %, höchstens fünf | Seltener als in drei von hundert Partien lohnt die Vorbereitung nicht; die beste Verteidigung ist immer dabei, auch selten. |
| Tiefe | 22 (mindestens 20) | Auftrag. Auf 16 Fäden zwei bis drei Sekunden je Stellung. |
| Folge nach der eigenen Antwort | vier Halbzüge | Die ersten Züge der Hauptvariante sind auf Tiefe 22 belastbar, spätere nicht mehr. |
| Verwertung, höchstens | zwölf Halbzüge | Auftrag. Sechs eigene Züge lassen sich noch vorspielen und nachspielen. |
| Verwertung, Schluss vorher | Matt; oder ab 995 cp; oder ab drei Bauerneinheiten mehr Material und ab 150 cp | „Bewertung eindeutig“ heißt dieselbe Schwelle wie „gewonnen“. „Material eindeutig“ heißt eine Figur mehr (drei Bauerneinheiten), und die Rechnung bestätigt es mit klarem Vorteil, damit kein Scheingewinn zählt, der gleich zurückgeht. Geschlossen wird nur nach einem eigenen Zug und nur, wenn der beste Zug des Gegners danach nichts schlägt (ruhig): Sonst stünde am Ende „eine Figur mehr“, und im nächsten Zug ist sie weg. |
| Matt | höchstens fünf Züge, von Stockfish erzwungen | Auftrag. Gezeigt wird ein Matt nur ab der Stellung, in der Stockfish es für die Seite am Zug meldet; Linien aus den Lektionen mit freiwilligen Fehlern des Verteidigers stehen als Falle, nicht als Matt. |
| Falle | Zug, der mindestens 150 cp kostet | Dieselbe Schwelle wie „klarer Vorteil“: Erst dann ist eine Falle mehr als eine Ungenauigkeit. Titel nur aus `traps.json` oder dem Titel der Lektion, aus der die Linie stammt. |
| Werte aller Züge (VT.8 a) | Tiefe 18, MultiPV über alle legalen Züge, Folge bis sechs Halbzüge | Nur für Rang und Abstand eines gespielten Zugs an jeder Frage der Wege; zwölf Sekunden je Stellung auf 16 Fäden. Die Hauptvarianten bleiben auf Tiefe 22. |
| Urteil über den gespielten Zug | Stufen und Schwellen von `coachpartie.js` (CO.1), drei Varianten vor dem Zug | Ein Urteil in der App, nicht zwei. „Bester“ und „gleich“ zählen als richtig; „spielbar“ heißt „Dein Zug geht auch“ und kommt nicht wieder; „ungenau“ und „Fehler“ kommen am Ende des Wegs noch einmal (alle Wege mit eigener Frage). „spielbar“ bucht der Lernstand nicht. |
| Zweite Ebene: Züge des Gegners (VT.8 c) | die häufigsten ab 3 %, höchstens drei, dazu immer die beste Verteidigung | Wie die erste Ebene; „zwei, drei wahrscheinlichste“ laut Auftrag. Anteile tief im Baum ruhen auf wenigen Partien, deshalb dieselbe Untergrenze. |
| Zweite Ebene: Schluss (VT.8 c) | nach dem eigenen Zug Nummer 10, oder Vorteil greifbar | Auftrag „bis Zug 8 bis 10“. Greifbar heißt dasselbe wie der Schluss der Verwertung (Matt, ab 995 cp, oder ab drei Bauerneinheiten mehr Material und ab 150 cp, und der beste Zug des Gegners schlägt nichts); 150 cp allein reicht nicht, sonst endete das Englund-Gambit schon auf der ersten Ebene. |
| Häufige Fehler des Gegners (VT.8 d) | Art `u` oder `f` ab 3 % an der Stellung, erreicht in mindestens 0,5 % der Partien aus der Startstellung, mit Gewinn auf dem Brett, höchstens drei | „Häufig“ heißt: kommt aus dieser Stellung vor. Gewicht = Produkt der Anteile auf dem Weg (Gegnerzüge ab 3 %, eigene Züge des Baums). Gezählt wird nur, was in der Folge Material bringt (an einer ruhigen Stelle, siehe unten); Eröffnungsungenauigkeiten ohne Gewinn (Englund 5...Dxb2, 23 %) zeigen nichts, was „bestrafen“ hieße. Bei 2 % blieben nur solche. |

## Falscher Zug (VT.8 a)

Spielt der Lernende in einem Weg nicht den gesuchten Zug, urteilt `vertiefung-lauf.js` (`urteil`) mit `coachpartie.js`
`urteilKurz` über den gespielten Zug: Stufe mit Abstand in Bauern (fehlt dort ein Grund, sagt ein eigener Satz den Abstand),
der Zug bleibt auf dem Brett, danach „Das erlaubt Schwarz: …“ und die Folge seiner Zeile (höchstens fünf Halbzüge), dann der
gesuchte Zug mit Pfeil und erst auf „Weiter“ die nächste Frage. Die Werte stehen im Eintrag unter `moegl` (alle legalen Züge
jeder Frage, `tools/vertiefung.mjs` Regel 7) und werden nur über `Vt.daten(E).wert` gelesen; dort kommt später der Vorrat
(`vorrat.js`) dazu. Kennen die Daten eine Stellung nicht, rechnet der Ablauf mit `ctx.rechne`, wenn die App sie mitgibt, sonst
bleibt es bei „Gesucht war“. `urteilMehr` läuft hier nicht: Es rechnet Stellungen, die die Daten nicht kennen.

## Zweite Ebene (VT.8 c)

In „Was Schwarz versuchen kann“ kommt nach jeder Frage der Knopf „Hier weiter vertiefen“, wenn der Vorrat der Spur vr
(`vorrat/<system>.json`, `docs/vorrat.md`) die Stellung nach der eigenen Antwort kennt. Dann zeigt der Ablauf je Zweig den Zug
des Gegners mit Anteil, die eigene Antwort mit Grund und die Lage; nach jedem Zweig wieder „Hier weiter vertiefen“ (in diesen
Zweig) oder „Weiter“ (nächster Zweig), bis der Vorteil greifbar ist oder Zug 10 erreicht ist. Wer tiefer gegangen ist, kommt
danach zur nächsten Frage; die übrigen Zweige der höheren Ebenen spielt der Ablauf nicht noch einmal ab. Die zweite Ebene stellt keine Fragen und bucht nichts
(VT.5); Sätze mit Zug bleiben stumm, die festen Sätze (Lage, Schluss) stehen in `laufSaetze`.

- Quelle: nur `vertiefung.js` liest den Vorrat (`ebene`, `greifbar`, `vorratVon`), das Paket kommt als Argument. Welches Paket
  zu einem Eintrag gehört, sagt `VORRAT` (Seite und erste Züge wie `SYSTEME` in `tools/vorrat.mjs`). `vertiefung-lauf.js` lädt
  es erst, wenn der Weg beginnt (`vorrat.js` `lade`, offline über `sc-vorrat` in `sw.js`).
- Die eigene Antwort ist der Zug des Baums (Repertoire, sonst der beste). Der Grund entsteht vom Brett (`satzZug` mit dem
  nächsten eigenen Zug des Baums); der Vorrat hat keine Gründe.
- Abdeckung: 20 von 20 Antworten der ersten Ebene haben eine zweite Ebene (vorher 12, siehe unten).

## Häufige Fehler des Gegners (VT.8 d)

„Vorteil auskosten“ zeigt nach der besten Verteidigung (Verwertung, selbst gespielt) die häufigen Fehler des Gegners aus dem
Vorrat (`Vt.fehler`), die Material kosten: je Fehler den Weg dorthin, den Fehler mit Anteil und Art („In sechs von hundert
Partien spielt Schwarz: Lxf2+. Lxf2+ ist ein Fehler.“), die eigene Antwort des Baums mit Grund und die Folge des Baums bis zum
Gewinn. Am Ende das gezählte Ergebnis und die Lage. Gibt es keinen solchen Fehler, sagt ein Satz das („Einen häufigen Fehler von
Weiß, der Material kostet, gibt es hier nicht.“). Fehler im ersten Zug, die schon Antworten des Eintrags sind, fehlen (die zeigt
„Was … versuchen kann“). Keine Fragen, keine Buchung; Sätze mit Zug und das Ergebnis bleiben stumm (der Vorrat steht nicht in
der Liste der Stimme), Einleitung, Lage und der Satz ohne Fehler werden gesprochen.

- Schluss der Folge: nach dem eigenen Zug, an dem der Vorteil greifbar ist (wie der Schluss der Verwertung), sonst an der letzten
  ruhigen Stelle in höchstens 15 Halbzügen (`K.FEHLER_FOLGE_MAX`; die Verwertung bleibt bei zwölf: Dort reicht ein greifbarer
  Vorteil, hier soll das Ergebnis auf dem Brett stehen, und London ...Db6 gewinnt den Bauern erst im 13. Halbzug). Ruhig heißt:
  Der nächste Zug des Gegners (Folge, sonst der beste des Vorrats) schlägt nichts; kennt der Vorrat keinen, darf der Gegner
  nichts schlagen können. Sonst stünde ein Gewinn da, den der Gegner sofort zurückholt.
- Gewinn = Materialsaldo am Ende minus vor dem Fehler (in Bauern), oder Matt.
- Zweite Quelle (`fehler` im Eintrag, Regel 9 in `tools/vertiefung.mjs`): Endet die Folge des Vorrats vor dem Gewinn, rechnet das
  Werkzeug für Fehler der Art `f` weiter: Folge des Vorrats, dann Repertoirezug bzw. Hauptvariante von Stockfish (Tiefe 22, Cache
  `vertiefung-wert.json`), gleicher Schluss, `gegen` = bester Zug des Gegners an der ruhigen Stelle. Endet die Folge mit einem
  eigenen Schlagzug, den der Gegner zurückschlagen könnte, zeigt sie das Zurückschlagen (billigster Stein) und die Strafe, wenn
  danach noch eine ruhige Stelle mit Gewinn kommt: Englund 4...Sxe5 5.Sxe5 ist nach Stockfish schon ruhig (der beste Zug von
  Schwarz schlägt nicht), aber der Lernende soll sehen, warum fxe5 nicht geht. Ungenauigkeiten (`u`) rechnet das Werkzeug nicht
  nach (Eröffnungsungenauigkeiten ohne Gewinn sollen fehlen). `Vt.fehler` liest das Feld nur, wenn der Vorrat keinen Gewinn
  liefert, und meldet sonst offene Fälle (`opt.offen`). Dieselbe Stellung nach dem Fehler (Zugumstellung) steht einmal da, mit dem
  häufigeren Weg. `pruefe` prüft Weg, Folge (endet mit dem eigenen Zug), ruhigen Schluss, Gewinn und die Antwort des Vorrats.

Stand (29.12., vorher drei Fehler über zwei Einträge): fünf Fehler über drei Einträge. Englund: 2...f6 3.Sf3 Sc6 4.e4 Sxe5 (0,95 %
der Partien aus der Stellung, auch über 2...Sc6 3.Sf3 f6 4.e4; 5.Sxe5 fxe5 6.Dh5+ g6 7.Dxe5+ De7 8.Dxh8, ein Turm mehr, aus
`fehler`), 2...Lc5 3.Sf3 Lxf2+ 4.Kxf2 (0,9 %; Läufer gegen Bauern, greifbar), 2...f6 3.Sf3 fxe5 4.Sxe5 Df6 (0,7 %; ein Bauer
mehr nach elf Halbzügen); London 2...c5 3.e3 Sc6 4.Sf3 Db6 (2,6 %; nach 13 Halbzügen ...Sxd5 Dxd5 ein Bauer mehr, aus dem
Vorrat); London-Hauptlinie ...Lb4+ c3 La5 (2,1 %; ein Bauer mehr nach 15 Halbzügen, nicht greifbar). Caro-Kann-Vorstoß: keiner.
Geprüft gegen die Daten in `tests/vertiefung-daten.test.mjs` (Folge des Vorrats, dann die Züge von Stockfish, cp und `gegen` aus
`vertiefung-wert.json`).

## Fallen und Matts aus eigener Sicht (VT.8 e)

„Fallen und Matts“ zeigt zuerst die eigenen Fallen und Matts (die Fallen, in die der Gegner läuft, und die eigenen Mattbilder),
danach die Fallen des Gegners (`Vt.daten` ordnet so, `folgeMatts`, Ablauf und `saetze` folgen). Geübt wird immer aus eigener
Sicht, das Brett steht nie auf der Gegenseite: Eigene Fallen und Matts setzt der Lernende selbst; zur Falle des Gegners sucht er
den Zug, der ihr aus dem Weg geht (`abwehr` im Eintrag, „Jetzt du: Wie gehst du der Falle aus dem Weg?“). Wer den Zug in die
Falle spielt, bekommt das Urteil mit Abstand und Folge wie überall (VT.8 a, Werte aus `moegl` an der Abwehr) und die Frage am
Ende noch einmal. Gebucht wird nur die Abwehr; die Züge der Gegenseite stehen nicht mehr in `fragen`.

- `abwehr` = der Zug der Lektion (Art `avoid`) an der Stellung, an der ihr falscher Zug (`w`) die Falle öffnet (Regel 5 in
  `tools/vertiefung.mjs`); weicht der Repertoirezug des Vorrats davon ab, meldet das Werkzeug es (Liste für den Integrator). Stand:
  Englund Sc3 und London Dc2 sind auch Repertoirezug, an London dxc5 kennt der Vorrat keinen. Englund: 6.Sc3 statt 6.Lc3 (Lb4, Dd2 … Dc1#).
- Gibt es auf den Wegen des Eintrags kein erzwungenes Matt für die eigene Seite, sagt ein Satz das („Ein erzwungenes Matt für
  dich gibt es auf diesen Wegen nicht.“): in `saetze` (also auch ohne Weg „Fallen und Matts“, etwa Caro-Kann) und im Ablauf nach
  dem Zuschauen, vor dem Üben (`zeige` leert zu Beginn die Sprechblase). Gesucht wird nach Regel 5 (Antworten mit Folge, Verwertung, Lektionen); der Vorrat hat an den vier Einträgen
  keinen Gegnerzug, nach dem die eigene Seite mattsetzt (geprüft 29.12.: kein Knoten mit Mattwert, keine Falle `fa`).
- Stand: Englund eine Falle von Schwarz (Abwehr Sc3), kein eigenes Matt; London gegen ...c5 eine eigene Falle, zwei Fallen von
  Schwarz (Abwehr dxc5 und Dc2), kein eigenes Matt; London gegen ...Ld6 ein Matt und zwei Fallen für Weiß; Caro-Kann keine.

### Repertoirezug als Antwort (vt-q1, Entscheidung 29.12.)

Eine Stellung hat in der ganzen App eine Hauptantwort; sonst lernt man in „Mehr wissen“ etwas anderes als in Sparring und
Kofferpacken. Darum ist die eigene Antwort auf einen Zug des Gegners der Repertoirezug des Vorrats (`Vt.repertoire`), wenn er
dort bester, gleich gut oder spielbar ist (Art `b`, `g`, `s`), auch wenn Stockfish einen anderen Zug vorzieht. Das Werkzeug
markiert solche Antworten mit `rep:1`; Folge und `cp` gelten dann nach dem Repertoirezug. Dieselbe Regel gilt für jeden eigenen
Zug der Folge und der Verwertung (Werkzeug `linie`, Test „Eine Hauptantwort je Stellung“). Wer `antworten` liest (etwa die
Coach-Partie): `staerker.zug` zählt ebenfalls als richtig.

| Schwelle | Wert | Grund |
|---|---|---|
| stärkerer Zug nennen | mehr als 10 cp | Entscheidung vt-q1. Gemessen in `moegl` (eine MultiPV-Rechnung, Tiefe 18, alle Züge in derselben Suche, also vergleichbar; zwei getrennte Rechnungen auf Tiefe 22 streuen mehr als der Abstand). |

Ist der Repertoirezug um mehr als das schlechter, steht der stärkere Zug unter `staerker` ({zug, d, b?}). Der Satz nennt Zug,
Abstand in Worten und Grund („Noch etwas stärker: Sc3, um drei Zehntel Bauern. Sc3 entwickelt eine Figur.“; die Stimme spricht
keine Ziffern). Wer den stärkeren Zug spielt, bekommt „Richtig.“ mit diesem Satz und keine Wiederholung. Stand der Rechnung
(29.12.): acht Antworten sind Repertoirezüge, bei vier steht ein stärkerer Zug (Englund 2...Lc5: Sc3, 30 cp; 2...f6: e4,
33 cp; London 2...c5 3.e3 Sf6: dxc5, 11 cp; London-Hauptlinie ...Sc6: c4, 19 cp).
