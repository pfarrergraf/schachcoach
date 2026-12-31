import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {Chess} from '../chess.js';
import * as Vt from '../vertiefung.js';import * as Vl from '../vertiefung-lauf.js';import {bilder} from '../folgen.js';import {de} from '../explain.js';import {sprechfassung as roh,moveParts} from '../voice.js';import {sprich} from '../coachpartie.js';
const sprechfassung=t=>roh(sprich(t)); // SG.3: Sätze des Coachs mit zwei Zügen oder einer Zahl spricht der Lauf in der Fassung von coachpartie.js sprich
const D=JSON.parse(fs.readFileSync(new URL('../vertiefung.json',import.meta.url)));
const finde=z=>Object.values(D.e).find(E=>E.zuege==z);
const ENG=finde('d4 e5 dxe5'),CARO=finde('e4 c6 d4 d5 e5 Bf5'),LON=finde('d4 d5 Bf4 c5 e3');
const T=new Set(Vt.texte(D)),epd=f=>f.split(' ').slice(0,4).join(' ');
// richtige eigene Züge je Stellung (Antworten und ihre Wege, Verwertung, eigene Fallen und Matts, Abwehr der Fallen des Gegners)
function sollKarte(E){const W=Vt.daten(E),o=new Map,put=(fen,z)=>o.set(epd(fen)+'|'+new Chess(fen).turn(),z);
 for(const a of W.antworten){let c=new Chess(W.start);c.move(a.zug);for(const [i,z] of Vt.weg(a).entries()){if(i%2==0)put(c.fen(),z);c.move(z)}}
 if(W.verwertung){const c=new Chess(W.start);for(const [i,x] of W.verwertung.schritte.entries()){if(i%2)put(c.fen(),x.zug);c.move(x.zug)}}
 for(const M of W.matts){if(M.seite!=E.seite){if(M.abwehr)put(M.fen,M.abwehr);continue}const c=new Chess(M.fen);for(const m of M.zuege){if(m.color==M.seite)put(c.fen(),m.san);c.move(m.san)}}
 return o}
// Kontext-Attrappe wie in tests/folgen.test.mjs und tests/baum.test.mjs
function attrappe({zug='richtig',wahl=()=>undefined,E=ENG,bei=null}={}){const log=[],gesagt=Object.assign([],{v:new Map}),stimme=[],K=sollKarte(E);let kn=[];
 const B={fen:new Chess().fen(),side:null,can:null,pfeile:[],set(f,o){this.fen=f;this.side=o?.side;log.push('brett:'+f)},arrows(a){this.pfeile=a},badge(){}};
 const ctx={B,acts:l=>{kn=l;bei?.('acts',l,ctx)},say:(t,c,v=t)=>{log.push(t);stimme.push({art:'say',t,v});if(v!==null){gesagt.push(t);gesagt.v.set(t,v)}bei?.('say',t,ctx)},ask:(t,c,v=t)=>{if(t){log.push('?'+t);stimme.push({art:'ask',t,v});if(v!==null){gesagt.push(t);gesagt.v.set(t,v)}}},
  bar(){},line(t){ctx.zeile=t},zeile:null,tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),pause:async()=>{},
  choose:async l=>{log.push('choose:'+l.map(x=>x[0]).join('/'));const w=wahl(l,ctx);if(w!==undefined)return w;if(l[0][0]=='Noch einmal')return 0;return l[0][1]},
  input:async side=>{B.can=side;bei?.('input',side,ctx);const soll=K.get(epd(B.fen)+'|'+new Chess(B.fen).turn());const san=typeof zug=='function'?zug(B.fen,soll):zug=='richtig'?soll:zug;
   if(san===null)return new Promise(()=>{});const m=new Chess(B.fen).move(san);B.set(m.after,{side});return{m}}};
 return{ctx,log,gesagt,stimme,knoepfe:()=>kn,druck:t=>kn.find(k=>k[0]==t)[1]()}}
