# Spur PW – Prüfwerkzeuge und geprüfte Stellungen

## Nächster Schritt

Nach Übernahme des Commitauftrags mit PW.3 beginnen: `tools/kontrast.mjs`, `kontrast.json`, `pruef.json`.
Datenvertrag: `docs/vision-2500/PLAN.md`, Abschnitt 5 „Geprüfte Stellungen“ und Abschnitt 6, PW.3/PW.4.
Je Datei mindestens 600 Stellungen mit beiden Urteilen; zusätzlich 600 Prüfaufgaben in `pruef.json`.
Quelle ausschließlich Lichess-Aufgabentabelle (CC0), Rohdaten nach `/tmp/schachcoach-pw/`.
Verschiedene Partien, keine geteilte Stellung mit Prüfdatei oder `puzzles.json`; Anteile Schlagzug/Schach je Klasse
höchstens zehn Prozentpunkte auseinander. Jede Angabe mit nativer Tiefe 20 belegen.
Immer `STOCKFISH=$HOME/.local/bin/stockfish` setzen, insgesamt höchstens 16 Fäden. Keine Tabu-Pfade öffnen.
PW.1/PW.2 sind in dieser Runde abgeschlossen und gemeinsam zur Übernahme vorbereitet. PW.4 folgt nach PW.3.

## Runde 28.12.2026, Konto x2 – PW.1 und PW.2

- Alle **170 Widerlegungen** erfasst, einschließlich Nebenrunden, späterer Züge und Endstellungen.
- **708 benötigte Stellungen vollständig belegt**, alle legalen Züge mit nativer Stockfish-Tiefe 20.
  `wider-wert.json` enthält insgesamt 724 Belege; 16 frühere Stellungen bleiben für die Korrekturhistorie erhalten.
- Native Engine `$HOME/.local/bin/stockfish`, dev-20261224-eddeb1ef; maximal 16 Prozesse mit je einem Faden.
  Kein paralleler weiterer Engine-Lauf, keine GPU, keine Downloads, keine Live-Aufrufe.
- Erste vollständige Rechnung: neun zu schwache Bestrafungszüge in acht Lektionen. Alle neun behoben;
  neue Zweige und Endstellungen erneut vollständig gerechnet. Hauptzüge und Lernweg unverändert.
- `tools/check.mjs` liest die Belege. Ein fehlender/ungültiger Beleg oder mehr als 60 rohe cp Verlust bei
  irgendeinem Bestrafungszug ist ein harter Fehler; keine Dämpfung in Gewinnstellungen, kein Rechnen im Gate.
  `WF` erlaubt wie `BF`/`LF` eine eigene Prüfdatei für isolierte Tests. Lektionsfilter gelten auch hier.
- Die **45 schwächeren Verteidigungszüge** stehen unten und mit eindeutiger FEN in `lanes/status/pw-wider.json`.
  Sie erzeugen ausdrücklich keinen zusätzlichen Hinweis in `check.mjs`.
- Beste Verteidigungen in den geänderten längeren Folgen zuerst gezeigt. Weiter erwähnte schwächere
  Antworten in den Texten als solche benannt. Einige Folgen enden früher nach der besten Verteidigung;
  deren Endstellungen sind ebenfalls belegt.
- Zwei neue Regressionstests in `tests/wider-cli.test.mjs`: vollständige Produktionsbelege und echtes CLI-Gate
  (60/61 cp auch beim zweiten Bestrafungszug, fehlende Endstellung, fehlende Datei, schwache Verteidigung ohne Hinweis).
  Kindprozessausgaben direkt in eine temporäre Datei: Sandbox liefert bei Pipes leere Ausgabe.
- Zwei durch die neuen Folgen benötigte Filmwerte in `tools/filme-wert.json` aus denselben vollständigen
  nativen Belegen ergänzt (cp aus Sicht Weiß, Tiefe, bester UCI-Zug und zweitbester Wert). Keine neue Rechnung.
- Zwei O3-Tests prüfen nun mindestens 300 cp belegten Nachteil nach bester Verteidigung, statt sofortigen
  Materialverlust gegen schwächere Verteidigung vorauszusetzen. Film- und O3-Regressionen sind grün.
- PW.1 und PW.2 in TASKS.md ausschließlich abgehakt. Sonstige Shared Files unverändert.

## Korrekturen: alter und neuer Wert

Werte aus Sicht der ziehenden Seite, rohe cp. Klammer = Abstand zum Bestzug.
Der neue Wert gehört zum letzten Bestrafungszug der neuen Folge; der Zweig kann sich geändert haben.
Alle alten und neuen Stellungen sowie Zugwerte: `lanes/status/pw-korrekturen.json`.

