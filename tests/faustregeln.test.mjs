// FR.1 Faustregeln mit Bedingungen (faustregeln.js): Katalog, Erkennung der Absicht, Prüfung je Regel, Abwicklung, Anwendung
// und der Pflichtfall aus PLAN 16; FR.2 die Beispielstellungen je Regel. Werte aus tools/faustregeln.mjs --anwendung. Keine Engine.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import * as F from '../faustregeln.js';import {ENDSPIELE} from '../endspiele.js';import {LESSONS} from '../lessons.js';
import {SCHRITTE} from '../blickschule.js';import {Chess} from '../chess.js';import {anwendungRechne,ANW_FAELLE,BEISPIELE} from '../tools/faustregeln.mjs';

const D=JSON.parse(fs.readFileSync(new URL('../faustregeln-wert.json',import.meta.url),'utf8')).anwendung;
const ids=fen=>(z=>F.erkenne(fen,z).map(r=>r.id));
const PLATZ=/\{\w+\}/;

test('Katalog: zwölf Regeln, vollständig, jede genau einmal erkannt, Verweise zeigen auf Übungen oder Lektionen',()=>{
 assert.equal(F.KATALOG.length,12);
 const alle=F.KATALOG.map(r=>r.id);assert.equal(new Set(alle).size,12);
 assert.deepEqual([...F.ZUG_REGELN,...F.END_REGELN].sort(),[...alle].sort());
 const ende=new Set(ENDSPIELE.map(e=>e.id)),lek=new Set(LESSONS.map(l=>l.id));
 for(const r of F.KATALOG){
  for(const k of ['titel','regel','gilt','nicht','vor'])assert.ok(typeof r[k]=='string'&&r[k].trim().length>3,r.id+' '+k);
  assert.ok(['rat','warnung'].includes(r.art),r.id);assert.ok(['endspiel','zug'].includes(r.pruefung),r.id);
  assert.match(r.regel,/\.$/,r.id);assert.doesNotMatch(r.gilt+r.nicht,/\.$/,r.id);
  if(r.verweis)assert.ok(r.verweis.art=='endspiel'?ende.has(r.verweis.id):r.verweis.art=='lektion'&&lek.has(r.verweis.id),r.id+' '+JSON.stringify(r.verweis));
  for(const t of [r.regel,r.gilt,r.nicht])assert.doesNotMatch(t,/Benjamin|Eigentümer|Pfarrer|deine Partie/,r.id)}
 for(const [k,t] of Object.entries(F.FEST))assert.doesNotMatch(t,/Benjamin|Eigentümer|Pfarrer/,k);
});

test('Erkennung: jede Zug-Regel mit einem Fall, der passt, und einem, der nicht passt',()=>{
 const P='2k4r/1qp2p1p/1p6/8/Q7/1P6/2P4P/2KR4 b - - 0 1';
 assert.equal(ids(P)('Rd8')[0],'figuren-tauschen');assert.deepEqual(F.erkenne(P,'Rd8')[0],{id:'figuren-tauschen',a:'r',n:1,eindeutig:true});
 assert.ok(!ids('2k4r/1qp4p/1p6/8/Q7/1P6/2P4P/2KR4 b - - 0 1')('Rd8').includes('figuren-tauschen'),'ohne Mehrbauer kein Tausch-Gedanke');
 const B='4k3/8/2n5/4p3/3P4/8/8/4K3 w - - 0 1';
 assert.deepEqual(ids(B)('dxe5'),['bauern-tauschen']);assert.deepEqual(ids(B)('Kd2'),[]);
 assert.deepEqual(ids('4k3/8/8/1N2p3/3P4/8/8/4K3 w - - 0 1')('dxe5'),[],'mit Mehrmaterial nicht');
 const Q='r5k1/8/8/8/8/1q6/5PPP/3Q2K1 w - - 0 1';
 assert.deepEqual(ids(Q)('Qd5+'),['dame-offen']);
 assert.deepEqual(ids('r5k1/5ppp/8/8/8/1q6/5PPP/3Q2K1 w - - 0 1')('Qd8+'),['schach'],'König mit Bauern: nur Schach');
 assert.deepEqual(ids('r5k1/5ppp/8/8/8/1q6/5PPP/3Q2K1 w - - 0 1')('Qd2'),[]);
 const S='8/8/8/8/P4k2/8/8/K7 w - - 0 1';
 assert.deepEqual(F.erkenne(S,'a5'),[{id:'quadrat',rolle:'laeufer',z:'a5',eindeutig:true}]);
 assert.deepEqual(F.erkenne('8/8/8/8/P4k2/8/8/K7 b - - 0 1','Ke5'),[{id:'quadrat',rolle:'jaeger',z:'a4',eindeutig:true}]);
 assert.deepEqual(ids('8/8/8/8/P4k2/8/8/K5n1 w - - 0 1')('a5'),[],'mit Figur kein Quadrat');
 const R='rnb1kbnr/pp2pppp/1q6/2pp4/3P1B2/5N2/PPP1PPPP/RN1QKB1R b KQkq - 3 4';
 assert.deepEqual(F.erkenne(R,'Qxb2'),[{id:'bauernraub',n:4,eindeutig:true}]);
 assert.deepEqual(ids(R.replace(/ 4$/,' 20'))('Qxb2'),[],'nach der Eröffnung kein Bauernraub');
 const O='r2qk2r/8/8/8/8/8/8/R2QK2R w KQkq - 0 1';
 assert.deepEqual(ids(O)('O-O'),['rochade']);assert.deepEqual(ids(O)('Kf1'),[]);
 const T='4k3/pp4pp/8/8/8/8/PP4PP/R3K3 w - - 0 1';
 assert.deepEqual(F.erkenne(T,'Rd1'),[{id:'turm-linie',l:'d',offen:true,siebte:false,z:'d1',eindeutig:true}]);assert.deepEqual(ids(T)('Rb1'),[]);
 assert.deepEqual(F.erkenne('4k3/p5pp/8/8/8/8/1R4PP/4K3 w - - 0 1','Rb7')[0].siebte,true);
 const N='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
 assert.deepEqual(ids(N)('Nh3'),['springer-rand']);assert.deepEqual(ids(N)('Nf3'),[]);
 assert.deepEqual(F.erkenne(N,'xx'),[]);
});

