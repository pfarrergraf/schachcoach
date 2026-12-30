# Spur kn – KN.6 wartet auf Rohbelege

Kein weiterer Kurs abgeschlossen. Produktdateien und TASKS.md unverändert.
Rang 45 bleibt abgeschlossen; diese Runde prüft die verbliebenen Kandidaten.

Rang 60: Beide Fehlerstellungen fehlen weiterhin im gemeinsamen Rohcache
und in der externen Ersatzablage unter /tmp. Rang 31 mit Ra6+ scheitert
sowohl nach Kd5 als auch nach Kf5 an fehlenden Antworten. Rang 49 mit
Rd6+ braucht weiter den Beleg nach Kc3. Rang 25 braucht den Beleg nach a5.
Rang 33/34 liefern auf den belegten direkten Umwandlungswegen keine
motivbezogene Fehlerfrage. Rang 39 fehlt weiter die lehrreiche Nebenlinie.
Neun priorisierte FENs stehen in /tmp/kn-fehlt.txt; vorhandene Einträge
wurden erhalten. Weitere ältere Anfragen: /tmp/kn-fehlt-2.txt.

Rang 37: Die Standardfolge Rxa4 ist offline vollständig, führt aber nur
zum allgemeinen Turmmatt. Nach Rb1 a3 verliert Rb2 unmittelbar gegen axb2:
Das ist ein Turmeinsteller und keine geeignete Motivfrage. Nicht übernommen.

Ein lesender Tablebase-Versuch scheitert mit
getaddrinfo EAI_AGAIN tablebase.lichess.ovh. Keine Umgehung der Netzsperre.
Keine neuen Tablebase-Abfragen erfolgreich, keine Belege erzeugt.

Keine Bereitmeldung. Nur Beiblatt und Status geändert; keine Code- oder
Datenänderung, deshalb kein erneuter Testlauf. Das Spur-Gate ist vor einer
späteren Bereitmeldung auszuführen. Commit-Auftrag enthält nur diese beiden
Dateien und kein ready:true. Der Runner committet.

## Nächster Schritt

Auf KAI-Cachefüllung anhand /tmp/kn-fehlt.txt prüfen; dann zuerst Rang 60,
anschließend Rang 31 (Ra6+) oder Rang 49 (Rd6+) abschließen. Nicht dieselben
fehlenden Rohbelege ohne Cacheänderung erneut prüfen. Weitere offene
Kandidaten: 25,33,34,37,39. KN.1-Paket 5 bleibt zurückgestellt.
Turmtausch-Patch weiterhin nur gemeinsam mit KE übernehmen.
