import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';import {zugId} from '../lernen.js';import {de} from '../explain.js';
import * as Wa from '../warum.js';
const H=JSON.parse(fs.readFileSync(new URL('../human.json',import.meta.url)));
const P=Wa.PILOT.map(id=>LESSONS.find(l=>l.id==id));
const fenNach=s=>{const c=new Chess;for(const m of s.split(' ').filter(Boolean))c.move(m);return c.fen()};
const L0=fenNach('d4 d5'),EV=fenNach('e4 e5 Nf3 Nc6 Bc4 Bc5'),CA=fenNach('e4 c6 d4 d5 e5 Bf5 Nf3');

test('Konstanten aus PLAN.md, Abschnitt 14, und die drei Pilotlektionen',()=>{
 assert.equal(Wa.K.ANTEIL_MIN,.08);assert.equal(Wa.K.NICHT_MAX,3);assert.ok(Wa.K.TIEFE_MIN>=18);assert.equal(Wa.K.SPIELBAR_CP,50);
 assert.equal(Wa.K.BESTER_CP,30);assert.equal(Wa.K.MELDEN_CP,60);assert.equal(Wa.K.PLAN_EIGENE,2);
 assert.deepEqual(Wa.PILOT,['evans-main','london-main','caro-vorstoss-schwarz']);
 for(const L of P)assert.ok(L,'Pilotlektion fehlt');assert.deepEqual(P.map(L=>L.side),['w','w','b'])});

test('Karten-ID wie lernen.js; EPD passt zu den Schlüsseln von human.json, auch mit en passant',()=>{
 assert.equal(Wa.karte(L0,'Bf4'),zugId(L0,'Bf4'));assert.match(Wa.karte(L0,'Bf4'),/^z\|rnbqkbnr\/ppp1pppp\/8\/3p4\/3P4\/8\/PPP1PPPP\/RNBQKBNR w KQkq -\|Bf4$/);
 assert.ok(H[Wa.epd(fenNach('e4'))],'1.e4 fehlt in human.json');assert.equal(Wa.epd(fenNach('e4')).split(' ')[3],'-');
 // en passant nur, wenn der Schlag möglich ist (chess.js schreibt das Feld dann, lernen.js übernimmt es)
 const ep=fenNach('e4 a6 e5 d5');assert.equal(Wa.epd(ep).split(' ')[3],'d6');assert.equal(Wa.karte(ep,'exd6'),zugId(ep,'exd6'));
 // jede Karte des Piloten hat dieselbe ID wie in lernen.js
 for(const k of Wa.karten(P))assert.equal(Wa.karte(k.fen,k.soll),k.id)});

test('Karten des Piloten: jeder eigene Zug der drei Lektionen, auch aus den Runden in alt',()=>{
 const n=P.map(L=>Wa.karten([L]).length);assert.deepEqual(n,[19,23,17]);assert.equal(Wa.karten(P).length,59);
 // jede Karte hat einen Plan aus ihrer Lektion
 for(const k of Wa.karten(P)){const p=Wa.plan(P,k.id);assert.ok(p,k.id);assert.ok(Wa.PILOT.includes(p.l))}});

