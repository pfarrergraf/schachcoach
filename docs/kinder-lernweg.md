# Lernweg für Kinder (`kinder/stufen.js`, `kinder/stufen/*.json`, `kinder/pruefung.js`)

PLAN.md, Abschnitt 24, Punkte 2, 3 und 6: eine Einstufung am Anfang, ein Lernweg in Stufen und Texte für vier
Altersgruppen. Dieses Dokument begründet die Reihenfolge, nennt die Quellen zur Didaktik, zählt die festen Sätze für die
Vertonung und hält fest, was offen ist. Die Schnittstelle steht in TASKS.md („Schnittstelle der Kinder-Spuren“), die
Oberfläche in [kinder.md](kinder.md), Gegner und Turnier (Stufe 6) in [kinder-gegner.md](kinder-gegner.md).

| Datei | Inhalt | Tests (Gate) |
|---|---|---|
| `kinder/pruefung.js`, `kinder/pruefung.json` | Einstufung: 69 Aufgaben zu 23 Themen der Stufen 0 bis 4 | `tests/kl-pruefung.test.mjs` |
| `kinder/stufen.js` | `STUFEN`, `NAMEN`, `laden`, `lektionen`, `richtig`, `text` | `tests/kl-stufen.test.mjs` |
| `kinder/stufen/0.json` bis `5.json` | Lektionen der Stufen 0 bis 5 | `tests/kl-stufen.test.mjs` |
| `tools/kinder.mjs` | Bau und Prüfung der Lösungen mit chess.js und Stockfish, nur vorab | – (das Gate rechnet nichts) |

## Reihenfolge der Stufen

| Stufe | Titel (`k8`) | Themen | Lektionen | Aufgaben | Spiele |
|---|---|---|---|---|---|
| 0 | So ziehen die Figuren | Turm, Läufer, Dame, König, Springer, Bauer, Schlagen | 7 | 28 | 7 |
| 1 | Schach, Matt und Sonderregeln | Schach, Abwehr, Matt, Patt, Rochade, Umwandlung, en passant | 7 | 28 | 7 |
| 2 | Nichts verschenken | Wert, gedeckt, ungedeckt, Tausch, „Was will er?“ | 10 | 40 | 10 |
| 3 | Matt setzen | Matt in einem Zug, Dame und König, zwei Türme, Grundreihe, Schäfermatt | 10 | 40 | 10 |
| 4 | Erste Taktik | Gabel, Fesselung, Spieß, Abzug | 8 | 32 | 8 |
| 5 | Die Eröffnung | Mitte, Entwicklung, Italienisch, Schwarz gegen 1. e4 und 1. d4, Fallen | 9 | 42 | 9 |
| 6 | Dein erstes Turnier (KG) | Uhr, berührt – geführt, Mitschreiben, Remis, Ruhe | 9 | 49 | – |

Aufgaben zählen `zusammen` und `allein`; jede Lektion hat dazu eine Vorführung (`zeig`). Stufe 6 liegt in
`kinder/turnier.js` (`REGELN`) und gehört der Spur KG.

### Warum diese Reihenfolge

Jede Stufe braucht nur, was die Stufen davor schon geübt haben. Die Reihenfolge folgt diesen Voraussetzungen, nicht
einer fremden Vorlage.

- **Stufe 0 vor allem anderen.** Wer nicht sicher weiß, wohin eine Figur ziehen darf, kann weder Schach erkennen noch
  eine Drohung sehen. Die langschrittigen Figuren kommen zuerst (Turm: Linie und Reihe; Läufer: Schräge; Dame als
  beides zusammen), dann der König als Dame mit nur einem Schritt. Springer und Bauer folgen, weil sie von diesem Muster
  abweichen: Der Springer springt, der Bauer schlägt anders, als er zieht. „Schlagen“ schließt die Stufe ab, weil es alle Figuren braucht.
- **Stufe 1: Regeln, ohne die keine Partie endet.** Schach baut auf den Zügen auf (welche Figur greift den König an?),
  Abwehr auf Schach, Matt auf Abwehr (keine Abwehr hilft), Patt als Gegenstück zu Matt. Rochade, Umwandlung und
  en passant sind Sonderzüge, die ein Kind in seiner ersten Partie trifft; sie stehen am Ende, weil sie selten sind.
