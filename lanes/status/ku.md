# Spur ku – Meisterkurse: Format, Prüfung, Abspieler (Abschnitt KU)

Stand 30.12.2026 (Konto c1).

## Erledigt

- **KU.1** (bereit `2f5c847`, Arbeit in `7d145b7`): `kurse.js` (rein), `tools/kurs-pruef.mjs <id|alle> [--wert] [--texte] [--index]`,
  `kurse/probe-e.json` (London, Opfer auf h7, Hauptfilm endet in Matt, zwei Fragen, eine Abweichung, Kurzfassung Teil 3),
  `kurse/probe-n.json` (zwei Türme setzen matt, zwei Fragen, Übung mit `baum`), erzeugte Werte `kurse/probe-*.wert.json`,
  `docs/meisterkurse/format.md`, `tests/kurse.test.mjs` (13 Tests, darunter je Prüfregel ein Gegenbeispiel).
- Gate: `node --test tests/*.test.mjs` 1520/1520 grün, `node tools/check.mjs` in Ordnung (3 Hinweise, schon auf main).
- **KU.7a** (bereit `462d254`, Arbeit in `4f1f150` und `462d254`): Nachtrag in `kurse.js`: `stufe`, `tiefer`, `muster`-Verweise, Musterkurs `art:'muster'`, Falle `art:'falle'`,
  Schritt `{stat}`, Quelle `art:'partie'` (Züge nachgespielt), Merkspruch als Kennung; neu `hinweise()`, `quer()`, `mischung()`, `kern()`, `merkspruch()`.
  `kurs-pruef` zeigt Hinweise (kursübergreifend bei `alle`). Probekurs `kurse/probe-m.json`, `probe-e.json` mit Falle, `stat`-Schritt und `tiefer`-Teil,
  Probedaten `kurse/probe-stufen.json`, `kurse/probe-merksprueche.json`. `format.md` nachgetragen. Tests `tests/kurse-nachtrag.test.mjs` (12; der Werkzeug-Test läuft je Probekurs, damit Entwürfe anderer Spuren ihn nicht berühren).
  KU.7 bleibt offen, bis (b) im Abspieler fertig ist. Gate: 1553/1553 grün, check in Ordnung.
- **KU.2, Scheibe 1** (bereit `046c337`): `kurse-lauf.js` mit `spiele(ctx, K, {ab, warte})` auf `Ku.bilder(K)`: Film wie „Zeig mir“ (Pfeile, Felder über `B.hint`,
  Zeichen, Leiste über `ctx.wert(fen)`, Zugzeile, Zurück/Pause/Vor; Frage und Antwort sind je eine Einheit für Zurück/Vor), Halt an jeder Frage mit Knöpfen
  Zurück/Tipp/Lösung, Zug über `ctx.input(seite)` (wie in app.js). `m` → „Richtig.“ und Antwortbild; `ok` → Text, dann Antwortbild; `w` → Grund, Widerlegung ab der
  Stellung nach dem falschen Zug vorgespielt, zurück zur Frage; sonst → `sonst`. Nach zwei Fehlversuchen Tipp `h`, nach dem dritten die Lösung. Nebenteile und
  `stat`-Schritte laufen als Text mit. Ergebnis `{fertig, fragen:[{nr, versuche, fehl, tipp, erst, geloest}]}`, dazu `ctx.frage(e)` und `ctx.stelle(nr)` (für KU.4).
  `app.js` (nur angefügt): fester Link `#kurs=<id>&zug=<nr>` beim ersten Besuch und bei offener App (`hashchange`); Abspieler und Kurs werden erst dann
  nachgeladen (`import()`, nicht in der Startliste, `sw.js` unberührt), Kurs direkt aus `kurse/<id>.json` (Index ist leer). Tests `tests/kurse-lauf.test.mjs` (8).
  Browser: `tests/kurse-sicht.mjs` (Port 8990), probe-n und probe-e bei 390×800 und 1280×800, hell und dunkel, alles sichtbar (Brett, letzte Blase, Knöpfe,
  kein waagrechtes Scrollen). Bilder angesehen: `/tmp/kurse-sicht/<kurs>-<B>x<H>-<schema>-{film,frage}.png`, bei probe-n dazu `-fehler` und `-widerlegung`.
  Dabei gefunden und behoben: ein neuer Link bei offener App ließ den alten Film weiterlaufen (`alive` des Laufs wird jetzt festgehalten).
  Gate: eigene Tests 33/33 und `check` in Ordnung (Anweisung des Integrators 30.12. 00:14); dazu das Spur-Gate aus dem Prompt bei Last 22: 1595/1595 grün.
- **KU.2, Scheibe 2a** (bereit `9611f7c`, KU.2 abgehakt): Knopf „Selbst spielen“ im Film und an der Frage. Ab der Stellung des aktuellen Bilds zieht der Lernende
  (`ctx.input(K.seite)`); der Gegner antwortet aus `K.ueben[].baum[epd]` (erster Eintrag), sonst über `ctx.engine(fen)` (UCI oder SAN; `app.js` reicht `engine.js`
  mit 400 ms herein), ohne beides ein Hinweis. Ist der Gegner am Zug, zieht er zuerst. Matt/Patt/Remis enden mit einem Satz; „Zurück zum Film“ führt an den
  Anfang desselben Schritts, eine offene Frage bleibt unberührt (`erst` zählt nur Züge an der Frage). Mängel des Integrators (00:32): während einer Frage keine
  Bewertungsleiste (`ctx.wert(null)`, auch nicht nach Fehlversuchen) und keine Notationszeile; Widerlegungszüge mit rotem Pfeil. Tests: `kurse-lauf` 12/12.
  Browser: `tests/kurse-sicht.mjs` um `-selbst` und `-zurueck` erweitert, 2 Kurse × 2 Breiten × hell/dunkel alles sichtbar; Bilder angesehen
  (`/tmp/kurse-sicht/probe-e-390x800-dark-selbst.png`: Gegenzug der Engine auf dem Brett; `probe-n-390x800-light-frage.png`: ohne Leiste und Zugzeile).
  Gate: `node --test tests/*.test.mjs` 1622/1622 grün, `node tools/check.mjs` in Ordnung.
