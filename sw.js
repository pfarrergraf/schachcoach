// Offline-Betrieb: Netz zuerst (mit Zeitlimit), sonst Zwischenspeicher.
const C='sc-4',AU='sc-ton',F=['./','style.css','app.js','board.js','engine.js','explain.js','lessons.js','lichess.js','voice.js','coach.js','saetze.js','endspiele.js',...['basis','offen','london','weiss-e4','sizi-drachen','sizi-klassisch','d4-schwarz'].map(n=>'lessons/'+n+'.js'),'chess.js','figtree.woff2','book.json','openings.json','puzzles.json','human.json','human16.json','audio/index.json','traps.json','icon.svg','icon-192.png','manifest.webmanifest','engine/stockfish-19-lite-single.js','engine/stockfish-19-lite-single.wasm',...['w','b'].flatMap(c=>[...'KQRBNP'].map(p=>`pieces/${c+p}.svg`))];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x!=AU).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||!e.request.url.startsWith(self.location.origin))return;
 // Sprachpakete tragen ihren Inhalt im Namen: einmal geladen, bleiben sie gültig.
 if(/\/audio\/.*\.bin$/.test(e.request.url))return e.respondWith((async()=>{const c=await caches.open(AU),h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r})());
 e.respondWith((async()=>{const c=await caches.open(C),hit=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&!new URL(e.request.url).search)c.put(e.request,r.clone());return r});
  if(!hit)return net;return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),1500))])})())});
