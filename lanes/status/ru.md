# Spur RU – Status

Stand: 29. Dezember 2026 · Konto c1 (claude, opus) · Branch `ru`

## Fortschritt

RU.1 bis RU.7, RU.9, RU.10 und RU.11 fertig (10 von 11); offen RU.8 (`docs/unterschied.md`). Gate auf 59f008e grün:
`node --test tests/*.test.mjs` 1075 bestanden, 0 fehlgeschlagen, `node tools/check.mjs` in Ordnung (3 Hinweise).

## RU.1: Verwandte finden (`unterschied.js`, Commit 73aa53a)

- Nähe = .45 eigener Aufbau + .15 Gegner + .2 Bauernstruktur + .2 gemeinsamer Weg (je Jaccard bzw. Anteil),
  Schwellen `minEigen` .6, `minNaehe` .6; höchstens drei Verwandte, zuerst bis zu zwei Musterkarten mit Nähe ab .7,
  je Zug eine Verwandte. Begründung in `docs/unterschied.md`.
- Annahme: Vorgänger auf demselben Weg zählen als Verwandte (die Pyramide liegt im Pflichtfall sechs Halbzüge weiter
  vorn; der Satz „dein Läufer steht schon auf …“ aus dem Auftrag setzt das voraus).
- Pflichtfall „Springer e5 und f4“: Läuferopfer (…b6 statt …De7, e4 hier spielbar), Pyramide, dann Ld3 (Vorgänger).
- Abdeckung: alle 1 115 Weiß- und 1 235 Schwarz-Stellungen mit eigenem Zug haben Verwandte, über 90 % mit hier
  spielbarem Zug der Verwandten. Laufzeit beider Bäume rund 2 s. Gleicher Zug heißt gleiches Von- und Nach-Feld oder gleicher SAN-Text (Sbd2 und Sd2 sind derselbe Zug).

## RU.2: Gründe belegen (`tools/unterschied.mjs`, Commits 46a6c90, 693f310)

- `unterschied.json` (817 KB, Schlüssel EPD je Farbe): Merkmal- und jetzt-Bausteine, je Verwandte dortHier und hierDort.
  Sätze baut `gruende()` in `unterschied.js` zur Laufzeit aus festen Sätzen (`SATZ`). Format und Regeln in
  `docs/unterschied.md`, Abschnitt Gründe.
- `unterschied-wert.json` (2,2 MB, nur Werkzeug und Tests): 21 448 Stellungen, Stockfish nativ, Tiefe 18, eine Zeile.
  Lauf rund 20 Minuten mit 16 Prozessen, fortsetzbar (zweiter Lauf: 0 neu).
- Abdeckung (Stellungen mit eigenem Zug):

  | | Weiß | Schwarz |
  |---|---|---|
  | Stellungen | 1 115 | 1 235 |
  | Merkmal | 1 115 | 1 235 |
  | jetzt | 1 087 | 1 227 |
  | Verwandte | 1 115 | 1 235 |
  | dortHier (mindestens eine Verwandte) | 1 069 | 1 166 |
  | hierDort | 1 115 | 1 235 |
  | beide Gründe | 1 069 | 1 166 |
  | Merkmal, jetzt und beide Gründe | 1 043 | 1 158 |

  Über alle Paare: 3 897 „geht auch“, 5 809 mit Verlust (jede mit Folge), 1 899 „geht dort nicht“. Merkmal-Quellen: 13
  Musterkarten, 40 Notizen (`no.p`), 74 Gegnerpläne (`begleiter.json`), 789 Bausteine seines letzten Zugs, sonst sein
  letzter Zug als Satz. jetzt aus `warum.json`, wo die Stellung als Lektionszug steht (Bausteine neu geprüft), sonst
  `warum.js`-Bausteine.
- Annahmen: (1) Je Stellung nur eine Engine-Zeile; darum sagt kein Schritt einer Folge „erzwungen“ (das bräuchte jeden
  legalen Zug), die Folge folgt dem besten Zug. (2) dortHier `null` heißt: Der Zug der Verwandten ist hier nicht
  spielbar (keine Verwechslung möglich). (3) Gegnerpläne aus `begleiter.json` gibt es nur für Weiß (Londoner). (4) Merkmal
  verrät den Zug nicht: weder SAN (deutsch, englisch) noch Zielfeld; sonst Rückfall „Er hat gerade … geschlagen“ usw.
  (5) „Keine Person“ = kein Name (`NAMEN` aus `warum.js`); „er/sein“ für den Gegner wie in RU.1.
- RU.1-Laufzeittest misst jetzt CPU-Zeit der eigenen Arbeit und wiederholt einmal (Maschine mit Last 45 bis 50 lag sonst
  über 5 s); `verwandte()` prüft Legalität aus der Geometrie (gegen chess.js getestet).

## RU.3: Musterkarten (`baum.js` `musterLauf`, Commit 2ac0f22)