- **Stufe 2 vor dem Mattsetzen.** Anfängerpartien werden meist durch verschenkte Figuren entschieden, nicht durch
  Pläne. Deshalb kommt „Nichts verschenken“ vor jedem Angriff: erst die Werte (sonst gibt es kein „mehr“ oder
  „weniger“), dann gedeckt und ungedeckt, dann der Tausch (Angreifer und Verteidiger zählen), zuletzt „Was will er?“
  als Frage vor jedem eigenen Zug. Die Stufe ist das Herz des Piloten (8 bis 10 Jahre).
- **Stufe 3: Matt setzen.** Erst Matt in einem Zug (Muster sehen), dann die zwei Grundtechniken gegen den nackten
  König (Dame und König mit dem Patt als Falle; zwei Türme als Treppe), dann die zwei Matts, die in Kinderpartien am
  häufigsten vorkommen: Grundreihe (setzen und mit einem Luftloch verhindern) und Schäfermatt (setzen und als Schwarz
  abwehren). Das Abwehren braucht Stufe 2 (Drohung erkennen).
- **Stufe 4: Taktik erst, wenn Werte und Schach sitzen.** Eine Gabel lohnt nur, wenn das Kind weiß, was die
  getroffenen Figuren wert sind; Spieß und Abzug arbeiten meist mit Schach. Die Gabel kommt zuerst, weil sie am
  leichtesten zu sehen ist; Fesselung, Spieß und Abzug sind Linienmotive und bauen aufeinander auf.
- **Stufe 5: Eröffnung zuletzt.** Eröffnungsregeln (Mitte, Figuren herausbringen, Rochade) begründen sich mit Stufe 2
  bis 4: keine Figur hängen lassen, den König vor Mattbildern schützen. Italienisch mit Weiß bis Zug 6 und je eine
  Antwort mit Schwarz (1…e5, 1…d5) genügen für das erste Turnier. Die Fallen am Ende zeigen, wie die Regeln vor
  schnellen Verlusten schützen.
- **Stufe 6: Turnierwissen** (KG) folgt auf Stufe 5, weil es ein Kind betrifft, das schon ganze Partien spielt.

### Aufbau einer Lektion

Jede Lektion hat dieselbe Folge: `zeig` (vorführen, das Kind schaut zu), `zusammen` (erste Aufgabe mit Pfeilen oder
markierten Feldern als Hilfe vorab), dreimal `allein` (ohne Hilfe, Tipp auf Wunsch, Erklärung `warum` nach der Antwort),
`spiel` (eine kurze Partie ab einer Stellung mit einem Ziel: `matt`, `mehr` oder `halten`). In Stufe 5 gibt es meist
viermal `allein`, bei Italienisch und Schwarz gegen 1. e4 dreimal. Stufe 0 und 1 haben je Thema eine Lektion, Stufe 2
bis 4 je Thema zwei; in Stufe 5 haben Entwicklung, Italienisch und Fallen zwei, die übrigen Themen eine. Die
Stellungen der Lektionen und der Prüfung sind verschieden, die Übung verrät die Prüfung nicht.

### Einstieg über die Prüfung

Die Prüfung beginnt in der Mitte (Stufe 2) und prüft Blöcke von bis zu vier Aufgaben zu verschiedenen Themen einer
Stufe; bestanden heißt eine Stufe höher, sonst eine tiefer, bis die Grenze steht. Ergebnis ist die erste Stufe, die
noch nicht sitzt; sitzt alles bis Stufe 4, beginnt das Kind mit Stufe 5. Ein einzelner Fehler senkt die Stufe nicht.
Einzelheiten, Simulation und Treffer in `lanes/status/kl.md` (Abschnitt KL.1).

### Altersgruppen

