import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {LESSONS,PATH} from '../lessons.js';
import * as Ln from '../lernen.js';import * as K from '../kette.js';
const D=JSON.parse(fs.readFileSync(new URL('../linien.json',import.meta.url)));
const idx=K.index(D),rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const T0=new Date(2026,11,24,9,0,0).getTime(),DAY=864e5;
// Hilfen: einen Lauf spielen. fehler = Zugnummer, bei der absichtlich ein falscher Zug kommt (nur im ersten Versuch)
function lauf(s,{fehlerBei=null}={}){const aus=[];for(let g=0;g<500;g++){const x=s.schritt();aus.push(x);if(x.art=='coach')continue;if(x.art=='ende'||x.art=='aus')return aus;
  const falsch=fehlerBei==x.n&&!lauf.schon;if(falsch){lauf.schon=true;aus.push(s.antworte('a3'));return aus}aus.push(s.antworte(x.soll??auf(s,x)))}throw new Error('Endlosschleife')}
const auf=(s,x)=>s.a.zuege[x.ply];
const kat=()=>Ln.katalog({lessons:LESSONS,pfad:PATH});

test('Daten: auf() liefert Halbzüge, Stellungen und eigene Züge für beide Seiten',()=>{
 const w=K.auf(idx,'ital-h'),b=K.auf(idx,'bdrachen-h');assert.equal(w.laenge,20);assert.equal(b.laenge,20);
 assert.ok(w.eigen[0]&&!w.eigen[1]);assert.ok(!b.eigen[0]&&b.eigen[1]);assert.equal(K.eigenPly(w,3),4);assert.equal(K.eigenPly(b,3),5);
 assert.equal(w.fen.length,w.zuege.length+1);assert.equal(K.endePly(w,5),10)});

test('Kofferpacken: Blockbildung 5, 5+5, … bis die Linie voll ist (Weiß und Schwarz)',()=>{
 for(const id of ['ital-h','kid-h']){const s=K.koffer(idx,id,{block:5});assert.equal(s.phase,'zeigen');const b=s.neuerBlock();assert.equal(b.von,1);assert.equal(b.bis,5);assert.equal(b.plies.length,10);assert.equal(b.plies[0].ply,0);
  s.starten();const e=lauf(s).at(-1);assert.equal(e.art,'ende');assert.equal(e.gelernt,5);assert.equal(s.phase,'block');
  s.weiter();assert.equal(s.ziel,10);const b2=s.neuerBlock();assert.equal(b2.von,6);assert.equal(b2.plies[0].ply,10);assert.equal(b2.plies.length,10);
  s.starten();const e2=lauf(s).at(-1);assert.equal(e2.gelernt,10);assert.equal(e2.fragen.length,s.a.L.f?.[10]?1:0);
  s.weiter(3);assert.equal(s.ziel,13);s.starten();lauf(s);s.weiter(8);assert.equal(s.ziel,20);s.starten();const e3=lauf(s).at(-1);assert.ok(e3.fertig);assert.equal(s.phase,'fertig');assert.equal(s.ergebnis().ok.length,20)}});
test('Kofferpacken: Stückgröße 2 bis 8, außerhalb wird begrenzt; Gegnerzüge spielt der Coach automatisch',()=>{
 assert.equal(K.koffer(idx,'ital-h',{block:1}).G,2);assert.equal(K.koffer(idx,'ital-h',{block:20}).G,8);
 const s=K.koffer(idx,'bdrachen-h',{block:3});s.starten();const a=lauf(s);assert.equal(a[0].art,'coach');assert.equal(a[0].san,'e4');assert.ok(a.filter(x=>x.art=='du').length==3);
 assert.ok(a.filter(x=>x.art=='coach').length==3)});
test('Kofferpacken: Fehler zeigt den Zug, der Block wird (von vorn) wiederholt, Ergebnis merkt den Fehlzug',()=>{
 lauf.schon=false;const s=K.koffer(idx,'london-h',{block:4});s.starten();const a=lauf(s,{fehlerBei:3});const f=a.at(-1);
 assert.equal(f.ok,false);assert.equal(f.n,3);assert.equal(f.soll,s.a.zuege[4]);assert.equal(s.phase,'fehler');assert.equal(f.von,1);assert.equal(f.block.von,1);assert.equal(f.block.bis,4);
 assert.equal(s.schritt().art,'aus','während der Anzeige keine Schritte');s.starten();assert.equal(s.pos,0);const e=lauf(s).at(-1);assert.equal(e.art,'ende');assert.equal(e.gelernt,4);
 const r=s.ergebnis();assert.deepEqual(r.falsch,[3]);assert.deepEqual(r.ok,[1,2,4]);assert.equal(r.fehler,1);assert.equal(r.laeufe,2)});
