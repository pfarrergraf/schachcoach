import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {Chess} from '../chess.js';
import {Tablebase,validiere,beste,gegenwehr,besterLernzug,epd,wert,PILOTEN,pilot,durchbruch,durchbruchSerie,TB_ABLAGE,ordne,urteil,SERIE,SERIENPLAN,serie,serieDatei,serieName} from '../tools/kurs-tb.mjs';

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
 const e={id:'n-turmmatt',fen,seite:'w',ziel:'gewinn'};
 await assert.rejects(pilot(e,tb),/Ziel stimmt nicht/);
 await assert.rejects(pilot({...e,id:'n-test'},tb),/kein Pilot/);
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

test('KN.6 Lernzug folgt dem gültigen Plan, sonst DTM mit DTZ-Rückfall',()=>{
 const d={category:'win',moves:[
  {san:'a',category:'loss',dtm:null,dtz:-9},
  {san:'b',category:'loss',dtm:null,dtz:-3},
  {san:'c',category:'draw',dtm:null,dtz:0}
 ]};
 assert.equal(besterLernzug(d).san,'b');
 assert.equal(besterLernzug(d,'a').san,'a');
 assert.equal(besterLernzug(d,'c').san,'b','Plan darf das Ziel nicht verlieren');
 assert.equal(besterLernzug({...d,moves:d.moves.map(m=>({...m,dtm:m.san==='a'?-1:-7}))}).san,'a');
});

test('KN.6 Serie verwirft ein falsches Ziel vor der Erzeugung von Folgen',async()=>{
 await assert.rejects(serie({id:'n-test',fen,seite:'w',ziel:'gewinn'},
  {lade:async f=>({antwort:fixture(f)})}),/Ziel stimmt nicht/);
});

for(const id of SERIE)test(`KN.6 ${id}: kompakte Folge bis Matt oder gesichertes Remis`,()=>{
 const e=liste.find(e=>e.id===id);assert.ok(e.folge?.length,id);
 assert.equal(e.folge[new Chess(e.fen).turn()===e.seite?0:1],SERIENPLAN[id][0],id+' geprüfter Lehrzug');
 assert.equal(e.auch,undefined);assert.equal(e.baum,undefined);
 const c=new Chess(e.fen),linie=[...e.folge,...e.bisMatt??[]],fragen=new Set();
 assert.ok(linie.length<=240);assert.ok(e.fehler.length>=1&&e.fehler.length<=3);
 for(const [i,san] of linie.entries()){
  assert.ok(!c.isGameOver(),`${id}: Ende vor Halbzug ${i}`);
  if(i<e.folge.length)fragen.add(epd(c.fen()));c.move(san);
 }
 if(e.ziel==='gewinn')assert.ok(c.isCheckmate());
 else{assert.equal(e.urteil.tb,'draw');assert.ok(c.isDraw());assert.ok(['patt','materialremis','tablebase'].includes(e.ende));}
 if(e.ende==='umwandlung')assert.match(e.folge.at(-1),/=/);
 for(const f of e.fehler){
  const a=new Chess(f.fen);assert.equal(a.turn(),e.seite);
  if(f.vor){
   const v=new Chess(e.fen);for(const san of f.vor){assert.ok(!san.includes('='));v.move(san);}
   assert.equal(v.fen(),f.fen,id+' belegter Nebenweg zur Fehlerstellung');
  }else assert.ok(fragen.has(epd(f.fen)),id+' Fehlzug gehört zum Kern vor der Umwandlung');
  assert.ok(!/=[RBN]/.test(f.m),id+' keine themenfremde Unterverwandlungsfrage');
  assert.ok((e.ziel==='remis'?['loss']:['draw','loss']).includes(f.tb));
  a.move(f.m);for(const san of f.widerlegung)a.move(san);
  assert.equal(new URL(f.quelle.url).searchParams.get('fen'),`${epd(a.fen())} 0 1`);
  assert.match(f.quelle.sha256,/^[a-f0-9]{64}$/);
 }
 assert.equal(new Set(e.fehler.map(f=>epd(f.fen))).size,e.fehler.length);
 assert.equal(new Set(e.fehler.map(f=>f.m)).size,e.fehler.length);
});

test('KN.6 Randbauer: König bleibt auf g7/h7, Turm weicht dem weißen König aus',()=>{
 const e=liste.find(e=>e.id==='n-turm-randbauer-g7'),c=new Chess(e.fen);
 assert.equal(c.turn(),'w');assert.equal(e.seite,'b');assert.equal(e.urteil.tb,'draw');
 assert.deepEqual(e.folge.slice(0,8),['Kf1','Kh7','Ke1','Kg7','Kd1','Kh7','Kc1','Kg7']);
 for(const san of e.folge){
  const vorher=new Chess(c.fen());
  const m=c.move(san);
  if(m.color==='b'&&m.piece==='k')assert.ok(['g7','h7'].includes(m.to));
  if(m.color==='b'&&m.piece==='r'){
   assert.ok(vorher.isAttacked(m.from,'w'),'Turm reagiert auf den Königsangriff');
   assert.ok(!c.isAttacked(m.to,'w'),'Turm bleibt außerhalb der Reichweite des Königs');
  }
 }
 assert.ok(c.isThreefoldRepetition());assert.equal(e.ende,'tablebase');assert.equal(e.bisMatt,undefined);
 assert.deepEqual(e.fehler.map(f=>[f.m,f.tb]),[['Kf7','loss'],['Kg6','loss']]);
 const [f,g]=e.fehler;
 const a=new Chess(f.fen);a.move(f.m);assert.equal(f.widerlegung[0],'Rh8');
 for(const san of f.widerlegung)a.move(san);
 assert.equal(a.board().flat().filter(p=>p?.color==='b'&&p.type==='r').length,0);
 const b=new Chess(g.fen);b.move(g.m);
 for(const san of g.widerlegung)b.move(san);
 assert.equal(b.get('a8')?.type,'q');assert.equal(b.get('a8')?.color,'w');
});

test('KN.6 Matt statt Patt: Dame gibt Schach statt den letzten Fluchtweg zu sperren',()=>{
 const e=liste.find(e=>e.id==='n-matt-statt-patt');
 assert.deepEqual(e.plan,['Qd8#']);
 assert.deepEqual(e.folge,['Qd8#']);
 const matt=new Chess(e.fen);matt.move(e.folge[0]);
 assert.ok(matt.isCheckmate());
 assert.equal(e.bisMatt,undefined);
 const f=e.fehler.find(f=>f.m==='Qd6');assert.ok(f);
 assert.equal(f.fen,e.fen);assert.equal(f.tb,'draw');
 const patt=new Chess(f.fen);patt.move(f.m);
 assert.equal(patt.isCheck(),false);assert.ok(patt.isStalemate());
 assert.deepEqual(f.widerlegung,[]);assert.equal(f.ende,'patt');
});

test('KN.6 Letzten Turm mit Schach schlagen statt die eigene Dame verlieren',()=>{
 const e=liste.find(e=>e.id==='n-dame-schlaegt-turm');
 assert.deepEqual(e.plan,['Qxd8+']);
 const c=new Chess(e.fen),zug=c.move(e.folge[0]);
 assert.equal(zug.captured,'r');assert.ok(c.isCheck());
 assert.equal(c.board().flat().filter(p=>p?.color==='b'&&p.type==='r').length,0);
 const f=e.fehler.find(f=>f.m==='Kb1');assert.ok(f);
 assert.equal(f.fen,e.fen);assert.equal(f.tb,'loss');
 assert.deepEqual(f.widerlegung,['Rxd1+']);
 const a=new Chess(f.fen);a.move(f.m);
 assert.equal(a.move(f.widerlegung[0]).captured,'q');
 assert.equal(a.get('d1').color,'b');assert.ok(a.isCheck());
});

test('KN.6 Bauernrennen: Umwandlung mit Schach gewinnt das entscheidende Tempo',()=>{
 const e=liste.find(e=>e.id==='n-bauernrennen-schach');
 assert.deepEqual(e.plan,['d8=Q+']);assert.deepEqual(e.folge,['d8=Q+']);
 const c=new Chess(e.fen),zug=c.move(e.folge[0]);
 assert.equal(zug.promotion,'q');assert.ok(c.isCheck());
 assert.equal(c.moves().some(san=>san.startsWith('g1=')),false);
 assert.ok(e.bisMatt.length>0);
 for(const san of e.bisMatt)c.move(san);
 assert.ok(c.isCheckmate());
 const f=e.fehler.find(f=>f.m==='Ka2');assert.ok(f);
 assert.equal(f.fen,e.fen);assert.equal(f.tb,'draw');
 assert.equal(f.widerlegung[0],'g1=Q');
 const a=new Chess(f.fen);a.move(f.m);a.move(f.widerlegung[0]);
 assert.equal(a.get('g1').type,'q');assert.equal(a.get('g1').color,'b');
 assert.ok(a.moves().includes('d8=Q+'),'Die spätere Umwandlung mit Schach rettet nur remis');
});

test('KN.6 Zwei gegen einen: König aktivieren und Reservetempo bewahren',()=>{
 const e=liste.find(e=>e.id==='n-zwei-gegen-einen');
 assert.deepEqual(e.plan,['Kf2','Ke3']);
 assert.deepEqual(e.folge.slice(0,5),['Kf2','Ke5','Ke3','Kd5','f4']);
 const c=new Chess(e.fen);
 for(const san of e.folge.slice(0,5))c.move(san);
 assert.equal(c.get('g2').type,'p','Das Reservetempo bleibt erhalten');
 assert.equal(c.get('e3').type,'k','Der König steht vor dem Bauernvorstoß aktiv');
 const f=e.fehler.find(f=>f.fen===e.fen&&f.m==='f4');assert.ok(f);
 assert.equal(f.tb,'draw');assert.equal(f.widerlegung[0],'gxf4+');
 const a=new Chess(f.fen);a.move(f.m);
 assert.equal(a.move(f.widerlegung[0]).captured,'p');
 const matt=new Chess(e.fen);
 for(const san of [...e.folge,...e.bisMatt])matt.move(san);
 assert.ok(matt.isCheckmate());
});

