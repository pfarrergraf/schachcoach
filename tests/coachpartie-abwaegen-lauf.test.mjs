// CO.11 Scheibe 2: Ablauf der Abwägung in der Coach-Partie (coachpartie-lauf.js abwaegenZeigen) mit Schein-Kontext wie
// tests/coachpartie-lauf.test.mjs. Werte nur aus dem Vorrat (vorrat/ital.json), keine Rechnung.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {coachLauf,deText,KNOPF} from '../coachpartie-lauf.js';
import {de} from '../explain.js';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const D=lies('repertoire.json'),mensch=lies('human.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const ital=lies('vorrat/ital.json');
const nie=()=>{throw new Error('keine Rechnung im Browser')};
const q=()=>({baum,mensch,...Co.vorratQuellen([ital]),rechne:nie});
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const uci=(f,san)=>{const m=new Chess(f).move(san);return m.from+m.to+(m.promotion||'')};
const PFAD=['e4','e5','Nf3','Nc6','Bc4','d6','c3','Bg4'],F=fen(PFAD.join(' ')),T=Co.ABWAEGEN[epd(F)];
const ABWERTEND=/ungenau|Fehler|nicht unter den|Autopilot|nicht im Repertoire|so gut wie/;
const zufall=(n=7)=>()=>((n=(n*9301+49297)%233280)/233280);

function schein(zuege,knoepfe){const log=[],Q=[...zuege],K=[...knoepfe];
 const ctx={log,listen:[],
  B:{can:null,set(f,o={}){log.push({art:'set',fen:f,side:o.side,last:o.last?.san??null})},hint(){}},
  say:(t,c='',v=t)=>{log.push({art:'say',t,c,v})},ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,acts:()=>{},
  input:side=>{const z=Q.shift();if(z===undefined)throw new Error('kein Zug mehr');log.push({art:'input',side,z});return Promise.resolve({m:{san:z}})},
  choose:async(l,art)=>{if(l.some(y=>y[0]==KNOPF.wenn)&&!l.some(y=>y[0]==K[0]))return'weiter';const k=K.shift();if(k===undefined)throw new Error('kein Knopf mehr: '+l.map(x=>x[0]).join(', '));
   const x=l.find(y=>y[0]==k);if(!x)throw new Error(`Knopf „${k}“ fehlt: `+l.map(y=>y[0]).join(', '));ctx.listen.push({l,art});log.push({art:'choose',k});return x[1]}};
 return ctx}
const gesagt=ctx=>ctx.log.filter(x=>x.art=='say');
const knopf=(k,A=T)=>deText(Co.fuell(Co.WAHL_ABW[k],{plan:A.plan,stark:A.stark}),de);
const richtig=deText(T.antworten[0],de),falsch=deText(T.antworten[2],de);

test('Pilot 4…Lg4: d3 gespielt, Plan und Gegenvorschlag, Folge auf dem Brett, Frage, Begründung, mit Db3 weiter',async()=>{
 const ctx=schein(['d3'],[KNOPF.stelle,richtig,knopf('stark'),KNOPF.fertig]);
 const e=await coachLauf(ctx,{system:'ital',pfad:PFAD},q(),{rng:zufall(),ende:5});
 const S=gesagt(ctx),t=S.map(x=>x.t),D=x=>deText(x,de);
 for(const x of t)assert.ok(!/(^|[\s.(…])[NBRQ][a-h1-8]?x?[a-h][1-8]/.test(x),'englische Notation: '+x);
 // Reihenfolge: Urteil, Aufbau, Gegner, Gegenvorschlag, Können, Frage, Begründung; der Beitrag von d3 steht schon im Urteil und kommt nicht doppelt
 const i=y=>t.indexOf(D(y));for(const y of [T.aufbau,T.gegner,T.bringt,T.koennen,Co.FEST.abwFrage,T.grund])assert.ok(i(y)>=0,y+'\n'+t.join('\n'));
 assert.ok(i(T.aufbau)<i(T.bringt)&&i(T.bringt)<i(T.koennen)&&i(T.koennen)<i(Co.FEST.abwFrage)&&i(Co.FEST.abwFrage)<i(T.grund));
 // CO.11 (d): der Start macht den Namen neu, also sagt die Lage den Aufbau des Gegners schon vor der Frage – die Abwägung nicht noch einmal
 assert.equal(t.filter(x=>x==D(T.gegner)).length,1,t.join('\n'));assert.ok(i(T.gegner)<t.findIndex(x=>x.startsWith(Co.FEST.plan)),t.join('\n'));
 assert.equal(t.filter(x=>x.includes(D(T.beitrag))).length,1,t.join('\n'));
 assert.ok(t.findIndex(x=>x.startsWith(Co.FEST.plan))<i(T.aufbau),'das Urteil zuerst');
 // Stimme: Tafel mit deutscher Form als Schlüssel, die Frage als fester Satz; Begründung grün bei richtiger Antwort
 assert.equal(S.find(x=>x.t==D(T.aufbau)).v,D(T.aufbau));assert.equal(S.find(x=>x.t==Co.FEST.abwFrage).v,Co.FEST.abwFrage);
 assert.equal(S.find(x=>x.t==D(T.grund)).c,'good');
 // die Folge Db3 Sa5 Lxf7+ … Dxa5 auf dem Brett, danach zurück zur Stelle vor dem Zug, erst dann die Frage
 const L=ctx.log,fr=L.findIndex(x=>x.art=='say'&&x.t==Co.FEST.abwFrage),vor=L.slice(0,fr).filter(x=>x.art=='set');
 assert.ok(vor.some(x=>x.last=='Qb3')&&vor.some(x=>x.last=='Qxa5'),'Folge auf dem Brett');assert.equal(vor.at(-1).fen,F);
 // drei Antworten in der einzeiligen Reihe, keine hervorgehoben, gemischt; dann die Wahl zwischen beiden Zügen
 const A=ctx.listen.find(x=>x.l.some(y=>y[0]==richtig));assert.equal(A.art,'reihe');assert.equal(A.l.length,3);assert.ok(A.l.every(y=>!y[2]));
 assert.deepEqual(A.l.map(y=>y[0]).sort(),T.antworten.map(x=>deText(x,de)).sort());
 const W=ctx.listen.find(x=>x.l.some(y=>y[0]==knopf('plan')));assert.deepEqual(W.l.map(y=>y[0]),['Mit d3 weiter','Mit Db3 weiter']);assert.equal(W.art,'paar');
 // weiter mit Db3: nach der Wahl steht das Brett nach Db3 (die Runde geht von dort weiter; ohne Rechnung kennt hier keine Quelle den Gegnerzug)
 const nach=fen(PFAD.join(' ')+' Qb3'),w=L.findIndex(x=>x.art=='choose'&&x.k==knopf('stark'));
 assert.deepEqual(L.slice(w).find(x=>x.art=='set'),{art:'set',fen:nach,side:'w',last:'Qb3'});
 // kein automatisches Weiter: nach der Wahl die Zeile (hier „Weiter“), Abschluss ohne Abwertung, mit dem stärkeren Zug außerhalb des Repertoires
 assert.equal(e.abschluss.abweichungen.length,0);assert.ok(e.abschluss.saetze.includes(Co.FEST.treuAussen),e.abschluss.satz);
 assert.doesNotMatch(t.join(' '),ABWERTEND)});

test('Pilot 4…Lg4: Db3 gespielt, falsche Antwort, mit d3 weiter: Begründung als Hinweis, Brett nach d3, im Repertoire geblieben',async()=>{
 const ctx=schein(['Qb3'],[KNOPF.stelle,falsch,knopf('plan'),KNOPF.fertig]);
 const e=await coachLauf(ctx,{system:'ital',pfad:PFAD},q(),{rng:zufall(3),ende:5});
 const S=gesagt(ctx),t=S.map(x=>x.t),D=x=>deText(x,de);
 assert.equal(S.find(x=>x.t==D(T.grund)).c,'trap');
 // was Db3 bringt, steht im Urteil: nicht noch einmal; der Beitrag von d3 kommt in der Abwägung
 assert.equal(t.filter(x=>x.includes(D(T.bringt))).length,1,t.join('\n'));assert.ok(t.includes(D(T.beitrag)));
 assert.ok(ctx.log.some(x=>x.art=='set'&&x.fen==fen(PFAD.join(' ')+' d3')&&x.last=='d3'));
 assert.ok(e.abschluss.saetze.includes(Co.FEST.treu),e.abschluss.satz);assert.doesNotMatch(t.join(' '),ABWERTEND)});

test('runde: Abwägung nur mit Option (Coach-Partie); Wahl setzt den Zug, falsche Wahl wirft',async()=>{
 const a=Co.runde({system:'ital',pfad:PFAD},q(),{rng:()=>0,ende:5});await a.schritt();
 assert.equal((await a.antworte('d3')).aktion,'weiter');
 const b=Co.runde({system:'ital',pfad:PFAD},q(),{rng:()=>0,ende:5,abwaegen:true});await b.schritt();
 const r=await b.antworte('d3');assert.equal(r.aktion,'abwaegen');assert.equal(r.abwaegen.stark,'Qb3');
 assert.throws(()=>b.waehle('meine'));await assert.rejects(b.schritt());
 assert.equal(b.waehle('stark').zug,'Qb3');assert.equal(epd(b.fen),epd(fen(PFAD.join(' ')+' Qb3')));
 assert.equal(b.zuege.at(-1).gespielt,'Qb3');assert.equal(b.zuege.at(-1).wahl,'stark')});

test('Abwägung ohne Tafel (nur Werte): nur der Satz, keine Frage, weiter wie bisher',async()=>{
 const f=fen('d4 d5'),h=Co.eigenZug(baum.weiss,Co.knoten(baum,f).n,'london').m,hs=new Chess(f).move(h).san;
 const L={[epd(f)]:[{cp:60,pv:['c2c4','e7e6']},{cp:0,pv:[uci(f,hs)]},{cp:-10,pv:['e2e3','g8f6']}]};
 const qq={baum,mensch,wert:x=>L[epd(x)]??null};
 const u=await Co.urteilKurz(f,hs,{...qq,system:'london'});assert.equal(u.abwaegen?.stark,'c4');assert.equal(u.abwaegen.text,null);
 const ctx=schein([hs],[KNOPF.fertig]);await coachLauf(ctx,{system:'london',pfad:['d4','d5']},qq,{rng:()=>0,ende:2});
 assert.ok(!gesagt(ctx).some(x=>x.t==Co.FEST.abwFrage));assert.deepEqual(ctx.listen.map(x=>x.l.map(y=>y[0])),[[KNOPF.nochEine,KNOPF.fertig]])});

test('Pilot 4…Lg4 nach dem Gegnerzug: was die Lage zur Fesselung sagt, sagt die Abwägung nicht mit anderen Worten noch einmal (Browser 390×800)',async()=>{
 const P6=['e4','e5','Nf3','Nc6','Bc4','d6'],Q=q(),f7=epd(fen(P6.join(' ')+' c3'));
 const ctx=schein(['c3','d3'],[KNOPF.stelle,richtig,knopf('plan'),KNOPF.fertig]);
 await coachLauf(ctx,{system:'ital',pfad:P6},{...Q,vorrat:(f,o)=>epd(f)==f7?[{san:'Bg4',m:'Bg4',a:1}]:Q.vorrat(f,o)},{rng:zufall(),ende:5});
 const t=gesagt(ctx).map(x=>x.t),pl=t.findIndex(x=>x.startsWith(Co.FEST.plan));
 assert.ok(pl>0,t.join('\n'));const fessel=t.filter(x=>/fesselt/.test(x)&&/Springer/.test(x));
 assert.equal(fessel.length,1,t.join('\n'));assert.ok(t.indexOf(fessel[0])<pl,'die Lage sagt es vor dem Urteil');
 assert.ok(t.includes(deText(T.aufbau,de))&&t.includes(deText(T.bringt,de)),'der Rest der Abwägung bleibt')});

test('Pilot 4…Sf6 nach dem Gegnerzug: sagt die Lage die Drohung …Sxe4, kommt der Satz der Tafel zum Gegner nicht mehr (Browser 390×800)',async()=>{
 const P6=['e4','e5','Nf3','Nc6','Bc4','d6'],Q=q(),f7=epd(fen(P6.join(' ')+' c3')),T2=Co.ABWAEGEN[epd(fen(P6.join(' ')+' c3 Nf6'))];
 const ri=deText(T2.antworten[0],de),kn=k=>deText(Co.fuell(Co.WAHL_ABW[k],{plan:'d3',stark:'Ng5'}),de);
 const ctx=schein(['c3','d3'],[KNOPF.stelle,ri,kn('plan'),KNOPF.fertig]);
 await coachLauf(ctx,{system:'ital',pfad:P6},{...Q,vorrat:(f,o)=>epd(f)==f7?[{san:'Nf6',m:'Nf6',a:1}]:Q.vorrat(f,o)},{rng:zufall(),ende:5});
 const t=gesagt(ctx).map(x=>x.t),pl=t.findIndex(x=>x.startsWith(Co.FEST.plan));
 assert.ok(pl>0&&t.slice(0,pl).some(x=>/Sf6 droht/.test(x)),t.join('\n'));assert.ok(!t.includes(deText(T2.gegner,de)),t.join('\n'));
 assert.ok(t.includes(deText(T2.aufbau,de))&&t.includes(deText(T2.bringt,de)),'der Rest der Abwägung bleibt')});
