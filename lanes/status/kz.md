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

- KZ.3 erledigt. `kinder/lauf.js`: Einstieg auf der Bühne („Weißt du schon, wie man Schach spielt?“ – Ja / Ein bisschen /
  Noch nicht), Prüfung über `kinder/pruefung.js` (KL, echte Daten aus `pruefung.json`): ziehen, Felder antippen (eigener
  Zuhörer wie `bsFelder`), wählen; „Tipp“ (zählt halb) und „Später weiter“ immer da. Rückmeldung ehrlich („Richtig.“ /
  „Nicht ganz.“ + `warum` über `say`), das Richtige auf dem Brett (Pfeil, Felder, falsche rot) bzw. im Satz. Stand nach jeder
  Antwort, Fortsetzen mit derselben Aufgabe; Ergebnisseite (was klappt, wo es losgeht, „Zum Start“) über `seite()` in
  `einrichten`. Einbau: eine Zeile in app.js (`app:()=>({B,say,…,start,tab})`), Abläufe per `import('./lauf.js')` erst beim Tippen.
  Gate grün nach Merge von main (4b39dd6): 1208/1208, check ohne Fehler (3 Hinweise wie auf main).
- Browser (tests/kz3-sicht.mjs, neu; tests/kz2-sicht.mjs angepasst): 390×800 und 820×1180, je hell und dunkel, alles grün
  (Einstieg, falsche und richtige Antwort, Abbrechen, Fortsetzen mit derselben Aufgabe, Prüfung bis zum Ende, Ergebnis
  übersteht Neuzeichnen, danach „Weiter mit“ der Stufe). Wählen-Aufgaben liegen auf dem Weg nach unten; im Browser kam der
  zufällige Weg nur über Ziehen und Antippen, Wählen prüft tests/kz3.test.mjs.

- KZ.4 erledigt (1a4a4c1, nicht bereit: `ready` erst nach KZ.5). `lektion(h)` in `kinder/lauf.js` (Schlüssel `lektion` in
  `LAEUFE`): zeigen (say, Pfeile, Züge vorgespielt), zusammen (Lösung zeigen, dann selbst), allein (1. Fehlversuch „noch einmal“,
  2. Hilfe + Figur markiert, 3. Lösung zeigen und am Ende noch einmal), kleines Spiel (Antworten aus `zuege`, sonst Zufall,
  höchstens sechs Züge), ab zehn Minuten kein Spiel und kein Nachholen. Ende: `fertig[id]`, „Heute hast du gelernt: …“.
  Wiederholung: Stellen mit Fehlversuch werden Karten (Art `kind`) in einem eigenen lernen.js-Stand `sc-kinder-karten` je
  Zugang (nicht `schachcoach-lernen`, das app.js als LZ im Speicher hält und beim nächsten save() überschriebe); höchstens zwei
  fällige zu Beginn der nächsten Lektion. Probelektionen (`probe:true`) zeigen nur den ruhigen Satz, nichts wird abgehakt.
  Gate grün: 1218/1218, check ohne Fehler (3 Hinweise wie auf main).
- Browser (tests/kz4-sicht.mjs, neu; Lektion per Route in stufen.js eingespielt, da KL noch keine liefert): 390×800 hell und
  820×1180 dunkel, je 20/20 (alle Schrittarten, Hilfe in Stufen, Schlusssatz, Datum, eine Karte, erster Zugang unberührt).

- KZ.5 erledigt (8fab46f + 4e935bc + 758ead3, bereit 758ead3). `spielen(h)` in `kinder/lauf.js` gegen `kinder/gegner.js` (KG.1): Farbe wechselt
  je Partie (erste Weiß), erste Stärke aus der Stufe, danach `G.anpassen`; „Leichter“/„Schwerer“ (ganze Stufe, 1–8, gespeichert),
  „Was will er?“ (Pfeil + fester Satz), „Warnung aus/an“, „Aufhören“ immer da. Warnung nach dem Zug, höchstens 3 je Partie, mit
  Grund und Feldern, „Zurücknehmen“/„Weiterspielen“; `G.warnung` (KG.2) fehlt auf main, bis dahin `probeWarnung` in derselben
  Form (Matt in einem zugelassen, Dame, Figur vermeidbar verloren). Danach genau ein Gutes und eins zum Üben aus der Partie, auf
  dem Brett, beim Üben ein Versuch (überspringbar), dann „Noch eine Partie“ / „Zum Start“. Stand `partie:{staerke,farbe,warnen}`
  im Stand des Kindes. `LAEUFE` + 'spielen', `BALD.spielen` entfällt. sw.js: `kinder/gegner.js` in die Liste (fehlte). app.js:
  `analyse` an die Kinderansicht (Stärke 6–8; fällt die Engine aus, zieht der Gegner wie Stärke 5).
  Gate grün nach Rebase auf main: 1273/1273, check ohne Fehler (3 Hinweise wie auf main).
