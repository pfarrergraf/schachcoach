# Architektur der Browser-App

Stand: 27. Dezember 2026. Diese Übersicht beschreibt alle 25 JavaScript-Dateien direkt in der
Repository-Wurzel. Die Links führen zum jeweiligen Quelltext. Exporte sind vollständig mit ihrem Namen
aufgeführt; gleichnamige Funktionen verschiedener Module sind getrennte Schnittstellen.
Unterverzeichnisse enthalten Lektions- und Kapiteldaten, die Engine sowie Entwicklungswerkzeuge.

## Ablauf und Grenzen

Die App besteht aus direkt geladenen Browsermodulen ohne Build-Schritt. `index.html` startet `app.js`.
Dieses Modul verbindet die Oberfläche mit dem Brett, den Lehrdaten und den Übungsabläufen.
`chess.js` prüft die Schachregeln. `engine.js` lässt Stockfish im Worker rechnen.
Vorberechnete Bewertungen und regelbasierte Erklärungen ersetzen Sprachmodellaufrufe zur Laufzeit.

```mermaid
flowchart TD
  HTML[index.html] --> APP[app.js]
  APP --> BRETT[board.js und chess.js]
  APP --> LEHRE[lernen.js, kette.js, baum.js, kapitel.js]
  APP --> DATEN[Lektionen, Folgen und JSON-Daten]
  APP --> MOTOR[engine.js → Stockfish-Worker]
  APP --> TEXT[explain.js, coach.js, saetze.js, voice.js]
  APP --> PROFIL[profil.js und plan.js]
  APP --> PARTIEN[partien.js → muster.js und meine.js]
  PARTIEN --> LICHESS[lichess.js → Lichess]
  PARTIEN --> MOTOR
  APP --> SW[sw.js → Offline-Caches]
```

Lichess ist die optionale externe Verbindung für Anmeldung und Partieimport. Andere Laufzeitdateien
kommen von der eigenen Herkunft. Es gibt keinen App-Server für Trainingsdaten.
Die folgende Bestandsaufnahme stützt sich ausschließlich auf lokalen Quelltext; sie benötigt keine Live-Aufrufe.

## Speicher im Überblick

„Kein eigener dauerhafter Speicher“ heißt: Das Modul schreibt weder selbst in `localStorage` noch in
IndexedDB oder Cache Storage. Es kann trotzdem übergebene Zustandsobjekte verändern.
Erst der zuständige Aufrufer macht diese Änderungen dauerhaft.

| Ort | Inhalt | Zuständig |
|---|---|---|
| `localStorage` · `schachcoach1` | Einstellungen, bisheriger Fortschritt, unter anderem abgeschlossene Folgen | `app.js` |
| `localStorage` · `schachcoach-lernen` | Karten, Wiederholungen, Messwerte, Ketten-, Baum- und Kapitelstand | `lernen.js`; Änderungen auch durch die Übungsmodule |
| `localStorage` · `sc-profil` | Importiertes PC-Profil | `profil.js` |
| `localStorage` · `sc-lichess`, `sc-lichess-login` | Zugang und vorübergehender Anmeldezustand | `lichess.js` |
| `localStorage` · `sc-plan-key`, `sc-plan` | Planschlüssel und entschlüsselter Plan | `plan.js` |
| `localStorage` · `sc-engine` | Engine-Auswahl | `engine.js` |
| IndexedDB · `sc-partien` | Partien, ausgewertete Stellungen, Importmerker | `partien.js` |
| Cache Storage · `sc-katalog` | Wiederherstellbarer Zugkartenkatalog | `app.js` |
| Cache Storage · `sc-27`, `sc-ton-b`, `sc-engine` | App-Dateien, Sprachpakete, große Engine | `sw.js`, große Engine auch `engine.js` |

