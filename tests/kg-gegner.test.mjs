// KG.1 Anfänger-Gegner: legal, reproduzierbar, schnell bis Stärke 5, Geschenkregel, anpassen, gemessenes Turnier und
// unabhängige Messung mit Stockfish (beides vorab gerechnet, siehe tests/kg-turnier.mjs).
import {test} from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {zug,anpassen,zufall,einschaetzen,geschenkt,STAERKEN} from '../kinder/gegner.js';
import turnier from './kg-turnier-ergebnis.mjs';import messung from './kg-messung-ergebnis.mjs';

const STELLUNGEN=['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 1 5',
 'r2q1rk1/pp2bppp/2n1bn2/2pp4/3P4/2PBPN2/PP1N1PPP/R2QK2R w KQ - 4 10',
 'r1b2rk1/2q1bppp/p2p1n2/np2p3/3PP3/2P2N1P/PPB2PP1/RNBQR1K1 w - - 1 13',
 '8/5pk1/6p1/8/3Q4/6K1/8/q7 w - - 0 50','6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 30','7k/8/6K1/8/8/8/8/1Q6 w - - 0 60'];
const legal=(fen,u)=>{const c=new Chess(fen);try{c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});return true}catch{return false}};

const cpuMs=()=>{const u=process.cpuUsage();return(u.user+u.system)/1000};   // Rechenzeit statt Uhrzeit: hält auch auf einem ausgelasteten Rechner
test('jede Stärke zieht legal und ohne Engine bis 5 unter einer Sekunde',()=>{let max=0;
 for(let s=1;s<=5;s++)for(const fen of STELLUNGEN)for(let i=0;i<3;i++){const t=cpuMs(),u=zug(fen,{staerke:s,rng:zufall(s*10+i)});
  max=Math.max(max,cpuMs()-t);assert.equal(typeof u,'string');assert.ok(legal(fen,u),s+' '+fen+' '+u)}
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
   spur[f].push(geschenkt(fen,u)?1:0);assert.ok(spur[f].slice(-4).reduce((a,b)=>a+b,0)<=1,'Stärke '+s+' Partie '+p);
   c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}}}
 const fen='4k3/8/4p3/3pn3/8/8/1B6/3QK3 w - - 0 1';for(let i=0;i<30;i++){const u=zug(fen,{staerke:1,rng:zufall(i)});
  assert.equal(geschenkt(fen,u),false,u)}});

test('Geschenk nach zwei Halbzügen: Schach mit Gabel, nach dem nur ein teurer Zug bleibt',()=>{
 // Nach 10…c5 folgt Sc7+; der König hat kein Feld, nur Dxc7 bxc7 – die Dame ist weg. 10…cxd5 nimmt den Springer.
 const fen='rn1qkbnr/1b1ppp1p/pPp5/3N2p1/3P4/1P5N/2PBPPPP/R2QKB1R b KQkq - 1 10';
 assert.equal(geschenkt(fen,'c6c5'),true);assert.equal(geschenkt(fen,'c6d5'),false);
 for(let i=0;i<20;i++){const g={zuege:3,geschenkt:[3]};assert.equal(geschenkt(fen,zug(fen,{staerke:1,rng:zufall(i),gedaechtnis:g})),false)}});

test('ab Stärke 6 wählt er aus den Kandidaten von rechne und verschenkt nichts in Serie',async()=>{
 const fen=STELLUNGEN[1],gefragt=[];const rechne=async(f,o)=>{gefragt.push(o);return[{cp:40,pv:['e1g1']},{cp:30,pv:['c1g5']},{cp:-900,pv:['c4f7']}]};
 for(let s=6;s<=STAERKEN;s++){const u=await zug(fen,{staerke:s,rng:zufall(3),rechne});assert.ok(legal(fen,u));}
 assert.ok(gefragt.every(o=>o.multi>=3&&o.depth>=2&&o.depth<=6),JSON.stringify(gefragt));
 let schlecht=0;for(let i=0;i<40;i++)if(await zug(fen,{staerke:8,rng:zufall(i),rechne})=='c4f7')schlecht++;assert.ok(schlecht<=3,'Lxf7+ '+schlecht);
 assert.ok(legal(fen,await zug(fen,{staerke:7,rng:zufall(1)})),'ohne rechne zieht er wie ein starkes Kind')});

