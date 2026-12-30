// ku-ton8 (2): Kurston auf einer zweiten Adresse (nur vorbereitet; Voreinstellung bleibt audio/kurse/ der eigenen Adresse).
// Geprüft: eine Konstante (voice.js KURSTON = sw.js KT), Laden mit CORS, Offline aus dem Zwischenspeicher, Aufräumen je Adresse und Ordner,
// Fehlerfall ohne CORS-Kopf still. Browserteil: zwei Testserver auf Wegwerf-Ports (zwei Ursprünge), echtes sw.js, voice.js nur mit ersetzter Konstante.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import vm from 'node:vm';
import {filmbrowser} from '../tools/kurs-film.mjs';
import * as V from '../voice.js';

const quelle=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const VOICE=quelle('voice.js'),SW=quelle('sw.js'),KURSTON=VOICE.match(/export const KURSTON='([^']*)'/)?.[1],KT=SW.match(/const KT='([^']*)'/)?.[1];

test('Kurston-Adresse: genau eine Einstellung, voice.js KURSTON und sw.js KT gleich, eigene oder absolute Adresse',()=>{
 // heute die eigene Adresse; nach dem Umzug eine absolute Adresse mit / am Ende
 assert.match(KURSTON,/^(audio\/kurse\/|https:\/\/[^/]+\/(?:[^/]+\/)*)$/);assert.equal(KT,KURSTON,'sw.js KT wie voice.js KURSTON setzen');
 assert.equal(VOICE.split(`'${KURSTON}'`).length,2,'die Adresse steht in voice.js nur einmal');assert.equal(SW.split(`'${KT}'`).length,2,'in sw.js nur einmal')});

test('sw.js mit fremder Kurston-Adresse: speichert Index und Pakete, liefert sie offline, räumt nur Ordner derselben Adresse, lässt anderes Fremdes durch',async()=>{
 const O='https://sc.test/app/',T='https://ton.test/ton/',S=SW.replace(`const KT='${KT}'`,`const KT='${T}'`),store=new Map(),netz={},L={},
  key=r=>new URL(typeof r=='string'?r:r.url,O+'sw.js').href,box=n=>{if(!store.has(n))store.set(n,new Map());return store.get(n)},
  cache=n=>{const m=box(n);return{match:async r=>m.get(key(r).split('?')[0])?.clone(),put:async(r,v)=>{m.set(key(r),v)},keys:async()=>[...m.keys()].map(u=>new Request(u)),delete:async r=>m.delete(key(r))}},
  caches={open:async n=>cache(n),keys:async()=>[...store.keys()],delete:async n=>store.delete(n)},abrufe=[],
  fetch=async r=>{abrufe.push(key(r));const b=netz[key(r)];if(b===undefined)throw TypeError('offline');return new Response(b)},
  self={location:new URL(O+'sw.js'),addEventListener:(t,f)=>L[t]=f,clients:{claim:async()=>{},matchAll:async()=>[]},registration:{scope:O},skipWaiting:()=>{}};
 vm.runInNewContext(S,{self,caches,fetch,URL,Request,Response,setTimeout,console});
 const C=SW.match(/const C='([^']+)'/)[1],
  lade=async u=>{let a=null;const w=[];L.fetch({request:new Request(u),waitUntil:p=>w.push(p),respondWith:p=>a=p});const r=await a;await Promise.all(w);return r&&r.text()},
  ton=async()=>(await cache('sc-ton-b').keys()).map(r=>r.url).sort();
 netz[T+'n-a/a.neu.bin']='A';assert.equal(await lade(T+'n-a/a.neu.bin'),'A');
 delete netz[T+'n-a/a.neu.bin'];assert.equal(await lade(T+'n-a/a.neu.bin'),'A','offline aus sc-ton-b');
 netz[T+'index.json']='{"kurse":["n-a"]}';assert.equal(await lade(T+'index.json'),'{"kurse":["n-a"]}');
 delete netz[T+'index.json'];assert.equal(await lade(T+'index.json'),'{"kurse":["n-a"]}','offline aus dem App-Zwischenspeicher');
 assert.ok((await cache(C).keys()).some(r=>r.url==T+'index.json'));
 // gleicher Ordnername auf der eigenen Adresse und ein zweiter fremder Ordner bleiben, wenn der fremde Kursindex n-a aufräumt
 for(const u of [T+'n-a/a.alt.bin',T+'n-b/b.bin',O+'audio/kurse/n-a/a.alt.bin','https://ton.test/n-a/a.alt.bin'])await cache('sc-ton-b').put(u,new Response('x'));
 netz[T+'n-a/index.json']='{"packs":["a.neu.bin"]}';await lade(T+'n-a/index.json');
 assert.deepEqual(await ton(),[O+'audio/kurse/n-a/a.alt.bin','https://ton.test/n-a/a.alt.bin',T+'n-a/a.neu.bin',T+'n-b/b.bin'].sort());
 // eigener Hauptindex räumt keine fremden Pakete
 netz[O+'audio/index.json']='{"packs":["m.bin"]}';await lade(O+'audio/index.json');assert.ok((await ton()).includes(T+'n-b/b.bin'));
 const n=abrufe.length;assert.equal(await lade('https://lichess.org/api/x.bin'),null,'fremd außerhalb der Kurston-Adresse: nicht abgefangen');assert.equal(abrufe.length,n)});

