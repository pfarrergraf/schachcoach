# Zeigen: jede Erklärung auch auf dem Brett

Die Schicht `zeigen.js` (PLAN.md, Abschnitt 18) zerlegt jeden Coach-Text in Sätze und zeigt je Satz Felder, Figuren,
Beziehungen als Pfeile und genannte Züge auf dem Brett. Grundsatz: nichts Falsches zeigen. Ein Zug erscheint nur, wenn er
regelgerecht und eindeutig ist, ein Pfeil nur, wenn die Beziehung am Brett besteht; sonst bleibt höchstens das Feld markiert.

Inhalt: Regeln mit Beispielen (ZG.1), Vorführung und Einbau (ZG.2, ZG.3), was bewusst nicht gezeigt wird, Hinweise für neue
Texte (ZG.7), Tempo und Vorspulen (ZG.8), Kurzfassung (ZG.9), Kein Text ohne Brett (ZG.10), Abdeckung (ZG.4). Jede Regel hat
in `tests/zeigen.test.mjs` mindestens zwei Beispiele, die greifen, und zwei, die nicht greifen dürfen. Die Beispiele unten
stammen von dort.

## Regeln (ZG.1)

`schritte(text, fen, {seite, zugNr, letzter, ziel})` liefert je Satz `felder`, `figuren`, `pfeile`, `zuege`, `variante` und die
Stellung `fen`, in der der Satz beginnt. Jede Marke trägt ihre Zeichenstelle im Text (`at`) und die Zahl der Züge des Satzes,
nach denen sie gilt (`z`).

**Sätze.** Ein Satz endet an `.`, `!`, `?` oder `…`, gefolgt von einem Großbuchstaben, einer Zahl, einem Anführungszeichen, einer
Klammer oder einem Feld. Nicht nach Zugnummern („1. e4“, „10...a6“), nicht in Klammern und nicht nach Abkürzungen („z. B.“,
„bzw.“, „vgl.“). Ein Zeilenwechsel beendet den Satz und den Absatz.

**Züge in Notation.** Deutsch und englisch (S/N, L/B, T/R, D/Q), mit und ohne Zugnummer, mit „...“ oder „…“ für Schwarz, in
Klammern, Rochade als `0-0` oder `O-O`, Umwandlung, Schach- und Mattzeichen, Bewertungszeichen („!?“).

- greift: „1.e4 e5 2.Sf3“ in der Grundstellung; „Schwarz antwortet ...Sc6.“ nach 1.e4 e5 2.Sf3; „Weiß entwickelt sich
  (2.Sf3 Sc6).“; „Weiß spielt 4.0-0 und dann Lxf7+.“ in der Italienischen Partie; „4.Dxf7# ist matt.“
- nicht: „5.Sf3 kommt später.“ in der Grundstellung (die Zugnummer passt nicht); „Hier wäre Sf6 schön.“ mit Weiß am Zug; ein Zug,
  der in der Stellung nicht regelgerecht ist („Weiß spielt 0-0.“ in der Grundstellung).

**Nacktes Feld.** Ein Feld allein ist kein Zug, sondern eine Feldmarke: „e4 besetzt das Zentrum.“ markiert e4. Ein Bauernzug wird
es nur, wenn es ohne Wort dazwischen neben anderen Zügen steht: „1.d4 d5 2.c4“, „Nach 1.e4 e5 kommt Sf3.“

**Figur mit Feld.** „Springer c6“, „Dame auf d1“, „der Läufer f1“, Kurzform „den Sc6“: Marke auf der Figur, wenn sie dort steht.
„Der Springer e4 fehlt.“ (dort steht keiner) markiert nichts; „Der Läufer soll nach c4.“ ist eine Feldmarke, keine Figur.

**Beziehungen als Pfeil.** Nur wenn sie am Brett stimmen (`beziehung()`): die Figur wirkt auf das Feld (Linie frei, Bauer
schräg vorwärts), dazu je Art:

| Verb | Pfeil | Bedingung |
|---|---|---|
| hält, kontrolliert | blau | wirkt auf das Feld |
| deckt, schützt | grün | Feld leer oder eigene Figur |
| greift an, bedroht | rot | gegnerische Figur auf dem Feld |
| fesselt | violett | Langschrittler, gegnerische Figur, dahinter auf derselben Linie König oder wertvollere Figur |
| zielt auf | gelb | wirkt auf das Feld |

- greift: „Der Springer c6 hält e5 und d4.“ (zwei Pfeile); „Der Läufer c4 bedroht f7.“; „Der Läufer b5 fesselt den Springer c6.“
  nach 3...d6; „Qb3 greift den Bauern auf b7 an und deckt den Läufer auf c4.“ (zwei Pfeile, ein Subjekt).
- nicht: „Der Läufer c1 hält h6.“ in der Grundstellung (d2 steht im Weg); „Der Springer f3 greift e4 an.“ (eigener Bauer);
  „Der Läufer b5 fesselt den Springer c6.“ ohne d6 (dahinter steht nichts Wertvolleres auf der Linie).

**Subjekt der Beziehung.** Figur mit Feld, ein Zug („Lc4 greift f7 an.“), ein Pronomen nach einer genannten Figur („Der Springer
g1 ist stark. Er hält f3.“) oder nach einem Zug, der schon auf dem Brett steht („Sf6. Er greift e4 an.“). Ohne Feld zeigt
„Der Läufer greift f7 an.“ nichts, ebenso „Er hält f3.“ ohne Figur davor. Beginnt der Satz mit der Beziehung („Deckt e5.“), ist das Subjekt der letzte Zug oder die Figur des vorigen
Satzes, nicht in Fragen („Wer deckt e5?“). Verneinte Beziehungen („deckt e5 nicht mehr“, „Kein Läufer deckt b2.“) bekommen keinen
Pfeil. Ziel als Gattung („Er greift die Dame an.“, „Der Läufer b5 greift den Springer an.“) nur, wenn
genau eine Figur dieser Art die Beziehung erfüllt; „Der Springer f3 greift den Läufer an.“ ohne angegriffenen Läufer zeigt keinen
Pfeil.

**Umschreibungen als Zug.** Nur, wenn genau ein regelgerechter Zug passt:

- nimmt, schlägt: „Der Springer f3 nimmt den Bauern e5.“, „Schwarz schlägt auf e4.“; auch mit Pronomen („Nimmt der Läufer ihn,
  …“ nach „Der Springer c6 …“). Nicht, wenn zwei Figuren nehmen können („Schwarz nimmt auf d5.“ nach 1.e4 d5 2.exd5 Sf6 3.Sc3:
  Dame und Springer).
- tauscht auf: „Du tauschst auf c6.“ nach 3...a6 (nur der Läufer kann).
- zieht nach … (zurück): „Der Läufer zieht nach b3 zurück.“, „Du ziehst den Springer nach e2.“; nicht, wenn zwei Springer
  hinkönnen.
- rochiert: „Weiß rochiert.“, „Du rochierst kurz.“; nicht, wenn die Rochade nicht erlaubt ist oder „lang“ nicht geht.

**Zug steht schon auf dem Brett.** Ist ein genannter Zug der letzte Zug des Bretts, wird er nicht noch einmal gespielt, sondern
als „steht schon“ markiert: „Nach 10...a6 ist e5 frei.“ markiert a6. Steht er nicht auf dem Brett, wird er gespielt
(„Nach 3...a6 kommt Lxc6.“ vor a6: a6, dann Lxc6).

