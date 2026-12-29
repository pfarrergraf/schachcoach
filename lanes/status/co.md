# Spur CO – Coach-Partie: Eröffnungen flexibel üben statt Linien pauken

## Stand

- **CO.1 erledigt** (b0e1e1a, Nachtrag: Vergleich nur mit dem gemessenen Zug): `coachpartie.js` mit `urteil(fen, zug, {baum, wert, rechne, warum, unterschied})` → Stufe
  (`bester`, `gleich`, `spielbar`, `ungenau`, `fehler`), Rang, Abstand, bester Zug, Zug des Repertoires, Quelle,
  Autopilot, Folge (`widerlegung.js`), Gründe und Satz. Quellen: Baum (Zug und `ok`, ohne Rechnung), vorgerechnete Werte,
  Rechnung (MultiPV 3; Zug außerhalb der drei: Stellung danach gerechnet). Schwellen 10 / 40 / 150 cp, begründet in
  `docs/coachpartie.md`. Pflichtfall 1.d4 e5: dxe5 `bester` (Baum), 2.Lf4 `fehler` mit Autopilot („Gegen …d5, …Sf6 und
  …e6 ist Lf4 dein Zug, hier nicht.“) und Folge …exf4 („Schwarz gewinnt einen Läufer.“). 14 Tests mit echten
  Stockfish-Werten (Tiefe 16, `tests/coachpartie-faelle.mjs`, Aufnahme `tests/coachpartie-aufnahme.mjs`).

- **CO.2 Teil 1** (39025eb): `urteilKurz` (Stufe, Satz, höchstens zwei Aufrufe von `rechne`, keine Folge) und
  `urteilMehr` (Folge aus `widerlegung.js` auf Abruf, Gründe und Satz neu, Stufe bleibt); `urteil` = beides. Die
  Kurzfassung nimmt als Grund den Weg entlang der schon gelieferten Zeile (`weg`: Matt oder Gewinn, den die Zeile nicht
  zurückschlägt), so steht „Schwarz gewinnt einen Läufer.“ beim Pflichtfall schon ohne Folge. `urteilMehr` nimmt nichts
  zurück (trägt die Folge nicht, bleibt `weg` Grund) und liefert `neu`: nur das sagt der Ablauf beim Zeigen der Folge. 20 Tests.
- **CO.2 Teil 2** (77c7ef4): `runde(start, quellen, optionen)` in `coachpartie.js`, reiner Zustand mit `schritt()`
  (Gegnerzug, eigener Zug mit Lage, Ende), `antworte(san)` (`weiter` | `wahl` | `nochmal` | `zeigen`), `waehle('meine'|'haupt')`,
  `mehr(urteil)`, `beende()`, `abschluss()` (Abweichungen, was merken, Karten `z|<epd>|<SAN>`, neu gesehene Schlüssel).
  Gegnerzug (`gegnerZug`, Zugriff an einer Stelle): `vorrat(fen)` → Baum (Anteil, im System, ohne Lücken) → `human.json`
  (ab 2 %) → `book.json` (höchstens 30 cp hinter dem besten) → `spiele(fen)` (Stockfish). Ungesehenes zuerst (Schlüssel
  `epd|SAN`, nur Züge ab 2 %). Lage vor dem eigenen Zug: Name (wenn neu), Gegnerzug, Abweichung/Fehler des Gegners,
  Hinweis des Baums – nie der erwartete Zug. `urteilKurz` kennt `quellen.system` (Italienisch: 1.e4 ist der Zug des
  Repertoires). `mehrSaetze(m)`: beim Zeigen der Folge nur Schritte und `neu`. 15 Tests (`tests/coachpartie-runde.test.mjs`).
- **CO.2 erledigt** (2584cf8, 9bb7cd9): `coachpartie-lauf.js` mit `coachLauf(ctx, start, quellen, opt)`, Kontext wie
  `baumSparring`. Gegnerzug aufs Brett; eigener Zug: Lage, Zug oder „Runde beenden“ (Knopf und Brett um die Wette, kein
  Eingriff in `app.js`), Urteil der Kurzfassung einmal je Antwort, `wahl` mit den zwei Knöpfen, `nochmal` Folge auf dem
  Brett + nur neue Gründe, „Zurücknehmen“, Brett vor den Zug; `zeigen` „Hier spielst du …“; Abschluss (abgewichen, was
  merken, Karten) und „Noch eine Runde“ mit allem Gesehenen. Lage jetzt auch mit Hinweisen des Baums (Übergang,
  Zugumstellung, Falle) und dem Begleiter (`quellen.begleite` bzw. `ctx.begleite`, Weg ab Grundstellung inkl. Startweg),
  durch denselben Filter; Fallen-Notizen des Baums erst nach dem Zug (sie nennen oft die Lösung), Begleiter schweigt ab
  bloßer Stellung. `spielbar` außerhalb des Baums: keine Wahl, weiter. `deText`: deutsche Notation auch nach „…“
  (`de` aus `explain.js` lässt `…Nf6` stehen – dort nicht geändert, Shared File). 9 neue Tests (`tests/coachpartie-lauf.test.mjs`
  mit Schein-Kontext, 2 in `coachpartie-runde`). Gate grün (720 Tests, check ok). Offen für den Einbau: Karten aus dem Abschluss verbuchen.
- **CO.3 Teil 1** (da1e896): Fallen-Runde als reiner Zustand in `coachpartie.js`. Quellen → `{farbe, pfad, ab, ok, alt, extra}`:
  `falleAusLektion` (kind avoid oder „Falle“ in `q`; Abzweigung nach dem kritischen eigenen Zug mit `w`/„Falle“),
  `falleAusFolge(F, baum)` (längste Kette, deren eigene Züge im Baum stehen; vorgeführte Fehler fallen weg; Abzweigung an
  der letzten Stelle mit eigenem `?`-Zug), `falleAusTrap` (nur `trapsImRepertoire`, zur Zeit 3: line + bad + punish, `best`
  als Variante). `varianten(f, quellen)`: Pfad der Quelle, dann die Antworten an der Abzweigung aus `gegnerKandidaten`
  (Vorrat/Baum/human/book, ab 2 %, nach Anteil), im Baum weitergeführt bis 2 eigene Züge, höchstens 5. `runde` mit
  `start.linie` (`falleStart(f, v)`): Coach spielt die Linie (`quelle 'falle'`), Zug der Linie ist Maßstab (`quellen.soll`,
  Urteil `quelle 'linie'`), anderer brauchbarer Zug → Wahl „Zurück zur Falle“, ohne Werte verlässt er die Linie; Ende
  `falle`; `abschluss.bestanden` true/false/null. Pflichtfall Englund: Abzweigung nach 6.Sc3 → …Lb4 (Tb1, Tb3), …Sb4 (Sd4,
  nach …c5 Tb1), …Da3 (Sb5), je eigene Runde, Zug für Zug getestet; Linie mit Gegnerzug am Ende (69 von 248 Varianten): Antwort zählt, ohne Urteil nicht bestanden; Linie mit Matt am Ende bestanden (11 Tests, `tests/coachpartie-falle.test.mjs`, alle Varianten aller Quellen durchgespielt). Gate grün (734).
- **CO.3 erledigt** (411e42d, 28bc429): `fallenLauf(ctx, falle, quellen, opt)` in `coachpartie-lauf.js` – Varianten nacheinander
  (Kopf „Variante i von n“), nach dem Bestehen „Der Gegner kann auch anders angreifen. Nächste Variante?“ mit „Nächste Variante“ /
  „Diese Variante noch einmal“ / „Fertig“; nicht bestanden oder ausgewichen: „Diese Variante noch einmal“ zuerst; bei der Wahl
  neben der Linie „Zurück zur Falle“. Rückgabe `{varianten, bestanden[], alle, gesehen}` (einmal bestanden bleibt bestanden).
  `app.js` (+7 Zeilen): „Selbst üben“ nach „Zeig mir“ → `falleAusFolge` (ohne Ergebnis wie bisher Kofferpacken), am Ende jeder
  Fallen-Lektion neuer Knopf „Selbst üben“ → `falleAusLektion`; Quellen Baum, human, book, warum, Rechnung wie das Urteil
  (je Aufruf neue Zeitgrenze, ein Speicher), Gegner außerhalb der Linie wie in der Partie. sw.js: `coachpartie.js`,
  `coachpartie-lauf.js`, Fassung sc-52. 3 Tests (`tests/coachpartie-fallenlauf.test.mjs`). Auf main rebased, Gate grün (855, check ok).
  Im Browser geprüft in CO.7 (unten); Karten aus dem Abschluss verbucht seit CO.6.
- `warum.js`: TE.10 (`tests/te.test.mjs`) verlangt, dass die App es nicht lädt und es nicht in der sw.js-Liste steht.
  `coachpartie.js` lädt es darum erst bei Bedarf (`import()` nur mit `quellen.warum`, wie `baum.js` → `unterschied.js`);
  fehlt es offline, fehlen nur seine Gründe. Optional (Integrator): TE.10 lockern und `'warum.js'` in die Liste aufnehmen.
- Vorrat (Spur vr, Antwort 29.12.): wird als Quelle `wert` übergeben – die Werte kommen an einer Stelle herein
  (`zeilen()` in `coachpartie.js`: erst `wert`, dann `rechne`); gerechnet wird nur, was der Vorrat nicht kennt.

