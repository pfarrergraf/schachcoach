# Spur KB – Pilot-Hauptfilm London (`e-london`)

## Stand

- **KB.1 erledigt**: `kurse/e-london.json` (12 Kapitel, 71 Schritte, 8 Fragen, davon 5 mit `karte`), Werte in
  `kurse/e-london.wert.json` (122 Stellungen, Stockfish 3 s, 4 Fäden). `node tools/kurs-pruef.mjs e-london`: gut, nur die
  Hinweise des Nachtrags (Merkspruch, Fallen, Muster), die KB.2 schließt. Test: `tests/kurse-london.test.mjs` (Prüfung ohne
  Fehler, Matt am Ende des Hauptfilms, Partiezüge ab Halbzug 15 gleich der Quelle, Zugumstellung, 6–12 Fragen im Kern,
  ≥ 4 Karten, Fragen nennen die Lage, kein SAN im Sprechtext, Stufen-Zahlen gleich `kurse/stufen.json`, Durchlauf mit
  `kurse-lauf.js` bis zum Ende).
- Aufbau: Schockeinstieg mit der Aufgabestellung → Läufer zuerst (Frage Lf4, Stufen-Tafel) → Pyramide (Stufen-Tafel, Frage Sbd2)
  → Zentrum hält (Frage exd4, Buchende, Zugumstellung, Plan beider Seiten) → Läufer und Springer werden aktiv (Frage Lb5 mit
  Fehlzug Ld3 und Widerlegung Lxd3, Frage Se5) → alle Figuren ins Spiel (Frage Dg3 mit Fehlzug Dh5/Lxh5) → Mitte bricht auf
  (Frage Sd6 mit Fehlzug Txe8+ und Widerlegung) → Wendepunkt (32.Tc5? und 32…Dc1+??) → Verwertung (Frage Df7) →
  „Was droht“ (Drohung Dxg8+ … Tf8#, gehört zum Hauptfilm, eigene fen mit Weiß am Zug) → beste Verteidigung nach Stockfish bis Dh8# → Mitnehmen.
- Dauer nach `kurs-film.mjs e-london --plan` (Lesezeit, ohne Stimme): Kern 12,2 min. Kapitel 51–98 s; kürzer sind nur
  der Einstieg (22 s, gewollt), „Was droht“ (33 s) und „Was du mitnimmst“ (19 s, bekommt in KB.2 die Merkspruch-Tafel).
- Zugzeichen nach den eigenen Werten (nicht nach ke-Tiefe 26): Te8?!, Tb3?! (Weiß, stärker b4), Lc2?!, Tc5? (stärker De1),
  Dc1+??, Lb1?!, Tf8?!, d5?! (stärker Sg6+), a2?!. e5 bleibt ohne Zeichen (eigener Wert 3,0, an der Grenze).
- Abweichung von TASKS: Drohung und beste Verteidigung tragen Herkunft **E** (Stockfish), nicht S; S heißt laut format.md
  Statistik, und ke führt die Folgen mit E.
- Stufen-Aussagen nur mit Daten und n: nach 2.Lf4 auf 1400 g6 28 %, d5 24 % (n = 1020); nach 3.e3 c5 nur 8 % (n = 737);
  die Buchendstellung kam auf 1400–2000 nur 18 Mal vor → „nicht erfasst“.

- **KB.2 erledigt** (Nachtrag, 18 Teile, 111 Schritte, 13 Fragen, `kurs-pruef`: gut, 2 Hinweise):
  - Abweichungen (3, `art:'abweichung'`): „Gegen den Bauern auf g6“ (häufigste Antwort auf 1400, Frage h3), „Schwarz will deinen
    Läufer tauschen“ (e6/Ld6, Frage Lg3, dann Aufbau bis e5 und das **Gegenbeispiel** = mu `london-nein`: h3?! Lb7, Lxh7+?? Kxh7
    Sg5+? Lxg5, Bilanz, besser die Rochade), „Der Läufer auf f5“ (Frage Db3 gegen b7, Stockfish-Alternative Ld3 genannt).
    Das „geht“ ist mu `london-ja` (Test hält beide Stellungen gegen `kurse/plan/muster.json`).
  - Fallen: „Das griechische Geschenk“ (`fuer:'w'`, Frage h4 mit Fehlzug Lxh7+, Bb7??, Lxh7+, Sg5+, Kg8/Lxg5 enden matt,
    `haeufig {n:31, stufe:'2500+'}` aus stufen.json, Text: Vereinsspieler nicht erfasst, Verteidigung h6) und „Der vergiftete Läufer“
    (`fuer:'b'`, Lf5 als Köder, Dxf5?? Dxb2 … Dxa1, Verteidigung Dc1, ohne `haeufig`: Stellung nicht in stufen.json, Text „nicht erfasst“).
  - Vertiefung „An Dings Stelle“ (`tiefer`, 1800): ke-Frage 1, De1 statt Tc5, Fehlzug Tc5 mit Widerlegung Dxc3.
  - Lesung 2 eingearbeitet: Ratesatz vor 32…Dc1+, „Ab jetzt sitzt du auf Dings Platz“, Ding nur bei Abweichung/Fehler,
    Gründe zu Lb1?! und Tf8?!, Zweck statt Zugliste in „Alle Figuren ins Spiel“ und „Die Mitte bricht auf“.
  - Wendepunkt: Tc5 nur „Fehler“, dann Ratesatz, erst bei Dc1+ die Auflösung (c3 ungedeckt), De1 nur in der Vertiefung.
  - Dauer (kurs-film --plan, Lesezeit): Hauptfilm 13:16 min, Nebenteile 6:28 min; das Quer-Video (`kern()` = alles außer `tiefer`)
    dauert 19:38 min, das Werkzeug meldet „länger als 15 Minuten“ (Frage kb-q1). Längstes Kapitel 120 s.
  - Merkspruch `e-london` in `kurse/merksprueche.json`; `kurzfassung` [1,2,4] = 170 s hochkant (kurs-film --plan);
    Übungen ab Buchende (+0,14, ziel remis, 15 Züge) und vor 44.Df7 (Matt in 9, ziel matt, 10 Züge).
  - Zeichen nach eigenen Werten: Lxh7+ im Fallenfilm ohne `!` (verliert 5,3 bei 3 s), Kg6 Dc2+ nur als Pfeile (Werte bei 3 s
    widersprüchlich, Kg6 ist laut tieferer Rechnung der beste Zug).
  - Offene Hinweise: kein Musterkurs `m-griechisches-geschenk` (mu/ka), Falle „Der vergiftete Läufer“ ohne `haeufig` (sf: Stellung
    nach 7…Lf5 nicht in stufen.json). Tests: `tests/kurse-london.test.mjs` (11 Tests).

- **Merge main (30.12.)**: Konflikt `kurse/merksprueche.json` gelöst (e-london und m-griechisches-geschenk beide behalten).
  sf zählt jetzt die Stellung nach 7…Lf5: Falle „Der vergiftete Läufer“ trägt `haeufig {n:20, stufe:'2200'}` (online 2100–2399;
  2500+ hat n = 4877, verlangte aber einen `anteil`, und der Anteil von Dxf5 ist dort nicht ausgewiesen, nur Dc1 99,6 %).
  Text: „zwischen 2100 und 2400 nur 20 Mal … ab 2500 viel öfter, fast immer Dc1 … deiner Stufe nicht erfasst“. Beide alten
  Hinweise erledigt (Musterkurs liegt auf main); `hinweise` und `pruefe` von e-london leer, im Test gehalten.

- **kb-q1 umgesetzt (30.12., 6aab4ee9)**: Die drei Abweichungen (g6, Läufertausch Ld6, Lf5) tragen `tiefer:true, stufe:1600`;
  Quer-Video = Hauptfilm + beide Fallen, `node tools/kurs-film.mjs e-london --plan` 15:04 (vorher 18:00), ohne Bündeln im
  Mittelteil; hochkant [1,2,4] 2:34. Schlusssatz in „Was du mitnimmst“ nennt die drei Vertiefungen und den Link; kurs-meta.mjs
  listet alle vier Vertiefungen mit `#kurs=e-london&zug=<nr>` in der Beschreibung. Falle „Das griechische Geschenk“ beginnt
  ohne Rückbezug („Dieselbe Stellung noch einmal“ → Herkunft Ld6/Lg3). Kern: 9 Fragen, 6 mit `karte`. Test hält: Abweichungen
  tiefer mit Stufe über dem Kurs, echte Vertiefung 1–2 ab 1800, `kern(K)` ohne Abweichung, beide Fallen drin. Gate grün (1722).
  Offen fürs Video: Das Gegenbeispiel zum griechischen Geschenk (Sg5+ Lxg5) liegt jetzt in der Vertiefung; im Video bleibt nur
  die Hälfte, in der es geht (die Frage nach h4 sagt aber, warum sofort zu früh ist).

- **KB.3 erledigt (30.12.)**: Durchsicht am Brett mit `tests/kurse-london-sicht.mjs` (Playwright, nicht im Gate; Server
  `python3 -m http.server 9000`), 390×800, 412×790, 1280×800, je hell und dunkel, jeder Durchgang ein frischer Besuch:
  Einstieg, Statistik-Tafel, Frage vor der ersten Vertiefung (hell „Ja, zeigen“ → Teil „Gegen den Bauern auf g6“, dunkel
  „Nein, weiter“ → „Die Pyramide“), dann alle 13 Fragen je einmal mit dem verlockenden Fehlzug (`w`, sonst ein naheliegender Zug
  → `sonst`) und danach richtig. Gemessen: Brett ganz im Bild, letzte Blase sichtbar, Knöpfe im Bild, kein waagrechtes Scrollen,
  Tafel ganz sichtbar, Grund bzw. sonst-Satz und „Richtig.“ erscheinen. Ergebnis: 6 × 48 Bilder, **alles sichtbar, keine
  Seitenfehler**. Bilder: `/tmp/kurse-london-sicht/<B>x<H>-<light|dark>-<film|tafel|tiefer|tiefer-ja|tiefer-nein|f<nr>-frage|f<nr>-fehler|f<nr>-widerlegung|f<nr>-richtig>.png`.
  Angesehen: `390x800-light-{tiefer,tafel,f32-widerlegung,f20-fehler}`, `390x800-dark-{tafel,f80-widerlegung}`,
  `412x790-dark-tiefer-nein`, `412x790-light-f100-richtig`, `1280x800-light-tafel`, `1280x800-dark-f59-fehler`.
  Widerlegungen laufen am Brett (Lxh7+? → Lxg5 mit rotem Pfeil, Txe8+? → Turm mit Schach auf e1, Ld3? → Lxd3).
- Befunde aus der Durchsicht, behoben:
  - Die drei Statistik-Sätze nannten keine Erkenntnis (kb-stat1). Jetzt: „Online kommen auf jeder Stufe drei Antworten fast gleich
    oft: der Bauer nach g6, nach d5 und nach e6.“ (dazu ein Satz: Großmeister am Brett ziehen d5 fast doppelt so oft wie g6, 40 zu 21 %, n 161) · „Je stärker die Spieler, desto öfter kommt jetzt der Bauer nach c5.“ (8, 10, 13,
    21, 35, 57 % von 1400 bis 2500+) · „In den Daten ist diese Stellung selten.“ Neuer Test hält jede Aussage gegen
    `kurse/stufen.json` (Online-Stufen mit n ≥ 100 und die GM-Reihe n 161; beim c5-Satz fehlt GM, n 82). Ein Schritt mehr: Hauptfilm-Schritte ab 8 um eins verschoben, Quer-Video 15:16, hochkant 2:47. „nur 24 Prozent“ → „24 Prozent“.
  - `sonst` in roter Warnblase sagte „Das ist spielbar“ (Frage Sbd2) bzw. „Das geht auch“ (Frage Db3) zu *jedem* anderen Zug,
    auch zu groben Fehlern. Jetzt neutral: „Im Londoner System geht dein Springer von b1 nach d2. So bleibt das Feld c3 frei für
    deinen Bauern.“ · „Die schärfste Idee ist die Dame nach b3. Dort greift sie den Bauern auf b7 an.“
- Schwächen des Werkzeugs und Folgen (unter `wiring`): Gesprochene Sätze geändert (drei Statistik-Sätze, neuer GM-Satz, zwei
  `sonst`, „nur 24 Prozent“): Stimmen und Probefilm von kf sind dafür veraltet. Die Tafel blendet unter 470 px Containerbreite den dritten Zug aus (`style.css:250`);
  das gilt bei allen drei Größen, auch bei 1280×800 (Gesprächsspalte ca. 400 px). e6 ist darum nur auf 1800 sichtbar, obwohl der
  Satz drei Antworten nennt. Nach „Nein, weiter“ springt der Film hinter Teil 3 zu „Die Pyramide“ (im Browser geprüft); dass die Wahl
  auch „An Dings Stelle“ und die anderen Vertiefungen auslässt, folgt aus `kurse-lauf.js` (`weg`, `wahl===false`), nicht aus dem Lauf. Der Kurstitel wird auf 390/412 im Kopf abgeschnitten („Londoner System: der Plan aus d…“).

- **KB.5 Schritt 1 (30.12., e8f97a18): Nacharbeiten aus PILOT OK in `e-london`** (kb-pilot1, kb-pilot2, Reste aus kb-gegen2/kb-quellen1):
  - Erste Tafel (nach Lf4, „drei Antworten fast gleich oft“, 1020/28/24 %, GM-Satz) liegt jetzt in der Vertiefung „Gegen den Bauern
    auf g6“; im Hauptfilm steht dafür „Schwarz hat jetzt mehrere gute Antworten. Dein Plan bleibt derselbe …“. Im Video bleibt eine Tafel
    (Pyramide, „Nur 8 Prozent … wie die Meister“), im ganzen Kurs zwei.
  - **Ausnahme vom Serienregel „erste Tafel nicht vor Minute zwei“**: Die Pyramiden-Tafel beginnt laut `kurs-film --plan` bei 1:12. Sie hängt
    an der Stellung nach 3.e3, KAI hat sie ausdrücklich behalten (03:37). Für die Serienkurse prüft ein Test `t0 >= 120` der ersten Tafel.
  - Gestrichen: Tafel „In den Daten ist diese Stellung selten“ (n 31) samt Satz, „nur 18 Mal … nicht erfasst“ (Buchende, jetzt „Ab hier zählt
    der Plan. Schwarz will …“), „zwischen 2100 und 2400 nur 20 Mal … nicht erfasst“, „In der App laufen sie … Beschreibung“. Die Datenlücken
    stehen jetzt in `quellen` (stufen). `haeufig` bleibt als Feld (wird nirgends angezeigt, grep über alle .js/.mjs/.html).
  - Personenbezug: „in deinen Partien schon“ → „Ding brauchte es nicht. Du solltest es kennen: das griechische Geschenk …“ (KAI-Fassung).
  - Fallen: je ein gesprochener Satz zu `gesund` („Die Falle ist gesund: Der Bauer nach h4 ist hier auch gegen die beste Antwort ein guter Zug.
    Stockfish mag ihn sogar am liebsten.“ – laut Plan h4 74 cp, bester anderer O-O 50; „Für Schwarz ist die Falle gesund: Der Läufer auf f5 ist
    auch gegen den richtigen Rückzug ein guter Zug.“ – Plan: Abstand 0 zu Sh5). Verteidigung h6: Springer darf nach g5, wird aber vom Bauern
    geschlagen. Material Falle 2: „einen Turm und den Bauern auf b2“. „Starke Spieler ziehen die Dame hier fast immer nach c1 zurück“ (2500+, n 4877, 99,6 %).
  - Schluss: Bedingung „hat dein Bauer auf e5 den Springer von f6 vertrieben“ ergänzt; letzter Satz „Mit diesem Plan hat Ding eine Partie um die
    Weltmeisterschaft gewonnen. Jetzt gehört er dir.“
  - Quellen: chess.com- und FIDE-Bericht als weitere `partie`-Quellen; Lichess-Adresse bleibt (stammt aus `kurse/plan/eroeffnungen.json` von ke).
    „Zum ersten Mal in einem Titelkampf“ steht nicht im Kurs.
  - Merkspruch: Kein Satz widerspricht „Erst der Läufer, dann e3: Sonst ist seine Freiheit vorbei.“ Der alte Spruch („Läufer raus, Pyramide bauen,
    dann alle Figuren zum König“) wird nicht zitiert; „Was du mitnimmst“ nennt dieselben drei Planschritte in Prosa (Inhalt, nicht der Reim).
  - Dauer: Quer-Video 14:32, hochkant [1,2,4] 2:19. `kurs-pruef`: gut (114 Schritte, 13 Fragen). Gate grün (1757 Tests, check.mjs in Ordnung).
  - Tests: `tests/kurse-london.test.mjs` neu „Regeln aus PILOT OK“ (≤ 2 Tafeln, im Film nur die Pyramide, keine Datenlücken- oder
    Personen-Sätze, Datenlücken in quellen, ≥ 3 Partie-Quellen, Schluss mit Satz); Fallen: `gesund` gesagt, `haeufig` gegen stufen.json.
  - Durchsicht am Brett 390×800 hell und dunkel (`GROESSEN=390x800 node tests/kurse-london-sicht.mjs`): alle 13 Fragen richtig und mit Fehlzug,
    **alles sichtbar**; die Tafel steht jetzt in „Gegen den Bauern auf g6“ (Bild `/tmp/kurse-london-sicht/390x800-light-tafel.png`). Ein Lauf über
    alle sechs Größen braucht mehr als 15 Minuten (erster Versuch an meiner Zeitgrenze abgebrochen, kein Befund).
  - Formatlücke für die Serie: `pruefe` verlangt, dass bei einer Frage die Kursseite am Zug ist (`kurse.js:223`). Eine Frage „aus Sicht der
    Seite, die fehlgreift“ ist darum nur möglich, wenn die Kursseite selbst fehlgreift; sonst bleibt der Ratesatz wie am Wendepunkt (unter `wiring`).

## KB.5 Schritt 2: e-italienisch (30.12., Commit a50574da, stand entwurf)

- `kurse/e-italienisch.json`: 15 Teile, 90 Schritte, 17 Fragen (11 im Hauptfilm, 9 mit `karte`). Hauptfilm = Hauptfolge von ke
  (`kurse/plan/eroeffnungen.json`, 60 Halbzüge bis Zug 31, Herkunft 40 × B, 20 × E wie im Plan); die Hauptfolge bleibt
  ausgeglichen, darum kein Wendepunkt: Die Spannung tragen die beiden Fallen. Der Schluss sagt offen, dass Weiß nach dem Hebel
  b6 einen Bauern weniger hat und Stockfish die Stellung ausgeglichen sieht.
- Fallen aus dem Plan: **Springer nach g4** (`fuer:'w'`, Köder c3 aus der Hauptfolge, Frage d4 mit Fehlzügen h3 und De2, gesund),
  **Dame nach f3** nach 4.Sg5 d5 5.exd5 Sxd5 (`fuer:'b'`, Sxd5 mit `?!`, nicht gesund, Verteidigung d4). Häufigkeit `haeufig`
  aus human.json (1200–1499, wie der Plan), im Sprechtext keine Zahl; die Lücke steht in `quellen`.
- Lehrstelle als Frage aus Sicht der Seite, die fehlgreift (Weiß, Df3): Vertiefung „Diesmal richtig“ (Stufe 1800, d4, Fehlzug Df3
  mit Widerlegung), wie „An Dings Stelle“ in e-london.
- Abweichungen (`tiefer:true`, 1600): Läufer c5 (Zugumstellung in den Hauptfilm), Bauer h6 (Planfrage 1: d4, Fehlzug c3),
  Bauer d6 (Planfrage 2: Db3, Fehlzug d4; Lg4 mit `?!`).
- Tafeln: Film nach 3...Sf6 bei 150 s („Je stärker die Spieler, desto öfter kommt hier der ruhige Bauer nach d3. Großmeister
  spielen ihn fast neun von zehn Mal.“, d3 steigt auf allen sieben Stufen); Vertiefung h6 („mehr als jeder sechste … Großmeister
  fast nur Springer f6 oder Läufer c5“). Beide Sätze im Test gegen `kurse/stufen.json`.
- Partiebezug: Caruana gegen Carlsen, Champions Chess Tour Finals 2023 (Schnellschach), aus `plan.partie`; ein Satz am Abzweig.
- Dauer (`kurs-film --plan`): quer 663 s (11:03), hochkant Kurzfassung [1, 8, 9] 160 s. Übungen: Planstellung nach 10...Sb6 und
  Stellung nach 5...Sg4, beide `ziel:'remis'` (siehe wiring zu `halten`).
- `kurs-pruef e-italienisch`: gut, Hinweise nur Merkspruch fehlt und Musterkurs m-f7-f2 fehlt. Test
  `tests/kurse-serie-e-italienisch.test.mjs` (13 Tests). Spur-Gate: 1809/1809, `check.mjs` in Ordnung.
- Durchsicht am Brett 390×800 hell und dunkel (`KURS=e-italienisch GROESSEN=390x800 node tests/kurse-serie-e-sicht.mjs`, Port 9000):
  „alles sichtbar“, alle 17 Fragen je einmal mit Fehlzug (Grund bzw. sonst-Satz erscheint) und einmal richtig, Vertiefungsfrage
  Ja/Nein. Bilder unter `/tmp/kurse-serie-e-sicht/e-italienisch/`. Befund: Tafel h6 zeigt bei 390 px nur zwei Spalten, h6 steht
  dort an dritter Stelle (bekannter style.css-Punkt, wiring).

## KB.5 Schritt 2b: e-italienisch nach kb-ital1 (30.12., Commit 18aad6c9, stand entwurf)

- (8) Einstieg: neuer erster Teil „Wer steht besser?“ mit der Stellung nach 8.Dxf7+ Kd8 aus der Falle „Zu früh auf f7“
  (Stockfish −2,09): „Weiß hat gerade mit Schach auf f7 geschlagen und hat einen Bauern mehr. Wer steht besser?“, dann
  „Schwarz. … Wie es dazu kommt und wie du es vermeidest, zeige ich dir.“ Der Hauptfilm beginnt danach mit `s:''` in der
  Grundstellung; in der Falle verweist „Das ist die Stellung vom Anfang.“ zurück. Kurzfassung [2, 9, 10] (ohne Einstieg,
  weil dort die Auflösung fehlt), hochkant 160 s, quer 660 s, erste Tafel bei 177 s.
- (1) Frage nach 4…Lg4: d4 steht unter `ok` („gut und der häufigste Zug; die Dame nach b3 ist deutlich stärker, weil b7 und
  f7 zugleich hängen“), h3 ebenfalls; d3 verliert 6,8 Punkte und darf darum nicht `ok` sein (`kurse.js:250`, Schwelle 6,5),
  der `sonst`-Satz nennt ihn „spielbar“. Fehlzug ist jetzt Sxe5 (e5 doppelt gedeckt, Sxe5 −6). Der Plan von ke führt d4 als
  `w`; der Test weicht für diese Frage bewusst ab.
- (2) Falle Springer g4: Rochade hält +0,73 (d4 +2,17, Verlust 11,9) und darf nicht `ok` sein; kein `w`, weil sie kein Fehler
  ist. Der `sonst`-Satz sagt: Rochade hält einen kleinen Vorteil (Turm und Bauer für Springer und Läufer kein Geschäft für
  Schwarz, nach 6.O-O Sxf2 +2,38), aber erst der Bauernzug bestraft den Ausflug.
- (3) „ohne Nachbarn“ stand schon nicht mehr drin. (4) b8 heißt jetzt „Ausgangsfeld“ bzw. „von b8 zurück“.
- (5) h6/c3 (Stockfish −0,36): „Du bekommst dafür etwas Spiel, mehr nicht: Dein Vorsprung in der Entwicklung ist weg.“
- (6) Kein „Auch gut“ mehr, kein `ok`/`sonst`/Tipp doppelt, jedes `ok` mit Warum (Test).
- (7) Verweis `m-f7-f2` herausgenommen (Kurs, Falle, Vertiefung). Wieder eintragen, sobald der Musterkurs auf main liegt.
- (9) Züge 22 bis 30 in drei Etappen mit je einem Gedanken (Springer jagen den hellen Läufer; Turm weicht aus, Läufer deckt
  g5; a-Linie offen, Läufer kommt ins Spiel), Fragen b6 und Sxg6 bleiben. **Offen: Schlussteil „So gewinnst du daraus“.**
  Gesucht entlang der besten Folge ab der Endstellung (Stockfish 16–24, Fehler ab 1,5 Bauern): der naheliegendste Fehler
  ist 32…Lxb4 oder Sxb4 (der Bauer b4 ist vergiftet, +5,6 bzw. +5,0), der Vorteil entsteht aber nur über Turm gegen
  Läufer und Springer bei gleichem Material und lässt sich in einem Satz nicht ehrlich erklären. Nach rund 20 Minuten
  abgebrochen wie verlangt; der Kurs endet weiter mit „Was du mitnimmst“.
- Sicht 390×800 hell und dunkel (`KURS=e-italienisch GROESSEN=390x800 node tests/kurse-serie-e-sicht.mjs`): alle 17 Fragen
  mit Fehlzug und richtig, alles sichtbar. Ein Befund war das Skript selbst: Die App fragt jetzt vor jeder Vertiefung
  (Wahl je Teil), nach „Nein“ kommt die Frage zu „Der Bauer auf h6“; Skript angepasst, danach grün.
- Spur-Gate zweimal: je 1864/1865, rot nur `kg-warnung` „in Kinderpartien … schnell“ (langsamste Warnung 300 bzw. 342 ms gegen
  die Grenze 300 ms, Last 40–68 auf 32 Kernen); einzeln 5/5 grün, nicht meine Dateien. `check.mjs` in Ordnung.

## KB.5 Schritt 2c: e-italienisch nach kb-ital1/kb-ital2 von 06:11 (30.12., Commits 8923f049 und e6039b18, stand entwurf)

Stockfish Tiefe 26 (24 Fäden) für den d6-Teil, Tiefe 22 bis 24 für den Rest; Werte neu in `e-italienisch.wert.json`.
- d6-Teil (ital1 1, ital2 1): Nach 5.Db3 zuerst die beste Verteidigung 5…Dd7 (Weiß +1,22). Neue Frage: Dxb7 (+1,06, Tb8 Da6)
  mit Fehlzug Lxf7+ (Dxf7, dann Dxb7 Kd7 Dxa8 Lxf3: Schwarz +1,6), als Falle für Weiß bezeichnet. „Ungenau“ bezieht sich jetzt
  ausdrücklich auf den Läuferzug nach g4.
- **Abweichung von der Anweisung:** Den Springer nach a5 nenne ich nicht „Fehler“. Tiefe 26: 5…Sa5 −1,23, 5…Dd7 −1,22, also
  gleich gut; beide kosten einen Bauern. Häufigkeit: Die Stellung steht weder in `kurse/stufen.json` noch in `human.json`.
  Darum eigener Vertiefungsteil „Der Springer nach a5“ (nach dem d6-Teil): „Schwarz hat eine zweite Verteidigung, die ebenso viel
  kostet“, am Ende „Den Bauern kostet schon der ungenaue Läuferzug nach g4.“
- g4-Teil (ital1 4, ital2 2): „und du hättest eine Figur für zwei Bauern gewonnen“ (6.d4 Sxf2 7.Kxf2 exd4 cxd4 Sxd4: +5,7).
  Zeichen für 5…Sg4 jetzt `?` (Prüfung grün); 5…d6 −0,18 gegen 5…Sg4 d4 −2,47.
- Falle (ital1 3, ital2 4): Titel „Die Dame eilt nach f3“; der Springer auf d4 „greift deine Dame an und droht auf c2 eine Gabel“,
  die Dame „weicht aus und schlägt dabei auf f7“. „Diesmal richtig“: statt 5…Sxd5 spielt Schwarz besser 5…Sa5 (−0,11 gegen
  schlechter für Sxd5), Satz ergänzt.
- h6-Teil (ital2 3): „Im Moment hast du einen Bauern weniger. Dein Springer holt ihn bald auf d4 zurück“ (7…Sd7 Te1 Sc5 Sxd4, +0,43);
  c3: „Schwarz gewinnt … deinen Bauern auf e4 … Du bekommst dafür nur wenig“.
- Wörter (ital1 2, ital2 5 bis 8): „Stellung vom ruhigen Weg“ statt Hauptfilm; „Schwarz schlägt zurück“; „Bis hierher reicht die
  Theorie“; „Ohne Damen zählt jetzt der Plan“; b6 heißt in der Frage „Bauernopfer“, danach „Schwarz nimmt das Opfer an“;
  „Such diesmal den richtigen Zug“; Schluss „Die Italienische Partie ist kein Überfall, sondern ein Plan: erst alles aufstellen,
  dann der Bauer nach d4.“ (ital2 5 und 6: „Läufer und Springer draußen“, „a-Bauern werden getauscht“ standen nicht mehr drin.)
- Straffen (ital1 5, ital2 9): Züge 16 bis 18 in einem Schritt mit einem Satz Absicht; 22 bis 30 standen schon in drei Etappen.
  Endstellung +0,07 (Tiefe 22): Schlusssatz „Mit ihnen spielst du weiter, und dein Turm will auf die offene a-Linie.“
- Kurzfassung auf die neuen Teilnummern [2, 10, 11]. Neuer Test „Berichtigungen kb-ital1/kb-ital2“.
- Nachtrag e6039b18: Dd7 heißt „Eine gute Verteidigung“ (nicht „die beste“, weil Sa5 gleich gut ist); Pfeil b8–b1 durch Feld a6 ersetzt.
- Gate: Suite 1890/1890, `check.mjs` in Ordnung. Sicht 390×800 hell und dunkel: alles sichtbar, 130 Messpunkte, neue Frage Dxb7
  mit Fehlzug, Widerlegung und richtig. Film quer 664,7 s (11:05), hochkant 163,3 s (2:43).
- e-caro-kann heute nicht begonnen (Annahmeschluss). Vorarbeit: der Plan in `kurse/plan/eroeffnungen.json` ist gelesen, die Regeln
  stehen unter „Nächster Schritt“.

## KB.5 Schritt 3: e-caro-kann – Plan und Hauptweg (30.12. ab 07:55, Freigabe kb-weiter5)

Quelle für alles: `kurse/plan/eroeffnungen.json`, Eintrag `e-caro-kann` (seite `b`, Hauptfolge „serie-ohne-meisterpartie“,
60 Halbzüge, 40 Buch + 20 Stockfish). Zahlen nur aus `kurse/stufen.json`. Aus Sicht von Schwarz erzählen und fragen.

**Hauptweg (Vorstoßvariante)**: 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Sf3 e6 5.Ld3 Lxd3 6.Dxd3 Da5+ 7.Sbd2 c5 8.0-0 Sd7 9.dxc5 Se7
10.Sb3 Da4 11.Sbd4 Sg6 12.b3 Da5 13.c3 Sxc5 14.De2 Se4 15.h4 h5 16.Sg5 Sxc3 17.Dc2 Se4 18.Sxe4 dxe4 19.Dxe4 Da6 20.a4 Tc8
(Buchende) 21.Lg5 Le7 22.Lxe7 Sxe7 23.Td1 0-0 24.Df3 g6 25.Sb5 Sd5 26.Td3 Da5 27.Sd6 Tc3 28.Txc3 Sxc3 29.De3 Db4 30.g3 b6.
Werte (Tiefe 22, aus Sicht von Weiß) bleiben zwischen +0,0 und +0,56; Ende +0,08 = ausgeglichen → wie bei Italienisch
braucht es einen Schluss mit Verwertung, nicht „ausgeglichen“.

**Roter Faden**: Der helle Läufer kommt vor e6 heraus (Unterschied zur Französischen), dann der Hebel c5 gegen die Kette
d4/e5, später der Springer auf e4/c3 und die c-Linie. Zweites Motiv in beiden Abweichungen: der Läufer auf g4 tauscht auf f3,
statt sich mit h5 jagen zu lassen.

**Teile (Entwurf)**:
1. Einstieg „Wer steht besser?“ (Schock, Ratesatz ohne q): Stellung nach 5.Sg5 h6 6.Sxf7 Kxf7 aus der Falle (Weiß hat auf f7
   geschlagen, dein König steht offen auf f7, trotzdem steht Schwarz klar besser: Figur gegen Bauer, Tiefe 26 −2,73). Dann
   „Wie es dazu kommt, zeige ich dir“; Hauptteil danach mit `s:''`.
2. „Die Antwort auf e4“: q 1…c6 (Sinn: d5 vorbereiten, ohne den Läufer c8 einzusperren), q 2…d5. Tafel 1 erst hier nicht
   (zu früh, t0 < 120), siehe Tafeln.
3. „Der Läufer kommt vor e6 heraus“: 3.e5, q 3…Lf5 (Kernidee). Gegenzug c5 als ok mit Warum (auch gut, 32 % auf 1400).
4. „Weiß tauscht den Läufer“: 4.Sf3 e6 5.Ld3, q 5…Lxd3 (der gute weiße Läufer verschwindet), 6.Dxd3.
5. „Der Hebel gegen die Kette“: 6…Da5+ als Schritt (Satz: Schach, Weiß muss den Springer nach d2 stellen), 7.Sbd2, dann
   q 7…c5 (m; Plan: die Basis d4 angreifen). Stockfish-Bester dort ist Da6 (c5 verliert 1,9): Da6 als ok mit Warum (bietet
   den Damentausch an, ohne den hellen Läufer fehlt Weiß dann der Angriff). 8.0-0 Sd7 9.dxc5 Se7.
6. „Den Bauern zurückholen“: 10.Sb3 Da4 11.Sbd4 Sg6 12.b3 Da5 13.c3, q 13…Sxc5; 14.De2 Se4 15.h4, q 15…h5 (h4–h5 aufhalten).
7. „Das Feld e4“: 16.Sg5, q 16…Sxc3 (m, der Bauer c3 hängt; Stockfish-Bester Td8, Sxc3 verliert 1,1 → Td8 als ok mit Warum)
   17.Dc2 Se4 18.Sxe4 dxe4 19.Dxe4 Da6 20.a4 Tc8. **Plan-Frage 2 (18…dxe4, Fehlzug Db6??) NICHT als Frage**: 18…dxe4 ist ein
   Pflicht-Rückschlag (sonst fehlt eine Figur), Db6 ist nur „zweitbester“, weil alles andere eine Figur verliert – keine
   verlockende Fehlantwort. dxe4 nur als Schritt. Alternative Kernfrage, falls 16…Sxc3 nicht trägt: 14…Se4 (Stockfish-Bester
   Dxc3, Verlust 2,6) – in R2 mit Stockfish Tiefe 26 entscheiden.
8.–9. Stockfish-Strecke ab Zug 21 in drei Etappen, je ein Gedanke: (a) 21.Lg5 Le7 22.Lxe7 Sxe7 23.Td1 0-0 – Läufer
   tauschen, König in Sicherheit; (b) 24.Df3 g6 25.Sb5 Sd5 26.Td3 Da5 27.Sd6 Tc3 – Springer nach d5, Turm auf die offene
   c-Linie; (c) 28.Txc3 Sxc3 29.De3 Db4 30.g3 b6 – der Springer auf c3 bindet Weiß, b6 sichert c5.
10. „So gewinnst du daraus“: ein typischer weißer Fehler in dieser Struktur nach Zug 30 (noch zu suchen: Stockfish Tiefe 26,
    Kandidaten durchrechnen, z. B. ein Bauer, der den Springer auf c3 vertreiben soll, oder ein Damenausflug, der e5/a4 hängen
    lässt), bis zu klarem Vorteil, mit Frage. Beste Verteidigung zuerst. Gelingt das nicht in etwa 20 Minuten: ohne diesen
    Teil `ready`, Punkt offen hier führen.
11. „Was du mitnimmst“ (drei Vertiefungen nennen, Schlusssatz, der im Kopf bleibt; kein Wort über Film/App/Buch).

**Vertiefungen (`tiefer:true`, `art:'abweichung'`)**: (A) „Der Abtausch auf d5“: 3.exd5 cxd5 4.Sc3 Sf6 5.Sf3 Sc6 6.Lb5 Lg4
7.h3, **Frage 1 aus dem Plan** q 7…Lxf3 (m, −0,02), Fehlzug Lh5?? (w, +1,75; Widerlegung g4 Lg6 Se5 …: der Läufer wird
abgeschnitten, c6 hängt), ok Ld7 (2,1) und Lf5 (2,8) mit Warum. **Falle `meiden` als eigener Teil** direkt danach (der Test
der Vorlage verlangt je einen Teil `art:'falle'` für `fuer` 'b' und 'w', Fehlzug = `plan.fallen[].fehler`, Stellung =
`gestellt.epd`): „Der Läufer läuft nach h5“, `art:'falle'`, `fuer:'w'`, `gesund:true` (h3 −0,02, besterAnderer 0-0),
`haeufig` {n 198, anteil 0.40, stufe '1400'} aus human.json, `verteidigung` {s 'Bxf3', t 'Richtig ist …'}, s ab Startstellung
wie „Der Springer nach g4“ in e-italienisch. Partiebezug in (A): Carlsen gegen Rapport, FIDE-Schnellschach-
WM der Mannschaften, Almaty 2024, 0-1 (Abtausch mit 4.Ld3, Schwarz spielt den Hebel e5). (B) „Der Springer nach f3“
(2.Sf3, 33 % auf 1400): d5 exd5 cxd5 d4 Sc6 Lb5 Sf6 0-0 Lg4 h3 Lxf3 Dxf3 – dasselbe Motiv wie in (A), darum kurz.
(C) „Der Läufer nach c4“ (2.Lc4, 10 %): d5 exd5 cxd5 Lb3 Sf6 Sf3 Lg4 0-0 Sc6 h3 Lh5 d4 (Lh5 hier ohne g4-Problem, weil Weiß
rochiert hat; prüfen oder nur kurz).

**Falle `stellen`** (`fuer:'b'`, Weiß fehlt): 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sg5 h6 6.Sxf7?? Kxf7; Häufigkeit aus
human.json n 239, Anteil 98 % (Stellung nicht in stufen.json → nur in `quellen`, keine Tafel); h6 `gesund` (−0,06 gegen c5
−0,22). Richtig für Weiß N5f3. Nur als Ratesatz (kurse.js:223, wie e-london) – der Einstieg nimmt die Stellung schon vorweg,
der Teil zeigt dann den Weg dahin. Musterverweise (m-f7-f2, m-opfer-e6-f7) **nicht** setzen, die Kurse gibt es nicht.

**Tafeln (höchstens zwei, erste t0 ≥ 120 s)**: (1) nach 1.e4 c6, in Vertiefung (B) oder später: Weiß im 2. Zug auf 1400 d4 39 %,
Sf3 32 % (n 7556), bei GM d4 76 % (n 1050) – Pointe: je stärker, desto öfter d4; Vereinsspieler weichen fast jedes dritte Mal
mit dem Springer aus. (2) nach 3.e5: Lf5 58 % auf 1400 (n 1579), c5 32 % – Pointe: beide Antworten sind gesund, die Mehrheit
nimmt den Läufer heraus. (Keine Tafel zu h4 nach 3…Lf5: ein Satz „wird hier nicht behandelt“ wäre ein Satz über den Kurs selbst.)
**Nachtrag R1 (08:36)**: An der Stellung selbst geht keine Tafel: `kurs-film --plan` setzt den Zug nach e5 auf rund 86 s,
den Tausch auf d3 auf rund 117 s; `kurse/stufen.json` führt im Hauptweg nur Stellungen bis zum dritten schwarzen Zug. In R4
entscheiden: (a) eine Tafel mit `stat:'<epd nach 3.e5>'` (EPD statt true, wie Tafel 2 in e-italienisch) am Anfang von Teil 5,
der nach R2 hinter Minute zwei liegt – vorher mit `kurs-film --plan` und der Durchsicht prüfen, wie eine Tafel wirkt, deren
Stellung nicht auf dem Brett steht; der Serientest prüft dann wie bei e-italienisch t0 ≥ 120 s; oder (b) beide Tafeln in die
Vertiefungen ((1) in (B) nach 1.e4 c6) und das als Abweichung vom Plan im Status und an den Integrator melden.

**Übungen (2)**: `kurse.js:262` verlangt, dass `seite` am Zug ist → Schwarz am Zug: (1) Planstellung nach 20.a4 (vor Tc8),
`ziel:'remis'`, `zuege:15`, Wert |cp| < 60; (2) Falle nach 6.Sxf7 (Schwarz am Zug, Kxf7 gewinnt eine Figur), Wert aus Sicht
Schwarz ≥ 150, wie die zweite Übung in e-italienisch (Test dort: `w(falle)>=150`, Vorzeichen für seite 'b' umdrehen). Beide
Stellungen müssen im Kurs vorkommen (Test: `P.some(b=>epd==…)`).

**Takt je Runde (ein Teil)**: R1 Gerüst `kurse/e-caro-kann.json` mit Teilen 1–4 + Test `tests/kurse-serie-e-caro-kann.test.mjs`
(Vorlage e-italienisch, `b.frage.seite` = 'b', Hinweisfilter „kein Verweis auf ein Muster“); R2 Teile 5–7; R3 Etappen 8–9
und Schluss 11; R4 Vertiefungen A–C und Falle; R5 „So gewinnst du daraus“ (Stockfish), wert.json, Durchsicht 390×800,
`ready`.

**Arbeitsweise des halben Kurses (seit R1)**: Im Test `tests/kurse-serie-e-caro-kann.test.mjs` steht die Liste `UNFERTIG` mit
genau den Meldungen des halben Kurses; jede Runde kürzt sie, in R5 ist sie leer. Kein Gate-Test läuft `pruefe` über alle
Kursdateien, darum bleibt das Gate mit dem halben Kurs grün. Der Kurs steht nicht in `kurse/index.json` (App zeigt ihn nicht).

**Abzweigungen R6 (30.12., Plan; Grundlage human.json und Stockfish Tiefe 24, MultiPV 3–4, Skripte nur unter /tmp/kbsf)**

Datenlage: Die Hauptfolge hat ab 6…Da5+ keine Daten in human.json (die Stellung nach 6.Dxd3 hat n 1781, Da5+ ist darin unter 2 %;
ab 7.Sbd2 keine Stellung mehr). Häufige Abweichungen gibt es nur an den Zügen 4 bis 6; Stellungen mit n ≥ 100 ab Zug 7 nur in Nebenlinien.
Filter **Erreichbarkeit**: Jeder schwarze Zug auf dem Weg muss ein Kurszug oder eine `ok`-Antwort sein (sonst kommt der Lernende nie hin).
Verworfen sind darum 5…Lg4-Linien (n 474, 8.h3? 30 %; 5…Lg4 ist im Kurs keine ok-Antwort), Abtausch mit 4…Sc6 (8.Lf4?/Ld3? Sxd4, n 158;
Vertiefung A spielt 4…Sf6), 2.Sf3 d5 3.e5 Lg4 (Vertiefung B spielt 3.exd5), 3.exd5 Dxd5 und 2…e6. Verworfen wegen der Rechnung: 7.Sh4 in 2.Sf3 (laut Daten 6,9 Verlust,
Tiefe 24 nur −0,06), 8.0-0 Db6 in 5…Lg4 (+0,56, zu klein). Weiße Fehler der Hauptfolge gezielt geprüft (Tiefe 22, je 6 Kandidaten nach 8…Sd7, 10…Da4, 13…Sxc5,
14…Se4): fast alle innerhalb 0,4; nach 13…Sxc5 verlieren Lb2/La3/Le3 die Dame (zu plump); brauchbar nur 15.Sb5? (−1,41).

Sechs neue Abzweigungen (je `tiefer:true`, eigener Teil), drei mit Daten, drei nur Stockfish (dort kein `haeufig`, kein „viele“, Herkunft `E`):

| Nr | Fehler von | Weg (ab Startstellung) | Fehler | Daten | Strafe (Tiefe 24) | richtig |
|---|---|---|---|---|---|---|
| S1 | Schwarz | Falle-Weg 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sg5 h6 6.Sxf7 Kxf7 7.Sf3 | 7…Lg4?? | n 184, Lg4 25 % (Lf5 7 %, Sd7 10 %) | 8.Se5+ Ke8 9.Sxg4 **+5,90** (9…Dd5 10.Se3 +5,95): die Figur ist zurück, König offen | 7…c5 −2,93 (Figur mehr bleibt) |
| W1 | Weiß | Abtausch 3.exd5 cxd5 4.Sc3 Sf6 5.Sf3 Sc6 6.Lf4 Lg4 | 7.h3? | 6.Lf4 11 % von n 1252; 7.h3 31 % von n 146 (Sb5 15 %) | 7…Lxf3 (Frage für Schwarz, Kernmotiv) 8.gxf3 −1,08 (Bauern zerrissen); 8.Dxf3? Sxd4 9.Dd3 −1,32 (Mehrbauer) | 7.Le2 −0,18 |
| W2 | Weiß | 3.e5 c5 (ok-Antwort in Teil 7) 4.c3 Sc6 5.Sf3 cxd4 6.cxd4 Lg4 7.Le2 e6 | 8.h3? | 4.c3 Sc6 69 %, 5.Sf3 cxd4 21 %, 6…Lg4 87 % (n 481), 7.Le2 38 % (n 470), 8.h3 25 % (n 217) | 8…Lxf3 9.Lxf3 Db6 (Frage: d4 und b2) 10.0-0? Sxd4 11.Dxd4 Dxd4 **−2,30**; nach 10.Le3 Dxb2 −0,50 | 8.0-0 +0,07 |
| S2 | Schwarz | Hauptfolge bis 13.c3 | 13…Dc7? | keine (Stockfish) | 14.b4! +2,61 (b6 15.c6 +2,52): der Bauer c5 bleibt Mehrbauer | 13…Sxc5 +0,24 |
| S3 | Schwarz | Hauptfolge bis 15.h4 | 15…Le7? | keine (Stockfish) | 16.h5 +1,85, 16…Sf8? +2,45 (Sh4 Sxh4 Lxh4): der Springer g6 wird vertrieben | 15…h5 +0,43 |
| W3 | Weiß | Hauptfolge bis 14…Se4 | 15.Sb5? | keine (Stockfish) | 15…a6 16.Sbd4 Dxc3 −1,41 (Bauer c3 fällt) | 15.h4 +0,35 |

S2 und S3 hängen an vorhandenen Fragen (13…Sxc5, 15…h5), deren `sonst` den Fehler nur kurz nennt; die Abzweigung zeigt die Strafe. Reserve: Falle Lh5 nach 8.Se5?? Lxd1 (6 % von n 109,
−7,67; der Springer gab die Linie h5–d1 frei) als Satz im Teil „Der Läufer läuft nach h5“; 8.0-0 statt g4 (23 %) +0,02: Lh5 geht gut, wenn Weiß g4 auslässt.

**Endkriterium (Test ab R7)**: S1 endet mit Wert ≥ +300 aus Sicht des Gewinners. Die übrigen (Tiefe 24 heute 1,1 bis 2,6): in R7ff je Linie mit Stockfish Tiefe 24 um
8 bis 12 Halbzüge verlängern; erreicht sie 300, bis dorthin, sonst Ende beim gesicherten Mehrbauern. Test: Endwert (wert.json) ≥ 100 aus Sicht des Gewinners und
Materialbilanz mindestens +1 Bauer; Text sagt dann „Mehrbauer“ / „klar besser“, nie „gewonnen“. Jede Abzweigung: Warnzeichen (ein Satz vor dem Fehler), Plan,
Durchführung, Gegenspiel bzw. Widerlegung bei richtiger Antwort (der richtige Zug als `ok` oder als Satz mit Wert).

**Fragen**: Bei Weiß-Fehlern ist die Strafe ein schwarzer Zug, also echte Frage für Schwarz (W1 7…Lxf3, Fehlantwort Lh5 mit g4; W2 9…Db6 bzw. 10…Sxd4; W3 15…a6). Bei Schwarz-Fehlern
Frage vor dem Fehler aus Sicht von Schwarz (S1 q 7…c5, w Lg4 mit Folge Se5+ Ke8 Sxg4); S2/S3 haben die Frage schon in der Hauptfolge, dort Ratesatz („Was, wenn …“).

**Takt**: R7 S1 und W1 (beide mit Daten), R8 W2 und S2, R9 S3 und W3, R10 Durchsicht 390×800, kurs-film --plan (Film darf nicht wachsen, alles `tiefer`), Gate, `ready`.

### Sprüche

- **e-italienisch** – Sachkern: Erst die ruhigen Bauern c3 und d3 und die Rochade, der Bauer nach d4 kommt erst, wenn alles steht;
  der Läufer auf c4 zielt dabei auf f7. Fassung (Vorschlag): „Erst c3 und d3, dann rochieren – d4 kommt, wenn alles steht.“
- **e-caro-kann** – Sachkern: Nach c6 und d5 kommt der helle Läufer heraus, bevor der Bauer nach e6 seine Diagonale schließt; danach greift
  der Bauer nach c5 die Basis der weißen Kette an. Fassung (Vorschlag): „Erst der Läufer, dann e6 – und c5 greift die Kette an der Wurzel.“

## Nächster Schritt

**R4 fertig (30.12., Commit `feat(kb): e-caro-kann R4 …`)**: Nach Teil 1 stehen jetzt fünf Nebenteile, danach Teil 2 mit Wiedereinstieg.
- Falle `stellen` „Der Springer schlägt auf f7“ (`fuer:'b'`, nicht tiefer, also im Film): s bis 5.Sg5, Köder h6, Ratesatz (Springer griffe
  Dame d8 und Turm h8 an), 6.Sxf7?? mit `muster:['m-f7-f2']`, Kxf7, Bilanz (−2,14), endet in der Stellung des Einstiegs; verteidigung N5f3; haeufig n 239, 0,98.
- Falle `meiden` „Der Läufer läuft nach h5“ (`fuer:'w'`, im Film, steht für sich): s bis 7.h3 im Abtausch, Ratesatz, 7…Lh5? (Verlust laut wert.json
  passt zu „?“), g4 Lg6 Se5 Tc8 h4 h6 Lxc6+ bxc6 Sxg6 fxg6, Bilanz Material gleich, Bauern zerrissen, Weiß deutlich vorn (+1,68); verteidigung Lxf3; haeufig n 198, 0,40.
- Vertiefungen (`tiefer`, stufe 1600): (A) „Der Abtausch auf d5“ mit Plan-Frage 1 q 7…Lxf3 (karte; ok Ld7, Lf5; w Lh5 kurz mit g4 Lg6 Se5),
  Folge bis 9.0-0, Satz zu Carlsen–Rapport 2024 (Partie in `quellen`, art partie, aus `plan.partie`); (B) „Der Springer nach f3“ mit Tafel am Kern
  (Sf3 fast jeder Dritte auf 1400, d4 steigt mit jeder Stufe), Folge bis Dxf3; (C) „Der Läufer nach c4“ mit Frage 7…Lh5 (diesmal richtig: Läufer auf b3 fesselt nicht, kein Bauer d4, nach 8.g4 Lg6 9.Se5? Sxe5 −4,9 – nicht die Rochade, die hat Weiß in (B) auch, und dort gewinnt die Jagd; ok Lxf3), bis 8.d4 (−0,44).
- Tafeln: **Abweichung vom Plan** (weder (a) noch (b) aus Nachtrag R1): Film-Tafel am Anfang von Teil 2 nach dem Satz „Zurück zur Stellung nach deinem Bauern auf d5“,
  Stellung nach 2…d5 (stat:true; e5 fast jeder Zweite, exd5 fast jeder Vierte auf 1400, GM öfter e5); `kurs-film --plan`: t0 246 s, Film 695,7 s. Zweite Tafel in (B).
  Die geplante Tafel nach 3.e5 (Lf5/c5) entfällt: vor der Frage Lf5 verriete sie die Antwort, danach doppelt sie den ok-Text zu c5.
- „Was du mitnimmst“: Satz über „drei Vertiefungen“ ersetzt durch das Motiv (Läufer von g4 tauscht auf f3 statt sich jagen zu lassen).
- Test: `UNFERTIG.hinweise` nur noch „Merkspruch fehlt“; neue Tests Fallen (wie e-italienisch), Vertiefungen gegen `plan.abweichungen`, Tafeln und Film-Zeit.
  wert.json neu (133 Stellungen). Spur-Gate grün (1924 pass, check ok). `ready` bleibt null bis R5.

**R5 fertig (30.12., Commits `feat(kb): e-caro-kann R5 …`, `stand` entwurf; `ready` bewusst null wegen kb-varianten8, siehe unten)**:
- Neuer Teil „So gewinnst du daraus“ (Nr. 16, `art:'abweichung'`, nicht tiefer, also im Film; `fen` = Stellung nach 30…b6) vor „Was du mitnimmst“:
  beste Verteidigung zuerst (ruhig, etwa 31.Kf1; Dame bleibt auf e3 und hält e2 im Blick; Stockfish Tiefe 26: Kf1/Df3/Kh2/Tc1 alle ±0,1),
  dann der Fehler 31.Dh6? (droht nichts, Nullzug-Probe Tiefe 20: +0,2 für Weiß; Herkunft `E`, weil die Rechnung von Stockfish stammt,
  Daten zur Stellung gibt es nicht, darum kein „viele“), Frage 31…Se2+ (karte; w Dxb3 mit Dd2: Chance vorbei, −0,16), 32.Kg2 Dd4 (einziger Zug,
  Alternativen ≤ −0,5) 33.Ta2 Dd5+ 34.f3 Dxe5. Tiefe 26: nach 32.Kg2 −2,29, nach 34…Dxe5 −1,24; wert.json (5 s je Stellung) −1,15.
  Bilanz darum ohne „klar“/„deutlich“: „Du hast einen Bauern mehr …, und Stockfish bewertet die Stellung mit gut einem Bauern für dich.“
  Fehlantwort Dxb3 nennt den Mehrbauern („trotz deines Mehrbauern fast ausgeglichen“); der Ruhe-Schritt verrät e2 nicht mehr (Feld und Satz gestrichen).
  Zur Stellung nach 30…b6 gibt es weder in human.json noch in kurse/stufen.json Daten (geprüft). Film-Tafel nach 2…d5: exd5 steht in der zweiten
  Spalte, bei 390 px also sichtbar.
- Übungen (Schwarz am Zug, `ziel:'remis'`): (1) Planstellung nach 20.a4, `zuege` 15, Wert +0,32; (2) nach 6.Sxf7, `zuege` 10, Wert aus Sicht Schwarz +2,45.
- `kurzfassung` [2, 8, 10] („Die Antwort auf e4“, „Der Läufer kommt vor e6 heraus“, „Der Hebel gegen die Kette“): hochkant 150,9 s. Film quer 783,3 s.
- Test: `UNFERTIG` entfernt, Merkspruch-Hinweis herausgefiltert wie bei e-italienisch; neue Tests Schlussteil, Übungen, Kurzfassung. `kurs-pruef --wert`: gut
  (94 Schritte, 12 Fragen). Durchsicht 390×800 hell und dunkel (`KURS=e-caro-kann GROESSEN=390x800 node tests/kurse-serie-e-sicht.mjs`, FEHLZUG für
  e-caro-kann ergänzt): 88 Messungen, „alles sichtbar“; Bilder `/tmp/kurse-serie-e-sicht/e-caro-kann/`. Spur-Gate grün (1930 pass, check ok).

**kb-varianten8 (Eigentümer, 10:12, während R5 eingegangen)**: Für alle Eröffnungskurse, für e-caro-kann „von Anfang an“: ein ausgeglichenes Ende
ist in Ordnung, aber ab Zug 8 bis 15 gehören sechs bis zehn Abzweigungen hinein, etwa halb für Weiß, halb für Schwarz, nach Häufigkeit ausgewählt,
jede mit Warnzeichen, Plan, Durchführung bis Gewinn oder Matt und Widerlegung bzw. Gegenspiel bei richtiger Antwort, Stockfish ab Tiefe 24, als
überspringbare Teile (`tiefer:true`). Darum ist `ready` null: nach dem Merge wäre der Wortlaut eingefroren und Schrittnummern verschöben sich für die Stimmen.
Bestand: Vertiefungen Abtausch, Sf3, Lc4 setzen früh ein (Zug 2–3), Fallen Sxf7 (Weiß, Zug 6) und Lh5 (Schwarz, Zug 7), Schluss Dh6 (Weiß, Zug 31).
Ab Zug 8 bis 15 gibt es noch keine Abzweigung.

**Nächste Runde R6**: Abzweigungen planen (nur Plan, im Status unter „KB.5 Schritt 3“ als „Abzweigungen R6“): je Stellung der Hauptfolge von
Halbzug 14 bis 30 (Zug 8–15) die Häufigkeit in human.json (n, Anteile) lesen; Kandidaten = häufige Abweichungen bzw. häufige Fehlzüge mit Verlust
(beide Seiten), je Kandidat Stockfish Tiefe 24 (`/tmp/kbsf/sf.mjs Zeile von bis 24 4`, nicht im Repo; Zeile = Hauptfolge mit Abweichung) bis
Gewinn/Matt bzw. Gegenspiel; sechs bis zehn auswählen, etwa halb Weiß, halb Schwarz (die drei Vertiefungen und zwei Fallen zählen mit, falls der
Integrator das so sieht – sonst sechs neue). Dann R7ff je Runde zwei Abzweigungen bauen (Teile `tiefer:true`, `art:'abweichung'` bzw. `falle`), Test je
Abzweigung (Häufigkeit aus human.json, Verlust aus wert.json, Durchführung endet mit |Wert| ≥ 300 oder Matt bzw. Widerlegung), Werte, Gate, Durchsicht,
erst dann `ready`. Offener Punkt e-italienisch: ergänzt ka, dort nichts mehr ändern.

**R6 fertig (30.12., nur Plan)**: „Abzweigungen R6“ oben unter KB.5 Schritt 3: sechs Abzweigungen (S1, W1, W2 mit Daten; S2, S3, W3 nur Stockfish),
Erreichbarkeitsfilter, Endkriterium, Fragen, Takt. kb-q-var1 weiter offen (ohne Antwort gilt: sechs neue).
**Nächste Runde R7**: S1 („Der Läufer nach g4 kostet die Figur“, an den Teil „Der Springer schlägt auf f7“ anschließend) und W1 („Weiß zieht h3 ohne Lb5“,
Abtausch mit 6.Lf4) als Teile `tiefer:true`, `art:'abweichung'` bauen; je Linie zuerst Stockfish Tiefe 24 bis zum Endkriterium verlängern
(`node /tmp/kbsf/sf.mjs "<Zeile>" von bis 24 3`; Werte nach dem letzten Zug mit `/tmp/kbsf/fen.mjs <fen> 24 3`; erzwungene Züge mit `/tmp/kbsf/forced.mjs`);
Test je Abzweigung (Häufigkeit aus human.json, Endwert/Material), wert.json neu (`kurs-pruef --wert`), Gate. `ready` bleibt null bis R10.

**R7 fertig (30.12., Commit `feat(kb): e-caro-kann R7 …`)**: zwei Abzweigungen als Teile `tiefer:true`, `art:'abweichung'`, `stufe` 1600:
- **S1 „Nach dem Springer auf f7“** (Teil 4, direkt nach der Falle; `s` = Einstieg): 7.Sf3 (S), Warnsatz (Schach auf e5), Frage 7…c5 (karte, hk S;
  ok e6, Sbd7 mit Grund; w Lg4 „Jeder vierte Spieler …“ mit Se5+ Ke8 Sxg4, Stockfish Tiefe 24 +5,35 bis +5,90), dann 8.Lc4+ e6 9.De2 Sc6 (E),
  Bilanz Figur gegen Bauer, wert.json −242.
- **W1 „Der Läufer nach f4“** (Teil 7, nach „Der Abtausch auf d5“): 6.Lf4 Lg4 (SS), Warnsatz d4, 7.h3?! (S, fast jeder Dritte, n 146; −95),
  Frage 7…Lxf3 (Satz: gxf3 zerreißt die Bauern, Dame zurück kostet ebenso viel), 8.Dxf3 (−127), Frage 8…Sxd4, 9.Dd3 Sc6 10.0-0-0 e6 11.Kb1 Ld6
  12.Lc1 0-0 (Tiefe 24 je −1,1 bis −1,3), Bilanz Mehrbauer, Schlusssatz „richtig wäre der Läufer nach e2“ (Tiefe 24 −0,06/−0,18; nicht in wert.json).
- `kurzfassung` [2, 10, 12] (dieselben Teile, Nummern verschoben). Film quer 786,5 s. Tests: Vertiefungsliste mit fünf Teilen, je Abzweigung ein Test
  (Daten, Material, Werte). `kurs-pruef --wert`: gut (113 Schritte, 15 Fragen, 165 Stellungen). Spur-Gate grün (1952 pass, check ok).
**R7 Nachtrag (Gegenlesung)**: S1-Antwort und sonst sagten „keine Figur ungedeckt“ (falsch: Dame und Türme sind ungedeckt) → jetzt „ein Schach auf e5
träfe keine deiner Figuren“; „seinen anderen Springer“ statt „den zweiten“. W1-Frage 7…Lxf3 hat jetzt w Lh5 (die Frage nennt den freien Springer c6,
und in „Der Läufer nach c4“ war Lh5 richtig): g4 Lg6 Se5 Sd7 Sxg6 hxg6, der Bauer d4 deckt den Springer e5, Chance auf d4 vorbei (Tiefe 24 +0,14).
S1-Endkriterium: Die +5,90 stehen nur in der w-Folge (Endstellung nicht in wert.json, Material im Test: Weiß +1 Bauer bei gleichen Leichtfiguren);
der Hauptweg der Abzweigung (c5) endet bei −242 für Schwarz, Test ≤ −150. Film quer 786,5 s statt 783,3: jede `tiefer`-Stelle bekommt im Film eine
Karte „Vertiefung …“ von 2 s (tools/kurs-film.mjs:124), so vorgesehen; das R10-Kriterium heißt darum „Film wächst nur um diese Karten“ (bei sechs
Abzweigungen etwa +12 s, Grenze 960 s). Hochkant unverändert 150,9 s.
**Nächste Runde R8**: W2 („Der Vorstoß mit c5“: 3.e5 c5 4.c3 Sc6 5.Sf3 cxd4 6.cxd4 Lg4 7.Le2 e6 8.h3?, Frage 8…Lxf3 9.Lxf3, Frage 9…Db6 (d4 und b2),
10.0-0? Sxd4 11.Dxd4?? bzw. Le3 Dxb2; Daten in der Tabelle oben) und S2 (Hauptfolge bis 13.c3, 13…Dc7? 14.b4! +2,61, als Ratesatz nach der Frage
13…Sxc5; Teil hinter „Den Bauern zurückholen“, `s` = Hauptfolge bis 13.c3). Je Linie Stockfish Tiefe 24 bis zum Endkriterium verlängern, Test je
Abzweigung, wert.json neu, Gate. Einfügen hinter dem Teil, an dem die Linie abzweigt (W2 hinter „Der Läufer kommt vor e6 heraus“, Teil 10);
`kurzfassung` dann mitziehen. R9 S3 und W3, R10 Durchsicht 390×800 und `ready`.

**R8 fertig (30.12., Commit `feat(kb): e-caro-kann R8 …`)**: zwei Abzweigungen als Teile `tiefer:true`, `art:'abweichung'`, `stufe` 1600:
- **W2 „Der Bauer sofort nach c5“** (Teil 11, nach „Der Läufer kommt vor e6 heraus“; `s` = bis 3…c5, dort ok-Antwort): 4.c3 Sc6 5.Sf3 cxd4 6.cxd4 Lg4 7.Le2 e6
  (alle S; weiße Züge je ≥ 38 %, n ≥ 217), Warnsatz d4, 8.h3?! (S, jeder Vierte, n 217; −66), Frage 8…Lxf3, 9.Lxf3, Frage 9…Db6 (ok Sge7: Springer nach f5),
  Satz „am besten Le3, gibt b2; Stockfish sieht dich etwas vorn“ (Tiefe 24 −0,45), 10.0-0? (E; −211), Frage 10…Dxd4 (w Sxd4: 11.Lxd5! exd5 12.Le3 Lc5 13.Sc3 Se6 14.Sa4,
  Gabel, Tiefe 24 0,00), 11.Dxd4 Sxd4 12.Ld1 Sc6 13.f4 Lc5+ 14.Kh2 Sge7 (−180), Bilanz Mehrbauer ohne Damen. **Abweichung vom Plan R6**: Dort stand 10…Sxd4 11.Dxd4??;
  Tiefe 24 zeigt, dass nach 10…Sxd4 11.Lxd5 ausgleicht und 10…Dxd4 der richtige Zug ist (−2,0 bis −2,2).
- **S2 „Die Dame nach c7“** (Teil 15, nach „Den Bauern zurückholen“; `s` = Hauptfolge bis 13.c3): Ratesatz (e5 ein drittes Mal angreifen), 13…Dc7? (+240),
  14.b4! (deckt c5), Satz: Schlagen auf e5 holt den Bauern, aber f4–f5 (Tiefe 24 +3,3 bis +4,4), 14…a6 15.Te1 Le7 16.a4 (+302), Bilanz Weiß Mehrbauer, Schlusssatz Springer.
- `kurzfassung` [2, 10, 13]. Film quer 790,5 s (+4 s, zwei Karten), hochkant 150,9 s. Tests: Vertiefungsliste mit sieben Teilen, je Abzweigung ein Test.
  `kurs-pruef --wert`: gut (137 Schritte, 18 Fragen, 196 Stellungen). Spur-Gate grün (1964 pass, check ok).
**R8 Nachtrag (Durchsicht)**: W2-Texte berichtigt: w Sxd4 „Weiß bekommt genug Spiel für die Figur“ (nach 14.Sa4 Db5 15.Sxc5 Sxc5 16.Dxd5 holt Weiß die Figur nicht zurück, Tiefe 24 0,00);
Hinweis der Frage Dxd4 „keine Zeit für einen Gegenschlag“; Le2 „hebt die Fesselung auf“; c3 „am häufigsten“ (45 %); Schlusssatz „im achten Zug die Rochade“. Gate grün (1964 pass).
**Nächste Runde R9**: S3 (Hauptfolge bis 15.h4, 15…Le7? 16.h5 +1,85, 16…Sf8? +2,45; Ratesatz nach der Frage 15…h5; Teil hinter „Den Bauern zurückholen“ bzw. hinter S2)
und W3 (Hauptfolge bis 14…Se4, 15.Sb5? a6 16.Sbd4 Dxc3 −1,41; Frage 15…a6 für Schwarz) wie W2/S2: je Linie Stockfish Tiefe 24 bis Endkriterium (|Wert| ≥ 100 und
Mehrbauer, besser ≥ 300), Test je Abzweigung, wert.json neu, Gate. Dann R10 Durchsicht 390×800 und `ready`.

**kb-q-var1 beantwortet (11:45)**: sechs neue Abzweigungen; die vorhandenen Vertiefungen, Fallen und der Schluss zählen zusätzlich. Ohne Daten nur, was ein Mensch
plausibel spielt und dessen Widerlegung in ein bis zwei Sätzen erklärbar ist; sonst eine weitere häufige Abweichung an Zug 4–6 mit Daten. Mindestens zwei nach Zug 8
(erfüllt: S2 13…Dc7, W3 15.Sb5, dazu W2 10.0-0), beide Seiten (erfüllt: S1, S2 / W1, W2, W3). Ohne Häufigkeit keine Zahl.

**R9 fertig (30.12., Commit `feat(kb): e-caro-kann R9 …`)**: eine Abzweigung, Teil `tiefer:true`, `art:'abweichung'`, `stufe` 1600:
- **W3 „Der Springer verlässt d4“** (Teil 16, nach „Die Dame nach c7“; `s` = Hauptfolge bis 14…Se4): Ratesatz, 15.Sb5? (E; +53 → −144), Warnsatz (c3 nur noch vom Springer b5 gedeckt),
  Frage 15…a6 (karte; w Dxc3 mit Sxc3 Sxc3: Dame für Springer und Bauer, Tiefe 24 +9,08; w Sxc3 mit Sxc3 Dxc3 Ld2: Mehrbauer, aber ausgeglichen, Tiefe 24 0,00),
  16.Sbd4 (erzwungen: Sd6+ −2,64, Sc7+ −6,66, Sa3 −6,82), Frage 16…Dxc3 (ok Sxc3: −1,01, De1 fesselt ihn an die Dame a5, Dc7 nötig; Satz: a6 deckt b5,
  darum kein Db5+ – nach 15.h4 Dxc3?? 16.Db5+ +7,45), 17.Lb2 Da5 18.Tac1 Le7 19.Tc2 0-0 20.Tfc1 Db6 (Tiefe 22 −1,49; wert.json −149), Bilanz Mehrbauer, König sicher.
- Test W3 (Abzweigstelle = Hauptfolge Halbzug 28, keine Zahl, Herkunft E, Verlust Sb5 ≥ 150, Dxc3-Folge kostet die Dame, Sxc3 ausgeglichen, Ende −1 Bauer und ≤ −100, Rochade);
  Vertiefungsliste mit acht Teilen. `kurs-pruef --wert`: gut (148 Schritte, 20 Fragen, 211 Stellungen). `kurzfassung` [2, 10, 13] unverändert.
- **S3 noch offen, Abweichung vom Plan R6**: 15…Le7? ist bei Tiefe 24 nur +1,35 (16.h5 Sh4 17.Sxh4 Lxh4 18.Le3 Lg5), ohne Materialgewinn → fällt durchs Endkriterium.
  Kandidat statt dessen **15…Sxc3?** (Gier, im Hauptweg geht derselbe Schlag einen Zug später nach 16.Sg5): 16.De1! (einziger Zug, +3,58; Dd2/De3 0,00, Ld2/Lb2 −8)
  fesselt den Springer an die Dame a5. Beste Verteidigung 16…Dc7 17.Le3 (+4,4) La3 18.h5 Sf8 (+4,5); Stockfish dann 19.Ld2 (+4,93) Se4 20.Sb5 (Gabel Dc7/La3) bzw.
  19.Lb2 – noch keine saubere Linie „Figur verloren“ gefunden. Andere Antworten bei 15.h4: Tc8 +1,48, a6 +1,83, h5 +0,55.
  Spur-Gate grün (1982 pass, check ok). `ready` bleibt null bis R10/R11.
**R10 fertig (30.12., Commit `feat(kb): e-caro-kann R10 …`)**: sechste Abzweigung, Teil `tiefer:true`, `art:'abweichung'`, `stufe` 1600:
- **S3 „Der Springer holt sich a2“** (Teil 18, nach „Das Feld e4“; `s` = Hauptfolge bis 17.Dc2, statt 17…Se4): Ratesatz (Dame a5 deckt a2), 17…Sxa2?? (E; +40 → +832),
  Zählsatz (Turm a1 und Dame c2 greifen an, nur die Dame deckt), 18.Txa2 (+731; Tiefe 24 +7,16, beste Antwort Dc5), Bilanz „Figur für zwei Bauern“, Schlusssatz:
  Se4 ist gedeckt und sperrt die Diagonale c2–g6; nach etwa 17…Sb5? schlägt der Springer von d4 auf e6, nach fxe6 Dxg6+ (Tiefe 24: Sb5 +4,66, Sxa2 +8,17, Se2+ +6,6 bei Tiefe 22).
- Frage 15…h5 hat jetzt `w` Sxc3: 16.De1 fesselt an die Dame a5, 16…Dc7 17.Le3 (wert.json +256; Tiefe 22 nach Le3 +2,93), „klar vorn“, kein Figurengewinn behauptet.
- **Verworfen**: 15…Sxc3 als eigene Abzweigung (Tiefe 22: nach 16.De1 Dc7 hält nur 17.Le3 den Vorteil, alle anderen ≈ 0; keine Linie bis Material). Häufige schwarze
  Abweichungen an Zug 4–6 mit Daten sind alle gesund (Tiefe 20–22: nach 6.Dxd3 c5 0,08, Sd7 0,28, Se7 0,27, Lb4+ 0,65; nach 5.Ld3 Lg6 0,36, Se7 0,11, Lg4 0,48;
  5…Se7 6.Lxf5 Sxf5 7.g4? −0,59 zu klein). 9…Lxc5 nach 9.dxc5 auch gesund (0,57). 17…Sb5 als Hauptlinie verworfen: beste Verteidigung 18…Se7 bleibt verwickelt.
- Sechs neue Abzweigungen damit komplett: S1, S2, S3 (Schwarz) und W1, W2, W3 (Weiß); nach Zug 8: W2 10.0-0, S2 13…Dc7, W3 15.Sb5, S3 17…Sxa2.
- Test S3 (Abzweigstelle Halbzug 33, keine Zahl, Herkunft E, Zeichen ??, Verlust ≥ 300, Angreifer a1/c2 gegen Verteidiger a5, Ende Material +1 und ≥ 300, Sb5-Motiv legal,
  w Sxc3 ≥ 200); Vertiefungsliste mit neun Teilen. `kurs-pruef --wert`: gut (154 Schritte, 20 Fragen, 214 Stellungen). `kurzfassung` [2, 10, 13] unverändert.
  Film quer 794,5 s (+2 s Karte). Spur-Gate grün (1994 pass, check ok). `ready` bleibt null bis R11.
**R11 fertig (30.12., Commit `feat(kb): e-caro-kann R11 …`, `stand` entwurf, ready)**: letzte Runde vor der Übergabe.
- **Pflichtpunkt Sxc3**: Antwort der Frage 16…Sxc3 („Das Feld e4“) um drei Sätze ergänzt: einen Zug vorher war das ein Fehler; jetzt deckt kein Springer von f3 mehr d4;
  fesselt Weiß mit der Dame nach e1, greift der Läufer von c5 den Springer d4 an, und Weiß muss ihn mit dem Läufer nach e3 decken. Stockfish Tiefe 22 (forced.mjs):
  nach 16.Sg5 Sxc3: 17.Dc2 +0,48 (Hauptweg), 17.De1 −0,21 (Lc5), 17.Dd3/Df3 0,00, 17.Db2 −1,29. Nach 17.De1 Lc5: Le3 −0,34 einziger Zug; Ld2 −4,04, Sgf3 −1,55, Sb5 −4,01.
  Gegenprobe ohne Sg5 (15…Sxc3 16.De1): Lc5 +4,86 (17.Ld2, Springer f3 hält d4), Dc7 +2,99 – passt zum w-Text der Frage h5.
- **Durchsicht 390×800** hell und dunkel, zweimal: lange w-Texte (S1 Lg4, W1 Lh5, W2 Sxd4) passten nicht in die Blase → gekürzt, im zweiten Lauf alle Fragen richtig und mit
  Fehlzug sichtbar. Bleibt rot (beide Läufe, hell und dunkel): Tafel in der Vertiefung „Der Springer nach f3“ ist höher als der Sprechbereich, abgeschnitten bei „Am Brett
  (Großmeister)“ (`/tmp/kurse-serie-e-sicht/e-caro-kann/390x800-light-tafel.png`). app.js, style.css, Tafeltext und Daten seit R5 unverändert; Layoutfrage für ku, unter
  `wiring`, kein Hindernis für ready. Sichttest: FEHLZUG für die vier neuen Fragen ohne `w` ergänzt (e6, Lh5, Dc7, Le7).
- **Texte am Stück gelesen** (Teile 4, 7, 11, 15, 16, 18): keine Wörter Film/App/Buch in Sätzen, Zahlen nur mit Daten. Doppelte Bilanz in W3 (gleich wie W1) ersetzt durch
  „Du hast einen Bauern mehr, beide Könige haben rochiert …“; in „Der Bauer sofort nach c5“ „Schau wieder auf“ → „Schau auf … nur noch die Dame und der Springer“.
- Geänderte Sätze für kf (Stimmen): t der Frage Sxc3 („Das Feld e4“), w Lg4 (Teil 4), w Lh5 (Teil 7), w Sxd4 (Teil 11), Bilanz W3 (Teil 16), Schritt „Schau auf“ (Teil 11).
- `kurs-pruef --wert`: gut (154 Schritte, 20 Fragen, 214 Stellungen). Film quer 813,3 s (Grenze 960), `kurzfassung` [2, 10, 13]. Spur-Gate grün (2009 pass, check ok).

**Nächste Runde**: e-caro-kann liegt als ready vor (Verdrahtung im Beiblatt). Weiter mit KB.5 `e-beschleunigter-drache`: Plan aus `kurse/plan/eroeffnungen.json` lesen, Plan und
Hauptweg hier notieren (wie bei e-caro-kann), gleich mit sechs Abzweigungen nach kb-varianten8/kb-q-var1 planen. e-italienisch und e-caro-kann nicht mehr ändern.