// Browser: Server A liefert die App (sw.js mit KT und voice.js mit KURSTON auf Server B, sonst unverändert), Server B den Kurston. Zwei Ports = zwei Ursprünge.
const WEG=/^\/(audio\/|\.env|\.cache\/|_scratch\/|plan\.bin|\.git\/|node_modules\/)/;
const typ=f=>({'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.wasm':'application/wasm'})[path.extname(f)]||'application/octet-stream';
const ix=(t,p)=>JSON.stringify({type:'audio/mp4',packs:[p],clips:{[V.hash(V.norm(t))]:[0,0,Buffer.byteLength(t)]}});
const SEITE=`<!doctype html><meta charset="utf-8"><title>Kurston</title><script type="module">
window.__probe=async(id,t)=>{const V=await import('./voice.js');V.opt.on=true;await V.kursTon(id);V.talk(t);await V.quiet();return window.__gespielt.splice(0)};
window.__sw=navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>navigator.serviceWorker.controller||new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true})));
</script>`;
const STUB=`window.__gespielt=[];window.__fehler=[];addEventListener('error',e=>__fehler.push(String(e.message)));addEventListener('unhandledrejection',e=>__fehler.push(String(e.reason)));
{const ce=console.error;console.error=(...a)=>{__fehler.push(a.join(' '));ce(...a)}}HTMLMediaElement.prototype.canPlayType=()=>'probably';
// src nur merken: lädt das echte Element den Text als Ton, meldet es error (= Clipende in voice.js) und die Blob-Adresse ist widerrufen, bevor fetch ihn liest (Gate unter Last)
Object.defineProperty(HTMLMediaElement.prototype,'src',{configurable:true,get(){return this.__src||''},set(v){this.__src=v}});
HTMLMediaElement.prototype.play=function(){const s=this.src;fetch(s).then(r=>r.text()).then(t=>{window.__gespielt.push(t);setTimeout(()=>this.onended?.())});return Promise.resolve()};`;
const server=f=>new Promise((ok,no)=>{const s=http.createServer(f);s.once('error',no);s.listen(0,'127.0.0.1',()=>ok(s))});

