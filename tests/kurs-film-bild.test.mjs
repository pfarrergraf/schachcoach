// Echte Browserbilder; keine Engine, kein Ton, eigener freier Loopback-Port.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {Chess} from '../chess.js';
import {FORMATE,filmwert,kursbilder,drehplan,filmserver,filmbrowser,kursdaten,GEGNERPFEIL,STATFARBEN,film} from '../tools/kurs-film.mjs';

test('Bildabnahme: drei KU-Bilder je Kurs und Format, ganzes Brett, lesbarer Text und Frage ohne Lösung',async t=>{
 try{execFileSync('ffmpeg',['-version'],{stdio:'ignore'})}catch(e){if(e.code==='ENOENT'){t.skip('ffmpeg fehlt: Browser-Bildabnahme übersprungen');return}throw e}
 const chrome=process.env.CHROME||['/usr/bin/chromium','/usr/bin/google-chrome','/home/benjamin_graf/.local/bin/chromium'].find(p=>fs.existsSync(p));
 if(!chrome){t.skip('Chrome/Chromium fehlt: Browser-Bildabnahme übersprungen');return}
 const out='/tmp/schachcoach-kurse/film/kf-bildtest';fs.mkdirSync(out,{recursive:true});
 const tmp=fs.mkdtempSync(path.join(out,'browser-'));let srv,ch;
 try{
  srv=await filmserver(0);ch=filmbrowser(path.join(tmp,'profil'));
  const {targetId}=await ch.cdp('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await ch.cdp('Target.attachToTarget',{targetId,flatten:true});
  const c=(m,p)=>ch.cdp(m,p,sessionId);
  const js=async expression=>{const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'Browser-JavaScript fehlgeschlagen');return r.result.value};
  for(const id of ['probe-e','probe-n']){
  const F=JSON.parse(fs.readFileSync(new URL('../kurse/'+id+'.json',import.meta.url)));
  const werte=JSON.parse(fs.readFileSync(new URL('../kurse/'+id+'.wert.json',import.meta.url)));
  for(const [format,masse]of Object.entries(FORMATE)){
   const P=kursbilder(F,werte,{format}),plan=drehplan(P,{format});
   const lang=P.reduce((a,b)=>a.text.length>b.text.length?a:b);
   const auswahl=[P.find(b=>b.a.length),lang,P.at(-1)];
   await c('Emulation.setDeviceMetricsOverride',{...masse,deviceScaleFactor:1,mobile:false});
   await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]});
   await c('Page.navigate',{url:`http://127.0.0.1:${srv.address().port}/tools/kurs-film.html`});
   for(let i=0;!await js('window.bereit||false');i++){if(i>100)throw Error('Filmseite lädt nicht');await new Promise(r=>setTimeout(r,100))}
   await js(`lade(${JSON.stringify({titel:F.titel,side:F.seite,format})})`);
   for(const [i,b]of auswahl.entries()){
    await js(`bild(${JSON.stringify({...b,phase:'text'})})`);
    assert.deepEqual(await js('pruefe()'),[],format+' Bild '+i);
    const sicht=await js(`(()=>{const B=document.querySelector('#board'),r=B.getBoundingClientRect();return {
     width:r.width,height:r.height,figuren:B.querySelectorAll('.pc').length,
     ganz:[...B.querySelectorAll('.pc,.co')].every(e=>{const p=e.getBoundingClientRect();return p.left>=r.left-.5&&p.top>=r.top-.5&&p.right<=r.right+.5&&p.bottom<=r.bottom+.5}),
     pfeile:[...B.querySelectorAll('svg path')].map(e=>e.getAttribute('d')),text:document.querySelector('#text').textContent}})()`);
    assert.equal(sicht.width,sicht.height);assert.ok(sicht.width>=840);assert.equal(sicht.ganz,true);
    assert.equal(sicht.figuren,new Chess(b.fen).board().flat().filter(Boolean).length);
    assert.equal(sicht.text,b.text);assert.equal(sicht.pfeile.length,b.a.length);
    assert.ok(sicht.pfeile.every(d=>!d.includes('NaN')));
    const {data}=await c('Page.captureScreenshot',{format:'png'}),png=Buffer.from(data,'base64');
    assert.equal(png.readUInt32BE(16),masse.width);assert.equal(png.readUInt32BE(20),masse.height);
    fs.writeFileSync(path.join(out,`${F.id}.${format}.${i+1}.png`),png);
   }
   // Alle echten KU-Szenen müssen vollständig ins Bild passen, auch die Kurzfassung.
   for(const szene of plan.szenen){
    await js(`bild(${JSON.stringify(szene)})`);
    assert.equal(await js("document.querySelector('#muster').hidden"),!szene.musterZeile);
    assert.equal(await js("document.querySelector('#muster').textContent"),szene.musterZeile||'');
   }
   const i=plan.szenen.findIndex(b=>b.phase==='frage');
   const frage=plan.szenen[i],antwort=plan.szenen[i+1],b=antwort;
   await js(`bild(${JSON.stringify(frage)},0.5)`);
   assert.equal(await js("document.querySelector('#phase').textContent"),'Was spielst du? · '+(frage.fen.split(' ')[1]==='w'?'Weiß':'Schwarz')+' am Zug');
   // Nur der letzte Zug des Gegners als blauer Pfeil, nie die Antwort.
   assert.deepEqual(await js("[...document.querySelectorAll('#board svg path')].map(e=>e.getAttribute('fill'))"),frage.a.map(()=>GEGNERPFEIL));
   assert.ok(frage.a.every(([v,n])=>v+n!==antwort.zug.from+antwort.zug.to));
   assert.equal(await js("document.querySelector('#pause i').style.width"),'50%');
   // KF.7: Bei offener Frage keine Bewertungsleiste, das Brett bleibt an seinem Platz; mit der Auflösung kommt sie wieder.
   const brettVorher=await js("document.querySelector('#board').getBoundingClientRect().left");
   assert.equal(await js("getComputedStyle(document.querySelector('#wert')).visibility"),'hidden');
   await js(`bild(${JSON.stringify(antwort)})`);
   assert.equal(await js("document.querySelectorAll('#board svg path').length"),b.a.length);
   assert.equal(await js("getComputedStyle(document.querySelector('#wert')).visibility"),'visible');
   assert.equal(await js("document.querySelector('#board').getBoundingClientRect().left"),brettVorher);
   // Der Wächter muss echten Überlauf erkennen, nicht nur gute Bilder bestätigen.
   assert.ok((await js("document.querySelector('#text').textContent='Wort '.repeat(4000);pruefe()" )).some(f=>f.includes('läuft über')));
   await assert.rejects(()=>js(`bild(${JSON.stringify({...b,text:'Wort '.repeat(4000)})})`),/Text passt nicht/);
   // kf-film8: Mattangaben passen in die schmale Leiste, Klartext in der Zugzeile; bei offener Frage weder Leiste noch Klartext.
   for(const wert of [filmwert(1e4-120,b.fen),filmwert(1e4,b.fen),{...filmwert(1e4,b.fen),t:'Matt',klar:undefined}]){
    await js(`bild(${JSON.stringify({...b,wert})})`);assert.deepEqual(await js('pruefe()'),[],format+' '+wert.t);
    const l=await js(`(()=>{const w=document.querySelector('#wert').getBoundingClientRect(),z=document.querySelector('#wert b'),r=z.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(z);const t=g.getBoundingClientRect();
     return {t:z.textContent,innen:t.left>=w.left&&t.right<=w.right&&r.top>=w.top&&r.bottom<=w.bottom,zeile:document.querySelector('#zugzeile').textContent}})()`);
    assert.equal(l.t,wert.t);assert.ok(l.innen,format+' '+wert.t+' ragt aus der Leiste');
    assert.equal(l.zeile,[b.zeile,wert.klar].filter(Boolean).join(' · '));
   }
   await js(`bild(${JSON.stringify({...frage,wert:null})},0.5)`);assert.ok(!/ · |Matt in|gewinnt/.test(await js("document.querySelector('#zugzeile').textContent")));
   // KF.6: Statistiktafel, Falle, Vertiefungshinweis und Merkspruch-Schlusstafel in beiden Formaten (aus dem Kern quer).
   if(id!=='probe-e')continue;
   const kern=drehplan(kursbilder(F,werte,kursdaten(F))).szenen;
   const voll=kern.find(x=>x.statTafel);
   const tafeln={stat:voll,
    stat7:{...voll,text:'Schau auf die Zahlen: Je stärker die Spieler, desto seltener kommt b6, und die Großmeister spielen fast immer h6 oder nehmen auf d4.',
     statTafel:['1400','1600','1800','2000','2200','2500+','Großmeister'].map((stufe,i)=>({stufe,herkunft:i<6?'Lichess online':'am Brett',partien:i<5?190612-i*1200:9301405,zuege:['Sxd4','cxd4','0-0-0'].map((z,j)=>({san:z,zug:z+' '+(31-j*9)+' %',farbe:STATFARBEN[j],punkte:'Weiß holt '+(52+j)+' %'}))}))},falle:kern.find(x=>x.marke&&!x.statTafel&&x.zug&&x.text),vertiefung:kern.find(x=>x.tafel==='vertiefung'),merkspruch:kern.find(x=>x.tafel==='merkspruch')};
   for(const [name,szene]of Object.entries(tafeln)){
    assert.ok(szene,name+' fehlt im Kern');
    await js(`bild(${JSON.stringify(szene)})`);assert.deepEqual(await js('pruefe()'),[],format+' '+name);
    const sicht=await js(`(()=>{const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect();return {tafel:!q('#tafel').hidden,zeilen:q('#tafel').querySelectorAll('b').length,
     marke:q('#marke').hidden?'':q('#marke').textContent,schluss:!q('#schluss').hidden,spruch:q('#spruch').textContent,phase:q('#phase').textContent,muster:q('#muster').textContent,
     unterBrett:r('#tafel').top>=r('#board').bottom-.5,rechts:r('#tafel').left>=r('#board').right,schrift:parseFloat(getComputedStyle(q('#tafel')).fontSize),
     luecke:r('#tafel').top-r('#text').bottom,farben:q('#tafel').querySelectorAll('.z i').length,pfeile:document.querySelectorAll('#board svg path').length,herkunft:[...q('#tafel').querySelectorAll('span')].map(e=>e.textContent)}})()`);
    assert.equal(sicht.tafel,name.startsWith('stat'));assert.equal(sicht.schluss,name==='merkspruch');
    if(name.startsWith('stat')){assert.equal(sicht.zeilen,szene.statTafel.length);assert.ok(sicht.schrift>=27);assert.ok(format==='hoch'?sicht.unterBrett:sicht.rechts)
     // Jede Zeile nennt ihre Herkunft; quer steht die Tafel direkt unter dem Satz (kein leeres Drittel dazwischen).
     assert.ok(sicht.herkunft.every((h,i)=>h.startsWith(szene.statTafel[i].herkunft)));
     // Jeder farbige Zug der Tafel trägt sein Farbfeld; die Pfeile stehen auf dem Brett.
     assert.equal(sicht.farben,szene.statTafel.flatMap(z=>z.zuege).filter(x=>x.farbe).length);assert.equal(sicht.pfeile,szene.a.length);if(format==='quer')assert.ok(sicht.luecke<=40,'Lücke '+sicht.luecke)}
    if(name!=='vertiefung'&&name!=='merkspruch')assert.equal(sicht.marke,'Falle · Weiß stellt sie');
    if(name==='vertiefung')assert.equal(sicht.phase,'Vertiefung');
    if(name==='merkspruch'){assert.equal(sicht.spruch,szene.text);
     // Die Schlusstafel steht neben bzw. unter dem Brett der Schlussstellung und deckt keine Figur ab.
     assert.equal(await js(`(()=>{const s=document.querySelector('#schluss').getBoundingClientRect(),b=document.querySelector('#board').getBoundingClientRect();
      return (s.left>=b.right||s.top>=b.bottom)&&[...document.querySelectorAll('#board .pc')].every(e=>{const r=e.getBoundingClientRect();return !document.querySelector('#schluss').contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})})()`),true);
     assert.ok(await js(`document.querySelectorAll('#board .pc').length`)>0)}
    assert.equal(sicht.muster,szene.musterZeile||'');
    const {data}=await c('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${F.id}.${format}.kf6-${name}.png`),Buffer.from(data,'base64'));
   }
  }
  }
  // kf-film8: Hochkant bricht der Titel nicht nach „WM-“; der geschützte Bindestrich hat eine echte Glyphe (kein Ersatzkasten).
  const london=JSON.parse(fs.readFileSync(new URL('../kurse/e-london.json',import.meta.url)));
  assert.ok(london.titel.includes('WM-Kampf'),'Kurs trägt weiter den normalen Bindestrich');
  await c('Emulation.setDeviceMetricsOverride',{...FORMATE.hoch,deviceScaleFactor:1,mobile:false});
  await c('Page.navigate',{url:`http://127.0.0.1:${srv.address().port}/tools/kurs-film.html`});
  for(let i=0;!await js('window.bereit||false');i++){if(i>100)throw Error('Filmseite lädt nicht');await new Promise(r=>setTimeout(r,100))}
  await js(`lade(${JSON.stringify({titel:london.titel,side:london.seite,format:'hoch'})})`);
  const zeilen=`(()=>{const h=document.querySelector('#titel'),n=h.firstChild,i=n.data.indexOf('WM'),g=document.createRange();g.setStart(n,i);g.setEnd(n,i+8);
   return new Set([...g.getClientRects()].filter(r=>r.width>0).map(r=>Math.round(r.top))).size})()`;
  const titel=await js(`(()=>{const h=document.querySelector('#titel'),m=t=>{const s=document.createElement('span');s.textContent=t;h.append(s);const w=s.getBoundingClientRect().width;s.remove();return w};
   return {text:h.textContent,schluss:document.querySelector('#schlusstitel').textContent,hoehe:h.getBoundingClientRect().height,zeile:parseFloat(getComputedStyle(h).lineHeight),
    geschuetzt:m('\u2011'),normal:m('-'),kasten:m('\uE000')}})()`);
  assert.ok(titel.text.includes('WM\u2011Kampf')&&!titel.text.includes('WM-'),titel.text);assert.equal(titel.schluss,titel.text);
  assert.ok(titel.hoehe>titel.zeile*1.5,'Titel bricht hochkant überhaupt um (sonst prüft der Test nichts)');
  assert.equal(await js(zeilen),1,'„WM‑Kampf“ steht auf einer Zeile');
  assert.ok(Math.abs(titel.geschuetzt-titel.normal)<=titel.normal*.5&&Math.abs(titel.geschuetzt-titel.kasten)>.5,JSON.stringify(titel));
  t.diagnostic("kf-film8 Titelbreiten: "+JSON.stringify(titel));
  assert.deepEqual(await js('pruefe()'),[]);
  // Gegenprobe: mit normalem Bindestrich bricht dieselbe Zeile nach „WM-“.
  assert.equal(await js(`document.querySelector('#titel').textContent=${JSON.stringify(london.titel)};${zeilen}`),2);
  // Ein inaktiver Tab liefert unter Umständen keine Animationsframes. Auch dann
  // muss ein fertiges Standbild zurückkehren, damit der Renderer es aufnehmen kann.
  const werteLondon=JSON.parse(fs.readFileSync(new URL('../kurse/e-london.wert.json',import.meta.url)));
  const szene=kursbilder(london,werteLondon,{format:'hoch',...kursdaten(london)}).at(-1);
  assert.equal(await js(`(async()=>{const raf=window.requestAnimationFrame;let timer;
   window.requestAnimationFrame=()=>0;
   try{return await Promise.race([bild(${JSON.stringify({...szene,phase:'merkspruch'})}),
    new Promise(resolve=>{timer=setTimeout(()=>resolve('Animationsframe fehlt'),1000)})])}
   finally{window.requestAnimationFrame=raf;clearTimeout(timer)}})()`),true);
  assert.deepEqual(await js('pruefe()'),[]);
  const {data:stillbild}=await c('Page.captureScreenshot',{format:'png'});
  assert.ok(Buffer.from(stillbild,'base64').length>0,'Standbild ohne Animationstakt aufgenommen');
  t.diagnostic('Zwölf KU-Standbilder und zehn KF.6-Tafeln: '+out);
 }finally{
  if(ch)await ch.close();if(srv)await new Promise(r=>srv.close(r));
  fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3,retryDelay:100});
 }
});

