// DL.2 Browserprüfung (nicht im Gate): Coach-Partie in 412×790 und 390×700, hell und dunkel. Misst Brett, Höhe des Verlaufs,
// Knöpfe unten (Größe, Lage) und Kopfzeile; macht einige Züge und hält fest, ob der Hauptknopf an seiner Stelle bleibt.
// Server vorher: python3 -m http.server 9002 --bind 127.0.0.1. Aufruf: node tests/dl-leiste-sicht.mjs [Züge=4] [Name=nachher]
// (PW = Pfad zu playwright/index.mjs, CHROME = headless-shell; Bilder nach /tmp/dl2; Ton aus, keine Clips geladen)
import {mkdirSync} from 'node:fs';
mkdirSync('/tmp/dl2',{recursive:true});const PORT=process.env.PORT||9002,N=+(process.argv[2]||4),NAME=process.argv[3]||'nachher';
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
let fehler=0;const ok=(c,t)=>{console.log(c?'OK  ':'FEHL',t);if(!c)fehler++};
const stellung=p=>p.evaluate(()=>[...document.querySelectorAll('#board .pc')].map(d=>d.style.transform+d.style.backgroundImage).sort().join());
const mass=p=>p.evaluate(()=>{const r=s=>{const e=typeof s=='string'?document.querySelector(s):s;if(!e||!e.offsetParent&&getComputedStyle(e).position!='fixed')return null;const b=e.getBoundingClientRect();return{x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),t:(e.textContent||e.ariaLabel||'').trim().slice(0,24)}};
 const t=document.querySelector('#talk'),kn=[...document.querySelectorAll('#side button,#top button')].map(r).filter(Boolean);
 return{brett:r('#board'),talk:t.clientHeight,kopf:[...document.querySelectorAll('#top>*')].map(r).filter(Boolean).map(x=>x.t||'?'),
  knoepfe:kn,haupt:r(document.querySelector('#zgl [data-zg=s]:not([hidden])')||document.querySelector('#acts button.hk')),acts:r('#acts'),zgl:r('#zgl'),innen:innerHeight}});
// ein eigener Zug (London-System, blind getippt; ein unmöglicher Zug bewirkt nichts)
const ZUEGE=['d2d4','c1f4','g1f3','e2e3','f1d3','b1d2','e1g1','c2c3','h2h3','a2a3','d1e2','f1e1'];
async function zieh(p,z){const r=await p.locator('#board').boundingBox(),tap=async sq=>{const x=sq.charCodeAt(0)-97,y=8-+sq[1];await p.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)};
 await tap(z.slice(0,2));await p.waitForTimeout(200);await tap(z.slice(2,4))}
async function lauf(W,schema){const ctx=await b.newContext({viewport:W,colorScheme:schema,serviceWorkers:'block'});await ctx.route('**/audio/**',r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>{console.log('PAGEERR',e.message);fehler++});const tag=`${NAME}-${W.width}x${W.height}-${schema}`;
 await p.goto(`http://127.0.0.1:${PORT}/`);await p.waitForTimeout(1500);
 await p.locator('[data-t=lessons]').first().click();await p.waitForTimeout(600);const cop=p.locator('[data-cop]').first();await cop.scrollIntoViewIfNeeded();await cop.click();
 await p.waitForTimeout(2500);
 const L=[];let tipper=0;const nimm=async n=>{const m=await mass(p);L.push([n,m]);await p.screenshot({path:`/tmp/dl2/${tag}-${n}.png`});return m};
 const m0=await nimm('start');console.log(tag,'Brett',JSON.stringify(m0.brett),'Verlauf',m0.talk,'innen',m0.innen,'Kopf',m0.kopf.join('|'));
 for(let i=0;i<N;i++){const s0=await stellung(p);await zieh(p,ZUEGE[i]);tipper+=2;await p.waitForTimeout(1500);
  for(let t=0;t<12;t++){const m=await nimm(`z${i}-${t}`);console.log(' ',i,t,'Verlauf',m.talk,'Haupt',JSON.stringify(m.haupt),'acts',JSON.stringify(m.acts),'zgl',JSON.stringify(m.zgl));
   const knopf=p.locator('#zgl [data-zg=s]:visible, #acts button.p:visible').first();if(!await knopf.count())break;tipper++;await knopf.click().catch(()=>{});await p.waitForTimeout(1000)}}
 console.log(tag,'Tipper',tipper);
 const klein=L.flatMap(([n,m])=>m.knoepfe.filter(k=>k.h<44||k.w<44).map(k=>n+':'+k.t+' '+k.w+'×'+k.h));
 console.log(tag,'kleine Knöpfe',klein.slice(0,8).join(' · ')||'keine');await ctx.close();return{tag,L}}
const R=[];for(const W of [{width:412,height:790},{width:390,height:700}])for(const s of ['light','dark'])R.push(await lauf(W,s));
await b.close();console.log(fehler?`${fehler} Fehler`:'fertig');process.exit(fehler?1:0);
