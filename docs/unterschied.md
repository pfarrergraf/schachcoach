# Repertoire: Stellung wiedererkennen und unterscheiden (`unterschied.js`)

PLAN.md, Abschnitt 17; Aufgaben in TASKS.md, Abschnitt RU. Wo das Repertoire einen Zug erwartet, nennt die App, woran man
die Stellung erkennt, worin sie sich von verwandten Stellungen unterscheidet und welche Verwechslung droht.

Stand 29.12.: RU.1 (Verwandte und sichtbarer Unterschied), RU.2 (Gründe in `unterschied.json`, Werte in
`unterschied-wert.json`), RU.3/RU.10 (Musterkarten, Knopf „Unterschied zeigen“), RU.4 (Tipp in Stufen, Verwechslung, kurzer
Unterschied in Sparring, Kofferpacken und Zugkarten), RU.5 (Zwillinge), RU.6 (hörbar), RU.8 (diese Datei). Einbau in die
Übungen: `docs/baum.md` und `docs/kette.md`; Ton-Lücken der ganzen App (RU.7): `docs/ton-luecken.md`.

Inhalt: API · Maß für die Nähe · Sichtbarer Unterschied · Gründe (Format `unterschied.json`) · Lernstand · Konstanten ·
Regeln für die Sätze · Feste Sätze · Abdeckung je System · Neu berechnen · Prüfung.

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
| `karteGruende(D,B,k)`, `musterKette(D,B,k,san)`, `folgeSaetze`, `unterschiedZeigen(D,B,k)` | RU.3: Gründe zur Kartenstellung, Erklärkette nach dem Zug, nächste Züge mit Grund, Vergleiche für „Unterschied zeigen“ (je `MASS.karten`) |
| `zugUrteil(R,soll)`, `schritteVon`, `folgeTexte` | RU.10: Urteil über den gespielten Zug (spielbar, ungenau, Fehler, Abstand), Folge mit Spieler je Zug |
| `knotenVon(B,fen,soll)`, `hilfe(D,B,fen,soll)`, `verwechslung(H,fen,san)`, `kurzUnterschied(H)`, `kurzFaellig(stand,schluessel,tag)` | RU.4: Stellung im Baum über die EPD, Tipp in Stufen, Verwechslung mit einer Verwandten, kurzer Satz nach dem richtigen Zug höchstens einmal je Stellung und Tag |
| `zwSchluessel`, `zwStellung`, `zwKandidaten(D,B)`, `zwGruppe`, `zwUnterschied` | RU.5: Paare und Trios ähnlicher Stellungen (die Tabelle im Lernstand führt `baum.js`: `zwMerken`, `zwDurchgang`, `zwOffen`, `zwHeuteItems`) |
| `ru6Texte(D,R)`, `bausteineVon(t)`, `RU6_SAETZE(D,R)` | RU.6: alle Texte der Schicht, in Bausteine ohne Zug zerlegt, für `tools/stimme.mjs` |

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
| `teil` | „Sein letzter Zug: Sd5 greift den Bauern auf c7 an.“ | Baustein aus `widerlegung.js` für seinen letzten Zug, `Wl.pruefe` |
| `zug` | „Lg7 war sein letzter Zug.“ | es gibt einen letzten Zug |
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

## Lernstand (RU.4, RU.5)

Beides liegt im Lernstand unter `stand.ru` (Speicher der App, `learn.js`):

| Feld | Inhalt |
|---|---|
| `d`, `s` | RU.4, `kurzFaellig`: Tag (`Ln.tag`) und Liste der Stellungen (Farbe + EPD), zu denen heute schon der kurze Unterschied kam; beim ersten Aufruf eines neuen Tages geleert. So kommt der kurze Satz nach dem richtigen Zug höchstens einmal je Stellung und Tag. |
| `p` | RU.5, Zwillinge: Schlüssel `farbe\|epd\|epd` (EPDs sortiert, `zwSchluessel`), Eintrag `{f, a, b, n, t, u, s, m}`: Farbe, beide EPDs, Zahl der Verwechslungen, Tage mit fehlerfreiem Durchgang ohne Tipp seit dem letzten Fehler, Tag des letzten Durchgangs, sicher (1), Tag der letzten Verwechslung. |

Ein Paar ist sicher nach `ZWILLING.SICHER` fehlerfreien Durchgängen an verschiedenen Tagen; ein Fehler oder eine neue
Verwechslung setzt die Tage zurück. Höchstens `ZWILLING.MAX` Paare; ist die Tabelle voll, fällt zuerst ein sicheres, dann das am
längsten nicht geübte Paar. Jede Antwort der Zwillingsübung steht im Antwortprotokoll als `y:'zwilling'`, id
`zw|<farbe>|<EPD>`, `kp:'eroeffnung'` (`docs/kompetenz.md`).

