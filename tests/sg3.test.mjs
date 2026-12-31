// SG.3: segments() nimmt den ganzen Clip zuerst, schneidet an Satzgrenzen und mitten im Satz nur, wenn sonst Stille wäre (gedachter Index)
import {test} from 'node:test';import assert from 'node:assert/strict';
import {segments,norm,sprechfassung} from '../voice.js';import {blase} from '../tools/ton-ganz.mjs';import {de} from '../explain.js';import * as Vt from '../vertiefung.js';
const idx=L=>{const H=new Set(L.map(norm));return k=>H.has(k)};

test('SG.3: drei ganze Sätze vor Zug + Rest über zwei Sätze (zwei Clips, aber ein Schnitt im Satz)',()=>{
 const t='Sf3 greift an. Danach fällt der Turm. Weiß steht besser.',has=idx(['Springer nach f3','greift an. Danach fällt der Turm. Weiß steht besser.','Sf3 greift an.','Danach fällt der Turm.','Weiß steht besser.']),at=[];
 assert.deepEqual(segments(t,has,at),['Sf3 greift an.','Danach fällt der Turm.','Weiß steht besser.'].map(norm));
 assert.deepEqual(at,[0,15,38]);assert.equal(blase(t,has).art,'saetze')});

test('SG.3: der Doppelpunkt schneidet wie ein Satzende (gleiche Clips wie mit Punkt), gezählt eigens; ganz bleibt vorn',()=>{
 const t='Gesucht war: exf4. Das gewinnt.',has=idx(['Gesucht war','Bauer schlägt f4','Das gewinnt.']),at=[];
 assert.deepEqual(segments(t,has,at),['Gesucht war','Bauer schlägt f4','Das gewinnt.'].map(norm));assert.deepEqual(at,[0,13,19]);assert.equal(blase(t,has).art,'doppelpunkt');
 assert.equal(blase('Gesucht war. exf4. Das gewinnt.',has).art,'saetze','dieselben Clips mit Punkt');
 assert.deepEqual(segments(t,idx(['Gesucht war','Bauer schlägt f4','Das gewinnt.','Gesucht war: exf4.'])),['Gesucht war: exf4.','Das gewinnt.'].map(norm),'weniger Clips');
 assert.equal(blase('Zug 3: Sf3 ist gut.',idx(['Zug','3','Springer nach f3','ist gut'])).art,'stuecke','Zahl und Zug im Satz bleiben Schnitte im Satz')});

test('SG.3: Sprechfassung – ein Urteil über den eben genannten Zug sagt „Das“',()=>{
 assert.equal(sprechfassung('Fast immer spielt Schwarz: Dxb2. Dxb2 ist ungenau.'),'Fast immer spielt Schwarz: Dxb2. Das ist ungenau.');
 assert.equal(sprechfassung('In sechs von hundert Partien spielt Schwarz: Lxf2+. Lxf2+ ist ein Fehler.'),'In sechs von hundert Partien spielt Schwarz: Lxf2+. Das ist ein Fehler.');
 const t=de(Vt.satzFehler({zug:'Qxb2',anteil:0.99,k:'u'},'w'));assert.equal(sprechfassung(t),'Fast immer spielt Schwarz: Dxb2. Das ist ungenau.');
 for(const u of ['Schwarz spielt: Dxb2. Lxf2 ist ein Fehler.','Lxf2 ist ein Fehler.','Gesucht war: Sf3. Sf3 deckt den Bauern auf e5.'])assert.equal(sprechfassung(u),u,'anderer Zug, kein Vorsatz, anderes Urteil');
 const has=idx(['Fast immer spielt Schwarz','Dame schlägt b2','Das ist ungenau.']);assert.equal(blase(sprechfassung(t),has).art,'doppelpunkt')});

test('SG.3: zwei Sätze in einem Clip vor zwei Clips an Satzgrenzen, ganz vor allem',()=>{
 const S=['Das ist ein Fehler.','Der Turm hängt.','Das ist ein Fehler. Der Turm hängt.'];
 assert.deepEqual(segments(S[2],idx(S)),[norm(S[2])]);
 assert.deepEqual(segments(S[2]+' Schade.',idx([...S,'Schade.','Das ist ein Fehler.','Der Turm hängt. Schade.'])).length,2)});

test('SG.3: mitten im Satz nur gegen Stille, dann mit den wenigsten Schnitten',()=>{
 const t='Deshalb war Lxd5 ein Fehler.',at=[];
 assert.deepEqual(segments(t,idx(['Deshalb war','Läufer schlägt d5','ein Fehler']),at),['Deshalb war','Läufer schlägt d5','ein Fehler'].map(norm));assert.deepEqual(at,[0,12,17]);
 assert.equal(segments(t,idx(['Deshalb war','Läufer schlägt d5','ein Fehler',t])).length,1);
 assert.equal(segments(t,idx(['Deshalb war','ein Fehler'])),null);
 // Satz ganz, der nächste nur in Stücken: der Schnitt im Satz bleibt im zweiten Satz
 const u='Das war knapp. Besser ist Sf3.',has=idx(['Das war knapp.','Besser ist','Springer nach f3']),bu=blase(u,has);
 assert.deepEqual(bu.k,['Das war knapp.','Besser ist','Springer nach f3'].map(norm));assert.equal(bu.art,'stuecke')});
