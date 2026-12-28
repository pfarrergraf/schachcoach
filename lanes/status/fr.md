# Spur FR – Status

Stand: 28. Dezember 2026 · Konto c3 (claude, opus) · Branch `fr`

## Fortschritt

FR.1 bis FR.5 fertig (5 von 5), Spur übergeben. Gate grün: `node --test tests/*.test.mjs` 640 von 640, `node tools/check.mjs` in Ordnung (3 Hinweise, schon auf `main`).

## FR.5: Erkennung strenger (Browserprüfung 28.12.)

- `erkenne(fen, zug)` meldet nur eindeutige Absichten (`eindeutig: true`); `erkenne(fen, zug, {alle: true})` zeigt auch verworfene mit
  `eindeutig: false` und `warum`. App (`faustMag`, `faustFolge`) und `anwendung` sehen nur die eindeutigen, kein Wiring nötig.
- Grundgedanke `gewinnt()` (nur Brett): Matt, Gabel (gezogene Figur sicher, mindestens zwei Ziele aus Schach und Figuren, die ungedeckt
  oder mehr wert sind; Bauern zählen nicht, sonst schwiege „Turm auf die siebte“) oder Schlag ohne legalen Rückschlag heißt Taktik, keine
  Faustregel. Dazu je Regel eigene Gründe (`billiger`, `nimmtNicht`, `greift`, `schach`, `tausch`, `gesperrt`, `weg`, `endspiel`,
  `flucht`), Liste in `docs/faustregeln.md`, Abschnitt „Eindeutigkeit (FR.5)“. `flucht` nur bei Wechsel der Linie, weil BE-Tests
  (Tf6, Td6 auf derselben Linie) den Turm-Gedanken erwarten.
- Pflichtfall Aufgabe 1380 (`5rk1/p3R3/…`, Dc5+): keine Absicht, eingefroren als Fall `dc5` (regel null); die Auftrags-FEN ohne Tf8
  ebenso (Brett). `SCHWEIGT` in `tests/faustregeln.test.mjs`: je Regel zwei Stellungen, in denen die Erkennung schweigt.
- sc3 (Sc7+) und sc4 (De4+) waren Gabeln und schweigen jetzt; ersetzt durch Schachs ins Matt (Db8+, Th1+), neu eingefroren
  (`--anwendung`, dann `--gegenlesen` für alle 48).
- Sprache: „mit Dame und zwei Türmen“ (Dativ nach „mit“, Akkusativ nach „gegen“); `dameDauerschach` („trotz des Materialrückstands“)
  nur bei Rückstand am Ende der Abwicklung, sonst neuer Satz `dameHaelt`. Der Satz braucht vor der Sprachausgabe einen Clip.

## FR.3: König und Bauer gegen König exakt

- `kpk(fen)` in `faustregeln.js` -> `{ergebnis:'gewinn'|'remis', bauer:'w'|'b', grund, endspiel}` oder `null` (keine KPK-Stellung oder illegal).
  „gewinn“ = die Seite mit dem Bauern gewinnt.
- Ergebnis aus einer Rückwärtsanalyse über alle 196 608 Stellungen (Bauer normiert auf Weiß, Linien a–d), beim ersten Aufruf gerechnet
  (gut 250 ms), danach im Speicher. Umwandlung: Dame oder Turm gewinnt, außer die Figur hängt oder Schwarz ist patt. Damit exakt, auch bei
  Patt, Randbauer und Zugzwang.
- `grund` erklärt nur und entscheidet nichts: Gewinn `quadrat` (König außerhalb des Quadrats, Zugrecht eingerechnet), `schluesselfelder`
  (König der Bauernseite auf einem Schlüsselfeld), sonst `opposition`; Remis `randbauer`, `opposition` (Verteidiger vor dem Bauern), sonst
  `quadrat`. `endspiel` = Übung aus `endspiele.js` (quadrat, schluesselfelder, opposition, halten, randbauer).
- Beleg: `tools/faustregeln.mjs --kpk`, 200 Zufallsstellungen (Auswahl fest vor der Rechnung, mulberry32 mit FNV-1a(SAAT)), natives
  Stockfish Tiefe 26, Grauzone 50..300 cp würde auf Tiefe 40 nachgerechnet (kam nicht vor). In `faustregeln-wert.json` unter `kpk`.
  `tests/faustregeln-kpk.test.mjs`: alle 200 gleich (122 Gewinn, 78 Remis), Übungen aus `endspiele.js`, Zugrecht-Fälle, `null`-Fälle.

## FR.1: Katalog, Erkennung, Abwicklung, Anwendung

