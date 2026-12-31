# Spur KV – Meisterkurse: springen, gezielt üben, Varianten abfragen

## Nächster Schritt

Spur fertig (KV.1–KV.3 abgehakt, `done: true`). Offen ist nur die Verdrahtung durch den Integrator (Beiblatt `wiring`: `sw.js` C/FASSUNG, `kapitel/varianten*.js` in F,
`tools/stimme.mjs` für London). Italienisch, Caro-Kann, Drache und Slawisch folgen erst nach der Abnahme von London durch den Eigentümer (eigener Abschnitt).

## Stand 31.12. (KV.3 fertig, KV.3 abgehakt)

- `kurse-lauf.js`: `VARIANTEN` enthält jetzt `e-goering`; der Inhalt zeigt bei Göring dieselben Einträge „Varianten abfragen“ und „Fallen vermeiden“ wie bei London.
- `kapitel/goering-stand.js`: `naechstes(G, st, tag, rng, {art})` filtert auf Äste (`art 'antwort'`) bzw. Fallen (`'falle'`), `stand`/`bericht(…, {art})` reichen
  es durch, damit „Als Nächstes“ auf der Karte genau das nennt, was „Nächste“ bringt. Ohne `art` unverändert (alle Göring-Tests grün).
- `app.js` `kvAb`: für `e-goering` über `GU` und `gUeb` (wie „Weiter üben“, Muster-Frage, Buchung in `stand.kap.goering`); Karte über `bericht(…, {art})`;
  ohne fälliges Ziel kein „Nächste“, gleich die Karte. London unverändert; gemeinsame `karte()`.
- Tests: `tests/kv3-goering.test.mjs` (5), `tests/kv-uebung.test.mjs` angepasst. Browserprobe `tests/kv3-sicht.mjs` (390×800, 412×790, hell/dunkel) grün:
  Fehler → dieselbe Stelle, Muster-Frage, Karte mit Ast bzw. Falle als Nächstes, Überspringen, Zum Inhalt → Fallen, Kurs bleibt „nicht begonnen“.
- Spur-Gate: 2361 pass, 0 fail; `tools/check.mjs` ok.
- London-Probe `tests/kv2-sicht.mjs` nach der Änderung erneut grün (gemeinsame `karte()`, `await(GU||kvV())`).
- Bewusst Göring-Verhalten (KV.3: „Göring bleibt im Verhalten gleich“), damit es bei der Abnahme nicht überrascht: Göring spricht keine Frage „Was machst du, wenn …?“
  (die Unterzeile im Inhalt steht trotzdem da); 82 Äste statt 6 Antworten; „Nächste“ bringt einen Ast in Arbeit bis zu dreimal hintereinander (wie „Weiter üben“, Schwaches zuerst
  bis drei richtig am Tag; London mischt mit `ohne`); ist unter „Fallen vermeiden“ nichts fällig, nennt die Karte den Satz über Äste und zwei Tage. Soll das wie London werden, wäre das ein eigener Punkt.

## Stand 31.12. (KV.2 Teil 3 fertig, KV.2 abgehakt)

- Inhalt (`kvInhalt`, `app.js`): Abschnitt „Abfragen“ vor den Kapiteln mit „Varianten abfragen“ (`art:'antwort'`) und „Fallen vermeiden“ (`art:'falle'`), aus `Kl.inhalt(K).abfragen`
  (nur Kurse in `VARIANTEN`, `kurse-lauf.js`; vorerst `e-london`). Liefert `{kv:art}`; vor dem Start und aus dem Film (beendet den Film wie eine Übung).
- `kvAb` in `kursStart`: Daten einmal je Kurs (`Kv.lade`, Worker), ohne Daten ein stummer Hinweis und „Zum Inhalt“/„Fertig“. Runden `naechstes({art, ohne})` → `baumUebung`
  mit `urteil: kursVerlust`, `widerlege` (Engine-PV nach dem Zug, `Kv.widerlegung` wandelt UCI in SAN, höchstens vier Züge), Karte `baumStand` (Kopf ins Bild gescrollt),
  Knöpfe „Nächste“, „Zum Inhalt“, „Fertig“. Stand in `LZ` (sonst Sitzungsobjekt `GT`).
