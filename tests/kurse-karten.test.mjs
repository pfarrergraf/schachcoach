// KU.4: Wiederholungskarten aus Meisterkursen (Kartentyp kurs in lernen.js) und Fortschritt je Kurs
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';import * as Ln from '../lernen.js';
const lade=id=>JSON.parse(fs.readFileSync(new URL(`../kurse/${id}.json`,import.meta.url)));
const w=()=>new Promise(r=>setImmediate(r)),T0=Date.UTC(2026,11,30,12),heute=Ln.tag(T0);
const kat=()=>Ln.katalog({});
const ergebnis=(nr,erst,geloest=erst,fehl=erst?0:1)=>({nr,versuche:fehl+1,fehl,tipp:false,erst,geloest});

test('Kurskarte: richtig beim ersten Versuch wird eine Karte vom Typ kurs, die ohne den Kurs auskommt',()=>{const N=lade('probe-n'),S=Ln.neuerStand(),k=Ku.karten(N)[0];
 const r=Ln.kursFrage(S,kat(),N.id,ergebnis(k.nr,true),k,{jetzt:T0});assert.equal(r.id,k.id);assert.equal(r.note,3);
 const c=S.karten[k.id];assert.equal(c.typ,'kurs');assert.equal(c.fen,k.fen);assert.equal(c.san,'Rh8#');assert.ok(c.f>heute);
 const a=Ln.karteAus(kat(),S,k.id);assert.equal(a.typ,'kurs');assert.equal(a.seite,'w');assert.equal(a.q,k.q);assert.equal(a.t,k.t);assert.equal(a.h,k.h);assert.deepEqual(a.w,k.w);assert.equal(a.kurs,'probe-n');assert.equal(a.art,'endspiel');
 assert.equal(Ln.kompetenzVon(a),'endspiel');assert.equal(Ln.kompetenzVon({...a,art:'eroeffnung'}),'eroeffnung');assert.equal(S.log.at(-1).kp,'endspiel');
 assert.equal(new Chess(a.fen).move(a.san).san,'Rh8#');
 assert.deepEqual(S.ku[N.id].r,{[k.nr]:1});
 const e=S.log.at(-1);assert.equal(e.y,'kurs');assert.equal(e.e,1)});

test('Kurskarte: falsche Antwort kommt morgen wieder, die richtige später',()=>{const N=lade('probe-n'),k=Ku.karten(N)[0],A=Ln.neuerStand(),B=Ln.neuerStand();
 Ln.kursFrage(A,kat(),N.id,ergebnis(k.nr,false,false,3),k,{jetzt:T0});Ln.kursFrage(B,kat(),N.id,ergebnis(k.nr,true),k,{jetzt:T0});
 assert.equal(A.karten[k.id].f,heute+1);assert.ok(B.karten[k.id].s>A.karten[k.id].s,'richtig: stabiler als falsch');
 // nächste Wiederholung richtig: die auf Anhieb gelöste Karte wandert weiter nach hinten
 for(const X of [A,B])Ln.antwort(X,Ln.karteAus(kat(),X,k.id),{ok:true,sek:6,jetzt:T0+864e5});assert.ok(B.karten[k.id].s>A.karten[k.id].s&&B.karten[k.id].f>=A.karten[k.id].f);
 const C=Ln.neuerStand();Ln.kursFrage(C,kat(),N.id,ergebnis(k.nr,false,true,1),k,{jetzt:T0});assert.ok(C.karten[k.id].s<B.karten[k.id].s,'gelöst nach Fehlversuch: schwächer als auf Anhieb');
 assert.deepEqual(A.ku[N.id].r,{[k.nr]:0})});