- Karte: Titel, Text und Falle als `say` (gesprochen, nicht mehr stumm in einer Box), Merkmal vor der Frage „Dein Zug.
  Welcher Zug setzt das Muster jetzt um?“ (entfällt, wenn es wörtlich im Kartentext steht). Nach jedem Zug: jetzt-Sätze,
  dann „So geht es weiter.“ und je Zug der Zugfolge ab dem zweiten ein Grund aus `warum.js` (ohne Grund „Dann kommt …“).
  Knöpfe „Zeig es“, „Unterschied zeigen“ (je einmal pro Karte), „Nächste Karte“/„Fertig“.
- Falscher Zug, in dieser Reihenfolge: (1) Zug einer Verwandten (gleiches Von-Nach-Feld, hier spielbar): „… ist der Zug
  aus einer ähnlichen Stellung.“ mit dortHier samt Folge, dann „Gesucht war …“; (2) sonst `ctx.erklaere`; (3) sonst die
  Folge aus `widerlegung.js` über `ctx.widerlege` (app.js, `wlFolge`) als „Es folgt …“ und Ergebnis.
- Annahme: Ein Zug, der hier auch geht (Daten „a“ oder in `ok`), zählt nicht als richtig, bekommt aber keinen Fehlerton:
  „… geht hier auch, das Muster ist aber …“.
- „Unterschied zeigen“: ein bis zwei Verwandte (Reihenfolge von `verwandte()`), Felder markiert (`Br.hint`), Unterschied
  aus Sicht der gezeigten Stellung (`unterschied(dort, hier)`), „Hier spielst du …“ mit Pfeil, Grund (hierDort in
  hier-Fassung: neue Sätze `hNicht`, `hWeg`, `hBesetzt`, `hGesperrt`), danach zurück zur Karte.
- Abdeckung: alle 16 Karten haben Gründe, der Kartenzug ist überall der Repertoire-Zug; 20 Verwechslungen mit Grund über die
  Karten (Rest „geht hier auch“).
- **Wichtig:** `unterschied.js` wird in `musterLauf` dynamisch geladen (`await import`). Statisch entsteht beim Laden der Ring
  begleiter.js → baum.js → unterschied.js → begleiter.js, und `warum.js` scheitert an `Bg.WERT` (17 Tests rot). Der Hinweis
  aus RU.2, der Ring sei harmlos, war falsch. Nicht auf statischen Import „aufräumen“.
- Neue ctx-Felder für `musterLauf`: `ru` (unterschied.json, app.js lädt sie vor der Karte mit `need`) und
  `widerlege(fen, san)` (in `ctxB`). Feste Sätze der Karte: `KARTE` in `unterschied.js` (für RU.6).

## RU.9: Buch und Engine (`kette.js` 5a, `baum.js` 3a, Commits 9f15560, b89d14d)

- **Daten.** `linien-wert.json` (Spur bt) lag am 29.12. nicht auf `main`. app.js lädt sie freiwillig (`lwert()`, 404 → `null`,
  nicht in `sw.js`). Format nach bt `docs/buch-und-engine.md`: `h[th]` = Bewertung und Tiefe am Buchende, `ez` am Linienende,
  Einstufung `k`. Werte einer Linie gelten nur, wenn `h.length` gleich der Zahl der Halbzüge ist (sonst veraltet → ignoriert).
- **Ohne bt-Daten** (heute): Buchende aus `th` (geprüft: `q.indexOf('S') == th` für alle Linien), Bewertung nur am
  **Linienende** (`e`, Tiefe `sf.tiefe` 18) und so benannt; je Zug nur Herkunft, bei eigenen Buchzügen „höchstens `v` schwächer
  als der beste Zug“. Sparring: `repertoire.json` (`e.q`, `e.v`, `e.ok`, Gegnerkante `a`, `b`, `c`, Tiefe 16).
- **Anzeige.** Kofferpacken: Zugliste des Blocks antippbar (erst nach dem Vorspielen; in der Prüfung erst auf dem
  Ergebnisbildschirm), Marke „Buch endet nach Zug n · …“, Satz zum Buchende statt „Danach schlägt die Engine…“ allein.
  Sparring: Buchende vor dem ersten eigenen Stockfish-Zug (Blase still, gesprochen über die Aufgabenzeile, weil BE.3 alle
  `say` im Sparring stumm verlangt), Zugliste der Partie am Ende antippbar. Mein Repertoire: „Buch und Engine je System“
  (Linien, Buchtiefe kürzeste/mittlere/längste, Bewertung), nur Systeme im Repertoire.
- **Gesprochen.** Text mit Zahlen sichtbar, gesprochen nur feste Sätze: `Kt.RU9_SAETZE` (28) plus die schon vertonten
  „Bis Zug n ist das Theorie.“ und „Danach schlägt die Engine den Zug vor: …“.
- Antippen schreibt in die Zeile `[data-zi]` und spricht über `ctx.ton` (keine Blase, sonst kürzt `say()` die Liste weg);
  die Blockliste ist nur antippbar, solange „Ich habe sie“ wartet. `tests/ru9.test.mjs` prüft die echte `linien-wert.json`,
  sobald sie auf main liegt (bis dahin übersprungen).
- Annahme: Bewertung je Zug „danach“ = Bewertung vor dem Zug minus Verlust `v` (Sicht des Ziehenden).

## RU.10: Nachbesserung Musterkarten (`baum.js` `musterLauf`, Commits 80bbfbb, 91a2999)

