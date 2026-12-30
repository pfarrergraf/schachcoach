# Spur kn – KN.6: zwei aktive Könige

## Ergebnis

Zwei weitere Endspiele vollständig; jetzt 17 Serien-Endspiele. Der Runner
bekommt einen Commit-Auftrag mit ready: true und setzt die Commit-SHA selbst.

| Kennung | Rang | Bis Umwandlung | Danach bis Matt | Fehler | Belegte Stellungen |
| --- | ---: | ---: | ---: | --- | ---: |
| n-koenigsdurchbruch | 11 | 39 Halbzüge | 10 Halbzüge | Kd2 hält nur remis | 215 |
| n-turm-aktiver-koenig | 16 | 33 Halbzüge | 30 Halbzüge | Ta8+ hält nur remis | 376 |

Lehrzüge: Kd4 beziehungsweise Kf6. Beide Linien halten nach jedem Halbzug den
Gewinn und zeigen die zäheste Gegenwehr. Je ein Fehlzug in der Startstellung
mit vier Halbzügen Widerlegung und Tablebase-Quelle. Auch die Alternativen
nach der Umwandlung sind belegt. Vollständige Bäume und Belege:
/home/benjamin_graf/.local/share/schachcoach/kurse/tb/serie/<id>.json.

581 neue Tablebase-Abfragen unter flock/netz.lock, nacheinander und mit
Zwischenspeicher. Insgesamt 3172 eindeutige belegte Serien-Stellungen.
Die Liste bleibt bei 120 Einträgen (183528 Bytes); genau die beiden oben
benannten Einträge sind geändert, die bisherigen Einträge unverändert.
Keine Shared Files geändert. KN.6 bleibt offen, Paket 5 bleibt liegen.

## Prüfung

- Eigene Tests: 73 bestanden, keine Fehler, keine übersprungen; mit Zugriff
  auf die externe Ablage einschließlich aller Tablebase-Belege, Alternativen
  und Gegenantworten. Log: /tmp/kn-eigene-tests.log.
- Offline-Wiederholung des gesamten Serienlaufs: null neue Abfragen,
  endspiele.json bytegleich. Log: /tmp/kn-offline.log.
- node tools/check.mjs: alles in Ordnung, drei vorhandene Hinweise,
  144 Lektionen. Log: /tmp/kn-check.log.
- Vorgeschriebenes node --test tests/*.test.mjs versucht: fremde Datei
  tests/be-messung.test.mjs mit Exit 1 / ERR_TEST_FAILURE. Gegenüber main
  unverändert (git diff geprüft); Ursache nicht untersucht. Danach über
  drei Minuten kein neuer Output, Lauf mit SIGINT beendet (Exit 130).
  Das volle Gate ist hier deshalb nicht grün; der Runner muss es vor dem
  Merge ausführen. Log: /tmp/kn-gate-tests.log. Fremdbefund hindert gemäß
  Spurenregel die Übergabe nicht; eigene Tests und Schachprüfung grün.

## Nächster Schritt

Freigabe vom 30.12. 06:13 gilt. Nach Runner-Commit/Merge und Lesen der
aktuellen Antwortdatei die nächsten drei fehlenden Endspiele nach Rang:
n-turm-abschneiden (17), n-turm-siebte-reihe (19), n-turm-spiess (20).
Damit wären die nächsten fünf aus dieser Freigabe vollständig. Wieder
Vorführung bis Matt oder gesichertes Remis, Fehlzüge und externe Bäume;
Netz nur unter flock, nach zwei bis drei Endspielen ready. Ab 07:30 nichts
Neues beginnen, offene Kennungen festhalten. KN.1/Paket 5 nicht anfangen.

Stand: 30.12.2026, rund 06:31 Uhr; Konto x2 (codex).
