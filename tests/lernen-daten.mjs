// Gemeinsame Testdaten für tests/lernen*.test.mjs: echte Lektionen, Aufgaben, Buch und Partienstatistik.
import fs from 'node:fs';
import {LESSONS,PATH} from '../lessons.js';import {ENDSPIELE} from '../endspiele.js';import * as Ln from '../lernen.js';
const J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
export const puzzles=J('puzzles.json'),book=J('book.json'),human=J('human.json');
export const kat=Ln.katalog({lessons:LESSONS,pfad:PATH,puzzles,book,human,endspiele:ENDSPIELE});
export const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const T0=new Date(2026,11,24,9,0,0).getTime();
export {LESSONS,PATH,ENDSPIELE,Ln};
