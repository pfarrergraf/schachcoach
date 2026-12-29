// MU.1: Auswahl und Schätzrechnung; keine Engine-Urteile oder Lehrtexte.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const sha = text => createHash('sha256').update(text).digest('hex');
const m = (id, name, familie, stufe, faktoren, zeichen, bedingungen, eroeffnungen) => ({
  id: `m-${id}`, name, familie, stufe, zeichen,
  bedingungen: bedingungen.map(([k, kurz]) => ({k, kurz})), in: eroeffnungen,
  lerngewinn: {haeufig: faktoren[0], verlust: faktoren[1], uebertragbar: faktoren[2], geschaetzt: true},
});

// Alle Faktoren sind fachliche Arbeitshypothesen für 1200–1800, keine Messwerte.
// Die Stufe bezeichnet den Einstieg; die spätere Vertiefung darf höher liegen.
export const AUSWAHL = [
  m('gabel', 'Gabel', 'Doppelangriff', 1400, [.45, .35, 1],
    ['Zwei Ziele im Angriff einer Figur', 'König oder ungedeckte Schwerfigur als Ziel'],
    [['ziele', 'Mindestens zwei lohnende Ziele'], ['sicherheit', 'Gabelzug nicht mit Tempo widerlegbar']],
    ['e-italienisch', 'e-caro-kann', 'e-london']),
  m('grundreihe', 'Grundreihe', 'Mattnetz', 1400, [.30, .45, .95],
    ['König hinter eigenen Bauern', 'Turm oder Dame mit Zugang zur letzten Reihe'],
    [['luft', 'Kein nutzbares Fluchtfeld'], ['zugang', 'Eindringfeld erreichbar; Zwischenstellungen prüfen']],
    ['e-caro-kann', 'e-slawisch', 'e-spanisch']),
  m('ueberlastung', 'Überlastung', 'Verteidiger', 1600, [.32, .32, .95],
    ['Eine Figur erfüllt mehrere Deckungsaufgaben', 'Matt- oder Materialdrohung bindet den Verteidiger'],
    [['aufgaben', 'Zwei nicht gleichzeitig erfüllbare Aufgaben'], ['reihenfolge', 'Kein Gegenschach zwischen den Drohungen']],
    ['e-london', 'e-italienisch', 'e-slawisch']),
  m('abzug', 'Abzugsangriff', 'Doppelangriff', 1400, [.28, .34, .95],
    ['Eigene Figur vor einer Linienfigur', 'Ziel hinter dem abziehenden Stein'],
    [['linie', 'Linie nach dem Abzug offen'], ['tempo', 'Abziehende Figur schafft eine zweite Drohung oder rettet sich']],
    ['e-russisch', 'e-italienisch', 'e-caro-kann']),
  m('ablenkung', 'Ablenkung', 'Verteidiger', 1600, [.28, .34, .9],
    ['Ein Verteidiger hält ein wichtiges Feld', 'Schlagangebot entfernt den Verteidiger'],
    [['zwang', 'Ablehnung des Angebots ebenfalls geprüft'], ['ersatz', 'Kein anderer Verteidiger übernimmt die Aufgabe']],
    ['e-italienisch', 'e-london', 'e-schottisch']),
  m('zwischenzug', 'Zwischenzug', 'Zugfolge', 1600, [.30, .30, .95],
    ['Erwartetes Zurückschlagen', 'Schach oder stärkere Drohung verfügbar'],
    [['tempo', 'Zwischendrohung zwingender als die gegnerische'], ['rueckkehr', 'Ursprüngliches Material danach noch rückgewinnbar oder kompensiert']],
    ['e-russisch', 'e-caro-kann', 'e-slawisch']),
  m('spiess', 'Spieß', 'Linienmotiv', 1400, [.25, .35, .9],
    ['Wertvolle Figur vor einem zweiten Ziel', 'Offene Linie oder Diagonale'],
    [['zwang', 'Vorderes Ziel muss weichen'], ['hinten', 'Hinteres Ziel danach nicht ausreichend gedeckt']],
    ['e-spanisch', 'e-caro-kann', 'e-slawisch']),
  m('f7-f2', 'Schwäche f7/f2', 'Königsangriff', 1400, [.35, .27, .8],
    ['Früher Druck gegen f7 beziehungsweise f2', 'König als einziger oder gebundener Verteidiger'],
    [['angreifer', 'Genügend Angreifer oder konkrete Gabeldrohung'], ['flucht', 'Königsflucht und Rückgabe des Materials geprüft']],
    ['e-italienisch', 'e-laeuferspiel', 'e-russisch']),
  m('bauernhebel', 'Bauernhebel', 'Bauernstruktur', 1600, [.50, .18, .95],
    ['Bauernkontakt an einer Kette', 'Linienöffnung durch Vorstoß oder Abtausch'],
    [['ruecknahme', 'Beide Schlagrichtungen berechnet'], ['oeffnung', 'Geöffnete Linie nützt den eigenen Figuren']],
    ['e-caro-vorstoss', 'e-slawisch', 'e-spanisch']),
  m('koenig-im-zentrum', 'König im Zentrum', 'Königsangriff', 1400, [.32, .30, .85],
    ['Unrochierter König', 'Entwicklungsvorsprung und zentrale Hebel'],
    [['linien', 'Zentrum vor der gegnerischen Konsolidierung zu öffnen'], ['opfer', 'Materialgabe durch konkrete Drohungen gedeckt']],
    ['e-italienisch', 'e-schottisch', 'e-mittelgambit']),
  m('hinlenkung', 'Hinlenkung', 'Verteidiger', 1600, [.23, .35, .85],
    ['Zielfeld für Gabel oder Mattnetz', 'Schlagangebot mit Tempo'],
    [['annahme', 'Annahme führt zum Folgemotiv'], ['ablehnung', 'Beste Ablehnung verliert ebenfalls oder rechtfertigt den Zug']],
    ['e-italienisch', 'e-london', 'e-koenigsgambit']),
  m('freibauer', 'Freibauer', 'Bauernstruktur', 1400, [.40, .22, .9],
    ['Kein gegnerischer Bauer vor dem Bauern auf gleicher oder benachbarter Linie', 'Umwandlungsfeld als Ziel'],
    [['blockade', 'Blockade und Königsdistanz geprüft'], ['rennen', 'Gegnerisches Bauernrennen nicht schneller']],
    ['e-caro-kann', 'e-slawisch', 'e-spanisch']),
  m('doppelschach', 'Doppelschach', 'Doppelangriff', 1600, [.16, .45, .85],
    ['Abziehende Figur gibt selbst Schach', 'Linienfigur gibt gleichzeitig Schach'],
    [['doppelt', 'Beide Schachgebote nach dem Zug vorhanden'], ['koenig', 'Alle legalen Königszüge geprüft']],
    ['e-italienisch', 'e-russisch', 'e-koenigsgambit']),
  m('turm-siebte', 'Turm auf der siebten Reihe', 'Turmaktivität', 1600, [.30, .22, .9],
    ['Offene Einbruchslinie', 'Bauern auf der vorletzten Reihe oder abgeschnittener König'],
    [['einbruch', 'Turm sicher auf der siebten beziehungsweise zweiten Reihe'], ['aktivitaet', 'Ziele vorhanden; gegnerisches Gegenspiel geprüft']],
    ['e-slawisch', 'e-caro-kann', 'e-spanisch']),
  m('springervorposten', 'Springervorposten', 'Figurenqualität', 1600, [.38, .18, .9],
    ['Bauerngedecktes Feld im gegnerischen Lager', 'Gegnerischer Bauer kann den Springer nicht leicht vertreiben'],
    [['halt', 'Abtausch oder Bauernhebel gegen den Springer geprüft'], ['wirkung', 'Reale Ziele vom Vorposten erreichbar']],
    ['e-london', 'e-caro-kann', 'e-spanisch']),
  m('fesselung-e-linie', 'Fesselung auf der e-Linie', 'Linienmotiv', 1400, [.25, .28, .85],
    ['Turm oder Dame auf offener e-Linie', 'Figur vor König oder Dame auf der e-Linie'],
    [['bindung', 'Abzug öffnet Schach oder verliert das Ziel'], ['druck', 'Zusätzlicher Angriff auf den gefesselten Stein möglich']],
    ['e-russisch', 'e-italienisch', 'e-schottisch']),
  m('ungleiche-rochaden', 'Königsangriff bei ungleichen Rochaden', 'Königsangriff', 1600, [.24, .30, .8],
    ['Könige auf verschiedenen Flügeln', 'Bauernvorstöße mit Linienöffnung'],
    [['tempo', 'Eigener Angriff erreicht ein konkretes Ziel rechtzeitig'], ['zentrum', 'Gegnerische Öffnung im Zentrum geprüft']],
    ['Sizilianisch: Drachenvariante', 'Französisch', 'Damengambit']),
  m('dauerschach', 'Dauerschach als Rettung', 'Verteidigung', 1600, [.18, .40, .85],
    ['Offener gegnerischer König', 'Schachserie trotz Materialnachteil'],
    [['zyklus', 'Schachserie gegen alle Königsfluchten aufrechtzuerhalten'], ['schutz', 'Kein Schachblock oder Damentausch beendet die Serie']],
    ['e-koenigsgambit', 'e-schottisch', 'Sizilianisch: Alapin']),
  m('laeuferpaar', 'Läuferpaar', 'Figurenqualität', 1600, [.40, .15, .9],
    ['Zwei Läufer gegen Läufer und Springer oder zwei Springer', 'Öffnungsfähiges Zentrum'],
    [['raum', 'Beide Läufer erhalten wirksame Diagonalen'], ['stabilitaet', 'Keine dauerhafte Blockade oder akute Taktik dagegen']],
    ['e-spanisch', 'e-slawisch', 'Damengambit']),
  m('schlechter-laeufer', 'Schlechter Läufer', 'Figurenqualität', 1600, [.36, .16, .9],
    ['Eigene festgelegte Bauern auf Läuferfarbe', 'Wenige aktive Diagonalen'],
    [['festgelegt', 'Bauernkette nicht kurzfristig mit günstigem Hebel zu lösen'], ['aufgabe', 'Defensive Rolle des Läufers vor Abtausch berücksichtigen']],
    ['e-caro-vorstoss', 'Französisch', 'e-slawisch']),
  m('offene-linie', 'Offene Linie besetzen', 'Turmaktivität', 1400, [.44, .14, .9],
    ['Linie ohne Bauern', 'Turmzug oder Verdopplung möglich'],
    [['eindringen', 'Einbruchsfeld oder konkretes Angriffsziel'], ['kontrolle', 'Abtauschfolge auf der Linie und Gegenspiel geprüft']],
    ['e-caro-kann', 'e-slawisch', 'e-spanisch']),
  m('offene-h-linie', 'Offene h-Linie', 'Königsangriff', 1600, [.18, .32, .8],
    ['h-Linie offen oder durch Schlagzug zu öffnen', 'Gegnerischer König am Königsflügel'],
    [['zugang', 'Turm oder Dame erreicht die h-Linie'], ['flucht', 'Flucht über Zentrum und Verteidiger am Einbruchsfeld geprüft']],
    ['e-london', 'Sizilianisch: Drachenvariante', 'e-koenigsgambit']),
  m('isolierter-damenbauer', 'Isolierter Damenbauer', 'Bauernstruktur', 1800, [.28, .20, .8],
    ['d-Bauer ohne eigene Bauern auf c- und e-Linie', 'Aktive Figuren oder Blockadefeld vor dem Bauern'],
    [['aktivitaet', 'Entwicklung und Linienaktivität kompensieren die Schwäche'], ['hebel', 'Vorstoß d4–d5 beziehungsweise d5–d4 konkret möglich oder verhindert']],
    ['Damengambit: Tarrasch', 'Caro-Kann: Panow', 'Sizilianisch: Alapin']),
  m('schwache-felderfarbe', 'Schwache Felderfarbe', 'Felderschwächen', 1800, [.30, .18, .8],
    ['Mehrere ungedeckte Felder gleicher Farbe', 'Passender Läufer fehlt oder ist abgetauscht'],
    [['zugang', 'Eigene Figuren erreichen die schwachen Felder'], ['dauer', 'Bauern können die Felder nicht günstig zurückkontrollieren']],
    ['e-beschleunigter-drache', 'e-caro-kann', 'Französisch']),
  m('opfer-e6-f7', 'Opfer auf e6/f7', 'Königsangriff', 1800, [.18, .30, .75],
    ['Kontakt gegen e6 oder f7', 'Läufer, Springer oder Turm mit Zugang'],
    [['kompensation', 'Konkreter Angriff oder Materialrückgewinn gegen beste Annahme'], ['ablehnung', 'Beste Ablehnung ebenfalls berechnet']],
    ['e-italienisch', 'Französisch', 'Sizilianisch: Scheveningen']),
  m('griechisches-geschenk', 'Griechisches Geschenk', 'Königsangriff', 1600, [.16, .34, .7],
    ['Läuferdiagonale b1–h7 beziehungsweise b8–h2', 'Rochierter König mit Bauer auf h7 beziehungsweise h2'],
    [['diagonale', 'Läufer erreicht h7/h2 mit Schach'], ['springer', 'Springer erreicht g5/g4 mit Tempo'],
      ['dame', 'Dame erreicht h5/h4 rechtzeitig'], ['f6', 'Kein wirksamer Springer-Verteidiger auf f6/f3'],
      ['g5', 'Springerzug nach g5/g4 nicht günstig zu schlagen'], ['flucht', 'Königswege über g6/f5 beziehungsweise g3/f4 konkret geprüft'],
      ['zentrum', 'Rolle des Bauern e5/e4 und der Läuferdiagonale c1–h6 beziehungsweise c8–h3 geprüft'],
      ['verteidigung', 'Annahme, Ablehnung, Kg8 und Kg6 jeweils mit bester Fortsetzung berechnet']],
    ['e-london', 'Französisch', 'Colle-System', 'Damengambit', 'Sizilianisch: Alapin']),
  m('ersticktes-matt', 'Ersticktes Matt', 'Mattnetz', 1600, [.10, .45, .7],
    ['König von eigenen Steinen eingeschlossen', 'Springer mit Schachzug zum König'],
    [['flucht', 'Alle Fluchtfelder blockiert oder gedeckt'], ['schlagen', 'Mattgebender Springer nicht schlagbar; Opferablehnung geprüft']],
    ['e-italienisch', 'e-caro-kann', 'Budapester Gambit']),
  m('minoritaetsangriff', 'Minoritätsangriff', 'Bauernstruktur', 1800, [.18, .20, .75],
    ['Bauernminorität gegen Bauernmehrheit am Flügel', 'Carlsbader Struktur oder vergleichbare Hebel'],
    [['schwaeche', 'Hebel schafft angreifbaren rückständigen oder isolierten Bauern'], ['gegenangriff', 'Gegnerischer Zentrums- oder Königsangriff nicht schneller']],
    ['Damengambit: Abtausch', 'Caro-Kann: Abtausch', 'Nimzoindisch: Carlsbader Struktur']),
  m('blockade', 'Blockade', 'Bauernstruktur', 1800, [.25, .16, .8],
    ['Angreifbarer Bauer mit freiem Feld davor', 'Springer oder König als Blockadefigur'],
    [['halt', 'Blockadefigur nicht günstig vertreibbar'], ['freiheit', 'Eigene Figuren bleiben aktiv; kein überlegener Hebel dagegen']],
    ['Französisch', 'Damengambit: Tarrasch', 'Sizilianisch: Alapin']),
  m('rueckstaendiger-bauer', 'Rückständiger Bauer', 'Bauernstruktur', 1800, [.24, .17, .8],
    ['Bauer hinter den Nachbarbauern', 'Vorrückfeld vom Gegner kontrolliert'],
    [['fixieren', 'Bauer kann nicht günstig vorstoßen oder abtauschen'], ['angreifen', 'Halboffene Linie oder Figurenweg zum Bauern verfügbar']],
    ['Sizilianisch: Sweschnikow', 'Französisch', 'e-spanisch']),
  m('zugzwang', 'Zugzwang', 'Verteidigung', 2000, [.12, .32, .7],
    ['Jeder Zug gibt eine Deckung oder ein Schlüsselfeld auf', 'Wenige freie Tempozuege'],
    [['vollstaendig', 'Alle legalen Wartezüge geprüft'], ['tempo', 'Zugrecht, Opposition und Bauernreserven berücksichtigt']],
    ['e-caro-kann', 'e-slawisch', 'e-spanisch']),
  m('festung', 'Festung', 'Verteidigung', 2200, [.08, .40, .65],
    ['Materielles Ungleichgewicht ohne Einbruchsfeld', 'Stabile Blockade und Wartezüge'],
    [['durchbruch', 'Alle Bauernhebel und Opferdurchbrüche geprüft'], ['halten', 'Verteidigungsaufstellung gegen Zugzwang haltbar']],
    ['e-caro-kann', 'e-spanisch', 'Damengambit']),
];