test('KN.6 Dauerschach: jede weiße Zeit ein Schach, bis die Stellung sich wiederholt',()=>{
 const e=liste.find(e=>e.id==='n-dame-dauerschach');
 assert.equal(e.ziel,'remis');assert.equal(e.urteil.tb,'draw');
 assert.deepEqual(e.plan,['Qe6+']);
 const c=new Chess(e.fen);
 e.folge.forEach((san,i)=>{if(i%2===0)assert.ok(c.move(san).san.endsWith('+'),`${san} gibt kein Schach`);else c.move(san);});
 assert.ok(c.isThreefoldRepetition(),'Die Folge endet in der dreimaligen Wiederholung');
 const f=e.fehler.find(f=>f.fen===e.fen&&f.m==='Kf1');assert.ok(f);
 assert.equal(f.tb,'loss');assert.equal(f.widerlegung[0],'a1=Q');
 const a=new Chess(f.fen);a.move(f.m);
 assert.equal(a.move(f.widerlegung[0]).promotion,'q','Ohne Schach wandelt Schwarz um');
});

test('KN.6 Damentausch: aus dem Schach tauschen, dann geht der König vor den Bauern',()=>{
 const e=liste.find(e=>e.id==='n-damentausch-freibauer');
 assert.equal(e.ziel,'gewinn');assert.equal(e.urteil.tb,'win');
 assert.ok(new Chess(e.fen).inCheck(),'Weiß steht zu Beginn im Schach');
 assert.deepEqual(e.folge.slice(0,3),['Qxd8+','Kxd8','Kf7']);
 const c=new Chess(e.fen);for(const san of [...e.folge,...e.bisMatt])c.move(san);
 assert.ok(c.isCheckmate());
 const frueh=e.fehler.find(f=>f.m==='e7+');assert.ok(frueh);
 assert.deepEqual(frueh.vor,['Qxd8+','Kxd8']);assert.equal(frueh.tb,'draw');
 assert.equal(frueh.widerlegung[0],'Ke8','Der König stellt sich vor den Bauern');
 const sperre=e.fehler.find(f=>f.fen===e.fen&&f.m==='e7');assert.ok(sperre);
 assert.equal(sperre.tb,'loss');assert.deepEqual(sperre.widerlegung,['Qxd1']);
});

test('KN.6 Zwei verbundene Bauern: gemeinsam vor, der Turm deckt das Seitenschach',()=>{
 const e=liste.find(e=>e.id==='n-turm-bauern-viertere');
 assert.equal(e.ziel,'gewinn');assert.equal(e.urteil.tb,'win');
 assert.deepEqual(e.folge.slice(0,3),['g5','Ra4+','Rd4']);
 assert.ok(e.folge.includes('Rxc8'),'Der Spieß Rh8+ gewinnt den Turm');
 const c=new Chess(e.fen);for(const san of [...e.folge,...e.bisMatt])c.move(san);
 assert.ok(c.isCheckmate());
 const riss=e.fehler.find(f=>f.m==='g6');assert.ok(riss);
 assert.equal(riss.tb,'draw');assert.equal(riss.widerlegung[0],'Kxf6','Der König frisst den abgehängten Bauern');
 const haengt=e.fehler.find(f=>f.m==='f7');assert.ok(haengt);
 assert.equal(haengt.tb,'loss');assert.equal(haengt.widerlegung[0],'Kxe7');
 for(const f of e.fehler){const a=new Chess(e.fen);for(const san of f.vor)a.move(san);assert.equal(a.fen(),f.fen);}
});

test('KN.6 Damenspieß: erst Schach geben, dann die Dame gewinnen',()=>{
 const e=liste.find(e=>e.id==='n-dame-spiess');
 assert.deepEqual(e.plan,['Qb2+','Qxh8']);
 assert.deepEqual(e.folge.slice(0,3),['Qb2+','Kf5','Qxh8']);
 const c=new Chess(e.fen);
 for(const san of e.folge.slice(0,3))c.move(san);
 assert.equal(c.get('h8').color,'w');assert.equal(c.get('h8').type,'q');
 assert.equal(c.board().flat().filter(p=>p?.color==='b'&&p.type==='q').length,0);
 assert.equal(e.urteil.tb,'win');assert.equal(e.ende,'matt');
 assert.equal(e.folge.at(-1),'Qg1#');
 assert.equal(e.bisMatt,undefined);
 assert.equal(e.fehler.length,1);
 const f=e.fehler[0];assert.equal(f.fen,e.fen);assert.deepEqual(f.vor,[]);
 assert.equal(f.m,'g7');assert.equal(f.tb,'draw');
 assert.deepEqual(f.widerlegung,['Qxg7','Ka2','Qg2+','Ka1']);
});

test('KN.6 ferne Opposition: König aktivieren und Bauern nicht voreilig vorziehen',()=>{
 const e=liste.find(e=>e.id==='n-ferne-opposition');
 assert.deepEqual(e.plan,['Kd4','Ke5','Kxf5']);
 assert.deepEqual(e.folge.slice(0,5),['Kd4','Kd7','Ke5','Ke7','Kxf5']);
 assert.equal(e.urteil.tb,'win');
 assert.equal(e.ende,'umwandlung');
 assert.equal(e.folge.at(-1),'f8=Q');
 assert.equal(e.bisMatt.at(-1),'Qa8#');
 assert.deepEqual(e.fehler.map(f=>[f.m,f.tb]),[['f7+','draw'],['f7','draw'],['Kd2','draw']]);
 assert.equal(e.fehler[2].fen,e.fen,'Königsrückzug gibt schon am Anfang den Gewinn auf');
 assert.deepEqual(e.fehler[0].widerlegung,['Kf8','Kf5','Kxf7','Ke4']);
});

test('KN.6 vierte Reihe: Opposition halten und die Umwandlung abfangen',()=>{
 const e=liste.find(e=>e.id==='n-vierte-reihe-opposition');
 assert.equal(e.seite,'b');
 assert.equal(e.urteil.tb,'draw');
 assert.deepEqual(e.folge,['Kc6','d5+','Kb6','d6','Kc6','d7','Kc7','d8=Q+','Kxd8']);
 assert.equal(e.ende,'materialremis');
 assert.deepEqual(e.fehler.map(f=>[f.m,f.tb]),[['Ke6','loss'],['Kb7','loss'],['Kd6','loss']]);
 assert.deepEqual(e.fehler[0].widerlegung,['Kc5','Kf5','d5','Ke4']);
});

test('KN.6 Turmtausch: erst tauschen, dann der König vor den b-Bauern, verfrühtes b5 und Ausweichen widerlegt',async()=>{
 const e=liste.find(e=>e.id==='n-turm-abtausch-freibauer');
 assert.equal(e.fen,'3r4/4k3/8/2K5/1P6/8/8/3R4 w - - 0 1');
 assert.equal(e.urteil.tb,'win');assert.equal(e.urteil.dtm,31);
 assert.deepEqual(e.plan,['Rxd8','Kb6']);
 assert.deepEqual(e.folge.slice(0,5),['Rxd8','Kxd8','Kb6','Kd7','b5'],'König vor dem Bauern, erst dann zieht er');
 assert.equal(e.folge.at(-1),'b8=Q');assert.equal(e.ende,'umwandlung');
 const c=new Chess(e.fen);for(const san of [...e.folge,...e.bisMatt])c.move(san);
 assert.ok(c.isCheckmate());
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb]),[[['Rxd8','Kxd8'],'b5','draw'],[[],'Rh1','draw']]);
 assert.deepEqual(e.fehler[0].widerlegung.slice(0,1),['Kc7'],'Der schwarze König stellt sich vor den Bauern');
 assert.deepEqual(e.fehler[1].widerlegung.slice(0,1),['Rc8+'],'Der Turm schacht den König vom Bauern weg');
 // Alle übrigen Gewinnzüge stehen in der Ablage als gleichwertig (auch).
 const r=await fs.readFile(serieDatei(e),'utf8').then(JSON.parse,()=>null);if(!r)return;
 const d=new Chess(e.fen);assert.deepEqual([...r.auch[epd(d.fen())]].sort(),['Rb1','Re1+']);
 d.move('Rxd8');d.move('Kxd8');assert.deepEqual([...r.auch[epd(d.fen())]].sort(),['Kb5','Kc6','Kd6']);
});

test('KN.6 Grundreihenmatt: Matt erzwingen statt auf die siebte Reihe wechseln',()=>{
 const e=liste.find(e=>e.id==='n-turm-grundreihenmatt');
 assert.deepEqual(e.folge,['Ra8+','Rb8','Rxb8#']);
 assert.equal(e.fehler.length,1);
 assert.deepEqual(e.fehler[0].vor,[]);
 assert.equal(e.fehler[0].m,'Ra7');
 assert.equal(e.fehler[0].tb,'loss');
 assert.deepEqual(e.fehler[0].widerlegung,['h6']);
});

test('KN.6 Bauernrennen: sofort laufen, ein Königstempo verliert das Rennen',()=>{
 const e=liste.find(e=>e.id==='n-bauernrennen');
 assert.equal(e.fen,'7k/8/8/P7/7p/8/8/K7 w - - 0 1');
 assert.deepEqual(e.folge.filter((_,i)=>i%2===0),['a6','a7','a8=Q']);
 const c=new Chess(e.fen);for(const san of e.folge)c.move(san);
 assert.equal(c.get('a8').type,'q');assert.ok(c.isAttacked('h1','w'),'die Dame deckt h1');
 assert.deepEqual(e.fehler.map(f=>[f.m,f.tb]),[['Kb2','loss']]);
 assert.deepEqual(e.fehler[0].widerlegung,['h3','a6','h2','a7','h1=Q']);
});

