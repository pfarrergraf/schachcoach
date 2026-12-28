# Faustregeln mit Bedingungen (`faustregeln.js`)

Auftrag: `docs/vision-2500/PLAN.md`, Abschnitt 16 (Spur FR). Ein Lernender zieht oft nach einer Faustregel („Ich habe
einen Bauern mehr, also tausche ich ab“). Das Modul nimmt diesen Gedanken auf, nennt die Regel, sagt, wann sie gilt und
wann nicht, wickelt einen Tausch bis zum entstehenden Endspiel ab und sagt in drei Sätzen, was das in dieser Stellung
heißt. Das Modul ist rein: kein DOM, kein Speicher, keine eigene Rechnung. Stockfish kommt als übergebene Funktion
`rechne` wie in `widerlegung.js`. `app.js` ist **nicht** geändert; dieses Dokument ist die Grundlage für den Einbau
(BE.17). `tests/faustregeln-doc.test.mjs` hält es mit `KATALOG`, `K`, `FEST`, den Beispielstellungen und den
eingefrorenen Werten gleich.

Begriffe: **der Lernende** (`ich`) ist die Seite, die den Zug gespielt hat; **der Gegner** die andere. Alle Sätze
sprechen den Lernenden mit „du“ an, gelten allgemein und nennen keine Person.

## Zweck und Aufruf

```js
import {anwendung, abwicklung, kpk, KATALOG, REGEL, K, FEST} from './faustregeln.js';
const A = await anwendung(fen, zug, rechne);  // fen = Stellung VOR dem Zug, zug = SAN oder UCI
const B = await abwicklung(fen, zug, rechne, {tausch: true});
const E = kpk(fen);                           // König und Bauer gegen König, exakt, ohne Rechnung
```

`anwendung` und `abwicklung` werfen, wenn der Zug nicht legal ist. Züge in Sätzen stehen als englische SAN wie in
`widerlegung.js` (`Rxd8+`); der Aufrufer übersetzt mit `de()` aus `explain.js`.

Weitere Ausfuhren, die der Einbau nicht braucht, die Tests aber benutzen: `erkenne(fen, zug)` (alle passenden
Zug-Regeln), `endRegel(fen, ich)`, `pruefe(x)`, `saetze(A)`, `kontrolle(id)`, `endspiel(fen)`, `ergebnisVon(fen, ich, cp)`,
`material(fen, f)`, `unentwickelt(fen, f)`, `schild(fen, f)`, `verlustLinie(start, pv)`, `ZUG_REGELN`, `END_REGELN`.

## Rechenfunktion `rechne(fen, {alle})`

Dieselbe wie in `widerlegung.js` (dort beschrieben): Rückgabe eine Liste von Zeilen `{cp, depth, pv}` aus Sicht der
Seite am Zug, mit `alle: true` eine Zeile je legalem Zug (MultiPV alle). Wirft die Funktion, liefert sie nichts oder
läuft die Zeit ab, rechnet das Modul ohne diesen Wert weiter und setzt `fertig: false`.

Aufwand einer Anwendung: `widerlegung.urteilKurz` (Stellung vor dem Zug mit allen Zügen, dazu der Nullzug), bei einem
„fehler“ `widerlegung.widerlegung` (bis `FOLGE_MAX` Stellungen), dann die Abwicklung (bis `ABWICKLUNG_MAX` Stellungen
und die Endstellung; mit `tausch` die erste mit allen Zügen). Der Pflichtfall fragt nach acht Stellungen.

## Rechenweg einer Anwendung

1. **Absicht erkennen** (nur Brett): `erkenne` prüft die Zug-Regeln in dieser Reihenfolge, die erste passende ist die
   Absicht: `figuren-tauschen`, `bauern-tauschen`, `dame-offen`, `quadrat`, `bauernraub`, `rochade`, `turm-linie`, `springer-rand`, `schach`.
2. **Vorrang**: `widerlegung.urteilKurz` bewertet den Zug. Bei „fehler“ rechnet `widerlegung.widerlegung` die
   Widerlegung. Gewinnt sie Material oder setzt sie matt (`ergebnis.art` nicht `nichts`), scheitert der Zug taktisch:
   Die Widerlegung kommt zuerst, die Faustregel nur als Satz zur Kontrolle (`FEST.vorrang` mit Frage 4 der Blickschule).
   Ein „fehler“ nur nach der Bewertung, ohne Materialverlust auf dem Brett, hat keinen Vorrang.
3. **Abwicklung**: ab der Stellung nach dem Zug der besten Folge nach (Abschnitt „Abwicklung“).
4. **Endspiel-Regel**: `endRegel` sieht am Ende der Abwicklung nach dem Material: `kpk`, `turm-mehrbauer`, `ungleiche-laeufer`. Ohne Zug-Regel wird sie die
   Regel; sonst wird sie zusätzlich geprüft und erklärt den Grund genauer.
5. **Regel prüfen** (`pruefe`): Endspiel-Regeln vergleichen ihre Vorhersage mit dem Ergebnis der Abwicklung,
   Zug-Regeln den Abstand des Zugs zum besten (`GUT_CP`).
6. **Drei Sätze**: Gedanke (bei Warnungen „Dazu gibt es eine Faustregel“), Bedingung, und was hier herauskommt mit dem
   Grund aus der Prüfung.

## Katalog (`KATALOG`)

Zwölf Regeln, die ein Spieler um 1400 kennt. Je Regel: `titel`, `regel` (Satz 1), `gilt` und `nicht` (Satz 2), `art`
(`rat` = der Zug folgt der Regel, Satz 1 „Dein Gedanke: …“; `warnung` = der Zug verstößt gegen sie, Satz 1 „Dazu gibt es
eine Faustregel: …“), `pruefung` (`endspiel` = Vorhersage gegen das Ergebnis der Abwicklung; `zug` = Abstand zum besten
Zug), `vor` (Wort im Satz zur Kontrolle) und `verweis` (Übung aus `endspiele.js` oder Lektion aus `lessons.js` für den
Knopf „Weiterüben“, sonst keiner). Die Sätze sind von Hand geschrieben; das Gegenlesen ist GL.5. Je Regel stehen in
`tools/faustregeln.mjs` vier Beispielstellungen (zwei „gilt“, zwei „gilt nicht“), mit Stockfish belegt.

