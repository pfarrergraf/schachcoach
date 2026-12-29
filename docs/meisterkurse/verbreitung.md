# Meisterkurse: Wege der Verbreitung

Stand: 29.12.2026. Alle Quellen wurden an diesem Tag abgerufen; die Nummern in eckigen Klammern verweisen auf die Liste am Ende. „Nicht belegt“ heißt: in den offiziellen Quellen nicht gefunden, also vor einer Entscheidung selbst prüfen.

Frage: Lassen sich 220 lange Videos samt Kurzfassungen später per API bei YouTube einstellen, oder ist eine eigene Seite für das interaktive Lernen der leichtere Weg?

## Kurzantwort

- Hochladen per API ist möglich und seit 2026 deutlich leichter als früher: Die Sperre auf „privat“ für ungeprüfte Projekte ist aufgehoben, ein Upload kostet 1 Einheit in einem eigenen Topf mit 100 Uploads pro Tag [Q1][Q2][Q3].
- Die Interaktion selbst lässt sich bei YouTube nicht einbauen. Ein Brett zum Mitspielen gibt es dort nicht; möglich sind Kapitel, Karten, Endkarten und Links.
- Die eigene statische Seite kann genau das, was YouTube fehlt, und sie kann das YouTube-Video einbetten und mit dem Brett verbinden [Q14].
- Es ist also kein Entweder-oder: YouTube bringt Reichweite, die eigene Seite ist der Ort des Lernens.

## 1. Hochladen per YouTube Data API v3

Die Annahme „10.000 Einheiten am Tag, 1.600 je Upload“ ist überholt. Die Änderungen laut Änderungsverlauf [Q1]:

| Datum | Änderung |
|---|---|
| 04.12.2025 | Kosten eines Uploads von etwa 1.600 auf etwa 100 Einheiten gesenkt |
| 01.06.2026 | Eigene Kontingenttöpfe für `videos.insert` und `search.list` |
| 02.11.2026 | Uploads aus ungeprüften Projekten nicht mehr auf „privat“ beschränkt |

Heutiger Stand [Q2][Q4]:

| Aufruf | Kosten | Topf |
|---|---|---|
| `videos.insert` | 1 je Aufruf | eigener Topf, Standard 100 pro Tag (und 100 pro Minute) je Projekt |
| `videos.update` | 50 | allgemeiner Topf, 10.000 Einheiten pro Tag |
| `thumbnails.set` | 50 | allgemeiner Topf |
| `captions.insert` | 400 | allgemeiner Topf |
| `playlistItems.insert`, `playlists.insert` | je 50 | allgemeiner Topf |
| `commentThreads.insert` | 50 | allgemeiner Topf |

Die Tageskontingente werden um Mitternacht pazifischer Zeit zurückgesetzt [Q2].

Was das ergibt (eigene Rechnung aus den Zahlen oben):

- Nur Video mit Metadaten: bis 100 Uploads pro Tag.
- Video, Vorschaubild und Playlist-Eintrag: 100 Einheiten je Video, also ebenfalls bis 100 pro Tag.
- Zusätzlich eine Untertitelspur: 500 Einheiten je Video, also 20 Videos pro Tag. Die Untertitel sind der Engpass, nicht der Upload.
- 440 Uploads (220 lang, 220 kurz) mit allem Zubehör: 220.000 Einheiten, rechnerisch 22 Tage bei voller Ausnutzung.

Kanalseitige Grenze: YouTube begrenzt, wie viele Videos ein Kanal in 24 Stunden hochladen darf, und zwar über Rechner, Mobilgerät und API zusammen. Eine Zahl nennt die Hilfe nicht; die Grenze hängt von Land und Kanalgeschichte ab, Verwarnungen senken sie [Q5]. Der Zugang zu den erweiterten Funktionen kann sie anheben [Q6]. Die tatsächliche Zahl für einen neuen Kanal ist nicht belegt.

