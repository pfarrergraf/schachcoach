# Datenschutz: Fundliste für OS.1

Stand: 27.12.2026. Grundlage: Arbeitsbaum zu Commit `96be219f9b5ff7848caacf0356f594f36cb9e409`, vor dieser Dokumentationsänderung.
Die Tabelle nennt Fundstellen und Arten von Angaben, keine persönlichen Werte. Alle Maßnahmen sind Vorschläge.
Bestehende Dateien wurden dafür weder bereinigt noch gelöscht. Die Entscheidung über persönliche Angaben trifft
nur der Eigentümer (PLAN.md, Abschnitt 10, Punkt 1).

## Umfang und Grenzen

Die Bestandsaufnahme zählt alle 477 versionierten Dateien aus `git ls-files -z`:

- 181 lesbare UTF-8-Textdateien wurden vollständig nach Mustern durchsucht. Auffällige Stellen wurden im Zusammenhang
  eingeordnet. Gesucht wurde nach Personenbezügen, Konten, Kontaktangaben, Benutzerpfaden, persönlichen
  Trainingsangaben, PGN-Metadaten, Zugangsdatenmustern und Verweisen auf privaten Speicher.
- 10 Binärdateien wurden nur auf erkennbare Zeichenfolgen für Personenbezüge, Benutzerpfade und Kontaktangaben geprüft.
  Das ersetzt weder eine vollständige Metadatenprüfung noch eine Sichtprüfung der Bilder.
- 286 versionierte Dateien liegen in gesperrten Bereichen und wurden weder geöffnet noch inhaltlich geprüft.
  Die Sperren gelten für `.env`, `.env.*`, `.cache/`, `_scratch/`, `audio/` und `plan.bin`.
  Die Anzahl stammt nur aus der Pfadliste. Daraus folgt keine Aussage über deren Inhalt.

Die vollständige Liste der 191 zugänglichen Dateien steht unten. Die Prüfung umfasst den aktuellen Dateistand,
keine früheren Commits, entfernten Dateien, unversionierten Dateien oder externen Dienste. Es gab keinen Netzabruf,
keinen Zugriff auf Browserdaten und keine Entschlüsselung. Mustersuche beweist nicht, dass keine unbekannten Namen,
freien Diagnosetexte oder anders aufgebauten Zugangsdaten vorhanden sind. Dieser Bericht ist keine Freigabe zur
Veröffentlichung. Die gesperrten Bereiche und die Historie bleiben als Prüflücke beim Integrator/Eigentümer.

## Persönliche Angaben und Zuordnung zum Projekt

„Neutral fassen“ bedeutet: den fachlichen Inhalt erhalten und die Zuordnung zu einer bestimmten Person herausnehmen.
„Entfernen“ meint nur die betreffende Angabe, nicht die ganze Datei.

