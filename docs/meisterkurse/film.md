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

Prüfung: `node --test tests/kurs-seite*.test.mjs`. Der Browser prüft auf einem eigenen freien Loopback-Port bei 390×800 und
1280×800 jeweils hell/dunkel, Kursadresse, Kopfmetadaten, Links, Videoregeln, HTML als Text,
leere Liste, fehlenden/ungültigen Index, unbekannte Kennung, Gruppe Muster, Merkspruch und Stufenfilter. Testdaten kommen ausschließlich
vom begrenzten Testserver; sie werden nie als Produktionsindex geschrieben. Zwölf Screenshots unter
`/tmp/schachcoach-kurse/film/kf-seitentest/{handy,desktop}.{light,dark}[.kurs|.stufe].png`.
Beide KF-Browserabnahmen lauschen auf einem freien Loopback-Port (`listen(0)`), parallele Gates stören
sich nicht. Kein zusätzliches Paket nötig.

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
Hochkant (Shorts zeigen keine Kapitel) entfällt der Kapitelblock, wenn die Kurzfassung diese Regel nicht erfüllt,
etwa bei nur zwei Teilen (`m-griechisches-geschenk`, `kurzfassung` [1,5]); quer bleibt die Regel streng.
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

Für ein lokales YouTube-Paket mit Vorschaubild:

```sh
node tools/kurs-meta.mjs n-lucena --vorschaubild --film-dir /tmp/schachcoach-kurse/film
```

Die Option `--vorschaubild` ergänzt `meta/<id>.<format>.svg` und `.png` in **1280×720**.
Das eigenständige SVG bettet die vorhandenen Schachfiguren ein und zeigt die erste Stellung des Filmkerns,
aus Sicht der Kursfarbe, mit Kurstitel, Kursart und Stufe. Die PNG-Fassung entsteht mit dem bereits
benötigten ffmpeg (Decoder `librsvg`), auf der CPU und ohne Browser oder Netz.
JSON und Text nennen die PNG-Datei als `vorschaubild` beziehungsweise „Vorschaubild“.
Die vorhandene Zeitleiste `<id>.<format>.json` bleibt die Quelle der Kapitelmarken; sie muss vom zugehörigen
Film stammen. Nach einem neuen Render Metadaten und Bild erneut erzeugen. Das Vorschaubild benötigt
zusätzlich die Kursbewertung `<id>.wert.json`, genau wie der Film. Ohne die Option bleibt der reine
Metadatenlauf unverändert und benötigt ffmpeg nicht. Produktionsläufe wie andere Renderaufträge über
`kai gpu run --klasse stapel --name kf -- <Befehl>` starten.

Prüfung mit synthetischen Kursen und Zeitleisten: `node --test tests/kurs-film-meta.test.mjs`.
Der Renderablauf und die Bildabnahme stehen unten. Seit KF.5 verwendet der Renderer die KU-Kurse.

## Kern, Tafeln und Dauer (KF.6)

Das Video zeigt den **Kern**: quer `kurse.kern(K)`, hochkant `kurse.kurz(kurse.kern(K))`. Teile mit `tiefer:true`
fehlen; an ihrer Stelle stehen genau **zwei Sekunden** „Vertiefung für Stufe <n>: Link in der Beschreibung“ auf dem
letzten Brett davor. Hochkant nur, wenn der Kurs keine `kurzfassung` hat (eine Kurzfassung enthält nie
Vertiefungsteile, `kern` entfernt sie daraus). Schrittnummern bleiben die des
ganzen Kurses (Links und App spielen den ganzen Kurs).

- **Merkspruch** als Schlusstafel, genau **drei Sekunden**, quer und hochkant: Text aus `kurse/merksprueche.json`
  über `merksatz` (Kennung). Fehlt er, gibt es keine Tafel und einen Hinweis. Das Brett der Schlussstellung bleibt
  dabei stehen (ohne Pfeile); die Tafel steht quer rechts daneben, hochkant darunter.
- Beide Tafeln sind stumm (der Stimme-B-Export enthält den Vertiefungssatz nicht), bilden kein eigenes Kapitel und
  werden nie auf zehn Sekunden aufgefüllt.
