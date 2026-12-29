// Spur TE: Einbau des ersten Kreislaufs (docs/vision-2500/PLAN.md, Abschnitt 6, TE.1 bis TE.7).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import zlib from 'node:zlib';
import {kat,Ln,T0} from './lernen-daten.mjs';
import {uebung} from '../kompetenz.js';
const root=new URL('../',import.meta.url),datei=f=>fs.readFileSync(new URL(f,root),'utf8');
const DAY=Ln.DAY,speicher=()=>({m:{},getItem(k){return this.m[k]??null},setItem(k,v){this.m[k]=v},removeItem(k){delete this.m[k]}});
const FEN='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
// Stand Version 1, wie ihn die App bis TE.1 gespeichert hat (Felder aus neuerStand, Protokoll {t,k,y,o,s,u?})
const alterStand=()=>({v:1,
 karten:{[kat.nach.zug[0].id]:{typ:'zug',s:3,d:5,f:20000,l:19990,n:2,x:0},['f|'+FEN.split(' ').slice(0,4).join(' ')]:{typ:'fehler',fen:FEN,san:'Nxe5',s:.4,d:6,n:0,x:0,l:19990,f:19990,art:'einsteller'},
  [kat.nach.taktik[0].id]:{typ:'taktik',n:1,x:1,w:0,wf:0,st:0,t1:30,l:19990,f:19991}},
 lek:{[kat.lessons[0].id]:{n:1,t:19980}},g:[kat.nach.taktik[0].id],tg:{19990:{zug:[2,1,12]}},
 log:[{t:T0-5*DAY,k:'a',y:'zug',o:1,s:6},{t:T0-4*DAY,k:'a',y:'sicher',o:0,s:3,u:'falle'},{t:T0-4*DAY,k:'l',l:kat.lessons[0].id,e:0},{t:T0-3*DAY,k:'b',q:.8,m:4,l:10,z:1100}],
 pt:[{t:T0-DAY,einst:2,zuege:40,z20:150,uhr:'5+3',verbrauch:300,schnell:1,zeitnot:0}],dz:{zug:[4,30]},
 tempo:{z:1100,limit:10,runden:[{t:T0-3*DAY,q:.8,med:4,limit:10,z:1100}],zuletzt:['t|x']},th:{fork:[3,5]},r:1450,neuStopp:false,alt:{sicher:[4,6]},migriert:T0-30*DAY});

test('TE.1: Stand Version 1 lädt verlustfrei als Version 2',()=>{const a=alterStand(),st=speicher();st.setItem(Ln.KEY,JSON.stringify(a));
 const b=Ln.laden(st);assert.equal(b.v,2);assert.equal(Ln.V,2);
 const {v,...rest}=b,{v:_,...restA}=a;assert.deepEqual(rest,restA,'alles außer der Version bleibt gleich');
 Ln.antwort(b,kat.nach.zug[0],{ok:true,sek:5,jetzt:T0});assert.equal(b.log.at(-1).e,undefined,'geübte Zugkarte aus v1 gilt als schon begegnet');
 Ln.antwort(b,{id:'f|'+FEN.split(' ').slice(0,4).join(' '),typ:'fehler',fen:FEN,san:'Nxe5',art:'einsteller'},{ok:true,sek:5,jetzt:T0});assert.equal(b.log.at(-1).e,1,'nie geübte Fehlerkarte schon');
 assert.equal(Ln.hebe({v:3,karten:{},log:[]}),null);assert.equal(Ln.hebe(null),null);assert.equal(Ln.hebe({v:1}),null);
 const n=Ln.neuerStand();assert.equal(n.v,2);assert.equal(Ln.hebe(n),n)});

test('TE.1: Version 2 übersteht Speichern und Laden, alte Einträge bleiben im Protokoll',()=>{const st=speicher(),s=Ln.hebe(alterStand());
 Ln.antwort(s,kat.nach.zug[1],{ok:true,sek:5,jetzt:T0});Ln.speichern(s,st);const b=Ln.laden(st);assert.equal(b.v,2);assert.deepEqual(b.karten,s.karten);assert.deepEqual(b.log,s.log);assert.equal(b.log.length,5)});

test('TE.1: Alter Export (Code mit lz Version 1) wird beim Import gehoben, neuer Export ebenso',()=>{const S={r:1450,hist:[[T0,1450]],les:{},th:{},seen:[],mist:[],lz:alterStand()};
 const code=Buffer.from(unescape(encodeURIComponent(JSON.stringify(S))),'binary').toString('base64');
 const o=JSON.parse(decodeURIComponent(escape(Buffer.from(code,'base64').toString('binary')))),lz=o.lz&&Ln.hebe(o.lz);
 assert.equal(lz.v,2);assert.equal(lz.log.length,4);assert.equal(lz.tempo.z,1100);assert.deepEqual(lz.pt,S.lz.pt);
 const neu=JSON.parse(JSON.stringify(lz));assert.equal(Ln.hebe(neu).v,2);
 const app=datei('app.js');assert.match(app,/const lz=o\.lz&&Ln\.hebe\(o\.lz\);if\(o\.lz&&!lz\)throw 0;/,'Import hebt den Stand');assert.ok(!/lz\.v!=1/.test(app),'Import lehnt Version 2 nicht ab')});

test('TE.1: Antwort trägt Karte, Tipp, Fehlversuche, Kompetenz und erste Begegnung',()=>{const s=Ln.neuerStand(),t=kat.nach.taktik.find(k=>/mate/i.test(k.themen))||kat.nach.taktik[0];
 Ln.antwort(s,t,{ok:false,fehl:2,sek:40,jetzt:T0});const a=s.log.at(-1);assert.equal(a.id,t.id);assert.equal(a.f,2);assert.equal(a.e,1);assert.equal(a.h,undefined);assert.equal(a.kp,Ln.kompetenzVon(t));assert.ok(a.kp);
 Ln.antwort(s,t,{ok:true,sek:20,jetzt:T0+DAY});assert.equal(s.log.at(-1).e,undefined,'Wiederholung ist keine erste Begegnung');assert.equal(s.log.at(-1).f,undefined);
 const fk=Ln.fehlerHinzu(s,FEN,'Nxe5',{art:'einsteller',jetzt:T0});Ln.antwort(s,fk,{ok:true,tipp:true,sek:12,jetzt:T0});const f=s.log.at(-1);assert.deepEqual([f.y,f.h,f.kp,f.art,f.e],['fehler',1,'sicherheit','einsteller',1]);
 Ln.antwort(s,fk,{ok:true,sek:8,jetzt:T0+2*DAY});assert.equal(s.log.at(-1).e,undefined);
 const z=kat.nach.zug[3];Ln.antwort(s,z,{ok:true,sek:4,jetzt:T0});assert.equal(s.log.at(-1).kp,'eroeffnung');assert.equal(s.log.at(-1).e,1);
 const L=kat.lessons.find(l=>(kat.lek.get(l.id)||[]).length>1&&!kat.lek.get(l.id).includes(z));Ln.lektionFertig(s,kat,L.id,{jetzt:T0});Ln.antwort(s,kat.lek.get(L.id)[0],{ok:true,sek:4,jetzt:T0+DAY});
 assert.equal(s.log.at(-1).e,undefined,'erste Abfrage nach der Lektion misst das Behalten, keine erste Begegnung');
 const unb=Ln.log(s,{t:T0,k:'a',y:'blick',o:1,s:2});assert.equal(unb.id,undefined,'Partieblick hat keine Karte');assert.equal(Ln.kompetenzVon({typ:'blick'}),null)});

test('TE.1: Übungskanal zählt nur erste Begegnungen ohne Tipp, auch wenn das Protokoll gekürzt ist',()=>{const s=Ln.neuerStand(),ks=kat.nach.sicher.slice(0,3);
 Ln.antwort(s,ks[0],{ok:true,sek:3,jetzt:T0});Ln.antwort(s,ks[1],{ok:true,tipp:true,sek:3,jetzt:T0});Ln.antwort(s,ks[2],{ok:false,sek:3,jetzt:T0});
 Ln.antwort(s,ks[2],{ok:true,sek:3,jetzt:T0+DAY});
 const u=uebung(Ln.ersteAntworten(s),{jetzt:T0+DAY});assert.equal(u.sicherheit.n,2,'mit Tipp zählt nicht');assert.equal(u.sicherheit.k,1,'die Wiederholung macht die erste Antwort nicht richtig');
 s.log.splice(0,3);assert.equal(uebung(Ln.ersteAntworten(s),{jetzt:T0+DAY}).sicherheit.n,0,'nach dem Kürzen gilt die Wiederholung nicht als erste Begegnung');
 assert.equal(uebung(s.log,{jetzt:T0+DAY}).sicherheit.n,1,'ohne Markierung zählte sie fälschlich')});

test('TE.1: Minuten je Kompetenz aus dem Protokoll, Lektionen zählen zur Eröffnung, alte Einträge über die Kartenart',()=>{const s=Ln.hebe(alterStand());
 Ln.antwort(s,kat.nach.sicher[0],{ok:true,sek:30,jetzt:T0});Ln.antwort(s,kat.nach.sicher[1],{ok:true,sek:30,jetzt:T0});
 const L=kat.lessons.find(l=>kat.lek.get(l.id)?.length);Ln.lektionFertig(s,kat,L.id,{sek:120,jetzt:T0});const l=s.log.at(-1);assert.equal(l.id,undefined,'Lektion zählt nie als Antwort');
 const m=Ln.minutenJeKompetenz(s,{von:T0-DAY,bis:T0+1});assert.deepEqual(m,{sicherheit:1,eroeffnung:2});
 const alt=Ln.minutenJeKompetenz(s,{bis:T0-DAY});assert.deepEqual(alt,{eroeffnung:.1,sicherheit:.1})});

test('TE.1: Kartenbildschirme melden Fehlversuche, kompetenz.js ist offline verfügbar',()=>{const app=datei('app.js'),sw=datei('sw.js');
 for(const r of ['fehl:bad','fehl:wrong','fehl:falsch','fehl:fz'])assert.ok(app.includes(r),r);
 assert.ok(sw.includes("'kompetenz.js'"));assert.match(datei('lernen.js'),/from '\.\/kompetenz\.js'/)});

