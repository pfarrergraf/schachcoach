# Spur GL – Gegenlesen

## Nächster Schritt

GL.1–GL.5 abgeschlossen. Runner: gl.commit.json übernehmen, volles Gate vor dem Merge ausführen und die Stimm-/Einbauhinweise im Beiblatt weiterreichen.

## GL.5 – Faustregeln (28.12.2026)

FR.1–FR.4 sind im aktuellen TASKS.md abgehakt. Grundlage ist docs/vision-2500/PLAN.md,
Abschnitt 16 (die im Auftrag genannte PLAN.md liegt dort). Alle zwölf Regeln, jede Bedingung,
alle 48 Beispiele und der Pflichtfall sind geprüft. Katalog und FEST in faustregeln.js korrigiert,
docs/faustregeln.md einschließlich echter Beispielausgaben synchronisiert.

Befunde und Behandlung, je Regel:

1. Figurentausch: Mehrmaterial macht nicht jeden Tausch gut. Regelsatz als Empfehlung;
   Materialbilanz und gewinnbares Endspiel bleiben Voraussetzung.
2. Bauerntausch: Materialnachteil rechtfertigt keinen beliebigen Tausch. Haltbare Verteidigung
   und gefährliche Freibauern/offene Linien ausdrücklich berücksichtigen.
3. KPK: König vor dem Bauern allein genügt nicht; ein Randbauer kann gewinnen. Allein laufender
   Bauer als Gewinnweg ergänzt. kpk3 hat Könige a8/d5, keine aktuelle Opposition: falsche
   Stellungsbehauptung entfernt. Bei remis gehaltenem Randbauern keine feste Königsroute behaupten.
4. Quadrat: freier Bauernweg und Zugrecht ergänzt. Blockade/Deckung durch andere Bauern und
   Könige bleiben Ausnahmen; q3/q4 bestätigen das rechnerisch.
5. Turmmehrbauer: abgeschnittener König allein ist kein Lucena-Beweis. Lucena/Philidor sauber
   erklärt, automatische Sätze nennen nur das Rechnungsergebnis. Die vorhandenen Schlüssel sind
   keine vollständige Erkennung dieser Grundstellungen.
6. Ungleichfarbige Läufer: Könige und Bauern gehören zur Bedingung. Weite Freibauern bzw.
   zusätzliche Angriffsfiguren können die Verteidigung überfordern, garantieren aber keinen Gewinn.
7. Dame/offener König: fehlende Bauern garantieren kein Dauerschach. Flucht und erzwungener
   Damentausch ergänzen; aus Remiswerten keine bestimmte Dauerschachfolge behaupten.
8. Springer am Rand: beliebiger Angriff macht keinen Zug gut. Wichtige Aufgabe als Ausnahme;
   geometrische Angriffsfelder als Obergrenze, nicht als Zahl legaler Züge formuliert.
9. Turmlinie/siebte Reihe: umkämpfte Linie oder angegriffener gedeckter Turm widerlegen den Zug
   nicht. Eindringen, konkrete Ziele und dringendere Aufgaben als Bedingungen.
10. Bauernraub: anhand der vier Beispiele bestätigt. Guter Bewertungsabstand belegt nur einen
    konkurrenzfähigen Zug; automatisches „ohne Gefahr“ durch diesen belegten Satz ersetzt.
11. Rochade: offene Mitte allein macht sie nicht gut. Sicherer Stand und notwendiger Zwischenzug
    in der Bedingung; aus kleinem Bewertungsabstand keine Königssicherheit ableiten.
12. Schach: kann Angriff verstärken oder Gleichgewicht halten, ohne Material zu gewinnen.
    Keine unbelegte Verbesserung des gegnerischen Königs bzw. eigener Materialgewinn behauptet.

Eigene Rechnung (kein Netz, keine GPU, höchstens 16 Stockfish-Fäden):

- Alle 49 Anwendungsfälle mit dem bestehenden Erzeuger neu gerechnet: Tiefe 22, MultiPV alle,
  null Abweichungen. Keine erzeugten Werte von Hand bearbeitet.