- **KU.4** (bereit `f42b0c1`, Arbeit in `23c1966` und `f42b0c1`, abgehakt): `lernen.js` neu `kursFrage(stand, kat, id, e, karte)`, `kursGesehen(stand, id, nr)`, `kursStand(stand, id, {anzahl})`.
  Karten vom Typ `kurs` aus `Ku.karten(K)` (Kennung `kurs|<id>|<EPD>|<SAN>` stabil), selbsttragend im Stand (fen, san, Frage, Erklärung, Tipp, `ok`, `w`, Kursart),
  weil der Kurs erst beim Abspielen geladen wird; `karteAus` baut sie daraus, Planer und Sitzung nehmen sie wie Fehlerkarten. Gleiche Stellung nie doppelt: steht dort
  eine Zugkarte mit demselben Zug (`kat.karten`, auch ungeübt, Vertiefung und Linien) oder die Karte eines anderen Kurses, wird die Antwort dort gebucht. Note aus dem Film: auf Anhieb 3, nach
  Fehlversuch gelöst 2, Lösung gezeigt 1 (morgen wieder). Film zweimal am Tag: keine zweite Buchung, nur ein Fehler holt die Karte vor. Fortschritt `stand.ku[id] =
  {bis, r:{nr:1|0}}` (letzter Durchgang je Frage). `app.js`: `kursKarte` im Tagesplan (Frage, Zug, `ok`/`w`, Tipp nach zwei, Lösung nach drei Fehlversuchen),
  Film meldet `stelle` (nur `Ln.speichern`, kein voller `save()` je Schritt) und `frage`; beide warten auf `lernen()` (nebenher geladen), damit beim Link-Einstieg nichts verloren geht. `kursLink` über `Ku.ausLink` (eine Quelle).
  Außerhalb der Liste: `kompetenz.js` eine Zeile (`kurs:'eroeffnung'`, Endspielkurs → `endspiel`), sonst fällt `tests/kompetenz.test.mjs` (jede Kartenart braucht eine Kompetenz).
  Tests `tests/kurse-karten.test.mjs` (8, darunter ungeübte Zugkarte und anderer Sollzug). Gate: alle Tests, die `app.js`/`lernen.js`/`kompetenz.js`/`kurse.js` lesen (666/666), `check` in Ordnung. Kein Browserlauf in dieser Scheibe
  (die Kurskarte erscheint erst am Folgetag im Plan; Sichtprüfung mit KU.5).
- **KU.7b (3) Statistik-Tafel** (bereit `d0a00bf`): `kurse.js` neu `tafel(S, epd)` (Zeilen in der Reihenfolge von `stufen[]`, `{k, art, n, wenig, zuege}`; Zug alt
  `[san, anteil, punkte]` und neu `[san, anteil, punkte|null, anzahl]`, `[n]` = zu wenig Partien) und `stufenFuer(K, echt, probe)` (Probedaten nur für Probekurse).
  Abspieler: nach dem Satz des `{stat}`-Schritts `ctx.tafel(zeilen)`, je Stufe 1,5 s mehr Lesezeit, ohne Eintrag nur der Satz. `app.js` lädt `kurse/stufen.json`
  (Probekurs: dazu `probe-stufen.json`) nur, wenn der Kurs einen Statistik-Schritt hat; `kursTafel` zeigt „Online (Lichess-Wertung)“ und „Am Brett (Großmeister)“
  als getrennte Gruppen, je Zeile Stufe, `n` klein, dann je Zug Anteil und Punkte (ohne Punkte die Zahl der Partien des Zugs), am Handy und in der 400-px-Seitenspalte
  zwei Züge (Container-Abfrage), breiter drei. Damit die Tafel bei 390×800 ohne Scrollen passt, stehen die Knöpfe des Films jetzt in einer Reihe (`acts` Art `klein`).
  Probedaten auf alle sieben Stufen erweitert (mit `[n]` und `punkte:null`). Sichtprüfung: `tests/kurse-sicht.mjs` mit Tafel-Bild und 412×790, 66 Ansichten
  sichtbar (Tafel ganz im Gesprächsfeld, kein Zug abgeschnitten). Tests +2 (`kurse-lauf.test.mjs`); Gate: alle Tests, die die geänderten Dateien lesen (510/510), `check` in Ordnung.
  Grenze: Bei sieben vollen Stufen und einem dreizeiligen Satz wird es bei 390×800 knapp; dann rollt das Gesprächsfeld an die Tafel (Satz oben angeschnitten).
- **KU.7b (4) Frage vor der Vertiefung** (bereit `4e37966`): Kommt der Film im Fluss (auch über Vor) an den ersten `tiefer`-Teil, fragt er „Jetzt kommt eine Vertiefung
  für Stufe <n>: „<Titel>“. Willst du sie sehen?“ mit „Zurück“, „Ja, zeigen“, „Nein, weiter“ (eine Reihe). Die Wahl gilt für den Lauf und wird über `ctx.tiefer(wahl)`
  in `stand.ku[id].tiefer` gemerkt (`lernen.js` neu `kursTiefer`); gemerkt = keine Frage mehr. Nein springt dorthin, wo der Kern weitergeht (erstes Bild nach den
  `tiefer`-Teilen, wie `kern`), meldet den letzten übersprungenen Schritt als gesehen (Kurs zählt als ganz gesehen), Zurück und Vor lassen die Vertiefung dann aus;
  Zurück oder ein Link in den Teil spielt ihn ohne Frage. Nach dem Film bietet `app.js` „Vertiefung ansehen“ an (merkt Ja, startet am ersten `tiefer`-Teil). Ohne
  `ctx.tiefer` keine Frage. Tests +5 (`kurse-lauf`, `kurse-karten`, mit gebautem Kurs, dessen Vertiefung in der Mitte liegt); `kurse-sicht.mjs` mit Bild der Frage
  (probe-e, 6 Ansichten sichtbar). Gate: alle Tests, die die geänderten Dateien lesen (685/685), `check` in Ordnung.
- 30.12. KU.7b „Geht das hier?“ (9d3cf15, dazu 9f5d25e: „Noch einmal üben“ danach, Stand übersteht Speichern/Laden): `Kl.uebe(ctx, M, L)` mit `L = Ku.mischung(M, n, zufall, vorn)`; nach dem Film eines Musterkurses bietet die App
  „Geht das hier?“ an. Erst Ja/Nein (Brett nimmt noch keinen Zug), dann Schlüsselzug bzw. besserer Zug; bei `gehtNicht` „Dafür fehlt: …“ mit Feldern und Pfeilen
  der verletzten Bedingung, dann `warum` mit vorgespielter Widerlegung. `Ln.kursMuster` merkt das Ergebnis je Stelle (`stand.ku[id].g`), zuletzt falsche kommen
  zuerst. Tests +6; `kurse-sicht.mjs` mit `KURSE=probe-m` (36 Ansichten sichtbar, Bilder angesehen). Gate: Tests der geänderten Dateien 675/675, `check` in Ordnung.

