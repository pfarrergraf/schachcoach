import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {ART} from '../muster.js';
import {K,V,IDS,KOMPETENZEN,ART_KOMPETENZ,KARTE_KOMPETENZ,KARTE_OHNE,THEMA_KOMPETENZ,THEMEN_OHNE,kompetenzAufgabe,kompetenzKarte,kompetenzenFehler,
 wilson,eigeneZuege,uebung,partie,pruefung,neuesModell,ladeModell,stand,rang} from '../kompetenz.js';

const T=Date.UTC(2026,11,27,12),D=864e5;
// Partie mit n eigenen Zügen (Weiß), Fehlereinträge dazu
const mv=n=>Array(2*n).fill('x').join(' ');
const spiel=(id,n,o={})=>({id,sp:'blitz',v:'standard',me:'w',win:'w',at:T-D,mv:mv(n),...o});
const fehl=(id,art,o={})=>({id,art,ph:'mitte',vor:50,nach:-250,...o});
// viele Partien zu je 40 eigenen Zügen, f(i) liefert die Fehler der Partie i
const serie=(anzahl,f,o={})=>{const P=[],F=[];for(let i=0;i<anzahl;i++){const id='g'+i;P.push(spiel(id,40,o));F.push(...f(i,id))}return{P,F}};

test('Zehn Kompetenzen, Voraussetzungen zeigen auf vorhandene',()=>{assert.equal(KOMPETENZEN.length,10);assert.equal(new Set(IDS).size,10);
 for(const k of KOMPETENZEN)for(const v of k.voraus)assert.ok(IDS.includes(v),k.id+' → '+v)});

test('Jede Fehlerart aus muster.js ist zugeordnet',()=>{for(const a of Object.keys(ART)){assert.ok(IDS.includes(ART_KOMPETENZ[a]),a);
 assert.ok(kompetenzenFehler(fehl('g',a)).length>=1,a)}
 assert.deepEqual(Object.keys(ART_KOMPETENZ).sort(),Object.keys(ART).sort())});

test('Phase zählt zusätzlich zur Art, Stellung nur im Mittelspiel als Plan',()=>{
 assert.deepEqual(kompetenzenFehler(fehl('g','einsteller',{ph:'auf'})).sort(),['eroeffnung','sicherheit']);
 assert.deepEqual(kompetenzenFehler(fehl('g','drohung',{ph:'end'})).sort(),['drohung','endspiel']);
 assert.deepEqual(kompetenzenFehler(fehl('g','stellung',{ph:'mitte'})),['plan']);
 assert.deepEqual(kompetenzenFehler(fehl('g','stellung',{ph:'auf'})),['eroeffnung']);
 assert.deepEqual(kompetenzenFehler(fehl('g','stellung',{ph:'end'})),['endspiel']);
 assert.deepEqual(kompetenzenFehler({art:'gut'}),[])});

test('Verwerten und Zeit am Fehler',()=>{assert.ok(kompetenzenFehler(fehl('g','stellung',{vor:350,nach:80})).includes('verwerten'));
 assert.ok(!kompetenzenFehler(fehl('g','stellung',{vor:350,nach:120})).includes('verwerten'));
 assert.ok(kompetenzenFehler(fehl('g','einsteller',{rest:20})).includes('zeit'));
 assert.ok(kompetenzenFehler(fehl('g','einsteller',{rest:200,dauer:3})).includes('zeit'));
 assert.ok(!kompetenzenFehler(fehl('g','einsteller',{rest:200,dauer:30})).includes('zeit'));
 assert.ok(!kompetenzenFehler(fehl('g','einsteller')).includes('zeit'),'ohne Uhr keine Zeit');
 assert.ok(kompetenzenFehler(fehl('g','einsteller',{rest:200,dauer:30,ur:'vorschnell'})).includes('zeit'),'Ursache hat Vorrang');
 assert.ok(!kompetenzenFehler(fehl('g','einsteller',{rest:10,ur:'nicht_gesehen'})).includes('zeit'));
 assert.ok(kompetenzenFehler(fehl('g','einsteller',{rest:200,dauer:30,ur:'nicht_gesehen',us:'zeitnot'})).includes('zeit'),'Selbstauskunft überstimmt');
 assert.ok(kompetenzenFehler(fehl('g','einsteller',{rest:10,ur:'unbekannt'})).includes('zeit'),'unbekannt gilt als keine Ursache')});

