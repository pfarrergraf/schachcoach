// Vertiefung (docs/vision-2500/PLAN.md, Abschnitt 19): zu einer Stellung der Name dessen, was gespielt wird, und auf Wunsch,
// was der Gegner versuchen kann (mit Häufigkeit), der Weg zum greifbaren Ergebnis, Fallen und Mattbilder. Reines Modul: kein
// DOM, kein Speicher, keine Rechnung. Daten kommen als Argument (vertiefung.json, openings.json, human.json, traps.json).
// Beschreibung: docs/vertiefung.md.
//
// vertiefung.json: {v, erzeugt, sf:{tiefe}, e:{<EPD>: Eintrag}}. EPD wie begleiter.js `epd` (vier Felder wie human.json,
// en passant nur, wenn schlagbar). Der Schlüssel ist eine Stellung, in der der Gegner am Zug ist.
// Eintrag:
//  zuege      'd4 e5 dxe5'                 SAN von der Grundstellung bis zur Stellung (Namen, Prüfung, Anzeige)
//  seite      'w'|'b'                      Seite des Lernenden
//  quellen    {lektionen:[id], folgen:[id]} wo „Mehr wissen“ angeboten wird
//  name       {eco, eroeffnung, variante?, falle?, motiv?}  eroeffnung/variante aus openings.json (nächste benannte Stellung auf
//             dem Weg), falle aus traps.json oder dem Titel einer Lektion aus `quellen`, motiv aus traps.json oder THEME
//             (explain.js). Fehlt eine Angabe in den Dateien, fehlt das Feld.
//  versuch    {t:'zurueck'|'angriff', z} | {t:'falle', titel}   was der Gegner hier will; der Satz entsteht aus FEST
//  n          Partien in dieser Stellung (human.json, 1200 bis 1499); fehlt ohne Daten
//  antworten  [{zug, anteil?, partien?, beste?, cp?, antwort, b:[Baustein], folge, rep?, staerker?}]  Züge des Gegners, häufigste zuerst.
//             anteil und partien nur aus human.json (partien = round(n·anteil)); beste:true = beste Verteidigung (höchstens
//             einmal). antwort = eigener Zug, b = Bausteine seines Grunds (am Brett geprüft), folge = SAN danach (darf leer sein).
//             cp = Bewertung aus Sicht des Lernenden in der Stellung nach dem Zug des Gegners (Lernender am Zug; Stockfish,
//             tools/vertiefung.mjs); Antwort und Folge sind die Hauptvariante dieser Rechnung.
//             rep:1 (vt-q1): antwort ist der Repertoirezug des Vorrats (repertoire), nicht der beste Zug; dann cp = Bewertung nach
//             der Antwort und folge = Hauptvariante danach. staerker = {zug, d, b?}: ist der Repertoirezug mehr als K.STAERKER_CP
//             schlechter (Werte aus moegl), der stärkere Zug mit Abstand d und Bausteinen seines Grunds; wer ihn spielt, hat recht.
//  verwertung {schritte:[{zug, b:[Baustein]}], cp?, tiefe?}  ab der Stellung entlang der besten Verteidigung, erster Zug vom
//             Gegner; das Ergebnis wird am Ende vom Brett gezählt (ergebnis), cp aus Sicht des Lernenden nach dem letzten Schritt.
//  matts      [{titel, seite, art:'matt'|'falle', ab?, folge, abwehr?}]  seite = wer mattsetzt bzw. die Falle stellt; ab = SAN von der
//             Stellung bis zum Beginn, folge = SAN der Falle oder des Matts. art 'matt' endet im Matt durch `seite`.
//             abwehr (VT.8 e, nur Falle des Gegners) = Zug des Lernenden statt des ersten Zugs der Folge (Zug der Lektion).
//  moegl      {<EPD>: {t, z:[[SAN, cp, folge]]}}  VT.8 a: jede Stellung, in der ein Weg nach einem Zug fragt; alle legalen Züge,
//             beste zuerst, cp aus Sicht der Seite am Zug, folge = SAN danach (Hauptvariante), t = Tiefe. Nur über werte/daten lesen.
//  fehler     [{ab, zug, folge, cp, gegen?}]  VT.8 d, zweite Quelle für fehler(): häufige Fehler des Gegners, deren Folge im Vorrat
//             vor dem Gewinn endet. ab = SAN von der Stellung bis vor den Fehler, zug = der Fehler, folge = SAN ab der eigenen Antwort
//             (beginnt mit der Folge des Vorrats, Stockfish rechnet weiter) bis zur ruhigen Stelle mit Gewinn, endet mit dem eigenen
//             Zug; cp = Bewertung dort aus Sicht des Lernenden; gegen = bester Zug des Gegners danach (schlägt nichts), fehlt nach Matt.
//             Nur über fehler() lesen.
// Baustein: alle Arten aus widerlegung.js (ARTEN, Prüfung dort) und dazu
//  {t:'deckt', z}       der gezogene Stein deckt den eigenen Stein auf z, den der Gegner angreift (vorher deckte er ihn nicht)
//  {t:'entwickelt'}     Springer oder Läufer verlässt die Grundreihe
// Häufigkeiten in human.json: Anteil je Zug; cp dort aus Sicht der Seite am Zug (wird hier nicht benutzt).
import {Chess} from './chess.js';
import * as Bg from './begleiter.js';
import * as Wl from './widerlegung.js';
import {THEME,de} from './explain.js';
import * as Vr from './vorrat.js';
export const V=1;

// Schwellen an einer Stelle (Begründung in docs/vertiefung.md). Die Wörter folgen der Skala von widerlegung.js (WL.10), damit
// die App nur eine Skala hat: „gewonnen“ erst ab LAGE_ENTSCHIEDEN_CP oder Matt.
export const K={
 GEWONNEN_CP:Wl.K.LAGE_ENTSCHIEDEN_CP, // ab hier (oder Matt) „gewonnen“
 KLAR_CP:Wl.K.LAGE_DEUTLICH_CP,        // ab hier „klarer Vorteil“
 BEQUEM_CP:Wl.K.LAGE_LEICHT_CP,        // ab hier „bequemer zu spielen“, darunter „ausgeglichen“
 MATT_CP:Wl.K.MATT_CP,
 ANTWORTEN_MAX:5,   // VT.2: höchstens fünf Antworten des Gegners
 ANTEIL_MIN:0.03,   // VT.2: ab 3 % Anteil, sonst nur als beste Verteidigung
 VERWERTUNG_MAX:12, // VT.2: höchstens zwölf Halbzüge
 MATT_ZUEGE:5,      // VT.2: Matt in höchstens fünf Zügen
 TIEFE_MIN:20,      // VT.2: Tiefe 20 oder mehr (das Werkzeug rechnet, das Modul meldet nur)
 URTEIL_ZEILEN:3,   // VT.8 a: so viele Varianten vor dem Zug (wie coachpartie.js K.MULTI; Rang 4 und tiefer heißt dort nie „zweitbeste“)
 MOEGL_TIEFE_MIN:18,// VT.8 a: Werte aller Züge (MultiPV über alle Züge) ab dieser Tiefe
 MATERIAL_MIN:3,    // Verwertung: ab drei Bauerneinheiten mehr Material (mit KLAR_CP) ist der Vorteil greifbar
 EBENE_MAX:3,       // VT.8 c: so viele Züge des Gegners je Ebene (die häufigsten ab ANTEIL_MIN), dazu immer die beste Verteidigung
 EBENE_BIS_ZUG:10,  // VT.8 c: nach dem eigenen Zug mit dieser Nummer geht es nicht tiefer
 STAERKER_CP:10,    // vt-q1: ist der Repertoirezug um mehr als das schlechter, nennt ein Satz den stärkeren Zug
 FEHLER_MIN:0.005,  // VT.8 d: Fehler des Gegners, die in mindestens 0,5 % der Partien aus der Startstellung vorkommen und Material kosten
 FEHLER_MAX:3,      // VT.8 d: höchstens drei Fehler je Eintrag
 FEHLER_FOLGE_MAX:15,// VT.8 d: Folge nach einem Fehler bis das Ergebnis auf dem Brett steht (London ...Db6: Gewinn im 13. Halbzug), höchstens so viele Halbzüge
};

