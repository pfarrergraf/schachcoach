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

## Einbau (MA.3): Partie, Coach-Partie, Sparring

- **Schalter** „Laut mitdenken“, gemerkt je Profil (`localStorage`, Schlüssel `Zu.sk('sc-mitdenken-an')`), ohne Wahl aus.
  Er steht auf der Seite „Partie“ vor „Neue Partie“, auf der Eröffnungsseite unter „Mit dem Coach spielen“ und im
  Sparring-Menü bei den Einstellungen. Ohne `mitdenken.pub` oder im Kinderzugang ist er versteckt; `vorab()` lädt den
  Schlüssel einmal beim Start der App, damit beim Antippen ohne Warten entschieden wird.
- **Eine Aufnahme je Partie bzw. Runde** (`art` `spiel`, `coach`, `sparring`). „Noch eine Runde“, die nächste Variante
  einer Falle oder ein neues Sparring beginnen eine neue Aufnahme; in einer gemeinsamen ersetzte der Halbzug der neuen
  Runde die Zeitmarken der alten.
- **Start im Antippen:** `an({art, seite, fen}, opt)` ruft das Mikrofon noch im Klick auf (Partie: in `game()` vor dem
  ersten `await`; Coach-Partie und Sparring: Vorstart in app.js ohne Seite, die Runde übernimmt ihn mit Seite und
  Stellung). Der erste Zug wartet, bis die Freigabe entschieden ist; Züge davor stehen bei `t = 0`. Verweigert: ein Satz,
  die Partie läuft ohne Aufnahme; ein verweigerter Vorstart wird von der Runde übernommen (kein zweites Fragen). Einladung
  und Meldungen eines Vorstarts erscheinen erst nach dem Kopf der Runde. Abgebrochen, während die Freigabe offen ist: es
  bleibt keine Aufnahme liegen.
- **Einladung** einmal nach dem Start der Aufnahme: „Sag, was der Gegner will, welche Züge du siehst und warum du dich
  entscheidest.“ Danach keine Rückmeldung zum Gesagten.
- **Züge:** `ply` = Halbzug der Partie aus der FEN vor dem Zug (`1. e4` = 1, `1… e5` = 2), in allen drei Arten gleich, auch
  wenn die Aufnahme bei einer späteren Stellung beginnt (Kopf `fen`). Eigener Zug: gleich nach der Eingabe, vor Analyse und
  Rückfragen. Es zählt der **eingegebene** Zug; ein zweiter Versuch am selben Halbzug (Coach-Partie „noch einmal“,
  Rücknahme) ersetzt ihn. Im Sparring (nach einem falschen Zug der Repertoirezug) und in der Coach-Partie (Wahl, Abwägung,
  „zeigen“) kann danach ein anderer Zug auf dem Brett stehen als der eingegebene: `vor` des nächsten Zugs ist dann die
  maßgebliche Stellung. Vorführungen (Folgen, Fallen zeigen, Vertiefen) und „Selbst spielen“ sind keine Züge der Partie.
- **Coach spricht:** `voice.js` meldet über `opt.spricht(an)` Beginn und Ende jedes Clips, auch beim Abbruch über `hush()`;
  app.js leitet das an `coach(an)` der laufenden Aufnahme. Zwischen den Clips eines Satzes entstehen kurze Pausen, also
  mehrere Spannen.
- **Ende:** Partie und Ernstfall mit Uhr mit Ergebnis wie PGN (`1-0`, `0-1`, `1/2-1/2`; Aufgeben und Zeit verlieren). Coach-Partie und Sparring enden ohne
  `ergebnis`. Jeder Wechsel der Ansicht (`tab()`, `start()`) beendet eine laufende Aufnahme; fehlt `ergebnis` bei einer
  Partie, wurde sie abgebrochen.

## Liste der Aufnahmen (MA.4): unter „Fortschritt“ (Reiter `me`) und nach der Partie

