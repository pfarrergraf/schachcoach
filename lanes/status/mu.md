# Spur mu – 30.12.2026

## Stand

Eine Scheibe dieser Runde: MU.3 m-ablenkung (Rang 5) vollständig geliefert. Damit sind die ersten fünf MU.3-Muster vorhanden. MU.3–MU.5 bleiben insgesamt offen; TASKS.md bleibt unverändert.

- Brettprüfung `ablenkung(c, zug)` in `tools/kurs-muster.mjs`: legaler Schlag des Angebots entfernt einen Verteidiger einer angegriffenen Dame oder eines Turms. Ersatz zählt nur mit legaler Rücknahme auf jeden billigeren Schlag des Ziels. Gefesselte Figuren zählen dabei nicht als Ersatz.
- Drei geht: London Rxe4 (+7,17; Abstand 0,19), Italienisch Ng4 (+7,78; bester Zug), Caro-Kann-Vorstoß Nxb5 (+8,45; bester Zug).
- Zwei gehtNicht: Italienisch mit Turm e2 statt e1 (`zwang`, Ng4 Qxe2, +0,20; Abstand 5,28; besser Qxb6); London mit Dame b5 statt e8 (`ersatz`, Rxe4 dxe4 Nxc4 Qxc4, +1,07; Abstand 1,84; besser Nxc4). Beide Paare versetzen tatsächlich nur einen Stein ohne Materialänderung.
- Annahme und Ablehnung sind zusätzlich belegt: `rechnung.zweige` enthält zwölf Zweige, alle Tiefe 26 und MultiPV 3. Jede legale Annahme des Angebots und die beste in MultiPV 3 enthaltene Ablehnung werden separat gerechnet. Die unbeschränkte Hauptrechnung bestimmt weiterhin die beste Verteidigung.
- Sämtliche Rechnungen: nativer Stockfish, vier Fäden, nice 15, Werte aus Weißsicht. Zwischenstände und Protokolle unter `/tmp/mu-ablenkung/`. Kein Netz, keine GPU.
- `kurse/plan/muster.json` und `docs/meisterkurse/muster.md` aus dem Werkzeug erzeugt. Tests prüfen konkrete Ablenkungen, legale Ersatzdeckung, beide fehlenden Bedingungen, reine Einzelstein-Paare und unvollständige oder falsche Zweigbelege.

## Prüfung

- `node --test tests/kurs-plan-m*.test.mjs`: Exit 0, beide eigenen Testdateien bestanden.
- `node tools/kurs-muster.mjs --check`: Exit 0; Daten und Doku reproduzierbar.
- `node tools/check.mjs`: Exit 0; 144 Lektionen, drei bekannte Hinweise.
- `node --test tests/*.test.mjs`: Exit 1; 179 Testdateien, 169 bestanden, zehn fehlgeschlagen. Neun entsprechen dem vorherigen Spurstatus: be-messung, kurs-film-bild, kurs-film, kurs-seite-browser, kurse-london, kurse-nachtrag, profil, syntax, varianten. Diese unveränderten Fremdtests nicht erneut untersucht.
- Zusätzlich `kurse-pilot-muster`: gezielt direkt ausgeführt (`node tests/kurse-pilot-muster.test.mjs`), sieben Prüfungen bestanden; allein der Aufruf von `kurs-film --plan` scheitert mit `spawnSync /usr/bin/node EPERM`. Damit ist hier die Sandbox-Ursache belegt. Kein Änderungsbedarf an Shared Files.
- `git diff --check`: grün.
- Protokolle: `/tmp/mu-ablenkung/own-tests.log`, `generator-check.log`, `all-tests.log`, `check.log`, `pilot-leser.log`, `t26.log`.

## Übergabe

`handoff/lanes/mu.commit.json` fordert den gezielten Commit der sechs geänderten Dateien und `ready: true` an. Bestehende Fremdbefunde und der belegte Sandbox-Fehler hindern dies gemäß Spurregeln nicht; der Runner fährt das volle Gate vor dem Merge. Die ready-SHA trägt ausschließlich der Runner ein.

## Nächster Schritt

Integratorantwort mu-patt1 als nächste eigene Scheibe: Patt als Rettung und Unterverwandlung in den Katalog aufnehmen, Rang aus den Faktoren berechnen; Häufigkeitszählung des griechischen Geschenks auf zu enge Erfassung prüfen und einen unveränderten Rang begründen. Danach MU.3 in Rangfolge weiterführen, derzeit m-bauernhebel (Rang 6 vor Katalogerweiterung). Suchgrundlage und ausführliche Fortsetzung stehen im Beiblatt.
