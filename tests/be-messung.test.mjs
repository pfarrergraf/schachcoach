// Spur BE.7: tools/meine.py schreibt `messung` ins Profil (docs/kompetenz.md, Punkt 13). Nur erfundene Partien.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn} from 'node:child_process';
import {mitProfil} from '../meine.js';import {partie,kompetenzenFehler} from '../kompetenz.js';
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
function lauf(dir){const log=path.join(dir,'lauf.log'),fd=fs.openSync(log,'w');
 return new Promise(res=>{const c=spawn('uv',['run','--no-project','--with','chess','python','-B','tools/meine.py','profil'],{cwd:ROOT,env:{...process.env,MEINE_DIR:dir},stdio:['ignore',fd,fd]});
  c.on('error',e=>{fs.closeSync(fd);res({fehlt:e.code=='ENOENT',fehler:e})});c.on('close',code=>{fs.closeSync(fd);res({code,log:fs.readFileSync(log,'utf8')})})})}

test('BE.7: meine.py profil schreibt messung – Format Punkt 13, ohne Bullet, je Partie höchstens 5 Fehler, matt nur beim Mattzug',async t=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'be-messung-'));
 fs.writeFileSync(path.join(d,'analyse.jsonl'),GAMES.map(g=>JSON.stringify(g)).join('\n')+'\n');const r=await lauf(d);
 if(r.fehlt){fs.rmSync(d,{recursive:true,force:true});return t.skip('uv fehlt')}
 assert.ifError(r.fehler);assert.equal(r.code,0,r.log);const p=JSON.parse(fs.readFileSync(path.join(d,'profil.json'),'utf8'));fs.rmSync(d,{recursive:true,force:true});
 const m=p.messung;assert.ok(p.kennzahlen&&p.baum,'übriges Profil fehlt');
 assert.deepEqual(m.partien,[
  ['aaaa0001',1766000000000,'blitz','w',30,'w','resign',1000],
  ['bbbb0002',1766100000000,'rapid','b',20,'w','mate',-50],
  ['dddd0004',1766300000000,'classical','w',1,'','draw',null]]);
 assert.deepEqual(m.fehler,[
  ['aaaa0001',6,'einsteller','auf',150,-200,null],
  ['aaaa0001',11,'geschenk','mitte',150,-200,null],
  ['aaaa0001',16,'chance','mitte',150,-200,null],
  ['aaaa0001',21,'stellung','end',150,-200,'zeitnot'],
  ['aaaa0001',26,'einsteller','mitte',400,-300,'vorschnell'],
  ['bbbb0002',11,'drohung','mitte',150,-200,null],
  ['bbbb0002',20,'matt','end',150,-200,null]]);
 assert.equal(m.v,1);
 // Rundweg über die App: mitProfil liest es, partie() zählt es je Klasse und Kompetenz
 const x=mitProfil(null,{messung:m});assert.equal(x.profil,true);
 for(const e of x.fehler)assert.ok(kompetenzenFehler(e).length,JSON.stringify(e));
 const o=partie(x.partien,x.fehler),k=(id,sp)=>o[id].klassen[sp];
 assert.deepEqual(Object.keys(o.sicherheit.klassen).sort(),['blitz','classical','rapid']);
 assert.equal(k('sicherheit','blitz').fehler,2);assert.equal(k('taktik','blitz').fehler,2);assert.equal(k('zeit','blitz').fehler,2);
 assert.equal(k('drohung','rapid').fehler,2);assert.equal(k('endspiel','rapid').fehler,1);// matt zählt wie drohung (ART_KOMPETENZ)
 assert.equal(k('sicherheit','blitz').zuege,30);assert.equal(k('sicherheit','classical').partien,1);
 assert.deepEqual(k('verwerten','blitz').verspielt,{k:0,n:1});
});
