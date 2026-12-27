import test from 'node:test';import assert from 'node:assert/strict';
import {ART} from '../muster.js';
import {K,kompetenzenFehler,partie} from '../kompetenz.js';
import {URSACHEN,UIDS,SELBST,mittlereZugzeit,diagnose,bestimme,selbst,ursache,zaehle} from '../diagnose.js';

const T=Date.UTC(2026,11,27,12),D=864e5;
// Blitz 3+2, eigene Restzeiten: 20 Züge zu je 10 s (mittlere Zugzeit 10 s)
const ck=Array.from({length:20},(_,i)=>180-8*i);
const spiel=(id,o={})=>({id,sp:'blitz',v:'standard',me:'w',win:'w',at:T-D,mv:Array(40).fill('x').join(' '),t0:180,inc:2,ck,...o});
const G=spiel('g1');
// Fehler mit reichlich Zeit (Restzeit 120 s, Zugzeit 10 s), ohne Schlagzug
const fehl=(art,o={})=>({id:'g1',fen:'x',san:'Nf3',art,ph:'mitte',vor:50,nach:-250,zug:8,rest:120,dauer:10,...o});
const ur=(e,...g)=>diagnose(e,...(g.length?g:[G])).ur;   // ur(e): mit Partie G, ur(e, undefined): ohne Partie

test('Liste: elf Ursachen, eindeutig, Selbstauskunft nur mit Kennungen der Liste',()=>{assert.equal(URSACHEN.length,11);assert.equal(new Set(UIDS).size,11);
 for(const s of SELBST)assert.ok(s.id==null||UIDS.includes(s.id),s.text);assert.equal(SELBST.filter(s=>s.id==null).length,1)});

test('Mittlere Zugzeit aus der Uhr der Partie, ohne Uhr null',()=>{assert.equal(mittlereZugzeit(G),10);
 assert.equal(mittlereZugzeit({ck:[180,178,170,160],inc:2}),26/3);assert.equal(mittlereZugzeit({ck:[180]}),null);assert.equal(mittlereZugzeit({}),null);assert.equal(mittlereZugzeit(null),null)});

test('zeitnot: Restzeit unter 30 s oder unter 10 % der Grundzeit',()=>{assert.equal(ur(fehl('einsteller',{rest:29})),'zeitnot');
 assert.equal(ur(fehl('einsteller',{rest:30})),'nicht_gesehen');
 const lang=spiel('g1',{t0:600,ck:ck.map(x=>x+420)});assert.equal(ur(fehl('einsteller',{rest:59}),lang),'zeitnot');assert.equal(ur(fehl('einsteller',{rest:60}),lang),'nicht_gesehen');
 assert.match(diagnose(fehl('stellung',{rest:59}),lang).grund,/10 % der Grundzeit von 600 s/)});

test('vorschnell: Zugzeit bis 2 s oder unter 40 % der mittleren Zugzeit, Restzeit nicht knapp',()=>{assert.equal(ur(fehl('drohung',{dauer:2})),'vorschnell');
 assert.equal(ur(fehl('drohung',{dauer:3.9})),'vorschnell');assert.equal(ur(fehl('drohung',{dauer:4})),'nicht_gesehen');
 assert.equal(ur(fehl('drohung',{dauer:1,rest:20})),'zeitnot','Zeitnot geht vor');
 assert.match(diagnose(fehl('chance',{dauer:3}),G).grund,/mittleren Zugzeit von 10 s/)});

test('gier: Fehlzug schlägt, Art einsteller, aufgemacht oder matt',()=>{for(const a of ['einsteller','aufgemacht','matt'])assert.equal(ur(fehl(a,{san:'Bxf7+'})),'gier',a);
 assert.equal(ur(fehl('drohung',{san:'Bxf7'})),'nicht_gesehen','drohung ist keine Gier');assert.equal(ur(fehl('einsteller',{san:'Bf7'})),'nicht_gesehen');
 assert.equal(ur(fehl('einsteller',{san:'exd6'})),'gier','auch en passant');assert.equal(ur(fehl('einsteller',{san:'Bxf7',rest:10})),'zeitnot','Zeit geht vor')});

test('nicht_gesehen: einsteller, drohung, aufgemacht, matt ohne Regel darüber',()=>{for(const a of ['einsteller','drohung','aufgemacht','matt'])assert.equal(ur(fehl(a)),'nicht_gesehen',a)});

test('nicht_gesucht: chance und geschenk',()=>{for(const a of ['chance','geschenk'])assert.equal(ur(fehl(a,{san:'Qxd5'})),'nicht_gesucht',a)});