- **Werkzeugwünsche kf/ka** (bereit `d394e44`): `kurs-pruef --index` schreibt je Eintrag `stufe` und `merkspruch` (Text aus `kurse/merksprueche.json`;
  fehlen sie im Kurs, fehlt das Feld), Musterkurse waren schon drin. `in:` eines Musterkurses darf eine Eröffnung ohne Kurs nennen, wenn sie in
  `kurse/plan/eroeffnungen.json` (Kurse, Kandidaten) oder `linien.json` (`e-<system>`) steht: Info-Zeile, kein Hinweis; unbekannte Kennung bleibt Hinweis.
  Neu in `kurse.js`: `eintrag`, `eroeffnungen(plan, linien)`, `inKurse(M, kurse)` (für den Verweis als Link oder Text). Probelauf `--index` (nicht committet):
  `m-griechisches-geschenk` wird `geprueft`, Index-Test grün.
- **Übungsziel `halten`** (bereit `51022a8`, Wunsch KAI ku-planziel1): Übung `{…, ziel:'halten', zuege, schwelle}` (`schwelle` in Bauern aus Sicht der
  Übungsseite, −10 bis 10; beide Pflicht). Bestanden, wenn die Bewertung nach `zuege` eigenen Zügen nicht unter `schwelle` liegt (endet die Partie vorher: Bewertung am Ende).
  Die Startstellung kommt in `stellungen(K)` (also `--wert` rechnet sie, die Prüfung verlangt den Wert) und darf nicht schon unter der Schwelle liegen.
  Neu `zielText(u)` (gehört zu `texte(K)`) und `haltenErgebnis(u, cp, n, vorbei)`, Klartext ohne Notation und ohne „Remis“. Übungsform jetzt auch in `format.md`
  (Abschnitt Übungen; stand bisher nur in TASKS.md). Der Abspieler spielt Übungen noch nicht als eigene Aufgabe ab (nur „Selbst spielen“ mit `baum`): das kommt mit dem Start
  eines Kurses (KU.3). Gate: alle Tests, die `kurse.js`/`kurse/` lesen (189/189), `kurs-pruef alle` ohne Fehler, `check` in Ordnung.

- **ku-index1 (Integrator 06:17), 679e748f:** Gleicher Satzanfang ist keine Meldung von `quer` mehr, sondern `Ku.anfaenge(Ks)` als Info ohne Wirkung auf den Stand;
  gemeldet nur ab mehr als einem Drittel der Kurse (mindestens 5) oder mehr als dreimal im selben Kurs. `kurs-pruef` zeigt sie als „Info:“. `kurse/index.json` neu erzeugt
  (14 Kurse): alle bisher abgenommenen bleiben `geprueft`, neu `geprueft` auch n-schluesselfelder, n-opposition, n-quadrat, n-damenmatt, n-sechste, n-halten,
  n-turm-grundreihenmatt, m-gabel; `entwurf` e-italienisch (muster-Verweis m-f7-f2 ohne Musterkurs) und n-fern (Merkspruch fehlt). Heute Infos „mehr als dreimal im Kurs“ in
  e-italienisch („der bauer geht nach“ 10×), e-london, n-halten; kursübergreifend keine. Volles Gate 1881/1881, `check` in Ordnung.

- **ku-sicht1 (3), ceaceba6:** Statistik-Tafel in der App: `Ku.tafel(S,ep,{seite})` dreht die Punkte auf die Seite des Lernenden (1 − p, wenn die andere Seite zieht) und
  liefert `von`/`nach` je Zug; `ctx.tafel(zeilen,{seite,ep})`. Kopf „wie oft · Punkte für Weiß/Schwarz“; jede Zeile mit Zahlen ist ein Knopf (aria-pressed), Antippen zeigt ihre
  sichtbaren Züge (am Handy zwei, breit drei) als Pfeile in den Farben der Zugnamen, erneutes Antippen nimmt sie weg; nur solange das Brett die Tafelstellung zeigt.
  Kurstitel im Kurs zweizeilig (`h1.zwei`, 15 px; sichtbar, wenn die Filmleiste fehlt, z. B. „Geht das hier?“, Übung, Pause). `tests/kurse-sicht.mjs`: Tafelkopf, Pfeile
  (in der Pause), `titelGanz` je Bild; `bisEnde` sagt bei weiteren Vertiefungsfragen „Ja, zeigen“ und wartet bis 300 s; Bild `-haengt.png`, wenn das Ende nicht kommt;
  der Nein-Weg entfällt (vermerkt) bei Filmen über 100 Bilder (e-london 208 Bilder: nach 600 s erst bei zwei Dritteln). Sichttest probe-n, probe-e, probe-m, n-turmmatt hell:
  146 ok, 0 FEHL; e-london, m-griechisches-geschenk hell: 90 ok, 0 FEHL. Bekannte Grenze: in der Pause (eine Knopfzeile mehr) passt die Probetafel mit sieben Stufen bei
  412×790 nicht ganz ins Gesprächsfeld (GM-Zeile verdeckt); im Film passt sie. Spur-Gate 1890/1891, einziger Fehler extern (KN.6 n-fern, siehe waits_on); `check` in Ordnung.
- **KU.5 Browserprüfung** (abgehakt): `tests/kurse-sicht.mjs` spielt den bekannten Fehler jetzt für jeden Kurs mit `w` an der ersten Frage (erster Eintrag; probe-n Turm a8 mit Schach,
  probe-e Läufer schlägt h7), prüft, dass der Grund als Blase steht, und wartet nach der Widerlegung auf die Frage. Lauf `KURSE=probe-n,probe-e` bei 390×800, 412×790, 1280×800,
  hell und dunkel: 170 ok, 0 FEHL, kein Seitenfehler. Bilder unter `/tmp/kurse-sicht/<id>-<B>x<H>-<light|dark>-<art>.png` mit art = film, pause, frage, fehler, widerlegung,
  selbst, zurueck, loesung, ende (Link-Einstieg = film beim ersten Besuch und frage über einen neuen Link bei offener App), probe-e dazu tafel, tafel-pfeile, tiefer.
  Angesehen: probe-e-390x800-light-widerlegung, probe-n-412x790-dark-widerlegung, probe-n-1280x800-dark-selbst: nichts überlappt, Text ohne Scrollen lesbar, Brett frei.

