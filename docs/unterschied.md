# Repertoire: Stellung wiedererkennen und unterscheiden (`unterschied.js`)

PLAN.md, Abschnitt 17; Aufgaben in TASKS.md, Abschnitt RU. Wo das Repertoire einen Zug erwartet, nennt die App, woran man
die Stellung erkennt, worin sie sich von verwandten Stellungen unterscheidet und welche Verwechslung droht.

Stand: RU.1 (Verwandte und sichtbarer Unterschied). Gründe (`unterschied.json`), Einbau, Stimme und die Liste der festen
Sätze folgen mit RU.2 bis RU.8.

## API (rein, ohne DOM, Speicher und Engine)

| Funktion | Aufgabe |
|---|---|
| `stellungen(B)` | alle Stellungen des Baums mit eigenem Zug, einmal vorbereitet (am Baum `B.ru` zwischengespeichert): `{id, fen, pfad, ply, zug, ok, letzt, karte, sys}` |
| `naehe(a,b)` | Nähe zweier Stellungen: `{naehe, eigen, gegner, bauern, pfad}`, alle Werte zwischen 0 und 1, symmetrisch |
| `verwandte(B,id,{n})` | die nächsten Verwandten: `[{id, zug, naehe, eigen, gegner, bauern, pfad, karte, legalHier, legalDort, unterschied}]` |
| `alleVerwandte(B)` | `Map` Knoten-ID → Verwandte, über den ganzen Baum (beide Farben zusammen rund 2 s) |
| `unterschied(hier,dort,{seite,max})` | sichtbarer Unterschied als Liste `[{art, farbe, figur, hier, dort, felder, text}]`, höchstens drei |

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

## Prüfung

`tests/unterschied.test.mjs`: Pflichtfall aus PLAN 17 (Musterkarte „Springer e5 und f4“) findet die Stellungen der Karten
„Die Londoner Pyramide“ und „Das Läuferopfer auf h7“; jede genannte Figur steht über den ganzen Baum beider Farben
wirklich auf dem genannten Feld; alle Systeme beider Farben haben Verwandte; Laufzeit über den ganzen Baum unter 5 s;
das Modul ist rein; diese Datei nennt alle Konstanten aus `MASS`.
