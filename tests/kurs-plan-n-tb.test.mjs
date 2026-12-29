import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {Chess} from '../chess.js';
import {Tablebase,validiere,beste,gegenwehr,epd,wert,PILOTEN,pilot,durchbruch} from '../tools/kurs-tb.mjs';

const liste=JSON.parse(await fs.readFile(new URL('../kurse/plan/endspiele.json',import.meta.url)));
const fen='8/8/8/4k3/8/8/8/R3K3 w - - 0 1';
// Explizit synthetische Transport-Fixture: keine Schachbewertung im Produkt.
const fixture=f=>({category:'draw',dtz:0,dtm:null,moves:new Chess(f).moves().map(san=>({san,category:'draw',dtz:0,dtm:null}))});
const ok=d=>({ok:true,status:200,json:async()=>d});

test('KN.2 Cache ist extern, fortsetzbar und überprüft die Zuordnung',async t=>{
 const cache=await fs.mkdtemp(path.join(os.tmpdir(),'kn-tb-test-'));
 t.after(()=>fs.rm(cache,{recursive:true,force:true}));
 assert.throws(()=>new Tablebase({cache:new URL('../kurse/tb-cache',import.meta.url).pathname}),/außerhalb/);
 let aufrufe=0;
 const tb=new Tablebase({cache,fetcher:async()=>{aufrufe++;return ok(fixture(fen));}});
 const a=await tb.lade(fen);assert.equal(aufrufe,1);
 assert.deepEqual(await tb.lade(fen.replace('0 1','12 8')),a);assert.equal(aufrufe,1);
 const offline=new Tablebase({cache,offline:true,fetcher:()=>assert.fail('Offline-Netzaufruf')});
 assert.deepEqual(await offline.lade(fen),a);
 await assert.rejects(offline.lade('8/8/8/4k3/8/8/8/1R2K3 w - - 0 1'),/Offline-Beleg/);
 const dateien=await fs.readdir(cache),datei=path.join(cache,dateien[0]);
 await fs.writeFile(datei,JSON.stringify({...a,fen:fen.replace('R3K3','1R2K3')}));
 await assert.rejects(offline.lade(fen),/Zuordnung/);
});

test('KN.2 Anfragen seriell mit mindestens 500 ms Abstand; 429 wartet mindestens eine Minute',async t=>{
 const cache=await fs.mkdtemp(path.join(os.tmpdir(),'kn-tb-test-'));
 t.after(()=>fs.rm(cache,{recursive:true,force:true}));
 let jetzt=0,aktiv=0,max=0,aufrufe=0;const zeiten=[],pausen=[];
 const tb=new Tablebase({cache,now:()=>jetzt,sleep:async ms=>{pausen.push(ms);jetzt+=ms;},fetcher:async url=>{
  max=Math.max(max,++aktiv);zeiten.push(jetzt);aufrufe++;
  await Promise.resolve();aktiv--;
  if(aufrufe===1)return {ok:false,status:429,headers:{get:()=>null}};
  return ok(fixture(new URL(url).searchParams.get('fen')));
 }});
 await Promise.all([tb.lade(fen),tb.lade('8/8/8/4k3/8/8/8/1R2K3 w - - 0 1')]);
 assert.equal(max,1);assert.equal(aufrufe,3);assert.ok(pausen.includes(60000));
 assert.ok(zeiten[1]-zeiten[0]>=60000);assert.ok(zeiten[2]-zeiten[1]>=500);
});

test('KN.2 Fehlerhafte Antworten und mehr als sieben Steine werden verworfen',async t=>{
 const cache=await fs.mkdtemp(path.join(os.tmpdir(),'kn-tb-test-'));
 t.after(()=>fs.rm(cache,{recursive:true,force:true}));
 const tb=new Tablebase({cache,fetcher:()=>assert.fail('Nicht anfragbare Stellung')});
 await assert.rejects(tb.lade('4k3/ppp5/8/8/8/8/PPP5/4K3 w - - 0 1'),/sieben/);
 assert.throws(()=>validiere(fen,{...fixture(fen),moves:[]}),/unvollständig/);
 assert.throws(()=>validiere(fen,{...fixture(fen),category:'unknown'}),/Ungültige/);
 assert.throws(()=>validiere(fen,{...fixture(fen),dtz:undefined}),/dtz/);
});

test('KN.2 Zielabweichungen werden abgebrochen, nicht umgedeutet',async()=>{
 let aufrufe=0;
 const tb={lade:async f=>{aufrufe++;return {antwort:fixture(f)};}};
 const e={id:'n-test',fen,seite:'w',ziel:'gewinn'};
 await assert.rejects(pilot(e,tb),/Ziel stimmt nicht/);
 assert.equal(aufrufe,1);assert.equal(e.ziel,'gewinn');
});

