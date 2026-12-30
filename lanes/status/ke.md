# Spur KE – Paket B: n-damenmatt und n-sechste fertig, wartet auf Lesung

## Befund

Nach ke-baeume1 (Integrator 30.12. 04:30) gingen n-damenmatt und n-sechste von ka
an ke. Beide Kurse sind geschrieben, Commit 9bf84f54 (`stand` im Index: Entwurf,
Eintrag macht der Integrator).

- **n-damenmatt** (Rang 4, Stufe 1400): Kasten mit dem Springersprung (Dame d3, Tipp aus
  endspiele.js), König heran, Matt am Rand mit Dame g2. Abweichung „Die Pattfalle“: Die Dame jagt
  allein (Vorlauf aus KN.6-Fehler), dann Frage in der Ecke, Fehlzug Dame f7 = Patt. Vier Fragen.
  Der Hauptfilm endet selbst matt, deshalb gibt es wie beim Turmmatt keinen Teil „Bis zum Matt“.
  Hochkant 156 s.
- **n-sechste** (Rang 6, Stufe 1400): zur Seite treten (König d6), Schach mit dem Bauern (e6),
  Umwandlungsfeld bewachen (König d7; Fehlzug e7+ → König e8, nur König e6 deckt noch, Patt;
  mit chess.js bestätigt). Alle drei KN.6-Fehler (Kd5, Kc5, e7+) sind falsche Antworten mit
  Widerlegung. „Bis zum Matt“ (Stufe 1600) besteht aus zwei Etappen aus bisMatt und einem Schlusssatz
  (Regel 4 aus PILOT OK). Hochkant 90 s.
- Werte nur aus der Tablebase-Ablage (`serie/<id>.json`), keine Stockfish-Lücken. Herkunft
  durchgehend T. Die Ablage hat die vollen Zuglisten bis zum Matt.
- Ehrlichkeit von `sonst`: Damenmatt Frage 1 sagt nicht „langsamer“, weil Kd2, Kf2 und Dame d7
  schneller als Dame d3 gewinnen. Dame d7 steht in `ok` als „schnellster Weg“. Der Test prüft das.

## Prüfung

- `node tools/kurs-pruef.mjs n-damenmatt` / `n-sechste`: gut, nur Hinweise (Merkspruch fehlt;
  m-zugzwang ohne Musterkurs).
- `tests/kurse-serie-b.test.mjs`: 8 von 8 grün.
- Spur-Gate: `node --test tests/*.test.mjs` 1785/1785 grün, `node tools/check.mjs` in Ordnung.
- Durchsicht 390×800 (headless Chromium, Port 8995): je Frage Fehlzug, Widerlegung und richtige
  Antwort, dazu Anfang und Ende des Films. 34 Bilder, Brett, Blase und Knöpfe im Bild, kein
  waagrechtes Scrollen, keine Seitenfehler. Bilder:
  `~/.local/share/schachcoach/kurse/sicht/ke/<id>-390x800-*.png`.

## Sprüche

- n-damenmatt: Sachkern: Die Dame sperrt einen Springersprung entfernt, der König hilft, und das
  letzte Feld nimmt erst das Matt. Fassung: „Springersprung sperrt, König hilft, und nie dem König
  das letzte Feld.“
- n-sechste: Sachkern: Der König tritt zur Seite und bewacht die Felder vor dem Bauern. Der Bauer
  zieht erst, wenn der König das Umwandlungsfeld hält. Fassung: „Zur Seite treten, Feld bewachen,
  dann erst läuft der Bauer.“

## Nächster Schritt

Warten, bis der Integrator Paket B liest (Antwort in handoff/answers/ke.md). Danach n-halten.
Dessen KN.6-Daten (folge, bisMatt, fehler, Baum in `serie/n-halten.json`) liegen schon vor.
Für n-turm-grundreihenmatt und n-fern liegen seit 04:22 Ablagen unter `tb/serie/`, im Plan fehlt
aber noch `folge`. Vor dem Schreiben prüfen. Paket 5 (Rechnung) wartet weiter nur auf
e-caro-vorstoss.json. Serienprozess niemals stoppen oder neu starten.
