// GE.3: Jede Blase im Kapitel ist ein ganzer Satz, der als ein Clip aufgenommen werden kann, und steht in texte(K,T) (tools/stimme.mjs sammelt sie).
// Zehn geloste Runden je Übungsform (Fallen-Blick, Partie mit Weiß und Schwarz, Hauptweg, Vorausschauen, Gegen Stockfish, Musterpartie) mit gestelltem ctx:
// der gedachte Lernende zieht meist gut, manchmal ungenau, teuer oder in die Falle. Ausgenommen sind nur Zahlen und Uhr.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {Chess} from '../chess.js';
import * as Kp from '../kapitel.js';import {texte as folgenTexte} from '../folgen.js';import {zufall} from './st4-lauf.mjs';
import {KAPITEL as G} from '../kapitel/goering.js';import {KAPITEL as V} from '../kapitel/vorstoss.js';
const json=n=>JSON.parse(fs.readFileSync(new URL('../kapitel/'+n,import.meta.url)));
const schl=f=>f.split(' ').slice(0,4).join(' ');
const KAP=[G,V].map(K=>{const T=Kp.lade(K,json(K.id+'.json')),X=new Set(Kp.texte(K,T)),N=new Map,q=[[0,Kp.stellung(T).fen()]];N.set(schl(q[0][1]),0);
 for(let i=0;i<q.length;i++){const[n,f]=q[i];for(const e of T.k[n])if(e[4]>=0){const c=new Chess(f);c.move(e[0]);if(!N.has(schl(c.fen()))){N.set(schl(c.fen()),e[4]);q.push([e[4],c.fen()])}}}
 return{K,T,X,N,W:json(K.id+'-folgen.json').wert}});
// Nur Zahlen und Uhr dürfen fehlen
const ZAHLEN=[/^\d+ von \d+ (richtig erkannt|Fallen sauber gelöst|richtig vorausgesehen|Zügen gut)\.$/,/^\d+ Sekunden\. Das geht noch schneller\.$/,/^Deine Zeit: \d+ Sekunden\.$/,new RegExp(`^${Kp.SATZ.halten} Zug \\d+ von \\d+\\.$`)];
// Zug allein oder Zug vorn mit angehängtem Rest („Se5. Erst …“, „f4: Hol dir …“)
const ZUG_=String.raw`^(?:\d+\.(?:\.\.|…)?\s?)?(?:[KDTLS][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|[a-h][1-8]|0-0(?:-0)?)[+#]?[!?]*`,ZUG=new RegExp(ZUG_+String.raw`\.?$`),ZUG_VORN=new RegExp(ZUG_+String.raw`[.:]?\s+\S`);

// Gestellter ctx: B zieht wie das echte Brett selbst (input setzt den Zug), analyse spielt immer den ersten legalen Zug und gibt dem Lernenden recht,
// damit abseits des Baums keine Stockfish-Sätze entstehen (die sind Rückfall, siehe texte)
function stelle({T,N,W},rng,log){let zaehl=0;const B={game:new Chess(),can:null,set(f){this.game=new Chess(f)},arrows(){},badge(){},hint(){}};
 const sag=(t,v)=>{if(t)log.push({t,v})};
 const zieh=()=>{const c=B.game,n=N.get(schl(c.fen())),z=n!=null?T.k[n]:[],r=rng();let san;
  if(z.length){const b=z[0],schlecht=z.filter(e=>Kp.verlust(T,n,e[0])>=Kp.GUT);san=(r<.55?b:r<.8&&schlecht.length?schlecht[rng()*schlecht.length|0]:z[rng()*z.length|0])[0]}
  else san=c.moves({verbose:true})[0].san;return san};
 const ctx={B,kap:{f:{},s:{}},tag:100,elo:1500,W,say:(t,c,v=t)=>sag(t,v),ask:(t,c,v=t)=>sag(t,v),acts(){},bar(){},line(){},tick(){},alive(){},save(){},talk:{replaceChildren(){}},
  still:async()=>{},pause:async()=>{},sprungEnde(){},wert(){},brich(){},
  zeig:async F=>{for(const t of folgenTexte(F))sag(t,t)},
  choose:async l=>l.some(x=>x[0]==Kp.NOCHMAL)?1:l[rng()*l.length|0][1],
  analyse:async f=>{const m=new Chess(f).moves({verbose:true})[0];return[{pv:[m.lan],cp:-500}]},
  input:async()=>{if(++zaehl>300)return{aus:true};const c=new Chess(B.game.fen()),m=c.move(zieh());B.set(c.fen());return{m}}};
 ctx.zieh=zieh;return ctx}
