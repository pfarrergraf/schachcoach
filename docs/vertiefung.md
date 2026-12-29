# Vertiefung: Namen, Varianten, Verwertung

Stand: VT.7 (29. Dezember 2026), Pilot mit vier Einträgen. Code: `vertiefung.js` (reines Modul, Sätze, Schwellen `K`),
`vertiefung-lauf.js` (Ablauf von „Mehr wissen“), `tools/vertiefung.mjs` (Erzeugung, Regeln im Kopf), Tests
`tests/vertiefung*.test.mjs`. Gilt der Kopf von `vertiefung.js` anders als diese Datei, gilt der Code.

## Erzeugung

```
STOCKFISH=$HOME/.local/bin/stockfish node tools/vertiefung.mjs > log
```

Ein Stockfish-Prozess mit 16 Fäden, Tiefe 22, eine Hauptvariante je Stellung. Jede Rechnung landet in `vertiefung-wert.json`
(Schlüssel EPD, `cp` aus Sicht der Seite am Zug, Hauptvariante in UCI). Ein zweiter Lauf rechnet nur, was fehlt. Der Test
`tests/vertiefung-daten.test.mjs` rechnet nichts: Er schlägt jeden besten Zug und jede Bewertung dort nach, jede Häufigkeit in
`human.json` und prüft jeden Grund und jede Folge auf dem Brett.

## Format

`vertiefung.json`: `{v, erzeugt, sf:{tiefe}, e:{<EPD>: Eintrag}}`. Der Schlüssel ist eine Stellung, in der der **Gegner** am Zug
ist, als EPD wie `begleiter.js` `epd` (vier Felder wie `human.json`, en passant nur, wenn schlagbar). Lesen nur über
`vertiefung.js` (`eintrag`, `eintragZu`, `fuer`, `daten`, `werte`, `fehler`); andere Spuren (etwa die Coach-Partie) dürfen
`antworten` und `matts` direkt lesen, die Felder unten sind dafür verbindlich.

| Feld | Inhalt |
|---|---|
| `zuege` | SAN von der Grundstellung bis zur Stellung, z. B. `'d4 e5 dxe5'` |
| `seite` | `'w'` oder `'b'`: Seite des Lernenden |
| `quellen` | `{lektionen:[id], folgen:[id]}`: wo „Mehr wissen“ angeboten wird (jeder Weg der Seite durch die Stellung, auch über Zugumstellung) |
| `name` | `{eco, eroeffnung, variante?, falle?, motiv?}`: roh aus `openings.json` (nächste benannte Stellung auf dem Weg, nicht über den Eintrag hinaus), `falle` aus `traps.json` oder einem Lektionstitel, `motiv` aus `traps.json` oder `THEME`. Deutsch erst in der Ausgabe (`nameText`, siehe Namen) |
| `versuch` | `{t:'zurueck'\|'angriff', z}` oder `{t:'falle', titel}`: was der Gegner will; der Satz entsteht aus `FEST` |
| `n` | Partien in der Stellung (`human.json`, Spielstärke 1200 bis 1499); fehlt ohne Daten |
| `antworten` | `[{zug, anteil?, partien?, beste?, cp?, antwort, b, folge, rep?, staerker?}]`, häufigste zuerst. `anteil`, `partien` nur aus `human.json`; `beste:true` höchstens einmal; `antwort` = eigener Zug, `b` = Bausteine seines Grunds (am Brett geprüft), `folge` = SAN danach (darf leer sein), `cp` aus Sicht des Lernenden nach dem Zug des Gegners. `rep:1`: `antwort` ist der Repertoirezug des Vorrats, dann gelten `cp` und `folge` nach ihm; `staerker = {zug, d, b?}`: stärkerer Zug mit Abstand `d` in cp, zählt ebenfalls als richtig |
| `verwertung` | `{schritte:[{zug, b}], cp?, tiefe?}`: entlang der besten Verteidigung, erster Zug vom Gegner; das Ergebnis zählt `ergebnis` am Ende vom Brett |
| `matts` | `[{titel, seite, art:'matt'\|'falle', ab?, folge, abwehr?}]`: `seite` = wer mattsetzt bzw. die Falle stellt, `ab` = SAN bis zum Beginn, `folge` = SAN der Falle oder des Matts (`'matt'` endet im Matt durch `seite`), `abwehr` nur bei Fallen des Gegners: der Zug des Lernenden statt des ersten Zugs der Folge |
| `moegl` | `{<EPD>: {t, z:[[SAN, cp, folge]]}}`: an jeder Frage der Wege alle legalen Züge, beste zuerst, `cp` aus Sicht der Seite am Zug, `t` = Tiefe. Nur über `werte`/`daten` lesen (dort kommt später der Vorrat dazu) |
| `fehler` | `[{ab, zug, folge, cp, gegen?}]`: zweite Quelle für häufige Fehler des Gegners (VT.8 d), nur über `fehler()` lesen |

