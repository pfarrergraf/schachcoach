# Kinder: Zugang und Oberfläche (KZ)

Die gemeinsame Schnittstelle der Kinder-Spuren (KZ, KL, KG) steht in `TASKS.md`, Abschnitt „Schnittstelle der Kinder-Spuren“.
Dieses Dokument beschreibt, was KZ daraus baut. Keine Namen, kein Alter, kein Fortschritt im Repository; Tests nehmen „Kind A“.

## Zugänge (KZ.1, `zugang.js`)

- Der erste Zugang behält alle bisherigen Schlüssel und Datenbanknamen; jeder weitere hängt `@<id>` an (`Zu.sk(k)`).
- Persönlicher Plan, Profil vom PC und Lichess gehören nur zum ersten Zugang.
- Ab zwei Zugängen fragt die App beim Start „Wer spielt?“. Vom Kinderzugang zu einem Zugang ohne Altersgruppe und in die
  Verwaltung geht es nur über eine kleine Rechenfrage für Erwachsene.

## Kinderansicht (KZ.2, `kinder/ansicht.js`, `kinder/kinder.css`)

- Hat der aktive Zugang eine Altersgruppe, ersetzt `app.js` die Seite „Heute“ (`PAGES.home`) durch die Kinderansicht. Jeder
  Weg zurück nach „Heute“ landet damit dort; das Hauptmenü der Erwachsenen ist verborgen (`body.kind`).
- Oben ein großer nächster Schritt: ohne Einstieg „Wir fangen an“, bei angefangener Prüfung „Was kannst du schon?“, sonst
  „Weiter mit: <Stufe>“ mit der ersten offenen Lektion darunter, am Ende des Wegs „Eine Partie spielen“.
- Darunter Weg, Spielen, Aufgaben, Für Eltern; ganz unten immer „Nochmal hören“ und „Tempo“.
- Weg: die Stufen als Pfad, fertig, „Hier bist du“ oder später. Keine Zahlen, keine Punkte, keine Serie, kein Vergleich.
- Tippflächen mindestens 56 px, nur Farben der App, hell und dunkel. Hochkant auf dem Handy wird das Brett größer.
- Für Eltern öffnet bis KZ.6 die Verwaltung der Zugänge (hinter der Rechenfrage). Was noch nicht gebaut ist (Einstieg,
  Lektion, Spielen, Aufgaben), zeigt einen ruhigen Satz mit „Zurück“.

### Stand des Kindes

Schlüssel `sc-kinder` (je Zugang über `Zu.sk`):
`{v:1, einstieg:null|'ja'|'bisschen'|'nein', pruefung:null|{z, ergebnis?}, stufe:<Stufen-id>|null, fertig:{<lektion-id>:'JJJJ-MM-TT'}}`.
Die Ansicht liest ihn nur; die Abläufe (`kinder/lauf.js`, KZ.3 ff.) schreiben ihn.

### Stufen und Probedaten

`stufen()` lädt `kinder/stufen.js` (KL). Fehlt das Modul, gelten die Probedaten `PROBE` in derselben Form. Sobald KL auf main
liegt, gehört `kinder/stufen.js` in die Dateiliste von `sw.js`.

### Stimme

Die Stimme spielt nur vorab gesprochene Clips (`voice.js`); Sätze ohne Clip bleiben stumm, der Text steht immer da. Für
Kinderzugänge ist die Stimme an, solange nichts anderes gespeichert ist. Die Sätze der Kinderansicht brauchen eigene Clips.

## Browserprüfung

`tests/kz1-sicht.mjs` (Zugänge) und `tests/kz2-sicht.mjs` (Kinderansicht), Server auf Port 8983; nicht im Gate.
