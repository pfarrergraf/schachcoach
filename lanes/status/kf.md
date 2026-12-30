## Nächster Schritt

1. Sobald KAI die sieben Kapitelansagen (Stimme B) liefert: Trenner aus Einstiegsbild und Ansage bauen, Ansagen-Index schreiben, `--reihenplan` prüfen und Bauernendspiel-Reihe per Streamkopie zusammensetzen. Texte und Ablauf: `docs/meisterkurse/film.md`. Der externe Ordner `stimme/reihe-bauernendspiele/` fehlt weiterhin (30.12., Runde x1).
2. Sobald KAI neuen Ton für `n-koenigsdurchbruch` liefert: nur quer neu bauen: `kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs n-koenigsdurchbruch --format quer --clips-dir ~/.local/share/schachcoach/kurse/stimme/n-koenigsdurchbruch`. Danach Tonprüfung, Standbilder, Metadaten und aktuellen Renderbericht ergänzen; hochkant ist für diesen Kurs ausdrücklich nicht vorgesehen. Der vorhandene Querfilm hat den alten falschen Text und bleibt unbrauchbar. Ton-Index unverändert seit 30.12. 11:39:52.
3. Die zwölf zuvor offenen Kurse sind vollständig neu gerendert und geprüft; ihren Serienlauf nicht erneut starten, solange Kennung und Quellen unverändert sind.

## Runde x1, 30.12.2026: zwölf Kurse mit Stimme B vollständig erneuert

Die Scheibe aus dem vorherigen Beiblatt ist abgeschlossen. Aufruf über `/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie` mit genau diesen zwölf IDs (Tabellenreihenfolge). Seriell auf Port 8992, Ausgabe nur im vorhandenen externen Filmordner, kein Upload. Lauf beendet mit Exit 0: 24 neue Filme, null übersprungen, null Fehler. Anwendungscode und TASKS.md blieben unverändert (KF.1–KF.8 waren bereits abgehakt).

Ausgabeordner: `/home/benjamin_graf/.local/share/schachcoach/kurse/film/`. Je Kurs `<id>.quer.mp4`, `<id>.hoch.mp4`, zugehörige `.json`-Zeitleisten und `.render.json`-Berichte. Metadaten unter `meta/`, Standbilder unter `standbilder/`, Gesamtübersicht `uebersicht.json` ebenfalls neu geschrieben. Größen in MiB; Zeiten in Sekunden:

| Kurs | quer s | hoch s | MiB quer / hoch | Kurs-Blob |
| --- | ---: | ---: | ---: | --- |
| `e-london` | 879.9 | 145.1 | 27.7 / 4.8 | `0356f24a` |
| `m-abzug` | 267.5 | 140.8 | 8.5 / 4.4 | `a4b9a95c` |
| `m-f7-f2` | 254.3 | 117.4 | 8.1 / 3.8 | `7825e434` |
| `m-gabel` | 259.2 | 133.1 | 8.0 / 4.1 | `912425fb` |
| `m-griechisches-geschenk` | 322.5 | 168.8 | 10.3 / 5.4 | `a396e458` |
| `m-grundreihe` | 293.5 | 172.7 | 8.6 / 5.0 | `70ceb90f` |
| `m-ueberlastung` | 317.1 | 131.0 | 9.6 / 4.0 | `d6863721` |
| `m-zugzwang` | 305.4 | 127.6 | 8.3 / 3.5 | `dd530b80` |
| `n-damenmatt` | 195.3 | 171.2 | 5.0 / 4.3 | `d9d878d4` |
| `n-lucena` | 274.2 | 149.2 | 7.5 / 3.9 | `a1636e3e` |
| `n-turm-grundreihenmatt` | 84.8 | 84.8 | 2.4 / 2.4 | `071bb046` |
| `n-turmmatt` | 184.5 | 160.3 | 4.6 / 4.0 | `3f244297` |

Abschließende, lesende Verifikation über `serienauftraege`, `serienkennung` und `mainstand`: Alle 24 Kennungen stimmen mit den aktuellen Eingaben überein; die relevanten Kurs-, Bewertungs- und Merkspruchquellen passen zu main (`b0a8d1b1` zur Prüfzeit). Alle 24 Berichte nennen eine vorhandene Tonspur und `pruefung.ok:true`; alle Hochkantfassungen bleiben unter 180 Sekunden. Die Berichte enthalten Kurs- und Ton-Blob sowie die vollständige Renderkennung. Protokolle: `/tmp/kf-serie-x1.log`, `/tmp/kf-verifikation-x1.log`, Details `/tmp/kf-verifikation-x1.json`.

Neue Standbilder tatsächlich angesehen (im obigen Ausgabeordner):

- `standbilder/e-london.hoch.frage.png`: kompletter Text, Brett, Gegnerpfeil, Seite am Zug und Denkpause; ohne Bewertungsleiste.
- `standbilder/e-london.quer.statistik.png`: drei Stufen, Herkunft und Punktquote für Weiß, farbig zugeordnete Zugpfeile.
- `standbilder/m-f7-f2.quer.einstieg.png`: gut lesbarer Einstieg ohne Bewertungsleiste.
- `standbilder/m-griechisches-geschenk.quer.merkspruch.png`: Merkspruch mit Schlussstellung, vollständig lesbar.
- `standbilder/m-zugzwang.hoch.frage.png`: vollständige Frage, ohne Bewertungsleiste.

Erste Statistiktafel London quer: ab 75.367 s laut neuer Zeitleiste.

Gate und Prüfung:

- Vorgabe `node --test tests/*.test.mjs` ausgeführt: Sandboxlauf Exit 1, 178 bestanden / 17 fehlgeschlagen (195 insgesamt), Log `/tmp/kf-tests-x1.log`. Keine fremden Tests geändert oder untersucht.
- KF-Ursache exemplarisch direkt belegt (`node tests/kurs-film-kern.test.mjs`): 12/14 grün, zwei Prozesssperren `spawnSync git EPERM` und `spawnSync ffmpeg EPERM`; Log `/tmp/kf-kern-direkt-x1.log`.
- Daraufhin eigene Tests mit freigegebenen Kindprozessen: `node --test tests/kurs-film*.mjs tests/kurs-seite*.mjs` — **55/55 grün**, einschließlich Browser-/Bildabnahme, Exit 0. Log `/tmp/kf-eigene-tests-freigegeben-x1.log`.
- Vorgabe `node tools/check.mjs`: **grün**, 144 Lektionen, drei Hinweise, Exit 0; Log `/tmp/kf-check-x1.log`. Das volle Gate bleibt beim Runner.

Zwei alte wiring-Punkte sind anhand `kurse.js` erledigt: `statStufen` wird weitergereicht und geprüft; der Indexeintrag enthält `stufe` und `merkspruch`. Aus dem Beiblatt entfernt. Offen bleiben die Ansageclips und der korrigierte Königsdurchbruch-Ton (Index-mtime geprüft: weiterhin 11:39:52); der Ansagenordner existiert noch nicht. Keine zusätzlichen Abhängigkeiten installiert.


## Runde c3, 30.12.2026 17:45: Reihe Bauernendspiele vorgeprüft (kf-reihen8), Kennungsfehler behoben

Ich habe main per Fast-Forward hereingeholt (`git merge --ff-only main`, danach 9e0ef87e). Ein Prüfskript lief über die sieben geprüften Bauernendspiele, mit den Funktionen der Vorprüfung, aber ohne Ansagen (`/tmp/kf-reihe/filme.mjs`). Ergebnis: alle sieben Renderkennungen veraltet. Die Ursache ist mit einem Befehl belegt: Mit der `merksprueche.json` vom Renderzeitpunkt (Blob dcb705c6) stimmen alle sieben Kennungen. Die eigenen Sprüche der sieben Kurse sind in beiden Fassungen gleich. Der Grund war ein Fehler im Werkzeug: `serienkennung` hashte die ganze Merkspruchdatei, `mainstand` verglich ihren ganzen Blob. Jeder neue Spruch eines anderen Kurses machte deshalb alle Filme ungültig, und `--reihenplan` konnte nie grün werden.