test('Jede Kartenart aus lernen.js ist zugeordnet, Fehlerkarte folgt der Art',()=>{
 const arten=new Set(['lernen.js','kette.js','baum.js','app.js'].flatMap(f=>[...readFileSync(new URL('../'+f,import.meta.url),'utf8').matchAll(/typ:'([a-z]+)'/g)].map(m=>m[1])));
 assert.ok(['kette','baum','kapitel'].every(t=>arten.has(t)));
 for(const t of arten){if(KARTE_OHNE.includes(t)){assert.equal(kompetenzKarte({typ:t}),null);continue}assert.ok(IDS.includes(kompetenzKarte({typ:t})),t)}
 for(const t of ['zug','taktik','sicher','fehler','endspiel'])assert.ok(KARTE_KOMPETENZ[t],t);
 assert.equal(kompetenzKarte({typ:'fehler',art:'drohung'}),'drohung');assert.equal(kompetenzKarte({typ:'fehler',art:'chance'}),'taktik');
 assert.equal(kompetenzKarte({typ:'fehler'}),'sicherheit');assert.equal(kompetenzKarte({typ:'sicher'}),'sicherheit');
 assert.throws(()=>kompetenzKarte({typ:'neu'}))});

test('Jedes Aufgabenthema aus puzzles.json ist zugeordnet oder ausdrücklich ausgenommen',()=>{
 const P=JSON.parse(readFileSync(new URL('../puzzles.json',import.meta.url),'utf8')),th=new Set(P.flatMap(p=>p[4].split(' ')));
 assert.equal(th.size,51);for(const t of th)assert.ok(THEMEN_OHNE.includes(t)||IDS.includes(THEMA_KOMPETENZ[t]),t);
 for(const p of P.slice(0,500))assert.ok(IDS.includes(kompetenzAufgabe(p[4])));
 assert.equal(kompetenzAufgabe('middlegame fork mateIn2'),'matt');assert.equal(kompetenzAufgabe('endgame rookEndgame skewer'),'endspiel');
 assert.equal(kompetenzAufgabe('fork pin'),'taktik');assert.equal(kompetenzAufgabe('middlegame defensiveMove'),'drohung');
 assert.equal(kompetenzAufgabe('endgame'),'taktik');assert.throws(()=>kompetenzAufgabe('unbekanntesThema'));
 assert.equal(kompetenzKarte({typ:'taktik',themen:'mateIn1'}),'matt')});

test('Wilson-Bereich wird mit mehr Daten enger und enthält den Anteil',()=>{const b=n=>{const[lo,hi]=wilson(.3*n,n);assert.ok(lo<=.3&&.3<=hi);return hi-lo};
 assert.ok(b(10)>b(40));assert.ok(b(40)>b(160));assert.ok(b(160)>b(1000));assert.deepEqual(wilson(0,0),[0,1]);
 // von Hand: k=5, n=10, z=1,2816: z²=1,6425, Mitte 0,5, Halbbreite 1,2816·√(0,025+0,0041)/1,1643=0,1878 → 0,3122 bis 0,6878
 const[lo,hi]=wilson(5,10);assert.ok(Math.abs(lo-.3122)<1e-3&&Math.abs(hi-.6878)<1e-3)});

test('Eigene Züge kommen aus der Partie',()=>{assert.equal(eigeneZuege({mv:'e4 e5 Nf3',me:'w'}),2);assert.equal(eigeneZuege({mv:'e4 e5 Nf3',me:'b'}),1);
 assert.equal(eigeneZuege({mv:'e4',me:'w',zn:7}),7);assert.equal(eigeneZuege({}),null)});

test('Übung zählt nur erste Begegnungen ohne Tipp im Fenster',()=>{const a=[
 {t:T-D,id:'s1',y:'sicher',o:1},{t:T-D/2,id:'s1',y:'sicher',o:0},          // Wiederholung zählt nicht
 {t:T-D,id:'s2',y:'sicher',o:0,h:1},{t:T,id:'s2',y:'sicher',o:1},          // erste Begegnung mit Tipp: Karte zählt nicht
 {t:T-70*D,id:'s3',y:'sicher',o:1},{t:T-D,id:'s3',y:'sicher',o:1},         // erste Begegnung vor dem Fenster
 {t:T-D,id:'s4',y:'sicher',o:0},
 {t:T-D,id:'t1',y:'taktik',o:1,th:'mateIn2'},{t:T-D,id:'f1',y:'fehler',o:1,art:'drohung'},{t:T-D,id:'z1',y:'zug',o:1,kp:'plan'}];
 const u=uebung(a,{jetzt:T});assert.equal(u.sicherheit.n,2);assert.equal(u.sicherheit.k,1);assert.equal(u.matt.n,1);assert.equal(u.drohung.n,1);
 assert.equal(u.plan.n,1,'ausdrückliche Kompetenz hat Vorrang');assert.equal(u.eroeffnung.n,0);assert.equal(u.sicherheit.genug,false)});

