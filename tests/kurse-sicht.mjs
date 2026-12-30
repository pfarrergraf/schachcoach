// KU.2/KU.5 Browserprüfung (nicht im Gate): beide Probekurse über den festen Link, je Breite und Farbschema ein frischer Besuch
// (#kurs=<id>&zug=1 → Film; bei Musterkursen nach dem Film „Geht das hier?“ mit Ja/Nein, Erklärung und „Weiter“; mit Statistik-Schritt dessen Tafel; mit Vertiefung die Frage davor), dann bei offener App ein neuer Link an die erste Frage (hashchange → Frage), dazu der erste bekannte
// Fehler aus w (Grund und Widerlegung), dann an der Frage „Selbst spielen“ (ein Zug, Gegenzug) und „Zurück zum Film“. Misst: Brett ganz im Bild und gleich breit (vor, in und nach der Frage, KU.9a), letzte Blase sichtbar, Knöpfe sichtbar, kein waagrechtes Scrollen.
// Server vorher: python3 -m http.server 8990 --bind 127.0.0.1. Aufruf: node tests/kurse-sicht.mjs (PW, CHROME, PORT; Bilder nach /tmp/kurse-sicht)
import {mkdirSync,readFileSync} from 'node:fs';import * as Ku from '../kurse.js';import {Chess} from '../chess.js';
const OUT='/tmp/kurse-sicht',PORT=process.env.PORT||8990,URL0=`http://127.0.0.1:${PORT}/`;mkdirSync(OUT,{recursive:true});
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const br=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const GROESSEN=[[390,800],[412,790],[1280,800]],SCHEMA=(process.env.SCHEMA||'light,dark').split(','),KURSE=(process.env.KURSE||'probe-n,probe-e').split(',');let fehler=0;
const mess=p=>p.evaluate(()=>{const v=e=>e&&e.offsetParent!==null&&!e.hidden,bd=document.querySelector('#board').getBoundingClientRect(),T=document.querySelector('#talk');
 const last=[...T.children].filter(v).pop(),lr=last?.getBoundingClientRect(),tr=T.getBoundingClientRect();
 return{brett:bd.top>=-1&&bd.bottom<=innerHeight+1&&bd.left>=-1&&bd.right<=innerWidth+1,blase:!last||(lr.bottom<=Math.min(innerHeight,tr.bottom)+9&&lr.top>=Math.max(0,tr.top)-1),
  knoepfe:[...document.querySelectorAll('#acts button')].filter(v).map(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0?b.textContent:'!'+b.textContent}),
  quer:document.documentElement.scrollWidth<=innerWidth+1,tafel:(t=>!t||(t.getBoundingClientRect().bottom<=Math.min(innerHeight,tr.bottom)+1&&t.getBoundingClientRect().top>=Math.max(0,tr.top)-1&&[...t.querySelectorAll('.z>span')].every(s=>s.scrollWidth<=s.clientWidth+1)))(T.querySelector('.tafel')),bw:Math.round(bd.width),leiste:(w=>w.hidden?'aus':w.classList.contains('leer')?(w.getAttribute('aria-label')=='Bewertung ausgeblendet'?'leer':'leer:'+w.getAttribute('aria-label')):'wert')(document.querySelector('#wert')),titel:document.querySelector('#title').textContent,titelGanz:(t=>t.scrollHeight<=t.clientHeight+1&&t.scrollWidth<=t.clientWidth+1)(document.querySelector('#title')),letzt:last?.textContent.slice(0,90)||'',hash:location.hash}});
