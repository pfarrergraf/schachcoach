# Spur GG – Göring-Gambit in voller Tiefe

## Nächster Schritt

GG.7 Teil 3 (Nachricht gg-einbau1; Grenzen: zusätzlich `kurse-lauf.js`, `kurse-seite.js`, `kurse.html`, `app.js`, `style.css` nur eigene Klassen,
`tools/stimme.mjs`; nicht `kapitel.js`, `sw.js`, `kurse/index.json`, `kurse/merksprueche.json`, `kurse/stufen.json`). Fertig: Teil 1 (Export, Worker),
Teil 2 (Üben im Film, „Weiter üben“), (3) Stand-Karte, (4) Statistik-Tafel (siehe „Stand 31.12. (GG.7 Teil 3b)“). Jetzt: (5) `KAPN` um `goering`
(Weiß-Seite, statische Zuordnung Kapitel→Seite statt Modul laden; `kapKnopf`/`kapSeite` nennen fest „Der Vorstoß“ und „Du Caro-Kann, ich Weiß“ → je Kapitel
aus `K.titel`/`K.side`), `tools/stimme.mjs`-Listen (Kapitel `goering`, Sätze aus `texte(P)`, darin die neuen SATZ `muster_nein`, `ohne_engine`, `ueberspringen`).
(6) Browserprobe 390×800 und 412×790, hell und dunkel, Port 9003 (`index.html#kurs=e-goering`): Kurs starten, eine Übung richtig, eine mit Fehler und zweitem
Versuch, Abbruch (Überspringen), Neuladen mit erhaltenem Stand, Stand-Karte `.gst` nach dem Film (passt sie, klappen Fallen/Äste auf); Bilder ansehen.
Danach ready und `done: true`, kein Push. Je Runde ein Commit mit grünem Gate.

## Verdrahtung (vollständig, Stand nach GG.5)

**Bleibt beim Integrator (KAI):**
- `kurse/index.json`: Eintrag `e-goering` über `node tools/kurs-pruef.mjs alle --index` (Stand `entwurf`, Rang 5), ~1 Zeile.
- `kurse/merksprueche.json`: Spruch `e-goering`, Sachkern unter „Sprüche“ (ein Bauer für Zeit; Läufer c4, Dame b3, Ziel f7), ~1 Zeile.
- `sw.js`: `kapitel/goering.js`, `kapitel/goering.json` (236 kB), `kapitel/goering-folgen.json`, `kapitel/goering-stand.js`,
  `kapitel/goering-plan.json` (125 kB) und `kapitel/goering-werk.js` in `F` (nicht `kurse/plan/goering.json`, 893 KB), `C` erhöhen, ~3 Zeilen.
- `kapitel.js`: `SATZ.du_b`/`du_w` nennen fest „Caro-Kann“; je Kapitel ein Satz, z. B. aus `K.name`: „Ich spiele Schwarz. Spiel du das Göring-Gambit.“ /
  „Jetzt bist du Schwarz, und ich spiele das Göring-Gambit.“, ~2 Zeilen.
- `tests/kurse-serie-e-sicht.mjs`: springt per Link direkt in Fragen, Fallen-Sätze und „Das kennst du aus …“ melden dann „blase“; für `e-goering`
  Fehlzug-Liste (FEHLZUG) ergänzen; erste Vertiefung dort Stufe 1800 (Regex erwartet 1600), ~6 Zeilen.
- Ton: Stimmpaket `kurs-e-goering` aufnehmen (Sätze: `node tools/kurs-pruef.mjs e-goering --texte`), Kapitel `goering` und Folgen `kap-goering-*`
  nachvertonen, Sätze aus `texte(P)` in `kapitel/goering-stand.js` (SATZ, MUSTER, Muster und Strafe der Fallen); Stimmtest grün. Die Listen in
  `tools/stimme.mjs` ergänzt GG.7, aufnehmen muss KAI.

**Übernimmt GG.7 (früher wiring):**
- `app.js`: `KAPN` um `goering`; die Kapitel-Liste steht nur auf der Seite für Schwarz, `goering` hat `side:'w'` → nach `K.side` filtern oder auch auf
  der Weiß-Seite zeigen.