const warte=()=>new Promise(r=>setImmediate(r)),opt={warte};
// ST.2: gesprochen wird die Sprechfassung; feste Sätze stehen in der Liste der Stimme (Vt.texte), Sätze mit Zug setzen sich aus Bausteinen zusammen (ST.4)
const mitZug=s=>s.split(/\s+/).some(w=>moveParts(w.replace(/^[…(]+/,''))?.len>=2);
// (Meldung mit Zug oder Zahl; X: Sätze aus dem Vorrat, die nicht in Vt.texte stehen)
const gesprochenOk=(g,X=[])=>{for(const t of g){assert.equal(g.v.get(t),sprechfassung(t),t);if(mitZug(t)||/\d/.test(t)||X.includes(t))continue;
 for(const s of t.split(/(?<=[.?!])\s+/))assert.ok(T.has(s)||T.has(t),'ohne Stimme: '+s)}};

test('Wege des Englund-Gambits: Folgen im Format von folgen.js, spielbar, jede Zeile hat einen Satz für die Stimme',()=>{
 assert.deepEqual(Vt.wege(ENG).map(w=>w.id),['versuch','auskosten','fallen','ausspielen']);assert.equal(Vt.wege(ENG)[0].t,'Was Schwarz versuchen kann');assert.equal(Vt.wege(ENG)[1].t,'Vorteil auskosten');
 for(const F of [Vl.folgeVersuch(ENG),Vl.folgeVerwertung(ENG),Vl.folgeMatts(ENG)]){const P=bilder(F);assert.ok(P.length>5,F.id);
  for(const b of P){for(const [a,z] of b.a)assert.match(a+z,/^([a-h][1-8]){2}$/);if(b.text)assert.ok(T.has(b.text),F.id+': '+b.text)}}
 const P=bilder(Vl.folgeVersuch(ENG));assert.ok(P.some(b=>b.text=='In vier von zehn Partien spielt Schwarz: Sc6.'));assert.ok(P.some(b=>b.text=='Deine Antwort: Sf3.'&&b.a.length==1&&b.a[0][0]+b.a[0][1]=='g1f3'));
 const M=bilder(Vl.folgeMatts(ENG));assert.ok(M.some(b=>b.m=='?'&&b.zug.san=='Bc3'),'erster Zug des Opfers mit Zeichen');assert.equal(new Chess(M.at(-1).fen).isCheckmate(),true)});

test('Was Schwarz versuchen kann: alle Antworten vorgespielt, dann jede als Frage; falsch kommt mit dem gesuchten Zug zurück',async()=>{
 const kn=[];const A=attrappe({bei:(art,x,ctx)=>{if(art=='say'&&x.startsWith('Jetzt du'))kn.push(A.knoepfe().map(k=>k[0]).join('/'))}});const r=await Vl.versuch(A.ctx,ENG,opt);assert.deepEqual([...new Set(kn)],['Zur Auswahl'],'nach dem Zuschauen nur noch Zur Auswahl');assert.equal(r.weg,'versuch');assert.equal(r.gefragt,5);assert.equal(r.richtig,5);assert.equal(r.raus,false);
 assert.ok(A.log.includes('?Schwarz spielt: Sc6. Was jetzt?'));assert.ok(A.log.some(t=>t.startsWith('Richtig. Sf3 deckt')));gesprochenOk(A.gesagt);
 // falsch: jede Frage am Ende noch einmal (VT.8 a)
 const F=attrappe({zug:'a3'});const f=await Vl.versuch(F.ctx,ENG,opt);assert.equal(f.richtig,0);const so=ENG.antworten.map(a=>a.antwort),W0=Vt.daten(ENG);
 const wieder=[];for(const a of ENG.antworten){const fen=new Chess(W0.start).move(a.zug).after;if((await Vl.urteil(fen,'a3',{wert:W0.wert})).wieder)wieder.push(a.antwort)}
 assert.ok(wieder.length>=3,'a3 ist meist ungenau');assert.deepEqual(f.verfehlt.map(x=>x.soll),[...so,...wieder]);
 assert.ok(f.verfehlt.every(x=>x.ist=='a3'&&new Chess(x.fen).turn()=='w'));assert.ok(F.log.includes('Gesucht war: Sf3. Sf3 deckt den Bauern auf e5 und entwickelt eine Figur.'));gesprochenOk(F.gesagt)});

test('Vorteil auskosten: Verwertung vorgespielt, dann selbst gegen die beste Verteidigung; London und Caro-Kann heißen anders',async()=>{
 const A=attrappe();const r=await Vl.auskosten(A.ctx,ENG,opt);assert.equal(r.gefragt,6);assert.equal(r.richtig,6);
 assert.ok(A.log.includes('Jetzt du: Spiel es selbst gegen die beste Verteidigung.'));assert.ok(A.log.at(-1).startsWith('Am Ende'));gesprochenOk(A.gesagt);
 for(const E of [CARO,LON]){assert.ok(E.verwertung.cp<Vt.K.BEQUEM_CP);const w=Vt.wege(E).find(w=>w.id=='auskosten');assert.equal(w.t,'Wie es weitergeht');
  const B=attrappe({E});const s=await Vl.auskosten(B.ctx,E,opt);assert.equal(s.richtig,s.gefragt);assert.ok(B.log.includes('Jetzt du: Spiel den Weg selbst.'));
  assert.ok(!B.log.some(t=>/Vorteil|gewonnen/.test(t)),'kein Vorteil unter der Schwelle');gesprochenOk(B.gesagt)}});

// VT.8 e Pflichtfall 1.d4 e5 2.dxe5: Englund hat nur die Falle von Schwarz und kein eigenes erzwungenes Matt
const ABW=Vt.daten(ENG).matts[0];
test('VT.8 e Pflichtfall: zur Falle von Schwarz übt Weiß die Abwehr aus eigener Sicht; ohne eigenes Matt sagt das ein Satz',async()=>{const seiten=[];
 assert.equal(ABW.seite,'b');assert.equal(ABW.abwehr,'Nc3');
 const A=attrappe({bei:(art,x)=>{if(art=='input')seiten.push(x)}});const r=await Vl.fallen(A.ctx,ENG,opt);assert.equal(r.gefragt,1);assert.equal(r.richtig,1);
 assert.deepEqual(r.fragen.map(f=>[epd(f.fen),f.soll]),[[epd(ABW.fen),'Nc3']]);assert.deepEqual(seiten,['w'],'nur Weiß, nie die Züge von Schwarz');
 const L=A.log,k=L.indexOf(Vt.FEST.keinMatt),z=L.findLastIndex((t,i)=>i<k&&t.startsWith('Das Mattbild von')||i<k&&t.startsWith('Die Falle von')),a=L.indexOf(Vt.FEST.selbstAbwehr);
 assert.ok(z>=0&&k>z&&a>k,'erst Zuschauen, dann der Satz ohne Matt, dann die Abwehr');assert.ok(A.gesagt.includes(Vt.FEST.keinMatt));
 assert.ok(!L.some(t=>/Du spielst|Stell die Falle selbst/.test(t)));assert.ok(L.some(t=>t.startsWith('Richtig. Sc3 ')),'Grund der Abwehr');gesprochenOk(A.gesagt);
 // Lc3 (der Zug in die Falle): Urteil „Fehler“ mit Folge aus den Daten, ohne Rechnung im Browser; die Frage kommt am Ende noch einmal
 const u=await Vl.urteil(ABW.fen,'Bc3',{wert:Vt.daten(ENG).wert});assert.equal(u.stufe,'fehler');assert.ok(u.folge.length>=2,'Folge');
 let n=0;const F=attrappe({zug:(fen,soll)=>epd(fen)==epd(ABW.fen)&&!n++?'Bc3':soll});const f=await Vl.fallen(F.ctx,ENG,opt);
 assert.equal(f.gefragt,2);assert.equal(f.richtig,1);assert.deepEqual(f.verfehlt.map(x=>[x.soll,x.ist]),[['Nc3','Bc3']]);
 const G=F.log,i=G.findIndex(t=>t.startsWith('Lc3 ist ein Fehler')),j=G.findIndex((t,x)=>x>i&&t.startsWith('Gesucht war: Sc3.'));
 assert.ok(i>0&&j>i&&G.slice(i,j).some(t=>t.startsWith('Das erlaubt Schwarz:')),G.slice(i,j+1).join(' | '));
 assert.ok(G.indexOf('Noch einmal die Fragen, die nicht gesessen haben.')>j);gesprochenOk(F.gesagt)});
test('VT.8 e: eigene Fallen und Matts zuerst, dann die Fallen des Gegners; der Satz ohne Matt nur ohne eigenes Matt',async()=>{
 const LN=finde('d4 d5 Bf4 Nf6 e3 e6 Nf3');
 for(const E of [ENG,LON,LN,CARO]){const W=Vt.daten(E),s=W.matts.map(M=>M.seite==E.seite);assert.deepEqual(s,[...s].sort((a,b)=>b-a),E.zuege);
  assert.equal(Vt.saetze(E).some(x=>x.art=='keinMatt'),!Vt.eigenesMatt(E),E.zuege)}
 assert.ok(Vt.eigenesMatt(LN));assert.ok(!Vt.eigenesMatt(ENG)&&!Vt.eigenesMatt(CARO)&&!Vt.eigenesMatt(LON));assert.ok(T.has(Vt.FEST.keinMatt),'für die Stimme');
 // London gegen ...c5: die eigene Falle steht vor den zwei Fallen von Schwarz, im Zuschauen und im Ablauf
 const ti=Vt.daten(LON).matts.map(M=>M.titel);assert.equal(ti.length,3);assert.equal(Vt.daten(LON).matts[0].seite,'w');
 assert.deepEqual(Vl.folgeMatts(LON).teile.map(t=>t.k),ti);
 const seiten=[];const A=attrappe({E:LON,bei:(art,x)=>{if(art=='input')seiten.push(x)}});const r=await Vl.fallen(A.ctx,LON,opt);
 assert.equal(r.richtig,r.gefragt);assert.deepEqual([...new Set(seiten)],['w']);
 const st=A.log.indexOf('Jetzt du: Stell die Falle selbst.'),ab=A.log.indexOf(Vt.FEST.selbstAbwehr);assert.ok(st>=0&&ab>st,'eigene Falle vor der Abwehr');
 assert.equal(A.log.filter(t=>t==Vt.FEST.selbstAbwehr).length,2);gesprochenOk(A.gesagt);
 // Abwehr in fragen() (Lernstand): Frage der Seite des Lernenden
 assert.ok(Vl.fragen(ENG).some(f=>epd(f.fen)==epd(ABW.fen)&&f.soll=='Nc3'));assert.ok(Vl.fragen(ENG).every(f=>new Chess(f.fen).turn()=='w'))});

test('Jeder Weg lässt sich jederzeit verlassen: beim Zuschauen, bei der Frage, an der Auswahl',async()=>{
 // beim Zuschauen nach dem zweiten Satz
 let n=0;const A=attrappe({bei:(art,t,ctx)=>{if(art=='say'&&++n==2)setImmediate(()=>A.druck('Zur Auswahl'))}});
 const r=await Vl.versuch(A.ctx,ENG,{warte:()=>new Promise(r=>setTimeout(r,5))});assert.equal(r.raus,true);assert.equal(r.gefragt,0);assert.deepEqual(A.knoepfe(),[]);
 // bei der Frage: input hängt, bis „Zur Auswahl“ gedrückt wird
 const B=attrappe({zug:null,bei:(art)=>{if(art=='input')setImmediate(()=>B.druck('Zur Auswahl'))}});const s=await Vl.auskosten(B.ctx,ENG,opt);assert.equal(s.raus,true);assert.equal(B.ctx.B.can,null);
 // an einer Auswahl im Weg (Weiter nach der Falle)
 const C=attrappe({wahl:l=>l.find(x=>x[0]=='Zur Auswahl')?.[1]});const t=await Vl.fallen(C.ctx,ENG,opt);assert.equal(t.raus,true);assert.equal(t.richtig,1);
 // Auswahl der Wege: ein Weg, dann Zurück
 const W=[],C0=[];const M=attrappe({wahl:l=>{if(l.at(-1)[0]=='Zurück'&&l.length==5){W.push(l.map(x=>x[0]));C0.push(M.ctx.B.can);return W.length==1?'fallen':null}}});
 M.ctx.B.can='w';const e=await Vl.mehrWissen(M.ctx,ENG,opt);assert.deepEqual(C0,[null,null],'an der Auswahl ist das Brett der wartenden Lektion gesperrt');assert.deepEqual(W[0],['Was Schwarz versuchen kann','Vorteil auskosten','Fallen und Matts','Ausspielen','Zurück']);assert.equal(e.length,1);assert.equal(e[0].weg,'fallen');
 assert.ok(M.log.includes('?Was möchtest du sehen?'))});

test('Sätze der Wege: keine Person, keine offenen Platzhalter, in texte() für die Stimme',()=>{
 for(const E of Object.values(D.e))for(const t of Vt.laufSaetze(E)){assert.doesNotMatch(t,/\{\w+\}/);assert.ok(T.has(de(t)),t)}
 assert.ok(T.has('Gesucht war: Sf3.'));assert.ok(T.has(Vt.FEST.ausspielenFehlt));assert.ok(![...T].some(t=>t.startsWith('Hier bist du vom Weg abgewichen')),'einfacher Ablauf entfernt')});

// ---------- VT.5 Lernstand: Fragen als Zugkarten von lernen.js
const Ln=await import('../lernen.js'),{LESSONS,PATH}=await import('../lessons.js');
const kat=()=>Ln.katalog({lessons:LESSONS,pfad:PATH}),T0=Date.UTC(2026,11,29,10),TAG=864e5;
const zid=f=>Ln.zugId(f.fen,f.soll);

test('fragen: alle Fragen der vier Wege, nur Züge der eigenen Seite, mit Vorschau der zwei Halbzüge davor',()=>{
 for(const E of Object.values(D.e)){const F=Vl.fragen(E),S=sollKarte(E);assert.ok(F.length>=10,E.zuege);
  for(const f of F){assert.equal(f.fen.split(' ')[1],E.seite);assert.ok(new Chess(f.fen).move(f.soll),f.soll);
   if(f.vor){const c=new Chess(f.vor.fen);for(const z of f.vor.zuege)c.move(z);assert.equal(c.fen(),f.fen)}}
  for(const [k,z] of S)if(k.endsWith('|'+E.seite))assert.ok(F.some(f=>epd(f.fen)+'|'+E.seite==k&&f.soll==z),E.zuege+': '+k+' '+z)}});

test('Übergabe: verfehlt kommt als fällige Zugkarte wieder, gelöst zählt als Übung; Lektionskarte wird mitbenutzt',async()=>{
 const K=kat(),st=Ln.neuerStand(),n0=K.karten.size;const F=attrappe({zug:'a3'});const r=await Vl.versuch(F.ctx,ENG,opt);
 const ids=[...new Set(r.fragen.filter(f=>!f.ok&&f.stufe!='spielbar').map(zid))];assert.ok(ids.length>=3);assert.equal(Vl.uebergabe(st,K,ENG,[r],{jetzt:T0}),ids.length);
 for(const id of ids){const c=st.karten[id];assert.ok(c,id);assert.ok(c.f<=Ln.tag(T0)+1,'bald wieder fällig');assert.ok(K.karten.get(id).ziel.some(z=>z.runde=='vertiefung'))}
 assert.ok(st.log.filter(e=>e.k=='a'&&e.y=='zug').every(e=>e.o==0));
 const neu=ids.filter(id=>K.karten.get(id).vertiefung);assert.equal(K.karten.size,n0+neu.length);assert.ok(neu.length<ids.length,'mindestens eine Antwort ist schon Lektionskarte');
 for(const id of neu){const k=K.karten.get(id);assert.equal(k.gruppe,'Damengambit (Weiß)');assert.equal(k.seite,'w');assert.equal(k.typ,'zug')}
 const P=Ln.plane(st,K,{jetzt:T0+TAG,minuten:30,rng:()=>.5,blitz:false});assert.ok(ids.some(id=>P.items.some(x=>x.id==id)),'im Plan des nächsten Tages');
 const st2=Ln.neuerStand(),A=attrappe();const g=await Vl.versuch(A.ctx,ENG,opt);Vl.uebergabe(st2,K,ENG,[g],{jetzt:T0});
 for(const f of g.fragen.filter(f=>ids.includes(zid(f)))){const c=st2.karten[zid(f)],v=st.karten[zid(f)];assert.ok(c.s>v.s&&c.f>=v.f,'gelöst: stabiler als verfehlt')}
 assert.ok(st2.log.filter(e=>e.k=='a').every(e=>e.o==1))});

test('Übergabe: jede Stellung einmal (schlechteste Antwort zählt), verlassene Fragen und Züge der Gegenseite zählen nicht',()=>{
 const K=kat(),st=Ln.neuerStand(),[f1,f2,f3]=Vl.fragen(ENG),fs=new Chess(Vt.start(ENG));
 const R1={fragen:[{...f1,ist:f1.soll,ok:true},{...f2,ist:null,ok:false}]},R2={fragen:[{...f1,ist:'a3',ok:false},{fen:fs.fen(),soll:'Nc6',ist:'Nf6',ok:false},{...f3,ist:f3.soll,ok:true}]};
 assert.equal(Vl.uebergabe(st,K,ENG,[R1,R2],{jetzt:T0}),2);assert.ok(!st.karten[zid(f2)],'verlassen');assert.ok(!st.karten[Ln.zugId(fs.fen(),'Nc6')],'Gegenseite');
 const a=st.log.filter(e=>e.k=='a');assert.deepEqual(a.map(e=>[e.id,e.o]),[[zid(f1),0],[zid(f3),1]])});

test('Nach dem Neustart: registriere bringt geübte Fragen ohne Lektion zurück in den Katalog, sonst nichts',async()=>{
 const st=Ln.neuerStand(),K=kat();const r=await Vl.versuch(attrappe({zug:'a3'}).ctx,ENG,opt);Vl.uebergabe(st,K,ENG,[r],{jetzt:T0});
 const nur=[...new Set(r.fragen.filter(f=>!f.ok&&f.stufe!='spielbar').map(zid))].filter(id=>K.karten.get(id).vertiefung);
 const K2=kat();for(const id of nur)assert.equal(Ln.karteAus(K2,st,id),null,'ohne registriere unbekannt');
 const vorM=K2.nach.zug.filter(k=>k.mehrdeutig).length;assert.equal(Vl.registriere(K2,D,Ln.neuerStand()),0);assert.equal(K2.nach.zug.filter(k=>k.mehrdeutig).length,vorM,'Lektionskarten unverändert');
 assert.equal(Vl.registriere(K2,D,st),nur.length);for(const id of nur){const k=Ln.karteAus(K2,st,id);assert.equal(k.soll,K.karten.get(id).soll);assert.ok(k.vor)}
 assert.ok(Vl.registriere(kat(),D)>=45,'ohne Lernstand alle Fragen (vt-q1: Repertoire-Antworten fallen mit Lektionskarten zusammen, 50 statt 61)')});

test('Fallen liefert fragen mit Stellung, auch die gelösten (Ausspielen: nur die Abweichungen, siehe unten)',async()=>{
 const M=attrappe();const m=await Vl.fallen(M.ctx,ENG,opt);assert.equal(m.fragen.length,m.gefragt);assert.ok(m.fragen.length>0)});

test('Übergabe: der Zug der Lektion in einer Frage der Vertiefung zählt für die Lektionskarte als gelöst',()=>{
 const K=kat();
 const f=Vl.fragen(ENG).find(f=>!K.karten.has(zid(f))&&K.nach.zug.some(k=>k.epd==Vt.epd(f.fen)));assert.ok(f,'Englund hat eine Frage, deren Stellung eine Lektionskarte mit anderem Zug hat');
 const L=K.nach.zug.find(k=>k.epd==Vt.epd(f.fen)),st=Ln.neuerStand(),n=K.karten.size;
 assert.equal(Vl.uebergabe(st,K,ENG,[{fragen:[{...f,ist:L.soll,ok:false}]}],{jetzt:T0}),1);
 assert.equal(K.karten.size,n,'keine neue Karte');assert.ok(!L.mehrdeutig);assert.deepEqual(st.log.filter(e=>e.k=='a').map(e=>[e.id,e.o]),[[L.id,1]]);
 const O=Vl.fragen(ENG).map(f=>[f,K.nach.zug.find(k=>k.epd==Vt.epd(f.fen)&&Object.keys(k.ok).length)]).find(x=>x[1]);
 if(O){const st2=Ln.neuerStand();assert.equal(Vl.uebergabe(st2,K,ENG,[{fragen:[{...O[0],ist:Object.keys(O[1].ok)[0],ok:false}]}],{jetzt:T0}),0)}});

// ---------- VT.8 a: Urteil über den gespielten Zug (Pflichtfall 1.d4 e5 2.dxe5 Sc6 3.Lf4)
const nachSc6=()=>new Chess(Vt.start(ENG)).move('Nc6').after;
test('VT.8 a Pflichtfall: Lf4 nach Sc6 bekommt Urteil mit Abstand und seine Folge, ohne Rechnung im Browser',async()=>{
 const u=await Vl.urteil(nachSc6(),'Bf4',{wert:Vt.daten(ENG).wert});assert.ok(u,'Urteil aus den Daten');
 assert.ok(['spielbar','ungenau','fehler'].includes(u.stufe),u.stufe);assert.equal(u.ok,false);
 assert.match(u.saetze[0],/^Bf4 ist (ungenau|ein Fehler)|^Du hast/);assert.ok(u.saetze.some(t=>/\d,\d Bauern|entscheidend/.test(t)),'Abstand: '+u.saetze.join(' | '));
 assert.ok(!u.saetze.join(' ').includes('nicht fertig'));
 assert.ok(u.folge.length>=1&&u.folge.length<=5);let c=new Chess(nachSc6());c.move('Bf4');for(const y of u.folge)assert.equal(c.move(y.san).after,y.after)});
test('VT.8 a Pflichtfall im Ablauf: Urteil, Folge auf dem Brett, gesuchter Zug, „Weiter“, später dieselbe Frage noch einmal',async()=>{
 let n=0;const A=attrappe({zug:(fen,soll)=>epd(fen)==epd(nachSc6())&&!n++?'Bf4':soll});const r=await Vl.versuch(A.ctx,ENG,opt);
 assert.equal(r.gefragt,6);assert.equal(r.richtig,5);assert.equal(r.verfehlt.length,1);assert.equal(r.fragen.filter(f=>f.soll=='Nf3'&&epd(f.fen)==epd(nachSc6())).length,2);
 const L=A.log,q=L.indexOf('?Schwarz spielt: Sc6. Was jetzt?'),u=L.findIndex((t,i)=>i>q&&t.startsWith('Lf4 ')),g=L.findIndex((t,i)=>i>u&&t.startsWith('Gesucht war: Sf3.')),
  w=L.findIndex((t,i)=>i>g&&t.startsWith('choose:Weiter')),nx=L.findIndex((t,i)=>i>q&&t.startsWith('?')&&t!=L[q]);
 assert.ok(q>=0&&u>q&&g>u&&w>g,'Reihenfolge Frage, Urteil, gesucht, Weiter');assert.ok(nx>w,'nächste Frage erst nach Weiter');
 assert.ok(L.slice(u,g).filter(t=>t.startsWith('brett:')).length>=2,'gespielter Zug und Folge auf dem Brett');
 assert.ok(L.slice(u,g).some(t=>t.startsWith('Das erlaubt Schwarz:')),'was der Zug zulässt');
 assert.ok(L.lastIndexOf('?Schwarz spielt: Sc6. Was jetzt?')>L.indexOf('Noch einmal die Fragen, die nicht gesessen haben.'),'Sc6 kommt am Ende noch einmal');
 gesprochenOk(A.gesagt)});
// Stellungen, in denen „Was Schwarz versuchen kann“, „Vorteil auskosten“ und „Fallen und Matts“ fragen (S.selbst)
function selbstFragen(E){const W=Vt.daten(E),o=[];for(const a of W.antworten)o.push(new Chess(W.start).move(a.zug).after);
 if(W.verwertung){const c=new Chess(W.start);for(const [i,x] of W.verwertung.schritte.entries()){if(i%2)o.push(c.fen());c.move(x.zug)}}
 for(const M of W.matts){if(M.seite!=E.seite){if(M.abwehr)o.push(M.fen);continue}const c=new Chess(M.fen);for(const m of M.zuege){if(m.color==M.seite)o.push(c.fen());c.move(m.san)}}return o}
// alle legalen Züge stehen in moegl (tests/vertiefung-daten.test.mjs); geurteilt wird hier jeder sechste und der schlechteste
test('VT.8 a für alle Einträge: an jeder Frage hat jeder legale Zug Werte, eine Stichprobe ein Urteil (keine Rechnung im Gate)',async()=>{
 let n=0;const stufen={};
 for(const E of Object.values(D.e)){const W=Vt.daten(E);for(const fen of selbstFragen(E)){const x=E.moegl?.[Vt.epd(fen)];assert.ok(x,'moegl fehlt: '+E.zuege+' / '+fen);
  assert.equal(x.z.length,new Chess(fen).moves().length);
  for(const m of x.z.filter((z,i)=>i%6==0||i==x.z.length-1).map(z=>({san:z[0]}))){const u=await Vl.urteil(fen,m.san,{wert:W.wert});assert.ok(u,'kein Urteil: '+fen+' '+m.san);n++;stufen[u.stufe]=(stufen[u.stufe]||0)+1;
   if(!u.ok)assert.ok(u.saetze.length>=2||/Bauern|entscheidend/.test(u.saetze[0]),'ohne Abstand: '+u.saetze.join(' | '))}}}
 assert.ok(n>=300,'Züge: '+n);assert.ok(stufen.fehler>0&&stufen.bester>0,JSON.stringify(stufen))});
test('VT.8 a auch in „Vorteil auskosten“: ein Fehler kommt am Ende des Wegs noch einmal, mit Urteil und „Weiter“',async()=>{
 const W=Vt.daten(ENG),c=new Chess(W.start);c.move(W.verwertung.schritte[0].zug);const f0=c.fen(),x=ENG.moegl[Vt.epd(f0)].z,schlecht=x.at(-1)[0];
 let n=0;const A=attrappe({zug:(fen,soll)=>epd(fen)==epd(f0)&&!n++?schlecht:soll});const r=await Vl.auskosten(A.ctx,ENG,opt);
 assert.equal(r.gefragt,7);assert.equal(r.richtig,6);assert.equal(r.fragen.filter(f=>epd(f.fen)==epd(f0)).length,2);
 const L=A.log,i=L.indexOf('Noch einmal die Fragen, die nicht gesessen haben.');assert.ok(i>0&&L.slice(0,i).some(t=>t.startsWith('choose:Weiter')));
 assert.ok(L.slice(0,i).some(t=>/ist ein Fehler/.test(t)));gesprochenOk(A.gesagt)});
test('VT.8 a Übergabe: „spielbar“ (geht auch) bucht nichts, „ungenau“ bucht die Frage als verfehlt',()=>{
 const K=kat(),st=Ln.neuerStand(),[f1,f2]=Vl.fragen(ENG);
 assert.equal(Vl.uebergabe(st,K,ENG,[{fragen:[{...f1,ist:'a3',ok:false,stufe:'spielbar'},{...f2,ist:'a3',ok:false,stufe:'ungenau'}]}],{jetzt:T0}),1);
 assert.ok(!st.karten[zid(f1)]);assert.equal(st.log.filter(e=>e.k=='a')[0].o,0)});

test('VT.8 g: Über den Fragen steht der Titel des Wegs, nicht die Überschrift des letzten Abschnitts; am Ende ist die Zeile leer',async()=>{
 const titel=Object.fromEntries(Vt.wege(ENG).map(w=>[w.id,w.t]));
 for(const weg of ['versuch','auskosten','fallen']){const zl=[];  // ausspielen: unten mit der Coach-Partie
  const A=attrappe({bei:(art,x,ctx)=>{if(art=='input')zl.push(ctx.zeile)}});await Vl.LAUF[weg](A.ctx,ENG,{...opt,rng:()=>0});
  assert.ok(zl.length>0,weg);assert.deepEqual([...new Set(zl)],[titel[weg]],weg+': '+zl.join(' | '));assert.equal(A.ctx.zeile,'',weg+': Zeile am Ende')}
 // Pflichtfall: die Frage nach Sc6 kommt nach dem Abschnitt „De7“ (letzte Antwort im Zuschauen)
 const P=bilder(Vl.folgeVersuch(ENG));assert.ok(P.some(b=>/De7/.test(b.k||'')),'Zuschauen hat einen Abschnitt De7');
 let bei6=null;const A=attrappe({bei:(art,x,ctx)=>{if(art=='input'&&bei6==null)bei6=ctx.zeile}});await Vl.versuch(A.ctx,ENG,opt);
 assert.equal(bei6,'Was Schwarz versuchen kann');assert.ok(A.log.includes('?Schwarz spielt: Sc6. Was jetzt?'))});

test('VT.8 c im Ablauf: nach der Frage „Hier weiter vertiefen“, Zweige auf dem Brett, Sätze mit Zug gesprochen, Schluss an Zug 10',async()=>{
 const P=JSON.parse(fs.readFileSync(new URL('../vorrat/london.json',import.meta.url))),T8=Vt.FEST.tiefer;
 const W=Vt.daten(ENG),nachSf3=new Chess(W.start);nachSf3.move('Nc6');nachSf3.move('Nf3');const L=Vt.ebene(P,nachSf3.fen(),'w');
 // tiefer entlang eines Wegs, der bis Zug 10 reicht (kein fester Weg: beim Kürzen des Pakets enden manche Zweige früher), sonst „Weiter“
 const weg=(fen,i=0)=>{if(i>20)return null;for(const z of Vt.ebene(P,fen,'w')?.zweige||[]){if(z.ende){if(z.ende=='zug')return[];continue}const y=weg(z.fen,i+1);if(y)return[epd(z.fen),...y]}return null};
 const WEG10=new Set([epd(nachSf3.fen()),...(weg(nachSf3.fen())||[])]);assert.ok(WEG10.size>1,'kein Weg bis Zug 10 im Vorrat');
 const A=attrappe({wahl:(l,c)=>l[0][0]==T8?(WEG10.has(epd(c.B.fen))?1:0):l.some(x=>x[0]=='Weiter')?0:undefined});
 const r=await Vl.versuch(A.ctx,ENG,{...opt,vorrat:P});assert.equal(r.gefragt,5,'die zweite Ebene stellt keine Fragen');assert.equal(r.richtig,5);
 const knopf=A.log.indexOf('choose:'+T8+'/Weiter/Zur Auswahl');assert.ok(knopf>A.log.indexOf('?Schwarz spielt: Sc6. Was jetzt?'),'Knopf nach der Frage');
 for(const z of L.zweige.slice(0,1))assert.ok(A.log.indexOf('brett:'+z.fen)>knopf,z.zug+' '+z.antwort+' auf dem Brett');
 assert.ok(A.log.includes(de('Deine Antwort: Bf4. '+L.zweige[0].grund)));assert.ok(A.log.includes(de(Vt.satzAnteil(L.zweige[0],'w'))));
 assert.ok(A.gesagt.includes(de('Deine Antwort: Bf4. '+L.zweige[0].grund))&&A.gesagt.includes(de(Vt.satzAnteil(L.zweige[0],'w'))),'Sätze mit Zug sprechen (ST.2)');
 assert.ok(A.gesagt.includes(Vt.FEST.tieferZug),'Schluss an Zug 10 gesagt');gesprochenOk(A.gesagt);
 // Nach dem Abstieg geht es zur nächsten Frage: Die übrigen Zweige der ersten Ebene (d6 Lg5 …) kommen nicht mehr
 const ende=A.log.indexOf(Vt.FEST.tieferZug),d6=A.log.indexOf('?Schwarz spielt: d6. Was jetzt?');assert.ok(ende<d6);
 assert.ok(!A.log.slice(ende,d6).includes('brett:'+L.zweige[1].fen),'kein Zurückspulen durch die Geschwister');
 // ohne Vorrat (oder Antwort, die der Vorrat nicht kennt): kein Knopf
 const O=attrappe();await Vl.versuch(O.ctx,ENG,{...opt,vorrat:null});assert.ok(!O.log.some(t=>t.includes(T8)));
 // vt-q1: Die Antwort auf Lc5 ist der Repertoirezug Sf3, den kennt der Vorrat: Auch dort gibt es „Hier weiter vertiefen“
 assert.ok(A.log.some((t,i)=>t.includes(T8)&&A.log.slice(0,i).reverse().find(x=>x.startsWith('?'))=='?Schwarz spielt: Lc5. Was jetzt?'),'Lc5 Sf3 kennt der Vorrat')});

test('vt-q1: Antwort ist der Repertoirezug; wer den stärkeren Zug spielt, hat recht und hört Satz mit Abstand und Grund',async()=>{
 const a=ENG.antworten.find(x=>x.zug=='Bc5');assert.equal(a.antwort,'Nf3');assert.equal(a.rep,1);assert.equal(a.staerker.zug,'Nc3');
 const f1=new Chess(Vt.start(ENG)).move('Bc5').after;
 const P=bilder(Vl.folgeVersuch(ENG));assert.ok(P.some(b=>b.text=='Noch etwas stärker: Sc3, um drei Zehntel Bauern.'));
 const A=attrappe({zug:(fen,soll)=>epd(fen)==epd(f1)?'Nc3':soll});const r=await Vl.versuch(A.ctx,ENG,opt);
 assert.equal(r.gefragt,5);assert.equal(r.richtig,5,'Sc3 zählt als richtig, keine Wiederholung');assert.equal(r.fragen.find(x=>x.ist=='Nc3').ok,true);
 assert.ok(A.log.includes('Richtig. Noch etwas stärker: Sc3, um drei Zehntel Bauern. Sc3 entwickelt eine Figur.'));gesprochenOk(A.gesagt)});

test('VT.8 d im Ablauf: nach „Vorteil auskosten“ die häufigen Fehler des Gegners auf dem Brett, Sätze mit Zug gesprochen, keine neuen Fragen',async()=>{
 const P=JSON.parse(fs.readFileSync(new URL('../vorrat/london.json',import.meta.url))),L=Vt.fehler(P,ENG),ein=de(Vt.FEST.fehlerEin.replace('{gegner}','Schwarz'));
 const A=attrappe();const r=await Vl.auskosten(A.ctx,ENG,{...opt,vorrat:P});assert.equal(r.gefragt,6,'die Fehler stellen keine Fragen');assert.equal(r.richtig,6);
 const i=A.log.indexOf(ein);assert.ok(i>A.log.findIndex(t=>t.startsWith('Am Ende')),'nach dem Ergebnis der besten Verteidigung');assert.ok(A.gesagt.includes(ein));
 for(const f of L){const t=de(Vt.satzFehler(f,'w')),j=A.log.indexOf(t);assert.ok(j>i,t);assert.ok(A.gesagt.includes(t),'gesprochen (ST.2): '+t);
  assert.ok(A.log.indexOf('brett:'+f.ende,j)>j,f.zug+': Folge bis zum Ende auf dem Brett');assert.ok(A.log.includes(de('Deine Antwort: '+f.folge[0]+'.'+(f.grund?' '+f.grund:''))))}
 assert.equal(A.log.filter(t=>t=='choose:Weiter/Zur Auswahl').length>=L.length+1,true);gesprochenOk(A.gesagt,L.map(f=>de(f.ergebnis.satz)));
 // Caro-Kann: Der Lernende ist Schwarz, die Fehler macht Weiß
 const C=JSON.parse(fs.readFileSync(new URL('../vorrat/caro.json',import.meta.url))),B=attrappe({E:CARO});await Vl.auskosten(B.ctx,CARO,{...opt,vorrat:C});
 assert.equal(Vt.fehler(C,CARO).length,0);const kein=de(Vt.FEST.fehlerKeine.replace('{gegner}','Weiß'));assert.ok(B.gesagt.includes(kein),'kein Fehler mit Gewinn: das sagt ein Satz');
 {const j=B.log.indexOf(kein),i=B.log.findLastIndex((t,k)=>k<j&&t.startsWith('Am Ende'));assert.ok(i>=0&&!B.log.slice(i,j).some(t=>t.startsWith('choose:')),'ohne Fehler kein „Weiter“ vor dem Satz')}
 assert.ok(!B.log.includes(de(Vt.FEST.fehlerEin.replace('{gegner}','Weiß'))));gesprochenOk(B.gesagt);
 // ohne Vorrat: wie bisher, das Ergebnis ist der letzte Satz
 const O=attrappe();await Vl.auskosten(O.ctx,ENG,{...opt,vorrat:null});assert.ok(!O.log.includes(ein));assert.ok(!O.log.some(t=>t.startsWith('Einen häufigen')));assert.ok(O.log.at(-1).startsWith('Am Ende'))});

// Ausspielen mit der Coach-Partie (ctx.coach, coachpartie-lauf.js coachLauf): Start an der Stellung des Eintrags, Werte der Vertiefung
// hinter denen der Quellen, deutsche Züge, Abweichungen als fragen (Buchung nur über uebergabe), „Zur Auswahl“ in jedem Zustand
import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {KNOPF as CK} from '../coachpartie-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const BAUM=(r=>({weiss:Bm.baum(r,'weiss'),schwarz:Bm.baum(r,'schwarz')}))(lies('repertoire.json')),MENSCH=lies('human.json');
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
// Zug des Repertoires, außerhalb des Baums der erste legale Zug (null hieße: die Eingabe bleibt offen)
const baumZug=fen=>{const k=Co.knoten(BAUM,fen);return k&&Co.eigenZug(k.B,k.n)?.m||new Chess(fen).moves()[0]};
function coachAttrappe(E,{zug=(fen)=>baumZug(fen),quellen={},wahl=null,bei=null}={}){const starts=[];
 const A=attrappe({E,bei,zug:(fen,soll)=>zug(fen,soll),wahl:(l,c)=>{const w=wahl?.(l,c);if(w!==undefined)return w;const x=l.find(y=>y[0]==CK.weiter);if(x)return x[1];if(l.some(y=>y[0]==CK.nochEine))return 0}});
 A.ctx.coach=s=>{starts.push(s);return Promise.resolve({baum:BAUM,mensch:MENSCH,rechne:nie,...quellen})};return{...A,starts}}
const copt={...opt,rng:()=>0,ende:8};

test('Ausspielen mit der Coach-Partie: Start am Eintrag, ohne Rechnung, deutsche Züge, Partie im Repertoire ohne fragen',async()=>{
 for(const E of [ENG,CARO]){const A=coachAttrappe(E);const r=await Vl.ausspielen(A.ctx,E,copt);
  assert.deepEqual(A.starts,[{farbe:E.seite=='w'?'weiss':'schwarz',pfad:Vt.spiele(E.zuege).zuege.map(m=>m.san)}]);
  assert.equal(r.weg,'ausspielen');assert.equal(r.raus,false);assert.equal(r.runden,1);assert.ok(r.gefragt>=3,E.zuege+': '+r.gefragt);assert.equal(r.richtig,r.gefragt);assert.deepEqual(r.fragen,[]);
  assert.ok(A.log.includes(Vt.FEST.ausspielen));assert.ok(A.log.some(t=>t.startsWith(Co.FEST.treu)),E.zuege+': Abschluss');
  assert.ok(!A.log.some(t=>typeof t=='string'&&/\b[NBRQK][a-h]?x?[a-h][1-8]/.test(t)),'englische Figuren: '+A.log.find(t=>/\b[NBRQK][a-h]?x?[a-h][1-8]/.test(t)));
  assert.equal(A.ctx.zeile,'')}
 // Englund: der erste eigene Zug ist Sf3 (deutsch gesprochen)
 const A=coachAttrappe(ENG);await Vl.ausspielen(A.ctx,ENG,copt);assert.ok(A.log.some(t=>typeof t=='string'&&/Sf3/.test(t)))});

test('Ausspielen mit der Coach-Partie: Vorrat-Werte zuerst, sonst die der Vertiefung; Abweichung kommt als Frage an uebergabe',async()=>{
 const W=Vt.daten(ENG),gefragt=[],wert=f=>{gefragt.push(f);return null};
 const nachSc6=new Chess(W.start);nachSc6.move('Nc6');
 const A=coachAttrappe(ENG,{quellen:{wert},zug:fen=>epd(fen)==epd(nachSc6.fen())?'a3':baumZug(fen)});const r=await Vl.ausspielen(A.ctx,ENG,copt);
 assert.ok(gefragt.length>0,'Werte der Quellen zuerst gefragt');
 const f=r.fragen.find(x=>epd(x.fen)==epd(nachSc6.fen()));assert.ok(f,'Abweichung a3 in fragen: '+JSON.stringify(r.fragen));
 assert.deepEqual({soll:f.soll,ist:f.ist,ok:f.ok},{soll:'Nf3',ist:'a3',ok:false});assert.ok(r.verfehlt.some(x=>x.ist=='a3'));assert.equal(r.richtig,r.gefragt-r.verfehlt.length);
 const K=kat(),st=Ln.neuerStand();assert.equal(Vl.uebergabe(st,K,ENG,[r],{jetzt:T0}),r.fragen.filter(x=>x.stufe!='spielbar').length);
 assert.ok(st.karten[Ln.zugId(f.fen,'Nf3')],'Karte der Abweichung gebucht')});

test('Ausspielen mit der Coach-Partie: „Zur Auswahl“ beim Zug und bei „Noch eine Runde“, danach kein Satz mehr',async()=>{
 // beim eigenen Zug: input hängt, bis „Zur Auswahl“ gedrückt wird
 let n=0,nach=null;const A=coachAttrappe(ENG,{zug:fen=>++n==2?null:baumZug(fen),bei:(art,x)=>{if(art=='input'&&n==1)setImmediate(()=>{nach=A.log.length;A.druck('Zur Auswahl')})}});
 const r=await Vl.ausspielen(A.ctx,ENG,copt);assert.equal(r.raus,true);assert.ok(nach!=null);
 assert.ok(!A.log.slice(nach).some(t=>typeof t=='string'&&!t.startsWith('brett:')),'nach dem Verlassen gesagt: '+A.log.slice(nach).join(' | '));
 assert.ok(!A.log.some(t=>t===Co.FEST.treu||String(t).startsWith(Co.FEST.treu)),'kein Abschluss nach dem Verlassen');assert.deepEqual(A.knoepfe(),[]);
 // bei „Noch eine Runde / Fertig“: Zur Auswahl steht daneben und beendet den Weg
 let zeile=null;const B=coachAttrappe(ENG,{wahl:l=>{if(l.some(y=>y[0]==CK.nochEine)){zeile=l.map(y=>y[0]);return l.find(y=>y[0]=='Zur Auswahl')[1]}}});
 const s=await Vl.ausspielen(B.ctx,ENG,copt);assert.deepEqual(zeile,[CK.nochEine,CK.fertig,'Zur Auswahl']);assert.equal(s.raus,true);
 // ohne Quellen (laden fehlgeschlagen) oder ohne ctx.coach: ein Satz, keine Frage, zurück zur Auswahl
 for(const coach of [()=>Promise.reject(new Error('offline')),()=>{throw new Error('kaputt')},undefined]){const C=attrappe();C.ctx.coach=coach;
  const c=await Vl.ausspielen(C.ctx,ENG,copt);assert.equal(c.gefragt,0);assert.deepEqual(c.fragen,[]);assert.equal(c.raus,false);
  assert.ok(C.log.includes(Vt.FEST.ausspielenFehlt));assert.ok(!C.log.includes(Vt.FEST.ausspielen));assert.ok(!C.log.some(t=>String(t).startsWith('?')),'keine Frage');assert.equal(C.ctx.zeile,'');gesprochenOk(C.gesagt)}});

test('Ausspielen mit der Coach-Partie: über dem Zug steht der Titel des Wegs, am Ende ist die Zeile leer',async()=>{
 const titel=Vt.wege(ENG).find(w=>w.id=='ausspielen').t,zl=[];const A=coachAttrappe(ENG,{bei:(art,x,ctx)=>{if(art=='input')zl.push(ctx.zeile)}});
 await Vl.ausspielen(A.ctx,ENG,copt);assert.ok(zl.length>0);assert.deepEqual([...new Set(zl)],[titel],zl.join(' | '));assert.equal(A.ctx.zeile,'')});

test('Ausspielen mit der Coach-Partie und dem echten London-Paket: gerechnet wird nur, was weder Vorrat noch Vertiefung kennen',async()=>{
 const V=Co.vorratQuellen([lies('vorrat/london.json')]),W=Vt.daten(ENG);let n=0;const gerechnet=[];const rechne=f=>{gerechnet.push(f);throw new Error('Rechnung')};
 for(const seed of [1,7,42,99])for(const ende of [8,null]){const A=coachAttrappe(ENG,{quellen:{...V,rechne}});let x=seed;
  const r=await Vl.ausspielen(A.ctx,ENG,{...opt,rng:()=>((x=(x*9301+49297)%233280)/233280),...(ende?{ende}:{})});assert.equal(r.raus,false);assert.ok(r.gefragt>=3);n+=r.gefragt}
 assert.ok(n>=24);for(const f of gerechnet)assert.ok(!V.wert(f)&&!W.wert(f),'gerechnet, obwohl bekannt: '+f);
 // die Stellungen des Eintrags selbst kommen ohne Rechnung aus
 assert.ok(gerechnet.every(f=>+f.split(' ')[5]>=5),gerechnet.join(' | '))});

// ST.2 Vertiefung: jede Meldung spricht ihre Sprechfassung, dieselbe höchstens einmal je Weg (wiederholt stumm, die Schrift bleibt), keine
// Zugnummer. Stumm bleibt sonst nur das Zeichen am Zug beim Zuschauen (folgen.js: „Lc3??“)
test('ST.2 Vertiefung: jede Meldung spricht, dieselbe Sprechfassung einmal je Weg, „Dein Zug?“ einmal, die Auswahl einmal',async()=>{
 const P=JSON.parse(fs.readFileSync(new URL('../vorrat/london.json',import.meta.url))),pruef=(S,weg)=>{const schon=new Set;
  for(const x of S){assert.doesNotMatch(x.v||'',/\(Zug \d+\)|^Zug \d+:/,x.t);const sf=sprechfassung(x.t);
   if(x.v==null){assert.ok(/^\S+[?!]+$/.test(x.t)||schon.has(sf),weg+' stumm ohne Grund: '+x.t);continue}
   assert.equal(x.v,sf,x.t);schon.add(x.v)}};
 // falsch an jeder Frage: Urteil, „Das erlaubt …“, „Gesucht war“, am Ende dieselben Fragen noch einmal (gesprochen nur beim ersten Mal)
 const F=attrappe({zug:'a3'});await Vl.versuch(F.ctx,ENG,opt);pruef(F.stimme,'versuch');
 const ur=F.stimme.filter(x=>x.art=='say'&&/ist (ein Fehler|ungenau)|geht auch/.test(x.t));assert.ok(ur.length);for(const t of new Set(ur.map(x=>x.t)))assert.ok(ur.find(x=>x.t==t).v,'Urteil gesprochen: '+t);
 assert.ok(F.stimme.some(x=>x.t.startsWith('Das erlaubt')&&x.v),'Folge gesprochen');
 const fr=F.stimme.filter(x=>x.t=='Schwarz spielt: Sc6. Was jetzt?');assert.equal(fr.length,2);assert.deepEqual(fr.map(x=>x.v),[fr[0].t,null]);
 // Vorteil auskosten mit den Fehlern des Gegners aus dem Vorrat: „Dein Zug?“ einmal, Fehler, Antwort und Ergebnis gesprochen
 const A=attrappe();await Vl.auskosten(A.ctx,ENG,{...opt,vorrat:P});pruef(A.stimme,'auskosten');
 const dz=A.stimme.filter(x=>x.t==Vt.FEST.deinZug);assert.ok(dz.length>1);assert.deepEqual(dz.map(x=>x.v),[Vt.FEST.deinZug,...dz.slice(1).map(()=>null)]);
 for(const f of Vt.fehler(P,ENG))for(const t of [de(Vt.satzFehler(f,'w')),de(f.ergebnis.satz)])assert.ok(A.stimme.some(x=>x.t==t&&x.v),t);
 // Auswahl: die Frage nach dem Weg spricht nur beim ersten Mal
 let n=0;const W=attrappe({wahl:l=>l.at(-1)[0]=='Zurück'?(n++<2?'auskosten':null):undefined});await Vl.mehrWissen(W.ctx,ENG,{...opt,vorrat:null});
 const w=W.stimme.filter(x=>x.t==de(Vt.FEST.wahl));assert.equal(w.length,3);assert.deepEqual(w.map(x=>x.v),[w[0].t,null,null])});
