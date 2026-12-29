# Kompetenzmodell, Diagnose, Transfer

Drei reine Module zu `docs/vision-2500/PLAN.md`, Abschnitte 2 bis 5: `kompetenz.js`, `diagnose.js`, `transfer.js`.
Kein DOM, kein `localStorage`, keine IndexedDB, keine Abhängigkeiten. Zeit (`jetzt`) und Zufall (`rng`) kommen als
Parameter. Kein Modul verändert seine Eingaben; wer schreibt, bekommt ein neues Objekt zurück. Den Speicher, die
Oberfläche und die Stimme baut die Spur TE ein; was sie dafür braucht, steht unter „Einhängepunkte“.

Tests: `tests/kompetenz.test.mjs`, `tests/diagnose.test.mjs`, `tests/transfer.test.mjs`.

## Formate

Alle Zeiten in Millisekunden (`t`, `at`, `start`, `ms`), Uhren und Bedenkzeiten in Sekunden (`rest`, `dauer`, `ck`,
`t0`, `inc`), Bewertungen in Centipawns aus eigener Sicht (`vor`, `nach`).

### Gespeichertes Modell `sc-kompetenz`, Version 1

```js
{v:1,
 kuren:{<komp>:{start, sp, basis:{fehler, zuege, partien}, status}},
 pruef:[<Prüfeintrag>],
 gezogen:[<Paar-id>],
 ziehung:{<komp>:ms},          // optional
 offen:{<komp>:{t, paare:[<Paar>], antworten:[{id, urteil, strafe, ms}]}}}   // optional
```

- `v`: Version, `V` in `kompetenz.js`. `ladeModell(x)` liefert bei falscher Version oder fehlenden Feldern
  `neuesModell()`. Eine Version 2 braucht deshalb eine Migration in `ladeModell`, sonst gehen Kuren verloren.
- `kuren[komp].start`: Kurbeginn. `sp`: Bedenkzeitklasse, in der gemessen wird (Hauptklasse beim Start).
  `basis`: Ausgangswert, beim Start einmal festgehalten und nie neu berechnet. `status`: siehe „Status einer Schwäche“.
- `pruef`: abgeschlossene Prüfungen. `gezogen`: Kennungen aller je gezogenen Prüfpaare, auch abgebrochener.
- `offen[komp]`: angefangene Prüfung (B1). `ziehe` legt sie mit den gezogenen Paaren an, `mitAntwort` hält jede Antwort
  fest (je Paar die letzte), `mitPruefung` löscht sie. Solange sie steht, liefert `ziehe` sie mit `fort:true` zurück,
  statt neu zu ziehen; die Paare liegen vollständig im Modell, damit ein geändertes `pruef.json` sie nicht verliert.
- `ziehung[komp]`: Zeitpunkt des letzten Ziehens. Zählt für die 7-Tage-Sperre wie eine abgeschlossene Prüfung,
  damit Abbrechen und neu Ziehen nicht neue Paare liefert. Fehlt das Feld (älteres Modell), gilt nur `pruef`.

### Prüfeintrag

```js
{komp, t, klassen:{sicher:[richtig, n], fehler:[richtig, n]}, richtig, n, bestanden, ms}
```

`werte()` liefert zusätzlich `einzeln:[{id, urteil, antwort, richtig, ms}]` für die Anzeige; `mitPruefung()` speichert
ohne `einzeln`. `ms` ist die mittlere Antwortzeit oder `null`. `pruefung()` in `kompetenz.js` liest nur `komp`, `t`,
`klassen` und `bestanden`.

### Prüfpaar (`pruef.json`, Paarformat)

```js
[id, partie, fen, zug, urteil, strafe]   // urteil: 'sicher' | 'fehler'; strafe: SAN, nur bei 'fehler'
```

`paar()` macht daraus ein Objekt. Beim Vergleich des bestrafenden Zugs werden `+ # ! ?` und Leerzeichen entfernt.
Ein Paar `fehler` ohne `strafe` wird nie gezogen. `pruef.json` und `kontrast.json` aus PW.3 (`tools/kontrast.mjs`) haben
genau dieses Format unter `paare` (dazu `v`, `quelle`; `pruef.json` zusätzlich `aufgaben`, von der App nicht gelesen).
Beide lädt `app.js` erst bei Bedarf (`ladePaare`), keine steht in `sw.js`.

### Antwort (Übungskanal, eingebaut mit TE.1, Stand `lernen.js` Version 2)

```js
{t, k:'a', id, y, o, s, h?, f?, kp?, art?, e?, u?}
```

