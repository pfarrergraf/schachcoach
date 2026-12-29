// MA.6 Browserprüfung (nicht im Gate): Laut mitdenken mit künstlichem Mikrofon, 390×800 hell und dunkel. Partie mit Aufnahme, Pause,
// Hintergrund, Ende, Liste unter „Fortschritt“, Übergabe als Download; die Datei wird mit dem Testschlüssel entschlüsselt und gelesen.
// Dazu „Beim lauten Denken“ mit dem Probeprofil aus tests/ma-rueckweg.test.mjs. Der Testschlüssel entsteht hier und kommt nur über
// page.route als mitdenken.pub (nie als Datei); Service Worker gesperrt, damit route greift.
// Server vorher: python3 -m http.server 8986 --bind 127.0.0.1. Aufruf: node tests/ma6-sicht.mjs  (Bilder: /tmp/ma6-*.png)
import * as M from '../mitdenken.js';
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const URL_='http://127.0.0.1:8986/',W={width:390,height:800};
const kp=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);
const PUB=M.zuB64(new Uint8Array(await crypto.subtle.exportKey('raw',kp.publicKey)));
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
 args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
let fehler=0,P0=null;const ok=(c,t)=>{console.log(c?'OK  ':'FEHL',t);if(!c)fehler++};
async function seite(schema,vorher){const ctx=await b.newContext({viewport:W,colorScheme:schema,serviceWorkers:'block',permissions:['microphone'],acceptDownloads:true});
 await ctx.route('**/mitdenken.pub',r=>r.fulfill({status:200,contentType:'text/plain',body:PUB}));
 if(vorher)await ctx.addInitScript(vorher);const p=await ctx.newPage();p.on('pageerror',e=>{console.log('PAGEERR',e.message);fehler++});
 P0=p;await p.goto(URL_);await p.waitForTimeout(2500);return{ctx,p}}
const zeit=p=>p.locator('.md-an .md-zeit').textContent();
// Stellung (Figurenstellung) aus dem Brett im DOM
const stellung=p=>p.evaluate(()=>{const g=[...Array(8)].map(()=>Array(8).fill(''));
  for(const d of document.querySelectorAll('#board .pc')){const m=d.style.transform.match(/translate\((-?[\d.]+)%,\s*(-?[\d.]+)%\)/),t=d.style.backgroundImage.match(/pieces\/(\w)(\w)\.svg/);if(m&&t)g[Math.round(m[2]/100)][Math.round(m[1]/100)]=t[1]=='w'?t[2]:t[2].toLowerCase()}
  return g.map(r=>{let s='',n=0;for(const c of r){if(!c)n++;else{if(n)s+=n;n=0;s+=c}}return s+(n||'')}).join('/')});
const weiter=async p=>{for(const n of ['Trotzdem spielen','Später','Weiter','Verstanden','Überspringen']){const k=p.getByRole('button',{name:n,exact:true});if(await k.count()&&await k.first().isVisible().catch(()=>false)){await k.first().click().catch(()=>{});return}}};
const bisAnders=async(p,s0,ms)=>{for(let t=0;t<ms;t+=300){await p.waitForTimeout(300);const s=await stellung(p);if(s!=s0)return s;await weiter(p)}return null};
// Ein eigener Zug (Weiß), bevorzugt eine ruhige Entwicklung; wartet auf die Antwort des Gegners. Gibt den Zug zurück oder null.
async function zieh(p){const s0=await stellung(p);const z=await p.evaluate(async pl=>{const {Chess}=await import('/chess.js');
  const ms=new Chess(pl+' w - - 0 1').moves({verbose:true}).filter(m=>!m.captured);const w=['e2e4','d2d4','g1f3','b1c3','f1c4','f1e2','d2d3','c2c3','h2h3','a2a3'];
  return w.map(x=>ms.find(m=>m.from+m.to==x)).find(Boolean)||ms[0]||null},s0);
 if(!z)return null;const r=await p.locator('#board').boundingBox(),tap=async sq=>{const x=sq.charCodeAt(0)-97,y=8-+sq[1];await p.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)};
 await tap(z.from);await p.waitForTimeout(250);await tap(z.to);const s1=await bisAnders(p,s0,3000);if(!s1)return null;return await bisAnders(p,s1,25000)?z.san:null}

