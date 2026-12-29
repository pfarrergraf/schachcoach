# Spur kz – Kinder: Zugang und Oberfläche

## Stand

- KZ.1 erledigt (bereit 1287503; Arbeit in 8666a10, Import in eigener Zeile danach). `zugang.js`: Zugänge mit eigenen Schlüsseln (`<alt>@<id>`), erster Zugang unverändert;
  ohne zweiten Zugang schreibt das Modul nichts. „Wer spielt?“ per Top-Level-Await vor allen anderen Modulen
  (kein Neuladen beim Start). Verwaltung in den Einstellungen (Anlegen, Ändern, Löschen mit Rückfrage), Hürde
  (Rechenfrage) beim Wechsel vom Kinderzugang zum ersten und für die Verwaltung aus einem Kinderzugang.
- Gate grün: `node --test tests/*.test.mjs` 1156/1156, `node tools/check.mjs` ohne Fehler (3 Hinweise wie auf main).
- Browser (tests/kz1-sicht.mjs, 390×800, hell und dunkel): 24/24 Prüfpunkte, darunter erster Stand bytegleich,
  getrennter Stand des Kindes, Hürde, Löschen räumt Schlüssel und Datenbanken.

- KZ.2 erledigt (2b170c8 + Fix, nicht bereit: `ready` erst nach KZ.3). `kinder/ansicht.js` + `kinder/kinder.css`: Startseite für
  Kinderzugänge statt „Heute“ (über `PAGES.home`, damit jeder Weg nach „Heute“ dort landet; `tab()` unberührt), großer
  nächster Schritt, Weg, Spielen, Aufgaben, Für Eltern, immer „Nochmal hören“ und „Tempo“. Weg-Seite als Pfad ohne Zahlen.
  Eine offene Unterseite bleibt stehen, wenn „Heute“ neu gezeichnet wird (lernen(), Einstellungen). Zahnrad im Kinderzugang verborgen.
  Gate grün: 1174/1174, check ohne Fehler (3 Hinweise wie auf main).
- Browser (tests/kz2-sicht.mjs): 390×800 und 820×1180, je hell und dunkel, 15/15 Prüfpunkte (Tippflächen ≥ 56 px, Start ohne
  Scrollen, Nav und Zahnrad verborgen, Unterseite übersteht Neuzeichnen, Für Eltern hinter der Hürde, Erwachsene wie bisher).

## Annahmen (KZ.2)

- Einstellungen der Erwachsenen (Zahnrad) im Kinderzugang verborgen: dort stehen Repertoire und „Serie“; Ton bleibt über den
  Lautsprecher, Zugänge über „Für Eltern“ (Hürde).
- Container-Klasse `.kd` (nicht `.kz`: `.kz` gibt es schon in style.css, Kompetenzzeilen).
- Stimme im Kinderzugang an, solange im Zugang nichts gespeichert ist. Sätze ohne vorab gesprochenen Clip bleiben stumm
  (voice.js hat keinen Rückfall auf die Sprachausgabe des Browsers); der Text steht immer da. Siehe Frage kz-q1.
- Tempo: dieselben Stufen wie die App (1, 1,5, 2 → „normal“, „schneller“, „ganz schnell“); langsamer als 1 normalisiert vo() weg.
- Einstieg, Prüfung, Lektion, Spielen, Aufgaben zeigen bis KZ.3–5 einen ruhigen Satz mit „Zurück“; Für Eltern öffnet bis
  KZ.6 die Verwaltung der Zugänge (hinter der Rechenfrage).
- Stand des Kindes: Schlüssel `sc-kinder` je Zugang, Form in docs/kinder.md; die Ansicht liest nur.
- Stufen: `import('./stufen.js')` mit Rückfall auf Probedaten `PROBE` in der Form der Schnittstelle.
- docs/kinder.md jetzt schon angelegt (KZ.7 ergänzt).

## Annahmen (KZ.1)

- „Profil“ je Zugang = eigene, leere Datenbank `sc-profil@<id>`; das Profil vom PC (Link `#profil=`), der Plan (`#plan=`)
  und Lichess sind im Kinderzugang abgeschaltet (`erster()`-Prüfung in profil.js, plan.js, lichess.js).
- Export und Import je Zugang: der vorhandene Code unter Fortschritt gilt jetzt für den aktiven Zugang. Eigener Export
  für Eltern folgt mit KZ.6.
- Der erste Zugang heißt anfangs „Erwachsene“, lässt sich umbenennen und nie löschen. Wird der letzte weitere Zugang
  gelöscht, verschwindet auch die Liste `sc-zugaenge`: Start wie vor der Einführung.
- Der aktive Zugang lässt sich nicht löschen (vorher wechseln).
- `sc-engine` (Wahl der Engine) und die Caches bleiben gerätweit.

## Abweichung von den Grenzen

- `tests/te.test.mjs` Zeile 159: Die Regex nagelte `localStorage.setItem('sc-kompetenz',…)` wörtlich fest; sie lässt jetzt
  auch `Zu.sk('sc-kompetenz')` zu. Nötig, weil der Schlüssel über zugang.js läuft; Absicht des Tests bleibt.

## Bekannte Grenzen

- Ein Link `#plan=…` oder `#profil=…`, geöffnet während ein Kinderzugang aktiv ist, bleibt ungenutzt in der Adresse stehen
  (wird still übergangen). Später: Adresse trotzdem bereinigen und auf den ersten Zugang verweisen.
- Nur Stockfish läuft in Workern; app-Module mit Speicher werden dort nicht geladen (sonst fiele zugang.js auf den ersten Zugang zurück).

## Nächster Schritt

KZ.3 Einstieg und Prüfung (siehe `next` im Beiblatt).
