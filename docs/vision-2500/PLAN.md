# Schachcoach 2500 – Plan

Stand 27.12.2026, Fassung 2 nach Gegenprüfung (Abschnitt 12). Auftrag: [AUFTRAG.md](AUFTRAG.md). Regeln:
[AGENTS.md](../../AGENTS.md). Die Arbeitspakete der ersten Stufe stehen als Abschnitte KM, PW, OS und TE in
[TASKS.md](../../TASKS.md).

Alle Zahlen in den Regeln dieses Plans (Schwellen, Fenster, Mindestmengen) sind **Annahmen**. Sie stehen im Code als
benannte Konstanten an einer Stelle je Modul und werden nach den ersten Messungen überprüft.

## 1. Bestand

Geprüft am lokalen Stand `c26f6c3` (neuer als GitHub). Gate: 255 Tests in etwa 38 s, `check` in etwa 2 s, beide grün.

| Bereich | Vorhanden | Lücke |
|---|---|---|
| Fehler in eigenen Partien | `partien.js`: Verlust ab 200 cp aus nicht verlorener Stellung, höchstens 5 je Partie, je Stellung nur ein Eintrag | Keine Ursache; keine vollständige Zählung je Partie und Art |
| Fehlerart | `muster.js`: `einsteller`, `drohung`, `aufgemacht`, `matt`, `geschenk`, `chance`, `stellung`; reine Funktionen | Zeit geht nicht ein; die Hauptvariante wird benutzt, aber nicht gespeichert |
| Kennzahlen | `meine.js`: letzte 100 Partien ohne Bullet, Arten, Phase, `hastig`, `zeitnot`, `verspielt` | Kein Verlauf je Woche, keine Trennung nach Bedenkzeit, kein Ausgangswert |
| Profil vom PC | `tools/meine.py` kennt jeden eigenen Zug mit Verlust, Restzeit und Zugzeit; `profil.js` zeigt Fehlerkarten | Denkfehler nur als freier Text |
| Wiederholung | `lernen.js`: Karten `zug`, `taktik`, `sicher`, `fehler`, `endspiel`; Zeitplan nach Art von FSRS mit festen Werten | Antwortprotokoll `{t,k,y,o,s,u?}` ohne Karten-Kennung, ohne Tipp, ohne Fehlversuche |
| Tagesplan | `plane(stand, kat, {minuten, fokus, fehlerGewicht, schritte, …})` | `fokus` filtert nur Eröffnungsgruppen; kein Kompetenzbezug; einziger allgemeiner Zugang ist `schritte` |
| Aufgaben | `puzzles.json`: 8191 Aufgaben mit Wertung und 51 Themen, CC0; die Partiequelle wird beim Bau verworfen | Keine Prüfmenge; gesehene Aufgaben sind nicht verzeichnet |
| Sicher oder Falle | Karte `sicher`: „Falle“ ist der erste Zug einer Aufgabe, „sicher“ sind Lösungen, Buch- und Partiezüge | Urteile nicht mit Stockfish belegt (manche Stellung ist schon vorher verloren); sicherer und fehlerhafter Zug stammen nie aus derselben Stellung |
| Lektionen | 144 Lektionen, 170 Widerlegungen | `check.mjs` bewertet nur den ersten Zug einer Widerlegung (offen: Z7) |
| Einfuhr | Lichess (OAuth), PGN-Dateien | Chess.com |
| Gegner | `human.json` für 1200 bis 1499 | Keine Bänder darüber |
| Gemeinschaft | README, Lizenz | Keine Beitragsregeln, keine Vorlagen, keine CI |
| Öffentliches Repository | Kein Schlüssel, keine Adresse gefunden | Spielername in `tools/meine.py`, persönliche Angaben zur Spielstärke in `docs/forschung/`, Vorname in mehreren Dateien: Entscheidung des Eigentümers nötig |

### Datenvertrag, auf den die neuen Module bauen

- Fehlereintrag (`sc-partien`, Speicher `e`): `fen, san, id` (Partie), `at, sp` (Bedenkzeitklasse), `vor, nach` (cp aus
  eigener Sicht), `art, ph, lg, zug` (eigene Zugnummer), `rk`. Nur mit Uhr: `rest` (Sekunden nach dem Zug). Nur mit
  Uhr und ab dem zweiten eigenen Zug: `dauer` (Sekunden).
