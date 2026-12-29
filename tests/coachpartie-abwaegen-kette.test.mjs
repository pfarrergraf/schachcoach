// CO.11 (c), Sprache in „Warum?“ (kette): an den Abwägestellungen die Abwägung statt „für dein Repertoire zählt das nicht“, der Plan
// vorn, die Zahl höchstens im Satz danach; ein Zug des Systems, der nichts verliert, ist nie „nicht unter den besten“. Werte aus den
// Vorratspaketen oder gebaut, keine Rechnung.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import * as Wl from '../widerlegung.js';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const D=lies('repertoire.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const P={};for(const id of ['london','ital','caro','slaw','ander'])P[id]=lies(`vorrat/${id}.json`);
const SYSTEM={london:'london',ital:'ital',caro:'caro',slaw:'slav',ander:'ander'};
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const nie=()=>{throw new Error('keine Rechnung im Browser')};
const q=(id,mehr={})=>({baum,system:SYSTEM[id],...Co.vorratQuellen([P[id]]),rechne:nie,...mehr});
const ABWERTEND=/ungenau|Fehler|nicht unter den|Autopilot|nicht im Repertoire|Gesucht war|Gut, aber/;
const PILOT1='e4 e5 Nf3 Nc6 Bc4 d6 c3 Bg4',PILOT2='e4 e5 Nf3 Nc6 Bc4 d6 c3 Nf6';
const T1=Co.ABWAEGEN[Co.epd(fen(PILOT1))],T2=Co.ABWAEGEN[Co.epd(fen(PILOT2))];
// der Plan gleich nach der Folge, Satz mit Zahl (Bauern) erst danach; kein Satz der Rangliste und kein „zählt nicht“
const planVorn=(S,mehr)=>{const i=S.indexOf(Co.FEST.plan),z=S.findIndex(x=>/Bauern/.test(x));
 assert.equal(i,S[0].startsWith('So geht es')?1:0,S.join('\n'));assert.equal(S[i+1],mehr,S.join('\n'));assert.ok(z<0||z>i,S.join('\n'));
 assert.ok(!S.some(x=>x.startsWith('Am stärksten')||x.startsWith('Danach kommen')||x.includes('zählt das nicht')),S.join('\n'));
 for(const x of S)assert.doesNotMatch(x,ABWERTEND,x)};

test('kette, Pilot 4…Lg4: d3 als Zug des Repertoires – Folge, dann „Das ist dein Plan.“ und warum Stockfish Db3 sieht',async()=>{
 const k=await Co.kette(fen(PILOT1),'d3',q('ital'),{mass:'baum'});
 assert.ok(k.saetze[0].startsWith('So geht es nach d3 weiter'),k.saetze[0]);planVorn(k.saetze,T1.mehr)});

test('kette, Pilot 4…Lg4: Db3 gespielt – bester Zug, d3 bleibt dein Plan, was Db3 sofort bringt',async()=>{
 const k=await Co.kette(fen(PILOT1),'Qb3',q('ital'));const S=k.saetze,i=S.indexOf(Co.FEST.bester);
 assert.ok(i>=0,S.join('\n'));assert.deepEqual(S.slice(i,i+3),[Co.FEST.bester,Co.fuell(Co.FEST.planStark,{plan:'d3'}),T1.bringt]);
 assert.ok(!S.some(x=>x.startsWith('Dein Zug Qb3 steht')),S.join('\n'));for(const x of S)assert.doesNotMatch(x,ABWERTEND,x)});

test('kette, Pilot 4…Sf6: d3 dein Plan (Sg5 stärker), Sg5 gespielt ebenso richtig',async()=>{
 const a=await Co.kette(fen(PILOT2),'d3',q('ital'),{mass:'baum'});planVorn(a.saetze,T2.mehr);
 const b=await Co.kette(fen(PILOT2),'Ng5',q('ital'));assert.ok(b.saetze.includes(Co.fuell(Co.FEST.planStark,{plan:'d3'})),b.saetze.join('\n'));
 assert.ok(b.saetze.includes(T2.bringt));for(const x of b.saetze)assert.doesNotMatch(x,ABWERTEND,x)});

test('kette ohne Vorrat: die Tafel trägt die Abwägung, ohne Rechnung',async()=>{
 const k=await Co.kette(fen(PILOT1),'d3',{baum,system:'ital',rechne:nie},{mass:'baum'});
 assert.deepEqual(k.saetze,[Co.FEST.plan,T1.mehr])});

