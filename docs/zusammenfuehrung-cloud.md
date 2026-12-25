# Zusammenführung mit der Cloud-Sitzung (m3)

Vier Commits von `origin/main` seit 4b700a7 (`639afc5`, `ce7d57f`, `0a6f8dc`, `60f7998`) sind in den lokalen Stand eingegangen. Der lokale Stand führt: HIG-Oberfläche, `lernen.js`, PC-Profil `profil.js`.

## Wo welche Cloud-Funktion gelandet ist

| Cloud-Funktion | Ort jetzt | Bewusst anders |
|---|---|---|
| Alle Lichess-Partien importieren, bei jedem Start abgleichen, Hintergrund-Auswertung, „Schnell auswerten“ mit mehreren Stockfish (`partien.js`, `engine.js`, `lichess.js`) | unverändert als Handy-Weg; Oberfläche **Fortschritt › Meine Partien** (Status, „Jetzt nach neuen Partien sehen“, Schnell auswerten, Datei, Abmelden) | Nicht mehr unter „Heute“ und „Partie“. `mine()` (alter Abruf mit `Li.games`) entfällt. Nach der Anmeldung führt die Rückkehr auf Fortschritt. |
| Profil aus Browser-Partien (`profil.js` der Cloud) | `meine.js` (`verdichte`, `quote`, `regel`, `deName`) | Umbenannt, weil `profil.js` das PC-Profil ist. |
| PC-Profil und Browser-Auswertung | `Pa.profilBis(Pr.bisMs())`: Partien bis `stand.bis` werden nicht noch einmal ausgewertet (`pf`), nur neuere | Das PC-Profil hat Vorrang: Browser-Fehler aus Partien vor dem Profilende oder in derselben Stellung wie eine Profilkarte entstehen nicht. Karten-ID `f|<epd>` ist für beide gleich, also nie doppelt. Beim Entfernen des Profils kommen die Partien wieder in die Auswertung. |
| Fehlerarten aus eigenen Partien (`muster.js`) | Fehlerkarten (`Ln.fehlerHinzu(…, {art})`), „Woran es hakt“, „Nach Fehlerart“ im Reiter Taktik | Art wird auf Denkfehler des Profils abgebildet (`denkName`: Einsteller und Schlag ermöglicht = Figur ungedeckt gelassen, Drohung = Drohung nicht geprüft, Matt = Schach/Schlagzug übersehen; sonst eigener Name). Diese Denkfehler zählen in „Deine Denkfehler“ und in den Planergewichten mit (`denkfehler/gewichte(o, extra)`). Statt der Cloud-Leiter `S.mist` laufen sie in den FSRS-Karten; höchstens 30 noch nie geübte Browser-Fehler gleichzeitig (`fuelle`). |
| Mein Training: persönlicher Plan (`plan.js`, `plan.bin`) | Schritte als Eintrag `typ:'plan'` im einzigen Planer: `Ln.plane(…, {schritte})`, 1 bis 3 je nach Einheitsdauer, vor allem anderen und mit eigener Zeit. „Jetzt dran“ auf Heute, voller Plan und „Fünf Blicke“ auf Fortschritt | Keine zweite Planlogik (`plan(mins)`, `step`, `kurz` der Cloud entfallen). Fortschritt der Lektions- und Endspiel-Schritte aus der Kartenstabilität (`Ln.stufe`), der Stellungs-Schritte aus der Folge richtiger Antworten (`c.run`), die übrigen über Zähler `S.px`. |
| Mattprüfung mit Zuglimit und Uhr (`matt.js`) | Reiter Taktik › Mattprüfung mit Uhr; auch als Planschritt | Brett, Aufgabenzeile und Knöpfe der HIG-Oberfläche; Bestwerte in `S.mt`. |
| Planschritte direkt üben und automatisch prüfen | `tue`, `stand`, `pruefPlan` in `app.js`, Knöpfe „Üben“ und „Abhaken“ | Erledigte Fehler zählen über die Karten, nicht über `S.mist`. |
| Export mit allen Partien | „Auswertung als Datei speichern“ unter Meine Partien | Zusätzlich der Stand des PC-Profils (nur Zeitraum und Zahlen). |
| Partieblick mit eigenen Zügen, Gewinn verwerten, Rollentausch | `judge`/`urteil`, `verwerten`, `punish` im Reiter Taktik und als Planschritte | Partieblick schreibt weiter in das Protokoll von `lernen.js`. |
| Alte Tabs laden sich neu, Absturz bei Eröffnungsnamen | `sw.js` (Cache `sc-12`, Seiten älterer Fassungen bis `sc-11` laden neu), `controllerchange` in `app.js`; `deName` ist importiert | Neu laden erst, wenn keine Übung läuft. |
| `sw.js` | alle Dateien beider Seiten, auch `kette.js` | Cache-Version 12. |

## Nebenbei behoben

- Profilübernahme: `save()` kürzte `S.mist` auf 400, bevor die Karten angelegt waren. Jetzt zuerst `syncMist()`, dann speichern.
- `data-u` war doppelt belegt (Uhr im Ernstfall, Fehlerart); Fehlerarten heißen jetzt `data-ue`.

## Offene Punkte

- `plan.bin` im Repository ist der verschlüsselte persönliche Plan der Cloud-Sitzung; ohne Link mit Schlüssel (`#plan=…`) lässt er sich nicht prüfen. Getestet wurde mit einem eigenen Testplan in `localStorage`.
- Denkfehler-Namen des Profils sind freier Text der Schwarm-Läufe; abgebildet sind nur die vier bekannten.
- Die Browser-Auswertung kennt keinen Lehrwert und keine Erklärkarte; Karten daraus zeigen nur Motiv-Text, wenn das Profil die Stellung kennt.