Technische Eckdaten: höchstens 256 GiB je Datei; ohne Angabe von `status.privacyStatus` wird das Video öffentlich [Q4]. Der Wert sollte deshalb immer ausdrücklich gesetzt werden.

## 2. Ungeprüfte Projekte und Audit

- Die Regel vom 28.07.2020 (Uploads ungeprüfter Projekte bleiben privat, bis ein Audit bestanden ist) wurde am 02.11.2026 aufgehoben [Q1]. Die Audit-Seite sagt ausdrücklich, dass für öffentliche oder nicht gelistete Uploads innerhalb des Standardkontingents kein Audit nötig ist [Q3].
- Einzelne Uploads können je nach Kontoeinstellung des Kanals trotzdem zunächst privat sein [Q1].
- Ein Audit ist nur noch nötig, wenn mehr als das Standardkontingent gebraucht wird. Der Weg ist das Formular „Audit and Quota Extension“; geprüft wird die Einhaltung der Nutzungsbedingungen [Q3].
- Dauer des Audits: nicht belegt. Die Seite sagt nur, man melde sich „so bald wie möglich“ [Q3]. Welche Unterlagen das Formular verlangt, ist auf der Seite nicht beschrieben (nicht belegt).
- YouTube darf jederzeit prüfen und ein Projekt, das 90 Tage am Stück ungenutzt bleibt, einschränken oder ihm die Zugangsdaten entziehen [Q7].

Für 220 Videos reicht das Standardkontingent. Ein Audit-Antrag ist nach heutigem Stand nicht erforderlich.

Hinweis: Die Aufhebung ist erst wenige Wochen alt. Ein einzelner Probe-Upload als „nicht gelistet“ zeigt, ob sie beim eigenen Projekt greift.

## 3. Was per API gesetzt werden kann

| Angabe | Weg | Hinweis |
|---|---|---|
| Titel | `snippet.title` | höchstens 100 Zeichen [Q8] |
| Beschreibung | `snippet.description` | höchstens 5.000 Zeichen [Q8] |
| Tags | `snippet.tags` | zusammen höchstens 500 Zeichen [Q8] |
| Kategorie | `snippet.categoryId` | [Q8] |
| Sprache | `snippet.defaultLanguage`, `snippet.defaultAudioLanguage` | Sprache des Textes und der Tonspur [Q8] |
| Kapitelmarken | Zeitstempel in der Beschreibung | kein eigenes Feld; Regeln siehe unten [Q8][Q9] |
| Vorschaubild | `thumbnails.set` | JPEG oder PNG, bis 50 MiB; erst nach Ende der Verarbeitung aufrufen; seit 03.11.2026 auch für Shorts [Q1][Q10] |
| Playlists | `playlists.insert`, `playlistItems.insert` | [Q2] |
| Untertitel | `captions.insert` | Datei muss Zeitangaben enthalten, bis 20 MiB; Pflichtfelder Video, Sprache, Name [Q11] |
| Planung | `status.publishAt` | nur bei Status „privat“ und nur, wenn das Video noch nie veröffentlicht war [Q8] |
| „Für Kinder“ | `status.selfDeclaredMadeForKids` | [Q8] |
| Veränderte oder synthetische Inhalte | `status.containsSyntheticMedia` | seit 30.10.2024; meint realistisch wirkende Inhalte [Q1][Q8] |
| Benachrichtigung der Abonnenten | Parameter `notifySubscribers` | bei Massen-Uploads auf `false` stellbar [Q4] |

Regeln für Kapitel: erster Zeitstempel 00:00, mindestens drei Zeitstempel in aufsteigender Folge, jedes Kapitel mindestens 10 Sekunden. Kapitel zählen zu den erweiterten Funktionen des Kanals [Q6][Q9].

Vorschaubilder setzen einen bestätigten Kanal voraus (Telefonnummer); es gibt ein Tageslimit ohne genannte Zahl [Q6][Q12].

