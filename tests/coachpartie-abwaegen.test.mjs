// CO.11 (PLAN 23): Plan und Engine abwägen. Werte nur aus den Vorratspaketen (vorrat/*.json), keine Rechnung.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import * as Wl from '../widerlegung.js';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const D=lies('repertoire.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const P={};for(const id of ['london','ital','caro','slaw','ander'])P[id]=lies(`vorrat/${id}.json`);
const SYSTEM={london:'london',ital:'ital',caro:'caro',slaw:'slav',ander:'ander'};
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const nie=()=>{throw new Error('keine Rechnung im Browser')};
const q=(id,mehr={})=>({baum,system:SYSTEM[id],...Co.vorratQuellen([P[id]]),rechne:nie,...mehr});
// PLAN 23.5: ein Zug des eigenen Systems bekommt kein abwertendes Wort
const ABWERTEND=/ungenau|Fehler|nicht unter den|Autopilot|nicht im Repertoire/;
const PILOT1='e4 e5 Nf3 Nc6 Bc4 d6 c3 Bg4',PILOT2='e4 e5 Nf3 Nc6 Bc4 d6 c3 Nf6';

test('Pilot 4…Lg4: d3 ist dein Plan, Db3 sieht Stockfish stärker; der Plan steht im ersten Satz',async()=>{
 const f=fen(PILOT1),r=await Co.urteil(f,'d3',q('ital'));
 assert.equal(r.stufe,'bester');assert.equal(r.quelle,'baum');assert.equal(r.abwaegen.plan,'d3');assert.equal(r.abwaegen.stark,'Qb3');
 assert.ok(r.abwaegen.abstand>=Co.K.ABWAEG_CP&&r.abwaegen.abstand<=Co.K.PLAN_MAX_CP,String(r.abwaegen.abstand));
 assert.deepEqual(r.abwaegen.folge,['Na5','Bxf7+','Ke7','Qa3','Kxf7','Qxa5']);
 const S=r.satz.match(/[^.!?]+[.!?]/g).map(x=>x.trim());
 assert.equal(S[0],Co.FEST.plan);assert.ok(S[1].startsWith('Stockfish sieht noch mehr in Qb3, weil'),S[1]);
 assert.ok(!/\d/.test(S[0]));assert.ok(r.satz.includes('d3 deckt den Bauern e4'),r.satz);assert.doesNotMatch(r.satz,ABWERTEND)});

test('Pilot 4…Lg4: Db3 gespielt ist der beste Zug, d3 bleibt dein Plan, beide richtig',async()=>{
 const r=await Co.urteil(fen(PILOT1),'Qb3',q('ital'));
 assert.equal(r.stufe,'bester');assert.equal(r.abwaegen.stark,'Qb3');
 assert.ok(r.satz.includes(Co.fuell(Co.FEST.planStark,{plan:'d3'})),r.satz);assert.ok(r.satz.includes('Qb3 greift sofort zwei Bauern an'),r.satz);
 assert.ok(!r.satz.includes('Dein Repertoire spielt hier'),r.satz)});

test('Pilot 4…Sf6: d3 ist dein Plan, Sg5 stärker; Sg5 gespielt ebenso richtig',async()=>{
 const f=fen(PILOT2),a=await Co.urteil(f,'d3',q('ital')),b=await Co.urteil(f,'Ng5',q('ital'));
 assert.equal(a.stufe,'bester');assert.equal(a.abwaegen.stark,'Ng5');assert.ok(a.satz.startsWith(Co.FEST.plan+' Stockfish sieht noch mehr in Ng5, weil'),a.satz);
 assert.equal(b.stufe,'bester');assert.equal(b.abwaegen.plan,'d3');assert.doesNotMatch(a.satz+b.satz,ABWERTEND)});

test('Ohne Vorrat gilt die Tafel, ohne Rechnung; ein anderer Zug löst keine Abwägung aus',async()=>{
 const f=fen(PILOT1),r=await Co.urteil(f,'d3',{baum,system:'ital',rechne:nie});
 assert.equal(r.abwaegen.stark,'Qb3');assert.ok(r.satz.startsWith(Co.FEST.plan),r.satz);
 assert.equal(Co.abwaegung(f,{baum,system:'ital'},'h3'),null);
 // nach 4…Le7 ist d3 auch Plan, aber kein Zug um 40 Hundertstel stärker: keine Abwägung
 const g=fen('e4 e5 Nf3 Nc6 Bc4 d6 c3 Be7');if(P.ital.k[Co.epd(g)]){const x=Co.abwaegung(g,q('ital'));assert.ok(!x||x.abstand>=Co.K.ABWAEG_CP)}});