### `figuren-tauschen`

- Titel: Mit mehr Material Figuren tauschen
- Regel: Mit mehr Material tauschst du Figuren.
- Gilt, wenn: nach dem Tausch der Vorsprung bleibt und das Endspiel gewonnen ist
- Gilt nicht, wenn: der Gegner beim Tauschen Material zurückholt oder das Endspiel trotz Mehrmaterial nicht zu gewinnen ist
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Tausch
- Weiterüben: `endspiel:sechste`
- Erkennung: Zug-Regel. Der Zug bietet einen Tausch an (`widerlegung.absicht` meldet `tausch`) oder schlägt eine gleich viel wertvolle Figur (kein Bauer), die der Gegner zurückschlagen kann; dazu steht der Lernende vor dem Zug mindestens einen Bauern vorn.
- Beispiele: gilt `ft1`, `ft2`; gilt nicht `ft3`, `ft4`

Jeder Tausch macht den Vorsprung im Verhältnis größer: Ein Bauer mehr bei 39 gegen 38 Punkten ist wenig, bei 2 gegen 1 entscheidet er. Mit weniger Figuren hat der Gegner auch weniger Gegenspiel. Die Regel verspricht aber ein gewonnenes Endspiel, und das scheitert auf zwei Wegen: Der Gegner holt im Tausch Material zurück (Zwischenschach, Rückschlag, zweiter Angriff), oder das entstehende Endspiel ist trotz Mehrmaterial remis (Randbauer, ungleichfarbige Läufer). Deshalb wickelt das Modul den Tausch bis zum Ende ab und prüft beides.

### `bauern-tauschen`

- Titel: Im Nachteil Bauern tauschen
- Regel: Bist du im Nachteil, tauschst du Bauern.
- Gilt, wenn: mit jedem Bauern weniger dem Gegner Material zum Gewinnen fehlt
- Gilt nicht, wenn: der Tausch ihm einen Freibauern oder eine offene Linie gibt
- Art: `rat` · Prüfung: `zug` · Kontrolle vor: dem Tausch
- Weiterüben: `endspiel:falscher-laeufer`
- Erkennung: Zug-Regel. Ein Bauernzug, der einen Bauern schlägt oder einen Bauerntausch anbietet (der Bauer steht danach im Angriff eines gegnerischen Bauern oder greift selbst einen an); dazu steht der Lernende mindestens einen Bauern zurück.
- Beispiele: gilt `bt1`, `bt2`; gilt nicht `bt3`, `bt4`

Wer hinten liegt, braucht Remis, und viele Endspiele mit Mehrmaterial sind ohne Bauern nicht zu gewinnen: Eine Leichtfigur allein setzt nicht matt, Turm gegen Läufer hält meist. Jeder Bauerntausch nimmt dem Gegner einen möglichen Gewinner. Falsch wird es, wenn der Tausch ihm einen Freibauern schafft oder eine Linie für seine Türme öffnet. Ob der Tausch hilft, ist vom Brett allein nicht zu sehen; das Modul misst darum den Abstand zum besten Zug (`GUT_CP`).

### `kpk`

- Titel: König und Bauer gegen König
- Regel: König und Bauer gegen König gewinnt, wenn dein König vor dem Bauern steht.
- Gilt, wenn: dein König ein Schlüsselfeld vor dem Bauern erreicht
- Gilt nicht, wenn: der andere König vor dem Bauern die Opposition hält oder es ein Randbauer ist
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Zug
- Weiterüben: `endspiel:opposition`
- Erkennung: Endspiel-Regel. Am Ende der Abwicklung stehen nur die Könige und ein Bauer des Lernenden auf dem Brett. Die Prüfung ist exakt über `kpk()`.
- Beispiele: gilt `kpk1`, `kpk2`; gilt nicht `kpk3`, `kpk4`

König und Bauer gegen König ist das Grundendspiel, auf das viele Tauschgedanken hinauslaufen. Es gewinnt, wenn der König der starken Seite ein Schlüsselfeld vor dem Bauern erreicht; dazu braucht er oft die Opposition. Es hält, wenn der andere König vor dem Bauern steht und die Opposition hat, und gegen einen Randbauern fast immer, weil der König die Ecke erreicht. Das Ergebnis ist hier keine Schätzung: `kpk()` kennt jede Stellung exakt.

### `quadrat`

- Titel: Die Quadratregel
- Regel: Steht der König im Quadrat des Bauern, holt er ihn ein.
- Gilt, wenn: nur Könige und Bauern auf dem Brett sind und dem König nichts im Weg steht
- Gilt nicht, wenn: Bauern oder der andere König ihm den Weg versperren oder ein zweiter Freibauer ihn ablenkt
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Zug
- Weiterüben: `endspiel:quadrat`
- Erkennung: Zug-Regel. Nur Könige und Bauern auf dem Brett. Als Läufer: ein Freibauer zieht. Als Jäger: der König zieht, und der Gegner hat einen Freibauern; gemeint ist der, der am wenigsten Züge bis zur Umwandlung braucht.
- Beispiele: gilt `q1`, `q2`; gilt nicht `q3`, `q4`