## Konstanten

Alle Zahlen stehen an einer Stelle im Code; Tests lesen sie von dort, diese Tabelle muss jede nennen (`tests/ru8.test.mjs`).

| Konstante | Wert | Datei | Wofür |
|---|---|---|---|
| `MASS.eigen`, `MASS.gegner`, `MASS.bauern`, `MASS.pfad` | .45, .15, .2, .2 | `unterschied.js` | Gewichte der Nähe (Abschnitt Maß) |
| `MASS.minEigen` | .6 | `unterschied.js` | kleinster gemeinsamer eigener Aufbau |
| `MASS.minNaehe` | .6 | `unterschied.js` | kleinste Nähe einer Verwandten |
| `MASS.n` | 3 | `unterschied.js` | höchstens so viele Verwandte je Stellung |
| `MASS.karten`, `MASS.minKarte` | 2, .7 | `unterschied.js` | bis zu zwei Musterkarten mit Nähe ab .7 zuerst; `MASS.karten` ist auch die Zahl der Vergleiche bei „Unterschied zeigen“ |
| `GRUND.AUCH_CP` | 30 | `unterschied.js` | unter diesem Verlust (Zentibauern) „geht auch“; ab hier nennt das Urteil über einen gespielten Zug den Abstand |
| `GRUND.TIEFE` | 18 | `unterschied.js` | Mindesttiefe jedes Engine-Werts in `unterschied-wert.json` |
| `GRUND.SATZ_MAX` | 220 | `unterschied.js` | längster Satz |
| `GRUND.JETZT_MAX` | 2 | `unterschied.js` | höchstens so viele jetzt-Sätze |
| `GRUND.W_MAX` | 3 | `unterschied.js` | höchstens so viele Bausteine aus `warum.js` in einem jetzt-Satz |
| `GRUND.FEHLER_CP` | 150 | `unterschied.js` | `zugUrteil`: ab diesem Abstand heißt ein gespielter Zug „Fehler“, darunter „ungenau“ |
| `LAGE_ENTSCHIEDEN_CP` | aus `widerlegung.js` (`Wl.K`) | `widerlegung.js` | ab hier „verliert entscheidend“ statt „kostet … Bauern“ |
| `ZWILLING.SICHER` | 3 | `baum.js` | fehlerfreie Tage, bis ein Paar sicher ist |
| `ZWILLING.MAX` | 40 | `baum.js` | höchstens so viele Paare im Lernstand |
| `NAME_MAX` | 40 | `kette.js` | längster Linien-Name (RU.11) |

## Regeln für die Sätze

1. **Hörbar** (RU.6): Jeder Satz ist ein fester Satz, „Zug, dann fester Rest“ (`{zug} geht hier auch.`) oder „fester Satz: Zug.“
   (`Gesucht war: {zug}.`). Die Stimme spricht den Zug aus seinem eigenen Baustein und den Rest als festen Satz
   (`bausteineVon` trennt einen Zug am Satzanfang ab). Beides zusammen hat das Merkmal `SATZ.mTeil` („Sein letzter Zug: Sd5
   greift den Bauern auf c7 an.“): fester Satz, Zug, dann ein Baustein aus `widerlegung.js`; `bausteineVon` zerlegt es in
   „Sein letzter Zug:“ und „greift den Bauern auf c7 an.“, beide stehen in `RU6_SAETZE`. Ein Zug mitten in einem festen Satz
   kommt sonst nicht vor. „Es folgt …“ mit einer Zugkette gibt es nicht mehr, die Folge
   läuft Zug für Zug mit „Er spielt: …“ / „Du spielst: …“.
2. **Endliche Menge**: Platzhalter außer `{zug}` und `{soll}` (Feld, Figur im Fall, Bauern-Abstand) kommen nur aus endlichen
   Mengen; `RU6_SAETZE` zählt jeden möglichen Satz aus den Daten auf.
3. **Laut ausgeben**: Sätze laufen über `ctx.say`/`ctx.ask` ohne stummes drittes Argument; nur Zuglisten bleiben stumm.
   `tests/ru6.test.mjs` prüft das für diese Schicht, `node tools/check.mjs` meldet neue stumme Coach-Texte (RU.7).
