# Übergabe – Schachcoach

Stand: 25.12.2026, nachts. Diese Datei ist für jeden Agenten, der übernimmt, auch von einem anderen Konto. Sie
beschreibt den Stand, die laufenden Arbeiten und wie man weitermacht. Der Plan mit Häkchen steht in [TASKS.md](TASKS.md),
die Regeln in [AGENTS.md](AGENTS.md). Beides zuerst lesen.

## Worum es geht

Benjamins persönlicher Schachtrainer als Web-App (Handy zuerst), live unter https://pfarrergraf.github.io/schachcoach/
(GitHub `pfarrergraf/schachcoach`, Pages aus `main`). Ziel: Lichess Blitz ~1400 → 2000. Läuft ohne KI zur Laufzeit,
Stockfish im Browser, alles Vorberechnete als JSON. Repo auf dem PC: `C:\ai\Schachcoach` (WSL2: `/mnt/c/ai/Schachcoach`).

## Entscheidungen von Benjamin (bindend)

- **Der PC (KAI-Sitzung) führt.** Eine Cloud-Sitzung (claude.ai/code) hat parallel auf `origin/main` gepusht. Vor jedem
  Push: `git fetch origin` und fremde Commits erst einarbeiten (Muster: `docs/zusammenfuehrung-cloud.md`), nie überschreiben.
- **Push/Veröffentlichen nur mit Benjamins ausdrücklichem Ja** in der laufenden Sitzung.
- **Repertoire:** Weiß London (Hauptsystem; Lücke: frühes …Db6 gegen b2) und Italienisch für 1.e4. Schwarz gegen 1.e4
  zuerst Caro-Kann (Lücke: Vorstoß 3.e5), danach Beschleunigter Drache; gegen 1.d4 Slawisch. Königsindisch ist kein Kern mehr.
- **Stimmen:** Qwen3-TTS lokal, Stimme B (Bariton um 50) und C (älterer Herr um 70) wählbar; später 1–2 Frauenstimmen.
- **x1 (Codex) prüft** jede neue Lektion bzw. jeden Text schachlich und sprachlich, bevor er nach `main` kommt.
- **Oberfläche nach Apple HIG**, nicht im Design verlieren, Grafiken als SVG.
- **Lichess-Schlüssel** liegt in `.env` (`api_access_token=…`, nur Recht `puzzle:read`). Nie ausgeben, nie committen.
- **Profil privat:** Die Auswertung seiner Partien liegt nur unter `.cache/meine/` (git-ignoriert) und kommt per Datei
  aufs Handy (Fortschritt › „Profil übernehmen“). Nie ins Repo.

## Was fertig auf `main` ist (lokal, noch nicht alles gepusht)

| Bereich | Dateien |
|---|---|
| Oberfläche „Heute“, Ton-Menü, Repertoire-Schalter, Lektionsende, Fehlzug rot | `app.js`, `index.html`, `style.css`, `icons/` |
| 115 Lektionen in Paketen (von x1 geprüft) | `lessons/*.js`, `lessons.js` (`REP`, `PATH`, `ORDER`) |
| Lernsystem: Zugkarten, Sicher-oder-Falle, Musterblitz, Ernstfall-Uhr, Planer nach Minuten | `lernen.js`, `docs/lernen.md` |
| Kofferpacken (Linien schrittweise auswendig) – Modul und Daten, Einbau läuft | `kette.js`, `linien.json`, `tools/linien.py`, `docs/kette.md` |
| Statistik 1200–1499 (1,64 Mio. Partien), Fallen mit Fehlerquote | `human.json`, `traps.json`, `tools/human.py` |
| Großmeister-Zeile (Broadcasts CC BY-SA, Elite-DB CC0) | `elite.json`, `tools/elite.py` |
| Eigene Partien am PC auswerten, Profil fürs Handy | `tools/meine.py`, `profil.js` |
| Neuester Stockfish nativ (`.cache/engines/stockfish`, Bau: `tools/engine-bauen.sh`), Browser-Wahl „Voll“ | `tools/engine.mjs`, `engine.js`, `engine/voll/` |
| Forschungsberichte (Pädagogik, Design, Lehrplan, Fallen, Großmeister, Auswendiglernen) | `docs/forschung/` |