Behoben in 346669d9: Kennung und main-Prüfung nehmen aus `merksprueche.json` nur den eigenen Eintrag (das hatte der Integrator in kf-main7 verlangt). Dazu ein Test in `tests/kurs-film-kern.test.mjs`: Ein fremder Spruch ändert die Kennung nicht und bricht nicht ab, der eigene schon. Gate grün: 2089 Tests bestanden, keiner fehlgeschlagen; `check.mjs` meldet „alles in Ordnung“.

Danach habe ich die sieben Kurse quer und hochkant neu gerendert (`kai gpu run … --serie n-opposition … n-reserve-tempo`, Log `/tmp/kf-serie19.log`, rc 0). Alle 14 Filme haben `pruefung.ok:true`. Die SHA256 der Quer-MP4 sind gleich wie vorher, der Render ist also deterministisch. Das Prüfskript meldet jetzt für alle sieben keinen Fehler. Das Segmentformat ist bei allen gleich, die Summe beträgt 1376,733 s (22:56,7) ohne Ansagen. Die Tabelle steht in `docs/meisterkurse/film.md`.

Der echte Aufruf `node tools/kurs-film.mjs --reihenplan --film-dir … --stimme-dir … --ansagen <leerer Index>` bricht mit `n-opposition: Fertiges Ansagesegment fehlt im Index.` ab. Die Reihe ist damit nur noch durch die sieben Stimme-B-Ansagen blockiert. Ersatzclips habe ich keine gebaut.

## Runde c3, 30.12.2026: Serie 17 abgenommen (kf-einstieg), n-koenigsdurchbruch wartet auf Ton

Serie 17 (`--serie` über 20 Kurse, Werkzeug 3aad9679, Log `/tmp/kf-serie17.log`) ist durchgelaufen, Logende 16:26, 40 Filme, alle `pruefung.ok:true`, keine Szene ohne Ton. `n-fern` hochkant ist jetzt da (Kurzfassung `[1,2,5,7]`, 155,6 s).

Einstiegsstandbilder angesehen: `m-f7-f2` (quer und hoch), `m-grundreihe` quer, `m-zugzwang` quer. Keines zeigt eine Bewertungsleiste oder „Matt in …“. Der Befund aus Serie 15 ist damit in den Filmen behoben.

`n-koenigsdurchbruch` quer neu bauen (Einzelaufruf, Log `/tmp/kf-kd18.log`) bricht ab mit `Stimme-B-Clip fehlt: Dein König geht nach d4 … muss weichen …`. Grund: ke hat den Kurstext um 15:29 berichtigt (430d4442, Blob ba095620 → 5f024e52; ein Schritt „muss zur Seite“ → „muss weichen“, die Erklärungen zu Kc3/Ke3, `sonst` und eine Frage, d4 → d5). Der Ton-Index (Datei von 11:39) hat diese Sätze nicht. **Der vorhandene Querfilm von 12:40 zeigt noch den alten, fachlich falschen Wortlaut („gibst du das Feld d4 wieder her“) und ist nicht zu verwenden.** Ton bei KAI angefragt (`wiring`). Alle anderen 40 Renderberichte stimmen im Kurs-Blob mit dem Arbeitsstand überein (Schleife über alle `render.json`, `git hash-object`).

Ablage `/home/benjamin_graf/.local/share/schachcoach/kurse/film/`, Werte aus `render.json` und Dateigröße:

| Film | quer | hoch | Kurs-Blob | Ton-Index |
| --- | --- | --- | --- | --- |
| e-london | 879,9 s | 145,1 s | 0356f24a | 8b1ca5af |
| m-abzug | 267,5 s | 140,8 s | a4b9a95c | 11edf9fe |
| m-f7-f2 | 254,3 s | 117,4 s | 7825e434 | b15917b1 |
| m-gabel | 259,2 s | 133,1 s | 912425fb | ae3faa2f |
| m-griechisches-geschenk | 322,5 s | 168,8 s | a396e458 | 8ba09865 |
| m-grundreihe | 293,5 s | 172,7 s | 70ceb90f | c43881d0 |
| m-ueberlastung | 317,1 s | 131,0 s | d6863721 | 21b445d0 |
| m-zugzwang | 305,4 s | 127,6 s | dd530b80 | 9494e2b7 |
| n-damenmatt | 195,3 s | 171,2 s | d9d878d4 | f27960bb |
| n-fern | 304,9 s | 155,6 s | 6a89f8c2 | ad08db97 |
| n-halten | 196,2 s | 140,0 s | aaeae9cd | 26cb1f67 |
| n-koenigsdurchbruch | **veraltet** (245,2 s, alter Text) | fehlt, bleibt nur quer | ba095620 (main 5f024e52) | d2f3d5e7 |
| n-lucena | 274,2 s | 149,2 s | a1636e3e | cadce608 |
| n-opposition | 179,1 s | 139,9 s | fd303620 | cb0e1b29 |
| n-quadrat | 198,1 s | 144,2 s | d75a1084 | 02876387 |
| n-reserve-tempo | 147,0 s | 145,0 s | 5addd4df | 7d91c8f5 |
| n-schluesselfelder | 192,2 s | 157,8 s | 980c15a9 | 86852631 |
| n-sechste | 159,3 s | 157,3 s | 8a1a3e65 | a75c0bdb |
| n-turm-grundreihenmatt | 84,8 s | 84,8 s | 071bb046 | 56a21988 |
| n-turmmatt | 184,5 s | 160,3 s | 3f244297 | e5832d7c |

Längste Stille je Film 6,1 bis 8,9 s (an den Fragen). Alle Hochkantfassungen unter drei Minuten.

Spur-Gate im Worktree: `node --test tests/*.test.mjs` 2076/2076 bestanden, Exit 0 (`/tmp/kf-gate-r18.log`); `node tools/check.mjs` Exit 0, 144 Lektionen, drei bestehende Hinweise (`/tmp/kf-check-r18.log`).

Kein Code geändert. Diese Scheibe besteht aus Abnahme, Status und Beiblatt.


## Runde c3, 30.12.2026: Serie 15 – sechs Kurse mit Ton (kf-ton9)

Genau eine Scheibe: die sechs Kurse aus kf-ton9 (main 498217d6 im Worktree, nachgesehen mit `git merge-base --is-ancestor`) quer und hochkant mit Ton gebaut. Vorher je Kurs `git diff --quiet main -- kurse/<id>.json` (alle Exit 0). Aufruf: `/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie m-zugzwang m-f7-f2 m-ueberlastung m-abzug n-fern n-koenigsdurchbruch`, nacheinander auf Port 8992. Wartete bis 12:26 auf den Stapelplatz (schach-zug); letzter Renderbericht `n-koenigsdurchbruch.quer.render.json` 12:40:11, Logende 12:40:21 (`ls -l`). Exit 1 nur wegen der zwei erwarteten Hochkant-Ablehnungen. Log `/tmp/kf-serie15.log`.

Ablage `/home/benjamin_graf/.local/share/schachcoach/kurse/film/`. Werte aus den `<id>.<format>.render.json` und der Dateigröße:

| Film | Dauer | Bytes | Bild / Ton | Szenen, ohne Ton | längste Stille | Kurs-Blob | Ton-Index |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m-zugzwang.quer | 305,4 s (5:05) | 8.686.902 | 305,433 / 305,433 | 38, 0 | 7,5 s | dd530b80 | 9494e2b7 |
| m-zugzwang.hoch | 127,6 s (2:08) | 3.629.214 | 127,633 / 127,633 | 17, 0 | 6,4 s | dd530b80 | 9494e2b7 |
| m-f7-f2.quer | 254,3 s (4:14) | 8.499.913 | 254,333 / 254,333 | 28, 0 | 6,4 s | 7825e434 | b15917b1 |
| m-f7-f2.hoch | 117,4 s (1:57) | 3.963.619 | 117,433 / 117,433 | 13, 0 | 6,4 s | 7825e434 | b15917b1 |
| m-ueberlastung.quer | 317,1 s (5:17) | 10.101.467 | 317,133 / 317,133 | 39, 0 | 6,1 s | d6863721 | 21b445d0 |
| m-ueberlastung.hoch | 131,0 s (2:11) | 4.226.355 | 130,967 / 130,966 | 14, 0 | 6,1 s | d6863721 | 21b445d0 |
| m-abzug.quer | 267,5 s (4:27) | 8.891.821 | 267,467 / 267,466 | 31, 0 | 6,4 s | a4b9a95c | 11edf9fe |
| m-abzug.hoch | 140,8 s (2:21) | 4.629.718 | 140,767 / 140,766 | 15, 0 | 6,4 s | a4b9a95c | 11edf9fe |
| n-fern.quer | 304,9 s (5:05) | 8.924.206 | 304,9 / 304,9 | 24, 0 | 8,4 s | a7bcc6d3 | ad08db97 |
| n-fern.hoch | **fehlt**: über drei Minuten | | | | | a7bcc6d3 | |
| n-koenigsdurchbruch.quer | 245,2 s (4:05) | 7.354.492 | 245,2 / 245,2 | 20, 0 | 8,8 s | ba095620 | d2f3d5e7 |
| n-koenigsdurchbruch.hoch | **fehlt**: über drei Minuten | | | | | ba095620 | |

