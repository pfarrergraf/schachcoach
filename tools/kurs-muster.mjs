// MU: Auswahl, Schätzrechnung und fortsetzbare Pilotprüfung; keine Lehrtexte.
import {readFileSync, writeFileSync, mkdirSync, existsSync, renameSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Chess} from '../chess.js';
import {open} from './engine.mjs';
import {aussagen} from '../kurse.js';
import {beziehung} from '../zeigen.js';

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
    [['luft', 'Kein nutzbares Fluchtfeld'], ['zugang', 'Schlagen und Dazwischenziehen widerlegen den Einbruch nicht']],
    ['e-caro-kann', 'e-slawisch', 'e-spanisch']),
  m('ueberlastung', 'Überlastung', 'Verteidiger', 1600, [.32, .32, .95],
    ['Ein Stein erfüllt mehrere Deckungsaufgaben', 'Matt- oder Materialdrohung bindet den Verteidiger'],
    [['aufgaben', 'Beide Aufgaben des Verteidigers benennen'], ['reihenfolge', 'Rücknahme, Ablehnung und wirksame Zwischenzüge prüfen']],
    ['e-london', 'e-italienisch', 'e-slawisch']),
  m('abzug', 'Abzugsangriff', 'Doppelangriff', 1400, [.28, .34, .95],
    ['Eigene Figur vor einer Linienfigur', 'Ziel hinter dem abziehenden Stein'],
    [['linie', 'Linie nach dem Abzug offen'], ['tempo', 'Abziehende Figur schafft eine zweite Drohung oder rettet sich']],
    ['e-russisch', 'e-italienisch', 'e-caro-kann']),
  m('ablenkung', 'Ablenkung', 'Verteidiger', 1600, [.28, .34, .9],
    ['Ein Verteidiger hält ein wichtiges Feld', 'Schlagangebot entfernt den Verteidiger'],
    [['zwang', 'Nach jeder Annahme ist der geplante Folgeschritt möglich und gewinnt'], ['ersatz', 'Keine zweite Annahme erhält die ursprüngliche Deckung']],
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
    [['deckung', 'Feld f7 beziehungsweise f2 nur vom König gedeckt'], ['angreifer', 'Ein zweiter eigener Stein stützt den Schlag']],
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
    [['annahme', 'Königsannahme ermöglicht das geplante Doppelschach'], ['alternativen', 'Andere Annahmen und Ausweichzüge retten die Stellung nicht']],
    ['e-italienisch', 'e-london', 'e-koenigsgambit']),
  m('freibauer', 'Freibauer', 'Bauernstruktur', 1400, [.40, .22, .9],
    ['Kein gegnerischer Bauer vor dem Bauern auf gleicher oder benachbarter Linie', 'Umwandlungsfeld als Ziel'],
    [['blockade', 'Kein gegnerischer Bauer oder König stoppt den Vorstoß durch Schlagen'], ['rennen', 'Gegnerisches Bauernrennen nicht schneller']],
    ['e-caro-kann', 'e-slawisch', 'e-spanisch']),
  m('doppelschach', 'Doppelschach', 'Doppelangriff', 1600, [.16, .45, .85],
    ['Abziehende Figur gibt selbst Schach', 'Linienfigur gibt gleichzeitig Schach'],
    [['doppelt', 'Beide Schachgebote nach dem Zug vorhanden; der angegriffene Schachgeber darf nicht geschlagen werden'], ['koenig', 'Alle legalen Königszüge geprüft; nach jedem folgt Matt']],
    ['e-italienisch', 'e-russisch', 'e-koenigsgambit', 'e-schottisch']),
  m('turm-siebte', 'Turm auf der siebten Reihe', 'Turmaktivität', 1600, [.30, .22, .9],
    ['Offene Einbruchslinie', 'Bauern auf der vorletzten Reihe oder abgeschnittener König'],
    [['einbruch', 'Einbruchsfeld sicher: Kein Schlagabtausch auf dem Feld gewinnt den Turm'], ['aktivitaet', 'Ziele auf der Reihe, und der Gegner hat kein schnelleres Gegenspiel wie Schach oder Abzug']],
    ['e-caro-kann', 'e-spanisch', 'e-italienisch']),
  m('springervorposten', 'Springervorposten', 'Figurenqualität', 1600, [.38, .18, .9],
    ['Bauerngedecktes Feld im gegnerischen Lager', 'Gegnerischer Bauer kann den Springer nicht leicht vertreiben'],
    [['halt', 'Kein gegnerischer Bauer auf einer benachbarten Linie kann das Feld erreichen'], ['deckung', 'Ein eigener Bauer deckt den Springer; Rücknahmen geprüft']],
    ['e-london', 'e-caro-kann', 'e-spanisch']),
  m('fesselung-e-linie', 'Fesselung auf der e-Linie', 'Linienmotiv', 1400, [.25, .28, .85],
    ['Turm oder Dame auf offener e-Linie', 'Figur vor König oder Dame auf der e-Linie'],
    [['bindung', 'Hinter dem Springer oder Läufer steht König oder wertvollerer Stein, Wegziehen öffnet die Linie'], ['druck', 'Zusätzlicher Angriff gewinnt den Stein im Schlagabtausch']],
    ['e-russisch', 'e-philidor', 'e-vierspringer']),
  m('ungleiche-rochaden', 'Königsangriff bei ungleichen Rochaden', 'Königsangriff', 1600, [.24, .30, .8],
    ['Könige auf verschiedenen Flügeln', 'Bauernvorstöße mit Linienöffnung'],
    [['tempo', 'Eigener Angriff erreicht ein konkretes Ziel rechtzeitig'], ['zentrum', 'Gegnerische Öffnung im Zentrum geprüft']],
    ['Sizilianisch: Drachenvariante', 'Französisch', 'Damengambit']),
  m('dauerschach', 'Dauerschach als Rettung', 'Verteidigung', 1600, [.18, .40, .85],
    ['Offener gegnerischer König', 'Schachserie trotz Materialnachteil'],
    [['zyklus', 'Schachserie gegen alle Königsfluchten aufrechtzuerhalten'], ['schutz', 'Kein Schachblock oder Damentausch beendet die Serie'],
      ['notlage', 'Ohne die Schachserie ist die eigene Stellung verloren; ein ungedeckter Stein zum Schlagen gewinnt mehr als Remis']],
    ['e-koenigsgambit', 'e-schottisch', 'e-spanisch', 'e-wien']),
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
    [['diagonale', 'Läufer erreicht h7/h2 mit Schach'], ['springer', 'Nach Annahme ist Sg5+/Sg4+ legal'],
      ['dame', 'Nach Springerabzug ist Dh5/Dh4 legal; Verteidigung vorher berechnen'], ['f6', 'Kein wirksamer Springer-Verteidiger auf f6/f3'],
      ['g5', 'Falls Lxg5/Lxg4 legal: Rücknahme und Fortsetzung müssen den Angriff erhalten'], ['flucht', 'Königswege über g6/h6/f5 beziehungsweise g3/h3/f4 konkret geprüft'],
      ['zentrum', 'Bauer e5/e4 kontrolliert f6/f3; freie Diagonalen des Läufers c1/f4 beziehungsweise c8/f5 und Königsflucht über f5/f4 einzeln prüfen'],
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
  // Endspielmuster (mu-patt1); endspiele: Kennungen aus kurse/plan/endspiele.json.
  {...m('patt', 'Patt als Rettung', 'Verteidigung', 1600, [.08, .45, .6],
    ['König ohne legalen Zug, eigene Bauern blockiert', 'Letzte bewegliche Schwerfigur kann sich mit Schach aufdrängen'],
    [['zugrecht', 'Nach Wegfall der Opferfigur hat die Verteidigung keinen legalen Zug und steht nicht im Schach'],
      ['annahme', 'Jede Annahme des Opfers ergibt Patt oder Dauerschach; Ablehnung und Ausweichen des Königs geprüft'],
      ['ausweg', 'Geht nicht, wenn die stärkere Seite ein Feld freigeben oder mit einem Ruhezug das Patt vermeiden kann']],
    ['e-caro-kann', 'e-slawisch', 'e-london']),
    endspiele: ['n-patt-damenopfer', 'n-patt-turmopfer', 'n-matt-statt-patt']},
  {...m('unterverwandlung', 'Unterverwandlung', 'Umwandlung', 1800, [.02, .40, .5],
    ['Bauer auf der vorletzten Reihe', 'Damenumwandlung setzt patt, verliert gegen Schach oder lässt eine Gabel aus'],
    [['dame', 'Damenumwandlung konkret geprüft: Patt, Schach des Gegners oder verlorener Gewinn'],
      ['figur', 'Turm vermeidet das Patt beziehungsweise Springer gibt Schach oder Gabel'],
      ['ausweg', 'Geht nicht, wenn die Dame dasselbe erreicht oder der Bauer vorher geschlagen wird']],
    ['e-caro-kann', 'e-spanisch', 'e-london']),
    endspiele: ['n-turmunterverwandlung', 'n-springerunterverwandlung-schach', 'n-springerunterverwandlung-gabel']},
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

// Breitere Zählung: EPDs, in denen ein passender Zug legal ist, gespielt oder nicht. Keine Besuchssumme:
// eine Partie durchläuft viele solche EPDs und würde mehrfach zählen.
export function gelegenheiten(human, san) {
  const muster = new RegExp(san);
  return {gelegenheiten: Object.keys(human).filter(epd => new Chess(epd + ' 0 1').moves().some(z => muster.test(z))).length};
}

// Je Paar genau eine veränderte Figurenstellung; die s-Folgen bleiben legal.
export const PILOTPAARE = [
  {id:'london', aus:'e-london', fehlt:'g5', unterschied:'h-Bauer h4 statt h3; auf g5 Rücknahme mit Öffnung der h-Linie',
    s:'d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 b6 e4 Be7 e5 Nd7 h4 Bb7',
    nein:'h4', ersatz:'h3'},
  {id:'franz-b4', aus:'Französisch', fehlt:'g5', unterschied:'Schwarzer Läufer b4 statt e7; von e7 kann er auf g5 schlagen',
    s:'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 Bb4 Bd3 O-O', nein:'Bb4', ersatz:'Be7'},
  {id:'colle', aus:'Colle-System', fehlt:'g5', unterschied:'h-Bauer h4 statt h3; auf g5 Rücknahme mit Öffnung der h-Linie',
    s:'d4 d5 Nf3 Nf6 e3 e6 Bd3 Be7 h4 O-O Nbd2 c5 c3 Nc6 e4 cxd4 e5 Nd7 cxd4 b6 a3 Bb7',
    nein:'h4', ersatz:'h3'},
  {id:'alapin', aus:'Sizilianisch: Alapin', fehlt:'g5', unterschied:'Schwarzer Läufer b4 statt e7; von e7 kann er auf g5 schlagen',
    s:'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 e6 cxd4 Nc6 Bd3 Bb4+ Nc3 O-O', nein:'Bb4+', ersatz:'Be7'},
  {id:'franz-h4', aus:'Französisch', fehlt:'g5', unterschied:'h-Bauer h4 statt h3; auf g5 Rücknahme mit Öffnung der h-Linie',
    s:'e4 e6 d4 Nf6 Bd3 Nc6 Nf3 Be7 h4 O-O e5 Nd5', nein:'h4', ersatz:'h3'},
  // Weitere Bedingungen (mu-vielfalt). Mit ja: nur Gegenbeispiel, Partner ist die geht-Stellung jenes Paares.
  {id:'colle-f6', ja:'colle', aus:'Colle-System', fehlt:'f6', unterschied:'Schwarzer Springer e8 statt c6; von e8 kann ein zweiter Springer nach f6',
    s:'d4 d5 Nf3 Nf6 e3 e6 Bd3 Be7 h4 O-O Nbd2 c5 c3 Nc6 e4 cxd4 e5 Nd7 cxd4 b6 a3 Bb7', nein:'Nc6', ersatz:'Ne8',
    warumNein:'Nach Kg8 Dh5 gehen Springer e8 und d7 nach f6; nach exf6 deckt wieder ein Springer auf f6 h7 und h5'},
  {id:'london-flucht', ja:'london', aus:'e-london', fehlt:'flucht', unterschied:'Schwarzer Springer h5 statt d7; er deckt f4 und greift Lg3 an',
    s:'d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 b6 e4 Be7 e5 Nd7 h4 Bb7', nein:'Nd7', ersatz:'Nh5',
    warumNein:'König flieht nach Sg5+ auf h6; Springer h5 deckt f4, Lf4 mit Abzug durch Sxe6+ fehlt'},
  {id:'alapin-dame', aus:'Sizilianisch: Alapin', fehlt:'dame', unterschied:'Weiße Dame e2 statt b3; nur von e2 erreicht sie h5',
    s:'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 e6 cxd4 Nc6 Bd3 Bb4+ Nc3 O-O Qe2 b6', nein:'Qe2', ersatz:'Qb3',
    warumJa:'Dame e2 erreicht h5 über f3 und g4; Läufer b4 deckt g5 nicht',
    warumNein:'Dame b3 erreicht h5 nicht; nach Sg5+ Kg8 fehlt Dh5'},
];

// Zusätzliche Zweige je fehlender Bedingung, nach Lxh7+ Kxh7 Sg5+ (N).
// Kg8 und Kg6 rechnet jede Stellung; der Mechanismus ist der beste Zug im Zweig.
const N = ['Bxh7+', 'Kxh7', 'Ng5+'];
export function zweigeFuer(fehlt) {
  const z = [[...N, 'Kg8'], [...N, 'Kg6']];
  if (fehlt === 'g5') z.push([...N, 'Bxg5']);
  if (fehlt === 'f6') z.push([...N], [...N, 'Kg8', 'Qh5']);
  if (fehlt === 'flucht' || fehlt === 'dame') z.push([...N]);
  return z;
}
export const MECHANISMUS = {
  f6: [['Bxh7+ Kxh7 Ng5+', /^Kg8$/], ['Bxh7+ Kxh7 Ng5+ Kg8 Qh5', /^N[a-h]?f6$/]],
  flucht: [['Bxh7+ Kxh7 Ng5+', /^K[gh]6$/]],
  dame: [['Bxh7+ Kxh7 Ng5+', /^Kg8$/]],
};

export function spiele(s, fen) {
  const c = fen ? new Chess(fen) : new Chess();
  for (const m of typeof s === 'string' ? s.split(/\s+/).filter(Boolean) : s) c.move(m);
  return c;
}
const wert = cp => Math.abs(cp) >= 9000
  ? {matt: Math.sign(cp) * (10000 - Math.abs(cp)) / 10} : {cp};
export const centi = w => w.cp ?? Math.sign(w.matt) * (10000 - Math.abs(w.matt) * 10);
function sanPV(fen, pv) {
  const c = new Chess(fen);
  return pv.map(m => c.move({from:m.slice(0,2), to:m.slice(2,4), promotion:m.slice(4)||undefined}).san);
}

// Nur auf expliziten Aufruf. Kein Netzwerk, keine GPU, kein Rückfall auf .cache/.
// Der Aufrufer startet mit nice -n 15; genau ein Prozess, höchstens vier Fäden.
async function rechenwerk(ordner, depth = 26) {
  mkdirSync(ordner, {recursive:true});
  const exe = process.env.STOCKFISH;
  if (!exe || !exe.startsWith('/') || !existsSync(exe)) throw new Error('STOCKFISH: absoluten nativen Enginepfad angeben');
  const engineSha256 = sha(readFileSync(exe));
  const engine = await open({exe, threads:4, hash:256});
  const motor = {sha256:engineSha256, t:depth, multi:3, threads:4, nice:15,
    sicht:'weiss', matt:'Matt in Zügen; positiv für Weiß', klarGewinnCp:200};
  async function rechnung(fen) {
    const key = sha(JSON.stringify({fen, ...motor}));
    const file = join(ordner, key + '.json');
    if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
    console.log(`rechne t${depth}: ${fen}`);
    const rows = await engine.analyse(fen, {depth, multi:3});
    if (rows.length !== Math.min(3, new Chess(fen).moves().length) || rows.some(r => r.depth < depth)) throw new Error('Unvollständige MultiPV-Rechnung');
    const sign = new Chess(fen).turn() === 'w' ? 1 : -1;
    const result = {fen, t:depth, multi:3, varianten:rows.map(r => ({
      wert:wert(sign * r.cp), t:r.depth, folge:sanPV(fen, r.pv),
    }))};
    writeFileSync(file + '.tmp', JSON.stringify(result, null, 2) + '\n');
    renameSync(file + '.tmp', file);
    return result;
  }
  return {engine, motor, rechnung};
}

export async function rechnePilot(ordner, {depth = 26} = {}) {
  const {engine, motor, rechnung} = await rechenwerk(ordner, depth);
  const geht = [], gehtNicht = [];
  try {
    for (const p of PILOTPAARE) for (const positiv of [true, false]) {
      if (positiv && p.ja) continue;
      const s = positiv ? p.s : p.s.split(' ').map(m => m === p.nein ? p.ersatz : m).join(' ');
      const c = spiele(s), fen = c.fen(), vorher = await rechnung(fen);
      c.move('Bxh7+');
      const opfer = await rechnung(c.fen());
      const zweige = [];
      for (const prefix of positiv ? zweigeFuer() : zweigeFuer(p.fehlt)) {
        const b = spiele(prefix, fen);
        zweige.push({s:prefix, rechnung:await rechnung(b.fen())});
      }
      const kandidat = vorher.varianten.find(v => v.folge[0] === 'Bxh7+');
      const best = vorher.varianten[0];
      const opferwert = kandidat?.wert ?? opfer.varianten[0].wert;
      const verlust = Math.max(0, centi(best.wert) - centi(opferwert));
      const stelle = {id:p.id + (positiv ? '-ja' : '-nein'), paar:p.ja ?? p.id, fen, s, aus:p.aus, m:'Bxh7+',
        folge:['Bxh7+', ...opfer.varianten[0].folge],
        warum:positiv
          ? (p.warumJa ?? (p.nein === 'h4' ? 'h4 ermöglicht hxg5 mit Öffnung der h-Linie; Königsfluchten berechnet'
            : 'Schwarzer Läufer b4 deckt g5 nicht; Sg5+ und Dh5 möglich'))
          : (p.warumNein ?? (p.nein === 'h4' ? 'Läufer e7 deckt g5; Bauer h3 kann auf g5 nicht zurücknehmen'
            : 'Läufer e7 deckt g5; Sg5+ kann mit Lxg5 beantwortet werden')),
        ...(!positiv ? {fehlt:p.fehlt, besser:best.folge[0]} : {}),
        vergleich:p.unterschied, rechnung:{motor, vorher, opfer, zweige, opferwert,
          verlustCp:verlust, opferwertAus:kandidat ? 'vorher' : 'opfer'}};
      const gewinnt = centi(opferwert) >= motor.klarGewinnCp;
      if (positiv ? (!gewinnt || verlust > 30) : verlust < 150) {
        throw new Error(`${stelle.id}: Schwelle verfehlt (Wert ${centi(opferwert)}, Verlust ${verlust})`);
      }
      (positiv ? geht : gehtNicht).push(stelle);
      writeFileSync(join(ordner, 'zwischenstand.json'), JSON.stringify({geht, gehtNicht}, null, 2)+'\n');
      console.log(`${stelle.id}: Wert ${centi(opferwert)}, Verlust ${verlust}`);
    }
  } finally { engine.close(); }
  const london = JSON.parse(read('kurse/plan/eroeffnungen.json')).kurse.find(x => x.id === 'e-london').hauptfilm;
  if (!london?.z || !london.quelle) throw new Error('London-Hauptfilm für Abgleich fehlt');
  const qs = PARTIE.zuege.split(' ').slice(0, PARTIE.musterHalbzug-1).join(' ');
  const pilot = {geht, gehtNicht, quellen:[{...PARTIE, s:qs, fen:spiele(qs).fen()}], londonAbgleich:{
    datei:'kurse/plan/eroeffnungen.json', hauptfilmQuelle:london.quelle,
    inHauptfolge:false, einordnung:'Zusätzliche London-Abweichung; nicht Stellung der gewählten Meisterpartie. Kein Beleg für ihre Häufigkeit.',
  }};
  const errors = pruefePilot(pilot);
  if (errors.length) throw new Error(errors.join('\n'));
  writeFileSync(join(ordner, 'pilot.json'), JSON.stringify(pilot, null, 2)+'\n');
  return pilot;
}

export const PARTIE = {
  k:'lasker-bauer-1889', art:'partie', weiss:'Emanuel Lasker', schwarz:'Johann Hermann Bauer',
  ort:'Amsterdam', jahr:1889, ergebnis:'1-0',
  url:'https://en.wikipedia.org/wiki/Lasker_versus_Bauer,_Amsterdam,_1889',
  abgerufen:'2026-12-29', musterHalbzug:29, musterzug:'Bxh7+',
  zuege:'f4 d5 e3 Nf6 b3 e6 Bb2 Be7 Bd3 b6 Nc3 Bb7 Nf3 Nbd7 O-O O-O Ne2 c5 Ng3 Qc7 Ne5 Nxe5 Bxe5 Qc6 Qe2 a6 Nh5 Nxh5 Bxh7+ Kxh7 Qxh5+ Kg8 Bxg7 Kxg7 Qg4+ Kh7 Rf3 e5 Rh3+ Qh6 Rxh6+ Kxh6 Qd7 Bf6 Qxb7 Kg7 Rf1 Rab8 Qd7 Rfd8 Qg4+ Kf8 fxe5 Bg7 e6 Rb7 Qg6 f6 Rxf6+ Bxf6 Qxf6+ Ke8 Qh8+ Ke7 Qg7+ Kxe6 Qxb7 Rd6 Qxa6 d4 exd4 cxd4 h4 d3 Qxd3',
};

export function pruefeRechnung(r, fen, label = 'Rechnung') {
  const errors = [];
  const fail = s => errors.push(s);
  if (!r || r.fen !== fen || r.t !== 26 || r.multi !== 3 || r.varianten?.length !== Math.min(3, new Chess(fen).moves().length)) {
    fail(label + ': Rechnung/FEN/Tiefe/MultiPV'); return errors;
  }
  let last = Infinity;
  const sign = new Chess(fen).turn() === 'w' ? 1 : -1;
  const starts = new Set();
  for (const v of r.varianten) {
    const w = v.wert;
    if (!w || (Object.hasOwn(w, 'cp') === Object.hasOwn(w, 'matt')) ||
        !Number.isFinite(centi(w)) || (w.matt !== undefined && (!Number.isInteger(w.matt) || !w.matt)) ||
        !Number.isInteger(v.t) || v.t < 26) {
      fail(label + ': Wert/Tiefe'); continue;
    }
    if (!Array.isArray(v.folge) || !v.folge.length) {fail(label + ': PV fehlt');continue;}
    if (starts.has(v.folge[0])) fail(label + ': doppelte MultiPV');
    starts.add(v.folge[0]);
    try {spiele(v.folge, fen);} catch {fail(label + ': illegale PV');}
    const score = sign * centi(w);
    if (score > last) fail(label + ': Reihenfolge/Vorzeichen');
    last = score;
  }
  return errors;
}

// Diese Übernahmeprüfung braucht keine Engine. Sie verwirft auch formal plausible,
// aber unvollständige Messungen, falsche Vorzeichen und vertauschte Gegenbeispiele.
export function pruefePilot(p) {
  if (!p || typeof p !== 'object') return ['Pilot fehlt'];
  const errors = [], seen = new Set();
  const fail = s => errors.push(s);
  const calc = (r, fen, label) => errors.push(...pruefeRechnung(r, fen, label));
  for (const group of ['geht', 'gehtNicht']) {
    const a = p[group];
    if (!Array.isArray(a) || a.length < 5) {fail(group + ': mindestens fünf');continue;}
    if (new Set(a.map(x => x?.aus)).size < 4 || !a.some(x => x?.aus === 'e-london')) fail(group + ': Eröffnungen/London');
    for (const x of a) try {
      const label = x.id || group, c = spiele(x.s);
      if (c.fen() !== x.fen) fail(label + ': s/FEN');
      if (c.turn() !== 'w' || x.m !== 'Bxh7+') fail(label + ': Schlüsselzug');
      if (c.get('e5')?.type !== 'p' || c.get('e5')?.color !== 'w' ||
          c.get('f6') || c.get('h7')?.type !== 'p' || c.get('h7')?.color !== 'b') {
        fail(label + ': Brettbedingungen e5/f6/h7');
      }
      const angebot = spiele('Bxh7+', x.fen);
      if (!angebot.isCheck()) fail(label + ': Opfer ohne Schach');
      const springer = spiele('Bxh7+ Kxh7 Ng5+', x.fen);
      if (!springer.isCheck()) fail(label + ': Springer ohne Schach');
      const dame = spiele('Bxh7+ Kxh7 Ng5+ Kg8', x.fen);
      if (dame.moves().some(m => /^Qx?h5/.test(m)) !== (x.fehlt !== 'dame')) fail(label + ': Dame h5/Bedingung dame');
      const epd = c.fen().split(' ').slice(0,4).join(' ');
      if (seen.has(epd)) fail(label + ': doppelte Stellung');
      seen.add(epd);
      const r = x.rechnung;
      if (!r || !r.motor || r.motor.t !== 26 || r.motor.multi !== 3 || r.motor.threads !== 4 ||
          r.motor.nice !== 15 || r.motor.sicht !== 'weiss' || !/^[0-9a-f]{64}$/.test(r.motor.sha256)) {
        fail(label + ': Enginebeleg');continue;
      }
      calc(r.vorher, x.fen, label + ' vorher');
      c.move(x.m);
      calc(r.opfer, c.fen(), label + ' Opfer');
      const kandidat = r.vorher.varianten.find(v => v.folge[0] === x.m);
      const w = kandidat?.wert ?? r.opfer.varianten[0].wert;
      const loss = Math.max(0, centi(r.vorher.varianten[0].wert) - centi(w));
      if (JSON.stringify(r.opferwert) !== JSON.stringify(w) || r.verlustCp !== loss ||
          r.opferwertAus !== (kandidat ? 'vorher' : 'opfer')) fail(label + ': Abstand/Wertquelle');
      if (JSON.stringify(x.folge) !== JSON.stringify([x.m,...r.opfer.varianten[0].folge])) fail(label + ': beste Verteidigung');
      spiele(x.folge, x.fen);
      if (group === 'geht') {
        if (centi(w) < 200 || centi(r.opfer.varianten[0].wert) < 200 || loss > 30) fail(label + ': Gewinnschwelle');
      } else {
        if (loss < 150 || x.besser !== r.vorher.varianten[0].folge[0] || !['g5', ...Object.keys(MECHANISMUS)].includes(x.fehlt)) fail(label + ': Gegenbeispielschwelle/Bedingung');
      }
      const antworten = zweigeFuer(group === 'gehtNicht' ? x.fehlt : undefined).map(z => z.join(' '));
      if (r.zweige?.length !== antworten.length) {fail(label + ': Königswege/Widerlegung');continue;}
      for (const k of antworten) {
        const branch = r.zweige.find(b => b.s?.join(' ') === k);
        if (!branch) {fail(label + ': ' + k + ' fehlt');continue;}
        calc(branch.rechnung, spiele(branch.s, x.fen).fen(), label + ' ' + k);
        if (k.endsWith('Bxg5') && centi(branch.rechnung.varianten[0].wert) > -150) fail(label + ': Lxg5 widerlegt Sg5+ nicht');
      }
      for (const [k, zug] of group === 'gehtNicht' ? MECHANISMUS[x.fehlt] ?? [] : []) {
        const branch = r.zweige.find(b => b.s?.join(' ') === k);
        if (!zug.test(branch?.rechnung?.varianten?.[0]?.folge?.[0] ?? '')) fail(label + ': Widerlegung ' + x.fehlt + ' nicht bester Zug nach ' + k);
      }
    } catch (e) {fail((x?.id || group) + ': ' + e.message);}
  }
  if (Array.isArray(p.gehtNicht) && new Set(p.gehtNicht.map(x => x?.fehlt)).size < 4) fail('gehtNicht: mindestens vier verschiedene fehlende Bedingungen');
  for (const x of Array.isArray(p.gehtNicht) ? p.gehtNicht : []) try {
    const y = Array.isArray(p.geht) && p.geht.find(y => y?.paar === x?.paar);
    if (!y || y.aus !== x.aus) {fail(x.id + ': Paar fehlt');continue;}
    // Zwei abweichende Felder = ein Stein ist versetzt, kein zweiter Unterschied.
    const a = spiele('',x.fen), b = spiele('',y.fen);
    const fields = [];
    for (const file of 'abcdefgh') for (const rank of '12345678') {
      const square = file + rank;
      if (JSON.stringify(a.get(square)) !== JSON.stringify(b.get(square))) fields.push(square);
    }
    if (fields.length !== 2) fail(x.id + ': kein ähnliches Einzelstein-Paar');
  } catch {fail('Paarvergleich: ungültige Stellung');}
  for (const q of Array.isArray(p.quellen) ? p.quellen : []) try {
    const ms = q.zuege.split(' ');
    const s = ms.slice(0,q.musterHalbzug-1).join(' ');
    if (!q.weiss || !q.schwarz || !q.ort || !Number.isInteger(q.jahr) || q.ergebnis !== '1-0' ||
        !q.url?.startsWith('https://') || ms[q.musterHalbzug-1] !== q.musterzug || q.musterzug !== 'Bxh7+') fail('Partiebeleg: Metadaten');
    spiele(ms);
    if (q.s !== s || q.fen !== spiele(s).fen()) fail('Partiebeleg: Musterstellung');
  } catch {fail('Partiebeleg: illegale Züge');}
  if (!Array.isArray(p.quellen) || !p.quellen.length) fail('Partiebeleg fehlt');
  if (!p.londonAbgleich?.hauptfilmQuelle ||
      p.londonAbgleich?.inHauptfolge !== false) fail('London-Abgleich fehlt');
  return errors;
}

// MU.3: weitere Muster nach Rang, gerechnet wie der Pilot. Je Stellung ein Schlüsselzug m;
// Werte aus Weißsicht, der Schlüsselzug darf auch von Schwarz kommen. Ein Gegenbeispiel
// ändert genau eine Zugentscheidung seines geht-Partners (ein Stein steht anders) und
// nennt die verletzte Bedingung; ihr Mechanismus ist am Brett oder als bester Zug prüfbar.
const WERT = {p:1, n:3, b:3, r:5, q:9, k:100};
// Zwei gegnerische Ziele auf einem Strahl hintereinander. Der wertvollere Stein
// steht vorne; Blockaden und eigene Steine beenden den Strahl.
export function spiess(c, zug) {
  if (!'brq'.includes(zug.piece)) return [];
  const out = [], x = zug.to.charCodeAt(0) - 97, y = +zug.to[1] - 1;
  const dirs = [...(zug.piece !== 'b' ? [[1,0],[-1,0],[0,1],[0,-1]] : []),
    ...(zug.piece !== 'r' ? [[1,1],[1,-1],[-1,1],[-1,-1]] : [])];
  for (const [dx,dy] of dirs) {
    let vorne;
    for (let a=x+dx,b=y+dy; a>=0 && a<8 && b>=0 && b<8; a+=dx,b+=dy) {
      const q = String.fromCharCode(97+a)+(b+1), t = c.get(q);
      if (!t) continue;
      if (t.color === zug.color) break;
      if (!vorne) {vorne = {...t, square:q}; continue;}
      if (WERT[vorne.type] > WERT[t.type] && t.type !== 'p')
        out.push({vorne:vorne.square, hinten:q});
      break;
    }
  }
  return out;
}
// Spieß mit Zwang: Der vordere Stein ist der König im Schach, wertvoller als der
// Angreifer oder ungedeckt. Ausgeschlossen: Das hintere Ziel war schon vorher mit
// Gewinn schlagbar, oder der Zug greift außerhalb des Strahls ein weiteres Ziel an (Gabel).
// gedeckt: hinten hat einen anderen Verteidiger als vorne und ist nicht wertvoller als der Angreifer.
export function spiesszwang(c, zug) {
  const feind = c.turn(), vorher = new Chess(zug.before);
  return spiess(c, zug).filter(({vorne, hinten}) => {
    const v = c.get(vorne), h = c.get(hinten);
    if (!(v.type === 'k' ? c.inCheck() : WERT[v.type] > WERT[zug.piece] || !c.attackers(vorne, feind).length)) return false;
    const vor = vorher.attackers(hinten, zug.color);
    if (vor.length && (!vorher.attackers(hinten, feind).length || vor.some(q => WERT[vorher.get(q).type] < WERT[h.type]))) return false;
    return ziele(c, zug).every(z => z.slice(1) === vorne || z.slice(1) === hinten);
  }).map(x => ({...x, gedeckt:c.attackers(x.hinten, feind).some(q => q !== x.vorne) &&
    WERT[c.get(x.hinten).type] <= WERT[zug.piece]}));
}
// Hinlenkung in ein Doppelschach: Der König nimmt das Angebot auf dessen Zielfeld.
// Der Folgeschritt muss danach von mindestens zwei eigenen Steinen Schach geben.
// Das erzwungene Matt und sämtliche Annahmen werden separat ausgerechnet.
export function koenigshinlenkung(c, zug) {
  const out = [];
  if (!c.inCheck()) return out;
  for (const a of c.moves({verbose:true})) {
    if (a.piece !== 'k' || !a.captured || a.to !== zug.to) continue;
    const d = new Chess(c.fen()); d.move(a.san);
    const doppelschach = [];
    for (const m of d.moves({verbose:true})) {
      if (!m.san.includes('+')) continue;
      const e = new Chess(d.fen()); e.move(m.san);
      if (e.attackers(a.to, zug.color).length >= 2) doppelschach.push(m.san);
    }
    out.push({annahme:a.san, feld:a.to, doppelschach});
  }
  return out;
}

// Doppelschach: Der gezogene Stein und eine zweite eigene Figur geben zugleich Schach.
// haengt: der gezogene Stein ist angegriffen (nur das Doppelschach verbietet das Schlagen).
// flucht: Königszüge, nach denen der Angreifer kein Matt in einem Zug hat.
export function doppelschach(c, zug) {
  if (!c.inCheck()) return null;
  const k = c.board().flat().find(t => t?.type === 'k' && t.color === c.turn()).square;
  const flucht = c.moves({verbose:true}).filter(a => a.piece === 'k').filter(a => {
    const d = new Chess(c.fen()); d.move(a.san);
    return !d.moves().some(n => n.endsWith('#'));
  }).map(a => a.san);
  return {geber:c.attackers(k, zug.color), haengt:c.attackers(zug.to, c.turn()).length > 0, flucht};
}

// Dauerschach: schutz = Antworten ohne Königszug (Dazwischenziehen, Schlagen des Schachgebers).
// weiter je Königsantwort: sichere Schachs danach (der Schachgeber steht nicht angegriffen).
export function dauerschach(c) {
  if (!c.inCheck()) return null;
  const antworten = c.moves({verbose:true});
  const weiter = antworten.filter(a => a.piece === 'k').map(a => {
    const d = new Chess(c.fen()); d.move(a.san);
    const schachs = d.moves({verbose:true}).filter(n => {
      const e = new Chess(d.fen()); e.move(n.san);
      return e.inCheck() && !e.attackers(n.to, e.turn()).length;
    }).map(n => n.san);
    return {san:a.san, schachs};
  });
  return {schutz:antworten.filter(a => a.piece !== 'k').map(a => a.san), weiter,
    flucht:weiter.filter(a => !a.schachs.length).map(a => a.san)};
}

// Strenge Teilmenge der Vorposten: ruhiger Springerzug auf die fünfte/sechste
// (für Schwarz vierte/dritte) Reihe. Ein gegnerischer Nachbarbauer vor dem Feld
// zählt bereits als möglicher Vertreiber, auch wenn sein Vorstoß noch Zeit kostet.
// Deckung ist geometrisch; ob sie taktisch genügt, belegt die Rechnung separat.
export function springervorposten(c, zug) {
  if (zug.piece !== 'n' || zug.captured || c.inCheck()) return null;
  const rank = Number(zug.to[1]);
  if (zug.color === 'w' ? rank < 5 || rank > 6 : rank < 3 || rank > 4) return null;
  const deckung = c.attackers(zug.to, zug.color).filter(q => c.get(q).type === 'p');
  const bauern = c.board().flat().filter(t => t?.type === 'p' && t.color !== zug.color &&
    Math.abs(t.square.charCodeAt(0) - zug.to.charCodeAt(0)) === 1 &&
    (zug.color === 'w' ? Number(t.square[1]) > rank : Number(t.square[1]) < rank)).map(t => t.square);
  const ruecknahmen = c.moves({verbose:true}).filter(m => m.to === zug.to && m.captured).map(m => m.san);
  return {deckung, bauern, ruecknahmen};
}

// Lohnende Ziele des gezogenen Steins: König, wertvollerer oder ungedeckter Stein.
export function ziele(c, zug) {
  const z = [];
  for (const file of 'abcdefgh') for (const rank of '12345678') {
    const q = file + rank, t = c.get(q);
    if (!t || t.color === zug.color || !c.attackers(q, zug.color).includes(zug.to)) continue;
    if (t.type === 'k' || WERT[t.type] > WERT[zug.piece] || (t.type !== 'p' && !c.isAttacked(q, t.color))) z.push(t.type + q);
  }
  return z;
}

// Grundreihe: Schwerfigur gibt Schach auf der Grundreihe des Königs; flucht = Königszüge von ihr weg.
const grund = c => c.turn() === 'w' ? '1' : '8';
export function grundreihe(c, zug) {
  const reihe = grund(c), k = c.board().flat().find(t => t?.type === 'k' && t.color === c.turn());
  return {schach:'rq'.includes(zug.piece) && zug.to[1] === reihe && k.square[1] === reihe && c.inCheck(),
    flucht:c.moves({verbose:true}).filter(z => z.piece === 'k' && z.to[1] !== reihe).length};
}

// Überlastung: ein Verteidiger der Seite am Zug deckt das Zielfeld des Schlüsselzugs und ist zugleich
// einziger Verteidiger eines weiteren angegriffenen Steins. Liefert Verteidigerfeld + Steinfeld.
export function ueberlastet(c, zug) {
  const v = c.turn(), d = [];
  for (const s of c.attackers(zug.to, v)) for (const file of 'abcdefgh') for (const rank of '12345678') {
    const q = file + rank, t = c.get(q);
    if (!t || t.color !== v || t.type === 'k' || q === zug.to || q === s) continue;
    const def = c.attackers(q, v);
    if (def.length === 1 && def[0] === s && c.attackers(q, zug.color).length) d.push(s + q);
  }
  return d;
}

// Nach dem Abzug greift eine eigene Linienfigur durch das geräumte Ausgangsfeld
// ein lohnendes Ziel an. Das Ausgangsfeld muss strikt zwischen Angreifer und Ziel liegen.
export function abzug(c, zug) {
  const xy = s => [s.charCodeAt(0) - 97, Number(s[1]) - 1];
  const [fx, fy] = xy(zug.from), treffer = [];
  for (const t of c.board().flat()) {
    if (!t || t.color === zug.color) continue;
    for (const s of c.attackers(t.square, zug.color)) {
      const a = c.get(s);
      if (s === zug.to || !'brq'.includes(a.type)) continue;
      if (t.type !== 'k' && WERT[t.type] <= WERT[a.type] &&
          (t.type === 'p' || c.isAttacked(t.square, t.color))) continue;
      const [ax, ay] = xy(s), [tx, ty] = xy(t.square);
      if ((fx - ax) * (ty - ay) !== (fy - ay) * (tx - ax)) continue;
      if ((fx - ax) * (fx - tx) + (fy - ay) * (fy - ty) < 0) treffer.push(s + t.square);
    }
  }
  return treffer;
}

// Ablenkung von einem Mattfeld: Nach der erzwungenen Annahme wird ein zuvor
// legal abwehrbares Schach zum Matt. Der vorherige Verteidiger muss den sofortigen
// Folgezug legal schlagen können. Andere Annahmen bleiben als Ersatz sichtbar.
export function mattablenkung(c, zug) {
  const out = [], enemy = c.turn();
  if (!c.inCheck()) return out;
  const vorher = new Chess(zug.before);
  const annahmen = c.moves({verbose:true}).filter(a => a.captured && a.to === zug.to);
  for (const a of annahmen) {
    const d = new Chess(c.fen()); d.move(a.san);
    for (const m of d.moves({verbose:true}).filter(m => m.san.endsWith('#'))) {
      const deckung = vorher.attackers(m.to, enemy);
      if (deckung.length !== 1 || deckung[0] !== a.from) continue;
      const sofort = vorher.moves({verbose:true}).find(z => z.from === m.from && z.to === m.to);
      if (!sofort || sofort.san.endsWith('#')) continue;
      const b = new Chess(vorher.fen()); b.move(sofort.san);
      const ruecknahme = b.moves({verbose:true}).find(z => z.from === a.from && z.to === m.to && z.captured);
      if (!ruecknahme) continue;
      const ersatz = annahmen.filter(z => z.from !== a.from).filter(z => {
        const e = new Chess(c.fen()); e.move(z.san);
        const folge = e.moves({verbose:true}).find(y => y.from === m.from && y.to === m.to);
        return !folge?.san.endsWith('#');
      }).map(z => z.from).sort();
      out.push({art:'matt', von:a.from, annahme:a.san, ziel:m.to, ersatz,
        schlag:[m.san], sofort:sofort.san, ruecknahme:ruecknahme.san});
    }
  }
  return out;
}

// Ablenkung einer Schwerfigurendeckung: Ein legaler Schlag des Angebots entfernt
// einen Verteidiger; danach kann eine billigere Figur das bisher gedeckte Ziel schlagen.
// Auch Fälle mit Ersatzverteidiger bleiben sichtbar, damit Gegenbeispiele prüfbar sind.
// Ersatz zählt nur, wenn auf jeden billigeren Schlag eine legale Rücknahme bleibt.
// Das ist ein Erkennungszeichen, kein Gewinnbeweis (dafür die Rechnung).
export function ablenkung(c, zug) {
  const out = [], enemy = c.turn(), defenders = c.attackers(zug.to, enemy);
  if (!defenders.length) return out;
  const annahmen = c.moves({verbose:true}).filter(x => x.to === zug.to && x.captured);
  for (const t of c.board().flat()) {
    if (!t || t.color !== enemy || !'rq'.includes(t.type) || t.square === zug.to) continue;
    if (!c.attackers(t.square, zug.color).some(s => WERT[c.get(s).type] < WERT[t.type])) continue;
    const def = c.attackers(t.square, enemy).filter(s => defenders.includes(s));
    for (const a of annahmen.filter(x => def.includes(x.from))) {
      const d = new Chess(c.fen()); d.move(a.san);
      const schlag = d.moves({verbose:true}).filter(x => x.to === t.square && x.captured && WERT[x.piece] < WERT[t.type]);
      if (!schlag.length) continue;
      const deckung = schlag.map(x => {
        const e = new Chess(d.fen()); e.move(x.san);
        return e.moves({verbose:true}).filter(y => y.captured && y.to === t.square).map(y => y.from);
      });
      out.push({von:a.from, annahme:a.san, ziel:t.square,
        ersatz:deckung.every(x => x.length) ? [...new Set(deckung.flat())].sort() : [], schlag:schlag.map(x => x.san)});
    }
  }
  return out;
}

// Bauernhebel: Ein Bauer schlägt einen Bauern oder greift nach dem Zug einen gegnerischen Bauern an.
// Ein Bauer, der eine Figur schlägt, ist kein Hebel.
export function hebel(c, zug) {
  if (zug.piece !== 'p' || (zug.captured && zug.captured !== 'p')) return false;
  if (zug.captured) return true;
  const f = zug.to.charCodeAt(0), r = String(Number(zug.to[1]) + (zug.color === 'w' ? 1 : -1));
  return [-1, 1].some(d => {
    const t = 'abcdefgh'.includes(String.fromCharCode(f + d)) && '12345678'.includes(r) ? c.get(String.fromCharCode(f + d) + r) : null;
    return t?.type === 'p' && t.color !== zug.color;
  });
}
// Geöffnete Linie: Eine eigene Linienfigur sieht nach dem Hebel durch das geräumte Ausgangsfeld hindurch.
export function hebellinie(c, zug) {
  const xy = s => [s.charCodeAt(0) - 97, Number(s[1]) - 1], [fx, fy] = xy(zug.from), out = [];
  for (const s of c.attackers(zug.from, zug.color)) {
    if (!'brq'.includes(c.get(s).type)) continue;
    const [ax, ay] = xy(s), bx = fx + Math.sign(fx - ax), by = fy + Math.sign(fy - ay);
    if (bx >= 0 && bx < 8 && by >= 0 && by < 8 && c.attackers(String.fromCharCode(97 + bx) + (by + 1), zug.color).includes(s)) out.push(s + zug.from);
  }
  return out;
}

// Zwischenzug: Der Gegner hat eben auf X geschlagen, die Rücknahme auf X wäre legal. Stattdessen kommt
// ein anderer Zug mit Schach oder mit Angriff auf ein lohnendes Ziel. Braucht die Zugfolge im Verlauf; liefert X oder null.
export function zwischenzug(c, zug) {
  const h = c.history({verbose:true}), vor = h.at(-2);
  if (!vor?.captured || h.at(-1)?.san !== zug.san || zug.to === vor.to) return null;
  const rueck = new Chess(h.at(-1).before).moves({verbose:true}).some(m => m.to === vor.to);
  return rueck && (c.inCheck() || ziele(c, zug).length > 0) ? vor.to : null;
}

// König im Zentrum: Ein Linienstein gibt dem gegnerischen König auf der d-/e-Linie Schach.
// Das ist ein Brettmerkmal, kein Gewinnurteil; Opfer und Verteidigung belegt erst die Rechnung.
export function zentrumschach(c, zug) {
  if (c.turn() === zug.color) return [];
  const k = c.board().flat().find(p => p?.type === 'k' && p.color !== zug.color);
  if (!k || !'de'.includes(k.square[0])) return [];
  if (k.color === 'w' ? Number(k.square[1]) > 3 : Number(k.square[1]) < 6) return [];
  return c.attackers(k.square, zug.color).filter(q => 'brq'.includes(c.get(q).type));
}

// f7/f2: Schlag auf das Feld neben dem König der Grundstellung; deckung = andere Verteidiger als der König.
const f7f2 = (c, zug) => !!zug.captured && zug.to === (zug.color === 'w' ? 'f7' : 'f2');
const f7deckung = (c, zug) => c.attackers(zug.to, c.turn()).filter(q => c.get(q).type !== 'k');

// Freibauer: geometrischer Status nach dem Zug; legale Rücknahme und gegnerische
// Umwandlung danach. Die Königsdistanz allein entscheidet kein Rennen.
export function freibauernzug(c, zug) {
  if (zug.piece !== 'p') return null;
  const richtung = zug.color === 'w' ? 1 : -1;
  const frei = !c.board().flat().some(p => p?.type === 'p' && p.color !== zug.color &&
    Math.abs(p.square.charCodeAt(0) - zug.to.charCodeAt(0)) <= 1 &&
    richtung * (Number(p.square[1]) - Number(zug.to[1])) > 0);
  const blockade = c.moves({verbose:true}).filter(m => m.captured && m.to === zug.to).map(m => m.san);
  const rennen = c.moves({verbose:true}).filter(m => m.promotion).map(m => {
    const d = new Chess(c.fen()); d.move(m.san);
    return {m:m.san, koenigSchlaegt:d.moves({verbose:true}).some(a =>
      a.piece === 'k' && a.captured && a.to === m.to)};
  });
  return {frei, blockade, rennen};
}

// Schlagabtausch auf q mit legalen Zügen (Fesselungen und Röntgen zählen also mit):
// Wer am Zug ist, schlägt mit dem billigsten Stein oder hört auf.
export function tausch(fen, q) {
  const c = new Chess(fen), z = c.moves({verbose:true}).filter(m => m.to === q && m.captured);
  if (!z.length) return 0;
  const m = z.reduce((a, b) => WERT[b.piece] < WERT[a.piece] ? b : a);
  c.move(m.san);
  return Math.max(0, WERT[m.captured] - tausch(c.fen(), q));
}
// Materialgewinn der ziehenden Seite über die Folge, abzüglich des besten sofortigen Rückschlags.
export function reingewinn(fen, folge) {
  const c = spiele(folge, fen), wer = new Chess(fen).turn();
  const mat = (b, col) => b.board().flat().filter(t => t && t.color === col && t.type !== 'k').reduce((a, t) => a + WERT[t.type], 0);
  const bilanz = b => mat(b, wer) - mat(b, wer === 'w' ? 'b' : 'w');
  const zurueck = c.turn() === wer ? 0 : Math.max(0, ...[...new Set(c.moves({verbose:true}).filter(m => m.captured).map(m => m.to))].map(q => tausch(c.fen(), q)));
  return bilanz(c) - bilanz(new Chess(fen)) - zurueck;
}
// Fesselung auf der e-Linie: eigener Turm oder eigene Dame auf der e-Linie, davor der erste
// gegnerische Springer oder Läufer, dahinter (gefesselt) König oder ein wertvollerer Stein.
// neu: Der Schlüsselzug stellt den Fessler auf die Linie oder greift den Stein an.
// gewinn: Schlagabtausch auf dem Feld, als hätte der Fesselnde noch einmal den Zug.
// vorher: Der Stein war schon vor dem Schlüsselzug mit Gewinn zu schlagen.
export function eFesselung(c, zug) {
  const out = [], feind = c.turn(), vorher = new Chess(zug.before);
  let frei = null;
  if (!c.inCheck()) {const f = c.fen().split(' '); f[1] = zug.color; f[3] = '-'; frei = f.join(' ');}
  for (const rank of '12345678') {
    const von = 'e' + rank, p = c.get(von);
    if (!p || p.color !== zug.color || !'rq'.includes(p.type)) continue;
    for (const dy of [1, -1]) {
      let stein = null, hinter = null;
      for (let y = +rank + dy; y >= 1 && y <= 8; y += dy) {
        const q = 'e' + y, t = c.get(q);
        if (!t) continue;
        if (!stein) {if (t.color === feind && 'nb'.includes(t.type)) {stein = q; continue;} break;}
        hinter = t.color === feind ? q : null;
        break;
      }
      if (!stein) continue;
      const h = hinter && c.get(hinter);
      const gefesselt = !!h && (h.type === 'k' || WERT[h.type] > WERT[c.get(stein).type]);
      const neu = zug.to === von || c.attackers(stein, zug.color).includes(zug.to);
      const gewinn = frei ? tausch(frei, stein) : 0;
      const alt = vorher.get(stein);
      out.push({von, stein, hinter, gefesselt, neu, gewinn,
        vorher:alt?.type === c.get(stein).type && alt.color === feind && tausch(zug.before, stein) >= 2});
    }
  }
  return out;
}

// Turm dringt auf die siebte (für Schwarz zweite) Reihe ein. Ziele: gegnerische Bauern auf dieser
// Reihe und ein König auf der Grundreihe dahinter. Schlägt der Turm beim Eindringen eine Figur,
// ist das gewöhnlicher Materialgewinn und zählt nicht. sicher: Der Gegner (am Zug) gewinnt im
// Schlagabtausch auf dem Einbruchsfeld nichts.
export function siebteReihe(c, zug) {
  const reihe = zug.color === 'w' ? '7' : '2', grund = zug.color === 'w' ? '8' : '1';
  if (zug.piece !== 'r' || zug.to[1] !== reihe || zug.from[1] === reihe || 'nbrq'.includes(zug.captured ?? 'p')) return null;
  const feind = c.turn(), bauern = [], koenig = [];
  for (const f of 'abcdefgh') {
    const p = c.get(f + reihe), k = c.get(f + grund);
    if (p?.color === feind && p.type === 'p') bauern.push(f + reihe);
    if (k?.color === feind && k.type === 'k') koenig.push(f + grund);
  }
  return {bauern, koenig:koenig[0] ?? null, sicher:tausch(c.fen(), zug.to) === 0};
}

// motiv: Brettbedingung jeder geht-Stellung nach dem Schlüsselzug.
// fehlt[k].brett: gilt nach dem Schlüsselzug im Gegenbeispiel; fehlt[k].antwort: bester Gegenzug.
const zwischen = (a, b) => {
  const xy = s => [s.charCodeAt(0) - 97, Number(s[1]) - 1], [ax, ay] = xy(a), [bx, by] = xy(b);
  const dx = Math.sign(bx - ax), dy = Math.sign(by - ay), out = [];
  for (let x = ax + dx, y = ay + dy; x !== bx || y !== by; x += dx, y += dy) out.push(String.fromCharCode(97 + x) + (y + 1));
  return out;
};
export const MUSTER3 = {
  'm-springervorposten': {
    motiv: (c, zug) => {
      const v = springervorposten(c, zug);
      return !!v?.deckung.length && !v.bauern.length;
    },
    // Nach der besten Antwort bleibt der Springer als Stützpunkt oder erzwingt
    // einen Tausch mit Bauernrücknahme. Mindestens ein weiterer eigener Planzug.
    folge: x => {
      if (x.folge.length < 3) return false;
      const c = spiele('', x.fen), zug = c.move(x.m);
      for (let i = 1; i < x.folge.length; i++) {
        const m = c.move(x.folge[i]);
        if (c.get(zug.to)?.type === 'n' && c.get(zug.to)?.color === zug.color) continue;
        if (m.color === zug.color || m.to !== zug.to || m.captured !== 'n' || !x.folge[i + 1]) return false;
        const rueck = c.move(x.folge[++i]);
        const ende = spiele(x.folge, x.fen).get(zug.to);
        return rueck.piece === 'p' && rueck.to === zug.to && !!rueck.captured &&
          ende?.type === 'p' && ende.color === zug.color;
      }
      return true;
    },
    fehlt: {
      halt: {
        brett: (c, zug) => {const v = springervorposten(c, zug); return !!v?.deckung.length && v.bauern.length > 0;},
        antwort: (san, zug) => {const m = new Chess(zug.after).move(san); return m.piece === 'p' && m.to === zug.to;},
      },
      deckung: {
        brett: (c, zug) => {const v = springervorposten(c, zug); return !!v && !v.deckung.length && !v.bauern.length;},
        antwort: (san, zug) => {const m = new Chess(zug.after).move(san); return m.piece !== 'p' && m.to === zug.to && !!m.captured;},
      },
    },
  },
  'm-doppelschach': {
    motiv: (c, zug) => {
      const d = doppelschach(c, zug);
      return d?.geber.length >= 2 && d.geber.includes(zug.to) && d.haengt && !d.flucht.length;
    },
    // Nur Königszüge, danach Matt.
    folge: x => {
      const h = spiele(x.folge, x.fen).history({verbose:true});
      return spiele(x.folge, x.fen).isCheckmate() && (x.folge.length === 1 || h[1].piece === 'k');
    },
    fehlt: {
      // Einfaches Schach: Der gezogene Stein wird geschlagen.
      doppelt: {
        brett: (c, zug) => {const d = doppelschach(c, zug); return d?.geber.length === 1 && d.haengt;},
        antwort: (san, zug) => /x([a-h][1-8])/.exec(san)?.[1] === zug.to,
      },
      // Doppelschach, aber ein Königszug entkommt dem Matt.
      koenig: {
        brett: (c, zug) => {const d = doppelschach(c, zug); return d?.geber.length >= 2 && d.flucht.length > 0;},
        antwort: (san, zug) => doppelschach(new Chess(zug.after), zug).flucht.includes(san),
      },
    },
  },
  'm-hinlenkung': {
    motiv: (c, zug) => koenigshinlenkung(c, zug).some(x => x.doppelschach.length),
    folge: x => {
      const c = spiele('', x.fen), zug = c.move(x.m);
      return koenigshinlenkung(c, zug).some(a => a.annahme === x.folge[1] && a.doppelschach.includes(x.folge[2])) &&
        spiele(x.folge, x.fen).isCheckmate();
    },
    fehlt: {
      annahme: {
        brett: (c, zug) => {const a = koenigshinlenkung(c, zug); return a.length > 0 && a.every(x => !x.doppelschach.length);},
        antwort: (san, zug) => {const a = new Chess(zug.after).move(san); return a.piece === 'k' && a.to === zug.to && !!a.captured;},
      },
      alternativen: {
        brett: (c, zug) => koenigshinlenkung(c, zug).some(x => x.doppelschach.length),
        antwort: (san, zug) => {const a = new Chess(zug.after).move(san); return a.piece !== 'k' || a.to !== zug.to || !a.captured;},
      },
    },
  },
  'm-spiess': {
    motiv: (c, zug) => spiesszwang(c, zug).some(x => !x.gedeckt),
    // Die Folge zeigt den Spieß: Der vordere Stein weicht, dann schlägt der Angreifer hinten.
    // Deckt der weichende Stein das hintere Ziel, ist es nur ein Tausch gleicher Steine.
    folge: x => {
      const d = spiele(x.folge.slice(0, 3), x.fen), h = d.history({verbose:true}), c = spiele('', x.fen), zug = c.move(x.m);
      return h.length >= 3 && spiesszwang(c, zug).some(s => !s.gedeckt && h[1].from === s.vorne &&
        h[2].from === zug.to && h[2].to === s.hinten &&
        (!d.attackers(s.hinten, d.turn()).length || WERT[h[2].captured] > WERT[zug.piece]));
    },
    fehlt: {
      // Der vordere Stein muss nicht weichen: Schlag des Angreifers oder Dazwischenziehen.
      zwang: {
        brett: (c, zug) => spiess(c, zug).length > 0,
        antwort: (san, zug) => {
          const c = new Chess(zug.after), a = c.move(san);
          return a.to === zug.to || spiess(new Chess(zug.after), zug).some(s => zwischen(zug.to, s.vorne).includes(a.to));
        },
      },
      hinten: {brett: (c, zug) => {const s = spiesszwang(c, zug); return s.length > 0 && s.every(x => x.gedeckt);}},
    },
  },
  'm-freibauer': {
    motiv: (c, zug) => {
      const f = freibauernzug(c, zug);
      return f?.frei && !f.blockade.length && !f.rennen.some(x => !x.koenigSchlaegt);
    },
    fehlt: {
      blockade: {
        brett: (c, zug) => !!freibauernzug(c, zug)?.blockade.length,
        antwort: (san, zug) => /x([a-h][1-8])/.exec(san)?.[1] === zug.to,
      },
      rennen: {
        brett: (c, zug) => freibauernzug(c, zug)?.rennen.some(x => !x.koenigSchlaegt),
        antwort: san => san.includes('='),
      },
    },
  },
  // Das Urteil folgt hier den Ergebnisklassen der Tablebase, nicht Centipawns.
  'm-zugzwang': {fehlt:{tempo:{}, vollstaendig:{}}},
  // Rettung statt Gewinn: geht hält Remis, jeder Zug ohne Schach verliert klar.
  'm-dauerschach': {
    ziel: 'remis',
    motiv: c => {const d = dauerschach(c); return !!d && !d.schutz.length && !d.flucht.length;},
    // Jeder eigene Zug der Folge gibt Schach, und eine Stellung oder ein Schachzug kehrt wieder.
    // Stockfish bricht die Hauptvariante oft vor der Stellungswiederholung ab; dann belegt der
    // wiederholte Schachzug den Kreislauf.
    folge: x => {
      const c = spiele('', x.fen), seen = [epd(c.fen())];
      let wieder = false;
      for (let i = 0; i < x.folge.length; i++) {
        c.move(x.folge[i]);
        if (i % 2 === 0 && !c.inCheck()) return false;
        wieder ||= seen.includes(epd(c.fen())) || (i % 2 === 0 && x.folge.slice(0, i).some((san, j) => j % 2 === 0 && san === x.folge[i]));
        seen.push(epd(c.fen()));
      }
      return wieder;
    },
    fehlt: {
      // Ein Stein zieht dazwischen oder schlägt den Schachgeber.
      schutz: {
        brett: c => !!dauerschach(c)?.schutz.length,
        antwort: (san, zug) => new Chess(zug.after).move(san).piece !== 'k',
      },
      // Keine Notlage: Vor dem Schach steht ein ungedeckter Stein ab Springerwert zum Schlagen;
      // das Dauerschach verschenkt den Gewinn.
      notlage: {
        brett: (c, zug) => {
          const b = new Chess(zug.before);
          return b.moves({verbose:true}).some(a => a.captured && WERT[a.captured] >= 3 && !b.attackers(a.to, c.turn()).length);
        },
      },
      // Kein Block und kein Schlag, aber der König entkommt auf ein Feld ohne weiteres sicheres Schach.
      zyklus: {
        brett: c => {const d = dauerschach(c); return !!d && !d.schutz.length && d.flucht.length > 0;},
        antwort: (san, zug) => dauerschach(new Chess(zug.after)).flucht.includes(san),
      },
    },
  },
  // Gefesselter Springer oder Läufer auf der e-Linie fällt, weil er nicht wegziehen darf.
  'm-fesselung-e-linie': {
    motiv: (c, zug) => eFesselung(c, zug).some(x => x.gefesselt && x.neu && x.gewinn >= 2 && !x.vorher),
    // Der gefesselte Stein bleibt stehen und wird auf seinem Feld geschlagen.
    folge: x => {
      const c = spiele('', x.fen), zug = c.move(x.m), h = spiele(x.folge, x.fen).history({verbose:true});
      return eFesselung(c, zug).some(f => f.gefesselt && f.neu && f.gewinn >= 2 && !f.vorher &&
        h.findIndex(a => a.from === f.stein) < 0 && h.some((a, i) => i % 2 === 0 && a.to === f.stein && a.captured) &&
        h.at(-1).to === f.stein) && reingewinn(x.fen, x.folge) >= 2;
    },
    fehlt: {
      // Ohne Fesselung zieht der angegriffene Stein einfach weg.
      bindung: {
        brett: (c, zug) => {
          const f = eFesselung(c, zug);
          return f.some(x => !x.gefesselt && x.neu && x.gewinn >= 2 && !x.vorher) && !f.some(x => x.gefesselt && x.gewinn >= 2);
        },
        antwort: (san, zug) => {
          const c = new Chess(zug.after), a = c.move(san);
          return eFesselung(new Chess(zug.after), zug).some(x => !x.gefesselt && x.stein === a.from);
        },
      },
      // Gefesselt, aber der Schlagabtausch auf dem Feld gewinnt nichts.
      druck: {
        brett: (c, zug) => {
          const f = eFesselung(c, zug);
          return f.some(x => x.gefesselt && x.neu && !x.vorher) && !f.some(x => x.gewinn >= 2);
        },
      },
    },
  },
  'm-koenig-im-zentrum': {
    motiv: (c, zug) => zentrumschach(c, zug).length > 0,
    fehlt: {
      linien: {brett: (c, zug) => !zentrumschach(c, zug).length && !c.inCheck()},
      opfer: {
        brett: (c, zug) => zentrumschach(c, zug).length > 0,
        antwort: (san, zug) => /x([a-h][1-8])/.exec(san)?.[1] === zug.to,
      },
    },
  },
  'm-gabel': {
    motiv: (c, zug) => ziele(c, zug).length >= 2,
    fehlt: {
      ziele: {brett: (c, zug) => ziele(c, zug).length < 2},
      sicherheit: {antwort: (san, zug) => /x([a-h][1-8])/.exec(san)?.[1] === zug.to},
    },
  },
  'm-grundreihe': {
    motiv: (c, zug) => {const g = grundreihe(c, zug); return g.schach && !g.flucht;},
    fehlt: {
      luft: {brett: (c, zug) => grundreihe(c, zug).flucht > 0},
      // Eindringfeld öfter verteidigt als vom Angreifer nachgedeckt.
      zugang: {brett: (c, zug) => c.attackers(zug.to, c.turn()).length > c.attackers(zug.to, zug.color).length},
    },
  },
  'm-ueberlastung': {
    motiv: (c, zug) => ueberlastet(c, zug).length > 0,
    fehlt: {
      aufgaben: {brett: (c, zug) => !ueberlastet(c, zug).length},
      // Die beste Antwort ist ein Schach: die Drohungen kommen nicht der Reihe nach.
      reihenfolge: {antwort: san => san.includes('+')},
    },
  },
  'm-abzug': {
    motiv: (c, zug) => abzug(c, zug).length > 0,
    fehlt: {
      linie: {brett: (c, zug) => !abzug(c, zug).length},
      tempo: {
        brett: (c, zug) => abzug(c, zug).length > 0,
        antwort: (san, zug) => /x([a-h][1-8])/.exec(san)?.[1] === zug.to,
      },
    },
  },
  'm-ablenkung': {
    motiv: (c, zug) => mattablenkung(c, zug).some(x => !x.ersatz.length),
    fehlt: {
      zwang: {
        brett: (c, zug) => c.inCheck() && !mattablenkung(c, zug).length,
        antwort: (san, zug) => /x([a-h][1-8])/.exec(san)?.[1] === zug.to,
      },
      ersatz: {brett: (c, zug) => mattablenkung(c, zug).some(x => x.ersatz.length > 0)},
    },
  },
  'm-bauernhebel': {
    motiv: (c, zug) => hebel(c, zug) && hebellinie(c, zug).length > 0,
    fehlt: {
      oeffnung: {brett: (c, zug) => hebel(c, zug) && !hebellinie(c, zug).length},
      // Die Linie öffnet sich, aber der Gegner schlägt den Hebelbauern mit Vorteil.
      ruecknahme: {
        brett: (c, zug) => hebel(c, zug) && hebellinie(c, zug).length > 0,
        antwort: (san, zug) => /x([a-h][1-8])/.exec(san)?.[1] === zug.to,
      },
    },
  },
  'm-zwischenzug': {
    motiv: (c, zug) => !!zwischenzug(c, zug),
    fehlt: {
      // Kein Schach: Die Drohung des Gegners kommt zuerst, seine beste Antwort ist ein Schach oder Matt.
      tempo: {brett: c => !c.inCheck(), antwort: san => /[+#]$/.test(san)},
      // Der Zwischenzug zwingt, aber sein Stein wird geschlagen: Das Material kommt nicht zurück.
      rueckkehr: {
        brett: (c, zug) => !!zwischenzug(c, zug),
        antwort: (san, zug) => /x([a-h][1-8])/.exec(san)?.[1] === zug.to,
      },
    },
  },
  // Der Turm bleibt auf der siebten Reihe und holt dort Material oder setzt matt.
  // abstand: Der beste Zug ohne Einbruch liegt mindestens einen Bauern zurück.
  'm-turm-siebte': {
    abstand: 100,
    motiv: (c, zug) => {
      const t = siebteReihe(c, zug);
      return !!t?.sicher && (t.bauern.length > 0 || !!t.koenig);
    },
    // Der eingedrungene Turm schlägt später auf derselben Reihe (oder die Folge endet matt),
    // ohne dass der Gegner das Material sofort zurückholt.
    folge: x => {
      const c = spiele('', x.fen), zug = c.move(x.m), reihe = zug.to[1];
      let feld = zug.to, nachschlag = false;
      for (const san of x.folge.slice(1)) {
        const a = c.move(san);
        if (a.color !== zug.color) {if (a.to === feld) return false; continue;}
        if (a.from !== feld) continue;
        feld = a.to;
        if (a.captured && a.to[1] === reihe) nachschlag = true;
      }
      return c.isCheckmate() || (nachschlag && reingewinn(x.fen, x.folge) >= 1);
    },
    fehlt: {
      // Das Einbruchsfeld ist nicht sicher: der Turm geht im Schlagabtausch verloren.
      einbruch: {
        brett: (c, zug) => {const t = siebteReihe(c, zug); return !!t && !t.sicher && (t.bauern.length > 0 || !!t.koenig);},
        antwort: (san, zug) => {const a = new Chess(zug.after).move(san); return a.to === zug.to && !!a.captured;},
      },
      // Der Turm steht sicher und hat Ziele, aber der Gegner ist mit eigenem Gegenspiel schneller.
      aktivitaet: {
        brett: (c, zug) => {const t = siebteReihe(c, zug); return !!t?.sicher && (t.bauern.length > 0 || !!t.koenig);},
        antwort: (san, zug) => {
          const c = new Chess(zug.after), a = c.move(san);
          return a.to !== zug.to && (c.inCheck() || !!a.captured || !!a.promotion);
        },
      },
    },
  },
  'm-f7-f2': {
    motiv: (c, zug) => f7f2(c, zug) && !f7deckung(c, zug).length && c.attackers(zug.to, zug.color).length > 0,
    fehlt: {
      deckung: {brett: (c, zug) => f7f2(c, zug) && f7deckung(c, zug).length > 0},
      angreifer: {brett: (c, zug) => f7f2(c, zug) && !c.attackers(zug.to, zug.color).length},
    },
  },
};

export const STELLEN3 = [
  // Springervorposten: derselbe Stützpunkt mit Turmtempo und möglichem Läufertausch.
  {"muster": "m-springervorposten", "id": "vorposten-london", "aus": "e-london", "s": "d4 d5 Bf4 f5 e3 Nh6 Nf3 e6 Bd3 Be7 O-O O-O Nbd2 Rf7", "m": "Ne5", "bis": 3, "warum": "Der Bauer d4 deckt den Springer. Kein schwarzer Bauer kann den Vorposten vertreiben. Der Springer greift den Turm f7 an."},
  {"muster": "m-springervorposten", "id": "vorposten-slawisch", "aus": "e-slawisch", "s": "d4 d5 c4 c6 Nf3 f5 Bf4 Nh6 e3 e6 Bd3 Be7 O-O O-O Nbd2 Rf7", "m": "Ne5", "bis": 3, "warum": "Der Bauer d4 deckt den Springer. Kein schwarzer Bauer kann den Vorposten vertreiben. Der Springer greift den Turm f7 an."},
  {"muster": "m-springervorposten", "id": "vorposten-caro", "aus": "e-caro-kann", "s": "e4 c6 d4 d5 exd5 cxd5 Nf3 f5 Bf4 Nh6 Bd3 e6 O-O Be7 Nbd2 O-O Re1 Rf7", "m": "Ne5", "bis": 3, "warum": "Der Bauer d4 deckt den Springer. Kein schwarzer Bauer kann den Vorposten vertreiben. Der Springer greift den Turm f7 an."},
  {"muster": "m-springervorposten", "id": "vorposten-london-tausch", "aus": "e-london", "s": "d4 d5 Bf4 f5 e3 Nh6 Nf3 e6 Be2 Bd6 O-O O-O Nbd2 Qe8 Bg5 a6 c4 Rf7", "m": "Ne5", "bis": 3, "warum": "Der Bauer d4 deckt den Springer. Der Läufer tauscht den Vorposten ab. Nach der Bauernrücknahme behält Weiß das Läuferpaar."},
  {"muster": "m-springervorposten", "id": "vorposten-london-f6", "ja": "vorposten-london", "fehlt": "halt", "i": 3, "ersatz": "f6", "bis": 3, "vergleich": "Schwarzer Bauer f6 statt f5.", "warum": "Der Bauer f6 schlägt den Springer. Die Bauerndeckung allein reicht nicht gegen einen angreifenden Bauern."},
  {"muster": "m-springervorposten", "id": "vorposten-london-tausch-d3", "ja": "vorposten-london-tausch", "fehlt": "deckung", "i": 0, "ersatz": "d3", "bis": 2, "vergleich": "Weißer Bauer d3 statt d4.", "warum": "Der Bauer steht auf d3. Nach dem Läuferschlag fehlt die Rücknahme mit einem Bauern."},

  // Dasselbe konstruierte Mattnetz; keine unabhängigen Häufigkeitsbelege.
  {"muster": "m-doppelschach", "id": "doppel-italienisch", "aus": "e-italienisch", "s": "e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 O-O Nxe4 Re1 d5 Bxd5 Qxd5 Nc3 Qa5 Nxe4 Bf5", "m": "Nf6+", "bis": 3, "warum": "Der Springer zieht nach f6 und gibt Schach. Zugleich gibt der Turm e1 Schach. Der Bauer g7 darf den Springer im Doppelschach nicht schlagen. Nach dem Königszug setzt der Turm auf e8 matt."},
  {"muster": "m-doppelschach", "id": "doppel-schottisch", "aus": "e-schottisch", "s": "e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 O-O Nxe4 Re1 d5 Bxd5 Qxd5 Nc3 Qh5 Nxe4 Bg4", "m": "Nf6+", "bis": 3, "warum": "Springer und Turm geben gemeinsam Schach. Nur ein Königszug ist erlaubt. Danach setzt der Turm auf e8 matt."},
  {"muster": "m-doppelschach", "id": "doppel-schottisch-dame", "aus": "e-schottisch", "s": "e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 O-O Nxe4 Re1 d5 Bxd5 Qxd5 Nc3 Qd6 Nxe4 Bg4", "m": "Nf6+", "bis": 3, "warum": "Der Springer auf f6 und der Turm e1 geben zugleich Schach. Der König muss nach d8. Der Turm setzt auf e8 matt."},
  {"muster": "m-doppelschach", "id": "doppel-russisch", "aus": "e-russisch", "s": "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Nd7 Bd3 b6 O-O Bb7 Nd2 a6 Ne4 h6 Qe2 b5", "m": "Nxd6#", "bis": 1, "warum": "Der Springer schlägt auf d6 und gibt Schach. Die Dame e2 gibt zugleich Schach. Bauer c7 und Läufer f8 dürfen den Springer im Doppelschach nicht schlagen. Die Stellung ist matt."},
  {"muster": "m-doppelschach", "id": "doppel-italienisch-be6", "ja": "doppel-italienisch", "fehlt": "doppelt", "i": 17, "ersatz": "Be6", "bis": 2, "vergleich": "Schwarzer Läufer e6 statt f5.", "warum": "Der Läufer e6 sperrt die e-Linie. Der Springer gibt nur einfach Schach. Der Bauer g7 schlägt den Springer."},
  {"muster": "m-doppelschach", "id": "doppel-schottisch-dame-bd7", "ja": "doppel-schottisch-dame", "fehlt": "koenig", "i": 17, "ersatz": "Bd7", "bis": 2, "vergleich": "Schwarzer Läufer d7 statt g4.", "warum": "Der Läufer auf d7 deckt e8. Nach dem Königszug nach d8 ist der Turmzug nach e8 kein Matt. Besser schlägt der Springer die Dame auf d6."},
  {"muster": "m-dauerschach", "id": "dauer-schottisch", "aus": "e-schottisch", "s": "e4 e5 Nf3 Nc6 d4 d6 Nc3 Nf6 Bb5 exd4 Nxd4 Bd7 Be3 g6 Qe2 h5 Nxc6 bxc6 e5 dxe5 Ba4 Bg7 Bc5 Nd5 O-O-O Qg5+ Kb1 Nxc3+ bxc3 Qxg2 Qa6 Bf8 Rhg1 Rb8+ Kc1 Qxh2 Be3 Ba3+ Kd2 Rd8 Bxc6 Bxc6+ Ke2 O-O Qxc6 Rd6 Qe4 Qh3 Rxd6 Bxd6 Rxg6+ fxg6 Qxg6+ Kh8", "m": "Qh6+", "bis": 5, "warum": "Weiß hat den Turm auf g6 gegeben und steht mit weniger Material. Die Dame pendelt zwischen h6 und g6 und gibt jedes Mal Schach. Der König kommt aus der Ecke nicht heraus."},
  {"muster": "m-dauerschach", "id": "dauer-spanisch", "aus": "e-spanisch", "s": "e4 e5 Nf3 Nc6 Bb5 Bd6 Ba4 Nf6 Qe2 Bc5 d3 Qe7 Nbd2 d6 Nf1 O-O c3 Ng4 Ne3 Qd7 d4 exd4 cxd4 Nxe3 Bxe3 Bb4+ Nd2 d5 Rc1 dxe4 Bxc6 Bxd2+ Bxd2 bxc6 O-O Qe6 Rfd1 Qxa2 Qxe4 Qxb2 Bc3 Qb6 Ba1 a5 d5 Qb5 Rb1 Qc5 Qf4 cxd5 Bxg7 Kxg7", "m": "Qg5+", "bis": 5, "warum": "Weiß hat den Läufer auf g7 gegeben und steht mit weniger Material. Die Dame pendelt zwischen g5 und f6 und gibt jedes Mal Schach. Der König kommt aus der Ecke nicht heraus."},
  {"muster": "m-dauerschach", "id": "dauer-koenigsgambit", "aus": "e-koenigsgambit", "s": "e4 e5 f4 exf4 Nc3 Qh4+ Ke2 Nf6 Nf3 Qh6 d4 c6 g3 g5 Qe1 Be7 h4 g4 Ne5 Nh5 gxf4 Qg7 Kd1 d6 Nd3 f5 d5 O-O e5 dxe5 fxe5 cxd5 Nxd5 Bd8 N5f4 Nxf4 Nxf4 b5 h5 Bb7 Bxb5 Qc7 Qf1 Bf3+ Be2 Qd7+ Ke1 Bxe2 Qxe2 Qc6 Rg1 Nd7 Rxg4+ fxg4 Qxg4+ Bg5 Qxg5+ Kh8 Ng6+ hxg6 Qh6+ Kg8 hxg6 Rf1+ Kxf1 Qf3+ Kg1 Qg3+ Kh1 Qe1+ Kg2 Qe2+ Kg1 Qg4+ Kh1 Qd1+ Kg2 Qg4+ Kh1 Qd1+ Kh2 Qe2+ Kg3 Qe1+ Kh3 Nf8 g7 Qh1+ Kg3", "m": "Qe1+", "bis": 5, "warum": "Schwarz hat weniger Material, und der weiße Bauer g7 steht kurz vor der Umwandlung. Die schwarze Dame gibt von e1 und e2 Schach. Der weiße König hat keine Bauern vor sich und findet kein sicheres Feld."},
  {"muster": "m-dauerschach", "id": "dauer-wien", "aus": "e-wien", "s": "e4 e5 Nc3 Nf6 Nf3 d6 d4 exd4 Qxd4 Nc6 Qd3 a6 Be3 Be7 Nd4 Ne5 Qd1 O-O Be2 c5 Nf3 Bd7 a4 Nxf3+ gxf3 Bc6 Bc4 b5 axb5 Bxb5 Qe2 Bxc4 Qxc4 Qc8 h4 Qb7 O-O-O a5 Rhg1 Rfb8 b3 a4 Bh6 Ne8 Rxg7+ Nxg7 Rg1 d5 Bxg7 Bg5+ Rxg5 dxc4 Bh6+ Kh8", "m": "Bg7+", "bis": 5, "warum": "Weiß hat die Dame verloren. Der Läufer pendelt zwischen g7 und h6 und gibt Schach. Der Turm g5 deckt den Läufer auf g7. Der König bleibt zwischen g8 und h8 gefangen."},
  {"muster": "m-dauerschach", "id": "dauer-koenigsgambit-qe3", "ja": "dauer-koenigsgambit", "fehlt": "schutz", "i": 60, "ersatz": "Qe3", "bis": 2, "vergleich": "Weiße Dame e3 statt h6.", "warum": "Die weiße Dame auf e3 deckt das Feld e1. Das Schach kostet die schwarze Dame."},
  {"muster": "m-dauerschach", "id": "dauer-spanisch-qa4", "ja": "dauer-spanisch", "fehlt": "notlage", "i": 47, "ersatz": "Qa4", "bis": 2, "vergleich": "Schwarze Dame a4 statt c5.", "warum": "Die ungedeckte Dame auf a4 hängt. Weiß gewinnt sie mit der eigenen Dame. Das Dauerschach verschenkt diesen Gewinn."},
  {"muster": "m-hinlenkung", "id": "hin-caro", "aus": "e-caro-kann", "s": "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 a3 a6 Re1 Nd6 Rd1 Ne4 Nf3 Qb5 Ng1 Qe5", "m": "Qd8+", "bis": 5, "warum": "Das Damenopfer lenkt den König auf die d-Linie. Der Läufer zieht mit Doppelschach ab. Danach setzt der Turm oder der Läufer matt."},
  {"muster": "m-hinlenkung", "id": "hin-mittelgambit", "aus": "e-mittelgambit", "s": "e4 e5 d4 d5 exd5 Qxd5 Nc3 Qe6 dxe5 Nf6 Ne4 Qxe5 Qd3 Nxe4 Bd2 a6 O-O-O h6", "m": "Qd8+", "bis": 5, "warum": "Der König nimmt die Dame auf d8. Der Läufer räumt die Turmlinie mit Doppelschach. Nach dem Königszug setzt der Turm matt."},
  {"muster": "m-hinlenkung", "id": "hin-russisch", "aus": "e-russisch", "s": "e4 e5 Nf3 Nf6 d4 d5 exd5 Qxd5 Nc3 Qe6 dxe5 a6 Ne4 Qxe5 Qd3 Nxe4 Ng1 h6 Bd2 a5 O-O-O b6", "m": "Qd8+", "bis": 5, "warum": "Das Damenopfer zieht den König auf die d-Linie. Das folgende Doppelschach erzwingt einen Königszug. Danach folgt Matt."},
  {"muster": "m-hinlenkung", "id": "hin-caro-re2", "ja": "hin-caro", "fehlt": "annahme", "i": 20, "ersatz": "Re2", "bis": 2, "vergleich": "Weißer Turm e2 statt d1.", "warum": "Der Turm steht auf e2. Nach dem Schlagen der Dame fehlt das Doppelschach auf der d-Linie. Der König überlebt das Angebot."},
  {"muster": "m-hinlenkung", "id": "hin-caro-qb6", "ja": "hin-caro", "fehlt": "alternativen", "i": 25, "ersatz": "Qb6", "bis": 2, "vergleich": "Schwarze Dame b6 statt e5.", "warum": "Die schwarze Dame kann das Angebot selbst schlagen. Der König bleibt auf e8. Das mögliche Doppelschach nach der Königsannahme genügt hier nicht zum Matt."},

  {"muster": "m-spiess", "id": "spiess-spanisch", "aus": "e-spanisch", "s": "e4 e5 Nf3 Nc6 Bb5 Nf6 d4 Nxd4 Nxd4 exd4 Qxd4 c5 Qd3 a6 e5 Ng4 Qe4 Qg5 Kd1 c4 Qe1 Qf4 Qb4 b6 Qxf8+ Rxf8 Bxf4 axb5 Ke1 f6 h3 fxe5 hxg4 Rxf4 Rxh7 Rxg4 Rh5 Rxg2 Kf1 Bb7 Nd2 d6 a3 Ba6", "m": "Rh8+", "bis": 3, "warum": "Der weiße Turm gibt auf der achten Reihe Schach. Der König muss die Reihe verlassen. Danach schlägt der Turm den Turm a8."},
  {"muster": "m-spiess", "id": "spiess-spanisch-bc8", "ja": "spiess-spanisch", "fehlt": "hinten", "i": 43, "ersatz": "Bc8", "bis": 3, "vergleich": "Schwarzer Läufer c8 statt a6.", "warum": "Hinter dem König steht jetzt der Läufer c8. Der Turm a8 deckt ihn. Nach dem Schach tauscht Weiß den Turm gegen den Läufer. Der König schlägt besser den Turm g2."},
  {"muster": "m-spiess", "id": "spiess-caro", "aus": "e-caro-kann", "s": "e4 c6 d3 Nf6 Nc3 g6 e5 Nh5 Bd2 c5 h4 d5 exd6 Qxd6 Be2 Qc6 d4 Qd7 d5 Qd6 Nh3 Qe5 Nb5 Bg4 Ba5 Na6 Bc3 Qxe2+ Qxe2 Bxe2 Kxe2 Bg7 Rad1 Bxc3 bxc3 Rd8 c4 Nf6 a3 O-O Rd3 Ne8 h5 Nac7 Nxa7 Ra8 Nb5 Nxb5 cxb5 gxh5 Re3 Nf6 c4 Rfe8 Rc1 b6 Rcc3 Kf8 Kd3 h4 Ng5 Ra7 Nf3 e6 Nxh4 exd5 cxd5 Rea8 Kc4 Ng8 Nf5 Ra5 d6 Nf6 Nh4", "m": "Ra4+", "bis": 3, "warum": "Der schwarze Turm gibt auf der vierten Reihe Schach. Der König muss die Reihe verlassen. Danach schlägt der Turm den Springer h4."},
  {"muster": "m-spiess", "id": "spiess-italienisch", "aus": "e-italienisch", "s": "e4 e5 Nf3 Nc6 Bc4 Be7 h3 d6 O-O g5 d4 g4 hxg4 Bxg4 c3 a6 Qb3 Na5 Bxf7+ Kf8 Qd1 Kxf7 Nxe5+ dxe5 Qxg4 Nf6 Qf5 Qc8 Qxe5 Nc4 Bf4 Ng4 Qh5+ Kf6", "m": "Bg5+", "bis": 3, "warum": "Der Läufer gibt auf der Diagonale Schach. Der König muss weichen. Danach schlägt der Läufer den Läufer e7."},
  {"muster": "m-spiess", "id": "spiess-italienisch-qg8", "ja": "spiess-italienisch", "fehlt": "zwang", "i": 27, "ersatz": "Qg8", "bis": 3, "vergleich": "Schwarze Dame g8 statt c8.", "warum": "Die Dame g8 schlägt den schachgebenden Läufer. Der König muss nicht weichen. Weiß gibt besser mit der Dame auf f5 Schach."},
  {"muster": "m-freibauer", "id": "frei-caro-durchbruch", "s": "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 f3 Nd7 Bd3 Bg6 Qe2 e6 Nh3 Ngf6 Be3 Qa5+ c3 Nxe4 fxe4 e5 O-O Bd6 Ng5 O-O Nf3 Rfe8 Bf2 exd4 cxd4 Bxe4 Bxe4 Nf6 Nd2 Nxe4 Nxe4 Qd5 Rae1 f5 Nc3 Rxe2 Nxd5 Rxe1 Bxe1 cxd5 Rxf5 Rd8 h3 g6 Bh4 gxf5 Bxd8 Bf8 Bf6 Bd6 Kf1 Bf4 Bh4 Bc1 b3 Kg7 Kf2 Bb2 Ke3 Kg6 Bd8 Bc1+ Ke2 Bb2 Ke3 Kf7 Kf4 Ke6 Ke3 Ba3 Kf4 Bb2 Ke3 Kd7 Be7 Kxe7 Kd3 Bxd4 Kxd4 Kd7 a4 Kc8 Kxd5 Kd8 Kd6 Ke8 Ke6 Kf8 Kxf5 Kg8 Ke6 Kg7 Kd7 Kh6 Kc8 Kh5 Kd8 Kh4 Ke8 Kg3 Kf8 Kh4 g4 Kxh3 Ke7 Kh2 Kd6 Kg2 Kc7 Kf2 Kxb7 Ke3 Kxa7 Kd4 Kb6 Kc3 Kc5 Kxb3 Kd4 Kxa4 Ke3 Kb4 Kf3 Kc5 Kg3 Kd6 Kf4 Kc7 Kf3 Kb8 Kg3 Ka8 Kf3 h5", "m": "g5", "aus": "e-caro-kann", "bis": 3, "warum": "Der Vorstoß bildet einen Freibauern. Der schwarze König ist am anderen Flügel. Der weiße König hält den gegnerischen Bauern auf."},
  {"muster": "m-freibauer", "id": "frei-caro-durchbruch-h6", "ja": "frei-caro-durchbruch", "fehlt": "blockade", "i": 139, "ersatz": "h6", "bis": 3, "vergleich": "Schwarzer Bauer h6 statt h5.", "warum": "Der schwarze Bauer steht eine Reihe weiter hinten. Er schlägt den vorgerückten Bauern. Der Vorstoß vergibt den Gewinn. Ein Königszug hält ihn fest."},

  // Analysefortsetzungen legaler Eröffnungsspuren, keine Partiequellen.
  {"muster": "m-freibauer", "id": "frei-slawisch", "aus": "e-slawisch", "s": "d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 e6 Bf4 Bb4 Rc1 O-O e3 Bxc3+ bxc3 Bd7 Ne5 a6 Be2 Bb5 c4 dxc4 Nxc4 Nbd7 O-O Rc8 Qd2 Ne4 Qb2 Bxc4 Rxc4 Rxc4 Bxc4 Qb6 Bb3 Rc8 Rc1 Rxc1+ Qxc1 g5 Bg3 Qb4 h3 h5 Bc7 g4 d5 Qc5 Qc4 b5 Qxc5 Ndxc5 hxg4 Nxb3 axb3 hxg4 f3 Nf6 dxe6 Nd5 Ba5 fxe6 e4 Nf6 Kf2 gxf3 g3 Nxe4+ Kxf3 Nd6 Kf4 Nb7 Bc3 a5 Bd2 a4 bxa4 bxa4 Bb4 e5+ Ke4 a3 g4 a2 Bc3 a1=B Bxa1 Kh7 Kxe5 Nd6 Kxd6 Kg6 Bf6 Kxf6 Kd5 Ke7 Ke5 Kf7 g5 Ke7 g6 Kd7 g7 Ke7 Kd5 Ke8", "m": "g8=Q+", "bis": 1, "warum": "Der Freibauer wandelt sich mit Schach um. Der schwarze König erreicht das Umwandlungsfeld nicht."},
  {"muster": "m-freibauer", "id": "frei-spanisch", "aus": "e-spanisch", "s": "e4 e5 Nf3 Nc6 Bb5 d6 Bxc6+ bxc6 d4 exd4 Nxd4 c5 Ne2 g6 Nbc3 Bg7 Be3 Bb7 Qd2 Qd7 O-O-O O-O-O Rhe1 h6 f3 Ne7 Nf4 a6 h4 f5 e5 Bxe5 Bxc5 g5 Rxe5 dxe5 Qe2 Qe8 Rxd8+ Qxd8 Bxe7 Qxe7 Ng6 Qh7 Nxh8 Qxh8 hxg5 hxg5 Qd3 e4 fxe4 Qh1+ Nd1 Bxe4 Qxa6+ Kd7 Qb5+ Kd8 g3 Bf3 Qd3+ Kc8 g4 Kb8 Qd2 Qf1 Qd3 Qxd3 cxd3 Bxd1 Kxd1 fxg4 Ke2 Kb7 Kf2 Kc6 b3 Kd7 Kg2 Ke6 Kf2 g3+ Kxg3 Kd5 Kg4 Kc5 Kxg5 Kb4 Kf6 Ka3 Ke6 Kxa2 Kd7 Kxb3 Kxc7 Ka4 Kd6 Ka5 Ke5 Kb6 Kd4 Kc6 Ke5 Kb6 d4 Ka6 d5 Kb6 d6 Ka6 d7 Kb6", "m": "d8=Q+", "bis": 1, "warum": "Der Freibauer erreicht die achte Reihe mit Schach. Der schwarze König ist zu weit entfernt, um die Umwandlung aufzuhalten."},
  {"muster": "m-freibauer", "id": "frei-caro", "aus": "e-caro-kann", "s": "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 f3 Nd7 Bd3 Bg6 Qe2 e6 Nh3 Ngf6 Be3 Qa5+ c3 Nxe4 fxe4 e5 O-O Bd6 Ng5 O-O Nf3 Rfe8 Bf2 exd4 cxd4 Bxe4 Bxe4 Nf6 Nd2 Nxe4 Nxe4 Qd5 Rae1 f5 Nc3 Rxe2 Nxd5 Rxe1 Bxe1 cxd5 Rxf5 Rd8 h3 g6 Bh4 gxf5 Bxd8 Bf8 Bf6 Bd6 Kf1 Bf4 Bh4 Bc1 b3 Kg7 Kf2 Bb2 Ke3 Kg6 Bd8 Bc1+ Ke2 Bb2 Ke3 Kf7 Kf4 Ke6 Ke3 Ba3 Kf4 Bb2 Ke3 Kd7 Be7 Kxe7 Kd3 Bxd4 Kxd4 Kd7 a4 Kc8 Kxd5 Kd8 Kd6 Ke8 Ke6 Kf8 Kxf5 Kg8 Ke6 Kg7 Kd7 Kh6 Kc8 Kh5 Kd8 Kh4 Ke8 Kg3 Kf8 Kxg2 Ke8 Kxh3 Kd8 h5 Kc8 h4 Kxb7 Kg4 Kxa7 h3 b4 Kf5 b5 h2 b6 Ke6 Ka6 Kd5 Ka7 Kc4 Ka6 Kb4 Ka7 Kxa4 Kb7 Ka5 Kc7 Ka4 Kd7 Ka5 Ke7 Ka4 Kf6 Ka5 Kg5 Kb4 Kf4 Kc5 Kg3 Kd6 Kf3 Ke7 Kg3 Kf8 Kg2 Kg7", "m": "b7", "bis": 3, "warum": "Der weiße Freibauer rückt auf die siebte Reihe. Eine auf h1 entstehende Figur kann der König schlagen. Der weiße Bauer wandelt sich deshalb zuerst sicher um."},
  {"muster": "m-freibauer", "id": "frei-caro-kf2", "ja": "frei-caro", "fehlt": "rennen", "i": 152, "ersatz": "Kf2", "bis": 3, "vergleich": "Weißer König f2 statt g2.", "warum": "Der weiße König erreicht das gegnerische Umwandlungsfeld nicht. Schwarz wandelt sich zuerst um. Beide Seiten bekommen eine Dame. Ein Königszug vor dem Bauernvorstoß gewinnt dagegen."},

  // Das Caro-Paar ist eine Analysevariation des bekannten Damenopfer-Motivs, keine Partiequelle.
  // Die legalen Turm-/Springertempi erlauben den Vergleich d1/e2 bei sonst identischem Brett.
  {muster:'m-koenig-im-zentrum', id:'zentrum-caro', bis:5, aus:'e-caro-kann',
    s:'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Re1 Nd6 Rd1 Ne4', m:'Qd8+',
    warum:'Das Damenopfer zieht den König auf die d-Linie. Der Läufer räumt die Turmlinie mit Doppelschach. Danach folgt Matt.'},
  {muster:'m-koenig-im-zentrum', id:'zentrum-caro-re2', bis:2, ja:'zentrum-caro', fehlt:'opfer', i:18, ersatz:'Re2',
    vergleich:'Weißer Turm e2 statt d1.',
    warum:'Der Turm steht neben der d-Linie. Nach dem Damenopfer fehlt das Doppelschach. Schwarz gewinnt die Dame gegen unzureichende Kompensation.'},
  {muster:'m-koenig-im-zentrum', id:'zentrum-hollaendisch', bis:1, aus:'Holländisch: Staunton-Gambit',
    s:'d4 f5 e4 g5 exf5 Nc6', m:'Qh5#',
    warum:'Die geöffneten Diagonalen zum König erlauben das sofortige Matt. Der vorgerückte g-Bauer kann das Schach nicht mehr abwehren.'},
  {muster:'m-koenig-im-zentrum', id:'zentrum-hollaendisch-g6', bis:2, ja:'zentrum-hollaendisch', fehlt:'linien', i:3, ersatz:'g6',
    vergleich:'Schwarzer Bauer g6 statt g5.',
    warum:'Der g-Bauer versperrt die Schachdiagonale. Der Damenausfall ist kein Schach. Der Bauer schlägt die Dame.'},
  {muster:'m-koenig-im-zentrum', id:'zentrum-spanisch', bis:5, aus:'e-spanisch',
    s:'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 Nxe5 Qd4 Nxf7', m:'Qxe4+',
    warum:'Das Schach auf der offenen e-Linie gewinnt Zeit gegen den unrochierten König. Schwarz erobert danach den Springer auf f7.'},
  {muster:'m-gabel', id:'gabel-italienisch', bis:4, aus:'e-italienisch', s:'e4 e5 Nf3 Nc6 Bc4 Be7 Ng5 h6', m:'Nxf7',
    warum:'Der Springer greift die Dame und den Turm an. Die Dame hat kein Fluchtfeld und geht verloren. Der Läufer deckt den Springer.'},
  {muster:'m-gabel', id:'gabel-london', bis:3, aus:'e-london', s:'d4 d5 Bf4 c5 e3 Nc6 Nc3 Nf6 Nb5 a6', m:'Nc7+',
    warum:'Der Läufer deckt den Springer auf c7. Der Springer bietet Schach und greift den Turm an.'},
  {muster:'m-gabel', id:'gabel-damengambit', bis:3, aus:'Damengambit', s:'d4 d5 c4 dxc4 Nc3 Nc6 d5 Nb4', m:'Qa4+',
    warum:'Die Dame bietet Schach und greift den ungedeckten Springer auf b4 an.'},
  {muster:'m-gabel', id:'gabel-london-koenig-turm', bis:3, aus:'e-london', s:'d4 d5 Bf4 c5 e3 Nc6 Nc3 e6 Nb5 Qe7', m:'Nc7+',
    warum:'Der Springer bietet Schach und greift den Turm auf a8 an. Der König weicht aus. Danach schlägt der Springer den Turm.'},
  {muster:'m-gabel', id:'gabel-london-d6', bis:2, ja:'gabel-london', fehlt:'sicherheit', i:1, ersatz:'d6',
    warum:'Der Bauer auf d6 verstellt die Deckung des Springers durch den Läufer. Die Dame schlägt den Springer auf c7.',
    vergleich:'Schwarzer d-Bauer d6 statt d5'},
  {muster:'m-gabel', id:'gabel-damengambit-d4', bis:3, ja:'gabel-damengambit', fehlt:'ziele', i:7, ersatz:'Nd4',
    warum:'Der Springer auf d4 wird vom Damenschach nicht mitangegriffen. Die Dame kann ihn stattdessen sofort auf d4 schlagen.',
    vergleich:'Schwarzer Springer d4 statt b4'},
  {muster:'m-grundreihe', id:'grundreihe-caro-vorstoss', aus:'e-caro-vorstoss',
    s:'e4 c6 d4 d5 e5 Bf5 Be3 e6 Nd2 Ne7 Ngf3 Nd7 Be2 c5 O-O Nc6 c4 Be7 cxd5 exd5 dxc5 Bxc5 Bxc5 Nxc5 Nb3 Qb6 Nxc5 Qxc5 Rc1 Qb6 Qxd5 Qxb2 Rxc6 O-O Rd6 Rfd8', m:'Rxd8+',
    warum:'Der König hat hinter seinen Bauern kein Fluchtfeld. Auf d8 schlägt der Turm mit Schach. Nach der Rücknahme setzt die Dame matt.'},
  {muster:'m-grundreihe', id:'grundreihe-slawisch', aus:'e-slawisch',
    s:'d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 e6 Bf4 Bb4 Rc1 O-O e3 Bxc3+ bxc3 Bd7 Ne5 a6 Be2 Bb5 c4 dxc4 Nxc4 Nbd7 O-O Rc8 Qd2 Ne4 Qb2 Bxc4 Rxc4 Rxc4 Bxc4 Qb6 Bb3 Rc8 Rc1 Ndf6', m:'Rxc8+',
    warum:'Der König hat hinter seinen Bauern kein Fluchtfeld. Die Dame und der Springer können nur unter weiterem Materialverlust dazwischenziehen.'},
  {muster:'m-grundreihe', id:'grundreihe-drache', aus:'e-beschleunigter-drache',
    s:'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nxc6 bxc6 Qd4 Nf6 e5 Nd5 Nc3 Bg7 Nxd5 cxd5 Qxd5 Rb8 Bc4 O-O O-O d6 exd6 Be6 dxe7 Qxe7 Qd3 Bxb2 Rb1 Bxc4 Qxc4 Rbc8 Qa6 Bxc1 Rfxc1 Rc3 Rb7 Qg5 Qf6', m:'Qxc1#',
    warum:'Die Dame auf f6 greift die schwarze Dame an. Schwarz schlägt trotzdem den ungedeckten Turm auf c1 mit Matt. Der weiße König hat hinter seinen Bauern kein Fluchtfeld.'},
  {muster:'m-grundreihe', id:'grundreihe-drache-zweite', aus:'e-beschleunigter-drache',
    s:'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nxc6 bxc6 Qd4 Nf6 e5 Nd5 Nc3 Bg7 Nxd5 cxd5 Qxd5 Rb8 Bc4 O-O O-O d6 exd6 Be6 dxe7 Qxe7 Qd3 Bxb2 Rb1 Bxc4 Qxc4 Rbc8 Qa6 Bxc1 Rfxc1 Rc3 Rb7 Qg5 Rd1 h5 Qxa7 Qg4 Rdb1 Qf4 g3 Qe4 h4 Rxc2 a4 Kg7 R7b4 Qd3 Qb6 Rd8 f3', m:'Qd1+',
    warum:'Der Turm auf c2 sperrt die Fluchtfelder der zweiten Reihe. Die Dame opfert sich auf d1. Nach dem Turmtausch ist der König matt.'},
  {muster:'m-grundreihe', id:'grundreihe-slawisch-qa8', bis:2, ja:'grundreihe-slawisch', fehlt:'zugang', i:35, ersatz:'Qa8',
    warum:'Die Dame auf a8 deckt den Turm auf c8. Nach dem Schlag auf c8 nimmt sie zurück. Weiß hat damit nur die Türme getauscht.',
    vergleich:'Schwarze Dame a8 statt b6'},
  {muster:'m-grundreihe', id:'grundreihe-drache-zweite-g2', bis:4, ja:'grundreihe-drache-zweite', fehlt:'luft', i:46, ersatz:'h3',
    warum:'Der Bauer steht noch auf g2. Er verstellt dem Turm auf der zweiten Reihe den Weg nach h2. Nach dem Damenopfer und dem Turmtausch flieht der König nach h2. Schwarz hat die Dame für einen Turm gegeben.',
    vergleich:'Weißer Bauer g2 statt g3; der h-Bauer erreicht h4 über h3'},
  {muster:'m-ueberlastung', id:'ueberlastung-london', bis:3, aus:'e-london',
    s:'d4 Nf6 Bf4 d5 e3 c5 Nf3 Nc6 Nbd2 cxd4 exd4 Bf5 c3 e6 Bg3 Bd6 a4 O-O Bb5 a6 Bxd6 Qxd6 Be2 Rfc8 h3 h6 O-O Qd8 Qb3 Ne4 Qd1 Qb6 Qb3 Qd8 Qd1 Nd6 Ne5 Qb6 Nxc6 Rxc6 Nb3 Ne4 a5 Qa7 Nc1 Nd6 Bd3 Qb8 Ra2 Bxd3 Nxd3 Ne4 Qg4 Rc7 Re1 Re7 Qf3 Qd6 Qf4 Qc6 Re3 Qb5 Ra3 Rc8 Qh4 Rec7 Qg4 Rc4 Qh4 Qe8 Ne5 Rd8', m:'Rxe4',
    warum:'Der Bauer auf d5 deckt den Springer und den Turm. Schlägt er den Turm auf e4 zurück, fällt sein eigener Turm auf c4.'},
  {muster:'m-ueberlastung', id:'ueberlastung-slawisch', bis:3, aus:'e-slawisch',
    s:'d4 d5 c4 c6 cxd5 cxd5 Bf4 Nf6 e3 Bf5 Qb3 Qb6 Qxb6 axb6 Nc3 e6 Rc1 Bb4 a3 Bxc3+ Rxc3 Nc6 f3 O-O Ne2 Na5 g4 Bb1 g5 Nh5 Bc7 Rfc8 Ng3 b5', m:'Bxa5',
    warum:'Der Läufer räumt die c-Linie. Jetzt ist der schwarze Turm auf c8 angegriffen. Sein Nachbar kann nicht zugleich den Läufer schlagen und ihn schützen. Schwarz lehnt den Läuferschlag ab und bleibt eine Figur zurück.'},
  {muster:'m-ueberlastung', id:'ueberlastung-caro-zweispringer', bis:3, aus:'e-caro-kann',
    s:'e4 c6 Nc3 d5 Nf3 Bg4 h3 Bxf3 Qxf3 Nf6 Be2 dxe4 Nxe4 Nbd7 Nxf6+ Nxf6 O-O e6 Rd1 Be7 d4 Qd5 Qe3 Qe4 c4 O-O Bf3 Qxe3 fxe3 h6 Bd2 Nh7 b4 a6 Be1 Ng5 Be2 f5 c5 Ne4 Kf1 Bg5 Bc4 Kf7 Bf2 Rad8 g3 g6 h4 Be7 a4 Ra8 Kg2 Rg8 Bd3 g5 Bxe4 fxe4 h5 g4 b5 Rgb8 Rf1 axb5 axb5 Bg5 Be1+ Ke8 Ba5 Rc8 b6 Bxe3 Bc3 e5 Ra5', m:'Rxa5',
    warum:'Der Läufer deckt den Turm und den Bauern auf d4. Schlägt er den Turm zurück, fällt der Bauer. Schwarz erhält zwei verbundene Freibauern. Der eigene Läufer muss dem e-Bauern noch Platz machen.'},
  {muster:'m-ueberlastung', id:'ueberlastung-italienisch', bis:3, aus:'e-italienisch',
    s:'e4 e5 Nf3 Nc6 Bc4 h6 O-O Nf6 d3 d6 c3 g5 Nbd2 Bg7 a4 a5 h3 g4 hxg4 Nxg4 Re1 Qf6 Nf1 h5 Bg5 Qg6 Qd2 Bf6 Bxf6 Nxf6 Qg5 Be6', m:'Qxg6',
    warum:'Der Bauer auf f7 deckt die Dame und den Läufer. Schlägt er die Dame zurück, fällt der Läufer.'},
  {muster:'m-ueberlastung', id:'ueberlastung-london-nf4', bis:2, ja:'ueberlastung-london', fehlt:'aufgaben', i:70, ersatz:'Nf4',
    warum:'Der Springer auf f4 greift den Turm auf c4 nicht an. Der Bauer auf d5 hat nur eine Deckungsaufgabe. Er schlägt den Turm auf e4 und gewinnt die Qualität.',
    vergleich:'Weißer Springer f4 statt e5'},
  {muster:'m-ueberlastung', id:'ueberlastung-caro-zweispringer-rf5', bis:4, ja:'ueberlastung-caro-zweispringer', fehlt:'reihenfolge', i:68, ersatz:'Rf5',
    warum:'Der Turm auf f5 schlägt zuerst den Bauern auf e5 mit Schach. Danach schlägt der Läufer den Turm auf a5 zurück.',
    vergleich:'Weißer Turm f5 statt f1'},
  {muster:'m-abzug', id:'abzug-italienisch', bis:3, aus:'e-italienisch',
    s:'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Nh5', m:'Ng5',
    warum:'Nach dem Springerabzug greift die Dame den Springer auf h5 an. Der abziehende Springer bedroht f7. Der Läufer deckt ihn auf g5.'},
  {muster:'m-abzug', id:'abzug-caro-vorstoss', bis:3, aus:'e-caro-vorstoss',
    s:'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 cxd4 Nxd4 Bc5', m:'Nxf5',
    warum:'Der Springer schlägt den Läufer auf f5. Dadurch greift der Läufer auf e3 den anderen Läufer an. Nach dem Läufertausch nimmt der Springer auf e3 zurück.'},
  {muster:'m-abzug', id:'abzug-london', bis:3, aus:'e-london',
    s:'d4 Nf6 Bf4 d5 e3 c5 Nf3 Nc6 Nbd2 cxd4 exd4 Bf5 c3 e6 Bg3 Bd6 a4 O-O Bb5 a6 Bxd6 Qxd6 Be2 Rfc8 h3 h6 O-O Qd8 Qb3 Ne4 Bd3', m:'Nxd2',
    warum:'Der Springer schlägt den Springer auf d2. Er gibt dabei die Diagonale zum Läufer auf d3 frei. Nach der Rücknahme fällt dieser Läufer.'},
  {muster:'m-abzug', id:'abzug-caro-vorstoss-bg5', bis:2, ja:'abzug-caro-vorstoss', fehlt:'linie', i:10, ersatz:'Bg5',
    warum:'Der Läufer steht auf g5 statt auf e3. Er greift den Läufer auf c5 nicht an. Die Dame schlägt zuerst den Läufer auf g5.',
    vergleich:'Weißer Läufer g5 statt e3'},
  {muster:'m-abzug', id:'abzug-italienisch-e3', bis:2, ja:'abzug-italienisch', fehlt:'tempo', i:0, ersatz:'e3',
    warum:'Der Bauer auf e3 verstellt die Deckung des Springers durch den Läufer. Die Dame schlägt den abziehenden Springer und deckt dabei den Springer auf h5.',
    vergleich:'Weißer Bauer e3 statt e4'},
  {muster:'m-ablenkung', id:'ablenkung-italienisch', bis:3, aus:'e-italienisch',
    s:'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O O-O Nc3 d6 Nh4 Nd7 Nf5 Kh8 Nh6 f6 Qh5 Nb6 Qf7 Nxc4 Qe6 Nb8', m:'Qg8+',
    warum:'Der Turm deckt f7. Das Damenopfer zwingt ihn nach g8. Jetzt setzt der Springer auf f7 matt.'},
  {muster:'m-ablenkung', id:'ablenkung-london', bis:3, aus:'e-london',
    s:'d4 Nf6 Bf4 d5 e3 e6 Nf3 Be7 Bd3 O-O O-O Nc6 Nbd2 a6 Nh4 Nd7 Nf5 Kh8 Nh6 f6 Qh5 Nb4 Qf7 Nxd3 Qxe6 b5', m:'Qg8+',
    warum:'Der Turm hält das Mattfeld f7. Er muss die Dame auf g8 schlagen. Danach setzt der Springer matt.'},
  {muster:'m-ablenkung', id:'ablenkung-caro-vorstoss', bis:3, aus:'e-caro-vorstoss',
    s:'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Bc4 Na6 O-O Nf6 Nc3 Be7 Be3 O-O Nh4 Bg6 Nf5 Nd7 Nh6+ Kh8 h3 f6 Qg4 Nb6 Qxe6 Nxc4 a3 Bd3', m:'Qg8+',
    warum:'Die Dame bietet sich mit Schach an. Nur der Turm kann sie schlagen. Damit gibt er die Deckung von f7 auf. Dort setzt der Springer matt.'},
  {muster:'m-ablenkung', id:'ablenkung-italienisch-ne3', bis:2, ja:'ablenkung-italienisch', fehlt:'zwang', i:16, ersatz:'Ne3',
    warum:'Der Springer steht auf e3 statt auf h6. Nach dem Damenopfer erreicht er f7 nicht. Der Gegner nimmt die Dame ohne Mattfolge.',
    vergleich:'Weißer Springer e3 statt h6'},
  {muster:'m-ablenkung', id:'ablenkung-italienisch-ne7', bis:2, ja:'ablenkung-italienisch', fehlt:'ersatz', i:23, ersatz:'Ne7',
    warum:'Der schwarze Springer steht auf e7 statt auf b8. Er schlägt die angebotene Dame. Der Turm bleibt auf f8 und deckt f7 weiter.',
    vergleich:'Schwarzer Springer e7 statt b8'},
  {muster:'m-bauernhebel', id:'hebel-spanisch', bis:3, aus:'e-spanisch',
    s:'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4 b4 g4', m:'d5',
    warum:'Der Bauer greift den Bauern auf e4 an. Er räumt die Diagonale des Läufers. Der Läufer schlägt den Bauern auf g4. Er fesselt den Springer auf f3 an die Dame.'},
  {muster:'m-bauernhebel', id:'hebel-caro-vorstoss', bis:3, aus:'e-caro-vorstoss',
    s:'e4 c6 d4 d5 e5 Bf5 Be3 e6 Nd2 Ne7 Ngf3 Nd7 Be2 c5 O-O b5', m:'dxc5',
    warum:'Der Bauer schlägt auf c5. Der Läufer auf e3 sieht jetzt bis c5 und hält den Bauern.'},
  {muster:'m-bauernhebel', id:'hebel-slawisch', bis:3, aus:'e-slawisch',
    s:'d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 e5', m:'dxe5',
    warum:'Der Bauer schlägt auf e5 und öffnet die d-Linie. Die Dame greift den Bauern auf d5 an.'},
  {muster:'m-bauernhebel', id:'hebel-spanisch-nh6', bis:2, ja:'hebel-spanisch', fehlt:'ruecknahme', i:7, ersatz:'Nh6',
    warum:'Der Springer steht auf h6 statt auf f6. Er deckt den Bauern auf d5 nicht. Der Läufer schlägt ihn.',
    vergleich:'Schwarzer Springer h6 statt f6'},
  {muster:'m-bauernhebel', id:'hebel-caro-vorstoss-bh6', bis:2, ja:'hebel-caro-vorstoss', fehlt:'oeffnung', i:6, ersatz:'Bh6',
    warum:'Der Läufer steht auf h6 statt auf e3. Durch das geräumte Feld sieht keine weiße Figur. Der Bauer auf g7 schlägt den Läufer.',
    vergleich:'Weißer Läufer h6 statt e3'},
  {muster:'m-zwischenzug', id:'zwischen-slawisch', bis:3, aus:'e-slawisch',
    s:'d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 e6 Bf4 Bb4 Rc1 O-O e3 Bxc3+ bxc3 Bd7 Ne5 a6 Be2 Bb5 c4 dxc4 Nxc4 Nbd7 O-O Rc8 Qd2 Ne4 Qb2 Bxc4 Rxc4 Rxc4 Bxc4 Qb6 Bb3 Rc8 Rc1 Qxb3', m:'Rxc8+',
    warum:'Die schwarze Dame hat den Läufer auf b3 geschlagen. Weiß schlägt zuerst den Turm auf c8 mit Schach. Der Springer stellt sich dazwischen. Danach schlägt die weiße Dame auf b3 zurück.'},
  {muster:'m-zwischenzug', id:'zwischen-caro-vorstoss', bis:3, aus:'e-caro-vorstoss',
    s:'e4 c6 d4 d5 e5 Bf5 c4 e6 Nc3 Ne7 Nf3 Nd7 h3 Bg6 cxd5 Nxd5 Bd3 Qa5 Bxg6 hxg6 Bd2 Qa6 Qe2 Qxe2+ Kxe2 Ne7 a4 c5 Rac1 a6 Ne4 Nc6 Rxc5', m:'Nxd4+',
    warum:'Der weiße Turm hat den Bauern auf c5 geschlagen. Schwarz schlägt zuerst den Bauern auf d4 mit Schach. Weiß nimmt den Springer. Danach schlägt der andere Springer den Turm auf c5.'},
  {muster:'m-zwischenzug', id:'zwischen-caro-kann', bis:3, aus:'e-caro-kann',
    s:'e4 c6 d4 d5 exd5 cxd5 Bd3 Nf6 h3 Nc6 c3 e5 dxe5 Nxe5 Qe2 Ne4 Bb5+ Bd7 Nf3 Ng6 Be3 Bd6 Nbd2 O-O Bxd7 Qxd7 Rd1 Rfe8 Nxe4 Rxe4 Ng5 Nf4 Bxf4', m:'Rxe2+',
    warum:'Der weiße Läufer hat den Springer auf f4 geschlagen. Schwarz schlägt zuerst die Dame auf e2 mit Schach. Der König nimmt zurück. Danach schlägt der Läufer auf f4 zurück.'},
  {muster:'m-zwischenzug', id:'zwischen-slawisch-ke7', ja:'zwischen-slawisch', fehlt:'tempo', i:13, ersatz:'Ke7',
    warum:'Der schwarze König steht auf e7 statt auf g8. Der Turmschlag auf c8 ist kein Schach. Die schwarze Dame setzt auf d1 matt.',
    vergleich:'Schwarzer König e7 statt g8; Schwarz rochiert nicht'},
  {muster:'m-zwischenzug', id:'zwischen-caro-vorstoss-be3', bis:2, ja:'zwischen-caro-vorstoss', fehlt:'rueckkehr', i:20, ersatz:'Be3',
    warum:'Der weiße Läufer steht auf e3 statt auf d2. Er deckt den Bauern auf d4. Nach dem Schach schlägt der Läufer den Springer. Schwarz hat für den Springer nur einen Bauern bekommen.',
    vergleich:'Weißer Läufer e3 statt d2'},
  {muster:'m-f7-f2', id:'f7-laeuferspiel', aus:'e-laeuferspiel', s:'e4 e5 Bc4 Nc6 Qh5 Nf6', m:'Qxf7#',
    warum:'Den Bauern auf f7 deckt nur der König. Der Läufer auf c4 stützt die Dame. Sie schlägt auf f7 und setzt matt.'},
  {muster:'m-f7-f2', id:'f7-philidor-legall', aus:'e-philidor', s:'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1', m:'Bxf7+',
    warum:'Schwarz hat die Dame genommen. Der Läufer schlägt auf f7 mit Schach. Der Springer auf e5 stützt ihn. Der König muss nach e7. Der zweite Springer setzt auf d5 matt.'},
  {muster:'m-f7-f2', id:'f7-zweispringer-h6', bis:3, aus:'e-italienisch', s:'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 h6', m:'Nxf7',
    warum:'Den Bauern auf f7 deckt nur der König. Der Springer schlägt ihn mit Rückendeckung des Läufers. Er greift die Dame und den Turm an. Schwarz rettet die Dame und verliert den Turm.'},
  {muster:'m-f7-f2', id:'f7-laeuferspiel-nh6', bis:2, ja:'f7-laeuferspiel', fehlt:'deckung', i:5, ersatz:'Nh6',
    warum:'Der Springer steht auf h6 statt auf f6. Er deckt den Bauern auf f7. Schlägt die Dame dort mit Schach, verliert sie sich an den Springer.',
    vergleich:'Schwarzer Springer h6 statt f6'},
  {muster:'m-f7-f2', id:'f7-zweispringer-bb5', bis:2, ja:'f7-zweispringer-h6', fehlt:'angreifer', i:4, ersatz:'Bb5',
    warum:'Der Läufer steht auf b5 statt auf c4. Er stützt den Springer auf f7 nicht. Der König schlägt den Springer.',
    vergleich:'Weißer Läufer b5 statt c4'},

  {muster:'m-zugzwang', id:'zugzwang-slawisch', bis:2, aus:'e-slawisch', s:'d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 e6 Bf4 Bb4 Rc1 O-O e3 Bxc3+ bxc3 Bd7 Ne5 a6 Be2 Bb5 c4 dxc4 Nxc4 Nbd7 O-O Rc8 Qd2 Ne4 Qb2 Bxc4 Rxc4 Rxc4 Bxc4 Qb6 Bb3 Rc8 Rc1 Rxc1+ Qxc1 g5 Bg3 Qb4 h3 h5 Bc7 g4 d5 Qc5 Qc4 b5 Qxc5 Ndxc5 hxg4 Nxb3 axb3 hxg4 f3 Nf6 dxe6 Nd5 Ba5 fxe6 e4 Nf6 Kf2 gxf3 g3 Nxe4+ Kxf3 Nd6 Kf4 Nb7 Bc3 a5 Bd2 a4 bxa4 bxa4 Bb4 e5+ Ke4 a3 g4 a2 Bc3 a1=B Bxa1 Kh7 Kxe5 Nd6 Kxd6 Kg6 Bf6 Kxf6 Kd5 Ke7 Ke5 Kf7', m:'Kf5',
    warum:'Der weiße König nimmt die Opposition ein. Schwarz muss sie mit einem Königszug aufgeben. Ein gedachtes Aussetzen würde die Stellung halten.'},
  {muster:'m-zugzwang', id:'zugzwang-spanisch', bis:2, aus:'e-spanisch', s:'e4 e5 Nf3 Nc6 Bb5 d6 Bxc6+ bxc6 d4 exd4 Nxd4 c5 Ne2 g6 Nbc3 Bg7 Be3 Bb7 Qd2 Qd7 O-O-O O-O-O Rhe1 h6 f3 Ne7 Nf4 a6 h4 f5 e5 Bxe5 Bxc5 g5 Rxe5 dxe5 Qe2 Qe8 Rxd8+ Qxd8 Bxe7 Qxe7 Ng6 Qh7 Nxh8 Qxh8 hxg5 hxg5 Qd3 e4 fxe4 Qh1+ Nd1 Bxe4 Qxa6+ Kd7 Qb5+ Kd8 g3 Bf3 Qd3+ Kc8 g4 Kb8 Qd2 Qf1 Qd3 Qxd3 cxd3 Bxd1 Kxd1 fxg4 Ke2 Kb7 Kf2 Kc6 b3 Kd7 Kg2 Ke6 Kf2 g3+ Kxg3 Kd5 Kg4 Kc5 Kxg5 Kb4 Kf6 Ka3 Ke6 Kxa2 Kd7 Kxb3 Kxc7 Ka4 Kd6 Ka5 Ke5 Kb6 Kd4 Kc6', m:'Kc4',
    warum:'Der weiße König bindet den schwarzen König in der Opposition. Der Bauer kann danach mit Unterstützung vorrücken. Ohne Zugpflicht hielte Schwarz remis.'},
  {muster:'m-zugzwang', id:'zugzwang-caro-kann', bis:2, aus:'e-caro-kann', s:'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 f3 Nd7 Bd3 Bg6 Qe2 e6 Nh3 Ngf6 Be3 Qa5+ c3 Nxe4 fxe4 e5 O-O Bd6 Ng5 O-O Nf3 Rfe8 Bf2 exd4 cxd4 Bxe4 Bxe4 Nf6 Nd2 Nxe4 Nxe4 Qd5 Rae1 f5 Nc3 Rxe2 Nxd5 Rxe1 Bxe1 cxd5 Rxf5 Rd8 h3 g6 Bh4 gxf5 Bxd8 Bf8 Bf6 Bd6 Kf1 Bf4 Bh4 Bc1 b3 Kg7 Kf2 Bb2 Ke3 Kg6 Bd8 Bc1+ Ke2 Bb2 Ke3 Kf7 Kf4 Ke6 Ke3 Ba3 Kf4 Bb2 Ke3 Kd7 Be7 Kxe7 Kd3 Bxd4 Kxd4 Kd7 a4 Kc8 Kxd5 Kd8 Kd6 Ke8 Ke6 Kf8 Kxf5 Kg8 Ke6 Kg7 Kd7 Kh6 Kc8 Kh5 Kd8 Kh4 Ke8 Kg3 Kf8 Kxg2 Kg8 Kf3 Kh8 Kg3 Kxh7 Kxh3 Kg8 Kg4 Kf7 Kf5 Ke8 Ke6 Kd8 Kf7 Kc7 Ke8 Kxb7 Kf8 Ka8 Ke7 Kb8 Kd6 Kc8 a5', m:'Kd8',
    warum:'Weiß hält die Könige in Opposition. Schwarz hat keinen Bauernzug. Jeder Königszug führt in ein verlorenes Bauernendspiel.'},
  {muster:'m-zugzwang', id:'zugzwang-slawisch-wartezug', bis:2, ja:'zugzwang-slawisch', fehlt:'vollstaendig', i:99, ersatz:'Ke8',
    warum:'Der schwarze König steht eine Reihe weiter hinten. Er kann die Opposition auf der siebten Reihe einnehmen. Weiß hält den Gewinn mit einem anderen Königszug.',
    vergleich:'Schwarzer König e8 statt f7'},
  {muster:'m-zugzwang', id:'zugzwang-caro-kann-reserve', bis:2, ja:'zugzwang-caro-kann', fehlt:'tempo', i:131, ersatz:'a6',
    warum:'Der schwarze Bauer steht auf a6 statt auf a5. Sein Vorrücken nach a5 spart einen Königszug. Damit hält Schwarz die Stellung remis.',
    vergleich:'Schwarzer Bauer a6 statt a5'},
  {"muster": "m-fesselung-e-linie", "id": "fessel-russisch", "aus": "e-russisch", "s": "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 c3 Nd7 g3 Nef6 Bg2 c6 d3 Ne5 O-O Bg4 a4 a5 Re1 Qd7", "m": "d4", "bis": 3, "warum": "Der weiße Turm steht auf der e-Linie. Davor steht der schwarze Springer, dahinter der König. Der Springer darf deshalb nicht wegziehen. Der Bauer greift ihn an und gewinnt ihn."},
  {"muster": "m-fesselung-e-linie", "id": "fessel-russisch-dame", "aus": "e-russisch", "s": "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d3 Nf6 g3 h6 h3 c6 Nbd2 Qe7+ Ne4", "m": "d5", "bis": 3, "warum": "Die schwarze Dame steht auf der e-Linie. Davor steht der weiße Springer, dahinter der König. Der Springer darf deshalb nicht wegziehen. Der Bauer greift ihn an und gewinnt ihn."},
  {"muster": "m-fesselung-e-linie", "id": "fessel-vierspringer", "aus": "e-vierspringer", "s": "e4 e5 Nf3 Nf6 Nc3 Nc6 Bb5 Bc5 Nxe5 a6 Bxc6 dxc6 O-O Bd4 Nf3 c5 Ne2 Nxe4 Nexd4 cxd4", "m": "Re1", "bis": 3, "warum": "Der Turm zieht auf die e-Linie. Davor steht der schwarze Springer, dahinter der König. Der Springer darf deshalb nicht wegziehen. Bis Schwarz den König in Sicherheit bringt, geht der Springer verloren."},
  {"muster": "m-fesselung-e-linie", "id": "fessel-philidor", "aus": "e-philidor", "s": "e4 e5 Nf3 Nf6 Nc3 d6 d4 Nbd7 Bd3 g6 Bg5 exd4 Nxd4 a6 f4 Bg7 O-O O-O Qe1 h6 Bh4 Re8 Nd5 c6 Nxf6+ Nxf6 c3 Qa5 Nb3 Qb6+ Kh1 Nxe4 Bxe4", "m": "Bf5", "bis": 7, "warum": "Der schwarze Turm steht auf der e-Linie. Davor steht der weiße Läufer, dahinter die Dame. Der Läufer darf deshalb nicht wegziehen. Schwarz greift ihn zweimal an und holt die geopferte Figur zurück."},
  {"muster": "m-fesselung-e-linie", "id": "fessel-russisch-be6", "ja": "fessel-russisch", "fehlt": "bindung", "i": 17, "ersatz": "Be6", "bis": 2, "vergleich": "Schwarzer Läufer e6 statt g4.", "warum": "Der schwarze Läufer steht zwischen Springer und König. Der Springer ist nicht gefesselt. Er zieht mit Schach weg."},
  {"muster": "m-fesselung-e-linie", "id": "fessel-philidor-f3", "ja": "fessel-philidor", "fehlt": "druck", "i": 14, "ersatz": "f3", "bis": 2, "vergleich": "Weißer Bauer f3 statt f4.", "warum": "Der Bauer f3 deckt den gefesselten Läufer. Der Tausch bringt Schwarz die geopferte Figur nicht zurück."},
  {"muster": "m-turm-siebte", "id": "turm-caro", "aus": "e-caro-kann", "s": "e4 c6 Nc3 c5 Nge2 Nc6 d4 cxd4 Nxd4 g6 Be3 Bg7 Qd2 d6 f3 Nf6 h3 Qa5 Nb3 Qc7 h4 Ne5 h5 Nxh5 Qf2 Nxf3+ gxf3 Bxc3+ bxc3 Be6 Bd4 Bxb3 Bb5+ Kf8 Bxh8 Bc4 Bxc4 Qxc4 Qd4 Qb5 a4 Qg5 Rb1 Kg8 Qd2 Qg3+ Qf2 Kxh8 Qxg3 Nxg3 Rh3 Nh5", "m": "Rxb7", "bis": 3, "warum": "Der weiße Turm dringt auf die siebte Reihe ein und nimmt dabei einen Bauern. Von dort greift er den nächsten Bauern auf derselben Reihe an. Schwarz kann ihn nicht rechtzeitig decken."},
  {"muster": "m-turm-siebte", "id": "turm-caro-laeufer", "aus": "e-caro-kann", "s": "e4 c6 d3 Qc7 Bd2 d6 c4 Nd7 g3 a6 Nf3 b5 Na3 e6 Rc1 Qb8 Bg2 Ngf6 Nd4 Qb6 cxb5 Qxd4 Bc3 Qb6 bxc6 Ne5 c7 Be7 d4 Ned7 O-O Qxc7 e5 Nd5 Bb4 Qb7 Qe1 a5 Bxd6 Bxd6 exd6 O-O Nc4 N7f6 b3 Qb8 a4 Bd7 Nxa5 Rd8 Nc4 Qxb3 a5 Ra6 Qd2 Rb8 Ne5 Rxd6 g4 Qb7 f4 Qa7 g5 Ne8 f5 exf5 Nc4 Ndc7 Nxd6 Nxd6 Qe1 g6 Kh1 Ne4 Bxe4 Rb5 Qf2 Rxa5 Bf3 Nd5 Qb2 Ne3 Rfe1 Ng4", "m": "Re7", "bis": 7, "warum": "Der Turm zieht auf die siebte Reihe. Dort greift er den Läufer an, hinter dem die Dame steht. Der Läufer fällt."},
  {"muster": "m-turm-siebte", "id": "turm-spanisch", "aus": "e-spanisch", "s": "e4 e5 Nf3 Nc6 Bb5 Nd4 Be2 Nf6 O-O Nxe2+ Qxe2 d6 Rd1 h6 d4 exd4 Nxd4 Bd7 a4 c6 Nc3 Qa5 Nf3 Rd8 Rd3 Be7 h3 Be6 Re3 Nd7 Nd4 Qe5 Nf5 Bg5 Rg3 Kf8 Bxg5 hxg5 Qe3 g4 hxg4 Bxf5 gxf5 Nf6 Qxa7 Rh6 Rd1 Nxe4 Nxe4 Kg8 Qd4 Qxd4 Rxd4 Re8 Rxd6 Rxe4 Rd8+ Kh7 Rd1 Reh4 Kf1 Rxa4", "m": "Rd7", "bis": 3, "warum": "Der Turm zieht auf die siebte Reihe. Dort stehen zwei schwarze Bauern, die er beide angreift. Er holt sich einen davon."},
  {"muster": "m-turm-siebte", "id": "turm-spanisch-doppel", "aus": "e-spanisch", "s": "e4 e5 Nf3 Nc6 Bb5 Bc5 O-O d6 a4 Nf6 Bxc6+ bxc6 d3 a6 h3 h6 Nbd2 Bd7 a5 O-O c3 Nh7 b4 Ba7 Qc2 Ng5 Qd1 Ne6 Nb3 f5 exf5 Rxf5 Be3 Nf4 Re1 Qe7 d4 Raf8 Bxf4 Rxf4 Nbd2 Qe6 dxe5 Qg6 Kh1 c5 exd6 Qxd6 Qb3+ c4 Nxc4 Qd5 Rad1 Qxc4 Qxc4+ Rxc4 Rxd7 Rxc3", "m": "Ree7", "bis": 3, "warum": "Der zweite Turm kommt auf die siebte Reihe. Zwei Türme auf dieser Reihe greifen den Bauern vor dem König an. Er fällt mit Schach."},
  {"muster": "m-turm-siebte", "id": "turm-italienisch", "aus": "e-italienisch", "s": "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 d5 Bb3 Be6 Ng5 Qd7 h3 dxe4 Bxe6 fxe6 Nxe4 Nxe4 dxe4 Qxd1+ Kxd1 Bc5 c3 Bxf2 Ke2 O-O Be3 Bg3 Rc1 Ne7 Bc5 Rae8 Rd1 Ng6 Bxf8 Nxf8 Kf3 Bf4 g3 Bg5 Na3 h5 Rd3 Be7 Nc4 b5 Nxe5 h4 gxh4 Bd6 Ng4 Ng6 e5 Rf8+ Kg3 Nxe5 Nxe5 Bxe5+ Kg2 Rf6 a3 Rg6+ Kh1 Rf6 Kg1 Bd6 Re1 Kf8 b4 Ke7 Re4 Bf4 Red4 e5", "m": "Rd7+", "bis": 3, "warum": "Der Turm dringt mit Schach auf die siebte Reihe ein. Der zweite Turm deckt ihn von hinten. Nach dem Königszug schlägt er einen Bauern."},
  {"muster": "m-turm-siebte", "id": "turm-italienisch-schwarz", "aus": "e-italienisch", "s": "e4 e5 Nf3 Nc6 Bc4 h6 d4 d6 dxe5 Bg4 Bb5 dxe5 Qxd8+ Rxd8 Nc3 Bxf3 Bxc6+ bxc6 gxf3 Nf6 Na4 Nh5 c3 Nf4 Bxf4 exf4 b3 f5 Rd1 fxe4 Rxd8+ Kxd8 fxe4 Rg8 Ke2 g5 Rd1+ Ke7 Kf3 g4+ Kxf4 h5 Nc5 Bh6+ Kg3 Bg7 c4 Be5+ f4 h4+ Kxh4 Bxf4 Rd7+ Ke8 Rd3 Ke7 Rd1 Be5 Rd2 Bf6+ Kg3 Be5+ Kh4 g3 hxg3 Bxg3+ Kh3 Bd6 Nd3 Rg3+ Kh4 Re3 Kg5 Rxe4 c5 Bg3 Rd1 Kf7 Rd2 a5 Nf2 Rb4 Rb2 Ke6 Ng4 Re4 Nf2 Bh4+ Kg6 Bxf2 Rxf2 a4 Rf6+ Kd5 Rf5+ Kd4 Kf7 a3 Kf6", "m": "Re2", "bis": 9, "warum": "Der schwarze Turm dringt auf die zweite Reihe ein. Dort greift er den Bauern am Rand an. Weiß verliert ihn."},
  {"muster": "m-turm-siebte", "id": "turm-italienisch-e1", "ja": "turm-italienisch", "fehlt": "einbruch", "i": 72, "ersatz": "Re1", "bis": 2, "vergleich": "Weißer Turm e1 statt d4.", "warum": "Der Turm auf der siebten Reihe steht ohne Deckung. Der König schlägt ihn."},
  {"muster": "m-turm-siebte", "id": "turm-caro-laeufer-d3", "ja": "turm-caro-laeufer", "fehlt": "aktivitaet", "i": 78, "ersatz": "Bd3", "bis": 2, "vergleich": "Weißer Läufer d3 statt f3.", "warum": "Der weiße Läufer steht nicht mehr auf der langen Diagonale. Der schwarze Läufer zieht mit Schach weg. Dann schlägt die Dame den Turm auf der siebten Reihe."},
];

export function zugfolge3(x, stellen = STELLEN3) {
  if (!x.ja) return x.s;
  const s = stellen.find(y => y.id === x.ja).s.split(' ');
  s[x.i] = x.ersatz;
  return s.join(' ');
}

// Spätere Gegnerentscheidungen der Folge (Index 3, 5, …) unabhängig gerechnet; Index 1 ist die beste Antwort aus r.zug.
const gegnerIndizes3 = folge => Array.from({length:Math.max(0, Math.ceil((folge.length - 3) / 2))}, (_, k) => 3 + 2 * k);
export function gegnerabweichung3(g, gespielt) {
  const sign = new Chess(g.fen).turn() === 'w' ? 1 : -1;
  const wert = g.rechnung.varianten.find(v => v.folge[0] === gespielt)?.wert ?? g.nach?.varianten[0]?.wert;
  return wert ? Math.max(0, sign * (centi(g.rechnung.varianten[0].wert) - centi(wert))) : NaN;
}

function wertung3(fen, m, r) {
  const sign = new Chess(fen).turn() === 'w' ? 1 : -1;
  const kandidat = r.vorher.varianten.find(v => v.folge[0] === m);
  const zugwert = kandidat?.wert ?? r.zug.varianten[0].wert;
  return {sign, zugwert, zugwertAus:kandidat ? 'vorher' : 'zug',
    verlustCp:Math.max(0, sign * (centi(r.vorher.varianten[0].wert) - centi(zugwert)))};
}

// Rettungsmuster (ziel 'remis'): geht hält Remis (Zug und beste Antwort höchstens 0,50 von 0,00,
// höchstens 0,30 hinter dem Bestzug), und der beste Zug ohne Schach unter den Varianten verliert
// mindestens 2,00; weil die Varianten absteigend sortiert sind, gilt das für jeden Zug ohne Schach.
// gehtNicht wie üblich, zusätzlich ist "besser" kein anderes Remisschach.
export function remis3(fen, m, r, gegenbeispiel) {
  const w = wertung3(fen, m, r), errors = [];
  const schach = san => {const c = new Chess(fen); c.move(san); return c.inCheck();};
  if (gegenbeispiel) {
    const b = r.vorher.varianten[0];
    if (w.verlustCp < 150 || w.sign * centi(w.zugwert) >= 200) errors.push('Gegenbeispielschwelle');
    if (schach(b.folge[0]) && Math.abs(centi(b.wert)) <= 50) errors.push('besser ist selbst ein Remisschach');
    return errors;
  }
  if (Math.abs(centi(w.zugwert)) > 50 || Math.abs(centi(r.zug.varianten[0]?.wert ?? w.zugwert)) > 50 || w.verlustCp > 30) errors.push('Remisschwelle');
  const ruhig = r.vorher.varianten.find(v => !schach(v.folge[0]));
  if (!ruhig || w.sign * centi(ruhig.wert) > -200) errors.push('Zug ohne Schach verliert nicht klar');
  return errors;
}

// Setzt m matt, bleibt die Rechnung nach dem Zug leer; Wert und Folge kommen dann aus "vorher".
// Ein Gegenbeispiel verliert mindestens 1,5 Bauern zum besten Zug und gewinnt selbst nicht mehr klar.
// Alle Stellungen in einem fortsetzbaren Lauf; verfehlte Schwellen werden protokolliert,
// der Lauf geht weiter. Übernommen wird nur ein Muster, das pruefeMuster3 besteht.
export async function rechneMuster3(ordner, stellen = STELLEN3, tablebase = gespeicherteTablebase3()) {
  const {engine, motor, rechnung} = await rechenwerk(ordner);
  const je = {}, verworfen = [];
  try {
    for (const x of stellen) {
      const s = zugfolge3(x, stellen), c = spiele(s), fen = c.fen();
      // Kanonisches SAN in der eigenen Stellung: das Schach des Partners kann hier kein Matt sein.
      const m = new Chess(fen).move(x.ja ? stellen.find(y => y.id === x.ja).m : x.m).san;
      const vorher = await rechnung(fen);
      const zug = c.move(m);
      const r = {motor, vorher, zug:await rechnung(c.fen())};
      if (x.muster === 'm-zugzwang') {
        if (!tablebase[x.id]) throw Error(x.id + ': Tablebase-Beleg fehlt');
        r.tablebase = tablebase[x.id];
      }
      if (['m-ablenkung', 'm-hinlenkung'].includes(x.muster)) {
        const legal = c.moves({verbose:true});
        const annahmen = legal.filter(a => a.captured && a.to === zug.to).map(a => a.san);
        const ablehnung = r.zug.varianten.map(v => v.folge[0]).find(san => !annahmen.includes(san)) ?? x.ablehnung;
        if (legal.some(a => !annahmen.includes(a.san)) && !ablehnung) throw new Error(x.id + ': explizite Ablehnung erforderlich');
        r.zweige = [];
        if (!x.ja && x.muster === 'm-ablenkung') {
          const motiv = mattablenkung(c, zug).find(y => !y.ersatz.length);
          if (!motiv) throw Error(x.id + ': keine reine Mattfeld-Ablenkung');
          const direkt = new Chess(fen); direkt.move(motiv.sofort);
          r.ablenkung = {verteidiger:motiv.von, ziel:motiv.ziel, sofort:motiv.sofort,
            ruecknahme:motiv.ruecknahme, rechnung:await rechnung(direkt.fen())};
        }
        for (const san of [...annahmen, ...(ablehnung ? [ablehnung] : [])]) {
          const d = new Chess(c.fen()); d.move(san);
          r.zweige.push({art:annahmen.includes(san) ? 'annahme' : 'ablehnung', s:[m, san], rechnung:await rechnung(d.fen())});
        }
      }
      const w = wertung3(fen, m, r);
      Object.assign(r, {zugwert:w.zugwert, verlustCp:w.verlustCp, zugwertAus:w.zugwertAus});
      const aus = x.ja ? stellen.find(y => y.id === x.ja).aus : x.aus;
      let folge = [m, ...(r.zug.varianten[0]?.folge ?? [])].slice(0, x.bis);
      if (r.tablebase) {
        const nach = r.tablebase.zug;
        let beste = nach.zuege.filter(z => -tbWert3(z.tb) === tbWert3(nach.tb));
        if (nach.tb === 'loss') {
          const d = Math.max(...beste.map(z => Math.abs(z.dtm ?? z.dtz ?? 0)));
          beste = beste.filter(z => Math.abs(z.dtm ?? z.dtz ?? 0) === d);
        }
        if (x.fehlt) beste = beste.filter(z => new Chess(c.fen()).move(z.san).piece === (x.fehlt === 'tempo' ? 'p' : 'k'));
        if (!beste.length) throw Error(x.id + ': Tablebase-Verteidigung fehlt');
        folge = [m, beste[0].san];
      }
      r.gegner = [];
      for (const i of gegnerIndizes3(folge)) {
        const d = spiele(folge.slice(0, i), fen), g = {i, fen:d.fen(), rechnung:await rechnung(d.fen())};
        if (!g.rechnung.varianten.some(v => v.folge[0] === folge[i])) {d.move(folge[i]); g.nach = await rechnung(d.fen());}
        const a = gegnerabweichung3(g, folge[i]);
        if (!(a <= 50)) console.log(`${x.id}: Gegnerzug ${i + 1} ${folge[i]} verliert ${a} cp – Folge vorher beenden (bis)`);
        r.gegner.push(g);
      }
      const besser = r.tablebase?.vorher.zuege.find(z => -tbWert3(z.tb) === tbWert3(r.tablebase.vorher.tb))?.san ?? vorher.varianten[0].folge[0];
      const stelle = {id:x.id, paar:x.ja ?? x.id, fen, s, aus, m, folge, warum:x.warum,
        ...(x.ja ? {fehlt:x.fehlt, besser, vergleich:x.vergleich} : {}), rechnung:r};
      const ok = r.tablebase ? !pruefeZugzwang3(stelle, !!x.ja).length : MUSTER3[x.muster]?.ziel === 'remis' ? !remis3(fen, m, r, !!x.ja).length : x.ja ? w.verlustCp >= 150 && w.sign * centi(w.zugwert) < motor.klarGewinnCp
        : w.sign * centi(w.zugwert) >= motor.klarGewinnCp && w.sign * centi(r.zug.varianten[0]?.wert ?? w.zugwert) >= motor.klarGewinnCp && w.verlustCp <= 30;
      console.log(`${x.id}: Wert ${centi(w.zugwert)}, Verlust ${w.verlustCp}${ok ? '' : ' – verworfen'}`);
      if (!ok) {verworfen.push({id:x.id, wert:w.zugwert, verlustCp:w.verlustCp}); continue;}
      (je[x.muster] ??= {id:x.muster, geht:[], gehtNicht:[]})[x.ja ? 'gehtNicht' : 'geht'].push(stelle);
      writeFileSync(join(ordner, 'muster3-zwischenstand.json'), JSON.stringify({je, verworfen}, null, 2)+'\n');
    }
  } finally {engine.close();}
  const lieferungen = [], fehler = {};
  for (const l of Object.values(je)) {
    const e = pruefeMuster3(l);
    if (e.length) fehler[l.id] = e; else lieferungen.push(l);
  }
  const out = {lieferungen, verworfen, fehler};
  writeFileSync(join(ordner, 'muster3.json'), JSON.stringify(out, null, 2)+'\n');
  return out;
}

const epd = fen => fen.split(' ').slice(0, 4).join(' ');
// Redaktionelle Hinweise sind von den gerechneten Schachurteilen getrennt.
export function redaktion3(text) {
  const hinweise = [];
  if (/\b(?:[KQRBNDTLS][a-h1-8]?x?[a-h][1-8][+#]?|[a-h]x[a-h][1-8](?:=[QRBNDTLS])?[+#]?|[O0]-[O0](?:-[O0])?)[.!?,;:]?(?=\s|$)/u.test(text)) hinweise.push('Zugschrift im gesprochenen Feld');
  if (text.includes(';')) hinweise.push('Mehrere Gedanken mit Semikolon');
  return hinweise;
}

// Brettbehauptungen im gesprochenen Feld. Zustände („ungedeckt“, „nur“, „frei“) gelten beim Schlüsselzug, also vor oder
// direkt nach ihm, Deckungsaufgaben nur davor: Die Taktik selbst macht sie später wahr. Feldbeziehungen aus kurse.js
// dürfen in irgendeiner Stellung der Folge stimmen. Verneinte und bedingte Sätze zählen nicht.
const FIGUR3 = {Bauer:'p', Springer:'n', Läufer:'b', Turm:'r', Dame:'q', König:'k'};
const FIG3 = '(Bauer|Springer|Läufer|Turm|Dame|König)\\p{L}*';
const REIHE3 = ['erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste', 'siebte', 'achte'];
const VORBEHALT3 = /(?<!\p{L})(nicht|kein\p{L}*|droht|drohen|würde|wäre|wären|sonst|wenn|falls|könnte|kann|können|soll|nimmt|schlägt\s+er)(?!\p{L})/iu;
const felder3 = () => [...'abcdefgh'].flatMap(f => [...'12345678'].map(r => f + r));
export function brett3(x) {
  const c = spiele('', x.fen), P = [c.fen()];
  for (const san of x.folge ?? [x.m]) {c.move(san); P.push(c.fen());}
  const ziel = new Chess(x.fen).move(x.m).to;
  const errors = [], amZug = test => P.slice(0, 2).some(fen => test(new Chess(fen)));
  for (const s of (x.warum ?? '').split(/(?<=[.!?])\s+/)) {
    if (P.slice(1).every((fen, i) => aussagen(s, P[i], fen).length)) errors.push(aussagen(s, P[0], P[1])[0] ?? `„${s}“: Beziehung stimmt nicht`);
    if (VORBEHALT3.test(s)) continue;
    for (const [, fig, q] of s.matchAll(new RegExp(`ungedeckt\\p{L}*\\s+${FIG3}\\s+auf\\s+([a-h][1-8])`, 'gu')))
      if (!amZug(b => b.get(q)?.type === FIGUR3[fig] && !b.attackers(q, b.get(q).color).length)) errors.push(`„${s}“: ${q} ist beim Schlüsselzug gedeckt`);
    if (/(?<!\p{L})frei(?!\p{L})/u.test(s) && !/(?<!\p{L})(gibt|geben|gab)(?!\p{L})/u.test(s)) {
      const reihe = s.match(new RegExp(`(?<!\\p{L})(${REIHE3.join('|')})n?\\s+Reihe`, 'u')), linie = s.match(/(?<!\p{L})([a-h])-Linie/u);
      const linienfelder = reihe ? [...'abcdefgh'].map(f => f + (REIHE3.indexOf(reihe[1]) + 1)) : linie ? [...'12345678'].map(r => linie[1] + r) : null;
      if (linienfelder && !amZug(b => linienfelder.every(q => !b.get(q)))) errors.push(`„${s}“: ${reihe ? reihe[0] : linie[0]} ist beim Schlüsselzug nicht frei`);
    }
    const nur = s.match(new RegExp(`${FIG3}(?:\\s+auf\\s+([a-h][1-8]))?\\s+(greift|trifft|bedroht|deckt)\\p{L}*\\s+nur\\s+(?:den|die|das|einen|eine)?\\s*${FIG3}(?:\\s+auf\\s+([a-h][1-8]))?`, 'u'));
    if (nur) {
      const [, fig, feld, verb, zielfig, zielfeld] = nur;
      const von = feld ?? (new Chess(P[1]).get(ziel)?.type === FIGUR3[fig] ? ziel : null), art = verb === 'deckt' ? 'deckt' : 'greift';
      if (von && !amZug(b => {
        const f = b.get(von);
        if (f?.type !== FIGUR3[fig]) return false;
        const t = felder3().filter(q => b.get(q) && q !== von && beziehung(b, von, q, art));
        return t.length === 1 && b.get(t[0]).type === FIGUR3[zielfig] && (!zielfeld || t[0] === zielfeld);
      })) errors.push(`„${s}“: ${von} ${verb} nicht nur ${zielfig}`);
    }
    const aufgabe = s.match(new RegExp(`${FIG3}\\s+auf\\s+([a-h][1-8])\\s+hat\\s+nur\\s+eine\\s+Deckungsaufgabe`, 'u'));
    if (aufgabe) {
      const [, fig, von] = aufgabe;
      const b = new Chess(P[0]);
      if (!(b.get(von)?.type === FIGUR3[fig] && felder3().filter(q => {
        const z = b.get(q);
        return z && q !== von && beziehung(b, von, q, 'deckt') && b.attackers(q, z.color === 'w' ? 'b' : 'w').length;
      }).length === 1)) errors.push(`„${s}“: ${von} hat vor dem Schlüsselzug nicht genau eine Deckungsaufgabe`);
    }
  }
  return errors;
}

export function paarinventar3(fen, partnerFen) {
  const inventar = fen => spiele('', fen).board().flat().filter(Boolean)
    .map(p => p.color + p.type).sort().join(' ');
  return inventar(fen) === inventar(partnerFen);
}

const tbWert3 = k => ({win:1, draw:0, loss:-1})[k];
const tbFen3 = fen => epd(new Chess(fen).fen()) + ' 0 1';
export function nullzug3(fen) {
  const f = fen.split(' ');
  f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-';
  return tbFen3(f.join(' '));
}

// Die vollständige Antwort bleibt im Beleg: Ihr Hash und die Projektion lassen
// sich so ohne Netz prüfen. Die Herkunftsangabe ersetzt keine Signatur der Quelle.
export function pruefeTablebase3(b, fen) {
  const errors = [], fail = s => errors.push(s);
  try {
    const c = new Chess(fen), d = b?.antwort, f = tbFen3(fen);
    if (c.board().flat().filter(Boolean).length > 7) fail('mehr als sieben Steine');
    if (b?.fen !== f || b?.quelle?.art !== 'tablebase' ||
        b?.quelle?.url !== 'https://tablebase.lichess.ovh/standard?fen=' + encodeURIComponent(f) ||
        !Number.isFinite(Date.parse(b?.quelle?.stand))) fail('Herkunft/FEN');
    if (!d || sha(JSON.stringify(d)) !== b?.quelle?.sha256) fail('Antwort-Hash');
    if (tbWert3(d?.category) === undefined || b?.tb !== d?.category ||
        b?.dtz !== d?.dtz || b?.dtm !== d?.dtm) fail('Ergebnisklasse/Distanz');
    if (!Array.isArray(d?.moves)) return [...errors, 'Zugliste fehlt'];
    const zuege = d.moves.map(m => ({san:m.san, tb:m.category, dtz:m.dtz, dtm:m.dtm}));
    if (JSON.stringify(zuege) !== JSON.stringify(b.zuege)) fail('Zugprojektion');
    if (JSON.stringify(d.moves.map(m => m.san).sort()) !== JSON.stringify(c.moves().sort())) fail('legale Züge nicht vollständig');
    for (const z of [d, ...d.moves]) {
      if (tbWert3(z.category) === undefined) fail('unbekannte Ergebnisklasse');
      for (const k of ['dtz', 'dtm']) if (z[k] !== null && !Number.isInteger(z[k])) fail('ungültige Distanz');
    }
    if (d.category !== 'draw' && Number(fen.split(' ')[4]) + Math.abs(d.dtz ?? 0) > 100) fail('50-Züge-Grenze im tatsächlichen Spielstand');
    // Jede gewählte Ergebnisklasse muss aus der vollständigen Zugliste folgen.
    if (d.moves.length && tbWert3(d.category) !== Math.max(...d.moves.map(m => -tbWert3(m.category)))) fail('Ergebnisklasse widerspricht Zügen');
  } catch (e) {fail(e.message);}
  return errors;
}

export function pruefeZugzwang3(x, gegenbeispiel = false) {
  const errors = [], fail = s => errors.push(x.id + ': ' + s);
  try {
    const c = spiele(x.s), r = x.rechnung, tb = r?.tablebase;
    for (const e of pruefeTablebase3(tb?.vorher, x.fen)) fail('vorher: ' + e);
    const zug = c.move(x.m);
    if (zug.san !== x.m || zug.piece !== 'k' || zug.captured || c.isCheck()) fail('kein stiller Königszug');
    for (const e of pruefeTablebase3(tb?.zug, c.fen())) fail('zug: ' + e);
    if (errors.length) return errors;
    const vor = tb.vorher, nach = tb.zug;
    const kandidat = vor.zuege.find(z => z.san === x.m);
    if (kandidat?.tb !== nach.tb) fail('Ergebnis nach Schlüsselzug widersprüchlich');
    if (!Array.isArray(x.folge) || x.folge.length !== 2 || x.folge[0] !== x.m) fail('Folge endet nach bester Verteidigung');
    const antwort = c.move(x.folge[1]);
    if (antwort.san !== x.folge[1]) fail('Verteidigung nicht in kanonischer SAN');
    const a = nach.zuege.find(z => z.san === antwort.san);
    const beste = nach.zuege.filter(z => -tbWert3(z.tb) === tbWert3(nach.tb));
    if (!beste.some(z => z.san === antwort.san)) fail('Verteidigung fällt Ergebnisklasse');
    if (nach.tb === 'loss' && Math.abs(a?.dtm ?? a?.dtz ?? 0) !== Math.max(...beste.map(z => Math.abs(z.dtm ?? z.dtz ?? 0)))) fail('Verteidigung verzögert Verlust nicht maximal');
    if (gegenbeispiel) {
      if (!['tempo', 'vollstaendig'].includes(x.fehlt) || !x.vergleich) fail('Gegenbeispielbedingung');
      if (!vor.zuege.some(z => z.san === x.besser && -tbWert3(z.tb) === tbWert3(vor.tb)) ||
          !(-tbWert3(kandidat.tb) < tbWert3(vor.tb))) fail('Schlüsselzug fällt keine Ergebnisklasse');
      if (x.fehlt === 'tempo' && (antwort.piece !== 'p' || antwort.captured)) fail('kein freies Bauernreservetempo');
      if (x.fehlt === 'vollstaendig' && antwort.piece !== 'k') fail('kein haltender Königszug');
    } else {
      if (vor.tb !== 'win' || nach.tb !== 'loss' || nach.zuege.some(z => z.tb !== 'win')) fail('nicht jeder Verteidigerzug verliert');
      for (const e of pruefeTablebase3(tb?.nullzug, nullzug3(spiele(x.m, x.fen).fen()))) fail('nullzug: ' + e);
      if (!(tbWert3(tb?.nullzug?.tb) <= 0)) fail('kein Zugzwang: Aussetzen rettet nicht');
    }
    // Stockfish bleibt als Zusatzrechnung für bestehende Leser erhalten.
    if (!r?.motor || r.motor.t !== 26 || r.motor.multi !== 3 || r.motor.threads !== 4 ||
        r.motor.nice !== 15 || r.motor.sicht !== 'weiss' || !/^[0-9a-f]{64}$/.test(r.motor.sha256)) fail('Enginebeleg');
    errors.push(...pruefeRechnung(r.vorher, x.fen, x.id + ' vorher'));
    errors.push(...pruefeRechnung(r.zug, spiele(x.m, x.fen).fen(), x.id + ' Zug'));
    const w = wertung3(x.fen, x.m, r);
    if (JSON.stringify(r.zugwert) !== JSON.stringify(w.zugwert) || r.verlustCp !== w.verlustCp || r.zugwertAus !== w.zugwertAus) fail('Abstand/Wertquelle');
  } catch (e) {fail(e.message);}
  return errors;
}

export function pruefeMuster3(p, seen = new Set()) {
  const spec = MUSTER3[p?.id];
  if (!spec) return ['Unbekanntes Muster ' + p?.id];
  const errors = [], ids = new Set();
  const fail = s => errors.push(p.id + ': ' + s);
  for (const group of ['geht', 'gehtNicht']) {
    if (!Array.isArray(p[group]) || p[group].length < 2) {fail(group + ': mindestens zwei'); continue;}
    for (const x of p[group]) try {
      const label = x.id;
      if (!x.id || ids.has(x.id)) fail('doppelte oder fehlende Kennung');
      ids.add(x.id);
      const c = spiele(x.s);
      if (c.fen() !== x.fen) fail(label + ': s/FEN');
      if (seen.has(epd(x.fen))) fail(label + ': doppelte Stellung');
      seen.add(epd(x.fen));
      if (!x.aus || !x.warum || !x.paar) fail(label + ': Beschreibung');
      for (const hinweis of redaktion3(x.warum ?? '')) fail(label + ': ' + hinweis);
      for (const e of brett3(x)) fail(label + ': ' + e);
      if (p.id === 'm-zugzwang') {
        errors.push(...pruefeZugzwang3(x, group === 'gehtNicht'));
        if (group === 'geht') {
          if (p.geht.length < 3) fail('geht: mindestens drei');
          if (x.paar !== x.id || x.fehlt || x.besser) fail(label + ': geht ohne Gegenbeispielfelder');
        } else {
          const ja = p.geht?.find(y => y.id === x.paar);
          if (!ja || ja.aus !== x.aus || ja.m !== x.m || !x.vergleich) fail(label + ': Paar fehlt');
          else {
            const a = new Chess(x.fen), b = new Chess(ja.fen);
            const felder = 'abcdefgh'.split('').flatMap(f => '12345678'.split('').map(r => f + r));
            if (felder.filter(q => JSON.stringify(a.get(q)) !== JSON.stringify(b.get(q))).length !== 2 ||
                !paarinventar3(x.fen, ja.fen)) fail(label + ': kein ähnliches Einzelstein-Paar');
          }
        }
        continue;
      }
      const r = x.rechnung;
      if (!r?.motor || r.motor.t !== 26 || r.motor.multi !== 3 || r.motor.threads !== 4 ||
          r.motor.nice !== 15 || r.motor.sicht !== 'weiss' || !/^[0-9a-f]{64}$/.test(r.motor.sha256)) {
        fail(label + ': Enginebeleg'); continue;
      }
      errors.push(...pruefeRechnung(r.vorher, x.fen, label + ' vorher'));
      const zug = c.move(x.m);
      if (zug.san !== x.m) fail(label + ': kanonisches SAN');
      errors.push(...pruefeRechnung(r.zug, c.fen(), label + ' Zug'));
      const w = wertung3(x.fen, x.m, r);
      if (JSON.stringify(r.zugwert) !== JSON.stringify(w.zugwert) || r.verlustCp !== w.verlustCp ||
          r.zugwertAus !== w.zugwertAus) fail(label + ': Abstand/Wertquelle');
      const pv = [x.m, ...(r.zug.varianten[0]?.folge ?? [])];
      const quelle = STELLEN3.find(y => y.id === x.id);
      const erwartet = quelle?.bis ? pv.slice(0, quelle.bis) : pv;
      if (JSON.stringify(x.folge) !== JSON.stringify(erwartet)) fail(label + ': beste Verteidigung');
      spiele(x.folge, x.fen);
      const gegner = r.gegner ?? [];
      if (JSON.stringify(gegner.map(g => g.i)) !== JSON.stringify(gegnerIndizes3(x.folge))) fail(label + ': spätere Gegnerzüge nicht gerechnet');
      else for (const g of gegner) {
        const d = spiele(x.folge.slice(0, g.i), x.fen), gespielt = x.folge[g.i];
        errors.push(...pruefeRechnung(g.rechnung, d.fen(), `${label} Gegnerzug ${g.i + 1}`));
        if (g.fen !== d.fen() || !g.rechnung?.varianten?.length) continue;
        if (g.nach) {d.move(gespielt); errors.push(...pruefeRechnung(g.nach, d.fen(), `${label} nach Gegnerzug ${g.i + 1}`));}
        const a = gegnerabweichung3(g, gespielt);
        if (!(a <= 50)) fail(`${label}: Gegnerzug ${g.i + 1} ${gespielt} verliert ${a} cp gegen ${g.rechnung.varianten[0].folge[0]}`);
      }
      if (p.id === 'm-hinlenkung') {
        const legal = c.moves({verbose:true});
        const annahmen = legal.filter(a => a.captured && a.to === zug.to).map(a => a.san);
        const zweige = r.zweige ?? [], gesehen = new Set();
        for (const z of zweige) {
          if (z.s?.length !== 2 || z.s[0] !== x.m || gesehen.has(z.s[1])) {fail(label + ': Hinlenkungszweig'); continue;}
          gesehen.add(z.s[1]);
          const d = spiele(z.s, x.fen);
          if (z.art !== (annahmen.includes(z.s[1]) ? 'annahme' : 'ablehnung')) fail(label + ': Hinlenkungszweig falsch bezeichnet');
          errors.push(...pruefeRechnung(z.rechnung, d.fen(), label + ' ' + z.s[1]));
          const v = z.rechnung?.varianten?.[0]?.wert;
          if (group === 'geht' && (!v?.matt || w.sign * v.matt <= 0)) fail(label + ': Annahme/Ablehnung nicht matt');
        }
        if (!annahmen.length || annahmen.some(san => !gesehen.has(san))) fail(label + ': Hinlenkungsannahme nicht berechnet');
        const beste = r.zug.varianten.map(v => v.folge[0]).find(san => !annahmen.includes(san));
        if ((beste && !gesehen.has(beste)) || (legal.some(a => !annahmen.includes(a.san)) && !zweige.some(z => z.art === 'ablehnung')))
          fail(label + ': Hinlenkungsablehnung nicht berechnet');
      }
      if (p.id === 'm-ablenkung') {
        const legal = c.moves({verbose:true});
        const annahmen = legal.filter(a => a.captured && a.to === zug.to).map(a => a.san);
        const zweige = r.zweige ?? [], zugesehen = new Set();
        for (const z of zweige) {
          if (!Array.isArray(z.s) || z.s.length !== 2 || z.s[0] !== x.m || zugesehen.has(z.s[1])) {fail(label + ': Ablenkungszweig'); continue;}
          zugesehen.add(z.s[1]);
          const d = spiele(z.s, x.fen);
          if (z.art !== (annahmen.includes(z.s[1]) ? 'annahme' : 'ablehnung')) fail(label + ': Annahme/Ablehnung falsch bezeichnet');
          errors.push(...pruefeRechnung(z.rechnung, d.fen(), label + ' ' + z.s[1]));
          if (group === 'geht' && w.sign * centi(z.rechnung.varianten[0]?.wert ?? {cp:0}) < 200) fail(label + ': Ablenkungszweig gewinnt nicht');
        }
        if (!annahmen.length || annahmen.some(san => !zugesehen.has(san))) fail(label + ': Annahme nicht berechnet');
        if (legal.some(a => !annahmen.includes(a.san)) && !zweige.some(z => z.art === 'ablehnung')) fail(label + ': Ablehnung nicht berechnet');
        const besteAblehnung = r.zug.varianten.map(v => v.folge[0]).find(san => !annahmen.includes(san));
        if (besteAblehnung && !zugesehen.has(besteAblehnung)) fail(label + ': beste MultiPV-Ablehnung fehlt');
        if (group === 'geht') {
          if (!spiele(x.folge, x.fen).isCheckmate() || !w.zugwert.matt || w.sign * w.zugwert.matt <= 0) fail(label + ': kein erzwungenes Matt durch Ablenkung');
          if (r.vorher.varianten[0].folge[0] !== x.m || r.vorher.varianten.slice(1).some(v => w.sign * centi(v.wert) >= 200)) fail(label + ': klarer Gewinn schon ohne Schlüsselzug');
          const be = r.ablenkung;
          const motiv = mattablenkung(c, zug).find(y => !y.ersatz.length && y.von === be?.verteidiger && y.ziel === be?.ziel);
          if (!motiv || be.sofort !== motiv.sofort || be.ruecknahme !== motiv.ruecknahme) fail(label + ': Ablenkungsursache fehlt');
          else {
            const direkt = spiele(be.sofort, x.fen);
            errors.push(...pruefeRechnung(be.rechnung, direkt.fen(), label + ' sofortiger Folgezug'));
            const v = be.rechnung?.varianten?.[0];
            if (v?.folge?.[0] !== be.ruecknahme || w.sign * centi(v?.wert ?? {cp:200}) >= 200 ||
                w.sign * (centi(r.vorher.varianten[0].wert) - centi(v?.wert ?? r.vorher.varianten[0].wert)) < 150)
              fail(label + ': Gewinn bereits ohne Ablenkung oder Verteidiger nicht nötig');
          }
        }
      }
      if (group === 'geht') {
        if (x.paar !== x.id || x.fehlt || x.besser) fail(label + ': geht ohne Gegenbeispielfelder');
        if (!spec.motiv(c, zug)) fail(label + ': Motiv am Brett fehlt');
        if (spec.folge && !spec.folge(x)) fail(label + ': Folge zeigt das Motiv nicht');
        if (spec.ziel === 'remis') for (const e of remis3(x.fen, x.m, r, false)) fail(label + ': ' + e);
        else if (w.sign * centi(w.zugwert) < 200 || w.sign * centi(r.zug.varianten[0]?.wert ?? w.zugwert) < 200 || w.verlustCp > 30) fail(label + ': Gewinnschwelle');
        // Strukturmuster: Der Plan trägt nur, wenn der beste Zug ohne das Muster mindestens um abstand zurückliegt.
        if (spec.abstand) {
          const ohne = r.vorher.varianten.find(v => {const d = spiele('', x.fen); return !spec.motiv(d, d.move(v.folge[0]));});
          if (!ohne || w.sign * (centi(w.zugwert) - centi(ohne.wert)) < spec.abstand) fail(label + ': Abstand zum besten Zug ohne Muster');
        }
      } else {
        const b = spec.fehlt[x.fehlt];
        if (!b) {fail(label + ': unbekannte Bedingung ' + x.fehlt); continue;}
        if (w.verlustCp < 150 || w.sign * centi(w.zugwert) >= 200 || x.besser !== r.vorher.varianten[0].folge[0]) fail(label + ': Gegenbeispielschwelle');
        if (spec.ziel === 'remis') for (const e of remis3(x.fen, x.m, r, true).filter(e => e !== 'Gegenbeispielschwelle')) fail(label + ': ' + e);
        if (b.brett && !b.brett(c, zug)) fail(label + ': Bedingung ' + x.fehlt + ' am Brett nicht verletzt');
        if (b.antwort && !b.antwort(r.zug.varianten[0].folge[0], zug)) fail(label + ': Widerlegung ' + x.fehlt + ' nicht bester Zug');
        const ja = p.geht?.find?.(y => y.id === x.paar);
        if (!ja || ja.aus !== x.aus || ja.m.replace(/[+#]$/, '') !== x.m.replace(/[+#]$/, '') || !x.vergleich) {fail(label + ': Paar fehlt'); continue;}
        const a = spiele('', x.fen), d = [];
        const bb = spiele('', ja.fen);
        for (const file of 'abcdefgh') for (const rank of '12345678') {
          const q = file + rank;
          if (JSON.stringify(a.get(q)) !== JSON.stringify(bb.get(q))) d.push(q);
        }
        if (d.length !== 2 || !paarinventar3(x.fen, ja.fen)) fail(label + ': kein ähnliches Einzelstein-Paar');
      }
    } catch (e) {fail((x?.id || group) + ': ' + e.message);}
  }
  const alle = [...(p.geht ?? []), ...(p.gehtNicht ?? [])];
  if (new Set(alle.map(x => x?.aus)).size < 3) fail('mindestens drei Eröffnungen');
  const fehlt = (p.gehtNicht ?? []).map(x => x?.fehlt);
  if (new Set(fehlt).size < Math.min(2, Object.keys(spec.fehlt).length)) fail('Gegenbeispiele nicht über die Bedingungen gestreut');
  if (fehlt.some(k => fehlt.filter(y => y === k).length > 2)) fail('mehr als zwei Gegenbeispiele je Bedingung');
  return errors;
}

function gespeicherterPilot() {
  const p = new URL('kurse/plan/muster.json', root);
  if (!existsSync(p)) return {};
  const m = JSON.parse(readFileSync(p, 'utf8')).muster.find(x => x.id === 'm-griechisches-geschenk');
  return Object.fromEntries(['geht', 'gehtNicht', 'quellen', 'londonAbgleich'].filter(k => m?.[k]).map(k => [k, m[k]]));
}

function gespeicherteLieferungen() {
  const p = new URL('kurse/plan/muster.json', root);
  if (!existsSync(p)) return [];
  return JSON.parse(readFileSync(p, 'utf8')).muster.filter(x => MUSTER3[x.id] && x.geht)
    .map(x => ({id:x.id, geht:x.geht, gehtNicht:x.gehtNicht}));
}

function gespeicherteTablebase3() {
  return Object.fromEntries(gespeicherteLieferungen().flatMap(p => [...p.geht, ...p.gehtNicht])
    .filter(x => x.rechnung.tablebase).map(x => [x.id, x.rechnung.tablebase]));
}

export function erstelle(pilot = gespeicherterPilot(), lieferungen = gespeicherteLieferungen()) {
  const h = read('human.json'), t = read('traps.json'), human = JSON.parse(h);
  const muster = structuredClone(AUSWAHL).map(x => ({...x,
    gewicht: x.lerngewinn.haeufig * x.lerngewinn.verlust * x.lerngewinn.uebertragbar,
  })).sort((a, b) => b.gewicht - a.gewicht || a.id.localeCompare(b.id, 'en'))
    .map((x, i) => ({...x, rang: i + 1}));
  Object.assign(muster.find(x => x.id === 'm-griechisches-geschenk'),
    Object.fromEntries(['geht', 'gehtNicht', 'quellen', 'londonAbgleich']
      .filter(k => pilot[k]).map(k => [k, pilot[k]])));
  // Keine Stellung doppelt, auch nicht zwischen Pilot und MU.3.
  const seen = new Set([...(pilot.geht ?? []), ...(pilot.gehtNicht ?? [])].map(x => epd(x.fen)));
  for (const l of structuredClone(lieferungen)) {
    for (const x of [...l.geht, ...l.gehtNicht]) {
      const quelle = STELLEN3.find(y => y.id === x.id);
      if (quelle) {
        x.warum = quelle.warum;
        if (!x.rechnung.tablebase) x.folge = [x.m, ...(x.rechnung.zug.varianten[0]?.folge ?? [])].slice(0, quelle.bis);
      }
    }
    const errors = pruefeMuster3(l, seen);
    if (errors.length) throw new Error(errors.join('\n'));
    const ziel = muster.find(x => x.id === l.id);
    Object.assign(ziel, {geht:l.geht, gehtNicht:l.gehtNicht});
    ziel.in = [...new Set([...ziel.in, ...l.geht.map(x => x.aus)])];
  }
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
  }, zaehlung: zaehle(human, JSON.parse(t)).map(z => z.san ? {...z, ...gelegenheiten(human, z.san)} : z), muster};
}

function pilotDokument(p) {
  if (!p.geht) return '## Pilot MU.2\n\nRechnung noch offen.';
  const score = w => w.matt !== undefined ? `Matt ${w.matt}` : (w.cp / 100).toFixed(2);
  return `## Pilot MU.2 – griechisches Geschenk

Fünf Paare, vier Eröffnungen; nur eine veränderte Figurenstellung je Paar.
Positive Stellung: Opfer mindestens +2,00 aus Weißsicht und höchstens 0,30 hinter dem besten Zug.
Negative Stellung: mindestens 1,50 Verlust gegenüber dem besten Zug derselben Stellung.
Abstand aus derselben Wurzelrechnung, falls das Opfer unter den drei besten Zügen steht;
sonst Vergleich mit der besten Antwort auf das erzwungene Opfer (separate Suche, mögliche Suchschwankung).
Mattwerte stehen gesondert. Alle Rechnungen Tiefe 26, angefordert MultiPV 3.
Weniger als drei legale Züge: alle legalen Antworten statt erfundener dritter Variante.
In jeder Rechnung stehen FEN, Tiefe, Bewertung aus Weißsicht und legale SAN-PVs.
Eine gewonnene Stellung wird nicht als erzwungenes Matt bezeichnet.

| Gegenbeispiel | Eröffnung | Opfer geht | Abstand | Opfer geht nicht | Verlust | Fehlt | Besser | Unterschied |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
${p.gehtNicht.map(b => {
    const a = p.geht.find(a => a.paar === b.paar);
    return `| ${b.id} | ${a.aus} | ${score(a.rechnung.opferwert)} | ${a.rechnung.verlustCp / 100} | ${score(b.rechnung.opferwert)} | ${b.rechnung.verlustCp / 100} | ${b.fehlt} | ${b.besser} | ${b.vergleich} |`;
  }).join('\n')}

Die Hauptfolge jeder Stellung beginnt mit Lxh7+ und zeigt dann die beste Verteidigung.
Die getrennten Königswege beginnen jeweils nach Lxh7+ Kxh7 Sg5+ mit Kg8 oder Kg6;
sie sind bedingte Alternativen, keine Behauptung, Schwarz müsse vorher auf h7 nehmen.
Bei jedem Gegenbeispiel ist zusätzlich der Zweig der verletzten Bedingung berechnet:
g5 mit Lxg5 nach Sg5+, f6 mit Kg8 Dh5 und Sf6 als bestem Zug, flucht mit dem besten Königsweg nach Sg5+,
dame mit Kg8, nach dem die Dame h5 nicht erreicht.
Auch in diesen Zweigen wird die stärkste Fortsetzung zuerst gespeichert, daneben die beiden anderen PVs.
Keine Aussage über Häufigkeit; alle ${p.geht.length + p.gehtNicht.length} Beispiele sind konstruierte legale Übungsstellungen.

London-Abgleich: Hauptfilmquelle ${p.londonAbgleich.hauptfilmQuelle};
die Stellungen werden gegen die aktuelle Hauptfolge geprüft.
${p.londonAbgleich.einordnung}
Das h7-Muster benötigt daher einen eigenen Abweichungsteil bei KE/KA, keine Änderung der Meisterpartie.

Partiebezug: ${p.quellen.map(q => `[${q.weiss} – ${q.schwarz}, ${q.ort} ${q.jahr}, ${q.ergebnis}](${q.url}), Musterzug ${Math.ceil(q.musterHalbzug / 2)}. Lxh7+`).join('; ')}.
Doppelläuferopfer als verwandte Erweiterung; nicht identisch mit der Springer-g5-Aufgabe.
Vollständige Partie und alle Züge bis zur Musterstellung stehen im JSON, legal im Test nachgespielt.
Nur Stammdaten und Züge übernommen, keine fremden Kommentare.
`;
}

function mu3Dokument(plan) {
  const liste = plan.muster.filter(x => MUSTER3[x.id] && x.geht);
  if (!liste.length) return '';
  const score = w => w.matt !== undefined ? `Matt ${w.matt}` : (w.cp / 100).toFixed(2);
  return `## MU.3 – weitere Muster nach Rang

Je Muster mindestens zwei Stellungen, in denen der Schlüsselzug geht, und zwei ähnliche, in denen er nicht geht,
aus mindestens drei Eröffnungen. Taktische Muster: gleiche Schwellen und Rechnung wie im Pilot (Tiefe 26, MultiPV 3, Werte aus Weißsicht).
Jedes Gegenbeispiel ändert genau eine Zugentscheidung seines Partners und nennt die verletzte Bedingung.
Jedes Paar versetzt genau einen Stein; Figuren- und Bauerninventar beider Stellungen sind gleich. Höchstens zwei Gegenbeispiele je Bedingung.
Ein Gegenbeispiel verliert mindestens 1,50 gegenüber dem besten Zug und gewinnt selbst nicht mehr klar (unter 2,00 für die ziehende Seite).
Setzt der Schlüsselzug sofort matt, bleibt die Rechnung nach dem Zug leer; Wert und Folge stammen aus der Rechnung davor.
Der Mechanismus der Bedingung ist geprüft: am Brett nach dem Schlüsselzug oder als bester Gegenzug der Rechnung.
Jede Folge endet beim belegten Motivgewinn. Jede spätere Entscheidung des Gegners in der Folge ist eigens gerechnet
(\`rechnung.gegner\`, Tiefe 26, MultiPV 3; außerhalb der drei Varianten zusätzlich die Stellung nach dem Zug) und liegt höchstens 0,50 hinter seinem besten Zug.
Brettbehauptungen in \`warum\` sind geprüft: „ungedeckt … auf“, „nur“ und „frei“ beim Schlüsselzug (davor oder direkt danach),
„nur eine Deckungsaufgabe“ vor dem Schlüsselzug, Feldbeziehungen in einer Stellung der Folge.
Bei Ablenkung werden sämtliche legalen Annahmen des Angebots sowie, falls legal, eine Ablehnung als eigene Zweige gerechnet
(\`rechnung.zweige\`, jeweils Tiefe 26, MultiPV 3). Die Ablehnung ist die beste in den drei Hauptvarianten enthaltene;
fehlt dort eine legale Ablehnung, muss die Suchvorlage sie ausdrücklich nennen. Die Hauptrechnung nach dem Angebot
bleibt unbeschränkt und bestimmt die beste Verteidigung über alle Züge. Eine zweite Annahme zählt als Ersatz,
wenn der geplante Folgezug danach nicht mattsetzt; die Zugfolge und der gerechnete Abstand entscheiden über das Urteil.
Die drei Ablenkungsbeispiele sind jetzt reine Mattfeld-Ablenkungen: Der Turm auf f8 hält f7,
das Damenopfer auf g8 erzwingt seinen Wegzug, erst dann setzt der Springer matt.
Der sofortige Springerzug wird separat bei Tiefe 26 gerechnet (\`rechnung.ablenkung\`):
Der stehen gebliebene Turm schlägt ihn legal; der Zug liegt mindestens 1,50 hinter dem Opfer
und unter der klaren Gewinnschwelle von +2,00 aus Sicht des Angreifers. Auch die beiden besten
Alternativen zum Schlüsselzug bleiben darunter; das Opfer ist der einzige klare Gewinn in der Rechnung.
Die alten Materialbeispiele entfielen nach Gegenlesung: London gewann bereits durch den sofortigen
Springerschlag; Italienisch vermischte Abzug mit einem bereits angreifbaren Turm; im Caro-Beispiel
war das angebliche Ziel doppelt angegriffen. Keine historischen Partien.
Die Gegenbeispiele ändern ausschließlich einen Springer: Auf e3 fehlt Weiß der Folgeschritt;
auf e7 kann Schwarz die Dame mit dem Springer nehmen und den Turm auf f8 stehen lassen.
\`zwang\` prüft deshalb die Verfügbarkeit des erzwungenen Folgeschritts, \`ersatz\` eine zweite Annahme.
Es gibt nach dem Schachangebot keine legale Ablehnung. Sämtliche Annahmen werden gerechnet.
In der JSON heißen die Felder \`zug\`, \`zugwert\` und \`zugwertAus\`; im Pilot \`opfer\`, \`opferwert\` und \`opferwertAus\`.
Die gezeigten Folgen enden beim Motivgewinn beziehungsweise seiner Widerlegung.
Die vollständigen Enginevarianten bleiben als Rechnungsbelege erhalten; spätere Züge darin sind keine Lehrfolge.
Alle Beispiele sind konstruierte legale Übungsstellungen; keine Aussage über Häufigkeit.

Hinlenkung: drei konstruierte Zugspuren aus Caro-Kann, Mittelgambit und Russisch, keine historischen Partien.
Sie zeigen dasselbe Mattnetz nach Damenopfer auf d8. Der König wird auf die d-Linie gezogen;
der Läufer öffnet sie mit Doppelschach, danach setzt Turm oder Läufer matt. Die unterschiedliche Eröffnungsherkunft
ist kein Beleg für unabhängige Häufigkeit. Die Annahme durch den König und jede weitere legale Annahme
werden bei Tiefe 26 separat gerechnet, ebenso die beste Ablehnung, falls eine legal ist (\`rechnung.zweige\`).
Im Caro-Paar mit Turm e2 fehlt nach der Königsannahme das Doppelschach. Im Paar mit Dame b6
kann die Dame selbst nehmen. Nach der Königsannahme bleibt das Doppelschach möglich,
aber die Dame deckt später d8 und verhindert auch dort das schnelle Matt. Die zweite Bedingung heißt deshalb
jetzt \`alternativen\`: Sie umfasst andere Annahmen ebenso wie echte Ablehnungen des Materials.
Jeder positive Zweig muss Matt ergeben, die Hauptfolge beim Matt enden. Im alternativen Gegenbeispiel
ist das Doppelschach noch kein Gewinnbeleg; beide Annahmen werden separat gerechnet.

Springervorposten: konstruierte Planbeispiele aus London, Slawisch und Caro-Kann.
Sie zeigen bewusst denselben Stützpunkt e5 mit Bauerndeckung d4 und Tempo gegen den Turm f7;
das ist kein Häufigkeitsbeleg und keine Behauptung, dass ein Vorposten allein jede Stellung gewinnt.
Auch hier bleiben die Schwellen unverändert: mindestens +2,00 aus Sicht der ziehenden Seite,
höchstens 0,30 hinter dem Bestzug. Die kurze Folge zeigt die Besetzung und den nächsten Planzug,
gegebenenfalls einen günstigen Läufertausch mit Bauernrücknahme statt eines bleibenden Springers.
Die Brettprüfung ist bewusst streng: ruhiger Springerzug auf die fünfte/sechste Reihe
(für Schwarz vierte/dritte), eigener deckender Bauer, kein gegnerischer Bauer auf einer Nachbarlinie,
der das Feld durch Vorstoß erreichen könnte. Eine solche Möglichkeit zählt auch bei noch blockiertem Vorstoß.
Das ersetzt nicht die Rechnung von Figurenabtausch und Gegenspiel. Die beiden Bedingungen heißen
\`halt\` (gegnerische Bauern) und \`deckung\` (eigene Bauerndeckung); das frühere allgemeine \`wirkung\` entfällt.
Im f-Paar nimmt der schwarze Bauer von f6 den Springer, von f5 geht das nicht.
Im d-Paar fehlt mit Bauer d3 die Rücknahme nach dem Läuferschlag; mit d4 ist sie möglich.
Alle Paarstellungen behalten dasselbe Inventar und unterscheiden sich durch genau einen Bauernzug.

König im Zentrum: Die Brettprüfung verlangt ein Schach durch Läufer, Turm oder Dame gegen den König
auf der d-/e-Linie in seinen drei hinteren Reihen. Ein zentrales Endspiel oder ein Springerschach allein genügt nicht.
Das Caro-Paar enthält zusätzliche legale Turm-/Springertempi zum Vergleich Turm d1/e2;
es behauptet keine historische Partiefolge. Das Gegenbeispiel auf e2 verliert nach Annahme des Damenopfers.
Im Staunton-Paar steht derselbe g-Bauer auf g5 beziehungsweise g6; auf g6 unterbricht er die Schachdiagonale.

Freibauer: vier positive Stellungen aus Slawisch, Spanisch und Caro-Kann sowie zwei Einzelsteinpaare.
Die legalen Analysefortsetzungen stammen aus denselben Eröffnungsspuren wie die Zugzwang-Beispiele,
behaupten aber keine historische Partie. Die Brettprüfung betrachtet die gleiche und beide Nachbarlinien
in Laufrichtung nach dem Schlüsselzug, einschließlich neu gebildeter Freibauern und Umwandlungen.
Legale Rücknahmen auf dem Zielfeld und sämtliche sofortigen gegnerischen Umwandlungen werden geprüft.
Im Durchbruchspaar steht der schwarze Bauer auf h5 beziehungsweise h6: Nur von h6 kann er den Vorstoß schlagen.
Im Rennpaar steht der weiße König auf g2 beziehungsweise f2: Nur auf g2 kann er die auf h1 entstehende Figur nehmen.
Die beste Verteidigung im positiven Rennbeispiel zieht stattdessen den König; die Folge endet bei der weißen Umwandlung.
Die Umwandlungsvarianten sind Brettmerkmale, keine isolierten Gewinnbeweise. Das Urteil liefern die gespeicherten
Stockfish-Rechnungen mit den unveränderten Gewinn- und Verlustschwellen, keine neu abgefragte Tablebase.

Ausnahme Dauerschach: Das Muster rettet, es gewinnt nicht. Eine positive Stellung hält Remis:
Zugwert und beste Antwort höchstens 0,50 von 0,00 entfernt, höchstens 0,30 hinter dem Bestzug,
und der beste Zug ohne Schach unter den drei Varianten verliert mindestens 2,00 für die ziehende Seite.
Weil die Varianten absteigend sortiert sind, verliert damit jeder Zug ohne Schach mindestens so viel.
Am Brett: Nach dem Schlüsselzug hat der Gegner nur Königszüge, nach jedem bleibt ein Schach, dessen Geber nicht angegriffen ist.
Jeder eigene Zug der Folge gibt Schach, und eine Stellung oder ein Schachzug kehrt wieder: Stockfish bricht die Variante oft vor der Stellungswiederholung ab.
Die Gegenbeispiele nutzen die gewöhnlichen Schwellen (mindestens 1,50 hinter dem Bestzug); der bessere Zug ist kein anderes Remisschach.
\`schutz\`: Ein Stein kann dazwischenziehen oder den Schachgeber schlagen. \`notlage\`: Vor dem Schach steht ein ungedeckter Stein
ab Springerwert zum Schlagen; das Dauerschach verschenkt den Gewinn. \`zyklus\` prüft jede positive Stellung über das Motiv;
ein Einzelstein-Gegenbeispiel mit Königsflucht fand die Suche nicht: Bricht dort die Serie, verliert fast immer auch jeder andere Zug,
der Abstand von 1,50 kommt dann nicht zustande. Alle Stellungen stammen aus legalen Enginepartien mit Zufallszügen, keine historischen Partien.
Drei der vier positiven Stellungen zeigen das Dauerschach mitten in einer schon laufenden Schachserie (Schottisch, Königsgambit, Wien).

Ausnahme Zugzwang: drei positive Stellungen und zwei Gegenbeispiele, höchstens sieben Steine.
Das Urteil stammt aus der Lichess-Tablebase und gilt aus Sicht der jeweils ziehenden Seite.
Vor dem Schlüsselzug gewinnt der Angreifer; danach verliert der Verteidiger bei jedem legalen Zug.
Mit gedachtem Aussetzen hält er mindestens remis. Die Nullzugstellung ändert ausschließlich das Zugrecht.
Im Gegenbeispiel vergibt derselbe Schlüsselzug eine Ergebnisklasse; der bessere Zug erhält sie.
Ein freier Bauernzug beziehungsweise ein haltender Königszug belegt die fehlende Bedingung.
Die Folgen aus zwei Halbzügen zeigen die beste Verteidigung, in Verluststellung mit größter Mattdistanz (sonst Nullzugdistanz).
\`rechnung.tablebase\` enthält vorher, zug und bei positiven Stellungen nullzug; jeweils Quelle, Abrufdatum, SHA-256,
vollständige Zugprojektion und die vollständige Antwort für die Offlineprüfung des Hashs.
Die Quellenadresse ist eine Herkunftsangabe, keine kryptografische Signatur des Anbieters.
Stockfish Tiefe 26 bleibt als Zusatzrechnung erhalten; seine Centipawns sind hier keine Urteilsschwelle.
Beim erneuten \`--rechnen3\` werden die Tablebase-Belege aus der vorhandenen JSON übernommen, ohne neue Abfragen.

${liste.map(x => `### ${x.rang}. ${x.name} (${x.id})

| Stellung | Urteil | Eröffnung | Zug | Wert | Abstand | Fehlt | Besser | Unterschied |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
${[...x.geht, ...x.gehtNicht].map(s => `| ${s.id} | ${s.fehlt ? 'geht nicht' : 'geht'} | ${s.aus} | ${s.m} | ${score(s.rechnung.zugwert)} | ${s.rechnung.verlustCp / 100} | ${s.fehlt ?? '–'} | ${s.besser ?? '–'} | ${s.vergleich ?? '–'} |`).join('\n')}
`).join('\n')}`;
}

function griechischDokument(plan) {
  const z = plan.zaehlung.find(x => x.id === 'm-griechisches-geschenk');
  const g = plan.muster.find(x => x.id === 'm-griechisches-geschenk');
  return `Griechisches Geschenk (mu-patt1): Gezählt sind auch alle Stellungen, in denen Bxh7+/Bxh2+ legal ist und das Opfer also zu prüfen wäre,
nicht nur die gespielten: legal in ${z.gelegenheiten} EPDs, gespielt in ${z.stellungen}.
\`human.json\` reicht nur bis in die frühe Eröffnung, in der rochierter König und Läufer auf d3 noch selten zusammentreffen; die breitere Zählung kann den Faktor daher weder stützen noch anheben.
Die geschätzte Häufigkeit ${g.lerngewinn.haeufig} meint bereits jede Prüfgelegenheit, auch die, in denen das Opfer nicht geht; deshalb bleibt Rang ${g.rang}.`;
}

export function dokument(plan) {
  const zahl = x => x.toFixed(5);
  return `# Musterkatalog – MU.1 und Pilot MU.2

${plan.muster.length} Muster; Stichpunkte, Bedingungen und Schätzrechnung. Keine Lehrtexte oder Merksprüche.
${plan.muster.some(x => x.geht) ? `Stand: Auswahl mit geprüftem Pilot m-griechisches-geschenk; Stellungsurteile außerdem für ${plan.muster.filter(x => MUSTER3[x.id] && x.geht).map(x => x.id).join(', ') || 'kein weiteres Muster'}.` : 'Stand: Auswahl; Pilotrechnung noch offen.'}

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
Legal = EPDs, in denen ein passender Zug legal ist, gespielt oder nicht; ohne Besuchssumme, weil eine Partie viele solche EPDs durchläuft.

| Kennung | Regel (SAN oder Label) | EPDs | Zugbesuche ≈ | Legal | Fallen | Fallenbesuche |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
${plan.zaehlung.map(z => `| ${z.id} | ${z.san ? z.san.replaceAll('|', '\\|') : 'motiv=' + z.motiv} | ${z.stellungen ?? '–'} | ${z.zugbesuche ?? '–'} | ${z.gelegenheiten ?? '–'} | ${z.fallen} | ${z.fallenBesuche} |`).join('\n')}

${griechischDokument(plan)}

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
${x.endspiele ? `\nEndspiele: ${x.endspiele.join('; ')}.\n` : ''}`).join('\n')}
${pilotDokument(plan.muster.find(x => x.id === 'm-griechisches-geschenk'))}
${mu3Dokument(plan)}
## Noch offene Belege

MU.3–MU.5: Stellungen der übrigen Muster, Partiebezüge je Familie sowie deren Abnahme.
Nur der Pilot trägt eine Partiequelle. Die übrigen Quellenfelder bleiben weg.

Erzeugen: \`node tools/kurs-muster.mjs\`; bestehende Pilotmessungen bleiben erhalten.
Prüfen: \`node tools/kurs-muster.mjs --check\`.
Neu rechnen (fortsetzbar, genau ein Stockfish mit vier Fäden, keine GPU):

\`STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/kurs-muster.mjs --rechnen /tmp/schachcoach-kurse/muster/t26\`

Nach vollständiger Rechnung: \`node tools/kurs-muster.mjs --uebernehmen /tmp/schachcoach-kurse/muster/t26/pilot.json\`.
MU.3 ebenso mit \`--rechnen3 /tmp/schachcoach-kurse/muster/mu3/t26\` und \`--uebernehmen3 /tmp/schachcoach-kurse/muster/mu3/t26/muster3.json\`.
Keine zusätzlichen Pakete. Native Stockfish-Datei nur für die Rechnung; Tests bleiben ohne Engine und Netz.
`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--rechnen3')) {
    const ordner = process.argv[process.argv.indexOf('--rechnen3') + 1];
    if (!ordner || ordner.startsWith('--')) throw new Error('--rechnen3 <Zwischenordner>');
    const r = await rechneMuster3(resolve(ordner));
    console.log(JSON.stringify({lieferungen:r.lieferungen.map(x => x.id), verworfen:r.verworfen, fehler:r.fehler}, null, 1));
    process.exit(0);
  }
  if (process.argv.includes('--rechnen')) {
    const ordner = process.argv[process.argv.indexOf('--rechnen') + 1];
    if (!ordner || ordner.startsWith('--')) throw new Error('--rechnen <Zwischenordner>');
    await rechnePilot(resolve(ordner));
    process.exit(0);
  }
  const input = process.argv.indexOf('--uebernehmen');
  const input3 = process.argv.indexOf('--uebernehmen3');
  let plan;
  if (input3 >= 0) {
    const neu = JSON.parse(readFileSync(process.argv[input3 + 1], 'utf8')).lieferungen;
    plan = erstelle(gespeicherterPilot(), [...gespeicherteLieferungen().filter(x => !neu.some(y => y.id === x.id)), ...neu]);
  } else plan = input < 0 ? erstelle() : erstelle(JSON.parse(readFileSync(process.argv[input + 1], 'utf8')));
  if (input >= 0 || plan.muster.some(x => x.geht)) {
    const errors = pruefePilot(plan.muster.find(x => x.id === 'm-griechisches-geschenk'));
    if (errors.length) throw new Error(errors.join('\n'));
  }
  const files = [['kurse/plan/muster.json', JSON.stringify(plan, null, 2) + '\n'],
    ['docs/meisterkurse/muster.md', dokument(plan)]];
  if (process.argv.includes('--check')) {
    for (const [file, text] of files) if (read(file) !== text) throw new Error(`${file}: neu erzeugen`);
    console.log(`MU: ${plan.muster.length} Muster, Auswahl und Rechnung aktuell.`);
  } else {
    for (const [file, text] of files) {
      mkdirSync(new URL('./', new URL(file, root)), {recursive: true});
      writeFileSync(new URL(file, root), text);
    }
    console.log(`MU: ${plan.muster.length} Muster geschrieben; alle Rangfaktoren geschätzt.`);
  }
}
