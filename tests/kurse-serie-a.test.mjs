// KA.5: Serie Endspiele, Paket A. Jeder vorhandene Kurs der Liste wird gegen KN.6 geprüft (kurse/plan/endspiele.json und die Ablage
// TB_ABLAGE/serie/<id>.json): Lehrweg = folge, Bis zum Matt = bisMatt, Übung = baum, Fragen und Werte gegen die Tablebase, Sprache ohne Zugschrift.
// Fehlt die Ablage auf der Gate-Maschine, laufen die Tablebase-Tests nicht (wie tests/kurse-pilot.test.mjs).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';import {ENDSPIELE} from '../endspiele.js';import {TB_ABLAGE} from '../tools/kurs-tb.mjs';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
// n-damenmatt, n-sechste, n-halten gingen mit ke-baeume1 an ke; die prüft tests/kurse-serie-b.test.mjs (mit Zusatz-Belegen und Remisfragen).
const LISTE=['n-opposition','n-quadrat','n-bauernrennen','n-philidor','n-randbauer','n-matt-statt-patt','n-zwei-tuerme'];
const IDS=LISTE.filter(id=>fs.existsSync(new URL(`../kurse/${id}.json`,import.meta.url)));
const buch=lies('book.json'),plan=lies('kurse/plan/endspiele.json'),P=id=>plan.find(e=>e.id==id),ohne=s=>s.replace(/[!?]+$/,'');
const K=Object.fromEntries(IDS.map(id=>[id,lies(`kurse/${id}.json`)])),W=Object.fromEntries(IDS.map(id=>[id,lies(`kurse/${id}.wert.json`)]));
const ablage=(id,dir='serie')=>{try{return JSON.parse(fs.readFileSync(path.join(TB_ABLAGE,dir,id+'.json'),'utf8'))}catch{return null}};
// Stellung -> {tb, dtz, dtm} aus Sicht der Seite am Zug; dazu jedes Kind über die Zugliste. Stellungen außerhalb der KN.6-Folge (Teil mit
// eigener fen) liegen in TB_ABLAGE/zusatz/<id>.json (node tests/kurse-serie-b-zusatz.mjs <id>, mit flock auf netz.lock).
function tb(d,zu){if(!d)return null;const S={...d.stellungen,...zu?.stellungen},T={},Z={};for(const [k,v] of Object.entries(S)){T[k]=v;Z[k]=v.zuege||[]}
 for(const v of Object.values(S))for(const z of v.zuege||[]){const c=new Chess(v.fen);c.move(z.san);T[Ku.epd(c.fen())]??=z}return{T,Z,d,zu}}
const TB=Object.fromEntries(IDS.map(id=>[id,tb(ablage(id),ablage(id,'zusatz'))])),ohneTB=IDS.some(id=>!TB[id])&&'externe Tablebase-Ablage fehlt: '+TB_ABLAGE
 ||IDS.some(id=>K[id].teile.some(T=>T.fen&&!TB[id].T[Ku.epd(T.fen)]))&&'Zusatz-Belege fehlen: node tests/kurse-serie-b-zusatz.mjs <id>';
const weiss=(e,t)=>e.split(' ')[1]=='w'?t.tb:{win:'loss',loss:'win',draw:'draw'}[t.tb];

test('Serie A: mindestens ein Kurs, Prüfung ohne Fehler, Werte vollständig, nur bekannte Hinweise',()=>{
 assert.ok(IDS.length>=1);
 for(const id of IDS){assert.deepEqual(Ku.pruefe(K[id],{wert:W[id],buch}),[],id);
  for(const f of Ku.stellungen(K[id]))assert.ok(Ku.wertVon(W[id],f)!=null||new Chess(f).isGameOver(),`${id}: Wert fehlt für ${f}`);
  const H=Ku.hinweise(K[id],{sprueche:{},stufen:{k:{}},kurse:K});
  assert.ok(H.every(h=>/^muster-Verweis m-[a-z-]+: kein Musterkurs|^Merkspruch [a-z-]+ fehlt/.test(h)),id+': '+H.join(' | '))}});