- **Wo:** `app.js` malt auf „Fortschritt“ einen leeren Platz `#mdich`, `Md.zeige(el)` füllt ihn (auch nach `vorab`, wenn der Schlüssel
  später kommt). Nach `game` und `ernstGame` hängt `Md.nachher(r, #talk)` die eben beendete Aufnahme an (`r` = Ergebnis von `Md.aus`).
  Coach-Partie und Sparring zeigen ihre Aufnahmen nur unter „Fortschritt“. Im Kinderzugang bleibt der Platz leer.
- **Zeile:** Art („Partie“, „Coach-Partie“, „Sparring“) und Beginn, Dauer, Größe (Summe der Stücke, im Satz als `bytes` mitgezählt),
  Übergabestand; „unterbrochen“, wenn der Satz nie fertig gestoppt wurde (Absturz, teilbar), „ohne Ton“ bei null Stücken (nur
  löschen). Die laufende Aufnahme hat keine Knöpfe.
- **Anhören:** alle Stücke als ein `Blob` mit dem MIME aus dem Kopf, `<audio controls>` in der Zeile; die URL wird beim Neumalen frei.
- **Löschen:** das erste Antippen fragt („Wirklich löschen?“, 5 s), das zweite löscht Satz und Stücke.
- **An den PC geben:** `M.packen(kopf, ton)` → `M.verschluesseln(paket, mitdenken.pub)`, Datei `M.dateiname(beginn)` als
  `application/octet-stream`. Mit `navigator.canShare({files})` über das Teilen-Menü, sonst (oder bei einem Fehler außer Abbrechen)
  als Download. Danach `uebergeben: true` im Satz; Abbrechen ändert nichts. Gelöscht wird nur von Hand.
- **Speicherbedarf:** Summe aller Aufnahmen, dazu `navigator.storage.estimate()` (Quote minus Belegung), wenn vorhanden.
- **Teilen-Menü:** Chromium auf Linux hat kein `navigator.canShare`, dort greift der Download (MA.6 geprüft). Ob Chrome auf
  Android eine `.scm`-Datei im Teilen-Menü annimmt, ist auf dem Gerät offen; scheitert es, greift ebenfalls der Download.

## Rückweg (MA.5): Feld `denken` aus dem Profil

Das Profil vom PC (`tools/meine.py`) bringt das Feld `denken` mit (Format: TASKS.md, „Schnittstelle Laut mitdenken“). `profil.js`
lässt es unverändert durch; fehlt es, ändert sich nichts. Rein in `mitdenken.js`:

- `denken(profil)`: prüft und bereinigt (Fassung 1, unbekannte Ursache oder leere Stellung fällt weg; fehlt `ursachen`, wird aus
  den Stellen gezählt), sonst `null`. `zug` und `besser` kommen vom PC in deutscher Kurzschrift (`Sf3`, `e8=D`); `sanVon(fen, zug)`
  macht daraus englische SAN wie in chess.js (auch aus UCI), ein unmöglicher Zug lässt die Stelle wegfallen bzw. `besser` leer.
  `stelle(d, fen)` vergleicht ohne Zugzähler.
- `URSACHEN`: je Ursache Name, ein fester Satz, die passende Übung und ihr Auftrag. `nicht_gesehen` → Drohung sehen,
  `falsch_gerechnet` und `nicht_getraut` → Rechnen, `falsch_bewertet` → Bewerten, `ohne_plan` → Plan; `richtig_gedacht` speist nichts. `art` (`drohung` bzw. `stellung`) gibt der Fehlerkarte die Kompetenz
  „Drohungen“ bzw. „Pläne“; Rechnen und Bewerten haben keine Fehlerart und zählen wie andere Fehlerkarten.
- `gedacht(s)`: „Das hast du gedacht: „…““; ohne Gesagtes „Zu dieser Stelle ist nichts gesagt.“ (Schweigen heißt nie „nicht gesehen“).
  `ursacheSatz(s)`: der Satz vom PC, sonst der feste.
- `ursachenHtml(d)`: Abschnitt „Beim lauten Denken“ unter „Fortschritt“, häufigste Ursachen mit Anteil, je Übung ein Knopf `data-dk`.

