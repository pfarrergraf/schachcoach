// Spur TE: Einbau des ersten Kreislaufs (docs/vision-2500/PLAN.md, Abschnitt 6, TE.1 bis TE.7).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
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

test('TE.3: Fortschritt zeigt das Profil, Partien und Fehler aus derselben ungedeckelten Spanne',()=>{const a=datei('app.js'),p=datei('partien.js');
 assert.match(a,/id="kp">\$\{kpHtml\(\)\}/);assert.match(a,/Pa\.zaehlDaten\(\)/);assert.match(a,/Ln\.ersteAntworten\(LZ\)/);assert.match(a,/if\(t=='me'\)ladeKp\(\)/);
 assert.match(p,/export const zaehlDaten=async\(\)=>\{const fehler=await alleFehler\(\);return\{partien:await alle\(fehler\),fehler\}\}/)});