- Browser (tests/kz5-sicht.mjs, neu): 390×800 hell und 820×1180 dunkel, je 25/25 (Knöpfe ≥ 56 px, Antwort des Gegners, Was will er?,
  Schwerer gespeichert, Warnung mit Zurücknehmen ohne Zugnennung, Aufhören ohne Stärkeänderung, Gutes vor Üben, Versuch bewertet,
  zweite Partie mit Schwarz, erster Zugang unberührt).

- KZ.6 erledigt (4c2d58e + d9821b6, bereit d9821b6; vor KZ.8 gebaut, weil KZ.8 erst nach Rundenbeginn auf main kam). Für Eltern hinter der
  Rechenfrage auf der Seite (`Zu.frageHuerde`, jetzt exportiert): was sitzt (Lektionen je Stufe „x von y“, Prüfung `kann`, Zahl der
  Wiederholungskarten), was als Nächstes kommt (`naechster()`), Hilfe am echten Brett (`HILFE` je Stufe, eigene Texte), Übungszeit der
  letzten sieben Tage (neues Zeitkonto `zeit` im Stand: ein Ablauf vom Start bis zur Rückkehr, höchstens 30 Min.), Turniertag und Minuten
  mit Plan (`kinder/turnier.js` `plan()`, bis KG.5 `probePlan` in derselben Form), Schalter Warnung, Sichern und mitnehmen
  (`Zu.exportieren`/`Zu.importieren`: alle Schlüssel `…@id`, Import ersetzt ganz, kaputter Code ändert nichts), Zugänge verwalten ohne
  zweite Hürde. Keine Zahl ohne Erklärung (Test über alle Textknoten). Die Seite wird nicht gesprochen.
  Gate grün nach Rebase auf main (7a56349): 1288/1288, check ohne Fehler (3 Hinweise wie auf main).
- Browser (tests/kz6-sicht.mjs, neu): 390×800 hell und 820×1180 dunkel, je alles grün (Hürde falsch/richtig/zurück, alle Teile,
  keine nackte Zahl, Tippflächen ≥ 56 px, Turnier gespeichert und Plan, zu ferner Tag abgelehnt, Warnung an/aus, kaputter Code abgelehnt,
  Rundlauf bytegleich auch mit den echten Schlüsseln nach einer Partie, Übungszeit gebucht, erster Zugang unberührt).
- KZ.8 erledigt (8429110 + 66c2c1f, bereit 66c2c1f). `kinder/ansicht.js` `ladeStufen(m, lies, erst)`: `stufen()` lädt alle
  `kinder/stufen/<n>.json` aus `DATEIEN` (Stufe des Kindes zuerst angefragt, `allSettled`, alle vor dem Weitergehen), Probe nur noch
  für Stufen ohne Datei (4–6; `PROBE`/`mitProbe` bleiben deshalb, dazu `PROBE_TITEL` für `themaName`). Dateien in `sw.js` F (je einmal,
  getestet). Wählen: Antworten groß untereinander, Tipp/Später klein darunter (`#acts.kz-wahl kz-w<n>`, alles ≥ 56 px); Felder „Prüfen“
  (`KNOPF.pruefen`; im kleinen Spiel bleibt „Fertig“). Falsche Antwort ohne `trap` (kein roter Kasten, kein Warnzeichen; die Markierung auf
  dem Brett bleibt), zuerst `grund()` vom Brett, dann Lösung: felder je Thema (ungedeckt, schach, drohung, abwehr; gesuchte Farbe aus
  `ziel`, König nur ein Feld weit), wahl nach dem Text der Antwort (Matt, kein Matt, kein Schach, Patt, geht weiter; in der Prüfung nur ohne
  Warum der Aufgabe, sonst doppelt). In Lektionen kommt der Grund beim ersten Fehlversuch („Nicht ganz. … Versuch es noch einmal.“).
  Alle Felder-Schritte der Lektionen zu diesen Themen mit jedem falschen Feld durchgesehen: jeder Grund passt zur Frage.
  `naechster()` ohne doppeltes Satzzeichen; `pruefung.json` „ungedeckt“: Text „Welche schwarze Figur wird von niemandem beschützt?“,
  Hilfe und `ungedeckt-3` warum ohne das Wort. Gate grün: 1303/1303, check ohne Fehler (3 Hinweise wie auf main).
- Browser (tests/kz8-sicht.mjs, neu; kz3-/kz4-sicht auf „Prüfen“): 390×800 hell und 820×1180 dunkel, alles grün – Stufen 0–3 vom Stand
  nach der Prüfung bis in den ersten echten Schritt (kein „kommt sehr bald“), Prüfung falsch beantwortet ruhig mit Grund, Wählen in der
  Lektion `matt-1` (die Prüfung wählt zufällig). Passform 390×800 nur im Lektionsweg gemessen (unterster Knopf bei 797 von 800); in der
  Prüfung stehen Tipp und Später in einer Reihe, gleiche Höhe. `tests/kz4-sicht.mjs` spielt Lektionen per Route in stufen.js ein, die
  Route greift seit den echten Dateien nicht mehr (nicht im Gate).

## Befund KZ.7 (Browser, 29.12.2026)

