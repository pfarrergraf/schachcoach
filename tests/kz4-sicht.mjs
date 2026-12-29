// KZ.4 Browserprüfung (nicht im Gate): eine Lektion am Brett – zeigen mit Vorführung, zusammen, allein mit Hilfe in Stufen, wählen,
// Felder antippen, kleines Spiel, Schlusssatz, abgehakt. Die Stufe 0 wird hier mit einer Probelektion ausgeliefert (Route auf
// kinder/stufen/0.json), damit Fehlversuche und Hilfe planbar sind; sonst bleibt alles echt. Server vorher: python3 -m http.server 8983 --bind 127.0.0.1.
// Aufruf: node tests/kz4-sicht.mjs [hell|dunkel] [breite höhe]. Bilder nach /tmp/kz4-*.png. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',W=+process.argv[3]||390,H=+process.argv[4]||800,fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:W,height:H},colorScheme:farbe,serviceWorkers:'block'});
const F='4k3/8/8/8/8/8/8/R3K3 w - - 0 1',T=k8=>({k8});
const LEK=[{id:'s-turm',stufe:0,thema:'turm',titel:T('Der Turm'),ziel:T('Der Turm zieht gerade.'),schritte:[
 {art:'zeig',fen:F,seite:'w',text:T('Der Turm zieht gerade.'),pfeile:[['a1','a8']],zuege:['Ra5']},
 {art:'zusammen',fen:F,seite:'w',text:T('Zieh den Turm nach a4.'),ziel:['Ra4']},
 {art:'allein',fen:F,seite:'w',text:T('Zieh den Turm neben den König.'),ziel:['Rd1'],hilfe:T('Der Turm bleibt unten.'),warum:T('Dort steht er neben dem König.')},
 {art:'allein',fen:F,seite:'w',text:T('Tipp die Felder an, bis zum König.'),aufgabe:'felder',ziel:['b1','c1','d1']},
 {art:'allein',fen:F,seite:'w',text:T('Kann der Turm schräg ziehen?'),wahl:[T('Ja'),T('Nein')],ziel:1},
 {art:'spiel',fen:F,seite:'w',text:T('Jetzt spielen wir ein bisschen.'),zuege:['Kd7']}]}];
// Die Probelektion kommt als Datei der Stufe 0 (Format von KL: {v, l}); stufen.js und die übrigen Stufen bleiben echt
await ctx.route('**/kinder/stufen/0.json',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({v:1,l:LEK})}));
const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));const bild=n=>p.screenshot({path:`/tmp/kz4-${n}-${farbe}-${W}.png`});
const warte=ms=>p.waitForTimeout(ms);
await p.goto(U);await warte(1500);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sc-zugaenge',JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null,zeichen:'stern'},{id:'zkind',name:'Kind A',gruppe:'k8',zeichen:'mond'}],akt:'zkind'}));sessionStorage.setItem('sc-zugang-da','1');
 localStorage.setItem('sc-kinder@zkind',JSON.stringify({v:1,einstieg:'nein',pruefung:null,stufe:0,fertig:{}}))});
await p.reload();await warte(2500);
const feld=async sq=>{const r=await p.locator('#board').boundingBox(),q=r.width/8,x='abcdefgh'.indexOf(sq[0]),y=8-+sq[1];return[r.x+(x+.5)*q,r.y+(y+.5)*q]};
const tippe=async sq=>{const[x,y]=await feld(sq);await p.mouse.click(x,y);await warte(150)};
const zug=async(a,z)=>{await tippe(a);await tippe(z);await warte(500)};
const talk=()=>p.locator('#talk').innerText(),task=()=>p.locator('#task').innerText(),weiter=async()=>{await p.click('#acts button:text-is("Weiter")');await warte(500)};
const stand=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sc-kinder@zkind')));
ok(/Der Turm/.test(await p.locator('.kz-los').innerText()),'Start: Weiter mit der Lektion');
await p.click('[data-kz=los]');await warte(3500);ok(await p.locator('#stage').isVisible(),'Lektion auf der Bühne');
ok(/Der Turm zieht gerade\./.test(await talk()),'zeigen: Erklärung gesprochen und sichtbar');await bild('zeigen');
const kn=await p.locator('#acts button').allInnerTexts();ok(kn.join('|')=='Später weiter|Weiter','Später weiter und Weiter: '+kn.join('|'));
const hk=await p.locator('#acts button').evaluateAll(a=>a.map(e=>Math.round(e.getBoundingClientRect().height)));ok(hk.every(h=>h>=56),'Knöpfe >= 56 px ('+hk.join(',')+')');
await weiter();await warte(1800);ok(/Zieh den Turm nach a4/.test(await task()),'zusammen: Aufgabe steht');
await zug('a1','a3');ok(/Nicht ganz/.test(await talk()),'zusammen: falsch, noch einmal');await warte(1800);await zug('a1','a4');ok(/Richtig/.test(await talk()),'zusammen: richtig');await weiter();
ok(/neben den König/.test(await task()),'allein: Aufgabe');await zug('a1','b1');ok(/Nicht ganz\.\s*Der Turm bleibt unten\./.test(await talk()),'erster Fehlversuch: Hinweis des Schritts (KZ.9)');
await zug('a1','c1');ok(/Ich helfe dir ein bisschen\. Der Turm bleibt unten\./.test(await talk()),'zweiter Fehlversuch: Hilfe');await bild('hilfe');
await zug('a1','d1');ok(/Richtig\. Dort steht er neben dem König\./.test(await talk()),'mit Hilfe richtig, mit Warum');await weiter();
for(const f of ['b1','c1','d1'])await tippe(f);await p.click('#acts button:has-text("Prüfen")');await warte(500);ok(/Richtig/.test(await talk()),'Felder antippen');await weiter();
await p.click('#acts button:text-is("Nein")');await warte(500);ok(/Richtig/.test(await talk()),'wählen');await weiter();
ok(/Jetzt spielen wir ein bisschen/.test(await p.locator('#task').innerText()),'kleines Spiel: Ziel im Kasten');await zug('a1','a2');await warte(800);
await p.click('#acts button:has-text("Spiel beenden")');await warte(500);await weiter();
ok(/Heute hast du gelernt: Der Turm zieht gerade\./.test(await talk()),'Schlusssatz: was gelernt wurde');await bild('ende');
await p.click('#acts button:text-is("Zum Start")');await warte(800);const s=await stand();ok(/^\d{4}-\d\d-\d\d$/.test(s.fertig['s-turm']||''),'abgehakt mit Datum');
const k=await p.evaluate(()=>JSON.parse(localStorage.getItem('sc-kinder-karten@zkind')));ok(k&&Object.keys(k.karten).join()=='k|s-turm|2','eine Wiederholungskarte für die Stelle mit Hilfe');
ok(!(await p.evaluate(()=>localStorage.getItem('sc-kinder-karten'))),'erster Zugang unberührt');
ok(await p.locator('.kd .kz-los').count()==1,'zurück zum Start');await bild('start');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles gut');process.exit(fehler.length?1:0);
