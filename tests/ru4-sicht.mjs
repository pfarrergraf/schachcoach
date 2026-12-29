// RU.4 Browserprüfung (nicht im Gate): Sparring Weiß. Beim ersten Zug dreimal „Tipp“ (Merkmal, Figur, Zug), dann in jeder Stellung den
// Repertoire-Zug, in der ersten verwechselbaren Stellung den Zug der Verwandten. Misst nach jeder Änderung im Verlauf, ob die letzte
// Blase im sichtbaren Teil von #talk liegt. Server vorher: python3 -m http.server 8977 --bind 127.0.0.1. Aufruf: node tests/ru4-sicht.mjs
const {chromium}=await import(process.env.PW||'/home/benjamin_graf/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const b=await chromium.launch({executablePath:process.env.CHROME||'/home/benjamin_graf/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://127.0.0.1:8977/');await p.waitForTimeout(2500);
await p.getByRole('button',{name:'Eröffnungen'}).click();await p.waitForTimeout(800);
await p.locator('[data-bm=weiss]').first().click();await p.waitForTimeout(2500);
await p.locator('[data-m=sparring]').first().click();await p.waitForTimeout(400);
const los=p.getByRole('button',{name:/^(Los|Start|Sparring starten|Starten)/});if(await los.count())await los.first().click();await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__log=[];const T=document.querySelector('#talk');
 const chk=()=>{const e=T.lastElementChild;if(!e)return;const r=e.getBoundingClientRect(),tr=T.getBoundingClientRect();
  const vis=r.bottom<=Math.min(innerHeight,tr.bottom)+9&&r.top>=Math.max(0,tr.top)-1;const tk=document.querySelector('#task');
  window.__log.push({t:e.textContent.trim().slice(0,90),vis,bot:Math.round(r.bottom),tb:Math.round(tr.bottom),task:tk.hidden?'':tk.textContent.slice(0,40)})};
 new MutationObserver(()=>{requestAnimationFrame(chk);setTimeout(chk,450)}).observe(T,{childList:true,subtree:true,characterData:true});});
const btns=()=>p.evaluate(()=>[...document.querySelectorAll('#side button,#acts button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()));
const task=async()=>(await p.locator('#task').textContent())||'';
// Zug aus dem Brett im DOM: Stellung über die Figurenstellung im Baum gesucht; verw = Zug einer Verwandten (hier spielbar, nicht „auch“)
await p.evaluate(async()=>{const [Bm,Ur]=await Promise.all([import('/baum.js'),import('/unterschied.js')]);const R=await (await fetch('/repertoire.json')).json(),D=await (await fetch('/unterschied.json')).json();
 window.__ru={Bm,Ur,B:Bm.baum(R,'weiss'),D}});
async function zug(verw){return p.evaluate(async verw=>{const {B,D,Ur}=window.__ru;const el=document.querySelector('#board');const g=[...Array(8)].map(()=>Array(8).fill(''));
 for(const d of el.querySelectorAll('.pc')){const m=d.style.transform.match(/translate\((-?[\d.]+)%,\s*(-?[\d.]+)%\)/);const x=Math.round(m[1]/100),y=Math.round(m[2]/100);const t=d.style.backgroundImage.match(/pieces\/(\w)(\w)\.svg/);g[y][x]=t[1]=='w'?t[2]:t[2].toLowerCase()}
 const pl=g.map(r=>{let s='',n=0;for(const c of r){if(!c)n++;else{if(n)s+=n;n=0;s+=c}}return s+(n||'')}).join('/');
 const s=Ur.stellungen(B).liste.find(s=>s.fen.startsWith(pl+' w '));if(!s)return null;const H=Ur.hilfe(D,B,s.fen,s.zug);
 const v=verw&&H?.verwandte.find(v=>v.legalHier&&v.dortHier&&v.dortHier.art!='auch');const zt=v?v.zt:s.zt;return{from:zt.slice(0,2),to:zt.slice(2,4),verw:!!v,fen:s.fen}},verw)}
async function tap(sq){const r=await p.locator('#board').boundingBox();const x=sq.charCodeAt(0)-97,y=8-+sq[1];await p.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)}
let getippt=false,verw=false,zuege=0;
// Vorführung der Erklärung auf dem Brett (Spur zg, „Überspringen“) wird übersprungen, sonst wartet das Sparring auf sie
const ueber=async()=>{const u=p.getByRole('button',{name:'Überspringen',exact:true});if(await u.count()&&await u.first().isVisible()){await u.first().click();await p.waitForTimeout(300);return true}return false};
for(let i=0;i<400&&zuege<14;i++){await p.waitForTimeout(400);if(await ueber())continue;
 let geklickt=false;for(const n of ['Weiter','Merken']){const k=p.getByRole('button',{name:n,exact:true});if(await k.count()&&await k.first().isVisible()){await k.first().click();geklickt=true;break}}if(geklickt)continue;
 const t=await task(),bb=await btns();
 if(/Dein Zug/.test(t)){await p.waitForTimeout(700);
  if(!getippt){for(let k=0;k<3;k++){await p.getByRole('button',{name:'Tipp',exact:true}).click();await p.waitForTimeout(1200)}getippt=true;await p.screenshot({path:'/tmp/ru4-sicht-tipp.png'})}
  let z=null;for(let k=0;k<8&&!z;k++){await ueber();z=await zug(!verw);if(!z)await p.waitForTimeout(500)}if(!z&&!/Dein Zug/.test(await task()))continue;if(!z){console.log('Stellung nicht im Baum',await task());await p.screenshot({path:'/tmp/ru4-sicht-fehlt.png'});break}if(z.verw){verw=true;console.log('VERWECHSLUNG',z.fen)}
  await tap(z.from);await p.waitForTimeout(250);await tap(z.to);await p.waitForTimeout(z.verw?6000:900);if(z.verw)await p.screenshot({path:'/tmp/ru4-sicht-verw.png'});zuege++;continue}

 if(/Sparring beendet/.test(await p.locator('#talk').textContent()))break}
await p.screenshot({path:'/tmp/ru4-sicht-end.png'});
const L=await p.evaluate(()=>window.__log),seen=new Map;for(const l of L){const o=seen.get(l.t);if(!o||o.vis)seen.set(l.t,l)}
for(const l of seen.values())console.log(l.vis?'OK ':'UNSICHTBAR',l.bot,l.tb,'|',l.task,'|',l.t);
console.log('Züge',zuege,'Tipp',getippt,'Verwechslung',verw,'gesamt',seen.size,'unsichtbar',[...seen.values()].filter(l=>!l.vis).length);
await b.close();