- (a) Jeder Satz nach dem Zug kommt nach `pause()` (löst den BE.8-Anker). (b) Frage verschwindet mit der Antwort. (c) Urteil mit Abstand
  (gleich gut, spielbar, ungenau, Fehler), was der Zug zulässt, Folge mit Spieler je Zug auf dem Brett (`ctx.urteile`). (d) Merkmal: 13 von 16
  Kartenstellungen hatten keins (es stand nur im Kartentext); jetzt nie aus dem Kartentext, alle 16 haben eins. (e) Einleitungssatz beim
  Vergleich, Folgen über drei Halbzüge werden gespielt.
- **Browserprüfung** (Playwright, headless Chromium, 390×844, Port 8977, Weiß → Muster-Karten, je Karte ein falscher Zug, dann
  „Unterschied zeigen“; nach jeder Änderung im Verlauf gemessen, ob die letzte Blase im sichtbaren Teil von `#talk` liegt):
  - vor 91a2999: 21 von 25 Sätzen ragten 13 px unter den Rand. Ursache: `say()` (app.js) rollt und hängt **danach** den Knopf
    „Zeig es mir“ an (Spur zg); die Blase wächst unter den Rand. Dazu schrumpft der Verlauf nach dem ersten Satz nach dem Zug um 50 px.
  - Behebung in `musterLauf`: nach jeder Ausgabe `scrollIntoView({block:'nearest'})` auf den neuesten Satz, dazu ein ResizeObserver auf
    `#talk` für die Dauer der Karte (meldet sich ab, sobald keine Musterkarte mehr im Verlauf steht).
  - danach (auch auf dem Merge-Stand eb70179): 25 von 25 und 15 von 15 Sätzen sichtbar; im Lauf mit „g3 geht hier auch …“ 22 Sätze,
    davon 1 Satz einen Frame lang vor dem Nachrollen gemessen (Messpunkt im requestAnimationFrame, vor dem ResizeObserver desselben
    Frames), 450 ms später sichtbar (scrollTop 142 → 192). Brett bleibt fest (oben 45 px, `main.scrollTop` 0 in allen Messpunkten).
    Die Frage ist nach der Antwort in keinem Messpunkt mehr zu sehen.
- Messskript: `tests/ru-sicht.mjs` (nicht im Gate).
- Allgemein (nicht nur Musterkarten) gilt der Befund überall, wo `say()` den Knopf anhängt: Vorschlag unter `wiring`.
- Beobachtung, nicht in RU: „Sa3 ist spielbar.“ und gleich danach „Sa3 kostet hier 1,0 Bauern.“ – die Stufe kommt aus
  `widerlegung.js` `urteilKurz` (nur lesen); 1,0 Bauern als „spielbar“ wirkt widersprüchlich.

## RU.4: Sparring, Kofferpacken, Zugkarten (Commits 228d703, 0e7b103, 47b85bd)

- `unterschied.js` (rein): `hilfe(D,B,fen,soll)` findet die Stellung über die EPD im Baum (Kofferpacken und Zugkarten kennen keinen Knoten)
  und liefert Merkmal, Verwandte und die Tipp-Stufen; `verwechslung(H,fen,san)` (Zug einer hier spielbaren Verwandten → Verwechslung,
  höchstens zwei Unterschiede, Grund `dortHier`, Folge; „geht hier auch“ als eigene Art); `kurzUnterschied(H)`; `kurzFaellig(stand,…)`
  (Merker im Lernstand `stand.ru = {d: Tag, s: [Farbe + EPD]}`). Feste Sätze in `UEBUNG` (6, drei mit `{zug}`).
- `baum.js` `ruHilfe(ctx,Ur,H,…)`: eine Oberfläche für alle drei Übungsformen (tipp, falsch, richtig, nah). Sparring nutzt sie direkt,
  `kette.js` `zugSpielen` über `ctx.ru`/`ctx.rb` (dynamischer Import, sonst Ladering), `app.js` `zugKarte` über `ruKarte` (mit `typeof`,
  weil te.test.mjs `zugKarte` losgelöst prüft). `unterschied.js` lädt app.js erst bei Bedarf (`ruHol`); scheitert der Import, bleibt alles
  wie bisher.
- Annahme zu (c): Eine Einstellung für kurze Erklärungen gibt es nicht (nur `S.help` für die Begleitung in der Partie). Der kurze
  Unterschied kommt darum immer, höchstens einmal je Stellung und Tag, ohne Bestätigung. Er hat zwei Sätze („Ähnliche Stellung, dort
  spielst du Sc3.“ + der Unterschied), weil der Unterschied allein ohne Bezug unverständlich wäre. Fast jede Stellung hat Verwandte:
  beim ersten Durchgang des Tages hält das Kofferpacken nach fast jedem eigenen Zug kurz an – im Browser beurteilen.
