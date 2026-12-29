// Spur BE.7/BE.27: tools/meine.py schreibt `messung` ins Profil (docs/kompetenz.md, Punkt 13), seit BE.27 kompakt (Version 2). Nur erfundene Partien.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn} from 'node:child_process';
import zlib from 'node:zlib';import {mitProfil,kurVerlauf} from '../meine.js';import {partie,kompetenzenFehler,neuesModell} from '../kompetenz.js';
const ROOT=path.dirname(path.dirname(new URL(import.meta.url).pathname));
const zeilen=(n,cp)=>Array.from({length:n},(_,i)=>[i*2,'e2e4',0,cp(i),0,null,null,'m','']);
const f=(p,k,ph,o={})=>({p,fen:'F'+p,san:'x',uci:'a1a2',b:'a1a3',bs:'y',l:30,cb:150,ca:-200,bc:150,k,mo:null,z:0,s:0,ph,a:0,...o});
// Felder wie do_game() in tools/meine.py; die übrigen Teile von `profil` brauchen sie.
const B={v:3,eco:'C20',op:'Königsbauernspiel',ri:1500,ro:1500,rd:0,ini:300,inc:0,ly:0};
const GAMES=[
 {...B,id:'aaaa0001',t:'blitz',c:'w',at:1766000000000,r:1,st:'resign',n:60,rows:zeilen(30,i=>i==5?9990:i==6?null:i*10),
  fehl:[f(56,'Sonst','e'),f(30,'Taktik','m',{mo:'Gabel'}),f(10,'Einsteller','o'),f(12,'Sonst','o',{fen:'F10'}),f(20,'Taktik','m',{mo:'Hängende Figur'}),
   f(40,'Zeitnot','e',{z:1,s:1}),f(50,'Einsteller','m',{s:1,cb:400,ca:-300})]},
 {...B,id:'bbbb0002',t:'rapid',c:'b',at:1766100000000,r:0,st:'mate',n:41,rows:zeilen(20,()=>-50),fehl:[f(39,'Drohung','e'),f(21,'Drohung','m')]},
 {...B,id:'cccc0003',t:'bullet',c:'w',at:1766200000000,r:0,st:'outoftime',n:30,rows:zeilen(15,()=>0),fehl:[f(8,'Einsteller','o')]},
 {...B,id:'dddd0004',t:'klassisch',c:'w',at:1766300000000,r:0.5,st:'draw',n:3,rows:[[0,'e2e4',0,null,null,null,null,'o','']],fehl:[]}];

// Der echte Weg: `meine.py profil` mit MEINE_DIR auf einem leeren Ordner (nie die echten Daten), dann profil.json lesen.
// spawnSync liefert in der Worker-Sandbox EPERM (tests/wider-cli.test.mjs): spawn mit Dateiausgabe.
function lauf(dir,args=['tools/meine.py','profil']){const log=path.join(dir,'lauf.log'),fd=fs.openSync(log,'w');
 return new Promise(res=>{const c=spawn('uv',['run','--no-project','--with','chess','python','-B',...args],{cwd:ROOT,env:{...process.env,MEINE_DIR:dir},stdio:['ignore',fd,fd]});
  c.on('error',e=>{fs.closeSync(fd);res({fehlt:e.code=='ENOENT',fehler:e})});c.on('close',code=>{fs.closeSync(fd);res({code,log:fs.readFileSync(log,'utf8')})})})}

// Version 1 (bis BE.26) aus denselben Partien, wie die alte messung() in tools/meine.py: Vergleichsmaß für Version 2.
const ART1=(f,g)=>f.k=='Einsteller'?'einsteller':f.k=='Drohung'?(g.st=='mate'&&f.p==g.n-2?'matt':'drohung'):f.k=='Taktik'?(f.mo=='Hängende Figur'?'geschenk':'chance'):'stellung';
function alt1(games){const partien=[],fehler=[];
 for(const g of games){if(g.t=='bullet')continue;const c=g.c,win=g.r==1?c:g.r==0?(c=='w'?'b':'w'):'',cps=g.rows.map(r=>r[3]).filter(x=>x!=null),mx=cps.length?Math.max(-1000,Math.min(1000,Math.max(...cps))):null;
  partien.push([g.id,g.at,g.t=='klassisch'?'classical':g.t,c,g.rows.length,win,g.st,mx]);const fens=new Set;let n=0;
  for(const f of [...g.fehl].sort((a,b)=>a.p-b.p)){if(n>=5)break;if(fens.has(f.fen))continue;fens.add(f.fen);n++;
   fehler.push([g.id,(f.p>>1)+1,ART1(f,g),{o:'auf',m:'mitte',e:'end'}[f.ph],f.cb,f.ca,f.z?'zeitnot':f.s?'vorschnell':null])}}
 return{v:1,partien,fehler}}