`id`: Kartenkennung, `y`: Kartenart (`lernen.js`), `o`: 1 richtig, `s`: Sekunden, `h`: 1 = mit Tipp, `f`: Zahl der
Fehlversuche, `kp`: Kompetenz (hat Vorrang, aus `kompetenzKarte` samt Aufgabenthemen, darum kein `th`), `art`:
Fehlerart einer Fehlerkarte, `e`: 1 = erste Begegnung mit der Karte. Felder mit 0 entfallen. Nur Antworten tragen
`id`; Lektionen (`k:'l'`) tragen `s` und `kp` für die Minuten je Kompetenz (`minutenJeKompetenz`), aber keine `id`.
Einträge aus Version 1 (`{t,k,y,o,s,u?}`) bleiben stehen und zählen im Übungskanal nicht.

Das Protokoll ist auf `P.logMax` Einträge gekürzt. Deshalb bekommt `uebung()` nur `ersteAntworten(stand)` (Einträge mit
`e`), sonst gälte eine Wiederholung als erste Begegnung, sobald die erste aus dem Protokoll gefallen ist. Erste Begegnung
heißt: Übungskarten (`taktik`, `sicher`) stehen weder in `g` noch in `karten`, alle anderen Karten haben noch keinen
Zeitplan (`n` ist 0). Eine gelernte Lektion, die Migration und jede frühere Antwort setzen `n`; die erste Abfrage einer
Zugkarte nach ihrer Lektion misst also das Behalten und zählt nicht.

### Fehlereintrag und Partie (Bestand, Datenvertrag aus PLAN.md, Abschnitt 1)

- Fehler (`sc-partien`, Speicher `e`): `fen, san, id, at, sp, vor, nach, art, ph, lg, zug, rk`, mit Uhr `rest`, ab dem
  zweiten eigenen Zug `dauer`. Neu aus der Diagnose: `ur` (Hypothese), `us` (Selbstauskunft).
- Partie (Speicher `g`): `id, at, sp, v, mv, me, win, st, t0, inc, ck`. Gelesen werden zusätzlich, sobald vorhanden:
  `zn` (Zahl eigener Züge, TE.2, hat Vorrang vor `mv`), `ungenau` (genähert, TE.2), `mx` (höchster Vorteil in cp, für
  `verspielt`), `fa` (gefundene Fehler je Art, `{<art>: n}` ohne `gut`, TE.2), `n` (Zahl gefundener Fehler; fehlt, solange
  die Partie nicht ausgewertet ist). `pruefe()` liefert `zn` und `fa`, `eine()` speichert sie. Ältere ausgewertete
  Partien (`n` gesetzt, kein `zn`) nähert `zaehlung()` beim Lesen: `zn` aus `mv` und `me`, `fa` aus dem Fehlervorrat,
  dazu `ungenau:true`; der Vorrat speichert jede Stellung nur einmal. `alle()` liefert `v, n, mx, zn, fa, ungenau`.
  Unausgewertete Partien (ohne `n`) gehören nicht in `partie()`, sonst zählen ihre Züge ohne Fehler.

### Planschritt (Ergebnis von `empfehlung`, KM.5)

```js
{id:'k|<komp>|<form>', t, d, x:[aktion, komp], sek, komp, form, status}     // form: 'A' … 'E'
{id:'k|<komp>|regel',  t, d, x:['regel', <regel-id>], sek:30, komp, form:'regel', status}
```

Das Format ist das von `schritte` in `plane()` (`lernen.js`). Kein `art` und kein `typ`: `plane()` setzt `typ:'plan'`,
und `plan` zählt im Übungskanal nie als Antwort (`KARTE_OHNE`). Die Regel steht vor den Formen ihrer Kompetenz.
Aktion je Form (`AKTION`): A `fehler`, B `antwort`, C `urteil`, D `kontrast`, E `coach`.

### Weitere Ergebnisse

- `stand(modell, daten)` → `{v, t, quelle:'profil'|'browser', komp:{<id>:{id, name, uebung, partie, pruefung, genug, status}}}`;
  unter der Mindestmenge trägt der Kanal `text:'zu wenig Daten'`.
- `rang(stand, modell)` → `{liste, ohne, fokus, laufend, neu}`.
- `diagnose(e, g)` → `{ur, grund, hypothesen:[{id, grund}]}`; `zaehle(fehler, partien)` → `{n, ursachen, kompetenzen, rang}`.
- `status(modell, komp, daten)` → `{komp, status, vorher, basis, seit, vergleich, sitzt, bestanden, fehlen, letzte?}`.
- `aktualisiere(modell, daten)` → `{modell, wechsel:[{komp, von, nach}]}`.

## Regeln

### Kompetenzen und Zuordnung

