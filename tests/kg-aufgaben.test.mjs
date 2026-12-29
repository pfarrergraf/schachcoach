// KG.3 Aufgaben: kinder/aufgaben.json ohne Engine und ohne puzzle.csv prüfen (die Eindeutigkeit mit Stockfish prüft
// tools/kinder-aufgaben.mjs beim Herstellen), dazu die reinen Teile des Werkzeugs.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';
import {THEMEN,ZIEL,MIN,MAXBYTES,zeile,guete,thema,schaefer,brett,eindeutig,ordnen,reihe,figuren,schreiben} from '../tools/kinder-aufgaben.mjs';

const A=JSON.parse(fs.readFileSync(ZIEL,'utf8'));
const spiel=a=>{const c=new Chess(a[1]),Z=a[2].split(' '),S=[];
 for(let i=0;i<Z.length;i++){const fen=c.fen(),m=c.move({from:Z[i].slice(0,2),to:Z[i].slice(2,4),promotion:Z[i][4]});
  assert.ok(m,a[0]+': '+Z[i]+' illegal');if(i%2)S.push({fen,m})}
 return{c,S}};

test('Form, Themen, Anzahl, Größe',()=>{
 assert.ok(fs.statSync(ZIEL).size<=MAXBYTES,'höchstens 250 kB');
 assert.equal(A.v,1);assert.deepEqual(Object.keys(A.themen).sort(),[...THEMEN].sort());
 const ids=new Set;
 for(const t of THEMEN){const L=A.themen[t];assert.ok(L.length>=MIN,t+': '+L.length);
  for(const a of L){assert.equal(a.length,4);const [id,fen,z,s]=a;
   assert.equal(typeof id,'string');assert.ok(!ids.has(id),'doppelt '+id);ids.add(id);
   assert.ok(Number.isInteger(s)&&s>=1&&s<=5,id+' Schwierigkeit '+s);
   assert.match(z,/^([a-h][1-8][a-h][1-8][qrbn]?)( [a-h][1-8][a-h][1-8][qrbn]?){1,3}$/,id);
   assert.equal(z.split(' ').length%2,0,id+': endet mit dem Zug des Kindes');new Chess(fen)}}});

test('je Thema nach Schwierigkeit geordnet, alle Stufen, wenige Figuren zuerst',()=>{
 for(const t of THEMEN){const L=A.themen[t];
  for(let i=1;i<L.length;i++)assert.ok(L[i][3]>=L[i-1][3],t+': Schwierigkeit fällt bei '+L[i][0]);
  assert.deepEqual([...new Set(L.map(a=>a[3]))],[1,2,3,4,5],t);
  const mittel=s=>{const F=L.filter(a=>a[3]==s).map(a=>figuren(a[1]));return F.reduce((x,y)=>x+y,0)/F.length};
  // Schäfermatt steht immer auf vollem Brett
  if(t!='schaefermatt')assert.ok(mittel(1)<mittel(5),t+': Stufe 1 hat im Mittel nicht weniger Figuren als Stufe 5');
  for(let s=1;s<=5;s++){const F=L.filter(a=>a[3]==s).map(a=>figuren(a[1]));assert.deepEqual(F,[...F].sort((x,y)=>x-y),t+' Stufe '+s)}}});

test('alle Züge legal, höchstens zwei Züge des Kindes, Mattthemen enden matt mit genau einem Mattzug',()=>{
 for(const t of THEMEN)for(const a of A.themen[t]){const {c,S}=spiel(a);assert.ok(S.length<=2,a[0]);
  if(['matt1','grundreihe','schaefermatt'].includes(t)){assert.ok(c.isCheckmate(),a[0]+' nicht matt');
   const v=new Chess(S.at(-1).fen);assert.equal(v.moves().filter(m=>m.endsWith('#')).length,1,a[0]+': mehr als ein Mattzug')}
  else{assert.ok(!c.isCheckmate(),a[0]+': Taktikaufgabe endet matt');const {m}=S.at(-1);
   assert.ok(m.captured||m.promotion||c.isCheck(),a[0]+': letzter Zug des Kindes ist still')}
  if(t=='matt1'||t=='schaefermatt')assert.equal(S.length,1,a[0]);
  if(t=='schaefermatt'){const {m}=S[0];assert.ok(m.piece=='q'&&m.captured&&m.to==(m.color=='w'?'f7':'f2'),a[0]);
   assert.ok(c.attackers(m.to,m.color).some(q=>c.get(q).type=='b'),a[0]+': Läufer deckt die Dame nicht')}}});

