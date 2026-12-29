// Testdaten ausschließlich im begrenzten Testserver; kein Produktionsindex wird geschrieben.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {filmbrowser} from '../tools/kurs-film.mjs';

test('Kursseite: Handy/Desktop, hell/dunkel, Kursadresse, Metadaten, lokale Videos und Fehlerfälle',async t=>{
 const chrome=process.env.CHROME||['/usr/bin/chromium','/usr/bin/google-chrome','/home/benjamin_graf/.local/bin/chromium'].find(p=>fs.existsSync(p));
 if(!chrome){t.skip('Chromium fehlt: Browserabnahme übersprungen');return}
 const out='/tmp/schachcoach-kurse/film/kf-seitentest';fs.mkdirSync(out,{recursive:true});
 const tmp=fs.mkdtempSync(path.join(out,'browser-')),requests=[];
 const kurse=[
  {id:'e-probe',art:'eroeffnung',rang:1,titel:'Testkurs: Ein Plan für die Eröffnung',kurz:'Du entwickelst deine Figuren und bringst deinen König in Sicherheit.',stand:'geprueft'},
  {id:'n-probe',art:'endspiel',rang:1,titel:'Testkurs: König und Bauer',kurz:'Du erkennst, wann dein König vor den Bauern gehört.',stand:'entwurf',video:'film/test.mp4'},
  {id:'e-ohne-player',art:'eroeffnung',rang:2,titel:'Testkurs: Entwicklung',kurz:'Du besetzt das Zentrum.',stand:'plan',video:'https://fremd.invalid/video.mp4'}
 ];
 let modus='ok',ch;
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1:8992');requests.push(u.pathname);
  if(u.pathname==='/kurse/index.json'){
   res.writeHead(modus==='fehler'?404:200,{'Content-Type':'application/json'});
   res.end(modus==='leer'?'[]':modus==='kaputt'?'{}':JSON.stringify(kurse));return;
  }
  const datei={'/kurse.html':['kurse.html','text/html'],'/kurse-seite.js':['kurse-seite.js','text/javascript']}[u.pathname];
  if(!datei){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':datei[1]+'; charset=utf-8'});res.end(fs.readFileSync(new URL('../'+datei[0],import.meta.url)));
 });
 const listen=()=>new Promise((resolve,reject)=>{const fehler=e=>{server.off('listening',bereit);reject(e)},bereit=()=>{server.off('error',fehler);resolve()};
  server.once('error',fehler);server.once('listening',bereit);server.listen(8992,'127.0.0.1')});
 try{
  // Das volle Gate darf den Port kurz mit der KF-Filmbildabnahme teilen.
  for(let i=0;;i++){try{await listen();break}catch(e){if(e.code!=='EADDRINUSE'||i>=20)throw e;await new Promise(r=>setTimeout(r,1000))}}
  ch=filmbrowser(path.join(tmp,'profil'));
  const {targetId}=await ch.cdp('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await ch.cdp('Target.attachToTarget',{targetId,flatten:true});
  const c=(m,p)=>ch.cdp(m,p,sessionId);
  const js=async expression=>{const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'Browser-JavaScript fehlgeschlagen');return r.result.value};
  await c('Network.enable');await c('Network.setBlockedURLs',{urls:['https://*','http://fremd.invalid/*']});
  const lade=async(suche='')=>{
   await js('globalThis.__alteSeite=true');
   await c('Page.navigate',{url:'http://127.0.0.1:8992/kurse.html'+suche});
   for(let i=0;;i++){
    try{if(await js('!globalThis.__alteSeite&&document.querySelector("#inhalt")?.getAttribute("aria-busy")==="false"'))break}
    catch(e){if(!/context|navigat/i.test(e.message))throw e}
    if(i>100)throw Error('Kursseite lädt nicht');await new Promise(r=>setTimeout(r,50));
   }
  };
  for(const [name,width,height]of [['handy',390,800],['desktop',1280,800]])for(const farbe of ['light','dark']){
   await c('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
   await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:farbe}]});
   await lade();
   assert.equal(await js('document.querySelectorAll("article").length'),3);
   assert.deepEqual(await js('[...document.querySelectorAll("h2")].map(e=>e.textContent)'),['Eröffnungen','Endspiele']);
   assert.equal(await js('document.documentElement.scrollWidth<=innerWidth'),true);
   assert.equal(await js('[...document.querySelectorAll("article,.knopf")].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})'),true);
   assert.equal(await js('[...document.querySelectorAll(".knopf")].every(e=>e.getBoundingClientRect().height>=44)'),true);
   assert.equal(await js('document.querySelector("video").preload'),'none');
   assert.equal(await js('document.querySelectorAll("video").length'),1);
   assert.equal(await js('document.querySelector(".knopf").getAttribute("href")'),'index.html#kurs=e-probe');
   assert.equal(await js('document.querySelector(".adresse").getAttribute("href")'),'kurse.html?k=e-probe');
   const {data}=await c('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${name}.${farbe}.png`),Buffer.from(data,'base64'));
   await lade('?k=e-probe');
   assert.equal(await js('document.title'),kurse[0].titel+' · Schachcoach');
   assert.equal(await js('document.querySelector("meta[name=description]").content'),kurse[0].kurz);
   assert.equal(await js('document.querySelectorAll("article").length'),1);
   assert.equal(await js('document.querySelector("h1").textContent'),kurse[0].titel);
   const bild=await c('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${name}.${farbe}.kurs.png`),Buffer.from(bild.data,'base64'));
  }
  await lade('?k=unbekannt');assert.equal(await js('document.querySelector("h1").textContent'),'Kurs nicht gefunden');
  assert.equal(await js('document.querySelectorAll("article").length'),0);
  // Indextexte bleiben Text, auch im Kopf. Unbekannte Stände erfinden keine Prüfung.
  kurse[0].titel='<img src=x onerror=alert(1)>';kurse[0].stand='__proto__';await lade('?k=e-probe');
  assert.equal(await js('document.querySelectorAll("img,iframe").length'),0);
  assert.equal(await js('document.querySelector("h1").textContent'),kurse[0].titel);
  assert.equal(await js('document.querySelector(".stand").textContent'),'In Vorbereitung');
  modus='leer';await lade();assert.equal(await js('document.querySelectorAll(".leer").length'),2);
  for(const m of ['fehler','kaputt']){modus=m;await lade();assert.match(await js('document.querySelector("#meldung").textContent'),/nicht verfügbar/)}
  assert.ok(requests.includes('/kurse/index.json'));
  assert.ok(requests.every(p=>['/kurse.html','/kurse-seite.js','/kurse/index.json','/favicon.ico'].includes(p)),JSON.stringify(requests));
  t.diagnostic('Acht Standbilder mit Testkursen: '+out);
 }finally{
  if(ch)await ch.close();if(server.listening)await new Promise(r=>server.close(r));
  fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3,retryDelay:100});
 }
});
