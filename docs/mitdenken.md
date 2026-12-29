# Laut mitdenken – Teil App

Plan: `docs/vision-2500/PLAN.md`, Abschnitt 25. Schnittstelle zur Auswertung auf dem PC: TASKS.md, „Schnittstelle Laut
mitdenken“. Diese Datei beschreibt, wie die App sie umsetzt.

## Modul `mitdenken.js` (MA.1)

Rein: kein DOM, kein Speicher, kein Netz außer dem Abruf von `mitdenken.pub`. Läuft im Browser und in Node 22
(`globalThis.crypto`), darum kann der PC dasselbe Modul zum Öffnen nehmen.

| Funktion | Zweck |
|---|---|
| `packen(kopf, ton)` | Paket `SCM1`: `SCM1`, Kopflänge (uint32 LE), Kopf als JSON, Tonbytes. Prüft den Kopf. |
| `lesen(paket)` | `{kopf, ton}`; fremde, gekürzte oder ungültige Daten werfen einen klaren Fehler. |
| `pruefeKopf(kopf)` | Fehlerliste (leer = gültig): Felder und Arten nach der Schnittstelle, ganze ms, Zeiten innerhalb `dauer`, Züge zeitlich geordnet. |
| `verschluesseln(paket, pub)` | Datei `SCME1`: flüchtiger P-256-Schlüssel (65 Byte), IV (12 Byte), AES-256-GCM mit Tag. Schlüssel aus HKDF-SHA-256 über das ECDH-Geheimnis, Salz leer, Info `schachcoach-mitdenken-1`. Jede Datei bekommt neuen Schlüssel und IV. |
| `entschluesseln(datei, priv)` | Gegenstück für den PC und die Tests (privater Schlüssel als CryptoKey oder JWK). Falscher Schlüssel oder verändertes Byte: Fehler „Datei lässt sich nicht öffnen“, nie ein Teilergebnis. |
| `schluessel()` | Lädt `mitdenken.pub` (Base64, 65 Byte). Fehlt die Datei oder taugt sie nicht: `null`, dann ist die Funktion in der App ausgeblendet. |
| `uhr(t0)` | Zeitmarken, siehe unten. |
| `dateiname(datum)` | `mitdenken-JJJJMMTT-HHMM.scm` nach Ortszeit. |

### Zeitachse

Alle Zeiten im Kopf sind ms ab Beginn des Tons. `uhr(t0)` bekommt die Wanduhr (`performance.now()`) und rechnet um:

- **Pause** (vom Nutzer): Die Tonzeit steht still, der Ton enthält die Pause nicht. Was während der Pause geschieht,
  bekommt die Tonzeit des Pausenbeginns; Coach-Spannen schrumpfen entsprechend, leere fallen weg.
- **Lücke** (App im Hintergrund, Mikrofon weg, Anruf): liegt auf der Tonachse als `[von, bis]`. Der Ton läuft dort
  weiter, ist aber still oder unbrauchbar; die Auswertung soll dort nichts erwarten.
- **Züge:** je Zug `{ply, san, vor, t}`, `vor` = FEN vor dem Zug. Eine Rücknahme (ein Halbzug, den es schon gibt) ersetzt
  ihn und alle späteren; der Kopf beschreibt die gespielte Partie.
- **Ende:** `kopf(meta, t)` schließt offene Coach- und Lückenspannen bei `dauer`.

### Schlüssel

Der private Schlüssel liegt nur auf dem PC, nie im Repository. `mitdenken.pub` legt die Auswertung auf dem PC (Spur MP)
an. Die Tests erzeugen ihre Schlüssel selbst und bauen die Schnittstelle zusätzlich unabhängig mit `node:crypto` nach
(`tests/ma-mitdenken.test.mjs`).

## Modul `mitdenken-lauf.js` (MA.2): Mikrofon, Speicher, Anzeige

Alle Browserteile (`navigator`, `MediaRecorder`, `AudioContext`, `indexedDB`, `document`, Uhr) kommen als Parameter
herein; ohne Angabe gelten die echten. Die Tests (`tests/ma-aufnahme.test.mjs`) laufen damit in Node mit Fakes.