KI-Stimme: Offenlegen muss, wer realistisch wirkende, mit KI erzeugte oder veränderte Inhalte zeigt, etwa eine echte Person, die etwas sagt, was sie nie gesagt hat. Nicht offenlegungspflichtig sind unter anderem klar unrealistische oder animierte Inhalte, Hilfe bei Drehbuch und Titel und das Klonen der eigenen Stimme. Eine neutrale Vorlesestimme über einem animierten Brett ist in der Hilfe nicht ausdrücklich geregelt (nicht belegt); nach dem Wortlaut spricht mehr gegen als für eine Pflicht. Die Offenlegung allein schränkt laut YouTube weder Reichweite noch Einnahmen ein, wiederholtes Verschweigen kann Folgen haben [Q13]. Im Zweifel offenlegen.

## 4. Was nicht per API geht

Die API-Referenz kennt keine Ressource und kein Feld für Endkarten, Infokarten, das Anpinnen von Kommentaren oder Shorts [Q8][Q15].

| Funktion | Stand |
|---|---|
| Endkarten | nur in YouTube Studio; Video mindestens 25 Sekunden, Platz in den letzten 5 bis 20 Sekunden, bis zu vier Elemente; Link auf fremde Seite nur im Partnerprogramm; nicht bei „Für Kinder“ [Q16] |
| Infokarten | nur in YouTube Studio; bis zu fünf je Video; Link auf fremde Seite nur im Partnerprogramm; nicht bei „Für Kinder“ [Q17] |
| Angepinnter Kommentar | Schreiben per API möglich (`commentThreads.insert`), Anpinnen nicht; Anpinnen ist eine erweiterte Funktion [Q6][Q15] |
| Short oder langes Video | kein Feld; es entscheidet das Format: quadratisch oder hochkant und höchstens drei Minuten ergibt ein Short, Querformat bleibt ein langes Video [Q18] |
| Links in der Beschreibung langer Videos | klickbar nur mit erweiterten Funktionen [Q6][Q19] |
| Links in Beschreibung und Kommentaren von Shorts | nicht klickbar [Q19] |
| „Zugehöriges Video“ beim Short | nur in YouTube Studio, nur mit erweiterten Funktionen, Ziel ist ein eigenes öffentliches oder nicht gelistetes Video [Q20] |

Folgen für die Planung:

- Eine hochkant gebaute Kurzfassung bis drei Minuten wird von selbst ein Short. Länger als eine Minute ist heikel, sobald ein Urheberrechtsanspruch auf dem Short liegt, etwa wegen Musik: Dann wird es weltweit gesperrt [Q18].
- Ein Short kann nicht direkt auf die eigene Seite verlinken. Der Weg führt über das zugehörige lange Video und von dort über die Beschreibung zur Seite.
- Endkarten, Infokarten, angepinnter Kommentar und zugehöriges Video bleiben Handarbeit in YouTube Studio. Ob sich dort Vorlagen auf viele Videos zugleich anwenden lassen, ist nicht belegt.
- Die erweiterten Funktionen (Kanalgeschichte oder Bestätigung per Ausweis oder Video) sind die wichtigste Voraussetzung: ohne sie keine klickbaren Links, keine Kapitel, kein angepinnter Kommentar [Q6].

## 5. Interaktivität

Auf YouTube selbst gibt es Kapitel, Infokarten, Endkarten, Links in Beschreibung und Kommentaren und das zugehörige Video bei Shorts [Q9][Q16][Q17][Q19][Q20]. Für Beiträge (dort liegen die Umfragen) läuft seit 16.11.2026 eine API-Ressource `posts` im Pilotbetrieb; Näheres ist nicht belegt [Q1]. Ein Brett zum Mitspielen im Video ist in keiner Quelle vorgesehen.

Auf der eigenen Seite verbindet die IFrame Player API Video und Brett [Q14]:

- `seekTo(sekunden)` springt an eine Stelle, `getCurrentTime()` liefert die laufende Zeit, `playVideo()` und `pauseVideo()` steuern die Wiedergabe.
- Ereignisse: `onReady` und `onStateChange` (spielt, pausiert, beendet, puffert). Ein Ereignis für den Zeitfortschritt gibt es nicht; die Seite muss die Zeit selbst regelmäßig abfragen.
- Damit geht beides: Das Video läuft und das Brett zieht mit; oder der Lernende klickt einen Zug und das Video springt an die passende Stelle.

Bedingungen der Einbettung [Q7][Q21]:

- Spieler mindestens 200 × 200 Pixel, empfohlen mindestens 480 × 270.
- Nichts darf den Spieler überdecken, auch nicht seine Bedienelemente. Das Brett gehört neben oder unter das Video, nicht darüber.
- Keine Veränderung des Spielers, kein Trennen von Bild und Ton, kein Herunterladen oder Zwischenspeichern der Videos.
- Die Herkunftsangabe (Referer) darf nicht unterdrückt werden; YouTube muss als Quelle erkennbar bleiben.
- Selbsttätiges Abspielen erst, wenn mehr als die Hälfte des Spielers sichtbar ist, und nur ein solcher Spieler je Seite.
- Die Entwicklerrichtlinien verlangen eine Datenschutzerklärung, die die YouTube-API-Dienste nennt, und genau ein API-Projekt je Anwendung. Für das eigene Upload-Werkzeug gilt: Der Kanalinhaber behält die letzte Entscheidung über alles, was veröffentlicht wird.

## 6. Risiken bei Richtlinien und Einnahmen

Die Richtlinie heißt seit 15.07.2025 „inauthentic content“ (vorher „repetitious content“) und erfasst ausdrücklich wiederholte und massenhaft erzeugte Inhalte [Q22].

- Nicht für Einnahmen zugelassen: gleichförmige Inhalte mit geringem Lehrwert und kaum Abwandlung von Video zu Video; KI-Inhalte nach allgemeinen Schablonen, die wie Massenware wirken.
- Zugelassen: gleicher Vor- und Abspann bei verschiedenem Hauptteil; Reihen mit ähnlichem Aufbau, wenn jedes Video ein eigenes Thema hat.
- KI-Stimmen und Vorlesestimmen nennt die Seite nicht eigens.

Bedeutung für 220 gleich gebaute Lehrvideos: Der gemeinsame Aufbau ist erlaubt, solange jedes Video eine eigene Stellung, einen eigenen Gedanken und einen eigenen Erklärtext hat. Gefährlich wird es, wenn die Videos austauschbar wirken. Ob eine Prüfung im Einzelfall so urteilt, ist nicht belegbar. Betroffen wären die Einnahmen; für die reine Veröffentlichung nennt die Richtlinie keine Folgen. Gestaffeltes Veröffentlichen über Wochen statt 220 Videos an wenigen Tagen ist vorsichtig, als Regel aber nicht belegt.

## 7. Eigene Website

Eine statische Seite ohne Server kann das Brett zum Mitspielen, den Lernfortschritt im Browser, feste Links und die Einbettung der Videos leisten. Das alles liegt in der Hand des Projekts und braucht keine Erlaubnis Dritter.

Suchmaschinen:

- Google unterstützt Fragmente in Adressen in der Regel nicht, wenn sie den Inhalt bestimmen [Q23]. Ein Link `…/#kurs=<id>&zug=<n>` führt Menschen ans Ziel, wird aber nicht als eigene Seite gefunden. Jeder Kurs braucht zusätzlich eine eigene Adresse mit eigenem Text, beim Bauen erzeugt.
- `VideoObject` gehört auf eine Seite, auf der das Video angesehen werden kann. Pflicht sind `name`, `thumbnailUrl` und `uploadDate`; empfohlen `description`, `duration` und `embedUrl`. Sprungmarken lassen sich mit `Clip` auszeichnen, bei YouTube-Videos genügen dafür auch die Zeitstempel in der Beschreibung [Q24].
- Die Google-Darstellung für Lernvideos (`LearningResource`) wurde 2025 eingestellt, die Dokumentation am 09.09.2025 entfernt [Q25]. Die Auszeichnung schadet nicht, bringt bei Google aber keine eigene Darstellung mehr.
- Eine Sitemap wird empfohlen [Q24].

