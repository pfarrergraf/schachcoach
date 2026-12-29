// KZ.11 Browserprüfung (nicht im Gate) für (a), (b) und (d); (c) prüft tests/kz11c-sicht.mjs.
// (a) Stufe 6 „Dein erstes Turnier“ im Weg, der große Knopf startet ihre erste Lektion. (b) Kachel „Rätsel“ startet eine Runde mit Brett.
// (d) Partie: Frage „mit Uhr oder ohne?“, ruhige Uhr in der Statuszeile, Elternseite schaltet die Uhr ab.
// Server vorher: python3 -m http.server 8983 --bind 127.0.0.1. Aufruf: node tests/kz11d-sicht.mjs [hell|dunkel] [breite höhe].
// Bilder nach /tmp/kz11d-*.png. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',W=+process.argv[3]||390,H=+process.argv[4]||800,fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:W,height:H},colorScheme:farbe,serviceWorkers:'block',hasTouch:true});
const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));const bild=n=>p.screenshot({path:`/tmp/kz11d-${n}-${farbe}-${W}.png`});
const warte=ms=>p.waitForTimeout(ms),text=s=>p.locator(s).innerText(),knoepfe=()=>p.locator('#acts button').allInnerTexts();
const setze=o=>p.evaluate(o=>localStorage.setItem('sc-kinder@zkind',JSON.stringify({v:1,einstieg:'ja',pruefung:{z:{},ergebnis:{stufe:3,kann:[]}},stufe:3,fertig:{},...o})),o);
const heim=async()=>{await p.click('#back');await warte(800)};
await p.goto(U);await warte(1500);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sc-zugaenge',JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null,zeichen:'stern'},{id:'zkind',name:'Kind A',gruppe:'k8',zeichen:'mond'}],akt:'zkind'}));sessionStorage.setItem('sc-zugang-da','1')});

// (a) Stufen 0 bis 5 fertig → Stufe 6
await setze({});await p.reload();await warte(2500);
const fertig=await p.evaluate(async()=>{const K=await import('./kinder/ansicht.js'),S=await K.stufen();
 return Object.fromEntries(S.STUFEN.filter(s=>s.id<6).flatMap(s=>S.lektionen(s.id,'k8')).map(l=>[l.id,'2027-01-01']))});
await setze({stufe:6,fertig});await p.reload();await warte(2500);
const los=await text('.kz-los');ok(/Dein erstes Turnier/.test(los),'(a) großer Knopf: '+los.replace(/\n/g,' / '));
await p.tap('[data-kz=weg]');await warte(800);ok(/Dein erstes Turnier/.test(await text('#page')),'(a) Weg zeigt Stufe 6');await bild('weg');
await p.click('[data-kz=heim]');await warte(800);await p.tap('.kz-los');await warte(2500);
ok(!await p.locator('#stage').isHidden(),'(a) Lektion der Stufe 6 läuft: '+(await text('#title')));await bild('regeln');await heim();

// (b) Rätsel
await setze({});await p.reload();await warte(2500);await p.tap('[data-kz=aufgaben]');await warte(3000);
const tb=await text('#talk');ok(/fünf Rätsel/.test(tb),'(b) Rätselrunde beginnt');ok(await p.locator('#brett').isVisible(),'(b) Brett sichtbar');
ok((await text('#task')).length>0,'(b) Auftrag: '+(await text('#task')));await bild('raetsel');await heim();

// (d) Partie mit Uhr
await setze({});await p.reload();await warte(2500);await p.tap('[data-kz=spielen]');await warte(2000);
ok(/Spielen wir mit Uhr oder ohne\?/.test(await text('#talk')),'(d) Frage nach der Uhr');
const k=await knoepfe();ok(k.includes('Mit Uhr')&&k.includes('Ohne Uhr'),'(d) Knöpfe: '+k.join(', '));
const vor=await p.locator('#acts button.p').innerText();ok(vor==='Ohne Uhr','(d) ohne Plan vorgewählt: '+vor);
await p.locator('#acts button',{hasText:'Mit Uhr'}).tap();await warte(1200);
const u1=await text('#task');ok(/^Du (10:00|9:5\d) · Er 10:00$/.test(u1),'(d) Uhr: '+u1);await warte(2500);
const u2=await text('#task');ok(/^Du 9:5\d · Er 10:00$/.test(u2)&&u2!==u1,'(d) die eigene Zeit läuft: '+u2);
const rot=await p.locator('#task').evaluate(e=>{const c=getComputedStyle(e).color.match(/\d+/g).map(Number);return c[0]>150&&c[1]<90&&c[2]<90});ok(!rot,'(d) ruhig, nicht rot');
const kn=await knoepfe();ok(kn.includes('Aufhören')&&kn.includes('Was will er?'),'(d) Partieknöpfe: '+kn.join(', '));await bild('uhr');await heim();
ok(await p.locator('#task').isHidden()||!(await text('#task')),'(d) Uhr nach dem Verlassen weg');
// Elternseite: Uhr aus → keine Frage
await p.click('[data-kz=eltern]');await warte(400);const f=await p.locator('.ke-h label').innerText(),[x,y]=f.match(/\d+/g).map(Number);await p.fill('#zg-h',String(x*y));await p.click('.ke-h [data-ok]');await warte(1000);
ok(/Uhr: an/.test(await text('[data-ke=uhr]')),'(d) Elternseite: Uhr an');await p.click('[data-ke=uhr]');await warte(400);
ok(/Uhr: aus/.test(await text('[data-ke=uhr]')),'(d) Elternseite: Uhr aus');await p.locator('[data-ke=uhr]').scrollIntoViewIfNeeded();await bild('eltern');
await p.click('[data-kz=heim]');await warte(800);await p.tap('[data-kz=spielen]');await warte(2000);
ok(!(await knoepfe()).includes('Mit Uhr')&&/Wir spielen eine Partie/.test(await text('#talk')),'(d) ohne Frage, Partie startet');ok(!(await text('#task')),'(d) keine Uhr');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles ok');process.exit(fehler.length?1:0);