Die Zählung ersetzt das Rechnen: Passt der König in das Quadrat zwischen Bauer und Umwandlungsfeld (mit Zugrecht gezählt, vom Grundfeld ein Doppelschritt), holt er den Bauern ein. Die Zählung nimmt an, dass dem König nichts im Weg steht. Eigene oder fremde Bauern, der andere König oder ein zweiter Freibauer ändern den Weg, und dann täuscht das Quadrat. Die Prüfung vergleicht deshalb die Vorhersage der Zählung mit dem echten Ergebnis.

### `turm-mehrbauer`

- Titel: Turmendspiel mit einem Mehrbauern
- Regel: Ein Mehrbauer im Turmendspiel gewinnt, wenn der andere König abgeschnitten ist.
- Gilt, wenn: der König des Gegners vom Bauern abgeschnitten ist und dein Turm eine Brücke bauen kann (Lucena)
- Gilt nicht, wenn: sein König vor dem Bauern steht und sein Turm die dritte Reihe von seiner Seite aus hält (Philidor)
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Zug
- Weiterüben: `endspiel:lucena`
- Erkennung: Endspiel-Regel. Am Ende der Abwicklung je ein Turm und genau ein Bauer mehr für den Lernenden.
- Beispiele: gilt `tm1`, `tm2`; gilt nicht `tm3`, `tm4`

Turmendspiele sind die häufigsten Endspiele, und ein Mehrbauer reicht oft nicht. Zwei Stellungen entscheiden fast alles: Lucena (der andere König ist abgeschnitten, der Turm baut eine Brücke, das gewinnt) und Philidor (der König steht vor dem Bauern, der Turm hält die dritte Reihe, das hält). Das Modul zeigt, welche der beiden Lagen am Ende der Abwicklung vorliegt, und verweist bei Philidor auf die Übung `philidor`.

### `ungleiche-laeufer`

- Titel: Ungleichfarbige Läufer
- Regel: Mit ungleichfarbigen Läufern bleibt es oft remis, auch mit Mehrbauern.
- Gilt, wenn: nur die Läufer übrig sind und der Verteidiger die Felder vor den Bauern beherrscht
- Gilt nicht, wenn: noch Türme oder Damen auf dem Brett sind oder zwei Freibauern weit auseinander stehen
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Tausch
- Weiterüben: `endspiel:ungleiche-laeufer`
- Erkennung: Endspiel-Regel. Am Ende der Abwicklung je ein Läufer auf verschiedenen Farben und ein Materialunterschied.
- Beispiele: gilt `ul1`, `ul2`; gilt nicht `ul3`, `ul4`

Die beiden Läufer beherrschen verschiedene Farben. Der Verteidiger stellt König oder Läufer auf ein Feld vor den Bauern, das der andere Läufer nie angreifen kann, und die Bauern kommen nicht weiter. Deshalb halten diese Endspiele oft sogar mit zwei Bauern weniger. Mit Türmen oder Damen auf dem Brett gilt das nicht mehr, und zwei weit getrennte Freibauern kann ein Läufer allein nicht aufhalten.

### `dame-offen`

- Titel: Dame und offener König
- Regel: Gegen einen offenen König zählt mit der Dame das Material weniger: Oft rettet ein Dauerschach.
- Gilt, wenn: der König keine Bauern vor sich hat und nirgends Schutz findet
- Gilt nicht, wenn: der König sich hinter Bauern oder Figuren verstecken kann
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Schach
- Weiterüben: keiner
- Erkennung: Zug-Regel. Die Dame gibt Schach, der Lernende steht mindestens einen Bauern zurück und vor dem anderen König stehen höchstens `SCHILD_MAX` Bauern.
- Beispiele: gilt `do1`, `do2`; gilt nicht `do3`, `do4`

Die Dame erreicht in einem Zug viele Felder. Steht der andere König ohne Bauern vor sich, findet er gegen ihre Schachs keinen Unterschlupf, und ein Dauerschach rettet auch mit weniger Material. Findet der König Schutz hinter Bauern oder Figuren, enden die Schachs, und dann zählt wieder das Material.

### `springer-rand`

- Titel: Springer am Rand
- Regel: Ein Springer am Rand ist meist schlecht.
- Gilt, wenn: er vom Rand aus wenige Felder erreicht und nichts angreift
- Gilt nicht, wenn: er dort etwas angreift oder deckt, was sonst verloren geht
- Art: `warnung` · Prüfung: `zug` · Kontrolle vor: dem Zug
- Weiterüben: `lektion:noah`
- Erkennung: Zug-Regel. Ein Springer zieht ohne zu schlagen auf die a- oder h-Linie.
- Beispiele: gilt `sr1`, `sr2`; gilt nicht `sr3`, `sr4`

Vom Rand aus erreicht ein Springer höchstens vier Felder statt acht in der Mitte („Springer am Rand bringt Kummer und Schand“). Er greift wenig an und kommt langsam zurück. Die Regel hat Ausnahmen: Greift er vom Rand etwas an oder deckt er dort etwas, das sonst verloren geht, ist der Zug gut. Als Warnung gilt sie, wenn der Zug teuer ist.

### `turm-linie`

- Titel: Turm auf die offene Linie und die siebte Reihe
- Regel: Türme gehören auf offene Linien und auf die siebte Reihe.
- Gilt, wenn: der Gegner die Linie nicht beherrscht und nichts anderes brennt
- Gilt nicht, wenn: der Turm dort angegriffen wird oder an anderer Stelle gebraucht wird
- Art: `rat` · Prüfung: `zug` · Kontrolle vor: dem Zug
- Weiterüben: `endspiel:kurze-seite`
- Erkennung: Zug-Regel. Ein Turm zieht ohne zu schlagen auf eine Linie ohne eigenen Bauern (offen oder halb offen) oder auf die siebte Reihe aus Sicht des Lernenden.
- Beispiele: gilt `tl1`, `tl2`; gilt nicht `tl3`, `tl4`

