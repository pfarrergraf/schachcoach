import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptable,features,game,split,positions,prove,uci,inspectPairs} from '../tools/kontrast.mjs';
import {Chess} from '../chess.js';

const P = ['00008','r6k/pp2r2p/4Rp1Q/3p4/8/1N1P2R1/PqP2bPP/7K b - - 0 24','f2g3 e6e7',1866,'hangingPiece'];
test('Grenzen beziehen sich auf die ziehende Seite und sind einschließlich 30/200 cp',()=>{
  assert.ok(acceptable(0,-30,-200));assert.ok(acceptable(300,300,100));
  assert.ok(acceptable(-119,-149,-319));
  for (const values of [[301,301,0],[-301,-301,-600],[0,-31,-300],[0,0,-199],[-120,-150,-400],[NaN,0,-400],[0,Infinity,-400]]) assert.equal(acceptable(...values),false);
});
test('Riskant: Schlagzug oder gegnerischer Angriff vor dem Zug, Schach getrennt',()=>{
  const fen='4k3/8/8/3p4/8/4P3/8/4K3 w - - 0 1';
  assert.deepEqual(features(fen,'e4'),{capture:false,check:false,risky:true});
  assert.deepEqual(features(fen,'Kf2'),{capture:false,check:false,risky:false});
  assert.deepEqual(features(P[1],'Bxg3'),{capture:true,check:false,risky:true});
});
test('Partiekennung ist unabhängig von Farbe, Fragment und game-Präfix',()=>{
  assert.equal(game('https://lichess.org/game/787zsVup/black#48'),'787zsVup');
  assert.equal(game('https://lichess.org/787zsVup#48'),'787zsVup');
  assert.equal(game('https://lichess.org/787zsVup/white'),'787zsVup');
  assert.throws(()=>game('https://example.com/787zsVup'));
  assert.equal(split(game('https://lichess.org/game/787zsVup/black#48')),split('787zsVup'));
});
test('Stellungsschlüssel enthalten auch die gesamte Lösung und ignorieren nur Zähler',()=>{
  const keys=positions(P);assert.equal(keys.length,3);
  const c=new Chess(P[1]);c.move(uci('f2g3'));c.move(uci('e6e7'));
  assert.equal(keys.at(-1),c.fen().split(' ').slice(0,4).join(' '));
  assert.throws(()=>positions([...P.slice(0,2),'f2f8',...P.slice(3)]));
});
test('Auswahl verlangt tiefe Belege und den Lösungszug als beste Bestrafung',async()=>{
  const calls=[];
  const analyse=async(fen,depth)=>{
    calls.push(depth);
    if (fen===P[1]) return {fen,depth,cp:0,pv:['b2b3']};
    const wrong=new Chess(P[1]);wrong.move(uci('f2g3'));
    return {fen,depth,cp:fen===wrong.fen()?300:-20,pv:[fen===wrong.fen()?'e6e7':'h2g3']};
  };
  const result=await prove(P,analyse);
  assert.equal(result.safe,'Qxb3');assert.equal(result.wrong,'Bxg3');assert.equal(result.punishment,'Rxe7');
  assert.deepEqual(calls,[8,20,20,20]);assert.ok(result.evidence.every(e=>e.depth===20));
  assert.equal(await prove(P,async(fen,depth)=>({...await analyse(fen,depth),pv:['a8e8']})),null);
  assert.equal(await prove(P,async(fen,depth)=>({...await analyse(fen,depth),cp:400})),null);
});

function fixture() {
  const root={fen:P[1],depth:20,cp:0,pv:['b2b3']};
  const s=new Chess(P[1]);s.move('Qxb3');
  const f=new Chess(P[1]);f.move('Bxg3');
  const values={v:1,engine:{kind:'native',depth:20},positions:Object.fromEntries([
    root,{fen:s.fen(),depth:20,cp:-20,pv:['e6e7']},{fen:f.fen(),depth:20,cp:300,pv:['e6e7']}
  ].map(e=>[e.fen.split(' ').slice(0,4).join(' '),e])),aufgaben:{'00008':{partie:'787zsVup',fen:P[1],rating:1866,moves:P[2]}}};
  const data={v:1,quelle:{lizenz:'CC0'},paare:[['00008-s','787zsVup',P[1],'Qxb3','sicher',null],['00008-f','787zsVup',P[1],'Bxg3','fehler','Rxe7']]};
  return {data,values};
}
test('Dateiprüfung liest Belege und verwirft fehlende/oberflächliche/falsch signierte Werte',()=>{
  const {data,values}=fixture();assert.deepEqual(inspectPairs(data,values,{minimum:1}),[]);
  const mutate=f=>{const x=fixture();f(x);assert.ok(inspectPairs(x.data,x.values,{minimum:1}).length)};
  mutate(x=>{x.values.engine.kind='npm'});
  mutate(x=>{delete x.values.positions[positions(P)[1]]});
  mutate(x=>{x.values.positions[positions(P)[1]].depth=19});
  mutate(x=>{x.values.positions[positions(P)[1]].cp=-300});
  mutate(x=>{x.values.positions[positions(P)[1]].pv=['h2g3']});
  mutate(x=>{x.values.aufgaben['00008'].fen=new Chess().fen()});
  mutate(x=>{x.data.paare.pop()});
  mutate(x=>{x.data.paare[1][5]='Rxg7'});
  mutate(x=>{x.data.paare[0][3]='Qb3'});
  assert.ok(inspectPairs(data,values).some(s=>s.includes('/600')));
});