test('Kofferpacken: nach einem Fehler geht es nur 5 Züge zurück, nicht an den Anfang (Weiß und Schwarz)',()=>{
 for(const id of ['ital-h','bdrachen-h']){lauf.schon=false;const s=K.koffer(idx,id,{block:8});s.weiter();s.ziel=16;s.starten();const f=lauf(s,{fehlerBei:14}).at(-1);assert.equal(f.ok,false);assert.equal(f.von,10);
  s.ab(f.von);assert.equal(s.pos,18);const l=lauf(s),du=l.filter(x=>x.art=='du').map(x=>x.n);assert.deepEqual(du,[10,11,12,13,14,15,16]);assert.equal(l.at(-1).gelernt,16);assert.deepEqual(s.ergebnis().falsch,[14])}
 assert.equal(K.rueckZug(3),1);lauf.schon=false;const s=K.koffer(idx,'ital-h',{block:4});s.starten();lauf(s,{fehlerBei:2});s.zeigen();assert.equal(s.phase,'zeigen')});
test('Oberfläche: fehlerRunde übt nach der Prüfung nur die Stelle mit dem Fehler, auch bei erneutem Fehler',async()=>{
 const id='bdrachen-h',a=K.auf(idx,id),st=Ln.neuerStand();K.pruefungVerbuchen(st,idx,id,{tiefe:15});K.pruefungVerbuchen(st,idx,id,{tiefe:11});let cur,falsch=0;const zuege=[];
 const ctx={B:{set:f=>{cur=f},hint(){}},say(){},ask(){},acts(){},pause:async()=>{},alive(){},bar(){},de:s=>s,talk:{},stand:st,idx,choose:async l=>l[0][1],
  input:async()=>{const i=a.fen.indexOf(cur);zuege.push(K.zugNr(i));if(K.zugNr(i)==12&&!falsch++)return{m:{san:'a3'}};return{m:{san:a.zuege[i]}}}};
 const r=await K.fehlerRunde(ctx,id,{tiefe:11});assert.equal(r.fehler,1);assert.deepEqual(zuege,[8,9,10,11,12,8,9,10,11,12,13,14,15])});
test('Kofferpacken: Etappenfragen kommen, wenn eine 5er-Marke überschritten wird; Antworten gemischt, r stimmt',()=>{
 const s=K.koffer(idx,'ital-h',{block:5});s.starten();const e=lauf(s).at(-1);const L=s.a.L;
 if(L.f?.[5]){assert.deepEqual(e.fragen,[5]);const f=s.frage(5,rng(3));assert.equal(f.o.length,3);assert.equal(f.o[f.r],L.f[5].o[L.f[5].r])}
 else assert.deepEqual(e.fragen,[]);
 const fake={f:{5:{q:'Warum?',o:['a','b','c'],r:1,w:'x'}}};for(let i=1;i<20;i++){const f=K.frage(fake,5,rng(i));assert.equal(f.o[f.r],'b')}});

test('Prüfung: ohne Anzeige, Rekord = Zahl richtiger Züge bis zum ersten Fehler; volle Linie = alle Züge',()=>{
 const voll=K.pruefung(idx,'kid-h');let n=0,x;while((x=voll.schritt()).art!='ende'){if(x.art=='du'){assert.ok(voll.antworte(voll.a.zuege[x.ply]).ok);n++}}assert.equal(n,20);assert.equal(voll.ergebnis().tiefe,20);assert.equal(x.voll,true);
 const p=K.pruefung(idx,'ital-h');for(let i=0;i<17;i++){let y=p.schritt();while(y.art=='coach')y=p.schritt();assert.ok(p.antworte(p.a.zuege[y.ply]).ok)}
 let y=p.schritt();while(y.art=='coach')y=p.schritt();const r=p.antworte('h4');assert.equal(r.ok,false);assert.equal(r.tiefe,17);assert.equal(r.n,18);assert.equal(p.ergebnis().fehler.n,18);assert.equal(p.schritt().art,'aus')});
test('Prüfung: Schwarz-Linie, Aufgeben zählt bis dahin',()=>{const p=K.pruefung(idx,'bdrachen-h');let y=p.schritt();assert.equal(y.art,'coach');
 for(let i=0;i<4;i++){while((y=p.schritt()).art=='coach');assert.ok(p.antworte(p.a.zuege[y.ply]).ok)}assert.deepEqual(p.aufgeben(),{tiefe:4,von:20})});

