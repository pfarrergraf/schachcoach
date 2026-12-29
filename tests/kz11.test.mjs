// KZ.11 (a) Stufe 6 „Dein erstes Turnier“: REGELN aus kinder/turnier.js als Lektionen der Stufe 6; vor einem eingetragenen Turnier je eine
// zwischen den anderen Lektionen. Nur erfundene Daten („Kind A“).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as K from '../kinder/ansicht.js';import * as L from '../kinder/lauf.js';import * as KS from '../kinder/stufen.js';import {REGELN} from '../kinder/turnier.js';
import * as Zu from '../zugang.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const S=await K.ladeStufen(KS,n=>json(KS.DATEIEN[n]));
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
const HEUTE='2027-03-01',plus=n=>K.tagVon(new Date(2027,2,1+n));
const stand=o=>({...K.lesen(speicher()),einstieg:'ja',pruefung:{ergebnis:{stufe:2}},stufe:2,...o});
const RID=REGELN.map(x=>x.id);

test('KZ.11 Stufe 6 sind die Lektionen REGELN (keine Probelektionen mehr), Texte als Zeichenketten der Gruppe',()=>{const l=S.lektionen(6,'k8');
 assert.deepEqual(l.map(x=>x.id),RID);assert.ok(l.every(x=>!x.probe&&x.stufe===6&&typeof x.titel=='string'));
 assert.ok(l.flatMap(x=>x.schritte).every(s=>['zeig','zusammen','allein'].includes(s.art)&&!('regel' in s)),'nur Schritte, die der Lektionsablauf kennt');
 assert.equal(K.weg(stand({}),S,'k8').at(-1).zustand,'spaeter')});

test('KZ.11 ohne Termin, weit weg oder vorbei: der Weg wie immer',()=>{
 for(const turnier of [null,{datum:plus(40)},{datum:plus(0)},{datum:plus(-3)}]){const n=K.naechster(stand({turnier}),S,'k8',HEUTE);assert.equal(n.stufe,2,JSON.stringify(turnier))}
 assert.equal(K.regelDran(stand({turnier:{datum:plus(20)}}),S,'k8',null),null,'ohne Tag nichts')});

test('KZ.11 ab vier Wochen vorher abwechselnd: Turnierwissen, eine andere Lektion, wieder Turnierwissen',()=>{const t={datum:plus(20)};
 let n=K.naechster(stand({turnier:t}),S,'k8',HEUTE);assert.equal(n.art,'lektion');assert.equal(n.stufe,6);assert.equal(n.id,'uhr-1');assert.equal(n.titel,'Dein erstes Turnier');
 assert.equal(n.satz,'Weiter mit: Dein erstes Turnier. Heute: Die Schachuhr. Tipp auf den großen Knopf.');
 n=K.naechster(stand({turnier:t,fertig:{'uhr-1':HEUTE}}),S,'k8',HEUTE);assert.equal(n.stufe,2,'danach eine Lektion des Wegs');const a=n.id;
 n=K.naechster(stand({turnier:t,fertig:{'uhr-1':HEUTE,[a]:HEUTE}}),S,'k8',HEUTE);assert.equal(n.id,'beruehrt-1','dann wieder Turnierwissen, in der Reihenfolge von REGELN');
 n=K.naechster(stand({turnier:t,fertig:{'uhr-1':'2026-12-01'}}),S,'k8',HEUTE);assert.equal(n.id,'beruehrt-1','vor dem Fenster Erledigtes zählt nicht zum Wechsel');
 assert.equal(K.naechster(stand({turnier:{datum:plus(K.REGEL_TAGE)}}),S,'k8',HEUTE).stufe,6,'genau vier Wochen vorher');
 assert.equal(K.naechster(stand({turnier:{datum:plus(K.REGEL_TAGE+1)}}),S,'k8',HEUTE).stufe,2)});

test('KZ.11 auch wenn die Stufen davor nicht fertig sind; die Stufe des Kindes bleibt; wenige Tage: nur Turnierwissen',()=>{
 const s0={einstieg:'nein',pruefung:null,stufe:0,fertig:{}};
 assert.equal(K.naechster(stand({...s0,turnier:{datum:plus(10)}}),S,'k8',HEUTE).stufe,6,'auch ganz am Anfang des Wegs');
 assert.equal(K.weg(stand({...s0,turnier:{datum:plus(10)}}),S,'k8').find(x=>x.zustand==='jetzt').id,0,'der Weg zeigt weiter die Stufe des Kindes');
 const a=S.lektionen(2,'k8')[0].id,f={'uhr-1':HEUTE,[a]:HEUTE,'beruehrt-1':HEUTE};
 assert.equal(K.naechster(stand({turnier:{datum:plus(10)},fertig:f}),S,'k8',HEUTE).stufe,2,'zehn Tage, sechs offen: noch abwechselnd');
 assert.equal(K.naechster(stand({turnier:{datum:plus(5)},fertig:f}),S,'k8',HEUTE).id,'beruehrt-2','fünf Tage, sechs offen: nur noch Turnierwissen');
 assert.equal(K.naechster(stand({turnier:{datum:plus(5)},fertig:Object.fromEntries(RID.map(id=>[id,HEUTE]))}),S,'k8',HEUTE).stufe,2,'alles Turnierwissen gelernt');
 assert.equal(K.naechster(stand({turnier:{datum:plus(5)}}),K.PROBE,'k8',HEUTE).stufe,2,'Probelektionen sind kein Turnierwissen')});