- `kurse-lauf.js` / `app.js`: GG.6 einbauen. G = `baue(P,K)` aus `kapitel/goering-stand.js` (einmal); Übungspunkte `G.punkte` {teil, nach, mitte, fen};
  nach Schritt `p.nach`: `U = uebung(G, LZ, p, {tag, kapitel:true})`; Brett auf `U.fen` ohne Pfeile, `SATZ.los`; Schwarz: `schwarz(G,U,LZ)`; eigener
  Zug `r = zug(G,U,san,{sek})`; `r.art=='engine'` → Stockfish (wie `urteile()` in `kapitel.js`) und `zug(...,{sek,verlust})` erneut; `r.nochmal` →
  Stellung bleibt, `r.grund` sagen, `r.widerlegung` zeigen; `r.zeige` → Zug wird gespielt; `r.ende` → `bewerte(G,LZ,U,tag)` und speichern.
  Abbruch `abbrechen(U)`, Tipp `tipp(G,U)`, vorher Frage `SATZ.welches` mit `MUSTER` (`r.muster` ist die Lösung). Wiederholen: `naechstes(G,LZ,tag)` →
  `uebung(G,LZ,n.punkt,{tag,ziel:n.z.id})`; Anzeige `stand(G,LZ,tag)`.
- Statistik-Tafel: erledigt in GG.7 Teil 3b (`stufen` des Schritts gilt jetzt auch in der App).
- `tools/stimme.mjs`: Kapitel `goering` in die Kapitel-Liste, Sätze aus `texte(P)`; `tests/goering-kapitel.test.mjs` prüft das danach mit.

## Stand 31.12. (GG.7 Teil 3b: Statistik-Tafel passt)

- `kurse-lauf.js`: nennt ein Statistik-Schritt `stufen` (`b.statStufen`), zeigt die App nur diese Zeilen wie der Film; fehlen sie in den Daten alle,
  bleibt die ganze Tafel. Ohne `stufen` unverändert. Wirkt auch in e-slawisch und e-beschleunigter-drache (dort wählt der Kurs je 2 bis 3 Stufen) – gewollt,
  weil der Film es schon so zeigt.
- e-goering: 1400, 1600, 2000 online, kein Großmeister-Block mehr. Browser (Port 9003, `tests/kurse-serie-e-sicht.mjs` mit `FRAGEN=0`): Tafel ok bei
  390×800 und 412×790, hell und dunkel; Bilder `/tmp/kurse-serie-e-sicht/e-goering/*-tafel.png` angesehen (unter dem Satz, über den Knöpfen, nichts ragt hinaus).
  Das Skript bricht danach an der Vertiefung ab (Regex 1600, Stufe 1800, bekannt unter `wiring`).
- Hinweis für Autor/KAI: Am Handy (Container unter 470 px) zeigt die Tafel nur zwei Züge je Stufe (Sxd4, Lc4); das Gambit c3, von dem der Satz spricht,
  ist die dritte Spalte und erst ab 470 px zu sehen. Generische `.tafel`-Regel, darum nicht geändert.
- Test in `tests/kurse-lauf.test.mjs` (Auswahl, Fallback ganze Tafel). Gate 31.12.: 2269 pass, 0 fail; check ok.

## Stand 31.12. (GG.7 Teil 3a: Stand sichtbar)

- `kapitel/goering-stand.js` `bericht(G, stand, tag)`: `fehlt` („Zum Meistern fehlen noch x von 82 Ästen und y von 6 Fallen.“ bzw. „Gemeistert: …“),
  `naechstes` (Ast als Zugfolge ab 4.c3 in deutscher Kurzschrift, `folge()`, oder Falle mit „stellen“/„meiden“; ohne Fälliges ehrlich: zweiter Tag nötig),
  Zahlen je neu / in Arbeit / sitzt, `liste` (in Arbeit zuerst, sonst Baumreihenfolge), `fallen`, `regel` (wann Ast und Falle sitzen, wie `sitzt`/`beherrscht`).
- `kurse-lauf.js` `goeringStand(R, Gs.STAND)` → HTML-Karte `.gst` (maskiert): oben fehlt + Nächstes + Zahlen, aufklappbar Fallen und Äste, unten die Regel.
- `app.js` `kursStart`: Karte nach dem Film über den Knöpfen und nach jeder „Weiter üben“-Runde (`gz()`); nur angezeigt, nicht gesprochen (kein Ton nötig).
- `style.css`: nur `.gst` (Karte wie die Tafel, Abzeichen `g1` Tint, `g2` grün). Noch nicht im Browser angesehen → (6).
- Test in `tests/goering-lauf.test.mjs` (11 Tests). Gate 31.12.: 2268 pass, 0 fail (ein zeitabhängiger BE.35-Test war einmal rot, beim Wiederholen grün); check ok.

## Stand 31.12. (GG.7 Teil 2: Üben im Kursfilm)

- `kurse-lauf.js` `spiele()`: optional `ctx.ueben(nr)`, sobald das letzte Bild des Schritts `nr` im Fluss fertig ist (auch nach Frage und Antwort, auch der
  letzte Schritt); nicht nach Zurück, Vor oder Einstieg per Link. Der Film wartet, die Pause von außen schweigt nur (`fest`). Ohne `ctx.ueben` unverändert.
