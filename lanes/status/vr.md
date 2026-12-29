# Spur VR – Vorrat: tief vorausgerechneter Baum und fertige Folgen

## Stand

- **VR.1 erledigt**: Format `vorrat/<system>.json` (Kopf von `vorrat.js`, `docs/vorrat.md`), reines Modul `vorrat.js`
  (nur `chess.js`): `lade`, `stellung`, `einordnen` (gibt `null`, wenn der Zug nicht im Vorrat steht; dann rechnet der
  Browser), `ziehe` (Gegnerzug nach Zahl der Partien, Zufall wird übergeben), `bester`, `weiter`, `weg`, `name`.
  Werkzeug `tools/vorrat.mjs schaetzen <system|alle> [--zeit N] [--tief M]` zählt den Baum ohne Engine und misst Zeit.
  Tests: `tests/vorrat.test.mjs` (handgebautes Paket, ohne Engine), `tests/vorrat-werkzeug.test.mjs` (Zählung, ohne Engine).

- **VR.2 in Arbeit** (29.12.): `tools/vorrat.mjs rechnen <system>` (Breitensuche, Engine-Pool 4×4 Fäden, `nice -n 15`,
  Zwischenstand `$HOME/.cache/schachcoach-vorrat/<system>.jsonl` mit rohen Engine-Werten, fortsetzbar, Sperrdatei
  `<system>.lock` mit PID), `packen <system>` (Paket `vorrat/<system>.json` aus dem Zwischenstand, gzip, Abdeckung) und
  `abdeckung()`. Englund-Fallen aus den Lektionen `englund` und `englund-nebenwege` (Hauptlinie, Nebenlinien, falsche
  Züge samt Strafe) laufen als Zwangslinien mit Tiefe 30 und ignorieren die Grenze ±300 bis zu ihrem Ende.
  Tests: `tests/vorrat-rechnen.test.mjs` (Ersatz-Engine, kein Stockfish im Gate).
- **Lauf London** gestartet 29.12. 01:15 (PID in `london.lock`, Log `london.log`). Danach rechnet `kette.sh` im selben
  Ordner Caro-Kann, Slawisch und Italienisch nacheinander, aber nur, wenn `london.log` mit `fertig` endet.
  Fallen-Lektionen findet das Werkzeug je System selbst (Caro-Kann 1, Slawisch 1, Italienisch 8); eine gespeicherte
  Stellung, die erst später auf eine Fallenlinie fällt, rechnet es mit Tiefe 30 nach.
  Gemessen nach 12 Minuten: etwa 480 Stellungen je Stunde, das spricht eher für 30 als für 37 Stunden.
  Vor jedem Neustart prüfen: `pgrep -af "vorrat.mjs rechnen"`, damit nie zwei Läufe zu je 16 Fäden gleichzeitig rechnen.

## Umfang vor dem Rechnen (gemessen 29.12.2026)

| System | Stellungen mit Statistik | bis Zug 14 | gzip (Ersatzpaket) |
|---|---|---|---|
| Londoner System samt Englund-Gambit | 1 546 (997 eigene, 549 Gegner) | ≈ 14 600 | ≈ 580 kB |
| Caro-Kann | 987 | ≈ 8 550 | ≈ 340 kB |
| Slawisch | 214 | ≈ 1 360 | ≈ 60 kB |
| Italienisch | 772 | ≈ 6 530 | ≈ 260 kB |

- Rechenzeit aus `node tools/vorrat.mjs schaetzen alle --zeit 24 --tief 6` (Ergebnis auch in
  `$HOME/.cache/schachcoach-vorrat/schaetzung.json`), 4 Prozesse zu 4 Fäden, `nice -n 15`, andere Spuren rechneten mit:
  London 37 h (Tiefe 24: 20 s, Tiefe 30: 59 s je Stellung, 77 % knappe eigene Stellungen), Caro-Kann 24 h, Slawisch
  3,5 h, Italienisch 20,5 h; zusammen etwa 85 h bei 16 Fäden.
- Tiefe 30 an knappen eigenen Stellungen (Abstand der zwei besten unter 15, Vorgabe VR.2) treibt die Zeit; der Anteil
  stammt aus je etwa 13 bis 19 eigenen Stichproben und gilt auch für die Linien ohne Statistik. Grob.