- **Statistiktafel** für `{stat}`: „So wird hier gespielt · Zahl = Partien“, je Stufe aus `kurse/stufen.json`
  (Reihenfolge wie `stufen[]`, `GM` heißt Großmeister). Im Film **höchstens drei Zeilen**: die Stufen, die der
  Schritt nennt (`statStufen`, sobald `kurse.js` das Feld durchreicht), sonst 1400, 2000 und Großmeister; fehlt eine
  davon oder hat sie unter 100 Partien, rückt die nächste Stufe mit Zahlen nach. Die volle Tafel bleibt in der App.
  Jede Zeile nennt ihre **Herkunft** aus `stufen[].art` („Lichess online“ oder „am Brett“; Probedaten heißen so),
  nie eine Zeile ohne Kennzeichnung, dazu die Zahl der Partien und die drei häufigsten Züge in deutscher Notation mit
  Anteil; darunter klein „Weiß holt <x> %“ bzw. „Schwarz holt <x> %“, **immer aus Sicht des Lernenden** (`K.seite`;
  zieht der Gegner, ist es 1 − Punkte des Ziehenden), aber nur, wenn der Zug selbst mindestens 100-mal gespielt wurde
  (`n × anteil ≥ 100`). Unter 100 Partien „zu wenige für Anteile“. Die Züge der Tafel stehen zugleich als **Pfeile**
  auf dem Brett (nur wenn die Tafel zur Stellung auf dem Brett gehört): Farbe je Zug (bis vier Farben, ein Farbfeld vor
  dem Zug in der Tafel), der häufigste kräftig, die anderen blasser. Quer direkt unter dem Satz (Satz wächst nur so
  weit wie nötig), hochkant unter einem etwas kleineren Brett (860 px, bei mehr als drei Zeilen 740 px); Schrift
  mindestens 27 px. Je Zeile 1,5 s mehr Lesezeit. Fehlt die Stellung in der Datei oder ist ihr Eintrag leer (`{}`):
  keine Tafel, Hinweis.
  Probekurse (`probe:true`) lesen zusätzlich `probe-stufen.json` und `probe-merksprueche.json` (wie `tools/kurs-pruef.mjs`).
- **Offene Frage ohne Bewertungsleiste** (KF.7): Während der Denkpause ist die Leiste unsichtbar (sie verriete die
  Antwort), das Brett bleibt an seinem Platz; mit der Auflösung kommt sie zurück.
- **Matt ohne Schachzeichen** (kf-film8): Die Leiste zeigt kein „+#8“ und kein nacktes „#“. Engine-Matt heißt dort
  „M8“, und die Zugzeile ergänzt „Matt in 8 für Weiß“. Ein Tablebase-Gewinn ohne bekannte Entfernung
  zeigt „Sieg“ mit „Weiß gewinnt“, Matt auf dem Brett „Matt“. Bei offener Frage fehlt der
  Klartext wie die Leiste.
- **Keine Notationszeile** (KF.7): Unter dem Kapitel steht nur der letzte Zug in Worten, z. B. „Weiß: Turm nach a6,
  Schach“, „Schwarz: Bauer schlägt auf d4“, „Weiß rochiert kurz“. Bei der Frage ist das der Zug davor, nie die Antwort.
- **Gegnerzug bei der Frage** (kf-index1): Während der Denkpause steht der letzte Zug des Gegners als blauer Pfeil
  (`GEGNERPFEIL`) samt Feldmarke auf dem Brett; ohne Zug davor (Kursbeginn ohne Vorgeschichte) bleibt das Brett leer.
- **Falle**: gelbes Kennzeichen „Falle · Weiß stellt sie“ (`fuer`) über dem Kapitel, auf allen Bildern des Fallenteils.
- **Muster**: kleine Zeile „Muster: <Titel>“ aus `kurse/<m-id>.json`, ohne Datei die Kennung ohne Vorsilbe.
  Nur Verweise am konkreten Schritt, an der Frage oder am Teil erscheinen im Film. Kursweite Verweise gelten für Übersicht
  und Metadaten; Vertiefungs- und Schlusstafeln zeigen keine Musterzeile.
- **Dauer**: `node tools/kurs-film.mjs <id> --plan [--format quer|hoch]` rechnet Zeitleiste und Dauer ohne Rendern.
  Liegt der Kern quer unter 8 oder über 15 Minuten (Eröffnungen: 16 Minuten, Hauptfilm samt beiden Fallen; Entscheidung
  KAI 30.12.), meldet die CLI es auf stderr und im Ergebnis (`meldungen`). Abweichungen darüber tragen `tiefer:true` und
  laufen nur in der App.

Metadaten (`tools/kurs-meta.mjs`): erste Zeile „Stufe <n>: verständlich ab <n> Elo, Vertiefungen für …“, danach
Kurzbeschreibung und Merkspruch; Kapitelmarken mit „Falle (Weiß stellt sie): …“; Abschnitt „Vertiefungen“ mit
Link `#kurs=<id>&zug=<nr>` je `tiefer`-Teil; belegte Partien (`quellen` mit `art:'partie'`) unter „Partien“ als
„Weiß – Schwarz, Ort Jahr, Ergebnis (url)“, überlieferte mit „der Überlieferung nach“; Muster-Titel als Stichwörter.
Musterkurse (`m-…`, Stichwort „Schachmuster“) sind erlaubt.

