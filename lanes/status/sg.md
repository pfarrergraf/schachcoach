# Spur sg – Ganze Sätze statt Tonstücke (Abschnitt SG)

## Stand
- SG.1 fertig: `tools/ton-ganz.mjs` (≈ 40–60 s, Läufe in Workern neben dem Laden von `tools/stimme.mjs`), Bericht `docs/ton-ganz.md`, Test `tests/sg1.test.mjs`.
- Messung 31.12. (gegen die Sammlung von `tools/stimme.mjs`): 17 579 Blasen, 17 Übungsformen; ganz 63 %, in Stücken 37 % (an Satzgrenzen 32 %,
  im Satz 5 %), stumm 0 % (3 Blasen Widerlegung). Stücke im Satz vor allem: Coach-Partie 62 %, Repertoire 63 % (Sprechfassung), Widerlegung 88 %,
  Musterkarten 56 %, Vertiefung 15 %. Nicht gemessen: Unterschiede üben, Übungen der Meisterkurse, Göring-Übung, Kinderzugang.
- „Noch nicht aufgenommen“ kann die Spur nicht messen (`audio/` gesperrt): `node tools/ton-ganz.mjs --index <audio-index.json> --schreiben` (Integrator).

## Nächster Schritt
SG.2: in `tools/stimme.mjs` die Blasen aus festen Daten (Lektion, Folgen, Warum, Unterschied, Begleiter, Repertoire, Vorrat, Coach-Partie im Baum, Meisterkurse)
zusätzlich als ganze Blase sammeln (Schlüssel `hash(norm(text))`, Doppelte meiden). Vorher schätzen: neue Clips, Zeichen, MB bei 36 kbit/s, Gesamtgröße `audio/`
(Größe nur über den Integrator). Grundlage: `docs/ton-ganz.md`, Spalten Sätze und Stücke je Übungsform.
