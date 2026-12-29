// KZ.9 Browserprüfung (nicht im Gate): eine Lektion der Stufe 2 von der Startseite bis zum Schlusssatz – Zeigen Satz für Satz (der Pfeil
// oben links bleibt sichtbar, also jederzeit hinaus), zusammen (Satz nur im Kasten), allein (beim ersten allein ein Fehlversuch: Hinweis
// statt nur „Versuch es noch einmal.“), kleines Spiel (ein Schlag mit Rückmeldung und Zähler, dann aufhören, Satz zum Ergebnis), Schluss.
// Geprüft dazu: Tippflächen >= 56 px, Brett und Knöpfe ganz im Bild, Schema hell bzw. dunkel, die alte Frage bleibt nicht stehen.
// Server vorher: python3 -m http.server 8983 --bind 127.0.0.1. Aufruf: node tests/kz9-sicht.mjs <lektion> [hell|dunkel] [breite höhe].
// Bilder nach /tmp/kz9-<lektion>-*.png. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const ID=process.argv[2]||'gedeckt-1',U='http://127.0.0.1:8983/',farbe=process.argv[3]=='dunkel'?'dark':'light',W=+process.argv[4]||390,H=+process.argv[5]||800,fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:W,height:H},colorScheme:farbe,serviceWorkers:'block'});
const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));
const warte=ms=>p.waitForTimeout(ms),bild=n=>p.screenshot({path:`/tmp/kz9-${ID}-${n}-${farbe}-${W}.png`});
const knopf=t=>p.locator(`#acts button:text-is("${t}")`),talk=()=>p.locator('#talk').innerText(),kasten=()=>p.locator('#task').innerText();
const ZUG=JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null,zeichen:'stern'},{id:'zkind',name:'Kind A',gruppe:'k8',zeichen:'mond'}],akt:'zkind'});
async function ansicht(name){const r=await p.evaluate(()=>{const d=document.documentElement;
  const kn=[...document.querySelectorAll('#acts button')].filter(e=>e.offsetParent).map(e=>{const b=e.getBoundingClientRect();return{t:e.textContent.trim().slice(0,20),h:Math.round(b.height),u:Math.round(b.bottom)}});
  const bg=getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0,3).map(Number);
  return{sw:d.scrollWidth,cw:d.clientWidth,kn,hell:(bg[0]*299+bg[1]*587+bg[2]*114)/1000,brett:Math.round(document.querySelector('#board').getBoundingClientRect().bottom)}});
 ok(r.sw<=r.cw,`${name}: nichts ragt seitlich heraus (${r.sw}/${r.cw})`);
 const klein=r.kn.filter(x=>x.h<56),unten=r.kn.filter(x=>x.u>H);ok(!klein.length,`${name}: Tippflächen >= 56 px${klein.length?' – zu klein: '+klein.map(x=>x.t+' '+x.h).join(', '):''}`);
 ok(r.brett<=H&&!unten.length,`${name}: Brett und Knöpfe ganz im Bild (Brett bis ${r.brett}${unten.length?', Knöpfe bis '+unten.map(x=>x.u).join(','):''})`);
 ok(farbe=='dark'?r.hell<100:r.hell>150,`${name}: Schema ${farbe} (Hintergrund ${Math.round(r.hell)})`);await bild(name)}
