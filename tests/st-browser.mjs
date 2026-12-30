// ST.2 Nachprüfung im Browser (kein Gate-Test): Chromium headless auf Port 8988, gedachter Index statt audio/.
//   node tests/st-browser.mjs [lektion|fallen|abbruch] [lektions-id]
// audio/ wird nie gelesen: /audio/index.json ist ein leerer Index, jeder Baustein „vorhanden“ und spielt /tmp/st-still.m4a (2 s Stille).
// AUDIO=<Ordner> (Lauf mit echten Clips, nur KAI/Integrator): /audio/ kommt aus diesem Ordner, Index und segments bleiben echt.
// voice.js talk/hush/Clip-Start/-Ende landen in globalThis.__log; app.js bekommt window.__T für die Steuerung.
import fs from 'fs';import http from 'http';import path from 'path';import {spawn,execFileSync} from 'child_process';import {fileURLToPath} from 'url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),ART=process.argv[2]||'lektion',LID=process.argv[3]||'ital-main',STILL='/tmp/st-still.m4a',AUDIO=process.env.AUDIO?path.resolve(process.env.AUDIO):null;
if(!fs.existsSync(STILL))execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','lavfi','-i','anullsrc=r=24000:cl=mono','-t','2','-c:a','aac','-b:a','32k',STILL]);
const TYP={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json'};
const ers=(s,a,b)=>{if(!s.includes(a))throw Error('Stelle fehlt: '+a.slice(0,60));return s.replace(a,()=>b)};
const L='globalThis.__log?.push';
const patch={
 'voice.js':s=>{if(!AUDIO)s=ers(s,'segments(t,k=>hash(k)in x.clips,at)','segments(t,k=>(x.clips[hash(k)]??=[0,0,1e9],true),at)');
  s=ers(s,'opt.onseg?.(t,at[i]);await play(u,g)',`opt.onseg?.(t,at[i]);${L}(['seg',seg[i],performance.now()|0]);await play(u,g)`);
  s=ers(s,'const end=()=>{',`const end=()=>{${L}(['end',performance.now()|0,+el.currentTime.toFixed(2)]);`);
  s=ers(s,'export function talk(t){',`export function talk(t){${L}(['talk',t,performance.now()|0,opt.on]);`);
  s=ers(s,'export function hush(){',`export function hush(){${L}(['hush',busy,performance.now()|0]);`);return s},
 'coachpartie-lauf.js':s=>{s=ers(s,'try{await Promise.race([pause(Co.lesezeit(texte)),',`${L}(['vonSelbst',Co.lesezeit(texte),performance.now()|0,texte.join(' ')]);try{await Promise.race([pause(Co.lesezeit(texte)),`);
  return ers(s,"}finally{weck=null;el?.removeEventListener('pointerdown',tipp)}",`}finally{weck=null;el?.removeEventListener('pointerdown',tipp);${L}(['weiter',performance.now()|0])}`)},
 'app.js':s=>s+'\nwindow.__T={B,get S(){return S},vo,tab,lernen,get LZ(){return LZ},start,lesson,fallen,LESSONS,Chess,V};globalThis.__log=[];window.bereit=1;\n'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);
 if(AUDIO&&u.startsWith('/audio/')){const f=path.join(AUDIO,u.slice(7));if(!f.startsWith(AUDIO+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':f.endsWith('.json')?'application/json':'audio/mp4','cache-control':'no-store'});return r.end(fs.readFileSync(f))}
 if(u=='/audio/index.json'){r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify({type:'audio/mp4',packs:['still.m4a'],clips:{}}))}
 if(u=='/audio/still.m4a'){r.writeHead(200,{'content-type':'audio/mp4'});return r.end(fs.readFileSync(STILL))}
 const f=path.join(R,u=='/'?'index.html':u);if(u.startsWith('/audio/')||u=='/sw.js'||/\/(\.env|\.cache|_scratch|plan\.bin)/.test(u)||!f.startsWith(R)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}
 let b=fs.readFileSync(f);const p=patch[path.relative(R,f)];if(p)b=p(b.toString());r.writeHead(200,{'content-type':TYP[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});r.end(b)});
await new Promise((ok,no)=>srv.listen(8988,'127.0.0.1',ok).on('error',no));
const prof=fs.mkdtempSync('/tmp/st-chrom-'),ch=spawn('/home/benjamin_graf/.local/bin/chromium',['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','pipe']});
const ws=await new Promise((ok,no)=>{let s='';ch.stderr.on('data',d=>{s+=d;const m=s.match(/ws:\/\/\S+/);m&&ok(m[0])});ch.on('exit',()=>no(Error('Chromium startet nicht: '+s)))}),W=new WebSocket(ws);await new Promise(r=>W.onopen=r);
let nr=0;const offen=new Map,fehler=[];W.onmessage=e=>{const m=JSON.parse(e.data),p=offen.get(m.id);if(p){offen.delete(m.id);m.error?p[1](Error(m.error.message)):p[0](m.result)}
 else if(m.method=='Runtime.exceptionThrown')fehler.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method=='Runtime.consoleAPICalled'&&m.params.type=='error')fehler.push(m.params.args.map(a=>a.value??a.description).join(' '))};
