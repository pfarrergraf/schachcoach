# Kursfilme

## Kursübersicht (KF.4)

`kurse.html` lädt ausschließlich `kurse/index.json`, ohne Kursdrehbücher, Stockfish oder externe Dienste.
Der Integrator erzeugt und committet den Index (siehe `format.md`). Solange er fehlt, zeigt die Seite
eine Fehlermeldung samt Rückweg zum Schachcoach. Ein leerer Index zeigt beide Gruppen mit Leerhinweisen.
Probekurse werden ausgeblendet. Eröffnungen und Endspiele stehen getrennt und nach `rang` sortiert;
`stand` wird als „Geprüft“, „Entwurf“ oder „In Vorbereitung“ angezeigt.

`kurse.html?k=<id>` zeigt einen einzelnen Kurs und setzt Seitentitel sowie Meta-Beschreibung aus
`titel` und `kurz`. Der Knopf „Mitspielen“ führt lokal zu `index.html#kurs=<id>`.
Optional kann ein Indexeintrag `video: "filme/<id>.mp4"` tragen: Dann erscheint ein nativer Videoplayer
mit Bedienelementen und `preload="none"`. Nur HTTP(S)-Mediendateien derselben Herkunft werden zugelassen
(`.mp4`, `.webm`, `.ogv`), keine fremden Player. Die CSP begrenzt auch Weiterleitungen auf eigene Medien.
Ohne Adresse bleibt die Karte ohne Player. Der Indexgenerator muss das optionale Feld bei Bedarf ergänzen;
die Übersicht sucht keine Videos und lädt vor dem Abspielen keine Videodatei.

Prüfung: `node --test tests/kurs-seite*.test.mjs`. Der Browser prüft auf Port 8992 bei 390×800 und
1280×800 jeweils hell/dunkel, Kursadresse, Kopfmetadaten, Links, Videoregeln, HTML als Text,
leere Liste, fehlenden/ungültigen Index und unbekannte Kennung. Testdaten kommen ausschließlich
vom begrenzten Testserver; sie werden nie als Produktionsindex geschrieben. Acht Screenshots unter
`/tmp/schachcoach-kurse/film/kf-seitentest/{handy,desktop}.{light,dark}[.kurs].png`.
Beide KF-Browserabnahmen warten bei belegtem Port höchstens 20 Sekunden aufeinander; sie weichen
nicht auf einen anderen Port aus. Kein zusätzliches Paket nötig.

## Metadaten (KF.3)

Das Werkzeug braucht nur Kursdaten und eine Zeitleiste, weder ein Video noch ffmpeg oder eine Engine:

```sh
node tools/kurs-meta.mjs e-beispiel --format quer
node tools/kurs-meta.mjs alle --format hoch --basis https://example.org/schach/
```

Die Kursdatei liegt in `kurse/<id>.json`. `alle` nimmt die Kennungen aus `kurse/index.json`.
Mit `--kurse-dir <Pfad>` lassen sich Probedaten außerhalb des Repositorys verwenden.
Standardbasis: `https://pfarrergraf.github.io/schachcoach/`. Die Basisadresse darf keine Suchparameter,
Sprungmarke oder Zugangsdaten enthalten. Das Werkzeug ruft die Adresse nicht auf.

Die Zeitleiste `<id>.<quer|hoch>.json` liegt im Filmordner und enthält Sekunden:

```json
[
  {"nr": 0, "k": "Plan", "t0": 0, "t1": 12},
  {"nr": 1, "k": "Gegenspiel", "t0": 12, "t1": 27},
  {"nr": 2, "k": "Merksatz", "t0": 27, "t1": 39}
]
```

Die Zeiten müssen lückenlos ab null laufen. Ein Kapitel beginnt, wenn sich `k` ändert;
mehrere Schritte desselben Kapitels ergeben eine Marke. Es braucht mindestens drei Kapitel,
jedes mindestens zehn Sekunden lang, auch nach Abrunden der Zeitmarken auf ganze Sekunden.
Zu kurze Abschnitte werden mit einer Fehlermeldung abgelehnt. Hochkant darf höchstens 180 Sekunden dauern.
Das Werkzeug erfindet keine zusätzlichen Kapitel und verwendet `nr` unverändert für den Mitspiellink.

