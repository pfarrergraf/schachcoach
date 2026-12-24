import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';
// Daten: repertoire.json (tools/repertoire.py). Prüft Legalität, Zugumstellungen, Zyklen, eigene Züge, Notizen.
const PFAD=new URL('../repertoire.json',import.meta.url),R=JSON.parse(fs.readFileSync(PFAD));
const epd=f=>f.split(' ').slice(0,4).join(' ');
const kanten=n=>[...(n.g||[]).filter(k=>k.n).map(k=>({m:k.m,n:k.n,t:!!k.t,art:'g'})),...(n.e?.n?[{m:n.e.m,n:n.e.n,t:!!n.e.t,art:'e'}]:[]),...(n.a||[]).map(a=>({m:a.m,n:a.n,t:false,art:'a'}))];
// BFS: kanonische Stellung (erste Ankunft) je Knoten; prüft jede Kante gegen sie
function lauf(t){const K=t.k,fen={[t.wurzel]:new Chess().fen()},ply={[t.wurzel]:0},q=[t.wurzel],ein={},fehler=[];
 for(let i=0;i<q.length;i++){const id=q[i];for(const e of kanten(K[id])){let c;try{c=new Chess(fen[id]);c.move(e.m)}catch(x){fehler.push(`illegal ${e.m} bei ${id}`);continue}
  (ein[e.n]??=[]).push({von:id,t:e.t,m:e.m});
  if(!(e.n in fen)){fen[e.n]=c.fen();ply[e.n]=ply[id]+1;q.push(e.n)}else{if(epd(fen[e.n])!=epd(c.fen()))fehler.push(`Umstellung falsch ${id}->${e.n} ${e.m}`);if(ply[e.n]!=ply[id]+1)fehler.push(`Halbzug ${id}->${e.n}: ${ply[id]}->${ply[e.n]}`)}}}
 return{fen,ply,ein,fehler,erreicht:q.length}}

test('Größe: unter 1,5 MB, beide Farben vorhanden',()=>{assert.ok(fs.statSync(PFAD).size<1.5e6);assert.equal(R.v,1);for(const f of ['schwarz','weiss']){assert.ok(R[f]);assert.equal(R[f].seite,f=='schwarz'?'b':'w')}});
for(const f of ['schwarz','weiss'])test(`${f}: alle Züge legal, Zugumstellungen verschmolzen und richtig verknüpft, keine Zyklen`,()=>{
 const t=R[f],K=t.k,L=lauf(t);assert.deepEqual(L.fehler,[]);assert.equal(L.erreicht,Object.keys(K).length,'alle Knoten erreichbar');
 // jede Stellung nur einmal
 const seen=new Map;for(const id in K){const e=epd(L.fen[id]);assert.ok(!seen.has(e),`doppelt: ${id} und ${seen.get(e)}`);seen.set(e,id)}
 // genau eine erzeugende Kante je Knoten, alle weiteren sind als Umstellung (t) markiert
 for(const id in K){if(id==t.wurzel){assert.equal(L.ein[id],undefined);continue}const a=L.ein[id];assert.ok(a?.length>=1,id);
  assert.equal(a.filter(x=>!x.t).length,1,`Knoten ${id}: ${a.length} Kanten, ${a.filter(x=>!x.t).length} ohne t`);
  if(a.length>1){assert.ok(K[id].tr?.length>=1,`Knoten ${id} hat Umstellungen, aber kein tr`)}else assert.equal(K[id].tr,undefined)}
 // Zugumstellungen kommen wirklich vor
 assert.ok(Object.values(K).filter(n=>n.tr).length>=50)});

for(const f of ['schwarz','weiss'])test(`${f}: Größe, Tiefe, Gegnerknoten (Anteil, Art, Fehler) und eigene Knoten (ein Zug, Stockfish-geprüft)`,()=>{
 const t=R[f],K=t.k,L=lauf(t);const n=Object.keys(K).length;assert.ok(n>=1500&&n<=6000,'Knoten '+n);
 const tiefe=Math.max(...Object.values(L.ply));assert.ok(tiefe>=16&&tiefe<=20,'Tiefe '+tiefe);
 let eig=0,geg=0,fehler=0;
 for(const [id,x] of Object.entries(K)){
  assert.ok(!(x.e&&x.g),'Knoten '+id+' ist eigen und Gegner zugleich');
  const c=new Chess(L.fen[id]);const meinZug=c.turn()==t.seite;
  if(x.e){eig++;assert.ok(meinZug,'eigener Knoten am falschen Zug '+id);assert.ok(c.moves().includes(x.e.m),'eigener Zug illegal '+id);
   assert.ok(['L','P','G','S','N'].includes(x.e.q));assert.ok(x.e.v>=0&&x.e.v<=(x.e.q=='N'?40:25),`Verlust ${x.e.v} (${x.e.q}) bei ${id}`);
   for(const o of x.e.ok||[]){assert.ok(c.moves().includes(o),'ok-Zug illegal '+o);assert.notEqual(o,x.e.m)}
   for(const a of x.a||[])assert.ok(c.moves().includes(a.m))
   if(x.e.bs){const d=new Chess(L.fen[id]);for(const s of x.e.bs)d.move(s)}}
  if(x.g){geg++;assert.ok(!meinZug,'Gegnerknoten am falschen Zug '+id);let sum=0;const ms=new Set;
   for(const k of x.g){assert.ok(c.moves().includes(k.m),'Gegnerzug illegal '+k.m);assert.ok(!ms.has(k.m));ms.add(k.m);assert.ok(['t','a','f'].includes(k.k),'Art '+k.k);
    if(k.a!=null){assert.ok(k.a>=0&&k.a<=1);if(!k.q)sum+=k.a}
    if(k.k=='f'){fehler++;assert.ok(k.c==null||k.c>=150,`Fehler mit Kosten ${k.c} bei ${id} ${k.m}`);assert.ok(k.h,'Fehler ohne Hinweis')}
    if(k.q)assert.equal(k.q,'G')}
   assert.ok(sum<=1.02,'Anteile über 100 % bei '+id)}}
 assert.ok(eig>=400&&geg>=400);assert.ok(fehler>=20)});