- Zehn Kompetenzen (`KOMPETENZEN`) mit Voraussetzungen. `rechnen` ist erst in Stufe 2 messbar: kein Partiekanal, keine Kur.
- Fehlerart → Kompetenz (`ART_KOMPETENZ`), dazu Phase → Kompetenz (`PHASE_KOMPETENZ`: `auf` → `eroeffnung`, `end` →
  `endspiel`). Ein Fehler kann mehrere Kompetenzen speisen. `stellung` zählt zu `plan` nur im Mittelspiel. Dazu
  `verwerten` (aus Gewinnstellung unter 100 cp) und `zeit` (Ursache `zeitnot`/`vorschnell`, sonst nach der Uhr).
- Kartenart → Kompetenz (`KARTE_KOMPETENZ`); `lektion` und `plan` zählen nicht. Aufgabenthemen → Kompetenz
  (`THEMA_KOMPETENZ`, Vorrang matt vor drohung vor endspiel vor taktik). Ein unbekanntes Thema oder eine unbekannte
  Kartenart wirft, damit nichts still durchfällt; `uebung()` fängt das je Antwort ab und zählt sie nicht.

### Drei Kanäle, nie verrechnet

- Übung: nur die erste Begegnung je Karte, ohne Tipp, aus den letzten 60 Tagen. Anteil richtig mit Wilson-Bereich.
- Partie: gezählte Fehler je 100 eigene Züge, ohne Bullet, nur Standard, je Bedenkzeitklasse getrennt, mit Bereich,
  mittlerem Verlust (gedeckelt) und Anteil übbarer Ursachen. Die Hauptklasse ist die mit den meisten Zügen.
- Prüfung: Ergebnisse mit Datum, je Urteilsklasse getrennt.
- Eigene Züge kommen aus der Partie (`zn`, sonst `mv` und `me`), nie aus dem Fehler. Fehler ohne Partie zählen nicht.
- `deckel()` in `partie()`: höchstens 5 Fehler je Partie (die ersten nach `zug`), je Stellung einmal. Nötig, weil
  `tools/meine.py` jeden Fehler anhängt; erst mit dem Deckel sind Browser und Profil vom PC und beide Zeitfenster
  einer Kur vergleichbar.
- Das Profil vom PC hat Vorrang: Wer es hat, übergibt dessen Partien und Fehler und setzt `profil:true`.

### Rang und Kuren

- Nutzen = Partiequote × mittlerer Verlust × Anteil übbarer Ursachen. Ohne genug Partiedaten kein Rang (`ohne`).
- Eine Kompetenz, deren Voraussetzung in Kur ist, rückt hinter die Voraussetzung und beginnt keine eigene Kur.
- Fokus: laufende Kuren zuerst (nach Beginn), zusammen höchstens zwei. Neue Kandidaten (`rang().neu`) haben noch keine
  Kur und `status:null`.
- `starteKur()` braucht in der Hauptklasse mindestens 1500 eigene Züge aus den 90 Tagen vor Beginn, sonst
  `{ok:false, grund:'basis'}`.

### Diagnose

- Regeln in der Reihenfolge der Tabelle (PLAN.md, Abschnitt 4): `zeitnot`, `vorschnell`, `gier`, `nicht_gesehen`,
  `nicht_gesucht`, `verwertet_nicht`, `plan_fehlt`. `ur` ist die erste passende.
- Fehlerarten je Regel (`GIER`, `SIEHT`, `SUCHT` in `diagnose.js`): `gier` bei `einsteller`, `aufgemacht`, `matt`,
  wenn der eigene Zug schlägt (`x` in `san`); `nicht_gesehen` bei `einsteller`, `drohung`, `aufgemacht`, `matt`
  (Drohung oder Schlagzug des Gegners); `nicht_gesucht` bei `chance`, `geschenk` (eigene Möglichkeit);
  `verwertet_nicht` aus Gewinnstellung (`K.VORTEIL_CP`) unter `K.VERWERTET_UNTER_CP`; `plan_fehlt` bei `stellung`.
- Strenge Lesart: Lässt sich die Zeit nicht entscheiden (keine Partie, keine Uhr, keine Grundzeit, keine Zugzeit),
  lautet `ur` `unbekannt`, auch wenn eine spätere Regel passt. Sonst lieferte weniger Wissen eine andere bestimmte
  Ursache. Die passenden Regeln stehen trotzdem unter `hypothesen`.
- Selbstauskunft `us` überstimmt die Hypothese. „Weiß nicht“ speichert nichts und löscht eine frühere Antwort.
- `us` geht mit Export und Import (`us: {fen: id}` im Code; `auskunft`, `setzeAuskunft` in `partien.js`). Fehlt auf dem
  zweiten Gerät der Eintrag noch, wartet `us` im Speicher `m` unter `us`, bis `eine()` ihn anlegt (`mitUs`). Ein Code
  ohne `us` ändert nichts; eine Kennung außerhalb der Liste macht den Code ungültig (`auskunftGilt`).