test('KN.6 entfernter Freibauer: a-Bauer als Köder, König schlägt auf g6; Randbauer remis, g-Bauer gewinnt',()=>{
 const e=liste.find(e=>e.id==='n-fern');
 assert.equal(e.fen,'8/8/3k2p1/8/P3K1P1/8/8/8 w - - 0 1');assert.equal(e.urteil.dtm,29);
 assert.deepEqual(e.folge.slice(0,7),['a5','Kc5','Kf4','Kb5','Kg5','Kxa5','Kxg6']);
 assert.match(e.folge.at(-1),/^g8=Q/);
 assert.deepEqual(e.fehler.map(f=>[f.fen.split(' ')[0],f.m,f.tb]),[['8/8/3k4/5KP1/8/8/8/8','Kf4','draw']]);
 const [h,g]=e.vergleich;
 assert.deepEqual([h.tb,h.ende,g.tb,g.dtm,g.ende],['draw','tablebase','win',37,'umwandlung']);
 for(const v of e.vergleich){
  const c=new Chess(v.fen);for(const san of v.folge)c.move(san);
  assert.equal(new URL(v.schluss.url).searchParams.get('fen'),`${epd(c.fen())} 0 1`);
  assert.equal(new URL(v.quelle.url).searchParams.get('fen'),v.fen);
  if(v.tb==='draw')assert.equal(c.get('h8')?.color,'b','der König erreicht die Ecke');
  else assert.match(v.folge.at(-1),/^g8=Q/);
 }
});

test('KN.6 aktive Könige: Eindringen hält den Gewinn, Rückzug oder vorschnelles Schach nur remis',()=>{
 const bauern=liste.find(e=>e.id==='n-koenigsdurchbruch');
 assert.equal(bauern.folge[0],'Kd4');
 assert.deepEqual(bauern.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Kd2','draw']]);
 const turm=liste.find(e=>e.id==='n-turm-aktiver-koenig');
 assert.equal(turm.folge[0],'Kf6');
 const c=new Chess(turm.fen);c.move(turm.folge[0]);
 assert.equal(c.get('f6')?.type,'k');
 assert.deepEqual(turm.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Ra8+','draw']]);
});

test('KN.6 Turmmotive: Abschneiden, Bauernschach beantworten und Spieß gewinnen',()=>{
 const abschneiden=liste.find(e=>e.id==='n-turm-abschneiden');
 assert.equal(abschneiden.folge[0],'Rd1');
 const a=new Chess(abschneiden.fen);a.move('Rd1');
 assert.ok(a.isAttacked('d7','w'),'der Turm sperrt die d-Linie');
 assert.deepEqual(abschneiden.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'e6','draw']]);
 const siebte=liste.find(e=>e.id==='n-turm-siebte-reihe');
 const s=new Chess(siebte.fen);assert.ok(s.isCheck());
 assert.equal(siebte.folge[0],'Kxg6');s.move(siebte.folge[0]);
 assert.ok(!s.isAttacked('g6','b'),'der König steht nach dem Schlagen sicher');
 assert.equal(s.get('b7')?.type,'r');
 assert.ok(s.isAttacked('f7','w'),'der Turm sperrt die siebte Reihe');
 assert.deepEqual(siebte.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Ke5','draw']]);
 const spiess=liste.find(e=>e.id==='n-turm-spiess');
 assert.equal(spiess.folge[0],'Rh1+');assert.equal(spiess.folge[2],'Rxh8');
 const p=new Chess(spiess.fen);for(const san of spiess.folge.slice(0,3))p.move(san);
 assert.equal(p.board().flat().filter(x=>x?.color==='b'&&x.type==='r').length,0);
 assert.deepEqual(spiess.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Re5+','draw']]);
});

test('KN.6 gedeckter Freibauer, Läuferspieß und Turm gegen Bauer',()=>{
 const gedeckt=liste.find(e=>e.id==='n-gedeckter-freibauer');
 assert.equal(gedeckt.fen,'8/8/3k4/3Pp3/4P2p/3K4/8/8 w - - 0 1');
 const g=new Chess(gedeckt.fen);assert.ok(!g.isCheck());assert.ok(g.isAttacked('d5','w'),'e4 deckt den Freibauern');
 const h=gedeckt.folge.indexOf('Kxh2');assert.ok(h>0,'der König holt den h-Bauern');
 assert.deepEqual(gedeckt.folge.slice(0,3),['Ke3','Ke7','Kf3']);
 assert.deepEqual(gedeckt.plan,gedeckt.folge.filter((_,i)=>i%2===0).slice(0,4),'Plan wie die gespielte Folge');
 for(const san of gedeckt.folge.slice(0,h+1))g.move(san);
 assert.equal(g.get('d5')?.type,'p','der gedeckte Bauer steht noch');
 assert.deepEqual(gedeckt.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Kc4','loss']]);
 const laeufer=liste.find(e=>e.id==='n-laeuferspiess-turm');
 assert.equal(laeufer.folge[0],'Bb2+');assert.equal(laeufer.folge[2],'Bxh8');
 const l=new Chess(laeufer.fen);for(const san of laeufer.folge.slice(0,3))l.move(san);
 assert.equal(l.board().flat().filter(x=>x?.color==='b'&&x.type==='r').length,0);
 // Die Umwandlung ist selbst Matt: kein leerer bisMatt-Rest.
 assert.equal(laeufer.ende,'matt');assert.equal(laeufer.bisMatt,undefined);assert.match(laeufer.folge.at(-1),/=Q#$/);
 assert.deepEqual(laeufer.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Kf4','draw']]);
 const tb=liste.find(e=>e.id==='n-turm-bauer');
 assert.equal(tb.folge[0],'Rf5');
 const t=new Chess(tb.fen);t.move('Rf5');
 for(const f of ['b5','c5','d5','e5'])assert.ok(t.isAttacked(f,'w'),'der Turm sperrt die fünfte Reihe: '+f);
 assert.deepEqual(tb.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Rb1','draw']]);
});

test('KN.6 Remis-Kurse: Lehrbuchversuche des Angreifers enden in Wiederholung oder Patt',()=>{
 const soll={
  'n-philidor':['Ra6 e6 Ra1 Kd6 Rd1+ Ke5 Re1+','tablebase',['Rh3','Ra8','Kf8']],
  'n-vancura':['Kh7 Kc5 Rf5+ Kb6 Rf6+ Kb7 Rf7+ Kb8 Rf8+','tablebase',['Kf7','Rf1','Kg7']],
  'n-kurze-seite':['Kf8 Ra8+ Kg7 Ke7 Rb7+ Kd6 Rb6+','tablebase',['Kd8','Re1']],
  'n-falscher-laeufer':['Ke7 h5 Kf7 h6 Kg8 Kg5 Kh8 Kg6 Kg8 h7+ Kh8 Kh6','patt',['Kf6','Kf7']],
  'n-ungleiche-laeufer':['Bf3 d3 Bg4 d2 Bd1 Kd4 Bc2 Ke3','tablebase',['Ka4','Bd5']],
  'n-randbauer':['Kc2 Ka1 Kc1 a2 Kc2','patt',['Kd2']]};
 for(const [id,[anfang,ende,fehler]] of Object.entries(soll)){
  const e=liste.find(e=>e.id===id),c=new Chess(e.fen);
  assert.deepEqual(e.folge.slice(0,anfang.split(' ').length),anfang.split(' '),id);
  assert.equal(e.ende,ende,id);assert.deepEqual(e.fehler.map(f=>f.m),fehler,id);
  assert.ok(e.fehler.every(f=>f.tb==='loss'),id);
  for(const san of e.folge)c.move(san);
  assert.ok(ende==='patt'?c.isStalemate():c.isThreefoldRepetition(),id);
 } // Der Läufer hält d1, der König bleibt vor dem b-Bauern: Schwarz kommt nicht weiter.
 const ul=liste.find(e=>e.id==='n-ungleiche-laeufer'),u=new Chess(ul.fen);
 for(const san of ul.folge){u.move(san);assert.equal(u.get('b3')?.type,'k',san);}
 assert.equal(u.get('d2')?.type,'p');assert.ok(u.get('d1')?.color==='w'||u.isAttacked('d1','w'),'d1 bleibt blockiert oder bewacht');
 assert.deepEqual(ul.fehler.map(f=>[f.vor,f.widerlegung]),[[[],['Kc4']],[['Bf3','d3'],['Kxd5']]]);
 // Der König bleibt auf der c-Linie, bis nur noch das Patt bleibt.
 const rb=liste.find(e=>e.id==='n-randbauer');
 assert.ok(rb.folge.filter((_,i)=>i%2===0).every(san=>/^Kc[12]$/.test(san)));
});

test('KN.6 Dame gegen Bauer: König erst nach Blockade vor dem Bauern heranführen',()=>{
 const e=liste.find(e=>e.id==='n-dame-bauer'),c=new Chess(e.fen);
 assert.deepEqual(e.folge.slice(0,7),['Qe4+','Kf1','Qd3+','Ke1','Qe3+','Kd1','Kd4']);
 for(const san of e.folge.slice(0,6))c.move(san);
 assert.equal(c.get('d1')?.type,'k');assert.equal(c.get('d1')?.color,'b');
 assert.equal(c.get('d2')?.type,'p');assert.ok(c.isAttacked('d2','b'),'der König deckt den Bauern');
 c.move('Kd4');assert.ok(!c.moves().some(m=>/^d1=/.test(m)),'der König blockiert den eigenen Bauern');
 assert.deepEqual(e.fehler.map(f=>[f.vor.length,f.m,f.tb]),[[0,'Kc4','draw'],[2,'Kd4','draw'],[4,'Ke4','draw']]);
 for(const f of e.fehler){
  const a=new Chess(e.fen);for(const san of f.vor)a.move(san);
  assert.equal(a.fen(),f.fen);a.move(f.m);a.move(f.widerlegung[0]);
  assert.equal(a.get('d1')?.type,'q','vorzeitiger Königszug erlaubt die Umwandlung');
 }
 const f=e.fehler.at(-1),a=new Chess(f.fen);a.move(f.m);for(const san of f.widerlegung)a.move(san);
 assert.ok(a.isInsufficientMaterial(),'der Damentausch lässt nur Könige übrig');
 for(const san of e.folge.slice(7))c.move(san);
 assert.ok(c.isCheckmate());assert.equal(e.ende,'matt');assert.equal(e.bisMatt,undefined);
});

test('KN.6 Läuferdiagonale: Umwandlungsfeld aus der Ferne bewachen',()=>{
 const e=liste.find(e=>e.id==='n-laeufer-diagonale'),c=new Chess(e.fen);
 assert.equal(e.ziel,'remis');assert.equal(e.urteil.tb,'draw');
 assert.deepEqual(e.folge,['Ba3','e2','Bb4','e1=Q+','Bxe1']);
 for(const san of e.folge.slice(0,3))c.move(san);
 assert.equal(c.get('b4')?.type,'b');assert.ok(c.isAttacked('e1','w'));
 assert.equal(c.get('a1')?.type,'k','der König bleibt weit vom Bauern entfernt');
 c.move('e1=Q+');assert.ok(c.isCheck());c.move('Bxe1');
 assert.ok(c.isInsufficientMaterial());assert.equal(e.ende,'materialremis');
 assert.equal(e.bisMatt,undefined);
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb]),[[['Ba3','e2'],'Ka2','loss']]);
 const f=e.fehler[0],a=new Chess(e.fen);for(const san of f.vor)a.move(san);
 assert.equal(a.fen(),f.fen);a.move(f.m);a.move(f.widerlegung[0]);
 assert.equal(a.get('e1')?.type,'q');assert.ok(!a.isAttacked('e1','w'));
 for(const san of f.widerlegung.slice(1))a.move(san);
 assert.equal(a.board().flat().filter(p=>p?.color==='w'&&p.type==='b').length,0);
});

test('KN.6 Springerbauer: König heranführen und die Umwandlung mit der Dame abfangen',()=>{
 const e=liste.find(e=>e.id==='n-dame-springerbauer'),c=new Chess(e.fen);
 assert.equal(e.urteil.tb,'win');
 assert.deepEqual(e.folge,['Ke4','Ka1','Qe5','Ka2','Qd5+','Ka3','Qb5','b1=Q+']);
 for(const san of e.folge.slice(0,7))c.move(san);
 assert.equal(c.get('b5')?.type,'q');assert.ok(c.isAttacked('b2','w'));
 c.move('b1=Q+');assert.ok(c.isCheck());assert.ok(c.isAttacked('b1','w'));
 assert.equal(e.bisMatt[0],'Qxb1');c.move(e.bisMatt[0]);
 assert.equal(c.board().flat().filter(p=>p?.color==='b'&&p.type==='q').length,0);
 for(const san of e.bisMatt.slice(1))c.move(san);assert.ok(c.isCheckmate());
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Kd4','draw'],[['Ke4','Ka1'],'Kd3','draw']]);
 const f=e.fehler[1],a=new Chess(e.fen);for(const san of f.vor)a.move(san);
 a.move(f.m);a.move(f.widerlegung[0]);assert.ok(a.isCheck());
 assert.equal(a.get('b1')?.type,'q');assert.ok(!a.isAttacked('b1','w'));
});

test('KN.6 Dreiecksmanöver: gleiche Stellung mit umgekehrtem Zugrecht',()=>{
 const e=liste.find(e=>e.id==='n-dreieck'),c=new Chess(e.fen);
 assert.equal(e.urteil.tb,'win');assert.ok(e.muster.includes('m-zugzwang'));
 assert.deepEqual(e.folge.slice(0,5),['Kd4','Kc6','Kc4','Kd7','Kd5']);
 for(const san of e.folge.slice(0,5))c.move(san);
 assert.equal(c.fen().split(' ')[0],e.fen.split(' ')[0],'alle Steine wieder auf denselben Feldern');
 assert.equal(c.turn(),'b','Schwarz muss jetzt die Deckung aufgeben');
 assert.equal(e.folge[5],'Ke7');assert.equal(e.folge[6],'c6');
 for(const san of e.folge.slice(5))c.move(san);
 assert.equal(c.get('b8')?.type,'q');assert.equal(e.ende,'umwandlung');
 for(const san of e.bisMatt)c.move(san);assert.ok(c.isCheckmate());
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'c6+','draw'],[['Kd4','Kc6'],'Kc3','draw']]);
 assert.deepEqual(e.fehler[0].widerlegung,['Kc8']);
 const f=e.fehler[1],a=new Chess(f.fen);a.move(f.m);a.move(f.widerlegung[0]);
 assert.equal(a.get('c5')?.color,'b','der Rückzug lässt den c-Bauern ungeschützt');
 for(const san of f.widerlegung.slice(1))a.move(san);
 assert.equal(a.board().flat().filter(p=>p?.color==='w'&&p.type==='p').length,0);
});