test('Wurzel: Weiß beginnt mit eigenem Zug (London, Zweig Italienisch), Schwarz mit Gegnerzügen (1.e4, 1.d4)',()=>{
 const w=R.weiss.k[R.weiss.wurzel],b=R.schwarz.k[R.schwarz.wurzel];assert.equal(w.e.m,'d4');assert.ok(w.a.some(a=>a.m=='e4'&&/Italienisch/.test(a.t)));
 const m=b.g.map(k=>k.m);assert.ok(m.includes('e4')&&m.includes('d4')&&m.includes('c4')&&m.includes('Nf3'));for(const x of ['b3','f4','g3'])assert.ok(m.includes(x),'seltener Eröffnungszug '+x);
 const e4=R.schwarz.k[b.g.find(k=>k.m=='e4').n];assert.equal(e4.e.m,'c6');assert.ok(e4.a.some(a=>a.m=='c5'&&/Drache/.test(a.t)));
 const d4=R.schwarz.k[b.g.find(k=>k.m=='d4').n],d5=R.schwarz.k[d4.e.n];assert.equal(d4.e.m,'d5');assert.ok(d5.g.some(k=>k.m=='c4'))});
test('Schwarz: 1.c4 c6, 1.Sf3 d5 (Antworten in Caro-Kann/Slawisch-Strukturen)',()=>{
 const K=R.schwarz.k,w=K[R.schwarz.wurzel];const c4=K[w.g.find(k=>k.m=='c4').n],nf3=K[w.g.find(k=>k.m=='Nf3').n];assert.equal(c4.e.m,'c6');assert.equal(nf3.e.m,'d5')});
test('Weiß: Lücken (frühes ...Db6 im Londoner) sind markiert',()=>{const K=R.weiss.k;const lu=Object.entries(K).filter(([,n])=>n.lu);assert.ok(lu.length>=5);
 const edge=Object.values(K).flatMap(n=>(n.g||[]).filter(k=>k.m=='Qb6'&&k.n&&K[k.n].lu));assert.ok(edge.length>=5);assert.ok(edge.every(k=>k.h&&/Db6/.test(k.h)))});
for(const f of ['schwarz','weiss'])test(`${f}: Notizen (Plan, Falle, Übergang, Muster) vorhanden, Fallenzüge legal und geprüft, Text sauber`,()=>{
 const t=R[f],K=t.k,L=lauf(t);let fallen=0,ueb=0,plan=0,fz=0;
 for(const [id,n] of Object.entries(K)){const no=n.no||{};
  for(const x of [no.p,no.f,no.m,n.u,...(n.tr||[]),...(n.g||[]).map(k=>k.h),n.nm])if(x!=null){assert.equal(typeof x,'string');assert.ok(x.length>2);assert.ok(!/[–—]/.test(x),'Gedankenstrich: '+x)}
  if(no.p)plan++;if(no.f){fallen++;assert.ok(no.fz?.length>=1,'Falle ohne Zugfolge bei '+id)}if(n.u)ueb++;
  if(no.fz){fz++;const c=new Chess(L.fen[id]);for(const s of no.fz)c.move(s);assert.equal(typeof no.fe,'number','Fallenbewertung fehlt');
   if(no.fa!='g')assert.ok(no.fe>=100,`Falle für dich bei ${id} bewertet nur ${no.fe}`);else assert.ok(no.fe<=-50,`Falle gegen dich bei ${id}: ${no.fe}`)}}
 assert.ok(fallen>=(f=='weiss'?10:5),'Fallen '+fallen);assert.ok(ueb>=10,'Übergänge '+ueb);assert.ok(plan>=25,'Pläne '+plan);assert.ok(fz>=5);
 assert.ok(t.muster.length>=7);for(const m of t.muster){assert.ok(m.id&&m.t&&m.x);const c=new Chess;for(const s of m.pfad.split(' ').filter(Boolean))c.move(s);for(const s of m.fz||[])c.move(s)}});
test('Übergänge: Beispiele aus Benjamins Beschreibung kommen vor',()=>{const K=R.schwarz.k,alle=Object.values(K).map(n=>n.u||'').join('\n');
 assert.match(alle,/Panov/);assert.match(alle,/Slawisch/);assert.match(alle,/Caro-Kann/);assert.match(alle,/Damengambit/);assert.match(alle,/Drachen/);
 const w=Object.values(R.weiss.k).map(n=>n.u||'').join('\n');assert.match(w,/Königsindisch/);assert.match(w,/Damengambit/)});
test('Lektionen und Kofferpacken-Verweise zeigen auf vorhandene IDs',async()=>{const {LESSONS}=await import('../lessons.js');const ids=new Set(LESSONS.map(l=>l.id));
 const lin=JSON.parse(fs.readFileSync(new URL('../linien.json',import.meta.url))),lids=new Set(lin.systeme.flatMap(s=>s.linien.map(l=>l.id)));let nl=0,nk=0;
 for(const f of ['schwarz','weiss'])for(const n of Object.values(R[f].k)){if(n.l){nl++;assert.ok(ids.has(n.l),'Lektion '+n.l)}if(n.kf){nk++;assert.ok(lids.has(n.kf),'Linie '+n.kf)}}
 assert.ok(nl>=100);assert.ok(nk>=50)});