test('KZ.11 Elternseite meint denselben nächsten Schritt',()=>{const m=K.elternDaten({stand:stand({turnier:{datum:plus(20)}}),S,gruppe:'k8',heute:HEUTE});
 assert.match(JSON.stringify(m.naechster),/Dein erstes Turnier/);const h=K.elternHtml(m);assert.match(h,/„Dein erstes Turnier“ mit der Lektion „Die Schachuhr“/);
 assert.doesNotMatch(h,/undefined|NaN/)});

// Bühne wie tests/kz4.test.mjs: das Kind antwortet richtig
class Stop extends Error{}
function buehne({st,jetzt}){const log={say:[],ask:[],start:null,tab:null,seite:null};let knoepfe=[],zug=null,antworten=[];
 const B={el:{addEventListener:(t,f)=>{B.tip=f},removeEventListener:()=>{B.tip=null}},set(fen){B.fen=fen},arrows(){},hint(){},at:e=>e.sq,draw(){},can:null};
 const druecke=t=>knoepfe.find(x=>x[0]===t)[1]();
 const kind=()=>{const w=antworten.shift();assert.ok(w!==undefined,'keine Antwort mehr: '+log.ask.at(-1));
  if(w.san)return zug({m:{san:w.san}});if(w.felder){for(const sq of w.felder)B.tip({sq,preventDefault(){}});return druecke(L.KNOPF.pruefen)}return knoepfe[w.wahl][1]()};
 const c={B,say:t=>log.say.push(t),ask:t=>t&&log.ask.push(t),pause:async()=>{},alive:()=>{},tab:t=>{log.tab=t},start:(t,fn)=>{log.start=t;return fn()},
  acts:l=>{knoepfe=l.filter(Boolean);if(knoepfe.some(x=>x[0]===L.KNOPF.spaeter))setTimeout(kind,0)},input:()=>new Promise(r=>{zug=r}),
  choose:async l=>{const t=l.map(x=>x[0]);if(t.includes(L.KNOPF.weiter))return 1;return l.find(x=>x[2])?.[1]??l[0][1]}};
 return{log,h:{app:()=>c,S,gruppe:'k8',st,rate:()=>1,jetzt,rng:()=>0,seite:(f,satz)=>{log.seite=f;log.satz=satz}},
  antworten:l=>{antworten=l}}}
const antwort=s=>{const a=L.eingabeArt(s);return a==='zug'?{san:s.ziel[0]}:a==='felder'?{felder:s.ziel}:{wahl:s.ziel}};

test('KZ.11 die angekündigte Lektion Turnierwissen läuft bis zum Ende und wird abgehakt',async()=>{
 const jetzt=()=>new Date(2027,2,1,9).getTime(),st=speicher({[Zu.sk(K.STAND)]:JSON.stringify(stand({turnier:{datum:plus(20)}}))});
 const n=K.naechster(K.lesen(st),S,'k8',HEUTE),Lk=S.lektionen(6,'k8').find(x=>x.id===n.id),b=buehne({st,jetzt});
 b.antworten(Lk.schritte.filter(s=>s.art!=='zeig').map(antwort));await L.lektion(b.h);
 assert.equal(b.log.start,'Die Schachuhr','dieselbe Lektion, die die Startseite nennt');assert.equal(b.log.seite,null,'keine Probeseite');
 assert.equal(K.lesen(st).fertig['uhr-1'],HEUTE);assert.equal(K.lesen(st).stufe,2,'die Stufe des Kindes bleibt');assert.equal(b.log.tab,'home');
 assert.equal(K.naechster(K.lesen(st),S,'k8',HEUTE).stufe,2,'als Nächstes wieder der Weg')});

test('KZ.11 feste Sätze der Stufe 6 lassen sich sammeln',async()=>{const r=await L.festeSaetze({S,pruefung:json('kinder/pruefung.json')},'k8',[6]);
 assert.ok(r.bereiche.stufe6.length>50);assert.ok(r.bereiche.stufe6.some(t=>/Schachuhr/.test(t)))});
