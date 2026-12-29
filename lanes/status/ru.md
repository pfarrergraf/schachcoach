# Spur RU – Status

Stand: 29. Dezember 2026, 01:00 · Konto c3 (claude, opus) · Branch `ru`

## Fortschritt

RU.1 und RU.2 fertig (2 von 9). Gate grün: `node --test tests/*.test.mjs` 675 von 675, `node tools/check.mjs` in Ordnung
(3 Hinweise, schon auf `main`). `ready` bleibt bis RU.3 leer (Abschnitt RU: ready nach RU.3 und nach RU.6).

## RU.1: Verwandte finden (`unterschied.js`, Commit 73aa53a)

- Nähe = .45 eigener Aufbau + .15 Gegner + .2 Bauernstruktur + .2 gemeinsamer Weg (je Jaccard bzw. Anteil),
  Schwellen `minEigen` .6, `minNaehe` .6; höchstens drei Verwandte, zuerst bis zu zwei Musterkarten mit Nähe ab .7,
  je Zug eine Verwandte. Begründung in `docs/unterschied.md`.
- Annahme: Vorgänger auf demselben Weg zählen als Verwandte (die Pyramide liegt im Pflichtfall sechs Halbzüge weiter
  vorn; der Satz „dein Läufer steht schon auf …“ aus dem Auftrag setzt das voraus).
- Pflichtfall „Springer e5 und f4“: Läuferopfer (…b6 statt …De7, e4 hier spielbar), Pyramide, dann Ld3 (Vorgänger).
- Abdeckung: alle 1 115 Weiß- und 1 235 Schwarz-Stellungen mit eigenem Zug haben Verwandte, über 90 % mit hier
  spielbarem Zug der Verwandten. Laufzeit beider Bäume rund 2 s. Gleicher Zug heißt gleiches Von- und Nach-Feld oder gleicher SAN-Text (Sbd2 und Sd2 sind derselbe Zug).

## RU.2: Gründe belegen (`tools/unterschied.mjs`, Commits 46a6c90, 693f310)

- `unterschied.json` (817 KB, Schlüssel EPD je Farbe): Merkmal- und jetzt-Bausteine, je Verwandte dortHier und hierDort.
  Sätze baut `gruende()` in `unterschied.js` zur Laufzeit aus festen Sätzen (`SATZ`). Format und Regeln in
  `docs/unterschied.md`, Abschnitt Gründe.
- `unterschied-wert.json` (2,2 MB, nur Werkzeug und Tests): 21 448 Stellungen, Stockfish nativ, Tiefe 18, eine Zeile.
  Lauf rund 20 Minuten mit 16 Prozessen, fortsetzbar (zweiter Lauf: 0 neu).
- Abdeckung (Stellungen mit eigenem Zug):

  | | Weiß | Schwarz |
  |---|---|---|
  | Stellungen | 1 115 | 1 235 |
  | Merkmal | 1 115 | 1 235 |
  | jetzt | 1 087 | 1 227 |
  | Verwandte | 1 115 | 1 235 |
  | dortHier (mindestens eine Verwandte) | 1 069 | 1 166 |
  | hierDort | 1 115 | 1 235 |
  | beide Gründe | 1 069 | 1 166 |
  | Merkmal, jetzt und beide Gründe | 1 043 | 1 158 |

  Über alle Paare: 3 897 „geht auch“, 5 809 mit Verlust (jede mit Folge), 1 899 „geht dort nicht“. Merkmal-Quellen: 13
  Musterkarten, 40 Notizen (`no.p`), 74 Gegnerpläne (`begleiter.json`), 789 Bausteine seines letzten Zugs, sonst sein
  letzter Zug als Satz. jetzt aus `warum.json`, wo die Stellung als Lektionszug steht (Bausteine neu geprüft), sonst
  `warum.js`-Bausteine.
- Annahmen: (1) Je Stellung nur eine Engine-Zeile; darum sagt kein Schritt einer Folge „erzwungen“ (das bräuchte jeden
  legalen Zug), die Folge folgt dem besten Zug. (2) dortHier `null` heißt: Der Zug der Verwandten ist hier nicht
  spielbar (keine Verwechslung möglich). (3) Gegnerpläne aus `begleiter.json` gibt es nur für Weiß (Londoner). (4) Merkmal
  verrät den Zug nicht: weder SAN (deutsch, englisch) noch Zielfeld; sonst Rückfall „Er hat gerade … geschlagen“ usw.
  (5) „Keine Person“ = kein Name (`NAMEN` aus `warum.js`); „er/sein“ für den Gegner wie in RU.1.
- RU.1-Laufzeittest misst jetzt CPU-Zeit der eigenen Arbeit und wiederholt einmal (Maschine mit Last 45 bis 50 lag sonst
  über 5 s); `verwandte()` prüft Legalität aus der Geometrie (gegen chess.js getestet).

## Nächster Schritt

RU.3: Musterkarten in `baum.js` `musterLauf` mit Merkmal, gesprochenem Kartentext, Erklärkette nach jedem Zug und Knopf
„Unterschied zeigen“; danach `ready` setzen. Einzelheiten im Beiblatt unter `next`.