`tests/kz7-sicht.mjs`, je einmal 390×800 und 820×1180, hell und dunkel: alle vier Läufe grün (94 bis 98 Prüfpunkte, die Zahl
schwankt mit den zufällig gewählten Prüfungsaufgaben). Weg: erstes Öffnen mit altem Stand des ersten Zugangs (dazu eine erfundene
Partie), Kinderzugang „Kind A“ anlegen, Startseite, „Ein bisschen“, Prüfung bis zum Ende (Regeln richtig, ab Stufe 2 falsch → Stufe 2,
„Nichts verschenken“, wie beim Pilotkind), mittendrin „Später weiter“, Wechsel zum ersten Zugang und zurück, dieselbe Aufgabe geht
weiter, Ergebnis ohne Zahl, erste echte Lektion „wert-1“ (zeig, zusammen, allein ×3, spiel) bis „Heute hast du gelernt …“, abgehakt,
Start zeigt die nächste Lektion, noch einmal hin und zurück.
- Ohne Datenverlust: Schlüssel des ersten Zugangs nach beiden Wechseln bytegleich, `sc-partien`/`sc-profil` mit gleicher Zahl an
  Einträgen, alle Schlüssel des Kindes (sc-kinder, schachcoach-lernen, schachcoach1) nach dem Wechsel unverändert, keine Kinderschlüssel
  ohne `@`-Endung.
- Jeder Bildschirm: Tippflächen ≥ 56 px, nichts ragt seitlich heraus, Brett und Knöpfe ganz im Bild, Hintergrund passend zum Schema.
- Behoben: Im Schritt `zusammen` stand derselbe Satz zweimal (Verlauf und Aufgabe) und wurde zweimal gesprochen. Jetzt nur als
  Aufgabe (`kinder/lauf.js`; Test in kz4.test.mjs, Browserprüfung in kz7-sicht).
- Behoben: `tests/kz4-sicht.mjs` spielte die Probelektion über eine Route auf `stufen.js` ein, die nicht mehr griff; jetzt als
  `kinder/stufen/0.json` (hell und dunkel grün).
