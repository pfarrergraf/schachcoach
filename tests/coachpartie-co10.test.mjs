// CO.10: Platz für den Text. „Runde beenden“ liegt auf der Zurück-Taste (ctx.zurueck), die Angebote stehen seit DL.3 im Blatt „Coach fragen“ (ctx.fragen),
// die Wahl als Paar; im Satz steht der Zug nicht doppelt („Sf3 ist so gut wie …, Lf4. Sf3. Du entwickelst …“).
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import * as Wl from '../widerlegung.js';
import {coachLauf,KNOPF} from '../coachpartie-lauf.js';import {de} from '../explain.js';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};

test('CO.10 (e): der vorangestellte Zug eines Grundes fällt weg, wenn der Satz ihn schon nennt',()=>{
 const g=Wl.stillSatz(fen('d4 d5'),'Nf3');assert.match(g,/^Nf3\. /,'Grund aus stillSatz mit vorangestelltem Zug');
 const o={stufe:'gleich',quelle:'baum',zug:'Nf3',bester:'Bf4',gruende:[{text:g}],fertig:true};
 const s=Co.satz(o);assert.equal(s,'Nf3 ist so gut wie der Zug deines Repertoires, Bf4. '+g.slice(5));assert.equal(s.match(/Nf3/g).length,1,s);
 assert.equal(Co.satz({...o,stufe:'bester',zug:'Bf4',gruende:[{text:'Bf4. Du entwickelst den Läufer.'}]}),'Das ist der Zug deines Repertoires. Bf4. Du entwickelst den Läufer.','ohne Nennung bleibt der Zug stehen');
 assert.equal(Co.satz(o,new Set([g])),'Nf3 ist so gut wie der Zug deines Repertoires, Bf4.','bei Wiederholung nur der Kopf')});

test('CO.10 (a): mit ctx.zurueck kein Knopf „Runde beenden“; die Zurück-Taste beendet die Runde und wird danach freigegeben',async()=>{
 const A=[],Z=[],F=[];let halt=null;const Q=['d4',null];
 const ctx={B:{can:null,set(){},hint(){}},say(){},ask(){},bar(){},pause:async()=>{},alive:()=>true,de,
  acts:l=>A.push({k:l.filter(Boolean).map(x=>x[0]),art:l.art||''}),fragen:l=>F.push(l.map(x=>x[0])),zurueck:(f,t)=>{halt=f;Z.push(f?t:null)},
  input:()=>{const z=Q.shift();if(z===null){setTimeout(()=>halt(),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async(l,art)=>{const k=l.map(x=>x[0]);A.push({k,art,choose:1});return k.includes(KNOPF.fertig)?0:k.includes(KNOPF.weiter)?'weiter':l.at(-1)[1]}};
 await coachLauf(ctx,{system:'london'},{baum,rechne:nie},{rng:()=>0,ende:3});
 assert.ok(A.every(x=>!x.k.includes(KNOPF.beenden)),JSON.stringify(A));
 assert.ok(Z.includes(KNOPF.beenden),'Zurück-Taste heißt „Runde beenden“');assert.equal(Z.at(-1),null,'nach der Runde wieder frei');assert.equal(halt,null);
 assert.ok(A.every(x=>!x.k.includes(KNOPF.warum)),'DL.3: keine Angebote in der Zeile');assert.ok(F.some(l=>l.includes(KNOPF.warum)),JSON.stringify(F));
 assert.deepEqual(F.at(-1),[],'nach der Runde nichts mehr zu fragen');
 assert.ok(A.some(x=>x.choose&&x.k.includes(KNOPF.fertig)),'Abschluss erreicht')});

test('CO.10 (a): die Zurück-Taste beendet die Runde auch mitten in einer Erklärung (Warten hängt), dann Abschluss und Taste frei',async()=>{
 const A=[],Z=[],S=[];let halt=null,n=0,sk=0;const Q=['d4','Bf4','Nf3','e3'];
 const ctx={B:{can:null,set(){},hint(){}},say:t=>S.push(t),ask(){},bar(){},alive:()=>true,de,ueberspring:()=>sk++,
  pause:()=>{if(++n==3){setTimeout(()=>halt(),0);return new Promise(()=>{})}return Promise.resolve()},
  acts:l=>A.push(l.filter(Boolean).map(x=>x[0])),zurueck:(f,t)=>{halt=f;Z.push(f?t:null)},
  input:()=>{const z=Q.shift();return z?Promise.resolve({m:{san:z}}):new Promise(()=>{})},
  choose:async l=>{const k=l.map(x=>x[0]);A.push(k);return k.includes(KNOPF.fertig)?0:k.includes(KNOPF.weiter)?'weiter':l.at(-1)[1]}};
 const e=await coachLauf(ctx,{system:'london'},{baum,rechne:nie},{rng:()=>0,ende:3});
 assert.equal(e.runden,1);assert.ok(S.includes(Co.FEST.endeWunsch),S.join('\n'));assert.equal(sk,1,'Erklärung abgekürzt');
 assert.deepEqual(Z,[KNOPF.beenden,null]);assert.equal(halt,null);assert.ok(A.every(k=>!k.includes(KNOPF.beenden)))});
