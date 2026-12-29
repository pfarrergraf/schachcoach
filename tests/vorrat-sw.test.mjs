import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';

// sw.js mit nachgebautem Cache und Netz ausführen (wie BE.24): Vorrat-Pakete erst bei Bedarf, eigener Zwischenspeicher
const SW=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8'),O='https://sc.test/app/',C=SW.match(/const C='([^']+)'/)[1],VO='sc-vorrat';
function welt(){const store=new Map(),netz={},L={},abrufe=[],key=r=>new URL(typeof r=='string'?r:r.url,O+'sw.js').href,
  box=n=>{if(!store.has(n))store.set(n,new Map());return store.get(n)},
  cache=n=>{const m=box(n);return{match:async(r,o)=>{let k=key(r);if(o?.ignoreSearch)k=k.split('?')[0];return m.get(k)?.clone()},put:async(r,v)=>{m.set(key(r),v)},
   keys:async()=>[...m.keys()].map(u=>new Request(u)),delete:async r=>m.delete(key(r)),addAll:async l=>{for(const u of l)abrufe.push('vorab:'+u)},add:async()=>{}}},
  caches={open:async n=>cache(n),keys:async()=>[...store.keys()],delete:async n=>store.delete(n)},
  fetch=async(r,o)=>{abrufe.push(key(r)+(o?.cache?' '+o.cache:''));const b=netz[key(r)];if(b===undefined)throw TypeError('offline');return b===null?new Response('',{status:404}):new Response(b)},
  self={location:new URL(O+'sw.js'),addEventListener:(t,f)=>L[t]=f,clients:{claim:async()=>{},matchAll:async()=>[]},registration:{scope:O},skipWaiting:()=>{}};
 vm.runInNewContext(SW,{self,caches,fetch,URL,Request,Response,setTimeout,console});
 const ereignis=async(t,url)=>{const w=[];let a;L[t]({request:url&&new Request(url),waitUntil:p=>w.push(p),respondWith:p=>a=p});const r=await a;await Promise.all(w);return r},
  inhalt=async(n,u)=>{const h=await cache(n).match(O+u);return h?h.text():undefined};
 return{store,netz,abrufe,ereignis,inhalt,cache}}

test('sw.js: Vorrat-Pakete nicht vorab, beim ersten Abruf in sc-vorrat, offline von dort',async()=>{
 const W=welt(),u='vorrat/london.json';
 assert.doesNotMatch(SW,/'vorrat\//,'kein Paket in der Vorab-Liste');
 await W.ereignis('install');assert.ok(!W.abrufe.some(a=>a.includes('vorrat/')),'Installieren holt keinen Vorrat');
 // offline ohne Kopie: Fehler, nichts gespeichert (vorrat.js gibt dann auf, der Browser rechnet selbst)
 await assert.rejects(W.ereignis('fetch',O+u));assert.equal(await W.inhalt(VO,u),undefined);
 // fehlt auf dem Server: 404 durchreichen, nicht speichern
 W.netz[O+u]=null;assert.equal((await W.ereignis('fetch',O+u)).status,404);assert.equal(await W.inhalt(VO,u),undefined);
 // erster Abruf online: aus dem Netz, ohne HTTP-Zwischenspeicher-Raten, gespeichert nur in sc-vorrat
 W.netz[O+u]='{"v":1,"a":1}';W.abrufe.length=0;
 assert.equal(await (await W.ereignis('fetch',O+u)).text(),'{"v":1,"a":1}');assert.deepEqual(W.abrufe,[O+u+' no-cache']);
 assert.equal(await W.inhalt(VO,u),'{"v":1,"a":1}');assert.equal(await W.inhalt(C,u),undefined,'nicht im App-Cache');
 // offline: aus sc-vorrat, auch mit Abfrageteil
 delete W.netz[O+u];assert.equal(await (await W.ereignis('fetch',O+u)).text(),'{"v":1,"a":1}');assert.equal(await (await W.ereignis('fetch',O+u+'?x=1')).text(),'{"v":1,"a":1}')});

test('sw.js: neu gepacktes Paket – sofort die Kopie, im Hintergrund der neue Stand für die nächste Sitzung',async()=>{
 const W=welt(),u='vorrat/caro.json';W.netz[O+u]='alt';await W.ereignis('fetch',O+u);
 W.netz[O+u]='neu';assert.equal(await (await W.ereignis('fetch',O+u)).text(),'alt');assert.equal(await W.inhalt(VO,u),'neu');
 assert.equal(await (await W.ereignis('fetch',O+u)).text(),'neu');
 // Server kurz mit Fehler: die gute Kopie bleibt
 W.netz[O+u]=null;assert.equal(await (await W.ereignis('fetch',O+u)).text(),'neu');assert.equal(await W.inhalt(VO,u),'neu');
 // andere JSON-Dateien laufen wie bisher über den App-Cache
 W.netz[O+'linien.json']='{}';await W.ereignis('fetch',O+'linien.json');assert.equal(await W.inhalt(C,'linien.json'),'{}');assert.equal(await W.inhalt(VO,'linien.json'),undefined)});

test('sw.js: Fassungswechsel löscht alte App-Caches, sc-vorrat bleibt',async()=>{
 const W=welt(),u='vorrat/slaw.json';W.netz[O+u]='s';await W.ereignis('fetch',O+u);await W.cache('sc-50').put(O+'app.js',new Response('alt'));
 await W.ereignis('activate');assert.ok(!W.store.has('sc-50'));assert.equal(await W.inhalt(VO,u),'s')});
