// KA.3 Browserprüfung (nicht im Gate): Musterkurs über den festen Link, je Breite und Farbschema ein frischer Besuch.
// Jede Frage einmal richtig und einmal falsch (mit dem verlockenden Fehler w, sonst einem naheliegenden Fehlzug), die Prüfliste (letzter Teil)
// Bild für Bild, danach „Geht das hier?“: Antworten abwechselnd richtig und falsch, dann den verlangten Zug spielen (VOLL=1: alle Stellen, sonst drei).
// Math.random ist 0, damit die Reihenfolge der Übung feststeht (Ku.mischung mit zufall 0). Misst wie tests/kurse-sicht.mjs.
// Server vorher: python3 -m http.server 8997 --bind 127.0.0.1. Aufruf: node tests/ka-sicht.mjs (PORT, SCHEMA, GROESSEN, KURS, VOLL, OUT)
import {mkdirSync,readFileSync} from 'node:fs';import * as Ku from '../kurse.js';import {Chess} from '../chess.js';
const OUT=process.env.OUT||process.env.HOME+'/.local/share/schachcoach/kurse/sicht/ka',PORT=process.env.PORT||8997,URL0=`http://127.0.0.1:${PORT}/`;mkdirSync(OUT,{recursive:true});
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const br=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const GROESSEN=(process.env.GROESSEN||'390x800,412x790,1280x800').split(',').map(g=>g.split('x').map(Number)),SCHEMA=(process.env.SCHEMA||'dark').split(','),id=process.env.KURS||'m-griechisches-geschenk';
// Fehlzug je Frage ohne w: naheliegend, aber nicht gesucht
const FEHL={'Bxh7+':'Ng5','Ng5+':'Qc2+','Nc7+':'Na3','Qa4+':'a3','Rxd8+':'h3'};let fehler=0;
const K=JSON.parse(readFileSync(new URL(`../kurse/${id}.json`,import.meta.url))),B=Ku.bilder(K),FR=B.filter(b=>b.frage),PT=K.teile.length-1,PL=B.filter(b=>b.teil==PT).map(b=>b.nr).filter((x,i,a)=>a.indexOf(x)==i);
const L=K.art=='muster'?Ku.mischung(K,undefined,()=>0,[]):[];
const mess=p=>p.evaluate(()=>{const v=e=>e&&e.offsetParent!==null&&!e.hidden,bd=document.querySelector('#board').getBoundingClientRect(),T=document.querySelector('#talk');
 const last=[...T.children].filter(v).pop(),lr=last?.getBoundingClientRect(),tr=T.getBoundingClientRect();
 return{brett:bd.top>=-1&&bd.bottom<=innerHeight+1&&bd.left>=-1&&bd.right<=innerWidth+1,blase:!last||(lr.bottom<=Math.min(innerHeight,tr.bottom)+9&&lr.top>=Math.max(0,tr.top)-1),
  knoepfe:[...document.querySelectorAll('#acts button')].filter(v).map(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0?b.textContent:'!'+b.textContent}),
  quer:document.documentElement.scrollWidth<=innerWidth+1,zeile:document.querySelector('#line')?.textContent.slice(0,60)||'',letzt:last?.textContent.slice(0,110)||''}});
const feld=async(p,sq,seite)=>{const r=await p.locator('#board').boundingBox(),f=sq.charCodeAt(0)-97,z=+sq[1]-1,s=Math.min(r.width,r.height)/8,x=seite=='w'?f:7-f,y=seite=='w'?7-z:z;return[r.x+(x+.5)*s,r.y+(y+.5)*s]};
const zieh=async(p,fen,san,seite)=>{const m=new Chess(fen).move(san);for(const q of[m.from,m.to]){const[x,y]=await feld(p,q,seite);await p.mouse.click(x,y);await p.waitForTimeout(250)}
 if(m.promotion){await p.locator('#promo').getByRole('button',{name:{q:'Dame',r:'Turm',b:'Läufer',n:'Springer'}[m.promotion],exact:true}).click();await p.waitForTimeout(250)}};
