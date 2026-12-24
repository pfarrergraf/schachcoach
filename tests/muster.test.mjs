import test from 'node:test';import assert from 'node:assert/strict';
import {art,phase,ART} from '../muster.js';import {profil,quote} from '../profil.js';
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
test('Spielphase',()=>{assert.equal(phase(START),'auf');assert.equal(phase('8/5k2/8/8/8/3K4/4P3/8 w - - 0 50'),'end')});
test('Figur auf ein geschlagenes Feld gestellt ist ein Einsteller',()=>{const f='rnbqkbnr/ppp1pppp/8/3p4/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 2';assert.equal(art(f,'Ne5',{cp:20,pv:['d2d4']},{cp:300,pv:['b8d7']}) in ART,true);assert.equal(art('rnbqkbnr/pppp1ppp/8/4p3/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 2','Ng5',{cp:20,pv:['d2d4']},{cp:320,pv:['d8g5']}),'einsteller')});
test('Jede Fehlerart hat Name und Erklärung',()=>{for(const v of Object.values(ART))assert.ok(v[0]&&v[1])});
test('Profil und Quote zählen nur langsame Partien',()=>{const K=[1,2,3].map(i=>({id:'g'+i,at:i,sp:'rapid',v:'standard',n:1,mx:0,win:'w',me:'w'}));K.push({id:'b',at:4,sp:'bullet',v:'standard',n:1,mx:0,win:'w',me:'w'});const F=[{id:'g1',at:1,sp:'rapid',art:'drohung',ph:'mitte'},{id:'b',at:4,sp:'bullet',art:'drohung',ph:'mitte'}];const p=profil(K,F);assert.equal(p.n,3);assert.equal(p.fehler,1);const q=quote(K,F,'',0);assert.equal(q.n,3);assert.ok(Math.abs(q.q-1/3)<1e-9)});