- `kurse-lauf.js` `goeringUebung(ctx, Gs, G, U)`: Brett ohne Pfeile, Leiste und Notation; Schwarz aus `schwarz()`; einmal je Übung „Welches Muster passt hier?“
  vor dem ersten eigenen Zug mit Muster (eigene Rechnung des Sollzugs, nicht `tipp()`, sonst bucht `bewerte` nichts; falsch geraten → nach dem Zug das Muster);
  `zug()` mit `sek` ab Anzeige; `engine` → `ctx.urteil` (in `app.js` `kursVerlust`: wie `urteile()` in `kapitel.js`, `Kp.g`), ohne Urteil dieselbe Stelle;
  Fehler: Satz, Grund, Widerlegung rot, dieselbe Stelle; zweiter Fehler: Zug grün gezeigt; Knöpfe Tipp und Überspringen (`abbrechen`); Schluss `bewerte` + `ctx.buche`.
- `app.js` `kursStart`: nur für `e-goering` `import('./kapitel/goering-stand.js')` + `lade(K)` beim Öffnen, erst am ersten Übungspunkt abgewartet; Übung je
  `G.punkte` mit `p.nach==nr` (`kapitel:true`); Stand in `LZ.kap.goering` (ohne Lernstand nur für die Sitzung), `save()`. Nach dem Film „Weiter üben“, solange
  `naechstes()` etwas liefert (`uebung(…,{ziel})`, ohne Ankündigung).
- Neue Sätze in `SATZ`: `muster_nein`, `ohne_engine`, `ueberspringen` (stehen über `texte(P)` in der Liste für den Ton).
- Im Film (`weiter:true`) bleiben Schlusssatz und Schlussstellung stehen, bis „Weiter“ gedrückt wird; „Weiter üben“ nach dem Film hält ohnehin an `choose`.
- Lernstand: `Ln.hebe` gibt den Stand bei aktueller Version unverändert zurück, `speichern` schreibt ihn ganz; `kap.goering.a` übersteht Neuladen (im Browser in Teil 3 prüfen).
- Übungspunkte in einer abgelehnten Vertiefung entfallen im Film still; fürs Meistern holt `naechstes()` die Ziele später ohnehin.
- `tests/goering-lauf.test.mjs` (10 Tests): alles richtig bucht Äste; Musterfrage ohne Tipp, höchstens einmal; Köder → Grund, rote Widerlegung, gleiche Stelle,
  Falle falsch, frühere Äste richtig; zweimal falsch → grüner Zug, ein Ast falsch; Überspringen bucht nichts; Zug außerhalb des Baums (Leitweg der Falle
  `db3-f7`): ohne Urteil `ohne_engine` und gleiche Stelle, Verlust 20 Fehler, Verlust 2 „auch“; `weiter:true` wartet; Haken im Film nach jedem Schritt,
  nicht nach Link-Einstieg oder Vor.
- Noch nicht im Browser geprüft (Teil 3). Dort auch: „Welches Muster?“ mit sieben langen Knöpfen plus Überspringen bei 390×800 (umbrechen, Brett bleibt sichtbar).
- GG.7 steht (Stand dieser Runde) nicht in `TASKS.md`; vor `done:true` nach dem Rebase prüfen und nur abhaken, wenn der Punkt da ist.
- Gate 31.12.: `node --test tests/*.test.mjs` 2267 pass, 0 fail; `node tools/check.mjs` alles in Ordnung (3 Hinweise).

## Stand 31.12. (GG.7 Teil 1: schlanker Export, Laden im Worker)

- `tools/goering-export.mjs` → `kapitel/goering-plan.json` (125 kB, bricht über 150 kB ab): nur was `baue()` und die Übung lesen. Knoten als Liste
  `[Elternindex, letzter Zug, Baumzüge, gesunde Züge, pv, Anteile]`; Anteile nur am Zug von Schwarz und nur aus Quellen ab 100 Partien (wie `anteil()`).
  Nach jedem Neubau des Plans neu ausführen; `tests/goering-export.test.mjs` merkt es sonst.
- `kapitel/goering-stand.js`: `auspacken(X)` rechnet die EPD je Knoten aus dem Elternknoten nach (ein Zug je Knoten, nicht die ganze Folge: die
  ganze Folge kostet 1,8 s); `mitZiel(G)` hängt `G.ziel` an (Funktionen gehen nicht durch `postMessage`); `lade(K)` holt den Export erst beim Aufruf
  und baut im Worker `kapitel/goering-werk.js`, ohne Worker auf dem Hauptfaden.
- `tests/goering-export.test.mjs` (5 Tests): gleiche Knoten und Felder, gleiche Äste samt Anteil (Ast-Kennungen sind Schlüssel im Lernstand), gleiche
  Fallenorte und Übungspunkte, jede Übung Zug für Zug gleich (auch mit Fehler und Widerlegung), `mitZiel` nach `structuredClone`.
