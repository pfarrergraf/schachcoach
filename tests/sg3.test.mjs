// SG.3: segments() nimmt den ganzen Clip zuerst, schneidet an Satzgrenzen und mitten im Satz nur, wenn sonst Stille wäre (gedachter Index)
import {test} from 'node:test';import assert from 'node:assert/strict';
import {segments,norm} from '../voice.js';import {blase} from '../tools/ton-ganz.mjs';
const idx=L=>{const H=new Set(L.map(norm));return k=>H.has(k)};

test('SG.3: drei ganze Sätze vor Zug + Rest über zwei Sätze (zwei Clips, aber ein Schnitt im Satz)',()=>{
 const t='Sf3 greift an. Danach fällt der Turm. Weiß steht besser.',has=idx(['Springer nach f3','greift an. Danach fällt der Turm. Weiß steht besser.','Sf3 greift an.','Danach fällt der Turm.','Weiß steht besser.']),at=[];
 assert.deepEqual(segments(t,has,at),['Sf3 greift an.','Danach fällt der Turm.','Weiß steht besser.'].map(norm));
 assert.deepEqual(at,[0,15,38]);assert.equal(blase(t,has).art,'saetze')});

test('SG.3: der Doppelpunkt ist keine Satzgrenze',()=>{
 const t='Gesucht war: exf4. Das gewinnt. Weiß steht besser.',has=idx(['Gesucht war:','exf4. Das gewinnt. Weiß steht besser.','Gesucht war: exf4.','Das gewinnt.','Weiß steht besser.']);
 assert.deepEqual(segments(t,has),['Gesucht war: exf4.','Das gewinnt.','Weiß steht besser.'].map(norm));assert.equal(blase(t,has).art,'saetze')});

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
