# Spur KA – Meisterkurse: Pilot

## Sprüche

- m-turm-siebte (neu, fehlt noch in `kurse/merksprueche.json`): Sachkern: Ein Turm auf der siebten Reihe lohnt nur, wenn eine offene Linie ihn hinführt, das Einbruchsfeld sicher ist (kein Stein schlägt ihn, oder der zweite Turm deckt von hinten) und er dort Ziele findet, ohne dass ein Schach mit Abzug ihn kostet. Vorschlag: „Offene Linie, sicheres Feld: Auf der Siebten frisst der Turm sich satt.“ (12 Wörter). Der Kurs trägt ihn: Teil 1 (Txb7, Txe7), Paar Turm d4/e1 (`einbruch`), Paar Läufer f3/d3 (`aktivitaet`), Prüfliste Punkt 1 bis 3.
- m-fesselung-e-linie (neu, fehlt noch in `kurse/merksprueche.json`): Sachkern: Ein gefesselter Stein fällt nur, wenn hinter ihm auf der Linie wirklich König oder ein wertvollerer Stein steht (nichts dazwischen) und dein zweiter Angriff den Tausch gewinnt – ein Bauer als Angreifer gewinnt auch gegen Deckung, eine Figur nicht gegen einen deckenden Bauern. Vorschlag: „Gefesselt kann er nicht fliehen: Greif ihn an, am besten mit dem Bauern.“ (12 Wörter). Der Kurs trägt ihn: Teil 1 (d4, „Ein Bauer ist der billigste Angreifer“), Paar Läufer g4/e6 (`bindung`), Paar Bauer f4/f3 (`druck`), Prüfliste Punkt 1 bis 3.
- m-dauerschach (neu, fehlt noch in `kurse/merksprueche.json`): Sachkern: Ein Dauerschach rettet nur, wenn du ohne die Schachs verlierst, kein Stein ein Schach schlagen oder abfangen kann und der König nach jedem Schach wieder in dein nächstes läuft; hängt eine gegnerische Figur, spielst du auf Gewinn. Vorschlag: „Steht's verloren, gib Schach um Schach – auf Feldern, die keiner bewacht.“ (11 Wörter). Der Kurs trägt ihn: Teil 1 („Ohne Schach verlierst du“, Fehlzug De5+ f6), Paar Dame c5/a4 (`notlage`), Paar Dame h6/e3 (`schutz`), Prüfliste Punkt 1 bis 3.
- Alle übrigen Musterkurse (m-gabel bis m-doppelschach) und n-opposition, n-quadrat haben ihren Spruch in `kurse/merksprueche.json`.

## Stand 30.12. 22:45 (KA.6 m-turm-siebte gebaut)

mu hat m-turm-siebte (Rang 17) mit 0cbe2a4b geliefert, deshalb geht der Musterkurs vor e-italienisch (Wechsel nach ka-ital7).

- **m-turm-siebte gebaut** (`kurse/m-turm-siebte.json` + `.wert.json`, 38 Stellungen), Commit fd0e3008. Stellen, Züge und Folgen nur aus `kurse/plan/muster.json`; Fehlzüge und Verteidiger mit Stockfish Tiefe 22 bis 24 nachgerechnet, Zahlen im Text aus `kurs-pruef --wert`. Teile: (1) Caro-Kann Txb7 als Frage, Fehlzug Txh5 gxh5 (Turm gegen Springer, Tiefe 24 etwa −3,5); (2) Spanisch Td7 greift b7 und f7 an (Vorführung); (3) Caro-Kann Te7 als Frage, Läufer d7 vor der Dame a7, Fehlzug Tc7 Dxc7 (−8,1); (4) Paar Läufer f3/d3 (`aktivitaet`): Te7?? Lc6+ und die Dame schlägt den Turm, vorher ausgeglichen, danach −6,2, besser d5; (5) Italienisch Td7+ als Frage, Fehlzug Txf4 Txf4 (ausgeglichen); (6) Paar Turm d4/e1 (`einbruch`): Td7+?? Kxd7, vorher +1,5, danach −8,3, besser Kh1 (Plan: Kh1 Ke6 Tg1 Kf5 Txg7); (7) Spanisch Tee7 als Frage, Fehlzug Txc7 Txc7 (−8,0); (8) Schwarz dringt in Italienisch auf der zweiten Reihe ein (Te2, Txa2); (9) Verteidiger (abweichung): eine Stelle vor Sg4 deckt Schwarz den Springer e3 mit f4 und hält die e-Linie zu; (10) Prüfliste mit drei Punkten. Kurzfassung 3, 4, 10.
- Ehrlich vermerkt: Einen Verteidigerzug, der den Einbruch verhindert UND ausgeglichen hält, gibt es in keiner der sechs Partien. Ich habe je 1 bis 11 Halbzüge vor dem Einbruch geprüft (Italienisch, Spanisch, Spanisch doppelt, Caro-Kann mit Läufer); Weiß steht dort überall schon klar besser. f4 verhindert den Einbruch wirklich (Tiefe 22: −2,1 statt −4,7 nach Sg4), der Text sagt, dass Weiß trotzdem knapp zwei Bauern besser steht. Ausgeglichen wäre es nur zwei Halbzüge früher mit Tb5 statt Se3 (Tiefe 22: 0,0), aber dieser Zug hat mit der siebten Reihe nichts zu tun.
- Serientest `tests/kurse-serie-m.test.mjs`: LISTE + m-turm-siebte; eigener Test: jeder Einbruch auf der siebten Reihe (Schwarz auf der zweiten), beide Paare (Kxd7 nur ohne Turm d4, Lc6 gibt nur mit Ld3 Schach), Folge mit Läufer f3 endet mit einem Läufer mehr, alle vier Fehlzüge samt Widerlegung, Verteidiger f4 (deckt e3, Te7 unmöglich).
- Durchsicht 390x800 light voll: alles sichtbar (der erste Lauf meldete die Frage ohne Fehlzug, daher Txh5 ergänzt). Spur-Gate grün auf fd0e3008 (2203 pass, check ok).
- Nachgang (eigene Gegenlesung): Bedingung `einbruch` sagte allgemein „ohne zweiten Turm schlägt der König“ – falsch (Txb7, Td7, Te7 gehen ohne Deckung); jetzt nur „steht der König daneben, braucht der Turm Deckung“. Schluss von Teil 3 sagte „einen Läufer mehr“; nach Txa7 holt Schwarz den Läufer mit Springerschachs zurück (Plan: Sf2+ … Txf3), jetzt nur „der Läufer d7 ist gefallen“ mit dem Wert. Dazu: drittes Zeichen mit „Oft“, Teil 2 nennt nur die zwei angegriffenen Bauern, Teil 1 sagt, dass die Caro-Kann-Partie früh nach c5 abbog (1.e4 c6 2.Sc3 c5). Gate erneut grün (2203 pass, check ok).

## Stand 30.12. 20:45 (e-italienisch: Fehlzüge mit Widerlegung an vier weiteren Fragen)

mu hat seit 6de1355d keine neuen Stellungen geliefert, deshalb e-italienisch weiter. Vier weitere frühe Fragen ohne `w` haben jetzt den verlockenden Fehler samt Widerlegung, je mit Stockfish Tiefe 24 (Sicht Weiß); Hauptweg unverändert, Werte mit `kurs-pruef --wert` (gut, 4 neu gerechnet). Commit c10aca4d.

| Frage | gesucht | Fehlzug | Widerlegung | Wert nach dem Fehlzug |
|---|---|---|---|---|
| f6 (Zug 3, Läufer ins Spiel) | Lc4 | Sxe5 | Sxe5 (c6 deckt) | −4,0 |
| f9 (Zug 4, nach …Lc5) | c3 | Sg5 | Dxg5 (über e7/f6, g5 ungedeckt) | −6,4 |
| f46 (Zug 4, Zweispringer) | d3 | Lxf7+ | Kxf7 Sg5+ Kg8 | −5,4 (nach Kg8 −6,5) |
| f49 (Zug 5, nach d3 Lc5) | c3 | Sxe5 | Sxe5 (c6 deckt, greift c4 an) | −4,5 |

- Auswahl: In human.json sind die häufigen Züge an diesen Stellen alle spielbar (einziger häufiger Fehler Sg5 an f49 mit 17 %, aber nur etwa −0,4 bei Tiefe 24, darum nicht genommen). Die gewählten Fehlzüge sind selten, aber verlockend (Gratisbauer, Angriff auf f7); eine Häufigkeitszahl gibt es dafür nicht.
- Test: letzter Test in `tests/kurse-serie-e-italienisch.test.mjs`, Tabelle `soll` um die vier Stellungen erweitert (Fehlzug, Folge legal, Text ≥ 15 Wörter, Wert ≤ −1,5).
- Durchsicht 390x800 light: die vier neuen Fehler-Blasen ganz sichtbar. Die übrigen 12 FEHL-Meldungen sind die bekannten (f22-fehler/-widerlegung, f51/f104/f116/f136/f163/f188-richtig) und f73/f79/f82 ohne Fehlzug.
- Spur-Gate grün auf c10aca4d (2186 pass, check ok).

## Stand 30.12. 20:05 (KA.6 m-fesselung-e-linie gebaut)

- **m-fesselung-e-linie gebaut** (`kurse/m-fesselung-e-linie.json` + `.wert.json`, 27 Stellungen), Commit 5e0c92f5. Stellungen nur aus `kurse/plan/muster.json` (mu 6de1355d), jede Aussage mit Stockfish Tiefe 22 nachgerechnet, Werte mit `kurs-pruef --wert`. Teile: (1) Russisch d4 gegen den gefesselten Springer e5 als Frage, Fehlzug Sxe5 dxe5 (knapp +0,8 statt gut +6); (2) Paar Läufer g4/e6 (`bindung`): d4?? Sxf3+, vorher knapp +3,8, danach ausgeglichen, besser Sg5; (3) Vierspringer Te1 als Frage, De2 als gleich stark anerkannt, Fehlzug d3 Sc5 (noch nicht gefesselt, +0,7); (4) Russisch gegen dich: Dame e7, Springer e4 gefesselt, d5 Le3 dxe4 (−4,8; mit Le2 statt Se4 ausgeglichen); (5) Philidor gegen dich: Lf5 Sd2 d5 holt die geopferte Figur zurück (−2,7); (6) Paar Bauer f4/f3 (`druck`): Lf5?? Db1, vorher 0, danach +5,1, besser d5; (7) Verteidiger: Le7 statt Dd7 sperrt die Linie (ausgeglichen); (8) Prüfliste. Kurzfassung 1, 2, 8.
- `aus` der beiden Philidor-Stellungen als Text „Philidor-Verteidigung über Russisch“: Die Zugfolge 1.e4 e5 2.Sf3 Sf6 3.Sc3 d6 4.d4 Sbd7 trifft die Kernstellung von e-philidor (2…d6) nicht, `Ku.regeln` gab sonst einen Lesehinweis. `in` bleibt e-russisch, e-philidor, e-vierspringer wie in der Liste.
- Ehrlich vermerkt (nicht im Kurs): In Philidor ist auch 17…d5 sofort stark (Tiefe 22 etwa −2,1 gegen −2,8 für Lf5); in „Geht das hier?“ zählt nur Lf5 (Befund für ku zu `zug(S,ziel)` steht schon im Beiblatt).
- Serientest `tests/kurse-serie-m.test.mjs`: LISTE + m-fesselung-e-linie; eigener Test: gefesselter Stein ohne legalen Zug, beide Paare (Sxf3+ mit Schach, f3 deckt e4), Fehlzüge, De2 gleich stark, Verteidiger Le7.
- Durchsicht 390x800 light voll: alles sichtbar. Spur-Gate grün auf 5e0c92f5 (2178 pass, check ok).

## Stand 30.12. 19:45 (KA.6 m-dauerschach gebaut)

- **m-dauerschach gebaut** (`kurse/m-dauerschach.json` + `.wert.json`, 34 Stellungen), Commit 6a0d3f7e. Stellungen nur aus `kurse/plan/muster.json` (mu c5ee0358), jede Aussage mit Stockfish Tiefe 22/24 nachgerechnet, Werte mit `kurs-pruef --wert` (alle Stellungen der Schachserien ≈ 0). Teile: (1) Spanisch Dg5+ Kh8 Df6+ Kg8 Dg5+ als Frage, Fehlzug De5+? f6 (Bauer sperrt, Schwarz gut sieben Bauern besser); (2) Paar Dame c5/a4 (`notlage`): Dg5+?? hält nur remis, vorher fast neun Bauern für Weiß, besser Dxa4 (kurs-pruef verlangt ?? ab 46 Prozentpunkten Verlust, deshalb nicht „?“); (3) Schottisch Dh6+/Dg6+ als Frage, Fehlzug Dxh5+?? Dxh5 (h3 deckt h5, Matt in 8); (4) Wien Lg7+ Kg8 Lh6+ (Abzug: der Turm g5 gibt Schach, der Läufer bewacht f8) als Frage, Fehlzug Tg8+?? Txg8; (5) Königsgambit gegen dich (Schwarz rettet sich mit De1+/De2+, nur erzählt, keine Frage auf der Gegenseite); (6) Paar Dame h6/e3 (`schutz`): De1+?? Dxe1, besser Se6 (ausgeglichen); (7) Verteidiger: Wien eine Stelle vor 24…d5 deckt Lf8 den Springer g7 (Schwarz gut sieben Bauern besser); (8) Prüfliste. Kurzfassung 1, 2, 8.
- Bedingung `zyklus` der Liste nicht übernommen: Es gibt kein Gegenbeispiel (König entkommt), und `Ku.regeln` lässt eine Bedingung ohne gehtNicht nicht zu. Der Inhalt steht in der Prüfliste (Punkt 1). Wunsch an mu im Beiblatt.
- Serientest `tests/kurse-serie-m.test.mjs`: LISTE + m-dauerschach; für Rettungsmuster (Bedingung `notlage` in der Liste, nur m-dauerschach) gilt im allgemeinen Test der Maßstab von mu (Zug hält remis, |Wert| ≤ 50, die beste Variante ohne Schach ≤ −200) statt „geht gewinnt ab 200“. Eigener Test: in jeder Stellung der Serie nur Königszüge und Wert remis, beide Paare, die drei Fehlzüge, Abzug des Turms g5, Verteidiger Lf8.
- Ehrlich vermerkt (nicht im Kurs): In Wien hatte Weiß nach 24…d5 mit Sxd5 sogar Gewinn (+4,9); an der geht-Stellung selbst ist das Dauerschach die einzige Rettung. In Spanisch war cxd5 kein Fehler (De7, Dd6, f6 alle ≈ 0), deshalb steht der Verteidiger-Teil in Wien.
- Durchsicht 390x800 light voll: alles sichtbar. Spur-Gate grün auf 6a0d3f7e (2161 pass, check ok).

## Stand 30.12. 19:15 (e-italienisch: Fehlzüge mit Widerlegung an vier älteren Fragen)

Vier ältere Fragen ohne `w` haben jetzt den verlockenden Fehler samt Widerlegung, je mit Stockfish Tiefe 24 (Sicht Weiß) belegt; Hauptweg unverändert, Werte mit `kurs-pruef --wert` nachgerechnet (kurs-pruef: gut).

| Frage | gesucht | Fehlzug | Widerlegung | Wert nach dem Fehlzug |
|---|---|---|---|---|
| f59 (e-Linie halb offen) | Re1 | Nxe5 | Nxe5 Bxd5 Bg4 Qb3 Nxd3 (nach Lxd5 Zwischenzug Lg4 auf die Dame) | −5,5 |
| f61 (Fesselung Lg4) | h3 | Nxe5 | Bxf2+ Kxf2 Bxd1 | −8,9 |
| f64 (Läufer c4 angegriffen) | a4 | d4 | exd4 Bb5 dxc3 bxc3 (Sf3 gefesselt: Sxd4 Lxd1 +9,1; cxd4 Sxd4 −2,6) | −1,6 |
| f70 (Springer b8 deckt e5 nicht) | d4 | Ncxe5 | fxe5 (f6 deckt) | −5,4 |

Test: `tests/kurse-serie-e-italienisch.test.mjs` prüft die vier Fehlzüge, Folgen und Werte. Durchsicht `ka-sicht` (390x800 und 1280x800, hell) für f59, f61, f64, f70: alles sichtbar, nachdem der f59-Text gekürzt war. Die volle Durchsicht 390x800 meldet außerdem Blasen, die nicht ganz sichtbar sind, an Stellen meines Kurses (meist aus den ka-ital7-Abzweigungen): f22-fehler/-widerlegung und -richtig bei f51, f104, f116, f136, f163, f188. Offener Punkt: einmal wiederholen, bestätigt sich der Befund, die Texte kürzen.

Offen ohne Fehlzug: f6, f9, f46, f49, f73, f79, f82.

## Stand 30.12. 18:40 (KA.6 m-doppelschach gebaut)

