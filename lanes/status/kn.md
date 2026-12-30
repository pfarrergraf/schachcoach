# Spur kn – Rang 45 abgeschlossen

KN.6: `n-springer-bauer-gabel` mit Vorführfolge bis Materialremis,
zwei motivbezogenen Fehlern samt Vorlauf und Widerlegung ergänzt.
`Ka2 h4 Ka1 h3 Nf6+ Kg6 Ng4 h2 Nxh2`: Das Schach gewinnt ein Tempo;
auf dieser Linie steht der Bauer bereits auf h3, also keine Gabel behaupten.
Die Fehler lassen den Bauern auf h1 umwandeln; beide Endstellungen verloren.

38 Stellungsbelege samt Alternativen und Gegenwehr:
`/tmp/schachcoach-kurse/tb/serie/n-springer-bauer-gabel.f50ec0d4.json`.
Integrator muss diese Datei in die gemeinsame externe Ablage übernehmen.
Zwei Offline-Läufe bytegleich, null neue Tablebase-Abfragen.
Nur der Eintrag Rang 45 im Plan verändert, keine Shared Files.

Prüfung: `node --test tests/kurs-plan-n*.mjs` grün.
Direkter Tablebase-Test: 143 bestanden, 12 bestehende externe Altbeleg-Skips;
die neue Ablage samt 38 Belegen ausdrücklich vorhanden und geprüft.
Direkter Plan-Test grün. `node tools/check.mjs`: 144 Lektionen grün,
drei bestehende Gambit-Hinweise. `git diff --check` grün.
Vorgeschriebener Gesamtlauf `node --test tests/*.test.mjs` gestartet,
nach Fehler in der gegenüber main unveränderten tests/be-messung.test.mjs
und Stillstand gemäß Antwort kn-gate beendet (Exit 130, kein vollständiges
Ergebnis). Vollständiges Gate beim Runner. Logs `/tmp/kn-45-*.log`.
Commit-Auftrag ready:true gemäß Regel für fremde Befunde auf main;
kein eigener Commit und keine selbst eingetragene ready-SHA.

## Nächster Schritt

Rang 60: Beide Fehlerstellungen nach `a6 Ke7 a7 Kd6 Ka6 Kc7 Ka5`
bzw. `Kb5` fehlen weiterhin. Rang 31 mit `Ra6+` und Rang 49 mit
`Rd6+` prüfen. Ihre Standardfolgen sind offline vollständig, tragen aber
das Thema schwächer (Ra1 bzw. Kd8). FEN-Listen: `/tmp/kn-fehlt-2.txt`,
`/tmp/kn-cache-fehlt.tsv`. Weitere Kandidaten: 25,33,34,37,39.
Rang 37 ist mit sofort Rxa4 offline vollständig, aber ohne Bauern-Fehlerfrage.
Rang 38,45,59 fertig. Turmtausch-Patch nur gemeinsam mit KE übernehmen.