- **KU.6 Stimme vorbereiten** (abgehakt, 34548a62): `kurse.js` neu `stimmLuecken(K, {sprueche})` = Texte aus `texte(K)`, die `voice.js segments()` mit genau den
  Clips aus `tools/stimme.mjs` (je Satz zerlegt wie `zeigen.js saetze`, Züge aus `zuege`) nicht zerlegen kann; `kurs-pruef` zeigt sie als „Hinweis (Stimme)“, nie als
  Fehler. Gegenbeispiel im Test: „Warte … Jetzt kommt Sf3.“ (zeigen.js trennt am „…“, voice.js nicht). Heute keine Lücke: Simulation mit dem echten `TEXTE` aus
  `tools/stimme.mjs` über alle 19 Kurse, 1190 Sätze, alle zerlegbar. Sätze je Kurs (`--texte`): e-italienisch 182, e-london 177, m-f7-f2 50, m-gabel 55,
  m-griechisches-geschenk 74, m-grundreihe 64, m-ueberlastung 63, m-zugzwang 79, n-damenmatt 52, n-fern 35, n-halten 40, n-lucena 67, n-opposition 38, n-quadrat 37,
  n-reserve-tempo 27, n-schluesselfelder 48, n-sechste 41, n-turm-grundreihenmatt 16, n-turmmatt 45 (Probe: probe-e 31, probe-m 17, probe-n 15).
  Beobachtung für den Stimm-Agenten: 62 Kurssätze (z. B. „Wie setzt du matt?“, „Lauf sofort los.“) stehen nur in fremden Paketen, weil `kurs()` in `tools/stimme.mjs:122`
  nur aus `kurs-*`-Paketen kopiert; gesprochen werden sie trotzdem (globaler Index), der Kursordner steht dann aber nicht für sich. Volles Gate 1916/1916, `check` in Ordnung.
- **KU.7b (3) Merkspruch auf der Wiederholungskarte** (Arbeit `2bc8f7cd`): `app.js` neu `kursMerk(k)` (lädt `kurse.js` und `kurse/merksprueche.json`, bei `probe-*` die Probedatei,
  Text über `Ku.merkspruch({merksatz:k.merk})`, Fehler → ohne Spruch); `kursKarte` holt ihn beim Öffnen nebenher und zeigt ihn nach dem Lösungssatz als Blase `merk` (gesprochen über `say`),
  richtig wie nach drei Fehlversuchen. Test in `tests/kurse-karten.test.mjs` (Attrappe: Reihenfolge, Fehlversuche, ohne Spruch keine Blase). Kein neuer fester Satz (der Merkspruch steht in `texte(K)`, Clip schon da).
  Nicht im Browser gefahren (Planer wählt die Karte nicht gezielt). Gate 1918/1918 grün, check in Ordnung.
