// Buch und Engine (BT.1, docs/buch-und-engine.md): linien-wert.json passt zu linien.json und repertoire.json,
// jeder Zug ist spielbar, die Einstufung folgt aus den Zahlen. Der Test rechnet nichts.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {Chess} from '../chess.js';
const url=n=>new URL('../'+n,import.meta.url);
const L=JSON.parse(fs.readFileSync(url('linien.json'))),R=JSON.parse(fs.readFileSync(url('repertoire.json')));
const W=JSON.parse(fs.readFileSync(url('linien-wert.json')));
const k4=c=>c.fen().split(' ').slice(0,4).join(' ');
const MATT=10000;

// Prüft einen Eintrag [t,e,b,z,d,v,k,u] für den Zug m in der Stellung c; gibt eine Fehlermeldung oder ''
function pruefe(c,m,r,wo){
 const f=s=>`${wo}: ${s} ${JSON.stringify(r)}`;
 if(!Array.isArray(r)||r.length!=8)return f('Eintrag hat nicht 8 Felder');
 const [t,e,b,z,d,v,k,u]=r,leg=c.moves();
 if(t!==W.einst.tiefe&&t!==W.einst.knappTiefe)return f('Tiefe');
 if(!Number.isInteger(e)||Math.abs(e)>MATT)return f('Bewertung');
 if(!leg.includes(b))return f('bester Zug nicht spielbar');
 if(leg.length==1){if(z!==null||d!==null)return f('nur ein Zug, aber zweitbester');}
 else{if(!leg.includes(z)||z==b)return f('zweitbester Zug nicht spielbar');if(!Number.isInteger(d)||d<0)return f('Abstand')}
 if(!Number.isInteger(v)||v<0)return f('Verlust');if(m==b&&v!==0)return f('bester Zug mit Verlust');
 if(u!==0&&u!==1)return f('u');
 const soll=leg.length==1||(m==b&&u==1)?'b':v<=W.einst.gleich?'g':'s';
 if(k!==soll)return f(`Einstufung ${k}, aus den Zahlen folgt ${soll}`);
 return '';
}

test('linien-wert: Kopf mit Engine, Einstellungen und Prüfsumme der Linien; Größe unter 300 kB',()=>{
 assert.equal(W.v,1);assert.match(W.motor,/^Stockfish /);
 const e=W.einst;assert.equal(e.tiefe,26);assert.equal(e.knappTiefe,30);assert.equal(e.knapp,15);assert.equal(e.gleich,10);
 assert.equal(e.fenster,22);assert.equal(e.multipv,3);assert.ok(Number.isInteger(e.faeden)&&e.faeden>0,'Fäden im Kopf');
 const t=L.systeme.flatMap(s=>s.linien.map(l=>`${l.id} ${l.z}\n`)).join('');
 assert.equal(W.summe,crypto.createHash('sha256').update(t,'utf8').digest('hex').slice(0,16),'Prüfsumme passt nicht zu linien.json: tools/linien-pruef.py rechnen, dann schreiben');
 assert.ok(fs.statSync(url('linien-wert.json')).size<300*1024,'linien-wert.json über 300 kB')});

test('linien-wert: jede Linie hat Werte für jeden Halbzug, Züge spielbar, Einstufung folgt aus den Zahlen',()=>{
 const fehler=[],gleich=new Map;let n=0;
 const ids=new Set(L.systeme.flatMap(s=>s.linien.map(l=>l.id)));
 for(const id of Object.keys(W.linien))if(!ids.has(id))fehler.push('Werte ohne Linie: '+id);
 for(const s of L.systeme)for(const l of s.linien){
  const w=W.linien[l.id];if(!w){fehler.push('ohne Werte: '+l.id);continue}
  const z=l.z.split(' ');if(w.h.length!=z.length){fehler.push(`${l.id}: ${w.h.length} Einträge, ${z.length} Halbzüge`);continue}
  const c=new Chess;
  z.forEach((m,i)=>{const r=w.h[i],p=pruefe(c,m,r,`${l.id} Halbzug ${i} (${m})`);if(p)fehler.push(p);
   const key=k4(c)+'|'+m,alt=gleich.get(key);if(alt&&JSON.stringify(alt)!=JSON.stringify(r))fehler.push(`${l.id} Halbzug ${i}: gleiche Stellung, andere Werte`);gleich.set(key,r);
   c.move(m);n++});
  if(!Number.isInteger(w.ez)||Math.abs(w.ez)>MATT)fehler.push(l.id+': Endbewertung ez fehlt')}
 assert.deepEqual(fehler.slice(0,20),[]);assert.ok(n>4000,'alle Halbzüge')});

