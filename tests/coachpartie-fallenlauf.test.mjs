// CO.3 Teil 2: Fallen-Runde auf dem Bildschirm (coachpartie-lauf.js fallenLauf) mit Schein-Kontext wie tests/coachpartie-lauf.test.mjs.
// Englund-Gambit, drei Varianten (Läufer, Springer, Dame nach der Abzweigung …Dxb2 Sc3). Keine Rechnung außer den Werten von Hand für 6.Lc3.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {fallenLauf,KNOPF} from '../coachpartie-lauf.js';
import {de} from '../explain.js';import {LESSONS} from '../lessons.js';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),mensch=lade('human.json');
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const uci=(f,z)=>{const c=new Chess(f);return z.split(' ').map(s=>{const m=c.move(s);return m.from+m.to+(m.promotion||'')})};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const VOR_LC3='d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2',fv=fen(VOR_LC3),fn=fen(VOR_LC3+' Bc3');
const WH={[epd(fv)]:[{cp:250,pv:uci(fv,'Nc3 Bb4 Rb1')},{cp:120,pv:uci(fv,'e3 Bb4')},{cp:90,pv:uci(fv,'Nd4 Nxd4')}],
 [epd(fn)]:[{cp:600,pv:uci(fn,'Bb4 Qd2 Bxc3 Qxc3 Qc1#')}]};
const q={baum,mensch,wert:f=>WH[epd(f)]??null,rechne:nie};
const englund=Co.falleAusLektion(LESSONS.find(l=>l.id=='englund')),V=Co.varianten(englund,{baum,mensch});
const eigene=v=>v.linie.filter((_,i)=>i%2==0); // Englund: du spielst Weiß

function schein(zuege,knoepfe){const log=[],Q=[...zuege],K=[...knoepfe];let jetzt=[];
 const ctx={log,gewaehlt:[],talk:{innerHTML:''},
  B:{can:null,set(f,o={}){log.push({art:'set',fen:f,last:o.last?.san??null})}},
  say:(t,c='',v=t)=>{log.push({art:'say',t,c,v})},ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,acts:l=>{jetzt=l},
  input:side=>{const z=Q.shift();if(z===undefined)throw new Error('kein Zug mehr');log.push({art:'input',side,z});
   if(z===null){setTimeout(()=>jetzt.find(x=>x[0]==KNOPF.beenden)[1](),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async l=>{if(l.some(y=>y[0]==KNOPF.wenn)&&!l.some(y=>y[0]==K[0]))return'weiter';const k=K.shift();if(k===undefined)throw new Error('kein Knopf mehr: '+l.map(x=>x[0]).join(', '));
   const x=l.find(y=>y[0]==k);if(!x)throw new Error(`Knopf „${k}“ fehlt: `+l.map(y=>y[0]).join(', '));ctx.gewaehlt.push(l.map(y=>y[0]));log.push({art:'choose',k,talk:ctx.talk.innerHTML});return x[1]}};
 return ctx}
const gesagt=ctx=>ctx.log.filter(x=>x.art=='say').map(x=>x.t);
const N=Co.KNOPF_FALLE.naechste,W=Co.KNOPF_FALLE.nochmal;

test('CO.7-Fall: alle drei Varianten nacheinander bestanden, nach jeder „Nächste Variante?“, nach der letzten nur noch Fertig oder noch einmal',async()=>{
 assert.deepEqual(V.map(v=>v.zug),['Bb4','Nb4','Qa3']);
 const ctx=schein(V.flatMap(eigene),[N,N,KNOPF.fertig]),e=await fallenLauf(ctx,englund,q,{rng:()=>0});
 assert.equal(e.varianten,3);assert.deepEqual(e.bestanden,[true,true,true]);assert.equal(e.alle.length,3);
 assert.deepEqual(ctx.gewaehlt,[[N,W,KNOPF.fertig],[N,W,KNOPF.fertig],[W,KNOPF.fertig]]);
 const S=gesagt(ctx);assert.equal(S.filter(t=>t==Co.FEST.naechste).length,2);assert.equal(S.filter(t=>t==Co.FEST.bestanden).length,3);
 assert.equal(S.at(-1),Co.FEST.bestanden);
 // die Varianten auf dem Brett: der Coach stellt die Falle mit …Dxb2, dann jeweils die andere Antwort
 for(const v of V)assert.ok(ctx.log.some(x=>x.art=='set'&&x.fen==fen(v.linie.slice(0,12).join(' '))&&x.last==v.zug),v.zug);
 assert.ok(ctx.log.filter(x=>x.art=='choose').every((x,i)=>x.talk.includes(`Variante ${i+1} von 3`)&&x.talk.includes(englund.titel)));
 // feste Sätze mit Stimme
 assert.equal(ctx.log.find(x=>x.art=='say'&&x.t==Co.FEST.naechste).v,Co.FEST.naechste)});

test('Nicht bestanden: „Diese Variante noch einmal“ zuerst, dieselbe Variante kommt wieder; einmal bestanden bleibt bestanden',async()=>{
 // 6.Lc3?? zweimal: beim ersten Mal die Folge aus den vorgerechneten Werten (keine Rechnung), „Zurücknehmen“; dann zeigt der Coach Sc3
 const z=eigene(V[0]),i=z.indexOf('Nc3'),fehl=[...z.slice(0,i),'Bc3','Bc3',...z.slice(i+1)];
 const ctx=schein([...fehl,...z],[KNOPF.zurueck,W,KNOPF.fertig]);   // DL.3: nach dem Zeigen kein „Weiter“
 const e=await fallenLauf(ctx,englund,q,{rng:()=>0});
 const S=gesagt(ctx);assert.ok(S.includes(Co.FEST.nichtBestanden),S.join('\n'));
 assert.deepEqual(ctx.gewaehlt.slice(-2),[[W,N,KNOPF.fertig],[N,W,KNOPF.fertig]]);
 assert.deepEqual(e.alle.map(a=>a.bestanden),[false,true]);assert.deepEqual(e.bestanden,[true,null,null]);
 assert.ok(S.includes('Hier spielst du Sc3.'),'der Coach zeigt den Zug nach dem zweiten Versuch')});

test('Wahl neben der Linie: Knöpfe „In meiner Variante weiter“ / „Zurück zur Falle“; zurück spielt die Falle weiter, Abbruch endet',async()=>{
 const z=eigene(V[0]);
 // 4.Sc3 ist so gut wie 4.Lf4: zurück zur Falle, der Coach spielt 4.Lf4 und …Db4+ weiter
 let ctx=schein(['d4','dxe5','Nf3','Nc3',...z.slice(4)],[Co.WAHL.falle,KNOPF.fertig]);let e=await fallenLauf(ctx,englund,q,{rng:()=>0,varianten:[V[0]]});
 assert.deepEqual(ctx.gewaehlt[0],[Co.WAHL.meine,Co.WAHL.falle]);assert.deepEqual(e.bestanden,[true]);
 assert.deepEqual(ctx.gewaehlt[1],[W,KNOPF.fertig],'eine Variante: kein „Nächste Variante“');
 // in meiner Variante weiter, dann „Runde beenden“: ausgewichen, wieder zuerst „noch einmal“
 ctx=schein(['d4','dxe5','Nf3','Nc3',null],[Co.WAHL.meine,KNOPF.fertig]);e=await fallenLauf(ctx,englund,q,{rng:()=>0});
 assert.deepEqual(e.bestanden,[null,null,null]);assert.equal(gesagt(ctx).at(-1),Co.FEST.umgangen);assert.deepEqual(ctx.gewaehlt[1],[W,N,KNOPF.fertig])});