// TE.2: Partie-Zählung. Neue Auswertung speichert zn und fa, alte Partien werden beim Lesen genähert.
import {pruefe,zaehlung,artenJePartie} from '../partien.js';import {Chess} from '../chess.js';import {partie,eigeneZuege} from '../kompetenz.js';
const MV='e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#';
test('TE.2: neu ausgewertete Partie liefert eigene Züge und Fehler je Art',async()=>{const c=new Chess();for(const s of MV.split(' '))c.move(s);
 const nach=c.history({verbose:true})[6].after,rate=async fen=>({cp:fen==nach?400:0,pv:[]});
 const r=await pruefe({id:'neu',at:1,sp:'blitz',me:'w',win:'b',mv:MV},rate);
 assert.equal(r.zn,7);assert.equal(r.zn,eigeneZuege({mv:MV,me:'w'}));assert.equal(r.n,1,'Nxe5 als Fehler gefunden');
 assert.deepEqual(r.fa,{[r.e.find(x=>x.art!='gut').art]:1});assert.equal(Object.values(r.fa).reduce((a,b)=>a+b,0),r.n);
 const s=await pruefe({id:'s',at:1,sp:'blitz',me:'b',win:'b',mv:MV},async()=>({cp:0,pv:[]}));assert.equal(s.zn,7);assert.deepEqual(s.fa,{})});

test('TE.2: alte Partie aus dem Vorrat genähert und ungenau, neue genau, unausgewertete ohne Zählung',()=>{
 const E=[{id:'alt',art:'einsteller'},{id:'alt',art:'einsteller'},{id:'alt',art:'taktik'},{id:'alt',art:'gut'},{id:'neu',art:'einsteller'}],fa=artenJePartie(E);
 assert.deepEqual(fa.alt,{einsteller:2,taktik:1});
 const alt={id:'alt',sp:'rapid',v:'standard',me:'b',win:'w',mv:MV,n:4,mx:350},neu={id:'neu',sp:'blitz',v:'standard',me:'w',win:'b',mv:MV,n:1,mx:0,zn:7,fa:{einsteller:1}},offen={id:'o',sp:'blitz',v:'standard',me:'w',mv:MV,todo:5};
 assert.deepEqual(zaehlung(alt,fa.alt),{zn:7,fa:{einsteller:2,taktik:1},ungenau:true});
 assert.deepEqual(zaehlung({...alt,id:'leer'},fa.leer),{zn:7,fa:{},ungenau:true},'ausgewertet ohne Fehler im Vorrat');
 assert.deepEqual(zaehlung(neu,fa.neu),{zn:7,fa:{einsteller:1}},'gespeicherte Zählung hat Vorrang vor dem Vorrat');
 assert.deepEqual(zaehlung(offen,{}),{},'noch nicht ausgewertet: nichts genähert');
 const P=partie([{...alt,...zaehlung(alt,fa.alt)},{...neu,...zaehlung(neu,fa.neu)}],[]);
 assert.equal(P.sicherheit.klassen.rapid.ungenau,true);assert.equal(P.sicherheit.klassen.blitz.ungenau,false);assert.equal(P.sicherheit.klassen.rapid.zuege,7);
 assert.deepEqual(P.verwerten.klassen.rapid.verspielt,{k:1,n:1},'mx aus alle() speist verspielt')});

test('TE.2: eine() speichert zn und fa, alle() liefert zn, mx, n, v und ungenau',()=>{const p=datei('partien.js');
 assert.match(p,/x\.zn=r\.zn;x\.fa=r\.fa/);const a=p.slice(p.indexOf('export const alle'));for(const k of['v:g.v','n:g.n','mx:g.mx','zaehlung(g,fa[g.id])'])assert.ok(a.includes(k),k)});

// ---------- TE.3 Kompetenzprofil auf „Fortschritt“
const meine=await import('../meine.js');
const partieTE3=(i,o={})=>({id:'g'+i,sp:'blitz',v:'standard',me:'w',n:1,zn:40,mv:'e4 e5',win:'w',...o});
test('TE.3: unausgewertete Partien zählen nicht, unter der Mindestmenge keine Einstufung',()=>{
 const partien=[partieTE3(1),partieTE3(2,{n:null,zn:undefined,mv:Array(200).fill('e4').join(' ')})],fehler=[{id:'g1',art:'einsteller',fen:'x',vor:200,nach:-200,zug:10}];
 const st=meine.kompetenzStand({partien,fehler,jetzt:T0}),k=st.komp.sicherheit.partie;
 assert.equal(k.klassen.blitz.zuege,40,'nur die ausgewertete Partie');assert.equal(k.klassen.blitz.partien,1);
 const h=meine.kompetenzHtml(st);
 assert.match(h,/Kontrolle vor dem Zug/);assert.match(h,/zu wenig Daten · 40 von 1\.500 eigenen Zügen \(Blitz\)/);assert.match(h,/0 von 20 ersten Begegnungen/);
 assert.doesNotMatch(h,/Fehler je 100 Züge|beim ersten Mal richtig|<svg/,'ohne Einstufung kein Wert und kein Bereich');
 assert.match(h,/erst in Stufe 2 messbar/,'rechnen hat seinen eigenen Text');assert.match(h,/noch keine Prüfung/)});

test('TE.3: ab der Mindestmenge Bereich und Datenmenge je Kanal, genäherte Partien als ungenau',()=>{
 const partien=Array.from({length:40},(_,i)=>partieTE3(i,i==3?{ungenau:true}:{})),fehler=partien.slice(0,24).map(g=>({id:g.id,art:'einsteller',fen:g.id,vor:150,nach:-150,zug:12}));
 const antworten=Array.from({length:25},(_,i)=>({t:T0-i*DAY,k:'a',id:'t|'+i,y:'sicher',o:i%5?1:0,e:1}));
 const st=meine.kompetenzStand({antworten,partien,fehler,jetzt:T0}),h=meine.kompetenzHtml(st,{nachProfil:true});
 const sich=h.split('<div class="kp">')[1];
 assert.match(sich,/80 % beim ersten Mal richtig, Bereich \d+ % bis \d+ % · 25 erste Begegnungen/);
 assert.match(sich,/1,5 Fehler je 100 Züge, Bereich \d,\d+ bis \d,\d+ · 1\.600 Züge aus 40 Partien \(Blitz\) · teils genähert, darum ungenau/);
 assert.equal((sich.match(/<svg [^>]*role="img" aria-label="[^"]+"/g)||[]).length,2,'zwei Bereiche als SVG mit Beschriftung');
 assert.match(h,/nach deinem PC-Profil/);
 const dro=h.split('<div class="kp">')[2];assert.match(dro,/Drohungen/);assert.match(dro,/Partie<\/span><small>zu wenig Daten|Fehler je 100 Züge/)});

test('B4: Kompetenzen ohne Daten in je einer Zeile, die drei Kanäle erst mit Daten',async()=>{
 const leer=meine.kompetenzHtml(meine.kompetenzStand({jetzt:T0}));
 assert.equal((leer.match(/<div class="kp ko"><b>[^<]+<\/b><small>noch keine Daten[^<]*<\/small><\/div>/g)||[]).length,10,'zehn Zeilen, je Name und „noch keine Daten“');
 assert.doesNotMatch(leer,/zu wenig Daten|<div class="kz">|noch keine Prüfung/,'ohne Daten keine Kanäle');
 assert.match(leer,/<b>Kontrolle vor dem Zug<\/b><small>noch keine Daten<\/small>/);assert.match(leer,/noch keine Daten \(Partie: erst in Stufe 2 messbar\)/);
 const eine=meine.kompetenzHtml(meine.kompetenzStand({antworten:[{t:T0-DAY,id:'t|1',y:'sicher',o:1,e:1}],jetzt:T0}));
 const sich=eine.split('<div class="kp">')[1];assert.match(sich,/Kontrolle vor dem Zug/);assert.match(sich,/1 von 20 ersten Begegnungen/);assert.match(sich,/Partie<\/span>/);assert.match(sich,/noch keine Prüfung/);
 assert.equal((eine.match(/class="kp ko"/g)||[]).length,9,'die übrigen bleiben einzeilig');
 const pr=meine.kompetenzHtml(meine.kompetenzStand({modell:{...(await import('../kompetenz.js')).neuesModell(),pruef:[{komp:'drohung',t:T0,klassen:{},bestanden:true}]},jetzt:T0}));
 assert.match(pr.split('<div class="kp">')[1],/Drohungen.*1 von 1 bestanden/s,'eine Prüfung reicht für die Kanäle');
 assert.match(datei('style.css'),/\.kp\.ko\{display:flex/)});

test('TE.3: Fortschritt zeigt das Profil, Partien und Fehler aus derselben ungedeckelten Spanne',()=>{const a=datei('app.js'),p=datei('partien.js');
 assert.match(a,/id="kp">\$\{kpHtml\(\)\}/);assert.match(a,/Pa\.zaehlDaten\(\)/);assert.match(a,/Ln\.ersteAntworten\(LZ\)/);assert.match(a,/if\(t=='me'\)ladeKp\(\)/);
 assert.match(p,/export const zaehlDaten=async\(\)=>\{const fehler=await alleFehler\(\);return\{partien:await alle\(fehler\),fehler\}\}/)});

// ---------- TE.5: Heute bekommt Schritte aus der Empfehlung
const {kurPlan}=await import('../meine.js');const {neuesModell}=await import('../kompetenz.js');
const T5=Date.UTC(2026,11,27,12);
// n ausgewertete Blitzpartien zu je 40 eigenen Zügen vor T5, je zwei Einsteller (→ sicherheit)
const reihe5=(n,o={})=>{const partien=[],fehler=[];for(let i=0;i<n;i++){const id='k'+i;partien.push({id,sp:'blitz',v:'standard',me:'w',win:'w',n:1,zn:40,at:T5-30*DAY+i*36e5,...o});
 for(let j=0;j<2;j++)fehler.push({id,art:'einsteller',ph:'mitte',vor:50,nach:-250,zug:j+1,fen:id+'/'+j})}return{antworten:[],partien,fehler}};

test('TE.5: neue Kandidaten starten ihre Kur vor dem ersten Schritt, empfohlen werden nur laufende Kuren',()=>{const d=reihe5(40);
 const r=kurPlan(null,20,{daten:d,pool:d.fehler,jetzt:T5});
 assert.equal(r.geaendert,true);assert.equal(r.modell.kuren.sicherheit.status,'training');assert.deepEqual(r.modell.kuren.sicherheit.basis,{fehler:80,zuege:1600,partien:40});
 assert.ok(r.schritte.length>0);
 for(const s of r.schritte){assert.equal(s.komp,'sicherheit');assert.deepEqual(s.x,['kur','sicherheit',s.form]);assert.ok(['A','B','C','D','E'].includes(s.form))}
 assert.ok(r.schritte.some(s=>s.form=='D'),'Kontrast mit kontrast.json aus PW.3');
 assert.ok(r.schritte.reduce((a,s)=>a+s.sek,0)<=20*60/2,'höchstens die Hälfte der Einheit');
 // Ohne Daten (noch nicht geladen): dieselbe laufende Kur, nichts zu speichern
 const o=kurPlan(r.modell,20,{daten:null,pool:d.fehler,jetzt:T5});assert.equal(o.geaendert,false);assert.deepEqual(o.schritte.map(s=>s.id),r.schritte.map(s=>s.id));
 // Ohne eigene Fehler der Kompetenz fallen A, B und E heraus; C (Sicher oder Falle?) und D (Kontrast) bleiben
 assert.deepEqual(kurPlan(r.modell,20,{jetzt:T5}).schritte.map(s=>s.form),['C','D']);
 // Zu wenig Zeit nach den Planschritten: keine Kurschritte
 assert.deepEqual(kurPlan(r.modell,1,{jetzt:T5}).schritte,[])});

test('TE.5: ohne gelungenen Start keine Schritte; unausgewertete Partien zählen nicht; die Regel kommt zuerst',()=>{
 const knapp=reihe5(30),r=kurPlan(null,20,{daten:knapp,pool:knapp.fehler,jetzt:T5});
 assert.deepEqual(r.schritte,[]);assert.deepEqual(r.modell.kuren,{});
 const roh=reihe5(40,{n:null});assert.deepEqual(kurPlan(null,20,{daten:roh,pool:roh.fehler,jetzt:T5}).schritte,[]);
 assert.deepEqual(kurPlan(undefined,20).schritte,[]);
 const m={...neuesModell(),kuren:{sicherheit:{start:T5-20*DAY,sp:'blitz',basis:{fehler:80,zuege:1600,partien:40},status:'hinweis'}}},s=kurPlan(m,20,{jetzt:T5}).schritte;
 assert.equal(s[0].form,'regel');assert.deepEqual(s[0].x,['regel','regel_sicherheit'])});

test('TE.5: Einbau in Heute, tue(), Export und Import, Offline',()=>{const a=datei('app.js'),sw=datei('sw.js');
 assert.match(a,/ps=planSchritte\(mins\),ks=kurSchritte\(Math\.max\(0,mins-ps\.reduce\(\(a,x\)=>a\+x\.sek,0\)\/60\)\)/,'Kurzeit aus dem Rest nach den Planschritten');
 assert.match(a,/schritte:\[\.\.\.ps,\.\.\.ks\]/);
 assert.match(a,/const d=kpd\(\),r=kurPlan\(kmod\(\),mins,\{daten:d&&\{antworten:Ln\.ersteAntworten\(LZ\),\.\.\.d\},pool:X\.F\}\);if\(r\.geaendert\)kspeichern\(r\.modell\)/);
 assert.match(a,/localStorage\.setItem\('sc-kompetenz',JSON\.stringify\(m\)\)/);assert.match(a,/if\(t=='home'\)ladeKp\(\)/);
 assert.match(a,/async function tue\(\[a,k,f\]\)/);assert.match(a,/a=='kur'&&f=='C'\)return judge\(\)/);assert.match(a,/if\(a=='regel'\)/);
 assert.match(a,/a=='kur'&&f=='E'\)\{[^\n]*return game\(\{side:x\.fen\.split\(' '\)\[1\],fen:x\.fen\}\)/,'Ernstfall ohne play(): play springt zur Startseite und bräche die Einheit ab');
 assert.match(a,/\.\.\.\(km\?\{kz:km\}:\{\}\)/,'Export enthält sc-kompetenz');
 assert.match(a,/const kz=o\.kz[^;]*;if\(kz!=null&&kmLade\(kz\)!==kz(\|\|[^)]*\))?\)throw 0;delete o\.lz;delete o\.kz;(delete o\.us;)?if\(kz\)kspeichern\(kz\);/,'Import prüft kz, alter Export ohne kz lässt sc-kompetenz stehen');
 assert.match(sw,/'transfer\.js'/)});

