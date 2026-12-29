# Spur KF – Stand 30.12.2026

## Diese Runde: Port-Fix (Antwort kf-port1)

- Commit `054100c`: `filmserver(port=8992)` nimmt einen Port; Bildabnahme und Kursseitentest lauschen auf `listen(0,'127.0.0.1')` und navigieren zu `server.address().port`. Die alte EADDRINUSE-Warteschleife ist entfernt. 8992 bleibt nur Vorgabe beim Handaufruf von `tools/kurs-film.mjs`.
- Neuer Test: zwei Filmserver gleichzeitig erhalten verschiedene Loopback-Ports und liefern nur Filmassets.
- Prüfung: `node --test tests/kurs-film*.test.mjs tests/kurs-seite*.test.mjs` **22/22 grün** (`/tmp/kf-test.log`); `node tools/check.mjs` grün, 144 Lektionen, drei bestehende Gambit-Hinweise. Volle Suite laut Antwort kf-gate nicht gefahren.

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

KF.6 als eigene Scheibe. `kurse.kern(K)` liegt jetzt in `kurse.js` (Zeile ~89), ebenso `bilder()` mit `stat`, `falle`, `muster`, `tiefer`, `stufe`. Zuerst prüfen, ob KU-Probekurse mit `tiefer`-Teilen, `{stat}`, Falle und Merkspruch vorhanden sind; dann Kern statt Vollkurs, Vertiefungshinweise, Statistiktafel, Fallenkennzeichen, Merkspruch-Schlusstafel, Musterzeile, Metadaten und Übersicht mit Stufen/Mustern umsetzen. Echten Stimme-B-Export liefert der Integrator später. KF.1–KF.5 abgeschlossen.