- Prüfung im Kofferpacken (`pruefen`) bleibt ohne Tipp und ohne Verwechslungssatz (die Prüfung ist bewusst „ohne Anzeige“).
- Tests: `tests/ru4.test.mjs` (11; je Übungsform, beide Farben, ohne Daten wie bisher).
- **Browserprüfung** (`tests/ru4-sicht.mjs`, Playwright, 390×844, Port 8977, Sparring Weiß, dreimal Tipp, dann eine Verwechslung):
  Tipp in Stufen erscheint (Merkmal, Figur, Pfeil); die Verwechslung kommt vollständig („Lf4 ist der Zug aus einer ähnlichen Stellung.“,
  „Sein Bauer steht auf c5 statt auf c6.“, „Lf4 kostet hier 1,2 Bauern.“, Folge mit Spieler, „Gesucht war d5“), alle RU.4-Sätze sichtbar.
  Unsichtbar bleiben 2 bis 5 von 15 bis 27 Sätzen, alle aus dem bestehenden Satz nach dem **richtigen** Zug („Richtig.“, „Sf3. Der Springer
  bewacht e5.“): 50 px unter dem Rand, bis der nächste Satz kommt. Das ist der allgemeine `say()`-Befund (wiring); ein ResizeObserver
  wie in `musterLauf` half hier nicht und ist wieder draußen. Die Vorführung der Spur zg („Überspringen“) hält das Sparring an, bis sie
  übersprungen ist. Kofferpacken und Zugkarte nicht im Browser geprüft (nur Attrappen-Tests); die Ladezeit vor der ersten Zugkarte
  (`ruKarte` lädt `unterschied.json`, 816 kB, und baut beide Bäume) ist nicht gemessen.
- Befund RU.2 (Daten): Das Merkmal der Grundstellung für Weiß ist „Mit e4 und ...e5 strebst du Italienisch an; …“ – der zweite Satz der
  Baumnotiz, weil der erste den Zug verrät. Er führt in die Irre (Repertoire-Zug ist d4). Besser `mStart`; beim nächsten Lauf von
  `tools/unterschied.mjs` Notizsätze ausschließen, die einen anderen eigenen Zug nennen.
- Offline: `unterschied.js` importiert `warum.js` (seit RU.3), `warum.js` steht nicht in `sw.js` und TE.10 verbietet es dort. Der
  Service Worker legt geladene Dateien ab; ganz offline ohne vorherigen Abruf fehlen Musterkarten und RU.4-Hilfe (die Übungen laufen ohne
  sie weiter). Entscheidung unter `wiring`.

## 29.12. · Merge main (c0d4f1ae65)

`git merge main` nach Merge-Notiz: Konflikt nur in `tests/te.test.mjs` (GRUND app.js), RU.4 +613 und zg-q1 +163 vereint (49870).
Spur-Gate grün (969 Tests, check.mjs in Ordnung). `ready` = c0d4f1ae65.

## 29.12. · Merge main (f34ee8834a)

`git merge main` nach Merge-Notiz: Konflikt nur in `tests/te.test.mjs`. main (811ca3d) ersetzt GRUND durch eine feste Obergrenze für den Kern
(KERN_MAX 200 kB, ändert nur der Integrator); Fassung von main übernommen, ru zieht dort nichts mehr nach. Spur-Gate grün (971 Tests,
check.mjs in Ordnung). `ready` = f34ee8834a.

## RU.11: Linien nach dem Gegnerzug benennen (`kette.js` 3a, Commits 8931050, 88ea2dd)

- `linienNamen(idx, sid)` / `linienName(idx, id)` → `{name, abzweig, ply, san, eigen, fen, figur, nach}`, im Index gemerkt. Abzweigzug =
  erster Halbzug nach dem längsten gemeinsamen Anfang mit einer anderen Linie des Systems (aus `z`, nicht aus `az`, damit eine neue
  `linien.json` von bt ohne Zutun passt). Satz am Brett mit chess.js (`zugSaetze`): Rochade, Tausch, Schlag, Schach, Angriff (nur auf
  höherwertige oder ungedeckte Ziele), Entwicklung, Bauer, sonst „stellt … nach“. Genaueste Form, die in 40 Zeichen passt, sonst Kurzform.
- Gleichstand im System: früherer Trennzug in Klammern („Springer nach c6 (über 1…Sf6)“) oder, wenn der Abzweigzug selbst trennt, „früh“
  („Er entwickelt früh den Läufer nach f5“); danach notfalls der Zug selbst. Heute: alle 103 Linien je System eindeutig, alle Gegnerzüge.
- Annahme: Kurzformen ohne „Er“ („Springer nach c6 (über 1…Sf6)“) sind als Titel in Ordnung, wenn die volle Form mit Klammer über 40
  Zeichen käme. Der Abzweig liegt nie in den Startzügen `vor` des Systems (System mit einer Linie: Fantasy „ab 3.f3“). Trennt sich eine Linie nur durch einen eigenen Zug (kommt heute nicht vor), steht nur die Kurzform.
- Oberfläche: Auswahl Titel = Name, klein darunter „ab 2…Lf5 · Rekord …“; Eröffnungsname nur noch als System-Überschrift. Lernen, Fehlerrunde,
  Prüfung und Ergebnis zeigen oben den Namen, darunter klein „System · ab …“ (`kopfHTML`). `a.name` (Kartentitel in `karte()`) unverändert.
