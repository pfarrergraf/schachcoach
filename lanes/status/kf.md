# Spur kf – Meisterkurse: Film und Übersicht

## Stand

KF.3 ist umgesetzt und in TASKS.md abgehakt. Diese Runde umfasst ausschließlich die Metadaten.
Neue Dateien: tools/kurs-meta.mjs, tests/kurs-film-meta.test.mjs und die Metadaten-Anleitung in docs/meisterkurse/film.md.

- Aufruf: `node tools/kurs-meta.mjs <id|alle> --format quer|hoch [--basis URL]`.
- Liest Kursdateien und `<id>.<format>.json` als Zeitleiste; kein Video, ffmpeg, Stockfish, Konto oder Netz nötig.
- JSON und Text enthalten Titel bis 70 Zeichen, zwei Inhaltssätze aus Kurzbeschreibung/Merksatz, Mitspiellink, Kapitel mit Zeit und Schrittnummer, Quellen, Rechnerstimme B, Stichwörter und Videodateiname.
- Mindestens drei echte Kapitel, Beginn bei 0:00, mindestens zehn Sekunden je Kapitel (auch nach Abrundung); ungültige Zeitleisten werden abgelehnt. Hochkant maximal 180 Sekunden.
- Probedaten sind über --kurse-dir und --film-dir möglich. Ausgabe nur unter dem vereinbarten Benutzer-Filmordner oder /tmp/schachcoach-kurse/film/. Auch Umleitung per Ordner-Symlink wird abgewiesen.
- Bei `alle` werden zuerst alle Kurse geprüft. Ein ungültiger Kurs hinterlässt keine teilweise neu erzeugte Serie.
- Kursdaten und kurse.js sind noch nicht vorhanden. Keine Probedaten im Repository angelegt.
- Keine neuen Abhängigkeiten. Keine GPU, kein Testserver, keine Uploads. Keine eigene Commit-Erstellung.

## Prüfungen

- `node tests/kurs-film-meta.test.mjs`: 6 bestanden, 0 Fehler. Prüft reine Daten und tatsächliche Dateiausgabe für Einzelkurs/alle mit synthetischen Zeitleisten; temporäre Dateien danach entfernt.
- `node --test tests/kurs-film-meta.test.mjs`: bestanden; auch im vollständigen Gate als Testdatei grün.
- `node --check tools/kurs-meta.mjs`, `node --check tests/kurs-film-meta.test.mjs` und `git diff --check`: grün.
- Genaues Spur-Gate `node --test tests/*.test.mjs`: Exit 1, 152 Testdateien, 148 bestanden, 4 fehlgeschlagen, Dauer 128 Sekunden. Log: /tmp/kf-gate-tests.log.
- Genaues Spur-Gate `node tools/check.mjs`: Exit 0, „alles in Ordnung (3 Hinweise) 144 Lektionen“. Log: /tmp/kf-gate-check.log. Hinweise: damiano/h4, fishing-pole/Ng4, kg-trap/Bc5.
- Die vier Fehlschläge betreffen unveränderte Bestandsdateien: be-messung.test.mjs (uv kann im schreibgeschützten Benutzer-Cache keine temporäre Datei anlegen), syntax.test.mjs (spawnSync /usr/bin/node EPERM), profil.test.mjs und varianten.test.mjs (spawnSync-Unterprozesse liefern leere Ausgaben statt erwarteter Fehlermeldungen). Syntax-EPERM direkt reproduziert; die anderen Fehler durch gezielte Direktläufe eingegrenzt. Logs: /tmp/kf-be-messung.log, /tmp/kf-syntax-direkt.log, /tmp/kf-profil-direkt.log, /tmp/kf-varianten-direkt.log.
- Bereit gemäß Sandbox-/Bestandsfehler-Regel. Runner muss das volle Gate vor dem Merge ausführen. Die bestehenden Tests wurden nicht geändert.
- Ausgabeproben nur unter /tmp/schachcoach-kurse/film/meta-test-*/; automatisch entfernt. Diese Runde erzeugt keine Videos oder Standbilder.

## Nächster Schritt

KF.1: tools/kurs-film.mjs und tools/kurs-film.html bauen. Bis KU auf main liegt mit Fo.bilder vorhandener Folgen arbeiten; zuerst --stumm. Quer 1920×1080, hoch 1080×1920, Frage fünf Sekunden mit Balken und anschließend Auflösung. Pro Film eine lückenlose Zeitleiste [{nr,k,t0,t1}] in Sekunden; mindestens drei Kapitel von je zehn Sekunden für das Metadatenwerkzeug berücksichtigen. Neue Tests unter tests/kurs-film*.mjs. Port ausschließlich 8992; nie audio/ oder .cache/ lesen. Ton erst über einen vom Integrator außerhalb der Tabu-Pfade bereitgestellten Export der Stimme-B-Clips anbinden. Nächste Sitzung zuerst die Antwortdatei im Haupt-Checkout prüfen (war diese Runde nicht vorhanden).
