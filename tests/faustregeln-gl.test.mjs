// GL.5: unabhängige SinglePV-Kontrolle aller Beispiele auf Tiefe 26, ohne Engine im Gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Chess} from '../chess.js';
import {anwendung,K,kpk} from '../faustregeln.js';
import {BEISPIELE,GEGENLESEN,anwendungRechne} from '../tools/faustregeln.mjs';

const D=JSON.parse(fs.readFileSync(new URL('../faustregeln-wert.json',import.meta.url),'utf8'));

test('GL.5: jede Beispielstellung mit unabhängiger Rechnung vor und nach dem Zug bestätigt',async()=>{
 const G=D.gegenlesen;
 assert.deepEqual(G.auswahl,GEGENLESEN);
 assert.deepEqual(Object.keys(G.faelle),Object.keys(BEISPIELE));
 for(const [id,F] of Object.entries(BEISPIELE)){
  const P=G.faelle[id],c=new Chess(F.fen);c.move(F.zug);
  assert.deepEqual({regel:P.regel,gilt:P.gilt,fen:P.fen,zug:P.zug},F,id);
  assert.equal(P.after,c.fen(),id);
  for(const [fen,z] of [[F.fen,P.vor],[P.after,P.nach]]){
   assert.ok(Number.isFinite(z.cp)&&z.depth>=GEGENLESEN.TIEFE,id);
   const brett=new Chess(fen);
   assert.ok(z.pv.length,id);
   for(const uci of z.pv)assert.ok(brett.move(uci),id+' '+uci);
  }
  const A=await anwendung(F.fen,F.zug,anwendungRechne(D.anwendung[id].werte));
  assert.ok(A.fertig,id);
  if(['bauern-tauschen','springer-rand','turm-linie','bauernraub','rochade','schach'].includes(F.regel)){
   const gut=P.vor.cp+P.nach.cp<=K.GUT_CP;
   assert.equal(F.gilt,['springer-rand','bauernraub','schach'].includes(F.regel)?!gut:gut,id);
  }else{
   const wert=-P.nach.cp,ergebnis=wert>=K.GEWINN_CP?'gewinn':wert<=-K.GEWINN_CP?'verlust':'remis';
   assert.equal(A.abwicklung.ergebnis.t,ergebnis,id);
  }
 }
});

test('GL.5: KPK-Remis ohne aktuelle Opposition, gewinnender Randbauer ohne König vor dem Bauern',async()=>{
 const F=BEISPIELE.kpk3,A=await anwendung(F.fen,F.zug,anwendungRechne(D.anwendung.kpk3.werte));
 const c=new Chess(F.fen);c.move(F.zug);
 assert.equal(c.get('a8').type,'k');assert.equal(c.get('d5').type,'k');
 assert.equal(kpk(c.fen()).ergebnis,'remis');
 assert.doesNotMatch(A.saetze[2],/hält die Opposition/);
 const B=BEISPIELE.kpk2,b=new Chess(B.fen);b.move(B.zug);
 assert.equal(b.get('a5').type,'p');assert.equal(b.get('b2').type,'k');
 assert.equal(kpk(b.fen()).ergebnis,'gewinn');
});