- Partie (Speicher `g`): `mv` (Züge), `me, win, el, ge, t0, inc` (Sekunden), `ck` (eigene Restzeiten je Zug), `n`
  (gefundene Fehler, höchstens 5).
- Mittlere Zugzeit, Grundzeit und Zahl der eigenen Züge kommen aus der Partie, nicht aus dem Fehler. Jede Funktion,
  die sie braucht, bekommt die Partie als zweiten Parameter und liefert ohne sie „unbekannt“.

## 2. Zielarchitektur

Drei neue Module aus reinen Funktionen und zwei Dateien mit geprüften Stellungen. Sie hängen an vorhandenen
Schnittstellen und brauchen in `app.js` nur schmale Aufrufe.

```text
partien.js (Fehler, Partie) ──► diagnose.js ──► kompetenz.js ◄── lernen.js (Antworten)
muster.js (Art)                   Ursache          Modell v1
meine.js, Profil vom PC ─────────────────────────►   │
                                                     ▼
kontrast.json, pruef.json ──► transfer.js: Kur, Prüfung, Status ──► plane(…, {schritte})
```

| Baustein | Aufgabe | Speicher |
|---|---|---|
| `diagnose.js` | Hypothesen zur Ursache eines Fehlers, Selbstauskunft, Zählung | Feld `ur` am Fehler, `us` für die Selbstauskunft |
| `kompetenz.js` | Belege aus Übung, Partie und Prüfung je Kompetenz, Unsicherheit, Rangfolge, Empfehlung | `sc-kompetenz`, Version 1, Teil des exportierbaren Stands |
| `transfer.js` | Kur zusammenstellen, Prüfung bauen und werten, Status einer Schwäche führen | in `sc-kompetenz` |
| `kontrast.json` | Übungspaare: dieselbe Stellung mit einem sicheren und einem fehlerhaften Zug, mit Bestrafung | Datei, vom Werkzeug erzeugt |
| `pruef.json` | Prüfpaare und Prüfaufgaben aus Partien und Stellungen, die im Training nicht vorkommen | Datei, vom Werkzeug erzeugt, wird erst zur Prüfung geladen |

Grundsätze: reine Funktionen ohne Zugriff auf DOM und Speicher; die Zeit kommt als Parameter; jedes Format trägt `v`;
je Versionssprung eine getestete Migration, auch für Export und Import; nichts Persönliches in Dateien des
Repositorys; Texte zu persönlichen Diagnosen werden nie vertont.

## 3. Kompetenzmatrix (Modell v1)

Zehn Kompetenzen. Die 23 Fähigkeiten des ursprünglichen Auftrags sind zugeordnet und werden erst getrennt, wenn es
dafür eine eigene Messung gibt.

| Kennung | Kompetenz | Enthält aus dem Auftrag | Beleg aus Partien | Beleg aus Übung | Prüfung | Setzt voraus |
|---|---|---|---|---|---|---|
| `sicherheit` | Kontrolle vor dem Zug | Brettübersicht, ungedeckte Figuren | Arten `einsteller`, `aufgemacht` | Karte `sicher`, Übungspaare | Prüfpaare | – |
| `drohung` | Drohungen des Gegners erkennen | Gegnerische Drohungen, Prophylaxe, Verteidigung | Arten `drohung`, `matt` | Form „Bestrafe den Zug“, später Drohungs-Labor | „Was droht?“ an unbekannten Stellungen | `sicherheit` |
| `taktik` | Eigene Möglichkeiten nutzen | Taktische Motive, Angriffsführung | Arten `chance`, `geschenk` | Karte `taktik`, Musterblitz | Prüfaufgaben ohne Themenangabe | `sicherheit` |
| `matt` | Mattbilder | Mattbilder | Verpasstes Matt | Mattprüfung, Mattaufgaben | Prüfaufgaben mit Matt | – |
| `rechnen` | Varianten berechnen | Variantenberechnung, Kandidatenzüge, Visualisierung | erst in Stufe 2 messbar | Rechen-Labor (Stufe 2) | Ganze Variante ohne Brettbewegung | `taktik` |
| `eroeffnung` | Repertoire verstehen und behalten | Eröffnungsverständnis, Zuggedächtnis | Fehler in der Eröffnungsphase | Karte `zug`, Kofferpacken, Kapitel | Prüfstellungen der Kapitel | – |
| `plan` | Pläne im Mittelspiel | Stellungsbewertung, Bauernstrukturen, Figurenaktivität, Positionsspiel, Planung, Abtausch | Art `stellung` im Mittelspiel | Planlektionen, später Strategie-Labor | Planfragen mit mehreren richtigen Antworten | – |
| `verwerten` | Vorteil verwerten | Vorteilsausnutzung | `verspielt`: ab +300 nicht gewonnen | Ausspielen gegen den Coach | Gewinnstellung gegen Stockfish gewinnen | `sicherheit` |
| `endspiel` | Endspieltechnik | Endspieltechnik | Fehler in der Endspielphase | Karte `endspiel` | Grundstellungen ohne Hilfe | – |
| `zeit` | Zeit einteilen, unter Druck entscheiden | Zeitmanagement, Entscheiden unter Zeitdruck | `hastig`, `zeitnot`, Niederlagen auf Zeit | Ernstfall-Uhr | Kennzahlen aus Partien | – |