test('KN.6 Randbauernspieß: Turm hinter den König stellen und nach der Umwandlung zurückschlagen',()=>{
 const e=liste.find(e=>e.id==='n-turm-spiess-randbauer'),c=new Chess(e.fen);
 assert.equal(e.urteil.tb,'win');assert.equal(e.urteil.dtm,41);
 assert.equal(e.folge[0],'Rh8');c.move(e.folge[0]);
 // Nimmt Schwarz statt der zähesten Schachserie den Bauern, erzwingt der Spieß den Turmgewinn.
 const a=new Chess(c.fen());a.move('Rxa7');a.move('Rh7+');
 assert.ok(a.isCheck());assert.ok(!a.isAttacked('a7','w'),'noch verdeckt der König den Turm');
 assert.ok(a.moves({verbose:true}).every(m=>m.piece==='k'),'nur der König kann das Schach abwehren');
 for(const san of a.moves()){
  const b=new Chess(a.fen());b.move(san);assert.ok(b.isAttacked('a7','w'));b.move('Rxa7');
  assert.equal(b.board().flat().filter(p=>p?.color==='b'&&p.type==='r').length,0);
 }
 assert.deepEqual(e.folge.slice(1,4),['Ra1+','Kf2','Ra2+']);
 for(const san of e.folge.slice(1))c.move(san);
 assert.equal(c.get('a8')?.type,'q');assert.equal(e.ende,'umwandlung');
 assert.deepEqual(e.bisMatt.slice(0,2),['Rxa8','Rxa8']);
 for(const san of e.bisMatt.slice(0,2))c.move(san);
 assert.equal(c.get('a8')?.color,'w');assert.equal(c.get('a8')?.type,'r');
 assert.equal(c.board().flat().filter(p=>p?.color==='b'&&p.type!=='k').length,0);
 for(const san of e.bisMatt.slice(2))c.move(san);assert.ok(c.isCheckmate());
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Kf1','draw']]);
 const f=e.fehler[0],b=new Chess(f.fen);b.move(f.m);b.move(f.widerlegung[0]);
 assert.ok(b.isCheck());assert.equal(b.get('a8')?.type,'r','der Turm blockiert weiterhin den Bauern');
});

test('KN.6 Umwandlung mit Schach: sofort umwandeln, sonst schlägt der König g7',()=>{
 const e=liste.find(e=>e.id==='n-turm-umwandlung-schach'),c=new Chess(e.fen);
 assert.equal(e.urteil.tb,'win');assert.equal(e.urteil.dtm,17);
 assert.ok(c.isAttacked('g7','b'),'der schwarze König greift den Bauern an');
 assert.deepEqual(e.folge,['g8=Q+']);assert.equal(e.ende,'umwandlung');
 c.move(e.folge[0]);assert.ok(c.isCheck());
 // Die Dame entsteht mit Schach: Schwarz hat keine Zeit, sie zu schlagen oder g7 zu nehmen.
 assert.ok(!c.isAttacked('g8','b'));
 for(const san of e.bisMatt)c.move(san);assert.ok(c.isCheckmate());
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Rb8','draw']]);
 const f=e.fehler[0],b=new Chess(f.fen);b.move(f.m);
 assert.equal(f.widerlegung[0],'Kxg7');b.move(f.widerlegung[0]);
 assert.equal(b.board().flat().filter(p=>p?.type==='p').length,0,'Turm gegen Turm bleibt übrig');
});

test('KN.6 Turm gegen verbundene Bauern: erst der König, jeder Turmzug verliert',()=>{
 const e=liste.find(e=>e.id==='n-turm-verbundene-bauern'),c=new Chess(e.fen);
 assert.equal(e.urteil.tb,'win');assert.equal(e.urteil.dtm,39);
 assert.equal(e.folge[0],'Kb2');assert.equal(e.ende,'umwandlung');
 // Die Folge endet mit der schwarzen Umwandlung; der Turm schlägt die neue Dame sofort.
 for(const san of e.folge)c.move(san);assert.equal(c.get('d1')?.type,'q');assert.equal(c.get('d1')?.color,'b');
 assert.equal(e.bisMatt[0],'Rxd1');
 for(const san of e.bisMatt)c.move(san);assert.ok(c.isCheckmate());
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Rh3','loss']]);
 const f=e.fehler[0],b=new Chess(f.fen);b.move(f.m);
 assert.equal(f.widerlegung[0],'d2');b.move(f.widerlegung[0]);
 assert.ok(!b.isAttacked('d1','w'),'weder König noch Turm halten d1');
});

test('KN.6 Turm gegen Bauer: der Bauer fällt mit Schach, dann Turmmatt',()=>{
 const e=liste.find(e=>e.id==='n-turm-bauer-mit-schach'),c=new Chess(e.fen);
 assert.equal(e.urteil.tb,'win');assert.equal(e.urteil.dtm,25);
 assert.equal(e.folge[0],'Rxc7+');assert.equal(e.ende,'matt');assert.equal(e.bisMatt,undefined);
 c.move(e.folge[0]);assert.ok(c.isCheck(),'der Bauer fällt mit Schach');
 assert.equal(c.board().flat().filter(p=>p?.type==='p').length,0);
 for(const san of e.folge.slice(1))c.move(san);assert.ok(c.isCheckmate());
 // Im Turmmatt kostet jeder Königszug, der den Turm allein lässt, den Gewinn.
 assert.ok(e.fehler.length>=1&&e.fehler.length<=3);
 for(const f of e.fehler){
  const b=new Chess(f.fen);assert.equal(f.tb,'draw');b.move(f.m);
  assert.match(f.widerlegung[0],/^Kx/);b.move(f.widerlegung[0]);assert.ok(b.isInsufficientMaterial());
 }
});

