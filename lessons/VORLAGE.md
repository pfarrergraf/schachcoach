# Vorlage für eine Lektion und eine Aufgabe

Lies zuerst [ANLEITUNG.md](ANLEITUNG.md), [AGENTS.md](../AGENTS.md) und die
[Beitragsregeln](../CONTRIBUTING.md). Schreibe deutsch, in du-Form und mit kurzen Sätzen. Nutze keine privaten
Partien oder persönlichen Daten. Quellen und offene Rechtefragen stehen in [docs/lizenzen.md](../docs/lizenzen.md).

## Eine Lektion vorschlagen

Fülle diese Angaben im Beitrag aus. Auch ohne Programmierkenntnisse kannst du eine Zugfolge mit Erklärungen
vorschlagen; die technische Einbindung und Engine-Prüfung folgen vor der Übernahme.

```text
Kennung: <eindeutige ASCII-Kennung>
Titel: <Was lernst du?>
Gruppe / Eröffnung: <einheitliche Gruppe / Name>
Art: <main = Hauptvariante, set = Falle stellen, avoid = Falle meiden>
Farbe / Stufe: <w oder b / 1 bis 3>
Lernziel: <ein konkreter Gedanke>
Hauptlinie: <englische SAN; sichtbare Fassung mit deutscher Notation>
Je Lernzug: <Frage, Tipp, Erklärung>
Gute Alternativen: <Zug und Grund, falls vorhanden>
Fehlzüge: <Zug, Grund, ganze Widerlegung, beste Verteidigung>
Abschluss: <Merksatz und nächster Plan>
Quelle / Rechte: <Herkunft, Fassung, Nachweis; bei eigenen Texten angeben>
Prüfung: <Engine-Beleg, Datenstand, Test- und check-Ergebnis>
```

### Technisches Format

Das folgende kurze Beispiel zeigt den ruhigen italienischen Aufbau. Es ist eine Formatvorlage, noch kein neues
Lektionspaket im Katalog. Baue eine fertige Hauptvariante nach Möglichkeit auf 8 bis 14 Zugpaare aus und erkläre
den anschließenden Plan. Verwende eine neue Kennung und eine zum Paket passende Gruppe.

```js
export const LESSONS = [{
  id: "vorlage-italienisch",
  kind: "main",
  side: "w",
  level: 1,
  opening: "Italienische Partie",
  group: "Italienisch",
  title: "Figuren entwickeln und den König sichern",
  idea: "Du bringst deine Figuren ins Spiel und bereitest die Rochade vor.",
  line: [
    {m: "e4", q: "Wie besetzt du das Zentrum?", h: "Nutze den e-Bauern.",
     t: "Der Bauer besetzt e4 und öffnet Dame und Läufer den Weg."},
    "e5",
    {m: "Nf3", q: "Wie entwickelst du mit Angriff auf e5?", h: "Der Königsspringer kann e5 angreifen.",
     t: "Sf3 entwickelt den Springer und greift e5 an."},
    ["Nc6", "Schwarz entwickelt den Springer und deckt e5."],
    {m: "Bc4", q: "Wie entwickelst du den Läufer mit Blick auf f7?", h: "Die Diagonale von c4 führt nach f7.",
     t: "Lc4 nimmt f7 ins Visier."},
    "Bc5",
    {m: "d3", q: "Wie deckst du e4 mit einem Bauern?", h: "Ziehe den d-Bauern ein Feld vor.",
     t: "Der Bauer d3 deckt e4 und öffnet dem Läufer c1 den Weg."},
    "Nf6",
    {m: "O-O", q: "Wie bringst du den König in Sicherheit?", h: "Zwischen König und Turm ist der Weg frei.",
     t: "0-0 bringt den König nach g1 und den Turm nach f1."},
    "d6",
    {m: "Nc3", q: "Wie bringst du die nächste Figur ins Spiel?", h: "Der Springer b1 kann das Zentrum stärken.",
     t: "Sc3 entwickelt den Springer und deckt e4 zusätzlich."},
    "O-O"
  ],
  end: "Entwickle vor dem Angriff deine Figuren. Prüfe danach, wie du d4 vorbereiten kannst."
}];
```

Alle `m`-Werte, Gegnerzüge, `ok`- und `w`-Schlüssel sind englische SAN, einschließlich `+` und `#`.
Erklärtexte verwenden deutsche Notation. `side` ist die Lernfarbe; nur ihre Züge sind Objekte mit `m`.
Jeder Lernzug braucht `t`, wichtige Stellen zusätzlich `q` und `h`.

Optional nimmt `ok` die Form `{SAN: "Warum ebenfalls gut"}` an. `w` hat die Form
`{SAN: ["Warum falsch", "Widerlegung als SAN-Folge"]}`. Die Widerlegung beginnt **nach** dem falschen Zug und
enthält ihn nicht noch einmal. Ergänze solche Einträge erst nach Prüfung gegen Stockfish. Bewusste Gambits
bekommen `gambit:true` am betreffenden Lernzug und eine ehrliche Erklärung ihres Nachteils.
Nebenrunden (`alt`) und Varianten am Knoten (`v`) sind in ANLEITUNG.md beschrieben.

