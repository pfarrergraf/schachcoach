// DL.4 Browserprüfung (nicht im Gate): Coach-Partie in 412×790 und 390×700, hell und dunkel. „Coach fragen“ öffnet das Blatt schon vor dem
// ersten Zug (keine Fragen, aber „Wie viel der Coach redet“ und „Daumen“); gewählt werden „Nur bei Fehlern“ und „Links“. Danach: Leiste
// gespiegelt (Ton rechts außen, Mehr links daneben, Hauptknopf links), gute Züge mit Häkchen am Feld und ohne Urteil im Verlauf, kein Knopf
// springt; nach dem Neuladen gilt die Wahl weiter. Ton aus, keine Clips.
// Server vorher: python3 -m http.server 9002 --bind 127.0.0.1. Aufruf: node tests/dl-rede-sicht.mjs [Züge=4] (Bilder nach /tmp/dl4)
import {mkdirSync} from 'node:fs';
mkdirSync('/tmp/dl4',{recursive:true});const PORT=process.env.PORT||9002,N=+(process.argv[2]||4);
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
let fehler=0;const ok=(c,t)=>{console.log(c?'OK  ':'FEHL',t);if(!c)fehler++};
const ZUEGE=['d2d4','c1f4','g1f3','e2e3','f1d3','b1d2','e1g1','c2c3'];
async function zieh(p,z){const r=await p.locator('#board').boundingBox(),tap=async sq=>{const x=sq.charCodeAt(0)-97,y=8-+sq[1];await p.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)};
 await tap(z.slice(0,2));await p.waitForTimeout(200);await tap(z.slice(2,4))}
const leiste=p=>p.evaluate(()=>{const r=s=>{const e=document.querySelector(s);if(!e||!e.offsetParent)return null;const b=e.getBoundingClientRect();return{x:Math.round(b.x),r:Math.round(b.right),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)}};
 return{ton:r('#zgl [data-zg=ton]'),t:r('#zgl [data-zg=t]'),f:r('#zgl [data-zg=f]'),m:r('#zgl [data-zg=m]'),hk:r('#acts button.hk')||r('#zgl [data-zg=s]:not([hidden])'),breit:innerWidth,
  hand:document.body.hasAttribute('data-hand-l'),haken:!!document.querySelector('#board .bdg.good[data-t="✓"]'),verlauf:document.querySelectorAll('#talk p').length,
  urteil:[...document.querySelectorAll('#talk p')].map(x=>x.textContent).filter(t=>/Zug deines Repertoires|beste Zug|so gut wie/.test(t)).length}});
async function lauf(W,schema){const ctx=await b.newContext({viewport:W,colorScheme:schema,serviceWorkers:'block'});await ctx.route('**/audio/**',r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>{console.log('PAGEERR',e.message);fehler++});const tag=`${W.width}x${W.height}-${schema}`;
 const oeffne=async()=>{await p.locator('[data-t=lessons]').first().click();await p.waitForTimeout(600);const cop=p.locator('[data-cop]').first();await cop.scrollIntoViewIfNeeded();await cop.click();
  for(let t=0;t<20&&!(await leiste(p)).f;t++)await p.waitForTimeout(500);await p.waitForTimeout(800)};
 await p.goto(`http://127.0.0.1:${PORT}/`);await p.waitForTimeout(1500);await oeffne();
 const r0=await leiste(p);ok(r0.f&&!r0.hand&&r0.ton.x<r0.m.x,`${tag} Start rechts: Ton links, Mehr rechts davon ${JSON.stringify(r0)}`);
 await p.locator('#zgl [data-zg=f]').click();await p.waitForTimeout(400);
 const blatt=await p.evaluate(()=>{const d=document.querySelector('dialog.sh[open]');return d?{fr:d.querySelectorAll('[data-fr]').length,h:[...d.querySelectorAll('h3')].map(x=>x.textContent)}:null});
 ok(blatt&&blatt.fr==0&&blatt.h.includes('Wie viel der Coach redet')&&blatt.h.includes('Daumen'),`${tag} Blatt ohne Fragen offen: ${JSON.stringify(blatt)}`);
 await p.locator('dialog.sh[open] [data-rede=fehler]').click();await p.locator('dialog.sh[open] [data-hand=l]').click();await p.waitForTimeout(200);
 const an=await p.evaluate(()=>[...document.querySelectorAll('dialog.sh[open] [aria-checked=true]')].map(x=>x.dataset.rede||x.dataset.hand));
 ok(an.join()=='fehler,l',`${tag} Wahl markiert, Blatt bleibt offen: ${an}`);await p.screenshot({path:`/tmp/dl4/${tag}-blatt.png`});
 await p.locator('dialog.sh[open] .x').click();await p.waitForTimeout(300);
 const r1=await leiste(p);ok(r1.hand&&r1.ton.r>r1.t.r&&r1.t.r>r1.f.r&&r1.f.r>r1.m.r&&r1.ton.r<=r1.breit,`${tag} gespiegelt: Ton, Tempo, Fragen, Mehr von rechts ${JSON.stringify(r1)}`);
 await p.screenshot({path:`/tmp/dl4/${tag}-links.png`});
 const stellen=new Set,hk=new Set;let haken=0,urteil=0;
 for(let i=0;i<N;i++){const v0=(await leiste(p)).urteil;await zieh(p,ZUEGE[i]);let h=false;
  for(let t=0;t<40;t++){await p.waitForTimeout(150);const r=await leiste(p);if(r.haken)h=true;if(r.f)stellen.add(`${r.f.x},${r.f.y},${r.m.x},${r.ton.x}`);if(r.hk){hk.add(`${r.hk.x}`);if(!(r.hk.h>=60&&r.hk.x<r.m.x))ok(0,`${tag} Hauptknopf links, 60 px ${JSON.stringify(r.hk)}`)}
   if(t==6)await p.screenshot({path:`/tmp/dl4/${tag}-z${i}.png`})}
  const v1=(await leiste(p)).urteil;if(h)haken++;urteil+=v1-v0;console.log(' ',tag,'Zug',i,'Häkchen',h,'neue Urteile',v1-v0)}
 ok(haken>=1,`${tag} Häkchen bei guten Zügen (${haken} von ${N})`);ok(urteil==0,`${tag} kein Urteil guter Züge im Verlauf (${urteil})`);
 ok(stellen.size<=1,`${tag} Leiste springt nicht: ${[...stellen].join(' ')}`);ok(hk.size<=1,`${tag} Hauptknopf links, 60 px, springt nicht: ${[...hk].join(' ')}`);
 await p.reload();await p.waitForTimeout(1500);await oeffne();const r2=await leiste(p);ok(r2.hand&&r2.ton.r>r2.m.r,`${tag} nach dem Neuladen weiter links`);
 await ctx.close()}
const NUR=process.env.NUR?[JSON.parse(process.env.NUR)]:null;for(const W of NUR||[{width:412,height:790},{width:390,height:700}])for(const s of NUR?["light"]:["light","dark"])await lauf(W,s);
await b.close();console.log(fehler?`${fehler} Fehler`:'fertig');process.exit(fehler?1:0);