- `KATALOG` (zwölf Regeln) in `faustregeln.js`: je `regel`, `gilt`, `nicht`, `art` ('rat' = der Zug folgt ihr, 'warnung' = er verstößt),
  `pruefung` ('endspiel' = Vorhersage gegen das Ergebnis der Abwicklung, 'zug' = Abstand zum besten Zug, `K.GUT_CP` 50), `verweis`
  (Übung aus `endspiele.js` oder Lektion), `vor` (Wort für den Kontrollsatz). Alle festen Sätze in `FEST`, Schwellen in `K`.
- `erkenne(fen, zug)`: Zug-Regeln nur vom Brett (Tausch-Gedanke über `widerlegung.absicht` plus Materialvorsprung; Bauerntausch im
  Nachteil; Dame gegen offenen König; Quadrat als Läufer oder Jäger; Bauernraub in der Eröffnung; Rochade; Turm auf offene/halboffene
  Linie oder siebte Reihe; Springer an den Rand; Schach). `endRegel(fen, ich)`: KPK, Turmendspiel mit genau einem Mehrbauern,
  ungleichfarbige Läufer – aus dem Material am Ende der Abwicklung.
- `abwicklung(fen, zug, rechne, {tausch})`: beste Folge, solange geschlagen oder umgewandelt wird oder das Schach eines Schlagzugs
  pariert wird (stille Schachs zählen nicht, sonst läuft jede Dauerschach-Folge mit; beim Pflichtfall waren es sonst 12 Halbzüge). Beim
  Tausch-Gedanken nimmt der Gegner zuerst auf dem angebotenen Feld. Endspielname aus dem Material, Ergebnis über `kpk()` exakt, sonst
  `K.GEWINN_CP` ±200.
- `anwendung(fen, zug, rechne)`: Vorrang = `urteilKurz` sagt „fehler“ und `widerlegung()` gewinnt Material oder setzt matt; dann ist
  `text` nur der Kontrollsatz (Frage 4 aus `blickschule.SCHRITTE`), die Widerlegung liefert der Aufrufer zuerst. Sonst drei Sätze
  (Gedanke/Faustregel, Bedingung, „Hier …“ mit Abwicklung oder Zugabstand und Grund). SAN bleibt englisch wie in `widerlegung.js`,
  übersetzt mit `de()`.
- Pflichtfall eingefroren: `tools/faustregeln.mjs --anwendung` (früher `--pflicht`; Stockfish nativ, Tiefe 22, MultiPV alle) zeichnet jede Stellung auf, nach
  der `anwendung()` fragt (8 Stellungen) -> `faustregeln-wert.json` unter `anwendung.pflicht`. Ergebnis: Absicht Turmtausch mit
  Mehrbauer, Vorrang (Widerlegung beginnt Dg4+ f5), Kontrollsatz; Abwicklung Txd8+ Kxd8, Damenendspiel ausgeglichen, „Der Vorsprung
  bleibt, reicht hier aber nicht zum Gewinn.“
- Tests `tests/faustregeln.test.mjs` (9): Katalog und Verweise, Erkennung je Zug-Regel passt/passt nicht, Endspiel-Regeln, Ergebnis,
  Prüfung je Regel gilt/gilt nicht mit Grund, Abwicklung mit Stub, Pflichtfall, Anwendung ohne Regel.
- `widerlegung.folge` endet im Pflichtfall nach Dxf5+ mit „gewinnt einen Bauern“ (Endregel: erster Materialgewinn ohne Rückschlag); der
  Turmverlust (Kb8 Txd8+) steht dahinter. Eigene Hilfe `verlustLinie()` geht die schon gerechnete Zeile des Zugs bis FOLGE_MAX entlang und
  nimmt den größten Gewinn: `vorrang.verlust` = Turm und Bauer (n 6, bis Txd8+). Unter `wiring` für WL gemeldet.
- Abnahme FR.1 „Tests je Regel mit den vier belegten Stellungen“ schließt der Test aus FR.2 (anwendung() auf allen 48 Stellungen, Regel
  und `pruefung.gilt`); FR.1 testet je Regel die Erkennung und gilt/gilt nicht mit erfundenem Ergebnis.
- Für GL.5: Satz drei im Pflichtfall („Der Vorsprung bleibt, reicht hier aber nicht zum Gewinn.“) folgt der Zeile auf Tiefe 22 (Dauerschach
  nach Dd4+); PLAN 16 nennt auf Tiefe 26 Dh4+ und Dxh7. Verweis 'sechste' beim Tausch in ein Damenendspiel passt schwach; mit Vorrang
  wäre die Blickschule das natürlichere Weiterüben (BE.17).

## FR.2: Beispielstellungen mit nativem Stockfish

- `BEISPIELE` in `tools/faustregeln.mjs`: je Regel vier `{regel, gilt, fen, zug}` (zwei „gilt“, zwei „gilt nicht“), 48 Stellungen;
  `ANW_FAELLE` = Pflichtfall + `BEISPIELE`. KPK und Quadrat (8 Fälle) nur König und Bauer gegen König, also exakt über `kpk()`.
