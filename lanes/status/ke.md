# Spur KE – Sammelrechnung der übrigen 19 Eröffnungen läuft (ke-serie1)

## Ergebnis (30.12., Runde nach ke-serie1)

Commits 6cbf1b0 und 5638fcb: `node tools/kurs-linien.mjs --serie <externer Ordner>` (nur
Werkzeug und Test, London-Ausgabe byte-gleich, `--check` grün). Noch keine neuen Plandaten.
5638fcb: Cache nur an Engine/Fäden gebunden (Rebase und andere Spuren ändern linien.json),
Fallen und Fragen erst ab dem Kern (sonst gewinnt der gemeinsame Stamm 1.e4 e5 …),
E-Züge ohne dreifache Wiederholung (Stockfish sieht die Partiegeschichte nicht).

- Hauptfolge je Eröffnung ohne Meisterpartie (ke-serie1 verlangt zwei unabhängige
  Quellen, TASKS KE erlaubt nur den Lichess-Meister-Explorer → Frage ke-q1):
  Kern (B, wenn in linien.json, sonst S), dann Buch der Lernseite aus linien.json (B;
  Gegnerzug = häufigster Buchzug laut human.json), dann human.json (S: Knoten n ≥ 100,
  häufigster Zug, nur wenn er bei Tiefe 22 unter 5 Punkten verliert), dann Stockfish
  Zug für Zug (E, Tiefe 22) bis Halbzug 60, bei Mattwert weiter bis Matt (≤ 120).
- Rechnung wie London: Tiefe 22, Schlüsselstellungen (Buchende, Verlust ab 5, Opfer,
  Materialübergang, Matt) Tiefe 26 mit drei Varianten, Fixpunkt; Buchzug ≠ Engine-Zug
  als `buchGleichEngine`.
- Abweichungen: drei häufigste Gegnerzüge ab Kern, die die Hauptfolge per EPD
  verlassen (Besuche × Anteil, n ≥ 100); Antwort und 12 Halbzüge B/S/E; Strafe ab 5.
- Fallen (auch London, nur zusätzlich): Knoten n ≥ 100 auf Hauptfolge und
  Abweichungslinien, Zug mit Anteil ≥ 5 %, Verlust ab 10 Punkten bei Tiefe 22; je
  Seite der häufigste (stellen = Gegnerfehler, meiden = eigener Fehler). Danach
  Tiefe 26 mit drei Varianten: Strafe, Verteidigung, gesund (≤ 5 Punkte gegen den
  besten anderen Zug des Fallenstellers). Ohne Kandidat: `fallenSuche.gefunden=false`.
- Fragen: Lernender am Zug, häufiger Zug (≥ 5 %) mit Verlust ab 5 (Tiefe 26);
  Ersatz bis mindestens zwei: Zweitbester der Hauptfolge mit Verlust ab 10.
- stat: Kern, erste Weggabelung, Fallenstellungen (EPD). partie: null mit Grund.

## Lauf

- Fallen: Linien zuerst; fehlt einer Seite eine Falle, Ersatzsuche im human.json-Teilbaum
  ab dem Kern (Paare n ≥ 100, Anteil ≥ 5 %, nach Besuchen, Abbruch beim ersten Verlust ab 10,
  höchstens 400 Paare; Weg als B/S, Umfang in fallenSuche.baum), af93dd1. Fragen bleiben auf den Linien.
- Neustart 30.12. 01:25 mit af93dd1, pid in `~/.local/share/schachcoach/kurse/serie/serie.pid`,
  Log `serie.log`, je Kurs `<id>.cache.json` und fertig `<id>.json`.
  8 Fäden, Hash 512, nice 15. Reihenfolge: London (nur Fallen), dann Rang 2–20.
- Fortsetzen nach Abbruch: derselbe Befehl (siehe Beiblatt next); fertige Kurse
  werden übersprungen, Suchen kommen aus dem Cache.

## Prüfung

- node --test tests/kurs-plan-e*.test.mjs: 29/29 grün (neu: Baumsuche gleich voller Suche, Ersatz-Engine).
- node tools/check.mjs: Exit 0, 144 Lektionen, drei bekannte Hinweise.
- node tools/kurs-linien.mjs --check: Exit 0.

## Offen

- ke-q1 beantwortet (30.12. 01:22): Meisterpartie nur, wenn die Masters-Partie im lokalen Auszug
  ~/.local/share/schachcoach/roh/elite/ mit denselben Zügen steht (sonst eine Wikipedia-Abfrage je Partie);
  sonst partie = null. Noch nicht gebaut.

- Einsammeln (Generator übernimmt fertige `<id>.json` nach kurse[i], prüft offline),
  muster per SAN-Regel aus muster.json, abschnitte/stufe, stat gegen stufen.json.
- KE.2–KE.5 erst abhaken, wenn alle 20 Eröffnungen fertig sind.

## Nächster Schritt

Lauf prüfen (pid, Log); --einsammeln bauen; Paket 1 (Italienisch, Caro-Kann,
Beschleunigter Drache, Slawisch) plus London-Fallen einsammeln, Gate, ready.