- **m-doppelschach gebaut** (`kurse/m-doppelschach.json` + `.wert.json`, 19 Stellungen), Commit a897771e. Stellungen nur aus `kurse/plan/muster.json` (mu 544ce1c6), vorher geprüft: echte Doppelschachs (nach dem Zug nur Königszüge, zwei Angreifer), nicht die Kombination Dd8+ Kxd8 Lg5++ aus m-koenig-im-zentrum. Teile: (1) Italienisch Sf6++ Kd8 Te8# als Frage, Fehlzug Seg5+ (nur Abzug, Le7 sperrt, Schwarz etwas besser); (2) Paar Läufer f5/e6 (`doppelt`): Sf6+?? gxf6, ausgeglichen → Schwarz gut sieben Bauern, besser Seg5; (3) Schottisch (Dame h5, Läufer g4) als Frage „nach welchem Doppelschach kein gutes Feld“, Fehlzug Sd6++ Kd7 (Schwarz gut drei Bauern); (4) Paar g4/d7 (`koenig`) als Frage „welches Doppelschach“: Sxd6++ nimmt die Dame, Sf6+ Kd8 nur leicht besser, weil Ld7 e8 deckt; (5) Russisch Sxd6# (Sf6# als ok), Fehlzug Sg5+ Le7; (6) Verteidiger: eine Stelle vor Lf5 sperrt Schwarz mit Le7 (ausgeglichen); (7) Prüfliste. Kurzfassung 1, 2, 7.
- Ehrlich vermerkt: doppel-italienisch und doppel-schottisch sind dieselbe Stellung über eine andere Zugfolge (nur Dame a5/h5, Läufer f5/g4); der Kurs sagt das. In Schottisch mit der Dame d6 stand Schwarz schon vorher klar schlechter (Dame im Angriff des Springers, Tiefe 22 −7,4); das steht in der Quelle und im Text („Die Dame steht im Angriff deines Springers“). Sd6++ in Italienisch (+6,8) ist kein Fehler, aber kurs-pruef lässt es nicht als ok gelten (verliert 7,5 Prozentpunkte gegen das Matt); es fällt unter `sonst`.
- Eigener Test in `tests/kurse-serie-m.test.mjs` (LISTE + m-doppelschach). Durchsicht 390x800 light voll: alles sichtbar (39 Bilder). Spur-Gate grün auf a897771e (2132 pass, check ok).
- Wortlaut (eigener Commit danach): Die Russisch-Frage sagt jetzt „Hier setzen sogar zwei Sprünge sofort matt. Findest du einen?“ (vorher klang es nach genau einem Matt), Teil 3 heißt „Wohin kann der König?“ statt „Der König entkommt“. Gate erneut grün (2132 pass, check ok).
- Merkspruch-Vorschlag oben unter „Sprüche“ und im Beiblatt (wiring); Hinweis an mu (alle drei Matt-Stellungen zeigen Sf6++ Kd8 Te8#) im Beiblatt.

## Stand 30.12. 18:30 (KA.6 m-hinlenkung zurückgestellt, m-springervorposten gebaut)

- **m-hinlenkung nicht gebaut** (Stellungen mu ec4fa037), Wunsch an mu im Beiblatt. Die Hinlenkung selbst ist echt (Dd8+ zwingt Kxd8, dann Lg5++ und Matt), aber: hin-caro ist zentrum-caro aus m-koenig-im-zentrum mit eingeschobenem a3/a6 (Zugfolge mit Rundlauf Sf3–g1), das Paar hin-caro-re2 ist dasselbe Paar „Turm e2 statt d1“ wie dort, und Mittelgambit und Russisch zeigen denselben Aufbau (Dd3/Ld2/Td1 nach langer Rochade gegen De5/Se4) mit derselben Kombination. Ein Lernender sähe in zwei Kursen dieselbe Stellung und dasselbe Matt; das Zeichen „Zielfeld für Gabel“ hat kein Beispiel. Eine Stelle vorher stand Schwarz überall klar besser (Tiefe 22: Caro +7,3 mit Dxd3, Mittelgambit +6,9 und Russisch +6,7 mit Sxd2); das allein wäre kein Hindernis. `aus` geprüft: passt (Kern Mittelgambit 1.e4 e5 2.d4, Russisch 2…Sf6).
- **m-springervorposten gebaut** (`kurse/m-springervorposten.json` + `.wert.json`, 25 Stellungen), Commit 39e3c337. Stellungen nur aus `kurse/plan/muster.json` (mu 8cfb7cd8): geht London, Slawisch, Caro-Kann Abtausch (je Se5 gegen das Stonewall-Loch e5, Bauer d4 deckt), London mit c4 (Se5 Lxe5 dxe5, Läuferpaar); gehtNicht Bauer f6 statt f5 (`halt`, Se5?? fxe5, besser Lxh6) und Bauer d3 statt d4 (`deckung`, Se5 Lxe5 ohne Rücknahme, besser d4). Beide Paare mit genau einem Stein Unterschied; Zeichen nach kurs-pruef `??` bei Se5 mit Bauer f6 (47 Prozentpunkte).
- Prüfung eine Stelle vorher (Stockfish Tiefe 22): vor …Tf7 stand Weiß nur leicht besser (London −0,23 aus Sicht von Schwarz mit g5, Slawisch −0,51 mit g5, Caro −0,56 mit Sf7, London c4 −0,86 mit Sf7); erst …Tf7 lässt Se5 mit Tempo zu (danach +2,2 / +2,1 / +2,9 / +2,3). Verteidigerteil `abweichung` an der Caro-Stellung: …Sf7 bewacht e5, Weiß nur leicht besser (+0,6).
- Befunde zur Liste: Die Abstände zum zweitbesten Zug sind klein (London Lxh6 0,7 dahinter, Slawisch cxd5 gleich stark, Caro Sb3 0,4, London c4: Se5 nur dritter hinter c5 und Lxh6, alle innerhalb 0,1). Darum Slawisch nur in „Geht das hier?“, London c4 als Teil ohne Frage (der Kurs sagt, dass c5 und Lxh6 ebenso gut sind). Se5 greift in drei Stellungen den Turm f7 an; der Kurstext stellt das Feld in den Vordergrund, nicht den Turmangriff. gehtNicht d3 beginnt mit 1.d3 und ist kein London-System; ka schreibt `aus` „Mieses-Eröffnung mit Läufer f4“.
- Fragen (2, beide Karte, beide mit w-Fehlzug samt Folge): London Se5 (ok Lxh6; Fehlzug Sg5 mit Lxg5 Lxg5 Dxg5, −6,1); Bauer d3: erst d4 (ok Lxh6; Fehlzug Se5 mit Lxe5, −3,7).
- Teile: Ein Loch auf e5 · Ein Bauernfeld Unterschied · Getauscht und doch gut · Der Bauer steht auf d3 · Dasselbe Loch in Caro-Kann · Was Schwarz vorher tut (abweichung, Sf7) · Die Prüfliste. Kurzfassung Teile 1, 2, 7. Satzanfänge gegen alle m-/n-Kurse geprüft.
- Eigener Test in `tests/kurse-serie-m.test.mjs` (LISTE + m-springervorposten). Durchsicht 390x800 light voll: alles sichtbar (29 Bilder). Spur-Gate grün auf 39e3c337 (2118 pass, check ok). Wortlaut af1fd507: die Bauern d5 und f5 statt „kein schwarzer Bauer“ (g7 kann nach Lxf6 gxf6 noch nach f6), Gate erneut grün.

## Stand 30.12. 17:45 (KA.6 m-spiess gebaut)

- Kurs `kurse/m-spiess.json` (+ `.wert.json`, 30 Stellungen), Commit e7650f9f. Stellungen nur aus `kurse/plan/muster.json` (mu 2145d525): geht Spanisch (23.Th8+ Kd7 24.Txa8), Caro-Kann mit 2.d3 (Schwarz: 38…Ta4+ 39.Kb3 Txh4), Italienisch, Ungarische Verteidigung (18.Lg5+ Kg7 19.Lxe7); gehtNicht Läufer c8 statt a6 (`hinten`, besser Kxg2) und Dame g8 statt c8 (`zwang`, besser Df5+). Beide Paare mit genau einem Stein Unterschied; Zeichen nach kurs-pruef `??` beim Läufer c8 (39 Prozentpunkte) und bei Sh4 (42).
- Prüfung eine Stelle vorher (Stockfish Tiefe 22): Spanisch vor 22…La6 Schwarz +5,1 (Ke7 oder Kd7; der Läufer b7 deckt a8 und g2) = Verteidigerteil `abweichung`; Caro vor 38.Sh4 bei fast jedem Zug 0,00, nur Sh4 verliert (−6,6) → Teil „Der Spieß trifft dich“ aus Sicht von Weiß; Italienisch vor 17…Kf6 Schwarz −3,0 (Kg7), danach −6,5.
- Befunde zur Liste: Spanisch: Der Turm g2 hängt schon (Kxg2 +6,5 gegen Th8+ +7,8) → in der Frage `ok`, der Kurs sagt es. Italienisch: b3 ist gleich stark wie Lg5+ (+6,5, dazu Sa3, f3, Sd2 knapp dahinter) → Teil ohne Frage, der Schlusssatz sagt es. Caro hat kein gehtNicht-Paar und Schwarz am Zug → eigener Teil an der Stellung davor.
- Fragen (2, beide Karte, beide mit w-Fehlzug samt Folge): Spanisch Th8+ (ok Kxg2; Fehlzug Txe5+ mit dxe5 Kxg2 Lb7+, ausgeglichen); Dame g8: Df5+ (ok Sd2; Fehlzug Lg5+ mit Dxg5 Dxg5+ Kxg5, −5,6). In der Grundstellung mit der Dame auf c8 wäre Df5+ falsch (Dxf5) – das Paar trennt genau das.
- Teile: Schach mit Folgen · Ein Läuferfeld Unterschied · Auf der Diagonale · Die Dame steht auf g8 · Der Spieß trifft dich · Was Schwarz vorher tut (abweichung, Ke7) · Die Prüfliste. Kurzfassung Teile 1, 2, 7. Satzanfänge gegen alle m-/n-Kurse geprüft.
- Eigener Test in `tests/kurse-serie-m.test.mjs` (LISTE + m-spiess). Durchsicht 390x800 light voll: alles sichtbar. Spur-Gate grün auf e7650f9f (2052 pass, check ok).
- Damit hat jedes Muster der Liste mit Stellungen einen Kurs (Rang 1–11). Ab Rang 12 (m-hinlenkung) fehlen Stellungen von mu.

## Stand 30.12. 16:55 (KA.6 m-freibauer gebaut)

- Kurs `kurse/m-freibauer.json` (+ `.wert.json`, 27 Stellungen), Commit 314bbd76. Stellungen nur aus `kurse/plan/muster.json` (mu 05763de7): geht Caro-Kann klassisch (71.g5 h4 72.Kg2), Caro-Kann (78.b7 Kf6 79.b8=D), Slawisch Abtausch (55.g8=D+), Spanisch (57.d8=D+); gehtNicht Bauer h6 statt h5 (`blockade`, besser Kf4) und König f2 statt g2 (`rennen`, besser Kg2). Beide Paare mit genau einem Stein Unterschied, Zeichen nach kurs-pruef `??` (je 50 Prozentpunkte).
- Prüfung eine Stelle vorher (Stockfish Tiefe 22): Caro-Durchbruch vor 70…h5 Schwarz bei jedem Zug −5,7 (auch h6 verliert, der König holt den Bauern); Caro-Rennen vor 77…Kg7 bei jedem Zug matt; Spanisch vor 56…Kb6 bei jedem Zug matt; Slawisch vor 54…Ke8 hält Kf7 remis = Verteidigerteil `abweichung`. Der Kurs sagt das jeweils ehrlich.
- Befunde zur Liste: Im Durchbruch gewinnt auch 71.gxh5 (Stockfish Tiefe 22 Matt in 12, die Liste nennt +5,3) → `ok`; im Rennen ist 78.Kxh2 schneller (Matt in 11 gegen 15) → `ok`, die Frage lautet „Darfst du trotzdem losziehen?“. Spanisch hat fünf Gewinnzüge, daher nur Teil ohne Frage und in „Geht das hier?“. Die beiden Caro-Partien sind bis Zug 54 gleich; der Kurs sagt „Diese Partie begann wie die vorige“. `aus`: e-caro-klassisch (Durchbruch-Paar) und e-caro-kann (Rennen-Paar), sonst ließe sich „Geht das hier?“ nicht ohne zwei gleiche Eröffnungen hintereinander mischen; e-slawisch-abtausch, e-spanisch.
- Fragen (3, alle Karte, alle mit w-Fehlzug samt Folge): Durchbruch g5 (ok gxh5; Fehlzug Kg3 mit hxg4 Kxg4, remis); Rennen b7 (ok Kxh2; Fehlzug Kf2 mit h1=D b7 Dh2+ Ke3 Db8, Schwarz +9,4); Slawisch g8=D+ (ok Ke6; Fehlzug Kd6 mit Kf7, remis).
- Teile: Der Bauer zieht vorbei · Ein Feld Unterschied · Wer ist zuerst da? · Ein Königsfeld Unterschied · Der König kommt zu spät · Was Schwarz vorher tut (abweichung, Kf7) · Zu weit weg (Spanisch) · Die Prüfliste. Kurzfassung Teile 1, 2, 8 (hochkant 138 s). Satzanfänge gegen alle m-/n-Kurse geprüft.
- Wortlaut berichtigt (38bfbaa2): Teil 1 „Den Weg vorbei hat deinem Bauern …“ (statt „ihm“), Teil 3 „Gegen das Matt war Schwarz laut Stockfish schon einen Zug vorher machtlos …“ (statt „war … matt“), Gegenbeispiel König f2 „Der schwarze Bauer wird zuerst zur Dame“. Befund für ku: „Geht das hier?“ nimmt nur `m` an; gxh5 und Kxh2 gewinnen ebenso (Beiblatt).
- Eigener Test in `tests/kurse-serie-m.test.mjs` (LISTE + m-freibauer). Durchsicht 390x800 light voll: 34 Bilder, alles sichtbar. Spur-Gate grün auf 38bfbaa2 (2051 pass, check ok).

## Stand 30.12. 16:05 (KA.6 m-koenig-im-zentrum gebaut)

- Kurs `kurse/m-koenig-im-zentrum.json` (+ `.wert.json`, 20 Stellungen), Commit c9b5a921. Stellungen nur aus `kurse/plan/muster.json` (mu cea94e2d): geht Caro-Kann (11.Dd8+ Kxd8 12.Lg5+ Ke8/Kc7 13.Td8#/Ld8#), Holländisch Staunton-Gambit (4.Dh5#), Spanisch Abtausch (Schwarz am Zug, 6…Dxe4+); gehtNicht Turm e2 statt d1 (`opfer`, besser Txe4) und Bauer g6 statt g5 (`linien`, besser fxg6). Beide Paare mit genau einem Stein Unterschied, Zeichen nach kurs-pruef `??` (Wert vorher +8,6 bzw. +4,3, danach −10,1 bzw. −9,1).
- Prüfung eine Stelle vorher (Stockfish Tiefe 22): Caro vor 10…Se4 Schwarz +5,35 (Dd5 bietet den Damentausch an = Verteidigerteil `abweichung`); Holländisch vor 3…Sc6 Schwarz schon −5,16 (Sf6 deckt h5; der Kurs sagt ehrlich, dass Schwarz schon klar schlechter stand und dass es die kürzeste, keine typische Form des Musters ist); Spanisch vor 6.Sxf7 −0,36 (Sf3, auch Sg4 als `ok`).
- Fragen (3, alle Karte, alle mit w-Fehlzug samt Folge): Caro Dd8+ (Fehlzug Dxe4, Dxe4); Holländisch Dh5# (Lxg5 bleibt klar besser, +5,5, aber das Matt ist vorbei – so gesagt); Spanisch an der Stellung vor 6.Sxf7: Sf3 (Fehlzug Sxf7 mit Dxe4+ De2 Dxe2+ Kxe2 Kxf7, −6,6).
- `in`: nur Kennungen der Eröffnungsliste (Holländisch aus der Liste von mu weggelassen, steht nur in `aus`). Satzanfänge gegen alle m-/n-Kurse geprüft (keine Dopplung mehr). Kurzfassung Teile 1, 2, 7.
- Nachgebessert (4610f854): Der König steht neben der d-Linie, nicht auf ihr (Frage und Prüfliste Punkt 1, Pfeil jetzt von der Dame d3 nach d8); Holländisch nennt die leeren Felder g6 und f7 (unterscheidet das Paar); nur der Damenschlag auf e4 ist Schach.
- Durchsicht 390x800 light voll: alles sichtbar. Spur-Gate grün auf 4610f854 (2050 pass, check ok).

## Stand 30.12. 14:55 (ka-ital7 abgeschlossen: S6 und W5 gebaut, zehn Abzweigungen)

Drei weitere Teile in `kurse/e-italienisch.json` vor „Was du mitnimmst“ (Hauptweg und Kurzfassung [2, 10, 11] unverändert). Werte Stockfish dev, Tiefe 24 (auch die Einzelzüge), 4 Fäden, aus Sicht Weiß:
- „Der Läufer schlägt auf f2“ (S6, `art:'falle'`, `fuer:'w'`, ohne `haeufig`): Hauptweg bis 8.Te1, dann 8…Lxf2+?? (vorher +0,15 mit 8…Lg4; nach 9.Kxf2 +5,14). Warnzeichen: Seit Te1 deckt nur der König f2, aber ein Schlag auf f2 trifft nur, wenn ein zweiter Stein nachsetzt; der Springer steht auf d5. Frage Kxf2 (Karte), Fehlzüge 9.Kh1 (Lxe1 Dxe1, −5,82) und 9.Kf1 (Lxe1 Sxe1, −6,54). Danach die Versuche: 9…Dh4+? 10.Sxh4 (+11,02); gezeigt 9…Lg4 10.Kg1 (+4,98), Bilanz Läufer für Bauer. (Geprüft, nicht gezeigt: 9…Df6 10.Lxd5 +7,67, 9…e4 10.dxe4 +7,48.) Satz zum Warnzeichen: Vom Feld d5 aus kann der Springer nach 9.Kxf2 kein Schach geben (Schachfelder d1, d3, e4, g4, h1, h3 nicht erreichbar).
- „Mit dem Bauern zurück“ (W5, `art:'falle'`, `fuer:'b'`, ohne `haeufig`): nach 9.h3 tauscht Schwarz 9…Lxf3 (Köder, `h:'E'`; Stockfish dritte Wahl, −0,56 für Schwarz statt −0,09 mit 9…Lh5, gibt nur das Läuferpaar; wert-Datei +0,53, also innerhalb der Grenze 60 des Tests), dann 10.gxf3?? (−4,11 bis −4,69). Warnzeichen: Bauern f2, g2, h3 vor dem König, Läufer c5 auf f2, h3 nur von g2 gedeckt. Strafe 10…Dh4! 11.d4 Tad8 (Tiefe 26 gleichwertig mit 11…exd4, gewählt, weil Material fällt; 12.dxc5? Sf4 mit Abzug auf die Dame d1, −6,28) 12.Te4 Dxh3 13.Df1 Dxf1+ 14.Kxf1 exd4: Schwarz zwei Bauern mehr ohne Damen (Tiefe 24 −4,39; wert-Datei −4,41).
- „Mit der Dame zurück“ (Entscheidungsfrage zu W5, `tiefer`, `stufe:1600`, kein Fallen-Teil) direkt danach: Frage an der Stellung nach 9…Lxf3, richtig 10.Dxf3 (+0,56), Fehlzug 10.gxf3 mit Widerlegung Dh4 d4 Tad8 Te4 Dxh3; 10.Dc2 wäre −5,70.
- Nach der Selbstdurchsicht berichtigt: „Deine Dame geht nach f1 und bietet den Tausch an“ (statt „vor den König“), Merke-Satz von „Mit der Dame zurück“ an die Warnzeichen gebunden (Läufer auf f2, h3 nur von g2 gedeckt).
- Herkunft: Die Fehlzüge der Abzweigungen ohne Zahl (S5 8…Sf4, W4 8.Sxe5, neu S6 8…Lxf2+, W5 10.gxf3) tragen jetzt `h:'E'` statt `'S'`. `S` behauptet eine Zahl aus human.json, die es dort nicht gibt; kurs-pruef prüft das nicht, aber es war falsch.
- Schluss „Was du mitnimmst“: neuer Satz nach den drei Vertiefungen: „Dazu zeigen dir zehn Abzweigungen ab dem sechsten Zug Fehler beider Seiten, je mit Warnzeichen, Strafe und dem besseren Zug.“ `quellen` (stufen) nennt die zwei neuen Teile ohne Zahl.
- Satzanfänge gegen alle anderen Kurse geprüft (nur „Die Bilanz:“ und „Die Falle ist gesund:“ gleich, beide vom Format verlangt).
- `kurs-pruef --wert`: gut (213 Schritte, 26 Fragen), Hinweise: „kein Verweis auf ein Muster“ (alt) und vier „ohne haeufig“ (S5, W4, S6, W5; im Test zugelassen). Test „Abzweigungen ab Zug 6“: soll-Tabelle um S6 und W5, vor 8…Lxf2+ greift nur g1 das Feld f2 an, Turm e1, Springer d5; Fehlzüge Kh1/Kf1 mit Lxe1; am Ende Läufer gegen Bauer; nach gxf3 fehlt g2; am Ende zwei Bauern weniger ohne Damen; Entscheidungsfrage direkt danach an der Stellung vor gxf3; Schluss nennt zehn Abzweigungen.
- Durchsicht 390x800 hell, VOLL=1: neue Fragen f188 (Kxf2) und f206 (Dxf3) mit Fehlzug und Widerlegung ok. `f188-richtig` `blase:false`, gleiche Ursache wie f51/f136/f163 (zwei rote Falle-Kästen von ku 661b5c10, Satz unter den Knöpfen; Brett richtig). Alt unverändert: 11× „kein legaler Fehlzug“, f22 blase:false.
- Gate grün: 1987 bestanden, 0 Fehler, 0 übersprungen; check.mjs in Ordnung (3 alte Hinweise).
- **ka-ital7 fertig**: zehn Abzweigungen, je fünf Fehler von Schwarz (S1, S2, S3, S5, S6) und von Weiß (W1, W2, W3, W4, W5), drei mit Entscheidungsfrage (W1, W2, W5). Nicht gebaut: S4 (gleiches Thema wie S2, Dame nach b3) und W6 (nur −0,63).
- Für KAI zum Sprechen: die drei neuen Teile ganz und der neue Satz in „Was du mitnimmst“.

## Stand 30.12. 14:13 (KA.6 m-zwischenzug gebaut)

Die Stellungen von mu für m-zwischenzug (Rang 7) zuerst geprüft wie bei m-ablenkung: Alle drei geht-Stellungen zeigen einen echten Zwischenzug (Schach, danach steht der Stein, auf den verzichtet wurde, noch da), die Reihenfolge entscheidet (Rückschlag sofort: Slawisch +9,57 statt Matt, Caro-Vorstoß −0,64 statt −4,22, Caro-Kann −0,08 statt −10,2). Beide gehtNicht-Paare unterscheiden sich in genau einem Stein (König g8/e7 für tempo, Läufer d2/e3 für rueckkehr). Darum gebaut, `kurse/m-zwischenzug.json` mit `.wert.json`:
- „Erst das Schach“ (Slawisch, Abtausch): Frage Txc8+ (Karte), Fehlzug Dxb3?? mit Widerlegung Txc1+ Dd1 Txd1# (Tiefe 22: Matt in 2), dazu axb3 als w („gewinnt auch die Dame, aber nicht mehr“, +9,16 statt Matt). Nach Txc8+ ist Sf8 der einzige Zug (Test).
- „Ein König Unterschied“: König e7, Txc8?? ist kein Schach, Dd1#; Bilanz mit Stockfish und „Besser schlägt dein Bauer auf a2 sofort die Dame“.
- „Schwarz schiebt ein Schach ein“ (Caro-Kann Vorstoß, gegen dich): 17…Sxd4+ 18.Sxd4 Sxc5 19.Sxc5 Lxc5, Schwarz Turm gegen Springer (−4,06); sofortiger Rückschlag höchstens leicht besser für Schwarz.
- „Ein Läufer Unterschied“: Läufer e3, Sxd4+?? Lxd4 deckt c5 (+5,64 statt −1,16, Schwarz vorher gut einen Bauern besser); besser Lxc5.
- „Vor dem Schlag die Dame“ (Caro-Kann Abtausch, eine Stelle vor der Liste, Weiß am Zug nach 16…Sf4): Frage Df3 (Karte, −0,39), Fehlzug Lxf4?? mit Widerlegung Txe2+ Kxe2 Lxf4 (Läufer e3 gibt beim Schlag die e-Linie frei). Df1 verliert laut kurs-pruef 7,2 Prozentpunkte, darum kein ok.
- Verteidiger: eine Stelle vor dem Damenschlag in Slawisch tauscht Schwarz zuerst die Türme (Txc1+, Tiefe 22 −0,11).
- Prüfliste (drei Punkte) an der Slawisch-Stellung, Kurzfassung [1, 2, 7].
- `aus` genauer als die Liste: `e-slawisch-abtausch` (3.cxd5) und `e-caro-abtausch` (3.exd5), beide in der Eröffnungsliste; `in` wie die Liste von mu (e-russisch ohne eigene Stellung).
- `kurs-pruef --wert`: gut (31 Schritte, 2 Fragen), einziger Hinweis: Merkspruch fehlt. Test `m-zwischenzug` in `tests/kurse-serie-m.test.mjs` (Paare, einziger Zug Sf8, Matt auf d1, Läufer d4 deckt c5, kein Bauer mehr auf d4, Linie e4–e2 vor dem Läuferschlag zu, Fehlzug-Werte, Verteidiger, Bilanzen).
- Durchsicht 390x800 hell, VOLL=1: alles sichtbar (28 Bilder, beide Fragen mit Fehlzug und Widerlegung, „Geht das hier?“ 5 von 5).
- Nach der Selbstdurchsicht berichtigt (zweiter Commit): Df3-Antwort sagt jetzt richtig, dass der Läufer e3 die e-Linie vor dem König sperrt (die Dame steht nicht mehr auf e2); Satzanfänge, die wörtlich in anderen Kursen stehen („Fehlt einer der drei Punkte“, „Vorher stand es laut Stockfish …“, „Diesmal steht …“, „alles andere ist gleich“ u. a.), umformuliert; −1,16 heißt „gut einen Bauern besser“. Gate und Durchsicht danach erneut grün.
- Gate grün: 1987 bestanden, 0 Fehler, 0 übersprungen; check.mjs in Ordnung (3 alte Hinweise).
- Für KAI zum Sprechen: m-zwischenzug ganz.

## Stand 30.12. 13:47 (ka-ital7: S5 und W4 gebaut, acht Abzweigungen)

Zwei weitere Teile in `kurse/e-italienisch.json` vor „Was du mitnimmst“ (Hauptweg und Kurzfassung [2, 10, 11] unverändert). Werte Stockfish Tiefe 24, aus Sicht Weiß:
- „Der Springer nach f4“ (S5, `art:'falle'`, `fuer:'w'`, ohne `haeufig`): Hauptweg bis 8.Te1, dann 8…Sf4? (vorher +0,09 mit 8…Lg4; danach +1,24). Warnzeichen: Der Bauer e5 ist zweimal angegriffen (Sf3, Te1), nur von Sc6 gedeckt, und er ist der einzige Schutz des Springers f4. Frage 9.Sxe5 (Karte), `ok` Lxf4 (+1,24) und d4 (+1,18), weil Stockfish sie gleich bewertet; Fehlzug g3 mit Widerlegung Sh3+ Kf1 Sxf2 (Tiefe 24 −6,52). Folge 9…Sxe5 10.Txe5 Ld6 11.Lxf4 Df6 12.d4 Dxf4 13.g3 Dg4 14.Dxg4 Lxg4: ein Bauer mehr, Damen getauscht (Tiefe 24 +1,22; wert-Datei +1,10). Verteidigung 8…Lg4 (fesselt Sf3).
- „Der Springer verlässt f3“ (W4, `art:'falle'`, `fuer:'b'`, ohne `haeufig`, ohne eigene Frage): nach 7…Sxd5 8.Sxe5?? (vorher +0,17 mit 8.a4/8.Te1; danach −5,68). Warnzeichen: Der Springer f3 versperrt den Weg des Läufers c8 über g4 zur Dame d1. 8…Sxe5 9.Lxd5 Lg4! 10.Db3 Sxd3 11.Sd2 Le2 12.Sf3 c6 13.Lc4 Lxf1 14.Lg5 Dd7 15.Txf1 b5 16.Lxd3 Dxd3: Schwarz Turm gegen Springer (Tiefe 24 −5,70 nach 12…c6; wert-Datei −5,47). Verteidigung 8.Te1. Keine eigene Entscheidungsfrage, weil der Hauptweg an derselben Stellung schon nach 8.Te1 fragt (Frage 59, ohne `w`); eine zweite Karte dort wäre doppelt. Der passende Ort für den Fehlzug 8.Sxe5 ist `w` an Frage 59 (siehe Frage an den Integrator im Beiblatt).
- Zahl fehlt bei beiden, ehrlich vermerkt in `quellen` (stufen): Die Stellung nach 8.Te1 steht nicht in human.json; nach 7…Sxd5 (172 Partien) liegt 8.Sxe5 unter der Listenschwelle von 2 %. kurs-pruef meldet dazu je den Hinweis „ohne haeufig“; der Test lässt genau diese zwei Hinweise zu und prüft, dass human.json den Fehlzug wirklich nicht führt und `quellen` den Teil nennt.
- `kurs-pruef --wert`: gut (189 Schritte, 24 Fragen), Hinweise: „kein Verweis auf ein Muster“ (alt) und die zwei „ohne haeufig“. Test „Abzweigungen ab Zug 6“: soll-Tabelle um S5 und W4 (`ohneZahl`), Angreifer/Verteidiger von e5 und f4, Frage mit ok und Widerlegung, Endmaterial (Bauer mehr ohne Damen; Turm gegen Springer).
- Durchsicht 390x800 hell, VOLL=1: neue Frage f163 mit Fehlzug und Widerlegung ok; `f163-richtig` `blase:false`, gleiche Ursache wie f51/f136 (die zwei roten Falle-Kästen von ku 661b5c10 schieben den Satz unter die Knöpfe). Alt unverändert: 11× „kein legaler Fehlzug“, f22.
- Gate grün: 1986 bestanden, 0 Fehler, 0 übersprungen; check.mjs in Ordnung (3 alte Hinweise).
- Für KAI zum Sprechen: die beiden neuen Teile ganz.
- Stand ka-ital7: acht von bis zu zehn Abzweigungen, je vier Fehler von Schwarz (S1, S2, S3, S5) und von Weiß (W1, W2, W3, W4), zwei mit Entscheidungsfrage. W5 (10.gxf3? Dh4!) und S6 (8…Lxf2+?) folgen nach m-zwischenzug; erst danach der Schlusssatz in „Was du mitnimmst“ („helfen dir drei Vertiefungen“) und die Meldung an KAI.

## Stand 30.12. 13:45 (ka-ital7: W2 mit Entscheidungsfrage gebaut)

Zwei weitere Teile in `kurse/e-italienisch.json` vor „Was du mitnimmst“ (Hauptweg und Kurzfassung [2, 10, 11] unverändert). Werte Stockfish Tiefe 24 aus Sicht Weiß:
- „Der Bauer rückt nach b5“ (W2, `art:'falle'`, `fuer:'b'`, `haeufig` 103 / 14,6 %): nach 5…0-0 6.b4 Lb6 (6…Lb6 −0,22 hinter 6…Le7 0,00, gesund) 7.b5? (vorher +0,23 mit 7.a4). Warnzeichen: Der Springer c6 will nach a5 gegen den Läufer c4, nur der Bauer b4 verbietet es. 7…Sa5! (+1,48 für Schwarz; 7…Se7 nur +0,39) 8.Lb3 d5 9.exd5 Sxb3 10.axb3 Sxd5 (Material gleich, −1,59) 11.0-0 Te8 12.c4 Sb4 13.Le3 Sxd3 (−1,56; wert-Datei −1,56): Schwarz einen Bauern mehr und beide Läufer, Weiß mit Doppelbauer b3/b5. d3 deckt nur die Dame, angegriffen von Springer b4 und Dame d8 (offene d-Linie). Die Folge bis 13…Sxd3 ist die Stockfish-Hauptvariante; 11.Ta4 hält den Bauern länger, steht aber noch schlechter (−1,71). verteidigung 7.a4.
- „Erst der Bauer nach a4“ (Entscheidungsfrage zu W2, `tiefer`, `stufe:1600`, kein Fallen-Teil) direkt danach: Frage an der Stellung nach 6…Lb6 (dort stand noch keine Frage, Karten-ID eindeutig), richtig 7.a4 (+0,23), Fehlzug 7.b5 mit Widerlegung Sa5 Lb3 d5 exd5 Sxb3 axb3 Sxd5. Andere Züge (Sbd2, h3, 0-0 je +0,04) bekommen den sonst-Satz. Schlusssatz: „Ein Bauer, der vorrückt, bewacht die Felder hinter sich nicht mehr.“
- `kurs-pruef --wert`: gut (164 Schritte, 23 Fragen), einziger Hinweis wie vorher „kein Verweis auf ein Muster“. Test „Abzweigungen ab Zug 6 (ka-ital7)“: soll-Tabelle um W2 erweitert; dazu vor b5 Bauer b4, Springer c6, Läufer c4; am Ende ein Bauer weniger, Schwarz zwei Läufer, Weiß einer, Bauern b3/b5; Entscheidungsfrage direkt danach an der Stellung vor 7.b5 mit Fehlzug b5 samt Folge.
- Durchsicht 390x800 hell, VOLL=1 (zweimal): 83 Bilder ok, neue Frage f158 richtig, Fehlzug, Widerlegung am Brett. Neu rot (in beiden Läufen, nicht durch diese Runde): f22 (fehler/widerlegung), f51-richtig, f136-richtig mit `blase:false`. Ursache ist ku 661b5c10 (Kennzeichen einer Falle im Abspieler): Die zwei roten Kästen „Achtung, eine Falle …“ und „Die Falle ist gesund …“ schieben auf 390x800 die Textblase unter die Knöpfe, der Satz ist abgeschnitten (Bild `e-italienisch-390x800-light-f136-richtig.png`). Befund an ku im Beiblatt. Dazu die 11 alten Fragen ohne `w` (wie vorher).
- Gate grün: 1986 bestanden, 0 Fehler, 0 übersprungen; check.mjs in Ordnung (3 alte Hinweise).
- Für KAI zum Sprechen: die beiden neuen Teile ganz.

## Stand 30.12. 12:55 (ka-ital7: Entscheidungsfrage zu W1, S2 gebaut)

Zwei weitere Teile in `kurse/e-italienisch.json` (Hauptweg und Kurzfassung [2, 10, 11] unverändert). Werte Stockfish Tiefe 24 aus Sicht Weiß:
- „Zuerst die Rochade“ (Entscheidungsfrage zu W1, `tiefer`, `stufe:1600`, kein Fallen-Teil) direkt nach „Der Bauer eilt nach d4“: Frage an der Stellung nach 5…0-0 (dort stand im Kurs noch keine Frage, Karten-ID eindeutig), richtig 6.0-0 (+0,17), `ok` 6.Sbd2 (+0,13), Fehlzug 6.d4 mit Widerlegung exd4 cxd4 Lb4+ Sc3 Sxe4 (−1,45). Andere Züge (a4 +0,06, Lg5 +0,05, b4 0,00) bekommen den sonst-Satz. Schlusssatz: Im Hauptweg kommt d4 erst im 15. Zug.
- „Zu früh nach d5“ (S2, `art:'falle'`, `fuer:'w'`, `haeufig` 980 / 7,1 %): nach 5…h6 6.0-0 d5? (vorher +0,13, danach +2,25). Warnzeichen: König noch in der Mitte, f7 nur vom König, b7 nur vom Läufer c8 gedeckt. Frage exd5 (Karte; Fehlzug Lb3 mit dxe4 dxe4 Dxd1 Lxd1 Sxe4, −1,73). Gezeigt wird der natürliche Rückschlag 7…Sxd5 (Zahl fehlt: unter 100 Partien nach 6…d5) 8.Db3 (d5 doppelt angegriffen, b7, dahinter f7) Le6 9.Dxb7 Sde7 10.Db5 (Fesselung c6, Angriff c5) Ld6 11.Lxe6 fxe6: Bauer mehr, Doppelbauer e6/e5 (+2,75; wert-Datei +2,30). Die beste Verteidigung 7…Se7 8.Sxe5 0-0 9.d4 Ld6 10.Lf4 Sfxd5 (+2,25, ebenfalls Bauer mehr) steht als Satz in der Bilanz (Nachtrag, statt des Satzes zu 8…Sde7 9.Lxf7+). `quellen` (statistik) nennt jetzt auch human.json als Quelle der Abzweigungen ab Zug 6 und die fehlende Zahl für die Antworten danach und die Züge 8 bis 15. verteidigung 6…d6.
- `kurs-pruef --wert`: gut (149 Schritte, 22 Fragen), einziger Hinweis wie vorher „kein Verweis auf ein Muster“. Test „Abzweigungen ab Zug 6 (ka-ital7)“: soll-Tabelle um S2 erweitert; dazu „Zuerst die Rochade“ direkt nach W1, Frage O-O an der Stellung vor 6.d4 mit Widerlegung, S2 Stellung vor d5 (König e8, Läufer c8, f8 leer), Frage exd5 mit Fehlzug Lb3, am Ende ein Bauer mehr mit Doppelbauer, alle Karten-IDs verschieden.
- Durchsicht 390x800 hell, VOLL=1: 83 Bilder ok, beide neuen Fragen (f99, f136) richtig, Fehlzug und Widerlegung am Brett; nur die 11 alten Fragen ohne `w` (wie vorher).
- Gate grün: 1919 bestanden, 0 Fehler, 4 übersprungen; check.mjs in Ordnung (3 alte Hinweise).
- Für KAI zum Sprechen: die beiden neuen Teile ganz.

## Stand 30.12. 11:55 (ka-ital7: S3 und W3 gebaut)

Zwei weitere Abzweigungen in `kurse/e-italienisch.json` als `art:'falle'`, `tiefer:true`, `stufe:1600`, hinter „Der Bauer auf a6“ und vor „Was du mitnimmst“ (Hauptweg, Kurzfassung [2, 10, 11] unverändert). Werte Stockfish Tiefe 24 aus Sicht Weiß:
- „Der Springer am Rand“ (S3, `fuer:'w'`, `haeufig` 692 / 4,6 %): nach 6.0-0 Sa5? (vorher +0,13) Warnzeichen Springer a5 und Läufer c5 auf derselben Reihe; Frage b4 (Karte, Bauerngabel; Fehlzug Lb3 mit Sxb3 axb3, +0,09); 7…Sxc4 8.bxc5 Sa5 9.Sxe5 (+1,48) b6 10.f4 bxc5 11.Da4 Sc6 12.Sxc6 dxc6 (+1,74; wert-Datei +1,34 bei Tiefe 20): Material gleich, drei schwarze Bauern auf der c-Linie, a7 allein. Ehrlich so gesagt („Das Material ist wieder gleich“), kein „gewonnen“. verteidigung 6…d5 (Hauptweg).
- „Der Läufer weicht nach b3“ (W3, `fuer:'b'`, `haeufig` 132 / 3,8 %): nach 6…d5 (vorher +0,18) Warnzeichen: e4 nur von d3 gedeckt, Damen auf der d-Linie; 7.Lb3? dxe4 8.dxe4 Dxd1 9.Lxd1 Sxe4 (−1,67; wert-Datei −1,61): Bauer weniger ohne Damen; Satz zu 9.Txd1 (Sxe4, dann greifen Springer und Läufer f2 an, −1,81). Die Entscheidungsfrage mit Lb3 als Fehlzug steht schon im Hauptweg (Teil „Schwarz öffnet die Mitte“, Frage exd5 mit w Lb3), darum kein eigener Frageteil; der Schlusssatz verweist darauf.
- `kurs-pruef --wert`: gut (135 Schritte, 20 Fragen), einziger Hinweis wie vorher „kein Verweis auf ein Muster“. Test „Abzweigungen ab Zug 6 (ka-ital7)“: soll-Tabelle um beide Teile erweitert (Strafe lückenlos ab dem Fehlzug), dazu b4 trifft a5 und c5, Material gleich mit Bauern c7/c6/c5, vor Lb3 Damen auf d1/d8, am Ende ein Bauer weniger ohne Damen, Hauptweg-Frage exd5 mit Fehlzug Lb3 an derselben Stellung.
- `tests/ka-sicht.mjs` (c41f8b36) lädt nach jeder Widerlegung die Seite neu (`about:blank`, dann der Kurs; ein bloßes `goto` mit anderem `#` lädt nicht neu), und ein „richtig“-Bild, auf dem noch der Knopf „Lösung“ steht, zählt als FEHL (vorher meldete der Lauf dort „ok“, obwohl die Antwort nicht angenommen war). Grund (Befund für ku, `kurse-lauf.js` Zeile 76): Springt man per Link (hashchange) zu einer anderen Frage, während die Widerlegung der vorigen Frage noch läuft, setzt die alte Instanz die restlichen Züge weiter aufs Brett (in der Folge-Schleife fehlt nach `schlaf` ein `alive()`); das Brett der neuen Frage zeigt dann die alte Stellung, und der nächste Zug ergibt „Invalid move“. Gesehen bei f101 → f113 (zweimal) und, nur zufällig, bei f22 → f41 und f14 → f20; mit Neuladen in keinem Lauf mehr.
- Durchsicht 390x800 hell, VOLL=1 (mit der strengeren Prüfung): 73 Bilder ok, neue Frage f113 richtig, Fehlzug, Widerlegung Sxb3 axb3 am Brett; nur die 11 alten Fragen ohne `w` (wie vorher).
- Gate grün: 1919 bestanden, 0 Fehler, 4 übersprungen; check.mjs in Ordnung (3 alte Hinweise).
- Für KAI zum Sprechen: die beiden neuen Teile ganz.

## Stand 30.12. 11:40 (ka-ital7: Liste der Abzweigungen für e-italienisch, W1 und S1 gebaut)

Auftrag ka-ital7: sechs bis zehn Abzweigungen ab Zug 6 bis 15 in `kurse/e-italienisch.json`, je zur Hälfte Fehler von Schwarz und von Weiß; Hauptweg bleibt.
Hauptweg des Kurses: 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.d3 Lc5 5.c3 0-0 6.0-0 d5 7.exd5 Sxd5 8.Te1 Lg4 9.h3 Lh5 10.Sbd2 Sb6 11.a4 Sxc4 12.Sxc4 f6 13.b4 Le7 14.b5 Sb8 15.d4 a6.

**Quellen der Zahlen.** `human.json` (Lichess, Stufe 1200 bis 1499, nur Stellungen mit mindestens 100 Partien, bis Halbzug 16). `kurse/stufen.json` führt keine dieser Stellungen (nur die Schlüsselstellungen der Kurse), also gibt es dort keine Zahl. Von rund 36.000 Partien nach 3…Sf6 erreichen nur 172 die Stellung nach 7…Sxd5 des Hauptwegs; nach 8.Te1 gibt es keine Zahl mehr. Darum liegen die gezählten Fehler bei Zug 6 und 7. Für die Züge 8 bis 15 steht in der Liste „Zahl fehlt“. Das kommt nie in einen gesprochenen Satz, sondern nur hierher und in `quellen`. `traps.json` hat auf diesem Weg keinen Eintrag.

**Werte:** Stockfish dev 20261224, Tiefe 24, 4 Fäden, MultiPV 3 bis 4, in Bauerneinheiten **aus Sicht von Weiß**. „vorher“ ist die Stellung vor dem Fehler mit dem besten Zug, „danach“ die Stellung nach dem Fehler mit der besten Bestrafung.

Fehler von Schwarz (Weiß bestraft, `art:'falle'`, `fuer:'w'`):

| # | Zugfolge ab 5.c3 | Zahl (human.json) | vorher → danach | Bestrafung (Tiefe 24) | richtig statt des Fehlers |
|---|---|---|---|---|---|
| S1 | 5…h6 6.0-0 **a6?** | 89 von 980 (9,1 %) | +0,13 → +2,47 | 7.d4! La7 8.Sxe5 d5 9.Sxc6 bxc6 10.exd5 cxd5 11.Te1+ (+2,44); 7…b5 8.Lb3 exd4 9.cxd4 Lb6 10.e5 Sg8 (+2,65) | 6…d6 oder 6…Lb6 (+0,13/+0,14) |
| S2 | 5…h6 6.0-0 **d5?** | 70 von 980 (7,1 %) | +0,13 → +2,22 | 7.exd5 Se7 8.Sxe5 0-0 9.d4 (+2,35); 7…Sxd5? 8.Db3 (d5, f7, b7) (+2,81) | 6…d6 |
| S3 | Hauptweg 5…0-0 6.0-0 **Sa5?** | 32 von 692 (4,6 %) | +0,13 → +1,39 | 7.b4! Sxc4 8.bxc5 Sa5 9.Sxe5 (+1,40); 7…d5? 8.Lb5 (+4,63) | 6…d6 (Hauptweg-Alternative) oder 6…d5 |
| S4 | 5…d5 6.exd5 Sxd5 7.0-0 **Lg4?** | 21 von 109 (19,3 %) | +0,21 → +1,80 | 8.Db3! Lxf3 9.gxf3 Sf6 10.Lxf7+ (+1,72) | 7…Sb6 oder 7…0-0 (+0,21). Nur einer von S2/S4 wird gebaut (beide: Dame nach b3 gegen d5, f7, b7) |
| S5 | Hauptweg 8.Te1 **Sf4?** | Zahl fehlt | +0,15 → +1,34 | 9.Sxe5! Sxe5 10.Txe5 Ld6 11.Lxf4 (+1,34): e5 ist zweimal angegriffen, nur einmal gedeckt | 8…Lg4 (Hauptweg) |
| S6 | Hauptweg 8.Te1 **Lxf2+??** | Zahl fehlt | +0,15 → +4,98 | 9.Kxf2 Lg4 10.Kg1 (+4,98): Läufer für einen Bauern, kein Angriff | 8…Lg4 |

Fehler von Weiß (Schwarz bestraft, `art:'falle'`, `fuer:'b'`):

| # | Zugfolge ab 5.c3 | Zahl (human.json) | vorher → danach | Bestrafung (Tiefe 24) | richtig statt des Fehlers |
|---|---|---|---|---|---|
| W1 | Hauptweg 5…0-0 **6.d4?** | 36 von 939 (3,8 %) | +0,20 → −1,46 | 6…exd4 7.cxd4 Lb4+ 8.Kf1 Sxe4 (−1,34); 8.Sc3 Sxe4 9.0-0 Lxc3 10.bxc3 Sxc3 (−1,43); 8.Ld2 Lxd2+ 9.Sbxd2 d5 (−1,60) | 6.0-0 (Hauptweg) |
| W2 | 5…0-0 6.b4 Lb6 **7.b5?** | 15 von 103 (14,6 %) | +0,24 → −1,43 | 7…Sa5! 8.Lb3 d5 9.exd5 Sxb3 10.axb3 Sxd5 (−1,63): Läuferpaar, schwache Bauern c3/b5, f2 im Visier | 7.a4 (+0,24) |
| W3 | Hauptweg 6.0-0 d5 **7.Lb3?** | 5 von 132 (3,8 %) | +0,12 → −1,73 | 7…dxe4 8.dxe4 Dxd1 9.Lxd1 Sxe4 (−1,70); 9.Txd1? Sxe4 mit Angriff auf f2 | 7.exd5 (Hauptweg) |
| W4 | Hauptweg 7…Sxd5 **8.Sxe5?** | unter der Listenschwelle (weniger als 2 % von 172, also höchstens etwa 3 Partien) | +0,20 → −5,52 | 8…Sxe5 9.Lxd5 Lg4! 10.Db3 Sxd3 (−5,52) | 8.Te1 |
| W5 | Hauptweg 9.h3 **Lxf3 10.gxf3??** | Zahl fehlt | +0,51 (nach 10.Dxf3) → −4,55 | 10…Dh4! 11.d4 Tad8 (−4,55): offener König, h3 fällt | 10.Dxf3 |
| W6 | Hauptweg 9…Lh5 **10.g4?** Lg6 **11.Sxe5?** | Zahl fehlt | −0,40 → −1,03 | 11…Sxe5 12.Txe5 c6 13.Df3 Ld6 (−1,03) | 10.Sbd2 (Hauptweg) |

Nicht genommen: 5…h6 6.0-0 Sg4? 7.d4 (+2,98; dasselbe wie die Falle „Der Springer nach g4“), 5…d5 (Zug 5, nur +0,87 nach 7.Db3), 8.Db3 (−0,54) und 7.Lg5 (−0,53) sind zu klein. 12.Sfxe5?? (Fesselung, −8,6) und 14…Sa5?? (+5,3) zeigen hängende Steine, die niemand freiwillig spielt.

**Gegenprobe zu S1 (ein Zug Unterschied, Tiefe 24):** Nach 5…h6 6.0-0 bringt 7.d4 gegen 6…d6 nichts (−0,18: 7…Lb6 8.dxe5 Sxe5) und gegen 6…0-0 auch nicht (−0,14: 7…Lb6 8.dxe5 Sxe4). Nur gegen 6…a6 ist es stark (+2,47): Der König steht noch in der Mitte und e5 ist nur vom Springer gedeckt; nach 7…exd4? 8.cxd4 La7 9.e5 Sh7 10.d5 sind es sogar +3,41. Zu W1: Nach 6…exd4 ist 7.e5 für Weiß besser als 7.cxd4 (−1,52 statt −1,34 bis −1,78); gezeigt wird 7.cxd4, weil es der natürliche Zug ist.

**Gebaut (W1, S1)** als `art:'falle'`, `tiefer:true`, `stufe:1600`, vor „Was du mitnimmst“ (Kurzfassung [2, 10, 11] und Hauptweg unverändert):
- „Der Bauer eilt nach d4“ (W1, `fuer:'b'`, `haeufig` 939 / 3,8 %): Warnzeichen König auf e1, 6.d4? exd4 7.cxd4 Lb4+ 8.Sc3 Sxe4 (Springer gefesselt) 9.0-0 Lxc3 10.bxc3 d5 11.Ld3 Sxc3, Schwarz zwei Bauern mehr (Tiefe 24 −1,45; wert-Datei von kurs-pruef −1,38); Satz zu Kf1; verteidigung 6.0-0.
- „Der Bauer auf a6“ (S1, `fuer:'w'`, `haeufig` 980 / 9,1 %): Warnzeichen König in der Mitte und e5 nur vom Springer gedeckt; Frage d4 (karte, Fehlzug Te1 mit La7 Sbd2 d6: der Bauer d6 deckt e5), 7…La7 8.Sxe5 d5 9.Sxc6 bxc6 10.exd5 cxd5 11.Te1+ Kf8 12.Le2, Bauer mehr und keine Rochade (Tiefe 24 +2,45; wert-Datei von kurs-pruef +2,56); verteidigung 6…d6.
- `kurs-pruef --wert`: gut (114 Schritte, 19 Fragen), einziger Hinweis wie vorher „kein Verweis auf ein Muster“. Test: die Fallen-Prüfung gegen den Plan gilt nur für Fallen ohne `tiefer`; neuer Test „Abzweigungen ab Zug 6 (ka-ital7)“ (Zahl aus human.json, Zug ≥ 6, Wert vor dem Fehler nahe 0, Strafe, Wert am Ende, Bilanz, Warnzeichen, Materialzählung, Frage mit Te1).
- Durchsicht 390x800 hell, VOLL=1: alle Bilder sichtbar, die neue Frage richtig, mit Fehlzug und Widerlegung. 11 ältere Fragen von kb haben keinen `w`-Fehlzug („kein legaler Fehlzug“ in ka-sicht: f6, f9, f46, f49, f59, f61, f64, f70, f73, f79, f82). Das ist nicht neu; ergänzt wird es, wenn der Hauptweg an der Reihe ist.
- Gate grün: 1919 bestanden, 0 Fehler, 4 übersprungen; check.mjs in Ordnung (3 alte Hinweise).
- Für KAI zum Sprechen: die beiden neuen Teile ganz.

**Reihenfolge des Baus** (je Runde zwei bis drei, als `tiefer`-Teile hinten an den Kurs, damit die Teilnummern der Kurzfassung bleiben): 1. W1 und S1 (beide: der Bauer nach d4, einmal Fehler, einmal Strafe; der Unterschied ist die Rochade und das Schach auf b4); 2. S3 und W3 (Hauptweg Zug 6 und 7); 3. S2 und W2; 4. S5 und W4 oder W5 (Hauptweg Zug 8 bis 10, ohne Zahl). Vor dem Bau jede Folge bis zum greifbaren Gewinn mit Tiefe 24 verlängern; „gewonnen“ nur, wo Material wirklich fällt.

## Stand 30.12. 10:10 (KA.6 m-bauernhebel; m-ablenkung zurückgestellt)

- **m-ablenkung nicht gebaut**, Wunsch an mu im Beiblatt: Keine der drei geht-Stellungen zeigt eine Ablenkung. Italienisch (Sg4): der Turm b6 hängt schon vorher (Dxb6 +7,2 laut Liste), und Sg4 ist ein Abzug auf der e-Linie; die Dame e4 muss weg, ob f6 sie deckt oder nicht. Caro-Kann Vorstoß (Sxb5): b5 ist zweimal angegriffen (Sc3, Lf1) und nur einmal gedeckt; nach Dxb5 nimmt Lxb5 die Dame (Zweig der Liste +13,2), es ist Zählen, nicht Ablenkung. London (Txe4): dieselbe Stellung wie m-ueberlastung „Der Bauer auf d5“ (nur Turm b8 statt d8) mit demselben Schlag; Sxc4 sofort ist sogar besser (+7,4 gegen +7,2).
- Neu `kurse/m-bauernhebel.json` (Rang 6, Stufe 1600, „Der Bauernhebel“, Gruppe Bauernstruktur) mit `.wert.json`; alle Stellungen aus `kurse/plan/muster.json` (mu: 3 geht, 2 gehtNicht), folge = Liste ohne ersten Zug.
- Teile: Der Hebel öffnet die Diagonale (Caro-Kann Vorstoß: dxc5 a6 c3, +4,7; Fehlzug c3 c4, +1,3) · Schwarz hebelt (Spanisch nach 9.g4, Schwarz am Zug: d5 exd5 Lxg4 mit Fesselung, −5,0; der Fehler war schon g4, vor d5 −4,6) · Ein Springer Unterschied (Sh6 statt Sf6: d5?? Lxd5, roter Pfeil, nur die Dame deckt d5 und darf wegen e4 nicht zurückschlagen; vorher −3,0, danach 0,0; besser Sxg4) · Zu früh gehebelt (Slawisch nach 5…e5: dxe5 Se4 Dxd5, zwei Bauern mehr, +3,9; Fehlzug Sxe5 Sc6, +1,3) · Was Schwarz vorher tut (abweichung, Slawisch vor e5: Sc6, +0,2) · Prüfliste (Kontakt, beide Schläge, offene Linie). Kurzfassung [2,3,6] (das Paar Sf6/Sh6 und die Prüfliste; mit Teil 1 dazu über drei Minuten).
- Das zweite Paar (Läufer e3/h6, fehlt oeffnung) steht nur in gehtNicht und damit in „Geht das hier?“, nicht als eigener Teil: auf h6 hängt der Läufer schon vor dem Hebel (gxh6), als Teil lehrte er eher „Figur hängt“ als „Linie fehlt“.
- `in`: e-caro-vorstoss, e-spanisch, e-slawisch (wie die Liste; alle drei im Kurs gezeigt). Kein Partiebezug (keiner belegt), keine Statistik-Tafel.
- Test: eigener Test in `tests/kurse-serie-m.test.mjs` (Paare e3/h6 und f6/h6, Le3 sieht c5 erst nach dxc5, Lf8 hinter Se7, Sf6 deckt d5, Sh6 nicht, Fesselung nach Lxg4, Slawisch: e5 greift f6 an, nach Dxd5 hängt e4, Fehlzüge c3 und Sxe5, Abweichung eine Stelle vor e5, Bilanzen).
- Durchsicht 390x800 hell, VOLL=1: alles sichtbar, Geht das hier? 5 von 5. Gate grün (1918 pass, 0 fail, 4 übersprungen; check.mjs in Ordnung).
- Für KAI zum Sprechen: m-bauernhebel ganz (neu).

## Stand 30.12. 09:50 (KA.6 m-abzug, ready d6f55aa2)

- Neu `kurse/m-abzug.json` (Rang 4, Stufe 1400, „Der Abzug“, Gruppe Doppelangriff) mit `.wert.json`; alle Stellungen aus `kurse/plan/muster.json` (mu: 3 geht, 2 gehtNicht), folge = Liste ohne ersten Zug.
- Teile: Der Springer gibt die Linie frei (Italienisch nach 4…Sh5: Sg5 g6 Lxf7+, +6,4; Fehlzug Sh4 Dxh4, −6,0) · Ein Bauer Unterschied (e3 statt e4: Sg5?? Dxg5, roter Pfeil, der Bauer e3 sperrt Lc1; vorher +0,8, danach −6,1; besser e4) · Zwei Läufer auf einer Linie (Caro-Kann Vorstoß: Sxf5 Lxe3 Sxe3, +5,7; ok Lb5+, +6,1; Fehlzug Rochade Lxd4, 0,1) · Ein Läufer Unterschied (Lg5 statt Le3: Sxf5?? Dxg5; vorher +9,5, danach −2,4; besser Lxd8) · Schwarz zieht ab (London, Schwarz am Zug nach 16.Ld3: Sxd2 Sxd2 Lxd3, −6,2; vor Ld3 ausgeglichen, Stockfish Tiefe 20 Dd1 −0,05) · Was Schwarz vorher tut (abweichung, Italienisch vor Sh5: Le7, +0,2) · Prüfliste (Linie, Zug des Steins davor, Antwort). Kurzfassung [1,2,7].
- `aus`: „Italienischer Aufbau mit Bauer e3“ (Liste: e-italienisch, aber 1.e3 e5) und „London-System mit Springer f6 und d5“ (wie in m-ueberlastung). `in`: e-italienisch, e-caro-vorstoss, e-london, e-caro-kann.
- Kein Partiebezug (keiner belegt). Keine Statistik-Tafel.
- Test: eigener Test in `tests/kurse-serie-m.test.mjs` (Paare e4/e3 und e3/g5, Dame trifft h5 erst nach dem Abzug, Lc1 deckt g5 nur mit e4, Le3 trifft c5 erst nach Sxf5, Fehlzüge Sh4 und Rochade, London: d3 danach ungedeckt, Abweichung eine Stelle vor Sh5, Bilanzen).
- `tests/ka-sicht.mjs` klickt jetzt nach jeder Stelle von „Geht das hier?“ auf „Weiter“ (seit ku f6b35311 bleibt die Stelle stehen; ohne den Klick lief der Sichttest an der zweiten Stelle in die Zeitgrenze). Durchsicht 390x800 hell, VOLL=1: 28 Bilder ok, Geht das hier? 5 von 5. Gate grün (1916 pass, 0 fail, 4 übersprungen; check.mjs in Ordnung).
- Für KAI zum Sprechen: m-abzug ganz (neu).

## Stand 30.12. 09:15 (KA.6 m-ueberlastung, ready f04e07ad)

- Neu `kurse/m-ueberlastung.json` (Rang 3, Stufe 1600, „Die Überlastung“, Gruppe Verteidiger) mit `.wert.json`; alle Stellungen aus `kurse/plan/muster.json` (mu), folge = Liste ohne ersten Zug.
- Teile: Ein Bauer, zwei Aufgaben (Italienisch, Dxg6 fxg6 Lxe6; verlockender Fehler Lxe6 Dxg5, danach nur +1,75) · Der Bauer auf d5 (London, Td8 war der Fehler, richtig Tc4 nach c7; Txe4 dxe4 Sxc4, +7,2; ok Sxc4, ebenso gut; Fehler Dxe4 dxe4, −2,8) · Ein Springer Unterschied (f4 statt e5: Txe4?? dxe4, roter Pfeil; vorher +0,1, danach −4,3; besser Sh5) · Der Turm auf a8 (Slawisch, Lxa5; nimmt der Turm a8 den Läufer, setzt Txc8 matt; Schwarz tauscht Sxg3 hxg3, +7,5; Fehler Lb6: Schwarz tauscht Springer und Türme auf c3, dann Sb3, 0,0) · Dein Läufer hat zwei Aufgaben (Caro-Kann, Schwarz am Zug: Txa5 Lxa5 exd4, verbundene Freibauern, −8,1) · Ein Turm Unterschied (Tf5 statt Tf1: Txa5?? Txe5+ Kf7 Lxa5, Zwischenschach; vorher −8,0, danach 0,0; besser exd4) · Was Schwarz vorher tut (abweichung, vor Td8: Turm c4 nach c7 zurück, 0,0, Stockfish Tiefe 22) · Prüfliste (Aufgaben, Angriff, Antworten). Kurzfassung [2,3,8].
- Txa5 im Caro-Paar trägt `??`, nicht `?`: kurs-pruef verlangt ab 14 Prozentpunkten Gewinnverlust `??` (hier 45, vom Gewinn zum Remis).
- `aus` der beiden London-Stellungen ist im Kurs „London-System mit Springer f6 und d5“: die Zugfolge 1.d4 Sf6 2.Lf4 d5 trifft die Kernstellung von e-london (1.d4 d5 2.Lf4, Schwarz am Zug) nicht, kurs-pruef meldete es als Lesehinweis. `in`: e-italienisch, e-london, e-slawisch, e-caro-kann.
- Kein Partiebezug (keiner belegt). Keine Statistik-Tafel.
- Test: `tests/kurse-serie-m.test.mjs` eigener Test (Paare e5/f4 und f1/f5, Bauer d5 deckt c4 und e4, Txa5 Txc8 matt, Zwischenschach nur mit Tf5, Abweichung eine Stelle vor Td8, Bilanzen mit Vorzeichen, ok Sxc4).
- Durchsicht 390x800 hell, VOLL=1: 34 Bilder ok (Fragen richtig und mit Fehlzug, Prüfliste, Geht das hier? 6 von 6). Gate grün (1912 pass, 0 fail, 4 übersprungen; check.mjs in Ordnung).
- Für KAI zum Sprechen: m-ueberlastung ganz (neu).

## Stand 30.12. 08:52 (KA.6 m-f7-f2, ready ac827ab0)

- Neu `kurse/m-f7-f2.json` (Rang 11, Stufe 1400, „Der schwache Punkt f7“) mit `.wert.json`; alle Stellungen aus `kurse/plan/muster.json` (mu), folge = Liste ohne ersten Zug.
- Teile: Nur der König deckt f7 (Läuferspiel, Dxf7 matt; verlockender Fehler Dxe5+ Sxe5) · Ein Springer Unterschied (h6 statt f6: Dxf7+?? Sxf7, roter Pfeil, Bilanz: vorher +0,2, danach −9,8; besser Sc3) · Der Springer auf f7 (Zweispringer nach h6?, Sxf7 De7 Sxh8, +6,7; h6 war der Fehler, richtig vorher d5) · Ein Läufer Unterschied (b5 statt c4: Sxf7?? Kxf7; schon vorher −0,4, danach −5,2; besser Sf3) · Schach auf f7 (Philidor/Légal: Lxf7+ Ke7 Sd5 matt; Lxd1 war der Fehler, nach dxe5 Dxg4 steht Weiß etwa +2,5, Stockfish Tiefe 22) · Was Schwarz vorher tut (abweichung, 4…d5 sperrt c4–f7, Wert +0,1) · Prüfliste (Deckung, Stütze, Ziel). Kurzfassung [1,2,7].
- `aus` des Gegenbeispiels f7-zweispringer-bb5 ist im Kurs `e-spanisch` (Zugfolge e4 e5 Sf3 Sc6 Lb5), in der Liste von mu steht `e-italienisch` (Wunsch an mu im Beiblatt). `in`: e-laeuferspiel, e-italienisch, e-philidor (e-russisch weggelassen, der Kurs zeigt keine Stellung daraus).
- Kein Partiebezug: Légals Matt ohne gesicherte Quelle, daher ohne Namen.
- Test: `tests/kurse-serie-m.test.mjs` LISTE + eigener Test (Paare f6/h6 und c4/b5, Deckung/Stütze am Brett, Légal einziger Zug Ke7 und matt, Abweichung eine Stelle vor h6 und Diagonale gesperrt, Bilanzen mit Vorzeichen).
- Durchsicht 390x800 hell, VOLL=1: 33 Bilder ok, alles sichtbar. Gate grün (1904 pass, 0 fail; check.mjs in Ordnung).
- Für KAI zum Sprechen: m-f7-f2 ganz (neu).

## Stand 30.12. 08:29 (KA.6 m-zugzwang nach ka-weiter6, ready)

Neuer Musterkurs `kurse/m-zugzwang.json` (Stufe 2000, Rang 31 wie die Liste), Stellungen und Rechnung nur aus `kurse/plan/muster.json` (mu): drei `geht` (Slawisch, Caro-Kann, Spanisch), zwei `gehtNicht`.
Jeder gezeigte Zug, jede Alternative (ok) und jeder Fehlzug (w) samt Antwort mit der Lichess-Tablebase nachgeprüft (Cache unter TB_ABLAGE/roh); die Stockfish-Werte in `m-zugzwang.wert.json` widersprechen ihr an keiner der 40 Stellungen.
- Teile: „Aussetzen verboten“ (nur der König nach f5 gewinnt; Aussetzen wäre remis), „Ein Stein Unterschied“ (König e8 statt f7: Kf5?? Kf7, Bilanz), „Den Weg versperren“ (Frage: König nach f6, ok e6), „Kein Bauernzug mehr“ (zwei Fragen: d8 mit ok b7/b8, w b4; dann c8 mit ok e8, w e7 → Kc7 remis und w b4 → axb4), „Ein Bauer Unterschied“ (Bauer a6 statt a5: Kd8?? a5, besser b4), „Zurück ist auch ein Zug“ (Spanisch: c4 mit ok e4/e5, w c3; zurück nach d4), Abweichung „Was Schwarz vorher tut“ (König f7 statt e7: dasselbe Bild e5/e7, nur mit Weiß am Zug, remis), „Die Prüfliste“ (aussetzen, jeder Zug, Wartezüge).
- Fragen: jeder Gewinnzug der Tablebase ist `m` oder `ok`, nie ein Fehlzug (Test).
- Kein Haken und keine Partie: nichts Belegtes zur Hand, darum weggelassen. kurzfassung [1,2,8].
- `kurs-pruef m-zugzwang`: gut (38 Schritte, 6 Fragen; `kurs-pruef alle`: kein Satzanfang kursübergreifend doppelt), einziger Hinweis: Merkspruch fehlt (Integrator). Durchsicht 390×800 hell: 48 Bilder ok (jede Frage richtig, mit Fehlzug, Widerlegung; Prüfliste; „Geht das hier?“ 5 von 5), Bilder unter ~/.local/share/schachcoach/kurse/sicht/ka/m-zugzwang-*.
- Test `tests/kurse-serie-m.test.mjs`: fehlt der Merkspruch, ist genau dieser Hinweis erlaubt (prüft wieder voll, sobald er eingetragen ist); `besser` darf eine der Varianten der Liste sein (zugzwang-caro-kann-reserve: b4 544 ist die dritte Variante hinter Kb7 545); neuer Test m-zugzwang (Aussetzen = remis laut Liste, Paare e8/f7 und a5/a6, Verteidiger, Gewinnzüge nie als Fehler).
- Gate (nach Rebase auf main b43bbaad): `node --test tests/*.test.mjs` 1899 ok, 0 rot; `node tools/check.mjs` in Ordnung.

## Stand 30.12. 07:25 (ka-grund1: Berichtigung m-grundreihe)

- **(1) Raten vor der Auflösung:** „Ein Stein Unterschied“ beginnt mit „… Geht der Schlag auf c8 auch hier?“, erst dann der Schlag und die Widerlegung. Neuer kleiner Teil „Den Springer fangen“ direkt danach (dieselbe fen): Frage „Die Dame auf a8 deckt c8. Welche schwarze Figur kannst du stattdessen fangen?“, Antwort f3 (Karte), verlockender Fehler Rxc8+ mit Qxc8. „Die zweite Reihe“: neuer Schritt „Vor deinem König sind drei Felder frei: f2, g2 und h2. Steht er damit sicher?“ (Felder markiert), danach „Nein. Der schwarze Turm auf c2 …“. „Ein Bauer Unterschied“: „… Geht das Damenopfer auch hier?“ vor dem Opfer. Als echte Zugfrage geht das in beiden Drache-Teilen nicht: Schwarz ist am Zug (kurs-pruef verlangt Fragen für die Seite des Kurses), und nach dem Schach ist Kh2 der einzige legale Zug.
- **(2) f3:** Stockfish Tiefe 20, MultiPV 5: f3 +4,41, alle anderen höchstens +0,61. Nach f3 hat der Springer e4 sieben Felder (c3, c5, d2, d6, f2, g3, g5), jedes gedeckt (Db2/Tc1, d4, Db2, Lf4, Kg1/Db2, h2/Lf4, Lf4), mit chess.js nachgezählt; markiert im neuen Teil. Beste Gegenwehr laut Stockfish g5 Le5 bzw. erst Txc1, Springer bleibt verloren (+4,7 in wert.json).
- **(3) „??“ bleibt:** kurs-pruef misst den Verlust in Gewinnchance: Rxc8+ kostet 32,5 Punkte (von +4,5 auf etwa 0); „?“ ist dort nur bis 18 erlaubt, mit „?“ ist das Gate rot. Der Text sagt weiter nur „Statt Matt hast du nur die Türme getauscht“, nichts von Verlust.
- **(4) geprüft:** Nach Rxd8+ ist Rxd8 der einzige legale Zug (chess.js), „Einen anderen Zug hat er nicht“ bleibt.
- **Für KAI zum Nachsprechen (m-grundreihe, alt → neu):**
  - Ein Stein Unterschied, Satz 1: „Dieselbe Stellung, nur steht die schwarze Dame auf a8 statt auf b6. Von dort sieht sie das Feld c8.“ → „Fast dieselbe Stellung, nur steht die schwarze Dame auf a8 statt auf b6. Geht der Schlag auf c8 auch hier?“
  - Ein Stein Unterschied, Schluss: „… Besser zieht der Bauer nach f3 und greift den Springer e4 an.“ → „… Besser gewinnt Weiß hier eine Figur.“
  - neu: ganzer Teil „Den Springer fangen“ (Frage, Antwort, Tipp, Fehler- und sonst-Text, zwei Sätze danach).
  - Die zweite Reihe, Satz 1: „… Vor deinem König sind die Felder f2, g2 und h2 frei.“ → „Jetzt geht es um deinen eigenen König. Beschleunigter Drache, Schwarz ist am Zug.“; neu „Vor deinem König sind drei Felder frei: f2, g2 und h2. Steht er damit sicher?“; „Doch der schwarze Turm auf c2 …“ → „Nein. Der schwarze Turm auf c2 beherrscht die ganze zweite Reihe.“
  - Ein Bauer Unterschied, Satz 1: „Dieselbe Stellung, nur … statt auf g3. Er versperrt dem Turm c2 den Weg nach h2.“ → „Fast dieselbe Stellung, nur steht dein Bauer noch auf g2 statt auf g3. Geht das Damenopfer auch hier?“
- kurzfassung [1,2,3,8] (Prüfliste ist jetzt Teil 8), hochkant 169 s. Durchsicht 390×800 hell: alles sichtbar, Frage f3 richtig und mit Rxc8+.
- **Gate:** `node --test tests/*.test.mjs` 1892 von 1892 grün, `node tools/check.mjs` grün; kurs-pruef m-grundreihe „gut“ (38 Schritte, 4 Fragen).

## Stand 30.12. 07:05 (KA.6 m-grundreihe, ready 7781c771)

- **Kurs `m-grundreihe`** (neu: kurse/m-grundreihe.json, .wert.json; 7 Teile, 34 Schritte, 3 Fragen). Stellungen nur aus kurse/plan/muster.json: Caro-Vorstoß (Turm schlägt auf d8, Dame setzt matt), Slawisch (Dame und Springer stellen sich dazwischen, Matt in drei), Paar Dame b6/a8 (fehlt zugang, Rxc8+ tauscht nur, besser f3, +4,55 → +0,19), Verteidigerteil (art abweichung, Stellung vor 20…Sdf6 aus s: 20…Txc1+ hält etwa 0,0; h6 verliert dort −7,8, Stockfish Tiefe 20), „Die zweite Reihe“ (Drache, Schwarz opfert auf d1, Turm c2 beherrscht f2, g2, h2), neues Paar von mu (aa1650cc) Bauer g3/g2: geprüft als reine Steinversetzung (nur g2/g3 verschieden; mit g2 flieht der König nach h2, Schwarz hat die Dame für einen Turm gegeben, +10,75), Prüfliste (Fluchtfeld, Wächter zählen, Dazwischenstellen). grundreihe-drache-zweite-rb3 nicht verwendet (steht nicht mehr in der Liste). Kein Partiebezug: keine belegte Szene gefunden, darum weggelassen.
- **Bedingungen:** luft (f g2 h2, Gegenbeispiel Drache g2), zugang (f a8 c8, Gegenbeispiel Slawisch Dame a8). Nur Felder, keine Pfeile (Pfeile in „Geht das hier?“ immer grün).
- **Fragen:** Turm schlägt auf d8 (Caro), Turm schlägt auf c8 mit verlockendem Fehler h3 (Widerlegung: Dame nach d8 deckt die Grundreihe, +1,71 statt Matt), Turm schlägt auch die Dame auf d8. kurzfassung [1,2,3,7], hochkant 171 s.
- **Test:** tests/kurse-serie-m.test.mjs rechnet die Listenwerte jetzt aus Sicht der Seite am Zug (Matt und Schwarz am Zug); Gegenbeispiel: Musterzug unter +2 und Spitzenzug (= besser) mindestens 1,5 Bauern besser. Neuer Test m-grundreihe (beide Paare, Turm c2 und Feld h2, Verteidiger, h3 zu spät). tests/ka-sicht.mjs: Fehlzug h3 für Fragen mit Rxd8+.
- **Durchsicht:** KURS=m-grundreihe GROESSEN=390x800 SCHEMA=light VOLL=1 node tests/ka-sicht.mjs: alles sichtbar (Bilder in /tmp/ka/sicht, nicht aufgehoben).
- **Für KAI zum Ton:** m-grundreihe ganz (neu).
- **Gate:** `node --test tests/*.test.mjs` 1882 von 1882 grün, `node tools/check.mjs` grün; kurs-pruef m-grundreihe „gut“.

## Stand 30.12. 06:30 (n-quadrat nach ka-gegenA2 und ka-quadrat3 (1), ready)

- **ka-gegenA2 zu n-quadrat:** (1) Bauer auf a7: „… ist auf der letzten Reihe“. (2) „Am Rand neben deinem König“ stand schon nicht mehr im Kurs. (3) Bis zum Matt, erster Schritt: an die eine Damenbewegung angepasst, Felder b1, c2, d3, e8 markiert. (4) sonst der Umwandlungsfrage mit „braucht drei Züge, bis er neben dem Bauern steht“ (e3 → d4 → c5 → b6). (5) „Es bleibt remis.“ steht jetzt nur noch zweimal wörtlich (Kb1 und Läufer).
- **ka-quadrat3 (1):** neuer Teil „Vom Ausgangsfeld“ (art abweichung, eigene fen 8/8/8/6k1/8/8/P7/K7 w): Quadrat a3 bis f8 markiert, König auf g5 steht in a2–g8, aber nicht in a3–f8. Tablebase (TB_ABLAGE/zusatz/n-quadrat.json, 3 Abfragen mit flock): nur a4 gewinnt, a3 ist remis (König nach f4). Drei neue Werte in n-quadrat.wert.json. Satz dazu in „Was du mitnimmst“. kurzfassung [1,2,3,5] (Szene nicht im Kurzfilm).
- **Test:** tests/kurse-serie-a.test.mjs liest jetzt auch TB_ABLAGE/zusatz (wie Serie B), die Quadratregel zählt beim Bauern auf der Grundreihe ab dem Feld vor ihm, neuer Test für die Szene (nur a4 gewinnt, a3 remis, markierte Felder genau a3 bis f8, Doppelschritt am Brett).
- **Für KAI zum Nachsprechen (n-quadrat, alt → neu):**
  - „Noch ein Schritt, und der Bauer steht vor dem Ziel.“ → „Noch ein Schritt, und der Bauer ist auf der letzten Reihe.“
  - sonst Frage 1: „Damit verlierst du das entscheidende Tempo. Schwarz tritt ins Quadrat, und es bleibt remis.“ → „… Schwarz tritt ins Quadrat und stellt sich dem Bauern in den Weg. Gewinnen kannst du dann nicht mehr.“
  - w Springer: „Ein Springer allein kann nicht matt setzen. Es bleibt remis.“ → „Mit einem Springer allein gibt es kein Matt. Der ganze Lauf des Bauern war umsonst.“
  - sonst Frage 2: „Das gewinnt noch, denn der Bauer läuft dir nicht weg. …“ → „Das gewinnt noch: Der schwarze König braucht drei Züge, bis er neben dem Bauern steht. Aber jetzt ist der Moment für die Dame.“
  - Bis zum Matt: „Dein König kommt heran, und die Dame treibt …“ → „Dein König kommt über b1 und c2 nach d3 heran. Erst dann greift die Dame ein und gibt von e8 aus Schach.“
  - neu: ganzer Teil „Vom Ausgangsfeld“ (sechs Sätze) und der letzte Satz von „Was du mitnimmst“.
- **Gate:** `node --test tests/*.test.mjs` 1865 von 1865 grün, `node tools/check.mjs` grün; kurs-pruef n-quadrat „gut“ (25 Schritte, 2 Fragen).

## Stand 30.12. 06:00 (ka-gabel1, ka-gabel2: Berichtigung n-opposition und m-gabel, ready)

- **n-opposition (ka-gabel2, ka-gegenA2):** Der falsche Satz ist weg. Frage 1, t: „König nach d4, zur Seite statt zurück. Schwarz kann sich dir wieder gegenüberstellen, aber du hast noch den Wartezug des Bauern, und der holt dir die Opposition.“ Den Vorschlag „steht dir weiter gegenüber“ habe ich nicht übernommen: Nach dem König auf d4 stehen die Könige auf d4 und e6, also nicht gegenüber. Kein Satz nennt mehr „Film“ (grep über alle Kurse). Dazu aus ka-gegenA2: (a) ok e3 ohne Film, (b) sonst in Teil 2 neutral, (c) w e6 gekürzt, (d) „Patt, oder dein Bauer fällt“.
- **Für KAI zum Nachsprechen, n-opposition (alt → neu):**
  - Frage 1, t: „… Damit gibst du die Opposition kurz her …“ → „… Schwarz kann sich dir wieder gegenüberstellen, aber du hast noch den Wartezug des Bauern, und der holt dir die Opposition.“
  - Frage 1, ok e3, zweiter Satz: „Der Film nimmt einen Umweg über d4 …“ → „Mit dem König nach d4 siehst du aber, wie du die Opposition holst.“
  - Frage 2, sonst: „… Schwarz nimmt die Opposition, und es bleibt remis.“ → „Das gibt den Sieg her. Dein König weicht, Schwarz stellt sich vor deinen Bauern, und es bleibt remis.“
  - Frage 3, w e6: „Zu früh. Schwarz geht nach f8. Schiebst du …“ → „Zu früh. Schwarz geht nach f8, und nach deinem Schach auf e7 kehrt er nach e8 zurück. Jetzt wird es Patt, oder dein Bauer fällt.“
  - Teil 3, letzter Schritt: „… denn dann rettet ihn ein Patt.“ → „Er hofft auf einen voreiligen Bauernzug: Dann wird es Patt, oder dein Bauer fällt.“
- **m-gabel (ka-gabel1), umgesetzt:** (2) aus „London-System mit Springer c3“ statt e-london; `in` behält e-london, denn dort droht die Springergabel auf c2 (e-london Zeile 79). (3) „Fast dieselbe Stellung: …“, Frage „ohne Schutz“, w Da4+ mit Grund („… greift damit deine Dame an. Sie muss zurück.“). (4) Titel „Der Springer gabelt“ und „Die Dame gabelt“. (5) beide Stilsätze. (7) kurzfassung [1,2,7] mit der Prüfliste, 130 s hochkant, endet mit dem Merkspruch.
- **m-gabel, Punkt 1 NICHT wie verlangt umgesetzt, weil das Vorzeichen falsch gelesen wurde.** Stockfish Tiefe 22, 4 Fäden, MultiPV 4 (UCI-Werte gelten für die Seite am Zug):
  - Vor dem Sprung, Weiß am Zug (`r1bqkb1r/pp2pppp/2n2n2/2pp4/3P1B2/2N1P3/PPP2PPP/R2QKBNR w KQkq - 3 5`): Sb5 **+1,69** ist der beste Zug (h3 −0,10, Sf3 −0,12).
  - Nach dem Sprung, Schwarz am Zug (`r1bqkb1r/pp2pppp/2n2n2/1Npp4/3P1B2/4P3/PPP2PPP/R2QKBNR b KQkq - 4 5`): e5 **−202 aus Sicht von Schwarz**, also etwa +2,0 für Weiß (e5 dxe5 a6 …); Da5+ −304, cxd4 −330.
  - Nach 5…e5, Weiß am Zug: dxe5 +1,82 (dxe5 Da5+ Dd2 Dxd2+ Kxd2 Se4+), Lxe5 +1,77.
  - Der Sprung nach b5 ist also kein Wagnis, sondern der stärkste Zug. Richtig an ka-gabel1: a6 ist der Fehler von Schwarz (danach etwa +7), e5 die bessere Verteidigung. Der Kurs sagt jetzt in Teil 1 genau das, ohne Zahl: „Der Bauernzug nach a6 war der Fehler von Schwarz. Mit dem Bauern nach e5 hätte er die Linie deines Läufers nach c7 gesperrt.“ Einen eigenen Teil mit e5 habe ich deshalb nicht angelegt.
- **m-gabel, Punkt 6 (Bauerngabel) entfällt vorerst:** `kurse/plan/muster.json` hat zur Gabel nur die fünf Stellen gabel-italienisch, -london, -damengambit, -london-d6, -damengambit-d4, keine Bauerngabel und kein „Erst vorbereiten“. Wunsch an mu unter wiring. Punkt 8 (Partie) ohne Beleg weggelassen.
- **Für KAI zum Nachsprechen, m-gabel (alt → neu):** Teil 1 letzter Satz „… Der Springer ist die liebste Gabelfigur …“ → „Laut Stockfish steht Weiß jetzt rund sieben Bauern besser. Der Springer gabelt am häufigsten, denn seinen Angriff kann kein Stein verstellen.“; neu davor „Der Bauernzug nach a6 war der Fehler von Schwarz. Mit dem Bauern nach e5 hätte er die Linie deines Läufers nach c7 gesperrt.“; Teil 4 erster Satz „Ein Feld anders: …“ → „Fast dieselbe Stellung: Der schwarze Springer steht auf d4 statt auf b4.“; Frage Teil 4 „… allein in deiner Hälfte …“ → „… ohne Schutz in deiner Hälfte …“; w Da4+ in Teil 4 (neuer Schluss „… und greift damit deine Dame an. Sie muss zurück.“); Teil 5 zweiter Satz „Ehrlich gesagt war …“ → „Ehrlich gerechnet war …“. m-gabel braucht ohnehin ganz Ton.
- **Gate:** `node --test tests/*.test.mjs` 1847 von 1847 grün, `node tools/check.mjs` grün (drei alte Hinweise), kurs-pruef m-gabel und n-opposition „gut“.

## Stand 30.12. (KA.6 m-gabel, ready)

- **m-gabel** (`kurse/m-gabel.json`, Stufe 1400, Rang 1 wie die Liste von mu, 30 Schritte, 4 Fragen mit Karte; `kurse/m-gabel.wert.json` 22 Stellungen, Stockfish 3 s). Alle fünf Stellen der Liste (Stand mu 6644dad9, nach der Gegenlesung ka-mugegen1): geht London (Springer nach c7), angenommenes Damengambit (Damenschach von a4 gegen Springer b4), Italienisch (Springer schlägt f7); gehtNicht London gegen d6 (fehlt sicherheit, besser Sa3) und Damengambit mit Springer d4 (fehlt ziele, besser Dxd4). Folgen sind die Rechnung der Liste, nach dem Motivgewinn beendet.
- **Aufbau:** Schach und Turm (London, Frage) → Ein Bauer Unterschied (d6 statt d5 verstellt den Läufer, Sc7+?? Dxc7 mit rotem Pfeil, Bilanz rund −1 → −7) → Schach und Springer (Frage) → Ein Ziel ist zu wenig (Frage Dxd4, verlockender Fehler Da4+ mit Widerlegung b5 Dd1; nirgends „nur den König“) → Die gefangene Dame (Italienisch, Frage, verlockender Fehler Lxf7+ mit Widerlegung Kf8 Lxg8 Kxg8, +0,05) → Nebenteil „Was Schwarz besser tut“ → Die Prüfliste (drei Punkte: Ziele, Zeit, Feld; danach „Geht das hier?“ mit allen fünf Stellen).
- **Italienisch ehrlich:** Nach 4.Sg5 gewinnt Lxg5 eine Figur (Stockfish Tiefe 22: −7,0). Der Kurs sagt, dass der Sprung nach g5 ein Fehler war, und zeigt Lxg5 als Verteidigung („nimmt dir die Gabel vorher weg“). Wunsch an mu unter wiring: eine Italienisch-Gabel aus einer gesunden Folge.
- **aus:** „Angenommenes Damengambit“ (1.d4 d5 2.c4 dxc4) statt „Damengambit“; „London-System gegen d6“ statt e-london (kurs-pruef meldete sonst „aus passt nicht zu s“). `in`: e-london, e-italienisch, e-caro-kann. Kein Haken: in mu und im Repo keine belegte Quelle, also weggelassen.
- **Nach der eigenen Gegenprüfung:** (a) gehtNicht Damengambit d4, warum: „Das Damenschach von a4 greift den Springer auf d4 nicht an. Außer dem König trifft die Dame nur Bauern, kein zweites lohnendes Ziel. …“ (trifft auch a7 und c4, ka-mugegen1 (2)); Schlusssatz „Mit nur einem lohnenden Ziel …“. (b) Marken der Bedingungen ohne Pfeile (in „Geht das hier?“ immer grün, sonst grüner Pfeil f4–c7 auf dem d6-Brett): ziele Feld d4, sicherheit Felder d6 und c7; am Brett nachgesehen.
- **Test** `tests/kurse-serie-m.test.mjs` (gilt für m-gabel, m-grundreihe, m-zugzwang, m-ueberlastung, sobald vorhanden): Stellen, Folgen, fehlt/besser und Vorzeichen wie die Liste; reines Paar (genau ein Stein versetzt) als Hauptteil mit rotem Pfeil und Bilanz; Verteidiger-Nebenteil; Prüfliste am Schluss; gemischte Übung; keine Zugschrift, kein Feld–Feld-Strich; regeln() leer; Kurzfassung ≤ 180 s.
- **n-quadrat (ka-ready2):** „Schwarz geht zurück nach e3. Am Rand neben deinem König wäre er noch schneller matt.“ → „Schwarz geht zurück nach e3. Den Bauern hält er nicht mehr auf.“ (für KAI zum Nachsprechen, nur der zweite Satz).
- **Durchsicht am Brett** (390×800 hell, `KURS=m-gabel VOLL=1 node tests/ka-sicht.mjs`): 34 Bilder, jede Frage richtig und falsch, Prüfliste, alle fünf Stellen der Übung, keine Fehler. `tests/ka-sicht.mjs` kennt jetzt Fehlzüge für Sc7+ (Sa3) und Da4+ (a3). Bilder unter `~/.local/share/schachcoach/kurse/sicht/ka/`.
- **Gate:** `node --test tests/*.test.mjs` 1817 von 1817 grün, `node tools/check.mjs` grün (drei alte Hinweise), `kurs-pruef alle` ohne Fehler und ohne Satzanfang-Hinweis.

## Stand 30.12. (KA.5 n-quadrat, ka-gegenA1, ka-schluessel1; ready mit beiden Endspielen)

- **n-quadrat** (`kurse/n-quadrat.json`, Stufe 1400, Rang 3, 18 Schritte, 2 Fragen; `kurse/n-quadrat.wert.json` 27 Stellungen, alle aus der Ablage `serie/n-quadrat.json`, kein Stockfish). Lehrweg genau die Folge von KN.6 (a5 … a8=D), „Bis zum Matt“ (1600) genau `bisMatt` bis Dg1#, dann ein Schlusssatz; alle Züge T.
- **Haken** aus der Tablebase: Dein König steht in der Ecke, und bis zur neuen Dame ziehst du ihn kein einziges Mal. Titel und Tipps aus `endspiele.js` („Zähl die Schritte“, „Lauf sofort los“) aufgenommen. Das Quadrat steht am Brett: 25 Felder vor dem ersten Zug, dann 16, 9 und 4.
- **Fragen:** (1) Start: nur a5 gewinnt; Kb1? mit der Widerlegung der Liste (Schwarz tritt nach e4 ins Quadrat), sonst-Text mit Warum. (2) Vor der Umwandlung: Dame; Turm gewinnt auch (länger), Läufer und Springer remis. „Worauf hofft Schwarz? Dass du zuerst deinen König holst.“
- **Sachtest** in `tests/kurse-serie-a.test.mjs`: In jeder Stellung der Ablage mit Schwarz am Zug und Bauer hält genau der Königszug remis, der ins Quadrat führt (15 Stellungen, ohne Ausnahme); nach König nach b1 sind es genau e4 und e5.
- **muster:** Die Liste nennt `m-freibauer`; den Kurs gibt es auf main nicht, deshalb kein Verweis (Regel aus ka-schluessel1).
- **kurzfassung** [1,2,3,4] = ganzer Kern, 140 s hochkant (endet mit der Dame, die Pointe des Rennens).
- **ka-gegenA1 (n-opposition):** alle MUSS-Punkte und die KANN-Punkte 4 bis 8 umgesetzt. König nach d4 ist als Umweg gerahmt („gibst die Opposition kurz her und holst sie mit dem Wartezug zurück“), e3 heißt „so geht es am schnellsten“, Frage „Welcher Zug verschenkt hier nichts?“, Patt-Falle in drei Sätzen, Zusammenfassung mit „Opposition“, sonst-Texte mit Warum, kein „Tablebase“ im Sprechtext. Punkt 9 nur teilweise: KA.5 erlaubt in „Bis zum Matt“ höchstens drei Sätze, darum zwei Schritte (Abzugsschach, dann Matt) statt je vier Züge ein Satz. Kern quer jetzt 177 s.
- **ka-schluessel1:** `m-zugzwang` aus n-schluesselfelder und n-opposition entfernt. Geänderte Sätze (für KAI zum Nachsprechen), Anfang alt → neu:
  - n-schluesselfelder: „Nach f3. Kommt Schwarz nach e5, stellst du dich mit Ke3 …“ → „… mit dem König auf e3 …“; „Naheliegend, aber Schwarz stellt sich mit Ke5 …“ → „… mit dem König auf e5 …“; „Der Bauernzug kommt zu früh. … mit Ke4 direkt vor deinen Bauern“ → „… auf e4, direkt vor deinen Bauern“; „Ke3! Die Könige stehen sich gegenüber …“ → „König nach e3! …“; „… und Schwarz besetzt mit Ke6 selbst eines davon“ → „… mit dem König auf e6 …“; „Der kleine Bauernzug lässt deinen König, wo er ist. … mit Kf5 gegenüber“ → „… mit dem König auf f5 …“; „Schwarz versucht es noch einmal. Mit Ke4 stellst du dich …“ → „… Mit dem König auf e4 …“; „Zwei Felder sind zu viel. Nach Kf7 steht Schwarz dir gegenüber“ → „Geht der schwarze König nach f7, steht er dir gegenüber“; „… Mit e3–e4 hast du später einen Wartezug“ → „Mit dem Schritt von e3 nach e4 …“.
  - n-lucena: „Zurück zu dem Moment nach Td4.“ → „Zurück zu dem Moment, als dein Turm nach d4 ging.“; „… wählt aber Tf2.“ → „… zieht aber den Turm nach f2.“; „… droht weiter Ta8.“ → „… droht weiter, nach a8 zu gehen.“; **zusätzlich** (von kurs-pruef gemeldet, nicht in der Liste des Integrators): „… ein falscher Königszug wie Kc5 …“ → „… wie der nach c5 …“ (ok-Text zu Kc7 in Frage 2).
  - Strich zwischen Feldern sonst nur noch in m-griechisches-geschenk („b1–h7“, Zeile 56); diese Runde nicht geändert.
- **Durchsicht am Brett** (390×800 hell, `tests/ka-sicht.mjs`, jetzt auch mit Umwandlung über den Auswahldialog): n-quadrat 14 Bilder, n-opposition 19 Bilder, jede Frage richtig und mit dem Fehlzug, keine Seitenfehler. Bilder unter `~/.local/share/schachcoach/kurse/sicht/ka/`.
- **Gate:** `node --test tests/*.test.mjs` 1803 von 1803 grün, `node tools/check.mjs` grün (drei alte Hinweise), `kurs-pruef alle` ohne Satzanfang-Hinweis.

## Stand 30.12. (KA.5 n-opposition, noch nicht ready: ready nach n-quadrat)

- **Kurs:** `kurse/n-opposition.json` (Stufe 1400, Rang 1, 21 Schritte, 3 Fragen, `stand` entwurf im Index durch den Integrator) mit `kurse/n-opposition.wert.json` (47 Stellungen, alle aus der Ablage `~/.local/share/schachcoach/kurse/tb/serie/n-opposition.json`, auf Weiß umgerechnet; kein Stockfish nötig).
- **Lehrweg:** genau die Folge von KN.6 (Kd4 Kd6 e3 … e8=D), dann „Bis zum Matt“ (tiefer, 1600) genau `bisMatt` bis Db1#, danach ein Schlusssatz. Alle Züge tragen T, auch nach der Umwandlung: Die Ablage reicht bis zum Matt.
- **Fragen an den drei Fehlerstellen der Liste:** (1) Start, du bist am Zug („obwohl das hier eigentlich schadet“): König nach d4; e3 (nach der Tablebase am schnellsten) und Kf4 gelten als richtig, Kd3? mit Widerlegung Kd5. (2) Nach Kd4 Kd6: der Wartezug e3 (Tipp wörtlich aus endspiele.js), Ke4 gilt auch, e4? mit Widerlegung Ke6. (3) Bauer e5, König e8: nur König nach e6 gewinnt; e6? mit Widerlegung Kf8 und dem Patt nach e7+ Ke8 Ke6.
- **Haken:** ohne Fremdquelle, aus der Tablebase: Du bist am Zug, obwohl das in der Opposition schlecht ist, und gewinnst trotzdem, weil der Bauer warten kann. „Worauf hofft der Verteidiger“: auf den voreiligen Bauernzug und das Patt.
- **kurzfassung** [1,2,4,5]: 134 s hochkant; Kern quer 172 s.
- **Test:** `tests/kurse-serie-a.test.mjs` prüft jeden vorhandenen Kurs der Paket-A-Liste gegen KN.6 (Lehrweg = folge, Bis zum Matt = bisMatt, Schlusssatz, Baum der Ablage, Werte und Fragen gegen die Tablebase, T-Herkunft, keine Zugschrift in gesprochenen Sätzen, jede Frage nur einmal über alle Endspielkurse). Tablebase-Teile werden übersprungen, wenn die Ablage fehlt.
- **Durchsicht am Brett** (390×800 hell, `KURS=n-opposition GROESSEN=390x800 SCHEMA=light node tests/ka-sicht.mjs`): 19 Bilder, jede Frage richtig und mit dem verlockenden Fehler samt Widerlegung, alles sichtbar, keine Seitenfehler. Bilder: `~/.local/share/schachcoach/kurse/sicht/ka/n-opposition-390x800-light-*.png`.
- **Gate:** `node --test tests/*.test.mjs` 1784 von 1784 grün (im ersten Lauf fiel einmal `tests/kg-warnung.test.mjs` mit „langsamste Warnung 3529 ms“, Zeitgrenze unter Last; allein und im zweiten vollen Lauf grün). `node tools/check.mjs` grün (drei alte Hinweise). `kurs-pruef alle` gut, auch die Satzanfänge über alle Kurse.
- **ka-film1:** Im Musterkurs zeigt der Schritt „Gegen die Dame auf h7 und h8 …“ jetzt die Felder h7 und h8.

## Stand 30.12. (KA.3 Durchsicht am Brett, Musterkurs dunkel und hell, Prüfliste und Übung)

Nach ka-serie1 (03:31) hat der Integrator e-london, die drei Endspiele und den Musterkurs (hell) bei allen drei Größen schon durchgespielt. Von ka kam noch der Musterkurs im dunklen Schema dazu, dazu die Prüfliste und die Übung „Geht das hier?“ in beiden Schemata.

- **Werkzeug:** `tests/ka-sicht.mjs` (nicht im Gate; Server `python3 -m http.server 8997 --bind 127.0.0.1`, dann `node tests/ka-sicht.mjs`, `SCHEMA=light` für hell). Jede Breite und jedes Schema bekommt einen frischen Besuch über `#kurs=m-griechisches-geschenk&zug=<nr>`. Gemessen wird wie in `tests/kurse-sicht.mjs`: Brett ganz im Bild, letzte Blase sichtbar, alle Knöpfe im Bild, kein waagrechtes Scrollen. `Math.random` ist 0, damit die Reihenfolge der Übung feststeht.
- **Fragen:** Alle drei Fragen (Bild 3 Läufer schlägt h7, Bild 5 Springer nach g5, Bild 26 h4) wurden je einmal richtig beantwortet und einmal falsch. Bei Bild 26 war der falsche Zug der verlockende Fehler Lxh7+: Der Grund steht als rote Blase da, danach zeigt das Brett die Widerlegung Kxh7 Sg5+ Lxg5 mit rotem Pfeil. Bei 3 und 5 gibt es kein `w`; dort habe ich den naheliegenden Fehlzug gespielt (Sg5 ohne Opfer bzw. Damenschach von c2), und es kam der `sonst`-Text.
- **Prüfliste:** Alle sechs Bilder (35–40) zeigen die Felder und Pfeile. Punkt vier zeigt einen roten Pfeil e7–g5 und grüne Pfeile h4–g5 und e5–f6. Danach läuft der Film an den Knopf „Geht das hier?“.
- **Übung:** Bei 390×800 wurden alle 14 Stellen beantwortet, abwechselnd richtig und falsch. Danach habe ich jeweils den verlangten Zug gespielt: Lxh7+ bei `geht`, `besser` bei `gehtNicht`. Bei 412 und 1280 waren es drei Stellen, dann „Beenden“ und „Noch einmal üben“. Antwort, „Dafür fehlt“ mit Feldern und Pfeilen sowie Zugaufforderung erscheinen in jeder Größe ohne Überlauf.
- **Ergebnis:** dunkel 90 Bilder, hell 93 Bilder (mit dem zweiten Bild der Widerlegung); keine Seitenfehler, keine Konsolenfehler, alles sichtbar. Angesehen habe ich unter anderem die Widerlegung bei Bild 26 (390 hell und dunkel), Prüfliste Punkt 4 (390 dunkel), Punkt 2 (1280 dunkel) sowie Übung 7 und 8 (390).
- **Bilder:** `~/.local/share/schachcoach/kurse/sicht/ka/m-griechisches-geschenk-<390x800|412x790|1280x800>-<dark|light>-<film|f3|f5|f26>[-richtig|-fehler|-widerlegung|-widerlegung2].png`, `…-pruef35` bis `…-pruef40`, `…-geht<i>[-richtig|-falsch|-zug]`, `…-geht-ende`.
- **Werkzeugschwäche (KU, unter wiring):** In „Geht das hier?“ sind die Pfeile der Bedingung immer grün (`kurse-lauf.js` uebe, fest `#15781b`). Das gilt auch für den Schlagzug des schwarzen Läufers e7–g5 bei der Bedingung „g5“ (Stellen 7 und 8). In der Prüfliste des Films ist derselbe Pfeil rot. Vorschlag: Die Farbe in `bedingungen[].a` angeben lassen, oder Pfeile, die von einer Figur der Gegenseite ausgehen, rot zeichnen. Für KF ist mir nichts aufgefallen.
- **Gate (nach Rebase auf main a4ff1947, mit dem neuen Merkspruch von KAI):** `node --test tests/*.test.mjs` 1762 von 1762 grün, `node tools/check.mjs` grün (drei alte Hinweise).

## Stand 30.12. (Gegenlesung ka-gegen2, kurzfassung des Musterkurses, ready 713121cc)

ka-gegen2 (03:04) war in der Runde davor übersehen worden; jetzt ist sie in einem Durchgang erledigt (Commit 5c50114b). Die Züge von mu sind unverändert, geändert sind nur Texte, `aus`, `kurz`, zwei neue Schritte und die kurzfassung.

- **FEHLER 1–6:** geht[1]: „kein Läufer deckt g5“, die Dame muss geben. In gehtNicht[1], [3] und [4] steht jetzt „kein Bauer schlägt zurück“, weil der Läufer c1 nehmen könnte; [0] bleibt „niemand“, denn dort kann wirklich niemand. Bei geht[4] und gehtNicht[4] heißt die Herkunft `aus` jetzt „1.e4 e6 ohne d5“ statt „Französisch“. Die Frage in Teil 1 sagt jetzt „Drei deiner Figuren zielen auf den schwarzen König“ statt „nur der Bauer h7“. Bedingung f6: „steht keiner, höchstens einer kann noch hin“. Statt „mehr als drei Bauern“ steht „rund vier Bauern“ (d24 +5,3, d28 +4,1, Wertdatei d21 +3,4).
- **Mängel:** (b) Diagonale und Springer sind als „Voraussetzung, die in jedem Beispiel erfüllt ist“ gekennzeichnet; mu hat dafür kein Gegenbeispiel (Wunsch unter wiring). (c) Bei geht[4] steht Kh8 zuerst, eigene Rechnung d22: Kh8 +6,35, Kxh7 +9,9. Bei geht[2] ist „am besten“ entschärft. (d) „Erst vorbereiten“ zeigt jetzt die beste Antwort f5: Sie sperrt die Diagonale, Lxh7+ ist dann nicht möglich. Danach folgt Sg5 Lxg5 Lxg5, Weiß steht weiter +3,1 bis +3,3 (E). (e) In keinem gesprochenen Satz steht mehr ein Figurenzug; ein Test prüft `Ku.texte`. (f) `kurz`: „… und woran es scheitert“. (g) Nach Sdf3 steht der Satz „Auch das Damenschach von c2 gewinnt; das zeigt der London-Kurs.“ (d24: Dc2+ +4,45, Sdf3 +3,64). Lasker: „ohne Springer auf f3“, „Dann die Gabel“. In quellen steht überall „Johann Hermann Bauer“ (ka-quellen2).
- **(C) n-schluesselfelder:** Der Bauernzug e3 bei „Nur ein Zug gewinnt“ hat jetzt ein eigenes `w`: „zu früh, du brauchst ihn später … Ke4 direkt vor deinen Bauern, remis“. Laut Tablebase-Ablage ist e3 remis; nach Stockfish (KPK) halten Ke4 und Ke5.
- **Nachbesserung (713121cc):** Prüfliste Punkt 4 sagt jetzt „höchstens ein Springer kommt noch hin“; „Kommt einer hin, schlägst du ihn“ hätte Teil 1 widersprochen (f5 exf6 Sxf6). Weitere Sätze sind eindeutiger: „Geht der König nach f5 oder f6“ und „Nimmt der König den Läufer“. Der Verweis auf den London-Kurs beim Damenschach von c2 ist gestrichen, weil e-london Dc2+ dort nicht zeigt. Beim e3-Text ist das „Auch“ weg.
- **kurzfassung m-griechisches-geschenk:** [1,5] = Einstieg, Opfer bis Damengewinn, Gegenbeispiel h3 statt h4 und Merkspruch-Tafel, hochkant 168 s (`kurs-film --plan --format hoch`). Gewählt statt [1,8] (155 s), weil `kurz` „… und woran es scheitert“ verspricht. Die Prüfliste trägt im Kurzfilm der Merkspruch. Der Kern ist durch die neuen Texte auf 319 s gewachsen (Teil 1 116 s, Bauer 50 s, vorbereiten 44 s, Prüfliste 39 s). Für das Gegenbeispiel „Ein Bauer Unterschied“ (50 s) ist in der kurzfassung kein Platz mehr.
- **Tests:** neu in `tests/kurse-pilot-muster.test.mjs` sind ka-gegen2 (Zugschrift, „Französisch“ nur mit d5, kein Bauer statt niemand, Kh8 zuerst, f5, c2) und die Kurzfassung (Dauer über `kurs-film --plan`, Ende mit der Merkspruch-Tafel). Neu in `tests/kurse-pilot.test.mjs` ist e3.
- **Gate:** `node --test tests/*.test.mjs` 1732 von 1732 grün, `node tools/check.mjs` grün.

## Stand 30.12. (Merge main, ka-quellen1 und ka-lucena3, ready 2e8a443e)

- **Merge:** `git merge main` (1dc5e95b). Der Konflikt in `kurse/merksprueche.json` ist gelöst: Der Eintrag `e-london` von kb bleibt, für `m-griechisches-geschenk` gilt der neue Spruch der Prüfliste („Schach auf h7, Schach auf g5, Dame nach h5, g5 und f6 im Griff.“). Der alte Spruch „Erst g5 prüfen, dann h7 nehmen.“ entfällt.
- **ka-quellen1:** Die Zugfolge Lasker–Johann Bauer, Amsterdam 1889, ist jetzt an zwei weiteren Quellen bestätigt und in `quellen` eingetragen: chessfolio (gleiche Zugfolge) und playstockfish (Zugumstellung 6.Sf3 Lb7 7.Sc3, ab Zug 8 gleich), beide „abgerufen 2026-12-30“. Im Sprechtext steht davon nichts. Der Einstieg gibt Troja nicht mehr als Herkunft aus. Er lautet jetzt: „Woher der Name kommt, weiß niemand genau. Er erinnert an das Trojanische Pferd. In Vergils Aeneis heißt es dazu: …“. Greco fehlt im Sprechtext, steht aber in `quellen` (`name-herkunft`, Oxford Companion nach Wikipedia, Greek gift sacrifice). Der `waits_on`-Eintrag ist damit erledigt.
- **ka-lucena3:** In n-lucena stehen jetzt „nach Td4“, „wählt aber Tf2“ und „droht weiter Ta8“; die Zugfelder sind unverändert. Ein neuer Test in `tests/kurse-pilot.test.mjs` prüft alle vier Kurse: Englische Figurenbuchstaben dürfen nur in Zuglisten und Zugfeldern stehen, nicht in Sätzen. Gegenprobe: Mit „Rd4“ wird der Test rot.
- **Gate:** `node --test tests/*.test.mjs` 1729 von 1729 grün, `node tools/check.mjs` grün, `kurs-pruef m-griechisches-geschenk` „gut“.
- **Filmdauer nachgemessen** (`kurs-film --plan`): m-griechisches-geschenk Kern 272 s, n-lucena Kern 268 s, n-lucena hochkant mit kurzfassung [1,2,3,5] 147 s. **Lücke:** m-griechisches-geschenk hat keine kurzfassung, deshalb bricht `--format hoch` ab („länger als drei Minuten“). Das bestand schon vor dieser Runde und kommt als nächster Punkt.

## Stand 30.12. (Musterkurs nach ka-muster2, ready c6feb721)

Fünf Nacharbeiten aus ka-muster2 am Musterkurs `m-griechisches-geschenk`, Commits c78b032c und c6feb721. `kurs-pruef` gibt „gut“ (38 Schritte, 3 Fragen). Als Hinweise bleiben nur e-colle und e-alapin in `in`.

- **(1) Einstieg:** Erster Satz zum Namen: das Trojanische Pferd und Vergils Vers „Ich fürchte die Griechen, auch wenn sie Geschenke bringen.“ Die Quelle steht in `quellen` (`vergil-aeneis`, Aeneis II, Vers 49). Greco ist **weggelassen**, weil die Spur ohne Netz arbeitet und im Repo keine Quelle mit Zugfolge liegt. Bringt der Integrator eine Quelle für Greco, kommt ein Satz dazu (optional, siehe Offen).
- **(2) Name:** Statt „Bauer gab die Dame“ steht jetzt „Schwarz gab die Dame“. Der Quellentext nennt „Emanuel Lasker gegen Johann Hermann Bauer“. Ein Test verbietet „gegen Bauer“ und „Bauer gab/nahm/…“ am Satzanfang.
- **(3) Prüfliste:** Neuer letzter Teil „Die Prüfliste“ ab der Stellung london-ja. Er enthält vier gesprochene Punkte, jeder mit Pfeil und Feld: d3h7, f3g5, d1h5 sowie g5/f6 mit dem roten Pfeil e7g5, h4g5 und e5f6. Der vierte Punkt begründet f6 so: „dein Bauer e5 hält das Feld f6, von dem aus ein Springer h7 decken würde“. Das widerspricht nicht dem ersten Teil, in dem Sxf6 erst nach exf6 kommt. Der Teil steht hinter der Lasker-Vertiefung, also bietet die App direkt danach „Geht das hier?“ an (`Kl.uebe`, app.js:1300). Der Merkspruch lautet jetzt „Schach auf h7, Schach auf g5, Dame nach h5, g5 und f6 im Griff.“
- **(4) Verteidiger:** Neue Abweichung „Was Schwarz dagegen tut“ ab der Stellung vor Lb7. Sie steht direkt nach den beiden London-Abweichungen. Schwarz spielt h6 (Stockfishs erste Wahl, E): Auf h7 steht dann kein Bauer mehr, und h6 deckt g5. Weiß steht danach laut Werten +0,76, nach Lb7 +3,44. Das ist absichtlich kein `art:'falle'`, denn ohne Häufigkeit gäbe es einen Hinweis, und eine Zahl gibt es nicht.
- **(5) Lasker–Bauer:** Eine zweite unabhängige Quelle ist in der Spur ohne Netz nicht zu bekommen. muster.md:415 nennt dieselbe Wikipedia-Seite. Die Partie bleibt drin; dafür steht ein Eintrag unter `waits_on` für den Integrator.
- **Gate:** `node --test tests/*.test.mjs` 1715 von 1715 grün, `node tools/check.mjs` grün.

## Stand 30.12. (Gegenlesung ka-gegen1 und kurzfassung ka-kurz1, ready 80954465)

Alle Punkte aus ka-gegen1 sind in einem Durchgang berichtigt (Commits 2ccce197 und 80954465). Es gab keine Zugänderung, nur Text, Quellen und kurzfassung. Neue Tests stehen in `tests/kurse-pilot.test.mjs`: Schlüsselfelder rücken mit (gegen die Tablebase-Ablage), kurzfassung, Lucena-Quellen.

- **Fehler 1 (Schlüsselfelder, Kf3):** Der Tipp lautet jetzt „Geh gerade nach vorn, noch nicht in die Mitte.“
- **Fehler 2 (Lucena, Ra1 an beiden Stellen):** „Auf a1 deckt niemand deinen Turm. Schwarz schlägt ihn einfach …“, kein Turmtausch mehr.
- **Lucena:**
  - (a) Ra5 ist jetzt ein eigener Schritt mit Grund. Der Zug droht weiter Ra8. Gibt Schwarz den Turm für den Bauern (Txb7 Kxb7), steht der weiße Turm schon als Wand auf der fünften Reihe. Laut Tablebase ist Ra5 der schnellste Zug (DTM 28; Ra8 sofort 30, weil dann Txb7 kommt). Rd8 räumt b8 vor dem Angriff von a8. Rd1 holt den Turm für Schachs von hinten, „zu spät“. Die Folge bleibt die der Liste, alles T.
  - (b) Bei Rd4 steht jetzt „später stellt er sich auf b4 … Das wird die Brücke.“ Bei Rb4 wird einmal erklärt, warum der Zug Brücke heißt (geschützter Übergang).
  - (c) Die Frage lautet jetzt „Wie bereitest du die Umwandlung vor?“, der Tipp „Hol zuerst deinen Turm dazu.“
  - (d) „… nicht sofort Schach gibt, sondern zuerst seinen König nach e6 zieht.“ und „Schwarz könnte weiter Schach geben, wählt aber Rf2.“
  - (e) Bei Rc2 und Rd8 steht jetzt „ungedeckt in die Reihe des schwarzen Turms“.
  - (f) Quellen: Müller/Lamprecht, FCE 2001, S. 179 (mit Salvio 1634 und Genovino), Hooper/Whyld, Oxford Companion, 2. Aufl. 1992, S. 238, und Wikipedia mit URL. Der Haken nennt zusätzlich Salvio 1634 als älteste erhaltene Behandlung.
- **Schlüsselfelder:**
  - (a) Die Opposition ist bei Ke3 genau erklärt: dieselbe Linie, genau ein Feld dazwischen, wer ziehen muss, verliert den Platz, und Schwarz kann zur Seite oder zurück.
  - (b) Bei e3 steht jetzt: „mit ihm rücken die Schlüsselfelder: Für den Bauern auf e3 sind es d5, e5 und f5. Dein König steht schon auf f5.“ Der Test prüft jede Stellung der Ablage mit König auf einem Schlüsselfeld (e2 und e3), jede ist ein Gewinn.
  - (c) w.e4 ist begründet: Die Schlüsselfelder rücken nach d6, e6 und f6, und Ke6 besetzt eines davon. w.e3 ist begründet: Der König bleibt stehen, und Schwarz nutzt den Zug für Kf5 gegenüber.
  - (d) „Er steht auf einem Schlüsselfeld, und eines genügt.“
  - (e) „stellt sich auf die Linie deines Bauern“.
  - (f) Die Frage lautet jetzt „Dein König steht weit vorn, der Bauer noch auf e2. Wie geht es weiter?“, der Tipp „Später brauchst du einen Wartezug.“
  - (g) „Naheliegend“.
- **Turmmatt:**
  - (a) Die Frage lautet jetzt „… aber allein setzt er nicht matt. Welcher Zug holt ihm Hilfe?“
  - (b) Der Kasten ist beim ersten Auftreten erklärt (Wand und Brettrand). Der Satz „Schach musst du dafür gar nicht geben“ ist gestrichen.
  - (c) Die drei sonst-Texte nennen jetzt, was fehlt: Der König bleibt hinten, der Kasten bleibt groß, der König kommt nicht näher.
  - (d) „genau gegenüber: auf derselben Linie, ein Feld dazwischen“.
  - (e) Der Satz „Lass ihm ein Feld, bis das Matt kommt“ stand im Schlusstext des Kurses, nicht in `merksprueche.json`. Er lautet jetzt „Das letzte Feld nimmst du ihm erst mit dem Matt.“ Der Merkspruch des Kurses ist unverändert, deshalb ist die Spruchdatei nicht im Diff.
- **kurzfassung** (gemessen mit `node tools/kurs-film.mjs <id> --format hoch --plan`):
  - n-turmmatt [1,3,4,5,6]: 172 s, mit dem Patt. kf hatte 156 s gemessen; durch die längeren Texte bleiben jetzt nur 8 s bis drei Minuten.
  - n-lucena [1,2,3,5]: 154 s.
  - n-schluesselfelder [1,2,3,5]: 156 s. Nicht bestellt, aber nötig, denn der ganze Kern dauert 205 s. Der Kurzfilm endet mit e3, ohne Umwandlung. Bitte von kf gegenlesen lassen.
- **rang:** Die Änderung von kn liegt noch nicht auf main. Sie betrifft nur Zeile 5, darum ist kein Konflikt zu erwarten.
- **Gate:** `node --test tests/*.test.mjs` 1708 von 1708 grün, `node tools/check.mjs` grün (drei alte Hinweise), `kurs-pruef` „gut“ für alle drei Kurse; als Hinweis bleibt nur m-zugzwang.

## Stand 30.12. (Musterkurs, ready 43844b5b)

**Musterkurs `m-griechisches-geschenk` fertig** (ka-muster1). `kurs-pruef` meldet „gut“: 30 Schritte und 3 Fragen. Es bleiben nur drei Hinweise, `in: Kurs e-london/e-colle/e-alapin gibt es nicht`. Deshalb bleibt der Kurs `entwurf`, bis diese Kurse existieren. Test: `tests/kurse-pilot-muster.test.mjs`.

- **Stellen:** 6 `geht` und 8 `gehtNicht` aus der Liste von mu, aus vier Eröffnungen (e-london, Französisch, e-colle, e-alapin). `fen`, `m`, `fehlt` und `besser` sind wie in der Liste. `folge` sind die ersten zehn Halbzüge der Rechnung nach dem Opfer. Jedes `warum` ist neu als Satz für den Lernenden geschrieben. Der Test prüft, dass jedes `geht` laut Liste mit mindestens +200 bewertet ist und jedes `gehtNicht` negativ.
- **Film:**
  1. london-ja: Frage Lxh7+ (Karte), Kxh7, Frage Sg5+ (Karte, laut Stockfish der einzige Zug). Danach Kg6 als zäheste Antwort, bis zur Springergabel Sf7+ und Sxd8.
  2. Abweichung „Nimmt Schwarz den Springer“: Lxg5?? hxg5+. Der Bauer h4 öffnet die h-Linie mit Schach, es folgt Matt. Das ist der Unterschied zu h3.
  3. Abweichung „Zurück nach g8“: Kg8?? Dh5.
  4. london-nein: Zuerst kommt Lxh7+?? Kxh7 Sg5+? mit Pfeilen f3g5 und d1h5, dann Lxg5 mit rotem Pfeil e7g5. Alle Züge tragen E. Danach folgt die Bilanz: vorher +0,5, nach Kxh7 etwa −5 (auch mit Dc2+), nach Lxg5 etwa −7,6. Besser ist die kurze Rochade.
  5. Französisch, Läufer e7: Frage h4 (Karte). Der verlockende Fehler Lxh7+ wird mit Kxh7 Sg5+ Lxg5 widerlegt.
  6. Vertiefung (1800): Lasker gegen Bauer, Amsterdam 1889, Halbzüge 29 bis 45 der belegten Partie (M). Sie ist als Verwandter des Musters eingeordnet: zwei Läufer, kein Springer.
- **Merkspruch:** „Erst g5 prüfen, dann h7 nehmen.“ Damit stehen 4 von 5 Sprüchen in `kurse/merksprueche.json`; den fünften (e-london) trägt kb ein.
- **Gemischte Übung:** Sie ist `Ku.mischung(K)` über geht und gehtNicht, `ueben` bleibt leer. Der Test prüft, dass alle 14 Stellen vorkommen und nie zweimal hintereinander dieselbe Eröffnung. Die App ruft `mischung` noch nicht auf (siehe Wiring).
- **Werte:** `node tools/kurs-pruef.mjs m-griechisches-geschenk --wert` mit `STOCKFISH=~/.local/bin/stockfish`, `KURS_SEKUNDEN=5` und nice 15. 52 Stellungen.
- **Nach dem Gegenlesen (43844b5b):** Nach h5+ hat der König drei Felder. Kf5 und Kf6 laufen laut Stockfish ins Matt, das sagt jetzt der Text. In der Lasker-Partie steht „Bauer gab die Dame“, denn auch Lh4 war möglich. Die `sonst`-Texte sagen nicht mehr „solide“, weil sie auch auf grobe Fehler antworten. Die Bedingung `dame` hat keinen Pfeil mehr, denn bei alapin-dame-nein steht die Dame auf b3.
- **Gate:** `node --test tests/*.test.mjs` 1691 von 1691 grün, `node tools/check.mjs` grün (drei alte Hinweise).

## Stand 30.12. (Nacharbeit Endspiele, ready 3667345602)

**KA.2 fertig und nachgearbeitet** nach der Integrator-Lesung (ka-lesung1) und der Rückmeldung von KAI (ka-kai0055). Die drei Endspielkurse liegen unter `kurse/n-turmmatt.json`, `kurse/n-schluesselfelder.json` und `kurse/n-lucena.json`, jeweils mit `.wert.json`. `kurse/merksprueche.json` enthält drei von fünf Sprüchen. Test: `tests/kurse-pilot.test.mjs`.

| Kurs | Stufe | Schritte | Fragen | Ende | Herkunft |
|---|---|---:|---:|---|---|
| n-turmmatt | 1400 | 21 | 4 | Matt (Ra6#) im Hauptfilm | alles T |
| n-schluesselfelder | 1400 | 21 | 4 | Umwandlung e8=Q, dann „Bis zum Matt“ (tiefer, 1600) Qh1# | T; nach der Umwandlung ab dem 2. Halbzug E |
| n-lucena | 1600 | 29 | 4 | Umwandlung b8=Q (Folge der Liste), dann „Bis zum Matt“ (tiefer, 1800) Qc7# | Hauptfilm und zäheste Verteidigung alles T; nach der Umwandlung ab dem 2. Halbzug E |

**Was sich in dieser Scheibe geändert hat**
- **Turmmatt:** Statt über c4 geht es mit Kc5 Kb7 Kb5 weiter. Laut Tablebase ist das gleich schnell, und der Turm bleibt gedeckt. Der Satz „war über c4 schon unterwegs“ ist gestrichen. Für Kb5 fehlt in der Ablage die Zugliste der Stellung davor. Belegt ist der Zug trotzdem: Die Stellung danach steht mit DTM 8 in der Ablage, die Stellung davor hat DTM 9. Der Test erkennt diesen Beleg jetzt an.
- **Lucena:** Der Hauptfilm ist jetzt genau die Folge der Liste: 1.Td1+ Ke7 2.Td4 Ta1 3.Kc7 … 7.Tb4 Txb4+ Kxb4 Ke6 b8=D. Alle Züge tragen T, die alten E-Züge ab 5.Kc6 sind weg.
  - Die zäheste Verteidigung zweigt nach 2.Td4 ab: Ke6 Kc7 Tc2+ Kb6 Tf2 Kc6 Tf8, dann Ta4 Tb8 Ta5 Td8 Ta8 Td1 Te8+ Kf7 b8=D. Diese Linie kommt aus der Liste (`zaeh`), alles T.
  - Warum Kc6: Der König deckt b7 weiter und macht die b-Linie frei. Der Turm kann dann hinter den Bauern oder über die a-Linie nach a8.
  - Neue Frage nach 5…Tf8 mit dem verlockenden Fehler 6.b8=D? Txb8 von kn. Auch b8=T/L/S und Td8 sind als Fehler erklärt.
- **Bis zum Matt:** Lucena und Schlüsselfelder haben einen letzten Teil mit `tiefer:true`: drei Etappen, je ein Satz, kein neuer Lehrstoff.
  - Der erste Halbzug nach der Umwandlung ist T, weil die Ablage hier endet. Danach rechnet Stockfish (E, Tiefe 32). Der Test prüft, dass der Mattabstand nie wächst.
  - KAI wollte Tablebase-Züge. Das scheitert an der Ablage, nicht an mir; siehe Wiring.
- **Haken:**
  - Turmmatt: das Patt als Einstieg.
  - Schlüsselfelder: „Von deinen sechs Zügen gewinnen nur zwei.“ Das stimmt laut Tablebase, nur Kf2 und Kg2 gewinnen.
  - Lucena: „Die Stellung steht nicht in Lucenas Buch von 1497.“ Quelle: `buch`, Lucena, Repetición de Amores y Arte de Ajedrez, Salamanca 1497.
  - **Bitte gegenlesen:** Die Lucena-Aussage stammt aus allgemeinem schachhistorischem Wissen und ließ sich offline nicht prüfen. Im Repo belegt sie nichts. Stimmt sie nicht, bitte den ersten Satz des Kurses und die Quelle streichen.
- **Hoffnung des Verteidigers:** je ein Satz. Im Turmmatt ist es das Patt, bei den Schlüsselfeldern der zu frühe Bauernzug, bei Lucena die Schachs von hinten.
- **Fragen:** Jede Frage nennt die Lage. „Was spielst du?“ kommt nicht mehr vor. Der Test verlangt, dass jede Frage über alle drei Kurse nur einmal vorkommt.
- **Gate:** `node --test tests/*.test.mjs` 1677 von 1677 grün und `node tools/check.mjs` grün (drei alte Hinweise), beide im Worktree. `kurs-pruef` gibt für jeden Kurs „gut“; als Hinweis bleibt nur m-zugzwang bei den Schlüsselfeldern.

## Stand 30.12. (m-ablenkung, Kurs 7c5bef74)

mu hat neue Stellungen geliefert (eede42ce). Geprüft nach dem Maßstab aus ka-ablenkung1: Alle drei geht-Stellungen zeigen dasselbe Bild, Damenschach auf g8, nur der Turm f8 darf nehmen, dann Matt mit dem Springer auf f7 (ersticktes Matt). Der Turm ist der einzige Wächter von f7, das ist eine echte Ablenkung; Schwarz hat vorher nichts hängen, das Weiß sonst gewinnt (beste Alternativen −4,4 / −0,4 / +1,7). gehtNicht-Paare nur zur Italienisch-Stellung, je genau ein Stein anders: Springer e3 statt h6 (zwang, König nimmt, −0,7 → −10,1, ??) und schwarzer Springer e7 statt b8 (ersatz, Springer nimmt, −5,0 → −11,3; kurs-pruef verlangt ?, weil Weiß schon klar schlechter stand).

Kurs `kurse/m-ablenkung.json`: Der Wächter auf f8 (Frage, Fehlzüge Nf7+ Rxf7 Qxf7 und Qxc4 gxh6) · Ein Springer Unterschied · Ein zweiter Verteidiger · Erst das Matt, dann der Läufer (Caro-Vorstoß, Frage, Fehlzug Nf7+) · Was Schwarz vorher tut (abweichung, gxh6) · Die Prüfliste. London (aus „London-System mit Springer f6 und d5“, 1.d4 Sf6 2.Lf4 d5 trifft die Kernstellung nicht) nur in „Geht das hier?“. Ehrlich gesagt: Eine Stelle vor dem Opfer stand Schwarz in allen drei Stellungen klar besser (Tiefe 22: Italienisch Lxe6 +11,7, London S7e5 +9,3, Caro f5 +9,8; gxh6 +7,7 / +7,5 / +8,4); der Verteidigerteil zeigt gxh6 und sagt, dass Stockfish Stärkeres findet. Ein Satz nennt das erstickte Matt, ohne Verweis (m-ersticktes-matt hat noch keinen Kurs). Gate grün (1988 Tests), kurs-pruef gut (25 Schritte, 2 Fragen, nur Hinweis Merkspruch), ka-sicht 390x800 alles sichtbar.

## Offen

- KA.4: KB.3 ist inzwischen abgehakt. Vor dem Abhaken prüfen, ob `e-london` auf main alles aus KA.4 enthält, was kb übernommen hat.
- KA.5 Restliste: Wer baut n-randbauer, n-matt-statt-patt und n-zwei-tuerme (Daten von kn liegen vor)? ke hat n-damenmatt, n-sechste, n-halten, n-bauernrennen und n-philidor gebaut; ka fängt keines an, solange der Integrator es nicht zuteilt (aus waits_on herausgenommen, weil ka andere Arbeit hat).
- KA.5: Der Anteil von ka (n-opposition, n-quadrat) ist fertig; n-damenmatt, n-sechste, n-halten schreibt ke (ka-teilung1). KA.5 bleibt offen, bis der Integrator entscheidet.

## Nächster Schritt

Zuerst prüfen, ob mu Stellungen für ein weiteres Muster geliefert hat (`git log main -- kurse/plan/muster.json`, zuletzt 0cbe2a4b Turm auf der siebten Reihe, gebaut; m-hinlenkung wartet auf neue Stellungen; Rang 18 und folgende haben noch keine `geht`/`gehtNicht`); dann geht der Musterkurs vor (Vorlage `kurse/m-turm-siebte.json`). Sonst e-italienisch: Fehlzüge samt Widerlegung für die letzten drei Fragen ohne `w` (f73 Sf5 in „Der Springer auf f5“, f79 b6 und f82 Sxg6 in „Das Läuferpaar wird geteilt“; Liste mit `Ku.bilder(K).filter(b=>b.frage)`), Stockfish Tiefe 24, nur Fehlzüge ab etwa −1,5; Tabelle `soll` im letzten Test erweitern. Danach die Blasen f22-fehler/-widerlegung und f51/f104/f116/f136/f163/f188-richtig auf 390x800 prüfen und kürzen, falls der Text wirklich abgeschnitten ist.
