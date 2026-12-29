import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {epd,K} from '../vorrat.js';
import {zaehle,repertoire,ersatz,SYSTEME,TIEFE,TIEF,MULTI,MAXPLY,FADEN,CACHE} from '../tools/vorrat.mjs';
const J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D={H:J('human.json'),E:J('elite.json'),B:J('book.json'),T:J('traps.json'),R:J('repertoire.json')};
const fenNach=s=>{const c=new Chess;for(const m of s.split(' ').filter(Boolean))c.move(m);return c.fen()};

test('Vorgaben aus TASKS.md (VR.2, VR.3): Tiefe 24 mit drei Varianten, 30 an Schlüsselstellen, bis Zug 14, 16 Fäden, Zwischenstand außerhalb des Repositorys',()=>{
 assert.equal(TIEFE,24);assert.equal(TIEF,30);assert.equal(MULTI,3);assert.equal(MAXPLY,28);assert.ok(FADEN<=16);
 assert.deepEqual(Object.keys(SYSTEME),['london','caro','slaw','ital','ander']);assert.ok(!CACHE.startsWith(new URL('..',import.meta.url).pathname))});

test('Repertoire als Abbildung: eigener Zug je Stellung',()=>{
 const w=repertoire(D.R.weiss),b=repertoire(D.R.schwarz);
 assert.equal(w.get(epd(fenNach(''))),'d4');assert.equal(w.get(epd(fenNach('d4 d5'))),'Bf4');assert.equal(b.get(epd(fenNach('e4'))),'c6')});

test('Zählen ohne Engine: London samt Englund-Gambit, Gegnerzüge ab 2 %, eigene Züge aus dem Repertoire, Fallen',()=>{
 const Z=zaehle('london',D),w=repertoire(D.R.weiss);
 assert.ok(Z.k.has(epd(fenNach('d4 e5'))),'Englund-Gambit fehlt');assert.ok(Z.fallen.length>=2);
 for(const [e,x] of Z.k){if(x.ply>=MAXPLY)continue;
  if(x.eigen){const r=w.get(e);if(r&&!x.falle)assert.deepEqual(x.z,[r],e)}
  else for(const [m,a] of D.H[e]?.[1]||[])if(a>=K.ANTEIL_MIN)assert.ok(x.z.includes(m),e+' '+m)}
 assert.ok(!Z.k.has(epd(fenNach('d4 d5 c4'))),'Damengambit gehört nicht zum Londoner System')});

test('Größenschätzung: Ersatzpaket hat die gezählte Form und bleibt bei Slawisch unter 600 kB (gzip)',()=>{
 const Z=zaehle('slaw',D),g=ersatz(Z,D);assert.ok(g.stellungen>=Z.k.size);assert.ok(g.gzip<600e3&&g.gzip<g.roh)});