- **CO.4 erledigt** (2744310): Gruppenseite unter „Üben“ zuerst „Mit dem Coach spielen“ (`coachLauf` ab Zug 1 des Systems), darunter
  das Kofferpacken als „Linien festigen“ (Überschrift „Auswendig lernen“ entfällt). Brücke Gruppe → System fest in `coachpartie.js`
  (`SYSTEM_DER_GRUPPE`: london, ital, caro, slav, bdrachen; Test gegen `lessons.js` und `repertoire.json`). „Selbst üben“ jetzt am
  Ende **jeder** Lektion (alle 144 Zeilen geben eine Übung; ohne Falle spielt der Coach die Gegenseite, Kopf ohne „Falle“, kein
  „Nächste Variante?“-Satz). „Heute“: Baustein Coach-Partie (`Co.heuteItems`, `typ:'coach'`, 240 s, ab 15 min Budget, höchstens
  einer), Quellen an einer Stelle (`coLauf` in `app.js`). app.js +10/−7 (zusammen mit CO.3 etwa 17 von 40). 6 Tests
  (`tests/coachpartie-einstieg.test.mjs`). main (CO.9) hereingeholt, Gate grün (872, check ok).

- **CO.9 a–e erledigt, f wartet auf Spur zg** (ff00de1, 7b6754e; Pflichtfall Folge „London 6: Nicht im Autopilot spielen“ → „Selbst üben“,
  Variante Springer nach b4). (a) Jeder richtige eigene Zug mit Grund: Notiz der Übung (Erklärung `t` der Lektion, Satz des Folge-Stücks,
  das mit dem Zug endet; aus allen Ketten der Folge), sonst Warum, sonst `zugSatz` (Bausteine/stiller Satz aus `widerlegung.js`:
  „Ld2 greift die Dame auf b4 an.“, „Sf3 deckt den Bauern auf e5.“); bei Wiederholung im selben Lauf nur der Kopf (`satz(o, bekannt)`), nach einem Fehlversuch an der Stelle alles.
  (b) Nach jedem Gegnerzug Absicht/Drohung in der Lage: Notiz ohne ankündigende Sätze (`ohneAnkuendigung`), sonst `drohung`
  (Nullzug: Matt oder Schlag auf Hängendes, Schach vor ohne, bei Gleichstand die billigere Figur: „Sb4 droht …Sxc2+.“, „De7 droht …Sxe5.“), sonst Bausteine; nach dem Bestehen „Die Falle war
  Lc3.“ mit dem Satz der Folge bzw. `w` der Lektion (`war`). (c) `falleAusFolge` führt die gewählte Kette über den Baum hinaus bis zum
  ersten als Fehler markierten eigenen Zug: Pflichtfall jetzt bis …Da3 Sdb5 …Da5 a3. (d) Fehler: Folge Zug für Zug auf dem Brett mit
  Satz je Gegnerzug, dann „h3 übersieht die Drohung …Sxc2+.“ (`mehrSaetze(m, drohung)`). (e) Abschluss je Abweichung ein Satz
  (`abwSatz`): „Zug 7, h3: Schwarz gewinnt die Dame und einen Bauern für einen Springer; richtig war Sd4.“; die Folge aus
  „Zurücknehmen“ bleibt am Urteil (`s.mehr`). Werte für h3 neu aufgenommen (Fall `autopilot-h3`; die Aufnahme behält jetzt alte Werte).
  7 neue Tests (`tests/coachpartie-vertiefen.test.mjs`), 8 angepasst. main hereingeholt, Gate grün (901, check ok).
  **Browser (390×844, Port 8981, Playwright, der ganze Pflichtfall mit h3):** a–e wie oben sichtbar, Folge auf dem Brett, keine
  Seitenfehler. **(f) nicht erfüllt:** am Ende der Runde liegt der letzte Satz („Der Gegner kann auch anders angreifen. Nächste
  Variante?“) unter den drei Knöpfen. Ursache nicht im Lauf: `zgRoll` (app.js, Spur zg) rollt zur laufenden Vorführung einer
  älteren Blase („Zug 7, h3 …“, „Die Falle war Lc3.“, Auto-Vorführung) und bleibt nach deren Ende dort stehen (scrollTop 648 von 763);
  ein Anker (BE.8) ist da nicht gesetzt. Vorschlag für zg/Integrator unter `wiring`. Ein eigenes `scrollIntoView` im Lauf (erst
  gebaut) wieder entfernt: es hätte gegen `zgRoll` gerollt. Nebenbefund: der Knopf „Zeig es mir“ in den Blasen erscheint in
  Chromium headless als leere Pille.

- **CO.7 Browserprüfung (29.12., 390×844, Port 8981, Playwright, Chromium headless, Service Worker aus).** Skripte unter `/tmp/co7/`
  (nicht im Repo): eigener Zug per Klick aufs Brett, Zugquelle Linie → Baum → Vorrat → Stockfish; `board.js` und `engine.js` nur im
  Test per Route instrumentiert (Brett lesen, Dauer jeder Rechnung). Keine Seitenfehler, keine Konsolenfehler in allen Läufen.
  | Kriterium | Ergebnis |
  |---|---|
  | Englund-Gambit, drei Abzweigungen | **erfüllt.** Lektion → „Selbst üben“ → Variante 1 …Lb4 (Tb1, Tb3), 2 …Sb4 (Sd4, Tb1), 3 …Da3 (Sb5, „Fehler des Gegners. Findest du die Strafe?“), alle bestanden, je „Nächste Variante“, am Ende „Geschafft. Diese Variante sitzt.“ Antwort je Zug 0,73–0,77 s. Zweimal gelaufen. |
  | London, spielbarer Nebenzug, beide Wege | **erfüllt.** 1.d4 d5 2.Sc3 bzw. 1.d4 Sf6 2.Sc3 → Stufe spielbar, Wahl erscheint. „In meiner Variante weiter“: Runde läuft bis Zug 13 weiter (Baum verlassen, Vorrat/Rechnung), Abschluss „Zug 2: Sc3 geht auch, besser ist Lf4.“ „Zurück zur Hauptvariante“: Brett danach mit Lf4 statt Sc3 (FEN geprüft), Runde im Baum weiter. |
  | Caro-Kann als Schwarz | **erfüllt.** Brett gedreht, Klicks wirken (kein Rückfall auf `try()`), zwei Runden je 12–13 Züge ohne Fehlzug, Ende mit Übersicht. |
  | Keine Sackgasse | **erfüllt.** Jedes Angebot der CO.5-Zeile einmal gedrückt (Warum?, Andere Variante, Was wäre, wenn …, Selbst spielen): die Zeile kommt auf derselben Stellung wieder (FEN vor = nach). Kein Hängen in 9 Läufen. |
  | Rechnung im Browser < 3 s | **erfüllt nach Korrektur.** Stockfish je Stellung 1,00–1,03 s (MultiPV 4, gemessen). Eigener Zug außerhalb von Baum und Vorrat: Urteil nach 1,3–1,8 s; „Warum?“ ohne Vorrat (Italienisch) vorher bis 3,5 s bis zum ersten Satz (zwei verlockende Züge je eine Rechnung), jetzt höchstens 2,2 s (`K.VERLOCKEND_RECHNE` 1). Bis „Zurück zur Stelle“ dauert es 5–16 s: das ist die Vorführung der Sätze auf dem Brett, keine Rechnung. |
  | Brett und laufender Satz gleichzeitig sichtbar | **nicht erfüllt (zgRoll, Spur zg), zweimal reproduziert.** Brett immer ganz im Bild. Der neueste Satz liegt unter den Knöpfen: (1) Ende Variante 1 und 2 der Fallen-Runde, „Der Gegner kann auch anders angreifen. Nächste Variante?“ (Blase 72 px, Fläche 187 px, scrollTop 746 von 842, Anker die ältere Blase „Die Falle war Lc3.“) über 8 s; (2) Wahl in London: die Blase des Urteils ist selbst der Anker und passt (174 px in 184 px), steht aber 56 px zu hoch gerollt (scrollTop 312 von 368), 5 s lang – genau der Satz, den man vor der Wahl lesen muss; (3) „Warum?“ in Italienisch 5 von 8 Malen (Anker „Verlockend ist …“, letzter Satz darunter). Nebenbefund außerhalb der Spur: nach der Lektion „Möchtest du mehr wissen?“ unter den Knöpfen. |
  | Klicklast der CO.5-Zeile | genau **ein „Weiter“ je eigenem Zug** in Coach-Partie und Fallen-Runde (12–15 je Runde, Englund 8 je Variante), in der Lektion keins. CO.2 sagt „bei `bester` und `gleich` kurz weiter“ – Frage co-q4. |
  | CO.6-Übersicht | **erfüllt.** Satz am Ende jeder Runde („Londoner System: 2 von 11 Varianten gesehen, 0 sicher.“, „Caro-Kann: 4 von 16 …“, „Italienisch: 2 von 17 …“), auf der Gruppenseite danach unter „Mit dem Coach spielen“ dieselbe Zeile (vorher keine). „sicher“ bleibt 0: es braucht zwei Runden nacheinander (`K.SICHER` 2). |
  Korrekturen in der Spur: (a) Satz bei `spielbar` nennt den besseren Zug nur einmal – nennt der Abstand ihn schon („Stockfish zieht c4 vor,
  um 0,2 Bauern …“), fehlt „Noch besser ist c4.“ (VT.8 braucht den Abstand im Satz, darum bleibt er). (b) `kette` rechnet ohne Vorrat
  höchstens einen verlockenden Zug. 2 Tests neu, 2 angepasst. Weitere Beobachtung: „Du bist die ganze Partie im Repertoire geblieben.“
  steht auch, wenn der Gegner den Baum verlassen hat und die eigenen Züge danach aus der Rechnung kamen (Italienisch, Londoner Runde 1) –
  stimmt für „nie abgewichen“, klingt aber nach Baum; Kandidat für CO.8.
  CO.7 bleibt offen, bis zgRoll den neuesten Satz ganz zeigt; danach dieselben Skripte noch einmal.
