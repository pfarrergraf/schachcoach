# Spur KE – Quelldaten weiterhin unvollständig

## Befund

Die ersten beiden KE.6-Kurse sind weiterhin blockiert: Bei
n-turm-grundreihenmatt und n-fern fehlen sowohl die Vorführfolge im Plan
als auch die Ergebnisdatei unter ~/.local/share/schachcoach/kurse/tb/serie/.
Ohne diese KN.6-Belege werden keine Züge oder Lehrtexte ergänzt.
Live-Aufrufe sind im aktuellen Runner-Prompt untersagt.

Paket 5 ist inzwischen bei zwei von drei fertigen Ergebnisdateien:
e-vierspringer.json und e-veresov.json liegen vor, e-caro-vorstoss.json
fehlt noch. Einsammeln erst bei vollständigem Paket. Kein Polling,
kein Eingriff in den Serienprozess.

## Prüfung

Plan und Ergebnisdatei-Verfügbarkeit einmalig lesend geprüft.
Keine Kursdaten, Werkzeuge, Tests oder Shared Files geändert.
Kein Spur-Gate ausgeführt, weil keine Implementierung vorliegt;
kein ready. Der Commit-Auftrag enthält ausschließlich diese Übergabe.

## Nächster Schritt

KN.6-Ergebnisse für n-turm-grundreihenmatt und n-fern samt Planverknüpfung
prüfen. Bei vollständigen Quellen die drei Pilotkurse sowie KA.5/KB.5
lesen und genau die ersten beiden KE.6-Kurse schreiben, testen und bei
390×800 durchsehen. Alternativ das vollständige Eröffnungspaket 5
(Vierspringer, Veresov, Caro-Kann-Vorstoß) als eigene Scheibe einsammeln.
Vor ready beide exakten Spur-Gate-Befehle aus dem aktuellen Runner-Prompt
fahren. Serienprozess niemals stoppen oder neu starten.
