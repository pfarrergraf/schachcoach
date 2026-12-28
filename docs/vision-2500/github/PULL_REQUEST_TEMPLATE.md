## Problem und Ergebnis

Beschreibe den konkreten Auslöser und das Verhalten nach der Änderung. Verlinke gegebenenfalls ein Issue.

## Umfang

Welche Dateien oder Lerninhalte ändern sich und warum? Nenne nötige Einträge in gemeinsamen Dateien sowie offene
Integrationsschritte. Für Lehrmaterial: Kennungen und Ausgangsstellungen, geprüfte Hauptzüge, Alternativen und
Widerlegungen. Neue Quellen samt Lizenznachweis gehören in `docs/lizenzen.md`.

## Prüfung

- [ ] `node --test tests/*.test.mjs` erfolgreich (`npm test`).
- [ ] `node tools/check.mjs` erfolgreich (`npm run check`); Hinweise nur bei `gambit:true`.
- [ ] Bei geänderten `lessons/*.js`: vorher `npm run precompute` ausgeführt, sonst nicht zutreffend.
- [ ] Betroffene Abläufe passend geprüft; bei Oberfläche auch schmaler Bildschirm und Tastatur, sonst nicht zutreffend.
- [ ] Bei Speicher- oder Exportänderungen alte Datenformate geprüft, sonst nicht zutreffend.

Nenne das Ergebnis, passende Regressionstests und verbleibende Grenzen. Hänge keine vollständigen Protokolle an,
wenn eine kurze Zusammenfassung genügt.

## Beitragsregeln

- [ ] [CONTRIBUTING.md](../CONTRIBUTING.md) und [AGENTS.md](../AGENTS.md) beachtet.
- [ ] Nur Beispieldaten; keine Zugangsdaten, privaten Links, Kontonamen, Diagnosen oder persönlichen Exporte enthalten.
- [ ] Neue Daten und Medien haben belegte Nutzungsrechte; offene Lizenzfragen sind ausdrücklich genannt.

Sicherheitsprobleme meldest du nach [SECURITY.md](../SECURITY.md). Ein grünes Gate erteilt keine Freigabe zur
Veröffentlichung. Push, Veröffentlichung und Hochladen brauchen den ausdrücklichen Auftrag des Eigentümers.