- **co-q4 gebaut** (1fc94e9, Antwort 29.12. 06:27): bei `bester` und `gleich` ohne Klick weiter, sobald der Satz gesprochen bzw.
  vorgeführt ist (`pause` mit `lesezeit`: 62 ms je Zeichen, mind. 1,8 s); Tipp aufs Brett (`ctx.ueberspring` = `zgSkip`) oder
  „Überspringen“ kürzt ab. Die Zeile (ohne „Weiter“) bleibt für den letzten eigenen Zug stehen – während des Gegnerzugs und neben dem
  nächsten Zug (vor Tipp und „Runde beenden“); ein angetipptes Angebot hält an, `vertiefen(…, {zuerst, heim})`, danach die volle Zeile
  mit „Weiter“. Spielbar/zeigen/ungenau/fehler wie vorher. 6 Tests neu (`tests/coachpartie-q4.test.mjs`), Schein in
  `coachpartie-co5.test.mjs` angepasst (tippt in der Zeile ohne „Weiter“). Browser-Rauchtest londonh.mjs: 12 eigene Züge, 1 „Weiter“
  (nach der Wahl), keine Seitenfehler. Bei der Wahl ist der neueste Satz weiterhin halb unter den Knöpfen (Fall von zgRoll, schon im Befund).
- **CO.7 wiederholt nach co-q4 (29.12., 390×844, Port 8981, dieselben Skripte `/tmp/co7/`, dazu `londonm.mjs` mit Messung vor jedem
  eigenen Zug und `englundp.mjs` mit MutationObserver).** Keine Seiten- oder Konsolenfehler, kein Hängen.
  | Kriterium | Ergebnis |
  |---|---|
  | Englund-Gambit, drei Abzweigungen | **erfüllt.** Lektion → „Selbst üben“ → …Lb4, …Sb4, …Da3, alle bestanden, „Geschafft. Diese Variante sitzt.“; 31 eigene Züge, **0 „Weiter“** (vorher 8 je Variante). |
  | London, Nebenzug, Wahl | **erfüllt.** 1.d4 d5 2.Sc3 → Wahl → „Zurück zur Hauptvariante“, danach bis Zug 15 (Baum, dann Vorrat); 14 eigene Züge, **1 „Weiter“** (nach der Wahl). Abschluss „Zug 2: Sc3 geht auch, besser ist Lf4.“, Übersicht 2 von 11. |
  | Caro-Kann als Schwarz | **erfüllt.** Zwei Runden, 26 eigene Züge, 0 „Weiter“, Übersicht 4 bzw. 5 von 16. |
  | Zeile neben dem Zug (co-q4) | **erfüllt.** Vor jedem der 15 eigenen Züge in London gemessen: 4 bis 6 Knöpfe in `#acts` (Warum?, Andere Variante, Was wäre, wenn …, Selbst spielen, Tipp, Runde beenden) brauchen 122 bzw. 178 px, `#talk` behält 235 bzw. 179 px; der neueste Satz (57–66 px) jedes Mal ganz sichtbar, Brett ganz im Bild. Ohne Zeile 66 px Knöpfe. |
  | Rechnung < 3 s | **erfüllt.** Antwort auf den eigenen Zug 0,74–0,88 s (Baum, Linie, Vorrat), Caro außerhalb des Vorrats 1,3 s; Stockfish je Stellung 1,0 s. Zweimal Ld2 in der Fallen-Runde mit 3,0 s gemessen, ohne eine Rechnung: Messfehler des Treibers (Zählung der Blasen), der MutationObserver zeigt den Satz 0,24 s nach dem Zug. |
  | Keine Sackgasse | **erfüllt** (wie im ersten Befund; seit co-q4 hält ein Angebot den Ablauf an und die volle Zeile mit „Weiter“ kommt wieder). |
  | Brett und neuester Satz sichtbar | Brett immer. Neuester Satz ganz sichtbar neben jedem Zug, bei jedem Ende einer Runde und in Caro-Kann überall. **Noch nicht** an zwei Stellen, beide `zgRoll` (Spur zg, Antwort zg-q1; der Anker hält die ältere Blase): Ende Variante 1 und 2 der Fallen-Runde („Der Gegner kann auch anders angreifen. Nächste Variante?“, 72 px in 187 px, 8 s lang unter den Knöpfen) und die Wahl in London (Urteil 174 px in 184 px, 56 px zu hoch gerollt). Nach Antwort co-weiter liegt das bei zg; die Spur ändert dafür nichts. |
  Abgehakt mit dieser Einschränkung. Zwei Befunde in der Spur behoben: (1) `FEST.treu` „Du bist die ganze Partie im Repertoire geblieben.“
  stand auch, wenn die Züge aus Vorrat oder Rechnung beurteilt waren; jetzt nur, wenn jedes Urteil aus Baum oder Übung kam, sonst
  `FEST.treuAussen` „Du hast keinen schwächeren Zug gespielt, auch außerhalb deines Repertoires.“ (im Browser in Caro-Kann gesehen).
  (2) Caro-Kann Runde 2 drehte sich viermal Sf1/Sg3 gegen Sf6/Sh5: `runde` prüfte nur die FEN ohne Verlauf; jetzt endet dreimal dieselbe
  Stellung als Remis. 2 Tests neu (`coachpartie-runde.test.mjs`).
- **CO.8 erledigt**: `docs/coachpartie.md` vollständig – Aufbau und Module oben, neuer Abschnitt CO.5 (Vertiefen mit `FOLGE_HALB`,
  `VERLOCKEND_*` samt Grund für `VERLOCKEND_RECHNE` 1, `ANDERE_HALB`, `SELBST_ZUEGE`), „Was der Coach sagt und was nicht“, „Schwellen auf
  einen Blick“ (alle 32 aus `Co.K`), „Feste Sätze“ als Liste aller 72 aus `Co.FEST` mit Knöpfen. Neuer Test `tests/coachpartie-doku.test.mjs`:
  jeder feste Satz (Schlüssel und Wortlaut) und jede Schwelle stehen in der Doku.

## Annahmen (ohne Rückfrage getroffen)

- Fallen-Runde: TASKS nennt „Er kann auch anders angreifen. Nächste Variante?“; da kein Satz eine Person nennen darf
  (Test `feste Sätze nennen keine Person`), heißt er „Der Gegner kann auch anders angreifen. Nächste Variante?“.
- Fallen-Runde: bestanden = Linie zu Ende, ohne dass der Coach einen Zug zeigen musste (Fehlversuche mit Zurücknehmen
  zählen nicht, PLAN 21.5). Ein gleich guter Zug neben der Linie (4.Sc3 statt Lf4) bekommt die Wahl; „meine“ spielt normal
  weiter, die Variante zählt nicht (`bestanden: null`). Abzweigungen nur an einer Stelle (nach dem kritischen Zug), nicht
  an jedem Gegnerzug: sonst kämen beim Englund-Gambit …h6 (2 %) und Nebenwege nach …Sc6 dazu.

- Zug des Repertoires = `bester`, auch wenn Stockfish im Baum einen Verlust bis 25 (Notizen 40) cp vermerkt: das liegt
  unter dem Rauschen der Tiefe 16, und der Coach soll niemanden für so wenig aus dem Repertoire drängen.
- Zug außerhalb der drei Varianten mit höchstens 40 cp Abstand und ohne Materialverlust heißt `spielbar` (Rang `null`),
  nicht `ungenau` (TASKS sagt „zweit- oder drittbeste“; mit nur drei Varianten wäre z. B. 1.e4 c5 2.c3 sonst „ungenau“).
- Grenze ungenau/Fehler 150 cp wie `sf.fehler` im Baum.
- Die Folge aus `widerlegung.js` ist nur Grund, wenn sie mit Matt oder gesichertem Gewinn endet; bei stillen Zügen bricht
  sie mitten im Tausch ab (3.a3 hätte sonst „Schwarz gewinnt einen Springer“ ergeben).
- In der Kurzfassung fehlt der ehrliche Satz „einen einfachen Grund gibt es hier nicht“, solange die Folge noch aussteht;
  sonst widerspräche ihm die Folge danach („gewinnt einen Läufer“).
- Runde: Ende vor dem eigenen Zug, wenn die Zugnummer über dem gewählten Ende (12–15) liegt; „entschieden“ ab 300 cp
  nach dem eigenen Zug (eine Figur), Matt und Remis immer. Nach dem zweiten Fehlversuch an einer Stelle spielt der Zustand
  den Zug des Repertoires (sonst den besten) selbst, damit die Runde nie hängt. Zählt als Abweichung jeder erste Versuch,
  der nicht der Zug des Repertoires ist (auch `gleich`); als Karte nur `ungenau`/`fehler` im ersten Versuch.
- Autopilot: Zug des Systems = häufigster eigener Zug in den Geschwisterstellungen (andere Gegnerantworten auf denselben
  Zug), mindestens zwei; nur als Zusatz zu `ungenau`/`fehler`.

- CO.4 „fällig“ für den Heute-Baustein: solange CO.6 keinen eigenen Lernstand bringt, ist ein System fällig, wenn eine seiner
  Kofferpacken-Linien fällig ist. `ander` (Gegen Nebenzüge) hat keine Lektionsgruppe und darum keinen Einstieg auf der
  Gruppenseite. „Mein Repertoire“ als Baum (`baum.js`) bleibt unberührt; der Einstieg je System ist die Gruppenseite.
- TE.7 (Startgröße, `tests/te.test.mjs`): main hatte nur noch 29 Byte Luft. CO.4 in `app.js` von +280 auf +98 Byte gzip verdichtet
  (Quellen in `coLauf`, Abschnitt „Üben“ in `coachKnopf`, Heute-Baustein aus den Kofferpacken-Einträgen des Plans) und GRUND
  um +98 nachgezogen, wie es der Testkommentar verlangt (Vorbild BE.32). Der Plantext nennt die Coach-Partie nicht (gespart).
