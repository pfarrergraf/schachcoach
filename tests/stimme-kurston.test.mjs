// voice.js kursTon und sw.js: eigener Ton je Kurs neben dem Hauptindex (Attrappen für Netz, Wiedergabe und Zwischenspeicher).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';

let laeuft=0;
const attrappe=netz=>{const alt={fetch:globalThis.fetch,Audio:globalThis.Audio,c:URL.createObjectURL,r:URL.revokeObjectURL},abrufe=[],gespielt=[],blobs={};let n=0;
 globalThis.fetch=async u=>{abrufe.push(u);const b=netz[u];return b===undefined?{ok:false}:{ok:true,json:async()=>b,arrayBuffer:async()=>new TextEncoder().encode(b).buffer}};
 globalThis.Audio=class{canPlayType(){return'probably'}play(){gespielt.push(blobs[this.src]);setImmediate(()=>this.onended?.());return Promise.resolve()}pause(){this.onpause?.()}};
 URL.createObjectURL=b=>{const u='blob:'+ ++n;blobs[u]=b;return u};URL.revokeObjectURL=()=>{};
 return{abrufe,texte:()=>Promise.all(gespielt.splice(0).map(b=>b.text())),zurueck:()=>{globalThis.fetch=alt.fetch;globalThis.Audio=alt.Audio;URL.createObjectURL=alt.c;URL.revokeObjectURL=alt.r}}};
const netzFuer=V=>{const ix=(t,p)=>({type:'audio/mp4',packs:[p],clips:{[V.hash(V.norm(t))]:[0,0,t.length]}});return{
 'audio/index.json':ix('Haupt.','m.bin'),'audio/m.bin':'Haupt.',
 'audio/kurse/index.json':{kurse:['fest','n-a']},
 'audio/kurse/fest/index.json':ix('Fest.','f.bin'),'audio/kurse/fest/f.bin':'Fest.',
 'audio/kurse/n-a/index.json':ix('Kurs.','a.bin'),'audio/kurse/n-a/a.bin':'Kurs.'}};
const sprich=async(V,t)=>{V.talk(t);await V.quiet()};

test('kursTon: Sätze kommen aus Kurs-, festem und Hauptindex, jedes Paket aus seinem Ordner',async()=>{
 const netz={},A=attrappe(netz);try{const V=await import('../voice.js?kt=1');Object.assign(netz,netzFuer(V));V.opt.on=true;
  await sprich(V,'Kurs.');assert.deepEqual(await A.texte(),[],'ohne kursTon stumm');
  await V.kursTon('n-a');await sprich(V,'Haupt. Kurs. Fest.');assert.deepEqual(await A.texte(),['Haupt.','Kurs.','Fest.'])}finally{A.zurueck()}});

test('kursTon: Kurs ohne Ton wird nicht abgerufen, der Hauptindex bleibt',async()=>{
 const netz={},A=attrappe(netz);try{const V=await import('../voice.js?kt=2');Object.assign(netz,netzFuer(V));V.opt.on=true;
  await V.kursTon('e-fehlt');await sprich(V,'Haupt.');await sprich(V,'Kurs.');assert.deepEqual(await A.texte(),['Haupt.']);
  assert.ok(!A.abrufe.some(u=>u.includes('e-fehlt')));
  delete netz['audio/kurse/index.json'];await V.kursTon('n-a');await sprich(V,'Haupt.');assert.deepEqual(await A.texte(),['Haupt.'])}finally{A.zurueck()}});

test('sw.js: jeder Tonindex räumt nur seinen eigenen Ordner; Kurspakete überleben den Hauptindex, veraltete gehen',async()=>{
 const O='https://sc.test/app/',SW=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8'),store=new Map(),netz={},L={},
  key=r=>new URL(typeof r=='string'?r:r.url,O+'sw.js').href,box=n=>{if(!store.has(n))store.set(n,new Map());return store.get(n)},
  cache=n=>{const m=box(n);return{match:async r=>m.get(key(r))?.clone(),put:async(r,v)=>{m.set(key(r),v)},keys:async()=>[...m.keys()].map(u=>new Request(u)),delete:async r=>m.delete(key(r))}},
  caches={open:async n=>cache(n),keys:async()=>[...store.keys()],delete:async n=>store.delete(n)},
  fetch=async r=>{const b=netz[key(r)];if(b===undefined)throw TypeError('offline');return new Response(b)},
  self={location:new URL(O+'sw.js'),addEventListener:(t,f)=>L[t]=f,clients:{claim:async()=>{},matchAll:async()=>[]},registration:{scope:O},skipWaiting:()=>{}};
 vm.runInNewContext(SW,{self,caches,fetch,URL,Request,Response,setTimeout,console});
 for(const f of ['audio/coach.neu.bin','audio/coach.alt.bin','audio/kurse/n-a/n-a.neu.bin','audio/kurse/n-a/n-a.alt.bin','audio/kurse/n-b/n-b.x.bin'])await cache('sc-ton-b').put(O+f,new Response(f));
 const lade=async f=>{let a;const w=[];L.fetch({request:new Request(O+f),waitUntil:p=>w.push(p),respondWith:p=>a=p});await a;await Promise.all(w)},
  da=async()=>(await cache('sc-ton-b').keys()).map(r=>r.url.slice(O.length)).sort();
 netz[O+'audio/index.json']=JSON.stringify({packs:['coach.neu.bin']});await lade('audio/index.json');
 assert.deepEqual(await da(),['audio/coach.neu.bin','audio/kurse/n-a/n-a.alt.bin','audio/kurse/n-a/n-a.neu.bin','audio/kurse/n-b/n-b.x.bin']);
 netz[O+'audio/kurse/n-a/index.json']=JSON.stringify({packs:['n-a.neu.bin']});await lade('audio/kurse/n-a/index.json');
 assert.deepEqual(await da(),['audio/coach.neu.bin','audio/kurse/n-a/n-a.neu.bin','audio/kurse/n-b/n-b.x.bin'])});