- Größe: London liegt im Ersatzpaket knapp unter 600 kB. Das gilt erst als eingehalten, wenn das echte Paket gemessen
  ist; wird es größer, kürze ich zuerst seltene Gegnerzüge (VR.3).
- Die beiden London-Fallen aus `traps.json` gehen über 3.Sc3 (Jobava), nicht über den Repertoirezug. Annahme: Fallenlinien
  dürfen vom Repertoire abweichen, wenn die ersten zwei eigenen Züge (1.d4, 2.Lf4) stimmen.

## Annahmen (statt Rückfragen)

1. Bewertung aus Sicht der eigenen Seite wie `repertoire.json`; Abstand aus Sicht des Ziehenden.
2. Schwellen aus vorhandenen Modulen: gleich gut unter 15 (Vorgabe VR.2), spielbar unter 50 (`warum.js`),
   Fehler ab 150 (`repertoire.json`), dazwischen „ungenau“.
3. `human.json` reicht bis Halbzug 16 (Stellungen ab 100 Partien). Danach keine Anteile: nur beste Verteidigung und
   Fallenzüge, eigene Seite bester Zug. Anteile stehen nie ohne Beleg.
4. „Entschieden“ heißt ab ±300 Hundertstel; dort endet die Linie.
5. Eine Falle aus `traps.json` gehört zum System, wenn ihre ersten eigenen Züge dem Repertoire folgen (London: 1.d4 und
   2.Lf4). London hat damit zwei Fallen aus `traps.json`; die Englund-Fallen stehen in `lessons/basis.js` und
   `lessons/ergaenzung.js` und kommen mit VR.2 dazu.
6. `f` (Folge) fehlt bei Zügen, nach denen der Baum weitergeht; `weg()` liest sie aus dem Baum. Das spart Platz.
7. `sw.js`: Pakete später in einem eigenen Zwischenspeicher beim ersten Abruf (wie die Tonpakete), ohne `C` zu ändern,
   weil `FASSUNG` in `app.js` sonst mitziehen müsste.
8. Tiefe 30 nur an knappen **eigenen** Stellungen und an Fallen (wie in der Zeitschätzung); an Gegnerstellungen genügt
   Tiefe 24, weil dort die Anteile aus `human.json` den Baum bestimmen.
9. Abdeckung: eigene Züge tragen alles weiter (Repertoire), Gegnerzüge ihren Anteil; Zug N = Halbzug 2N. Jenseits von
   Halbzug 16 fehlen Anteile, dort trägt der Zug des Baums alles weiter: Zug 10 ist eine obere Schranke. Linien, die
   vorher ab ±300 enden, stehen getrennt unter `entschieden`.
10. Fallenlinien laufen auch nach eigenen Fehlern weiter (wie `traps.json` mit `bad` und `punish`); `fa` steht nur am
   Fallenzug und danach, nicht am gemeinsamen Anfang.

## Nächster Schritt

Lauf London beobachten: `tail -3 $HOME/.cache/schachcoach-vorrat/london.log`, Fortschritt `wc -l london.jsonl`.
Zwischendurch `node tools/vorrat.mjs packen london` (Teilbaum, gzip, Abdeckung). Ist der Lauf fertig (letzte Logzeile
`fertig`): packen, Größe gegen 600 kB prüfen (sonst seltene Gegnerzüge kürzen), Abdeckung bis Zug 6, 8, 10 hier und in
`docs/vorrat.md` eintragen, `vorrat/london.json` committen, VR.2 abhaken, `ready` setzen. Zeiten: Log in UTC, Statusbericht und
Beiblatt in MEZ (Start 29.12. 01:15 MEZ = 00:15 UTC). Restzeit aus `wc -l london.jsonl` (Ziel etwa 14 600) und dem Takt.
Ohne fertigen Baum möglich: Gründe `r` in `packe()` aus `warum.js` (`bausteine`, `satz`, am Brett geprüft) für eigene
Züge ab „ungenau“ gegen ein Teilpaket; erst danach die Größe gegen 600 kB messen.