Kursübersicht: dritte Gruppe „Muster“, Filter „Deine Stufe“ als Links (`kurse.html?stufe=1600` zeigt Kurse, deren
Kern bis 1600 verständlich ist; ohne `stufe` im Index: für alle), je Kurs „ab Stufe <n>“ und der Merkspruch. Dafür
braucht `kurse/index.json` die optionalen Felder `stufe` und `merkspruch` (Text) – Wunsch an KU/Integrator.

## Serie: alle Kurse des Index (KF.7, KF.8c)

```sh
/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie   # Ton, wo vorhanden
/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs --serie --stumm
node tools/kurs-film.mjs --serie n-lucena e-london --stumm     # nur die genannten
```

Ohne Kennungen nimmt die Serie jede Kennung aus `kurse/index.json`, je quer (Kern) und hochkant (`kurz`), höchstens
ein Renderlauf zugleich auf dem Spurport 8992. Browsertests verwenden ausdrücklich freie Loopback-Ports
und die Renderprobe übergibt dafür `film(args, {port:0})`. Je fertigem Film danach `tools/kurs-meta.mjs
<id> --format <f>` (nach `<Filmordner>/meta/`) und Standbilder nach `<Filmordner>/standbilder/<id>.<f>.<name>.png`:
`einstieg` (erstes Bild), `frage` (mitten in der ersten Denkpause), `antwort` (ihre Auflösung), `statistik` (erste
Statistiktafel, falls vorhanden), `merkspruch` (Schlusstafel, falls vorhanden). Ein Fehler, etwa
hochkant über drei Minuten ohne `kurzfassung`, stoppt die übrigen Filme nicht; die CLI nennt ihn am Ende und endet
mit Code 1.

Ohne Kennungen nimmt die Serie nur Indexeinträge mit `stand` `entwurf` oder `geprueft`. Ohne `--stumm` und
`--clips-dir` wählt sie den Ton je Kurs: Liegt `$HOME/.local/share/schachcoach/kurse/stimme/<id>/index.json`
(Stimme-B-Export, Format wie oben), rendert sie mit `--clips-dir` auf diesen Ordner, sonst stumm. Ein vorhandener,
aber defekter Export bricht diesen Kurs mit Fehler ab statt still stumm zu rendern.

Fortsetzbar: Nach jedem fertigen Film schreibt die Serie `<Filmordner>/<id>.<f>.render.json` mit einer
Inhaltskennung (SHA-256 über Format, Ton/stumm, Kurs, Bewertung, Stufen- und Merkspruchdaten, Renderer- und
Brettquellen und gegebenenfalls die Tonpakete) sowie Größe und Zeitstempel von Film und Zeitleiste. Stimmen beide
beim nächsten Aufruf, wird der Film übersprungen (`"uebersprungen": true`), Metadaten und Standbilder entstehen
trotzdem neu. Ein neuer oder geänderter Kurs, ein neuer Tonexport oder ein von Hand ersetzter Film wird neu
gerendert. Derselbe Aufruf setzt also eine abgebrochene Serie fort.

Stand auf main: Vor dem ersten Film vergleicht die Serie für jeden Kurs `kurse/<id>.json`, `kurse/<id>.wert.json`
und `kurse/merksprueche.json` im Worktree (`git hash-object`) mit dem Blob auf main (`git rev-parse main:<pfad>`).
Bei `merksprueche.json` zählt nur der Eintrag des Kurses: Unterscheidet sich die Datei nur in fremden Sprüchen, läuft
die Serie weiter. Weicht eine Datei ab oder fehlt sie auf einer Seite, bricht die ganze Serie ab, bevor etwas gerendert wird; die
Meldung nennt Datei und beide Hashes, danach `git merge main` und neu starten. Der Einzelaufruf ohne `--plan` prüft
ebenso. Die Blob-Hashes stehen in `render.json` unter `blobs` (die drei Pfade, dazu `ton`: Git-Blob-Hash der
`index.json` des Tonexports oder `null` bei stumm), nachprüfbar mit `git hash-object`.

