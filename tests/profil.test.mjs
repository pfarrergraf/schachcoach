import test from 'node:test';import assert from 'node:assert/strict';import zlib from 'node:zlib';
import {pruefen,lesen,uebernehmen,hinweis,abschnitt,markdown} from '../profil.js';
const F1='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',F2='rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
const demo=()=>({v:1,erstellt:'2026-01-01',stand:{partien:120,zuege:4000,von:'2025-01-01',bis:'2025-12-31',nachZeit:{blitz:120}},
 kennzahlen:{'blitz-alle':{partien:120,punkte:48,fehlerPro100:14.2,einstellerProPartie:0.9,fehlerKlassen:{Einsteller:30,Taktik:20,Sonst:10}}},
 aufgaben:{n:200,q:70,verknuepfung:{fork:{motiv:'Gabel',aufgQuote:85,verpasst:7}}},
 fehler:[{fen:F1,san:'Bc4',best:'Bb5',k:'Taktik',mo:'fork'},{fen:F2,san:'a6',best:'e5',k:'Sonst',mo:null}],
 bilanz:[{o:'Wiener Partie <b>',f:'w',n:30,w:10,d:2,l:18,p:37,pm:{k:F1,s:'Nxe5',n:5,v:20}}],baum:{},
 hinweise:[{k:F1.split(' ').slice(0,4).join(' '),s:'Bc4',n:12,v:15,p:33,b:'Bb5'}],bericht:'## Stärken\n- Du siehst **Gabeln**\n<script>x</script>'});
test('Profil wird geprüft',()=>{assert.ok(pruefen(demo()));assert.throws(()=>pruefen({}));assert.throws(()=>pruefen({...demo(),v:2}));assert.throws(()=>pruefen({...demo(),fehler:[{fen:1}]}))});
test('Datei und Code werden gelesen',async()=>{const o=demo();assert.equal((await lesen(JSON.stringify(o))).stand.partien,120);
 const code='SCP1:'+zlib.gzipSync(JSON.stringify(o)).toString('base64');assert.equal((await lesen(code)).fehler.length,2);
 await assert.rejects(lesen('hallo'));await assert.rejects(lesen('SCP1:@@@'))});
test('Fehlstellungen ohne Doppelte ins Fehlertraining',()=>{const S={mist:[{fen:F1,san:'Bc4',next:0}]};assert.equal(uebernehmen(S,demo()),1);assert.equal(S.mist.length,2);assert.equal(S.mist[1].pf,1);assert.equal(uebernehmen(S,demo()),0)});
test('Hinweis in der Problemstellung',()=>{const t=hinweis(F1,demo());assert.match(t,/In deinen Partien verlierst du hier oft nach Lc4/);assert.match(t,/Lieber Lb5|lieber Lb5/);assert.equal(hinweis(F2,demo()),'');assert.equal(hinweis(F1,null),'')});
test('Anzeige: Zahlen, Bericht, Verknüpfung, kein Einschleusen',()=>{const h=abschnitt(demo());assert.match(h,/Blitz/);assert.match(h,/Gabel: 85 % in Aufgaben gelöst, in Partien aber 7 mal verpasst/);assert.match(h,/<b>Gabeln<\/b>/);assert.ok(!h.includes('<script>'));assert.ok(h.includes('Wiener Partie &#60;b&#62;'));assert.ok(!h.includes('id="pfile"'),'Übernahme steht oben in kopf()');
 assert.equal(abschnitt(null),'');assert.ok(!markdown('<img src=x onerror=1>').includes('<img'))});
