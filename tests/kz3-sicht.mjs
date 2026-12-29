// KZ.3 Browserprüfung (nicht im Gate): Einstieg, Prüfung am Brett (ziehen, Felder antippen, wählen), Abbrechen und Fortsetzen,
// Ergebnisseite, Knopf zum Start. Server vorher: python3 -m http.server 8983 --bind 127.0.0.1.
// Aufruf: node tests/kz3-sicht.mjs [hell|dunkel] [breite höhe]. Bilder nach /tmp/kz3-*.png. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',W=+process.argv[3]||390,H=+process.argv[4]||800,fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:W,height:H},colorScheme:farbe,serviceWorkers:'block'});
const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));const bild=n=>p.screenshot({path:`/tmp/kz3-${n}-${farbe}-${W}.png`});
const warte=ms=>p.waitForTimeout(ms);
await p.goto(U);await warte(1500);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sc-zugaenge',JSON.stringify({v:1,l:[{id:'a',name:'Erwachsene',gruppe:null,zeichen:'stern'},{id:'zkind',name:'Kind A',gruppe:'k8',zeichen:'mond'}],akt:'zkind'}));sessionStorage.setItem('sc-zugang-da','1')});
await p.reload();await warte(2500);
const kinderStand=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/^sc-kinder(@|$)/.test(k)))||'null'));
// gerade gestellte Aufgabe aus dem gespeicherten Zustand (naechste(z) ist wiederholbar)
const aufgabe=()=>p.evaluate(async()=>{const P=await import('/kinder/pruefung.js');if(!P.naechste.d){P.laden(await (await fetch('/kinder/pruefung.json')).json());P.naechste.d=1}
 const k=Object.keys(localStorage).find(k=>/^sc-kinder(@|$)/.test(k)),z=JSON.parse(localStorage.getItem(k)).pruefung.z;return P.naechste(z)});
const feld=async(sq,side)=>{const r=await p.locator('#board').boundingBox(),q=r.width/8;
 const x='abcdefgh'.indexOf(sq[0]),y=8-+sq[1];return side=='w'?[r.x+(x+.5)*q,r.y+(y+.5)*q]:[r.x+(7-x+.5)*q,r.y+(7-y+.5)*q]};
let SEITE='w';const tippe=async sq=>{const[x,y]=await feld(sq,SEITE);await p.mouse.click(x,y);await warte(120)};
async function loese(a,richtig=true){SEITE=a.seite;
 // falsch: ein erlaubter Zug, der nicht in ziel steht
 if(a.art==='zug'){const m=await p.evaluate(async([fen,ziel,richtig])=>{const {Chess}=await import('/chess.js');const g=new Chess(fen),ohne=s=>s.replace(/[+#]/g,'');
  const x=richtig?g.move(ziel[0]):g.moves({verbose:true}).find(m=>!ziel.map(ohne).includes(ohne(m.san))&&!m.promotion);return[x.from,x.to]},[a.fen,a.ziel,richtig]);await tippe(m[0]);await tippe(m[1]);return}
 if(a.art==='felder'){for(const f of richtig?a.ziel:['a1'])await tippe(f);await p.click('#acts button:has-text("Prüfen")');return}
 const t=a.wahl[richtig?a.ziel:(a.ziel+1)%a.wahl.length].k8;await p.click(`#acts button:text-is("${t}")`)}

// Einstieg
await p.click('[data-kz=los]');await warte(400);ok(await p.locator('#stage').isVisible(),'Los: Bühne mit Brett');
ok(/Weißt du schon, wie man Schach spielt\?/.test(await p.locator('#task').innerText()),'Frage steht fest über den Knöpfen');
const kn=await p.locator('#acts button').allInnerTexts();ok(kn.join('|')=='Ja|Ein bisschen|Noch nicht','drei Antworten: '+kn.join('|'));
const hk=await p.locator('#acts button').evaluateAll(a=>a.map(e=>Math.round(e.getBoundingClientRect().height)));ok(hk.every(h=>h>=56),'Knöpfe >= 56 px ('+hk.join(',')+')');await bild('frage');
await p.click('#acts button:text-is("Ein bisschen")');await warte(500);
let a=await aufgabe();ok(!!a,'erste Aufgabe: '+a?.art+' '+a?.id);ok((await kinderStand()).einstieg=='bisschen','Einstieg gespeichert');
ok(await p.locator('#acts button:text-is("Später weiter")').count()==1,'Später weiter ist immer da');await bild('aufgabe');
// zwei Aufgaben, die erste falsch: Rückmeldung mit Erklärung
const arten=new Set;
await loese(a,false);await warte(500);arten.add(a.art);ok(/Nicht ganz\./.test(await p.locator('#talk').innerText()),'ehrliche Rückmeldung');await bild('falsch');
await p.click('#acts button:text-is("Weiter")');await warte(400);a=await aufgabe();await loese(a);await warte(500);arten.add(a.art);ok(/Richtig\./.test(await p.locator('#talk').innerText()),'Richtig');
// abbrechen und später fortsetzen
await p.click('#acts button:text-is("Später weiter")');await warte(2500);ok(await p.locator('.kd .kz-los').count()==1,'zurück zum Start');
ok(/Was kannst du schon\?/.test(await p.locator('.kz-los').innerText()),'Start bietet die angefangene Prüfung an');ok((await kinderStand()).pruefung.z.verlauf.length==2,'zwei Antworten gespeichert');
const offen=(await aufgabe()).id;await p.click('[data-kz=los]');await warte(600);a=await aufgabe();ok(a.id==offen,'es geht mit derselben Aufgabe weiter');
// alles Weitere richtig
for(let i=0;i<16&&(a=await aufgabe());i++){arten.add(a.art);await loese(a);await warte(400);const w=p.locator('#acts button:text-is("Weiter")');if(await w.count())await w.click();await warte(300)}
ok(arten.has('zug')&&arten.size>=2,'Aufgabenarten am Brett (wählen deckt kz3.test.mjs ab): '+[...arten].join(', '));
await warte(800);ok(await p.locator('.kd .kz-kann').count()==1&&(await p.locator('#page').isVisible()),'Ergebnisseite');await bild('ergebnis');
const s=await kinderStand();ok(typeof s.stufe=='number'&&s.pruefung.ergebnis,'Stufe als Zahl gespeichert: '+s.stufe);
ok(!/\d/.test(await p.locator('#page').innerText()),'keine Zahl auf der Ergebnisseite');
await p.evaluate(()=>document.querySelector('nav [data-t=home]').click());await warte(200);ok(await p.locator('.kz-kann').count()==1,'Neuzeichnen lässt das Ergebnis stehen');
await p.click('.kd [data-kz=heim]');await warte(300);ok(/Weiter mit/.test(await p.locator('.kz-los').innerText()),'Start: weiter mit der Stufe');await bild('danach');
ok(!/geschafft/.test(await p.locator('#kz-satz').innerText()),'nicht „ganzen Weg geschafft“');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles gut');process.exit(fehler.length?1:0);
