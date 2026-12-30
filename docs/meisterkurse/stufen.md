# Spielstärken in den Meisterkursen

`kurse/stufen.json` zeigt für die Stellungen der Kurse, was jede Spielstärke dort spielt und wie oft sie damit punktet. Erzeugt mit `node tools/stufen.mjs bauen` aus lokalen Rohdaten, ohne Netz und ohne Engine. Stand: 281 Stellungen, davon 20 Kernstellungen.

## Stufen und gezählte Partien

| Stufe | Wertung des Ziehenden | Partien | Spielerseiten | Partie-Datum | Bedenkzeit (Partien) |
| --- | --- | ---: | ---: | --- | --- |
| 1400 | 1300–1499 Lichess | 190612 | 310790 | 2026.11.01 bis 2026.11.01 | blitz: 127358, klassisch: 2697, rapid: 60557 |
| 1600 | 1500–1699 Lichess | 227807 | 374970 | 2026.11.01 bis 2026.11.01 | blitz: 158080, klassisch: 3618, rapid: 66109 |
| 1800 | 1700–1899 Lichess | 214722 | 351380 | 2026.11.01 bis 2026.11.01 | blitz: 159693, klassisch: 2515, rapid: 52514 |
| 2000 | 1900–2099 Lichess | 144080 | 228404 | 2026.11.01 bis 2026.11.01 | blitz: 114675, klassisch: 937, rapid: 28468 |
| 2200 | 2100–2399 Lichess | 66371 | 104962 | 2026.11.01 bis 2026.11.01 | blitz: 56607, klassisch: 282, rapid: 9482 |
| 2500+ online | 2500– Lichess | 9301405 | 13867087 | 2023.01.01 bis 2025.11.30 | blitz: 8814016, klassisch: 15666, rapid: 471723 |
| GM | GM-Titel am Brett (FIDE) | 36411 | 49504 | 2023.01.01 bis 2026.11.30 | blitz: 6206, klassisch: 24135, rapid: 6070 |

Eine Partie zählt je Stufe einmal; spielen beide Seiten in derselben Stufe, zählt sie dort zwei Spielerseiten. Gezählt wird nur der Zug des Spielers der Stufe, auch gegen stärkere oder schwächere Gegner. Die Lücke 2400–2499 ist gewollt.

**Lichess-Zahlen liegen höher als FIDE-Zahlen**; eine feste Umrechnung gibt es nicht. Die Stufen 1400 bis **2500+ online** sind Lichess-Wertungen, **GM** ist ausschließlich der GM-Titel am Brett aus den Broadcasts. Lichess- und FIDE-Wertungen stehen nie in derselben Stufe, online und Brett werden nicht addiert. „3000“ kommt praktisch nur online vor und steckt in **2500+ online**.

## Quellen und Lizenzen

