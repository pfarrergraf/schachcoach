// CO.2 Teil 3: Ablauf der Coach-Partie auf dem Bildschirm (coachpartie-lauf.js) mit einem Schein-Kontext: Brett, say, choose und
// input schreiben in ein Protokoll; Züge und Knöpfe kommen aus Warteschlangen. Keine Rechnung im Browser: Werte wie in den Runde-Tests.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {coachLauf,deText,KNOPF} from '../coachpartie-lauf.js';
import {de} from '../explain.js';import {WERTE} from './coachpartie-faelle.mjs';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),mensch=lade('human.json');
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const uci=(f,san)=>{const m=new Chess(f).move(san);return m.from+m.to+(m.promotion||'')};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const rechne=(f,{alle=false}={})=>{const r=WERTE[epd(f)+'|'+(alle?'a':'')];if(!r)throw new Error('Wert fehlt: '+f);return r};
const zufall=(n=1)=>()=>((n=(n*9301+49297)%233280)/233280);

// Schein-Kontext. zuege: SAN oder null (= „Runde beenden“); knoepfe: Beschriftungen, die der Reihe nach gedrückt werden
function schein(zuege,knoepfe,extra={}){const log=[],Q=[...zuege],K=[...knoepfe];let knoepfeJetzt=[];
 const ctx={log,gewaehlt:[],
  B:{can:null,set(f,o={}){log.push({art:'set',fen:f,side:o.side,last:o.last?.san??null})},hint(){}},
  say:(t,c='',v=t)=>{log.push({art:'say',t,c,v})},ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,
  acts:l=>{knoepfeJetzt=l},
  input:side=>{const z=Q.shift();if(z===undefined)throw new Error('kein Zug mehr in der Warteschlange');log.push({art:'input',side,z});
   if(z===null){const b=knoepfeJetzt.find(x=>x[0]==KNOPF.beenden);setTimeout(()=>b[1](),0);return new Promise(()=>{})}
   return Promise.resolve({m:{san:z}})},
  choose:async l=>{if(l.some(y=>y[0]==KNOPF.wenn)&&!l.some(y=>y[0]==K[0]))return'weiter';const k=K.shift();if(k===undefined)throw new Error('kein Knopf mehr: '+l.map(x=>x[0]).join(', '));
   const x=l.find(y=>y[0]==k);if(!x)throw new Error(`Knopf „${k}“ fehlt: `+l.map(y=>y[0]).join(', '));ctx.gewaehlt.push(l.map(y=>y[0]));log.push({art:'choose',k});return x[1]},
  ...extra};
 return ctx}
const gesagt=ctx=>ctx.log.filter(x=>x.art=='say').map(x=>x.t);
const brett=ctx=>ctx.log.filter(x=>x.art=='set');

test('deText: auch Züge von Schwarz nach „…“ in deutscher Notation',()=>{
 assert.equal(deText('Gegen …Nf6 und …Bb4 ist Bf4 dein Zug.',de),'Gegen …Sf6 und …Lb4 ist Lf4 dein Zug.')});

