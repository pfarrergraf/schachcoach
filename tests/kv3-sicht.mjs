// KV.3 Browserprobe (nicht im Gate): Göring im selben Einstieg wie London – im Inhalt von e-goering „Varianten abfragen“ (Äste) und „Fallen vermeiden“ (Fallen).
// Äste-Runde: erster eigener Zug falsch (dieselbe Stelle), dann richtig bis zum Ende, „Welches Muster?“ wird richtig beantwortet; Karte .gst mit „Nächste“, „Zum Inhalt“, „Fertig“;
// „Als Nächstes“ nennt das Ziel, das „Nächste“ bringt (Ast bzw. Falle). Nächste → Überspringen → Karte. Zum Inhalt → „Fallen vermeiden“ bis zum Ende, Nächste ist wieder eine Falle.
// Danach: stand.kap.goering gebucht, die Kursliste zeigt e-goering nicht als begonnen. Brett und Übung über abgefangene Antworten (globalThis.__B, __U), wie kv2-sicht.mjs.
// Server vorher: python3 -m http.server 9004 --bind 127.0.0.1. Aufruf: node tests/kv3-sicht.mjs (PORT, GROESSEN=390x800,412x790, SCHEMA=light,dark)
// Bilder nach /tmp/kv3-sicht/<B>x<H>-<schema>-<schritt>.png
import {mkdirSync,readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const W=fileURLToPath(new URL('../',import.meta.url));
const {Chess}=await import(W+'chess.js');const Ku=await import(W+'kurse.js');const S=await import(W+'kapitel/goering-stand.js');
const lies=n=>JSON.parse(readFileSync(W+n,'utf8'));const G=S.baue(S.auspacken(lies('kapitel/goering-plan.json')),lies('kurse/e-goering.json'));
const PORT=process.env.PORT||9004,URL0=`http://127.0.0.1:${PORT}/index.html`,OUT='/tmp/kv3-sicht';mkdirSync(OUT,{recursive:true});
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const br=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const GROESSEN=(process.env.GROESSEN||'390x800,412x790').split(',').map(g=>g.split('x').map(Number)),SCHEMA=(process.env.SCHEMA||'light,dark').split(',');
let fehler=0;const befund=[];const MT=Object.values(S.MUSTER);
const mess=p=>p.evaluate(()=>{const v=e=>e&&e.offsetParent!==null&&!e.hidden,bd=document.querySelector('#board').getBoundingClientRect(),T=document.querySelector('#talk');
 const last=[...T.children].filter(v).pop(),lr=last?.getBoundingClientRect(),tr=T.getBoundingClientRect(),g=T.querySelector('.gst');
 return{brett:bd.top>=-1&&bd.bottom<=innerHeight+1&&bd.left>=-1&&bd.right<=innerWidth+1,blase:!last||(lr.bottom<=Math.min(innerHeight,tr.bottom)+9&&lr.top>=Math.max(0,tr.top)-1),
  knoepfe:[...document.querySelectorAll('#acts button')].filter(v).map(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0&&r.right<=innerWidth+1&&r.left>=-1?b.textContent:'!'+b.textContent}),
  klein:[...document.querySelectorAll('#acts button')].filter(v).filter(b=>b.getBoundingClientRect().height<44-.5).map(b=>b.textContent),
  quer:document.documentElement.scrollWidth<=innerWidth+1,gst:g?(r=>({l:Math.round(r.left),r:Math.round(r.right),w:innerWidth,inner:g.scrollWidth<=g.clientWidth+1,top:r.top<tr.bottom-60}))(g.getBoundingClientRect()):null,
  zeile:document.querySelector('#line')?.textContent||'',letzt:last?.textContent.slice(0,110)||''}});
const texte=p=>p.evaluate(()=>document.querySelector('#talk').textContent);
const feld=async(p,sq)=>{const r=await p.locator('#board').boundingBox(),f=sq.charCodeAt(0)-97,z=+sq[1]-1,s=Math.min(r.width,r.height)/8;return[r.x+(f+.5)*s,r.y+(7-z+.5)*s]};
const zieh=async(p,fen,s)=>{const m=new Chess(fen).move(s);for(const q of[m.from,m.to]){const[x,y]=await feld(p,q);await p.mouse.click(x,y);await p.waitForTimeout(200)}
 if(m.promotion){await p.waitForTimeout(300);await p.getByRole('button',{name:/Dame/}).click().catch(()=>{})}return m};
const richtig=(fen,leit)=>leit||G.N[Ku.epd(fen)]?.z?.[0]?.san||null;
// Fehler: kein Baumzug, kein gesunder Zug, kein Köder einer Falle; Bauernzug am Rand bevorzugt
const falsch=(fen,leit)=>{const e=Ku.epd(fen),k=G.N[e],gut=new Set([...(k?.gesund||[]),...(k?.z||[])].map(g=>g.san).concat(leit||[])),L=new Chess(fen).moves().filter(m=>!gut.has(m)&&!G.fallen.some(f=>f.e==e&&f.o.zug==m));
 return['a4','h4','g4','a3','h3'].find(m=>L.includes(m))||L[0]};