test('Endspiel-Regeln und Namen der Endspiele aus dem Material',()=>{
 assert.deepEqual(F.endRegel('4k3/8/4K3/4P3/8/8/8/8 w - - 0 1','w'),{id:'kpk'});assert.equal(F.endRegel('4k3/8/4K3/4P3/8/8/8/8 w - - 0 1','b'),null);
 assert.deepEqual(F.endRegel('1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1','w'),{id:'turm-mehrbauer'});
 assert.equal(F.endRegel('1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1','b'),null,'nur mit dem Mehrbauern');
 assert.deepEqual(F.endRegel('8/8/8/2k1b3/1p1p4/1K6/6B1/8 w - - 0 1','b'),{id:'ungleiche-laeufer',n:2});
 assert.equal(F.endRegel('8/8/8/2k1b3/1p1p4/1K6/5B2/8 w - - 0 1','b'),null,'gleichfarbige Läufer');
 const e=f=>F.endspiel(f).art;
 assert.equal(e('4k3/8/4K3/4P3/8/8/8/8 w - - 0 1'),'kpk');assert.equal(e('4k3/8/4K3/4P3/3p4/8/8/8 w - - 0 1'),'bauern');
 assert.equal(e('1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1'),'turm');assert.equal(e('3k4/1qp5/1p6/8/Q7/1P6/2P4P/2K5 w - - 0 1'),'dame');
 assert.equal(F.endspiel('2k4r/1qp2p1p/1p6/8/Q7/1P6/2P4P/2KR4 b - - 0 1').name,'eine Stellung mit Dame und Turm gegen Dame und Turm');
 assert.equal(e('4k3/8/8/8/8/8/8/4K3 w - - 0 1'),'koenige');
});

test('Ergebnis: KPK exakt, Matt und Patt vom Brett, sonst Schwellen aus K, immer aus Sicht des Lernenden',()=>{
 assert.deepEqual(F.ergebnisVon('4k3/8/4K3/4P3/8/8/8/8 w - - 0 1','w',null),{t:'gewinn',cp:null,quelle:'kpk',grund:'schluesselfelder',endspiel:'schluesselfelder'});
 assert.equal(F.ergebnisVon('4k3/8/4K3/4P3/8/8/8/8 w - - 0 1','b',null).t,'verlust');
 assert.equal(F.ergebnisVon('8/8/8/8/8/p7/k7/2K5 w - - 0 1','b',900).t,'remis','Randbauer: kpk entscheidet, nicht der Wert');
 assert.equal(F.ergebnisVon('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1','w',null).t,'gewinn');
 assert.equal(F.ergebnisVon('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1','w',null).t,'remis');
 const r=(cp,ich='w',zug='w')=>F.ergebnisVon(`3k4/8/8/8/8/8/3R4/3K4 ${zug} - - 0 1`,ich,cp).t;
 assert.equal(r(F.K.GEWINN_CP),'gewinn');assert.equal(r(F.K.GEWINN_CP-1),'remis');assert.equal(r(-F.K.GEWINN_CP),'verlust');
 assert.equal(r(F.K.GEWINN_CP,'b','w'),'verlust','Wert aus Sicht der Seite am Zug, Ergebnis aus Sicht des Lernenden');
 assert.equal(r(null),'offen');
});