test('BE.27: meine.py profil schreibt messung Version 2 – Spalten, ohne Kennungen, ohne Bullet, je Partie höchstens 5 Fehler, matt nur beim Mattzug',async t=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'be-messung-'));
 fs.writeFileSync(path.join(d,'analyse.jsonl'),GAMES.map(g=>JSON.stringify(g)).join('\n')+'\n');const r=await lauf(d);
 if(r.fehlt){fs.rmSync(d,{recursive:true,force:true});return t.skip('uv fehlt')}
 assert.ifError(r.fehler);assert.equal(r.code,0,r.log);const p=JSON.parse(fs.readFileSync(path.join(d,'profil.json'),'utf8'));fs.rmSync(d,{recursive:true,force:true});
 assert.ok(p.kennzahlen&&p.baum,'übriges Profil fehlt');assert.match(r.log,/Code \d+ KB, ohne messung \d+ KB \(höchstens 250\)/);
 assert.deepEqual(p.messung,{v:2,t0:1766000000000,dt:[0,100000000,200000000],s:'bww.+'+'rbw..'+'kw=..',zn:[30,20,1],
  f:['eo350 gm350 cm350 sez350 emvw700','dm350 me350','']});
 // Rundweg über die App: mitProfil liest es, partie() zählt es je Klasse und Kompetenz – genau wie mit Version 1
 const x=mitProfil(null,{messung:p.messung});assert.equal(x.profil,true);
 for(const e of x.fehler)assert.ok(kompetenzenFehler(e).length,JSON.stringify(e));
 const o=partie(x.partien,x.fehler),k=(id,sp)=>o[id].klassen[sp];
 assert.deepEqual(o,partie(...Object.values(mitProfil(null,{messung:alt1(GAMES)})).slice(0,2)));
 assert.deepEqual(Object.keys(o.sicherheit.klassen).sort(),['blitz','classical','rapid']);
 assert.equal(k('sicherheit','blitz').fehler,2);assert.equal(k('taktik','blitz').fehler,2);assert.equal(k('zeit','blitz').fehler,2);
 assert.equal(k('drohung','rapid').fehler,2);assert.equal(k('endspiel','rapid').fehler,1);// matt zählt wie drohung (ART_KOMPETENZ)
 assert.equal(k('sicherheit','blitz').zuege,30);assert.equal(k('sicherheit','classical').partien,1);
 assert.deepEqual(k('verwerten','blitz').verspielt,{k:0,n:1});assert.equal(k('verwerten','blitz').fehler,1);
});

// Erfundene Partien in Menge, mit festem Zufall: Randfälle Verlust über 1000, mx genau 300, auf Zeit, Remis, ohne Fehler, stellung in auf/mitte
const START_FK='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -',E4_FK='rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -';
function menge(n,seed=7){let z=seed;const r=()=>{let t=z=z+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},w=l=>l[Math.floor(r()*l.length)],ri=(a,b)=>a+Math.floor(r()*(b-a+1));
 const K=['Einsteller','Drohung','Taktik','Sonst','Zeitnot','Schnell','Eroeffnung'],G=[];let at=Date.UTC(2024,0,1,9);
 for(let i=0;i<n;i++){at+=ri(60e3,2e8);const c=w('wb'),zn=ri(10,70),mx=i%17==0?300:i%19==0?299:ri(-1200,1500),rows=[];
  for(let j=0;j<zn;j++){const ply=c=='w'?2*j:2*j+1;rows.push([ply,c=='w'?(j?'a2a3':w(['e2e4','d2d4','g1f3','c2c4'])):(j?'a7a6':w(['e7e5','c7c5','e7e6'])),ri(0,50),j==3?mx:ri(-400,Math.min(mx,1500)),0,null,null,'m',
   j?'':c=='w'?START_FK:E4_FK])}
  const fehl=[];for(let j=0,m=w([0,0,1,1,2,3,6]);j<m;j++){const p=c=='w'?2*ri(0,zn-1):2*ri(0,zn-1)+1;
   fehl.push(f(p,w(K),w('ome'),{fen:'F'+i+'/'+ri(0,8),mo:w([null,'Gabel','Hängende Figur']),cb:ri(-500,1300),ca:ri(-1500,400),z:+(r()<.15),s:+(r()<.2)}))}
  G.push({...B,id:'g'+String(i).padStart(7,'0'),t:w(['blitz','blitz','rapid','klassisch','bullet']),c,at,r:w([1,0,0.5]),st:w(['resign','mate','outoftime','draw']),n:2*zn,rows,fehl})}
 return G}