const cdp=(method,params={},sessionId)=>new Promise((ok,no)=>{offen.set(++nr,[ok,no]);W.send(JSON.stringify({id:nr,method,params,sessionId}))});
const{targetId}=await cdp('Target.createTarget',{url:'about:blank'}),{sessionId:S}=await cdp('Target.attachToTarget',{targetId,flatten:true}),c=(m,p)=>cdp(m,p,S);
const js=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'JS');return r.result.value};
const zz=ms=>new Promise(r=>setTimeout(r,ms));
await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:420,height:900,deviceScaleFactor:1,mobile:true});await c('Page.navigate',{url:'http://127.0.0.1:8988/'});
for(let i=0;!await js('window.bereit||0').catch(()=>0);i++){if(i>150)throw Error('Seite lädt nicht');await zz(100)}
const aac=await js(`new Audio().canPlayType('audio/mp4; codecs="mp4a.40.2"')`);console.log('AAC:',JSON.stringify(aac));
await js(`(()=>{const T=__T;T.S.voice=true;T.S.vmode=2;T.vo();return 1})()`);
// Bot: zieht den erwarteten Zug der Lektion (Hauptlinie oder Abzweig), sobald das Brett frei ist
const BOT=`(L)=>{const T=__T,M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,k=f=>f.split(' ').slice(0,4).join(' ');
 const nxt=()=>{const f=k(T.B.game.fen());for(const p of [L.line,...[].concat(L.alt||[]).map(a=>a.line)]){const g=new T.Chess();if(k(g.fen())==f&&p[0])return g.move(M(p[0]));for(let i=0;i<p.length-1;i++){try{g.move(M(p[i]))}catch{break}if(k(g.fen())==f){try{return g.move(M(p[i+1]))}catch{}}}}return null};
 return nxt}`;
const zustand=()=>js(`({acts:[...document.querySelectorAll('#acts button')].map(b=>b.textContent),task:document.querySelector('#task')?.textContent||'',talk:[...document.querySelectorAll('#talk > *')].slice(-2).map(e=>e.textContent.slice(0,90)),can:__T.B.can,title:document.querySelector('#title').textContent})`);
const log=()=>js('globalThis.__log.splice(0)');const alle=[];const t0=Date.now();
const zeige=(l)=>{for(const e of l){alle.push(e);console.log(String(e[2]??e[1]).padStart(7),e[0],e[0]=='talk'||e[0]=='seg'?JSON.stringify(e[1]).slice(0,110):JSON.stringify(e.slice(1)))}};
async function lauf(maxS,{zug=true,stopBei=null}={}){let leer=0,zuletzt='';for(let s=0;s<maxS*4;s++){await zz(250);zeige(await log());const z=await zustand();const key=JSON.stringify([z.acts,z.title]);if(key!=zuletzt){console.log('   [acts]',z.title,'|',z.acts.join(' · ')||'(leer)','| task:',z.task.slice(0,60));zuletzt=key}
  if(stopBei&&z.acts.some(a=>stopBei.test(a)))return z;
  const los=z.acts.find(a=>/^(Los geht|Weiter|Verstanden|Alles klar|Starten)/.test(a));if(los){await zz(300);await js(`[...document.querySelectorAll('#acts button')].find(b=>b.textContent==${JSON.stringify(los)}).click()`);console.log('   >> Knopf',los)}
  if(!z.acts.length&&!z.can){leer++;if(leer==40)console.log('   !! 10 s ohne Knopf und ohne Zug, talk:',z.talk)}else leer=0;
  if(zug&&z.can){const m=await js(`(()=>{const n=(${BOT})(__T.LESSONS.find(x=>x.id==${JSON.stringify(LID)}))();if(!n)return null;__T.B.try(n.from,n.to);return n.san})()`);if(m)console.log('   >> Zug',m)}}
 return zustand()}
