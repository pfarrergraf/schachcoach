// GG.7 Browserprobe des Göring-Kurses (nicht im Gate): Übung im Film richtig (Schritt 2 und 11), mit Fehler und zweitem Versuch (14), Überspringen (24),
// Neuladen mit erhaltenem Stand, Film-Ende (111) mit Stand-Karte .gst (Fallen und Äste aufgeklappt), „Welches Muster?“ (7 Knöpfe + Überspringen).
// Misst Brett, letzte Blase (bei der Musterfrage reicht die Zeile, bei der Karte ihr Kopf), Knöpfe, waagrechtes Scrollen. Brett und Übung liest die Probe über
// abgefangene Antworten von app.js und kurse-lauf.js (globalThis.__B, __U), das Repo bleibt unverändert; richtige Züge: Leitweg U.leit, sonst z[0] des Baums.
// Server vorher: python3 -m http.server 9003 --bind 127.0.0.1. Aufruf: PORT=9003 node tests/goering-sicht.mjs (GROESSEN=390x800,412x790 SCHEMA=light,dark)
// Bilder nach /tmp/goering-sicht/<B>x<H>-<schema>-<schritt>.png
import {mkdirSync,readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const W=fileURLToPath(new URL('../',import.meta.url));
const {Chess}=await import(W+'chess.js');const Ku=await import(W+'kurse.js');const S=await import(W+'kapitel/goering-stand.js');
const lies=n=>JSON.parse(readFileSync(W+n,'utf8'));const K=lies('kurse/e-goering.json'),G=S.mitZiel(S.baue(lies('kurse/plan/goering.json'),K));
const PORT=process.env.PORT||9003,URL0=`http://127.0.0.1:${PORT}/index.html`,OUT='/tmp/goering-sicht';mkdirSync(OUT,{recursive:true});
const {chromium}=await import(process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const br=await chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const GROESSEN=(process.env.GROESSEN||'390x800,412x790').split(',').map(g=>g.split('x').map(Number)),SCHEMA=(process.env.SCHEMA||'light,dark').split(',');
let fehler=0;const befund=[];
const mess=p=>p.evaluate(()=>{const v=e=>e&&e.offsetParent!==null&&!e.hidden,bd=document.querySelector('#board').getBoundingClientRect(),T=document.querySelector('#talk');
 const last=[...T.children].filter(v).pop(),lr=last?.getBoundingClientRect(),tr=T.getBoundingClientRect(),g=T.querySelector('.gst');
 return{brett:bd.top>=-1&&bd.bottom<=innerHeight+1&&bd.left>=-1&&bd.right<=innerWidth+1,blase:!last||(lr.bottom<=Math.min(innerHeight,tr.bottom)+9&&lr.top>=Math.max(0,tr.top)-1),
  knoepfe:[...document.querySelectorAll('#acts button')].filter(v).map(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0&&r.right<=innerWidth+1&&r.left>=-1?b.textContent:'!'+b.textContent}),
  quer:document.documentElement.scrollWidth<=innerWidth+1,gst:g?(r=>({l:Math.round(r.left),r:Math.round(r.right),w:innerWidth,inner:g.scrollWidth<=g.clientWidth+1,top:r.top<tr.bottom-60}))(g.getBoundingClientRect()):null,
  zeile:document.querySelector('#line')?.textContent||'',letzt:last?.textContent.slice(0,110)||''}});
const texte=p=>p.evaluate(()=>document.querySelector('#talk').textContent);
const feld=async(p,sq)=>{const r=await p.locator('#board').boundingBox(),f=sq.charCodeAt(0)-97,z=+sq[1]-1,s=Math.min(r.width,r.height)/8;return[r.x+(f+.5)*s,r.y+(7-z+.5)*s]};
const zieh=async(p,fen,s)=>{const m=new Chess(fen).move(s);for(const q of[m.from,m.to]){const[x,y]=await feld(p,q);await p.mouse.click(x,y);await p.waitForTimeout(200)}
 if(m.promotion){await p.waitForTimeout(300);await p.getByRole('button',{name:/Dame/}).click().catch(()=>{})}return m};
const richtig=(fen,leit)=>{const k=G.N[Ku.epd(fen)];return leit||k?.z?.[0]?.san||k?.gesund?.[0]?.san||null};
// klarer Fehler: Figur auf ein angegriffenes Feld, nicht gesund, nicht im Baum
const falsch=fen=>{const k=G.N[Ku.epd(fen)],gut=new Set([...(k?.gesund||[]),...(k?.z||[])].map(g=>g.san));
 for(const m of new Chess(fen).moves({verbose:true})){if(gut.has(m.san)||m.captured||m.piece=='p'||m.piece=='k'||m.san.startsWith('O'))continue;const c=new Chess(fen);c.move(m.san);
  if(c.moves({verbose:true}).some(x=>x.to==m.to))return m.san}return null};
// wartet, bis die App etwas will: Zug (can), Muster-Frage, Weiter, Knöpfe nach dem Film
const lage=p=>p.evaluate(()=>{const b=globalThis.__B,ks=[...document.querySelectorAll('#acts button')].filter(e=>e.offsetParent).map(e=>e.textContent);
 const u=globalThis.__U,f=b?.game.fen();return{zug:!!(b?.can&&u&&!u.ende&&b.game.turn()=='w'&&f==u.fen),fen:f,leit:u&&f?u.leit.get(globalThis.__epd(f))||null:null,ks}});
async function warte(p,was,ms=45000){const t=Date.now();while(Date.now()-t<ms){const l=await lage(p);
  if(was.includes('zug')&&l.zug)return['zug',l];if(was.includes('muster')&&l.ks.includes('Der Läufer nach c4'))return['muster',l];
  if(was.includes('weiter')&&l.ks.length==1&&l.ks[0]=='Weiter')return['weiter',l];if(was.includes('ende')&&l.ks.includes('Fertig'))return['ende',l];
  await p.waitForTimeout(250)}return[null,await lage(p)]}
for(const[w,h]of GROESSEN)for(const cs of SCHEMA){const tag=`${w}x${h}-${cs}`;
 const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:cs,serviceWorkers:'block'});
 await ctx.route('**/app.js',async r=>{const res=await r.fetch();const t=(await res.text()).replace("B=new Board($('#board'))","B=globalThis.__B=new Board($('#board'))");await r.fulfill({response:res,body:t})});
 await ctx.route('**/kurse-lauf.js',async r=>{const res=await r.fetch();const t=(await res.text()).replace('hush();talk.replaceChildren();ctx.wert?.(null);B.can=null;B.set(U.fen','globalThis.__U=U;globalThis.__epd=Ku.epd;hush();talk.replaceChildren();ctx.wert?.(null);B.can=null;B.set(U.fen');await r.fulfill({response:res,body:t})});
 const p=await ctx.newPage();p.on('pageerror',e=>{fehler++;befund.push(`${tag}: pageerror ${e.message}`);console.log('PAGEERR',tag,e.message)});
 p.on('console',m=>{if(m.type()=='error'&&!/favicon|404/.test(m.text()))console.log('CONSOLE',tag,m.text().slice(0,160))});
 const pruef=(ok,was)=>{if(!ok){fehler++;befund.push(`${tag}: ${was}`);console.log('FEHL',tag,was)}};
 const bild=async(n,muss={})=>{await p.screenshot({path:`${OUT}/${tag}-${n}.png`});const m=await mess(p);const ok=m.brett&&(m.blase||m.gst&&m.gst.top||m.knoepfe.length==8&&m.zeile.startsWith('Welches Muster passt hier?'))&&m.quer&&!m.knoepfe.some(k=>k[0]=='!')&&(!m.gst||(m.gst.l>=0&&m.gst.r<=m.gst.w&&m.gst.inner));
  pruef(ok,`${n} passt nicht ${JSON.stringify(m)}`);console.log(ok?'ok  ':'FEHL',`${tag}-${n}`,JSON.stringify(m));return m};
 const geh=async nr=>{await p.evaluate(h=>location.hash=h,Ku.link(K,nr))};
 // eine Übung im Film durchspielen; modus: 'richtig' | 'fehler' | 'ueberspringen'
 const uebe=async(n,modus)=>{let erst=true,muster=false,zuege=0;
  for(let i=0;i<40;i++){const[art,l]=await warte(p,['zug','muster','weiter','ende']);
   if(!art){pruef(false,`${n}: hängt (${JSON.stringify(l.ks)})`);await bild(n+'-haengt');return}
   if(art=='muster'){muster=true;const m=await bild(n+'-muster');pruef(m.knoepfe.length==8,`${n}: Muster-Frage hat ${m.knoepfe.length} Knöpfe`);
    await p.getByRole('button',{name:'Der Läufer nach c4',exact:true}).click();await p.waitForTimeout(400);continue}
   if(art=='weiter'){await bild(n+'-ende');return{muster,zuege}}
   if(art=='ende')return{muster,zuege,filmende:true};
   const fen=l.fen;if(erst){await bild(n+'-start');pruef((await texte(p)).includes(S.SATZ.los),`${n}: „${S.SATZ.los}“ fehlt`)}
   if(modus=='ueberspringen'){await p.getByRole('button',{name:S.SATZ.ueberspringen,exact:true}).click();await p.waitForTimeout(800);await bild(n+'-uebersprungen');return{muster,zuege,ueber:true}}
   if(modus=='fehler'&&erst){const f=falsch(fen);pruef(!!f,`${n}: kein Fehlzug in ${fen}`);console.log(tag,n,'Fehlzug',f,'in',fen);await zieh(p,fen,f);
    const[a2,l2]=await warte(p,['zug'],30000);await bild(n+'-fehler0');await p.waitForTimeout(1200);await bild(n+'-fehler');pruef(a2=='zug'&&l2.fen==fen,`${n}: nach Fehler nicht dieselbe Stellung (${l2.fen})`);
    pruef(/zu viel|Falle|noch einmal|Strafe/.test(await texte(p)),`${n}: kein Fehlersatz`)}
   erst=false;const s=richtig(fen,l.leit);pruef(!!s,`${n}: kein Baumzug in ${fen}`);if(!s)return;await zieh(p,fen,s);zuege++;await p.waitForTimeout(500);if(zuege==1)await bild(n+'-zug1')}
  pruef(false,`${n}: zu viele Schritte`)};
 await p.goto(URL0+Ku.link(K,2));
 const r1=await uebe('u1','richtig');pruef(r1&&!r1.ueber,'u1 nicht fertig');pruef((await texte(p)).match(/Gut\.|Richtig/),'u1: kein „Gut.“');
 await geh(11);const r2=await uebe('u2','richtig');pruef(r2&&!r2.ueber,'u2 nicht fertig');
 await geh(14);const r3=await uebe('u3','fehler');pruef(r3&&!r3.ueber,'u3 nicht fertig');
 await geh(24);await uebe('u3b','ueberspringen');
 // Neuladen: Stand muss erhalten bleiben; Film-Ende (Schritt 111, Übung überspringen) zeigt die Stand-Karte
 const vor=await p.evaluate(()=>JSON.stringify(Object.keys(localStorage)));await p.reload();await p.waitForTimeout(1500);await geh(111);
 const r4=await uebe('u4','ueberspringen');const[a5]=await warte(p,['ende'],40000);pruef(a5=='ende','Film-Ende: keine Knöpfe');await p.waitForTimeout(600);
 const g1=await bild('stand');const gt=await p.locator('#talk .gst').innerText().catch(()=>'');console.log(tag,'gst:',gt.replace(/\n/g,' / ').slice(0,300));
 pruef(/in Arbeit/.test(gt)&&!/Äste: 0 sitzen · 0 in Arbeit/.test(gt),`Stand nach Neuladen leer: ${gt.slice(0,160)}`);pruef(g1.knoepfe.includes('Weiter üben'),'kein „Weiter üben“');
 for(const s of ['Fallen','Äste'])await p.locator('#talk .gst summary',{hasText:s}).click();await p.waitForTimeout(300);
 await p.locator('#talk .gst').evaluate(e=>e.scrollIntoView({block:'start'}));await bild('stand-offen');
 await p.locator('#talk .gst details').last().evaluate(e=>e.scrollIntoView({block:'end'}));await bild('stand-offen-unten');
 if(!r1?.muster&&!r2?.muster&&!r3?.muster)befund.push(`${tag}: Muster-Frage in u1/u2 nicht gekommen`);
 await ctx.close()}
await br.close();if(befund.length)console.log('BEFUND\n'+befund.join('\n'));console.log(fehler?`${fehler} Fehler`:'alles sichtbar');process.exit(fehler?1:0);