Alle zehn Renderberichte `pruefung.ok:true`, Tonspur vorhanden, keine Szene ohne Ton. Merksprüche-Blob in allen 00379b78. Hinweis des Werkzeugs bei allen Querfassungen: Kern unter acht Minuten (keine Lesezeit, kein Inhalt geändert). Metadaten `meta/<id>.<format>.{json,txt}` und `uebersicht.json` vom Serienlauf neu geschrieben. Nichts hochgeladen.

Standbilder tatsächlich angesehen, alle vier je Film (Einstieg, Frage, Auflösung, Merkspruch) für alle zehn Filme, 40 Bilder, als Kontaktbogen je Film und Format (`/tmp/kf-blatt/<id>.<format>.png`, mit ffmpeg aus `standbilder/` zusammengesetzt). In allen: Brett ganz im Bild, kein Text abgeschnitten, Frage ohne Bewertungsleiste mit „Weiß am Zug“ und Denkpausenbalken, Auflösung mit Pfeilen und Leiste, Merkspruch vollständig. Leisten in Klartext (M1, M19, „Sieg“, +6,4).

**Befund (Werkzeug, nächste Scheibe):** In `m-f7-f2` zeigt das Einstiegsbild unmittelbar vor der Frage in derselben Stellung „Matt in 1 für Weiß“ und die Leiste „M1“ (quer und hoch). Das verrät der Frage „Wer deckt den Bauern dort?“, dass ein Matt in einem Zug existiert. Ähnlich, aber harmlos: `m-zugzwang` Einstieg „Matt in 20“. Vorschlag: In `tools/kurs-film.mjs` Bewertung und Klartext auch im Textbild weglassen, das direkt vor einer Frage mit gleicher Stellung steht (wie KF.7a), mit Test.

Kürzung hochkant (nicht schneller abspielen, nur Teilauswahl; Zeitplan ist für quer und hoch gleich, gesprochene Länge lag bei m-zugzwang ~1 % über der Lesezeit-Planung). Nachgerechnet mit `kursbilder`+`drehplan` und geänderter `kurzfassung` (Skript außerhalb des Repos, `/tmp/kf-kurz/sim.mjs`):

- `n-fern`: jetzt `[1,2,3,5,7]` → über 180 s (Teile 39,6+42,4+26,4+54,8+20,6 s). Vorschlag **`[1,2,5,7]` ≈ 155 s**: Köder, beide Könige schlagen („dein g-Bauer hat freie Bahn“), Gegenbeispiel Randbauer, Mitnehmen. Entfällt nur „Der g-Bauer wird Dame“ (das Durchlaufen). Lehrgedanke und Gegenbeispiel bleiben. Alternative `[1,2,3,7]` ≈ 127 s ohne Gegenbeispiel.
- `n-koenigsdurchbruch`: jetzt `[1,2,3,5]` ≈ 202 s. Der Lehrgedanke braucht 1 (Opposition), 2 (Ausweichen, a-Bauer fällt) und 3 (Köder) nacheinander; jede Teilauswahl darunter bricht die Kette (Teil 3 setzt die Stellung aus Teil 2 voraus). `[1,2,3]` ≈ 176 s ohne „Was du mitnimmst“ ist zu knapp unter der Grenze und verliert die Zusammenfassung. Daher **nur quer gebaut**. Möglich wäre nur, dass ke Teil 2 (59,6 s, fünf Schritte) im Text strafft; das bräuchte neuen Ton.

Spur-Gate im Worktree, genau die geforderten Befehle:
- `node --test tests/*.test.mjs`: **1972/1972 bestanden**, 0 Fehler, 0 übersprungen, Exit 0; `/tmp/kf-gate-r15.log`, nach der Abnahme erneut grün `/tmp/kf-gate-r15b.log`.
- `node tools/check.mjs`: **Exit 0**, 144 Lektionen, drei bestehende Gambit-Hinweise; `/tmp/kf-check-r15.log`, erneut `/tmp/kf-check-r15b.log`.

Kein Code geändert; diese Scheibe besteht aus den Filmen (außerhalb des Repos), Status und Beiblatt. TASKS.md und Shared Files unverändert (KF.1–KF.8 schon abgehakt).

## Runde x2, 30.12.2026: Gate-Reparatur nach d029288148

Genau eine Scheibe: den Fehler `Browser-Zeitlimit: Runtime.evaluate` aus dem Integrations-Gate behoben. `tools/kurs-film.html` wartet vor Standbildern nicht mehr auf zwei Animationsframes, die in inaktiven Tabs ausbleiben können. Stattdessen misst die vorhandene Überlaufprüfung das fertige Layout; die anschließende Screenshot-Aufnahme zeichnet es. Keine Änderung an der 30-Sekunden-Fehlerschranke, an Shared Files oder an Kursdaten.

Regression: Die Browser-Bildabnahme ersetzt `requestAnimationFrame` vorübergehend durch eine Funktion ohne Rückruf. `bild()` muss trotzdem innerhalb einer Sekunde erfolgreich zurückkehren, die Layoutprüfung bestehen und einen PNG-Screenshot erlauben. Die ursprüngliche Wartebedingung würde diese Gegenprobe nicht bestehen. Fokussierter Browserlauf einschließlich vollständigem stummen Probekursfilm: 2/2 bestanden, keine übersprungen (46,36 s; `/tmp/kf-bild-verified.log`). Dokumentation in `docs/meisterkurse/film.md` ergänzt.

Spur-Gate im Worktree mit genau den geforderten Befehlen:
- `node --test tests/*.test.mjs`: außerhalb der Sandbox vollständig grün, 1967/1967 bestanden, 0 Fehler, 0 übersprungen, 301,75 s; Exit 0. Log `/tmp/kf-unit-outside.log`.
- `node tools/check.mjs`: grün, 144 Lektionen, drei bestehende Gambit-Hinweise; Exit 0. Log `/tmp/kf-lessons-gate.log`.

Der vorherige Unit-Versuch innerhalb der Sandbox lieferte nur `testCodeFailure` ohne Detaildiagnose und blieb stehen; gezielt beendet, nachdem der vollständige Lauf außerhalb gestartet war. Kein grünes Sandbox-Ergebnis behauptet. Der grüne vollständige Lauf liegt knapp über dem 5-Minuten-Limit des Runners; bei gleicher Last könnte dessen Zeitlimit greifen. Keine neuen Abhängigkeiten, keine Netz-/Live-Aufrufe, keine GPU-Nutzung und kein Upload. Commit und Ready-SHA setzt ausschließlich der Runner über `handoff/lanes/kf.commit.json`.

## Runde x2, 30.12.2026: Codec- und Schlüsselbildprüfung für kf-reihen8

Genau eine technische Scheibe: `reihendateien` prüft H.264 (1920×1080, 30 fps, yuv420p), AAC-LC, identische Codec-Konfiguration (SHA256), Profile und Zeitbasen aller Film-/Ansagesegmente. Erstes Videopaket muss Schlüsselbild bei Präsentationszeit null sein; negative DTS durch B-Frames bleiben erlaubt. Ergebnis enthält `codecGeprueft:true` und `segmentformat`. Konservativ: auch möglicherweise umpackbare Unterschiede führen zum Abbruch. Kein Zusammenschnitt, kein neuer Film, kein Upload.

