# Spur KE – Paket 3 eingesammelt (12 von 19 Serienkursen im Plan)

## Ergebnis (30.12. 03:20, Runde Paket 3)

Paket 3 (ready): Spanisch, Damenbauer e6, Wien, Mittelgambit aus
~/.local/share/schachcoach/kurse/serie/paket3 eingesammelt. Trockenlauf: pruefeKurs für alle
grün, je 60 Halbzüge, drei Abweichungen, beide Fallen gefunden, Meisterpartie gesetzt.
Fehler behoben: `--einsammeln` übersah Dateien mit Ziffer in der Kurs-ID (e-damenbauer-e6),
Filter jetzt `istSerieDatei` mit Test über alle Kurs-IDs.
Neue stat-Fallen ohne Zählung in stufen.json (an sf): e-spanisch Halbzug 7 und 12,
e-damenbauer-e6 8 und 9, e-wien 9 und 10, e-mittelgambit 9.
Gate: kurs-plan-e* 35/35, check.mjs, --check grün. Serie rechnet weiter (e-englund).

## Ergebnis (30.12. 02:40, Runde Paket 2)

Commit 78c020b0 (ready): Läuferspiel, Philidor, Schottisch, Indisch gegen London aus
~/.local/share/schachcoach/kurse/serie/paket2 eingesammelt. Trockenlauf: pruefeKurs für alle
grün, je 60 Halbzüge, drei Abweichungen, beide Fallen gefunden, Meisterpartie gesetzt.
Neue stat-Fallen ohne Zählung in stufen.json (an sf): e-laeuferspiel Halbzug 14,
e-philidor 9 und 10, e-schottisch 9, e-indisch-gegen-london 5 und 8.
Gate: kurs-plan-e* 34/34, check.mjs, --check grün. Serie rechnet weiter (e-spanisch).

## Ergebnis (30.12. 02:03, Runde ke-q1)

Commit 7803ced0 (ready): alle 19 Serienkurse haben `partie` – Masters-Explorer (Kernstellung,
since=2023, topGames=15, nur Siege der Lernseite), vollständige Zugfolge exakt gleich im lokalen
Broadcast-Auszug (roh/elite, 36 Monatsdateien, 781 757 Partien gelesen). Wahl: am Brett vor
online/Armageddon, klassisch vor schnell (Tempo aus der ersten %clk), dann Rang. 7 klassisch,
11 schnell, Englund Tempo unbekannt; Vierspringer nur online belegt (chess.com, flag online).
19 Explorer- + 53 PGN-Abfragen, kein 429, keine Wikipedia-Abfrage. Tatsachen als PARTIEN im
Skript, `meisterPartie()` prüft legal/kanonisch, Kern erreicht, Sieg der Lernseite; Overlay in
erstelle(), übersteht --einsammeln (Round-Trip-Test grün). Sammelskript:
~/.local/share/schachcoach/kurse/partien/ke-q1.mjs. Gate: kurs-plan-e* 34/34, check.mjs, --check grün.

## Ergebnis (30.12. 01:40, Runde Einsammeln)

Commit fc300e6 (ready): `node tools/kurs-linien.mjs --einsammeln <externer Ordner>` übernimmt
fertige `<id>.json` einmalig in `kurse/plan/eroeffnungen.json` (ohne Engine). Prüfung je
Ergebnis gegen SERIE, Kern, Seite, SHA-256 von human.json/linien.json, sonst Abbruch.
Ergänzt `muster` (SAN-Regeln aus muster.json, Halbzug), `abschnitte` (Vorschlag
1400/1800/2200), `stat[].status` gegen kurse/stufen.json, `partie=null` mit Grund ke-q1.
London: nur `fallenSerie`, `fallenSuche`, `statSerie`, `musterSerie`; Hauptfilm, alte
Fallen und stat byte-gleich. Prüfhelfer in tests/kurs-plan-e-pruef.mjs, neuer Test
tests/kurs-plan-e-einsammeln.test.mjs. Gate: kurs-plan-e* 31/31, check.mjs, --check grün.
Noch keine neuen Plandaten. Trockenlauf mit den echten Ergebnissen (London, Italienisch)
besteht pruefeKurs: Italienisch 60 Halbzüge (40 B, 20 E), 3 Abweichungen, beide Fallen,
2 Fragen; London 2 Baumfallen (Ne4 nach dxe5, e6 nach Ne4). Fallen-EPDs nicht in
stufen.json (Halbzug 9/10) – nach dem Einsammeln an sf melden.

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

- Einsammeln (Generator übernimmt fertige `<id>.json` nach kurse[i], prüft offline),
  muster per SAN-Regel aus muster.json, abschnitte/stufe, stat gegen stufen.json.
- KE.2–KE.5 erst abhaken, wenn alle 20 Eröffnungen fertig sind.

## Nächster Schritt

Paket 3 eingesammelt (ready). Serie rechnet weiter (Englund läuft). Sobald vier weitere
Eröffnungen fertig sind (Englund, Russisch, Caro Sf3, Königsgambit): Paket 4 im Unterordner
paket4 einsammeln, Gate, Commit, ready; neue stellung-nicht-erfasst-Stellen an sf.
Bis dahin wartet die Spur auf die Rechnung.