- Hängt am Zufall: die Umwandlungsauswahl (dialog#promo, ganz im Bild) kam in drei von vier Läufen dran, nicht in hell 820×1180.
- Für KL (kein Fehler von KZ): Wer in der Prüfung alles richtig hat, landet in Stufe 5 („Die Eröffnung“). Dafür gibt es noch keine
  Datei; der große Knopf nennt die Probelektion „Die Mitte“ und führt zu „Das kommt sehr bald.“. Ebenso Stufe 6.
- Gate: `node --test tests/*.test.mjs` 1315 bestanden, 0 fehlgeschlagen; `node tools/check.mjs` ohne Fehler (3 Hinweise wie auf main).

## Annahmen (KZ.6)

- Die Elternseite gibt es nur in Kinderzugängen (der erste Zugang hat keine Altersgruppe); Partien-Datenbank nicht im Code.
- Übungszeit zählt nur Abläufe, nach denen die App zum Start zurückkehrt; wird sie mitten im Ablauf geschlossen, zählt dieser nicht.
- Turniertag: bis drei Monate voraus; ein näherer Termin als zwei Wochen wird angenommen (der Plan wird kürzer), denn ein gespeicherter
  Termin rückt ohnehin näher.

## Annahmen (KZ.5)

- Erste Stärke je Stufe: 0–1 → 1, 2 → 2, 3–4 → 3, 5–6 → 4. „Aufhören“ zählt nicht als Ergebnis (keine Anpassung).
- Die Warnung prüft auch einen Zug, der eine schon angegriffene Dame stehen lässt („danach kann er deine Dame schlagen“).
- Rückblick erst ab zwei Zügen des Kindes; Reihenfolge der Auswahl siehe docs/kinder.md. Abstellen der Warnung in der Partie
  selbst (kein weiterer Eingriff in app.js); KZ.6 kann den Schalter für Eltern zeigen (`partie.warnen`).
- Sobald KG.2 `warnung` liefert, nimmt `spielen` sie ohne Änderung (`G.warnung ?? probeWarnung`); `text` darf String oder
  `{k8,…}` sein (über `tx` je Altersgruppe), die Probe liefert schon die Form der Schnittstelle.

## Gerätestimme im Kinderzugang (kz-q1)

- `kinder/ansicht.js`: `vorlesbar` (Züge in Worten, Feldnamen getrennt „c 5“), `stimme` (nur `localService` und `de`, auch `de_DE`;
  de-DE und Standard zuerst), `geraetStimme` (Tempo beim Sprechen aus `V.opt.rate`, endet immer: Ende, Fehler, `stopp()`, Frist),
  Schalter `geraetAn/geraetSetzen` unter `Zu.sk('sc-geraet')`, Standard an. `einrichten()` setzt `V.opt.ersatz`/`V.opt.ersatzStopp`;
  ein Wechsel des Zugangs lädt neu, der erste Zugang bekommt den Haken nie.
- `app.js` (Ton-Blatt): Schalter „Gerätestimme“ nur bei `Zu.istKind(Zu.aktuell())`, Text aus `Ki.GERAET`.
- Wirksam erst mit der Verdrahtung in `voice.js` (Beiblatt `wiring`). Bis dahin bleibt es beim sichtbaren Text.
- `tests/voice.test.mjs` prüft nur Dateien im Wurzelordner auf `speechSynthesis`/„Gerätestimme“; der Rückfall liegt in `kinder/` und app.js
  nennt das Wort nicht selbst. Die Ausnahme ist vom Menschen entschieden (kz-q1); Kopfkommentar von voice.js beim Verdrahten anpassen.
- Tests: `tests/kz4b.test.mjs` 6/6; Browser `tests/kz4b-sicht.mjs` 12/12 (voice.js per Route mit der vorgeschlagenen Verdrahtung,
  Sprachausgabe gespielt): lokale Stimme, „a 4“, hush bricht ab, Schalter aus = still, erster Zugang ohne Schalter und Haken.
- Offen: iOS spricht den ersten Satz womöglich erst nach einer Berührung; nicht umgangen.

## Annahmen (KZ.4)

- Schritt-Schnittstelle um drei freiwillige Felder ergänzt: `aufgabe:'zug'|'felder'|'wahl'` (ohne: Zahl → wählen, lauter erlaubte
  Züge → ziehen, sonst Felder; `['e4']` ist ein Zug), `wahl:[Text]`, `warum`. In docs/kinder.md; TASKS.md über wiring.
- Abbruch mitten in der Lektion: nichts abgehakt, nächstes Mal von vorn (Lektionen sind kurz); verbuchte Karten bleiben.
- Hilfe und Lösung ohne Warnzeichen (ruhig), nur „Nicht ganz“ als Fehlversuch markiert.
- Hilfe ab dem zweiten Fehlversuch auch ohne Hilfesatz: Zug → Figur markiert, Felder → ein Feld markiert, Wählen → eine falsche
  Antwort fällt weg (ab drei Antworten); gibt es nichts anzubieten, nur „noch einmal“ (keine leere Ankündigung).
- Zehn-Minuten-Grenze: danach fallen nur das Spiel und das Nachholen weg; alle übrigen Schritte „allein“ laufen noch. Eine
  Untergrenze gibt es nicht – die Länge der Lektion (fünf bis zehn Minuten) liegt bei KL.
- Löschen eines Zugangs entfernt `sc-kinder-karten@<id>` mit (zugang.js löscht jeden Schlüssel auf `@<id>`).

## Annahmen (KZ.3)

- Echte Stufen von KL haben Zahlen als Kennung (0–6); `stand.stufe` ist jetzt eine Zahl, „Noch nicht“ schreibt 0. Probedaten
  auf dieselbe Form umgestellt. Solange `lektionen()` von KL leer ist, gelten je Stufe Probelektionen aus den Themen; sonst
  hielt die Ansicht den Weg für „geschafft“ (Fehler, sobald stufen.js auf main lag).
- Eine Aufgabe zählt höchstens 60 s (sonst beendet Weggehen die Prüfung über ZEIT und landet zu tief).
- Neue Prüfung nach einer fertigen: ohne die Stellungen von damals (`vorher`); im UI gibt es dafür noch keinen Knopf.
- Ergebnisseite: „Das klappt schon“ zeigt höchstens vier Themen, die höchsten zuerst (wie der Satz aus `ergebnis()`).
- Titel der Bühne bleibt „Los geht’s“ bzw. „Was kannst du schon?“ (beim Fortsetzen).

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

- `tests/kl-stufen.test.mjs` und `tests/kg-regeln.test.mjs` (KL bzw. KG, beide fertig): je eine Zeile, `zuege` werden nur bei
  Schritten außer `spiel` von der Startstellung nachgespielt. Nötig, weil `zuege` beim Spiel die Antworten des Gegners sind
  (Schäfermatt-Spiel); tests/kz10.test.mjs spielt sie im Spiel nach.

- `tests/te.test.mjs` Zeile 159: Die Regex nagelte `localStorage.setItem('sc-kompetenz',…)` wörtlich fest; sie lässt jetzt
  auch `Zu.sk('sc-kompetenz')` zu. Nötig, weil der Schlüssel über zugang.js läuft; Absicht des Tests bleibt.

- `app.js` Zeile mit `PAGES.home=Ki.einrichten`: `analyse` an die Kinderansicht übergeben (KZ.5, Stärke 6–8).
- `app.js`, Ton-Blatt: Schalter „Gerätestimme“ (nur Kinderzugang, 2 Stellen). Geht über „nur, was für getrennte Zugänge nötig ist“
  hinaus, ist aber die Vorgabe aus kz-q1 („in den Einstellungen des Kinderzugangs abschaltbar“). co arbeitet in app.js: vor dem
  ready nach KZ.5 gegen main prüfen.

## Bekannte Grenzen

- Ein Link `#plan=…` oder `#profil=…`, geöffnet während ein Kinderzugang aktiv ist, bleibt ungenutzt in der Adresse stehen
  (wird still übergangen). Später: Adresse trotzdem bereinigen und auf den ersten Zugang verweisen.
- Nur Stockfish läuft in Workern; app-Module mit Speicher werden dort nicht geladen (sonst fiele zugang.js auf den ersten Zugang zurück).

## Merge mit main (29.12.2026)

`git merge main` → c1e28c8. Konflikt nur in sw.js, F: KZ.8-Einträge kinder/stufen/0–3.json behalten, dazu absicht.json (main) und
kinder/stufen/4.json (KL hat Stufe 4 in DATEIEN ergänzt). tests/kz8.test.mjs liest die Stufen jetzt aus M.DATEIEN statt fest 0–3;
Stufe 4 besteht dieselben Prüfungen (Prüfung → erste Lektion, Reihenfolge). Spur-Gate grün: 1309 bestanden, 0 fehlgeschlagen; check ok.

## KZ.9 (29.12.2026), Scheiben (a)(c)(d)(f)

dd145e5 und fd472f6 (Kopf fd472f6, ready):
- (a) Der Aufgabenkasten leert sich mit der richtigen oder gezeigten Antwort und vor jedem Schritt. Im kleinen Spiel stehen dort
  dessen Ziel und der Zählerstand.
- (c) `mitLob`/`ohneLob`: Beginnt die Erklärung mit einem Lob („Richtig gewählt: …“), entfällt „Richtig.“. Nach einem Fehlversuch
  fällt das Lob weg. Geprüft über alle `warum`-Texte der Stufen und der Prüfung (eine Stelle: wert-1-zus).
- (d) Kleines Spiel: fester Satz nach jedem Schlag (`SSATZ.holt`, `SSATZ.weg`), sichtbarer Zählerstand (Geholt, Verloren,
  Noch n Züge), ein Ergebnissatz (`spielErgebnis`). Hätte ein Zug ≥ 2 Punkte mehr gebracht oder weniger gekostet, zeigt ein Pfeil
  diesen Zug. Gegner nach den Skriptzügen: kinder/gegner.js, Stärke 3 (schlägt meist zurück). Er antwortet auch auf den letzten
  Zug, nach „Ich höre auf“ nicht. `grenze` zählt die Züge des Kindes.
- (f) Nach dem ersten Fehlversuch (bei „allein“ und „zusammen“): „Nicht ganz.“ mit dem Grund vom Brett, dann der `hilfe`-Satz als
  eigene Blase.
- Tests: tests/kz9.test.mjs (10). kz4-sicht (20 ok) und kz7-sicht (97 ok) laufen im Browser grün, angepasst an „Ich höre auf“
  und den Kasten.
- Gate: 1350 bestanden, 0 fehlgeschlagen; check ok.

## KZ.9 (29.12.2026), Scheibe (e)

44b438b, 1b69b3b und fbe4cab (Kopf fbe4cab, ready; (a)(c)(d)(f) sind mit fd472f6 auf main):
- `saetze()`/`blasen()` in kinder/lauf.js: Bei `k8` stehen höchstens zwei Sätze in einer Blase. Ein Satz endet mit . ! ? vor einem
  Großbuchstaben, also nicht bei „1. e4“ und nie bei einem Doppelpunkt. Alle zusammengesetzten Texte laufen über `sag()`:
  Rückmeldung, Hilfe, Lösung, Spielergebnis, „Heute hast du gelernt“, Warnung und Ende der Partie. Bei k5, k11 und k14 bleibt
  es eine Blase.
- Zeigen (`zeigen()`, `zeigTeile()`, `genannt()`): Jeder Satz, der eine Figur nennt, bekommt eine eigene Blase, und die Figur ist
  markiert. Zwischen den Blasen wartet `c.pause` auf die Stimme. Welche Figur gemeint ist, ergibt sich so:
  1. Ein im Satz genanntes Feld zählt zuerst, dazu genannte Figuren auf den Feldern des Schritts (gedeckt-1: d6 und e5).
  2. Sonst der Name (Bauer, Turm, …) mit der Farbe aus dem Satz („schwarze“, „dein“, „Schwarz hat“).
  3. Ohne Farbe die einzige Farbe, die diese Figur hat, sonst die Seite des Kindes.
  4. Felder des Schritts gehen vor, wenn sie die Figur enthalten.

  Sätze ohne Figur zeigen die Felder des Schritts, ohne solche die Markierung davor. Schritte mit vorgespielten Zügen teilen nur
  die Blasen. Über alle Zeig-Schritte ohne Züge von Hand geprüft (koenig-1, wert-1, gedeckt-1, ungedeckt-1/2, mitte-1).
- wert-1: Nach den Blasen „Jede Figur …“, Bauer, Springer und Läufer, Turm und Dame, König steht eine Zeile mit allen Werten:
  „Bauer 1 · Springer 3 · Läufer 3 · Turm 5 · Dame 9 · König –“ (`werte()`, kinder.css `.kz-werte`). Die Zeile ist nur sichtbar
  und wird nicht gesprochen, also ist kein neuer Clip nötig. Die Daten von KL sind unverändert.
- Tests: tests/kz9.test.mjs hat 5 neue Tests, darunter eine Datenprüfung über alle Texte der Stufen und der Prüfung: k8-Blasen
  haben höchstens zwei Sätze und ergeben zusammengefügt den ganzen Text. kz3, kz5 und kz8 prüfen jetzt die zusammengefügten
  Blasen statt einer einzigen. kz7-sicht ist im Browser grün (100 ok), mit neuer Prüfung des Werte-Einstiegs; Bild:
  /tmp/kz7-lektion-werte-light-390.png.
- Gate: 1356 bestanden, 0 fehlgeschlagen; check ok.

## KZ.9 (29.12.2026), Abschluss: drei Lektionen im Browser, Satzliste

Browser mit tests/kz9-sicht.mjs (neu: Lektion der Stufe 2 nach ID von der Startseite bis „Heute hast du gelernt“, Bilder
/tmp/kz9-<lektion>-*.png). Gespielt wurden gedeckt-1, ungedeckt-1, drohung-1 und wert-1, je in 390×800 hell und 820×1180 dunkel.
- Es trägt: Zeigen kommt Satz für Satz, höchstens zwei Sätze je Blase, die genannte Figur ist markiert. Die Frage steht nur im
  Kasten, nicht als Blase. Nach der Antwort ist der Kasten leer, und die alte Frage taucht nicht wieder auf. Der erste
  Fehlversuch bringt einen Hinweis (gedeckt-1: „Auch der König kann eine Figur schützen.“; drohung-1 mit Grund vom Brett: „Die
  Figur auf e8 gehört Schwarz.“). Kein „Richtig. Richtig …“.
- Im kleinen Spiel zeigt der Kasten Ziel und Zähler. Ein Schlag wird angesagt („Läufer, das sind 3.“), der Zähler zählt mit,
  und am Ende kommt ein Satz zum Ergebnis („Du hast 3 Punkte geholt: einen Läufer.“ bzw. „Du hast nichts verloren. Das war das
  Ziel.“). Tippflächen sind mindestens 56 px groß, Brett und Knöpfe liegen ganz im Bild, beide Farbschemata greifen.
- „Später weiter“ während der Blasen: Der Pfeil oben links ist die ganze Zeit sichtbar und wirkt mitten im Zeigen. Er führt zur
  Startseite, die Lektion wird nicht abgehakt, danach steht derselbe nächste Schritt da (in kz9-sicht geprüft). Es braucht also
  keinen eigenen Knopf.
- Offen und als KZ.10 schon eingetragen: drohung-1 endet mit „Was will er?.“ (KZ.10 a; kz9-sicht drohung-1 bleibt deshalb bis
  dahin rot). „Ich höre auf“ ist im Spiel der blaue Hauptknopf (KZ.10 b). Der Zähler bricht auf dem Handy mit „·“ am Zeilenende
  um (KZ.10 c).
- Nach (e) noch einmal gelaufen: kz4-sicht, kz7-sicht dunkel, kz4b-sicht und kz8-sicht sind grün. Zwei Skripte musste ich
  anpassen: kz4b-sicht hat voice.js bisher per Route gepatcht und prüft jetzt das echte voice.js, denn die Verdrahtung ist mit
  9c43dcb auf main. In kz8-sicht stammen „erster Schritt“ (erster Satz) und „falsch ruhig“ (Blase mit „Nicht ganz.“) aus der
  Zeit vor der Blasenteilung.

Satzliste: `festeSaetze({S, pruefung}, 'k8')` in kinder/lauf.js. Die Funktion sammelt die Texte so, wie die Abläufe sie
sprechen, auch zusammengesetzt (Lob, Fehlversuch, Hilfe, Lösung, Schluss, Startseite je Lektion). Geschnitten wird wie in
voice.js `sentences()`, also auch am Doppelpunkt, ein Clip je Stück, ohne Dubletten. Ergebnis für k8: 1100 Clips. Davon entfallen
15 auf die Oberfläche, 213 auf die Prüfung, 69 auf die Partie und auf die Stufen 0 bis 3 der Reihe nach 165, 164, 247 und 227.
Ein neuer Test in tests/kz9.test.mjs prüft das unabhängig vom Sammler: Er spielt alle echten Lektionen der Stufen 0 bis 3 mit
Fehlversuchen und die Prüfung mit richtigen und falschen Antworten und prüft jeden gesprochenen Text mit voice.js `segments()`
gegen die Liste. Gegenprobe: Ohne zwei Clips fehlen 96 Texte.
Über die Sprachausgabe des Geräts laufen weiter: Sätze mit `grund()`, `spielErgebnis()`, „Das klappt schon: …“ und die Warnsätze
von `G.warnung`, weil kinder/gegner.js sie nicht exportiert. Hat ein Text einen solchen Teil, findet `segments()` keinen Clip
und der ganze Text geht an die Gerätestimme.
Gate: 1363 bestanden, 0 fehlgeschlagen; check ok.

## KZ.10 (29.12.)

Schlusssatz der Lektion über `gelerntSatz()` (lektion() und festeSaetze() nutzen ihn): endet das Ziel auf „?“ oder „!“, kein
Punkt dahinter (betrifft drohung-1). Im kleinen Spiel nur noch ein Knopf, „Spiel beenden“, ohne Hauptknopf-Flag; er führt zum
Ergebnis. „Später weiter“ gibt es dort nicht mehr (Pfeil oben links, nächster Schritt). Zähler: „Geholt: … · Verloren: …“ ohne
Umbruch in einer Zeile, „Noch … Züge“ in eigener Zeile. `warnText` aus kinder/gegner.js exportiert; die 16 k8-Warnsätze stehen
jetzt in der Satzliste (Partie 90, gesamt 1121 Clips). Test: tests/kz10.test.mjs. Gate: 1367 bestanden, 0 fehlgeschlagen;
check ok. Browser: kz9-sicht drohung-1 (390×800 hell) 94 ok, gedeckt-1 (820×1180 dunkel) 95 ok, keine Fehler.

## Schäfermatt-Spiel (29.12., Antwort kz-warnText, Punkt 3)

`schaefermatt-2-spiel` (kinder/stufen/3.json) hat jetzt `"zuege":["Bc4",["Qh5","Qf3"]]`. Ein Eintrag als Liste heißt: der erste,
der erlaubt ist und nichts verschenkt (`G.geschenkt`); passt keiner, fällt der Eintrag weg. Steht also schon ein Springer auf f6,
kommt Df3 statt Dh5. In spiel() (kinder/lauf.js) nimmt der Gegner ein Matt in einem Zug immer und vor allem anderen; das gilt in
jedem kleinen Spiel. Bei `ziel:'halten'` stellt er keine Dame und keinen Turm ein: ein Zug mit netto ≤ −5 wird durch den besten
ersetzt, wenn der mindestens 3 besser ist. Für die Spiele mit „mehr“ ändert sich nichts.
Ergebnis: Drohte ein Matt in einem Zug und das Kind hat es verhindert, kommt zuerst „Du hast das Matt verhindert.“. Wird das Kind
matt, entfällt „Du hast nichts verloren …“. Stattdessen kommt „Diesmal hat er dich matt gesetzt.“, danach in der Stellung vor
dem Fehler ein Pfeil auf einen Zug, nach dem es kein Matt in einem Zug mehr gibt: bestes netto, dann einer, der das Mattfeld
deckt, kein Königszug (nach 3. Dh5 ist das De7). Das Mattfeld ist markiert, dazu „So schützt du dich vor dem Matt.“. Der Pfeil
„Hier ging mehr“ entfällt dann. Neu exportiert: `drohtMatt(fen)` und `mattAbwehr(fen, feld)`.
Die Datentests tests/kl-stufen.test.mjs und tests/kg-regeln.test.mjs spielten `zuege` von der Startstellung aus nach. Bei einem
Spiel sind das aber die Antworten des Gegners, deshalb wird dort nur noch bei Schritten außer `spiel` nachgespielt (je eine Zeile).
Tests in tests/kz10.test.mjs:
- ohne Abwehr: 1…e5 2.Lc4 Sc6 3.Dh5 Sf6 4.Dxf7#;
- mit Abwehr g6 und zwölf Zufallsfolgen: kein Matt, Satz da, Dame hängt nach keinem weißen Zug;
- Sf6 vor Zug 3 führt zu Df3;
- `drohtMatt` und `mattAbwehr`.

Lernweg-Punkt in docs/kinder-lernweg.md gestrichen. Satzliste: 1124 Clips (Partie 93; neu „Diesmal hat er dich matt gesetzt.“,
„So schützt du dich vor dem Matt.“, „Du hast das Matt verhindert.“). Gate: 1372 bestanden, 0 fehlgeschlagen; check ok. Nicht im
Browser geprüft: Der Ablauf und die Knöpfe des kleinen Spiels sind unverändert, die neuen Sätze laufen über say wie die alten.

- KZ.11 (a) erledigt: Stufe 6 „Dein erstes Turnier“. `ladeStufen()` (kinder/ansicht.js) übergibt der Stufe 6 `REGELN` aus
  kinder/turnier.js (dynamischer Import, Fehler betrifft nur Stufe 6). `regelDran()` setzt bei eingetragenem Turnier ab 28 Tagen vorher
  je eine Lektion Turnierwissen zwischen die anderen (seit Fensterbeginn nie mehr Turnierwissen als andere; weniger Tage als offene
  Lektionen: nur noch Turnierwissen; Stufe und Weg des Kindes bleiben). `naechster(stand, S, gruppe, heute)` mit Tag, an allen Aufrufen
  derselbe (Startseite, Knopf, Lektion über `h.jetzt`, Elternseite). Ohne neues Feld im Stand: abgeleitet aus den Daten in `fertig`.
  Tests: tests/kz11.test.mjs (7, darunter eine Lektion Turnierwissen über die Bühne bis zum Ende), tests/kz8.test.mjs angepasst
  (Stufe 6 ist keine Probe mehr). Satzliste: `festeSaetze(…, [6])` liefert die Sätze der Stufe 6; tools/stimme.mjs nimmt bisher nur
  0 bis 5 (wiring). Browserprüfung kommt mit (b) bis (d) zusammen. Gate nach Merge von main: 1402 bestanden, 0 fehlgeschlagen; check ok.

## KZ.12 (29.12., Antwort kz-kz12): Zugang finden und wechseln

- Erledigt in b65d8bd, main hereingemergt (Konflikt in der tab()-Zeile von app.js: Md.aus() von main und Zu.kopf beide behalten), Nachtrag aac894b, bereit aac894b. `zugang.js`: Zeichen oben links (`#zug` in index.html, `Zu.kopf()` aus `tab()`), nur auf der Startseite
  und erst ab zwei Zugängen, auf der Bühne ausgeblendet, auch im Kinderzugang sichtbar. Antippen: „Wer spielt?“ abbrechbar
  (Abbrechen, Zurück-Taste, Rand). Hürde wie bisher nur beim Wechsel aus einem Kinderzugang zu einem Erwachsenen (`huerdeNoetig`);
  Kind → Kind ohne Hürde (Annahme: „weiter“ = die Regel aus KZ.1 bleibt).
- Formular: oben „Abbrechen“; mit Namen bzw. Änderung erst „„Kind A“ nicht anlegen?“ (Weiter bearbeiten / Nicht anlegen), auch über
  Zurück-Taste und Rand. Leerer Name: `aria-invalid`, Hinweis `#zg-nh` direkt unter dem Feld, Fokus.
- Nach dem Anlegen: „Kind A ist angelegt. Jetzt öffnen?“, „Jetzt öffnen“ (Hauptknopf), „Später“, Satz `Zu.WECHSELN`. „Später“, Rand,
  Zurück-Taste schließen; Zugang bleibt, Einstellungen schließen mit, Startseite zeigt `.zg-hinweis` (nur für die Sitzung, bis zum
  nächsten Seitenwechsel). Fenster räumen am `close`-Ereignis auf (Chrome lässt ein zweites Escape nicht mehr abbrechen).
- Einstellungen: „Zugänge“ ganz oben, je Zugang eine Zeile mit „Jetzt“ bzw. „Wechseln“, dazu „Weiteren Zugang anlegen“ und
  „Zugänge verwalten“. CSS in style.css (kinder.css verlangt ab KZ.2 56 px, der Kopf hat 44 px).
- Tests: tests/kz12.test.mjs (Gate). Browser tests/kz12-sicht.mjs, 412×790 mit Berührung, hell und dunkel je 63/63 (mit Fertig an jeder
  Stelle, Löschen bis auf einen Zugang). kz6-sicht grün. tests/kz1-sicht.mjs bricht im Kinderzugang an `nav [data-t=me]` ab
  (Kinderansicht blendet die Navigation aus); vermutlich seit KZ.2, nicht auf älterem Stand nachgestellt.

## KZ.11 (c) (29.12.): Tagesplan für den großen Knopf

- Mit eingetragenem Turnier: `tagAus(plan(), heute, raetselThemen)` → `naechster(…, heute, tag)` → `planSchritt`: erster offener Baustein
  von heute. `regelDran()` gilt dann nicht (der Plan setzt Turnierwissen selbst). Ohne Turnier bleibt `naechster` unverändert (Test).
- Annahmen: `wiederholung` ist kein eigener Ablauf, sondern in Lektion/Rätsel danach enthalten; vor einer Partie oder allein eine
  Rätselrunde. `leicht` → Rätsel, nur Schwierigkeit 1 (ändert die Schwierigkeit nicht). Eine Partie zählt, wenn sie endet oder nach
  zehn eigenen Zügen aufgehört wird. Erledigt zählt auch über die Kacheln. Freier Tag und „fertig“: Knopf startet nur eine Partie
  („Nur wenn du magst“), die Kacheln bleiben.
- Plan und Rätselthemen lädt die Startseite erst, wenn ein Termin da ist (einmal, kein Neuzeichnen in Schleife).
- Der Plan von heute rechnet mit dem Stand vom Morgen (`vorHeute`: ohne heute fertige Lektionen), sonst baute jede erledigte Lektion
  den Tag um (letzte Lektion → Rätsel, erste Uhr-Lektion → Partie). Test fährt den echten Plan durch den Tag.
- Tests `tests/kz11c.test.mjs` (9), Browser `tests/kz11c-sicht.mjs` 390×800 hell und 820×1180 dunkel: alles ok.

## Nächster Schritt

KZ.11 (c) ist bereit (07fb047). Weiter mit KZ.11 (d) Partie mit Uhr (Hinweise im Beiblatt unter `next`), danach Browserprüfung für
(a) bis (d) und KZ.11 abhaken.
