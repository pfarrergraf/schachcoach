// RU Schlussprüfung im Browser (nicht im Gate), 390×844. Teil 1: „Ähnliche Stellungen unterscheiden“ (Mein Repertoire → Weiß) mit dem
// ersten Paar: erste Frage richtig, zweite falsch, dann Unterschied und Wechsel; misst nach jeder Änderung im Verlauf, ob die letzte
// Blase im sichtbaren Teil von #talk liegt (Messpunkt 450 ms zählt; ROH=1 zeigt alle Messungen). Teil 2: Kofferpacken Weiß (erste Gruppe mit „Linien festigen“): RU.11-Namen in Auswahl und
// Kopf, Ladezeiten, erster eigener Zug mit Tipp. Teil 3: Zugkarte („Wiederholung“) aus der geführten Einheit: Zielzeile, Tipp, 3.Lc4. Server vorher: python3 -m http.server 8977 --bind 127.0.0.1
// Aufruf: node tests/ru-zw-sicht.mjs  (PW = Pfad zu playwright/index.mjs, CHROME = headless-shell). Bilder unter /tmp/ru-zw-*.png
const {chromium}=await import(process.env.PW||'/home/benjamin_graf/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const b=await chromium.launch({executablePath:process.env.CHROME||'/home/benjamin_graf/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const p=await b.newPage({viewport:{width:390,height:844}});
const fehler=[];p.on('pageerror',e=>{fehler.push(e.message);console.log('PAGEERR',e.message)});
const task=async()=>(await p.locator('#task').textContent())||'';
const knopf=async n=>{const k=p.getByRole('button',{name:n,exact:true});return await k.count()&&await k.first().isVisible()?k.first():null};
const ueber=async()=>{const u=await knopf('Überspringen');if(u){await u.click();await p.waitForTimeout(300);return true}return false};
async function tap(sq){const r=await p.locator('#board').boundingBox();const x=sq.charCodeAt(0)-97,y=8-+sq[1];await p.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)}
// Figurenstellung aus dem DOM des Bretts (Weiß unten)
const stellung=()=>p.evaluate(()=>{const g=[...Array(8)].map(()=>Array(8).fill(''));
 for(const d of document.querySelectorAll('#board .pc')){const m=d.style.transform.match(/translate\((-?[\d.]+)%,\s*(-?[\d.]+)%\)/);const x=Math.round(m[1]/100),y=Math.round(m[2]/100);const t=d.style.backgroundImage.match(/pieces\/(\w)(\w)\.svg/);g[y][x]=t[1]=='w'?t[2]:t[2].toLowerCase()}
 return g.map(r=>{let s='',n=0;for(const c of r){if(!c)n++;else{if(n)s+=n;n=0;s+=c}}return s+(n||'')}).join('/')});
const beobachte=()=>p.evaluate(()=>{window.__log=[];const T=document.querySelector('#talk');
 const chk=z=>{const e=T.lastElementChild;if(!e)return;const r=e.getBoundingClientRect(),tr=T.getBoundingClientRect();
  const vis=r.bottom<=Math.min(innerHeight,tr.bottom)+9&&r.top>=Math.max(0,tr.top)-1;
  window.__log.push({z,st:T.scrollTop,sh:T.scrollHeight,ch:T.clientHeight,t:e.textContent.trim().slice(0,90),vis,bot:Math.round(r.bottom),tb:Math.round(tr.bottom)})};
 new MutationObserver(()=>{requestAnimationFrame(()=>chk(0));setTimeout(()=>chk(1),450)}).observe(T,{childList:true,subtree:true,characterData:true})});
const auswerten=async name=>{const L=await p.evaluate(()=>window.__log),seen=new Map;if(process.env.ROH)for(const l of L)console.log('ROH',name,l.z,l.vis,l.bot,l.tb,l.st,l.sh,l.ch,l.t.slice(0,40));for(const l of L)if(l.z)seen.set(l.t,l);   // zählt: der letzte Messpunkt 450 ms nach einer Änderung (das erste Bild fängt noch sanftes Rollen)
 for(const l of seen.values())console.log(name,l.vis?'OK ':'UNSICHTBAR',l.bot,l.tb,'|',l.t);
 const u=[...seen.values()].filter(l=>!l.vis).length;console.log(name,'Sätze',seen.size,'unsichtbar',u);return u};