test('Bausteine stimmen auf dem Brett: Stellungen aus den drei Lektionen',()=>{
 // London: Lf4 entwickelt und greift c7 an; e3 deckt d4 und gibt den Läufer f1 frei
 assert.ok(Wa.pruefe(L0,'Bf4',{t:'entwickelt'}));assert.ok(Wa.pruefe(L0,'Bf4',{t:'greift',f:'f4',z:'c7'}));
 const L3=fenNach('d4 d5 Bf4 Nf6');assert.ok(Wa.pruefe(L3,'e3',{t:'deckt',z:'d4'}));assert.ok(Wa.pruefe(L3,'e3',{t:'frei',f:'f1'}));
 assert.equal(Wa.satz(L0,'Bf4',[{t:'entwickelt'},{t:'greift',f:'f4',z:'c7'}]),'Bf4 entwickelt den Läufer und greift den Bauern auf c7 an.');
 // Evans: b4 greift den Läufer c5 an
 assert.ok(Wa.pruefe(EV,'b4',{t:'greift',f:'b4',z:'c5'}));assert.equal(Wa.satz(EV,'b4',[{t:'greift',f:'b4',z:'c5'}]),'b4 greift den Läufer auf c5 an.');
 // Caro-Kann (Schwarz): …e6 gibt den Läufer f8 frei und deckt d5; vorher stellt …Lf5 den Läufer vor die Kette
 assert.ok(Wa.pruefe(CA,'e6',{t:'frei',f:'f8'}));assert.ok(Wa.pruefe(CA,'e6',{t:'deckt',z:'d5'}));
 assert.ok(Wa.pruefe(fenNach('e4 c6 d4 d5 e5'),'Bf5',{t:'entwickelt'}));
 // …h5 gegen Dg4 (Runde in alt): verhindert die Dame auf g4
 const h5=fenNach('e4 c6 d4 d5 e5 Bf5 h4');assert.ok(Wa.pruefe(h5,'h5',{t:'verhindert',z:'Qg4'}));
 // Rochade, Schlagen, Zentrum, Matt
 assert.ok(Wa.pruefe(fenNach('e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4'),'O-O',{t:'rochiert'}));
 assert.equal(Wa.satz(fenNach('e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4'),'O-O',[{t:'rochiert'}]),'O-O bringt den König aus der Mitte.');
 assert.ok(Wa.pruefe(fenNach('e4 d5'),'exd5',{t:'schlaegt',z:'d5'}));
 // gefesselt: cxd4 ist nach …La5 unmöglich, also stimmt auch kein Baustein
 assert.equal(Wa.pruefe(fenNach('e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4'),'cxd4',{t:'schlaegt',z:'d4'}),false);
 assert.ok(Wa.pruefe(fenNach(''),'e4',{t:'zentrum'}));assert.ok(Wa.pruefe(fenNach(''),'e4',{t:'kontrolliert',z:'d5'}));
 const mt=fenNach('e4 e5 Bc4 Nc6 Qh5 Nf6');assert.ok(Wa.pruefe(mt,'Qxf7#',{t:'greift',f:'f7',z:'e8'}));
 assert.equal(Wa.satz(mt,'Qxf7#',[{t:'schlaegt',z:'f7'},{t:'greift',f:'f7',z:'e8'}]),'Qxf7# schlägt den Bauern auf f7 und setzt matt.')});

test('Bausteine: falsche Behauptungen fallen durch',()=>{
 assert.equal(Wa.pruefe(L0,'Bf4',{t:'deckt',z:'d4'}),false,'Lf4 deckt d4 nicht');
 assert.equal(Wa.pruefe(fenNach('d4 d5 Bf4 Nf6'),'e3',{t:'entwickelt'}),false,'Bauernzug entwickelt nicht');
 assert.equal(Wa.pruefe(EV,'b4',{t:'greift',f:'b4',z:'a5'}),false,'a5 ist leer');assert.equal(Wa.pruefe(L0,'Bf4',{t:'schlaegt',z:'c7'}),false);
 assert.equal(Wa.pruefe(L0,'Bf4',{t:'gibtsnicht'}),false);assert.equal(Wa.pruefe(L0,'Ke7',{t:'entwickelt'}),false,'illegaler Zug');
 assert.equal(Wa.pruefe(L0,'Bf4',{t:'rochiert'}),false);assert.equal(Wa.pruefe(L0,'Bf4',{t:'kontrolliert',z:'c7'}),false,'c7 ist besetzt');
 // verhindert: nicht, wenn der Gegnerzug nur auf das betretene Feld zielt, ein Tausch bleibt oder Schach ihn unmöglich macht
 assert.equal(Wa.pruefe(fenNach('e4 c6 d4'),'d5',{t:'verhindert',z:'d5'}),false);
 const c3=fenNach('d4 d5 Bf4 Nf6 e3 e6 Nf3 c5');assert.equal(Wa.pruefe(c3,'c3',{t:'verhindert',z:'cxd4'}),false,'…cxd4 bleibt ein Tausch');
 const g3=fenNach('d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6');assert.equal(Wa.pruefe(g3,'Bg3',{t:'verhindert',z:'Bxf4'}),false,'Läufer nur geräumt');
 assert.equal(Wa.pruefe(fenNach('e4 e5 Bc4 Nc6 Qh5 Nf6'),'Qxf7#',{t:'verhindert',z:'Rb8'}),false,'Schach macht alles unmöglich')});