**Zugfolge.** Züge bauen auf der Stellung auf, die die vorigen Züge desselben Satzes und Absatzes ergeben: „Weiß spielt 1.e4.
Schwarz antwortet 1...e5.“ spielt beide. Ein neuer Absatz beginnt wieder in der echten Stellung. Scheitert ein Zug, fällt der
Rest seiner Folge weg.

**Varianten.** Als Variante gilt ein Satz mit Verb am Anfang und Komma („Nimmt der Läufer ihn, wird e5 frei.“), mit „Wenn“,
„Falls“, „Angenommen“, eine Frage („Nach 3...a6?“), Konjunktiv oder „kann“ („Würde Schwarz a6 spielen, folgt Lxc6.“). Ihre Züge
gelten nur im Satz, danach steht wieder die echte Stellung. Am Brett tragen sie das Kennzeichen „Variante“, im Text ist der Satz
abgesetzt. Keine Varianten: „Nach 10...a6 tauschst du auf d6.“, „Jetzt tauscht Weiß, dann kommt Sf3.“

**Plan einer Seite.** Eine Liste von Zügen derselben Seite, getrennt nur durch Komma, „und“, „dann“ („Danach folgen Sf3, Lc4 und
0-0.“): Die andere Seite setzt dazwischen aus, die Züge ab dem zweiten tragen das Kennzeichen Variante. „Sf3 oder Lc4“ zeigt nur
den ersten, denn „oder“ ist keine Folge.

**Drohung und Plan des Gegners.** „Jetzt droht ...a6.“, „Gegen ...Db6 brauchst du einen Plan.“: Der Zug des Gegners wird als
Variante gezeigt, auch wenn er nicht am Zug ist. Nicht, wenn der Zug schon steht oder nicht geht.
Beginnt ein Satz so (der erste Zug setzt eine Seite aus), ist er gedacht: Der nächste Satz beginnt wieder in der Stellung
davor. „Gegen ...c5 und ...Db6: der Angriff auf b2. Wer deckt b2?“ fragt in
der Stellung der Karte, nicht nach ...c5 und ...Db6; ebenso „Er droht ...Dxf2+. Wie wehrst du mit Tempo ab?“. Weiter in der
gedachten Stellung geht es nur, wenn der nächste Satz eine Figur auf einem Feld nennt, auf dem sie nur dort steht („Gegen ...Sc6:
die häufigste Antwort. Der Springer c6 steht seinem eigenen c-Bauern im Weg.“). Der Plan einer Seite nach einem echten Zug
(„Danach folgen Sf3 und Lc4. Der Läufer c4 greift f7 an.“) läuft ohnehin weiter.

**Ziele anderer Lektionen.** Ein Satz, der mit „In anderen Lektionen“ beginnt („In anderen Lektionen ist hier Sg5 oder d4 das
Ziel.“, so baut ihn der Zieltext im Kofferpacken), spricht von der Stellung der Karte, auch wenn der Satz davor einen Zug nennt
(Titel „Ziel: Zweispringer mit 4.d3: …“). Seine Züge sind Wahlen, keine Folge: nur ihr Zielfeld wird markiert (bei Rochade das
Feld des Königs), nichts wird gezogen. So bleibt der Satz auch bei ausstehendem Zug sichtbar, und keine Wahl wird vorgespielt.

**Aufzählung von Eröffnungen.** Nennt ein Satz mehrere Wahlen mit „gegen“ („Gegen 1.e4 spielst du Caro-Kann, gegen 1.d4 Slawisch,
gegen alles andere ...d5 und ...c6.“), ist ein Zug mit Nummer nach „gegen“ eine Wahl und wird nur als Feld markiert – sonst stünde
1.e4 d5 c6 am Brett. Mit nur einem „gegen“ („Gegen 3.Sd2 spielst du 3...c5.“) wird gezogen.

**Verworfener Zug.** „Sg5 war nicht gut.“ (auch „war schlecht“, „war ein Fehler“, „war falsch“) und „Statt Lc5 …“ mit dem Zug
direkt nach „Statt“ sind Varianten: Der Zug gilt nur im Satz. So steht die Frage der Fehlerkarte („Aus deiner Partie: Sg5 war
nicht gut. Was greift der Springer f6 an?“) in der Stellung vor dem Fehler und bleibt bei ausstehendem Zug sichtbar, statt mit
dem verdeckten Zug zu verschwinden. „Statt zu nehmen, …“ und „Statt nach e2 springt er …“ beschreiben den echten Zug und bleiben,
wie sie sind. Ebenso ein Satz, der mit dem Zug beginnt und sagt, dass er nicht geht („...d5 geht vorerst nicht.“, auch „geht noch
nicht“, „geht hier nicht“); „Nach 4.c3 geht ...d5 nicht mehr.“ beginnt nicht mit dem Zug und spielt 4.c3 weiter.

**Konditional nach Vorspann.** Das Verb am Satzanfang („Nimmt der Läufer ihn, …“) macht den Satz auch dann zur Variante, wenn ein
kurzer Vorspann ohne Komma mit Doppelpunkt davorsteht: „Noch eine Falle: Rochierst du jetzt, stürmt er über die h-Linie.“, „Merke:
Spielt Schwarz ...Lf5 vor ...e6, antwortest du mit cxd5 und Db3.“ Die Züge werden als Variante vorgeführt, und die Frage danach
(„Wie vertreibst du stattdessen den Läufer c5?“) steht wieder in der echten Stellung. „Merke: Jetzt tauscht Weiß, …“ bleibt
wie bisher (Füllwort am Anfang, siehe Liste in `istVariante()`).

**Bestimmte Figur ohne Feld** („Der Turm.“, „Sein König“, „Greif den Springer an.“, Tipp mit gesuchtem Zug): siehe
„Kein Text ohne Brett (ZG.10)“ unten.

## Vorführung und Einbau (ZG.2, ZG.3)

Jeder Text aus `say()` in `app.js` geht durch `zgText()`; einen zweiten Weg gibt es nicht. Die Stellung kommt vom Aufrufer
(`say(t, c, v, {fen})`), sonst ist es die des Bretts beim Erscheinen. `vorfuehrung()` in `zeigen.js` macht daraus Bilder
(`ablauf()`): je Satz ein Bild mit Marken, danach je Zug ein Bild mit sichtbarem letztem Zug, am Ende wieder die echte Stellung.

- Takt: ohne Ton etwa 62 ms je Zeichen, mindestens 1,8 s je Satz, 1,2 s je Zug. Mit Ton wechselt der Satz, wenn die Stimme beim
  nächsten ist. Bei „weniger Bewegung“ springen die Züge ohne Animation.
- Der laufende Satz ist im Text hervorgehoben. Sätze, Felder und Züge im Text sind antippbar und zeigen sich erneut; „Zeig es
  mir“ führt die ganze Erklärung noch einmal vor.
- Von selbst läuft sie nur bei freiem Brett: Einstellung „Erklärungen vorführen“ an, keine Uhr, die Übung zeigt keine eigenen
  Pfeile, Zeichen oder Hinweise, das Brett steht noch in der Stellung des Texts. Steht ein Zug aus, nur reine Marken (ZG.10).
- Während der Vorführung zeigt `board.js` nur Bilder: Stand der Übung, Zähler und Wertung bleiben unberührt. Ein erwarteter Zug,
  ein neuer Stand, Antippen des Bretts, jeder Knopf und `hush()` beenden sie.
- Steht ein Zug aus, fallen Züge der Seite am Zug aus dieser Stellung heraus, samt allem, was auf ihnen aufbaut (`verdeckt()`).
  Fragen und Tipps verraten so nichts.

## Bewusst nicht gezeigt

