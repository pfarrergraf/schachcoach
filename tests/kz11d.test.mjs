// KZ.11 (d) Partie mit einfacher Uhr als Wahl (10 Minuten je Seite), ohne Druck; die Elternseite kann sie ausschalten.
// Zeit über h.jetzt gesteuert. Nur erfundene Stellungen („Kind A“).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as L from '../kinder/lauf.js';import * as K from '../kinder/ansicht.js';import * as G from '../kinder/gegner.js';import * as Zu from '../zugang.js';
import * as KS from '../kinder/stufen.js';import * as V from '../voice.js';import {Chess} from '../chess.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
const T=k8=>({k8}),S={STUFEN:[{id:0,titel:T('Die Figuren'),themen:['turm']},{id:1,titel:T('Schach'),themen:['schach']}],lektionen:()=>[]};
const STAND=(o={})=>JSON.stringify({v:1,einstieg:'nein',pruefung:null,stufe:0,fertig:{},...o});
const P=L.PSATZ,KN=L.PKNOPF,MIN=6e4,T0=new Date(2027,2,1,9).getTime();
const OFFEN='4k3/8/8/8/8/8/8/R3K3 w - - 0 1';

// Bühne: zuege der Reihe nach: {san, sek} (Zug des Kindes nach sek Sekunden) | {knopf} | {warte} (das Kind zieht nicht).
// wahlUhr: Antwort auf „mit Uhr oder ohne?“ ('u' | 'o'; sonst der vorgewählte Knopf). gegnerSek: Denkzeit des Gegners (über c.pause).
function buehne({st=speicher({[Zu.sk(K.STAND)]:STAND()}),zuege=[],fen=OFFEN,wahlUhr,gegnerSek=0,schritt,takt}={}){
 const log={say:[],ask:[],choose:[],tab:null};let knoepfe=[],zug=null,t=T0,imSpiel=true;
 const B={set(f){B.fen=f},arrows(){},hint(){},can:null};
 const schritt0=()=>{const w=zuege.shift();
  if(w===undefined){const m=new Chess(B.fen).moves()[0];return zug?.({m:{san:m}})}
  if(w.warte){t+=w.warte*1e3;return}
  if(w.knopf){const k=knoepfe.find(x=>x[0]===w.knopf);assert.ok(k,'Knopf fehlt: '+w.knopf);return k[1]()}
  t+=(w.sek||0)*1e3;zug({m:{san:w.san}})};
 const c={B,say:(x,a)=>log.say.push([x,a]),ask:(x,k,v)=>x&&log.ask.push([x,k,v]),pause:async()=>{if(imSpiel)t+=gegnerSek*1e3},alive:()=>{},tab:x=>{log.tab=x},start:(x,fn)=>fn(),
  acts:l=>{knoepfe=l.filter(Boolean)},input:()=>new Promise(r=>{zug=r;setTimeout(schritt0,0)}),
  choose:async l=>{const n=l.map(x=>x[0]);log.choose.push(l.map(x=>[x[0],!!x[2]]));
   if(n.includes(KN.mitUhr))return wahlUhr??l.find(x=>x[2])[1];
   if(n.includes(KN.zurueck))return l.find(x=>x[0]===KN.weiter)[1];
   imSpiel=false;return l.find(x=>x[2])?.[1]??l[0][1]}};
 const h={app:()=>c,S,gruppe:'k8',st,rate:()=>1,rng:G.zufall(3),fen,seite:()=>{},jetzt:()=>t,schritt,takt};
 return{c,h,log,st,saetze:()=>log.say.map(x=>x[0]),uhren:()=>log.ask.filter(x=>x[1]==='stat').map(x=>x[0])}}
const partie=st=>K.lesen(st).partie;
const uhrFrage=b=>b.log.choose.find(l=>l.some(x=>x[0]===KN.mitUhr));

