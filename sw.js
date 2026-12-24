// Offline-Betrieb: Netz zuerst (mit Zeitlimit), sonst Zwischenspeicher. Bei neuen Dateien C hochzählen.
const C='sc-12',AU='sc-ton',F=['./','index.html','style.css','app.js','board.js','engine.js','explain.js','lessons.js','lichess.js','lernen.js','profil.js','kette.js','partien.js','muster.js','meine.js','plan.js','plan.bin','matt.js','voice.js','coach.js','saetze.js','endspiele.js',...['basis','offen','london','weiss-e4','sizi-drachen','sizi-klassisch','d4-schwarz','ergaenzung','plaene-london','plaene-italienisch'].map(n=>'lessons/'+n+'.js'),'chess.js','book.json','openings.json','puzzles.json','human.json','audio/index.json','traps.json','icon.svg','icon-192.png','manifest.webmanifest','engine/stockfish-19-lite-single.js','engine/stockfish-19-lite-single.wasm',...['chart','check','chevron-left','chevron-right','game','gear','openings','progress','speaker','speaker-off','tactics','tick','training','warning','x'].map(n=>`icons/${n}.svg`),...['w','b'].flatMap(c=>[...'KQRBNP'].map(p=>`pieces/${c+p}.svg`))];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F).then(()=>c.add('elite.json').catch(()=>{}))).then(()=>self.skipWaiting())));

self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(async k=>{const alt=k.some(x=>/^sc-([1-9]|1[01])$/.test(x));await Promise.all(k.filter(x=>x!=C&&x!=AU).map(x=>caches.delete(x)));await self.clients.claim();
 // Fassungen bis sc-11 laden sich nicht selbst neu und halten sonst den Partiespeicher fest
 if(alt)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(self.registration.scope).catch(()=>{})})));
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||!e.request.url.startsWith(self.location.origin))return;
 // Sprachpakete tragen ihren Inhalt im Namen: einmal geladen, bleiben sie gültig.
 if(/\/audio\/.*\.bin$/.test(e.request.url))return e.respondWith((async()=>{const c=await caches.open(AU),h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r})());
 e.respondWith((async()=>{const c=await caches.open(C),hit=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&!new URL(e.request.url).search)c.put(e.request,r.clone());return r});
  if(!hit)return net;return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),1500))])})())});