### Schätzung

Je Kompetenz drei getrennte Kanäle. Sie werden nie zu einer Zahl verrechnet.

- **Übung:** nur die erste Begegnung mit einer Aufgabe, ohne Tipp, aus den letzten 60 Tagen. Wiederholungen derselben
  Karte messen das Behalten und zählen hier nicht. Ausgewiesen werden Anteil, Bereich (Wilson, 80 %) und Anzahl.
- **Prüfung:** Ergebnisse der Prüfungen mit Datum, je Urteilsklasse getrennt.
- **Partie:** gezählte Fehler der zugeordneten Arten je 100 eigene Züge, ohne Bullet, je Bedenkzeitklasse getrennt.
  Gezählt wird, was die Auswertung findet: Verlust ab 200 cp aus nicht verlorener Stellung, höchstens 5 je Partie.
  Diese Zählung ist vor und nach einer Kur dieselbe und deshalb vergleichbar; sie ist keine vollständige Fehlerzahl.

Unter 20 ersten Begegnungen oder 1.500 eigenen Zügen zeigt die App „zu wenig Daten“ statt einer Einstufung. Kommt die
Zählung alter Partien nur aus dem Fehlervorrat, ist sie als ungenau markiert. Ein Profil vom PC hat Vorrang, denn
`tools/meine.py` kennt jeden Zug.

### Rangfolge und Fokus

Nutzen einer Kompetenz = Partiequote × mittlerer Verlust dieser Fehler in cp × Anteil der Ursachen, die sich üben
lassen. Eine Kompetenz, deren Voraussetzung im Training ist, rückt hinter die Voraussetzung. Höchstens zwei Kuren
laufen gleichzeitig.

## 4. Diagnose (v1)

Geschlossene Liste der Ursachen. Was sich aus Daten ableiten lässt, ist eine Hypothese mit Begründung. Fehlen die
Daten, lautet das Ergebnis `unbekannt`. Der Rest kommt nur aus der Selbstauskunft.

| Kennung | Ursache | Ableitung | Braucht |
|---|---|---|---|
| `zeitnot` | Unter Zeitdruck entschieden | Restzeit unter 30 s oder unter 10 % der Grundzeit | `rest`, Partie |
| `vorschnell` | Zu schnell gezogen | Zugzeit höchstens 2 s oder unter 40 % der eigenen mittleren Zugzeit dieser Partie, Restzeit nicht knapp | `dauer`, Partie |
| `gier` | Material genommen, Antwort nicht geprüft | Fehlzug schlägt (aus Stellung und Zug), Art `einsteller`, `aufgemacht` oder `matt` | – |
| `nicht_gesehen` | Drohung oder Schlagzug nicht gesehen | Art `einsteller`, `drohung`, `aufgemacht`, `matt`, keine der Regeln darüber | – |
| `nicht_gesucht` | Eigene Möglichkeit nicht gesucht | Art `chance`, `geschenk` | – |
| `verwertet_nicht` | Gewinnstellung ungenau gespielt | `vor` ab +300, `nach` unter +100 | – |
| `plan_fehlt` | Plan nicht gekannt | Art `stellung`, keine der Regeln darüber | – |
| `falsch_bewertet` | Gesehen, aber falsch bewertet | nur Selbstauskunft | – |
| `verwechselt` | Mit ähnlicher Stellung verwechselt | nur Selbstauskunft | – |
| `nicht_vorstellbar` | Endstellung nicht vor Augen | nur Selbstauskunft | – |
| `unbekannt` | Keine Aussage möglich | Daten fehlen | – |

