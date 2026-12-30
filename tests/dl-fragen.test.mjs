// DL.3 „Coach fragen“: die vier Fragen als ein Knopf (Sprechblase) in der Leiste neben Ton und Tempo; er öffnet ein Blatt von unten mit
// ganzen Sätzen (ctx.fragen, app.js fragenSheet). Die Coach-Partie läuft nach jedem Zug ohne „Weiter“ von selbst weiter; nur nach einem
// Fehler (der Coach zeigt den Zug) oder einer verpassten Chance (spielbar) steht eine Frage als einzelner Vorschlag im Verlauf (ctx.vorschlag).
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import * as Vo from '../vorrat.js';
import {coachLauf,KNOPF} from '../coachpartie-lauf.js';import {de} from '../explain.js';import {WERTE} from './coachpartie-faelle.mjs';
const datei=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),lade=f=>JSON.parse(datei(f));
const D=lade('repertoire.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const rechne=(f,{alle=false}={})=>{const r=WERTE[epd(f)+'|'+(alle?'a':'')];if(!r)throw new Error('Wert fehlt: '+f);return r};
const OFFEN=[KNOPF.warum,KNOPF.andere,KNOPF.wenn,KNOPF.selbst];

// Schein: zuege = SAN | Funktion (fen) | null (Runde beenden); knoepfe für choose der Reihe nach; tippVorschlag: den Vorschlag sofort antippen
function schein(zuege,knoepfe,{tippVorschlag=false}={}){const log=[],Q=[...zuege],K=[...knoepfe];let jetzt=[],brett=null;
 const ctx={log,talk:{innerHTML:''},
  B:{can:null,set(f,o={}){brett=f;log.push({art:'set',fen:f,last:o.last?.san??null})},hint(){}},
  say:t=>log.push({art:'say',t}),ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,
  acts:l=>{jetzt=l;log.push({art:'acts',k:l.map(y=>y[0])})},fragen:l=>log.push({art:'fragen',k:l.map(y=>y[0])}),
  vorschlag:(t,fn)=>{log.push({art:'vorschlag',t});if(tippVorschlag)fn();return()=>log.push({art:'weg',t})},
  input:side=>{let z=Q.shift();if(z===undefined)throw new Error('kein Zug mehr');if(typeof z=='function')z=z(brett);log.push({art:'input',z,brett});
   if(z===null){setTimeout(()=>jetzt.find(x=>x[0]==KNOPF.beenden)[1](),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async l=>{const k=l.map(y=>y[0]);log.push({art:'zeile',k});const x=l.find(y=>y[0]==K[0]);if(!x)throw new Error('kein Knopf: '+k);K.shift();return x[1]}};
 return ctx}
const art=(ctx,a)=>ctx.log.filter(x=>x.art==a);

test('DL.3 bester Zug: kein „Weiter“, kein Vorschlag im Verlauf, die vier Fragen im Blatt',async()=>{
 const L=lade('vorrat/london.json'),q={baum,mensch:lade('human.json'),...Co.vorratQuellen([L]),rechne:nie},rep=f=>Vo.folgezug(L,f).m;
 const ctx=schein([rep,rep,null],[KNOPF.fertig]);await coachLauf(ctx,{system:'london',pfad:['d4','e5']},q,{rng:()=>0,ende:3});
 assert.deepEqual(art(ctx,'zeile').map(x=>x.k),[[KNOPF.nochEine,KNOPF.fertig]],'nur der Abschluss');
 assert.deepEqual(art(ctx,'vorschlag'),[]);assert.ok(art(ctx,'fragen').some(x=>x.k.join()==OFFEN.join()),JSON.stringify(art(ctx,'fragen')));
 assert.ok(art(ctx,'acts').every(x=>!x.k.some(k=>OFFEN.includes(k))),'die Fragen stehen nicht in der Zeile')});

test('DL.3 Fehler: nach dem Zeigen kein „Weiter“; „Warum ist der Zug gut?“ als Vorschlag im Verlauf, angetippt erklärt er den gezeigten Zug',async()=>{
 const ctx=schein(['Bf4','Bf4'],[KNOPF.zurueck,KNOPF.stelle,KNOPF.fertig],{tippVorschlag:true});
 await coachLauf(ctx,{system:'london',pfad:['d4','e5']},{baum,rechne},{rng:()=>0,ende:2});
 const V=art(ctx,'vorschlag');assert.deepEqual(V.map(x=>x.t),[KNOPF.warum],'genau ein Vorschlag');
 assert.ok(!art(ctx,'zeile').some(x=>x.k.includes(KNOPF.weiter)),'kein „Weiter“');
 // angetippt: die Folge ab der Stelle vor dxe5, dann zurück zur Stelle nach dxe5; der Vorschlag ist danach weg
 const L_=ctx.log,i=L_.findIndex(x=>x.art=='vorschlag'),S=L_.slice(i).filter(x=>x.art=='say').map(x=>x.t);
 assert.ok(S.some(t=>t.startsWith('So geht es nach dxe5')),S.join('\n'));
 const w=L_.findIndex(x=>x.art=='weg');assert.ok(w>i,'zurückgenommen');
 const heim=L_.slice(L_.findIndex(x=>x.art=='zeile'&&x.k.includes(KNOPF.stelle))).find(x=>x.art=='set');assert.deepEqual([heim.fen,heim.last],[fen('d4 e5 dxe5'),'dxe5'])});

test('DL.3 verpasste Chance (spielbar außerhalb des Baums): „Einen anderen Zug ausprobieren“ als Vorschlag, bis zum Ende der Stelle',async()=>{
 const F=fen('a3 h6'),uci=z=>{const m=new Chess(F).move(z);return m.from+m.to};
 const W={[epd(F)]:[{cp:40,pv:[uci('e4')]},{cp:20,pv:[uci('d4')]},{cp:0,pv:[uci('Nc3')]}]};
 const q={baum,wert:p=>W[epd(p)]??null,rechne:nie};assert.equal((await Co.urteilKurz(F,'d4',{...q,system:'london'})).stufe,'spielbar');
 const ctx=schein(['d4'],[KNOPF.fertig]);await coachLauf(ctx,{system:'london',pfad:['a3','h6']},q,{rng:()=>0,ende:2});
 assert.deepEqual(art(ctx,'vorschlag').map(x=>x.t),[KNOPF.wenn]);assert.deepEqual(art(ctx,'weg').map(x=>x.t),[KNOPF.wenn],'mit der Stelle zurückgenommen');
 assert.ok(!art(ctx,'zeile').some(x=>x.k.includes(KNOPF.weiter)));assert.deepEqual(art(ctx,'fragen').at(-1).k,[],'am Ende nichts mehr zu fragen')});

test('DL.3 Leiste: Knopf „Coach fragen“ zwischen Tempo und Mehr, gesperrt bis es etwas zu fragen gibt; Icon ohne neue Datei',()=>{
 const html=datei('index.html'),css=datei('style.css'),zgl=html.slice(html.indexOf('<div id="zgl">')),pos=k=>zgl.indexOf(k);
 assert.ok(pos('data-zg="t"')<pos('data-zg="f"')&&pos('data-zg="f"')<pos('data-zg="m"'),'neben Ton und Tempo');
 assert.match(zgl,/<button type="button" data-zg="f" aria-label="Coach fragen" aria-haspopup="dialog" aria-disabled="true" hidden><i><\/i><\/button>/);
 assert.match(css,/#zgl \[data-zg=f\] i\{--i:url\("data:image\/svg\+xml,/,'Sprechblase als data-URL: sw.js kennt keine neue Icon-Datei');
 assert.match(css,/#zgl>button\{[^}]*min-width:48px;min-height:48px/,'48 px wie die Nachbarn');
 assert.match(css,/#talk p\.vs button\{min-height:48px/,'Vorschlag im Verlauf 48 px hoch')});

test('DL.3 app.js: Fragen und Vorschlag gehören dem eigenen Lauf; start() räumt den Knopf; ein Satz im Blatt schließt es und fragt',()=>{
 const app=datei('app.js');
 assert.match(app,/const ctxB=\(\)=>\{const gesagt=new Set,lauf=alive;return\{[^\n]*fragen:l=>\{if\(lauf===alive\)fragen\(l\)\},vorschlag:\(t,f\)=>lauf===alive\?vorschlag\(t,f\):\(\)=>\{\}/,
  'ein verlassener Lauf zeigt nichts auf der neuen Seite');
 assert.match(app,/function start\(title,fn\)\{[^\n]*zgFr=null;zgFrMeld\(\);/);
 assert.match(app,/function zgFrMeld\(\)\{[^\n]*b\.hidden=!an;b\.ariaDisabled=String\(!\(an&&zgFr\.l\.length\)\)\}/,'steht, solange der Lauf ihn meldet; gesperrt ohne Fragen');
 assert.match(app,/sheet\('Coach fragen',/);assert.match(app,/f:fragenSheet/);
 assert.match(app,/function fragen\(l\)\{if\(l\.length\)zgSpr=null;/,'wie Knöpfe in #acts: Weiterspielen überspringt nicht über die nächste Stelle hinaus');
 assert.match(app,/const coLauf=async f=>\{const lebt=alive;fragen\(\[\]\);const q=await/,'der Knopf steht ab dem Start, nicht erst nach dem Laden');
 assert.match(app,/coach:coQuellen,fragen:l=>\{if\(id===run\)fragen\(l\)\},vorschlag:\(t,fn\)=>id===run\?vorschlag\(t,fn\):\(\)=>\{\}\},E\)/,'„Ausspielen“ der Vertiefung fragt auch');
 assert.match(app,/if\(id!==run\)return;zgFr=null;zgFrMeld\(\);/,'nach der Vertiefung ist der Knopf weg');
 assert.match(app,/function vorschlag\(t,fn\)\{const a=alive,[^\n]*\n b\.onclick=\(\)=>\{p\.remove\(\);if\(a!==alive\)return;hush\(\);fn\(\)\}/)});
