// KZ.1 Zugänge: eigene Schlüssel je Zugang, der erste bleibt bytegleich. Nur erfundene Daten („Kind A“).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Z from '../zugang.js';import {KEY as LERN} from '../lernen.js';
const datei=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const idb=()=>{const weg=[];return{weg,deleteDatabase(n){weg.push(n);const r={};setTimeout(()=>r.onsuccess?.(),0);return r}}};
const zahl=(...a)=>{let i=0;return()=>a[i++%a.length]};
// Alle Schlüssel, die es vor den Zugängen gab (Shared Files und Gerätespeicher ausgenommen)
const ALT={'schachcoach1':'{"r":1412,"hist":[[1,1400]],"voice":true}','schachcoach-lernen':'{"v":3,"g":[]}','sc-kompetenz':'{"v":1}',
 'sc-plan':'{"v":1,"s":[]}','sc-plan-key':'AAAAAAAAAAAAAAAAAAAAAA','sc-lichess':'{"token":"x","name":"y"}','sc-profil-key':'BBBBBBBBBBBBBBBBBBBBBB',
 'sc-profil-ver':'2026-01-01 abc','sc-profil-zeit':'1','sc-engine':'lite','sc-profil':'{"v":1}'};

test('KZ.1 ein Zugang: Namen wie bisher, nichts geschrieben',()=>{const st=speicher(ALT),vor=JSON.stringify([...st.m]);
 const o=Z.liste(st);assert.equal(o.l.length,1);assert.equal(o.akt,Z.ERSTER);
 for(const k of [...Object.keys(ALT),...Z.DBS])assert.equal(Z.name(k,Z.ERSTER),k);
 assert.equal(JSON.stringify([...st.m]),vor,'Lesen schreibt nichts');
 assert.equal(Z.AKT,Z.ERSTER);assert.equal(Z.sk('schachcoach1'),'schachcoach1');assert.ok(Z.erster());assert.equal(LERN,'schachcoach-lernen')});

test('KZ.1 alter Stand vor und nach der Einführung bytegleich: anlegen, wechseln, schreiben, zurück, löschen',async()=>{
 const st=speicher(ALT),vor=JSON.stringify([...st.m]),alt=()=>JSON.stringify(Object.keys(ALT).map(k=>[k,st.getItem(k)]));const a0=alt();
 const z=Z.anlegen(st,{name:'  Kind   A ',gruppe:'k8',zeichen:'mond'},zahl(.5));assert.equal(z.name,'Kind A');assert.equal(z.gruppe,'k8');assert.equal(z.zeichen,'mond');
 assert.match(z.id,/^z[a-z0-9]+$/);assert.equal(Z.liste(st).l.length,2);assert.equal(Z.liste(st).akt,Z.ERSTER,'Anlegen wechselt nicht');
 Z.wechseln(st,z.id);assert.equal(Z.liste(st).akt,z.id);
 for(const k of ['schachcoach1','schachcoach-lernen','sc-kompetenz']){const n=Z.name(k,z.id);assert.equal(n,k+'@'+z.id);assert.ok(!(n in ALT));st.setItem(n,'{"r":800}')}
 assert.equal(alt(),a0,'eigene Schlüssel des Kindes berühren den alten Stand nicht');
 Z.wechseln(st,Z.ERSTER);assert.equal(alt(),a0);
 const db=idb();await Z.loeschen(st,z.id,db);assert.deepEqual(db.weg.sort(),Z.DBS.map(d=>d+'@'+z.id).sort());
 assert.equal(JSON.stringify([...st.m]),vor,'nach dem Löschen genau der alte Stand, auch ohne Liste')});

test('KZ.1 Liste: zwei Kinder, Umbenennen, Löschen des aktiven Zugangs, erster bleibt',async()=>{const st=speicher(ALT);
 const a=Z.anlegen(st,{name:'Kind A',gruppe:'k5',zeichen:'herz'},zahl(.1)),b=Z.anlegen(st,{name:'Kind B',gruppe:'k11'},zahl(.1,.2));assert.notEqual(a.id,b.id,'eindeutige Kennung');
 Z.aendern(st,b.id,{name:'Kind C',gruppe:'k14',zeichen:'blitz'});assert.deepEqual(Z.liste(st).l.find(x=>x.id==b.id),{id:b.id,name:'Kind C',gruppe:'k14',zeichen:'blitz'});
 Z.aendern(st,Z.ERSTER,{name:'Mama',gruppe:'k8'});assert.equal(Z.liste(st).l[0].name,'Mama');assert.equal(Z.liste(st).l[0].gruppe,null,'erster Zugang ohne Altersgruppe');
 assert.throws(()=>Z.anlegen(st,{name:'   '}),/Namen/);assert.throws(()=>Z.anlegen(st,{name:'Kind D',gruppe:'k99'}),/Altersgruppe/);
 assert.equal(Z.anlegen(st,{name:'x'.repeat(40)}).name.length,24);
 await assert.rejects(Z.loeschen(st,Z.ERSTER),/bleibt/);
 Z.wechseln(st,a.id);await Z.loeschen(st,a.id,null);assert.equal(Z.liste(st).akt,Z.ERSTER,'nach Löschen des aktiven wieder der erste');assert.ok(!Z.liste(st).l.some(x=>x.id==a.id));
 assert.throws(()=>Z.wechseln(st,'gibtsnicht'),/nicht/)});