try{
 if(ART=='lektion'||ART=='fallen'){const g=await js(`(()=>{const L=__T.LESSONS.find(x=>x.id==${JSON.stringify(LID)});__T.tab('lessons');document.querySelector('[data-g="'+CSS.escape(L.group)+'"]')?.click();const b=document.querySelector('[data-l="${LID}"]');b?.click();return !!b})()`);if(!g)throw Error('Lektionsknopf fehlt');
  const z=await lauf(240,{stopBei:/Selbst üben/});console.log('Ende Lektion nach',((Date.now()-t0)/1e3).toFixed(1),'s',z.acts);
  if(ART=='fallen'&&z.acts.includes('Selbst üben')){await js(`[...document.querySelectorAll('#acts button')].find(b=>b.textContent=='Selbst üben').click()`);await lauf(180,{stopBei:/^Fertig$|Noch einmal/})}
  // co-q4: jedes Weiter von selbst gegen die Lesezeit; gesprochen ist, was seit dem eigenen Zug (hush) an talk kam: nichts = stumm,
  // ohne den ersten Satz der Schrift = teils stumm (fester Satz schon gesagt)
  let h=0,n=0,kurz=0;for(const[i,e]of alle.entries()){if(e[0]=='hush')h=i;if(e[0]!='vonSelbst')continue;const w=alle.slice(i).find(x=>x[0]=='weiter');if(!w)continue;
   const t=alle.slice(h,i).filter(x=>x[0]=='talk').map(x=>x[1]).join(' '),erst=e[3].split(/(?<=[.!?])\s/)[0],d=w[1]-e[2];n++;if(d<e[1])kurz++;
   console.log('   co-q4',(!t?'stumm':t.includes(erst)?'gesprochen':'teils stumm').padEnd(11),'Lesezeit',e[1],'ms, gewartet',d,'ms',d>=e[1]?'':'!! zu kurz','|',e[3].slice(0,70))}
  console.log('Bilanz co-q4:',n,'mal von selbst weiter,',kurz,'zu kurz')}
 if(ART=='abbruch'){/* Lektion starten; im Browser: sobald ein Clip startet und das Brett frei ist, nach D ms ziehen; dann quiet() und das Ende des Clips prüfen */
  const D=+(process.env.D??30);
  await js(`(()=>{const L=__T.LESSONS.find(x=>x.id==${JSON.stringify(LID)});__T.tab('lessons');document.querySelector('[data-g="'+CSS.escape(L.group)+'"]')?.click();document.querySelector('[data-l="${LID}"]').click()})()`);
  for(let i=0;i<120;i++){await zz(250);zeige(await log());const z=await zustand();const los=z.acts.find(a=>/^Los geht/.test(a));if(los){await js(`[...document.querySelectorAll('#acts button')].find(b=>b.textContent.startsWith('Los geht')).click()`);continue}if(z.can)break}
  for(let runde=0;runde<4;runde++){const r=await js(`(async()=>{const T=__T,lg=globalThis.__log,zz=ms=>new Promise(r=>setTimeout(r,ms));
   for(let i=0;i<4000;i++){await zz(5);if(lg.length&&lg.at(-1)[0]=='seg'&&T.B.can)break}const seg=lg.at(-1)?.[1];await zz(${D});
   const n=(${BOT})(T.LESSONS.find(x=>x.id==${JSON.stringify(LID)}))();const a=performance.now();T.B.try(n.from,n.to);
   const q=await Promise.race([T.V.quiet().then(()=>'still'),zz(9000).then(()=>'HAENGT')]);await zz(50);
   for(let i=0;i<2000&&!T.B.can;i++)await zz(10);return {seg,san:n.san,quiet:q,ms:Math.round(performance.now()-a)}})()`);
   const l=await log();zeige(l);console.log('   >> Zug',D,'ms nach Clipstart:',JSON.stringify(r));
   const tal=l.filter(e=>e[0]=='talk').length,seg=l.filter(e=>e[0]=='seg').length,end=l.filter(e=>e[0]=='end').length;console.log('   Bilanz: talk',tal,'seg',seg,'end',end,end+1>=seg?'':'!! Clip ohne Ende')}}
}finally{console.log('Konsolenfehler:',fehler.length?fehler:'keine');fs.writeFileSync('/tmp/st-browser-log.json',JSON.stringify(alle));await cdp('Browser.close').catch(()=>{});srv.close();try{fs.rmSync(prof,{recursive:true,force:true})}catch{}}