// Feste Sätze. Der Zug steht am Satzanfang oder nach einem Doppelpunkt (Stimme: segments() in voice.js). SAN bleibt englisch,
// die Anzeige übersetzt mit de(). Der Gegner heißt Weiß oder Schwarz, nie „er“. Platzhalter: {name} {gegner} {art} {z} {titel}
// {anteil} {zug} {n} {was} {gegen} {seite}
export const FEST={
 name:'Das ist {name}.',
 versuchZurueck:'{gegner} will {art} auf {z} zurückgewinnen.',
 versuchAngriff:'{gegner} will {art} auf {z} angreifen.',
 versuchFalle:'{gegner} hofft auf eine Falle: {titel}.',
 anteil:'{anteil} spielt {gegner}: {zug}.',
 fastImmer:'Fast immer spielt {gegner}: {zug}.',
 selten:'Selten gespielt, aber die beste Verteidigung: {zug}.',
 beste:'Die beste Verteidigung: {zug}.',
 beleg:'Grundlage: {n} Partien auf dieser Spielstärke.',
 antwort:'Deine Antwort: {zug}.',
 frage:'{gegner} spielt: {zug}.',
 frageWas:'Was jetzt?',
 deckt:'deckt {art} auf {z}',
 entwickelt:'entwickelt eine Figur',
 // VT.8 (b): Zweck eines sonst stillen Zugs (zweck); einen Satz „ist ein stiller Zug“ gibt es nicht
 frei:'gibt {art} auf {f} frei',
 oeffnet:'öffnet die {l}-Linie',
 zielt:'greift {art} auf {z} an',
 nimmt:'nimmt {dem} auf {f} das Feld {z}',
 lageGewonnen:'Das ist gewonnen.',
 lageKlar:'Du hast klaren Vorteil.',
 lageBequem:'Deine Stellung ist bequemer zu spielen.',
 lageAusgeglichen:'Die Stellung ist ausgeglichen.',
 ergMatt:'Am Ende steht Matt.',
 ergMehr:'Am Ende hast du {was} mehr.',
 ergMehrGegen:'Am Ende hast du {was} mehr, dafür hat {gegner} {gegen} mehr.',
 ergWeniger:'Am Ende hat {gegner} {was} mehr.',
 ergGleich:'Am Ende ist das Material gleich.',
 damen:'Die Damen sind getauscht.',
 mattEigen:'Dein Mattbild: {titel}.',
 falleEigen:'Deine Falle: {titel}.',
 mattGegner:'Das Mattbild von {gegner}: {titel}.',
 falleGegner:'Die Falle von {gegner}: {titel}.',
 karteZug:'Es entsteht durch den Zug von {seite}: {zug}.',
 karteOft:'Auf dieser Spielstärke kam die Stellung in {n} Partien vor.',
 // VT.4: Wege von „Mehr wissen“ (vertiefung-lauf.js); Titel der Wege stehen nur auf Knöpfen
 wegVersuch:'Was {gegner} versuchen kann',
 wegAuskosten:'Vorteil auskosten',
 wegWeiter:'Wie es weitergeht',
 wegFallen:'Fallen und Matts',
 wegAusspielen:'Ausspielen',
 wahl:'Was möchtest du sehen?',
 deinZug:'Dein Zug?',
 richtig:'Richtig.',
 gesucht:'Gesucht war: {zug}.',
 staerker:'Noch etwas stärker: {zug}, um {z} Zehntel Bauern.',
 abstand:'Abstand zum besten Zug: {cp} Bauern.',
 erlaubt:'Das erlaubt {gegner}:',
 nochmal:'Noch einmal die Fragen, die nicht gesessen haben.',
 selbstFrage:'Jetzt du: Was spielst du gegen jeden Zug?',
 selbstAuskosten:'Jetzt du: Spiel es selbst gegen die beste Verteidigung.',
 selbstWeiter:'Jetzt du: Spiel den Weg selbst.',
 selbstMatt:'Jetzt du: Setz das Matt selbst.',
 selbstFalle:'Jetzt du: Stell die Falle selbst.',
 // VT.8 e: Falle des Gegners aus eigener Sicht abwehren; ohne eigenes erzwungenes Matt dieser Satz
 selbstAbwehr:'Jetzt du: Wie gehst du der Falle aus dem Weg?',
 keinMatt:'Ein erzwungenes Matt für dich gibt es auf diesen Wegen nicht.',
 geschafft:'Geschafft.',
 ausspielen:'Du spielst gegen den Coach. Der Coach zieht so oft wie echte Spieler auf dieser Spielstärke.',
 ausspielenFehlt:'Die Partie gegen den Coach lädt gerade nicht. Versuch es später noch einmal.',
 // VT.8 c: zweite Ebene (Knopf „Hier weiter vertiefen“ nur auf dem Knopf)
 tiefer:'Hier weiter vertiefen',
 tieferVorteil:'Hier ist der Vorteil greifbar.',
 tieferZug:'Bis hierhin reicht die Vorbereitung, ab hier spielst du nach Plan.',
 // VT.8 d: häufige Fehler des Gegners in „Vorteil auskosten“ (fehler); Art wie vorrat.js ARTEN
 fehlerEin:'Häufige Fehler von {gegner} und wie du sie bestrafst.',
 fehlerU:'{zug} ist ungenau.',
 fehlerF:'{zug} ist ein Fehler.',
 fehlerKeine:'Einen häufigen Fehler von {gegner}, der Material kostet, gibt es hier nicht.',
};

const SEITE={w:'Weiß',b:'Schwarz'},anders=f=>f=='w'?'b':'w';
const ART={p:'den Bauern',n:'den Springer',b:'den Läufer',r:'den Turm',q:'die Dame',k:'den König'},
 DEM={n:'dem Springer',b:'dem Läufer',r:'dem Turm',q:'der Dame'},
 EIN={p:'einen Bauern',n:'einen Springer',b:'einen Läufer',r:'einen Turm',q:'eine Dame'},
 MEHR={p:'Bauern',n:'Springer',b:'Läufer',r:'Türme',q:'Damen'},
 ZAHL=['','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun'],
 VON=['','einer','zwei','drei','vier','fünf','sechs','sieben','acht','neun'];
const fuell=(t,v)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'{'+k+'}');
const liste=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' und '+a.at(-1);
const san=s=>s?s.trim().split(/\s+/).filter(Boolean):[];
export const epd=Bg.epd;

// ---------- 1. Stellungen und Namen
// SAN-Folge ab fen (Standard: Grundstellung) -> {fen, zuege:[chess.js-Zug]} oder null, wenn ein Zug nicht legal oder nicht in
// der Schreibweise von chess.js ist (sonst stimmt die Anzeige nicht)
export function spiele(zuege,fen){const c=new Chess(fen),o=[];
 for(const z of Array.isArray(zuege)?zuege:san(zuege)){let m;try{m=c.move(z)}catch{return null}if(m.san!=z)return null;o.push(m)}
 return{fen:c.fen(),zuege:o}}

// openings.json: Schlüssel = drei Felder und Rochade ("<Brett> <Seite> <Rochade>"), Wert "ECO Eröffnung: Variante, Untervariante".
// -> {eco, eroeffnung, variante?, ply} der letzten benannten Stellung auf dem Weg, sonst null
const schl=fen=>fen.split(' ').slice(0,3).join(' ');
const zerlege=s=>{const m=s?.match(/^([A-E]\d\d) ([^:]+?)(?:: (.+))?$/);return m?{eco:m[1],eroeffnung:m[2],...(m[3]?{variante:m[3]}:{})}:null};
export function nameVon(O,zuege){const c=new Chess;let hit=null;const sieh=p=>{const k=schl(c.fen());if(O[k])hit={s:O[k],ply:p}};
 sieh(0);for(const [i,z] of san(zuege).entries()){try{c.move(z)}catch{return null}sieh(i+1)}
 const N=hit&&zerlege(hit.s);return N?{...N,ply:hit.ply}:null}
// VT.8 f: Name innerhalb eines Eintrags. basis = Weg des Eintrags (dort gilt nameVon), zuege = Weg von der Grundstellung, der mit
// basis beginnt. Hinter basis ersetzt eine benannte Stellung den Namen nur, wenn sie zur selben Eröffnung gehört („Englund-Gambit,
// Soller Gambit“); eine Zugumstellung in eine andere („Nimzowitsch-Verteidigung, Kennedy Variante, Hammer Gambit“) nie.
// -> {eco, eroeffnung, variante?} oder null (Weg nicht spielbar, beginnt nicht mit basis, oder basis ohne Namen)
export function nameImEintrag(O,basis,zuege){const b=san(basis),z=san(zuege);if(b.some((x,i)=>z[i]!=x))return null;
 const n=nameVon(O,b.join(" "));if(!n)return null;let{ply,...N}=n;const c=new Chess;
 for(const [i,x] of z.entries()){try{c.move(x)}catch{return null}if(i<b.length)continue;const M=zerlege(O[schl(c.fen())]);if(M?.eroeffnung==N.eroeffnung)N=M}
 return N}
// VT.3: Name der Stellung selbst (nicht des Wegs), nur wenn er neu ist. schon = Set der in diesem Lauf schon angesagten Namen
// (nameText) oder der Text des zuletzt angesagten. Die App fragt nach jedem Zug: So steht der Name beim ersten Erreichen der
// benannten Stellung und nie zweimal hintereinander. -> {eco, eroeffnung, variante?} oder null
export function nameNeu(O,fen,schon=null){const N=zerlege(O?.[schl(fen)]);if(!N)return null;const t=nameText(N);
 return(schon instanceof Set?schon.has(t):schon==t)?null:N}

// traps.json: Fallen, deren Linie durch diese Stellung führt (die Stellung liegt auf der Linie oder die Linie endet hier)
export const fallenVon=(T,zuege)=>{const w=san(zuege).join(' ');return(T||[]).filter(t=>t.line==w||t.line.startsWith(w+' ')).map(t=>({name:t.name,...(t.motiv?{motiv:t.motiv}:{})}))};

// VT.9: Eröffnungsnamen auf Deutsch. openings.json bleibt (Schlüssel, Vergleiche über nameVon/nameImEintrag); nur die Ausgabe
// wird übersetzt. Jeder Abschnitt („Najdorf Variante“, „Abgelehntes Damengambit“) wird eine Nominalgruppe {g, a, k}: Geschlecht
// des Kopfworts (m, f, n, p = Mehrzahl; null = ohne Kopfwort, bleibt wie es ist: „Sizilianisch“), Adjektivstämme davor
// (gebeugt nach Geschlecht und Artikel), Kopfwort mit Personennamen per Bindestrich („Najdorf-Variante“).
// Ansage und Namenszeile: Eröffnung und höchstens eine Variante; der volle Name nur auf der Karte (nameVoll).
const NAMEN_DE={Alekhine:'Aljechin',Chigorin:'Tschigorin',Chebanenko:'Tschebanenko',Nyezhmetdinov:'Njeschmetdinow',Sveshnikov:'Sweschnikow',
 Taimanov:'Taimanow',Averbakh:'Awerbach',Karpov:'Karpow',Kholmov:'Cholmow',Levenfish:'Lewenfisch',Petrosian:'Petrosjan',Spassky:'Spasski',
 Botvinnik:'Botwinnik',Gurevich:'Gurewitsch',Bastrikov:'Bastrikow',Chelyabinsk:'Tscheljabinsk',Opocensky:'Opočenský',Trifunovic:'Trifunović',
 Gligoric:'Gligorić',Panov:'Panow',Arkhangelsk:'Archangelsk',Lipnitsky:'Lipnizki',Gubinsky:'Gubinski'};
