// SG.4: Größe der Sammlung je Ort gegen die Grenzen (tools/ton-ganz.mjs groesse/groesseText), geschätzt und mit gedachtem Index geeicht
import {test} from 'node:test';import assert from 'node:assert/strict';
import {groesse,groesseText,KBS,MB} from '../tools/ton-ganz.mjs';
const T={coach:{a:'x'.repeat(1400),b:'y'.repeat(700)},'kap-x':{c:'z'.repeat(4200)},'kurs-e-a':{d:'w'.repeat(1400)},'kurs-fest':{e:'v'.repeat(140)}};

test('SG.4: Schätzung je Ort bei 14 Z/s, Teile ab 1 MB, Dateien mit index.json je Ort und Kurs',()=>{
 const g=groesse(T,{vor:{coach:{a:'x'.repeat(1400)}}}),H=g.orte.haupt,K=g.orte.kurs;
 assert.equal(H.pakete,2);assert.equal(H.clips,3);assert.equal(H.zeichen,2100+4200);
 assert.ok(Math.abs(H.mb[14]-(2100+4200)/14*KBS/MB)<1e-9);assert.ok(H.mb[12]>H.mb[14]&&H.mb[14]>H.mb[16]);
 assert.equal(g.pakete[0].p,'kap-x');assert.equal(g.pakete[0].teile,2);// 4 200 Zeichen = 300 s × 4 500 B = 1,35 MB → zwei Teile
 assert.equal(H.dateien,1+1+2);// audio/index.json, coach, kap-x in zwei Teilen
 assert.equal(K.pakete,2);assert.equal(K.dateien,1+2*(1+1));// audio/kurse/index.json, je Kurs index.json und ein Teil
 assert.equal(H.vorClips,1);assert.equal(H.vorZeichen,1400);assert.equal(K.vorClips,0);
 assert.equal(g.eich,null);assert.equal(H.geeicht,undefined)});

test('SG.4: geeicht an den aufgenommenen Clips (Bytes ÷ Zeichen), fremde Clips zählen nur zur Gesamtgröße',()=>{
 const clips={a:[0,0,2800],d:[0,0,2800],fremd:[1,0,5000]},g=groesse(T,{clips});
 assert.deepEqual({n:g.eich.n,zeichen:g.eich.zeichen,bytes:g.eich.bytes,alle:g.eich.alle,clips:g.eich.clips},{n:2,zeichen:2800,bytes:5600,alle:10600,clips:3});
 assert.equal(g.eich.bpz,2);assert.equal(g.orte.haupt.geeicht,g.orte.haupt.zeichen*2/MB);assert.equal(g.pakete[0].teile,1);// geeicht 8 400 B
 const t=groesseText(g,{rest:{bytes:150e6,dateien:800,groesste:{n:'engine/x.wasm',bytes:16*2**20}}});
 assert.match(t,/\*\*2,0 Byte je Zeichen\*\*/);assert.match(t,/MB geeicht \|/);assert.match(t,/16 MiB \(`engine\/x\.wasm`\)/)});

test('SG.4: Text nennt die Grenzen, Seite gesamt mit Rest, Zahlen mit Leerzeichen als Tausender',()=>{
 const t=groesseText(groesse(T),{rest:{bytes:150e6,dateien:800,groesste:{n:'a',bytes:1}},vorlagen:'16 Vorlagen, 9 351 Clips, 98,5 MB'});
 assert.match(t,/1 GB = 1 000 MB/);assert.match(t,/von 20 000/);assert.match(t,/unter 25 MiB/);assert.match(t,/Hülle je M4A-Clip/);
 assert.match(t,/\| \*\*Ton zusammen\*\* \| 4 \| 5 \| 7 840 \|/);assert.match(t,/16 Vorlagen, 9 351 Clips, 98,5 MB/);
 const g14=7840/14*KBS/MB+150;assert.match(t,new RegExp('\\*\\*Seite gesamt:\\*\\* [0-9 ]+ / '+Math.round(g14)+' / '));
 assert.match(t,/\| `kap-x` \| 1 \| 4 200 \| 1,4 \| 2 \|/)});
