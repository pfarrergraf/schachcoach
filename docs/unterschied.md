# Repertoire: Stellung wiedererkennen und unterscheiden (`unterschied.js`)

PLAN.md, Abschnitt 17; Aufgaben in TASKS.md, Abschnitt RU. Wo das Repertoire einen Zug erwartet, nennt die App, woran man
die Stellung erkennt, worin sie sich von verwandten Stellungen unterscheidet und welche Verwechslung droht.

Stand: RU.1 (Verwandte und sichtbarer Unterschied), RU.2 (Gründe in `unterschied.json`, Werte in `unterschied-wert.json`).
Einbau, Stimme und die vollständige Liste der festen Sätze folgen mit RU.3 bis RU.8.

## API (rein, ohne DOM, Speicher und Engine)

| Funktion | Aufgabe |
|---|---|
| `stellungen(B)` | alle Stellungen des Baums mit eigenem Zug, einmal vorbereitet (am Baum `B.ru` zwischengespeichert): `{id, fen, pfad, ply, zug, ok, letzt, karte, sys}` |
| `naehe(a,b)` | Nähe zweier Stellungen: `{naehe, eigen, gegner, bauern, pfad}`, alle Werte zwischen 0 und 1, symmetrisch |
| `verwandte(B,id,{n})` | die nächsten Verwandten: `[{id, zug, naehe, eigen, gegner, bauern, pfad, karte, legalHier, legalDort, unterschied}]` |
| `alleVerwandte(B)` | `Map` Knoten-ID → Verwandte, über den ganzen Baum (beide Farben zusammen rund 2 s) |
| `unterschied(hier,dort,{seite,max})` | sichtbarer Unterschied als Liste `[{art, farbe, figur, hier, dort, felder, text}]`, höchstens drei |
| `gruende(D,B,id)` | aus `unterschied.json` (`D`): `{merkmal, jetzt:[Satz], verwandte:[{…verwandte(), dortHier, hierDort}]}`; `null`, wenn der Eintrag nicht zur Stellung passt |
| `kontext(B,id)` | Stellung, eigener Zug, Stellung vor seinem letzten Zug (`p`) und vor deinem letzten Zug (`g`) |
| `merkmale(k)`, `PRUEF_M`, `merkmalSatz(k,b)` | Merkmal-Kandidaten, Prüfung am Brett, Satz |
| `jetztKandidaten(k)`, `pruefeJ(k,b)`, `jetztSatz(k,b)` | Bedingungen für „jetzt“, Prüfung am Brett, Satz |
| `grundSaetze(fen,zt,g,wo)`, `folgeVon`, `folgeSan`, `nichtGrund`, `pruefeNicht` | Sätze zu dortHier/hierDort (`{saetze, folge?}`), Folge als SAN mit Ergebnis auf dem Brett, Grund für einen nicht spielbaren Zug |

`B` ist ein Baum aus `baum.js` (`Bm.baum(daten,'weiss'|'schwarz')`). Eine Verwandte hat immer einen **anderen**
Repertoire-Zug als die Stellung selbst. `legalHier`: Der Zug der Verwandten ist hier spielbar, also verwechselbar
(Grundlage für RU.4). `legalDort`: Der Zug von hier ist dort spielbar (sonst lautet der Grund in RU.2 schlicht „geht dort
nicht“).

## Maß für die Nähe

Die Stellungen sehen einander ähnlich, weil der **eigene Aufbau** fast gleich ist: Im Londoner stehen Lf4 oder Lg3, Sf3,
Sd2, Ld3 und die Bauern c3, d4, e3 in Dutzenden Linien. Darum zählt der eigene Aufbau am meisten. Vier Teile, jeweils
zwischen 0 und 1:

| Teil | Gewicht | Berechnung | Begründung |
|---|---|---|---|
| `eigen` | .45 | gemeinsame eigene Figurenfelder (Figur und Feld, Bauern eingeschlossen) geteilt durch alle eigenen Figurenfelder beider Stellungen (Jaccard) | Das Auge des Lernenden sieht zuerst die eigenen Figuren; gleicher Aufbau ist der Kern der Verwechslung. |
| `gegner` | .15 | dasselbe für die Figuren des Gegners | Der Gegner entscheidet, welcher Zug richtig ist, sieht aber in vielen Linien verschieden aus; weniger Gewicht, damit sein Aufbau die Verwandtschaft nicht allein bestimmt. |
| `bauern` | .2 | gemeinsame Bauernfelder beider Farben, Jaccard | Gleiche Bauernstruktur heißt gleiche Pläne; dieselbe Struktur mit anderem Zug ist die gefährlichste Verwechslung. |
| `pfad` | .2 | Länge des gemeinsamen Anfangs der Wege (Halbzüge) geteilt durch den längeren Weg | Stellungen aus derselben Linie kennt der Lernende als Folge; Vorgänger und Geschwister liegen im Gedächtnis nebeneinander. |

`naehe = .45·eigen + .15·gegner + .2·bauern + .2·pfad`.

Schwellen und Auswahl:

- `minEigen` = .6: Darunter ist der eigene Aufbau zu verschieden, die Stellung zählt nicht als verwandt (spart zugleich
  Rechenzeit: die übrigen Teile werden dann nicht berechnet).
- `minNaehe` = .6: kleinste Nähe einer Verwandten.
- `n` = 3: höchstens drei Verwandte (PLAN 17: „die ein bis drei nächsten Verwandten“).
- `karten` = 2, `minKarte` = .7: Zuerst kommen bis zu zwei Stellungen von **Musterkarten** mit Nähe ab .7, danach die
  nächsten übrigen. Eine Karte hat der Lernende bewusst gelernt; sie konkurriert im Gedächtnis stärker als eine Stellung,
  die er nur im Sparring sieht, und sie trägt schon einen erklärten Gedanken, auf den sich der Unterschied stützen kann.
  Ohne diese Regel verdrängen Geschwister aus derselben Linie die Karten (im Pflichtfall stünde die Pyramide an vierter
  Stelle hinter zwei Vorgängern und einer Zugumstellung).
- Je Zug der Verwandten nur eine Stellung (die nächste): Sonst füllen Geschwister mit demselben Zug (etwa fünfmal
  „Ld3“ nach verschiedenen Gegnerzügen) die Liste, und der Lernende sieht nur einen Gegenentwurf.

Abdeckung (Stand RU.1): Jede der 1 115 Weiß- und 1 235 Schwarz-Stellungen mit eigenem Zug hat mindestens eine Verwandte;
bei über 90 % ist der Zug mindestens einer Verwandten auch hier spielbar.

## Sichtbarer Unterschied

Die Figuren beider Stellungen werden je Farbe und Figurenart verglichen. Was in beiden auf demselben Feld steht, fällt
weg. Die übrigen werden gepaart, kleinster Abstand zuerst; Läufer nur auf gleicher Feldfarbe, Bauern höchstens eine
Linie daneben. Arten:

| `art` | Satz (Beispiel) |
|---|---|
| `steht` | „Seine Dame steht auf e7 statt auf d8.“ · liegt die Verwandte auf demselben Weg weiter vorn: „Dein Läufer steht schon auf g3, nicht mehr auf f4.“ · weiter hinten: „… steht noch auf f4, nicht schon auf g3.“ |
| `rochade` | „Er hat schon kurz rochiert.“ / „Du hast noch nicht rochiert.“ (König und die Türme der Rochade werden dann nicht einzeln genannt) |
| `nurHier` | „Sein Läufer auf d6 ist hier noch auf dem Brett.“ |
| `nurDort` | „Sein Springer von c6 ist hier nicht mehr auf dem Brett.“ |

`hier` und `dort` sind die Felder der Figur in der jeweiligen Stellung, `felder` die Felder zum Markieren. Reihenfolge:
zuerst, was der letzte Zug des Gegners hier verändert hat, dann sein letzter Zug dort, dann nach Wert der Figur (Dame,
Turm, Läufer und Springer, Bauer), bei Gleichstand der Gegner zuerst. Höchstens drei Einträge; ist kein eigener
Unterschied darunter, ersetzt der wichtigste eigene den dritten, weil der eigene Aufbau das Maß der Nähe ist.

Die Sätze sprechen den Gegner mit „er“ und „sein“ an, nie eine Person. Sie sind aus wenigen Bausteinen gebaut (Figur,
Feld, „statt“, „schon“, „noch“) und darum eine endliche Menge; mit RU.2 kommen sie als feste Sätze in `unterschied.json`.