- `grund`-Texte sind persönlich (Zahlen aus der eigenen Partie): nie vertonen, nicht in `saetze.js`.
- `falsch_bewertet`, `verwechselt`, `nicht_vorstellbar` kommen nur aus der Selbstauskunft.

### Transfer

- Kur aus fünf Formen mit Anteilen (`MISCHUNG.normal`). C und D nur für `sicherheit` und `drohung` (`MIT_PAAREN`),
  sonst werden die Anteile der übrigen Formen hochgerechnet. Bei `uebung_sitzt` oder `hinweis` gilt `MISCHUNG.wechsel`
  (mehr B und E) und eine Regel für die nächsten Partien (`REGELN`).
- Prüfung: 24 Paare, 12 je Urteilsklasse, kein Paar zweimal, keine schon gesehene Stellung, je Stellung ein Paar.
  Die Kennungen kommen schon beim Ziehen nach `gezogen`. Eine abgebrochene Prüfung geht beim nächsten Öffnen weiter
  (`offen`); „Zurück“ fragt in der Seite nach („Später fortsetzen“). Gewertet wird erst am Ende; „fehler“ zählt nur mit dem
  richtigen bestrafenden Zug; eine fehlende Antwort ist falsch.
- Zählung im Kurfenster mit denselben Regeln wie der Partiekanal (`zaehlung`), nur Partien mit `at`.
- Ob ein Rückgang belegt ist: bedingter Binomialtest, einseitig (`vergleich`). Bei gleicher wahrer Quote verteilen sich
  die Fehler beider Zeiträume binomial mit p = Züge vorher / Züge gesamt.
- Das Rückfallfenster zählt nur Partien seit `kur.start`.
- `status()` liest Prüfungen wie `stand()` (`daten.pruefungen ?? modell.pruef`); `ziehe()` liest nur `modell.pruef`
  und `modell.ziehung`.
- `kur()` und `empfehlung()` lesen den gespeicherten Status. Wer die Empfehlung holt, ruft vorher `aktualisiere()`.

### Status einer Schwäche

| Status | Bedingung |
|---|---|
| `offen` | keine Kur, zu wenig Daten |
| `beobachtet` | keine Kur, genug Daten in Übung oder Partie |
| `training` | Kur läuft, noch keine zwei bestandenen Prüfungen mit 7 Tagen Abstand |
| `uebung_sitzt` | Prüfung sitzt, Partiequote nicht niedriger |
| `hinweis` | Prüfung sitzt, Partiequote niedriger, aber nicht belegt oder unter 20 Partien; `fehlen` schätzt die Partien bis zum Beleg |
| `behoben` | Prüfung sitzt, Rückgang belegt, mindestens 20 Partien seit Kurbeginn; bleibt bis zum Rückfall |
| `rueckfall` | aus `behoben`: Quote der letzten 40 Partien seit Kurbeginn beim Ausgangswert oder darüber; nur eine neue Kur führt heraus |

Eine Kur läuft (`AKTIV`) in `training`, `uebung_sitzt` und `hinweis`.

### Empfehlung

- Höchstens die Hälfte der Einheit für Kuren; zwei Kuren teilen gleich.
- Bei `wechsel` zuerst die Regel (30 s), der Rest auf die Formen nach Anteil. Liegt eine Form unter ihrer Mindestzeit,
  fällt die mit dem kleinsten Anteil heraus (bei Gleichstand die spätere), der Rest wird neu verteilt.
- Ohne Fokus oder unter 60 s Kurzeit: keine Schritte.
- Bekannt, kein Fehler: Zwei Kuren, eine im Wechsel, bei 5 Minuten: Die Wechsel-Kompetenz bekommt nur die Regel
  (30 s), 45 s bleiben ungenutzt.

## Konstanten

Alle Schwellen sind Annahmen aus dem Plan. Sie stehen je an einer Stelle im Code und werden nach vier Wochen Messung
überprüft.

### `K` (`kompetenz.js`)