- **Verneinte Beziehungen**: „Der Springer c6 deckt e5 nicht mehr.“ Ein Pfeil sähe aus wie das Gegenteil.
- **Linien und Flügel**: „die h-Linie“, „am Damenflügel“. Eine Marke auf acht Feldern zeigt nichts Bestimmtes.
- **Zusammengesetzte Wörter und unbestimmte Figuren**: „Damentausch“, „Läuferpaar“, „gewinnt einen Springer“, „eine Figur“.
- **Mehrzahl**: „Die Damen stehen sich gegenüber.“, „Die Türme gehören zusammen.“
- **Mehrdeutige Umschreibungen**: „Schwarz nimmt auf d5.“, wenn zwei Figuren nehmen können. Lieber nichts als die falsche.
- **Züge, die in der Stellung des Texts nicht gehen**: „Nach 5.0-0 Lc5 6.e5 …“ im Schluss einer Lektion, wenn das Brett schon
  weiter ist. Das Feld bleibt markiert, gespielt wird nichts.
- **Lösungszüge, solange die Aufgabe offen ist**: In Frage und Tipp nimmt `verdeckt()` Züge der Seite am Zug heraus. Eine Frage,
  die einen eigenen künftigen Zug nennt („Welcher Turmzug bereitet ...e5 vor?“), zeigt deshalb weniger, als sie sagt.
- **Fragen mit doppelten Figuren** und **die Materialbilanz am Ende der Widerlegung**: siehe ZG.10 unten.
- **Figuren, die laut Satz weg sind** („Schwarz gewinnt die Dame.“, „Dein Springer ist weg.“).
- **Antwortknöpfe der Mehrfachwahl im Kofferpacken** (`o0`, `o1`, … in `linien.json`): Sie erscheinen als Knöpfe (`choose()`),
  nicht über `say()`, und keiner wird am Brett gezeigt. Vor der Wahl verriete ein Bild die richtige Antwort oder malte eine
  falsche Behauptung aufs Brett („Die Dame deckt den Läufer f4.“); nach der Wahl zeigt die Erklärung `w` das Richtige.

## Neue Texte schreiben (so, dass die Schicht sie zeigen kann)

1. **Figur mit Feld nennen**: „Der Springer c6 hält e5 und d4.“ statt „Der Springer hält das Zentrum.“ Kurzform „den Sc6“ geht
   auch.
2. **Beziehung mit einem der Verben** hält, kontrolliert, deckt, schützt, greift an, bedroht, fesselt, zielt auf, Subjekt vorn:
   „Der Läufer c4 zielt auf f7.“ Mehrere Ziele mit „und“ an dasselbe Subjekt: „hält e5 und d4“.
3. **Züge in Notation mit Nummer**: „Nach 10...a6“, „(11.Lxd6 Dxd6)“. Schwarze Züge mit „...“. Der erste Zug muss in der
   Stellung spielbar sein, auf die sich der Text bezieht. Gilt der Text für eine andere Stellung als die des Bretts, gibt der
   Aufrufer sie an `say()` mit (`{fen}`).
4. **Pläne als Liste derselben Seite**: „Sbd2, Sf1 und Sg3, dann d4.“ „oder“ trennt Alternativen; gezeigt wird nur die erste.
5. **Varianten erkennbar machen**: „Nimmt der Läufer ihn, …“, „Wenn …“, Frage, Konjunktiv. Dann spielt das Brett sie als
   Variante und kehrt zurück.
6. **Pronomen nur direkt nach der Figur oder dem Zug**, auf die sie sich beziehen: „Sf6. Er greift e4 an.“ Steht zwischen „er“
   Ohne Figur oder Zug davor zeigt „Er hält f3.“ nichts.
7. **Umschreibung nur, wenn sie eindeutig ist**: „Der Springer f3 nimmt den Bauern e5.“ statt „Schwarz nimmt auf d5.“ bei zwei
   möglichen Schlägern.
8. **Ohne Feld die Farbe nennen**: „dein Turm“, „sein König“, „der weiße Läufer“. Im Tipp die ziehende Figur im Nominativ oder mit
   „dein“, „mit dem …“, „Bring/Entwickle/Zieh den …“ (ZG.10).
9. **Keine Linien, Flügel, Mehrzahl oder zusammengesetzten Wörter**, wenn etwas gezeigt werden soll: „Der Turm d1 steht auf der
   offenen Linie.“ statt „Die Türme gehören auf die d-Linie.“
10. **Fragen verraten nichts**: Eine Frage nennt nicht den Zug, nach dem sie fragt. Felder, die der Lernende sehen soll, darf sie
    nennen („Wie deckst du e4?“).
11. **Prüfen**: `node tools/zeigen-abdeckung.mjs --ohne` listet Texte, die etwas nennen und nichts zeigen; `npm run check` meldet
    neue Fälle als Hinweis.

## Tempo und Vorspulen (ZG.8)

Eine feste Zeile unten im Daumenbereich (DL.2), in allen geführten Abläufen dieselbe (Lektion, „Zeig mir“, Kofferpacken, Sparring,
Musterkarten, Fehlerkarte, Taktik-Folge, Blickschule, Coach-Partie). Links stehen Ton (an/aus mit einem Tipp), Tempo und „Mehr“, dann die
Knöpfe des Ablaufs (eine rollbare Reihe), rechts der Hauptknopf (60 px hoch). Trägt der Ablauf einen Hauptknopf (`.p` in `#acts`), steht
er dort; sonst heißt er **Weiterspielen**, solange eine Erklärung läuft: ein Ablauf wartet in `pause()`, eine Vorführung läuft oder ist
angehalten (dann „Weiter“). Eine gesprochene Frage, während der Lernende dran ist, zählt nicht. Ist er dran (das Brett nimmt seinen Zug),
steht kein „Weiterspielen“ (DL.5: es verdeckte bei 390–412 px den Tipp); ein Tipp auf die eigene Figur (Tastatur: Enter oder Leertaste auf ihr) beendet die Erklärung. Ohne Aufgabe bleibt der Platz leer; kein
Knopf wechselt die Stelle. Passen die Knöpfe des Ablaufs nicht neben den Hauptplatz (Ende einer Lektion, Partie mit vier Knöpfen), stehen sie
als volle Reihe darüber; der Hauptknopf bleibt unten rechts (höchstens so breit, dass Ton, Tempo, Fragen und Mehr frei bleiben; sonst bricht er um), Ton, Tempo und Mehr bleiben auf ihrer Höhe (ihre Zeile ist immer 60 px hoch). Steht nur der Hauptknopf da, bricht seine Beschriftung um, die Zeile bleibt. Im Kinderzugang bleibt die Bühne wie vorher (Ton oben, Knopfzeile unten, keine
Werkzeugzeile); dort erscheint „Weiter“ nur, wenn die Erklärung beim Verlassen der App angehalten wurde, und ein Tipp auf eine eigene Figur beendet sie. **Mehr** öffnet darüber eine zweite Reihe mit Satz zurück, Pause, Satz vor, „Das kann ich schon“ und den
Ton-Einstellungen (Escape oder ein Tipp daneben schließt sie). Die Kopfzeile trägt auf der Bühne nur Zurück und Titel, darunter den
Fortschritt. Die Zeile ist so hoch wie die frühere Knopfzeile: Brett und Verlauf behalten ihre Größe. Sie sitzt an einer Stelle: Alle Abläufe warten nur über `pause()`/`still()` (die Module
`baum.js` und `kette.js` bekommen `pause` aus `app.js`), jede Vorführung kommt aus `say()`. Ein Test prüft je Ablauf, dass er
keine eigene Uhr hat.