test('Kurskarte: Film zweimal am selben Tag zählt nicht doppelt, nur ein Fehler holt die Karte vor',()=>{const N=lade('probe-n'),k=Ku.karten(N)[0],S=Ln.neuerStand();
 Ln.kursFrage(S,kat(),N.id,ergebnis(k.nr,true),k,{jetzt:T0});const f=S.karten[k.id].f,n=S.karten[k.id].n;
 Ln.kursFrage(S,kat(),N.id,ergebnis(k.nr,true),k,{jetzt:T0+3600e3});assert.equal(S.karten[k.id].f,f);assert.equal(S.karten[k.id].n,n);
 Ln.kursFrage(S,kat(),N.id,ergebnis(k.nr,false),k,{jetzt:T0+7200e3});assert.equal(S.karten[k.id].f,heute+1);assert.equal(S.ku[N.id].r[k.nr],0,'Fortschritt zeigt den letzten Durchgang')});

test('Kurskarte: gleiche Stellung nicht doppelt – weder mit einer Zugkarte noch mit der Karte eines anderen Kurses',()=>{const E=lade('probe-e'),M=lade('probe-m'),ke=Ku.karten(E)[0],km=Ku.karten(M)[0];
 assert.equal(Ku.epd(ke.fen),Ku.epd(km.fen));assert.notEqual(ke.id,km.id);
 // anderer Kurs, dieselbe Stellung: die vorhandene Karte zählt
 const S=Ln.neuerStand();Ln.kursFrage(S,kat(),E.id,ergebnis(ke.nr,true),ke,{jetzt:T0});const r=Ln.kursFrage(S,kat(),M.id,ergebnis(km.nr,false),km,{jetzt:T0});
 assert.equal(r.id,ke.id);assert.deepEqual(Object.keys(S.karten),[ke.id]);assert.equal(S.karten[ke.id].f,heute+1,'Fehler im zweiten Kurs holt die Karte vor');
 assert.deepEqual(S.ku[M.id].r,{[km.nr]:0});
 // vorhandene Zugkarte in derselben Stellung: keine Kurskarte, ein Fehler bringt die Zugkarte früher
 const K=kat(),zid=Ln.zugId(ke.fen,ke.san),zk={id:zid,typ:'zug',fen:ke.fen,epd:Ku.epd(ke.fen),soll:ke.san,seite:'w'};K.nach.zug.push(zk);K.karten.set(zid,zk);
 const Z=Ln.neuerStand();Z.karten[zid]={typ:'zug',s:20,d:5,n:3,x:0,l:heute-5,f:heute+40};
 const q=Ln.kursFrage(Z,K,E.id,ergebnis(ke.nr,true),ke,{jetzt:T0});assert.deepEqual(q,{id:zid,zug:true});assert.equal(Z.karten[zid].f,heute+40,'richtig: Zugkarte unverändert');
 Ln.kursFrage(Z,K,E.id,ergebnis(ke.nr,false),ke,{jetzt:T0});assert.equal(Z.karten[zid].f,heute+1);assert.ok(!Object.keys(Z.karten).some(i=>i.startsWith('kurs|')));
 // Zugkarte einer noch nicht geübten Lektion: die Antwort wird auf ihr gebucht, falsch = morgen wieder
 const U=Ln.neuerStand(),u=Ln.kursFrage(U,K,E.id,ergebnis(ke.nr,false,false,3),ke,{jetzt:T0});assert.equal(u.id,zid);assert.equal(u.zug,true);
 assert.equal(U.karten[zid].typ,'zug');assert.equal(U.karten[zid].f,heute+1);assert.deepEqual(Object.keys(U.karten),[zid]);
 // Zugkarte mit anderem Sollzug in derselben Stellung: keine Karte, nur Fortschritt
 const A=kat(),aid=Ln.zugId(ke.fen,'Qc2'),ak={id:aid,typ:'zug',fen:ke.fen,epd:Ku.epd(ke.fen),soll:'Qc2',seite:'w'};A.nach.zug.push(ak);A.karten.set(aid,ak);
 const X=Ln.neuerStand();assert.deepEqual(Ln.kursFrage(X,A,E.id,ergebnis(ke.nr,false),ke,{jetzt:T0}),{id:null,zug:true,anders:true});assert.deepEqual(Object.keys(X.karten),[]);assert.deepEqual(X.ku[E.id].r,{[ke.nr]:0})});

