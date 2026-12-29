// MA.1 Laut mitdenken: Paket SCM1, Verschlüsselung SCME1, Zeitmarken. Schlüssel entstehen nur hier im Test.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import nc from 'node:crypto';
import * as M from '../mitdenken.js';
const EC={name:'ECDH',namedCurve:'P-256'},S=globalThis.crypto.subtle;
const paar=()=>S.generateKey(EC,true,['deriveBits']);
const pubRoh=async k=>new Uint8Array(await S.exportKey('raw',k.publicKey));
const FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const kopf=(o={})=>({v:1,id:'p1',art:'coach',beginn:'2026-12-29T19:30:00.000Z',seite:'w',fen:FEN,mime:'audio/webm;codecs=opus',dauer:9000,
 zuege:[{ply:1,san:'e4',vor:FEN,t:4000},{ply:2,san:'e5',vor:'x',t:6500}],coach:[[100,2000]],luecken:[[7000,8000]],...o});
const ton=n=>Uint8Array.from({length:n},(_,i)=>(i*37+11)&255);

test('MA.1 Paket: Aufbau nach Schnittstelle, Rundreise bytegleich',()=>{const k=kopf({ergebnis:'1-0'}),t=ton(5000),p=M.packen(k,t);
 assert.equal(new TextDecoder().decode(p.subarray(0,4)),'SCM1');
 const n=p[4]|p[5]<<8|p[6]<<16|p[7]<<24,json=new TextDecoder().decode(p.subarray(8,8+n));
 assert.equal(json,JSON.stringify(k),'Kopf als JSON, Länge uint32 little endian');assert.deepEqual(p.subarray(8+n),t);assert.equal(p.length,8+n+t.length);
 const l=M.lesen(p);assert.deepEqual(l.kopf,k);assert.deepEqual(l.ton,t);
 assert.deepEqual(M.packen(l.kopf,l.ton),p,'erneut gepackt bytegleich');
 const u=M.packen(kopf({id:'Läufer ♗ „ü“'}),new Uint8Array(0));assert.equal(M.lesen(u).kopf.id,'Läufer ♗ „ü“');assert.equal(M.lesen(u).ton.length,0);
 const z=new Uint8Array(p.length+3);z.set(p,3);assert.deepEqual(M.lesen(z.subarray(3)).kopf,k,'auch als Ausschnitt eines größeren Puffers')});

test('MA.1 Paket: kaputte oder fremde Daten scheitern mit klarem Fehler',()=>{const p=M.packen(kopf(),ton(10));
 assert.throws(()=>M.lesen(new Uint8Array([1,2,3])),/Kein Mitdenken-Paket/);
 assert.throws(()=>M.lesen(new TextEncoder().encode('SCMXabcdefgh')),/Kein Mitdenken-Paket/);
 assert.throws(()=>M.lesen(p.subarray(0,20)),/unvollständig/);
 const b=p.slice();b[10]=0xff;assert.throws(()=>M.lesen(b),/Kopf nicht lesbar/);
 const k=new TextEncoder().encode('{"v":2}'),q=new Uint8Array(8+k.length);q.set(new TextEncoder().encode('SCM1'));q[4]=k.length;q.set(k,8);
 assert.throws(()=>M.lesen(q),/Kopf ungültig/);
 for(const [o,re] of [[{art:'kinder'},/art/],[{seite:'x'},/seite/],[{dauer:1.5},/dauer/],[{beginn:'gestern'},/beginn/],
  [{zuege:[{ply:1,san:'e4',vor:FEN,t:9500}]},/Zug/],[{zuege:[{ply:1,san:'e4',vor:FEN,t:5},{ply:2,san:'e5',vor:FEN,t:4}]},/Zug/],
  [{coach:[[5,3]]},/coach/],[{luecken:[[1,99999]]},/luecken/],[{luecken:undefined},/luecken fehlt/],[{id:''},/id/]])
  assert.throws(()=>M.packen(kopf(o),ton(1)),re,JSON.stringify(o));
 assert.deepEqual(M.pruefeKopf(kopf()),[])});