| Kennung | Fundstelle im geprüften Stand | Art der Angabe | Vorschlag und Grund |
|---|---|---|---|
| OS-D01 | `tools/meine.py:1090` | Persönliches Spielerkonto als Rückfallwert eines Kommandozeilenarguments | **Entfernen.** Konto ausdrücklich als Argument oder Umgebungswert verlangen; so verarbeitet ein fremder Aufruf nicht versehentlich das Konto des Eigentümers. |
| OS-D02 | `docs/forschung/paedagogik.md:5,13` | Mehrere konkrete Wertungen, Lebenssituation und eine daraus abgeleitete persönliche Einschätzung | **Neutral fassen.** Als allgemeine Zielgruppe und hypothetisches Trainingsbeispiel formulieren; konkrete Wertungen und individuelle Schlussfolgerung entfernen. |
| OS-D03 | `docs/forschung/eroeffnung-auswendig.md:3,7,22` | Konkrete Ausgangswertung, persönliche Empfehlung und namentliche Zuordnung eines Eröffnungssystems | **Neutral fassen.** Allgemeine Zielgruppe, sachliche Systembeschreibung und Empfehlung ohne Namensbezug verwenden. |
| OS-D04 | `AGENTS.md:3`; `README.md:5`; `HANDOFF.md:9-10` | Ausgangsstärke und Trainingsziel im Zusammenhang mit dem Projekteigentümer | **Neutral fassen.** Als Zielgruppe und Produktziel beschreiben; nicht als tatsächliche persönliche Wertung. |
| OS-D05 | `AGENTS.md:4,28,78-79,86`; `HANDOFF.md:13,17,62-64`; `handoff/lanes/BEISPIEL.json:6` | Vorname, datierte Entscheidungen, Freigaben und persönlich adressierte Arbeitsaufträge | **Neutral fassen.** Rollenbezeichnungen wie „Eigentümer“ und „Integrator“ verwenden; die Regeln und Freigabevorbehalte beibehalten. |
| OS-D06 | `TASKS.md:28,43,45,59,62,65,79,81,104,136,139,145,153-154`; `lanes/status/o3.md:1` | Name, persönliches Repertoire, Lernwünsche und Versand-/Freigabevermerke | **Neutral fassen.** Sachliche Ziele, technische Aufgaben und Freigabestatus erhalten, persönliche Zuordnungen entfernen. Änderungen an TASKS.md außerhalb eigener Häkchen macht ausschließlich der Integrator. |
| OS-D07 | `lernen.js:18`; `docs/lernen.md:51,88`; `docs/kette.md:57`; `tests/einbau.test.mjs:6,22`; `tests/kette.test.mjs:67,80`; `tests/lernen-sim.test.mjs:40`; `tests/lernen.test.mjs:69-71` | Vorname in einer exportierten Repertoire-Konstante und ihren Verwendungen | **Neutral fassen.** Export, Import, Tests und Dokumentation gemeinsam rollenbezogen benennen; keine isolierte Umbenennung. |
| OS-D08 | `app.js:443`; `docs/baum.md:71`; `tests/e2.test.mjs:93`; `tests/o3.test.mjs:4`; `tests/repertoire.test.mjs:63` | Personenbezogene Lernwünsche in Kommentar, Dokumentation und Testtext | **Neutral fassen.** Verhalten und fachliche Anforderung beschreiben, ohne den Namen zu nennen. |
| OS-D09 | `README.md:7`; `AGENTS.md:4,63`; `HANDOFF.md:9-10`; `app.js:570`; `lichess.js:3` | Öffentliches Projektkonto in Projektadresse, Repository-Verweis und OAuth-Client-ID | **Stehen lassen.** Technische Projektzuordnung und Rückkehradresse sind für den bestehenden Betrieb nötig. Das verknüpft das Projekt öffentlich mit einem Konto und braucht die bewusste Entscheidung des Eigentümers. Keine Adresse einzeln ändern. |
| OS-D10 | `docs/vision-2500/PLAN.md:28,278-279` | Verweis auf bereits gefundene persönliche Angaben und die ausstehende Entscheidung | **Stehen lassen.** Benennt die offene Prüfung ohne die persönlichen Werte zu wiederholen; nach Entscheidung sachlich aktualisieren. |

## Privater Datenfluss: Code ist keine gespeicherte Personendatei

Die folgenden Stellen enthalten Verarbeitungslogik oder Regeln. Ein Feldname oder ein Speicherzugriff ist kein
Nachweis, dass an dieser Stelle echte Zugangsdaten oder Partien eingecheckt sind.