test('Browser: Kurston von zweiter Adresse mit CORS geladen, gesprochen und offline aus dem Zwischenspeicher; ohne CORS-Kopf still und ohne Seitenfehler',async t=>{
 const chrome=process.env.CHROME||['/usr/bin/chromium','/usr/bin/google-chrome','/home/benjamin_graf/.local/bin/chromium'].find(p=>fs.existsSync(p));
 if(!chrome){t.skip('Chromium fehlt: Browserprobe übersprungen');return}
 const out='/tmp/schachcoach-kurse/ton-adresse';fs.mkdirSync(out,{recursive:true});const tmp=fs.mkdtempSync(path.join(out,'b-'));
 let modus='cors';const anB=[],fest='Fest.',kurs='Kurs.';
 const B=await server((req,res)=>{const u=new URL(req.url,'http://x');anB.push(u.pathname);
  if(modus=='aus'){req.socket.destroy();return}
  const d={'/ton/index.json':JSON.stringify({kurse:['fest','n-a']}),'/ton/fest/index.json':ix(fest,'f.bin'),'/ton/fest/f.bin':fest,'/ton/n-a/index.json':ix(kurs,'a.bin'),'/ton/n-a/a.bin':kurs}[u.pathname];
  const h=modus=='cors'?{'Access-Control-Allow-Origin':'*'}:{};
  if(d===undefined){res.writeHead(404,h);res.end();return}res.writeHead(200,{...h,'Content-Type':u.pathname.endsWith('.json')?'application/json':'application/octet-stream'});res.end(d)});
 const TB=`http://127.0.0.1:${B.address().port}/ton/`;
 const A=await server((req,res)=>{const p=decodeURIComponent(new URL(req.url,'http://x').pathname);
  if(p=='/probe.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(SEITE);return}
  if(p=='/audio/index.json'){res.writeHead(200,{'Content-Type':'application/json'});res.end('{"type":"audio/mp4","packs":[],"clips":{}}');return}
  if(p=='/sw.js'){res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'});res.end(SW.replace(`const KT='${KT}'`,`const KT='${TB}'`));return}
  if(p=='/voice.js'){res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'});res.end(VOICE.replace(`export const KURSTON='${KURSTON}'`,`export const KURSTON='${TB}'`));return}
  // Tabu-Pfade werden nie gelesen: leerer Platzhalter, damit die Startliste von sw.js vollständig ist
  if(WEG.test(p)){res.writeHead(200,{'Content-Type':typ(p)});res.end();return}
  const f=new URL('..'+(p=='/'?'/index.html':p),import.meta.url);
  if(p.includes('..')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':typ(p)});res.end(fs.readFileSync(f))});
 const SA=`http://127.0.0.1:${A.address().port}/`;
 const lauf=async(profil,f)=>{const ch=filmbrowser(path.join(tmp,profil));try{
  const {targetId}=await ch.cdp('Target.createTarget',{url:'about:blank'}),{sessionId}=await ch.cdp('Target.attachToTarget',{targetId,flatten:true}),c=(m,p)=>ch.cdp(m,p,sessionId);
  await c('Runtime.enable');await c('Page.enable');await c('Page.addScriptToEvaluateOnNewDocument',{source:STUB});
  const js=async expression=>{const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
  const oeffne=async()=>{await js('globalThis.__alt=true');await c('Page.navigate',{url:SA+'probe.html'});
   for(let i=0;;i++){try{if(await js('!globalThis.__alt&&typeof window.__probe=="function"'))break}catch(e){if(!/context|navigat/i.test(e.message))throw e}if(i>200)throw Error('Probe lädt nicht');await new Promise(r=>setTimeout(r,50))}
   await js('window.__sw.then(()=>true)')};
  await f({js,oeffne});assert.deepEqual(await js('window.__fehler'),[],'keine Seitenfehler')}finally{await ch.close()}};
 try{
  await lauf('cors',async({js,oeffne})=>{
   await oeffne();assert.deepEqual(await js(`window.__probe('n-a','${kurs} ${fest}')`),[kurs,fest],'Kurs- und fester Satz von der zweiten Adresse');
   for(const p of ['/ton/index.json','/ton/n-a/index.json','/ton/fest/index.json','/ton/n-a/a.bin','/ton/fest/f.bin'])assert.ok(anB.includes(p),'Abruf '+p);
   assert.ok(!anB.includes('/ton/e-fehlt/index.json'));
   assert.ok(await js('!!navigator.serviceWorker.controller'),'sw.js steuert die Seite');
   // sw.js legt Pakete ohne waitUntil ab: kurz warten
   const ton=await js(`(async()=>{for(let i=0;i<40;i++){const k=(await caches.open('sc-ton-b').then(c=>c.keys())).map(r=>r.url);if(k.length>=2)return k;await new Promise(r=>setTimeout(r,50))}return[]})()`);assert.ok(ton.includes(TB+'n-a/a.bin')&&ton.includes(TB+'fest/f.bin'),'Pakete im Tonspeicher: '+ton);
   const n=anB.length;await js(`window.__probe('e-fehlt','${kurs}')`);assert.ok(!anB.slice(n).some(p=>p.includes('e-fehlt')),'Kurs ohne Ordner nicht angefragt');
   modus='aus';await oeffne();assert.deepEqual(await js(`window.__probe('n-a','${kurs}')`),[kurs],'offline aus dem Zwischenspeicher');modus='cors'});
  modus='ohne';anB.length=0;
  await lauf('ohne',async({js,oeffne})=>{
   await oeffne();assert.deepEqual(await js(`window.__probe('n-a','${kurs}')`),[],'ohne CORS-Kopf stumm');assert.ok(anB.includes('/ton/index.json'))});
 }finally{A.closeAllConnections?.();B.closeAllConnections?.();A.close();B.close();fs.rmSync(tmp,{recursive:true,force:true})}});