- **ku-ton8 (1) Merksprüche und Index** (Arbeit `4cfb4d79`): acht Merksprüche in `kurse/merksprueche.json` nach den Sachkernen von ka (Status ka Z. 5–8, wiring) und ke
  (Status ke „Sprüche“), sachlich nachgeschärft: m-zugzwang „Hat er keinen Wartezug mehr, schadet ihm jeder Zug sehr.“ (Vorschlag „…verliert“ behauptete zu viel);
  m-f7-f2 „Deckt nur der König f7, greif es mit zwei Figuren an.“; m-ueberlastung „Ein Wächter, zwei Aufgaben: Greif beide an, er hält nur eine.“ (Vorschlag „dient keinem voll“
  widersprach dem Sachkern „erfüllt nur eine“); m-abzug „Zieht der vordere Stein mit Drohung fort, trifft der hintere dort.“; m-bauernhebel „Erst rechnen, dann hebeln: Wem nützt
  die Linie, die sich öffnet?“; n-philidor „Erst die Sechste sperren, nach dem Bauernzug Schach von hinten.“; n-koenigsdurchbruch „Weicht sein König zur Seite, dringt deiner
  auf der anderen ein.“; n-bauernrennen „Zähl die Schritte, dann prüf: Deckt deine neue Dame sein Umwandlungsfeld?“ (Vorschlag hatte 13 Wörter). Alle ≤ 11 Wörter.
  `kurs-pruef --index`: neu `Ku.standNeu` – `geprueft` nur ohne Fehler/Hinweise **und** wenn der Kurs schon `geprueft` war oder mit `--frei=<id>[,<id>]` freigegeben ist;
  neue Kurse kommen als `entwurf` (vorher wurden sie sofort `geprueft`, und jeder spätere Hinweis wäre für ka/ke ein harter Fehler geworden). `--index` mit einer einzelnen
  Kennung bricht jetzt ab (vorher kürzte es den Index auf diesen einen Kurs; ke's wiring nennt genau diesen Aufruf). `kurse/index.json` neu: 24 Kurse, neu als entwurf
  n-bauernrennen, n-koenigsdurchbruch, n-philidor, m-ueberlastung, m-abzug, m-bauernhebel, m-f7-f2, m-zugzwang; die 16 alten unverändert bis auf `schritte`
  (n-fern 27, e-italienisch 90, m-grundreihe 38). Test in tests/kurse-nachtrag.test.mjs. Volles Gate auf dem Commit 1935/1935, 0 Skip; `check` in Ordnung
  (vor dem Commit schlägt nur kurs-film-kern fehl, weil es die Arbeitskopie mit HEAD vergleicht).
- **ku-ton8 (2)** (Arbeit in `9dc1c4ff`): Kurston auf zweite Adresse **vorbereitet**, nichts angelegt oder veröffentlicht. Für Laden, Offline-Speicher und
  Fehlerfall braucht `voice.js` keine Änderung; **Vorladen fehlt** (auf beiden Adressen, nur in voice.js lösbar, als wiring an st/Integrator): `preload('kurs-'+id)`
  sucht nur im Hauptindex, `tools/pakete.mjs` überspringt `kurs-`, `kursTon` holt nur die Indizes. `fetch` läuft quer über Adressen ohnehin im CORS-Modus, `holen`/`pack` fangen Fehler ab, Paketpfade sind relativ zum Index. `sw.js` (kleiner Haken, Nummer und
  Startliste unverändert): `KT` gleich `KURSTON` (wie FASSUNG/C, der Test prüft die Gleichheit), Anfragen unter `KT` werden auch auf fremder Adresse gespeichert
  (Index im App-Speicher, Pakete in `sc-ton-b`), Aufräumen vergleicht Adresse und Ordner (vorher nur den Pfad), anderes Fremdes bleibt ungefiltert.
  `tests/kurse-ton-adresse.test.mjs`: Gleichheit, sw.js-Attrappe mit fremder Adresse, Chromium mit zwei Testservern auf Wegwerf-Ports (zwei Ursprünge; 8990 wird
  im Gate nicht belegt, damit parallele Gates nicht kollidieren): Kurs- und fester Satz von B geladen und gesprochen, Pakete in `sc-ton-b`, Kurs ohne Ordner nicht
  angefragt, B aus → offline aus dem Speicher, B ohne CORS-Kopf → stumm, kein Seitenfehler. Gegenprobe mit altem sw.js: zwei Tests rot. Gate 1941/1941, check in Ordnung.
  Umzug später: beide Konstanten setzen (absolute Adresse mit `/` am Ende; der Test erlaubt das), Server mit `Access-Control-Allow-Origin`. Grenzen: Die Zeile des
  Browsers zu einem CORS- oder Netzfehler in der Konsole lässt sich aus JavaScript nicht unterdrücken; bis das Vorladen da ist, liegen Kurspakete offline nur vor,
  wenn sie schon gesprochen wurden.

## Annahmen (selbst entschieden)

- `in:` gegen `linien.json`: ein System `<id>` gilt als Kennung `e-<id>` (`e-alapin`, aber auch `e-ital`, `e-carovor`, die anders heißen als in der Planliste);
  die Planliste `kurse/plan/eroeffnungen.json` (Kurse und Kandidaten) ist die eigentliche Quelle. Einwände von ka/ke bitte über den Integrator.
- „Hinweis, kein Mangel“ (Wunsch ka) als Info-Zeile des Werkzeugs umgesetzt, nicht als Hinweis: Ein Hinweis hält einen Kurs auf `entwurf`, genau das sollte wegfallen.

- Probekurse heißen `probe-<name>` mit `probe:true` (die Schnittstelle kennt nur `e-`/`n-`); sie stehen nie im Index.
- `pruefe(K, {wert, buch})`: das Modul ist rein, Werkzeug und Tests reichen `book.json` und Werte herein. Ohne Herkunft darf ein Zug nur sein,
  solange Stellung und Zug in `book.json` stehen.
- Herkunft `B` für übliche London-Theoriezüge, die nicht in `book.json` stehen (Probe), `E` für die geprüften Fortsetzungen.
- Werte: nativer Stockfish (`STOCKFISH=$HOME/.local/bin/stockfish`), ein Prozess mit 4 Fäden, 3 s je Stellung, `nice -n 15`.
  Matt aus Sicht von Weiß als `{matt:±n}`; Mattstellungen, Patt und zu wenig Material brauchen keinen Eintrag.
- Zeichen-Toleranzen wie `tests/folgen.test.mjs`; `!?` als Zeichen erlaubt; ein `ok`-Zug darf höchstens 6,5 Punkte verlieren.
- Aussagen-Prüfung bewusst vorsichtig (nur „Figur auf Feld greift/deckt/fesselt … Feld“, „ist matt“, „Schach!“), Grenzen in format.md.
- `link(K, nr)` schreibt immer `&zug=<nr>` (Voreinstellung 1); `nr` ab 1, beide Bilder einer Frage tragen dieselbe Nummer.
- `kurse/index.json` nicht committet (nur Integrator); `stand` = `geprueft`, wenn die Prüfung mit Werten fehlerfrei ist, sonst `entwurf`.
- KU.7a: `pruefe` bleibt bei harten Fehlern (`[]` = gut), die Meldungen des Nachtrags liefern `hinweise()`/`quer()`. „Fehler bei `stand:'geprueft'`“
  heißt: Führt `kurse/index.json` einen Kurs als geprüft, zählen seine Hinweise als Fehler; `geprueft` schreibt das Werkzeug nur ohne Hinweise.
- Falle und Vertiefung sind Nebenteile wie Abweichungen (nicht im Hauptfilm, kein Weiterlaufen von dort); so landet „Nein, weiter“ dort, wo der Kern weitergeht.
- „Richtige Verteidigung als Folge“ als Feld `verteidigung:{s, t}` der Falle. Fehlzug = erster Zug im Teil von der Seite, die hineintappt (davor darf der Köder
  der stellenden Seite stehen); `s` beginnt in der Stellung vor dem Fehlzug. `haeufig.stufe` auch als Schlüssel aus `stufen.json` (`'2500+'`, `'GM'`).
- `haeufig` an der Falle optional (Hinweis, bis `kurse/stufen.json` da ist); Partie-Quelle: `weiss, schwarz, ort, jahr, ergebnis, url` Pflicht.
- `kurse/merksprueche.json` und `kurse/stufen.json` nicht angelegt (KA bzw. SF); Probekurse lesen `probe-merksprueche.json`/`probe-stufen.json`.
  Alter Satz in `merksatz` gilt weiter (Hinweis). Probedaten (Häufigkeiten, Stufenzahlen) sind erfunden und als Probe gekennzeichnet.
- KU.2: Der Zug kommt über `ctx.input(seite)` (gibt `{m}` wie app.js), nicht über ein neues `ctx.zug()`. `ok` zählt als richtig beim ersten Versuch;
  `erst` ist falsch, sobald Tipp oder Lösung genutzt wurden. Wiederholt der Lernende eine Frage (Zurück), zählt nur der erste Durchgang.
  Eigene Sätze des Abspielers (`SAETZE`: „Richtig.“, „Ich zeige dir die Lösung.“) laufen ohne Stimme (KU.6). Der Link verschwindet nach dem Öffnen aus der Adresse, damit Zurück nicht wieder in den Kurs führt.
- Selbst spielen: `engine.js` setzt keine Fäden, Stockfish bleibt bei seiner Voreinstellung (1 Faden), die Grenze „höchstens 4“ hält ohne Änderung an der Shared File.
  Beim Selbstspielen kein `ctx.stelle` (der Fortschritt „gesehen bis“ zählt nur den Film). Aus `baum` immer der erste Zug (vorhersagbar, testbar).
- Vertiefung: Die gemerkte Wahl ersetzt die Frage; der Weg zurück ist „Vertiefung ansehen“ nach dem Film (oder Zurück in den Teil). Die Frage zeigt noch das Brett
  des Schritts davor, nicht die Startstellung der Vertiefung.
- „Geht das hier?“: Die Frage nennt den Titel des Musters, nicht den Zug (sonst wäre der Zug danach geschenkt). Die Herkunft (`aus`) bleibt unsichtbar, weil sie
  oft eine Kurskennung ist. Keine eigene Karte, das Ergebnis lebt nur in `stand.ku[id].g` (ein neuer Kartentyp bräuchte eine Kompetenz in kompetenz.js).
- KU.4: Verlangt eine Zugkarte in derselben Stellung einen anderen Zug als die Kursfrage, entsteht keine Kurskarte (die Frage zählt nur für den
  Fortschritt); zwei Karten mit widersprüchlichem Ziel wären schlimmer. Fortschritt `r` je Frage zeigt den letzten Durchgang, nicht den allerersten.

- **Übungen nach dem Film / halten** (bereit `47fe6d6`, KAI ku-planziel1): nach dem Film Knopf „Selbst üben“ (nur mit `ueben`), Übungen der Reihe nach
  (`Kl.uebung(ctx, u, {nr, von})`, Knöpfe „Neu beginnen“/„Beenden“, Leiste aus, keine Notation; danach Nächste Übung / Noch einmal / Zurück zum Kurs / Fertig).
  Ende als reine Funktion `uebungEnde(u, c, n, m, cp?)`: matt, umwandlung, gewinn (Matt oder ≥ 3 Bauern nach `zuege`), remis (nach `zuege`, sonst 12; nicht unter −2,5),
  halten (`Ku.zielText` vorher, `Ku.haltenErgebnis` danach). Genau eine Bewertung, wenn fällig: `ctx.bewerte` = `rechne(fen,{ms:1500})`, auf Weiß gedreht; Endstellungen ohne Engine.
  Neue Sätze in `SAETZE` und mit Stimme. `format.md` (Abschnitt Übungen). 8 neue Tests in `tests/kurse-lauf.test.mjs` (Inline-Fixtures halten für Weiß und Schwarz).
  Gate: 1739/1740 bei Last 47; der eine Fehler war der Zeittest `tests/kg-gegner.test.mjs` (1244 ms statt < 1 s, fremde Datei), einzeln 12/12 grün. `check` in Ordnung. Browser (Rauchtest, Port 8990): probe-n `#kurs=probe-n&zug=99` → Selbst üben → a1-a7, h1-h8 → „Matt. Geschafft.“, Knöpfe Noch einmal / Zurück zum Kurs / Fertig, Beenden hängt nicht, keine Seitenfehler; Bilder `/tmp/kurse-sicht/ueben-{390-light,1280-dark}-{start,ende}.png` angesehen.

- **KAI ku-ton1** (bereit `252a8ed`): (1) alle festen Sätze aus `SAETZE` in `kurse-lauf.js` gehen über `say(t, farbe)` auch an die Stimme
  (vorher `say(…, null)` = nur Schrift); stumm bleibt nur die Zugzeile eines bewerteten Zugs (`Lxg5!`). `app.js` kursStart: `V.preload('kurs-'+id)` und `V.kursTon?.(id)`.
  (2) `kurse.js` `englisch(t)`; `pruefe` meldet eine englische Figur (`R/N/B/Q` vor einem Feld, `e8=Q`) in einem Satz aus `texte(K)` als Fehler, Texte aus nur einem
  Zug (auch `Rd4?!`) zählen nicht. n-lucena ist schon berichtigt (kein Treffer auf allen Kursen), deshalb gleich Fehler statt Hinweis; `probe-m` hatte selbst „Nxh7“, berichtigt.
  Tests: `Ton: feste Sätze aus SAETZE nie nur als Schrift` (schlägt auf dem alten Stand fehl), Gegenbeispiele in `tests/kurse.test.mjs`.
  Gate schmal (Last 43–64): 561/561 in den 41 Testdateien, die geänderte Dateien lesen; `check` in Ordnung.

- **Integrator ku-regeln1** (bereit `4129d9c`): neu `regeln(K, {plan, linien})` und `deutsch(t)` in `kurse.js`, Hinweise der Gegenlesung, **nie Fehler, auch nicht
  bei `geprueft`, ändern den Stand im Index nicht** (sonst würden die geprüften Kurse und der Index-Test sofort rot). `kurs-pruef` zeigt sie als `Hinweis (Lesung)`.
  (a) deutsche Kurznotation in Sätzen aus `texte(K)` mit Fundstelle (±30 Zeichen); (b) Bedingung ohne `fehlt` in einem `gehtNicht`; (c) `aus` als Kennung/Name aus
  `kurse/plan/eroeffnungen.json` (sonst `linien.json` mit `vor`), Kernstellung muss auf dem Weg von `s` liegen (Zugumstellung zählt), sonst still; (d) „ungedeckt“ +
  Feld mit gedeckter Figur; „niemand schlägt“ / „kann … nicht (zurück)schlagen“ + Feld, auf das vor **und** nach dem Schritt ein Schlagzug geht (Satzteil mit dem
  Stichwort, sonst ganzer Satz); (e) gleiche `q` > 2. Heute auf main 16 Treffer: n-schluesselfelder 8× Notation (`Ke3`, `Ke5`, `Ke4`, `Ke6`, `Kf5`, `Kf7`),
  n-lucena 4× (`Kc5`, `Td4`, `Tf2`, `Ta8`), m-griechisches-geschenk (b) `diagonale`, `springer` (beide „in jedem Beispiel erfüllt“), probe-e `Kh8`, probe-m (b) `laeufer`.
  m-griechisches-geschenk hat keine deutsche Notation mehr; „Französisch“ steht in keiner der beiden Listen, (c) schweigt dort also. (d) trifft auf main nichts
  (rund 20 Sätze mit den Stichwörtern, keiner gemeldet; ob (d) dort echte Fehler übersieht, ist nicht von Hand geprüft). Tests +6 in `tests/kurse-nachtrag.test.mjs` (je Regel ein Gegenbeispiel,
  dazu „kein Wurf über alle Kurse“). Gate: volle Suite 1759/1760 bei Last 32; der eine Fehler `tests/profil.test.mjs` BE.29 (fremde Datei, Zeit) einzeln 29/29 grün; `check` in Ordnung.

- **Eigentümer ku-bilanz1** (nur Ort und Vorschlag, die Stelle liegt in fremden Dateien, nichts geändert): Der Satz entsteht in
  `widerlegung.js:324` `ergebnis(start, ende, a, S)` (Spur WL, `FEST.gewinntFuer`), aufgerufen über `app.js:458` `zeile(fen, pv)` → `Wl.vorschau(f, …)` aus
  `chance()` (`app.js:1227`, „Stark! …“). `start` ist dort die Stellung **nach** dem Fehlzug Sxf7, der geschlagene Bauer f7 fehlt deshalb. Nachgerechnet:
  heute `{art:'figur', n:1, satz:'Schwarz gewinnt einen Läufer und einen Springer für einen Turm.'}`; zählt man ab der Stellung **vor** Sxf7, liefert dieselbe
  Funktion `{art:'nichts', n:0, satz:'Auf dem Brett ist noch kein Material gewonnen.'}`, auch das stimmt nicht. Vorschlag für WL (eine Scheibe mit Test):
  (a) `zeile`/`vorschau` bekommen optional `vor` (Stellung vor dem Fehlzug, in `chance()` die Stellung vor `x.bad`); hat der Fehlzug geschlagen, zählt `ergebnis`
  ab `vor`. Neue Art `tausch`, wenn beide Seiten etwas abgeben und |n| ≤ 1: „Schwarz bekommt Läufer und Springer, Weiß bekam Turm und Bauer. Nach Zählpunkten
  6 gegen 6.“ (b) Nur bei `tausch` und Bewertung ≥ 1,5 Bauern für die Seite ein Grund aus geprüften Merkmalen: Leichtfiguren je Seite (Unterschied ≥ 2),
  Damen noch auf dem Brett (= Mittelspiel), je gegnerischem Turm: offene oder halboffene Linie ja/nein (kein eigener Bauer auf der Linie). Satz
  „Zwei Leichtfiguren sind im Mittelspiel meist stärker als Turm und Bauer“, mit „Der Turm hat noch keine offene Linie“ nur, wenn das Merkmal stimmt;
  am Brett Felder der Leichtfiguren und des Turms markieren. Test: diese Stellung (Sätze wie oben) und ein Gegenbeispiel mit Turm auf offener Linie (ohne
  Turmsatz). Eintrag unter `wiring` im Beiblatt.

- **Integrator ku-sicht1 (1)+(2) stumm**: (1) war schon erledigt: tests/kurse-sicht.mjs läuft bei m-griechisches-geschenk bis zur Vertiefungsfrage
  (Schritt 28 vor dem tiefer-Teil ist keine Frage mehr; 39 Ansichten ok). (2) „Geht das hier?“: nach der Antwort bleibt die Stelle stehen, Knöpfe **Weiter** und
  Beenden (Beenden dort zählt die Stelle schon); bei gehtNicht werden die Felder markiert, die `warum` nennt (`Ku.felderIn`), bevor die Widerlegung läuft; der
  bessere Zug kommt mit grünem Pfeil. Neu in `kurse.js`: `zugWorte(fen, san)` (Zug in Worten ohne Notation), `felderIn(t)`, `bedingungKurz(b)`, Feld `kurz?` je
  Bedingung (höchstens 40 Zeichen, geht in `texte`). **Noch nicht gesprochen**: „Bedingung: …“ statt „Dafür fehlt: …“ und „Besser ist: …“, weil
  `tests/stimme-kurse.test.mjs` „Dafür fehlt: “ fest abfragt und jeden gesprochenen Satz in der Sammlung von `tools/stimme.mjs` verlangt (beides Stimm-Agent,
  Vorschlag unter `wiring`). Tests +3 in tests/kurse-lauf.test.mjs (Weiter wartet, Beenden zählt; Pfeil und Felder; Hilfsfunktionen). Sichttest
  probe-m und m-griechisches-geschenk, 390/412/1280, hell und dunkel: 162 Ansichten ok, Bilder `/tmp/kurse-sicht/*-geht-weiter.png`.
  Gate: 1891/1892, der eine Fehler `tests/kg-warnung.test.mjs` (Zeit 365 ms unter Last, fremde Datei) einzeln 5/5 grün; `check` in Ordnung.
- KU.6: `kurse.js` importiert jetzt `segments`, `moveParts`, `norm` aus `voice.js` (für `stimmLuecken`); kein Zyklus, `app.js` lädt `voice.js` ohnehin, in Node unschädlich (Audio abgefragt). Benennt der Stimm-Agent diese drei um, muss `stimmLuecken` mit.

- **KU.7b (1) Verweis „Das kennst du aus …“** (`81938fe7`): `kurse.js` `verweisAm(K, P, n, index, namen)` (muster des Teils an jedem seiner Bilder und
  des Schritts; Link nur, wenn der Kurs in `kurse/index.json` steht, sonst Text mit dem Namen aus `kurse/plan/muster.json`/`eroeffnungen.json` über `planNamen`;
  ohne Namen kein Verweis; `K.muster` bleibt Kursangabe). `kurse-lauf.js` spricht `SAETZE.kennst` einmal je Teil, nie an einer Frage, und zeigt solange den Knopf
  `SAETZE.zumKurs` → `ctx.verweis(id, nr)`. `app.js` lädt Index und Plannamen nur bei Verweisen; `kursStart(id, ab, zu)` bietet am Ende des Musterkurses
  „Zurück zu „…““ (Hauptknopf) an dieselbe Stelle. Tests +3 in tests/kurse-lauf.test.mjs. Browserprobe 390 und 1280 auf 8990 (Skript /tmp/ku-probe/verweis.mjs):
  e-london Schritt 32 → Satz und Knopf sichtbar → Sprung in m-griechisches-geschenk → Schlusswahl mit „Zurück zu …“ → wieder bei Schritt 32, keine Konsolenfehler.
  Gate 1928/1928, `check` in Ordnung. Neue Sätze `kennst`, `zumKurs` unter `wiring` für den Stimm-Agenten.
  Brett springt nicht (KU.9a): Breite bei Schritt 31 (ohne Knopf), 32 (mit Knopf), an der Frage und danach gleich, 390×800: 360, 412×790: 382, 1280×800: 645.
  `KURSE=e-london OHNE_LISTE=1 node tests/kurse-sicht.mjs`: 79 Ansichten ok, alles sichtbar. Links gehen auch auf Kurse im Stand `entwurf`, wie die Liste „Meisterkurse“.

- **KU.7b (2) „Geht das hier?“ spricht jetzt** (`17d0a176`): bei gehtNicht Überschrift `SAETZE.fehlt='Bedingung: {t}'` mit `Ku.bedingungKurz(b)` (ohne Felder und
  Pfeile der Bedingung, ihr Ja-Satz entfällt), dann `warum` mit Feldern und Widerlegung; nach dem besseren Zug `SAETZE.besser='Besser ist: {z}.'` mit `Ku.zugWorte`
  und grünem Pfeil. `tools/stimme.mjs` sammelt beide schon (KURS.besser gesetzt → nur noch „Bedingung: <kurz>“). `probe-m` Bedingung springer mit `kurz`.
  Test in tests/kurse-lauf.test.mjs angepasst; format.md nachgetragen. Gate 1956/1956, `check` in Ordnung.

- **KU.7b (3) Eröffnungen aus `in` im Musterkurs** (`098411c7`, KU.7 damit `- [x]`): `kurse.js` `inVerweise(K, index, namen)` (`{id, titel, kurs}`; kurzer Name aus
  `planNamen` vor dem Indextitel; Link nur mit Kurs im Index; ohne Namen fällt die Eröffnung weg; kein Musterkurs → `[]`) und `aufzaehlen(titel)`; `planNamen` liest jetzt
  auch `linien.json` `systeme` als `e-<id>` (Pläne gewinnen). `kurse-lauf.js` spricht am ersten Bild ohne Frage einmal `KOMMT_IN` (Vorlage außerhalb von `SAETZE`, Fix `6156d72a`; „Dieses Muster kommt in diesen
  Eröffnungen vor: „Londoner System“, „Colle-System“ und „Alapin-Variante“.“) und zeigt je Eröffnung mit Kurs den Knopf `SAETZE.zumKurs` → `ctx.verweis(id, nr)`
  (Rückweg wie beim Verweis). `app.js` lädt dafür Index, `kurse/plan/*.json` und `linien.json` auch bei Musterkursen. Tests +2 (probe-m: Knopf, Sprung, Text ohne Kurs,
  ohne `ctx.verweis`, ohne `ctx.index`, kein Musterkurs, kein doppeltes „Das kennst du aus“). Browserprobe 390/412/1280 auf 8990 (`/tmp/ku-probe/in.mjs`,
  m-griechisches-geschenk): Satz und Knopf sichtbar, Brettbreite mit und ohne Knopf gleich, Sprung nach e-london, keine Konsolenfehler. Gate 1969/1969, `check` in Ordnung.
  Die Vorlage liegt nicht in `SAETZE` (tools/stimme.mjs gehört st und sammelt jede SAETZE-Zeile ohne STUMM roh ein); gefüllter Satz je Musterkurs unter `wiring`.

## Runde 30.12. (ku-ton8 (1), Sprüche Serie B)

- Merksprüche (Entwurf) nach dem Sachkern in lanes/status/ke.md:
  n-gedeckter-freibauer „Der gedeckte Freibauer wartet: Erst stoppt der König den fernen Bauern.“,
  n-turm-bauer „Erst sperrt der Turm, dann kommt der König: Der Bauer fällt zuletzt.“,
  n-turm-spiess „Schach auf der Linie: Weicht der König, fällt der Turm dahinter.“,
  n-turm-hinter-freibauer „Der Turm gehört hinter den Freibauern, der König an seine Seite.“,
  n-ungleiche-laeufer „König hält den einen Bauern, Läufer den anderen – auf sicheren Feldern.“
- kurse/index.json neu erzeugt (fünf neue Einträge mit Stand entwurf; e-italienisch hat jetzt 135 statt 90 Schritte wegen der neuen Abzweigungen von ka).
- Kursprüfung aller Kurse gut. Gate: 1978/1978, check in Ordnung. Commit f8bc21b3.
- Falle: kurs-film-kern (Test 604) vergleicht den Worktree mit HEAD, also erst committen, dann das Gate laufen lassen.

## Nächster Schritt

30.12.: Zwei neue Kurse auf main ohne Merkspruch und Index-Eintrag, beide in 2fb74a7d nachgetragen.
- m-doppelschach (ka). Sachkern: Ein Doppelschach lohnt sich nur, wenn die Linie hinter dem ziehenden Stein frei ist und seinem König kein Fluchtfeld bleibt. Vorschlag „Zwei Schachs auf einmal – doch zähl die Felder des Königs.“ nicht übernommen: Er beginnt mit „Zwei“ wie m-gabel, und es bleibt offen, wessen König gemeint ist. Eingetragen: „Beim Doppelschach muss sein König ziehen: Zähl zuerst seine freien Felder.“ (11 Wörter).
- n-dame-schlaegt-turm (ke). Sachkern: Den ungedeckten Turm mit Schach schlagen, bevor ein Königszug die eigene Dame kostet; danach hilft der König beim Damenmatt. Vorschlag „Erst den Turm mit Schach kassieren, dann den König hinzuführen.“ nicht übernommen: Er beginnt mit „Erst“ wie fünf Sprüche (n-turm-abtausch-freibauer fast wortgleich), und „den König“ ist offen. Eingetragen: „Schlag den Turm zuerst mit Schach, dann hol deinen König zum Matt.“ (11 Wörter).
- Index neu erzeugt, nur diese beiden Zeilen übernommen (beide entwurf). Die Zeile e-slawisch wieder entfernt (weiter ein harter Fehler: Hauptfilm endet bei Zug 13; kb baut). Kein Test erwartete einen der Sprüche als fehlend.
- Gate: Der erste Lauf hatte einen Fehlschlag in BE.35 (tests/be.test.mjs, zeitabhängig, Load ~40); die Datei allein dreimal grün, der zweite volle Lauf grün.
Bereit ist 2fb74a7d. Das Spur-Gate ist grün (2159 Tests, 0 fail, 3 skip; check ok). Offen in KU: nichts. Neue Kurse auf main bekommen weiter einen Spruch und einen Index-Eintrag.