test('Unter der Mindestmenge steht „zu wenig Daten“ statt einer Einstufung',()=>{
 const wenig=Array.from({length:K.MIN_BEGEGNUNGEN-1},(_,i)=>({t:T-D,id:'s'+i,y:'sicher',o:1})),genug=[...wenig,{t:T-D,id:'sx',y:'sicher',o:0}];
 const{P,F}=serie(Math.ceil(K.MIN_ZUEGE/40)-1,(i,id)=>i%3?[]:[fehl(id,'einsteller')]);
 let s=stand(neuesModell(),{antworten:wenig,partien:P,fehler:F},{jetzt:T}).komp.sicherheit;
 assert.equal(s.uebung.text,'zu wenig Daten');assert.equal(s.partie.text,'zu wenig Daten');assert.equal(s.genug,false);assert.equal(s.status,'offen');
 assert.equal(rang(stand(neuesModell(),{partien:P,fehler:F},{jetzt:T}),neuesModell()).liste.length,0,'kein Rang ohne genug Partien');
 s=stand(neuesModell(),{antworten:genug,partien:[...P,spiel('neu',40)],fehler:F},{jetzt:T}).komp.sicherheit;
 assert.equal(s.uebung.text,undefined);assert.equal(s.uebung.n,K.MIN_BEGEGNUNGEN);assert.equal(s.partie.text,undefined);assert.equal(s.status,'beobachtet')});

test('Partie: je 100 Züge, Bullet und fremde Varianten zählen nicht, Klassen getrennt, Fehler ohne Partie zählen nicht',()=>{
 const P=[spiel('a',50),spiel('b',50),spiel('c',100,{sp:'bullet'}),spiel('d',100,{v:'chess960'}),spiel('r',200,{sp:'rapid'})];
 const F=[fehl('a','einsteller'),fehl('b','einsteller',{vor:100,nach:-900}),fehl('c','einsteller'),fehl('d','einsteller'),fehl('r','drohung'),fehl('x','einsteller')];
 const p=partie(P,F);assert.deepEqual(Object.keys(p.sicherheit.klassen).sort(),['blitz','rapid']);
 const b=p.sicherheit.klassen.blitz;assert.equal(b.zuege,100);assert.equal(b.fehler,2);assert.equal(b.je100,2);assert.equal(b.verlust,650);assert.equal(b.gedeckelt,true);
 assert.ok(b.bereich[0]<2&&2<b.bereich[1]);assert.equal(p.sicherheit.haupt,'rapid');assert.equal(p.drohung.klassen.rapid.je100,.5);
 assert.equal(p.rechnen.quelle,null);assert.equal(p.rechnen.text,'erst in Stufe 2 messbar');
 assert.equal(partie([spiel('u',40,{ungenau:true})],[]).sicherheit.klassen.blitz.ungenau,true);
 assert.deepEqual(partie([spiel('v',40,{mx:400,win:'b'}),spiel('w',40,{mx:400}),spiel('y',40)],[]).verwerten.klassen.blitz.verspielt,{k:1,n:2});
 assert.deepEqual(partie([spiel('v',40,{win:'b',st:'outoftime'}),spiel('w',40,{win:'b',st:'mate'}),spiel('y',40,{win:''}),spiel('z',40)],[]).zeit.klassen.blitz.aufZeit,{k:1,n:2});
 // Mattwert gedeckelt
 assert.equal(partie([spiel('m',40)],[fehl('m','matt',{vor:0,nach:-99999})]).drohung.klassen.blitz.verlust,K.VERLUST_DECKEL)});

test('Prüfungskanal je Kompetenz mit Datum',()=>{const p=pruefung([{komp:'sicherheit',t:2,klassen:{sicher:[11,12],fehler:[10,12]},bestanden:true},{komp:'sicherheit',t:1,klassen:{sicher:[6,12],fehler:[6,12]},bestanden:false},{komp:'xx',t:3}]);
 assert.equal(p.sicherheit.n,2);assert.equal(p.sicherheit.bestanden,1);assert.equal(p.sicherheit.letzte.t,2);assert.deepEqual(p.sicherheit.letzte.klassen.fehler,[10,12]);assert.equal(p.drohung.n,0)});

