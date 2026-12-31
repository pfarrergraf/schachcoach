// GE.1: Kapitel als Lernweg – Einführung aus dem Meisterkurs (Grenze als Daten), Abfragen, selbst üben, Vertiefen; gesehen nur aus dem Kursstand
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Kp from '../kapitel.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';import * as Ln from '../lernen.js';
import {KAPITEL as G} from '../kapitel/goering.js';import {KAPITEL as V} from '../kapitel/vorstoss.js';
const kurs=JSON.parse(fs.readFileSync(new URL('../kurse/e-goering.json',import.meta.url))),E=Kp.einfuehrung(G,kurs,Ku),tag=Ln.tag(Date.UTC(2026,11,31,12));
const w=()=>new Promise(r=>setImmediate(r)),mit=bis=>({ku:{'e-goering':{bis,r:{}}}});

test('Einführung: Grenze als Daten, nur Kapitel ohne tiefer, fünf bis acht Minuten, der Rest ist Vertiefen',()=>{
 assert.equal(G.einfuehrung,'e-goering');assert.ok(E,'Einführung aus dem Kurs');
 const kap=Ku.kapitel(kurs),g=kap.find(t=>t.k==G.einfuehrungBis);assert.ok(g&&!g.tiefer,'Grenze ist ein Kurskapitel ohne tiefer');
 assert.ok(E.teile.every(t=>!t.tiefer)&&E.teile.length>=5,'nur Kapitel ohne tiefer');assert.deepEqual(E.teile.slice(0,2).map(t=>t.k),['Matt in neun Zügen','Ein Bauer für die Zeit'],'beginnt mit der Idee');
 assert.ok(E.teile.filter(t=>/^Muster/.test(t.k)).length>=3,'die Muster stehen in der Einführung');
 assert.ok(E.min>=5&&E.min<=8,`Dauer ${E.min} Minuten`);assert.equal(E.bis,E.teile.at(-1).bis);
 assert.deepEqual([...E.teile,...E.vertiefen].map(t=>t.nr).sort((a,b)=>a-b),kap.map(t=>t.nr),'jedes Kurskapitel steht genau einmal');
 assert.ok(E.vertiefen.some(t=>t.tiefer&&t.nr<E.bis),'die Vertiefung innerhalb der Einführung steht unter Vertiefen');
 assert.equal(E.film.teile.length,kap.indexOf(g)+1,'Film endet an der Grenze');
 assert.throws(()=>Kp.einfuehrung({...G,einfuehrungBis:'Gibt es nicht'},kurs,Ku));assert.throws(()=>Kp.einfuehrung({...G,einfuehrungBis:kap.find(t=>t.tiefer).k},kurs,Ku));
 assert.equal(Kp.einfuehrung(V,kurs,Ku),null,'Kapitel ohne Einführung')});

test('Großer Knopf: erst die Einführung, weiter am Anfang des nächsten ungesehenen Kapitels, danach der nächste Schritt',()=>{const st={f:{},s:{}};
 let L=Kp.lernweg(G,st,tag,{},E);assert.deepEqual(L.naechstes,{art:'einf',ab:1});assert.equal(L.einf.gesehen,false);assert.equal(L.einf.begonnen,false);
 const m5=E.teile.find(t=>t.k.startsWith('Muster zwei'));L=Kp.lernweg(G,st,tag,mit(m5.nr+2),E);assert.deepEqual(L.naechstes,{art:'einf',ab:m5.nr},'mitten im Kapitel: an seinen Anfang');assert.ok(L.einf.begonnen);
 const t2=E.teile[1],t3=E.teile[2];L=Kp.lernweg(G,st,tag,mit(t2.bis),E);assert.equal(L.naechstes.ab,t3.nr,'die übersprungene Vertiefung zählt nicht');
 L=Kp.lernweg(G,st,tag,mit(E.bis-1),E);assert.equal(L.einf.gesehen,false,'ein Schritt fehlt noch');
 L=Kp.lernweg(G,st,tag,mit(E.bis),E);assert.equal(L.einf.gesehen,true);assert.deepEqual(L.naechstes,Kp.naechstes(G,st,tag));
 assert.deepEqual(Kp.lernweg(G,st,tag,{},null).naechstes,Kp.naechstes(G,st,tag),'ohne Einführung wie bisher');
 const S=Kp.alleSchritte(G);assert.equal(L.abfragen.length+L.ueben.length,S.length);assert.ok(L.abfragen.every(s=>Kp.ABFRAGE.has(s.art))&&L.ueben.every(s=>!Kp.ABFRAGE.has(s.art)));
 assert.ok(L.ueben.some(s=>s.art=='spiel')&&L.abfragen.some(s=>s.art=='blick'))});