// ---------- TE.6: Messung auf „Fortschritt“
const M6=await import('../meine.js'),{kurVerlauf,kurVerlaufHtml,wochenStart,VERLAUF}=M6;
const T6=Date.UTC(2027,0,6,12),START=Date.UTC(2026,11,23,12);   // Mittwoch; Kur seit Mittwoch der Vorwoche der Vorwoche
const kurModell=(o={})=>({...neuesModell(),kuren:{sicherheit:{start:START,sp:'blitz',basis:{fehler:80,zuege:1600,partien:40},status:'training',...o}}});
const reihe6=()=>{const partien=[],fehler=[];let k=0;const p=(at,f,o={})=>{const id='m'+k++;partien.push({id,sp:'blitz',v:'standard',me:'w',win:'w',n:f,zn:40,at,...o});
  for(let j=0;j<f;j++)fehler.push({id,art:'einsteller',ph:'mitte',vor:50,nach:-250,zug:j+1,fen:id+'/'+j})};
 for(let i=0;i<20;i++)p(START-(i+1)*DAY,4);                         // Ausgangszeitraum: zählt nicht in den Wochen
 for(let i=0;i<6;i++)p(Date.UTC(2026,11,24+i%4,10),1);               // Woche 1 (ab Kurbeginn): 6 Fehler in 240 Zügen
 p(Date.UTC(2026,11,24,11),3,{sp:'bullet'});p(Date.UTC(2026,11,25,11),3,{n:null});   // Bullet und unausgewertet zählen nicht
 for(let i=0;i<3;i++)p(Date.UTC(2026,11,29+i,10),2);                 // Woche 2: 6 Fehler in 120 Zügen, unter VERLAUF.DUENN
 for(let i=0;i<2;i++)p(Date.UTC(2027,0,5,10+i),1,{sp:'rapid'});      // Woche 3: nur Schnellschach
 return{partien,fehler}};

test('TE.6: Wochenbeginn ist Montag 0 Uhr, auch über die Zeitumstellung',()=>{
 for(const t of [T6,START,Date.UTC(2026,2,29,12),Date.UTC(2026,9,25,12)]){const w=new Date(wochenStart(t));assert.equal(w.getDay(),1);assert.equal(w.getHours(),0);assert.ok(t-wochenStart(t)<7*DAY)}});

test('TE.6: Verlauf je Woche und Klasse ab Kurbeginn, Ausgangswert fest, Minuten je Kompetenz',()=>{const d=reihe6(),calls=[];
 const v=kurVerlauf(kurModell(),d,{jetzt:T6,minuten:(von,bis)=>(calls.push([von,bis]),{sicherheit:10,taktik:99})}),k=v.komp.sicherheit;
 assert.equal(v.quelle,'browser');assert.deepEqual(Object.keys(v.komp),['sicherheit'],'nur Kompetenzen mit Kur');
 assert.deepEqual(k.basis,{fehler:80,zuege:1600,partien:40,je100:5},'Ausgangswert aus dem Modell, nicht aus den Partien');
 assert.deepEqual(k.klassen,['blitz','rapid'],'Hauptklasse zuerst, Bullet nie');
 assert.equal(k.wochen.length,3);assert.equal(k.wochen[0].von,START,'erste Woche beginnt mit der Kur');
 for(const w of k.wochen.slice(1))assert.equal(new Date(w.von).getDay(),1);
 assert.deepEqual(k.wochen.map(w=>w.klassen.blitz),[{fehler:6,zuege:240,partien:6,je100:2.5},{fehler:6,zuege:120,partien:3,je100:5},{fehler:0,zuege:0,partien:0,je100:null}]);
 assert.deepEqual(k.wochen.map(w=>w.klassen.rapid.fehler),[0,0,2]);
 assert.deepEqual(k.seit,{fehler:12,zuege:360,partien:9,je100:3.333},'seit Kurbeginn in der Messklasse');
 assert.deepEqual(k.wochen.map(w=>w.minuten),[10,10,10]);assert.equal(k.minuten,10);
 assert.deepEqual(calls.at(-1),[START,T6+1],'Minuten seit Kurbeginn');assert.equal(calls[2][1],T6+1,'laufende Woche endet jetzt');
 // Profil vom PC: gleiche Rechnung, Quelle vermerkt; frühere Kur zählt auch; ohne Kur nichts
 assert.equal(kurVerlauf(kurModell({status:'behoben'}),{...d,profil:true},{jetzt:T6}).quelle,'profil');
 assert.ok(kurVerlauf(kurModell({status:'behoben'}),d,{jetzt:T6}).komp.sicherheit);
 assert.deepEqual(kurVerlauf(null,d,{jetzt:T6}).komp,{});assert.deepEqual(kurVerlauf(undefined,undefined,{jetzt:T6}).komp,{});
 // Lange Kur: höchstens VERLAUF.WOCHEN Wochen, die Summe seit Kurbeginn zählt alles
 const lang=kurVerlauf(kurModell({start:START-200*DAY}),d,{jetzt:T6}).komp.sicherheit;assert.equal(lang.wochen.length,VERLAUF.WOCHEN);assert.equal(lang.seit.partien,29)
 // Kurbeginn an einem Sonntag: die Woche ab Montag bekommt ihre eigene Zeile, keine Woche ist länger als sieben Tage
 const so=Date.UTC(2026,11,27,12),w=kurVerlauf(kurModell({start:so}),d,{jetzt:T6}).komp.sicherheit.wochen;
 assert.equal(w.length,3);assert.equal(w[0].von,so);const mo=new Date(w[1].von);assert.equal(mo.getDay(),1);assert.equal(mo.getHours(),0);assert.ok(w[1].von-so<DAY);
 for(let i=0;i<w.length;i++){assert.ok(w[i].bis-w[i].von<=7*DAY+36e5);if(i)assert.equal(w[i-1].bis,w[i].von)}});

