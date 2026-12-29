// CO.11 (d), CO.12: Abdeckung der Absicht des Gegners (Quellen wie Co.gegnerAufbau, dazu absicht.json). Benannte Stellungen = eigene Stellungen im Baum, an denen die Coach-Partie den Namen neu
// nennt (Name anders als an der eigenen Stellung davor). Je Stellung fragt sie Co.gegnerAufbau wie der Ablauf; gewichtet mit der
// Wahrscheinlichkeit, mit der die Stellung erreicht wird (Produkt der Anteile der Gegnerzüge im Baum, ohne Anteil 1 %).
// node tools/co-absicht.mjs [Zahl der Lücken]   -> Zusammenfassung und die wahrscheinlichsten Lücken
import fs from 'node:fs';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {Chess} from '../chess.js';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
export function abdeckung(D=lies('repertoire.json'),begleiter=lies('begleiter.json'),absicht=lies('absicht.json')){const o=[];
 for(const farbe of ['weiss','schwarz']){const B=Bm.baum(D,farbe),K=B.K,P=Bm.positionen(B);
  const reich=id=>{let w=1,p=P.get(id);while(p.eltern!=null){const e=K[p.eltern];if(!e.e)w*=(e.g||[]).find(x=>x.n==p.id)?.a??.01;p=P.get(p.eltern)}return w};
  for(const [id,p] of P){const n=K[id];if(!n.e||!p.name)continue;const el=p.eltern!=null?P.get(p.eltern):null,vor=el?.eltern!=null?P.get(el.eltern):null;
   if(p.name==(vor?.name??null))continue;const z=Co.eigenZug(B,n,null),soll=z?new Chess(p.fen).move(z.m)?.san??null:null;
   const a=Co.gegnerAufbau(p.fen,{B,begleiter,absicht,soll});
   o.push({farbe,system:B.systeme[n.s]?.id??null,name:p.name,pfad:p.pfad,fen:p.fen,soll,w:reich(id),text:a?.text??null,quelle:a?.quelle??null})}}
 return o}
if(import.meta.url==`file://${process.argv[1]}`){const A=abdeckung(),mit=A.filter(x=>x.text),W=A.reduce((s,x)=>s+x.w,0),Wm=mit.reduce((s,x)=>s+x.w,0);
 const nach=k=>Object.entries(Object.groupBy(A,x=>x[k]??'-')).map(([q,a])=>`${q} ${a.filter(x=>x.text).length}/${a.length}`).join(', ');
 console.log(`Benannte Stellungen: ${A.length}, mit Absichtssatz ${mit.length} (gewichtet ${(Wm/W*100).toFixed(1)} %)`);
 console.log('Quellen:',Object.entries(Object.groupBy(mit,x=>x.quelle)).map(([q,a])=>q+' '+a.length).join(', '));
 console.log('Je System:',nach('system'));
 for(const x of mit)console.log(' +',x.system,'|',x.pfad.join(' '),'|',x.text);
 const n=+process.argv[2]||25;console.log(`Lücken, die ${n} wahrscheinlichsten:`);
 for(const x of A.filter(x=>!x.text).sort((a,b)=>b.w-a.w).slice(0,n))console.log(' -',(x.w*100).toFixed(1)+' %',x.system,'|',x.name,'|',x.pfad.join(' '))}