„Zwischenantwort übersehen“ ist erst ableitbar, wenn die Auswertung die Hauptvariante am Fehler speichert. Das gehört
in Stufe 2 zum Rechen-Labor.

Selbstauskunft: nach einer Fehlerkarte eine Frage mit einem Tipp („Was war los?“: nicht gesehen, gesehen und falsch
bewertet, zu schnell, Zeitnot, weiß nicht). Sie ist freiwillig und überstimmt die Hypothese. `tools/meine.py` ordnet
den freien Text der Erklärkarten denselben Kennungen zu.

Priorität einer Ursache = Häufigkeit × mittlerer Verlust × Anteil in den letzten 30 Partien.

## 5. Erste vertikale Umsetzung: Kontrolle vor dem Zug

Vom Fehler in einer echten Partie bis zur unabhängigen Prüfung, für die Kompetenz `sicherheit` mit `drohung`.

1. **Fehler:** `partien.js` findet ihn, `muster.js` nennt die Art.
2. **Diagnose:** `diagnose.js` bildet die Hypothese, die Fehlerkarte fragt einmal nach.
3. **Profil:** `kompetenz.js` zeigt die Quote je 100 Züge mit Bereich und Datenmenge und hält den Ausgangswert fest.
4. **Kur** aus fünf Formen (`transfer.js`):

| Form | Inhalt | Quelle |
|---|---|---|
| A Original | In der eigenen Stellung den besseren Zug finden | Karte `fehler` (vorhanden) |
| B Bestrafe den Zug | Die Stellung nach dem eigenen Fehlzug aus Sicht des Gegners: finde die Widerlegung | Stockfish im Browser |
| C Neu | Unbekannte Stellungen: „Ist dieser Zug sicher?“ | Karte `sicher` (vorhanden), `kontrast.json` |
| D Kontrast | Dieselbe Stellung einmal mit einem sicheren und einmal mit einem fehlerhaften Zug | `kontrast.json` |
| E Ernstfall | Die Stellung gegen den Coach ausspielen | Partie mit Coach (vorhanden) |

5. **Prüfung:** 24 unbekannte Paare aus `pruef.json`, 12 sicher und 12 fehlerhaft, ohne Tipp, Rückmeldung erst am Ende,
   Zeit je Antwort wird gemessen. Wer „Fehler“ sagt, zeigt den bestrafenden Zug; nur dann zählt die Antwort. Bestanden
   ab 20 richtigen, davon mindestens 9 je Urteilsklasse. Jede Prüfung zieht neue Paare, kein Paar kommt zweimal.
   Höchstens eine Prüfung je Kompetenz in 7 Tagen. Ist der Vorrat erschöpft, sagt die App das.
6. **Status** der Schwäche:

| Status | Bedingung |
|---|---|
| `offen` | zu wenig Daten |
| `beobachtet` | Daten reichen, nicht im Fokus |
| `training` | Kur läuft, Ausgangswert steht fest |
| `uebung_sitzt` | Prüfung zweimal bestanden, dazwischen mindestens 7 Tage |
| `hinweis` | wie zuvor, die Partiequote seit Kurbeginn liegt unter dem Ausgangswert, der Unterschied ist aber noch nicht belegt |
| `behoben` | wie zuvor, mindestens 20 Partien seit Kurbeginn, und der Rückgang ist belegt |
| `rueckfall` | nach `behoben` liegt die Quote der letzten 40 Partien wieder beim Ausgangswert oder darüber |

Ausgangswert: Partien derselben Bedenkzeitklasse aus den 90 Tagen vor Kurbeginn, mindestens 1.500 eigene Züge.
Belegt heißt: Ein exakter Vergleich der beiden Zählungen (bedingter Binomialtest, einseitig) ergibt höchstens 10 %
Irrtumswahrscheinlichkeit. Bei üblichen Quoten braucht das etwa 35 bis 40 Partien. Bis dahin zeigt die App `hinweis`
und sagt, wie viele Partien noch fehlen.

`uebung_sitzt` ohne belegten Rückgang ist genau der Fall „in der Analyse klar, in der Partie wieder übersehen“. Dann
wechselt die Kur die Form: mehr B und E statt weiterer Paare, dazu eine Regel für die nächsten Partien als Planschritt.

### Geprüfte Stellungen (`kontrast.json`, `pruef.json`)

Quelle sind Lichess-Aufgaben (CC0), die **nicht** in `puzzles.json` stehen. Die Stellung einer Aufgabe ist die Stellung
vor dem Fehler des Gegners, der erste Zug ist dieser Fehler. Ein Paar entsteht nur, wenn Stockfish (Tiefe 20) alles
belegt:

- Die Stellung ist vor dem Zug offen: zwischen −300 und +300 cp aus Sicht des Ziehenden.
- Der fehlerhafte Zug verliert mindestens 200 cp gegenüber dem besten, und die Bestrafung ist die Lösung der Aufgabe.
- Der sichere Zug verliert höchstens 30 cp, lässt die Stellung über −150 cp, und er sieht riskant aus: Er schlägt oder
  zieht auf ein angegriffenes Feld. Gibt es keinen solchen Zug, entfällt die Stellung.
- Über die ganze Datei sind Schlagzüge und Schachgebote in beiden Urteilsklassen etwa gleich häufig (Abweichung
  höchstens 10 Punkte), damit die Oberfläche das Urteil nicht verrät.

Trennung: Übungs- und Prüfdatei stammen aus verschiedenen Partien (Feld `GameUrl` der Lichess-Tabelle) und teilen
keine Stellung. Keine Aufgabe und keine Stellung aus `puzzles.json` kommt in `pruef.json` vor. Ein Test im Gate prüft
das. Die Trainingswege der App bleiben dadurch unverändert. Die Wertung der Aufgabe wird nur mitgeführt; sie gilt
nicht als Schwierigkeit der Ja-Nein-Frage.

Eintrag eines Paars: `[id, partie, fen, zug, urteil, strafe]`. Dazu enthält `pruef.json` Prüfaufgaben im Format von
`puzzles.json` für spätere Prüfungen zu `taktik` und `matt`.

## 6. Arbeitspakete mit Abnahme

Stufe 1 (30 Tage). Abnahme heißt immer auch: Gate grün, keine neuen Hinweise in `check`.