- Stufen 1400 bis 2200: `roh/lichess_head.pgn.zst`, der Anfang einer Monatsdatei der [Lichess-Datenbank](https://database.lichess.org/), CC0 (Vorbild `tools/human.py`). Der Dateianfang ist keine zufällige Stichprobe des Monats; der tatsächlich gezählte Zeitraum steht in der Tabelle.
- 2500+ online: `roh/elite/lichess_elite_*.zip`, [Lichess Elite Database von Nikonoel](https://database.nikonoel.fr/), CC0. Die Archive sind schon auf starke Gegner vorgefiltert; gezählt wird zusätzlich nur der Zug eines Spielers ab 2500.
- GM: `roh/elite/lichess_db_broadcast_*.pgn.zst`, [lichess.org, Broadcast-Datenbank](https://database.lichess.org/#broadcasts), CC BY-SA 4.0. Nur im PGN als GM geführte Spieler; Partien ohne Spielort oder mit erkennbarem Online-Turnier fallen weg. Titel werden nicht aus Wertungszahlen geraten.

Quellen und Lizenzen wie in `tools/elite.py`. `human.json` und `elite.json` werden nicht benutzt und nicht verändert, die Carlsen-Dateien nicht gezählt.

## Form von `kurse/stufen.json`

`{v, ply, stufen:[{k, von, bis, art, quelle, partien, seiten, zeitraum, bedenkzeit}], k:{<EPD>:{<stufe>:[n, [[san, anteil, punkte, zahl], …]]}}}`. EPD sind die ersten vier FEN-Felder wie in `human.json`. `n` = Stellungsbesuche der Stufe. Höchstens 4 Züge, jeder ab 3 %, `anteil` abgerundet auf drei Stellen, `zahl` = wie oft der Zug in der Stufe gespielt wurde, `punkte` = Ergebnis des Ziehenden nach diesem Zug (Sieg 1, Remis 0,5, Niederlage 0), **nur wenn der Zug selbst ab 100 Partien hat, sonst `null`**. **Unter n = 100 steht nur `[n]`**, ohne Züge. Fehlt eine Stufe, kam die Stellung dort nicht vor; fehlt die Stellung ganz, ist sie in keiner Stufe erfasst.

## Welche Stellungen

Aus `kurse/plan/eroeffnungen.json`: jede Stellung auf dem Weg `z` zu den 20 Kernstellungen; bei Kursen mit Hauptfilm (zuerst London) jede Stellung der Buchfolge, der Filmpartie und der Meister-Abfragen bis Halbzug 40. Je Kernstellung die Stellungen nach den 3 häufigsten Antworten jeder Stufe (ab n = 100, Vereinigung über die Stufen). Dazu jede Folge `s`, jede `fen` (bis Halbzug 40) und jedes `stat` aus dem Plan, aus `kurse/plan/muster.json` und aus den Kursdateien `kurse/[enm]-*.json`. Kommen Abweichungen, Fallen oder neue Kurse dazu, denselben Befehl wiederholen.

## Wo sich das Spiel der Starken unterscheidet

1. **e-italienisch**, nach 1.e4 (`rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -`): Stufe 1400 spielt am häufigsten **e5** (50 % von n = 99564, 50126 Partien, Punkte 0,48), 2200 nur zu 21 %. Stufe 2200 spielt am häufigsten **c5** (33 % von n = 27099, 8929 Partien, Punkte 0,52), 1400 nur zu 11 %.
2. **e-london**, nach 1.d4 (`rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq -`): Stufe 1400 spielt am häufigsten **d5** (50 % von n = 37286, 18683 Partien, Punkte 0,46), 2200 nur zu 30 %. Stufe 2200 spielt am häufigsten **Nf6** (40 % von n = 15987, 6472 Partien, Punkte 0,5), 1400 nur zu 12 %.
3. **e-italienisch**, nach 1.e4 e5 2.Nf3 Nc6 (`r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -`): Stufe 1400 spielt am häufigsten **Bc4** (43 % von n = 20805, 8989 Partien, Punkte 0,53), 2200 nur zu 35 %. Stufe 2200 spielt am häufigsten **Bb5** (35 % von n = 3183, 1113 Partien, Punkte 0,59), 1400 nur zu 18 %.

## Grenzen

- Monat und Zeitraum: siehe Tabelle. Die Stufen 1400 bis 2200 stammen aus dem Anfang der Lichess-Monatsdatei November 2026 und decken damit nur den in der Tabelle genannten Tag ab; deshalb haben dort viele Stellungen weniger als 100 Partien. Die Rohdatei ist vollständig gezählt (sie endet am selben Tag); mehr Tage zu zählen ist die naheliegende Erweiterung, braucht aber ein längeres Stück der Monatsdatei. 2500+ online und GM stammen aus anderen, längeren Zeiträumen.
- Online gegen Brett: andere Bedenkzeiten, andere Gegnerauswahl. Unterschiede zwischen 2500+ online und GM sind keine reine Stärkefrage.
- Kleine Mengen: unter n = 100 keine Anteile, unter 100 Partien eines Zuges keine Punktquote. Auch darüber ist ein Punktwert nur ein Ergebnis, keine Bewertung des Zuges.
- n zählt Stellungsbesuche, nicht Personen; Zugumstellungen landen in derselben Stellung, Wiederholungen zählen erneut.
- Kein Bullet (Basis + 40 × Inkrement unter 180 Sekunden), keine ungewerteten Online-Partien, keine BOT-Partien, nur Standard aus der Grundstellung, nur beendete Partien mit legaler Hauptfolge bis Halbzug 40. Klassisch heißt hier geschätzte Dauer ab 1500 Sekunden.

## Wiederholen

```sh
node tools/stufen.mjs bauen                          # Rohdaten unter ~/.local/share/schachcoach/roh
node tools/stufen.mjs schluessel > /tmp/schluessel.json  # nur die Stellungsliste
node tools/stufen.mjs bauen --schluessel /tmp/schluessel.json --worker 8
```

Braucht Node.js, `zstd` und `unzip`. Zwischenstände (eine kleine Datei je Quelle und Stellungsliste) liegen nur unter `/tmp/schachcoach-kurse/stufen/` oder `~/.local/share/schachcoach/kurse/stufen/`, nie im Repo; ein abgebrochener Lauf zählt nur die fehlenden Quellen nach. Diese Fassung: direkt aus den Rohdaten, 90 Teilläufe.
