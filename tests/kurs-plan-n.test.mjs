import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Chess} from '../chess.js';
import {ENDSPIELE} from '../endspiele.js';

const plan=JSON.parse(fs.readFileSync(new URL('../kurse/plan/endspiele.json',import.meta.url)));
const gruppen=new Set(['grundmatts','bauernendspiele','turmendspiele','leichtfiguren','damenendspiele','umwandlungen-rettungen']);
const MUSTER=new Set(JSON.parse(fs.readFileSync(new URL('../kurse/plan/muster.json',import.meta.url))).muster.map(m=>m.id));
const STUFEN=[1400,1600,1800,2000,2200,2500];

// Bauern erlauben nur die Linienspiegelung und mit Farbtausch die
// Reihenspiegelung. Ohne Bauern sind auch Drehungen/Diagonalen äquivalent.
function stellungsgruppe(fen){
 const c=new Chess(fen),bauern=/p/i.test(fen.split(' ')[0]),bilder=[];
 for(const farbtausch of [false,true])for(const spiegel of [false,true])for(let d=0;d<(bauern?1:4);d++){
  const figuren=c.board().flat().filter(Boolean).map(p=>{
   let x=p.square.charCodeAt(0)-97,y=+p.square[1]-1;
   if(farbtausch)y=7-y;
   if(spiegel)x=7-x;
   for(let i=0;i<d;i++)[x,y]=[7-y,x];
   const farbe=farbtausch?(p.color==='w'?'b':'w'):p.color;
   return `${x}${y}${farbe}${p.type}`;
  }).sort();
  bilder.push(`${farbtausch?(c.turn()==='w'?'b':'w'):c.turn()}:${figuren.join(',')}`);
 }
 return bilder.sort()[0];
}