test('Bausteine: jede aufgezählte Aussage besteht die eigene Prüfung, in allen 59 Karten des Piloten',()=>{
 let n=0;for(const k of Wa.karten(P)){const p=Wa.plan(P,k.id),bs=Wa.bausteine(k.fen,k.soll,p.z);assert.ok(bs.length,'kein Baustein: '+k.id);
  for(const b of bs){assert.ok(Wa.ARTEN.includes(b.t));assert.ok(Wa.pruefe(k.fen,k.soll,b),k.soll+' '+JSON.stringify(b));n++}
  const s=Wa.satz(k.fen,k.soll,bs.slice(0,Wa.K.BAUSTEINE_MAX));assert.ok(s.startsWith(k.soll+' '),'Zug am Satzanfang: '+s);assert.ok(!/\{\w+\}/.test(s),s)}
 assert.ok(n>=150,'zu wenige Bausteine: '+n);
 // en passant: geschlagen wird auf dem Feld neben dem Zielfeld
 const ep=fenNach('e4 a6 e5 d5');assert.deepEqual(Wa.bausteine(ep,'exd6').find(b=>b.t=='schlaegt'),{t:'schlaegt',z:'d5'})});

// Stub-Wert für 1.d4 d5 (Weiß am Zug): Sf3 ist der beste Zug, Lf4 liegt 15 cp dahinter, e3 verliert 80 cp
const WL={t:20,z:{Nf3:[40,'Nf6','Bf4','e6'],c4:[30,'e6','Nc3','Nf6'],Bf4:[25,'Nf6','e3','e6'],e3:[-40,'Nf6','c4','e6'],h4:[-90,'Nf6','Nf3']}};
test('Andere Züge: bester Zug von Stockfish zuerst, dann human.json ab 8 %, höchstens drei, ohne den Lektionszug',()=>{
 const hp=Wa.partien(H,L0);assert.deepEqual(hp.filter(x=>x.a>=.08).map(x=>x.m),['c4','Bf4','Nf3','e3','Nc3']);
 assert.deepEqual(Wa.andere(L0,'Bf4',{human:H,wert:WL}).map(x=>[x.m,x.quelle]),[['Nf3','engine'],['c4','partien'],['e3','partien']]);
 // ohne Wert nur human.json; der beste Zug fällt nie der Obergrenze zum Opfer
 assert.deepEqual(Wa.andere(L0,'Bf4',{human:H}).map(x=>x.m),['c4','Nf3','e3']);
 const WH={t:20,z:{h4:[60,'Nf6'],Bf4:[25,'Nf6']}};assert.deepEqual(Wa.andere(L0,'Bf4',{human:H,wert:WH}).map(x=>x.m),['h4','c4','Nf3']);
 // ist der Lektionszug der beste, kommt kein Engine-Zug dazu; seltene Züge (< 8 %) nie
 assert.deepEqual(Wa.andere(L0,'Nf3',{human:H,wert:WL}).map(x=>x.m),['c4','Bf4','e3']);
 // bleibt die Auswahl leer (Lektionszug der beste, nichts in human.json), kommt der zweitbeste Zug dazu (wa-q2)
 assert.deepEqual(Wa.andere('8/8/8/4k3/8/8/4P3/4K3 w - - 0 1','Kd2',{human:H,wert:{t:20,z:{Kd2:[300],e4:[100],Kf2:[280]}}}).map(x=>[x.m,x.quelle]),[['Kf2','zweiter']]);
 assert.deepEqual(Wa.andere('8/8/8/4k3/8/8/4P3/4K3 w - - 0 1','Kd2',{human:H}),[]);
 const selten=hp.filter(x=>x.a<.08).map(x=>x.m);for(const m of selten)assert.ok(!Wa.andere(L0,'Bf4',{human:H}).some(x=>x.m==m));
 // tiefe Stellung ohne human.json: nur der Engine-Zug
 assert.deepEqual(Wa.andere('8/8/8/4k3/8/8/4P3/4K3 w - - 0 1','e4',{human:H,wert:{t:20,z:{Kd2:[300],e4:[100]}}}).map(x=>x.m),['Kd2']);
 assert.throws(()=>Wa.andere(L0,'Ke7',{human:H}),/nicht spielbar/)});

