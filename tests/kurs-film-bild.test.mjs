// Echte Browserbilder; keine Engine, kein Ton, ausschließlich Port 8992.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {FOLGEN} from '../folgen.js';
import {Chess} from '../chess.js';
import {FORMATE,folgenbilder,drehplan,filmserver,filmbrowser} from '../tools/kurs-film.mjs';

test('Bildabnahme: drei Folgenbilder je Format, ganzes Brett, lesbarer Text und Frage ohne Lösung',async t=>{
 try{execFileSync('ffmpeg',['-version'],{stdio:'ignore'})}catch(e){if(e.code==='ENOENT'){t.skip('ffmpeg fehlt: Browser-Bildabnahme übersprungen');return}throw e}
 const chrome=process.env.CHROME||['/usr/bin/chromium','/usr/bin/google-chrome','/home/benjamin_graf/.local/bin/chromium'].find(p=>fs.existsSync(p));
 if(!chrome){t.skip('Chrome/Chromium fehlt: Browser-Bildabnahme übersprungen');return}
 const out='/tmp/schachcoach-kurse/film/kf-bildtest';fs.mkdirSync(out,{recursive:true});
 const tmp=fs.mkdtempSync(path.join(out,'browser-'));let srv,ch;
 try{
  srv=await filmserver();ch=filmbrowser(path.join(tmp,'profil'));
  const {targetId}=await ch.cdp('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await ch.cdp('Target.attachToTarget',{targetId,flatten:true});
  const c=(m,p)=>ch.cdp(m,p,sessionId);
  const js=async expression=>{const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'Browser-JavaScript fehlgeschlagen');return r.result.value};
  const F=FOLGEN[0],werte=JSON.parse(fs.readFileSync(new URL('../folgen-wert.json',import.meta.url)));
  const P=folgenbilder(F,werte),lang=P.reduce((a,b)=>a.text.length>b.text.length?a:b);
  const auswahl=[P.find(b=>b.a.length),lang,P.at(-1)];
  for(const [format,masse]of Object.entries(FORMATE)){
   await c('Emulation.setDeviceMetricsOverride',{...masse,deviceScaleFactor:1,mobile:false});
   await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]});
   await c('Page.navigate',{url:'http://127.0.0.1:8992/tools/kurs-film.html'});
   for(let i=0;!await js('window.bereit||false');i++){if(i>100)throw Error('Filmseite lädt nicht');await new Promise(r=>setTimeout(r,100))}
   await js(`lade(${JSON.stringify({titel:F.titel,side:F.side,format})})`);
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
   // Gleicher echter Folgenzug, einmal als Denkpause und einmal als Auflösung.
   const b=P.find(b=>b.zug&&b.a.length),[frage,antwort]=drehplan([{...b,frage:true}]).szenen;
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
  t.diagnostic('Sechs Standbilder: '+out);
 }finally{
  if(ch)await ch.close();if(srv)await new Promise(r=>srv.close(r));
  fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3,retryDelay:100});
 }
});
