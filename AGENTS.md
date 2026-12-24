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

## Stimme und Begleitcoach

Dateien: `voice.js` (Wiedergabe), `coach.js` (reine Auslöser-Funktionen), `saetze.js` (fester Satzvorrat `SATZ`, `FEST`, `alle()`), `endspiele.js`. In `app.js` erzeugt `say(text,klasse,gesprochen)` Sprechblasen, `ask(...)` = `say(...,'task …')` die feste Aufgabenzeile; der dritte Parameter ist die gesprochene Fassung (`null` = stumm, z. B. Zahlen). Spricht ein Satz nur aus festen Bausteinen, wird er aus Clips zusammengesetzt, sonst spricht die Gerätestimme. Neue feste Sätze deshalb in `saetze.js` (`SATZ`/`FEST`) eintragen und Stimme neu erzeugen. Der Ton ist standardmäßig aus (Schalter oben rechts).

Audio-Format (für die spätere lokale Erzeugung mit Qwen3-TTS, gleiches Paketformat beibehalten):
- Text je Clip = `speak(text)` aus `explain.js`; Schlüssel = `hash(norm(text))` (`voice.js`, `norm` = `speak`, klein, nur `a-zäöüß0-9`, Leerzeichen).
- Ein Clip ist eine vollständige Ogg-Opus-Datei (mono, 48 kHz, 24 kbit/s, `loudnorm I=-18 TP=-2`, führende Stille entfernt). Pakete: Clips einer Gruppe (`coach`, `zuege` = alle Zugansagen, je Lektions-ID eins) werden ohne Trennzeichen hintereinandergelegt: `audio/<paket>.<sha256-8>.bin`. Der Inhalt steckt im Namen, der Service Worker (`sw.js`, Cache `sc-ton`) hält sie dauerhaft.
- `audio/index.json`: `{packs:[Dateiname], clips:{hash:[Paketindex, Start, Länge]}}`. Ein `.bin` ist nur ein Behälter; `voice.js` schneidet Bytes per Offset heraus und spielt sie als `Blob(type:'audio/ogg')` über ein einziges `<audio>`-Element (kein WebAudio, kein `decodeAudioData`).
- Erzeugung: `node tools/stimme.mjs texte.json` → `tools/stimme.py` (Piper, danach ffmpeg → `<cache>/<hash>.ogg`) → `node tools/pakete.mjs texte.json <cache>` (schreibt `audio/`, löscht veraltete `.bin`). Nur vollständige Pakete werden geschrieben.
- Die Wiedergabe ist an `canPlayType('audio/ogg; codecs=opus')` gebunden; sonst Gerätestimme. Geänderte Lektionstexte haben keine Clips mehr, bis neu erzeugt wird (Stand Merge: etwa 92 % der Lektionstexte gedeckt).
- iPhone-Safari: Ogg-Opus ist nicht bestätigt (WebKit hat Opus in WebM, Vorbis seit 17.4; Ogg-Opus in keinen Release Notes gefunden). Fällt die Prüfung durch, spricht die Gerätestimme. Vor dem Umstellen auf Qwen3-TTS auf einem echten iPhone prüfen und gegebenenfalls Clips als AAC/M4A oder WebM-Opus paketieren (nur Containerformat und `type` im Blob ändern).
- Statistik: Nur `human.json` (1200 bis 1499) wird verwendet. Die Cloud-Fassung hatte zusätzlich `human16.json` (1600 bis 1899) für Gegner ab 1600; entfernt. `judge()` bildet den Bestwert je Stellung aus den Zügen von `human.json`.
