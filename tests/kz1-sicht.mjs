// KZ.1 Browserprüfung (nicht im Gate): Zugang anlegen, „Wer spielt?“, Hürde, Wechsel ohne Datenverlust, Löschen.
// Server vorher: python3 -m http.server 8983 --bind 127.0.0.1. Aufruf: node tests/kz1-sicht.mjs [hell|dunkel]  (PW, CHROME wie tests/ru-sicht.mjs)
// Bilder nach /tmp/kz1-*.png. Nur erfundene Daten („Kind A“).
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:390,height:800},colorScheme:farbe,serviceWorkers:'block'});
const seite=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));return p};
const ls=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
const bild=(p,n)=>p.screenshot({path:`/tmp/kz1-${n}-${farbe}.png`});
// 1. Alter Stand des ersten Zugangs
let p=await seite();await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>{localStorage.setItem('schachcoach1',JSON.stringify({r:1412,hist:[[1,1400],[2,1412]],since:'2026-01-01'}))});await p.reload();await p.waitForTimeout(2500);
const alt=(await ls(p)).schachcoach1;ok(JSON.parse(alt).r==1412,'alter Stand geladen');
ok(!(await ls(p))['sc-zugaenge'],'ein Zugang: keine Liste');
// 2. Weiteren Zugang anlegen und wechseln
await p.click('#set');await p.waitForTimeout(400);await p.click('[data-zug=neu]');await p.waitForTimeout(400);
await p.fill('#zg-n','Kind A');await p.click('dialog.zg [data-g=k8]');await p.click('dialog.zg [data-c=mond]');await bild(p,'anlegen');
await p.click('dialog.zg [data-s]');await p.waitForTimeout(300);await bild(p,'angelegt');
await Promise.all([p.waitForEvent('load'),p.click('dialog.zg [data-j]')]);await p.waitForTimeout(2500);
let s=await ls(p),L=JSON.parse(s['sc-zugaenge']),kid=L.l[1].id;ok(L.akt==kid&&L.l[1].name=='Kind A','Liste mit Kind A, aktiv');
ok(!(await p.locator('dialog.zg').count()),'nach Wechsel aus den Einstellungen keine erneute Frage');
await p.click('nav [data-t=me]');await p.waitForTimeout(800);ok(/1400/.test(await p.locator('.big').first().innerText()),'Kind A startet mit eigenem Stand');
await p.click('nav [data-t=game]');await p.waitForTimeout(500);ok(!(await p.locator('#lin').count()),'Kind A: keine Lichess-Anmeldung');
await p.evaluate(()=>document.querySelector('[data-v="900"]')?.click());await p.waitForTimeout(200);
s=await ls(p);ok(s.schachcoach1===alt,'Stand des ersten Zugangs bytegleich');ok(JSON.parse(s['schachcoach1@'+kid]||'{}').lvl==900,'Kind A speichert unter eigenem Schlüssel');
await p.close();
// 3. Neuer Start: „Wer spielt?“, Kind A zuerst; Wechsel zum ersten nur mit Hürde
p=await seite();await p.goto(U);await p.waitForTimeout(1200);
ok(await p.locator('dialog.zg[open]').count()==1,'„Wer spielt?“ beim Start');ok((await p.locator('.zg-karte').first().innerText()).includes('Kind A'),'zuletzt aktiver Zugang vorn');await bild(p,'wer');
await p.locator('.zg-karte',{hasText:'Erwachsene'}).click();await p.waitForTimeout(300);ok(await p.locator('#zg-h').count()==1,'Hürde vor dem ersten Zugang');await bild(p,'huerde');
await p.fill('#zg-h','1');await p.click('dialog.zg [data-ok]');ok(/stimmt nicht/.test(await p.locator('.zg-m').innerText()),'falsche Antwort hält auf');
const fr=await p.locator('label[for=zg-h]').innerText(),[x,y]=fr.match(/\d+/g).map(Number);await p.fill('#zg-h',String(x*y));await p.click('dialog.zg [data-ok]');await p.waitForTimeout(2500);
ok(!(await p.locator('dialog.zg').count()),'nach Hürde weiter');await p.click('nav [data-t=me]');await p.waitForTimeout(800);ok(/1412/.test(await p.locator('.big').first().innerText()),'erster Zugang mit altem Stand');
s=await ls(p);ok(JSON.parse(s['sc-zugaenge']).akt=='a','letzter Zugang gemerkt');ok(s.schachcoach1===alt||JSON.parse(s.schachcoach1).r==1412,'erster Zugang unverändert');await p.close();
// 4. Neuer Start: Erwachsene vorn, Kind A ohne Hürde
p=await seite();await p.goto(U);await p.waitForTimeout(1200);ok((await p.locator('.zg-karte').first().innerText()).includes('Erwachsene'),'jetzt Erwachsene vorn');
await p.locator('.zg-karte',{hasText:'Kind A'}).click();await p.waitForTimeout(2500);ok(!(await p.locator('#zg-h').count()),'zum Kind ohne Hürde');
await p.click('#set');await p.waitForTimeout(400);await p.click('[data-zug]');await p.waitForTimeout(300);ok(await p.locator('#zg-h').count()==1,'Verwaltung aus dem Kinderzugang nur mit Hürde');
await p.locator('dialog.zg [data-zur]').click();await p.waitForTimeout(300);await p.close();
// 5. Löschen aus dem ersten Zugang
p=await seite();await p.goto(U);await p.waitForTimeout(1200);await p.locator('.zg-karte',{hasText:'Erwachsene'}).click();await p.waitForTimeout(300);
{const fr=await p.locator('label[for=zg-h]').innerText(),[x,y]=fr.match(/\d+/g).map(Number);await p.fill('#zg-h',String(x*y));await p.click('dialog.zg [data-ok]')}await p.waitForTimeout(2500);
await p.click('#set');await p.waitForTimeout(400);await p.click('[data-zug]');await p.waitForTimeout(300);await bild(p,'verwalten');
await p.click(`dialog.zg [data-l="${kid}"]`);await p.waitForTimeout(200);await bild(p,'loeschen');await p.click('dialog.zg [data-ja]');await p.waitForTimeout(800);
s=await ls(p);ok(!s['sc-zugaenge'],'nach dem Löschen keine Liste mehr');ok(!Object.keys(s).some(k=>k.endsWith('@'+kid)),'keine Schlüssel des Kindes mehr');ok(JSON.parse(s.schachcoach1).r==1412,'erster Zugang hat seinen Stand');
const dbs=await p.evaluate(async()=>(await indexedDB.databases?.()||[]).map(d=>d.name));ok(!dbs.some(n=>n.endsWith('@'+kid)),'keine Datenbank des Kindes ('+dbs.join(', ')+')');
await p.close();p=await seite();await p.goto(U);await p.waitForTimeout(1500);ok(!(await p.locator('dialog.zg').count()),'ein Zugang: Start wie bisher');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles gut');process.exit(fehler.length?1:0);