| Name | Wert | Begründung |
|---|---|---|
| `UEBUNG_TAGE` | 60 | Fenster des Übungskanals: lang genug für 20 erste Begegnungen, kurz genug, um Fortschritt zu zeigen |
| `MIN_BEGEGNUNGEN` | 20 | darunter ist der Wilson-Bereich breiter als ±15 Punkte: keine Einstufung |
| `MIN_ZUEGE` | 1500 | eigene Züge je Bedenkzeitklasse; bei üblichen 1 bis 2 Fehlern je 100 Züge sonst kein stabiler Wert. Gilt auch für den Ausgangswert einer Kur |
| `WILSON_Z` | 1,2816 | zweiseitiger Bereich 80 %: zeigt die Unsicherheit, ohne bei kleinen Mengen alles zu verwischen |
| `MAX_FEHLER_PARTIE` | 5 | wie `partien.js`: mehr Fehler je Partie speichert der Browser nicht; `deckel()` bringt das Profil vom PC auf dasselbe Maß |
| `MAX_KUREN` | 2 | höchstens zwei Kuren gleichzeitig, sonst verdünnt sich die Übungszeit |
| `VORTEIL_CP` | 300 | ab hier gilt eine Stellung als gewonnen (wie `verspielt` in `meine.js`) |
| `VERWERTET_UNTER_CP` | 100 | Fehler aus Gewinnstellung, nach dem der Vorteil darunter fällt: Verwertungsfehler |
| `VERLUST_DECKEL` | 1000 | Mattwerte würden den mittleren Verlust sonst beherrschen |
| `ZEITNOT_S` | 30 | Restzeit unter 30 s: Zeitnot (wie `meine.js`) |
| `HASTIG_S` | 5 | Zugzeit bis 5 s … |
| `HASTIG_REST_S` | 60 | … bei Restzeit ab 60 s: hastig (wie `meine.js`); speist `zeit`, wenn keine Ursache bekannt ist |
| `ZEITNOT_ANTEIL` | 0,1 | Diagnose: Restzeit unter 10 % der Grundzeit ist Zeitnot, auch über 30 s (lange Partien) |
| `VORSCHNELL_S` | 2 | Diagnose: bis 2 s ist in jeder Bedenkzeit zu schnell für einen Zug, der 200 cp kostet |
| `VORSCHNELL_ANTEIL` | 0,4 | Diagnose: oder unter 40 % der eigenen mittleren Zugzeit dieser Partie |
| `LETZTE_PARTIEN` | 30 | Diagnose: Fenster für den jüngsten Anteil einer Ursache in ihrer Priorität |
| `UEBBAR_UNBEKANNT` | 0,5 | Gewicht eines Fehlers ohne Ursache im Anteil übbarer Ursachen; jede Ursache der Liste gilt als übbar. Halb, weil unbekannt ist, ob er übbar ist |
| `BELEGT_P` | 0,10 | Rückgang belegt bis 10 % Irrtumswahrscheinlichkeit (einseitig): 1 von 10 Kuren darf zu Unrecht `behoben` heißen; strenger bräuchte bei 1 bis 2 Fehlern je 100 Züge mehrere hundert Partien |

### `R` (`transfer.js`)

| Name | Wert | Begründung |
|---|---|---|
| `PRUEF_JE_KLASSE` | 12 | 24 Paare, 12 sicher und 12 fehlerhaft: Raten trifft 20 von 24 nur mit 0,08 % Wahrscheinlichkeit |
| `BESTEHEN` | 20 | bestanden ab 20 richtigen … |
| `BESTEHEN_JE_KLASSE` | 9 | … davon mindestens 9 je Klasse, damit „immer sicher“ oder „immer Fehler“ nicht besteht |
| `PRUEF_ABSTAND_TAGE` | 7 | höchstens eine Prüfung je Kompetenz in 7 Tagen, gezählt ab dem Ziehen; schont den Vorrat |
| `SITZT_TAGE` | 7 | zwei bestandene Prüfungen mit mindestens 7 Tagen Abstand: kein Kurzzeitgedächtnis |
| `BASIS_TAGE` | 90 | Ausgangswert aus den 90 Tagen vor Kurbeginn, derselben Klasse, ab `K.MIN_ZUEGE`; jünger wäre zu dünn, älter misst einen früheren Spieler |
| `BEHOBEN_PARTIEN` | 20 | `behoben` erst ab 20 Partien seit Kurbeginn, auch wenn der Vergleich früher belegt ist: einige gute Tage reichen nicht |
| `RUECKFALL_PARTIEN` | 40 | `rueckfall`: Quote der letzten 40 Partien wieder beim Ausgangswert oder darüber; doppelt so viele wie für `behoben`, damit ein schlechter Abend keinen Rückfall auslöst |
| `FEHLEN_MAX` | 200 | Schätzung „noch n Partien“ nur bis 200; darüber ist sie wertlos (`null`) |

### `EMPF` (`transfer.js`)

| Name | Wert | Begründung |
|---|---|---|
| `ANTEIL` | 0,5 | höchstens die Hälfte der Einheit für die Kur: Fälliges und der Musterblitz (ab 10 Minuten) brauchen den Rest; sonst überzieht `plane()`, weil Schritte immer ganz eingeplant werden |
| `MIN_SEK` | 60 | kürzer lohnt kein Schritt: Einstieg in die Stellung und eine Aufgabe dauern etwa eine Minute |
| `MIN_E` | 180 | Ernstfall: eine Stellung gegen den Coach ausspielen braucht mindestens drei Minuten |
| `REGEL_SEK` | 30 | die Regel lesen und einmal laut sagen |

