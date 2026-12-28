// FR.3: König und Bauer gegen König exakt (faustregeln.js, kpk). Vergleich mit 200 Zufallsstellungen, die tools/faustregeln.mjs
// mit nativem Stockfish belegt und in faustregeln-wert.json eingefroren hat. Der Test rechnet keine Engine.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import {kpk} from '../faustregeln.js';import {ENDSPIELE} from '../endspiele.js';
import {KPK,kpkAuswahl,ausSichtBauer} from '../tools/faustregeln.mjs';

const D=JSON.parse(fs.readFileSync(new URL('../faustregeln-wert.json',import.meta.url),'utf8')).kpk;

test('KPK: die Auswahl ist fest, vollständig und ohne Engine nachgebaut',()=>{
 assert.deepEqual(D.auswahl,KPK);
 assert.deepEqual(D.stellungen.map(s=>s[0]),kpkAuswahl(KPK));
 assert.equal(D.stellungen.length,200);
 const F=D.stellungen.map(s=>s[0]),brett=f=>f.split(' ')[0];
 assert.ok(F.some(f=>/P/.test(brett(f)))&&F.some(f=>/p/.test(brett(f))),'Bauer beider Farben');
 assert.ok(F.some(f=>f.split(' ')[1]=='w')&&F.some(f=>f.split(' ')[1]=='b'),'beide Seiten am Zug');
 const linie=f=>{for(const [r,z] of brett(f).split('/').entries()){let x=0;for(const c of z){if(/\d/.test(c))x+=+c;else{if(/p/i.test(c))return x;x++}}}};
 assert.ok(F.some(f=>[0,7].includes(linie(f))),'Randbauern dabei');
});

test('KPK: jede der 200 Stellungen hat das Ergebnis von Stockfish',()=>{
 const abw=[],n={gewinn:0,remis:0};
 for(const [fen,cp,tiefe] of D.stellungen){
  const b=ausSichtBauer(fen,cp),sf=b>=KPK.GEWINN_CP?'gewinn':Math.abs(b)<=KPK.REMIS_CP?'remis':null;
  assert.ok(sf,'Stockfish-Wert in der Grauzone: '+fen+' '+cp);
  assert.ok(tiefe>=1);
  const r=kpk(fen);n[r.ergebnis]++;if(r.ergebnis!=sf)abw.push(fen+' '+cp+' '+r.ergebnis)}
 assert.deepEqual(abw,[]);
 assert.ok(n.gewinn>=50&&n.remis>=50,JSON.stringify(n));
});

test('KPK: die Übungen aus endspiele.js haben ihr Ziel, und jede Erklärung zeigt auf eine Übung',()=>{
 const ids=new Set(ENDSPIELE.map(e=>e.id)),gesehen=[];
 for(const e of ENDSPIELE){const r=kpk(e.fen);if(!r)continue;gesehen.push(e.id);assert.equal(r.ergebnis,e.ziel,e.id);assert.ok(ids.has(r.endspiel),e.id+' '+r.endspiel)}
 assert.deepEqual(gesehen,['sechste','opposition','halten','quadrat','schluesselfelder','randbauer']);
 const gruende=new Set;for(const [fen] of D.stellungen){const r=kpk(fen);gruende.add(r.ergebnis+':'+r.grund);assert.ok(ids.has(r.endspiel),fen)}
 for(const g of['gewinn:quadrat','gewinn:schluesselfelder','gewinn:opposition','remis:quadrat','remis:opposition','remis:randbauer'])assert.ok(gruende.has(g),g);
});

test('KPK: Opposition, Patt und Randbauer hängen vom Zugrecht ab, gespiegelt wie im Original',()=>{
 const e=f=>kpk(f).ergebnis;
 // Wer die Opposition hat: mit Weiß am Zug hält Schwarz, mit Schwarz am Zug gewinnt Weiß
 assert.equal(e('8/8/4k3/8/4K3/4P3/8/8 w - - 0 1'),'remis');
 assert.equal(e('8/8/4k3/8/4K3/4P3/8/8 b - - 0 1'),'gewinn');
 // dieselbe Stellung mit schwarzem Bauern und an der Mitte gespiegelt
 assert.equal(e('8/8/3p4/3k4/8/3K4/8/8 b - - 0 1'),'remis');
 assert.equal(e('8/8/3p4/3k4/8/3K4/8/8 w - - 0 1'),'gewinn');
 assert.equal(e('8/8/5k2/8/5K2/5P2/8/8 w - - 0 1'),'remis');
 // Bauer auf der siebten, König davor: am Zug ist Schwarz patt, am Zug gewinnt Weiß
 assert.equal(e('4k3/4P3/4K3/8/8/8/8/8 b - - 0 1'),'remis');
 assert.equal(e('4k3/4P3/4K3/8/8/8/8/8 w - - 0 1'),'gewinn');
 // Randbauer: König in der Ecke patt
 assert.deepEqual(kpk('k7/P7/1K6/8/8/8/8/8 b - - 0 1'),{ergebnis:'remis',bauer:'w',grund:'randbauer',endspiel:'randbauer'});
 // Quadratregel: der König steht außerhalb, mit Zugrecht tritt er hinein
 assert.deepEqual(kpk('8/8/8/8/P4k2/8/8/K7 w - - 0 1'),{ergebnis:'gewinn',bauer:'w',grund:'quadrat',endspiel:'quadrat'});
 assert.equal(e('8/8/8/8/P4k2/8/8/K7 b - - 0 1'),'remis');
});

test('KPK: andere Stellungen liefern null',()=>{
 for(const f of['8/8/8/3k4/8/3K4/8/8 w - - 0 1','8/8/8/8/8/8/8/K1k1P3 w - - 0 1','8/8/4k3/8/4K3/4PP2/8/8 w - - 0 1','8/8/4k3/8/4K3/4P3/8/3n4 w - - 0 1',
  '8/8/8/8/8/3k4/4P3/4K3 w - - 0 1','','4P3/8/4k3/8/4K3/8/8/8 w - - 0 1'])assert.equal(kpk(f),null,f);
});
