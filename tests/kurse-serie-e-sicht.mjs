// KB.5 Durchsicht am Brett für die Eröffnungsserie (nicht im Gate): wie tests/kurse-london-sicht.mjs, Kurs über KURS (Voreinstellung e-italienisch).
// Film, Statistik-Tafel, Frage vor der ersten Vertiefung (hell Ja, dunkel Nein), dann jede Frage einmal mit dem verlockenden Fehlzug
// (w, sonst ein naheliegender Zug aus FEHLZUG[KURS] → sonst-Satz) und danach richtig. Misst Brett, letzte Blase, Knöpfe, waagrechtes Scrollen, Tafel.
// Server vorher: python3 -m http.server 9000 --bind 127.0.0.1. Aufruf: KURS=e-italienisch GROESSEN=390x800 node tests/kurse-serie-e-sicht.mjs (PW, CHROME, PORT, SCHEMA, FRAGEN)
// Bilder nach /tmp/kurse-serie-e-sicht/<kurs>/<B>x<H>-<schema>-<schritt>.png
import {mkdirSync,readFileSync} from 'node:fs';import * as Ku from '../kurse.js';import {Chess} from '../chess.js';
const KURS=process.env.KURS||'e-italienisch',OUT='/tmp/kurse-serie-e-sicht/'+KURS,PORT=process.env.PORT||9000,URL0=`http://127.0.0.1:${PORT}/`;mkdirSync(OUT,{recursive:true});
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const br=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const GROESSEN=(process.env.GROESSEN||'390x800').split(',').map(g=>g.split('x').map(Number)),SCHEMA=(process.env.SCHEMA||'light,dark').split(',');
const K=JSON.parse(readFileSync(new URL(`../kurse/${KURS}.json`,import.meta.url))),P=Ku.bilder(K),FR=P.filter(b=>b.frage).filter(b=>!process.env.FRAGEN||process.env.FRAGEN.split(',').includes(String(b.nr)));
// Verlockender Fehlzug für Fragen ohne w (Anfang des Fragetexts → SAN; die Schrittnummern verschieben sich mit jedem neuen Satz)
const FEHLZUG={'e-italienisch':[['Dein Läufer auf f1 will','Be2'],['Der schwarze Läufer zielt auf f2','a3'],['Der schwarze Springer greift deinen Bauern auf e4','Qe2'],
 ['Dein Bauer steht auf d3','Nc3'],['Die e-Linie ist halb offen','Nxe5'],['Der schwarze Läufer fesselt','Qe2'],['Dein Läufer wird angegriffen','Bxf7+'],
 ['Der schwarze Springer steht auf b8','Qe2'],['Dein Springer auf e3 sucht','Nd5'],['Dein Bauer steht auf b5','Kf1'],['Schwarz hat noch beide Läufer','Ngf3']],
 'e-caro-kann':[['Du willst bald','e5'],['Weiß hat jetzt zwei Bauern','e6'],['Der Bauer auf h3 greift deinen Läufer an. Die','Bf5'],['Dein Läufer auf c8','e6'],
 ['Der weiße Läufer auf d3','Bg4'],['Die weißen Bauern auf d4','Qb6'],['Der weiße Bauer auf h4','O-O-O'],['Der weiße Springer auf g5','Qxc3'],
 ['Die weiße Dame steht jetzt auf f3','e6'],['Der Bauer auf h3 greift deinen Läufer an. Was','Bh5'],['Mit welchem Damenzug','Qc7'],['Der Springer ist zurück auf d4','Be7']],
 'e-beschleunigter-drache':[['Du willst um das Feld d4','e6'],['Weiß hat noch keinen Bauern nach c4','e6'],['Die weißen Bauern auf c4 und e4','d6'],
 ['Der weiße Springer hat deinen Springer auf c6','Qc7'],['Der Läufer auf f4 ist der zweite Verteidiger','a5']]}[KURS]||[];
