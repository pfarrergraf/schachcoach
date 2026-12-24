import test from 'node:test';import assert from 'node:assert/strict';
import {art,phase,ART} from '../muster.js';import {verdichte,quote,denkName} from '../meine.js';
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
test('Spielphase',()=>{assert.equal(phase(START),'auf');assert.equal(phase('8/5k2/8/8/8/3K4/4P3/8 w - - 0 50'),'end')});
test('Figur auf ein geschlagenes Feld gestellt ist ein Einsteller',()=>{const f='rnbqkbnr/ppp1pppp/8/3p4/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 2';assert.equal(art(f,'Ne5',{cp:20,pv:['d2d4']},{cp:300,pv:['b8d7']}) in ART,true);assert.equal(art('rnbqkbnr/pppp1ppp/8/4p3/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 2','Ng5',{cp:20,pv:['d2d4']},{cp:320,pv:['d8g5']}),'einsteller')});
test('Jede Fehlerart hat Name und Erklärung',()=>{for(const v of Object.values(ART))assert.ok(v[0]&&v[1])});
test('Profil und Quote zählen nur langsame Partien',()=>{const K=[1,2,3].map(i=>({id:'g'+i,at:i,sp:'rapid',v:'standard',n:1,mx:0,win:'w',me:'w'}));K.push({id:'b',at:4,sp:'bullet',v:'standard',n:1,mx:0,win:'w',me:'w'});const F=[{id:'g1',at:1,sp:'rapid',art:'drohung',ph:'mitte'},{id:'b',at:4,sp:'bullet',art:'drohung',ph:'mitte'}];const p=verdichte(K,F);assert.equal(p.n,3);assert.equal(p.fehler,1);const q=quote(K,F,'',0);assert.equal(q.n,3);assert.ok(Math.abs(q.q-1/3)<1e-9)});
import {MATTS,zufall,reicht} from '../matt.js';import {regel} from '../meine.js';import {Chess} from '../chess.js';
test('Mattprüfung: Zufallsstellungen sind gültig und haben genug Material',()=>{for(const M of MATTS)for(let i=0;i<60;i++){const c=new Chess(zufall(M));assert.equal(c.turn(),'w');assert.ok(reicht(c));assert.ok(!c.inCheck());assert.equal(c.board().flat().filter(Boolean).length,2+M.f.length)}});
test('Regeln aus Partien: Stopp, Zugabe, lange Partie, Wertung',()=>{const T=Date.UTC(2026,0,10,12),D=864e5,v=(at,o={})=>({at,sp:'rapid',me:'w',win:'b',inc:10,t0:900,el:2010,...o});
 assert.equal(regel('stopp',[v(T),v(T+1e5)],7,T-D,T+9*D)[0],7);assert.equal(regel('stopp',[v(T),v(T+1e5),v(T+2e5)],7,T-D,T+3*D)[0],2);
 assert.equal(regel('inkrement',[v(T,{inc:0})],30,T-D,T+4*D)[0],4);assert.equal(regel('inkrement',[v(T,{hb:true})],30,T-D,T+4*D)[0],4);
 assert.equal(regel('lang',[v(T,{t0:1800}),v(T)],1,0)[0],1);assert.equal(regel('wertung',[v(1),v(2,{el:1990}),v(3),v(4)],20,0)[0],2)});

import {deName} from '../meine.js';
test('Eröffnungsnamen auf Deutsch, Unbekanntes bleibt stehen',()=>{assert.equal(deName('Weiß: Sicilian Defense'),'Sizilianisch mit Weiß');assert.equal(deName('Schwarz: Foo'),'Foo mit Schwarz')});

test('Fehlerarten aus eigenen Partien als Denkfehler des Profils',()=>{assert.equal(denkName('einsteller'),'Figur ungedeckt gelassen');assert.equal(denkName('drohung'),'Drohung nicht geprüft');assert.equal(denkName('matt'),'Schach/Schlagzug des Gegners übersehen');assert.equal(denkName('chance'),ART.chance[0])});