test('Kurskarte: Fragen ohne karte:true zählen nur für den Fortschritt',()=>{const N=lade('probe-n'),S=Ln.neuerStand(),KK=Ku.karten(N);
 const ohne=Ku.bilder(N).find(b=>b.frage&&!b.frage.karte);assert.ok(ohne,'probe-n hat eine Frage ohne Karte');
 assert.equal(Ln.kursFrage(S,kat(),N.id,ergebnis(ohne.nr,true),KK.find(k=>k.nr==ohne.nr)||null,{jetzt:T0}),null);
 assert.deepEqual(Object.keys(S.karten),[]);assert.deepEqual(S.ku[N.id].r,{[ohne.nr]:1})});

test('Kurskarte: Planer nimmt die fällige Karte, die Sitzung verbucht die Antwort',()=>{const N=lade('probe-n'),k=Ku.karten(N)[0],S=Ln.neuerStand(),K=kat();
 Ln.kursFrage(S,K,N.id,ergebnis(k.nr,false,false,3),k,{jetzt:T0});
 const p=Ln.plane(S,K,{minuten:5,jetzt:T0+864e5,blitz:false,rng:()=>.5}),it=p.items.find(x=>x.id==k.id);assert.ok(it,'fällig am nächsten Tag');assert.equal(it.typ,'kurs');assert.ok(it.sek>0);
 const se=Ln.sitzung(S,K,p,{jetzt:()=>T0+864e5}),a=se.antwort(it,{ok:true,tipp:false,fehl:0,sek:6});assert.equal(a.note,3);assert.ok(S.karten[k.id].f>heute+2)});

test('Fortschritt je Kurs: gesehen bis wächst nur nach vorn, Stand mit Anteil und Fragen; übersteht Speichern und Laden',()=>{const N=lade('probe-n'),S=Ln.neuerStand();
 assert.equal(Ln.kursStand(S,N.id),null);
 assert.equal(Ln.kursGesehen(S,N.id,3),true);assert.equal(Ln.kursGesehen(S,N.id,2),false);assert.equal(Ln.kursGesehen(S,N.id,3),false);
 Ln.kursFrage(S,kat(),N.id,ergebnis(2,true),null,{jetzt:T0});Ln.kursFrage(S,kat(),N.id,ergebnis(4,false),null,{jetzt:T0});
 assert.deepEqual(Ln.kursStand(S,N.id,{anzahl:Ku.anzahl(N)}),{bis:3,anteil:3/Ku.anzahl(N),richtig:1,beantwortet:2});
 const st={m:{},getItem(k){return this.m[k]??null},setItem(k,v){this.m[k]=v}};Ln.speichern(S,st);assert.deepEqual(Ln.laden(st).ku,S.ku)});

test('Kurslauf mit Lernstand: stelle und frage füllen Fortschritt und Karte wie in app.js',async()=>{const N=lade('probe-n'),KK=Ku.karten(N),S=Ln.neuerStand(),K=kat();let fen=null;const zuege=['Rh7','Kd2'];
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift()??new Chess(fen).moves().find(m=>m.endsWith('#'));return Promise.resolve({m:new Chess(fen).move(s)})},
  stelle:nr=>Ln.kursGesehen(S,N.id,nr),frage:e=>Ln.kursFrage(S,K,N.id,e,KK.find(k=>k.nr==e.nr)||null,{jetzt:T0})};
 const r=await spiele(ctx,N,{warte:w});assert.equal(r.fertig,true);
 assert.equal(S.ku[N.id].bis,Ku.anzahl(N));const st=Ln.kursStand(S,N.id,{anzahl:Ku.anzahl(N)});assert.equal(st.anteil,1);assert.equal(st.beantwortet,2);
 const c=S.karten[KK[0].id];assert.equal(c.typ,'kurs');assert.equal(c.f,heute+1,'Fehlversuch an der Kartenfrage: morgen wieder')});

