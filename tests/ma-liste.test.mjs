// MA.4 Liste der Aufnahmen: Einträge, Speicherbedarf, anhören, löschen (zweites Antippen), „An den PC geben“ (immer verschlüsselt,
// Teilen-Menü oder Datei), übergeben-Stand, Kinderzugang; Haken in app.js als Quelltextprüfung. Attrappen aus ma-fakes.mjs.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as A from '../mitdenken-lauf.js';import * as M from '../mitdenken.js';
import {ERWACHSEN,KIND,fakeIdb,FakeRec,FakeAC,geraet,fakeDoc} from './ma-fakes.mjs';

const EC={name:'ECDH',namedCurve:'P-256'},S=globalThis.crypto.subtle;
const lies=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const paar=async()=>{const k=await S.generateKey(EC,true,['deriveBits']);return{k,pub:new Uint8Array(await S.exportKey('raw',k.publicKey))}};

// Eine echte Aufnahme mit den Attrappen: drei Stücke, zwei Züge, fertig gestoppt
async function aufnahme(sp,{id='a1',stoppen=true,datum='2026-12-29T13:05:00Z'}={}){const g=geraet(),uhr={T:0};FakeRec.alle=[];
 const a=A.aufnahme({nav:g.nav,Rec:FakeRec,AC:FakeAC,doc:fakeDoc(),win:fakeDoc(),jetzt:()=>uhr.T,datum:()=>new Date(datum),sp,id});
 assert.equal(await a.start(),true);a.setze({seite:'w'});const r=FakeRec.alle.at(-1);
 uhr.T=1000;a.zug({ply:1,san:'e4',vor:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'});r.gib(5);uhr.T=4000;r.gib(6);
 if(!stoppen){await a.gesichert();return a}a.setze({ergebnis:'1-0'});uhr.T=7000;const s=await a.stopp();return s}

const fakeUrl=()=>{const u={an:[],weg:[],blobs:[]};u.createObjectURL=b=>{u.blobs.push(b);const x='blob:'+u.an.length;u.an.push(x);return x};u.revokeObjectURL=x=>u.weg.push(x);return u};
// Element für zeige(): innerHTML, eine Meldungszeile, onclick
const fakeEl=()=>{const mel={textContent:''};return{innerHTML:'',hidden:true,mel,querySelector:s=>s=='.md-mel'?mel:null}};
const knopf=(dataset,row={querySelector:()=>null,append(a){this.a=a}})=>{const b={dataset,disabled:false,textContent:'',cls:new Set,row};
 b.classList={add:c=>b.cls.add(c),remove:c=>b.cls.delete(c)};b.closest=s=>s=='button'?b:row;return b};

test('MA.4 Einträge: Datum, Dauer, Größe (Summe der Stücke), Übergabestand; neueste zuerst',async()=>{
 const sp=A.speicher(fakeIdb());await aufnahme(sp,{id:'alt',datum:'2026-12-28T10:00:00Z'});await aufnahme(sp,{id:'neu'});
 const l=await A.eintraege(sp);assert.deepEqual(l.map(r=>r.id),['neu','alt']);
 const sum=(await sp.stuecke('neu')).reduce((n,x)=>n+x.daten.byteLength,0);assert.ok(sum>0);assert.equal(l[0].bytes,sum,'bytes = Summe der Stücke');
 const ohne={...l[0]};delete ohne.bytes;assert.equal(await A.groesse(ohne,sp),sum,'ältere Sätze: nachgezählt');
 const h=A.eintragHtml(l[0],{pub:'P',laufId:null});
 assert.match(h,/Partie vom \d\d\.12\.2026, \d\d:05/);assert.match(h,/0:07/);assert.match(h,/noch nicht an den PC gegeben/);
 assert.match(h,/data-mdh="neu"/);assert.match(h,/data-mdg="neu"/);assert.match(h,/data-mdx="neu"/);assert.doesNotMatch(h,/unterbrochen/);
 assert.doesNotMatch(A.eintragHtml(l[0],{pub:null,laufId:null}),/data-mdg/,'ohne Schlüssel kein Weitergeben');
 assert.equal(A.datumText('2026-12-29T13:05:00'),'29.12.2026, 13:05');
 assert.equal(A.groesseText(1234),'1 kB');assert.equal(A.groesseText(2_345_678),'2,3 MB');assert.equal(A.groesseText(45_000_000),'45 MB');assert.equal(A.groesseText(3.2e9),'3,2 GB')});

test('MA.4 laufende, abgebrochene und leere Aufnahmen: laufende unberührt, Absturz teilbar mit „unterbrochen“, leer nur löschen',async()=>{
 const sp=A.speicher(fakeIdb()),a=await aufnahme(sp,{id:'l1',stoppen:false});
 let [r]=await A.eintraege(sp);
 const h=A.eintragHtml(r,{pub:'P',laufId:'l1'});assert.match(h,/läuft gerade/);assert.doesNotMatch(h,/data-mdx|data-mdg|data-mdh/,'laufende Aufnahme: keine Knöpfe');
 assert.equal(await A.weitergeben('l1',{sp,pub:'P',laufId:'l1'}),'leer');
 // wie nach einem Absturz: Satz mit Stücken, aber nie fertig gestoppt
 const h2=A.eintragHtml(r,{pub:'P',laufId:null});assert.match(h2,/unterbrochen/);assert.match(h2,/data-mdg="l1"/);
 await sp.merke({id:'x0',art:'coach',beginn:'2026-12-29T09:00:00Z',stand:'laeuft',dauer:0,stuecke:0,bytes:0,kopf:null,uebergeben:false});
 [r]=(await A.eintraege(sp)).filter(x=>x.id=='x0');const h3=A.eintragHtml(r,{pub:'P',laufId:null});
 assert.match(h3,/Coach-Partie vom/);assert.match(h3,/ohne Ton/);assert.match(h3,/data-mdx="x0"/);assert.doesNotMatch(h3,/data-mdg|data-mdh/);
 await a.stopp()});

test('MA.4 An den PC geben über das Teilen-Menü: verschlüsselt, Name nach Beginn, Rundreise bytegleich, danach übergeben',async()=>{
 const sp=A.speicher(fakeIdb()),{k,pub}=await paar(),s=await aufnahme(sp);const geteilt=[];
 const nav={canShare:o=>o.files?.length===1,share:async o=>{geteilt.push(o)}};
 assert.equal(await A.weitergeben(s.id,{sp,pub,nav,laufId:null}),'geteilt');
 assert.equal(geteilt.length,1);const f=geteilt[0].files[0];assert.equal(f.name,M.dateiname(new Date(s.beginn)));assert.match(f.name,/^mitdenken-\d{8}-\d{4}\.scm$/);
 const roh=new Uint8Array(await f.arrayBuffer());assert.equal(String.fromCharCode(...roh.subarray(0,5)),'SCME1','immer verschlüsselt');
 const {kopf,ton}=M.lesen(await M.entschluesseln(roh,k.privateKey));
 assert.deepEqual([...ton],[...await sp.ton(s.id)],'Ton bytegleich');assert.equal(kopf.id,s.id);assert.equal(kopf.ergebnis,'1-0');assert.deepEqual(kopf.zuege.map(z=>z.san),['e4']);
 const r=await sp.eine(s.id);assert.equal(r.uebergeben,true,'übergeben');assert.equal((await sp.stuecke(s.id)).length,s.stuecke,'nicht gelöscht');
 await assert.rejects(M.entschluesseln(roh,(await paar()).k.privateKey),/falscher Schlüssel/)});

test('MA.4 Teilen abgebrochen: bleibt offen, keine Datei; ohne Teilen-Menü oder bei Fehler: als Datei gespeichert und übergeben',async()=>{
 const sp=A.speicher(fakeIdb()),{pub}=await paar(),s=await aufnahme(sp),U=fakeUrl(),doc=fakeDoc();let klicks=0;
 const docK={...doc,body:doc.body,createElement:t=>{const e=doc.createElement(t);e.click=()=>{klicks++;e.geklickt={href:e.href,download:e.download}};return e}};
 const nein={canShare:()=>true,share:async()=>{throw Object.assign(new Error('zu'),{name:'AbortError'})}};
 assert.equal(await A.weitergeben(s.id,{sp,pub,nav:nein,laufId:null,doc:docK,URL:U}),'abgebrochen');
 assert.equal(klicks,0,'kein Download nach Abbrechen');assert.equal((await sp.eine(s.id)).uebergeben,false);
 for(const nav of [{},{canShare:()=>false,share:async()=>assert.fail('nicht teilen')},{canShare:()=>true,share:async()=>{throw Object.assign(new Error('x'),{name:'NotAllowedError'})}}]){
  await sp.merke({...await sp.eine(s.id),uebergeben:false});
  assert.equal(await A.weitergeben(s.id,{sp,pub,nav,laufId:null,doc:docK,URL:U}),'gespeichert');assert.equal((await sp.eine(s.id)).uebergeben,true)}
 assert.equal(klicks,3);assert.equal(doc.body.children.length,0,'Link wieder weg');
 const b=U.blobs.at(-1);assert.match(b.name,/\.scm$/);assert.equal(String.fromCharCode(...new Uint8Array(await b.arrayBuffer()).subarray(0,5)),'SCME1');
 assert.equal(await A.weitergeben(s.id,{sp,pub:null,nav:{},laufId:null}),'ohne','ohne Schlüssel nichts')});

test('MA.4 anhören: Blob mit dem MIME des Kopfs aus allen Stücken',async()=>{
 const sp=A.speicher(fakeIdb()),s=await aufnahme(sp),U=fakeUrl();
 const u=await A.anhoeren(s.id,{sp,URL:U});assert.equal(u,'blob:0');const b=U.blobs[0];
 assert.equal(b.type,s.kopf.mime);assert.deepEqual([...new Uint8Array(await b.arrayBuffer())],[...await sp.ton(s.id)]);
 assert.equal(await A.anhoeren('fehlt',{sp,URL:U}),null)});

test('MA.4 Speicherbedarf: Summe der Stücke und frei laut storage.estimate, ohne estimate nur die Summe',async()=>{
 const sp=A.speicher(fakeIdb());await aufnahme(sp,{id:'a'});await aufnahme(sp,{id:'b'});const l=await A.eintraege(sp);
 const b=await A.bedarf(l,{nav:{storage:{estimate:async()=>({usage:5e6,quota:2.005e9})}}});
 assert.equal(b.summe,l[0].bytes+l[1].bytes);assert.equal(b.frei,2e9);assert.match(A.bedarfText(b),/^Aufnahmen auf diesem Gerät: 1 kB · noch frei für die App: etwa 2,0 GB$/);
 const o=await A.bedarf(l,{nav:{}});assert.equal(o.frei,null);assert.doesNotMatch(A.bedarfText(o),/frei/);
 assert.equal((await A.bedarf(l,{nav:{storage:{estimate:async()=>{throw new Error('x')}}}})).frei,null)});

test('MA.4 zeige: Liste unter „Ich“, löschen erst beim zweiten Antippen, Weitergeben meldet; im Kinderzugang nichts',async()=>{
 const sp=A.speicher(fakeIdb()),{pub}=await paar(),s=await aufnahme(sp,{id:'z1'}),el=fakeEl(),U=fakeUrl(),doc=fakeDoc();
 const nav={canShare:()=>true,share:async()=>{},storage:{estimate:async()=>({usage:0,quota:1e9})}};
 const o={sp,pub,nav,zugang:ERWACHSEN,URL:U,doc,laufId:null};
 await A.zeige(el,o);assert.equal(el.hidden,false);assert.match(el.innerHTML,/<h3 class="sec">Laut mitdenken<\/h3>/);assert.match(el.innerHTML,/data-mdx="z1"/);assert.match(el.innerHTML,/Aufnahmen auf diesem Gerät/);
 // anhören hängt einen Spieler an die Zeile
 const row={querySelector:()=>null,append(a){this.a=a}};await el.onclick({target:knopf({mdh:'z1'},row)});assert.equal(row.a.tagName,'audio');assert.equal(row.a.src,'blob:0');
 // weitergeben
 await el.onclick({target:knopf({mdg:'z1'})});assert.equal((await sp.eine('z1')).uebergeben,true);assert.equal(el.mel.textContent,A.LISTE.geteilt);assert.match(el.innerHTML,/an den PC gegeben/);
 assert.deepEqual(U.weg,['blob:0'],'Spieler-URL beim Neumalen frei');
 // löschen: erst Rückfrage
 const x=knopf({mdx:'z1'});await el.onclick({target:x});assert.equal(x.textContent,A.LISTE.sicher);assert.ok(x.cls.has('md-sicher'));assert.ok(await sp.eine('z1'),'noch da');
 await el.onclick({target:x});assert.equal(await sp.eine('z1'),undefined);assert.deepEqual(await sp.stuecke('z1'),[]);assert.match(el.innerHTML,/Noch keine Aufnahmen/);
 // Kinderzugang: nichts, auch wenn Aufnahmen da sind
 await aufnahme(sp,{id:'z2'});const k=fakeEl();await A.zeige(k,{...o,zugang:KIND});assert.equal(k.hidden,true);assert.equal(k.innerHTML,'');
 // ohne Schlüssel und ohne Aufnahmen: Abschnitt versteckt
 const leer=fakeEl();await A.zeige(leer,{...o,sp:A.speicher(fakeIdb()),pub:null});assert.equal(leer.hidden,true);
 assert.equal(s.id,'z1')});

test('MA.4 nach der Partie: nur die eben beendete Aufnahme mit Hinweis; ohne Aufnahme nichts',async()=>{
 const sp=A.speicher(fakeIdb()),{pub}=await paar();await aufnahme(sp,{id:'vorher'});const s=await aufnahme(sp,{id:'jetzt'});
 const doc=fakeDoc(),talk=doc.createElement('div');const els=[];const docE={...doc,createElement:t=>{const e=doc.createElement(t);if(t=='div'){Object.assign(e,fakeEl());els.push(e)}return e}};
 await A.nachher(s,talk,{doc:docE,sp,pub,zugang:ERWACHSEN,nav:{},laufId:null});
 assert.equal(talk.children.length,1);const el=els[0];assert.equal(el.className,'md-nach');assert.match(el.innerHTML,/data-mdg="jetzt"/);assert.doesNotMatch(el.innerHTML,/vorher|<h3/);
 assert.match(el.innerHTML,/Alle Aufnahmen stehen unter „Fortschritt“/);
 await A.nachher(null,talk,{doc:docE,sp});await A.nachher(false,talk,{doc:docE,sp});assert.equal(talk.children.length,1)});

test('MA.4 Haken: app.js zeigt die Liste unter „Ich“ und nach game/ernstGame, Texte ohne Personenbezug',()=>{
 const app=lies('app.js');
 assert.match(app,/<div id="mdich" hidden><\/div><h3 class="sec">Meine Partien/);assert.match(app,/if\(t=='me'\)Md\.zeige\(\$\('#mdich'\)\);/);assert.match(app,/if\(t=='me'\)ladeKp\(\)/);
 assert.match(app,/'1\/2-1\/2'\)\.then\(r=>Md\.nachher\(r,\$\('#talk'\)\)\)/,'game');assert.match(app,/const mdr=Md\.aus\(erg\)/);assert.match(app,/mdr\.then\(r=>Md\.nachher\(r,\$\('#talk'\)\)\)/,'ernstGame');
 for(const t of Object.values(A.LISTE))assert.doesNotMatch(t,/\b(du hast gesagt|deine Stimme|Benjamin|Herr|Frau)\b/i);
 assert.match(lies('style.css'),/\.md-ak\{/)});
