# PW – Prüfwerkzeuge und geprüfte Stellungen

## Nächster Schritt

`STOCKFISH=$HOME/.local/bin/stockfish node tools/wider.mjs --workers=16` fortsetzen. Der echte Teilbestand
`wider-wert.json` enthält 89 von 715 Stellungen; das Werkzeug überspringt vollständige Belege.
Höchstens 16 Fäden insgesamt, keine weiteren Engine-Rechnungen gleichzeitig. Kein Zugriff auf Tabu-Pfade.
Danach alle Fehler aus `lanes/status/pw-wider.json` beheben und schwächere Verteidigungen ehrlich darstellen.
Schon belegt: `london-queen-trap~0:12:Qa4`, spätes `Qxa1` verliert 64 cp gegenüber `Ne4`.
Hier ist nach `Qxb2` außerdem `Bxc4` die beste Verteidigung (−590 cp), nicht das gezeigte `Be2` (−617 cp).
Neue/geänderte Folgen erneut vorrechnen. Erst bei vollständigen, fehlerfreien Daten `collect()`/`inspect()`
in `tools/check.mjs` einbinden (fehlende Belege und >60 cp sind harte Fehler; Verteidigerbefunde nur im Status).
PW.1/PW.2 gemeinsam abschließen; bis dahin keine Häkchen und keine Bereitmeldung. Danach PW.3.

## Abgeschlossene Scheibe dieser Runde (28.12.2026, Konto x2)

Zusatzauftrag aus der Antwortdatei vom 28.12., 08:35: alle 16 bisherigen Hinweise prüfen.
Native Engine: `$HOME/.local/bin/stockfish`, Stockfish dev-20261224-eddeb1ef.
Alle legalen Züge je Stellung mit MultiPV in Tiefe 20, acht Prozesse mit je einem Faden.
Während der Widerlegungsrechnung liefen zusammen höchstens 16 Fäden. Keine GPU, keine Downloads.

- Alle 16 Hinweise sind durch native Werte für 14 verschiedene Stellungen belegt:
  `lanes/status/pw-hinweise.json`. Die ursprünglichen Werte stehen jeweils unter `old`.
- Fünf schwächere Alternativen aus `ok` entfernt; Hauptzüge und Zugfolgen der Lektionen unverändert.
  Betroffen: `london-main`, `skandi-dame`, `offen-schaefermatt`, `offen-koenigsgambit`, `damiano`.
- `book.json`: alle legalen Züge der 14 Stellungen mit neuen Werten und den dazugehörigen
  SAN-Fortsetzungen aus derselben Rechnung aktualisiert. Anschließend `npm run precompute` mit expliziter
  nativer Engine und `W=8`: keine neuen Stellungen, 1.901 Stellungen insgesamt.
- Reproduzierbar mit `STOCKFISH=$HOME/.local/bin/stockfish node tools/pw-hinweise.mjs --refresh --book`.
  Ohne `--book` bleibt das Buch unverändert. Historische Befunde bleiben erhalten; Zwischenergebnisse
  werden atomar gespeichert. Neue Hinweise werden ebenfalls gesammelt.
- Zwei Regressionstests prüfen die 16 vollständigen Enginebelege, Werte und legale Fortsetzungen im Buch
  sowie die fünf entfernten Alternativen an ihren tatsächlichen Lektionsstellungen.
- Keine Shared Files geändert. Keine neuen Sätze, daher keine Nachvertonung nötig.

## Vorher/Nachher je Hinweis

Werte aus Sicht der ziehenden Seite. Jeweils Zugwert / Bestwert; Verlust rechts ist der rohe neue Abstand.
Die internen Mattwerte um ±10.000 sind keine materiellen Bauernwerte.
Bewusste Gambits bleiben unverändert; alle verbliebenen Hinweise tragen bereits `gambit:true`.