- Browser (Chromium headless, Port 9003): `lade(K)` 0,5 s, Hauptfaden dabei nie länger als 16 ms blockiert; Worker direkt: 82 Äste, 20 Übungspunkte.
- Gate 31.12.: `node --test tests/*.test.mjs` 2257 pass, 0 fail; `node tools/check.mjs` alles in Ordnung (3 Hinweise).

## Stand 31.12. (GG.5 abgehakt: Blatt, Quellen, Rechentiefe)

- `docs/meisterkurse/goering.md`: Ehrlich vorweg (nicht belegt besser, +1,39 je 100 Partien, Bereich −1,32 bis +4,69; bei bestem Spiel kein Vorteil),
  Idee, sieben Muster mit Zahl der Weißknoten im Baum, was die Rechnung zum Vorbild ergänzt (8…d5!, 9…Sd8, 7…Dd7, 4…d5, 5…Lc5), das Blatt,
  Quellen, Rechentiefe, was ungeprüft ist.
- Das Blatt (27 Weggabelungen von Schwarz, jede Antwort des Baums mit Anteil und n, Zug und Weg für Weiß bis zur nächsten Gabel, Wert nach dem
  eigenen Zug, Fallenhinweis, weitere gesunde Züge, Muster; dazu sechs Fallen, drei Pläne, Abwägung 5.Sxc3/5.Lc4) schreibt
  `node tools/goering-blatt.mjs` zwischen Markern; `tests/goering-blatt.test.mjs` (7 Tests) prüft, dass es zum Plan passt, jede Gabel und jede
  Antwort ab 5 % drinsteht, jeder Verweis einen Abschnitt hat (auch über Zugumstellung, nach EPD) und Quellen, Tiefen und Vorbild genannt sind.
- Rohpartien: 1.460.220 Partien gelesen, 1133 Treffer mit der Zugfolge, 883 ohne Bullet; nur die 883 zählen (der frühere Satz „n=1133“ war die
  Trefferzahl vor dem Bullet-Filter).

## Stand 31.12. (GG.4 abgehakt: Übungskapitel goering)

- `kapitel/goering.js` (KAPITEL wie `vorstoss`, `side:'w'`, Start nach 4.c3): sechs Fallen mit denselben IDs, Wegen, Ködern, Mustern und Strafen wie
  `kurse/plan/goering.json` (Test prüft das), damit `stand.kap.goering.f` mit GG.6 geteilt wird; Texte zum richtigen Zug ohne „Richtig ist …“,
  weil das Kapitel den besten Zug selbst vorspricht. Sieben Hauptwege (Lb4 und Lxc3+ mit 7…d6 8.La3, zwei Bauern mit 5.Lc4, e5 und d5,
  4…d5, 4…Sf6 mit Ld2 gegen die Gabel, ruhige Verteidigung mit Lc5 und mit d6), fünf Prüfstellungen (Weiß), drei eigene Folgen
  (`kap-goering-f7`, `kap-goering-e5`, `kap-goering-gabel`), fünf Stationen. Keine Musterpartien (`partien:[]`): keine belegte Meisterpartie.
- `kapitel/goering.json`: 3400 Stellungen, 11618 Züge (vorstoss: 3400), aus `tools/goering-kapitel-baum.mjs`, einer Kopie von `kapitel-baum.mjs`:
  Meisterzüge aus `elite.json` (die pgnmentor-Zählung liegt im Tabu-Cache), Zwischenstand `arbeit/kap-sf.json`, 12 Fäden, feste Wege doppelt so lange
  (2 s), und Werte aus dem Plan (Tiefe 24/30, auch MultiPV-Varianten, Matt umgerechnet wie `engine.mjs`) haben Vorrang. Grund: bei 2 s kostete
  der Köder 9…Sg4 (nach Lxc3+ bxc3 Sf6 e5) nur 5,9 Punkte, mit Tiefe 24 aber 15,9.
- Annahme: 7…Sf6 nach 6…Lxc3+ 7.bxc3 verliert 5,7 Punkte (Tiefe 24) und ist damit kein Hauptweg nach `docs/kapitel.md` (jeder Zug unter 5);
  der Hauptweg geht deshalb mit 7…d6 8.La3 (Tiefe 30, −0,03). 7…Sf6 bleibt als Fallenort (e5-dd5, lxf7-sg5) und Prüfstellung im Kapitel.
