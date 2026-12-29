# Lizenzen und Quellen

Stand: 27. Dezember 2026. Dieses Verzeichnis erfasst den versionierten Projektstand und die in seinen Werkzeugen
genannten Quellen. Es stützt sich ausschließlich auf Dateien im Repository. Externe Seiten wurden nicht abgerufen.
Geschützte lokale Dateien, Rohdaten, Modellgewichte und Audiopakete wurden nicht geöffnet.

**Belegt** heißt: Ein Lizenztext liegt im Repository. **Angegeben** heißt: README, Plan oder Quelltext nennt eine
Lizenz, der zugehörige Fremdtext fehlt. **Offen** heißt: Die vorhandenen Dateien reichen für eine Zuordnung nicht aus.
Eine Quellenangabe belegt die Herkunft, aber noch keine Erlaubnis zur Weitergabe. Die Projektlizenz ersetzt keine
abweichenden Rechte an Fremdmaterial. Bei abgeleiteten Daten wird hier keine neue Lizenz aus der Berechnung abgeleitet.

## Projekt und mitgelieferte Bibliotheken

| Bestandteil | Lizenz und Nachweis | Stand / noch zu klären |
|---|---|---|
| Eigener App- und Werkzeugcode, Lehrtexte und Dokumentation | `GPL-3.0-or-later` laut [`package.json`](../package.json), Text GPLv3 in [`LICENSE`](../LICENSE); [`README.md`, „Quellen und Lizenz“](../README.md#quellen-und-lizenz) nennt GPLv3. | **Belegt** als Projektdeklaration. Fremdquellen in den folgenden Tabellen gesondert beachten. |
| chess.js, lokal als `chess.js` | BSD-2-Clause; vollständiger Hinweis samt Bedingungen und Haftungsausschluss in [`LICENSE-chess.js.txt`](../LICENSE-chess.js.txt) und im Lizenzblock von [`chess.js`](../chess.js). | **Belegt.** Urheberhinweis und Bedingungen erhalten; bei Binärweitergabe laut Lizenz in Dokumentation oder Begleitmaterial wiedergeben. Der Dateikopf nennt außerdem Peggy 4.2.0 als Generator; kein eigenständiges Peggy-Paket ist deklariert, ein gesonderter Generator-Lizenztext fehlt. |
| Stockfish.js 19, kleine und volle Browser-Engine, JS und WASM-Teile | GPLv3 laut Kopf von [`engine/stockfish-19-lite-single.js`](../engine/stockfish-19-lite-single.js) und [`engine/voll/stockfish-19-single.js`](../engine/voll/stockfish-19-single.js); Text in [`engine/LICENSE-GPLv3.txt`](../engine/LICENSE-GPLv3.txt). | **Belegt.** Hinweise nennen Stockfish.js / Chess.com und die Stockfish-Mitwirkenden. Aufteilung der vollen WASM: [`engine/voll/parts.json`](../engine/voll/parts.json), [`tools/engine-teilen.mjs`](../tools/engine-teilen.mjs). |
| npm-Paket `stockfish` für Werkzeuge | Version `19.0.2` in [`package.json`](../package.json); GPLv3 laut README für Stockfish.js. | **Angegeben.** Keine versionierte npm-Lockdatei oder separate Paketlizenz in der geprüften Dateiliste. Die Paketdeklaration belegt nicht die aktuell installierte Fassung. |
| Nativer Stockfish für Werkzeuge | GPL-3.0 laut [`PLAN.md`, Abschnitt 8](vision-2500/PLAN.md#8-quellen-und-bausteine); [`tools/engine-bauen.sh`](../tools/engine-bauen.sh) nennt das offizielle Stockfish-Repository und standardmäßig `sf_19`. | **Angegeben.** Lokales Programm nicht geprüft. Das Bauskript erlaubt andere Revisionen; es belegt nicht den Stand eines vorhandenen Builds. |

Zur Weitergabe der Engine bleibt **offen**, wo der zur konkreten ausgelieferten JS-/WASM-Fassung gehörende vollständige
Quellstand einschließlich Netzen und Bauanleitung bereitgestellt wird. Die GPLv3 beschreibt den zugehörigen Quelltext
in Abschnitt 1 und die Weitergabe von Objektcode in Abschnitt 6. Repository-Verweise und das native Bauskript sind
vorhanden; eine vollständige Zuordnung aller ausgelieferten Artefakte wird damit hier nicht bestätigt.

## Daten und daraus erzeugte Dateien

| Quelle / Verwendung | Lizenz und Fundstelle | Stand / noch zu klären |
|---|---|---|
| Lichess-Partiedatenbank → `human.json`, `traps.json` | CC0 laut README und [`PLAN.md`, Abschnitt 8](vision-2500/PLAN.md#8-quellen-und-bausteine). [`tools/human.py`, Dateikopf](../tools/human.py) benennt den verwendeten Monatsdump und die Herstellung. | **Angegeben.** Nur Statistik, keine Roh-PGNs geprüft. Der Lizenz-/Freigabetext des Dumps fehlt im Repository. |
| Lichess-Aufgabendatenbank → `puzzles.json`, `tools/filme-aufgaben.json`, `kinder/aufgaben.json` | CC0 laut [`tools/puzzles.py`, Dateikopf](../tools/puzzles.py), [`tools/filme.mjs`, Quellen und `taktik()`](../tools/filme.mjs), [`tools/kinder-aufgaben.mjs`, Dateikopf](../tools/kinder-aufgaben.mjs) und README. | **Angegeben.** Die Filmfunktion erzeugt auch eine Quellenzeile. Vollständiger CC0-Text fehlt. Künftige Übungs-/Prüfdateien sollen laut PLAN aus derselben Quelle entstehen; sie werden damit nicht als bereits vorhanden bestätigt. |
| Lichess chess-openings → `openings.json`, deutsche Eröffnungsnamen | CC0 laut [`tools/openings.mjs`, Dateikopf](../tools/openings.mjs) und README. | **Angegeben.** Das Werkzeug ergänzt deutsche Namen. Upstream-Stand und vollständiger CC0-Text sind in diesen Nachweisen nicht festgehalten. |
| Lichess-Broadcast-Archive → Teile von `elite.json` | CC BY-SA 4.0, Namensnennung **lichess.org**, laut [`tools/elite.py`, Quellen im Dateikopf](../tools/elite.py), [`docs/forschung/grossmeister.md`, Quellentabelle](forschung/grossmeister.md) und PLAN. | **Angegeben.** Die App enthält einen entsprechenden Quellenhinweis (`app.js`, Quellenabsatz). Vollständiger Lizenztext fehlt; Umgang mit Weitergabe der daraus berechneten Statistik und deren Kennzeichnung bleibt **offen**. Die CC0-Angabe anderer Lichess-Daten gilt nicht pauschal für Broadcasts. |
| Lichess Elite Database, aus Lichess-Partien gefiltert → Teile von `elite.json` | CC0 laut `tools/elite.py`, Quellenabschnitt, und `docs/forschung/grossmeister.md`, Quellentabelle. | **Angegeben.** Eigenständige Quelle neben Broadcasts, kein vollständiger Lizenztext im Repository. |
| Öffentliche Lichess-Kontopartien für die Meisterstatistik → Teile von `elite.json` | CC0 laut `tools/elite.py`, Quellenabschnitt, und `docs/forschung/grossmeister.md`. | **Angegeben.** Das Werkzeug mischt diese Zählungen mit Broadcast-Zählungen; getrennte Herkunft beim Weiterverwenden beachten. Keine Kontowerte werden in dieses Verzeichnis übernommen. |
| FIDE-Top-100-Liste zum Abgleich der Meisterstatistik | [`tools/elite.py`, `stage_laden()`](../tools/elite.py) ruft die Rangliste ab und gleicht IDs bzw. Namen ab. | **Offen.** Kein Lizenzhinweis für diese Liste gefunden. Die CC0-/CC-BY-SA-Angaben der Partiedaten belegen keine FIDE-Lizenz. |
| PGN Mentor, Meisterzählung für den Kapitelbaum → `kapitel/vorstoss.json` | [`tools/kapitel-baum.mjs`, Dateikopf und Eingaben](../tools/kapitel-baum.mjs) nennt PGN Mentor für die Meisterzüge; [`docs/kapitel.md`, „Neues Kapitel“](kapitel.md) beschreibt die Herstellung der Meisterzählung. | **Offen.** Kein Lizenztext, kein konkretes Quellarchiv und keine belastbare Versionszuordnung im geprüften Werkzeug. Rohdaten blieben ungeöffnet. Die Herkunft darf nicht durch die Lizenz von `human.json` ersetzt werden. |
| Lichess-Tablebase, Prüfung von Endspielstellungen | [`endspiele.js`, Dateikopf](../endspiele.js), [`tests/e2.test.mjs`, Dateikopf](../tests/e2.test.mjs) und [`lanes/status/e2.md`, Prüfbelege](../lanes/status/e2.md) dokumentieren die Verwendung; PLAN führt die Lizenz als zu klären. | **Offen.** Lizenz der Dienstantworten, zugrunde liegenden Tabellen und Dienstsoftware sind in den Nachweisen nicht getrennt geklärt. Keine Tablebase-Dateien wurden geprüft. |
| Stockfish-Bewertungen → `book.json`, `folgen-wert.json`, `tools/filme-wert.json`, Teile der Varianten-/Kapiteldateien | Herstellung in [`tools/precompute.mjs`](../tools/precompute.mjs), [`tools/folgen-wert.mjs`](../tools/folgen-wert.mjs), `tools/kapitel-baum.mjs`, [`tools/kapitel-folgen.mjs`](../tools/kapitel-folgen.mjs) und [`tools/varianten.py`](../tools/varianten.py); Engine-Lizenz siehe oben. | Berechnete Projektdateien. GPLv3 Abschnitt 2 knüpft die Lizenz von Ausgaben an deren Inhalt; aus der bloßen Verwendung der Engine wird hier keine separate Datenlizenz behauptet. Fremde Eingaben behalten ihren jeweiligen Klärungsbedarf. |
| Zusammengesetzte Repertoire-/Variantenbäume → `linien.json`, `repertoire.json`, `varianten.json` | [`tools/linien.py`, Aufbau](../tools/linien.py), [`tools/repertoire.py`, Aufbau](../tools/repertoire.py), `tools/varianten.py`: Projektlektionen, Menschen-/Meisterstatistik, Eröffnungsnamen und Stockfish. | **Offen** hinsichtlich einer einheitlichen Weitergabelizenz der Mischung. Besonders Broadcast-Anteile aus `elite.json` gesondert berücksichtigen. |
| Folgen, Lektionen, Kapitel und Filmdrehbücher einschließlich Musterpartien | Projektdateien `lessons/*.js`, `folgen.js`, `kapitel/vorstoss.js`, [`tools/filme-london.mjs`](../tools/filme-london.mjs), [`tools/filme-caro.mjs`](../tools/filme-caro.mjs); Projektdeklaration siehe oben. | Eigene Texte unter Projektdeklaration. Für übernommene konkrete Meisterpartien ist nicht durchgehend ein Archiv mit Lizenz pro Partie zugeordnet: **offen**. Die pauschale Quellenbeschreibung in `tools/filme.mjs` genügt dafür nicht. |
| Eigene importierte Partien und persönliches Profil | `lichess.js`, `partien.js`, `profil.js`, [`tools/meine.py`](../tools/meine.py); Datenschutzregeln in `AGENTS.md`. | Lokale Nutzerdaten, keine allgemeine Freigabe zur Veröffentlichung. Private Inhalte und verschlüsselter Plan sind kein Teil dieser Prüfung. |

TWIC wird laut `tools/elite.py`, Quellenabschnitt, wegen seiner dort wiedergegebenen Beschränkung bewusst nicht
verwendet. Es ist damit keine weitere freigegebene Quelle dieses Verzeichnisses.

## Modelle und Lernverfahren

| Modell / Verfahren | Verwendung und Nachweis | Lizenzstand |
|---|---|---|
| Stockfish-NNUE, kleine Browser-Engine | Kopf von `engine/stockfish-19-lite-single.js`: Netze von Chris Bao (sscg13), Referenz `nn-61e7af4bb97d`. | Engine als GPLv3 **belegt**, separate Herkunfts-/Lizenzunterlagen dieses Netzes **offen**. Die Kopfzeile allein ist kein vollständiger Netz-Lizenztext. |
| Stockfish-NNUE, volle Browser-Engine | README, Abschnitt Engine; volle JS-/WASM-Dateien und `engine/voll/parts.json`. | GPLv3 für Engine **belegt**. Netzkennung, konkrete Netzfassung und gesonderter Lizenznachweis für das große Netz in den geprüften Nachweisen **offen**. |
| `Qwen/Qwen3-TTS-12Hz-1.7B-Base` | [`tools/tts/qwen_worker.py`, Modellaufruf](../tools/tts/qwen_worker.py) und [`tools/tts/stimmprobe.py`, `klon()`](../tools/tts/stimmprobe.py): Herstellung der Stimme, keine Modellaufrufe der App. | Apache 2.0 für Qwen3-TTS laut README **angegeben**. Lizenztext und Zuordnung zur konkreten Gewichtsrevision fehlen: **offen**. |
| `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign` | `tools/tts/stimmprobe.py`, `ref()`: synthetische Stimmreferenzen. | Dieselbe allgemeine Qwen3-TTS-Angabe im README; keine separate Modellkarte oder Gewichtsrevision im Repository: **offen**. |
| Whisper large-v3, konkret `Systran/faster-whisper-large-v3` | [`tools/tts/pruefen.py`, `main()`](../tools/tts/pruefen.py), [`tools/tts/serie.py`, Whisper-Aufrufe](../tools/tts/serie.py): Aussprachekontrolle. | **Offen.** Modell-ID belegt, Lizenz von Originalmodell und konvertierten Gewichten nicht dokumentiert. Nicht mit der Bibliothek `faster-whisper` gleichsetzen. |
| FSRS-artiger eigener Zeitplan | [`docs/lernen.md`, Zeitplan](lernen.md), `lernen.js`, Abschnitt „Zeitplan“: an FSRS 4 angelehnte Formel mit Rundwerten; echte FSRS-Bibliothek als spätere Austauschmöglichkeit beschrieben. | Eigene Implementierung unter Projektdeklaration; Herkunfts-/Lizenznachweis etwa übernommener Implementierungsteile oder Parameter **offen**. Keine eingebundene externe FSRS-Bibliothek belegt. |
| Maia, Maia-2; gegebenenfalls spätere FSRS-Bibliothek | [`PLAN.md`, Abschnitt 8](vision-2500/PLAN.md#8-quellen-und-bausteine), [`docs/forschung/paedagogik.md`, F11](forschung/paedagogik.md). | **Geplant, offen.** Keine konkrete Version, Gewichtsrevision oder deren Lizenz im Repository belegt. Vor einer Übernahme getrennt dokumentieren. |

## Weitere Herstellungswerkzeuge und Bibliotheken

Diese Abhängigkeiten sind in den Werkzeugen nachgewiesen. Sie werden dadurch nicht als mitgelieferte Browserpakete
oder als vollständig erfasste transitive Abhängigkeiten bezeichnet. Für Python liegt keine versionierte
Abhängigkeits-/Lockdatei vor; die Importnamen belegen weder installierte Versionen noch deren vollständigen Umfang.

| Bestandteil | Fundstelle / Zweck | Lizenzstand im Repository |
|---|---|---|
| python-chess, Import `chess` einschließlich `chess.pgn` | `tools/human.py`, `tools/elite.py`, `tools/linien.py`, `tools/repertoire.py`, `tools/varianten.py`, `tools/meine.py` | GPL-3.0 laut PLAN Abschnitt 8 **angegeben**; Paketlizenz und Fassung fehlen. |
| `zstandard` | `tools/puzzles.py`, `tools/elite.py`: entpackt Quelldaten | **Offen**, Import belegt; Lizenztext und Fassung fehlen. |
| `qwen_tts` | `tools/tts/qwen_worker.py`, `tools/tts/stimmprobe.py` | Allgemeine Apache-2.0-Angabe für Qwen3-TTS im README; Zuordnung zum Python-Paket, Fassung und Lizenztext **offen**. |
| PyTorch (`torch`) | Dieselben TTS-Werkzeuge | **Offen**, Import belegt; Lizenztext und Fassung fehlen. |
| NumPy (`numpy`) | `tools/tts/qwen_worker.py`, `tools/tts/stimmprobe.py` | **Offen**, Import belegt; Lizenztext und Fassung fehlen. |
| `faster-whisper` | `tools/tts/pruefen.py`, `tools/tts/serie.py` | **Offen**, Import belegt; Bibliothekslizenz und Fassung fehlen. Modell separat oben erfasst. |
| SoundFile (`soundfile`) | `tools/tts/stimmprobe.py`, `lies()` | **Offen**, Import belegt; Bibliothek und native Abhängigkeiten nicht dokumentiert. |
| librosa | `tools/tts/stimmprobe.py`, `f0()` | **Offen**, Import belegt; Lizenztext und Fassung fehlen. |
| ffmpeg, AAC-Kodierer, optional `libmp3lame` beim Stimmprobenexport | `tools/tts/serie.py`, `tools/tts/stimmprobe.py`, [`tools/film.mjs`](../tools/film.mjs) | **Offen**. Kein Nachweis zu Fassung, Bauoptionen oder eingebundenen Codecs. Deshalb keine pauschale LGPL-/GPL-Zuordnung für das verwendete Programm. |
| Chrome / Chromium | `tools/film.mjs`, Browserauswahl für das Rendern | **Offen**, alternative ausführbare Programme genannt; keine konkrete Distribution mit Lizenzunterlagen belegt. |
| Node.js, Python, Shell und native Bauwerkzeuge (Git, Make, GCC) | `package.json`, Werkzeugdateien, `tools/engine-bauen.sh` | Ausführungs-/Bauumgebung, keine App-Bibliotheken. Lizenzunterlagen der konkret eingesetzten Distributionen **offen**. |

Browser- und Node-Standardmodule sind keine zusätzlichen npm-Pakete. Weitere transitive Python-, Codec- oder
Modellabhängigkeiten lassen sich aus diesen Dateien nicht vollständig bestimmen. Vor Bündelung einer
Herstellungsumgebung ist deren tatsächlich installierter Stand zusätzlich zu erfassen.

## Figuren, Symbole und Stimme

| Material | Nachweis | Lizenzstand |
|---|---|---|
| Zwölf SVG-Schachfiguren in `pieces/` | README nennt Colin M. L. Burnett und GPLv2+. Die SVG-Dateien tragen keinen eigenen Lizenzblock. | **Angegeben:** GPL-2.0-or-later. Originalquelle, Änderungsvermerk und gesonderter GPLv2-Text fehlen; konkrete Herkunft der bearbeiteten SVG-Fassung **offen**. |
| App-Symbol `icon.svg`, `icon-192.png`, `icon-512.png`, `icon.ico`; UI-Symbole `icons/*.svg`; Dokumentationsgrafiken | Versionierte Grafikdateien; kein separater Quellen-/Lizenznachweis im geprüften Bestand. | Projektdeklaration vorhanden. Eigene Urheberschaft oder übernommene Formen daraus nicht sicher ableitbar: **offen**, besonders bei aus Figuren abgeleiteten Symbolen. |
| Trainerstimme B, Referenzaufnahme und fertige Sprachclips | `AGENTS.md`, „Eine Stimme, ein Skript“; `tools/tts/stimmprobe.py`, `tools/tts/qwen_worker.py`, `tools/tts/serie.py`; Paketbildung in [`tools/pakete.mjs`](../tools/pakete.mjs). | Synthetische Herstellung dokumentiert. **Offen:** ausdrückliche Weitergabelizenz der fertigen Clips und nachvollziehbare Rechte-/Herkunftszuordnung der tatsächlich verwendeten Referenz. Die Apache-Angabe zum Modell erteilt für sich keine belegte Clip-Freigabe. |

Audioinhalte und lokale Referenzdateien blieben ungeöffnet. Die Programme beschreiben die Erzeugung synthetischer
Referenzen; daraus folgt keine Bestätigung, welche Referenz bei einem konkreten ausgelieferten Clip benutzt wurde.
Persönliche Plan- und Profiltexte werden laut Projektregeln nicht öffentlich vertont.

## Noch fehlende Nachweise

Für eine spätere Klärung genügen Aussagen wie „frei verfügbar“ oder die Projektlizenz allein nicht. Zu jedem offenen
Eintrag fehlen je nach Material die konkrete Quellfassung, der zugehörige Lizenz-/Hinweistext, erforderliche
Namensnennungen und die Zuordnung zum daraus erzeugten Artefakt. Diese Unterlagen sind besonders für Broadcast-Mischdaten,
PGN-Mentor-Zählungen, Tablebase-Antworten, Modellgewichte, Stimmreferenzen und fertige Clips nachzutragen.

Dieses Verzeichnis dokumentiert den vorhandenen Nachweisstand. Es erklärt offene Materialien nicht für freigegeben
und verändert weder bestehende Lizenzen noch die Dateien der anderen Spuren.