- CO.9 kam während CO.4 auf main („vor CO.4“); CO.4 war da schon fertig. CO.9 ist der nächste Punkt.
- CO.9 „bei Wiederholung kurz (ZG.9)“: bis ZG.9 einen Zähler beim Lernstand bringt, zählt der Lauf (Gründe guter Züge einmal je Lauf);
  nach einem Fehler alles. Notizen zu Gegnerzügen aus Lektion/Folge verlieren Sätze mit Frage, „Falle“, „Achtung“, „Moment“,
  „Autopilot“, „deine Hand“, „Halt“ (PLAN 21.5: die Falle wird nicht angekündigt). Lektionstexte mit „Er“ für den Gegner bleiben,
  wie sie in der Lektion stehen.

- **Vorrat als erste Quelle** (df619a3, Antwort co-weiter): `vorratQuellen(pakete)` in `coachpartie.js` (einziger Zugriff auf die Pakete)
  → `wert(fen)` (alle eingeordneten Züge als Zeilen: Wert der Stellung aus Sicht des Ziehenden minus `d`, Zeile = Zug + `f` bzw. `weg()`),
  `vorrat(fen)` (Gegnerzüge ab 2 % oder Falle, eigene Stellungen nie) und `vorrat(fen, {bester:true})` (nach Baum und Büchern, vor Stockfish).
  `zeilen()` vergleicht unter den ersten drei, ein Zug weiter hinten bekommt seinen Wert aus dem Rest (keine Rechnung); unspielbare Folge = kein Wert.
  `mitVorrat(q, start)` in `coachpartie-lauf.js` lädt je System (`london`, `caro`, `slav`→`slaw`), Fallen-Runde nach Farbe; fehlt ein Paket, bleibt alles wie bisher.
  `app.js` `coLauf` ruft es (Zeichen, keine neue Zeile); `vorrat.js` in der sw.js-Liste. Pflichtfall mit `vorrat/london.json`: dxe5 bester, e3 ungenau,
  c4 Fehler ohne Rechnung, Lf4 rechnet nur die Stellung danach (Autopilot bleibt). 6 Tests (`tests/coachpartie-vorrat.test.mjs`).
- **Vorrat auch für die Folge** (Nachtrag): `rechneVon` gibt `widerlegung.js` die Zeilen des Vorrats zuerst; gerechnet wird nur mit `alle`
  (eine Zeile je legalem Zug) und an Stellungen ohne Knoten (z. B. nach einem eigenen Nebenzug wie 2.c4). Fallen-Runde lädt nach Farbe und erstem
  Zug (Weiß 1.d4 london; Schwarz 1.d4 slaw, 1.e4 c6 caro; Italienisch und Drachen nichts). Pflichtfall London 6 mit Vorrat: gleiche Abzweigungen
  (…Lb4, …Sb4, …Da3), Variante 1 bestanden ohne Rechnung, h3 bleibt Fehler mit …Sxc2+. Annahme: Mit dem Vorrat zuerst greift der Filter `lu` des
  Baums (unbekannte Linien) in London und Caro-Kann kaum noch. `tests/coachpartie-fallenlauf.test.mjs`: 6.Lc3 zeigt jetzt die Folge (aus Werten).
- **CO.9 abgehakt**: (f) liegt laut Antwort bei zg (9ad4865 auf main). main hereingeholt (TE.7 jetzt feste Obergrenze), Gate grün (982, check ok), bereit 40214d7.
- **CO.5 erledigt**: `vertiefen(ctx, stelle, quellen, opt)` in `coachpartie-lauf.js` (auch allein aufrufbar; `stelle = {fen, zug, farbe,
  system?, gegner?}`). Nach jedem Zug, der steht (weiter, zeigen, nach der Wahl), die Zeile „Warum?“, „Andere Variante“ (nur wenn der Gegner
  davor anders spielen konnte, auch der letzte Zug des Startwegs), „Was wäre, wenn …“, „Selbst spielen“, „Weiter“; nach dem Zeigen ersetzt sie
  den Knopf „Weiter“. Jedes Angebot endet mit „Zurück zur Stelle“ (Brett nach dem Zug), die Zeile kommt wieder bis „Weiter“; kein Angebot
  ändert die Runde (kein Gesehen, keine Antwort). Daten rein in `coachpartie.js`: `kette(fen, zug, q)` (Folge des Zugs, verlockende Züge =
  ab 4 % gespielt und mehr als spielbar daneben, Grund `r`/Falle `fa` des Vorrats, sonst Warum „nicht“ oder Weg, sonst Kosten; Rangliste der
  drei besten, Platz; gleich gute Züge ohne Platz), `andere(fen, san, q, {i})` (andere Gegnerzüge, häufigste zuerst, der Knopf noch einmal die
  nächste; deine Antwort aus dem Baum, sonst die beste), `vorratQuellen` dazu `einordnen(fen, zug?)`. „Selbst spielen“: kleine Runde ab der
  Stelle, drei eigene Züge, ohne Zeile darin. 7 Tests (`tests/coachpartie-co5.test.mjs`), Schein-Kontexte der Lauf-Tests drücken in der
  Zeile „Weiter“, wenn kein eigener Knopf ansteht. Nachtrag nach Review (eca74af): „Warum?“ misst wie das Urteil am Zug des Repertoires
  bzw. der Übung (1.d4 d5 2.Lf4 hieß sonst „nicht unter den 3 besten“, jetzt „Stockfish zieht c4 um 0,2 Bauern vor; für dein Repertoire
  zählt das nicht.“); „Was wäre, wenn …“ in der Fallen-Runde mit dem Zug der Übung und ihren Notizen (Sdb5 hinter dem Baum ohne Rechnung);
  ohne Vorrat höchstens 2 + 2 Rechnungen je „Warum?“. 9 Tests. main hereingeholt, Gate grün (1017, check ok), bereit 18402b4.
- Annahmen CO.5: keine Zeile bei „nochmal“ (vor dem zweiten Versuch verrieten Rangliste und „Was wäre, wenn“ den Zug). Der Vorrat London hat
  noch keine Gründe `r` (0 im Paket); sie werden genutzt, sobald sie da sind. Die Zeile kostet nach jedem Zug einen Klick („Weiter“), so
  wie TASKS.md CO.5 es verlangt; zu prüfen in CO.7.

- **Antwort co-co9ok umgesetzt** (87f37ce): In Fallen-Runde und Übung (`start.linie`) sagt die Lage nichts mehr zum Repertoire („steht nicht
  mehr in deinem Repertoire“ / „wieder im Repertoire“). Annahme: gilt auch für die Übung einer Lektion ohne Falle (gleiche Linie, gleiche
  Verwirrung). Test über alle Varianten aller Fallen.
- **CO.6 erledigt** (8de2fe6): Lernstand `stand.co` im Lernstand von `lernen.js` (über `ctx.stand/kat/save`, ohne Stand wie bisher).
  Variante = Gegnerzug mit Wahl, den mindestens 5 % der Partien des Systems erreichen (Anteile entlang des Wegs malgenommen, bis Zug 12,
  gleiche Quellen wie der Gegnerzug): London 11, Italienisch 17, Caro-Kann 16, Slawisch 15, Drachen 11 (jeder Gegnerzug wären 350–670).
  Ergebnis je Variante aus ihrem Abschnitt (eigene Züge bis zur nächsten Variante, erster Versuch weder ungenau noch Fehler, nicht gezeigt);
  sicher nach zwei Runden nacheinander. Ungesehenes zuerst über Runden und Tage (`gesehenAus`, zuletzt verfehlte kommen wie ungesehene wieder).
  Verfehltes als Zugkarte des Katalogs (fällig morgen), sonst Fehlerkarte mit bestem Zug; richtige Züge nicht durch die Karten (Behaltensquote,
  `neuStopp`). Je Variante mit Ergebnis eine Antwort `y:'coach'` mit `kp:'eroeffnung'`. Übersicht nach jeder Runde als Satz und auf der
  Gruppenseite unter „Mit dem Coach spielen“ („8 von 14 Varianten gesehen, 5 sicher.“). Fallen-Runde: Ergebnis je Variante, ungesehene, dann
  nie bestandene zuerst. Heute: System mit Coach-Partie fällig nach 3 Tagen oder mit verfehlter Variante am nächsten Tag; ohne Coach-Partie
  wie CO.4 über die Linien. `app.js`: zwei Aufrufe um Argumente ergänzt (Startgröße 146 kB von 200). 10 Tests
  (`tests/coachpartie-lernstand.test.mjs`). main hereingeholt (Konflikt in `app.js` neben RU.5 gelöst), Gate grün (1049, check ok), bereit 627133a.
- Annahmen CO.6: Italienisch zählt die Antworten auf 1.e4 außer 1…e5 mit (die Coach-Partie spielt sie). Die Übersicht steht erst nach der
  ersten Runde (die Seite lädt weder Baum noch Vorrat). Eine Variante gilt beim ersten Mal ohne Ergebnis, wenn die Runde vor dem nächsten
  eigenen Zug endet.
  Offen für den Integrator: Ein verfehlter Zug zählt im Übungskanal zweimal (Variante `co|…` o:0 und Zugkarte `z|…` o:0, beide Eröffnung), und
  Coach-Runden geben der Behaltensquote nur Fehler (richtige Züge laufen bewusst nicht durch die Karten). lernen.js hat keinen Weg, eine Karte
  ohne Protokoll fällig zu machen; geprüft: kein Leser des Protokolls wirft bei `y:'coach'` (bericht, minutenJeKompetenz, uebung, hebe).

## CO.10 Platz für den Text (29.12., erledigt 25ddce8, auf main 68a5121)

