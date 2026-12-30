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
| TE.7 | Offline: neue Dateien in `sw.js`, `pruef.json` erst zur Prüfung laden | Test der Dateiliste; Startgröße wächst um höchstens 60 kB (ausgeliefert, gzip) |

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

## 13. Blickschule und Eröffnungsbegleiter (Eigentümer 28.12.2026)

Wunsch des Eigentümers: Der Coach zeigt Zug um Zug, wie man eine Stellung prüft, und er begleitet in der Eröffnung.
Beispiel: „Üblich ist hier …e6, aber der Gegner hat …c5 gespielt. Dafür gibt es diese Linie. Das droht in den nächsten
Zügen, das hat er vor, das sind die typischen Pläne.“ Beides zieht Teile aus dem Fahrplan vor (Drohungs-Labor, Kapitel
London) und gehört zum ersten Kreislauf, weil es die Kontrolle vor dem Zug lehrt statt nur abfragt.

**Bestand.** „Zeig mir“-Folgen und das Kapitel `vorstoss` zum Zuschauen; Partie mit Begleitcoach (`coach.js`: Gefahr,
Chance, einziger Zug, Pläne aus der Stellung, gestufte Erinnerung an den Lektionszug); Repertoire-Baum
(`repertoire.json`: je Stellung alle Gegnerzüge mit Anteil bei 1200 bis 1499, ein eigener Zug, Notizen, Lücken `lu`
bei frühem …Db6 im Londoner System); 13 Londoner Lektionen und das Paket `plaene-london`.

**Lücke.** Kein Baustein lehrt die Reihenfolge des Hinsehens. Kein Satz des Coachs deutet den Zug des Gegners
(„er hat …c5 gespielt, das bedeutet …“) und verbindet ihn mit Linie, Drohung und Plan.

**Fairness.** Begleitung gibt es nur im Spiel gegen den Coach und in der Nachbesprechung beendeter Partien. Die App
hilft nie während einer laufenden Partie gegen Menschen, auf keiner Plattform. Es gibt dafür kein Fenster, keine
Einblendung und keine Schnittstelle.

### 13.1 Blickschule

Eine feste Routine nach jedem Zug des Gegners, immer in dieser Reihenfolge:

| Schritt | Frage | Richtige Antwort kommt aus |
|---|---|---|
| 1 Verändert | Was hat sein Zug verändert? Was greift die Figur jetzt an, was deckt sie nicht mehr, welche Linie ist offen? | `chess.js` (Angriffe vor und nach dem Zug) |
| 2 Droht | Was spielt er, wenn ich nichts tue? | Stockfish, vorberechnet: Freizug (Nullzug) und beste Folge |
| 3 Kann ich | Welche Schachs, Schlagzüge und Drohungen habe ich? | `chess.js` (alle Schachs und Schlagzüge), Stockfish für den besten |
| 4 Kontrolle | Mein Zug: Was ist seine stärkste Antwort? Erst Schachs, dann Schlagzüge, dann Drohungen. | Stockfish, vorberechnet: Verlust des gewählten Zugs |

Die Reihenfolge ist Trainererfahrung (Stufe T aus Abschnitt 9), kein Studienbefund. Ob sie wirkt, zeigt der
Partiekanal der Kompetenzen `drohung` und `sicherheit` nach den Regeln aus Abschnitt 5.

Drei Formen:

| Form | Ablauf |
|---|---|
| Z Zuschauen | Der Coach geht die vier Schritte an einer Stellung laut durch, mit Pfeilen. Der Lernende tippt nur weiter. |
| G Geführt | Der Coach stellt die vier Fragen, der Lernende antwortet auf dem Brett: Felder antippen, Zug zeigen oder „nichts droht“. |
| F Frei | Nur die Stellung nach dem Gegnerzug und eine Uhr. Nach dem Zug zeigt der Coach, welcher Schritt den Fehler gefunden hätte. |

Stufe 1 ist Form G mit allen Fragen, Stufe 2 Form G nur mit Schritt 2 und 4, Stufe 3 Form F mit Uhr (Ziel: höchstens
15 Sekunden je Stellung).

Jede Stellung gehört zu einer von drei Klassen. Sie sind gleich groß, damit „es droht immer etwas“ nicht zum Ziel führt:

| Klasse | Bedingung (Stockfish, Tiefe 20, benannte Konstanten) |
|---|---|
| `drohung` | Der Freizug kostet mindestens 200 cp. Der beste Zug ist mindestens 150 cp besser als der drittbeste. Bei bestem Spiel steht es zwischen −150 und +150. |
| `chance` | Der beste Zug ist mindestens 200 cp besser als der zweitbeste und ist Schach, Schlagzug oder Drohung. Es droht nichts: Passen ist weniger als 80 cp schlechter als der zweitbeste Zug (gegen den besten gemessen zählte die verpasste Chance selbst als Drohung). Der zweitbeste Zug steht über −150. |
| `ruhig` | Der Freizug kostet weniger als 80 cp. Die drei besten Züge liegen innerhalb von 50 cp. Es steht zwischen −150 und +150. |

Jede Stellung hat einen bekannten letzten Zug des Gegners, sonst gibt es Schritt 1 nicht. Die Klassen sind nach
Figurenzahl (drei Bänder) und nach Art des Gegnerzugs (Schlagzug, Schach) auf zehn Punkte ausgeglichen, damit die
Klasse nicht am Aussehen zu erkennen ist. Quellen: Lichess-Aufgaben außerhalb von `puzzles.json`, `kontrast.json`
und `pruef.json` (Stellung nach dem ersten Zug und tiefer in der Lösung), der Stellungsbaum `repertoire.json` und
versionierte Meisterpartien. Getrennt nach Aufgabe, Partie und Stellung wie in Abschnitt 5.

Im Einbau gehen eigene Partiefehler der Art „Drohung übersehen“ durch dieselbe geführte Routine; die Drohung
rechnet dort Stockfish im Browser wie schon in `critical()`.

### 13.2 Eröffnungsbegleiter

Eine Schicht über `repertoire.json`. Je eigener Stellung im Baum ein Eintrag:

| Feld | Inhalt | Beleg |
|---|---|---|
| `ueblich` | Der häufigste Gegnerzug an dieser Stelle und sein Anteil | `repertoire.json` (Anteile aus `human.json`) |
| `erkennen` | Was der gespielte Zug bedeutet, aus festen Bausteinen: greift an, gibt frei, öffnet, bereitet vor | Test prüft jede genannte Figur, jedes Feld und jeden Angriff auf dem Brett |
| `zug`, `linie` | Der eigene Zug und die nächsten zwei eigenen Züge gegen die häufigsten Antworten | Baum; jeder Zug höchstens 25 cp schlechter als der beste |
| `droht` | Die Drohung der nächsten Züge, nur wenn der Freizug mindestens 150 cp kostet | Stockfish, Tiefe 18 oder mehr, Werte in `begleiter-wert.json` |
| `gegnerplan` | Was der Gegner mit seinem Aufbau vorhat, ein Satz | von Hand, gegengelesen (GL) |
| `plaene` | Höchstens zwei typische eigene Pläne, mit Verweis auf eine Lektion, wenn es eine gibt | von Hand, gegengelesen (GL) |

Ohne Drohung fehlt das Feld `droht`; der Coach erfindet keine. Texte nennen keine Person und sind neutral gefasst.

Zwei Anwendungen: im Spiel gegen den Coach (Sparring aus `baum.js`: nach jedem Gegnerzug im Baum spricht der Coach
den Eintrag; Stufe „Anstoßen“ zeigt nur `erkennen` und fragt nach dem Zug) und in der Nachbesprechung eigener
Partien (die Stelle, an der der Gegner den häufigsten Weg verließ; gespielter Zug gegen den Zug des Repertoires).
„Du spielst hier meist …“ rechnet die App auf dem Gerät aus den eigenen Partien.

Pilot: Londoner System mit Weiß gegen frühes …c5 (bis Halbzug 8), mit und ohne …Db6, bis Halbzug 16. Das ist die
bekannte Lücke des Repertoires. Weitere Aufbauten (…Lf5, …g6, …e6 mit …Ld6, …Sc6) und die Systeme mit Schwarz
folgen erst nach der Abnahme des Piloten.

### 13.3 Arbeitspakete mit Abnahme

