// Spur MP.1: tools/mitdenken.py schluessel – Schlüsselpaar P-256 nur in einem Zwischenordner (nie ~/.kai), Testschlüssel.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import crypto from 'node:crypto';import {spawn} from 'node:child_process';
const ROOT=path.dirname(path.dirname(new URL(import.meta.url).pathname));

// spawnSync liefert in der Worker-Sandbox EPERM (tests/be-messung.test.mjs): spawn mit Dateiausgabe.
function lauf(dir,args){const log=path.join(dir,'lauf-'+Math.random().toString(36).slice(2)+'.log'),fd=fs.openSync(log,'w');
 return new Promise(res=>{const c=spawn('uv',['run','--offline','--no-project','--with','cryptography','python','-B','tools/mitdenken.py',...args],
  {cwd:ROOT,env:{...process.env,MITDENKEN_DIR:path.join(dir,'privat')},stdio:['ignore',fd,fd]});
  c.on('error',e=>{fs.closeSync(fd);res({fehlt:e.code=='ENOENT',fehler:e})});c.on('close',code=>{fs.closeSync(fd);res({code,log:fs.readFileSync(log,'utf8')})})})}
const b64u=b=>Buffer.from(b).toString('base64url');

test('MP.1: schluessel legt ein passendes Paar an, privat nur für den Nutzer, nie ausgegeben, nie überschrieben',async t=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'mp1-'));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));
 const KEY=path.join(d,'privat','mitdenken.key'),PUB=path.join(d,'mitdenken.pub');
 const r=await lauf(d,['schluessel','--pub',PUB]);if(r.fehlt)return t.skip('uv fehlt');
 if(r.code&&/offline|cache/i.test(r.log)&&!fs.existsSync(KEY))return t.skip('cryptography nicht im uv-Zwischenspeicher');
 assert.ifError(r.fehler);assert.equal(r.code,0,r.log);
 // privat: PKCS#8, nur für den Nutzer lesbar
 assert.equal(fs.statSync(KEY).mode&0o777,0o600);const pem=fs.readFileSync(KEY,'utf8');assert.match(pem,/^-----BEGIN PRIVATE KEY-----/);
 const priv=crypto.createPrivateKey(pem),jwk=priv.export({format:'jwk'});assert.equal(jwk.crv,'P-256');
 // öffentlich: Base64 der 65 Byte (0x04 ‖ x ‖ y), passend zum privaten
 const pubTxt=fs.readFileSync(PUB,'utf8'),raw=Buffer.from(pubTxt.trim(),'base64');
 assert.match(pubTxt,/^[A-Za-z0-9+/]+=*\n$/);assert.equal(raw.length,65);assert.equal(raw[0],4);
 assert.equal(b64u(raw.subarray(1,33)),jwk.x);assert.equal(b64u(raw.subarray(33)),jwk.y);
 // nie ausgegeben: weder PEM noch Skalar noch Pfad zum Ordner im Protokoll
 for(const s of [jwk.d,'PRIVATE KEY',...pem.split('\n').filter(z=>z.length>20),path.join(d,'privat')])assert.ok(!r.log.includes(s),'Ausgabe verrät '+s.slice(0,12));
 // die App kann den Schlüssel mit WebCrypto lesen; ECDH von der App-Seite trifft dasselbe Geheimnis wie der PC (Grundlage von SCME1)
 const sub=crypto.webcrypto.subtle,P={name:'ECDH',namedCurve:'P-256'};
 const appPub=await sub.importKey('raw',raw,P,true,[]),eph=await sub.generateKey(P,true,['deriveBits']);
 const app=Buffer.from(await sub.deriveBits({name:'ECDH',public:appPub},eph.privateKey,256));
 const ephRaw=Buffer.from(await sub.exportKey('raw',eph.publicKey));assert.equal(ephRaw.length,65);
 const pc=crypto.diffieHellman({privateKey:priv,publicKey:crypto.createPublicKey({key:{kty:'EC',crv:'P-256',x:b64u(ephRaw.subarray(1,33)),y:b64u(ephRaw.subarray(33))},format:'jwk'})});
 assert.ok(app.equals(pc),'ECDH-Geheimnis verschieden');

 // zweiter Aufruf: nichts geändert
 const r2=await lauf(d,['schluessel','--pub',PUB]);assert.equal(r2.code,0,r2.log);assert.match(r2.log,/nichts geändert/);
 assert.equal(fs.readFileSync(KEY,'utf8'),pem);assert.equal(fs.readFileSync(PUB,'utf8'),pubTxt);
 // .pub fehlt: aus dem vorhandenen privaten neu abgeleitet, der private bleibt
 fs.rmSync(PUB);const r3=await lauf(d,['schluessel','--pub',PUB]);assert.equal(r3.code,0,r3.log);
 assert.equal(fs.readFileSync(PUB,'utf8'),pubTxt);assert.equal(fs.readFileSync(KEY,'utf8'),pem);
 // fremde .pub: Abbruch, keine Datei verändert
 const fremd=Buffer.from(await sub.exportKey('raw',eph.publicKey)).toString('base64')+'\n';fs.writeFileSync(PUB,fremd);
 const r4=await lauf(d,['schluessel','--pub',PUB]);assert.equal(r4.code,1,r4.log);assert.match(r4.log,/passt nicht/);
 assert.equal(fs.readFileSync(PUB,'utf8'),fremd);assert.equal(fs.readFileSync(KEY,'utf8'),pem);
 // privater Schlüssel für andere lesbar: wird nicht benutzt
 fs.rmSync(PUB);fs.chmodSync(KEY,0o644);const r5=await lauf(d,['schluessel','--pub',PUB]);
 assert.notEqual(r5.code,0,r5.log);assert.match(r5.log,/chmod 600/);assert.ok(!fs.existsSync(PUB));assert.equal(fs.readFileSync(KEY,'utf8'),pem);
});

test('MP.1: ohne MITDENKEN_DIR zeigt der Standard auf ~/.kai/schachcoach, die .pub auf den Repo-Wurzelordner; Testschlüssel nie im Repo',()=>{
 const src=fs.readFileSync(path.join(ROOT,'tools/mitdenken.py'),'utf8');
 assert.match(src,/'\.kai', 'schachcoach'/);assert.match(src,/O_EXCL/);
 assert.match(fs.readFileSync(path.join(ROOT,'.gitignore'),'utf8'),/^\*\.key$/m);
});