test('KZ.1 kaputte oder fremde Liste: es gilt nur der erste Zugang',()=>{
 for(const v of ['nicht json','{"v":1,"l":[]}','{"v":1,"l":[{"id":"zx","name":"A"},{"id":"a","name":"B"}]}','{"v":2,"l":[{"id":"a","name":"A"},{"id":"zb","name":"B"}]}','{"v":1,"l":[{"id":"a","name":"A"},{"id":"../x","name":"B"}]}'])
  assert.equal(Z.liste(speicher({[Z.LISTE]:v})).l.length,1,v);
 const o=Z.liste(speicher({[Z.LISTE]:'{"v":1,"l":[{"id":"a","name":"A"},{"id":"zb","name":"B","gruppe":"k8"}],"akt":"weg"}'}));assert.equal(o.akt,Z.ERSTER,'unbekannter aktiver Zugang')});

test('KZ.1 aktiver Kinderzugang beim Laden: eigene Schlüssel, nur der erste hat Plan, PC-Profil und Lichess',async()=>{
 const st=speicher({[Z.LISTE]:JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null},{id:'zk',name:'Kind A',gruppe:'k8',zeichen:'stern'}],akt:'zk'})});
 const vorher=globalThis.localStorage;globalThis.localStorage=st;try{const K=await import('../zugang.js?kind');
  assert.equal(K.AKT,'zk');assert.equal(K.sk('schachcoach1'),'schachcoach1@zk');assert.equal(K.sk('sc-partien'),'sc-partien@zk');assert.equal(K.erster(),false);assert.equal(K.aktuell().name,'Kind A')}
 finally{globalThis.localStorage=vorher}
 const pl=datei('plan.js'),li=datei('lichess.js'),pr=datei('profil.js');
 assert.match(pl,/export async function open\(\)\{if\(!erster\(\)\)return null;/,'Plan nur im ersten Zugang, auch nicht über #plan=');
 assert.match(li,/possible=\(\)=>erster\(\)&&/);assert.match(li,/login\(\)\{if\(!erster\(\)\)return;/);
 assert.match(pr,/linkLesen\([^)]*\)\{if\(!erster\(\)\)return null;/,'#profil= nur im ersten Zugang')});

test('KZ.1 Hürde für Erwachsene',()=>{const h=Z.huerde(zahl(.99,.99));assert.equal(h.frage,'Wie viel ist 19 × 8?');assert.equal(h.antwort,152);
 for(let i=0;i<50;i++){const x=Z.huerde();const[a,b]=x.frage.match(/\d+/g).map(Number);assert.equal(x.antwort,a*b);assert.ok(a>=12&&a<=19&&b>=3&&b<=8)}
 const er={id:'a',gruppe:null},k={id:'zk',gruppe:'k8'},k2={id:'zl',gruppe:'k5'};
 assert.equal(Z.huerdeNoetig(k,er),true);assert.equal(Z.huerdeNoetig(er,k),false);assert.equal(Z.huerdeNoetig(k,k2),false)});

test('KZ.1 Einbau: jeder Speicherschlüssel geht über zugang.js, Dateien offline, keine Personendaten',()=>{
 for(const f of ['app.js','lernen.js','partien.js','plan.js','lichess.js','profil.js']){const s=datei(f);
  assert.ok(!/(getItem|setItem|removeItem)\('/.test(s),f+': kein fester Schlüssel an localStorage');assert.ok(!/indexedDB\.open\('/.test(s),f+': keine feste Datenbank');assert.ok(!/locks\.request\('/.test(s),f)}
 const a=datei('app.js');assert.match(a,/const KEY=Zu\.sk\('schachcoach1'\)/);assert.equal((a.match(/Zu\.sk\('sc-kompetenz'\)/g)||[]).length,2);
 assert.match(datei('lernen.js'),/export const KEY=sk\('schachcoach-lernen'\)/);assert.match(datei('partien.js'),/indexedDB\.open\(sk\('sc-partien'\),2\)/);
 assert.match(datei('profil.js'),/const K=sk\('sc-profil'\)/);
 assert.match(a,/data-zug="neu">Weiteren Zugang anlegen/,'Einstellungen: Weiteren Zugang anlegen');
 const sw=datei('sw.js'),F=eval(sw.match(/F=(\[.*?\]);\n/s)[1]);for(const f of ['zugang.js','kinder/kinder.css'])assert.ok(F.includes(f),f+' offline');
 assert.match(datei('index.html'),/href="kinder\/kinder\.css"/);
 const z=datei('zugang.js');assert.ok(!/<image|href=|url\(/.test(z.slice(z.indexOf('ZEICHEN='),z.indexOf('zeichenSvg'))),'Zeichen sind eigene SVG ohne fremde Bilder');
 assert.match(z,/await werSpielt\(o\)/);assert.match(z,/o\.l\.length>1&&globalThis\.document/,'„Wer spielt?“ erst ab zwei Zugängen')});