test('Serie A: Daten wie die Liste und endspiele.js, Lehrweg = folge, Bis zum Matt = bisMatt mit Schlusssatz',()=>{
 for(const id of IDS){const k=K[id],p=P(id),alt=p.vorhanden&&ENDSPIELE.find(e=>e.id==p.vorhanden),B=Ku.bilder(k);
  for(const f of['fen','stufe','rang','ziel'])assert.equal(k[f],p[f],`${id}: ${f}`);assert.equal(k.merksatz,id);assert.equal(k.seite,p.seite);
  if(alt){assert.equal(k.fen,alt.fen);assert.equal(k.titel,alt.titel)}
  assert.ok(k.quellen.some(q=>q.art=='tablebase'&&q.url==p.urteil.quelle.url),id+': Quelle Tablebase');
  assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge,id+': Lehrweg wie die Folge der Liste');
  const T=k.teile.at(-1),tz=B.filter(b=>b.tiefer&&b.zug).map(b=>b.zug.san);
  if(p.bisMatt?.length){assert.equal(T.k,'Bis zum Matt');assert.equal(T.tiefer,true);assert.ok(T.stufe>k.stufe);assert.deepEqual(tz,p.bisMatt,id+': Bis zum Matt wie die Liste');
   assert.ok(new Chess(B.filter(b=>b.zug).at(-1).zug.after).isCheckmate(),id+': letzter Zug ist matt')}
  // höchstens drei Sätze, und der Kurs endet nie mit einem nackten Zug (KB.5 Regel 4)
  if(T.k=='Bis zum Matt')assert.ok(T.z.length<=3,id+': Bis zum Matt höchstens drei Sätze');assert.equal(typeof T.z.at(-1),'string',id+': Schlusssatz nach dem letzten Zug');
  // Fragen: zwei bis vier, je eine Lage statt Formel, mindestens ein verlockender Fehler mit Widerlegung, Hoffnung des Verteidigers
  const fr=B.filter(b=>b.frage);assert.ok(fr.length>=2&&fr.length<=4,id+': zwei bis vier Fragen');
  assert.ok(fr.every(b=>!/^Was spielst du/.test(b.frage.q)));assert.ok(fr.some(b=>Object.values(b.frage.w||{}).some(Array.isArray)),id+': Fehlzug mit Widerlegung');
  assert.ok(B.some(b=>/hofft/.test(b.text)),id+': worauf hofft der Verteidiger?');
  // jeder verlockende Fehler der Liste, der im Lehrweg vorkommt, ist eine Frage mit der Widerlegung der Liste
  for(const f of p.fehler||[]){const q=fr.find(b=>Ku.epd(b.fen)==Ku.epd(f.fen));if(!q||!q.frage.w?.[f.m])continue;assert.equal(q.frage.w[f.m][1],f.widerlegung[0],`${id}: Widerlegung ${f.m}`)}
  assert.ok((p.fehler||[]).filter(f=>fr.some(b=>Ku.epd(b.fen)==Ku.epd(f.fen)&&b.frage.w?.[f.m])).length>=1,id+': ein Fehler der Liste als Frage');
  assert.ok(Array.isArray(k.kurzfassung)&&k.kurzfassung.length>=2);assert.equal(k.ueben.length,1);assert.equal(k.ueben[0].fen,k.fen)}
 const alle=[...IDS.map(id=>K[id]),...['n-turmmatt','n-schluesselfelder','n-lucena'].map(id=>lies(`kurse/${id}.json`))].flatMap(k=>Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage.q));
 assert.equal(new Set(alle).size,alle.length,'jede Frage nur einmal über alle Endspielkurse')});

// Zugschrift in gesprochenen Sätzen: Figurenbuchstabe vor einem Feld (Kd4, Txb8, Qb1), Umwandlung (=D) oder Rochade (0-0, O-O)
const ZUGSCHRIFT=/\b[KDTLSQRBN]x?[a-h]?[1-8]?x?[a-h][1-8]|=[DTLSQRBN]\b|\b[0O]-[0O]/;
test('Serie A: keine Zugschrift in gesprochenen Sätzen',()=>{
 for(const id of IDS)for(const t of Ku.texte(K[id]))assert.ok(!ZUGSCHRIFT.test(t),`${id}: „${t}“`)});

