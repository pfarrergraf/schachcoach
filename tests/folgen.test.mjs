import test from 'node:test';import assert from 'node:assert/strict';import {FOLGEN,bilder,texte,zeige} from '../folgen.js';import {LESSONS} from '../lessons.js';
import {segments,hash} from '../voice.js';import {TEXTE} from '../tools/stimme.mjs';
const da=new Set(Object.values(TEXTE).flatMap(p=>Object.keys(p)));
test('Folgen: legal, bekannte Gruppe, jeder Text hat eine Stimme, Pfeile gültig',()=>{assert.equal(new Set(FOLGEN.map(f=>f.id)).size,FOLGEN.length);const g=new Set(LESSONS.map(l=>l.group));
 for(const F of FOLGEN){assert.ok(g.has(F.gruppe),F.gruppe);const P=bilder(F);assert.ok(P.length>10);assert.ok(P.some(b=>b.k=='Merksatz'),F.id);assert.ok(P.some(b=>b.k=='Hier darfst du nicht hineintappen'),F.id);
  for(const b of P)for(const[a,z]of b.a){assert.match(a+z,/^([a-h][1-8]){2}$/);assert.notEqual(a,z)}
  for(const t of texte(F))assert.ok(segments(t,k=>da.has(hash(k))),t)}});
test('Folgen: läuft durch, Pause hält an, Zurück und Vor springen',async()=>{const F=FOLGEN[0],n=bilder(F).filter(b=>b.text).length;let kn=[],ges=[],aktion=null;
 const ctx={B:{set(){},arrows(){}},say:(t,c,v)=>{if(v!==null){ges.push(t);aktion?.(ges.length)}},acts:l=>kn=l,bar(){},line(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve()};
 const w=()=>new Promise(r=>setImmediate(r)),druck=t=>kn.find(k=>k[0]==t)[1]();
 assert.equal(await zeige(ctx,F,w),'fertig');assert.equal(ges.length,n);
 ges=[];aktion=k=>{if(k==3){aktion=null;setImmediate(()=>druck('Zurück'))}};await zeige(ctx,F,()=>new Promise(r=>setTimeout(r,5)));assert.equal(ges[3],ges[1]);
 ges=[];let fertig=false;aktion=k=>{if(k==2){aktion=null;druck('Pause')}};const p=zeige(ctx,F,w).then(()=>fertig=true);await new Promise(r=>setTimeout(r,60));assert.equal(fertig,false);assert.equal(ges.length,2);druck('Weiter');await p;assert.equal(ges[2],ges[1],'nach der Pause kommt der Satz noch einmal')
 // In der Pause überspringt „Vor“ keinen Satz
 ges=[];aktion=k=>{if(k==1){aktion=null;druck('Pause')}};const alle=bilder(F).filter(b=>b.text).map(b=>b.text),q=zeige(ctx,F,w);await w();for(let k=0;k<n;k++){druck('Vor');await w();await w()}assert.equal(await q,'fertig');assert.deepEqual(ges,alle)});
