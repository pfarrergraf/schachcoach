// KV.2 Browserprobe (nicht im Gate): Einstieg „Varianten abfragen“ und „Fallen vermeiden“ im Inhalt von e-london (Kursliste › Inhalt).
// Antwort-Runde: erster eigener Zug falsch (Widerlegung, dieselbe Stelle), dann richtig bis zum Ende, die Frage „Was machst du, wenn …?“ kommt; Karte .gst
// mit „Nächste“, „Zum Inhalt“, „Fertig“; „Als Nächstes“ nennt das Ziel, das „Nächste“ bringt. Nächste → Überspringen → Karte. Zum Inhalt → „Fallen vermeiden“ bis zum Ende. Danach zeigt die Kursliste e-london
// nicht als begonnen (stand.ku angelegt, bis 0). Brett und Übung über abgefangene Antworten von app.js und kurse-lauf.js (globalThis.__B, __U), wie goering-sicht.mjs.
// Server vorher: python3 -m http.server 9004 --bind 127.0.0.1. Aufruf: node tests/kv2-sicht.mjs (PORT, GROESSEN=390x800,412x790, SCHEMA=light,dark)
// Bilder nach /tmp/kv2-sicht/<B>x<H>-<schema>-<schritt>.png
import {mkdirSync,readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const W=fileURLToPath(new URL('../',import.meta.url));
const {Chess}=await import(W+'chess.js');const Ku=await import(W+'kurse.js');const Kv=await import(W+'kapitel/varianten.js');
const V=Kv.auspacken(JSON.parse(readFileSync(W+'kurse/varianten/e-london.json','utf8')));
const PORT=process.env.PORT||9004,URL0=`http://127.0.0.1:${PORT}/index.html`,OUT='/tmp/kv2-sicht';mkdirSync(OUT,{recursive:true});
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const br=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const GROESSEN=(process.env.GROESSEN||'390x800,412x790').split(',').map(g=>g.split('x').map(Number)),SCHEMA=(process.env.SCHEMA||'light,dark').split(',');
let fehler=0;const befund=[];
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
const richtig=(fen,leit)=>leit||V.N[Ku.epd(fen)]?.z?.[0]?.san||null;
// Fehler an einem Knoten des Baums: kein gesunder Zug, kein Leitzug, kein Köder; Bauernzug am Rand bevorzugt (g4, h4, a4)
const falsch=(fen,leit)=>{const e=Ku.epd(fen),k=V.N[e],gut=new Set([...(k?.g||[]),leit]),L=new Chess(fen).moves().filter(m=>!gut.has(m)&&!V.fallen.some(f=>f.e==e&&f.o.zug==m));
 return['g4','h4','a4'].find(m=>L.includes(m))||L[0]};
const lage=p=>p.evaluate(()=>{const b=globalThis.__B,ks=[...document.querySelectorAll('#acts button')].filter(e=>e.offsetParent).map(e=>e.textContent);
 const u=globalThis.__U,f=b?.game.fen();return{zug:!!(b?.can&&u&&!u.ende&&b.game.turn()=='w'&&f==u.fen),fen:f,leit:u&&f?u.leit.get(globalThis.__epd(f))||null:null,ks,gst:!!document.querySelector('#talk .gst')}});
async function warte(p,was,ms=45000){const t=Date.now();while(Date.now()-t<ms){const l=await lage(p);
  if(was.includes('zug')&&l.zug)return['zug',l];if(was.includes('karte')&&l.gst&&l.ks.includes('Nächste'))return['karte',l];
  await p.waitForTimeout(250)}return[null,await lage(p)]}
for(const[w,h]of GROESSEN)for(const cs of SCHEMA){const tag=`${w}x${h}-${cs}`;
 const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:cs,serviceWorkers:'block'});
 await ctx.route('**/app.js',async r=>{const res=await r.fetch();const t=(await res.text()).replace("B=new Board($('#board'))","B=globalThis.__B=new Board($('#board'))");await r.fulfill({response:res,body:t})});
 await ctx.route('**/kurse-lauf.js',async r=>{const res=await r.fetch();const t=(await res.text()).replace('hush();talk.replaceChildren();ctx.wert?.(null);B.can=null;B.set(U.fen','globalThis.__U=U;globalThis.__epd=Ku.epd;hush();talk.replaceChildren();ctx.wert?.(null);B.can=null;B.set(U.fen');await r.fulfill({response:res,body:t})});
 const p=await ctx.newPage();p.on('pageerror',e=>{fehler++;befund.push(`${tag}: pageerror ${e.message}`);console.log('PAGEERR',tag,e.message)});
 p.on('console',m=>{if(m.type()=='error'&&!/favicon|404/.test(m.text()))console.log('CONSOLE',tag,m.text().slice(0,160))});
 const pruef=(ok,was)=>{if(!ok){fehler++;befund.push(`${tag}: ${was}`);console.log('FEHL',tag,was)}};
 const bild=async n=>{await p.screenshot({path:`${OUT}/${tag}-${n}.png`});const m=await mess(p);const ok=m.brett&&(m.blase||m.gst?.top)&&m.quer&&!m.klein.length&&!m.knoepfe.some(k=>k[0]=='!')&&(!m.gst||(m.gst.l>=0&&m.gst.r<=m.gst.w&&m.gst.inner));
  pruef(ok,`${n} passt nicht ${JSON.stringify(m)}`);console.log(ok?'ok  ':'FEHL',`${tag}-${n}`,JSON.stringify(m));return m};
 const inhaltAuf=async()=>{await p.locator('dialog.sh').waitFor({timeout:15000});await p.waitForTimeout(500);
  const I=await p.evaluate(()=>{const d=document.querySelector('dialog.sh'),b=[...d.querySelectorAll('[data-kvv]')];return{sec:[...d.querySelectorAll('.sec')].map(e=>e.textContent),
   kv:b.map(x=>x.querySelector('b').textContent),klein:b.filter(x=>x.getBoundingClientRect().height<44-.5).length,quer:d.scrollWidth<=d.clientWidth+1}});
  pruef(I.sec.includes('Abfragen')&&I.kv.join()=='Varianten abfragen,Fallen vermeiden'&&!I.klein&&I.quer,'Inhalt: '+JSON.stringify(I));return I};
 // eine Runde bis zur Karte; fehl: erster eigener Zug falsch
 const runde=async(n,{fehl=false,ueberspringen=false}={})=>{let erst=true,zuege=0;
  for(let i=0;i<40;i++){const[art,l]=await warte(p,['zug','karte']);
   if(!art){pruef(false,`${n}: hängt (${JSON.stringify(l.ks)})`);await bild(n+'-haengt');return null}
   if(art=='karte'){await bild(n+'-karte');return{zuege}}
   if(erst){await bild(n+'-start');const t=await texte(p);pruef(t.includes(Kv.SATZ.los)||t.includes(Kv.SATZ.vor),`${n}: Anfangssatz fehlt`)}
   if(ueberspringen){await p.getByRole('button',{name:Kv.SATZ.ueberspringen,exact:true}).click();await p.waitForTimeout(800);ueberspringen=false;erst=false;continue}
   const fen=l.fen;
   if(fehl&&erst){const f=falsch(fen,l.leit);console.log(tag,n,'Fehlzug',f,'in',fen);await zieh(p,fen,f);await p.waitForTimeout(2500);await bild(n+'-fehler');
    const[a2,l2]=await warte(p,['zug'],40000);pruef(a2=='zug'&&l2.fen==fen,`${n}: nach Fehler nicht dieselbe Stellung (${l2.fen})`);
    pruef(new RegExp(Kv.SATZ.nochmal.slice(0,20)).test(await texte(p)),`${n}: „noch einmal“ fehlt`);erst=false;continue}
   erst=false;const s=richtig(fen,l.leit);if(!s){pruef(false,`${n}: kein richtiger Zug in ${fen}`);return null}
   await zieh(p,fen,s);zuege++;await p.waitForTimeout(500);if(zuege==2)await bild(n+'-mitte')}
  pruef(false,`${n}: zu viele Schritte`);return null};
 await p.goto(URL0);await p.waitForTimeout(800);await p.evaluate(()=>document.querySelector('nav button[data-t=lessons]')?.click());await p.waitForTimeout(500);
 await p.locator('[data-g="#kurse"]').click();await p.locator('[data-kinh="e-london"]').waitFor({timeout:15000});
 await p.locator('[data-kinh="e-london"]').click();await inhaltAuf();
 await p.evaluate(()=>{const d=document.querySelector('dialog.sh [data-kvv]');d.scrollIntoView({block:'center'})});await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/${tag}-inhalt.png`});
 // Varianten abfragen: Fehler zuerst, dann richtig; die Frage kommt vor dem Zug von Schwarz
 await p.locator('dialog.sh [data-kvv="antwort"]').click();const r1=await runde('antwort',{fehl:true});
 const t1=await texte(p),nur=x=>x.replace(/[^\p{L}]/gu,'');pruef(V.antworten.some(a=>nur(t1).includes(nur(a.a.frage))),'Frage „Was machst du, wenn …?“ fehlt: '+t1.slice(0,200));
 pruef(/Antworten: \d+ sitzen/.test(t1),'Karte ohne Antworten-Zeile');
 const ks=(await lage(p)).ks;pruef(ks.join()=='Nächste,Zum Inhalt,Fertig','Knöpfe nach der Runde: '+ks);
 // „Als Nächstes“ auf der Karte = Ziel der Runde, die „Nächste“ bringt
 const naechste=async n=>{const t=await p.evaluate(()=>[...document.querySelectorAll('#talk .gst p')][0]?.textContent||'');await p.getByRole('button',{name:'Nächste',exact:true}).click();
  await warte(p,['zug']);const id=await p.evaluate(()=>globalThis.__U?.ziel),z=V.ziel(id);pruef(z&&t.includes(z.art=='antwort'?z.a.frage:`„${z.falle.titel}“`),`${n}: Karte „${t}“, gekommen ${id}`)};
 // Nächste → Überspringen → Karte
 await naechste('antwort');await runde('ueber',{ueberspringen:true});
 // Zum Inhalt → Fallen vermeiden
 await p.getByRole('button',{name:'Zum Inhalt',exact:true}).click();await inhaltAuf();await p.locator('dialog.sh [data-kvv="falle"]').click();
 const U2=await runde('falle');const t2=await texte(p);pruef(/Fallen: \d+ von \d+ sitzen/.test(t2),'Fallen-Karte fehlt');
 await naechste('falle');await runde('falle2',{ueberspringen:true});
 // Lernstand: Abfrage gebucht, Kurs trotzdem nicht begonnen (Kursliste)
 const st=await p.evaluate(async()=>{const m=await import('./lernen.js');return JSON.parse(localStorage.getItem(m.KEY))?.ku?.['e-london']||null});
 console.log(tag,'stand.ku[e-london]',JSON.stringify(st)?.slice(0,200));
 await p.getByRole('button',{name:'Fertig',exact:true}).click();await p.waitForTimeout(800);
 await p.evaluate(()=>document.querySelector('nav button[data-t=lessons]')?.click());await p.waitForTimeout(500);
 if(!(await p.locator('[data-kurs="e-london"]').count())){await p.locator('[data-g="#kurse"]').click()}await p.locator('[data-kurs="e-london"]').waitFor({timeout:15000});await p.waitForTimeout(300);
 const kt=await p.locator('[data-kurs="e-london"]').textContent();await p.screenshot({path:`${OUT}/${tag}-liste.png`});
 pruef(st?.v&&st.bis==0,'Abfrage nicht gebucht: '+JSON.stringify(st)?.slice(0,120));pruef(!/Bis Schritt/.test(kt),'Karte zeigt begonnen: '+kt);
 await ctx.close()}
await br.close();if(befund.length)console.log(befund.join('\n'));console.log(fehler?`FEHLER ${fehler}`:'alles in Ordnung');process.exit(fehler?1:0);