Der Fortschrittsexport in `app.js` enthält den bisherigen Stand und den Lernstand als `lz`.
Partiedatenbank, Profil, Plan und Anmeldeschlüssel haben getrennte Speicher und werden dort nicht als
vollständige Sicherung mitgenommen. Ein Browser-Cache ist ebenfalls keine Sicherung des Lernstands.
Schlüssel und persönliche Inhalte werden hier nur über die Namen ihrer Speicherorte beschrieben.

## Module von A bis Z

### [app.js](../app.js)

Aufgabe: Startpunkt der Oberfläche. Verbindet Navigation, Training, Lektionen, Partie, Profil, Plan und
Hintergrundauswertung. Reicht Brett, Sprache, Eingabe und Speichern als Kontext an die Übungsabspieler
weiter.

Exporte: Keine.

Speicher: `localStorage`: `schachcoach1` für Einstellungen und bisherigen Fortschritt; speichert
zusätzlich den Lernstand über `lernen.js`. Cache `sc-katalog` für abgeleitete Zugkarten. Geladene
JSON-Daten und laufende Runden bleiben im Arbeitsspeicher.

### [baum.js](../baum.js)

Aufgabe: Bereitet den Repertoire-Baum auf: Pfade, Anteile, Hinweise, Sparring und Musterstellungen.
Enthält auch die zugehörigen Oberflächenabläufe. Daten kommen aus `repertoire.json` über den Aufrufer.

Exporte: `GEWICHT`, `KIND`, `FARBEN`, `FARBNAME`, `baum`, `zuege`, `positionen`, `eigen`, `folgeText`,
`pfadText`, `statistik`, `optionen`, `anteilText`, `notizen`, `ansicht`, `finde`, `waehle`, `hinweise`,
`sparring`, `bstand`, `sparringVerbuchen`, `baumStatus`, `heuteItems`, `karte`, `registriere`,
`uebergabe`, `musterKarte`, `musterAlle`, `musterZufall`, `musterPruefe`, `baumWahl`, `baumAnsehen`,
`baumSparring`, `musterLauf`.

Speicher: Verändert `stand.baum` sowie über die Übergabefunktionen Lernkarten im übergebenen Lernstand.
Positionsindex und Runden sind flüchtig. Dauerhaftes Speichern übernimmt der Aufrufer über `lernen.js`.

### [board.js](../board.js)

Aufgabe: Zeichnet das SVG-Brett mit Figuren, Pfeilen und Markierungen. Verarbeitet Zeiger, Tastatur und
Umwandlung; `tick` erzeugt den kurzen Zugton.

Exporte: `Board`, `opt`, `tick`.

Speicher: Brettstellung, Auswahl, DOM-Elemente und Audiokontext nur im Arbeitsspeicher; kein eigener
dauerhafter Speicher.

### [chess.js](../chess.js)

Aufgabe: Mitgelieferte Schachregelbibliothek: legale Züge, Stellung, SAN/PGN, Zuggeschichte und
Partieende. Wird von Oberfläche, Logik und Prüfwerkzeugen verwendet.

Exporte: `BISHOP`, `BLACK`, `Chess`, `DEFAULT_POSITION`, `KING`, `KNIGHT`, `Move`, `PAWN`, `QUEEN`,
`ROOK`, `SEVEN_TAG_ROSTER`, `SQUARES`, `WHITE`, `validateFen`, `xoroshiro128`.

Speicher: Stellung und Historie je `Chess`-Instanz im Arbeitsspeicher; kein Browser-Speicher.

### [coach.js](../coach.js)

Aufgabe: Reine Regeln für den Begleitcoach: Repertoire, Material, Endspiel, Planhinweise, kritische
Momente und Rückblick. Liefert Satzschlüssel statt Sprachmodellantworten.

Exporte: `key`, `repertoire`, `pieces`, `endgame`, `planKeys`, `endKeys`, `critical`, `tipKey`,
`summary`.

Speicher: Kein dauerhafter Speicher; verarbeitet die übergebenen Stellungen und Ergebnisse.

### [endspiele.js](../endspiele.js)

