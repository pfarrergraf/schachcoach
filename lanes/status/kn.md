# Spur kn – KN.6, zweites Serienpaket

## Ergebnis

Bereit: 8830d741. Fertig im zweiten Paket: `n-turm-grundreihenmatt`, `n-fern`
(80f5ee94), `n-reserve-tempo`, `n-springergabel-turm`,
`n-turm-hinter-freibauer` (8830d741). Damit 5 der 10 Endspiele aus der
Vorgabe des Integrators vom 30.12. 04:10; insgesamt zehn Serien-Endspiele.

Zwei Startstellungen ersetzt (Tablebase: jeder Zug gewann, kein Fehlzug
möglich; die alte Turmstellung war Matt in einem Zug):
- `n-reserve-tempo`: `8/8/7p/2Kp4/3Pk3/8/7P/8 w` (Trebuchet d4/d5, h2 gegen h6).
  Nur h3 gewinnt; h4? h5 und Weiß steht im Zugzwang (Verlust).
- `n-turm-hinter-freibauer`: `1r6/7k/8/1P6/8/4K3/8/4R3 w`. Nur Tb1 (oder Th1+)
  gewinnt; Fehler Kd4 (Turm bleibt seitlich) und b7 zu früh (Nebenweg
  Tb1 Kg6 b6 Kf5), beide remis.
- `n-springergabel-turm` unverändert; Fehler a4 (Gabel verpasst, remis).

Kennung, Rang, Titel, Gruppe, Lerngewinn, Stufe, Muster unverändert.
Für ka/kb: Diese beiden Kurse noch nicht mit den alten Stellungen bauen.

## Prüfung

- `node --test tests/kurs-plan-n*.test.mjs`: 56 bestanden, 0 Fehler, 0 übersprungen
  (mit externer Ablage, also gegen jeden Tablebase-Beleg).
- `node tools/check.mjs`: alles in Ordnung (3 vorhandene Hinweise), 144 Lektionen.
- `--serie` unter der Netzsperre: 860 neue Abfragen; danach `--serie --offline`
  zweimal: 0 Abfragen, `endspiele.json` bytegleich; die sieben vorhandenen
  Einträge unverändert.
- 2168 eindeutige belegte Stellungen; `endspiele.json` 171903 Bytes.

## Nächster Schritt

KN.6 weiter mit `n-philidor`, `n-vancura`, `n-kurze-seite`,
`n-falscher-laeufer` (Remis, Lernseite Schwarz; `n-dame-gegen-bauer-siebte`
fehlt: nach Rang nächste Kennung). Nach je zwei ready; sind zehn fertig,
anhalten mit waits_on „Integrator: x1 sparen“.