| Paket | Inhalt | Abnahme |
|---|---|---|
| BS.1 | `blickschule.js`: die vier Schritte einer Aufgabe mit erwarteten Antworten, Wertung einer Antwort | Test an 30 von Hand geprüften Stellungen, darunter Abzugsangriff, Fesselung, en passant, Umwandlung, Rochade |
| BS.2 | `tools/blickschule.mjs` erzeugt `blickschule.json` und `blickschule-wert.json` | 90 Stellungen, 30 je Klasse, jede Bedingung mit Tiefe 20 belegt; Test prüft Klassen, Ausgleich und Trennung von den anderen Dateien |
| BS.3 | Zwölf Folgen zum Zuschauen, vier je Klasse, Sätze aus festen Bausteinen | Test prüft jeden Satz gegen das Brett; kein Satz ohne Baustein |
| BS.4 | Stufen, Bestehen, Zuordnung zu den Kompetenzen aus `kompetenz.js` | Aufstieg ab 80 % bei mindestens acht je Klasse; Simulation: wer immer „Drohung“ oder immer „nichts“ sagt oder rät, steigt nicht auf |
| BS.5 | `docs/blickschule.md`: Formate, Regeln, Konstanten mit Begründung, Liste der Aufrufe für den Einbau, Liste der festen Sätze | Test hält Dokument und Konstanten gleich |
| LB.1 | `begleiter.js`: Eintrag zur Stellung, Abzweig vom häufigsten Weg, Nachbesprechung einer Zugfolge | Tests mit Zugumstellungen, Lücken `lu` und Zügen außerhalb des Baums |
| LB.2 | `tools/begleiter.mjs` und `tools/begleiter-notizen.json` erzeugen `begleiter.json` und `begleiter-wert.json` für den Piloten | Jeder Gegnerzug ab 5 % Anteil hat einen Eintrag; die Einträge decken mindestens 90 % der Partien der Region; Datei unter 150 kB |
| LB.3 | Prüfung der Einträge | Test: jede `linie` ist spielbar, jede Drohung belegt, jeder Baustein stimmt auf dem Brett, kein Eintrag nennt eine Person |
| LB.4 | Lücke …Db6: eigener Zug mit Tiefe 20 geprüft | Verlust höchstens 25 cp; Widersprüche zu den Lektionen `london-b2`, `london-c3-db6`, `london-sf6-db6`, `london-c5` stehen im Statusbericht |
| LB.5 | `docs/begleiter.md`: Format, Anleitung für weitere Aufbauten, Liste der Aufrufe für den Einbau, Liste der festen Sätze | Test hält Dokument und Konstanten gleich |
| GL.1 | Gegenlesen Blickschule: jede Folge nachspielen, jeden Satz gegen die Stellung halten | Befundliste; jeder Befund behoben oder begründet stehen gelassen; Gate grün |
| GL.2 | Gegenlesen Begleiter: jeder Eintrag des Piloten, vor allem `gegnerplan` und `plaene` | wie GL.1; dazu Stichprobe von 20 Drohungen mit eigener Rechnung |
| GL.3 | Sprache: du-Form, ein Gedanke je Satz, verständlich bei 1400, deutsche Notation | Befundliste, behoben |
| BE.1 | Blickschule in der App: eigene Seite, Schritt in „Heute“ über `empfehlung` | Ablauf aller drei Formen ohne Konsolenfehler; alter Stand lädt verlustfrei |
| BE.2 | Eigene Fehler der Art „Drohung übersehen“ laufen durch die geführte Routine | Test mit Beispielfehlern |
| BE.3 | Begleiter im Sparring und in der Partie gegen den Coach, Stufen Begleiten, Anstoßen, Still | Test: nach jedem Gegnerzug mit Eintrag der richtige Eintrag; ohne Eintrag schweigt er. Einträge außerhalb des Baums tragen `x:1` (Zug nicht aus dem Repertoire-Baum, sondern mit Stockfish gewählt) |
| BE.4 | Nachbesprechung eigener Londoner Partien: Abzweig, gespielter Zug, Zug des Repertoires | Test mit erfundenen Partien |
| BE.5 | Feste Sätze in `saetze.js`, neue Dateien in `sw.js`, Liste zum Nachvertonen | `tests/voice.test.mjs` grün; kein Nachvertonen ohne Freigabe |
| BE.6 | Antworten gehen ins Antwortprotokoll und in die Kompetenzen | Test: Blickschule zählt im Übungskanal von `drohung` und `sicherheit` |

### 13.4 Reihenfolge

BS und LB laufen sofort und gleichzeitig; sie legen nur neue Dateien an. GL beginnt, wenn beide auf `main` sind. BE
beginnt, wenn TE und GL auf `main` sind, und ist dann die einzige Spur an `app.js`, `lernen.js`, `baum.js`,
`saetze.js`, `index.html`, `style.css` und `sw.js`. Danach prüft der Integrator im Browser, dann folgt die Abnahme
am Gerät. Erst nach der Abnahme kommen weitere Aufbauten, mehr Stellungen und die Stimme.

## 14. Warum dieser Zug (Eigentümer 28.12.2026)

Rückmeldung des Eigentümers nach einer Wiederholung am Handy: Auf einen falschen Zug kam nur „Le3 ist es nicht“, auf
den richtigen nur „Sc3. Richtig.“ Verlangt ist: Wo die App einen bestimmten Zug erwartet, erklärt sie immer, warum
dieser Zug, warum die anderen nicht, und wie der Plan weitergeht.

**Bestand.** Alle 2461 eigenen Züge der Lektionen haben eine Erklärung `t`, jede Lektion eine Idee und einen
Merksatz. Die Wiederholung zeigt nichts davon. Für falsche Züge gibt es nur dort einen Text, wo die Lektion den Zug
unter `w` führt. Viele `t` beschreiben die Stellung, begründen den Zug aber nicht gegen die Alternativen.

**Zwei Stufen.** Sofort (TE.8, TE.9): vorhandene Erklärung, Idee und nächste Züge nach jeder Antwort zeigen; einen
falschen Zug ohne Text widerlegt Stockfish im Browser, dazu ein Satz aus festen Regeln, was er kostet. Danach (WA):
je Zugkarte ein geprüfter Eintrag, der die Lücke im Inhalt schließt.

| Feld | Inhalt | Beleg |
|---|---|---|
| `warum` | Was der Zug in dieser Stellung leistet: ein bis zwei Sätze, der erste aus festen Bausteinen (entwickelt, deckt, greift an, verhindert, bereitet vor) | Test prüft jede genannte Figur, jedes Feld, jeden Angriff auf dem Brett; freier Satz gegengelesen (GL) |
| `nicht` | Bis zu drei naheliegende andere Züge: die häufigsten Züge bei 1200 bis 1499 (`human.json`, ab 8 % Anteil) und der beste Zug von Stockfish, falls er ein anderer ist. Bleibt die Auswahl leer, der zweitbeste Zug von Stockfish: das Feld ist nie leer. Je Zug: Verlust in cp, Folge, ein Satz | Stockfish, Tiefe 18 oder mehr, Werte in `warum-wert.json` |
| `plan` | Die nächsten zwei eigenen Züge der Lektion und ihr Ziel in einem Satz | Lektion; Züge spielbar |

Ehrlichkeit: Verliert ein anderer Zug weniger als 50 cp, sagt der Eintrag „spielbar“ und begründet die Wahl des
Repertoires mit dem Plan. „Bester Zug“ steht nur dort, wo der Lektionszug höchstens 30 cp hinter dem besten liegt.

| Paket | Inhalt | Abnahme |
|---|---|---|
| TE.8 | Erklärung, Idee und nächste Züge nach jeder Zugfrage in Wiederholung, Kofferpacken, Sparring | Test: nach richtiger und nach falscher Antwort steht die Erklärung da |
| TE.9 | Falscher Zug ohne Text: Widerlegung auf dem Brett und Satz, was er kostet | Test mit einem Zug, der eine Figur verliert, und einem spielbaren Zug |
| TE.10 | `warum.json` einhängen | Test: Eintrag geht vor `t`; ohne Datei läuft alles wie in TE.8 |
| WA.1 | `warum.js`: Eintrag zur Karte, Auswahl der anderen Züge, Bausteine | Tests mit Stellungen aus den drei Lektionen |
| WA.2 | `tools/warum.mjs`, Notizen, `warum.json` für den Piloten | Jeder eigene Zug der drei Lektionen hat alle drei Felder; jede Folge belegt |
| WA.3 | Prüfung der Einträge | Bausteine stimmen auf dem Brett, Folgen spielbar, keine falsche Behauptung „bester Zug“, keine Person |
| WA.4 | `docs/warum.md` mit Schätzung für die Reihe | Test hält Dokument und Konstanten gleich |

Nach WA liest GL die Einträge gegen; nach der Abnahme des Piloten folgt die Reihe über alle Lektionen, danach die Stimme.

## 15. Widerlegung als Folge mit Begründung (Eigentümer 28.12.2026)

Rückmeldung des Eigentümers nach einer Taktikaufgabe am Handy: Auf den falschen Zug kam „Darauf kommt: Tg4 gewinnt
Material im Wert von etwa 2 Bauern.“ Verlangt ist: die nächsten zwei bis vier Züge sehen und verstehen, warum sie
erzwungen sind und warum der eigene Zug deshalb schlecht war. Ein einzelner Zug mit einer Zahl lässt ratlos zurück.

Die Stelle zeigt auch einen Fehler im Bestand: Die Zahl stammt aus einer Rechnung von 250 Millisekunden. Tatsächlich
sperrt der Turm die g-Linie, der König kommt nicht vor den h-Bauern, und der Bauer wird zur Dame (Stockfish, Tiefe 26:
rund +9,8). Stellung nach dem falschen Zug, Weiß am Zug: `5k2/6R1/1p1p3P/p1n5/5n1K/P1P5/8/8 w - - 0 1`; Folge
Tg4 Kf7, h7 Sg6+, Txg6 Kxg6, h8D. Sie ist Pflichtfall der Tests.

Regeln für jede gezeigte Widerlegung:

| Regel | Inhalt |
|---|---|
| Folge | Bis zu sechs Halbzüge, Schritt für Schritt auf dem Brett mit Pfeil; der Lernende tippt weiter. Ende, sobald der Gewinn auf dem Brett steht (Figur geschlagen, Bauer umgewandelt, Matt) |
| Satz je Zug | Aus festen Bausteinen, was der Zug tut: schlägt, gibt Schach, greift an, fesselt, sperrt eine Linie, droht Matt oder Umwandlung. Jede genannte Figur und jedes Feld stimmt auf dem Brett |
| Erzwungen | Bei jedem Zug des Verteidigers steht, warum er nichts Besseres hat: einziger legaler Zug; jeder andere Zug verliert mindestens 150 cp mehr; oder die Drohung ist nicht zu parieren (der Angreifer spielt nach jeder Antwort denselben Zug). Stimmt keines davon, heißt der Zug „beste Verteidigung“, nicht „erzwungen“ |
| Ergebnis | Am Ende ein Satz, was auf dem Brett gewonnen ist (Dame, Figur, Qualität, Bauern, Matt), aus dem Vergleich des Materials vor und nach der Folge, nicht aus der Bewertung in cp |
| Tiefe | Die Folge wird mit mindestens einer Sekunde oder Tiefe 14 je Stellung gerechnet (Stockfish im Browser), nicht mit 250 ms; wird sie nicht rechtzeitig fertig, zeigt die App die bisherigen Schritte und sagt das |
| Gleich gute Züge | Hat der Angreifer mehrere gleich gute Züge (hier Tg3, Tg4, Tg5), nennt der Satz die Idee, nicht den einen Zug als einzig richtigen |

| Paket | Inhalt | Abnahme |
|---|---|---|
| WL.1 | `widerlegung.js`: aus Stellung, falschem Zug und einer übergebenen Rechenfunktion die Folge mit Sätzen, Erzwungen-Angabe und Ergebnis; ohne DOM | Tests mit nachgestellter Rechenfunktion: der Pflichtfall, dazu Figurgewinn durch Gabel, Fesselung, Matt in zwei, unparierbare Drohung, einziger legaler Zug, „beste Verteidigung“ |
| WL.2 | Prüfung an echten Stellungen | 40 falsche erste Züge aus Lichess-Aufgaben (CC0), Folge mit nativem Stockfish gerechnet; Test: jeder Satz stimmt auf dem Brett, jede Erzwungen-Angabe ist durch die gespeicherten Werte gedeckt, das Ergebnis stimmt mit dem Material überein |
| WL.3 | `docs/widerlegung.md`: Bausteine, Konstanten mit Begründung, Aufrufe für den Einbau, Liste der festen Sätze | Test hält Dokument und Konstanten gleich |
| BE.9 | Einbau: Taktik, Zugkarte, eigene Fehler, „Sicher oder Falle“ und Kontrast zeigen die Widerlegung als Folge mit „Weiter“ und „Nochmal zeigen“ | Test: nach einem falschen Zug stehen Folge, Begründung und Ergebnis da; der Pflichtfall nennt die Umwandlung, nicht „2 Bauern“ |

