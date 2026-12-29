// VR.2: Rechnen des Baums ohne echte Engine (Ersatz-Engine), Fortsetzen, Sperrdatei, Fallen aus den Lektionen.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {Chess} from '../chess.js';import {epd} from '../vorrat.js';
import {daten,lektionsLinien,zwangslinien,kinder,stelle,rechne,lies,sperre,entsperre,repertoire,SYSTEME,TIEFE,TIEF,MULTI,ENTSCHIEDEN} from '../tools/vorrat.mjs';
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

test('Fallen des Londoner Systems: traps.json und beide Englund-Lektionen; an der Falle stehen beide Züge',()=>{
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