test('BE.27: Version 2 rechnet in partie() und kurVerlauf() genau wie Version 1 (erfundene Partien in Menge)',()=>{
 const G=menge(3000),v1=alt1(G),{dt,s,zn,f,t0}=(()=>{ // Version 2 wie tools/meine.py messung(), hier nur für den Vergleich ohne Python
  const gs=G.filter(g=>g.t!='bullet').sort((a,b)=>a.at-b.at),A={einsteller:'e',drohung:'d',matt:'m',chance:'c',geschenk:'g',stellung:'s'};let vor=gs[0].at;
  return{t0:gs[0].at,dt:gs.map(g=>{const x=g.at-vor;vor=g.at;return x}),zn:gs.map(g=>g.rows.length),
   s:gs.map(g=>g.t[0]+g.c+(g.r==1?g.c:g.r==0?(g.c=='w'?'b':'w'):'=')+(g.st=='outoftime'?'t':'.')+(Math.max(...g.rows.map(r=>r[3]))>=300?'+':'.')).join(''),
   f:gs.map(g=>{const fens=new Set,l=[];for(const x of [...g.fehl].sort((a,b)=>a.p-b.p)){if(l.length>=5)break;if(fens.has(x.fen))continue;fens.add(x.fen);
    l.push(A[ART1(x,g)]+x.ph+(x.z?'z':x.s?'v':'')+(x.cb>=300&&x.ca<100?'w':'')+Math.min(1000,Math.max(0,x.cb-x.ca)))}return l.join(' ')})}})();
 const a=mitProfil(null,{messung:v1}),b=mitProfil(null,{messung:{v:2,t0,dt,s,zn,f}});
 assert.equal(b.partien.length,a.partien.length);assert.equal(b.fehler.length,a.fehler.length);
 assert.ok(a.fehler.some(e=>e.vor-e.nach>1000)&&a.partien.some(g=>g.mx==300)&&a.partien.some(g=>g.mx==299)&&a.partien.some(g=>g.st=='outoftime')&&a.partien.some(g=>!g.n)&&a.partien.some(g=>g.win==''),'Randfälle fehlen');
 assert.deepEqual(partie(b.partien,b.fehler),partie(a.partien,a.fehler));
 const last=Math.max(...a.partien.map(g=>g.at));
 for(const sp of ['blitz','rapid','classical'])for(const komp of ['sicherheit','zeit','verwerten','eroeffnung','plan']){
  const m={...neuesModell(),kuren:{[komp]:{start:last-60*864e5+12345,sp,basis:{fehler:80,zuege:1600,partien:40},status:'training'}}};
  assert.deepEqual(kurVerlauf(m,b,{jetzt:last+1}),kurVerlauf(m,a,{jetzt:last+1}),komp+' '+sp)}
});

test('BE.27: Browser-Partien gleichen über den Zeitpunkt ab – dieselbe Partie zählt einmal, jüngere kommen dazu',()=>{
 const t0=Date.UTC(2026,11,1,10),m={v:2,t0,dt:[0,3600e3],s:'bww..rbb.+',zn:[30,40],f:['em120','']};
 const browser={partien:[{id:'lichess1',at:t0+3600e3,sp:'rapid',v:'standard',me:'b',zn:40,n:1},{id:'jung',at:t0+864e5,sp:'blitz',v:'standard',me:'w',zn:25,n:1}],
  fehler:[{id:'lichess1',art:'einsteller',ph:'mitte',vor:0,nach:-300},{id:'jung',art:'drohung',ph:'end',vor:50,nach:-250}]};
 const x=mitProfil(browser,{messung:m});assert.equal(x.profil,true);
 assert.deepEqual(x.partien.map(g=>[g.at-t0,g.sp,g.n]),[[0,'blitz',1],[3600e3,'rapid',0],[864e5,'blitz',1]]);
 assert.deepEqual(x.partien[1],{id:'pc'+(t0+3600e3),at:t0+3600e3,sp:'rapid',v:'standard',me:'b',zn:40,win:'b',mx:300,n:0});
 assert.deepEqual(x.fehler.map(e=>[e.art,e.ph,e.vor-e.nach]),[['einsteller','mitte',120],['drohung','end',300]],'Fehler der doppelten Browser-Partie fallen weg');
 // Unvollständige oder fremde Messung: Browser-Daten unverändert
 for(const v of [{v:2},{...m,t0:null},{...m,s:'bww.'},{...m,dt:{}},{v:3,partien:[],fehler:[]}])assert.equal(mitProfil(browser,{messung:v}),browser);
});

