# Runde 30.12.2026 · x2 (codex): KN.6 offline blockiert

Rang 27 (`n-turm-abtausch-freibauer`) im vorhandenen Rohcache geprüft.
Die Startstellung ist belegt; `serie()` benötigt zusätzlich die gewinnende
Alternative `Th1`. Deren Stellung fehlt offline:
`3rk3/8/4PK2/8/8/8/8/7R b - - 0 1`.
Auch der nächste Rang 28 (`n-vierte-reihe-opposition`) ist offline nicht
vollständig: `8/8/2k5/8/2KP4/8/8/8 w - - 0 1` fehlt.
Die Proben liefen ausschließlich lesend mit `offline:true` und dem
vorhandenen Rohcache außerhalb des Repos. Keine Netzabfragen.

Die aktuelle Runner-Vorgabe „keine Live-Aufrufe“ verhindert das Ergänzen.
Keine Kursdaten, Werkzeuge oder Shared Files geändert. Keine Scheibe fertig,
kein neuer Bereit-Stand; Blocker im Beiblatt. Größenfrage weiter offen.

Prüfung: Eigene Testdateien `kurs-plan-n.test.mjs` und
`kurs-plan-n-tb.test.mjs` bestanden (Exit 0). `node tools/check.mjs`
bestanden: 144 Lektionen, drei vorhandene Hinweise. Vollsuite
`node --test tests/*.test.mjs`: Exit 1, 187 Testdateien, 173 bestanden,
14 fehlgeschlagen (u. a. be-messung, kurs-film, profil, syntax, varianten;
alles außerhalb KN, nicht untersucht). Log: `/tmp/kn-tests.log`. Keine neue
Bereitmeldung, weil die eigentliche Datenscheibe unvollständig bleibt.

## Nächster Schritt

Offline-Belege ergänzen lassen bzw. die lesende Tablebase-Abfrage ausdrücklich
freigeben lassen. Dann Rang 27 vollständig erzeugen: Lehrfolge mit Turmtausch
(`Rxd8+`, danach `e7`, `e8=Q+`) und verfrühtes `e7` als Fehlzug prüfen.
Rang 25 wegen der offenen Größenfrage und Paket 5 weiter liegen lassen.

---

# Spur kn – KN.6: Remis-Serie ungleichfarbige Läufer und Randbauer (Rang 24, 26)

## Ergebnis

Zwei weitere Serien-Endspiele, beide Remis-Kurse (der Lernende verteidigt);
jetzt 25. Stellungen unverändert (beide `vorhanden` in endspiele.js), Folge
gegen die Lehrbuchversuche des Angreifers, jeder Halbzug gegen die Tablebase
belegt.

| Kennung | Rang | Folge | Ende | Fehler (Tablebase) | Belege |
| --- | ---: | --- | --- | --- | ---: |
| n-ungleiche-laeufer | 24 | Lf3 d3 Lg4 d2 Ld1 Kd4 Lc2 Ke3 Ld1 … | Wiederholung | Ka4 (Kc4), nach Lf3 d3: Ld5 (Kxd5), beide verloren | 45 |
| n-randbauer | 26 | Kc2 Ka1 Kc1 a2 Kc2 | Patt | Kd2 (Kb2), verloren | 12 |

- n-ungleiche-laeufer: Der König bleibt vor dem b-Bauern (b3 in jeder
  Stellung), der Läufer bewacht d1 von weitem, blockiert dann auf d1 und
  weicht dem König nach c2 aus. Passt zu den Tipps in endspiele.js (Ka4
  verliert, Läufer nicht nach d5/c6).
- n-randbauer: König auf der c-Linie, bis Schwarz nur das Patt bleibt.
- Widerlegungen der Läufer-Fehler bewusst nur ein Halbzug (`n:1`): Für die
  verlierende Seite wählt das Werkzeug den schnellsten Verlust (z. B. Ld5+
  als Opfer); das ändere ich nicht allgemein, weil sonst bestehende
  Widerlegungen in fertigen Kursen kippen.

## Prüfung

- 151 neue Tablebase-Abfragen (Proben), alle unter flock netz.lock.
- Zwei Offline-Läufe `--serie --offline`: 0 Abfragen, endspiele.json
  bytegleich (195837 Bytes). Gegenüber main nur die zwei neuen Einträge geändert.
- Ablage: serie/n-ungleiche-laeufer.5afd4f90.json, serie/n-randbauer.f9a39319.json.
- Eigene Tests (kurs-plan-n-tb, kurs-plan-n): 93 von 93 bestanden.
- Gate: node --test tests/*.test.mjs 1916 Tests, 1911 bestanden, 4 übersprungen
  (ke, wie bisher), 1 Fehler fremd: kg-warnung Zeitgrenze (445 ms unter Last),
  einzeln wiederholt 5/5 grün, Datei unverändert gegen main. node tools/check.mjs grün.

## Größe

endspiele.json hat jetzt 195837 Bytes (Test prüft nur je Eintrag ≤ 20 KB,
keine Gesamtgrenze). Entscheidung offen (wiring): bisMatt/vergleich in die
Ablage verlagern?

## Nächster Schritt

Zuerst Antwortdatei lesen (Größe!). Dann n-turm-abtausch-freibauer (27,
dtm 3, winzig, auch ohne Antwort sicher). n-bauernhebel (25, dtm 29) bringt
die Datei vermutlich über 200 KB: nur mit Antwort zur Größe oder nach
Verlagerung von bisMatt/vergleich. Danach weiter nach Rang bis 60.
Abfragen nur unter flock; Läufe mit langem Zeitlimit im Hintergrund.
Paket 5 (121 bis 160) bleibt liegen.

Stand: 30.12.2026; Konto c3 (claude).