Neue Pakete werden in `lessons.js` und `sw.js` eingetragen; dazu kommen Gruppe, Übersichtsreihenfolge und eine
höhere Cache-Version. In einer Spur mit gesperrten gemeinsamen Dateien meldest du diese Einträge dem Integrator.
Neue feste Texte brauchen die in AGENTS.md beschriebene Vertonung.

## Eine Taktikaufgabe vorschlagen

Das Laufzeitformat in `puzzles.json` ist ein Array aus Einträgen mit genau dieser Reihenfolge:

```text
[Kennung, FEN vor dem vorbereitenden Gegnerzug, UCI-Zugfolge, Aufgabenwertung, Themen]
```

Ein vorhandener Eintrag zeigt das Format. Er ist bereits in `puzzles.json` enthalten; füge ihn nicht erneut hinzu.

```json
["eP6UU", "rnbqk1nr/3pppbp/6p1/1p6/4P3/3B1N2/PPP2PPP/RNBQK2R w KQkq - 0 7", "d3b5 d8a5 c2c3 a5b5", 991, "fork opening"]
```

Die App spielt zunächst `d3b5` (Lxb5). Erst danach ist Schwarz mit der Lösung am Zug:
`7…Da5+ 8. c3 Dxb5`. Die Dame greift mit Schach zugleich den Läufer b5 an und gewinnt ihn nach c3.
Die Lernfarbe ist damit die Gegenfarbe der am Zug befindlichen Farbe im gespeicherten FEN.

UCI enthält Start- und Zielfeld, bei Umwandlung einen Kleinbuchstaben, etwa `e7e8q`. Die Züge stehen als eine
durch Leerzeichen getrennte Zeichenkette im Eintrag. Themen sind ebenfalls eine durch Leerzeichen getrennte
Zeichenkette mit vorhandenen englischen Kennungen. Verwende Aufgabenwertung und Kennung der Quelle; erfinde
keine vermeintlich gemessene Wertung.

```text
Quellenkennung: <eindeutige Aufgaben-ID>
Quelle / Fassung / Rechtebeleg: <ohne private Partie- oder Kontodaten>
FEN: <Stellung vor dem ersten, automatisch gespielten Gegnerzug>
UCI-Zugfolge: <Gegnerzug, Lösung, beste Verteidigung, Fortsetzung>
Wertung / Themen: <Quellenwerte / unterstützte Themen>
Lernziel: <Was soll erkannt werden?>
Prüfung: <Legalität aller Halbzüge; Engine-Beleg und beste Verteidigung>
Bestehende Aufgabe oder Stellung: <Dublettenprüfung>
Verwendung: <Übung oder Prüfung; Trennung prüfen>
```

Die Auswahl aus der Lichess-Aufgabendatenbank beschreibt `tools/puzzles.py`. Der normale Datentest prüft nur einen
Ausschnitt; prüfe daher bei neuen Einträgen ausdrücklich **jeden** Halbzug mit dem lokalen `chess.js` und die
Lösung mit Stockfish. Eine legale Zugfolge allein belegt keine gute oder eindeutige Lösung. Bestehende Kennungen
und Reihenfolgen bleiben bei Ergänzungen erhalten, weil der Fortschritt an den Kennungen hängt.

Für künftige Prüfaufgaben gelten zusätzlich die Trennungsregeln in
[PLAN.md, Abschnitt 5](../docs/vision-2500/PLAN.md#5-erste-vertikale-umsetzung-kontrolle-vor-dem-zug): Aufgabe, Partie und Stellung
dürfen nicht aus dem Übungsvorrat übernommen werden. Das gezeigte Übungsbeispiel eignet sich nicht als neue
Prüfaufgabe. Noch nicht belegte Prüfungen müssen im Beitrag als offen stehen.

## Vor der Übernahme

- Prüfe Aussagen am Brett, alle Alternativen und vollständigen Widerlegungen. Verwende nur `human.json` für
  Häufigkeiten und schreibe keine erfundenen Prozentzahlen in Lehrtexte.
- Führe nach Änderungen an `lessons/*.js` zuerst `npm run precompute` aus.
- Führe das vollständige Gate aus: `node --test tests/*.test.mjs` und `node tools/check.mjs`
  (entspricht `npm test` und `npm run check`). Beide müssen grün sein. Hinweise sind nur an bewusst markierten
  Gambitzügen erlaubt.
- Halte Herkunft, Rechte und Prüfbelege im Beitrag fest. Veröffentliche keine persönlichen Daten. Ein grünes
  Gate ersetzt keine Freigabe zum Veröffentlichen.
