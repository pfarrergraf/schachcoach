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
- **e-beschleunigter-drache** – Sachkern: Der Läufer auf g7 und die Dame auf c7 greifen den Bauern e5 an; h5 und g5 lenken seinen Verteidiger auf f4 ab;
  nie zu früh e6 (Loch auf d6). Fassung (Vorschlag): „Läufer nach g7, Dame nach c7 – erst h5, dann g5, dann fällt e5.“

## KB.5 Schritt 4: e-beschleunigter-drache – Plan und Hauptweg (30.12., R1 nur Plan)

Quelle: `kurse/plan/eroeffnungen.json`, Eintrag `e-beschleunigter-drache` (seite `b`, B32, Hauptfolge „serie-ohne-meisterpartie“,
60 Halbzüge, 40 Buch + 20 Stockfish). Zahlen nur aus `kurse/stufen.json` (Tafeln) bzw. human.json (`haeufig`, Abzweigungen). Aus Sicht von Schwarz.
Rechnungen dieser Runde: Stockfish Tiefe 24 (MultiPV 3), Skripte nur unter /tmp/kbsf und /tmp/kbdr (`ln.mjs Tiefe MultiPV "<Zeile>" …`: Werte am Ende der Zeile).

**Hauptweg**: 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 (Kern) 5.Sxc6 bxc6 6.Sc3 Lg7 7.Ld2 Sf6 8.e5 Sg8 9.De2 Dc7 10.Lf4 h5 11.0-0-0 g5
12.Lxg5 Dxe5 13.Le3 Sf6 14.Ld4 Dxe2 15.Lxe2 d6 16.Lf3 Ld7 17.The1 e5 18.Le3 Ke7 19.Lg5 Lh6 20.h4 Lxg5+ (Buchende) 21.hxg5 Se8 22.Se4 Tc8
23.Td3 Le6 24.Ld1 a6 25.Sg3 h4 26.Sh5 Tg8 27.f4 exf4 28.Th1 Txg5 29.Sxf4 d5 30.Txh4 Sd6. Werte (Tiefe 22) durchgehend 0,0 bis +0,1.
Daten (human.json) nur bis 7.Ld2 (n 232); ab 8.e5 keine Stellung mehr. Nach 14…Dxe2 ist es ein ausgeglichenes Endspiel (kb-varianten8 erlaubt das):
**kein** Teil „So gewinnst du daraus“; Züge 15–21 in zwei Schritten mit je einer Absicht, Stockfish-Strecke 22–30 nur noch in einem Schritt oder Ende bei 21…Se8.

**Roter Faden**: Der Läufer g7 zielt auf die lange Diagonale; der weiße Bauer e5 wird zur Schwäche (Lg7 + Dc7 gegen De2 + Lf4); h5 und g5 lenken
den Verteidiger f4 ab, danach holt die Dame e5. Zweites Motiv (Fallen und Abzweigungen): das Loch auf d6, sobald Schwarz nach g6/Lg7 zu früh e6 oder e5 zieht.

**Teile (Entwurf, je Runde ein bis zwei)**:
1. Einstieg „Wer steht besser?“ (Ratesatz): Stellung nach 12.Lg3?? h4 (`r1b1k1nr/p1qpppb1/2p5/4P1p1/7p/2N3B1/PPP1QPPP/2KR1B1R w kq - 0 13`,
   Tiefe 24 −5,13): der Läufer g3 hat kein Feld mehr (f4 deckt der Bauer g5, h2 und f2 sind eigene Bauern, h4 kostet ihn gegen den Bauern g5). Dann „Wie es dazu kommt“; Hauptteil mit `s:''`.
2. „Die Antwort auf e4“: q 1…c5, Schritte bis 4.Sxd4, q 4…g6 (m; Läufer nach g7 ohne d6, d5 bleibt in einem Zug möglich). ok Sf6 (Tiefe 22 bester).
3. „Weiß tauscht auf c6“: 5.Sxc6, q 5…bxc6 (zur Mitte schlagen). R2 gerechnet: 5…dxc6 Tiefe 24 +0,26 gegen bxc6 +0,07 → **ok** (nicht w), Text: nach Damentausch auf d8 kein Rochaderecht.
4. „Der Bauer kommt nach e5“: 6.Sc3 Lg7 7.Ld2 Sf6 8.e5, q 8…Sg8 (ok Sd5 +0,11; w Sh5 → S2, Sg4?? 9.Dxg4 +4,96, Se4? 9.Sxe4 +5,34).
5. „Wer deckt e5?“: 9.De2, q 9…Dc7 (zweiter Angreifer gegen e5; w Lxe5?? 10.Dxe5 +6,79: die Dame steht hinter dem Bauern), 10.Lf4.
6. „Erst h5, dann g5“: q 10…h5 (ok? g5 sofort +0,57 nach 11.Lg3: der Läufer hat dann noch h4 frei – genau der Unterschied), 11.0-0-0, q 11…g5 (m), dann **Falle stellen**, 12.Lxg5 Dxe5.
7. „Die Dame auf e5“: 13.Le3 (die Dame greift De2 und Lg5 an; nur Le3 deckt beides) Sf6 14.Ld4 Dxe2 15.Lxe2.
8. Endspiel in zwei Schritten (15…d6 16.Lf3 Ld7 17.The1 e5 18.Le3 Ke7 – König in die Mitte, e5 sperrt; 19.Lg5 Lh6 20.h4 Lxg5+ 21.hxg5 Se8 – Läufer tauschen,
   g5 wird schwach). Stockfish-Strecke danach höchstens ein Schritt.
9. „Was du mitnimmst“ (Motiv e5 und h5/g5, Loch d6; kein Wort über Film/App/Buch).

**Fallen (`art:'falle'`, im Film, nicht tiefer)**:
- **meiden** (`fuer:'w'`, wie Plan `fallen[1]`): 5.Sc3 Lg7 6.Le3 e6?? 7.Sdb5 (Sd6+; Tiefe 24 +3,09; Plan Tiefe 26 +3,22). `haeufig` n 506, e6 0,21 (human.json).
  Verteidigung 6…Sf6 (+0,26). Im Teil ein Satz: dasselbe Loch nach 6…e5? (7.Sdb5 +6,21; 7 %) und nach 6.Sf3 e6? (7.Sb5 a6 8.Sd6+ +2,00; 31 % von n 151).
  Weiß übersieht 7.Sdb5 oft (7.Dd2 27 % von n 131) – als Satz „viele Gegner sehen das nicht, verlass dich nicht darauf“, mit Zahl (n ≥ 100).
- **stellen** (`fuer:'b'`): **Abweichung vom Plan.** Plan `fallen[0]` (Köder 6…e6, Fehler 7.Dd2) ist laut Plan selbst `gesund.erfuellt:false`; Köder e6 verliert
  gegen 7.Sdb5, und selbst nach 7.Dd2 steht Weiß +0,91 (Plan `strafe`) – keine Falle für Schwarz. Ersatz im Hauptweg: Köder 11…g5 (Hauptzug, 0,00),
  Fehler 12.Lg3?? h4 (−5,13; 13.Lxh4 gxh4: Figur für **einen** Bauern; R2 Tiefe 24 −4,99), Verteidigung 12.Lxg5. Keine Daten (ab 8.e5 keine Stellung) → `haeufig` weg, kein „viele“.
  Daneben als Satz: 12.De4?? gxf4 (−6,90). → `wiring`.

**Sechs Abzweigungen (kb-varianten8/kb-q-var1; `tiefer:true`, `art:'abweichung'`)**. Erreichbarkeit: alle schwarzen Züge auf dem Weg sind Kurszüge
(Hauptweg oder Vertiefung 5.Sc3 Lg7 6.Le3 Sf6). Weiße Fehler mit Daten gibt es keine (Tiefe 24 alle innerhalb 0,5: 5.Le3 Lg7 6.c3 −0,24, 6.Sxc6 −0,04;
6.Le3 d6 7.Lb5 +0,31, 7.Sxc6 −0,02; 6.Le3 Sf6 7.Dd2 +0,06 (Sg4 reicht nicht), 7.Lb5 −0,14, 7.Ld3 −0,16; 7.Lc4 e6 8.Ld2 −0,12, 8.Df3 −0,05; 5.Lc4 Lg7 6.Df3 −0,16, 6.c3 −0,36;
6.Dd4 Sf6 7.e5 Sd5 8.De4 −0,88; Gabeltrick 7.Lc4 0-0 8.0-0 Sxe4 9.Sxe4 d5 nur 0,00) → die drei weißen Fehler sind Stockfish-Linien im Hauptweg (Herkunft `E`, keine Zahl).