Aufgabe: Fester Katalog von Endspielübungen mit Ausgangsstellung, Ziel und Lehrtext.

Exporte: `ENDSPIELE`.

Speicher: Statische Moduldaten; Fortschritt wird außerhalb dieses Moduls verbucht.

### [engine.js](../engine.js)

Aufgabe: Steuert Stockfish im Web Worker. Ordnet Analyseanfragen, meldet freie Vordergrundzeit und lädt
nach Auswahl die große Engine. `motor()` liefert einen eigenen lite-Worker mit `rechne` und `ende` für
parallele Auswertung.

Exporte: `warm`, `engines`, `getEngine`, `loadProgress`, `setEngine`, `quietFor`, `analyse`, `motor`.

Speicher: `localStorage`-Schlüssel `sc-engine` für die Auswahl; Cache `sc-engine` für Manifest und Teile
der großen Engine. Worker, Warteschlange, Abonnenten und zusammengesetzte Blob-Adressen sind flüchtig.

### [explain.js](../explain.js)

Aufgabe: Regelbasierte Zugerklärungen, Motivnamen, Prinzipien, deutsche Notation (`de`) und gesprochene
Schreibweise (`speak`). Wandelt außerdem UCI-Züge und Varianten um.

Exporte: `NAME`, `de`, `speak`, `mv`, `line`, `gain`, `principle`, `THEME`.

Speicher: Kein dauerhafter Speicher. `speak` bestimmt gemeinsam mit `voice.norm` die Zuordnung
vorhandener Sprachclips und muss stabil bleiben.

### [folgen.js](../folgen.js)

Aufgabe: Enthält die Folgen zum Zuschauen und deren Abspieler. Bereitet Stellungen, Texte und die
Bewertungsleiste vor; Bewertungen erhält der Abspieler vom Aufrufer.

Exporte: `FOLGEN`, `bilder`, `texte`, `leiste`, `von`, `zeige`.

Speicher: Folgendaten und Abspielposition im Arbeitsspeicher. Den Abschluss merkt `app.js` in `S.zm`; das
Modul speichert selbst nichts dauerhaft.

### [kapitel.js](../kapitel.js)

Aufgabe: Bereitet Kapitelgraphen auf und steuert Fallenblick, Sparring, Theorie, Vorausschauen,
Prüfstellungen und Musterpartien. Kapiteldateien werden durch `app.js` geladen.

Exporte: `g`, `GUT`, `FEHLER`, `ZEIT`, `PAUSEN`, `lade`, `kante`, `geh`, `verlust`, `stellung`, `folge`,
`naehe`, `einstieg`, `ziel`, `coachZug`, `wegZug`, `kstand`, `art`, `buche`, `beherrscht`, `faellig`,
`fallenStand`, `stufe`, `schritte`, `alleSchritte`, `faelligeFallen`, `naechstes`, `fortschritt`,
`vorausFrage`, `blickRunde`, `SATZ`, `texte`, `blick`, `spiel`, `runde`, `theorieSpiel`, `voraus`,
`pruefen`, `mitraten`.

Speicher: Verändert den übergebenen Kapitelstand aus `stand.kap[id]`. Der Aufrufer sichert ihn im
Lernstand. Graph, Wahrscheinlichkeiten und laufende Prüfungen sind flüchtig.

### [kette.js](../kette.js)

Aufgabe: Kofferpacken für Eröffnungslinien: Blöcke lernen, Warum-Fragen, Prüfung, Fehlerwiederholung und
Übergabe an Lernkarten. Enthält Logik und Oberflächenabläufe; Daten aus `linien.json` werden übergeben.

