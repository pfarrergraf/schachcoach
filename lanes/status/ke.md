# Spur KE – Paket 4 übergeben

Vier weitere Eröffnungen in kurse/plan/eroeffnungen.json übernommen:
Englund, Russisch, Caro-Kann mit Sf3 und Königsgambit. Jetzt 17/20.
Je Kurs: Hauptfolge 60 Halbzüge, 61 bewertete Hauptstellungen, drei
Abweichungen, Fallen stellen und meiden, zwei bis vier Fragen, Herkunft,
Muster- und Statistikverweise. Rechnungen: 183 / 202 / 314 / 191 Suchen.
Meisterpartiebezüge bleiben belegt; gemeinsame Halbzüge sind ergänzt.
Nur diese vier Kurse änderten sich gegenüber HEAD. Keine Shared Files geändert.
KE.2–KE.5 bleiben bis zum Abschluss aller 20 Eröffnungen offen.

## Prüfung

- Trockenlauf: alle vier Kurse bestehen pruefeKurs.
- node tools/kurs-linien.mjs --check: grün.
- node --test tests/kurs-plan-e*.test.mjs: 8/8 grün.
- node tools/check.mjs: grün, 144 Lektionen, drei erlaubte Gambit-Hinweise.
- node --test tests/*.test.mjs: beendet, 170/179 grün; neun fremde
  Testdateien scheitern (Liste im Beiblatt, Log /tmp/ke-tests.log),
  keine nähere Ursache im Testprotokoll. Gemäß ke-liefern nicht untersucht.
  Zusätzlich bei optionalem Node-spawnSync-git-Vergleich EPERM beobachtet;
  Vergleich danach ohne Kindprozess erfolgreich.
- git diff --check: grün.

Commit-Auftrag mit ready:true liegt für den Runner vor; keine SHA selbst gesetzt.
Sechs neue fehlende Fallenstatistiken für sf unter wiring, Liste auch in der Dokumentation.
Paketkopien liegen unter /tmp/ke-paket4 (externe Ablage hier nur lesbar).

## Nächster Schritt

Antwort ke-serieB1 gilt: unabhängig vom weiterlaufenden Serienprozess
Endspieltexte Paket B vorbereiten (zuerst n-turm-grundreihenmatt und n-fern).
Vorher die drei abgenommenen Pilotkurse vollständig lesen, KA.5 und KB.5.
KE.6 fehlt im derzeitigen TASKS.md; nach dem nächsten Rebase prüfen.
Nach zwei Kursen ready und waits_on Integrator liest Paket B.
Keine Wartesperre Rechnung: Serienlauf, damit diese Aufgabe starten kann.

Serie niemals stoppen oder neu starten. Paket 5 erst bei fertigen Ergebnissen
e-vierspringer.json, e-veresov.json, e-caro-vorstoss.json einsammeln,
Quelle ~/.local/share/schachcoach/kurse/serie. Kein Polling-Warten.