const fehlzug=F=>FEHLZUG.find(([q])=>F.q.startsWith(q))?.[1];
let fehler=0;const befund=[];
const mess=p=>p.evaluate(()=>{const v=e=>e&&e.offsetParent!==null&&!e.hidden,bd=document.querySelector('#board').getBoundingClientRect(),T=document.querySelector('#talk');
 const last=[...T.children].filter(v).pop(),lr=last?.getBoundingClientRect(),tr=T.getBoundingClientRect();
 return{brett:bd.top>=-1&&bd.bottom<=innerHeight+1&&bd.left>=-1&&bd.right<=innerWidth+1,blase:!last||(lr.bottom<=Math.min(innerHeight,tr.bottom)+9&&lr.top>=Math.max(0,tr.top)-1),
  knoepfe:[...document.querySelectorAll('#acts button')].filter(v).map(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0?b.textContent:'!'+b.textContent}),
  quer:document.documentElement.scrollWidth<=innerWidth+1,tafel:(t=>!t||(t.getBoundingClientRect().bottom<=Math.min(innerHeight,tr.bottom)+1&&t.getBoundingClientRect().top>=Math.max(0,tr.top)-1&&[...t.querySelectorAll('.z>span')].every(s=>s.scrollWidth<=s.clientWidth+1)))(T.querySelector('.tafel')),
  zeile:document.querySelector('#line')?.textContent||'',letzt:last?.textContent.slice(0,90)||''}});
const texte=p=>p.evaluate(()=>[...document.querySelectorAll('#talk > *')].map(e=>e.textContent).join(' | '));
const feld=async(p,sq)=>{const r=await p.locator('#board').boundingBox(),f=sq.charCodeAt(0)-97,z=+sq[1]-1,s=Math.min(r.width,r.height)/8,x=K.seite=='w'?f:7-f,y=K.seite=='w'?7-z:z;return[r.x+(x+.5)*s,r.y+(y+.5)*s]};
const zieh=async(p,fen,s)=>{const m=new Chess(fen).move(s.replace(/[!?]+$/,''));for(const q of[m.from,m.to]){const[x,y]=await feld(p,q);await p.mouse.click(x,y);await p.waitForTimeout(250)}
 if(m.promotion){await p.waitForTimeout(300);await p.getByRole('button',{name:/Dame/}).click().catch(()=>{})}return m};
