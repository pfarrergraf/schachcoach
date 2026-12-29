// VR.2: Rechnen des Baums ohne echte Engine (Ersatz-Engine), Fortsetzen, Sperrdatei, Fallen aus den Lektionen.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {Chess} from '../chess.js';import * as Vr from '../vorrat.js';const {epd}=Vr;
import {packe,abdeckung,daten,lektionsLinien,zwangslinien,kinder,stelle,rechne,lies,sperre,entsperre,repertoire,SYSTEME,TIEFE,TIEF,MULTI,ENTSCHIEDEN} from '../tools/vorrat.mjs';
const D=await daten();
const fenNach=s=>{const c=new Chess;for(const m of s.split(' ').filter(Boolean))c.move(m);return c.fen()};
const tmp=()=>fs.mkdtempSync(path.join(os.tmpdir(),'vorrat-'));
// Ersatz-Engine: die ersten `multi` legalen Züge mit festen Werten; zählt Aufrufe je Tiefe
const ersatzEngine=(cp=[20,10,-5])=>{const n={};return{n,analyse:async(fen,{depth,multi=1})=>{n[depth]=(n[depth]||0)+1;
 const L=new Chess(fen).moves({verbose:true}).slice(0,multi);return L.map((m,i)=>({cp:cp[i]??-50,pv:[m.lan],depth}))}}};

test('Lektionslinien: Englund-Gambit mit Hauptlinie, falschem Zug samt Strafe und Nebenlinien, alle legal',()=>{
 const L=D.L.find(l=>l.id=='englund'),z=lektionsLinien(L).map(l=>l.join(' '));
 assert.ok(z.includes('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#'),'Mattfalle fehlt');
 const N=lektionsLinien(D.L.find(l=>l.id=='englund-nebenwege')).map(l=>l.join(' '));
 assert.ok(N.some(l=>l.startsWith('d4 e5 dxe5 Bc5 Nf3 d6 exd6 Ne7 dxe7 Bxf2+')),'Falle ...Lxf2+ fehlt');
 assert.ok(N.some(l=>l.startsWith('d4 e5 dxe5 f6')),'Nebenlinie ...f6 fehlt')});

test('Fallen je System: traps.json und Lektionen außer main, deren Linie zum Repertoire passt; an der Falle stehen beide Züge',()=>{
 assert.deepEqual(zwangslinien('london',D).fallen.filter(f=>/Englund/.test(f)).length,2);assert.ok(!zwangslinien('london',D).fallen.some(f=>/Lasker|Damengambit/.test(f)));
 assert.ok(zwangslinien('caro',D).fallen.some(f=>/Ersticktes Matt/.test(f)));assert.ok(zwangslinien('slaw',D).fallen.some(f=>/f5/.test(f)));
 assert.ok(zwangslinien('ital',D).fallen.some(f=>/Blackburne/.test(f)));
 const {fallen,zwang}=zwangslinien('london',D);assert.ok(fallen.length>=4);assert.ok(fallen.some(f=>/Mattfalle/.test(f)));
 const z=zwang.get(epd(fenNach('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2')));assert.ok(z.has('Nc3')&&z.has('Bc3'))});

test('Kinder: Linie endet ab ±ENTSCHIEDEN und am Halbzug-Ende, Fallenlinien laufen weiter',()=>{
 const S=SYSTEME.london,rep=repertoire(D.R.weiss),{zwang}=zwangslinien('london',D),ctx={S,rep,H:D.H,zwang,ply:4};
 const r=cp=>({l:[{cp,pv:['g1f3'],depth:TIEFE}]});
 const ruhig=fenNach('d4 Nf6 Bf4 g6');assert.deepEqual(kinder(ruhig,r(30),ctx),[rep.get(epd(ruhig))]);
 assert.deepEqual(kinder(ruhig,r(ENTSCHIEDEN),ctx),[]);assert.deepEqual(kinder(ruhig,r(30),{...ctx,ply:28}),[]);
 const falle=fenNach('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2');
 assert.deepEqual(kinder(falle,r(500),{...ctx,ply:10}).sort(),['Bc3','Nc3']);
 const geg=fenNach('d4');const k=kinder(geg,r(-20),{...ctx,ply:1});// Gegner: alle Züge ab 2 % und die beste Verteidigung
 for(const [m,a] of D.H[epd(geg)][1])if(a>=.02)assert.ok(k.includes(m),m);assert.ok(k.includes('Nf6'))});

