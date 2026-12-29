# Spur RU – Status

Stand: 29. Dezember 2026, 06:30 · Konto c1 (claude, opus) · Branch `ru`

## Fortschritt

RU.1 bis RU.3, RU.9 und RU.10 fertig (5 von 11). main hereingeholt (eb70179, Konflikt in app.js: coach-Zweig und „Linien festigen“ von main,
`lwert()` von RU.9). TE.7: GRUND `app.js` um +301 Byte gzip nachgezogen (RU.9/RU.10, wie der Testkommentar verlangt). Gate auf eb70179 grün:
`node --test tests/*.test.mjs` 916 bestanden, 1 übersprungen, `node tools/check.mjs` in Ordnung (3 Hinweise). `ready` = 1f39d72 (dazu nur
`tests/ru-sicht.mjs`, das kein Gate-Schritt liest).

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

## Nächster Schritt

RU.4: Sparring, Kofferpacken und Zugkarten des Repertoires – Tipp in Stufen (Merkmal → Figur → Zug), Verwechslung nach falschem
Zug über `unterschied.js` (in baum.js nur dynamisch laden), kurzer Unterschied-Satz nach richtigem Zug. Was RU.10 für die Musterkarten
gelöst hat (Pause vor jedem Satz, neuester Satz im Bild, Urteil vor der Folge) gilt dort genauso. Einzelheiten im Beiblatt.
