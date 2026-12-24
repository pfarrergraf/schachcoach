// Offline-Betrieb: App-Dateien zuerst aus dem Cache, Daten im Hintergrund auffrischen.
const V='schachcoach-2',CORE=['./','index.html','style.css','app.js','board.js','engine.js','explain.js','lessons.js','chess.js','icon.svg','manifest.webmanifest','engine/stockfish-19-lite-single.js','engine/stockfish-19-lite-single.wasm',...['chart','check','chevron-left','chevron-right','game','openings','progress','tactics','training','warning'].map(n=>`icons/${n}.svg`),...['K','Q','R','B','N','P'].flatMap(p=>['w'+p,'b'+p]).map(p=>`pieces/${p}.svg`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(e.request);const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net}))});