// Prüfung je Regel mit erfundenem Ergebnis der Abwicklung (der Rechenweg steht in den Tests zur Abwicklung)
const ab=(ende,ich,t,o={})=>({ich,ende,ergebnis:{t,cp:null,quelle:'rechne'},vor:1,nach:1,...o});
const pr=(regel,a,m,verlust=null)=>F.pruefe({regel,ab:a,m,verlust});
test('Prüfung der Endspiel-Regeln: gilt und gilt nicht mit Grund',()=>{
 const P='3k4/1qp5/1p6/8/Q7/1P6/2P4P/2K5 w - - 0 1';
 assert.deepEqual(pr({id:'figuren-tauschen'},ab(P,'b','remis',{nach:0})),{gilt:false,grund:'vorsprungWeg',v:{}});
 assert.deepEqual(pr({id:'figuren-tauschen'},ab(P,'b','remis')),{gilt:false,grund:'vorsprungReichtNicht',v:{}});
 assert.deepEqual(pr({id:'figuren-tauschen'},ab(P,'b','gewinn')),{gilt:true,grund:'vorsprungBleibt',v:{}});
 assert.equal(pr({id:'figuren-tauschen'},ab(P,'b','offen')).gilt,null);
 const kp=f=>({ich:'w',ende:f,ergebnis:F.ergebnisVon(f,'w',null)});
 assert.deepEqual(pr({id:'kpk'},kp('4k3/8/4K3/4P3/8/8/8/8 b - - 0 1')),{gilt:true,grund:'kpkGewinn',v:{}});
 assert.deepEqual(pr({id:'kpk'},kp('4k3/8/8/4K3/4P3/8/8/8 b - - 0 1')),{gilt:false,grund:'kpkOpposition',v:{}});
 const L='1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',Ph='4k3/7R/8/3KP3/8/r7/8/8 b - - 0 1';
 assert.deepEqual(pr({id:'turm-mehrbauer'},ab(L,'w','gewinn')),{gilt:true,grund:'lucena',v:{}});
 assert.deepEqual(pr({id:'turm-mehrbauer'},ab(Ph,'w','remis')),{gilt:false,grund:'philidor',v:{}});
 assert.deepEqual(pr({id:'turm-mehrbauer'},ab(L,'w','remis')),{gilt:false,grund:'turmAbgeschnittenRemis',v:{}});
 const U='8/8/8/2k1b3/1p1p4/1K6/6B1/8 w - - 0 1';
 assert.deepEqual(pr({id:'ungleiche-laeufer'},ab(U,'b','remis')),{gilt:true,grund:'laeuferHaelt',v:{}});
 assert.deepEqual(pr({id:'ungleiche-laeufer'},ab(U,'b','gewinn')),{gilt:false,grund:'laeuferGewinnt',v:{}});
 assert.deepEqual(pr({id:'dame-offen'},ab(U,'w','remis',{nach:-1})),{gilt:true,grund:'dameDauerschach',v:{}});
 assert.deepEqual(pr({id:'dame-offen'},ab(U,'w','verlust')),{gilt:false,grund:'dameReichtNicht',v:{}});
 // Quadrat: der Bauer a5 läuft dem König f4 davon (außerhalb), der König e5 steht drin
 const S='8/8/8/8/P4k2/8/8/K7 w - - 0 1';
 const laeufer=(f,t)=>pr(F.erkenne(f,'a5')[0],ab(nachZug(f,'a5'),'w',t),{after:nachZug(f,'a5')});
 assert.deepEqual(laeufer(S,'gewinn'),{gilt:true,grund:'quadratStimmt',v:{}});
 assert.deepEqual(laeufer(S,'remis'),{gilt:false,grund:'quadratTaeuscht',v:{}});
 assert.deepEqual(laeufer('8/8/8/8/P3k3/8/8/K7 w - - 0 1','remis'),{gilt:true,grund:'quadratStimmt',v:{}},'König e4 tritt ins Quadrat');
 assert.equal(F.kpk(nachZug('8/8/8/8/P3k3/8/8/K7 w - - 0 1','a5')).ergebnis,'remis');assert.equal(F.kpk(nachZug(S,'a5')).ergebnis,'gewinn');
 const J='8/8/8/8/P4k2/8/8/K7 b - - 0 1',jaeger=t=>pr(F.erkenne(J,'Ke5')[0],ab(nachZug(J,'Ke5'),'b',t),{after:nachZug(J,'Ke5')});
 assert.equal(F.kpk(nachZug(J,'Ke5')).ergebnis,'remis','Ke5 tritt ins Quadrat des Bauern a4');
 assert.equal(jaeger('remis').gilt,true);assert.equal(jaeger('verlust').gilt,false);
 const J2='8/8/8/8/P5k1/8/8/K7 b - - 0 1',j2=pr(F.erkenne(J2,'Kf5')[0],ab(nachZug(J2,'Kf5'),'b','verlust'),{after:nachZug(J2,'Kf5')});
 assert.equal(F.kpk(nachZug(J2,'Kf5')).ergebnis,'gewinn');assert.equal(j2.gilt,true,'Kf5 bleibt außerhalb, der Bauer läuft durch');
});
function nachZug(f,z){const c=new Chess(f);c.move(z);return c.fen()}