test('render: ganzer stummer Film eines Probekurses (fängt Fehler im Renderpfad, die --plan nicht sieht)',async t=>{
 try{execFileSync('ffmpeg',['-version'],{stdio:'ignore'});execFileSync('ffprobe',['-version'],{stdio:'ignore'})}catch(e){if(e.code==='ENOENT'){t.skip('ffmpeg/ffprobe fehlen: Renderprobe übersprungen');return}throw e}
 if(!process.env.CHROME&&!['/usr/bin/chromium','/usr/bin/google-chrome','/home/benjamin_graf/.local/bin/chromium'].some(p=>fs.existsSync(p))){t.skip('Chrome/Chromium fehlt: Renderprobe übersprungen');return}
 const base='/tmp/schachcoach-kurse/film';fs.mkdirSync(base,{recursive:true});
 const out=fs.mkdtempSync(path.join(base,'kf-render-'));
 try{
  const r=await film(['probe-n','--format','hoch','--stumm','--film-dir',out],{port:0});
  assert.ok(fs.statSync(r.video).size>0);
  assert.ok(JSON.parse(fs.readFileSync(r.zeitleiste,'utf8')).length>0);
  assert.ok(r.sekunden>0);
 }finally{fs.rmSync(out,{recursive:true,force:true,maxRetries:3,retryDelay:100})}
});
