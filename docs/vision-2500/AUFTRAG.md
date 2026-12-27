# Schachcoach 2500 – Entwicklungsauftrag (überarbeitete Fassung)

Stand 27.12.2026. Diese Datei ist der Auftrag an alle Agenten, die am adaptiven Trainer arbeiten. Der Plan mit
Arbeitspaketen steht in [PLAN.md](PLAN.md), die bindenden Regeln stehen in [AGENTS.md](../../AGENTS.md). Bei
Widerspruch gilt AGENTS.md.

## 1. Auftrag in einem Satz

Schachcoach soll aus echten Partien erkennen, welche Fähigkeit einem Spieler fehlt, genau diese Fähigkeit üben lassen
und danach unabhängig prüfen, ob sie in neuen Stellungen und in neuen Partien ankommt.

Maßstab ist die messbare Verbesserung der Spielstärke je Trainingsstunde. Die Menge der Inhalte ist kein Ziel.

## 2. Ziele und Grenzen der Zusage

- Erstes Ziel: der Weg von etwa 1400 auf 2000 (Lichess Blitz und Rapid). Dafür wird gebaut und gemessen.
- Zweites Ziel: ein Lehrplan-Gerüst bis 2500. Inhalte oberhalb von 2000 entstehen erst, wenn die Stufen darunter
  nachweislich wirken.
- Wertungen werden je Plattform (Lichess, Chess.com, FIDE) und je Bedenkzeit (Bullet, Blitz, Rapid, klassisch) getrennt
  geführt. Die App verspricht keine Wertungszahl.
- Jede Aussage über Wirkung braucht eine Messung. Fehlt sie, steht dort „Annahme“.

## 3. Was nicht gebaut wird

- Kein Sprachmodell zur Laufzeit, kein Pflicht-Server, kein Framework, keine Build-Kette, kein CDN.
- Kein Umbau von `app.js` als eigenes Vorhaben. Neue Funktionen kommen als eigene Module und werden schmal eingehängt.
- Keine zweite Pipeline neben den vorhandenen Werkzeugen (`tools/`), keine neuen Teilsysteme, wo ein Modul schon passt.
- Kein öffentlicher Upload, kein Push, kein Konto anlegen ohne ausdrückliche Freigabe des Eigentümers.
- Keine Texte, die sich auf eine bestimmte Person beziehen. Das Repository ist öffentlich.

## 4. Der Kreislauf, um den es geht

```text
echte Partien ─► Diagnose (Fehlerart + vermutete Ursache) ─► Kompetenzprofil mit Unsicherheit
      ▲                                                              │
      │                                                              ▼
Prüfung an Partien ◄─ Prüfung an unbekannten Stellungen ◄─ Kur: gezielte Übungsformen ◄─ Tagesplan
```

Eine Schwäche gilt erst als behoben, wenn drei Dinge belegt sind: Die Übung sitzt, eine Prüfung mit unbekannten
Stellungen ist zweimal mit Abstand bestanden, und die Fehlerquote in neuen Partien ist nachweislich gesunken. Ein
Rückgang, der noch Zufall sein kann, heißt „Hinweis“.

## 5. Reihenfolge

1. **Ein Kreislauf ganz** (Pilot): die Kompetenz „Kontrolle vor dem Zug“. Dort liegen nach der Auswertung der
   vorhandenen Partien die meisten Fehler. Vom Partiefehler über Diagnose, Kur und Prüfung bis zur Messung an neuen Partien.
2. **Abnahme des Piloten** durch den Eigentümer am Gerät. Erst danach weitere Kompetenzen nach demselben Muster.
3. **Neue Übungsformen** in der Reihenfolge des erwarteten Nutzens: Drohungen erkennen, Rechnen, Vorteil verwerten,
   Pläne im Mittelspiel, Meisterpartien.
4. **Reichweite** (Videos, Gemeinschaft) läuft nebenher, soweit sie keine Freigabe braucht.

## 6. Wer arbeitet wie

| Rolle im ursprünglichen Auftrag | Hier |
|---|---|
| Orchestrator, Chief Architect | KAI (Integrator): schreibt Abschnitte in `TASKS.md`, legt Spuren an, sichtet |
| Software Engineering, Data Engineer, Chess Analyst | Spuren (`lanes`) in eigenen Worktrees, je Abschnitt eine Spur mit Dateigrenzen |
| Quality Assurance | Ein anderes Modell als der Autor prüft (Codex prüft Claude und umgekehrt), dazu das Gate |
| Chess Research, Learning Scientist | Rechercheaufträge mit Quellen und Evidenzstufe nach `docs/forschung/paedagogik.md` (S, T, W) |
| UX Designer | Einbau nach Apple HIG, Abnahme durch den Eigentümer am Handy |
| Open Source Manager, Media Automation | Eigene Abschnitte, ohne Push und ohne Upload |