Bausteine: alle Arten aus `widerlegung.js` (`ARTEN`, Prüfung dort), dazu `{t:'deckt', z}` und `{t:'entwickelt'}`, und für sonst
stille Züge `zweck` (rettet, zielt, vor, frei, oeffnet, nimmt in dieser Reihenfolge, höchstens zwei; leer heißt: kein Satz).

`vertiefung-wert.json` (nur für Werkzeug und Test): `{tiefe, w:{<EPD>:{cp, pv:[uci]}}, alle:{tiefe, w:{<EPD>:[{cp, pv}]}}}`;
`w` = Tiefe 22, eine Hauptvariante; `alle` = MultiPV über alle Züge, Tiefe 18 (Quelle von `moegl`). `cp` aus Sicht der Seite am Zug.

Antworten des Lernenden in den Wegen bucht der Lernstand als gewöhnliche Zugkarten-Antworten (`docs/kompetenz.md`, VT.5).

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
| Tiefe | 22 (mindestens 20) | Auftrag. Gemessen auf 16 Fäden: 447 Stellungen in rund 25 Minuten, also gut drei Sekunden je Stellung. |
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

## Ausspielen gegen den Coach

Bringt der Kontext `ctx.coach(start)` mit (Quellen wie `coachpartie.js` `runde`, in `app.js` wie für „Mit dem Coach spielen“,
mit Vorrat), spielt „Ausspielen“ eine echte Coach-Partie (`coachpartie-lauf.js` `coachLauf`) ab der Stellung des Eintrags:
`start = {farbe, pfad}` (die Züge des Schlüssels). Der Coach antwortet nach Häufigkeit, ordnet jeden Zug ein und nennt am Ende jede
Abweichung. Werte: zuerst die der Quellen (Vorrat), dann `wert` der Vertiefung, dann die Rechnung im Browser; gerechnet wird nur,
was keine der beiden Daten kennt (beim Englund-Gambit mit dem London-Paket erst ab dem sechsten Zug nach seltenen Abzweigungen,
Test in `tests/vertiefung-lauf.test.mjs`). „Zur Auswahl“ steht in jeder
Knopfzeile der Partie (auch neben „Noch eine Runde / Fertig“); danach schweigen Sätze und Knöpfe, die offene Eingabe gilt als
„Runde beenden“, und der Weg endet ohne Abschluss. Gebucht wird nur über `uebergabe`: Der Lernstand wird der Partie nicht übergeben,
`fragen` sind die Abweichungen (`soll` = Zug des Repertoires, sonst der beste; `ok` bei „gleich gut“), gelöste Züge stehen nicht
darin (die Partie meldet keine Stellung dazu). Fehlt `ctx.coach` oder laden die Quellen nicht, steht ein Satz (`ausspielenFehlt`) und
es geht zurück zur Auswahl; den einfachen Ablauf entlang der Antworten gibt es nicht mehr (29.12., nach der Browserprüfung mit
`tests/vt-sicht.mjs "Ausspielen"`: Partie ab dem Eintrag bis „Noch eine Runde / Fertig / Zur Auswahl“, deutsche Züge, Zurücknehmen nach
Fehlern, zurück in die Auswahl).

## Namen (VT.9)

`openings.json` bleibt roh (Schlüssel und Vergleiche in `nameVon`, `nameImEintrag`, `nameNeu` laufen über die rohen Namen);
deutsch wird nur die Ausgabe, an einer Stelle in `vertiefung.js` (Abschnitt „VT.9“):

