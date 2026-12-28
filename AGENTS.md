# Schachcoach – Regeln für Agenten

Persönlicher Schachtrainer als Web-App (Handy zuerst). Ziel des Nutzers: von etwa 1200–1400 (Lichess Blitz) auf 2000.
Überblick und Werkzeuge: [README.md](README.md). Plan: [TASKS.md](TASKS.md). Live: https://pfarrergraf.github.io/schachcoach/ (GitHub Pages aus `main`, Veröffentlichen nur mit Benjamins Wort).

## Grundsätze

- **Ohne KI zur Laufzeit.** Die App ruft keine Sprachmodelle auf. Antworten sind vorberechnet (`book.json`) oder kommen
  von Stockfish im Browser. Erklärungen entstehen regelbasiert (`explain.js`).
- **Alles statisch.** Keine Build-Kette, kein Framework, keine CDN-Abhängigkeit zur Laufzeit; Module direkt im Browser.
- **Deutsch, du-Form, Klartext.** Lehrtexte kurz, ein Gedanke pro Satz, Notation intern englisch (SAN), Anzeige über `de()`.
- **Grafiken als SVG.** PNG nur, wo eine Plattform es verlangt (App-Symbol für iOS/Android).
- **Schach muss stimmen.** Jeder Lernzug, jede Alternative (`ok`) und jede Widerlegung (`w`) wird von `tools/check.mjs`
  gegen `book.json` geprüft. Nach jeder Änderung an `lessons/*.js`: `npm run precompute`, dann `npm run check`. Hinweise von `check` sind nur an Zügen mit `gambit:true` (bewusste Gambits) erlaubt.

## Lektionspakete (`lessons/*.js`)

Jede Datei `lessons/<name>.js` exportiert `LESSONS`; `lessons.js` (Wurzel) sammelt alle Pakete, setzt in `basis` die Gruppen (`G`), legt die Übersichtsreihenfolge (`ORDER`) und den Lernweg (`PATH`, `START`) fest. Neues Paket: Datei anlegen, in `lessons.js` und in der Liste von `sw.js` eintragen (Cache-Version `C` erhöhen), `group` überall gleich schreiben und in `ORDER` aufnehmen. Ausführliche Anleitung: [lessons/ANLEITUNG.md](lessons/ANLEITUNG.md). Ein Paket allein prüfen: `tools/paket.sh <name>`.

## „Zeig mir“: Folgen zum Zuschauen (`folgen.js`)

Daten und Abspieler in einer Datei. Kapitel je Folge: Plan, was der Gegner denkt, sein typischer Fehler, der Überraschungszug, „Hier darfst du nicht hineintappen“, „So geht es richtig“, „Merksatz“. Format steht im Kopf der Datei. Jede Linie vor dem Eintragen mit Stockfish prüfen; Anteile nur aus `human.json`. Texte nie auf eine Person beziehen, das Repo ist öffentlich. Neue Texte sammelt `tools/stimme.mjs` (Paket = Kennung der Folge), danach nachvertonen. Test: `tests/folgen.test.mjs`.

- **Bewertungen:** `folgen-wert.json` speist die Leiste neben dem Brett. Nach jeder Änderung an Zügen `node tools/folgen-wert.mjs` (WSL2, rechnet nur neue Stellungen). Der Test vergleicht jeden Zug mit dem Verlust an Gewinnaussicht: Wer schlecht zieht, trägt ein Zeichen (`?!`, `?`, `??`), auch mitten im Schritt (`axb5?? Rxa8`).
- **Widerlegungen ehrlich zeigen:** Nach einem Fehler zuerst die beste Verteidigung zeigen und sagen, was sie kostet. Folgt noch ein schwächerer Zug, ihn als solchen benennen. Jeder Satz muss zur Stellung passen: Wer angegriffen, gedeckt oder gefesselt genannt wird, muss es auf dem Brett sein.
- **Notation:** eine Nummer je Zugpaar („1. e4 c5  2. Sf3 Sc6“), sichtbar nur deutsch (S, L, T, D, 0-0).
- **Videos:** 100 Drehbücher in zwei „Büchern“: `tools/filme-london.mjs` (52) und `tools/filme-caro.mjs` (48). `tools/filme.mjs` baut sie aus Folgen, Lektionsrunden, Lichess-Aufgaben (`filme-aufgaben.json`, CC0) und Meisterpartien; Zugzeichen entstehen aus `filme-wert.json`, nie von Hand. `node tools/filme.mjs [id]` druckt ein Drehbuch. Test: `tests/filme.test.mjs` (bewertete Stellungen, Zeichen, Länge unter drei Minuten).
  `node tools/film.mjs [id]` macht daraus MP4 in 1080×1920 mit Stimme (`.cache/film/`, nicht im Repo; fertige werden übersprungen, außer sie sind genannt), `node tools/film-liste.mjs` Titel, Beschreibung und Reihenfolge. Sätze, die nur in Videos vorkommen, liegen in `.cache/tts-serie/b/m4a` und nie im öffentlichen `audio/`. Hochladen nur mit Benjamins Wort.

