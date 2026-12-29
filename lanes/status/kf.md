# Spur KF – Status

Stand: 29.12.2026, Konto x2 (codex), Branch `kf`.

## Diese Runde: KF.2

Genau eine Scheibe: automatisierte und manuelle Bildabnahme. Nur KF.2 in TASKS.md abgehakt.

- `tests/kurs-film-bild.test.mjs`: echter Software-Chromium über denselben begrenzten Assetserver wie der Renderer, ausschließlich Port 8992. Drei Bilder je Format aus `zeig-london-plan`: erstes Pfeilbild, längster Lehrtext, Merksatz. Prüft echte PNG-Maße, Bildgrenzen und Textüberlauf, quadratisches vollständiges Brett, Figurenanzahl und Grenzen von Figuren/Koordinaten, Pfeilanzahl und gültige Pfeilgeometrie. Absichtlich überlanger Text muss scheitern. Frage/Auflösung aus einem echten Folgenzug prüfen Seite am Zug, Balken und verborgene Lösungspfeile. Fehlendes ffmpeg oder Chromium wird ausdrücklich als Überspringen gemeldet.
- `tools/kurs-film.mjs`: bestehende Server-/Browserhelfer exportiert, damit Bildtest und Renderer denselben Weg nehmen.
- Integrator-Antwort `kf-sicht` umgesetzt: Hochkant Brett 70 Pixel höher, Kopf näher am oberen Rand, Lehrtext 49 statt 41 Pixel (weiterhin bei Bedarf bis 30 Pixel). Denkpause nennt die Seite am Zug. Folgenpfeile waren bereits eingebunden und werden jetzt ausdrücklich im echten Browser geprüft.
- Dokumentation der Bildabnahme in `docs/meisterkurse/film.md`. Keine neue Abhängigkeit, kein Zugriff auf Tabu-Pfade, keine GPU, kein Upload, kein eigener Commit.

## Bildabnahme und erneuerte Probevideos

Alle sechs PNGs tatsächlich mit `view_image` angesehen: Brett, Figuren, Koordinaten, Bewertung, Pfeile und Text vollständig sichtbar; längster Text lesbar. Hochkant weniger Abstand über dem Brett und größerer Lehrtext.

| Format | Standbild 1 (Pfeil) | Standbild 2 (längster Text) | Standbild 3 (Merksatz) |
| --- | --- | --- | --- |
| Quer | `/tmp/schachcoach-kurse/film/kf-bildtest/zeig-london-plan.quer.1.png` | `/tmp/schachcoach-kurse/film/kf-bildtest/zeig-london-plan.quer.2.png` | `/tmp/schachcoach-kurse/film/kf-bildtest/zeig-london-plan.quer.3.png` |
| Hoch | `/tmp/schachcoach-kurse/film/kf-bildtest/zeig-london-plan.hoch.1.png` | `/tmp/schachcoach-kurse/film/kf-bildtest/zeig-london-plan.hoch.2.png` | `/tmp/schachcoach-kurse/film/kf-bildtest/zeig-london-plan.hoch.3.png` |

Probevideos mit jetzigem Layout nacheinander erneuert, CPU/libx264 (vier Fäden), stumm:

| Pfad | Maße | Dauer | Größe |
| --- | --- | --- | --- |
| `/tmp/schachcoach-kurse/film/kf-probe/zeig-london-plan.quer.mp4` | 1920×1080 | 146,000 s | 2.425.798 Byte |
| `/tmp/schachcoach-kurse/film/kf-probe/zeig-london-plan.hoch.mp4` | 1080×1920 | 146,000 s | 2.425.410 Byte |

Zeitleisten jeweils daneben als `.json`. ffprobe bestätigt H.264, 30 Bilder/s, exakte Dauer und Maße; kein Tonstream. Renderlog `/tmp/kf-probe-neu.log`. Der Integrator kann die fertigen MP4s aus diesen Pfaden kopieren. Die frühere synthetische Fragenprobe aus KF.1 bleibt ebenfalls unter `kf-probe/`.

## Prüfung

- Alle KF-Tests außerhalb der Sandbox: `node --test tests/kurs-film*.mjs`, **16/16 grün**, nichts übersprungen; Log `/tmp/kf2-alle-frei.log`.
- Neuer Bildtest zuerst innerhalb der Sandbox: `listen EPERM 127.0.0.1:8992`, direkter Wiederholungslauf bestätigt (`/tmp/kf-bild-detail.log`). Autorisierter Lauf außerhalb der Sandbox grün (`/tmp/kf-bildtest-frei.log`), ebenso abschließender KF-Gesamtlauf.
- `node tools/check.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`: **grün**, 144 Lektionen, drei bestehende Hinweise (`damiano`, `fishing-pole`, `kg-trap`); Log `/tmp/kf2-gate-check.log`.
- `git diff --check`: grün.
- Vorgegebenes Gesamt-Gate `node --test tests/*.test.mjs`: **153/158 Testdateien grün**, Lauf vollständig beendet (152,7 s). Log `/tmp/kf2-gate-tests.log`. Fehlschläge: neuer Browser-Bildtest wegen Sandbox-Listener (außerhalb 16/16 KF grün) sowie die vier bereits bekannten Dateien `be-messung`, `profil`, `syntax`, `varianten`. Diese vier Testdateien sind gegenüber `main` unverändert. Direkte Diagnoseläufe: `/tmp/kf2-{be-messung,profil,syntax,varianten}.log`; `be-messung`: Werkzeug-Lock nicht beschreibbar, `syntax`: `spawnSync /usr/bin/node EPERM`, `profil`/`varianten`: erwartete Unterprozessausgabe leer. Keine Änderungen außerhalb KF zur Behebung. Runner muss das volle Gate außerhalb der Sandbox fahren.

## Nächster Schritt

KF.4: statische Kursübersicht `kurse.html`, `kurse-seite.js` und `tests/kurs-seite*.mjs` bauen. Zuerst Beiblatt und Antwortdatei im Haupt-Checkout lesen, dann nur KF-Abschnitt und benötigtes Kursindexformat prüfen. Nur `kurse/index.json` laden, Eröffnungen/Endspiele, hell/dunkel, Handy zuerst, Einzelseite `?k=<id>`, Kopfmetadaten, lokale Mitspiellinks, Video erst bei vorhandener Adresse. Browserabnahme 390×800 und 1280×800 auf Port 8992, Bilder ansehen und dokumentieren. KF.5 (KU-Adapter) und KF.6 anschließend separat; echten Stimme-B-Export liefert später der Integrator. KF.1, KF.2 und KF.3 sind abgeschlossen.