| Kennung | Fundstelle | Einordnung | Vorschlag |
|---|---|---|---|
| OS-D11 | `lichess.js:4,11,18,22-25,29-30,38-39` | OAuth-Zustand, Kontoname und Zugriffstoken werden zur Laufzeit im Browser verarbeitet. | **Stehen lassen.** Keine gespeicherten Werte, Weiterleitungslinks, Browserexporte oder Anmeldeantworten in Issues, Screenshots und Logs übernehmen. |
| OS-D12 | `partien.js:2,6,44,76,79`; `app.js:280,324,562` | Eigene Partien, Kontoname, importierte PGN und Auswertung werden auf dem Gerät verarbeitet. | **Stehen lassen.** Bei Fehlerberichten synthetische PGN nutzen; echte Partien können Namen, Kennungen und Zeitangaben enthalten. |
| OS-D13 | `app.js:13-14,590-591`; `lernen.js:80-81,224`; `profil.js:2,8-9,20,24-26,43,50-52` | Lokaler Trainingsstand, Profil, Fehler und persönliche Hinweise; Export/Import ist Verarbeitung, keine Anonymisierung. | **Stehen lassen.** Reale Exporte und Übertragungscodes privat halten; für Tests erfundene Daten verwenden. |
| OS-D14 | `plan.js:1,6-10`; `tools/plan.mjs:1,6`; `AGENTS.md:52`; `docs/zusammenfuehrung-cloud.md:13,28` | Planlink, lokaler Schlüssel und entschlüsselter Plan sind vorgesehen. Die verschlüsselte Datei selbst wurde nicht geöffnet. | **Stehen lassen.** Schlüssel, vollständige Planlinks und Klartext nicht veröffentlichen; der vorhandene Code ist kein Beleg für die Unbedenklichkeit der gesperrten Datei. |
| OS-D15 | `tools/meine.py:16-17,38-42,77-83,102-114,152-163,274-275,1035-1081`; `HANDOFF.md:23,63-64`; `README.md:41-42` | Werkzeug liest private Anmeldedaten und erzeugt Partiedaten, Profil, Bericht und Übertragungsdateien außerhalb der öffentlichen Daten. | **Stehen lassen.** Dokumentierte Trennung beibehalten; erzeugte Daten nicht als vermeintlich harmlose Testdateien einchecken. |
| OS-D16 | `tools/elite.py:165-184,274-284,319-321` | Verarbeitung öffentlicher Spielerprofile und PGN-Kopfdaten in einem Datenwerkzeug. | **Stehen lassen.** Verarbeitungscode ist kein Fund privater Eigentümerdaten. Einzelne öffentliche Partien und Profile bleiben einer Person zuordenbar; Rohdaten nicht zusätzlich veröffentlichen. |
| OS-D17 | `.lanes/config.toml:16`; `.gitignore:1-6`; `AGENTS.md:52,67,92-93` | Verbote, Ausschlüsse und Hinweise auf nicht öffentliche Pläne, Konten und Stimmvorlagen. | **Stehen lassen.** Schutzregeln sind nötig; sie belegen nicht, dass alle früheren Commits oder gesperrten Dateien frei von persönlichen Angaben sind. |

## Eingeordnete Treffer und offene Binärprüfung

