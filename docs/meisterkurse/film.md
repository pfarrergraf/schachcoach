# Kursfilme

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
Renderablauf und Probevideos folgen mit KF.1/KF.2; die Umstellung auf KU und die vollständige Filmabnahme mit KF.5.
