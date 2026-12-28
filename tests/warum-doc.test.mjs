// docs/warum.md und warum.js bleiben gleich (WA.4): jede Konstante aus K mit ihrem Wert, jeder Satz aus FEST wörtlich,
// jeweils in beide Richtungen, dazu Platzhalter, Pilot und die Teile der Prüfung.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import * as Wa from '../warum.js';

const DOK=fs.readFileSync(new URL('../docs/warum.md',import.meta.url),'utf8');
const abschnitt=titel=>{const i=DOK.indexOf('\n## '+titel+'\n');assert.ok(i>=0,'Abschnitt fehlt: '+titel);
 const j=DOK.indexOf('\n## ',i+1);return DOK.slice(i,j<0?undefined:j)};
// Tabellenzeilen "| `name` | a | b |" -> [[name, a, b], ...]
const zeilen=s=>s.split('\n').map(l=>l.match(/^\| `(\w+)` \| (.*) \|$/)).filter(Boolean).map(m=>[m[1],...m[2].split(' | ')]);
const einmal=(L,was)=>assert.deepEqual(L.filter((x,i)=>L.indexOf(x)!=i),[],was+' doppelt');

test('jede Konstante aus K steht mit ihrem Wert und Begründung in der Tabelle, und nur diese',()=>{
 const T=zeilen(abschnitt('Konstanten'));einmal(T.map(r=>r[0]),'Konstante');
 assert.deepEqual(T.map(r=>r[0]).sort(),Object.keys(Wa.K).sort());
 for(const [n,wert,einheit,grund] of T){assert.equal(Number(wert),Wa.K[n],n+': Wert im Dokument '+wert+', im Modul '+Wa.K[n]);
  assert.ok(einheit?.trim(),n+': Einheit fehlt');assert.ok(grund?.trim().length>=30,n+': Begründung fehlt')}});

test('jeder Satz aus FEST steht wörtlich in der Satzliste, und nur diese',()=>{
 const A=abschnitt('Feste Sätze'),T=zeilen(A);einmal(T.map(r=>r[0]),'Satz');
 assert.deepEqual(T.map(r=>r[0]).sort(),Object.keys(Wa.FEST).sort());
 for(const [k,...t] of T)assert.equal(t.join(' | '),Wa.FEST[k],k);
 const P=new Set(Object.values(Wa.FEST).flatMap(t=>[...t.matchAll(/\{(\w+)\}/g)].map(m=>m[1])));
 for(const p of P)assert.ok(A.includes('- `{'+p+'}`'),'Platzhalter nicht erklärt: '+p);
 for(const p of A.matchAll(/^- `\{(\w+)\}`/gm))assert.ok(P.has(p[1]),'Platzhalter erklärt, aber unbenutzt: '+p[1])});

test('Pilot, Bausteine und die Regeln der Prüfung stehen im Dokument',()=>{
 for(const id of Wa.PILOT)assert.ok(DOK.includes('`'+id+'`'),'Pilotlektion fehlt: '+id);
 const B=abschnitt('Regeln');for(const t of Wa.ARTEN)assert.ok(B.includes("{t:'"+t+"'"),'Baustein fehlt: '+t);
 for(const n of ['andere','nichtSatz','plan','pruefeEintrag','pruefeText','satz','roh','melden','bauern'])
  assert.ok(B.includes('`'+n+'`'),'Regel ohne '+n);
 // jede in den Regeln genannte Konstante gibt es
 for(const m of DOK.matchAll(/`([A-Z][A-Z_]+_(?:MIN|MAX|CP|EIGENE))`/g))assert.ok(m[1] in Wa.K,'unbekannte Konstante: '+m[1])});

test('Anleitung nennt die Aufrufe des Werkzeugs',()=>{
 const A=abschnitt('Anleitung für die Reihe'),T=fs.readFileSync(new URL('../tools/warum.mjs',import.meta.url),'utf8');
 for(const f of ['--vorlage','--ohne-engine']){assert.ok(A.includes('node tools/warum.mjs '+f),'Aufruf fehlt: '+f);assert.ok(T.includes("'"+f+"'"),'Werkzeug kennt '+f+' nicht')}});
