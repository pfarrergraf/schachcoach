// Sammelt alle festen Coach-Texte -> texte.json {paket:{hash:gesprochener Text}}.  node tools/stimme.mjs <ausgabe.json>
import fs from 'fs';import {PATH as LESSONS} from '../lessons.js';import {THEME,speak} from '../explain.js';import {hash,norm} from '../voice.js';
import * as F from '../saetze.js';
const P={coach:{},zuege:{}},seen={};const add=(p,t)=>{if(!t)return;const s=speak(t),k=hash(norm(t));if(!norm(t))return;if(seen[k]&&seen[k]!=p){if(seen[k]!='zuege'){delete P[seen[k]][k];p='coach'}else p='zuege'}seen[k]=p;(P[p]??={})[k]=s};
const FIG={S:'Springer',L:'Läufer',T:'Turm',D:'Dame',K:'König'};
for(const n of [...Object.values(FIG),'Bauer'])for(const a of 'abcdefgh')for(let r=1;r<9;r++)for(const v of ['nach','schlägt'])add('zuege',`${n} ${v} ${a}${r}.`);
for(const t of ['Kurze Rochade.','Lange Rochade.','Schach!','Matt!','und wird Dame.','und wird Turm.','und wird Läufer.','und wird Springer.'])add('zuege',t);
for(const L of LESSONS){const a=t=>add(L.id,t);a(L.title.replace(/\.$/,'')+'.');a(L.idea);for(const Q of [L,...[].concat(L.alt||[])]){a(Q.intro);a(Q.end);for(const x of Q.line){if(Array.isArray(x))a(x[1]);else if(x.m){a(x.q);a(x.h);a(x.t);Object.values(x.ok||{}).forEach(a);Object.values(x.w||{}).forEach(w=>a(w[0]))}}}}
for(const [n,t] of Object.values(THEME)){add('coach',n+'.');add('coach',t)}
for(const t of F.alle())add('coach',t);
fs.writeFileSync(process.argv[2],JSON.stringify(P));const v=Object.values(P).flatMap(Object.values);console.log(v.length,'Clips',v.join('').length,'Zeichen');
