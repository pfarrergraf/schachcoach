// Spur MP.2: tools/mitdenken.py holen – Pakete nach der Schnittstelle (SCME1 um SCM1) mit WebCrypto selbst bauen,
// Testschlüssel und alle Ordner im Zwischenordner (nie ~/.kai, nie die echte Ablage).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import crypto from 'node:crypto';import {spawn} from 'node:child_process';
const ROOT=path.dirname(path.dirname(new URL(import.meta.url).pathname));
const sub=crypto.webcrypto.subtle,P={name:'ECDH',namedCurve:'P-256'};

// spawnSync liefert in der Worker-Sandbox EPERM (tests/be-messung.test.mjs): spawn mit Dateiausgabe.
function lauf(dir,args){const log=path.join(dir,'lauf-'+Math.random().toString(36).slice(2)+'.log'),fd=fs.openSync(log,'w');
 return new Promise(res=>{const c=spawn('uv',['run','--offline','--no-project','--with','cryptography','python','-B','tools/mitdenken.py',...args],
  {cwd:ROOT,env:{...process.env,MITDENKEN_DIR:path.join(dir,'privat'),MEINE_DIR:path.join(dir,'meine')},stdio:['ignore',fd,fd]});
  c.on('error',e=>{fs.closeSync(fd);res({fehlt:e.code=='ENOENT',fehler:e})});c.on('close',code=>{fs.closeSync(fd);res({code,log:fs.readFileSync(log,'utf8')})})})}

// SCM1: 'SCM1' ‖ uint32 LE Kopflänge ‖ Kopf-JSON ‖ Ton
function scm1(kopf,ton){const k=Buffer.from(JSON.stringify(kopf),'utf8'),n=Buffer.alloc(4);n.writeUInt32LE(k.length);
 return Buffer.concat([Buffer.from('SCM1'),n,k,ton])}
// SCME1: 'SCME1' ‖ flüchtiger Punkt (65) ‖ IV (12) ‖ AES-256-GCM(Klartext) mit Tag; Schlüssel HKDF-SHA-256(ECDH, Salz leer, Info)
async function scme1(pubRaw,klar){
 const pub=await sub.importKey('raw',pubRaw,P,false,[]),eph=await sub.generateKey(P,true,['deriveBits']);
 const geheim=await sub.deriveBits({name:'ECDH',public:pub},eph.privateKey,256);
 const hk=await sub.importKey('raw',geheim,'HKDF',false,['deriveKey']);
 const key=await sub.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(0),info:new TextEncoder().encode('schachcoach-mitdenken-1')},
  hk,{name:'AES-GCM',length:256},false,['encrypt']);
 const iv=crypto.randomBytes(12),ct=await sub.encrypt({name:'AES-GCM',iv},key,klar);
 return Buffer.concat([Buffer.from('SCME1'),Buffer.from(await sub.exportKey('raw',eph.publicKey)),iv,Buffer.from(ct)])}

const FEN0='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const kopf=(id,mime,extra={})=>({v:1,id,art:'spiel',beginn:'2026-12-29T14:30:00.000Z',seite:'w',fen:FEN0,mime,dauer:61500,
 zuege:[{ply:1,san:'e4',vor:FEN0,t:4200},{ply:2,san:'e5',vor:'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',t:9100}],
 coach:[[12000,15500]],luecken:[],...extra});

