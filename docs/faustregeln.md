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
   Gemeldet wird eine Absicht nur, wenn das Muster eindeutig ist (Feld `eindeutig: true`, Abschnitt „Eindeutigkeit (FR.5)“).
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

## Eindeutigkeit (FR.5)

Nach der Browserprüfung vom 28.12. meldet `erkenne(fen, zug)` eine Zug-Regel nur, wenn der Zug eindeutig nach ihr
aussieht; jeder Eintrag trägt `eindeutig: true`. `erkenne(fen, zug, {alle: true})` liefert auch die verworfenen mit
`eindeutig: false` und `warum`. Die App (`faustMag`, `faustFolge`) und `anwendung` sehen nur die eindeutigen; ohne
eindeutige Zug-Regel bleibt nur eine Endspiel-Regel am Ende der Abwicklung oder keine Regel.

Grundgedanke: Holt ein Zug auf dem Brett sichtbar Material, meint er eine Taktik und keine Faustregel. Das prüft
`gewinnt()` ohne Rechnung:

| `warum` | Bedeutung |
|---|---|
| `matt` | der Zug setzt matt |
| `gabel` | die gezogene Figur steht sicher (kein gegnerischer Angreifer außer einem König, der nicht nehmen darf) und greift mindestens zwei Ziele an: das Schach und gegnerische Figuren (keine Bauern), die ungedeckt oder mehr wert sind als sie |
| `schlag` | ein Schlagzug, auf den nichts legal zurückschlägt, oder eine billigere Figur nimmt eine teurere |
| `billiger` | Tausch: eine billigere gegnerische Figur (kein König) kann die angebotene nehmen, das ist kein Tausch |
| `nimmtNicht` | Tausch: der Gegner kann auf dem Feld gar nicht legal schlagen (etwa weil die Figur gefesselt ist) |
| `greift` | Bauerntausch: der Bauer greift danach eine Figur an |
| `schach` | der Zug gibt Schach; das ist dann der Zweck (Bauerntausch, Bauernraub, Rochade, Turm) |
| `tausch` | Quadrat: der Bauer schlägt, das ist ein Tausch und kein Lauf |
| `gesperrt` | Quadrat: der andere König steht schon vor dem Bauern |
| `weg` | Quadrat: der König kommt dem Umwandlungsfeld nicht näher |
| `endspiel` | Rochade: der Gegner hat keine Dame mehr |
| `flucht` | Turm: er weicht einem Angriff (billigere Figur oder ungedeckt) auf eine andere Linie aus |

Pflichtfall: Aufgabe 1380 in `puzzles.json` (Stellung `5rk1/p3R3/1pp2pP1/8/2q1n2Q/8/P6P/5RK1 b - - 2 42`), Zug Dc5+.
Die Dame gabelt König und Turm e7; `dame-offen` und `schach` sind `eindeutig: false` mit `warum: 'gabel'`, die Anwendung
hat `regel: null` (eingefroren als Fall `dc5`). Je Regel zwei Stellungen, in denen die Erkennung schweigt, stehen in
`SCHWEIGT` in `tests/faustregeln.test.mjs`; die Endspiel-Regeln schweigen dort über `endRegel() = null`.

Sprache der Abwicklung: nach „mit“ steht der Dativ, nach „gegen“ der Akkusativ („eine Stellung mit Dame und zwei
Türmen gegen Dame und zwei Türme“). „Trotz des Materialrückstands“ (`dameDauerschach`) nur, wenn der Lernende am Ende
der Abwicklung zurückliegt, sonst `dameHaelt`.

## Katalog (`KATALOG`)

Zwölf Regeln, die ein Spieler um 1400 kennt. Je Regel: `titel`, `regel` (Satz 1), `gilt` und `nicht` (Satz 2), `art`
(`rat` = der Zug folgt der Regel, Satz 1 „Dein Gedanke: …“; `warnung` = der Zug verstößt gegen sie, Satz 1 „Dazu gibt es
eine Faustregel: …“), `pruefung` (`endspiel` = Vorhersage gegen das Ergebnis der Abwicklung; `zug` = Abstand zum besten
Zug), `vor` (Wort im Satz zur Kontrolle) und `verweis` (Übung aus `endspiele.js` oder Lektion aus `lessons.js` für den
Knopf „Weiterüben“, sonst keiner). Die Sätze sind von Hand geschrieben; das Gegenlesen ist GL.5. Je Regel stehen in
`tools/faustregeln.mjs` vier Beispielstellungen (zwei „gilt“, zwei „gilt nicht“), mit Stockfish belegt.