### 15.1 Auch der richtige Zug wird begründet (Eigentümer 28.12.2026, zweite Rückmeldung)

Nach einem richtigen Zug auf einer Fehlerkarte stand nur „Tf5+. Genau. Tf4 gewinnt einen Bauern.“ Der Eigentümer:
Wer zufällig richtig zieht, weiß danach nicht, warum der Zug richtig war, wie es weitergeht und warum anderes
schlechter wäre. Je schwieriger die Stellung und je verlockender falsche Züge, desto mehr Erklärung.

Die Stelle zeigt zwei Fehler im Bestand. Der Satz beschreibt einen anderen Zug als den gespielten (Tf4 statt Tf5+),
und „gewinnt einen Bauern“ stimmt nicht: In `8/ppp3p1/2n3B1/1k6/1P6/2R3K1/P1Prb1PP/5R2 w - - 0 1` greift der Läufer e2
den Turm f1 an, der Turm muss weg, und Tf7, Tf5+, Tf4 und Tf2 sind gleich gut (Stockfish, Tiefe 25: alle rund +7,5).
Richtig wäre: „Dein Turm f1 war angegriffen. Tf5+ rettet ihn mit Schach. Tf7, Tf4 und Tf2 sind gleich gut.“ Auch
diese Stellung ist Pflichtfall der Tests.

Begründung des richtigen Zugs, in dieser Reihenfolge (sie folgt der Blickschule aus Abschnitt 13.1):

| Teil | Inhalt | Beleg |
|---|---|---|
| Lage | Was in der Stellung los war: eine Drohung des Gegners (Freizug), eine eigene Chance oder keins von beidem | Stockfish; Satz aus Bausteinen |
| Zug | Was der gespielte Zug tut. Immer der gespielte Zug, nie ein anderer | Bausteine, gegen das Brett geprüft |
| Gleich gut | Alle Züge innerhalb von 50 cp, namentlich, höchstens vier | MultiPV |
| Folge | Die nächsten drei bis vier Halbzüge mit Satz je Zug und dem Ergebnis auf dem Brett, nach den Regeln aus Abschnitt 15 | wie dort |
| Verlockend, aber schlechter | Züge, die auf den ersten Blick etwas gewinnen und mindestens 150 cp verlieren. Auf den ersten Blick heißt: ein Schlagzug, der nach einfachem Abzählen auf dem Feld Material gewinnt oder eine ungedeckt wirkende Figur nimmt; ein Schach, das zugleich schlägt oder eine zweite Figur angreift; oder ein Zug, den eine flache Rechnung (zwei Halbzüge) unter die besten drei setzt. Ein beliebiges Schach oder ein offensichtlich verlierender Schlagzug zählt nicht. Dazu immer der Zug, den der Lernende früher an dieser Stelle gespielt hat (Fehlerkarte). Je Zug die Widerlegung als Folge | wie Abschnitt 15 |

Umfang nach Schwierigkeit: Gibt es mehrere gleich gute Züge und keinen verlockenden falschen, genügen Lage, Zug und
Gleich gut. Ist der Zug der einzige (zweitbester mindestens 150 cp schlechter), kommt die Folge dazu. Gibt es
verlockende falsche Züge, kommen sie alle dazu, höchstens drei. Die Stufe steht im Ergebnis des Moduls, damit die
Oberfläche das Wichtige zuerst zeigt und den Rest hinter „Mehr“ legt.

| Paket | Inhalt | Abnahme |
|---|---|---|
| WL.4 | `widerlegung.js`: Begründung des richtigen Zugs mit den fünf Teilen und der Stufe | Tests: der Pflichtfall (gleich gute Züge, kein „gewinnt einen Bauern“), ein einziger Zug mit Folge, eine Stellung mit zwei verlockenden Schlagzügen; der Satz nennt immer den gespielten Zug |
| BE.10 | Einbau: Nach einem richtigen Zug in Taktik, Zugkarte, eigenen Fehlern und Blickschule die Begründung zeigen; der alte Satz aus `gain` für einen anderen Zug entfällt | Test mit dem Pflichtfall: Text nennt Tf5+, die gleich guten Züge und keinen Bauerngewinn |

### 15.2 Der Zug war vernünftig, aber es gab mehr (Eigentümer 28.12.2026, dritte Rückmeldung)

Fehlerkarte, Weiß mit Mehrbauer, Dame und Turm gegen Dame und Turm. Der Lernende bot mit Dd4 den Damentausch an,
aus gutem Grund: Mit Mehrbauer vereinfachen. Die App sagte nur „Dd4. Das reicht nicht. Darauf kommt: Dxd4 greift
den Turm an.“ Der Tausch war aber gewollt. Unerklärt blieb, warum er hier zu wenig ist.

Nachgerechnet (Tiefe 24, für beide möglichen Ausgangsfelder der Dame, c4 und g4, mit gleichem Ergebnis): Nach
Dd4 Dxd4 Txd4 Tb6 bleibt ein Turmendspiel mit Mehrbauer, rund +1,7. Mit den Damen auf dem Brett steht Weiß auf
Gewinn, rund +4 bis +5, weil b4 und d6 beide schwach sind und die schwarze Dame nicht beide decken kann. Der
Partiezug Td5 verdarb alles wegen der Grundreihe (…Da1+). Der Gedanke des Lernenden war also richtig, die Antwort
der App falsch im Ton und leer im Inhalt.

Regeln:

| Regel | Inhalt |
|---|---|
| Drei Urteile statt zwei | „Genau“ (höchstens 5 Punkte Gewinnaussicht hinter dem besten, wie bei den Folgen in AGENTS.md), „Geht, aber es gab mehr“ (der Zug verliert höchstens 10 Punkte Gewinnaussicht, oder der Lernende steht danach noch mindestens 80 cp besser; in beiden Fällen ohne Materialverlust am Ende des eigenen Wegs) und „Fehler“. Die erste Fassung „mindestens die Hälfte des Vorteils“ traf den eigenen Beispielfall nicht (Befund WL). „Das reicht nicht“ ohne Begründung gibt es nicht mehr |
| Absicht anerkennen | Die App benennt, was der Zug will, aus festen Mustern: bietet Abtausch an, gewinnt einen Bauern, pariert die Drohung, entwickelt, sichert den König. Ist das Muster eine gültige Faustregel (mit Mehrbauer tauschen), sagt sie das |
| Zwei Wege vergleichen | Dein Weg und der beste Weg je als Folge von bis zu sechs Halbzügen mit dem Ergebnis auf dem Brett; dazu der Unterschied in einem Satz aus festen Merkmalen: Material, schwache Bauern, die fallen; aktiver gegnerischer Turm; Grundreihe; Art des Endspiels (Turmendspiel mit einem Mehrbauern ist oft nicht zu gewinnen) |
| Partiezug | Auf einer Fehlerkarte wird am Ende auch der Zug aus der Partie erklärt, als Widerlegung nach Abschnitt 15 |

| Paket | Inhalt | Abnahme |
|---|---|---|
| WL.5 | `widerlegung.js`: Urteil in drei Stufen, Absicht des Zugs, Vergleich zweier Wege mit Merkmalen | Tests: der Fall oben in beiden Fassungen (Dame c4, Dame g4): Urteil „Geht, aber es gab mehr“, Absicht „bietet Damentausch an“, Unterschied nennt die schwachen Bauern b4 und d6 und das Turmendspiel; dazu je ein Fall „Genau“ und „Fehler“ |
| BE.11 | Einbau des dreistufigen Urteils und des Vergleichs in Fehlerkarte, Taktik und Zugkarte; „Das reicht nicht“ entfällt | Test mit dem Fall oben: Text erkennt den Tausch an, zeigt beide Wege und erklärt am Ende Td5 |

## 16. Faustregeln mit Bedingungen (Eigentümer 28.12.2026, vierte Rückmeldung)

Fehlerkarte, Schwarz mit Mehrbauer, Dame und Turm gegen Dame und Turm. In der Partie kam …Td8, mit dem Gedanken:
Ich habe einen Bauern mehr, also tausche ich ab; König und Bauer gegen König gewinnt. Der Eigentümer verlangt
allgemein, nicht für dieses Beispiel: Die App soll den Gedanken hinter einem Zug aufnehmen und sagen, wann die Regel
gilt, wann nicht, und was das in dieser Stellung heißt, bis zum Ende der Abwicklung („klack, klack, klack“).

Der Fall selbst (`2k4r/1qp2p1p/1p6/8/Q7/1P6/2P4P/2KR4 b - - 0 1`, Stockfish Tiefe 26): Die Stellung ist trotz
Mehrbauer ausgeglichen (0,0), ein halbes Dutzend Züge sind gleich gut. …Td8 verliert sofort den Turm: Dg4+ f5,
Dxf5+ Kb8, Txd8+. Der Abtausch scheitert also an einem Schach, nicht am Endspiel. Und selbst der gewünschte Tausch
Txd8+ Kxd8 gibt nach Dh4+ und Dxh7 den Bauern zurück. Die alte Antwort „f5. Genau. Df3 ist hier der stärkste Zug.“
nannte wieder einen anderen Zug als den gespielten; das ist seit BE.10 behoben. Pflichtfall der Tests.

Was über die Abschnitte 15 bis 15.2 hinaus fehlt, ist das Wissen hinter der Regel:

| Teil | Inhalt | Beleg |
|---|---|---|
| Katalog | Die Faustregeln, nach denen ein Spieler um 1400 zieht, je mit Erkennung, Regelsatz, „gilt, wenn“, „gilt nicht, wenn“ und Verweis auf eine Lektion oder ein Endspiel der App. Erste Fassung, zwölf Regeln: mit Mehrmaterial Figuren tauschen; im Nachteil Bauern tauschen; König und Bauer gegen König (König vor dem Bauern, Opposition, Randbauer); Quadratregel; Turmendspiel mit einem Mehrbauern (Philidor hält, Lucena gewinnt); ungleichfarbige Läufer; Dame und offener König (Dauerschach, Material zählt weniger); Springer am Rand; Turm auf die offene Linie und die siebte Reihe; Entwicklung vor Bauernraub; früh rochieren; Schach nur mit Zweck | Sätze von Hand, gegengelesen (GL); jede Regel mit mindestens zwei Stellungen, in denen sie gilt, und zwei, in denen sie nicht gilt, mit Stockfish belegt |
| Abwicklung | Folgt dem gewünschten Tausch bis zum Ende: alle Schlagzüge der besten Folge, bis keine Figur mehr getauscht wird; benennt das Endspiel, das entsteht (Bauernendspiel, Turmendspiel, Dame gegen Dame, …), und sein Ergebnis | Stockfish; König und Bauer gegen König exakt nach den Regeln aus `endspiele.js` |
| Anwendung | Drei Sätze: dein Gedanke (Regel), wann sie gilt, was hier herauskommt und welche Bedingung fehlt | Bausteine; jede Aussage über die Stellung gegen Brett und Werte geprüft |
| Vorrang | Scheitert der Zug schon taktisch (wie hier am Schach), kommt zuerst die Widerlegung nach Abschnitt 15, dann ein Satz zur Regel: Der Gedanke war vertretbar, aber vor dem Tausch steht die Kontrolle aus der Blickschule, Frage 4 | |
| Weiterüben | Knopf zur passenden Lektion oder zum Endspiel, wenn die Regel eines nennt | |

| Paket | Inhalt | Abnahme |
|---|---|---|
| FR.1 | `faustregeln.js`: Katalog, Erkennung der Absicht aus Zug und Stellung, Abwicklung, Anwendung; ohne DOM, Rechenfunktion wird übergeben | Tests je Regel mit den vier belegten Stellungen; der Pflichtfall: Absicht „Turmtausch mit Mehrbauer“, Vorrang für die Widerlegung, Satz zur Kontrolle |
| FR.2 | `tools/faustregeln.mjs` und `faustregeln-wert.json`: die Beispielstellungen mit nativem Stockfish belegt | Test: jede „gilt“- und „gilt nicht“-Stellung stimmt mit dem Ergebnis der Abwicklung überein |
| FR.3 | Bauernendspiel König und Bauer gegen König: Ergebnis exakt (König vor dem Bauern, Opposition, Randbauer, Quadrat), als Funktion für die Abwicklung | Test gegen 200 zufällige Stellungen, Vergleich mit Stockfish |
| FR.4 | `docs/faustregeln.md`: Katalog mit Begründung, Konstanten, Aufrufe für den Einbau, feste Sätze | Test hält Dokument und Katalog gleich |
| GL.5 | Gegenlesen des Katalogs: stimmt jede Regel und jede Bedingung schachlich, ist jeder Satz bei 1400 verständlich | Befundliste, behoben |
| BE.17 | Einbau: Nach Urteil und Begründung der Absatz zur Faustregel mit Abwicklung und Knopf zum Weiterüben, in Fehlerkarte, Taktik, Zugkarte und Partie-Nachbesprechung | Test mit dem Pflichtfall und einem Fall, in dem die Regel gilt |
| BE.18 | Kleinigkeiten aus der Browserprüfung: Urteil bei verpasster Chance heißt „lässt die Chance aus“, nicht „ist ein Fehler“; feste Sätze der Urteile und Wege sprechen, sobald ihre Clips auf `main` liegen | Test der Texte; `tests/voice.test.mjs` grün |

### 16.1 Vorbild für die Tiefe der Erklärung (Eigentümer 28.12.2026)

Der Eigentümer hat zu einer Fehlerkarte (Antwort der App: „Sxe3. Genau. Sxe3 greift den Turm an.“) eine ausführliche
Analyse aus einem Sprachmodell vorgelegt, als Muster dafür, was er lernen will. Stellung vor dem Zug:
`k2r3r/p5pp/PpN2p2/1P1n4/4p3/R1P1P3/6PP/5RK1 b - - 0 1`. Eigene Rechnung (Stockfish, Tiefe 26) bestätigt die Struktur
der Analyse, nicht ihre Zahlen: Sxe3 −5,1, Tde8 −5,7, Tc8 −6,8, Sc7 −6,9; der Einfall …Td6 −8,1 wegen Td1 mit
Fesselung; nach Sxe3 Sxd8 ist Txd8 (−4,8) besser als Sxf1 (−6,2), weil der Springer nach c6 zurückkehrt. Die App
rechnet das selbst und kennt die genaue Stellung; ein Sprachmodell zur Laufzeit bleibt ausgeschlossen.

Vier Bestandteile des Musters fehlen noch:

| Bestandteil | Inhalt |
|---|---|
| Rangliste | Die drei bis vier besten Züge mit Bewertung, in Worten und als Zahl aus Sicht des Lernenden, auch wenn alle schlecht sind |
| Gesamtlage | Ein ehrlicher Satz zur Stellung nach dem besten Zug: klar besser, leicht besser, ausgeglichen, schlechter, verloren |
| Pointe in der Folge | Wo in der Folge der naheliegende Zug falsch ist, hält die Erklärung an und sagt es: „Schlag mit dem Turm zurück, nicht den Turm f1“, mit dem Grund aus der Widerlegung |
| Eigene Idee prüfen | Nach jeder Karte kann der Lernende einen beliebigen anderen Zug aufs Brett ziehen und bekommt dafür dasselbe: Urteil, Absicht, Widerlegung als Folge, Platz in der Rangliste |

| Paket | Inhalt | Abnahme |
|---|---|---|
| WL.7 | `widerlegung.js`: Rangliste, Gesamtlage, Pointe in der Folge (Schritt des Lernenden, bei dem ein verlockender Zug mindestens 100 cp schlechter ist als der beste) | Tests mit der Stellung oben: Rangliste nennt Sxe3 vor Tde8; Gesamtlage „deutlich schlechter“; Pointe bei Txd8 gegen Sxf1; …Td6 bekommt Td1 mit Fesselung als Widerlegung |
| BE.19 | Einbau: Rangliste und Gesamtlage hinter „Mehr“; Pointe in der Folge; Knopf „Eigene Idee prüfen“ nach jeder Fehler-, Taktik- und Zugkarte | Test mit der Stellung oben und dem Zug …Td6 |

### 16.2 Drei Fragen nach jeder Aufgabe (Eigentümer 28.12.2026, Vorschlag eines zweiten Modells)

Ein zweites Sprachmodell hat das öffentliche Repository gelesen (Stand vor den Arbeiten vom 27. und 28.12.) und eine
didaktische Überarbeitung vorgeschlagen. Das meiste deckt sich mit den Abschnitten 13 bis 16.1. Drei Gedanken daraus
sind neu und werden übernommen. Maßstab: Nach jeder Aufgabe kann der Lernende sagen, warum der richtige Zug richtig
ist, warum der eigene naheliegende Zug schlechter ist und woran er dieselbe Lage beim nächsten Mal erkennt.

| Baustein | Inhalt | Regel |
|---|---|---|
| Denkimpuls | Ein Satz vor dem Zug, der auf die Lage zeigt, ohne die Lösung zu nennen: „Dein Turm auf d8 ist angegriffen. Musst du ihn wegziehen, oder hast du eine eigene Drohung?“ | Entsteht aus der Lage (Drohung, hängende Figur, eigene Chance) nach Abschnitt 15.1. Erste Stufe des Tipps auf Wunsch, nicht von selbst, damit das Abrufen ohne Hilfe erhalten bleibt; in der Blickschule Stufe 1 von selbst |
| Folgeentscheidung | An der Pointe der Folge (Abschnitt 16.1) erklärt die App nicht, sondern fragt: Das Brett spielt die Antwort des Gegners, der Lernende zieht selbst weiter und bekommt dann Urteil und Grund | Höchstens zwei Folgeentscheidungen je Aufgabe; zählen als eigene Antworten im Protokoll |
| Wiedererkennung | Ein Merksatz am Ende, der die Lage beschreibt, nicht den Zug: „Wird eine Figur angegriffen, prüfe zuerst den Gegenangriff. Rechne bis zum Ende des Schlagabtauschs.“ | Aus dem Katalog der Faustregeln (Abschnitt 16) und den Motiven; nie frei erzeugt; höchstens ein Merksatz je Aufgabe |

Arbeitsteilung mit Modellen außerhalb des Rechners: Sie sehen nur den veröffentlichten Stand und rechnen ohne die
Engine dieses Rechners. Ihre Vorschläge sind willkommen als Ideen und als Texte in einem festen Format; jede Aussage
über eine Stellung wird hier mit Stockfish und Tests belegt, bevor sie in die App kommt. Code schreibt nur, wer auf
dem aktuellen Stand arbeitet (Spuren dieses Rechners); nach `main` auf GitHub pusht niemand außer nach Freigabe des
Eigentümers.

| Paket | Inhalt | Abnahme |
|---|---|---|
| WL.8 | `widerlegung.js`: Denkimpuls aus der Lage; Folgeentscheidung (Stelle, erwarteter Zug, verlockender Zug, Grund); Wiedererkennung als Verweis in den Katalog der Faustregeln und Motive | Tests mit der Stellung aus 16.1: Denkimpuls nennt den angegriffenen Turm und nicht Sxe3; Folgeentscheidung bei Txd8 gegen Sxf1; ein Merksatz |
| BE.20 | Einbau: Denkimpuls als erste Stufe des Tipps; Folgeentscheidungen als Züge des Lernenden; Merksatz am Ende | Test: Tipp zeigt erst den Denkimpuls; nach Sxe3 spielt das Brett Sxd8 und wartet auf den Zug |

## 17. Repertoire: Stellung wiedererkennen und unterscheiden (Eigentümer 28.12.2026, sechste Rückmeldung)

Rückmeldung nach den Übungen in „Mein Repertoire“: Die Stellung zu erkennen und zu wissen, welcher Zug jetzt dran ist,
ist sehr schwer. Die Stellungen sehen einander ähnlich. Es fehlt die Erinnerung, warum diese Stellung etwas anderes ist
als die vielen verwandten Varianten und warum genau jetzt dieser Zug kommt. Dazu: Im Repertoire und in Teilen des
Coachings gibt es keinen Ton, man muss lesen.