test('KN.6 Opposition nach f6+: tauschen, dann nimmt nur Kf5 die Opposition',()=>{
 const e=liste.find(e=>e.id==='n-opposition-bauernopfer'),c=new Chess(e.fen);
 assert.ok(c.isCheck(),'Weiß steht im Schach durch f6');
 assert.equal(e.urteil.tb,'win');assert.equal(e.urteil.dtm,25);
 assert.deepEqual(e.folge.slice(0,3),['gxf6+','Kf7','Kf5']);assert.equal(e.ende,'umwandlung');
 for(const san of e.folge)c.move(san);assert.equal(c.history({verbose:true}).at(-1).promotion,'q');
 for(const san of e.bisMatt)c.move(san);assert.ok(c.isCheckmate());
 // Beide Fehler geben die Opposition ab: f5 statt Kf5, fxg5 statt Kxg5.
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb]),[[['gxf6+','Kf7'],'f5','draw'],[['Kf5','fxg5'],'fxg5','draw']]);
 for(const f of e.fehler){
  const a=new Chess(e.fen);for(const san of f.vor)a.move(san);assert.equal(a.fen(),f.fen);
  a.move(f.m);assert.equal(a.moves({verbose:true}).some(m=>m.san===f.widerlegung[0]),true);
 }
 assert.equal(e.fehler[1].widerlegung[0],'Kf7','nach fxg5 hat Schwarz die Opposition');
});

test('KN.6 Passiv gegen den Läuferbauern: nach f6 verliert jeder schwarze Zug',()=>{
 const e=liste.find(e=>e.id==='n-passiv-laeuferbauer'),c=new Chess(e.fen);
 assert.equal(e.urteil.tb,'win');assert.equal(e.urteil.dtm,29);
 assert.equal(e.folge[0],'f6');assert.equal(e.ende,'umwandlung');
 for(const san of e.folge)c.move(san);assert.equal(c.history({verbose:true}).at(-1).promotion,'q');
 for(const san of e.bisMatt)c.move(san);assert.ok(c.isCheckmate());
 // Kf6 verstellt dem Bauern f6; f7+ zu früh lässt den König nach f8 vor den Bauern.
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Kf6','draw'],[['f6','Rd8'],'f7+','draw']]);
 for(const f of e.fehler){
  const a=new Chess(e.fen);for(const san of f.vor)a.move(san);assert.equal(a.fen(),f.fen);
  a.move(f.m);assert.equal(a.moves({verbose:true}).some(m=>m.san===f.widerlegung[0]),true);
 }
 assert.equal(e.fehler[1].widerlegung[0],'Kf8','der König stellt sich vor den Bauern');
});

test('KN.6 Philidor von hinten: Rückenschach und Blockade retten das Remis',()=>{
 const e=liste.find(e=>e.id==='n-philidor-von-hinten'),c=new Chess(e.fen);
 assert.equal(e.seite,'b');assert.equal(e.urteil.tb,'draw');
 assert.deepEqual(e.folge.slice(0,7),['Rf1+','Ke5','Kd8','e7+','Kd7','e8=Q+','Kxe8']);
 for(const san of e.folge.slice(0,7))c.move(san);
 assert.equal(c.board().flat().filter(Boolean).length,4,'nach der Blockade nur Könige und Türme');
 assert.equal(c.get('e8').type,'k');assert.equal(c.get('e8').color,'b');
 for(const san of e.folge.slice(7))c.move(san);
 assert.ok(c.isThreefoldRepetition());assert.equal(e.ende,'tablebase');
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb]),[[[],'Kd8','loss'],[['Rf1+','Ke5','Kd8','e7+'],'Kc7','loss']]);
 assert.equal(e.fehler[0].widerlegung[0],'Rh8+','ohne Rückenschach vertreibt der Turm den König');
 assert.equal(e.fehler[1].widerlegung[0],'e8=Q+','der König muss das Umwandlungsfeld kontrollieren');
});

test('KN.6 Ablage nach Inhalt: Name aus Kennung und sha256 des Eintrags',()=>{
 const e={id:'n-x',fen:'8/8/8/8/8/8/8/K6k w - - 0 1'};
 assert.match(serieName(e),/^n-x\.[0-9a-f]{8}\.json$/);
 assert.equal(serieName(JSON.parse(JSON.stringify(e,null,2))),serieName(e));
 assert.notEqual(serieName({...e,fen:'8/8/8/8/8/8/8/K5k1 w - - 0 1'}),serieName(e));
 assert.equal(path.dirname(serieDatei(e)),path.join(TB_ABLAGE,'serie'));
});

const fehlend=[];
for(const id of SERIE)await fs.access(serieDatei(liste.find(e=>e.id===id))).catch(()=>fehlend.push(id));
for(const id of SERIE)test(`KN.6 ${id}: alle Züge, Alternativen und Fehler gegen externe Belege`,async t=>{
 const e=liste.find(e=>e.id===id),datei=serieDatei(e);
 if(fehlend.includes(id))return t.skip(`externe Ablage fehlt: ${datei} (${fehlend.length} von ${SERIE.length} übersprungen)`);
 const r=JSON.parse(await fs.readFile(datei,'utf8'));assert.deepEqual(r.eintrag,e);
 const lade=fen=>{
  const s=r.stellungen[epd(fen)];assert.ok(s,'fehlender Beleg: '+fen);
  assert.equal(new URL(s.quelle.url).searchParams.get('fen'),s.fen);
  const d={category:s.tb,dtm:s.dtm,dtz:s.dtz,moves:s.zuege.map(m=>({...m,category:m.tb}))};
  validiere(fen,d);return d;
 };
 const c=new Chess(e.fen),linie=[...e.folge,...e.bisMatt??[]];
 for(const san of linie){
  const d=lade(c.fen());assert.equal(wert(d.category)*(c.turn()===e.seite?1:-1)||0,e.ziel==='gewinn'?1:0);
  if(c.turn()===e.seite){
   const z=beste(d).map(m=>m.san);assert.ok(z.includes(san));
   assert.deepEqual(r.auch[epd(c.fen())],z.filter(m=>m!==san));
   for(const m of r.auch[epd(c.fen())]){
    const a=new Chess(c.fen());a.move(m);const ad=lade(a.fen());
    if(ad.moves.length)assert.deepEqual(r.baum[epd(a.fen())],gegenwehr(ad).map(m=>m.san));
   }
  }else{assert.deepEqual(r.baum[epd(c.fen())],gegenwehr(d).map(m=>m.san));assert.ok(r.baum[epd(c.fen())].includes(san));}
  c.move(san);
 }
 assert.equal(wert(lade(c.fen()).category),e.ziel==='remis'?0:-1);
 for(const f of e.fehler){
  if(f.vor){
   const v=new Chess(e.fen);
   for(const san of f.vor){assert.ok(beste(lade(v.fen())).some(m=>m.san===san));v.move(san);}
  }
  const a=new Chess(f.fen),d=lade(a.fen());
  assert.ok(-wert(d.moves.find(m=>m.san===f.m).category)<wert(d.category));a.move(f.m);
  for(const san of f.widerlegung){
   const ad=lade(a.fen());
   assert.ok((a.turn()===e.seite?beste(ad):gegenwehr(ad)).some(m=>m.san===san));a.move(san);
  }
  assert.equal(wert(lade(a.fen()).category)*(a.turn()===e.seite?1:-1)||0,f.tb==='loss'?-1:0);
 }
});

// Immer prüfbar ohne Netz und ohne externe Ablage: Form, Legalität, Enden, Größe.
for(const id of PILOTEN)test(`KN.3 ${id}: Folge, Baum und Fehler legal und vollständig`,()=>{
 const e=liste.find(e=>e.id===id);assert.equal(e.pruefung,'tablebase');
 assert.equal(e.urteil.tb,e.ziel==='gewinn'?'win':'draw');
 assert.ok([1400,1600,1800,2000,2200,2500].includes(e.stufe));assert.ok(Array.isArray(e.muster));
 const q=e.urteil.quelle;assert.equal(q.art,'tablebase');
 assert.equal(new URL(q.url).origin,'https://tablebase.lichess.ovh');
 assert.equal(epd(new URL(q.url).searchParams.get('fen')),epd(new Chess(e.fen).fen()));
 assert.match(q.sha256,/^[a-f0-9]{64}$/);assert.ok(Number.isFinite(Date.parse(q.stand)));
 const linien=[['folge',e.folge,!e.zaeh]];if(e.zaeh)linien.push(['zaeh',e.zaeh,true]);
 for(const [name,folge,zaeh] of linien){
  const c=new Chess(e.fen);
  for(const [i,san] of folge.entries()){
   const key=epd(c.fen());
   if(c.turn()===e.seite){
    const auch=e.auch[key];assert.ok(Array.isArray(auch),`${name}: auch fehlt`);assert.ok(!auch.includes(san));
    for(const m of auch){
     const a=new Chess(c.fen());a.move(m);
     if(a.moves().length){assert.ok(e.baum[epd(a.fen())]?.length,`Baum nach ${m}`);for(const b of e.baum[epd(a.fen())])new Chess(a.fen()).move(b);}
    }
   }else{
    const b=e.baum[key];assert.ok(b?.length,`${name}: Baum fehlt`);for(const m of b)new Chess(c.fen()).move(m);
    // Die zäheste Linie folgt dem Baum; die Lehrfolge darf die Lehrbuchverteidigung zeigen.
    if(zaeh)assert.ok(b.includes(san),`${name}: ${san} nicht im Baum`);
   }
   c.move(san);assert.ok(+c.fen().split(' ')[4]<100,'50-Züge-Regel');
   assert.ok(!c.isGameOver()||i===folge.length-1,'verfrühtes Ende');
  }
  if(name==='zaeh'||e.ende==='matt'&&name==='folge')assert.ok(e.ende!=='matt'||c.isCheckmate());
  if(e.ende==='umwandlung')assert.match(folge.at(-1),/=/);
 }
 // Gewinnendspiele laufen nach der Umwandlung in der Ablage bis zum Matt weiter.
 if(e.ziel==='gewinn'&&e.ende!=='matt'){
  const c=new Chess(e.fen);for(const san of [...e.folge,...e.bisMatt])c.move(san);
  assert.ok(c.isCheckmate(),`${id}: bisMatt endet nicht matt`);assert.ok(e.folge.length+e.bisMatt.length<=240);
 }else assert.equal(e.bisMatt,undefined);
 assert.ok(e.fehler.length>=2&&e.fehler.length<=3,'zwei bis drei Fehler');
 for(const f of e.fehler){
  const a=new Chess(f.fen);assert.equal(a.turn(),e.seite);assert.ok(['loss','draw'].includes(f.tb));
  a.move(f.m);for(const san of f.widerlegung)a.move(san);
  if(f.ende==='patt'){assert.ok(a.isStalemate());assert.equal(f.widerlegung.length,0);}
  else{assert.ok(f.widerlegung.length);assert.ok(['tablebase','materialremis'].includes(f.ende));}
 }
 assert.equal(e.stellungen,undefined,'volle Tabellen gehören nicht ins Repo');
 assert.ok(JSON.stringify(e).length<=20480,`${id}: ${JSON.stringify(e).length} Bytes`);
});