- `nameText(N)`: Namenszeile und Titel, Eröffnung und höchstens eine Variante („Caro-Kann, Vorstoßvariante“).
- `nameVoll(N)`: alle Abschnitte, nur auf der Karte (`karte().titel`).
- `satzName(N)`: Ansage mit Artikel, ebenfalls höchstens zwei Teile („Das ist das abgelehnte Damengambit, Albin-Gegengambit.“).
- Jeder Abschnitt wird eine Nominalgruppe: Geschlecht aus dem Kopfwort, Adjektive gebeugt (mit Artikel schwach, ohne stark),
  Personennamen mit Bindestrich („Najdorf-Variante“), deutsche Umschrift (Aljechin, Taimanow …), „angenommen/abgelehnt“
  vorangestellt. Wörter in `WORT_DE`, ganze Abschnitte in `ABSCHNITT_DE`. Ein Zusatz mit Zug hängt ohne Komma an („das
  London-System mit Le2“).
- Für die Stimme: `namenTexte(openings, fens)` über alle Stellungen der Lektionen und Folgen (wie `tools/stimme.mjs`): 191
  verschiedene Namenssätze (vorher 333). Test „VT.9 Namen“ in `tests/vertiefung.test.mjs` über alle ansagbaren Namen.

## Abdeckung des Piloten

Vier Einträge (`PILOT` in `tools/vertiefung.mjs`), 20 Antworten des Gegners, 58 Fragestellungen mit Werten aller Züge (`moegl`).
Rechnungen im Cache: 511 Stellungen auf Tiefe 22, 74 Stellungen mit MultiPV auf Tiefe 18.

| Eintrag | Seite | `n` | Antworten (Anteil; * beste Verteidigung, R Repertoirezug, S stärkerer Zug genannt) | Verwertung | Fallen/Matts | `moegl` | `fehler` | Sätze/Lauf |
|---|---|---|---|---|---|---|---|---|
| Englund `d4 e5 dxe5` | Weiß | 20 908 | Sc6 40 %*, d6 26 %, Lc5 16 % R S, f6 9 % R S, De7 5 % | 12 Halbzüge, +155 (klar) | 1 Falle von Schwarz | 11 | 2 | 48/42 |
| London gegen ...c5 `d4 d5 Bf4 c5 e3` | Weiß | 1 067 | Sc6 43 %, cxd4 23 %*, e6 10 %, Sf6 8 % R S, c4 5 % R | 12, −9 | 1 eigene Falle, 2 Fallen von Schwarz | 17 | 0 | 47/53 |
| London vor ...Ld6 `d4 d5 Bf4 Nf6 e3 e6 Nf3` | Weiß | 4 671 | Ld6 36 % R, c5 22 %* R, Sc6 12 % R S, Le7 11 % R, Lb4+ 5 % | 12, 0 | 1 eigenes Matt, 2 eigene Fallen | 20 | 0 | 43/58 |
| Caro-Kann Vorstoß `e4 c6 d4 d5 e5 Bf5` | Schwarz | 10 181 | Sf3 37 %*, Ld3 20 %, Sc3 9 %, f4 7 %, c3 6 % | 12, −31 | keine | 10 | 0 | 43/39 |

- Zweite Ebene (Vorrat): 20 von 20 Antworten. Häufige Fehler mit Gewinn: fünf über drei Einträge (siehe VT.8 d; das Feld
  `fehler` braucht nur Englund, die übrigen liefert der Vorrat).
- „Vorteil auskosten“ heißt nur bei Englund so; bei den drei anderen endet die Verwertung ausgeglichen, der Weg heißt dort
  „Wie es weitergeht“.
- Gesprochene Sätze der Vertiefung (`texte`, für `tools/stimme.mjs`): 182 verschiedene (ohne die 28 Sätze des einfachen Ablaufs), dazu 191 Namenssätze.
- Im Browser geprüft (390×844, VT.6): Englund über alle vier Wege. Die drei anderen Einträge laufen nur in
  `tests/vertiefung-lauf.test.mjs`.

## Schätzung für die Reihe

Eintrag für die Reihe heißt: eine Stellung auf dem Weg einer Lektion oder Folge, der Gegner am Zug, mit mindestens 1000 Partien
in `human.json`. Die Untergrenze folgt aus dem Piloten (kleinster Eintrag London ...c5 mit 1067 Partien): Bei 3 % Anteil
stehen hinter jeder Antwort noch rund 30 Partien. Einen Namen hat jede solche Stellung über den Weg (`nameVon`); Englund nach 2.dxe5
ist selbst kein Schlüssel in `openings.json`.

