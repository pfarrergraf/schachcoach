# Spur KE – KE.1 übergeben

## Ergebnis

20 Eröffnungen mit stabiler Kennung, Rang, Name, ECO, Lernfarbe, legaler SAN-Kernfolge,
EPD, beobachteter Anzahl, Anteil und Auswahlgrund in `kurse/plan/eroeffnungen.json`.
Erst London, Italienisch, Caro-Kann, Beschleunigter Drache, Slawisch; danach die
15 häufigsten Kerne aus 32 zusätzlichen, explizit dokumentierten Kandidaten.
Tabelle und Messgrenzen: `docs/meisterkurse/eroeffnungen.md`.
Generator/Prüfung: `node tools/kurs-linien.mjs [--check]`.

Bezugsgröße: 1.644.008 Ausgangspartien, beide Spieler 1200–1499, ohne Bullet.
London-Kern: 51.717 Besuche = 3,146 %. Die Quelle zählt Stellungsbesuche bis Halbzug 16;
Anteile sind deshalb Näherungen an Partienanteile, nicht dedupliziert. Überlappungen
zwischen Familien werden ausdrücklich benannt. Kein Netz, keine Engine, keine GPU nötig.

## Prüfung

- `node tests/kurs-plan-e.test.mjs`: 5/5 bestanden.
- `node tools/kurs-linien.mjs --check`: bestanden.
- `node --test tests/*.test.mjs`: ausgeführt, Exit 1; 148/152 Testdateien bestanden,
  Dauer etwa 134 Sekunden. Vier bestehende Sandbox-Probleme, keine Änderung an deren Dateien:
  `be-messung.test.mjs`: uv kann im schreibgeschützten Benutzer-Cache keinen Lock anlegen;
  `syntax.test.mjs`: `spawnSync /usr/bin/node EPERM`;
  `profil.test.mjs` und `varianten.test.mjs`: erwartete stderr-Ausgabe des via spawnSync
  gestarteten Prozesses fehlt. Separater Minimalversuch bestätigt error=EPERM bei spawnSync.
- `node tools/check.mjs`: Exit 0; nur die drei vorhandenen Gambit-Hinweise
  damiano, fishing-pole, kg-trap.
- `git diff --check`: bestanden.

Gate-Logs: `/tmp/ke-tests.log`, `/tmp/ke-check.log`; gezielte Diagnosen unter
`/tmp/ke-be-diagnose.log`, `/tmp/ke-syntax-diagnose.log`, `/tmp/ke-profil-diagnose.log`,
`/tmp/ke-varianten-diagnose.log`. Neue Prüfungen: `/tmp/ke-e-final.log`.
Die Sandbox-Ausnahme erlaubt das Bereitmelden; der Runner fährt das volle Gate vor dem Merge.

## Übergabe

`TASKS.md` nur KE.1 von offen auf erledigt geändert. Keine weiteren Shared Files geändert.
Beiblatt und Antwortdatei waren beim Rundenstart nicht vorhanden; neues Beiblatt nach
`handoff/lanes/BEISPIEL.json` angelegt. Commit-Auftrag mit `ready: true`, kein eigener Commit,
kein selbst eingetragener ready-SHA. Keine zusätzlichen Abhängigkeiten.

## Nächster Schritt

KE.2: London zuerst. Zwei bis drei passende Meisterpartie-Kandidaten für die vorhandene
Repertoirelinie vergleichen, Gewinner Weiß, Quelle und Wahl begründen. Hauptfolge bis Matt
oder mindestens 30 volle Züge, Herkunft je Halbzug. Nur erlaubter Meister-Explorer,
Zwischenspeicher außerhalb des Repos. Danach Rechnungen nach KE.3; keine Lehrtexte.