Umgesetzt: (a) Angebote als **eine** rollbare Reihe 44 px (`acts` mit `art:'reihe'`), „Weiter“ rechts fest (sticky);
„Runde beenden“ auf der Zurück-Taste für die **ganze Runde** (`mitEnde` in coachpartie-lauf.js über `ctx.zurueck`: kürzt die
Erklärung ab, beendet Warten, Wahl und Zug im Wettlauf, dann Abschluss mit Lernstand; Name der Taste „Runde beenden“, nach
dem Abschluss wieder „Zurück“). Browser geprüft: Taste und Browser-Zurück (`popstate`), je während der Erklärung und beim
offenen Zug → Abschluss auf der Bühne („Noch eine Runde“, „Fertig“). Zuerst galt die Taste nur beim offenen Zug (4f105c1). Wahl, Ende einer Fallen-Variante und Ende der Runde als
Paar in einer Zeile. (b) Leiste der Vorführung eine Zeile Zeichen (⏮ ⏸ ⏭ 1× ✓ »; „Das kann ich schon“ und
„Überspringen“ als Zeichen mit Text für Vorleser) **in der Kopfzeile über dem Titel**, Zurück und Ton bleiben frei: nimmt
dem Verlauf nichts, die Höhe springt nicht (gemessen 0 px). Gilt für alle Abläufe. Der Eröffnungsname (`#vtname`, vt)
steht an Stelle des Titels (vorher 44 px über dem Verlauf), antippbar, sobald keine Vorführung läuft. Erst überlagerte
die Leiste den oberen Rand des Verlaufs; das kostete genau ihre 52 px und verfehlte 760 – verworfen.
(c) „Zeig es mir“ als ▶ im Text (28×20, Tippfläche 44 px per `::after`, Name „Zeig es mir“). (e) `satz`: nennt der Kopf den
Zug, fällt „Sf3. “ vor dem Grund weg. (f) keine festen Sätze geändert. Vertiefung (app.js `vtMehr`): Menü als rollbare
Reihe, bis drei Knöpfe als Paar, `#neben` ruht, Frage 16 px. Tests: `tests/coachpartie-co10.test.mjs` (3 Fälle).

Messung (Playwright, 390 breit, Höhe von `#talk` minus Überdeckung durch `#zgl`, Minimum über die ganze Runde mit
laufender Vorführung; Skripte `/tmp/co7/alle.mjs <fall> <höhe>`, `/tmp/co7/vt.mjs <höhe>`):

| Ablauf | 844 (Ziel 220) | 760 (Ziel 180) | Was die Höhe am Minimum füllt |
|---|---|---|---|
| Coach-Partie London | 291 | 207 | Brett 390, Angebote 66, „Dein Zug?“ 45 |
| Fallen-Runde Englund (nach „Selbst üben“) | 291 | 207 | wie oben |
| Kofferpacken London v9 | 294 | 210 | Knöpfe 66, Aufgabe 45 |
| Sparring Mein Repertoire | 291 | 207 | Knöpfe 66, Aufgabe 45 |
| Vertiefung (Englund → Name → „Möchtest du mehr wissen?“) | 226 | **142** | Frage 85 (drei Zeilen), Zeile 25, Knöpfe 66 |
| Coach-Partie mit allen Angeboten (Warum?, Andere Variante, Was wäre, wenn …, Selbst spielen) | 291 | 207 | wie Coach-Partie |

Reihe mit „Weiter“: läuft sichtbar über (abgeschnittener Knopf unter Verlauf), „Weiter“ ganz sichtbar rechts (gemessen).
Vorher: Coach-Partie 79 px bei 844 (Leiste 100, Knöpfe 178, Aufgabe 45). Leiste sichtbar in 98 % der Proben, Sprung 0.
Vertiefung bei 760 bleibt unter dem Ziel: die Frage der Vertiefung hat drei Zeilen. Antwort co-q5 (29.12. 08:50): so annehmen, 142 px reichen für diese Fassung; die langen Fragen kürzt vt in der nächsten.
Hinweis für vt: Der Name (`#vtname`) steht jetzt in der Kopfzeile und liegt unter der Leiste, solange eine Vorführung läuft
(er ist antippbar, sobald sie ruht, 600 ms nach dem Ende). `tests/vt-sicht.mjs` klickt `#vtname` beim wartenden Zug; das
sollte passen, sonst dort auf `#zgl[hidden]` warten.

## CO.11 Plan und Engine abwägen (29.12., erledigt)

- **Scheibe 1 (845b337):** Kern in `coachpartie.js`. `abwaegung(fen, quellen, plan)` erkennt die Abwägestellung aus dem Vorrat
  (bester Zug mindestens 40 Hundertstel vor dem Planzug, Planzug höchstens 100 und ohne Materialverlust), ohne Vorrat aus der
  Tafel `ABWAEGEN`. **Zahl (a): 4 Stellungen** erfüllen „mindestens 40 Hundertstel stärker und in `human.json`“ – die beiden
  Piloten (4…Lg4: d3 / Db3, 71; 4…Sf6: d3 / Sg5, 57) und zwei im Londoner System (…Lf5 …e6 …c5: Sbd2 / Lxb8, 45; …Lf5 …h6:
  Sbd2 / c4, 40). Caro-Kann, Slawisch und Nebenzüge haben keine (ihre „u“-Zeilen stehen ohne Partien).
- Urteil: beide Züge `bester`; am Planzug „Das ist dein Plan.“ + „Stockfish sieht noch mehr in …, weil …“ + Beitrag des Zugs;
  am stärkeren Zug „Dein Plan ist … Beide Züge sind richtig.“ Zug des Systems ohne Verlust (bis 100) in der freien Partie:
  `spielbar` mit `urteil.plan`, Satz „Gegen … ist … dein Zug; hier spielt dein Repertoire …“, nie „ungenau“ / „nicht unter den drei
  besten“ (der Wächter fand 1.d4 g6 Lf4 mit „nicht unter den drei besten“). In Übungen (Fallen-Runde, Lektion) bleibt der
  Autopilot: ein Durchlauf über 79 Fallen fand 38 Stellen, die sonst weich geworden wären (London 5: Sf3 statt Sc3).
- Vorrat Italienisch ist jetzt Quelle der Coach-Partie.
- **Annahme:** Die zwei London-Stellungen bekommen dieselbe Behandlung wie die Piloten; ihr Merkmal (b7 ungedeckt, Diagonale a4–e8)
  ist am Brett geprüft, Aussagen über Materialgewinn stehen nicht im Text, weil der Vorrat dort keinen zeigt.
- **Scheibe 2 (040654e):** Ablauf `abwaegenZeigen` in `coachpartie-lauf.js`, in der Coach-Partie eingebaut. Nach dem Urteil:
  Aufbau, Absicht des Gegners, Beitrag des Planzugs, was der stärkere Zug bringt und was man danach können muss (nichts doppelt
  zum Urteil), die Folge auf dem Brett, „Zurück zur Stelle“, die Frage mit drei gemischten Antworten in der einzeiligen Reihe
  (keine hervorgehoben), Begründung (grün oder als Hinweis), dann „Mit d3 weiter“ / „Mit Db3 weiter“. Den Zug setzt erst die Wahl
  (`runde` mit Option `abwaegen`, `aktion 'abwaegen'`, `waehle('plan'|'stark')`); nur in `coachLauf`, nicht in Fallen-Runde,
  Übung, „Selbst spielen“. Kein automatisches Weiter. Abschluss: „im Repertoire geblieben“ nur mit dem Plan. Ohne Tafel (nur
  Vorratswerte) bleibt es beim Satz. Tafelsätze sprechen mit der deutschen Form als Schlüssel (passt zur Zeile unter `wiring`).
  Keine neuen festen Sätze. Tests: `tests/coachpartie-abwaegen-lauf.test.mjs` (4).
- Beobachtung: Nach Db3 kennt der Vorrat Italienisch keinen Gegnerzug (Stellung nicht im Paket); im Browser antwortet dann die
  Engine auf der Stufe (`coQuellen` in app.js gibt `spiele` mit).
- Für die Browserprüfung zuerst: Die drei Antworten (je etwa 70 Zeichen) stehen in `#acts.reihe` ohne Umbruch und rollen
  seitlich (nicht abgeschnitten). In der Vertiefung („Weg ausspielen“ ruft `coachLauf`) läuft die Abwägung schon mit; dort macht
  `vtArt` aus drei Knöpfen ein ‚paar‘ – Anordnung und Notation dort prüfen.
- **Scheibe 3 (7f7577a, Nachtrag d418fc2: zurück an die Stelle, „Hier spielst du d3.“):** (b) auch in Sparring, Musterkarten und Vertiefung. `abwaegenUeben(ctx, A, zug, {rng, last})` in
  `coachpartie-lauf.js`: Urteil wie in der Coach-Partie, dann `abwaegenZeigen`. `baum.js` lädt `coachpartie.js` dynamisch
  (Ring beim Laden) und prüft nur die Tafel (`Co.abwaegung(fen, {}, Repertoire-Zug)`; `ctx.wert` ist dort linien-wert nach
  Knoten-ID, passt nicht). Beide Züge zählen als richtig (`s.antworte(san, {auch})`: keine Fehlerkarte, kein „Gesucht war“).
  **Entschieden: „Mit {stark} weiter“ in Sparring und Musterkarte** = der stärkere Zug steht auf dem Brett, man spielt die
  eigenen Züge seiner Folge (Tafel, 2–3 Züge) selbst gegen die Züge der Folge, ein anderer Zug wird gezeigt, dann „Genug
  probiert. Zurück zur Stelle.“ und der Baum bzw. die Karte geht mit dem Planzug weiter. Grund: nach dem stärkeren Zug hat der
  Baum keine Stellung, und das Sparring soll weiter das Repertoire abfragen; geübt wird so genau „was man danach können muss“.
  Feste Sätze nur vorhandene (`FEST.selbst`, `selbstEnde`; `zeigen` stumm). Im Sparring liegt 4…Lg4 auf dem Nebenzug 1.e4
  (Zweig „alt“/„zufall“); keine Musterkarte steht auf einer Tafelstellung (Test mit eigener Karte). Vertiefung: lief schon über
  `coachLauf`; `S.fremd()` gibt `de` mit, und weil „Zur Auswahl“ angehängt wird, stehen die drei Antworten als Reihe (4 Knöpfe),
  die Wahl als Paar (3) – keine Änderung in app.js nötig; „Zur Auswahl“ mitten in der Frage verlässt sauber. Tests:
  `tests/coachpartie-abwaegen-baum.test.mjs` (5, darunter Ausspielen ab London 5…c5 mit Sbd2/Lxb8).
