// KV.1 Durchsicht am Brett (nicht im Gate): e-london über den festen Link, je Größe und Farbschema ein frischer Besuch.
// Leiste unter dem Brett (Marken, Ziehen mit Kapitelname, Loslassen springt), Inhalt als Blatt (Kapitel, Fallen, Vertiefungen, Übungen), Stern „Immer wieder üben“
// (Gemerktes oben), Übung aus dem Inhalt startet sofort; Kursliste mit „Inhalt“ neben der Karte; Sprünge verschieben „gesehen bis“ nicht, ein bis zum Ende
// gesehener Kurs öffnet beim Antippen der Karte zuerst den Inhalt. Misst: Brett ganz im Bild, Leiste und Knöpfe im Bild, Treffer ≥ 44 px,
// kein waagrechtes Scrollen. Server vorher: python3 -m http.server 9004 --bind 127.0.0.1. Aufruf: node tests/kv-sicht.mjs (PW, CHROME, PORT, SCHEMA, GROESSEN=390x800,412x790)
// Bilder nach /tmp/kv-sicht/<B>x<H>-<schema>-<schritt>.png
import {mkdirSync,readFileSync} from 'node:fs';import * as Ku from '../kurse.js';
const OUT='/tmp/kv-sicht',PORT=process.env.PORT||9004,URL0=`http://127.0.0.1:${PORT}/`;mkdirSync(OUT,{recursive:true});
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const br=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const GROESSEN=(process.env.GROESSEN||'390x800,412x790').split(',').map(g=>g.split('x').map(Number)),SCHEMA=(process.env.SCHEMA||'light,dark').split(',');
const K=JSON.parse(readFileSync(new URL('../kurse/e-london.json',import.meta.url))),kap=Ku.kapitel(K),N=Ku.anzahl(K);
let fehler=0;
const mess=p=>p.evaluate(()=>{const v=e=>e&&e.offsetParent!==null&&!e.hidden,r=e=>e.getBoundingClientRect(),im=b=>b.top>=-1&&b.bottom<=innerHeight+1&&b.left>=-1&&b.right<=innerWidth+1;
 const bd=r(document.querySelector('#board')),L=document.querySelector('#kvl');
 return{brett:im(bd),leiste:!!L&&v(L)&&im(r(L)),leisteUnterBrett:!!L&&r(L).top>=bd.bottom-1,
  klein:[...document.querySelectorAll('#kvl input,#kvl button,#acts button')].filter(v).filter(b=>r(b).height<44-.5).map(b=>b.textContent||b.getAttribute('aria-label')||b.type),
  knoepfe:[...document.querySelectorAll('#acts button')].filter(v).map(b=>im(r(b))?b.textContent:'!'+b.textContent),quer:document.documentElement.scrollWidth<=innerWidth+1,
  zeile:document.querySelector('#line')?.textContent||'',wert:document.querySelector('#kvl input')?.value,text:document.querySelector('#kvl input')?.getAttribute('aria-valuetext')}});