test('Prüfung der Zug-Regeln: Abstand zum besten Zug (GUT_CP), Rat gegen Warnung, Grund vom Brett',()=>{
 const N='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',m=(f,z)=>({after:nachZug(f,z)});
 const g=F.K.GUT_CP,rand=F.erkenne(N,'Nh3')[0],a={ich:'w',ergebnis:{t:'remis'}};
 assert.deepEqual(pr(rand,a,m(N,'Nh3'),g+1),{gilt:true,grund:'randWenig',v:{z:'h3',n:4}});
 assert.deepEqual(pr(rand,a,m(N,'Nh3'),g),{gilt:false,grund:'randTrotzdem',v:{}});
 const A='4k3/8/8/1r6/8/8/8/1N2K3 w - - 0 1',ra=F.erkenne(A,'Na3')[0];
 assert.deepEqual(pr(ra,a,m(A,'Na3'),0),{gilt:false,grund:'randAngriff',v:{z:'a3',art:'einen Turm'}});
 const T='4k3/pp4pp/8/8/8/8/PP4PP/R3K3 w - - 0 1',tl=F.erkenne(T,'Rd1')[0];
 assert.deepEqual(pr(tl,a,m(T,'Rd1'),0),{gilt:true,grund:'linieOffen',v:{l:'d'}});
 assert.deepEqual(pr(tl,a,m(T,'Rd1'),200),{gilt:false,grund:'linieAnderswo',v:{}});
 const T2='3rk3/pp4pp/8/8/8/8/PP4PP/R3K3 w - - 0 1',t2=F.erkenne(T2,'Rd1')[0];
 assert.deepEqual(pr(t2,a,m(T2,'Rd1'),200),{gilt:false,grund:'linieAngriff',v:{z:'d1'}});
 const R='rnb1kbnr/pp2pppp/1q6/2pp4/3P1B2/5N2/PPP1PPPP/RN1QKB1R b KQkq - 3 4',br=F.erkenne(R,'Qxb2')[0];
 assert.deepEqual(pr(br,a,m(R,'Qxb2'),300),{gilt:true,grund:'raubUnentwickelt',v:{n:4}});
 assert.deepEqual(pr(br,a,m(R,'Qxb2'),10),{gilt:false,grund:'raubSicher',v:{}});
 const O='r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
 assert.equal(pr({id:'rochade'},a,m(O,'O-O'),0).gilt,true);assert.equal(pr({id:'rochade'},a,m(O,'O-O'),300).grund,'rochadeTeuer');
 assert.equal(pr({id:'schach'},a,m(O,'O-O'),300).grund,'schachLeer');assert.equal(pr({id:'schach'},a,m(O,'O-O'),0).grund,'schachZweck');
 assert.equal(pr({id:'bauern-tauschen'},a,m(O,'O-O'),0).gilt,true);assert.equal(pr({id:'bauern-tauschen'},a,m(O,'O-O'),300).gilt,false);
 assert.equal(pr({id:'schach'},a,m(O,'O-O'),null).gilt,null);
 assert.throws(()=>pr({id:'gibtsnicht'},a,m(O,'O-O'),0));
});

