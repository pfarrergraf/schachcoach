# Zum Schachcoach beitragen

Du kannst Fehler melden, Lehrtexte verbessern, Lektionen vorschlagen und Code beitragen. Beschreibe jeweils ein
konkretes Problem und das gewünschte Verhalten. Ein kleiner, vollständig geprüfter Beitrag lässt sich gut besprechen.

Verbindliche Projektregeln stehen in [AGENTS.md](AGENTS.md). Der [Verhaltenskodex](CODE_OF_CONDUCT.md) gilt auch für
Issues und Reviews. Sicherheitslücken und versehentlich veröffentlichte persönliche Daten meldest du nach
[SECURITY.md](SECURITY.md).

## Einstieg

Lies den [Überblick](README.md), die [Architektur](docs/architektur.md) und für Lehrmaterial die
[Lektionsanleitung](lessons/ANLEITUNG.md). [Vorlagen für Lektion und Aufgabe](lessons/VORLAGE.md) zeigen die Formate.
Der [Plan](docs/vision-2500/PLAN.md) beschreibt geplante Erweiterungen; ein Planeintrag bedeutet noch keine fertige
Funktion.

Die App besteht aus statischen Dateien und JavaScript-Modulen. Sie braucht keine Build-Kette und keine
CDN-Abhängigkeit zur Laufzeit. Stockfish läuft im Browser, Lektionsbewertungen sind vorberechnet. Füge keine
Sprachmodell-Aufrufe zur Laufzeit hinzu. Neue Grafiken entstehen als SVG; PNG ist App-Symbolen vorbehalten.

Für die lokalen Prüfungen brauchst du Node.js mit npm und dem eingebauten Testläufer. Die festgelegte
Entwicklungsabhängigkeit steht in [package.json](package.json). Falls sie fehlt, installierst du sie einmalig mit
`npm install`. Die folgenden Prüfungen brauchen danach weder Netz noch Konto oder GPU.

Zum Ansehen reicht ein statischer HTTP-Server, etwa mit Python 3. In der Spur `os` ist ausschließlich Port 8967
zulässig:

```bash
python3 -m http.server 8967 --bind 127.0.0.1
```

Öffne anschließend `http://127.0.0.1:8967`. Für andere Spuren gilt deren zugewiesener Port.

## Eine Änderung vorbereiten

1. Beschreibe Fehler, Schritte zum Nachstellen und erwartetes Ergebnis. Nutze erfundene Beispieldaten.
2. Ändere nur, was zur Lösung gehört. Behalte vorhandene Modulgrenzen und reine Funktionen bei.
3. Ergänze bei Verhaltensänderungen einen passenden Test unter `tests/`. Prüfe Fehlerfälle und betroffene
   Speicherformate. Bei einer reinen Textkorrektur genügt die inhaltliche Prüfung samt Gate.
4. Schreibe Lehrtexte deutsch, in du-Form und in kurzen Sätzen. Pro Satz ein Gedanke. In Daten steht englische SAN,
   in sichtbaren Texten deutsche Notation (S, L, T, D, K, 0-0).
5. Dokumentiere neue Datenquellen und ihre Nachweise in [docs/lizenzen.md](docs/lizenzen.md). Erhalte vorhandene
   Quellen- und Lizenzhinweise. Offene Rechtefragen müssen vor einer Übernahme geklärt werden.

Keine Schlüssel, Zugangsdaten, persönlichen Links, Kontonamen, Diagnosen oder privaten Partieexporte in Beiträge,
Screenshots oder Protokolle aufnehmen. Persönliche Plan- und Profildaten gehören nicht ins öffentliche Repository.
Nutze keine Live-Daten für Tests. Export- und Speicheränderungen brauchen eine Prüfung mit alten Datenformaten;
die Einzelregeln dazu stehen in AGENTS.md.

## Lektionen und Aufgaben

Jede Lernfrage braucht eine ehrliche Erklärung. Prüfe Hauptzug, gute Alternativen und die ganze Widerlegung.
Zeige nach einem Fehler zuerst die beste Verteidigung und benenne deren Preis. Aussagen über angegriffene,
gedeckte oder gefesselte Figuren müssen zur Stellung passen. Statistische Aussagen stammen nur aus `human.json`.

Nach jeder Änderung an `lessons/*.js` führst du vor dem Gate aus:

```bash
npm run precompute
```

Neue Pakete brauchen Einträge in `lessons.js` und `sw.js`, eine höhere Cache-Version und eine einheitliche Gruppe.
Die [Lektionsanleitung](lessons/ANLEITUNG.md) beschreibt Nebenvarianten und die weiteren Datenprüfungen.
Neue feste gesprochene Texte müssen gemäß AGENTS.md in den Satzvorrat und anschließend nachvertont werden.
Persönliche Texte werden nicht öffentlich vertont. Ohne passenden Clip bleibt der Text sichtbar und stumm.

## Gate vor der Übergabe

Führe im Projektverzeichnis beide Befehle aus:

```bash
node --test tests/*.test.mjs
node tools/check.mjs
```

Das entspricht `npm test` und `npm run check`. Beide Befehle müssen erfolgreich enden. Hinweise in `check` sind nur
an bewusst mit `gambit:true` markierten Gambitzügen zulässig; ein neuer Hinweis ist keine bestandene Abnahme.
Bei Änderungen an der Oberfläche prüfst du zusätzlich die betroffenen Abläufe auf einem schmalen Bildschirm und
mit Tastatur. Notiere im Beitrag, was du geprüft hast und was noch offen ist.

## Übergabe und Spuren

Ein Pull Request beschreibt das Problem, die Änderung und die Prüfungen. Nenne benötigte Einträge in gemeinsamen
Dateien ausdrücklich. Ein grünes Gate erteilt keine Freigabe zum Veröffentlichen; Push, Veröffentlichung und
Hochladen erfolgen nur nach ausdrücklichem Auftrag des Eigentümers.

Für unbeaufsichtigte Spuren gilt zusätzlich der jeweilige Runner-Auftrag: eine Scheibe pro Runde, nur zugewiesene
Dateien, keine Tabu-Pfade, keine Live-Aufrufe. Gemeinsame Dateien ändert der Integrator. Die eigene
TASKS-Checkbox darf nur dann geändert werden, wenn der Auftrag dies ausdrücklich erlaubt. Codex-Spuren schreiben
den Commit-Auftrag und das Beiblatt für den Runner und committen nicht selbst. Bei abweichenden Grenzen gilt der
konkrete Spurauftrag.
