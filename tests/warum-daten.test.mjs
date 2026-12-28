// WA.2: warum.json für den Piloten. Liest nur die erzeugten Dateien; Stockfish läuft hier nicht (tools/warum.mjs).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {LESSONS} from '../lessons.js';import * as Wa from '../warum.js';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const H=lies('human.json'),D=lies('warum.json'),W=lies('warum-wert.json'),NOT=lies('tools/warum-notizen.json');
const P=Wa.PILOT.map(id=>LESSONS.find(l=>l.id==id)),KA=Wa.karten(P);

test('jeder eigene Zug der drei Lektionen hat warum, nicht und plan',()=>{
 assert.equal(D.v,Wa.V);assert.equal(KA.length,59);assert.deepEqual(Object.keys(D.e).sort(),KA.map(k=>k.id).sort());
 for(const k of KA){const e=Wa.eintrag(D,k.fen,k.soll);assert.ok(e,k.id);
  assert.ok(e.warum?.length>0,k.id+': warum');assert.ok(Array.isArray(e.nicht)&&e.nicht.length>=1,k.id+': nicht (nie leer, wa-q2)');assert.ok(e.plan?.s,k.id+': plan')}});

test('jeder Eintrag besteht die Prüfung gegen Brett, Wert und Lektion',()=>{
 for(const k of KA){const F=Wa.pruefeEintrag(Wa.eintrag(D,k.fen,k.soll),{fen:k.fen,soll:k.soll,wert:W.e[k.epd],human:H,P:Wa.plan(P,k.id)});
  assert.deepEqual(F,[],k.id)}});

test('jede Folge ist mit Tiefe 18 oder mehr belegt, Werte nur für die Stellungen des Piloten',()=>{
 assert.equal(W.v,Wa.V);assert.deepEqual(Object.keys(W.e).sort(),[...new Set(KA.map(k=>k.epd))].sort());
 for(const [epd,w] of Object.entries(W.e)){assert.ok(w.t>=Wa.K.TIEFE_MIN,epd);
  for(const [san,[cp,...f]] of Object.entries(w.z)){assert.ok(Number.isInteger(cp),san);assert.ok(Wa.spielbar(epd+' 0 1',[san,...f]),epd+' '+san)}}
 let n=0;for(const e of Object.values(D.e))for(const x of e.nicht){n++;assert.ok(x.f.length>=Wa.K.FOLGE_MIN&&x.f.length<=Wa.K.FOLGE_MAX,x.m)}
 assert.ok(n>=40,'zu wenige andere Züge: '+n)});

test('Notizen passen zu den Einträgen: keine verwaisten Karten, Bausteine höchstens drei, Sätze ohne Namen',()=>{
 const ids=new Set(KA.map(k=>k.id));for(const k of Object.keys(NOT))if(k!='_')assert.ok(ids.has(k),'Notiz ohne Karte: '+k);
 for(const [id,e] of Object.entries(D.e)){assert.ok(e.b.length<=Wa.K.BAUSTEINE_MAX,id);
  const t=[e.warum,e.plan.s,...e.nicht.map(n=>n.s)].join(' ');
  assert.doesNotMatch(t,/Evans|Caro|Kann|Philidor|Morphy|Carlsen|Kasparov/,id);assert.doesNotMatch(t,/\{\w+\}/,id)}});
