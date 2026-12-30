# Spur KN – 15 abweichende Endspiele berichtigt (30.12.)

## Ergebnis

Eine Scheibe von KN.1/KN.2, Commits cf92dd19 und ef478907 (`ready`).

- Alle 15 älteren Einträge, deren Ziel der Tablebase widersprach, haben neue
  Startstellungen: Titel, Lehre und Ziel stimmen, Kennung, Gruppe und
  lerngewinn bleiben, die Ränge verschieben sich nicht (Piloten 2/5/12 halten).
  n-koenigsdurchbruch ist nur an der FEN berichtigt.
- Die Lernseite ist jetzt Schwarz bei n-doppelbauer, n-randbauer-abgedraengt
  und n-springerunterverwandlung-schach, denn die Lehre ist dort eine Verteidigung.
  Das Ziel bleibt remis und ist von der Tablebase bestätigt.
- `node tools/kurs-tb.mjs --liste --offline`: 120 Einträge, **0 offen**. Ein
  Eintrag hat das Urteil von der Engine (Durchbruch, 8 Steine), alle anderen
  von der Tablebase. Ein zweiter Lauf lässt den Arbeitsbaum unverändert.
- Die Ersatzstellungen für Königsdurchbruch, ferne Opposition und
  Springerunterverwandlung stammen aus Suchläufen über die Tablebase. Die Doku
  nennt Filter und Fehlschläge, dazu die Tabelle aller 15 Berichtigungen und
  den Nachtrag zu vierte-reihe-opposition und zwei-gegen-einen.
- Tablebase-Cache: 2624 eindeutige Stellungen (vorher 754).
- Test angepasst: n-springerunterverwandlung-schach spielt e1=N+ Ke2 Nxd3,
  danach reicht das Material nicht mehr zum Matt.

## Spur-Gate (gemäß kn-gate nur eigene Tests)

- kurs-plan-n, kurs-plan-n-tb, kurse-pilot, kurse-pilot-muster,
  kurse-nachtrag, kurse: 74 von 74 grün.
- node tools/check.mjs: alles in Ordnung, 144 Lektionen, 3 bekannte Hinweise.

## Nächster Schritt

1. Paket 5 (121–160), wie Paket 4: Entwürfe zuerst gegen die Tablebase prüfen
   (Klasse `Tablebase` aus tools/kurs-tb.mjs, nur ein Prozess zugleich),
   mit stufe, muster und lerngewinn (Gewicht < 0,036) aufnehmen, dann
   `--liste`. Für Stellungen mit nur einem Lehrzug lohnt ein Suchlauf mit
   lockerem Filter (höchstens drei gewinnende Züge, keine sofortigen Schläge).
2. KN.3 für die Serie: Folge bis Matt, `auch`, `baum`, `fehler`. Zuerst die
   Größe klären: Die Piloten belegen damit etwa 85 KB, verlangt ist deutlich
   unter 200 KB. Vorschlag: `baum` und `auch` in die Ablage, im Repo bleiben
   `folge`, `bisMatt` und `fehler`; notfalls als Frage an den Integrator.
   Vorher außerdem:
   - die Testgrenze `bisMatt.length<=40` lockern;
   - bei `dtm:null` den DTM-Minimum-Test anpassen und `besterLernzug` auf DTZ
     zurückfallen lassen.
3. Hinweis für KN.3: Bei n-turm-siebte-reihe steht Weiß schon in der
   Startstellung im Schach (g6 gegen f5), und nur Kxg6 gewinnt. Prüfen, ob die
   Idee der siebten Reihe in der Folge sichtbar wird; sonst die Stellung
   verbessern.
