# Runde 2026-12-30T15:20Z · c1 (claude): KN.6 Rang 46 vollständig, Rang 45 zurückgestellt

Genau eine Scheibe abgeschlossen: n-turm-bauern-viertere (Rang 46, Gewinn,
Matt in 45). Folge g5 Ra4+ Rd4 (Turm deckt das Seitenschach), Bauern
gemeinsam vor, Spieß Rh8+ Kd7 Rxc8, f8=Q nach 31 Halbzügen, 14 weitere
bis Qfa3#. Fehlzüge g6 (Kxf6, remis) und f7 (Turm hängt, loss). 457 Belege
unter ~/.local/share/schachcoach/kurse/tb/serie/n-turm-bauern-viertere.f58c7787.json.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen; nur der Rang-46-Abschnitt in
kurse/plan/endspiele.json geändert. Plan-Datei 211898 Bytes. Commit 2ddb9e14.

Rang 45 (n-springer-bauer-gabel) zurückgestellt: Der Rohcache enthält nur
die Pendellinie Ka2 h4 Ka1 h3 Nf6+; für die Gabel Nf6+ Nxh5 fehlen 108
Stellungen, an /tmp/kn-fehlt-2.txt angehängt.

## Prüfung

- node --test tests/kurs-plan-n-tb.test.mjs tests/kurs-plan-n.test.mjs: 126/126.
- node --test tests/kurse-serie-a.test.mjs tests/kurse-serie-b.test.mjs tests/kurse-pilot.test.mjs: 41/41.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- Volle Suite gemäß Integrator-Vorgabe nicht in der Spur; der Runner fährt sie.
- Logs: /tmp/kn-46-own.log, /tmp/kn-46-nachbar.log, /tmp/kn-46-check.log.

## Nächster Schritt

KN.6 Rang 47 n-dame-bauer (Gewinn) als nächste Scheibe; Standardfolge und Fehler Kc4/Kd4/Ke4 sind im Rohcache belegt. Danach 48 n-laeufer-diagonale (Remis, belegt). Zurückgestellt bis Belege: Rang 45 (108 FENs), 30/31, 33/34, 37, 39 (/tmp/kn-fehlt-2.txt); Rang 25 (Größe), Paket 5.
