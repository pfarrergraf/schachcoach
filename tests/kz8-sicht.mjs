// KZ.8 Browserprüfung (nicht im Gate): echte Lektionen von KL ohne Probedaten – für die Stufen 0 bis 3 vom Stand nach der Prüfung über die
// Startseite bis in den ersten Schritt der ersten echten Lektion; dazu die Prüfung selbst: Wählen mit großen Antworten und kleinen
// Hilfsknöpfen, Felder mit „Prüfen“, falsche Antwort ruhig (ohne trap) mit Grund vom Brett.
// Server vorher: python3 -m http.server 8983 --bind 127.0.0.1. Aufruf: node tests/kz8-sicht.mjs [hell|dunkel] [breite höhe].
// Bilder nach /tmp/kz8-*.png. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',W=+process.argv[3]||390,H=+process.argv[4]||800,fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:W,height:H},colorScheme:farbe,serviceWorkers:'block'});
const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));const bild=n=>p.screenshot({path:`/tmp/kz8-${n}-${farbe}-${W}.png`});
const warte=ms=>p.waitForTimeout(ms);
const ZUG=JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null,zeichen:'stern'},{id:'zkind',name:'Kind A',gruppe:'k8',zeichen:'mond'}],akt:'zkind'});
await p.goto(U);await warte(1500);
const ROH=await p.evaluate(async()=>Promise.all([0,1,2,3].map(async n=>(await fetch(`/kinder/stufen/${n}.json`)).json())));
const TITEL=['So ziehen die Figuren','Schach, Matt und Sonderregeln','Nichts verschenken','Matt setzen'];

// ---------- Stufen 0 bis 3: Stand nach der Prüfung → Start → erste echte Lektion
for(const n of[0,1,2,3]){const L0=ROH[n].l[0],s0=L0.schritte[0];
 await p.evaluate(([z,n])=>{localStorage.clear();localStorage.setItem('sc-zugaenge',z);sessionStorage.setItem('sc-zugang-da','1');
  localStorage.setItem('sc-kinder@zkind',JSON.stringify({v:1,einstieg:'ja',pruefung:{z:{},ergebnis:{stufe:n,kann:[],ueben:[],satz:''}},stufe:n,fertig:{}}))},[ZUG,n]);
 await p.reload();await warte(2500);
 const satz=await p.locator('#kz-satz').innerText(),los=await p.locator('.kz-los').innerText();
 ok(los.includes(TITEL[n])&&(L0.titel.k8===TITEL[n]||los.includes(L0.titel.k8)),`Stufe ${n}: großer Knopf nennt Stufe und Lektion (${los.replace(/\n/g,' / ')})`);
 ok(!/[.!?]\./.test(satz),`Stufe ${n}: Satz ohne doppeltes Satzzeichen (${satz})`);
 await p.click('[data-kz=los]');await warte(1500);
 const talk=await p.locator('#talk').innerText(),seite=await p.locator('#page').innerText().catch(()=>'');
 ok(await p.locator('#stage').isVisible(),`Stufe ${n}: Lektion auf der Bühne`);ok(!/sehr bald/.test(talk+seite),`Stufe ${n}: kein „Das kommt sehr bald“`);
 ok(talk.includes(s0.text.k8.split(/(?<=[.!?])\s+/)[0]),`Stufe ${n}: erster Schritt der echten Lektion „${L0.id}“`);
 if(n===2)await bild('lektion2')}

// ---------- Prüfung: bis zu acht Aufgaben, jede falsch beantwortet; Wählen und Felder ansehen
await p.evaluate(z=>{localStorage.clear();localStorage.setItem('sc-zugaenge',z);sessionStorage.setItem('sc-zugang-da','1')},ZUG);await p.reload();await warte(2500);
const aufgabe=()=>p.evaluate(async()=>{const P=await import('/kinder/pruefung.js');if(!P.naechste.d){P.laden(await (await fetch('/kinder/pruefung.json')).json());P.naechste.d=1}
 return P.naechste(JSON.parse(localStorage.getItem('sc-kinder@zkind')).pruefung.z)});