const RE_NAMEN=new RegExp('\\b('+Object.keys(NAMEN_DE).join('|')+')\\b','g');
// ganze Abschnitte: 'Geschlecht|Adjektive|Kopf'
const ABSCHNITT_DE={'Compromised Verteidigung':'f||Kompromissverteidigung','Old Sicilian':'f|alt|Variante','Caro-Kann Defensive System':'n||Caro-Kann-Verteidigungssystem',
 'Paulsen Angriff Variante':'f||Paulsen-Angriffsvariante','West Indische Verteidigung':'f|Westindisch|Verteidigung','St. Petersburg Variante':'f||Sankt-Petersburg-Variante',
 'Fishing Pole Variante':'f||Angelrutenvariante','Three Springer Variante':'f||Dreispringervariante','Zwei Springer Angriff':'m||Zweispringerangriff',
 'Italian Vier Springer Variante':'f|italienisch|Vierspringervariante',"Queen's Knight Variante":'f||Damenspringervariante','Wayward Queen Angriff':'m|früh|Damenausfall',
 "Noah's Ark Falle":'f||Noahs Arche',"King's Knight's Gambit":'n||Königsspringergambit',"Sokolov's Linie":'f||Sokolow-Linie',"Greco's Angriff":'m||Greco-Angriff',
 'Anti-Fried Liver Verteidigung':'f||Verteidigung gegen die Gebratene Leber','Bishop Check Linie':'f||Läuferschachlinie','Bishop Sacrifice Linie':'f||Läuferopferlinie',
 'Monster abgelehnt':'n|abgelehnt|Monster-Gambit','Standard Development':'f||Standardentwicklung','Anglo-Slav Variante':'f|anglo-slawisch|Variante',
 'Franco-Sicilian Variante':'f|französisch-sizilianisch|Variante','Fried Liver':'f|Gebraten|Leber',
 "Knight's Tour Variante":'f||Rösselsprungvariante',"King's Head Eröffnung":'f||Königskopf-Eröffnung',"King David's Eröffnung":'f||König-David-Eröffnung',
 'King Walk Variante':'f||Königsmarschvariante','King March Linie':'f||Königsmarschlinie','Extended Bishop Swap':'m|erweitert|Läufertausch',
 'Drunken Knight Variante':'f||Variante des betrunkenen Springers','Bouncing Bishop Variante':'f||Variante des springenden Läufers','Double Spanish':'||Doppelspanisch',
 "Fool's Mate":'n||Narrenmatt','Sea-Cadet Mate':'n||Seekadettenmatt','East Indische Verteidigung':'f|Ostindisch|Verteidigung',
 'Steinitz Deferred':'f|verzögert|Steinitz-Verteidigung','Dragon Formation':'f||Drachenformation','Dragon Transfer':'m||Übergang zum Drachen',
 'Neo-Catalan':'||Neo-Katalanisch','Neo-Catalan abgelehnt':'n|abgelehnt|Neo-Katalanisch','Semi-Slav':'||Halbslawisch','Pseudo-Slav':'||Pseudo-Slawisch',
 'Pseudo-Scandinavian':'||Pseudo-Skandinavisch','Pseudo-Catalan':'||Pseudo-Katalanisch','Pseudo-Spanish Variante':'f|pseudo-spanisch|Variante',
 'Pseudo-Austrian Angriff':'m|pseudo-österreichisch|Angriff','Slav Indian':'||Slawisch-Indisch','Franco-Sicilian Hybrid':'f|französisch-sizilianisch|Mischform',
 'Vienna Hybrid':'f|=Wiener|Mischform','Myers Polish Angriff':'m|polnisch|Myers-Angriff','Batavo-Polish Angriff':'m|batavisch-polnisch|Angriff',
 'Coles Sicilian Gambit':'n|sizilianisch|Coles-Gambit','Anti-Moscow Gambit':'n||Anti-Moskau-Gambit','Ultra-Delayed Abtauschvariante':'f||stark verzögerte Abtauschvariante',
 'Delayed .. Sc6':'f||Variante mit spätem ..Sc6','Kingside Move Order':'f||Königsflügel-Zugfolge','Austriadactylus Western':'f|westlich|Austriadactylus-Variante',
 'umgekehrt French':'n|umgekehrt|Französisch','umgekehrt Sicilian':'n|umgekehrt|Sizilianisch','umgekehrt geschlossen Sicilian':'n|umgekehrt geschlossen|Sizilianisch',
 'umgekehrt Scandinavian':'n|umgekehrt|Skandinavisch','umgekehrt Spanish':'f|umgekehrt|Spanische Partie','umgekehrt Grünfeld':'n|umgekehrt|Grünfeld-Indisch',
 'umgekehrt Alekhine':'f|umgekehrt|Aljechin-Verteidigung','Pachman Wing Gambit':'n||Pachman-Flügelgambit',
 'Endgame Offer':'n||Endspielangebot','Correspondence Refutation':'f||Fernschach-Widerlegung','Swiss Cheese Variante':'f||Schweizer-Käse-Variante',
 'Anglo-Lithuanian Variante':'f|anglo-litauisch|Variante','Nimzo-American Variante':'f|nimzo-amerikanisch|Variante','Icelandic-Palme Gambit':'n|isländisch|Palme-Gambit',
 'Moeller-Bayonet Angriff':'m||Moeller-Bajonettangriff',"Simagin's Improved Variante":'f|verbessert|Simagin-Variante',"Blackmar's Second Gambit":'n|zweit|Blackmar-Gambit',
 'Fully angenommen Variante':'f|=vollständig angenommen|Variante','beschleunigt Move Order':'f|beschleunigt|Zugfolge','.. a6 Sideline':'f||Nebenvariante mit ..a6',
 'Döry Indian':'||Döry-Indisch','Dubov Italian':'||Dubow-Italienisch','Ultra-Symmetrische Variante':'f|ultrasymmetrisch|Variante',
 'London Defensive System':'n||London-Verteidigungssystem','Big Center Variante':'f||Variante mit großem Zentrum','Small Center Verteidigung':'f||Verteidigung mit kleinem Zentrum'};