- Gesprochen wird der Name noch nicht (Entscheidung in RU.6); Liste für die Vertonung: `RU11_NAMEN(daten)` (81 Sätze ohne Doppel, unter `wiring`).
- Tests `tests/ru11.test.mjs` (9): alle Systeme beider Farben, eindeutig, Länge, Wortschatz ohne Eigennamen, Abzweig trennt wirklich,
  Figur steht nach dem Zug dort, Angriff/Schlag/Schach/Entwicklung stimmen am Brett, Paare aus der Browserprüfung, Oberfläche (Attrappen).
- Gate: 983 Tests bestanden, `tools/check.mjs` in Ordnung (3 Hinweise). Nicht im Browser geprüft.
- Bewusst so: „ab …“ zeigt, wo die Linie eindeutig wird, nicht wo sie von ihrer Elternlinie abgeht (london-v5: „ab 3…Ld6“, nicht 2…e6).
- Kartentitel (`karte()`, `a.name`) und „Heute“ zeigen weiter den Eröffnungsnamen aus linien.json; bei Bedarf eigene Scheibe.

## RU.5: Zwillinge üben (`baum.js`, `unterschied.js`, `app.js`, Commits fefaf0f, feaf050)

- **Tabelle im Lernstand:** `stand.ru.p` neben dem Tagesmerker `d`/`s` aus RU.4 (den `kurzFaellig` täglich leert; `p` bleibt).
  Schlüssel `farbe|epd|epd` (sortiert), Eintrag `{f, a, b, n, t, u, s, m}`: Farbe, beide EPDs, Zahl der Verwechslungen, Tage mit
  fehlerfreiem Durchgang, letzter Durchgang, sicher, letzte Verwechslung. EPDs statt Knoten-IDs, weil sich die IDs mit jeder neuen
  `repertoire.json` ändern; zur Laufzeit über `knotenVon` aufgelöst, verschwundene Stellungen werden übersprungen. Höchstens 40 Paare.
- **Gemerkt** wird in `ruHilfe.falsch` (Sparring, Kofferpacken, Zugkarten) und auf den Musterkarten (`musterLauf`, `musterKette`
  liefert dafür die EPD der Verwandten), nur bei `art:'verwandte'`
  („geht hier auch“ ist keine Verwechslung). Die Zugkarten geben dafür jetzt `stand:LZ` an `ruHilfe`.
- **Sicher** nach drei fehlerfreien Durchgängen ohne Tipp an drei verschiedenen Tagen. **Annahme:** Ein Fehler im Durchgang oder eine
  neue Verwechslung irgendwo setzt die Tage zurück und öffnet ein sicheres Paar wieder (sonst zählte „sicher“ auch nach Rückfällen).
  Ein Durchgang mit Tipp zählt den Tag nicht, setzt aber nicht zurück.
- **Übung** `zwillingLauf`: zwei Stellungen (Trio, wenn ein weiteres offenes Paar eine der beiden teilt) in zufälliger Reihenfolge, je
  Zugfrage mit Tipp in Stufen und Verwechslung wie RU.4; danach „Der Unterschied:“ plus ein Satz (`unterschied`, das Wichtigste zuerst),
  „Jetzt beide Stellungen im Wechsel.“, beide Bretter zweimal im Wechsel mit markierten Feldern, beim ersten Mal „Hier spielst du …“.
  Jede Antwort ins Protokoll (`y:'zwilling'`, `kp:'eroeffnung'`, `id` `zw|farbe|epd`), der Durchgang in die Tabelle. Alle Sätze gesprochen.
- **Einstieg** in „Mein Repertoire“: Knopf „Ähnliche Stellungen unterscheiden“, Liste mit den eigenen offenen Paaren zuerst, sonst (oder
  dazu, bis vier) die Paare mit der größten Nähe. Die Kandidaten kommen nur aus den Stellungen der Musterkarten (rund 80 ms; über den
  ganzen Baum dauerten `gruende` 5,9 s bzw. 7,5 s), mit Zug der Verwandten hier spielbar und teurer: Weiß 3, Schwarz 15 Paare. Ein
  geübtes Kandidatenpaar kommt in die Tabelle (offen, bis es sicher ist).
- **Heute:** `zwHeuteItems` liest nur die Tabelle, ein offenes Paar, das heute noch nicht geübt wurde, ab 10 Minuten Budget. Kartenart
  `baum` mit `art:'zwilling'` (Kompetenz Eröffnung wie das Sparring; ein eigenes `typ` verlangt einen Eintrag in `kompetenz.js`,
  `tests/kompetenz.test.mjs`).
- Alle Leser von `y` im Protokoll sind abgesichert (`kp` hat Vorrang, sonst `try`), `stand.tg` wird in der App nicht nach Arten beschriftet.
- Tests `tests/ru5.test.mjs` (13). Im Browser noch nicht geprüft.

## RU.6: Hörbar (`unterschied.js`, `baum.js`, `tests/ru6.test.mjs`)