Regeln für alle:

- Jede Spur ändert nur die Dateien, die ihr Abschnitt nennt. Sie hakt nur ihre eigenen Punkte ab.
- Prüfen heißt widerlegen wollen. Wer prüft, bekommt den Code und die Daten, nicht die Schlussfolgerung des Autors.
- Schachliche Aussagen belegt Stockfish über die ganze Zugfolge, nie ein Sprachmodell.
- Schwellenwerte stehen als benannte Konstanten an einer Stelle und sind im Plan als Annahme gekennzeichnet.

## 7. Drei getrennte Abnahmen

Kein Paket ist fertig, weil die Oberfläche läuft. Jedes Paket nennt, was es belegt:

1. **Technisch richtig:** Tests, Gate (`npm test`, `npm run check`), Migration alter Stände, offline, kleine Bildschirme.
2. **Schachlich richtig:** jede Stellung gültig, jede Lösung und jede Widerlegung über die ganze Folge mit Stockfish geprüft.
3. **Pädagogisch wirksam:** erst behauptet, wenn eine Messung vorliegt (Prüfung mit unbekannten Stellungen, Partiekennzahlen).

## 8. Daten und Schutz

- Alles Persönliche bleibt auf dem Gerät oder unter `.cache/` (nicht versioniert). Profile, Diagnosen, Namen und
  Schlüssel kommen nie ins Repository.
- Jedes neue Datenformat trägt eine Version und hat eine getestete Migration.
- Prüfungsaufgaben und Trainingsaufgaben sind fest getrennt, auch nach Partie und Stellung. Was in einer Prüfung
  vorkommen kann, wird nie geübt.
- Jede Datenquelle steht mit Lizenz im Verzeichnis der Quellen ([PLAN.md](PLAN.md), Abschnitt 8).

## 9. Rechner

Die App läuft auf jedem Handy im Browser. Der starke Rechner dient nur der Herstellung: Stockfish nativ auf vielen
Kernen für Prüfungen und Datensätze, die Grafikkarte nur für Stimme, Video und, falls es sich lohnt, Modelle für
menschliche Zugwahl. GPU-Arbeit läuft ausschließlich über `kai gpu run` und gibt den Speicher danach frei.

## 10. Was gegenüber dem ursprünglichen Auftrag geändert ist

| Ursprünglich | Geändert zu | Grund |
|---|---|---|
| 23 Kompetenzen sofort modellieren | 10 Kompetenzen, jede mit einer messbaren Quelle; die 23 sind ihnen zugeordnet | Mehr lässt sich aus den Daten nicht ehrlich schätzen |
| Bayesian Knowledge Tracing, Item Response Theory untersuchen | Start mit drei getrennten Belegen je Kompetenz: Trefferquote erster Begegnungen mit Unsicherheit, Prüfungen, Fehlerquote in Partien mit belegtem Vergleich | Durchschaubar, testbar, reicht für die erste Steuerung |
| Denkfehler erkennen | Hypothese aus Fehlerart, Zugzeit und Restzeit, bestätigt durch eine Frage mit einem Tipp | Ursachen folgen nicht aus Enginewerten |
| Sechs Übungsformen je Fehler | Fünf Formen, davon drei mit vorhandenen Mitteln; Kontraststellungen und eine getrennte Prüfdatei, beide mit Stockfish belegt | „Ähnliche Stellung, in der das Motiv nicht geht“ braucht Engine-Belege; eine Prüfung braucht Stellungen, die nie geübt werden |
| Zehn Agentenrollen | Integrator, Spuren, Gegenprüfung durch ein anderes Modell | So arbeitet die vorhandene Infrastruktur |
| Sieben neue „Labs“ | Erst ein Kreislauf, dann Formen nach Nutzen | Pilot vor Serie |
| `app.js` aufteilen | Nur neue Module, schmal eingehängt | Kein Umbau ohne Not |
| Gegner 1000 bis 2500, Maia | Statistik nach Wertungsband vorberechnet; Maia nur als Herstellungswerkzeug prüfen | Keine Modelle zur Laufzeit |
| 12-Wochen-Studie mit Vergleichsgruppe | Erst Messung am einzelnen Spieler mit Ausgangswert; Studie als späteres Paket mit Einwilligung | Braucht Menschen, Schutzkonzept und Freigabe |
| Upload-Schnittstellen anbinden | Freigabeschlange und Probelauf; Upload bleibt Handarbeit des Eigentümers | Freigaberegel |
| Curriculum bis 2500 ausarbeiten | Stufen bis 2000 mit Prüfkriterien, darüber nur Gerüst | Erst belegen, dann ausbauen |
| „Garantie“ vermeiden, sonst offen | Feste Regel, wann „behoben“ gilt und wann zurückgestuft wird | Macht den Anspruch prüfbar |
