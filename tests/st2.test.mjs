// ST.2 Coach-Runde: jede Meldung hat eine Sprechfassung (Satz, wie er dasteht; lange Zugfolgen gekürzt), „Dein Zug?“ höchstens einmal je
// Runde und ohne Zugnummer. Geprüft mit einem gedachten Clip-Index wie tests/st1.test.mjs.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {coachLauf,deText,KNOPF} from '../coachpartie-lauf.js';
import {segments,norm,moveParts,sprechfassung,KURZ_UMSTELLUNG} from '../voice.js';import {de} from '../explain.js';
const D=JSON.parse(fs.readFileSync(new URL('../repertoire.json',import.meta.url))),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};

// Schein-Kontext: say und ask mit Stimme ins Protokoll; zuege: SAN oder null (= „Runde beenden“); runden: so oft „Noch eine Runde“
function schein(zuege,runden=0){const log=[],Q=[...zuege];let jetzt=[],n=runden;
 const ctx={log,B:{can:null,set(){},hint(){}},say:(t,c='',v=t)=>log.push({art:'say',t,c,v}),ask:(t,c='',v=t)=>{if(t)log.push({art:'ask',t,v})},
  bar(){},pause:async()=>{},alive:()=>true,de,acts:l=>{jetzt=l},
  input:()=>{const z=Q.shift();if(!z){const b=jetzt.find(x=>x[0]==KNOPF.beenden);setTimeout(()=>b[1](),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async l=>{const k=l.map(x=>x[0]);if(k.includes(KNOPF.nochEine)){log.push({art:'runde'});return n-->0?1:0}return k.includes(KNOPF.weiter)?'weiter':l.at(-1)[1]}};
 return ctx}
const runden=log=>{const R=[[]];for(const x of log)if(x.art=='runde')R.push([]);else R.at(-1).push(x);return R.slice(0,-1)};

test('ST.2: in der Coach-Runde hat jede Meldung eine Stimme – der Satz, wie er dasteht',async()=>{
 const ctx=schein(['d4','Bf4','Nf3','d4','Bf4','Nf3'],1);await coachLauf(ctx,{system:'london'},{baum,rechne:nie},{rng:()=>0,ende:4});
 const S=ctx.log.filter(x=>x.art=='say');assert.ok(S.length>4,JSON.stringify(S));
 for(const x of S){assert.notEqual(x.v,null,'stumm: '+x.t);assert.equal(x.v,sprechfassung(x.t),x.t)}
 assert.ok(S.some(x=>x.t.startsWith('Der Gegner spielt ')),S.map(x=>x.t).join('\n'))});

test('ST.2: „Dein Zug?“ spricht einmal je Runde, die Zugnummer steht nur in der Schrift',async()=>{
 const ctx=schein(['d4','Bf4','Nf3','d4','Bf4','Nf3'],1);await coachLauf(ctx,{system:'london'},{baum,rechne:nie},{rng:()=>0,ende:4});
 const R=runden(ctx.log);assert.equal(R.length,2);
 for(const r of R){const A=r.filter(x=>x.art=='ask'&&x.t.startsWith('Dein Zug?'));assert.ok(A.length>1,JSON.stringify(A));
  assert.match(A[0].t,/^Dein Zug\? \(Zug \d+\)$/);assert.deepEqual(A.map(x=>x.v),['Dein Zug?',...A.slice(1).map(()=>null)])}});

// gedachter Index: feste Satzteile, Eröffnungsnamen der Runde, Zugansagen
test('ST.2: Eröffnung und Gegnerzug lassen sich aus Bausteinen sprechen',async()=>{
 const ctx=schein(['d4','Bf4','Nf3']);await coachLauf(ctx,{system:'london'},{baum,rechne:nie},{rng:()=>0,ende:4});
 const S=ctx.log.filter(x=>x.art=='say'),lage=S.filter(x=>/^(Der Gegner spielt|Eröffnung:) /.test(x.t));assert.ok(lage.length>=2,S.map(x=>x.t).join('\n'));
 const H=new Set(['Der Gegner spielt','Eröffnung'].map(norm));
 for(const x of lage){const m=x.t.match(/^Eröffnung: (.+)\.$/);if(m)H.add(norm(m[1]));else{const z=moveParts(x.t.slice(18));for(const p of z.parts)H.add(norm(p))}}
 for(const x of lage)assert.ok(segments(x.v,k=>H.has(k)),'nicht zusammensetzbar: '+x.v);
 // fehlt die Zugansage, bleibt der Satz stumm
 const zug=lage.find(x=>x.t.startsWith('Der Gegner'));assert.equal(segments(zug.v,k=>H.has(k)&&!k.includes(' nach ')&&!k.includes(' schlägt ')),null)});

test('ST.2: Zugumstellung gesprochen gekürzt, wenn mehr als vier Halbzüge',()=>{
 const satz=(f,n)=>{const B=baum[f];for(const [id,k] of Object.entries(B.K))if(k.tr?.length){const h=Bm.hinweise(B,id).find(x=>x.art=='umstellung');
  const z=h.text.split(/\s+/).filter(w=>moveParts(w.replace(/^\d+\./,''))).length;if(n(z))return deText(h.text,de)}};
 const vier=satz('weiss',z=>z==4),lang=satz('schwarz',z=>z>4);assert.ok(vier&&lang);
 assert.equal(sprechfassung(vier),vier,'vier Halbzüge bleiben');assert.equal(sprechfassung(lang),KURZ_UMSTELLUNG);
 // nur der Satz mit der Folge wird ersetzt, die anderen bleiben
 assert.equal(sprechfassung('Der Gegner spielt Sc3. '+lang+' Dein Zug?'),'Der Gegner spielt Sc3. '+KURZ_UMSTELLUNG+' Dein Zug?');
 // die Zugumstellung der Coach-Runde läuft durch dieselbe Sprechfassung (Lage aus coachpartie.js)
 const t=Co.lage({zug:'Nc3',zusatz:[lang]},de);assert.ok(t.includes(lang))});

test('ST.2: Züge von Schwarz mit „…“ sind Zugansagen (deText schreibt …exf4)',()=>{
 const H=new Set(['übersieht','Läufer nach f4','Bauer schlägt f4','Der Gegner spielt','Springer nach f6'].map(norm)),has=k=>H.has(k);
 assert.deepEqual(segments('Lf4 übersieht …exf4.',has),[norm('Läufer nach f4'),'übersieht',norm('Bauer schlägt f4')]);
 assert.deepEqual(segments('Der Gegner spielt …Sf6.',has),[norm('Der Gegner spielt'),norm('Springer nach f6')]);
 assert.deepEqual(segments('…Sf6',has),[norm('Springer nach f6')])});

// ST.2 Sparring (baum.js baumSparring): Attrappe wie tests/coachpartie-abwaegen-baum.test.mjs, say und ask mit Stimme wie app.js (v = t)
const {Chess}=await import('../chess.js');const Ln=await import('../lernen.js');
const epd=f=>f.split(' ').slice(0,4).join(' ');
function sparSchein(B,falsch=new Set,begleite){const log=[];let n=0;
 const Brett={fen:new Chess().fen(),can:null,set(f){this.fen=f},hint(){},arrows(){}},P=Bm.positionen(B);
 const zug=f=>{n++;if(falsch.has(n)){const c=new Chess(f),soll=[...P.values()].find(p=>epd(p.fen)==epd(f));
   return c.moves().find(m=>m!=B.K[[...P].find(([,p])=>p===soll)[0]].e?.m)}for(const [id,p] of P)if(epd(p.fen)==epd(f))return B.K[id].e?.m;return null};
 const ctx={B:Brett,de,say:(t,c='',v=t)=>log.push({art:'say',t,c,v}),ask:(t,c='',v=t)=>{if(t)log.push({art:'ask',t,v})},acts:()=>{},
  talk:{innerHTML:'',lastElementChild:null,querySelectorAll:()=>[],querySelector:()=>null},pause:async()=>{},alive:()=>{},bar:()=>{},stand:Ln.neuerStand(),
  kat:{nach:{zug:[]},karten:new Map},save:()=>{},choose:async l=>l.find(x=>x[0]=='Weiter')?.[1]??l[0][1],
  input:async()=>{const san=zug(Brett.fen);return{m:new Chess(Brett.fen).move(san)}},begleite};
 return{ctx,log}}

test('ST.2 Sparring: jede Meldung spricht, nur Statistik und Buchende-Zeile (über die Aufgabe gesprochen) bleiben stumm',async()=>{
 for(const f of ['weiss','schwarz']){const B=baum[f],{ctx,log}=sparSchein(B,new Set([2]));const r=await Bm.baumSparring(ctx,B,{rng:()=>0});
  const S=log.filter(x=>x.art=='say'),stat=S.at(-1);assert.equal(stat.t,r.text);assert.equal(stat.v,null,'Statistik stumm');
  // dieselbe Sprechfassung höchstens einmal je Lauf (wiederholt: stumm)
  const schon=new Set;for(const x of S.slice(0,-1)){if(x.t.startsWith('Buch endet')){assert.equal(x.v,null);continue}
   const sf=x.t.startsWith('Gesucht war')?x.t.replace(/^Gesucht war (.+) \(Zug \d+\)\.$/,'Gesucht war: $1.'):sprechfassung(x.t);
   if(schon.has(sf))assert.equal(x.v,null,'doppelt: '+x.t);else{assert.equal(x.v,sf,x.t);schon.add(sf)}}
  // falscher Zug: gesprochen ohne Zugnummer
  const g=S.find(x=>x.t.startsWith('Gesucht war'));assert.ok(g,S.map(x=>x.t).join('\n'));assert.match(g.t,/ \(Zug \d+\)\.$/);
  assert.equal(g.v,g.t.replace(/^Gesucht war (.+) \(Zug \d+\)\.$/,'Gesucht war: $1.'),'wie kette.js und app.js');
  // „Richtig.“ höchstens einmal gesprochen
  const R=S.filter(x=>x.t=='Richtig.');assert.ok(R.length>1);assert.deepEqual(R.map(x=>x.v),['Richtig.',...R.slice(1).map(()=>null)]);
  // Hinweise: Zugumstellung über dieselbe Sprechfassung (lang: gekürzt)
  const U=S.filter(x=>x.t.startsWith('Diese Stellung kennst du auch über')).map(x=>x.v).filter(Boolean);assert.equal(new Set(U).size,U.length);
  if(f=='weiss')assert.deepEqual(U.filter(v=>v==KURZ_UMSTELLUNG),[KURZ_UMSTELLUNG],'zwei lange Zugumstellungen, gesprochen nur einmal')}});

test('ST.2 Sparring: „Dein Zug?“ spricht einmal je Lauf, die Zugnummer nie; das Buchende über die Aufgabenzeile',async()=>{
 const B=baum.weiss,{ctx,log}=sparSchein(B);await Bm.baumSparring(ctx,B,{rng:()=>0});
 const A=log.filter(x=>x.art=='ask');assert.ok(A.length>2,JSON.stringify(A));
 const be=A.filter(x=>x.v&&x.v!='Dein Zug?');for(const x of be)assert.match(x.v,/^Bis Zug \d+ ist das Theorie\./);
 const dz=A.filter(x=>!be.includes(x));assert.match(dz[0].t,/^Dein Zug.*\(Zug \d+\)$/);
 assert.deepEqual(dz.map(x=>x.v),['Dein Zug?',...dz.slice(1).map(()=>null)])});

test('ST.2 Sparring: Begleiter ohne Stimme (v null) sprechen die Sprechfassung, mit Stimme ihr v, jede Fassung einmal je Lauf',async()=>{
 const B=baum.weiss,{ctx,log}=sparSchein(B,new Set,()=>[{t:'Meist kommt jetzt Sf6.',cls:'',v:null},{t:'Der Gegner will e5.',cls:'',v:'Gegnerplan e5'}]);
 await Bm.baumSparring(ctx,B,{rng:()=>0});const S=log.filter(x=>x.art=='say');
 const a=S.filter(x=>x.t=='Meist kommt jetzt Sf6.'),b=S.filter(x=>x.t=='Der Gegner will e5.');assert.ok(a.length>1&&b.length>1,S.map(x=>x.t).join('\n'));
 assert.deepEqual(a.map(x=>x.v),[sprechfassung(a[0].t),...a.slice(1).map(()=>null)]);assert.deepEqual(b.map(x=>x.v),['Gegnerplan e5',...b.slice(1).map(()=>null)])});
