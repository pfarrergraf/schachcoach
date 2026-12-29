// VT.6 Browserprüfung (nicht im Gate): Englund-Lektion → Namenszeile → Karte → „Möchtest du mehr wissen?“ → ein Weg, durchgespielt bis zurück
// in die Auswahl (erste Frage absichtlich falsch, sonst zufällig bzw. der genannte gesuchte Zug). Misst: Brett ganz sichtbar, letzte Blase
// im sichtbaren Teil von #talk (nach 1,5 s), Höhe des Verlaufs mit und ohne Leiste der Vorführung, Sackgasse (25 Takte ohne Änderung).
// Server vorher: python3 -m http.server 8979 --bind 127.0.0.1. Aufruf: node tests/vt-sicht.mjs "Fallen und Matts" [tiefer=1] [Schritte=600]
// (PW = Pfad zu playwright/index.mjs, CHROME = headless-shell, PORT, H = Höhe des Fensters, Standard 844; Bilder nach /tmp/vt6)
import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';import {mkdirSync} from 'node:fs';
mkdirSync('/tmp/vt6',{recursive:true});const PORT=process.env.PORT||8979;
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const p=await b.newPage({viewport:{width:390,height:+(process.env.H||844)}});
p.on('pageerror',e=>console.log('PAGEERR',e.message));
p.on('console',m=>{if(m.type()=='error')console.log('CONSOLE',m.text().slice(0,200))});
const st=()=>p.evaluate(()=>{const v=e=>e&&e.offsetParent!==null&&!e.hidden;const T=document.querySelector('#talk'),bd=document.querySelector('#board').getBoundingClientRect();
 const last=[...T.children].filter(v).pop();const lr=last?.getBoundingClientRect(),tr=T.getBoundingClientRect();
 const sicht=!last||(lr.bottom<=Math.min(innerHeight,tr.bottom)+9&&lr.top>=Math.max(0,tr.top)-1);
 const tk=document.querySelector('#task');
 return {btn:[...document.querySelectorAll('#side button,#acts button,#talk button,dialog button')].filter(v).map(e=>e.textContent.trim()).filter(x=>x&&!/^(Heute|Eröffnungen|Taktik|Partie|Fortschritt)$/.test(x)),
  name:v(document.querySelector('#vtname'))?document.querySelector('#vtname').textContent:'',task:v(tk)?tk.textContent.trim().slice(0,80):'',
  brett:[Math.round(bd.top),Math.round(bd.bottom)],brettSicht:bd.top>=-1&&bd.bottom<=innerHeight+1,letzt:last?last.textContent.trim().slice(0,120):'',sicht,lb:lr?Math.round(lr.bottom):0,
  dlg:!!document.querySelector('dialog[open]'),th:Math.round(Math.min(innerHeight,tr.bottom)-Math.max(bd.bottom,tr.top)),zgl:!!document.querySelector('#zgl:not([hidden])')}});
const klick=async n=>{await p.getByRole('button',{name:n,exact:true}).first().click()};
async function zuMehr(){
 const L=LESSONS.find(l=>l.id=='englund');const Z=zuege(L.line.map(x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m)).filter(z=>z.farbe=='w');let zi=0;
 await p.goto('http://127.0.0.1:'+PORT+'/');await p.waitForTimeout(2500);
 await p.getByRole('button',{name:'Eröffnungen'}).click();await p.waitForTimeout(1000);
 await p.locator('text=Damengambit0 von').first().click();await p.waitForTimeout(1000);
 await p.locator('[data-l=englund]').first().click();await p.waitForTimeout(2000);
 let karteGesehen='';
 for(let i=0;i<40;i++){const s=await st();const wart=s.task&&!s.btn.some(x=>/^(Weiter|Los geht’s)$/.test(x));
  if(s.name&&wart&&karteGesehen!=s.name+zi){karteGesehen=s.name+zi;await p.locator('#vtname').click();await p.waitForTimeout(1200);const has=await p.locator('[data-vtm]').count();
   const s2=await st();console.log('KARTE',i,s.name,'| task',s.task,'| mehr',has);await p.screenshot({path:`/tmp/vt6/karte-${i}.png`});
   if(has){await p.locator('[data-vtm]').click();await p.waitForTimeout(1500);return true}
   await p.keyboard.press('Escape');await p.waitForTimeout(400);continue}
  if(wart&&zi<Z.length){const z=Z[zi++];console.log('ZUG',z.san);await spiele(z.from,z.to);continue}
  const nx=s.btn.find(x=>/^(Weiter|Los geht’s|Start|Verstanden)$/.test(x));
  console.log('S',i,JSON.stringify(s).slice(0,200));
  if(nx)await klick(nx);await p.waitForTimeout(1000)}
 return false}