test('Abwicklung: nur Schlagzüge, Umwandlungen und das Schach eines Schlagzugs; der gewünschte Tausch kommt zuerst',async()=>{
 // Stub: Weiß bietet mit Td7 den Turm an; die beste Antwort wäre still (Kf8), mit dem Tausch-Gedanken nimmt Schwarz zuerst (Txd7)
 const f='3r2k1/8/8/8/8/8/4K3/2R5 w - - 0 1',L={};
 const set=(fen,z)=>{L[fen.split(' ').slice(0,4).join(' ')]=z};
 const n1=nachZug(f,'Rd1');set(n1,[[0,20,'g8f7','e2e3'],[-500,20,'d8d1','e2d1']]);
 set(nachZug(n1,'Rxd1'),[[0,20,'e2d1','g8f7']]);
 const rechne=fen=>{const z=L[fen.split(' ').slice(0,4).join(' ')];if(!z)throw Error('kein Wert');return z.map(([cp,depth,...pv])=>({cp,depth,pv}))};
 assert.ok(!ids(f)('Rd1').includes('figuren-tauschen'),'ohne Mehrmaterial kein Tausch-Gedanke; hier zählt nur die Abwicklung');
 const A=await F.abwicklung(f,'Rd1',rechne,{tausch:true});
 assert.deepEqual(A.schritte.map(s=>s.san),['Rxd1','Kxd1']);assert.deepEqual(A.schritte.map(s=>s.seite),['er','ich']);assert.equal(A.endspiel.art,'koenige');
 assert.deepEqual(A.ergebnis,{t:'remis',cp:0,quelle:'brett'});assert.equal(A.fertig,true);assert.equal(A.vor,0);assert.equal(A.nach,0);
 const B=await F.abwicklung(f,'Rd1',rechne);
 assert.deepEqual(B.schritte,[],'ohne Tausch-Gedanke: die beste Antwort ist still');assert.deepEqual(B.ergebnis,{t:'remis',cp:0,quelle:'rechne'});
 const C=await F.abwicklung(f,'Rc2',rechne);assert.equal(C.fertig,false);assert.equal(C.ergebnis.t,'offen');
 await assert.rejects(F.abwicklung(f,'Rd9',rechne));
});

test('Pflichtfall …Td8: Turmtausch mit Mehrbauer, Vorrang für die Widerlegung, Satz zur Kontrolle',async()=>{
 const P=D.pflicht;assert.deepEqual({fen:P.fen,zug:P.zug},ANW_FAELLE.pflicht);
 assert.equal(D.auswahl.TIEFE>=18,true);
 const A=await F.anwendung(P.fen,P.zug,anwendungRechne(P.werte));
 assert.equal(A.fertig,true);assert.equal(A.zug,'Rd8');
 assert.deepEqual(A.regel,{id:'figuren-tauschen',a:'r',n:1,eindeutig:true});
 assert.ok(A.vorrang,'der Zug scheitert taktisch');
 assert.equal(A.vorrang.schritte[0].san,'Qg4+');assert.equal(A.vorrang.schritte[1].san,'f5');assert.notEqual(A.vorrang.ergebnis.art,'nichts');
 // …Td8 verliert den Turm: entlang der Zeile Dg4+ f5 Dxf5+ Kb8 Txd8+ (vor WL.9 endete widerlegung.folge schon beim Bauern; seit WL.9 nennt sie den Turm ebenfalls)
 assert.equal(A.vorrang.verlust.art,'turm');assert.equal(A.vorrang.verlust.n,6);assert.equal(A.vorrang.verlust.folge.at(-1),'Rxd8+');
 assert.ok(A.vorrang.verlust.n>=A.vorrang.ergebnis.n);
 assert.equal(A.kontrolle,F.kontrolle('figuren-tauschen'));assert.ok(A.kontrolle.includes(SCHRITTE[3].frage));assert.match(A.kontrolle,/vor dem Tausch/);
 assert.equal(A.text,A.kontrolle,'mit Vorrang nur der Satz zur Kontrolle; die Widerlegung bringt der Aufrufer zuerst');
 // Der gewünschte Tausch: Txd8+ Kxd8, Damenendspiel, der Mehrbauer bleibt, gewinnt aber nicht
 assert.deepEqual(A.abwicklung.schritte.map(s=>s.san),['Rxd8+','Kxd8']);
 assert.equal(A.abwicklung.endspiel.art,'dame');assert.equal(A.abwicklung.nach,1);assert.equal(A.abwicklung.ergebnis.t,'remis');
 assert.deepEqual(A.pruefung,{gilt:false,grund:'vorsprungReichtNicht',v:{}});
 assert.equal(A.saetze.length,3);for(const s of A.saetze){assert.doesNotMatch(s,PLATZ);assert.match(s,/[.?]$/)}
 assert.equal(A.saetze[0],'Dein Gedanke: Mit mehr Material lohnt sich oft ein Figurentausch.');
 assert.match(A.saetze[2],/^Hier entsteht nach Rxd8\+ Kxd8 ein Damenendspiel, ausgeglichen: /);
 assert.deepEqual(A.verweis,{art:'endspiel',id:'sechste'});
 // Die Rechnung kommt ganz aus den eingefrorenen Werten: ohne sie ist nichts fertig
 const B=await F.anwendung(P.fen,P.zug,()=>{throw Error('keine Engine')});assert.equal(B.fertig,false);
});