test('Rechnen mit Ersatz-Engine: Tiefe 30 an Fallen, Fortsetzen ohne neue Rechnung, abgebrochene Zeile wird übersprungen',async()=>{
 const dir=tmp(),datei=path.join(dir,'london.jsonl'),E=ersatzEngine();
 const a=await rechne('london',D,{E,datei,maxply:3});assert.ok(a.neu>10);assert.ok(E.n[TIEF]>0,'keine Tiefe 30 an Fallen');
 const M=lies(datei);assert.equal(M.size,a.neu);
 for(const r of M.values()){assert.ok(r.t==TIEFE||r.t==TIEF);assert.ok(r.l.length<=MULTI);assert.equal(typeof r.ply,'number')}
 assert.ok(M.has(epd(fenNach('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2'))),'Fallenlinie nicht bis zum Ende gerechnet');
 fs.appendFileSync(datei,'{"v":1,"e":"rnbqkbnr/pp');// Abbruch mitten in der Zeile
 const E2=ersatzEngine(),b=await rechne('london',D,{E:E2,datei,maxply:3});assert.equal(b.neu,0);assert.equal(Object.keys(E2.n).length,0);
 // Stellung, die erst später auf eine Fallenlinie kommt: mit Tiefe 24 gespeichert -> neu mit Tiefe 30
 const fe=epd(fenNach('d4 e5 dxe5 Nc6')),alt={...lies(datei).get(fe),t:TIEFE};fs.appendFileSync(datei,'\n'+JSON.stringify(alt)+'\n');
 assert.equal(lies(datei).get(fe).t,TIEFE);const E3=ersatzEngine(),c=await rechne('london',D,{E:E3,datei,maxply:3});
 assert.equal(c.neu,1);assert.equal(E3.n[TIEF],1);assert.equal(lies(datei).get(fe).t,TIEF);
 fs.rmSync(dir,{recursive:true})});

test('Knappe eigene Stellung: Tiefe 30; klarer Abstand bleibt bei Tiefe 24; häufige Züge außerhalb der Varianten nachgerechnet',async()=>{
 const S=SYSTEME.london,rep=repertoire(D.R.weiss),{zwang}=zwangslinien('london',D),ctx={S,rep,H:D.H,zwang},fen=fenNach('d4 Nf6');
 const E=ersatzEngine([20,15,0]),r=await stelle(E,fen,ctx);assert.equal(r.t,TIEF);assert.equal(E.n[TIEF],1);
 const F=ersatzEngine([60,10,0]),q=await stelle(F,fen,ctx);assert.equal(q.t,TIEFE);assert.equal(F.n[TIEF]||0,0);
 const haeufig=D.H[epd(fen)][1].filter(([m,a])=>a>=.02&&m!=rep.get(epd(fen))).map(([m])=>m);assert.ok(haeufig.length);
 for(const m of haeufig)assert.ok(q.x?.[m]&&q.x[m].depth==TIEFE-1,m);
 const g=ersatzEngine([20,15,0]),o=await stelle(g,fenNach('d4'),ctx);assert.equal(o.x,undefined)});

test('Sperrdatei: lebender Prozess sperrt, toter wird übernommen',()=>{
 const dir=tmp(),f=path.join(dir,'x.lock');fs.writeFileSync(f,String(process.ppid));assert.equal(sperre(f),false);
 fs.writeFileSync(f,'2147483646');assert.equal(sperre(f),true);assert.equal(+fs.readFileSync(f,'utf8'),process.pid);
 entsperre(f);assert.ok(!fs.existsSync(f));fs.rmSync(dir,{recursive:true})});