## Kapitel (`kapitel.js`, `kapitel/<id>.js|json`)

Eine Variante in voller Tiefe: zuschauen, Fallen erkennen, mit beiden Farben gegen den Coach spielen, Hauptwege, Vorausschauen, Prüfstellungen gegen Stockfish, Musterpartien. Erstes Kapitel: `vorstoss`. Aufbau, Prüfregeln und Anleitung für weitere Kapitel: [docs/kapitel.md](docs/kapitel.md). Test: `tests/kapitel.test.mjs`.

## Format einer Lektion

```js
{id (eindeutig, ASCII), kind:"main"|"set"|"avoid", side:"w"|"b", level:1-3, opening, group, title, idea,
 line:[ "e5",                       // Gegnerzug ohne Kommentar
        ["Nc6","Kommentar"],        // Gegnerzug mit Kommentar
        {m:"Bc4", q:"Frage", h:"Tipp", t:"Erklärung danach",
         ok:{Zug:"warum auch gut"}, w:{Zug:["warum falsch","Widerlegung als SAN-Folge"]}, gambit?:true} ],
 end:"Merksatz", alt?:{at:<Halbzug>, intro, line:[…], end} | [{…},{…}]}
```

`kind:"set"` = Falle stellen, `"avoid"` = Falle meiden, `"main"` = Hauptvariante. Fragen mit dem Wort „Falle“ werden
rot hervorgehoben. `alt.at` ist der Halbzug, ab dem die zweite Runde von der Hauptlinie abweicht; `alt` darf ein Array mehrerer solcher Runden sein.

## Mein Training: Auswertung und persönlicher Plan

- `partien.js` wertet jede Partie einmal mit fester Knotenzahl aus (12.000 grob, 120.000 genau), auf dem Gerät und ohne KI. Speicher `sc-partien` (Version 2): `g` Partien, `e` Fehler und gute Züge, `m` Merker. Wer die Auswertung ändert, erhöht die Version und reiht alte Partien neu ein.
- `muster.js` benennt die Fehlerart, `meine.js` zählt. Beide sind reine Funktionen, Tests in `tests/muster.test.mjs`.
- Der persönliche Plan liegt AES-GCM-verschlüsselt in `plan.bin`. Klartext, Schlüssel, Lichess-Name und Diagnosen gehören **nie** ins Repository. Neu bauen: `node tools/plan.mjs <plan.json> <schlüsseldatei>`, beides außerhalb des Repos. Ohne Schlüsseldatei `plan.bin` nicht überschreiben, sonst öffnet der Link des Nutzers nicht mehr.
- Das Profil vom PC liegt seit 28.12.2026 ebenfalls verschlüsselt im Repository (`profil.bin`, dazu `profil.ver`; Entscheidung des Eigentümers) und lädt sich über den Link `#profil=…` von selbst. Bauen: `node tools/profil-bin.mjs <profil.json> <schlüsseldatei>`, Schlüsseldatei außerhalb des Repos. Dieselbe Regel wie beim Plan: nie Klartext, nie Schlüssel, nie ohne Schlüsseldatei überschreiben.
- Planformat: `{v, s:[{t,d,w,x:[art,param,ziel]}], st:{gruppe:[{fen,san,id,at,win}]}, blick:[{t,p:[]}], hin}`. Titel `t` sind Schlüssel für den Fortschritt und müssen gleich bleiben. Erlaubte Arten stehen in `plan.js`.
- Schnellmodus (`schnellwerk` in `partien.js`, `motor` in `engine.js`): bis zu vier eigene Stockfish-Worker, nur im Vordergrund. Browser frieren Hintergrund-Tabs ein, darum gibt es keine Auswertung bei geschlossener App.
- Wer die Datenbankversion erhöht, denkt an offene alte Tabs (`onblocked`). Seit `sc-9` lädt sich die App bei neuer Fassung selbst neu.
- Mattprüfung (`matt.js`, `matt()` in `app.js`): beherrscht nach drei bestandenen Prüfungen in Folge, Tipp zählt nicht. Lichess gibt den Stand der dortigen Practice-Übungen nicht über die API heraus.
- `regel()` in `meine.js` prüft Planschritte an importierten Partien (Stopp nach zwei Niederlagen, Zugabe, lange Partie, Wertung).
- Immer aktiv: ein Schritt für Lichess und zwei zum Üben. Allgemeine Taktikaufgaben stehen bewusst ganz unten, denn dafür nutzt der Nutzer Lichess selbst.
- Vor jeder neuen Übungsrunde wird `#talk` geleert, damit keine alten Ergebnisse stehen bleiben.

