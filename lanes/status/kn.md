# Spur KN – Größenkorrektur, Lehrweg Lucena, echte Fehlzüge (30.12.)

## Ergebnis

Eine Scheibe: die drei Änderungen aus der Antwort „kn-groesse“ (29.12. 23:58),
die die vorige Runde übersprungen hatte. Commit d6213e8.

- Größe: Die vollen Tablebase-Tabellen (`stellungen`) liegen jetzt außerhalb
  des Repos unter `~/.local/share/schachcoach/kurse/tb/<id>.json`, der Rohcache
  unter `.../tb/roh/` (594 Antworten, aus /tmp übernommen). `endspiele.json`
  860 KB → 85 KB; Piloten 12,9 / 4,8 / 10,4 KB. Test: kein Eintrag über 20 KB,
  kein `stellungen` im Repo. `--pilot --offline` erzeugt alles byteweise gleich neu.
- Lehrweg vor DTM: Lucena-`folge` = 1.Td1+ Ke7 2.Td4 Ta1 3.Kc7 Tc1+ 4.Kb6 Tb1+
  5.Kc6 Tc1+ 6.Kb5 Tb1+ 7.Tb4, danach zäheste Verteidigung bis b8=D; jeder weiße
  Zug hält laut Tablebase den Gewinn. Die bisherige DTM-Linie steht als `zaeh`
  daneben; `baum` und `auch` decken beide Linien ab.
- Verlockende Fehler, je zwei, alle laut Tablebase remis: Turmmatt Ka6 und Tb7
  (Patt); Schlüsselfelder 1.e4 und 1.Ke1; Lucena 4.Kc5 (König verlässt den
  Bauern, 4…Txb7) und 6.b8=D? Txb8 in der Linie `zaeh` (zu früh umgewandelt).
  Alle weißen Züge beider Lucena-Linien durchsucht: sonst verlieren fast nur
  Turmeinsteller den Gewinn; 5.Tb4 (ungedeckt) deshalb verworfen.
- Abweichung vom Vorschlag, in endspiele.md begründet: 2.Kc7 ohne Brücke und
  4.Ka6 gewinnen laut Tablebase noch (DTM 42 bzw. 46), ebenso ein Schach, das
  beim Turmmatt den König aus dem Kasten lässt (Umweg, kein Gewinnverlust).
  Deshalb stehen dort die echten Gewinnverluste.
- Test zweistufig: ständig Form, Legalität, Enden, Baum, Fehler, Größe (ohne
  Netz/Ablage); tief gegen die Ablage, übersprungen, wenn sie fehlt.
- Neue Tablebase-Abfragen in dieser Runde: 115 (Vorprüfung, Fehlersuche, Lauf).

## Spur-Gate (gemäß Antwort kn-gate nur eigene Tests)

- node --test tests/kurs-plan-n-tb.test.mjs tests/kurs-plan-n.test.mjs: 29/29
  (ohne Ablage: 26 bestanden, 3 tiefe übersprungen).
- node tools/check.mjs: alles in Ordnung, 144 Lektionen, 3 bekannte Hinweise.

## Nächster Schritt

WARTEN auf den Integrator: Pilot (3d7771f) ist auf main gemergt; laut
kn-pause1 erst weiter, wenn in handoff/answers/kn.md „Pilot steht“ steht.
Dann:

KN.5b/c: allen Einträgen `stufe` und, wo es passt, `muster` zuordnen. Der
Musterkatalog `kurse/plan/muster.json` liegt jetzt auf main (32 Kennungen, z. B.
m-zugzwang, m-festung, m-turm-siebte, m-freibauer, m-dauerschach, m-spiess,
m-gabel); nur dort vorhandene Kennungen verwenden. Lerngewinn = Häufigkeit ×
Punktverlust 1200–1800 × Übertragbarkeit (Schätzwerte, Form wie
`lerngewinn` in muster.json) je Eintrag, Ränge danach ordnen, Rechnung in
endspiele.md. Alle 90 IDs, 25 vorhanden-Zuordnungen, Pilotdaten und
Durchbruch-Beleg erhalten. Danach KN.1 in Paketen zu 30–40 auf 200.