Tests: 13/13 fokussierte Tests grün außerhalb der Sandbox, darunter echter MP4-Test: vorhandenen externen n-opposition-Film zweimal per Streamkopie nach /tmp gekürzt und beide Segmente mit ffprobe geprüft (kein Rendern). In der Sandbox scheitert der ffmpeg-Unterprozess mit `spawnSync ffmpeg EPERM`. Temporäre Segmente werden vom Test gelöscht. Keine neuen Abhängigkeiten; bestehende ffmpeg/ffprobe reichen. Keine Netz-/Live-Aufrufe; CLI-Optionen lokal gegen ffprobe-Hilfe und echte Messwerte geprüft.

Gate: `node tools/check.mjs` grün, 144 Lektionen und drei bestehende Gambit-Hinweise. Alle 54 KF-eigenen Tests grün (`node --test tests/kurs-film*.mjs tests/kurs-seite*.mjs`, außerhalb der Sandbox wegen lokaler Unterprozesse), keine übersprungen. `git diff --check` grün. Vorgeschriebene Gesamtsuite `node --test tests/*.test.mjs` unverändert in der Sandbox ausgeführt: fremder Fehler `tests/be-messung.test.mjs` (`testCodeFailure`, keine nähere Diagnose in der Ausgabe), danach minutenlang kein Fortschritt; mit Strg-C beendet (Exit 130). Nicht als grünes volles Gate ausgegeben, fremde Tests nicht untersucht. Logs außerhalb des Repos: `/tmp/kf-gate-tests.log`, `/tmp/kf-gate-check.log`, `/tmp/kf-own-tests.log`, `/tmp/kf-reihe-outside.log`. Eigene Tests und Check sind grün; bereit gemäß Spurregel zu fremden Befunden, der Runner fährt das volle Gate vor dem Merge.

## Runde x2, 30.12.2026: Dateiaufrufer für den Bauernendspiel-Reihenplan

Genau eine technische Scheibe aus kf-reihen8: `reihendateien(...)` und CLI `--reihenplan`
in `tools/kurs-film.mjs`. Liest externe Einzelfilme, Zeitleisten, Renderberichte und einen
Ansagen-Index (`v:1`, `stimme:'B'`, `segmente` nach Kurs-ID). Prüft die Kursauswahl vor
Pfadbildung, main-Stand, aktuelle serienkennung einschließlich Stimme-B-Export und den
Dateistand gegenüber der erfolgreichen Tonprüfung. SHA256 werden aus den echten Dateien
gestreamt; ffprobe liefert Container-/Spurdauern. Genau eine Bild- und eine Tonspur sind
nötig, beide positiv und höchstens 0,1 s vom Container abweichend. Erneute Kennung und
Dateistände erkennen Änderungen während der Vorprüfung. Ausgabe auf stdout enthält
absolute Segmentpfade, SHA256, Dauern und verschobene Kapitel-/Szenenzeiten.

Bewusste Grenze: `codecGeprueft:false`; keine Codec-Prüfung, keine Trennererzeugung, kein
Zusammenschnitt und keine Stimmerkennung. Der lokale Ansagen-Index erklärt die Herkunft B.
Keine externen Film-/Tonexporte gelesen, keine Renderläufe, keine GPU, keine Live-Aufrufe.
Der Stand fehlender Filme/Ansagen aus der vorigen Runde wurde nicht neu verifiziert.
TASKS.md unverändert: KF.1–KF.8 sind bereits abgehakt; der zusätzliche Reihenauftrag steht
in der Antwortdatei. Doku mit Aufruf, Indexform, Grenzen und Ressourcen ergänzt.

Prüfungen:

- `node tests/kurs-film-reihe.test.mjs`: **10/10 grün**, vier bestehende und sechs neue Tests; `/tmp/kf-reihe-dateien-final.log`. Neue Tests verwenden echte temporäre Dateien und simulierte ffprobe-/Kennungsergebnisse; kein echter MP4-/Codec-Test behauptet.
- `node --test tests/kurs-film-reihe.test.mjs`: Exit 0 (Sandbox meldet nur die Testdatei als 1/1); `/tmp/kf-reihe-dateien.log`. Deshalb zusätzlich direkt ausgeführt, siehe oben.
- Vorgeschriebenes `node --test tests/*.test.mjs`: nach vier Testdateien ohne weiteren Fortschritt beendet, **Exit 130**, kein grünes Gesamtgate behauptet; `/tmp/kf-gate-tests-x2.log`. Bereits rot: `be-messung.test.mjs`. Separat direkt reproduziert: 2/4 grün, zwei Fehler, weil uv seine temporäre Lockdatei im schreibgeschützten Verzeichnis nicht anlegen darf (`os error 30`); `/tmp/kf-be-messung-x2.log`.
- `node tests/kurs-film-kern.test.mjs`: **11/13 grün**, zwei bestehende Sandbox-Fehler `spawnSync git EPERM` und `spawnSync ffmpeg EPERM`; `/tmp/kf-kern-x2.log`.
- Vorgeschriebenes `node tools/check.mjs`: **Exit 0**, 144 Lektionen, drei bekannte Gambit-Hinweise; `/tmp/kf-gate-check-x2.log`.
- `git diff --check`: grün.

Bereit-Auftrag gemäß ausdrücklicher Sandbox-Ausnahme; der Runner muss das volle Gate vor
Merge ausführen. Context7 für Werkzeugdokumentation versucht, API-Schlüssel ungültig;
keine neuen ffprobe-Funktionen gegenüber den bestehenden Abfragen verwendet. Ressourcen:
bestehendes ffprobe, fertige Stimme-B-Ansagesegmente samt Index; keine neuen npm-Pakete.

## Runde x1, 30.12.2026: Vorprüfung und Zeitleiste der Bauernendspiel-Reihe

Genau eine technische Scheibe aus kf-reihen8: `reihenplan(index, quellen)` in `tools/kurs-film.mjs` prüft gelieferte Film-/Ansagequellen, Stimme B, aktuelle Renderkennung, erfolgreiche Tonprüfung und passende Dauern. Fehlende/veraltete Quellen und lückenhafte Zeitleisten werden abgewiesen. Ausgabe: nach Rang geordnete Ansage-/Filmsegmente mit SHA256 und Herkunft, Kapitelmarken ab Ansagebeginn (erste 0:00, mindestens zehn Sekunden) sowie verschobene Gesamtzeitleiste einschließlich Fragen und Ansagen. Eingaben bleiben unverändert. Doku und vier neue Tests, darunter Auswahl der sieben Kurse aus dem echten Index. Keine Filme erzeugt und keine GPU verwendet.

Bewusste Grenze: reine Funktion, noch kein Dateiaufrufer, keine Codec-Prüfung und kein echter Zusammenschnitt. SHA256, Kennung und Dauern müssen vom späteren Aufrufer frisch aus den Dateien kommen. Kein fertiger Reihenfilm behauptet. TASKS.md unverändert, KF.1–KF.8 sind bereits abgehakt; kf-reihen8 steht in der Antwortdatei.

Prüfungen:

- Neue Tests direkt: **4/4 grün**, `/tmp/kf-reihe-direkt.log`.
- Alle fünf Filmtestdateien zusätzlich direkt ausgeführt: zusammen **35 bestanden, sechs Sandbox-Fehler**. Kern 11/13 (git/ffmpeg spawnSync EPERM), Metadaten 8/9 (ffmpeg EPERM), Film 12/13 (Filmserver EPERM), Bildabnahme 0/2 (listen EPERM), Reihe 4/4. Browserfehler beim separaten einmaligen Wiederholen bestätigt. Logs `/tmp/kf-kern-runde.log`, `/tmp/kf-meta-runde.log`, `/tmp/kf-film-direkt-runde.log`, `/tmp/kf-bild-wiederholung.log`. Der zusätzliche aggregierte Filmtestlauf meldet entsprechend 1/5 Dateien grün.
- Vorgeschriebenes `node --test tests/*.test.mjs` gestartet; nach ausbleibendem Fortschritt bei Testdatei 4 beendet (Exit 130), kein grünes Gesamtgate behauptet. Fremder Fehler be-messung separat auf Sandbox zurückgeführt: uv kann wegen schreibgeschütztem Dateisystem keine temporäre Lockdatei erzeugen. Logs `/tmp/kf-gate-tests-runde.log`, `/tmp/kf-be-messung.log`.
- `node tools/check.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`: **Exit 0**, 144 Lektionen, drei bestehende Gambit-Hinweise. Log `/tmp/kf-gate-check-runde.log`. `git diff --check` grün.

