// CO.8: docs/coachpartie.md nennt jeden festen Satz und jede Schwelle der Coach-Partie, damit Doku und Code nicht auseinanderlaufen.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Co from '../coachpartie.js';
const doku=fs.readFileSync(new URL('../docs/coachpartie.md',import.meta.url),'utf8');

test('Jeder feste Satz steht mit Schlüssel und Wortlaut in der Liste der Doku',()=>{
 for(const [k,v] of Object.entries(Co.FEST))assert.ok(doku.includes('| `'+k+'` | '+v+' |'),k)});

test('Jede Schwelle aus Co.K steht in der Doku',()=>{
 for(const k of Object.keys(Co.K))assert.ok(new RegExp('`'+k+'`').test(doku),k)});
