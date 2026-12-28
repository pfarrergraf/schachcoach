import test from 'node:test';import assert from 'node:assert/strict';import zlib from 'node:zlib';
import {pruefen,lesen,hinweis,abschnitt,markdown} from '../profil.js';import * as Ln from '../lernen.js';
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
test('Fehlstellungen ohne Doppelte ins Fehlertraining (Planer, nicht S.mist)',()=>{const st={karten:{}};Ln.fehlerHinzu(st,F1,'Bc4',{art:'taktik'});assert.equal(Ln.profilAbgleich(st,demo()),1);assert.equal(Object.keys(st.karten).length,2);assert.equal(Ln.profilAbgleich(st,demo()),0)});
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
  const k=P.kopf();assert.match(k,/Profil vom PC: 120 Partien vom 1\.1\.2025 bis 31\.12\.2025, 4\.000 Fehlstellungen\. Erstellt am 1\.1\.2026\./);assert.match(k,/id="pfile">Aktualisieren</);assert.match(k,/id="pdel">Entfernen</);assert.match(k,/id="pm" role="status"/);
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
 try{const P=await import('../profil.js?be29e');await P.laden();const{e,root}=seite(),st={karten:{}};let gesp=0,meld=null;const fertig=new Promise(r=>P.binden(root,{save:alt=>{gesp++;return Ln.profilAbgleich(st,P.profil(),alt)},neu:t=>{meld=t;r()}}));
  const txt=JSON.stringify(gross()),datei={text:()=>pause(150).then(()=>txt)};
  for(let i=0;i<2;i++){e['#pdat'].value='C:\\fakepath\\profil.json';e['#pfile'].l.click();assert.equal(e['#pdat'].value,'','Feld vor dem Öffnen geleert');assert.equal(e['#pdat'].klicks,i+1)}
  e['#pdat'].files=[datei];e['#pdat'].l.change({target:e['#pdat']});assert.ok(e['#pfile'].disabled&&e['#pdel'].disabled&&e['#pcode'].disabled,'Knöpfe gesperrt');
  await pause(90);assert.equal(e['#pm'].textContent,'Profil wird gelesen …');await fertig;
  assert.match(meld,/^Profil übernommen\. 4\.000 neue Fehlstellungen liegen im Fehlertraining\./);assert.equal(Object.keys(st.karten).length,4000);assert.equal(gesp,1);assert.equal(g.st.get('p').fehler.length,4000);
  assert.match(P.status(),/120 Partien vom 1\.1\.2025 bis 31\.12\.2025, 4\.000 Fehlstellungen\. Erstellt am 1\.1\.2026, übernommen am \d+\.\d+\.\d{4}, \d\d:\d\d Uhr\.$/)}finally{raeume()}});
test('BE.29 Fehler stehen oben in einem verständlichen Satz, Knöpfe wieder frei, kein Fehlertraining bei vollem Speicher',async()=>{const g=geraet({putFehler:voll()});setze(g);
 try{const P=await import('../profil.js?be29f');await P.laden();const{e,root}=seite();let gesp=0;P.binden(root,{save:()=>{gesp++;return 0},neu:()=>assert.fail('neu')});
  e['#pcd'].value='{kaputt';e['#pcode'].l.click();await pause(100);assert.equal(e['#pm'].textContent,'Das lässt sich nicht lesen. Nimm die Profildatei oder den Code, den der PC erstellt hat.');assert.equal(e['#pcd']['@aria-invalid'],'true');assert.equal(e['#pfile'].disabled,false);
  e['#pdat'].files=[{text:async()=>JSON.stringify(demo())}];e['#pdat'].l.change({target:e['#pdat']});await pause(100);assert.match(e['#pm'].textContent,/nicht genug Platz für das Profil/);assert.equal(gesp,0);assert.equal(e['#pdel'].disabled,false)}finally{raeume()}});
test('BE.29 app.js: Profil vor dem ersten Bild geladen, Statuszeile am Anfang von Fortschritt, save() schluckt keinen Fehler',()=>{const a=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
 assert.ok(a.indexOf('Pr.laden()')>0&&a.indexOf('Pr.laden()')<a.indexOf("\ntab('home',0)"),'laden vor dem Start');assert.match(a,/<h2 class="lt">Fortschritt<\/h2>\$\{Pr\.kopf\(\)\}/);
 const sv=a.slice(a.indexOf('function save(){'),a.indexOf('\n',a.indexOf('function save(){')));assert.ok(!/catch\{\}/.test(sv),'kein leeres catch');assert.match(sv,/speicherVoll\(\)/);assert.ok(!/localStorage[^;]*sc-profil/.test(a))});