- **Weiterspielen** (früher „Überspringen“) beendet Stimme und Vorführung sofort und lässt den Ablauf ohne Warten bis zum nächsten Schritt des
  Lernenden laufen (nächster Zug oder nächster Knopf). Die Texte dazwischen erscheinen, aber still und ohne Vorführung; der
  Aufgabenkasten spricht weiter. Stand der Übung und Wertung bleiben unberührt, es entfallen nur Wartezeiten, Stimme und Bilder.
  Es gilt nur in der laufenden Übung. Ist der Lernende schon dran, verstummt nur, was gerade läuft; die Erklärung nach seinem Zug
  kommt wie sonst. Denselben Weg nimmt ein Tipp auf eine eigene Figur während einer Erklärung; ist er dran, wählt der Tipp zugleich
  die Figur. In „Zeig mir“ und im Kursfilm hält ein Tipp aufs Brett nur das Bild an wie bisher.
- **Zurück / Vor** gehen satzweise durch die laufende Vorführung (Vor: nächster Satz, am Ende fertig; Zurück: Anfang des Satzes,
  steht sie dort schon, der vorige). Die Stimme verstummt dabei, weil sie nicht mitspringen kann. Läuft keine Vorführung,
  beendet Vor die laufende Wartezeit, und Zurück zeigt den letzten Satz der zuletzt gezeigten Erklärung noch einmal.
- **Pause** hält Vorführung und Ablauf an, Weiter setzt beide fort. Die Stimme verstummt, weil `voice.js` nicht anhalten kann
  (Verdrahtung beim Integrator gemeldet); danach läuft die Vorführung still im Tempo weiter.
- **Coach fragen** (Sprechblase neben Ton und Tempo, DL.3) steht in der Coach-Partie und in den Fallen-Runden vom Start bis zum
  Verlassen an derselben Stelle und ist nie gesperrt (DL.4). Er öffnet ein Blatt von unten, oben mit ganzen Sätzen zum letzten eigenen
  Zug, der steht (vor dem ersten Zug, während einer Antwort und im Abschluss steht dort nur „Fragen kannst du nach deinem nächsten Zug
  stellen.“): „Warum ist der Zug gut?“, „Was hätte der
  Gegner noch spielen können?“ (nur, wenn der Gegner vorher auch anders spielen konnte; jedes Mal die nächste andere Antwort), „Einen
  anderen Zug ausprobieren“, „Ab hier allein spielen“. Ein Satz schließt das Blatt, der Coach antwortet und kehrt zum Brett von jetzt
  zurück. Die Fragen gelten bis zum nächsten eigenen Zug. Die Partie läuft nach jedem Zug ohne „Weiter“ von selbst weiter (Lesezeit
  bzw. Stimme; Weiterspielen oder ein Tipp aufs Brett kürzt ab). Nur nach einem Fehler, bei dem der Coach den richtigen Zug zeigt
  („Warum ist der Zug gut?“), oder nach einem spielbaren Zug, der eine bessere Chance auslässt („Einen anderen Zug ausprobieren“),
  steht die Frage zusätzlich als einzelner Knopf im Verlauf, ohne Stimme, bis zum nächsten eigenen Zug. Wahl und Abwägung bleiben
  Entscheidungen mit eigenen Knöpfen. Ablauf: `coachpartie-lauf.js` (`spiele`, `ctx.fragen`, `ctx.vorschlag`), Knopf und Blatt: `app.js`
  (`fragen`, `fragenSheet`, `vorschlag`); ein verlassener Lauf meldet nichts mehr auf die neue Seite.
- **Wie viel der Coach redet** (DL.4, im Blatt „Coach fragen“, gemerkt in `S.rede`, gelesen bei jedem Zug über `ctx.rede`):
  *Ausführlich* wie bisher; *Kurz* sagt bei einem Zug, der einfach steht, nur den ersten Satz des Urteils („Das ist der Zug deines
  Repertoires.“), die Lesezeit wird entsprechend kürzer; *Nur bei Fehlern* sagt bei bestem oder gleich gutem Zug nichts, setzt ein
  Häkchen ans Zielfeld (`B.badge`, bis zum Gegnerzug) und spielt sofort weiter; die Fragen zu diesem Zug stehen trotzdem im Blatt.
  Ein spielbarer Zug bekommt dort wie bei „Kurz“ den ersten Satz und seinen Vorschlag. Fehler, ungenaue Züge, das Zeigen des richtigen
  Zugs, Abwägung und Wahl kommen immer ganz, Fallen-Notizen auch nach einem guten Zug. Gründe guter Züge zählen erst als bekannt
  (Kurzfassung bei Wiederholung), wenn sie ganz gesagt sind. Ohne `ctx.rede` (andere Läufe) bleibt alles ausführlich.
- **Daumen** rechts oder links (DL.4, im selben Blatt, `S.hand`, `body[data-hand-l]`, `zgHand` beim Laden): links ist die Leiste
  gespiegelt, Ton, Tempo, Fragen und Mehr stehen rechts, der Hauptknopf unten links; die übrigen Knöpfe in `#acts` behalten ihre
  Lesereihenfolge rechts neben ihm. `zgActs` misst den freien Platz dann links von Mehr. Kinderzugang unverändert.
- **Tempo** 1×, 1,5×, 2× als Schalter in der Leiste und als Einstellung unter „Ton“. Es gilt für die Stimme (Abspielrate in
  `voice.js`), für die Bilder der Vorführung und für die Wartezeiten der Abläufe. Ältere Werte (0,8×, 1,25×) gehen beim
  nächsten Schalten in die Reihe über.

## Kurzfassung für Bekanntes (ZG.9)

Jede Erklärung aus `say()` mit mehr als einem Satz ist ein Eintrag im Lernstand (`lernen.js`, Feld `zg`; gespeichert,
exportiert und importiert mit ihm, höchstens 500 Einträge). Der Schlüssel ist die Stellung (ohne Zugzähler) und der Wortlaut.
Aufgabenkasten und Statistik zählen nicht mit.

- Gezählt werden volle Anzeigen. Jede volle Anzeige wartet auf das Ergebnis der nächsten Antwort im Protokoll des Lernstands
  (Antwort richtig, Lektion ohne Fehler). Diese Antwort gehört zu allen Erklärungen, die seit der letzten Antwort in derselben
  Übung erschienen sind.
- Nach drei vollen Anzeigen und seither richtig gelöst erscheint nur der erste Satz, im Text, in der Stimme und in der
  Vorführung. Dazu kommt der Knopf **Ausführlich**: Er setzt den ganzen Text an dieselbe Stelle, spricht ihn und führt ihn vor.
  Das zählt als volle Anzeige.
- Nach einem Fehler erscheinen alle Erklärungen der Übung wieder vollständig, bis eine Antwort richtig ist. Das gilt auch für
  Erklärungen, die erst nach der Antwort kommen, etwa die Idee nach einer Taktikaufgabe.
- Ist der Rest nach dem ersten Satz kürzer als 25 Zeichen, bleibt der Text immer ganz. So bleibt von „Lxc6. Genau.“ nie nur
  der Zug übrig.
- Annahme: Die Stimme spricht den ersten Satz nur, wenn es für ihn allein einen Clip gibt. Sonst bleibt sie still, denn
  `voice.js` bildet keine Ersatzstimme.
