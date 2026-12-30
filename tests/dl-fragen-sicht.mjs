// DL.3 Browserprüfung (nicht im Gate): Coach-Partie in 412×790 und 390×700, hell und dunkel. „Coach fragen“ steht vom Start an in der Leiste
// (seit DL.4 nie gesperrt: das Blatt trägt auch die Einstellungen), an derselben Stelle; das Blatt zeigt die Fragen als ganze Sätze, eine Frage schließt es und der
// Coach antwortet; in der ganzen Runde kein Knopf „Weiter“ und keine Fragen in der Zeile. Ton aus, keine Clips.
// Server vorher: python3 -m http.server 9002 --bind 127.0.0.1. Aufruf: node tests/dl-fragen-sicht.mjs [Züge=4] (Bilder nach /tmp/dl3)
import {mkdirSync} from 'node:fs';
mkdirSync('/tmp/dl3',{recursive:true});const PORT=process.env.PORT||9002,N=+(process.argv[2]||4);
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
let fehler=0;const ok=(c,t)=>{console.log(c?'OK  ':'FEHL',t);if(!c)fehler++};
const FRAGEN=['Warum ist der Zug gut?','Was hätte der Gegner noch spielen können?','Einen anderen Zug ausprobieren','Ab hier allein spielen'];
const ZUEGE=['d2d4','c1f4','g1f3','e2e3','f1d3','b1d2','e1g1','c2c3'];
async function zieh(p,z){const r=await p.locator('#board').boundingBox(),tap=async sq=>{const x=sq.charCodeAt(0)-97,y=8-+sq[1];await p.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)};
 await tap(z.slice(0,2));await p.waitForTimeout(200);await tap(z.slice(2,4))}
const knopf=p=>p.evaluate(()=>{const e=document.querySelector('#zgl [data-zg=f]');if(!e||e.hidden||!e.offsetParent)return null;const r=e.getBoundingClientRect();
 return{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),gesperrt:e.ariaDisabled=='true',roll:Math.round(scrollY),doc:document.documentElement.scrollHeight,side:Math.round(document.querySelector('#side').getBoundingClientRect().y),zgl:Math.round(document.querySelector('#zgl').getBoundingClientRect().height)}});
const zeile=p=>p.evaluate(()=>[...document.querySelectorAll('#acts button')].filter(x=>x.offsetParent).map(x=>x.textContent));
async function lauf(W,schema){const ctx=await b.newContext({viewport:W,colorScheme:schema,serviceWorkers:'block'});await ctx.route('**/audio/**',r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>{console.log('PAGEERR',e.message);fehler++});const tag=`${W.width}x${W.height}-${schema}`;
 await p.goto(`http://127.0.0.1:${PORT}/`);await p.waitForTimeout(1500);
 await p.locator('[data-t=lessons]').first().click();await p.waitForTimeout(600);const cop=p.locator('[data-cop]').first();await cop.scrollIntoViewIfNeeded();await cop.click();
 for(let t=0;t<20&&!await knopf(p);t++)await p.waitForTimeout(500);await p.waitForTimeout(500);
 const k0=await knopf(p);ok(k0&&!k0.gesperrt,`${tag} Start: „Coach fragen“ steht (seit DL.4 nie gesperrt) ${JSON.stringify(k0)}`);ok(k0&&k0.w>=48&&k0.h>=48,`${tag} Ziel mindestens 48 px`);
 const stellen=new Set,zeilen=new Set;let frei=false,gefragt=false;
 for(let i=0;i<N;i++){await zieh(p,ZUEGE[i]);
  for(let t=0;t<16;t++){await p.waitForTimeout(500);const k=await knopf(p);if(k)stellen.add(k.x+','+k.y);if(process.env.DIAG)console.log(i,t,JSON.stringify(k),gefragt);for(const z of await zeile(p))zeilen.add(z);if(k&&!k.gesperrt)frei=true}
  await p.screenshot({path:`/tmp/dl3/${tag}-z${i}.png`});
  if(!gefragt&&frei){await p.locator('#zgl [data-zg=f]').click();await p.waitForTimeout(400);
   const S=await p.evaluate(()=>[...document.querySelectorAll('dialog.sh[open] [data-fr]')].map(x=>x.textContent));
   if(!S.length&&i<N-1){await p.locator('dialog.sh[open] .x').click();await p.waitForTimeout(300);continue}   // DL.4: gerade nichts zu fragen (eine Antwort läuft)
   await p.screenshot({path:`/tmp/dl3/${tag}-blatt.png`});
   ok(S.length>=3&&S.every(t=>FRAGEN.includes(t))&&S.includes(FRAGEN[0]),`${tag} Blatt: ${S.join(' | ')}`);
   const n0=await p.locator('#talk p').count();await p.locator('dialog.sh[open] [data-fr]').first().click();await p.waitForTimeout(2500);
   ok(!await p.locator('dialog.sh[open]').count(),`${tag} die Frage schließt das Blatt`);ok(await p.locator('#talk p').count()>n0,`${tag} der Coach antwortet`);
   await p.screenshot({path:`/tmp/dl3/${tag}-antwort.png`});
   // eine Folge auf dem Brett endet mit „Zurück zur Stelle“ (Teil der Antwort)
   const st=p.locator('#acts button',{hasText:'Zurück zur Stelle'});for(let t=0;t<40&&!await st.count();t++)await p.waitForTimeout(500);if(await st.count())await st.first().click();
   await p.waitForTimeout(1500);gefragt=true}}
 ok(frei,`${tag} nach dem ersten Zug frei`);ok(gefragt,`${tag} Frage gestellt`);ok(stellen.size<=1,`${tag} der Knopf springt nicht: ${[...stellen].join(' ')}`);
 const Z=[...zeilen];ok(!Z.includes('Weiter'),`${tag} kein „Weiter“ in der Zeile: ${Z.join(' | ')}`);ok(!Z.some(t=>FRAGEN.includes(t)),`${tag} keine Fragen in der Zeile`);
 await ctx.close()}
const NUR=process.env.NUR?[JSON.parse(process.env.NUR)]:null;for(const W of NUR||[{width:412,height:790},{width:390,height:700}])for(const s of NUR?["light"]:["light","dark"])await lauf(W,s);
await b.close();console.log(fehler?`${fehler} Fehler`:'fertig');process.exit(fehler?1:0);