| Folge | Alter Fehlerzug | Alt cp / best (Verlust) | Neue Folge | Letzter Bestrafungszug: neu cp / best (Verlust) |
|---|---|---:|---|---:|
| `london-queen-trap~0:12:Qa4` | Dxa1 | 639 / 703 (64) | Dxb2 Lxc4 | Dxb2: 595 / 595 (0) |
| `skandi-qd6~1:8:Nf3` | Lg4 | -137 / -72 (65) | Sf6 | Sf6: -72 / -72 (0) |
| `stafford~0:14:O-O` | Dh4 | -72 / -4 (68) | Dd6 | Dd6: -4 / -4 (0) |
| `stafford~1:14:Be3` | Lxg4 | -180 / -8 (172) | Lxe3 | Lxe3: -8 / -8 (0) |
| `offen-schottisch~3:9:Qe7` | Te1 | 29 / 302 (273) | 0-0 Sg4 | 0-0: 178 / 178 (0) |
| `slav-main~3:19:Nfg4` | Sxe5 | 554 / 713 (159) | f3 Td8 | f3: 357 / 357 (0) |
| `slav-trap-c4~1:21:Be7` | Sxe6 | 549 / 650 (101) | Dxf7+ Kd7 Dxe6+ | Dxe6+: 650 / 650 (0) |
| `ueb-panow~0:25:Bxe5` | dxe5 | 462 / 615 (153) | Lxh7+ Kh8 Txe5 | Txe5: 615 / 615 (0) |
| `plaene-ital-lg5~0:14:Nxg5` | Lg4 | 24 / 86 (62) | hxg5 Lxg5 Tg8 h4 Lb4 | Lb4: 86 / 86 (0) |

## Schwächere Verteidigungen in den aktuellen Folgen

Auch kleine Abstände werden vollständig aufgeführt. Die Werte sind keine Schwereklassen.
FEN und alle Bestzüge stehen im JSON-Bericht; die Liste dient der redaktionellen Nachvollziehbarkeit.

| Folge | Gezeigt | Beste Verteidigung | Zugwert / best cp | Verlust cp |
|---|---|---|---:|---:|
| `evans-main~1:16:e5` | Ld3 | Lb5 | -88 / -87 | 1 |
| `fried-liver~1:14:Ba4` | Sf3 | Sh3 | -260 / -167 | 93 |
| `blackburne~0:6:Nxe5` | Sxf7 | 0-0 | -808 / -52 | 756 |
| `blackburne~0:6:Nxe5` | Tf1 | d3 | -936 / -775 | 161 |
| `blackburne~0:6:Nxe5` | Le2 | De2 | -9990 / -984 | 9006 |
| `ital-d3-main~0:8:Ng5` | Sxf7 | Sc3 | -260 / -30 | 230 |
| `ital-d3-main~2:14:gxf3` | Kg2 | Kh2 | -149 / -114 | 35 |
| `traxler~1:10:O-O` | d4 | Lc4, Sc3 | -499 / -498 | 1 |
| `london-greek~0:20:Bxh7+` | Sg5+ | Dc2+ | -754 / -437 | 317 |
| `london-greek~0:20:Bxh7+` | Dh5+ | Sf3 | -818 / -757 | 61 |
| `london-queen-trap~0:14:Qxf5` | Dh3 | Lxc4 | -715 / -522 | 193 |
| `london-c3-db6~0:10:Qa4` | Sf3 | e4 | -658 / -652 | 6 |
| `london-sf6-db6~2:8:Qxd4` | Tb1 | Sb5 | -60 / -56 | 4 |
| `london-c5~0:6:Qxd4` | Da4 | Lb5 | -106 / -100 | 6 |
| `london-lf5~0:6:Qb3` | Dxb7 | Sf3 | -233 / -44 | 189 |
| `schottisch-main~0:10:Nc3` | Lxd4 | Sd5 | -590 / -449 | 141 |
| `schottisch-main~0:10:Nc3` | Dxd4 | Ld3 | -599 / -584 | 15 |
| `englund~0:10:Bc3` | Dd2 | Ld2 | -743 / -550 | 193 |
| `englund~0:10:Bc3` | Dxc3 | Sxc3 | -9990 / -777 | 9213 |
| `lasker-trap~0:6:e3` | Lxb4 | fxe3 | -606 / -2 | 604 |
| `stafford~0:10:Bg5` | Lxd8 | De2 | -9980 / -519 | 9461 |
| `stafford~0:12:O-O` | h3 | Lxg4 | 15 / 52 | 37 |
| `petrov-main~1:10:Qe2` | Dxe4+ | c3 | -5 / 11 | 16 |
| `offen-wiener~0:5:Nc6` | Sc6 | Sg6 | -208 / -148 | 60 |
| `ital-sg5-rochade~0:9:d5` | Sxd5 | Sa5 | -180 / -36 | 144 |
| `sizi-drachen-jugoslawisch~0:11:Ng4` | Ld7 | Sc6 | -679 / -527 | 152 |
| `sizi-drachen-lb5~1:11:Ng4` | Ld7 | Sc6 | -679 / -527 | 152 |
| `sweschnikow-falle~0:17:a6` | Ld7 | axb5 | -9990 / -310 | 9680 |
| `caro-vorstoss-schwarz~2:7:e6` | Lg6 | Le4 | -460 / -433 | 27 |
| `caro-vorstoss-schwarz~2:7:e6` | Lxc2 | Le4 | -524 / -481 | 43 |
| `caro-bajonett~1:11:cxd4` | Se7 | Sc6 | -128 / -53 | 75 |
| `caro-abtausch~1:9:Nc6` | Dxd5 | Lb4+ | -171 / -127 | 44 |
| `caro-panow~0:9:Bf5` | g6 | Db6 | -125 / -124 | 1 |
| `caro-panow~1:23:Qd7` | Dxd5 | exd5 | -573 / -531 | 42 |
| `caro-fantasy~0:7:c5` | exd5 | Sf6 | -122 / -113 | 9 |
| `slav-main~2:5:Qxd5` | Da5 | Dd8 | -170 / -166 | 4 |
| `slav-trap-c4~0:11:a6` | axb5 | e6 | -236 / -180 | 56 |
| `slav-trap-c4~1:19:Be7` | Ke8 | Kg8 | -538 / -504 | 34 |
| `muster-laeufer~0:11:Qb6` | Dxb3 | Sxd5 | -142 / -138 | 4 |
| `nimzo-trap-g5~0:15:Qxa2` | Da5 | Da6 | -8 / 0 | 8 |
| `vs-london-trap-b2~0:17:Qxa1` | e6 | e5 | -518 / -208 | 310 |
| `vs-london-trap-b2~0:17:Qxa1` | Le7 | Sh5 | -520 / -502 | 18 |
| `vs-london-trap-b2~0:17:Qxa1` | Dxa2 | Dxf1+ | -812 / -515 | 297 |
| `vs-london-trap-b2~2:7:Nc6` | cxd4 | e5 | -347 / -175 | 172 |
| `plaene-drachen-h5~0:23:Nc4` | h5 | b5 | -102 / -101 | 1 |

