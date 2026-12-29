// VR.3 Rest: Teilsystem „Gegen Nebenzüge“ ohne feste Startzüge. An der Wurzel nur die Züge des Systems aus repertoire.json,
// Anteile aus human.json (Partien nach dem Zug) bezogen auf das System; keine Caro-Kann- oder Slawisch-Fallen.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {Chess} from '../chess.js';import * as Vr from '../vorrat.js';const {epd,K}=Vr;
import {daten,hVon,wurzelVon,kontext,zwangslinien,zaehle,kinder,rechne,packe,pruefe,abdeckung,SYSTEME} from '../tools/vorrat.mjs';
const D=await daten();
const fenNach=s=>{const c=new Chess;for(const m of s.split(' ').filter(Boolean))c.move(m);return c.fen()};
const W=epd(fenNach('')),R=D.R.schwarz,I=R.systeme.findIndex(s=>s.id=='ander'),G=R.k[R.wurzel].g.filter(x=>R.k[x.n]?.s===I).map(x=>x.m);

test('Wurzel des Teilsystems: nur seine Züge, Anteile aus human.json bezogen auf das System',()=>{
 assert.equal(SYSTEME.ander.seite,'b');assert.equal(wurzelVon('ander'),W);assert.equal(wurzelVon('caro'),null);
 for(const id of ['london','caro','slaw','ital'])assert.equal(hVon(id,D),D.H,id);
 const H=hVon('ander',D),[N,L]=H[W],ms=L.map(([m])=>m);
 assert.ok(!ms.includes('e4')&&!ms.includes('d4'));assert.ok(['Nf3','c4','e3','g3','b3','f4'].every(m=>ms.includes(m)));
 assert.ok(ms.every(m=>G.includes(m)),'Zug außerhalb des Systems');
 const n=m=>D.H[epd(fenNach(m))][0];assert.equal(N,ms.reduce((a,m)=>a+n(m),0));
 for(const [m,a] of L)assert.equal(a,+(n(m)/N).toFixed(4),m);assert.ok(Math.abs(L.reduce((a,[,x])=>a+x,0)-1)<.002);
 assert.equal(H[epd(fenNach('c4'))],D.H[epd(fenNach('c4'))],'übrige Stellungen wie human.json')});

test('Fallen: nichts aus Caro-Kann, Slawisch oder dem Londoner System',()=>{
 const {fallen,zwang}=zwangslinien('ander',D),car=new Set(zwangslinien('caro',D).fallen),sl=new Set(zwangslinien('slaw',D).fallen);
 assert.ok(!fallen.some(f=>car.has(f)||sl.has(f)),fallen.join(', '));
 for(const m of zwang.get(W)?.keys()||[])assert.ok(G.includes(m),m)});

test('Zählen: an der Wurzel die Züge ab 2 % des Systems, nie 1.e4 oder 1.d4',()=>{
 const Z=zaehle('ander',D,{maxply:6}),H=hVon('ander',D),r=Z.k.get(W);
 assert.deepEqual([...r.z].sort(),H[W][1].filter(([,a])=>a>=K.ANTEIL_MIN).map(([m])=>m).sort());
 assert.ok(!r.z.includes('h3')&&!r.z.includes('a3'));
 assert.ok(!Z.k.has(epd(fenNach('e4')))&&!Z.k.has(epd(fenNach('d4'))));
 assert.ok(Z.k.has(epd(fenNach('c4 c6'))),'Repertoirezug gegen 1.c4 fehlt')});

test('Kinder an der Wurzel: bester Zug der Engine außerhalb des Systems entfällt',()=>{
 const ctx=kontext('ander',D),r=uci=>({l:[{cp:20,pv:[uci],depth:20}]}),fen=fenNach('');
 const a=kinder(fen,r('e2e4'),{...ctx,ply:0});assert.ok(!a.includes('e4'));assert.ok(a.includes('Nf3')&&a.includes('c4'));
 assert.ok(kinder(fen,r('h2h3'),{...ctx,ply:0}).includes('h3'),'beste Verteidigung im System bleibt');
 // ohne Teilsystem unverändert: beste Verteidigung wird angehängt
 const b=kinder(fenNach('c4'),r('e7e5'),{...ctx,ply:1});assert.equal(b.length,1)});

test('Rechnen und Packen mit Ersatz-Engine: Paket besteht den Wächter, Anteile an der Wurzel innerhalb des Systems',async()=>{
 const E={size:4,analyse:async(fen,{depth,multi=1})=>new Chess(fen).moves({verbose:true}).slice(0,multi).map((m,i)=>({cp:[20,10,-5][i]??-50,pv:[m.lan],depth}))};
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vorrat-ander-')),datei=path.join(dir,'ander.jsonl');
 try{await rechne('ander',D,{E,datei,maxply:2});const M=new Map(fs.readFileSync(datei,'utf8').trim().split('\n').map(z=>JSON.parse(z)).map(r=>[r.e,r]));
  const P=packe('ander',D,M);assert.deepEqual(pruefe(P,D),[]);
  const w=P.k[W];assert.equal(w.p,hVon('ander',D)[W][0]);
  for(const z of w.z)if(z.a)assert.ok(G.includes(z.m),z.m);
  const s=Vr.weiter(P,fenNach('')).map(z=>z.m);assert.ok(s.includes('Nf3')&&s.includes('c4')&&!s.includes('e4'));
  const L=w.z.filter(z=>z.a>=K.ANTEIL_MIN);assert.ok(Math.abs(L.reduce((a,z)=>a+z.a,0)-1)<.05,'Anteile nicht auf das System bezogen');
  for(let i=0;i<20;i++)assert.ok(G.includes(Vr.ziehe(P,fenNach(''),()=>i/20).m));
  assert.ok(abdeckung(P,[1])[1].weiter>.9,'Abdeckung an der Wurzel nicht auf das System bezogen')}
 finally{fs.rmSync(dir,{recursive:true,force:true})}});