- **Form der Sätze:** Die Stimme (voice.js `segments`) setzt nur „Zug, dann fester Rest“ oder „fester Satz:“ + Zug zusammen; ein Zug in der
  Satzmitte bleibt stumm. Umgestellt: `Gesucht war: {zug}.`, `Gesucht ist: {zug}.`, `Hier/Dort spielst du: {zug}.`, `Ähnliche Stellung,
  dort spielst du: {zug}.`, `Dann kommt: {zug}.`, `Er spielt: {zug}.`, `Du spielst: {zug}.`, `{zug} lässt du damit zu.`,
  `{zug} war sein letzter Zug.`, `Sein letzter Zug: {zug} {teil}.`, `{zug} geht hier auch. Das Muster ist aber: {soll}.`
  `Es folgt {folge}.` (mehrere Züge in einem Satz) ist weg; die Folge zeigt das Brett mit Spieler je Zug (er wurde ohnehin nie gesagt).
- **Liste:** `Ur.RU6_SAETZE(D, R)` (D = unterschied.json, R = repertoire.json) = Bausteine aus `ru6Texte`: alle Vorlagen, die Abstände
  `kostet hier 0,3 … 9,9 Bauern` (Urteil der Engine, live), je Karte Text, Zugfolge mit Gründen und „Unterschied zeigen“, je Stellung
  Merkmal, jetzt, Unterschied in beide Richtungen (max 1 und 3), Verwechslung mit Grund, Ergebnis und erstem Zug der Folge (nur der wird
  mit Satz gesagt). Zerlegt wie die Stimme: Zug am Satzanfang ab, sonst ganzer Satz. Heute **3568 Bausteine, 174 326 Zeichen, ~30 s**.
  Davon 3520 neu gegenüber `tools/stimme.mjs` TEXTE (172 328 Zeichen). Zwillinge: alle 2227 möglichen Paare (Kandidaten und
  Verwechslungen) geprüft, jeder Unterschied-Satz steht in der Liste.
  Die meisten sind Unterschied-Sätze („Sein Bauer steht auf … statt auf …“) aus den Daten. Nach jeder neuen repertoire.json oder
  unterschied.json neu vertonen.
- **Nicht in der Liste (Annahme, eigene Schichten):** Widerlegung einer Engine-Folge auf der Musterkarte (`ctx.widerlege`, widerlegung.js)
  und `erklaere`. Sparring-Zeile `baum.js` 331 („Gut, aber …“, „Gesucht war … (Zug n)“) bleibt stumm: BE.3 verlangt stummes `say()` im
  Sparring, `tests/baum.test.mjs` prüft `/^say:Gesucht war /`.
- `zwillingWahl`: Kopfzeilen in `Ur.ZW` (keine/offen/neu); „Die Daten … nicht geladen.“ als `Bm.ZW_OHNE` (wird gesagt, wenn unterschied.js
  fehlt), in der Liste enthalten. `unterschied.js` importiert dafür `de` (explain.js) und `sentences`/`moveParts` (voice.js);
  Reinheitstest in `tests/unterschied.test.mjs` entsprechend erweitert.
- Test `tests/ru6.test.mjs` (5, ~22 s): Vorlagen ohne Zug in der Satzmitte; Liste eindeutig und jede Vorlage mit fünf Zugarten zerlegbar;
  Musterkarte (richtig, Urteil, „auch“, Verwechslung, „Unterschied zeigen“), Hilfe (Tipp, Verwechslung mit Folge, kurzer Unterschied,
  beide Farben), Zwillinge (falsch/richtig, Auswahl, ohne Daten): jeder `say`/`ask` mit Ton (drittes Argument nicht null) und aus Liste +
  Zugansagen zusammensetzbar. Gegentest: alte Vorlage `Hier spielst du {zug}.` fällt durch.

## 29.12. · Merge main (a16b219)

- Konfliktfrei; `tools/stimme.mjs` sammelt jetzt Ur.UEBUNG/ZW (Zeile 49) – wiring: durch RU6_SAETZE ersetzen. Gate grün (1055/0), check ok.

## RU.7 Teil 1: Liste der Ton-Lücken (`tools/ton-luecken.mjs`, `docs/ton-luecken.md`, `tests/ru7.test.mjs`)

- **Werkzeug:** liest `say`/`ask`/`innerHTML` mit ihren Argumenten aus `app.js`, `baum.js`, `kette.js`, `coachpartie-lauf.js`,
  `vertiefung-lauf.js`, `kapitel.js`, `varianten.js`, `folgen.js` (eigener kleiner Zerleger: Zeichenketten, Vorlagen, Klammern);
  Bildschirm aus der umgebenden Funktion (Tabelle `BILDSCHIRM`). Arten: stumm, bedingt stumm, nur HTML (ganzer Satz), ohne Sprechform
  (feste Teile fehlen in der Satzliste), zusammengesetzt (Daten oder Zahl mitten im Satz). Satzliste = `tools/stimme.mjs` TEXTE +
  `RU6_SAETZE` (noch nicht verdrahtet) + Zugansagen; Prüfung mit `voice.js segments` wie `tests/ru6.test.mjs`. Daten über
  `zeigen-abdeckung.mjs texte()` (Kofferpacken-Antworten ausgenommen, sie stehen auf Knöpfen). Lauf etwa 70 s.