// BE.31: Statuszeile mit Zeitraum, erstellt, übernommen; Liste „Übernahmen“ in IndexedDB; Rückfrage bei älterem Profil
const mit=(erstellt,bis='2025-12-31',partien=120)=>{const o=demo();o.erstellt=erstellt;o.stand={...o.stand,bis,partien};return o};
test('BE.31 Statuszeile: Zeitraum, Partien, Fehlstellungen, erstellt, übernommen mit Uhrzeit',async()=>{const g=geraet();setze(g);
 try{const P=await import('../profil.js?be31a');await P.laden();const t0=new Date(2026,11,29,9,5).getTime(),jetzt=Date.now;Date.now=()=>t0;try{await P.speichern(demo())}finally{Date.now=jetzt}
  assert.equal(P.status(),'Profil vom PC: 120 Partien vom 1.1.2025 bis 31.12.2025, 2 Fehlstellungen. Erstellt am 1.1.2026, übernommen am 29.12.2026, 09:05 Uhr.');
  const k=P.kopf();assert.match(k,/<details id="pue"[^>]*><summary><span>Profil vom PC: 120 Partien/,'Antippen der Statuszeile öffnet die Übernahmen');assert.match(k,/<b>Übernahmen<\/b>/);
  assert.match(k,/1 Übernahme<\/p><ul[^>]*><li>29\.12\.2026, 09:05 Uhr · Datei · Stand 1\.1\.2026 · 120 Partien<\/li><\/ul>/);
  const e=mit('2026-02-01');e.fehler=e.fehler.slice(0,1);e.stand={...e.stand,partien:1};assert.match(P.status(e),/^Profil vom PC: 1 Partie vom 1\.1\.2025 bis 31\.12\.2025, 1 Fehlstellung\. Erstellt am 1\.2\.2026, übernommen am /)}finally{raeume()}});
test('BE.31 Übernahmen: die letzten zehn mit Gesamtzahl, liegen in IndexedDB neben dem Profil, nicht in localStorage',async()=>{const g=geraet();setze(g);
 try{const P=await import('../profil.js?be31b');await P.laden();for(let i=1;i<=12;i++)await P.speichern(mit(`2026-01-${String(i).padStart(2,'0')}`,'2025-12-31',100+i),i==12?'link':i==11?'code':'datei');
  const u=P.uebernahmen();assert.equal(u.n,12);assert.equal(u.l.length,10);assert.deepEqual(u.l.slice(0,3).map(x=>[x.weg,x.stand,x.partien]),[['link','2026-01-12',112],['code','2026-01-11',111],['datei','2026-01-10',110]]);
  assert.equal(g.st.get('u').n,12);assert.equal(g.ls.size,0,'nichts in localStorage');
  const h=P.liste();assert.match(h,/^<p[^>]*>12 Übernahmen, die letzten 10<\/p>/);assert.equal((h.match(/<li>/g)||[]).length,10);assert.match(h,/· Link · Stand 12\.1\.2026 · 112 Partien/);assert.match(h,/· Code · Stand 11\.1\.2026/);assert.ok(!h.includes('Stand 2.1.2026'),'die ältesten fallen heraus');
  const Q=await import('../profil.js?be31c');await Q.laden();assert.equal(Q.uebernahmen().n,12,'nächster Start liest die Liste');assert.match(Q.status(),/Erstellt am 12\.1\.2026, übernommen am /);
  await Q.loeschen();assert.equal(g.st.get('u').n,12,'Entfernen des Profils lässt die Liste stehen')}finally{raeume()}});
test('BE.31 umgezogenes Profil ohne Vermerk: keine Übernahmezeit, Liste sagt es',async()=>{const g=geraet();g.ls.set('sc-profil',JSON.stringify(demo()));setze(g);
 try{const P=await import('../profil.js?be31d');await P.laden();assert.match(P.status(),/Erstellt am 1\.1\.2026\.$/);assert.match(P.kopf(),/Noch keine Übernahme vermerkt/)}finally{raeume()}});
test('BE.31 älter: zuerst nach erstellt, bei gleichem Tag nach dem Ende der Partien',async()=>{const{aelter}=await import('../profil.js');const a=mit('2026-01-10','2025-12-31');
 assert.equal(aelter(mit('2026-01-09'),a),true);assert.equal(aelter(mit('2026-01-11'),a),false);assert.equal(aelter(mit('2026-01-10','2025-12-30'),a),true);assert.equal(aelter(mit('2026-01-10'),a),false);assert.equal(aelter(mit('2020-01-01'),null),false)});