### `figuren-tauschen`

- Titel: Mit mehr Material Figuren tauschen
- Regel: Mit mehr Material lohnt sich oft ein Figurentausch.
- Gilt, wenn: nach dem Tausch der Vorsprung bleibt und das Endspiel gewonnen ist
- Gilt nicht, wenn: der Gegner beim Tauschen Material zurückholt oder das Endspiel trotz Mehrmaterial nicht zu gewinnen ist
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Tausch
- Weiterüben: `endspiel:sechste`
- Erkennung: Zug-Regel. Der Zug bietet einen Tausch an (`widerlegung.absicht` meldet `tausch`) oder schlägt eine gleich viel wertvolle Figur (kein Bauer), die der Gegner zurückschlagen kann; dazu steht der Lernende vor dem Zug mindestens einen Bauern vorn. Schweigt bei `gabel` oder `matt`, wenn eine billigere Figur die angebotene nehmen kann (`billiger`) oder der Gegner nicht legal schlagen kann (`nimmtNicht`).
- Beispiele: gilt `ft1`, `ft2`; gilt nicht `ft3`, `ft4`

Beim gleichwertigen Figurentausch bleibt der Materialvorsprung bestehen. Oft fällt die Verwertung leichter, weil der Gegner weniger Angriffsmöglichkeiten hat. Gewonnen ist das Endspiel damit noch nicht: Ein Randbauer oder ungleichfarbige Läufer können zum Remis führen. Auch ein Zwischenschach kann den Tausch widerlegen. Deshalb prüft das Modul zuerst die Taktik und dann das Ergebnis des gewünschten Tauschs.

### `bauern-tauschen`

- Titel: Im Nachteil Bauern tauschen
- Regel: Mit weniger Material hilft dir oft ein Bauerntausch.
- Gilt, wenn: dem Gegner dadurch Bauern zum Gewinnen fehlen und deine Verteidigung hält
- Gilt nicht, wenn: der Tausch einen gefährlichen Freibauern schafft oder dem Gegner entscheidend die Linien öffnet
- Art: `rat` · Prüfung: `zug` · Kontrolle vor: dem Tausch
- Weiterüben: `endspiel:falscher-laeufer`
- Erkennung: Zug-Regel. Ein Bauernzug, der einen Bauern schlägt oder einen Bauerntausch anbietet (der Bauer steht danach im Angriff eines gegnerischen Bauern oder greift selbst einen an); dazu steht der Lernende mindestens einen Bauern zurück. Schweigt bei `gabel` oder `matt`, bei Schach und wenn der Bauer danach eine Figur angreift (`greift`).
- Beispiele: gilt `bt1`, `bt2`; gilt nicht `bt3`, `bt4`

Wer hinten liegt, braucht Remis, und viele Endspiele mit Mehrmaterial sind ohne Bauern nicht zu gewinnen: Eine Leichtfigur allein setzt nicht matt, Turm gegen Läufer hält meist. Jeder Bauerntausch nimmt dem Gegner einen möglichen Gewinner. Falsch wird es, wenn der Tausch ihm einen Freibauern schafft oder eine Linie für seine Türme öffnet. Ob der Tausch hilft, ist vom Brett allein nicht zu sehen; das Modul misst darum den Abstand zum besten Zug (`GUT_CP`).

### `kpk`