test('Fortschritt: Prüfung verbucht Rekord und gesicherte Tiefe, Leiter 1,3,7,… Tage, Rückschritt setzt Stufe zurück',()=>{
 const st=Ln.neuerStand(),id='london-h';assert.equal(K.status(st,idx,id).neu,true);
 K.pruefungVerbuchen(st,idx,id,{tiefe:12,jetzt:T0});let s=K.status(st,idx,id,{jetzt:T0});assert.equal(s.tiefe,12);assert.equal(s.rekord,12);assert.equal(s.in,1);assert.equal(s.faellig,false);
 s=K.status(st,idx,id,{jetzt:T0+DAY});assert.equal(s.faellig,true);
 K.pruefungVerbuchen(st,idx,id,{tiefe:14,jetzt:T0+DAY});assert.equal(K.status(st,idx,id,{jetzt:T0+DAY}).in,3);
 K.pruefungVerbuchen(st,idx,id,{tiefe:14,jetzt:T0+4*DAY});assert.equal(K.status(st,idx,id,{jetzt:T0+4*DAY}).in,7);
 K.pruefungVerbuchen(st,idx,id,{tiefe:9,jetzt:T0+11*DAY});s=K.status(st,idx,id,{jetzt:T0+11*DAY});assert.equal(s.tiefe,9);assert.equal(s.rekord,14);assert.equal(s.in,1);
 K.pruefungVerbuchen(st,idx,id,{tiefe:20,jetzt:T0+12*DAY});assert.equal(K.status(st,idx,id).voll,true);
 JSON.parse(JSON.stringify(st));assert.ok(JSON.stringify(st.kette).length<400)});
test('Fortschritt: Systemübersicht und fällige Linien für „Heute“ (älteste zuerst, Fokus wirkt)',()=>{
 const st=Ln.neuerStand();K.pruefungVerbuchen(st,idx,'ital-h',{tiefe:20,jetzt:T0});K.pruefungVerbuchen(st,idx,'london-h',{tiefe:8,jetzt:T0-2*DAY});K.pruefungVerbuchen(st,idx,'kid-v1',{tiefe:6,jetzt:T0-5*DAY});
 const j=T0+DAY,f=K.faelligeLinien(st,idx,{jetzt:j,max:5});assert.deepEqual(f.map(x=>x.id),['kid-v1','london-h','ital-h']);
 assert.deepEqual(K.faelligeLinien(st,idx,{jetzt:j,fokus:Ln.FOKUS_BENJAMIN.slice(0,2)}).map(x=>x.id),['london-h','ital-h']);
 const it=K.heuteItems(st,idx,{jetzt:j,max:1});assert.equal(it[0].typ,'kette');assert.equal(it[0].id,'k|kid-v1');assert.ok(it[0].sek>=30);
 const ss=K.systemStand(st,idx,'ital',{jetzt:j});assert.equal(ss.gesichert,1);assert.equal(ss.faellig,1);assert.equal(ss.linien.length,11)});
test('Übergabe an lernen.js: Kettenkarten im Katalog, gleiche ID wie Lektionskarte, Prüfung speist Zugkarten und Zeitplan',()=>{
 const k=kat(),vor=k.karten.size,nz=k.nach.zug.length,neu=K.registriere(k,idx,{systeme:['ital']});assert.ok(neu>50,'neue Karten '+neu);assert.equal(k.karten.size,vor+neu);assert.equal(k.nach.zug.length,nz+neu);
 assert.equal(K.registriere(k,idx,{systeme:['ital']}),0,'zweites Mal nichts neu');
 // erster eigener Zug der Italienisch-Hauptlinie (e4) existiert als Lektionskarte und bekommt ein zweites Ziel
 const c1=K.karte(k,idx,'ital-h',1);assert.equal(c1.id,Ln.zugId(new Chess().fen(),'e4'));assert.ok(c1.ziel.some(z=>z.l=='kette:ital-h')&&c1.ziel.length>=2);assert.ok(c1.ziel.some(z=>!z.l.startsWith('kette')));
 const c5=K.karte(k,idx,'ital-h',5);assert.equal(c5.typ,'zug');assert.equal(c5.seite,'w');assert.equal(c5.gruppe,'Italienisch und Evans-Gambit (Weiß)');assert.ok(c5.vor?.zuege.length==2);assert.match(Ln.zielText(c5),/^Ziel:/);
 const a=K.auf(idx,'ital-h');assert.equal(new Chess(c5.fen).move(c5.soll).lan,a.lan[K.eigenPly(a,5)]);
 const st=Ln.neuerStand(),n=K.pruefungUebergeben(st,k,idx,'ital-h',{tiefe:7,fehler:{n:8}},{jetzt:T0});assert.equal(n,8);
 for(let z=1;z<=7;z++){const c=st.karten[K.karte(k,idx,'ital-h',z).id];assert.ok(c&&c.s>0,'Zug '+z)}
 const c8=st.karten[K.karte(k,idx,'ital-h',8).id];assert.ok(c8.s<=0.4,'Fehlzug zählt als falsch (kleine Stabilität)');assert.equal(c8.f,Ln.tag(T0)+1);
 const pl=Ln.plane(st,k,{minuten:15,jetzt:T0+2*DAY,rng:rng(1),blitz:false,fokus:Ln.FOKUS_BENJAMIN});assert.ok(pl.items.some(i=>i.typ=='zug'&&i.id==c8.id||st.karten[i.id]&&i.typ=='zug'),'Planer kennt Kettenkarten')});