- `kapitel/goering-folgen.json` aus `tools/goering-folgen.mjs` (statt `kapitel-folgen.mjs`: keine Drehbücher, 12 Fäden), 29 Stellungen.
- `tests/goering-kapitel.test.mjs` (11 Tests): Forderungen aus `docs/kapitel.md` Punkt 5 (Köder ab 9,5, hier mindestens 12,0; Zwillinge unter 5,
  hier höchstens 2,6; Hauptwege verlieren höchstens 1,5; Steuerung bringt jede Falle mit beiden Farben), dazu Fallen wie im Plan, Pflichtwege,
  Folgen-Zeichen, Texte. Die Prüfung „alle Texte in `tools/stimme.mjs`“ fehlt hier, das ist Verdrahtung.

## Stand 31.12. (GG.6 abgehakt: Üben im Kurs, Meistern mit Nachweis)

- `kapitel/goering-stand.js` (rein, ohne DOM): `baue(P,K)` aus `kurse/plan/goering.json` und `kurse/e-goering.json` → 82 Äste, 14 Fallenorte
  (6 Fallen), 20 Übungspunkte (einer nach jedem Teil, dazu einer mitten im Hauptweg). Übung: `uebung` → abwechselnd `schwarz` / `zug(san,{sek,verlust})` → `bewerte`;
  `naechstes`, `stand`, `gemeistert`, `tipp`, `abbrechen`, `texte`, `MUSTER`/`muster(san)` für „Welches Muster passt hier?“.
- Urteil: richtig = gesund ∪ {z[0]} (dazu `gesund` des Fallenorts); landet der Zug auf einem Knoten (EPD, auch über Zugumstellung), geht es dort weiter;
  sonst `SATZ.auch` und weiter mit dem Baumzug. Fehler: Grund (Muster bzw. Strafe der Falle) und Widerlegung (Strafe oder `pv` des Kindknotens),
  dieselbe Stelle noch einmal; beim zweiten Fehler zeigt und spielt die App den Zug. Außerhalb des Baums liefert `zug` `art:'engine'`; die
  Oberfläche prüft mit Stockfish und ruft `zug` mit `verlust` erneut auf.
- Meistern: Ast sitzt nach drei richtigen Fortsetzungen in Folge an zwei Tagen; Falle nach `beherrscht` aus `kapitel.js`. Gebucht wird nur
  eine zu Ende gespielte Übung, nie mit Tipp, Abbruch oder Zuschauen. Ein Ast zählt nur, wenn ab ihm bis zum Ende jeder eigene Zug richtig war
  (gg-gesund1); ein Fehler setzt nur den letzten Ast davor zurück (bzw. die Falle, wenn es ihr Köder oder ihre Strafe war), frühere Äste derselben
  Übung bleiben unverändert. Ein Fehler an einer Fallenstellung, der nicht der Köder ist, zählt beim Ast, nicht bei der Falle.
  Simulation (`tests/goering-stand.test.mjs`): wer alles kann, meistert in 3 bis 4 Tagen mit etwa 260 Übungen (sieben Zufallswerte geprüft);
  wer die Gabel auf c3 übersieht oder nach 4…d5 nicht weiterweiß, meistert nie, alles andere sitzt trotzdem (bei der Gabel auch der Ast 6…Lb4+ nicht,
  denn dort ist der Köder der falsche Folgezug); wer Se4 nie bestraft, meistert weder `e5-dd5` noch den Ast 7…Se4.
- Annahmen: (1) Äste nur auf dem empfohlenen Weg: nach 4…dxc3 zählt nur 5.Sxc3 (abwaegung.empfehlung); Antworten nach 5.Lc4 sind kein Pflichtast,
  die Falle `sg5-dh5` und `lxf7-zu-frueh` haben dort aber je einen Ort (Teil „Zwei Bauern statt einem“). (2) Pflicht unter 5 %: 4…d5, 5…Lc5,
  die Züge aus `plaene[].gegen`, 7…Dd7 und 8…d5 nach e5; 9…Sd8 und 7…De7 nach 7.Db3 stehen nicht im Baum, 11…Ke7 kommt als Abwehr der Falle
  `db3-f7` (Schwarz wehrt in einem von fünf Fällen ab). (3) Weiß stellt die Fallen mit `wer:'w'` (Fähigkeit s) und meidet `lxf7-zu-frueh` und
  `gabel-c3` (m); ein gemiedener Köder zählt auch, wenn die Falle nicht Ziel der Übung war (gemischt, ohne Ankündigung). (4) Gleich nach einem
  Fallen-Kapitel (`kapitel:true`) zählt die Übung für diese Falle nicht (angekündigt). (5) Nach zwei Fehlern am Tag kommt ein Ziel erst morgen.
  (6) „Zwei Minuten Zuschauen“: Schätzung wie in GG.3 (140 Wörter je Minute, 1,2 s je Zug, 8 s je Frage); eine Frage unterbricht das Zuschauen
  nicht. Nur „Der Hauptweg“ ist länger und bekommt nach Schritt 107 einen Zwischenpunkt (118 s), danach 20 s bis zum Teilende.
  (7) Nach zwei nicht geschafften Übungen am Tag (Fehler oder übersprungen) kommt ein Ziel erst morgen wieder; der Lernstand ändert sich dadurch nicht.