| Zahl | Wert (Stand 29.12., 144 Lektionen, 9 Folgen) |
|---|---|
| Stellungen der Lektionen und Folgen mit dem Gegner am Zug | 1999 |
| davon mit Häufigkeiten / mit mindestens 200 / 1000 / 3000 Partien | 464 / 364 / 205 / 118 |
| davon mit eigenem Namen in `openings.json` (ab 1000 Partien) | 110 (75 verschiedene Namenszeilen) |
| tiefste solche Stellung je Lektion oder Folge, verschieden | 101 |
| Tiefe der 205 Stellungen (Halbzüge) | bis 4: 47, 5 bis 8: 120, 9 bis 12: 35, darüber: 3 |

Die Reihe umfasst also zwischen **101** (je Lektion der tiefste Eintrag, empfohlen) und **205** Einträgen (alle).

Rechenzeit (ein Stockfish mit 16 Fäden, aus dem Cache des Piloten): je Eintrag rund 128 Stellungen auf Tiefe 22 zu gut drei
Sekunden (etwa 7 Minuten) und rund 18 MultiPV-Rechnungen auf Tiefe 18 zu etwa zwölf Sekunden (etwa 4 Minuten), zusammen rund
11 Minuten. Für 101 Einträge etwa 18 Stunden, für 205 etwa 37 Stunden. Obergrenze: Einträge derselben Eröffnung teilen sich
Stellungen (Zugumstellung, gemeinsamer Stamm), und zwei Prozesse mit je 16 Fäden halbieren die Zeit.

Größe: 98 kB für vier Einträge, also rund 25 kB je Eintrag (`moegl` ist der größte Teil). Für 101 Einträge etwa 2,5 MB,
die `app.js` derzeit beim Start lädt. Für die Reihe `vertiefung.json` je System teilen und erst mit „Mehr wissen“ laden
(Hinweis unter `wiring`). Zweite Ebene und häufige Fehler gibt es nur für Systeme mit Vorrat (`VORRAT`: london, ital, caro,
slaw); für die übrigen fehlen sie, bis vr dort rechnet.

## Browserprüfung (VT.6)

`tests/vt-sicht.mjs` (nicht im Gate; Server auf Port 8979), 390×844, Englund von der Lektion über die Namenszeile und die
Karte in alle vier Wege: keine Seitenfehler, keine Sackgasse (jeder Weg endet in der Auswahl, „Zur Auswahl“ wirkt in jedem
Zustand, „Zurück“ bringt die Lektion an derselben Stelle zurück), Brett in jedem Zustand ganz sichtbar. Behoben: Nach einer
Eingabe blieb „Dein Zug?“ stehen.

Offen (gehört zu CO.10 der Spur co und zur Verdrahtung in `app.js`): Bei laufender Vorführung ist der Verlauf nur 125 px hoch.
Nach einem falschen Zug liegt die dritte Blase des Urteils („Das erlaubt Schwarz: …“) während der Folge unter dem Rand, Brett und
laufender Satz sind dann nicht gleichzeitig sichtbar. Platz nehmen unter anderem die Zeile `#neben` („Nebenvarianten · Was wäre
wenn?“), die während „Mehr wissen“ stehen bleibt und antippbar ist (`vtMehr` soll sie verbergen). Nach CO.10 erneut prüfen.

## Feste Sätze

Alle festen Sätze stehen in `FEST` (`vertiefung.js`); das Urteil über einen falschen Zug nimmt die Sätze von `coachpartie.js`
(`urteilKurz`, `FEST.entschieden`). Der Zug steht am Satzanfang oder nach einem Doppelpunkt (Stimme: `segments()` in
`voice.js`), der Gegner heißt Weiß oder Schwarz. Spalte „Pilot“: so viele verschiedene gesprochene Sätze des Piloten (`texte`)
folgen dieser Vorlage; Bausteine (kleingeschrieben) sind Teile eines Satzes über einen Zug.