Pflichtfall (Bildschirmfoto): Musterkarte „Springer e5 und f4“, Stellung nach
`d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 Qe7`, Weiß am Zug. Die Karte fragt „Welcher Zug passt zum
Muster?“ und sagt nach einem anderen Zug nur „Gesucht war Se5.“ Es fehlt: woran man die Stellung erkennt, warum Se5
genau jetzt geht, was der gespielte Zug stattdessen bewirkt und worin sich die Stellung von den verwandten Karten
(Pyramide, Läuferopfer auf h7, b2 nicht passiv decken) unterscheidet.

Grundsatz, allgemein und nicht für diese eine Karte: Wo das Repertoire einen Zug erwartet, gehören drei Dinge dazu.

1. **Erkennen.** Ein Merkmal, an dem man die Stellung festmacht: der letzte Zug des Gegners und das, was er verändert
   hat (ein Feld freigegeben, eine Figur gestellt, einen Hebel angesetzt). Das Merkmal verrät den Zug nicht.
2. **Unterscheiden.** Die ein bis drei nächsten Verwandten im Repertoire, also Stellungen mit fast gleichem eigenen
   Aufbau, in denen ein anderer Zug richtig ist. Dazu der sichtbare Unterschied in Worten („hier steht seine Dame auf
   e7, dort auf b6“) und in beiden Richtungen der Grund: warum der Zug der Verwandten hier nicht geht, und warum der
   Zug von hier dort nicht geht. Beide Gründe sind als Folge mit Stockfish belegt, nicht behauptet.
3. **Verwechslung benennen.** Spielt der Lernende den Zug, der in einer Verwandten richtig wäre, sagt die App genau
   das: „Sc3 ist der Zug aus der Stellung mit ...Db6. Hier steht die Dame auf e7, b2 ist nicht angegriffen.“ Das Paar
   wird gemerkt und später zusammen wiederholt (Zwillinge), bis beide sicher sitzen.

Alle Sätze dieser Schicht sind feste Sätze aus einer Datendatei oder „fester Satz, dann Zug“. So lassen sie sich
vertonen; ein Satz, der nur gelesen werden kann, gilt als Lücke. Dieselbe Regel gilt für alle Coach-Texte der App:
Ein Werkzeug listet je Bildschirm, was gezeigt, aber nicht gesprochen wird.

Fairness wie in Abschnitt 13: nie während laufender Partien gegen Menschen.

Abnahmen: siehe TASKS.md, Abschnitt RU.

## 18. Zeigen: jede Erklärung auch auf dem Brett (Eigentümer 28.12.2026, siebte Rückmeldung)

Rückmeldung: „Die Erklärung, so richtig sie sein mag, will ich auch gezeigt bekommen.“ Wer Notation noch nicht im Kopf
durchspielt, kann einem Satz mit drei Feldern und einer Zugfolge nicht folgen.

Pflichtfall (Bildschirmfoto, Kofferpacken): Stellung
`r2q1rk1/1p3ppp/p1nbpn2/1B1p1b2/P2P4/2P2NB1/1P1N1PPP/R2QK2R w KQ - 0 11`, Text: „Der Springer c6 hält e5 und d4.
Nimmt der Läufer ihn, wird e5 ein guter Platz für deinen Springer. Nach 10...a6 tauschst du erst auf d6
(11.Lxd6 Dxd6) und ziehst den Läufer nach e2 zurück.“ Der Text steht nur da; auf dem Brett passiert nichts.

Grundsatz, für alle Erklärungen der App und nicht nur für diese Übung:

1. **Satz für Satz.** Eine Erklärung wird in Sätze zerlegt. Zu jedem Satz zeigt das Brett, wovon er spricht, während
   er gesprochen oder gelesen wird; der Satz ist im Text hervorgehoben.
2. **Felder und Figuren markieren.** Jedes genannte Feld und jede genannte Figur („der Springer c6“) wird markiert.
3. **Beziehungen als Pfeile.** „hält“, „deckt“, „greift an“, „fesselt“, „droht“ werden als Pfeil von der Figur zum
   Ziel gezeigt, wenn die Beziehung nach den Regeln wirklich besteht.
4. **Züge vorspielen.** Jede genannte Zugfolge wird auf dem Brett gespielt, Zug um Zug, im Tempo des Satzes. Das gilt
   für Notation („11.Lxd6 Dxd6“) und für Umschreibungen („nimmt der Läufer ihn“, „tauschst auf d6“, „ziehst den
   Läufer nach e2 zurück“), sofern genau ein regelgerechter Zug gemeint sein kann. Eine gedachte Variante ist als
   solche erkennbar; danach steht wieder die echte Stellung.
5. **Nichts Falsches zeigen.** Was sich nicht eindeutig und regelgerecht auflösen lässt, wird höchstens als Feld
   markiert. Ein gezeigter Zug ist immer spielbar, ein Pfeil immer wahr.
6. **In der Hand des Lernenden.** Antippen eines Satzes, eines Feldnamens oder eines Zugs im Text zeigt ihn noch
   einmal. Die Vorführung läuft von selbst mit dem Ton oder auf Tippen (Einstellung); sie verändert den Stand der
   Übung nicht.

Die Schicht sitzt an einer Stelle (Ausgabe der Coach-Texte) und gilt damit für Lektion, Kofferpacken, Sparring,
Musterkarten, Fehlerkarte, Taktik-Folge, Partieblick, Blickschule und Begleiter. Neue Texte müssen nichts dafür tun.

Abnahmen: siehe TASKS.md, Abschnitt ZG.

## 19. Vertiefung: Namen, Varianten, Verwertung (Eigentümer 28.12.2026, achte Rückmeldung)

Rückmeldung zur Folge „Zeig mir“ im Englund-Gambit (Kapitel „Der Überraschungszug“): Die Erklärung des Vorgehens ist
sehr gut. Sie kann tiefer gehen. Gewünscht:

1. **Namen nennen.** Wie heißt die Eröffnung, die Variante, die Falle, das Motiv, das der Gegner versucht? Wer den
   Namen kennt, erkennt die Stellung wieder und kann nachschlagen.
2. **„Möchtest du mehr wissen?“** Ein Angebot am Ende, kein Zwang. Dahinter:
   - **Was er versuchen kann.** Die Antworten des Gegners, geordnet nach Häufigkeit bei echten Spielern („in 6 von 10
     Partien …“), und zu jeder die eigene Antwort mit Grund: „Kommt er mit dem Springer, spielst du …; kommt er mit
     dem Läufer, …“.
   - **Vorteil auskosten.** Der Weg vom Vorteil zum greifbaren Ergebnis, Schritt für Schritt mit Grund, bis das
     Ergebnis auf dem Brett steht („zwei Bauern mehr, Damen getauscht“).
   - **Fallen und Matts.** Die Falle, die er stellt, und die Mattbilder, die für die eigene Seite in der Stellung
     liegen; jedes zum Zuschauen und zum Selberspielen.
   - **Ausspielen.** Die Stellung gegen den Coach spielen; er wählt seine Antworten nach der Häufigkeit.
3. **Ehrlich bleiben.** „Gewonnen“ heißt es nur, wenn die Bewertung es trägt; sonst „klarer Vorteil“ oder „bequemer
   zu spielen“. Häufigkeiten stehen nur da, wenn Partien dahinterstehen, mit der Zahl der Partien.

Alles ist vorab mit Stockfish gerechnet und liegt als Datei bei (ohne KI zur Laufzeit), wird gesprochen (feste Sätze)
und auf dem Brett gezeigt (Format der Folgen „Zeig mir“). Pilot zuerst, Reihe nach der Abnahme.

Abnahmen: siehe TASKS.md, Abschnitt VT.

## 20. Buch und Engine: Herkunft, Tiefe, Gewissheit (Eigentümer 28.12.2026, neunte Rückmeldung)

Rückmeldung zum Kofferpacken („Bis Zug 6 ist das Theorie. Danach schlägt die Engine den Zug vor“): Wie tief reicht
das Buch? Wo endet es, und wie steht es dort? Und bei Zügen der Engine muss sicher sein, dass es wirklich ihre besten
Züge sind.

Stand beim Schreiben: `linien.json` kennt je Halbzug die Quelle (Vorspann, Lektion, Systemzug, Großmeisterpartien,
Spieler der eigenen Stärke, Stockfish) und je Linie das Buchende `th`; das Buch endet je nach System im Mittel
zwischen Zug 5 und Zug 7, die Linien laufen bis Zug 20. Die Engine-Züge sind mit Tiefe 18 gerechnet. Eigene Züge aus
Lektion, System oder Großmeisterpartien dürfen bis zu 25 Hundertstel schlechter sein als der beste Zug. Die App zeigt
davon nur den einen Satz.

Grundsatz:

1. **Herkunft sichtbar.** Jeder Zug einer Linie zeigt, woher er kommt. Das Buchende ist in der Zugliste markiert, mit
   der Bewertung an dieser Stelle in Bauern und in Worten.
2. **„Bester Zug“ nur, wenn es stimmt.** Ein Zug heißt Engine-Zug, wenn Stockfish ihn bei hoher Tiefe als besten
   führt, und zwar stabil über mehrere Tiefen. Liegt ein zweiter Zug gleichauf, steht er dabei („gleichwertig“).
   Ist ein Buch- oder Systemzug nicht der beste, steht ehrlich dabei, um wie viel.
3. **Nachprüfbar.** Tiefe, Zahl der Varianten und Fassung der Engine stehen in der Datei und in der App.

Abnahmen: siehe TASKS.md, Abschnitt BT und Punkt RU.9.

## 21. Coach statt Auswendiglernen (Eigentümer 29.12.2026, zehnte Rückmeldung)

Rückmeldung: „Ich weiß ja nie von 20 Linien, in welcher wir gerade sind.“ Das Üben einer Eröffnung soll sich wie die
Arbeit mit einem Trainer anfühlen, nicht wie das Abfragen einer exakten Zugfolge. Dazu: Keine Übung mit dem Coach, in
der nur Text steht; überall vorspulen können, wenn etwas schon sitzt; an allen Stellen das Angebot, zu vertiefen und
Varianten zu üben. Und ein Fehler: „Selbst üben“ nach einer Folge „Zeig mir“ führt nicht in ein Üben der gezeigten
Falle.

Grundsatz:

1. **Urteil statt richtig oder falsch.** Bei jedem eigenen Zug ordnet der Coach ihn unter den Möglichkeiten ein:
   bester Zug, gleich gut, spielbar (zweit- oder drittbeste Möglichkeit), ungenau, Fehler. Er sagt den Rang und den
   Grund: „Du hast die zweitbeste Möglichkeit gewählt. Noch besser ist …, weil …. Dein Zug geht auch.“
2. **Wahl lassen.** Nach einem spielbaren Zug: „In deiner Variante weiterspielen“ oder „Zurück zur Hauptvariante“.
   Beides führt weiter; es gibt keine Sackgasse und keinen Zwang zur einen Linie.
3. **Orientierung geben.** Niemand muss wissen, in welcher Linie er ist. Der Coach sagt, wo man steht: Name der
   Stellung, was der Gegner gerade getan hat und was das ändert.
4. **Der Gegner spielt wie echte Gegner.** Seine Antworten folgen der Häufigkeit bei Spielern der eigenen Stärke,
   Fallen eingeschlossen, und wechseln von Runde zu Runde. Am Ende: „Möchtest du eine andere Variante sehen?“
5. **Fallen als geführte Runde.** „Selbst üben“ heißt: eine Runde ab dem ersten Zug. Der Coach sagt nicht den Zug
   vor, er stellt die Falle. Wer gewohnheitsmäßig den Systemzug spielt, hört es („Jetzt bist du in den Autopiloten
   gefallen“), sieht die Folge, nimmt zurück und versucht es neu. Nach dem Erfolg kommt die nächste Variante des
   Gegners.
6. **Vertiefen überall.** Nach jeder Erklärung dieselben Angebote: Warum? Andere Variante. Was wäre, wenn? Selbst
   spielen. Weiter.
7. **Tempo in der Hand des Lernenden.** Vor, zurück, Pause, überspringen, schneller. Was sitzt, wird kurz; nach
   einem Fehler wieder ausführlich.
8. **Rechnen statt behaupten.** Außerhalb des vorbereiteten Baums rechnet Stockfish im Browser. Der Coach sagt nur,
   was Rechnung und Regeln hergeben; fehlt ein einfacher Grund, sagt er das („Stockfish zieht … vor, um 0,3 Bauern;
   der Unterschied ist klein“).

Pflichtfall: Englund-Gambit. Runde ab 1.d4; der Coach spielt 1...e5. 2.Lf4 wird als Autopilot benannt, 2.dxe5 ist
richtig. Danach stellt er die Falle mit ...De7 und ...Db4+; der Lernende findet Ld2, lässt ...Dxb2 zu, spielt Sc3
und hält c2 je nach Angriff (Springer nach b4, Läufer nach b4). Jede Abzweigung ist eine eigene Runde.

Fairness wie in Abschnitt 13: nur gegen den Coach und in der Nachbesprechung, nie in laufenden Partien gegen
Menschen.

Abnahmen: siehe TASKS.md, Abschnitt CO und Punkte ZG.8 bis ZG.10.

## 22. Vorrat: tief vorausrechnen statt zur Laufzeit fragen (Eigentümer 29.12.2026, elfte Rückmeldung)

Entscheidung: Ein Gesprächs-Coach mit einem Sprachmodell wurde als Prototyp erprobt und ist zu langsam und nicht
ergiebig genug. Die Tiefe kommt stattdessen aus Vorausrechnung: Stockfish rechnet auf dem PC, die Folgen „Zeig mir“
liegen fertig bei und starten sofort. Der Grundsatz „ohne KI zur Laufzeit“ bleibt.

1. **Breite nach Wahrscheinlichkeit.** Zu jedem System des Repertoires ein Baum, der die Antworten echter Spieler der
   eigenen Stärke und darüber abdeckt, dazu immer die beste Verteidigung und die bekannten Fallen.
2. **Auch die eigenen Nebenwege.** Zu jeder eigenen Stellung nicht nur der Hauptzug, sondern auch die spielbaren
   Möglichkeiten und die häufigsten Fehler, jeweils mit Folge und Grund. So kann der Coach jeden naheliegenden Zug
   sofort einordnen.
3. **Tiefe in Stufen.** Zuerst ein vollständiger Baum, der in wenigen Stunden fertig ist (Tiefe 20; wahrscheinliche
   Stellungen und Fallen Tiefe 24). Danach wird nach Wahrscheinlichkeit vertieft (24, an Schlüsselstellen 30), wann
   immer der Rechner frei ist. Jede Stufe ist sofort benutzbar; die Tiefe steht bei jedem Wert. (Geändert am 29.12.:
   In einem Durchgang mit Tiefe 24 und 30 hätte allein London 37 Stunden gebraucht.)
4. **Fertige Folgen.** Aus dem Baum entstehen Folgen im Format von „Zeig mir“ mit Zügen, Pfeilen und Sätzen.
5. **Klein auf dem Gerät.** Je System ein Paket, das erst bei Bedarf geladen wird und danach offline liegt.

Abnahmen: siehe TASKS.md, Abschnitt VR.

## 23. Der Plan geht vor dem Engine-Zug (Eigentümer 29.12.2026, zwölfte Rückmeldung)

Rückmeldung: „Es gibt Empfehlungen von Stockfish, und es gibt das, was das Lehrbuch empfiehlt, weil es Pläne und
Strategien von Anfang an vorausdenkt.“ Wer eine Eröffnung oder Verteidigung spielt, hat ein System von Zügen im Kopf
und weiß, was der andere mit seinem Aufbau vorhat. Deshalb ist nicht immer der Zug, den Stockfish gerade vorn sieht,
der Zug, den man lernt. Zu den zwei Stellungen im Italienischen (3.Lc4 d6 4.c3) die Entscheidung: beide Züge
erwähnen und das Abwägen lehren.

1. **Gelernt wird der Zug, der zum Plan passt.** Reihenfolge: Lehrbuch und System, dann Erfahrung aus Partien, dann
   Stockfish. Stockfish prüft den Plan, es ersetzt ihn nicht.
2. **Der Coach nennt den Plan zuerst:** was der eigene Aufbau will, was der Aufbau des Gegners will, welcher Zug dazu
   passt. Erst danach kommen Zahlen.
3. **Abwägen lehren.** Gibt es einen Planzug und einen deutlich stärkeren Zug, stehen beide nebeneinander: was jeder
   bringt, was er kostet, was man danach können muss, und woran man erkennt, dass sich das Abweichen lohnt (meist: der
   Gegner hat etwas ungedeckt gelassen, hier b7 oder f7). Beide Züge gelten als richtig.
4. **Ehrliche Grenze.** Ein Planzug, der Material verliert, ein Matt zulässt oder mehr als etwa einen Bauern kostet,
   ist kein Planzug mehr, sondern der Fall „Nicht im Autopilot spielen“ (Abschnitt 21).
5. **Sprache.** Ein Zug des eigenen Systems heißt nie „ungenau“, nur weil Stockfish einen anderen um einige
   Zehntel vorzieht. Es heißt: „Das ist dein Plan. Stockfish sieht noch mehr in …, weil …“.

Abnahmen: siehe TASKS.md, Punkt CO.11.

## 24. Kinder und Einsteiger: ein eigener Coach (Eigentümer 29.12.2026)

Auftrag: Die App ist bisher auf einen erfahrenen Erwachsenen abgestellt. Dazu kommt ein Coach für Kinder und alle, die
gerade anfangen: Er fragt „Weißt du schon, wie man Schach spielt?“, stellt mit einer kleinen Prüfung schnell fest, was
jemand kann, führt in das Spiel ein, lehrt die wichtigsten Züge und die ersten Eröffnungen und bereitet auf ein erstes
Turnier vor. Entscheidungen: in derselben App mit eigenem Zugang; für mehrere Altersgruppen (5 bis 7, 8 bis 10, 11 bis
13, ab 14); Pilot ist die Gruppe 8 bis 10 mit Regelkenntnis und einem Turnier in ein bis zwei Monaten.

1. **Eigener Zugang.** Beim Öffnen „Wer spielt?“. Jeder Zugang hat seinen eigenen Fortschritt; vorhandene Daten bleiben
   beim ersten Zugang und werden nie berührt. Namen, Alter und Fortschritt bleiben auf dem Gerät.
2. **Prüfung statt Fragebogen.** Drei bis fünf Minuten am Brett: ziehen, schlagen, Schach erkennen und abwehren, Matt in
   einem Zug, ungedeckte Figur finden, Rochade, Umwandlung, en passant, Patt. Beginn in der Mitte, dann leichter oder
   schwerer. Am Ende sagt der Coach zuerst, was schon klappt, und wo es losgeht. Keine Note, keine Zahl.
3. **Lernweg in kleinen Stufen.** (0) So ziehen die Figuren. (1) Schach, Matt, Patt und Sonderregeln. (2) Nichts
   verschenken: Wert, gedeckt, ungedeckt, Tausch, die Frage „Was will er?“. (3) Matt setzen: in einem Zug, mit Dame und
   Turm, Grundreihe, Schäfermatt setzen und abwehren. (4) Erste Taktik: Gabel, Fesselung, Spieß, Abzug. (5) Eröffnung:
   Mitte, Figuren heraus, Rochade; Italienisch mit Weiß, 1…e5 und 1…d5 mit Schwarz, die häufigen Fallen auf
   Kinderturnieren. (6) Turnier: Uhr, berührt – geführt, mitschreiben, Remis, was tun bei Fehlern, Pause, Fairness.
4. **Jede Stufe gleich gebaut.** Zeigen auf dem Brett, zusammen, allein, kleines Spiel, später Wiederholung. Der Coach
   erklärt immer, warum; er zeigt es auf dem Brett und spricht es (Abschnitte 14 bis 21 gelten weiter).
5. **Partie gegen einen Gegner, den man schlagen kann.** Er spielt wie ein Anfänger, nicht wie eine gedrosselte
   Maschine, passt sich an und verschenkt nichts Unsinniges. Der Coach hilft vor groben Fehlern und lässt zurücknehmen.
6. **Sprache nach Alter.** Kurze Sätze in gutem Deutsch, keine Ketten von „und dann“, kein Lob ohne Grund, kein Druck:
   keine Serie, die reißt, kein Vergleich mit anderen, Einheiten von fünf bis zehn Minuten mit gutem Ende.
7. **Für Eltern.** Eine Seite mit dem, was schon sitzt, was als Nächstes kommt und wie man helfen kann; Turniertermin,
   Trainingsplan bis dahin, Tagesbegrenzung.