test('MA.1 Verschlüsseln: Aufbau SCME1, Rundreise bytegleich, jedes Mal anders',async()=>{const k=await paar(),pub=M.zuB64(await pubRoh(k));
 assert.equal(M.b64(pub).length,65);const p=M.packen(kopf(),ton(70000));
 const a=await M.verschluesseln(p,pub),b=await M.verschluesseln(p,pub);
 assert.equal(new TextDecoder().decode(a.subarray(0,5)),'SCME1');assert.equal(a[5],4,'flüchtiger Schlüssel unkomprimiert');
 assert.equal(a.length,5+65+12+p.length+16);assert.notDeepEqual(a.subarray(5,82),b.subarray(5,82),'neuer Schlüssel und IV je Datei');
 assert.deepEqual(await M.entschluesseln(a,k.privateKey),p);assert.deepEqual(await M.entschluesseln(b,await S.exportKey('jwk',k.privateKey)),p,'auch mit JWK');
 assert.deepEqual(M.lesen(await M.entschluesseln(a,k.privateKey)).kopf,kopf());
 assert.deepEqual(await M.entschluesseln(await M.verschluesseln(p,await pubRoh(k)),k.privateKey),p,'Schlüssel auch als Bytes');
 assert.deepEqual(await M.entschluesseln(await M.verschluesseln(p,k.publicKey),k.privateKey),p,'und als CryptoKey');
 const leer=M.packen(kopf({dauer:0,zuege:[],coach:[],luecken:[]}),new Uint8Array(0));assert.deepEqual(await M.entschluesseln(await M.verschluesseln(leer,pub),k.privateKey),leer)});

test('MA.1 Falscher Schlüssel, verändertes Byte, fremde Datei: sauberer Fehler, nie Teilergebnis',async()=>{const k=await paar(),f=await paar();
 const a=await M.verschluesseln(M.packen(kopf(),ton(300)),await pubRoh(k));const nein=/falscher Schlüssel oder beschädigt/;
 await assert.rejects(M.entschluesseln(a,f.privateKey),nein);
 await assert.rejects(M.entschluesseln(a,{kty:'EC'}),nein,'unbrauchbarer Schlüssel');
 for(const i of [6,75,90,a.length-1]){const b=a.slice();b[i]^=1;await assert.rejects(M.entschluesseln(b,k.privateKey),nein,'Byte '+i)}
 await assert.rejects(M.entschluesseln(a.subarray(0,100),k.privateKey),/Keine verschlüsselte|beschädigt/);
 await assert.rejects(M.entschluesseln(M.packen(kopf(),ton(300)),k.privateKey),/Keine verschlüsselte/);
 await assert.rejects(M.verschluesseln(new Uint8Array(3),'AAAA'),/Öffentlicher Schlüssel ungültig/)});

test('MA.1 Schnittstelle unabhängig nachgebaut (node:crypto): ECDH P-256, HKDF-SHA-256 Salz leer, AES-256-GCM',async()=>{
 const ecdh=nc.createECDH('prime256v1');ecdh.generateKeys();const pub=new Uint8Array(ecdh.getPublicKey());
 const p=M.packen(kopf(),ton(1234)),d=await M.verschluesseln(p,M.zuB64(pub)),e=Buffer.from(d);
 const key=Buffer.from(nc.hkdfSync('sha256',ecdh.computeSecret(e.subarray(5,70)),Buffer.alloc(0),'schachcoach-mitdenken-1',32));
 const dc=nc.createDecipheriv('aes-256-gcm',key,e.subarray(70,82));dc.setAuthTag(e.subarray(e.length-16));
 assert.deepEqual(new Uint8Array(Buffer.concat([dc.update(e.subarray(82,e.length-16)),dc.final()])),p,'App → PC');
 // Rückrichtung: von Hand verschlüsselt, mit dem Modul geöffnet
 const k=await paar(),eph=nc.createECDH('prime256v1');eph.generateKeys();const iv=nc.randomBytes(12);
 const k2=Buffer.from(nc.hkdfSync('sha256',eph.computeSecret(Buffer.from(await pubRoh(k))),Buffer.alloc(0),'schachcoach-mitdenken-1',32));
 const c=nc.createCipheriv('aes-256-gcm',k2,iv),ct=Buffer.concat([c.update(p),c.final(),c.getAuthTag()]);
 assert.deepEqual(await M.entschluesseln(new Uint8Array(Buffer.concat([Buffer.from('SCME1'),eph.getPublicKey(),iv,ct])),k.privateKey),p,'Handarbeit → Modul')});

