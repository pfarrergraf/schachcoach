# Spur KF – Status

Stand: 29.12.2026, Konto x2 (codex), Branch `kf`.

## Diese Runde: KF.1

KF.1 vollständig umgesetzt und ausschließlich dessen Kästchen in TASKS.md abgehakt. Keine anderen Shared Files geändert. Keine Commits, kein Push, keine Veröffentlichung; der Runner erhält den Commit-Auftrag mit `ready: true`.

- `tools/kurs-film.mjs`: Folgen-Adapter über `Fo.bilder`, gespeicherte Bewertungen, deutsche Zugpaare, feste Lesezeiten, Kapitel von mindestens zehn Sekunden, fünf Sekunden Denkpause und anschließende Auflösung. Lückenlose Zeitleiste mit Sekunden und Schrittnummern neben jedem MP4. Hochkant über 180 Sekunden wird abgelehnt.
- `tools/kurs-film.html`: 1920×1080 mit Brett links/Text rechts und 1080×1920 mit Brett oben/Text unten; Bewertungsleiste, Pfeile, Felder, Zeichen, sichtbarer Pausenbalken und Mitspielhinweis. Textüberlauf und Bildgrenzen werden bei jedem Einzelbild geprüft; kein Abschneiden oder Auslassungszeichen.
- Ton ausschließlich über einen externen Stimme-B-Packexport (`--clips-dir`, Format in der Dokumentation). Bestehende `segments`/`hash` bleiben unverändert. Kein Zugriff auf die verbotenen Tonverzeichnisse. Echter Stimme-B-Export fehlt weiterhin; Packzerlegung und Fehlerfälle sind mit synthetischen Testdaten geprüft. Die echten Probevideos sind stumm.
- CPU/libx264 mit vier Fäden, Chromium mit `--disable-gpu`, CDP über Pipes, ausschließlich HTTP-Port 8992, begrenzte Liste öffentlicher Assets. Keine Engine für die Filme, keine GPU, keine Filter und keine Effekte. Ausgaben und vorübergehende Dateien ausschließlich im erlaubten Filmordner.
- ffprobe prüft vor der Ausgabe Maße, 30 Bilder/s und die Übereinstimmung von Filmdauer und Zeitleiste. Ein echter ffmpeg-Regressionstest prüft variable Standzeiten und das letzte Bild vor dem Schnitt.

## Prüfung

- `node tests/kurs-film.test.mjs`: **9/9 grün**, keine übersprungenen Tests. Dazu gehören die echte ffmpeg-Dauerprüfung, Fragen ohne vorweggenommene Lösung, Lese-/Sprechzeiten, Hochkantgrenze, Notation, Assetserver, Stimme-B-Packexport und Videoabnahme. Log: `/tmp/kf-unit-detail.log`.
- Vorgegebenes Gate `node --test tests/*.test.mjs`: **149/154 Testdateien grün**. Beide KF-Dateien (`kurs-film` und `kurs-film-meta`) grün. Log: `/tmp/kf-gate-tests-final2.log`.
- Bestehende Fehlschläge außerhalb KF: `be-messung.test.mjs`, `profil.test.mjs`, `syntax.test.mjs`, `varianten.test.mjs`. Bereits im ersten Gesamt-Gate dieser Runde: 150/154 mit genau diesen vier Dateien. Der direkte Syntaxlauf bestätigt `spawnSync /usr/bin/node EPERM` (`/tmp/kf-syntax-detail.log`); die übrigen entsprechen den bereits übergebenen Sandbox-/Unterprozessbefunden.
- Zusätzlich im letzten Gesamt-Gate: `kg-warnung.test.mjs` fehlgeschlagen (Dateilauf rund 60 Sekunden). Nach Ende der parallelen Renderläufe einzeln erneut geprüft: `node tests/kg-warnung.test.mjs`, **5/5 grün**, rund 12,7 Sekunden (`/tmp/kf-kg-detail.log`). Keine Änderung an dieser Datei oder ihrem Fachcode. Alle fünf genannten Testdateien stimmen mit `main` überein.
- Vorgegebenes Gate `node tools/check.mjs`: **grün**, 144 Lektionen, drei bestehende Hinweise (`damiano`, `fishing-pole`, `kg-trap`). Native Engine über `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`. Log: `/tmp/kf-gate-check-final.log`.
- `node --check` für beide neuen MJS-Dateien und `git diff --check`: grün.
- Sandbox blockierte zunächst den lokalen Listener mit `listen EPERM 127.0.0.1:8992`. Der autorisierte Probelauf außerhalb der Sandbox funktionierte. Context7 war mit ungültigem API-Schlüssel nicht verfügbar; keine Installation und keine Netzrecherche durchgeführt.

