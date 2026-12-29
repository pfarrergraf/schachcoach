# Zeigen: jede Erklärung auch auf dem Brett

Die Schicht `zeigen.js` (PLAN.md, Abschnitt 18) zerlegt jeden Coach-Text in Sätze und zeigt je Satz Felder, Figuren,
Beziehungen als Pfeile und genannte Züge auf dem Brett. Grundsatz: nichts Falsches zeigen. Ein Zug erscheint nur, wenn er
regelgerecht und eindeutig ist, ein Pfeil nur, wenn die Beziehung am Brett besteht; sonst bleibt höchstens das Feld markiert.
Regeln, Grenzen und Hinweise für neue Texte folgen mit ZG.7.

## Tempo und Vorspulen (ZG.8)

Eine Leiste über dem Text, in allen geführten Abläufen dieselbe (Lektion, „Zeig mir“, Kofferpacken, Sparring, Musterkarten,
Fehlerkarte, Taktik-Folge, Blickschule). Sie erscheint, solange eine Erklärung läuft: ein Ablauf wartet in `pause()`, eine
Vorführung läuft oder ist angehalten. Sie sitzt an einer Stelle: Alle Abläufe warten nur über `pause()`/`still()` (die Module
`baum.js` und `kette.js` bekommen `pause` aus `app.js`), jede Vorführung kommt aus `say()`. Ein Test prüft je Ablauf, dass er
keine eigene Uhr hat.

- **Überspringen** beendet Stimme und Vorführung sofort und lässt den Ablauf ohne Warten bis zum nächsten Schritt des
  Lernenden laufen (nächster Zug oder nächster Knopf). Die Texte dazwischen erscheinen, aber still und ohne Vorführung; der
  Aufgabenkasten spricht weiter. Stand der Übung und Wertung bleiben unberührt, es entfallen nur Wartezeiten, Stimme und Bilder.
  Es gilt nur in der laufenden Übung.
- **Zurück / Vor** gehen satzweise durch die laufende Vorführung (Vor: nächster Satz, am Ende fertig; Zurück: Anfang des Satzes,
  steht sie dort schon, der vorige). Die Stimme verstummt dabei, weil sie nicht mitspringen kann. Läuft keine Vorführung,
  beendet Vor die laufende Wartezeit, und Zurück zeigt den letzten Satz der zuletzt gezeigten Erklärung noch einmal.
- **Pause** hält Vorführung und Ablauf an, Weiter setzt beide fort. Die Stimme verstummt, weil `voice.js` nicht anhalten kann
  (Verdrahtung beim Integrator gemeldet); danach läuft die Vorführung still im Tempo weiter.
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
  Rette, Behalte meinen die eigene Figur. Greif, Jag, Frag, Vertreib, Fessel, Triff meinen die gegnerische. Nimm, Schlag und
  „hol dir“ oder „hol … zurück“ meinen die gegnerische, die man schlagen kann. „mit dem …“ ist das Werkzeug (eigen), „gegen
  die …“ das Ziel (gegnerisch, nicht beim Tausch „den Läufer gegen den Springer“).
- Unter zwei gleichen entscheidet nur eine Beziehung, die am Brett stimmt: angegriffen, gibt Schach, kann geschlagen werden;
  nennt der Satz ein Ziel („Entwickle den Springer nach f3.“), die Figur, die dort steht oder hinkann.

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
(„Der König ist noch in der Mitte. Was jetzt?“), Mehrzahl („Die Damen stehen sich gegenüber.“), die übrigen Tipps und
Kofferpacken.

<!-- ohne:anfang -->
Stand 2026-12-29, `node tools/zeigen-abdeckung.mjs --ohne`: 308 offene Texte, 153 bewusst nicht gezeigt.

| Übungsform | offen | bewusst nicht gezeigt | Beispiele (offen) |
|---|--:|--:|---|
| Lektion | 281 | 149 | „Ein Doppelschritt vor dem König.“ „Greif den Läufer an.“ „Genauso gut. Die Dame kommt dann einen Zug später.“ |
| Warum | 0 | 0 | – |
| Kofferpacken | 27 | 0 | „Die Dame verhindert die schwarze Rochade.“ „Dein König steht in der Mitte unsicher; die lange Rochade bringt ihn weg und den Turm auf die d-Linie.“ „Du öffnest die h-Linie für deinen Turm.“ |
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

Offen für ZG.5: Die App zeigt die Kofferpacken-Fragen (`warumFrage` in `kette.js`) zur Stellung des Bretts, also nach Zug n;
die Messung nimmt die Stellung vor dem Zug, nach dem die Frage fragt („Du spielst 8…e5“). Bis `warumFrage` diese Stellung an
`say()` übergibt, sieht man dort weniger als hier gemessen. Ebenso beziehen sich Schluss und Idee einer Lektion oft auf Züge der
ganzen Linie („Nach 5.0-0 Lc5 6.e5 …“), die in der Stellung des Schlusses oder der Grundstellung nicht spielbar sind.

<!-- abdeckung:anfang -->
Stand 2026-12-29, `node tools/zeigen-abdeckung.mjs`: 13961 Texte, 22798 Sätze.