test('Kurs: Wahl vor der Vertiefung je Teil gemerkt, alte Form gilt für jeden Teil, Stand bleibt unberührt; Nein im Lauf zählt den Kurs als ganz gesehen',async()=>{const S=Ln.neuerStand(),E=lade('probe-e');
 assert.equal(Ln.kursTiefer(S,E.id,13),null);assert.equal(S.ku,undefined,'Lesen legt nichts an');
 assert.equal(Ln.kursTiefer(S,E.id,13,false),false);assert.equal(Ln.kursTiefer(S,E.id,13),false);assert.equal(Ln.kursTiefer(S,E.id,20),null,'anderer Teil');assert.equal(Ln.kursTiefer(S,'probe-n',13),null);
 Ln.kursTiefer(S,E.id,20,true);assert.deepEqual(S.ku[E.id].tiefer,{13:false,20:true});assert.equal(Ln.kursStand(S,E.id).bis,0);
 const M=new Map,st={getItem:k=>M.get(k)??null,setItem:(k,v)=>M.set(k,v)};Ln.speichern(S,st);assert.equal(Ln.kursTiefer(Ln.laden(st),E.id,13),false,'übersteht Speichern und Laden');
 const A=Ln.neuerStand();A.ku={[E.id]:{bis:3,r:{},tiefer:false}};assert.equal(Ln.kursTiefer(A,E.id,13),false);assert.equal(Ln.kursTiefer(A,E.id,20),false,'alte Form: eine Wahl für alle Teile');
 Ln.kursTiefer(A,E.id,13,true);assert.deepEqual(A.ku[E.id].tiefer,{13:true});assert.equal(A.ku[E.id].bis,3);
 const P=Ku.bilder(E),Q=new Map(P.filter(b=>b.frage).map(b=>[b.fen,b.frage.m.replace(/[!?]+$/,'')])),R=Ln.neuerStand();let fen=null;
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say:t=>{if(t.startsWith('Jetzt kommt eine Vertiefung'))setImmediate(()=>kn.find(k=>k[0]=='Nein, weiter')[1]())},acts:l=>kn=l.filter(Boolean),
  bar(){},line(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),input:()=>{const m=Q.get(fen);return m?Promise.resolve({m:new Chess(fen).move(m)}):new Promise(()=>{})},
  stelle:nr=>Ln.kursGesehen(R,E.id,nr),tiefer:(nr,v)=>Ln.kursTiefer(R,E.id,nr,v)};let kn=[];
 await spiele(ctx,E,{warte:w});assert.equal(Ln.kursTiefer(R,E.id,Ku.kapitel(E).find(t=>t.tiefer).nr),false);assert.equal(Ln.kursStand(R,E.id,{anzahl:Ku.anzahl(E)}).anteil,1)});

test('Musterübung: Ergebnis je Stelle in stand.ku[id].g, zuletzt falsche kommen zuerst',()=>{const S=Ln.neuerStand();
 assert.deepEqual(Ln.kursMuster(S,'probe-m'),[]);assert.equal(S.ku,undefined,'Lesen legt nichts an');
 assert.equal(Ln.kursMuster(S,'probe-m',{id:'probe-m|geht|1',erst:true}),true);assert.equal(Ln.kursMuster(S,'probe-m',{id:'probe-m|nicht|2',erst:false}),false);
 assert.deepEqual(S.ku['probe-m'].g,{'probe-m|geht|1':1,'probe-m|nicht|2':0});assert.deepEqual(Ln.kursMuster(S,'probe-m'),['probe-m|nicht|2']);
 const M=new Map,st={getItem:k=>M.get(k)??null,setItem:(k,v)=>M.set(k,v)};Ln.speichern(S,st);assert.deepEqual(Ln.kursMuster(Ln.laden(st),'probe-m'),['probe-m|nicht|2'],'übersteht Speichern und Laden');
 Ln.kursMuster(S,'probe-m',{id:'probe-m|nicht|2',erst:true});assert.deepEqual(Ln.kursMuster(S,'probe-m'),[]);assert.equal(Ln.kursStand(S,'probe-m').beantwortet,0,'zählt nicht als Frage des Films')});