- Titel: König und Bauer gegen König
- Regel: König und Bauer gegen König gewinnt oft mit einem aktiven König.
- Gilt, wenn: dein König ein Schlüsselfeld erreicht oder der Bauer allein durchläuft
- Gilt nicht, wenn: der andere König den Bauern aufhält oder gegen einen Randbauern die Umwandlungsecke erreicht
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Zug
- Weiterüben: `endspiel:opposition`
- Erkennung: Endspiel-Regel. Am Ende der Abwicklung stehen nur die Könige und ein Bauer des Lernenden auf dem Brett. Die Prüfung ist exakt über `kpk()`. Ein anderes Material (zweiter Bauer, eine Figur) oder der Lernende ohne den Bauern: keine Regel.
- Beispiele: gilt `kpk1`, `kpk2`; gilt nicht `kpk3`, `kpk4`

Viele Tauschfolgen enden bei König und Bauer gegen König. Ein Schlüsselfeld sichert dem eigenen Bauern die Umwandlung; manchmal läuft er ohne Hilfe durch. Ein König vor dem Bauern allein garantiert keinen Gewinn. Auch Opposition hilft nur zusammen mit Bauernfeld und Zugrecht. Beim Randbauern ist besonders wichtig, ob der Verteidiger die Umwandlungsecke erreicht. Ein weit entfernter König kann auch gegen einen Randbauern verlieren. `kpk()` entscheidet das Ergebnis exakt.

### `quadrat`

- Titel: Die Quadratregel
- Regel: Die Quadratregel zeigt, ob der König einen Freibauern allein einholt.
- Gilt, wenn: der Bauer ungehindert läuft, dem König nichts im Weg steht und du das Zugrecht mitzählst
- Gilt nicht, wenn: Bauern oder der andere König ihm den Weg versperren oder ein zweiter Freibauer ihn ablenkt
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Zug
- Weiterüben: `endspiel:quadrat`
- Erkennung: Zug-Regel. Nur Könige und Bauern auf dem Brett. Als Läufer: ein Freibauer zieht. Als Jäger: der König zieht, und der Gegner hat einen Freibauern; gemeint ist der, der am wenigsten Züge bis zur Umwandlung braucht. Schweigt, wenn der Bauer schlägt (`tausch`), der andere König schon vor ihm steht (`gesperrt`) oder der Jäger dem Umwandlungsfeld nicht näher kommt (`weg`).
- Beispiele: gilt `q1`, `q2`; gilt nicht `q3`, `q4`

Die Zählung ersetzt das Rechnen: Passt der König in das Quadrat zwischen Bauer und Umwandlungsfeld (mit Zugrecht gezählt, vom Grundfeld ein Doppelschritt), holt er den Bauern ein. Die Zählung nimmt an, dass dem König nichts im Weg steht. Eigene oder fremde Bauern, der andere König oder ein zweiter Freibauer ändern den Weg, und dann täuscht das Quadrat. Die Prüfung vergleicht deshalb die Vorhersage der Zählung mit dem echten Ergebnis.

### `turm-mehrbauer`

- Titel: Turmendspiel mit einem Mehrbauern
- Regel: Ein Mehrbauer kann im Turmendspiel gewinnen.
- Gilt, wenn: du die Umwandlung erzwingst, etwa mit einer Turmbrücke in der Lucena-Stellung
- Gilt nicht, wenn: der Gegner eine Remisstellung hält, etwa die Philidor-Stellung
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Zug
- Weiterüben: `endspiel:lucena`
- Erkennung: Endspiel-Regel. Am Ende der Abwicklung je ein Turm und genau ein Bauer mehr für den Lernenden. Zwei Mehrbauern, gleich viele Bauern oder eine Figur dazu: keine Regel.
- Beispiele: gilt `tm1`, `tm2`; gilt nicht `tm3`, `tm4`

Lucena und Philidor sind zwei wichtige Grundstellungen im Turmendspiel. In der Lucena-Stellung steht der Bauer bereits auf der siebten Reihe, sein König vor ihm und der gegnerische König abgeschnitten. Eine Turmbrücke hilft gegen die seitlichen Schachs. In der Philidor-Verteidigung sperrt der Turm zunächst die dritte Reihe aus Sicht des Verteidigers. Rückt der Bauer vor, wechselt der Turm zu Schachs von hinten. Ein abgeschnittener König allein beweist keinen Gewinn. Das Modul bewertet die konkrete Stellung; die Schlüssel `lucena` und `philidor` sind keine vollständige Erkennung dieser Grundstellungen. Ihre Sätze nennen deshalb nur das Ergebnis der Rechnung.