- **Scheibe 4 (bereit a30c8a3, Arbeit in der Elternkante davor):** (c) Sprache. `kette()` („Warum?“) setzt bei einem Zug des Plans
  einen Kopf gleich nach der Folge, vor die verlockenden Züge (`planKopf`): an Abwägestellungen „Das ist dein Plan.“ + Satz der Tafel
  (ohne Tafel `planMehr`), am stärkeren Zug `bester` + `planStark` + `bringt`; Zug des Repertoires bis `PLAN_MAX_CP` ohne
  Materialverlust „Das ist dein Plan. Stockfish sieht noch mehr in {zug}, etwa {cp} Bauern.“ statt `kRep` (darüber bleibt `kRep`),
  ohne Rangliste mit Abständen davor; Systemzug ohne Verlust `systemWo` + `systemMehr`/`planMehr` statt `kNicht`. In der Übung
  (`soll`, `mass` linie) bleibt alles wie bisher (wie der Autopilot in `urteil`). `planZug(baum, fen, san, {abstand, pv})` prüft
  Repertoire-/Systemzug ohne Verlust; die Zugkarte (TE.9-Zweig) nennt einen solchen Zug „Das ist dein Plan.“ + „Das Ziel hier: …“
  statt „… ist es nicht“ (über `planKarte`, mit typeof wie `ruKarte`, weil te.test.mjs zugKarte losgelöst prüft). Gezählt
  (1957 Zugkarten, 443 im Baum, 157 mit einem Systemzug neben dem Lektionszug): 90 nimmt `Ln.bewerte` als „ok“, 11 als andere
  Linie, 6 haben einen Lektionstext, 40 fängt RU.4 als Verwechslung („… ist der Zug aus einer ähnlichen Stellung.“, nicht
  abwertend), nur 10 erreichen den TE.9-Zweig. Dort zählt die Karte weiter als Fehlversuch mit rotem Feld, wie beim schon
  vorhandenen „Spielbar“ – die Karte fragt nach dem Lektionszug; Randfall, ohne eigenen Test (die Sandbox in te.test.mjs kennt
  `planKarte` nicht). Keine Zugkarte steht auf einer Tafelstellung. Musterkarten: der Systemzug läuft dort als Verwechslung (`verwandte`, „Gesucht war“) – das ist die
  Übung, wie `soll`, unverändert. Vertiefung: „Weg ausspielen“ läuft über `coachLauf`/`vertiefen`, also über `satz` und `kette`; ihre Fragen
  (vertiefung-lauf.js `urteil`, ohne Baum) fragen nach dem Zug der Linie, „Gesucht war“ ist dort die Übung wie `soll`; VT.8 `fehlerU`
  nicht geändert. Keine neuen festen Sätze. Tests: `tests/coachpartie-abwaegen-kette.test.mjs` (8, darunter alle Vorratspakete: kein
  Repertoirezug und kein Systemzug abwertend), `coachpartie-co5` angepasst (kRep → Plan).
- **Scheibe 5 (cebd4c0, 1aa270c):** (d) Absicht des Gegners. `gegnerAufbau(fen, {B, begleiter, soll})` in `coachpartie.js`, Quellen in dieser
  Reihenfolge: Tafel `ABWAEGEN` (gegner), Begleiter (`gegnerplan`, nach EPD), Sätze der Baum-Notizen dieser Stellung (Plan, Übergang),
  deren Gegenstand der Gegner ist („Weiß …“, „Schwarz …“, „Sein …“) und die keine Auswahl aufzählen (nicht „kann“, „drei Wege“). Der
  Plan der Stellung davor zählt nicht (er sagt den nächsten Gegnerzug voraus und stimmt nach einem anderen nicht: „Weiß holt c4 mit a4 und
  e3 zurück“ stand sonst nach 9.e4). Nie ein Satz mit dem erwarteten Zug oder einer Ankündigung. `runde` sagt ihn nur, wenn der Name neu ist,
  gleich hinter „Der Gegner spielt …“ und vor der Frage; er ersetzt dort die Bausteine des Zugs, nicht eine Drohung oder die Notiz der
  Übung (eine Zeile mehr nur, wo etwas droht). Steht er schon in einem Hinweis oder im Begleiter-Satz, kommt er einmal. Die Abwägung
  wiederholt ihn danach nicht (`schon` enthält die Lage). Den Begleiter bekommt die App über `coQuellen` (`begleiter: BG`, app.js, 1 Zeile). Keine eigenen Pläne aus den Notizen (die nennen oft den Zug).
  **Abdeckung** (`node tools/co-absicht.mjs [n]`): 390 benannte Stellungen (eigene Stellung, an der der Name neu ist), **14 mit
  Absichtssatz, gewichtet mit der Erreichwahrscheinlichkeit 2,2 %** (Begleiter 10, Baum 4; Tafelstellungen sind nicht benannt). Je System:
  London 11/57, Italienisch 0/141, Caro-Kann 1/40, Slawisch 1/60, Nebenzüge 1/57, Beschl. Drache 0/35. Mit Sätzen für die 30
  wahrscheinlichsten Lücken stiege sie auf 67 %, mit 50 auf 78 %. **Lücken, die 25 wahrscheinlichsten** (Erreichwahrscheinlichkeit,
  System, Name, Weg): 64 % caro Königsbauernspiel (e4); 51 % london Damenbauernspiel (d4 d5); 50 % ital Königsbauernspiel (e4 e5);
  33 % ital Königsspringerspiel (e4 e5 Nf3 Nc6); 30 % bdrachen Sizilianisch (e4 c5 Nf3); 25 % caro Caro-Kann (e4 c6 d4); 24 % slav
  Damenbauernspiel (d4); 21 % caro Caro-Kann (e4 c6 Nf3); 16 % london beschl. London (d4 d5 Bf4 Nc6); 13 % caro Vorstoß (e4 c6 d4 d5 e5);
  12 % london beschl. London (d4 d5 Bf4 Nf6); 12 % london Indisch (d4 Nf6); 11 % ital Sizilianisch (e4 c5); 11 % ital Zweispringerspiel
  (… Bc4 Nf6); 11 % ital Skandinavisch (e4 d5); 10 % bdrachen Bowdler (e4 c5 Bc4); 10 % london Horwitz (d4 e6); 9 % bdrachen offen
  (e4 c5 Nf3 Nc6 d4); 9 % bdrachen Old Sicilian (… Nc6 Bc4); 9 % ital Giuoco Piano (… Bc4 Bc5); 9 % ital Französisch (e4 e6); 8 % london
  Englund (d4 e5); 8 % london beschl. London (d4 d5 Bf4 Bf5); 8 % ital Caro-Kann (e4 c6); 8 % ital Skandinavisch Mieses-Kotrč (… exd5
  Qxd5). Die übrigen 351 nennt das Werkzeug.
  Tests: `tests/coachpartie-absicht.test.mjs` (6: Tafel am Pilot, Begleiter einmal und ohne Bausteine, Baum-Notiz bei Caro-Kann Vorstoß
  mit Nf3, kein Satz ohne neuen Namen, Abdeckung mit Untergrenze und Filtern), `coachpartie-abwaegen-lauf` angepasst (Gegner-Satz einmal,
  vor dem Urteil, wenn der Start den Namen neu macht).
