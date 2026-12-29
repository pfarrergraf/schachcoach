// ZG.5: Warum-Fragen im Kofferpacken stehen in der Stellung, nach der sie fragen (kette.js frageStellung), nicht am Ende des Blocks.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {de} from '../explain.js';import {LESSONS,PATH} from '../lessons.js';
import * as Ln from '../lernen.js';import * as K from '../kette.js';
const idx=K.index(JSON.parse(fs.readFileSync(new URL('../linien.json',import.meta.url))));

test('frageStellung: genannter Zug mit Nummer – Stellung davor, sonst nach dem eigenen Zug',()=>{
 const a=K.auf(idx,'london-h'),q=K.frageStellung(a,5,'Warum spielst du 5.Sbd2 und nicht 5.Sc3?',de);
 assert.equal(q.ply,8);assert.equal(a.zuege[8],'Nbd2');assert.equal(q.fen,a.fen[8]);assert.equal(q.letzter,a.zuege[7]);
 const o=K.frageStellung(a,5,'Was bereitet dieser Zug vor?',de),p=K.eigenPly(a,5);
 assert.equal(o.ply,p+1);assert.equal(o.letzter,a.zuege[p]);
 // Zug mit Nummer, der nicht in der Linie steht: Stellung nach Zug n
 assert.equal(K.frageStellung(a,5,'Warum nicht 5.Sc3?',de).ply,p+1);
 assert.equal(K.frageStellung(a,999,'x',de),null)});

test('frageStellung über alle Linien: letzter Zug führt zur Stellung, genannter Zug ist dort spielbar',()=>{let n=0;
 for(const S of idx.daten.systeme)for(const L of S.linien){const a=K.auf(idx,L.id);for(const [z,f] of Object.entries(L.f||{})){const q=K.frageStellung(a,z,f.q,de);if(!q)continue;n++;
  assert.ok(q.ply>0&&q.ply<=K.eigenPly(a,+z)+1,L.id+' '+z);
  const c=new Chess(a.fen[q.ply-1]);assert.ok(c.move(q.letzter),L.id+' '+z);assert.equal(c.fen().split(' ').slice(0,4).join(' '),q.fen.split(' ').slice(0,4).join(' '))}}
 assert.ok(n>300)});

test('kettenLauf: Brett zeigt bei der Warum-Frage deren Stellung, danach wieder das Ende des Blocks',async()=>{
 const id='london-h',a=K.auf(idx,id),st=Ln.neuerStand(),k=Ln.katalog({lessons:LESSONS,pfad:PATH});K.registriere(k,idx,{systeme:['london']});
 const soll=new Set(Object.entries(a.L.f||{}).map(([z,f])=>K.frageStellung(a,z,f.q,de)?.fen).filter(Boolean));
 let cur=null,last=null,frage=null;const bei=[],danach=[],talk={innerHTML:'',querySelectorAll:()=>[]};
 const B={set:(fen,o={})=>{cur=fen;last=o.last||null;if(frage){danach.push(fen);frage=null}},hint(){},can:null};
 const ctx={B,say:()=>{},ask:()=>{},acts:()=>{},pause:async()=>{},alive:()=>{},bar:()=>{},line:()=>{},de,talk,stand:st,kat:k,idx,save:()=>{},
  choose:async l=>{if(l[0][0]=='Ich habe sie')return 1;if(l[0][0]=='Weiter'){frage=true;return 1}if(l.some(x=>x[0]=='Prüfung'))return l[0][1];
   if(typeof l[0][1]=='number'&&l.length>=3&&!l.some(x=>/Züge/.test(x[0]))){bei.push({fen:cur,last});return 0}return l[0][1]},
  input:async()=>{const i=a.fen.findIndex(f=>f==cur);return{m:{san:a.zuege[i]}}}};
 await K.kettenLauf(ctx,id,{block:8});
 assert.ok(bei.length>=2,'Warum-Fragen gestellt');
 for(const b of bei){assert.ok(soll.has(b.fen),'Stellung der Frage');const i=a.fen.indexOf(b.fen);assert.equal(b.last?.san,a.zuege[i-1])}
 for(const f of danach)assert.ok(a.fen.includes(f))});