Türme brauchen offene Linien, um zu wirken; auf der siebten Reihe greifen sie Bauern von der Seite an und sperren den König auf der Grundreihe ein. Das gilt nur, wenn der Gegner die Linie nicht selbst beherrscht und keine dringendere Aufgabe wartet. Wird der Turm dort angegriffen oder anderswo gebraucht, ist der Zug schlecht.

### `bauernraub`

- Titel: Entwicklung vor Bauernraub
- Regel: In der Eröffnung geht Entwicklung vor Bauernraub.
- Gilt, wenn: der Gegner danach mit Tempo entwickelt und angreift
- Gilt nicht, wenn: der Bauer ohne Gefahr zu holen ist
- Art: `warnung` · Prüfung: `zug` · Kontrolle vor: dem Schlagen
- Weiterüben: `lektion:blackburne`
- Erkennung: Zug-Regel. Der Zug schlägt einen Bauern, die Zugnummer der FEN ist höchstens `EROEFFNUNG_ZUG` und mindestens `UNENTWICKELT_MIN` eigene Leichtfiguren stehen noch auf dem Ausgangsfeld.
- Beispiele: gilt `br1`, `br2`; gilt nicht `br3`, `br4`

In der Eröffnung zählt jedes Tempo. Wer mit unentwickelten Figuren auf Bauernjagd geht, gibt dem Gegner Zeit, mit Tempo zu entwickeln und anzugreifen, oft gegen den König in der Mitte. Ist der Bauer ohne Gefahr zu holen (der Gegner hat keine schnelle Antwort), darf man ihn nehmen. Als Warnung gilt die Regel, wenn das Schlagen teuer ist.

### `rochade`

- Titel: Früh rochieren
- Regel: Rochiere früh.
- Gilt, wenn: die Mitte offen ist oder sich öffnen kann
- Gilt nicht, wenn: dabei Material verloren geht oder der König in einen Angriff läuft
- Art: `rat` · Prüfung: `zug` · Kontrolle vor: der Rochade
- Weiterüben: `lektion:fried-liver`
- Erkennung: Zug-Regel. Der Zug ist eine Rochade.
- Beispiele: gilt `ro1`, `ro2`; gilt nicht `ro3`, `ro4`

Die Rochade bringt den König aus der Mitte, wo sich Linien zuerst öffnen, und verbindet die Türme. Sie ist gut, wenn die Mitte offen ist oder sich öffnen kann. Geht dabei Material verloren oder läuft der König in einen Angriff, ist sie es nicht.

### `schach`

- Titel: Schach nur mit Zweck
- Regel: Gib Schach nur mit einem Zweck.
- Gilt, wenn: das Schach nichts gewinnt und der König danach besser steht
- Gilt nicht, wenn: das Schach Material gewinnt, matt setzt oder ein Dauerschach erzwingt
- Art: `warnung` · Prüfung: `zug` · Kontrolle vor: dem Schach
- Weiterüben: keiner
- Erkennung: Zug-Regel. Der Zug gibt Schach und ist nicht schon als Dame gegen offenen König oder als Tausch erkannt.
- Beispiele: gilt `sc1`, `sc2`; gilt nicht `sc3`, `sc4`

Ein Schach zwingt den Gegner zu antworten, und das verführt. Ohne Zweck treibt es den König oft auf ein besseres Feld und kostet ein Tempo. Ein Schach mit Zweck gewinnt Material (etwa als Gabel), setzt matt oder erzwingt ein Dauerschach. Als Warnung gilt die Regel, wenn das Schach teuer ist.

## Prüfung (`pruefe`)

`gilt` heißt: Was die Regel verspricht, tritt hier ein. `null` heißt: nicht entschieden (Rechnung fehlt), Grund
`offen`. Bei Zug-Regeln mit `art: 'rat'` gilt die Regel, wenn der Zug gut ist (höchstens `GUT_CP` hinter dem besten);
bei `art: 'warnung'` gilt sie, wenn der Zug teuer ist.

| Regel | gilt, wenn | Gründe (Schlüssel in `FEST`) |
|---|---|---|
| `figuren-tauschen` | der Vorsprung bleibt (mindestens 1 Bauer) und das Ergebnis „gewonnen“ ist | `vorsprungBleibt`, `vorsprungWeg`, `vorsprungReichtNicht` |
| `bauern-tauschen` | der Zug gut ist | `tauschGut`, `tauschSchlecht` |
| `kpk` | `kpk()` Gewinn meldet | `kpkGewinn`, `kpkQuadrat`, `kpkOpposition`, `kpkEingeholt`, `kpkRandbauer` |
| `quadrat` | die Zählung des Quadrats das echte Ergebnis vorhersagt | `quadratStimmt`, `quadratTaeuscht` |
| `turm-mehrbauer` | das Ergebnis „gewonnen“ ist; der Grund sagt dazu, ob der andere König vor dem Bauern steht | `lucena`, `philidor`, `turmAbgeschnittenRemis`, `turmVorGewinn` |
| `ungleiche-laeufer` | das Ergebnis remis ist | `laeuferHaelt`, `laeuferGewinnt` |
| `dame-offen` | das Ergebnis nicht verloren ist | `dameDauerschach`, `dameReichtNicht` |
| `springer-rand` | der Zug teuer ist (Warnung) | `randWenig`, `randAngriff`, `randTrotzdem` |
| `turm-linie` | der Zug gut ist | `linieSiebte`, `linieOffen`, `linieHalb`, `linieAngriff`, `linieAnderswo` |
| `bauernraub` | der Zug teuer ist (Warnung) | `raubUnentwickelt`, `raubSicher` |
| `rochade` | der Zug gut ist | `rochadeGut`, `rochadeTeuer` |
| `schach` | der Zug teuer ist (Warnung) | `schachLeer`, `schachZweck` |

