// Echte Browserbilder; keine Engine, kein Ton, eigener freier Loopback-Port.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {Chess} from '../chess.js';
import {FORMATE,kursbilder,drehplan,filmserver,filmbrowser} from '../tools/kurs-film.mjs';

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
   for(const szene of plan.szenen)await js(`bild(${JSON.stringify(szene)})`);
   const i=plan.szenen.findIndex(b=>b.phase==='frage');
   const frage=plan.szenen[i],antwort=plan.szenen[i+1],b=antwort;
   await js(`bild(${JSON.stringify(frage)},0.5)`);
   assert.equal(await js("document.querySelector('#phase').textContent"),'Was spielst du? · '+(frage.fen.split(' ')[1]==='w'?'Weiß':'Schwarz')+' am Zug');
   assert.equal(await js("document.querySelectorAll('#board svg path').length"),0);
   assert.equal(await js("document.querySelector('#pause i').style.width"),'50%');
   await js(`bild(${JSON.stringify(antwort)})`);
   assert.equal(await js("document.querySelectorAll('#board svg path').length"),b.a.length);
   // Der Wächter muss echten Überlauf erkennen, nicht nur gute Bilder bestätigen.
   assert.ok((await js("document.querySelector('#text').textContent='Wort '.repeat(4000);pruefe()" )).some(f=>f.includes('läuft über')));
   await assert.rejects(()=>js(`bild(${JSON.stringify({...b,text:'Wort '.repeat(4000)})})`),/Text passt nicht/);
  }
  }
  t.diagnostic('Zwölf KU-Standbilder: '+out);
 }finally{
  if(ch)await ch.close();if(srv)await new Promise(r=>srv.close(r));
  fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3,retryDelay:100});
 }
});