// Nur beobachtbare Zugspuren, keine automatische Anerkennung eines Motivs.
export const SPUREN = [
  {id: 'm-f7-f2', san: '^[BNRQ]xf[27][+#]?$', motiv: null},
  {id: 'm-griechisches-geschenk', san: '^Bxh[27]\\+$', motiv: null},
  {id: 'm-opfer-e6-f7', san: '^[BNRQ]x(e6|f7|e3|f2)[+#]?$', motiv: null},
  {id: 'm-gabel', san: null, motiv: 'Gabel'},
];

export function zaehle(human, traps, spuren = SPUREN) {
  return spuren.map(({id, san, motiv}) => {
    const muster = san && new RegExp(san);
    let stellungen = 0, zugbesuche = 0;
    if (muster) for (const [n, zuege] of Object.values(human)) {
      const treffer = zuege.filter(([zug]) => muster.test(zug));
      if (treffer.length) stellungen++;
      for (const [, anteil] of treffer) zugbesuche += n * anteil;
    }
    const t = traps.filter(x => motiv ? x.motiv === motiv : muster.test(x.punish || ''));
    return {id, san, motiv, stellungen: san ? stellungen : null,
      zugbesuche: san ? Math.round(zugbesuche) : null,
      fallen: t.length, fallenBesuche: t.reduce((n, x) => n + x.n, 0)};
  });
}