test('MP.2: holen entschlüsselt, prüft und legt ab; Bekanntes übersprungen, Beschädigtes gemeldet, Quelle unverändert',async t=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'mp2-'));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));
 const PRIV=path.join(d,'privat'),EIN=path.join(d,'eingang'),ABL=path.join(d,'meine','denken'),PUB=path.join(d,'mitdenken.pub');
 const r0=await lauf(d,['schluessel','--pub',PUB]);if(r0.fehlt)return t.skip('uv fehlt');
 if(r0.code&&/offline|cache/i.test(r0.log)&&!fs.existsSync(path.join(PRIV,'mitdenken.key')))return t.skip('cryptography nicht im uv-Zwischenspeicher');
 assert.equal(r0.code,0,r0.log);const pubRaw=Buffer.from(fs.readFileSync(PUB,'utf8').trim(),'base64');

 // ohne mitdenken.json: klare Meldung, nichts angelegt
 const rk=await lauf(d,['holen']);assert.equal(rk.code,2,rk.log);assert.match(rk.log,/mitdenken\.json/);assert.ok(!/Traceback/.test(rk.log));
 assert.ok(!fs.existsSync(ABL));

 fs.mkdirSync(EIN);fs.writeFileSync(path.join(PRIV,'mitdenken.json'),JSON.stringify({ordner:EIN}));
 const ton1=crypto.randomBytes(5000),ton2=crypto.randomBytes(777),ton3=crypto.randomBytes(64);
 const k1=kopf('a1b2','audio/webm;codecs=opus',{ergebnis:'1-0'}),k2={...kopf('c3d4','audio/wav'),art:'sparring',seite:'b',
  dauer:61500.5,zuege:[{ply:1,san:'e4',vor:FEN0,t:4200.37}],coach:[[12000.2,15500.9]],luecken:[[20000,23000.25]]};  // Bruchteile von ms
 const k3=kopf('../../ausbruch','text/x-boese/../../x');  // feindlicher Kopf: darf keinen Pfad bestimmen
 const fremd=Buffer.from(await sub.exportKey('raw',(await sub.generateKey(P,true,['deriveBits'])).publicKey));
 const kipp=await scme1(pubRaw,scm1(k1,ton1));kipp[kipp.length-1]^=1;
 const dateien={
  'mitdenken-20261229-1430.scm':await scme1(pubRaw,scm1(k1,ton1)),
  'mitdenken-20261229-1512.scm':await scme1(pubRaw,scm1(k2,ton2)),
  'mitdenken-20261229-1600.scm':await scme1(pubRaw,scm1(k3,ton3)),
  'mitdenken-20261229-1700.scm':await scme1(fremd,scm1(k1,ton1)),                       // falscher Schlüssel
  'mitdenken-20261229-1701.scm':kipp,                                                   // Tag beschädigt
  'mitdenken-20261229-1702.scm':await scme1(pubRaw,scm1({...k1,art:'blitz'},ton1)),     // gültig verschlüsselt, Kopf falsch
  'mitdenken-20261229-1703.scm':Buffer.from('SCME1 abgeschnitten'),                     // zu kurz
  'notiz.txt':Buffer.from('kein Paket'),
 };
 for(const [n,b] of Object.entries(dateien))fs.writeFileSync(path.join(EIN,n),b);
 const vorher=Object.fromEntries(Object.keys(dateien).map(n=>[n,fs.statSync(path.join(EIN,n)).mtimeMs]));

 const r=await lauf(d,['holen']);assert.equal(r.code,1,r.log);
 assert.match(r.log,/holen: 3 neu, 0 schon bekannt, 4 beschädigt/);
 for(const n of ['1700','1701','1702','1703'])assert.match(r.log,new RegExp('beschädigt: mitdenken-20261229-'+n+'\\.scm'));
 assert.match(r.log,/1702\.scm – Kopf: art/);assert.match(r.log,/1700\.scm – Entschlüsselung/);
 assert.ok(!/Traceback/.test(r.log),r.log);
 for(const p of [d,EIN,PRIV,ABL])assert.ok(!r.log.includes(p),'Ausgabe verrät einen Ordnerpfad');

 // Rundreise: Ton bytegleich, Kopf gleich; Ordnername aus Dateiname und Hash, Endung aus dem Mime
 const bek=JSON.parse(fs.readFileSync(path.join(ABL,'bekannt.json'),'utf8'));assert.equal(Object.keys(bek).length,3);
 const paket=n=>{const h=crypto.createHash('sha256').update(dateien[n]).digest('hex');assert.equal(bek[h].quelle,n);
  assert.equal(bek[h].paket,n.replace('.scm','')+'-'+h.slice(0,8));return path.join(ABL,bek[h].paket)};
 const p1=paket('mitdenken-20261229-1430.scm'),p2=paket('mitdenken-20261229-1512.scm'),p3=paket('mitdenken-20261229-1600.scm');
 assert.ok(fs.readFileSync(path.join(p1,'ton.webm')).equals(ton1));assert.deepEqual(JSON.parse(fs.readFileSync(path.join(p1,'kopf.json'),'utf8')),k1);
 assert.ok(fs.readFileSync(path.join(p2,'ton.wav')).equals(ton2));assert.deepEqual(JSON.parse(fs.readFileSync(path.join(p2,'kopf.json'),'utf8')),k2);
 assert.ok(fs.readFileSync(path.join(p3,'ton.bin')).equals(ton3));assert.deepEqual(fs.readdirSync(p3).sort(),['kopf.json','ton.bin']);
 // nichts außerhalb der Ablage, nichts Halbfertiges
 assert.deepEqual(fs.readdirSync(d).filter(n=>!n.startsWith('lauf-')).sort(),['eingang','meine','mitdenken.pub','privat']);
 assert.deepEqual(fs.readdirSync(path.join(d,'meine')),['denken']);
 assert.equal(fs.readdirSync(ABL).length,4);assert.ok(!fs.readdirSync(ABL).some(n=>n.endsWith('.neu')));
 assert.equal(fs.statSync(ABL).mode&0o777,0o700);

 // zweiter Lauf: alles Gute übersprungen, Beschädigtes erneut gemeldet
 const r2=await lauf(d,['holen']);assert.equal(r2.code,1,r2.log);assert.match(r2.log,/holen: 0 neu, 3 schon bekannt, 4 beschädigt/);
 // Quelldateien nie gelöscht oder verändert
 for(const [n,b] of Object.entries(dateien)){const q=path.join(EIN,n);assert.ok(fs.readFileSync(q).equals(b),n);assert.equal(fs.statSync(q).mtimeMs,vorher[n],n)}

 // ohne Beschädigtes (hier vom Test entfernt) Rückgabe 0; --ordner statt Konfig
 for(const n of ['1700','1701','1702','1703'])fs.rmSync(path.join(EIN,'mitdenken-20261229-'+n+'.scm'));
 const r3=await lauf(d,['holen','--ordner',EIN]);assert.equal(r3.code,0,r3.log);assert.match(r3.log,/holen: 0 neu, 3 schon bekannt, 0 beschädigt/);
});

test('MP.2: Ablage folgt MEINE_DIR, Standard im meine.py-Ordner; Schnittstelle ohne AAD',()=>{
 const src=fs.readFileSync(path.join(ROOT,'tools/mitdenken.py'),'utf8');
 assert.match(src,/os\.environ\.get\('MEINE_DIR'\)/);assert.match(src,/'meine'\), 'denken'\)/);
 assert.match(src,/b'schachcoach-mitdenken-1'/);assert.match(src,/decrypt\(daten\[70:82\], daten\[82:\], None\)/);
});