- **Angebot:** `knopf()` liefert den Knopf „Laut mitdenken“ nur, wenn `mitdenken.pub` taugt und der Zugang keine
  Altersgruppe hat (`darf`, `angeboten`). Im Kinderzugang wird der Schlüssel nicht einmal geladen; `kinder/` kennt das
  Modul nicht. Das Mikrofon wird erst beim Antippen angefragt.
- **Aufnahme:** `getUserMedia` mit einem Kanal und Echounterdrückung, `MediaRecorder` mit 24 kbit/s und dem ersten
  unterstützten Typ aus `MIMES` (WebM/Opus, Ogg/Opus, MP4). Im Kopf steht der Typ, den der Recorder wirklich nimmt.
  Der Ton läuft über einen `AudioContext` in einen eigenen Zielstrom; so bleibt es eine einzige Datei, auch wenn das
  Mikrofon wegfällt und neu angeschlossen wird. Der Kontext entsteht noch beim Antippen; läuft er danach nicht (oder gibt
  es keinen), wird direkt vom Mikrofon aufgenommen, und die Aufnahme endet mit dem Mikrofon, gesichert bis dort.
- **Speicher:** eigene Datenbank `sc-mitdenken`, Store `aufnahmen` (je Aufnahme `{id, beginn, art, mime, stand, dauer,
  stuecke, kopf, uebergeben}`) und Store `stuecke` (`[id, n]` → Bytes). Der Recorder liefert alle `SCHEIBE` = 3 s ein
  Stück; es wird sofort zusammen mit dem Kopf bis hier gesichert. Beim Weggehen (`visibilitychange`, `pagehide`) wird das
  laufende Stück angefordert. Nach einem Absturz fehlen also höchstens wenige Sekunden, und `stand` bleibt `laeuft`.
  `fertig` steht erst, wenn nach dem Stopp auch das letzte Stück gesichert ist.
- **Lücken:** App im Hintergrund, Mikrofon stumm (`mute`, etwa bei einem Anruf) oder weg (`ended`) öffnen eine Lücke auf
  der Tonachse; mehrere Gründe zugleich ergeben eine Spanne. Beim Zurückkommen ein Satz, wie lange es war, Wake Lock neu
  anfordern, weiter aufnehmen. In der Pause gibt es keine Meldung (der Ton steht ohnehin still).
  **Noch ungeprüft (MA.6):** Hält das Gerät im Hintergrund Mikrofon oder `AudioContext` an (iOS), ist der Ton dort kürzer
  als die Lücke auf der Uhr, und spätere Zeitmarken liegen um diese Spanne zu spät. Bis zur Browserprüfung darf die
  Auswertung nach einer Lücke nicht auf die genaue Lage der Zeitmarken bauen.
- **Speicher voll oder gesperrt:** einmal der Satz „Die Aufnahme lässt sich auf diesem Gerät gerade nicht sichern.“
- **Wach halten:** `navigator.wakeLock.request('screen')`, wo es das gibt; ohne läuft die Aufnahme trotzdem.
- **Zeichen:** `anzeige()` legt „Aufnahme läuft“ mit Dauer, Pause/Weiter und Stopp fest über den Kopf der Seite
  (`position:fixed`, Knöpfe 44 pt); das Brett behält seine Größe. Vorgelesen wird nur „läuft“/„pausiert“, nicht jede Sekunde. Meldungen erscheinen darunter und gehen nach acht Sekunden.
- **Freigabe verweigert** oder keine Aufnahme möglich: ein Satz, kein Zeichen, die Partie läuft ohne Aufnahme weiter.
- **Schnittstelle für MA.3:** `aufnahme({art, melde})` → `start()`, `pause()`, `weiter()`, `stopp()` (liefert den
  letzten Stand), `setze({seite, fen, ergebnis})`, `zug({ply, san, vor})`, `coach(an)`, `kopf`, `dauer`, `stand`.