Prüfung nach dem Render: Für jeden Film (auch übersprungene) misst die Serie mit ffprobe je Stream die Bild- und
Tonlänge und mit `silencedetect=noise=-40dB:d=0.5` die stillen Strecken. Gesprochene Szenen tragen in der
Zeitleiste `ton` (Sprechdauer in Sekunden ab `t0`; stumme Filme haben das Feld nicht). Ergebnis in `render.json`
unter `pruefung`: `ok`, `tonspur`, `bild`, `ton` (Sekunden), `laengsteStille` (Sekunden, `null` ohne Tonspur),
`stilleSchwelle`, `szenen` (Zahl der gesprochenen Szenen), `stummeSzenen` (Nummern ohne hörbaren Ton, d. h. weniger
als 0,3 s bzw. die halbe Sprechdauer über der Schwelle) und `fehler`. Rot ist: Film mit Ton ohne Tonspur, Ton und
Bild weichen um mehr als 0,1 s ab, keine gesprochene Szene in der Zeitleiste, eine gesprochene Szene stumm, oder ein
`--stumm`-Film mit Tonspur. Dann meldet die Serie `Tonprüfung: …` als Fehler (Exit 1); der Film bleibt liegen.
Lange Stille ist nur ein Messwert: Denkpause (5 s) und Tafeln (2 bzw. 3 s) sind absichtlich ohne Ton.

Übersicht: Am Ende schreibt die Serie die Metadaten aller vorhandenen Filme des ganzen Index neu (auch bei einer
Serie mit genannten Kennungen; die eben geschriebenen werden nicht doppelt erzeugt) und `<Filmordner>/uebersicht.json`:
je Kurs und Format `video`, `sekunden` (Ende der Zeitleiste), `ton` (Audiospur laut ffprobe: `true`/`false`, `null`
bei Prüffehler), `meta` und `standbilder` (relativ zum Filmordner). Fehlt ein Film, steht dort `"fehlt": true`;
scheitert die Metadatenerzeugung eines Films, steht die Meldung in `metaFehler`, die übrigen laufen weiter.

## Rendern (KF.1, KU-Anbindung KF.5)

Der Renderer liest `kurse/<id>.json` und `kurse/<id>.wert.json`. Quer verwendet er die
Bilder aus `kurse.bilder(kurse.kern(K))`, hochkant `kurse.kurz(kurse.kern(K))` (siehe KF.6).
Die Kurzfassung beginnt nötigenfalls in der von KU berechneten Startstellung. Schrittnummern
in der Zeitleiste bleiben die des vollständigen Kurses, damit Mitspiellinks passen.
Die alten Folgen-Kennungen werden von der CLI nicht mehr angenommen; `folgenbilder` bleibt
nur als Adapter für die bisherigen Regressionstests erhalten.

Reale Probeaufrufe (nacheinander, unter WSL immer über die Ressourcenverwaltung):

```sh
/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs probe-e --format quer --stumm --film-dir /tmp/schachcoach-kurse/film/kf5-probe
/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs probe-e --format hoch --stumm --film-dir /tmp/schachcoach-kurse/film/kf5-probe
/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs probe-n --format quer --stumm --film-dir /tmp/schachcoach-kurse/film/kf5-probe
/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs probe-n --format hoch --stumm --film-dir /tmp/schachcoach-kurse/film/kf5-probe
```

Abgenommene stumme Proben (30.12.2026), jeweils MP4 und gleichnamige JSON-Zeitleiste unter
`/tmp/schachcoach-kurse/film/kf5-probe/`:

| Datei | Dauer | Größe (Bytes) |
| --- | ---: | ---: |
| `probe-e.quer.mp4` | 140,6 s | 2.238.872 |
| `probe-e.hoch.mp4` | 30,4 s | 491.144 |
| `probe-n.quer.mp4` | 37,2 s | 433.178 |
| `probe-n.hoch.mp4` | 37,2 s | 435.538 |

Die Zeiten stammen aus dem Renderplan und wurden beim Encodieren mit ffprobe kontrolliert.
Die London-Kurzfassung enthält nur „Der Überraschungszug“ und beginnt bei Originalschritt 10.
Die Endspielprobe hat keine eigene Kurzfassung; beide Formate zeigen deshalb dieselben Schritte.
Die zwölf zugehörigen Standbilder wurden zusätzlich zur automatischen Prüfung angesehen.

