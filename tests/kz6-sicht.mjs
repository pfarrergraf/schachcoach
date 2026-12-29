// KZ.6 Browserprüfung (nicht im Gate): Für Eltern hinter der Hürde – falsche und richtige Antwort, alle Teile der Seite, keine Zahl
// ohne Erklärung, Turniertag mit Plan (gespeichert, übersteht das Neuzeichnen), Schalter Warnung, Code kopieren und übernehmen,
// Zugänge verwalten ohne zweite Hürde, Übungszeit nach einer Partie.
// Server vorher: python3 -m http.server 8983 --bind 127.0.0.1. Aufruf: node tests/kz6-sicht.mjs [hell|dunkel] [breite höhe].
// Bilder nach /tmp/kz6-*.png. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',W=+process.argv[3]||390,H=+process.argv[4]||800,fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:W,height:H},colorScheme:farbe,serviceWorkers:'block'});
const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));const bild=(n,full)=>p.screenshot({path:`/tmp/kz6-${n}-${farbe}-${W}.png`,fullPage:!!full});
const warte=ms=>p.waitForTimeout(ms);
const tag=n=>{const d=new Date();d.setDate(d.getDate()+n);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
await p.goto(U);await warte(1500);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sc-zugaenge',JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null,zeichen:'stern'},{id:'zkind',name:'Kind A',gruppe:'k8',zeichen:'mond'}],akt:'zkind'}));sessionStorage.setItem('sc-zugang-da','1');
 localStorage.setItem('sc-kinder@zkind',JSON.stringify({v:1,einstieg:'ja',pruefung:{z:{},ergebnis:{stufe:1,kann:['turm','springer'],ueben:['schach'],satz:''}},stufe:1,fertig:{}}))});
await p.reload();await warte(2500);
const stand=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sc-kinder@zkind')));
const oeffnen=async()=>{await p.click('[data-kz=eltern]');await warte(400);const f=await p.locator('.ke-h label').innerText(),[x,y]=f.match(/\d+/g).map(Number);await p.fill('#zg-h',String(x*y));await p.click('.ke-h [data-ok]');await warte(800)};

// Hürde
await p.click('[data-kz=eltern]');await warte(400);ok(await p.locator('.ke-h #zg-h').isVisible(),'Hürde auf der Seite');ok(!(await p.locator('.ke-satz').count()),'vor der Hürde kein Inhalt');
await p.fill('#zg-h','1');await p.click('.ke-h [data-ok]');await warte(200);ok(/stimmt nicht/.test(await p.locator('.ke-h .zg-m').innerText()),'falsche Antwort: stimmt nicht');await bild('huerde');
await p.click('.ke-h [data-zur]');await warte(400);ok(await p.locator('.kz-hallo').isVisible(),'Zurück führt zum Start');
await oeffnen();ok(await p.locator('.ke h2.lt').innerText()=='Für Eltern','nach der Hürde: Für Eltern');
const text=await p.locator('#page').innerText();
for(const t of['Was schon sitzt','Was als Nächstes kommt','Am echten Brett helfen','Übungszeit','Turnier','Warnung in der Partie','Sichern und mitnehmen'])ok(text.includes(t),'Teil: '+t);
ok(/Die erste Prüfung hat gezeigt, was schon klappt: Der Turm, Der Springer/.test(text),'was sitzt aus der Prüfung');ok(/Noch kein Turnier eingetragen/.test(text),'noch kein Turnier');
const nackt=await p.evaluate(()=>{const w=document.createTreeWalker(document.querySelector('#page'),NodeFilter.SHOW_TEXT),r=[];let n;while(n=w.nextNode()){const t=n.textContent.trim();if(t&&/^[\d\s.,:%/–-]+$/.test(t))r.push(t)}return r});
ok(!nackt.length,'keine Zahl ohne Erklärung '+JSON.stringify(nackt));
const hk=await p.locator('.ke button, .ke input, .ke select').evaluateAll(a=>a.map(e=>Math.round(e.getBoundingClientRect().height)));ok(hk.every(h=>h>=56),'Tippflächen >= 56 px ('+hk.join(',')+')');
await bild('seite',true);