// ku-ton2: kursKarte aus app.js mit Attrappen; der Kurston wird vor dem ersten Satz geholt, eine Karte ohne Kurs ruft ihn nicht
const kursKarteLauf=(log,merk=null)=>{const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),code=app.slice(app.indexOf('async function kursKarte('),app.indexOf('\n// Präfix',app.indexOf('async function kursKarte(')));
 const B={set:()=>log.push('brett'),hint:()=>{}},V={kursTon:id=>{log.push('kursTon:'+id);return Promise.resolve()}};
 return new Function('V','B','Chess','de','ask','say','acts','input','alive','pause','kursMerk',code+'\nreturn kursKarte')(V,B,Chess,x=>x,t=>log.push('ask:'+t),(t,c)=>log.push('say:'+t+(c?'|'+c:'')),()=>{},async()=>({m:{san:log.zug}}),()=>{},async()=>{},k=>{log.push('kursMerk:'+k.merk);return Promise.resolve(merk)})};
test('Wiederholungskarte aus einem Kurs: kursTon(Kurs) vor dem ersten gesprochenen Satz, ohne Kurs kein Aufruf',async()=>{const N=lade('probe-n'),S=Ln.neuerStand(),k=Ku.karten(N)[0];
 Ln.kursFrage(S,kat(),N.id,ergebnis(k.nr,true),k,{jetzt:T0});const a=Ln.karteAus(kat(),S,k.id),log=[];log.zug=a.san;
 const r=await kursKarteLauf(log)(a);assert.equal(r.ok,true);
 const i=log.indexOf('kursTon:probe-n'),s=log.findIndex(x=>/^(ask|say):/.test(x));assert.ok(i>=0,'kursTon gerufen');assert.ok(s>i,'vor dem ersten Satz');assert.equal(log.filter(x=>x.startsWith('kursTon')).length,1);
 const ohne=[];ohne.zug=a.san;const{kurs,...b}=a;await kursKarteLauf(ohne)(b);assert.ok(!ohne.some(x=>x.startsWith('kursTon')))});

// KU.7b (3): Merkspruch auf der Wiederholungskarte – nach der Lösung als Blase merk (gesprochen über say), richtig wie falsch; ohne Spruch keine Blase
test('Wiederholungskarte aus einem Kurs: Merkspruch nach der Lösung, auch nach drei Fehlversuchen; ohne Spruch keine Blase',async()=>{const N=lade('probe-n'),S=Ln.neuerStand(),k=Ku.karten(N)[0];
 Ln.kursFrage(S,kat(),N.id,ergebnis(k.nr,true),k,{jetzt:T0});const a=Ln.karteAus(kat(),S,k.id);assert.equal(a.merk,'probe-n','Karte trägt die Kennung des Merkspruchs');
 const sp=JSON.parse(fs.readFileSync(new URL('../kurse/probe-merksprueche.json',import.meta.url))),t=Ku.merkspruch({merksatz:a.merk},sp);assert.equal(t,sp['probe-n'].text);
 const log=[];log.zug=a.san;assert.equal((await kursKarteLauf(log,t)(a)).ok,true);
 const m=log.indexOf(`say:${t}|merk`),l=log.findIndex(x=>x.startsWith('say:'+a.san));assert.ok(log.includes('kursMerk:probe-n'));assert.ok(l>=0&&m>l,'Merkspruch nach dem Lösungssatz');assert.equal(m,log.length-1,'Merkspruch zuletzt');
 const f=[];f.zug='Ka1';const r=await kursKarteLauf(f,t)(a);assert.equal(r.ok,false);assert.equal(r.fehl,3);assert.equal(f.at(-1),`say:${t}|merk`,'auch nach drei Fehlversuchen');
 const o=[];o.zug=a.san;await kursKarteLauf(o,null)(a);assert.ok(!o.some(x=>x.endsWith('|merk')),'ohne Spruch keine Blase')});