Quer: 1920×1080, Brett links und Text rechts. Hoch: 1080×1920, Brett oben und Text unten.
Beide zeigen die gespeicherte Bewertung aus `kurse/<id>.wert.json` (Matt und Patt erkennt KU selbst), deutsche Zugpaare, Pfeile,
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
plus einer Sekunde. Züge einer Folge ohne Satz (kein Text, keine Frage, keine Tafel) laufen zügig mit 0,8 s je
Halbzug, damit der Mittelteil nicht steht. Kapitel dauern mindestens zehn Sekunden. Fragen stehen fünf Sekunden vor dem
Lösungszug, mit sichtbarem Balken; Lösungspfeile und Zugzeichen erscheinen erst bei der Auflösung.
KU liefert getrennte Frage- und Antwortbilder. Der Renderer fügt keine zweite Frage hinzu.
Beide Bilder verwenden dieselbe ursprüngliche Schrittnummer in der Zeitleiste; das Fragebild bleibt
stumm und zeigt weder den letzten Zug noch Antwortpfeile, Felder oder Zugzeichen. Hochkant über 180 Sekunden wird mit einem Hinweis auf eine echte
Kurzfassung abgelehnt; das Werkzeug beschleunigt keine Texte und schneidet keine Schritte weg.

Die Filmseite prüft bei jedem Bild die Bildgrenzen und den Textüberlauf. Lange Texte werden bis
auf 30 Pixel verkleinert; passen sie weiterhin nicht vollständig, stoppt der Lauf mit einer
Fehlermeldung. Titel und Kapitel werden ebenfalls auf Überlauf geprüft. Die automatisierte Bildabnahme ergänzt diese Prüfung durch echte Browserbilder (siehe unten).

### Stimme B außerhalb der Tabu-Pfade

`audio/` und `.cache/` werden vom Werkzeug nicht gelesen. Der Integrator kann einen separaten
Export außerhalb des Repositorys und dieser Verzeichnisse bereitstellen. Aufruf:

```sh
/home/benjamin_graf/.local/bin/kai gpu run --klasse stapel --name kf -- node tools/kurs-film.mjs probe-e --format quer --clips-dir /tmp/stimme-b-export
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
mit einem eigenen freien Loopback-Port. Aus jedem KU-Probekurs (`probe-e`, `probe-n`) entstehen je Format drei PNG-Bilder:
erstes Pfeilbild, längster Lehrtext, Schlussbild. Zusätzlich prüft der Browser jede Szene des
vollständigen Kurses und der Kurzfassung auf Überlauf. Ausgabe:
`/tmp/schachcoach-kurse/film/kf-bildtest/<probe-e|probe-n>.<quer|hoch>.<1|2|3>.png`.
Er prüft die tatsächlichen PNG-Maße, Bildgrenzen und Überlauf aller Textkästen, das quadratische
vollständige Brett einschließlich Figuren und Koordinaten sowie Anzahl und gültige Geometrie
der Kurspfeile. Ein absichtlich überlanger Text muss den Überlaufwächter auslösen.
Ein weiterer Test unterdrückt Animationsframes wie in einem inaktiven Tab: `bild()` muss
trotzdem das fertige Layout liefern und ein Screenshot muss aufnehmbar sein. Standbilder
warten deshalb nicht auf `requestAnimationFrame`; die Layoutprüfung erfolgt vor der Aufnahme.
Eine echte KU-Frage samt Antwort prüft die Seite am Zug, den Pausenbalken und
das Verbergen der Lösungspfeile bis zur Auflösung, jeweils in beiden Formaten.
Fehlen ffmpeg oder Chromium, wird die Bildabnahme ausdrücklich mit Grund übersprungen.
Sandboxfehler beim lokalen Listener sind Fehler und werden im Spurstatus dokumentiert;
der Runner muss die Prüfung dann außerhalb dieser Einschränkung fahren.

Hochkant steht das Brett näher am Titel; der Lehrtext beginnt mit 49 Pixeln und passt sich
bei Bedarf bis 30 Pixel an. Die zwölf Standbilder müssen zusätzlich tatsächlich angesehen werden.
Probevideos und Bildabnahme mit Pfaden stehen in `lanes/status/kf.md`.

## Vom Probekurs zum Film mit Ton

1. Der Integrator stellt den geprüften Kurs samt `.wert.json` bereit. Zuerst beide Formate mit
   `--stumm` rendern, Bilder ansehen und Dauer/Zeitleiste prüfen. Die KU-Proben sind technische
   Tests, keine fertigen Lehrkurse. `kurse.kern` und die Zusatztafeln folgen separat in KF.6.
2. Für den Ton liefert der Integrator den separaten Stimme-B-Packexport (Format oben). Er muss
   alle gesprochenen Szenentexte der gewählten Fassung abdecken. Keine Dateien aus `audio/`,
   `.cache/` oder `_scratch/` als Export verwenden.
3. Dieselben Aufrufe mit `--clips-dir /tmp/stimme-b-export` anstelle von `--stumm` wiederholen.
   Die neue Zeitleiste berücksichtigt die echten Sprechzeiten. Das überschreibt die stummen
   Dateien im gleichen Ausgabeordner; zur Aufbewahrung einen anderen erlaubten Unterordner wählen.
4. Erst danach Metadaten erzeugen: `node tools/kurs-meta.mjs e-<kurs> --format quer --film-dir <Filmordner>`
   und entsprechend hochkant. Das braucht reguläre Kurskennungen; quer zusätzlich mindestens drei
   Kapitel von je zehn Sekunden. Hochkant entfällt der Kapitelblock, wenn die Kurzfassung das nicht
   erfüllt. Die technischen Proben erfüllen den Vertrag quer bewusst nicht; keine künstlichen Kapitel erfinden.
5. Film, Ton, Zeitleiste, Quellen und Mitspiellinks abnehmen lassen. Kopieren, Indexeintrag und
   Veröffentlichen bleiben beim Integrator bzw. Eigentümer; der Renderer lädt nichts hoch.

Zusätzliche Ressourcen: keine neuen Pakete. Bestehend benötigt: Node, Chromium/Chrome,
ffmpeg/ffprobe mit libx264. Echter Ton benötigt den externen Stimme-B-Export vom Integrator.

## Geplante YouTube-Reihe: Bauernendspiele (kf-reihen8)

Entscheidung vom 30.12.2026: Die Einzelfilme bleiben für die App erhalten. Dazu kommt eine
lange Querfassung für YouTube, zusammengesetzt aus fertigen Einzelfilmen. Dieser Abschnitt
plant den Zusammenbau; er erzeugt und veröffentlicht noch keinen Reihenfilm.

Die Auswahl folgt `kurse/index.json`: `art:endspiel`, `gruppe:Bauernendspiele`,
`stand:geprueft`, aufsteigend nach `rang`. Nur die Querfassungen verwenden. Das ergibt aktuell:

| Reihenfolge | Kurs / kurze Kapitelansage für Stimme B | Querfassung, nachgeprüft 30.12.2026 17:40 |
| --- | --- | --- |
| 1 | `n-opposition`: „Die Opposition gewinnen.“ | 179,067 s; Kursblob `fd303620`; Ton `cb0e1b29` |
| 2 | `n-schluesselfelder`: „Die Schlüsselfelder.“ | 192,200 s; Kursblob `980c15a9`; Ton `86852631` |
| 3 | `n-quadrat`: „Die Quadratregel.“ | 198,067 s; Kursblob `d75a1084`; Ton `02876387` |
| 4 | `n-sechste`: „König vor dem Bauern.“ | 159,300 s; Kursblob `8a1a3e65`; Ton `a75c0bdb` |
| 5 | `n-halten`: „Bauernendspiel halten.“ | 196,200 s; Kursblob `aaeae9cd`; Ton `26cb1f67` |
| 6 | `n-fern`: „Der entfernte Freibauer.“ | 304,900 s; Kursblob `6a89f8c2`; Ton `ad08db97` |
| 7 | `n-reserve-tempo`: „Das Reservetempo des Bauern.“ | 147,000 s; Kursblob `5addd4df`; Ton `7d91c8f5` |

Ablage der Quellen: `$HOME/.local/share/schachcoach/kurse/film/<id>.quer.{mp4,json,render.json}`.
Für alle sieben Filme gilt (Prüfskript mit den Funktionen der Vorprüfung, ohne Ansagen):
aktuelle `serienkennung`, Kurs und eigener Merkspruch wie auf main, Film und Zeitleiste
unverändert seit der Tonprüfung, `pruefung.ok`, Bild- und Tonlänge gleich, Zeitleiste lückenlos.
Das Segmentformat ist bei allen sieben gleich, einschließlich Codec-Konfiguration: H.264 High
Level 4.0, 1920×1080, yuv420p, 30 fps, Zeitbasis 1/15360, sowie AAC-LC, mono, 48 kHz.
Die sieben Filme ergeben zusammen 1376,733 s (22:56,733), ohne Ansagen.
Das sind Bestandszeiten, keine fertigen Kapitelmarken.
`--reihenplan` bricht weiterhin mit „Fertiges Ansagesegment fehlt im Index“ ab, solange die
Ansagen fehlen. So ist es gewollt.

Die Renderkennung und die main-Prüfung berücksichtigen aus `kurse/merksprueche.json` nur den
Eintrag des eigenen Kurses. Ein neuer Merkspruch eines anderen Kurses macht also keinen fertigen
Film mehr ungültig. Vorher hat jeder fremde Spruch alle Renderberichte veralten lassen.

### Zusammenbau ohne erneutes Rendern der Kursbilder

1. Die Einzelfilme sind fertig (Tabelle oben). Vor dem Zusammenbau trotzdem erneut prüfen.
   Keinen stummen Film und keinen veralteten Renderbericht als fertige Quelle übernehmen.
2. Die sieben kurzen Ansagen oben als eigene Stimme-B-Clips beim Integrator vormerken.
   Vorhandene passende B-Clips dürfen wiederverwendet werden. Die App verwendet weiter
   ihre bisherigen Einzelfilme; die Ansagen sind nur für die Reihe. Keine Ersatzstimme.
   Ohne diese Clips noch keinen fertigen Reihenfilm melden.
3. Je Ansage den vorhandenen Einstieg des zugehörigen Films als ruhiges Titelbild verwenden.
   Nur diese kurzen Trenner mit Ansageton encodieren, ohne Effekte und Filter. Maße,
   Bildrate, Pixelformat, H.264-Parameter, Audioformat und Zeitbasis müssen zu den Quellen
   passen; auch Codec-Konfiguration und ein sauberer Schlüsselbildanfang sind zu prüfen.
   Kursbilder und Einzelfilme bleiben dabei unverändert. Ansagedauer aus dem echten Clip
   plus einer kurzen Atempause bestimmen, keine erfundene Sprechdauer eintragen.
4. Reihenfolge: Ansage 1, Film 1, Ansage 2, Film 2, …, Ansage 7, Film 7. Anschließend die
   fertigen Segmente ohne erneutes Encodieren der Kurse zusammenfügen. Scheitert die
   Codec-Kompatibilität, als Befund melden; nicht stillschweigend die ganze Reihe neu rendern.
   Erzeugung der Trenner und Zusammenbau nur über `kai gpu run --klasse stapel --name kf`.
5. Ausgabe außerhalb des Repos unter `film/reihen/bauernendspiele/`: `bauernendspiele.quer.mp4`,
   ein Herkunftsmanifest, verschobene Gesamtzeitleiste und Metadaten als JSON und Text.
   Das Manifest hält Reihenfolge, Eingabe-SHA256, Kurs-/Bewertungs-/Tonblobs, Rendererkennung,
   tatsächliche Segmentdauer und Startzeit fest. Ansageclips gehören ebenfalls hinein.
   Erst nach erfolgreicher Prüfung temporäre Ausgaben als fertig übernehmen. Geänderte
   Quellen machen den Zusammenbau ungültig, ohne unveränderte Einzelfilme neu zu rendern.

### Kapitelmarken und Abnahme der Reihe

Jede Kapitelmarke beginnt mit der jeweiligen Ansage. Startzeiten aus den tatsächlichen
zusammengefügten Segmenten bestimmen; zusätzlich die bisherigen Szenenzeiten um den Start
ihres Einzelfilms verschieben. Nicht die Tabellenzeiten oben abschreiben. Die Beschreibung
bekommt sieben Hauptmarken, die erste `0:00`, und je Kurs seinen Link
`https://pfarrergraf.github.io/schachcoach/#kurs=<id>`. Zeitmarken auf ganze Sekunden abrunden;
alle Kapitel müssen mindestens zehn Sekunden auseinanderliegen. Quellen pro Kurs, Hinweis
auf Stimme B und ein allgemeiner Mitspiellink bleiben erhalten.

