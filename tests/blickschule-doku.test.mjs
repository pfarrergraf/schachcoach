// docs/blickschule.md und blickschule.js bleiben gleich (BS.5): Konstanten aus K mit Wert, feste Sätze aus BAUSTEINE
// mit Text, Exporte in der Aufrufliste und die zwölf Folgen, jeweils in beide Richtungen.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import * as BS from '../blickschule.js';

const DOK=fs.readFileSync(new URL('../docs/blickschule.md',import.meta.url),'utf8');
// Abschnitt ab einer Überschrift "## titel" bis zur nächsten Überschrift derselben Ebene
const abschnitt=titel=>{const i=DOK.indexOf('\n## '+titel);assert.ok(i>=0,'Abschnitt fehlt: '+titel);
 const j=DOK.indexOf('\n## ',i+1);return DOK.slice(i,j<0?undefined:j)};
// Tabellenzeilen "| `name` | a | b |" -> [[name, a, b], ...]
const zeilen=s=>s.split('\n').map(l=>l.match(/^\| `(\w[\w-]*)` \| (.*) \|$/)).filter(Boolean).map(m=>[m[1],...m[2].split(' | ')]);
const einmal=(L,was)=>{const d=L.filter((x,i)=>L.indexOf(x)!=i);assert.deepEqual(d,[],was+' doppelt')};

test('jede Konstante aus K steht mit ihrem Wert in der Tabelle, und nur diese',()=>{
 const T=zeilen(abschnitt('Konstanten'));einmal(T.map(r=>r[0]),'Konstante');
 assert.deepEqual(T.map(r=>r[0]).sort(),Object.keys(BS.K).sort());
 for(const [n,wert,einheit,grund] of T){assert.equal(Number(wert),BS.K[n],n+': Wert im Dokument '+wert+', im Modul '+BS.K[n]);
  assert.ok(einheit?.trim(),n+': Einheit fehlt');assert.ok(grund?.trim().length>=20,n+': Begründung fehlt')}});

test('jeder Baustein steht mit genau seinem Text in der Satzliste, und nur diese',()=>{
 const T=zeilen(abschnitt('Feste Sätze'));einmal(T.map(r=>r[0]),'Baustein');
 assert.deepEqual(T.map(r=>r[0]).sort(),Object.keys(BS.BAUSTEINE).sort());
 for(const [b,...t] of T)assert.equal(t.join(' | '),BS.BAUSTEINE[b],b);
 // jeder Platzhalter der Bausteine ist im Abschnitt erklärt
 const P=new Set(Object.values(BS.BAUSTEINE).flatMap(t=>[...t.matchAll(/\{(\w+)\}/g)].map(m=>m[1]))),A=abschnitt('Feste Sätze');
 for(const p of P)assert.ok(A.includes('`{'+p+'}`'),'Platzhalter nicht erklärt: '+p)});

test('die Aufrufliste nennt jeden Export des Moduls genau einmal, und nur Exporte',()=>{
 const N=[...abschnitt('Aufrufe').matchAll(/^- `(\w+)/gm)].map(m=>m[1]);einmal(N,'Aufruf');
 assert.deepEqual(N.sort(),Object.keys(BS).sort());
 // die Aufrufe für den Einbau sind ein Teil davon und enthalten alles, was der Einbau braucht
 const E=abschnitt('Aufrufe').split('### Für Werkzeug')[0],ein=[...E.matchAll(/^- `(\w+)/gm)].map(m=>m[1]);
 for(const n of ['aufgabe','werte','kontrolle','fehlerSchritt','folge','FOLGEN','satz','BAUSTEINE','loese','bestehen','stufe',
  'kompetenzAntworten','STUFEN','SCHRITT_KOMPETENZ','NICHTS','SCHRITTE'])assert.ok(ein.includes(n),'Einbau ohne '+n)});

test('die Auswahl der Folgen im Dokument ist FOLGEN',()=>{
 const T=zeilen(abschnitt('Auswahl der zwölf Folgen'));
 assert.deepEqual(Object.fromEntries(T.map(([k,ids])=>[k,ids.split(', ').map(s=>s.replace(/`/g,''))])),BS.FOLGEN)});

test('Stufen und Zuordnung zu den Kompetenzen stehen wie im Modul',()=>{
 const R=abschnitt('Regeln');
 for(const st of BS.STUFEN){const z=R.split('\n').find(l=>l.startsWith('| '+st.n+' | '));assert.ok(z,'Stufe '+st.n);
  assert.ok(z.includes('| '+st.form+' '),'Form Stufe '+st.n);if(st.schritte.length)assert.ok(z.includes('| '+st.schritte.join(', ')+' |'),'Schritte Stufe '+st.n)}
 const je={};for(const [n,kp] of Object.entries(BS.SCHRITT_KOMPETENZ))(je[kp]||=[]).push(n);
 for(const [kp,ns] of Object.entries(je))assert.ok(R.includes('| '+ns.join(', ')+' | `'+kp+'` |'),kp);
 for(const s of BS.SCHRITTE)assert.ok(DOK.includes('| '+s.n+' | `'+s.id+'` | '+s.frage+' |'),'Schritt '+s.n)});