export function erstelle() {
  const h = read('human.json'), t = read('traps.json');
  const muster = structuredClone(AUSWAHL).map(x => ({...x,
    gewicht: x.lerngewinn.haeufig * x.lerngewinn.verlust * x.lerngewinn.uebertragbar,
  })).sort((a, b) => b.gewicht - a.gewicht || a.id.localeCompare(b.id, 'en'))
    .map((x, i) => ({...x, rang: i + 1}));
  return {v: 1, stand: 'auswahl', quelle: {
    zielwertung: [1200, 1800], messwertung: [1200, 1499],
    dateien: [{datei: 'human.json', sha256: sha(h)}, {datei: 'traps.json', sha256: sha(t)}],
    gesamt: JSON.parse(h)['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -'][0],
    grenzen: ['Nur frühe Stellungen; keine Stichprobe für 1500–1800.',
      'Keine vollständigen Motivlabels oder Ergebnisdaten je Motiv; alle Rangfaktoren geschätzt.',
      'Zugspuren sind keine geprüften Motive; Zugbesuche aus gerundeten Anteilen näherungsweise.',
      'Stellungs- und Fallenbesuche überlappen; weder summieren noch als Partienhäufigkeit ausgeben.'],
  }, rechnung: {
    formel: 'haeufig * verlust * uebertragbar',
    haeufig: 'Geschätzter Partienanteil mit lehrreicher Gelegenheit, 0 bis 1; beide Farben, 1200–1800.',
    verlust: 'Geschätzte verlorene Gewinnaussicht beim Verkennen der Gelegenheit, 0 bis 1; keine Centipawns.',
    uebertragbar: 'Geschätzter Nutzwert über Eröffnungen und Phasen, 0 bis 1; 1 = sehr breit.',
    gleichstand: 'Kennung aufsteigend',
  }, zaehlung: zaehle(JSON.parse(h), JSON.parse(t)), muster};
}

