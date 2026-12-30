# Runde 2026-12-30 · x1 (codex): KN.6 Rang 59 abgeschlossen

Genau eine Scheibe: `n-turm-randbauer-g7` ist vollständig. Keine Änderung
an Shared Files oder fremden Kursdateien. KN.6 bleibt als Gesamtpunkt offen.

## Ergebnis

- 20 Halbzüge bis dreimalige Wiederholung, Tablebase-Remis durchgehend erhalten.
- Schwarz hält den König auf g7/h7. Der weiße König nähert sich über f1–b1;
  der Turm entzieht sich dessen Angriff über a3/a4.
- Zwei motivbezogene Fehlzüge: Kf7 erlaubt Rh8 und den Turmgewinn;
  Kg6 erlaubt Rg8+ und a8=Q. Beide führen laut Tablebase zum Verlust.
- Alle haltenden Alternativen und beste Antworten im Übungsbaum: 54 Belege.
- Ablage: `~/.local/share/schachcoach/kurse/tb/serie/n-turm-randbauer-g7.22f893e6.json`,
  zusätzlich `/tmp/schachcoach-kurse/tb/serie/` mit demselben Dateinamen.
- Zwei Offline-Läufe bytegleich, null Netzabfragen; gemeinsame Ablage nochmals
  bytegleich geprüft. Nur der Eintrag für Rang 59 wurde im Plan geändert.
- Regressionstest prüft Königszone, angegriffenen ausweichenden Turm,
  dreimalige Wiederholung und beide konkreten Verlustfolgen.
- Allgemeiner Serien-Test prüft den ersten eigenen Lernzug auch dann korrekt,
  wenn der Gegner beginnt (hier Weiß, Lernseite Schwarz).

## Prüfung

- `node --test tests/*.test.mjs`: außerhalb der Sandbox grün,
  2128 bestanden, 0 Fehler, 1 bestehender externer Beleg-Skip
  (`n-philidor-von-hinten.36aca282.json` fehlt). Der neue Rang 59 wurde
  einschließlich externer Belege geprüft und nicht übersprungen.
- `node tools/check.mjs`: grün, 144 Lektionen, drei bestehende Gambit-Hinweise.
- Eigene KN-Testdateien auch innerhalb der Sandbox grün.
- Sandbox-Gesamtlauf traf zuvor den unveränderten BE-Profiltest mit
  schreibgeschütztem UV-Cache. Doppelte Sandbox-Läufe beendet; freigegebener
  vollständiger Gate-Lauf danach erfolgreich abgeschlossen.
- Logs: `/tmp/kn-59-gate-unsandboxed.log`, `/tmp/kn-59-gate-check.log`,
  `/tmp/kn-59-own-final.log`, `/tmp/kn-59-own-direct.log`.
- `git diff --check`: grün. Commit-Auftrag mit `ready:true` für den Runner;
  keine eigene Commit-SHA und kein eigener Commit.

## Nächster Schritt

Zuerst KN.6 Rang 60: Rohcache für die Fehlerstellungen nach
`a6 Ke7 a7 Kd6 Ka6 Kc7 Ka5` bzw. `Kb5` prüfen. Beide fehlen noch;
Hauptfolge `a6 Ke7 a7 Kd6 a8=Q` samt Mattfortsetzung ist belegt.
Sonst Rang 31 mit Plan `Ra6+` prüfen: weiterhin fehlt unter anderem
`5k2/7R/8/3KP3/8/8/8/r7 w - - 0 1`.
Rang 59 ist abgeschlossen, nicht erneut bearbeiten.
Bleiben die Lehrwege unbelegt, unabhängigen Rang 38 `n-durchbruch`
(acht Steine, vorhandene Tiefe-30-Belege für beide Schlagantworten)
in eigenes Engine-Serienformat bis Matt samt Fehlerfragen und Baum
überführen. Nativer Stockfish, höchstens acht Fäden.
Turmtausch-Patch nur gemeinsam mit dem KE-Umbau übernehmen.