## Gründe (RU.2): `unterschied.json`

Erzeugt von `tools/unterschied.mjs` (Aufruf und Neuberechnung unten). Je Farbe (`weiss`, `schwarz`) ein Eintrag je Stellung
mit eigenem Zug, Schlüssel ist die EPD (erste vier Felder der FEN; bleibt gültig, wenn `repertoire.json` neu gebaut wird und
die Knoten neue Kennungen bekommen):

| Feld | Inhalt |
|---|---|
| `z` | eigener Repertoire-Zug als Von-Nach (`f3e5`); passt er nicht mehr zum Baum, liefert `gruende()` `null` |
| `m` | Merkmal-Baustein (ein Satz: woran man die Stellung erkennt) |
| `j` | bis zu `JETZT_MAX` = 2 Bausteine: welche Bedingung den Zug genau jetzt möglich oder nötig macht |
| `r` | je Verwandte (Reihenfolge wie `verwandte()`): `[Zug der Verwandten als Von-Nach, dortHier, hierDort]` |

`dortHier` (der Zug der Verwandten hier) und `hierDort` (der Zug von hier in der Verwandten): `'a'` geht auch, `[cp]` Verlust
gegen den Repertoire-Zug der jeweiligen Stellung in Zentibauern, `[cp, 'uci …']` dazu die Folge, `['n', Grund?]` dort nicht
spielbar (nur hierDort), `null` nicht gefragt (dortHier, wenn der Zug hier nicht spielbar ist). Die Sätze baut `unterschied.js`
zur Laufzeit aus festen Sätzen (`SATZ`); SAN bleibt englisch, die Anzeige übersetzt mit `de()`.

**Merkmal** (verrät den Zug nicht: weder seine SAN, deutsch oder englisch, noch sein Zielfeld; das Werkzeug nimmt den ersten
Kandidaten, der das erfüllt):

| Baustein | Satz | Bedingung |
|---|---|---|
| `begleiter` | Gegnerplan aus `begleiter.json` unverändert („Mit ...c5 greift Schwarz sofort deinen Bauern d4 an.“) | nur Weiß, Text vorhanden |
| `teil` | „Sein letzter Zug Sd5 greift den Bauern auf c7 an.“ | Baustein aus `widerlegung.js` für seinen letzten Zug, `Wl.pruefe` |
| `zug` | „Sein letzter Zug war Lg7.“ | es gibt einen letzten Zug |
| `schach`, `geschlagen`, `figur` | „Er hat dir gerade Schach gegeben.“ · „Er hat gerade einen Bauern geschlagen.“ · „Er hat gerade mit dem Springer gezogen.“ | Rückfall, wenn die SAN seines Zugs das Zielfeld verrät (etwa beim Zurückschlagen) |
| `start` | „Die Partie beginnt, du hast Weiß.“ | Grundstellung |

**jetzt** (Reihenfolge der Wahl, höchstens zwei Sätze; jede Bedingung wird am Brett geprüft, `PRUEF_J`):

| Baustein | Satz | Bedingung |
|---|---|---|
| `zurueck` | „exd4 schlägt zurück: Er hat gerade auf d4 geschlagen.“ | sein letzter Zug schlug auf dem Feld, auf dem der Zug schlägt |
| `rettet` | „c6 bringt den Bauern von c7 in Sicherheit, sein letzter Zug greift dort an.“ | Figur erst durch seinen letzten Zug angegriffen, auf dem Zielfeld nicht |
| `deckt` | „Se7 deckt den Läufer auf f5, sein letzter Zug greift dort an.“ | eigene Einheit erst durch seinen letzten Zug angegriffen, der Zug deckt sie neu |
| `frei` | „… geht erst jetzt: Er hat das Feld d5 geräumt.“ | sein letzter Zug verließ das Zielfeld oder ein Feld auf dem Weg |
| `geraeumt` | „Ld3 geht jetzt, weil dein Bauer das Feld e2 geräumt hat.“ | dein letzter Zug (andere Figur) verließ ein Feld auf dem Weg |
| `hebel` | „d4 setzt den Hebel gegen den Bauern auf c5.“ | Bauernzug ohne Schlagen, greift danach einen gegnerischen Bauern an |
| `w` | Satz aus `warum.js` (`Wa.satz`), höchstens `W_MAX` = 3 Bausteine: „Sf3 entwickelt den Springer, deckt den Bauern auf d4 …“ | `Wa.pruefe`; aus `warum.json`, wo die Stellung als Lektionszug steht, sonst `Wa.bausteine`; „deckt“ nur bei Einheiten, die der Gegner angreift |
| `gedeckt`, `sicher` | „Auf e5 ist der Springer gedeckt.“ · „Auf e5 greift keine Figur den Springer an.“ | Zielfeld in der Hälfte des Gegners; gedeckt: Verteidiger mindestens so viele wie Angreifer, kein billigerer Angreifer |

