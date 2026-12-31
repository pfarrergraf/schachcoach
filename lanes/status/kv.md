# Spur KV – Meisterkurse: springen, gezielt üben, Varianten abfragen

## Nächster Schritt

KV.2 „Was machst du, wenn …?“ – Pilot London: zuerst die Daten `kurse/varianten/e-london.json` (vier bis sechs Hauptantworten von Schwarz mit Quelle
und n, alle belegten Fallen beider Seiten, je Antwort zwei bis vier Folgezüge; jede Stellung und jeder akzeptierte Zug mit `~/.local/bin/stockfish`
Tiefe ≥ 24 geprüft, Export ≤ 150 KB) mit Prüfwerkzeug und Test; danach der allgemeine Übungsteil nach dem Vorbild `goeringUebung`/`goeringStand`
(Göring im Verhalten gleich) und die Einträge „Varianten abfragen“/„Fallen vermeiden“ im Inhalt (`kvInhalt` in `app.js`, Liste `vorn`/eigene Gruppe).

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