### `ungleiche-laeufer`

- Titel: Ungleichfarbige Läufer
- Regel: Mit ungleichfarbigen Läufern bleibt es oft remis, auch mit Mehrbauern.
- Gilt, wenn: außer Königen und Bauern nur je ein Läufer bleibt und der Verteidiger die Bauern aufhält
- Gilt nicht, wenn: weit getrennte Freibauern die Verteidigung überfordern oder weitere Figuren den Angriff verstärken
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Tausch
- Weiterüben: `endspiel:ungleiche-laeufer`
- Erkennung: Endspiel-Regel. Am Ende der Abwicklung je ein Läufer auf verschiedenen Farben und ein Materialunterschied. Gleich viele Bauern oder weitere Figuren: keine Regel.
- Beispiele: gilt `ul1`, `ul2`; gilt nicht `ul3`, `ul4`

Die Läufer beherrschen verschiedene Feldfarben. Der Verteidiger kann daher eine Blockade auf Feldern aufbauen, die der gegnerische Läufer nicht angreift. König und Läufer halten so oft auch mehrere Mehrbauern auf. Weit getrennte Freibauern können diese Verteidigung überfordern. Mit weiteren Figuren werden Königsangriffe wichtiger; Remis ist dann ebenfalls möglich, aber die Läuferfarben allein erklären es nicht.

### `dame-offen`

- Titel: Dame und offener König
- Regel: Gegen einen offenen König zählt mit der Dame das Material weniger: Oft rettet ein Dauerschach.
- Gilt, wenn: du immer wieder Schach geben kannst und der König keinen Schutz findet
- Gilt nicht, wenn: der König den Schachs entkommt oder der Gegner den Damentausch erzwingt
- Art: `rat` · Prüfung: `endspiel` · Kontrolle vor: dem Schach
- Weiterüben: keiner
- Erkennung: Zug-Regel. Die Dame gibt Schach, der Lernende steht mindestens einen Bauern zurück und vor dem anderen König stehen höchstens `SCHILD_MAX` Bauern. Schweigt, wenn das Schach sichtbar Material holt (`gabel`, `schlag`): Das ist kein Dauerschach-Gedanke.
- Beispiele: gilt `do1`, `do2`; gilt nicht `do3`, `do4`

Die Dame erreicht viele Felder und kann einen offenen König mit Schachs verfolgen. Entscheidend ist, ob der Gegner den Schachs entkommt oder einen Damentausch erzwingt. Fehlende Schutzbauern allein garantieren kein Dauerschach. Die Erkennung meldet deshalb nur einen möglichen Gedanken; die Rechnung prüft, ob die Stellung zu halten ist. Ein Remiswert allein beweist keine bestimmte Dauerschachfolge. Der Anwendungssatz behauptet deshalb nur, dass die Stellung nach der Rechnung zu halten ist.

### `springer-rand`

- Titel: Springer am Rand
- Regel: Ein Springer am Rand ist meist schlecht.
- Gilt, wenn: er dort wenig wirkt und keine wichtige Aufgabe erfüllt
- Gilt nicht, wenn: er dort eine wichtige Drohung aufstellt oder etwas Nötiges deckt
- Art: `warnung` · Prüfung: `zug` · Kontrolle vor: dem Zug
- Weiterüben: `lektion:noah`
- Erkennung: Zug-Regel. Ein Springer zieht ohne zu schlagen auf die a- oder h-Linie. Schweigt bei `gabel` (mit oder ohne Schach) und `matt`.
- Beispiele: gilt `sr1`, `sr2`; gilt nicht `sr3`, `sr4`

Vom Rand aus greift ein Springer höchstens vier Felder an, in der Mitte bis zu acht. Ein Randzug kann trotzdem gut sein: Er droht etwas Wichtiges oder erfüllt eine nötige Verteidigungsaufgabe. Ein beliebiger Angriff genügt dafür nicht. Auch die vier Felder erklären keinen Figurenverlust; dafür zeigt die App zuerst die konkrete Widerlegung. Als Warnung gilt die Regel, wenn der Zug teuer ist.