test('verwertet_nicht: ab +300 auf unter +100, Grenzfälle',()=>{assert.equal(ur(fehl('stellung',{vor:400,nach:50})),'verwertet_nicht');
 assert.equal(ur(fehl('stellung',{vor:300,nach:99})),'verwertet_nicht');assert.equal(ur(fehl('stellung',{vor:299,nach:50})),'plan_fehlt');assert.equal(ur(fehl('stellung',{vor:400,nach:100})),'plan_fehlt');
 assert.equal(ur(fehl('einsteller',{vor:400,nach:50})),'nicht_gesehen','Reihenfolge der Tabelle');
 assert.deepEqual(diagnose(fehl('einsteller',{vor:400,nach:50}),G).hypothesen.map(h=>h.id),['nicht_gesehen','verwertet_nicht']);
 assert.equal(ur(fehl(undefined,{vor:500,nach:0})),'verwertet_nicht','braucht keine Art')});

test('plan_fehlt: Art stellung ohne Regel darüber, in jeder Phase',()=>{for(const ph of ['auf','mitte','end'])assert.equal(ur(fehl('stellung',{ph})),'plan_fehlt',ph)});

test('falsch_bewertet, verwechselt, nicht_vorstellbar: nie abgeleitet, nur aus der Selbstauskunft',()=>{const nur=['falsch_bewertet','verwechselt','nicht_vorstellbar'];
 assert.deepEqual(URSACHEN.filter(u=>!u.ableitbar&&u.id!='unbekannt').map(u=>u.id),nur);
 for(const a of [...Object.keys(ART),'gut',undefined])for(const san of ['Nf3','Nxf3'])for(const o of [{},{rest:10},{dauer:1},{vor:400,nach:0},{rest:undefined,dauer:undefined}])for(const g of [G,undefined]){
  const d=diagnose(fehl(a,{san,...o}),g);assert.ok(!nur.includes(d.ur),a);for(const h of d.hypothesen)assert.ok(URSACHEN.find(u=>u.id==h.id).ableitbar,h.id)}
 for(const id of nur){const e=selbst(bestimme(fehl('einsteller'),G),id);assert.equal(e.us,id);assert.equal(ursache(e,G),id)}});

test('unbekannt: keine Regel passt, kein Fehler',()=>{assert.equal(ur(fehl('neu')),'unbekannt');assert.equal(diagnose(fehl('neu'),G).grund,'Keine Regel passt.');
 assert.equal(ur(fehl('gut')),'unbekannt');assert.equal(diagnose(null,G).ur,'unbekannt')});

test('Ohne Uhr oder ohne Partie: unbekannt statt einer Zeit-Ursache',()=>{const e=fehl('einsteller',{rest:10});
 assert.equal(ur(e),'zeitnot');assert.equal(ur(e,undefined),'unbekannt','ohne Partie');assert.match(diagnose(e).grund,/Ohne Partie/);
 assert.equal(ur(fehl('einsteller',{dauer:1}),undefined),'unbekannt','zu schnell ohne Partie');
 const ohneUhr=spiel('g1',{ck:undefined,t0:undefined,inc:undefined}),e0=fehl('einsteller',{rest:undefined,dauer:undefined});
 assert.equal(ur(e0,ohneUhr),'unbekannt','ohne Uhr');assert.match(diagnose(e0,ohneUhr).grund,/Ohne Uhr/);
 assert.deepEqual(diagnose(e0,ohneUhr).hypothesen.map(h=>h.id),['nicht_gesehen'],'Hypothesen bleiben sichtbar');
 assert.equal(ur(fehl('einsteller',{rest:40}),spiel('g1',{t0:undefined})),'unbekannt','ohne Grundzeit nicht zu entscheiden');
 assert.equal(ur(fehl('einsteller',{rest:20}),spiel('g1',{t0:undefined})),'zeitnot','unter 30 s auch ohne Grundzeit');
 assert.equal(ur(fehl('einsteller',{dauer:undefined,zug:1,rest:178})),'unbekannt','erster eigener Zug: keine Zugzeit');
 assert.equal(ur(fehl('einsteller',{dauer:5}),spiel('g1',{ck:undefined})),'unbekannt','Zugzeit ohne Zugzeiten der Partie')});

test('Uhr nachträglich: Restzeit und Zugzeit aus der Partie',()=>{const e=fehl('einsteller',{rest:undefined,dauer:undefined,zug:10}),mit=(i,x)=>spiel('g1',{ck:ck.map((y,j)=>j==i?x:y)});
 assert.equal(ur(e),'nicht_gesehen');assert.equal(ur(e,mit(9,25)),'zeitnot');
 assert.equal(ur(e,mit(9,ck[8]+1)),'vorschnell','Zugzeit 1 s: eine Sekunde verbraucht, zwei dazu');assert.equal(ur(fehl('einsteller',{rest:undefined,dauer:undefined,zug:30})),'unbekannt','Zug nach dem Ende der Uhr')});