async function brettFen(turn='w'){return p.evaluate(t=>{const el=document.querySelector('#board');const g=[...Array(8)].map(()=>Array(8).fill(''));
 for(const d of el.querySelectorAll('.pc')){const m=d.style.transform.match(/translate\((-?[\d.]+)%,\s*(-?[\d.]+)%\)/);if(!m)continue;const x=Math.round(m[1]/100),y=Math.round(m[2]/100);const tt=d.style.backgroundImage.match(/pieces\/(\w)(\w)\.svg/);if(tt&&g[y])g[y][x]=tt[1]=='w'?tt[2]:tt[2].toLowerCase()}
 return g.map(r=>{let s='',n=0;for(const c of r){if(!c)n++;else{if(n)s+=n;n=0;s+=c}}return s+(n||'')}).join('/')},turn)}
async function tap(sq,flip=false){const r=await p.locator('#board').boundingBox();let x=sq.charCodeAt(0)-97,y=8-+sq[1];if(flip){x=7-x;y=7-y}await p.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)}
async function spiele(from,to,flip=false){await tap(from,flip);await p.waitForTimeout(250);await tap(to,flip);await p.waitForTimeout(900)}
function zuege(sans){const c=new Chess();return sans.map(s=>{const m=c.move(s);return {san:m.san,from:m.from,to:m.to,farbe:m.color}})}
const weg=process.argv[2], tief=+(process.argv[3]||1), MAXS=+(process.argv[4]||160);
const DE={S:'N',L:'B',T:'R',D:'Q',K:'K'};const en=s=>s.replace(/^[SLTDK]/,c=>DE[c]).replace(/=([SLTD])/,(m,c)=>'='+DE[c]);
const gesucht=new Map();let falsch=0,tiefer=0;const log=[];const funde=[];
async function frage(){return p.evaluate(async()=>{const {Chess}=await import('/chess.js');const el=document.querySelector('#board');
 const a=[...el.querySelectorAll('.co')].find(e=>e.textContent=='a');const flip=a&&a.getBoundingClientRect().left>el.getBoundingClientRect().left+el.getBoundingClientRect().width/2;
 const g=[...Array(8)].map(()=>Array(8).fill(''));
 for(const d of el.querySelectorAll('.pc')){const m=d.style.transform.match(/translate\((-?[\d.]+)%,\s*(-?[\d.]+)%\)/);if(!m)continue;let x=Math.round(m[1]/100),y=Math.round(m[2]/100);if(flip){x=7-x;y=7-y}const t=d.style.backgroundImage.match(/pieces\/(\w)(\w)\.svg/);if(t&&g[y])g[y][x]=t[1]=='w'?t[2]:t[2].toLowerCase()}
 const pl=g.map(r=>{let s='',n=0;for(const c of r){if(!c)n++;else{if(n)s+=n;n=0;s+=c}}return s+(n||'')}).join('/');const side=flip?'b':'w';
 let c;try{c=new Chess(pl+' '+side+' - - 0 1')}catch(e){return {pl,side,flip,ms:[]}}
 return {pl,side,flip,ms:c.moves({verbose:true}).map(m=>({san:m.san,from:m.from,to:m.to}))}})}
