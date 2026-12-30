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

### Sprüche

- **e-italienisch** – Sachkern: Erst die ruhigen Bauern c3 und d3 und die Rochade, der Bauer nach d4 kommt erst, wenn alles steht;
  der Läufer auf c4 zielt dabei auf f7. Fassung (Vorschlag): „Erst c3 und d3, dann rochieren – d4 kommt, wenn alles steht.“

## Nächster Schritt

**07:40 kb-ital4 umgesetzt (bc6605c5)**: Teil „Der Bauer auf d6“, Frage nach Dd7, Fehlzug Lxf7+: Folge jetzt Qxf7 Qxb7 Kd7
Qxa8 Bxf3, Text: Dame schlägt zurück; holst du b7 und den Turm a8, steht die Dame in der Ecke im Abseits; König nach d7;
Läufer schlägt auf f3 und reißt den Königsflügel auf; Stockfish sieht Schwarz vorn (Tiefe 24: nach Dxb7 −1,37, nach Lxf3
−1,25 aus Sicht von Weiß). Pfeile a8/f3: trägt das Format nicht (Pfeile nur je Frage, `kurse.js:232`). wert.json ändert sich
nicht (kurs-pruef rechnet w-Folgen nicht). Merge-Notiz 8fd4f97c50: einziger Fehler war `kg-gegner` (1608 ms unter Last),
einzeln und im vollen Spur-Gate grün. Danach rot und nicht von kb: `kurs-plan-n-tb` „KN.6 n-fern … externe Belege“ – die
gemeinsame Ablage `~/.local/share/schachcoach/kurse/tb/serie/` wurde um 07:38 von einer anderen Spur neu geschrieben und
passt nicht mehr zu `kurse/n-fern.json` auf main.

**Merge-Notiz 46dd04189b (rot: unit)**: einziger Fehler ist wieder `KN.6 n-fern … externe Belege`. Ursache belegt: die
externe Ablage `serie/n-fern.json` trägt den Eintrag aus dem noch nicht gemergten kn-Commit 397dd1b1 („n-fern auf neue
Startstellung“, bisMatt Kd3 Ke5 Kc3 …); `kurse/plan/endspiele.json` auf main und in allen anderen Worktrees hat noch Kc4 Ke3
Kc5 …. kb ändert weder Ablage noch Plan. Volles Spur-Gate auf a7a1616a: 1888 pass, 1 fail (nur dieser), check ok. `ready`
bleibt `null`, bis kn 397dd1b1 auf main liegt; dann rebasen, Gate, `ready` 93bbd888-Nachfolger setzen.

Danach: Erst die Antwort des Integrators auf den Stand lesen (e-italienisch). Ist nichts offen und gibt der Integrator e-caro-kann frei:
KB.5 weiter mit `e-caro-kann` (Schwarz-Eröffnung, `seite:'b'`: aus Sicht von Schwarz erzählen und fragen), von Anfang an mit
den Regeln aus kb-ital1 (Schockeinstieg mit Frage, Fehler nur wo es Fehler sind, ok-Texte mit Warum und ohne Doppel, Stockfish-
Strecke in Etappen, Schlussteil „So gewinnst du daraus“ versuchen). Alles aus `kurse/plan/eroeffnungen.json`, Zahlen aus
`kurse/stufen.json`; Durchsicht mit `KURS=e-caro-kann node tests/kurse-serie-e-sicht.mjs` (FEHLZUG-Liste ergänzen). Danach `ready`.
