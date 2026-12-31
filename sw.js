// Offline-Betrieb: Netz zuerst (mit Zeitlimit), sonst Zwischenspeicher. Bei neuen Dateien C hochzählen.
// C ist zugleich die Fassung in den Einstellungen: FASSUNG in app.js mitziehen (tools/check.mjs prüft es).
const C='sc-59',AU='sc-ton-b',EN='sc-engine',F=['./','index.html','style.css','app.js','zugang.js','kinder/kinder.css','kinder/ansicht.js','kinder/lauf.js','kinder/stufen.js','kinder/turnier.js','kinder/aufgaben.json','kinder/pruefung.js','kinder/pruefung.json','kinder/gegner.js','kinder/stufen/0.json','kinder/stufen/1.json','kinder/stufen/2.json','kinder/stufen/3.json','kinder/stufen/4.json','kinder/stufen/5.json','board.js','zeigen.js','engine.js','explain.js','lessons.js','lichess.js','lernen.js','kompetenz.js','transfer.js','blickschule.js','blickschule.json','blickschule-wert.json','diagnose.js','profil.js','kette.js','linien.json','linien-wert.json','baum.js','repertoire.json','unterschied.js','unterschied.json','begleiter.js','begleiter.json','absicht.json','warum.json','widerlegung.js','faustregeln.js','coachpartie.js','coachpartie-lauf.js','mitdenken.js','mitdenken-lauf.js','vorrat.js','partien.js','muster.js','meine.js','plan.js','plan.bin','matt.js','voice.js','coach.js','saetze.js','endspiele.js','varianten.js','folgen.js','folgen-wert.json','kapitel.js','kapitel/vorstoss.js','kapitel/vorstoss.json','kapitel/vorstoss-folgen.json','kapitel/goering.js','kapitel/goering.json','kapitel/goering-folgen.json','kapitel/goering-stand.js','kapitel/goering-plan.json','kapitel/goering-werk.js','kapitel/varianten.js','kapitel/varianten-werk.js','kurse.js','kurse-lauf.js','kurse/e-goering.json','kurse/e-goering.wert.json','kurse/e-caro-kann.json','kurse/e-caro-kann.wert.json',...['basis','offen','london','weiss-e4','sizi-drachen','sizi-klassisch','d4-schwarz','ergaenzung','plaene-london','plaene-italienisch','plaene-drachen','plaene-koenigsindisch'].map(n=>'lessons/'+n+'.js'),'chess.js','book.json','openings.json','puzzles.json','human.json','audio/index.json','traps.json','varianten.json','vertiefung.js','vertiefung-lauf.js','vertiefung.json','icon.svg','icon-192.png','manifest.webmanifest','engine/stockfish-19-lite-single.js','engine/stockfish-19-lite-single.wasm',...['chart','check','chevron-left','chevron-right','game','gear','openings','progress','speaker','speaker-off','tactics','tick','training','warning','x'].map(n=>`icons/${n}.svg`),...['w','b'].flatMap(c=>[...'KQRBNP'].map(p=>`pieces/${c+p}.svg`))];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F).then(()=>c.add('elite.json').catch(()=>{}))).then(()=>self.skipWaiting())));
// Alte Sprachpakete: was nicht mehr im Tonindex steht, fliegt aus sc-ton-b. Ohne lesbaren Index bleibt alles liegen.
// alt: der bisher gespeicherte Index, dessen Pakete die offene Seite noch braucht, wenn sie ihn statt des neuen bekam.
// wo: Pfad des Index. Jeder Index (Hauptindex, je Kurs audio/kurse/<id>/index.json) räumt nur die Pakete seines eigenen Ordners.
// Kurston-Adresse (KU, ku-ton8): wie KURSTON in voice.js (tests/kurse-ton-adresse.test.mjs prüft die Gleichheit). Darf eine fremde Adresse sein
// (https://…/, Server mit Access-Control-Allow-Origin): Anfragen darunter werden wie eigene Tondateien gespeichert, sonst bleibt fremdes ungefiltert.
const KT='audio/kurse/',KB=new URL(KT,self.location).href;
const TI='audio/index.json',putzen=async(x,alt,wo=TI)=>{const w=new URL('./',new URL(wo,self.location)),d=w.origin+w.pathname;const p=x?.packs;if(!Array.isArray(p)||!p.length)return;const q=new Set([...p,...(Array.isArray(alt?.packs)?alt.packs:[])]),c=await caches.open(AU);
 await Promise.all((await c.keys()).filter(r=>{const v=new URL(r.url),u=v.origin+v.pathname,i=u.lastIndexOf('/')+1;return u.slice(0,i)==d&&!q.has(decodeURIComponent(u.slice(i)))}).map(r=>c.delete(r)))};