console.log('mehr',await zuMehr());
await klick(weg);await p.waitForTimeout(1200);
const H=[];let vorher='',gleich=0,letzteFrage='';
for(let i=0;i<MAXS;i++){
 const s=await st();
 H.push([s.th,s.zgl,!!s.task]);
 const sig=JSON.stringify([s.btn,s.task,s.letzt]);
 if(sig==vorher)gleich++;else gleich=0;vorher=sig;
 if(s.letzt&&!log.includes(s.letzt)){log.push(s.letzt);console.log(i+' '+(s.sicht?'OK ':'UNSICHTBAR ')+'|'+s.task+'| '+s.letzt)}
 if(!s.brettSicht)funde.push('Brett nicht ganz sichtbar bei: '+s.letzt);
 if(!s.sicht&&s.letzt){await p.waitForTimeout(1500);const s3=await st();if(!s3.sicht&&s3.letzt==s.letzt){funde.push('Satz nicht sichtbar (nach 1,5 s): '+s.letzt+' lb='+s3.lb);await p.screenshot({path:`/tmp/vt6/${weg}-unsicht-${i}.png`})}}
 if(s.task&&s.task!=letzteFrage){letzteFrage=s.task;const B=await p.evaluate(()=>[...document.querySelectorAll('#talk > *')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect(),t=document.querySelector('#talk').getBoundingClientRect();return (r.top>=t.top-1&&r.bottom<=t.bottom+9?'[sichtbar] ':'[verdeckt] ')+e.textContent.trim().slice(0,90)}));console.log('FRAGE',s.task,JSON.stringify(B));await p.screenshot({path:`/tmp/vt6/${weg}-frage-${i}.png`})}
 if(i%20==0)console.log('T',i,JSON.stringify(s.btn),s.task);
 if(s.task=='Was möchtest du sehen?'&&i>2){console.log('ZURUECK IN AUSWAHL nach',i);await p.screenshot({path:`/tmp/vt6/${weg}-ende.png`});break}
 const t=s.btn;
 if(t.includes('Hier weiter vertiefen')&&tiefer<tief){tiefer++;console.log('>> tiefer');await klick('Hier weiter vertiefen');await p.waitForTimeout(1200);continue}
 if(t.includes('Weiter')){await p.screenshot({path:`/tmp/vt6/${weg}-${i}.png`});await klick('Weiter');await p.waitForTimeout(900);continue}
 if(t.includes('Zurücknehmen')){console.log('>> Zurücknehmen');await klick('Zurücknehmen');await p.waitForTimeout(1000);continue}  // Coach-Partie nach einem Fehler
 if(t.includes('Noch eine Runde')){console.log('>> Noch eine Runde angeboten; wähle Zur Auswahl');await p.screenshot({path:`/tmp/vt6/${weg}-noch.png`});await klick('Zur Auswahl');await p.waitForTimeout(1000);continue}
 if(t.includes('Noch einmal')&&!t.includes('Weiter')){console.log('>> Noch einmal angeboten; wähle Zur Auswahl');await p.screenshot({path:`/tmp/vt6/${weg}-noch.png`});await klick('Zur Auswahl');await p.waitForTimeout(1000);continue}
 if(s.task&&!t.includes('⏸︎')&&!t.includes('▶︎')){ // Zug erwartet?
  const F=await frage();if(!F.ms.length){await p.waitForTimeout(800);continue}
  const txt=await p.evaluate(()=>document.querySelector('#talk').textContent);const mm=[...txt.matchAll(/Gesucht war:?\s*([SLTDK]?[a-h]?[1-8]?x?[a-h][1-8](=[SLTD])?[+#]?|O-O(-O)?)/g)].pop();
  let z=gesucht.get(F.pl);if(!z&&falsch<1){z=F.ms.find(m=>!/x|\+/.test(m.san)&&!/^K/.test(m.san))||F.ms[0];falsch++;console.log('>> spiele absichtlich falsch',z.san)}
  if(!z){z=F.ms[Math.floor(Math.random()*F.ms.length)];console.log('>> spiele zufällig',z.san)}else if(gesucht.has(F.pl))console.log('>> spiele gesucht',z.san);
  await tap(z.from,F.flip);await p.waitForTimeout(250);await tap(z.to,F.flip);await p.waitForTimeout(1300);
  const txt2=await p.evaluate(()=>document.querySelector('#talk').textContent);const m2=[...txt2.matchAll(/(?:Gesucht war:?|Richtig ist)\s*(\S+?)[.,\s]/g)].pop();
  if(m2){const san=en(m2[1]);const ok=F.ms.find(m=>m.san==san);if(ok)gesucht.set(F.pl,ok)}
  continue}
 if(gleich>25){funde.push('Sackgasse? gleicher Stand 25 Takte: '+sig);await p.screenshot({path:`/tmp/vt6/${weg}-sack.png`});break}
 await p.waitForTimeout(700)}
await p.screenshot({path:`/tmp/vt6/${weg}-schluss.png`});
const hz=H.filter(h=>h[1]).map(h=>h[0]),ho=H.filter(h=>!h[1]).map(h=>h[0]);console.log('HOEHE mit Leiste min/max',Math.min(...hz),Math.max(...hz),'ohne',Math.min(...ho),Math.max(...ho),'n',hz.length,ho.length);
console.log('FUNDE',JSON.stringify([...new Set(funde)],null,1));console.log('Endstand',JSON.stringify(await st()));
await b.close();