test('KN.2 dauerhafte Drosselung endet nach vier Versuchen ohne falschen Beleg',async t=>{
 const cache=await fs.mkdtemp(path.join(os.tmpdir(),'kn-tb-test-'));
 t.after(()=>fs.rm(cache,{recursive:true,force:true}));
 let jetzt=0,aufrufe=0;const pausen=[];
 const tb=new Tablebase({cache,now:()=>jetzt,sleep:async ms=>{pausen.push(ms);jetzt+=ms;},fetcher:async()=>{
  aufrufe++;return {ok:false,status:429,headers:{get:()=> '75'}};
 }});
 await assert.rejects(tb.lade(fen),/gedrosselt/);assert.equal(aufrufe,4);
 assert.equal(pausen.filter(ms=>ms>=75000).length,3);
 assert.deepEqual(await fs.readdir(cache),[]);
});

test('KN.2 Kategorien gelten nach dem Zug; zäheste Verteidigung maximiert DTM vor DTZ',()=>{
 const d={category:'loss',moves:[
  {san:'a',category:'win',dtm:9,dtz:20},
  {san:'b',category:'win',dtm:11,dtz:2},
  {san:'c',category:'draw',dtm:0,dtz:0}
 ]};
 assert.deepEqual(gegenwehr(d).map(m=>m.san),['b']);
 assert.equal(beste(d).length,2);
 assert.deepEqual(gegenwehr({...d,moves:d.moves.map(m=>({...m,dtm:null}))}).map(m=>m.san),['a']);
 assert.equal(wert('cursed-win'),0);assert.equal(wert('blessed-loss'),0);
});

for(const id of PILOTEN)test(`KN.2/3 ${id}: vollständiger legaler Pilot mit Quellen, Alternativen und Gegenwehr`,()=>{
 const e=liste.find(e=>e.id===id);assert.equal(e.pruefung,'tablebase');
 assert.equal(e.urteil.tb,e.ziel==='gewinn'?'win':'draw');
 assert.ok([1400,1600,1800,2000,2200,2500].includes(e.stufe));assert.ok(Array.isArray(e.muster));
 const belegt=fen=>{
  const s=e.stellungen[epd(fen)];assert.ok(s,'fehlender Beleg: '+fen);
  const c=new Chess(s.fen);assert.equal(epd(c.fen()),epd(fen));
  assert.equal(s.quelle.art,'tablebase');
  assert.equal(new URL(s.quelle.url).origin,'https://tablebase.lichess.ovh');
  assert.equal(new URL(s.quelle.url).searchParams.get('fen'),s.fen);
  assert.match(s.quelle.sha256,/^[a-f0-9]{64}$/);assert.ok(Number.isFinite(Date.parse(s.quelle.stand)));
  assert.deepEqual(s.zuege.map(m=>m.san).sort(),c.moves().sort());
  for(const z of s.zuege){assert.ok(['win','loss','draw','cursed-win','blessed-loss'].includes(z.tb));}
  return s;
 };
 const daten=s=>({category:s.tb,moves:s.zuege.map(m=>({...m,category:m.tb}))});
 const gegen=fen=>{
  const s=belegt(fen);assert.deepEqual(e.baum[epd(fen)],[...gegenwehr(daten(s))].map(m=>m.san));
 };
 const c=new Chess(e.fen);const start=belegt(c.fen());
 assert.equal(start.tb,e.urteil.tb);assert.equal(start.dtz,e.urteil.dtz);assert.equal(start.dtm,e.urteil.dtm);
 assert.deepEqual(start.quelle,e.urteil.quelle);
 for(const [i,san] of e.folge.entries()){
  const s=belegt(c.fen());assert.ok(+c.fen().split(' ')[4]<100,'50-Züge-Regel');
  if(c.turn()===e.seite){
   const z=beste(daten(s)).map(m=>m.san);assert.ok(z.includes(san),san);
   assert.deepEqual(e.auch[epd(c.fen())],z.filter(m=>m!==san));
   for(const auch of e.auch[epd(c.fen())]){
    const a=new Chess(c.fen());a.move(auch);const kind=belegt(a.fen());
    assert.equal(kind.tb,s.zuege.find(m=>m.san===auch).tb,'Alternativurteil konsistent');
    if(a.moves().length)gegen(a.fen());
   }
  }else{gegen(c.fen());assert.ok(e.baum[epd(c.fen())].includes(san));}
  c.move(san);assert.equal(belegt(c.fen()).tb,s.zuege.find(m=>m.san===san).tb,'Folgeurteil konsistent');
  assert.ok(!c.isGameOver()||i===e.folge.length-1,'verfrühtes Ende');
 }
 const ende=belegt(c.fen());
 if(e.ende==='matt')assert.ok(c.isCheckmate());
 else {assert.equal(e.ende,'umwandlung');assert.match(e.folge.at(-1),/=/);assert.equal(wert(ende.tb)*(c.turn()===e.seite?1:-1),1);}
 assert.ok(e.fehler.length>=1&&e.fehler.length<=3);
 for(const f of e.fehler){
  const a=new Chess(f.fen);assert.equal(a.turn(),e.seite);const d=belegt(a.fen());
  const z=d.zuege.find(m=>m.san===f.m);assert.ok(z);assert.ok(-wert(z.tb)<wert(d.tb));
  assert.equal(f.tb,-wert(z.tb)===-1?'loss':'draw');
  a.move(f.m);const schlecht=belegt(a.fen());assert.equal(schlecht.tb,z.tb,'Fehlzugurteil konsistent');
  assert.ok(f.widerlegung.length);assert.ok(gegenwehr(daten(schlecht)).some(m=>m.san===f.widerlegung[0]));
  for(const san of f.widerlegung)a.move(san);
  const nach=belegt(a.fen());assert.ok(wert(nach.tb)*(a.turn()===e.seite?1:-1)<=0);
 }
 for(const s of Object.values(e.stellungen))belegt(s.fen);
});