test('Übergabe: Kofferpacken-Ergebnis (fehlerfreie Züge ok, Fehlzug falsch) und Schwarz-Linie',()=>{
 const k=kat();K.registriere(k,idx,{systeme:['bdrachen']});lauf.schon=false;const s=K.koffer(idx,'bdrachen-h',{block:3});s.starten();lauf(s,{fehlerBei:2});s.starten();lauf(s);
 const st=Ln.neuerStand(),r=s.ergebnis();assert.deepEqual(r.falsch,[2]);K.kofferVerbuchen(st,idx,'bdrachen-h',r,{jetzt:T0});assert.equal(st.kette.l['bdrachen-h'].gl,3);
 const n=K.uebergabe(st,k,idx,'bdrachen-h',{ok:r.ok,falsch:r.falsch,jetzt:T0});assert.equal(n,3);
 const c2=K.karte(k,idx,'bdrachen-h',2);assert.equal(c2.seite,'b');assert.equal(st.karten[c2.id].f,Ln.tag(T0)+1)});
test('Oberfläche: Balken-HTML zeigt Etappen',()=>{const h=K.balkenHTML(20,{gelernt:7,jetzt:8});assert.equal((h.match(/<i /g)||[]).length,4);assert.match(h,/width|linear-gradient/)});

// Rauchtest der Oberfläche ohne DOM: Attrappen für Brett, say, choose, input. Spielt eine ganze Linie (mit einem absichtlichen Fehler) und die Prüfung.
test('Oberfläche: kettenLauf spielt Blöcke, Fehler, Fragen und Prüfung bis zum Ende (Attrappen)',async()=>{
 const id='ital-h',a=K.auf(idx,id),st=Ln.neuerStand(),k=kat();K.registriere(k,idx,{systeme:['ital']});
 let cur=null,fehlerGemacht=false,fragen=0,saved=0;const log=[];
 const B={set:(fen)=>{cur=fen},hint(){},can:null};
 const talk={innerHTML:'',querySelectorAll:()=>[]};
 const ctx={B,say:t=>log.push(t),ask:t=>t&&log.push(t),acts:()=>{},pause:async()=>{},alive:()=>{},bar:()=>{},line:()=>{},de:s=>s,talk,stand:st,kat:k,idx,save:()=>saved++,
  choose:async l=>{if(l[0][0]=='Ich habe sie'||l[0][0]=='Weiter'||l[0][0]=='Block noch einmal')return 1;if(l.some(x=>x[0]=='Prüfung')){return l[0][1]}if(l.length==3&&typeof l[0][1]=='number'){fragen++;return 0}return l[0][1]},
  input:async()=>{const i=a.fen.findIndex(f=>f==cur);assert.ok(i>=0,'Stellung nicht in der Linie');if(i==4&&!fehlerGemacht){fehlerGemacht=true;return{m:{san:'a3'}}}return{m:{san:a.zuege[i]}}}};
 const r=await K.kettenLauf(ctx,id,{block:8});
 assert.equal(r.tiefe,20);assert.equal(r.neuerRekord,true);assert.ok(fehlerGemacht);assert.ok(fragen>=1,'Warum-Frage gestellt');assert.ok(saved>0);
 const s=K.status(st,idx,id);assert.equal(s.tiefe,20);assert.equal(s.voll,true);assert.ok(st.kette.l[id].wq[1]>=1);
 assert.ok(log.some(t=>/Gesucht war/.test(t)));assert.match(talk.innerHTML,/von 20 Zügen/);
 assert.ok(Object.keys(st.karten).length>=20,'Zugkarten an lernen.js übergeben');
 const rp=await K.pruefen(ctx,id);assert.equal(rp.rekord,20)});