Bereit-Auftrag gemäß ausdrücklicher Sandbox-Ausnahme. Keine neuen Abhängigkeiten.

## Runde c3, 30.12.2026: kf-film8 Punkt 2 und 3

Punkt 2: `tools/kurs-film.html` setzt im Filmtitel und im Schlusstitel jeden Bindestrich zwischen zwei Buchstaben als U+2011 (nur Anzeige; `kurse/e-london.json` unverändert, Titel dort weiter „WM-Kampf“). Browser-Test in `tests/kurs-film-bild.test.mjs`: London hochkant, Titel bricht um (128,5 px hoch bei 61,25 px Zeilenhöhe), „WM‑Kampf“ steht auf einer Zeile, Schlusstitel gleich; Glyphe vorhanden (U+2011 15,6 px wie „-“ 15,6 px, Ersatzkasten wäre 29,2 px); `pruefe()` ohne Befund; Gegenprobe mit normalem Bindestrich bricht nach „WM-“ (zwei Zeilen). Commit d67687d8.

Punkt 3: geprüft, **kein fehlender Satz, nichts für wiring.** Die Statistikszene quer 75,4–85,7 s (Zeitleiste `e-london.quer.json` Nr. 16, `stat:true`) trägt nur den einen Satz „Je stärker die Spieler, desto öfter kommt jetzt der Bauer nach c5.“ (Kursschritt `{"stat":true,…}` in „Die Pyramide“); gesprochen 3,584 s, ganz. Die übrigen ~6,7 s sind Lesezeit für die Tafel. Die zwei Sätze „Auf Stufe 1400 kam diese Stellung 737 Mal vor. Nur 8 Prozent spielten den Bauern nach c5, so wie die Meister.“ sind der nächste Schritt (Nr. 17, 85,7–96,2 s, 9,472 s Ton; `ladeStimme` bricht ab, wenn ein Teilsatz keinen Clip hat). Belegt mit `drehplan` über den Kurs (Blob 0356f24a = main) und zwei Standbildern aus dem Film bei 80 s und 90 s.

Gate: `node --test tests/*.test.mjs` 1897 bestanden, 0 fehlgeschlagen; `node tools/check.mjs` Exit 0 (144 Lektionen, drei bestehende Hinweise). Nichts gerendert.

## Runde 30.12.: kf-film8 Punkt 1, Mattangaben ohne Schachzeichen

`filmwert(cp,fen)` in `tools/kurs-film.mjs` ersetzt im Film `leiste()` aus `folgen.js` (Shared File, unverändert): Engine-Matt heißt an der Leiste „M8“, die Zugzeile ergänzt „Matt in 8 für Weiß“ (bzw. „für Schwarz“). Befund dabei: Das nackte „#“ im Lucena-Hochkant-Einstieg war kein abgeschnittenes „+#8“, sondern ein Tablebase-Gewinn (`wertVon` liefert ±1e4 ohne Entfernung). Dort jetzt „Sieg“ mit „Weiß gewinnt“, keine Zahl (die gespeicherte `dtm` ist teils 0 bei Gewinn, Einheit nicht geprüft). Matt auf dem Brett: „Matt“. Vierstellige Beschriftungen in kleinerer Schrift. Der Klartext hängt am Wert, verschwindet also bei offener Frage mit der Leiste. Doku `docs/meisterkurse/film.md` ergänzt.

