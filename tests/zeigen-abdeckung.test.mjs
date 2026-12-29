// ZG.4: alle festen Texte mit ihrer Stellung durch die Zeigen-Schicht (tools/zeigen-abdeckung.mjs, Bericht in docs/zeigen.md).
// Jeder gezeigte Zug ist regelgerecht, jeder Pfeil stimmt am Brett (unabhängig geprüft über chess.js), 0 Verstöße;
// Sätze, die ein Feld oder einen Zug nennen, zeigen zu mindestens 90 % etwas – in jeder Übungsform.
import test from 'node:test';import assert from 'node:assert/strict';
import {texte,messen,bericht} from '../tools/zeigen-abdeckung.mjs';

test('ZG.4 Abdeckung über alle festen Texte: 0 Verstöße, ≥ 90 % zeigen etwas, kein Rückschritt',async()=>{
 const T=await texte(),formen=new Set(T.map(t=>t.form));
 for(const f of ['Lektion','Warum','Kofferpacken','Repertoire','Musterkarten','Begleiter','Blickschule','Widerlegung'])assert.ok(formen.has(f),'Texte fehlen: '+f);
 assert.ok(T.every(t=>typeof t.text=='string'&&t.text&&t.fen),'jeder Text mit Stellung');
 const E=messen(T);assert.deepEqual(E.verstoesse.slice(0,5),[]);
 assert.ok(E.anteil>=.9,'Anteil '+E.anteil);for(const [f,s] of Object.entries(E.je))assert.ok(!s.nennen||s.zeigen/s.nennen>=.9,f);
 // Stand nach dem Nachschärfen (ZG.4): 69 % vollständig gezeigt; darunter ist eine Regel kaputtgegangen
 assert.ok(E.vollAnteil>=.66,'vollständig gezeigt: '+E.vollAnteil);
 assert.match(bericht(E),/Verstöße \(.*\): 0\./)});

// Tipps verraten nichts (ZG.3), auch mit den Regeln aus ZG.4 (Plan einer Seite, Drohung des Gegners setzen eine Seite aus):
// Frage und Tipp jeder Lektion zeigen bei ausstehendem Zug den gesuchten Zug nicht
import {Chess} from '../chess.js';import {vorfuehrung} from '../zeigen.js';import {LESSONS} from '../lessons.js';
test('ZG.4 Frage und Tipp jeder Lektion zeigen den gesuchten Zug nicht',()=>{const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,F=[];let n=0;
 for(const L of LESSONS)for(const P of [{line:L.line,at:0},...[].concat(L.alt||[])]){const c=new Chess;for(const x of L.line.slice(0,P.at))c.move(M(x));
  for(const x of P.line){const f0=c.fen(),soll=c.move(M(x)).san;if(typeof x!='object'||Array.isArray(x))continue;
   for(const [t,ziel] of [[x.q],[x.h,soll]].filter(a=>a[0])){n++;const v=vorfuehrung(t,{fen:f0,seite:L.side,ziel,eingabe:{fen:f0,seite:L.side}});
    if(v.bilder.some(b=>b.zug==soll))F.push(`${L.id} ${soll}: ${t}`)}}}
 assert.ok(n>1000,'Fragen und Tipps: '+n);assert.deepEqual(F,[])});