- **Das kann ich schon** steht in der Leiste aus ZG.8, solange in der laufenden Übung eine solche Erklärung erschienen ist.
  Der Knopf setzt die zuletzt erschienene Erklärung auf „dreimal gezeigt und seither richtig gelöst“ (`bekannt` in
  `zeigen.js`). Ein Fehler danach macht sie wie jede andere wieder vollständig. Dann läuft der Ablauf weiter wie mit
  **Überspringen**, still und ohne Vorführung. Er hält bei der nächsten Erklärung, die noch nicht sitzt; sie erscheint voll,
  gesprochen und vorgeführt. Er hält auch beim nächsten Schritt des Lernenden (Zug oder Knopf). Andere Erklärungen und
  Antworten bucht er nicht, und den Stand der Übung ändert er nicht.

## Kein Text ohne Brett (ZG.10)

`node tools/zeigen-abdeckung.mjs --ohne` geht über dieselben Texte wie die Abdeckung (unten). Es listet je Übungsform die
Texte, die etwas auf dem Brett nennen und trotzdem nichts zeigen: kein Feld markiert, keine Figur, kein Pfeil, kein Zug.
Das ist dieselbe Bedingung, unter der `zgText()` in `app.js` weder Marken noch „Zeig es mir“ anbringt.

Fragen und Tipps erscheinen meist, während das Brett auf den Zug des Lernenden wartet. Damit auch dann zu sehen ist, was sie
nennen, läuft ihre Vorführung von selbst, wenn sie nur Marken in der echten Stellung zeigt (`nurMarken()` in `zeigen.js`): Felder,
Figuren, Pfeile, kein Zug. Die Bilder werden dazu beim Start mit der ausstehenden Eingabe berechnet (`verdeckt()`), ein
Lösungszug fällt also heraus; bleibt ein Zug übrig (etwa eine Drohung des Gegners), läuft sie nur auf Tippen. Der erste Tipp
aufs Brett oder die erste Taste beendet die Vorführung und zählt zugleich als Eingabe (Figur wählen, ziehen); kein Zug geht
verloren. Solange nur solche Marken stehen, gilt der Zug weiter als erwartet (`B.can`); erst ein Bild mit Zug oder aus einer
anderen Stellung sperrt das Brett. Uhr, eigene Zeichen der Übung und ein neuer Stand sperren wie bisher.
Das gilt auch für den Aufgabenkasten (die Frage einer Lektion steht dort): Er führt nur auf diesem Weg von selbst vor, also nur,
wenn beim Start ein Zug aussteht und reine Marken bleiben; ohne ausstehenden Zug bleibt er still (sonst liefe die Vorführung in
eine Zeitmessung oder zeigte eine Lösung, bevor das Brett sie verdecken kann). Ein Satz ohne gespielten Zug zeigt die echte
Stellung; das Kennzeichen „Variante“ steht dann nur im Text, nicht am Brett.

Geprüft (29.12., über alle 1957 Zugkarten im Kofferpacken, `Ln.zielText` bei ausstehendem Zug): Kein Zieltext spielt einen
eigenen Zug aus der Stellung der Karte vor, und Felder der Lösung werden nur markiert, wo der Text sie selbst nennt
(„Schottisch nach 4...Sxd4: deine Dame steht zentral“). Gefunden und behoben wurde dabei, dass ein Satz nach einer Drohung des
Gegners in der gedachten Stellung weiterlief, und dass bei der Fehlerkarte der verdeckte schlechte Zug die Frage mitnahm (siehe
„Drohung und Plan des Gegners“ und „Verworfener Zug“ oben). Vergleich alte gegen neue Fassung über alle `texte()` und Zieltexte
(Basis 6ec798a): 51 von 15 646 Texten ändern sich, meist nur die Stellung, in der ein Satz beginnt (Fragen wie „Wer deckt?“ jetzt
in der echten Stellung). Satzweise geprüft, wo eine Figur oder ein Pfeil wegfällt oder neue Züge dazukommen: 6 Sätze. Richtiger
sind „Nach 5.Sg3 Lg6 hält ...h6 …“ und „Nach e5 dxe5 dxe5 …“ (Züge jetzt regelgerecht in der echten Stellung), „Nach 1.d4 e5 spielt
…“ und „Du nimmst den Bauern …“ (Englund, Idee zur Grundstellung); gleichwertig „Gegen ...c5 nimmst du auf d5“ (Drohung jetzt
gezeigt). Schlechter: Idee „london-b2“, „… bekommst Tempo gegen die Dame“ markiert zur Grundstellung die Dame d8 statt der
gedachten auf b6 (zwei Sätze nach der Drohung; die Idee steht ohnehin zur Grundstellung). Ein Titel, der den Zug selbst nennt
(„Ziel: Zweispringer mit 4.d3: …“), bleibt verdeckt; der folgende Satz „In anderen Lektionen ist hier …“ fiel früher mit oder
verlor seine Züge, weil sie eigene Züge aus der Stellung der Karte sind (68 Zieltexte) – seit der Regel „Ziele anderer Lektionen“
zeigt er ihre Zielfelder (0 leer; über alle `texte()` und Zieltexte ändern sich nur diese 73 Sätze). In 8 Fragen der Lektionen nimmt ein verdeckter eigener Zug den nächsten Satz mit; meist zu Recht
(„Du möchtest Lh6 spielen. Was kann der Turm c4 dann auf c3 anrichten?“); „Noch eine Falle: Rochierst du jetzt, …“ und
„...d5 geht vorerst nicht.“ lösen seit den Regeln „Konditional nach Vorspann“ und „Verworfener Zug“ die Frage danach wieder auf
(über alle `texte()` und Zieltexte ändern sich 35 Sätze: diese 4 im Bild, 31 weitere Konditionale nach „Merke:“ o. ä. nur im
Kennzeichen Variante, ihre Züge bleiben dieselben).

Als genannt zählen:

- ein Feld, ein Zug oder eine Rochade, wie in der Abdeckung;
- eine bestimmte Figur mit Artikel oder Besitzwort: „den Turm“, „Sein König“, „deine Dame“, „der andere Springer“, „deinen
  e-Bauern“.

Nicht als genannt zählen:

- unbestimmte Figuren: „gewinnt einen Springer“, „eine Figur“, „etwa 3 Bauern schlechter“;
- zusammengesetzte Wörter: „Damentausch“, „Läuferpaar“;
- Linien: „die h-Linie“.

Bewusst nicht gezeigt, mit Grund in der Liste:

- **Materialbilanz am Ende der Widerlegung** („Schwarz gewinnt die Dame.“): Die Folge wurde gerade vorgeführt, und die Figur ist
  geschlagen.
- **Frage einer Lektion, die nur doppelte Figuren nennt** („Wohin mit dem Läufer?“, „Wie holst du den Bauern zurück?“, wenn zwei
  Bauern zu nehmen sind): Die Frage nennt kein Feld und keinen Zug, und jede genannte Figur steht in beiden Farben mindestens
  zweimal (ohne Linie wie „e-Bauer“). Welche gemeint ist, sagt erst der Zug des Lernenden. Eine Marke müsste raten oder die
  Antwort verraten. Aus demselben Grund bekommen Fragen nie `ziel`. Löst eine Beziehung im Satz die Figur auf (unten), zeigt das
  Brett sie, und die Ausnahme greift nicht. Das Werkzeug prüft die Bedingung an der Stellung (`ausnahme()` in
  `tools/zeigen-abdeckung.mjs`), nicht am Wortlaut. Tipps, Fragen anderer Übungsformen und Figuren, die in einer Farbe nur
  einmal stehen, fallen nicht darunter.

`npm run check` (`tools/check.mjs`) meldet jeden offenen Fall als Hinweis, der nicht in `tools/zeigen-ohne.json` steht. Ein
Fehler ist das nicht. Die Datei ist die vollständige Liste der bekannten offenen Fälle je Übungsform. Liste und Stand hier
schreibt `node tools/zeigen-abdeckung.mjs --ohne --schreiben` neu. Ziel in den geführten Abläufen: keine offenen Fälle.