Prüfungen: neuer Kerntest (alle Kurse aus `kurse/index.json`, beide Formate: kein „#“, Mattwerte nur als M<n>/Matt/Sieg, London mit M<n>, Lucena mit Sieg, Fragen ohne Wert) grün; Bildabnahme mit neuen Browserprüfungen (Beschriftung „M12“, „Sieg“, „Matt“ innerhalb der Leiste quer 54 px und hoch 60 px, Klartext in der Zugzeile, Frage ohne Klartext) grün; Sichtprüfung an zwei Probebildern (Lucena hoch „Sieg“, London quer „M8“). Vorabprüfung aller 16 Kurse aus `kurse/index.json`, beide Formate, jede Szene durch `bild()` der Filmseite: 1139 Szenen, 0 Abbrüche, keine umbrechende Zugzeile mit Klartext (erster Wortlaut „Weiß gewinnt (Endspieldatenbank)“ brach in 124 Szenen um, deshalb gekürzt). Gate-Ergebnisse unten.

Betroffene Filme (Szenen mit |Wert| > 9000 je quer/hoch, per Skript über `kursbilder` gezählt): bereits gerendert und damit neu zu rendern: n-schluesselfelder 39/22, n-turmmatt 39/33, n-lucena 45/25, e-london 38/3, m-griechisches-geschenk 12/0 (nur quer). Noch nicht gerendert, mit Mattangaben: n-opposition, n-quadrat, n-damenmatt, n-sechste, n-fern, n-turm-grundreihenmatt, n-reserve-tempo, m-grundreihe. Ohne Mattangaben: n-halten, e-italienisch, m-gabel. In dieser Runde nichts gerendert.

Gate: `node --test tests/*.test.mjs` 1893 Tests, 1888 bestanden, 4 übersprungen, **1 fremder Fehler**: `KN.6 n-fern: alle Züge, Alternativen und Fehler gegen externe Belege` (`tests/kurs-plan-n-tb.test.mjs:182`, `bisMatt` weicht ab). Derselbe Fehler auf dem unveränderten HEAD 578899fe (eigene Änderungen beiseitegelegt, Datei allein: 59/1); main 3e1bba70 ändert weder n-fern noch den Test. Nicht untersucht (Spur kn). `node tools/check.mjs` mit Stockfish: Exit 0, 144 Lektionen, drei bestehende Hinweise. Logs `/tmp/kf-gate-tests.log`, `/tmp/kf-gate-check.log`, `/tmp/kf-ntb-head.log`.

## Runde x1, 30.12.2026: Musterzeile auf den betreffenden Abschnitt begrenzt

Genau eine Scheibe aus `kf-pilotok1`/KF.8a: `kursbilder()` verwendet für die Musterzeile nur Verweise am konkreten Teil, Schritt oder an der Frage. Kursweite Verweise bleiben für Metadaten und Übersicht verfügbar. Frage und Auflösung tragen den zugehörigen Verweis; Vertiefungshinweise übernehmen keine Musterzeile vom vorherigen Bild. Keine Kursdateien geändert, keine Filme in dieser Runde gerendert.

Regressionen für beide Formate: markierte und unmarkierte Teile, Fragen und Antworten, Kurzfassung und Tafeln; zusätzlich echter London-Kurs (Aufbau ohne Musterzeile, Geschenk-Falle mit Musterzeile). Browserprüfung vergleicht Text und Ausblendung der Musterzeile für alle Szenen. Dokumentation angepasst.

Prüfungen:

- Eigene Testdateien direkt mit `node` ausgeführt: **29 bestanden, vier Sandbox-Fehler** (`listen EPERM: operation not permitted 127.0.0.1` bei Bildabnahme, Renderprobe, Filmserver und Kursseiten-Browserprüfung). Log `/tmp/kf-eigene-tests.log`. Bildabnahme/Renderprobe einmal wiederholt, identisches EPERM: `/tmp/kf-browser-wiederholung.log`. Browser konnten deshalb keine neuen Bilder erzeugen; keine visuelle Abnahme behauptet.
- Neuer/angepasster Kerntest abschließend **7/7 grün**, `/tmp/kf-muster-final.log`.
- Vorgeschriebenes `node --test tests/*.test.mjs` gestartet, Log `/tmp/kf-gate-tests.log`; ohne abschließendes Ergebnis nach ausbleibendem Fortschritt mit Strg-C beendet (Exit 130). Kein grünes Gesamtgate behauptet; der Runner führt das volle Gate aus. Eigene Tests separat wie oben verifiziert.
- `node tools/check.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`: **Exit 0**, 144 Lektionen, drei bestehende Gambit-Hinweise. Log `/tmp/kf-gate-check.log`. `git diff --check` grün.

Bereit-Auftrag gemäß der ausdrücklich erlaubten Sandbox-Ausnahme. `TASKS.md` unverändert: Der in der Antwort genannte KF.8-Punkt ist im lokalen Abschnitt noch nicht vorhanden; vorhandene KF.1–KF.7 sind bereits abgehakt. Keine neuen Abhängigkeiten.

## Runde x1, 30.12.2026: Produktionsport korrigiert, Render durch bestehende Reservierung blockiert

Vor dem vorgesehenen KF.8b-Render entdeckt: Der Produktionsrenderer verwendete ebenso wie die Tests Port 0. Für die Vorgabe „lokaler Testserver nur Port 8992“ verwendet `render` nun standardmäßig 8992. Die Serie arbeitet standardmäßig nacheinander, damit beide Formate denselben Port sicher wiederverwenden. Die Renderprobe injiziert `film(args, {port:0})`; die übrigen Browsertests behalten ihre freien Ports gemäß Integratorantwort `kf-port1`. Dokumentation und Serientest angepasst. Keine Kursdaten oder Shared Files geändert. KF.8 bleibt offen.

Render versucht mit dem autorisierten vollständigen KAI-Aufruf für `--serie m-griechisches-geschenk --stumm`. Zunächst verweigerte die Sandbox das Schreiben von KAIs GPU-Sperrdatei; derselbe Aufruf mit erweiterter Ausführung startete die Warteschleife. Anschließend zeigte `kai gpu status` bereits eine bestehende Reservierung `stapel kf` (Restlaufzeit 9 Minuten); `kai gpu frei --klasse stapel --name kf` bestätigte `belegt: kf (stapel)`. Wartenden eigenen Aufruf beendet (Exit 130), bestehende Reservierung unverändert. **Keine neuen MP4, Standbilder oder Metadaten erzeugt, keine visuelle Abnahme behauptet.** Der reine Filmplan ohne Render bestätigt quer **319,6 s (5:19,6)**, hoch **168,2 s (2:48,2)**. Quer erwarteter Hinweis unter acht Minuten; hoch unter drei Minuten. Logs `/tmp/kf-muster-render.log`, `/tmp/kf-muster-{quer,hoch}-plan.json`.

Prüfungen:

- Eigene Tests: `node --test tests/kurs-film*.test.mjs tests/kurs-seite*.test.mjs` mit erweiterter Ausführung **33/33 grün**, einschließlich Browserbildern und vollständiger Renderprobe; `/tmp/kf-eigene-aktuell.log`. Der erste Sandbox-Versuch schlug fehl, die einmalige Wiederholung war vollständig grün.
- `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish node tools/check.mjs`: **Exit 0**, 144 Lektionen, drei bestehende Gambit-Hinweise; `/tmp/kf-check-aktuell.log`.
- Vorgeschriebenes `node --test tests/*.test.mjs` in der Sandbox versucht. Fremder Fehler `tests/be-messung.test.mjs`, danach ohne weiteren Fortschritt beendet (Exit 130); `/tmp/kf-vollgate-aktuell.log`. Kein grünes Gesamtgate behauptet; keine fremden Tests untersucht. Der Integrator verlangt in `kf-gate` ausdrücklich nur eigene Tests und Schachprüfung; der Runner fährt das volle Gate vor dem Merge.
- `git diff --check` grün. Keine neuen Abhängigkeiten.

Übergabe dieser abgegrenzten Portkorrektur über `handoff/lanes/kf.commit.json`; kein eigener Commit. Die Filmabnahme ist nicht Teil dieser Bereitmeldung.


## Runde x2, 30.12.2026: Lokale Vorschaubilder und Metadaten (kf-ton3, Punkt 3)

Genau eine Scheibe: `tools/kurs-meta.mjs --vorschaubild` ergänzt den vorhandenen Metadatenexport um eigenständige SVG-Vorschaubilder und PNGs in 1280×720. Erste Kernstellung wie im Film, Brettrichtung nach Kursfarbe, eingebettete vorhandene Figuren, Titel mit Wortumbruch, Kursart und Stufe. Die Figuren erben ausdrücklich nicht die weiße Textfarbe. PNG mit vorhandenem ffmpeg/librsvg auf der CPU; kein Browser und kein Netz erforderlich. Standardexport ohne die neue Option bleibt ohne ffmpeg nutzbar. Neue Tests für Stellung, Richtung, Farben, XML-Escaping sowie echte PNG-/Metadatenpakete aller drei Kurse. Dokumentiert in `docs/meisterkurse/film.md`.

Über `kai gpu run --klasse stapel --name kf --nicht-warten` tatsächlich erzeugt, Log `/tmp/kf-meta-pakete.log`:

| Kurs | PNG (1280×720), unter `/tmp/schachcoach-kurse/film/kf-ton3-meta/meta/` | Bytes | SHA-256-Anfang | Kapitel |
| --- | --- | ---: | --- | ---: |
| n-lucena | `n-lucena.quer.png` | 57281 | `3349525e7081` | 5 |
| n-turmmatt | `n-turmmatt.quer.png` | 52940 | `d2e65437b882` | 6 |
| m-griechisches-geschenk | `m-griechisches-geschenk.quer.png` | 88806 | `e1959ffaacd4` | 7 |

Zu jedem PNG liegen gleichnamige `.svg`, `.json` und `.txt` mit YouTube-Titel (höchstens 70 Zeichen), Beschreibung, Kapitelmarken ab 0:00 und App-Links vor. Alle drei endgültigen PNGs tatsächlich angesehen: vollständiges Brett, richtige Figurenfarben, lesbarer Titel. Keine MP4 neu gerendert, nichts hochgeladen. Die Zeitleisten wurden unverändert von den vorhandenen Filmen unter `$HOME/.local/share/schachcoach/kurse/film/` kopiert; nach den anstehenden Neurendern Metadaten erneut aus deren Zeitleisten erzeugen. Diese Runde behauptet keine neue Film- oder Tonabnahme.

Prüfungen:

- `node --test tests/kurs-film*.mjs tests/kurs-seite*.mjs` außerhalb der Sandbox: **40/40 grün**, nichts übersprungen, 38,9 Sekunden; `/tmp/kf-eigene-final.log`. Darin die neun Metadaten-/Vorschautests grün.
- `node tools/check.mjs`: **Exit 0**, 144 Lektionen, drei bestehende Gambit-Hinweise; `/tmp/kf-gate-check.log`.
- Der vorgeschriebene Gesamtbefehl `node --test tests/*.test.mjs` wurde in der Sandbox ausgeführt und nach Fehler in der fremden Datei `be-messung` und ausbleibendem Fortschritt mit Strg-C beendet (Exit 130); `/tmp/kf-gate-tests.log`. Kein grünes Gesamtgate behauptet; fremden Fehler gemäß kf-gate nicht untersucht. Der Runner fährt das vollständige Gate vor Merge. Das eigene Gate oben ist vollständig grün.
- Die Sandbox verweigerte beim neuen PNG-Test `spawnSync ffmpeg EPERM`; derselbe Test außerhalb der Sandbox vollständig grün. Browserversuche vor Umstellung auf ffmpeg scheiterten in zwei Versuchen; die fertige Lösung benötigt keinen Browser für Vorschaubilder.
- `git diff --check`: grün. Keine neue Paketabhängigkeit; ffmpeg mit librsvg ist hier vorhanden.

`TASKS.md` unverändert: KF.1 bis KF.8 sind bereits abgehakt; das bestehende Wiring zum verfrühten Haken KF.8 bleibt beim Integrator. Commit nur als Auftrag in `handoff/lanes/kf.commit.json`, nicht selbst erstellt. Keine Shared Files geändert. Nächste Scheibe: London mit Ton gemäß der inzwischen vorliegenden Freigabe kf-ton4.


## Runde x2, 30.12.2026, 06:35: Render-Vorprüfung, Synchronisierung erforderlich

Nächste Scheibe war e-london mit Ton (kf-ton4); neu gelesen: Freigaben auch für n-schluesselfelder und n-lucena (kf-ton5/6 und Integrator 06:36). Keine Filme neu erzeugt. Kein GPU-Auftrag gestartet, keine Tabu-Dateien geöffnet oder verändert, kein Merge und kein eigener Commit.

Beleg: Worktree HEAD `f34db3245ed7913666b53b86cc79ddb0ed8f3b29`, lokales main `1a610c7af5824280492b9c8c652a91bdb84a908a`. `mainstand()` für alle drei freigegebenen Kurse meldet dieselbe Abweichung: `kurse/merksprueche.json` Worktree `8cb17d4c`, main `0cb27d74`. Vollständige Meldungen: `/tmp/kf-mainstand-20261230.log`. Der Vergleich der Dateinamen zwischen HEAD und main zeigt auch Änderungen unter `audio/`. Dieser Pfad ist im aktuellen Spurauftrag absolut tabu. Ein eigener Merge würde ihn verändern; Synchronisierung deshalb beim Runner/Integrator angefordert. Keine Sperre umgangen und kein alter Film erneut als aktuell ausgegeben. Alle KF-Punkte sind bereits abgehakt; keinen unabhängigen offenen Punkt gefunden. Der vorhandene Wiring-Hinweis zum verfrühten Haken KF.8 bleibt bestehen.

Kurs-Blobs auf main (mit `git rev-parse main:kurse/<id>.json` geprüft):

| Kurs | Blob auf main | vorhandene Dauer quer / hoch |
| --- | --- | --- |
| e-london | `0356f24a5cebe36b50453478555f907786ecca13` | 915,9 s / 167,4 s |
| n-schluesselfelder | `980c15a9e5267ea67331614a75dfeb9f0576cb72` | 187 s / 152,6 s |
| n-lucena | `a1636e3e558257786ad65e042a6ebaf1e6a1b1dc` | 270,167 s / 149,167 s |

Die Dauern stammen ausschließlich aus den sechs bereits vorhandenen `<id>.<format>.render.json` unter `$HOME/.local/share/schachcoach/kurse/film/`. Alle sechs enthalten weder `blobs` noch `pruefung`. Damit sind aktueller Kursstand und Tonprüfung **nicht belegt**. Die drei gewünschten aktuellen Filme in jeweils beiden Formaten fehlen als abgenommene Exporte. Keine neuen Standbilder und keine neue Ton-/Bildabnahme behauptet.

Gate dieser Runde:

- `node tools/check.mjs`: Exit 0, 144 Lektionen, drei bestehende Gambit-Hinweise; `/tmp/kf-check-20261230.log`.
- `node --test tests/*.test.mjs`: exakt gestartet, fremder Fehler `tests/be-messung.test.mjs`, danach ohne weiteren Fortschritt beendet (Strg-C, Exit 130); `/tmp/kf-tests-20261230.log`. Kein grünes Gesamtgate behauptet; fremden Fehler nicht untersucht.
- Ergänzend eigene Tests `node --test tests/kurs-film*.mjs tests/kurs-seite*.mjs`: Exit 1, 1/6 Dateitests grün, 5/6 fehlgeschlagen; `/tmp/kf-own-20261230.log`. Direkter Kerntest `node tests/kurs-film-kern.test.mjs`: 10/12 grün, die zwei übrigen scheitern mit `spawnSync git EPERM` und `spawnSync ffmpeg EPERM`; `/tmp/kf-own-direct-20261230.log`. Diese direkte Diagnose belegt Sandboxfehler für diese beiden Prüfungen, nicht für sämtliche fremden Fehler.

Übergabe nur der Spurdateien. `ready: null`, kein `ready: true` im Commitauftrag, weil die eigentliche Render-Scheibe noch offen ist. Keine neuen Abhängigkeiten.


## Runde x2, 30.12.2026: Serie 13 – m-grundreihe mit Ton

Genau eine Scheibe aus KF.8c: `m-grundreihe` quer und hochkant erstmals mit dem vorhandenen Stimme-B-Export gerendert. Aufruf über `/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie m-grundreihe`, nacheinander auf Port 8992, Software-Chromium und CPU/libx264. Erster Sandboxversuch scheiterte am Schreibschutz von KAIs Sperrdatei; derselbe autorisierte Aufruf außerhalb der Sandbox wartete auf `schach-ton` und endete anschließend mit Exit 0. Keine fremde Reservierung verändert. Log: `/tmp/kf-serie13.log`.

Ablage: `/home/benjamin_graf/.local/share/schachcoach/kurse/film/`.

| Film | Dauer | Bytes | Bild / Ton laut ffprobe | gesprochene Szenen | längste Stille |
| --- | --- | --- | --- | --- | --- |
| `m-grundreihe.quer.mp4` | 293,467 s (4:53,5) | 9.054.774 | 293,467 / 293,466 s | 38, keine ohne Ton | 7,156 s |
| `m-grundreihe.hoch.mp4` | 172,733 s (2:52,7) | 5.291.561 | 172,733 / 172,733 s | 22, keine ohne Ton | 6,420 s |

Beide `<id>.<format>.render.json` melden `pruefung.ok:true`, Tonspur vorhanden, keine Fehler. Quer 1920×1080, hoch 1080×1920, je 30 fps (Rendererprüfung). Hochkant unter drei Minuten. Bestehender Dauerhinweis quer: Kern unter acht Minuten; keine Lesezeit gekürzt, kein Kursinhalt geändert.

Blobs aus beiden Renderberichten (Kurs, Bewertung und Merksprüche vor dem Lauf gegen main geprüft):

- Kurs `70ceb90f3e28d590b5f9231f882d514cad518b27`.
- Bewertung `8c0134a7864c3dda6fb512d368df71c48ea6e607`.
- Merksprüche `33ccd3c29b6dc44898411eb26ee738f040e03400`.
- Tonindex `c43881d0c012600f9c4e0bd284a12c7e6263bca4`.

Sechs Standbilder tatsächlich angesehen: `standbilder/m-grundreihe.<quer|hoch>.<frage|antwort|merkspruch>.png` im Filmordner. In beiden Formaten vollständiges Brett und lesbare Texte. Frage ohne Bewertungsleiste, mit „Weiß am Zug“ und Denkpausenbalken. Auflösung mit Pfeil d6–d8, markierten Bauern f7/g7/h7 und sichtbarer Leiste. Merkspruch samt Brett vollständig im Bild. Metadaten unter `meta/m-grundreihe.<quer|hoch>.{json,txt}` und lokale Filmübersicht vom Serienlauf neu geschrieben. Nichts hochgeladen.

Prüfungen:

- Eigene Tests `node --test tests/kurs-film*.mjs tests/kurs-seite*.mjs` außerhalb der Sandbox: **41/41 bestanden**, nichts übersprungen; `/tmp/kf-own-r13.log`.
- Vorgeschriebener Gesamtbefehl `node --test tests/*.test.mjs` exakt in der Sandbox gestartet: fremde Datei `tests/be-messung.test.mjs` mit Exit 1; danach ohne weiteren Fortschritt beendet (Strg-C, Exit 130). Kein grünes Gesamtgate behauptet; fremden Fehler gemäß Integratorantwort `kf-gate` nicht untersucht. Log `/tmp/kf-gate-tests-r13.log`. Runner prüft das volle Gate vor Merge.
- `node tools/check.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`: **Exit 0**, 144 Lektionen, drei bestehende Gambit-Hinweise; `/tmp/kf-gate-check-r13.log`.
- `git diff --check`: grün.

Alle KF-Haken waren schon gesetzt; TASKS.md und Shared Files unverändert. Bereit-Auftrag für diese abgeschlossene Render-Scheibe nach grünem eigenem Gate gemäß Integratorantwort `kf-gate`; keine neue Paketabhängigkeit. Nächste Scheibe: n-reserve-tempo, keine Synchronisierungsblockade mehr.


## Runde x1, 30.12.2026: Serie 14 – n-reserve-tempo mit Ton

Genau eine Scheibe aus KF.8c: `n-reserve-tempo` quer und hochkant mit vorhandenem Stimme-B-Export gerendert. Kursdatei vor Start mit `git diff --quiet main -- kurse/n-reserve-tempo.json` geprüft (Exit 0). Aufruf: `/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie n-reserve-tempo`, nacheinander auf Port 8992, Software-Chromium und CPU/libx264. Erster Sandboxversuch scheiterte am Schreibschutz von KAIs Sperrdatei; derselbe autorisierte Aufruf außerhalb der Sandbox endete mit Exit 0. Log: `/tmp/kf-serie14.log`. Keine Reservierung fremder Spuren verändert.

Ablage: `/home/benjamin_graf/.local/share/schachcoach/kurse/film/`.

| Film | Dauer | Bytes | Bild / Ton laut ffprobe | gesprochene Szenen | längste Stille |
| --- | --- | --- | --- | --- | --- |
| `n-reserve-tempo.quer.mp4` | 147,000 s (2:27) | 4.375.051 | 147,000 / 147,000 s | 14, keine ohne Ton | 8,112 s |
| `n-reserve-tempo.hoch.mp4` | 145,000 s (2:25) | 4.307.177 | 145,000 / 145,000 s | 14, keine ohne Ton | 8,112 s |

Beide Renderberichte: `pruefung.ok:true`, Tonspur vorhanden, keine Fehler. Quer 1920×1080, hoch 1080×1920, je 30 fps (ffprobe). Hochkant unter drei Minuten. Bestehender Dauerhinweis quer: Kern unter acht Minuten; keine Lesezeit und kein Kursinhalt geändert.

Blobs aus beiden `<id>.<format>.render.json` (Kurs, Bewertung und Merksprüche vom Serienlauf gegen main geprüft):

- Kurs `5addd4dfd7c268828a46da1980c8840f130fcd42`.
- Bewertung `d722e7a80adca0d5b79b16335622530f07c3ec2f`.
- Merksprüche `33ccd3c29b6dc44898411eb26ee738f040e03400`.
- Tonindex `7d91c8f58b5fdf237eefc419e06299a1fe2ad4da`.

Sechs Standbilder tatsächlich angesehen: `standbilder/n-reserve-tempo.<quer|hoch>.<frage|antwort|merkspruch>.png` im Filmordner. In beiden Formaten vollständiges Brett und lesbare Texte. Frage ohne Bewertungsleiste, mit „Weiß am Zug“ und Denkpausenbalken. Auflösung mit Pfeil h2–h3, markierten Feldern d5/e4 und sichtbarer Leiste. Merkspruch samt Brett der Schlussstellung vollständig im Bild. Metadaten unter `meta/n-reserve-tempo.<quer|hoch>.{json,txt}` und lokale Filmübersicht vom Serienlauf neu geschrieben. Nichts hochgeladen.

Prüfungen:

- Eigene Tests `node --test tests/kurs-film*.mjs tests/kurs-seite*.mjs` außerhalb der Sandbox: **41/41 bestanden**, nichts übersprungen; `/tmp/kf-own-r14.log`.
- Vorgeschriebener Gesamtbefehl `node --test tests/*.test.mjs` exakt in der Sandbox gestartet: `tests/be-messung.test.mjs` mit Exit 1; danach gemäß Integratorantwort `kf-gate` beendet (Strg-C, Exit 130). Kein grünes Gesamtgate behauptet; fremden Test nicht untersucht. Log `/tmp/kf-gate-tests-r14.log`. Runner prüft das volle Gate vor Merge.
- `node tools/check.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`: **Exit 0**, 144 Lektionen, drei bestehende Gambit-Hinweise; `/tmp/kf-gate-check-r14.log`.
- `git diff --check`: grün.

Alle KF-Haken waren schon gesetzt; TASKS.md und Shared Files unverändert. Bereit-Auftrag für diese abgeschlossene Render-Scheibe nach grünem eigenem Gate gemäß Integratorantwort `kf-gate`. Keine neuen Abhängigkeiten.

Die alte Blockade zu `n-halten` wurde live geprüft und ist entfallen: Kurzfassung `[1,3,4]`, Blob `aaeae9cda0459f4b87198f777928bdab8e0004d5`, kein Unterschied zu main. Entsprechenden alten Eintrag aus `waits_on` und `wiring` entfernt; nächste Scheibe siehe oben.


## Runde x1, 30.12.2026: Bauernendspiel-Reihe geplant (kf-reihen8)

Genau eine abgeschlossene Scheibe: Plan für den Zusammenbau der Bauernendspiel-Reihe in `docs/meisterkurse/film.md`. Auswahl aller sieben geprüften Bauernendspiele nach Indexrang, kurze Ansagen, Quellenprüfung, Zusammenfügen ohne erneutes Rendern der Kursbilder, Herkunftsmanifest, Zeitverschiebung und Kapitelmarken, Ton-/Bildabnahme. Keine Implementierung des Zusammenbaus und kein Reihenfilm behauptet. Keine Shared Files geändert; alle KF-Haken waren schon gesetzt.

Vorher `n-halten` gegen main geprüft: kein Unterschied, Kursblob `aaeae9cda0459f4b87198f777928bdab8e0004d5`. Der zunächst vorgesehene Renderlauf scheiterte in der Sandbox an KAIs schreibgeschützter Sperrdatei. Derselbe autorisierte Aufruf außerhalb der Sandbox wartete auf die GPU-Belegung `schach-ton` (KAI-Status: noch neun Minuten). Prozessprüfung: KAI aktiv, noch kein zugehöriger Kursrenderer gestartet. Nur den eigenen wartenden Aufruf mit Strg-C beendet (Exit 130), keine fremde Reservierung verändert. **Keine neuen Filme, Standbilder oder Renderberichte erzeugt.** Das vorhandene `render-*`-Verzeichnis im Filmordner wurde nicht als eigener Fortschritt gewertet oder verändert. Log `/tmp/kf-serie15.log` blieb leer.

Danach die unabhängig bearbeitbare Planung gewählt. Live-Bestand anhand von `kurse/index.json`, sechs vorhandenen Quer-MP4, Zeitleisten und Renderberichten geprüft; Kursblob jeweils mit `git rev-parse main:kurse/<id>.json` verglichen. ffprobe bestätigt bei allen sechs H.264, 1920×1080, 30 fps und AAC, mono, 48 kHz. Die gespeicherten Tonprüfungen sind grün; in dieser Runde kein neues Abhören und keine visuelle Filmabnahme.

| Kurs | vorhandene Dauer | Kursblob / Befund |
| --- | --- | --- |
| n-opposition | 179,067 s | fd303620 = main |
| n-schluesselfelder | 192,200 s | 980c15a9 = main |
| n-quadrat | 198,067 s | d75a1084 = main |
| n-sechste | 159,300 s | 8a1a3e65 = main |
| n-halten | 196,200 s | alter Blob 8447b2fa; main aaeae9cd |
| n-fern | fehlt | auch kein externer Stimme-B-Index vorhanden |
| n-reserve-tempo | 147,000 s | 5addd4df = main |

Die fünf aktuellen Kurse zusammen: 875,633 s. Alle sechs vorhandenen: 1071,833 s; `n-fern` und Ansagen fehlen zusätzlich. Keine fertigen Reihen-Kapitelzeiten aus unvollständigen Quellen errechnet. Neue Ansagen als Text im Plan, Vertonungsbedarf unter wiring. Ausgabe bleibt lokal, nichts hochgeladen.

Prüfungen:

- Eigene Tests `node --test tests/kurs-film*.mjs tests/kurs-seite*.mjs` außerhalb der Sandbox: **41/41 bestanden**, nichts übersprungen; `/tmp/kf-serie15-own.log`.
- Vorgeschriebener Gesamtbefehl `node --test tests/*.test.mjs` exakt in der Sandbox gestartet: Fehler `tests/be-messung.test.mjs`, danach ohne weiteren Fortschritt gemäß Integratorantwort `kf-gate` beendet (Strg-C, Exit 130). Kein grünes Gesamtgate behauptet; fremden Test nicht untersucht. Log `/tmp/kf-serie15-tests.log`. Der Runner prüft das volle Gate vor Merge.
- `node tools/check.mjs` mit `STOCKFISH=/home/benjamin_graf/.local/bin/stockfish`: **Exit 0**, 144 Lektionen, drei bestehende Gambit-Hinweise; `/tmp/kf-serie15-check.log`.
- Nur Dokumentation und Übergabedateien geändert. `git diff --check` grün.

Bereit-Auftrag ausschließlich für den abgeschlossenen Reihenplan gemäß `kf-reihen8`, nach grünem eigenem Gate gemäß `kf-gate`; die offene Renderabnahme ist nicht Teil dieser Bereitmeldung. Keine neuen Abhängigkeiten.