// Wendungen vor der Zerlegung in Wörter („King's Indian“ ist ein Adjektiv, kein Königs-Indian); King's English hat keinen festen
// deutschen Namen: 1.c4 e5, also Königsbauernvariante
const WENDUNG_DE=[[/\bKing's English( Variante)?/g,'Königsbauernvariante'],[/(-?)King's Indian\b/g,(m,h)=>h+(h?'K':'k')+'önigsindisch'],
 [/(-?)Queen's Indian\b/g,(m,h)=>h+(h?'D':'d')+'amenindisch'],[/\b(King|Queen|Bishop|Knight)'s\b/g,'$1'],[/(\p{L})'s\b/gu,'$1'],[/ and /g,' und '],
 [/-(English|Dutch|Indian)\b/g,(m,w)=>'-'+{English:'Englisch',Dutch:'Holländisch',Indian:'Indisch'}[w]],[/\bDouble-/g,'Doppel-'],[/\bDouble Fianchetto\b/g,'Doppelfianchetto'],
 [/\bHungarian Eröffnung\b/g,'Ungarische Eröffnung'],[/\bBasque Eröffnung\b/g,'Baskische Eröffnung'],[/\bAustralian Verteidigung\b/g,'Australische Verteidigung'],[/\bIrish Gambit\b/g,'Irisches Gambit'],[/\bPortuguese Eröffnung\b/g,'Portugiesische Eröffnung'],[/\bAnglo-Slav Eröffnung\b/g,'Anglo-Slawische Eröffnung']];
// einzelne Wörter: a = Adjektivstamm (=… ungebeugt), v = Vorderglied eines zusammengesetzten Kopfworts, k = Kopfwort
const WORT_DE={Yugoslav:'a:Jugoslawisch',English:'a:Englisch',Italian:'a:italienisch',French:'a:französisch',Dutch:'a:holländisch',Siberian:'a:sibirisch',
 Valencian:'a:valencianisch',Traditional:'a:traditionell',Old:'a:alt',Quiet:'a:ruhig',Positional:'a:positionell',Long:'a:lang',Rare:'a:selten',Early:'a:früh',
 Central:'a:zentral',Czech:'a:tschechisch',Carlsbad:'a:=Karlsbader',Flexible:'a:flexibel',Budapest:'a:=Budapester',Berliner:'a:=Berliner',Wiener:'a:=Wiener',
 normal:'v:Normal',Standard:'v:Standard',Knight:'v:Springer',Retreat:'v:Rückzugs',Abtausch:'v:Abtausch',Center:'v:Zentrums',Double:'v:Doppel',Hedgehog:'v:Igel',Vorstoß:'v:Vorstoß',
 King:'v:Königs',Queen:'v:Damen',Bishop:'v:Läufer',Pawns:'v:Bauern',Bauer:'v:Bauern',Poisoned:'v:Gift',Springer:'v:Springer',Zwei:'v:Zwei',Drei:'v:Drei',
 Three:'v:Drei',Vier:'v:Vier',Six:'v:Sechs',Sicilian:'a:sizilianisch',Indian:'a:indisch',
 Hungarian:'a:ungarisch',Swedish:'a:schwedisch',German:'a:deutsch',Austrian:'a:österreichisch',Spanish:'a:spanisch',Scandinavian:'a:skandinavisch',
 Russian:'a:russisch',Polish:'a:polnisch',Portuguese:'a:portugiesisch',Slav:'a:slawisch',Catalan:'a:katalanisch',Scotch:'a:schottisch',Chinese:'a:chinesisch',
 Norwegian:'a:norwegisch',Romanian:'a:rumänisch',Mexican:'a:mexikanisch',Vienna:'a:=Wiener',Moscow:'a:=Moskauer',Eastern:'a:östlich',Western:'a:westlich',Delayed:'a:verzögert',
 Deferred:'a:verzögert',Hyperaccelerated:'a:hyperbeschleunigt',Kingside:'v:Königsflügel',Queenside:'v:Damenflügel',Break:'v:Durchbruchs',Wing:'v:Flügel',
 Castling:'v:Rochade',Storm:'v:Sturm',Storming:'v:Sturm',Invitation:'k:f:Einladung',Dragon:'k:m:Drache',
 Prague:'a:=Prager',Warsaw:'a:=Warschauer',Zurich:'a:=Zürcher',Cologne:'a:=Kölner',Copenhagen:'a:=Kopenhagener',Lisbon:'a:=Lissabonner',Cracow:'a:=Krakauer',
 Brussels:'a:=Brüsseler',Belgrade:'a:=Belgrader',Goteborg:'a:=Göteborger',Viennese:'a:=Wiener',Florentine:'a:=Florentiner',Swiss:'a:=Schweizer',Venice:'a:venezianisch',
 American:'a:amerikanisch',Lithuanian:'a:litauisch',Australian:'a:australisch',Ukrainian:'a:ukrainisch',Argentine:'a:argentinisch',Argentinian:'a:argentinisch',
 Icelandic:'a:isländisch',Irish:'a:irisch',Finnish:'a:finnisch',Danish:'a:dänisch',Bulgarian:'a:bulgarisch',Armenian:'a:armenisch',Bavarian:'a:bayerisch',
 Kazakh:'a:kasachisch',Basque:'a:baskisch',Westphalian:'a:westfälisch',Baltic:'a:baltisch',Netherlands:'a:niederländisch',Mediterranean:'v:Mittelmeer',
 Symmetric:'a:symmetrisch',Sharp:'a:scharf',Improved:'a:verbessert',Immediate:'a:sofortig',Forgotten:'a:vergessen',First:'a:erst',Slow:'a:langsam',
 Dynamic:'a:dynamisch',Wild:'a:wild',Primitive:'a:primitiv',Original:'a:ursprünglich',Inverted:'a:umgekehrt',Forcing:'a:forciert',
 Endgame:'v:Endspiel',Pin:'v:Fesselungs',Bayonet:'v:Bajonett',Edge:'v:Rand',Flank:'v:Flügel',Battery:'v:Batterie',Blockade:'v:Blockade',Development:'v:Entwicklungs',
 Push:'v:Vorstoß',Return:'v:Rückgabe',Grab:'v:Raub',Beginner:'v:Anfänger',Transpositional:'v:Zugumstellungs',Counterthrust:'v:Gegenstoß',
 Hybrid:'k:f:Mischform',Transfer:'k:m:Übergang',Plan:'k:m:Plan',Unpin:'k:f:Entfesselung',Extension:'k:f:Erweiterung',
 Variations:'k:p:Varianten',Defenses:'k:p:Verteidigungen',Deviations:'k:p:Abweichungen',Counterattack:'k:m:Gegenangriff',Bind:'k:m:Aufbau',Sacrifice:'k:n:Opfer'};
// deutsche Adjektive, die in openings.json schon stehen (gebeugt oder als Stamm); KLEIN: immer klein, die übrigen behalten die
// Schreibung der Daten („Italienische Partie“, „Moderne Verteidigung“)
const ADJ_DE={abgelehnt:0,angenommen:0,klassisch:0,beschleunigt:0,symmetrisch:0,offen:0,geschlossen:0,orthodox:0,'neo-orthodox':'neoorthodox','neo-klassisch':'neoklassisch',
 modern:1,gebraten:1,schottisch:1,italienisch:1,spanisch:1,russisch:1,englisch:1,indisch:1,nordisch:1,flexibl:'flexibel',damenindisch:0,
 polnisch:1,lettisch:1,königsindisch:1,'anglo-indisch':1,'benoni-indisch':1,'ultra-symmetrisch':1,'semi-klassisch':1,'dzindzi-indisch':1,umgekehrt:0,ungarisch:1,portugiesisch:1,'anglo-slawisch':1,australisch:1,baskisch:1,irisch:1};
const adjDe=t=>{const l=t.toLowerCase();for(const s of [l,l.replace(/(e|er|es|en)$/,'')])if(s in ADJ_DE){const v=ADJ_DE[s],st=typeof v=='string'?v:s;
 return v===1&&/^[A-ZÄÖÜ]/.test(t)?t.slice(0,st.length):st}return null};
const geschlecht=t=>{const w=t.split('-').at(-1).toLowerCase();
 return /(variante|verteidigung|partie|eröffnung|linie|falle|formation|leber|arche)$/.test(w)?'f':/(gambit|system|spiel|fianchetto)$/.test(w)?'n':/(angriff|drache|abtausch|aufbau|ausfall)$/.test(w)?'m':null};
function abschnitt(s){if(ABSCHNITT_DE[s]){const[g,a,k]=ABSCHNITT_DE[s].split('|');return{g:g||null,a:a?a.split(' '):[],k}}
 const w=WENDUNG_DE.reduce((x,[r,t])=>x.replace(r,t),s.replace(RE_NAMEN,m=>NAMEN_DE[m])).split(' '),a=[],vor=[];let g=null,k=null,post=null;
 if(w.length>1&&/^(angenommen|abgelehnt|Deferred|umgekehrt)$/.test(w.at(-1)))post=w.pop().replace('Deferred','verzögert');
 // ein großes ungebeugtes Adjektiv allein ist ein Eröffnungsname („Königsindisch“, „Damenindisch mit e3“)
 if(w.length==1&&/^[A-ZÄÖÜ]/.test(w[0])&&adjDe(w[0])?.toLowerCase()==w[0].toLowerCase())return{g:null,a:[],k:w[0]};
 const W=WORT_DE[w.at(-1)];if(W?.startsWith('k:'))[,g,k]=W.split(':'),w.pop();else if(w.length>1||!adjDe(w[0])&&!WORT_DE[w[0]]){g=geschlecht(w.at(-1));if(g)k=w.pop()}
 for(const t of w){const A=adjDe(t),X=WORT_DE[t];if(!vor.length&&(A||X?.startsWith('a:')))a.push(A||X.slice(2));
  else vor.push(X?.startsWith('v:')?X:X?.startsWith('k:')?'v:'+X.split(':')[2]:t)}
 // ohne Kopfwort: Vorderglieder („Three Springer“) oder ein übersetztes Wort davor („Double Grob“, „English Rat“) -> Variante; sonst bleibt der Abschnitt
 if(!k){if(/^a/.test(post)){g='n';k='Gambit'}else if(post||a.length||vor.some(x=>x.startsWith('v:'))){g='f';k='Variante'}
  else return{g:null,a:[],k:w.join(' ')}}
 const nur=x=>x.startsWith('v:')?x.slice(2):x;
 if(vor.length)k=vor.every(x=>x.startsWith('v:'))&&!k.includes('-')?vor.map((x,i)=>i?nur(x).toLowerCase():nur(x)).join('')+k.toLowerCase():[...vor.map(nur),k].join('-');
 if(post)a.unshift(post);return{g,a,k}}
const beuge=(s,g,art)=>s[0]=='='?s.slice(1):s.replace(/el$/,'l')+(art?(g=='p'?'en':'e'):{m:'er',f:'e',n:'es',p:'e'}[g]);
const gruppe=(P,art)=>P.g?(art?{m:'der ',f:'die ',n:'das ',p:'die '}[P.g]:'')+[...P.a.map(s=>beuge(s,P.g,art)),P.k].join(' ')+(P.n||''):P.k;
// -> [Eröffnung, ...Varianten] als Nominalgruppen; „Italienische Partie, Zweispringerspiel …“ heißt deutsch „Zweispringerspiel im Nachzug“
function teile(N){const T=[...N.eroeffnung.split(', '),...(N.variante?N.variante.split(', '):[])].map(abschnitt);
 if(N.eroeffnung=='Italienische Partie'&&/^(Zweispringerspiel|Evans-Gambit)$/.test(T[1]?.k)){T.shift();if(T[0].k=='Zweispringerspiel')T[0].n=' im Nachzug'}
 return T}
const gross=s=>s&&s[0].toUpperCase()+s.slice(1);
// Artikel nach dem Kopfwort; ohne Kopfwort keiner („Caro-Kann“)
export function artikel(s){const g=abschnitt(s).g;return g?{m:'der ',f:'die ',n:'das ',p:'die '}[g]:''}
const kette=(T,art)=>T.map((P,i)=>gruppe(P,art&&!i)).reduce((a,x)=>a+(/^mit /.test(x)?' ':', ')+x);
export const nameText=N=>gross(kette(teile(N).slice(0,2),false));
export const nameVoll=N=>gross(kette(teile(N),false));
export const satzName=N=>fuell(FEST.name,{name:kette(teile(N).slice(0,2),true)});
// ST.3: Name so, wie repertoire.json (nm) und openings.json ihn roh führen („Damenbauernspiel: beschleunigt London-System“, mit oder
// ohne ECO) -> deutsche Namenszeile wie nameText („Damenbauernspiel, beschleunigtes London-System“). Nur einmal anwenden: auf die
// Ausgabe noch einmal angewandt, wird manches Kopfwort neu verbunden („ruhige-Variante“)
export const nameDe=s=>{const m=s?.match(/^(?:[A-E]\d\d )?([^:]+?)(?:: (.+))?$/);return m?nameText({eroeffnung:m[1],...(m[2]?{variante:m[2]}:{})}):s??null};
// ST.3: alle Namen, die die Übungen aus repertoire.json ansagen („Eröffnung: {name}.“), deutsch und je einmal – die Liste für die Vertonung
export const namenDe=R=>{const o=new Set;JSON.stringify(R,(k,v)=>{if(k=='nm'&&typeof v=='string')o.add(nameDe(v));return v});return[...o]};

// ---------- 2. Abfragen
export const eintrag=(D,fen)=>D?.e?.[epd(fen)]??null;
// Einträge zu einer Lektion oder einer Folge „Zeig mir“, in der Reihenfolge der Datei -> [[epd, Eintrag]]
export const fuer=(D,{lektion=null,folge=null}={})=>Object.entries(D?.e||{}).filter(([,E])=>lektion&&E.quellen?.lektionen?.includes(lektion)||folge&&E.quellen?.folgen?.includes(folge));
// Startstellung eines Eintrags (FEN)
export const start=E=>spiele(E.zuege)?.fen??null;

// ---------- 3. Wörter und Zahlen
// Wort zur Bewertung aus Sicht des Lernenden; nie stärker als die Rechnung. null, wenn der Lernende schlechter steht (dann
// steht kein Wort da; tools/vertiefung.mjs nimmt solche Stellungen nicht auf).
export function wortVon(cp){if(cp==null||!Number.isFinite(cp))return null;
 if(cp>=K.GEWONNEN_CP)return'gewonnen';if(cp>=K.KLAR_CP)return'klar';if(cp>=K.BEQUEM_CP)return'bequem';if(cp>-K.BEQUEM_CP)return'ausgeglichen';return null}
export const satzLage=cp=>{const w=wortVon(cp);return w?FEST['lage'+w[0].toUpperCase()+w.slice(1)]:null};
// „In vier von zehn Partien“; unter 9,5 % in Hundertsteln; unter 0,5 % oder ab 95 % null (dann sagt der Satz es anders)
export function anteilText(a){if(!(a>=0.005)||a>=0.95)return null;
 if(a>=0.095){const k=Math.round(a*10);return'In '+VON[k]+' von zehn Partien'}const k=Math.round(a*100);return'In '+VON[k]+' von hundert Partien'}
const zahlDe=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');

// ---------- 4. Bausteine des Grunds und Satz eines Zugs
const zug1=(fen,z)=>Wl.zug(fen,z);
const EIGEN={
 deckt:(fen,z,b)=>{const m=zug1(fen,z);if(!m||!b.z||b.z==m.to)return false;const A=Bg.brett(fen),N=Bg.brett(m.after),s=N[b.z];
  if(!s||s.c!=m.color)return false;if(!Bg.angriffe(N,m.to).includes(b.z))return false;if(A[m.from]&&Bg.angriffe(A,m.from).includes(b.z)&&A[b.z]?.c==m.color)return false;
  return new Chess(m.after).attackers(b.z,anders(m.color)).length>0},
 entwickelt:(fen,z)=>{const m=zug1(fen,z);return!!m&&'nb'.includes(m.piece)&&m.from[1]==(m.color=='w'?'1':'8')},
 // VT.8 (b), Rückfall für sonst stille Züge (zweck): Läufer oder Dame auf f sieht über das geräumte Feld weiter (begleiter.js 'f')
 frei:(fen,z,b)=>!!zug1(fen,z)&&Bg.pruefe(fen,z,{t:'f',f:b.f}),
 // der letzte eigene Bauer verlässt die Linie l (begleiter.js 'o')
 oeffnet:(fen,z,b)=>!!zug1(fen,z)&&Bg.pruefe(fen,z,{t:'o',l:b.l}),
 // der gezogene Stein greift die gegnerische Einheit auf z an (nicht den König), die er vorher nicht angriff; anders als 'greift'
 // ohne Bedingung an die Deckung: „c4 greift den Bauern auf d5 an“
 zielt:(fen,z,b)=>{const m=zug1(fen,z);if(!m)return false;const A=Bg.brett(fen),N=Bg.brett(m.after),e=N[b.z];
  return!!e&&e.c!=m.color&&e.t!='k'&&Bg.angriffe(N,m.to).includes(b.z)&&!(A[b.z]?.c==e.c&&Bg.angriffe(A,m.from).includes(b.z))},
 // ein Bauernzug nimmt der gegnerischen Figur auf f das Feld z: sie könnte jetzt dorthin ziehen, der Bauer deckt z neu, und vorher
 // deckte kein eigener Bauer z
 nimmt:(fen,z,b)=>{const m=zug1(fen,z);if(!m||m.piece!='p'||m.captured)return false;const A=Bg.brett(fen),N=Bg.brett(m.after),s=N[b.f];
  if(!s||s.c==m.color||!DEM[s.t]||!Bg.angriffe(N,m.to).includes(b.z))return false;
  if(Object.keys(A).some(q=>A[q].c==m.color&&A[q].t=='p'&&Bg.angriffe(A,q).includes(b.z)))return false;
  return new Chess(m.after).moves({verbose:true}).some(g=>g.from==b.f&&g.to==b.z)},
};
export const ARTEN=[...Wl.ARTEN,...Object.keys(EIGEN)];
export const pruefeBaustein=(fen,z,b)=>EIGEN[b?.t]?EIGEN[b.t](fen,z,b):Wl.pruefe(fen,z,b);
const teilVon=(fen,z,b)=>{const N=b.t in EIGEN?Bg.brett(zug1(fen,z).after):null;
 if(b.t=='deckt'||b.t=='zielt')return fuell(FEST[b.t],{art:ART[N[b.z].t],z:b.z});
 if(b.t=='frei')return fuell(FEST.frei,{art:ART[N[b.f].t],f:b.f});
 if(b.t=='nimmt')return fuell(FEST.nimmt,{dem:DEM[N[b.f].t],f:b.f,z:b.z});
 if(b.t=='oeffnet')return fuell(FEST.oeffnet,b);
 if(b.t=='entwickelt')return FEST.entwickelt;return Wl.teil(fen,z,b)};
// Bausteine vom Brett: die von widerlegung.js, dazu deckt (eigene angegriffene Steine) und entwickelt; höchstens BAUSTEINE_MAX.
// Ist das alles leer, der Zweck des stillen Zugs (zweck, mit dem nächsten eigenen Zug der Folge `weiter`).
export function bausteine(fen,z,weiter=null){const m=zug1(fen,z);if(!m)return[];const o=Wl.bausteine(fen,z,null,false);
 for(const q of Object.keys(Bg.brett(m.after)).sort())if(EIGEN.deckt(fen,z,{z:q}))o.push({t:'deckt',z:q});
 if(EIGEN.entwickelt(fen,z))o.push({t:'entwickelt'});return o.length?o.slice(0,Wl.K.BAUSTEINE_MAX):zweck(fen,z,weiter)}
// VT.8 (b): was ein stiller Zug bewirkt, höchstens ZWECK_MAX Bausteine in dieser Reihenfolge: rettet (die Figur war von einem
// Bauern oder einer geringeren Figur angegriffen oder ungedeckt angegriffen und steht jetzt sicher), zielt (greift an), vor
// (bereitet den nächsten eigenen Zug der Folge vor, widerlegung.js), frei (Läufer vor Dame), oeffnet, nimmt. Leer, wenn das Brett
// nichts hergibt: Dann entfällt der Satz. Auch für andere Spuren gedacht (ein Satz statt „ist ein stiller Zug“).
export const ZWECK_MAX=2;
export function zweck(fen,z,weiter=null){const m=zug1(fen,z);if(!m||m.captured||m.promotion||/[+#]/.test(m.san))return[];
 const A=Bg.brett(fen),N=Bg.brett(m.after),g=anders(m.color),o=[],ok=b=>pruefeBaustein(fen,z,b)&&o.push(b);
 if(m.piece!='k'){const an=Bg.angreifer(A,m.from,g),dk=Bg.angreifer(A,m.from,m.color);
  if(an.some(q=>Bg.WERT[A[q].t]<Bg.WERT[m.piece])||an.length&&!dk.length)ok({t:'rettet',z:m.from})}
 for(const q of Bg.angriffe(N,m.to).filter(q=>N[q]?.c==g).sort((a,b)=>Bg.WERT[N[b].t]-Bg.WERT[N[a].t]||a.localeCompare(b)))ok({t:'zielt',z:q});
 // vor: nicht, wenn der nächste Zug nur den eben angegriffenen Stein schlägt („c5 greift d4 an“ sagt das schon)
 if(weiter){const v=Wl.bausteine(fen,z,weiter,true).find(b=>b.t=='vor'),n=Bg.nullzug(m.after),w=v&&n&&Wl.zug(n,v.z);
  if(v&&!(w?.captured&&o.some(b=>b.t=='zielt'&&b.z==w.to)))o.push(v)}
 // frei und nimmt je nur einmal (der Läufer vor der Dame, die geringere Figur zuerst)
 const fr=Object.keys(N).filter(q=>N[q].c==m.color&&'bq'.includes(N[q].t)).sort((a,b)=>N[a].t.localeCompare(N[b].t)||a.localeCompare(b));
 fr.some(q=>ok({t:'frei',f:q}));
 ok({t:'oeffnet',l:m.from[0]});
 const gf=Object.keys(N).filter(f=>N[f].c==g&&DEM[N[f].t]).sort((a,b)=>Bg.WERT[N[a].t]-Bg.WERT[N[b].t]||a.localeCompare(b));
 if(m.piece=='p')Bg.angriffe(N,m.to).some(q=>gf.some(f=>ok({t:'nimmt',f,z:q})));
 return o.slice(0,ZWECK_MAX)}
// „Nf3 deckt den Bauern auf e5 und entwickelt eine Figur.“ (SAN; Anzeige mit de()). Ohne gespeicherte Bausteine die vom Brett
// (mit `weiter`, dem nächsten eigenen Zug der Folge); gibt das Brett nichts her, null: Der Satz entfällt, der Zug wird gezeigt.
export function satzZug(fen,z,b=null,weiter=null){if(!zug1(fen,z))return null;const B=b?.length?b:bausteine(fen,z,weiter),t=[...new Set(B.map(x=>teilVon(fen,z,x)))];return t.length?z+' '+liste(t)+'.':null}

// ---------- 5. Ergebnis vom Brett gezählt (nicht aus der Bewertung)
const zaehle=(fen,f)=>{const o={p:0,n:0,b:0,r:0,q:0};for(const s of Object.values(Bg.brett(fen)))if(s.c==f&&s.t!='k')o[s.t]++;return o};
export const was=o=>liste(['q','r','b','n','p'].filter(t=>o[t]>0).map(t=>o[t]==1?EIN[t]:(ZAHL[o[t]]||o[t])+' '+MEHR[t]));
// fen = Stellung am Ende, seite = Lernender, vorher = Stellung am Anfang (für „Damen getauscht“)
// -> {matt, mehr:{t:n}, weniger:{t:n}, n (Materialsaldo in Bauern), damen, satz}
export function ergebnis(fen,seite,vorher=null){const c=new Chess(fen),g=anders(seite);
 const damen=!!vorher&&['w','b'].every(f=>zaehle(vorher,f).q>0&&zaehle(fen,f).q==0);
 if(c.isCheckmate())return{matt:c.turn()==g?seite:g,mehr:{},weniger:{},n:null,damen,satz:FEST.ergMatt};
 const I=zaehle(fen,seite),E=zaehle(fen,g),mehr={},weniger={};let n=0;
 for(const t of Object.keys(I)){n+=Bg.WERT[t]*(I[t]-E[t]);if(I[t]>E[t])mehr[t]=I[t]-E[t];if(E[t]>I[t])weniger[t]=E[t]-I[t]}
 const hat=o=>Object.keys(o).length>0,v={gegner:SEITE[g],was:was(mehr),gegen:was(weniger)};
 let satz=hat(mehr)?fuell(hat(weniger)?FEST.ergMehrGegen:FEST.ergMehr,v):hat(weniger)?fuell(FEST.ergWeniger,{...v,was:v.gegen}):FEST.ergGleich;
 if(damen)satz+=' '+FEST.damen;
 return{matt:null,mehr,weniger,n,damen,satz}}

// ---------- 6. Sätze eines Eintrags
// Versuch: Stellung = Startstellung des Eintrags
export function satzVersuch(E,fen=start(E)){const v=E.versuch,g=SEITE[anders(E.seite)];if(!v)return null;
 if(v.t=='falle')return fuell(FEST.versuchFalle,{gegner:g,titel:v.titel});
 const s=Bg.brett(fen)[v.z];return fuell(v.t=='zurueck'?FEST.versuchZurueck:FEST.versuchAngriff,{gegner:g,art:s?ART[s.t]:'{art}',z:v.z})}
// Ansage einer Antwort des Gegners: mit Anteil (ab 95 % „Fast immer“), sonst als beste Verteidigung
export function satzAnteil(a,seite){const t=anteilText(a.anteil);if(a.anteil>=0.95)return fuell(FEST.fastImmer,{gegner:SEITE[anders(seite)],zug:a.zug});
 return t?fuell(FEST.anteil,{anteil:t,gegner:SEITE[anders(seite)],zug:a.zug}):a.beste?fuell(a.anteil==null?FEST.beste:FEST.selten,{zug:a.zug}):null}
export const belegZeile=n=>n?fuell(FEST.beleg,{n:zahlDe(n)}):null;
export const satzFrage=(a,seite)=>fuell(FEST.frage,{gegner:SEITE[anders(seite)],zug:a.zug})+' '+FEST.frageWas;
export function satzMatt(M,seite){const eigen=M.seite==seite,k=(M.art=='matt'?'matt':'falle')+(eigen?'Eigen':'Gegner');
 return fuell(FEST[k],{gegner:SEITE[M.seite],titel:M.titel})}

// Alle Sätze eines Eintrags in der Reihenfolge der Vertiefung. {art, t (SAN), stumm?, fen?, zug?}; stumm = nur Anzeige (Zahlen).
// Der Text wird für Anzeige und Stimme mit de() übersetzt (texte).
export function saetze(E){const s0=start(E);if(!s0)return[];const o=[],add=(art,t,x={})=>{if(t)o.push({art,t,...x})};
 if(E.name)add('name',satzName(E.name));
 add('versuch',satzVersuch(E,s0));
 add('beleg',belegZeile(E.n),{stumm:true});
 for(const a of E.antworten||[]){const f1=Wl.zug(s0,a.zug)?.after;
  add('anteil',satzAnteil(a,E.seite),{zug:a.zug});add('frage',satzFrage(a,E.seite),{zug:a.zug});
  add('antwort',fuell(FEST.antwort,{zug:a.antwort}),{zug:a.antwort});
  if(f1)add('grund',satzZug(f1,a.antwort,a.b,san(a.folge)[1]),{fen:f1,zug:a.antwort});
  if(f1&&a.staerker){add('staerker',satzStaerker(f1,a),{fen:f1,zug:a.staerker.zug});add('grund',satzZug(f1,a.staerker.zug,a.staerker.b),{fen:f1,zug:a.staerker.zug})}
  if(a.cp!=null)add('lage',satzLage(a.cp))}
 const V=E.verwertung;if(V?.schritte?.length){const g=spiele(V.schritte.map(x=>x.zug),s0);let fen=s0;
  for(const [i,x] of V.schritte.entries()){const m=Wl.zug(fen,x.zug);if(!m)break;add('schritt',satzZug(fen,x.zug,x.b,V.schritte[i+2]?.zug),{fen,zug:x.zug});fen=m.after}
  if(g)add('ergebnis',ergebnis(g.fen,E.seite,s0).satz);if(V.cp!=null)add('lage',satzLage(V.cp))}
 for(const M of reihe(E.matts||[],E.seite))add('matt',satzMatt(M,E.seite));
 if(!eigenesMatt(E))add('keinMatt',FEST.keinMatt);
 return o}
// VT.8 e: eigene Fallen und Matts vor denen des Gegners (sonst Reihenfolge der Daten)
const reihe=(L,seite)=>[...L.filter(M=>M.seite==seite),...L.filter(M=>M.seite!=seite)];
export const eigenesMatt=E=>(E?.matts||[]).some(M=>M.art=='matt'&&M.seite==E.seite);
// Gesprochene Sätze aller Einträge (für tools/stimme.mjs: eine Zeile). Ohne stumme Zeilen, mit de(); dazu die Sätze der Wege.
export const texte=D=>[...new Set(Object.values(D?.e||{}).flatMap(E=>[...saetze(E).filter(x=>!x.stumm).map(x=>x.t),...laufSaetze(E)].map(de)))];

// ---------- 6b. Wege von „Mehr wissen“ (VT.4, Ablauf in vertiefung-lauf.js)
// Werte der Wege an einer Stelle: Hier wird später der Vorrat der Spur vr (vorrat.js) als erste Quelle angeschlossen.
// -> {start, seite, gegner, antworten, verwertung|null, matts:[{...M, fen (Beginn der Folge), zuege (chess.js), ende}] (eigene zuerst), wert} oder null
// wert(fen) -> Zeilen [{cp, pv:[SAN], depth}] wie widerlegung.js lies, oder null (siehe werte)
export function daten(E){const s0=E&&start(E);if(!s0)return null;
 const matts=reihe(E.matts||[],E.seite).map(M=>{const a=spiele(M.ab||'',s0),g=a&&spiele(M.folge,a.fen);return g?.zuege.length?{...M,fen:a.fen,zuege:g.zuege,ende:g.fen}:null}).filter(Boolean);
 return{start:s0,seite:E.seite,gegner:anders(E.seite),antworten:(E.antworten||[]).filter(a=>spiele([a.zug,a.antwort],s0)),verwertung:E.verwertung?.schritte?.length&&spiele(E.verwertung.schritte.map(x=>x.zug),s0)?E.verwertung:null,matts,wert:werte(E)}}
// Werte für das Urteil über einen gespielten Zug (VT.8 a; Quelle `wert` von coachpartie.js urteilKurz). In einer Stellung aus
// moegl die K.URTEIL_ZEILEN besten Züge (so viele Varianten kennt die Stufe dort), in der Stellung nach einem dieser Züge dessen
// Zeile umgedreht; sonst null (dann rechnet der Ablauf im Browser, wenn er kann). Hier wird später auch der Vorrat (vorrat.js) gelesen.
export function werte(E){const V=new Map,N=new Map;
 for(const [k,x] of Object.entries(E?.moegl||{})){const fen=k+' 0 1',L=[];
  for(const [z,cp,f] of x.z||[]){const m=zug1(fen,z);if(!m)continue;const pv=san(f);L.push({cp,pv:[m.san,...pv],depth:x.t});
   if(pv.length&&!N.has(epd(m.after)))N.set(epd(m.after),[{cp:-cp,pv,depth:x.t}])}
  if(L.length)V.set(k,L.sort((a,b)=>b.cp-a.cp).slice(0,K.URTEIL_ZEILEN))}
 return fen=>V.get(epd(fen))||N.get(epd(fen))||null}
// Vorteil erst ab „bequemer“ (K.BEQUEM_CP); darunter heißt der Weg „Wie es weitergeht“
export const vorteil=Vw=>['gewonnen','klar','bequem'].includes(wortVon(Vw?.cp));
// Die Wege, die der Eintrag hergibt, in fester Reihenfolge -> [{id, t}]
export function wege(E){const W=daten(E);if(!W)return[];const o=[];
 if(W.antworten.length)o.push({id:'versuch',t:fuell(FEST.wegVersuch,{gegner:SEITE[W.gegner]})});
 if(W.verwertung)o.push({id:'auskosten',t:vorteil(W.verwertung)?FEST.wegAuskosten:FEST.wegWeiter});
 if(W.matts.length)o.push({id:'fallen',t:FEST.wegFallen});
 if(W.antworten.length)o.push({id:'ausspielen',t:FEST.wegAusspielen});
 return o}
// vt-q1: „Noch etwas stärker: Nc3, um drei Zehntel Bauern.“, sonst null; den Grund sagt satzZug(f1, staerker.zug, staerker.b). Der Abstand in Worten (die
// Stimme spricht keine Ziffern); der Repertoirezug ist höchstens spielbar schlechter, also unter einem halben Bauern. f1 = Stellung vor der Antwort
const ZEHNTEL=['ein','ein','zwei','drei','vier','fünf'];
export function satzStaerker(f1,a){const x=a?.staerker;if(!x||!zug1(f1,x.zug))return null;const z=Math.round(x.d/10);
 return fuell(FEST.staerker,{zug:x.zug,z:ZEHNTEL[z]??String(z)})}
// Satz und Grund zusammen (eine Zeile der Anzeige)
export const staerkerZeile=(f1,a)=>{const t=satzStaerker(f1,a);if(!t)return null;const g=satzZug(f1,a.staerker.zug,a.staerker.b);return t+(g?' '+g:'')}
// VT.8 d: Satz zu einem Fehler aus fehler(): Anteil an der Stellung, dann die Art („Qxb2 ist ungenau.“)
export const satzFehler=(f,seite)=>[satzAnteil({zug:f.zug,anteil:f.anteil},seite),fuell(f.k=='f'?FEST.fehlerF:FEST.fehlerU,{zug:f.zug})].filter(Boolean).join(' ');
export const satzGesucht=z=>fuell(FEST.gesucht,{zug:z});
// Satz am Ende einer Falle oder eines Matts, vom Brett gezählt (aus Sicht des Lernenden)
export const satzMattEnde=(E,M)=>ergebnis(M.ende,E.seite,M.fen).satz;
// Weg nach einer Antwort des Gegners (eigene Antwort, dann die Folge im Wechsel)
export const weg=a=>[a.antwort,...san(a.folge)];
// Gesprochene Sätze der Wege (SAN; texte() übersetzt)
export function laufSaetze(E){const W=daten(E);if(!W)return[];
 const o=[FEST.wahl,FEST.deinZug,FEST.richtig,FEST.geschafft,FEST.nochmal],add=(...t)=>o.push(...t.filter(Boolean)),eigen=new Set;
 if(W.antworten.length){add(FEST.selbstFrage,FEST.ausspielen,FEST.ausspielenFehlt,FEST.tieferVorteil,FEST.tieferZug,FEST.lageGewonnen,FEST.lageKlar,FEST.lageBequem,FEST.lageAusgeglichen);
  for(const a of W.antworten)eigen.add(a.antwort)}
 if(W.verwertung){add(vorteil(W.verwertung)?FEST.selbstAuskosten:FEST.selbstWeiter,fuell(FEST.fehlerEin,{gegner:SEITE[W.gegner]}),fuell(FEST.fehlerKeine,{gegner:SEITE[W.gegner]}));W.verwertung.schritte.forEach((x,i)=>{if(i%2)eigen.add(x.zug)})}
 for(const M of W.matts){add(satzMattEnde(E,M));if(M.seite==E.seite){add(M.art=='matt'?FEST.selbstMatt:FEST.selbstFalle);for(const z of M.zuege)if(z.color==M.seite)add(satzGesucht(z.san))}
  else if(M.abwehr)add(FEST.selbstAbwehr,satzGesucht(M.abwehr),satzZug(M.fen,M.abwehr))}
 for(const z of eigen)add(satzGesucht(z));
 return o}

// ---------- 6c. Eine Ebene tiefer (VT.8 c). Quelle ist der Vorrat der Spur vr (vorrat.js, Paket P als Argument); nur diese
// Funktionen lesen ihn, damit sich die Quelle leicht tauschen lässt. Paket je Eintrag über Seite und erste Züge (wie SYSTEME in
// tools/vorrat.mjs).
export const VORRAT=[['london','w','d4'],['ital','w','e4 e5 Nf3 Nc6'],['caro','b','e4 c6'],['slaw','b','d4 d5 c4']];
export function vorratVon(E){const z=san(E?.zuege).join(' ')+' ';return VORRAT.find(([,s,p])=>E?.seite==s&&z.startsWith(p+' '))?.[0]??null}
// vt-q1: Repertoirezug des Vorrats in einer eigenen Stellung, wenn er bester, gleich gut oder spielbar ist -> Zug des Vorrats
// ({m, k, d, …}) oder null. tools/vertiefung.mjs nimmt ihn als Antwort, damit eine Stellung in der ganzen App eine Hauptantwort hat.
export function repertoire(P,fen){const S=Vr.stellung(P,fen),r=S?.eigen&&S.z.find(z=>z.rep);return r&&'bgs'.includes(r.k)?r:null}
// Vorteil greifbar wie der Schluss der Verwertung (tools/vertiefung.mjs): Matt; oder ab GEWONNEN_CP; oder ab MATERIAL_MIN
// Bauerneinheiten mehr und ab KLAR_CP, und der beste Zug des Gegners (gegen) schlägt nichts. fen: Gegner am Zug, cp aus Sicht des Lernenden.
export function greifbar(fen,cp,seite,gegen=null){const c=new Chess(fen);if(c.isCheckmate())return true;if(cp==null||gegen&&Wl.zug(fen,gegen)?.captured)return false;
 return cp>=K.GEWONNEN_CP||cp>=K.KLAR_CP&&ergebnis(fen,seite).n>=K.MATERIAL_MIN}
// Schluss an einer Stellung nach dem eigenen Zug (volle FEN, Gegner am Zug): 'vorteil', 'zug' (EBENE_BIS_ZUG erreicht) oder null
function schluss(P,fen,cp,seite){const fm=+fen.split(' ')[5]||1,nr=seite=='w'?fm:fm-1;
 return greifbar(fen,cp,seite,Vr.bester(P,fen)?.m)?'vorteil':nr>=K.EBENE_BIS_ZUG?'zug':null}
// fen = volle FEN nach der eigenen Antwort (Gegner am Zug). -> {fen, cp, ende, zweige:[{zug, anteil?, partien?, beste?, antwort,
// grund (Satz oder null), cp, fen, ende}]} oder null, wenn der Vorrat die Stellung nicht kennt. Zweige: Züge des Gegners ab
// ANTEIL_MIN, häufigste zuerst, höchstens EBENE_MAX, dazu immer die beste Verteidigung; die eigene Antwort ist der Zug des Baums
// (Repertoire, sonst der beste). cp aus Sicht des Lernenden nach der Antwort; ende wie schluss (tiefer geht es dann nicht).
export function ebene(P,fen,seite){const S=Vr.stellung(P,fen);if(!S||S.eigen||P.seite!=seite)return null;
 const L=S.z.filter(z=>(z.a||0)>=K.ANTEIL_MIN).sort((a,b)=>b.a-a.a).slice(0,K.EBENE_MAX),b=Vr.bester(P,fen);if(b&&!L.includes(b))L.push(b);
 const zweige=[];
 for(const z of L){const c=new Chess(fen);try{c.move(z.m)}catch{continue}const f1=c.fen(),a=Vr.folgezug(P,f1);if(!a)continue;
  try{c.move(a.m)}catch{continue}const f2=c.fen(),cp=Vr.stellung(P,f2)?.e?.[0]??null;
  zweige.push({zug:z.m,...(z.a?{anteil:z.a}:{}),...(z.n?{partien:z.n}:{}),...(z===b?{beste:true}:{}),antwort:a.m,
   grund:satzZug(f1,a.m,null,Vr.weg(P,f1,a.m,3)[1]),cp,fen:f2,ende:schluss(P,f2,cp,seite)})}
 return zweige.length?{fen,cp:S.e?.[0]??null,ende:schluss(P,fen,S.e?.[0]??null,seite),zweige}:null}
// VT.8 (d): häufige Fehler des Gegners ab der Startstellung des Eintrags, neben der besten Verteidigung (verwertung). Gesucht im
// Baum des Vorrats über die Züge des Gegners ab ANTEIL_MIN und die eigenen Züge des Baums (Repertoire, sonst der beste); ein Fehler
// ist ein Zug der Art 'u' oder 'f' ab ANTEIL_MIN, der in der Folge Material kostet (gewinn = Materialsaldo am Ende minus vor dem
// Fehler, in Bauern; oder Matt, oder Vorteil greifbar); Eröffnungsungenauigkeiten ohne Gewinn auf dem Brett zählen nicht. Gewicht = Produkt der Anteile von der Startstellung bis einschließlich des Fehlers
// (so oft kommt er in Partien aus dieser Stellung vor), ab FEHLER_MIN, höchstens FEHLER_MAX, häufigste zuerst. Fehler im ersten
// Zug, die schon Antworten des Eintrags sind, fehlen: Die zeigt „Was … versuchen kann“.
// Die Folge (eigene Antwort zuerst, Züge des Baums) endet nach dem eigenen Zug, an dem der Vorteil greifbar ist (greifbar), sonst an
// der letzten ruhigen Stelle (der nächste Zug des Gegners schlägt nichts) in höchstens FEHLER_FOLGE_MAX Halbzügen; cp aus Sicht des Lernenden am Ende (Knoten des Vorrats, sonst Wert vor dem Fehler plus
// dessen Abstand). Endet die Folge des Vorrats vor dem Gewinn (keine ruhige Stelle mit Gewinn), gilt der Eintrag E.fehler mit
// demselben Weg und Zug (tools/vertiefung.mjs, Stockfish; der Vorrat bleibt erste Quelle); fehlt auch der, landet der Fehler in
// opt.offen ({ab, fen, zug, k, gewicht, f: Folge des Vorrats}), damit das Werkzeug weiß, was es rechnen muss. Dieselbe Stellung nach
// dem Fehler (Zugumstellung) steht nur einmal da, mit dem häufigeren Weg.
// -> [{ab:[SAN] (von der Startstellung bis vor den Fehler), fen, zug, k, d, anteil, partien?, gewicht,
// folge:[SAN], grund (Satz der eigenen Antwort oder null), cp, ende (volle FEN), greifbar, gewinn, ergebnis, sf? (1 = aus E.fehler)}]
export function fehler(P,E,{offen=null}={}){const s0=start(E);if(!s0||!P||P.seite!=E.seite)return[];
 const o=[],q=[[s0,1,[]]],erst=new Set((E.antworten||[]).map(a=>a.zug)),cpVon=f=>Vr.stellung(P,f)?.e?.[0]??null;
 // Ende und Gewinn einer Folge fo (eigene Antwort zuerst) ab m.after -> {e, erg, plus} oder null ohne Gewinn
 const gewinn=(fen,m,fo)=>{const g=fo.length?spiele(fo,m.after):null;if(!g)return null;const erg=ergebnis(g.fen,E.seite,fen),plus=erg.matt?null:erg.n-ergebnis(fen,E.seite).n;
  return erg.matt==E.seite||plus>0?{e:g.fen,erg,plus}:null};
 while(q.length){const [fen,g,ab]=q.shift();const S=Vr.stellung(P,fen);if(!S||ab.length>=K.VERWERTUNG_MAX)continue;
  if(S.eigen){const a=Vr.folgezug(P,fen),m=a&&zug1(fen,a.m);if(m)q.push([m.after,g,[...ab,m.san]]);continue}
  for(const z of S.z){const w=g*(z.a||0),m=zug1(fen,z.m);if(!m||!(z.a>=K.ANTEIL_MIN)||w<K.FEHLER_MIN)continue;
   if(!'uf'.includes(z.k)){q.push([m.after,w,[...ab,m.san]]);continue}
   if(!ab.length&&erst.has(m.san))continue;
   // Schnitt nur an ruhigen Stellen: nach einem eigenen Zug, und der nächste Zug des Gegners (Folge, sonst bester des Vorrats) schlägt
   // nichts; kennt der Vorrat keinen, darf der Gegner gar nichts schlagen können (sonst stünde ein Gewinn da, den er sofort zurückholt)
   const f=z.f?Vr.folge(z.f):Vr.weg(P,fen,m.san,K.FEHLER_FOLGE_MAX+1);let x=m.after,cp=S.e?.[0]!=null?S.e[0]+z.d:null,n=0,cpN=null,gr=false;
   for(let i=0;i<f.length&&i<K.FEHLER_FOLGE_MAX;i++){const y=zug1(x,f[i]);if(!y)break;x=y.after;cp=cpVon(x)??cp;if(i%2)continue;
    const nx=f[i+1]??Vr.bester(P,x)?.m??null,C=new Chess(x),ruhig=C.isCheckmate()||(nx!=null?!!zug1(x,nx)&&!zug1(x,nx).captured:!C.moves({verbose:true}).some(v=>v.captured));
    if(!ruhig)continue;n=i+1;cpN=cp;if(greifbar(x,cp,E.seite,nx)){gr=true;break}}
   let fo=f.slice(0,n),r=n?gewinn(fen,m,fo):null,sf=false;
   if(!r){const y=(E.fehler||[]).find(y=>y.ab==ab.join(' ')&&y.zug==m.san),fy=san(y?.folge);
    r=y&&Number.isFinite(y.cp)&&fy.length%2?gewinn(fen,m,fy):null;
    if(r){fo=fy;cpN=y.cp;gr=greifbar(r.e,y.cp,E.seite,y.gegen??null);sf=true}
    else{offen?.push({ab:[...ab],fen,zug:m.san,k:z.k,gewicht:w,f});continue}}
   o.push({ab,fen,zug:m.san,k:z.k,d:z.d,anteil:z.a,...(z.n?{partien:z.n}:{}),gewicht:w,folge:fo,grund:satzZug(m.after,fo[0],null,fo[2]??null),
    cp:cpN,ende:r.e,greifbar:gr,gewinn:r.plus,ergebnis:r.erg,...(sf?{sf:1}:{})})}}
 // dieselbe Stellung nach dem Fehler über Zugumstellung nur einmal (der häufigere Weg)
 const nach=new Set;return o.sort((a,b)=>b.gewicht-a.gewicht).filter(f=>{const k=epd(zug1(f.fen,f.zug).after);return!nach.has(k)&&nach.add(k)}).slice(0,K.FEHLER_MAX)}

// ---------- 6a. Namen zeigen (VT.3)
// Eintrag zur benannten Stellung, nur für die Seite des Lernenden (die Sätze sagen „du“): an der Stellung selbst oder einen
// Zug weiter (der Name steht meist nach dem Zug des Gegners, der Eintrag nach der eigenen Antwort). -> [epd, Eintrag] oder null
export function eintragZu(D,fen,seite){const k=epd(fen);
 for(const [s,E] of Object.entries(D?.e||{})){if(E.seite!=seite)continue;if(s==k)return[s,E];const g=spiele(san(E.zuege).slice(0,-1));if(g&&epd(g.fen)==k)return[s,E]}
 return null}
// Karte beim Antippen der Namenszeile. last = der Zug in die Stellung (chess.js, mit before), seite = Seite des Lernenden.
// zeilen: was es ist (durch welchen Zug), wie oft (Anteil des Zugs und Zahl der Partien aus human.json), was der Gegner will und
// wie es objektiv steht (beides nur aus vertiefung.json, bewertet bei bester Verteidigung). Fehlt eine Angabe, fehlt die Zeile.
// -> {name, titel, zeilen:[{art, t (SAN), stumm?}]} oder null (keine benannte Stellung)
// CO.12: absicht = Satz aus absicht.json (Co.absichtSatz, nur wenn du am Zug bist): was der Aufbau des Gegners will, nach Zug und Anteil
export function karte(D,O,H,fen,{last=null,seite=null,absicht=null}={}){const N=zerlege(O?.[schl(fen)]);if(!N)return null;
 const o=[],add=(art,t,x={})=>{if(t)o.push({art,t,...x})};
 const vor=last?.before&&Wl.zug(last.before,last.san)?.after,weg=vor&&epd(vor)==epd(fen);
 if(weg){add('zug',fuell(FEST.karteZug,{seite:SEITE[last.color],zug:last.san}));
  const h=H?.[epd(last.before)]?.[1]?.find(x=>x[0]==last.san),t=h&&anteilText(h[1]);
  add('anteil',h&&h[1]>=0.95?fuell(FEST.fastImmer,{gegner:SEITE[last.color],zug:last.san}):t&&fuell(FEST.anteil,{anteil:t,gegner:SEITE[last.color],zug:last.san}))}
 add('absicht',absicht);
 const n=H?.[epd(fen)]?.[0];add('oft',n?fuell(FEST.karteOft,{n:zahlDe(n)}):null,{stumm:true});
 const E=eintragZu(D,fen,seite)?.[1];
 if(E){add('versuch',satzVersuch(E));add('lage',satzLage(E.antworten?.find(a=>a.beste)?.cp))}
 return{name:satzName(N),titel:nameVoll(N),zeilen:o}}
// Stellungen einer Lektion (Hauptlinie und Nebenlinien ab `at`), für die Namen der Stimme
export function lektionFens(L){const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,o=[];
 for(const P of [{line:L.line,at:0},...[].concat(L.alt||[])]){const c=new Chess;try{for(const x of [...L.line.slice(0,P.at),...P.line].map(M)){c.move(x);o.push(c.fen())}}catch{}}
 return o}
// Namenssätze zu Stellungen (für tools/stimme.mjs: Stellungen der Lektionen und Folgen), ohne Wiederholung
export const namenTexte=(O,fens)=>[...new Set(fens.map(f=>zerlege(O?.[schl(f)])).filter(Boolean).map(satzName))];

// ---------- 7. Prüfung gegen das Brett und die Daten
// Q = {openings, human, traps, lektionen:[{id,title}], folgen:[{id}], person:[RegExp]}; was fehlt, wird nicht geprüft. person: die
// Muster aus warum.js (NAMEN, PERSON), vom Test und vom Werkzeug übergeben, damit die App warum.js nicht mitladen muss. -> [Fehlertext]
export function pruefe(E,schluessel,Q={}){const F=[],f=t=>F.push(t);
 const g0=E&&spiele(E.zuege);if(!g0)return['Weg nicht spielbar'];const s0=g0.fen,ich=E.seite,er=anders(ich);
 if(!'wb'.includes(ich)||ich.length!=1)f('Seite fehlt');
 if(schluessel!=null&&epd(s0)!=schluessel)f('Schlüssel passt nicht zum Weg');
 if(new Chess(s0).turn()!=er)f('In der Stellung ist nicht der Gegner am Zug');
 // Namen
 const N=E.name;
 if(N&&Q.openings){const n=nameVon(Q.openings,E.zuege);
  if(!n)f('Name ohne Eintrag in openings.json');
  else{if(N.eroeffnung!=n.eroeffnung)f('Eröffnung nicht wie openings.json: '+N.eroeffnung);if((N.variante??null)!=(n.variante??null))f('Variante nicht wie openings.json: '+N.variante);if(N.eco&&N.eco!=n.eco)f('ECO falsch')}}
 if(N?.falle){const ok=new Set([...(Q.traps?fallenVon(Q.traps,E.zuege).map(t=>t.name):[]),...(Q.lektionen||[]).filter(L=>E.quellen?.lektionen?.includes(L.id)).map(L=>L.title)]);
  if(!ok.has(N.falle))f('Falle ohne Quelle: '+N.falle)}
 if(N?.motiv){const ok=new Set([...Object.values(THEME).map(x=>x[0]),...(Q.traps?fallenVon(Q.traps,E.zuege).map(t=>t.motiv).filter(Boolean):[])]);if(!ok.has(N.motiv))f('Motiv ohne Quelle: '+N.motiv)}
 for(const id of E.quellen?.lektionen||[])if(Q.lektionen&&!Q.lektionen.some(L=>L.id==id))f('Lektion fehlt: '+id);
 for(const id of E.quellen?.folgen||[])if(Q.folgen&&!Q.folgen.some(x=>x.id==id))f('Folge fehlt: '+id);
 // Versuch
 const v=E.versuch;
 if(v){if(v.t=='falle'){if(!(E.matts||[]).some(M=>M.seite==er&&M.titel==v.titel))f('Versuch nennt eine Falle, die nicht in matts steht')}
  else if(v.t=='zurueck'||v.t=='angriff'){const s=Bg.brett(s0)[v.z];if(!s||s.c!=ich)f('Versuch: auf '+v.z+' steht kein eigener Stein');
   else if(!(E.antworten||[]).some(a=>{const m=Wl.zug(s0,a.zug);return m&&new Chess(m.after).attackers(v.z,er).length>0}))f('Versuch: keine Antwort greift '+v.z+' an')}
  else f('Versuch: unbekannte Art '+v.t)}
 // Antworten
 const A=E.antworten||[],H=Q.human?.[epd(s0)]??null;
 if(A.length>K.ANTWORTEN_MAX)f('Mehr als '+K.ANTWORTEN_MAX+' Antworten');
 if(A.filter(a=>a.beste).length>1)f('Mehr als eine beste Verteidigung');
 if(new Set(A.map(a=>a.zug)).size!=A.length)f('Antwort doppelt');
 if(Q.human&&(H?H[0]:null)!=(E.n??null))f('Zahl der Partien n nicht wie human.json');
 for(const [i,a] of A.entries()){const m=Wl.zug(s0,a.zug);if(!m||m.san!=a.zug){f('Antwort nicht legal: '+a.zug);continue}
  if(i&&(A[i-1].anteil??-1)<(a.anteil??-1))f('Antworten nicht nach Anteil geordnet: '+a.zug);
  if(!(a.anteil>=K.ANTEIL_MIN)&&!a.beste)f('Antwort unter '+K.ANTEIL_MIN*100+' % und nicht die beste: '+a.zug);
  if(Q.human){const h=H?.[1].find(x=>x[0]==a.zug);
   if(!h){if(a.anteil!=null||a.partien!=null)f('Anteil ohne Daten: '+a.zug)}
   else{if(a.anteil!==h[1])f('Anteil nicht wie human.json: '+a.zug);if(a.partien!==Math.round(H[0]*h[1]))f('Zahl der Partien falsch: '+a.zug)}}
  else if((a.anteil==null)!=(a.partien==null))f('Anteil und Partien nur zusammen: '+a.zug);
  const m2=Wl.zug(m.after,a.antwort);if(!m2||m2.san!=a.antwort){f('Eigene Antwort nicht legal: '+a.zug+' '+a.antwort);continue}
  for(const b of a.b||[])if(!pruefeBaustein(m.after,a.antwort,b))f('Grund stimmt nicht: '+a.antwort+' '+JSON.stringify(b));
  if(!spiele(a.folge||'',m2.after))f('Folge nicht spielbar: '+a.zug+' '+a.antwort+' '+a.folge);
  const x=a.staerker;if(x){const m3=Wl.zug(m.after,x.zug);
   if(!m3||m3.san!=x.zug||x.zug==a.antwort)f('Stärkerer Zug nicht legal: '+a.zug+' '+x.zug);
   else{if(!a.rep)f('Stärkerer Zug ohne Repertoirezug: '+a.zug);if(!(x.d>K.STAERKER_CP))f('Stärkerer Zug unter der Schwelle: '+x.zug+' '+x.d);
    for(const b of x.b||[])if(!pruefeBaustein(m.after,x.zug,b))f('Grund stimmt nicht: '+x.zug+' '+JSON.stringify(b))}}}
 // Verwertung
 const Vw=E.verwertung;
 if(Vw){const S=Vw.schritte||[];if(!S.length)f('Verwertung ohne Schritte');if(S.length>K.VERWERTUNG_MAX)f('Verwertung länger als '+K.VERWERTUNG_MAX+' Halbzüge');
  const beste=A.find(a=>a.beste);if(beste&&S.length&&S[0].zug!=beste.zug)f('Verwertung beginnt nicht mit der besten Verteidigung');
  let fen=s0;for(const x of S){const m=Wl.zug(fen,x.zug);if(!m||m.san!=x.zug){f('Schritt nicht legal: '+x.zug);break}
   for(const b of x.b||[])if(!pruefeBaustein(fen,x.zug,b))f('Grund stimmt nicht: '+x.zug+' '+JSON.stringify(b));fen=m.after}}
 // Fallen und Matts
 for(const M of E.matts||[]){if(!'wb'.includes(M.seite)||!['matt','falle'].includes(M.art)){f('Matt/Falle: Seite oder Art fehlt');continue}
  const a=spiele(M.ab||'',s0),g=a&&spiele(M.folge,a.fen);if(!g||!g.zuege.length){f('Folge nicht spielbar: '+M.titel);continue}
  if(M.art=='matt'){const c=new Chess(g.fen);if(!c.isCheckmate()||c.turn()==M.seite)f('Endet nicht im Matt durch '+SEITE[M.seite]+': '+M.titel);
   if(g.zuege.filter(z=>z.color==M.seite).length>K.MATT_ZUEGE)f('Matt in mehr als '+K.MATT_ZUEGE+' Zügen: '+M.titel)}
  else if(g.zuege.at(-1).color!=M.seite)f('Falle endet nicht mit dem Zug von '+SEITE[M.seite]+': '+M.titel);
  if(M.abwehr!=null){const x=Wl.zug(a.fen,M.abwehr);if(M.seite==E.seite||!x||x.san!=M.abwehr||x.color!=E.seite||x.san==g.zuege[0].san)f('Abwehr passt nicht: '+M.titel+' '+M.abwehr)}}
 // Fehler des Gegners (zweite Quelle für fehler): Weg und Fehler legal, Folge ab der eigenen Antwort endet mit dem eigenen Zug an
 // einer ruhigen Stelle (gegen schlägt nichts, sonst Matt) mit Gewinn; die eigene Antwort ist die des Vorrats, wenn er sie kennt
 for(const x of E.fehler||[]){const a=spiele(x.ab||'',s0),m=a&&Wl.zug(a.fen,x.zug),w=(x.ab?x.ab+' ':'')+x.zug;
  if(!m||m.san!=x.zug||m.color!=er){f('Fehler nicht legal: '+w);continue}
  const g=spiele(x.folge,m.after);if(!g||g.zuege.length%2==0||g.zuege.length>K.FEHLER_FOLGE_MAX){f('Folge des Fehlers nicht spielbar oder endet nicht mit dem eigenen Zug: '+w);continue}
  const C=new Chess(g.fen),y=x.gegen!=null&&Wl.zug(g.fen,x.gegen);
  if(x.gegen!=null?!y||y.san!=x.gegen||y.captured:!C.isCheckmate())f('Fehler endet nicht an einer ruhigen Stelle: '+w);
  const erg=ergebnis(g.fen,ich,a.fen);if(!(erg.matt==ich||!erg.matt&&erg.n-ergebnis(a.fen,ich).n>0))f('Fehler ohne Gewinn: '+w);
  if(!Number.isFinite(x.cp))f('Fehler ohne Bewertung: '+w);
  const fz=Q.vorrat&&Vr.folgezug(Q.vorrat,m.after);if(fz&&fz.m!=g.zuege[0].san)f('Antwort auf den Fehler nicht wie der Vorrat: '+w)}
 // Sätze: keine Person (ausgenommen der Name der Eröffnung selbst), keine offenen Platzhalter, kein Wort über der Rechnung
 const frei=[N?.eroeffnung,N?.variante,N?.falle].filter(Boolean);
 for(const x of saetze(E)){let t=x.t;for(const n of frei)t=t.split(n).join('');
  if((Q.person||[]).some(r=>r.test(t)))f('Satz nennt eine Person: '+x.t);if(/\{\w+\}/.test(x.t))f('Platzhalter offen: '+x.t);
  if(/gewonnen/.test(x.t)&&x.art!='lage')f('„gewonnen“ außerhalb der Lage: '+x.t)}
 for(const c of [...A.map(a=>a.cp),Vw?.cp])if(c!=null&&!Number.isFinite(c))f('Bewertung keine Zahl');
 return F}