| Lektion / Runde / Halbzug | Zug | Alt cp / best | Nativ cp / best | Verlust | Maßnahme |
|---|---|---:|---:|---:|---|
| `spanisch-main~0:14` | d3 | -29 / 43 | -10 / 29 | 39 | Hinweis entfällt |
| `offen-italienisch~1:27` | Lf5 | -2 / 115 | 4 / 4 | 0 | Hinweis entfällt |
| `evans-declined~0:6` | b4 | -26 / 35 | 0 / 21 | 21 | Gambit unverändert |
| `evans-main~0:6` | b4 | -26 / 35 | 0 / 21 | 21 | Gambit unverändert |
| `london-main~2:24` | Dxh7+ | 530 / 9980 | 774 / 9980 | 9206 | `ok` entfernt |
| `philidor-oper~0:14` | Sc3 | 189 / 261 | 251 / 285 | 34 | Gambit unverändert |
| `skandi-dame~2:12` | f4 | 72 / 171 | 63 / 146 | 83 | `ok` entfernt |
| `kieninger~0:3` | e5 | -90 / -26 | -73 / -21 | 52 | Gambit unverändert |
| `damiano~0:14` | h4 | 142 / 308 | 332 / 471 | 139 | Gambit unverändert |
| `offen-schaefermatt~1:9` | d5 | 271 / 448 | 284 / 521 | 237 | `ok` entfernt |
| `fishing-pole~0:7` | Sg4 | -143 / -40 | -191 / -23 | 168 | Gambit unverändert |
| `budapest-sf3~0:3` | e5 | -90 / -26 | -73 / -21 | 52 | Gambit unverändert |
| `offen-koenigsgambit~2:9` | Sc6 | 184 / 298 | 158 / 294 | 136 | `ok` entfernt |
| `kg-trap~0:3` | Lc5 | -25 / 42 | -16 / 54 | 70 | Gambit unverändert |
| `damiano~0:22` | Lxg5+ | 664 / 9950 | 918 / 9950 | 9032 | `ok` entfernt |
| `budapest-sf3~2:9` | Lxd6 | 5 / 69 | 15 / 64 | 49 | Hinweis entfällt |

## Widerlegungen: echter Teilbestand, noch keine Abnahme

- 170 Widerlegungen, 715 erforderliche Stellungen, 89 davon mit vollständigen nativen Tiefe-20-Werten.
  Die Vorberechnung wurde nach der abgeschlossenen Hinweisprüfung angehalten; kein Engine-Prozess bleibt zurück.
- `lanes/status/pw-wider.json` ist ausdrücklich mit `complete:false` markiert. Es enthält 626 fehlende Belege,
  einen belegten Bestrafungsfehler und die bisher belegten 13 schwächeren Verteidigungszüge.
- `check.mjs` prüft die vollständigen Folgen noch nicht. Die Einbindung erfolgt zusammen mit den verbleibenden
  PW.2-Korrekturen, damit PW.1/PW.2 wie vorgeschrieben gemeinsam nach main gehen.
- PW.1 und PW.2 bleiben offen, `ready:null`, keine Häkchen in TASKS.md. Der frühere Engine-Blocker ist gelöst.

## Bisher belegte schwächere Verteidigungen (unvollständiger Bestand)

Die Liste enthält auch kleinste rohe Abstände. Eindeutige Stellung und alle Alternativen stehen im JSON-Bericht.

| Folge | Gezeigt | Bestverteidigung | Zugwert / best cp | Verlust cp |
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
| `london-queen-trap~0:12:Qa4` | Le2 | Lxc4 | -617 / -590 | 27 |
| `london-queen-trap~0:14:Qxf5` | Dh3 | Lxc4 | -715 / -522 | 193 |
| `london-c3-db6~0:10:Qa4` | Sf3 | e4 | -658 / -652 | 6 |

## Gate dieser Runde

Abschließende Wiederholung nach der vollständigen Buchaktualisierung:

- `STOCKFISH=$HOME/.local/bin/stockfish W=8 npm run precompute`: Exit 0; keine neuen Stellungen,
  Tiefe 20, 1.901 Stellungen. Gegen HEAD unterscheiden sich genau 14 Buchstellungen.
- `node --test tests/*.test.mjs`: Exit 1; 28 von 29 Dateisuiten grün, ausschließlich
  `tests/varianten.test.mjs` scheitert mit `ERR_TEST_FAILURE` (28,6 Sekunden).
  Direkte, unabhängige Reproduktion mit `spawnSync(process.execPath, ...)`: `error.code === 'EPERM'`,
  leere Standardausgabe. Damit ist die Sandbox-Ursache aus der Integratorantwort auch hier bestätigt.
  Der Runner muss das volle Gate außerhalb dieser Einschränkung wiederholen.
- `node --test tests/pw-hinweise.test.mjs tests/wider.test.mjs`: Exit 0, beide PW-Dateisuiten grün.
- `node tools/check.mjs`: Exit 0, 144 Lektionen, genau drei Hinweise: `damiano` h4 (332 / best 471),
  `fishing-pole` Sg4 (−191 / best −23), `kg-trap` Lc5 (−16 / best 54). Alle drei sind bereits
  mit `gambit:true` markiert. Keine Entscheidung über neue Gambitmarkierungen nötig.
- `git diff --check`: grün.
- Commitauftrag in `handoff/lanes/pw.commit.json`; nicht selbst gestaged oder committet.
  PW.1/PW.2 bleiben wegen der unvollständigen Widerlegungsbelege offen, unabhängig von der Sandbox-Ausnahme.