test('BE.27: 9000 erfundene Partien – Code zum Einfügen höchstens 250 kB, Baum bleibt, alle Messwerte drin; nur der Code lässt bei Bedarf die ältesten weg',async t=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'be-messung-'));
 try{fs.writeFileSync(path.join(d,'analyse.jsonl'),menge(9000).map(g=>JSON.stringify(g)).join('\n')+'\n');const r=await lauf(d);
  if(r.fehlt)return t.skip('uv fehlt');assert.ifError(r.fehler);assert.equal(r.code,0,r.log);
  const raw=fs.readFileSync(path.join(d,'profil.json')),p=JSON.parse(raw),code='SCP1:'+zlib.gzipSync(raw,{level:9}).toString('base64');
  assert.ok(code.length<=250000,`Code ${code.length}`);assert.ok(Object.keys(p.baum).length>0,'Baum leer');
  const G=menge(9000);assert.equal(p.messung.dt.length,G.filter(g=>g.t!='bullet').length,'Messwerte gekürzt');assert.doesNotMatch(r.log,/weggelassen/);
  const a=mitProfil(null,{messung:alt1(G)}),x=mitProfil(null,{messung:p.messung});assert.deepEqual(partie(x.partien,x.fehler),partie(a.partien,a.fehler),'Kennzahlen wie Version 1');
  // Bremse in `teilen`: ein aufgeblähtes Profil passt ohne Kürzen nicht. Nur der Code verliert die ältesten Messwerte,
  // profil.json bleibt ganz, der Baum auch. Ist schon der Rest allein zu groß, bleibt messung ganz und es gibt keinen Code.
  const fuell=n=>{let z=11,o='';for(let i=0;i<n;i++){z=(Math.imul(z,1664525)+1013904223)>>>0;o+='abcdefghijklmnopqrstuvwxyz0123456789'[(z>>>16)%36]}return o};
  const pf=path.join(d,'profil.json'),cf=path.join(d,'profil.code.txt'),m=p.messung,ats=m.dt.reduce((l,x)=>(l.push((l.at(-1)??m.t0)+x),l),[]);
  const auf=JSON.stringify({...p,fuell:fuell(200000)});fs.writeFileSync(pf,auf);
  let t1=await lauf(d,['tools/meine.py','teilen']);assert.equal(t1.code,0,t1.log);assert.match(t1.log,/ohne die Messwerte der ältesten \d+ Partien/);
  const kurz=fs.readFileSync(cf,'utf8'),k=JSON.parse(zlib.gunzipSync(Buffer.from(kurz.slice(5),'base64'))),weg=m.dt.length-k.messung.dt.length;
  assert.ok(kurz.length<=250000&&weg>0,`Code ${kurz.length}, weg ${weg}`);assert.equal(fs.readFileSync(pf,'utf8'),auf,'profil.json verändert');
  assert.deepEqual(k.baum,p.baum);assert.deepEqual(k.messung.zn,m.zn.slice(weg));assert.deepEqual(k.messung.f,m.f.slice(weg));assert.equal(k.messung.s,m.s.slice(5*weg));
  assert.deepEqual(k.messung.dt.reduce((l,x)=>(l.push((l.at(-1)??k.messung.t0)+x),l),[]),ats.slice(weg),'Zeitpunkte der übrigen Partien');
  assert.match(fs.readFileSync(path.join(d,'uebertragen.html'),'utf8'),/ohne die Messwerte der ältesten \d+ Partien; die Datei enthält alles/);
  fs.writeFileSync(pf,JSON.stringify({...p,fuell:fuell(400000)}));
  t1=await lauf(d,['tools/meine.py','teilen']);assert.equal(t1.code,0,t1.log);assert.match(t1.log,/kein Code .*auch ohne messung\), nur Datei/);assert.ok(!fs.existsSync(cf));
  assert.deepEqual(JSON.parse(fs.readFileSync(pf,'utf8')).messung,m)}
 finally{fs.rmSync(d,{recursive:true,force:true})}
});
