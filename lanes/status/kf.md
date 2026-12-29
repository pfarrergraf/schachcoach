# Spur KF – Status

Stand: 29.12.2026, Konto x1 (codex), Branch `kf`.

## Diese Runde: KF.4

Genau eine Scheibe abgeschlossen: statische Kursübersicht und eigene Kursadressen. Nur KF.4 in TASKS.md abgehakt.

- `kurse.html`, `kurse-seite.js`: Handy zuerst, automatisch hell/dunkel, Eröffnungen und Endspiele nach Rang. Je Kurs Titel, Kurzbeschreibung, verständlicher Stand, lokaler Mitspiellink und eigene Adresse `kurse.html?k=<id>`. Einzelkurs setzt Seitentitel und Meta-Beschreibung. Keine Engine, kein Framework, keine Laufzeit-KI.
- Einziger Datenabruf: `kurse/index.json`, ohne Zugangsdaten und ohne Weiterleitung. Der dokumentierte Index wird geprüft; Probekurse werden ausgeblendet. Leere Listen, fehlende/ungültige Daten und unbekannte Kennungen haben verständliche Meldungen. Texte werden als Text eingefügt.
- Optionales Indexfeld `video`: nativer Player nur für HTTP(S)-Mediendateien derselben Herkunft, ohne Vorabladen (`preload=none`). Fremde Player und Medien werden abgelehnt; CSP begrenzt zusätzlich Weiterleitungen. Keine Datenadresse bedeutet keinen Player. Kein fremder Server, kein Live-Aufruf, kein Upload.
- `tests/kurs-seite.test.mjs`: Indexvalidierung, Sortierung, Unveränderlichkeit und lokale Videoadressen. `tests/kurs-seite-browser.test.mjs`: echter Software-Chromium auf Port 8992, Übersicht und Einzelkurs auf Handy/Desktop hell/dunkel, Kopfmetadaten, Links, Lesebreite, Knopfgrößen, Videoregeln, HTML als Text und Fehler-/Leerzustände. Testdaten nur im begrenzten Testserver; kein Produktionsindex geschrieben.
- `tools/kurs-film.mjs`: Portbelegung wartet nun bei EADDRINUSE höchstens 20 Sekunden. Damit laufen Film- und Seitenabnahme auch im parallelen Gesamtgate auf demselben vorgeschriebenen Port. Die neue Seitenabnahme wartet ebenso.
- `docs/meisterkurse/film.md`: Übersicht, Index, optionale lokale Videos, Tests und Bildpfade dokumentiert. Keine neue Abhängigkeit, keine GPU.

## Bildabnahme

Browserabnahme **grün**, 390×800 und 1280×800, jeweils hell und dunkel. Alle acht PNGs tatsächlich mit `view_image` angesehen: Texte und Knöpfe lesbar, keine horizontale Überbreite, Titel und Karten vollständig innerhalb der Seitenbreite. Übersicht scrollt auf dem Handy; Einzelkurs bleibt übersichtlich. Die Bilder tragen ausdrücklich Testkurs-Titel, weil der Integrator den Produktionsindex noch nicht bereitgestellt hat.

Ablage: `/tmp/schachcoach-kurse/film/kf-seitentest/`

| Ansicht | Hell | Dunkel |
| --- | --- | --- |
| Handy Übersicht | `handy.light.png` | `handy.dark.png` |
| Handy Einzelkurs | `handy.light.kurs.png` | `handy.dark.kurs.png` |
| Desktop Übersicht | `desktop.light.png` | `desktop.dark.png` |
| Desktop Einzelkurs | `desktop.light.kurs.png` | `desktop.dark.kurs.png` |

## Prüfung

- Abschließender gemeinsamer KF-Lauf außerhalb der Sandbox: `node --test tests/kurs-film*.mjs tests/kurs-seite*.test.mjs`, **19/19 grün**, nichts übersprungen; Log `/tmp/kf4-alle-frei.log`.
- Paralleltest beider Browserabnahmen samt Seitenfunktionstests ebenfalls **4/4 grün**; Log `/tmp/kf4-browser-parallel.log`.
- Browser in der Sandbox zweimal gescheitert: `listen EPERM 127.0.0.1:8992`, direkter Wiederholungslauf bestätigt (`/tmp/kf4-browser-detail.log`). Autorisierter Lauf außerhalb grün (`/tmp/kf4-browser-frei.log`).
- `node tools/check.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`: **grün**, 144 Lektionen, drei bestehende Hinweise (`damiano`, `fishing-pole`, `kg-trap`); Log `/tmp/kf4-gate-check.log`.
- `git diff --check` und Syntaxprüfung der neuen JavaScript-Dateien grün.
- Vorgeschriebenes Gesamtgate `node --test tests/*.test.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish` außerhalb der Sandbox: **1.559/1.559 grün**, nichts übersprungen, 154,4 Sekunden; Log `/tmp/kf4-gate-tests-frei.log`. Der erste Sandboxlauf wurde nach Unterprozessproblemen und Stillstand abgebrochen (`/tmp/kf4-gate-tests.log`, be-messung). Der vollständige autorisierte Lauf bestätigt, dass diese Sandboxprobleme außerhalb nicht bestehen. Beide vorgeschriebenen Gate-Befehle sind grün.

## Übergabe und bestehende Artefakte

- `kurse/index.json` fehlt auf diesem Stand. Erzeugung und Commit liegen laut Formatvertrag beim Integrator. Die Seite meldet den fehlenden Index; sie legt selbst keinen an. Optionales `video` muss bei Bedarf durch den Integrator im Index geliefert werden.
- App-Anbindung von `index.html#kurs=…` liegt bei KU/Integrator. Die Übersicht setzt genau die vereinbarte Adresse.
- Frühere stumme Probevideos bleiben unter `/tmp/schachcoach-kurse/film/kf-probe/zeig-london-plan.{quer,hoch}.mp4`, jeweils 146 Sekunden, ca. 2,43 MB; Zeitleisten daneben. Sechs geprüfte Filmbilder unter `/tmp/schachcoach-kurse/film/kf-bildtest/`. Der Integrator kann die Filme wie angekündigt kopieren.
- Echten Stimme-B-Packexport liefert der Integrator später außerhalb der Tabu-Pfade, Format mit `stimme:B` wie dokumentiert. Diese Runde benötigt keinen Ton.

## Nächster Schritt

KF.5: Filmrenderer auf `kurse.bilder`/`kurz` und die KU-Probekurse umstellen; vorhandene Fragenform (separates Frage- und Antwortbild mit gleicher Nummer) korrekt adaptieren. Dokumentation um reale Aufrufe, Dauer, Größe und Schritte bis zum Ton ergänzen; Probekurse erneut quer/hoch prüfen. Zuerst Beiblatt und Antwortdatei lesen. KF.6 anschließend separat, sobald `kurse.kern` und die erweiterte Schnittstelle vorliegen. KF.1–KF.4 abgeschlossen.