async function lauf(schema){console.log(`--- ${schema}`);const {ctx,p}=await seite(schema);const bild=n=>p.screenshot({path:`/tmp/ma6-${schema}-${n}.png`});
 await p.locator('nav [data-t=game], [data-t=game]').first().click();await p.waitForTimeout(800);
 const sw=p.locator('[data-md]').first();ok(await sw.isVisible(),'Schalter „Laut mitdenken“ sichtbar (Schlüssel geladen)');
 if(await sw.getAttribute('aria-checked')!='true')await sw.click();ok(await sw.getAttribute('aria-checked')=='true','Schalter an');await bild('schalter');
 await p.locator('[data-s=w]').first().click();await p.waitForTimeout(2500);
 const an=p.locator('.md-an');ok(await an.isVisible(),'Zeichen „Aufnahme läuft“ sichtbar');
 const talk=await p.locator('#talk').textContent();ok(talk.includes('Sag, was der Gegner will'),'Einladung zum Denken in der Coach-Zeile');
 // Das Zeichen verkleinert das Brett nicht und deckt es nicht zu
 const [bb,ab]=await Promise.all([p.locator('#board').boundingBox(),an.boundingBox()]);ok(bb.width>=W.width-40,`Brett ${Math.round(bb.width)} px breit`);
 ok(ab.y>=bb.y+bb.height-1||ab.y+ab.height<=bb.y+1,`Zeichen (y ${Math.round(ab.y)}–${Math.round(ab.y+ab.height)}) neben dem Brett (y ${Math.round(bb.y)}–${Math.round(bb.y+bb.height)})`);
 let zuege=0;for(let i=0;i<2;i++){const s=await zieh(p);if(!s)break;zuege++;await p.waitForTimeout(600)}ok(zuege==2,`${zuege} eigene Züge`);
 await bild('laeuft');const z1=await zeit(p);
 // Pause
 await p.locator('.md-an .md-pause').click();await p.waitForTimeout(300);ok(await an.getAttribute('data-stand')=='pausiert','Pause: Stand pausiert');
 ok(/pausiert/.test(await an.textContent()),'Pause: Text „Aufnahme pausiert“');await bild('pause');const zp=await zeit(p);await p.waitForTimeout(2200);
 ok(await zeit(p)==zp,`Pause: Uhr steht (${zp})`);await p.locator('.md-an .md-pause').click();await p.waitForTimeout(1200);ok(await an.getAttribute('data-stand')=='laeuft','Weiter: Stand läuft');
 // Hintergrund (visibilitychange), 3 s
 const sicht=v=>p.evaluate(v=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v});Object.defineProperty(document,'hidden',{configurable:true,get:()=>v=='hidden'});document.dispatchEvent(new Event('visibilitychange'))},v);
 await sicht('hidden');await p.waitForTimeout(3200);await sicht('visible');await p.waitForTimeout(600);
 const meld=(await p.locator('#talk').textContent()).match(/Die App war[^.]*\./)?.[0]||'';ok(!!meld,`Meldung in der Coach-Zeile: ${meld}`);ok(!await p.locator('.md-m').isVisible(),'keine Tafel über dem Brett');await bild('zurueck');
 if(await zieh(p))zuege++;
 // Ende: Aufgeben
 await p.getByRole('button',{name:'Aufgeben',exact:true}).click({timeout:10000});await p.waitForTimeout(2500);
 ok(!await an.isVisible().catch(()=>false),'Zeichen nach dem Ende weg');const nach=p.locator('#talk .md-nach');ok(await nach.count()>0&&await nach.first().isVisible(),'Aufnahme nach der Partie im Verlauf');
 await nach.first().scrollIntoViewIfNeeded().catch(()=>{});await bild('nachher');ok(/unter „Fortschritt“/.test(await p.locator('#talk').textContent()),'Hinweis nennt den Reiter „Fortschritt“');
 await p.getByRole('button',{name:'Fertig',exact:true}).click().catch(()=>{});await p.waitForTimeout(800);
 // Liste unter „Fortschritt“
 await p.locator('[data-t=me]').first().click();await p.waitForTimeout(1500);const ich=p.locator('#mdich');await ich.scrollIntoViewIfNeeded();ok(await ich.isVisible(),'Liste unter „Fortschritt“');
 const it=await ich.textContent();console.log('     Liste:',it.replace(/\s+/g,' ').trim().slice(0,220));ok(/Aufnahmen auf diesem Gerät: \d/.test(it),'Speicherbedarf angezeigt');await bild('liste');
 // Anhören
 const hoer=ich.getByRole('button',{name:'Anhören'});if(await hoer.count()){await hoer.first().click();await p.waitForTimeout(800);const au=ich.locator('audio');ok(await au.count()>0,'Anhören: Spieler da');
  const d=await au.first().evaluate(a=>new Promise(r=>{if(a.readyState>=1)return r(a.duration);a.onloadedmetadata=()=>r(a.duration);a.onerror=()=>r(-1);setTimeout(()=>r(-2),4000)}));ok(d!=-1,`Anhören: Ton lädt (Dauer ${d})`)}else ok(false,'Knopf Anhören');
 // Übergabe: Download (Teilen-Menü gibt es in Chromium auf Linux nicht)
 const kann=await p.evaluate(()=>!!navigator.canShare);console.log('     navigator.canShare:',kann);
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:10000}),ich.getByRole('button',{name:'An den PC geben'}).first().click()]);
 const name=dl.suggestedFilename();ok(/^mitdenken-\d{8}-\d{4}\.scm$/.test(name),`Dateiname ${name}`);const pfad=`/tmp/ma6-${schema}.scm`;await dl.saveAs(pfad);await p.waitForTimeout(800);
 ok(await ich.locator('[data-uebergeben=true]').count()==1&&/· an den PC gegeben/.test(await ich.textContent()),'Stand „an den PC gegeben“ in der Liste');await ich.scrollIntoViewIfNeeded();await bild('uebergeben');
 // Datei lesen
 const fs=await import('node:fs');const roh=new Uint8Array(fs.readFileSync(pfad));ok(new TextDecoder().decode(roh.slice(0,5))=='SCME1','Datei beginnt mit SCME1');
 const {kopf,ton}=M.lesen(await M.entschluesseln(roh,kp.privateKey));
 console.log('     Kopf:',JSON.stringify({...kopf,zuege:kopf.zuege.map(z=>`${z.ply}.${z.san}@${z.t}`)}).slice(0,600));
 ok(kopf.art=='spiel'&&kopf.seite=='w','Kopf: Partie, Weiß');ok(kopf.zuege.length>=2*zuege-1,`Kopf: ${kopf.zuege.length} Zeitmarken für ${zuege} eigene Züge und Antworten`);
 ok(kopf.zuege.every((z,i)=>z.ply==i+1&&(!i||z.t>=kopf.zuege[i-1].t)),'Zeitmarken: Halbzüge der Reihe nach, Zeiten steigend');
 ok(kopf.luecken.some(([v,bis])=>bis-v>=2500),`Lücke für den Hintergrund: ${JSON.stringify(kopf.luecken)}`);ok(kopf.ergebnis=='0-1',`Ergebnis ${kopf.ergebnis}`);
 ok(kopf.dauer>=3000,`Dauer ${kopf.dauer} ms`);ok(/opus|webm|ogg|mp4/.test(kopf.mime),`MIME ${kopf.mime}`);
 ok(ton.length>2000&&ton[0]==0x1a&&ton[1]==0x45&&ton[2]==0xdf&&ton[3]==0xa3||!/webm/.test(kopf.mime)&&ton.length>2000,`Ton ${ton.length} Byte, Kopf ${[...ton.slice(0,4)].map(x=>x.toString(16)).join(' ')}`);
 fs.writeFileSync(`/tmp/ma6-${schema}.ton`,ton);
 // Ein falscher Schlüssel scheitert sauber
 const k2=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);let ex=null;try{await M.entschluesseln(roh,k2.privateKey)}catch(e){ex=e}ok(!!ex,`falscher Schlüssel: ${ex?.message}`);
 await ctx.close()}