8. **Schutz.** Kein Konto, keine Anmeldung, kein Chat, keine Verbindung zu fremden Spielern, keine Werbung, keine
   Auswertung außerhalb des Geräts.
9. **Eigene Gestaltung und eigene Spiele.** Keine Nachbildung bekannter Lern-Apps, ihrer Figuren, Texte oder Level.

Pilot zuerst: Zugang, Prüfung, Stufen 1 bis 3 und Partie für 8 bis 10; Abnahme mit einem Kind am Gerät; danach die
übrigen Stufen und Altersgruppen. Abnahmen: siehe TASKS.md, Abschnitte KZ, KL und KG.


## 25. Laut mitdenken: Aufnahme während der Partie (Eigentümer 29.12.2026)

Wunsch: beim Spielen aussprechen, was man denkt; der Coach soll die Gedanken kennen und in die Auswertung einbauen.
Entschieden: zuerst die Aufnahme in der App mit Auswertung auf dem PC, eine Live-Stimme erst danach als eigener Versuch.

1. **Warum.** Aus den Zügen sieht der Coach, dass etwas schiefging. Aus den Gedanken erfährt er, warum: Drohung nicht
   gesehen, gesehen und falsch bewertet, falsch gerechnet, richtig gesehen und nicht getraut, ohne Plan gezogen. Jede
   dieser Ursachen braucht eine andere Übung.
2. **Ablauf.** Vor der Partie gegen den Coach „Laut mitdenken“ einschalten. Die App nimmt auf und merkt sich zu jedem Zug
   den Zeitpunkt. Nach der Partie „An den PC geben“. Der PC schreibt lokal ab, ordnet jeden Satz einem Zug zu, legt die
   Engine-Werte daneben. Claude ordnet auf dem PC ein, belegt jede Aussage mit dem Wortlaut. Das Ergebnis kommt mit dem
   Profil zurück aufs Handy.
3. **Während der Partie keine Rückmeldung zum Gesagten.** Aufgenommen wird nur in der App, gegen den Coach.
4. **Schutz.** Aufnahme nur nach Antippen, mit deutlichem Zeichen; Ton bleibt auf dem Gerät, bis er übergeben wird, und
   verlässt es nur verschlüsselt (öffentlicher Schlüssel in der App, privater nur auf dem PC). Nicht im Kinderzugang.
   Ton, Abschrift und Befunde nie ins Repository.
5. **Ohne KI zur Laufzeit** gilt weiter: Die App ruft kein Sprachmodell auf.
6. **Später, nur mit neuem Auftrag:** Live-Gespräch beim Nachbesprechen und gegen den Coach. Stellung, Engine-Werte und
   Erklärungen kommen dann aus der App, das Sprachmodell führt nur das Gespräch; der Zugang läuft über einen eigenen
   geschützten Dienst, nie über einen Schlüssel in der App. Nie in laufenden Partien gegen Menschen.

## 26. Meisterkurse: ein Drehbuch, drei Ausgaben (Eigentümer 29.12.2026, Nachtauftrag)

Wunsch: Lehrvideos in voller Tiefe, bis zum Matt oder mindestens bis zum 30. Zug, für die 20 wichtigsten Eröffnungen und
die 200 wichtigsten Endspiele; möglichst immer zum Mitmachen in der App; dazu klären, ob YouTube das später per API
aufnehmen kann oder eine eigene Website leichter ist.

1. **Ein Drehbuch je Kurs** (`kurse/<id>.json`, reine Daten; Form in TASKS.md „Schnittstelle Meisterkurse“ und
   `docs/meisterkurse/format.md`). Daraus entstehen ohne zweite Fassung: die Lektion in der App (Film, der an Fragen
   anhält und den Zug auf dem Brett annimmt), das Video quer (1920×1080, ganzer Kurs) und hochkant (1080×1920,
   Kurzfassung) und der feste Link `#kurs=<id>&zug=<nr>`, der aus einer Videobeschreibung oder einer Website genau an
   die Stelle zum Mitspielen führt. Das Format erweitert die Folgen aus „Zeig mir“ um Fragen (wie in den Lektionen),
   Felder, Herkunft je Zug und Übungen zum Selberspielen. Vorhandenes bleibt: Folgen, Kapitel, Endspiele, Vorrat.
2. **Auswahl nach Daten.** Eröffnungen nach Häufigkeit bei 1200–1500 (`human.json`), das Repertoire der App zuerst,
   danach die häufigsten Eröffnungen der Gegner (`docs/meisterkurse/eroeffnungen.md`). Endspiele nach Nutzen für
   1200–2000, Rang 1 bis 200 (`docs/meisterkurse/endspiele.md`); die vorhandenen Endspiele der App gehören dazu.
3. **Aufbau eines Eröffnungskurses:** Absicht, Plan beider Seiten, Mittelspiel, Übergang, Verwertung bis zum Ende,
   bevorzugt an einer belegten Meisterpartie, die der Hauptlinie folgt; dazu zwei bis drei häufige Abweichungen mit
   Strafe oder Antwort. **Aufbau eines Endspielkurses:** Ziel, Merksatz, Vorführung gegen die zäheste Verteidigung bis
   Matt, Umwandlung oder gesichertem Remis, verlockende Fehlzüge mit Widerlegung, danach Selberspielen.
4. **Mitmachen überall.** Der Film hält an Entscheidungen an, erklärt richtige, gleich gute und falsche Antworten und
   läuft weiter; jederzeit „Ab hier selbst spielen“; ausgewählte Fragen werden Karten der Wiederholung.
5. **Abnahme je Kurs** (Wächter `tools/kurs-pruef.mjs`, kein Kurs ohne): jede Stellung legal; jede Bewertung gerechnet
   (Stockfish ab Tiefe 22, Schlüsselstellungen ab 26; Endspiele bis sieben Steine gegen die Tablebase); Zugzeichen aus
   der Rechnung; jeder Zug nach dem Buch mit Herkunft (Buch, Meisterpartie, Statistik, Stockfish, Tablebase);
   Hauptfilm erreicht Matt oder Zug 30; Aussagen über Angriff, Deckung, Fesselung, Schach und Matt maschinell gegen die
   Stellung geprüft; Häufigkeiten nur aus Daten; Meisterpartien nur mit Quelle. Danach liest ein **anderes** Modell
   Schach und Deutsch gegen, erst dann gilt der Kurs als `geprueft`. Es gilt Abschnitt 23: Der Plan geht vor dem
   Engine-Zug; ist etwas deutlich stärker, werden beide genannt und abgewogen.
6. **Reihenfolge.** Phase 0: Format, Prüfung, Abspieler, Film, Listen (Spuren KU, KF, KE, KN). Phase 1: Pilot mit
   London und drei Endspielen (Grundmatt, Bauern-, Turmendspiel), Abnahme durch den Integrator an Handy- und
   Tischgröße, hell und dunkel, je ein Probevideo. Phase 2: Serie in Paketen ohne gemeinsame Dateien, nach Rang;
   lieber wenige sehr gute als viele mittelmäßige. Phase 3: Kursübersicht, Metadaten, Bericht. Wiederholt sich eine
   Schwäche, wird das Werkzeug geändert, nicht jeder Text einzeln.
7. **Verbreitung** (`docs/meisterkurse/verbreitung.md`): Die App ist das Zuhause der Interaktion; ein Video kann nur
   zeigen und verlinken. Was die YouTube-API kann, was eine eigene Website kann und was empfohlen wird, steht dort mit
   Quellen. Hochladen, Konten, Projekte und Domains bleiben beim Eigentümer.
8. **Budget.** Ton: Zuwachs von `audio/` klein halten (in der ersten Nacht höchstens 200 MB); Sätze, die nur im Video
   vorkommen, bleiben außerhalb des Repositorys. Videos nie im Repository. Kursdaten werden einzeln nachgeladen, die
   App startet am Handy so schnell wie bisher. Rechnen: Stockfish mit festen Tiefen, Zwischenstände fortsetzbar
   außerhalb des Repositorys.
9. **Stand am 30.12.2026, 07:30** (Ende der ersten Nacht; „gelesen“ heißt: von einem zweiten Leser ganz gelesen, Schach
   nachgespielt oder nachgerechnet; maschinell geprüft sind alle Kurse im Index).
    - [x] Format, Wächter, Abspieler mit Mitmachen, fester Link, Film quer und hochkant, Metadaten, Kursübersicht.
    - [x] Listen: 20 Eröffnungen, 200 Endspiele (Tablebase), Musterkatalog, Stufenstatistik (`kurse/plan/`, `kurse/stufen.json`).
    - [x] Eröffnungen 1 von 20 abgenommen: `e-london`.
    - [ ] `e-italienisch`: auf main, gelesen, eine letzte Berichtigung offen; der Hauptweg endet bei Zug 30 ausgeglichen
          (Ziel war Matt oder Verwertung). Im Index deshalb „entwurf“.
    - [ ] Eröffnungen 18 von 20 offen, als Nächstes `e-caro-kann`, dann Beschleunigter Drache und Slawisch.
    - [x] Endspiele 10 von 200 gelesen: `n-opposition`, `n-schluesselfelder`, `n-quadrat`, `n-damenmatt`, `n-turmmatt`,
          `n-sechste`, `n-halten`, `n-turm-grundreihenmatt`, `n-lucena`, `n-reserve-tempo`.
    - [ ] `n-fern`: auf main, wird umgebaut (neue Stellung mit Gegenbeispiel eine Linie daneben, Belege aus der Tablebase).
    - [ ] Endspiele 189 von 200 offen (Reihenfolge nach Rang in `kurse/plan/endspiele.json`).
    - [x] Muster 3 von 32 gelesen: `m-gabel`, `m-grundreihe`, `m-griechisches-geschenk`.
    - [ ] Muster 29 offen; für 24 fehlen noch belegte Stellungsreihen (8 Reihen mit 52 Stellungen liegen vor).
    - [x] Ton für sieben Kurse; Filme mit Ton für `e-london`, `n-schluesselfelder`, `n-lucena` (quer und hochkant).
    - [ ] Filme mit Ton für die übrigen Kurse; die Endspielfilme sind mit drei bis fünf Minuten kürzer als die
          Vorgabe von acht (für ein einzelnes Endspiel richtig, für YouTube zu Reihen bündeln).
    - [ ] Stufenstatistik in den übrigen 18 Eröffnungskursen (eingebaut bisher in London und Italienisch).