import {karte,denkfehler,gewichte} from '../profil.js';
const demo2=()=>({...demo(),muster:'# Deine Muster\nEs gibt **ein** Muster <i>x</i>\n- Zug 3: a statt b',fehler:[
 {fen:F1,san:'Bc4',best:'Bb5',denkfehler:'Drohung nicht geprüft',motiv:'Gabel',warum:'Weil <b>x</b>.',uebersehen:'Der Springer.',frage:'Was droht?',tipp:'Zähle.',merksatz:'Erst prüfen.',lehrwert:3,schwer:2},
 {fen:F2,san:'a6',best:'e5',denkfehler:'Drohung nicht geprüft',warum:'Zweiter.',frage:'Und hier?',lehrwert:1},
 {fen:'8/8/8/8/8/8/8/K6k w - - 0 1',san:'Kb1',denkfehler:'Endspieltechnik',warum:'Dritter.',frage:'?',lehrwert:2}]});
test('Erklärkarte per Stellung (ohne Zugzähler), Denkfehler-Verteilung',()=>{const o=demo2();assert.equal(karte(F1.replace(' 2 3',' 0 9'),o).frage,'Was droht?');assert.equal(karte('8/8/8/8/8/8/8/7k w - - 0 1',o),null);assert.equal(karte(F1,{fehler:[{fen:F1,san:'x'}]}),null);
 const d=denkfehler(o);assert.equal(d.n,3);assert.deepEqual(d.liste[0],['Drohung nicht geprüft',2]);assert.deepEqual(denkfehler(demo()),{n:0,liste:[]})});
test('Gewichte für den Planer: häufiger Denkfehler und hoher Lehrwert zählen mehr',()=>{const g=gewichte(demo2());assert.equal(g.haeufigster,'Drohung nicht geprüft');
 assert.ok(g.fehler(F1)>g.fehler(F2)&&g.fehler(F2)>0&&g.fehler(F1)<=1);assert.ok(g.fehler(F2)>g.fehler('8/8/8/8/8/8/8/K6k w - -')-.5);assert.equal(g.fehler('x'),0);assert.equal(gewichte(demo()),null)});