Grenzen des Hostings:

| | GitHub Pages [Q26][Q27] | Cloudflare Pages [Q28][Q29] |
|---|---|---|
| Größe der Seite | höchstens 1 GB | keine Gesamtgrenze genannt |
| Größe je Datei | Git warnt ab 50 MiB, sperrt ab 100 MiB | 25 MiB |
| Anzahl Dateien | keine Grenze genannt | 20.000 (kostenlos) |
| Datenverkehr | weiche Grenze 100 GB pro Monat | Abrufe statischer Dateien kostenlos und unbegrenzt |
| Bauvorgänge | weiche Grenze 10 pro Stunde, nicht bei eigenem Actions-Ablauf | 500 pro Monat (kostenlos) |
| Sonstiges | nicht als kostenloses Hosting für ein Online-Geschäft gedacht | 100 Projekte je Konto |

Warum Videos einbetten statt selbst hosten: 220 lange Videos passen nicht in 1 GB (das wären rund 4,5 MB je Video), und bei Cloudflare Pages scheitert ein Video in voller Auflösung an 25 MiB je Datei. Dazu kämen Datenverkehr, mehrere Auflösungen und ein eigener Spieler. Eingebettet trägt YouTube diese Last, und die Aufrufe zählen dort.

Für Kursseiten, Bretter und Drehbuchdaten reichen beide Dienste aus. Sobald mit den Kursen Geld verdient werden soll, ist die Einschränkung von GitHub Pages zu beachten [Q26].

## 8. Andere Orte für interaktives Schachlernen

Lichess-Studien [Q30][Q31][Q32]:

- Die offizielle API kann Studien anlegen (höchstens 30 neue pro Tag), PGN in eine Studie einlesen, Züge eines Kapitels ersetzen, Kapitel löschen und Studien als PGN ausgeben. Nötig ist ein Zugriffsschlüssel mit dem Recht `study:write`.
- Beim Einlesen lässt sich die Art des Kapitels wählen, darunter `gamebook`, die interaktive Lektion.
- Eine Studie fasst höchstens 64 Kapitel. 220 Lektionen brauchen also mindestens vier Studien.
- Immer nur eine Anfrage zugleich; bei Antwort 429 mindestens eine Minute warten.
- Kein Video, keine eigene Stimme, keine eigene Gestaltung; die Lektion ist ein Brett mit Textkommentaren. Wie gut die Kommentare eines Drehbuchs als Lektion wirken, ist nicht geprüft.

Chessable [Q33]: geschlossene Plattform. Ein Kurs wird dort zuerst privat fertiggestellt und dann zur Freigabe eingereicht; das Einreichen verlangt eine PRO-Mitgliedschaft, Moderatoren prüfen die Qualität. Titelträger sollen sich direkt melden. Vertragsbedingungen, Erlösanteil, Ausschließlichkeit und eine API für Autoren sind nicht belegt.

## 9. Vergleich

| | YouTube allein | Eigene Seite allein | Beides verbunden | Lichess-Studien |
|---|---|---|---|---|
| Reichweite | hoch, Suche und Empfehlungen | gering, muss erst gefunden werden | hoch, mit Weg zur Seite | mittel, nur Schachspieler dort |
| Interaktivität | keine am Brett | voll | voll | Brett ja, Video und Stimme nein |
| Aufwand Erstaufbau | gering bis mittel | mittel (Kursseiten, Sitemap) | mittel bis hoch | gering |
| Laufender Aufwand | Handarbeit je Video in Studio | gering | Summe aus beidem | gering |
| Automatisierbarkeit | Upload und Metadaten ja; Endkarten, Karten, Anpinnen nein | vollständig | wie die Teile | weitgehend per API |
| Abhängigkeit | hoch (Regeln, Kontingente, Kanalstatus) | gering | mittel; die Seite bleibt, wenn der Kanal ausfällt | hoch (fremde Plattform, 64 Kapitel) |
| Kosten | keine | keine bis gering (Domain) | keine bis gering | keine |