test('KN.3 Pilotpläne enthalten das Abschneiden, Königshilfe und den Brückenbau',()=>{
 for(const [id,zuege] of [['n-turmmatt',['Ra4']],['n-schluesselfelder',['Kf2']],['n-lucena',['Rd1+','Rd4']]]){
  const e=liste.find(e=>e.id===id);const c=new Chess(e.fen),eigene=[];
  for(const san of e.folge){if(c.turn()===e.seite)eigene.push(san);c.move(san);}
  assert.deepEqual(eigene.slice(0,zuege.length),zuege,id);
 }
});


test('KN.5 Durchbruch: beide Schlagantworten mit Tiefe 30 bis gewonnene Umwandlung',()=>{
 const e=liste.find(e=>e.id==='n-durchbruch');
 assert.equal(new Chess(e.fen).board().flat().filter(Boolean).length,8);
 assert.equal(e.pruefung,'engine');assert.equal(e.urteil.ergebnis,'win');
 assert.equal(e.urteil.tb,undefined);assert.equal(e.urteil.sicht,'weiss');
 assert.equal(e.stufe,1400);assert.ok(Array.isArray(e.muster));
 const q=e.urteil.quelle;assert.equal(q.art,'engine');assert.equal(q.tiefe,30);
 assert.ok(q.threads>=1&&q.threads<=8);assert.match(q.binarySha256,/^[a-f0-9]{64}$/);
 assert.ok(Number.isFinite(Date.parse(q.stand)));
 const belegt=c=>{
  const s=e.engine.stellungen[epd(c.fen())];assert.ok(s,'fehlender Engine-Beleg');
  assert.equal(s.tiefe,30);assert.deepEqual(s.quelle,q);assert.ok(s.cp>=200);
  const a=new Chess(s.fen);for(const san of s.pv)a.move(san);
  return s;
 };
 assert.equal(belegt(new Chess(e.fen)).pv[0],'b6');
 assert.deepEqual(e.engine.varianten.map(v=>v.nach),['axb6','cxb6']);
 for(const v of e.engine.varianten){
  assert.deepEqual(v.folge.slice(0,2),['b6',v.nach]);
  const c=new Chess(e.fen);c.move('b6');c.move(v.nach);
  let i=2;
  while(i<v.folge.length){
   const s=belegt(c);
   for(const san of s.pv){
    assert.equal(v.folge[i++],san);const m=c.move(san);
    if(m.promotion){assert.equal(i,v.folge.length);break;}
   }
  }
  assert.equal(v.ende,'umwandlung');assert.equal(v.fen,c.fen());
  assert.match(v.folge.at(-1),/=/);belegt(c);
 }
 for(const s of Object.values(e.engine.stellungen))belegt(new Chess(s.fen));
});

test('KN.5 unvollständige Tiefe, falscher Gewinn und illegale PV liefern keinen Beleg',async()=>{
 const e=liste.find(e=>e.id==='n-durchbruch');
 for(const r of [undefined,{depth:29,cp:900,pv:['b5b6']},
  {depth:30,cp:0,pv:['b5b6']},{depth:30,cp:900,pv:['a1a8']}]){
  await assert.rejects(durchbruch(e,async()=>r?[r]:[],{art:'engine'}));
 }
 await assert.rejects(durchbruch({...e,id:'n-test'},()=>assert.fail('Engine-Aufruf'),{}),/nur für/);
});