### Tabellen

`MISCHUNG` (Prozent der Kurzeit): normal A 25, B 15, C 25, D 25, E 10; wechsel A 10, B 35, C 10, D 10, E 35. Im
Wechsel sitzt die Prüfung, die Partie zieht nicht nach: weniger Paare, mehr Widerlegen und Ausspielen.

## Einhängepunkte für TE

Die Module sind fertig und getestet; der Einbau gehört TE. Je Punkt: wo, was, Umfang grob.

### Speicher und Migration (TE.1, TE.2)

1. **`sc-kompetenz` anlegen** (`app.js`): Modell mit `ladeModell()` lesen, nach `starteKur`, `ziehe`, `mitPruefung`,
   `aktualisiere` schreiben. Export und Import (`app.js`) um den Schlüssel ergänzen, dazu die Selbstauskunft `us`
   (te-q2). Etwa 6 Zeilen.
2. **Antwortprotokoll** (`lernen.js`, TE.1): Einträge um `id`, `h`, Fehlversuche und `kp` ergänzen (Format oben).
   Stand Version 2 mit Migration; alte Einträge ohne `id` bleiben stehen und zählen im Übungskanal nicht.
3. **Partie-Zählung** (`partien.js`, TE.2): je neu ausgewerteter Partie `zn` (eigene Züge) speichern, dazu `mx`.
   `partien.js` `alle()` liefert heute kein `mx`, kein `n` und kein `v`; ohne `mx` bleibt `verspielt` 0. Alte Partien
   aus dem Fehlervorrat nähern und `ungenau:true` setzen; `partie()` markiert die Klasse dann als ungenau.
4. **Diagnose speichern** (`partien.js` oder `app.js`): nach der Auswertung `bestimme(e, g)`, damit `ur` am Eintrag
   steht; nachträglich ankommende Uhren (Abgleich) erlauben eine neue Hypothese, solange `ur` `unbekannt` ist.

### Oberfläche (TE.3, TE.4)

5. **Fortschritt** (`app.js`, `index.html`): `stand()` zeigen, je Kanal Bereich und Datenmenge; bei `text` keine
   Einstufung.
6. **Fehlerkarte** (`app.js`): nach der Karte die Frage aus `SELBST`, Antwort mit `selbst(e, id)` speichern.
   Eingebaut (TE.4): `ursacheFragen` in `uebe()`, Speichern über `aendereFehler` in `partien.js`.
7. **Kur und Prüfung als Ablauf** (`app.js`): `pruef.json` erst beim Ziehen laden (TE.7), `ziehe` → Paare spielen →
   `werte` → `mitPruefung`. Abbruch nach dem Ziehen speichert das Modell trotzdem (Paare sind verbraucht).
   Eingebaut (TE.4): `pruefung(komp)` in `app.js`, Knopf auf „Fortschritt“ je laufender Kur aus `MIT_PAAREN`;
   `paarFrage` stellt ein Paar (Sicher oder Fehler, bei Fehler der bestrafende Zug), dieselbe Frage nutzt Form D.
   In der Prüfung keine Rückmeldung je Paar und kein Eintrag ins Antwortprotokoll: sie ist ein eigener Kanal.
8. **Feste Sätze** (`saetze.js`, TE.4): `REGELN`-Texte, Formnamen und -inhalte (`FORMEN`), Schritttitel aus
   `empfehlung` (`'Regel für die nächsten Partien'`, `'<Name>: <Form>'`), Texte aus `URSACHEN` und `SELBST`.
   Persönliche Texte (`grund` aus `diagnose()`) bleiben stumm. Eingebaut (TE.4) in `alle()`, dazu `URSACHE_FRAGE`.

### Heute (TE.5)

9. **`empfehlung` an `plane` anschließen** (`app.js` `planNeu`): vorher `aktualisiere(modell, daten)` und speichern,
   dann `empfehlung(modell, minuten, {daten})` zu `planSchritte(mins)` in `schritte` hängen. Etwa 3 Zeilen.
10. **Neue Kandidaten**: Schritte aus `rang().neu` (nur mit `daten`) haben `status:null` und noch keine Kur. Entweder vor
    solchen Schritten `starteKur()` aufrufen oder `empfehlung` ohne `daten` (nur laufende Kuren); sonst fließt Training
    vor dem Start in den Ausgangswert.
