// CO.5 Vertiefen an jeder Stelle (coachpartie-lauf.js vertiefen, coachpartie.js kette/andere): nach jedem Zug, der steht, die Zeile
// „Warum?“, „Andere Variante“, „Was wäre, wenn …“, „Selbst spielen“, „Weiter“; jedes Angebot kehrt zur Stelle zurück und ändert den Lauf
// nicht. Werte nur aus dem echten Vorrat vorrat/london.json, keine Rechnung (rechne wirft).
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import * as Vo from '../vorrat.js';
import {coachLauf,fallenLauf,vertiefen,deText,KNOPF} from '../coachpartie-lauf.js';
import {de} from '../explain.js';import {LESSONS} from '../lessons.js';import {FOLGEN} from '../folgen.js';import {WERTE} from './coachpartie-faelle.mjs';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),mensch=lade('human.json'),L=lade('vorrat/london.json');
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const q={baum,mensch,...Co.vorratQuellen([L]),rechne:nie};
const ZEILE=[KNOPF.warum,KNOPF.andere,KNOPF.wenn,KNOPF.selbst,KNOPF.weiter],OFFEN=ZEILE.slice(0,-1);

// Schein-Kontext: zuege = SAN, null (= Knopf raus: „Runde beenden“ bzw. „Zurück zur Stelle“) oder Funktion (fen des Bretts) -> SAN;
// knoepfe der Reihe nach ([Beschriftung, n]: erst in der Zeile nach n Zügen); steht der nächste nicht in einer Zeile, drückt der Schein „Weiter“. angeboten = alle Knopflisten.
// co-q4: nach bester und gleich steht die Zeile ohne „Weiter“ (acts, es geht von selbst weiter); der Schein tippt dort den nächsten Knopf
// sofort an, wenn er darin steht (und n passt), sonst läuft es weiter. Sie zählt mit zu angeboten. Steht sie neben dem Zug (mit
// „Runde beenden“), sammelt sie neben (der Schein tippt dort nichts).
function schein(zuege,knoepfe){const log=[],Q=[...zuege],K=[...knoepfe];let jetzt=[],brett=null,n=0;
 const ctx={log,angeboten:[],neben:[],talk:{innerHTML:''},
  B:{can:null,set(f,o={}){brett=f;log.push({art:'set',fen:f,last:o.last?.san??null})},hint(){}},
  say:(t,c='',v=t)=>{log.push({art:'say',t,c,v})},ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,
  acts:l=>{jetzt=l;const b=l.map(y=>y[0]);if(!b.includes(KNOPF.wenn)||b.includes(KNOPF.weiter))return;if(b.includes(KNOPF.beenden)){ctx.neben.push(b);return}
   ctx.angeboten.push(b);const [k0,bei]=Array.isArray(K[0])?K[0]:[K[0],null];const x=l.find(y=>y[0]==k0);
   if(x&&(bei==null||bei==n)){K.shift();log.push({art:'choose',k:k0});x[1]()}},
  input:side=>{let z=Q.shift();if(z===undefined)throw new Error('kein Zug mehr');if(typeof z=='function')z=z(brett);n++;log.push({art:'input',side,z});
   if(z===null){setTimeout(()=>jetzt.at(-1)[1](),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async l=>{ctx.angeboten.push(l.map(y=>y[0]));const [k0,bei]=Array.isArray(K[0])?K[0]:[K[0],null];
   if(l.some(y=>y[0]==KNOPF.wenn)&&(!l.some(y=>y[0]==k0)||bei!=null&&bei!=n))return'weiter';
   let k=K.shift();if(Array.isArray(k))k=k[0];if(k===undefined)throw new Error('kein Knopf mehr: '+l.map(x=>x[0]).join(', '));
   const x=l.find(y=>y[0]==k);if(!x)throw new Error(`Knopf „${k}“ fehlt: `+l.map(y=>y[0]).join(', '));log.push({art:'choose',k});return x[1]}};
 return ctx}
const gesagt=ctx=>ctx.log.filter(x=>x.art=='say').map(x=>x.t);
// „Warum?“-Folge aus dem Paket (Zug und seine Zeile, FOLGE_HALB Halbzüge danach), nicht als feste Züge: die nächste Rechenstufe darf sie ändern.
// Geprüft wird die Eigenschaft: Satz nennt genau die Zeile des Pakets, sie ist ab der Stellung legal und so lang wie verlangt.
const folgeVorrat=(vor,zug)=>{const x=q.wert(fen(vor))?.find(z=>z.pv[0]==zug);assert.ok(x,'Zug '+zug+' fehlt im Vorrat nach '+vor);
 const c=new Chess(fen(vor)),o=[];for(const m of x.pv.slice(0,1+Co.K.FOLGE_HALB))o.push(c.move(m).san);
 assert.equal(o.length,1+Co.K.FOLGE_HALB,'Zeile im Vorrat zu kurz: '+x.pv.join(' '));return o.slice(1)};
const satzFolge=(vor,zug)=>deText(Co.FEST.kFolge.replace('{zug}',zug).replace('{folge}',folgeVorrat(vor,zug).join(' ')),de);
const sets=ctx=>ctx.log.filter(x=>x.art=='set');
// Brett vor dem i-ten Druck auf knopf (Stand: das letzte set davor)
const brettVor=(ctx,k,i=0)=>{let n=-1,b=null;for(const x of ctx.log){if(x.art=='set')b=x;if(x.art=='choose'&&x.k==k&&++n==i)return b}return null};

test('kette: Folge, verlockende Züge (häufig gespielt, mehr als spielbar daneben) und Rangliste aus dem Vorrat',async()=>{
 const f=fen('d4 e5'),k=await Co.kette(f,'e3',q);
 assert.deepEqual(k.rang.map(x=>x.san),['dxe5','Nc3','e3']);assert.equal(k.platz,3);assert.deepEqual(k.folge.slice(0,3),['e3','exd4','exd4']);
 // d5 spielen 10,6 %, c4 5 %: beide Fehler; e3 selbst nicht, dxe5 als bester nicht
 assert.deepEqual(k.verlockend.map(x=>x.san),['d5','c4']);assert.ok(k.verlockend.every(x=>x.abstand>Co.K.SPIELBAR_CP));
 assert.ok(k.saetze.includes('Dein Zug e3 steht auf Platz 3.'),k.saetze.join('\n'));assert.ok(k.saetze.includes('d5 kostet 1,6 Bauern.'));
 // ohne Werte: ein ehrlicher Satz, keine Sackgasse
 const leer=await Co.kette(fen('a3 a6'),'e4',{rechne:nie});assert.deepEqual(leer.saetze,[Co.FEST.kNichts]);assert.deepEqual(leer.folge,[])});

test('andere: die häufigste andere Antwort zuerst, der Knopf noch einmal die nächste; deine Antwort aus dem Baum',async()=>{
 const f=fen('d4'),a=await Co.andere(f,'e5',q,{farbe:'weiss',system:'london'}),b=await Co.andere(f,'e5',q,{farbe:'weiss',system:'london',i:1});
 assert.equal(a.anders,'d5');assert.equal(a.antwort,'Bf4');assert.deepEqual(a.linie.slice(0,2),['d5','Bf4']);assert.equal(b.anders,'Nf6');
 assert.ok(a.saetze.includes('Statt e5 spielt der Gegner auch d5.')&&a.saetze.includes('d5 kommt in 51 von hundert Partien.'),a.saetze.join('\n'));
 assert.equal(a.antwortSaetze[0],'Darauf spielst du Bf4.');
 assert.equal(await Co.andere(fen('a3 a6'),'a6',{rechne:nie},{farbe:'weiss'}),null)});

test('Coach-Partie 1.d4 e5 dxe5: jedes Angebot der Zeile, jedes kehrt zur Stelle zurück, der Lauf bleibt unberührt',async()=>{
 const stelle=fen('d4 e5 dxe5');
 const ctx=schein(['dxe5','e3',null],[KNOPF.warum,KNOPF.stelle,KNOPF.andere,KNOPF.stelle,KNOPF.andere,KNOPF.stelle,KNOPF.wenn,KNOPF.stelle,KNOPF.selbst,KNOPF.weiter,KNOPF.fertig]);
 const e=await coachLauf(ctx,{system:'london',pfad:['d4','e5']},q,{rng:()=>0,ende:2});
 const S=gesagt(ctx);
 // die Zeile nach dem Zug, der steht (dxe5 ist bester: ohne „Weiter“, co-q4); nach jedem Angebot dieselbe mit „Weiter“, danach bleibt
 // sie bis zum nächsten eigenen Zug ohne „Weiter“ stehen
 const Z=ctx.angeboten.filter(l=>l.includes(KNOPF.wenn));assert.deepEqual(Z[0],OFFEN);assert.deepEqual(Z.slice(1,6),Array(5).fill(ZEILE));
 assert.deepEqual(Z.slice(6),[OFFEN]);
 // Warum?: Folge auf dem Brett ab der Stelle vor dem Zug, dann Rangliste; danach steht das Brett wieder nach dxe5
 assert.ok(S.includes(satzFolge('d4 e5','dxe5')),S.join('\n'));
 assert.ok(S.includes('Am stärksten ist hier dxe5.')&&S.includes('Dein Zug dxe5 steht auf Platz 1.'));
 assert.equal(brettVor(ctx,KNOPF.stelle,0).last,folgeVorrat('d4 e5','dxe5').at(-1),'Folge bis zum Ende vorgeführt');
 const zurueck=i=>{const L=ctx.log;let n=-1;for(let j=0;j<L.length;j++)if(L[j].art=='choose'&&L[j].k==KNOPF.stelle&&++n==i)return L.slice(j+1).find(x=>x.art=='set')};
 for(const i of [0,1,2,3])assert.deepEqual([zurueck(i).fen,zurueck(i).last],[stelle,'dxe5'],'zurück zur Stelle nach Angebot '+i);
 // Andere Variante: zweimal gedrückt, zwei verschiedene Antworten, vorgeführt ab der Stellung vor dem Gegnerzug, mit deiner Antwort
 assert.ok(S.includes('Statt e5 spielt der Gegner auch d5.')&&S.includes('Statt e5 spielt der Gegner auch Sf6.'),S.join('\n'));
 assert.ok(S.includes('Darauf spielst du Lf4.'));assert.ok(sets(ctx).some(x=>x.fen==fen('d4 d5 Bf4')&&x.last=='Bf4'));
 // Was wäre, wenn: e3 geprüft (ungenau, Platz 3 im Vorrat), ohne den Lauf zu ändern
 const u=await Co.urteilKurz(fen('d4 e5'),'e3',{...q,system:'london'});assert.equal(u.stufe,'ungenau');assert.ok(S.includes(deText(Co.satz(u),de)),S.join('\n'));
 // Selbst spielen: eigene kleine Runde ab der Stelle, „Zurück zur Stelle“ beendet sie ohne „Du hast die Runde beendet.“
 assert.ok(S.includes(Co.FEST.selbst));assert.ok(!S.includes(Co.FEST.endeWunsch));
 assert.equal(e.runden,1);assert.equal(e.abschluss.zuege,1);assert.deepEqual(e.abschluss.abweichungen,[]);
 assert.ok(!e.gesehen.some(x=>x.endsWith('|Nf6')||x.endsWith('|d5')),'Andere Variante zählt nicht als gesehen: '+e.gesehen)});

test('Selbst spielen: drei eigene Züge ab der Stelle gegen den Coach, ohne Zeile darin, dann zurück zur Stelle',async()=>{
 const rep=f=>Vo.folgezug(L,f).m;
 const ctx=schein(['dxe5','dxe5',rep,rep],[KNOPF.selbst,KNOPF.weiter,KNOPF.fertig]);
 const e=await coachLauf(ctx,{system:'london',pfad:['d4','e5']},q,{rng:()=>0,ende:2});
 const S=gesagt(ctx),i=S.indexOf(Co.FEST.selbst),j=S.indexOf(Co.FEST.selbstEnde);
 assert.ok(i>=0&&j>i,S.join('\n'));assert.equal(ctx.log.filter(x=>x.art=='input').length,4);
 assert.deepEqual(ctx.angeboten.filter(l=>l.includes(KNOPF.wenn)),[OFFEN,ZEILE,OFFEN],'Zeile nur in der Partie, nicht in „Selbst spielen“');
 const L_=ctx.log,k=L_.findIndex(x=>x.art=='say'&&x.t==Co.FEST.selbstEnde),b=L_.slice(k).find(x=>x.art=='set');
 assert.deepEqual([b.fen,b.last],[fen('d4 e5 dxe5'),'dxe5']);assert.equal(e.abschluss.zuege,1)});

test('Keine Zeile vor dem zweiten Versuch (nochmal): sie verriete den Zug',async()=>{
 const rechne=(f,{alle=false}={})=>{const r=WERTE[epd(f)+'|'+(alle?'a':'')];if(!r)throw new Error('Wert fehlt: '+f);return r};
 const ctx=schein(['Bf4','Bf4'],[KNOPF.zurueck,KNOPF.weiter,KNOPF.fertig]);
 await coachLauf(ctx,{system:'london',pfad:['d4','e5']},{baum,rechne},{rng:()=>0,ende:2});
 const A=ctx.angeboten;assert.deepEqual(A[0],[KNOPF.zurueck]);
 // nach dem Zeigen (dxe5 steht) ersetzt die Zeile den Knopf „Weiter“
 assert.deepEqual(A[1],ZEILE);
 assert.ok(!A.some(l=>l.includes(KNOPF.weiter)&&!l.includes(KNOPF.wenn)),'kein einzelnes „Weiter“ mehr')});

test('Fallen-Runde Englund-Gambit: die Zeile auch dort, „Warum?“ und zurück zur Stelle',async()=>{
 const f=Co.falleAusLektion(LESSONS.find(l=>l.id=='englund')),V=Co.varianten(f,{baum,mensch}),v=V[0],eig=v.linie.filter((_,i)=>i%2==0);
 const ctx=schein(eig,[KNOPF.warum,KNOPF.stelle,KNOPF.fertig]);
 const e=await fallenLauf(ctx,f,q,{varianten:[v],rng:()=>0});
 // die Linie beginnt mit 1.d4: die erste Zeile steht nach d4 (gleich gut wie e4 und c4, kein „Platz 3“ bei gleichem Wert)
 const S=gesagt(ctx);assert.ok(S.includes(satzFolge('','d4')),S.join('\n'));
 assert.ok(!S.some(t=>/Platz|0,0/.test(t)),S.join('\n'));
 assert.ok(ctx.angeboten.filter(l=>l.includes(KNOPF.wenn)).length>=eig.length);
 const k=ctx.log.findIndex(x=>x.art=='choose'&&x.k==KNOPF.stelle),b=ctx.log.slice(k).find(x=>x.art=='set');
 assert.deepEqual([b.fen,b.last],[fen('d4'),'d4']);assert.equal(e.bestanden[0],true)});

test('vertiefen ist allein aufrufbar (andere Abläufe): Stelle ohne Gegnerzug, keine „Andere Variante“',async()=>{
 const ctx=schein([],[KNOPF.warum,KNOPF.stelle,KNOPF.weiter]);
 const w=await vertiefen(ctx,{fen:fen('d4 e5'),zug:'dxe5',farbe:'weiss',system:'london'},q);
 assert.deepEqual(w,['warum']);assert.deepEqual(ctx.angeboten[0],ZEILE.filter(k=>k!=KNOPF.andere));
 assert.equal(sets(ctx).at(-1).fen,fen('d4 e5 dxe5'))});

test('Warum? beim Zug des Repertoires: kein „nicht unter den besten“, sondern der Plan und ehrlich der Abstand (1.d4 d5 2.Lf4)',async()=>{
 // CO.11 (c): „Das ist dein Plan.“ vorn, der stärkere Zug mit der Zahl danach; auch ohne Maßstab des Aufrufers
 const f=fen('d4 d5'),k=await Co.kette(f,'Bf4',q,{mass:'baum'});
 assert.ok(!k.saetze.some(t=>/nicht unter|Platz/.test(t)),k.saetze.join('\n'));
 assert.deepEqual(k.saetze.slice(1),[Co.FEST.plan,'Stockfish sieht noch mehr in c4, etwa 0,2 Bauern.'],k.saetze.join('\n'));
 assert.deepEqual((await Co.kette(f,'Bf4',q)).saetze,k.saetze);
 // im Lauf: der Maßstab kommt aus dem Urteil der Stelle
 const ctx=schein(['Bf4'],[KNOPF.warum,KNOPF.stelle,KNOPF.fertig]);
 await coachLauf(ctx,{system:'london',pfad:['d4','d5']},q,{rng:()=>0,ende:2});
 const S=gesagt(ctx);assert.ok(S.includes(Co.FEST.haupt)||S.some(t=>t.startsWith(Co.FEST.haupt)),S.join('\n'));
 assert.ok(!S.some(t=>/nicht unter|Platz/.test(t)),S.join('\n'));assert.ok(S.indexOf(Co.FEST.plan)>0&&S[S.indexOf(Co.FEST.plan)+1].startsWith('Stockfish sieht noch mehr in c4'),S.join('\n'))});

test('Was wäre, wenn in der Fallen-Runde misst am Zug der Übung (London 6, Sdb5 hinter dem Baum, ohne Rechnung)',async()=>{
 const f=Co.falleAusFolge(FOLGEN.find(x=>x.id=='zeig-london-autopilot'),baum),v=Co.varianten(f,{baum,mensch})[0],eig=v.linie.filter((_,i)=>i%2==0);
 const i=eig.indexOf('Ndb5');assert.ok(i>0);
 const ctx=schein([...eig.slice(0,i+1),'Ndb5',...eig.slice(i+1)],[[KNOPF.wenn,i+1],KNOPF.stelle,KNOPF.fertig]);
 const e=await fallenLauf(ctx,f,{baum,mensch,rechne:nie},{varianten:[v],rng:()=>0});
 const S=gesagt(ctx);assert.equal(S.filter(t=>t.startsWith(Co.FEST.linie)).length>=2,true,S.join('\n'));
 assert.ok(!S.includes(Co.FEST.offen)&&!S.some(t=>t.endsWith(Co.FEST.offen)),S.join('\n'));assert.equal(e.bestanden[0],true)});

test('CO.7 kette ohne Vorrat: höchstens VERLOCKEND_RECHNE verlockende Züge kosten eine Rechnung, damit „Warum?“ in unter drei Sekunden antwortet',async()=>{
 const f=fen('e4 e5'),E=epd(f),gerechnet=[];
 // drei häufige Züge außerhalb der Rangliste, alle kosten mehr als spielbar
 const rechne=(x,o={})=>{gerechnet.push(x);if(x==f)return Object.assign([{cp:40,pv:['g1f3','b8c6']},{cp:35,pv:['b1c3','g8f6']},{cp:30,pv:['f1c4','g8f6']}],{best:'g1f3'});
  return Object.assign([{cp:250,pv:[new Chess(x).moves({verbose:true})[0].lan]}],{})};
 const m={[E]:[0,[['d4',.3],['Qh5',.2],['f4',.15],['Nf3',.3]]]};
 const k=await Co.kette(f,'Nf3',{mensch:m,rechne});
 assert.equal(gerechnet.filter(x=>x!=f).length,Co.K.VERLOCKEND_RECHNE,gerechnet.join(' | '));
 assert.equal(k.verlockend.length,Co.K.VERLOCKEND_RECHNE);assert.equal(k.verlockend[0].san,'d4','der häufigste zuerst');
 assert.ok(gerechnet.length<=2+Co.K.VERLOCKEND_RECHNE);assert.ok(Co.K.VERLOCKEND_RECHNE<=1,'je Rechnung eine Sekunde')});