test('KZ.11d Anzeige: Minuten und Sekunden, angefangene Sekunden zählen, nie unter null',()=>{
 assert.equal(L.uhrText(10*MIN),'10:00');assert.equal(L.uhrText(59001),'1:00');assert.equal(L.uhrText(58999),'0:59');assert.equal(L.uhrText(0),'0:00');assert.equal(L.uhrText(-5e3),'0:00');
 assert.equal(L.uhrZeile({w:9*MIN+30e3,b:10*MIN},'w'),'Du 9:30 · Er 10:00');assert.equal(L.uhrZeile({w:9*MIN+30e3,b:10*MIN},'b'),'Du 10:00 · Er 9:30');
 assert.equal(L.UHR_MIN,10)});

test('KZ.11d die Uhr ist eine Wahl: ohne Plan ist „Ohne Uhr“ vorgewählt, beim Plan-Baustein Partie zur Uhr „Mit Uhr“',async()=>{
 let b=buehne({zuege:[{knopf:KN.aufhoeren}]});await L.spielen(b.h);
 assert.deepEqual(uhrFrage(b),[[KN.mitUhr,false],[KN.ohneUhr,true]]);assert.ok(b.saetze().includes(P.uhrFrage));assert.deepEqual(b.uhren(),[],'ohne Uhr keine Anzeige');
 b=buehne({zuege:[{knopf:KN.aufhoeren}],schritt:{art:'spielen',heute:'partie',thema:'uhr'}});await L.spielen(b.h);
 assert.deepEqual(uhrFrage(b),[[KN.mitUhr,true],[KN.ohneUhr,false]]);assert.ok(b.saetze().includes(P.uhrAn));assert.equal(b.uhren()[0],'Du 10:00 · Er 10:00');
 b=buehne({zuege:[{knopf:KN.aufhoeren}],schritt:{art:'spielen',heute:'partie',thema:null}});await L.spielen(b.h);
 assert.deepEqual(uhrFrage(b),[[KN.mitUhr,false],[KN.ohneUhr,true]],'Partie ohne Thema Uhr')});

test('KZ.11d die Elternseite schaltet die Uhr ab: keine Frage, und die Partie behält den Schalter',async()=>{
 const st=speicher({[Zu.sk(K.STAND)]:STAND({partie:{staerke:2,uhr:false}})});
 const b=buehne({st,zuege:[{knopf:KN.leichter},{knopf:KN.aufhoeren}],schritt:{art:'spielen',heute:'partie',thema:'uhr'}});await L.spielen(b.h);
 assert.equal(uhrFrage(b),undefined);assert.ok(!b.saetze().includes(P.uhrFrage));assert.equal(partie(st).uhr,false,'sichern() überschreibt den Schalter nicht');assert.equal(partie(st).staerke,1);
 const S2={STUFEN:[{id:0,titel:T('x'),themen:[]}],lektionen:()=>[]},HEUTE='2027-03-01',sd=o=>({...K.lesen(speicher()),einstieg:'ja',...o});
 assert.equal(K.elternDaten({stand:sd({}),S:S2,gruppe:'k8',heute:HEUTE}).uhr,true,'an, solange nichts gespeichert ist');
 const aus=K.elternDaten({stand:sd({partie:{uhr:false}}),S:S2,gruppe:'k8',heute:HEUTE});assert.equal(aus.uhr,false);
 const html=K.elternHtml(aus);assert.match(html,/data-ke="uhr" role="switch" aria-checked="false">Uhr: aus/);assert.match(html,/Uhr in der Partie/);
 assert.match(K.elternHtml(K.elternDaten({stand:sd({}),S:S2,gruppe:'k8',heute:HEUTE})),/data-ke="uhr" role="switch" aria-checked="true">Uhr: an/)});