Filmordner: `$HOME/.local/share/schachcoach/kurse/film/`, bei fehlenden Schreibrechten
`/tmp/schachcoach-kurse/film/`. `--film-dir <Pfad>` wählt einen dieser Orte oder einen Unterordner
explizit, etwa für Probedaten. Ausgaben im Repository sind ausgeschlossen.

Je Kurs entstehen `meta/<id>.<format>.json` und `.txt`. Enthalten sind ein Titel bis 70 Zeichen
(bei Bedarf am Wort gekürzt), zwei Inhaltssätze aus Kurzbeschreibung und Merksatz, Mitspiellink,
Kapitelmarken mit Schrittnummern und Links, Quellen, der Hinweis auf die Rechnerstimme B,
Stichwörter und der Videodateiname `<id>.<format>.mp4`. Titel werden aus den Kursdaten übernommen;
das Werkzeug fügt keine Werbeformulierungen hinzu. Quellen brauchen einen Text; URLs sind optional.
Bei `alle` werden alle Eingaben geprüft, bevor die erste Metadatendatei geschrieben wird.
Es wird nichts hochgeladen.

Prüfung mit synthetischen Kursen und Zeitleisten: `node --test tests/kurs-film-meta.test.mjs`.
Der Renderablauf und die Bildabnahme stehen unten. Die Umstellung auf KU folgt mit KF.5.

## Rendern (KF.1)

Bis die Kursmodule von KU verfügbar sind, nimmt der Renderer die Kennungen vorhandener Folgen aus `folgen.js`:

```sh
node tools/kurs-film.mjs zeig-london-plan --format quer --stumm
node tools/kurs-film.mjs zeig-london-plan --format hoch --stumm
```

Quer: 1920×1080, Brett links und Text rechts. Hoch: 1080×1920, Brett oben und Text unten.
Beide zeigen die gespeicherte Bewertung aus `folgen-wert.json`, deutsche Zugpaare, Pfeile,
Feldmarkierungen und Zugzeichen. Es wird keine Engine gestartet. Der Renderer läuft einzeln;
Port 8992 verhindert gleichzeitige lokale Renderläufe. Chromium rendert per Software,
ffmpeg encodiert mit libx264 und vier CPU-Fäden. Es gibt keine GPU-Nutzung und keine Effekte.

Benötigt werden Node mit ES-Modulen, Chromium/Chrome sowie ffmpeg/ffprobe mit libx264.
`CHROME=/absoluter/pfad` überschreibt die Chromium-Suche.
Die Ausgabe ist `<id>.<quer|hoch>.mp4` samt gleichnamiger `.json`-Zeitleiste im oben genannten Filmordner;
`--film-dir` hat dieselben Grenzen wie beim Metadatenwerkzeug. Zwischenbilder und Browserprofil
liegen nur vorübergehend dort und werden auch bei Fehlern gelöscht. Video und Zeitleiste werden
erst nach erfolgreichem Encodieren an ihre endgültigen Namen verschoben. Vorher prüft ffprobe
Maße, 30 Bilder pro Sekunde und die Übereinstimmung der Filmdauer mit der Zeitleiste (Toleranz: ein Bild).

Stumme Filme bekommen mindestens zwei Sekunden je Bild und Lesezeit mit 2,5 Wörtern pro Sekunde,
plus einer Sekunde. Kapitel dauern mindestens zehn Sekunden. Fragen stehen fünf Sekunden vor dem
Lösungszug, mit sichtbarem Balken; Lösungspfeile und Zugzeichen erscheinen erst bei der Auflösung.
Das Fragefeld verwendet dieselbe Schrittnummer wie die Auflösung in der Zeitleiste. Die spätere
KU-Anbindung liefert das Fragebild in der gemeinsamen Form. Die bestehende Fo-Probe verwendet
`frage:true` an einem Lösungszug. Hochkant über 180 Sekunden wird mit einem Hinweis auf eine echte
Kurzfassung abgelehnt; das Werkzeug beschleunigt keine Texte und schneidet keine Schritte weg.