export function dokument(plan) {
  const zahl = x => x.toFixed(5);
  return `# Musterkatalog – Auswahl MU.1

${plan.muster.length} Muster; Stichpunkte, Bedingungen und Schätzrechnung. Keine Lehrtexte oder Merksprüche.
Stand: Auswahl. Noch keine geprüften Stellungen, Engine-Urteile oder Partiebezüge.
Nächste Abnahme: MU.2, Pilot \`m-griechisches-geschenk\`; erst danach bereit melden.

## Rechnung und Grenzen

Rang absteigend nach \`haeufig × verlust × uebertragbar\`, bei Gleichstand Kennung aufsteigend.
${plan.rechnung.haeufig}
${plan.rechnung.verlust}
${plan.rechnung.uebertragbar}
Alle drei Faktoren sind fachliche Schätzungen, keine kalibrierten Wahrscheinlichkeiten.
Beispiel Gabel: 0,45 × 0,35 × 1 = 0,1575. Das Produkt ist eine Auswahlhilfe, keine Erfolgsprognose.
Die Startstufe bezeichnet den Einstieg; weder universelle Wertungsgrenze noch Obergrenze der Vertiefung.
Grundmotive beginnen bei 1400, Strukturabwägungen bei 1800; Zugzwang bei 2000 und Festung bei 2200.
Eine pauschale Einstufung auf 2500 ist für diese Grundmotive nicht begründet.

Quellen: \`human.json\` (${plan.quelle.gesamt} Ausgangspartien) und \`traps.json\`;
Lichess 1200–1499, ohne Bullet. SHA-256 im JSON. Zielbereich der Schätzung: 1200–1800.
Die Rangfaktoren werden nicht aus den folgenden Zugspuren abgeleitet.

${plan.quelle.grenzen.map(s => `- ${s}`).join('\n')}

## Zählbare Teilbeobachtungen

Je SAN-Regel: Anzahl passender EPDs und Summe \`n × Zuganteil\` aus human, zuletzt gerundet.
Bei Fallen: Treffer auf \`punish\`; bei Gabel exaktes vorhandenes Label \`motiv=Gabel\`.
Fallenbesuche = Summe \`n\` der Treffer, ohne Gewichtung mit der Fehlzughäufigkeit.
Ein Schlag auf f7 ist weder automatisch ein Opfer noch ein korrektes Motiv.
Die Bxh7+/Bxh2+-Spur beweist insbesondere kein griechisches Geschenk.
Ein fehlender Treffer bedeutet keine Abwesenheit des Motivs.

| Kennung | Regel (SAN oder Label) | EPDs | Zugbesuche ≈ | Fallen | Fallenbesuche |
| --- | --- | ---: | ---: | ---: | ---: |
${plan.zaehlung.map(z => `| ${z.id} | ${z.san ? z.san.replaceAll('|', '\\|') : 'motiv=' + z.motiv} | ${z.stellungen ?? '–'} | ${z.zugbesuche ?? '–'} | ${z.fallen} | ${z.fallenBesuche} |`).join('\n')}

## Rang und Rechnung

H = Häufigkeit; V = Verlust an Gewinnaussicht; Ü = Übertragbarkeit. Alle geschätzt.

| Rang | Kennung | Muster | Familie | Einstieg | H | V | Ü | H × V × Ü |
| ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
${plan.muster.map(x => `| ${x.rang} | ${x.id} | ${x.name} | ${x.familie} | ${x.stufe} | ${x.lerngewinn.haeufig} | ${x.lerngewinn.verlust} | ${x.lerngewinn.uebertragbar} | ${zahl(x.gewicht)} |`).join('\n')}

## Erkennungszeichen, Bedingungen und Übertragung

${plan.muster.map(x => `### ${x.rang}. ${x.name} (${x.id})

Zeichen: ${x.zeichen.join('; ')}.

${x.bedingungen.map(b => `- ${b.k}: ${b.kurz}`).join('\n')}

Eröffnungen: ${x.in.join('; ')}.
`).join('\n')}
## Noch offene Belege

MU.2: je fünf ähnliche positive und negative Stellungen, mindestens vier Eröffnungen,
London in beiden Gruppen, Tiefe 26 / MultiPV 3, beste Verteidigung einschließlich Kg6 und Kg8,
belegte Partie für den Piloten. Die London-Hauptfolge liegt noch nicht in der gelesenen
Eröffnungsauswahl; bei der Pilotarbeit erneut gegen main abgleichen.
MU.3–MU.5: weitere Stellungen, Gegenbeispiele und Partiebezüge je Familie sowie deren Abnahme.
Für keine Familie ist bisher eine Partie belegt; Quellenfelder bleiben bis dahin weg.

Erzeugen: \`node tools/kurs-muster.mjs\`. Prüfen: \`node tools/kurs-muster.mjs --check\`.
Keine zusätzlichen Abhängigkeiten, kein Netz und keine Engine für MU.1.
`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const plan = erstelle();
  const files = [['kurse/plan/muster.json', JSON.stringify(plan, null, 2) + '\n'],
    ['docs/meisterkurse/muster.md', dokument(plan)]];
  if (process.argv.includes('--check')) {
    for (const [file, text] of files) if (read(file) !== text) throw new Error(`${file}: neu erzeugen`);
    console.log(`MU.1: ${plan.muster.length} Muster, Auswahl und Rechnung aktuell.`);
  } else {
    for (const [file, text] of files) {
      mkdirSync(new URL('./', new URL(file, root)), {recursive: true});
      writeFileSync(new URL(file, root), text);
    }
    console.log(`MU.1: ${plan.muster.length} Muster geschrieben; alle Rangfaktoren geschätzt.`);
  }
}