test('KZ.11d es läuft nur die Zeit der Seite am Zug, die des Gegners mit seiner Denkzeit',async()=>{
 const st=speicher({[Zu.sk(K.STAND)]:STAND({partie:{staerke:1,farbe:'b'}})});
 const b=buehne({st,wahlUhr:'u',gegnerSek:4,zuege:[{san:'Ra2',sek:30},{san:'Ra3',sek:60},{knopf:KN.aufhoeren}]});await L.spielen(b.h);
 const u=b.uhren();assert.ok(u.includes('Du 9:30 · Er 10:00'),u.join(' | '));assert.ok(u.includes('Du 9:30 · Er 9:56'),'seine Denkzeit');
 assert.ok(u.includes('Du 8:30 · Er 9:56'));assert.ok(u.includes('Du 8:30 · Er 9:52'));
 assert.deepEqual([...new Set(u)],['Du 10:00 · Er 10:00','Du 9:30 · Er 10:00','Du 9:30 · Er 9:56','Du 8:30 · Er 9:56','Du 8:30 · Er 9:52'],'die Zeit der wartenden Seite steht');
 assert.ok(b.saetze().includes(P.aufgehoert),'Aufhören geht auch mit Uhr')});

test('KZ.11d Zeit um: die Partie endet ruhig, die Stärke bleibt, sie zählt als Baustein Partie',async()=>{
 const st=speicher({[Zu.sk(K.STAND)]:STAND({partie:{staerke:3,farbe:'b'}})});
 const b=buehne({st,wahlUhr:'u',zuege:[{san:'Ra2',sek:300},{san:'Ra3',sek:301}]});await L.spielen(b.h);
 const z=b.log.say.find(x=>x[0].startsWith(P.zeit));assert.ok(z,'Zeit um gesagt');assert.equal(z[0],P.zeit,'ohne Satz zur Stärke');assert.equal(z[1],undefined,'ruhig, nicht als Fehler');
 assert.equal(partie(st).staerke,3);assert.ok(K.lesen(st).erledigt.l.includes('partie'));
 assert.ok(!b.log.say.some(x=>x[1]==='trap'||x[1]==='bad'));assert.equal(b.log.tab,'home');
 assert.ok(!b.uhren().some(x=>x.startsWith('Du 0:00')),'der zu späte Zug zählt nicht mehr');
 for(const t of [P.zeit,P.zeitEr,P.uhrFrage,P.uhrAn])assert.doesNotMatch(t,/!|schnell|beeil/i,'ohne Druck')});

test('KZ.11d Zeit um, während das Kind nachdenkt: der Wecker der Uhr beendet die Partie ohne Zug',async()=>{
 const st=speicher({[Zu.sk(K.STAND)]:STAND({partie:{staerke:2,farbe:'b'}})});
 const b=buehne({st,wahlUhr:'u',takt:5,zuege:[{warte:601}]});await L.spielen(b.h);
 assert.ok(b.saetze().includes(P.zeit));assert.equal(partie(st).staerke,2);assert.equal(b.log.tab,'home')});

test('KZ.11d seine Zeit um: sein Zug zählt nicht, die Partie endet ruhig',async()=>{
 const st=speicher({[Zu.sk(K.STAND)]:STAND({partie:{staerke:2,farbe:'b'}})});
 const b=buehne({st,wahlUhr:'u',gegnerSek:601,zuege:[{san:'Ra2',sek:5}]});await L.spielen(b.h);
 assert.ok(b.saetze().includes(P.zeitEr));assert.equal(partie(st).staerke,2);assert.ok(K.lesen(st).erledigt.l.includes('partie'))});

test('KZ.11d ohne Uhr läuft keine Zeit ab',async()=>{const b=buehne({wahlUhr:'o',zuege:[{san:'Ra2',sek:700},{knopf:KN.aufhoeren}]});await L.spielen(b.h);
 assert.ok(!b.saetze().includes(P.zeit));assert.ok(b.saetze().includes(P.aufgehoert))});

test('KZ.11d neue Sätze sind fest (Vertonung) und kurz',async()=>{const S6=await K.ladeStufen(KS,n=>json(KS.DATEIEN[n]));
 const r=await L.festeSaetze({S:S6,pruefung:json('kinder/pruefung.json')},'k8'),has=new Set(r.bereiche.partie.map(V.norm));
 for(const t of [P.zeit,P.zeitEr,P.uhrFrage,P.uhrAn])for(const s of V.sentences(t)){assert.ok(has.has(V.norm(s)),s);assert.ok(s.split(/\s+/).length<=12,s)}});