Gibt es neben der Zug-Regel eine andere Endspiel-Regel, wird sie zusätzlich geprüft (`endPruefung`). Ihr Grund ersetzt
im dritten Satz die allgemeinen Gründe `vorsprungBleibt` und `vorsprungReichtNicht` (Beispiel ft3: statt „reicht nicht“
der Randbauer).

## König und Bauer gegen König (`kpk`)

`kpk(fen)` liefert `{ergebnis: 'gewinn'|'remis', bauer: 'w'|'b', grund, endspiel}` oder `null`, wenn die Stellung nicht
genau zwei Könige und einen Bauern hat oder nicht legal ist. „gewinn“ heißt: Die Seite mit dem Bauern gewinnt. Das
Ergebnis kommt aus einer Rückwärtsanalyse über alle 196 608 Stellungen (Bauer auf Weiß und die Linien a bis d gedreht),
beim ersten Aufruf gerechnet (gut eine Viertelsekunde), danach im Speicher. Es ist exakt, auch bei Patt, Randbauer und
Zugzwang. `grund` erklärt nur und entscheidet nichts:

| Ergebnis | `grund` | Bedeutung | `endspiel` (Übung in `endspiele.js`) |
|---|---|---|---|
| gewinn | `quadrat` | der andere König steht außerhalb des Quadrats (Zugrecht eingerechnet) | `quadrat` |
| gewinn | `schluesselfelder` | der König der Bauernseite steht auf einem Schlüsselfeld | `schluesselfelder` |
| gewinn | `opposition` | sonst: die Könige kämpfen um die Schlüsselfelder | `opposition` |
| remis | `randbauer` | Randbauer, der König erreicht die Ecke | `randbauer` |
| remis | `opposition` | der andere König steht vor dem Bauern | `halten` |
| remis | `quadrat` | sonst: der König holt den Bauern ein | `quadrat` |

Beispiel: `kpk('k7/8/2K5/8/1P6/8/8/8 w - - 0 1')` ergibt `{ergebnis: 'gewinn', bauer: 'w', grund: 'schluesselfelder',
endspiel: 'schluesselfelder'}`. Beleg: 200 Zufallsstellungen gegen natives Stockfish (Tiefe 26), alle gleich
(`tests/faustregeln-kpk.test.mjs`).

## Abwicklung (`abwicklung`)

`abwicklung(fen, zug, rechne, {tausch, max})` folgt ab der Stellung nach dem Zug der besten Folge, solange der Zug
schlägt, umwandelt oder das Schach eines Schlagzugs pariert. Stille Schachs zählen nicht, sonst liefe jede
Dauerschach-Folge mit. Mit `tausch: true` nimmt der Gegner zuerst auf dem angebotenen Feld, wenn er dort schlagen kann
(der gewünschte Tausch, auch wenn Stockfish anders spielen würde). Ende beim ersten stillen Zug oder nach `max`
(Standard `ABWICKLUNG_MAX`) Halbzügen. Danach Endspiel und Ergebnis: König und Bauer gegen König exakt über `kpk()`,
alles andere nach dem Wert der Rechenfunktion (`GEWINN_CP`).

| Feld | Inhalt |
|---|---|
| `fen`, `zug`, `uci` | Stellung vor dem Zug, Zug als SAN und UCI |
| `ich` | `'w'` oder `'b'`, die Seite des Lernenden |
| `schritte` | `[{fen, san, uci, nach, seite: 'ich'\|'er', cp, schlag}]`, die Züge der Abwicklung |
| `ende` | Stellung am Ende der Abwicklung |
| `endspiel` | `{art, name}`; `art`: `kpk`, `bauern`, `turm`, `dame`, `laeufer-ungleich`, `laeufer`, `springer`, `figuren`, `koenige`; `name` für den Satz („ein Turmendspiel“) |
| `ergebnis` | `{t: 'gewinn'\|'remis'\|'verlust'\|'offen', cp, quelle: 'brett'\|'kpk'\|'rechne'\|null}` aus Sicht des Lernenden; bei `kpk` dazu `grund` und `endspiel` |
| `vor`, `nach` | Materialvorsprung des Lernenden in Bauern vor dem Zug und am Ende |
| `fertig` | `false`, wenn eine Rechnung fehlte |
| `tiefe` | kleinste gemeldete Rechentiefe, `null`, wenn `rechne` keine meldet |

## Konstanten (`K`)

| Konstante | Wert | Bedeutung |
|---|---|---|
| `ABWICKLUNG_MAX` | 12 | Ein Tausch mit allen Rückschlägen und parierten Schachs ist selten länger als sechs Züge (zwölf Halbzüge). Im Pflichtfall sind es zwei; mit stillen Schachs wären es sonst zwölf gewesen (Dauerschach), darum zählen nur Schachs nach einem Schlagzug. |
| `GEWINN_CP` | 200 | Am Ende der Abwicklung heißt ab +2 Bauern „für dich gewonnen“, ab −2 „für dich verloren“. Im eingefrorenen Lauf lagen gewonnene Endspiele ab 483 cp, verlorene ab −542 cp, Remis höchstens bei 44 cp: weit weg von der Schwelle. |
| `REMIS_CP` | 60 | Bis zu 0,6 Bauern heißt eine nicht entschiedene Stellung „ausgeglichen“, darüber „du stehst besser/schlechter, aber …“. Etwas über dem halben Bauern, den `widerlegung.js` als leichte Lage zählt, weil hier ein ganzes Endspiel bewertet wird. |
| `GUT_CP` | 50 | Zug-Regeln: Ein Zug höchstens einen halben Bauern hinter dem besten ist gut, wie `GLEICH_GUT_CP` in `widerlegung.js`. Im eingefrorenen Lauf liegt der knappste gute Zug 23 cp zurück (tl1), der knappste teure 173 cp (br1). |
| `EROEFFNUNG_ZUG` | 12 | Bauernraub zählt nur in der Eröffnung. Bis zum zwölften Zug ist in den Lektionen der App (Blackburne, Fried Liver) die Entwicklung noch nicht fertig. |
| `UNENTWICKELT_MIN` | 2 | Zwei Leichtfiguren noch zu Hause heißt: Die Entwicklung fehlt sichtbar. Mit nur einer ist ein Bauerngewinn in vielen Eröffnungen normal (etwa exd5 im Zentrum). |
| `SCHILD_MAX` | 1 | Höchstens ein Bauer vor dem König (seine Linie und die Nachbarlinien, zwei Reihen) heißt „offener König“. Mit zwei Bauern findet der König gegen eine Dame meist Schutz. |
| `RAND_FELDER` | 4 | Ein Springer am Rand erreicht höchstens vier Felder. Die Konstante beschreibt die Regel; die Entscheidung trifft der Abstand zum besten Zug (`GUT_CP`), und `randWenig` nennt die echte Zahl der Felder vom Brett. Zurzeit benutzt kein Rechenweg sie (Befund unten). |

