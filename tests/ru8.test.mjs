// RU.8 docs/unterschied.md: nennt jede Konstante, jede Satzliste und jede Vorlage der festen Sätze wörtlich; die Abdeckung hat jedes
// System beider Farben; die Abschnitte der Abnahme sind da.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as U from '../unterschied.js';import * as Bm from '../baum.js';import {NAME_MAX} from '../kette.js';

const D=fs.readFileSync(new URL('../docs/unterschied.md',import.meta.url),'utf8');
const R=JSON.parse(fs.readFileSync(new URL('../repertoire.json',import.meta.url),'utf8'));
const zahl=v=>String(v).replace(/^0\./,'.');

test('RU.8 Abschnitte der Abnahme',()=>{
 for(const h of ['## Maß für die Nähe','## Gründe (RU.2): `unterschied.json`','`unterschied-wert.json`','## Lernstand','## Konstanten',
  '## Regeln für die Sätze','## Feste Sätze','## Abdeckung je System','## Neu berechnen','node tools/unterschied.mjs --abdeckung','tools/stimme.mjs'])
  assert.ok(D.includes(h),`fehlt: ${h}`)});

test('RU.8 jede Konstante mit Wert',()=>{
 const K=[...Object.entries(U.MASS).map(([k,v])=>['MASS.'+k,v]),...Object.entries(U.GRUND).map(([k,v])=>['GRUND.'+k,v]),
  ...Object.entries(Bm.ZWILLING).map(([k,v])=>['ZWILLING.'+k,v]),['NAME_MAX',NAME_MAX]];
 const zeilen=D.split('\n').filter(l=>l.startsWith('| `'));
 for(const [k,v] of K){const z=zeilen.find(l=>l.split('|')[1].includes('`'+k+'`'));assert.ok(z,`${k} fehlt in der Tabelle Konstanten`);
  assert.ok(z.split('|')[2].split(',').map(x=>x.trim()).includes(zahl(v)),`${k}=${v}: Wert steht nicht in der Zeile`)}});

test('RU.8 jede Satzliste und jede Vorlage wörtlich',()=>{
 for(const n of ['SATZ','KARTE','UEBUNG','ZW','ZW_OHNE','RU6_SAETZE','RU9_SAETZE','RU11_NAMEN','TON','QUELLE_SATZ','URTEIL_SATZ'])
  assert.ok(D.includes('`'+n),`Satzliste ${n} fehlt`);
 for(const n of ['SATZ','KARTE','UEBUNG','ZW'])for(const [k,t] of Object.entries(U[n]))
  assert.ok(D.includes(`| \`${k}\` | ${t} |`),`${n}.${k} fehlt oder weicht ab: ${t}`);
 assert.ok(D.includes(Bm.ZW_OHNE))});

test('RU.8 Abdeckung: jedes System beider Farben',()=>{
 const tab=D.slice(D.indexOf('## Abdeckung je System'),D.indexOf('## Neu berechnen'));
 for(const f of ['weiss','schwarz']){const B=Bm.baum(R,f),F=f=='weiss'?'Weiß':'Schwarz';
  for(const s of B.systeme)assert.ok(tab.includes(`| ${F} | ${s.name} |`),`${F} ${s.name} fehlt in der Abdeckung`)}});