test('Fortschritt: Deine Muster und Denkfehler-Balken, sicher maskiert',()=>{const h=abschnitt(demo2());assert.match(h,/Deine Muster/);assert.match(h,/<b>ein<\/b> Muster &#60;i&#62;x&#60;\/i&#62;/);assert.match(h,/<li>Zug 3: a statt b<\/li>/);assert.ok(!h.includes('<i>x</i>'));
 assert.match(h,/Deine Denkfehler/);assert.match(h,/Drohung nicht geprüft<\/span><i style="--v:100\.0%"><\/i><span>67 %/);assert.ok(!abschnitt(demo()).includes('Deine Muster'));assert.ok(!abschnitt(demo()).includes('Deine Denkfehler'))});
import {bisMs} from '../profil.js';
test('Browser-Fehler ergänzen Denkfehler und Gewichte, das PC-Profil hat Vorrang',()=>{const o=demo2(),F3='rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',extra=[{fen:F3,denkfehler:'Figur ungedeckt gelassen'},{fen:F1,denkfehler:'Figur ungedeckt gelassen'}];
 const d=denkfehler(o,extra.map(x=>x.denkfehler));assert.equal(d.n,5);assert.deepEqual(d.liste.find(x=>x[0]=='Figur ungedeckt gelassen'),['Figur ungedeckt gelassen',2]);
 const g=gewichte(o,extra);assert.ok(g.fehler(F3)>0&&g.fehler(F3)<g.fehler(F1),'Browser-Stellung zählt weniger als erklärte');assert.equal(g.fehler(F1),gewichte(o).fehler(F1),'Profil-Karte behält ihr Gewicht');
 assert.equal(gewichte(demo(),[]),null);assert.ok(gewichte(demo(),extra).fehler(F3)>0);
 assert.match(abschnitt(o,extra),/davon 2 aus neuen Partien seit dem Profil/);assert.ok(!abschnitt(o).includes('seit dem Profil'));
 assert.equal(bisMs(demo()),Date.parse('2025-12-31')+864e5);assert.equal(bisMs(null),0);assert.equal(bisMs({stand:{}}),0)});

// BE.29: Profil in IndexedDB, sichtbare Bestätigung oben, Leseanzeige, erneute Wahl derselben Datei, voller Speicher
import fs from 'node:fs';
const voll=()=>new DOMException('voll','QuotaExceededError');
function geraet({putFehler=null}={}){const st=new Map(),ls=new Map();let neu=true;
 const db={createObjectStore(){},transaction(){const t={},fertig=()=>setTimeout(()=>t.err?t.onabort?.():t.oncomplete?.());
  t.objectStore=()=>({get(k){const q={result:st.has(k)?structuredClone(st.get(k)):undefined};fertig();return q},
   put(v,k){const q={};if(putFehler)t.err=t.error=putFehler;else st.set(k,structuredClone(v));fertig();return q},delete(k){st.delete(k);fertig();return{}}});return t}};
 return{st,ls,indexedDB:{open(){const r={};setTimeout(()=>{r.result=db;if(neu){neu=false;r.onupgradeneeded?.()}r.onsuccess?.()});return r}},
  localStorage:{getItem:k=>ls.has(k)?ls.get(k):null,setItem(k,v){if(putFehler)throw putFehler;ls.set(k,String(v))},removeItem:k=>ls.delete(k)}}}
const setze=g=>{globalThis.indexedDB=g.indexedDB;globalThis.localStorage=g.localStorage},raeume=()=>{delete globalThis.indexedDB;delete globalThis.localStorage};
// rund 2 MB wie das echte Profil; jede Fehlstellung eine eigene Stellung (das En-passant-Feld dient nur als Unterscheidung)
const gross=()=>{const o=demo();o.fehler=Array.from({length:4000},(_,i)=>({fen:`k7/8/8/8/8/8/8/K7 w - ${i} 0 1`,san:'Bc4',best:'Bb5',warum:'x'.repeat(480)}));return o};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
test('BE.29 altes sc-profil zieht nach IndexedDB um, Statuszeile nennt Stand, Partien, Fehlstellungen',async()=>{const g=geraet(),o=gross(),txt=JSON.stringify(o);assert.ok(txt.length>2e6);
 g.ls.set('sc-profil',txt);setze(g);try{const P=await import('../profil.js?be29a');assert.equal(P.profil(),null,'vor laden() kein Profil');
  await P.laden();assert.equal(P.profil().fehler.length,4000);assert.ok(!g.ls.has('sc-profil'),'localStorage geräumt');assert.equal(g.st.get('p').fehler.length,4000);
  const k=P.kopf();assert.match(k,/Profil vom PC: Stand 1\.1\.2026, 120 Partien, 4\.000 Fehlstellungen/);assert.match(k,/id="pfile">Aktualisieren</);assert.match(k,/id="pdel">Entfernen</);assert.match(k,/id="pm" role="status"/);
  const Q=await import('../profil.js?be29b');await Q.laden();assert.equal(Q.profil().fehler.length,4000,'nächster Start liest aus IndexedDB');
  await Q.loeschen();assert.equal(Q.profil(),null);assert.ok(!g.st.has('p'));
  const L=P.kopf(null);assert.match(L,/id="pfile">Profil vom PC übernehmen</);assert.ok(!L.includes('id="pdel"'))}finally{raeume()}});
test('BE.29 Umzug schlägt fehl: das alte Profil bleibt in localStorage und gilt weiter',async()=>{const g=geraet({putFehler:new Error('kaputt')});g.ls.set('sc-profil',JSON.stringify(demo()));setze(g);
 try{const P=await import('../profil.js?be29c');await P.laden();assert.equal(P.profil().stand.partien,120);assert.ok(g.ls.has('sc-profil'))}finally{raeume()}});
test('BE.29 voller Speicher: speichern meldet es in einem Satz und behält das bisherige Profil',async()=>{const g=geraet({putFehler:voll()});setze(g);
 try{const P=await import('../profil.js?be29d');await P.laden();await assert.rejects(P.speichern(demo()),/nicht genug Platz für das Profil/);assert.equal(P.profil(),null)}finally{raeume()}});
const knopf=id=>({id,disabled:false,value:'',textContent:'',files:[],klicks:0,l:{},addEventListener(t,f){this.l[t]=f},setAttribute(k,v){this['@'+k]=v},removeAttribute(k){delete this['@'+k]},click(){this.klicks++}});
const seite=()=>{const e=Object.fromEntries(['#pfile','#pdel','#pcode','#pdat','#pm','#pcd'].map(s=>[s,knopf(s)]));return{e,root:{querySelector:s=>e[s]||null}}};
test('BE.29 Übernahme von 2 MB: Leseanzeige, Knöpfe gesperrt, Meldung, dieselbe Datei erneut wählbar',async()=>{const g=geraet();setze(g);
 try{const P=await import('../profil.js?be29e');await P.laden();const{e,root}=seite(),S={mist:[]};let gesp=0,meld=null;const fertig=new Promise(r=>P.binden(root,{S,save:()=>gesp++,neu:t=>{meld=t;r()}}));
  const txt=JSON.stringify(gross()),datei={text:()=>pause(150).then(()=>txt)};
  for(let i=0;i<2;i++){e['#pdat'].value='C:\\fakepath\\profil.json';e['#pfile'].l.click();assert.equal(e['#pdat'].value,'','Feld vor dem Öffnen geleert');assert.equal(e['#pdat'].klicks,i+1)}
  e['#pdat'].files=[datei];e['#pdat'].l.change({target:e['#pdat']});assert.ok(e['#pfile'].disabled&&e['#pdel'].disabled&&e['#pcode'].disabled,'Knöpfe gesperrt');
  await pause(90);assert.equal(e['#pm'].textContent,'Profil wird gelesen …');await fertig;
  assert.match(meld,/^Profil übernommen\. 4\.000 neue Fehlstellungen liegen im Fehlertraining\./);assert.equal(S.mist.length,4000);assert.equal(gesp,1);assert.equal(g.st.get('p').fehler.length,4000);
  assert.match(P.status(),/Stand 1\.1\.2026, 120 Partien, 4\.000 Fehlstellungen/)}finally{raeume()}});
test('BE.29 Fehler stehen oben in einem verständlichen Satz, Knöpfe wieder frei, kein Fehlertraining bei vollem Speicher',async()=>{const g=geraet({putFehler:voll()});setze(g);
 try{const P=await import('../profil.js?be29f');await P.laden();const{e,root}=seite(),S={mist:[]};P.binden(root,{S,save:()=>{},neu:()=>assert.fail('neu')});
  e['#pcd'].value='{kaputt';e['#pcode'].l.click();await pause(100);assert.equal(e['#pm'].textContent,'Das lässt sich nicht lesen. Nimm die Profildatei oder den Code, den der PC erstellt hat.');assert.equal(e['#pcd']['@aria-invalid'],'true');assert.equal(e['#pfile'].disabled,false);
  e['#pdat'].files=[{text:async()=>JSON.stringify(demo())}];e['#pdat'].l.change({target:e['#pdat']});await pause(100);assert.match(e['#pm'].textContent,/nicht genug Platz für das Profil/);assert.equal(S.mist.length,0);assert.equal(e['#pdel'].disabled,false)}finally{raeume()}});
test('BE.29 app.js: Profil vor dem ersten Bild geladen, Statuszeile am Anfang von Fortschritt, save() schluckt keinen Fehler',()=>{const a=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
 assert.ok(a.indexOf('Pr.laden()')>0&&a.indexOf('Pr.laden()')<a.indexOf("\ntab('home',0)"),'laden vor dem Start');assert.match(a,/<h2 class="lt">Fortschritt<\/h2>\$\{Pr\.kopf\(\)\}/);
 const sv=a.slice(a.indexOf('function save(){'),a.indexOf('\n',a.indexOf('function save(){')));assert.ok(!/catch\{\}/.test(sv),'kein leeres catch');assert.match(sv,/speicherVoll\(\)/);assert.ok(!/localStorage[^;]*sc-profil/.test(a))});