Die Filmseite prüft bei jedem Bild die Bildgrenzen und den Textüberlauf. Lange Texte werden bis
auf 30 Pixel verkleinert; passen sie weiterhin nicht vollständig, stoppt der Lauf mit einer
Fehlermeldung. Titel und Kapitel werden ebenfalls auf Überlauf geprüft. Die automatisierte Bildabnahme ergänzt diese Prüfung durch echte Browserbilder (siehe unten).

### Stimme B außerhalb der Tabu-Pfade

`audio/` und `.cache/` werden vom Werkzeug nicht gelesen. Der Integrator kann einen separaten
Export außerhalb des Repositorys und dieser Verzeichnisse bereitstellen. Aufruf:

```sh
node tools/kurs-film.mjs zeig-london-plan --format quer --clips-dir /tmp/stimme-b-export
```

Der Ordner enthält ein `index.json` im Packformat von `voice.js`, ergänzt um `"stimme":"B"`:
`{"stimme":"B","type":"audio/mp4","packs":["coach.bin"],"clips":{"<hash>":[0,0,1234]}}`.
Die Bytebereiche referenzieren eigenständige M4A-Clips in den Packdateien. Unveränderte
`segments`/`hash` aus `voice.js` zerlegen den Text; ffmpeg decodiert die Ausschnitte nach Mono-PCM
mit 24 kHz. Die Bilddauer reicht mindestens bis eine Sekunde nach dem gesprochenen Satz.
Fragepausen bleiben still. Ein fehlender Clip bricht den Lauf vor dem Browserstart ab.
Es gibt weder Gerätestimme noch eine Ersatzstimme. `--stumm` und `--clips-dir` schließen einander aus;
ohne eine der beiden Angaben gibt es eine verständliche Fehlermeldung.

Prüfung ohne Browser: `node tests/kurs-film.test.mjs` (Ablauf, Zeiten, Fragen,
Drei-Minuten-Grenze, Notation, begrenzter Assetserver, externer Stimme-B-Export und Videoabnahme).
Ein zusätzlicher Regressionstest encodiert ein kleines synthetisches Standbildvideo und prüft
dessen echte Dauer. Fehlen ffmpeg/ffprobe, überspringt er diese Prüfung mit einem Hinweis.

## Bildabnahme (KF.2)

```sh
node --test tests/kurs-film-bild.test.mjs
```

Der Test nutzt denselben begrenzten Assetserver und denselben Software-Browser wie der Renderer,
ausschließlich Port 8992. Aus der ersten vorhandenen Folge entstehen je drei PNG-Bilder: erstes
Pfeilbild, längster Lehrtext, Merksatz. Ausgabe:
`/tmp/schachcoach-kurse/film/kf-bildtest/<id>.<quer|hoch>.<1|2|3>.png`.
Er prüft die tatsächlichen PNG-Maße, Bildgrenzen und Überlauf aller Textkästen, das quadratische
vollständige Brett einschließlich Figuren und Koordinaten sowie Anzahl und gültige Geometrie
der Folgenpfeile. Ein absichtlich überlanger Text muss den Überlaufwächter auslösen.
Eine zusätzliche Frage aus einem echten Folgenzug prüft die Seite am Zug, den Pausenbalken und
das Verbergen der Lösungspfeile bis zur Auflösung, jeweils in beiden Formaten.
Fehlen ffmpeg oder Chromium, wird die Bildabnahme ausdrücklich mit Grund übersprungen.
Sandboxfehler beim lokalen Listener sind Fehler und werden im Spurstatus dokumentiert;
der Runner muss die Prüfung dann außerhalb dieser Einschränkung fahren.

Hochkant steht das Brett näher am Titel; der Lehrtext beginnt mit 49 Pixeln und passt sich
bei Bedarf bis 30 Pixel an. Die sechs Standbilder müssen zusätzlich tatsächlich angesehen werden.
Probevideos und Bildabnahme mit Pfaden stehen in `lanes/status/kf.md`.
