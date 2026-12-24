// Gibt alle Lektionslinien (Hauptlinie und Nebenrunden `alt`) als SAN-Folgen aus: [{id, seite, gruppe, linien:[[san,…],…]}]
// Gebraucht von tools/linien.py (dort node im PATH, sonst vorher: node tools/linien-lek.mjs > .cache/linien-lek.json).
import {LESSONS} from '../lessons.js';
import {Chess} from '../chess.js';
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const san=(xs)=>{const c=new Chess,o=[];for(const x of xs)o.push(c.move(M(x)).san);return o};
console.log(JSON.stringify(LESSONS.map(L=>({id:L.id,seite:L.side,gruppe:L.group,
 linien:[san(L.line),...[].concat(L.alt||[]).map(a=>san([...L.line.slice(0,a.at),...a.line]))]}))));