Aus `widerlegung.js` kommt `FOLGE_MAX` (7) für `verlustLinie`.

## Feste Sätze (`FEST`)

Wörtlich aus `faustregeln.js`. Platzhalter: `{regel}`, `{gilt}`, `{nicht}` und `{vor}` aus dem Katalog; `{folge}` die
Züge der Abwicklung (SAN); `{endspiel}` der Name des Endspiels; `{wort}` das Wort zum Ergebnis (`gewinn` bis
`schlechter`) oder bei Zug-Regeln `zugGut` bzw. `zugTeuer`; `{grund}` der Satz zum Grund; `{zug}` und `{best}` der
gespielte und der beste Zug; `{cp}` Bauern mit Komma; `{frage}` Frage 4 aus `blickschule.SCHRITTE`; `{z}` Feld vom
Brett; `{n}` Zahl; `{art}` Figur mit Artikel im Akkusativ; `{l}` Linie. Neue Sätze brauchen vor dem Hochladen eine
Vertonung (PLAN.md, Abschnitt 6); diese Spur vertont nichts.

- `gedanke`: Dein Gedanke: {regel}
- `faustregel`: Dazu gibt es eine Faustregel: {regel}
- `bedingung`: Das gilt, wenn {gilt}, aber nicht, wenn {nicht}.
- `hierAb`: Hier entsteht nach {folge} {endspiel}, {wort}: {grund}
- `hierStill`: Hier entsteht {endspiel}, {wort}: {grund}
- `hierZug`: Hier {wort}: {grund}
- `vorrang`: Der Gedanke war vertretbar, aber vor {vor} steht die Kontrolle. {frage}
- `zugGut`: ist {zug} gut
- `zugTeuer`: kostet {zug} {cp} Bauern gegenüber {best}
- `gewinn`: für dich gewonnen
- `verlust`: für dich verloren
- `ausgeglichen`: ausgeglichen
- `besser`: du stehst besser, aber es ist nicht gewonnen
- `schlechter`: du stehst schlechter, aber es ist nicht verloren
- `vorsprungBleibt`: Dein Vorsprung bleibt, und das reicht.
- `vorsprungWeg`: Dein Vorsprung ist dabei verloren gegangen.
- `vorsprungReichtNicht`: Der Vorsprung bleibt, reicht hier aber nicht zum Gewinn.
- `kpkGewinn`: Dein König erreicht ein Schlüsselfeld vor dem Bauern.
- `kpkOpposition`: Der andere König steht vor dem Bauern und hält die Opposition.
- `kpkQuadrat`: Der Bauer läuft dem König davon.
- `kpkEingeholt`: Der König holt den Bauern ein.
- `kpkRandbauer`: Gegen den Randbauern erreicht der König die Ecke.
- `quadratStimmt`: Das Quadrat sagt es richtig voraus.
- `quadratTaeuscht`: Das Quadrat täuscht hier, weil andere Bauern oder der König den Weg ändern.
- `lucena`: Der andere König ist vom Bauern abgeschnitten.
- `philidor`: Der andere König steht vor dem Bauern.
- `turmAbgeschnittenRemis`: Der andere König ist abgeschnitten, aber der Turm hält trotzdem.
- `turmVorGewinn`: Der andere König steht zwar vor dem Bauern, wird aber verdrängt.
- `laeuferHaelt`: Mit den ungleichfarbigen Läufern hält der Verteidiger.
- `laeuferGewinnt`: Trotz ungleichfarbiger Läufer reicht der Vorsprung hier.
- `dameDauerschach`: Die Dame hält den offenen König in Schach.
- `dameReichtNicht`: Der König findet Schutz, und dann zählt das Material.
- `randWenig`: Von {z} aus erreicht der Springer nur {n} Felder.
- `randAngriff`: Von {z} aus greift der Springer {art} an.
- `linieOffen`: Die {l}-Linie ist offen.
- `linieSiebte`: Der Turm steht auf der siebten Reihe.
- `linieHalb`: Die {l}-Linie ist nur halb offen.
- `linieAngriff`: Auf {z} wird der Turm angegriffen.
- `raubUnentwickelt`: {n} deiner Leichtfiguren stehen noch auf ihrem Ausgangsfeld.
- `raubSicher`: Der Bauer ist ohne Gefahr zu holen.
- `rochadeGut`: Der König steht nach der Rochade sicher.
- `rochadeTeuer`: Nach der Rochade geht etwas verloren.
- `schachLeer`: Gewonnen ist mit dem Schach nichts.
- `schachZweck`: Das Schach hat einen Zweck: Es bringt dir etwas ein.
- `tauschGut`: Der Bauerntausch hilft dir.
- `tauschSchlecht`: Der Tausch hilft hier dem Gegner.
- `randTrotzdem`: Hier steht der Springer am Rand trotzdem gut.
- `linieAnderswo`: Der Turm wird an anderer Stelle gebraucht.
- `offen`: Die Rechnung ist nicht rechtzeitig fertig geworden.