async function runden(E,form,lauf){const log=[];const zu=Math.random;
 for(let s=1;s<=10;s++){const rng=zufall(s*7919+form.length);Math.random=zufall(s*104729+form.length*31);try{const ctx=stelle(E,rng,log);await lauf(ctx,rng,s)}finally{Math.random=zu}}
 const fehlt=[...new Set(log.map(x=>x.t).filter(t=>!E.X.has(t)&&!ZAHLEN.some(r=>r.test(t))))];
 assert.deepEqual(fehlt,[],`${E.K.id} ${form}: Blasen, die nicht in texte(K,T) stehen`);
 for(const{t}of log){assert.ok(!/:\s*$/.test(t),`${form}: Blase endet mit Doppelpunkt: ${t}`);assert.ok(!ZUG.test(t),`${form}: Zug als eigene Blase: ${t}`);assert.ok(!ZUG_VORN.test(t),`${form}: Zug vorn mit Rest: ${t}`)}
 return log}

for(const E of KAP){const{K,T}=E;
 test(`GE.3 ${K.id}: texte(K,T) zählt jede Fassung auf – keine Blase endet mit Doppelpunkt, keine ist nur ein Zug, alle enden mit Satzzeichen`,()=>{
  assert.equal(Kp.SATZ.darauf,undefined,'„Darauf kommt:“ steht nicht mehr allein');
  for(const t of E.X){assert.ok(t&&/[.!?…]["“”»)]*$/.test(t),`ohne Satzende: ${t}`);assert.ok(!/:\s*$/.test(t),`endet mit Doppelpunkt: ${t}`);assert.ok(!ZUG.test(t),`nur ein Zug: ${t}`);assert.ok(!ZUG_VORN.test(t),`Zug vorn mit Rest: ${t}`)}
  for(const o of[...T.orte,...T.frei]){assert.ok(E.X.has(Kp.lage(K,Kp.stellung(T,o.weg))));assert.ok(E.X.has(Kp.willSatz(o.opfer,o.zug)));
   for(const a of o.frei?['f']:['f','b'])for(const t of folgenTexte(Kp.ortFolge(T,o,a)))assert.ok(E.X.has(t),`${o.falle.id} ${a}: ${t}`)}
  assert.ok(Kp.texte(K).every(t=>E.X.has(t)),'ohne Baum eine Teilmenge');assert.equal(Kp.willSatz('b','O-O'),'Schwarz will kurz rochieren.')});

 test(`GE.3 ${K.id}: Fallen-Blick, zehn geloste Runden`,async()=>{const log=await runden(E,'blick',async(ctx,rng)=>{
   // Strafe: der Lernende zieht aus dem Baum (manchmal daneben)
   await Kp.blick(ctx,T,K.fallen.filter(()=>rng()<.7).concat(K.fallen[0]),{n:6,uhr:rng()<.5})});
  assert.ok(log.some(x=>x.t.startsWith('Wir stehen im ')&&x.v!==null),'Lage mit Stimme');assert.ok(log.some(x=>/ will .* (spielen|rochieren)\.$/.test(x.t)&&x.v!==null),'Zug des Opfers mit Stimme')});

 for(const ich of['w','b'])test(`GE.3 ${K.id}: Partie mit ${ich=='w'?'Weiß':'Schwarz'}, zehn geloste Runden (Stufe 1 bis 3, Einstieg später)`,async()=>{
  const log=await runden(E,'spiel-'+ich,async(ctx,rng,s)=>{const fa=K.fallen.filter(()=>rng()<.5);if(!fa.length)fa.push(K.fallen[s%K.fallen.length]);
   if(s>2){ctx.kap.p=s>6?5:1;const r=s%3;for(const f of K.fallen)ctx.kap.f[f.id]={m:{n:2,ok:2,r,w:[],z:0,t:0},s:{n:2,ok:2,r,w:[],z:0,t:0}}}
   await Kp.spiel(ctx,T,{ich,fallen:fa})});
  assert.ok(log.length>100,'genug Blasen');assert.ok(log.some(x=>x.t==Kp.SATZ.dran))});

 test(`GE.3 ${K.id}: Hauptweg, Vorausschauen und Gegen Stockfish, je zehn geloste Runden`,async()=>{
  const h=await runden(E,'theorie',async(ctx,rng)=>{const L=K.theorie[rng()*K.theorie.length|0],ich=rng()<.5?'w':'b',z=L.z.map(x=>Array.isArray(x)?x[0]:x);
   const zieh=ctx.zieh;ctx.input=async()=>{const c=new Chess(ctx.B.game.fen()),k=Kp.stellung(T);let i=0;for(;i<z.length&&schl(k.fen())!=schl(c.fen());i++)k.move(z[i]);
    const m=c.move(rng()<.5&&z[i]?z[i]:zieh());ctx.B.set(c.fen());return{m}};await Kp.theorieSpiel(ctx,T,L,ich)});
  const v=await runden(E,'voraus',async(ctx,rng)=>{await Kp.voraus(ctx,T,K.theorie,{n:4,tiefe:2+(rng()*5|0)})});
  assert.ok(v.some(x=>x.t.startsWith('Es folgen ')&&x.v!==null),'Zugfolge als Satz mit Stimme');assert.ok(v.some(x=>x.t.startsWith('Besser als ')),'besserer Zug im Vorausschauen');
  await runden(E,'pruef',async(ctx,rng)=>{const p=K.pruef[rng()*K.pruef.length|0];ctx.input=async()=>{const c=new Chess(ctx.B.game.fen()),m=c.move(c.moves({verbose:true})[0].san);ctx.B.set(c.fen());return{m}};await Kp.pruefen(ctx,T,p)});
  assert.ok(h.some(x=>x.t.startsWith('Darauf kommt ')||x.t==Kp.SATZ.auch),'Hauptweg mit Abweichung')});

 if(K.partien.length)test(`GE.3 ${K.id}: Musterpartie, zehn geloste Runden`,async()=>{
  const log=await runden(E,'partie',async(ctx,rng)=>{const p=K.partien[rng()*K.partien.length|0],Z=p.z.split(' ');
   ctx.input=async()=>{const c=new Chess(ctx.B.game.fen()),k=Kp.stellung(T);let i=0;for(;i<Z.length&&k.fen()!=c.fen();i++)k.move(Z[i]);
    const alle=c.moves(),m=c.move(rng()<.6?Z[i]:alle[rng()*alle.length|0]);ctx.B.set(c.fen());return{m}};await Kp.mitraten(ctx,T,p)});
  assert.ok(log.some(x=>x.t.startsWith('In der Partie kam ')),'Partiezug als ganzer Satz')})}

// Die zusammengesetzten Sätze selbst
test('GE.3: Darauf, Partiezug, Zugfolge und Zug des Opfers sind je ein ganzer Satz mit dem Zug darin',()=>{
 assert.equal(Kp.daraufSatz('Nxe5'),'Darauf kommt Sxe5.');assert.equal(Kp.daraufSatz('O-O'),'Darauf kommt die kurze Rochade.');const c=Kp.stellung(KAP[0].T,'dxc3 Nxc3 d6 Bc4 Bg4 Qb3');
 assert.equal(Kp.partieSatz('Qd7'),'In der Partie kam Dd7.');assert.equal(Kp.partieSatz('O-O-O'),'In der Partie kam die lange Rochade.');assert.equal(Kp.vorausSatz(c,['Qd7','Bxf7+','Kd8']),'Es folgen 7… Dd7 8. Lxf7+ Kd8.');
 assert.equal(Kp.willSatz('w','Bxf7+'),'Weiß will Lxf7+ spielen.')});