test('FR.2 Beispielstellungen: je Regel zwei „gilt“ und zwei „gilt nicht“, die Anwendung stimmt mit den eingefrorenen Werten überein',async()=>{
 const B=Object.entries(BEISPIELE);assert.equal(B.length,48);
 for(const r of F.KATALOG)for(const g of [true,false])assert.equal(B.filter(([,x])=>x.regel==r.id&&x.gilt===g).length,2,r.id+' gilt '+g);
 assert.equal(new Set(B.map(([,x])=>x.fen+' '+x.zug)).size,48,'keine Stellung doppelt');
 for(const [k,X] of B){const P=D[k];assert.ok(P,'eingefroren: '+k);assert.deepEqual({regel:P.regel,gilt:P.gilt,fen:P.fen,zug:P.zug},X,k);
  const A=await F.anwendung(X.fen,X.zug,anwendungRechne(P.werte)),R=F.REGEL[X.regel];
  assert.equal(A.fertig,true,k);assert.equal(A.regel?.id,X.regel,k);assert.equal(A.pruefung.gilt,X.gilt,k+' '+A.pruefung.grund);
  // Zug-Regeln sind die erste erkannte Absicht, Endspiel-Regeln kommen erst aus der Stellung am Ende der Abwicklung
  if(F.ZUG_REGELN.includes(X.regel))assert.equal(A.absicht[0].id,X.regel,k);else{assert.deepEqual(A.absicht,[],k);assert.equal(A.endRegel.id,X.regel,k)}
  if(R.pruefung=='endspiel'){assert.notEqual(A.abwicklung.ergebnis.t,'offen',k);assert.match(A.saetze[2],/^Hier entsteht /,k)}
  else{assert.equal(typeof A.verlust,'number',k);assert.equal(A.verlust<=F.K.GUT_CP,R.art=='rat'?X.gilt:!X.gilt,k);assert.match(A.saetze[2],/^Hier /,k)}
  if(['kpk','quadrat'].includes(X.regel))assert.equal(A.abwicklung.ergebnis.quelle,'kpk',k+': König und Bauer gegen König exakt');
  assert.equal(A.saetze.length,3,k);for(const s of A.saetze){assert.doesNotMatch(s,PLATZ,k);assert.match(s,/[.?]$/,k)}
  assert.equal(A.saetze[0],F.FEST[R.art=='rat'?'gedanke':'faustregel'].replace('{regel}',R.regel),k)}
});

test('verlustLinie: größter Gewinn entlang der Zeile, Rückschlag zählt nicht, Matt zuerst',()=>{
 const f='4k3/8/8/3q4/8/8/3R4/3RK3 w - - 0 1';
 assert.deepEqual(F.verlustLinie(f,['d2d5','e8e7']).folge,['Rxd5']);assert.equal(F.verlustLinie(f,['d2d5','e8e7']).art,'dame');
 const g='3r2k1/8/8/8/8/8/3R4/3RK3 w - - 0 1';assert.equal(F.verlustLinie(g,['d2d8','g8f7']).n,5,'Txd8 ohne Rückschlag');
 assert.equal(F.verlustLinie('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',['a1a8']).art,'matt');
 assert.equal(F.verlustLinie(f,[]),null);
});

test('Anwendung ohne passende Regel und Sätze ohne offene Platzhalter',async()=>{
 const f='4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',rechne=fen=>new Chess(fen).moves({verbose:true}).map(m=>({cp:0,depth:20,pv:[m.from+m.to+(m.promotion||'')]}));
 const A=await F.anwendung(f,'Kd1',rechne);assert.deepEqual(A.regel,{id:'kpk'},'KPK nach dem Zug: Endspiel-Regel als Absicht');
 assert.equal(A.pruefung.gilt,F.kpk(nachZug(f,'Kd1')).ergebnis=='gewinn');assert.equal(A.saetze.length,3);assert.doesNotMatch(A.text,PLATZ);
 assert.deepEqual(A.verweis,{art:'endspiel',id:F.kpk(nachZug(f,'Kd1')).endspiel});
 const B=await F.anwendung('4k3/8/8/8/8/8/3PP3/4K3 w - - 0 1','Kf1',rechne);assert.equal(B.regel,null);assert.equal(B.text,'');
 const N='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
 const C=await F.anwendung(N,'Nh3',rechne);assert.equal(C.regel.id,'springer-rand');assert.equal(C.saetze[0],'Dazu gibt es eine Faustregel: Ein Springer am Rand ist meist schlecht.');
 assert.match(C.saetze[2],/^Hier ist Nh3 gut: /);
 for(const t of Object.values(F.FEST))assert.equal((t.match(/\{/g)||[]).length,(t.match(/\}/g)||[]).length);
});