const feld=async(sq,side)=>{const r=await p.locator('#board').boundingBox(),q=r.width/8,x='abcdefgh'.indexOf(sq[0]),y=8-+sq[1];return side=='w'?[r.x+(x+.5)*q,r.y+(y+.5)*q]:[r.x+(7-x+.5)*q,r.y+(7-y+.5)*q]};
const tippe=async(sq,s)=>{const[x,y]=await feld(sq,s);await p.mouse.click(x,y);await warte(150)};
// ein Zug bzw. Felder, richtig oder falsch (falsch: ein Zug außerhalb der Lösung bzw. ein Feld mit Figur außerhalb der Lösung)
async function loese(s,art,richtig=true){
 if(art==='zug'){await knopf('Später weiter').waitFor({timeout:30000});await warte(200);
  const m=await p.evaluate(async([fen,ziel,richtig])=>{const {Chess}=await import('/chess.js');const o=t=>t.replace(/[+#?!]/g,''),l=new Chess(fen).moves({verbose:true});
   const x=richtig?l.find(m=>o(m.san)==o(ziel[0])):l.find(m=>!ziel.map(o).includes(o(m.san))&&!m.promotion);return[x.from,x.to]},[s.fen,s.ziel,richtig]);
  await tippe(m[0],s.seite);await tippe(m[1],s.seite);return}
 await knopf('Prüfen').waitFor({timeout:30000});await warte(200);
 const f=richtig?s.ziel:[await p.evaluate(async([fen,ziel])=>{const {Chess}=await import('/chess.js');return new Chess(fen).board().flat().filter(Boolean).map(x=>x.square).find(q=>!ziel.includes(q))},[s.fen,s.ziel])];
 for(const q of f)await tippe(q,s.seite);await knopf("Prüfen").click()}

await p.goto(U);await warte(1500);
const ROH=await p.evaluate(async()=>(await fetch('/kinder/stufen/2.json')).json()),L=ROH.l.find(x=>x.id===ID);if(!L){console.log('keine Lektion '+ID);process.exit(2)}
const k8=v=>typeof v=='string'?v:v?.k8,fertig=Object.fromEntries(ROH.l.slice(0,ROH.l.indexOf(L)).map(x=>[x.id,'2026-12-28']));
await p.evaluate(([z,f])=>{localStorage.clear();localStorage.setItem('sc-zugaenge',z);sessionStorage.setItem('sc-zugang-da','1');
 localStorage.setItem('sc-kinder@zkind',JSON.stringify({v:1,einstieg:'ja',pruefung:{z:{},ergebnis:{stufe:2,kann:[],ueben:[],satz:''}},stufe:2,fertig:f}))},[ZUG,fertig]);
await p.reload();await warte(2500);
const los=await p.locator('.kz-los').innerText();ok(los.includes(k8(L.titel)),`Start: großer Knopf nennt „${k8(L.titel)}“ (${los.replace(/\n/g,' / ')})`);
// mitten in den Blasen des Zeigens über den Pfeil oben links hinaus: Startseite, nichts abgehakt, derselbe nächste Schritt
await p.click('[data-kz=los]');await warte(1500);ok(!(await knopf('Weiter').count()),'Zeigen läuft noch (kein Weiter)');await p.click('#back');await warte(1500);
{const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('sc-kinder@zkind')));ok(await p.locator('.kz-los').isVisible()&&!st.fertig[ID],'Pfeil oben links mitten im Zeigen: Startseite, Lektion nicht abgehakt');
 ok((await p.locator('.kz-los').innerText())===los,'danach derselbe nächste Schritt')}
