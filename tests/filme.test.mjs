import test from 'node:test';import assert from 'node:assert/strict';import {FILME,WERT,zeichen,verlust,laenge,zugZeile} from '../tools/filme.mjs';import {bilder} from '../folgen.js';
// Drehbücher der Videos. Beim Laden werden alle Züge gespielt, ein illegaler Zug bricht schon dort ab.
test('Filme: 100 Stück, eindeutig, jedes passt in ein Kurzvideo',()=>{assert.equal(FILME.length,100);assert.equal(new Set(FILME.map(f=>f.id)).size,100);assert.equal(new Set(FILME.map(f=>f.titel)).size,100);
 for(const F of FILME){assert.ok(F.titel&&F.kurz&&F.buch,F.id);assert.ok(laenge(F)<178,`${F.id}: ${laenge(F)} s`);assert.ok(bilder(F).some(b=>b.text),F.id)}});
test('Filme: Bewertung zu jedem Bild, Zeichen passen zum Verlust, grobe Fehler bleiben nicht stumm',()=>{const f=[];
 for(const F of FILME){const P=bilder(F);for(const[i,b]of P.entries()){if(!WERT[b.fen]){f.push(`${F.id}: ohne Bewertung ${b.fen}`);continue}if(!b.zug)continue;const v=verlust(b.zug),w=`${F.id} ${b.zug.san}${b.m} verliert ${v.toFixed(1)}`;
  if(b.m.includes('?')?v<3||b.m=='??'&&v<14:v>6.5&&!/stärker wäre/.test(P.slice(i).find(x=>x.text).text))f.push(w); // außer der Text nennt den stärkeren Zug
  if(b.zug.color==F.side&&v>=10&&!b.text&&!P[i+1]?.text&&b.neben==0)f.push('stumm: '+w)}}
 assert.deepEqual(f,[])});
test('Filme: keine englische Notation, Zugzeile mit Nummern',()=>{const re=/(?<![\wäöü])(?:[NBQR][a-h]?[1-8]?x?[a-h][1-8]|O-O)/,s=FILME.flatMap(F=>[F.titel,F.kurz,...bilder(F).flatMap(b=>[b.text,zugZeile(b.h)])]);assert.deepEqual(s.filter(x=>re.test(x)),[])});