test('Verlust, Rangliste, Meldung über 60 cp',()=>{
 assert.equal(Wa.bester(WL),'Nf3');assert.equal(Wa.verlust(WL,'Bf4'),15);assert.equal(Wa.verlust(WL,'Nf3'),0);assert.equal(Wa.verlust(WL,'e3'),80);
 assert.equal(Wa.verlust(WL,'a3'),null);assert.equal(Wa.bester(null),null);assert.deepEqual(Wa.rang(WL).map(r=>r[0]),['Nf3','c4','Bf4','e3','h4']);
 assert.equal(Wa.melden(WL,'Bf4'),false);assert.equal(Wa.melden(WL,'e3'),true);assert.equal(Wa.melden(WL,'a3'),false)});

test('Plan: die nächsten zwei eigenen Züge der Lektion, am Ende ehrlich weniger',()=>{
 const p=Wa.plan(P,Wa.karte(L0,'Bf4'));assert.equal(p.l,'london-main');assert.equal(p.runde,'haupt');assert.deepEqual(p.z,['e3','Nf3']);assert.deepEqual(p.f,['Nf6','e3','e6','Nf3']);assert.equal(p.ende,false);
 assert.ok(Wa.spielbar(new Chess(L0).move('Bf4').after,p.f));
 const ev=Wa.karten([P[0]]).filter(k=>k.ziel[0].runde=='haupt').at(-1),q=Wa.plan(P,ev.id);assert.deepEqual(q.z,[]);assert.deepEqual(q.f,[]);assert.ok(q.ende);assert.equal(q.merksatz,P[0].end);
 // vorletzter Zug: ein Zug, Folge endet mit dem eigenen Zug
 const vl=Wa.karten([P[1]]).filter(k=>k.ziel[0].runde=='haupt').at(-2),r=Wa.plan(P,vl.id);assert.equal(r.z.length,1);assert.equal(r.f.at(-1),r.z[0]);assert.ok(r.ende);
 // Karte nur in einer Runde aus alt
 const alt=Wa.karten([P[2]]).find(k=>k.ziel[0].runde!='haupt');assert.notEqual(Wa.plan(P,alt.id).runde,'haupt');
 assert.equal(Wa.plan(P,'z|gibtsnicht|e4'),null)});

test('Feste Sätze: Zug am Satzanfang, Verlust in Bauern, Anzeige deutsch',()=>{
 assert.equal(Wa.nichtSatz('Nf3',49),'Nf3 ist spielbar.');assert.equal(Wa.nichtSatz('Bxf7+',150),'Bxf7+ kostet etwa 1,5 Bauern.');assert.equal(Wa.nichtSatz('e3',50),'e3 kostet etwa 0,5 Bauern.');
 assert.equal(Wa.planSatz(['e3','Nf3']),'Plan: e3, dann Nf3.');assert.equal(Wa.zeige('Plan: Nf3, dann O-O.'),de('Plan: Nf3, dann O-O.'));assert.equal(Wa.zeige('Nf3 ist spielbar.'),'Sf3 ist spielbar.');
 for(const [k,t] of Object.entries(Wa.FEST))assert.ok(typeof t=='string'&&t.length,k);
 // jeder Baustein hat einen Satzteil
 for(const a of Wa.ARTEN)assert.ok(Wa.FEST[a],'Satzteil fehlt: '+a)});