10. **Nachtrag des Eigentümers (29.12., gilt vorrangig für Auswahl und Drehbuch).** Wortlaut: „Wichtig ist, auf
    effiziente lerngewinne zu ziehen, zmj. Muster die [man] verfolgt und die man am verschieden stellen einbringen
    kann, schwäche f7,greek gift u.a. Ziel ist Aufbau zu elo 2500. Wir benötigen in den videos one auch fallen für
    beide Seiten, Statistiken für elo 1400 bis 3000,rekurs auf berühmte Spieler oder Partien... es soll lehrreich und
    gleichzeitig unterhaltsam sein. Mit merksprüchem“
11. **Übertragbare Muster sind das Rückgrat.** Ein Katalog von 30 bis 40 Mustern (`kurse/plan/muster.json`, Kurse
    `kurse/m-<name>.json`): Erkennungszeichen, Bedingungen („geht nur, wenn …“), Plan dorthin, Stellungen, in denen es
    geht, und ähnliche, in denen es nicht geht, Merkspruch. Jeder Eröffnungsfilm und jedes passende Endspiel verweist
    auf seine Muster („Das kennst du aus …“), jedes Muster nennt mindestens drei Eröffnungen. Geübt wird gemischt:
    dieselbe Idee an wechselnden Stellungen, auch dort, wo sie scheitert (Übertragung statt Auswendiglernen).
12. **Reihenfolge nach Lerngewinn.** Rang = Häufigkeit der Stellung × verlorene Gewinnaussicht bei 1200–1800 ×
    Übertragbarkeit (in wie vielen Eröffnungen und Partiephasen dieselbe Idee wiederkehrt; 1 bis 3). Häufigkeit aus
    `human.json` und `kurse/stufen.json`; verlorene Gewinnaussicht = Unterschied zwischen dem Wert des besten Zugs und
    dem, was die Stufe im Mittel spielt (Stockfish, Gewinnaussicht statt Bauern); wo nicht gezählt werden kann, steht
    der Wert als Schätzung gekennzeichnet in den Listen. Gebaut wird in dieser Reihenfolge, nicht nach
    Vollständigkeit. **Stufen:** 1400, 1600, 1800, 2000, 2200, 2500. Jeder Kurs hat einen Kern für 1400 und freiwillige
    Vertiefungen höherer Stufen im selben Film („Willst du wissen, was ein Meister hier sieht?“).
13. **Ehrlich zum Ziel 2500.** Filme allein bringen niemanden auf 2500. Der Anteil, den dieser Plan ansetzt: bis 1600
    etwa ein Drittel Lernen (Kurse, Muster), zwei Drittel Üben und eigene Partien mit Auswertung; ab 1800 höchstens
    ein Fünftel neue Inhalte, der Rest gemischte Übung, Rechnen, lange Partien und deren Auswertung (Abschnitte 1
    bis 12 und 25). Die Kurse liefern dafür die Sprache: Muster mit Namen, Bedingungen und Gegenbeispielen, auf die
    Diagnose und Auswertung verweisen können. Das ist eine Planannahme, keine Messung; gemessen wird am Fortschritt
    in der App.
14. **Fallen, Statistik, Partien, Sprüche.** Je Eröffnung mindestens eine Falle, die die eigene Seite stellt, und eine,
    in die sie tappt, mit Häufigkeit, richtiger Verteidigung und der Angabe, ob der Zug gesund ist oder nur auf den
    Fehler hofft. Statistik nach Stufen (`kurse/stufen.json`): 1400 bis 2200 aus gewerteten Lichess-Partien, 2500+
    online, Großmeister am Brett getrennt; keine Prozente unter n = 100; „3000“ heißt immer „online“. Je Eröffnung und
    Musterfamilie ein belegter Bezug auf eine echte Partie oder einen prägenden Spieler (Quelle, legal nachgespielt;
    keine erfundenen Zitate, Legenden als Legende). Je Muster, Eröffnung und Endspiel genau ein Merkspruch in
    `kurse/merksprueche.json`, von einem zweiten Modell geprüft.
15. **Unterhaltsam und lehrreich.** Einstieg mit Frage oder Schockmoment, vor jeder Auflösung raten lassen, ein
    Hauptgedanke je Kapitel, Kapitel von ein bis zwei Minuten, Kern 8 bis 15 Minuten, trockener Humor ohne Albernheit
    und nie auf Kosten des Lernenden. Der Wächter prüft, was sich prüfen lässt (Falle je Seite, Muster, Statistik,
    Partie, Spruch, gleiche Satzanfänge über Kurse hinweg).
16. **Pilot nach dem Nachtrag:** Londoner System mit dem griechischen Geschenk (einmal geht es, einmal nicht), je einer
    Falle für jede Seite, der Tafel nach Stufen, einem belegten Partiebezug und einem Merkspruch; der Musterkurs
    `m-griechisches-geschenk`; drei Endspiele. Spuren: MU (Musterkatalog), SF (Statistik nach Stufen).
17. **Regeln aus der Pilot-Abnahme (30.12., gelten für jeden Serienkurs).** (a) Statistik nur mit Pointe: höchstens zwei
    Tafeln je Eröffnung, die erste nicht vor Minute zwei, je Tafel ein Satz, der etwas Überraschendes sagt; keine Tafel
    und kein Satz über fehlende oder zu wenige Daten (das steht in `quellen`). (b) Kein Bezug auf eine Person („in
    deinen Partien“): Die Kurse sind öffentlich und müssen für jeden stimmen. (c) Kurstexte sprechen nie über „App“
    oder „Video“; derselbe Satz läuft an beiden Orten. (d) Merksprüche sollen im Ohr bleiben: Reim oder Rhythmus,
    höchstens zwölf Wörter, sachlich richtig, nicht mehr versprechen, als wahr ist. Die Textspuren liefern den Sachkern,
    **ein** Autor schreibt alle Sprüche, ein zweites Modell liest sie paketweise. Der Spruch steht am Kursende als
    Schlusskarte über der letzten Stellung und wird gesprochen; kein Kurs endet mit einem nackten Zug. (e) Das Brett
    behält bei Fragen seine Größe. (f) Im Film steht der Musterhinweis nur in den Teilen, die das Muster behandeln.
    (g) Quer-Video einer Eröffnung = Hauptfilm und beide Fallen, höchstens 16 Minuten; Abweichungen sind Vertiefungen
    (`tiefer:true`) und laufen auf Wunsch. (h) In gesprochenen Sätzen keine Zugschrift, deutsche Figurennamen; lange
    Zugfolgen in Etappen von höchstens drei Halbzügen mit je einem Satz zum Plan. Was sich davon prüfen lässt, prüft
    `kurse.js` (`regeln()`), nicht der Gegenleser.
18. **Aufteilung der Serie.** Je Kurs eine Datei, je Art eine Textspur mit dem abgenommenen Vorbild: Eröffnungen nach
    `e-london`, Muster nach `m-griechisches-geschenk`, Endspiele nach `n-lucena`, `n-turmmatt`, `n-schluesselfelder`.
    Züge, Werte, Fallen und Quellen kommen nur aus den gerechneten Plandateien (`kurse/plan/*.json`), Zahlen nur aus
    `kurse/stufen.json`; die Textspur rechnet nicht selbst und erfindet nichts. Takt: Kurs als `entwurf`, Wächter,
    Durchsicht am Brett bei 390×800 (jede Frage richtig und mit dem verlockenden Fehler), Gegenlesung durch ein anderes
    Modell, Berichtigung, `geprueft`, dann Ton und Film. Reihenfolge: Repertoire-Eröffnungen, Muster nach Rang und
    Endspiele nach Rang im Wechsel; bei Zeitnot gehen Muster vor (Punkt 11).
19. **Kurston und Platz.** Der Ton für rund 220 Kurse braucht nach der Messung am Pilot etwa 340 bis 420 MB; zusammen
    mit der heutigen Seite wird die Grenze von 1 GB erreicht. Deshalb hat jeder Kurs einen eigenen Tonindex, damit der
    Kurston später an einen anderen Ort ziehen kann, ohne die App zu ändern. Wohin (eigenes Repository, eigene Seite),
    entscheidet der Eigentümer; bis dahin wird nur der Pilot vertont, alle anderen Kurse laufen stumm und interaktiv.
20. **Sinnvolle Erweiterungen, nach Nutzen geordnet** (beim Bau aufgefallen, noch nicht begonnen):
    - [ ] **Musterübung über Kurse hinweg.** „Geht das hier?“ mischt heute die Stellungen eines Musters. Mehr bringt
      die Mischung mehrerer Muster („Welches Muster liegt hier, oder keines?“), gespeist aus dem Katalog. Das ist die
      Übertragung, die der Nachtrag verlangt, und kostet nur Abspieler, keine neuen Texte.
    - [ ] **Diagnose verweist auf Kurse.** Verliert jemand in eigenen Partien wiederholt an derselben Art Stellung
      (Grundreihe, Turmendspiel mit Mehrbauer), schlägt die Auswertung den passenden Kurs mit Link auf die Stelle vor.
      Die Kennungen der Muster und Endspiele sind dafür da.
    - [ ] **Ziel „Plan halten“ für Übungen.** Eröffnungsübungen ab der Planstellung haben kein passendes Ziel (heute
      behelfsweise Remis nach 15 Zügen). Ein Ziel „Bewertung nach n Zügen nicht schlechter als …“ macht sie ehrlich.
    - [ ] **Häufigkeit unter der Zählschwelle.** Fehlzüge, die in `stufen.json` nicht ausgewiesen sind, brauchen eine
      Form ohne erfundenen Anteil („selten“, ohne Zahl).
    - [ ] **Kapitelmarken aus dem Drehbuch in die Kursübersicht**, sodass die lokale Seite je Kapitel direkt an die
      Stelle zum Mitspielen führt; Grundlage einer späteren Website (Punkt 7).
    - [ ] **Eröffnungskurse aus Sicht des Gegners.** Für jede Falle, in die die eigene Seite tappt, eine Karte in der
      Wiederholung mit vertauschten Seiten.
    - [ ] **Stufen 2000 bis 2500 füllen.** Die Vertiefungen heutiger Kurse reichen bis etwa 1800; darüber fehlen
      Stoffe (Rechnen langer Varianten, Prophylaxe, Endspieltechnik mit mehreren Figuren). Erst nach der Serie.
