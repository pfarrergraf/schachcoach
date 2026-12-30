// DL.1: Fesselung nur vor dem König oder wenn das Schlagen der hinteren Figur wirklich Material gewinnt (widerlegung.js, fesselbar).
import test from 'node:test';import assert from 'node:assert/strict';
import * as Wl from '../widerlegung.js';import * as Co from '../coachpartie.js';

const pins=(fen,san)=>Wl.bausteine(fen,san).filter(b=>b.t=='fesselt');
const LF4='rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2';

test('1.d4 Sf6 2.Lf4: c7 ist nicht an b8 gefesselt (Turm a8 deckt den Springer), der Satz bleibt wahr',()=>{
 assert.deepEqual(pins(LF4,'Bf4'),[]);
 assert.equal(Wl.pruefe(LF4,'Bf4',{t:'fesselt',f:'f4',z:'c7',h:'b8'}),false);
 const s=Co.zugSatz(LF4,'Bf4');assert.doesNotMatch(s,/fessel/);assert.equal(s,'Bf4 greift den Bauern auf c7 an.')});

test('echte Fesselung an die Dame und an den König',()=>{
 assert.deepEqual(pins('rnbqkb1r/pppp1ppp/4pn2/8/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4','Bg5'),[{t:'fesselt',f:'g5',z:'f6',h:'d8'}]);
 assert.deepEqual(pins('rnbqkb1r/pppp1ppp/4pn2/8/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 3','Bb4'),[{t:'fesselt',f:'b4',z:'c3',h:'e1'}]);
 assert.equal(Co.zugSatz('rnbqkb1r/pppp1ppp/4pn2/8/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4','Bg5'),'Bg5 fesselt den Springer auf f6 an die Dame.')});

test('Spieß: König vorn, Dame dahinter, ist keine Fesselung',()=>{const f='7q/8/8/7k/8/8/K7/R7 w - - 0 1';
 assert.deepEqual(pins(f,'Rh1+'),[]);assert.ok(Wl.bausteine(f,'Rh1+').some(b=>b.t=='schach'))});

test('Turm gegen Springer vor Turm: nur, wenn der hintere Turm ungedeckt ist',()=>{
 assert.deepEqual(pins('4r1k1/8/8/4n3/8/8/8/R5K1 w - - 0 1','Re1'),[{t:'fesselt',f:'e1',z:'e5',h:'e8'}]);
 assert.deepEqual(pins('4rk2/8/8/4n3/8/8/8/R5K1 w - - 0 1','Re1'),[])});

test('Bauer vorn: vor der Dame ja, vor dem Turm nein',()=>{
 assert.deepEqual(pins('4k3/4q3/3p4/8/8/8/8/4B2K w - - 0 1','Bb4'),[{t:'fesselt',f:'b4',z:'d6',h:'e7'}]);
 assert.deepEqual(pins('4k3/4r3/3p4/8/8/8/8/4B2K w - - 0 1','Bb4'),[]);
 // Dame gegen Bauer vor gedeckter Dame: Schlagen wäre nur ein Damentausch
 assert.deepEqual(pins('rnbqkbnr/ppp1pppp/8/8/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 0 2','Qd6'),[])});