| Kennung | Fundstelle | Einordnung | Vorschlag |
|---|---|---|---|
| OS-D18 | `LICENSE-chess.js.txt:1`; `chess.js:1237` | Kontakt-/Autorenangabe im Fremdcode und seinem Lizenznachweis. | **Stehen lassen.** Herkunftsnachweis erhalten; nicht als private Kontaktadresse des Eigentümers behandeln. |
| OS-D19 | `engine/stockfish-19-lite-single.js:12`; `engine/voll/stockfish-19-single.js:9` | Generischer Benutzerpfad der eingebetteten Laufzeit, kein individueller WSL-Benutzerpfad. | **Stehen lassen.** Kein persönlicher Pfad nachgewiesen; Fremdcode nicht wegen dieses Mustertreffers verändern. |
| OS-D20 | `openings.json:1`; `docs/forschung/paedagogik.md:195-237`; Quellenlisten in den übrigen Forschungsdateien | Namensähnliche Eröffnungsbezeichnungen, Autoren und öffentliche Quellen. | **Stehen lassen.** Fachliche Namen und Quellen sind keine nachgewiesenen privaten Angaben des Eigentümers. |
| OS-D21 | `docs/forschung/design.md:41,49,111`; `docs/forschung/heute.svg:52`; `repertoire.json:1`; `varianten.json:219,286,328,342`; `lessons/ergaenzung.js:345`; `tools/filme-caro.mjs:97`; `tools/filme-london.mjs:91,95` | Beispielzahlen, Stellungen oder allgemeine Lernansprache treffen die Suchmuster; dadurch ist noch keine echte persönliche Messung belegt. | **Stehen lassen.** Nicht als echte Diagnose oder Leistungsdaten ausgeben; bei späterer Nutzung realer Messwerte erneut prüfen. |
| OS-D22 | `engine/voll/stockfish-19-single.wasm.4`; `engine/voll/stockfish-19-single.wasm.5` | Kurze Bytefolgen passen auf ein Kontaktmuster. Eine tatsächliche Kontaktadresse ist dadurch nicht nachgewiesen. | **Stehen lassen.** Offen: Herkunft/Metadaten der Binärdateien bei Bedarf gesondert prüfen; keine Rohwerte ausgeben. |
| OS-D23 | Alle zehn unten aufgeführten Binärdateien | Keine Personennamen oder individuellen Benutzerpfade mit den verwendeten Mustern erkannt; Bildinhalt, versteckte Metadaten und beliebige Binärkodierungen sind nicht vollständig geprüft. | **Stehen lassen.** Für eine Veröffentlichungsfreigabe gesonderte Prüfung durch den Integrator vorsehen. |

## Reihenfolge für die Entscheidung

1. Zuerst Kontovorgabe (OS-D01) und individuelle Wertungen/Einschätzungen (OS-D02 bis OS-D04) entscheiden.
2. Danach Namen und persönliche Repertoire-Zuordnungen neutralisieren (OS-D05 bis OS-D08), falls freigegeben.
3. Projektadressen (OS-D09) bewusst bestätigen; Schutzregeln und Herkunftsnachweise erhalten.
4. Gesperrte Bereiche, Binärinhalte und Historie gesondert prüfen lassen. Eine spätere Bereinigung des aktuellen
   Stands entfernt Angaben nicht aus früheren Commits; solche Eingriffe sind hier weder untersucht noch beauftragt.

Diese Runde liefert nur die Fundliste. Es gibt keine Änderung an Kontovorgaben, Texten, Exporten, Lizenzen oder
Anmeldelogik. OS.2 bis OS.5 können unabhängig von der Entscheidung weitergehen.

## Prüfinventar

Alle folgenden Dateien wurden aus der versionierten Pfadliste erfasst. „Text“ bezeichnet die oben beschriebene
Mustersuche über den gesamten Dateiinhalt; die Einordnung auffälliger Stellen steht in der Fundliste.
„Binär“ bezeichnet ausschließlich die begrenzte Zeichenfolgenprüfung. Das Inventar umfasst nicht diesen neu
angelegten Bericht und die Übergabedateien dieser Runde.