- **Scheibe 6 (bereit 1a39bd4, Arbeit in 0dd2d60 und 7522114, main d34a248 hereingeholt): Browserprüfung 390×800, Doku, CO.11 erledigt.** Playwright, Chromium headless,
  Port 8981, Service Worker aus, Skripte unter `/tmp/co7/` (`abw.mjs`, `spar.mjs`, `paar.mjs`; nicht im Repo). Gegnerzüge im Test
  erzwungen (Route auf `coachpartie.js` `gegnerZug` bzw. `baum.js` `waehle`), sonst nichts instrumentiert. In zwei Läufen
  „ERR_CONNECTION_REFUSED“, weil der Testserver am Zeitlimit endete; nach dem Neustart alle Fälle (Italienisch Lg4 mit Plan und mit
  „Warum?“, Italienisch Sf6, London Sbd2/Lxb8, Sparring) noch einmal gleichzeitig gelaufen: keine Seiten- oder Konsolenfehler.
  | Prüfung | Ergebnis |
  |---|---|
  | Coach-Partie Italienisch 4…Lg4, d3 gespielt, „Mit d3 weiter“ / „Mit Db3 weiter“ | **erfüllt.** „Das ist dein Plan.“ vorn, keine Zahl; Aufbau, Gegenvorschlag, Folge auf dem Brett, „Zurück zur Stelle“, Frage, Begründung (grün/Hinweis), Wahl als Paar (2 × 178 px). Mit Db3 geht es nach Db3 weiter (Engine antwortet). Zweimal gelaufen. |
  | Italienisch 4…Sf6 (d3 / Sg5), London …Lf5, …e6, …c5 (Sbd2 / Lxb8) | **erfüllt.** wie oben; Wahl „Mit Sbd2 weiter“ / „Mit Lxb8 weiter“ als Paar. |
  | Die drei Antworten in `#acts.reihe` | **erfüllt.** nowrap, overflow-x auto, 783–1209 px breit, keine abgeschnitten, keine hervorgehoben, gemischt; der zweite Knopf ist am Rand angeschnitten und zeigt, dass es weitergeht. |
  | Vertiefung: Wahl mit „Zur Auswahl“ als drei Knöpfe ‚paar‘ | **erfüllt.** je 117 px, zweizeilig („Mit Sbd2 / weiter“), nichts abgeschnitten; Antworten + „Zur Auswahl“ als Reihe (4). Gemessen mit `.vtl` und den Knöpfen in `#acts` (der Weg bis „Weg ausspielen“ an London 5…c5 ist von Hand nicht stabil erreichbar; der Ablauf selbst läuft über `coachLauf`, oben geprüft). |
  | Sparring über den Zweig 1.e4 bis 4…Lg4 | **erfüllt.** Plan vorn, Abwägung, „Mit d3 weiter“: der Baum geht weiter, 6 von 6 Zügen richtig. Der neueste Satz bleibt bei Frage und Wahl ganz sichtbar (`satzGanz`). |
  | „Warum?“ an d3 nach 4…Lg4 | **erfüllt.** „So geht es nach d3 weiter: …“, dann „Das ist dein Plan.“ und der Satz der Tafel, erst danach die verlockenden Züge mit Bauern. |
  | (d) London nach 1.d4 d5 2.Lf4 c5 | **erfüllt nach Korrektur.** „Mit ...c5 greift Schwarz sofort deinen Bauern d4 an.“ stand gleich hinter dem Zug, aber nach 3…e6 ein zweites Mal (der Name wechselt von „…, Steinitz Gegengambit“ zurück auf „beschleunigt London-System“, der Begleiter hat dort denselben Gegnerplan). Jetzt merkt sich die Runde, was `gegnerAufbau` gesagt hat (`aufbauGesagt`), und der Begleiter wiederholt es nicht; umgekehrt nimmt `gegnerAufbau` keinen Satz, den die Lage schon gesagt hat (`lageGesagt`). Andere Sätze des Begleiters (Drohung, „Meist kommt hier …“) bleiben unberührt. |
  | Doppelung in der Abwägung | **behoben.** Nach dem Gegnerzug 4…Lg4 sagte die Lage „Lg4 fesselt den Springer auf f3 an die Dame.“, die Abwägung gleich danach „Schwarz fesselt mit Lg4 den Springer f3 an die Dame.“. Ebenso nach 4…Sf6: „Sf6 droht …Sxe4.“ und „Schwarz greift mit Sf6 den Bauern e4 an.“. Jetzt meldet der Schritt `absicht` (die Lage hat gesagt, was der letzte Gegnerzug will), und `abwaegenZeigen` lässt dann den Satz der Tafel zum Gegner weg; zusätzlich entfällt jeder Satz, dessen Inhaltswörter (ohne Füllwörter) alle in einem schon gesagten Satz stehen. Im Sparring und bei Start auf der Stelle (keine Absicht in der Lage) bleibt der Satz. |
  Tests: `coachpartie-absicht` +1 (Gegnerplan einmal je Runde bei Namenswechsel), `coachpartie-abwaegen-lauf` +2 (Fesselung bei 4…Lg4,
  Drohung bei 4…Sf6); alle drei ohne die Korrektur rot. Nebenbeobachtung, nicht geändert: Die Notizen des Baums schreiben „...c5“ mit drei Punkten, die
  übrigen Sätze „…Sc6“ (repertoire.json bleibt, wie es ist; der Schlüssel der Vertonung passt zur Notiz).
  docs/coachpartie.md: Einleitung des Abschnitts CO.11 neu, dazu Sprache (`planZug`, `planKopf`, `planKarte`), Absicht des Gegners
  (`gegnerAufbau`, Quellen, einmal je Runde), Abdeckung (`tools/co-absicht.mjs`) und der Befund oben. Keine neuen festen Sätze.
- co-q6 beantwortet (ja, 60 statt 30): neuer Punkt CO.12.

## CO.12 Was der Gegner vorhat (29.12., erledigt)

- **Abdeckung vorher** (`node tools/co-absicht.mjs 60`, vor jedem Satz): 390 benannte Stellungen, 14 mit Satz (Baum 4,
  Begleiter 10), gewichtet 2,2 %. Die 60 wahrscheinlichsten Lücken stehen eingefroren in `tests/coachpartie-absicht12.test.mjs`
  (`ZIEL`): London 12, Caro-Kann 9, Slawisch 5, Italienisch 23, Sizilianisch/Beschleunigter Drache 11 (nicht in der Reihenfolge des
  Auftrags genannt, kommt als fünfte Gruppe).
- **Scheibe 1 (96c340c, Nachtrag Richtigkeit, bereit siehe Beiblatt): London 12 von 12.** `absicht.json` (`{<EPD>: {t, s}}`, Schlüssel per `Co.epd`
  erzeugt), vierte Quelle von `gegnerAufbau(fen, {…, absicht})` als `quelle:'absicht'`, hinter dem Baum. Begründung der Stelle:
  der Test verlangt, dass kein Schlüssel eine Stellung ist, die Tafel, Begleiter oder Baum schon abdecken; damit ist die Reihenfolge
  gleichgültig und die 14 bisherigen Sätze bleiben unverändert. Weitergabe: `runde` gibt `q.absicht` mit, `app.js` `coQuellen`
  lädt `absicht.json` (eine Zeile, über `need`), die Vertiefung bekommt sie über `coachLauf` mit `coach:coQuellen`. `sw.js`: nur
  die Dateiliste. `tools/co-absicht.mjs` zählt die neue Quelle.
- **Prüfung je Satz** (Test): jede genannte Figur steht auf ihrem Feld („dein …“ in der eigenen Farbe), jeder genannte Zug des
  Gegners („...X“) steht in einem Weg des Prüfeintrags und ist der Reihe nach legal (eigene Züge übersprungen: Zugseite getauscht),
  jedes Feld des Satzes ist im Eintrag genannt und wird mit chess.js geprüft (Angriff, Deckung, leere Felder), höchstens 200
  Zeichen, höchstens zwei Sätze, kein `kann`, `?`, Falle, Achtung, kein erwarteter Zug (`enthaelt`, englisch und deutsch).
  Zweiter Durchgang Sprache: vier Sätze geglättet (Komma-Reihung, doppeltes „und“). Zweiter Durchgang Richtigkeit, Regel jetzt im
  Test: jede Behauptung gilt in der Stellung nur mit den Zügen des Gegners, ohne eigenen Zug; ein Ziel („gegen b2“, „zielt auf c2“)
  ist angegriffen **und** öfter angegriffen als gedeckt (`schwach`). Dabei gestrichen: 1.d4 c6 „Oft zielt danach ...Db6 auf b2.“
  (b2 deckt dort noch Lc1, schwach erst nach Lf4 = dem erwarteten Zug). Englund neu: „…greift mit dem Bauern e5 deinen Bauern d4
  an und setzt auf schnelle Entwicklung mit ...Sc6 und ...Lc5.“ (vorher ...De7 „bringt die Figuren ins Spiel“ – falsch, sie verstellt
  Lf8; kein Wort zum Bauernangebot oder zur Damenfalle, sonst verriete der Satz dxe5).
- **Abdeckung nach Scheibe 1:** 26/390, gewichtet **19,4 %** (Absicht 12, Baum 4, Begleiter 10); London 23/57.
- **Scheibe 2: Caro-Kann 9 von 9** (Gegner ist Weiß). Züge des Gegners ohne Punkte wie in den Notizen des Baums („mit Sf3 und c3“);
  der Test erkennt sie jetzt nach Farbe: Figurenzüge, Schlagzüge, Rochaden immer, ein bloßes Feld nur, wenn es als Bauernzug in einem
  Weg steht (sonst Feld); kein „...“ und keine englische Figur bei Weiß. Folgezüge aus `vorrat/caro.json` geprüft (z. B. nach 2.Nf3 d5
  ist exd5 häufiger als Sc3, darum kein „oft Sc3“; nach 2.Sc3 d5 ebenso kein „oft Sf3 und d4“, nur „hält er sich offen“). In der
  Hauptvariante „kurz rochieren“ gestrichen: der Vorrat sagt dazu nichts Eindeutiges, und nach Sg3, h4, h5 rochiert Weiß oft lang. Nicht verraten: kein d5 in den vier Stellungen vor ...d5, kein Läufer c8 vor
  ...e6 in Vorstoß und Hauptvariante, kein Wort zum Zurücknehmen im Abtausch. Ziele auf f7 (Hillbilly, Apocalypse) erst mit Dh5/Df3
  im Weg schwach (2:1). Gegenproben (Weg ohne genannten Zug, Feld fehlt) schlagen fehl. Zweiter Durchgang: Dativ („der Dame und dem
  Läufer f1“), „Der Springer e5 steht schon früh in der Mitte“ statt „springt“, „f7, das nur dein König deckt“.