await p.click('[data-kz=los]');await warte(800);ok(await p.locator('#stage').isVisible(),'Lektion auf der Bühne');
const art=s=>s.aufgabe||(typeof s.ziel=='number'||s.wahl?'wahl':null);let erstesAllein=true,vorige='';
for(const[i,s]of L.schritte.entries()){const nr=`Schritt ${i+1} (${s.art})`;
 if(s.art==='zeig'){await warte(600);ok(await p.locator('#back').isVisible(),`${nr}: Pfeil oben links sichtbar, während die Blasen kommen`);
  ok(!(await kasten()).trim(),`${nr}: kein Aufgabenkasten beim Zeigen`+((await kasten()).trim()?' – '+(await kasten()):''));
  await knopf('Weiter').waitFor({timeout:40000});const bl=await p.locator('#talk p').evaluateAll(l=>l.map(e=>{const x=e.cloneNode(true);x.querySelectorAll('button').forEach(k=>k.remove());return x.textContent.trim()}));
  ok(bl.every(t=>t.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/).length<=2),`${nr}: höchstens zwei Sätze je Blase (${bl.length} Blasen)`);
  ok(bl.join(' ').replace(/\s+/g,' ').includes(k8(s.text).split(/(?<=[.!?])\s+/).at(-1).trim()),`${nr}: letzter Satz des Zeigens steht da`);
  await ansicht(`${i+1}-zeig`);console.log('     Blasen: '+bl.join(' ‖ '))}
 else if(s.art==='spiel'){const ende=p.locator('#acts button').filter({hasText:/Ich höre auf|Spiel beenden/});await ende.first().waitFor({timeout:30000});
  const k=await kasten();ok(k.includes(k8(s.text).slice(0,25))&&/Geholt/.test(k),`${nr}: Kasten zeigt Ziel und Zähler – ${k.replace(/\n/g,' / ')}`);
  ok(!vorige||!k.includes(vorige.slice(0,25)),`${nr}: die alte Frage ist weg`);await ansicht(`${i+1}-spiel`);
  // ein Schlag, wenn es einen gibt (den wertvollsten), sonst irgendein Zug
  const m=await p.evaluate(async s=>{const {Chess}=await import('/chess.js');const g=new Chess(s.fen),w={p:1,n:3,b:3,r:5,q:9};if(g.turn()!==s.seite)return null;
   const l=g.moves({verbose:true}).sort((a,b)=>(w[b.captured]||0)-(w[a.captured]||0));return l[0]&&[l[0].from,l[0].to,l[0].captured||'']},s);
  if(m){await tippe(m[0],s.seite);await tippe(m[1],s.seite);await warte(2500);const t=await talk(),k2=await kasten();
   if(m[2])ok(/das sind \d/.test(t),`${nr}: Schlag ${m[0]}-${m[1]} mit Rückmeldung – ${t.replace(/\n/g,' / ')}`);
   ok(/Geholt:\s\d/.test(k2)&&/Noch\s\d+\sZ/.test(k2),`${nr}: Zähler – ${k2.replace(/\n/g,' / ')}`);await ansicht(`${i+1}-spiel-zug`)}
  else console.log('     (Gegner zieht zuerst, kein eigener Zug)');
  await ende.first().click({timeout:30000});await warte(2500);const t=await talk();ok(/Punkte? geholt|nichts geholt|Nichts|verloren|heil/i.test(t),`${nr}: Satz zum Ergebnis – ${t.replace(/\n/g,' / ')}`);
  ok(!(await kasten()).trim(),`${nr}: Kasten nach dem Spiel leer`);await ansicht(`${i+1}-spiel-ende`)}
 else{const a=art(s)||await p.evaluate(async s=>(await import('/kinder/lauf.js')).eingabeArt(s),s);
  if(a==='wahl')await knopf(k8(s.wahl[0])).waitFor({timeout:30000});else await (a==='felder'?knopf('Prüfen'):knopf('Später weiter')).waitFor({timeout:30000});await warte(300);
  const k=await kasten(),t=await talk(),satz=k8(s.text).slice(0,30);ok(k.includes(satz),`${nr}: Frage im Kasten – ${k.replace(/\n/g,' / ')}`);
  ok(!t.includes(satz),`${nr}: Frage nicht noch einmal als Blase`);ok(!vorige||!k.includes(vorige.slice(0,25)),`${nr}: die alte Frage ist weg`);
  await ansicht(`${i+1}-${s.art}-${a}`);
  if(s.art==='allein'&&erstesAllein){erstesAllein=false;await loese(s,a,false);await warte(1200);const tf=await talk();
   ok(tf.replace(/Versuch es noch einmal\./,'').trim().length>10,`${nr}: erster Fehlversuch mit Hinweis – ${tf.replace(/\n/g,' / ')}`);await ansicht(`${i+1}-fehlversuch`)}
  await loese(s,a);await warte(900);const tr=await talk();ok(/Richtig/.test(tr)&&!/Richtig\. (Richtig|Gut|Genau|Stimmt)/.test(tr),`${nr}: richtig – ${tr.replace(/\n/g,' / ')}`);
  ok(!(await kasten()).trim(),`${nr}: Kasten nach der Antwort leer`);vorige=k8(s.text);await ansicht(`${i+1}-${s.art}-richtig`)}
 await knopf('Weiter').click({timeout:40000});await warte(500)}
await p.locator('#talk:has-text("Heute hast du gelernt")').waitFor({timeout:20000});const ts=await talk();
ok(ts.includes(k8(L.ziel).replace(/[.!]$/,'')),'Schlusssatz – '+ts.replace(/\n/g,' / '));ok(!/[.!?]\./.test(ts),'Schlusssatz ohne doppeltes Satzzeichen');await ansicht('ende');
await knopf('Zum Start').click();await warte(1200);
const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('sc-kinder@zkind')));ok(/^\d{4}-\d\d-\d\d$/.test(st.fertig[ID]||''),'Lektion abgehakt');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles gut');process.exit(fehler.length?1:0);
