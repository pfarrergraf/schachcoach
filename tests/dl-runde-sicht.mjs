// DL.5 Browserprüfung (nicht im Gate): eine ganze Runde der Coach-Partie (zwölf eigene Züge) in 412×790 und 390×700, hell und dunkel,
// mit und ohne Ton. Der Lernende tippt nur, wo der Ablauf wirklich auf ihn wartet (Zug, Wahl, „Weiter“) – Tipper „nötig“; mit EILE=1 tippt er
// außerdem jedes Mal „Weiterspielen“/„Überspringen“, sobald es da ist – Tipper „eilig“. Zieht einen Zug des London-Systems, sonst den ersten
// erlaubten ruhigen Zug. Prüft bei jedem Schritt: Knöpfe der Leiste (Ton, Tempo, Fragen, Mehr) und der Hauptknopf springen nicht, kein Knopf
// liegt angeschnitten oder außerhalb, die Leiste deckt Brett und Verlauf nicht zu, der Verlauf zeigt mindestens drei Zeilen.
// Server vorher: python3 -m http.server 9002 --bind 127.0.0.1 (im Worktree; für den Stand vorher im entpackten alten Stand).
// HAND=l: Daumen links (Blatt „Coach fragen“). Aufruf: node tests/dl-runde-sicht.mjs [Name=nachher] [Maße=412x790,390x700] [Schema=light,dark] [Ton=0,1]   (Bilder nach /tmp/dl5)
// Name 'vorher' prüft nur Tipper (der alte Stand hat keine Leiste unten, ohne Ton): die Seite kommt dann aus VORHER_DIR (Vorgabe /tmp/dl-vorher,
// z. B. git archive 28fccd3d -- . ':(exclude)audio' ':(exclude)plan.bin'), über ctx.route statt eines zweiten Servers. Das Brett wird nur für die Probe über die geladene board.js
// erreichbar gemacht (globalThis.__brett), am Code ändert sich nichts.
import {mkdirSync,readFileSync,existsSync} from 'node:fs';
mkdirSync('/tmp/dl5',{recursive:true});const PORT=process.env.PORT||9002,N=+(process.env.ZUEGE||12),EILE=process.env.EILE=='1',HAND=process.env.HAND||'r';
const [NAME='nachher',MASSE='412x790,390x700',SCHEMA='light,dark',TON='0,1']=process.argv.slice(2),VORHER=NAME=='vorher';
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
 args:['--autoplay-policy=no-user-gesture-required']});
