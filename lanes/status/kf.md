# Spur KF – Stand 30.12.2026 (12 von 16 Kursen mit Ton und Renderer-Stand kf-film8 gerendert, n-halten nur quer; offen: n-reserve-tempo, m-grundreihe, n-fern, e-italienisch, n-halten hoch)

## Runde c3, 30.12.2026: die fünf älteren Filme mit Renderer-Stand kf-film8 neu (Serie 12)

Aufruf: `kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie n-schluesselfelder n-turmmatt n-lucena e-london m-griechisches-geschenk`, Exit 0, Log `/tmp/kf-serie12.log`, fertig 10:08. Vorher: `git diff --quiet main -- kurse/<id>.json` für alle fünf sauber, Ton unter `stimme/<id>/` (index.json, kurs.bin). Alle zehn Filme neu gerendert (`uebersprungen:false`, weil die Serienkennung die geänderten Quellen `tools/kurs-film.*` enthält). Kursblob in `render.json` per Skript gegen `git rev-parse main:kurse/<id>.json` verglichen: alle zehn gleich.

| Film | Kursblob | Ton-Index | Dauer | Tonprüfung (render.json) | mp4 sha256 |
|---|---|---|---|---|---|
| n-schluesselfelder quer | 980c15a9 | 86852631 | 192,2 s (3:12) | ok, Ton = Bild, längste Stille 8,5 s, 18 Szenen, keine stumme | 69470c6bca0bb11f… |
| n-schluesselfelder hoch | 980c15a9 | 86852631 | 157,8 s (2:38) | ok, längste Stille 7,2 s, 14 Szenen | 64829a75b7891ae8… |
| n-turmmatt quer | 3f244297 | e5832d7c | 184,5 s (3:05) | ok, längste Stille 8,9 s, 21 Szenen | 408b9f0e3a7bf70a… |
| n-turmmatt hoch | 3f244297 | e5832d7c | 160,3 s (2:40) | ok, längste Stille 8,9 s, 19 Szenen | bfed3e52352f13f1… |
| n-lucena quer | a1636e3e | cadce608 | 274,2 s (4:34) | ok, längste Stille 7,8 s, 27 Szenen | 7d0cd8fd9bf59fae… |
| n-lucena hoch | a1636e3e | cadce608 | 149,2 s (2:29) | ok, längste Stille 6,4 s, 15 Szenen | f358008972f61e87… |
| e-london quer | 0356f24a | 8b1ca5af | 879,9 s (14:40) | ok, längste Stille 7,7 s, 88 Szenen | 22698cdcf0bad92b… |
| e-london hoch | 0356f24a | 8b1ca5af | 145,1 s (2:25) | ok, längste Stille 6,8 s, 14 Szenen | d2e99d94f2ccbd2d… |
| m-griechisches-geschenk quer | a396e458 | 8ba09865 | 322,5 s (5:23) | ok, längste Stille 6,9 s, 34 Szenen | 18b7d818ffa5ca92… |
| m-griechisches-geschenk hoch | a396e458 | 8ba09865 | 168,8 s (2:49) | ok, längste Stille 6,9 s, 16 Szenen | 2b149faf30806b05… |

e-london quer bleibt unter 16 Minuten. Die erste Zahlentafel (`stat:true`) in der Zeitleiste `e-london.quer.json` ist Nr. 16 im Teil „Die Pyramide“, 75,4–85,7 s (frühere Tafeln sind nur Vertiefungshinweise). Hinweis des Werkzeugs bei den Querfilmen außer London: Kern kürzer als 8 Minuten (kein Fehler).