| Paket | Inhalt | Messbare Abnahme |
|---|---|---|
| KM.1 | `kompetenz.js`: Liste, Zuordnungen, Modell v1, Kanäle, `stand()`, `rang()` | Tests: jede Fehlerart und jede Kartenart ist zugeordnet; der Bereich wird mit mehr Daten enger; unter der Mindestmenge „zu wenig Daten“; Voraussetzung ordnet vor; höchstens zwei Kuren |
| KM.2 | Vergleich zweier Zählungen (bedingter Binomialtest) und Simulation von Lernertypen | Test gegen fünf von Hand gerechnete Fälle; bei gleicher wahrer Quote meldet die Simulation in höchstens 12 % der Läufe „belegt“; ausgehend von `training` mit 40 Ausgangspartien ändert eine Partie mit 5 Fehlern den Status nicht |
| KM.3 | `diagnose.js` mit Partie als Kontext, Selbstauskunft, Zählung | Je Ursache der Tabelle ein Testfall; ohne Uhr oder ohne Partie `unbekannt` statt einer Zeit-Ursache; Selbstauskunft überstimmt |
| KM.4 | `transfer.js`: Kur, Prüfung ziehen und werten, Status | Jeder Übergang der Statustabelle getestet; eine Prüfung enthält nie ein schon gezogenes Paar; Bestehensregel mit Grenzfällen (20 richtig, aber 8 in einer Klasse) |
| KM.5 | `empfehlung(modell, minuten)`: Planschritte für 5, 15, 30, 45, 60, 90 Minuten im Format von `schritte` | Summe der Schritte je Budget höchstens das Budget; bei `uebung_sitzt` ohne Rückgang wechselt die Form; `plane` nimmt die Schritte ohne Änderung an `lernen.js` an (Test ruft `plane` auf) |
| KM.6 | `docs/kompetenz.md`: Formate, Regeln, Annahmen, Einhängepunkte für TE | Jede Konstante mit Wert und Begründung; Liste der nötigen Änderungen an gemeinsamen Dateien |
| PW.1 | Widerlegungen ganz prüfen (Z7): Werkzeug rechnet jede Stellung der Folge vor, `check.mjs` liest die Werte | Alle 170 Widerlegungen erfasst; Fehler, wenn ein Zug des Bestrafenden mehr als 60 cp gegenüber dem besten verschenkt oder wenn ein Wert fehlt; Liste im Statusbericht, wo der Verteidiger nicht die beste Verteidigung spielt (kein Hinweis in `check`) |
| PW.2 | Befunde aus PW.1 in den Lektionen beheben, nach AGENTS.md „Widerlegungen ehrlich zeigen“; geht zusammen mit PW.1 nach `main`, damit das Gate grün bleibt | `check` ohne Fehler; je geänderte Lektion eine Zeile im Statusbericht mit altem und neuem Wert |
| PW.3 | Werkzeug `tools/kontrast.mjs`, Dateien `kontrast.json` und `pruef.json` | Je Datei mindestens 600 Stellungen mit beiden Urteilen, `pruef.json` dazu mindestens 600 Prüfaufgaben über alle Wertungsbänder; Regeln aus Abschnitt 5 je Eintrag belegt (Werte liegen bei) |
| PW.4 | Test der Trennung | Test schlägt fehl bei gemeinsamer Aufgabe, Partie oder Stellung zwischen Prüfdatei und Übungsdatei oder `puzzles.json`; Anteile von Schlagzug und Schach je Klasse im Rahmen |
| OS.1 | Fundliste zum Datenschutz `docs/vision-2500/datenschutz.md` | Fundstellen ohne Werte, je Fund ein Vorschlag; nichts gelöscht, nichts umgeschrieben |
| OS.2 | Lizenzverzeichnis `docs/lizenzen.md` | Jede Datenquelle, jedes Modell, jede Bibliothek mit Lizenz und Fundstelle; Unklares als offen markiert |
| OS.3 | Architekturübersicht `docs/architektur.md` | Jedes Modul der Wurzel mit Aufgabe, Exporten, Speicher |
| OS.4 | `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, Vorlagen für Lektion und Aufgabe | Vorhanden, deutsch, verweisen auf Gate und Regeln |
| OS.5 | Entwürfe für Issue- und PR-Vorlagen und CI unter `docs/vision-2500/github/` | CI mit Pfadfilter, Abbruch älterer Läufe, Cache; nichts unter `.github/` |
| TE.1 | Antwortprotokoll erweitern (Karte, Tipp, Fehlversuche, Kompetenz), Stand Version 2 mit Migration, auch für Export und Import | Alter Stand und alter Export laden verlustfrei; Test der Migration; Minuten je Kompetenz ableitbar |
| TE.2 | Partie-Zählung: je neu ausgewerteter Partie Fehler je Art und Zahl eigener Züge speichern; alte Partien aus dem Vorrat nähern und als ungenau markieren | Keine Neuauswertung alter Partien nötig; Test mit alter und neuer Partie |
| TE.3 | Fortschritt: Kompetenzprofil mit Bereich und Datenmenge | Test: unter der Mindestmenge keine Einstufung |
| TE.4 | Fehlerkarte: Frage zur Ursache; Kur und Prüfung als Ablauf | Ablauf vom Fehler bis zum Prüfungsergebnis im Test; feste Texte in `saetze.js`, persönliche Texte stumm |
| TE.5 | Heute: `empfehlung` speist `plane` | Test: zwei verschiedene Profile ergeben verschiedene Tagespläne |
| TE.6 | Messung: Verlauf je Woche und Bedenkzeitklasse, Ausgangswert, Minuten je Kompetenz | Kennzahlen je Klasse getrennt; Ausgangswert bleibt fest; Profil vom PC hat Vorrang |
| TE.7 | Offline: neue Dateien in `sw.js`, `pruef.json` erst zur Prüfung laden | Test der Dateiliste; Startgröße wächst um höchstens 60 kB |

Reihenfolge: KM, PW und OS laufen gleichzeitig (getrennte Dateien, die Module der App sind für sie nur lesbar). TE
beginnt, wenn KM und PW auf `main` sind, und ist die einzige Spur, die `app.js`, `lernen.js`, `partien.js`,
`index.html`, `style.css` und `sw.js` ändert. Nach TE prüft der Integrator im Browser (Handy hell und dunkel, keine
Konsolenfehler), dann folgt die Abnahme am Gerät. Vorher wird nichts veröffentlicht.

## 7. Fahrplan

| Zeitraum | Ziel | Inhalt |
|---|---|---|
| 30 Tage | Ein Kreislauf läuft und misst | KM, PW, OS, TE; Abnahme des Piloten; Ausgangswerte stehen |
| 90 Tage | Die vier Fähigkeiten mit dem größten Nutzen sind im Kreislauf | Drohungs-Labor (ruhige Stellungen, „Was droht?“ über den Freizug aus `muster.js`); Rechen-Labor (ganze Variante ohne Brettbewegung, Wertung der ganzen Rechnung, Hauptvariante am Fehler speichern); Verwerten (eigene verspielte Stellungen gegen den Coach); Kapitel London und Slawisch nach dem Probekapitel; Gegnerbänder 1500 bis 1900 aus Partiedaten; Einfuhr von Chess.com; Start unter 0,3 s (L1.3); Forschungsstand mit geprüften Quellen |
| 180 Tage | Lehrplan bis 2000 mit Prüfungen | Strategie-Labor zu den Strukturen des Repertoires; Meisterpartien zum Mitraten; Stufenprüfungen 1400, 1600, 1800, 2000; Freigabeschlange und Probelauf für Videos; Entwurf der Studie |
| 365 Tage | Wirkung belegt, Gemeinschaft trägt bei | Studie über 12 Wochen mit Freiwilligen (Einwilligung, nur Exportdateien, Abbrüche werden berichtet); Lehrplan 2000 bis 2200; Gegner bis 2500; Beitragsweg für Trainer ohne Programmierkenntnis |

Stufen des Lehrplans: Die vier Stufen aus `docs/forschung/lehrplan.md` gelten weiter. Aufstieg nur über bestandene
Prüfungen, Rückstufung über die Partiequote. Die Bereiche 2000 bis 2500 sind didaktische Stufen ohne behauptete
Entsprechung zu einer Wertungszahl und bleiben bis zum Beleg der unteren Stufen ein Gerüst.

## 8. Quellen und Bausteine

| Baustein | Zweck | Lizenz | Stand |
|---|---|---|---|
| Stockfish | Bewertung, Prüfung | GPL-3.0 | vorhanden |
| chess.js | Regeln | BSD-2-Clause | vorhanden |
| Lichess-Aufgaben | Aufgaben, Übungs- und Prüfpaare | CC0 | vorhanden |
| Lichess-Partiedatenbank | `human.json`, Gegnerbänder | CC0 | vorhanden für 1200 bis 1499 |
| Lichess-Tablebase | Endspielurteile | in OS.2 zu klären | genutzt in E2 |
| Broadcast-Partien | `elite.json`, Meisterpartien | CC BY-SA 4.0 | vorhanden |
| FSRS (open-spaced-repetition) | Zeitplan mit angepassten Werten | in OS.2 zu klären | Stufe 2: prüfen, ob eigene Werte aus dem Antwortprotokoll besser sind |
| Maia, Maia-2 | Menschliche Zugwahl je Wertung, nur zur Herstellung | in OS.2 zu klären | Stufe 2: Eignung und Lizenz prüfen |
| python-chess | Werkzeuge am PC | GPL-3.0 | vorhanden |
| Qwen3-TTS, Whisper, ffmpeg | Stimme, Kontrolle, Video | in OS.2 zu klären | vorhanden |

## 9. Forschungsgrundlage

`docs/forschung/paedagogik.md` bleibt die Grundlage, mit den Evidenzstufen S (Studie), T (Trainererfahrung) und
W (Werkzeug). Für diesen Plan tragen vor allem:

| Aussage | Stufe | Folge im Plan |
|---|---|---|
| Abrufen aus dem Gedächtnis festigt mehr als erneutes Lesen | S | Jede Form fragt, bevor sie zeigt |
| Verteiltes und gemischtes Üben schlägt geblocktes | S | Wiederholung nach Zeitplan, Prüfung ohne Themenangabe |
| Übertragung auf Neues gelingt selten von selbst | S | Eigene Prüfung an unbekannten Stellungen und an Partien |
| Gezieltes Üben an der eigenen Schwäche mit Rückmeldung | S/T | Kur aus der Diagnose statt mehr vom Gleichen |
| Kontrolle vor dem Zug als eigene Fertigkeit | T | Erster Kreislauf |
| Ursachen von Fehlern sind aus Enginewerten nicht ablesbar | Annahme | Hypothese plus Selbstauskunft |

Die genauen Quellen zu Übertragung, Lernen bis zur Beherrschung, Belastung des Arbeitsgedächtnisses und Rechnen im
Schach werden im Paket „Forschungsstand“ (90 Tage) an den Originalen geprüft und in `docs/forschung/` ergänzt. Bis
dahin gelten diese Zeilen als begründete Annahmen.

## 10. Entscheidungen des Eigentümers

Offen und nicht von Spuren zu entscheiden:

1. Öffentliche Angaben zur Person (Spielername im Werkzeug, Angaben zur Spielstärke in der Forschung, Vorname):
   stehen lassen, neutral fassen oder entfernen. Grundlage wird OS.1.
2. Name und Auftritt („Road to 2500“ und andere Vorschläge): erst nach Prüfung der Verfügbarkeit.
3. Kanal für Videos (Z5) und jede Veröffentlichung.
4. Abnahme des Piloten am Handy, danach Freigabe zum Hochladen und zum Nachvertonen der neuen festen Sätze.
5. Studie mit Freiwilligen: ob und mit wem.

## 11. Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| Das Modell täuscht Genauigkeit vor | Bereich und Datenmenge immer zeigen, unter der Mindestmenge keine Einstufung, drei Kanäle getrennt |
| Ein Rückgang ist Zufall | „Behoben“ erst nach belegtem Unterschied, vorher „Hinweis“ mit der Zahl fehlender Partien |
| Prüfung wird mitgeübt | Prüfdatei aus anderen Partien und Stellungen, Test im Gate, kein Paar zweimal |
| Sicher-oder-Fehler prüft nur einen Teil der Fähigkeit | „Fehler“ zählt nur mit bestrafendem Zug; für „behoben“ zählt die Partiequote |
| Die Zählung in Partien ist gedeckelt und unvollständig | Als solche benannt, vor und nach der Kur gleich; genaue Reihe aus dem Profil vom PC |
| Einbau beschädigt laufende Abläufe in `app.js` | Eine Spur, schmale Aufrufe, Browser-Prüfung, Abnahme vor dem Hochladen |
| Schwellen sind geraten | Als Annahme benannt, eine Stelle im Code, Überprüfung nach vier Wochen Daten |
| Zu viel auf einmal | Ein Kreislauf, dann Abnahme, dann der nächste |

## 12. Gegenprüfung vom 27.12.2026

Codex hat Fassung 1 gegen den Code geprüft, danach folgte eine zweite eigene Prüfung. Geändert wurde:

| Befund | Änderung |
|---|---|
| Fehlereinträge sind gedeckelt und je Stellung einmalig; Zeiten sind optional | Datenvertrag in Abschnitt 1; Zählung als gedeckelte Kennzahl benannt; TE.2 speichert je Partie |
| Rückgang auf 60 % ist bei 600 Zügen nicht von Zufall zu trennen | Ausgangsfenster, belegter Unterschied, Zwischenstatus `hinweis` |
| 10 von 12 ist als Ja-Nein-Prüfung zu schwach | 24 Paare, Mindestzahl je Klasse, bestrafender Zug, begrenzte Versuche, kein Paar zweimal |
| Teilung von `puzzles.json` nach Kennung trennt weder Partien noch gesehene Aufgaben | Eigene Prüfdatei aus anderen Aufgaben, Partien und Stellungen; Trainingswege bleiben unverändert |
| „Bester Zug“ ist nicht „sicher“; manche Aufgabenstellung ist vorher verloren | Feste Regeln mit Stockfish-Beleg je Paar, Ausgleich von Schlagzug und Schach |
| Abgezinste Antworten sind keine unabhängigen Versuche | Übungskanal zählt nur erste Begegnungen in einem festen Fenster |
| Mittlere Zugzeit und Hauptvariante stehen nicht am Fehler | Partie als Kontext, `unbekannt` als Ergebnis, „Zwischenantwort übersehen“ nach Stufe 2 |
| Endwert über +150 ist kein Maß für eine Widerlegung | PW.1 prüft den Verlust je Zug gegenüber dem besten und meldet schwächere Verteidigung als Hinweis |
| `fokus` und `fehlerGewicht` steuern keine Kompetenzen | Empfehlung liefert nur `schritte` |
| Export, Offline-Liste und Stimme fehlten in den Paketen | TE.1, TE.4, TE.7 |
| Die Karte `sicher` nutzt schon erste Züge von Aufgaben | Bestand berichtigt; neu ist der Beleg, das Paar aus derselben Stellung und die getrennte Prüfdatei |
| PGN-Einfuhr gibt es schon | Aus dem Fahrplan genommen |
| App-Module waren für Spuren gesperrt, auch zum Lesen | In der Spur-Konfiguration jetzt lesbar und vor Änderung geschützt, bis TE startet |

Nicht übernommen: die Gemeinschaftsarbeit ganz zurückzustellen. OS läuft auf einem anderen Konto nebenher, hält den
Piloten nicht auf und liefert mit OS.1 und OS.2 Grundlagen für offene Entscheidungen.