test('BE.31 älteres Profil über neueres: Rückfrage; Nein lässt alles, Ja übernimmt; neueres ohne Frage',async()=>{const g=geraet();setze(g);
 try{const P=await import('../profil.js?be31e');await P.laden();await P.speichern(mit('2026-03-01'));const fragen=[];let antwort=false,meld=null,warte;
  const{e,root}=seite(),alts=[];P.binden(root,{save:alt=>{alts.push(alt?.erstellt);return 0},neu:t=>{meld=t;warte?.()},frage:t=>{fragen.push(t);return antwort}});
  const waehle=o=>{e['#pdat'].files=[{text:async()=>JSON.stringify(o)}];e['#pdat'].l.change({target:e['#pdat']})};
  waehle(mit('2026-02-01'));await pause(120);assert.deepEqual(fragen,['Dieses Profil ist älter als das vorhandene. Trotzdem übernehmen?']);assert.equal(e['#pm'].textContent,'Nicht übernommen. Das vorhandene Profil bleibt.');
  assert.equal(P.profil().erstellt,'2026-03-01');assert.equal(P.uebernahmen().n,1);assert.equal(alts.length,0);assert.equal(e['#pfile'].disabled,false);assert.equal(meld,null);
  antwort=true;await new Promise(r=>{warte=r;waehle(mit('2026-02-01'))});assert.equal(fragen.length,2);assert.equal(P.profil().erstellt,'2026-02-01');assert.equal(P.uebernahmen().n,2);assert.match(meld,/^Profil übernommen\. Keine neuen Fehlstellungen/);assert.deepEqual(alts,['2026-03-01'],'save bekommt das bisherige Profil');
  meld=null;e['#pcd'].value=JSON.stringify(mit('2026-04-01'));await new Promise(r=>{warte=r;e['#pcode'].l.click()});assert.equal(fragen.length,2,'neueres Profil ohne Rückfrage');assert.equal(P.uebernahmen().l[0].weg,'code')}finally{raeume()}});

// be-q1: Profil-Fehlstellungen getrennt von S.mist; Übungsstand je Stellung nur im Planer (stand.karten['f|<EPD>'])
const F3='rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',F4='rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2';
const mitF=(erstellt,...fs)=>({...mit(erstellt),fehler:fs.map(([fen,san])=>({fen,san,best:'e4',mo:'fork'}))});
test('be-q1 neues Profil ersetzt die Fehlstellungen, der Übungsstand gleicher Stellungen bleibt',()=>{const st=Ln.neuerStand(),id=f=>Ln.fehlerKarte(f,'').id,T=Date.UTC(2026,11,29,9);
 const A=mitF('2026-01-01',[F1,'Bc4'],[F2,'a6'],[F3,'d6']);assert.equal(Ln.profilAbgleich(st,A,null,{jetzt:T}),3);assert.equal(st.karten[id(F1)].motiv,'fork');assert.equal(st.karten[id(F1)].best,'e4');
 Ln.antwort(st,Ln.karteAus({karten:new Map},st,id(F1)),{ok:true,sek:10,jetzt:T});const s1=JSON.stringify(st.karten[id(F1)]);assert.ok(st.karten[id(F1)].n>0,'F1 geübt');
 Ln.fehlerHinzu(st,F3,'d6',{art:'taktik'});
 const B=mitF('2026-02-01',[F1,'Bc4'],[F4,'c5']);assert.equal(Ln.profilAbgleich(st,B,A,{jetzt:T}),1,'nur F4 neu');
 assert.equal(JSON.stringify(st.karten[id(F1)]),s1,'Übungsstand von F1 unverändert');assert.ok(st.karten[id(F4)]);assert.equal(st.karten[id(F2)],undefined,'nie geübtes F2 fällt weg');assert.ok(st.karten[id(F3)],'eigene Karte (art) bleibt');
 assert.ok(!('n' in B.fehler[0])&&!('s' in B.fehler[0]),'kein Übungsstand im Profil');
 const st2=Ln.neuerStand();Ln.profilAbgleich(st2,A);Ln.profilAbgleich(st2,B,A,{eigen:new Set([Ln.fehlerKarte(F2,'').id.slice(2)])});assert.ok(st2.karten[id(F2)],'Stellung aus eigenem S.mist bleibt')});