## Aufruf für den Einbau (BE.17)

PLAN 16, BE.17: nach Urteil und Begründung der Absatz zur Faustregel mit Abwicklung und Knopf zum Weiterüben, in
Fehlerkarte, Taktik, Zugkarte und Partie-Nachbesprechung.

```js
const A = await anwendung(fen, zug, rechne);
if (A.regel) {
  if (A.vorrang) { /* Widerlegung zeigen (unten), dann */ zeige(de(A.text)); }  // text = nur der Satz zur Kontrolle
  else zeige(de(A.text));                                                        // text = die drei Sätze
  if (A.verweis) knopf('Weiterüben', A.verweis);                                 // {art: 'endspiel'|'lektion', id}
}
```

Ergebnis von `anwendung`:

| Feld | Inhalt |
|---|---|
| `fen`, `zug`, `uci` | Stellung vor dem Zug, Zug als SAN und UCI |
| `regel` | `{id, …}` die erkannte Absicht (erste Zug-Regel) oder, ohne Zug-Regel, die Endspiel-Regel; `null`: keine Regel, dann `text` leer, `saetze` leer, nichts zeigen |
| `absicht` | alle passenden Zug-Regeln in der Reihenfolge der Erkennung |
| `endRegel` | `{id}` der Endspiel-Regel am Ende der Abwicklung oder `null` |
| `abwicklung` | wie oben |
| `pruefung` | `{gilt: true\|false\|null, grund, v}` zur Regel; `grund` ist ein Schlüssel in `FEST`, `v` die Platzhalter |
| `endPruefung` | dasselbe für eine zusätzliche Endspiel-Regel oder `null` |
| `verlust` | cp hinter dem besten Zug oder `null` |
| `best` | `{san, uci, cp}` bester Zug oder `null` |
| `vorrang` | `null` oder die ganze Rückgabe von `widerlegung.widerlegung` (`schritte` mit `satz`, `ergebnis`, `fehler`, `ende`, …), dazu `verlust` = `verlustLinie` entlang der schon gerechneten Zeile des Zugs: `{art, n, satz, folge: [SAN]}` oder `null`, wenn die gerechnete Zeile keinen Gewinn zeigt; bei `art: 'matt'` ist `n` `null` |
| `kontrolle` | der Satz zur Kontrolle bei Vorrang, sonst `null` |
| `saetze` | die drei Sätze, auch bei Vorrang gefüllt |
| `text` | bei Vorrang nur `kontrolle`, sonst die drei Sätze mit Leerzeichen verbunden; ohne Regel leer |
| `verweis` | Knopf „Weiterüben“: `{art: 'endspiel'\|'lektion', id}` oder `null`. Bei Grund `philidor` die Übung `philidor`, bei König und Bauer gegen König die Übung zum Ergebnis von `kpk()`, sonst der Verweis der Endspiel-Regel oder der Regel |
| `fertig` | `false`, wenn eine Rechnung fehlte; dann steht im dritten Satz `FEST.offen` statt des Worts zum Ergebnis |

Bei Vorrang die Widerlegung wie in BE.9 zeigen (`vorrang.schritte[].satz`, dann der Schlusssatz). `vorrang.ergebnis`
endet beim ersten Materialgewinn; `vorrang.verlust` geht die Zeile weiter und findet den größten Gewinn. Ist
`vorrang.verlust` nicht `null`, keine der beiden ein Matt (`n` ist dann `null`) und `vorrang.verlust.n` größer als
`vorrang.ergebnis.n`, ist `vorrang.verlust.satz` der richtige Schlusssatz und `vorrang.verlust.folge` die ganze Zeile
(Befunde unten). Setzt `vorrang.ergebnis` matt, bleibt es beim Schlusssatz der Widerlegung. Danach `vorrang.fehler` und `text`.

Berührungen mit `widerlegung.js`: `urteilKurz` liefert schon `faustregel` (`{n, satz}`, ein kurzer Satz zum Tausch mit
Mehrmaterial, `FEST.faustBauer`/`faustMehr` dort). Gibt es eine Anwendung mit Regel `figuren-tauschen`, sagt sie
dasselbe genauer; der Einbau zeigt dann nur eine der beiden. `widerlegung.wiedererkennung(I, {faustregel})` (WL.8)
nimmt einen Eintrag aus `REGEL` als Merksatz: `{id, regel} = REGEL[A.regel.id]`, wenn `A.regel` nicht `null` ist. Was
das Modul nicht tut: übersetzen (`de()`), sprechen, speichern.

## Beispiele (echte Ausgabe)

Aus den eingefrorenen Werten (`faustregeln-wert.json`, Tiefe 22); der Test rechnet sie mit `anwendungRechne` nach.

**Pflichtfall** (PLAN 16): `2k4r/1qp2p1p/1p6/8/Q7/1P6/2P4P/2KR4 b - - 0 1`, Zug …Td8. Absicht `figuren-tauschen`
(Turmtausch mit Mehrbauer), Vorrang: Die Widerlegung beginnt mit Dg4+, `vorrang.verlust.folge` ist
Qg4+ f5 Qxf5+ Kb8 Rxd8+ (Turm und Bauer). `text`:

```
Der Gedanke war vertretbar, aber vor dem Tausch steht die Kontrolle. Mein Zug: Was ist seine stärkste Antwort? Erst Schachs, dann Schlagzüge, dann Drohungen.
```

`saetze` (nicht gezeigt, weil der Vorrang gilt):

```
Dein Gedanke: Mit mehr Material tauschst du Figuren.
Das gilt, wenn nach dem Tausch der Vorsprung bleibt und das Endspiel gewonnen ist, aber nicht, wenn der Gegner beim Tauschen Material zurückholt oder das Endspiel trotz Mehrmaterial nicht zu gewinnen ist.
Hier entsteht nach Rxd8+ Kxd8 ein Damenendspiel, ausgeglichen: Der Vorsprung bleibt, reicht hier aber nicht zum Gewinn.
```