- Gate 31.12.: `node --test tests/*.test.mjs` 2234 pass, 0 fail (BE.35 Tempo-Test einmal rot unter Last, beim Wiederholen grün);
  `node tools/check.mjs` alles in Ordnung (3 Hinweise).

## Stand 31.12. (GG.3 abgehakt: Meisterkurs e-goering)

- `tools/goering-kurs.mjs` erzeugt `kurse/e-goering.json` (Herkunft je Halbzug automatisch: B aus `book.json`, S wenn der Zug in den
  human.json-Daten des Baumknotens steht, sonst E) und legt Werte des Baums (Stockfish Tiefe 24/30) in `kurse/e-goering.wert.json`; den Rest
  rechnete `kurs-pruef --wert` (63 Stellungen, 3 s). `node tools/kurs-pruef.mjs e-goering`: gut, 111 Schritte, 17 Fragen, 4 Hinweise
  (Merkspruch fehlt – Integrator; keine belegte Partie; zwei Fallen ohne `haeufig`, weil human.json dort nichts zählt: roh n = 13 bzw. 4).
- Aufbau nach gg-vorbild1: Schock (Matt in neun Zügen), Idee (ein Bauer für Zeit, Ziel f7), dann nach Mustern: Läufer nach c4, Dame nach b3
  (mit 7…Dd7! 8.Sg5), Bauer nach e5 (mit 7…d5! bis zum gleichen Endspiel), ruhige Verteidigung (Plan Lg5/Lxf6/Sd5/b4/a4, 0,00), Ablehnung 4…d5
  (Plan Sc3/Le2/Db3, 0,00), „Wenn der Angriff versandet“ (h3/Le3/Tc1/Te1/Sd5, −0,24 ehrlich genannt), Tafel, Hauptweg bis 30.Dc7+ (Wiederholung,
  Weiß etwa +0,5), „Was du mitnimmst“. Kern 10 Haltepunkte, 17 Fragen (9 mit Karte), jede `ok`-Antwort im Baum gesund (Test). Verweise: `m-f7-f2` (Idee, Dame nach b3),
  `m-koenig-im-zentrum` (Matt-Falle); der Test verlangt, dass jede Kennung aus `K.muster` an einem Teil oder Schritt steht.
- GG.6(a) steht nicht im Film, weil der Kern an der Zeitgrenze liegt; die Übungen nach jedem Kapitel kommen als Daten und Logik in GG.6
  (`kapitel/goering.js`), wie GG.6(a) es erlaubt.
- Fallen: Kern Lxf3?? (Matt), Se4?? (Dd5, 32 %, n = 113) für Weiß, Gabel auf c3 (9,4 %, n = 138) gegen Weiß; Vertiefung ab 1600: Sg4? (17 %),
  Lxf7+?? zu früh (4,3 %, n = 234), Sg5/Dh5 (offene Linien). Vertiefungen: 5.Lc4 cxb2 (1800), 4…Sf6 mit Ld2 statt Sc3 (1600).
- Nachtrag erledigt: `lxf7-sg5` Muster nennt jetzt auch „die Dame gibt auf d5 Schach und nimmt einen losen Läufer“; im Kurs steht das als Satz.
- Annahmen: keine Partie (kein Netz, roh/elite nur Lichess-Namen); nur eine Tafel, weil `kurse/stufen.json` nur die Stellung nach 3…exd4 führt
  (c3: 5 bis 13 %, 0,58 bis 0,63 Punkte; Sxd4 0,53 bis 0,56); Übung 1 mit `ziel:'remis'` statt `halten` (Stimmpaket kennt die halten-Sätze nicht).
  Laufzeit grob geschätzt (140 Wörter je Minute, 1,2 s je Zug, 8 s je Frage), nach dem Straffen: Kern 15,0 min, Kern samt Fallen 18,0 min;
  dieselbe Formel gibt e-london 14,8/17,8 und e-italienisch 13,2/16,0, die Formel schätzt also hoch, e-goering liegt auf Höhe des Piloten.