`k8` (8 bis 10) ist die Grundform: höchstens 12 Wörter je Satz. `k5` (5 bis 7) ist kürzer (höchstens 8 Wörter,
höchstens 4 Sätze, nie mehr Wörter als `k8`) und nennt lieber die Figur als das Feld. `k11` (11 bis 13) gibt einen Satz
mehr Hintergrund, `k14` (ab 14) ist sachlich und erklärt Fachwörter wie Linie, Reihe und Diagonale. Alle Gruppen sagen
dieselben Tatsachen über die Stellung. Für alle gilt: ein Gedanke je Satz, kein „Dann“ am Satzanfang, keine
Verniedlichung, kein Lob ohne Grund, Fachwörter beim ersten Mal erklärt. Das Gate prüft diese Grenzen
(`tests/kl-stufen.test.mjs`); ein zweiter Durchgang von Hand prüfte nur die Sprache.

## Quellen zur Didaktik

Stufen, Stellungen, Geschichten und Texte sind eigene Arbeit. Keine Stufe, kein Level, keine Stellung und kein Text
stammt aus einem anderen Kurs, Buch oder einer Lern-App. Die Quellen stützen nur allgemeine Grundsätze; die vollständigen
Angaben stehen in [forschung/paedagogik.md](forschung/paedagogik.md) und [forschung/lehrplan.md](forschung/lehrplan.md).

| Grundsatz | Umsetzung im Lernweg | Quelle |
|---|---|---|
| Abrufen festigt mehr als Wiederlesen | jede Lektion endet in Aufgaben ohne Hilfe; Erklärung erst nach der Antwort | Roediger, Karpicke: Test-Enhanced Learning (2006); Dunlosky u. a.: Improving Students' Learning With Effective Learning Techniques (2013) |
| Verteilte Wiederholung | jeder Schritt hat eine `id`, die Wiederholung läuft über `lernen.js` | Cepeda u. a.: Spacing Effects in Learning (2008); Rawson, Dunlosky: Successive Relearning (2022) |
| Wünschenswerte Schwierigkeiten | drei Aufgaben „allein“ mit verschiedenen Stellungen statt einer vorgemachten | Bjork, Bjork: Making Things Hard on Yourself, But in a Good Way (2011) |
| Aus Fehlern lernen, wenn die Rückmeldung sofort kommt | `warum` nach jeder Antwort, auch nach der richtigen | Metcalfe: Learning from Errors (2017) |
| Wenig gleichzeitige Last, keine doppelte Information | ein Gedanke je Satz, kurze Sätze, Hilfe vorab nur in `zusammen` | Kalyuga, Chandler, Sweller (2004); Leahy, Sweller (2016) |
| Schach wird über Muster gelernt | Matt- und Taktikbilder in vielen eigenen Stellungen, je Thema mehrere Lektionen | Chase, Simon: Perception in chess (1973); Gobet, Jansen: Training in chess (2006) |
| Kleine Schritte, weiter erst, wenn eine Stufe sitzt | Stufen mit Voraussetzungen, Einstufung durch die Prüfung | Arbeitsweise der Stappenmethode (in `forschung/lehrplan.md`), nur die Arbeitsweise, nicht ihre Stufen oder Lektionen |
| Selbstbestimmung, kein leeres Lob | Lob nur mit Grund, Ergebnis der Prüfung ohne Zahl oder Note | Ryan, Deci: Self-determination theory (2000) |

## Feste Sätze für die Vertonung

Gezählt mit einem Skript über die JSON-Dateien (Stand KL.5, Commit `1b12942`). Ein **Text** ist ein Textfeld
(`titel`, `ziel`, `text`, `hilfe`, `warum`, jeder Eintrag in `wahl`; in `pruefung.json` jedes Feld mit `k8`).
**Verschiedene Sätze**: Texte geteilt nach `.`, `!`, `?` oder `…` mit folgendem Leerzeichen; was in „…“ steht, bleibt
im Satz. Gleiche Sätze in mehreren Texten zählen einmal.