- **Sätze mit Feld oder Zug, die etwas zeigen: 100,0 %** (9792 von 9793; Ziel ≥ 90 %).
- Vollständig gezeigt (jeder genannte Zug gespielt oder als „steht schon“ markiert, jede Beziehung als Pfeil, jede Umschreibung als Zug): 68,9 % (6750 von 9793).
- Verstöße (Zug nicht regelgerecht, Pfeil stimmt nicht am Brett): 0.

| Übungsform | Sätze | mit Feld/Zug | zeigen etwas | vollständig |
|---|--:|--:|--:|--:|
| Lektion | 15930 | 6275 | 100,0 % | 75,9 % |
| Warum | 441 | 294 | 100,0 % | 54,8 % |
| Kofferpacken | 2972 | 2020 | 100,0 % | 50,1 % |
| Repertoire | 698 | 325 | 100,0 % | 64,6 % |
| Musterkarten | 43 | 31 | 100,0 % | 64,5 % |
| Begleiter | 525 | 407 | 100,0 % | 73,5 % |
| Blickschule | 1780 | 267 | 100,0 % | 80,1 % |
| Widerlegung | 409 | 174 | 100,0 % | 42,5 % |

Häufigste nicht aufgelöste Wendungen (□ = Feld, ZUG = Zug, N = Zahl; Teilsatz um die Stelle):

| n | Wendung | Beispiel |
|--:|---|---|
| 167 | Zug: ZUG | Merke dir den Plan, nicht nur die Züge: Sbd2, Sf1, Sg3, dann d4 im richtigen Moment. |
| 26 | Zug: ...□ | Der Läufer g5 gegen ...h6, ...g5, ...h5 gehört nur ins Repertoire, wenn du dein Spiel auf den Königsflügel gründen willst. |
| 19 | Zug: ZUG und ZUG | Läufer f4 vor die Bauernkette, dann e3, c3, Sbd2 und Ld3. |
| 16 | Beziehung: Er greift den Bauern □ an | Er greift den Bauern b6 an. |
| 15 | Umschreibung: Er schlägt deinen Bauern auf □ | Er schlägt deinen Bauern auf e4. |
| 15 | Zug: ZUG oder ZUG | Dein Plan: Tc1, Lb5 oder Ld3, Rochade, dann den Keil mit b5 weiterschieben. |
| 14 | Beziehung: Er greift den Läufer □ an | Er greift den Läufer f4 an. |
| 14 | Beziehung: Mit □ greifst du □ an | Mit b3 greifst du c4 an. |
| 13 | Beziehung: Er deckt den Bauern □ | Er deckt den Bauern d5. |
| 13 | Umschreibung: Schwarz tauscht auf □ und öffnet sich die c-Linie | Schwarz tauscht auf d4 und öffnet sich die c-Linie. |
| 13 | Zug: □ und ZUG | Gegen 1...Sf6 2...c5 und ...Db6: der Springer nach b5. |
| 13 | Zug: ZUG ZUG N | Nach 5.0-0 Lc5 6.e5 entsteht der Max-Lange-Angriff. |
| 12 | Umschreibung: ZUG schlägt den Bauern auf □ | cxd4 schlägt den Bauern auf d4, besetzt das Zentrum und greift den Läufer auf c5 an. |
| 12 | Zug: □ □ N | Sie entsteht auch nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4. |
| 12 | Zug: ZUG und ...□ | Englund-Gambit: gegen ...d6, ...Lc5 und ...f6. |
| 11 | Beziehung: Er greift den Springer □ an | Er greift den Springer e5 an. |
| 11 | Umschreibung: Er schlägt deine Dame auf □ | Er schlägt deine Dame auf d7. |
| 11 | Zug: □ und ...□ | Fesselst du den Springer f6, spielt Schwarz oft ...h6 und ...g5. |
| 10 | Zug: ZUG und | Der Überfall auf c2: ...Lf5 und ...Sb4. |
| 9 | Beziehung: der □ deckt | Du drückst auf den Springer, der e5 deckt, sicherst deinen Läufer und baust mit c3 und d4 ein starkes Zentrum. |
| 9 | Beziehung: Der Bauer □ greift □ an | Der Bauer e5 greift f6 an, …Sf6 verliert also eine Figur. |
| 9 | Zug: ...□ und | Spielt er gegen dein London ...Sf6, ...c5 und ...Db6, deckst du b2 nicht. |
| 9 | Zug: dann ...□ | Gegen Italienisch: ruhig stehen, dann ...d5. |
| 9 | Zug: den dein Läufer seit ZUG nicht mehr deckt | Die Dame b6 greift den Bauern b2 an, den dein Läufer seit Lf4 nicht mehr deckt. |
| 9 | Zug: ZUG □ N | Nach 3.Sd2 Sf6 4.e5 Sfd7 5.Ld3 c5 6.c3 Sc6 7.Sgf3 gilt: Schwarz hat f6 als Hebel, du hast d4 zu halten. |
<!-- abdeckung:ende -->