const ergebnis={};

// ---------- Teil 1: Ähnliche Stellungen unterscheiden
await p.goto('http://127.0.0.1:8977/');await p.waitForTimeout(2500);
await p.getByRole('button',{name:'Eröffnungen'}).click();await p.waitForTimeout(800);
await p.locator('[data-bm=weiss]').first().click();await p.waitForTimeout(2500);
let t0=Date.now();await p.locator('[data-m=zwillinge]').first().click();await p.locator('[data-z]').first().waitFor({timeout:15000});ergebnis.zwListeMs=Date.now()-t0;
const paare=await p.evaluate(()=>[...document.querySelectorAll('[data-z]')].map(e=>e.querySelector('b').textContent+' | '+e.querySelector('.tx').textContent));
console.log('Paare',paare.length);for(const x of paare)console.log('  ',x);
await p.screenshot({path:'/tmp/ru-zw-liste.png'});
await p.evaluate(async()=>{const [Bm,Ur]=await Promise.all([import('/baum.js'),import('/unterschied.js')]);const R=await (await fetch('/repertoire.json')).json();window.__ru={Ur,B:Bm.baum(R,'weiss')}});
await beobachte();await p.locator('[data-z]').first().click();
let fragen=0,falsch=0;
for(let i=0;i<120;i++){await p.waitForTimeout(400);if(await ueber())continue;
 const w=await knopf('Weiter');if(w){await p.screenshot({path:'/tmp/ru-zw-falsch.png'});await w.click();continue}
 if(/Welcher Zug gehört/.test(await task())){await p.waitForTimeout(500);const pl=await stellung();
  const z=await p.evaluate(pl=>{const {Ur,B}=window.__ru,s=Ur.stellungen(B).liste.find(s=>s.fen.startsWith(pl+' w '));return s?{from:s.zt.slice(0,2),to:s.zt.slice(2,4),zug:s.zug}:null},pl);
  if(!z){console.log('Stellung nicht im Baum',pl);break}
  fragen++;
  if(fragen==2){   // zweite Frage absichtlich falsch: ein anderer legaler Zug
   const m=await p.evaluate(async({pl,zug})=>{const {Chess}=await import('/chess.js');const c=new Chess(pl+' w - - 0 1');const ms=c.moves({verbose:true}).filter(m=>m.san.replace(/[+#]/g,'')!=zug.replace(/[+#]/g,''));const m=ms.find(m=>m.piece=='p')||ms[0];return{from:m.from,to:m.to}},{pl,zug:z.zug});
   falsch++;await tap(m.from);await p.waitForTimeout(250);await tap(m.to);await p.waitForTimeout(2500);continue}
  await tap(z.from);await p.waitForTimeout(250);await tap(z.to);await p.waitForTimeout(1200);continue}
 if(/Fehlerfrei\.|Mit Tipp gelöst|Noch nicht fehlerfrei/.test((await p.locator('#talk').textContent()).slice(-120))){await p.waitForTimeout(1500);break}}
await p.screenshot({path:'/tmp/ru-zw-ende.png'});
const tx1=await p.locator('#talk').textContent();
ergebnis.zw={fragen,falsch,unterschied:/Der Unterschied:/.test(tx1),wechsel:/im Wechsel/.test(tx1),hier:(tx1.match(/Hier spielst du/g)||[]).length,unsichtbar:await auswerten('ZW')};

// ---------- Teil 2: Kofferpacken Weiß
await p.goto('http://127.0.0.1:8977/');await p.waitForTimeout(2500);
await p.getByRole('button',{name:'Eröffnungen'}).click();await p.waitForTimeout(800);
const gruppe=await p.locator('[data-k]').first().getAttribute('data-k');console.log('Kofferpacken',gruppe);
t0=Date.now();await p.locator('[data-k]').first().click();await p.locator('[data-l]').first().waitFor({timeout:20000});ergebnis.kofferListeMs=Date.now()-t0;
const linien=await p.evaluate(()=>[...document.querySelectorAll('[data-l]')].map(e=>({id:e.dataset.l,name:e.querySelector('b').textContent,klein:e.querySelector('small').textContent})));
for(const l of linien)console.log('  ',l.id,'|',l.name,'|',l.klein);
const namen=linien.map(l=>l.name);
ergebnis.namen={n:namen.length,eindeutig:new Set(namen).size==namen.length,max:Math.max(...namen.map(n=>n.length)),abzweig:linien.every(l=>/^(ab |früh)/.test(l.klein))};
await p.screenshot({path:'/tmp/ru-zw-koffer-liste.png'});
await beobachte();
t0=Date.now();await p.locator('[data-l]').first().click();await p.locator('#talk .kh').first().waitFor({timeout:20000});ergebnis.kopfMs=Date.now()-t0;
const kopf=await p.evaluate(()=>({kh:document.querySelector('#talk .kh')?.textContent,kab:document.querySelector('#talk .kab')?.textContent}));
console.log('Kopf',kopf);ergebnis.kopf={...kopf,gleich:kopf.kh==linien[0].name,system:/ · ab |früh/.test(kopf.kab||'')};
// Block ansehen, „Ich habe sie“, dann die erste eigene Zugkarte (Knopf „Tipp“ sichtbar)
const ich=p.getByRole('button',{name:'Ich habe sie',exact:true});await ich.waitFor({timeout:30000});const zl=await p.evaluate(()=>[...document.querySelectorAll('#talk .zl .zg')].map(e=>e.textContent.replace(/^\d+\.\s*/,'').trim()));
// RU.9: letzten Zug der Liste antippen; die Info-Zeile darunter muss im sichtbaren Teil von #talk stehen
await p.locator('#talk .zl .zg').last().click();await p.waitForTimeout(600);
ergebnis.info=await p.evaluate(()=>{const z=document.querySelector('#talk [data-zi]'),T=document.querySelector('#talk'),r=z.getBoundingClientRect(),tr=T.getBoundingClientRect();return{text:z.textContent.slice(0,80),vis:r.bottom<=tr.bottom+1&&r.top>=tr.top-1,bot:Math.round(r.bottom),tb:Math.round(tr.bottom)}});
await p.screenshot({path:'/tmp/ru-zw-koffer-info.png'});
await ich.click();const t2=Date.now();
for(let i=0;i<60&&!(await knopf('Tipp'));i++){await ueber();await p.waitForTimeout(200)}
ergebnis.zugkarteMs=Date.now()-t2;ergebnis.bisZugkarteMs=Date.now()-t0;
const tipps=[];for(let k=0;k<3;k++){const tp=await knopf('Tipp');if(!tp)break;await tp.click();await p.waitForTimeout(1300);tipps.push(await p.evaluate(()=>({talk:document.querySelector('#talk').lastElementChild?.textContent.trim().slice(0,100),markiert:document.querySelectorAll('#board .hint,#board [class*=hint]').length})))}
await p.screenshot({path:'/tmp/ru-zw-koffer-tipp.png'});
ergebnis.kofferTipps=tipps;
// richtiger erster Zug aus der Zugliste (deutsche Figurenbuchstaben → SAN)
const pl=await stellung();const z=await p.evaluate(async({pl,san})=>{const {Chess}=await import('/chess.js');const c=new Chess(pl+' w KQkq - 0 1');const en=san.replace(/[SLTD]/g,x=>({S:'N',L:'B',T:'R',D:'Q'})[x]);const m=c.move(en);return m?{from:m.from,to:m.to,san:m.san}:null},{pl,san:zl[0]});
if(z){await ueber();await tap(z.from);await p.waitForTimeout(250);await tap(z.to);await p.waitForTimeout(2500)}
ergebnis.ersterZug=z?.san||null;ergebnis.weiter=/Spiele alles von vorn|Tipp/.test(await task()+(await p.evaluate(()=>[...document.querySelectorAll('#acts button')].map(e=>e.textContent).join(' '))));
await p.screenshot({path:'/tmp/ru-zw-koffer-zug.png'});
ergebnis.kofferUnsichtbar=await auswerten('KOFFER');

// ---------- Teil 3: Zugkarte („Wiederholung“ in der geführten Einheit). Frischer Stand mit einer fälligen Karte (Italienisch, 3.Lc4),
// verbucht vor 20 Tagen über lernen.js; davor laufen Musterblitz und Taktik ohne Antwort aus (gut zwei Minuten)
const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>{fehler.push(e.message);console.log('PAGEERR',e.message)});
await q.goto('http://127.0.0.1:8977/');await q.waitForTimeout(3000);
ergebnis.karte=await q.evaluate(async()=>{const Ln=await import('/lernen.js'),{Chess}=await import('/chess.js');const st=Ln.laden();if(!st)return null;
 const c=new Chess();for(const z of ['e4','e5','Nf3','Nc6'])c.move(z);const id=Ln.zugId(c.fen(),'Bc4');Ln.antwort(st,{id,typ:'zug'},{ok:true,sek:3,jetzt:Date.now()-20*864e5});Ln.speichern(st);return id});
await q.goto('http://127.0.0.1:8977/');await q.waitForTimeout(3000);await q.locator('#go').click();t0=Date.now();
for(let i=0;i<500;i++){await q.waitForTimeout(400);if(await q.evaluate(()=>globalThis.scKarte?.typ)=='zug'&&await q.getByRole('button',{name:'Tipp',exact:true}).count())break;
 const bb=await q.evaluate(()=>[...document.querySelectorAll('#acts button')].filter(e=>e.offsetParent&&!e.disabled).map(e=>e.textContent.trim()));if(bb.length)await q.getByRole('button',{name:bb[0],exact:true}).first().click().catch(()=>{})}
ergebnis.zugkarte={nachMs:Date.now()-t0,id:await q.evaluate(()=>globalThis.scKarte?.id),ziel:await q.evaluate(()=>{const t=document.querySelector('#task'),r=t.getBoundingClientRect();return{text:t.textContent.slice(0,140),sichtbar:!t.hidden&&r.bottom<=innerHeight&&r.top>=0}})};
await q.waitForTimeout(800);await q.screenshot({path:'/tmp/ru-zw-zugkarte.png'});
const zt=[];for(let k=0;k<3;k++){const tp=q.getByRole('button',{name:'Tipp',exact:true});if(!await tp.count()||!await tp.first().isVisible())break;await tp.first().click();await q.waitForTimeout(1300);
 zt.push(await q.evaluate(()=>({talk:document.querySelector('#talk').lastElementChild?.textContent.trim().slice(0,100),markiert:document.querySelectorAll('#board .hint,#board [class*=hint]').length})))}
ergebnis.zugkarteTipps=zt;await q.screenshot({path:'/tmp/ru-zw-zugkarte-tipp.png'});
// richtiger Zug 3.Lc4, danach „Baum ansehen“ als Knopf?
{const r=await q.locator('#board').boundingBox();const t=async sq=>{const x=sq.charCodeAt(0)-97,y=8-+sq[1];await q.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)};await t('f1');await q.waitForTimeout(250);await t('c4');await q.waitForTimeout(3000)}
ergebnis.nachZug=await q.evaluate(()=>({knoepfe:[...document.querySelectorAll('#acts button,#talk button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()).filter(t=>t&&t!='Zeig es mir').slice(0,8),letzter:document.querySelector('#talk').lastElementChild?.textContent.trim().slice(0,100)}));
await q.screenshot({path:'/tmp/ru-zw-zugkarte-zug.png'});
ergebnis.seitenfehler=fehler.length;
console.log(JSON.stringify(ergebnis,null,1));
await b.close();