for(const[w,h]of GROESSEN)for(const cs of SCHEMA){const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:cs,hasTouch:false}),p=await ctx.newPage(),tag=`${w}x${h}-${cs}`;
 p.on('pageerror',e=>{fehler++;console.log('PAGEERR',tag,e.message)});p.on('console',m=>{if(m.type()=='error'&&!/favicon|404/.test(m.text()))console.log('CONSOLE',tag,m.text().slice(0,160))});
 const pruef=(ok,was)=>{if(!ok){fehler++;console.log('FEHL',tag,was)}};
 const bild=async(n,{leiste=true}={})=>{await p.screenshot({path:`${OUT}/${tag}-${n}.png`});const m=await mess(p);const ok=m.brett&&m.quer&&!m.knoepfe.some(k=>k[0]=='!')&&!m.klein.length&&(!leiste||m.leiste&&m.leisteUnterBrett);
  if(!ok)fehler++;console.log(ok?'ok  ':'FEHL',`${tag}-${n}`,JSON.stringify(m));return m};
 await p.goto(URL0+Ku.link(K,1));await p.getByRole('button',{name:'Pause',exact:true}).waitFor({timeout:20000});await p.waitForTimeout(1500);
 const m0=await bild('film');pruef(m0.text?.startsWith('Schritt 1 von '+N),'aria-valuetext: '+m0.text);
 pruef(await p.locator('#kvl .kvm i').count()==kap.length-1,'Marken je Kapitelgrenze');
 // Ziehen: Maus auf den Griff, zur Mitte, Kapitelname steht da; Loslassen springt
 const ib=await p.locator('#kvl input').boundingBox(),y=ib.y+ib.height/2,x0=ib.x+12,ziel=kap[Math.floor(kap.length/2)],fx=(ziel.nr-1)/(N-1),x1=ib.x+12+(ib.width-24)*fx+2;
 await p.mouse.move(x0,y);await p.mouse.down();await p.mouse.move(x1,y,{steps:8});await p.waitForTimeout(250);
 const nm=await p.locator('#kvl .kvn').evaluate(e=>({sicht:!e.hidden,t:e.textContent}));await p.screenshot({path:`${OUT}/${tag}-ziehen.png`});pruef(nm.sicht&&nm.t,'Kapitelname beim Ziehen: '+JSON.stringify(nm));
 await p.mouse.up();await p.waitForTimeout(1800);const m1=await bild('gesprungen');pruef(m1.zeile.startsWith(nm.t),`nach dem Loslassen im Kapitel „${nm.t}“: ${m1.zeile}`);
 // Tastatur: Fokus auf die Leiste, Pfeil nach rechts = ein Schritt weiter
 await p.locator('#kvl input').focus();const v0=+(await p.locator('#kvl input').inputValue());await p.keyboard.press('ArrowRight');await p.waitForTimeout(900);
 pruef(+(await p.locator('#kvl input').inputValue())>=v0+1,'Pfeiltaste springt einen Schritt');
 // Inhalt
 await p.getByRole('button',{name:'Inhalt',exact:true}).click();await p.locator('dialog.sh').waitFor();await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/${tag}-inhalt.png`});
 const I=await p.evaluate(()=>{const d=document.querySelector('dialog.sh');return{kap:d.querySelectorAll('[data-kvnr]').length,ueb:[...d.querySelectorAll('[data-kvu] b')].map(e=>e.textContent),
  cur:d.querySelector('[aria-current] b')?.textContent,klein:[...d.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().height>0&&b.getBoundingClientRect().height<44-.5).map(b=>b.textContent||b.ariaLabel),quer:d.scrollWidth<=d.clientWidth+1}});
 pruef(I.kap==kap.length&&I.ueb.join()=='15 Züge durchhalten,Matt setzen'&&I.cur&&!I.klein.length&&I.quer,'Inhalt: '+JSON.stringify(I));
 const fa=kap.find(t=>t.falle);await p.locator(`dialog.sh [data-kvm="${fa.nr}"]`).first().click();await p.waitForTimeout(300);
 const G=await p.evaluate(()=>{const d=document.querySelector('dialog.sh');return{oben:d.querySelector('.sec')?.textContent,an:d.querySelectorAll('[data-kvm][aria-pressed=true]').length}});
 await p.evaluate(()=>document.querySelector('dialog.sh .sheet').scrollTop=0);await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/${tag}-gemerkt.png`});
 pruef(G.oben=='Immer wieder üben'&&G.an==2,'Gemerktes oben: '+JSON.stringify(G));
 // gemerktes Kapitel antippen: Film dort
 await p.locator(`dialog.sh .kvli`).first().locator(`[data-kvnr="${fa.nr}"]`).click();await p.waitForTimeout(1800);const m2=await bild('kapitel');pruef(m2.zeile.startsWith(fa.k),`Kapitel „${fa.k}“: ${m2.zeile}`);
 // Übung sofort
 await p.getByRole('button',{name:'Inhalt',exact:true}).click();await p.locator('dialog.sh').waitFor();await p.locator('dialog.sh [data-kvu="1"]').click();await p.waitForTimeout(1500);
 const m3=await bild('uebung',{leiste:false});pruef(/Übung 2 von 2/.test(m3.zeile)&&!m3.leiste,'Übung „Matt setzen“ sofort: '+m3.zeile);
 // Kursliste mit „Inhalt“ neben der Karte; danach Inhalt vor dem Start
 await p.goto(URL0);await p.waitForTimeout(800);await p.evaluate(()=>document.querySelector('nav button[data-t=lessons]')?.click());await p.waitForTimeout(500);
 await p.locator('[data-g="#kurse"]').click();await p.locator('[data-kinh]').first().waitFor({timeout:15000});await p.waitForTimeout(400);await p.screenshot({path:`${OUT}/${tag}-liste.png`});
 const Lm=await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-kinh]')];return{n:b.length,klein:b.filter(x=>x.getBoundingClientRect().height<44-.5).length,quer:document.documentElement.scrollWidth<=innerWidth+1}});
 pruef(Lm.n>0&&!Lm.klein&&Lm.quer,'Liste: '+JSON.stringify(Lm));
 await p.locator('[data-kinh="e-london"]').click();await p.locator('dialog.sh').waitFor({timeout:15000});await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/${tag}-vorstart.png`});
 const V=await p.evaluate(()=>[...document.querySelectorAll('dialog.sh .kvli')][0]?.textContent);pruef(/Film von vorn/.test(V),'vor dem Start: '+V);
 // Lernstand: die Sprünge (Leiste auf Schritt 60, Inhalt auf das gemerkte Kapitel) haben „gesehen bis“ nicht verschoben; dann bis zum Ende gesehen → die Karte öffnet zuerst den Inhalt
 const bis=await p.evaluate(async()=>{const m=await import('./lernen.js');return JSON.parse(localStorage.getItem(m.KEY))?.ku?.['e-london']?.bis});pruef(bis!=null&&bis<kap.find(t=>t.falle).nr,'gesehen bis nach den Sprüngen: '+bis);
 // vor dem Laden setzen (die offene Seite speichert ihren Stand beim Verlassen noch einmal)
 const KEY=await p.evaluate(async()=>(await import('./lernen.js')).KEY);
 await ctx.addInitScript(([k,n])=>{try{const s=JSON.parse(localStorage.getItem(k));if(s?.ku?.['e-london']){s.ku['e-london'].bis=n;localStorage.setItem(k,JSON.stringify(s))}}catch{}},[KEY,N]);
 await p.goto(URL0);await p.waitForTimeout(800);await p.evaluate(()=>document.querySelector('nav button[data-t=lessons]')?.click());await p.waitForTimeout(500);
 await p.locator('[data-g="#kurse"]').click();await p.locator('[data-kurs="e-london"][data-inh]').waitFor({timeout:15000});
 pruef((await p.locator('[data-kurs="e-london"]').textContent()).includes(`Bis Schritt ${N} von ${N}`),'Karte: bis zum Ende gesehen');
 await p.locator('[data-kurs="e-london"]').click();const od=await p.locator('dialog.sh').waitFor({timeout:15000}).then(()=>true,()=>false);await p.waitForTimeout(400);
 await p.screenshot({path:`${OUT}/${tag}-durch.png`});pruef(od,'bis zum Ende gesehen: die Karte öffnet zuerst den Inhalt');
 await ctx.close()}
await br.close();console.log(fehler?`FEHLER ${fehler}`:'alles in Ordnung');process.exit(fehler?1:0);