11. **`tue()` erweitern** (`app.js`): `x[1]` der Kurschritte ist die Kompetenz-id, `tue()` erwartet dort andere
    Schlüssel.
    - `fehler`, `vorrat(art, n)` filtert nach Fehlerart (`x.art==art`); `'sicherheit'` fände nichts und führt zu
      `leer()`. Kompetenz auf ihre Arten abbilden (Umkehrung von `ART_KOMPETENZ`, z. B. `sicherheit` →
      `einsteller`, `aufgemacht`) oder eine Aktion `kur` einführen.
    - `antwort`: ignoriert `x[1]`, nimmt Drohungs- und Einstellerfehler; passt für `sicherheit` und `drohung`, für
      andere Kompetenzen nach Art filtern.
    - `urteil`: `judge()` ignoriert `x[1]`; passt für `sicherheit` (Karte `sicher`).
    - `kontrast` (Form D): eingebaut (TE.4) als `kontrast(k)` in `app.js`: eine Stellung aus `kontrast.json` mit
      beiden Zügen, Rückmeldung sofort, Antwort ins Protokoll mit `id` `kx|<Paar-id>` und `kp`.
    - `coach` (Form E): `tue()` liest `x[1]` als Lektions-id oder `w`/`b` und spielt sonst von der Grundstellung.
      Form E soll die Stellung eines eigenen Fehlers ausspielen: `play({side, fen})` mit `fen` aus dem Fehlervorrat
      der Kompetenz. Dazu filtert `planSchritte` `coach` heraus und `TUN`/`SEK` kennen die Aktion als Planschritt nicht.
    - `regel`: fehlt; Text zeigen (und mit fester Stimme sprechen), dann weiter.
    Etwa 15 Zeilen, dazu Einträge in `TUN` und `SEK`.

### Messung (TE.6)

12. **Verlauf je Woche und Klasse**: `zaehlung(partien, fehler, komp, sp, {von, bis})` je Woche; der Ausgangswert steht
    in `kuren[komp].basis` und bleibt fest. Profil vom PC: dessen Partien und Fehler mit `profil:true` an `stand()`.