- Kurskarte: `stand.ku[id]` mit `bis:0` und ohne Frage (Abfrage, Stern aus KV.1) gilt nicht als begonnen (vorher „Bis Schritt 0 von N“).
- „Als Nächstes“ auf der Karte stimmt mit „Nächste“ überein: `kvAb` wählt das nächste Ziel (`naechstes({art, ohne})`) vor der Karte, `Kv.bericht(…, {naechst})` nennt
  genau dieses (Antwort: Frage; Falle: Titel und ausweichen/bestrafen); ohne `naechst` wie bisher (Göring unberührt).
- Tests in `tests/kv-uebung.test.mjs` (+4). Browserprobe `tests/kv2-sicht.mjs` (nicht im Gate) 390×800 und 412×790, hell und dunkel: alles in Ordnung (auch Karte ↔ nächste
  Runde), Bilder angesehen. Gate: 2344 pass, 0 fail; check ok.

## Stand 31.12. (KV.2 Teil 2 fertig)

- `kapitel/varianten.js` (reine Logik, neu) und `kapitel/varianten-werk.js` (Worker fürs Auspacken, ~120 ms am Rechner). Ziele: 6 Antworten, 13 Fallen (Orte
  einzeln, Stand je Falle). Antworten ab der Grundstellung (höchstens 3 eigene Züge bis zur Antwort), Fallen starten höchstens `VOR=3` eigene Züge davor
  (`U.vor` Halbzüge stehen schon, Satz `SATZ.vor`). Gegenseite folgt dem Leitweg; vor der Antwort `U.sag = frage`. Folge: Antwort bis 4, Falle `NACH=3`
  eigene Züge. Urteil: Leitzug „Gut“, gesunder Zug „Auch gut“ und weiter mit dem Leitzug, außerhalb des Baums Engine (`verlust`). Fehler: Grund aus
  `X.fehler`/`gruende`, Widerlegung aus den Daten, sonst `ctx.widerlege`, nochmal; beim zweiten Mal gezeigt. Falle ausweichen: Köder → „Vorsicht, Falle“
  + `muster`, „Richtig ist …“ (`orte.text`) erst beim Zeigen bzw. nach dem richtigen Zug. Falle bestrafen: verpasst → „Hier war die Strafe drin“ + `muster`,
  ohne Lösung; beim zweiten Mal `strafe` in Worten; gelungen → `orte.text`. Damit ist die Notiz zu `orte[].text` erledigt.
- Sitzt = dreimal hintereinander richtig an zwei Tagen (Antwort und Falle gleich, nicht `kapitel.js`-Regel). Stand `stand.ku[id].v[ziel]`; Lesen legt nichts an.
  Auswahl `naechstes` gewichtet (zuletzt falsch 6, in Arbeit 4, neu 3, sitzt fällig 1, sonst 0,25), nicht zweimal dasselbe, `art` filtert. `bericht` in der
  Form des Göring-Berichts (`name:'Antworten'`).
- `kurse-lauf.js`: `goeringUebung`/`goeringStand` heißen jetzt `baumUebung`/`baumStand` (allgemein: Farbe `G.ich`, ohne `MUSTER` kein Raten, `U.sag`,
  `U.vor`, `x.text`, `ctx.widerlege`); Göring unverändert. `app.js` ruft die neuen Namen; `tests/goering-lauf.test.mjs` importiert sie unter den alten Namen.
- Test `tests/kv-uebung.test.mjs` (13): jede Antwort und jede Falle an jedem Ort spielbar und gebucht, Frage einmal vor dem Zug, gleich gute Züge, Fehler mit
  Grund/Widerlegung, beide Fallenarten, Engine außerhalb des Baums, Sitzt-Regel, Auswahl, Abbruch/Tipp, Karte. Gate: 2339 pass, 0 fail; check ok.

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