- Alle 48 Beispiele zusätzlich unabhängig vor und nach dem Zug auf Tiefe 26, MultiPV 1;
  keine Werte aus anwendung() benutzt. Null Abweichungen in der Einordnung. Wiederholbar mit
  STOCKFISH=$HOME/.local/bin/stockfish node tools/faustregeln.mjs --gegenlesen.
- Dauerhafte Belege: faustregeln-wert.json unter gegenlesen. Neues tests/faustregeln-gl.test.mjs
  prüft Vollständigkeit, Legalität sämtlicher gespeicherter PVs, Tiefe, Bewertungsabstände und
  Ergebnisse gegen die unabhängige Rechnung sowie die KPK-Gegenbeispiele.
- Die vier Faustregel-Testdateien sind grün. Bestehende 200 KPK-Vergleiche bleiben grün.
- Schwellwerte unverändert: gute Beispielzüge höchstens 23 cp zurück, teure mindestens 173 cp;
  gewonnene Endspiele ab 483 cp, verlorene bis −542 cp, ausgeglichene bis 44 cp Betrag.
- Pflichtfall: Mehrbauer bleibt unmittelbar nach Txd8+ Kxd8 erhalten, nicht notwendig nach
  weiteren Damenschachs. Das erklärt den Satz; die taktische Widerlegung hat ohnehin Vorrang.
  Der nur allgemein passende Übungsverweis sechste bleibt als BE.17-Einbauhinweis dokumentiert.

Spur-Gate (exakt vorgegebene Befehle):

