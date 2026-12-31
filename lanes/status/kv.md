# Spur KV – Meisterkurse: springen, gezielt üben, Varianten abfragen

## Nächster Schritt

KV.2 Teil 2: allgemeiner Übungsteil „Was machst du, wenn …?“ nach dem Vorbild `goeringUebung`/`goeringStand` (`kurse-lauf.js`, `kapitel/goering-stand.js`),
Göring im Verhalten gleich. Er liest `kurse/varianten/e-london.json` nachgeladen (blockiert nicht). Der Lernende spielt die eigenen Züge bis zur Antwort, der Coach
stellt die `frage`, führt `san` aus, akzeptiert jeden Zug aus den gesunden Zügen des Knotens (`knoten[i][3]`). Bei einem Fehler aus `fehler` zeigt er die Widerlegung
und `gruende[g]`, dann dieselbe Stelle noch einmal. Danach `folge` (zwei bis vier eigene Züge). Fallen: `wer=='b'` heißt ausweichen (`abwehr`/`gesund`),
`wer=='w'` heißt strafen (`strafe.folge`). Reihenfolge gemischt, Schwaches öfter. „Sitzt“ heißt dreimal richtig an mindestens zwei Tagen.
Teil 3: Einträge „Varianten abfragen“/„Fallen vermeiden“ in `kvInhalt` (`app.js`). Neue feste Sätze (Fragen, `gruende`) für `tools/stimme.mjs` sammeln.

## Stand 31.12. (KV.2 Teil 1 fertig)

- `kurse/varianten/e-london.json` (130,8 kB), gebaut mit `tools/kv-varianten.mjs` (`rechnen` mit `STOCKFISH=~/.local/bin/stockfish`, `bericht`, `bauen`;
  Engine-Zwischenstand `~/.local/share/schachcoach/kv/wert.jsonl`, Schlüssel ohne Zugzähler). `knoten[i] = [Eltern, Zug, Baumzüge, gesunde Züge, pv, Anteile?]`,
  1190 Stellungen, Tiefe 24, gesund unter 5 Punkten Gewinnaussicht. Weiß außerhalb des Kurses ohne Materialopfer (gegen …Db6 jetzt Sc3, kein Gambit mehr).
- Sechs Antworten: Ld6 (elite n=279), Db6 (elite n=387, Gefahr), c5 (elite n=2030), g6, Lf5, Sc6 (human n=10977/51717). 13 Fallen (133,3 kB), darunter beide
  Kursfallen; zwei Köder aus dem Bericht (…Dd7 und …c6 im f6-Komplex) lagen mit voller MultiPV unter 9,5 Punkten und fehlen deshalb.
  32 Fehler von Weiß mit Grund (`gruende`, Materialverlust aus Sicht dessen, der den Fehler macht). Test `tests/kv-varianten.test.mjs`
  (u. a.: jeder belegte Fehler ab 9,5 Punkten steht als Falle im Export).
- Achtung für Teil 2: `orte[].text` ist bei `wer=='b'` „Richtig ist …“ (Zug des Lernenden), bei `wer=='w'` erklärt er, warum der Köder von Schwarz schlecht ist
  (Göring schreibt dort den richtigen Zug des Opfers). Beim Anzeigen unterscheiden oder die Texte angleichen.

## Stand 31.12. (KV.1 fertig)

- `kurse-lauf.js`: `spiele` meldet Griffe über `ctx.springe({zu, stopp})` (am Ende `null`): `zu(nr)` springt an den Anfang des Schritts (Frage offen,
  Vertiefung ohne Frage, Pause bleibt), `stopp(ziel)` beendet den Film mit `{fertig:false, ziel}`; beides gilt nicht während einer Übung im Film
  (`ctx.ueben`, dann `ctx.ort(null)`). `ctx.ort(nr)` je Schritt für die Leiste. Lernstand: Fragen zählen nur beantwortet; `ctx.stelle` meldet nach einem
  Sprung nach vorn (hinter den weitesten Schritt im Fluss; Anfang: Option `bis`, sonst `ab - 1`) nichts dahinter, bis ein Sprung zurückführt. Ein Kapitel
  aus dem Inhalt vor dem Start startet den Film mit `bis` = gesehen bis (`kursStart`), Link und Weiterlesen ohne. So wächst `bis` durch Springen nicht,
  und „bis zum Ende gesehen“ (`bis >= schritte`) bleibt ehrlich. Neue reine Teile: `inhalt(K, merk)`, `kapitelAn`, `gemerkt`/`merke` (`stand.ku[id].merk`),
  `uebTitel` (Titel der Übungen nur zum Lesen, nicht in `SAETZE`).
- `app.js`: `kvLeiste` (nativer Schieberegler über die Schritte, Marken an den Kapitelgrenzen, Kapitelname beim Ziehen, Loslassen springt,
  `aria-valuetext` „Schritt n von N: Kapitel“, daneben „Inhalt“; oben in `#side`, `start()` entfernt sie), `kvInhalt` (Blatt über `sheet()`: vor dem
  Start „Film von vorn“/„Weiter ab Schritt …“, „Immer wieder üben“ oben, Kapitel mit Falle/Vertiefung ab Stufe, Übungen „15 Züge durchhalten“, „Matt
  setzen“ – Tippen startet sie sofort; Stern mit `aria-pressed`). Zurück des Geräts bei offenem Inhalt schließt das Blatt und verlässt wie bisher den Kurs. `kursStart(id, ab, zu, {inhalt})`; die
  Kursliste hat „Inhalt“ neben jeder Karte (`data-kinh`), eine bis zum Ende gesehene Karte öffnet zuerst den Inhalt (`data-inh`).
- `style.css`: eigene Klassen `#kvl`, `.kvs`, `.kvm`, `.kvn`, `.kvi`, `.kvr`, `.kvb`, `.kvz`, `.kvli`, `.kvst`; Treffer ≥ 44 px.
- Tests: `tests/kv.test.mjs` (9). Browserprobe `tests/kv-sicht.mjs` (nicht im Gate, Port 9004) bei 390×800 und 412×790, hell und dunkel: Leiste unter
  dem Brett, Marken, Ziehen mit Kapitelname und Sprung, Pfeiltaste, Inhalt (Kapitel, aktuelles markiert, Übungen), Stern → „Immer wieder üben“ oben,
  gemerktes Kapitel antippen, Übung „Matt setzen“ sofort (Leiste aus), Kursliste mit „Inhalt“, Inhalt vor dem Start; nach den Sprüngen ist „gesehen bis“
  unverändert klein, mit `bis = 114` öffnet die Karte selbst zuerst den Inhalt – 16 Messungen und alle Prüfungen ohne Fehler, Bilder angesehen.
  `tests/kurse-sicht.mjs` (Port 9004): Kursliste mit „Inhalt“-Knopf in allen Größen ok, probe-n-Film ok; nur die Tafel von probe-e wie unten.
- Befund (schon auf `main`, nicht von KV): `tests/kurse-london-sicht.mjs` meldet bei 390×800 und 412×790 die Statistik-Tafel nicht ganz sichtbar
  (Zeile 2200/2500 abgeschnitten, Gespräch rollt nicht nach; `tests/kurse-sicht.mjs` ebenso bei probe-e). Die Leiste nimmt dort weitere 44 px.
  Gegenprobe mit `git archive main` auf Port 9004: dieselben Fehler. Vorschlag für den Integrator: nach `ctx.tafel` die Tafel ins Bild rollen (`kursTafel`).
- Gate 31.12. (Endstand): 2281 pass, 0 fail; check ok.
