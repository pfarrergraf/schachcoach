# Spur KE – KE.6 vorbereitet, Quelldaten fehlen

KE.6 steht nun im Plan. Die drei Pilotkurse n-lucena, n-turmmatt und
n-schluesselfelder wurden vollständig gelesen; KA.5 und KB.5 ebenfalls.
Keine Kursdateien oder Shared Files geändert. KE.6 bleibt offen.

## Befund

Bei allen zehn Kennungen von Paket B fehlen die Vorführfolge im Plan und
die Ergebnisdatei unter ~/.local/share/schachcoach/kurse/tb/serie/.
Für die ersten beiden Kurse sind nur die Starturteile vorhanden:

- n-turm-grundreihenmatt: Gewinn; Rohbeleg fehlt bereits nach Ra8+.
- n-fern: Gewinn; Rohbeleg fehlt bereits nach a6.

Züge, Widerlegungen und Übungsbäume werden daher noch nicht geschrieben.
Der aktuelle Runner-Prompt untersagt Live-Aufrufe. Die ältere Antwort
ke-serieB1 erlaubt Tablebase-Abfragen; diese Runde hält die aktuelle Grenze
ein und meldet den Datenbedarf unter wiring an KN/Integrator.

Paket 5: Nur e-vierspringer.json liegt als fertige Ergebnisdatei vor;
e-veresov.json und e-caro-vorstoss.json fehlen. Serienprozess unverändert.
Kein Polling und kein Neustart.

## Prüfung

Nur lesende Prüfung der Quellen und des sauberen Arbeitsstands.
Kein Spur-Gate ausgeführt, weil keine Implementierung vorliegt und kein
ready gemeldet wird. Commit-Auftrag enthält ausschließlich diese Übergabe.

## Nächster Schritt

KN.6-Ergebnisse für n-turm-grundreihenmatt und n-fern prüfen, dann genau die
ersten zwei Kurse nach KA.5/KB.5 schreiben und mit Tests sowie Brettdurchsicht
bei 390×800 abnehmen. Danach die beiden exakten Spur-Gate-Befehle aus dem
aktuellen Runner-Prompt ausführen, ready melden und auf Gegenlesung warten.
Sind stattdessen alle drei Ergebnisdateien von Eröffnungspaket 5 fertig,
dieses Paket als eigene Scheibe einsammeln. Serienprozess niemals stoppen.