// FR.5 Erkennung strenger: je Regel zwei Stellungen, in denen der Zug nach der Regel aussieht, sie aber nicht meint. Zug-Regeln:
// erkenne() meldet nichts, mit {alle:true} steht die Regel mit eindeutig:false und dem Grund da. Endspiel-Regeln: endRegel() ist null.
export const SCHWEIGT={
 'figuren-tauschen':[['4k3/6pp/5n2/5p2/8/2N2P2/PP4PP/4K3 w - - 0 1','Ne4','billiger'],['4k3/4n3/8/3r4/8/8/5PPP/3RR1K1 w - - 0 1','Rxd5','nimmtNicht']],
 'bauern-tauschen':[['4k3/8/2n1p3/8/3P4/8/8/4K3 w - - 0 1','d5','greift'],['4k3/8/3n1n2/4p3/3P4/8/8/4K3 w - - 0 1','dxe5','gabel']],
 'dame-offen':[['5rk1/p3R3/1pp2pP1/8/2q1n2Q/8/P6P/5RK1 b - - 2 42','Qc5+','gabel'],['6k1/5ppp/8/3q4/4N3/8/6KP/RR6 b - - 0 1','Qxe4+','schlag']],
 quadrat:[['8/1k6/8/8/1P6/8/8/K7 w - - 0 1','b5','gesperrt'],['8/8/8/8/P4k2/8/8/K7 b - - 0 1','Kg5','weg']],
 bauernraub:[['r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4','Qxf7#','matt'],['r3kbnr/pp2pppp/n7/8/8/6P1/PPPPPPBP/RNBQK1NR w KQkq - 0 4','Bxb7','gabel']],
 rochade:[['r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1','O-O','endspiel'],['4rkr1/4p1p1/8/8/8/8/8/4K2R w K - 0 1','O-O#','matt']],
 'turm-linie':[['4k3/pp4pp/8/4b3/8/8/PR4PP/4K3 w - - 0 1','Rd2','flucht'],['6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1','Ra8#','matt']],
 'springer-rand':[['4k3/8/1q6/2r5/8/2N5/8/4K3 w - - 0 1','Na4','gabel'],['6k1/5q2/8/8/6N1/8/8/4K3 w - - 0 1','Nh6+','gabel']],
 schach:[['r3k3/5ppp/8/1N6/8/8/5PPP/6K1 w - - 0 1','Nc7+','gabel'],['r3k3/5ppp/8/8/8/3Q4/5PPP/6K1 w - - 0 1','Qe4+','gabel']],
 // Endspiel-Regeln: Stellung am Ende der Abwicklung, Seite des Lernenden
 kpk:[['4k3/8/4K3/4P3/4p3/8/8/8 w - - 0 1','w'],['4k3/8/4K3/4P3/8/8/8/6N1 w - - 0 1','w']],
 'turm-mehrbauer':[['1K1k4/1P6/8/8/8/8/r6P/2R5 w - - 0 1','w'],['1K1k4/1P6/8/8/8/8/r7/2R1B3 w - - 0 1','w']],
 'ungleiche-laeufer':[['8/8/8/2k1b3/1p6/1KP5/6B1/8 w - - 0 1','b'],['8/8/8/2k1b3/1p1p4/1K6/6B1/r6R w - - 0 1','b']],
};
test('FR.5 Erkennung schweigt: je Regel zwei Stellungen, die nach der Regel aussehen, sie aber nicht meinen',()=>{
 assert.deepEqual(Object.keys(SCHWEIGT).sort(),F.KATALOG.map(r=>r.id).sort());
 for(const [id,L] of Object.entries(SCHWEIGT)){assert.equal(L.length,2,id);
  for(const [fen,x,warum] of L){
   if(F.END_REGELN.includes(id)){assert.equal(F.endRegel(fen,x),null,id+' '+fen);continue}
   assert.deepEqual(F.erkenne(fen,x),[],id+' '+x+': '+JSON.stringify(F.erkenne(fen,x)));
   const a=F.erkenne(fen,x,{alle:true}).find(r=>r.id==id);assert.ok(a,id+' '+x+': die Regel sähe passend aus');
   assert.equal(a.eindeutig,false,id);assert.equal(a.warum,warum,id+' '+x)}}
 // Gegenprobe: ohne den Bauern f5 ist Se4 der Tausch-Gedanke; jede gemeldete Absicht ist eindeutig
 assert.deepEqual(F.erkenne('4k3/6pp/5n2/8/8/2N2P2/PP4PP/4K3 w - - 0 1','Ne4').map(r=>[r.id,r.eindeutig]),[['figuren-tauschen',true]]);
 for(const [k,X] of Object.entries(BEISPIELE))for(const r of F.erkenne(X.fen,X.zug))assert.equal(r.eindeutig,true,k);
});