const feld=async(sq,side)=>{const r=await p.locator('#board').boundingBox(),q=r.width/8,x='abcdefgh'.indexOf(sq[0]),y=8-+sq[1];return side=='w'?[r.x+(x+.5)*q,r.y+(y+.5)*q]:[r.x+(7-x+.5)*q,r.y+(7-y+.5)*q]};
const tippe=async(sq,s)=>{const[x,y]=await feld(sq,s);await p.mouse.click(x,y);await warte(120)};
await p.click('[data-kz=los]');await warte(400);await p.click('#acts button:text-is("Ein bisschen")');await warte(600);
const gesehen=new Set;let erste=true;
for(let i=0;i<8&&!(gesehen.has('wahl')&&gesehen.has('felder'));i++){const a=await aufgabe();if(!a)break;
 if(erste){ok(a.thema!=='ungedeckt'||/niemandem beschützt/.test(await p.locator('#task').innerText()),'Aufgabe „ungedeckt“ ohne das Wort');erste=false}
 if(a.art==='wahl'&&!gesehen.has('wahl')){const r=await p.locator('#acts button').evaluateAll(l=>l.map(e=>{const b=e.getBoundingClientRect();return{t:e.textContent,w:Math.round(b.width),h:Math.round(b.height),y:Math.round(b.top),fs:parseFloat(getComputedStyle(e).fontSize)}}));
  const n=a.wahl.length,ant=r.slice(0,n),hilf=r.slice(n);
  ok(ant.every(x=>x.w>=ant[0].w-2)&&new Set(ant.map(x=>x.y)).size===n,'Antworten untereinander, gleich breit ('+ant.map(x=>x.w+'@'+x.y).join(',')+')');
  ok(hilf.length>0&&hilf.every(x=>x.fs<ant[0].fs&&x.y>ant.at(-1).y),'Tipp und Später kleiner und darunter ('+hilf.map(x=>x.t+' '+x.fs+'px').join(', ')+')');
  ok(r.every(x=>x.h>=56),'Tippflächen >= 56 px');await bild('wahl')}
 if(a.art==='felder'){const k=await p.locator('#acts button').allInnerTexts();ok(k.includes('Prüfen')&&!k.includes('Fertig'),'Felder: Prüfen ('+k.join('|')+')')}
 // falsch antworten
 if(a.art==='zug'){const m=await p.evaluate(async([fen,ziel])=>{const {Chess}=await import('/chess.js');const g=new Chess(fen),o=s=>s.replace(/[+#]/g,'');const x=g.moves({verbose:true}).find(m=>!ziel.map(o).includes(o(m.san))&&!m.promotion);return[x.from,x.to]},[a.fen,a.ziel]);await tippe(m[0],a.seite);await tippe(m[1],a.seite)}
 else if(a.art==='felder'){const f=await p.evaluate(async([fen,ziel])=>{const {Chess}=await import('/chess.js');const g=new Chess(fen);return g.board().flat().filter(Boolean).map(x=>x.square).find(s=>!ziel.includes(s))},[a.fen,a.ziel]);await tippe(f,a.seite);await p.click('#acts button:has-text("Prüfen")')}
 else await p.click(`#acts button:text-is("${a.wahl[(a.ziel+1)%a.wahl.length].k8}")`);
 await warte(600);gesehen.add(a.art);
 const nein=p.locator('#talk p',{hasText:'Nicht ganz.'}).last();const cls=await nein.getAttribute('class'),t=await nein.innerText();
 ok(/Nicht ganz\./.test(t)&&!/\btrap\b/.test(cls),`falsch (${a.art} ${a.id}): ruhig, ohne Warnzeichen (${cls})`);
 const icon=await nein.evaluate(e=>getComputedStyle(e,'::before').content);ok(icon==='none'||icon==='normal'||icon==='',`falsch (${a.id}): kein Zeichen davor`);
 if(a.art==='felder'&&['ungedeckt','schach','drohung','abwehr'].includes(a.thema))ok(t.split('.').length>2,`falsch (${a.id}): mit Grund – ${t}`);
 if(i<2)await bild('falsch-'+a.art);
 await p.click('#acts button:text-is("Weiter")');await warte(500)}
// Wählen sicher ansehen: Lektion „matt-1“ (Stufe 1, Schritt 2 „zusammen“ mit Antworten); die Prüfung wählt ihre Aufgaben zufällig
{const l1=ROH[1].l,L=l1.find(x=>x.id==='matt-1'),j=L.schritte.findIndex(x=>x.aufgabe==='wahl'),s=L.schritte[j],fertig=Object.fromEntries(l1.slice(0,l1.indexOf(L)).map(x=>[x.id,'2026-12-28']));
 await p.evaluate(([z,f])=>{localStorage.clear();localStorage.setItem('sc-zugaenge',z);sessionStorage.setItem('sc-zugang-da','1');
  localStorage.setItem('sc-kinder@zkind',JSON.stringify({v:1,einstieg:'ja',pruefung:{z:{},ergebnis:{stufe:1,kann:[],ueben:[],satz:''}},stufe:1,fertig:f}))},[ZUG,fertig]);
 await p.reload();await warte(2500);await p.click('[data-kz=los]');await warte(800);
 for(let i=0;i<j;i++){await p.locator('#acts button:text-is("Weiter")').click({timeout:20000});await warte(500)}
 await p.locator(`#acts button:text-is("${s.wahl[0].k8}")`).waitFor({timeout:20000});await warte(300);
 const r=await p.locator('#acts button').evaluateAll(l=>l.map(e=>{const b=e.getBoundingClientRect();return{t:e.textContent,w:Math.round(b.width),h:Math.round(b.height),y:Math.round(b.top),u:Math.round(b.bottom),fs:parseFloat(getComputedStyle(e).fontSize)}}));
 const n=s.wahl.length,ant=r.slice(0,n),hilf=r.slice(n);
 ok(ant.every(x=>x.w>=ant[0].w-2)&&new Set(ant.map(x=>x.y)).size===n,'Lektion: Antworten untereinander, gleich breit ('+ant.map(x=>x.w+'@'+x.y).join(',')+')');
 ok(hilf.length>0&&hilf.every(x=>x.fs<ant[0].fs&&x.y>ant.at(-1).y),'Lektion: Später kleiner und darunter ('+hilf.map(x=>x.t+' '+x.fs+'px').join(', ')+')');
 ok(r.every(x=>x.h>=56&&x.u<=H),'Lektion: Tippflächen >= 56 px, ganz im Bild ('+r.map(x=>x.h+'/'+x.u).join(',')+')');await bild('wahl-lektion');
 await p.click(`#acts button:text-is("${s.wahl[(s.ziel+1)%n].k8}")`);await warte(600);const nein=p.locator('#talk p',{hasText:'Nicht ganz.'}).last(),t=await nein.innerText();
 ok(/Nicht ganz\./.test(t)&&!/\btrap\b/.test(await nein.getAttribute('class')),'Lektion: Wählen falsch, ruhig – '+t);await bild('wahl-lektion-falsch');gesehen.add('wahl')}
ok(gesehen.has('wahl')&&gesehen.has('felder'),'Prüfung: Wählen und Felder gesehen ('+[...gesehen].join(',')+')');
console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles ok');await b.close();process.exit(fehler.length?1:0);
