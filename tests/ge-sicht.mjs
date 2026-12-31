// GE.4 Browserprobe wie ein neuer Nutzer (nicht im Gate): leerer Lernstand, Eröffnungen › Göring, dem großen Knopf folgen bis zur ersten eigenen Partie.
// Der Film und die Abfragen werden nicht ganz durchgespielt: an ihren Grenzen setzt die Probe den Stand so, wie ihn das Ende des Schritts schreibt
// (Kursstand bis zur Grenze der Einführung, dann die Abfragen als erledigt), lädt neu und folgt wieder dem großen Knopf. Danach kurz das Vorstoß-Kapitel.
// Server vorher: python3 -m http.server 9005 --bind 127.0.0.1. Aufruf: PORT=9005 node tests/ge-sicht.mjs (GROESSEN=390x800,412x790 SCHEMA=light,dark)
// Bilder nach /tmp/ge-sicht/<B>x<H>-<schema>-<schritt>.png
import {mkdirSync,readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const W=fileURLToPath(new URL('../',import.meta.url));
const Kp=await import(W+'kapitel.js'),Ku=await import(W+'kurse.js'),{KAPITEL:G}=await import(W+'kapitel/goering.js'),{KAPITEL:V}=await import(W+'kapitel/vorstoss.js');
const lies=n=>JSON.parse(readFileSync(W+n,'utf8')),EG=Kp.einfuehrung(G,lies('kurse/e-goering.json'),Ku),EV=Kp.einfuehrung(V,lies('kurse/e-caro-kann.json'),Ku);
const PORT=process.env.PORT||9005,URL0=`http://127.0.0.1:${PORT}/index.html`,OUT='/tmp/ge-sicht';mkdirSync(OUT,{recursive:true});
const {chromium}=await import(process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const br=await chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const GROESSEN=(process.env.GROESSEN||'390x800,412x790').split(',').map(g=>g.split('x').map(Number)),SCHEMA=(process.env.SCHEMA||'light,dark').split(',');
const ABFRAGEN=['z:kap-goering-f7','b:s1','z:kap-goering-e5','b:s2','z:kap-goering-gabel','b:s3'];
let fehler=0;const befund=[];
const mess=p=>p.evaluate(()=>{const v=e=>e&&e.offsetParent!==null&&!e.hidden,bd=document.querySelector('#board'),T=document.querySelector('#talk'),pg=document.querySelector('#page');
 const seite=pg&&!pg.hidden&&v(pg),last=T&&[...T.children].filter(v).pop(),lr=last?.getBoundingClientRect(),tr=T?.getBoundingClientRect(),b=bd?.getBoundingClientRect(),go=document.querySelector('[data-kn]');
 return{seite,brett:seite||!!b&&b.top>=-1&&b.bottom<=innerHeight+1&&b.left>=-1&&b.right<=innerWidth+1,blase:seite||!last||(lr.bottom<=Math.min(innerHeight,tr.bottom)+9&&lr.top>=Math.max(0,tr.top)-1),
  knoepfe:[...document.querySelectorAll(seite?'[data-kn]':'#acts button')].filter(v).map(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0&&r.right<=innerWidth+1&&r.left>=-1?b.textContent:'!'+b.textContent}),
  quer:document.documentElement.scrollWidth<=innerWidth+1,go:go&&v(go)?go.textContent:null,naechst:go?.nextElementSibling?.textContent||'',zeile:document.querySelector('#line')?.textContent||'',letzt:last?.textContent.slice(0,140)||''}});
const texte=p=>p.evaluate(()=>document.querySelector('#talk')?.textContent||'');
// Stand so setzen, wie ihn das Ende eines Schritts schreibt (über lernen.js der App, dann neu laden)
// erst weg von der App (sie schreibt ihren Stand aus dem Speicher zurück), dann auf einer Datei ohne App derselben Herkunft setzen
const setze=async(p,...a)=>{await p.goto('about:blank');await p.goto(`http://127.0.0.1:${PORT}/manifest.webmanifest`);await setze0(p,...a)};
const setze0=(p,kurs,bis,kap,erledigt)=>p.evaluate(async([kurs,bis,kap,erledigt])=>{const Ln=await import('/lernen.js'),st=Ln.laden();if(!st)throw new Error('kein Lernstand');
 if(kurs){st.ku=st.ku||{};st.ku[kurs]={...(st.ku[kurs]||{r:{}}),bis}}if(erledigt.length){st.kap=st.kap||{};const k=st.kap[kap]=st.kap[kap]||{f:{},s:{}};for(const id of erledigt)k.s[id]=[1,Ln.tag()]}
 Ln.speichern(st)},[kurs,bis,kap,erledigt]);
for(const[w,h]of GROESSEN)for(const cs of SCHEMA){const tag=`${w}x${h}-${cs}`;
 const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:cs,serviceWorkers:'block'});const p=await ctx.newPage();
 p.on('pageerror',e=>{fehler++;befund.push(`${tag}: pageerror ${e.message}`);console.log('PAGEERR',tag,e.message)});
 p.on('console',m=>{if(m.type()=='error'&&!/favicon|404/.test(m.text()))console.log('CONSOLE',tag,m.text().slice(0,160))});
 const pruef=(ok,was)=>{if(!ok){fehler++;befund.push(`${tag}: ${was}`);console.log('FEHL',tag,was)}};
 const ruhig=async()=>{let a=-1;for(let i=0;i<12;i++){const b=await p.evaluate(()=>{const T=document.querySelector('#talk');return T?T.scrollTop+'/'+T.scrollHeight:''});if(b===a)return;a=b;await p.waitForTimeout(300)}};   // Blasen scrollen weich nach
 const bild=async n=>{await ruhig();await p.screenshot({path:`${OUT}/${tag}-${n}.png`});const m=await mess(p);const ok=m.brett&&m.blase&&m.quer&&!m.knoepfe.some(k=>k[0]=='!');
  pruef(ok,`${n} passt nicht ${JSON.stringify(m)}`);console.log(ok?'ok  ':'FEHL',`${tag}-${n}`,JSON.stringify(m));return m};
 const kapitel=async id=>{await p.goto(URL0);await p.waitForTimeout(1500);await p.locator('[data-t=lessons]').click();await p.waitForTimeout(600);
  const es=id=='vorstoss'?'b':'w';await p.locator(`[data-es=${es}]`).click();await p.waitForTimeout(500);await p.locator(`[data-kap=${id}]`).first().click();await p.waitForSelector('[data-kn]',{timeout:20000});await p.waitForTimeout(400)};
 const warteText=async(re,ms=30000)=>{const t=Date.now();while(Date.now()-t<ms){if(re.test(await texte(p)))return true;await p.waitForTimeout(300)}return false};
 // 1. Neuer Nutzer: Kapitelseite, Knopf heißt „Einführung ansehen“ und startet den Film am Anfang
 await kapitel('goering');let m=await bild('1-seite');pruef(m.go=='Einführung ansehen',`Knopf: ${m.go}`);
 await p.locator('[data-kn]').click();await p.waitForTimeout(5000);m=await bild('2-film');pruef(m.zeile.includes(EG.teile[0].k)||(await texte(p)).length>0,`Film startet nicht am Anfang: ${m.zeile}`);
 await p.waitForTimeout(9000);await bild('2-film-b');
 // 2. Einführung gesehen: Knopf „Weiter“, nächster Schritt im Klartext, startet die erste Abfrage (Folge f7)
 await setze(p,'e-goering',EG.bis,null,[]);await kapitel('goering');m=await bild('3-seite');pruef(m.go=='Weiter',`Knopf nach Einführung: ${m.go}`);console.log(tag,'Als Nächstes:',m.naechst);
 await p.locator('[data-kn]').click();await p.waitForTimeout(6000);await bild('4-folge');
 // 3. Fallen-Blick: vor der ersten Frage der Satz zur Lage
 await setze(p,null,0,'goering',['z:kap-goering-f7']);await kapitel('goering');m=await bild('5-seite');console.log(tag,'Als Nächstes:',m.naechst);
 await p.locator('[data-kn]').click();pruef(await warteText(/Wir stehen im Göring-Gambit/,25000),'Blick ohne Satz zur Lage');await p.waitForTimeout(800);await bild('6-blick');
 // 4. Abfragen erledigt: der Knopf führt in die erste Partie (Station 1, Stufe 1): Ankündigung der Falle, Vorab-Satz, Anfangszüge in Ruhe
 // (SATZ.erste nur, wenn eine höhere Stufe gewählt war; das prüft tests/ge-lernweg.test.mjs)
 await setze(p,null,0,'goering',ABFRAGEN);await kapitel('goering');m=await bild('7-seite');console.log(tag,'Als Nächstes:',m.naechst);
 await p.locator('[data-kn]').click();pruef(await warteText(/Zuerst ziehe ich die Anfangszüge vor/,25000),'erste Partie ohne Vorab-Satz');
 const an=await texte(p);pruef(an.includes(Kp.SATZ.ich_stelle)||an.includes(Kp.SATZ.du_stellst),'erste Partie ohne Ankündigung der Falle');
 await p.waitForTimeout(3000);await bild('8-partie');   // alle Ansagen kommen auf einmal, die Liste rollt im Lesetempo nach (bis etwa 2,5 s angeschnitten)
 await p.waitForTimeout(8000);await bild('8-partie-b');console.log(tag,'Partie:',(await texte(p)).slice(0,400));
 // 5. Vorstoß: gleicher Weg, Film aus e-caro-kann
 await kapitel('vorstoss');m=await bild('9-vorstoss');pruef(m.go=='Einführung ansehen',`Vorstoß-Knopf: ${m.go}`);
 await p.locator('[data-kn]').click();await p.waitForTimeout(5000);m=await bild('10-vorstoss-film');pruef(m.zeile.includes(EV.teile[0].k)||(await texte(p)).length>0,`Vorstoß-Film: ${m.zeile}`);
 await ctx.close()}
await br.close();if(befund.length)console.log('BEFUND\n'+befund.join('\n'));console.log(fehler?`${fehler} Fehler`:'alles sichtbar');process.exit(fehler?1:0);