## Lichess-Anbindung

`lichess.js`: Anmeldung per OAuth/PKCE ohne besondere Rechte (Client-ID ist die Live-Adresse `pfarrergraf.github.io/schachcoach`, Rückkehr auf die Seite selbst), Abruf eigener Partien als Strom (`stream`). `partien.js` speichert alle Partien in IndexedDB `sc-partien` (nicht im exportierbaren Stand), gleicht bei jedem Start ab und wertet nur aus, wenn Stockfish sonst frei ist (`analyse(...,{bg:true})`): Bedenkzeitpartien zuerst, Bullet zuletzt. Gefundene Fehler warten im Vorrat, `refill()` hält etwa 30 offen. Der Schlüssel liegt nur in `localStorage` (`sc-lichess`), nie im exportierbaren Stand. Auf `127.0.0.1` ist die Anmeldung nur bis zur Weiterleitung prüfbar.

## Eigene Partien (Browser und PC)

`partien.js` holt alle Lichess-Partien (IndexedDB `sc-partien`), gleicht bei jedem Start ab und wertet im Hintergrund aus (feste Knotenzahl, auch mit mehreren Stockfish). `meine.js` verdichtet das (Fehlerarten, Woche, Regeln des persönlichen Plans). Das vom PC importierte Profil (`profil.js`) hat Vorrang: `Pa.profilBis` nimmt Partien bis `stand.bis` aus der Auswertung, Fehlerstellungen gleicher Stellung werden nie doppelt Karte (`f|<epd>`). Ein Ort: Fortschritt › Meine Partien. Der persönliche Plan (`plan.js`, verschlüsselt in `plan.bin`) liefert nur Schritte; die Planlogik ist `Ln.plane` (Option `schritte`). Beschreibung: `docs/zusammenfuehrung-cloud.md`.

## Gate

`npm test` und `npm run check` (ohne Netz, Konten, GPU). Beide müssen grün sein. Die Werkzeuge rechnen über `tools/engine.mjs`: nativer Stockfish aus `.cache/engines/` (Tiefe 20), sonst das npm-Paket (Tiefe 12); Einzelheiten README › Engine.

## Spuren (lanes)

Unbeaufsichtigte Spuren laufen über `lanes` (Konfiguration `.lanes/config.toml`, Konten in `.lanes/local.toml`, nie
eingecheckt; Beiblatt `handoff/lanes/<spur>.json`, Antworten `handoff/answers/<spur>.md`, Stand
`lanes/status/<spur>.md`). Sie committen auf ihrem Branch und haken ihren Abschnitt in TASKS.md selbst ab; der Runner
merged nach grünem vollem Gate selbst nach `main`. KAI darf nach Absprache mit Benjamin Abschnitte in TASKS.md und
Spuren anlegen und starten (Benjamin 24.12.2026). Push, Veröffentlichen und Senden bleiben bei Benjamin.
Commits: einzelne Dateien stagen, nie `git add -A`.

Gegen Leerlauf (Eigentümer 28.12.2026):

- Eine Spur wartet nie auf den Integrator, solange ein anderer Punkt ihres Abschnitts ohne die Antwort geht. Sie
  schreibt die Frage ins Beiblatt und arbeitet am nächsten Punkt weiter.