// Gültiger Eintrag zu London Lf4 mit dem Stub-Wert, dann je eine Verfälschung
const PL=Wa.plan(P,Wa.karte(L0,'Bf4'));
const gut=()=>({b:[{t:'entwickelt'},{t:'greift',f:'f4',z:'c7'}],warum:'Bf4 entwickelt den Läufer und greift den Bauern auf c7 an. Er steht vor der Bauernkette.',
 nicht:[{m:'Nf3',cp:0,f:['Nf6','Bf4'],s:'Nf3 ist spielbar. Lf4 kommt dann einen Zug später.'},{m:'c4',cp:10,f:['e6','Nc3'],s:'c4 ist spielbar. Das ist ein anderes System.'},
  {m:'e3',cp:80,f:['Nf6','c4'],s:'e3 kostet etwa 0,8 Bauern. Danach steht der Läufer c1 hinter der Kette.'}],
 plan:{z:PL.z,f:PL.f,s:'Plan: e3, dann Nf3. Die Pyramide steht.'}});
const pr=e=>Wa.pruefeEintrag(e,{fen:L0,soll:'Bf4',wert:WL,human:H,P:PL});
test('Prüfung eines Eintrags: gültig, und jede Verfälschung fällt auf',()=>{
 assert.deepEqual(pr(gut()),[]);
 const mit=f=>{const e=gut();f(e);return pr(e)};
 assert.ok(mit(e=>e.b[1].z='b7').some(x=>/Baustein stimmt nicht/.test(x)));
 assert.ok(mit(e=>e.warum='Bf4 ist gut.').some(x=>/festen Satz/.test(x)));
 assert.ok(mit(e=>e.b=[]).some(x=>/Zahl der Bausteine/.test(x)));
 // „bester Zug“: bei 15 cp Abstand erlaubt, bei 40 cp nicht
 assert.deepEqual(mit(e=>e.warum+=' Das ist der beste Zug.'),[]);
 assert.ok(Wa.pruefeEintrag({...gut(),warum:gut().warum+' Das ist der beste Zug.'},{fen:L0,soll:'Bf4',wert:{...WL,z:{...WL.z,Nf3:[65,'Nf6','Bf4']}},human:H,P:PL}).some(x=>/bester Zug/.test(x)));
 assert.ok(mit(e=>e.nicht[1].s='c4 ist der beste Zug hier.').some(x=>/bester Zug|Satz passt/.test(x)));
 // Wortwahl nach Verlust, Verlust aus dem Wert, Folge spielbar und aus dem Wert, Auswahl vollständig
 assert.ok(mit(e=>e.nicht[2].s='e3 ist spielbar.').some(x=>/Satz passt nicht/.test(x)));
 assert.ok(mit(e=>e.nicht[2].cp=60).some(x=>/Verlust 60 statt 80/.test(x)));
 assert.ok(mit(e=>e.nicht[0].f=['Nf6','Bh7']).some(x=>/nicht spielbar/.test(x)));
 assert.ok(mit(e=>e.nicht[0].f=['Nf6']).some(x=>/nicht spielbar/.test(x)),'Folge zu kurz');
 assert.ok(mit(e=>e.nicht[0].f=['c5','Bf4']).some(x=>/nicht aus dem Wert/.test(x)));
 assert.ok(mit(e=>e.nicht.pop()).some(x=>/Auswahl anders/.test(x)));
 // Plan aus der Lektion, mit festem Satz; flacher Wert fällt auf
 assert.ok(mit(e=>e.plan.z=['Nf3','e3']).some(x=>/plan weicht/.test(x)));
 assert.ok(mit(e=>e.plan.s='Weiter so.').some(x=>/plan beginnt/.test(x)));
 assert.ok(mit(e=>delete e.plan).some(x=>/plan fehlt/.test(x)));
 assert.ok(Wa.pruefeEintrag(gut(),{fen:L0,soll:'Bf4',wert:{...WL,t:16},human:H,P:PL}).some(x=>/zu flach/.test(x)));
 assert.deepEqual(Wa.pruefeEintrag(gut(),{fen:L0,soll:'Qh7',wert:WL}),['Lektionszug nicht spielbar'])});