test('KN.3 Größe: kein Eintrag über 20 KB, keine Tablebase-Tabellen im Repo',()=>{
 for(const e of liste){assert.equal(e.stellungen,undefined,e.id);assert.ok(JSON.stringify(e).length<=20480,e.id);}
});

test('KN.3 Lehrfolge Lucena baut die Brücke, die zäheste Verteidigung steht daneben',()=>{
 const e=liste.find(e=>e.id==='n-lucena');
 assert.deepEqual(e.folge.slice(0,13),['Rd1+','Ke7','Rd4','Ra1','Kc7','Rc1+','Kb6','Rb1+','Kc6','Rc1+','Kb5','Rb1+','Rb4']);
 assert.equal(e.ende,'umwandlung');assert.ok(e.zaeh.length);assert.notDeepEqual(e.zaeh,e.folge);
 assert.deepEqual(e.fehler.map(f=>f.m),['Kc5','b8=Q']);
});

test('KN.3 verlockende Fehler: Patt beim Turmmatt, Bauer vor dem König bei den Schlüsselfeldern',()=>{
 const f=id=>liste.find(e=>e.id===id).fehler;
 assert.deepEqual(f('n-turmmatt').map(x=>[x.m,x.ende]),[['Ka6','patt'],['Rb7','patt']]);
 assert.deepEqual(f('n-schluesselfelder').map(x=>[x.m,x.tb]),[['e4','draw'],['Ke1','draw']]);
});

