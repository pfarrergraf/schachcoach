// KZ.11 (b) Rätsel: fünf Aufgaben aus kinder/aufgaben.json am Stück, nur Gelerntes, Schwierigkeit steigt und fällt, falsch Gelöstes kommt
// wieder (Karten 'r|…', getrennt von den Lektionen). Nur erfundene Daten („Kind A“).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as K from '../kinder/ansicht.js';import * as L from '../kinder/lauf.js';import * as KS from '../kinder/stufen.js';import * as V from '../voice.js';
import {Chess} from '../chess.js';import * as Zu from '../zugang.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const S=await K.ladeStufen(KS,n=>json(KS.DATEIEN[n])),A=json('kinder/aufgaben.json');
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
const stand=o=>({...K.lesen(speicher()),einstieg:'ja',pruefung:{ergebnis:{stufe:3,kann:[]}},stufe:3,...o});
const mitStand=o=>speicher({[Zu.sk(K.STAND)]:JSON.stringify(stand(o))});
// Lösung je Stellung vor einem Zug des Kindes (aus allen Rätseln, dazu die eigenen)
const LOES=new Map;const lerne=(fen,zuege)=>{const C=new Chess(fen);zuege.split(' ').forEach((u,i)=>{const f=C.fen(),m=C.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(i%2)LOES.set(f,m.san)})};
for(const l of Object.values(A.themen))for(const[,fen,z]of l)lerne(fen,z);
const falscherZug=(fen,soll)=>new Chess(fen).moves().find(m=>m.replace(/[+#]/g,'')!==soll.replace(/[+#]/g,'')&&!m.endsWith('#'));

// Bühne wie tests/kz11.test.mjs; das Kind antwortet nach wie(fen, soll, n) (n: Zahl der Eingaben bisher)
function buehne({st,jetzt=()=>new Date(2027,2,1,9).getTime(),wie=(f,s)=>s,aufgaben=A}){const log={say:[],ask:[],start:null,tab:null,seite:null,satz:null,stufen:[],ids:[],eingaben:0};
 let knoepfe=[],zug=null;
 const B={el:{addEventListener(){},removeEventListener(){}},set(fen){B.fen=fen},arrows(l){B.pfeile=l},hint(){},at:e=>e.sq,draw(){},can:null};
 const kind=()=>{const soll=LOES.get(B.fen);assert.ok(soll,'unbekannte Stellung '+B.fen);zug({m:{san:wie(B.fen,soll,log.eingaben++)}})};
 const c={B,say:t=>log.say.push(t),ask:t=>t&&log.ask.push(t),pause:async()=>{},alive:()=>{},tab:t=>{log.tab=t},start:(t,fn)=>{log.start=t;return fn()},
  acts:l=>{knoepfe=l.filter(Boolean);if(knoepfe.some(x=>x[0]===L.KNOPF.spaeter))setTimeout(kind,0)},input:()=>new Promise(r=>{zug=r}),
  choose:async l=>{const t=l.map(x=>x[0]);if(t.includes(L.KNOPF.weiter))return 1;return l.find(x=>x[2])?.[1]??l[0][1]}};
 return{log,c,h:{app:()=>c,S,gruppe:'k8',st,rate:()=>1,jetzt,rng:()=>0,aufgaben,seite:(f,satz)=>{log.seite=f;log.satz=satz}}}}
const raetselStand=st=>K.lesen(st).raetsel;
const karten=st=>L.kartenLesen(st).karten;

test('KZ.11b gelernt: Stufe darunter, Prüfung, alle Lektionen eines Themas; sonst nichts',()=>{
 assert.deepEqual(L.raetselThemen(stand({einstieg:'nein',pruefung:null,stufe:0}),S,'k8'),[]);
 assert.deepEqual(L.raetselThemen(stand({}),S,'k8'),['ungedeckt'],'Stufe 3: die Themen der Stufe 2');
 assert.deepEqual(L.raetselThemen(stand({pruefung:{ergebnis:{stufe:3,kann:['gabel']}}}),S,'k8'),['ungedeckt','gabel']);
 const M=S.lektionen(3,'k8').filter(l=>l.thema==='matt1');assert.ok(M.length>1);
 assert.deepEqual(L.raetselThemen(stand({fertig:{[M[0].id]:'2027-03-01'}}),S,'k8'),['ungedeckt'],'eine Lektion von zweien reicht nicht');
 assert.deepEqual(L.raetselThemen(stand({fertig:Object.fromEntries(M.map(l=>[l.id,'2027-03-01']))}),S,'k8'),['matt1','ungedeckt']);
 assert.deepEqual(L.raetselThemen(stand({stufe:5}),S,'k8'),L.raetselThemen(stand({stufe:5}),S,'k8').filter(t=>Object.keys(A.themen).includes(t)));
 assert.equal(L.raetselThemen(stand({stufe:5}),S,'k8').length,8,'ab Stufe 5 alle acht Themen')});

test('KZ.11b noch nichts gelernt: ruhiger Satz statt eines Bretts',async()=>{const st=mitStand({einstieg:'nein',pruefung:null,stufe:0}),{log,h}=buehne({st});
 await L.aufgaben(h);assert.equal(log.start,null);assert.equal(log.tab,'home');assert.equal(log.satz,K.BALD.aufgaben);assert.match(log.seite(),/Rätsel/)});

test('KZ.11b fünf Rätsel, alle gleich gelöst: nur Gelerntes, Schwierigkeit steigt, keine Karte',async()=>{
 const st=mitStand({pruefung:{ergebnis:{stufe:3,kann:['gabel']}}}),{log,c,h}=buehne({st});const lo=L.raetselLoesen;
 await L.aufgaben(h);assert.equal(log.start,'Rätsel');assert.equal(log.tab,'home');
 const gezeigt=log.ask.filter(t=>Object.values(L.RSATZ.auftrag).includes(t));assert.equal(new Set(gezeigt).size,2,'nur die Aufträge zu ungedeckt und gabel');
 assert.ok(gezeigt.every(t=>t===L.RSATZ.auftrag.ungedeckt||t===L.RSATZ.auftrag.gabel));
 assert.equal(log.eingaben,10,'jedes Rätsel hat zwei Züge des Kindes');
 assert.equal(log.say.filter(t=>t.startsWith('Richtig.')).length,5);
 assert.equal(raetselStand(st).stufe,5);assert.equal(raetselStand(st).gesehen.length,5);
 assert.deepEqual(Object.keys(karten(st)),[],'richtig Gelöstes wird keine Karte');
 assert.ok(log.say.includes(L.RSATZ.fertig),'Schluss ohne Zahl');assert.ok(!log.say.some(t=>/\d/.test(t)),'keine Zahl in den Sätzen')});

test('KZ.11b Schwierigkeit: erst leicht, dann je Antwort; neue Rätsel derselben Stufe ohne Wiederholung',()=>{
 const r1=L.raetselWahl(A,['ungedeckt','gabel'],1,[],[],()=>0);assert.equal(r1.stufe,1);assert.equal(r1.thema,'ungedeckt');
 const r2=L.raetselWahl(A,['ungedeckt','gabel'],1,[],[r1],()=>0);assert.equal(r2.thema,'gabel','Themen wechseln sich ab');
 const r3=L.raetselWahl(A,['ungedeckt','gabel'],1,[r1.id],[],()=>0);assert.notEqual(r3.id,r1.id,'Gesehenes kommt nicht gleich wieder');
 const alle=A.themen.ungedeckt.filter(x=>x[3]===4).map(x=>x[0]);assert.equal(L.raetselWahl(A,['ungedeckt'],4,alle,[],()=>0).stufe,4,'ist alles gesehen, geht es von vorn los');
 assert.equal(L.neueStufe(1,{fehl:0}),2);assert.equal(L.neueStufe(3,{fehl:1}),3);assert.equal(L.neueStufe(3,{fehl:2,gezeigt:true}),2);
 assert.equal(L.neueStufe(5,{fehl:0}),5);assert.equal(L.neueStufe(1,{gezeigt:true,fehl:2}),1)});

test('KZ.11b immer falsch: Lösung auf dem Brett, Schwierigkeit fällt, Karten kommen morgen zuerst, nicht in Lektion und Elternseite',async()=>{
 const st=mitStand({raetsel:{stufe:3,gesehen:[]}}),wie=(f,s)=>falscherZug(f,s);let b=buehne({st,wie});
 await L.aufgaben(b.h);assert.equal(b.log.tab,'home');
 assert.equal(raetselStand(st).stufe,1,'drei, zwei, eins, eins, eins');
 assert.equal(b.log.say.filter(t=>t.startsWith(L.SATZ.falsch+' '+L.SATZ.hilfe)).length,5,'erst Hilfe');
 assert.equal(b.log.say.filter(t=>t.startsWith(L.SATZ.zeigen)).length,5,'dann die Lösung');
 assert.ok(b.log.say.includes(L.RSATZ.fertig+' '+L.RSATZ.wieder));
 const k=karten(st),ids=Object.keys(k);assert.equal(ids.length,5);assert.ok(ids.every(id=>id.startsWith('r|')&&k[id].typ==='raetsel'&&k[id].a.fen&&k[id].a.zuege.length));
 const heute=new Date(2027,2,1,9).getTime(),morgen=new Date(2027,2,2,9).getTime();
 assert.equal(L.raetselKarten(L.kartenLesen(st),heute).length,0,'heute nicht mehr');assert.equal(L.raetselKarten(L.kartenLesen(st),morgen).length,L.WDH);
 assert.equal(L.faellige(L.kartenLesen(st),morgen).length,0,'nicht in der Wiederholung der Lektionen');
 assert.equal(K.elternDaten({stand:K.lesen(st),S,gruppe:'k8',karten:L.kartenLesen(st),heute:'2027-03-02'}).wdh,0,'nicht als Lektionshilfe gezählt');
 // am nächsten Tag: zuerst die zwei fälligen, dabei richtig gelöst; die Schwierigkeit bleibt davon unberührt
 const faellig=L.raetselKarten(L.kartenLesen(st),morgen).map(([id,c])=>c.a.fen);b=buehne({st,jetzt:()=>morgen});const erste=[];
 const B0=b.c.B.set;b.c.B.set=(fen,o)=>{if(!erste.length||erste.at(-1)!==fen)erste.push(fen);B0(fen,o)};
 await L.aufgaben(b.h);
 assert.equal(erste[0],faellig[0]);assert.ok(erste.includes(faellig[1]));assert.ok(b.log.say.includes(L.SATZ.frueher));assert.ok(b.log.say.includes(L.SATZ.neu));
 assert.equal(raetselStand(st).stufe,4,'nur die drei neuen zählen: eins, zwei, drei, vier');
 const tagM=Object.values(karten(st)).find(c=>c.a.fen===faellig[0]).l;assert.ok(faellig.every(f=>Object.values(karten(st)).find(c=>c.a.fen===f).f>tagM),'richtig wiederholt: später fällig');
 assert.equal(L.raetselKarten(L.kartenLesen(st),morgen).length,L.WDH,'übrige drei: weiter fällig, höchstens zwei je Runde')});

test('KZ.11b mit Hilfe gelöst: Schwierigkeit bleibt, Karte entsteht',async()=>{const st=mitStand({raetsel:{stufe:2,gesehen:[]}});
 const wie=(f,s,n)=>n===0?falscherZug(f,s):s,{log,h}=buehne({st,wie});await L.aufgaben(h);
 assert.equal(raetselStand(st).stufe,5,'zwei (Hilfe), drei, vier, fünf, fünf');assert.equal(Object.keys(karten(st)).length,1);
 assert.ok(log.say.includes(L.SATZ.falsch+' '+L.SATZ.hilfe)&&log.say.includes(L.RSATZ.figur),'Hilfe in zwei Blasen')});

test('KZ.11b zwei Züge: der zweite zählt; bei Matt gilt jeder Mattzug',async()=>{
 const r=L.raetselWahl(A,['gabel'],1,[],[],()=>0);assert.equal(r.zuege.length,4);
 let n=0;const{c}=buehne({st:speicher(),wie:(f,s)=>++n===1?s:falscherZug(f,s)});const e=await L.raetselLoesen(c,r,'k8');
 assert.deepEqual({ok:e.ok,gezeigt:e.gezeigt,fehl:e.fehl},{ok:false,gezeigt:true,fehl:2});assert.ok(c.B.pfeile!==undefined);
 // eigenes Rätsel mit zwei Mattzügen: Tc8# und Td8#
 const fen='7k/p5pp/8/8/8/8/8/2RR2K1 b - - 0 1';lerne(fen,'a7a6 c1c8');
 const{c:c2,log}=buehne({st:speicher(),wie:()=> 'Rd8#'});const e2=await L.raetselLoesen(c2,{id:'x',thema:'matt1',fen,zuege:['a7a6','c1c8']},'k8');
 assert.deepEqual({ok:e2.ok,fehl:e2.fehl},{ok:true,fehl:0});assert.ok(log.say.includes('Richtig. '+L.RSATZ.warum.matt1));
 const{c:c3}=buehne({st:speicher(),wie:()=> 'Rd8#'});const e3=await L.raetselLoesen(c3,{id:'y',thema:'gabel',fen,zuege:['a7a6','c1c8']},'k8');
 assert.equal(e3.fehl,2,'ohne Mattthema zählt nur die Lösung')});

test('KZ.11b „Später weiter“ bricht ruhig ab; ohne Daten ein ruhiger Satz',async()=>{const st=mitStand({});const b=buehne({st});
 b.c.acts=l=>{const x=l.find(y=>y&&y[0]===L.KNOPF.spaeter);if(x)setTimeout(x[1],0)};await L.aufgaben(b.h);
 assert.ok(b.log.say.includes(L.RSATZ.abbruch));assert.equal(b.log.tab,'home');assert.equal(raetselStand(st),undefined,'nichts verbucht');
 const b2=buehne({st,aufgaben:null});const alt=globalThis.fetch;globalThis.fetch=async()=>({ok:false,status:404});
 try{await L.aufgaben(b2.h)}finally{globalThis.fetch=alt}assert.ok(b2.log.say.includes(L.SATZ.fehlt));assert.equal(b2.log.tab,'home')});

test('KZ.11b Startseite, Dateiliste, feste Sätze',async()=>{assert.ok(K.LAEUFE.includes('aufgaben'));assert.deepEqual(K.KACHELN.find(x=>x[0]==='aufgaben').slice(0,2),['aufgaben','Rätsel']);
 assert.match(fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8'),/'kinder\/aufgaben\.json'/);
 const r=await L.festeSaetze({S,pruefung:json('kinder/pruefung.json')},'k8'),has=new Set(Object.values(r.bereiche).flat().map(V.norm));
 const alle=[...Object.values(L.RSATZ.auftrag),...Object.values(L.RSATZ.warum),L.RSATZ.los,L.RSATZ.figur,L.RSATZ.fertig,L.RSATZ.wieder,L.RSATZ.abbruch,L.RSATZ.figur,K.BALD.aufgaben];
 for(const t of alle)for(const s of V.sentences(t))assert.ok(has.has(V.norm(s)),s);
 for(const t of alle)for(const s of V.sentences(t))assert.ok(s.split(/\s+/).length<=12,s);
 assert.ok(Object.keys(A.themen).every(t=>L.RSATZ.auftrag[t]&&L.RSATZ.warum[t]),'zu jedem Thema Auftrag und Warum')});