Exporte: `BLOCK`, `ETAPPE`, `LEITER`, `RUECK`, `index`, `seiteVon`, `auf`, `eigenPly`, `endePly`,
`zugNr`, `rueckZug`, `koffer`, `frage`, `pruefung`, `abzweigAn`, `kstand`, `pruefungVerbuchen`,
`kofferVerbuchen`, `warumVerbuchen`, `status`, `systemStand`, `faelligeLinien`, `heuteItems`, `karte`,
`registriere`, `uebergabe`, `pruefungUebergeben`, `stil`, `zugText`, `theorieZug`, `balkenHTML`,
`kettenWahl`, `kettenLauf`, `fehlerRunde`, `pruefen`.

Speicher: Verändert `stand.kette` und Lernkarten im übergebenen Lernstand. Dauerhaftes Speichern über den
Aufrufer und `lernen.js`. Linienindex und Runden nur im Arbeitsspeicher.

### [kompetenz.js](../kompetenz.js)

Aufgabe: Reines Kompetenzmodell mit getrennten Kanälen für Übung, Prüfung und Partie. Ordnet Karten und
Fehler Kompetenzen zu, berechnet Wilson-Bereiche, Zustände und Rangfolge. Einbauhinweise:
Der Modulkopf nennt `docs/kompetenz.md` als Einbauhinweis; diese Datei liegt hier noch nicht vor.

Exporte: `V`, `K`, `KOMPETENZEN`, `IDS`, `ART_KOMPETENZ`, `PHASE_KOMPETENZ`, `KARTE_KOMPETENZ`,
`KARTE_OHNE`, `THEMA_KOMPETENZ`, `THEMEN_OHNE`, `kompetenzAufgabe`, `kompetenzKarte`,
`kompetenzenFehler`, `wilson`, `eigeneZuege`, `uebung`, `partie`, `pruefung`, `neuesModell`,
`ladeModell`, `AKTIV`, `stand`, `rang`.

Speicher: Kein eigener Speicher und kein DOM. Modell und Daten werden übergeben. `neuesModell` und
`ladeModell` erzeugen beziehungsweise prüfen Modellobjekte; die Persistenz liegt beim Aufrufer. Im hier
dokumentierten Stand noch kein Import in `app.js`.

### [lernen.js](../lernen.js)

Aufgabe: Baut den Kartenkatalog und plant Einheiten. Bewertet Antworten, verwaltet Wiederholung,
Messgrößen, Musterblitz, Ernstfall und Migration des bisherigen Fortschritts.

Exporte: `DAY`, `KEY`, `tag`, `P`, `FOKUS_BENJAMIN`, `imFokus`, `FALLE_BEZUG`, `zugId`, `zugKarten`,
`zielText`, `bewerte`, `taktikKarten`, `sicherKarten`, `stellung`, `endspielKarten`, `fehlerKarte`,
`fehlerHinzu`, `katalog`, `karteAus`, `neuerStand`, `laden`, `speichern`, `log`, `trefferquote`,
`behaltensquote`, `einstellerProPartie`, `tempoZahl`, `zeitBisZug20`, `bericht`, `dauer`, `behalten`,
`abstand`, `note`, `antwort`, `lektionFertig`, `mische`, `plane`, `sitzung`, `stufe`, `blitzRunde`,
`blitzErgebnis`, `uhrNamen`, `neueUhr`, `uhrStart`, `uhrZug`, `uhrStand`, `auswerten`,
`ernstfallAbschluss`, `migriere`, `ladeOderMigriere`.

Speicher: `localStorage`: `schachcoach-lernen`, Lernstand Version 1. `laden` und `speichern` akzeptieren
auch einen übergebenen Speicher. Karten, Tageswerte, Protokoll und Ergebnisse sind Teil des Lernstands;
der Katalog ist abgeleitet und flüchtig.

### [lessons.js](../lessons.js)

Aufgabe: Sammelt die Pakete aus `lessons/`, ordnet Gruppen zu und legt Übersicht, Repertoireauswahl und
Lernweg fest. `G`, `ORDER` und `START` sind interne Hilfsgrößen.

Exporte: `LESSONS`, `REP`, `PATH`.

Speicher: Statische Lektionsdaten und abgeleitete Listen im Arbeitsspeicher; kein Fortschrittsspeicher.