## Probevideos und angesehene Bilder

Ausgabe unter `/tmp`, weil der Heimatordner in dieser Sandbox nicht beschreibbar ist. Abhängigkeiten Node, Chromium und ffmpeg/ffprobe sind vorhanden.

| Probe | Maße | Dauer | Größe |
| --- | --- | --- | --- |
| `/tmp/schachcoach-kurse/film/kf-probe/zeig-london-plan.quer.mp4` | 1920×1080 | 146,000 s | 2.425.798 Byte |
| `/tmp/schachcoach-kurse/film/kf-probe/zeig-london-plan.hoch.mp4` | 1080×1920 | 146,000 s | 2.510.175 Byte |
| `/tmp/schachcoach-kurse/film/kf-probe/e-kf-fragenprobe.quer.mp4` | 1920×1080 | 10,000 s | synthetische Frage |

Alle Videos: H.264, 30 Bilder/s, ohne Ton. Zeitleisten jeweils daneben als `.json`. Die Fragenprobe zeigt Schrittnummer 0 von 0 bis 5 Sekunden als Frage und von 5 bis 10 Sekunden als Auflösung.

Folgende Standbilder wurden mit `view_image` tatsächlich angesehen; Brett und Text sind vollständig sichtbar:

- `/tmp/schachcoach-kurse/film/kf-probe/kf-quer.jpg` (Folge bei 50 s).
- `/tmp/schachcoach-kurse/film/kf-probe/kf-hoch.jpg` (Folge bei 50 s).
- `/tmp/schachcoach-kurse/film/kf-probe/kf-frage.jpg` (2 s, Anfangsstellung ohne Lösungspfeile, Frage und Balken).
- `/tmp/schachcoach-kurse/film/kf-probe/kf-antwort.jpg` (7 s, e4 mit Pfeil/Feld/Zeichen und Begründung).

Dies ersetzt **nicht** KF.2: Dort fehlen noch der automatisierte Browser-Bildtest und drei Einzelbilder pro Format. KF.2 bleibt offen. Ebenso bleiben KF.4 und KF.5 offen.

## Nächster Schritt

KF.2: Neue Tests unter `tests/kurs-film*.mjs` ergänzen: aus einer vorhandenen Folge je Format drei Einzelbilder rendern, Maße, Textkasten und vollständiges Brett prüfen; bei fehlendem ffmpeg ausdrücklich überspringen. Die bestehenden Probevideos können wiederverwendet oder neu gebaut werden. Drei Standbilder je Format unter dem erlaubten Filmordner ablegen, tatsächlich ansehen und hier dokumentieren. Browser/Server nur auf Port 8992; für Sandbox-Listenerfehler den bereits autorisierten lokalen Probelauf außerhalb der Sandbox nutzen. Die Seite stellt `lade`, `bild` und `pruefe` für die Bildabnahme bereit. Keine Tonverzeichnisse lesen. Vor Beginn die Antwortdatei im Haupt-Checkout prüfen; sie fehlte diese Runde weiterhin. Danach KF.4; die Umstellung auf KU und echten Stimme-B-Ton bleibt KF.5.