- **Abdeckung nach Scheibe 2:** 35/390, gewichtet **38,6 %** (Absicht 21, Baum 4, Begleiter 10); Caro-Kann 10/40.
- **Scheibe 3: Slawisch 5 von 5** (Gegner ist Weiß). Folgezüge aus `vorrat/london.json` (nach 1.d4 d5: c4 29 %, Lf4 26 %, Sf3 16 %;
  nach 2.Lf4 Sf6: e3 59 %, Sf3 25 %), `vorrat/ander.json` (nach 2.Sf3 c6: e3, Lf4, Sc3, c4) und `vorrat/slaw.json` (nach 2.c4 c6:
  Sc3 49 %; nach 3.Sc3 Sf6: Sf3 37 %) – darum „am häufigsten Sc3“ bzw. „Sf3“, nach 2.Sf3 kein „oft“, nur „lässt Weiß noch offen“.
  Nicht verraten: kein d5 vor ...d5, kein c6 vor ...c6, kein f6 und kein Lg5 vor ...Sf6. Nach 3.Sc3 kein „gegen d5“ (2 Angreifer,
  2 Verteidiger), nur „greift an“. Gegenproben (Weg-Zug fehlt, Feld fehlt) schlagen fehl. Zweiter Durchgang: Zeitform beim Läufer
  f4 („ist schon draußen, bevor e3 ihn einsperren würde“), „deckt das Feld e4“.
- **Abdeckung nach Scheibe 3:** 40/390, gewichtet **44,2 %** (Absicht 26, Baum 4, Begleiter 10); Slawisch 6/60.
- **Scheibe 4a: Italienisch 12 von 23** (Gegner ist Schwarz, Züge mit „...“), die 12 wahrscheinlichsten der Ziel-Liste. Anteile ab
  2...Sc6 aus `vorrat/ital.json` (nach 3.Lc4: Sf6 33, Lc5 27, h6 18 %; nach 4.d3 im Zweispringerspiel: Lc5 46, h6 15, d5 14 %; nach
  4.c3 im Giuoco Piano: Sf6 52, d6 29 %; im Pianissimo nach 5.c3: O-O 34, d6 27 %), davor aus `human.json` (nach 1.e4 e5 2.Sf3: Sc6 64 %;
  nach 1.e4 c5 2.c3: Sc6 42, d6 15, e6 15 %) – darum „meist“, „am häufigsten“, „seltener“, „oft“ nur dort (im Pianissimo nur „oft“).
  Nicht verraten: kein f3 nach 1...e5, kein c4 nach 2...Sc6, kein c3 nach 1...c5, 3...Lc5 und 4...Lc5, kein d4 nach 1...e6, 1...c6,
  2...d6, 3...h6, kein d5 nach 1...d5 (darum nur „greift e4 an“), kein d3 und kein Wort zum Angriff auf e4 im Zweispringerspiel, nichts
  zur gefährdeten Dame nach 2...Dxd5, nach 3...h6 kein Läufer c1 (käme erst nach dem eigenen d4 nach g5). Lc5 im Giuoco Piano nur
  „blickt auf f2“ (1 Angreifer, 1 Verteidiger, nicht schwach); nach 1...c5 kein „gegen e4“ (c5 greift e4 nicht an). Gegenproben
  (Weg-Zug fehlt, Feld fehlt, falsche Zugliste des Läufers) schlagen fehl. Zweiter Durchgang: „mit ...O-O rochieren“ doppelt, „ohne
  Schwächen“ unbelegt, ...d5 im Zweispringerspiel als „seltener“.
- **Abdeckung nach Scheibe 4a:** 52/390, gewichtet **65,7 %** (Absicht 38, Baum 4, Begleiter 10); Italienisch 12/141.
- **Scheibe 4b: Italienisch 23 von 23** (die übrigen 11: Russisch, Giuoco Piano mit 4...Sf6 und 4...d6, Alapin mit 2...Sc6,
  Caro- und Französisch-Vorstoß, Pirc, Philidor-Abtausch, Skandinavisch mit 3...Da5 und 3...Dd8, Modern). Anteile aus `vorrat/ital.json`
  (Giuoco Piano: nach 5.d3 O-O 34, d6 27 %; nach 4...d6 5.O-O Lg4 41, Sf6 22 %) und `human.json` nach dem erwarteten eigenen Zug
  (Französisch nach 4.c3 Sc6 56 %, nach 5.Sf3 Db6 48 %; Pirc nach 2.d4 Sf6 55 % → „am häufigsten“; Philidor nach 5.Sxd4 Sf6 28 %;
  Skandinavisch nach 4.d4: Da5 c6 41, Sf6 30 %, Dd8 Sf6 35, e6 24 %; Modern nach 2.d4 Lg7 87 %, nach 3.Sf3 d6 40 %). Ohne Anteil, weil
  der erwartete Zug die Antworten bestimmt: Alapin (nach 3.d4 fast nur ...cxd4, darum nur „hält sich offen“) und Caro-Vorstoß (nach
  4.h4 e6 38, h6 32, h5 21 %, darum ohne „meist“). Nicht verraten: Russisch kein e5, Giuoco Piano 4...Sf6 kein Angriff auf e4 (soll d3),
  Philidor kein d4, Französisch kein c3, Caro kein h-Bauer. Gegenprobe (Weg-Zug ...d6 bei Modern fehlt) schlägt fehl.
  Untergrenze in `coachpartie-absicht.test.mjs` 52 → 63. Zweiter Durchgang: Russisch ohne „die Stellung ist noch spiegelbildlich“
  (hieße auch: Sf3 greift e5 an, das verriete Sxe5); Philidor-Abtausch wiederholte den Satz zu 2...d6 (Läufer f8 nur e7) und schrieb
  ...Le7 die Sicherheit des Königs zu, jetzt nur die Folge ...Sf6, ...Le7, ...O-O mit Anteilen. Giuoco Piano 4...Sf6 und
  Skandinavisch 3...Dd8 nennen nur die Folge mit Anteilen, ohne Plan: angesehen und so gelassen (der Angriff auf e4 verriete d3).
- **Abdeckung nach Scheibe 4b:** 63/390, gewichtet **70,7 %** (Absicht 49, Baum 4, Begleiter 10); Italienisch 23/141.
- **Scheibe 5: Sizilianisch 11 von 11** (Gegner ist Weiß, Züge ohne Punkte): 2.Sf3, Bowdler 2.Lc4, offen 3.d4, Old Sicilian 3.Lc4,
  3.Sc3 und 3.c3, Smith-Morra 2.d4, geschlossen 2.Sc3, Rossolimo 3.Lb5, Alapin 2.c3, Beschleunigter Drache Abtausch 5.Sxc6. Eine
  Vorrat-Datei gibt es für Sizilianisch nicht, Anteile darum aus `human.json` nach dem erwarteten eigenen Zug (2.Sf3 Sc6: d4 31, Lc4 30 %;
  2.Lc4 e6: Sf3 35, d3 19 %; 3.Lc4 e6: O-O 22, d3 20, d4 17, c3 14 %; 2.Sc3 Sc6: Sf3 45, Lc4 17, f4 11 %; 3.Lb5 g6: Lxc6 43, O-O 23 %;
  5.Sxc6 bxc6: Sc3 41, Lc4 20, Dd4 11 %; 2.d4 cxd4: Dxd4 60, c3 25 %). Schwelle einheitlich: ab 20 % „oft“, darunter „seltener“. Ohne
  Anteil, weil der erwartete Zug die Antwort bestimmt: 3.d4 (cxd4, dann fast nur Sxd4) und beide c3-Stellungen (nach ...Sf6 meist e5,
  das verriete den Springer). Nicht verraten: kein Feld d4 nach 2.d4 und 3.d4 (soll cxd4) und kein „öffnet die Mitte“ dort, kein c6 nach
  5.Sxc6, kein Wort zum fehlenden Sc3 in den c3-Stellungen (verriete den Angriff ...Sf6 auf e4), kein f7 beim Bowdler (verriete ...e6).
  Dd4 nach 5.Sxc6 greift h8 an und h8 ist ungedeckt (geprüft). Gegenproben (Weg-Zug f4 bei 2.Sc3 fehlt, Feld e5 bei Rossolimo fehlt)
  schlagen fehl. Untergrenze 63 → 74. Wiederholung zwei Halbzüge davor geprüft (auch der Caro-Satz zu 1.e4, der an derselben EPD steht):
  3.d4, 3.Sc3 und 3.c3 wiederholten den Satz zu 2.Sf3 (d4 vorbereiten, Lc4 gleich oft), 2.d4 und 2.c3 den zu 1.e4 („zwei Bauern in der
  Mitte“); umgeschrieben. Zweiter Durchgang: Wortstellung „entwickelt sich Weiß“, Häufigkeitswörter auf die Schwelle gebracht.
- **Abdeckung nach Scheibe 5:** 74/390, gewichtet **81,8 %** (Absicht 60, Baum 4, Begleiter 10); Sizilianisch 11/35.
- **Scheibe 6 (57068fb, 6c546bc):** Die „Namenskarte“ ist die Karte hinter dem Namen in der Kopfzeile (`vtEl`, `Vt.karte`); sie zeigt
  den Satz jetzt als Zeile `absicht` nach Zug und Anteil. Sparring: `Co.sparAufbau` sagt an jeder eigenen Stelle mit neuem Namen im
  Baum, was der Aufbau des Gegners will (Reihenfolge wie `gegnerAufbau`, nie mit dem erwarteten Zug, nichts doppelt zu Begleiter und
  Hinweisen; ein Satz der Tafel kommt danach in `abwaegenUeben` nicht noch einmal). `absicht.json` lädt `baumHol`, `ctxB` gibt
  `absicht` und `begleiter` mit. Die Muster-Karte sagt keinen Namen an und bleibt ohne. Vertiefung bekommt die Datei schon über
  `coQuellen`. Tests: `tests/coachpartie-sparring12.test.mjs` (3). Gate auf dem Merge mit main: 1354/1354, check grün.
  Keine neuen festen Sätze. **CO.12 abgehakt; alle CO-Punkte erledigt.**

## Nächster Schritt

Nichts offen: alle CO-Punkte in TASKS.md sind abgehakt (Beiblatt `done: true`). Offen bleibt nur die Verdrahtung unter `wiring`
(Integrator: Audio der festen Sätze, docs/kompetenz.md).
