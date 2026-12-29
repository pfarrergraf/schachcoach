// ST.1: segments() setzt Sätze aus Satzteilen, Zugansagen und Zahlen zusammen – geprüft gegen einen gedachten Clip-Index
import test from 'node:test';import assert from 'node:assert/strict';import {segments,norm} from '../voice.js';
const Z=t=>norm(t),zug={Sf6:'Springer nach f6',d4:'Bauer nach d4',Lf4:'Läufer nach f4',d5:'Bauer nach d5',e5:'Bauer nach e5',e4:'Bauer nach e4',f7:'Bauer nach f7'};
const satz=['Der Gegner spielt','Diese Stellung kennst du auch über','oder','Dein Zug?','Zug','3','4','noch','Züge','auf','steht gut','Der Läufer zielt','Plan','a','ist besser als','b','die Felder','und'],
 H=new Set([...satz.map(Z),...Object.values(zug).map(Z),Z('Schach!')]),has=k=>H.has(k),seg=(t,h=has)=>{const at=[];const s=segments(t,h,at);return s&&{s,at}};
test('ST.1: Satzteil + Zug + Satzteil, Position je Baustein',()=>{
 assert.deepEqual(seg('Der Gegner spielt Sf6.'),{s:[Z('Der Gegner spielt'),Z(zug.Sf6)],at:[0,18]});
 const t='Der Gegner spielt e5 auf steht gut.';assert.equal(t.slice(21,24),'auf');assert.equal(t.slice(25),'steht gut.');
 assert.deepEqual(seg(t)?.at,[0,18,21,25]);
 // Schach als eigener Baustein, an derselben Position wie der Zug
 assert.deepEqual(seg('Der Gegner spielt Sf6+.'),{s:[Z('Der Gegner spielt'),Z(zug.Sf6),Z('Schach!')],at:[0,18,18]})});
test('ST.1: Zugfolgen ohne Zugnummern, auch mit …',()=>{
 assert.deepEqual(seg('Diese Stellung kennst du auch über 1.d4 Sf6 2.Lf4 d5.').s,[Z('Diese Stellung kennst du auch über'),...['d4','Sf6','Lf4','d5'].map(m=>Z(zug[m]))]);
 const t='Diese Stellung kennst du auch über 1.d4 d5 oder 1.d4 Sf6 2.Lf4 2...d5.',r=seg(t);
 assert.deepEqual(r.s,[Z('Diese Stellung kennst du auch über'),Z(zug.d4),Z(zug.d5),Z('oder'),Z(zug.d4),Z(zug.Sf6),Z(zug.Lf4),Z(zug.d5)]);
 assert.deepEqual(r.at.map(p=>t.slice(p).split(' ')[0]),['Diese','1.d4','d5','oder','1.d4','Sf6','2.Lf4','2...d5.']);
 assert.ok(!r.s.some(k=>/\b[12]\b/.test(k)),'keine Zugnummer gesprochen')});
test('ST.1: Zahlen als eigene Bausteine',()=>{
 assert.deepEqual(seg('Dein Zug? (Zug 3)'),{s:[Z('Dein Zug?'),'zug','3'],at:[0,10,15]});
 assert.deepEqual(seg('Noch 4 Züge.').s,['noch','4','züge'])});
test('ST.1: ganze Sätze gehen vor, auch vor dem alten Weg',()=>{const h=k=>has(k)||k==Z('Der Gegner spielt Sf6.')||k==Z('Noch 4 Züge.');
 assert.deepEqual(seg('Der Gegner spielt Sf6.',h).s,[Z('Der Gegner spielt Sf6.')]);assert.deepEqual(seg('Noch 4 Züge.',h).s,[Z('Noch 4 Züge.')]);
 // ein Satz mit Zug am Anfang bleibt beim bisherigen Weg (Zug + Rest)
 assert.deepEqual(seg('Sf6 steht gut.').s,[Z(zug.Sf6),Z('steht gut')])});
test('ST.1: fehlt ein Baustein, bleibt der ganze Text stumm – nie ein halber Satz',()=>{
 assert.equal(segments('Der Gegner spielt Sc6.',has),null);assert.equal(segments('Der Gegner spielt Sf6 und droht.',has),null);
 assert.equal(segments('Dein Zug? (Zug 5)',has),null);assert.equal(segments('Der Gegner spielt Sf6. Das ist neu.',has),null);
 const at=[];assert.equal(segments('Der Gegner spielt Sf6. Unbekannt.',has,at),null);assert.deepEqual(at,[],'at bleibt leer')});
test('ST.1: Felder sind keine Züge, „a“ und „b“ keine Felder',()=>{
 // nach einer Präposition oder einem Nomen ist e4 ein Feld: kein Clip "auf" + "Bauer nach e4"
 assert.equal(segments('Der Läufer zielt auf f7.',has),null);assert.equal(segments('Die Felder e4, d5 und f7.',has),null);
 assert.deepEqual(seg('Der Gegner spielt e5.').s,[Z('Der Gegner spielt'),Z(zug.e5)]);
 assert.deepEqual(seg('e4 e5').s,[Z(zug.e4),Z(zug.e5)]);
 // „a“ und „b“ als Wörter bleiben Wörter
 assert.deepEqual(seg('Plan a ist besser als b').s,[Z('Plan'),Z('a'),Z('ist besser als'),Z('b')]);
 // englische Figurbuchstaben sind keine Züge (Bf4 ist nicht der Bauernzug f4)
 assert.equal(segments('Der Gegner spielt Bf4.',has),null)});
