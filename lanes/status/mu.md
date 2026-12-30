# Spur mu – 30.12.2026

## Stand

Eine Korrekturscheibe nach `mu-gegen1` und `mu-sparen1`: die vier Fehler der Gegenlesung und die gesprochenen Zugkürzel berichtigt. Keine neuen Muster begonnen; MU.3–MU.5 bleiben offen. TASKS.md bleibt unverändert.

- Grundreihen-Gegenbeispiel: Fluchtfelder der zweiten Reihe sind nicht mehr vom schwarzen Turm gesperrt. Der stehen gebliebene weiße Bauer c2 ist in der generierten Dokumentation ausdrücklich genannt; dieses Paar wird nicht mehr als reine Steinversetzung beschrieben.
- Damengambit-Gegenbeispiel: Der Springer d4 wird vom Damenschach nicht mitangegriffen. Keine Behauptung mehr, die Dame greife ausschließlich den König an.
- Lehrfolgen von Gabel und Überlastung enden beim Motivgewinn oder seiner Widerlegung, vor den beanstandeten späteren Verteidigungsfehlern. Vollständige Enginevarianten bleiben als Rechnungsbelege erhalten. Der Prüfer fordert weiterhin exakt das vorgesehene Präfix; beliebiges Kürzen wird abgewiesen.
- Alle 27 MU.3-`warum`-Texte in Klartext ohne Zugkürzel und Semikolonketten. Überlastung spricht von einem Stein, einschließlich Bauern. Bedingungen von Grundreihe und Überlastung präzisiert. Beim Caro-Beispiel blockiert der eigene Läufer den e-Freibauern zunächst weiterhin ausdrücklich.
- Werkzeug: Prüfung gesprochener Felder auf Zugschrift und Semikola; Vergleich des Figuren- und Bauerninventars. `--check` meldet das bekannte Grundreihenpaar als Inventarabweichung. Tests decken die Hinweise, die Ausnahme und die verkürzten Lehrfolgen ab.
- Direkter Vergleich mit HEAD: bei allen 41 Stellungen s, fen, m, vollständige Rechnung, fehlt, besser und vergleich unverändert. Alle 32 Ränge, Gewichte und Rangfaktoren unverändert. Keine Neuberechnung, keine GPU, kein Netz.

## Prüfung

- `node --test tests/kurs-plan-m*.test.mjs`: Exit 0; beide eigenen Testdateien bestanden.
- `node tools/kurs-muster.mjs --check`: Exit 0; Daten und Doku reproduzierbar. Ein dokumentierter Inventarhinweis.
- `node tools/check.mjs`: Exit 0; 144 Lektionen, drei bekannte Hinweise.
- `node --test tests/*.test.mjs`: Exit 1; 179 Testdateien, 169 bestanden, zehn fehlgeschlagen. Dieselbe Fremdfehlerliste wie im übernommenen Status der vorigen Runde, keine zusätzlichen Fehler. Gemäß `mu-pilot` nicht weiter untersucht oder erneut einzeln aufgelistet; der Runner fährt das volle Gate vor dem Merge.
- `git diff --check`: grün.
- Protokolle: `/tmp/mu-korrektur-own.log`, `/tmp/mu-korrektur-repro.log`, `/tmp/mu-korrektur-gate-tests.log`, `/tmp/mu-korrektur-gate-check.log`. Vergleichsstand: `/tmp/mu-korrektur-vorher.json`.

## Übergabe

Gezielter Commit über `handoff/lanes/mu.commit.json`, `ready: true`; die SHA trägt ausschließlich der Runner ein. Nach dieser Korrekturscheibe Pause gemäß Integratorantwort `mu-sparen1`: `waits_on = ["Integrator: x1 sparen"]`.

Noch offen aus WERKZEUG (`mu-gegen1`): unabhängige Neuberechnung späterer gegnerischer Entscheidungen gegen Alternativen sowie strukturierte Brettbehauptungen. Die aktuellen bekannten späteren Fehler erscheinen nicht mehr in den Lehrfolgen. Auch das zusätzliche reine Gabelbeispiel (`mu-gabel1`) und der Ersatz des Grundreihenpaars durch eine reine Steinversetzung bleiben für die Freigabe vorgemerkt.

## Nächster Schritt

Auf Freigabe des Integrators zu `x1 sparen` warten, keine neue Mustersuche starten. Nach Freigabe zuerst die noch offenen Werkzeugpunkte aus `mu-gegen1` vor einem weiteren MU.3-Muster erledigen. Danach `mu-patt1`: Patt als Rettung und Unterverwandlung in den Katalog aufnehmen und die Häufigkeit des griechischen Geschenks prüfen. Anschließend MU.3 in Rangfolge fortsetzen. Die bisherigen Suchgrundlagen und Hinweise bleiben im Beiblatt erhalten.
