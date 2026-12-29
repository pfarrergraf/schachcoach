# Spur KF – Stand 30.12.2026 (KF.6)

## Diese Runde: KF.6 (Kern, Tafeln, Metadaten, Übersicht)

Drei Commits: Film `1f7e2be`, Metadaten `435c84c`, Übersicht/Doku/Status als Kopf. KF.6 in TASKS.md abgehakt; KF.1–KF.6 fertig.

- **Film:** quer `kern(K)`, hochkant `kurz(kern(K))`, Schrittnummern des ganzen Kurses. Statt `tiefer`-Teil genau 2 s „Vertiefung für Stufe <n>: Link in der Beschreibung“; Merkspruch-Schlusstafel genau 3 s, beide stumm, ohne eigenes Kapitel. Statistiktafel quer rechts unter dem Satz, hochkant unter dem Brett (auch mit sieben Stufen geprüft); Kennzeichen „Falle · Weiß stellt sie“; Zeile „Muster: <Titel>“. `--plan` rechnet Dauer ohne Rendern und meldet Kern quer außerhalb 8–15 min.
- **Dauer des Kerns (quer):** probe-e 171,5 s (2:52, Hinweis „kürzer als 8 Minuten“), probe-n 40,2 s (Hinweis). Hochkant probe-e 33,4 s. Es sind Probekurse; echte Kurse liegen noch nicht auf main.
- **Probefilme:** `/tmp/schachcoach-kurse/film/kf6-probe/probe-e.quer.mp4` (171,5 s, 2.940.053 Bytes) und `probe-e.hoch.mp4` (33,4 s, 548.832 Bytes, 1080×1920), je mit `.json`-Zeitleiste; stumm, über `kai gpu run`, CPU/libx264. Standbilder aus den Filmen angesehen: quer 145 s (Statistik + Falle), 170,5 s (Merkspruch), hoch 32 s (Merkspruch).
- **Standbilder (angesehen):** `/tmp/schachcoach-kurse/film/kf-bildtest/probe-e.<quer|hoch>.kf6-<stat|stat7|falle|vertiefung|merkspruch>.png`; Kursseite `/tmp/schachcoach-kurse/film/kf-seitentest/{handy,desktop}.{light,dark}[.kurs|.stufe].png`.
- **Metadaten:** Merkspruch aus `merksprueche.json` statt Kennung (vorher stand „probe-e.“ im Text), erste Zeile Stufe, Abschnitt „Vertiefungen“ mit Link je `tiefer`-Teil, Fallen in den Kapitelmarken, Partien mit Quelle, Muster als Stichwörter, `m-`-Kurse.
- **Übersicht:** Gruppe „Muster“, Filter „Deine Stufe“ als Links `kurse.html?stufe=<n>`, je Kurs „ab Stufe“ und Merkspruch. Braucht im Index die optionalen Felder `stufe` und `merkspruch` (wiring).
- **Prüfung:** `node --test tests/kurs-film*.test.mjs tests/kurs-seite*.test.mjs` **29/29 grün** (`/tmp/kf-tests.log`); `node tools/check.mjs` grün, 144 Lektionen, drei bestehende Gambit-Hinweise. Volle Suite laut Antwort kf-gate nicht gefahren.

## Vorrunde: KF.5

- `tools/kurs-film.mjs` liest nun `kurse/<id>.json` und `<id>.wert.json`. Quer zeigt alle KU-Bilder, hochkant `kurz(K)`; keine Engine, keine Live-Aufrufe.
- Getrennte KU-Frage-/Antwortbilder werden einmal abgespielt: fünf Sekunden Denkpause ohne Lösung, danach Antwort mit Erklärung. Beide behalten ihre ursprüngliche Schrittnummer, auch in der Kurzfassung (London beginnt mit Schritt 10).
- Die Filmseite verwendet `seite` aus dem Kurs. Bewertungen einschließlich Matt/Patt kommen aus KU und den Wertdateien. Der Folgenadapter bleibt nur für Regressionstests bestehen.
- Dokumentation: reale Aufrufe, Formatwahl, Laufzeit/Größe, Exportgrenzen, Abnahme und vollständige Reihenfolge bis zum Ton vom Integrator. Metadaten benötigen reguläre Kurskennungen und drei echte Kapitel; technische einteilige Proben erfüllen das nicht.
- TASKS.md: ausschließlich KF.5 abgehakt. Keine Änderungen an Shared Files darüber hinaus.

## Abnahme und Ausgaben

Vier stumme MP4 mit je gleichnamiger JSON-Zeitleiste unter `/tmp/schachcoach-kurse/film/kf5-probe/`:

| Datei | Dauer | Bytes | Szenen |
| --- | ---: | ---: | ---: |
| `probe-e.quer.mp4` | 140,6 s | 2.238.872 | 33 |
| `probe-e.hoch.mp4` | 30,4 s | 491.144 | 8 |
| `probe-n.quer.mp4` | 37,2 s | 433.178 | 6 |
| `probe-n.hoch.mp4` | 37,2 s | 435.538 | 6 |

Alle vier über `/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- …` nacheinander gerechnet; Software-Chromium und CPU/libx264. Der Renderer bestätigt per ffprobe Maße, 30 fps und Filmdauer (Toleranz ein Bild). JSON separat auf lückenlose Zeiten ab null und Hochkantgrenze geprüft.

Zwölf tatsächlich angesehene Standbilder unter `/tmp/schachcoach-kurse/film/kf-bildtest/<probe-e|probe-n>.<quer|hoch>.<1|2|3>.png`: erstes Pfeilbild, längster Text, Schlussbild. Brett und Figuren vollständig, Texte lesbar, Pfeile und Zeichen sichtbar. Automatisierte Browserprüfung außerdem für jede Szene beider Kurse/Formate, echte Frage/Antwort, Figurenanzahl, Maße und Überlaufwächter. Keine neuen Abhängigkeiten.

## Prüfungen

- Abschließender gemeinsamer KF-Lauf: `node --test tests/kurs-film*.mjs tests/kurs-seite*.test.mjs`, **21/21 grün**, nichts übersprungen; Log `/tmp/kf5-alle-kf.log`.
- `node tools/check.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`: **grün**, 144 Lektionen, drei bestehende Gambit-Hinweise (`damiano`, `fishing-pole`, `kg-trap`); Log `/tmp/kf5-gate-check.log`.
- Vorgeschriebenes Gesamtgate `node --test tests/*.test.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`: **1.577/1.577 grün**, nichts übersprungen, 160,0 Sekunden; Log `/tmp/kf5-gate-tests-final.log`. Beide Spur-Gate-Befehle sind grün. `git diff --check` ebenfalls grün.
- Erster Gesamtgatestart: 1575/1577 grün; beide Browserprüfungen trafen auf den vom parallelen Proberender belegten Port 8992. Wiederholung ohne weitere KF-Prozesse gestartet; kein Portwechsel. Erster Sandbox-Testlauf konnte Node-Testunterprozesse nicht ausführen; alle hier aufgeführten Abnahmen außerhalb der Sandbox.

## Nächster Schritt

KF.1–KF.6 abgeschlossen. Offen nur Wiring beim Integrator/KU: Indexfelder `stufe` und `merkspruch` (Text) in `tools/kurs-pruef.mjs --index`, später Stimme-B-Export und echte Kurse. Sobald echte Kurse auf main liegen: `node tools/kurs-film.mjs <id> --plan` je Kurs fahren und die Kerndauer hier nennen.
