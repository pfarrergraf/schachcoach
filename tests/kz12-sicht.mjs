// KZ.12 Browserprüfung (nicht im Gate): Zugang anlegen, finden, wechseln, zurück – mit Fertig/Abbrechen, Rand und Zurück-Taste (Escape)
// an jeder Stelle. 412×790 mit Berührung. Server vorher: python3 -m http.server 8983 --bind 127.0.0.1.
// Aufruf: node tests/kz12-sicht.mjs [hell|dunkel]  (PW, CHROME wie tests/kz1-sicht.mjs). Bilder nach /tmp/kz12-*.png. Nur erfundene Namen.
const {chromium}=await import(process.env.PW||process.env.HOME+'/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const U='http://127.0.0.1:8983/',farbe=process.argv[2]=='dunkel'?'dark':'light',fehler=[],ok=(b,t)=>{console.log((b?'ok   ':'FEHL ')+t);if(!b)fehler.push(t)};
const b=await chromium.launch({executablePath:process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'});
const ctx=await b.newContext({viewport:{width:412,height:790},hasTouch:true,isMobile:true,colorScheme:farbe,serviceWorkers:'block'});
const seite=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>fehler.push('PAGEERR '+e.message));return p};
const ls=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
const liste=async p=>JSON.parse((await ls(p))['sc-zugaenge']||'{"l":[{"id":"a"}],"akt":"a"}');
const bild=(p,n)=>p.screenshot({path:`/tmp/kz12-${n}-${farbe}.png`});
const w=(p,ms=350)=>p.waitForTimeout(ms);
const dlg=p=>p.locator('dialog.zg');const kopfText=p=>p.locator('dialog.zg .x').innerText();
const rand=p=>p.touchscreen.tap(206,30);
const neuLaden=async(p,f)=>{await Promise.all([p.waitForEvent('load'),f()]);await w(p,2500)};
const huerde=async p=>{const q=await p.locator('label[for=zg-h]').innerText(),[x,y]=q.match(/\d+/g).map(Number);return x*y};

let p=await seite();await p.goto(U);await w(p,2500);
// 1. Ein Zugang: kein Zeichen; Einstellungen zeigen „Zugänge“ ganz oben
ok(await p.locator('#zug').isHidden(),'ein Zugang: kein Zeichen oben');
await p.tap('#set');await w(p);
const secs=await p.locator('dialog.sh .sh-b > h3.sec').allInnerTexts();ok(secs[0]=='Zugänge','Einstellungen: Zugänge ganz oben ('+secs.slice(0,3).join(', ')+')');
// 2. Formular: Abbrechen statt Fertig, leerer Name markiert, Tastatur
await p.tap('[data-zug=neu]');await w(p);ok(await kopfText(p)=='Abbrechen','Formular: oben „Abbrechen“');
await p.tap('dialog.zg [data-s]');await w(p,200);
ok(await p.locator('#zg-n').getAttribute('aria-invalid')=='true','leerer Name: Feld markiert');ok(/Namen/.test(await p.locator('#zg-nh').innerText()),'Hinweis direkt unter dem Feld');
ok(await p.evaluate(()=>document.activeElement?.id=='zg-n'),'Feld hat den Fokus (Tastatur)');
const ny=await p.locator('#zg-n').boundingBox(),hy=await p.locator('#zg-nh').boundingBox();ok(hy.y>ny.y&&hy.y-ny.y-ny.height<20,'Hinweis sitzt unter dem Feld');await bild(p,'leer');
// ohne Namen: Abbrechen schließt ohne Frage
await p.tap('dialog.zg .x');await w(p);ok(!(await dlg(p).count()),'ohne Namen: Abbrechen schließt sofort');ok((await liste(p)).l.length==1,'nichts angelegt');
// mit Namen: Abbrechen fragt, Weiter bearbeiten behält den Namen
await p.tap('[data-zug=neu]');await w(p);await p.tap('#zg-n');await p.keyboard.type('Kind A');await w(p,100);
await p.tap('dialog.zg .x');await w(p,200);ok(/„Kind A“ nicht anlegen\?/.test(await dlg(p).innerText()),'mit Namen: Abbrechen fragt erst');await bild(p,'frage');
await p.tap('dialog.zg [data-weiter]');await w(p,200);ok(await p.locator('#zg-n').inputValue()=='Kind A','Weiter bearbeiten behält den Namen');
// Zurück-Taste (Escape) im Formular: fragt; zweimal Escape hintereinander: kein Anlegen, kein verwaistes Fenster
await p.keyboard.press('Escape');await w(p,200);ok(await dlg(p).count()&&/nicht anlegen/.test(await dlg(p).innerText()),'Zurück-Taste im Formular fragt');
await p.keyboard.press('Escape');await w(p,300);const n2=await dlg(p).count();
ok(n2==0||await p.locator('#zg-n').count(),'zweite Zurück-Taste: zurück ins Formular oder Fenster zu ('+(n2?'Formular':'zu')+')');
if(n2){await p.tap('dialog.zg .x');await w(p,200);await p.tap('dialog.zg [data-verwerfen]');await w(p)}
ok(!(await p.locator('dialog.zg').count()),'kein Zugangsfenster mehr offen');ok((await liste(p)).l.length==1,'weiter nichts angelegt');
// Rand im Formular fragt ebenfalls
await p.tap('[data-zug=neu]');await w(p);await p.tap('#zg-n');await p.keyboard.type('Kind A');await rand(p);await w(p,200);ok(/nicht anlegen/.test(await dlg(p).innerText()),'Rand im Formular fragt');
await p.tap('dialog.zg [data-weiter]');await w(p,200);
// 3. Anlegen → „Kind A ist angelegt. Jetzt öffnen?“; Rand schließt, Zugang bleibt, Hinweis und Zeichen auf der Startseite
await p.tap('dialog.zg [data-g=k5]');await p.tap('dialog.zg [data-c=mond]');await p.tap('dialog.zg [data-s]');await w(p);
const t=await dlg(p).innerText();ok(/Kind A ist angelegt\. Jetzt öffnen\?/.test(t),'Jetzt öffnen? nach dem Anlegen');ok(await p.locator('dialog.zg [data-j]').innerText()=='Jetzt öffnen','Hauptknopf „Jetzt öffnen“');
ok(/Später/.test(t)&&/Zum Wechseln oben auf der Startseite/.test(t),'darunter Später und der Hinweis');await bild(p,'angelegt');
await rand(p);await w(p,600);ok(!(await p.locator('dialog').count()),'Rand nach dem Anlegen: alles zu');
let L=await liste(p);ok(L.l.length==2&&L.akt=='a','Zugang besteht, Erwachsene bleibt aktiv');
ok(await p.locator('#zug').isVisible(),'Zeichen oben sichtbar');ok(/Erwachsene/.test(await p.locator('#zug').innerText()),'mit Namen des aktiven Zugangs');
ok(/Kind A ist angelegt\. Zum Wechseln/.test(await p.locator('.zg-hinweis').innerText().catch(()=>'')),'Hinweis auf der Startseite');
const zb=await p.locator('#zug').boundingBox();ok(zb.height>=44&&zb.x<60,'Zeichen oben links, Tippfläche ≥ 44 px');await bild(p,'start');
// nicht auf anderen Seiten
await p.tap('nav [data-t=lessons]');await w(p);ok(await p.locator('#zug').isHidden(),'nicht auf Eröffnungen');await p.tap('nav [data-t=home]');await w(p);
// 4. Wer spielt? über das Zeichen: Abbrechen, Escape, Rand schließen ohne Wechsel
for(const[n,f]of[['Abbrechen',()=>p.tap('dialog.zg .x')],['Zurück-Taste',()=>p.keyboard.press('Escape')],['Rand',()=>rand(p)]]){
 await p.tap('#zug');await w(p);ok(/Wer spielt\?/.test(await dlg(p).innerText()),'Zeichen öffnet Wer spielt? ('+n+')');await f();await w(p);
 ok(!(await dlg(p).count())&&(await liste(p)).akt=='a','„'+n+'“ schließt ohne Wechsel')}
await p.tap('#zug');await w(p);await bild(p,'wer');await neuLaden(p,()=>p.tap('dialog.zg [data-id]:not(.zg-letzt)'));
L=await liste(p);ok(L.akt!='a','gewechselt zu Kind A');ok(/Kind A/.test(await p.locator('#zug').innerText()),'Kinderstartseite: Zeichen „Kind A“');ok(!(await dlg(p).count()),'nach dem Wechsel keine erneute Frage');
await bild(p,'kind');
// 5. Aus dem Kinderzugang zurück nur mit der Hürde
await p.tap('#zug');await w(p);await p.tap('dialog.zg [data-id=a]');await w(p);ok(/Das ist für Erwachsene/.test(await dlg(p).innerText()),'Hürde vor dem Wechsel zu Erwachsene');
await p.fill('#zg-h','1');await p.tap('dialog.zg [data-ok]');await w(p,200);ok(/stimmt nicht/.test(await dlg(p).innerText()),'falsche Antwort: bleibt');
await p.tap('dialog.zg [data-zur]');await w(p,200);ok(await p.locator('dialog.zg [data-id]').count()==2,'Zurück: wieder die Auswahl');
await p.keyboard.press('Escape');await w(p);ok(!(await dlg(p).count())&&(await liste(p)).akt!='a','Zurück-Taste: Kind bleibt');
await p.tap('#zug');await w(p);await p.tap('dialog.zg [data-id=a]');await w(p);await p.fill('#zg-h',String(await huerde(p)));
await neuLaden(p,()=>p.tap('dialog.zg [data-ok]'));ok((await liste(p)).akt=='a','richtige Antwort: zurück bei Erwachsene');
ok(!(await p.locator('.zg-hinweis').count()),'Hinweis nur bis zum Wechsel');
// 6. Einstellungen: Wechseln je Zugang; Anlegen mit langem Namen, Escape nach dem Anlegen lässt den Zugang bestehen
await p.tap('#set');await w(p);ok(await p.locator('dialog.sh .zg-srow').count()==2,'Einstellungen: je Zugang eine Zeile');ok(await p.locator('[data-zw]').count()==1&&/Jetzt/.test(await p.locator('dialog.sh .zg-srow').first().innerText()),'aktiver „Jetzt“, anderer „Wechseln“');
await bild(p,'einstellungen');
await p.tap('[data-zug=neu]');await w(p);await p.tap('#zg-n');await p.keyboard.type('Maximiliane Sophie Muste');await p.tap('dialog.zg [data-s]');await w(p);
await p.keyboard.press('Escape');await w(p,600);ok(!(await p.locator('dialog').count()),'Zurück-Taste nach dem Anlegen: zu');ok((await liste(p)).l.length==3,'langer Name angelegt');
ok(/Maximiliane Sophie Muste ist angelegt/.test(await p.locator('.zg-hinweis').innerText().catch(()=>'')),'Hinweis nach Zurück-Taste');
await p.tap('#set');await w(p);await neuLaden(p,()=>p.tap('[data-zw]:right-of(:text("Maximiliane"))').catch(()=>p.locator('[data-zw]').last().tap()));
ok(/Maximiliane/.test(await p.locator('#zug').innerText()),'Wechseln aus den Einstellungen');const kb=await p.locator('#zug').boundingBox(),tb=await p.locator('#title').boundingBox().catch(()=>null);
ok(kb.width<=412*.42+1,'langer Name gekürzt ('+Math.round(kb.width)+' px)');await bild(p,'lang');
// 7. Neuer Start: „Wer spielt?“ ohne Abbrechen; zweimal Zurück-Taste lässt den letzten Zugang laufen
await p.close();p=await seite();await p.goto(U);await w(p,1500);ok(/Wer spielt\?/.test(await dlg(p).innerText().catch(()=>'')),'neuer Start fragt');ok(!(await p.locator('dialog.zg .x').count()),'Start-Frage ohne Abbrechen');
await p.keyboard.press('Escape');await w(p,200);await p.keyboard.press('Escape');await w(p,2500);ok(!(await dlg(p).count()),'kein verwaistes Fenster');
ok(/Maximiliane/.test(await p.locator('#zug').innerText().catch(()=>'')),'App läuft mit dem letzten Zugang');
// 8. „Fertig“ nach dem Anlegen und in der Übersicht; Löschen bis auf einen Zugang
await p.tap('#zug');await w(p);await p.tap('dialog.zg [data-id=a]');await w(p);await p.fill('#zg-h',String(await huerde(p)));await neuLaden(p,()=>p.tap('dialog.zg [data-ok]'));
await p.tap('#set');await w(p);await p.tap('[data-zug=neu]');await w(p);await p.tap('#zg-n');await p.keyboard.type('Kind C');await p.tap('dialog.zg [data-s]');await w(p);
ok(await kopfText(p)=='Fertig','nach dem Anlegen oben „Fertig“');await p.tap('dialog.zg .x');await w(p,600);ok(!(await p.locator('dialog').count()),'Fertig nach dem Anlegen: zu');
ok((await liste(p)).l.length==4,'Kind C besteht');ok(/Kind C ist angelegt/.test(await p.locator('.zg-hinweis').innerText().catch(()=>'')),'Hinweis nach Fertig');
await p.tap('#set');await w(p);await p.tap('dialog.sh [data-zug]:not([data-zug=neu])');await w(p);ok(await kopfText(p)=='Fertig','Übersicht: oben „Fertig“');
await p.tap('dialog.zg .x');await w(p);ok(!(await dlg(p).count())&&await p.locator('dialog.sh').count()==1,'Fertig in der Übersicht: zurück in die Einstellungen');
await p.tap('dialog.sh [data-zug]:not([data-zug=neu])');await w(p);await p.tap('dialog.zg [data-l]');await w(p,200);await p.tap('dialog.zg [data-nein]');await w(p,200);
ok((await liste(p)).l.length==4&&await p.locator('dialog.zg [data-l]').count()==3,'Behalten: nichts gelöscht');
for(let i=0;i<3;i++){await p.tap('dialog.zg [data-l]');await w(p,200);await p.tap('dialog.zg [data-ja]');await w(p,400)}
ok((await liste(p)).l.length==1&&/ist gelöscht/.test(await dlg(p).innerText()),'bis auf einen Zugang gelöscht');
await p.tap('dialog.zg .x');await w(p);ok(await p.locator('dialog.sh .zg-srow').count()==0&&await p.locator('dialog.sh [data-zug=neu]').count()==1,'Einstellungen: nur noch Weiteren Zugang anlegen');
await p.tap('dialog.sh .x');await w(p,600);ok(await p.locator('#zug').isHidden(),'ein Zugang: Zeichen wieder weg');ok(!(await p.locator('.zg-hinweis').count()),'kein Hinweis auf gelöschten Zugang');await bild(p,'geloescht');
console.log(fehler.length?`\n${fehler.length} Fehler:\n`+fehler.join('\n'):'\nalles grün');await b.close();process.exit(fehler.length?1:0)
