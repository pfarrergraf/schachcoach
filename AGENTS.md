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

## Lichess-Anbindung

`lichess.js`: Anmeldung per OAuth/PKCE ohne besondere Rechte (Client-ID ist die Live-Adresse `pfarrergraf.github.io/schachcoach`, Rückkehr auf die Seite selbst), Abruf eigener Partien ohne Bullet. Der Schlüssel liegt nur in `localStorage` (`sc-lichess`), nie im exportierbaren Stand. Auf `127.0.0.1` ist die Anmeldung nur bis zur Weiterleitung prüfbar.

## Gate

`npm test` und `npm run check` (ohne Netz, Konten, GPU). Beide müssen grün sein.

## Spuren (lanes)

Unbeaufsichtigte Spuren laufen über `lanes` (Konfiguration `.lanes/config.toml`, Konten in `.lanes/local.toml`, nie
eingecheckt; Beiblatt `handoff/lanes/<spur>.json`, Antworten `handoff/answers/<spur>.md`, Stand
`lanes/status/<spur>.md`). Sie committen auf ihrem Branch und haken ihren Abschnitt in TASKS.md selbst ab; der Runner
merged nach grünem vollem Gate selbst nach `main`. KAI darf nach Absprache mit Benjamin Abschnitte in TASKS.md und
Spuren anlegen und starten (Benjamin 24.12.2026). Push, Veröffentlichen und Senden bleiben bei Benjamin.
Commits: einzelne Dateien stagen, nie `git add -A`.
