// KZ.2 Browserprüfung (nicht im Gate): Kinderzugang zeigt die Kinderansicht, Erwachsene „Heute“ wie bisher.
// Server vorher: python3 -m http.server 8983 --bind 127.0.0.1. Aufruf: node tests/kz2-sicht.mjs [hell|dunkel] [breite höhe]. Bilder nach /tmp/kz2-*.png. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',W=+process.argv[3]||390,H=+process.argv[4]||800,fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:W,height:H},colorScheme:farbe,serviceWorkers:'block'});
const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));const bild=n=>p.screenshot({path:`/tmp/kz2-${n}-${farbe}-${W}.png`});
await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>{localStorage.setItem('sc-zugaenge',JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null,zeichen:'stern'},{id:'zkind',name:'Kind A',gruppe:'k8',zeichen:'mond'}],akt:'zkind'}));sessionStorage.setItem('sc-zugang-da','1')});
await p.reload();await p.waitForTimeout(2500);
ok(await p.locator('.kd .kz-los').count()==1,'Kinderansicht mit großem Schritt');ok(!(await p.locator('#nav').isVisible()),'Hauptmenü verborgen');
ok(/Hallo, Kind A/.test(await p.locator('.kz-hallo').innerText()),'Begrüßung');
const kl=await p.locator('.kd button').evaluateAll(a=>a.map(e=>Math.round(e.getBoundingClientRect().height)));ok(kl.every(h=>h>=56),'alle Tippflächen >= 56 px ('+kl.join(',')+')');
const sb=await p.evaluate(()=>document.querySelector('main').scrollHeight<=document.querySelector('main').clientHeight+4);ok(sb,'Startseite ohne Scrollen');await bild('start');
await p.click('[data-kz=tempo]');ok(/schneller/.test(await p.locator('[data-kz=tempo]').innerText()),'Tempo schaltet weiter');await p.click('[data-kz=tempo]');await p.click('[data-kz=tempo]');
await p.click('[data-kz=weg]');await p.waitForTimeout(200);ok(await p.locator('.kz-weg [aria-current=step]').count()==1,'Weg mit aktueller Stufe');await bild('weg');
await p.click('[data-kz=heim]');await p.click('[data-kz=aufgaben]');await p.waitForTimeout(200);ok(await p.locator('.kd [data-kz=heim]').count()==1,'Aufgaben: ruhige Seite mit Zurück');await p.click('[data-kz=heim]');
await p.click('[data-kz=los]');await p.waitForTimeout(300);ok(await p.locator('#stage').isVisible(),'Los: Einstieg auf der Bühne (KZ.3)');await p.click('#back');await p.waitForTimeout(300);
ok(!(await p.locator('#set').isVisible()),'keine Einstellungen der Erwachsenen');
await p.click('[data-kz=weg]');await p.evaluate(()=>document.querySelector('nav [data-t=home]').click());await p.waitForTimeout(200);ok(await p.locator('.kz-weg').count()==1,'Neuzeichnen von „Heute“ lässt den Weg stehen');await p.click('[data-kz=heim]');ok(await p.locator('.kd .kz-los').count()==1,'Zurück zur Startseite');
await p.click('[data-kz=eltern]');await p.waitForTimeout(300);ok(await p.locator('#zg-h').count()==1,'Für Eltern hinter der Hürde');await bild('eltern');await p.locator('dialog.zg [data-zur]').click();await p.waitForTimeout(200);
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('sc-zugaenge'));o.akt='a';localStorage.setItem('sc-zugaenge',JSON.stringify(o))});await p.reload();await p.waitForTimeout(2500);
ok(!(await p.locator('.kd').count())&&await p.locator('#nav').isVisible(),'Erwachsene: Heute wie bisher');ok(!(await p.evaluate(()=>document.body.classList.contains('kind'))),'keine Kinderklasse');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles gut');process.exit(fehler.length?1:0);