const csv='PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags,DailyDate';
const roh=(fen,z,th,r=700)=>`X1,${fen},${z},${r},75,90,500,${th},https://lichess.org/x,,`;
// 1.e4 e5 2.Lc4 Sc6 3.Dh5 Sf6?? 4.Dxf7#: Lichess-Form mit dem Zug des Gegners zuerst
const SCH=roh('r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3','g8f6 h5f7','mate mateIn1 oneMove opening');

test('Zeile lesen, Güte, Thema mit Vorrang',()=>{
 assert.equal(zeile(csv),null,'Kopfzeile');
 const p=zeile(SCH);assert.equal(p.wertung,700);assert.ok(p.themen.has('mateIn1'));assert.ok(guete(p));
 assert.ok(!guete({...p,wertung:1100}));assert.ok(!guete({...p,zuege:'a b c d e f'}));assert.ok(!guete({...p,beliebt:40}));
 assert.ok(schaefer(p));assert.equal(thema(p),'schaefermatt');assert.ok(brett(p,'schaefermatt'));
 // Grundreihenmatt geht vor matt1: 1...h6?? Te8# (nach dem Zug des Gegners Kg8-h8 ist Weiß dran)
 const g=zeile(roh('6k1/5ppp/8/8/8/8/5PPP/4R1K1 b - - 0 1','g8h8 e1e8','backRankMate mate mateIn1 oneMove endgame'));
 assert.equal(thema(g),'grundreihe');assert.ok(brett(g,'grundreihe'));assert.ok(!schaefer(g));
 g.themen.delete('backRankMate');assert.equal(thema(g),'matt1');
 // Abzug geht vor Gabel; Taktik mit Matt gehört keinem Taktikthema
 const f=zeile(roh('8/8/8/8/8/8/8/K6k w - - 0 1','a1a2 h1h2','fork discoveredAttack short'));assert.equal(thema(f),'abzug');
 f.themen.add('mate');assert.equal(thema(f),null);
 assert.equal(brett(zeile(roh('8/8/8/8/8/8/8/K6k w - - 0 1','a1a3 h1h2','fork short')),'gabel'),false,'illegal');
 assert.equal(brett(zeile(roh('8/8/8/8/8/8/8/K6k w - - 0 1','a1a2 h1h2','fork short')),'gabel'),false,'stiller Schlusszug')});

test('Eindeutigkeit aus MultiPV 2',()=>{
 assert.ok(eindeutig([{cp:9990,pv:['h5f7']},{cp:-50,pv:['h5h4']}],'h5f7'));
 assert.ok(!eindeutig([{cp:9990,pv:['h5f7']},{cp:9970,pv:['h5h7']}],'h5f7'),'zweites Matt');
 assert.ok(!eindeutig([{cp:500,pv:['a1a2']}],'b1b2'),'nicht der beste Zug');
 assert.ok(eindeutig([{cp:500,pv:['a1a2']},{cp:250,pv:['b1b2']}],'a1a2'));
 assert.ok(!eindeutig([{cp:500,pv:['a1a2']},{cp:350,pv:['b1b2']}],'a1a2'),'Lücke zu klein');
 assert.ok(eindeutig([{cp:300,pv:['a1a2']}],'a1a2'),'nur ein Zug')});

test('reihe mischt Wertung und Figuren, ordnen teilt in Fünftel, schreiben ist gültiges JSON',()=>{
 const P=[];for(let i=0;i<50;i++)P.push({id:'p'+String(i).padStart(2,'0'),wertung:400+i*12,beliebt:90,fen:(i%2?'rnbqkbnr/pppppppp':'k7/8')+'/8/8/8/8/8/7K w - - 0 1',zuege:'a1a2 a2a3'});
 const R=reihe(P);assert.equal(R.length,50);assert.notEqual(figuren(R[0].fen),figuren(R[1].fen));
 const O=ordnen(P);assert.equal(O.length,50);assert.deepEqual([1,2,3,4,5].map(s=>O.filter(a=>a[3]==s).length),[10,10,10,10,10]);
 const j=JSON.parse(schreiben(Object.fromEntries(THEMEN.map(t=>[t,O.slice(0,2)]))));assert.equal(j.v,1);assert.equal(j.themen.gabel.length,2)});