| Nr | Fehler von | Weg | Fehler | Daten | Strafe (Tiefe 24) | richtig | Motiv |
|---|---|---|---|---|---|---|---|
| S1 | Schwarz | 4…g6 5.Lc4 | 5…Sxd4? | 5 % von n 295 | 6.Dxd4 (greift h8 an) Sf6 7.Sc3 Lg7 8.e5 Sg8 9.Lf4 e6 10.Sb5 +3,1 | 5…Lg7 +0,03 | Tausch holt die Dame mit Tempo ins Zentrum |
| S2 | Schwarz | Hauptweg bis 8.e5 | 8…Sh5? | – | 9.g4 Tb8 10.gxh5 Txb2 +4,13 (an Txb2 Figur gegen **einen** Bauern; ob gxh5 als zweiter dazukommt, in R6 mit Tiefe 24 rechnen und den w-Text bei Sh5 in Teil 4 im selben Zug angleichen) | 8…Sg8 0,00 | Springer am Rand: f4 (Ld2), g3, f6 (e5) gedeckt |
| S3 | Schwarz | Hauptweg bis 10.Lf4 | 10…Lxe5?? | – | 11.Lxe5 Db6 12.Lxh8 +8,34 | 10…h5 0,00 | Zählen: zwei gegen zwei, wer zuerst schlägt, verliert |
| W1 | Weiß | Hauptweg bis 8…Sg8 | 9.Lc4? | – | 9…Lxe5 10.0-0 d5 11.Te1 Lg7 12.Ld3 Sf6 −1,62 (Mehrbauer) | 9.De2 0,00 | e5 ohne Deckung |
| W2 | Weiß | Hauptweg bis 12…Dxe5 | 13.Df3?? | – | 13…Dxg5+ −7,59 (Dd3?? −7,43) | 13.Le3 0,00 | Doppelangriff der Dame (e-Linie und g5) |
| W3 | Weiß | Hauptweg bis 17…e5 | 18.Lxe5? | – | 18…dxe5 19.Txe5+ Kf8! (Kd8? 20.Lxc6 +0,56; Le6? 20.Lxc6+ +1,49) −3,21: Läufer gegen zwei Bauern | 18.Le3 0,00 | Zwei gegen einen, aber ein Läufer für einen gedeckten Bauern (R8 statt 14.Dd3? Sg4: dort hält 15.Le2 Sxe3 16.fxe3 bei −2,00 ohne Material) |

Nach Zug 8: S3, W1, W2, W3 (Pflicht ≥ 2). Paare: W1/S3 (e5 ungedeckt gegen e5 zu früh genommen), Falle stellen/W2 (der Läufer auf g5 bzw. g3).
**Offen für die Bauphase**: S1 endet bisher ohne Material (+3,1, König kommt nach Sd6+ nicht mehr zur Rochade): in der Baurunde 8–12 Halbzüge weiter rechnen;
erreicht die Linie keinen Materialgewinn oder ≥ +300, Ersatz 6.Le3 Db6? (6 % von n 506; 7.Sd5 Da5+ 8.Ld2 Dd8 9.Lc3 +1,36, ebenfalls verlängern).
Reserve mit Daten, falls S2 oder S3 das Endkriterium nicht erreichen: 6.Sf3 e6? (5.Sc3 Lg7 6.Sf3; 31 % von n 151; 7.Sb5 a6 8.Sd6+ +2,00; Motiv wie die Falle meiden).
Test: Der Serientest darf die Zuordnung Falle ↔ `plan.fallen` (e-caro-kann-Test Zeile 56 und 70–73: `fehler`, `verteidigung`, `gesund`) für die Falle `fuer:'b'` nicht übernehmen;
kein gemeinsamer Test und `kurs-pruef` binden Kurs-Fallen an `plan.fallen` (geprüft per grep), darum genügt `wiring`.
W1 und W3 ebenfalls auf ≥ 100 und +1 Bauer bzw. ≥ 300 verlängern. Endkriterium und Test wie bei e-caro-kann (Endwert aus wert.json, Material).
Fragen: bei Weiß-Fehlern ist die Strafe ein schwarzer Zug (q W1 9…Lxe5, W2 13…Dxg5+, W3 14…Sg4); bei Schwarz-Fehlern Frage vor dem Fehler aus Sicht
von Schwarz (S2 und S3 hängen an den Fragen 8…Sg8 und 10…h5 des Hauptwegs, dort Ratesatz „Was, wenn …“; S1 q 5…Lg7, w Sxd4).

**Vertiefungen (`tiefer:true`, stufe 1600, aus Plan `abweichungen`)**: (A) „Der Springer nach c3“ 5.Sc3 (30 % von n 1732) Lg7 6.Le3 Sf6 7.f3 0-0 8.Sb3 d6 9.Dd2 Le6
10.0-0-0 Dc7 11.g4 (Plan Folge, Buch); dort hängt die Falle meiden. (B) 5.Le3 (9 %) Lg7 6.Sc3 Sf6 – Zugumstellung zu (A), nur ein Satz. (C) „Der Läufer nach c4“
7.Lc4 (21 % von n 677) d6 8.h3 Sf6 9.e5 Sd7 10.exd6 Sb6 11.Ld3 0-0 12.dxe7 Dxe7+ 13.De2 (Plan Folge). (D) „Der Bauer nach c4“: 5.c4 (Stockfish-Bester; 1400 keine
Zahl, 2500+ 48 %) – hier die Partie Firouzja–Abdusattorov, FIDE-Schnellschach-WM der Mannschaften, London 2025, 0-1 (Zugfolge 2…g6 … 5.c4, `quellen` art partie)
in einem Satz; Folge kurz mit Stockfish Tiefe 24.
**Tafeln**: (1) Kern nach 4…g6: 1400 Sc3 32 %, Sxc6 31 %, Le3 15 % (n 182); 2500+ c4 48 %, Sc3 42 % (n 26528) – Pointe: Vereinsspieler tauschen auf c6,
Starke binden mit c4. Im Hauptfilm liegt der Kern früh (Halbzug 8): mit `kurs-film --plan` prüfen; t0 < 120 s → Tafel an den Anfang von Vertiefung (D)
(Stellung = Kern, `stat:true`). (2) nach 5.Sxc6: bxc6 96 % (1600, n 100) – zu wenig Aussage, entfällt. Zweite Tafel nur, wenn eine Stelle mit Daten passt.
**Übungen (2, Schwarz am Zug)**: (1) nach 12.Lxg5 (Schwarz holt e5: Dxe5), `ziel:'remis'`, `zuege` 15 (Wert 0,00); (2) Falle meiden nach 6.Le3 (Schwarz am Zug, Sf6 hält,
`ziel:'remis'`) oder nach 12.Lg3?? (Schwarz gewinnt mit h4, Wert aus Sicht Schwarz ≥ 150). Beide Stellungen im Kurs.
**Merkspruch (Vorschlag für den Integrator)**: Sachkern: Der Läufer g7 und die Dame c7 greifen e5 an, h5 und g5 lenken den Läufer f4 ab; nie zu früh e6 (Loch d6).
Fassung: „Läufer nach g7, Dame nach c7 – erst h5, dann g5, dann fällt e5.“

**Takt**: R2 Gerüst `kurse/e-beschleunigter-drache.json` mit Teilen 1–4 und Test `tests/kurse-serie-e-beschleunigter-drache.test.mjs` (Vorlage e-caro-kann, Liste
`UNFERTIG`); R3 Teile 5–7 mit Falle stellen; R4 Endspiel 8, Schluss 9; R5 Vertiefungen A–D und Falle meiden, Tafel; R6 S1, S2 (vorher S1 verlängern); R7 S3, W1;
R8 W2, W3; R9 Übungen, Kurzfassung, wert.json, Durchsicht 390×800, `ready`.

## KB.5 Schritt 5: e-slawisch – Plan und Hauptweg (30.12., R1 nur Plan)