Abnahme vor Übergabe: ffprobe für Maße, Bildrate, beide Spuren und Gesamtdauer; Tonprüfung
über die verschobene Zeitleiste einschließlich Ansagen; keine gesprochene Szene ohne Ton.
Die sieben Ansagen und jeden Übergang tatsächlich anhören, Bilder unmittelbar vor und nach
jedem Schnitt ansehen. Kein abgeschnittener Satz, kein hörbarer Knackser, keine schwarzen
Zwischenbilder und kein wachsender Tonversatz. Kapitelmarken am fertigen MP4 prüfen.
Zusätzlich Einstieg, Frage/Auflösung und Schluss stichprobenartig prüfen. Für den späteren
Zusammenbau passende Tests für Reihenfolge, fehlende/veraltete Quellen, Zeitverschiebung
und einen kurzen echten Zusammenschnitt vorsehen. Hochladen bleibt beim Eigentümer.

### Technische Vorprüfung und Gesamtzeitleiste

`reihenplan(index, quellen)` aus `tools/kurs-film.mjs` berechnet den Plan als reine Funktion.
Es schreibt keine Dateien und startet keinen Zusammenbau. `quellen` ist nach Kurs-ID
geordnet. Jeder Eintrag enthält `film:{sekunden,sha256}`, `ansage:{sekunden,sha256,stimme:'B'}`,
`bericht` (Inhalt der `render.json`), `kennung` (frisch berechnete `serienkennung` der
Querfassung mit Ton) und `zeit` (Einzelzeitleiste). Segmentdauern sind die tatsächlich
gemessenen Dauern der fertigen Segmente; bei der Ansage also einschließlich Atempause.