**Verlust und Folge.** Wert eines Zugs = Stockfish auf der Stellung nach dem Zug, Tiefe `TIEFE` = 18, eine Zeile.
Verlust = Wert nach dem fremden Zug minus Wert nach dem Repertoire-Zug (beide aus Sicht des Gegners). Unter `AUCH_CP` = 30 oder
mit dem fremden Zug in `ok` heißt es ehrlich „geht hier auch“ bzw. „geht dort auch“. Sonst „kostet hier 0,6 Bauern“ (ab
`LAGE_ENTSCHIEDEN_CP` aus `widerlegung.js`: „verliert hier entscheidend“) und die Folge aus `widerlegung.js` `folge()` ab der
Stellung nach dem Zug, mit denselben eingefrorenen Werten; endet sie mit Material auf dem Brett, kommt ihr Ergebnissatz dazu
(„Weiß gewinnt einen Bauern.“). Weil je Stellung nur eine Zeile gespeichert ist, sagt die Folge nie „erzwungen“ (das bräuchte
jeden legalen Zug). Ist der Zug von hier dort nicht spielbar: „geht dort nicht“, mit Grund, wenn er einfach ist (eigene Figur
nicht auf dem Ausgangsfeld, Zielfeld besetzt, Weg versperrt). Jeder Satz höchstens `SATZ_MAX` = 220 Zeichen.

`unterschied-wert.json`: `{kopf, w: {EPD: [cp aus Sicht der Seite am Zug, Tiefe, uci …]}}`, Matt = ±(10000-10n),
Endstellung `[cp, 0]`. Nur für Werkzeug und Tests; die App lädt sie nicht.

Neu berechnen (nach Änderungen am Repertoire; schon gerechnete Stellungen bleiben, Stockfish rechnet nur, was fehlt):

```bash
STOCKFISH=$HOME/.local/bin/stockfish node tools/unterschied.mjs > log   # 16 Prozesse mit je einem Faden
node tools/unterschied.mjs --texte                                      # nur Merkmal und jetzt neu, ohne Engine
```

## Prüfung

`tests/unterschied.test.mjs`: Pflichtfall aus PLAN 17 (Musterkarte „Springer e5 und f4“) findet die Stellungen der Karten
„Die Londoner Pyramide“ und „Das Läuferopfer auf h7“; jede genannte Figur steht über den ganzen Baum beider Farben
wirklich auf dem genannten Feld; alle Systeme beider Farben haben Verwandte; Laufzeit über den ganzen Baum unter 5 s;
das Modul ist rein; diese Datei nennt alle Konstanten aus `MASS`.

`tests/unterschied-daten.test.mjs` (RU.2, rechnet nichts neu): jeder Eintrag passt zum Baum und zu den Verwandten; jeder
Merkmal- und jetzt-Baustein stimmt am Brett, kein Merkmal verrät den Zug; jeder Verlust ergibt sich aus den eingefrorenen Werten
mit Tiefe ab 18, „geht auch“ genau unter 30 cp oder bei `ok`; jede Folge ist spielbar und folgt in jedem Zug dem besten Zug der
Werte, eine Stichprobe baut `widerlegung.js` daraus identisch nach; jeder nicht spielbare Zug ist wirklich nicht spielbar; alle
Sätze aus `gruende()` höchstens 220 Zeichen, ohne Person und Platzhalter; `unterschied.json` unter 1,2 MB.