test('FR.5 Pflichtfall Aufgabe 1380: Dc5+ gabelt König und Turm, keine Absicht, auch nicht „Schach nur mit Zweck“',async()=>{
 const X=ANW_FAELLE.dc5,P=D.dc5;assert.deepEqual({fen:P.fen,zug:P.zug},X);
 const Q=JSON.parse(fs.readFileSync(new URL('../puzzles.json',import.meta.url),'utf8')).find(q=>q[3]==1380&&q[1].startsWith('5rk1/p3R3/'));
 const c=new Chess(Q[1]),u=Q[2].split(' ');c.move({from:u[0].slice(0,2),to:u[0].slice(2,4)});assert.equal(c.fen(),X.fen,'Stellung der Aufgabe');
 assert.equal(c.move({from:u[1].slice(0,2),to:u[1].slice(2,4)}).san,'Qc5+','Lösungszug');
 // die Stellung aus dem Auftrag (ohne Turm f8) ebenso
 for(const fen of [X.fen,'6k1/p3R3/1pp2pP1/8/2q1n2Q/8/P6P/5RK1 b - - 0 1']){assert.deepEqual(F.erkenne(fen,'Qc5+'),[],fen);
  assert.deepEqual(F.erkenne(fen,'Qc5+',{alle:true}).map(r=>[r.id,r.warum]),[['dame-offen','gabel'],['schach','gabel']],fen);
  assert.equal(F.endRegel(nachZug(fen,'Qc5+'),'b'),null)}
 const A=await F.anwendung(X.fen,X.zug,anwendungRechne(P.werte));
 assert.equal(A.fertig,true);assert.equal(A.regel,null);assert.deepEqual(A.absicht,[]);assert.equal(A.text,'');assert.deepEqual(A.saetze,[]);assert.equal(A.verweis,null);
});

test('FR.5 Sprache: „mit Dame und zwei Türmen“, „trotz des Materialrückstands“ nur bei Rückstand',async()=>{
 assert.equal(F.endspiel('3qk3/8/8/8/8/8/8/R2QK2R w - - 0 1').name,'eine Stellung mit Dame und zwei Türmen gegen Dame');
 assert.equal(F.endspiel('3qkr2/8/8/8/8/8/8/R2QK2R w - - 0 1').name,'eine Stellung mit Dame und zwei Türmen gegen Dame und Turm');
 assert.equal(F.endspiel('2rqkr2/8/8/8/8/8/8/3QK1NN w - - 0 1').name,'eine Stellung mit Dame und zwei Springern gegen Dame und zwei Türme');
 assert.equal(F.endspiel('2bqkb2/8/8/8/8/8/8/3QK3 b - - 0 1').name,'eine Stellung mit Dame gegen Dame und zwei Läufer');
 // Akkusativ statt Dativ im Teil mit „mit“ (Türmen, Springern, Läufern schließt \b aus)
 const FALSCH=/mit (?:(?! gegen ).)*\b(zwei|drei|vier) (Türme|Springer|Läufer)\b(?:(?! gegen ).)* gegen /;
 assert.match('eine Stellung mit Dame und zwei Türme gegen Dame',FALSCH);assert.doesNotMatch('eine Stellung mit Dame gegen Dame und zwei Türme',FALSCH);
 for(const fen of ['3qk3/8/8/8/8/8/8/R2QK2R w - - 0 1','2rqkr2/8/8/8/8/8/8/3QK1NN w - - 0 1'])assert.doesNotMatch(F.endspiel(fen).name,FALSCH,fen);
 const U='8/8/8/2k1b3/1p1p4/1K6/6B1/8 w - - 0 1';
 assert.deepEqual(pr({id:'dame-offen'},ab(U,'w','remis',{nach:-1})),{gilt:true,grund:'dameDauerschach',v:{}});
 assert.deepEqual(pr({id:'dame-offen'},ab(U,'w','remis',{nach:0})),{gilt:true,grund:'dameHaelt',v:{}});
 assert.doesNotMatch(F.FEST.dameHaelt,/trotz/i);
 for(const [k,X] of Object.entries(BEISPIELE)){const A=await F.anwendung(X.fen,X.zug,anwendungRechne(D[k].werte)),t=A.saetze.join(' ');
  if(/Materialrückstand/.test(t))assert.ok(A.abwicklung.nach<0,k+': '+t);
  assert.doesNotMatch(t,FALSCH,k)}
});