| Schlüssel | Vorlage | Pilot | Hinweis |
|---|---|---|---|
| `name` | Das ist {name}. | 4 |  |
| `versuchZurueck` | {gegner} will {art} auf {z} zurückgewinnen. | 1 |  |
| `versuchAngriff` | {gegner} will {art} auf {z} angreifen. | 3 |  |
| `versuchFalle` | {gegner} hofft auf eine Falle: {titel}. | – | kein Fall im Pilot |
| `anteil` | {anteil} spielt {gegner}: {zug}. | 19 |  |
| `fastImmer` | Fast immer spielt {gegner}: {zug}. | – | kein Fall im Pilot (auch Karte) |
| `selten` | Selten gespielt, aber die beste Verteidigung: {zug}. | – | kein Fall im Pilot |
| `beste` | Die beste Verteidigung: {zug}. | – | kein Fall im Pilot (beste Verteidigungen haben überall einen Anteil) |
| `beleg` | Grundlage: {n} Partien auf dieser Spielstärke. | – | stumm (Zahl) |
| `antwort` | Deine Antwort: {zug}. | 7 |  |
| `frage` | {gegner} spielt: {zug}. | 18 |  |
| `frageWas` | Was jetzt? | 18 |  |
| `deckt` | deckt {art} auf {z} | 11 |  |
| `entwickelt` | entwickelt eine Figur | 19 |  |
| `frei` | gibt {art} auf {f} frei | 8 |  |
| `oeffnet` | öffnet die {l}-Linie | – | kein Fall im Pilot |
| `zielt` | greift {art} auf {z} an | 21 |  |
| `nimmt` | nimmt {dem} auf {f} das Feld {z} | 3 |  |
| `lageGewonnen` | Das ist gewonnen. | 1 |  |
| `lageKlar` | Du hast klaren Vorteil. | 1 |  |
| `lageBequem` | Deine Stellung ist bequemer zu spielen. | 1 |  |
| `lageAusgeglichen` | Die Stellung ist ausgeglichen. | 1 |  |
| `ergMatt` | Am Ende steht Matt. | 1 |  |
| `ergMehr` | Am Ende hast du {was} mehr. | 3 |  |
| `ergMehrGegen` | Am Ende hast du {was} mehr, dafür hat {gegner} {gegen} mehr. | 1 |  |
| `ergWeniger` | Am Ende hat {gegner} {was} mehr. | 2 |  |
| `ergGleich` | Am Ende ist das Material gleich. | 1 |  |
| `damen` | Die Damen sind getauscht. | 1 |  |
| `mattEigen` | Dein Mattbild: {titel}. | 1 |  |
| `falleEigen` | Deine Falle: {titel}. | 3 |  |
| `mattGegner` | Das Mattbild von {gegner}: {titel}. | – | kein Fall im Pilot |
| `falleGegner` | Die Falle von {gegner}: {titel}. | 3 |  |
| `karteZug` | Es entsteht durch den Zug von {seite}: {zug}. | – | Karte, stumm |
| `karteOft` | Auf dieser Spielstärke kam die Stellung in {n} Partien vor. | – | Karte, stumm (Zahl) |
| `wegVersuch` | Was {gegner} versuchen kann | – | nur Knopf/Überschrift |
| `wegAuskosten` | Vorteil auskosten | – | nur Knopf/Überschrift |
| `wegWeiter` | Wie es weitergeht | – | nur Knopf/Überschrift |
| `wegFallen` | Fallen und Matts | – | nur Knopf/Überschrift |
| `wegAusspielen` | Ausspielen | – | nur Knopf |
| `wahl` | Was möchtest du sehen? | 1 |  |
| `deinZug` | Dein Zug? | 1 |  |
| `richtig` | Richtig. | 1 |  |
| `gesucht` | Gesucht war: {zug}. | 37 |  |
| `staerker` | Noch etwas stärker: {zug}, um {z} Zehntel Bauern. | 4 |  |
| `abstand` | Abstand zum besten Zug: {cp} Bauern. | – | stumm (Zahl) |
| `erlaubt` | Das erlaubt {gegner}: | – | stumm (mit Zug) |
| `nochmal` | Noch einmal die Fragen, die nicht gesessen haben. | 1 |  |
| `selbstFrage` | Jetzt du: Was spielst du gegen jeden Zug? | 1 |  |
| `selbstAuskosten` | Jetzt du: Spiel es selbst gegen die beste Verteidigung. | 1 |  |
| `selbstWeiter` | Jetzt du: Spiel den Weg selbst. | 1 |  |
| `selbstMatt` | Jetzt du: Setz das Matt selbst. | 1 |  |
| `selbstFalle` | Jetzt du: Stell die Falle selbst. | 1 |  |
| `selbstAbwehr` | Jetzt du: Wie gehst du der Falle aus dem Weg? | 1 |  |
| `keinMatt` | Ein erzwungenes Matt für dich gibt es auf diesen Wegen nicht. | 1 |  |
| `geschafft` | Geschafft. | 1 |  |
| `ausspielen` | Du spielst gegen den Coach. Der Coach zieht so oft wie echte Spieler auf dieser Spielstärke. | 1 |  |
| `ausspielenFehlt` | Die Partie gegen den Coach lädt gerade nicht. Versuch es später noch einmal. | 1 | neu 29.12. |
| `tiefer` | Hier weiter vertiefen | – | nur Knopf |
| `tieferVorteil` | Hier ist der Vorteil greifbar. | 1 |  |
| `tieferZug` | Bis hierhin reicht die Vorbereitung, ab hier spielst du nach Plan. | 1 |  |
| `fehlerEin` | Häufige Fehler von {gegner} und wie du sie bestrafst. | 2 |  |
| `fehlerU` | {zug} ist ungenau. | – | stumm (mit Zug, Vorrat) |
| `fehlerF` | {zug} ist ein Fehler. | – | stumm (mit Zug, Vorrat) |
| `fehlerKeine` | Einen häufigen Fehler von {gegner}, der Material kostet, gibt es hier nicht. | 2 |  |

