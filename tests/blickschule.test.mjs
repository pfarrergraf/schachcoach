import test from 'node:test';import assert from 'node:assert/strict';
import {K,KLASSEN,SCHRITTE,NICHTS,veraendert,droht,kann,kontrolle,klasse,aufgabe,werte,fehlerSchritt,zug,freiFen,band,merkmale,ausgleich} from '../blickschule.js';

// 30 Stellungen, jede Erwartung von Hand am Brett bestimmt (nicht vom Modul abgeschrieben).
// fen = Stellung vor dem Gegnerzug, zug = sein Zug. Geprüft wird `felder` (Antwort auf Schritt 1) und jedes weitere
// angegebene Feld. liste = Schachs und Schlagzüge des Lernenden danach (SAN, sortiert).
const F=[
 {n:'Bauer greift an (Skandinavisch)',fen:'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',zug:'d5',felder:['e4'],greift:['e4'],offen:[],mir_offen:['d5'],liste:['Bb5+','exd5']},
 {n:'Abzugsangriff durch Schlagzug',fen:'4r1k1/5ppp/8/4b3/8/8/PP3PPP/4Q1K1 b - - 0 1',zug:'Bxb2',felder:['e1'],greift:[],offen:[{von:'e8',auf:'e1'}],
  deckt_nicht:[],ungedeckt:[],mir_offen:['e8'],geschlagen:{figur:'p',feld:'b2'}},   // Lb2 deckt g7 weiter über die lange Diagonale
 {n:'Fesselung an den König',fen:'rnbqkb1r/pppp1ppp/4pn2/8/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 3',zug:'Bb4',felder:['c3'],greift:['c3'],
  fesselt:[{von:'b4',auf:'c3',hinter:'e1'}],deckt_nicht:['g7'],ungedeckt:['g7'],mir_offen:[],schach:false},
 {n:'en passant durch den Gegner',fen:'rnbqkbnr/pppp1ppp/8/8/3Pp3/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 3',zug:'exd3',felder:['c2','e2'],greift:['c2','e2'],
  ep:true,geschlagen:{figur:'p',feld:'d4'},mir_offen:['d3'],liste:['cxd3','exd3','Qxd3']},
 {n:'Umwandlung in eine Dame fesselt den Turm',fen:'8/8/8/8/8/6k1/1p6/3RK3 b - - 0 1',zug:'b1=Q',felder:['d1'],greift:['d1'],
  fesselt:[{von:'b1',auf:'d1',hinter:'e1'}],umwandlung:'q',mir_offen:['b1'],liste:['Rxb1']},
 {n:'Unterverwandlung mit Schach und Gabel',fen:'8/8/8/8/8/3Q4/4p1K1/k7 b - - 0 1',zug:'e1=N+',felder:['d3','g2'],greift:['d3','g2'],schach:true,umwandlung:'n',mir_offen:[]},
 {n:'kurze Rochade, Turm greift an',fen:'r3k2r/ppp3pp/8/8/8/8/PPP2NPP/R3K2R b KQkq - 0 1',zug:'O-O',felder:['f2'],greift:['f2'],rochade:'kurz',ungedeckt:[],mir_offen:[]},
 {n:'lange Rochade lässt a7 und f7 ungedeckt',fen:'r3kbnr/ppp2ppp/8/8/3B4/8/PPP2PPP/R3K1NR b KQkq - 0 1',zug:'O-O-O',felder:['a7','d4'],greift:['d4'],
  rochade:'lang',ungedeckt:['a7','f7'],mir_offen:[]},
 {n:'Schlagzug, zurückschlagen möglich',fen:'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R b KQkq - 3 3',zug:'Nxe4',felder:['c3','d2','f2'],greift:['c3','d2','f2'],
  geschlagen:{figur:'p',feld:'e4'},deckt_nicht:['d7','h7'],ungedeckt:[],mir_offen:['e4'],liste:['Nxe4','Nxe5']},
 {n:'ruhiger Zug ohne Veränderung',fen:'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',zug:'a6',felder:[],greift:[],offen:[],deckt_nicht:[],ungedeckt:[],fesselt:[],mir_offen:['a6']},   // Lf1 sieht a6
 {n:'Springergabel, e5 wird ungedeckt',fen:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPPQPPP/RNB1KB1R b KQkq - 3 3',zug:'Nd4',felder:['c2','e2','e5','f3'],
  greift:['c2','e2','f3'],deckt_nicht:['a7','d8','e5'],ungedeckt:['e5'],mir_offen:['d4']},
 {n:'Fesselung an die Dame',fen:'rnbqkbnr/ppp2ppp/3p4/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq - 0 3',zug:'Bg4',felder:['f3'],greift:['f3'],
  fesselt:[{von:'g4',auf:'f3',hinter:'d1'}],ungedeckt:['b7'],mir_offen:[]},
 {n:'Springer greift an (Schwarz übt)',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',zug:'Nf3',felder:['e5'],greift:['e5'],mir_offen:[]},
 {n:'Dame greift drei Figuren an und fesselt zwei',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',zug:'Qh5',felder:['e5','f7','h7'],
  greift:['e5','f7','h7'],fesselt:[{von:'h5',auf:'f7',hinter:'e8'},{von:'h5',auf:'h7',hinter:'h8'}],deckt_nicht:['c1','c2','d2'],ungedeckt:['c1','c2'],mir_offen:[]},
 {n:'Abzugsschach, der Springer greift den Turm an',fen:'4k3/1r6/8/8/4N3/8/8/4R1K1 w - - 0 1',zug:'Nc5+',felder:['b7','e8'],greift:['b7'],
  offen:[{von:'e1',auf:'e8'}],schach:true,deckt_nicht:[],mir_offen:[]},
 {n:'Schlag mit Schach',fen:'r1bqkbnr/ppp2ppp/2np4/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',zug:'Bxf7+',felder:['e8','g8'],greift:['e8','g8'],
  geschlagen:{figur:'p',feld:'f7'},schach:true,deckt_nicht:[],mir_offen:['f7'],liste:['Kxf7']},
 {n:'Dame zieht weg, der Läufer hängt',fen:'rn2kbnr/pppqpppp/8/8/6b1/2N2N1P/PPPP1PP1/R1BQKB1R b KQkq - 0 5',zug:'Qd6',felder:['g4'],greift:[],
  deckt_nicht:['g4'],ungedeckt:['g4'],mir_offen:[],liste:['Bb5+','hxg4']},
 {n:'Matt droht auf f7 (Schwarz übt)',fen:'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3',zug:'Qh5',felder:['e5','f7','h7'],greift:['e5','f7','h7'],
  fesselt:[{von:'h5',auf:'f7',hinter:'e8'},{von:'h5',auf:'h7',hinter:'h8'}],ungedeckt:['c1','c2'],mir_offen:[]},
 {n:'Schach durch einen Bauern',fen:'8/8/6p1/8/5K2/8/8/4k3 b - - 0 1',zug:'g5+',felder:['f4'],greift:['f4'],schach:true,mir_offen:['g5'],liste:['Kxg5']},
 {n:'Läufer schlägt den Springer und fesselt g2',fen:'rn1qkbnr/ppp2ppp/3p4/4p3/3PP1b1/5N2/PPP2PPP/RNBQKB1R b KQkq - 1 4',zug:'Bxf3',felder:['d1','e4','g2'],
  greift:['d1','e4','g2'],geschlagen:{figur:'n',feld:'f3'},fesselt:[{von:'f3',auf:'g2',hinter:'h1'}],deckt_nicht:[],mir_offen:['f3'],liste:['Bb5+','Qxf3','dxe5','gxf3']},
 {n:'Bauerngabel',fen:'rnbqkbnr/pppp1ppp/4p3/8/3B1N2/4P3/PPP2PPP/RN1QKB1R b KQkq - 0 1',zug:'e5',felder:['d4','f4'],greift:['d4','f4'],offen:[],mir_offen:['e5']},
 {n:'Doppelschritt, en passant für mich',fen:'rnbqkbnr/pppppppp/8/4P3/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2',zug:'d5',felder:[],greift:[],offen:[],mir_offen:[],liste:['Bb5+','exd6']},
 {n:'lange Rochade, Turm greift an (Schwarz übt)',fen:'r1bqkb1r/ppp2ppp/2n5/3n4/8/2N5/PPP2PPP/R3KBNR w KQkq - 0 8',zug:'O-O-O',felder:['d5'],greift:['d5'],
  rochade:'lang',ungedeckt:['f2'],mir_offen:[]},
 {n:'Abtausch mit Schach',fen:'rnbqk2r/pppp1ppp/4pn2/8/1bPP4/P1N5/1P2PPPP/R1BQKBNR b KQkq - 0 4',zug:'Bxc3+',felder:['b2','d4','e1'],greift:['b2','d4','e1'],
  schach:true,geschlagen:{figur:'n',feld:'c3'},deckt_nicht:[],mir_offen:['c3'],liste:['bxc3']},
 {n:'König greift einen Bauern an',fen:'4k3/8/3P4/8/8/8/8/4K3 b - - 0 1',zug:'Kd7',felder:['d6'],greift:['d6'],mir_offen:[]},
 {n:'Schwächender Bauernzug',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',zug:'f6',felder:[],greift:[],offen:[],mir_offen:[],liste:['Nxe5']},
 {n:'Abzug mit Schach: Läufer greift die Dame an',fen:'4k3/1b6/8/8/4n3/8/6Q1/3K4 b - - 0 1',zug:'Nc3+',felder:['d1','g2'],greift:['d1'],offen:[{von:'b7',auf:'g2'}],
  schach:true,mir_offen:['b7'],liste:[]},
 {n:'Fesselung an den König (Schwarz übt)',fen:'r1bqkbnr/ppp2ppp/2np4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3',zug:'Bb5',felder:['c6'],greift:['c6'],
  fesselt:[{von:'b5',auf:'c6',hinter:'e8'}],deckt_nicht:['g2'],ungedeckt:['g2'],mir_offen:[]},
 {n:'Springer ins Zentrum, e4 wird ungedeckt (Schwarz übt)',fen:'rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/2N5/PPPP1PPP/R1BQK1NR w KQkq - 4 3',zug:'Nd5',felder:['c7','e4','f6'],
  greift:['c7','f6'],deckt_nicht:['a2','d1','e4'],ungedeckt:['e4'],mir_offen:['d5'],liste:['Nxd5','Nxe4']},
 {n:'Zurückschlagen ohne neue Angriffe (Schwarz übt)',fen:'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',zug:'exd5',felder:[],greift:[],offen:[],
  geschlagen:{figur:'p',feld:'d5'},deckt_nicht:[],mir_offen:['d5'],liste:['Qxd5']}];

const FELD=['greift','offen','deckt_nicht','ungedeckt','fesselt','mir_offen'],ZUG=['schach','ep','rochade','umwandlung','geschlagen'];
const sortF=a=>[...a].sort((x,y)=>JSON.stringify(x).localeCompare(JSON.stringify(y)));

test('30 von Hand geprüfte Stellungen: Schritt 1 und die Schachs und Schlagzüge aus Schritt 3',()=>{
 assert.equal(F.length,30);
 const art=new Set(F.flatMap(f=>[f.offen?.length&&'abzug',f.fesselt?.length&&'fesselung',f.ep&&'ep',f.umwandlung&&'umwandlung',f.rochade,f.schach&&'schach',f.geschlagen&&'schlag',!f.felder.length&&'nichts'].filter(Boolean)));
 for(const a of ['abzug','fesselung','ep','umwandlung','kurz','lang','schach','schlag','nichts'])assert.ok(art.has(a),a);
 for(const f of F){const s=veraendert(f.fen,f.zug);
  assert.deepEqual(s.felder,[...f.felder].sort(),f.n+': felder');
  for(const k of FELD)if(k in f)assert.deepEqual(sortF(s[k]),sortF(f[k]),f.n+': '+k);
  for(const k of ZUG)if(k in f)assert.deepEqual(s.zug[k],f[k],f.n+': '+k);
  // jedes Feld zum Antippen trägt eine Figur des Lernenden oder eine ungedeckte des Gegners
  for(const q of s.felder)assert.ok(s.greift.includes(q)||s.offen.some(o=>o.auf==q)||s.ungedeckt.includes(q),f.n+': '+q);
  if(f.liste)assert.deepEqual(kann(s.fen,{z:{}}).liste.map(m=>m.san).sort(),[...f.liste].sort(),f.n+': liste')}});

// Werte aus Stockfish (Tiefe 18), von Hand übernommen und gekürzt. Sicht des Lernenden.
const W18={t:18,e:27,fz:27+9990,dz:['h5f7','c4f7'],z:{g7g6:[27,'h5f3'],d8e7:[3,'b1c3'],d8f6:[-14,'b1c3'],g8h6:[-23,'b1c3'],d7d5:[-177,'c4d5'],a7a6:[-9990,'h5f7'],g8f6:[-9990,'h5f7']}};
const W9={t:18,e:393,fz:393+209,dz:['e4c3'],z:{c3e4:[393,'d7d5'],f3e5:[3,'d8e7'],d1e2:[-1,'e4c3'],f1c4:[-69,'e4c3'],d2d4:[-126,'e4c3'],a2a3:[-188,'e4c3']}};
const W26={t:18,e:226,fz:171,dz:['d7d5'],z:{f3e5:[226,'d8e7'],f1c4:[183,'b8c6'],d2d4:[179,'d7d5'],b1c3:[134,'b8c6']}};
const A=(i,w)=>aufgabe({id:'t'+i,fen:F[i].fen,zug:F[i].zug},w);

test('Schritt 1: Wertung als Mengenvergleich, Zusatzfelder aus `auch` sind erlaubt',()=>{
 const a=A(10,{fz:0,dz:[],z:{}});   // Springergabel: c2, e2, e5, f3
 assert.deepEqual(werte(a,1,['f3','e2','c2','e5']),{richtig:true,teil:false,treffer:['c2','e2','e5','f3'],fehlt:[],falsch:[]});
 const t=werte(a,1,['e2','f3']);assert.equal(t.richtig,false);assert.equal(t.teil,true);assert.deepEqual(t.fehlt,['c2','e5']);
 assert.ok(a.schritte[1].auch.includes('d4'));assert.equal(werte(a,1,['c2','e2','e5','f3','d4']).richtig,true);   // der Springer selbst: angegriffen, darf genannt werden
 const x=werte(a,1,['c2','e2','e5','f3','h2']);assert.equal(x.richtig,false);assert.deepEqual(x.falsch,['h2']);
 assert.equal(werte(a,1,[]).teil,false);
 const r=A(9,{fz:0,dz:[],z:{}});assert.equal(werte(r,1,[]).richtig,true);assert.equal(werte(r,1,['e4']).richtig,false)});

test('Schritt 2: Drohung aus den Werten, „nichts droht“ ist eine eigene Antwort; im Schach droht das Schlagen des Königs',()=>{
 const a=A(17,W18);assert.equal(a.ich,'b');assert.deepEqual(a.schritte[2],{droht:true,schach:false,kosten:W18.fz,zuege:['h5f7','c4f7']});
 for(const r of ['h5f7','Qxf7#','Bxf7+',{from:'c4',to:'f7'}])assert.equal(werte(a,2,r).richtig,true,JSON.stringify(r));
 for(const r of [NICHTS,'d2d4','Qxe5+'])assert.equal(werte(a,2,r).richtig,false,r);
 // ruhig: nichts droht
 const q=A(9,{fz:20,dz:[],z:{}});assert.equal(q.schritte[2].droht,false);assert.equal(werte(q,2,NICHTS).richtig,true);assert.equal(werte(q,2,'g8f6').richtig,false);
 // Grenze: DROHT_CP gehört zur Drohung
 assert.equal(droht(q.fen,{fz:K.DROHT_CP,dz:['b8c6']}).droht,true);assert.equal(droht(q.fen,{fz:K.DROHT_CP-1,dz:['b8c6']}).droht,false);
 // Schach: der Bauer g5 schlägt sonst den König
 const s=A(18,{fz:null,dz:[],z:{}});assert.deepEqual(s.schritte[2],{droht:true,schach:true,kosten:null,zuege:['g5f4']});
 for(const r of ['schach','g5f4'])assert.equal(werte(s,2,r).richtig,true,r);assert.equal(werte(s,2,NICHTS).richtig,false);
 assert.deepEqual(A(26,{fz:null,dz:[],z:{}}).schritte[2].zuege,['c3d1'])});

test('Schritt 3: Chance nur, wenn der beste Zug klar vorn liegt und Schach, Schlagzug oder Drohung ist',()=>{
 const a=A(8,W9);assert.deepEqual(a.schritte[3].chance,{san:'Nxe4',uci:'c3e4',art:'schlag'});
 assert.equal(werte(a,3,'Nxe4').richtig,true);assert.equal(werte(a,3,'c3e4').richtig,true);
 assert.equal(werte(a,3,NICHTS).richtig,false);assert.equal(werte(a,3,'Nxe5').richtig,false);
 // ohne Chance: „nichts“ oder ein Zug bis OK_CP Verlust
 const b=A(25,W26);assert.equal(b.schritte[3].chance,null);
 assert.equal(werte(b,3,NICHTS).richtig,true);assert.equal(werte(b,3,'Nxe5').richtig,true);assert.equal(werte(b,3,'Nc3').richtig,false);
 assert.equal(werte(b,3,'Qh5'),null);   // kein legaler Zug
 // stille Drohung zählt nur mit Kennzeichen st
 const w={fz:0,dz:[],z:{a2a3:[300,'a7a6'],h2h3:[50,'a7a6']}};assert.equal(kann(b.fen,w).chance,null);assert.equal(kann(b.fen,{...w,st:150}).chance.art,'drohung');assert.equal(kann(b.fen,{...w,st:149}).chance,null);
 assert.equal(kann(b.fen,{fz:0,dz:[],z:{f3e5:[300,'d8e7'],h2h3:[101,'a7a6']}}).chance,null)});   // 199 cp Abstand reicht nicht

test('Schritt 4: Verlust des gewählten Zugs, die Widerlegung ist die Antwort',()=>{
 const a=A(17,W18);
 assert.deepEqual(kontrolle(a.fen,W18,'Nf6'),{san:'Nf6',uci:'g8f6',verlust:10017,fehler:true,antwort:{san:'Qxf7#',uci:'h5f7'},antworten:[{san:'Qxf7#',uci:'h5f7'}]});
 assert.deepEqual(kontrolle(a.fen,W18,'g6'),{san:'g6',uci:'g7g6',verlust:0,fehler:false,antwort:null,antworten:[]});
 assert.equal(werte(a,4,{zug:'Nf6',antwort:'Qxf7#'}).richtig,true);assert.equal(werte(a,4,{zug:'g8f6',antwort:'h5f7'}).richtig,true);
 assert.equal(werte(a,4,{zug:'Nf6',antwort:NICHTS}).richtig,false);assert.equal(werte(a,4,{zug:'Nf6',antwort:'Bxf7+'}).richtig,false);
 assert.equal(werte(a,4,{zug:'g6',antwort:NICHTS}).richtig,true);assert.equal(werte(a,4,{zug:'g6',antwort:'Qf3'}).richtig,false);
 assert.deepEqual(kontrolle(a.fen,W18,'d5'),{san:'d5',uci:'d7d5',verlust:204,fehler:true,antwort:{san:'Bxd5',uci:'c4d5'},antworten:[{san:'Bxd5',uci:'c4d5'}]});   // 27-(-177): ab FEHLER_CP ein Fehler
 assert.equal(werte(a,4,{zug:'h6',antwort:NICHTS}),null);   // ohne Wert nicht wertbar
 // weitere gleich gute Widerlegungen zählen auch; die erste bleibt die gezeigte
 const W2={...W18,z:{...W18.z,d7d5:[-177,'c4d5','e4d5']}};
 assert.deepEqual(kontrolle(a.fen,W2,'d5').antworten,[{san:'Bxd5',uci:'c4d5'},{san:'exd5',uci:'e4d5'}]);assert.equal(kontrolle(a.fen,W2,'d5').antwort.san,'Bxd5');
 assert.equal(werte({...a,wert:W2},4,{zug:'d5',antwort:'exd5'}).richtig,true);assert.equal(werte({...a,wert:W2},4,{zug:'d5',antwort:'Bxd5'}).richtig,true);
 assert.equal(werte({...a,wert:W2},4,{zug:'d5',antwort:'Qf3'}).richtig,false);
 assert.equal(kontrolle(a.fen,W18,'Kd7'),null)});

test('Form F: welcher Schritt hätte den Fehler gefunden',()=>{
 const a=A(17,W18);assert.equal(fehlerSchritt(a,'Nf6'),1);   // Qxf7#: die gezogene Dame schlägt auf einem neu angegriffenen Feld
 assert.equal(fehlerSchritt(a,'g6'),null);
 const b=A(8,W9);assert.equal(fehlerSchritt(b,'Qe2'),3);assert.equal(fehlerSchritt(b,'Nxe4'),null);assert.equal(fehlerSchritt(a,'d5'),4);
 // Drohung, die nicht aus der gezogenen Figur kommt: Schritt 2; Fehler ohne Drohung: Schritt 4
 const c=A(9,{fz:400,dz:['b7b5'],e:0,z:{a2a3:[0,'b8c6'],h2h3:[-400,'b7b5'],g1f3:[-300,'g8f6']}});
 assert.equal(fehlerSchritt(c,'h3'),2);assert.equal(fehlerSchritt(c,'Nf3'),4);assert.equal(fehlerSchritt(c,'a3'),null)});

test('Klassen aus den Werten nach Abschnitt 13.1',()=>{
 const f=veraendert(F[9].fen,F[9].zug).fen,z=(...v)=>Object.fromEntries(['a2a3','b2b3','c2c3','d2d3'].slice(0,v.length).map((u,i)=>[u,[v[i],'a7a6']]));
 assert.deepEqual(KLASSEN,['drohung','chance','ruhig']);
 assert.equal(klasse(f,{fz:200,z:z(20,10,-130)}),'drohung');
 assert.equal(klasse(f,{fz:199,z:z(20,10,-130)}),null);
 assert.equal(klasse(f,{fz:300,z:z(20,10,-129)}),null);    // drittbester nur 149 schlechter
 assert.equal(klasse(f,{fz:300,z:z(160,10,-130)}),null);   // nicht offen
 assert.equal(klasse(f,{fz:79,z:z(30,0,-20)}),'ruhig');
 assert.equal(klasse(f,{fz:79,z:z(30,0,-21)}),null);       // Band 51
 assert.equal(klasse(f,{fz:80,z:z(30,0,-20)}),null);
 assert.equal(klasse(f,{fz:79,z:z(200,30,-20)}),null);     // nicht offen; keine Chance (Abstand 170, a3 ist still)
 const g=veraendert(F[8].fen,F[8].zug).fen;assert.equal(klasse(g,{fz:50,z:{c3e4:[400,'d7d5'],f3e5:[200,'d8e7'],a2a3:[0,'a7a6']}}),'chance');
 assert.equal(klasse(g,{fz:50,z:{c3e4:[400,'d7d5'],f3e5:[201,'d8e7'],a2a3:[0,'a7a6']}}),null);
 // chance: Passen gegen den zweitbesten Zug gemessen (Freizug minus Abstand) unter 80, zweitbester Zug über -150
 const c=(fz,e0,e1)=>klasse(g,{fz,z:{c3e4:[e0,'d7d5'],f3e5:[e1,'d8e7'],a2a3:[e1-200,'a7a6']}});
 assert.equal(c(479,400,0),'chance');assert.equal(c(480,400,0),null);        // nicht offen, also auch nicht drohung
 assert.equal(c(300,100,-140),'chance');                       // Freizug 300 kostet (wäre drohung), droht aber nur 60
 assert.equal(c(250,100,-149),'chance');assert.equal(c(250,100,-150),'drohung');   // ohne die Chance verloren: Drohung
 assert.equal(c(328,100,-149),'chance');assert.equal(c(329,100,-149),'drohung');   // gegen den zweitbesten 79 bzw. 80
 const C=(fz,e1)=>aufgabe({...F[8],k:'chance'},{fz,dz:['d7d5'],e:400,z:{c3e4:[400,'d7d5'],f3e5:[e1,'d8e7'],a2a3:[e1-200,'a7a6']}}).schritte[2];
 assert.equal(C(450,0).droht,false);assert.deepEqual(C(450,0).zuege,[]);   // Schritt 2 der Klasse chance: es droht nichts
 assert.equal(aufgabe({...F[8],k:'drohung'},{fz:450,dz:['d7d5'],e:400,z:{c3e4:[400,'d7d5']}}).schritte[2].droht,true)});

test('Züge in SAN, UCI und als Objekt; Freizug-Stellung; Konstanten',()=>{
 const f=F[0].fen;assert.equal(zug(f,'d5').san,'d5');assert.equal(zug(f,'d7d5').san,'d5');assert.equal(zug(f,{from:'d7',to:'d5'}).san,'d5');
 assert.equal(zug(f,'d4'),null);assert.equal(zug(f,NICHTS),null);
 assert.equal(zug('8/1P6/8/8/8/8/8/k1K5 w - - 0 1','b7b8n').san,'b8=N');
 assert.equal(freiFen('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2'),'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2');
 assert.deepEqual(SCHRITTE.map(s=>s.id),['veraendert','droht','kann','kontrolle']);
 for(const [k,v] of Object.entries(K))assert.ok(Number.isFinite(v)&&v>0,k);
 assert.ok(K.RUHIG_FREI<K.DROHT_CP&&K.DROHT_CP<=K.DROHUNG_FREI,'Schritt 2 trennt die Klassen');
 assert.equal(K.TIEFE,20)});

test('Bänder und Ausgleich der Klassen',()=>{
 assert.equal(band('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'),1);
 assert.equal(band('8/1P6/8/8/8/8/8/k1K5 w - - 0 1'),3);
 assert.equal(band('r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1'),2);   // 18 Steine
 const s='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
 assert.deepEqual(merkmale({fen:s,zug:'e4'}),{schlag:false,schach:false,band:1});
 assert.deepEqual(merkmale({fen:'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',zug:'exd5'}),{schlag:true,schach:false,band:1});
 const L=[{k:'drohung',fen:s,zug:'e4'},{k:'chance',fen:s,zug:'e4'},{k:'ruhig',fen:s,zug:'e4'},{k:'ruhig',fen:'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',zug:'exd5'}];
 const g=ausgleich(L);assert.equal(g.anteile.ruhig.schlag,50);assert.equal(g.abstand.schlag,50);assert.equal(g.abstand.b1,0)});