test('Pflichtfall 1.d4 e5 Lf4, Lf4: Urteil einmal, Folge, zurück vor den Zug, nach dem zweiten Versuch zeigt der Coach dxe5',async()=>{
 const ctx=schein(['Bf4','Bf4'],[KNOPF.zurueck,KNOPF.fertig]);   // DL.3: nach dem Zeigen kein „Weiter“
 const e=await coachLauf(ctx,{system:'london',pfad:['d4','e5']},{baum,rechne},{rng:()=>0,ende:2});
 const S=gesagt(ctx),vor=fen('d4 e5');
 const r=await Co.urteilKurz(vor,'Bf4',{baum,rechne,system:'london'}),satz=deText(r.satz,de);
 assert.equal(S.filter(t=>t==satz).length,1,S.join('\n'));
 for(const t of S)assert.ok(!/(^|[\s.(…])[NBRQ][a-h1-8]?x?[a-h][1-8]/.test(t),'englische Notation: '+t);
 // die Folge beginnt mit dem Gegenzug, danach steht das Brett wieder vor dem Zug, erst dann „noch einmal“
 const L=ctx.log,i=L.findIndex(x=>x.art=='say'&&x.t==Co.FEST.nochmal);assert.ok(i>0);
 const sets=L.slice(0,i).filter(x=>x.art=='set');assert.equal(sets.at(-1).fen,vor);assert.equal(sets.at(-1).last,'e5');
 assert.ok(sets.some(x=>x.last=='exf4'),'Folge auf dem Brett');assert.ok(sets.every(x=>x.side=='w'));
 assert.ok(S.includes('Hier spielst du dxe5.'),S.join('\n'));
 assert.ok(brett(ctx).some(x=>x.fen==fen('d4 e5 dxe5')&&x.last=='dxe5'));
 assert.equal(L.filter(x=>x.art=='input').length,2);
 assert.equal(e.runden,1);assert.deepEqual(e.abschluss.karten.map(k=>k.san),['dxe5']);
 assert.ok(S.includes('Zug 2, Lf4: Schwarz gewinnt einen Läufer; richtig war dxe5.'),S.join('\n'));assert.ok(S.includes(Co.FEST.karten));assert.equal(S.at(-1),Co.FEST.nochEine);
 // CO.9 (d): die Folge Zug für Zug mit Satz, dann was der Zug übersehen hat
 assert.ok(S.includes('exf4 schlägt den Läufer auf f4.'),S.join('\n'));assert.ok(S.includes('Lf4 übersieht …exf4.'),S.join('\n'))});

// 1.d4 d5: der Zug des Repertoires ist am besten, c4 zweitbeste mit 20 Hundertsteln Abstand -> spielbar
const wahlQ=()=>{const f=fen('d4 d5'),h=Co.eigenZug(baum.weiss,Co.knoten(baum,f).n,'london').m;
 const L={[epd(f)]:[{cp:30,pv:[uci(f,h)]},{cp:10,pv:['c2c4','e7e6']},{cp:0,pv:['e2e3','g8f6']}]};return{h,q:{baum,mensch,wert:x=>L[epd(x)]??null}}};
for(const w of ['meine','haupt'])test(`Spielbar: beide Knöpfe der Wahl, „${Co.WAHL[w]}“ gedrückt`,async()=>{
 const {h,q}=wahlQ(),ctx=schein(['c4'],[Co.WAHL[w],KNOPF.fertig]);
 const e=await coachLauf(ctx,{system:'london',pfad:['d4','d5']},q,{rng:()=>0,ende:2});
 assert.deepEqual(ctx.gewaehlt[0],[Co.WAHL.meine,Co.WAHL.haupt]);
 const z=w=='meine'?'c4':h,f=fen('d4 d5 '+z);assert.ok(brett(ctx).some(x=>x.fen==f&&x.last==z),'Brett nach '+z);
 const r=await Co.urteilKurz(fen('d4 d5'),'c4',{...q,system:'london'});assert.equal(gesagt(ctx).filter(t=>t==deText(r.satz,de)).length,1);
 assert.equal(e.abschluss.abweichungen[0].wahl,w)});

test('Spielbar außerhalb des Baums: keine Wahl, die Runde geht weiter',async()=>{
 const f=fen('a3 a6'),L={[epd(f)]:[{cp:20,pv:['e2e4']},{cp:5,pv:['d2d4']},{cp:0,pv:['g1f3']}]},ctx=schein(['d4'],[KNOPF.fertig]);
 const e=await coachLauf(ctx,{farbe:'weiss',fen:f},{baum,wert:x=>L[epd(x)]??null},{rng:()=>0});
 assert.deepEqual(ctx.gewaehlt,[[KNOPF.nochEine,KNOPF.fertig]]);assert.equal(e.abschluss.ende,'offen');
 assert.ok(gesagt(ctx).includes(Co.FEST.endeOffen))});

test('Ende auf Wunsch; Begleiter mit Klasse und Stimme, nur gegen den Coach vom Aufrufer entschieden',async()=>{
 const begleite=(farbe,sans)=>farbe=='weiss'&&!sans.length?[{t:'Weiß beginnt.',cls:'stat',v:'Weiß beginnt.'}]:[];
 const ctx=schein([null],[KNOPF.fertig],{begleite});
 const e=await coachLauf(ctx,{system:'london'},{baum,rechne:nie},{rng:()=>0});
 const b=ctx.log.find(x=>x.art=='say'&&x.t=='Weiß beginnt.');assert.equal(b.c,'stat');assert.equal(b.v,'Weiß beginnt.');
 assert.ok(gesagt(ctx).includes(Co.FEST.endeWunsch));assert.equal(e.abschluss.ende,'wunsch');assert.equal(e.abschluss.zuege,0);
 // feste Sätze sprechen, Sätze mit Zug bleiben stumm
 assert.equal(ctx.log.find(x=>x.art=='say'&&x.t==Co.FEST.endeWunsch).v,Co.FEST.endeWunsch)});

test('Noch eine Runde: die zweite kennt, was die erste gesehen hat, und geht einen anderen Weg',async()=>{
 const ctx=schein(['d4','d4'],[KNOPF.nochEine,KNOPF.fertig]);
 const e=await coachLauf(ctx,{system:'london'},{baum,mensch,rechne:nie},{rng:zufall(7),ende:1});
 assert.equal(e.runden,2);const [a,b]=e.alle;assert.ok(a.gesehen.length&&b.gesehen.length);
 for(const x of b.gesehen)assert.ok(!a.gesehen.includes(x),x);assert.deepEqual(e.gesehen.sort(),[...a.gesehen,...b.gesehen].sort())});

test('Fallen-Notiz des Baums: nach dem Urteil gesagt, nicht in der Lage davor',async()=>{
 const B=baum.weiss,P=Bm.positionen(B),[id,k]=Object.entries(B.K).find(([i,x])=>x.e&&x.no?.f&&P.get(i).pfad.length<=8);
 const soll=Co.eigenZug(B,k).m,ctx=schein([soll],[KNOPF.fertig]);
 await coachLauf(ctx,{farbe:'weiss',pfad:P.get(id).pfad},{baum,rechne:nie},{rng:()=>0,ende:+P.get(id).fen.split(' ')[5]});
 const S=gesagt(ctx),i=S.indexOf(deText(k.no.f,de)),j=S.findIndex(t=>t.startsWith(Co.FEST.haupt));
 assert.ok(j>=0,S.join('\n'));assert.ok(i>j,'Notiz nach dem Urteil: '+S.join('\n'));assert.equal(S.filter(t=>t==deText(k.no.f,de)).length,1)});
