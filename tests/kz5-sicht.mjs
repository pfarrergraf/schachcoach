// KZ.5 Browserprüfung (nicht im Gate): Partie gegen den Anfänger-Gegner – Knöpfe immer da, ein Zug des Kindes, Antwort des Gegners,
// „Was will er?“, „Schwerer“ (gespeichert), Warnung mit Zurücknehmen, „Aufhören“, danach das Gute und das zum Üben auf dem Brett,
// noch eine Partie (mit Schwarz).
// Server vorher: python3 -m http.server 8983 --bind 127.0.0.1. Aufruf: node tests/kz5-sicht.mjs [hell|dunkel] [breite höhe].
// Bilder nach /tmp/kz5-*.png. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',W=+process.argv[3]||390,H=+process.argv[4]||800,fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:W,height:H},colorScheme:farbe,serviceWorkers:'block'});
const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));const bild=n=>p.screenshot({path:`/tmp/kz5-${n}-${farbe}-${W}.png`});
const warte=ms=>p.waitForTimeout(ms);
await p.goto(U);await warte(1500);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sc-zugaenge',JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null,zeichen:'stern'},{id:'zkind',name:'Kind A',gruppe:'k8',zeichen:'mond'}],akt:'zkind'}));sessionStorage.setItem('sc-zugang-da','1');
 localStorage.setItem('sc-kinder@zkind',JSON.stringify({v:1,einstieg:'nein',pruefung:null,stufe:0,fertig:{}}))});
await p.reload();await warte(2500);
const feld=async sq=>{const r=await p.locator('#board').boundingBox(),q=r.width/8,x='abcdefgh'.indexOf(sq[0]),y=8-+sq[1];return[r.x+(x+.5)*q,r.y+(y+.5)*q]};
const tippe=async sq=>{const[x,y]=await feld(sq);await p.mouse.click(x,y);await warte(150)};
const zug=async(a,z)=>{await tippe(a);await tippe(z);await warte(400)};
const talk=()=>p.locator('#talk').innerText(),letzt=()=>p.locator('#talk > *').last().innerText(),knoepfe=()=>p.locator('#acts button').allInnerTexts(),knopf=async t=>{await p.click(`#acts button:text-is("${t}")`);await warte(500)};
const stand=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sc-kinder@zkind')));
const amZug=async()=>{for(let i=0;i<40;i++){if((await knoepfe()).includes('Aufhören'))return true;await warte(250)}return false};
await p.click('[data-kz=spielen]');await warte(2500);ok(await p.locator('#stage').isVisible(),'Partie auf der Bühne');
ok(/Du spielst mit Weiß/.test(await letzt()),'die App wählt die Farbe (erste Partie Weiß)');
const kn=await knoepfe();ok(['Was will er?','Leichter','Schwerer','Warnung aus','Aufhören'].every(k=>kn.includes(k)),'Knöpfe: '+kn.join('|'));
const hk=await p.locator('#acts button').evaluateAll(a=>a.map(e=>Math.round(e.getBoundingClientRect().height)));ok(hk.every(h=>h>=56),'Knöpfe >= 56 px ('+hk.join(',')+')');await bild('start');
await zug('e2','e4');ok(await amZug(),'der Gegner antwortet, das Kind ist wieder dran');
await knopf('Was will er?');ok(/Er will|Gerade droht er nichts|Schach/.test(await letzt()),'Was will er? – ein Satz');await bild('droht');
await knopf('Schwerer');ok(/etwas stärker/.test(await letzt()),'Schwerer gesagt');ok((await stand()).partie?.staerke===2,'Stärke gespeichert: '+JSON.stringify((await stand()).partie));
// Grober Fehler: Lf1-a6 (b7 und Sb8 schlagen) → Warnung, Zurücknehmen; dann noch einmal und weiterspielen
await zug('f1','a6');await bild('nach-a6');await warte(1200);ok((await knoepfe()).join('|')=='Zurücknehmen|Weiterspielen','Warnung mit Zurücknehmen: '+(await knoepfe()).join('|'));
ok(/Pass auf/.test(await letzt()),'Warnung nennt den Grund ('+await letzt()+')');ok(!/[a-h][1-8]/.test(await letzt()),'kein besserer Zug genannt');await bild('warnung');
await knopf('Zurücknehmen');ok((await knoepfe()).includes('Aufhören'),'zurückgenommen, wieder am Zug');
await zug('f1','a6');await knopf('Weiterspielen');ok(await amZug(),'weitergespielt, der Gegner hat geantwortet');
await knopf('Aufhören');ok(/hören hier auf/.test(await letzt()),'Aufhören');ok((await stand()).partie?.staerke===2,'Aufhören ändert die Stärke nicht');
await knopf('Weiter');const gut=await letzt();ok(/^Das war gut/.test(gut),'nach der Partie: das Gute ('+gut+')');await bild('gut');
await knopf('Weiter');const ue=await letzt();ok(/^Zum Üben/.test(ue),'dann das zum Üben ('+ue+')');
if(/verloren/.test(ue)){await warte(2500);ok(/Probier/.test(await p.locator('#task').innerText()),'ein Versuch am Brett');await bild('ueben');await zug('f1','c4');await warte(1000);ok(/Richtig|Auch so/.test(await letzt()),'Versuch bewertet ('+await letzt()+')')}
else{await bild('ueben');if((await knoepfe()).includes('Weiter'))await knopf('Weiter')}
ok((await knoepfe()).join('|')=='Noch eine Partie|Zum Start','Noch eine Partie oder Zum Start');
await knopf('Noch eine Partie');await warte(1500);ok(/Du spielst mit Schwarz/.test(await letzt()),'zweite Partie mit Schwarz');ok(await amZug(),'der Gegner hat mit Weiß angefangen');
ok((await stand()).partie?.farbe==='b','Farbe gespeichert');ok(!(await p.evaluate(()=>localStorage.getItem('sc-kinder'))),'erster Zugang unberührt');
await knopf('Aufhören');await warte(400);ok(/hören hier auf/.test(await letzt()),'Aufhören ohne Züge');await bild('ende');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles gut');process.exit(fehler.length?1:0);
