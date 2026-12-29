// RU.10 Browserprüfung (nicht im Gate): Musterkarten Weiß, je Karte ein falscher Zug, dann „Unterschied zeigen“; misst nach jeder
// Änderung im Verlauf, ob die letzte Blase im sichtbaren Teil von #talk liegt. Server vorher: python3 -m http.server 8977 --bind 127.0.0.1
// Aufruf: node tests/ru-sicht.mjs [Karten]  (PW = Pfad zu playwright/index.mjs, CHROME = headless-shell; Messpunkt bei 450 ms zählt)
const {chromium}=await import(process.env.PW||'/home/benjamin_graf/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const N=+(process.argv[2]||3);
const b=await chromium.launch({executablePath:process.env.CHROME||'/home/benjamin_graf/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://127.0.0.1:8977/');await p.waitForTimeout(2500);
await p.getByRole('button',{name:'Eröffnungen'}).click();await p.waitForTimeout(800);
await p.locator('[data-bm=weiss]').first().click();await p.waitForTimeout(2500);
await p.locator('[data-m=muster]').first().click();await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__log=[];const T=document.querySelector('#talk');
 const chk=()=>{const e=T.lastElementChild;if(!e)return;const r=e.getBoundingClientRect(),tr=T.getBoundingClientRect();
  const vis=r.bottom<=Math.min(innerHeight,tr.bottom)+9&&r.top>=Math.max(0,tr.top)-1;const tk=document.querySelector('#task');
  window.__log.push({brett:Math.round(document.querySelector('#board').getBoundingClientRect().top),ms:document.querySelector('main').scrollTop,st:T.scrollTop,sh:T.scrollHeight,ch:T.clientHeight,t:e.textContent.trim().slice(0,90),vis,bot:Math.round(r.bottom),tb:Math.round(tr.bottom),task:tk.hidden?'':tk.textContent.slice(0,40)})};
 new MutationObserver(()=>{requestAnimationFrame(chk);setTimeout(chk,450)}).observe(T,{childList:true,subtree:true,characterData:true});});
const btns=()=>p.evaluate(()=>[...document.querySelectorAll('#side button,#acts button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()));
const task=async()=>(await p.locator('#task').textContent())||'';
async function zug(){return p.evaluate(async()=>{const {Chess}=await import('/chess.js');const el=document.querySelector('#board');const g=[...Array(8)].map(()=>Array(8).fill(''));
 for(const d of el.querySelectorAll('.pc')){const m=d.style.transform.match(/translate\((-?[\d.]+)%,\s*(-?[\d.]+)%\)/);const x=Math.round(m[1]/100),y=Math.round(m[2]/100);const t=d.style.backgroundImage.match(/pieces\/(\w)(\w)\.svg/);g[y][x]=t[1]=='w'?t[2]:t[2].toLowerCase()}
 const fen=g.map(r=>{let s='',n=0;for(const c of r){if(!c)n++;else{if(n)s+=n;n=0;s+=c}}return s+(n||'')}).join('/')+' w - - 0 1';
 const c=new Chess(fen);const ms=c.moves({verbose:true}).filter(m=>!m.captured&&m.piece!='k');const m=ms.find(m=>m.san=='g3')||ms[Math.floor(ms.length/2)]||c.moves({verbose:true})[0];return {fen,from:m.from,to:m.to,san:m.san}})}
async function tap(sq){const r=await p.locator('#board').boundingBox();const x=sq.charCodeAt(0)-97,y=8-+sq[1];await p.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)}
for(let card=0;card<N;card++){
 let ok=false;
 for(let i=0;i<60;i++){if(/Dein Zug/.test(await task())){ok=true;break}
  const bb=await btns(),nx=bb.find(x=>/^(Weiter|Nächste.*)$/.test(x));if(nx&&i>3)await p.getByRole('button',{name:nx,exact:true}).first().click();await p.waitForTimeout(500)}
 if(!ok){console.log('keine Zugfrage',await btns());break}
 await p.waitForTimeout(1500);await p.locator('#board').focus();await p.keyboard.press('Escape');await p.waitForTimeout(400);
 const z=await zug();console.log('KARTE',card,z.fen,'spiele',z.san);
 for(let k=0;k<4;k++){await tap(z.from);await p.waitForTimeout(250);await tap(z.to);await p.waitForTimeout(900);if(!/Dein Zug/.test(await task()))break;console.log('nochmal tippen')}
 let unt=false;
 for(let i=0;i<150;i++){await p.waitForTimeout(1000);const bb=await btns();
  if(bb.includes('Unterschied zeigen')&&!unt){await p.screenshot({path:`/tmp/ru-sicht-c${card}b.png`});unt=true;await p.getByRole('button',{name:'Unterschied zeigen'}).click();continue}
  const nx=bb.find(x=>/^(Weiter|Nächste.*)$/.test(x));
  if(nx&&(unt||!bb.includes('Unterschied zeigen'))){await p.screenshot({path:`/tmp/ru-sicht-c${card}c.png`});console.log('btns',bb.filter(x=>x!='Zeig es mir'));await p.getByRole('button',{name:nx,exact:true}).first().click();break}}
}
await p.screenshot({path:'/tmp/ru-sicht-end.png'});
console.log('ENDE',(await btns()).filter(x=>x!='Zeig es mir'));
const L=await p.evaluate(()=>window.__log);for(const l of L)if(/geht hier auch|rechne/.test(l.t))console.log('ROH',JSON.stringify(l));const seen=new Map;for(const l of L){const o=seen.get(l.t);if(!o||o.vis)seen.set(l.t,l)}
for(const l of seen.values())console.log(l.vis?'OK ':'UNSICHTBAR',l.bot,l.tb,l.st,l.sh,l.ch,'|',l.task,'|',l.t);
console.log('Brett oben min',Math.min(...L.map(l=>l.brett)),'max',Math.max(...L.map(l=>l.brett)),'main.scrollTop max',Math.max(...L.map(l=>l.ms)));
console.log('gesamt',seen.size,'unsichtbar',[...seen.values()].filter(l=>!l.vis).length);
await b.close();
