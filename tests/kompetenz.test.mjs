import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {ART} from '../muster.js';
import {K,V,IDS,KOMPETENZEN,ART_KOMPETENZ,KARTE_KOMPETENZ,KARTE_OHNE,THEMA_KOMPETENZ,THEMEN_OHNE,kompetenzAufgabe,kompetenzKarte,kompetenzenFehler,
 wilson,eigeneZuege,uebung,partie,pruefung,neuesModell,ladeModell,stand,rang,binomOben,vergleich,deckel} from '../kompetenz.js';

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

test('Deckel wie partien.js: höchstens 5 je Partie (die ersten nach Zug), je Stellung einmal, gut zählt nicht',()=>{
 const acht=[7,2,5,1,8,3,6,4].map(z=>fehl('a','einsteller',{zug:z,fen:'f'+z}));
 assert.deepEqual(deckel(acht).map(e=>e.zug),[1,2,3,4,5]);
 assert.equal(partie([spiel('a',100)],acht).sicherheit.klassen.blitz.fehler,5,'8 Fehler einer Partie zählen 5');
 const doppelt=[fehl('b','einsteller',{zug:3,fen:'x'}),fehl('b','drohung',{zug:9,fen:'x'}),fehl('b','einsteller',{zug:4,fen:'y'}),fehl('b','gut',{zug:1,fen:'z'})];
 assert.deepEqual(deckel(doppelt).map(e=>e.fen),['x','y'],'doppelte Stellung einmal, gut zählt nicht');
 const p=partie([spiel('b',100)],doppelt);assert.equal(p.sicherheit.klassen.blitz.fehler,2);assert.equal(p.drohung.klassen.blitz.fehler,0);
 // je Partie getrennt gedeckelt, gut verdrängt keinen Fehler
 const zwei=[...Array(6)].flatMap((_,i)=>[fehl('c','einsteller',{zug:i+1,fen:'c'+i}),fehl('d','einsteller',{zug:i+1,fen:'d'+i}),fehl('c','gut',{zug:0,fen:'g'+i})]);
 const q=partie([spiel('c',100),spiel('d',100)],zwei).sicherheit.klassen.blitz;assert.equal(q.fehler,10)});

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

// ---------- KM.2: Vergleich zweier Zählungen
const nahe=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,a+' ≠ '+b);
test('Bedingter Binomialtest: fünf von Hand gerechnete Fälle',()=>{
 // 3 Fehler vorher, 0 nachher, gleich viele Züge: P(X≥3 | 3, ½) = 1/8
 let v=vergleich({fehler:3,zuege:100},{fehler:0,zuege:100});nahe(binomOben(3,3,.5),1/8);assert.equal(v.belegt,false);assert.equal(v.richtung,'weniger');
 // 4 zu 0: 1/16 = 6,25 % → belegt
 v=vergleich({fehler:4,zuege:100},{fehler:0,zuege:100});nahe(v.p,.0625,1e-4);assert.equal(v.belegt,true);
 // 10 zu 2 bei je 1000 Zügen: (C(12,10)+C(12,11)+C(12,12))/2^12 = 79/4096
 nahe(binomOben(10,12,.5),79/4096);assert.equal(vergleich({fehler:10,zuege:1000},{fehler:2,zuege:1000}).belegt,true);
 // ungleiche Zugzahlen, 300 zu 100: p = ¾; 8 zu 1 → P(X≥8 | 9, ¾) = 9·¾⁸·¼ + ¾⁹ = 3·¾⁸ ≈ 30 %
 nahe(binomOben(8,9,.75),3*.75**8);v=vergleich({fehler:8,zuege:300},{fehler:1,zuege:100});assert.equal(v.belegt,false);
 // knapp über der Schwelle: 5 zu 1 bei gleichen Zügen → (C(6,5)+C(6,6))/64 = 7/64 ≈ 10,9 %
 nahe(binomOben(5,6,.5),7/64);v=vergleich({fehler:5,zuege:200},{fehler:1,zuege:200});assert.ok(v.p>K.BELEGT_P);assert.equal(v.belegt,false)});

test('Vergleich: Anstieg, Gleichstand und fehlende Daten sind nie belegt',()=>{
 let v=vergleich({fehler:2,zuege:100},{fehler:2,zuege:100});nahe(v.p,11/16,1e-4);assert.equal(v.richtung,'gleich');assert.equal(v.belegt,false);
 v=vergleich({fehler:1,zuege:1000},{fehler:20,zuege:1000});assert.equal(v.richtung,'mehr');assert.ok(v.p>.99);assert.equal(v.belegt,false);
 for(const [a,b] of [[{fehler:0,zuege:1500},{fehler:0,zuege:800}],[{fehler:30,zuege:1500},{fehler:0,zuege:0}],[{fehler:0,zuege:0},{fehler:3,zuege:100}],[null,undefined]]){
  v=vergleich(a,b);assert.equal(v.p,1);assert.equal(v.belegt,false)}
 assert.equal(vergleich({fehler:30,zuege:1500},{fehler:0,zuege:0}).richtung,null);
 assert.equal(binomOben(0,10,.3),1);assert.equal(binomOben(11,10,.3),0);
 // große Zählungen ohne Unterlauf: k = 1000, p = ½, X ≥ 500 → etwas über ½
 const g=binomOben(500,1000,.5);assert.ok(g>.5&&g<.52,String(g))});

test('40 Ausgangspartien und eine Partie mit 5 Fehlern: kein belegter Unterschied',()=>{
 const basis={fehler:32,zuege:40*40};   // 2 Fehler je 100 Züge
 for(const k of [5,0]){const v=vergleich(basis,{fehler:k,zuege:40});assert.equal(v.belegt,false,'eine Partie mit '+k+' Fehlern');assert.ok(v.p>.4)}});

// Simulation: 40 Partien zu 40 eigenen Zügen vor und nach Kurbeginn, wahre Quote vorher 2 je 100 Züge.
// Zufall nur mit festem Startwert (mulberry32).
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=.02,ZUEGE=40,PARTIEN=40,LAEUFE=1000;
const zaehle=(rng,quote)=>{let k=0;for(let g=0;g<PARTIEN;g++){const r=quote(rng);for(let i=0;i<ZUEGE;i++)if(rng()<r)k++}return{fehler:k,zuege:PARTIEN*ZUEGE}};
const TYPEN={gleich:()=>R,besser:()=>R/2,schlechter:()=>R*1.5,schwankend:rng=>R*(.5+rng())};   // schwankend: je Partie zwischen 1 und 3 je 100, im Mittel gleich
const anteilBelegt=(typ,start)=>{const rng=mulberry(start);let b=0;for(let i=0;i<LAEUFE;i++)if(vergleich(zaehle(rng,()=>R),zaehle(rng,TYPEN[typ])).belegt)b++;return b/LAEUFE};

test('Simulation von vier Lernertypen mit festem Startwert',()=>{const a=Object.fromEntries(Object.keys(TYPEN).map(t=>[t,anteilBelegt(t,20261227)]));
 assert.ok(a.gleich<=.12,'gleich: '+a.gleich);assert.ok(a.schwankend<=.12,'schwankend: '+a.schwankend);   // gleiche wahre Quote
 assert.ok(a.schlechter<=.01,'schlechter: '+a.schlechter);
 assert.ok(a.besser>=.7,'besser: '+a.besser);   // halbierte Quote wird nach 40 Partien meist erkannt
 assert.equal(anteilBelegt('gleich',20261227),a.gleich)});   // gleicher Startwert, gleiches Ergebnis