### [lichess.js](../lichess.js)

Aufgabe: Anmeldung mit OAuth/PKCE, Rückkehrprüfung, Abmeldung und paketweiser Abruf eigener Partien als
NDJSON-Strom. Übergibt geladene Partien an einen Callback.

Exporte: `possible`, `account`, `login`, `finish`, `logout`, `stream`.

Speicher: `localStorage`: `sc-lichess` für Zugangstoken und Kontoname, `sc-lichess-login` für den
vorübergehenden Anmeldezustand. Diese Werte gehören nicht in den exportierten Trainingsstand. Partien
speichert erst `partien.js`.

### [matt.js](../matt.js)

Aufgabe: Katalog der Grundmattprüfungen, Zufallsstellungen und Prüfung auf ausreichendes Mattmaterial.

Exporte: `MATTS`, `zufall`, `reicht`.

Speicher: Kein eigener dauerhafter Speicher; die Oberfläche verbucht die Prüfungsergebnisse.

### [meine.js](../meine.js)

Aufgabe: Verdichtet Partieübersichten und Fehler zu Kennzahlen, Fehlerarten und Eröffnungen. Prüft
außerdem Regeln des persönlichen Plans und liefert deutsche Anzeigenamen.

Exporte: `verdichte`, `denkName`, `quote`, `regel`, `deName`.

Speicher: Reine Funktionen auf übergebenen Daten; kein eigener dauerhafter Speicher.

### [muster.js](../muster.js)

Aufgabe: Ordnet Fehlzüge nach festen Schachregeln einer Fehlerart zu. Bestimmt Partiephase,
Bewertungsbereich und eine Vergleichsstellung mit vertauschtem Zugrecht.

Exporte: `ART`, `phase`, `freizug`, `art`, `lage`.

Speicher: Kein eigener dauerhafter Speicher; verwendet temporäre Schachstellungen.

### [partien.js](../partien.js)

Aufgabe: Importiert und synchronisiert eigene Partien. Wertet sie mit fester Knotenzahl aus, verwaltet
die Arbeitsliste und liefert Fehler, Köpfe und Exportdaten. Beachtet den Zeitraum des importierten
PC-Profils.

Exporte: `profilBis`, `state`, `onchange`, `sync`, `pruefe`, `work`, `schnellwerk`, `fehler`, `koepfe`,
`alle`, `langsame`.

Speicher: IndexedDB `sc-partien`, Version 2: `g` Partien, `e` Fehler und gute Züge, `m` Merker. Indizes:
`g.at`, `g.todo`, `e.rk`. Der Partiespeicher gehört nicht zum exportierbaren Trainingsstand.
Arbeitsstatus, reservierte Partien und Worker sind flüchtig.

### [plan.js](../plan.js)

Aufgabe: Öffnet den verschlüsselten persönlichen Plan mit dem Schlüssel aus dem Link oder dem lokalen
Speicher. Prüft das Planformat und stellt einen lokalen Plan zum schnellen Lesen bereit. Die
Trainingslogik bleibt in `lernen.plane`.

Exporte: `cached`, `open`.

Speicher: `localStorage`: `sc-plan-key` und `sc-plan` für Schlüssel und entschlüsselten Plan. Entfernt
einen erkannten Planschlüssel aus der URL. Auch der lokale Plan enthält persönliche Inhalte; keine Werte
in Dokumentation oder Repository übernehmen.

### [profil.js](../profil.js)

Aufgabe: Liest und prüft das vom PC importierte Profil, übernimmt Fehlerkarten und liefert Hinweise,
Denkfehlergewichte sowie die Profiloberfläche. Der Profilzeitraum begrenzt die erneute Partieauswertung.

Exporte: `profil`, `loeschen`, `pruefen`, `lesen`, `bisMs`, `speichern`, `uebernehmen`, `hinweis`,
`markdown`, `karte`, `denkfehler`, `gewichte`, `abschnitt`, `binden`, `fenKey` (Alias für die interne Funktion `key`), `THEME` (Weiterexport aus `explain.js`).

