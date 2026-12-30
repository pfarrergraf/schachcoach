import test from 'node:test';import assert from 'node:assert/strict';import {FOLGEN,bilder,texte,zeige} from '../folgen.js';import {LESSONS} from '../lessons.js';
import {segments,hash} from '../voice.js';import {TEXTE} from '../tools/stimme.mjs';
const da=new Set(Object.values(TEXTE).flatMap(p=>Object.keys(p)));
test('Folgen: legal, bekannte Gruppe, jeder Text hat eine Stimme, Pfeile gültig',()=>{assert.equal(new Set(FOLGEN.map(f=>f.id)).size,FOLGEN.length);const g=new Set(LESSONS.map(l=>l.group));
 for(const F of FOLGEN){assert.ok(g.has(F.gruppe),F.gruppe);const P=bilder(F);assert.ok(P.length>10);assert.ok(P.some(b=>b.k=='Merksatz'),F.id);assert.ok(P.some(b=>b.k=='Hier darfst du nicht hineintappen'),F.id);
  for(const b of P)for(const[a,z]of b.a){assert.match(a+z,/^([a-h][1-8]){2}$/);assert.notEqual(a,z)}
  for(const t of texte(F))assert.ok(segments(t,k=>da.has(hash(k))),t)}});
test('Folgen: läuft durch, Pause hält an, Zurück und Vor springen',async()=>{const F=FOLGEN[0],n=bilder(F).filter(b=>b.text).length;let kn=[],ges=[],aktion=null;
 const ctx={B:{set(){},arrows(){},badge(){}},say:(t,c,v)=>{if(v!==null){ges.push(t);aktion?.(ges.length)}},acts:l=>kn=l,bar(){},line(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve()};
 const w=()=>new Promise(r=>setImmediate(r)),druck=t=>kn.find(k=>k[0]==t)[1]();
 assert.equal(await zeige(ctx,F,w),'fertig');assert.equal(ges.length,n);
 ges=[];aktion=k=>{if(k==3){aktion=null;setImmediate(()=>druck('Zurück'))}};await zeige(ctx,F,()=>new Promise(r=>setTimeout(r,5)));assert.equal(ges[3],ges[1]);
 ges=[];let fertig=false;aktion=k=>{if(k==2){aktion=null;druck('Pause')}};const p=zeige(ctx,F,w).then(()=>fertig=true);await new Promise(r=>setTimeout(r,60));assert.equal(fertig,false);assert.equal(ges.length,2);druck('Weiter');await p;assert.equal(ges[2],ges[1],'nach der Pause kommt der Satz noch einmal')
 // In der Pause überspringt „Vor“ keinen Satz
 ges=[];aktion=k=>{if(k==1){aktion=null;druck('Pause')}};const alle=bilder(F).filter(b=>b.text).map(b=>b.text),q=zeige(ctx,F,w);await w();for(let k=0;k<n;k++){druck('Vor');await w();await w()}assert.equal(await q,'fertig');assert.deepEqual(ges,alle)});
import fs from 'node:fs';import {leiste} from '../folgen.js';import {zugText} from '../kette.js';import {de} from '../explain.js';
const W=JSON.parse(fs.readFileSync(new URL('../folgen-wert.json',import.meta.url)));
test('Folgen: Bewertung zu jeder Stellung, Zeichen passen zum Verlust, schlechte Züge werden benannt',()=>{
 const g=c=>100/(1+Math.exp(-.00368208*c)),MIN={'?!':3,'?':8,'??':14},MAX={'?!':12,'?':18},f=[];
 for(const F of FOLGEN)for(const[i,b]of bilder(F).entries()){if(!W[b.fen]){f.push(`${F.id}: ohne Bewertung ${b.fen}`);continue}if(!b.zug)continue;
  const v=(b.zug.color=='w'?1:-1)*(g(W[b.zug.before][0])-g(W[b.fen][0])),w=`${F.id} ${b.zug.san}${b.m} verliert ${v.toFixed(1)}`;
  // Ohne Fehlerzeichen darf ein Zug wenig verlieren, außer der Text nennt den stärkeren
  if(b.m.includes('?')){if(v<MIN[b.m]||v>(MAX[b.m]??101))f.push(w)}else if(b.m?v>4:v>6.5&&!/stärker wäre/.test(bilder(F).slice(i).find(x=>x.text).text))f.push(w)}
 assert.deepEqual(f,[])});
test('Leiste: Text und Anteil',()=>{assert.deepEqual(leiste(0),{t:'0,0',p:50});assert.equal(leiste(134).t,'+1,3');assert.equal(leiste(-40).t,'−0,4');assert.equal(leiste(9970).t,'+#3');assert.equal(leiste(-1e4).p,0);assert.ok(leiste(300).p>70&&leiste(300).p<80)});
test('Notation: eine Nummer je Zugpaar, sichtbare Texte ohne englische Figuren',()=>{
 const z='e4 c5 Nf3 Nc6 O-O'.split(' ').map((san,ply)=>({san,ply,n:Math.floor(ply/2)+1})),t=(a,b)=>zugText(null,z.slice(a,b),de).replace(/\u00a0/g,' ');
 assert.equal(t(0,5),'1. e4 c5  2. Sf3 Sc6  3. 0-0');assert.equal(t(1,3),'1… c5  2. Sf3');
 const re=/(?<![\wäöü])(?:[NBQR][a-h]?[1-8]?x?[a-h][1-8]|O-O)/,j=n=>JSON.parse(fs.readFileSync(new URL('../'+n,import.meta.url))),s=[];
 for(const y of j('linien.json').systeme)for(const l of y.linien)s.push(l.n,l.lab,...[...Object.values(l.f||{}),l.fa].flatMap(q=>q?[q.q,q.w,...q.o||[]]:[]));
 s.push(...Object.values(j('openings.json')),...FOLGEN.flatMap(f=>[f.titel,f.kurz,...texte(f)]));
 for(const L of LESSONS)for(const Q of [L,...[].concat(L.alt||[])]){s.push(L.title,L.idea,Q.intro,Q.end);for(const x of Q.line)s.push(...(Array.isArray(x)?[x[1]]:x.m?[x.q,x.h,x.t]:[]))}
 assert.deepEqual(s.filter(x=>x&&re.test(x)),[])});
test('Folgen: die Pause von außen (App verlassen, Benachrichtigung) ist dieselbe wie der Knopf; nach dem Verlassen endet der Lauf',async()=>{const F=FOLGEN[0],w=()=>new Promise(r=>setImmediate(r));let kn=[],ges=0,halte,an=[],weg=false;class Stop extends Error{}
 const ctx={B:{set(){},arrows(){},badge(){}},say:(t,c,v)=>{if(v!==null)ges++},acts:l=>kn=l,bar(){},line(){},tick(){},alive(){if(weg)throw new Stop},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),pause:f=>halte=f,pausiert:x=>an.push(x)};
 const p=zeige(ctx,F,()=>new Promise(r=>setTimeout(r,5))).catch(e=>e);await w();halte(true);halte(true);const n=ges;await new Promise(r=>setTimeout(r,60));assert.equal(ges,n);assert.ok(kn.some(k=>k[0]=='Weiter'));
 kn.find(k=>k[0]=='Weiter')[1]();assert.deepEqual(an,[true,false]);await new Promise(r=>setTimeout(r,60));assert.ok(ges>n);weg=true;assert.ok(await p instanceof Stop);const m=ges;await new Promise(r=>setTimeout(r,40));assert.equal(ges,m)});
test('Abspieler prüfen ihren eigenen Lauf, nie den gerade aktuellen',async()=>{const q=(await import('node:fs')).readFileSync(new URL('../app.js',import.meta.url),'utf8');assert.ok(!q.includes('alive:()=>alive()'))});