let fehler=0;const ok=(c,t)=>{console.log(c?'OK  ':'FEHL',t);if(!c)fehler++};
const LONDON=['d2d4','c1f4','g1f3','e2e3','f1d3','b1d2','e1g1','c2c3','h2h3','a2a3','d1e2','f1e1'];
const SPRUNG=/^(Weiterspielen|Überspringen)$/,NIE=/^(Tipp|Runde beenden|Fertig|Ab hier allein spielen|Selbst spielen)$/,DIR=process.env.VORHER_DIR||'/tmp/dl-vorher';
const MIME={js:'text/javascript',mjs:'text/javascript',json:'application/json',css:'text/css',html:'text/html',svg:'image/svg+xml',png:'image/png',ico:'image/x-icon',wasm:'application/wasm',webmanifest:'application/manifest+json',txt:'text/plain'};
// Zustand der Seite in einem Schritt
const blick=p=>p.evaluate(()=>{const B=globalThis.__brett,vis=e=>e&&(e.offsetParent||getComputedStyle(e).position=='fixed')&&getComputedStyle(e).visibility!='hidden';
 const r=e=>{if(!vis(e))return null;const q=e.getBoundingClientRect();return{x:Math.round(q.x),y:Math.round(q.y),r:Math.round(q.right),u:Math.round(q.bottom),w:Math.round(q.width),h:Math.round(q.height),t:(e.textContent||e.ariaLabel||'').trim().slice(0,30)}};
 const $=s=>document.querySelector(s),acts=$('#acts'),ar=acts&&r(acts),talk=$('#talk'),lp=talk&&talk.querySelector('p'),lh=lp?parseFloat(getComputedStyle(lp).lineHeight)||22:22;
 const kn=[...document.querySelectorAll('#zgl button,#acts button')].map(e=>({e,q:r(e)})).filter(x=>x.q&&x.q.w>0);
 const schnitt=kn.filter(({e,q})=>q.x<-1||q.r>innerWidth+1||q.u>innerHeight+1||q.y<-1||(e.closest('#acts')&&ar&&getComputedStyle(acts).overflowX!='visible'&&(q.x<ar.x-1||q.r>ar.r+1))).map(x=>x.q.t+' '+x.q.x+'–'+x.q.r);
 const ueber=[];for(let i=0;i<kn.length;i++)for(let j=i+1;j<kn.length;j++){const a=kn[i].q,c=kn[j].q;if(Math.min(a.r,c.r)-Math.max(a.x,c.x)>0&&Math.min(a.u,c.u)-Math.max(a.y,c.y)>0)ueber.push(a.t+' ∩ '+c.t)}
 const hk=r($('#acts button.hk'))||r($('#zgl [data-zg=s]:not([hidden])')),zgl=r($('#zgl')),brett=r($('#board'));
 return{can:!!(B&&B.can&&B.game.turn()==B.can),fen:B?.game.fen(),side:B?.side,talkT:talk?.textContent.length||0,talkH:talk?.clientHeight||0,lh,
  ton:r($('#zgl [data-zg=ton]')),t:r($('#zgl [data-zg=t]')),f:r($('#zgl [data-zg=f]')),m:r($('#zgl [data-zg=m]')),hk,zgl,brett,schnitt,ueber,
  klein:kn.filter(({e,q})=>q.h<(e.classList.contains('hk')?60:48)||q.w<44).map(x=>x.q.t+' '+x.q.w+'×'+x.q.h),
  acts:kn.filter(x=>x.e.closest('#acts')).map(x=>x.q.t),p:kn.filter(x=>x.e.matches('#acts button.p')).map(x=>x.q.t),innen:innerHeight}},).catch(e=>({err:e.message}));
// weg = Züge, die der Coach zurücknehmen ließ (sonst zöge die Probe sie wieder). Ohne London-Zug: ein Zug, der nichts einstellt (kein
// Schlagen durch eine billigere Figur, nichts Ungedecktes), Leichtfiguren zuerst
async function zieh(p,v,weg){const z=await p.evaluate(([L,W])=>{const g=globalThis.__brett.game,C=g.constructor,u=m=>m.from+m.to,ms=g.moves({verbose:true}).filter(m=>!W.includes(u(m)));
  const V={p:1,n:3,b:3,r:5,q:9,k:99},heil=m=>{const h=new C(g.fen());h.move(m);return!h.moves({verbose:true}).some(c=>{if(!c.captured)return false;if(V[c.captured]>V[c.piece])return true;
   const h2=new C(h.fen());h2.move(c);return!h2.moves({verbose:true}).some(x=>x.to==c.to)})};
  const L2=L.map(z=>ms.find(m=>u(m)==z)).filter(Boolean),rang=m=>({n:0,b:0,p:1,q:2,r:3,k:4})[m.piece];
  return u(L2.find(heil)||ms.filter(heil).sort((a,b)=>rang(a)-rang(b))[0]||L2[0]||ms[0])},[LONDON,[...weg]]);
 const r=await p.locator('#board').boundingBox(),w=v.side!='b',tap=async sq=>{let x=sq.charCodeAt(0)-97,y=8-+sq[1];if(!w){x=7-x;y=7-y}await p.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)};
 await tap(z.slice(0,2));await p.waitForTimeout(200);await tap(z.slice(2,4));return z}