- Durchsicht 390×800 hell und dunkel (Kopie von `tests/kurse-serie-e-sicht.mjs` außerhalb des Repos, Port 9003, Fehlzüge für alle 17 Fragen):
  jede Frage mit Fehlzug (Grund erscheint) und richtig („Richtig.“), Vertiefungsfrage Ja/Nein richtig. Meldung „blase“ nur bei Fragen in
  Fallen und im Teil mit Musterverweis, wenn das Skript per Link direkt in die Frage springt: Dann kommen die Fallen-Sätze und „Das kennst du
  aus …“ erst bei der Antwort. Gegenprobe (Sprung auf den Schritt davor, Film läuft in die Frage, Fragen Db3 und Dd5): alle Blasen sichtbar. Tafel: die App zeigt am Handy alle sechs Online-Stufen plus Großmeister, `stufen` wirkt
  nur im Film; der Großmeister-Block ragt bei 390×800 hinaus (unter `wiring`). Bilder: /tmp/kurse-serie-e-sicht/e-goering/.

## Sprüche

Sachkern für `e-goering`: Ein Bauer für Zeit; Läufer nach c4, Dame nach b3, Ziel f7. Fassung: „Gib den Bauern, hol dir Zeit – f7 ist nicht mehr weit.“

## Stand 31.12. (GG.2 abgehakt: Pläne und Fallen)

- Werkzeug `tools/goering-fallen.mjs` (Fallen und Pläne deklarativ, jede Zahl mit Stockfish Tiefe 24 über `wert.jsonl` nachgerechnet,
  bricht ab, wenn eine Regel nicht hält). Schreibt `plaene` und `fallen` in `kurse/plan/goering.json`; `tools/goering-baum.mjs` lässt beide
  Abschnitte beim Neubau stehen (gemeinsamer Serializer `dateiText`, Knotenzeilen unverändert). Test `tests/goering-fallen.test.mjs` ohne Engine.