Angesehene Standbilder (kf-film8 im Bild belegt): `n-lucena.hoch.einstieg.png` (Leiste „Sieg“, Zugzeile „Weiß gewinnt“, kein nacktes „#“ mehr), `e-london.hoch.einstieg.png` (Titel bricht vor „WM‑Kampf“ um, das Wort bleibt ganz; Leiste „M8“, Zugzeile „Matt in 8 für Weiß“), `n-turmmatt.quer.antwort.png` (Kd2 mit Pfeil, „Sieg“ an der Leiste, Text lesbar). Nicht geprüft: Satzanfang gegen Zug von Hand; Musterzeile in diesem Lauf nicht eigens angesehen (Zeitleiste führt sie nicht).

Gate: `node --test tests/*.test.mjs` 1922 Tests, 1918 bestanden, 4 übersprungen, 0 fehlgeschlagen (`/tmp/kf-gate-tests-12.log`); `node tools/check.mjs` Exit 0, 144 Lektionen, drei bestehende Hinweise (`/tmp/kf-gate-check-12.log`). Kein Code geändert.

## Runde c3, 30.12.2026: m-gabel, n-quadrat, n-turm-grundreihenmatt, n-halten mit Ton (kf-serie9 Teil 2)

Aufruf: `kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie m-gabel n-quadrat n-turm-grundreihenmatt n-halten`, Log `/tmp/kf-serie11.log`, Exit 1 nur wegen n-halten hochkant (erwartet, „Hochkant länger als drei Minuten“), alle übrigen sieben Filme entstanden. Vorher: `kai gpu status` frei, `git diff --quiet main -- kurse/<id>.json` für alle vier sauber, Ton unter `stimme/<id>/` (index.json, kurs.bin). Kursblob in `render.json` = `git rev-parse main:kurse/<id>.json` (verglichen).

| Film | Kursblob | Dauer | Tonprüfung (render.json) |
|---|---|---|---|
| m-gabel quer | 912425fb | 259,2 s (4:19) | ok, Ton = Bild, längste Stille 6,9 s, 31 Szenen, keine stumme |
| m-gabel hoch | 912425fb | 133,1 s (2:13) | ok, längste Stille 6,1 s, 16 Szenen |
| n-quadrat quer | d75a1084 | 198,1 s (3:18) | ok, längste Stille 7,4 s, 22 Szenen |
| n-quadrat hoch | d75a1084 | 144,2 s (2:24) | ok, längste Stille 7,1 s, 16 Szenen |
| n-turm-grundreihenmatt quer | 071bb046 | 84,8 s (1:25) | ok, längste Stille 6,8 s, 7 Szenen |
| n-turm-grundreihenmatt hoch | 071bb046 | 84,8 s (1:25) | ok, 7 Szenen (Kurs so kurz, dass hoch = ganzer Kurs) |
| n-halten quer | 8447b2fa | 196,2 s (3:16) | ok, längste Stille 8,0 s, 19 Szenen |
| n-halten hoch | – | – | **nicht gerendert**: Kurzfassung zu lang, wartet auf ke (Vorschlag `[1,3,4]` unter `wiring`) |

Hinweis des Werkzeugs bei allen Querfilmen: Kern kürzer als 8 Minuten (kein Fehler). Angesehene Standbilder: `m-gabel.quer.antwort.png` (Sc7+ mit Pfeilen auf Ta8 und Ke8, Läufer f4 deckt, Leiste +6,9, Text lesbar), `n-quadrat.hoch.einstieg.png` (Titel einzeilig, „Sieg“ an der Leiste, Klartext „Weiß gewinnt“, Text vollständig), `n-halten.quer.frage.png` (Brett aus Sicht von Schwarz, „Schwarz am Zug“, keine Leiste bei offener Frage), `n-turm-grundreihenmatt.hoch.antwort.png` (Ta8+, Bauern g7/h7 umrandet, „Sieg“). Nicht geprüft: Satzanfang gegen Zug von Hand.
## Runde c3, 30.12.2026: n-damenmatt, n-sechste, n-opposition mit Ton (kf-serie9)

Aufruf: `kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie n-damenmatt n-sechste n-opposition` (Ton automatisch aus `~/.local/share/schachcoach/kurse/stimme/<id>/`), exit 0, Log `/tmp/kf-serie10.log`. Kursblob im Worktree = main (`git rev-parse HEAD:kurse/<id>.json` gegen `main:`), von `--serie` erneut geprüft und in `<id>.<format>.render.json` geschrieben. Renderer-Stand mit kf-film8 (Mattangaben „M8“/„Matt in 8“, geschützter Bindestrich).

| Film | Kursblob | Dauer | Tonprüfung (render.json) |
|---|---|---|---|
| n-damenmatt quer | d9d878d4 | 195,3 s (3:15) | ok, Ton = Bild, längste Stille 8,1 s, keine stumme Szene |
| n-damenmatt hoch | d9d878d4 | 171,2 s (2:51) | ok, längste Stille 8,1 s |
| n-sechste quer | 8a1a3e65 | 159,3 s (2:39) | ok, längste Stille 7,9 s |
| n-sechste hoch | 8a1a3e65 | 157,3 s (2:37) | ok, längste Stille 7,9 s |
| n-opposition quer | fd303620 | 179,1 s (2:59) | ok, längste Stille 7,7 s |
| n-opposition hoch | fd303620 | 139,9 s (2:20) | ok, längste Stille 7,7 s |

Die längste Stille (7,7–8,1 s) ist jeweils die Denkpause einer Frage (5 s Pause plus Übergang). Hinweis des Werkzeugs bei allen Querfilmen: „kürzer als 8 Minuten“ (Endspielkurse sind kurz, kein Fehler). Standbilder unter `~/.local/share/schachcoach/kurse/film/standbilder/<id>.<format>.{einstieg,frage,antwort,merkspruch}.png`; angesehen: `n-damenmatt.quer.antwort.png` (Kasten e4–h8 grün, Pfeile der Dame, „Sieg“ an der Leiste, Text lesbar), `n-opposition.hoch.einstieg.png` (Titel einzeilig, Text vollständig).

**n-halten hochkant, Vorschlag für `kurzfassung` an ke** (gerechnet mit dem echten Ton aus `stimme/n-halten/`, Lesezeit unverändert): jetzt `[1,2,3,4]` = 196,2 s (über drei Minuten). Vorschlag `[1,3,4]` (Gegenüber, Gerade zurück, Was du mitnimmst) = 140,0 s. Alternativen: `[1,2,4]` 137,4 s, `[1,3]` 115,8 s (ohne Merkteil). Steht unter `wiring`.

## Runde c3, 30.12.2026 07:12–07:25: n-lucena mit Ton gerendert

Genau eine Scheibe: n-lucena quer und hochkant mit Ton aus dem aktuellen Kurs. Kein Code geändert.

- Vor dem Render belegt: `git rev-parse HEAD:kurse/n-lucena.json` = `main:…` = **a1636e3e**. `kai gpu status`: Stapel-Jobs frei. Die bisherigen Lucena-Filme von 05:00 (quer 4:30) stammten aus dem alten Text und sind jetzt ersetzt.
- Aufruf: `kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie n-lucena`, Exit 0, Log `/tmp/kf-render-lucena.log`.
- `render.json` beider Formate: Kurs a1636e3e, `n-lucena.wert.json` 961140a6, Merksprüche 0cb27d74, Ton-Index cadce608.
- **quer:** 274,2 s (4:34), Tonspur vorhanden, Bild = Ton = 274,2 s, längste Stille 7,8 s (−40 dB), 27 Szenen, keine stumme Szene; Hinweis des Werkzeugs: Kern kürzer als 8 Minuten. mp4 sha256 1539193c46a6e529….
- **hoch:** 149,2 s (2:29), 1080×1920 mit Audiospur (ffprobe), Bild = Ton = 149,2 s, längste Stille 6,4 s, 15 Szenen, keine stumme Szene. mp4 sha256 7c8ec860f647ab87….
- Angesehene Standbilder: `standbilder/n-lucena.quer.frage.png` (Teil „Der eigene König im Weg“, Frage „Wie holst du deinen König heraus?“, Weiß am Zug, Stellung Kb8/b7, Kd8, Ta2, Tc1; lesbar, keine Musterzeile) und `standbilder/n-lucena.hoch.einstieg.png` (Einstiegstext über Lucena/Salvio vollständig, nicht abgeschnitten; schmale Bewertungsleiste zeigt wieder nur „#“, kf-film8 Punkt 1).
- Nicht geprüft: Satzanfang gegen Zug von Hand; belegt ist nur die Werkzeugprüfung.
- Spur-Gate: `node --test tests/*.test.mjs` 1890/1892, zwei fremde Zeittests rot (`kg-gegner` „langsamster Zug 1754 ms“, `kg-warnung`), einmalige Wiederholung beider Dateien **17/17 grün** (`/tmp/kf-wdh.log`, Gesamtlog `/tmp/kf-gate-tests-c3b.log`); `node tools/check.mjs` Exit 0 (`/tmp/kf-gate-check-c3b.log`).

Damit liegen mit Ton aus main: e-london (0356f24a), n-schluesselfelder (980c15a9), n-lucena (a1636e3e). Ältere Filme (n-turmmatt, m-griechisches-geschenk) siehe frühere Runden; n-damenmatt, n-sechste, n-opposition noch nicht gerendert.


## Runde c3, 30.12.2026 07:03–07:15: n-schluesselfelder mit Ton gerendert

Genau eine Scheibe: n-schluesselfelder quer und hochkant mit Ton aus dem aktuellen Kurs. Kein Code geändert.

- Vor dem Render belegt: `git rev-parse HEAD:kurse/n-schluesselfelder.json` = `main:…` = **980c15a9**; `kurse/merksprueche.json` HEAD = main = **0cb27d74**. Tonexport `~/.local/share/schachcoach/kurse/stimme/n-schluesselfelder/` (index.json, kurs.bin) vorhanden.
- Aufruf: `kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie n-schluesselfelder`, Exit 0, Log `/tmp/kf-render-schluessel.log`. Wartete bis 07:03 auf die Reservierung schach-ton, Render um 07:07 fertig.
- `render.json` beider Formate: Kurs 980c15a9, `n-schluesselfelder.wert.json` 2703a372, Merksprüche 0cb27d74, Ton-Index 86852631.
- **quer:** 192,2 s (3:12), Tonspur vorhanden, Bild = Ton = 192,2 s, längste Stille 8,5 s (−40 dB), 18 Szenen, keine stumme Szene; Hinweis des Werkzeugs: Kern kürzer als 8 Minuten. mp4 sha256 bb24583f1ff3b70c….
- **hoch:** 157,8 s (2:38), 1080×1920, Tonspur vorhanden, Bild = Ton = 157,8 s, längste Stille 7,2 s, 14 Szenen, keine stumme Szene. mp4 sha256 5a39d007f346d97f….
- Angesehene Standbilder: `standbilder/n-schluesselfelder.quer.frage.png` (Frage „Bauer oder König: Was ziehst du zuerst?“, Brett und Text lesbar, keine Musterzeile) und `standbilder/n-schluesselfelder.hoch.einstieg.png` (Einstiegstext vollständig, nicht abgeschnitten; schmale Bewertungsleiste zeigt nur „#“, siehe kf-film8 Punkt 1).
- Nicht geprüft: Satzanfang gegen Zug an einzelnen Stellen von Hand; belegt ist nur die Werkzeugprüfung (jede gesprochene Szene hat Ton, Ton- gleich Bildlänge).
- n-lucena in dieser Runde nicht gerendert (eigene Runde laut Plan).
- Spur-Gate auf 6f6d6d76: `node --test tests/*.test.mjs` **1890/1890 grün** (Log `/tmp/kf-gate-tests-c3.log`), `node tools/check.mjs` Exit 0 (`/tmp/kf-gate-check-c3.log`).


## Runde x2, 30.12.2026 06:40–06:47: London aus aktuellem main mit Ton neu gerendert

Scheibe: ausschließlich `e-london` quer und hochkant. Renderer unverändert; keine Shared Files geändert.
`mainstand()` bestätigt vor dem Lauf die Übereinstimmung mit main. Die bisherige Synchronisationsblockade ist behoben.

Aufruf: `/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie e-london`.
Exit 0, seriell auf Port 8992, CPU/libx264 innerhalb der KAI-Reservierung. Der erste Sandboxversuch scheiterte ausschließlich
an KAIs schreibgeschützter Sperrdatei; derselbe Lauf wurde anschließend mit genehmigter erweiterter Ausführung erfolgreich ausgeführt.
Renderprotokoll: `/tmp/kf-london-render.log`. Kein Upload.

Gemeinsame Blob-Hashes beider neuer `.render.json`:

- Kurs: `0356f24a5cebe36b50453478555f907786ecca13`
- Bewertungen: `a2def06b71680c70c7c58a27a5a864604dd6649b`
- Merksprüche: `0cb27d74da5c1d6893c7c97781e14a29625e9296`
- Externer Ton-Index: `8b1ca5aff1b28424d9da6cc4e815ebcf07d02980`

Ablage: `/home/benjamin_graf/.local/share/schachcoach/kurse/film/`.

| Datei | Dauer | Größe | Automatische Tonprüfung | Längste Stille |
|---|---:|---:|---|---:|
| `e-london.quer.mp4` | 879,933 s (14:39,9) | 29.037.444 Bytes | grün, 88 gesprochene Szenen | 7,695 s |
| `e-london.hoch.mp4` | 145,133 s (2:25,1) | 5.043.602 Bytes | grün, 14 gesprochene Szenen | 6,761 s |

Bild- und Tonlänge stimmen jeweils auf 0,001 s überein; keine gesprochene Szene ohne hörbaren Ton. Dies ist der automatische
ffprobe-/silencedetect-Befund, keine akustische Inhaltsabnahme. Begleitdateien `e-london.{quer,hoch}.{json,render.json}`
liegen neben den Filmen; Metadaten unter `meta/e-london.{quer,hoch}.{json,txt}`, Filmübersicht wurde durch die Serie erneuert.

Die erste Statistiktafel liegt laut tatsächlicher Filmzeitleiste in **Die Pyramide**, quer ab **75,367 s**, hoch ab **73,367 s**.
Die Bilder aus `kursbilder()` belegen: quer 11 Bilder mit Musterzeile, alle ausschließlich in **Das griechische Geschenk**;
hoch keine Musterzeile, weil die Kurzfassung diesen Teil nicht enthält. Quer bleibt unter 16 Minuten, hoch unter drei Minuten.

Sechs neue Standbilder mit `view_image` angesehen: `standbilder/e-london.{quer,hoch}.{frage,statistik,merkspruch}.png`.
Brett ganz sichtbar, Lehrtext und Tafeln lesbar, Statistik mit Herkunft je Zeile, Frage mit Weiß am Zug und ohne Bewertungsleiste,
Merkspruch mit Schlussstellung. Beispielpfade:
`/home/benjamin_graf/.local/share/schachcoach/kurse/film/standbilder/e-london.quer.statistik.png` und
`/home/benjamin_graf/.local/share/schachcoach/kurse/film/standbilder/e-london.hoch.frage.png`.

Prüfungen:

- Vorgeschriebenes `node --test tests/*.test.mjs` mit erweiterter Ausführung: **1880/1881 grün**, ein fremder
  Laufzeitfehler in `tests/kg-warnung.test.mjs:61` (langsamste Warnung 338 ms); Log `/tmp/kf-gate-tests-host.log`.
  Keine Änderung an dieser fremden Datei; kein grünes Gesamtgate behauptet. Runner muss das volle Gate vor Merge fahren.
- Eigenes Gate `node --test tests/kurs-film*.mjs tests/kurs-seite*.mjs`: **40/40 grün**, nichts übersprungen;
  `/tmp/kf-own-tests-current.log`.
- Vorgeschriebenes `node tools/check.mjs`: **grün**, 144 Lektionen, drei bekannte Hinweise;
  `/tmp/kf-gate-check-host.log` (auch der Sandboxlauf ist grün).

Bereit zur Übergabe gemäß Regel für Befunde außerhalb der Spurgrenzen. `TASKS.md` unverändert (KF.8 ist bereits abgehakt;
keine Behauptung, dass alle übrigen alten Filme erneuert seien). Noch offen: `n-schluesselfelder` und `n-lucena` aus aktuellem
Kursstand mit Ton neu rendern, jeweils als eigene Runde. Keine neuen Abhängigkeiten.


## Runde c3, 30.12.2026 ~06:30: Tonprüfung nach dem Render (kf-ton3 Punkt 2)

- `tools/kurs-film.mjs`: neue Prüfung `tonpruefung(video, zeitleiste, {stumm})` mit ffprobe je Stream (Bild- und
  Tonlänge) und `silencedetect=noise=-40dB:d=0.5`. Gesprochene Szenen tragen in der Zeitleiste jetzt `ton`
  (Sprechdauer ab `t0`; stumme Filme ohne das Feld, Zeitleisten stummer Filme bleiben gleich). Befund in
  `<id>.<f>.render.json` unter `pruefung` (`ok`, `tonspur`, `bild`, `ton`, `laengsteStille`, `szenen`,
  `stummeSzenen`, `fehler`). Rot: Tonspur fehlt, Ton/Bild > 0,1 s auseinander, eine gesprochene Szene ohne hörbaren
  Ton, keine gesprochene Szene, oder `--stumm`-Film mit Tonspur; die Serie meldet dann `Tonprüfung: …` (Exit 1).
  Die Prüfung läuft auch für übersprungene Filme. Doku in `docs/meisterkurse/film.md`.
- Test in `tests/kurs-film-kern.test.mjs` mit echtem ffmpeg-Kurzfilm (1 s Ton, 3 s Stille, 1 s Ton): Stille 3 s
  erkannt, versetzte Szene als stumm erkannt, Befund landet in render.json.
- Gegenprobe an vorhandenen Filmen mit Ton von 04:59–05:05 (`tonpruefung(<film>, [])`, je 2–4 s Laufzeit):
  n-lucena.quer Bild 270,167 s / Ton 270,166 s, längste Stille 7,785 s; n-turmmatt.hoch 160,333 / 160,333 s, 8,888 s;
  m-griechisches-geschenk.quer 322,5 / 322,5 s, 6,886 s. Die Toleranz 0,1 s ist also reichlich. Die Serienkennung
  enthält `tools/kurs-film.mjs`, deshalb rendert die nächste Serie alle Filme neu, mit `ton` in der Zeitleiste.
- Gate: `node --test tests/*.test.mjs` 1827/1827 grün, `node tools/check.mjs` grün (144 Lektionen, 3 Hinweise).
- Nicht gerendert. Belegt: `~/.local/share/schachcoach/kurse/stimme/e-london/index.json` liegt seit 05:37
  (stimme B, 268 Clips), aber KAI hat den Ton noch nicht gemeldet (kf-ton3: London erst nach Meldung);
  `kai gpu status` zeigt stapel `schach-ton` belegt. n-damenmatt und n-sechste liegen als Dateien auf main, stehen
  aber nicht in `kurse/index.json` (dort nur n-schluesselfelder, n-turmmatt, n-lucena, e-london, m-griechisches-geschenk).

## Runde c3, 30.12.2026 ~06:00: Blob-Prüfung gegen main (kf-london5, kf-ton3 Punkt 1)

**Berichtigung zur Runde 05:10:** Die dort genannte Herkunft „main 8e045d47“ für e-london war falsch. Der Worktree stand auf
a0777a86 und enthielt 8e045d47 nicht. Belegt mit `git rev-parse --short=8 a0777a86:kurse/<id>.json` gegen `main:…`:

| Kurs | Film 05:10 aus | main jetzt |
|---|---|---|
| e-london | 83f0274a | 0356f24a |
| n-lucena | 1858fcab | a1636e3e |
| m-griechisches-geschenk | 25724867 | a396e458 |
| n-schluesselfelder | b4e15c46 | 980c15a9 |
| n-turmmatt | 3f244297 | 3f244297 (gleich) |

Dazu `kurse/merksprueche.json` cbd642ec → 8cb17d4c. Damit sind alle Filme von 05:10 außer n-turmmatt aus einem alten
Kurs gerendert. Den Haken an KF.8 darf ich nicht zurücknehmen (nur `[ ]` → `[x]` erlaubt); das steht unter `wiring`.

- main hereingeholt (Merge auf cdbd7cc9). `git diff --quiet main -- kurse/` ist sauber.
- `tools/kurs-film.mjs`: `mainstand(id)` vergleicht `kurse/<id>.json`, `kurse/<id>.wert.json` und
  `kurse/merksprueche.json` (`git hash-object`) mit `git rev-parse main:<pfad>`. Die Serie prüft alle Kurse vor dem
  ersten Film. Bei einer Abweichung bricht sie ganz ab, die Meldung nennt Datei und beide Hashes. Der Einzelaufruf ohne
  `--plan` prüft ebenso. `render.json` bekommt `blobs` (die drei Pfade sowie `ton` = Git-Blob-Hash der `index.json` des
  Tonexports, `null` bei stumm). Live geprüft: Gegen `a0777a86` meldet sie „kurse/e-london.json (Worktree 0356f24a,
  a0777a86 83f0274a); kurse/merksprueche.json (…)“.
- Nebenbei behoben: Die Serie gab der Filmübersicht `schon` nicht als Option weiter, deshalb entstanden die eben
  geschriebenen Metadaten doppelt.
- Tests in `tests/kurs-film-kern.test.mjs`: Abweichung und fehlende Datei melden, Serie rendert dann nichts, echtes Git
  gegen HEAD, `blobs` in render.json, Ton-Blob gleich `git hash-object`. Doku in `docs/meisterkurse/film.md`.
- Gerendert wurde nichts. KAI kf-ton3: London und n-schluesselfelder erst nach der Tonmeldung. n-damenmatt und
  n-sechste sind noch nicht auf main.
- Gate: `node --test tests/*.test.mjs` 1826/1826 grün, `node tools/check.mjs` in Ordnung (3 Hinweise).

## Runde c3, 30.12.2026 05:10: London endgültig, vier Kurse mit Ton, Übersicht (KF.8 abgehakt)

Commit `3e97cd3d`: Die Serie schreibt am Ende die Metadaten aller vorhandenen Filme des ganzen Index neu (die eben geschriebenen nicht doppelt) und `<Filmordner>/uebersicht.json` (je Kurs/Format Video, Sekunden, Tonspur laut ffprobe, Metadatenpfad, Standbilder; `fehlt` bzw. `metaFehler`). Test in `tests/kurs-film-kern.test.mjs`, Doku `docs/meisterkurse/film.md`. Die Kursübersicht `kurse.html` lädt `kurse/index.json` zur Laufzeit; dort ist nichts zu erzeugen.

Ein Lauf (04:55–05:05, exit 0): `kai gpu run --klasse stapel --name kf --nicht-warten -- node tools/kurs-film.mjs --serie e-london n-lucena n-turmmatt n-schluesselfelder m-griechisches-geschenk`. Ton automatisch aus `~/.local/share/schachcoach/kurse/stimme/<id>/`; kein „Stimme-B-Clip fehlt“.

| Film | quer | hoch | Ton |
|---|---|---|---|
| e-london (main 8e045d47, kb e8f97a18) | **915,9 s (15:16)**, unter 16 min | 167,4 s | stumm (kein Export) |
| n-lucena | 270,2 s | 149,2 s | ja |
| n-turmmatt | 184,5 s | 160,3 s | ja |
| n-schluesselfelder | 187,0 s | 152,6 s | ja |
| m-griechisches-geschenk | 322,5 s | 168,8 s | ja |

- Hinweise „Kern kürzer als 8 Minuten“ bei den drei Endspielen und dem Musterkurs, wie bisher erwartet.
- Ton und Bild, je Tonfilm drei Stellen (früh, Mitte, letzter gesprochener Satz). Satzanfang = Sprechbeginn laut ffmpeg silencedetect (−40 dB, 0,25 s) gegen den Segmentanfang `t0`; unabhängig davon der Bildwechsel aus den Filmbildern (192×108 grau, mittlere Differenz t0−0,6→t0−0,2 „ruhig“ gegen t0−0,2→t0+0,3 „Wechsel“). Überall setzt die Stimme 0,01–0,03 s nach dem Bildwechsel ein, vorher steht das Bild (Differenz ≤ 0,08, Wechsel 1,2–10,8):
  - n-lucena quer 15,2 s +0,01 · 131,0 s +0,02 · 257,8 s +0,01; hoch 15,2 s +0,01 · 75,2 s +0,03 · 138,8 s +0,01
  - n-turmmatt quer 10,2 s +0,01 · 91,0 s +0,03 · 169,3 s +0,01; hoch 10,2 s +0,01 · 66,8 s +0,03 · 145,1 s +0,01
  - n-schluesselfelder quer 13,6 s +0,01 · 98,4 s +0,01 · 173,0 s +0,02; hoch 13,6 s +0,01 · 82,4 s +0,02 · 140,6 s +0,02
  - m-griechisches-geschenk quer 12,2 s +0,02 · 159,4 s +0,01 · 315,7 s +0,01; hoch 12,2 s +0,02 · 78,8 s +0,03 · 146,4 s +0,03
  - Die Merkspruch-Schlusstafel (je 3 s) ist in allen acht Tonfilmen stumm (volumedetect −91 dB); der Merkspruch wird im Teil davor gesprochen. n-lucena spricht ab 0,0 s.
- `uebersicht.json`: zehn Filme, Ton true bei acht, false bei London; Standbilder je Film 4 bis 6 (London mit Statistiktafel 5; der Musterkurs behält zusätzlich die handgezogenen Bilder).
- Angesehen: `e-london.quer.einstieg.png` (WM 2023, Partie 6, ohne Musterzeile), `e-london.quer.merkspruch.png` (neuer Merkspruch „Erst der Läufer, dann e3: Sonst ist seine Freiheit vorbei.“).
- London mit Ton: Sobald KAI den Export unter `stimme/e-london/` ablegt, rendert derselbe Serienaufruf nur London neu (Inhaltskennung).

## Runde c3, 30.12.2026: Musterkurs gerendert, Serie fortsetzbar (KF.8b/c)

GPU frei, `kai gpu run --klasse stapel --name kf --nicht-warten -- node tools/kurs-film.mjs --serie m-griechisches-geschenk --stumm`.

- **m-griechisches-geschenk quer 319,6 s** (5:20; Hinweis „Kern kürzer als 8 Minuten“ ist beim Musterkurs erwartet), **hochkant 168,2 s** (`kurzfassung` [1,5]); beide wie geplant, stumm, libx264.
- Erster Lauf: hochkant gerendert, aber `kurs-meta` brach ab („Mindestens drei Kapitelmarken nötig“), weil die Kurzfassung nur zwei Kapitel hat. **Vertragsänderung `tools/kurs-meta.mjs`:** hochkant entfällt der Kapitelblock, wenn die Kurzfassung weniger als drei Kapitel oder eines unter zehn Sekunden hat (Shorts zeigen keine Kapitel). Quer unverändert streng; kaputte Zeitleisten bleiben Fehler. Zweiter Lauf: quer übersprungen (Inhaltskennung gleich), hochkant mit Metadaten und Standbildern, exit 0.
- Standbilder (`~/.local/share/schachcoach/kurse/film/standbilder/`), angesehen und lesbar:
  - automatisch: `m-griechisches-geschenk.{quer,hoch}.{einstieg,frage,antwort,merkspruch}.png`; Einstieg zeigt in beiden Formaten Troja/Vergil.
  - per ffmpeg von Hand gezogen: `m-griechisches-geschenk.quer.pruefliste.png` (290 s, „Zweitens: … Springer mit Schach nach g5“ mit Pfeil), `m-griechisches-geschenk.quer.gegenbeispiel.png` (200 s, „Ein Bauer Unterschied“: gedachte Folge mit „?“), `m-griechisches-geschenk.hoch.gegenbeispiel.png` (135 s, Widerlegung Lg5 mit rotem Pfeil).
  - keine „Muster: …“-Zeile außerhalb des Musterteils.
- **KF.8c Werkzeug** (`tools/kurs-film.mjs`): Indexserie nimmt nur `stand` entwurf/geprueft; ohne `--stumm`/`--clips-dir` je Kurs `--clips-dir ~/.local/share/schachcoach/kurse/stimme/<id>/`, falls `index.json` dort liegt, sonst stumm; fortsetzbar über `<id>.<f>.render.json` (SHA-256 über Kurs, Bewertung, Kursdaten, Renderer-Quellen, Tonpakete; dazu Größe/Zeit von Film und Zeitleiste). Serie strikt nacheinander auf Port 8992. Tests: `kurs-film-kern` (Ton je Kurs, Überspringen, Neurender bei geändertem Film/Kennung), `kurs-film-meta` (hochkant ohne Kapitel).
- Tonexporte liegen jetzt für n-lucena, n-turmmatt, n-schluesselfelder und m-griechisches-geschenk (Kopf geprüft: Stimme B, mp4-Ton, packs). Ton noch nicht gerendert.
- Gate: eigene Tests (kurs-film*, kurs-seite*, kurse-london, kurse-pilot*) 65/65 grün, `node tools/check.mjs` in Ordnung.

## Diese Runde: sechs Endspielfilme, Renderfehler behoben (kf-weiter2)

main hereingeholt (fast-forward auf `4be8d7f`, Kurzfassungen von ka `3db1dac6`). **KF.7 abgehakt:** alle drei Endspiele quer (Kern) und hochkant (`kurzfassung`), stumm, mit Zeitleiste, Metadaten und Standbildern.

- **Fehler im eigenen Werkzeug behoben** (`b57eb34`): `render()` las seit `ba02ff0` die Kursart aus einem undefinierten `K` („K is not defined“); `--plan` und die Unit-Tests rechnen ohne `render()` und sahen es nicht. Neuer Test im Bildtest rendert `probe-n` hochkant ganz (ffmpeg, ffprobe, Chrome; 23 s), ohne Fix rot, mit Fix grün.
- Aufruf: `kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie n-turmmatt n-schluesselfelder n-lucena --stumm` (zwei Läufe zugleich), exit 0.

### Pilotfilme der Endspiele (stumm, libx264)

Unter `~/.local/share/schachcoach/kurse/film/`, je mit `.json`-Zeitleiste; Metadaten `meta/<id>.<format>.{json,txt}`; Standbilder `standbilder/<id>.<format>.<einstieg|frage|antwort|merkspruch>.png`.

| Film | Dauer | Bytes |
| --- | ---: | ---: |
| `n-turmmatt.quer.mp4` | 184,0 s (3:04) | 2.335.509 |
| `n-turmmatt.hoch.mp4` (kurzfassung 1,3,4,5,6) | 159,8 s (2:40) | 1.986.536 |
| `n-schluesselfelder.quer.mp4` | 187,0 s (3:07) | 2.532.364 |
| `n-schluesselfelder.hoch.mp4` (1,2,3,5) | 152,6 s (2:33) | 2.103.015 |
| `n-lucena.quer.mp4` | 267,6 s (4:28) | 3.763.110 |
| `n-lucena.hoch.mp4` (1,2,3,5) | 146,6 s (2:27) | 1.965.451 |

Kern quer je unter acht Minuten (bei Endspielen erwartet, CLI meldet es als Hinweis); n-lucena wuchs mit der Nacharbeit von ka von 3:53 auf 4:28. Hochkant alle unter drei Minuten.

**Standbilder (alle 18 angesehen**, je Film Frage, Auflösung, Merkspruch): Frage ohne Leiste mit „Was spielst du? · Weiß am Zug“, letzter Gegnerzug als blauer Pfeil, wo es einen gibt (n-turmmatt; n-lucena und n-schluesselfelder fragen in der Ausgangsstellung); Auflösung mit grünem Pfeil, Leiste, Satz und Zug in Worten („Weiß: Turm nach d1, Schach“); Merkspruch-Tafel quer neben, hochkant unter dem Schlussbrett. Die Schlussbretter der Kurzfassungen passen zum letzten gezeigten Teil. Nichts abgeschnitten.
**Am Kurs (an ka, nur Hinweis):** n-lucena endet mit Dame gegen König (nach Umwandlung, Turm weg); der Merkspruch „Erst Schach, dann Brücke: Der Turm baut deinem König den Weg.“ steht damit neben einem Brett ohne Turm. Falls gewollt: Schluss auf der Brücken-Stellung enden lassen.

**Prüfung:** `node --test tests/kurs-film*.test.mjs tests/kurs-seite*.test.mjs` **32/32 grün**; `node tools/check.mjs` grün (144 Lektionen, drei bestehende Gambit-Hinweise); `git diff --check` sauber.

### e-london aus main (kb `6aab4ee9`, Abweichungen als Vertiefung)

Zuerst als Probe aus `57bacaa0` gerendert (quer 18:01, über der Grenze; an kb gemeldet). Inzwischen lag kb `6aab4ee9` auf main: main hereingeholt (`53fda1e`), neu gerendert über `kai gpu run` (wartete etwa 25 Minuten auf das Kanzelclips-Gate).

| Film | Dauer | Bytes | Fragen |
| --- | ---: | ---: | ---: |
| `e-london.quer.mp4` (Kern) | 903,7 s (**15:04**, Grenze 16:00) | 16.714.704 | 9 |
| `e-london.hoch.mp4` (kurzfassung 1,2,4) | 154,4 s (2:34) | 3.067.743 | – |

Quer mit vier Tafeln „Vertiefung für Stufe …“ und Merkspruch. Metadaten `meta/e-london.<quer|hoch>.{json,txt}`. **Standbilder (angesehen):** quer Einstieg (Schlussstellung der WM-Partie, Leiste +#8), Frage („Welcher Läufer …?“, blauer Pfeil g8–f6, ohne Leiste, „Weiß am Zug“), Auflösung (grüner Pfeil c1–f4, „Weiß: Läufer nach f4“), Merkspruch neben dem Mattbild; quer und hoch Statistik (drei Zeilen 1400 / 2000 / Großmeister mit Herkunft, Farbfelder, Pfeile d5 kräftig, g6/e6 blass, „Weiß holt … %“); hoch Merkspruch unter dem Schlussbrett. Nichts abgeschnitten.

Nebenbei: Bei Schritten ohne eigenes Muster zeigt die Musterzeile das Kursmuster („Muster: Das griechische Geschenk“ schon beim Einstieg und beim zweiten Zug). So in KF.6 abgenommen; falls störend, nur Schritte mit eigenem Muster beschriften.

### m-griechisches-geschenk (Musterkurs. Stand main nach ka `2e8a443e`)

| Film | Dauer | Bytes |
| --- | ---: | ---: |
| `m-griechisches-geschenk.quer.mp4` (Kern) | 271,6 s (4:32) | 4.728.302 |
| `m-griechisches-geschenk.hoch.mp4` | **fehlt**: ohne `kurzfassung` 4:32, über drei Minuten | – |

Metadaten `meta/m-griechisches-geschenk.quer.{json,txt}`. **Standbilder (angesehen):** Einstieg (Vergil-Satz, Leiste +3,4), Frage „Wie greifst du an?“ ohne Leiste, Auflösung (grüner Pfeil d3–h7, „Weiß: Läufer schlägt auf h7, Schach“, +4,3), Merkspruch „Schach auf h7, Schach auf g5, Dame nach h5, g5 und f6 im Griff.“ neben der Ausgangsstellung (Prüfliste endet dort). Nichts abgeschnitten.

**An ka (über Integrator): `kurzfassung` für m-griechisches-geschenk**, gerechnet ohne Änderung der Kursdatei: `[1,2,3,6]` = 176,6 s (Opfer, Annahme, Zurück nach g8, Erst vorbereiten) oder `[1,2,4,8]` = 180,0 s mit Prüfliste (genau an der Grenze, besser einen Schritt kürzen). Danach `--serie m-griechisches-geschenk --stumm`.

## Vorrunde: Statistiktafel, 16 Minuten, zügige Folgen (kf-stat1, kf-laenge1)

- **Tafel im Film höchstens drei Zeilen:** Stufen des Schritts (`statStufen`, sobald `kurse.js` es durchreicht, siehe wiring), sonst 1400, 2000, Großmeister; fehlt eine oder hat sie unter 100 Partien, rückt die nächste Stufe mit Zahlen nach. Reihenfolge wie `stufen[]`.
- **Punkte aus Sicht des Lernenden:** „Weiß holt 52 %“ bzw. „Schwarz holt …“ nach `K.seite`; zieht der Gegner, 1 − Punkte des Ziehenden.
- **Züge als Pfeile:** bis vier Farben (orange, violett, türkis, rosa), Farbfeld vor dem Zug in der Tafel; häufigster kräftig, die anderen blasser; nur wenn die Tafel zur Stellung auf dem Brett gehört.
- Hochkant mit Tafel jetzt Brett 860 px (740 px nur bei mehr als drei Zeilen), weniger leere Fläche unten.
- **Eröffnungen bis 16 Minuten** (`dauerHinweis(…, art)`, Endspiele und Muster 15). **Folgen ohne Satz 0,8 s je Halbzug** statt 2 s; Kapitel behalten ihre zehn Sekunden.
- Dauer nach `--plan`: e-london quer 11:02 (vorher 12:21), n-turmmatt quer 3:01, n-lucena quer 3:53, n-schluesselfelder quer 2:49 / hoch 2:49; n-turmmatt hoch 3:01 (weiter über drei Minuten, kurzfassung von ka liegt seit 3db1dac6 auf main).
- Standbilder angesehen (Bildtest probe-e, `kf6-stat` quer und hoch): drei Zeilen, Farbfelder, Pfeile b6/h6/cxd4 auf dem Brett, nichts abgeschnitten.
- Gate: `node --test tests/kurs-film*.test.mjs tests/kurs-seite*.test.mjs` 31/31 grün, `node tools/check.mjs` grün (3 bestehende Hinweise).

## Vorrunde: e-london quer als Probefilm, zwei Tafelwünsche (kf-index1)

Commit `864ccf5` (Werkzeug, Tests), danach Doku/Status. main hereingeholt (Merge mit `374eb25`, e-london im Index). KF.7 **nicht** abgehakt: n-turmmatt.hoch und n-lucena.hoch fehlen weiter (keine `kurzfassung`), m-griechisches-geschenk steht nicht im Index.

- **Frage mit Gegnerzug:** Während der Denkpause steht der letzte Zug des Gegners als blauer Pfeil samt Feldmarke auf dem Brett (beide Fragepfade); nie der Lösungszug (Tests: Plan, alle KU-Kurse, Browser).
- **Merkspruch-Tafel mit Schlussbrett:** Das Brett der Schlussstellung bleibt stehen; die Tafel steht quer rechts daneben, hochkant darunter und deckt keine Figur ab (Browsertest, Bilder `/tmp/schachcoach-kurse/film/kf-bildtest/probe-e.<quer|hoch>.kf6-merkspruch.png` angesehen).
- **Standbilder** der Serie jetzt zusätzlich `einstieg` und `statistik` (erste Tafel); die Zeitleiste trägt `stat:true` an Szenen mit Tafel.

### e-london quer (stumm, `kai gpu run`, libx264)

| Film | Dauer | Bytes | Fragen |
| --- | ---: | ---: | ---: |
| `~/.local/share/schachcoach/kurse/film/e-london.quer.mp4` (+ `.json`) | 741,2 s (12:21) | 12.522.820 | 8 |

Kern 12:21 liegt im Ziel 8 bis 15 Minuten. Kapitel 19 s („Was du mitnimmst“) bis 100 s („Die Mitte bricht auf“), alle unter zwei Minuten.

**Standbilder (angesehen):** `~/.local/share/schachcoach/kurse/film/standbilder/e-london.quer.<einstieg|frage|antwort|statistik>.png`. Einstieg: Schlussstellung der WM-Partie mit Satz, Brett und Leiste vollständig. Frage („Welcher Läufer kommt … heraus?“): ohne Leiste, „Weiß am Zug“, blauer Pfeil g8–f6, Zeile „Schwarz: Springer nach f6“. Auflösung: grüner Pfeil c1–f4, Leiste 0,0. Statistik: sieben Zeilen 1400 … Großmeister mit Herkunft (Lichess online / am Brett), Partien, drei Zügen, Punktquote ab 100 Partien je Zug; Tafel direkt unter dem Satz.

**Fehlt am Kurs, nicht am Werkzeug:**
- **KA:** `e-london` fehlt in `kurse/merksprueche.json` – keine Schlusstafel im Film, und `tools/kurs-meta.mjs e-london` bricht ab („Merkspruch fehlt“). Metadaten für e-london daher noch nicht geschrieben.
- **An kb (über Integrator):** lange Zugfolgen mit nur einem Satz am Ende laufen im Film als stumme Zwei-Sekunden-Bilder: Teil 11 „Die beste Verteidigung“ `Bf5 Ng6 Rd8 Ra7 Bd7 Rxd7 Rxd7 Qxd7` (7 stumme Züge, 14 s) und `f5 Qc8 f4 Qh8#` (3), Teil 7 „Die Mitte bricht auf“ `Qf6 Ra3 Nc4 Bxc4 dxc4` (4), Teil 9 „Die Verwertung“ `Nd5 Kh8 Ra7 a3` (3). Vorschlag: in zwei bis drei Schritte mit je einem Satz teilen. Insgesamt 56 von 135 Szenen ohne Satz (meist Einzelzüge des Gegners, unauffällig).
- **kb/KA:** `e-london` hat keine `kurzfassung`; hochkant wäre der ganze Kern (über drei Minuten, Render bricht ab). Gerechnet ohne Änderung der Kursdatei: `[1,2,3]` = 167 s (Aufgegeben, Läufer zuerst, Pyramide) oder `[1,2,8]` = 138 s (mit „Der Wendepunkt“).
- Einstieg: Leerraum zwischen Kapitel und Satz, weil Zugzeile und Phase am Kursbeginn leer sind (Layout bleibt absichtlich ruhig).

**Prüfung:** `node --test tests/kurs-film*.test.mjs tests/kurs-seite*.test.mjs` **30/30 grün**; `node tools/check.mjs` grün (144 Lektionen, drei bestehende Gambit-Hinweise). Volle Suite laut kf-gate nicht gefahren.

## Vorrunde: KF.7 Pilotfilme der drei Endspiele

Commit `e427907` (Werkzeug, Tests, Doku). main hereingeholt (fast-forward auf `c0fbec5`). KF.7 **nicht** abgehakt: zwei Hochkantfilme fehlen (siehe unten), e-london und m-griechisches-geschenk folgen.

- **(a) Frage ohne Bewertungsleiste:** Während der Denkpause ist die Leiste unsichtbar, das Brett bleibt stehen; mit der Auflösung kommt sie wieder (beide Fragepfade, Test im Browser).
- **(b) Keine Notationszeile:** nur der letzte Zug in Worten („Weiß: Turm nach a6, Schach“, „Schwarz: Bauer schlägt auf d4“, „Weiß rochiert kurz“); bei der Frage der Zug davor, nie die Antwort.
- **(c) Statistiktafel:** je Zeile Herkunft aus `stufen[].art` („Lichess online“ / „am Brett“), Zahl der Partien, drei Züge mit Anteil, darunter „punktet x %“ nur bei mindestens 100 Partien je Zug; leerer Eintrag `{}` gilt als fehlend (Hinweis). Quer direkt unter dem Satz, hochkant kleineres Brett (740 px), sieben Stufen passen in beiden Formaten (Bildtest `stat7`). Die Endspiele haben keinen `stat`-Schritt, die Tafel erscheint erst mit e-london.
- **Serie:** `node tools/kurs-film.mjs --serie --stumm` rendert jede Kennung aus `kurse/index.json` quer und hochkant, höchstens zwei zugleich, je auf freiem Port, danach `kurs-meta` und drei Standbilder. Neue Kurse: derselbe Aufruf.

### Pilotfilme (stumm, über `kai gpu run`, CPU/libx264)

Unter `~/.local/share/schachcoach/kurse/film/`, je mit `.json`-Zeitleiste; Metadaten unter `meta/<id>.<format>.{json,txt}`:

| Film | Dauer | Bytes |
| --- | ---: | ---: |
| `n-turmmatt.quer.mp4` | 184,2 s (3:04) | 2.142.406 |
| `n-schluesselfelder.quer.mp4` | 177,8 s (2:57) | 2.173.434 |
| `n-schluesselfelder.hoch.mp4` | 177,8 s | 2.156.032 |
| `n-lucena.quer.mp4` | 182,4 s (3:02) | 2.345.763 |
| `n-turmmatt.hoch.mp4` | **fehlt**: 184 s, über drei Minuten | – |
| `n-lucena.hoch.mp4` | **fehlt**: 182 s, über drei Minuten | – |

**Dauer des Kerns (quer):** alle drei um 3 Minuten, die CLI meldet „kürzer als 8 Minuten“ (bei Endspielen erwartet). Keiner der drei Kurse hat `kurzfassung`, daher ist hochkant der ganze Kern. Probe ohne Änderung der Kursdatei: n-turmmatt `kurzfassung:[1,3,4,5,6]` 156 s oder `[1,2,3,4,6]` 147 s; n-lucena `[1,2,3,5]` (ohne Abweichung „Die zäheste Verteidigung“) 129 s.

**Standbilder (angesehen):** `~/.local/share/schachcoach/kurse/film/standbilder/<id>.<format>.<frage|antwort|merkspruch>.png`, 12 Bilder. Frage ohne Leiste, mit „Weiß am Zug“ und letztem Zug in Worten; Auflösung mit Pfeil, Leiste und Satz; Schlusstafel mit Merkspruch. Brett und Text vollständig.

**Prüfung:** `node --test tests/kurs-film*.test.mjs tests/kurs-seite*.test.mjs` **30/30 grün**; `npm run check` grün (144 Lektionen, drei bestehende Gambit-Hinweise); `git diff --check` sauber. Volle Suite laut kf-gate nicht gefahren.

## Vorrunde: KF.6 (Kern, Tafeln, Metadaten, Übersicht)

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

Nächste Render-Scheibe: `n-halten` mit Ton fertigstellen. Kursblob `aaeae9cda0459f4b87198f777928bdab8e0004d5` entspricht main, Kurzfassung `[1,3,4]`. Der heutige KAI-Aufruf wartete nur auf `schach-ton` und wurde vor Start beendet; keine neuen Filme erzeugt. Vor erneutem Start Kurs gegen main prüfen, dann `/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie n-halten > /tmp/kf-serie16.log 2>&1`. Danach Blob, Dauer, Tonprüfung und sechs angesehene Standbilder dokumentieren. Unabhängig davon ist der Reihenplan fertig in `docs/meisterkurse/film.md` (kf-reihen8); mögliche nächste technische Scheibe: Eingabeprüfung und Zeitleisten für den Zusammenbau, mit Probedaten ohne GPU. Für die fertige Reihe fehlen außerdem `n-fern` samt Stimme-B-Export und sieben kurze Kapitelansagen.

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