// Vorrat-Pakete (VR) in eigenem Zwischenspeicher, unabhängig von C
const VO='sc-vorrat';
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(async k=>{const alt=k.some(x=>/^sc-([1-9]|1[012])$/.test(x));await Promise.all(k.filter(x=>x!=C&&x!=AU&&x!=EN&&x!=VO).map(x=>caches.delete(x)));await self.clients.claim();
 await caches.open(C).then(c=>c.match(TI)).then(r=>r?.json()).then(putzen).catch(()=>{});
 // Fassungen bis sc-11 laden sich nicht selbst neu und halten sonst den Partiespeicher fest
 if(alt)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(self.registration.scope).catch(()=>{})})));
self.addEventListener('fetch',e=>{const kt=e.request.url.startsWith(KB);if(e.request.method!='GET'||!kt&&!e.request.url.startsWith(self.location.origin))return;
 // Profil vom PC (BE.28): profil.ver und profil.bin nie zwischenspeichern, immer frisch aus dem Netz (die Seite fragt ohne Zwischenspeicher)
 if(/\/profil\.(bin|ver)$/.test(new URL(e.request.url).pathname))return;
 // Große Engine (engine/voll/): engine.js lädt sie nach Wahl in den Cache sc-engine; von dort, sonst direkt aus dem Netz, nie in den App-Cache.
 if(/\/engine\/voll\/.*(\.js|\.wasm\.\d+)$/.test(e.request.url))return e.respondWith(caches.open(EN).then(c=>c.match(e.request)).then(h=>h||fetch(e.request)));
 // Vorrat-Pakete (vorrat/<id>.json, VR): nie vorab, erst beim ersten Abruf in sc-vorrat, das Fassungswechsel überlebt. Danach sofort
 // aus dem Zwischenspeicher, im Hintergrund frisch geholt (die nächste Sitzung hat den neuen Stand). Offline ohne Kopie: Fehler, die Seite rechnet selbst.
 if(/\/vorrat\/[a-z0-9-]+\.json$/.test(new URL(e.request.url).pathname)){const vc=caches.open(VO),vn=vc.then(c=>fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(e.request,r.clone());return r}));
  e.waitUntil(vn.catch(()=>{}));return e.respondWith(vc.then(c=>c.match(e.request,{ignoreSearch:true})).then(h=>h||vn))}
 // Sprachpakete tragen ihren Inhalt im Namen: einmal geladen, bleiben sie gültig.
 if(/\/audio\/.*\.bin$/.test(e.request.url)||kt&&/\.bin$/.test(e.request.url))return e.respondWith((async()=>{const c=await caches.open(AU),h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r})());
 // Neu geladener Tonindex: danach die Pakete aufräumen, die weder er noch der bisher gespeicherte nennt
 // (die Seite kann nach 1,5 s den alten bekommen haben); was nur der alte nennt, geht beim nächsten Laden.
 const u=new URL(e.request.url),neu=/\/audio\/(kurse\/[a-z0-9-]+\/)?index\.json$/.test(u.pathname)||kt&&/^([a-z0-9-]+\/)?index\.json$/.test(u.href.slice(KB.length));let ix;
 const net=caches.open(C).then(c=>fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok&&!u.search){if(neu){const alt=await c.match(e.request).then(h=>h?.json()).catch(()=>null);ix=r.clone().json().then(x=>putzen(x,alt,u.origin+u.pathname))}c.put(e.request,r.clone())}return r}));net.catch(()=>{});
 if(neu)e.waitUntil(net.then(()=>ix).catch(()=>{}));
 e.respondWith((async()=>{const hit=await caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}));
  if(!hit)return net;return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),1500))])})())});
