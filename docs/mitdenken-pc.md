# Laut mitdenken: Auswertung auf dem PC

Spur MP (TASKS.md), Schnittstelle zur App im Abschnitt „Schnittstelle Laut mitdenken“, Ziel in PLAN Abschnitt 25.
Werkzeug: `tools/mitdenken.py` (WSL2, nur mit `uv`). Alles läuft lokal.

## Wo was liegt

| Was | Ort | Ins Repository? |
| --- | --- | --- |
| privater Schlüssel | `~/.kai/schachcoach/mitdenken.key` (PKCS#8, PEM, Rechte 600) | nie (`*.key` ist ignoriert) |
| öffentlicher Schlüssel | `mitdenken.pub` im Repo-Wurzelordner (Base64 der 65 Byte, P-256 unkomprimiert) | ja, die App liest ihn |
| Ton, Abschrift, Befunde | `.cache/meine/denken/` | nie |

Der Ordner für Privates lässt sich mit `MITDENKEN_DIR` verlegen (Tests nehmen einen Zwischenordner). Er muss auf dem
Linux-Dateisystem liegen; auf `/mnt/c` gelten die Rechte 600 nicht, das Werkzeug warnt dann.

## Schlüsselpaar anlegen (einmal, macht der Integrator)

    uv run --no-project --with cryptography python tools/mitdenken.py schluessel

- Legt das Paar an und gibt nie den privaten Schlüssel aus.
- Ein vorhandener privater Schlüssel wird nie überschrieben. Fehlt nur `mitdenken.pub`, wird sie aus ihm neu
  abgeleitet; passt eine vorhandene `.pub` nicht zu ihm, bricht der Aufruf ab und ändert nichts.
- Ist der private Schlüssel für andere lesbar, wird er nicht benutzt (erst `chmod 600`).
- Geht der private Schlüssel verloren, sind alle damit verschlüsselten Aufnahmen unlesbar. Sicherung nur offline.

## Pakete holen

    uv run --no-project --with cryptography python tools/mitdenken.py holen [--ordner PFAD]

- Der Eingangsordner (dorthin legt das Handy die `.scm`-Dateien, z. B. ein synchronisierter Ordner) steht in
  `~/.kai/schachcoach/mitdenken.json` als `{"ordner": "…"}`; `--ordner` ersetzt ihn für einen Aufruf. Der Pfad gehört nie
  ins Repository.
- Gelesen wird jede `*.scm` direkt im Ordner (ohne Unterordner). SCME1 wird entschlüsselt wie in der Schnittstelle
  festgelegt; zusätzliche Daten (AAD) gibt es nicht. Danach wird der Klartext als SCM1 geprüft: Kennung, Kopflänge,
  Kopf-JSON mit `v:1`, `id`, `art`, `beginn` (ISO), `seite`, `fen`, `mime`, `dauer`, `zuege[{ply, san, vor, t}]`, `coach`
  und `luecken` als Paare `[von, bis]`, `ergebnis` freiwillig; Ton darf nicht leer sein. Zeiten (`dauer`, `t`, `coach`,
  `luecken`) dürfen Bruchteile von ms haben, `ply` ist ganzzahlig.
- Abgelegt wird je Paket ein Ordner `<Dateiname>-<8 Zeichen Hash>` im Unterordner `denken` des meine.py-Ordners
  (`MEINE_DIR` gilt auch hier) mit `kopf.json` und `ton.<endung>` (webm, ogg, m4a, aac, mp3, wav; sonst `bin`). Der
  Ordnername kommt nie aus dem entschlüsselten Kopf.
- `bekannt.json` dort führt den SHA-256 jeder abgelegten Quelldatei; bekannte Dateien werden übersprungen. Eingetragen wird
  erst, wenn Kopf und Ton geschrieben sind.
- Beschädigtes (falscher Schlüssel, Tag falsch, Kopf kaputt, zu kurz) wird mit Dateinamen und Grund gemeldet und nicht
  eingetragen, die übrigen Pakete werden trotzdem abgelegt. Rückgabe: 0 alles gut, 1 mindestens eine Datei beschädigt,
  2 Eingangsordner oder Schlüssel fehlt.
- Quelldateien werden nur gelesen, nie verändert oder gelöscht. Ausgegeben werden nur Dateinamen, keine Ordnerpfade.

## Abschreiben

    uv run --no-project --with chess python tools/mitdenken.py abschrift [--paket NAME] [--neu]

- Nimmt jedes abgelegte Paket ohne `abschrift.json` (`--neu`: alle, `--paket`: nur dieses). Der ASR-Schritt läuft als
  eigener Prozess im Venv `~/parakeet_uv/.venv` (faster-whisper; `MITDENKEN_ASR_PY` ändert das) und immer über
  `kai gpu run --klasse stapel --name mitdenken`; mit dem Prozess endet auch das Modell im Grafikspeicher. Nur schon
  vorhandene Modelle, offline (`HF_HUB_OFFLINE=1`).
- Modell: `Systran/faster-whisper-large-v3`, Deutsch, Zeit je Wort, `condition_on_previous_text=False`, Strahl 5.
- Vor dem Abschreiben werden die Zeiten in `coach` und `luecken` stummgeschaltet. Danach werden verworfen: Wörter, deren
  Mitte in diesen Zeiten liegt (±0,2 s), Wörter ohne Überlappung mit Sprache laut Silero-VAD (erfunden in Stille), Sätze
  mit Floskeln, die Whisper in Stille erfindet („Untertitel …“, „Danke fürs Zuschauen“), und Schleifen (dasselbe Wort
  immer wieder). Die Zahl der verworfenen Wörter je Grund steht in `verworfen`.
- Züge: Die Stellung zu einem Satz ist die auf dem Brett zu seinem Beginn (`vor` des ersten Zugs danach; nach dem letzten
  Zug dessen Folge). Eine Wortfolge wird nur richtiggestellt, wenn sie für die Seite am Zug genau einen legalen Zug
  benennt: Figur (König, Dame, Turm, Läufer, Springer/Pferd, Bauer), Feld gesprochen („eff drei“, „ha fünf“) oder
  geschrieben („f3“, „F3“), „schlägt/nimmt [auf]“, „nach“, Ausgangslinie („d nimmt e5“, „Springer b d2“), kurze/lange
  Rochade, Umwandlung, Kurzschrift („Sf3“, „Nf3“, „Lxe5“). Ausgabe deutsch (Sf3, Lxe5, O-O). Mehrdeutiges, Unmögliches,
  Gegnerzüge und bloße Beschreibungen („Läufer auf c4“) bleiben Wortlaut; ein Feld kurz nach einer Figur wird nie zum
  Bauernzug („Dame d drei“ bleibt).
- `abschrift.json` im Paketordner: `{v, modell, woerter:[{w, von, bis, p}], saetze:[{von, bis, wortlaut, text,
  zuege:[{wortlaut, san, uci, vor, von, bis}]}], verworfen}`, Zeiten in ms ab Tonbeginn. `wortlaut` ist immer das
  Gehörte (für wörtliche Zitate in MP.5), `text` dieselbe Stelle mit richtiggestellten Zügen. `roh.json` daneben ist die
  unbearbeitete Ausgabe des Modells.
- Ausgabe nur Paketname und Zahlen, nie Text aus dem Ton oder Pfade. Rückgabe 1, wenn der ASR-Schritt scheitert oder ein
  Paket keinen Ton hat.

### Modellvergleich (29.12.2026)

Drei erfundene Partien (Weiß, Weiß als webm/opus, Schwarz), je ~55 s, mit Qwen3-TTS VoiceDesign gesprochen: Spieler
und Coach mit verschiedenen Stimmen, je ein Coach-Satz, der selbst Züge nennt, 8–10 s Stille mit leisem Rauschen,
16 gesprochene eigene Züge, dazu unmögliche Züge („Dame h fünf“), Gegnerzüge und „Lange Rochade“, wenn sie nicht geht.
Gewertet mit derselben Nachbearbeitung wie oben. Rechenzeit ohne Laden, auf der RTX PRO 6000 (Parakeet auf der CPU,
weil NeMo im Venv auf dieser GPU mit „CUDA driver error“ abbricht).

| Modell | Züge richtig | Züge falsch | WER | als Stille/Floskel verworfen | übrig außerhalb der Sätze | Satzbeginn ± ms (Median) | Rechenzeit s (3 Aufnahmen) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **faster-whisper large-v3** | **14/16** | 0 | **6 %** | 0 | 1 | 280 | 5,8 |
| dasselbe mit Schach-Prompt | 12/16 | 0 | 7 % | 1 | 1 | 320 | 5,9 |
| whisper-large-v3-german (Transformers-Pipeline) | 2/16 | 0 | 73 % | 38 | 2 | 800 | 40,6 |
| whisper-large-v3-german (nach CTranslate2 gewandelt) | 13/16 | 0 | 14 % | 2 | 2 | 200 | 7,8 |
| CrisperWhisper (Transformers-Pipeline) | 4/11 | 0 | 57 % | 10 | 1 | 800 | 52,7 (bricht bei der dritten ab) |
| CrisperWhisper (CTranslate2) | – | – | – | – | – | – | läuft nicht (Tokenizer) |
| Parakeet TDT 0.6b v3 (NeMo, CPU) | 13/16 | 0 | 8 % | 0 | 0 | 160 | 4,7 |

„übrig außerhalb der Sätze“: behaltene Wörter, deren Mitte mehr als 0,3 s neben jedem gesprochenen Satz des Spielers
liegt. Bei den Transformers-Pipelines bleibt offen, ob die verworfenen Wörter erfunden oder nur falsch datiert sind
(Satzbeginn um 0,8 s daneben).

Gewählt: faster-whisper large-v3 (die meisten Züge, wenigste Fehler, schon im CTranslate2-Format); bei ihm musste
nichts als Stille verworfen werden, ein Wort blieb außerhalb der Sätze. Die zwei fehlenden Züge sind Hörfehler
(„d drei“ → „die 3“, „e drei“ → „Hier 2“). Parakeet hat die genaueren Wortzeiten und wäre die Wahl, falls die GPU
belegt ist.

## Zuordnen

    uv run --no-project --with chess python tools/mitdenken.py zuordnen [--paket NAME] [--neu] [--tiefe 14]

- Nimmt jedes Paket mit `abschrift.json`, aber ohne `arbeitsblatt.md` (`--neu`: alle, `--paket`: nur dieses).
- Eigene Züge sind die, deren `vor` die Seite `seite` am Zug hat (nicht `ply`). Die SAN im Kopf darf englisch (wie von
  der App) oder deutsch sein; ausgegeben wird deutsch.
- Jeder Satz gehört zum ersten eigenen Zug mit `t` größer als der Satzbeginn (streng: ein Satz, der genau mit dem Zug
  beginnt, gehört schon zum nächsten). Beginnt er vor dem Gegnerzug davor, ist er `waehrend_gegner` (in der Bedenkzeit
  des Gegners gesprochen). Sätze nach dem letzten eigenen Zug stehen unter `nachher` und werden nicht eingeordnet.
- Bedenkzeit = `t` des eigenen Zugs minus `t` des Zugs davor (beim ersten Zug ab Tonbeginn), ohne die Zeit in `luecken`.
- Stockfish wie bei `meine.py` (`SF=…` oder `~/sf19`), über python-chess, ein Thread, Hash 64, jede Suche nach
  `ucinewgame` (keine Reste früherer Stellungen), feste Tiefe (Standard 14;
  die Tiefe steht in `zuordnung.json`, damit MP.5 nachrechnen kann). Je eigenem Zug: die drei besten Züge (MultiPV 3),
  der Wert des gespielten Zugs (aus der Liste oder eigens mit nur diesem Zug gerechnet), Verlust in cp und in
  Prozentpunkten Gewinnchance (dieselbe Formel wie `meine.py`), Drohung des Gegners: sein bester Zug nach einem Nullzug
  mit dem Gewinn gegenüber dem besten eigenen Zug, `ernst` ab 10 Prozentpunkten. Im Schach kein Nullzug (`drohung`
  null). Matt und Patt werden ohne Engine bewertet; in einer schon beendeten Stellung fehlt der Engine-Befund.
- `zuordnung.json` im Paketordner: `{v, id, art, beginn, seite, ergebnis, tiefe, stellen:[{nr, ply, zugnr, fen, zug,
  uci, t, bedenkzeit, gegner_t, beste:[{san, uci, cp}], cp_zug, verlust_cp, verlust, drohung:{san, uci, cp, gewinn,
  ernst}|null, saetze:[{id, von, bis, wortlaut, text, zuege, waehrend_gegner}]}], nachher:[…]}`; cp aus Sicht des
  Spielers (auch `drohung.cp`: Wert nach dem Drohzug), Satz-IDs `s1, s2, …` in der Reihenfolge der Abschrift. MP.5
  prüft gegen diese Datei, nicht gegen das Blatt.
- `arbeitsblatt.md` daneben: Anweisung für Claude, die sechs Ursachen, das Antwortformat und je Stelle mit Gesagtem
  Stellung, Zug, Bedenkzeit, Engine-Befund und die Sätze mit ID, Zeit, Wortlaut (und „gelesen“, wenn Züge
  richtiggestellt wurden). Stille Züge mit Verlust ab 10 Prozentpunkten stehen unter „Ohne Gesagtes – nicht einordnen“.
- Antwortformat (nur JSON): `{v:1, paket, stellen:[{nr, zug, ursachen:[{art, satz, zitat}], besser, satz}]}`. `art` ist
  eine der Ursachen der Schnittstelle, `satz` in einer Ursache die Satz-ID, `zitat` eine zusammenhängende Wortfolge aus
  dem Wortlaut dieses Satzes, höchstens zwei Ursachen je Stelle, `ursachen` leer, wenn das Gesagte nichts erkennen
  lässt; `besser` ein Engine-Zug oder null; `satz` auf Stellenebene ein kurzer Satz an den Spieler.
- Ausgabe nur Paketname und Zahlen. Ein Paket, das sich nicht zuordnen lässt (z. B. ein Zug im Kopf, der in seiner
  Stellung nicht geht), wird mit Namen und Fehlerart gemeldet, die übrigen laufen weiter; Rückgabe dann 1. Drei Probepakete mit je fünf eigenen Zügen brauchten zusammen 7 s (Tiefe 14).

## Prüfen

    uv run --no-project --with chess python tools/mitdenken.py pruefen [ANTWORT.json …] [--paket NAME] [--neu]

- Mit Datei: das Paket steht im Feld `paket` der Antwort; die Datei wird als `antwort.json` ins Paket kopiert. Ohne Datei:
  jedes Paket mit `antwort.json`, aber ohne `pruefung.json` oder mit einer Antwort, die nach der letzten Prüfung
  geändert wurde (`--neu`: alle). Eine Antwort mit Feldern falschen Typs wird zurückgewiesen, die übrigen Pakete laufen weiter. Ein Codezaun (```` ```json … ``` ````) um das
  JSON wird abgestreift, sonst muss die Datei reines JSON sein.
- Geprüft wird gegen `zuordnung.json`, nicht gegen das Blatt, und ohne neue Engine-Suche (die Werte stehen dort). Die
  Antwort wird als Ganzes angenommen oder zurückgewiesen; die Gründe stehen je Stelle in `pruefung.json`
  (`{v, angenommen, gruende:[{nr, grund}]}`). Eine Zurückweisung lässt ein früher angenommenes `angenommen.json` stehen.
- Regeln:
  - `v` ist 1, `paket` ist der Ordnername.
  - Jede Stelle mit Gesagtem genau einmal; eine Stelle ohne Sätze (still) oder eine unbekannte `nr` wird zurückgewiesen –
    Schweigen heißt „nichts gesagt“. Sätze unter `nachher` gehören zu keiner Stelle.
  - `zug` ist der gespielte Zug (verglichen als Zug, nicht als Text; `+`/`#` und englische Kurzschrift stören hier nicht).
  - Höchstens zwei Ursachen, keine doppelt, jede aus der Liste der Schnittstelle; `satz` ist eine Satz-ID dieser Stelle;
    `zitat` steht im `wortlaut` dieses Satzes – nach Leerraum-Angleichung (und Unicode-NFC) Zeichen für Zeichen, an
    Wortgrenzen (kein Wortbruchstück), nicht leer. Ein Zitat nur aus der richtiggestellten Fassung („gelesen“) zählt nicht.
  - `besser` ist null oder einer der drei besten Engine-Züge, nicht der gespielte, mit höherem Wert als der gespielte. In
    einer beendeten Stellung (kein Engine-Befund) muss `besser` null sein; die Engine-Regeln entfallen dort.
  - Engine-Regeln: `nicht_getraut` nur mit `besser`; `richtig_gedacht` nicht bei Verlust ab 10 Prozentpunkten;
    `nicht_gesehen` nur bei ernster Drohung des Gegners oder Verlust ab 10.
  - Züge im Stellen-`satz`: geprüft werden eindeutige Zugmarken (Figurbuchstabe, Schlag wie `exd5`, Rochade); ein bloßes
    Feld wie „e5“ kann auch ein Feld meinen und bleibt ungeprüft. Jede Marke muss in der Stellung gehen oder nach einem
    Nullzug (ein Zug des Gegners, so die Drohung im Blatt); englische Figurbuchstaben (N, B, R, Q) werden zurückgewiesen.
    Zitate werden nicht auf Züge geprüft: sie sind der Wortlaut des Spielers.
- Angenommen: `angenommen.json` im Paket (`{v, paket, tag, stellen:[{nr, fen, zug, besser, verlust, ursachen, satz}]}`,
  Züge deutsch, `tag` aus `beginn`).
- Danach wird alles Angenommene zu `denken.json` in der Ablage zusammengefasst: `{v:1, partien, ursachen:[{art, n, satz}],
  stellen:[{fen, zug, besser, ursache, gesagt, satz, tag}]}`. `n` zählt Stellen je Ursache; unter `ursachen` steht eine
  Ursache erst ab drei Belegen, mit festem Satz an den Spieler. `stellen` sind die Stellen mit mindestens einer Ursache
  (`ursache` und `gesagt` aus der ersten), nach Tag, höchstens die neuesten 60.
- Ins Profil: `meine.py profil` legt `denken.json` bei jedem Neubau als Feld `denken` ins Profil; liegt schon ein
  `profil.json`, legt `pruefen` es sofort hinein (`meine.denken_ins_profil`), ohne das Profil neu zu bauen.
- Ausgabe nur Paketname, Zahlen und Gründe ohne Inhalt aus dem Ton. Rückgabe 1, wenn eine Antwort zurückgewiesen wurde.

## Ganzer Weg (alles)

    uv run --no-project --with cryptography --with chess python tools/mitdenken.py alles [--ordner PFAD] [--tiefe 14]

- Ruft `holen`, `abschrift` und `zuordnen` nacheinander auf, jeweils nur für Neues, und endet mit der Dauer je Stufe
  (`alles: holen 0.1 s, abschrift 12.6 s, zuordnen 3.8 s.`). Danach liegen die Arbeitsblätter bereit.
- Fehlt Eingangsordner oder Schlüssel (`holen` gibt 2), endet der Aufruf sofort mit 2. Sonst laufen alle Stufen für das,
  was geht: ein beschädigtes Paket oder ein Paket ohne Ton hält die übrigen nicht auf; Rückgabe dann 1.
- `pruefen` bleibt ein eigener Schritt, weil die Antwort zum Arbeitsblatt erst von Claude kommt:
  Arbeitsblatt geben → Antwort als `antwort.json` ins Paket (oder als Datei an `pruefen`) → `pruefen`; zurückgewiesen →
  Gründe aus der Ausgabe zurückgeben, Antwort ändern, `pruefen` erneut (die geänderte Antwort wird von selbst neu geprüft).

### Durchlauf mit erfundenen Partien (29.12.2026)

Die drei Testaufnahmen aus dem Modellvergleich (zwei Partien mit Weiß, eine mit Schwarz; 54 s, 58 s und 54 s Ton, als
SCME1-Paket mit Testschlüssel verschlüsselt) in einer leeren Ablage, vom Paket bis zum Profil:

| Stufe | Dauer | Ergebnis |
| --- | --- | --- |
| holen | 0,1 s | 3 Pakete entschlüsselt und abgelegt |
| abschrift | 12,6 s | mit Warten auf `kai`, Laden des Modells und Entladen (reine Rechenzeit laut Vergleich 5,8 s); 23 Sätze, ein Coach-Wort verworfen |
| zuordnen | 3,8 s | Stockfish Tiefe 14, ein Thread; 15 eigene Züge, alle mit Gesagtem, ein Satz nach dem letzten Zug |
| `alles` gesamt | 16,7 s | etwa ein Zehntel der Tonlänge (166 s) |
| pruefen | 0,3–0,4 s | je Durchgang, alle drei Pakete |

- **Züge in der Abschrift:** 14 von 16 gesprochenen eigenen Zügen erkannt und richtig in Kurzschrift gestellt, keiner
  falsch (Fehlerquote 12,5 % nicht erkannt, 0 % falsch). Beide fehlenden sind Hörfehler des Modells („d drei“ → „die 3“,
  „e drei“ → „Hier 2“), keine Fehler der Richtigstellung; der Wortlaut bleibt dort stehen. Unmögliche Züge („Dame h fünf“),
  Gegnerzüge und „lange Rochade“, wo sie nicht geht, wurden nicht als eigene Züge gelesen.
- **Einordnung:** Antworten zu allen drei Blättern im Antwortformat, Zitate wörtlich aus dem Wortlaut. Im ersten Durchgang
  wurden zwei Antworten zurückgewiesen, beide zu Recht nach den Regeln: ein `nicht_gesehen` an einer Stelle ohne Drohung
  und ohne Verlust, und ein Stellen-`satz` mit „Dh5“, das in der Stellung nicht geht – auch wenn der Satz gerade sagt, dass
  es nicht geht. Unmögliche Züge im `satz` also umschreiben („die Dame kam nicht nach vorn“). Nach der Änderung nahm der
  zweite Durchgang beide an, ohne `--neu`.
- **Profil:** `denken.json` mit 3 Partien, 11 eingeordneten Stellen und einem Muster (`richtig_gedacht`, 9 Belege);
  `ohne_plan` mit 2 Belegen blieb unter der Schwelle von drei. Mit einem vorhandenen `profil.json` (hier ein Platzhalter, nicht von `meine.py profil` gebaut) legte `pruefen` das Feld
  `denken` sofort hinein. Ein zweiter Aufruf von `alles` fand nichts Neues (alle Stufen 0,0–0,1 s).
- Offen: die Gegenprobe mit einem echten Paket aus der App (Spur MA).
