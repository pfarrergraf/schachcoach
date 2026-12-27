// Sammelt alle festen Coach-Texte -> texte.json {paket:{hash:gesprochener Text}}.  node tools/stimme.mjs <ausgabe.json> [roh.json = Hash -> Originaltext, für tools/tts/serie.py]
import fs from 'fs';import {PATH as LESSONS} from '../lessons.js';import {THEME,speak} from '../explain.js';import {hash,norm} from '../voice.js';
import * as F from '../saetze.js';import {vVon} from '../varianten.js';import {FOLGEN,texte as folgenTexte} from '../folgen.js';import {texte as kapitelTexte} from '../kapitel.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const P={coach:{},zuege:{}},R={},seen={};const add=(p,t)=>{if(!t)return;const s=speak(t),k=hash(norm(t));if(!norm(t))return;if(seen[k]&&seen[k]!=p){if(seen[k]!='zuege'){delete P[seen[k]][k];p='coach'}else p='zuege'}seen[k]=p;(P[p]??={})[k]=s;R[k]=t.replace(/(^|[^\p{L}\d])\d*…(?=[SLTDKa-h0][a-h1-8x-])/gu,'$1')};
const FIG={S:'Springer',L:'Läufer',T:'Turm',D:'Dame',K:'König'};
for(const n of [...Object.values(FIG),'Bauer'])for(const a of 'abcdefgh')for(let r=1;r<9;r++)for(const v of ['nach','schlägt'])add('zuege',`${n} ${v} ${a}${r}.`);
for(const t of ['Kurze Rochade.','Lange Rochade.','Schach!','Matt!','und wird Dame.','und wird Turm.','und wird Läufer.','und wird Springer.'])add('zuege',t);
for(const L of LESSONS){const a=t=>add(L.id,t);a(L.title.replace(/\.$/,'')+'.');a(L.idea);for(const Q of [L,...[].concat(L.alt||[])]){a(Q.intro);a(Q.end);for(const x of Q.line){if(Array.isArray(x))a(x[1]);else if(x.m){a(x.q);a(x.h);a(x.t);Object.values(x.ok||{}).forEach(a);Object.values(x.w||{}).forEach(w=>a(w[0]))}}}}
for(const [n,t] of Object.values(THEME)){add('coach',n+'.');add('coach',t)}
for(const t of F.alle())add('coach',t);
// Kofferpacken: Warum-Fragen und Erklärungen je System; Nebenvarianten: Texte beim Paket ihrer Lektion
for(const s of json('linien.json').systeme)for(const l of s.linien)for(const f of [...Object.values(l.f||{}),l.fa])if(f){add('kette-'+s.id,f.q);add('kette-'+s.id,f.w)}
for(const L of LESSONS)for(const Q of [L,...[].concat(L.alt||[])])for(const x of Q.line)for(const v of vVon(x))add(L.id,v.t);
for(const[k,e]of Object.entries(json('varianten.json').k))for(const v of e.v)add(k.split(/[~:]/)[0],v.t);
for(const F of FOLGEN)for(const t of folgenTexte(F))add(F.id,t);
// Kapitel (kapitel/*.js): Texte und Folgen, auch die aus den Drehbüchern übernommenen
for(const id of ['vorstoss']){const{KAPITEL}=await import('../kapitel/'+id+'.js');for(const t of kapitelTexte(KAPITEL))add('kap-'+id,t);for(const F of [...KAPITEL.folgen,...json('kapitel/'+id+'-folgen.json').folgen])for(const t of [F.titel+'.',...folgenTexte(F)])add('kap-'+id,t)}
export const TEXTE=P;
if(process.argv[1]?.endsWith('stimme.mjs')){fs.writeFileSync(process.argv[2],JSON.stringify(P));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(R));const v=Object.values(P).flatMap(Object.values);console.log(v.length,'Clips',v.join('').length,'Zeichen')}