Die Vorprüfung verweigert fehlende Ansagen, veraltete Kennungen, fehlgeschlagene Tonprüfungen,
abweichende Dauern und lückenhafte Zeitleisten. Sie wählt die geprüften Bauernendspiele nach
Rang und liefert `segmente` mit Herkunft, `kapitel` ab Ansagebeginn mit abgerundeten
YouTube-Marken und `zeitleiste` mit verschobenen Szenen einschließlich Ansagen.
Alle Kapitel sind mindestens zehn Sekunden lang. Die Eingaben bleiben unverändert.

Die reine Funktion prüft gelieferte Werte. Der Dateiaufrufer `reihendateien(...)` liest
Film, Zeitleiste und Renderbericht frisch ein, berechnet SHA256 speichersparend aus den
Film-/Ansagedateien und die aktuelle `serienkennung` aus Kurs, Renderer und Stimme-B-Export.
Er vergleicht den Kursstand mit main sowie Film-/Zeitleistendateistand mit dem erfolgreichen
Renderbericht. ffprobe misst Container- und Spurdauern; genau eine Bild- und eine Tonspur
sind erforderlich, mit höchstens 0,1 Sekunden Abweichung. Änderungen während der Vorprüfung
werden über erneute Kennung und Dateistand erkannt. Die Vorprüfung erzeugt keine Filme.

Aufruf (JSON auf stdout; Ausgabe bei Bedarf außerhalb des Repos umleiten):

```sh
node tools/kurs-film.mjs --reihenplan \
  --film-dir /tmp/schachcoach-kurse/film \
  --stimme-dir /pfad/zum/externen/stimme-export \
  --ansagen /pfad/zu/ansagen/index.json
```

Der Ansagen-Index hat die Form `{"v":1,"stimme":"B","segmente":{"n-opposition":"n-opposition.mp4",…}}`.
Er muss alle geprüften Bauernendspiele enthalten. Die Dateinamen zeigen auf bereits fertige
Bild-/Tonsegmente einschließlich Atempause, relativ zum Index oder absolut. Reine Tonclips
reichen hier nicht. Der Index erklärt die Herkunft als Stimme B; eine Stimmerkennung findet
nicht statt. Fehlende Segmente führen zum Abbruch. Jeder ausgegebene Planabschnitt enthält
den absoluten Dateipfad, frische SHA256 und gemessene Dauer.

Nach erfolgreicher Prüfung trägt die Ausgabe `codecGeprueft:true` und `segmentformat`
mit den verglichenen Bild-/Tonparametern. Jedes Segment braucht H.264 in 1920×1080,
yuv420p, 30 fps und AAC-LC. Codec, Profil, Codec-Tag, Zeitbasis und SHA256 der
Codec-Konfiguration müssen zwischen allen Filmen und Ansagen übereinstimmen; beim Bild
zusätzlich Level, Seitenverhältnis und Halbbildfolge, beim Ton Abtastrate, Kanäle und
Kanalanordnung. Fehlende Angaben führen zum Abbruch. Die Prüfung ist bewusst streng:
Auch möglicherweise umpackbare Unterschiede werden gemeldet statt ungeprüft akzeptiert.
Das erste Videopaket muss ein Schlüsselbild mit Präsentationszeit null (Toleranz 1 ms)
sein. Negative Dekodierzeiten durch B-Frames sind erlaubt.

Trennererzeugung, Anhören der Ansagen und echter Zusammenschnitt sind weiterhin offen.
Unmittelbar vor dem späteren Zusammenbau erneut prüfen; `codecGeprueft` beschreibt die
Vorprüfung, keine Veröffentlichungserlaubnis oder Abnahme eines fertigen Reihenfilms.
Tests: `tests/kurs-film-reihe.test.mjs`, einschließlich falscher Zeitbasen, abweichender
Codec-Konfiguration und fehlender Schlüsselbilder. Der echte Segmenttest kürzt den externen
Film `n-opposition.quer.mp4` zweimal per Streamkopie nach `/tmp` (kein Rendern), liest beide
MP4 mit ffprobe und vergleicht ihre Formate. Fehlen externer Film oder ffmpeg/ffprobe,
überspringt er diese Probe mit Hinweis; Unterprozessfehler bleiben sichtbar.
ffprobe wird zusätzlich zum bestehenden Node.js-/Filmwerkzeug benötigt; keine neuen npm-Pakete.