test('anpassen mit einem Ergebnis je Partie (Schnittstelle): zwei Siege stärker, zwei Niederlagen schwächer',()=>{
 const lauf=(s,folge)=>folge.map(e=>s=anpassen(s,e)).map(x=>Math.round(x));
 assert.deepEqual(lauf(3,['sieg','sieg']),[3,4]);assert.deepEqual(lauf(3,['niederlage','niederlage']),[3,2]);
 assert.deepEqual(lauf(3,['sieg','niederlage','sieg','remis','sieg']),[3,3,3,3,3]);
 assert.deepEqual(lauf(3,['sieg','sieg','sieg','sieg']),[3,4,4,5]);assert.deepEqual(lauf(3,['sieg','niederlage','niederlage']),[3,3,2]);
 assert.deepEqual(lauf(8,['sieg','sieg','sieg']),[8,8,8]);assert.deepEqual(lauf(1,['niederlage','niederlage']),[1,1]);
 assert.deepEqual(lauf(5,[1,1]),[5,6]);assert.deepEqual(lauf(5,[0,0.5,0]),[5,5,5])});

test('anpassen mit der Liste seit der letzten Änderung, Grenzen 1 und 8',()=>{
 assert.equal(anpassen(3,['sieg','sieg']),4);assert.equal(anpassen(3,['niederlage','niederlage']),2);
 assert.equal(anpassen(3,['sieg']),3);assert.equal(anpassen(3,['sieg','niederlage']),3);assert.equal(anpassen(3,['niederlage','sieg','remis']),3);
 assert.equal(anpassen(8,[1,1]),8);assert.equal(anpassen(1,[0,0]),1);assert.equal(anpassen(5,['remis','remis']),5);
 assert.equal(anpassen(4,['niederlage','sieg','sieg']),5)});

test('Turnier der Stärken (vorab gerechnet): jede Stärke gewinnt mindestens 60 % gegen die nächstschwächere',()=>{
 assert.equal(turnier.partienJePaar,200);assert.equal(turnier.paare.length,STAERKEN-1);
 for(const p of turnier.paare){assert.equal(p.stark,p.schwach+1);assert.equal(p.partien,200);
  assert.ok(p.siegQuote>=.6,p.stark+' gegen '+p.schwach+': '+p.siegQuote);assert.equal(p.verstoesse,0,p.stark+' gegen '+p.schwach+' Geschenkregel')}
 const P=Object.fromEntries(turnier.paare.map(p=>[p.stark,p]));
 for(let s=3;s<=STAERKEN;s++)assert.ok(P[s].rochade[s]>=.5,'Rochade Stärke '+s+': '+P[s].rochade[s])});

test('unabhängige Messung (Stockfish, vorab): Fehler nehmen mit der Stärke ab, Stärke 8 bleibt ein Anfänger',()=>{
 const M=Object.fromEntries(messung.staerken.map(z=>[z.staerke,z]));assert.equal(messung.staerken.length,STAERKEN);
 for(let s=1;s<=STAERKEN;s++)assert.ok(M[s].zuege>=200,'zu wenig gemessene Züge bei Stärke '+s);
 // Benachbarte Stärken dürfen um das Rauschen der Stichprobe schwanken, über zwei Stufen muss es fallen.
 for(let s=1;s<STAERKEN;s++)assert.ok(M[s+1].mittlererVerlust<=M[s].mittlererVerlust+15,s+' → '+(s+1));
 for(let s=1;s+2<=STAERKEN;s++)assert.ok(M[s+2].mittlererVerlust<M[s].mittlererVerlust,s+' → '+(s+2));
 assert.ok(M[8].grobJeZug<M[1].grobJeZug/4&&M[8].geschenkeJeZug<M[1].geschenkeJeZug/4);
 // Kein starker Spieler: im Mittel noch mindestens 30 Hundertstel Verlust je Zug und gelegentlich ein grober Fehler.
 assert.ok(M[8].mittlererVerlust>=30&&M[8].grobJeZug>=.005,JSON.stringify(M[8]))});
