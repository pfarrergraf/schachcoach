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