4. **Keine Person**: Der Gegner heißt „er“/„sein“, der Lernende „du“/„dein“; nie ein Spielername.
5. **Nichts geraten**: Jede Bedingung ist am Brett geprüft (`PRUEF_M`, `PRUEF_J`), jeder Verlust kommt aus eingefrorenen
   Werten mit Tiefe ab `GRUND.TIEFE`. Lässt sich ein Grund nicht belegen, entfällt der Satz. Unter `GRUND.AUCH_CP` oder mit
   dem Zug in `ok` heißt es ehrlich „geht auch“. Eine Folge heißt nie „erzwungen“ (es ist nur eine Zeile gespeichert).
6. **Merkmal verrät den Zug nicht**: weder seine SAN (deutsch oder englisch) noch sein Zielfeld; auf Kartenstellungen nie ein
   Satz, der schon im Kartentext steht.
7. **Länge**: höchstens `GRUND.SATZ_MAX` Zeichen je Satz; Linien-Namen höchstens `NAME_MAX`.
8. **Züge**: In den Daten englische SAN bzw. Von-Nach; die Anzeige übersetzt mit `de()` (Sf3 statt Nf3).
9. **Reihenfolge der Erklärkette** (RU.3/RU.10): Urteil über den gespielten Zug (spielbar, ungenau, Fehler, mit Abstand), dann
   was er zulässt, dann die Folge mit Spieler je Zug, auf dem Brett vorgespielt. Bei „Unterschied zeigen“ zuerst
   `KARTE.zeige`, dann Unterschied, Zug dort, Grund.
10. **Fester Text gilt ab Textschluss**: Neue oder geänderte feste Sätze brauchen eine neue Vertonung (Abschnitt Neu berechnen).

## Feste Sätze

Vorlagen aus `unterschied.js`; `{zug}` und `{soll}` sind Züge, die übrigen Platzhalter Bausteine aus endlichen Mengen.
`tests/ru8.test.mjs` prüft, dass jede Vorlage hier wörtlich steht.

**`SATZ`** (Gründe; `m…` Merkmal, `j…` jetzt, `h…` der Zug hier, `d…` der Zug dort):

| Schlüssel | Vorlage |
|---|---|
| `mStart` | Die Partie beginnt, du hast Weiß. |
| `mZug` | {zug} war sein letzter Zug. |
| `mTeil` | Sein letzter Zug: {zug} {teil}. |
| `mSchach` | Er hat dir gerade Schach gegeben. |
| `mGeschlagen` | Er hat gerade {ein} geschlagen. |
| `mFigur` | Er hat gerade mit {dat} gezogen. |
| `jZurueck` | {zug} schlägt zurück: Er hat gerade auf {z} geschlagen. |
| `jRettet` | {zug} bringt {akk} von {z} in Sicherheit, sein letzter Zug greift dort an. |
| `jDeckt` | {zug} deckt {akk} auf {z}, sein letzter Zug greift dort an. |
| `jFrei` | {zug} geht erst jetzt: Er hat das Feld {f} geräumt. |
| `jGeraeumt` | {zug} geht jetzt, weil {dein} das Feld {f} geräumt hat. |
| `jHebel` | {zug} setzt den Hebel gegen den Bauern auf {z}. |
| `jGedeckt` | Auf {z} ist {nom} gedeckt. |
| `jSicher` | Auf {z} greift keine Figur {akk} an. |
| `hAuch` | {zug} geht hier auch. |
| `hKostet` | {zug} kostet hier {cp} Bauern. |
| `hEntscheidend` | {zug} verliert hier entscheidend. |
| `dAuch` | {zug} geht dort auch. |
| `dKostet` | {zug} kostet dort {cp} Bauern. |
| `dEntscheidend` | {zug} verliert dort entscheidend. |
| `dNicht` | {zug} geht dort nicht. |
| `dWeg` | {zug} geht dort nicht: Auf {f} steht dort {kein}. |
| `dBesetzt` | {zug} geht dort nicht: Auf {f} steht dort schon eine eigene Figur. |
| `dGesperrt` | {zug} geht dort nicht: Der Weg über {f} ist dort versperrt. |
| `hNicht` | {zug} geht hier nicht. |
| `hWeg` | {zug} geht hier nicht: Auf {f} steht {kein}. |
| `hBesetzt` | {zug} geht hier nicht: Auf {f} steht schon eine eigene Figur. |
| `hGesperrt` | {zug} geht hier nicht: Der Weg über {f} ist versperrt. |

Dazu die Sätze des sichtbaren Unterschieds (Abschnitt Sichtbarer Unterschied) und die übernommenen Texte (`begleiter.json`,
Bausteine aus `widerlegung.js` und `warum.js`), die unverändert gesprochen werden.