- **Stand:** 106 Stellen im Quelltext, 50 offen, 56 mit Grund (Sparring BE.3, Zahl im Satz, Klasse stat, Fehlermeldung). Daten:
  Repertoire-Notizen 316 von 319 ohne Sprechform (in keiner Satzliste), Widerlegung 243 von 352 (Engine-Sätze mit Zahl und Zug in der
  Mitte); Lektion, Warum, Kofferpacken, Muster, Begleiter, Blickschule vollständig. Offen in eigenen Dateien: 12 (zugKarte 4,
  baumWahl/baumAnsehen 3, Sparring-ask 1 – BE.3 gilt nur für say –, kette.js 4).
- **Hinweis in `npm run check`:** über wiring (tools/check.mjs gehört nicht zur Spur, zuletzt zg). `neu(luecken(null), bekannt())`, nur
  statische Arten, 0,5 s. Bekannte Stellen als JSON-Block in `docs/ton-luecken.md` (Schlüssel Datei|Funktion|Art|Textanfang, ohne Zeile).
- `- [ ] RU.7` bleibt offen, bis die eigenen Stellen geschlossen sind (Teil 2).

## RU.7 Teil 2: eigene Ton-Lücken geschlossen (Commits 3faab03, 59f008e)

- **Geschlossen (12 von 12):** „Baum ansehen“ spricht die Aufgabenzeile und den Satz nach „Falle zeigen“; Zugkarte spricht die Zielzeile
  (Lektionstitel als Clip, Kofferpacken-Karten „Dein Zug.“, dazu der Satz für mehrdeutige Karten), „Das Ziel hier: Zug.“ steht als eigene
  Zeile (vorher mitten nach Datentext), „Spielbar.“/„Spielbar, Stockfish …“ als ganzer Satz vor „Das Repertoire nimmt hier: Zug.“
  (Anzeige unverändert, te.test TE.9), warum.json-Satz zum gespielten Zug ohne `null` (BE.23 hatte nur `n.s` geprüft). Fehlerrunde
  und Prüfung sprechen den Satz aus dem Kopf mit (drittes Argument von ask).
- **Satzliste:** neue feste Sätze in `kette.js` `TON` (15), über `RU9_SAETZE` schon in `tools/stimme.mjs` – kein neues wiring, nur neu
  vertonen. `tests/ru9.test.mjs` erlaubt jetzt „?“ und „:“ am Satzende.
- **Werkzeug:** Überschriften `<h1>`–`<h6>` (auch mit Tags darin) sind kein Fließtext (`ohneKopf`, wie die Doku schon sagte);
  „Satz je Wert fest“: Zahl im Satz gilt als gesprochen, wenn der Satz für 1 bis 20 vertont ist (`Noch einmal ab Zug 7.`, längste Linie
  20 Züge); `STELLEN` mit Grund (Bericht mit Zahlen in baumWahl, Modusbeschreibung in kettenWahl, Köpfe von Fehlerrunde und Prüfung).
- **Stand:** 97 Stellen, 38 offen (alle bei anderen Spuren oder dem Integrator), 59 mit Grund. Repertoire-Notizen (316) bleiben mit
  Grund: gut zwei Drittel nennen Züge mitten im Satz, der Rest Zahlen oder Namen – Vorschlag in der Liste.
- **Hinweis in `npm run check`** wirkt erst, wenn das wiring für `tools/check.mjs` (Teil 1) gemacht ist; bis dahin meldet nur das Werkzeug selbst.
- Grund im Kofferpacken-Menü gilt nur für die beiden bekannten Modustexte; ein neuer Satz dort bleibt offen. Test: längste Linie in `linien.json` ≤ 20 Züge (sonst `ZAHLEN` und `saetze.js alle()` verlängern).
- **Tests (`tests/ru7.test.mjs`, +3):** Werkzeugregeln am künstlichen Quelltext; im Repo keine offene Stelle der Spur ru (Satzliste von
  stimme.mjs, 4 s); jede Zugkarte des Katalogs kann Zielzeile und ok-Texte sprechen.

## RU.8: `docs/unterschied.md` (Commits 5cfa5bb, 089a7fe)

- Doku ergänzt um: API der RU.3- bis RU.6-Funktionen, Lernstand (`stand.ru.d/s/p`), Tabelle Konstanten (`MASS`, `GRUND` mit
  `FEHLER_CP`, `ZWILLING`, `NAME_MAX`, `LAGE_ENTSCHIEDEN_CP`), zehn Regeln für die Sätze, alle Vorlagen aus `SATZ`, `KARTE`,
  `UEBUNG`, `ZW` wörtlich, Listen für die Stimme (`RU6_SAETZE` 3 568, `RU9_SAETZE` 43, `RU11_NAMEN` 81), Abdeckung je System,
  Anleitung Neu berechnen (Engine-Lauf, `--texte`, `--abdeckung`, Tests, neu vertonen, Cache-Nummer durch den Integrator).
  Alte Merkmal-Beispiele an die RU.6-Fassung angeglichen.
