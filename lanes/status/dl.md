# Spur DL – Bedienung im Daumenbereich

## Nächster Schritt

DL.2 (Leiste nach unten): in `app.js` die Leiste (`acts`, `bar`, CO.10-Kopfzeile) und `zg*` lesen, dazu `coachpartie-lauf.js`,
`style.css`, `index.html`; feste Zeile unten (links Ton/Tempo, rechts Hauptknopf „Weiterspielen“ statt „Überspringen“), Kopfzeile
nur Zurück, Titel, Fortschritt. Antwort des Integrators zur Bedienungsart (`handoff/answers/dl.md`) fehlt noch; DL.1–DL.4 gelten für alle drei.

## Stand 30.12. (DL.1 fertig)

- **Regel** (`widerlegung.js`, `fesselbar`): Fesselung nur, wenn dahinter der König steht oder das Schlagen der hinteren Figur
  wirklich Material gewinnt: hintere Figur mehr wert als die vordere und (mehr wert als die fesselnde Figur oder ungedeckt, sobald
  die vordere die Linie verlässt). Bauer vorn nur vor König oder Dame.
- **Lf4 nach 1.d4 Sf6**: kein `fesselt` mehr. Der Satz der Coach-Partie heißt jetzt „Bf4 greift den Bauern auf c7 an.“ (wahr: Lf4
  greift c7 an, Dd8 deckt einmal; Regel aus `begleiter.js`, nicht geändert). Damit gibt es einen Baustein, der Rückfall „entwickelt,
  bevor e3 ihn einsperrt“ wird nicht gebraucht.
- **Geänderte erzeugte Daten** (ohne Engine neu erzeugt):
  - `vorrat/*-folgen.json` (`node tools/vorrat.mjs folgen alle`): ander 2 Sätze, caro 3 Sätze, london 1 Satz; ital: Folge „Mit dem
    Schlag auf d5 einen Bauern gewinnen“ fällt weg (ihr Strafzug Dd3 hatte als einzigen Baustein die falsche Fesselung d7 an d8,
    jetzt greift der Filter „Strafe beginnt mit stillem Zug“), neu „Mit dem Schlag auf d4 einen Springer und zwei Bauern gewinnen“.
    Die IDs vr-ital-4 … 8 rücken dadurch auf; `S.zm[id]` (Datum „gesehen“) zeigt für die Ital-Folgen 4–7 auf die Nachbarfolge –
    nur das Datum, kein Lernstand.
  - `unterschied.json` (`node tools/unterschied.mjs --texte`): 88 Einträge, Fesselungen 163 → 75 (27 verschiedene fallen weg).
  - `vertiefung.json` (Tool mit gespeicherten Werten, 0 neue Rechnungen): 2 Fesselungen weg (Lxd3: c2 vor Sb1; Da4: a7 vor Ta8).
  - `docs/widerlegung.md`: Datenlage der 40 Stellungen (`haengt` 5, `fesselung` 1), Regel in der Bausteintabelle.
  - Handgeschriebene Texte mit „fesselt“ (Lektionen, `folgen.js`, Kurse, Kinder, `linien.json`, `warum.json`, Notizen `fa` in
    `vorrat/ital.json`) ändert der Code nicht; nicht gezählt.
- **Zehn selbst nachgeprüft** (alle zu Recht weg bzw. zu Recht geblieben):
  1. Lc5 (Budapest-Stellung): f2 vor Sg1 – Bauer vor Springer, Lxg1 wäre nur Tausch.
  2. Lf5 (London): c2 vor Sb1 – Bauer vor Springer.
  3. Db6: b2 vor Sb1 – Bauer vor Springer, Sb1 gedeckt.
  4. Dd8 gegen d2/Dd1: Bauer vor Dame, aber Dd1 vom Ke1 gedeckt, fesselnde Dame gleich viel wert – nur Damentausch.
  5. Lb7: e4 vor Sf3 – Bauer vor Springer.
  6. Dg6: g2 vor Sg1 – Bauer vor Springer.
  7. Lg6 / Le4: c2 vor Sb1 – Bauer vor Springer.
  8. Lc4 (Caro): f7 vor Sg8 – Bauer vor Springer.
  9. Impuls-Fall 5mwxu: „Dxd4 fesselt d6 an d8“ falsch (Dd8 von Ta8 und Tf8 gedeckt), Merksatz jetzt „hängt“ (Sd4 ungedeckt) – richtig.
  10. Vorrat London „Dxd1 fesselt den Läufer auf f1 an den Turm“ bleibt: Th1 ungedeckt (König auf f2).
- **Grenzfall** (vom Eigentümer so gewollt): Dd4 gegen b2/Ta1 mit ungedecktem Ta1 – b3 kostete den Turm, fällt aber unter
  „Bauer vorn nur vor König oder Dame“.
- `blickschule.js` hat eine eigene `fesselungen` (nicht in meinen Grenzen, nicht geändert).
- Tests: `tests/dl-fesselung.test.mjs` (Lf4, echte Fesselung an Dame und König, Spieß, Turm vor gedecktem/ungedecktem Turm,
  Bauer vor Dame/Turm, Damentausch). Gate grün: 1935 pass, 0 fail; `tools/check.mjs` in Ordnung.