test('Tafel: genau die Stellungen aus docs/vorrat-abweichungen.md ab 40 Hundertstel mit Partien, passend zum Vorrat',()=>{
 const doc=fs.readFileSync(new URL('../docs/vorrat-abweichungen.md',import.meta.url),'utf8'),soll=new Set;
 for(const l of doc.split('\n')){const c=l.split('|').map(x=>x.trim());if(!c[1]?.startsWith('`'))continue;if(+c[2]>0&&+c[5]>=Co.K.ABWAEG_CP)soll.add(c[1].replace(/`/g,''))}
 assert.deepEqual([...Object.keys(Co.ABWAEGEN)].sort(),[...soll].sort());assert.equal(soll.size,4);assert.equal(Co.abwaegenTexte().length,37);
 for(const [e,T] of Object.entries(Co.ABWAEGEN)){const p=Object.values(P).find(x=>x.k[e]),z=p.k[e].z,rep=z.find(x=>x.rep),st=z.find(x=>x.m==T.stark);
  assert.equal(rep.m,T.plan,e);assert.equal(st.k,'b',e);assert.equal(rep.d,T.abstand,e);
  assert.deepEqual(Co.vorratQuellen([p]).wert&&Co.abwaegung(e+' 0 1',{...Co.vorratQuellen([p])},T.plan)?.stark,T.stark);
  assert.ok(T.folge.length>=3&&T.folge.length<=6,e);assert.deepEqual(st.f.split(' ').slice(0,T.folge.length),T.folge,e);
  const c=new Chess(e+' 0 1');for(const m of [T.stark,...T.folge])assert.ok(c.move(m),m);
  assert.equal(T.antworten.length,3);for(const t of [T.aufbau,T.gegner,T.beitrag,T.mehr,T.bringt,T.koennen,T.grund,...T.antworten])assert.match(t,/^[A-ZÄÖÜa-h].*[.]$/,t);
  assert.ok(T.mehr.startsWith(`Stockfish sieht noch mehr in ${T.stark}, weil`),T.mehr);assert.doesNotMatch(T.beitrag+T.aufbau,ABWERTEND)}});

// Jede Aussage der Tafel am Brett: Merkmal richtig, die beiden anderen Antworten falsch
test('Tafel am Brett geprüft',()=>{
 const st=(s,zuege=[])=>{const c=new Chess(fen(s));for(const m of zuege)c.move(m);return c};
 const deck=(c,f,farbe)=>c.attackers(f,farbe).sort();
 // 4…Lg4
 let c=st(PILOT1);assert.deepEqual(deck(c,'b7','b'),[]);assert.deepEqual(deck(c,'f7','b'),['e8']);assert.equal(c.get('c8'),undefined);
 c.move('Qb3');assert.ok(deck(c,'b7','w').includes('b3'));assert.ok(c.moves().includes('Na5'));// die Dame kann angegriffen werden
 // „Weiß hat schon mehr Figuren entwickelt“ ist falsch: je zwei Leichtfiguren draußen
 const draussen=(c,w)=>c.board().flat().filter(x=>x&&x.color==w&&'nb'.includes(x.type)&&x.square[1]!=(w=='w'?'1':'8')).length;
 c=st(PILOT1);assert.equal(draussen(c,'w'),2);assert.equal(draussen(c,'b'),2);
 c=st(PILOT1,['d3']);assert.ok(deck(c,'e4','w').includes('d3'));assert.equal(c.get('d2'),undefined);
 assert.ok(st(PILOT1,['Qb3','Na5','Bxf7+','Ke7','Qa3','Kxf7']).moves().includes('Qxa5'));
 // 4…Sf6
 c=st(PILOT2);assert.deepEqual(deck(c,'f7','b'),['e8']);assert.ok(deck(c,'e4','b').includes('f6'));
 c.move('Ng5');assert.deepEqual(deck(c,'f7','w'),['c4','g5']);assert.ok(c.moves().includes('h6')&&c.moves().includes('Nxe4'));
 assert.ok(st(PILOT2,['Ng5','d5','exd5','Na5','Qa4+','Nd7']).moves().includes('Nxf7'));
 // London …c5
 const L1='d4 d5 Bf4 Nf6 e3 Bf5 Nf3 e6 c3 c5';c=st(L1);
 for(const f of ['b5','c6','d7'])assert.equal(c.get(f),undefined,f);assert.equal(c.isAttacked('f4','b'),false);assert.ok(deck(c,'b8','b').length>=1);
 assert.ok(deck(c,'d4','b').includes('c5'));assert.ok(c.moves().includes('Nbd2'));
 c=st(L1,['Nbd2']);for(const f of ['c4','e4'])assert.ok(deck(c,f,'w').includes('d2'),f);
 assert.ok(st(L1,['a3']).moves().includes('Nbd7'));
 // London …h6
 const L2='d4 d5 Bf4 Nf6 e3 Bf5 Nf3 h6';c=st(L2);
 assert.deepEqual(deck(c,'b7','b'),[]);assert.ok(deck(c,'d5','b').length>=1);assert.equal(c.get('e7')?.type,'p');assert.equal(c.get('h7'),undefined);
 c=st(L2);assert.ok(!c.moves().includes('Qb3'));c=st(L2,['c4']);assert.ok(deck(c,'d5','w').includes('c4'));c.move('e6');assert.ok(c.moves().includes('Qb3'));
 c=st(L2,['c4','e6','Qb3']);assert.ok(deck(c,'b7','w').includes('b3'));
 c=st(L2,['Nbd2']);for(const f of ['c4','e4'])assert.ok(deck(c,f,'w').includes('d2'),f)});

// Abnahme CO.11 (e): kein Systemzug bekommt ein abwertendes Wort. Alle eigenen Stellungen der Bäume mit Vorratsknoten: der Zug des
// Repertoires, dazu der Zug des Systems aus den verwandten Stellungen, solange er höchstens PLAN_MAX_CP und kein Material kostet.
test('Kein Systemzug bekommt ein abwertendes Wort (alle Vorratspakete)',async()=>{
 let n=0,sys=0,auto=0;
 for(const [id,p] of Object.entries(P)){const B=baum[p.seite=='w'?'weiss':'schwarz'],Q=q(id);
  for(const [nid,x] of Bm.positionen(B)){if(x.fen.split(' ')[1]!=B.seite||!p.k[Co.epd(x.fen)])continue;const k=Co.knoten(baum,x.fen);if(k?.id!=nid)continue;
   const e=Co.eigenZug(B,B.K[nid],SYSTEM[id]);if(!e)continue;const haupt=Wl.zug(x.fen,e.m)?.san;if(!haupt)continue;
   const r=await Co.urteilKurz(x.fen,haupt,Q);n++;assert.doesNotMatch(r.satz,ABWERTEND,x.pfad.join(' ')+' '+haupt+': '+r.satz);
   const s=Co.systemZug(B,nid);if(!s||s.zug==haupt||!Wl.zug(x.fen,s.zug)||(e.ok||[]).some(o=>Wl.zug(x.fen,o)?.san==s.zug))continue;
   const u=await Co.urteilKurz(x.fen,s.zug,Q);if(!u.fertig)continue;
   if(u.autopilot){auto++;assert.ok(u.abstand>Co.K.PLAN_MAX_CP||['ungenau','fehler'].includes(u.stufe));continue}
   sys++;assert.doesNotMatch(u.satz,ABWERTEND,x.pfad.join(' ')+' '+s.zug+': '+u.satz)}}
 assert.ok(n>500,'Repertoirezüge '+n);assert.ok(sys>0,'Systemzüge '+sys)});

test('Systemzug mit Abstand über 40, ohne Verlust: Plan des Systems statt ungenau; mit Figurverlust bleibt Autopilot',async()=>{
 // gebaute Werte: der Zug des Systems (Bf4 wie gegen …d5, …Sf6, …e6) kostet 60 Hundertstel und kein Material
 const f=fen('d4 e5'),wert=()=>({lines:[{cp:80,pv:['d4e5','b8c6']},{cp:40,pv:['g1f3','e5d4']},{cp:30,pv:['e2e3','e5d4']},{cp:20,pv:['c1f4','b8c6']}]});
 const r=await Co.urteilKurz(f,'Bf4',{baum,wert});
 assert.equal(r.stufe,'spielbar');assert.equal(r.plan.zug,'Bf4');assert.equal(r.autopilot,null);
 assert.equal(r.satz,'Gegen …d5, …Nf6 und …e6 ist Bf4 dein Zug; hier spielt dein Repertoire dxe5. dxe5 ist hier etwa 0,6 Bauern stärker.');
 // in einer Übung (soll) bleibt derselbe Zug der Autopilot
 const u=await Co.urteilKurz(f,'Bf4',{baum,wert,soll:x=>Co.epd(x)==Co.epd(f)?{m:'dxe5',ok:[]}:null});assert.ok(u.autopilot);assert.equal(u.plan,null);assert.equal(u.stufe,'ungenau');
 // dieselbe Stellung, Bf4 verliert den Läufer (…exf4): Autopilot wie im Pflichtfall CO.1
 const v=()=>({lines:[{cp:80,pv:['d4e5','b8c6']},{cp:40,pv:['g1f3','e5d4']},{cp:30,pv:['e2e3','e5d4']},{cp:20,pv:['c1f4','e5f4']}]});
 const a=await Co.urteilKurz(f,'Bf4',{baum,wert:v});assert.ok(a.autopilot);assert.equal(a.plan,null);assert.match(a.satz,/Autopilot/)});
