// co-q4 (Antwort 29.12.), DL.3: nach jedem Zug, der steht, geht es ohne Klick weiter, sobald der Satz gesprochen bzw. vorgeführt ist (pause
// mit der Lesezeit); ein Tipp aufs Brett oder „Weiterspielen“ kürzt ab. Die Fragen stehen bis zum nächsten eigenen Zug für den letzten
// eigenen Zug im Blatt „Coach fragen“ (ctx.fragen) und halten beim Antippen den Ablauf an. Werte aus vorrat/london.json.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import * as Vo from '../vorrat.js';
import {coachLauf,KNOPF} from '../coachpartie-lauf.js';import {de} from '../explain.js';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),mensch=lade('human.json'),L=lade('vorrat/london.json');
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const q={baum,mensch,...Co.vorratQuellen([L]),rechne:nie};
const rep=f=>Vo.folgezug(L,f).m;
const OFFEN=[KNOPF.warum,KNOPF.andere,KNOPF.wenn,KNOPF.selbst];

// Schein: zuege = SAN | Funktion (fen) -> SAN | null (Runde beenden) | {angebot: Beschriftung} (tippt das Angebot neben dem Zug an);
// knoepfe für choose der Reihe nach (fehlt der Knopf in einer Zeile mit „Weiter“: „Weiter“); beiPause(ms, ctx) für Antippen während einer Pause;
// tippe(k): eine Frage aus dem Blatt (fr, ctx.fragen)
function schein(zuege,knoepfe=[],beiPause=()=>{}){const log=[],Q=[...zuege],K=[...knoepfe];let jetzt=[],fr=[],brett=null;
 const ctx={log,el:new EventTarget(),uebersprungen:0,talk:{innerHTML:''},
  B:{can:null,get el(){return ctx.el},set(f,o={}){brett=f;log.push({art:'set',fen:f,last:o.last?.san??null})},hint(){}},
  say:t=>log.push({art:'say',t}),ask:()=>{},bar:()=>{},alive:()=>true,de,ueberspring:()=>{ctx.uebersprungen++},
  pause:ms=>{log.push({art:'pause',ms});return beiPause(ms,ctx)||Promise.resolve()},
  acts:l=>{jetzt=l;log.push({art:'acts',k:l.map(y=>y[0])})},fragen:l=>{fr=l;log.push({art:'fragen',k:l.map(y=>y[0])})},
  tippe:k=>{const x=fr.find(y=>y[0]==k);if(!x)throw new Error(`„${k}“ fehlt: `+fr.map(y=>y[0]));log.push({art:'tipp',k});x[1]()},
  input:side=>{let z=Q.shift();if(z===undefined)throw new Error('kein Zug mehr');if(typeof z=='function')z=z(brett);log.push({art:'input',side,z,brett});
   if(z===null){setTimeout(()=>jetzt.at(-1)[1](),0);return new Promise(()=>{})}
   if(z.angebot){setTimeout(()=>ctx.tippe(z.angebot),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async l=>{log.push({art:'zeile',k:l.map(y=>y[0])});const k=K[0];const x=l.find(y=>y[0]==k);
   if(x){K.shift();log.push({art:'choose',k});return x[1]}if(l.some(y=>y[0]==KNOPF.weiter))return'weiter';throw new Error('kein Knopf: '+l.map(y=>y[0]))}};
 return ctx}
const zeilen=ctx=>ctx.log.filter(x=>x.art=='zeile').map(x=>x.k);

test('lesezeit: 62 ms je Zeichen, mindestens 1,8 s, leere Sätze zählen nicht',()=>{
 assert.equal(Co.lesezeit([]),1800);assert.equal(Co.lesezeit(['kurz',null]),1800);
 const t='x'.repeat(50);assert.equal(Co.lesezeit([t,t]),100*62)});

test('bester Zug: kein „Weiter“, die Fragen stehen im Blatt, es geht nach der Lesezeit von selbst weiter',async()=>{
 const ctx=schein([rep,rep,null],[KNOPF.fertig]);
 const e=await coachLauf(ctx,{system:'london',pfad:['d4','e5']},q,{rng:()=>0,ende:3});
 assert.equal(e.abschluss.zuege,2);
 // keine Zeile mit „Weiter“ im ganzen Lauf, nur der Abschluss (Noch eine Runde, Fertig)
 assert.deepEqual(zeilen(ctx),[[KNOPF.nochEine,KNOPF.fertig]]);
 // nach dxe5 die Fragen im Blatt und die Pause mit der Lesezeit des Satzes
 const L_=ctx.log,i=L_.findIndex(x=>x.art=='fragen'&&x.k.length);assert.ok(i>0);
 assert.deepEqual(L_[i].k,OFFEN);const p=L_.slice(i).find(x=>x.art=='pause');assert.ok(p.ms>=Co.K.LESE_MIN,String(p.ms));
 const satz=L_.slice(0,i).filter(x=>x.art=='say').at(-1).t;assert.equal(p.ms,Co.lesezeit([satz]));
 // vor dem ersten Zug steht der Knopf gesperrt (leere Liste); neben dem Zug nur Tipp und „Runde beenden“, nie die Fragen
 assert.deepEqual(L_.find(x=>x.art=='fragen').k,[],'vor dem ersten Zug nichts zu fragen');
 assert.ok(L_.filter(x=>x.art=='acts').every(x=>!x.k.includes(KNOPF.warum)),'keine Fragen in der Zeile');
 // die Fragen gelten bis zum nächsten eigenen Zug (dazwischen keine neue Liste), danach die des neuen Zugs; am Ende leer
 const I=L_.findIndex((x,j)=>j>i&&x.art=='input');assert.ok(!L_.slice(i+1,I).some(x=>x.art=='fragen'));
 assert.deepEqual(L_.filter(x=>x.art=='fragen').at(-1).k,[])});

test('Angebot während des Gegnerzugs angetippt: hält an, vertieft dxe5 und kehrt zum Brett nach dem Gegnerzug zurück',async()=>{
 let einmal=false;
 const ctx=schein([rep,rep,null],[KNOPF.stelle,KNOPF.fertig],(ms,c)=>{if(ms==520&&!einmal){einmal=true;c.tippe(KNOPF.warum)}});
 const e=await coachLauf(ctx,{system:'london',pfad:['d4','e5']},q,{rng:()=>0,ende:3});
 const L_=ctx.log,t=L_.findIndex(x=>x.art=='tipp'),w=L_.findIndex(x=>x.art=='choose'&&x.k==KNOPF.stelle);
 assert.ok(t>0&&w>t);
 // „Warum?“ zu dxe5: die Folge ab der Stelle vor dxe5
 const S=L_.slice(t,w).filter(x=>x.art=='say').map(x=>x.t);assert.ok(S.some(x=>x.startsWith('So geht es nach')&&x.includes('dxe5')),S.join('\n'));
 // angetippt in der Pause vor dem Gegnerzug: der kommt noch aufs Brett, dann hält der Ablauf an; danach wieder genau dieses Brett,
 // dann erst der eigene Zug
 const gegner=L_.slice(t).find(x=>x.art=='set');assert.notEqual(gegner.last,'dxe5');
 assert.ok(!L_.slice(w).some(x=>x.art=='zeile'&&x.k.includes(KNOPF.weiter)),'DL.3: nach der Antwort kein „Weiter“');
 const heim=L_.slice(w).find(x=>x.art=='set'),zug=L_.slice(w).find(x=>x.art=='input');
 assert.deepEqual([heim.fen,heim.last],[gegner.fen,gegner.last]);assert.equal(zug.brett,gegner.fen);
 assert.equal(e.abschluss.zuege,2,'das Angebot ändert den Lauf nicht')});

test('Angebot neben dem nächsten Zug: hält an, kehrt zum Brett von jetzt zurück, der Zug bleibt offen',async()=>{
 const ctx=schein([rep,{angebot:KNOPF.wenn},null,rep,null],[KNOPF.fertig]);
 const e=await coachLauf(ctx,{system:'london',pfad:['d4','e5']},q,{rng:()=>0,ende:3});
 const I=ctx.log.filter(x=>x.art=='input');
 // 1. dxe5, 2. Angebot „Was wäre, wenn …“ (sein eigener Zug: null = Zurück zur Stelle), 3. derselbe Zug von derselben Stellung
 assert.equal(I[1].brett,I[3].brett);assert.equal(I[2].brett,fen('d4 e5'),'„Was wäre, wenn …“ ab der Stelle vor dxe5');
 assert.equal(e.abschluss.zuege,2);assert.deepEqual(e.abschluss.abweichungen,[]);
 // nach dem nächsten eigenen Zug sind die Fragen zu dxe5 weg
 assert.deepEqual(ctx.log.slice(ctx.log.indexOf(I[3])).find(x=>x.art=='fragen').k,[])});

test('Tipp aufs Brett während der Lesezeit: kürzt ab (wie „Überspringen“), es geht weiter',async()=>{
 let n=0;
 const ctx=schein([rep,rep,null],[KNOPF.fertig],(ms,c)=>{if(ms>=Co.K.LESE_MIN&&!n++){setTimeout(()=>c.el.dispatchEvent(new Event('pointerdown')),0);return new Promise(()=>{})}});
 const e=await coachLauf(ctx,{system:'london',pfad:['d4','e5']},q,{rng:()=>0,ende:3});
 assert.equal(ctx.uebersprungen,1);assert.equal(e.abschluss.zuege,2);
 // nach dem Abkürzen hört das Brett nicht mehr hin
 ctx.el.dispatchEvent(new Event('pointerdown'));assert.equal(ctx.uebersprungen,1)});

test('spielbar: die Wahl, danach kein „Weiter“, die Fragen im Blatt (1.d4 d5 2.c4, 20 Hundertstel hinter Lf4)',async()=>{
 const F=fen('d4 d5'),uci=z=>{const c=new Chess(F),m=c.move(z);return m.from+m.to};
 const W={[Co.epd(F)]:[{cp:40,pv:[uci('Bf4')]},{cp:20,pv:[uci('c4')]},{cp:0,pv:[uci('Nc3')]}]};
 const q2={baum,wert:p=>W[Co.epd(p)]??null,rechne:nie};assert.equal((await Co.urteilKurz(F,'c4',{...q2,system:'london'})).stufe,'spielbar');
 const ctx=schein(['c4',null],[Co.WAHL.meine,KNOPF.fertig]);
 await coachLauf(ctx,{system:'london',pfad:['d4','d5']},q2,{rng:()=>0,ende:3});
 const Z=zeilen(ctx);assert.deepEqual(Z,[[Co.WAHL.meine,Co.WAHL.haupt],[KNOPF.nochEine,KNOPF.fertig]]);
 assert.ok(ctx.log.some(x=>x.art=='fragen'&&x.k.includes(KNOPF.wenn)))});