test('Serie A: Werte mit tb stimmen mit der Ablage überein (auf Weiß umgerechnet), Übung mit dem Baum der Ablage',{skip:ohneTB},()=>{
 for(const id of IDS){let n=0;for(const [e,v] of Object.entries(W[id].k)){if(!v.tb)continue;const t=TB[id].T[e];assert.ok(t,`${id}: ${e} nicht in der Ablage`);
   assert.equal(v.tb,weiss(e,t),`${id}: ${e}`);const s=e.split(' ')[1]=='w'?1:-1;if(t.dtm!=null)assert.equal(v.dtm,s*t.dtm||0,`${id}: dtm ${e}`);n++}
  assert.ok(n>=25,id+': zu wenige Tablebase-Werte');assert.deepEqual(K[id].ueben[0].baum,TB[id].d.baum,id+': Baum der Ablage')}});

test('Serie A: gesuchter Zug und ok gewinnen, w nicht; jeder andere gewinnende Zug steht in ok',{skip:ohneTB},()=>{
 for(const id of IDS)for(const b of Ku.bilder(K[id]).filter(b=>b.frage)){const Q=b.frage,zl=TB[id].Z[Ku.epd(Q.fen)],m=ohne(Q.m),ok=Object.keys(Q.ok||{}),w=Object.keys(Q.w||{});
  const sieg=san=>{const c=new Chess(Q.fen);c.move(san);const v=Ku.wertVon(W[id],c.fen());return c.isCheckmate()||(v!=null&&(Q.seite=='w'?v:-v)>=9000)};
  assert.ok(sieg(m),`${id} ${Q.q}: ${m} gewinnt nicht`);for(const s of ok)assert.ok(sieg(s),`${id}: ok ${s}`);for(const s of w)assert.ok(!sieg(s),`${id}: w ${s} gewinnt doch`);
  assert.ok(zl?.length,`${id} ${Q.q}: Stellung ohne Zugliste in der Ablage`);
  const gew=zl.filter(z=>z.tb=='loss').map(z=>z.san),rest=zl.map(z=>z.san).filter(s=>![m,...ok,...w].includes(s));
  if(/gewinnt noch/.test(Q.sonst))assert.ok(rest.every(s=>gew.includes(s)),`${id} ${Q.q}: sonst sagt „gewinnt noch“`);
  else assert.ok(rest.every(s=>!gew.includes(s)),`${id} ${Q.q}: ${rest.filter(s=>gew.includes(s))} gewinnt, steht aber nicht in ok`)}});

test('Serie A: Herkunft T nur, wo die Ablage den Zug aus genau dieser Stellung kennt',{skip:ohneTB},()=>{
 for(const id of IDS){let n=0;for(const b of Ku.bilder(K[id])){if(!b.zug||b.hk!='T')continue;
   assert.ok(TB[id].Z[Ku.epd(b.zug.before)]?.some(z=>z.san==b.zug.san),`${id}: ${b.zug.san} trägt T, aber die Ablage kennt den Zug nicht`);n++}
  assert.ok(n>=10,id+': zu wenige T-Züge')}});

// n-opposition: die Opposition wechselt nur durch den Wartezug; der Doppelschritt verschenkt ihn (Tablebase), die Patt-Falle e6? steht im Film
test('n-opposition: Wartezug e3 gewinnt, e4 nicht; vor dem Bauern auf e5 gewinnt nur König nach e6',{skip:!IDS.includes('n-opposition')||ohneTB},()=>{
 const Z=TB['n-opposition'].Z,z=(fen,san)=>Z[Ku.epd(fen)].find(x=>x.san==san).tb;
 assert.equal(z('8/8/3k4/8/3K4/8/4P3/8 w - - 0 1','e3'),'loss');assert.equal(z('8/8/3k4/8/3K4/8/4P3/8 w - - 0 1','e4'),'draw');
 assert.deepEqual(Z[Ku.epd('4k3/8/5K2/4P3/8/8/8/8 w - - 0 1')].filter(x=>x.tb=='loss').map(x=>x.san),['Ke6']);
 // nach e6? Kf8 e7+ Ke8 ist König nach e6 Patt
 const c=new Chess('4k3/8/5K2/4P3/8/8/8/8 w - - 0 1');for(const s of['e6','Kf8','e7+','Ke8','Ke6'])c.move(s);assert.ok(c.isStalemate())});