| Datei | Gruppe | Texte | verschiedene Texte | verschiedene Sätze |
|---|---|---|---|---|
| `kinder/pruefung.json` | k8 | 124 | 122 | 188 |
| `kinder/stufen/0.json` | k8 | 119 | 107 | 163 |
| | k5 | 119 | 106 | 153 |
| | k11 | 119 | 107 | 233 |
| | k14 | 119 | 107 | 154 |
| `kinder/stufen/1.json` | k8 | 143 | 114 | 182 |
| | k5 | 143 | 111 | 168 |
| | k11 | 143 | 114 | 210 |
| | k14 | 143 | 114 | 157 |
| `kinder/stufen/2.json` | k8 | 170 | 169 | 262 |
| | k5 | 170 | 161 | 222 |
| | k11 | 170 | 170 | 288 |
| | k14 | 170 | 170 | 233 |
| `kinder/stufen/3.json` | k8 | 170 | 160 | 250 |
| | k5 | 170 | 157 | 229 |
| | k11 | 170 | 160 | 252 |
| | k14 | 170 | 159 | 198 |
| `kinder/stufen/4.json` | k8 | 136 | 134 | 193 |
| `kinder/stufen/5.json` | k8 | 171 | 169 | 281 |

Über alle Dateien (gleiche Sätze in mehreren Dateien einmal): `k8` 1467, `k5` 758, `k11` 970, `k14` 739 verschiedene
Sätze, über alle Gruppen zusammen **3154**. Was ein Kind hört, wenn seine Gruppe fehlt und `k8` gilt (Stufe 4 und 5,
Prüfung): `k5` 1395, `k11` 1600, `k14` 1387 verschiedene Sätze.

Dazu Sätze, die im Code stehen und nicht in den JSON-Dateien:

- `STUFEN[].titel` (`kinder/stufen.js`): sieben Titel in `k8`, für Stufe 0 bis 3 dazu `k5`, `k11`, `k14`.
- `NAMEN` (`kinder/stufen.js`): 39 Themennamen, Bausteine des Ergebnissatzes.
- Ergebnissatz (`kinder/pruefung.js`, `ergebnis`), nur `k8`: „Das klappt schon: X und Y.“ mit Namen aus `NAMEN`,
  „Wir fangen ganz vorne an.“, „Zuerst lernst du, wie die Figuren ziehen.“, „Als Nächstes lernst du die Eröffnung.“,
  „Wir starten mit: <Stufentitel>.“ Die Sätze mit Lücke lassen sich nur in Teilen vertonen (Satzanfang, Namen, Titel).

## Offene Punkte

- **Vertonung.** Keiner der gezählten Sätze ist vertont; `tools/stimme.mjs` liest `kinder/` nicht. Auf Wunsch liefert
  die Spur ein `texte()` wie `vtTexte`, das alle festen Sätze je Gruppe ausgibt.
- **Gruppen für Stufe 4 und 5.** Texte in `k5`, `k11` und `k14` gibt es für Stufe 0 bis 3 (KL.5); Stufe 4 und 5 haben
  nur `k8`, `lektionen(4|5, 'k5')` liefert `k8`. Der Vollständigkeitstest (`FERTIG` in `tests/kl-stufen.test.mjs`)
  wächst mit, sobald sie geschrieben sind.
- **Prüfung und Ergebnissatz nur in `k8`.** `kinder/pruefung.json` und der Ergebnissatz haben keine Fassung für `k5`,
  `k11`, `k14`; ein Kind von 5 bis 7 liest in der Einstufung längere Sätze als in den Lektionen.
- **Gegnerplan in `schaefermatt-2-spiel`.** Das Kind spielt Schwarz ab 1. e4 und soll das Schäfermatt abwehren. Das ist
  nur sinnvoll, wenn der Gegner (`kinder/gegner.js`, KG/KZ) das Schäfermatt wirklich versucht (Lc4, Dh5 oder Df3);
  sonst braucht das Spiel einen anderen Plan.
- **Cache-Nummer in `sw.js`.** `kinder/stufen/0.json` bis `5.json` stehen in der Liste `F`; seit KL.5 hat sich der
  Inhalt von `0.json` bis `3.json` geändert. Ob `C` steigen muss, entscheidet der Integrator.
- **Vorführungen prüft das Gate nicht.** Die `zeig`-Schritte der Stufen 4 und 5 sind einmal mit Stockfish nachgespielt;
  ändert jemand eine Vorführung, muss er sie erneut prüfen (`tools/kinder.mjs`, vorab, nicht im Gate).