## Zusatzauftrag 16 Hinweise aus der vorherigen Runde

Unverändert abgeschlossen: alle 16 Hinweise an 14 Stellungen nativ in Tiefe 20 geprüft,
fünf schwächere `ok`-Alternativen entfernt. Belege: `lanes/status/pw-hinweise.json`.
Die drei verbliebenen Hinweise (`damiano` h4, `fishing-pole` Sg4, `kg-trap` Lc5) tragen bereits `gambit:true`.
Keine neue Entscheidung über Gambitmarkierungen nötig.

## Gate und Übergabe

- `STOCKFISH=$HOME/.local/bin/stockfish W=16 npm run precompute`: Exit 0, keine neuen Stellungen, 1.901 insgesamt;
  `book.json` unverändert.
- `node --test tests/wider.test.mjs tests/wider-cli.test.mjs tests/pw-hinweise.test.mjs`: Exit 0, alle drei Dateisuiten grün.
- `node --test tests/*.test.mjs`: Exit 1; **30 von 31 Dateisuiten grün**, ausschließlich
  `tests/varianten.test.mjs` scheitert (29,3 Sekunden). Direkte Reproduktion bestätigt `spawnSync` mit
  `error.code === EPERM` und leerer Ausgabe. Bekannte Sandbox-Ausnahme laut Integratorantwort vom 28.12., 08:35.
  Der Runner wiederholt das volle Gate vor dem Merge außerhalb der Sandbox.
- `node tools/check.mjs`: Exit 0, 144 Lektionen, kein Fehler; nur die drei oben genannten Gambit-Hinweise.
- `node --test tests/filme.test.mjs tests/o3.test.mjs tests/wider.test.mjs tests/wider-cli.test.mjs`:
  Exit 0, alle vier Dateisuiten grün. Die im ersten vollen Lauf erkannten Folgewirkungen sind damit behoben.
- `git diff --check`: grün.
- `ready` bleibt bis zum vom Runner erzeugten Commit `null`; es gibt noch keine SHA für diese Änderungen.
- Kein eigener Commit, kein Merge, kein Push. Der Runner erhält `handoff/lanes/pw.commit.json`.

## Nacharbeit des Integrators

Die neuen Erklärungstexte der acht geänderten Lektionen nachvertonen: london-queen-trap, skandi-qd6,
stafford, offen-schottisch, slav-main, slav-trap-c4, ueb-panow, plaene-ital-lg5.
Die Spur darf `audio/` weder lesen noch ändern; Texte bleiben sichtbar, bis passende Clips vorliegen.
