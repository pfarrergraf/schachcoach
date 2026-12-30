# Spur mu – 30.12.2026

## Stand

Diese Runde hatte eine Scheibe: `m-f7-f2` vollständig. Es ist vorgezogen laut Integratorantwort `mu-vorrang2` (05:07), die den älteren Plan „viertes Gabel-geht“ überholt. MU.3–MU.5 bleiben offen, TASKS.md ist unverändert.

- geht (3):
  - `f7-laeuferspiel`: Schäfermatt Qxf7#.
  - `f7-philidor-legall`: Legalls Matt Bxf7+ Ke7 Nd5#.
  - `f7-zweispringer-h6`: Italienisch/Zweispringer, 4…h6 Nxf7 Qe7 Nxh8, +7,16.
- gehtNicht (2), je ein versetzter Stein mit gleichem Inventar:
  - `f7-laeuferspiel-nh6`: fehlt `deckung`, der Springer auf h6 deckt f7. Qxf7+ Nxf7, −10,45, besser Nc3.
  - `f7-zweispringer-bb5`: fehlt `angreifer`, der Läufer auf b5 stützt den Springer auf f7 nicht. Nxf7 Kxf7, −5,25, besser Nf3.
- `MUSTER3['m-f7-f2']`:
  - motiv: Schlag auf f7/f2; außer dem König deckt kein Stein das Feld; ein zweiter eigener Stein greift es an.
  - `deckung`: ein anderer Verteidiger als der König.
  - `angreifer`: keine Rückendeckung.
  - Katalogbedingungen von `m-f7-f2` jetzt `deckung`/`angreifer` statt `angreifer`/`flucht`.
- Test für den Rang: Vorgezogene Muster (`m-zugzwang`, `m-f7-f2`) sind von der Lückenprüfung ausgenommen.
- Partiebezug: `m-f7-f2` gehört zur Familie Königsangriff. Deren Beleg ist schon Lasker–Bauer 1889 (Pilot), deshalb keine neue Partie.
- Rechnung unter `/tmp/mu-f7/t26`. Neue Cachedateien liegen in `$HOME/.local/share/schachcoach/kurse/muster/mu3/t26`. Suchskripte: `/tmp/mu-f7/suche.mjs`, `/tmp/mu-f7/paar.mjs`.

## Prüfung

- `node --test tests/*.test.mjs`: 1783 bestanden, 0 fehlgeschlagen.
- `node tools/check.mjs`: Exit 0; 144 Lektionen, drei bekannte Hinweise.

## Übergabe

- Commit `2cbafe0b`.
- `ready` ist `null`: db00ee5e ist schon auf main, und laut `mu-vorrang2` kommt `ready` erst nach `m-zugzwang`.

## Nächster Schritt

`m-zugzwang` vollständig machen (mu-vorrang2):
- Stellungen mit höchstens sieben Steinen, das Urteil aus der Tablebase-Ablage von kn, nichts doppelt abfragen.
- gehtNicht: Stellungen, in denen der Gegner ein Reservetempo hat.
- Danach `ready` setzen.
- Dann `mu-gabel1` (viertes Gabel-geht), dann MU.3 nach Rang (`m-bauernhebel`), dann `mu-patt1`.
