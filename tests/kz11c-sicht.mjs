// KZ.11 (c) Browserprüfung (nicht im Gate): Turnier eingetragen → der große Knopf nennt den Baustein von heute aus dem Trainingsplan;
// sind alle Bausteine erledigt, „Für heute bist du fertig“ und der Knopf startet nur eine Partie. Elternseite nennt den Plan von heute.
// Server vorher: python3 -m http.server 8983 --bind 127.0.0.1. Aufruf: node tests/kz11c-sicht.mjs [hell|dunkel] [breite höhe].
// Bilder nach /tmp/kz11c-*.png. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',W=+process.argv[3]||390,H=+process.argv[4]||800,fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:W,height:H},colorScheme:farbe,serviceWorkers:'block',hasTouch:true});
const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));const bild=n=>p.screenshot({path:`/tmp/kz11c-${n}-${farbe}-${W}.png`});
const warte=ms=>p.waitForTimeout(ms);
const tag=n=>{const d=new Date();d.setDate(d.getDate()+n);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const setze=o=>p.evaluate(o=>localStorage.setItem('sc-kinder@zkind',JSON.stringify({v:1,einstieg:'ja',pruefung:{z:{},ergebnis:{stufe:3,kann:[]}},stufe:3,fertig:{},...o})),o);
await p.goto(U);await warte(1500);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sc-zugaenge',JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null,zeichen:'stern'},{id:'zkind',name:'Kind A',gruppe:'k8',zeichen:'mond'}],akt:'zkind'}));sessionStorage.setItem('sc-zugang-da','1')});
const T={datum:tag(20),minuten:15};
// Ohne Turnier: der Weg
await setze({});await p.reload();await warte(2500);const ohne=await p.locator('.kz-los').innerText();ok(/Weiter mit/.test(ohne),'ohne Turnier: Weiter mit ('+ohne.replace(/\n/g,' / ')+')');
// Mit Turnier: der Baustein von heute (gleich gerechnet wie die App)
await setze({turnier:T});await p.reload();await warte(3000);
const soll=await p.evaluate(async T=>{const K=await import('./kinder/ansicht.js'),Tu=await import('./kinder/turnier.js'),L=await import('./kinder/lauf.js'),S=await K.stufen(),st=K.lesen(),h=K.tagVon(Date.now());
 const t=K.tagAus(Tu.plan({heute:h,turnier:T.datum,minuten:15,stand:K.vorHeute(st,h)}),h,L.raetselThemen(st,S,'k8'));return{t,s:K.naechster(st,S,'k8',h,t)}},T);
ok(soll.t,'heute steht im Plan: '+JSON.stringify(soll.t?.bausteine?.map(x=>x.typ)));
ok((await p.locator('#kz-satz').innerText())===soll.s.satz,'Startseite: '+soll.s.satz);await bild('plan');
// Alles von heute erledigt → fertig; Knopf startet eine Partie
const l=soll.t.bausteine.map(x=>x.typ==='regeln'||x.typ==='lektion'||x.typ==='partie'?x.typ:'aufgaben');
await setze({turnier:T,erledigt:{tag:tag(0),l},fertig:{}});await p.reload();await warte(3000);
const satz=await p.locator('#kz-satz').innerText();ok(/^Für heute bist du fertig\.|^Heute ist ein freier Tag\./.test(satz),'fertig: '+satz);
ok(/Nur wenn du magst/.test(await p.locator('.kz-los').innerText()),'Knopf: nur wenn du magst');await bild('fertig');
const hk=await p.locator('.kz-los').evaluate(e=>Math.round(e.getBoundingClientRect().height));ok(hk>=56,'großer Knopf '+hk+' px');
// Elternseite nennt es
await p.click('[data-kz=eltern]');await warte(400);const f=await p.locator('.ke-h label').innerText(),[x,y]=f.match(/\d+/g).map(Number);await p.fill('#zg-h',String(x*y));await p.click('.ke-h [data-ok]');await warte(1000);
ok(/Trainingsplan/.test(await p.locator('#page').innerText()),'Elternseite: Trainingsplan von heute');
await p.click('[data-kz=heim]');await warte(600);
await p.tap('.kz-los');await warte(1500);ok(/Wir spielen eine Partie/.test(await p.locator('body').innerText()),'Knopf startet die Partie');await bild('partie');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles ok');process.exit(fehler.length?1:0);