Die Einträge zu Reichweite und Aufwand sind Einschätzungen, keine belegten Zahlen.

## 10. Empfehlung

Die Fakten tragen den vermuteten Weg, mit einer Berichtigung: Das Audit ist kein Hindernis mehr. Die Hürde ist der Zugang des Kanals zu den erweiterten Funktionen.

1. Die eigene Seite ist das Zuhause der Interaktion. Je Kurs entsteht eine eigene auffindbare Seite mit Text, eingebettetem Video, Brett und `VideoObject`; dazu eine Sitemap. Der Link `#kurs=<id>&zug=<n>` bleibt der Sprung an die genaue Stelle.
2. YouTube ist das Schaufenster. Jedes lange Video trägt in der Beschreibung die Kapitel als Zeitstempel und je Kapitel den Link zur passenden Stelle. Beides entsteht aus dem Drehbuch und wird per API gesetzt.
3. Auf der Kursseite koppelt die IFrame Player API Video und Brett in beide Richtungen. Das Brett steht neben dem Spieler, nie darüber.
4. Kurzfassungen hochkant und höchstens drei Minuten, besser unter einer Minute, ohne fremde Musik. Jedes Short bekommt in Studio das lange Video als zugehöriges Video.
5. Zuerst zehn bis zwanzig Videos von Hand oder halbautomatisch hochladen, bis Format, Titel und Beschreibungsmuster stehen. Erst dann das Upload-Werkzeug bauen. Untertitel auf mehrere Tage verteilen, weil sie das Kontingent bestimmen.
6. Über Wochen gestaffelt veröffentlichen (`publishAt`) und jedem Video einen eigenen Lehrinhalt geben.
7. Lichess-Studien höchstens als Zugabe für einzelne Kurse, nicht als Hauptweg.
8. Ein Audit erst beantragen, wenn das Standardkontingent wirklich nicht reicht.

### Was der Eigentümer selbst entscheiden oder tun muss

In dieser Nacht wurde nichts angelegt: kein Kanal, kein Google-Cloud-Projekt, kein Zugang, kein Antrag, keine Domain, kein Upload.

- Kanal: anlegen oder vorhandenen wählen, Telefonnummer bestätigen, erweiterte Funktionen freischalten (Ausweis, Video oder Kanalgeschichte).
- Google-Cloud-Projekt: genau eines für das Upload-Werkzeug, mit Datenschutzerklärung. Die Bedingungen des Zustimmungsbildschirms für ein privat genutztes Werkzeug sind nicht belegt und vor dem Bau zu prüfen.
- Probe-Upload als „nicht gelistet“, um die Aufhebung der Privat-Sperre und das Kanal-Tageslimit am eigenen Fall zu sehen.
- „Für Kinder“: je Video entscheiden. Mit dieser Angabe entfallen Endkarten und Infokarten [Q16][Q17].
- KI-Stimme: entscheiden, ob offengelegt wird.
- Einnahmen: entscheiden, ob das Partnerprogramm ein Ziel ist. Davon hängen Links in Karten und Endkarten ab und die Frage, ob GitHub Pages der richtige Ort bleibt.
- Domain: eigene Adresse ja oder nein. Sie macht einen späteren Umzug zwischen GitHub Pages und Cloudflare Pages unsichtbar für alle gesetzten Links.
- Audit-Antrag: derzeit nicht nötig.

## Quellen

Alle abgerufen am 29.12.2026.

