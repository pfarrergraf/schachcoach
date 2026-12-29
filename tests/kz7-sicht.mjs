// KZ.7 Browserprüfung (nicht im Gate): der ganze Weg eines Kindes vom ersten Öffnen – erster Zugang mit altem Stand, Kinderzugang anlegen,
// Startseite, Einstieg, Prüfung bis zum Ende (mittendrin Wechsel zum ersten Zugang und zurück), Ergebnis, eine echte Lektion von KL bis zum
// Schlusssatz, danach noch einmal Wechsel hin und zurück. Geprüft: kein Datenverlust (erster Zugang bytegleich, Kinderstand unverändert),
// Tippflächen >= 56 px, nichts ragt seitlich oder unten aus dem Bild, Farbschema hell bzw. dunkel greift, „zusammen“ zeigt den Satz nur
// einmal. Die Prüfung wählt ihre Aufgaben zufällig: die Umwandlungsauswahl und die Bilder je Aufgabenart hängen davon ab.
// Server vorher: python3 -m http.server 8983 --bind 127.0.0.1. Aufruf: node tests/kz7-sicht.mjs [hell|dunkel] [breite höhe].
// Bilder nach /tmp/kz7-*.png. Nur „Kind A“.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',W=+process.argv[3]||390,H=+process.argv[4]||800,fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:W,height:H},colorScheme:farbe,serviceWorkers:'block'});
let p;const seite=async()=>{p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));return p};
const warte=ms=>p.waitForTimeout(ms),bild=n=>p.screenshot({path:`/tmp/kz7-${n}-${farbe}-${W}.png`});
const ls=()=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
const erste=s=>Object.fromEntries(Object.entries(s).filter(([k])=>!k.includes('@')&&k!=='sc-zugaenge'));
let KID;const stand=()=>p.evaluate(k=>JSON.parse(localStorage.getItem('sc-kinder@'+k)),KID);
const knopf=t=>p.locator(`#acts button:text-is("${t}")`);
// Ansicht prüfen: Knöpfe >= 56 px, nichts seitlich drüber, Bühne (Brett und Knöpfe) ganz im Bild, Hintergrund passend zum Schema
async function ansicht(name,{buehne=false}={}){const r=await p.evaluate(([buehne,H])=>{const d=document.documentElement,sw=d.scrollWidth,cw=d.clientWidth;
  const sel=buehne?'#acts button':'.kd button:not(.kz-zurueck), #acts button';
  const kn=[...document.querySelectorAll(sel)].filter(e=>e.offsetParent).map(e=>{const b=e.getBoundingClientRect();return{t:e.textContent.trim().slice(0,20),h:Math.round(b.height),u:Math.round(b.bottom)}});
  const bg=getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0,3).map(Number),hell=(bg[0]*299+bg[1]*587+bg[2]*114)/1000;
  const br=document.querySelector('#board')?.getBoundingClientRect();return{sw,cw,kn,hell,brett:buehne&&br?Math.round(br.bottom):0}},[buehne,H]);
 ok(r.sw<=r.cw,`${name}: nichts ragt seitlich heraus (${r.sw}/${r.cw})`);
 const klein=r.kn.filter(x=>x.h<56);ok(!klein.length,`${name}: Tippflächen >= 56 px${klein.length?' – zu klein: '+klein.map(x=>x.t+' '+x.h).join(', '):''}`);
 if(buehne){const unten=r.kn.filter(x=>x.u>H);ok(r.brett<=H&&!unten.length,`${name}: Brett und Knöpfe ganz im Bild (Brett bis ${r.brett}${unten.length?', Knöpfe bis '+unten.map(x=>x.u).join(','):''})`)}
 ok(farbe=='dark'?r.hell<100:r.hell>150,`${name}: Schema ${farbe} (Hintergrund ${Math.round(r.hell)})`);await bild(name)}