test('Selbstauskunft überstimmt die Hypothese, „weiß nicht“ lässt sie stehen',()=>{const e=bestimme(fehl('einsteller',{san:'Bxf7'}),G);assert.equal(e.ur,'gier');
 const s=selbst(e,'falsch_bewertet');assert.equal(ursache(s,G),'falsch_bewertet');assert.equal(e.us,undefined,'Kopie');
 const z=selbst(e,'zeitnot');assert.equal(ursache(z,G),'zeitnot');assert.ok(kompetenzenFehler(z).includes('zeit'));assert.ok(!kompetenzenFehler(e).includes('zeit'));
 for(const w of [null,undefined,'unbekannt']){const x=selbst(s,w);assert.equal('us' in x,false);assert.equal(ursache(x,G),'gier')}
 assert.throws(()=>selbst(e,'langeweile'),/nicht in der Liste/);
 assert.equal(ursache(selbst(fehl('einsteller'),'vorschnell')),'vorschnell','auch ohne Partie');
 assert.equal(ursache({...e,ur:'unbekannt'},G),'gier','alte Hypothese ohne Partie wird neu abgeleitet');assert.equal(ursache({...e,ur:'quatsch'},G),'gier')});

test('Selbstauskunft wirkt im Kompetenzmodell: unbekannte Ursache zählt halb als übbar',()=>{const P=[spiel('g1')],e=fehl('einsteller',{ur:'unbekannt'});
 assert.equal(partie(P,[e]).sicherheit.klassen.blitz.uebbar,K.UEBBAR_UNBEKANNT);assert.equal(partie(P,[selbst(e,'falsch_bewertet')]).sicherheit.klassen.blitz.uebbar,1);
 assert.equal(partie(P,[selbst(e,null)]).sicherheit.klassen.blitz.uebbar,K.UEBBAR_UNBEKANNT)});

test('Zählung: je Ursache und Kompetenz, Priorität mit Anteil der letzten 30 Partien',()=>{const P=[],F=[];
 // 40 Partien: die 10 alten mit je einem schlagenden Einsteller (gier), die 30 jüngsten mit je einer verpassten Chance, die jüngsten 6 dazu mit Zeitnot
 for(let i=0;i<40;i++){const id='p'+i;P.push(spiel(id,{at:T-(40-i)*D}));
  F.push(i<10?fehl('einsteller',{id,san:'Bxf7',vor:0,nach:-900}):fehl('chance',{id,vor:0,nach:-200}));if(i>=34)F.push(fehl('drohung',{id,rest:10,vor:0,nach:-400}))}
 P.push(spiel('b1',{sp:'bullet'}));F.push(fehl('einsteller',{id:'b1'}));F.push(fehl('einsteller',{id:'fehlt'}));F.push({...fehl('gut',{id:'p0'})});
 const z=zaehle(F,P);assert.equal(z.n,46,'ohne Bullet, ohne Partie, ohne gut');
 assert.deepEqual([z.ursachen.gier.n,z.ursachen.nicht_gesucht.n,z.ursachen.zeitnot.n],[10,30,6]);
 assert.deepEqual([z.ursachen.gier.verlust,z.ursachen.nicht_gesucht.verlust,z.ursachen.zeitnot.verlust],[900,200,400]);
 assert.equal(z.ursachen.gier.anteil,0,'nur alte Partien');assert.equal(z.ursachen.nicht_gesucht.anteil,r3(30/36));assert.equal(z.ursachen.zeitnot.anteil,r3(6/36));
 assert.equal(z.ursachen.gier.prio,0);assert.equal(z.ursachen.nicht_gesucht.prio,r3(30*200*r3(30/36)));
 assert.deepEqual(z.rang,['nicht_gesucht','zeitnot','gier']);
 assert.deepEqual(z.kompetenzen.sicherheit,{gier:10});assert.deepEqual(z.kompetenzen.taktik,{nicht_gesucht:30});assert.deepEqual(z.kompetenzen.drohung,{zeitnot:6});assert.deepEqual(z.kompetenzen.zeit,{zeitnot:6});
 assert.equal(z.ursachen.falsch_bewertet.n,0);assert.equal(z.ursachen.falsch_bewertet.verlust,null)});

test('Zählung: Selbstauskunft und unbekannt, unbekannt ohne Rang',()=>{const P=[spiel('g1'),spiel('g2',{ck:undefined,t0:undefined})];
 const F=[selbst(fehl('einsteller',{san:'Bxf7'}),'verwechselt'),fehl('einsteller',{id:'g2',rest:undefined,dauer:undefined})];
 const z=zaehle(F,P);assert.equal(z.ursachen.verwechselt.n,1);assert.equal(z.ursachen.gier.n,0);assert.equal(z.ursachen.unbekannt.n,1);
 assert.deepEqual(z.rang,['verwechselt']);assert.deepEqual(zaehle([],[]),{...zaehle([],[]),n:0,rang:[]})});

const r3=x=>Math.round(x*1e3)/1e3;