// Turnier: Datum und Minuten, Plan erscheint, gespeichert
await p.fill('#ke-datum',tag(30));await p.locator('#ke-datum').dispatchEvent('change');await warte(400);
ok(/Bis zum Turnier am .* sind es 30 Tage/.test(await p.locator('#ke-tm').innerText()),'Plan mit Erklärung ('+await p.locator('#ke-tm').innerText()+')');
ok(await p.locator('.ke-tage').nth(1).locator('li').count()===7,'die nächsten sieben Tage');ok((await stand()).turnier?.datum===tag(30)&&(await stand()).turnier?.minuten===15,'Turnier gespeichert');
await p.selectOption('#ke-min','20');await warte(400);ok((await stand()).turnier?.minuten===20,'Minuten gespeichert');ok(/Minuten/.test(await p.locator('.ke-tage').nth(1).innerText()),'Plan mit Minuten');
await p.fill('#ke-datum',tag(200));if(await p.locator('#ke-datum').inputValue()===tag(200))await p.locator('#ke-datum').dispatchEvent('change');await warte(300);ok(/nächsten drei Monaten/.test(await p.locator('#ke-tm').innerText()),'zu weit weg: Hinweis');ok((await stand()).turnier?.datum===tag(30),'zu weit weg: nichts gespeichert');ok(await p.locator('#ke-datum').inputValue()===tag(30),'Feld zeigt wieder den gespeicherten Tag');
await bild('turnier',true);

// Warnung
ok(await p.locator('[data-ke=warnen]').getAttribute('aria-checked')=='true','Warnung zuerst an');await p.click('[data-ke=warnen]');await warte(300);
ok(await p.locator('[data-ke=warnen]').getAttribute('aria-checked')=='false','Schalter aus');ok((await stand()).partie?.warnen===false,'Warnung aus gespeichert');
await p.click('[data-ke=warnen]');await warte(300);ok((await stand()).partie?.warnen===true,'wieder an');

// Code kopieren und übernehmen
await p.click('[data-ke=export]');await warte(300);const code=await p.locator('#ke-code').inputValue();ok(code.length>40,'Code erzeugt');ok(/Kopiert|markieren/.test(await p.locator('#ke-cm').innerText()),'Rückmeldung zum Kopieren');
await p.fill('#ke-code','kaputt');await p.click('[data-ke=import]');await warte(300);ok(/kein gültiger Code/.test(await p.locator('#ke-cm').innerText()),'kaputter Code abgelehnt');
const vorher=await p.evaluate(()=>localStorage.getItem('sc-kinder@zkind'));
await p.evaluate(()=>localStorage.setItem('sc-kinder@zkind',JSON.stringify({v:1,einstieg:null,pruefung:null,stufe:null,fertig:{}})));
await p.fill('#ke-code',code);await p.click('[data-ke=import]');await warte(2500);
ok(await p.evaluate(()=>localStorage.getItem('sc-kinder@zkind'))===vorher,'Code übernommen: Stand bytegleich zurück');ok(await p.locator('.kz-hallo').isVisible(),'nach dem Übernehmen neu geladen');

// Zugänge verwalten ohne zweite Hürde
await oeffnen();await p.click('[data-ke=zugaenge]');await warte(400);ok(await p.locator('dialog.zg').isVisible(),'Verwaltung offen');ok(!(await p.locator('dialog.zg #zg-h').count()),'keine zweite Hürde');
await p.click('dialog.zg .x');await warte(300);

// Übungszeit nach einer Partie
await p.click('.ke [data-kz=heim]');await warte(400);await p.click('[data-kz=spielen]');await warte(7000);ok(await p.locator('#stage').isVisible(),'Partie läuft');
await p.click('#back');await warte(800);const z=(await stand()).zeit||{};ok(Object.values(z).some(s=>s>=5),'Übungszeit gebucht '+JSON.stringify(z));
await oeffnen();ok(!/Zusammen 0 Minuten/.test(await p.locator('#page').innerText())||Object.values(z)[0]<30,'Übungszeit auf der Seite');
// Rundlauf mit den echten Schlüsseln nach der Partie
const alle=()=>p.evaluate(()=>JSON.stringify(Object.keys(localStorage).filter(k=>k.endsWith('@zkind')).sort().map(k=>[k,localStorage.getItem(k)])));
const vorher2=await alle();console.log('Schlüssel: '+JSON.parse(vorher2).map(x=>x[0]).join(', '));
await p.click('[data-ke=export]');await warte(300);const code2=await p.locator('#ke-code').inputValue();
await p.evaluate(()=>{for(const k of Object.keys(localStorage))if(k.endsWith('@zkind')&&k!=='sc-kinder@zkind')localStorage.removeItem(k)});
await p.fill('#ke-code',code2);await p.click('[data-ke=import]');await warte(2500);ok(await alle()===vorher2,'Rundlauf mit allen echten Schlüsseln bytegleich');
await bild('ende');
ok(!(await p.evaluate(()=>localStorage.getItem('sc-kinder'))),'erster Zugang unberührt');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles gut');process.exit(fehler.length?1:0);