// Tiefe Prüfung gegen die externe Ablage (node tools/kurs-tb.mjs --pilot erzeugt sie).
for(const id of PILOTEN)test(`KN.2/3 ${id}: Urteile gegen die Tablebase-Ablage`,async t=>{
 const datei=path.join(TB_ABLAGE,id+'.json');
 let ablage;try{ablage=JSON.parse(await fs.readFile(datei,'utf8'));}catch{return t.skip('externe Tablebase-Ablage fehlt: '+datei);}
 const e=liste.find(e=>e.id===id),st=ablage.stellungen;
 const belegt=fen=>{
  const s=st[epd(fen)];assert.ok(s,'fehlender Beleg: '+fen);
  const c=new Chess(s.fen);assert.equal(epd(c.fen()),epd(fen));
  assert.equal(new URL(s.quelle.url).searchParams.get('fen'),s.fen);
  assert.deepEqual(s.zuege.map(m=>m.san).sort(),c.moves().sort());
  return s;
 };
 const daten=s=>({category:s.tb,moves:s.zuege.map(m=>({...m,category:m.tb}))});
 const start=belegt(e.fen);
 assert.equal(start.tb,e.urteil.tb);assert.equal(start.dtz,e.urteil.dtz);assert.equal(start.dtm,e.urteil.dtm);
 assert.deepEqual(start.quelle,e.urteil.quelle);
 for(const folge of [e.folge,e.zaeh].filter(Boolean)){
  const c=new Chess(e.fen);
  for(const san of folge){
   const s=belegt(c.fen());
   if(c.turn()===e.seite){
    const z=beste(daten(s)).map(m=>m.san);assert.ok(z.includes(san),san);
    assert.deepEqual(e.auch[epd(c.fen())],z.filter(m=>m!==san));
    for(const m of e.auch[epd(c.fen())]){
     const a=new Chess(c.fen());a.move(m);const kind=belegt(a.fen());
     if(a.moves().length)assert.deepEqual(e.baum[epd(a.fen())],gegenwehr(daten(kind)).map(x=>x.san));
    }
   }else assert.deepEqual(e.baum[epd(c.fen())],gegenwehr(daten(s)).map(x=>x.san));
   c.move(san);assert.equal(belegt(c.fen()).tb,s.zuege.find(m=>m.san===san).tb,'Folgeurteil konsistent');
  }
  const ende=belegt(c.fen());
  if(e.ende==='umwandlung')assert.equal(wert(ende.tb)*(c.turn()===e.seite?1:-1),1);
 }
 if(e.bisMatt){
  // Nach der Umwandlung: kürzestes Matt gegen die längste Abwehr, jede Stellung belegt.
  const c=new Chess(e.fen);for(const san of e.folge)c.move(san);
  for(const san of e.bisMatt){
   const s=belegt(c.fen()),d=daten(s);
   if(c.turn()===e.seite){const z=beste(d),dist=m=>Math.abs(m.dtm??m.dtz??0),k=Math.min(...z.map(dist));assert.equal(dist(z.find(m=>m.san===san)),k,san);}
   else assert.ok(gegenwehr(d).some(m=>m.san===san),san);
   c.move(san);
  }
  assert.ok(c.isCheckmate());belegt(c.fen());
 }
 for(const f of e.fehler){
  const a=new Chess(f.fen),d=belegt(a.fen()),z=d.zuege.find(m=>m.san===f.m);
  assert.ok(-wert(z.tb)<wert(d.tb));assert.equal(f.tb,-wert(z.tb)===-1?'loss':'draw');
  a.move(f.m);
  for(const san of f.widerlegung){if(a.turn()!==e.seite)assert.ok(gegenwehr(daten(belegt(a.fen()))).some(m=>m.san===san),san);a.move(san);}
  assert.ok(wert(belegt(a.fen()).tb)*(a.turn()===e.seite?1:-1)<=0);
 }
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
 assert.equal(e.stufe,1600);assert.ok(e.muster.includes('m-freibauer'));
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

test('KN.6 Engine-Serie weist unvollständige MultiPV und falsche Tiefe zurück',async()=>{
 const e=liste.find(e=>e.id==='n-durchbruch');
 for(const r of [[],[{depth:29,cp:900,pv:['b5b6']}],[{depth:30,cp:900,pv:['b5b6']}],
  [{depth:30,cp:900,pv:['a1a8']}]]){
  await assert.rejects(durchbruchSerie(e,async()=>r,{art:'engine'}));
 }
 await assert.rejects(durchbruchSerie({...e,id:'n-test'},()=>assert.fail('Engine-Aufruf'),{}),/nur für/);
 const legal=new Chess(e.fen).moves({verbose:true}).map(m=>({depth:30,cp:0,pv:[m.from+m.to+(m.promotion??'')]}));
 await assert.rejects(durchbruchSerie(e,async()=>legal,{art:'engine'}),/Gewinn nicht/);
});

test('KN.6 Durchbruch: beide Opfer bis Matt, voreilige Randbauern verlieren',()=>{
 const e=liste.find(e=>e.id==='n-durchbruch');
 assert.equal(e.pruefung,'engine');assert.equal(e.urteil.tb,undefined);
 assert.equal(e.engineSerie.quelle.art,'engine');assert.equal(e.engineSerie.quelle.tiefe,30);
 assert.deepEqual(e.engineSerie.varianten.map(v=>v.nach),['axb6','cxb6']);
 for(const v of [e,...e.engineSerie.varianten]){
  const c=new Chess(e.fen),linie=[...v.folge,...v.bisMatt];
  assert.equal(v.folge[0],'b6');assert.equal(v.ende,'umwandlung');assert.match(v.folge.at(-1),/=/);
  if(v.nach)assert.equal(v.folge[1],v.nach);
  for(const [i,san] of linie.entries()){
   assert.ok(!c.isGameOver(),'kein vorzeitiges Remis');c.move(san);
   assert.ok(!c.isGameOver()||i===linie.length-1);
  }
  assert.ok(c.isCheckmate());assert.equal(c.turn(),'b');
 }
 assert.deepEqual(e.fehler.map(f=>f.m),['a6','c6']);
 for(const f of e.fehler){
  assert.equal(f.tb,undefined);assert.equal(f.ergebnis,'loss');assert.equal(f.sicht,'weiss');assert.ok(f.cp<= -200);
  assert.equal(f.quelle.art,'engine');const c=new Chess(f.fen);c.move(f.m);
  assert.ok(f.widerlegung.length);for(const san of f.widerlegung)c.move(san);
  assert.equal(c.fen(),f.schluss.fen);assert.ok(f.schluss.cp<= -200);
 }
 assert.equal(e.auch,undefined);assert.equal(e.baum,undefined);
});

test('KN.6 Durchbruch: externe Engine-Zugtabellen belegen Alternativen und Gegenwehr',async t=>{
 const e=liste.find(e=>e.id==='n-durchbruch'),datei=serieDatei(e);
 let r;try{r=JSON.parse(await fs.readFile(datei));}catch(x){if(x.code!=='ENOENT')throw x;return t.skip('1 externe Engine-Ablage fehlt: '+datei);}
 assert.deepEqual(r.eintrag,e);
 const belegt=c=>{
  const s=r.stellungen[epd(c.fen())];assert.ok(s,'fehlender Engine-Beleg '+c.fen());
  assert.equal(s.tiefe,30);assert.deepEqual(s.quelle,e.engineSerie.quelle);
  for(const z of s.zuege){const a=new Chess(c.fen());for(const san of z.pv)a.move(san);assert.equal(z.m,z.pv[0]);assert.ok(Number.isFinite(z.cp));}
  return s.zuege;
 };
 for(const v of [e,...e.engineSerie.varianten]){
  const c=new Chess(e.fen);
  for(const [i,san] of [...v.folge,...v.bisMatt].entries()){
   const z=belegt(c),m=z.find(z=>z.m===san);assert.ok(m);assert.ok(m.cp>=200);
   if(c.turn()===e.seite&&i<v.folge.length){
    assert.deepEqual(z.map(z=>z.m).sort(),c.moves().sort(),'alle legalen Lernzüge geprüft');
    assert.deepEqual(r.auch[epd(c.fen())],z.filter(z=>z.cp>=200&&z.m!==san).map(z=>z.m));
    for(const a of r.auch[epd(c.fen())]){
     const kind=new Chess(c.fen());kind.move(a);const kz=belegt(kind);
     assert.deepEqual(r.baum[epd(kind.fen())],[kz[0].m]);
    }
   }else if(c.turn()!==e.seite){
    assert.deepEqual(r.baum[epd(c.fen())],[z[0].m]);
    if(!(i===1&&v.nach))assert.equal(san,z[0].m,'beste berechnete Gegenwehr');
   }
   c.move(san);
  }
 }
 for(const f of e.fehler){
  const c=new Chess(f.fen),z=belegt(c);assert.equal(z.find(z=>z.m===f.m).cp,f.cp);
  c.move(f.m);for(const san of f.widerlegung){assert.equal(belegt(c)[0].m,san);c.move(san);}
  if(!c.isGameOver())assert.equal(belegt(c)[0].cp,f.schluss.cp);
 }
});

test('KN.6 Springer gegen Randbauer: Schachtempo rettet, Königszüge erlauben die Umwandlung',()=>{
 const e=liste.find(e=>e.id==='n-springer-bauer-gabel'),c=new Chess(e.fen);
 assert.equal(e.ziel,'remis');assert.equal(e.urteil.tb,'draw');
 for(const san of e.folge){
  c.move(san);
  if(san==='Nf6+')assert.ok(c.isCheck(),'das Schach muss ein Tempo gewinnen');
 }
 assert.ok(c.isInsufficientMaterial(),'der Bauer fällt, König und Springer gewinnen nicht');
 assert.equal(e.ende,'materialremis');
 assert.equal(e.fehler.length,2);
 for(const f of e.fehler){
  const a=new Chess(e.fen);for(const san of f.vor)a.move(san);
  assert.equal(epd(a.fen()),epd(f.fen));
  assert.ok(['Nf6+','Nxh2'].some(san=>a.moves().includes(san)),
   'vor dem Fehler bleibt ein aktiver Springerzug möglich');
  a.move(f.m);let verwandelt=false;
  for(const san of f.widerlegung){const m=a.move(san);if(m.promotion==='q')verwandelt=true;}
  assert.ok(verwandelt,'die Widerlegung zeigt die Umwandlung auf dem Brett');
  assert.equal(f.tb,'loss');assert.ok(!a.isGameOver(),'kein erzwungenes Matt behaupten');
 }
});

test('KN.6 Randbauer abschneiden: König hält b7, der Bauer läuft durch',()=>{
 const e=liste.find(e=>e.id==='n-randbauer-abschneiden'),c=new Chess(e.fen);
 assert.equal(e.ziel,'gewinn');assert.equal(e.urteil.tb,'win');
 assert.deepEqual(e.folge.filter((_,i)=>i%2===0),['a6','a7','a8=Q']);
 for(const san of e.folge){c.move(san);assert.equal(c.get('b6')?.type,'k','der König bleibt auf b6');}
 assert.equal(e.ende,'umwandlung');
 for(const san of e.bisMatt)c.move(san);
 assert.ok(c.isCheckmate());
 assert.equal(e.fehler.length,1);
 const [f]=e.fehler,a=new Chess(e.fen);for(const san of f.vor)a.move(san);
 assert.equal(epd(a.fen()),epd(f.fen));
 assert.ok(a.moves().includes('a8=Q'),'statt des Fehlers wandelt der Bauer sofort um');
 a.move(f.m);assert.deepEqual(f.widerlegung,['Kb7']);a.move('Kb7');
 assert.deepEqual(a.get('b7'),{type:'k',color:'b'});
 for(const san of a.moves()){const b=new Chess(a.fen());b.move(san);
  assert.ok(b.isInsufficientMaterial()||b.moves().some(z=>/^Kx?a[78]/.test(z)),`nach ${san} holt Schwarz den Bauern`);}
 assert.equal(f.tb,'draw');assert.equal(f.ende,'tablebase');
});

test('KN.6 Seitenschach: König auf der kurzen Seite, Turm schacht aus der Ferne bis zur Wiederholung',()=>{
 const e=liste.find(e=>e.id==='n-turm-seitenschach'),c=new Chess(e.fen);
 assert.equal(e.ziel,'remis');assert.equal(e.seite,'b');assert.equal(e.urteil.tb,'draw');
 assert.equal(e.folge.join(' '),'Ra6+ Kd5 Ra5+ Kd6 Ra6+ Kd5 Ra5+ Kd6 Ra6+ Kd5');
 assert.equal(e.ende,'tablebase');assert.equal(e.bisMatt,undefined);
 for(const [i,san] of e.folge.entries()){c.move(san);
  if(i%2===0){assert.ok(c.inCheck(),`${san} gibt Schach`);assert.equal(c.get('f8')?.type,'k','der König bleibt auf f8');}}
 assert.ok(c.isThreefoldRepetition());
 assert.deepEqual(e.fehler.map(f=>[f.vor??[],f.m,f.tb]),[[[],'Ra8','loss'],
  [['Ra6+','Kf5','Ra1','Kf6'],'Ra6+','loss'],[['Ra6+','Kd5','Ra5+','Kd6'],'Ke8','loss']]);
 for(const f of e.fehler){const a=new Chess(e.fen);for(const san of f.vor)a.move(san);assert.equal(epd(a.fen()),epd(f.fen));}
 // Passiv auf der Grundreihe: Spieß Rh8+ und Rxa8.
 assert.deepEqual(e.fehler[0].widerlegung.slice(0,3),['Rh8+','Kg7','Rxa8']);
 // Steht der König auf f6, sperrt e6 das Seitenschach: Matt auf h8.
 const b=new Chess(e.fehler[1].fen);b.move('Ra6+');for(const san of e.fehler[1].widerlegung)b.move(san);
 assert.equal(e.fehler[1].widerlegung[0],'e6');assert.ok(b.isCheckmate());
 assert.equal(e.fehler[2].widerlegung[0],'Rh8+');
});

test('KN.6 Frontalschach: Turm schacht von vorn, König bleibt vor dem Bauern',()=>{
 const e=liste.find(e=>e.id==='n-turm-frontal'),c=new Chess(e.fen);
 assert.equal(e.ziel,'remis');assert.equal(e.seite,'b');assert.equal(e.urteil.tb,'draw');
 assert.equal(e.folge.join(' '),'Rd6+ Kc5 Rd8 e4 Rc8+ Kb6 Rb8+ Kc6 Rc8+ Kb6 Rb8+ Kc6 Rc8+ Kb6');
 assert.equal(e.ende,'tablebase');assert.equal(e.bisMatt,undefined);
 const reihe=f=>Number(f[1]);
 for(const [i,san] of e.folge.entries()){const zug=c.move(san);
  if(i%2===0&&i!==2){assert.ok(c.inCheck(),`${san} gibt Schach`);
   // Frontalschach: Der Turm steht auf der Linie des Königs, vor ihm in Laufrichtung des Bauern.
   const k=c.board().flat().find(x=>x?.type==='k'&&x.color==='w').square;
   assert.equal(zug.to[0],k[0],`${san} auf der Linie des Königs`);assert.ok(reihe(zug.to)>reihe(k),`${san} von vorn`);}
  assert.equal(c.get('e8')?.type,'k','der König bleibt vor dem Bauern auf e8');}
 assert.ok(c.isThreefoldRepetition());
 assert.deepEqual(e.fehler.map(f=>[f.vor??[],f.m,f.tb]),[[[],'Re7','loss'],
  [['Rd6+','Kc5','Rd8','e4','Rc8+','Kd6'],'Rd8+','loss']]);
 for(const f of e.fehler){const a=new Chess(e.fen);for(const san of f.vor)a.move(san);assert.equal(epd(a.fen()),epd(f.fen));}
 // Der Turmtausch führt ins verlorene Bauernendspiel.
 assert.deepEqual(e.fehler[0].widerlegung,['Rxe7+']);
 // Steht der König schon auf d6, ist das Frontalschach zu nah: Ke6 droht Ra8#.
 assert.deepEqual(e.fehler[1].widerlegung,['Ke6']);
});

test('KN.6 Verbundene Freibauern: der angegriffene Bauer zieht vor, dann deckt d6 den Bauern e7',async t=>{
 const e=liste.find(e=>e.id==='n-verbundene-freibauern');
 assert.equal(e.ziel,'gewinn');assert.equal(e.urteil.tb,'win');
 assert.equal(e.folge.join(' '),'e7 Kg6 d7 Kf5 d8=Q');assert.equal(e.ende,'umwandlung');
 const c=new Chess(e.fen);for(const san of [...e.folge,...e.bisMatt])c.move(san);assert.ok(c.isCheckmate());
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb,f.widerlegung,f.ende]),[
  [['Kb2','Kg6','Kc3','Kf6'],'Kd4','draw',['Kxe6'],'tablebase'],
  [['Kb2','Kg6','Kc3','Kf6','e7','Kf7'],'e8=Q+','draw',['Kxe8'],'tablebase']]);
 for(const f of e.fehler){const a=new Chess(e.fen);for(const san of f.vor)a.move(san);assert.equal(epd(a.fen()),epd(f.fen));}
 // Gedeckt durch d6: Nach einem Königszug darf Schwarz e7 nicht schlagen.
 const b=new Chess(e.fehler[1].fen);b.move('Kd4');assert.ok(!b.moves().includes('Kxe7'));
 let r;try{r=JSON.parse(await fs.readFile(serieDatei(e)));}catch(x){if(x.code!=='ENOENT')throw x;return t.skip('externe Ablage fehlt: '+serieDatei(e));}
 // Greift der König e6 an, gewinnen nur die Bauernzüge; jeder Königszug hält nur remis.
 const vorher=r.stellungen[epd(e.fehler[0].fen)].zuege;
 assert.deepEqual(vorher.filter(z=>z.tb==='loss').map(z=>z.san).sort(),['d7','e7']);
 assert.ok(vorher.filter(z=>z.san.startsWith('K')).every(z=>z.tb==='draw'));
 // Mit dem Bauern auf e7 gewinnen nur die Königszüge; Umwandeln oder d7 gibt die Deckung auf.
 const danach=r.stellungen[epd(e.fehler[1].fen)].zuege;
 assert.ok(danach.filter(z=>z.tb==='loss').every(z=>z.san.startsWith('K')));
 assert.ok(danach.filter(z=>!z.san.startsWith('K')).every(z=>z.tb==='draw'));
 // Nach Kxe6 hält jeder weiße Zug remis: d7 (Bauer weg) ist nicht erzwungen, Kc5 behält ihn.
 const c5=new Chess(e.fehler[0].fen);c5.move('Kd4');c5.move('Kxe6');
 const rest=r.stellungen[epd(c5.fen())].zuege;assert.ok(rest.every(z=>z.tb==='draw'));
 assert.ok(rest.some(z=>z.san==='Kc5'));
});

