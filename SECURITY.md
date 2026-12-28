# Sicherheitsprobleme melden

Hier geht es um Sicherheitslücken und versehentlich veröffentlichte private Daten. Melde gewöhnliche
Funktionsfehler nach [CONTRIBUTING.md](CONTRIBUTING.md). Es gelten [AGENTS.md](AGENTS.md) und der
[Verhaltenskodex](CODE_OF_CONDUCT.md).

## Vertraulicher Meldeweg

Ein eigener privater Kontakt und feste Antwortzeiten sind derzeit nicht festgelegt. Wenn das Repository auf
GitHub unter „Security“ die Funktion „Report a vulnerability“ anbietet, nutze diesen privaten Meldeweg. Ob er
aktiviert ist, muss dort geprüft werden; dieses Dokument bestätigt seine Verfügbarkeit nicht.

Wenn kein privater Meldeweg angeboten wird, eröffne nur ein neutrales Issue, etwa mit dem Titel
„Privaten Kontakt für eine Sicherheitsmeldung gesucht“. Veröffentliche darin keine technischen Angriffsschritte,
betroffenen Konten, persönlichen Links, Schlüssel oder anderen vertraulichen Angaben. Warte mit Details, bis
die Projektverantwortlichen dir einen privaten Kontaktweg mitgeteilt haben.

## Angaben für eine private Meldung

- Betroffener Commit oder App-Stand, Browser und Betriebssystem.
- Betroffene Funktion, erwartetes Verhalten und beobachtete Auswirkung.
- Kleine Anleitung zum Nachstellen mit erfundenen Daten, soweit dies in deiner eigenen lokalen Testumgebung
  möglich ist. Teile nur die notwendigen, bereinigten Ausschnitte.

Schicke keine vollständigen Browser-Speicher, Partiearchive, Profile, persönlichen Pläne, Schlüsseldateien oder
Zugangstoken. Falls solche Daten bereits öffentlich stehen, nenne im privaten Kontakt die Fundstelle, ohne die
Werte zu kopieren. Die Verantwortlichen klären die Entfernung und gegebenenfalls das Ersetzen betroffener
Zugangsdaten. Ein bloßes Löschen im neuesten Commit beseitigt ältere Veröffentlichungen nicht.

## Prüfung und Behebung

Prüfe nur in deiner eigenen lokalen Umgebung mit Testdaten. Greife für eine Meldung nicht auf fremde Konten,
Geräte oder gespeicherte Daten zu. Rufe keine Live-Dienste automatisiert zur Untersuchung auf.

Die App läuft statisch im Browser. Besonders zu beachten sind der Umgang mit importierten Inhalten,
lokal gespeicherten Zugangsdaten, Fortschrittsexporten und dem Offline-Zwischenspeicher. Eine lokale
Speicherung ersetzt keine Prüfung des Datenzugriffs. Der Umfang dieser Hinweise ist keine Zusicherung,
dass der aktuelle Stand frei von Sicherheitslücken ist.

Die Bearbeitung richtet sich zunächst auf den aktuellen Stand von `main`. Es gibt keine zugesagte Pflege
älterer Versionen und keine zugesagte Reaktionsfrist. Projektverantwortliche prüfen die Meldung, stimmen
weitere Angaben über den privaten Kontakt ab und entscheiden über Korrektur und Veröffentlichung.

Eine Korrektur braucht einen passenden Regressionstest ohne echte Nutzerdaten und das vollständige Gate:

```bash
node --test tests/*.test.mjs
node tools/check.mjs
```

Das entspricht `npm test` und `npm run check`. Beide müssen grün sein; die Regeln zu Hinweisen stehen in
AGENTS.md. Eine Meldung selbst braucht keinen Testlauf. Veröffentlichung und Hochladen einer Korrektur
brauchen den ausdrücklichen Auftrag des Eigentümers.