const feld=async(p,sq,seite)=>{const r=await p.locator('#board').boundingBox(),f=sq.charCodeAt(0)-97,z=+sq[1]-1,s=Math.min(r.width,r.height)/8,x=seite=='w'?f:7-f,y=seite=='w'?7-z:z;return[r.x+(x+.5)*s,r.y+(y+.5)*s]};
const zieh=async(p,a,b,seite)=>{for(const q of[a,b]){const[x,y]=await feld(p,q,seite);await p.mouse.click(x,y);await p.waitForTimeout(250)}};
// KU.3: Liste „Meisterkurse“ (Eröffnungen › Sammlung): Gruppen sichtbar, kein waagrechtes Scrollen, ein Kurs startet aus der Liste
if(!process.env.OHNE_LISTE)for(const[w,h]of GROESSEN)for(const cs of SCHEMA){const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:cs}),p=await ctx.newPage(),tag=`liste-${w}x${h}-${cs}`;
 p.on('pageerror',e=>{fehler++;console.log('PAGEERR',tag,e.message)});await p.goto(URL0);await p.waitForTimeout(1500);await p.locator('nav button[data-t="lessons"]').click();
 await p.locator('[data-g="#kurse"]').click();await p.locator('#page .sec',{hasText:'Endspiele'}).waitFor({timeout:15000});await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/${tag}.png`});
 const m=await p.evaluate(()=>({gruppen:[...document.querySelectorAll('#page .sec')].map(e=>e.textContent),zeilen:document.querySelectorAll('#page [data-kurs],#page [data-ken]').length,quer:document.documentElement.scrollWidth<=innerWidth+1}));
 const ok=m.quer&&m.zeilen>0;if(!ok)fehler++;console.log(ok?'ok  ':'FEHL',tag,JSON.stringify(m));
 const k=p.locator('#page [data-kurs]').first();if(await k.count()){await k.click();await p.getByRole('button',{name:'Pause',exact:true}).waitFor({timeout:15000});await p.waitForTimeout(1500);await p.screenshot({path:`${OUT}/${tag}-start.png`})}
 await ctx.close()}
for(const id of KURSE){const K=JSON.parse(readFileSync(new URL(`../kurse/${id}.json`,import.meta.url))),q1=Ku.bilder(K).find(b=>b.frage);
 for(const[w,h]of GROESSEN)for(const cs of SCHEMA){const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:cs}),p=await ctx.newPage(),tag=`${id}-${w}x${h}-${cs}`;
  p.on('pageerror',e=>{fehler++;console.log('PAGEERR',tag,e.message)});p.on('console',m=>{if(m.type()=='error'&&!/favicon|404/.test(m.text()))console.log('CONSOLE',tag,m.text().slice(0,160))});
  const BW={},bild=async n=>{await p.screenshot({path:`${OUT}/${tag}-${n}.png`});const m=await mess(p);BW[n]=m.bw;const ok=m.brett&&m.blase&&m.quer&&m.tafel&&m.titelGanz&&!m.leiste.startsWith('leer:')&&!m.knoepfe.some(k=>k[0]=='!');if(!ok)fehler++;
   console.log(ok?'ok  ':'FEHL',`${tag}-${n}`,JSON.stringify(m))};
  await p.goto(URL0+Ku.link(K,1));await p.waitForTimeout(3200);await bild('film');
  // KU.3: in der Pause der Knopf „Link zu dieser Stelle“ (fünf kleine Knöpfe, alle im Bild)
  await p.locator('#acts').getByRole('button',{name:'Pause',exact:true}).click();await p.getByRole('button',{name:'Link zu dieser Stelle',exact:true}).waitFor({timeout:5000});await bild('pause');
  await p.getByRole('button',{name:'Weiter',exact:true}).click();
  // KU.7b: Statistik-Schritt mit Tafel (Probedaten, sieben Stufen): ganz im Gesprächsfeld, ohne Scrollen, kein Zug abgeschnitten
  const st=Ku.bilder(K).find(b=>b.stat);if(st){await p.evaluate(h=>location.hash=h,Ku.link(K,st.nr));await p.locator('#talk .tafel').waitFor({timeout:15000});await p.waitForTimeout(600);await bild('tafel');
   // ku-sicht1: Kopf nennt die Seite des Lernenden; Antippen einer Zeile (in der Pause) zeigt deren sichtbare Züge als Pfeile, wenn das Brett die Tafelstellung zeigt
   const kopf=await p.locator('#talk .tafel .gr span+span').first().textContent(),soll='Punkte für '+(K.seite=='b'?'Schwarz':'Weiß');
   if(!kopf.includes(soll)){fehler++;console.log('FEHL',`${tag} Tafelkopf`,JSON.stringify({kopf,soll}))}else console.log('ok  ',`${tag} Tafelkopf`,kopf.trim());
   await p.locator('#acts').getByRole('button',{name:'Pause',exact:true}).click();const z=p.locator('#talk .tafel .z[role=button]').first();
   if(Ku.epd(st.fen)!=st.stat)console.log('ok  ',`${tag} Tafel gehört nicht zur Brettstellung, keine Pfeile`);
   else if(!await z.count()){fehler++;console.log('FEHL',`${tag} keine antippbare Tafelzeile`)}
   else{await z.click();await p.waitForTimeout(200);const r=await p.evaluate(()=>{const z=document.querySelector('#talk .tafel .z.an');return{pfeile:document.querySelectorAll('#board svg path').length,
     zuege:z?[...z.querySelectorAll('span[data-von]')].filter(s=>getComputedStyle(s).display!='none').length:0,gedrueckt:z?.getAttribute('aria-pressed')}});await p.screenshot({path:`${OUT}/${tag}-tafel-pfeile.png`});   // in der Pause (eine Knopfzeile mehr) nur die Pfeile messen
    if(!r.pfeile||r.pfeile!=r.zuege||r.gedrueckt!='true'){fehler++;console.log('FEHL',`${tag} Tafelpfeile`,JSON.stringify(r))}else console.log('ok  ',`${tag} Tafelpfeile`,r.pfeile)}
   await p.getByRole('button',{name:'Weiter',exact:true}).click()}
  // KU.7b: Frage vor der Vertiefung – Link auf den Schritt davor, der Film läuft im Fluss an die Frage (frischer Besuch, nichts gemerkt)
  const ti=Ku.bilder(K).findIndex(b=>b.tiefer);if(ti>0){await p.evaluate(h=>location.hash=h,Ku.link(K,Ku.bilder(K)[ti-1].nr));await p.getByRole('button',{name:'Ja, zeigen',exact:true}).waitFor({timeout:30000});await p.waitForTimeout(400);await bild('tiefer')}
  await p.evaluate(h=>location.hash=h,Ku.link(K,q1.nr));await p.getByRole('button',{name:'Lösung',exact:true}).waitFor({timeout:15000});await p.waitForTimeout(600);await bild('frage');
  // KU.5: bekannter Fehler (erster Eintrag in w) → Grund als Blase, Widerlegung wird vorgespielt, dann wieder die Frage
  const wz=Object.keys(q1.frage.w||{})[0];if(wz){const fz=new Chess(q1.fen).move(wz.replace(/[!?]+$/,'')),grund=q1.frage.w[wz][0];await zieh(p,fz.from,fz.to,K.seite);await p.waitForTimeout(2600);await bild('fehler');
   if(!(await p.locator('#talk').textContent()).includes(grund)){fehler++;console.log('FEHL',`${tag} Grund fehlt`,grund)}await p.waitForTimeout(3000);await bild('widerlegung');
   await p.getByRole('button',{name:'Lösung',exact:true}).waitFor({timeout:15000})}
  // Selbst spielen an der Frage: Lösungszug selbst ziehen, Gegner antwortet (baum oder Engine), dann zurück an dieselbe Frage
  const lz=new Chess(q1.fen).move(q1.frage.m.replace(/[!?]+$/,''));await p.getByRole('button',{name:'Selbst spielen',exact:true}).click();await p.waitForTimeout(800);
  await zieh(p,lz.from,lz.to,K.seite);await p.waitForTimeout(2500);await bild('selbst');
  await p.getByRole('button',{name:'Zurück zum Film',exact:true}).click();await p.getByRole('button',{name:'Lösung',exact:true}).waitFor({timeout:15000});await p.waitForTimeout(600);await bild('zurueck');
  // KU.9a: Lösung zeigen – die Leiste kommt zurück, das Brett behält seine Breite (vor, in und nach der Frage gleich)
  await p.getByRole('button',{name:'Lösung',exact:true}).click();await p.waitForTimeout(2500);await bild('loesung');
  // KU.9b: Kursende – Schlusskarte mit dem Merkspruch über den Knöpfen (Link auf den letzten Schritt; steht dort eine Frage, erst „Lösung“)
  {const SP=JSON.parse(readFileSync(new URL(`../kurse/${K.probe?'probe-':''}merksprueche.json`,import.meta.url))),ms=Ku.merkspruch(K,SP);
   await p.evaluate(h=>location.hash=h,Ku.link(K,Ku.anzahl(K)));const fertig=p.getByRole('button',{name:'Fertig',exact:true}),loes=p.getByRole('button',{name:'Lösung',exact:true});
   for(let t=0;t<40&&!await fertig.isVisible();t++){if(await loes.isVisible())await loes.click();await p.waitForTimeout(1000)}await fertig.waitFor({timeout:5000});await p.waitForTimeout(600);await bild('ende');
   const karte=await p.evaluate(()=>{const e=document.querySelector('#talk p.merk'),a=document.querySelector('#acts');return e?{t:e.textContent,ueber:e.getBoundingClientRect().bottom<=a.getBoundingClientRect().top+1}:null});
   if(ms&&!(karte?.t.startsWith(ms)&&karte.ueber)){fehler++;console.log('FEHL',`${tag} Merkspruch`,JSON.stringify({ms,karte}))}else console.log('ok  ',`${tag} Merkspruch`,ms?'auf der Schlusskarte':'(keiner)')}
  // KU.7b: Musterkurs – nach dem Film „Geht das hier?“: Frage mit Ja/Nein, dann nach Ja die Erklärung (Bedingung mit Feldern oder Zugaufforderung)
  if(K.art=='muster'){await p.getByRole('button',{name:'Geht das hier?',exact:true}).click({timeout:30000});
   await p.getByRole('button',{name:'Ja',exact:true}).waitFor({timeout:15000});await p.waitForTimeout(600);await bild('geht');
   await p.getByRole('button',{name:'Ja',exact:true}).click();await p.waitForTimeout(2500);await bild('geht-antwort');
   // ku-sicht1: nach der Antwort bleibt die Stelle stehen, bis „Weiter“ (vorher, wo gefragt, die Lösung)
   {const wt=p.getByRole('button',{name:'Weiter',exact:true}),lo=p.getByRole('button',{name:'Lösung',exact:true});for(let t=0;t<40&&!await wt.isVisible();t++){if(await lo.isVisible())await lo.click();await p.waitForTimeout(1000)}
    await wt.waitFor({timeout:5000});await p.waitForTimeout(400);await bild('geht-weiter');await wt.click();await p.getByRole('button',{name:'Ja',exact:true}).waitFor({timeout:15000})}
   await p.getByRole('button',{name:'Beenden',exact:true}).click();await p.getByRole('button',{name:'Noch einmal üben',exact:true}).click({timeout:15000});await p.getByRole('button',{name:'Ja',exact:true}).waitFor({timeout:15000});await p.waitForTimeout(400);await bild('geht-wieder')}
  const bw=Object.values(BW);if(Math.max(...bw)-Math.min(...bw)>1){fehler++;console.log('FEHL',`${tag} Brett springt`,JSON.stringify(BW))}else console.log('ok  ',`${tag} Brett ${bw[0]} px`)
  await ctx.close()}}
// KU.9c: Vertiefung auslassen (eigener frischer Besuch je Kurs mit tiefer-Teil): „Nein, weiter“, Film bis zur Schlusskarte, dort „Vertiefung ansehen“;
// das spielt den ausgelassenen Teil (sein erster Satz erscheint), danach ist er gesehen und der Knopf weg
for(const id of KURSE){const K=JSON.parse(readFileSync(new URL(`../kurse/${id}.json`,import.meta.url))),P=Ku.bilder(K),ti=P.findIndex(b=>b.tiefer);if(ti<1)continue;
 // Film zweimal bis zum Ende braucht bei über 100 Bildern mehr als 20 Minuten (e-london 208): dann nur vermerken
 if(P.length>100){console.log('ok  ',`${id}-nein übersprungen (Film mit ${P.length} Bildern zu lang)`);continue}
 const satz=P.find(b=>b.tiefer&&b.text).text.slice(0,40);
 for(const[w,h,cs]of[[390,800,'light'],[1280,800,'dark']]){const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:cs}),p=await ctx.newPage(),tag=`${id}-nein-${w}x${h}-${cs}`;
  p.on('pageerror',e=>{fehler++;console.log('PAGEERR',tag,e.message)});
  const bild=async n=>{await p.screenshot({path:`${OUT}/${tag}-${n}.png`});const m=await mess(p);const ok=m.brett&&m.blase&&m.quer&&!m.knoepfe.some(k=>k[0]=='!');if(!ok)fehler++;console.log(ok?'ok  ':'FEHL',`${tag}-${n}`,JSON.stringify(m));return m};
  const fertig=p.getByRole('button',{name:'Fertig',exact:true}),loes=p.getByRole('button',{name:'Lösung',exact:true}),ja=p.getByRole('button',{name:'Ja, zeigen',exact:true}),bisEnde=async()=>{for(let t=0;t<300&&!await fertig.isVisible();t++){if(await loes.isVisible())await loes.click();if(await ja.isVisible())await ja.click();await p.waitForTimeout(1000)}if(!await fertig.isVisible())await p.screenshot({path:`${OUT}/${tag}-haengt.png`});await fertig.waitFor({timeout:5000});await p.waitForTimeout(600)};
  await p.goto(URL0+Ku.link(K,P[ti-1].nr));await p.getByRole('button',{name:'Nein, weiter',exact:true}).click({timeout:30000});await bisEnde();
  const m=await bild('ende');if(!m.knoepfe.includes('Vertiefung ansehen')){fehler++;console.log('FEHL',`${tag} kein Knopf „Vertiefung ansehen“`)}
  else{await p.getByRole('button',{name:'Vertiefung ansehen',exact:true}).click();await p.locator('#talk',{hasText:satz}).waitFor({timeout:30000});await p.waitForTimeout(400);await bild('vertiefung');
   await bisEnde();const m2=await bild('ende2');if(m2.knoepfe.includes('Vertiefung ansehen')){fehler++;console.log('FEHL',`${tag} Knopf bleibt nach dem Ansehen`)}else console.log('ok  ',`${tag} Vertiefung nachgeholt, Knopf weg`)}
  await ctx.close()}}
await br.close();console.log(fehler?`${fehler} Fehler`:'alles sichtbar');process.exit(fehler?1:0);