test('KN.6 Getrennte Freibauern: greift der König einen Bauern an, läuft der andere',async t=>{
 const e=liste.find(e=>e.id==='n-getrennte-freibauern');
 assert.equal(e.ziel,'gewinn');assert.equal(e.urteil.tb,'win');
 assert.equal(e.folge.join(' '),'b6 Kc6 f6 Kd6 b7 Ke6 b8=Q');assert.equal(e.ende,'umwandlung');
 const c=new Chess(e.fen);for(const san of [...e.folge,...e.bisMatt])c.move(san);assert.ok(c.isCheckmate());
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb,f.widerlegung,f.ende]),[
  [['Ka2','Kc5','Kb3','Kxb5'],'Kc3','draw',['Kc5'],'tablebase'],
  [['f6','Ke6','f7','Kxf7'],'Kb2','draw',['Ke6'],'tablebase']]);
 for(const f of e.fehler){const a=new Chess(e.fen);for(const san of f.vor)a.move(san);assert.equal(epd(a.fen()),epd(f.fen));}
 let r;try{r=JSON.parse(await fs.readFile(serieDatei(e)));}catch(x){if(x.code!=='ENOENT')throw x;return t.skip('externe Ablage fehlt: '+serieDatei(e));}
 // Solange beide Bauern stehen, gewinnt jeder weiße Zug, auch wenn der König b5 angreift.
 assert.ok(r.stellungen[epd('8/8/8/1Pk2P2/8/8/K7/8 w - - 2 2')].zuege.every(z=>z.tb==='loss'));
 // Ist ein Bauer gefallen, gewinnt nur der Lauf des anderen; jeder Königszug hält nur remis.
 for(const [f,lauf] of [[e.fehler[0],'f6'],[e.fehler[1],'b6']]){
  const z=r.stellungen[epd(f.fen)].zuege;
  assert.deepEqual(z.filter(z=>z.tb==='loss').map(z=>z.san),[lauf]);
  assert.ok(z.filter(z=>z.san.startsWith('K')).every(z=>z.tb==='draw'));
 }
});

test('KN.6 Freibauer von hinten: hat der Turm die a-Linie verlassen, muss er hinter den Bauern oder a1 halten',async t=>{
 const e=liste.find(e=>e.id==='n-turm-bauern-von-hinten');
 assert.equal(e.ziel,'gewinn');assert.equal(e.urteil.tb,'win');
 assert.equal(e.folge[0],'Rxa4');assert.equal(e.ende,'matt');assert.equal(e.bisMatt,undefined);
 const c=new Chess(e.fen);for(const san of e.folge)c.move(san);assert.ok(c.isCheckmate());
 assert.deepEqual(e.fehler.map(f=>[f.vor,f.m,f.tb,f.widerlegung,f.ende]),[
  [['Rb1','a3','Rb3','a2'],'Kf3','loss',['a1=Q'],'tablebase'],
  [['Rc1','a3','Kf3','a2'],'Rc2','loss',['a1=Q'],'tablebase']]);
 for(const f of e.fehler){const a=new Chess(e.fen);for(const san of f.vor)a.move(san);assert.equal(epd(a.fen()),epd(f.fen));}
 let r;try{r=JSON.parse(await fs.readFile(serieDatei(e)));}catch(x){if(x.code!=='ENOENT')throw x;return t.skip('externe Ablage fehlt: '+serieDatei(e));}
 // In der Ausgangsstellung gewinnt jeder weiße Zug; Rxa4 am schnellsten.
 const start=r.stellungen[epd(e.fen)].zuege;
 assert.ok(start.every(z=>z.tb==='loss'));assert.equal(start[0].san,'Rxa4');
 // Steht der Bauer auf a2, gewinnt neben Schachs nur der Turm hinter dem Bauern; der König kommt zu spät.
 const z1=r.stellungen[epd(e.fehler[0].fen)].zuege;
 assert.deepEqual(z1.filter(z=>z.tb==='loss').map(z=>z.san).sort(),['Ra3','Rb7+','Rh3+']);
 // Der Turm auf c1 deckt a1 über die Grundreihe und muss dort bleiben; jeder Turmzug auf der c-Linie
 // außer dem Schach Rc7+, auch der Seitenangriff Rc2, lässt a1=Q zu. Jeder Königszug gewinnt.
 const z2=r.stellungen[epd(e.fehler[1].fen)].zuege;
 assert.ok(['Ra1','Rf1','Rg1'].every(san=>z2.find(z=>z.san===san).tb==='loss'));
 assert.ok(z2.filter(z=>/^Rc[2-8]$/.test(z.san)).every(z=>z.tb==='win'));
 assert.ok(z2.filter(z=>z.san.startsWith('K')).every(z=>z.tb==='loss'));
});

test('KN.1 --liste: Rang nach Lerngewinn, Gleichstand nach Kennung, Pilotrang als Schranke',()=>{
 const e=(id,h)=>({id,lerngewinn:{haeufig:h,verlust:0.5,uebertragbar:1,geschaetzt:true}});
 const l=ordne([e('n-b',0.1),e('n-c',0.2),e('n-a',0.1)]);
 assert.deepEqual(l.map(x=>[x.id,x.rang,x.gewicht]),[['n-c',1,0.1],['n-a',2,0.05],['n-b',3,0.05]]);
 assert.throws(()=>ordne([e('n-lucena',0.1),e('n-neu',0.2)],{'n-lucena':1}),/Rang 2 statt 1/);
});

test('KN.2 --liste: Urteil aus Sicht der Lernseite, Abweichung bleibt offen, mehr als sieben Steine unberührt',async t=>{
 const cache=await fs.mkdtemp(path.join(os.tmpdir(),'kn-tb-liste-'));
 t.after(()=>fs.rm(cache,{recursive:true,force:true}));
 let kat='loss';
 const tb=new Tablebase({cache,sleep:async()=>{},fetcher:async url=>{
  const f=decodeURIComponent(url.split('fen=')[1]);
  return ok({category:kat,dtz:kat==='loss'?-3:0,dtm:null,moves:new Chess(f).moves().map(san=>({san,category:kat==='loss'?'win':'draw',dtz:0,dtm:null}))});
 }});
 // Schwarz am Zug verliert: Lernender Weiß gewinnt.
 const g={id:'n-x',fen:'3k4/2r5/3K4/8/8/8/8/4Q3 b - - 0 1',seite:'w',ziel:'gewinn',pruefung:'offen'};
 const r=await urteil(g,tb);
 assert.equal(r.eintrag.pruefung,'tablebase');assert.equal(r.eintrag.urteil.tb,'win');assert.equal(r.eintrag.urteil.dtz,-3);
 assert.equal(r.eintrag.urteil.dtm,null);assert.equal(r.eintrag.urteil.quelle.art,'tablebase');
 assert.equal(g.pruefung,'offen','Eingabe unverändert');
 const falsch=await urteil({...g,seite:'b',ziel:'remis'},tb);
 assert.equal(falsch.eintrag.pruefung,'offen');assert.match(falsch.abweichung,/Ziel remis, Tablebase loss/);
 kat='cursed-win';
 const fluch=await urteil({...g,id:'n-y',fen:'3k4/2r5/3K4/8/8/8/8/4Q3 w - - 0 1'},tb);
 assert.ok(fluch.abweichung,'cursed-win zählt nicht als Gewinn');
 const gross={id:'n-z',fen:'6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1',seite:'w',ziel:'gewinn',pruefung:'offen'};
 assert.equal((await urteil(gross,tb)).eintrag,gross);
});