### `turm-linie`

- Titel: Turm auf die offene Linie und die siebte Reihe
- Regel: Türme gehören auf offene Linien und auf die siebte Reihe.
- Gilt, wenn: der Turm dort eindringen oder Ziele angreifen kann und keine dringendere Aufgabe wartet
- Gilt nicht, wenn: der Turm dort verloren geht oder an anderer Stelle dringend gebraucht wird
- Art: `rat` · Prüfung: `zug` · Kontrolle vor: dem Zug
- Weiterüben: `endspiel:kurze-seite`
- Erkennung: Zug-Regel. Ein Turm zieht ohne zu schlagen auf eine Linie ohne eigenen Bauern (offen oder halb offen) oder auf die siebte Reihe aus Sicht des Lernenden. Schweigt bei `gabel`, `matt`, Schach und wenn der Turm einem Angriff auf eine andere Linie ausweicht (`flucht`).
- Beispiele: gilt `tl1`, `tl2`; gilt nicht `tl3`, `tl4`

Auf offenen Linien können Türme in die gegnerische Stellung eindringen. Auf der siebten Reihe finden sie oft Bauern als Angriffsziele. Auch eine umkämpfte Linie kann dafür richtig sein. Ein Angriff auf den Turm allein widerlegt den Zug nicht: Der Turm kann gedeckt sein oder mit Tempo etwas Wichtigeres drohen. Die Rechnung prüft, ob das Eindringen funktioniert oder anderswo eine dringendere Aufgabe wartet.

### `bauernraub`

- Titel: Entwicklung vor Bauernraub
- Regel: In der Eröffnung geht Entwicklung vor Bauernraub.
- Gilt, wenn: der Gegner danach mit Tempo entwickelt und angreift
- Gilt nicht, wenn: der Bauer ohne Gefahr zu holen ist
- Art: `warnung` · Prüfung: `zug` · Kontrolle vor: dem Schlagen
- Weiterüben: `lektion:blackburne`
- Erkennung: Zug-Regel. Der Zug schlägt einen Bauern, die Zugnummer der FEN ist höchstens `EROEFFNUNG_ZUG` und mindestens `UNENTWICKELT_MIN` eigene Leichtfiguren stehen noch auf dem Ausgangsfeld. Schweigt bei `gabel`, `matt` und Schach.
- Beispiele: gilt `br1`, `br2`; gilt nicht `br3`, `br4`

In der Eröffnung zählt jedes Tempo. Wer mit unentwickelten Figuren auf Bauernjagd geht, gibt dem Gegner Zeit, mit Tempo zu entwickeln und anzugreifen, oft gegen den König in der Mitte. Ist der Bauer ohne Gefahr zu holen (der Gegner hat keine schnelle Antwort), darf man ihn nehmen. Als Warnung gilt die Regel, wenn das Schlagen teuer ist.

### `rochade`

- Titel: Früh rochieren
- Regel: Rochiere früh.
- Gilt, wenn: dein König dort sicherer steht und kein wichtiger Zwischenzug nötig ist
- Gilt nicht, wenn: dabei Material verloren geht oder der König in einen Angriff läuft
- Art: `rat` · Prüfung: `zug` · Kontrolle vor: der Rochade
- Weiterüben: `lektion:fried-liver`
- Erkennung: Zug-Regel. Der Zug ist eine Rochade. Schweigt bei `matt`, Schach und ohne gegnerische Dame (`endspiel`).
- Beispiele: gilt `ro1`, `ro2`; gilt nicht `ro3`, `ro4`

Die Rochade bringt den König aus der Mitte, wo sich Linien zuerst öffnen, und verbindet die Türme. Sie ist gut, wenn dein König dort sicherer steht und kein wichtiger Zwischenzug nötig ist. Geht dabei Material verloren oder läuft der König in einen Angriff, ist sie es nicht.

### `schach`

