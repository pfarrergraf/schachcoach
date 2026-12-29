// Spur MP.6: tools/mitdenken.py alles – holen, abschrift, zuordnen in einem Aufruf bis zum Arbeitsblatt, mit Dauer je Stufe.
// Ohne GPU und Stockfish: nur Fälle, in denen abschrift und zuordnen nichts zu tun haben. Testschlüssel und alle Ordner im
// Zwischenordner (nie ~/.kai, nie die echte Ablage). Der ganze Weg mit Ton steht in docs/mitdenken-pc.md (MP.6).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {spawn} from 'node:child_process';
const ROOT=path.dirname(path.dirname(new URL(import.meta.url).pathname));

// spawnSync liefert in der Worker-Sandbox EPERM (tests/be-messung.test.mjs): spawn mit Dateiausgabe.
function lauf(dir,args){const log=path.join(dir,'lauf-'+Math.random().toString(36).slice(2)+'.log'),fd=fs.openSync(log,'w');
 return new Promise(res=>{const c=spawn('uv',['run','--offline','--no-project','--with','cryptography','--with','chess','python','-B','tools/mitdenken.py',...args],
  {cwd:ROOT,env:{...process.env,MITDENKEN_DIR:path.join(dir,'privat'),MEINE_DIR:path.join(dir,'meine')},stdio:['ignore',fd,fd]});
  c.on('error',e=>{fs.closeSync(fd);res({fehlt:e.code=='ENOENT',fehler:e})});c.on('close',code=>{fs.closeSync(fd);res({code,log:fs.readFileSync(log,'utf8')})})})}
const skip=(t,r)=>r.fehlt?t.skip('uv fehlt'):(r.code&&/offline|cache|No solution|ModuleNotFound/i.test(r.log))?t.skip('Pakete nicht im uv-Zwischenspeicher'):false;
function zwischen(){const d=fs.mkdtempSync(path.join(os.tmpdir(),'mp6-'));fs.mkdirSync(path.join(d,'eingang'));return d}
const STUFEN=/^alles: holen \d+\.\d s, abschrift \d+\.\d s, zuordnen \d+\.\d s/m;

test('MP.6: alles bricht ohne Schlüssel bei holen ab und ruft keine weitere Stufe',async t=>{
 const d=zwischen();
 try{const r=await lauf(d,['alles','--ordner',path.join(d,'eingang')]);if(skip(t,r))return;
  assert.equal(r.code,2,r.log);assert.match(r.log,/Kein privater Schlüssel/);assert.match(r.log,/abgebrochen bei holen/);
  assert.doesNotMatch(r.log,/abschrift|zuordnen:/);assert.ok(!r.log.includes(d),'kein Ordnerpfad in der Ausgabe')}
 finally{fs.rmSync(d,{recursive:true,force:true})}});

test('MP.6: alles läuft mit leerem Eingang alle drei Stufen durch und nennt die Dauer je Stufe',async t=>{
 const d=zwischen();
 try{const k=await lauf(d,['schluessel','--pub',path.join(d,'mitdenken.pub')]);if(skip(t,k))return;assert.equal(k.code,0,k.log);
  fs.writeFileSync(path.join(d,'privat','mitdenken.json'),JSON.stringify({ordner:path.join(d,'eingang')}));
  const r=await lauf(d,['alles']);  // Eingang aus mitdenken.json
  assert.equal(r.code,0,r.log);
  const zeilen=r.log.trim().split('\n');
  const i=['holen: 0 neu','abschrift: nichts zu tun','zuordnen: nichts zu tun','alles: '].map(s=>zeilen.findIndex(z=>z.startsWith(s)));
  assert.ok(i.every((x,j)=>x>=0&&(j==0||x>i[j-1])),'Stufen in Reihenfolge: '+r.log);
  assert.match(r.log,STUFEN);assert.match(zeilen.at(-1),/zuordnen \d+\.\d s\.$/);assert.ok(!r.log.includes(d))}
 finally{fs.rmSync(d,{recursive:true,force:true})}});

test('MP.6: ein beschädigtes Paket bricht alles nicht ab; die übrigen Stufen laufen, Rückgabe 1',async t=>{
 const d=zwischen();
 try{const k=await lauf(d,['schluessel','--pub',path.join(d,'mitdenken.pub')]);if(skip(t,k))return;assert.equal(k.code,0,k.log);
  fs.writeFileSync(path.join(d,'eingang','mitdenken-20261229-1430.scm'),Buffer.from('SCME1kaputt'));
  const r=await lauf(d,['alles','--ordner',path.join(d,'eingang')]);
  assert.equal(r.code,1,r.log);assert.match(r.log,/beschädigt: mitdenken-20261229-1430\.scm/);
  assert.match(r.log,/abschrift: nichts zu tun/);assert.match(r.log,/zuordnen: nichts zu tun/);
  assert.match(r.log,STUFEN);assert.match(r.log,/nicht alles gelungen/);
  assert.ok(fs.existsSync(path.join(d,'eingang','mitdenken-20261229-1430.scm')),'Quelldatei bleibt')}
 finally{fs.rmSync(d,{recursive:true,force:true})}});