test('Vertiefen: gesehen nur, was im Fluss gesehen wurde; die übersprungene Vertiefung nur nach Ja',()=>{const st={f:{},s:{}},t3=E.vertiefen.find(t=>t.nr<E.bis),nach=E.vertiefen.find(t=>t.nr>E.bis);
 let V=Kp.lernweg(G,st,tag,mit(E.bis),E).einf.vertiefen;assert.equal(V.find(t=>t.nr==t3.nr).gesehen,false);assert.equal(V.find(t=>t.nr==nach.nr).gesehen,false);
 V=Kp.lernweg(G,st,tag,{ku:{'e-goering':{bis:nach.bis,r:{},tiefer:{[t3.nr]:true}}}},E).einf.vertiefen;assert.equal(V.find(t=>t.nr==t3.nr).gesehen,true);assert.equal(V.find(t=>t.nr==nach.nr).gesehen,true);
 V=Kp.lernweg(G,st,tag,{ku:{'e-goering':{bis:nach.bis,r:{},tiefer:false}}},E).einf.vertiefen;assert.equal(V.find(t=>t.nr==t3.nr).gesehen,false,'alte Form Nein')});

// Wie kapEinf in app.js: Film bis zur Grenze, tiefer immer übersprungen (ohne die Wahl zu schreiben), gebucht im Kursstand
async function film(R,ab=1){const P=Ku.bilder(E.film),Q=new Map(P.filter(b=>b.frage).map(b=>[b.fen,b.frage.m.replace(/[!?]+$/,'')])),gesagt=[],zeilen=new Set;let fen=null;
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say:t=>gesagt.push(t),acts(){},bar(){},line:k=>zeilen.add(k),tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const m=Q.get(fen);return m?Promise.resolve({m:new Chess(fen).move(m)}):new Promise(()=>{})},stelle:nr=>Ln.kursGesehen(R,E.kurs,nr),tiefer:(nr,v)=>v===undefined?false:undefined};
 const r=await spiele(ctx,E.film,{ab,warte:w});return{r,gesagt,zeilen}}

test('Film der Einführung: endet an der Grenze, überspringt die Vertiefung ohne Frage, danach ist sie gesehen',async()=>{const R=Ln.neuerStand();
 const{r,gesagt,zeilen}=await film(R);assert.equal(r.fertig,true);assert.equal(R.ku[E.kurs].bis,E.bis);assert.equal(R.ku[E.kurs].tiefer,undefined,'keine Wahl geschrieben');
 assert.ok(!gesagt.some(t=>/Vertiefung/.test(t)),'keine Frage nach der Vertiefung');assert.ok(!E.vertiefen.some(t=>zeilen.has(t.k)),'kein Kapitel aus Vertiefen gezeigt');
 assert.ok(E.teile.every(t=>zeilen.has(t.k)),'jedes Kapitel der Einführung gezeigt');assert.equal(Kp.einfGesehen(R,E),true)});

test('Film weiter ab dem nächsten Kapitel: zählt ab dort im Fluss bis zur Grenze',async()=>{const R=Ln.neuerStand();R.ku={[E.kurs]:{bis:E.teile[1].bis,r:{}}};
 const L=Kp.lernweg(G,{f:{},s:{}},tag,R,E);await film(R,L.naechstes.ab);assert.equal(R.ku[E.kurs].bis,E.bis);assert.equal(Kp.lernweg(G,{f:{},s:{}},tag,R,E).einf.gesehen,true)});