**Turm auf die siebte Reihe** (tl1, gilt): `3r2k1/pp3pp1/7p/8/8/7P/PP3PP1/2R3K1 w - - 0 1`, Zug Tc7.

```
Dein Gedanke: Türme gehören auf offene Linien und auf die siebte Reihe. Das gilt, wenn der Gegner die Linie nicht beherrscht und nichts anderes brennt, aber nicht, wenn der Turm dort angegriffen wird oder an anderer Stelle gebraucht wird. Hier ist Rc7 gut: Der Turm steht auf der siebten Reihe.
```

**Tausch in den Randbauern** (ft3, gilt nicht): `3rk3/8/8/8/8/8/P7/K2R4 w - - 0 1`, Zug Txd8+.

```
Dein Gedanke: Mit mehr Material tauschst du Figuren. Das gilt, wenn nach dem Tausch der Vorsprung bleibt und das Endspiel gewonnen ist, aber nicht, wenn der Gegner beim Tauschen Material zurückholt oder das Endspiel trotz Mehrmaterial nicht zu gewinnen ist. Hier entsteht nach Kxd8 König und Bauer gegen König, ausgeglichen: Gegen den Randbauern erreicht der König die Ecke.
```

**König und Bauer gegen König, Opposition** (kpk3, gilt nicht): `k7/8/2K5/8/1P6/8/8/8 w - - 0 1`, Zug Kd5.

```
Dein Gedanke: König und Bauer gegen König gewinnt, wenn dein König vor dem Bauern steht. Das gilt, wenn dein König ein Schlüsselfeld vor dem Bauern erreicht, aber nicht, wenn der andere König vor dem Bauern die Opposition hält oder es ein Randbauer ist. Hier entsteht König und Bauer gegen König, ausgeglichen: Der andere König steht vor dem Bauern und hält die Opposition.
```

**Lucena** (tm1, gilt): `1K6/1P2k3/8/8/3R4/8/r7/8 w - - 0 1`, Zug Kc7.

```
Dein Gedanke: Ein Mehrbauer im Turmendspiel gewinnt, wenn der andere König abgeschnitten ist. Das gilt, wenn der König des Gegners vom Bauern abgeschnitten ist und dein Turm eine Brücke bauen kann (Lucena), aber nicht, wenn sein König vor dem Bauern steht und sein Turm die dritte Reihe von seiner Seite aus hält (Philidor). Hier entsteht ein Turmendspiel, für dich gewonnen: Der andere König ist vom Bauern abgeschnitten.
```

## Daten (`faustregeln-wert.json`, `tools/faustregeln.mjs`)

- `kpk`: Auswahl der 200 Stellungen (fest vor der Rechnung) und je `[fen, cp, tiefe]` von nativem Stockfish.
- `anwendung`: je Fall (Pflichtfall und die 48 Beispiele) alle Stellungen, nach denen `anwendung()` fragt, mit allen
  Zügen. `anwendungRechne(werte)` aus `tools/faustregeln.mjs` spielt sie ab und wirft bei einer unbekannten Stellung.
- Neu rechnen: `STOCKFISH=$HOME/.local/bin/stockfish node tools/faustregeln.mjs --anwendung [--nur fall,…]` (rechnet
  nur fehlende oder geänderte Fälle, meldet `ABWEICHUNG` und Exit 1, wenn Regel oder `gilt` vom Eintrag abweicht);
  `--kpk` für die 200 Stellungen. Das Gate rechnet nichts neu.
- Abstände im eingefrorenen Lauf: gute Zug-Regel-Züge höchstens 23 cp hinter dem besten (tl1), teure mindestens 173 cp
  (br1); Endspiele „gewonnen“ ab 483 cp, „verloren“ ab −542 cp, Remis höchstens 44 cp.

## Befunde vor dem Einbau

- **`widerlegung.folge` endet beim ersten Gewinn** (für WL, unter `wiring` gemeldet): Im Pflichtfall endet die
  Widerlegung nach Dxf5+ mit „gewinnt einen Bauern“; der Turm (Kb8 Txd8+) steht dahinter. `verlustLinie()` umgeht es.
  Ändert WL `folge()` oder `widerlegung()`, fragt `anwendung()` nach neuen Stellungen und die eingefrorenen Tests werden
  rot; dann im selben Zug `--anwendung --nur` mit allen 49 Fällen neu einfrieren.
- **Alle teuren Zug-Regel-Fälle laufen über den Vorrang.** Die zwölf Beispiele, in denen ein Zug gegen eine Warnung
  verstößt oder einen Rat teuer befolgt, verlieren Material; dort ist `text` nur der Satz zur Kontrolle. Kein Beispiel
  zeigt einen teuren Regelsatz ohne Taktik. In sr1, sr2, sc1 und sc2 hängt die Figur einfach; Satz drei in `saetze`
  nennt dann einen Grund („nur 4 Felder“, „nichts gewonnen“), der nicht der eigentliche Verlust ist.
- **Für GL.5**: Satz drei im Pflichtfall („Der Vorsprung bleibt, reicht hier aber nicht zum Gewinn.“) folgt der Zeile auf
  Tiefe 22 (Dauerschach); PLAN 16 nennt auf Tiefe 26 Dh4+ und Dxh7. Der Verweis `sechste` beim Tausch in ein
  Damenendspiel passt schwach; mit Vorrang wäre die Blickschule das natürlichere Weiterüben (Entscheidung in BE.17).
- **`RAND_FELDER`** steht in `K`, wird aber von keinem Rechenweg benutzt: Ob ein Springer am Rand schlecht steht,
  entscheidet der Abstand zum besten Zug.