// Brett: Feld antippen, Seite beachten
const feld=async(sq,side)=>{const r=await p.locator('#board').boundingBox(),q=r.width/8,x='abcdefgh'.indexOf(sq[0]),y=8-+sq[1];return side=='w'?[r.x+(x+.5)*q,r.y+(y+.5)*q]:[r.x+(7-x+.5)*q,r.y+(7-y+.5)*q]};
const tippe=async(sq,s)=>{const[x,y]=await feld(sq,s);await p.mouse.click(x,y);await warte(150)};
// Aufgabe lösen (richtig oder falsch); a in der Form der Prüfung bzw. eines Lektionsschritts mit art 'zug'|'felder'|'wahl'
async function loese(a,richtig=true){
 if(a.art==='zug'){await knopf('Später weiter').waitFor({timeout:20000});await warte(200);
  const m=await p.evaluate(async([fen,ziel,richtig])=>{const {Chess}=await import('/chess.js');const g=new Chess(fen),o=s=>s.replace(/[+#?!]/g,'');
   const l=g.moves({verbose:true}),x=richtig?l.find(m=>o(m.san)==o(ziel[0])):l.find(m=>!ziel.map(o).includes(o(m.san))&&!m.promotion);return[x.from,x.to,x.promotion]},[a.fen,a.ziel,richtig]);
  await tippe(m[0],a.seite);await tippe(m[1],a.seite);
  // Umwandlung: Auswahl der Figur (board.js, dialog#promo)
  if(m[2]){const d=p.locator('dialog#promo');await d.waitFor({timeout:5000});const r=await d.locator('.sheet').boundingBox();ok(r.y>=0&&r.y+r.height<=H&&r.x>=0&&r.x+r.width<=W,`Umwandlung: Auswahl ganz im Bild (${Math.round(r.y+r.height)}/${H})`);
   await bild('umwandlung');await d.locator(`button[aria-label="${{q:'Dame',r:'Turm',b:'Läufer',n:'Springer'}[m[2]]}"]`).click();await warte(200)}return}
 if(a.art==='felder'){await p.locator('#acts button:has-text("Prüfen")').waitFor({timeout:20000});await warte(200);
  const f=richtig?a.ziel:[await p.evaluate(async([fen,ziel])=>{const {Chess}=await import('/chess.js');return new Chess(fen).board().flat().filter(Boolean).map(x=>x.square).find(s=>!ziel.includes(s))},[a.fen,a.ziel])];
  for(const s of f)await tippe(s,a.seite);await p.click('#acts button:has-text("Prüfen")');return}
 const t=a.wahl[richtig?a.ziel:(a.ziel+1)%a.wahl.length];await knopf(typeof t=='string'?t:t.k8).click({timeout:20000})}
const weiter=async()=>{await knopf('Weiter').click({timeout:30000});await warte(400)};
// Wechsel aus dem Kinderzugang zum ersten (Einstellungen, Hürde) und mit neuer Seite über „Wer spielt?“ zurück
async function huerde(){const fr=await p.locator('label[for=zg-h]').innerText(),[x,y]=fr.match(/\d+/g).map(Number);await p.fill('#zg-h',String(x*y));await p.click(':is(dialog.zg,.ke-h) [data-ok]')}
// Im Kinderzugang ist das Zahnrad ausgeblendet: Für Eltern → Hürde → Zugänge verwalten
async function zumErsten(){if(await p.locator('.kd [data-kz=heim]').count())await p.click('.kd [data-kz=heim]');await warte(300);await p.click('.kd [data-kz=eltern]');await warte(400);
 ok(await p.locator('#zg-h').count()==1,'Wechsel aus dem Kinderzugang nur mit Hürde (Für Eltern)');await huerde();await warte(1500);
 await p.click('.kd [data-ke=zugaenge]');await warte(400);await Promise.all([p.waitForEvent('load'),p.click('dialog.zg [data-w="a"]')]);await warte(2500)}
async function zumKind(){await p.close();await seite();await p.goto(U);await warte(1200);ok(await p.locator('dialog.zg[open]').count()==1,'„Wer spielt?“ beim Start');
 await p.locator('.zg-karte',{hasText:'Kind A'}).click();await warte(2500);ok(!(await p.locator('#zg-h').count()),'zum Kind ohne Hürde')}

// ---------- 1. Erstes Öffnen: der erste Zugang mit einem alten Stand
await seite();await p.goto(U);await warte(1500);await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()});
await p.evaluate(()=>{localStorage.setItem('schachcoach1',JSON.stringify({r:1412,hist:[[1,1400],[2,1412]],since:'2026-01-01'}))});await p.reload();await warte(2500);
ok(!(await p.locator('dialog.zg').count())&&!(await p.locator('.kd').count()),'ein Zugang: Start wie bisher, keine Kinderansicht');
const ALT=erste(await ls());
// Datenbanken des ersten Zugangs (Partien u. a.): Namen und Zahl der Einträge je Speicher
const dbs=()=>p.evaluate(async()=>{const r={};for(const {name}of(await indexedDB.databases?.()||[]).filter(d=>!d.name.includes('@'))){const db=await new Promise((ok,no)=>{const q=indexedDB.open(name);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
 r[name]={};for(const s of db.objectStoreNames)r[name][s]=await new Promise(ok=>{const q=db.transaction(s).objectStore(s).count();q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(-1)});db.close()}return JSON.stringify(r)});
// eine erfundene Partie im ersten Zugang, damit der Vergleich etwas enthält
await p.evaluate(()=>new Promise(ok=>{const q=indexedDB.open('sc-partien');q.onsuccess=()=>{const db=q.result,t=db.transaction('g','readwrite');t.objectStore('g').put({id:'kz7-probe',at:1,todo:0,pgn:'1. e4 e5'});t.oncomplete=()=>{db.close();ok()}}}));
const DBS=await dbs();ok(JSON.parse(DBS)['sc-partien']?.g===1,'erster Zugang hat eine Partie in sc-partien');ok(JSON.parse(ALT.schachcoach1).r==1412,'alter Stand des ersten Zugangs geladen');

// ---------- 2. Kinderzugang anlegen und wechseln
await p.click('#set');await warte(400);await p.click('[data-zug=neu]');await warte(400);
await p.fill('#zg-n','Kind A');await p.click('dialog.zg [data-g=k8]');await p.click('dialog.zg [data-c=mond]');await bild('anlegen');
await p.click('dialog.zg [data-s]');await warte(300);await Promise.all([p.waitForEvent('load'),p.click('dialog.zg [data-j]')]);await warte(2500);
KID=JSON.parse((await ls())['sc-zugaenge']).l[1].id;
ok(await p.locator('.kd .kz-los').count()==1,'Kinderansicht: Startseite mit großem nächsten Schritt');await ansicht('start');
ok(JSON.stringify(erste(await ls()))===JSON.stringify(ALT),'erster Zugang nach dem Anlegen bytegleich');

// ---------- 3. Einstieg und Prüfung; nach zwei Antworten „Später weiter“, Wechsel hin und zurück, dann weiter bis zum Ende
await p.click('[data-kz=los]');await warte(600);ok(/Weißt du schon, wie man Schach spielt\?/.test(await p.locator('#task').innerText()),'Einstieg: die Frage');await ansicht('frage',{buehne:true});
await knopf('Ein bisschen').click();await warte(600);
const aufgabe=()=>p.evaluate(async k=>{const P=await import('/kinder/pruefung.js');if(!P.naechste.d){P.laden(await (await fetch('/kinder/pruefung.json')).json());P.naechste.d=1}
 const s=JSON.parse(localStorage.getItem('sc-kinder@'+k));return s?.pruefung?.z&&!s.pruefung.ergebnis?P.naechste(s.pruefung.z):null},KID);
// wie das Kind im Pilot: kennt die Regeln (Stufen 0 und 1), übersieht Figuren (ab Stufe 2 falsch) → Start bei „Nichts verschenken“
const St=await import(new URL('../kinder/stufen.js',import.meta.url));
const arten=new Set;let a=await aufgabe(),n=0;ok(!!a,'erste Aufgabe: '+a?.art+' '+a?.id);
await ansicht('aufgabe-'+a.art,{buehne:true});await loese(a,false);await warte(600);arten.add(a.art);n++;
ok(/Nicht ganz\./.test(await p.locator('#talk').innerText()),'falsch: ehrliche Rückmeldung');await ansicht('falsch',{buehne:true});await weiter();
a=await aufgabe();arten.add(a.art);{const r=St.stufeVon(a.thema)<2;await loese(a,r);await warte(600);n++;ok((r?/Richtig\./:/Nicht ganz\./).test(await p.locator('#talk').innerText()),'zweite Aufgabe: '+(r?'richtig':'falsch')+' ('+a.id+')')}await weiter();
const offen=(await aufgabe()).id;await knopf('Später weiter').click();await warte(2500);
ok(/Was kannst du schon\?/.test(await p.locator('.kz-los').innerText()),'Start bietet die angefangene Prüfung an');
let KS=await stand();ok(KS.pruefung.z.verlauf.length==2,'zwei Antworten gespeichert');
await zumErsten();ok(!(await p.locator('.kd').count()),'erster Zugang: normale Ansicht');
ok(JSON.stringify(erste(await ls()))===JSON.stringify(ALT),'erster Zugang mitten in der Prüfung bytegleich');ok(await dbs()===DBS,'Datenbanken des ersten Zugangs unverändert '+DBS);
await p.click('nav [data-t=me]');await warte(800);ok(/1412/.test(await p.locator('.big').first().innerText()),'erster Zugang zeigt seinen Stand');
await zumKind();ok(JSON.stringify(await stand())===JSON.stringify(KS),'Kinderstand nach dem Wechsel unverändert');
await p.click('[data-kz=los]');await warte(800);a=await aufgabe();ok(a?.id==offen,'Prüfung geht mit derselben Aufgabe weiter');
for(;n<60&&(a=await aufgabe());n++){arten.add(a.art);if(!arten.has('seen-'+a.art)){arten.add('seen-'+a.art);await ansicht('aufgabe-'+a.art,{buehne:true})}
 await loese(a,St.stufeVon(a.thema)<2);await warte(500);const w=knopf('Weiter');if(await w.count())await w.click();await warte(300)}
ok(!(await aufgabe()),`Prüfung zu Ende nach ${n} Aufgaben (${[...arten].filter(x=>!x.startsWith('seen')).join(', ')})`);
await warte(800);ok(await p.locator('.kd .kz-kann').count()==1,'Ergebnisseite');await ansicht('ergebnis');
ok(!/\d/.test(await p.locator('#page').innerText()),'keine Zahl auf der Ergebnisseite');
KS=await stand();ok(KS.stufe===2&&KS.pruefung.ergebnis,'Stufe gespeichert: '+KS.stufe+' (erwartet 2, Nichts verschenken)');
await p.click('.kd [data-kz=heim]');await warte(400);const los=await p.locator('.kz-los').innerText();ok(/Weiter mit/.test(los),'Start: '+los.replace(/\n/g,' / '));await ansicht('start-danach');

// ---------- 4. Eine echte Lektion bis zum Schlusssatz (lektionen() liefert die Texte schon als Zeichenketten der Gruppe)
const L=await p.evaluate(async([n,los])=>{const S=await import('/kinder/stufen.js');S.laden(n,await (await fetch('/'+S.DATEIEN[n])).json());
 const l=S.lektionen(n,'k8');return l.find(x=>los.includes(S.text(x.titel)))||l[0]},[KS.stufe,los]);
ok(!!L&&!L.probe&&los.includes(L.titel),`Lektion „${L?.id}“ ist echt und steht auf dem großen Knopf`);
const art=s=>s.aufgabe||(typeof s.ziel=='number'||s.wahl?'wahl':null);
await p.click('[data-kz=los]');await warte(1500);ok(await p.locator('#stage').isVisible(),'Lektion auf der Bühne');
// KZ.9 (e): Zeigen kommt Satz für Satz (je Figur eine Blase, die Figur markiert); beim Einstieg zum Thema wert danach alle Werte nebeneinander
ok((await p.locator('#talk').innerText()).includes(L.schritte[0].text.split(/(?<=[.!?])\s+/)[0]),'erster Schritt gesprochen und sichtbar');
if(L.thema==='wert'&&L.schritte[0].art==='zeig'){await p.locator('#talk p.kz-werte').waitFor({timeout:30000});const bl=await p.locator('#talk p').allInnerTexts();
 ok(bl.every(t=>t.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/).length<=2),`Einstieg: höchstens zwei Sätze je Blase (${bl.length} Blasen)`);
 ok(/Bauer\s1 · Springer\s3 · Läufer\s3 · Turm\s5 · Dame\s9/.test(bl.at(-1)),'Einstieg: alle Werte nebeneinander: '+bl.at(-1));await ansicht('lektion-werte',{buehne:true})}
const gezeigt=new Set;
for(const[i,s]of L.schritte.entries()){
 if(s.art==='spiel'){await p.locator('#acts button:has-text("Spiel beenden")').waitFor({timeout:30000});if(!gezeigt.has('spiel'))await ansicht('lektion-spiel',{buehne:true});gezeigt.add('spiel');await p.click('#acts button:has-text("Spiel beenden")')}
 else if(s.art!=='zeig'&&s.ziel!=null){if(s.art==='zusammen')await warte(1800);
  const a={...s,art:art(s)||(await p.evaluate(async s=>(await import('/kinder/lauf.js')).eingabeArt(s),s))};
  if(s.art==='zusammen'){if(a.art=='wahl')await knopf(a.wahl[0]).waitFor({timeout:20000});else await knopf('Später weiter').waitFor({timeout:20000});
   const t=await p.locator('#talk').innerText(),k=await p.locator('#task').innerText();ok(k.includes(s.text.slice(0,30))&&!t.includes(s.text.slice(0,30)),`Schritt ${i+1} (zusammen): Satz nur einmal, als Aufgabe`)}
  if(!gezeigt.has(s.art+a.art)){if(a.art=='wahl')await knopf(a.wahl[0]).waitFor({timeout:20000});else await knopf('Später weiter').waitFor({timeout:20000});await ansicht(`lektion-${s.art}-${a.art}`,{buehne:true});gezeigt.add(s.art+a.art)}
  await loese(a);await warte(600);ok(/Richtig(\.| gewählt:)/.test(await p.locator('#talk').innerText()),`Schritt ${i+1} (${s.art}, ${a.art}): richtig`)}
 else if(!gezeigt.has('zeig')){await knopf('Weiter').waitFor({timeout:30000});await ansicht('lektion-zeig',{buehne:true});gezeigt.add('zeig')}
 await weiter()}
await p.locator('#talk:has-text("Heute hast du gelernt")').waitFor({timeout:20000});
ok((await p.locator('#talk').innerText()).includes(L.ziel.replace(/[.!]$/,'')),'Schlusssatz: was gelernt wurde');await ansicht('lektion-ende',{buehne:true});
await knopf('Zum Start').click();await warte(1200);KS=await stand();ok(/^\d{4}-\d\d-\d\d$/.test(KS.fertig[L.id]||''),'Lektion abgehakt');
const los2=await p.locator('.kz-los').innerText();ok(!los2.includes(L.titel)&&los2!==los,'Start: nächster Schritt danach – '+los2.replace(/\n/g,' / '));

// ---------- 5. Noch einmal wechseln: erster Zugang bytegleich, Kinderstand mit Prüfung und Lektion unverändert
const KALL=Object.fromEntries(Object.entries(await ls()).filter(([k])=>k.endsWith('@'+KID)));
await zumErsten();ok(JSON.stringify(erste(await ls()))===JSON.stringify(ALT),'erster Zugang nach Prüfung und Lektion bytegleich');ok(await dbs()===DBS,'Datenbanken des ersten Zugangs nach Prüfung und Lektion unverändert');
ok(!Object.keys(await ls()).some(k=>/^sc-kinder/.test(k)&&!k.includes('@')),'keine Kinderschlüssel ohne Zugangsendung');
await zumKind();const nach=Object.fromEntries(Object.entries(await ls()).filter(([k])=>k.endsWith('@'+KID)));
ok(JSON.stringify(nach)===JSON.stringify(KALL),'alle Schlüssel des Kindes unverändert ('+Object.keys(KALL).map(k=>k.split('@')[0]).join(', ')+')');
ok((await p.locator('.kz-los').innerText())===los2,'Startseite wie vor dem Wechsel');
await b.close();console.log(fehler.length?'FEHLER: '+fehler.join(' | '):'alles gut');process.exit(fehler.length?1:0);