test('Drei Kanäle bleiben getrennt, Modell trägt die Version',()=>{const m=neuesModell();assert.equal(m.v,V);assert.deepEqual(ladeModell({v:99}),neuesModell());assert.equal(ladeModell(m),m);
 const s=stand(m,{},{jetzt:T});assert.equal(s.v,V);assert.equal(s.quelle,'browser');assert.equal(stand(m,{profil:true},{jetzt:T}).quelle,'profil');
 for(const id of IDS){const k=s.komp[id];assert.ok('uebung' in k&&'partie' in k&&'pruefung' in k);assert.equal(k.wert,undefined);
  assert.equal(k.partie.text,id=='rechnen'?'erst in Stufe 2 messbar':'zu wenig Daten');assert.equal(k.uebung.text,'zu wenig Daten')}});

// 40 Partien zu je 40 Zügen = 1600 eigene Züge
const profil=(f,o)=>{const{P,F}=serie(40,f,o);return{partien:P,fehler:F}};

test('Rang nach Quote × Verlust × übbarem Anteil',()=>{
 const d=profil((i,id)=>[...(i%2?[]:[fehl(id,'einsteller',{vor:0,nach:-400})]),...(i%4?[]:[fehl(id,'chance',{vor:0,nach:-300})]),...(i%10?[]:[fehl(id,'drohung',{vor:0,nach:-800})])]);
 const r=rang(stand(neuesModell(),d,{jetzt:T}),neuesModell());
 assert.deepEqual(r.liste.slice(0,3).map(x=>x.id),['sicherheit','drohung','taktik']);   // 1,25×400, 0,25×800, 0,625×300
 assert.equal(r.liste[0].uebbar,K.UEBBAR_UNBEKANNT);assert.ok(r.ohne.includes('rechnen'));
 // übbarer Anteil verschiebt: Drohungsfehler mit bekannter Ursache wiegen doppelt
 const d2=profil((i,id)=>[...(i%2?[]:[fehl(id,'einsteller',{vor:0,nach:-400})]),...(i%5?[]:[fehl(id,'drohung',{vor:0,nach:-1000,ur:'nicht_gesehen'})])]);
 assert.equal(rang(stand(neuesModell(),d2,{jetzt:T}),neuesModell()).liste[0].id,'drohung')});

test('Voraussetzung ordnet vor: Kompetenz hinter laufender Kur ihrer Voraussetzung, ohne eigene Kur',()=>{
 const d=profil((i,id)=>[...(i%4?[]:[fehl(id,'einsteller',{vor:0,nach:-300})]),fehl(id,'drohung',{vor:0,nach:-500}),...(i%3?[]:[fehl(id,'stellung',{vor:0,nach:-250})])]);
 const ohne=rang(stand(neuesModell(),d,{jetzt:T}),neuesModell());assert.equal(ohne.liste[0].id,'drohung');assert.deepEqual(ohne.fokus,['drohung','plan']);
 const m={...neuesModell(),kuren:{sicherheit:{start:T-5*D,sp:'blitz',status:'training'}}},r=rang(stand(m,d,{jetzt:T}),m),ids=r.liste.map(x=>x.id);
 assert.ok(ids.indexOf('drohung')>ids.indexOf('sicherheit'));assert.deepEqual(r.liste.find(x=>x.id=='drohung').wartetAuf,['sicherheit']);
 assert.deepEqual(r.fokus,['sicherheit','plan'],'Drohung wartet, Plan rückt nach');assert.equal(stand(m,d,{jetzt:T}).komp.sicherheit.status,'training')});

test('Höchstens zwei Kuren',()=>{const d=profil((i,id)=>['einsteller','drohung','chance','stellung'].map(a=>fehl(id,a,{vor:0,nach:-300})));
 assert.equal(rang(stand(neuesModell(),d,{jetzt:T}),neuesModell()).fokus.length,K.MAX_KUREN);
 const zwei={...neuesModell(),kuren:{plan:{start:T-9*D,status:'training'},matt:{start:T-3*D,status:'hinweis'}}},r=rang(stand(zwei,d,{jetzt:T}),zwei);
 assert.deepEqual(r.fokus,['plan','matt']);assert.deepEqual(r.neu,[]);
 const drei={...neuesModell(),kuren:{plan:{start:3,status:'training'},matt:{start:1,status:'uebung_sitzt'},endspiel:{start:2,status:'training'},taktik:{start:0,status:'behoben'}}};
 assert.deepEqual(rang(stand(drei,d,{jetzt:T}),drei).fokus,['matt','endspiel'],'auch bei fehlerhaftem Stand nie mehr als zwei')});

test('Kein Zugriff auf DOM oder Speicher im Modul',()=>{const s=readFileSync(new URL('../kompetenz.js',import.meta.url),'utf8');
 for(const w of ['document','window','localStorage','indexedDB','Math.random'])assert.ok(!s.includes(w),w);assert.ok(!/^import /m.test(s),'keine Abhängigkeiten')});