**`KARTE`** (Musterkarten, RU.3/RU.10):

| Schlüssel | Vorlage |
|---|---|
| `frage` | Dein Zug. Welcher Zug setzt das Muster jetzt um? |
| `richtig` | Richtig. |
| `gesucht` | Gesucht war: {zug}. |
| `auch` | {zug} geht hier auch. Das Muster ist aber: {soll}. |
| `aehnlich` | {zug} ist der Zug aus einer ähnlichen Stellung. |
| `dann` | So geht es weiter. |
| `dannZug` | Dann kommt: {zug}. |
| `zeige` | Sieht fast gleich aus, aber hier ist ein anderer Zug richtig. |
| `dortZug` | Hier spielst du: {zug}. |
| `zurueck` | Zurück zur Karte. |
| `spielbar` | {zug} ist spielbar. |
| `ungenau` | {zug} ist ungenau. |
| `fehler` | {zug} ist ein Fehler. |
| `laesst` | {zug} lässt du damit zu. |
| `er` | Er spielt: {zug}. |
| `du` | Du spielst: {zug}. |

**`UEBUNG`** (Tipp, Verwechslung und kurzer Unterschied in Sparring, Kofferpacken und Zugkarten, RU.4):

| Schlüssel | Vorlage |
|---|---|
| `tipp` | Woran erkennst du die Stellung? |
| `figur` | Diese Figur zieht. |
| `zug` | Gesucht ist: {zug}. |
| `verwechselt` | {zug} ist der Zug aus einer ähnlichen Stellung. |
| `dort` | Dort spielst du: {zug}. |
| `aehnlich` | Ähnliche Stellung, dort spielst du: {zug}. |

**`ZW`** (Zwillinge, RU.5; `keine`, `offen`, `neu` stehen im Kopf der Auswahl):

| Schlüssel | Vorlage |
|---|---|
| `start` | Zwei Stellungen, die fast gleich aussehen. In jeder gehört ein anderer Zug. |
| `trio` | Drei Stellungen, die fast gleich aussehen. In jeder gehört ein anderer Zug. |
| `frage` | Dein Zug. Welcher Zug gehört in diese Stellung? |
| `richtig` | Richtig. |
| `falsch` | Gesucht war: {zug}. |
| `unterschied` | Der Unterschied: |
| `wechsel` | Jetzt beide Stellungen im Wechsel. |
| `hier` | Hier spielst du: {zug}. |
| `sicher` | Fehlerfrei. Das Paar sitzt jetzt sicher. |
| `morgen` | Fehlerfrei. Morgen kommt das Paar noch einmal. |
| `mitTipp` | Mit Tipp gelöst. Das Paar kommt wieder. |
| `fehler` | Noch nicht fehlerfrei. Das Paar kommt bald wieder. |
| `fehlt` | Diese Stellungen stehen nicht mehr im Repertoire. |
| `keine` | Für diese Farbe sind keine ähnlichen Stellungen gefunden. |
| `offen` | Zuerst die Stellungen, die du verwechselt hast. |
| `neu` | Noch keine Verwechslung. Hier sind die Stellungen, die sich am meisten ähneln. |

`ZW_OHNE` (`baum.js`): „Die Daten zu ähnlichen Stellungen sind nicht geladen.“

**Listen für die Stimme** (`tools/stimme.mjs`):

| Liste | Datei | Inhalt | Zahl (29.12.) | Paket |
|---|---|---|---:|---|
| `RU6_SAETZE(unterschied.json, repertoire.json)` | `unterschied.js` | jeder Satz-Baustein aus `SATZ`, `KARTE`, `UEBUNG`, `ZW`, `ZW_OHNE`, allen Abständen und allen Sätzen, die die Daten bilden können (Merkmal, jetzt, Gründe, Unterschied), Züge abgetrennt; etwa 40 s | 3 568 | `ur` |
| `RU9_SAETZE` | `kette.js` | `QUELLE_SATZ`, `URTEIL_SATZ`, `TON` (RU.7) und die Bewertungssätze von `wertSatz` | 43 | `ru` |
| `RU11_NAMEN(linien.json)` | `kette.js` | Linien-Namen (RU.11); stehen heute nur im Kopf und werden noch nicht gesprochen | 81 | – |

Aufruf in `tools/stimme.mjs` (Einbau durch den Integrator, `wiring`):
`for(const t of Ur.RU6_SAETZE(json('unterschied.json'),json('repertoire.json')))neu('ur',t);` und
`for(const t of RU9_SAETZE)neu('ru',t);`.