- `--anwendung [--nur fall,…]` ersetzt `--pflicht`: rechnet nur Fälle, die in `faustregeln-wert.json` fehlen oder deren Stellung/Zug sich
  geändert hat (Pflichtfall blieb byte-gleich), je Fall ein Stockfish-Prozess mit einem Faden, 16 Fälle zugleich, Tiefe 22, MultiPV alle.
  Meldet `ABWEICHUNG` und Exit 1, wenn Regel oder `pruefung.gilt` vom Eintrag abweicht. Lauf vom 28.12.: 48 gerechnet, 0 Abweichungen,
  rund 5 Minuten. Vorher alle Kandidaten mit einem Probelauf auf Tiefe 14 gesichtet und knappe Fälle ersetzt (Verlust nahe 50 cp,
  Ergebnis nahe ±200 cp, versteckte Grundreihenmatts).
- Abstände im eingefrorenen Lauf: Zug-Regeln „gut“ höchstens 23 cp hinter dem besten Zug (tl1), „teuer“ mindestens 173 cp (br1);
  Endspiel-Ergebnisse „gewonnen“ ab 483 cp, „verloren“ ab −542 cp, „remis“ höchstens 44 cp.
- Bewusst einfache Fälle: bt3 und bt4 (Bauerntausch, obwohl eine Figur bzw. die Dame frei zu schlagen ist), sc3/sc4 erfundene
  Gabelstellungen; in sr1, sr2, sc1, sc2 hängt die Figur einfach, Satz drei nennt dann einen Grund („nur 4 Felder“, „nichts gewonnen“),
  der nicht der eigentliche Verlust ist. Alle zwölf „teuren“ Zug-Regel-Fälle verlieren Material und laufen über den Vorrang (`text` =
  nur Kontrollsatz); kein Beispiel zeigt einen teuren Regelsatz ohne Taktik. Sie prüfen die Regel, nicht die Partiewirklichkeit.
- Ändert WL `folge()`/`widerlegung()` (Wiring-Vorschlag), fragt `anwendung()` nach neuen Stellungen und die eingefrorenen Tests werden
  rot. Neu einfrieren mit `--anwendung --nur` und allen 49 Schlüsseln (Befehl im Beiblatt unter `wiring`); der Pflichtfall rechnet dann
  mit einem Faden statt 16.
- Test `tests/faustregeln.test.mjs` „FR.2 Beispielstellungen“: 48 Fälle, je Regel 2+2, eingefrorene `{fen, zug}` gleich der Tabelle,
  `anwendung()` mit `anwendungRechne` fertig, Regel, `pruefung.gilt`, Absicht bzw. Endregel, Verlust gegen `GUT_CP`, KPK exakt, drei Sätze
  ohne Platzhalter. Damit ist auch die Abnahme von FR.1 („vier belegte Stellungen je Regel“) erfüllt.

## FR.4: docs/faustregeln.md

- `docs/faustregeln.md`: Zweck und Aufruf, Rechenfunktion und Aufwand, Rechenweg (Erkennung, Vorrang, Abwicklung, Endspiel-Regel,
  Prüfung, drei Sätze), Katalog je Regel (Titel, Regel, gilt, gilt nicht, Art, Prüfung, Weiterüben, Erkennung, Beispiele, Begründung),
  Prüfung je Regel mit Gründen, `kpk()`, `abwicklung()` mit Feldern, `K` mit Bedeutung, `FEST` wörtlich, Aufruf für den Einbau (BE.17)
  mit allen Feldern von `anwendung()`, echte Beispiele (Pflichtfall, tl1, ft3, kpk3, tm1), Daten, Befunde vor dem Einbau.
- `tests/faustregeln-doc.test.mjs` (7 Tests, rechnet nichts): Katalog-Felder wörtlich und in Reihenfolge, Beispiel-IDs je Regel, `K` mit
  Wert, `FEST` wörtlich und vollständig, Gründe der Prüfung gegen `FEST`, Reihenfolgen `ZUG_REGELN`/`END_REGELN`, KPK-Tabelle, Beispiele =
  echte Ausgabe aus `faustregeln-wert.json`.
- Befund: `K.RAND_FELDER` wird von keinem Rechenweg benutzt (im Dokument vermerkt, nicht geändert).

## Nächster Schritt

Keiner in dieser Spur (`done: true`). Offen für andere: WL-Wiring zu `widerlegung.folge` (Beiblatt), GL.5 Gegenlesen des Katalogs,
BE.17 Einbau nach `docs/faustregeln.md`, Abschnitt „Aufruf für den Einbau (BE.17)“. Neu aus FR.5: der Satz `FEST.dameHaelt`
(„Nach der Rechnung hältst du die Stellung.“) braucht vor der Sprachausgabe einen Clip (Stimme, nicht diese Spur).
