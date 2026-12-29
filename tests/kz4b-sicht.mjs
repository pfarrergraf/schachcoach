// Rückfall auf die Sprachausgabe des Geräts (kz-q1), Browserprüfung (nicht im Gate). voice.js wird hier mit der vorgeschlagenen
// Verdrahtung ausgeliefert (Route, Beiblatt „wiring“), die Sprachausgabe des Browsers ist gespielt und zeichnet nur auf. Prüft: der
// Kinderzugang spricht Sätze ohne Clip mit der lokalen deutschen Stimme, Feldnamen getrennt; der Schalter in „Ton“ stellt das ab; der
// erste Zugang hat weder Schalter noch Rückfall. Server vorher: python3 -m http.server 8983 --bind 127.0.0.1. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:390,height:800},serviceWorkers:'block'});
await ctx.addInitScript(()=>{window.__gesagt=[];window.__ab=0;
 const st=[{name:'Netz',lang:'de-DE',localService:false},{name:'Lokal',lang:'de-DE',localService:true}];
 class U{constructor(t){this.text=t}}
 const sy={getVoices:()=>st,speak(u){window.__gesagt.push({text:u.text,voice:u.voice?.name,rate:u.rate});setTimeout(()=>u.onend?.(),30)},cancel(){window.__ab++},addEventListener(){}};
 Object.defineProperty(window,'speechSynthesis',{value:sy,configurable:true});window.SpeechSynthesisUtterance=U});
let gepatcht=0;
await ctx.route('**/voice.js',async r=>{const res=await r.fetch();let t=await res.text();const e='if(opt.ersatz){opt.onseg?.(t,0);await opt.ersatz(t);if(g!=gen)break}';
 const n=t.replace('if(!seg){if(x)miss.add(t);','if(!seg){if(x)miss.add(t);'+e).replace('if(!bufs.every(Boolean)){','if(!bufs.every(Boolean)){'+e).replace('el?.pause();','el?.pause();opt.ersatzStopp?.();');
 gepatcht=(n.match(/opt\.ersatz\(t\)/g)||[]).length+(n.includes('opt.ersatzStopp?.()')?1:0);r.fulfill({response:res,body:n})});
const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));const warte=ms=>p.waitForTimeout(ms);
const zugaenge=akt=>p.evaluate(a=>{localStorage.clear();localStorage.setItem('sc-zugaenge',JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null,zeichen:'stern'},{id:'zkind',name:'Kind A',gruppe:'k8',zeichen:'mond'}],akt:a}));
 sessionStorage.setItem('sc-zugang-da','1');localStorage.setItem('sc-kinder@zkind',JSON.stringify({v:1,einstieg:'nein',pruefung:null,stufe:0,fertig:{}}))},akt);
await p.goto(U);await warte(1000);await zugaenge('zkind');await p.reload();await warte(2500);
ok(gepatcht===3,'Verdrahtung in voice.js passt auf den heutigen Text (3 Stellen)');
ok(await p.evaluate(async()=>typeof (await import('./voice.js')).opt.ersatz=='function'),'Kinderzugang: Haken gesetzt');
await p.click('[data-kz="nochmal"]');await warte(800);
let g=await p.evaluate(()=>window.__gesagt);
ok(g.length>0&&g.every(x=>x.voice==='Lokal'),'gesprochen mit der lokalen Stimme: '+JSON.stringify(g.slice(0,2)));
// Satz mit Feldnamen über die Stimme des Coaches
await p.evaluate(async()=>{const V=await import('./voice.js');V.hush();window.__gesagt=[];V.talk('Zieh den Turm nach a4.');await V.quiet()});
g=await p.evaluate(()=>window.__gesagt);ok(g.length===1&&g[0].text==='Zieh den Turm nach a 4.','Feldnamen getrennt: '+JSON.stringify(g));
// hush() bricht ab
const ab0=await p.evaluate(()=>window.__ab);await p.evaluate(async()=>(await import('./voice.js')).hush());ok(await p.evaluate(()=>window.__ab)>ab0,'hush() bricht die Gerätestimme ab');
// Schalter in „Ton“
await p.click('#voice');await warte(400);const sch=p.locator('[data-geraet]');ok(await sch.count()===1,'Ton: Schalter Gerätestimme im Kinderzugang');
ok(await sch.getAttribute('aria-checked')==='true','Schalter steht zuerst auf an');await sch.click();await warte(200);
ok(await p.locator('[data-geraet]').getAttribute('aria-checked')==='false','Schalter aus');ok(await p.evaluate(()=>localStorage.getItem('sc-geraet@zkind'))==='aus','gespeichert unter dem Schlüssel des Zugangs');
await p.click('dialog .x');await warte(200);
await p.evaluate(async()=>{const V=await import('./voice.js');window.__gesagt=[];V.talk('Noch ein Satz ohne Aufnahme.');await V.quiet()});
ok((await p.evaluate(()=>window.__gesagt)).length===0,'abgeschaltet: nichts gesprochen, nur Text');
// Erster Zugang: kein Schalter, kein Haken
await zugaenge('a');await p.reload();await warte(2500);
ok(await p.evaluate(async()=>(await import('./voice.js')).opt.ersatz===undefined),'erster Zugang: kein Rückfall');
await p.click('#voice');await warte(400);ok(await p.locator('[data-geraet]').count()===0,'erster Zugang: kein Schalter');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles ok');process.exit(fehler.length?1:0);
