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

## Nächster Schritt

1. KB.3: Durchsicht am Brett (Playwright, 390×800, 412×790, 1280×800, hell und dunkel; jede Frage einmal richtig, einmal mit dem
   verlockenden Fehler), dabei auch die Frage „Ja, zeigen / Nein, weiter“ vor der ersten Vertiefung (jetzt schon Teil 3, Stufe 1600)
   prüfen. Bilder im Status, Schwächen des Werkzeugs unter `wiring`. Dann `ready` und `done`.
