# Spur kz – Kinder: Zugang und Oberfläche

## Stand

- KZ.1 erledigt (bereit 1287503; Arbeit in 8666a10, Import in eigener Zeile danach). `zugang.js`: Zugänge mit eigenen Schlüsseln (`<alt>@<id>`), erster Zugang unverändert;
  ohne zweiten Zugang schreibt das Modul nichts. „Wer spielt?“ per Top-Level-Await vor allen anderen Modulen
  (kein Neuladen beim Start). Verwaltung in den Einstellungen (Anlegen, Ändern, Löschen mit Rückfrage), Hürde
  (Rechenfrage) beim Wechsel vom Kinderzugang zum ersten und für die Verwaltung aus einem Kinderzugang.
- Gate grün: `node --test tests/*.test.mjs` 1156/1156, `node tools/check.mjs` ohne Fehler (3 Hinweise wie auf main).
- Browser (tests/kz1-sicht.mjs, 390×800, hell und dunkel): 24/24 Prüfpunkte, darunter erster Stand bytegleich,
  getrennter Stand des Kindes, Hürde, Löschen räumt Schlüssel und Datenbanken.

## Annahmen (KZ.1)

- „Profil“ je Zugang = eigene, leere Datenbank `sc-profil@<id>`; das Profil vom PC (Link `#profil=`), der Plan (`#plan=`)
  und Lichess sind im Kinderzugang abgeschaltet (`erster()`-Prüfung in profil.js, plan.js, lichess.js).
- Export und Import je Zugang: der vorhandene Code unter Fortschritt gilt jetzt für den aktiven Zugang. Eigener Export
  für Eltern folgt mit KZ.6.
- Der erste Zugang heißt anfangs „Erwachsene“, lässt sich umbenennen und nie löschen. Wird der letzte weitere Zugang
  gelöscht, verschwindet auch die Liste `sc-zugaenge`: Start wie vor der Einführung.
- Der aktive Zugang lässt sich nicht löschen (vorher wechseln).
- Bis KZ.2 sieht ein Kinderzugang die normale App mit leerem Stand.
- `sc-engine` (Wahl der Engine) und die Caches bleiben gerätweit.
- `docs/kinder.md` kommt mit KZ.7.

## Abweichung von den Grenzen

- `tests/te.test.mjs` Zeile 159: Die Regex nagelte `localStorage.setItem('sc-kompetenz',…)` wörtlich fest; sie lässt jetzt
  auch `Zu.sk('sc-kompetenz')` zu. Nötig, weil der Schlüssel über zugang.js läuft; Absicht des Tests bleibt.

## Bekannte Grenzen

- Ein Link `#plan=…` oder `#profil=…`, geöffnet während ein Kinderzugang aktiv ist, bleibt ungenutzt in der Adresse stehen
  (wird still übergangen). Später: Adresse trotzdem bereinigen und auf den ersten Zugang verweisen.
- Nur Stockfish läuft in Workern; app-Module mit Speicher werden dort nicht geladen (sonst fiele zugang.js auf den ersten Zugang zurück).

## Nächster Schritt

KZ.2 Kinderansicht (siehe `next` im Beiblatt).