test('TE.6: Kurverlauf als SVG mit Ausgangswert, dünne Wochen hohl, Tabelle je Woche',()=>{
 const h=kurVerlaufHtml(kurVerlauf(kurModell(),reihe6(),{jetzt:T6,minuten:()=>({sicherheit:42})}));
 assert.match(h,/<svg class="kv"[^>]*role="img" aria-label="Fehler je 100 Züge je Woche in Blitz, Ausgangswert 5"/);
 assert.match(h,/class="ba"/);assert.equal((h.match(/class="pv"/g)||[]).length,1);assert.equal((h.match(/class="pd"/g)||[]).length,1,'Woche 2 unter 200 Zügen');
 assert.match(h,/<th>Blitz<\/th><th>Schnellschach<\/th><th>Min\.<\/th>/);assert.match(h,/Training: 42 Minuten/);assert.match(h,/Ausgangswert 5 Fehler je 100 Züge \(1\.600 Züge aus 40 Partien\)/);
 assert.equal(kurVerlaufHtml(kurVerlauf(null,{},{jetzt:T6})),'')});

test('B5: ohne Partie seit Kurbeginn kein leeres Diagramm, Ausgangslinie beschriftet',()=>{
 const leer=kurVerlaufHtml(kurVerlauf(kurModell(),{partien:[],fehler:[]},{jetzt:T6}));
 assert.doesNotMatch(leer,/<svg/,'keine Woche mit Partien: kein Diagramm');
 assert.match(leer,/Seit Kurbeginn noch keine Partie in Blitz, die Kurve erscheint mit der ersten Woche mit Partien\./);
 assert.match(leer,/Ausgangswert 5 Fehler je 100 Züge/,'Ausgangswert steht weiter im Text');
 // Nur Schnellschach seit Kurbeginn: die Hauptklasse Blitz hat keine Punkte, also auch kein Diagramm
 const d=reihe6();d.partien=d.partien.filter(g=>g.at<START||g.sp=='rapid');
 assert.doesNotMatch(kurVerlaufHtml(kurVerlauf(kurModell(),d,{jetzt:T6})),/<svg/);
 const h=kurVerlaufHtml(kurVerlauf(kurModell(),reihe6(),{jetzt:T6}));
 assert.match(h,/<line class="ba"[^>]*\/><text class="bt" x="2" y="[\d.]+">Ausgangswert 5<\/text>/,'gestrichelte Linie trägt ihre Beschriftung');
 assert.match(datei('style.css'),/\.kv \.bt\{fill:var\(--sec\)/)});

test('TE.6: Einbau auf Fortschritt, Offline',()=>{const a=datei('app.js'),sw=datei('sw.js');
 assert.match(a,/const kpd=\(\)=>KPD\.d&&mitProfil\(KPD\.d,Pr\.profil\(\)\);/,'Profil vom PC hat Vorrang, auch für Heute');
 assert.match(a,/\+kurVerlaufHtml\(kurVerlauf\(kmod\(\),d,\{minuten:\(von,bis\)=>LZ\?Ln\.minutenJeKompetenz\(LZ,\{von,bis\}\):\{\}\}\)\)/);
 assert.ok(+sw.match(/const C='sc-(\d+)'/)[1]>=43,'Cache-Version mindestens sc-43')});

test('TE.6: Profil vom PC hat Vorrang je Partie, jüngere Browser-Partien kommen dazu',()=>{const {mitProfil}=M6;
 const browser={partien:[{id:'a',sp:'blitz',at:1,n:9,zn:30},{id:'neu',sp:'blitz',at:T6-DAY,n:1,zn:40}],fehler:[{id:'a',art:'einsteller'},{id:'neu',art:'drohung'}]};
 const prof={messung:{v:1,partien:[['a',START,'blitz','w',40,'b','mate',350],['k',START+DAY,'klassisch','b',35,'','draw',null],['kaputt',null,'blitz','w',40]],
  fehler:[['a',3,'einsteller','mitte',80,-220,null],['a',9,'stellung','end',20,-120,'zeitnot'],['k',12,'chance','mitte',150,10,'vorschnell'],['a',4,'',null,0,0,null]]}};
 const d=mitProfil(browser,prof);assert.equal(d.profil,true);
 assert.deepEqual(d.partien.map(g=>[g.id,g.sp,g.n]),[['a','blitz',2],['k','classical',1],['neu','blitz',1]],'Profil zuerst, Browser-Partie a ersetzt, Klasse wie im Browser');
 assert.deepEqual(d.partien[0],{id:'a',at:START,sp:'blitz',v:'standard',me:'w',zn:40,win:'b',st:'mate',mx:350,n:2});
 assert.deepEqual(d.fehler.map(e=>[e.id,e.art,e.ur??null]),[['a','einsteller',null],['a','stellung','zeitnot'],['k','chance','vorschnell'],['neu','drohung',null]]);
 // Ohne gültige Messung (altes Profil, falsche Version): Browser-Daten unverändert
 for(const p of [null,{},{messung:{v:2,partien:[],fehler:[]}},{messung:{v:1,partien:{}}}])assert.equal(mitProfil(browser,p),browser);
 assert.equal(mitProfil(undefined,{}),null);
 // Verlauf und Stand lesen die Quelle: Zeitnot zählt zu zeit, die Partie aus dem Profil zählt in der Kurwoche
 const v=kurVerlauf(kurModell(),d,{jetzt:T6});assert.equal(v.quelle,'profil');assert.equal(v.komp.sicherheit.wochen[0].klassen.blitz.fehler,1);
 const st=M6.kompetenzStand({...d,jetzt:T6});assert.equal(st.quelle,'profil');assert.equal(M6.kompetenzHtml(st).includes('aus deinem PC-Profil'),true)});

// ---------- TE.4: Frage zur Ursache, feste Sätze, Regel mit Stimme
import {SELBST,URSACHEN,selbst,zaehle} from '../diagnose.js';import {FORMEN,REGELN} from '../transfer.js';import {KOMPETENZEN} from '../kompetenz.js';
import * as SZ from '../saetze.js';
test('TE.4: Selbstauskunft überstimmt die Hypothese, „weiß nicht“ speichert nichts',()=>{
 const g={id:'p1',at:T0,sp:'rapid',v:'standard'},e={id:'p1',fen:FEN,zug:12,art:'einsteller',san:'Nxe5',vor:80,nach:-250,ur:'nicht_gesehen'};
 assert.equal(zaehle([e],[g]).ursachen.nicht_gesehen.n,1);
 const s=selbst(e,'falsch_bewertet');assert.equal(s.us,'falsch_bewertet');assert.equal(e.us,undefined,'Eingabe bleibt unverändert');
 const z=zaehle([s],[g]);assert.equal(z.ursachen.falsch_bewertet.n,1);assert.equal(z.ursachen.nicht_gesehen.n,0);
 const w=SELBST.find(x=>x.id==null);assert.ok(w,'„weiß nicht“ steht in der Frage');assert.equal('us'in selbst(s,w.id),false,'löscht eine frühere Antwort');
 for(const x of SELBST)if(x.id)assert.ok(URSACHEN.some(u=>u.id==x.id),x.id)});
test('TE.4: feste Sätze für Regeln, Formen, Schritttitel, Ursachen und die Frage, keine persönlichen Gründe',()=>{const o=new Set(SZ.alle());
 for(const r of Object.values(REGELN))assert.ok(o.has(r.text),r.id);for(const u of URSACHEN)assert.ok(o.has(u.text),u.id);for(const s of SELBST)assert.ok(o.has(s.text),s.text);
 for(const f of FORMEN){assert.ok(o.has(f.name+'.'),f.id);assert.ok(o.has(f.inhalt+'.'),f.id);for(const k of KOMPETENZEN)assert.ok(o.has(`${k.kurz}: ${f.name}`),k.id+f.id)}
 assert.ok(o.has(SZ.URSACHE_FRAGE));assert.ok(o.has(SZ.REGEL_TITEL));assert.ok(o.has('Regel für die nächsten Partien'),'Titel wie in empfehlung (transfer.js)');
 assert.ok(![...o].some(t=>/Restzeit|Zugzeit|Fehlerart \w+:/.test(t)),'Gründe aus diagnose() bleiben draußen')});
test('TE.4: Einbau der Frage nach der Fehlerkarte, Speichern am Eintrag, Regel gesprochen, Offline',()=>{const a=datei('app.js'),p=datei('partien.js'),sw=datei('sw.js');
 assert.match(a,/async function uebe\(x\)\{[^\n]*Ln\.antwort\(LZ,x,r\);save\(\);await ursacheFragen\(x\);return r\}/,'nach jeder Fehlerkarte');
 assert.match(a,/X\.F\.find\(y=>y\.fen==x\.fen&&y\.art!='gut'\);if\(!e\|\|e\.us\|\|GEFRAGT\.has\(e\.fen\)/,'nur eigene Fehler, einmal, ohne frühere Antwort');
 assert.match(a,/ask\(URSACHE_FRAGE\);const id=await choose\(SELBST\.map\(s=>\[s\.text,s\.id\]\)\)/);
 assert.match(a,/Pa\.aendereFehler\(e\.fen,y=>selbstAuskunft\(y,id\)\)/);assert.match(a,/if\(id==null\)return;/,'„weiß nicht“ schreibt nichts');
 assert.match(p,/export async function aendereFehler\(fen,f\)\{const t=\(await db\(\)\)\.transaction\('e','readwrite'\)/);
 // ziehe() meldet mit grund nur zu_frueh oder vorrat; das ist kein persönlicher Text
 assert.doesNotMatch(a.replace("r.grund=='zu_frueh'",''),/\.grund\b/,'persönliche Gründe werden nicht gezeigt oder gesprochen');
 assert.match(a,/if\(a=='regel'\)\{say\(\(Object\.values\(REGELN\)\.find\(r=>r\.id==k\)\|\|REGELN\._\)\.text\);/,'Regel mit fester Stimme');
 assert.match(sw,/'diagnose\.js'/,'saetze.js und app.js laden diagnose.js, auch offline')});

// TE.4 Prüfung und TE.7: Ablauf vom eigenen Fehler bis zum Prüfungsergebnis mit dem echten pruef.json; Laden erst bei Bedarf.
const {ziehe,werte,mitPruefung,mitAntwort,paar,R:TR}=await import('../transfer.js');const {stand:kStand}=await import('../kompetenz.js');
const zufall=n=>()=>(n=(n*16807)%2147483647)/2147483647;
const PRUEF=JSON.parse(datei('pruef.json')),KONTRAST=JSON.parse(datei('kontrast.json'));
test('TE.4: vom Fehler über die Kur bis zum Prüfungsergebnis, Abbruch nach dem Ziehen verbraucht die Paare',()=>{const d=reihe5(40);
 const k=kurPlan(null,20,{daten:d,pool:d.fehler,jetzt:T5});assert.equal(k.modell.kuren.sicherheit.status,'training');
 const z=ziehe(k.modell,'sicherheit',PRUEF.paare,{jetzt:T5+DAY,rng:zufall(7)});assert.ok(z.ok);
 assert.equal(z.paare.filter(p=>p.urteil=='sicher').length,TR.PRUEF_JE_KLASSE);assert.equal(z.paare.filter(p=>p.urteil=='fehler').length,TR.PRUEF_JE_KLASSE);
 assert.equal(z.modell.gezogen.length,24);assert.equal(z.modell.ziehung.sicherheit,T5+DAY,'gespeichert schon beim Ziehen: Abbruch zählt');
 const z2=ziehe(z.modell,'sicherheit',PRUEF.paare,{jetzt:T5+2*DAY,rng:zufall(9)});assert.equal(z2.fort,true,'abbrechen und neu ziehen geht nicht: dieselbe Prüfung');
 assert.deepEqual(z2.paare.map(p=>p.id),z.paare.map(p=>p.id));assert.equal(z2.modell.gezogen.length,24);
 // Antworten wie aus paarFrage: {id, urteil, strafe, ms}; bei „fehler“ der bestrafende Zug als SAN vom Brett (mit #)
 const A=z.paare.map((p,i)=>({id:p.id,urteil:p.urteil,strafe:p.strafe&&(i%2?p.strafe+'#':p.strafe),ms:4000}));A[0]={...A[0],urteil:A[0].urteil=='sicher'?'fehler':'sicher',strafe:'a3'};
 const w=werte(z.paare,A,{komp:'sicherheit',jetzt:T5+DAY+6e5});assert.equal(w.richtig,23);assert.equal(w.bestanden,true);assert.equal(w.ms,4000);
 const m=mitPruefung(z.modell,w);assert.equal(m.pruef.length,1);assert.equal('einzeln' in m.pruef[0],false);assert.deepEqual(m.offen,{},'nach dem Ergebnis nichts mehr offen');
 assert.equal(ziehe(m,'sicherheit',PRUEF.paare,{jetzt:T5+2*DAY}).grund,'zu_frueh');
 const st=kStand(m,{...d,jetzt:T5+DAY+6e5}).komp.sicherheit.pruefung;assert.equal(st.n,1);assert.equal(st.bestanden,1);
 // falscher Strafzug zählt nicht, immer „sicher“ besteht nicht
 const s=werte(z.paare,z.paare.map(p=>({id:p.id,urteil:'sicher'})),{komp:'sicherheit'});assert.equal(s.richtig,12);assert.equal(s.bestanden,false);
 const f=werte(z.paare,z.paare.map(p=>({id:p.id,urteil:p.urteil,strafe:p.urteil=='fehler'?'Kxx':null})),{komp:'sicherheit'});assert.equal(f.klassen.fehler[0],0)});
test('TE.4: pruef.json und kontrast.json im Paarformat, jede Stellung von kontrast.json mit beiden Zügen',()=>{
 for(const j of [PRUEF,KONTRAST]){assert.equal(j.v,1);for(const x of j.paare){const p=paar(x);assert.ok(['sicher','fehler'].includes(p.urteil));assert.equal(!!p.strafe,p.urteil=='fehler',p.id);
  const c=new Chess(p.fen);assert.ok(c.move(p.zug),p.id);if(p.strafe)assert.ok(c.move(p.strafe),p.id)}}
 const F=new Map;for(const x of KONTRAST.paare.map(paar))(F.get(x.fen)??F.set(x.fen,[]).get(x.fen)).push(x.urteil);
 for(const [fen,u] of F)assert.deepEqual(u.sort(),['fehler','sicher'],fen)});
test('TE.4: Prüfung und Kontrast als Ablauf in app.js, feste Sätze, Prüfung ohne Übungsprotokoll',()=>{const a=datei('app.js'),o=new Set(SZ.alle());
 assert.match(a,/const J=\{\},ladePaare=n=>J\[n\]\?\?=fetch\(n\)/,'erst bei Bedarf laden, einmal je Datei');
 assert.match(a,/const P=kmLade\(kmod\(\)\)\.offen\?\.\[komp\]\?\[\]:await ladePaare\('pruef\.json'\);alive\(\);if\(!P\)return weg\(\);const r=ziehe\(kmod\(\),komp,P\);/,'offene Prüfung geht auch ohne Netz weiter');
 const pr=a.slice(a.indexOf('async function pruefung('),a.indexOf('const pruefKnoepfe='));
 assert.match(pr,/return tab\('me'\)\}\n kspeichern\(r\.modell\);const A=\[\.\.\.r\.antworten\];say\(satz\(r\.fort\?'pruef_weiter':'pruef_start'\)\);/,'Modell gleich nach dem Ziehen gespeichert, vor dem ersten Warten');
 assert.match(pr,/const w=werte\(r\.paare,A,\{komp\}\);kspeichern\(mitPruefung\(kmod\(\),w\)\)/);
 assert.doesNotMatch(pr,/Ln\.log|bump\(|done\(|urteil_richtig/,'Prüfung: keine Rückmeldung je Paar, kein Übungskanal');
 assert.match(a,/if\(a=='kur'&&f=='D'\)return kontrast\(k\);/);assert.match(a,/Ln\.log\(LZ,\{k:'a',y:'blick',id:'kx\|'\+p\.id,o:\+ok,[^}]*kp:k/);
 assert.match(a,/on\('\[data-pk\]',d=>start\('Prüfung',\(\)=>pruefung\(d\.pk\)\)\)/);assert.match(a,/\$\{kpHtml\(\)\}<\/div>\$\{pruefKnoepfe\(\)\}/);
 for(const k of ['paar_strafe','paar_strafe_falsch','paare_netz','pruef_start','pruef_weiter','pruef_bestanden','pruef_nicht','pruef_zu_frueh','pruef_vorrat'])for(const t of SZ.SATZ[k])assert.ok(o.has(t),k)});
// B1 (Browserprüfung 28.12.): eine angefangene Prüfung bleibt offen (gezogene Paare und Antworten), geht beim nächsten Öffnen weiter,
// wird nicht neu gezogen; Zurück fragt in der Seite nach.
test('B1: angefangene Prüfung gespeichert, fortgesetzt, nicht neu gezogen; Zurück fragt nach',()=>{const d=reihe5(40);
 const k=kurPlan(null,20,{daten:d,pool:d.fehler,jetzt:T5}),z=ziehe(k.modell,'sicherheit',PRUEF.paare,{jetzt:T5+DAY,rng:zufall(3)});assert.ok(z.ok);assert.equal(z.fort,undefined);
 assert.equal(z.modell.offen.sicherheit.paare.length,24);assert.deepEqual(z.modell.offen.sicherheit.antworten,[]);
 const antw=p=>({id:p.id,urteil:p.urteil,strafe:p.strafe,ms:3000});let m=z.modell;for(const p of z.paare.slice(0,5))m=mitAntwort(m,'sicherheit',antw(p));
 m=mitAntwort(m,'sicherheit',{...antw(z.paare[0]),urteil:'x'});m=mitAntwort(m,'sicherheit',antw(z.paare[0]));assert.equal(m.offen.sicherheit.antworten.length,5,'je Paar die letzte Antwort');
 assert.equal(mitAntwort(m,'drohung',antw(z.paare[0])),m,'ohne offene Prüfung bleibt das Modell');
 m=JSON.parse(JSON.stringify(m));   // wie sc-kompetenz in localStorage
 for(const vorrat of [PRUEF.paare,[]]){const f=ziehe(m,'sicherheit',vorrat,{jetzt:T5+3*DAY});assert.equal(f.ok,true);assert.equal(f.fort,true,'offen: fortsetzen statt neu ziehen oder zu früh');
  assert.deepEqual(f.paare.map(p=>p.id),z.paare.map(p=>p.id));assert.deepEqual(f.paare[0],z.paare[0]);assert.equal(f.antworten.length,5);assert.equal(f.modell.gezogen.length,24)}
 const A=[...m.offen.sicherheit.antworten,...z.paare.slice(5).map(antw)],w=werte(z.paare,A,{komp:'sicherheit',jetzt:T5+3*DAY});assert.equal(w.richtig,24);
 const e=mitPruefung({...m,offen:{...m.offen,drohung:{t:1,paare:z.paare,antworten:[]}}},w);assert.deepEqual(Object.keys(e.offen),['drohung'],'nur die eigene Kompetenz abgeschlossen');
 assert.equal(ziehe(mitPruefung(m,w),'sicherheit',PRUEF.paare,{jetzt:T5+4*DAY}).grund,'zu_frueh');
 const a=datei('app.js'),pr=a.slice(a.indexOf('async function pruefung('),a.indexOf('const pruefKnoepfe='));
 assert.match(pr,/if\(A\.some\(a=>a\.id==p\.id\)\)continue;/,'beantwortete Stellungen nicht noch einmal');
 assert.match(pr,/const a=await paarFrage\(p\);A\.push\(a\);kspeichern\(mitAntwort\(kmod\(\),komp,a\)\)/,'jede Antwort sofort gespeichert');
 assert.match(pr,/halt=\(\)=>verlassen\(A\.length,r\.paare\.length\);/);assert.match(pr,/halt=null;const w=werte/,'nach der letzten Antwort keine Rückfrage mehr');
 assert.match(a,/const verlassen=\(n,von\)=>document\.querySelector\('dialog\.sh'\)\|\|sheet\('Prüfung unterbrechen\?'/,'Rückfrage nicht doppelt');assert.match(a,/<b>Später fortsetzen<\/b>/);assert.match(a,/data-v=s\]'\)\.onclick=\(\)=>\{zu\(\);tab\('me'\)\}/);
 assert.match(a,/\$\('#back'\)\.onclick=\(\)=>halt\?halt\(\):tab\(cur\);/,'Zurück fragt in der Seite');
 assert.match(a,/if\(!halt\)return tab\(cur\);try\{history\.pushState\(\{st:1\},''\)\}catch\{\}halt\(\)/,'Zurück-Geste ebenso');
 assert.match(a,/function start\(title,fn\)\{const id=\+\+run;halt=null;/);assert.match(a,/flush\(\);run\+\+;halt=null;/);
 assert.match(a,/AKTIV\.includes\(m\.kuren\[k\]\?\.status\)\|\|m\.offen\?\.\[k\]/,'Knopf auch für eine offene Prüfung');assert.match(a,/Prüfung\$\{o\?' fortsetzen':''\}/)});

// Startgröße: was der erste Start lädt (sw.js F), ausgeliefert (gzip, zlib Stufe 6, je Datei), gegen den Stand vor TE (f810524^). Gemessen werden
// die Dateien, die TE geändert hat, und die drei Module, die TE in F aufgenommen hat. Ändert eine spätere Spur diese Dateien, zieht sie GRUND nach.
// BE.32 (be): app.js +1343, saetze.js +249 nachgezogen. CO.4 (co): app.js +98 nachgezogen. Befund zg-tipp (zg): app.js +470 nachgezogen. RU.9/RU.10 (ru): app.js +301 nachgezogen.
// VT.8 (vt): app.js +27 nachgezogen (von zg beim Hereinholen). ZG.8 (zg): app.js +1152, style.css +56 nachgezogen.
// Vorrat in der Coach-Partie (co): app.js +27, sw.js +3 (vorrat.js in F) nachgezogen.
const GRUND={'app.js':49121,'meine.js':2255,'saetze.js':7329,'lernen.js':11396,'partien.js':4915,'index.html':988,'style.css':7070,'sw.js':1433};
test('TE.7: Dateiliste ohne pruef.json und kontrast.json, Startgröße wächst um höchstens 60 kB',()=>{const sw=datei('sw.js');
 const F=eval(sw.match(/F=(\[.*?\]);\n/s)[1]);for(const f of ['pruef.json','kontrast.json','kontrast-wert.json'])assert.ok(!F.includes(f),f);
 for(const f of ['kompetenz.js','transfer.js','diagnose.js','saetze.js','meine.js'])assert.ok(F.includes(f),f);
 for(const f of F.filter(f=>!/\/$/.test(f)&&!f.startsWith('audio/')&&f!='plan.bin'))assert.ok(fs.existsSync(new URL(f,root)),'fehlt auf der Platte: '+f);
 const b=f=>zlib.gzipSync(fs.readFileSync(new URL(f,root))).length;
 const mehr=Object.entries(GRUND).reduce((s,[f,g])=>s+b(f)-g,0)+['kompetenz.js','transfer.js','diagnose.js'].reduce((s,f)=>s+b(f),0);
 assert.ok(mehr<=60e3,`Startgröße +${mehr} Byte`)});

// te-q2: Selbstauskunft us in Export und Import. Kleiner IndexedDB-Ersatz (nur was partien.js dafür braucht), je Gerät ein eigener.
function geraet(){const S={},neu=(n,o={})=>S[n]={kp:o.keyPath,m:new Map,createIndex(){}};
 const tx=()=>{let offen=0;const t={oncomplete:null,objectStore:n=>{const s=S[n],rq=f=>{const r={};offen++;setTimeout(()=>{r.result=f();r.onsuccess?.();offen--;setTimeout(()=>{if(!offen)t.oncomplete?.()})});return r};
  return{get:k=>rq(()=>structuredClone(s.m.get(k))),getKey:k=>rq(()=>s.m.has(k)?k:undefined),getAll:()=>rq(()=>[...s.m.values()].map(v=>structuredClone(v))),put:(v,k)=>rq(()=>{s.m.set(s.kp?v[s.kp]:k,structuredClone(v))})}}};return t};
 const d={transaction:tx,createObjectStore:neu};
 return{S,indexedDB:{open(){const r={};setTimeout(()=>{r.result=d;r.transaction=tx();r.onupgradeneeded?.({oldVersion:0});r.onsuccess?.()});return r}}}}
const F1='8/8/8/8/8/8/8/K1k5 w - - 0 1',F2='8/8/8/8/8/8/8/K2k4 w - - 0 1',F3='8/8/8/8/8/8/8/K3k3 w - - 0 1';
const {auskunftGilt}=await import('../diagnose.js');
test('te-q2: neuer Export bringt us auf das zweite Gerät, auch für Fehler, die dort erst später ausgewertet werden',async()=>{
 const A=geraet();globalThis.indexedDB=A.indexedDB;const PA=await import('../partien.js?geraetA');await PA.auskunft();
 A.S.e.m.set(F1,{fen:F1,id:'p1',art:'einsteller',us:'zeitnot'});A.S.e.m.set(F2,{fen:F2,id:'p1',art:'drohung'});
 const us=(await PA.auskunft());assert.deepEqual(us,{[F1]:'zeitnot'},'nur Einträge mit Selbstauskunft');
 const code=JSON.parse(JSON.stringify({r:1400,hist:[],us}));assert.ok(auskunftGilt(code.us));
 const B=geraet();globalThis.indexedDB=B.indexedDB;const PB=await import('../partien.js?geraetB');await PB.auskunft();
 B.S.e.m.set(F2,{fen:F2,id:'p1',art:'drohung'});await PB.setzeAuskunft({...code.us,[F2]:'vorschnell'});
 assert.equal(B.S.e.m.get(F2).us,'vorschnell','vorhandener Eintrag bekommt us');assert.equal(B.S.e.m.has(F1),false);
 assert.deepEqual(await PB.auskunft(),{[F1]:'zeitnot',[F2]:'vorschnell'},'noch nicht ausgewertet: us wartet und geht beim nächsten Export mit');
 const neu=PB.mitUs({fen:F1,id:'p1',art:'einsteller'},B.S.m.m.get('us'));assert.equal(neu.us,'zeitnot','eine() legt den Eintrag mit us an');
 assert.equal('us' in PB.mitUs({fen:F3,art:'chance'},B.S.m.m.get('us')),false);assert.equal('us' in PB.mitUs({fen:F3},undefined),false);
 assert.deepEqual(PB.usAus([{fen:F1,us:'gier'},{fen:F3}],{[F1]:'zeitnot',[F2]:'vorschnell'}),{[F1]:'gier',[F2]:'vorschnell'},'Eintrag schlägt Warteliste');
 delete globalThis.indexedDB});
test('te-q2: alter Export ohne us lädt weiter, falsche Kennungen machen den Code ungültig, Einbau in app.js und eine()',()=>{
 for(const o of [undefined,null,{},{[F1]:'nicht_gesehen'}])assert.ok(auskunftGilt(o),JSON.stringify(o));
 for(const o of [[],'zeitnot',3,{[F1]:'erfunden'},{[F1]:null},{[F1]:'unbekannt'}])assert.ok(!auskunftGilt(o),JSON.stringify(o));
 const a=datei('app.js'),p=datei('partien.js');
 assert.match(a,/on\('#exp',async\(\)=>\{[^\n]*us=await Pa\.auskunft\(\)\.catch\(\(\)=>\(\{\}\)\)[^\n]*\.\.\.\(km\?\{kz:km\}:\{\}\),us\}/,'Export trägt us');
 assert.match(a,/us=o\.us;if\([^\n]*!auskunftGilt\(us\)\)throw 0;[^\n]*delete o\.us;/,'Import prüft us und nimmt es aus S heraus');
 assert.match(a,/save\(\);if\(us\)\{for\(const e of X\.F\)if\(us\[e\.fen\]\)e\.us=us\[e\.fen\];KPD\.t=0;Pa\.setzeAuskunft\(us\)/,'ohne us bleibt alles, wie es war');
 assert.match(p,/const u=M\.get\('us'\);r\.e\.forEach\([^\n]*E\.put\(mitUs\(x,u\.result\)\)/,'neu ausgewertete Fehler übernehmen wartende us')});

// B2 (Browserprüfung 28.12., Fassung BE.25): Die Frage nennt den Zug (Prüfung und Form D über paarFrage, Form C über judge und urteil),
// deutsche Notation, Zug nach „Dein Zug:“; die Stimme setzt den Satz aus „Dein Zug“, Zugansage und festem Satz zusammen.
import {segments,moveParts,norm} from '../voice.js';import {de} from '../explain.js';
test('B2: Urteilsfrage nennt den Zug nach „Dein Zug:“, vertonbar aus Zugansage und festem Satz',()=>{const a=datei('app.js');
 assert.doesNotMatch(a,/ask\(satz\('uebung_urteil'\)\)/,'keine Urteilsfrage ohne Zug');
 for(const f of ['async function judge(','async function urteil(','async function paarFrage(']){const s=a.slice(a.indexOf(f),a.indexOf('\nasync function',a.indexOf(f)+1));
  assert.match(s,/const m=c\.move\([^)]*\);B\.set\(c\.fen\(\),\{last:m\}\);tick\(\);ask\(urteilFrage\(m\.san\)\)/,f)}
 const zeile=a.match(/\nconst urteilFrage=[^\n]*/)[0],frage=t=>new Function('de','satz',zeile+'\nreturn urteilFrage')(de,()=>t);
 const fest=new Set(SZ.alle().map(norm));
 for(const san of ['Nf3','exd5','O-O','O-O-O','Qxf7#','e8=Q+','Rad1'])for(const t of SZ.SATZ.uebung_urteil){const z=frage(t)(san),teile=moveParts(de(san)).parts.map(norm);
  assert.doesNotMatch(de(san),/[NBRQO]/,'deutsche Notation: '+de(san));
  const seg=segments(z,k=>fest.has(k)||teile.includes(k));assert.ok(seg,z);assert.equal(seg[0],'dein zug',z);assert.deepEqual(seg.slice(1,1+teile.length),teile,z);assert.equal(seg.slice(1+teile.length).join(' '),norm(t),z)}});

// B3 (Browserprüfung 28.12.): Nach „Fehler“ führt „Doch sicher“ zurück, solange kein Zug gezogen ist. Läuft den echten Text von
// input, choose und paarFrage aus app.js mit Attrappen für Brett, Knöpfe und Stimme.
test('B3: nach „Verliert etwas“ bietet die Prüfung „Doch sicher“ an, bis der Strafzug gezogen ist',async()=>{const a=datei('app.js'),FP=PRUEF.paare.map(paar).find(p=>p.urteil=='fehler');
 const teil=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von))),code=teil('let pend;function input(','async function pause(')+teil('async function paarFrage(','\nasync function');
 const lauf=async(...klicks)=>{const B={set(){},can:undefined},log=[],k={acts:[]},acts=l=>{k.acts=l};
  const f=new Function('B','acts','hush','Chess','pause','tick','ask','de','satz','urteilFrage','alive','performance',code+'\nreturn paarFrage')(B,acts,()=>{},Chess,async()=>{},()=>{},t=>log.push(t),s=>s,s=>'«'+s+'»',s=>'Dein Zug: '+s,()=>{},performance);
  const p=FP,r=f(p);for(const x of klicks){await new Promise(r=>setTimeout(r,0));
   if(x.zug){assert.ok(B.can,'Brett nimmt den Strafzug an');const c=new Chess(p.fen);c.move(p.zug);B.onmove(c.move(x.zug))}else{const b=k.acts.find(b=>b[0]==x);assert.ok(b,x+' fehlt: '+k.acts.map(b=>b[0]));b[1]()}}
  return {p,a:await r,B,log,k}};
 let {p,a:e,B,log,k}=await lauf('Verliert etwas','Doch sicher');assert.equal(e.urteil,'sicher');assert.equal(e.strafe,null);assert.equal(B.can,null,'Brett wieder gesperrt');
 assert.deepEqual(k.acts,[]);assert.ok(log.includes('«paar_strafe»'));assert.equal(log.at(-1),'');
 ({p,a:e,k}=await lauf('Verliert etwas',{zug:FP.strafe}));assert.equal(e.urteil,'fehler');assert.equal(e.strafe,p.strafe);assert.deepEqual(k.acts,[],'„Doch sicher“ nach dem Zug weg');
 ({a:e}=await lauf('Sicher'));assert.equal(e.urteil,'sicher');assert.equal(e.strafe,null);
 assert.match(a,/acts\(\[\['Doch sicher',\(\)=>pend\(\{sicher:1\}\)\]\]\);const a=await input\(c\.turn\(\)\)/,'Knopf erst nach „Verliert etwas“, zusammen mit dem Brett')});

// TE.8 (PLAN.md Abschnitt 14): Nach jeder Zugfrage der Wiederholung stehen Erklärung, Idee und die nächsten zwei eigenen Züge da.
import {LESSONS} from '../lessons.js';import {de as deZ,gain as gainZ} from '../explain.js';
const eigen=x=>typeof x=='object'&&!Array.isArray(x);
test('TE.8: Zugkarte trägt Erklärung und Plan der Lektion, auch in Nebenrunden',()=>{const L=LESSONS.find(l=>l.id=='ital-main'),own=L.line.filter(eigen);
 const k=kat.nach.zug.find(k=>k.soll=='c3'&&k.ziel[0].l=='ital-main'),i=own.findIndex(x=>x.m=='c3'),e=Ln.erklaerung(k,LESSONS);
 assert.equal(e.t,own[i].t);assert.equal(e.idee,L.idea);assert.deepEqual(e.plan,own.slice(i+1,i+3).map((x,j)=>(k.ziel[0].nr+j+1)+'.'+x.m));assert.equal(e.ende,'');
 const letzte=kat.nach.zug.find(k=>k.ziel[0].l=='ital-main'&&k.soll==own.at(-1).m&&k.ziel[0].runde=='haupt'),el=Ln.erklaerung(letzte,LESSONS);
 assert.deepEqual(el.plan,[]);assert.equal(el.ende,L.end,'am Ende der Runde steht der Schluss der Lektion');
 const ak=kat.nach.zug.find(k=>/^alt\d+$/.test(k.ziel[0].runde)&&k.ziel[0].plan.length==2),AL=LESSONS.find(l=>l.id==ak.ziel[0].l),alt=[].concat(AL.alt)[+ak.ziel[0].runde.slice(3)-1];
 const ao=alt.line.filter(eigen),j=ao.findIndex(x=>x.m==ak.soll&&x.t==ak.ziel[0].t);assert.ok(j>=0,'Erklärung aus der Nebenrunde');assert.deepEqual(ak.ziel[0].plan,ao.slice(j+1,j+3).map(x=>x.m),'Plan aus der Nebenrunde, nicht aus der Hauptlinie');
 const sk=kat.nach.zug.find(k=>k.seite=='b'&&k.ziel[0].plan.length);assert.match(Ln.erklaerung(sk,LESSONS).plan[0],/^\d+…/);
 assert.ok(kat.nach.zug.every(k=>k.ziel.every(z=>z.t)),'jede Zugkarte hat eine Erklärung');assert.equal(Ln.erklaerung({ziel:[]},LESSONS),null);
 assert.match(datei('app.js'),/u='zugkarten-v2-'\+hash/,'Zwischenspeicher der Zugkarten mit neuer Fassung, sonst fehlt am Handy die Erklärung')});
test('TE.8: Wiederholung zeigt nach richtiger und nach falscher Antwort Erklärung, Idee und Plan',async()=>{const a=datei('app.js');
 const code=a.slice(a.indexOf('async function zugKarte('),a.indexOf('\n// Sicher oder Falle?'));
 const k=kat.nach.zug.find(k=>k.soll=='c3'&&k.ziel[0].l=='ital-main'),e=Ln.erklaerung(k,LESSONS);
 const lauf=async(...zuege)=>{const log=[],B={set(){},hint(){},arrows(){}},q=[...zuege];
  const f=new Function('B','pause','tick','ask','say','acts','input','alive','de','wrongShow','Chess','Ln','D','LESSONS','performance','analyse','gain','sonst',code+'\nreturn zugKarte')(
   B,async()=>{},()=>{},()=>{},(t,c,v)=>log.push([t,c,v]),()=>{},async()=>({m:new Chess(k.fen).move(q.shift())}),()=>{},deZ,async()=>{},Chess,Ln,{book:{}},LESSONS,performance,async()=>[],gainZ,x=>()=>x);
  return {r:await f(k),log,txt:log.map(x=>x[0])}};
 let {r,log,txt}=await lauf('c3');assert.equal(r.ok,true);
 assert.ok(txt.includes(`c3. ${e.t}`),'Erklärung wie in der Lektion (gleicher Clip)');assert.ok(!txt.some(t=>/^\S+\. Richtig\.$/.test(t)),'„Richtig.“ allein gibt es nicht mehr');
 assert.ok(txt.includes(`Die Idee: ${L8().idea}`));assert.ok(txt.includes(`Als Nächstes: ${e.plan.map(p=>p.replace(/^(\d+[.…])(.+)$/,(_,n,z)=>n+deZ(z))).join(', dann ')}.`));
 assert.ok(log.filter(x=>x[1]=='stat').every(x=>x[2]===null),'Idee und Plan bleiben stumm (keine neuen Clips)');
 const falsch=new Chess(k.fen).moves().find(s=>s!=k.soll&&!k.ok[s]&&!k.w[s]&&!(k.andere||[]).some(o=>o.soll==s));
 ({r,txt}=await lauf(falsch,'c3'));assert.equal(r.ok,false);assert.equal(r.fehl,1);
 const iF=txt.indexOf(`Die Idee der Lektion: ${L8().idea}`);assert.ok(iF>0,'nach dem falschen Zug kommt sofort die Idee');assert.ok(txt.indexOf(`c3. ${e.t}`)>iF,'Erklärung nach der Lösung');
 assert.ok(txt.includes(`Als Nächstes: ${e.plan.map(p=>p.replace(/^(\d+[.…])(.+)$/,(_,n,z)=>n+deZ(z))).join(', dann ')}.`));assert.equal(txt.filter(t=>t.startsWith('Die Idee')).length,1,'Idee nur einmal');
 assert.doesNotMatch(a,/it\.typ=='zug'\|\|it\.typ=='sicher'\)\)\{await pause/,'Wiederholung springt nicht nach einer Sekunde weiter, die Erklärung bleibt stehen')});
const L8=()=>LESSONS.find(l=>l.id=='ital-main');
test('TE.8: Plan für Schwarz in deutscher Notation',async()=>{const a=datei('app.js'),code=a.slice(a.indexOf('async function zugKarte('),a.indexOf('\n// Sicher oder Falle?'));
 const k=kat.nach.zug.find(k=>k.seite=='b'&&k.ziel[0].plan.length==2&&k.ziel[0].plan.some(s=>/^[NBRQ]|O-O/.test(s))),log=[];assert.ok(k,'schwarze Karte mit Figurenzug im Plan');
 const f=new Function('B','pause','tick','ask','say','acts','input','alive','de','wrongShow','Chess','Ln','D','LESSONS','performance','analyse','gain','sonst',code+'\nreturn zugKarte')(
  {set(){},hint(){},arrows(){}},async()=>{},()=>{},()=>{},t=>log.push(t),()=>{},async()=>({m:new Chess(k.fen).move(k.soll)}),()=>{},deZ,async()=>{},Chess,Ln,{book:{}},LESSONS,performance,async()=>[],gainZ,x=>()=>x);
 await f(k);const p=log.find(t=>t.startsWith('Als Nächstes: '));assert.ok(p);assert.doesNotMatch(p.slice(14),/[NBRQ]|O-O/,p);assert.match(p,/^Als Nächstes: \d+…/,p)});
// TE.9 (PLAN.md Abschnitt 14): Falscher Zug ohne Lektionstext. Stockfish (hier Attrappe) widerlegt ihn auf dem Brett, ein Satz sagt, was er kostet.
const L9=async(zuege,werte)=>{const a=datei('app.js'),code=a.slice(a.indexOf('async function zugKarte('),a.indexOf('\n// Sicher oder Falle?'));
 const k=kat.nach.zug.find(k=>k.soll=='c3'&&k.ziel[0].l=='ital-main'),log=[],pfeile=[],zeige=[],gefragt=[],q=[...zuege];
 const f=new Function('B','pause','tick','ask','say','acts','input','alive','de','wrongShow','Chess','Ln','D','LESSONS','performance','analyse','gain','sonst','widerlegt',code+'\nreturn zugKarte')(
  {set(){},hint(){},arrows(p){pfeile.push(p)}},async()=>{},()=>{},()=>{},(t,c,v)=>log.push([t,c,v]),()=>{},async()=>({m:new Chess(k.fen).move(q.shift())}),()=>{},deZ,async(m,ms)=>zeige.push([m.san,ms.map(x=>x.san)]),
  Chess,Ln,{book:{}},LESSONS,performance,async fen=>{gefragt.push(fen);return werte[fen]?[werte[fen]]:[]},gainZ,x=>()=>x,async(m,back,o)=>zeige.push([m.san,'folge',back.fen,o?.vorab]));
 const r=await f(k);return {k,r,log,txt:log.map(x=>x[0]),pfeile,zeige,gefragt}};
const nach=(fen,san)=>new Chess(fen).move(san).after;
// BE.9: die Widerlegung selbst zeigt widerlegt() als Folge (tests/be.test.mjs); hier nur, dass die Zugkarte sie aufruft
test('TE.9: Zug, der eine Figur verliert: Widerlegung auf dem Brett und Satz, was er kostet',async()=>{const k=kat.nach.zug.find(k=>k.soll=='c3'&&k.ziel[0].l=='ital-main');
 assert.ok(!k.w.Ba6&&!k.ok.Ba6,'Ba6 hat keinen Lektionstext');const fa=nach(k.fen,'Ba6'),fs_=nach(k.fen,'c3'),pv=['b7a6','d2d3'];
 const {r,txt,log,zeige,gefragt}=await L9(['Ba6','c3'],{[fa]:{cp:300,pv},[fs_]:{cp:-30,pv:['g8f6']}});
 assert.equal(r.ok,false);assert.equal(r.fehl,1);assert.deepEqual(gefragt.sort(),[fa,fs_].sort(),'Stockfish rechnet den falschen Zug und den Sollzug');
 // BE.13: der Satz kommt nur, wenn das dreistufige Urteil fehlt (Engine aus); sonst steht allein das Urteil da
 const s=`${deZ('Ba6')} ist es nicht. Gegenüber dem Lektionszug kostet das etwa 3,3 Bauern.`;assert.ok(!txt.includes(s),txt.join(' | '));
 assert.deepEqual(zeige[0],['Ba6','folge',k.fen,[s,'trap',`${deZ('Ba6')}. Das ist es nicht.`]],'Widerlegung als Folge (BE.9) mit dem Satz für den Fall ohne Urteil, Stimme ohne Zahl');assert.ok(!txt.some(t=>/Darauf kommt/.test(t)),'kein einzelner Zug mit Zahl mehr');
 assert.ok(!txt.some(t=>/bester Zug|Spielbar/.test(t)));assert.ok(!txt.some(t=>t==deZ('Ba6')+' ist es nicht.'),'nicht mehr nur „ist es nicht“')});
test('TE.9: spielbarer Zug unter 50 cp: „Spielbar. Das Repertoire nimmt …“ mit Erklärung, ohne Widerlegung',async()=>{const k=kat.nach.zug.find(k=>k.soll=='c3'&&k.ziel[0].l=='ital-main'),e=Ln.erklaerung(k,LESSONS);
 assert.ok(!k.w.Nc3&&!k.ok.Nc3&&!k.andere.some(o=>o.soll=='Nc3'));const fo=nach(k.fen,'Nc3'),fs_=nach(k.fen,'c3');let {r,txt,zeige,pfeile}=await L9(['Nc3','c3'],{[fo]:{cp:-20,pv:['g8f6']},[fs_]:{cp:-30,pv:['g8f6']}});
 assert.equal(r.ok,false);const s=`${deZ('Nc3')}. Spielbar. Das Repertoire nimmt hier: c3.`;assert.ok(txt.includes(s),txt.join(' | '));
 assert.ok(txt.indexOf(`c3. ${e.t}`)>txt.indexOf(s),'Erklärung des Repertoirezugs folgt');assert.deepEqual(zeige[0],['Nc3',[]],'keine Widerlegung, der Zug ist spielbar');
 assert.deepEqual(pfeile[0],[['c2','c3']],'Pfeil auf den Repertoirezug');assert.ok(!txt.some(t=>/Darauf kommt|bester Zug|kostet/.test(t)));
 ({txt}=await L9(['Nc3','c3'],{[fo]:{cp:-80,pv:['g8f6']},[fs_]:{cp:-30,pv:['g8f6']}}));
 assert.ok(txt.includes(`${deZ('Nc3')}. Spielbar, Stockfish wertet ihn sogar höher. Das Repertoire nimmt hier: c3.`),'Stockfish höher: ehrlich sagen')});
test('TE.9: Lektionstext geht vor, ohne Engine; ohne Engine bleibt der kurze Satz',async()=>{let {txt,gefragt}=await L9(['Nxe5','c3'],{});
 const k=kat.nach.zug.find(k=>k.soll=='c3'&&k.ziel[0].l=='ital-main');assert.ok(txt.includes(k.w.Nxe5[0]));assert.deepEqual(gefragt,[]);
 ({txt}=await L9(['Ba6','c3'],{}));assert.ok(txt.includes(deZ('Ba6')+' ist es nicht.'))});
// TE.10 (PLAN.md Abschnitt 14): Der Eintrag aus warum.json geht vor t: warum statt der Lektionserklärung, die Sätze zu den
// anderen Zügen, der Plan-Satz statt „Als Nächstes“. Ein falscher Zug aus `nicht` bekommt seinen Satz und seine Folge ohne
// Engine. Ohne Datei läuft alles wie in TE.8 (die Tests oben laufen ohne D.warum).
const WJ=JSON.parse(datei('warum.json'));
const LW=async(k,zuege,{warum=WJ,werte={}}={})=>{const a=datei('app.js'),code=a.slice(a.indexOf('async function zugKarte('),a.indexOf('\n// Sicher oder Falle?'));
 const log=[],pfeile=[],zeige=[],gefragt=[],q=[...zuege];
 const f=new Function('B','pause','tick','ask','say','acts','input','alive','de','wrongShow','Chess','Ln','D','LESSONS','performance','analyse','gain','sonst','widerlegt',code+'\nreturn zugKarte')(
  {set(){},hint(){},arrows(p){pfeile.push(p)}},async()=>{},()=>{},()=>{},(t,c,v)=>log.push([t,c,v]),()=>{},async()=>({m:new Chess(k.fen).move(q.shift())}),()=>{},deZ,async(m,ms)=>zeige.push([m.san,ms.map(x=>x.san)]),
  Chess,Ln,{book:{},warum},LESSONS,performance,async fen=>{gefragt.push(fen);return werte[fen]?[werte[fen]]:[]},gainZ,x=>()=>x,async(m,back,o)=>zeige.push([m.san,'folge',back.fen,o?.vorab]));
 const r=await f(k);return {r,log,txt:log.map(x=>x[0]),pfeile,zeige,gefragt}};
const karteW=(pruef)=>kat.nach.zug.find(k=>WJ.e[k.id]&&pruef(k,WJ.e[k.id]));
test('TE.10: richtige Antwort zeigt warum statt t, die anderen Züge und den Plan-Satz; sie sprechen (BE.23)',async()=>{
 const k=karteW((k,e)=>e.nicht.length>=2&&e.plan.s&&!k.ziel[0].t.startsWith(e.warum)),e=WJ.e[k.id],E=Ln.erklaerung(k,LESSONS,WJ);assert.ok(k,'Karte mit Eintrag');
 assert.equal(E.w,e,'Eintrag hängt an der Erklärung');assert.equal(E.t,k.ziel[0].t,'t bleibt erhalten');assert.equal(Ln.erklaerung(k,LESSONS).w,null,'ohne Datei kein Eintrag');
 const {r,log,txt}=await LW(k,[k.soll]);assert.equal(r.ok,true);
 assert.ok(txt.includes(deZ(e.warum)),'warum in deutscher Notation');assert.ok(!txt.some(t=>t.includes(k.ziel[0].t)),'t tritt zurück');
 assert.ok(!txt.some(t=>t.startsWith(deZ(k.soll)+'. '+deZ(k.soll))),'kein doppelter Zug am Anfang');
 for(const n of e.nicht)assert.ok(txt.includes(deZ(n.s)),n.m);assert.ok(txt.includes(deZ(e.plan.s)));assert.ok(!txt.some(t=>t.startsWith('Als Nächstes')),'Plan-Satz ersetzt „Als Nächstes“');
 for(const s of [e.warum,e.plan.s,...e.nicht.map(n=>n.s)])assert.notEqual(log.find(x=>x[0]==deZ(s))[2],null,'BE.23: vertont, spricht');
 assert.ok(txt.indexOf(deZ(e.warum))<txt.indexOf(deZ(e.plan.s)))});
test('TE.10: falscher Zug aus `nicht`: Satz und Folge aus dem Eintrag, keine Engine',async()=>{
 const frei=(k,s)=>!k.ok[s]&&!k.w[s]&&!(k.andere||[]).some(o=>o.soll==s);
 const k=karteW((k,e)=>e.nicht.some(n=>n.cp>=50&&n.f.length&&frei(k,n.m))),e=WJ.e[k.id],n=e.nicht.find(n=>n.cp>=50&&frei(k,n.m));assert.ok(k,'Karte mit teurem anderen Zug');
 let {r,txt,zeige,gefragt}=await LW(k,[n.m,k.soll]);assert.equal(r.ok,false);assert.equal(r.fehl,1);assert.deepEqual(gefragt,[],'keine Engine');
 assert.ok(txt.includes(deZ(n.s)));assert.deepEqual(zeige[0],[n.m,n.f],'Folge aus dem Eintrag auf dem Brett');
 assert.equal(txt.filter(t=>t==deZ(n.s)).length,1,'Satz zum gespielten Zug nur einmal');assert.ok(txt.includes(deZ(e.warum)),'nach der Lösung kommt warum');
 const ks=karteW((k,e)=>e.nicht.some(n=>n.cp<50&&frei(k,n.m))),ns=WJ.e[ks.id].nicht.find(n=>n.cp<50&&frei(ks,n.m));assert.ok(ks,'Karte mit spielbarem anderen Zug');
 const t=new Chess(ks.fen).move(ks.soll);({txt,zeige,gefragt}=await LW(ks,[ns.m,ks.soll]));assert.deepEqual(gefragt,[]);assert.ok(txt.includes(deZ(ns.s)));
 assert.deepEqual(zeige[0],[ns.m,[]],'spielbar: keine Widerlegung')});
test('TE.10: ohne Eintrag oder ohne Datei wie TE.8; Offline und Laden',async()=>{const k=kat.nach.zug.find(k=>k.soll=='c3'&&k.ziel[0].l=='ital-main'),e=Ln.erklaerung(k,LESSONS);
 assert.equal(WJ.e[k.id],undefined,'ital-main c3 hat keinen Eintrag');for(const w of [WJ,null]){const {txt}=await LW(k,['c3'],{warum:w});assert.ok(txt.includes(`c3. ${e.t}`))}
 const a=datei('app.js'),sw=datei('sw.js');assert.match(a,/lade\('warum','warum\.json',null\)/,'erst mit den Lernkarten laden, ohne Datei null');
 assert.match(sw,/'warum\.json'/);assert.doesNotMatch(sw,/warum-wert\.json|'warum\.js'/,'Werte nur für Werkzeuge, warum.js lädt die App nicht');
 assert.doesNotMatch(a,/from '\.\/warum\.js'/)});