Quelle: `kurse/plan/eroeffnungen.json`, Eintrag `e-slawisch` (seite `b`, D10, Hauptfolge „serie-ohne-meisterpartie“, 60 Halbzüge, 40 Buch + 20 Stockfish;
Buch ab Halbzug 9 aus `linien.json` slaw-v5 = Geller-Gambit 5.e4, nicht die Theorie-Hauptlinie 5.a4). Zahlen nur aus `kurse/stufen.json` (Tafeln) bzw. human.json
(`haeufig`, Abzweigungen). Aus Sicht von Schwarz. Rechnungen: Stockfish Tiefe 24 (MultiPV 3) mit /tmp/kbdr/ln.mjs, Fehlzug-Suche je Hauptweg-Stellung mit
/tmp/kbdr/allm.mjs Tiefe 14 (Ausgaben /tmp/kbsl/*.out, Datenbaum /tmp/kbsf/tree.mjs). Werte aus Sicht von Weiß. Werte zu ok-/w-Zügen in den Teilen
ohne „Tiefe 24“ stammen aus der Tiefe-14-Suche: in der Baurunde mit Tiefe 24 nachrechnen, bevor sie in einen Text kommen.

**Hauptweg**: 1.d4 d5 2.c4 c6 (Kern) 3.Sf3 Sf6 4.Sc3 dxc4 5.e4 b5 6.Le2 e6 7.0-0 Lb4 8.Dc2 Sbd7 9.a4 Lb7 10.axb5 cxb5 11.e5 Sd5 12.Sxb5 S7b6
13.b3 c3 14.Sd6+ Lxd6 15.exd6 0-0 16.Sg5 Sf6 17.La3 a5 18.d7 h6 19.Sf3 Le4 20.Dxc3 Sbd5 (Buchende) 21.Dc4 Sb4 22.Lxb4 axb4 23.Txa8 Lxa8 24.Dxb4 Dxd7
25.Ta1 Dc6 26.Dc5 Db7 27.Lc4 Se4 28.Da7 Sd6 29.Dxb7 Lxb7 30.Se5 Td8. Werte (Tiefe 22) durchgehend 0,0 bis +0,4.
Daten (human.json): 4.Sc3 n 1817 (dxc4 nur 7 %), 5.e4 n 161 (55 %), danach n 103 (Lg4 31 %, b5 29 %, e6 17 %); ab 5…b5 keine Stellung mehr.
**Material (Lehre aus Italienisch)**: ab 20…Sbd5 hat Weiß einen Bauern mehr (34:33, bei 24…Dxd7 25:24, am Ende 16:15), Stockfish trotzdem 0,0 bis +0,2.
Der Kurs sagt das offen: „Du hast einen Bauern weniger, aber der weiße d-Bauer ist allein und deine Figuren stehen aktiv; Stockfish sieht Gleichstand.“
Ende bei 24…Dxd7 (Bauer d7 geholt, Türme getauscht), Stockfish-Strecke 25–30 höchstens ein Schritt; nie nur „ausgeglichen“.

**Roter Faden**: c6 stützt d5, ohne den Läufer c8 einzusperren (Unterschied zu e6). Nach dxc4 hält b5 den Bauern c4 (Geller). Erstes Nebenmotiv:
geht der Läufer c8 zu früh heraus, fehlt die Deckung von b7 (Db3) – Falle meiden, S1. Zweites: h7, sobald Weiß mit Sg5 und Dc2 zielt – Frage 16…Sf6, S3, W3.
Drittes: der Bauer c4/c3 als Stachel (Falle stellen, W2).

**Teile (Entwurf, je Runde ein bis zwei)**:
1. Einstieg „Wer steht besser?“ (Ratesatz): Stellung nach 6.Lxc4? bxc4 7.Da4 (**kein Schach**, berichtigt in R2: der Bauer c6 sperrt die Diagonale a4–e8; Tiefe 24 −5,01,
   beste Antworten g6, e6, Sfd7): die Dame greift c4 und c6 an, trotzdem steht Schwarz klar besser: einen ganzen Läufer mehr, Bauern gleich viele. Dann „Wie es dazu kommt“; Hauptteil mit `s:''`.
2. „Die Antwort auf das Damengambit“: 1.d4 d5 2.c4, q 2…c6 (m; d5 stützen, Läufer c8 bleibt frei). ok e6 und dxc4 je mit Warum (R2, Tiefe 24: c6 +0,19, e6 +0,15, dxc4 +0,23 – gleichauf).
3. „Erst der Springer“: 3.Sf3, q 3…Sf6 (m, Plan Frage 3; w Lf5 19 % von n 2412: 4.cxd5 cxd5 5.Db3 +0,92, dann 5…Sf6 6.Dxb7 Sbd7 +0,96 Mehrbauer;
   Verweis auf die Falle meiden). ok dxc4, e6.
4. „Der Bauer c4“: 4.Sc3, q 4…dxc4 (Hauptweg; Stockfish-Bester e6, dxc4 verliert 0,46 → e6 ok mit Warum „Semi-Slawisch“). w Lg4 (29 % von n 1817) → S1.
5. „b5 hält den Bauern“: 5.e4, q 5…b5 (m; Stockfish-Zweitbester Lg4 schon +0,91: 6.Lxc4 e6 +0,84; e6 17 %: 6.Lxc4 +1,55 – beide w mit Warum „Weiß holt c4
   zurück und hat das Zentrum“; Lg4 hat 31 % von n 103). Dann **Falle stellen** (6.Lxc4?), Hauptweg 6.Le2 e6 7.0-0.
6. „Der Läufer nach b4“: q 7…Lb4 (ok a5 +0,05, Le7 +0,06 als Bester; w Ld6?? → S2), 8.Dc2 Sbd7 9.a4, q 9…Lb7 (ok a6 +0,52), 10.axb5 cxb5.
7. „Der Bauer kommt nach e5“: 11.e5 (W1 hängt hier), q 11…Sd5 (m; w 0-0?? 12.exf6 +5,72, Se4? 12.Sxe4 +5,55: e4 zweimal angegriffen, einmal gedeckt;
   Sg8 +1,92), 12.Sxb5 S7b6.
8. „Der Bauer c3“: 13.b3 (W2), q 13…c3 (m; ok cxb3 +0,42), 14.Sd6+ Lxd6 15.exd6 0-0.
9. „Wer deckt h7?“: 16.Sg5, q 16…Sf6 (**einziger Zug**: fast jeder andere erlaubt 17.Dxh7#; w Dxd6?? 17.Dxh7# (Tiefe 24 M1), Dxg5?? 17.Lxg5 +7,8; ok g6 +0,59).
   Diese Frage ist die Hauptfrage des Kurses, keine der sechs Abzweigungen. 17.La3 (W3) a5 18.d7, q 18…h6 (w Dxd7? 19.Lxf8 Kxf8 +2,59: der Turm f8 hängt am La3;
   ok? Dc7 +1,13 nur Satz).
10. „Der Bauer d7 fällt“: 19.Sf3 Le4 (greift Dc2 an) 20.Dxc3 Sbd5 (greift Dc3 an) 21.Dc4 Sb4 22.Lxb4 axb4 23.Txa8 Lxa8 24.Dxb4 Dxd7 – zwei Schritte mit je einer
    Absicht, Bilanz mit dem Minusbauern wie oben.
11. „Was du mitnimmst“ (c6/b5, b7 erst nach Lb7 sicher, h7 mit Sf6 decken; kein Wort über Film/App/Buch).

**Fallen (`art:'falle'`, im Film, nicht tiefer)**:
- **meiden** (`fuer:'w'`, wie Plan `fallen[1]`): 3.Sc3 Lf5? 4.Db3 (Tiefe 24 +1,37; Plan Tiefe 26 +1,52). `haeufig` n 5718, Lf5 0,2116 (human.json).
  Beste Verteidigung 4…Db6 5.Dxb6 axb6 6.cxd5 +1,47 (kein Material, Doppelbauer b, Weiß klar besser); 4…Sf6? 5.Dxb7 Sbd7 +1,39 (Mehrbauer). Richtig 3…Sf6 (Hauptweg-
  Zugumstellung). Ein Satz: dasselbe nach 3.Sf3 Lf5? 4.cxd5 cxd5 5.Db3 (Teil 3). Tafel 2 hier (siehe Tafeln).
- **stellen** (`fuer:'b'`): **Abweichung vom Plan.** Plan `fallen[0]` (Köder 3…Lf5 nach 3.Sc3, Fehler 4.e3) ist laut Plan `gesund.erfuellt:false` (der Köder selbst
  verliert gegen 4.Db3, siehe Falle meiden). Ersatz im Hauptweg: Köder 5…b5 (Hauptzug, 0,00), Fehler 6.Lxc4? bxc4 7.Da4 (kein Schach; Tiefe 24 −5,01; nach Dxc4: Läufer gegen
  zwei Bauern), Verteidigung 6.Le2 (0,00) oder 6.a4. Daneben als Satz: 6.Sxb5? cxb5 (−4,9). Keine Daten (ab 5…b5 keine Stellung) → kein `haeufig`, kein „viele“. → `wiring`.

**Sechs Abzweigungen (kb-varianten8/kb-q-var1; `tiefer:true`, `art:'abweichung'`)**. Erreichbarkeit: alle schwarzen Züge davor sind Kurszüge (Hauptweg).
Weiße Fehler mit Daten gibt es auf erreichbaren Wegen nicht (Datenbaum ab dem Kern, n ≥ 100: alle weißen Abweichungen ≤ 0,7, etwa 4.Sc3 Lg4 5.e3 34 %, 3.Sc3 Lf5 4.e3 11 %;
die Daten zu 3.Sc3 dxc4 4.e4 b5 5.d5/a3 sind nicht erreichbar, der Kurs antwortet 3…Sf6) → die drei weißen Fehler sind Stockfish-Linien im Hauptweg (Herkunft `E`, keine Zahl).
Schwarze Fehler mit Daten sind alle das b7-Motiv (3.Sf3 Lf5 19 %, 3.Sf3 Lg4 18 %, 4.Sc3 Lg4 29 %, 4.Sc3 Lf5 28 % nur +0,58); eins als Falle, eins als S1, der Rest als Satz.

| Nr | Fehler von | Weg | Fehler | Daten | Strafe (Tiefe 24) | richtig | Motiv |
|---|---|---|---|---|---|---|---|
| S1 | Schwarz | Hauptweg bis 4.Sc3 | 4…Lg4?! | 29 % von n 1817 | 5.Se5 (greift den Läufer an, zielt auf f7/Db3) Lh5? 6.cxd5 Sxd5 7.g4 Lg6 8.h4 +3,02 (Läufer wird mit h5 gefangen) | 5…Lc8 +0,77 (Zeitverlust, kein Material); vorher 4…dxc4 | Läufer zu früh heraus |
| S2 | Schwarz | Hauptweg bis 7.0-0 | 7…Ld6?? | – | 8.e5 Le7 9.exf6 +6,21 (Bauerngabel Ld6/Sf6) | 7…Lb4 | e4–e5 gabelt |
| S3 | Schwarz | Hauptweg bis 16.Sg5 | 16…Dxd6?? | – | 17.Dxh7# | 16…Sf6 | h7 (hängt an Frage 16…Sf6: dort w-Text kurz, Abzweigung zeigt das Matt und die Deckung) |
| W1 | Weiß | Hauptweg bis 10…cxb5 | 11.Lg5? | – | 11…Lxc3 12.Dxc3 Sxe4 13.Lxd8 Sxc3 14.bxc3 Kxd8 −5,06 (Läufer und Bauer mehr); besser für Weiß 12.e5 Lb4 13.exf6 gxf6 −2,58 (Schwarz behält den Mehrbauern) | 11.e5 | e4 hängt, sobald Sc3 weg ist |
| W2 | Weiß | Hauptweg bis 12…S7b6 | 13.Dxc4?? | – | 13…Sxc4 14.Lxc4 −7,97 (Dame gegen Springer und Bauer) | 13.b3 | c4 ist vom Sb6 gedeckt |
| W3 | Weiß | Hauptweg bis 16…Sf6 | 17.Sxh7? | – | 17…Sxh7 18.Dxc3 Dh4 −4,54 (Springer gegen Bauer, kein Angriff) | 17.La3 | nach Sf6 ist h7 gedeckt |

Nach Zug 8: S3, W1, W2, W3 (Pflicht ≥ 2). Paare: S3/W3 (h7 offen bzw. gedeckt), Falle stellen/W2 (der Bauer c4 ist gedeckt).
**Reserve** (alle Tiefe 24, Hauptweg): 14.Sxc3?? Sxc3 −6,39 (Weiß); 11…0-0?? 12.exf6 +5,72 und 11…Se4? 12.Sxe4 +5,55 (Schwarz, als w-Texte in Teil 7);
18…Dxd7? 19.Lxf8 +2,59 (Schwarz, w-Text in Teil 9).
**Offen für die Bauphase**: S1 auf Materialgewinn verlängern (nach 8.h4 droht h5; mit Tiefe 24 bis zum Läuferfang rechnen); geht das nicht, endet S1 bei +3,02 (≥ 300).
Daneben als Satz in S1: 5…Lf5? 6.cxd5 h5 7.Db3 +2,99 (b7). Fragen: bei Weiß-Fehlern ist die Strafe ein schwarzer Zug (q W1 11…Lxc3, W2 13…Sxc4, W3 17…Sxh7);
bei Schwarz-Fehlern Frage vor dem Fehler aus Sicht von Schwarz (S1 q 4…dxc4 mit w Lg4, S2 q 7…Lb4 mit w Ld6, S3 q 16…Sf6 mit w Dxd6).
Test: Der Serientest darf die Zuordnung Falle ↔ `plan.fallen` für die Falle `fuer:'b'` nicht übernehmen (wie Drache). `plan.fragen` bindet kein gemeinsamer Test
und `kurs-pruef` nicht (grep: nur `tests/kurs-plan-e-abweichung.test.mjs` für London, der Caro-Kann-Test Zeile 32 für seinen eigenen Plan).
Plan-Fragen: Nr 1 (3.Sc3: m dxc4, w Lf5) → Falle meiden; Nr 2 (4.Sc3: m e6, w Lg4) → Hauptweg spielt dxc4 (e6 ok), Lg4 → S1; Nr 3 (3.Sf3: m Sf6, w Lf5) → Teil 3;
Nr 4 (3.e3: m Lf5, w dxc4 6 % von n 1784, +0,79) → Vertiefung C.

**Vertiefungen (`tiefer:true`, stufe 1600, aus Plan `abweichungen`)**: (A) „Der Springer nach c3 zuerst“ 3.Sc3 (49 % von n 11648): 3…Sf6 4.Sf3 (37 % von n 3394) dxc4 –
Zugumstellung zum Hauptweg; 4.Lg5 (23 %) und 4.e3 (12 %) je ein Satz. Tafel 1 am Anfang (Stellung = Kern, `stat:true`). (B) „Weiß tauscht auf d5“ 3.cxd5 (12 %) cxd5
4.Sc3 Sf6 5.Sf3 e6 6.Lf4 Lb4 7.Tc1 0-0 8.e3 Lxc3+ 9.bxc3 (Plan Folge, Buch); ein Satz: 4…Lf5? (14 % von n 1222) – wieder Db3 gegen b7; 3…Dxd5? (6 % von n 1448)
4.Sc3 +1,63 (Tempo). (C) „Weiß spielt e3“ 3.e3 (11 %), q 3…Lf5 (Plan Frage 4; jetzt richtig: e3 sperrt den Läufer c1, gegen Db3 hilft Db6) bzw. Plan Folge
3…Sf6 4.Sf3 Lf5 5.Sc3 e6 6.Sh4 Lg6 7.Sxg6 hxg6 8.Ld2 dxc4 9.Lxc4; hier die Partie Carlsen–Firouzja, Champions Chess Tour Finals, Toronto 2023, Schnellschach, 0-1
(Plan `partie`, 3.e3 Sf6 4.Sc3 e6 …) in einem Satz: „Firouzja spielte Sf6 und e6 und gewann gegen Carlsen“ (`quellen` art partie). (D) „Weiß spielt a4“ 5.a4 (9 % von n 161;
Theorie-Hauptzug, verhindert b5) Lf5 6.Se5 e6 7.f3 Lb4 8.Sxc4 0-0 (linien.json slaw-h): jetzt darf der Läufer heraus, weil b5 nicht mehr geht. Folge kurz, Tiefe 24.
**Tafeln** (höchstens zwei; Kern liegt bei Halbzug 4, t0 sicher < 120 s): (1) Kern nach 2…c6: 1400 Sc3 50 %, Sf3 18 %, cxd5 12 % (n 1173); 2500+ Sf3 48 %, Sc3 30 %,
cxd5 18 % (n 137767) – am Anfang von Vertiefung A. (2) nach 3.Sc3: 1400 Sf6 43 %, Lf5 19 %, e6 17 % (n 621); 2500+ Sf6 88 %, dxc4 5 %, e6 5 % (n 42624) – am Anfang
der Falle meiden (Pointe: jeder Fünfte auf 1400 spielt Lf5, Starke fast nie). Beide in `kurse/stufen.json`; Lage mit `kurs-film --plan` prüfen (erste Tafel nicht vor 120 s).
**Übungen (2, Schwarz am Zug)**: (1) nach 16.Sg5 (Hauptweg, +0,27), `ziel:'remis'`, `zuege` 15 („Deck h7“); (2) nach 6.Lxc4? (−4,36), `ziel:'remis'`, `zuege` 10
(„Schlag den Läufer“). Beide Stellungen im Kurs.
**Merkspruch (Vorschlag für den Integrator)**: Sachkern: c6 stützt d5 und lässt den Läufer c8 frei; nach dxc4 hält b5 den Bauern; der Läufer c8 geht erst heraus,
wenn b7 nicht mehr hängt (Db3). Fassung: „c6 stützt d5, b5 hält c4 – und der Läufer wartet, bis b7 sicher ist.“

**Takt**: R2 Gerüst `kurse/e-slawisch.json` mit Teilen 1–4 und Test `tests/kurse-serie-e-slawisch.test.mjs` (Vorlage e-beschleunigter-drache, Liste `UNFERTIG`);
R3 Teile 5–7 mit Falle stellen; R4 Teile 8–11; R5 Vertiefungen A–D, Falle meiden, Tafeln; R6 S1 (vorher verlängern), S2; R7 S3, W1; R8 W2, W3;
R9 Übungen, Kurzfassung, wert.json, Durchsicht 390×800, `ready`.

## Nächster Schritt

**e-beschleunigter-drache R9 fertig, Kurs `ready` (30.12., Commit `650970dd`, `stand:'entwurf'`)**:
- Übungen (Schwarz am Zug, `ziel:'remis'` wie e-caro-kann): (1) nach 12.Lxg5 (Hauptweg, Wert +0,10 aus Sicht von Weiß), 15 Züge, „Hol dir den Bauern mit der Dame“;
  (2) nach 12.Lg3?? (Falle „Der Läufer auf g3“, −5,25), 10 Züge, „Fang ihn mit einem Bauernzug“ (nach h4 hat der Läufer kein sicheres Feld; Test prüft das).
- Kurzfassung [12, 14, 16] = „Wer deckt e5?“, „Erst h5, dann g5“, „Die Dame auf e5“; hochkant 122,4 s, quer (ganzer Film) 647,4 s.
- `kurs-pruef`: gut (135 Schritte, 14 Fragen), nur die drei Hinweise Merkspruch, Muster, Falle g3 ohne haeufig (alle `wiring`).
- Sicht 390×800 hell und dunkel (`KURS=e-beschleunigter-drache GROESSEN=390x800 node tests/kurse-serie-e-sicht.mjs`): alle 14 Fragen mit Fehlzug und richtig,
  Frage vor der ersten Vertiefung (Ja/Nein) ok. Einziger Befund: die Tafel am Anfang von Vertiefung „Der Bauer nach c4“ ist höher als der Sprechbereich, die Zeile 2500+
  wird von den Knöpfen verdeckt (wie e-caro-kann, Punkt style.css:250 im wiring). Sichtskript: FEHLZUG-Liste für Drache, und ist der Schritt vor der ersten Vertiefung
  eine Frage (hier 4…g6), antwortet das Skript erst richtig.
- Spur-Gate grün (2098 pass, check ok).
**e-slawisch R1 fertig (30.12.)**: Plan steht unter „KB.5 Schritt 5“ (Hauptweg bis 24…Dxd7 mit offener Bilanz Minusbauer, Teile 1–11, Falle meiden wie Plan,
Falle stellen ersetzt durch 6.Lxc4? bxc4, sechs Abzweigungen S1–S3/W1–W3, davon vier nach Zug 8, Vertiefungen A–D, zwei Tafeln, Übungen, Merkspruch, Takt).
**e-slawisch R2 fertig (30.12.)**: Gerüst `kurse/e-slawisch.json` (rang 5, gruppe „Slawisch (Schwarz)“, `stand:'entwurf'`) mit Teilen 1–4, Serientest
`tests/kurse-serie-e-slawisch.test.mjs` (7 Tests, Liste `UNFERTIG`), `kurse/e-slawisch.wert.json` (19 Stellungen, `kurs-pruef --wert`).
- Einstieg nach 6.Lxc4? bxc4 7.Da4 (kein Schach, Doppelangriff c4/c6; Text ohne „Schach“; Bilanz „einen ganzen Läufer mehr“). Test: Schwarz am Zug, nicht im Schach, Dame greift c4 und c6 an.
- Fragen (Tiefe 24, Sicht Weiß): q 2…c6 (+0,19; ok e6 +0,15, dxc4 +0,23); q 3…Sf6 (+0,21; ok e6 +0,22, dxc4 +0,26; w Lf5 4.cxd5 cxd5 5.Db3 +0,98, Text „Dame greift b7 und d5 an“,
  kein Bauernverlust behauptet, beste Antwort 5…Sc6 hält); q 4…dxc4 (+0,22; ok e6 +0,20, a6 +0,19; w Lg4 5.Se5 Lc8 +0,74 „zwei Züge verloren“, w Lf5 5.Db3 Db6 +0,51 „etwas besser“).
  Abweichung vom Plan: dxc4 verliert bei Tiefe 24 nichts mehr gegen e6 (Plan Tiefe 22: 0,46), darum e6 ohne „Stockfish zieht vor“.
- `kurs-pruef`: nur Fehler „Hauptfilm endet vor Zug 30“ und die sechs Hinweise des unfertigen Kurses.
- Spur-Gate grün (2128 pass, check ok).
**e-slawisch R3 fertig (30.12., Commits `009d894e` und Nachtrag `accfff41`)**: Teile 5–7 und Falle stellen. Nachtrag: ok-Texte am Brett geprüft (a5 deckt b4 und bereitet b4 vor; Lb7 hinter c6), Bilanzen Ld6 (bis Lxf6) und Rochade (bis Sxf6) als Figur für einen Bauern.
- „b5 hält den Bauern“: 5.e4, q 5…b5 (Tiefe 24 −0,02; w Lg4 6.Lxc4 e6 +0,92 „deutlich besser“, w e6 6.Lxc4 +1,53 „klar besser“; kein ok).
- Falle „Der Läufer schlägt auf c4“ (`fuer:'b'`, gesund, ohne haeufig, im Film): Köder b5, Ratesatz, 6.Lxc4?? (Zeichen laut kurs-pruef), bxc4, 7.Da4 (kein Schach, c6 sperrt),
  Bilanz „einen Läufer für einen Bauern“ (c6 deckt Sb8, nur c4 fällt; −5,00), Satz 6.Sxb5 cxb5 (−4,89), verteidigung 6.Le2 (−0,05). Endet in der Einstiegsstellung (Test).
- „Der Läufer nach b4“: 6.Le2 e6 7.0-0, q 7…Lb4 (+0,16; ok Le7 +0,08, a5 0,00, Lb7 −0,01; w Ld6 8.e5 Le7 9.exf6 +6,10), 8.Dc2 Sbd7 9.a4, q 9…Lb7 (+0,28; ok Db6 +0,40;
  a6 +0,53 nicht als ok), 10.axb5 cxb5.
- „Der Bauer kommt nach e5“: 11.e5, q 11…Sd5 (+0,25; w 0-0 exf6 +5,54, Se4 Sxe4 Lxe4 Dxe4 +5,71, Sg8 Sxb5 +2,48), 12.Sxb5 (c4 hängt an Le2/Dc2) S7b6 (+0,18, Bauern gleich).
- Tests: Falle-Test wie Drache, neuer Test der Fragen b5 bis Sd5; UNFERTIG Zug 13, Hinweis „keine Falle, die … stellt“ weg, „Falle … ohne haeufig“ dazu (wiring wie Drache).
- Spur-Gate grün (2140 pass, check ok). Ausgaben /tmp/kbsl/r3a.out, r3b.out.
**e-slawisch R4 fertig (30.12.)**: Teile 8–11, Hauptweg ganz bis 30…Td8 (60 Halbzüge, h ab Halbzug 41 `E`). Werte Tiefe 24 (Sicht Weiß), Ausgaben /tmp/kbsl/r4a.out, r4b.out, r4c.out, r4m1–3.out.
- „Der Bauer geht nach c3“: 13.b3, q 13…c3 (+0,13; ok cxb3 +0,16; w 0-0: bxc4, c4 vom Le2 gedeckt, Bauer weniger, Springer weichen aus, +5,5 – **keine** Figur, Linie bxc4 Se7 c5 Sbd5), 14.Sd6+ Lxd6 15.exd6 0-0.
  Fast jeder andere Zug ≥ +1,5 (Tiefe 16, r4m1.out) → sonst-Satz.
- „Wer deckt h7?“: 16.Sg5, q 16…Sf6 (+0,17; w Dxd6 und h6 je Dh7# (Test isCheckmate), Dxg5 Lxg5 +7,7, g6 Se4 +0,71 „etwas besser“, wert.json nur +0,50 → Test „schlechter, unter 1“). Ohne ok.
  17.La3 (zielt auf f8, d6 noch dazwischen) a5 18.d7, q 18…h6 (+0,22; w Dxd7 Lxf8 Kxf8 +2,54, Sbxd7 Lxf8 Sxf8 +1,53; Qc7 +1,21 nicht als w). t mit Bilanz: nimmt Weiß den Turm, Turm für Springer und Bauer d7, Tiefe 24 0,00.
- „Der Bauer auf d7 fällt“: 19.Sf3 Le4 20.Dxc3 Sbd5 | 21.Dc4 … 24.Dxb4 Dxd7 (E) | Bilanz-Satz (Weiß einen Bauern mehr, Figuren gleich, d4 allein, +0,05) | 25.Ta1 … 30.Se5 Td8 (E, ein Schritt, +0,10; Plan: Sf5, dann greifen Springer und Turm d4 an).
- „Was du mitnimmst“ (6 Sätze). Test: neuer Test R4 (Fragen, Matt, Bilanzen, Material, Länge = Hauptfolge), UNFERTIG.fehler leer; alter Endtest sucht jetzt N7b6.
- `kurs-pruef`: gut (54 Schritte, 10 Fragen), nur die sechs Hinweise. Spur-Gate grün (2149 pass, check ok).
**e-slawisch R5 fertig (30.12.)**: Vertiefungen A–D, Falle meiden, zwei Tafeln. Werte Tiefe 24 (Sicht Weiß), Ausgaben /tmp/kbsl/r5a.out, r5b.out, r5c.out; Daten human.json mit /tmp/kbsl/hd.mjs.
- Reihenfolge: Teil 2 „Die Antwort auf das Damengambit“ → B „Weiß tauscht auf d5“ → C „Weiß spielt e3“ → Teile 3, 4 → A „Der Springer nach c3 zuerst“ → D „Weiß spielt a4“ → Falle „Die Dame greift b7 an“ → Teil 5 …
- B (Plan-Folge ganz, B): q 3…cxd5 (w Dxd5 4.Sc3 +1,74), q 4…Sf6 (ok e6 +0,29; w Lf5 5.Db3 +0,75, greift b7 und d5 an), Ende nach 9.bxc3 +0,24 (c3 allein auf halboffener c-Linie, a2 isoliert; Plan Lb5-Tausch, Da5).
- C: der Plan-Folge gefolgt (3…Sf6 4.Sf3), q 4…Lf5 (+0,22; ok e6 +0,21, a6 +0,18; w dxc4 5.Lxc4 +0,66; nach 5.Db3 Db6 +0,05 / Dc7 +0,08), Abweichung von Plan-Frage 4 (dort q schon im 3. Zug).
  Ende nach 9.Lxc4 +0,32. Partie Carlsen–Firouzja (Toronto 2023, Schnellschach, 0-1) als „anderer guter Aufbau“ (Sf6, e6, ohne Lf5), Quelle `carlsen-firouzja`; „Playoff“ nicht genannt (Daten widersprüchlich: turnier Playoff, Broadcast rr7).
- A: Tafel 1 (Kern, 1400 Sc3 50 %, 2500+ Sf3 48 %/Sc3 30 %), q 3…Sf6 (ok dxc4 +0,11, e6 +0,18; w Lf5 4.Db3 als Lehrstelle zur Falle), 4.Sf3 dxc4 = Hauptweg-Stellung (Test). Sätze: 4.Lg5 dxc4 (−0,12 bis −0,25), 4.e3 Lf5 (+0,25).
- D (linien slaw-h): q 5…Lf5 (+0,34; ok e6 +0,20; w b5 axb5 cxb5 Sxb5 +1,53, Ta1 greift a7 an). Warum: der Bauer c4 überwacht b3 (Test attackers), nicht „b5 geht nicht“. Ende nach 8…0-0 +0,28, Material gleich.
- Falle meiden (`fuer:'w'`, im Film, haeufig n 5718 / 0,21 / 1400 aus human.json wie Italienisch): Tafel 2 (1400 Lf5 19 %, 2500+ Sf6 88 %), Ratesatz, 3…Lf5? 4.Db3 Db6 5.Dxb6 axb6 6.cxd5 Sf6 7.dxc6 bxc6
  (+1,42, Weiß einen Bauern mehr – R1-Notiz „kein Material“ war falsch), Satz Sf6? Dxb7 (+1,43, auch Mehrbauer), Satz 3.Sf3-Fall, „Nur wenige … Dame nach b3“ (human.json 5,8 % von n 1288), gesund. Verteidigung Sf6.
- Film quer 759,9 s, Tafel 2 im Film bei 137,2 s (≥ 120). `kurs-pruef`: gut (96 Schritte, 15 Fragen), nur Merkspruch, Muster, Falle c4 ohne haeufig.
- Nachtrag (Gegenlesung): Teil 5 beginnt mit „Zurück zur Stellung nach deinem Schlagen auf c4.“; D w b5 bis 9.Lxc4 verlängert (+1,47, Weiß einen Bauern mehr, „halboffene a-Linie“);
  Falle: Sf6 im Schritt erzählt, „Schlägst du zurück, nimmt der Springer auf d5“, „Nur wenige … nach deinem Läufer nach f5 …“; A ok e6 ohne „Halbslawisch“ (nach 3.Sc3 e6 ist es ein anderes System).
- Tests: 3 neue (Vertiefungen/Partie, Fragen der Vertiefungen, Falle Dame b7, Tafeln + Film); `nf6`/`dx` im alten Test auf `b.haupt` beschränkt. Spur-Gate grün (2163 pass, check ok).

**e-slawisch R6 fertig (30.12., Commits `cc6a88c8` und Nachtrag `b5d614ff`)**: Abzweigungen S1 und S2 (`tiefer`, `art:'abweichung'`, stufe 1600). Werte Tiefe 24 (Sicht Weiß),
Ausgaben /tmp/kbsl/r6a.out, r6b.out, r6c.out; Anzeige der Teile mit Werten: `node /tmp/kbsl/r6show.mjs`.
- S1 „Der Läufer wird gejagt“ (hinter Teil 5 „Du schlägst auf c4“, Start = Stellung der Frage 4…dxc4): 4…Lg4?! (Herkunft S, „Fast jeder Dritte auf Stufe 1400“, human.json 29,3 % von n 1817;
  Tiefe 24 +0,79) 5.Se5 (S, „Nur jeder Achte“, 12,5 % von n 559, Stockfish-Bester) Lh5? (+2,86; 5…Lc8 +0,73) 6.cxd5 Sxd5 7.g4 Lg6 8.h4! (+3,04, droht h5: dann hat der Läufer
  kein sicheres Feld, Test) 8…Sd7 9.Sxd7 Sxc3 10.bxc3 Dxd7 11.h5 Le4 12.f3 Ld5 13.e4 Le6: +3,10, wert.json 281, **Material gleich**.
  **Abweichung vom Plan**: kein Läuferfang mit Tiefe 24 (nach dem Tausch auf c3 ist e4 frei); 8…f6 und 8…Sd7 gleichauf (+3,16), darum „Eine der besten Verteidigungen“.
  Bilanz: sechs Läuferzüge, weiße Mitte, keine Rochade, „klar besser“. Satz statt 5…Lf5? 6.cxd5 h5 7.Db3 (Plan) jetzt 5…Lf5 (nach 5.Se5) 6.cxd5 und 7.e4 greift den Läufer an
  (6…Sxd5 +3,51, 6…cxd5 7.e4 +4,17). Teil 5 w Lg4: „meist“ → „am besten“ (keine Daten nach 5.Se5). Quelle `stufen` um die beiden Zahlen ergänzt.
- S2 „Der Läufer auf d6“ (hinter „Der Läufer nach b4“, Start = Stellung der Frage 7…Lb4): 7…Ld6?? (+6,37) 8.e5! Le7 9.exf6 Lxf6 (+6,35) 10.a4 0-0 11.axb5 cxb5 12.Sxb5 (wert 602):
  Weiß eine Figur für einen Bauern, c4 ungedeckt. Satz: 8…Sd5 9.exd6. Ohne Daten, keine Zahl.
- Tests: zwei neue (S1: Daten, Zeichen, Drohung h5, Fluchtweg e4, sechs Läuferzüge, Material, Bilanz, Satz e4; S2: Gabel, Satz Sd5, Material, c4 hängt), Liste `ABZ` für den Vertiefungstest.
- `kurs-pruef`: gut (117 Schritte, 15 Fragen), nur Merkspruch, Muster, Falle c4 ohne haeufig. Spur-Gate grün (2174 pass, check ok).

**e-slawisch R7 fertig (30.12.)**: Abzweigungen S3 und W1 (`tiefer`, `art:'abweichung'`, stufe 1600, Herkunft E, keine Zahl). Werte Tiefe 24 (Sicht Weiß): /tmp/kbdr/r7.out, r7b.out.
- W1 „Der Läufer nach g5“ (hinter „Der Bauer kommt nach e5“, Start = Hauptweg vor 11.e5, +0,18): 11.Lg5?? (−2,76, wert −258; Zeichen laut kurs-pruef), Satz Warnsignal (e4 gedeckt von Sc3 und Dc2,
  angegriffen von Sf6 und Lb7, Test), **q 11…Lxc3** (w Sxe4: 12.Lxd8 Lxc3 13.bxc3 Txd8, Dame für Springer und Bauer, +7,38; w 0-0: 12.e5 h6 13.Lh4, Springer gefesselt, +1,30/+1,63;
  w h6: 12.Lxf6 Sxf6 13.Sxb5, Bauer zurück, −0,11). 12.Dxc3? (−4,80, kurs-pruef verlangt Zeichen, Verlust 14,5) Sxe4 13.Lxd8 Sxc3 14.bxc3 Kxd8: −5,12, wert −490.
  **Abweichung vom Plan**: Bilanz ist „Damen getauscht, zwei Bauern mehr“ (nicht „Läufer und Bauer mehr“); auch der bessere Weg 12.e5 Lb4 13.exf6 gxf6 (−3,01) lässt Schwarz zwei Bauern mehr
  (der e-Bauer geht mit), nicht nur den Mehrbauern. Bester Weiß-Zug nach 11…Lxc3 ist 12.e5 (−3,01), 12.bxc3 Lxe4 −3,54.
- S3 „Die Dame schlägt auf d6“ (hinter „Wer deckt h7?“, Start = Stellung der Frage 16…Sf6): Ratesatz (d6 ohne Schutz), 16…Dxd6?? 17.Dxh7# (wert matt 1), Matt erklärt (h8, f8, f7/g7),
  Warnsignal-Satz, richtig 16…Sf6 deckt h7 (Test).
- Tests: zwei neue (S3, W1), ABZ-Liste um beide ergänzt. `kurs-pruef`: gut (132 Schritte, 16 Fragen), nur Merkspruch, Muster, Falle c4 ohne haeufig. Spur-Gate grün (2186 pass, check ok).

**Nächster Schritt**: e-slawisch R8 – Abzweigungen W2 (Hauptweg bis 12…S7b6, 13.Dxc4?? statt 13.b3, q 13…Sxc4, 14.Lxc4 −7,97; c4 ist vom Sb6 gedeckt; Paar zur Falle auf c4) und
W3 (Hauptweg bis 16…Sf6, 17.Sxh7? statt 17.La3, q 17…Sxh7, 18.Dxc3 Dh4 −4,54; nach Sf6 ist h7 gedeckt; Paar zu S3) laut Tabelle „KB.5 Schritt 5“, je Tiefe 24 nachrechnen
(`node /tmp/kbdr/ln.mjs 24 3 "<Zeile>"`, Material selbst zählen), dann `node tools/kurs-pruef.mjs e-slawisch --wert`, Tests nach Vorlage S3/W1 (ABZ-Liste ergänzen; Kommentar R7 → R8).
Danach R9 Übungen/Kurzfassung/Sicht 390×800/ready. e-italienisch, e-caro-kann und e-beschleunigter-drache nicht mehr ändern (außer auf Antwort).

**e-beschleunigter-drache R8 fertig (30.12., Commits `c80adf05` und Nachtrag)**: Abzweigungen W2 und W3 (`tiefer`, `art:'abweichung'`, stufe 1600, Herkunft E, keine Zahl). Damit liegen alle sechs Abzweigungen.
- W2 „Die Dame greift zweimal an“ (hinter „Die Dame auf e5“, Start nach 12…Dxe5): 13.Df3?? (greift c6 an; d7 deckt c6), **q 13…Dxg5+** (w d5: versperrt nur den Weg nach c6, 14.Lf4 greift die Dame an, ausgeglichen), 14.Kb1.
  Tiefe 24: nach 13.Df3 −7,84, 13.Dd3?? −7,48 (Satz), nach 13…d5 −0,32; Ende nach Kb1 −7,51, Schwarz einen Läufer mehr. wert.json: Ende −746, d5 −22.
- W3 „Zwei Bauern für den Läufer“ (hinter „Der König geht in die Mitte“, Start nach 17…e5): **Abweichung vom Plan**: 14.Dd3? Sg4 trägt nicht (15.Le2! Sxe3 16.fxe3 −2,00, nur Läuferpaar, kein Material;
  15.Ld4 Df4+ 16.Td2 … Sxf2 holt Weiß mit Txh5 zurück). Ersatz 18.Lxe5?? (Weiß zählt Ld4 + Te1 gegen d6) dxe5 19.Txe5+, **q 19…Kf8** (w Le6: 20.Lxc6+ Ke7 21.Lxa8, +1,49;
  w Kd8: Ld7 gefesselt, 20.Lxc6 greift a8 an, +0,56). Ende nach Kf8 Tiefe 24 −3,21 bis −3,50, wert.json −261, Material Läufer gegen zwei Bauern. Zeichen `??` laut kurs-pruef (Verlust 23 Punkte).
- Tests: zwei neue (Warnsignal, Frage, Fehlantworten mit Werten, Material, Bilanz); ABZ-Liste um beide ergänzt. Spur-Gate grün (2085 pass, check ok). Im ersten vollen Lauf fiel einmal der fremde
  Zeittest BE.35 in `tests/be.test.mjs` („ohne Tempo 2: 899“), allein und im zweiten vollen Lauf grün.
- Skripte: `/tmp/kbdr/ln.mjs` (Tiefe, MultiPV, Zeilen) und neu `/tmp/kbdr/allm.mjs Tiefe "<Zeile>"` (jeder legale Zug mit searchmoves, sortiert – zum Suchen von Fehlzügen).
**Nächster Schritt Drache R9**: zwei Übungen (Schwarz am Zug) laut „KB.5 Schritt 4“: (1) nach 12.Lxg5 (Dxe5), `ziel:'remis'`, `zuege` 15; (2) nach 6.Le3 (Sf6 hält, `ziel:'remis'`) oder nach 12.Lg3?? (h4 gewinnt, Wert ≥ 150).
Dann Kurzfassung, Durchsicht 390×800 (tests/kurse-serie-e-sicht.mjs), UNFERTIG so weit möglich leeren, `ready`.

**e-beschleunigter-drache R7 fertig (30.12., Commits `1ba2b146`, `d99182d9`)**: Abzweigungen S3 und W1 (`tiefer`, `art:'abweichung'`, stufe 1600, Herkunft E, keine Zahl).
- S3 „Erst zählen, dann schlagen“ (hinter „Wer deckt e5?“, Start = Stellung der Frage 10…h5): 10…Lxe5?? 11.Lxe5 (greift Dc7 und Th8 an; Dxe5?? Dxe5) Db6 12.Lxh8.
  Tiefe 24: nach 10…Lxe5 +8,43 (11.Dxe5 nur +6,85), nach 11.Lxe5 +8,35 (Db6/Db7/d6 alle ≈ +8,4), Ende +8,30; Material +7 (Läufer und Turm gegen Bauer).
- W1 „Der Bauer auf e5 ohne Schutz“ (hinter S2, Start nach 8…Sg8): 9.Lc4? (−1,59; e5 angegriffen, ungedeckt), **q 9…Lxe5** (w d5: 10.exd6 e.p. +0,14),
  Satz 10.Lxf7+ Kxf7 (−5,70; 10…Kf8? +1,39), 10.0-0 d5 11.Te1 (11…dxc4? 12.Txe5 +1,49 → Satz) Lg7 12.Ld3 (bester, −1,61) Sf6: Ende −1,68 (Tiefe 24), Mehrbauer.
- Werte (wert.json, 3 s): S3 Ende +819, W1 Ende −156. Tests: zwei neue (Warnsignal Angreifer/Verteidiger, Zeichen, Frage, en passant, Txe5, Material, Bilanz). Spur-Gate grün (2071 pass, check ok).
**Nächster Schritt Drache R8**: W2 (Hauptweg bis 12…Dxe5, 13.Df3?? Dxg5+ −7,59; q 13…Dxg5+, w-Kandidat Dd3?? −7,43 als Satz) und W3 (Hauptweg bis 13…Sf6, 14.Dd3? Sg4 15.Ld4 Df4+
16.Td2 Dxd4 17.Dxd4 Lxd4 18.Txd4 Sxf2 −2,01; q 14…Sg4; auf ≥ 300 oder Mehrmaterial verlängern) laut Tabelle „KB.5 Schritt 4“, je Tiefe 24 nachrechnen; Muster S3/W1 samt Tests.
Danach R9 Übungen, Kurzfassung, Durchsicht 390×800, `ready`.

**e-beschleunigter-drache R6 fertig (30.12., Commit `539619cf`)**: Abzweigungen S1 und S2 (`tiefer`, `art:'abweichung'`, stufe 1600).
- S1 „Der Tausch auf d4“ (hinter „Das Loch auf d6“): 5.Lc4 (5 % von n 1732, „etwa jeder zwanzigste“) Sxd4?? (5 % von n 295, „ebenso selten“; `??` laut kurs-pruef)
  6.Dxd4 (greift h8 an) Sf6 7.Sc3 Lg7 8.e5 Sg8 9.Lf4 e6 10.Sb5 (Loch d6) d5 11.Dc5, **q 11…De7** (einziger Zug; w dxc4/Ld7/Se7 je Sc7+, Tiefe 24 +6,6 bis +8,0)
  12.Sd6+ Kf8 13.0-0-0 (Satz: dxc4?? Sxc8, Dame e7 zweimal angegriffen; Tiefe 24 +12,55) Ld7 14.Ld3 f6 15.exf6 Sxf6 16.Sxb7 Dxc5 17.Sxc5: Weiß ein Bauer mehr, Tiefe 24 +3,62.
  Linie ist Stockfish-PV (14…f6 Erster mit 3,46). Ersatz 6.Le3 Db6? entfällt.
- S2 „Der Springer am Rand“ (hinter „Der Bauer kommt nach e5“): 8…Sh5?? 9.g4! Tb8 10.gxh5 Txb2 11.Sa4 Tb8 12.Lc3: Figur gegen **einen** Bauern, Tiefe 24 +4,31.
  10…gxh5 statt Txb2 nicht unter den ersten drei (≥ +4,40) → Satz „noch schlechter“; 9…Lxe5 10.gxh5 +4,24 → Satz „nur einen Bauern“. w-Text Sh5 im Hauptteil stimmt so, unverändert.
- Werte (wert.json, 3 s): S1 Ende +3,15, S2 Ende +3,74. Tests: zwei neue (Daten, Zeichen, Frage, Feldzählung, Material, Bilanz). Spur-Gate grün (2064 pass, check ok).
**Nächster Schritt Drache R7**: S3 (Hauptweg bis 10.Lf4, 10…Lxe5?? 11.Lxe5 Db6 12.Lxh8 +8,34; hängt am Ratesatz bei q 10…h5, hinter „Wer deckt e5?“ oder „Erst h5, dann g5“)
und W1 (Hauptweg bis 8…Sg8, 9.Lc4? Lxe5 10.0-0 d5 11.Te1 Lg7 12.Ld3 Sf6 −1,62; q 9…Lxe5, Endkriterium Mehrbauer und ≤ −100) laut Tabelle „KB.5 Schritt 4“, je Tiefe 24
nachrechnen (Skript /tmp/kbdr/ln.mjs, Werte /tmp/kbdr/v6.mjs). Danach R8 W2/W3, R9 Übungen, Kurzfassung, Durchsicht 390×800, `ready`.

**e-beschleunigter-drache R5 fertig (30.12., Commit `feat(kb): e-beschleunigter-drache R5 …`)**: Vertiefungen, Falle meiden, Tafel, Partie.
- Vertiefung (D) „Der Bauer nach c4“ (`tiefer`, 1600): Tafel am Kern (`stat`, Stufen 1400/2500+; Kern im Film bei ~75–91 s < 120 s → Tafel nicht im Film),
  q 5…Sf6 (ok Lg7), Folge Sc3 d6 Be2 Sxd4 Dxd4 Lg7 Le3 0-0 Dd2, Weiß leicht vorn; Satz zur Partie Firouzja–Abdusattorov (London 2025, 0-1) und `quellen` art partie.
- Vertiefung (A) „Der Springer nach c3“: 5.Sc3 Lg7 6.Le3, q 6…Sf6 (w e6 mit Ndb5 Kf8 Nd6 = Lehrstelle der Falle), Satz zur Zugumstellung (B) 5.Le3, Folge bis 11.g4, ausgeglichen.
- Vertiefung (C) „Der Läufer nach c4“: 7.Lc4 d6 8.h3 Sf6 9.e5, q 9…Sd7 (ok dxe5, w Sd5: Sxd5 cxd5 Lxd5 greift a8 an, Tiefe 22 +0,77 nach Tb8), Ende ein Bauer weniger, ausgeglichen.
- Falle „Das Loch auf d6“ (`fuer:'w'`, im Film, gesund, haeufig n 506 / 0,21 / 1400): 6…e6?? 7.Sdb5 Kf8 8.Sd6 (+3,11), Satz e5-Loch, Satz Dd2 „mehr als jeder vierte“ (27 % von 131).
- Test: zwei Testfehler der Vorrunde berichtigt (Turmangriff per `isAttacked`, Kernzeit am Schritt 4…g6 statt am Teil nach der Falle). Spur-Gate grün (2060 pass, check ok).
  Hinweise jetzt nur noch: Merkspruch, kein Muster-Verweis, Falle g3 ohne haeufig. `ready` null bis R9.
(R6 erledigt, siehe oben.)

**e-beschleunigter-drache R4 fertig (30.12., Commit `feat(kb): e-beschleunigter-drache R4 …`)**: Hauptfilm bis Zug 30, Schluss.
- „Der König geht in die Mitte“: 15…d6 … 18…Ke7 in einem Schritt (Läufer d7 deckt c6, e5 vertreibt Ld4, König deckt d6), 19.Lg5 … 21…Se8 (Fesselung, Läufertausch mit Schach,
  g5 ohne Bauerndeckung; h `BBBBEE`, Buchende nach 20…Lxg5+).
- „Der Bauer auf g5“: Stockfish-Strecke in **zwei** Schritten statt einem (10 + 8 Halbzüge, je eine Absicht: Springer nach h5 und Turm g8 gegen g5; f4-Hebel, beide
  holen zwei Bauern, je vier Bauern, ausgeglichen). Tiefe 24 (/tmp/kbdr/r4a.out): nach 18…Ke7 +0,04, nach 21…Se8 0,00, nach 30…Sd6 0,00.
- „Was du mitnimmst“: c5/Sc6/g6/Lg7, zur Mitte zurückschlagen, e5 als Ziel (Lg7 + Dc7), h5 vor g5 (Läufer auf g3 eingesperrt), Loch d6 (e7 nicht vor d6), Schlusssatz.
- Test: `UNFERTIG.fehler` leer; neuer Test Hauptfilm = ganze Hauptfolge, Ende Zug 30 ausgeglichen, je vier Bauern, Schluss nennt die Motive. wert.json 76 Stellungen.
  Spur-Gate grün (2056 pass, check ok). `ready` null bis R9.
**Nächster Schritt Drache R5**: Vertiefungen A–D (`tiefer:true`, stufe 1600) und Falle `meiden` (5.Sc3 Lg7 6.Le3 e6?? 7.Sdb5, haeufig n 506, Verteidigung 6…Sf6),
Tafel am Kern (Anfang Vertiefung D, falls `kurs-film --plan` t0 < 120 s), Partie Firouzja–Abdusattorov in `quellen` – alles laut „KB.5 Schritt 4“.
Danach R6–R9 laut Takt dort.

**e-beschleunigter-drache R3 fertig (30.12., Commit `feat(kb): e-beschleunigter-drache R3 …`)**: Teile 5–7 und die Falle `stellen`.
- „Wer deckt e5?“: 9.De2, q 9…Dc7 (ok f6 +0,15; w Lxe5 Dxe5 +6,75, Dame greift h8 an), 10.Lf4 („zwei greifen an, zwei decken“).
- „Erst h5, dann g5“: q 10…h5 (ok Tb8 +0,27; w g5 Lg3 +0,94 – als ok verlor g5 8,6 Punkte, darum Fehlzug mit Text „Läufer deckt von g3 weiter e5, h-Bauer bräuchte
  zwei Züge“; w Lxe5 Lxe5 Db6 Lxh8 +7,93), 11.0-0-0, q 11…g5 (ok Tb8 +0,27).
- Falle „Der Läufer auf g3“ (`art:'falle'`, `fuer:'b'`, gesund, **ohne haeufig**, im Film): s bis 11.0-0-0, Köder g5, Ratesatz, 12.Lg3?? (h `E`), h4 (−4,83 wert.json;
  Tiefe 24 −5,13), Satz zu De4 gxf4, Bilanz (Figur für einen Bauern, „Stellung vom Anfang“), „Die Falle ist gesund“; verteidigung Lxg5 (0,00). Endet in der EPD des Einstiegs (getestet).
  Hinweis „Falle … ohne haeufig“ bleibt (keine Daten ab 8.e5) → steht in UNFERTIG, Integrator per wiring.
- „Die Dame auf e5“: Wiedereinstieg „Zurück zur Stellung nach deinem Bauern auf g5“, 12.Lxg5 Dxe5 13.Le3 Sf6 14.Ld4 Dxe2 15.Lxe2 (−0,06, „ohne Damen zählt jetzt der Plan“).
- Stockfish Tiefe 24 (MultiPV 3, /tmp/kbdr/r3a.out): nach 12.Lxg5 Dxe5 bester 13.Le3 0,00 (danach Sh6 statt Sf6, beides 0,00); nach 11…g5 Lxg5 0,00, Le3 −0,33, Ld2 −0,49, De4?? −6,83.
- Nachgelesen (Folge-Commit): „deckt nichts mehr e5“ → nur noch die weiße Dame deckt (De2 über die e-Linie); „kein sicheres Feld mehr“ → kann e5 nicht mehr sicher decken
  (chess.js: nach 11…g5 deckt nur Lg3 weiter e5); b-Linie „halboffen“; Lf4-Satz umgestellt. Gate erneut grün (2047 pass, check ok).
- Test: UNFERTIG Zug 15, Hinweis „keine Falle, die die Seite des Kurses stellt“ weg, „ohne haeufig“ dazu; neue Tests Fragen gegen e5 und Falle auf g3. Spur-Gate grün (2047 pass, check ok).
**Nächster Schritt Drache R4**: Teil 8 Endspiel in zwei Schritten (15…d6 16.Lf3 Ld7 17.The1 e5 18.Le3 Ke7 – König in die Mitte, e5 sperrt; 19.Lg5 Lh6 20.h4 Lxg5+
21.hxg5 Se8 – Läufer tauschen, g5 wird schwach), danach Stockfish-Strecke 22.Se4 … 30.Txh4 Sd6 höchstens ein Schritt (Hauptfilm muss Zug 30 erreichen;
Herkunft der Hauptfolge `plan.hauptfolge.h`, ab Halbzug 41 `E`), Teil 9 „Was du mitnimmst“ (Motiv e5 mit Lg7+Dc7, h5/g5 gegen den Läufer, Loch d6; kein Wort über Film/App/Buch).
Dann UNFERTIG.fehler leer. Takt danach R5–R9 laut „KB.5 Schritt 4“.

**e-beschleunigter-drache R2 fertig (30.12., Commit `feat(kb): e-beschleunigter-drache R2 …`)**: Gerüst `kurse/e-beschleunigter-drache.json` mit Teilen 1–4
(Einstieg „Wer steht besser?“ nach 12.Lg3?? h4, „Die Antwort auf e4“ q c5/g6, „Weiß tauscht auf c6“ q bxc6 (ok dxc6), „Der Bauer kommt nach e5“ q Sg8
(ok Sd5 +0,15; w Sg4 Dxg4 +4,99, Se4 Sxe4 +5,41, Sh5 g4 Tb8 gxh5 Txb2 +4,1), wert.json (25 Stellungen), Test `tests/kurse-serie-e-beschleunigter-drache.test.mjs`
(UNFERTIG: Zug 9 + sechs Hinweise; Einstieg nicht gegen plan.fallen). Spur-Gate grün (2040 pass, check ok). `ready` null bis R9.
**Nächster Schritt Drache R3**: Teile 5–7 laut „KB.5 Schritt 4“ (q 9…Dc7 mit w Lxe5??, q 10…h5 mit ok/Text zu g5 sofort, q 11…g5, Falle `stellen`
„Der Läufer auf g3“ fuer:'b' mit Köder g5, Fehler 12.Lg3?? h4, Verteidigung Lxg5, ohne haeufig, endet in der EPD des Einstiegs (Test ergänzen);
13.Le3 Sf6 14.Ld4 Dxe2 15.Lxe2). Vorher die neuen Stellungen mit Stockfish Tiefe 24 rechnen (/tmp/kbdr/ln.mjs 24 3 "<Zeile>"). UNFERTIG-Zugnummer anpassen.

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

**R1 e-beschleunigter-drache fertig (30.12., nur Plan)**: Abschnitt „KB.5 Schritt 4“ oben (Hauptweg, Teile, zwei Fallen – stellen ersetzt, weil die Plan-Falle nicht gesund ist –,
sechs Abzweigungen S1–S3/W1–W3 mit Stockfish Tiefe 24, Vertiefungen A–D, Tafel, Übungen, Takt). Kein Kurs-JSON, `ready` null.
**Nächste Runde R2**: Gerüst `kurse/e-beschleunigter-drache.json` mit Teilen 1–4 (Einstieg nach 12.Lg3?? h4, „Die Antwort auf e4“, „Weiß tauscht auf c6“,
„Der Bauer kommt nach e5“) und `tests/kurse-serie-e-beschleunigter-drache.test.mjs` (Vorlage e-caro-kann mit `UNFERTIG`); vorher 5…dxc6 (Frage 3, w) mit Tiefe 24 rechnen.