- Titel: Schach nur mit Zweck
- Regel: Gib Schach nur mit einem Zweck.
- Gilt, wenn: das Schach ein Tempo verliert oder eine stärkere Fortsetzung auslässt
- Gilt nicht, wenn: das Schach Material gewinnt, einen Angriff stärkt, matt setzt oder ein Dauerschach erzwingt
- Art: `warnung` · Prüfung: `zug` · Kontrolle vor: dem Schach
- Weiterüben: keiner
- Erkennung: Zug-Regel. Der Zug gibt Schach und ist nicht schon als Dame gegen offenen König oder als Tausch erkannt. Schweigt, wenn das Schach sichtbar Material holt (`gabel`, `schlag`); `matt` ist kein Schach mit „+“.
- Beispiele: gilt `sc1`, `sc2`; gilt nicht `sc3`, `sc4`

Ein Schach erzwingt eine Antwort. Es kann Material gewinnen, einen Angriff verstärken, matt setzen oder ein Dauerschach sichern. Es kann auch eine stärkere Fortsetzung auslassen. Ein guter Schachzug muss nichts sofort gewinnen; manchmal hält er nur das Gleichgewicht. Die Bewertung prüft den Abstand zum besten Zug, und eine konkrete taktische Widerlegung hat Vorrang.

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
| `turm-mehrbauer` | die Rechnung das Ergebnis „gewonnen“ meldet; der Satz behauptet keine erkannte Lucena- oder Philidor-Stellung | `lucena`, `philidor`, `turmAbgeschnittenRemis`, `turmVorGewinn` |
| `ungleiche-laeufer` | das Ergebnis remis ist | `laeuferHaelt`, `laeuferGewinnt` |
| `dame-offen` | das Ergebnis nicht verloren ist; „trotz des Materialrückstands“ nur, wenn der Lernende am Ende zurückliegt | `dameDauerschach`, `dameHaelt`, `dameReichtNicht` |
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
| remis | `randbauer` | Randbauer reicht bei bester Verteidigung nicht zum Gewinn | `randbauer` |
| remis | `opposition` | der Verteidiger hält den Bauern auf; aktuelle Opposition wird nicht behauptet | `halten` |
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
- `kpkOpposition`: Der andere König hält den Bauern bei bester Verteidigung auf.
- `kpkQuadrat`: Der Bauer läuft dem König davon.
- `kpkEingeholt`: Der König holt den Bauern ein.
- `kpkRandbauer`: Mit dem Randbauern erzwingst du hier keinen Gewinn.
- `quadratStimmt`: Das Quadrat sagt es richtig voraus.
- `quadratTaeuscht`: Das Quadrat täuscht hier, weil andere Bauern oder der König den Weg ändern.
- `lucena`: Nach der Rechnung kannst du den Mehrbauern verwerten.
- `philidor`: Nach der Rechnung hält der Gegner das Turmendspiel remis.
- `turmAbgeschnittenRemis`: Trotz des Mehrbauern hält der Gegner nach der Rechnung remis.
- `turmVorGewinn`: Nach der Rechnung gewinnst du trotz der gegnerischen Verteidigung.
- `laeuferHaelt`: Mit den ungleichfarbigen Läufern hält der Verteidiger.
- `laeuferGewinnt`: Trotz ungleichfarbiger Läufer reicht der Vorsprung hier.
- `dameDauerschach`: Nach der Rechnung hältst du die Stellung trotz des Materialrückstands.
- `dameHaelt`: Nach der Rechnung hältst du die Stellung.
- `dameReichtNicht`: Nach der Rechnung rettet das Damenschach die Stellung nicht.
- `randWenig`: Von {z} aus kann ein Springer höchstens {n} Felder angreifen.
- `randAngriff`: Von {z} aus greift der Springer {art} an.
- `linieOffen`: Die {l}-Linie ist offen.
- `linieSiebte`: Der Turm steht auf der siebten Reihe.
- `linieHalb`: Die {l}-Linie ist nur halb offen.
- `linieAngriff`: Auf {z} wird der Turm angegriffen.
- `raubUnentwickelt`: {n} deiner Leichtfiguren stehen noch auf ihrem Ausgangsfeld.
- `raubSicher`: Der Bauerngewinn hält mit deinen besten Zügen mit.
- `rochadeGut`: Die Rochade hält mit deinen besten Zügen mit.
- `rochadeTeuer`: Die Rochade lässt eine stärkere Fortsetzung aus.
- `schachLeer`: Das Schach lässt eine stärkere Fortsetzung aus.
- `schachZweck`: Das Schach hält mit deinen besten Zügen mit.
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
| `regel` | `{id, …, eindeutig: true}` die erkannte Absicht (erste eindeutige Zug-Regel) oder, ohne Zug-Regel, die Endspiel-Regel `{id}` (ohne Feld `eindeutig`, sie folgt allein aus dem Material; nicht auf `regel.eindeutig` prüfen); `null`: keine Regel, dann `text` leer, `saetze` leer, nichts zeigen |
| `absicht` | alle eindeutig passenden Zug-Regeln in der Reihenfolge der Erkennung (`erkenne(fen, zug)`) |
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
Dein Gedanke: Mit mehr Material lohnt sich oft ein Figurentausch.
Das gilt, wenn nach dem Tausch der Vorsprung bleibt und das Endspiel gewonnen ist, aber nicht, wenn der Gegner beim Tauschen Material zurückholt oder das Endspiel trotz Mehrmaterial nicht zu gewinnen ist.
Hier entsteht nach Rxd8+ Kxd8 ein Damenendspiel, ausgeglichen: Der Vorsprung bleibt, reicht hier aber nicht zum Gewinn.
```

**Turm auf die siebte Reihe** (tl1, gilt): `3r2k1/pp3pp1/7p/8/8/7P/PP3PP1/2R3K1 w - - 0 1`, Zug Tc7.

```
Dein Gedanke: Türme gehören auf offene Linien und auf die siebte Reihe. Das gilt, wenn der Turm dort eindringen oder Ziele angreifen kann und keine dringendere Aufgabe wartet, aber nicht, wenn der Turm dort verloren geht oder an anderer Stelle dringend gebraucht wird. Hier ist Rc7 gut: Der Turm steht auf der siebten Reihe.
```

**Tausch in den Randbauern** (ft3, gilt nicht): `3rk3/8/8/8/8/8/P7/K2R4 w - - 0 1`, Zug Txd8+.

```
Dein Gedanke: Mit mehr Material lohnt sich oft ein Figurentausch. Das gilt, wenn nach dem Tausch der Vorsprung bleibt und das Endspiel gewonnen ist, aber nicht, wenn der Gegner beim Tauschen Material zurückholt oder das Endspiel trotz Mehrmaterial nicht zu gewinnen ist. Hier entsteht nach Kxd8 König und Bauer gegen König, ausgeglichen: Mit dem Randbauern erzwingst du hier keinen Gewinn.
```

**König und Bauer gegen König, verpasstes Schlüsselfeld** (kpk3, gilt nicht): `k7/8/2K5/8/1P6/8/8/8 w - - 0 1`, Zug Kd5.

```
Dein Gedanke: König und Bauer gegen König gewinnt oft mit einem aktiven König. Das gilt, wenn dein König ein Schlüsselfeld erreicht oder der Bauer allein durchläuft, aber nicht, wenn der andere König den Bauern aufhält oder gegen einen Randbauern die Umwandlungsecke erreicht. Hier entsteht König und Bauer gegen König, ausgeglichen: Der andere König hält den Bauern bei bester Verteidigung auf.
```

**Lucena-Stellung** (tm1, gilt): `1K6/1P2k3/8/8/3R4/8/r7/8 w - - 0 1`, Zug Kc7.

```
Dein Gedanke: Ein Mehrbauer kann im Turmendspiel gewinnen. Das gilt, wenn du die Umwandlung erzwingst, etwa mit einer Turmbrücke in der Lucena-Stellung, aber nicht, wenn der Gegner eine Remisstellung hält, etwa die Philidor-Stellung. Hier entsteht ein Turmendspiel, für dich gewonnen: Nach der Rechnung kannst du den Mehrbauern verwerten.
```

## Daten (`faustregeln-wert.json`, `tools/faustregeln.mjs`)

- `gegenlesen`: unabhängige GL.5-Kontrolle aller 48 Beispiele, vor und nach dem Zug auf Tiefe 26 mit MultiPV 1. Neu rechnen: `STOCKFISH=$HOME/.local/bin/stockfish node tools/faustregeln.mjs --gegenlesen`. Jede Zugfolge und jede Einordnung wird in `tests/faustregeln-gl.test.mjs` geprüft.
- `kpk`: Auswahl der 200 Stellungen (fest vor der Rechnung) und je `[fen, cp, tiefe]` von nativem Stockfish.
- `anwendung`: je Fall (Pflichtfall, `dc5` aus FR.5 und die 48 Beispiele) alle Stellungen, nach denen `anwendung()` fragt, mit allen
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
  rot; dann im selben Zug `--anwendung --nur` mit allen 50 Fällen neu einfrieren.
- **Alle teuren Zug-Regel-Fälle laufen über den Vorrang.** Die zwölf Beispiele, in denen ein Zug gegen eine Warnung
  verstößt oder einen Rat teuer befolgt, verlieren Material; dort ist `text` nur der Satz zur Kontrolle. Kein Beispiel
  zeigt einen teuren Regelsatz ohne Taktik. In sr1, sr2, sc1 und sc2 hängt die Figur einfach; Satz drei in `saetze`
  nennt dann einen Grund („nur 4 Felder“, „nichts gewonnen“), der nicht der eigentliche Verlust ist.
- **Pflichtfall, von GL.5 geprüft**: „Der Vorsprung bleibt“ beschreibt die Materialbilanz unmittelbar nach Txd8+ Kxd8. Die Abwicklung endet vor dem stillen Schach Dh4+; der Satz garantiert nicht, dass der Mehrbauer später erhalten bleibt. PLAN 16 nennt Dh4+ und Dxh7. Beide Wege widerlegen einen sicheren Endspielgewinn. Der Verweis `sechste` beim Tausch in ein Damenendspiel passt schwach; mit Vorrang wäre die Blickschule das natürlichere Weiterüben (Entscheidung in BE.17).
- **`RAND_FELDER`** steht in `K`, wird aber von keinem Rechenweg benutzt: Ob ein Springer am Rand schlecht steht,
  entscheidet der Abstand zum besten Zug.

## GL.5: Gegenlesen des Katalogs

Alle zwölf Regeln und ihre Bedingungen sind gegengelesen. Absolute Tauschregeln sind jetzt Empfehlungen. Ein König vor dem Bauern, ein Randbauer, ein abgeschnittener König oder ein Angriff auf einen Turm entscheiden für sich allein kein Endspiel oder Zugurteil. Die Bedingungen nennen die nötige konkrete Prüfung. Beim offenen König muss eine haltbare Schachfolge vorhanden sein; fehlende Schutzbauern beweisen sie nicht. Gute Rochaden und Schachs werden nur als nahe am besten Zug beschrieben, ohne aus dem Bewertungsabstand Königssicherheit oder Materialgewinn abzuleiten. Bei Randbauern wird keine bestimmte Königsroute behauptet; beim Springer werden geometrische Angriffsfelder als Obergrenze genannt, keine legalen Züge gezählt.

Der KPK-Grund `opposition` ist ein Sammelschlüssel. Im Beispiel kpk3 stehen die Könige nach Kd5 auf a8 und d5; aktuelle Opposition liegt nicht vor. Der Satz behauptet deshalb nur, dass der Verteidiger den Bauern bei bester Verteidigung aufhält. Der Randbauer in kpk2 gewinnt trotz weit zurückstehendem eigenem König, weil der andere König zu weit weg ist.

Die Grenzen der Prüfung bleiben sichtbar: Eine Enginebewertung ist außerhalb von KPK kein mathematischer Gewinnbeweis. Die Schlüssel `lucena` und `philidor` werden nur anhand der ungefähren Königslage ausgewählt. Ihre Sätze behaupten keine erkannte Grundstellung oder abgeschnittenen König. Taktische Widerlegungen haben weiterhin Vorrang; ein teurer Springerzug wird nicht allein durch die Zahl erreichbarer Felder erklärt. SAN bleibt in den Daten englisch und wird bei der Anzeige durch `de()` übersetzt. Neue Texte benötigen vor der Sprachausgabe passende Clips.