## Lücken

- **Häufigkeiten:** 86 der 247 benannten Stellungen der Lektionen und Folgen mit dem Gegner am Zug fehlen in `human.json`
  (zu selten auf 1200 bis 1499); dort kein Eintrag, die Karte nennt keine Zahl. Nach 1.d4 d5 2.Lf4 c5 3.e3 Db6 4.Sc3 kennt
  `human.json` keine Häufigkeiten, deshalb dort kein eigener Schlüssel.
- **Namen:** Von 3330 Namen in `openings.json` enthalten nach VT.9 noch 161 ein englisches Wort (King's 56, Bishop 36, Queen 16,
  Double 8, English 7); sie liegen tief und sind in keiner Lektion oder Folge, werden aber im Sparring live angesagt. Nächste
  Fassung (`WORT_DE`, `ABSCHNITT_DE`) erst nach Freigabe des Integrators (Textschluss). Roh angezeigt werden Namen noch auf
  „Heute“ („Angenommenes Damengambit: Old Variante“, nicht aus `vertiefung.js`) und in `#title` von `app.js` `game()` (Verdrahtung
  gemeldet). Für die London-Stellungen gibt es in `openings.json` nur „Damenbauernspiel, beschleunigtes London-System“. Nach
  1.d4 e5 2.dxe5 hat `openings.json` keinen eigenen Namen (es gilt der nach 1...e5).
- **Stimme:** Namen, die nur im Sparring oder in der Partie erreicht werden, bleiben stumm, bis sie gerendert sind (`voice.js`
  spielt nur vorhandene Clips). Sätze mit Zug und Zahl (Zweite Ebene, Fehler, Abstand) sind stumm.
- **Fallen und Matts:** Caro-Kann hat keine (alle Lektionen durch den Schlüssel sind von der Art `main`; die Falle 4.h4 e6?? 5.g4
  hat keinen Titel in `traps.json` oder einer Lektion mit Schwarz, und 4.h4 ist mit 4,2 % nur Platz 6). Lektionen der Art `main`
  liefern keine Fallen. `traps.json` kennt keine Englund-Falle; ihr Titel kommt aus der Lektion. Englund hat keine eigene Falle
  (die Materialverluste von Schwarz stehen in „Vorteil auskosten“).
- **Vorrat:** Zweite Ebene und häufige Fehler nur für london, ital, caro, slaw. Kennt der Vorrat nach einem Gegnerzug die
  Stellung nicht, bietet der Ablauf dort keine weitere Ebene an.
- **Browser:** Nur Englund im Browser geprüft; die Höhe des Verlaufs wartet auf CO.10 (siehe VT.6).