const lesezeit=t=>Math.max(1800,t.length*62);
for(const[w,h]of GROESSEN)for(const cs of SCHEMA){const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:cs}),p=await ctx.newPage(),tag=`${w}x${h}-${cs}`;
 p.on('pageerror',e=>{fehler++;console.log('PAGEERR',tag,e.message)});p.on('console',m=>{if(m.type()=='error'&&!/favicon|404/.test(m.text()))console.log('CONSOLE',tag,m.text().slice(0,160))});
 const bild=async n=>{await p.screenshot({path:`${OUT}/${tag}-${n}.png`});const m=await mess(p);const ok=m.brett&&m.blase&&m.quer&&m.tafel&&!m.knoepfe.some(k=>k[0]=='!');if(!ok)fehler++;
  console.log(ok?'ok  ':'FEHL',`${tag}-${n}`,JSON.stringify(m));return m};
 const pruef=(ok,was)=>{if(!ok){fehler++;befund.push(`${tag}: ${was}`);console.log('FEHL',tag,was)}};
 const geh=async nr=>{await p.evaluate(h=>location.hash=h,Ku.link(K,nr))};
 await p.goto(URL0+Ku.link(K,1));await p.waitForTimeout(3200);await bild('film');
 const st=P.find(b=>b.stat);await geh(st.nr);await p.locator('#talk .tafel').waitFor({timeout:15000});await p.waitForTimeout(600);await bild('tafel');
 // Frage vor der ersten Vertiefung: frischer Besuch (nichts gemerkt), Film läuft vom Schritt davor im Fluss hinein. Hell: Ja, dunkel: Nein.
 const ti=P.findIndex(b=>b.tiefer),vorher=P[ti-1].nr,erstT=P.slice(ti).find(b=>b.text),nach=P.slice(ti).find(b=>!b.tiefer),nachT=P.slice(P.indexOf(nach)).find(b=>b.text);
 // Ist der Schritt davor eine Frage (e-beschleunigter-drache: 4…g6), erst richtig antworten, sonst wartet der Film
 const fv=P.slice(0,ti).find(b=>b.frage&&b.nr==vorher);await geh(vorher);
 if(fv){await p.getByRole('button',{name:'Lösung',exact:true}).waitFor({timeout:20000});await p.waitForTimeout(700);await zieh(p,fv.fen,fv.frage.m)}
 await p.getByRole('button',{name:'Ja, zeigen',exact:true}).waitFor({timeout:40000});await p.waitForTimeout(400);
 const mt=await bild('tiefer');pruef(/Vertiefung für Stufe 1600/.test(mt.letzt)&&mt.knoepfe.includes('Nein, weiter'),'Frage vor der Vertiefung fehlt: '+mt.letzt);
 if(cs=='light'){await p.getByRole('button',{name:'Ja, zeigen',exact:true}).click();await p.waitForFunction(t=>document.querySelector('#talk').textContent.includes(t),erstT.text.slice(0,40),{timeout:20000}).catch(()=>{});
  await p.waitForTimeout(500);const m=await bild('tiefer-ja');pruef(m.zeile.startsWith(P[ti].k),`nach Ja nicht im Teil „${P[ti].k}“: ${m.zeile}`)}
 else{await p.getByRole('button',{name:'Nein, weiter',exact:true}).click();await p.waitForFunction(t=>document.querySelector('#talk').textContent.includes(t),P.slice(ti).find(x=>x.teil!==P[ti].teil).tiefer?'Vertiefung für Stufe':nachT.text.slice(0,40),{timeout:20000}).catch(()=>{});
  // Die Wahl gilt je Teil: Folgt gleich die nächste Vertiefung, fragt die App dort erneut (dann deren Titel in der Frage)
  const nt=P.slice(ti).find(x=>x.teil!==P[ti].teil),ziel=nt.tiefer?nt:nach;
  await p.waitForTimeout(500);const m=await bild('tiefer-nein');pruef(m.zeile.startsWith(ziel.k)&&(!nt.tiefer||m.letzt.includes(`„${nt.k}“`)),`nach Nein nicht bei „${ziel.k}“: ${m.zeile}`)}
 for(const b of FR){const F=b.frage,n=`f${b.nr}`;
  await geh(b.nr);await p.getByRole('button',{name:'Lösung',exact:true}).waitFor({timeout:20000});await p.waitForTimeout(700);await bild(n+'-frage');
  // verlockender Fehlzug
  const ws=Object.keys(F.w||{})[0],fz=ws||fehlzug(F),[grund,folge]=ws?[].concat(F.w[ws]):[F.sonst,null];
  pruef(fz&&!Object.keys(F.ok||{}).includes(fz)&&fz!=F.m,`Frage ${b.nr}: kein Fehlzug`);
  await zieh(p,b.fen,fz);await p.waitForTimeout(900);const mf=await bild(n+'-fehler');
  pruef((await texte(p)).includes(grund.slice(0,40)),`Frage ${b.nr}, ${fz}: Grund fehlt (${mf.letzt})`);
  if(folge){await p.waitForTimeout(Math.max(0,lesezeit(grund)+400-900)+folge.trim().split(/\s+/).length*1100);await bild(n+'-widerlegung');await p.waitForTimeout(1600)}
  else await p.waitForTimeout(lesezeit(grund)+600);
  // richtig
  await zieh(p,b.fen,F.m);await p.waitForTimeout(1500);const mr=await bild(n+'-richtig');
  pruef((await texte(p)).includes('Richtig.'),`Frage ${b.nr}, ${F.m}: „Richtig.“ fehlt (${mr.letzt})`)}
 await ctx.close()}
await br.close();if(befund.length)console.log('BEFUND\n'+befund.join('\n'));console.log(fehler?`${fehler} Fehler`:'alles sichtbar');process.exit(fehler?1:0);