test('KN.1/KN.5 alle Pakete: Pflichtfelder, Stufe, Muster und Rang nach Lerngewinn',()=>{
 assert.ok(plan.length>=90&&plan.length<=200);
 assert.equal(new Set(plan.map(e=>e.id)).size,plan.length);
 for(const [i,e] of plan.entries()){
  assert.match(e.id,/^n-[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.equal(e.rang,i+1,e.id);
  assert.ok(gruppen.has(e.gruppe),e.id);
  assert.ok(e.titel.trim(),e.id);
  assert.match(e.seite,/^[wb]$/);
  assert.match(e.ziel,/^(gewinn|remis)$/);
  if(['n-turmmatt','n-schluesselfelder','n-lucena'].includes(e.id)){
   assert.equal(e.pruefung,'tablebase');assert.equal(e.urteil.tb,e.ziel==='gewinn'?'win':'draw');
  }else if(e.id==='n-durchbruch')assert.equal(e.pruefung,'engine');
  else if(e.pruefung==='tablebase'){
   // Urteil der Lernseite; DTZ/DTM tragen das Vorzeichen der Zugseite.
   assert.equal(e.urteil.tb,e.ziel==='gewinn'?'win':'draw',e.id);
   assert.equal(e.urteil.quelle.art,'tablebase',e.id);
   assert.equal(e.urteil.quelle.url,'https://tablebase.lichess.ovh/standard?fen='+encodeURIComponent(e.fen),e.id);
   assert.match(e.urteil.quelle.sha256,/^[0-9a-f]{64}$/,e.id);
   const amZug=new Chess(e.fen).turn()===e.seite?1:-1;
   assert.equal(Math.sign(e.urteil.dtz),e.ziel==='gewinn'?amZug:0,e.id+' DTZ-Vorzeichen');
   assert.ok(new Chess(e.fen).board().flat().filter(Boolean).length<=7,e.id);
  }else assert.equal(e.pruefung,'offen',e.id);
  assert.equal(e.nutzen,undefined,e.id+' alte Ordinalwerte ersetzt');
  const {haeufig,verlust,uebertragbar,geschaetzt,...sonst}=e.lerngewinn;
  assert.deepEqual(sonst,{},e.id);assert.equal(geschaetzt,true,e.id);
  for(const x of [haeufig,verlust,uebertragbar])assert.ok(Number.isFinite(x)&&x>0&&x<=1,e.id);
  assert.equal(e.gewicht,+(haeufig*verlust*uebertragbar).toFixed(6),e.id);
  if(i){const v=plan[i-1];assert.ok(v.gewicht>e.gewicht||v.gewicht===e.gewicht&&v.id<e.id,e.id+' Lerngewinn absteigend, Gleichstand nach Kennung');}
  assert.ok(STUFEN.includes(e.stufe),e.id);
  assert.ok(Array.isArray(e.muster)&&new Set(e.muster).size===e.muster.length,e.id);
  for(const m of e.muster)assert.ok(MUSTER.has(m),e.id+': '+m);
 }
 assert.deepEqual(new Set(plan.map(e=>e.gruppe)),gruppen);
 for(const id of ['n-turmmatt','n-schluesselfelder','n-lucena'])assert.ok(plan.some(e=>e.id===id),id);
});

test('KN.1 jede FEN legal, spielbar und auch unter Spiegelung einmalig',()=>{
 const gesehen=new Map();
 for(const e of plan){
  const c=new Chess(e.fen);
  assert.equal(c.fen(),e.fen,e.id+' kanonische FEN');
  assert.ok(!c.isGameOver(),e.id);
  const f=e.fen.split(' ');f[1]=c.turn()==='w'?'b':'w';f[3]='-';
  assert.ok(!new Chess(f.join(' ')).isCheck(),e.id+' nicht ziehender König im Schach');
  const key=stellungsgruppe(e.fen);
  assert.ok(!gesehen.has(key),e.id+' doppelt mit '+gesehen.get(key));
  gesehen.set(key,e.id);
 }
});

test('KN.1 vorhandene 25 Endspiele genau einmal und unverändert übernommen',()=>{
 const alt=plan.filter(e=>e.vorhanden);
 assert.equal(alt.length,ENDSPIELE.length);
 assert.equal(new Set(alt.map(e=>e.vorhanden)).size,ENDSPIELE.length);
 for(const e of ENDSPIELE){
  const p=alt.find(p=>p.vorhanden===e.id);assert.ok(p,e.id);
  // n-fern hat auf Wunsch des Integrators (30.12.) eine neue Startstellung;
  // endspiele.js (Shared File) zieht der Integrator nach.
  if(e.id!=='fern'||p.fen!=='8/8/3k2p1/8/P3K1P1/8/8/8 w - - 0 1')assert.equal(p.fen,e.fen,e.id);
  assert.equal(p.ziel,e.ziel,e.id);
 }
});

test('KN.1 neue Unterverwandlungsstellung: Dame setzt patt, Turm lässt das Spiel offen',()=>{
 const e=plan.find(e=>e.id==='n-turmunterverwandlung');assert.ok(e);
 const q=new Chess(e.fen);q.move('c8=Q');assert.ok(q.isStalemate());
 const r=new Chess(e.fen);r.move('c8=R');assert.ok(!r.isGameOver());
});

test('KN.1 zweites Paket enthält eigenständige Material- und Rettungsmotive',()=>{
 const spiele=(id,zuege)=>{
  const e=plan.find(e=>e.id===id);assert.ok(e,id);
  const c=new Chess(e.fen);
  for(const zug of zuege)c.move(zug);
  return c;
 };
 // Der Verteidiger rettet sich: Springer mit Schach gabelt König und Dame.
 const n=spiele('n-springerunterverwandlung-schach',['e1=N+','Ke2','Nxd3']);
 assert.equal(n.get('d3').type,'n');assert.ok(n.isInsufficientMaterial());
 assert.ok(spiele('n-patt-turmopfer',['Rh3+','Kxh3']).isStalemate());
 assert.ok(spiele('n-laeuferopfer-letzter-bauer',['Bxa2','Kxa2']).isInsufficientMaterial());
 for(const id of ['n-reserve-tempo','n-turm-abschneiden','n-springer-blockade','n-dame-koenigshilfe']){
  const e=plan.find(e=>e.id===id);assert.ok(e,id);
  assert.ok(!e.vorhanden,id);
  assert.ok(new Chess(e.fen).board().flat().filter(Boolean).length<=7,id);
 }
});

test('KN.1 Dokumentation führt jeden Eintrag mit seinem tatsächlichen Prüfstand',()=>{
 const doc=fs.readFileSync(new URL('../docs/meisterkurse/endspiele.md',import.meta.url),'utf8');
 for(const e of plan)assert.ok(doc.includes(`| ${e.rang} | ${e.titel} | ${e.gruppe} | ${e.seite} | ${e.ziel} | ${e.urteil?.tb??e.urteil?.ergebnis??'offen'} |`),e.id);
 assert.ok(doc.includes(`${plan.length} von geplanten 200`));assert.match(doc,/Tablebase-Abfragen[\s\S]*?\*\*\d+\*\*/);
});

test('KN.1 drittes Paket: 30 neue Stellungen mit höchstens sieben Steinen',()=>{
 const ids=[
  'turm-spiess','turm-grundreihenmatt','turm-bauer-mit-schach','turm-umwandlung-schach',
  'turm-bauern-von-hinten','turm-abtausch-freibauer','turm-randbauer-unterstuetzung','turm-zwei-getrennte',
  'springergabel-turm','laeuferspiess-turm','springer-bauer-gabel','laeufer-gleichfarbig-opfer',
  'springer-umwandlung-decken','laeufer-umwandlung-decken','springer-gegen-springer-freibauer',
  'laeufer-gegen-springer-freibauer','laeufer-zwei-verbundene','springer-letzten-bauern-schlagen',
  'dame-spiess','dame-schlaegt-turm','damentausch-freibauer','dame-verbundene-freibauern',
  'dame-umwandlung-schach','patt-damenopfer','springerunterverwandlung-gabel',
  'randbauer-siebte-blockiert','springeropfer-letzter-bauer','bauernrennen-schach',
  'bauer-schlaegt-umwandlung','opposition-bauernopfer'
 ];
 assert.equal(ids.length,30);
 for(const id of ids){
  const e=plan.find(e=>e.id===`n-${id}`);assert.ok(e,id);
  assert.equal(e.vorhanden,undefined,id);
  assert.ok(new Chess(e.fen).board().flat().filter(Boolean).length<=7,id);
 }
});

test('KN.1 drittes Paket: Matt, Umwandlung mit Schach und Tempo beim Schlagen',()=>{
 const spiele=(id,zuege)=>{
  const c=new Chess(plan.find(e=>e.id===`n-${id}`).fen);
  for(const zug of zuege)c.move(zug);
  return c;
 };
 assert.ok(spiele('turm-grundreihenmatt',['Ra8+','Rb8','Rxb8#']).isCheckmate());
 for(const [id,zuege,feld] of [
  ['turm-umwandlung-schach',['g8=Q+'],'g8'],
  ['dame-umwandlung-schach',['g8=Q+'],'g8'],
  ['bauernrennen-schach',['d8=Q+'],'d8'],
  ['bauer-schlaegt-umwandlung',['gxh8=Q+'],'h8']
 ]){
  const c=spiele(id,zuege);assert.ok(c.isCheck(),id);
  assert.equal(c.get(feld).type,'q',id);
  // Der König kann die neue Dame nicht sofort zurückschlagen.
  assert.ok(!c.moves({verbose:true}).some(m=>m.to===feld),id);
 }
 assert.ok(spiele('turm-bauer-mit-schach',['Rxc7+']).isCheck());
 assert.ok(spiele('dame-schlaegt-turm',['Qxd8+']).isCheck());
});

test('KN.1 drittes Paket: Gabeln und Spieße gewinnen das bezeichnete Material',()=>{
 for(const [id,zuege,typ] of [
  ['turm-spiess',['Rh1+','Kg6','Rxh8'],'r'],
  ['springergabel-turm',['Nf6+','Kh6','Nxg8'],'r'],
  ['laeuferspiess-turm',['Bb2+','Ke6','Bxh8'],'r'],
  ['dame-spiess',['Qb2+','Ke6','Qxh8'],'q'],
  ['springerunterverwandlung-gabel',['g8=N+','Kd6','Nxf6'],'q']
 ]){
  const c=new Chess(plan.find(e=>e.id===`n-${id}`).fen);
  const z=zuege.map(m=>c.move(m));
  assert.ok(z[0].san.endsWith('+'),id);
  assert.equal(z.at(-1).captured,typ,id);
  const ziel=z.at(-1).to;
  assert.ok(!c.moves({verbose:true}).some(m=>m.to===ziel),id+' kein sofortiges Zurückschlagen');
 }
});

test('KN.1 drittes Paket: Rettungen enden in Patt oder ohne Mattmaterial',()=>{
 for(const [id,zuege,patt] of [
  ['patt-damenopfer',['Qh3+','Kxh3'],true],
  ['springeropfer-letzter-bauer',['Nxa2','Kxa2'],false],
  ['laeufer-gleichfarbig-opfer',['Bxd6','Bxd6'],false],
  ['laeufer-zwei-verbundene',['Bxd3','exd3','Kxd3'],false],
  ['springer-letzten-bauern-schlagen',['Nxe4'],false]
 ]){
  const c=new Chess(plan.find(e=>e.id===`n-${id}`).fen);
  for(const zug of zuege)c.move(zug);
  assert.ok(patt?c.isStalemate():c.isInsufficientMaterial(),id);
 }
});

test('KN.1 drittes Paket: Umwandlungsfeld gedeckt und Abtausch ins Bauernendspiel',()=>{
 for(const id of ['springer-umwandlung-decken','laeufer-umwandlung-decken']){
  const c=new Chess(plan.find(e=>e.id===`n-${id}`).fen);
  assert.ok(c.isAttacked('d8','w'),id);
  c.move('d8=Q+');assert.ok(c.isCheck(),id);
 }
 {const c=new Chess(plan.find(e=>e.id==='n-damentausch-freibauer').fen);
  c.move('Qxd8+');c.move('Kxd8');c.move('e7+');
  assert.ok(c.isCheck());
  assert.deepEqual(c.board().flat().filter(Boolean).map(p=>p.type).sort(),['k','k','p']);
 }
 // Turmtausch ohne Schach; danach König gegen König und b-Bauer.
 {const c=new Chess(plan.find(e=>e.id==='n-turm-abtausch-freibauer').fen);
  c.move('Rxd8');assert.ok(!c.isCheck());c.move('Kxd8');
  assert.deepEqual(c.board().flat().filter(Boolean).map(p=>p.type).sort(),['k','k','p']);
  assert.ok(c.moves().includes('b5'));
 }
});

const P4=['turm-spiess-randbauer','turm-randbauer-g7','philidor-von-hinten','dame-gegen-turm','turm-gegen-springer-remis',
 'turm-randbauer-koenig-davor','turm-zwei-bauern-sechste','turm-laeufer-falsche-ecke','turm-bauer-abschneiden-reihe',
 'turm-laeuferbauer-zweite','turm-verbundene-zweite','turm-springer-gegen-turm','turm-laeufer-gegen-turm','turm-springer-gefangen',
 'dame-turm-festung','dame-randbauer-koenig-nah','dame-gegen-springer','dame-dauerschach','matt-statt-patt','zwei-springer-remis',
 'dame-turm-treppe','randbauer-abschneiden','randbauer-koenig-c8','zwei-gegen-einen','springerbauer-g7','vierte-reihe-opposition',
 'gleichfarbig-koenig-davor','ungleiche-laeufer-zwei-bauern','saavedra','rasender-turm'];

test('KN.1 viertes Paket: 30 neue Stellungen, jede vor der Aufnahme gegen die Tablebase geprüft',()=>{
 assert.equal(new Set(P4).size,30);
 for(const id of P4){
  const e=plan.find(e=>e.id===`n-${id}`);assert.ok(e,id);
  assert.equal(e.vorhanden,undefined,id);
  assert.equal(e.pruefung,'tablebase',id);
  assert.ok(e.gewicht<plan.find(p=>p.id==='n-lucena').gewicht,id+' verschiebt keinen Pilotrang');
 }
});

test('KN.1 viertes Paket: Patt, Unterverwandlung, Spieß und Dauerschach stehen wirklich auf dem Brett',()=>{
 const spiele=(id,zuege)=>{const c=new Chess(plan.find(e=>e.id===`n-${id}`).fen);const z=zuege.map(m=>c.move(m));return {c,z};};
 assert.ok(spiele('matt-statt-patt',['Qd8#']).c.isCheckmate());
 assert.ok(spiele('matt-statt-patt',['Qd6']).c.isStalemate(),'Qd6 deckt b8: Patt');
 const saavedra=['c7','Rd6+','Kb5','Rd5+','Kb4','Rd4+','Kb3','Rd3+','Kc2','Rd4'];
 assert.ok(spiele('saavedra',[...saavedra,'c8=Q','Rc4+','Qxc4']).c.isStalemate(),'Dame setzt patt');
 assert.ok(!spiele('saavedra',[...saavedra,'c8=R']).c.isGameOver(),'Turm spielt weiter');
 assert.ok(spiele('rasender-turm',['Rh3+','Kc2','Rc3+','Kxc3']).c.isStalemate());
 const {z}=spiele('turm-spiess-randbauer',['Rh8','Rxa7','Rh7+','Ke6','Rxa7']);
 assert.ok(z[2].san.endsWith('+'));assert.equal(z.at(-1).captured,'r');
 const d=spiele('dame-dauerschach',['Qe8+','Kh7','Qh5+','Kg8','Qe8+']);
 assert.ok(d.z.every((m,i)=>i%2||m.san.endsWith('+')));assert.deepEqual(d.c.moves(),['Kh7']);
});