async function lauf(W,schema,ton){const ctx=await b.newContext({viewport:W,colorScheme:schema,serviceWorkers:'block'});let clips=0;
 if(VORHER)await ctx.route(`http://127.0.0.1:${PORT}/**`,r=>{let f=decodeURIComponent(new URL(r.request().url()).pathname);if(f.endsWith('/'))f+='index.html';const d=DIR+f;
  if(/\/(audio|\.cache|_scratch)\/|plan\.bin|\.env/.test(f)||!existsSync(d))return r.fulfill({status:404,body:''});const x=readFileSync(d),e=f.split('.').pop();
  return r.fulfill({status:200,contentType:MIME[e]||'application/octet-stream',body:e=='js'&&f.endsWith('/board.js')?x.toString().replace('constructor(el){this.el=el;',"constructor(el){this.el=el;if(el&&el.id=='board')globalThis.__brett=this;"):x})});
 if(!ton)await ctx.route('**/audio/**',r=>r.abort());else ctx.on('response',r=>{if(/\/audio\//.test(r.url())&&r.ok())clips++});
 if(!VORHER)await ctx.route('**/board.js',async r=>{const a=await r.fetch(),t=await a.text();await r.fulfill({response:a,body:t.replace('constructor(el){this.el=el;',"constructor(el){this.el=el;if(el&&el.id=='board')globalThis.__brett=this;")})});
 // gleicher Zufall in jedem Lauf (Gegnerzüge), damit vorher und nachher dieselbe Partie sehen, soweit beide gleich viel Zufall ziehen
 await ctx.addInitScript(()=>{let a=12345;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}});
 const p=await ctx.newPage();p.on('pageerror',e=>{console.log('PAGEERR',e.message);fehler++});const tag=`${NAME}${EILE?'-eilig':''}${HAND=='l'?'-links':''}-${W.width}x${W.height}-${schema}-${ton?'ton':'stumm'}`;
 await p.goto(`http://127.0.0.1:${PORT}/`);await p.waitForTimeout(1500);
 await p.locator('[data-t=lessons]').first().click();await p.waitForTimeout(600);const cop=p.locator('[data-cop]').first();await cop.scrollIntoViewIfNeeded();await cop.click();
 for(let t=0;t<30&&!(await blick(p)).fen;t++)await p.waitForTimeout(300);
 let tipper=0;const log=[];
 if(HAND=='l'){await p.locator('#zgl [data-zg=f]').click();await p.waitForTimeout(400);await p.locator('dialog.sh[open] [data-hand=l]').click();await p.locator('dialog.sh[open] .x').click();await p.waitForTimeout(300)}
 if(ton){const an=await p.evaluate(()=>document.querySelector('#zgl [data-zg=ton]')?.ariaPressed);if(an!='true'){await p.locator('#zgl [data-zg=ton]').click();tipper++}}
 const fest={ton:new Set,t:new Set,f:new Set,m:new Set},hkS=new Set,schnitt=new Set,ueber=new Set,klein=new Set,deckt=new Set;let wenigZeilen=0,schritte=0,still=0,lastT=-1,zuege=0,skipT=-1,zt=0,zurueck=0,ende=false;const weg=new Set;
 const t0=Date.now();await p.screenshot({path:`/tmp/dl5/${tag}-start.png`});
 while(zuege<N&&Date.now()-t0<(ton?900:420)*1000){await p.waitForTimeout(300);const v=await blick(p);if(v.err)continue;schritte++;
  if(!VORHER){for(const k of Object.keys(fest))if(v[k]){const x=`${v[k].x},${v[k].y}`;if(fest[k].size&&!fest[k].has(x)&&k=='ton'){console.log(`  ${tag} Sprung nach Zug ${zuege}: ${x}, zgl ${JSON.stringify(v.zgl)}, hk ${JSON.stringify(v.hk)}, acts ${v.acts.join('|')}`);await p.screenshot({path:`/tmp/dl5/${tag}-sprung-${zuege}.png`})}fest[k].add(x)}if(v.hk&&!v.can)hkS.add(`${v.hk.r},${v.hk.u},${v.hk.h}`);
   v.schnitt.forEach(s=>schnitt.add(s));v.ueber.forEach(s=>ueber.add(s));v.klein.forEach(s=>klein.add(s));
   if(v.zgl&&v.brett&&v.zgl.y<v.brett.u-1)deckt.add(`Leiste über Brett ${v.zgl.y}<${v.brett.u}`);if(v.talkH<3*v.lh-2)wenigZeilen++}
  if(v.talkT!=lastT){lastT=v.talkT;still=0}else still++;
  if(v.acts.includes('Noch eine Runde')){ende=true;break}   // die Runde ist vorher zu Ende (Buch des Gegners erschöpft)
  if(v.can){zuege=+v.fen.split(' ')[5]-1;if(zuege>=N)break;   // gezählt werden die Züge, die stehen (nach „Zurücknehmen“ weniger)
   if(zuege==6||zuege==N-1)await p.screenshot({path:`/tmp/dl5/${tag}-z${zuege}-dran.png`});const z=await zieh(p,v,weg);tipper+=2;zt+=2;zuege++;log.push(z);still=0;
   await p.waitForTimeout(1200);if(zuege<=2||zuege%4==0)await p.screenshot({path:`/tmp/dl5/${tag}-z${zuege}-rede.png`});continue}
  // eilig: „Weiterspielen“/„Überspringen“ einmal je neuem Text im Verlauf
  if(EILE&&v.talkT!=skipT){const k=p.locator('#zgl [data-zg=s]:visible').first();if(await k.count()){skipT=v.talkT;await k.click().catch(()=>{});tipper++;log.push('»');continue}}
  // Wartet der Ablauf auf einen Knopf? Verlauf still und kein Zug erwartet: den Hauptknopf (.p: „Weiter“, „Zurück zur Stelle“, Wahl) nach
  // 2,4 s (mit Ton 4,2 s); einen anderen (außer Tipp, Beenden, Weiterspielen, Fragen der alten Zeile) erst nach 9 s, falls der Ablauf dort hängt
  const P=v.p.filter(t=>!NIE.test(t)&&!SPRUNG.test(t)),A=v.acts.filter(t=>!NIE.test(t)&&!SPRUNG.test(t)&&!/^(Warum\?|Andere Variante|Was wäre, wenn …)$/.test(t));
  const L=still>=(ton?14:8)&&P.length?P:still>=30?A:[];
  if(L.length){await p.locator('#acts button:visible').filter({hasText:new RegExp('^'+L[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).first().click().catch(()=>{});tipper++;log.push(`[${L[0]}]`);still=0;if(L[0]=='Zurücknehmen')zurueck++,weg.add(log.findLast(x=>/^[a-h]\d[a-h]\d$/.test(x)))}}
 await p.screenshot({path:`/tmp/dl5/${tag}-ende.png`});const sek=Math.round((Date.now()-t0)/1000);
 const bed=tipper-zt-zurueck;console.log(tag,`Züge ${zuege}/${N}${ende?' (Runde zu Ende)':''}, Tipper ${tipper} = Züge ${zt} + Zurücknehmen ${zurueck} + Bedienung ${bed}, ${sek} s${ton?`, Clips ${clips}`:''}:`,log.join(' '));
 ok(zuege>=N||ende&&zuege>=8,`${tag} ganze Runde gespielt (${zuege} Züge${ende?', Runde zu Ende':''})`);
 if(!VORHER){for(const [k,s] of Object.entries(fest))ok(s.size==1,`${tag} ${k} bleibt an einer Stelle: ${[...s].join(' ')}`);
  console.log(`  ${tag} Hauptknopf (rechts,unten,Höhe): ${[...hkS].join(' · ')}`);
  ok(!schnitt.size,`${tag} kein Knopf angeschnitten: ${[...schnitt].slice(0,6).join(' · ')}`);ok(!ueber.size,`${tag} keine Knöpfe übereinander: ${[...ueber].slice(0,6).join(' · ')}`);ok(!klein.size,`${tag} Knöpfe groß genug: ${[...klein].slice(0,6).join(' · ')}`);
  ok(!deckt.size,`${tag} Leiste deckt das Brett nicht: ${[...deckt].slice(0,3).join(' · ')}`);ok(!wenigZeilen,`${tag} Verlauf mindestens drei Zeilen (${wenigZeilen} von ${schritte} Schritten darunter)`);
  if(ton)ok(clips>0,`${tag} Clips gespielt (${clips})`)}
 await ctx.close();return{tag,tipper,zuege,zt,zurueck,bed}}
if(VORHER&&TON.includes('1'))throw new Error('vorher nur ohne Ton (TON=0)');
const R=[];for(const m of MASSE.split(',')){const [w,h]=m.split('x').map(Number);for(const s of SCHEMA.split(','))for(const t of TON.split(','))R.push(await lauf({width:w,height:h},s,t=='1'))}
await b.close();console.log(R.map(r=>`${r.tag}: ${r.zuege} Züge, Tipper ${r.tipper} (Züge ${r.zt}, Zurücknehmen ${r.zurueck}, Bedienung ${r.bed})`).join('\n'));console.log(fehler?`${fehler} Fehler`:'fertig');process.exit(fehler?1:0);
