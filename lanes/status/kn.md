# Spur kn – Rang 38 abgeschlossen

KN.6: `n-durchbruch` mit acht Steinen als Engine-Serie ergänzt.
Stockfish Tiefe 30, acht Fäden, 256 MB Hash. Hauptfolge neun Halbzüge
bis Umwandlung, weitere 28 bis Matt. Beide Schlagantworten gesondert
bis Matt, Fehlerfragen `a6` und `c6` mit Verlustbewertung und Widerlegung.
Engine-Werte bleiben ausdrücklich von exaktem Tablebase-WDL getrennt.

97 Stellungsbelege samt Alternativen und Gegenwehr:
`/tmp/schachcoach-kurse/tb/serie/n-durchbruch.a6978131.json`.
Integrator muss diese Datei in die gemeinsame externe Ablage übernehmen.
Zwei Wiederholungsläufe: null neue Rechnungen, bytegleiche Ablage.
Nur der Eintrag `n-durchbruch` im Plan verändert, keine Shared Files.

Prüfung: `node --test tests/kurs-plan-n*.mjs` grün.
Direkter Tablebase-/Engine-Test: 140 bestanden, 12 bestehende externe
Altbeleg-Skips; die neue Engine-Ablage ist vorhanden und geprüft.
`node tools/check.mjs`: 144 Lektionen grün, drei bestehende Gambit-Hinweise.
`git diff --check` grün. Vorgeschriebenen Gesamtlauf gestartet, gemäß
Antwort `kn-gate` nach fremdem Fehler beendet (Exit 130, kein vollständiges
Ergebnis); vollständiges Gate bleibt beim Runner. Logs `/tmp/kn-38-*.log`.
Commit-Auftrag mit `ready:true`, kein eigener Commit und keine ready-SHA.

## Nächster Schritt

Zuerst Rohcache für Rang 60 prüfen (beide Fehlerstellungen nach
`a6 Ke7 a7 Kd6 Ka6 Kc7 Ka5` bzw. `Kb5`). Weiterhin fehlen beide.
Dann Rang 31 (`Ra6+`, fehlend unter anderem
`5k2/7R/8/3KP3/8/8/8/r7 w - - 0 1`) und Rang 49 prüfen.
FEN-Listen: `/tmp/kn-fehlt-2.txt`, `/tmp/kn-cache-fehlt.tsv`.
Rang 38 und Rang 59 sind fertig, nicht erneut bearbeiten.
Weitere unabhängige Kandidaten in Rang 1 bis 60: 25,33,34,37,39,45.
Turmtausch-Patch nur gemeinsam mit dem KE-Umbau übernehmen.