test('kette, Zug des Repertoires ohne Tafel: bis PLAN_MAX_CP Plan und Abstand, darüber wie bisher',async()=>{
 // 1.d4 e5: das Repertoire spielt dxe5; gebaute Werte, Nf3 vorn
 const f=fen('d4 e5'),w=d=>()=>({lines:[{cp:80,pv:['g1f3','e5d4']},{cp:80-d,pv:['d4e5','b8c6']},{cp:20,pv:['e2e3','e5d4']}]});
 const a=await Co.kette(f,'dxe5',{baum,wert:w(60),rechne:nie},{mass:'baum'});
 assert.deepEqual(a.saetze.slice(-2),[Co.FEST.plan,Co.fuell(Co.FEST.planMehr,{zug:'Nf3',cp:'0,6'})]);
 const b=await Co.kette(f,'dxe5',{baum,wert:w(150),rechne:nie},{mass:'baum'});
 assert.equal(b.saetze.at(-1),Co.fuell(Co.FEST.kRep,{best:'Nf3',cp:'1,5'}));
 // in der Übung (mass linie) bleibt der Satz der Übung
 const c=await Co.kette(f,'dxe5',{baum,wert:w(60),rechne:nie},{mass:'linie'});assert.equal(c.saetze.at(-1),Co.fuell(Co.FEST.kLinie,{best:'Nf3',zug:'dxe5',cp:'0,6'}))});

test('kette, Zug des Systems außerhalb der drei besten: wo er dein Zug ist, nie „nicht unter den besten“; Übung und Figurverlust wie bisher',async()=>{
 // wie tests/coachpartie-abwaegen.test.mjs: Bf4 (dein Zug gegen …d5, …Sf6, …e6) kostet nach 1.d4 e5 60 Hundertstel und kein Material
 const f=fen('d4 e5'),lin=s=>()=>({lines:[{cp:80,pv:['d4e5','b8c6']},{cp:40,pv:['g1f3','e5d4']},{cp:30,pv:['e2e3','e5d4']},{cp:20,pv:['c1f4',s]}]});
 const k=await Co.kette(f,'Bf4',{baum,wert:lin('b8c6'),rechne:nie});
 assert.deepEqual(k.saetze.slice(-2),['Gegen …d5, …Nf6 und …e6 ist Bf4 dein Zug; hier spielt dein Repertoire dxe5.','dxe5 ist hier etwa 0,6 Bauern stärker.']);
 for(const x of k.saetze)assert.doesNotMatch(x,ABWERTEND,x);
 const nicht=Co.fuell(Co.FEST.kNicht,{zug:'Bf4',n:3});
 const u=await Co.kette(f,'Bf4',{baum,wert:lin('b8c6'),rechne:nie,soll:x=>Co.epd(x)==Co.epd(f)?{m:'dxe5',ok:[]}:null});assert.equal(u.saetze.at(-1),nicht);
 const v=await Co.kette(f,'Bf4',{baum,wert:lin('e5f4'),rechne:nie});assert.equal(v.saetze.at(-1),nicht)});

test('planZug: Zug des Baums, Zug des Systems, sonst null; über PLAN_MAX_CP oder mit Materialverlust null',()=>{
 const f=fen('d4 e5');
 assert.equal(Co.planZug(baum,f,'dxe5',{abstand:0}),'baum');assert.equal(Co.planZug(baum,f,'Bf4',{abstand:60,pv:['c1f4','b8c6']}),'system');
 assert.equal(Co.planZug(baum,f,'Bf4',{abstand:60,pv:['c1f4','e5f4']}),null);assert.equal(Co.planZug(baum,f,'Bf4',{abstand:Co.K.PLAN_MAX_CP+1}),null);
 assert.equal(Co.planZug(baum,f,'h4',{abstand:10}),null);assert.equal(Co.planZug(baum,f,'Bf4',{}),null)});

test('kette: kein Zug des Repertoires und kein Systemzug bekommt ein abwertendes Wort (alle Vorratspakete)',async()=>{
 let n=0,sys=0;
 for(const [id,p] of Object.entries(P)){const B=baum[p.seite=='w'?'weiss':'schwarz'],Q=q(id);
  for(const [nid,x] of Bm.positionen(B)){if(x.fen.split(' ')[1]!=B.seite||!p.k[Co.epd(x.fen)])continue;const k=Co.knoten(baum,x.fen);if(k?.id!=nid)continue;
   const e=Co.eigenZug(B,B.K[nid],SYSTEM[id]);if(!e)continue;const haupt=Wl.zug(x.fen,e.m)?.san;if(!haupt)continue;
   const r=await Co.kette(x.fen,haupt,Q,{mass:'baum'});n++;for(const t of r.saetze)assert.doesNotMatch(t,ABWERTEND,x.pfad.join(' ')+' '+haupt+': '+t);
   const s=Co.systemZug(B,nid);if(!s||s.zug==haupt||!Wl.zug(x.fen,s.zug)||(e.ok||[]).some(o=>Wl.zug(x.fen,o)?.san==s.zug))continue;
   const u=await Co.urteilKurz(x.fen,s.zug,Q);if(!u.fertig||u.autopilot||!['spielbar','ungenau','fehler'].includes(u.stufe))continue;
   const v=await Co.kette(x.fen,s.zug,Q);sys++;for(const t of v.saetze)assert.doesNotMatch(t,/nicht unter den/,x.pfad.join(' ')+' '+s.zug+': '+t)}}
 assert.ok(n>500,'Repertoirezüge '+n);assert.ok(sys>0,'Systemzüge '+sys)});
