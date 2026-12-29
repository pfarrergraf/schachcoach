// KG.1 Anfänger-Gegner: legal, reproduzierbar, schnell bis Stärke 5, Geschenkregel, anpassen, gemessenes Turnier.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {zug,anpassen,zufall,einschaetzen,STAERKEN} from '../kinder/gegner.js';
import turnier from './kg-turnier-ergebnis.mjs';

const STELLUNGEN=['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 1 5',
 'r2q1rk1/pp2bppp/2n1bn2/2pp4/3P4/2PBPN2/PP1N1PPP/R2QK2R w KQ - 4 10',
 'r1b2rk1/2q1bppp/p2p1n2/np2p3/3PP3/2P2N1P/PPB2PP1/RNBQR1K1 w - - 1 13',
 '8/5pk1/6p1/8/3Q4/6K1/8/q7 w - - 0 50','6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 30','7k/8/6K1/8/8/8/8/1Q6 w - - 0 60'];
const legal=(fen,u)=>{const c=new Chess(fen);try{c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});return true}catch{return false}};

test('jede Stärke zieht legal und ohne Engine bis 5 unter einer Sekunde',()=>{let max=0;
 for(let s=1;s<=5;s++)for(const fen of STELLUNGEN)for(let i=0;i<3;i++){const t=performance.now(),u=zug(fen,{staerke:s,rng:zufall(s*10+i)});
  max=Math.max(max,performance.now()-t);assert.equal(typeof u,'string');assert.ok(legal(fen,u),s+' '+fen+' '+u)}
 assert.ok(max<1000,'langsamster Zug '+max.toFixed(0)+' ms')});

test('gleicher Zufall, gleicher Zug',()=>{for(let s=1;s<=5;s++)for(const fen of STELLUNGEN)
 assert.equal(zug(fen,{staerke:s,rng:zufall(42)}),zug(fen,{staerke:s,rng:zufall(42)}))});

test('ohne Zug kein Zug (Matt, Patt)',()=>{assert.equal(zug('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1',{staerke:3}),null)});

test('Abtausch: ungedeckte und gedeckte Figuren',()=>{
 // Der Springer auf e5 ist ungedeckt: Lxe5 gewinnt ihn; Dxd5 wäre gedeckt (e6) und kostet die Dame.
 const e=einschaetzen('4k3/8/4p3/3pn3/8/8/1B6/3QK3 w - - 0 1'),x=u=>e.find(m=>m.uci==u);
 assert.equal(x('b2e5').netto,3);assert.ok(x('d1d5').netto<=-7);assert.equal(x('d1d5').geschenkt,true);assert.equal(x('b2e5').geschenkt,false)});

test('ab Stärke 3 sieht er ein Matt in einem Zug fast immer, Stärke 5 immer',()=>{const fen='6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 30';
 for(const[s,mind]of[[3,.6],[5,1]]){let n=0;for(let i=0;i<50;i++)if(zug(fen,{staerke:s,rng:zufall(i)})=='d1d8')n++;assert.ok(n/50>=mind,s+': '+n)}});

test('nie mehr als eine geschenkte Figur in vier Zügen (mit Gedächtnis), nichts Vermeidbares ohne Gedächtnis',()=>{
 for(const s of[1,2,3]){for(let p=0;p<6;p++){const c=new Chess(),rng=zufall(1000*s+p),g={w:{},b:{}},spur={w:[],b:[]};
  while(!c.isGameOver()&&c.history().length<120){const f=c.turn(),fen=c.fen(),u=zug(fen,{staerke:s,rng,gedaechtnis:g[f]});
   spur[f].push(einschaetzen(fen).find(x=>x.uci==u).geschenkt?1:0);assert.ok(spur[f].slice(-4).reduce((a,b)=>a+b,0)<=1,'Stärke '+s+' Partie '+p);
   c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}}}
 const fen='4k3/8/4p3/3pn3/8/8/1B6/3QK3 w - - 0 1';for(let i=0;i<30;i++){const u=zug(fen,{staerke:1,rng:zufall(i)});
  assert.equal(einschaetzen(fen).find(x=>x.uci==u).geschenkt,false,u)}});

test('ab Stärke 6 wählt er aus den Kandidaten von rechne und verschenkt nichts in Serie',async()=>{
 const fen=STELLUNGEN[1],gefragt=[];const rechne=async(f,o)=>{gefragt.push(o);return[{cp:40,pv:['e1g1']},{cp:30,pv:['c1g5']},{cp:-900,pv:['c4f7']}]};
 for(let s=6;s<=STAERKEN;s++){const u=await zug(fen,{staerke:s,rng:zufall(3),rechne});assert.ok(legal(fen,u));}
 assert.ok(gefragt.every(o=>o.multi>=3&&o.depth>=4));
 let schlecht=0;for(let i=0;i<40;i++)if(await zug(fen,{staerke:8,rng:zufall(i),rechne})=='c4f7')schlecht++;assert.ok(schlecht<=3,'Lxf7+ '+schlecht);
 assert.ok(legal(fen,await zug(fen,{staerke:7,rng:zufall(1)})),'ohne rechne zieht er wie ein starkes Kind')});

test('anpassen: zwei Siege stärker, zwei Niederlagen schwächer, Grenzen 1 und 8',()=>{
 assert.equal(anpassen(3,['sieg','sieg']),4);assert.equal(anpassen(3,['niederlage','niederlage']),2);
 assert.equal(anpassen(3,['sieg']),3);assert.equal(anpassen(3,['sieg','niederlage']),3);assert.equal(anpassen(3,['niederlage','sieg','remis']),3);
 assert.equal(anpassen(8,[1,1]),8);assert.equal(anpassen(1,[0,0]),1);assert.equal(anpassen(5,['remis','remis']),5);
 assert.equal(anpassen(4,['niederlage','sieg','sieg']),5)});

test('Turnier der Stärken (vorab gerechnet): jede Stärke gewinnt mindestens 60 % gegen die nächstschwächere',()=>{
 assert.equal(turnier.partienJePaar,200);assert.equal(turnier.paare.length,STAERKEN-1);
 for(const p of turnier.paare){assert.equal(p.stark,p.schwach+1);assert.equal(p.partien,200);
  assert.ok(p.siegQuote>=.6,p.stark+' gegen '+p.schwach+': '+p.siegQuote);assert.equal(p.verstoesse,0,p.stark+' gegen '+p.schwach+' Geschenkregel')}
 const P=Object.fromEntries(turnier.paare.map(p=>[p.stark,p]));
 for(let s=3;s<=STAERKEN;s++)assert.ok(P[s].rochade[s]>=.5,'Rochade Stärke '+s+': '+P[s].rochade[s]);
 // Fehler nehmen mit der Stärke ab: Geschenke je Zug der Stärke 5 deutlich unter denen der Stärke 1.
 assert.ok(P[5].geschenkeJeZug[5]<P[2].geschenkeJeZug[1]*.6)});