// Lektionszug schwächer: Bf4 liegt 70 cp hinter Nf3, also heißen Nf3 und c4 „objektiv stärker“ statt „spielbar“
test('Schwächerer Lektionszug: „stärker“ mit Vorsprung, nie „spielbar“',()=>{
 assert.equal(Wa.nichtSatz('c3',60,150),'c3 ist objektiv stärker, etwa 0,9 Bauern.');
 assert.equal(Wa.nichtSatz('Nf3',0,30),'Nf3 ist spielbar.');assert.equal(Wa.nichtSatz('Nf3',0,31),'Nf3 ist objektiv stärker, etwa 0,3 Bauern.');
 assert.equal(Wa.nichtSatz('e3',80,70),'e3 kostet etwa 0,8 Bauern.');
 // Matt-Werte (±(10000-10n)): kein Abstand in Bauern, sondern ein Matt-Satz
 assert.equal(Wa.nichtSatz('Nxc6',9804,0,[9960,156]),'Nxc6 lässt das Matt aus.');
 assert.equal(Wa.nichtSatz('Qg6',30,0,[9990,9960]),'Qg6 setzt erst in 4 Zügen matt.');
 assert.equal(Wa.nichtSatz('Qh5',0,9700,[300,9970]),'Qh5 ist stärker: Damit setzt du in 3 Zügen matt.');
 assert.equal(Wa.nichtSatz('g4',9800,0,[200,-9980]),'g4 lässt ein Matt zu.');
 assert.equal(Wa.nichtSatz('Kh1',20,0,[-9950,-9970]),'Kh1 ist spielbar.');
 assert.equal(Wa.nichtSatz('Qh7',0,0,[9990,9990]),'Qh7 setzt ebenso schnell matt.');
 assert.equal(Wa.nichtSatz('Qh7',10,0,[9980,9990]),'Qh7 ist stärker: Damit setzt du in einem Zug matt.');
 assert.equal(Wa.nichtSatz('Rd8',10,0,[9990,9980]),'Rd8 setzt erst in 2 Zügen matt.');
 assert.equal(Wa.nichtSatz('Kg1',0,9900,[-9960,40]),'Kg1 ist stärker und wehrt das Matt ab.');
 assert.equal(Wa.nichtSatz('e3',80,70,[10,-70]),'e3 kostet etwa 0,8 Bauern.');
 assert.deepEqual(Wa.roh({t:20,z:{Ng6:[9990],Qg6:[9960,'Qh4']}},'Ng6','Qg6'),[9990,9960]);
 const W70={...WL,z:{...WL.z,Bf4:[-30,'Nf6','e3','e6']}},o={fen:L0,soll:'Bf4',wert:W70,human:H,P:PL};
 assert.equal(Wa.verlust(W70,'Bf4'),70);assert.ok(Wa.melden(W70,'Bf4'));
 const e=gut();e.nicht[0].s='Nf3 ist objektiv stärker, etwa 0,7 Bauern. Lf4 kommt dann einen Zug später.';
 e.nicht[1].s='c4 ist objektiv stärker, etwa 0,6 Bauern. Das ist ein anderes System.';
 assert.deepEqual(Wa.pruefeEintrag(e,o),[]);
 assert.ok(Wa.pruefeEintrag(gut(),o).some(x=>/Nf3: Satz passt nicht/.test(x)));
 const f=gut();f.nicht[0].s='Nf3 ist objektiv stärker, etwa 0,7 Bauern. Nf3 ist spielbar.';f.nicht[1].s=e.nicht[1].s;
 assert.deepEqual(Wa.pruefeEintrag(f,o),['Nf3: „spielbar“, obwohl stärker als der Lektionszug'])});

test('Eintrag zur Karte: nach ID, ohne Daten null',()=>{
 const D={v:Wa.V,e:{[Wa.karte(L0,'Bf4')]:gut()}};assert.equal(Wa.eintrag(D,L0,'Bf4').warum,gut().warum);
 assert.equal(Wa.eintrag(D,L0,'Nf3'),null);assert.equal(Wa.eintrag(null,L0,'Bf4'),null)});