Zuletzt live gepusht: `aeaf8a3` (25.12., Kofferpacken, Repertoire-Baum, Nebenvarianten). Alles danach liegt nur lokal.

## Laufende Arbeiten (Stand der Übergabe)

| Kennung | Was | Wo | Wie prüfen |
|---|---|---|---|

| K2 (erledigt) | Linien neu bauen (Tiefe 18, strenger), Caro-Kann/Slawisch/London-…Db6 als Kernsysteme, Warum-Fragen, Einbau in `app.js` | `k2` | `docs/kette.md`, `tests/kette*.mjs` |
| B1 (erledigt) | „Mein Repertoire“: Entscheidungsbaum je Farbe mit Abweichungen, Fallen, Übergängen, Sparring | `b1` | `repertoire.json`, `baum.js`, `docs/baum.md` |
| T1 | Stimmen B und C mit Qwen3-TTS (AAC), Stimmauswahl in `voice.js`; Serie neu gestartet 25.12. 01:45 (B: 3166 von 7492 offen), Neustart: `tmux new-session -d -s schach-tts "bash /mnt/c/ai/Schachcoach/.cache/tts-serie/start.sh b c"` | `t1`, tmux `schach-tts` in WSL | `.cache/tts-serie/log.jsonl`, `audio/b`, `audio/c` |
| o2, e2, o3 | Spuren (lanes, unbeaufsichtigt, mergen selbst nach grünem Gate) | `.worktrees/o2|e2|o3` | `kai --json`, `.lanes/run/logs/<spur>.log`, `lanes/status/<spur>.md` |

Fertige Agenten-Branches (`s1 s2 r2 m1 m2 u2 u3 l1 i1 p1 p2 f1 e1 k1 g1`) sind gemergt; ihre Worktrees können weg
(`git worktree remove`, Branch löschen). `.worktrees/s1/.cache` enthält Rohdaten und den nativen Stockfish – vorher sichern.

## So geht es weiter (Reihenfolge)

1. Fertige Branches einzeln nach `main` mergen (`git merge --no-ff <branch>`), Konflikte wie bisher lösen; nach jedem
   Merge `npm test` und `node tools/check.mjs`. `book.json`-Konflikt: main-Seite nehmen, `npm run precompute` neu.
   `sw.js`-Konflikt: Dateilisten vereinen, Cache-Version `C` hochzählen.
2. Browser-Test (Puppeteer, Handy hell/dunkel, PC), keine Konsolenfehler.
3. `git fetch origin`; fremde Commits einarbeiten; Benjamin um das Ja zum Push fragen; `git push origin main`; Live-Seite prüfen.
4. Profil für Benjamin neu bauen und schicken: in WSL `cd /mnt/c/ai/Schachcoach && uv run --no-project --with chess python
   tools/meine.py holen && … analyse && … profil && … teilen`; Datei `.cache/meine/profil.json` an Benjamin.
5. Offen: echtes iPhone testen (Audioformat, Cache, Ladezeit); Lektionspakete nachladen für schnelleren Start;
   Frauenstimmen; `muster.md`-Zahlen an die bereinigten Karten angleichen.

## Werkzeuge und Befehle

- Tests: `npm test`; Lektionsprüfung: `node tools/check.mjs`; Vorberechnung: `npm run precompute`.
- Nachschlagen (Stockfish + Statistik): `node tools/ask.mjs "e4 c6 d4 d5 e5"`.
- Spuren: `kai spur start|stop <spur> --projekt Schachcoach --ausfuehren` (WSL2), Antworten: `lanes --root . answer <id> "…"`.
- x1-Prüfung: in WSL `CODEX_HOME=~/.codex-accounts/x1 codex exec --sandbox read-only --skip-git-repo-check -o <aus.md> - < <prompt.txt>`.
- GPU-Jobs nur über `kai gpu run --name <name> -- <befehl>`; VRAM danach frei.
- Schwarm (100 Agenten erklären 1.000 Fehlstellungen): Vorbereitung `tools`-unabhängig über ein Skript im Scratchpad,
  Ergebnis `.cache/meine/schwarm/karten.json` und `muster.md`; für neue Partien Vorbereitung und Workflow erneut laufen lassen.