test('linien-wert: jeder eigene Zug im Baum repertoire.json hat Werte, Einstufung folgt aus den Zahlen',()=>{
 const fehler=[];
 for(const f of ['schwarz','weiss']){const K=R[f].k,seen=new Set,stack=[[R[f].wurzel,new Chess]];let n=0;
  while(stack.length){const [id,c]=stack.pop();if(seen.has(id))continue;seen.add(id);const k=K[id];
   if(k.e){n++;const r=(W.baum[f]||{})[id];if(!r)fehler.push(`${f} ${id}: ohne Werte`);else{const p=pruefe(c,k.e.m,r,`${f} ${id} (${k.e.m})`);if(p)fehler.push(p)}}
   for(const g of [...(k.g||[]),...(k.a||[]),...(k.e?[k.e]:[])])if(g.n!=null){const d=new Chess(c.fen());d.move(g.m);stack.push([g.n,d])}}
  assert.equal(Object.keys(W.baum[f]||{}).length,n,f+': Werte ohne Knoten');assert.ok(n>1000,f)}
 assert.deepEqual(fehler.slice(0,20),[])});

// BT.4 Wächter: kein als Stockfish geführter eigener Zug ist „schwächer“ – weder in den Linien noch im Baum.
// Buch-, Lektions- und Systemzüge dürfen schwächer sein; ihr Abstand steht in linien-wert.json.
function schwaechereS(W){
 const aus=[];
 for(const s of L.systeme){const eigen=s.seite=='w'?0:1;
  for(const l of s.linien){const w=W.linien[l.id];if(!w)continue;const z=l.z.split(' ');
   for(let i=eigen;i<z.length;i+=2)if(l.q[i]=='S'&&w.h[i][6]=='s')aus.push(`${l.id} Halbzug ${i} ${z[i]} (Verlust ${w.h[i][5]})`)}}
 for(const f of ['schwarz','weiss'])for(const [id,r] of Object.entries(W.baum[f]||{})){const e=R[f].k[id]?.e;
  if(e&&e.q=='S'&&r[6]=='s')aus.push(`Baum ${f} ${id} ${e.m} (Verlust ${r[5]})`)}
 return aus}

test('linien-wert: kein eigener Stockfish-Zug (q = S) ist schwächer, in den Linien und im Baum',()=>{
 assert.deepEqual(schwaechereS(W),[],'eigene Stockfish-Züge schwächer: tools/linien.py bzw. tools/repertoire.py bauen, dann tools/linien-pruef.py rechnen und schreiben')});

test('linien-wert: Gegenprobe – ein künstlich verschlechterter eigener Stockfish-Zug fällt auf, in der Linie und im Baum',()=>{
 let linie=null,knoten=null;
 for(const s of L.systeme){const eigen=s.seite=='w'?0:1;for(const l of s.linien){const i=[...l.q].findIndex((q,j)=>q=='S'&&j%2==eigen);if(i>=0&&!linie)linie=[l.id,i]}}
 for(const f of ['schwarz','weiss'])for(const id of Object.keys(W.baum[f]||{}))if(!knoten&&R[f].k[id]?.e?.q=='S')knoten=[f,id];
 assert.ok(linie&&knoten,'eigener Stockfish-Zug in Linie und Baum vorhanden');
 const V=structuredClone(W);V.linien[linie[0]].h[linie[1]][6]='s';V.baum[knoten[0]][knoten[1]][6]='s';
 const aus=schwaechereS(V);
 assert.equal(aus.length,2,aus.join('; '));assert.match(aus[0],new RegExp('^'+linie[0]+' Halbzug '+linie[1]+' '));assert.match(aus[1],new RegExp('^Baum '+knoten[0]+' '+knoten[1]+' '))});