- `tools/unterschied.mjs --abdeckung`: Tabelle je System aus dem vorhandenen `unterschied.json`, ohne Engine, schreibt nichts (2 s).
- Abdeckung (Stellungen mit eigenem Zug, „alle vier“ = Merkmal, jetzt, dortHier, hierDort):

  | Farbe | System | Stellungen | alle vier |
  |---|---|---:|---:|
  | Weiß | Londoner System | 487 | 459 |
  | Weiß | Italienisch | 627 | 583 |
  | Schwarz | Caro-Kann | 401 | 361 |
  | Schwarz | Slawisch | 306 | 294 |
  | Schwarz | Gegen Nebenzüge | 369 | 354 |
  | Schwarz | Beschleunigter Drache | 159 | 149 |

  (dazu die Grundstellung für Weiß). Die Zahlen gelten bis zur neuen `unterschied.json` der Spur bt.
- `tests/ru8.test.mjs` (4): Abschnitte der Abnahme, jede Konstante mit Wert in der Tabelle, jede Satzliste und jede Vorlage
  wörtlich, jedes System beider Farben in der Abdeckung.
- Browser (Rauchtest, `tests/ru4-sicht.mjs`, Port 8977, nach dem Merge von main): keine Seitenfehler, Tipp in Stufen und
  Verwechslung vollständig sichtbar; 6 von 32 Sätzen kurz unter dem Rand, alle nach dem **richtigen** Zug (bekannter
  `say()`-Befund, wiring). **Nicht** im Browser geprüft: Zwillinge durchspielen, Kofferpacken mit RU.11-Namen, erste Zugkarte,
  Ladezeit vor der ersten Zugkarte.

## Schlussprüfung im Browser (29.12., `tests/ru-zw-sicht.mjs`, 390×844, Port 8977)

- **Ähnliche Stellungen unterscheiden** (Mein Repertoire → Weiß): Liste nach 0,3 s, 3 Paare (Sbd2 · Db3, Sf3 · Sc3, Se5 · e4)
  mit Unterschied in einer Zeile. Erstes Paar durchgespielt: Frage richtig („Richtig.“), Frage absichtlich falsch („Gesucht
  war: Sbd2.“ mit „Weiter“), „Der Unterschied:“, Wechsel mit beiden „Hier spielst du: …“, Schluss „Noch nicht fehlerfrei. Das
  Paar kommt bald wieder.“ Keine Seitenfehler.
- **Befund und Behebung:** „Gesucht war: …“ blieb beim Messpunkt 450 ms 16 px unter dem Rand (in zwei Läufen): erscheint
  „Weiter“, schrumpft `#talk` um 50 px, und niemand rollt nach. `zwillingLauf` hält jetzt wie `musterLauf` (RU.10) den
  neuesten Satz per ResizeObserver im Bild (Kopf `data-zw`, abgemeldet am Ende). Danach 0 von 5 Sätzen unsichtbar. Das
  erste Bild nach einer Änderung zählt nicht (sanftes Rollen läuft noch; `ROH=1` zeigt alle Messungen).
- **Kofferpacken Weiß** (Italienisch und Evans-Gambit): Auswahl nach 0,1–0,3 s, 11 Linien, Namen eindeutig, längster 32
  Zeichen, jede mit Abzweig („ab 6…a5“). Kopf der Übung = Name der Auswahl, darunter „Italienisch · ab 6…a5“. Angetippter Zug
  der Liste zeigt Herkunft und Bewertung sichtbar (RU.9). Der Kopf ragt 10 px über `#talk` – nur der leere Rand der
  Info-Zeile, kein Inhalt.
- **Erster eigener Zug im Kofferpacken**: nach „Ich habe sie“ in 0,02–0,4 s, 1. e4 angenommen. Von der Wahl der Linie bis dahin
  7,5–7,9 s, davon 6,5 s der vorgespielte Block (10 Halbzüge × 650 ms, gewollt); Laden selbst unter 0,4 s. „Tipp“ in der
  **Grundstellung** markiert nur den Bauern e2 (alter Hinweis, dreimal gleich): `Ur.hilfe` gibt dort `null`, weil die
  Grundstellung keine Stellung von `stellungen(B)` ist. Betrifft nur den ersten Zug mit Weiß; ab 1…e5 gibt es die Stufen. Bewusst
  so gelassen (Änderung an `stellungen` verschöbe Zwillinge und Abdeckung kurz vor Schluss).
- **Zugkarte** („Wiederholung“ in der geführten Einheit; frischer Stand, eine Karte 3.Lc4 vor 20 Tagen über `lernen.js` verbucht):
  erscheint nach Musterblitz und Taktik, die ohne Antwort auslaufen (gut 2 min). Zielzeile sichtbar. Tipp in drei Stufen:
  „Sc6 war sein letzter Zug.“ → „Diese Figur zieht.“ (Feld markiert) → „Gesucht ist: Lc4.“; 3.Lc4 angenommen mit Warum und Plan.
  Während der Vorführung danach (Spur zg) ragt die letzte Blase unter den Rand – der bekannte `say()`-Befund (wiring), nicht
  in Dateien der Spur ru. Keine Seitenfehler in allen drei Teilen.

## Nächster Schritt

Spur fertig (`done: true`). Offen ist nur Verdrahtung des Integrators (Beiblatt `wiring`).
