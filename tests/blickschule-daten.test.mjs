// Daten der Blickschule (BS.2): liest nur blickschule.json und blickschule-wert.json, rechnet nichts neu.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import {Chess} from '../chess.js';import {K,KLASSEN,klasse,zug,uci,veraendert,ausgleich,aufgabe,kontrolle,freiFen} from '../blickschule.js';

const J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const B=J('blickschule.json'),W=J('blickschule-wert.json').w,A=B.a,K4=f=>f.split(' ').slice(0,4).join(' ');
// 30 je Klasse (PLAN.md 13.3); lassen sich die Klassen nicht ausgeglichen füllen, ein Pilot mit mindestens 20 je Klasse
const JE=B.pilot?A.length/KLASSEN.length:30;

test('30 Stellungen je Klasse (Pilot: mindestens 20 mit Befund), jede mit legalem letztem Gegnerzug',()=>{
 if(B.pilot){assert.ok(JE>=20&&JE<=30&&Number.isInteger(JE),'Pilot '+JE);assert.ok(B.befund?.length>20);assert.deepEqual(B.abstand,ausgleich(A).abstand)}
 assert.equal(A.length,KLASSEN.length*JE);
 for(const k of KLASSEN)assert.equal(A.filter(a=>a.k==k).length,JE,k);
 assert.equal(new Set(A.map(a=>a.id)).size,A.length);
 assert.equal(new Set(A.map(a=>K4(veraendert(a.fen,a.zug).fen))).size,A.length,'jede Stellung nur einmal');
 const P=A.map(a=>a.partie).filter(Boolean);assert.equal(new Set(P).size,P.length,'eine Stellung je Partie');
 for(const a of A){const m=zug(a.fen,a.zug);assert.ok(m,a.id);assert.equal(m.san,a.zug,a.id)}});

test('jede Klasse aus den Werten mit Tiefe 20 belegt',()=>{
 for(const a of A){const w=W[a.id],f=veraendert(a.fen,a.zug).fen,c=new Chess(f);assert.ok(w,a.id);
  assert.ok(w.t>=K.TIEFE,a.id+' Tiefe '+w.t);assert.equal(klasse(f,w),a.k,a.id);
  // z deckt jeden legalen Zug, e ist der beste
  const L=c.moves({verbose:true}).map(uci).sort();assert.deepEqual(Object.keys(w.z).sort(),L,a.id);
  assert.equal(w.e,Math.max(...Object.values(w.z).map(v=>v[0])),a.id);
  if(c.isCheck())assert.equal(w.fz,null,a.id);else{assert.ok(Number.isFinite(w.fz),a.id);for(const d of w.dz)assert.ok(zug(freiFen(f),d),a.id+' Drohung '+d)}
  // Fehlerzüge haben mindestens eine legale Widerlegung
  for(const [u,v] of Object.entries(w.z))if(w.e-v[0]>=K.FEHLER_CP){const k=kontrolle(f,w,u);assert.ok(k.antworten.length>=1,a.id+' '+u)}}});

test('Klassen ausgeglichen nach Schlagzug, Schach und Band',()=>{
 // Pilot: Bänder nicht ausgleichbar (Befund in der Datei), Schlagzug und Schach trotzdem
 const g=ausgleich(A);for(const [x,d] of Object.entries(g.abstand))if(!B.pilot||!x.startsWith('b'))assert.ok(d<=K.AUSGLEICH,x+' weicht '+d+' Punkte ab');
 // Schach lässt klasse() nur in drohung zu, dort höchstens so viele, wie die Abweichung erlaubt
 for(const k of ['chance','ruhig'])assert.equal(g.anteile[k].schach,0,k)});

test('getrennt von puzzles.json, kontrast.json und pruef.json',()=>{
 const P=J('puzzles.json'),ids=new Set(P.map(p=>p[0])),fens=new Set(P.map(p=>K4(p[1])));
 for(const a of A){const id=(a.q.match(/^lichess:(\w+):/)||[])[1];if(id)assert.ok(!ids.has(id),a.id+' Aufgabe aus puzzles.json');
  assert.ok(!fens.has(K4(a.fen))&&!fens.has(K4(veraendert(a.fen,a.zug).fen)),a.id+' Stellung aus puzzles.json')}
 for(const f of ['kontrast.json','pruef.json']){if(!fs.existsSync(new URL('../'+f,import.meta.url)))continue;
  const txt=fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
  for(const a of A){const id=(a.q.match(/^lichess:(\w+):/)||[])[1];
   if(id)assert.ok(!txt.includes('"'+id+'"'),a.id+' Aufgabe aus '+f);if(a.partie)assert.ok(!txt.includes(a.partie),a.id+' Partie aus '+f);
   for(const x of [a.fen,veraendert(a.fen,a.zug).fen])assert.ok(!txt.includes(K4(x)),a.id+' Stellung aus '+f)}}});

test('jede Aufgabe lässt sich aufbauen; Schritt 2 passt zur Klasse',()=>{for(const a of A){const x=aufgabe(a,W[a.id]);assert.equal(x.k,a.k);assert.ok(x.schritte[1].zug.san);
 assert.equal(x.schritte[2].droht,a.k=='drohung',a.id+' Schritt 2');if(a.k=='chance')assert.ok(x.schritte[3].chance,a.id+' Schritt 3')}});