| Datei | Prüfung |
|---|---|
| `.gitattributes` | Text |
| `.gitignore` | Text |
| `.lanes/.gitignore` | Text |
| `.lanes/config.toml` | Text |
| `.nojekyll` | Text |
| `AGENTS.md` | Text |
| `CLAUDE.md` | Text |
| `HANDOFF.md` | Text |
| `LICENSE` | Text |
| `LICENSE-chess.js.txt` | Text |
| `README.md` | Text |
| `TASKS.md` | Text |
| `app.js` | Text |
| `baum.js` | Text |
| `board.js` | Text |
| `book.json` | Text |
| `chess.js` | Text |
| `coach.js` | Text |
| `docs/baum.md` | Text |
| `docs/forschung/design.md` | Text |
| `docs/forschung/einstellungen-stimme.svg` | Text |
| `docs/forschung/eroeffnung-auswendig.md` | Text |
| `docs/forschung/grossmeister.md` | Text |
| `docs/forschung/heute.svg` | Text |
| `docs/forschung/kommentare-fallen.md` | Text |
| `docs/forschung/lehrplan.md` | Text |
| `docs/forschung/lektion-ende.svg` | Text |
| `docs/forschung/paedagogik.md` | Text |
| `docs/kapitel.md` | Text |
| `docs/kette.md` | Text |
| `docs/lernen.md` | Text |
| `docs/vision-2500/AUFTRAG.md` | Text |
| `docs/vision-2500/PLAN.md` | Text |
| `docs/zusammenfuehrung-cloud.md` | Text |
| `elite.json` | Text |
| `endspiele.js` | Text |
| `engine.js` | Text |
| `engine/LICENSE-GPLv3.txt` | Text |
| `engine/stockfish-19-lite-single.js` | Text |
| `engine/stockfish-19-lite-single.wasm` | Binär |
| `engine/voll/parts.json` | Text |
| `engine/voll/stockfish-19-single.js` | Text |
| `engine/voll/stockfish-19-single.wasm.0` | Binär |
| `engine/voll/stockfish-19-single.wasm.1` | Binär |
| `engine/voll/stockfish-19-single.wasm.2` | Binär |
| `engine/voll/stockfish-19-single.wasm.3` | Binär |
| `engine/voll/stockfish-19-single.wasm.4` | Binär |
| `engine/voll/stockfish-19-single.wasm.5` | Binär |
| `explain.js` | Text |
| `folgen-wert.json` | Text |
| `folgen.js` | Text |
| `handoff/answers/o1.md` | Text |
| `handoff/lanes/BEISPIEL.json` | Text |
| `human.json` | Text |
| `icon-192.png` | Binär |
| `icon-512.png` | Binär |
| `icon.ico` | Binär |
| `icon.svg` | Text |
| `icons/chart.svg` | Text |
| `icons/check.svg` | Text |
| `icons/chevron-left.svg` | Text |
| `icons/chevron-right.svg` | Text |
| `icons/game.svg` | Text |
| `icons/gear.svg` | Text |
| `icons/openings.svg` | Text |
| `icons/progress.svg` | Text |
| `icons/speaker-off.svg` | Text |
| `icons/speaker.svg` | Text |
| `icons/tactics.svg` | Text |
| `icons/tick.svg` | Text |
| `icons/training.svg` | Text |
| `icons/warning.svg` | Text |
| `icons/x.svg` | Text |
| `index.html` | Text |
| `kapitel.js` | Text |
| `kapitel/vorstoss-folgen.json` | Text |
| `kapitel/vorstoss.js` | Text |
| `kapitel/vorstoss.json` | Text |
| `kette.js` | Text |
| `lanes/status/e2.md` | Text |
| `lanes/status/o1.md` | Text |
| `lanes/status/o2.md` | Text |
| `lanes/status/o3.md` | Text |
| `lernen.js` | Text |
| `lessons.js` | Text |
| `lessons/ANLEITUNG.md` | Text |
| `lessons/basis.js` | Text |
| `lessons/d4-schwarz.js` | Text |
| `lessons/ergaenzung.js` | Text |
| `lessons/london.js` | Text |
| `lessons/offen.js` | Text |
| `lessons/plaene-drachen.js` | Text |
| `lessons/plaene-italienisch.js` | Text |
| `lessons/plaene-koenigsindisch.js` | Text |
| `lessons/plaene-london.js` | Text |
| `lessons/sizi-drachen.js` | Text |
| `lessons/sizi-klassisch.js` | Text |
| `lessons/weiss-e4.js` | Text |
| `lichess.js` | Text |
| `linien.json` | Text |
| `manifest.webmanifest` | Text |
| `matt.js` | Text |
| `meine.js` | Text |
| `muster.js` | Text |
| `openings.json` | Text |
| `package.json` | Text |
| `partien.js` | Text |
| `pieces/bB.svg` | Text |
| `pieces/bK.svg` | Text |
| `pieces/bN.svg` | Text |
| `pieces/bP.svg` | Text |
| `pieces/bQ.svg` | Text |
| `pieces/bR.svg` | Text |
| `pieces/wB.svg` | Text |
| `pieces/wK.svg` | Text |
| `pieces/wN.svg` | Text |
| `pieces/wP.svg` | Text |
| `pieces/wQ.svg` | Text |
| `pieces/wR.svg` | Text |
| `plan.js` | Text |
| `profil.js` | Text |
| `puzzles.json` | Text |
| `repertoire.json` | Text |
| `saetze.js` | Text |
| `style.css` | Text |
| `sw.js` | Text |
| `tests/baum.test.mjs` | Text |
| `tests/data.test.mjs` | Text |
| `tests/e2.test.mjs` | Text |
| `tests/einbau.test.mjs` | Text |
| `tests/elite.test.mjs` | Text |
| `tests/engine.test.mjs` | Text |
| `tests/explain.test.mjs` | Text |
| `tests/filme.test.mjs` | Text |
| `tests/folgen.test.mjs` | Text |
| `tests/kapitel.test.mjs` | Text |
| `tests/kette.test.mjs` | Text |
| `tests/lernen-daten.mjs` | Text |
| `tests/lernen-sim.test.mjs` | Text |
| `tests/lernen.test.mjs` | Text |
| `tests/linien.test.mjs` | Text |
| `tests/muster.test.mjs` | Text |
| `tests/o1.test.mjs` | Text |
| `tests/o2.test.mjs` | Text |
| `tests/o3.test.mjs` | Text |
| `tests/pakete.test.mjs` | Text |
| `tests/profil.test.mjs` | Text |
| `tests/repertoire.test.mjs` | Text |
| `tests/varianten.test.mjs` | Text |
| `tests/voice.test.mjs` | Text |
| `tools/ask.mjs` | Text |
| `tools/check.mjs` | Text |
| `tools/elite.py` | Text |
| `tools/engine-bauen.sh` | Text |
| `tools/engine-teilen.mjs` | Text |
| `tools/engine.mjs` | Text |
| `tools/film-liste.mjs` | Text |
| `tools/film.html` | Text |
| `tools/film.mjs` | Text |
| `tools/filme-aufgaben.json` | Text |
| `tools/filme-caro.mjs` | Text |
| `tools/filme-london.mjs` | Text |
| `tools/filme-wert.json` | Text |
| `tools/filme.mjs` | Text |
| `tools/folgen-wert.mjs` | Text |
| `tools/human.py` | Text |
| `tools/kapitel-baum.mjs` | Text |
| `tools/kapitel-folgen.mjs` | Text |
| `tools/linien-fragen.json` | Text |
| `tools/linien-lek.mjs` | Text |
| `tools/linien.py` | Text |
| `tools/meine.py` | Text |
| `tools/openings.mjs` | Text |
| `tools/paket.sh` | Text |
| `tools/pakete.mjs` | Text |
| `tools/plan.mjs` | Text |
| `tools/precompute.mjs` | Text |
| `tools/puzzles.py` | Text |
| `tools/repertoire-notizen.json` | Text |
| `tools/repertoire.py` | Text |
| `tools/stimme.mjs` | Text |
| `tools/tts/pruefen.py` | Text |
| `tools/tts/qwen_worker.py` | Text |
| `tools/tts/serie.py` | Text |
| `tools/tts/stimmprobe.py` | Text |
| `tools/tts/texte.py` | Text |
| `tools/varianten.py` | Text |
| `traps.json` | Text |
| `varianten.js` | Text |
| `varianten.json` | Text |
| `voice.js` | Text |