test('be-q1 app.js: keine Kopie mehr nach S.mist, alte pf-Kopien fallen erst nach ladeOderMigriere weg, Übernahme reicht das bisherige Profil durch',()=>{const a=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),p=fs.readFileSync(new URL('../profil.js',import.meta.url),'utf8');
 assert.ok(!/pf:1/.test(a+p),'niemand schreibt pf:1');assert.ok(!/syncMist|uebernehmen\(S/.test(a+p));assert.match(a,/LZ=Ln\.ladeOderMigriere\(S,K\);profilKarten\(\);fuelle\(\);/);
 const f=a.slice(a.indexOf('function profilKarten('),a.indexOf('\n',a.indexOf('function profilKarten(')));assert.match(f,/S\.mist=S\.mist\.filter\(x=>!x\.pf\)/);assert.match(f,/Ln\.profilAbgleich\(LZ,Pr\.profil\(\),alt,\{eigen:/);
 assert.match(a,/Pr\.binden\(\$\('#page'\),\{save:pcKarten,/);assert.match(a,/const pcKarten=async alt=>\{await lernen\(\)\.catch\(\(\)=>\{\}\);const n=LZ\?profilKarten\(alt\):null;save\(\);return n\}/)});
test('be-q1 Fehlertraining noch nicht geladen: Meldung ohne Zahl',async()=>{const g=geraet();setze(g);
 try{const P=await import('../profil.js?beq1');await P.laden();const{e,root}=seite();let meld;const fertig=new Promise(r=>P.binden(root,{save:()=>null,neu:t=>{meld=t;r()}}));
  e['#pdat'].files=[{text:async()=>JSON.stringify(demo())}];e['#pdat'].l.change({target:e['#pdat']});await fertig;assert.equal(meld,'Profil übernommen. Die Fehlstellungen kommen gleich ins Fehlertraining.')}finally{raeume()}});

// BE.28: Profil vom PC verschlüsselt über profil.bin/profil.ver, Schlüssel einmalig über den Link #profil=…
import {verpacken} from '../tools/profil-bin.mjs';import {spawnSync} from 'node:child_process';import os from 'node:os';import path from 'node:path';
const KEY='AAECAwQFBgcICQoLDA0ODw',FALSCH='DwAODQwLCgkIBwYFBAMCAQ',H=36e5,T0=Date.UTC(2026,11,29,8);
// Erfundener Server: liefert profil.ver/profil.bin, zählt Abrufe und merkt sich die Optionen
const server=()=>{const s={ver:null,bin:null,n:{},opt:[],weg:false,holen:async(u,o)=>{s.n[u]=(s.n[u]||0)+1;s.opt.push(o);if(s.weg)throw new TypeError('offline');const d=u=='profil.ver'?s.ver:u=='profil.bin'?s.bin:null;
 return{ok:d!=null,text:async()=>String(d),arrayBuffer:async()=>{const b=Buffer.from(d);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}},
 setze:async(o,k=KEY)=>{const r=await verpacken(JSON.stringify(o),k);s.ver=r.ver;s.bin=r.bin;return r},null:()=>{s.n={}}};return s};
test('BE.28 Hin- und Rückweg: Werkzeug verschlüsselt, App entschlüsselt über den Link, danach höchstens stündlich und nur bei neuer Fassung',async()=>{const g=geraet();setze(g);
 try{const P=await import('../profil.js?be28a');await P.laden();const s=server(),r0=await s.setze(mit('2026-03-01'));
  assert.match(r0.ver,/^2026-03-01 [0-9a-f]{64}\n$/);assert.ok(!r0.bin.includes(Buffer.from('"fehler"')),'kein Klartext in profil.bin');
  assert.equal(P.linkLesen('#plan=AAECAwQFBgcICQoLDA0ODw'),null);assert.equal(P.linkLesen('#profil='+KEY),KEY);
  const r=await P.abholen({holen:s.holen,jetzt:T0});assert.equal(r.satz,'Neue Auswertung vom PC übernommen (Stand 1.3.2026).');assert.equal(r.alt,null);
  assert.equal(P.profil().erstellt,'2026-03-01');assert.equal(g.st.get('p').fehler.length,2);assert.equal(P.uebernahmen().l[0].weg,'link');assert.ok(s.opt.every(o=>o.cache=='no-store'),'ohne Zwischenspeicher');
  assert.equal(g.ls.get('sc-profil-key'),KEY);assert.equal(g.ls.get('sc-profil-ver'),r0.ver.trim());
  s.null();assert.equal(await P.abholen({holen:s.holen,jetzt:T0+10*6e4}),null);assert.deepEqual(s.n,{},'innerhalb der Stunde kein Abruf');
  s.null();assert.equal(await P.abholen({holen:s.holen,jetzt:T0+2*H}),null);assert.deepEqual(s.n,{'profil.ver':1},'unveränderte Fassung: profil.bin wird nicht geholt');assert.equal(P.uebernahmen().n,1);
  await s.setze(mit('2026-03-08'));s.null();const r2=await P.abholen({holen:s.holen,jetzt:T0+3*H});assert.equal(r2.alt.erstellt,'2026-03-01');assert.match(r2.satz,/Stand 8\.3\.2026/);assert.equal(P.uebernahmen().n,2);
  const v2=await s.setze(mit('2026-02-01'));s.null();assert.equal(await P.abholen({holen:s.holen,jetzt:T0+4*H}),null,'älteres Profil still übersprungen');
  assert.equal(P.profil().erstellt,'2026-03-08');assert.equal(g.st.get('p').erstellt,'2026-03-08');assert.equal(P.uebernahmen().n,2);assert.equal(g.ls.get('sc-profil-ver'),v2.ver.trim(),'gesehene Fassung gemerkt');
  s.null();assert.equal(await P.abholen({holen:s.holen,jetzt:T0+5*H}),null);assert.deepEqual(s.n,{'profil.ver':1},'älteres wird nicht stündlich neu geladen');
  const Q=await import('../profil.js?be28a2');await Q.laden();s.null();assert.equal(await Q.abholen({holen:s.holen,jetzt:T0+5*H+1}),null);assert.deepEqual(s.n,{},'Stundenbremse gilt auch nach dem Neustart');
  await s.setze(mit('2026-03-08'));assert.ok(await Q.abholen({holen:s.holen,jetzt:T0+6*H}));await Q.loeschen();assert.equal(await Q.abholen({holen:s.holen,jetzt:T0+8*H}),null,'nach Entfernen kommt dieselbe Fassung nicht von selbst');assert.equal(Q.profil(),null);
  Q.linkLesen('#profil='+KEY);const r3=await Q.abholen({holen:s.holen,jetzt:T0+8*H+1});assert.match(r3.satz,/Stand 8\.3\.2026/,'der Link bringt sie zurück');assert.equal(Q.profil().erstellt,'2026-03-08');assert.equal(Q.uebernahmen().l[0].weg,'link');
  await s.setze(mit('2026-02-01'));Q.linkLesen('#profil='+KEY);assert.deepEqual(await Q.abholen({holen:s.holen,jetzt:T0+9*H}),{fehler:'Das Profil vom PC ist älter als das auf diesem Gerät. Das vorhandene bleibt.'},'nach dem Link sagt die App, warum nichts kam');assert.equal(Q.profil().erstellt,'2026-03-08')}finally{raeume()}});
test('BE.28 falscher Schlüssel: Meldung nur direkt nach dem Link, nichts gespeichert, nichts gemerkt',async()=>{const g=geraet();setze(g);
 try{const P=await import('../profil.js?be28b');await P.laden();const s=server();await s.setze(mit('2026-03-01'));P.linkLesen('#profil='+FALSCH);
  const r=await P.abholen({holen:s.holen,jetzt:T0});assert.deepEqual(r,{fehler:'Das Profil vom PC ließ sich nicht öffnen. Prüf den Link und deine Internetverbindung.'});
  assert.equal(P.profil(),null);assert.ok(!g.ls.has('sc-profil-key'),'falscher Schlüssel bleibt nicht');assert.ok(!g.ls.has('sc-profil-ver'));assert.equal(g.st.has('p'),false);
  g.ls.set('sc-profil-key',FALSCH);assert.equal(await P.abholen({holen:s.holen,jetzt:T0+2*H}),null,'ohne Link still');assert.ok(!g.ls.has('sc-profil-ver'));assert.equal(P.profil(),null);
  g.ls.delete('sc-profil-key');s.null();assert.equal(await P.abholen({holen:s.holen,jetzt:T0+4*H}),null);assert.deepEqual(s.n,{},'ohne Schlüssel kein Abruf')}finally{raeume()}});
test('BE.28 Netz weg beim Link: Meldung, Schlüssel bleibt für den nächsten Versuch; neue profil.ver zu alter profil.bin wird nicht gemerkt',async()=>{const g=geraet();setze(g);
 try{const P=await import('../profil.js?be28c');await P.laden();const s=server();await s.setze(mit('2026-03-01'));s.weg=true;P.linkLesen('#profil='+KEY);
  assert.match((await P.abholen({holen:s.holen,jetzt:T0})).fehler,/Internetverbindung/);assert.equal(g.ls.get('sc-profil-key'),KEY);
  const alt=s.bin;await s.setze(mit('2026-03-08'));s.bin=alt;s.weg=false;assert.equal(await P.abholen({holen:s.holen,jetzt:T0+2*H}),null,'Prüfsumme passt nicht: still');
  assert.equal(P.profil(),null);assert.ok(!g.ls.has('sc-profil-ver'));assert.equal(g.ls.get('sc-profil-zeit'),'0','beim nächsten Start gleich wieder');
  await s.setze(mit('2026-03-08'));const r=await P.abholen({holen:s.holen,jetzt:T0+2*H+6e4});assert.match(r.satz,/Stand 8\.3\.2026/);assert.equal(P.profil().erstellt,'2026-03-08')}finally{raeume()}});
test('BE.28 Werkzeug: ohne Schlüsseldatei wird profil.bin nicht überschrieben; ohne profil.bin wird der Schlüssel angelegt',()=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'be28-')),src=path.join(d,'p.json'),kf=path.join(d,'k.txt'),tool=new URL('../tools/profil-bin.mjs',import.meta.url).pathname;
 try{fs.writeFileSync(src,JSON.stringify(mit('2026-03-01')));let r=spawnSync(process.execPath,[tool,src,kf,d],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);
  assert.match(fs.readFileSync(kf,'utf8'),/^[\w-]{22}$/);assert.ok(!r.stdout.includes(fs.readFileSync(kf,'utf8')),'Schlüssel nicht in der Ausgabe');assert.match(fs.readFileSync(path.join(d,'profil.ver'),'utf8'),/^2026-03-01 [0-9a-f]{64}\n$/);
  const bin=fs.readFileSync(path.join(d,'profil.bin'));fs.rmSync(kf);r=spawnSync(process.execPath,[tool,src,kf,d],{encoding:'utf8'});assert.equal(r.status,1);assert.match(r.stderr,/Schlüsseldatei fehlt/);
  assert.ok(fs.readFileSync(path.join(d,'profil.bin')).equals(bin),'profil.bin unverändert');assert.ok(!fs.existsSync(kf));
  fs.writeFileSync(src,'{"v":2}');fs.writeFileSync(kf,KEY);r=spawnSync(process.execPath,[tool,src,kf,d],{encoding:'utf8'});assert.notEqual(r.status,0,'kein Profil: nichts geschrieben');assert.ok(fs.readFileSync(path.join(d,'profil.bin')).equals(bin))}
 finally{fs.rmSync(d,{recursive:true,force:true})}});
test('BE.28 binden wartet auf ein async save (Fehlertraining erst geladen)',async()=>{const g=geraet();setze(g);
 try{const P=await import('../profil.js?be28d');await P.laden();const{e,root}=seite();let meld;const f=new Promise(r=>P.binden(root,{save:async()=>{await pause(30);return 3},neu:t=>{meld=t;r()}}));
  e['#pdat'].files=[{text:async()=>JSON.stringify(demo())}];e['#pdat'].l.change({target:e['#pdat']});await f;assert.match(meld,/^Profil übernommen\. 3 neue Fehlstellungen liegen im Fehlertraining\./)}finally{raeume()}});
test('BE.28 app.js und sw.js: Link vor allem anderen gelesen, Abholen erst nach laden(), profil.bin/profil.ver nie zwischengespeichert',()=>{const a=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),w=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 assert.ok(a.indexOf('Pr.linkLesen()')>0&&a.indexOf('Pr.linkLesen()')<a.indexOf('Pr.laden()'));assert.match(a,/PRL\.then\(\(\)=>Pr\.abholen\(\)\)/);assert.match(a,/save:pcKarten/);assert.match(a,/const pcKarten=async alt=>\{await lernen\(\)\.catch/);
 assert.ok(!/profil\.(bin|ver)/.test(w.match(/const C=.*\n/)[0]),'nicht in der Liste von sw.js');const i=w.indexOf("/\\/profil\\.(bin|ver)$/");assert.ok(i>0&&i<w.indexOf('caches.open(EN)')&&i<w.indexOf('c.put(e.request,r.clone())'),'vor jedem Zwischenspeicher durchgereicht')});