// n-quadrat: Quadratregel gegen die Tablebase. Am Anfang gewinnt nur der Bauernzug; in jeder Stellung der Ablage mit Schwarz am Zug und Bauer
// auf dem Brett hält genau der Königszug remis, der ins Quadrat des Bauern führt (vom Bauern bis zur letzten Reihe, genauso breit wie hoch;
// auf dem Ausgangsfeld ab dem Feld vor ihm, wegen des Doppelschritts)
test('n-quadrat: nur a5 gewinnt, und remis hält genau der Schritt ins Quadrat',{skip:!IDS.includes('n-quadrat')||ohneTB},()=>{
 const {Z,d}=TB['n-quadrat'];
 assert.deepEqual(Z[Ku.epd('8/8/8/8/P4k2/8/8/K7 w - - 0 1')].filter(x=>x.tb=='loss').map(x=>x.san),['a5']);
 let n=0;for(const v of Object.values(d.stellungen)){const c=new Chess(v.fen),S=c.board().flat().filter(Boolean),p=S.find(x=>x.type=='p');if(c.turn()!='b'||!p||S.length!=3)continue;
  const f=p.square.charCodeAt(0),r=Math.max(3,+p.square[1]),drin=q=>+q[1]>=r&&Math.abs(q.charCodeAt(0)-f)<=8-r;
  const remis=v.zuege.filter(z=>z.tb=='draw').map(z=>z.san).sort(),quadrat=v.zuege.filter(z=>drin(z.san.slice(1,3))).map(z=>z.san).sort();
  assert.deepEqual(remis,quadrat,v.fen);n++}
 assert.ok(n>=10,'zu wenige Stellungen mit Bauer');
 // nach dem Königszug b1 tritt Schwarz nach e4 oder e5 ins Quadrat a4–e8
 assert.deepEqual(Z[Ku.epd('8/8/8/8/P4k2/8/8/1K6 b - - 0 1')].filter(x=>x.tb=='draw').map(x=>x.san).sort(),['Ke4','Ke5'])});

// ka-quadrat3: Bauer auf dem Ausgangsfeld. Der König auf g5 steht im Quadrat a2–g8, aber nicht in a3–f8 (ab dem Feld vor dem Bauern):
// nur der Doppelschritt gewinnt, ein Feld vor hält remis; die Szene markiert genau a3 bis f8
test('n-quadrat: vom Ausgangsfeld zählt das Quadrat ab dem Feld vor dem Bauern',{skip:!IDS.includes('n-quadrat')||ohneTB},()=>{
 const {Z}=TB['n-quadrat'],e=Ku.epd('8/8/8/6k1/8/8/P7/K7 w - - 0 1'),z=Z[e];
 assert.deepEqual(z.filter(x=>x.tb=='loss').map(x=>x.san),['a4']);assert.equal(z.find(x=>x.san=='a3').tb,'draw');
 const T=K['n-quadrat'].teile.find(t=>t.fen&&Ku.epd(t.fen)==e);assert.ok(T&&T.art=='abweichung','Szene als Teil mit eigener fen');
 const B=Ku.bilder(K['n-quadrat']).filter(b=>b.teil==K['n-quadrat'].teile.indexOf(T)),F=B.find(b=>b.felder?.length)?.felder.slice().sort();
 const q=[];for(const c of 'abcdef')for(let r=3;r<=8;r++)q.push(c+r);assert.deepEqual(F,q.sort(),'Quadrat a3 bis f8 markiert');
 assert.ok(B.some(b=>b.zug?.san=='a4'),'Doppelschritt am Brett')});