13. **Zuordnung `tools/meine.py`**: Das Werkzeug hat eigene Kategorien `k` (Einsteller, Drohung, Taktik, Zeitnot,
    Schnell, Eroeffnung, Sonst). Für `partie()` braucht jeder Eintrag eine Fehlerart aus `muster.js` (`art`) und eine
    Phase (`ph`); Zeitnot und Schnell gehen als `us`/`ur` (`zeitnot`, `vorschnell`) ein. TE legt die Zuordnung fest.

    **Eingebaut (TE.6):** `kurVerlauf(modell, daten, {jetzt, wochen, minuten})` in `meine.js` liefert je Kompetenz mit Kur
    (laufend oder früher) Kalenderwochen ab Montag, die erste ab Kurbeginn, je Bedenkzeitklasse `zaehlung()`, dazu
    `basis` (fest aus dem Modell, mit `je100`), `seit` (Messklasse seit Kurbeginn) und Minuten aus
    `Ln.minutenJeKompetenz`. Höchstens `VERLAUF.WOCHEN` (12) Wochen; unter `VERLAUF.DUENN` (200) eigenen Zügen zeichnet
    die Kurve die Woche hohl. `mitProfil(browser, profil)` macht aus `profil.messung` Partien und Fehler im Format oben:
    je Partie hat das Profil Vorrang, Browser-Partien, die es nicht kennt, kommen samt Fehlern dazu, `profil:true`.
    „Fortschritt“ und „Heute“ (`kpd()` in `app.js`) lesen beide daraus.

    **Format `messung`** (neuer Schlüssel im Profil, Version 1, kompakt, weil das Profil im `localStorage` liegt):

    ```js
    {v:1,
     partien:[[id, at, sp, me, zn, win, st, mx]],    // alle analysierten Partien ohne Bullet, Variante Standard, auch ohne Fehler
     fehler:[[id, zug, art, ph, vor, nach, ur]]}     // je Partie höchstens 5, die ersten nach `zug` (wie `deckel()`); nicht nur die Auswahl in `fehler`
    ```

    `at` ms, `sp` wie `SPEED` (`klassisch` wird `classical`), `me` `'w'|'b'`, `zn` eigene Züge, `win` `'w'|'b'|''`,
    `st` Lichess-Status, `mx` höchster eigener Vorteil in cp oder `null`; `zug` eigene Zugnummer (`p // 2 + 1`), `vor`
    `cb`, `nach` `ca` (cp aus eigener Sicht), `ur` `'zeitnot'|'vorschnell'|null`. Ohne gültige `messung` (älteres
    Profil) bleibt es bei den Browser-Daten. Die Grenzen (ohne Bullet, höchstens 5 Fehler je Partie) verlieren nichts,
    weil `zaehlt()` und `deckel()` den Rest ohnehin verwerfen, und halten das Profil klein: `Pr.speichern` scheitert sonst
    am Speicherlimit, und dann fehlt das ganze Profil.

    **Version 2** (BE.27, schreibt `tools/meine.py` seit 29.12.2026; `mitProfil` liest beide): Version 1 war bei rund
    7 000 Partien etwa 1 MB groß, und das Profil passte nicht mehr in den Code zum Einfügen. Spalten statt Zeilen, ohne
    Kennungen, je Fehler nur, was `partie()` liest:

    ```js
    {v:2, t0,          // `at` der ältesten Partie (ms)
     dt:[ms],          // je Partie, nach `at` sortiert: Abstand zur vorigen (die erste 0)
     s:'…',            // je Partie 5 Zeichen: sp (b|r|k = blitz|rapid|classical), me (w|b), win (w|b|=), t = auf Zeit verloren
                       // sonst '.', + = mx ≥ 300 (VORTEIL_CP) sonst '.'
     zn:[n],           // je Partie eigene Züge
     f:['…']}          // je Partie die Fehler (höchstens 5, nach `zug`), durch Leerzeichen getrennt, '' ohne Fehler:
                       // art (e a d m c g s), ph (o m e = auf mitte end), ur (z|v|leer), w = vor ≥ 300 und nach < 100
                       // (Verwertungsfehler), dann der Verlust min(1000, max(0, vor − nach)); Beispiel `emvw700`
    ```

    Ohne Kennung gleicht `mitProfil` Browser-Partien über `at` ab (beide Lichess `createdAt` in ms) und gibt den
    Profilpartien die Kennung `'pc'+at`. `vor`/`nach` setzt es so, dass `partie()` Verlust und Verwertungsfehler genau
    wie mit Version 1 rechnet (Test in `tests/be-messung.test.mjs`); andere Werte lesen daraus nichts. `meine.py profil`
    bremst nur den Baum (ohne `messung`, höchstens 1 MB); `profil.json` (Datei, `profil.bin`) behält alle Messwerte. Erst
    `meine.py teilen` kürzt für den Code zum Einfügen (`CODE_MAX`, 250 000 Zeichen) die ältesten Partien aus `messung`,
    und nur, wenn der Rest des Profils allein passt; sonst gibt es wie bisher keinen Code. Die Zeile `profil.json: …`
    nennt die Codelänge mit und ohne `messung`.

    **Zuordnung der Kategorien:**

    | `k` (meine.py) | `art` | Bedingung |
    |---|---|---|
    | Einsteller | `einsteller` | |
    | Drohung | `matt` | der Gegner setzt im nächsten Zug matt (`ops_mate`) |
    | Drohung | `drohung` | sonst |
    | Taktik | `geschenk` | Motiv „Hängende Figur“ |
    | Taktik | `chance` | sonst |
    | Zeitnot, Schnell, Eroeffnung, Sonst | `stellung` | kein sofortiger Materialverlust erkannt |

    Phase: `o` → `auf`, `m` → `mitte`, `e` → `end` (meine.py: Eröffnung bis Halbzug 20 wie `muster.js`; Endspiel nach
    eigener Materialgrenze, leicht anders als `phase()`). `ur`: `zeitnot` bei `z`, sonst `vorschnell` bei `s`, sonst
    `null`, unabhängig von `k` (auch ein Einsteller in Zeitnot speist `zeit`). Dass `meine.py` mehr Fehler findet als der
    Browser, gleicht `deckel()` aus.

### Offline (TE.7)

14. **`sw.js`**: `kompetenz.js`, `diagnose.js`, `transfer.js` in die Dateiliste; `pruef.json` nicht vorab laden.

### Nötige Änderungen an gemeinsamen Dateien

| Datei | Was | Umfang |
|---|---|---|
| `app.js` | Speicher `sc-kompetenz` und `us` samt Export/Import, Fortschritt, Ursachenfrage, Kur- und Prüfablauf, `planNeu`, `tue()`, `TUN`, `SEK`, `planSchritte` | etwa 80 Zeilen |
| `lernen.js` | Antwortprotokoll v2 mit Migration | etwa 20 Zeilen |
| `partien.js` | `zn`, `mx`, `ungenau`, `ur` je Partie bzw. Fehler; `alle()` liefert sie | etwa 10 Zeilen |
| `saetze.js` | feste Sätze aus `REGELN`, `FORMEN`, `URSACHEN`, `SELBST`, Schritttitel | etwa 30 Einträge |
| `index.html`, `style.css` | Kompetenzprofil, Ursachenfrage, Prüfung | nach Entwurf |
| `sw.js` | drei Module | 3 Zeilen |
| `tools/meine.py` | Schlüssel `messung` (Format und Zuordnung unter Punkt 13) | etwa 15 Zeilen |