Nicht erfasst sind Texte, die erst zur Laufzeit entstehen, nämlich Taktik-Folge, Fehlerkarte, Coach-Partie, Vertiefung,
Mattbilder, Endspiele und Sparring. Ebenso fehlen Texte, die nicht über `say()` laufen: die Zusammenfassungen am Ende
(`sumHTML`, `ernstHTML`) und die Zeile unter der Liste in `baum.js`. Für sie behauptet die Liste nichts.

Die Frage einer Lektion vor dem eigenen Zug ist keine Ausnahme mehr. Das Brett wartet dann auf den Zug des Lernenden, und
die App zeigt Frage und Tipp durch `verdeckt()`: Züge dieser Seite und alles, was auf ihnen aufbaut, fallen weg. Eine Marke auf
einer genannten Figur verrät nicht mehr als der Text. Das Werkzeug zählt Frage und Tipp deshalb ebenfalls verdeckt. Ein Tipp,
der den gesuchten Zug nennt, ist damit offen, so wie er in der App erscheint.

Bestimmte Figur ohne Feld (`zeigen.js`, ZG.10): „Der Turm.“, „Der a-Bauer.“, „Sein König steht in der Mitte.“, „Deine Dame“
bekommen eine Marke, wenn die Farbe feststeht und genau eine Figur dieser Art und Farbe passt. Die Farbe ergibt sich so:

- Aus dem Text: dein → eigene Seite; sein, ihr → Gegner (nicht, wenn Weiß oder Schwarz davor steht); weiße, schwarze.
- Im Nominativ („Der Springer ist am Ziel.“) die Figur des letzten Zugs, wenn sie von dieser Art ist und der Zug der eigene
  war. Im Tipp ist der letzte Zug der des Gegners. „Der Springer geht über den Rand.“ meint dort den eigenen Springer, nicht
  den, der gerade gezogen hat.
- Ein Satz nur aus der Figur („Der Turm.“) meint die eigene.

Fehlt die Farbe im Text, entscheidet die Beziehung im Satz (ZG.10, vierter Teil):

- Im Nominativ das, was der Satz über die Figur sagt: „Der Läufer ist angegriffen.“ (auch „wird bedroht“, „hängt“) meint die
  Figur, die die andere Farbe angreift; „Der Läufer gibt Schach.“ meint die Figur, die den König im Schach angreift.
- Sonst das letzte Verb vor der Figur im selben Teilsatz, wenn der Lernende handelt: Befehl am Satzanfang („Greif die Dame
  an.“), du-Form („Wie bringst du den König in Sicherheit?“) oder „Welcher Zug …“. Zwischen Verb und Figur stehen nur Füllwörter
  (du, dir, jetzt, erst, wieder, zugleich …). Bring, Zieh, Stell, Setz, Entwickle, Führ, Sichere, Aktiviere, Verbinde, Schaff,
  Rette, Behalte meinen die eigene Figur. Greif, Jag, Frag, Vertreib, Verjag, Fessel, Triff meinen die gegnerische. Nimm, Schlag und
  „hol dir“ oder „hol … zurück“ meinen die gegnerische, die man schlagen kann. „mit dem …“ ist das Werkzeug (eigen), „gegen
  die …“ das Ziel (gegnerisch, nicht beim Tausch „den Läufer gegen den Springer“).
- Unter zwei gleichen entscheidet nur eine Beziehung, die am Brett stimmt: angegriffen, gibt Schach, kann geschlagen werden;
  nennt der Satz ein Ziel („Entwickle den Springer nach f3.“), die Figur, die dort steht oder hinkann.
- Angriff durch den Zug (ZG.10, zwölfter Teil): Im Tipp der gesuchte Zug (`opt.ziel`), nach dem eigenen Zug dieser
  (`opt.letzter`, etwa bei „Auch gut: …“). Nach Greif, Jag, Frag, Vertreib, Verjag, Fessel, Triff („Greif den Läufer an.“,
  „Du vertreibst den Springer.“, „Ein Bauer greift die Dame an.“) oder vor „wird vertrieben“, „muss (wieder) ziehen“, „muss
  weichen“, „… zur Rede“ („Die Dame muss ziehen.“, „Du stellst den Läufer gleich zur Rede.“) bekommt die gegnerische Figur der Art
  die Marke, die die Figur dieses Zugs angreift, auch unter zwei gleichen. Das gilt nur, wenn es genau eine ist, nur in der
  Stellung, in der der Satz beginnt, und nicht nach „mit dem …“. Eine Frage hat keinen gesuchten Zug und bekommt so nichts.
- Schlagen im Tipp (ZG.10, dreizehnter Teil): Nach Nimm, Schlag, „Hol dir“ als Befehl oder du-Form („Nimm den Läufer.“, „Schlag
  den Bauern.“, „Nimm seinen Bauern.“, „Hol dir den Bauern.“) bekommt die Figur die Marke, die der gesuchte Zug schlägt, wenn Art,
  Farbe und Linie passen (en passant der Bauer neben dem Zielfeld). Das gilt auch, wenn der Satz den Zug selbst umschreibt
  (exf6 ist der einzige Zug, der einen Springer schlägt): `verdeckt()` nimmt den Zug, die Marke bleibt. Nicht bei „Sonst nimmt
  er …“, nicht bei „deinen …“, nicht in Mehrzahl („Tausche die Damen.“) und nicht, wenn der Satz sagt, dass die Figur weg ist.

Nichts bekommt eine Marke:

- wenn ein anderer handelt: „Holt Schwarz den Bauern mit der Dame zurück“, „Schlägt er mit dem Läufer zurück“, „Stellt er den
  König nach e2“ sind keine Befehle, und nur die du-Form auf -st zählt;
- direkt nach dem eigenen Schlagzug: „Kxf7. Du nimmst den Läufer.“ beschreibt den Zug, und der geschlagene Läufer ist weg;
- wenn das Ziel nicht erreichbar ist: „zieh den Springer nach b8 zurück“ in einer Stellung, in der der Springer auf f5 steht;
- in der Mehrzahl, bei „der zweite Springer“ und wenn der Satz sagt, dass die Figur weg ist (gewonnen, verloren, geopfert,
  gegeben). Nach „Schwarz gewinnt die Dame.“ steht nur noch die Dame des Gewinners, und sie wäre die falsche;
- bei „Der König ist noch in der Mitte.“: Der Satz sagt nichts, was sich am Brett prüfen lässt, und eine Vorgabe „eigene Figur“
  träfe bei „Der Läufer gibt Schach.“ die falsche.

Tipp mit gesuchtem Zug (ZG.10, dritter Teil): Der Tipp einer Lektion nennt die Figur oft nur mit Artikel, obwohl zwei
derselben Art und Farbe auf dem Brett stehen („Der Springer geht über den Rand.“). Die App gibt deshalb bei jedem Tipp (`x.h`), solange
das Brett auf den Zug wartet, den gesuchten Zug an `say()` (`{ziel}`): als Aufgabe ohne Frage, über den Knopf „Tipp“ und in der Partie mit Lektion („Wie ging
das?“). Über `zgBezug` und `vorfuehrung` erreicht er `schritte()` als `opt.ziel`. Nennt ein Satz in der Stellung des Tipps die
ziehende Figur, bekommt ihr Startfeld die Marke. Art und Linie müssen passen, die Rochade zählt als König. Als ziehend gilt die
Figur so:

- im Nominativ oder als bloßer Name am Satzanfang, nur im ersten Teilsatz: „Der Springer schlägt.“, „Der andere Läufer.“,
  „f-Bauer.“, „Jetzt darf der e-Bauer.“;
- nach dein… in jedem Teilsatz: „Die Dame steht ungedeckt, dein Springer hilft.“;
- als Werkzeug: „Mit dem Läufer.“, „Vorwärts mit dem e-Bauern.“;
- im Akkusativ nur nach Verben, die die eigene Figur bewegen: Bring, Entwickle, Zieh, Stell, Setz, Hol, Opfere, Führ.

Nach Greif, Jag, Frag oder Tausch markiert der gesuchte Zug nie die ziehende Figur: „Greif den Springer an.“ meint die gegnerische
Figur. Die bekommt ihre Marke nur über `bestimmt()`, wenn sie als einzige passt (Verb und Beziehung, oben). Ebenso
nichts nach einer Verneinung oder im Nebensatz: In „Nicht mit der Dame, sonst nimmt der Läufer sie.“ ist der Läufer der des
Gegners. Auch in der Mehrzahl („Tausche erst die Damen.“) und bei einer Farbe, die nicht die eigene ist, bleibt sie aus. Das Begleitwort
muss zum Geschlecht passen: Die Dame ist die einzige weibliche Figur. Umschreibt der Satz den Zug selbst („Der Bauer schlägt
den Springer.“), nimmt `verdeckt()` den Zug heraus, und die Marke bleibt.

Bewusste Entscheidung: Die erste Tippstufe wird damit zur zweiten („Diese Figur ist gefragt“). Der Text nennt die Figur schon,
und die Marke zeigt nur, welche von zweien gemeint ist. Die Zähler der Lektion (`h`, `clean`) bleiben unverändert. Fragen
(`x.q`) bekommen den Zug nie, denn bei „Und jetzt der Springer?“ verriete die Marke die Wahl. Das Werkzeug gibt den Zug genauso
mit (`texte()`: `ziel` nur bei Tipps). So sind 167 Tipp-Texte aufgelöst, alle von Hand geprüft.

Mit Verb und Beziehung bekommen 145 Texte eine neue oder zusätzliche Marke, alle von Hand geprüft. Die offenen Texte gehen von 521 auf
308 zurück, davon 149 durch die Ausnahme für Fragen mit doppelten Figuren. Offen bleiben Fragen, die einen eigenen künftigen Zug
nennen („Welcher Turmzug bereitet ...e5 vor?“: `verdeckt()` nimmt ihn heraus), Fragen zu König und Dame ohne prüfbare Beziehung
(„Der König ist noch in der Mitte. Was jetzt?“), Mehrzahl („Die Damen stehen sich gegenüber.“) und die übrigen Tipps. Die 25
Kofferpacken-Fälle waren alle Antwortknöpfe der Mehrfachwahl (Ausnahme „Antwortknopf der Mehrfachwahl“, siehe „Bewusst nicht
gezeigt“); keine Frage und keine Erklärung `w` im Kofferpacken ist offen.

<!-- ohne:anfang -->
Stand 2026-12-29, `node tools/zeigen-abdeckung.mjs --ohne`: 242 offene Texte, 178 bewusst nicht gezeigt.

| Übungsform | offen | bewusst nicht gezeigt | Beispiele (offen) |
|---|--:|--:|---|
| Lektion | 242 | 149 | „Ein Doppelschritt vor dem König.“ „Genauso gut. Die Dame kommt dann einen Zug später.“ „Der schwarzfeldrige Läufer.“ |
| Warum | 0 | 0 | – |
| Kofferpacken | 0 | 25 | – |
| Repertoire | 0 | 0 | – |
| Musterkarten | 0 | 0 | – |
| Begleiter | 0 | 0 | – |
| Blickschule | 0 | 0 | – |
| Widerlegung | 0 | 4 | – |
<!-- ohne:ende -->

## Abdeckung (ZG.4)

`tools/zeigen-abdeckung.mjs` läuft über alle festen Texte mit der Stellung, in der die App sie zeigt: Lektionen (Titel und
Idee, Frage, Tipp, Erklärung, Gegnerkommentar, Hinweise zu anderen Zügen, Schluss), `warum.json` (warum und nicht vor dem
Zug, Plan nach Zug und Antwort), Kofferpacken (Warum-Fragen aus `linien.json`, Stellung vor dem Zug, nach dem die Frage
fragt), Notizen und Musterkarten aus `repertoire.json`, `begleiter.json` (Gegnerplan, Pläne), alle Sätze der geführten
Blickschule und die festen Sätze der Widerlegung an den Beispielstellungen aus `widerlegung-wert.json`.
Gezählt werden Sätze, die ein Feld oder einen Zug nennen. „Zeigt etwas“: das Brett markiert, zieht oder zeichnet etwas.
„Vollständig“ ist strenger: jeder genannte Zug wird gespielt oder als „steht schon“ markiert, jede Beziehung bekommt einen
Pfeil (verneinte Beziehungen wie „deckt e5 nicht mehr“ bewusst nicht), jede Umschreibung („nimmt auf d4“) wird ein Zug.
`tests/zeigen-abdeckung.test.mjs` prüft über alle Texte: jeder Zug regelgerecht, jeder Pfeil stimmt (unabhängig über
chess.js), 0 Verstöße, in jeder Übungsform mindestens 90 % „zeigt etwas“.

Nachgeschärft nach der Liste (ZG.4, je Regel Tests in `tests/zeigen.test.mjs`): „er“ und Subjekt nach einem Zug, der schon
auf dem Brett steht („Sf6. Er greift e4 an.“, „Mit ...c5 greift Schwarz deinen Bauern d4 an.“); Satz, der mit der Beziehung
beginnt („Deckt e5.“, nicht bei Fragen); verneinte Beziehung ohne Pfeil; Plan einer Seite („Sf3, Lc4 und 0-0“, die andere
Seite setzt aus, Kennzeichen Variante); Drohung und Plan des Gegners („Jetzt droht ...a6.“, „Gegen ...Db6“); Figur in
Kurzform („den Sc6“); Ziel als Gattung, wenn genau eine Figur passt („Er greift die Dame an.“). Vorher: 61,7 % vollständig.
Aussagekräftig ist die Zahl „vollständig“; „zeigt etwas“ ist fast immer erfüllt, weil jedes genannte Feld eine Marke bekommt.
Im Kofferpacken zählen die Antwortknöpfe mit: Für sie misst die Abdeckung, was die Schicht zeigen könnte, nicht was die App zeigt
(Knöpfe zeigt sie nie, siehe „Bewusst nicht gezeigt“).

Seit ZG.5 stellt die App die Kofferpacken-Fragen (`warumFrage` in `kette.js`) in derselben Stellung, die die Messung nimmt
(`frageStellung`: vor dem Zug, den die Frage mit Nummer nennt, „Du spielst 8…e5“, sonst nach dem eigenen Zug n, mit dem Zug davor
als letztem Zug); nach „Weiter“ steht wieder das Ende des Blocks. Offen bleibt: Schluss und Idee einer Lektion beziehen sich oft auf Züge der
ganzen Linie („Nach 5.0-0 Lc5 6.e5 …“), die in der Stellung des Schlusses oder der Grundstellung nicht spielbar sind.

