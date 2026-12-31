# Spur sg – Ganze Sätze statt Tonstücke (Abschnitt SG)

## Stand
- SG.1 fertig: `tools/ton-ganz.mjs` (≈ 40–60 s, Läufe in Workern neben dem Laden von `tools/stimme.mjs`), Bericht `docs/ton-ganz.md`, Test `tests/sg1.test.mjs`.
- Messung 31.12. (gegen die Sammlung von `tools/stimme.mjs`): 17 579 Blasen, 17 Übungsformen; ganz 63 %, Sätze 32 %, Stücke 5 %, stumm 0 % (3 Blasen Widerlegung).
  Stücke vor allem: Coach-Partie 62 %, Repertoire 63 %, Widerlegung 88 %, Musterkarten 56 %, Vertiefung 15 %.
- „Noch nicht aufgenommen“ kann die Spur nicht messen (`audio/` gesperrt): `node tools/ton-ganz.mjs --index <audio-index.json> --schreiben` (Integrator).

## Nächster Schritt
SG.2: in `tools/stimme.mjs` die Blasen aus festen Daten (Lektion, Folgen, Warum, Unterschied, Begleiter, Repertoire, Vorrat, Coach-Partie im Baum, Meisterkurse)
zusätzlich als ganze Blase sammeln (Schlüssel `hash(norm(text))`, Doppelte meiden). Vorher schätzen: neue Clips, Zeichen, MB bei 36 kbit/s, Gesamtgröße `audio/`
(Größe nur über den Integrator). Grundlage: `docs/ton-ganz.md`, Spalten Sätze und Stücke je Übungsform.