Haken in `app.js`: Bei der Fehlstellung (`mistake`) mit passender Stelle (gleicher Zug) lautet der Auftrag nach der Ursache, am Ende
stehen das Gedachte, die Ursache und der bessere Zug als Pfeil auf der Stellung vor dem Fehler (`gedachtZeig`); im Partieblick
(`urteil`) dasselbe nach der Erklärung. `profilKarten` legt jede Stelle mit Ursache als Fehlerkarte an; der Knopf unter „Fortschritt“
startet `tue(['denken', übung])` mit den Stellen dieser Übung der Reihe nach. Tests: `tests/ma-rueckweg.test.mjs`.

## Browserprüfung (MA.6)

`tests/ma6-sicht.mjs` (nicht im Gate; Server `python3 -m http.server 8986 --bind 127.0.0.1`, dann `node tests/ma6-sicht.mjs`).
Chromium (headless shell 1255) mit `--use-fake-device-for-media-stream --use-fake-ui-for-media-stream`, 390×800, hell und dunkel,
Service Worker gesperrt. Der Testschlüssel entsteht im Skript; `mitdenken.pub` kommt nur über `page.route`, nie als Datei.
Bilder unter `/tmp/ma6-<light|dark>-*.png`. Stand 29.12.2026: 68 Prüfungen grün, zweimal hintereinander.

- **Partie mit Aufnahme:** Schalter vor dem Start sichtbar und gemerkt; nach „Weiß“ steht „Aufnahme läuft 0:06“ mit Pause und Stopp
  im Kopf an Stelle des Titels, das Brett bleibt 390 px breit und frei. Die Einladung steht einmal in der Coach-Zeile.
- **Pause:** „Aufnahme pausiert“, die Uhr steht; „Weiter“ nimmt wieder auf.
- **Hintergrund** (visibilitychange, 3 s): „Die App war 3 Sekunden im Hintergrund. …“ in der Coach-Zeile, im Kopf eine Lücke von
  etwa 3200 ms.
- **Ende** (Aufgeben): Zeichen weg, unter dem Verlauf die Aufnahme mit Anhören, An den PC geben, Löschen und dem Hinweis auf „Fortschritt“.
- **Liste unter „Fortschritt“:** Datum, Dauer, Größe, Übergabestand, Speicherbedarf mit freiem Platz. Anhören lädt den Ton.
- **Übergabe:** Download `mitdenken-JJJJMMTT-HHMM.scm`, danach „an den PC gegeben“. Die Datei beginnt mit `SCME1` und öffnet mit dem
  Testschlüssel (`M.entschluesseln` + `M.lesen`): Art spiel, Seite w, Zeitmarken je Halbzug der Reihe nach, Ergebnis 0-1, Opus in
  WebM (Ton beginnt mit `1a 45 df a3`), etwa 3 kB je Sekunde. Ein fremder Schlüssel scheitert mit „Datei lässt sich nicht öffnen“.
- **Beim lauten Denken** (Probeprofil wie `tests/ma-rueckweg.test.mjs`): Ursachen mit Anteil und Satz, vier Übungsknöpfe; „Drohung
  sehen“ startet die Fehlstellung mit dem Auftrag nach der Ursache.

Befunde und Folgen:

- **Behoben:** Meldungen der laufenden Aufnahme (Hintergrund, Mikrofon) lagen als Tafel acht Sekunden über den obersten zwei Reihen
  des Brettes. In Partie, Coach-Partie und Sparring gehen sie jetzt in die Coach-Zeile (`an()` → `melde`); die Tafel bleibt nur
  für den freistehenden `knopf()`. Test in `tests/ma-einbau.test.mjs`.
- **Behoben:** Der Hinweis nach der Partie nannte „Ich“, der Reiter heißt „Fortschritt“.
- **Offen, klein:** Ton aus `MediaRecorder` (WebM) hat keine Gesamtdauer; der Spieler beim Anhören zeigt sie erst nach dem
  Durchlaufen, Springen geht vorher nicht. Für den PC (ffmpeg, Whisper) ohne Folge.
- **Im kopflosen Browser nicht prüfbar:** `coach` bleibt leer, weil ohne Stimme kein Clip läuft (der Haken in `voice.js` ist im
  Unit-Test geprüft); Wake Lock und echtes Abziehen des Mikrofons nur auf dem Gerät.