- Befunde außerhalb der eigenen Grenzen, die schon auf `main` bestehen, hindern `ready` nicht. Sie kommen ins Beiblatt
  unter `wiring`; die Spur setzt `ready`, sobald ihr eigenes Gate grün ist.
- Scheitert ein Test nur an der Sandbox (zum Beispiel `spawnSync EPERM`), im Status vermerken und `ready` setzen. Der
  Runner fährt das volle Gate vor dem Merge selbst.
- Engine für Spuren: `STOCKFISH=$HOME/.local/bin/stockfish` (liegt außerhalb der Tabu-Pfade), höchstens 16 Fäden.
  Lichess-Aufgaben (CC0): `$HOME/.local/share/schachcoach/puzzle.csv`.

## Stimme und Begleitcoach

Dateien: `voice.js` (Wiedergabe), `coach.js` (reine Auslöser-Funktionen), `saetze.js` (fester Satzvorrat `SATZ`, `FEST`, `alle()`), `endspiele.js`. In `app.js` erzeugt `say(text,klasse,gesprochen)` Sprechblasen, `ask(...)` = `say(...,'task …')` die feste Aufgabenzeile; der dritte Parameter ist die gesprochene Fassung (`null` = stumm, z. B. Zahlen). Ein Satz aus festen Bausteinen wird aus Clips zusammengesetzt, sonst bleibt er stumm. Neue feste Sätze deshalb in `saetze.js` (`SATZ`/`FEST`) eintragen und Stimme neu erzeugen. Der Ton ist standardmäßig aus (Schalter oben rechts).

Eine Stimme, ein Skript (Entscheidung von Benjamin, 25.12.2026):

- Es spricht nur Stimme B (Qwen3-TTS, Bariton). Keine Sprachausgabe des Geräts, kein Piper, keine zweite Stimme. Fehlt ein Clip, bleibt der Coach stumm; der Text steht immer da. `V.miss` sammelt solche Sätze. `tests/voice.test.mjs` prüft, dass jeder feste Satz einen Text für die Stimme hat.
- Text je Clip = `speak(text)` aus `explain.js`; Schlüssel = `hash(norm(text))` (`voice.js`). `speak`/`norm` deshalb nicht ändern, sonst passen alle Clips nicht mehr.
- Sätze mit Zügen so bauen, dass der Zug am Satzanfang oder nach einem Doppelpunkt steht („Gesucht war: Sf3.“). Dann setzt `segments()` sie aus festem Satz und Zugansage zusammen. Sonst eine eigene gesprochene Fassung als dritten Parameter von `say`/`ask` angeben.
- Ein Clip ist eine eigenständige M4A (AAC-LC, mono, 24 kHz, 36 kbit/s, −18 LUFS, `faststart`). `audio/<paket>.<sha256-8>.bin` = Clips eines Pakets hintereinander (`coach`, `zuege`, `kette-<system>`, je Lektions-ID eins; ab etwa 1 MB in Teile `~2`, `~3` … geteilt, damit am Handy wenig vor dem ersten Satz lädt); `audio/index.json`: `{packs, clips:{hash:[Paketindex, Start, Länge]}, type:'audio/mp4'}`. Der Service Worker hält die Pakete dauerhaft (Cache `sc-ton-b`).
- Nach geänderten Texten nachvertonen (WSL2, GPU nur über `kai gpu run`, fortsetzbar): `node tools/stimme.mjs .cache/tts-serie/texte.json .cache/tts-serie/roh.json` → `~/parakeet_uv/.venv/bin/python tools/tts/serie.py b --batch 24` → `serie.py b --nachbessern` (spricht Clips mit verschliffenen Feldnamen neu) → `node tools/pakete.mjs .cache/tts-serie/texte.json .cache/tts-serie/b/m4a`. Jeder Clip wird mit Whisper abgehört, Protokoll `.cache/tts-serie/log.jsonl`. Stimmvorlage: `.cache/tts-probe/stimmen.json` und `ref/`.
- Texte aus dem persönlichen Plan und Profil werden nicht vertont, weil `audio/` öffentlich ist.
- Statistik: Nur `human.json` (1200 bis 1499) wird verwendet. Die Cloud-Fassung hatte zusätzlich `human16.json` (1600 bis 1899) für Gegner ab 1600; entfernt. `judge()` bildet den Bestwert je Stellung aus den Zügen von `human.json`.