- Fallen für Weiß (je Köder ≥ 9,5 Punkte, Zwilling < 5, jeder Zug des Stellers gesund):
  `db3-f7` (7…Lxf3?? 8.Lxf7+ Ke7 9.De6#, richtig 7…Dd7; 6…Le7? 7.Db3; 11…a6?? 12.Sxe6 mit 9…Sd8! als frühere Abwehr),
  `e5-dd5` (7./8.e5 Se4?? 9.Dd5, richtig …d5!; 6…Le7? 7.e5), `lxf7-sg5` (e5 Sg4? Lxf7+ Kxf7 Sg5+; 5…Lc5 6.Lc4 Sf6? 7.e5),
  `sg5-dh5` (8…0-0?? 9.Dh5 im Ast 7…Sge7 8.Sg5, richtig 8…Se5/8…d5; 5.Lc4 cxb2 6.Lxb2 d6 7.0-0 Sf6? 8.Sg5).
  Häufigkeit (Lichess 1200–1499): 7…Se4?? 32 % (n = 113), 6…Sf6? nach 5…Lc5 30 % (n = 249), 7…Sg4? 17 %.
- Fallen für Schwarz: `lxf7-zu-frueh` (6…Sf6 7.Lxf7+?? −4,99, richtig 7.e5; Zwilling 8.Lxf7+ nach 7…Sg4 und 6.Lxf7+ gegen 5…Lc5),
  `gabel-c3` (4…Sf6 5.e5 Sd5 6.cxd4 Lb4+ 7.Sc3?? −4,25, richtig 7.Ld2/Sbd2; Zwilling 7.Sc3 nach 4…d5, 0,00).
- Pläne (jeder Zug beider Seiten gesund, Weiß nie unter 45 % Aussicht): gegen 5…Lc5 … 7…Sf6 Lg5/Lxf6/Sd5/b4/a4 (0,00);
  gegen 5…d6 … 7.0-0 h3/Le3/Tc1/Te1/Sd5 (−0,24 bei Tiefe 30, ehrlich so im Text); gegen 4…d5 Sc3/Le2/Db3 ins gleiche Endspiel (0,00).
- Annahme: KAIs Kandidat 7…De7 nach 6…Sf6 7.Db3 ist keine Falle (Schwarz nicht verloren, wie KAI schreibt) und fehlt deshalb.
- Hinweis für GG.6: `gesund` steht je Weißknoten, der Baum verzweigt nur über z[0]. Beim Üben gesund ∪ {z[0]} als richtig nehmen
  (2 Knoten, Halbzug 24 gxf5 und 26 Bxe5 im Ast 4…Sf6 5.e5, haben z[0] nicht in gesund). Nach einem gesunden Zug außerhalb von z[0]
  gibt es keinen Teilbaum: in GG.6(c) festlegen, ob der Versuch dann als richtig endet oder zum Baumzug zurückgesetzt wird.

## Stand 31.12. (GG.1 abgehakt, mit gesunden Weißzügen für GG.6)

- Commit 14867844: GG.1 wie unten. Danach nachgerüstet (Wunsch GG.6, Nachricht gg-ueben1): jeder Weißknoten ab Halbzug 8 mit Fortsetzung
  (767 Knoten) trägt `gesund` = alle Züge mit weniger als 5 Punkten Verlust an Gewinnaussicht, Tiefe 24, MultiPV 8, wenn alle gesund
  sind 16, dann alle legalen Züge. Zusammen 4607 Züge, Median 3 je Knoten, höchstens 40 (ruhige Stellungen wie nach 5…d6: 24).
  Jeder gesunde Zug zählt beim Üben als richtig; der Baum folgt weiter nur dem Zug unter `z` (sonst wird er zu groß). Nach einem
  anderen gesunden Zug muss die Übung den Weg verlassen oder per Zugumstellung zurückfinden; das klärt GG.6(c).
- Annahme: Zwei tiefe Engine-Züge unter `z` (Halbzug 24 und 26, Ast 4…Sf6 5.e5) fehlen in `gesund`, weil die breitere Suche einen
  anderen vorzieht; der Test lässt das nur für `grund: engine` zu. Der übrige Baum ist Byte für Byte gleich geblieben.
- Beispiele (Sicht Weiß): nach 5…d6 6.Lc4 Lg4 7.Db3 +0,57, 7.0-0 +0,42, 7.h3 +0,35 und sieben weitere; nach 7…Sf6 (5…Lb4-Ast) 8.La3 +0,53,
  8.e5 +0,22 (2,8 Punkte); nach 4…dxc3 5.Lc4 −0,09, 5.Sxc3 −0,15, 5.Db3 −0,49 (Tiefe 24, MultiPV 8).

## Stand 31.12. 01:10 (GG.1 fertig)

**Baum** `kurse/plan/goering.json`, erzeugt von `tools/goering-baum.mjs` (Partien vorher mit `tools/goering-roh.mjs` aus den Rohdaten),
Test `tests/goering-baum.test.mjs` (7 Tests, ohne Engine).

- 1613 Stellungen, 303 davon mit Häufigkeiten, 236 Schlüsselstellungen (28 Weggabelungen, 106 Opfer, 85 einzige Züge, 28 gefährlichste
  Antworten). Jede Stellung Tiefe 24 mit zwei Varianten, jede Schlüsselstellung Tiefe 30 mit drei Varianten (Stockfish dev-20261224).
- Äste: angenommen 4…dxc3 5.Sxc3 mit 5…Lb4, Sf6, d6, Lc5 und den seltenen 5…Sge7, 5…g6; abgelehnt 4…d5, Sf6, d3, Lc5, d6, Sge7, De7;
  dazu jede Antwort mit mindestens 5 % in einer Quelle mit n ≥ 100 und immer der beste Zug von Stockfish. Alle Wege bis Halbzug 30.
- **Hauptfolge** (immer die häufigste Antwort): 4…dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3 Sf6 8.La3 … bis 30.Dc7+; sie endet in einem
  Dauerschach (die Stellung nach 28.Dc7+ kehrt wieder). Das zählt als „Zug 30+“; ein Matt gibt es bei bestem Spiel nicht.
- **5.Lc4 gegen 5.Sxc3** (Tiefe 30, Sicht Weiß): 5.Sxc3 −0,08, 5.Lc4 −0,07, nach 5…cxb2 6.Lxb2 −0,04. Kein Unterschied über 15 cp,
  also bleibt 5.Sxc3 die Empfehlung (ein Bauer statt zwei). Steht unter `abwaegung`.
- Nachgerechnet aus BERICHT.md: ruhige Verteidigung nach 7…Sf6 0,00 (Bericht 0,00 bis −0,18), 4…d5-Linie nach 6.cxd4 0,00 (Bericht 0,00),
  nach 5.Sxc3 −0,08 (Bericht −0,10).

**Annahmen (ohne Rückfrage getroffen):**
- Häufigkeiten aus drei Quellen, jede mit n: `human.json` (Lichess 1200 bis 1499, der übliche Maßstab der App), `elite.json`, und
  die Rohpartien `roh/lichess_head.pgn.zst` (Lichess 11/2026, gewertet, ohne Bullet, alle Stufen; 883 Göring-Partien, Median Schwarz etwa 1620).
  BERICHT.md zählt Schwarz 1500 bis 1999, das weicht ab. In den Rohpartien sind Zugumstellungen aus anderen Folgen nicht enthalten.
- Unter n = 100 steht `anteil: null`, `n` bleibt stehen. 4…d5, 4…d3, 4…Sge7, 4…De7 haben in keiner Quelle n ≥ 100 im Folgeknoten.
- Weiß spielt den häufigsten Zug einer Quelle mit n ≥ 100, wenn er höchstens 30 cp unter dem besten liegt, sonst den Zug von Stockfish.
- „Opfer“ = 4.c3 und 5.Lc4 ausdrücklich, sonst nach Materialrechnung entlang der Hauptfortsetzung; „einziger Zug“ ohne einfaches Zurückschlagen.