const lage=p=>p.evaluate(()=>{const b=globalThis.__B,ks=[...document.querySelectorAll('#acts button')].filter(e=>e.offsetParent).map(e=>e.textContent);
 const u=globalThis.__U,f=b?.game.fen();return{zug:!!(b?.can&&u&&!u.ende&&b.game.turn()=='w'&&f==u.fen),fen:f,leit:u&&f?u.leit.get(globalThis.__epd(f))||null:null,ks,gst:!!document.querySelector('#talk .gst')}});
async function warte(p,was,ms=45000){const t=Date.now();while(Date.now()-t<ms){const l=await lage(p);
  if(was.includes('muster')&&l.ks.includes(MT[0]))return['muster',l];if(was.includes('zug')&&l.zug)return['zug',l];if(was.includes('karte')&&l.gst&&l.ks.includes('Fertig')&&l.ks.includes('Zum Inhalt'))return['karte',l];
  await p.waitForTimeout(250)}return[null,await lage(p)]}
for(const[w,h]of GROESSEN)for(const cs of SCHEMA){const tag=`${w}x${h}-${cs}`;
 const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:cs,serviceWorkers:'block'});
 await ctx.route('**/app.js',async r=>{const res=await r.fetch();const t=(await res.text()).replace("B=new Board($('#board'))","B=globalThis.__B=new Board($('#board'))");await r.fulfill({response:res,body:t})});
 await ctx.route('**/kurse-lauf.js',async r=>{const res=await r.fetch();const t=(await res.text()).replace('hush();talk.replaceChildren();ctx.wert?.(null);B.can=null;B.set(U.fen','globalThis.__U=U;globalThis.__epd=Ku.epd;hush();talk.replaceChildren();ctx.wert?.(null);B.can=null;B.set(U.fen');await r.fulfill({response:res,body:t})});
 const p=await ctx.newPage();p.on('pageerror',e=>{fehler++;befund.push(`${tag}: pageerror ${e.message}`);console.log('PAGEERR',tag,e.message)});
 p.on('console',m=>{if(m.type()=='error'&&!/favicon|404/.test(m.text()))console.log('CONSOLE',tag,m.text().slice(0,160))});
 const pruef=(ok,was)=>{if(!ok){fehler++;befund.push(`${tag}: ${was}`);console.log('FEHL',tag,was)}};
 const bild=async(n,{muster=false}={})=>{await p.screenshot({path:`${OUT}/${tag}-${n}.png`});const m=await mess(p);const ok=m.brett&&(m.blase||m.gst?.top||muster&&m.zeile.startsWith(S.SATZ.welches))&&m.quer&&!m.knoepfe.some(k=>k[0]=='!')&&(muster||!m.klein.length)&&(!m.gst||(m.gst.l>=0&&m.gst.r<=m.gst.w&&m.gst.inner));
  pruef(ok,`${n} passt nicht ${JSON.stringify(m)}`);console.log(ok?'ok  ':'FEHL',`${tag}-${n}`,JSON.stringify(m));return m};
 const inhaltAuf=async()=>{await p.locator('dialog.sh').waitFor({timeout:15000});await p.waitForTimeout(500);
  const I=await p.evaluate(()=>{const d=document.querySelector('dialog.sh'),b=[...d.querySelectorAll('[data-kvv]')];return{sec:[...d.querySelectorAll('.sec')].map(e=>e.textContent),
   kv:b.map(x=>x.querySelector('b').textContent),klein:b.filter(x=>x.getBoundingClientRect().height<44-.5).length,quer:d.scrollWidth<=d.clientWidth+1}});
  pruef(I.sec.includes('Abfragen')&&I.kv.join()=='Varianten abfragen,Fallen vermeiden'&&!I.klein&&I.quer,'Inhalt: '+JSON.stringify(I));return I};
 // eine Runde bis zur Karte; fehl: erster eigener Zug falsch; Muster-Frage: richtig antworten
 const runde=async(n,{fehl=false,ueberspringen=false}={})=>{let erst=true,zuege=0,muster=false;
  for(let i=0;i<60;i++){const[art,l]=await warte(p,['muster','zug','karte']);
   if(!art){pruef(false,`${n}: hängt (${JSON.stringify(l.ks)})`);await bild(n+'-haengt');return null}
   if(art=='karte'){await bild(n+'-karte');return{zuege,muster}}
   if(art=='muster'){muster=true;await bild(n+'-muster',{muster:true});const k=S.muster(richtig(l.fen,l.leit));await p.getByRole('button',{name:S.MUSTER[k],exact:true}).click();await p.waitForTimeout(600);continue}
   if(erst){await bild(n+'-start');const t=await texte(p);pruef(t.includes(S.SATZ.los),`${n}: Anfangssatz fehlt`)}
   if(ueberspringen){await p.getByRole('button',{name:S.SATZ.ueberspringen,exact:true}).click();await p.waitForTimeout(800);ueberspringen=false;erst=false;continue}
   const fen=l.fen;
   if(fehl&&erst){const f=falsch(fen,l.leit);console.log(tag,n,'Fehlzug',f,'in',fen);await zieh(p,fen,f);await p.waitForTimeout(2500);await bild(n+'-fehler');
    const[a2,l2]=await warte(p,['zug'],40000);pruef(a2=='zug'&&l2.fen==fen,`${n}: nach Fehler nicht dieselbe Stellung (${l2.fen})`);
    pruef(new RegExp(S.SATZ.nochmal.slice(0,20)).test(await texte(p)),`${n}: „noch einmal“ fehlt`);erst=false;continue}
   erst=false;const s=richtig(fen,l.leit);if(!s){pruef(false,`${n}: kein richtiger Zug in ${fen}`);return null}
   await zieh(p,fen,s);zuege++;await p.waitForTimeout(500);if(zuege==2)await bild(n+'-mitte',{muster:(await lage(p)).ks.includes(MT[0])})}
  pruef(false,`${n}: zu viele Schritte`);return null};
 await p.goto(URL0);await p.waitForTimeout(800);await p.evaluate(()=>document.querySelector('nav button[data-t=lessons]')?.click());await p.waitForTimeout(500);
 await p.locator('[data-g="#kurse"]').click();await p.locator('[data-kinh="e-goering"]').waitFor({timeout:15000});
 await p.locator('[data-kinh="e-goering"]').click();await inhaltAuf();
 await p.evaluate(()=>{const d=document.querySelector('dialog.sh [data-kvv]');d.scrollIntoView({block:'center'})});await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/${tag}-inhalt.png`});
 const naechste=async(n,art)=>{const t=await p.evaluate(()=>[...document.querySelectorAll('#talk .gst p')][0]?.textContent||'');await p.getByRole('button',{name:'Nächste',exact:true}).click();
  await warte(p,['zug','muster']);const z=G.ziel(await p.evaluate(()=>globalThis.__U?.ziel));
  pruef(z&&z.art==art&&t.includes(z.art=='ast'?S.folge(z.s+' '+z.san):`„${z.falle.titel}“`),`${n}: Karte „${t}“, gekommen ${z?.id}`)};
 // Varianten abfragen (Äste): Fehler zuerst, dann richtig
 await p.locator('dialog.sh [data-kvv="antwort"]').click();await runde('ast',{fehl:true});
 const t1=await texte(p);pruef(/Äste: \d+ sitzen/.test(t1),'Karte ohne Äste-Zeile');pruef(/Als Nächstes: der Ast/.test(t1),'Karte nennt keinen Ast: '+t1.slice(-300));
 const ks=(await lage(p)).ks;pruef(ks.join()=='Nächste,Zum Inhalt,Fertig','Knöpfe nach der Runde: '+ks);
 await naechste('ast','ast');await runde('ueber',{ueberspringen:true});
 // Zum Inhalt → Fallen vermeiden
 await p.getByRole('button',{name:'Zum Inhalt',exact:true}).click();await inhaltAuf();await p.locator('dialog.sh [data-kvv="falle"]').click();
 await warte(p,['zug','muster']);pruef(G.ziel(await p.evaluate(()=>globalThis.__U?.ziel))?.art=='falle','Fallen vermeiden bringt keine Falle');
 await runde('falle');const t2=await texte(p);pruef(/Als Nächstes: die Falle/.test(t2),'Fallen-Karte nennt keine Falle');
 await naechste('falle','falle');await runde('falle2',{ueberspringen:true});
 const st=await p.evaluate(async()=>{const m=await import('./lernen.js');const s=JSON.parse(localStorage.getItem(m.KEY));return{kap:s?.kap?.goering||null,ku:s?.ku?.['e-goering']||null}});
 console.log(tag,'stand.kap.goering',JSON.stringify(st.kap)?.slice(0,200),'ku',JSON.stringify(st.ku));
 pruef(st.kap&&Object.keys(st.kap.a||{}).length+Object.keys(st.kap.f||{}).length>0,'Abfrage nicht gebucht');
 await p.getByRole('button',{name:'Fertig',exact:true}).click();await p.waitForTimeout(800);
 await p.evaluate(()=>document.querySelector('nav button[data-t=lessons]')?.click());await p.waitForTimeout(500);
 if(!(await p.locator('[data-kurs="e-goering"]').count())){await p.locator('[data-g="#kurse"]').click()}await p.locator('[data-kurs="e-goering"]').waitFor({timeout:15000});await p.waitForTimeout(300);
 const kt=await p.locator('[data-kurs="e-goering"]').textContent();await p.screenshot({path:`${OUT}/${tag}-liste.png`});pruef(!/Bis Schritt/.test(kt),'Karte zeigt begonnen: '+kt);
 await ctx.close()}
await br.close();if(befund.length)console.log(befund.join('\n'));console.log(fehler?`FEHLER ${fehler}`:'alles in Ordnung');process.exit(fehler?1:0);