const knopf=(p,name)=>p.getByRole('button',{name,exact:true});
for(const[w,h]of GROESSEN)for(const cs of SCHEMA){const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:cs});await ctx.addInitScript(()=>{Math.random=()=>0});
 const p=await ctx.newPage(),tag=`${id}-${w}x${h}-${cs}`;
 p.on('pageerror',e=>{fehler++;console.log('PAGEERR',tag,e.message)});p.on('console',m=>{if(m.type()=='error'&&!/favicon|404/.test(m.text()))console.log('CONSOLE',tag,m.text().slice(0,160))});
 const bild=async(n,muss)=>{await p.screenshot({path:`${OUT}/${tag}-${n}.png`});const m=await mess(p);const ok=m.brett&&m.blase&&m.quer&&!m.knoepfe.some(k=>k[0]=='!')&&(!muss||muss(m));if(!ok)fehler++;
  console.log(ok?'ok  ':'FEHL',`${tag}-${n}`,JSON.stringify(m))};
 const hin=async nr=>{await p.evaluate(x=>location.hash=x,Ku.link(K,nr))};
 await p.goto(URL0+Ku.link(K,1));await p.waitForTimeout(3200);await bild('film');
 // Fragen: richtig, dann über den Link erneut an dieselbe Frage und der Fehlzug (Grund, bei w die Widerlegung am Brett);
 // nach einer Widerlegung neu laden, sonst setzt die noch laufende Widerlegung Züge aufs Brett der nächsten Frage (kurse-lauf.js, Folge-Schleife ohne alive())
 for(const b of FR){const F=b.frage,fz=F.w?Object.keys(F.w)[0]:FEHL[F.m];
  await hin(b.nr);await knopf(p,'Lösung').waitFor({timeout:20000});await p.waitForTimeout(600);await bild(`f${b.nr}`);
  await zieh(p,b.fen,F.m.replace(/[!?]+$/,''),K.seite);await p.waitForTimeout(1500);await bild(`f${b.nr}-richtig`,m=>!m.knoepfe.includes('Lösung'));
  if(!fz||!new Chess(b.fen).moves().includes(fz)){console.log('FEHL',tag,`f${b.nr} kein legaler Fehlzug`,fz);fehler++;continue}
  await hin(1);await p.waitForTimeout(800);await hin(b.nr);await knopf(p,'Lösung').waitFor({timeout:20000});await p.waitForTimeout(600);
  await zieh(p,b.fen,fz,K.seite);await p.waitForTimeout(2200);await bild(`f${b.nr}-fehler`);if(F.w){await p.waitForTimeout(5600);await bild(`f${b.nr}-widerlegung`);await p.waitForTimeout(1700);await bild(`f${b.nr}-widerlegung2`);await p.goto('about:blank');await p.goto(URL0+Ku.link(K,1));await p.waitForTimeout(3200)}}
 // Prüfliste: jedes Bild des letzten Teils (Felder, Pfeile), dann läuft der Film an „Geht das hier?“
 for(const nr of PL){await hin(nr);await p.waitForTimeout(1800);await bild(`pruef${nr}`)}
 if(!L.length){await ctx.close();continue}
 await knopf(p,'Geht das hier?').click({timeout:60000});
 const n=process.env.VOLL||w==390?L.length:3;
 for(const[x,S]of L.slice(0,n).entries()){await knopf(p,'Ja').waitFor({timeout:30000});await p.waitForTimeout(400);if(x<2)await bild(`geht${x+1}`);
  const recht=x%2==0,ja=recht==S.geht;await knopf(p,ja?'Ja':'Nein').click();await p.waitForTimeout(2500);await bild(`geht${x+1}-${recht?'richtig':'falsch'}`);
  const ziel=S.geht?S.m:S.besser;if(ziel){await knopf(p,'Lösung').waitFor({timeout:60000});await p.waitForTimeout(300);await zieh(p,S.fen,ziel,S.seite);await p.waitForTimeout(1500);if(x<4)await bild(`geht${x+1}-zug`)}
  // nach der Antwort bleibt die Stelle stehen, bis „Weiter“ (seit f6b35311)
  await knopf(p,'Weiter').click({timeout:60000})}
 if(n<L.length){await knopf(p,'Beenden').click();}
 await knopf(p,'Noch einmal üben').waitFor({timeout:120000});await p.waitForTimeout(400);await bild('geht-ende');
 await ctx.close()}
await br.close();console.log(fehler?`${fehler} Fehler`:'alles sichtbar');process.exit(fehler?1:0);