test('Packen aus dem Zwischenstand: Format aus vorrat.js, Folge nur ohne Kind im Paket, Falle nur am Fallenzug, Abfragen gehen',async()=>{
 const dir=tmp(),datei=path.join(dir,'london.jsonl');await rechne('london',D,{E:ersatzEngine(),datei,maxply:3});
 const P=packe('london',D,lies(datei),{erzeugt:'2026-12-29'});assert.equal(P.v,Vr.V);assert.equal(P.seite,'w');assert.ok(Object.keys(P.k).length>10);
 for(const [e,x] of Object.entries(P.k)){assert.equal(typeof x.e[1],'number',e);const fen=e+' 0 1';
  if(x.z.length)assert.equal(x.z[0].k,'b',e);for(const z of x.z){assert.ok(z.d>=0&&z.t>0&&'bgsuf'.includes(z.k),e+' '+z.m);
   const h=D.H[e]?.[1]?.find(y=>y[0]==z.m);if(z.a!==undefined)assert.equal(z.a,h[1]);else assert.ok(!h,e+' '+z.m+' ohne Anteil');
   const d=new Chess(fen);d.move(z.m);if(P.k[epd(d.fen())])assert.equal(z.f,undefined,e+' '+z.m);
   if(z.f){const c=new Chess(d.fen());for(const m of z.f.split(' '))c.move(m)}}}
 const start=P.k[epd(new Chess().fen())];assert.ok(!start.z.some(z=>z.fa),'Falle am ersten Zug');assert.ok(start.z.find(z=>z.m=='d4').rep);
 const falle=fenNach('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2');assert.match(P.k[epd(falle)].z.find(z=>z.m=='Bc3').fa,/Mattfalle/);
 const u=Vr.einordnen(P,falle,'Bc3'),nachBc3=fenNach('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3');// Kind im Paket: Folge aus dem Baum
 assert.match(u.fa,/Mattfalle/);assert.ok(P.k[epd(nachBc3)]);assert.equal(u.f[0],Vr.bester(P,nachBc3).m);
 assert.ok(Vr.weiter(P,fenNach('d4')).length>=3);fs.rmSync(dir,{recursive:true})});

test('Abdeckung: eigene Züge tragen alles weiter, Gegnerzüge ihren Anteil, entschiedene Linien getrennt',()=>{
 const f=s=>epd(fenNach(s)),z=(m,o={})=>({m,k:'b',d:0,t:24,...o});
 const P={v:1,id:'probe',seite:'w',k:{[f('')]:{e:[20,24],z:[z('d4',{rep:1})]},
  [f('d4')]:{e:[20,24],z:[z('d5',{a:.6,n:6}),z('Nf6',{k:'g',d:5,a:.3,n:3}),z('e6',{k:'g',d:5,a:.1,n:1,f:'c4'})]},
  [f('d4 d5')]:{e:[20,24],z:[z('Bf4',{rep:1})]},[f('d4 Nf6')]:{e:[400,24],z:[z('c4',{f:'e6'})]},[f('d4 d5 Bf4')]:{e:[20,24],z:[]}}};
 assert.deepEqual(abdeckung(P,[1,2]),{1:{weiter:.9,entschieden:0},2:{weiter:0,entschieden:.3}});
 // ohne Statistik (kein Zug mit Anteil): alles an den Zug des Baums, Wert ist eine obere Schranke
 P.k[f('d4 d5 Bf4')]={e:[20,24],z:[z('e6'),z('Nf6',{k:'g',d:3})]};P.k[f('d4 d5 Bf4 e6')]={e:[20,24],z:[]};P.k[f('d4 d5 Bf4 Nf6')]={e:[20,24],z:[]};
 assert.deepEqual(abdeckung(P,[2]),{2:{weiter:.6,entschieden:.3,schranke:true}})});
