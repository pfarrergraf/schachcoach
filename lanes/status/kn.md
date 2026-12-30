# Runde 2026-12-30 · x1 (codex): KN.6 Offline-Belege nachprüfen

Keine neue Serie fertiggestellt; keine Änderung an Kursdaten, Werkzeugen,
Tests oder Shared Files. Keine Bereitmeldung.

Rang 59 fehlen weiterhin Belege nach `Kf1 Ra1+ Ke2`; auch die Alternativen
`Kf2` und `Kg2` sind nicht vollständig. Ein regulärer lesender Abruf über
`tools/kurs-tb.mjs` unter `flock netz.lock` scheiterte mit `fetch failed
EAI_AGAIN`. Keine Umgehung, keine neuen Tablebase-Antworten gespeichert.

Rang 31: Der zuvor fehlende Beleg nach `Ra6+ Kd5` ist inzwischen vorhanden.
Für die vorgeschriebene Prüfung aller haltenden Alternativen fehlt jedoch
unter anderem `Ra1` in dieser Stellung. Nach `Ra6+ Kf5` fehlt ebenfalls
noch ein Beleg. Kein Ersatz durch eine themenfremde Königspendellinie.

Rang 60: Neue, zur Abschneidung passende Fehlzugfrage gefunden. Der
vollständig belegte Gewinnvorlauf lautet `a6 Ke7 a7 Kd6 Ka6 Kc7`.
Die Antworttabelle der letzten Stellung bewertet sowohl `Ka5` als auch
`Kb5` als remis. Der König gibt die Sperre zum Randbauern auf. Für beide
Fehlstellungen fehlen die eigenen Antworttabellen und die Widerlegung;
deshalb noch kein Eintrag in `fehler` und keine Unterverwandlungsfrage
als Ersatz. Dies ist der kleinste nächste Abschlusskandidat.

Weitere Offline-Proben: Rang 25 fehlt bereits nach `a5` ein Beleg;
Rang 49 weiterhin nach `Rd6+ Kc3`; bei Rang 45 fehlt nach der echten
Gabel `Nf6+` und `Nxh5` der Schlussbeleg für jede der vier haltenden
Königsantworten. Rang 33/34/39 liefern auf den vollständig vorhandenen
Standardlinien weiterhin keine passende Fehlzugfrage. Rang 37 bietet
auf der belegten direkten Schlagfolge nur allgemeine Turmmattfragen.
Diese Ergebnisse rechtfertigen keine Abschwächung der Prüfungen.

12 priorisierte FENs: `/tmp/kn-fehlt.txt`, mit Zuordnung zu Rang und
Zugfolge in `/tmp/kn-cache-fehlt.tsv`; 11 zusätzliche FENs wurden ohne
Dopplung an `/tmp/kn-fehlt-2.txt` angehängt. Offline-Suchprotokoll:
`/tmp/kn-search.log` (nur Diagnose, keine neuen Urteile).

## Prüfung

- `node --test tests/kurs-plan-n*.test.mjs`: beide Dateien grün.
- `node tools/check.mjs`: grün, bestehende drei Gambit-Hinweise.
- Logs: `/tmp/kn-cache-own.log`, `/tmp/kn-cache-check.log`.
- Gesamtes Spur-Gate nicht erneut ausgeführt: keine Code-/Datenänderung
  und keine Bereitmeldung. Der Commit-Auftrag enthält `ready:false`.

## Nächster Schritt

Zuerst KN.6 Rang 60 abschließen, sobald KAI die zwei Fehlstellungen nach
`a6 Ke7 a7 Kd6 Ka6 Kc7 Ka5` bzw. `Kb5` samt Widerlegungsweg nachgeliefert
hat (FENs in `/tmp/kn-fehlt.txt`). Sonst Rang 31/59 auf neue Belege prüfen.
Bleiben die Tablebase-Lehrwege blockiert, als unabhängigen Arbeitspunkt
KN.6 Rang 38 (`n-durchbruch`, acht Steine) untersuchen: vorhandene
Tiefe-30-Enginebelege mit beiden Schlagantworten in ein eigenes
Engine-Serienformat bis Matt samt Fehlerfragen und Baum überführen;
Tablebase-Serienformat nicht für acht Steine erzwingen. Höchstens acht
Stockfish-Fäden, nativer Pfad `$HOME/.local/bin/stockfish`.
Turmtausch-Patch weiterhin nur gemeinsam mit dem KE-Umbau übernehmen.