Folgen aus Daten (ZG.5, `folgeZeig` in `app.js`: Widerlegung, Taktik-Folge, deine und die beste Folge, „Zurück zur Folge“): Jeder
Schritt erscheint als Satz zum Zug über `say` in der Stellung vor dem Zug, ohne Pfeil davor. Die Schicht führt ihn vor wie jeden
Text (Marken und Pfeile des Satzes, dann der Zug; Tempo, Pause, Vor und Überspringen gelten), und `still(ms, pfeil)` wartet auf ihr
Ende, wenn sie genau diesen Zug spielt (`spieltZug`). Erst danach steht der Zug auf dem echten Brett. Spielt sie ihn nicht – nur auf
Tippen, oder der Satz nennt den Zug als nacktes Feld wie „h7 droht die Umwandlung“ –, zeigt das Brett wie bisher den Pfeil.

Dasselbe gilt für Folgen aus einer Zeile der Engine (`zeigZeile` in `app.js`): die stärkste Antwort beim Verwerten („Damit gibst du
den Vorteil her …“), die Antwort im Endspiel nach einem Zug daneben und die Folge nach „Stark!“ in der Falle des Tages. Früher liefen
diese Züge still über `show` ab, ohne Satz; jetzt bekommt jeder Zug seinen Grund als Satz („Dein Gegner: Td8 greift den Springer auf
d5 an.“), und den ersten Zug führt der Satz davor vor, wenn er ihn schon nennt (`zeile`). Damit die Schicht den Satz nach „Stark!“
richtig liest, steht das Brett vor ihm wieder auf der Stellung vor dem gefundenen Zug. `show` gibt es nicht mehr: auch `antwortZeig`
(„Stärkste Antwort deines Gegners: Sf6.“) nennt den Zug im Satz, die Schicht führt ihn vor, `still(850, p)` wartet darauf (sonst
850 ms Pfeil), danach steht er per `B.set` auf dem Brett, ohne zweites Ziehen.

Die Faustregel nach einer Folge (`faustSag` in `app.js`, gerufen von `faustFolge`, `faustNach`) kommt, wenn das Brett schon am Ende
der Widerlegung steht. Ihr dritter Satz nennt aber Züge aus einer anderen Stellung: die Abwicklung ab der Stellung nach dem eigenen Zug
(„Hier entsteht nach Txd8+ Kxd8 ein Damenendspiel …“) oder den eigenen Zug selbst („Hier kostet fxe5 … gegenüber Kxd7“). Darum bekommt
dieser Satz seine Stellung über `say(…, {fen})` mit: nach dem Zug bei Regeln zum Endspiel (mit oder ohne Abwicklung), sonst die Stellung davor; dort spielt die Schicht nur den eigenen Zug, nicht den besten dahinter. Die Schicht spielt
dann genau diese Züge und kehrt danach zum echten Brett zurück. Die Sätze 1 und 2 nennen keine Felder und bleiben ohne Stellung.

<!-- abdeckung:anfang -->
Stand 2026-12-29, `node tools/zeigen-abdeckung.mjs`: 13689 Texte, 22403 Sätze.

- **Sätze mit Feld oder Zug, die etwas zeigen: 100,0 %** (9537 von 9538; Ziel ≥ 90 %).
- Vollständig gezeigt (jeder genannte Zug gespielt oder als „steht schon“ markiert, jede Beziehung als Pfeil, jede Umschreibung als Zug): 69,3 % (6611 von 9538).
- Verstöße (Zug nicht regelgerecht, Pfeil stimmt nicht am Brett): 0.

| Übungsform | Sätze | mit Feld/Zug | zeigen etwas | vollständig |
|---|--:|--:|--:|--:|
| Lektion | 15930 | 6275 | 100,0 % | 75,8 % |
| Warum | 441 | 294 | 100,0 % | 54,8 % |
| Kofferpacken | 2579 | 1765 | 100,0 % | 49,5 % |
| Repertoire | 696 | 325 | 100,0 % | 64,6 % |
| Musterkarten | 43 | 31 | 100,0 % | 64,5 % |
| Begleiter | 525 | 407 | 100,0 % | 73,5 % |
| Blickschule | 1780 | 267 | 100,0 % | 80,1 % |
| Widerlegung | 409 | 174 | 100,0 % | 42,5 % |

Häufigste nicht aufgelöste Wendungen (□ = Feld, ZUG = Zug, N = Zahl; Teilsatz um die Stelle):

| n | Wendung | Beispiel |
|--:|---|---|
| 166 | Zug: ZUG | Merke dir den Plan, nicht nur die Züge: Sbd2, Sf1, Sg3, dann d4 im richtigen Moment. |
| 26 | Zug: ...□ | Der Läufer g5 gegen ...h6, ...g5, ...h5 gehört nur ins Repertoire, wenn du dein Spiel auf den Königsflügel gründen willst. |
| 19 | Zug: ZUG und ZUG | Läufer f4 vor die Bauernkette, dann e3, c3, Sbd2 und Ld3. |
| 15 | Umschreibung: Er schlägt deinen Bauern auf □ | Er schlägt deinen Bauern auf e4. |
| 15 | Zug: ZUG oder ZUG | Dein Plan: Tc1, Lb5 oder Ld3, Rochade, dann den Keil mit b5 weiterschieben. |
| 14 | Beziehung: Er greift den Bauern □ an | Er greift den Bauern d4 an, der den Bauern e5 stützt. |
| 14 | Beziehung: Mit □ greifst du □ an | Mit b3 greifst du c4 an. |
| 14 | Zug: ZUG ZUG N | Nach 5.0-0 Lc5 6.e5 entsteht der Max-Lange-Angriff. |
| 13 | Umschreibung: Schwarz tauscht auf □ und öffnet sich die c-Linie | Schwarz tauscht auf d4 und öffnet sich die c-Linie. |
| 12 | Beziehung: Er greift den Läufer □ an | Er greift den Läufer f4 an. |
| 12 | Umschreibung: ZUG schlägt den Bauern auf □ | cxd4 schlägt den Bauern auf d4, besetzt das Zentrum und greift den Läufer auf c5 an. |
| 12 | Zug: □ □ N | Sie entsteht auch nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4. |
| 12 | Zug: □ und ZUG | Gegen 1...Sf6 2...c5 und ...Db6: der Springer nach b5. |
| 12 | Zug: ZUG und ...□ | Englund-Gambit: gegen ...d6, ...Lc5 und ...f6. |
| 11 | Umschreibung: Er schlägt deine Dame auf □ | Er schlägt deine Dame auf d7. |
| 11 | Zug: □ und ...□ | Fesselst du den Springer f6, spielt Schwarz oft ...h6 und ...g5. |
| 10 | Beziehung: Er deckt den Bauern □ | Er deckt den Bauern d5. |
| 10 | Beziehung: Er greift den Springer □ an | Er greift den Springer e5 an. |
| 10 | Zug: ZUG und | Der Überfall auf c2: ...Lf5 und ...Sb4. |
| 9 | Beziehung: der □ deckt | Du drückst auf den Springer, der e5 deckt, sicherst deinen Läufer und baust mit c3 und d4 ein starkes Zentrum. |
| 9 | Zug: ...□ und | Spielt er gegen dein London ...Sf6, ...c5 und ...Db6, deckst du b2 nicht. |
| 9 | Zug: dann ...□ | Gegen Italienisch: ruhig stehen, dann ...d5. |
| 9 | Zug: den dein Läufer seit ZUG nicht mehr deckt | Die Dame b6 greift den Bauern b2 an, den dein Läufer seit Lf4 nicht mehr deckt. |
| 9 | Zug: ZUG □ N | Nach 3.Sd2 Sf6 4.e5 Sfd7 5.Ld3 c5 6.c3 Sc6 7.Sgf3 gilt: Schwarz hat f6 als Hebel, du hast d4 zu halten. |
| 8 | Beziehung: Du greifst □ an | Du greifst d5 an. |
<!-- abdeckung:ende -->
