import test from 'node:test';import assert from 'node:assert/strict';
import {de,speak,gain} from '../explain.js';
test('deutsche Notation',()=>{assert.equal(de('Nf3'),'Sf3');assert.equal(de('Bxf7+'),'Lxf7+');assert.equal(de('O-O-O'),'0-0-0');assert.equal(de('e8=Q#'),'e8=D#');assert.equal(de('Qh5 Ke7'),'Dh5 Ke7')});
test('Sprache',()=>{assert.equal(speak('Sxe5'),'Springer schlägt Eh fünf');assert.match(speak('0-0'),/kurze Rochade/)});
test('Gabel wird erkannt',()=>{const fen='r3k3/8/8/8/8/8/8/4K1N1 w - - 0 1';const g=gain(fen,['g1f3'],0);assert.ok(g.text.startsWith('Sf3'))});
test('Matt wird erkannt',()=>{const fen='6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1';assert.match(gain(fen,['a1a8'],9990).text,/matt/)});