// „Beim lauten Denken“ mit Probeprofil (Daten wie tests/ma-rueckweg.test.mjs)
async function rueckweg(schema){const F1='r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3',F2='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
 F3='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',F5='rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';
 const denken={v:1,partien:2,ursachen:[{art:'falsch_gerechnet',n:3,satz:'Nach dem Schlagen blieb die Antwort des Gegners ungerechnet.'},{art:'nicht_gesehen',n:5,satz:'Drohungen auf f7 kamen nicht vor.'},{art:'richtig_gedacht',n:9,satz:''},{art:'ohne_plan',n:1,satz:''}],
  stellen:[{fen:F1,zug:'Sd4',besser:'Sf6',ursache:'nicht_gesehen',gesagt:'Ich greife mit dem Springer die Dame an.',satz:'Das Matt auf f7 kam in den Gedanken nicht vor.',tag:'2026-12-29'},
   {fen:F2,zug:'La6',besser:'f1b5',ursache:'falsch_gerechnet',gesagt:'Nach bxa6 hole ich mir den Bauern zurück.',satz:'',tag:'2026-12-29'},
   {fen:F3,zug:'a4',besser:'e4',ursache:'ohne_plan',gesagt:'',satz:'',tag:'2026-12-28'},{fen:F5,zug:'f6',besser:'Nc6',ursache:'falsch_bewertet',gesagt:'Der Bauer auf e5 ist gedeckt, das hält.',satz:'',tag:'2026-12-28'}]};
 const pr={v:1,erstellt:'2026-12-29',stand:{partien:12,von:'2026-10-01',bis:'2026-12-29'},fehler:[{fen:F2,san:'Ba6'}],kennzahlen:{},denken};
 const {ctx,p}=await seite(schema,`try{if(!localStorage.getItem('ma6'))localStorage.setItem('sc-profil',${JSON.stringify(JSON.stringify(pr))}),localStorage.setItem('ma6','1')}catch{}`);
 await p.locator('[data-t=me]').first().click();await p.waitForTimeout(1500);const h=p.getByText('Beim lauten Denken').first();ok(await h.count()>0,`${schema}: Abschnitt „Beim lauten Denken“`);
 if(await h.count()){await h.scrollIntoViewIfNeeded();await p.waitForTimeout(300);await p.screenshot({path:`/tmp/ma6-${schema}-denken.png`});
  const dk=p.locator('[data-dk]');ok(await dk.count()>=3,`${schema}: ${await dk.count()} Übungsknöpfe`);
  await p.locator('[data-dk=drohung]').first().click();await p.waitForTimeout(2500);const t=await p.locator('#task').textContent().catch(()=>'');console.log('     Übung Drohung sehen:',t.slice(0,120));
  await p.screenshot({path:`/tmp/ma6-${schema}-uebung.png`})}
 await ctx.close()}

for(const s of ['light','dark']){try{await lauf(s)}catch(e){console.log('ABBRUCH',s,e.message.split('\n')[0]);fehler++;await P0?.screenshot({path:`/tmp/ma6-${s}-abbruch.png`}).catch(()=>{});console.log('     task:',await P0?.locator('#task').textContent().catch(()=>''),'| knöpfe:',await P0?.evaluate(()=>[...document.querySelectorAll('#acts button')].map(b=>b.textContent+(b.offsetParent?'':'(unsichtbar)')).join(', ')).catch(()=>''))}try{await rueckweg(s)}catch(e){console.log('ABBRUCH rückweg',s,e.message.split('\n')[0]);fehler++}}
await b.close();console.log(fehler?`${fehler} Fehler`:'alles in Ordnung');process.exit(fehler?1:0);
