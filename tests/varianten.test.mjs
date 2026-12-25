import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawnSync} from 'node:child_process';import {pathToFileURL,fileURLToPath} from 'node:url';
import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';
import {texte,nr,zeile,sprich,liste,vVon,teile,schluessel,fp,auto,wichtig,ARTEN} from '../varianten.js';
const ROOT=fileURLToPath(new URL('..',import.meta.url)),VF=new URL('../varianten.json',import.meta.url),M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const EVANS='r1b1k1nr/pppp1ppp/2n2q2/b3P3/2B5/1Qp2N2/P4PPP/RNB2RK1 b kq - 0 9';

test('Zugnummern und Folgen in deutscher Notation',()=>{
 assert.equal(nr(EVANS,'Nxe5'),'9…Sxe5');assert.equal(nr(new Chess().fen(),'Nf3'),'1.Sf3');
 assert.equal(zeile(EVANS,['Nxe5','Re1','Ne7','Rxe5']),'9…Sxe5 10.Te1 Se7 11.Txe5');
 assert.equal(sprich('Spielt er 9…Sxe5?, folgt 10.Te1 Se7 11.Txe5.'),'Spielt er Sxe5, folgt Te1 Se7 Txe5.')});

test('Texte je Art: Chip, Buch-Satz, Coach-Text',()=>{
 const f=texte({z:'Nxe5 Re1 Ne7 Rxe5',art:'fehler',t:'Der Springer ist gefesselt.'},EVANS,'Qg6');
 assert.equal(f.chip,'Falle für ihn: 9…Sxe5?');assert.equal(f.satz,'Spielt er hier 9…Sxe5?, gerät er in eine Falle.');
 assert.equal(f.lang,'Spielt er 9…Sxe5?, folgt 10.Te1 Se7 11.Txe5. Der Springer ist gefesselt.');
 const g=texte({z:'Qf5 Nxc3 Nge7',art:'gegner',d:-13},EVANS,'Qg6');assert.equal(g.chip,'Wenn er 9…Df5 spielt');assert.match(g.lang,/ungefähr so stark wie 9…Dg6\.$/);
 const s=new Chess();for(const m of ['e4','e5','Nf3','Nc6','Bc4','Bc5'])s.move(m);
 const l=texte({z:'c3 Nf6 d3',art:'linie',d:0},s.fen(),'b4');assert.equal(l.chip,'4.c3 – andere Linie');assert.equal(l.satz,'Andere Linie: 4.c3 …, wir spielen aber 4.b4.');assert.equal(l.lang,'Andere Linie: 4.c3 Sf6 5.d3. Wir spielen aber 4.b4.');
 const b=new Chess();for(const m of ['e4','e5','Nf3','Nc6','Bc4','Nd4'])b.move(m);
 const t=texte({z:'Nxe5 Qg5 Nxf7 Qxg2',art:'falle',d:-300,e:-250},b.fen(),'Nxd4');assert.equal(t.chip,'Falle für dich: 4.Sxe5?');assert.match(t.lang,/^Spielst du 4\.Sxe5\?, folgt 4…Dg5 5\.Sxf7 Dxg2\. Die Widerlegung ist 4…Dg5\. Danach stehst du klar schlechter\.$/);
 const u=texte({z:'Nxe5 Qg5',art:'falle',d:-200,e:20},b.fen(),'Nxd4');assert.equal(u.chip,'Fehler: 4.Sxe5?');assert.match(u.lang,/Dein Vorteil ist damit weg\.$/);
 for(const x of [f,g,l,t,u])assert.ok(!/undefined|NaN|null/.test(x.chip+x.satz+x.lang),x.lang)});

test('Handgeschriebene Varianten zuerst, keine Dopplung, wichtigster Satz',()=>{
 assert.deepEqual(vVon(['Qg6','',{v:[{z:'a'}]}]),[{z:'a'}]);assert.deepEqual(vVon({m:'e4',v:[{z:'b'}]}),[{z:'b'}]);assert.deepEqual(vVon('e5'),[]);
 const l=liste(['Qg6','',{v:[{z:'Nxe5 Re1',art:'fehler',t:'x'}]}],[{z:'Nxe5 Re1 Ne7',art:'fehler',d:600},{z:'Qf5',art:'gegner',d:-10}]);
 assert.equal(l.length,2);assert.equal(l[0].t,'x');assert.equal(wichtig(l).t,'x');assert.equal(wichtig([{art:'gegner',d:0,z:'a'}]),null)});

test('Schlüssel, Teile und Fingerabdruck',()=>{const L=LESSONS.find(l=>l.id=='evans-main'),T=teile(L);
 assert.equal(schluessel('evans-main',0,17),'evans-main:17');assert.equal(schluessel('evans-main',2,13),'evans-main~2:13');
 assert.equal(T.length,1+[].concat(L.alt||[]).length);assert.equal(M(T[1].nodes[T[1].at]),M(L.alt[0].line[0]));
 assert.equal(fp(new Chess().fen()),fp('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 5 9'));
 const d={k:{a:{f:fp(EVANS),v:[{z:'Qf5'}]}}};assert.equal(auto(d,'a',EVANS).length,1);assert.equal(auto(d,'a',new Chess().fen()).length,0)});

test('varianten.json: aktuell, legal, unter 1 MB, alle Arten vertreten',{skip:!fs.existsSync(VF)},()=>{
 assert.ok(fs.statSync(VF).size<1e6);const D=JSON.parse(fs.readFileSync(VF)),n={};let alt=0;
 for(const L of LESSONS)teile(L).forEach((P,k)=>{const c=new Chess();P.nodes.forEach((x,ply)=>{const e=D.k[schluessel(L.id,k,ply)];
  if(e){if(e.f!=fp(c.fen()))alt++;else for(const v of e.v){assert.ok(ARTEN.includes(v.art));n[v.art]=(n[v.art]||0)+1;const d=new Chess(c.fen());for(const s of v.z.split(' '))assert.ok(d.move(s),v.z);
   const tx=texte(v,c.fen(),M(x));assert.ok(tx.chip&&tx.satz&&tx.lang);assert.ok(!/undefined|NaN/.test(tx.lang),tx.lang)}}c.move(M(x))})});
 assert.equal(alt,0,'veraltete Einträge: tools/varianten.py neu laufen lassen');for(const a of ARTEN)assert.ok(n[a]>0,a)});

test('check.mjs prüft v: Fallen müssen kosten, Art passend zum Knoten',()=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'v1-')),f=path.join(d,'les.mjs');
 const L=LESSONS.find(l=>l.id=='evans-main'),bad=structuredClone({...L,alt:undefined});
 bad.line[4]={...bad.line[4],v:[{z:'Bb5 a6',art:'falle',t:'Keine Falle.'}]};       // 3.Lb5 ist kein Fehler
 bad.line[5]=['Bc5','',{v:[{z:'Nf6 Ng5',art:'linie',t:'Falsche Art am Gegnerzug.'}]}];
 fs.writeFileSync(f,`export const LESSONS=${JSON.stringify([bad])};`);
 const r=spawnSync(process.execPath,['tools/check.mjs'],{cwd:ROOT,env:{...process.env,LF:pathToFileURL(f).href},encoding:'utf8'});fs.rmSync(d,{recursive:true,force:true});
 assert.equal(r.status,1,r.stdout);assert.match(r.stdout,/v falle kostet nur/);assert.match(r.stdout,/v Art passt nicht zum Knoten/)});