- node --test tests/*.test.mjs: 60/63 Testdateien grün, darunter alle vier Faustregel-Dateien.
  Drei ausschließlich durch die Sandbox bedingte Fehler, jeweils isoliert wiederholt:
  tests/syntax.test.mjs: spawnSync /usr/bin/node EPERM;
  tests/varianten.test.mjs: derselbe Fixture-Aufruf bestätigt status=1, error=EPERM,
  stdout/stderr leer (/tmp/gl-varianten-spawn.log);
  tests/be-messung.test.mjs: uv kann den Lock im schreibgeschützten Benutzer-Cache nicht anlegen
  (EROFS/os error 30); auch mit UV_OFFLINE=1 identisch. Keine fachliche Testabweichung.
- node tools/check.mjs: Exit 0, 144 Lektionen, drei vorhandene Gambit-Hinweise
  (damiano, fishing-pole, kg-trap).

Gemäß ausdrücklicher Sandbox-Ausnahme bereit; der Runner muss vor dem Merge das volle Gate fahren.
Logs: /tmp/gl-gate-tests.log, /tmp/gl-gate-check.log; Rechnungen /tmp/gl-faust-neu.log,
/tmp/gl-faust-kontrolle.log. Keine neuen Abhängigkeiten, keine Vertonung, kein eigener Commit.

## GL.4 – Warum-Pilot (28.12.2026)

Abgeschlossen. WA.4 ist im aktuellen Plan abgehakt. Alle 59 Einträge (58 Stellungen) aus evans-main,
london-main und caro-vorstoss-schwarz gegen das Brett gegengelesen: Bausteine, freie Gründe,
alle Alternativtexte und Pläne einschließlich Idee und Fahrplan der jeweiligen Runde.
57 Textfelder in 35 Einträgen korrigiert, ausschließlich in tools/warum-notizen.json;
warum.json mit node tools/warum.mjs --ohne-engine neu erzeugt. Züge, Produktionswerte und Lektionen unverändert.

Befunde und Behandlung:

- Evans-Fahrplan: Nach Sc3 sperrt d6 die Diagonale La3–f8. Lb2 wirkt auf der langen Diagonale erst,
  wenn Sc3 weggezogen ist. Beide Bedingungen stehen jetzt im Plan, dazu Türme d1/e1.
  Nach der bereits erfolgten schwarzen Rochade führt der andere Rundenplan stattdessen Lb2/Te1 an.
- Evans-Material und Entwicklung: Vor der Rochade fehlen zwei Bauern. Nach Sxc3 ist Lc1 noch
  unentwickelt; „letzte Leichtfigur“ war falsch. Beides korrigiert.
- Evans-Batterie: Db3 greift nicht durch den eigenen Läufer c4 auf f7. Batterie und direkter Angriff
  sind in den freien Texten jetzt getrennt beschrieben. ...Le6 sperrt die Diagonale und greift Lc4 an,
  statt f7 unmittelbar zu decken. Verweise auf ...Df6/e5 nennen die nötige gegnerische Antwort.
- London: Se5 greift c6 an, nicht c5. Plan nach Sxc6 entsprechend korrigiert. Aus ...Sh5 folgt
  kein ersatzloser Läuferverlust: Lg3/Sxg3/hxg3 tauscht Läufer gegen Springer und gibt die halboffene h-Linie.
- London-Material: Das zusätzliche Lxh7+ vor Lxe7 gibt einen Läufer für einen Bauern; die Dame
  wird auch ohne dieses Opfer gewonnen. Bei dxc5 statt Dxg4 kann ...Sxe3 einen Bauern holen.
  Der Schlussplan berücksichtigt Dame gegen Läufer statt pauschal jedes Endspiel zu versprechen.
- London-Matt: Voraussetzungen ...b6/...Lb7, ...Sxh7 und ...Te8 ausdrücklich genannt.
  ...Te8 schafft f8 gegen Dxh7#; erst dann folgt Dxf7+ mit Matt in der Ecke.
- Caro-Kann: d4 ist die Basis, nicht die Spitze der Kette. Nach ...cxd4 bleibt in der Hauptlinie
  der weiße c2-Bauer: c-Linie halboffen. Nach cxd4 in der c3-Runde ist sie vollständig offen.
  Entsprechend auch h- und f-Linien präzisiert.
- Caro-Kann-Fahrplan: Auf e7 blockiert der Springer noch Lf8. Erst weiterziehen, dann ...Ld6/...Lb4
  und Rochade. Nach dem angebotenen Damentausch räumt erst ...c5 das Feld c6 für den Springer.
  Das Schach ...Da5+ gewinnt nicht automatisch ein Tempo; c3 ist ein nützlicher weißer Zug.
- Weitere Übertreibungen entfernt: Schwarz muss nach Sf3 nicht zwingend e5 decken; der angegriffene
  Läufer oder die Dame muss nicht zwangsläufig wegziehen; ein Tausch ist nicht in jeder Stellung gut;
  ...Lb4+ ist nicht „ohne Ziel“; ...Lg4 erzwingt nicht ...Lxe2. Spielbare Alternativen bleiben spielbar.
- Kein Lektionszug liegt in warum-wert.json mehr als 60 cp hinter dem besten. Keine zusätzliche Warnung.
  Ausgangsfehler in Lektionsquellen bleiben wegen der Dateigrenzen unverändert und stehen unter wiring.

Eigene Rechnung: tools/warum-gegenprobe.mjs startet vier native Stockfish-Prozesse mit je vier Fäden,
Tiefe 20, ausdrücklich ohne warum-wert.json zu lesen. 20 Alternativen (7 Evans, 7 London, 6 Caro-Kann)
jeweils nach dem anderen Zug und am Ende der gespeicherten Folge neu gerechnet: 40 Analysen.
Belege und vollständige Gegenleseliste: handoff/lanes/gl-warum-pruefung.json.
Maximale Wertabweichung entlang einer gespeicherten Folge: 32 cp. Abweichende eigene Hauptvarianten
sind keine eindeutigen Widerlegungen: etwa ...Sxe7 statt ...Sxe3 nach Lxh7+ kostet nur etwa 15 cp
in der Endstellungsprüfung; Da4 erhält einen anderen gleichwertigen schwarzen Hauptzug.
Produktionsfolgen bleiben spielbar und wurden unverändert gelassen.
Fünf neue Regressionstests prüfen die 20 Belege und die oben genannten konkreten Brettfehler.

Gate (exakt vorgegebene Befehle, letzte Ausführung nach den Textkorrekturen):

- node --test tests/*.test.mjs: 49/51 grün. Ausschließlich tests/syntax.test.mjs und tests/varianten.test.mjs
  scheitern an spawnSync /usr/bin/node EPERM. Beide einzeln wiederholt; beim Varianten-Fixture
  ausdrücklich r.error = EPERM, stdout leer. Keine fachliche Testabweichung.
- node tools/check.mjs: Exit 0, 144 Lektionen, drei bestehende Gambit-Hinweise (damiano, fishing-pole, kg-trap).
- Direkte neue Gegenprobe: fünf Tests grün. Warum-Erzeuger: 59/59 Einträge, keine Fehler.
- Logs nur lokal unter /tmp/gl-gate-tests.log, /tmp/gl-gate-check.log und /tmp/gl-*-detail.log.

Gemäß Sandbox-Ausnahme bereit; der Runner muss vor dem Merge das volle Gate ausführen.
Keine neuen Abhängigkeiten, keine GPU, kein Netz, keine Vertonung, kein eigener Commit.


## GL.3 – Sprache (28.12.2026)

Abgeschlossen. Alle 90 erzeugbaren Blickschule-Folgen (618 Bilder, 1690 Sätze) und alle 160 Begleiter-Einträge
mit 36 Textgruppen sprachlich gegengelesen: du-Form, kurze Gedanken, Verständlichkeit bei etwa 1400,
deutsche Figurenbuchstaben in den ausgegebenen Texten.

### Befunde und Korrekturen

1. **Mehrere Gedanken in langen Sätzen:** 32 Textfelder in 27 Begleiter-Gruppen überarbeitet. Handlung und Folge
   stehen jetzt überwiegend in eigenen kurzen Sätzen. Bedingungen und Warnungen bleiben beim zugehörigen Zug.
   Betroffen sind 130 der 160 Einträge; `begleiter.json` ausschließlich mit
   `node tools/begleiter.mjs --ohne-engine` neu erzeugt. Alle Züge, Drohungen, Bewertungen, Textgruppen-Muster und
   Lektionsverweise bleiben unverändert (zusätzlicher Strukturvergleich gegen HEAD).
2. **Abstrakte Begriffe:** „Bauernhebel“ durch vorbereitete Bauernvorstöße mit konkreten Angriffszielen ersetzt,
   „Pyramide“ durch die stützenden Bauern auf e3/c3. „Mit Tempo“ beim Damenangriff konkret beschrieben.
   Die zuvor festgestellten Voraussetzungen, insbesondere die Vorbereitung von b3/e4, bleiben erhalten.
3. **„Stiller Zug“ ohne Erklärung:** Der Blickschule-Baustein `chance_still` lautet nun
   „Du stellst eine Drohung auf: {zug}.“ Die unmittelbar folgenden Sätze erklären wie bisher den Vorteil und
   die Drohung. Kein neuer Zug und keine Änderung an den Stellungsdaten.
4. **Alte Satzregel widersprach dem Sprachziel:** Zwei bestehende Tests und docs/begleiter.md verlangten genau
   einen Satz je Plan/Gegnerplan. Jetzt ein bis drei kurze Sätze mit je einem Gedanken. Die unabhängige Prüfung
   auf fremde Namen bleibt erhalten; ihre Wortliste ist um die tatsächlich neuen deutschen Wörter ergänzt.
5. **Notation:** Keine englischen Züge in den fertigen Lehrtexten gefunden. `tests/gl-sprache.test.mjs` prüft
   alle 1690 Blickschule-Sätze und sämtliche Begleitertexte auf englische SAN, UCI, ungelöste Platzhalter und
   fremde Anrede. Interne SAN bleibt englisch; vor dem späteren BE-Einbau gelten weiter die dokumentierten
   Anforderungen an die Anzeige dynamischer Begleiter-Züge.

### Prüfung und Übergabe GL.3

- Gezielte Daten-, Brett-, Folgen-, Dokumentations- und Sprachprüfungen grün; auch die unabhängige
  Begleiter-Gegenprobe mit allen 160 Einträgen und den gespeicherten 20 Drohungsrechnungen besteht.
- Vorgeschriebenes Gate: `node tools/check.mjs` Exit 0, 144 Lektionen, drei bekannte Gambit-Hinweise.
- Vorgeschriebenes Gate: `node --test tests/*.test.mjs` Exit 1, **48/50 Testdateien grün**. Ausschließlich die
  bekannten Sandboxfehler `syntax.test.mjs` (spawnSync /usr/bin/node EPERM) und `varianten.test.mjs`
  (Kindprozess ohne Ausgabe) bleiben. Beide anschließend direkt bestätigt. Bereit nach ausdrücklicher
  Sandbox-Ausnahme; der Runner führt das volle Gate aus.
- Protokolle: `/tmp/gl-tests-gl3-final.log`, `/tmp/gl-check-gl3-final.log`, `/tmp/gl-syntax-gl3.log`,
  `/tmp/gl-varianten-gl3.log`. `git diff --check` grün.
- Dokumentation mit beiden Satzlisten synchronisiert. Shared Files nicht geändert, außer dem erlaubten Häkchen GL.3.
  BE/Stimme muss die aktuellen Satzlisten bei der Einbindung übernehmen; siehe wiring im Beiblatt.
- Antwortdatei gelesen. Hinweis zu evans-main gehört zu GL.4 und ist im nächsten Schritt aufgenommen.
  WA.4 ist im aktuellen Plan bereits abgehakt; keine Wartefrage nötig. Keine GPU, keine Live-Aufrufe,
  keine Tabu-Pfade direkt gelesen oder geändert. Keine Nachinstallation erforderlich.

## GL.2 – Begleiter (28.12.2026)

Abgeschlossen. Alle 160 Einträge des Piloten nach Stellung und Textgruppe gegengelesen, alle 36 Gruppen erfasst.
Neun Texte in acht Gruppen korrigiert; dadurch ändern sich 48 Einträge. `begleiter.json` ausschließlich mit
`node tools/begleiter.mjs --ohne-engine` neu erzeugt; Satzliste in `docs/begleiter.md` nachgeführt.
Die Bewertungen und die empfohlenen Repertoirezüge bleiben unverändert.

### Befunde und Korrekturen

1. **Falsche Fesselung nach …Lg4:** Mit Bauer e2 zwischen Springer f3 und Dame d1 liegt keine Fesselung an die Dame
   vor. Der Text benennt jetzt den tatsächlichen Angriff auf f3. Der Plan setzt einen Springer auf d2 voraus,
   statt ihn auch dann erneut dorthin zu schicken, wenn er schon dort steht.
2. **Falsche Deckung von Db6 durch c5:** Der schwarze Bauer c5 deckt b4 und d4, nicht b6. Die Begründung zu dxc5
   erklärt jetzt den Bauerngewinn vor der Entwicklung gegen die Dame.
3. **Db3 nach …Lf5 zum Teil illegal:** In drei der vier Stellungen versperrt Bauer c2 noch den Weg d1–b3.
   Der Plan nennt deshalb zuerst c3.
4. **Bauernhebel zu früh empfohlen:** Zusätzliche eigene Rechnungen prüfen 53 konkrete Alternativen, davon acht
   mit mehr als 25 cp Verlust. Bei der Kette c4/d5 verliert sofortiges e4 in einem Fall 656 cp, bei anderen
   53–130 cp. Der Text verlangt jetzt ausdrücklich die Vorbereitung der Hebel; er befiehlt sie nicht sofort.
5. **Se5 vor Abschluss der Entwicklung:** Drei Gegenrechnungen liegen 36–67 cp hinter dem besten Zug.
   Die Anweisung nennt jetzt die Entwicklung als Voraussetzung.
6. **c3 deckt b2 nicht:** Der Text zu …c5/…Sc6 unterscheidet jetzt die Stütze für d4 von der nötigen Antwort gegen
   …Db6. Der Text zu …Db6/c3 verlangt anhaltende Deckung von b2, statt vor der Rückkehr nach d1 zu warnen,
   obwohl die Dame in allen acht Ausgangsstellungen noch auf d1 steht.
7. **Schon gespieltes Sf3:** Die Aufbauanweisung beschreibt jetzt Zielfelder für die Figuren statt einer
   Zugfolge, deren erster Zug in einer der beiden Stellungen bereits erledigt ist.
8. **Drohungs-Grenzfall begründet stehen gelassen:** Alle 20 ausgewählten Drohungen bestätigt, darunter beide
   Kostenextreme. 19 Fälle erfüllen die Schwelle mit frischer Tiefe 20. Bei `6h` ergeben sich zunächst nur
   128 cp statt der gespeicherten 180 cp. Die Wiederholung mit Tiefe 24 und MultiPV 8 für die eigene Stellung
   ergibt 164 cp; …cxd4 bleibt der beste Freizug und bestätigt somit die gespeicherte Drohung. Die separate
   Suche nach dem Drohzug bei Tiefe 23 ergibt 133 cp Verlust: Such- und Horizonteffekt, kein exakter Messwert.
   Beide Rechnungen sind erhalten; die Produktionswerte wurden deshalb nicht ersetzt.

### Prüfung und Belege GL.2

- `tests/begleiter-gegenprobe.test.mjs`: 2/2 direkt grün. Unabhängige Brettprüfungen für alle 160 Einträge und
  jede der 36 Textgruppen; außerdem Legalität, Tiefe, Rechenweg und unveränderter Quellenstand der 20 Gegenrechnungen.
- `handoff/lanes/gl-begleiter-pruefung.json`: alle frischen Drohungsrechnungen samt SAN-/UCI-Hauptvarianten,
  Erstprüfung und gesonderter Vertiefung. Werkzeug: `tools/begleiter-gegenprobe.mjs` mit explizitem `STOCKFISH`;
  erst ohne Zusatz, bei Grenzfällen anschließend `--vertiefen`. Acht Fäden für die Stichprobe, vier für die Vertiefung.
- `handoff/lanes/gl-begleiter-planproben.json`: 53 zusätzliche eigene Alternativrechnungen mit EPD, Zug und Verlust;
  normal Tiefe 20, nach dem Kandidaten Tiefe 19, vier Prozesse mit je einem Faden. Dient als Befundbeleg,
  nicht als neue Bewertung der Produktionsdaten.
- Keine GPU, keine Live-Aufrufe, keine Tabu-Pfade benutzt. Antwortdatei war bei Rundenbeginn nicht vorhanden.
- Gate: `node tools/check.mjs` Exit 0, 144 Lektionen und die drei bekannten Gambit-Hinweise.
  `node --test tests/*.test.mjs` Exit 1: 47/49 Testdateien grün, ausschließlich `syntax.test.mjs` und
  `varianten.test.mjs` scheitern erneut an Kindprozessen in der Sandbox. Details direkt geprüft; Protokolle
  `/tmp/gl-tests-final.log`, `/tmp/gl-check-final.log`, `/tmp/gl-syntax.log`, `/tmp/gl-varianten.log`.
  Gemäß ausdrücklicher Sandbox-Ausnahme bereit; der Runner führt das volle Gate vor dem Merge aus.
- Keine Nachinstallation erforderlich. BE/Stimme übernimmt die neun neuen festen Sätze bei der ohnehin
  vorgesehenen Einbindung; Vertonung erst nach Freigabe. Die App hat weiterhin Text als Rückfall.

## GL.1 – Blickschule (28.12.2026)

Abgeschlossen. Keine sachliche Korrektur an den Produktionsdaten erforderlich.

- Alle zwölf festen Folgen vollständig durchgegangen: 84 Bilder und 234 Sätze. Gegnerzug, neu angegriffene Figuren,
  offene Linien, relative und absolute Fesselungen, ungedeckte Figuren, Drohung, Schachs und Schlagzüge,
  Fehlerzug, Widerlegung und empfohlener Zug passen zur gezeigten Stellung. Notation der ausgegebenen Züge deutsch.
- Zusätzlich prüfen die fünf vorhandenen Folgentests alle 90 erzeugbaren Folgen: 618 Bilder und 1690 Sätze,
  einschließlich Pfeilen, Bausteinen, Platzhaltern, legalen Übergängen und Bewertungen. Direkter Testlauf: 5/5 grün.
- Eigene Gegenrechnung: genau 20 Aufgaben je Klasse, darunter alle zwölf festen Folgen und je 16 über die übrigen
  Aufgaben verteilte Stellungen. Native Stockfish-Rechnungen mit Tiefe 20, MultiPV 3, Freizug und bei stillem bestem Zug
  zusätzlicher Drohungsrechnung. Acht Prozesse mit je einem Faden, keine GPU, kein Zugriff auf den BS-Zwischenspeicher.
- Ergebnis: 60/60 Klassen unabhängig bestätigt. Für Drohung und Chance bleibt auch der stärkste Zug in jeder der
  40 Stichproben gleich. Die beiden neuen Tests prüfen die Stichprobendeckung, den aktuellen Produktionsdatenstand,
  die Legalität aller gespeicherten Hauptvarianten und die Klassifikation aus den frischen Rechenwerten. Direkt: 2/2 grün.

## Befundliste GL.1

1. **Keine falsche Brettbehauptung in den Folgen gefunden.** Die Aussagen stimmen mit Figuren, Angriffen und
   Zugfolgen überein. Relative Fesselungen an wertvollere Figuren sind korrekt als solche zugrunde gelegt;
   die Fesselung an den König wird getrennt sprachlich benannt. Keine Produktionsdatei von Hand verändert.
2. **Abweichende Engine-Zahlen bewusst stehen gelassen.** Gegen die vorberechnete Vollanalyse (MultiPV 99) schwanken
   die frischen Bewertungen mit MultiPV 3 um höchstens 66 cp bei Drohung, 192 cp bei Chance und 24 cp bei Ruhig.
   Alle 60 Klassenbedingungen bleiben erfüllt. In zwölf ruhigen Stellungen wechselt der bevorzugte Zug;
   diese Klasse verlangt mehrere ähnlich gute Züge. Das ist kein Beleg für falsche Daten und rechtfertigt keinen
   Neuaufbau des gesamten Aufgabenpakets. Die Gegenprobe ersetzt deshalb keine Produktionswerte.
3. **Zwei bestehende Sandboxfehler im Gesamt-Gate.** `tests/syntax.test.mjs`: `spawnSync /usr/bin/node EPERM`.
   `tests/varianten.test.mjs`: Kindprozess liefert bei der CLI-Prüfung leere Ausgabe statt des erwarteten Fehlertexts.
   Ein isolierter `spawnSync(process.execPath, ['--version'])` meldet ebenfalls `error: EPERM`.
   Keine Änderung an diesen fachfremden Tests; gemäß Spurregel bereitzumelden, volles Gate durch den Runner.

## Reproduktion und Belege

- `STOCKFISH=$HOME/.local/bin/stockfish node tools/blickschule-gegenprobe.mjs`
- Frische Rechnungen: `handoff/lanes/gl-blickschule-pruefung.json` (FEN, Bestandswerte, neue Bewertungen und PVs).
- Offlineprüfung: `tests/blickschule-gegenprobe.test.mjs` und `tests/blickschule-folgen.test.mjs`.
- Gateprotokolle dieser Runde: `/tmp/gl-tests-final.log`, `/tmp/gl-check-final.log`.
  Sandboxdetails: `/tmp/gl-syntax.log`, `/tmp/gl-varianten.log`.

## Spur-Gate GL.1 (vorherige Runde)

Die vorgeschriebenen Befehle wurden im Worktree ausgeführt.
`node tools/check.mjs`: Exit 0, 144 Lektionen, drei bestehende Gambit-Hinweise (damiano, fishing-pole, kg-trap).
`node --test tests/*.test.mjs`: Exit 1, 47 Testdateien, 45 bestanden, ausschließlich die beiden oben beschriebenen
Sandboxfehler. Bereitmeldung gemäß ausdrücklicher Sandbox-Ausnahme; der Runner muss das volle Gate ausführen.

Keine Nachinstallation erforderlich. Die Gegenrechnung nutzt den vorhandenen nativen Stockfish.