Speicher: `localStorage`: `sc-profil`, dazu flüchtige Profil- und Kartenindizes. `uebernehmen` verändert
außerdem den übergebenen bisherigen Spielstand; dessen Speicherung übernimmt der Aufrufer.

### [saetze.js](../saetze.js)

Aufgabe: Fester Satzvorrat des Coaches, Zufallsauswahl ohne unmittelbare Wiederholung und Sammlung der zu
vertonenden Texte.

Exporte: `SATZ`, `FEST`, `zuegeRichtig`, `satz`, `alle`.

Speicher: Statische Texte; letzte Satzwahl je Schlüssel nur im Arbeitsspeicher. Kein eigener dauerhafter
Speicher.

### [sw.js](../sw.js)

Aufgabe: Service Worker für Installation, Aktualisierung und Offline-Antworten. Behandelt Anfragen
derselben Herkunft; erhält große Engine und Sprachpakete in getrennten Caches.

Exporte: Keine.

Speicher: Cache Storage: versionierter App-Cache (derzeit `sc-27`), `sc-ton-b` für Sprachpakete,
`sc-engine` für die große Engine. Bei Aktivierung werden andere Caches gelöscht, darunter gegebenenfalls
der wiederherstellbare `sc-katalog`. Kein Export als ES-Modul; registriert `install`, `activate`,
`fetch`.

### [varianten.js](../varianten.js)

Aufgabe: Verbindet manuelle und vorberechnete Zusatzvarianten, prüft deren Stellungskennung und
formuliert deutsche Anzeige- und Sprechtexte. Steuert die Variantenansicht neben einer Lektion.

Exporte: `ARTEN`, `schluessel`, `fp`, `auto`, `vVon`, `teile`, `nr`, `zeile`, `sprich`, `texte`, `liste`,
`wichtig`, `laden`, `aus`, `lektion`.

Speicher: Lädt `varianten.json` bei Bedarf. Daten, Lade-Promise, DOM-Ansicht und Abbruchkennung nur im
Arbeitsspeicher; kein eigener dauerhafter Speicher.

### [voice.js](../voice.js)

Aufgabe: Spielt ausschließlich vorberechnete Clips der Stimme B ab. Zerlegt Sätze und Züge, lädt Pakete
und steuert Warteschlange, Pause und Tempo. Fehlende Clips bleiben stumm.

Exporte: `moveParts`, `norm`, `hash`, `sentences`, `segments`, `miss`, `opt`, `preload`, `talk`, `hush`,
`quiet`, `setRate`.

Speicher: Clipindex, Pakete, Warteschlange, `miss` und Optionen im Arbeitsspeicher. Dauerhafte
Paketcaches betreut `sw.js`; Tonwahl und Tempo sichert `app.js`. `hash(norm(text))` ist die Clipkennung.

## Weiterarbeiten und prüfen

Für Lernformate siehe [Lektionsanleitung](../lessons/ANLEITUNG.md),
[Lernsystem](lernen.md), [Kofferpacken](kette.md) und [Kapitel](kapitel.md).
Die [Lizenzübersicht](lizenzen.md) nennt die lokal belegten Quellen der mitgelieferten Bestandteile.

Wenn du ein Wurzelmodul ergänzt, ergänzt du hier Aufgabe, Exporte und Speicher.
Eine neue Laufzeitdatei braucht außerdem einen Eintrag in der Dateiliste von `sw.js` und eine neue
Cache-Version. In einer Spur übernimmt solche Änderungen an Shared Files der Integrator.
Bei Änderungen an Lektionspaketen wird zuerst `npm run precompute` ausgeführt.
Das Spur-Gate läuft aus der Wurzel des Worktrees:

```sh
node --test tests/*.test.mjs
node tools/check.mjs
```