test('MA.1 mitdenken.pub: fehlt oder taugt nicht → ausgeblendet (null), sonst Schlüssel',async()=>{const k=await paar(),pub=M.zuB64(await pubRoh(k));
 const antwort=(ok,text)=>async(url,o)=>{assert.equal(url,'mitdenken.pub');assert.equal(o.cache,'no-cache');return{ok,text:async()=>text}};
 assert.equal(await M.schluessel({holen:antwort(false,'')}),null,'404');
 assert.equal(await M.schluessel({holen:async()=>{throw new TypeError('offline')}}),null,'kein Netz');
 assert.equal(await M.schluessel({holen:undefined}),null,'kein fetch');
 for(const t of ['','kein base64!','AAAA',M.zuB64(new Uint8Array(65)),M.zuB64(new Uint8Array(65).fill(4))])assert.equal(await M.schluessel({holen:antwort(true,t)}),null,t);
 const s=await M.schluessel({holen:antwort(true,'\n'+pub.slice(0,40)+'\n'+pub.slice(40)+'\n')});
 assert.equal(s?.type,'public');const p=M.packen(kopf(),ton(50));assert.deepEqual(await M.entschluesseln(await M.verschluesseln(p,s),k.privateKey),p);
 assert.ok(!fs.existsSync(new URL('../mitdenken.pub',import.meta.url))||await M.oeffentlich(fs.readFileSync(new URL('../mitdenken.pub',import.meta.url),'utf8').trim()),
  'liegt mitdenken.pub im Repo, ist es ein gültiger öffentlicher Schlüssel')});

test('MA.1 Zeitmarken: Tonzeit ohne Pausen, Coach-Zeiten, Lücken, Rücknahme, Kopf gültig',()=>{const u=M.uhr(1000);
 u.coach(true,1000);u.coach(true,1500);u.coach(false,3000);          // [0,2000], doppeltes An zählt nicht
 u.zug({ply:1,san:'d4',vor:FEN},4000);                                 // 3000
 u.pause(5000);assert.ok(u.pausiert);u.zug({ply:2,san:'d5',vor:'f2'},9000);assert.equal(u.ton(9000),4000,'Pause hält die Tonzeit an');
 u.coach(true,9500);u.weiter(10000);assert.ok(!u.pausiert);u.coach(false,10500);  // [4000,4500]
 u.luecke(true,12000);u.luecke(false,15000);                           // [6000,9000]
 u.luecke(true,16000);u.luecke(false,16000);                           // leer: fällt weg
 u.zug({ply:3,san:'c4',vor:'f3'},17000);u.zug({ply:2,san:'Nf6',vor:'f2'},18000);  // Rücknahme: d5 und c4 weg
 u.coach(true,19000);u.luecke(true,20000);
 const k=u.kopf({id:'a',art:'spiel',beginn:'2026-12-29T19:30:00Z',seite:'w',fen:FEN,mime:'audio/webm'},21000);
 assert.equal(k.dauer,15000);assert.deepEqual(k.zuege.map(z=>[z.ply,z.san,z.t]),[[1,'d4',3000],[2,'Nf6',12000]]);
 assert.deepEqual(k.coach,[[0,2000],[4000,4500],[13000,15000]],'offene Spanne endet mit dem Kopf');assert.deepEqual(k.luecken,[[6000,9000],[14000,15000]]);
 assert.ok(!('ergebnis' in k));assert.deepEqual(M.pruefeKopf(k),[]);assert.deepEqual(M.lesen(M.packen(k,ton(9))).kopf,k);
 assert.equal(u.kopf({...k,ergebnis:'0-1'},21000).ergebnis,'0-1');
 k.zuege[0].t=1;k.coach.push([1,2]);assert.equal(u.kopf(k,21000).zuege[0].t,3000,'Kopf ist eine Kopie');
 u.pause(22000);u.pause(23000);u.weiter(24000);u.weiter(25000);assert.equal(u.ton(26000),18000,'doppeltes Pause/Weiter schadet nicht')});

test('MA.1 Dateiname nach Ortszeit, Modul ohne Netz, Sprachmodell und Spracherkennung',()=>{
 assert.equal(M.dateiname(new Date(2026,0,5,7,3)),'mitdenken-20260105-0703.scm');assert.match(M.dateiname(),/^mitdenken-\d{8}-\d{4}\.scm$/);
 const q=fs.readFileSync(new URL('../mitdenken.js',import.meta.url),'utf8');
 assert.doesNotMatch(q,/https?:|SpeechRecognition|webkitSpeech|XMLHttpRequest|WebSocket|localStorage|indexedDB|document\./);
 assert.deepEqual([...q.matchAll(/fetch/g)].length,1,'einziger Abruf: mitdenken.pub');
 assert.equal(M.INFO,'schachcoach-mitdenken-1');assert.deepEqual(M.ARTEN,['spiel','coach','sparring'])});
