// DL.4 Wie viel der Coach redet (ausführlich, kurz, nur bei Fehlern) und Daumen rechts oder links, beides im Blatt „Coach fragen“ (app.js
// fragenSheet, gemerkt in S.rede und S.hand). Die Coach-Partie fragt ctx.rede() bei jedem Zug, der steht: „kurz“ sagt nur den ersten Satz
// des Urteils, „nur bei Fehlern“ setzt bei bester/gleich ein Häkchen aufs Feld und spielt sofort weiter; Fehler erklärt er immer ganz.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import * as Vo from '../vorrat.js';
import {coachLauf,KNOPF} from '../coachpartie-lauf.js';import {de} from '../explain.js';import {WERTE} from './coachpartie-faelle.mjs';
const datei=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),lade=f=>JSON.parse(datei(f));
const D=lade('repertoire.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const rechne=(f,{alle=false}={})=>{const r=WERTE[epd(f)+'|'+(alle?'a':'')];if(!r)throw new Error('Wert fehlt: '+f);return r};
const OFFEN=[KNOPF.warum,KNOPF.andere,KNOPF.wenn,KNOPF.selbst];

// Schein wie tests/dl-fragen.test.mjs, dazu rede (Wert oder Funktion je Aufruf) und badge am Brett
function schein(zuege,knoepfe,{rede,tippVorschlag=false}={}){const log=[],Q=[...zuege],K=[...knoepfe];let jetzt=[],brett=null;
 const ctx={log,talk:{innerHTML:''},
  B:{can:null,set(f,o={}){brett=f;log.push({art:'set',fen:f,last:o.last?.san??null})},hint(){},badge(s,t,c){log.push({art:'badge',s,t,c})}},
  say:t=>log.push({art:'say',t}),ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,
  acts:l=>{jetzt=l;log.push({art:'acts',k:l.map(y=>y[0])})},fragen:l=>log.push({art:'fragen',k:l.map(y=>y[0])}),
  vorschlag:(t,fn)=>{log.push({art:'vorschlag',t});if(tippVorschlag)fn();return()=>log.push({art:'weg',t})},
  input:side=>{let z=Q.shift();if(z===undefined)throw new Error('kein Zug mehr');if(typeof z=='function')z=z(brett);log.push({art:'input',z,brett});
   if(z===null){setTimeout(()=>jetzt.find(x=>x[0]==KNOPF.beenden)[1](),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async l=>{const k=l.map(y=>y[0]);log.push({art:'zeile',k});const x=l.find(y=>y[0]==K[0]);if(!x)throw new Error('kein Knopf: '+k);K.shift();return x[1]}};
 if(rede!==undefined)ctx.rede=typeof rede=='function'?rede:()=>rede;
 return ctx}
const art=(ctx,a)=>ctx.log.filter(x=>x.art==a);
const says=ctx=>art(ctx,'say').map(x=>x.t);
const L=lade('vorrat/london.json'),qL=()=>({baum,mensch:lade('human.json'),...Co.vorratQuellen([L]),rechne:nie}),rep=f=>Vo.folgezug(L,f).m;
const london=async rede=>{const ctx=schein([rep,rep,rep,null],[KNOPF.fertig],{rede});await coachLauf(ctx,{system:'london',pfad:['d4','e5']},qL(),{rng:()=>0,ende:4});return ctx};

test('DL.4 ohne ctx.rede und mit „voll“ wie bisher (fremde Läufe, Sparring)',async()=>{
 const a=await london(undefined),b=await london('voll');assert.deepEqual(a.log,b.log);assert.deepEqual(art(a,'badge'),[])});

test('DL.4 kurz: bei guten Zügen nur der erste Satz des Urteils (auch vor einem Bauernschlag wie „dxe5 schlägt …“), sonst derselbe Ablauf',async()=>{
 const v=says(await london('voll')),k=await london('kurz'),K=says(k),KOPF='Das ist der Zug deines Repertoires.';
 assert.equal(K.length,v.length,K.join('\n'));const lang=v.filter(t=>t.startsWith(KOPF+' '));assert.equal(lang.length,3,v.join('\n'));
 assert.ok(lang.some(t=>t.startsWith(KOPF+' dxe5')),'Bauernschlag als Satzanfang');
 for(let i=0;i<v.length;i++)assert.equal(K[i],v[i].startsWith(KOPF+' ')?KOPF:v[i],'nur das Urteil wird gekürzt, Lage und Gegnerzug bleiben');
 assert.deepEqual(art(k,'badge'),[]);assert.ok(art(k,'fragen').some(x=>x.k.join()==OFFEN.join()),'die Fragen bleiben')});

test('DL.4 nur bei Fehlern: guter Zug ohne Satz, Häkchen am Zielfeld, die Fragen zur Stelle stehen trotzdem',async()=>{
 const v=await london('voll'),f=await london('fehler'),B=art(f,'badge');
 assert.ok(B.length>=1,'Häkchen');assert.ok(B.every(x=>x.t=='✓'&&x.c=='good'&&/^[a-h][1-8]$/.test(x.s)),JSON.stringify(B));
 assert.ok(says(f).length<says(v).length,'weniger Sätze');
 // das Häkchen steht auf dem Feld des eigenen Zugs, nach dem Brett (set löscht Zeichen)
 const i=f.log.findIndex(x=>x.art=='badge'),vor=f.log.slice(0,i).filter(x=>x.art=='set').at(-1),z=new Chess(f.log.slice(0,i).filter(x=>x.art=='input').at(-1).brett).move(vor.last);
 assert.equal(B[0].s,z.to);
 assert.ok(f.log.slice(i).some(x=>x.art=='fragen'&&x.k.join()==OFFEN.join())||f.log.slice(0,i).filter(x=>x.art=='fragen').at(-1)?.k.join()==OFFEN.join(),'Warum ist der Zug gut? bleibt fragbar')});

test('DL.4 Fehler werden immer ganz erklärt, mit Vorschlag im Verlauf',async()=>{
 const lauf=async rede=>{const ctx=schein(['Bf4','Bf4'],[KNOPF.zurueck,KNOPF.stelle,KNOPF.fertig],{rede,tippVorschlag:true});
  await coachLauf(ctx,{system:'london',pfad:['d4','e5']},{baum,rechne},{rng:()=>0,ende:2});return ctx};
 const v=await lauf('voll');for(const r of ['kurz','fehler']){const x=await lauf(r);
  assert.deepEqual(says(x),says(v),r);assert.deepEqual(art(x,'vorschlag'),art(v,'vorschlag'),r);assert.deepEqual(art(x,'badge'),[],r)}});

test('DL.4 Gründe gelten erst als bekannt, wenn sie ganz gesagt sind (erste Runde kurz, zweite ausführlich)',async()=>{
 const zwei=async rede=>{const ctx=schein([rep,rep,rep,rep],[KNOPF.nochEine,KNOPF.fertig],{rede});await coachLauf(ctx,{system:'london',pfad:['d4','e5']},qL(),{rng:()=>0,ende:3});return says(ctx)};
 const grund=/dxe5 schlägt den Bauern auf e5|Sf3 deckt den Bauern auf e5/,n2=S=>S.slice(S.findIndex(t=>t.startsWith('Noch eine Runde'))+1).filter(t=>grund.test(t)).length;
 let n=0;const V=await zwei('voll'),W=await zwei(()=>++n<=2?'kurz':'voll');
 assert.equal(n2(V),0,'ausführlich: in der zweiten Runde kurz, die Gründe sind schon gesagt');assert.equal(n2(W),2,W.join('\n'))});

test('DL.4 app.js: Blatt auch ohne Fragen, Einstellungen gemerkt, Daumen beim Start gesetzt; Leiste gespiegelt ohne Kinderzugang',()=>{
 const app=datei('app.js'),css=datei('style.css'),html=datei('index.html');
 assert.match(app,/function fragenSheet\(\)\{if\(zgFr\?\.a!==alive\)return;const l=zgFr\.l;/,'öffnet auch ohne Fragen');
 assert.match(app,/data-rede/);assert.match(app,/S\.rede=b\.dataset\.rede;save\(\)/);assert.match(app,/S\.hand=b\.dataset\.hand;save\(\);zgHand\(\)/);
 assert.match(app,/rede:\(\)=>S\.rede\|\|'voll'/,'ctx.rede liest bei jedem Zug neu');
 assert.match(app,/function zgHand\(\)\{document\.body\.toggleAttribute\('data-hand-l',S\.hand=='l'\);zgActs\(\)\}/);
 assert.match(app,/addEventListener\('resize',zgActs\);zgHand\(\)\}/,'beim Laden gesetzt');
 assert.match(app,/frei=S\.hand=='l'\?mr\.left-zr\.left-/,'Platz neben Mehr gespiegelt gemessen');
 assert.match(app,/function zgFrMeld\(\)\{[^\n]*b\.hidden=zgFr\?\.a!==alive\}/);assert.doesNotMatch(html,/data-zg="f"[^>]*aria-disabled/);
 assert.match(css,/body\[data-hand-l\]:not\(\.kind\) #zgl\{flex-direction:row-reverse/);
 assert.match(css,/body\[data-hand-l\]:not\(\.kind\) #zgl #acts:not\(\.gross,\.kz-wahl,\[class\*=kz-w\]\) button\.hk\{order:-9;margin-left:0;margin-right:auto;right:auto;left:0/,'große Wahl (volle Reihe oben) behält die Reihenfolge');
 assert.doesNotMatch(css,/body\.kind[^{]*data-hand/)});