## Abdeckung je System

Stellungen mit eigenem Zug und was `unterschied.json` zu ihnen hat (Stand 29.12., `unterschied.json` aus RU.2/RU.10). „dortHier“
heißt: Bei mindestens einer Verwandten ist ihr Zug hier spielbar und bewertet; „alle vier“: Merkmal, jetzt, dortHier und
hierDort. Eine Stellung ohne jetzt-Satz hat keine am Brett belegbare Bedingung; ohne dortHier ist kein Zug einer Verwandten
hier spielbar.

| Farbe | System | Stellungen | Merkmal | jetzt | Verwandte | dortHier | hierDort | alle vier |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Weiß | (Grundstellung) | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Weiß | Londoner System | 487 | 487 | 471 | 487 | 474 | 487 | 459 |
| Weiß | Italienisch | 627 | 627 | 615 | 627 | 594 | 627 | 583 |
| Schwarz | Caro-Kann | 401 | 401 | 397 | 401 | 365 | 401 | 361 |
| Schwarz | Slawisch | 306 | 306 | 305 | 306 | 295 | 306 | 294 |
| Schwarz | Gegen Nebenzüge (1.c4, 1.Sf3 …) | 369 | 369 | 366 | 369 | 357 | 369 | 354 |
| Schwarz | Beschleunigter Drache (später) | 159 | 159 | 159 | 159 | 149 | 159 | 149 |

Zusammen Weiß 1 115 Stellungen (1 043 mit allen vier), Schwarz 1 235 (1 158). Alle 16 Musterkarten haben Gründe. Die Tabelle
erzeugt `node tools/unterschied.mjs --abdeckung` (ohne Engine, schreibt nichts, etwa 2 s).

## Neu berechnen

Nach jeder Änderung an `repertoire.json` (neue oder geänderte Repertoire-Züge, `ok`, Notizen), an `begleiter.json`, `warum.json`
oder an den Musterkarten:

```bash
STOCKFISH=$HOME/.local/bin/stockfish node tools/unterschied.mjs > log   # Werte, Folgen und Texte; 16 Prozesse mit je einem Faden
node tools/unterschied.mjs --texte                                      # nur Merkmal und jetzt neu, ohne Engine
node tools/unterschied.mjs --abdeckung                                  # Tabelle für den Abschnitt Abdeckung
node --test tests/unterschied*.test.mjs tests/ru*.test.mjs              # Daten gegen Baum und Werte prüfen
```

1. Der volle Lauf ist fortsetzbar: Schon gerechnete Stellungen bleiben in `unterschied-wert.json`, Stockfish rechnet nur, was
   fehlt (alles neu: rund 20 Minuten). Schlüssel ist die EPD, darum übersteht `unterschied.json` neue Knoten-Kennungen; ein
   Eintrag, dessen Zug `z` nicht mehr zum Baum passt, wird beim Lauf ersetzt und liefert bis dahin `null` (die Übungen laufen
   ohne Gründe weiter).
2. `--texte` reicht, wenn sich nur Texte geändert haben (Notizen, `begleiter.json`, `warum.json`, Kartentexte), nicht die Züge.
3. Abdeckung oben mit `--abdeckung` ersetzen; Statusbericht der Spur nachführen.
4. **Neu vertonen**: `RU6_SAETZE` hängt an den Daten. Nach jeder neuen `unterschied.json` oder `repertoire.json` `tools/stimme.mjs`
   laufen lassen (nur neue Bausteine werden gesprochen; Paket `ur`). Neue feste Sätze in `kette.js` kommen über `RU9_SAETZE`
   (Paket `ru`).
5. Die App lädt `unterschied.json` (nicht `unterschied-wert.json`); damit Geräte die neue Fassung holen, hebt der Integrator die
   Cache-Nummer in `sw.js` und `app.js` an.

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

`tests/ru3.test.mjs` bis `tests/ru11.test.mjs`: je Punkt die Abnahme aus TASKS.md (Musterkarten, Übungsformen, Zwillinge,
hörbar, Ton-Lücken, Buch und Engine, Sichtbarkeit, Linien-Namen); `tests/ru-sicht.mjs` und `tests/ru4-sicht.mjs` im Browser.
`tests/ru8.test.mjs`: Diese Datei nennt jede Konstante (`MASS`, `GRUND`, `ZWILLING`, `NAME_MAX`), jede Satzliste und jede
Vorlage aus `SATZ`, `KARTE`, `UEBUNG`, `ZW` wörtlich, und die Abdeckungstabelle hat jedes System beider Farben.
