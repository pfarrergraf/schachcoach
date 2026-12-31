// Ansage „Gegen mich spielen“: jedes Kapitel nennt seine eigene Eröffnung, auch in der Tonliste.
import test from 'node:test';import assert from 'node:assert/strict';
import {satz,texte} from '../kapitel.js';import {KAPITEL as V} from '../kapitel/vorstoss.js';import {KAPITEL as G} from '../kapitel/goering.js';
test('Vorstoß sagt Caro-Kann, Göring sagt Göring-Gambit',()=>{
 assert.equal(satz(V).du_b,'Ich spiele Weiß. Spiel du Caro-Kann.');assert.equal(satz(V).du_w,'Jetzt bist du Weiß, und ich spiele Caro-Kann.');
 assert.equal(satz(G).du_w,'Ich spiele Schwarz. Spiel du das Göring-Gambit.');assert.equal(satz(G).du_b,'Jetzt bist du Schwarz, und ich spiele das Göring-Gambit.');
 const t=texte(G);assert.ok(t.includes(satz(G).du_w)&&t.includes(satz(G).du_b));assert.ok(!t.some(x=>/Caro-Kann/.test(x)))});