- [Q1] YouTube Data API, Änderungsverlauf: https://developers.google.com/youtube/v3/revision_history
- [Q2] Kontingentkosten: https://developers.google.com/youtube/v3/determine_quota_cost
- [Q3] Kontingent und Audits: https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits
- [Q4] `videos.insert`: https://developers.google.com/youtube/v3/docs/videos/insert
- [Q5] Häufige Fehler beim Hochladen, Tageslimit: https://support.google.com/youtube/answer/10383400?hl=en
- [Q6] Zugang zu Funktionen (Standard, mittel, erweitert): https://support.google.com/youtube/answer/9890437?hl=en
- [Q7] Entwicklerrichtlinien der API-Dienste: https://developers.google.com/youtube/terms/developer-policies
- [Q8] Ressource `videos`: https://developers.google.com/youtube/v3/docs/videos
- [Q9] Videokapitel: https://support.google.com/youtube/answer/9884579?hl=en
- [Q10] `thumbnails.set`: https://developers.google.com/youtube/v3/docs/thumbnails/set
- [Q11] `captions.insert`: https://developers.google.com/youtube/v3/docs/captions/insert
- [Q12] Eigene Vorschaubilder: https://support.google.com/youtube/answer/72431?hl=en
- [Q13] Offenlegung von KI-Inhalten: https://support.google.com/youtube/answer/14328491?hl=en
- [Q14] IFrame Player API: https://developers.google.com/youtube/iframe_api_reference
- [Q15] API-Referenz, Übersicht der Ressourcen: https://developers.google.com/youtube/v3/docs
- [Q16] Endkarten: https://support.google.com/youtube/answer/6388789?hl=en
- [Q17] Infokarten: https://support.google.com/youtube/answer/6140493?hl=en
- [Q18] Shorts bis drei Minuten: https://support.google.com/youtube/answer/15424877?hl=en
- [Q19] Links für Zuschauer: https://support.google.com/youtube/answer/13748639?hl=en
- [Q20] Zugehöriges Video bei Shorts: https://support.google.com/youtube/answer/14075157?hl=en (nur über die Suche gelesen, Seite selbst nicht geöffnet)
- [Q21] Erforderliche Mindestfunktionen: https://developers.google.com/youtube/terms/required-minimum-functionality
- [Q22] Richtlinien zur Monetarisierung von Kanälen: https://support.google.com/youtube/answer/1311392?hl=en
- [Q23] Google Suche, Aufbau von Adressen: https://developers.google.com/search/docs/crawling-indexing/url-structure
- [Q24] Google Suche, strukturierte Daten für Videos: https://developers.google.com/search/docs/appearance/structured-data/video
- [Q25] Google Suche, Lernvideos (Hinweis auf Einstellung): https://developers.google.com/search/docs/appearance/structured-data/learning-video
- [Q26] Grenzen von GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- [Q27] Große Dateien bei GitHub: https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
- [Q28] Grenzen von Cloudflare Pages: https://developers.cloudflare.com/pages/platform/limits/
- [Q29] Cloudflare Pages, Preise der Functions: https://developers.cloudflare.com/pages/functions/pricing/
- [Q30] Lichess-API, Beschreibung (Abschnitt Studien): https://github.com/lichess-org/api/blob/master/doc/specs/lichess-api.yaml
- [Q31] Lichess-API, PGN in Studie einlesen: https://github.com/lichess-org/api/blob/master/doc/specs/tags/studies/api-study-studyId-import-pgn.yaml
- [Q32] Lichess-Quelltext, Kapitelgrenze: https://github.com/lichess-org/lila/blob/master/modules/study/src/main/Study.scala
- [Q33] Chessable, Kurs veröffentlichen: https://support.chessable.com/en/articles/9032310-how-can-i-publish-a-course

Die Seite https://lichess.org/api ließ sich nicht abrufen (Antwort 403); benutzt wurde die offizielle API-Beschreibung im Lichess-Repository.
