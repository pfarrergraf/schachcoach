import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {Chess} from '../chess.js';
import {STUFEN, PLY, ZUEGE, MIN_ANTEIL, MIN_N, MAX_BYTES, key, play, tokens, tempo, tiers, countGame, games, scan,
  schluessel, eintrag, bauen, schreiben, beispiele, dokument, empty} from '../tools/stufen.mjs';

const start=key(new Chess());
const tags=(extra={})=>({Event:'Rated Blitz game',TimeControl:'180+0',WhiteElo:'1499',BlackElo:'1500',Result:'1-0',Date:'2026.11.01',...extra});
const text='1. e4 e5 2. Nf3 Nc6 1-0';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const DATEI=read('kurse/stufen.json'), PLAN=read('kurse/plan/eroeffnungen.json');
const DOC=fs.readFileSync(new URL('../docs/meisterkurse/stufen.md',import.meta.url),'utf8');
const board=epd=>new Chess(epd+' 0 1');

test('SF.1: schneller SAN-Abgleich entspricht Chess.move einschließlich Rochade, Fesselung, en passant, Umwandlung und Matt',()=>{
  const fens=[new Chess().fen(),
    'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1',
    'r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1',
    '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',
    'k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',
    '4k3/P7/8/8/8/8/7p/4K3 w - - 0 1',
    '4k3/P7/8/8/8/8/7p/4K3 b - - 0 1',
    '4k3/8/8/8/8/8/8/1N2KN2 w - - 0 1',
    '4k3/8/8/8/8/R7/8/R3K3 w - - 0 1',
    '7k/8/5KQ1/8/8/8/8/8 w - - 0 1',
    '4r1k1/8/8/8/8/8/8/R3K3 w Q - 0 1'];
  let checked=0;
  for(const fen of fens)for(const san of new Chess(fen).moves()){
    const ref=new Chess(fen),fast=new Chess(fen);
    assert.equal(play(fast,san),ref.move(san).san,san);
    assert.equal(fast.fen(),ref.fen(),fen+' '+san);checked++;
  }
  assert.ok(checked>150);
  for(const [fen,san] of [[fens[1],'0-0'],[fens[2],'0-0-0'],[fens[0],'Ng1f3'],[fens[0],'e2e4'],[fens[0],'e4+']]){
    const ref=new Chess(fen),fast=new Chess(fen);
    assert.equal(play(fast,san),ref.move(san).san);assert.equal(fast.fen(),ref.fen());
  }
  assert.throws(()=>play(new Chess(fens[4]),'exd6'));
  assert.throws(()=>play(new Chess(fens[10]),'O-O-O'));
});

test('SF.1: Zugketten bleiben über 640 reproduzierbar gewählte Halbzüge identisch zum öffentlichen Parser',()=>{
  let seed=42,checked=0;
  for(let game=0;game<8;game++){
    const ref=new Chess(),fast=new Chess();
    for(let ply=0;ply<80;ply++){
      const legal=ref.moves();if(!legal.length)break;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const san=legal[seed%legal.length];
      assert.equal(play(fast,san),ref.move(san).san);assert.equal(fast.fen(),ref.fen());checked++;
    }
  }
  assert.ok(checked>600);
});

test('SF.1: sieben getrennte Stufen, Grenzen lückenlos innerhalb der Vorgaben',()=>{
  assert.deepEqual(STUFEN.map(s=>s.k),['1400','1600','1800','2000','2200','2500+','GM']);
  assert.equal(PLY,40);
  for(const [rating,want] of [[1299,null],[1300,'1400'],[1499,'1400'],[1500,'1600'],[1699,'1600'],[1700,'1800'],[1899,'1800'],[1900,'2000'],[2099,'2000'],[2100,'2200'],[2399,'2200'],[2400,null],[2499,null],[2500,null]]){
    assert.equal(tiers(tags({WhiteElo:String(rating)}),'human')[0],want);
  }
  assert.deepEqual(tiers(tags({WhiteElo:'2500',BlackElo:'2499'}),'elite'),['2500+',null]);
  assert.deepEqual(STUFEN.filter(s=>s.art==='brett').map(s=>s.k),['GM']);
});

test('SF.1: zählt nur die Seite ihrer Stufe, Punkte des Ziehenden inklusive Remis',()=>{
  for(const [result,wp,bp] of [['1-0',2,0],['0-1',0,2],['1/2-1/2',1,1]]){
    const tree={};
    assert.ok(countGame(tree,tags({Result:result}),text.replace(/1-0$/,result),'human'));
    assert.deepEqual(tree['1400'].nodes.get(start),{e4:[1,wp]});
    const b=new Chess(); b.move('e4');
    assert.deepEqual(tree['1600'].nodes.get(key(b)),{e5:[1,bp]});
    assert.equal(tree['1400'].nodes.has(key(b)),false);
    assert.equal(tree['1600'].nodes.has(start),false);
    assert.equal(tree['1400'].partien,1);
    assert.equal(tree['1400'].seiten,1);
    assert.deepEqual(tree['1400'].datum,['2026.11.01','2026.11.01']);
  }
  const tree={}; countGame(tree,tags({BlackElo:'1400'}),text,'human');
  assert.equal(tree['1400'].partien,1,'eine Partie auch bei zwei Spielern der Stufe');
  assert.equal(tree['1400'].seiten,2);
  assert.equal([...tree['1400'].nodes.values()].reduce((n,m)=>n+Object.values(m).reduce((a,[c])=>a+c,0),0),4);
});

test('SF.1: Bullet, ungültige Partien, BOT, Varianten, ungewertete und unklare Bedenkzeiten zählen nicht',()=>{
  for(const extra of [{Event:'Rated Bullet game'}, {TimeControl:'60+0'}, {TimeControl:'60+2'}, {Event:'Rated game',TimeControl:'?'},
    {Variant:'Chess960'}, {FEN:'8/8/8/8/8/8/K7/k7 w - - 0 1'}, {SetUp:'1'}, {WhiteTitle:'BOT'},
    {Result:'*'}, {Event:'Casual Blitz game'}]){
    const tree={}; assert.equal(countGame(tree,tags(extra),text,'human'),false,JSON.stringify(extra));
    assert.deepEqual(tree,{});
  }
  assert.equal(tempo(tags({TimeControl:'60+3'})),'blitz');
  assert.equal(tempo(tags({TimeControl:'600+0'})),'rapid');
  assert.equal(tempo(tags({TimeControl:'1800+0'})),'klassisch');
  assert.equal(countGame({},tags(),text.replace(/1-0$/,''),'human'),false);
  const tree={}; assert.equal(countGame(tree,tags(),'1. e4 e5 2. Qh9 1-0','human'),false);
  assert.deepEqual(tree,{},'keine gültigen Anfangszüge einer ungültigen Partie mitzählen');
  assert.equal(countGame({},tags(),'1.e4 -- 1-0','human'),false,'Nullzüge sind keine gespielten Züge');
});

test('SF.1: Broadcast nur belegter GM am Brett, nie Online-Rating als FIDE-Stufe',()=>{
  const t=tags({Event:'Open',Site:'Berlin, Germany',TimeControl:'90 minutes + 30 seconds per move',WhiteTitle:'GM',BlackTitle:'IM',WhiteElo:'2650'});
  assert.deepEqual(tiers(t,'broadcast'),['GM',null]);
  assert.equal(tempo(t,'','broadcast'),'klassisch');
  assert.equal(tempo({...t,TimeControl:'40/7200:1800+30'},'','broadcast'),'klassisch');
  for(const extra of [{Site:'https://lichess.org/broadcast/open'},{Site:'?'},{Site:'-'},{Site:''},{Event:'Online Open'},{WhiteTitle:'IM'}]){
    assert.ok(!tiers({...t,...extra},'broadcast')?.some(Boolean),JSON.stringify(extra));
  }
  const tree={}; assert.ok(countGame(tree,t,text,'broadcast'));
  assert.deepEqual(Object.keys(tree),['GM']);
});

test('SF.1: PGN-Hauptfolge ohne Kommentare, NAGs und verschachtelte Varianten, mehrzeilige Partien',async()=>{
  assert.deepEqual(tokens('1.e4 {hi} e5 2.Nf3 $1 (2. Bc4 (2. d4) Nc6) Nc6?! 1-0'),['e4','e5','Nf3','Nc6']);
  const pgn='[Event "A"]\n[Result "1-0"]\n\n1.e4 {a}\n e5 1-0\n\n[Event "B"]\n[Result "0-1"]\n\n1.d4 d5 0-1';
  const out=[]; for await(const g of games(pgn.split('\n')))out.push(g);
  assert.equal(out.length,2); assert.equal(out[0][0].Event,'A'); assert.equal(out[1][0].Event,'B');
  assert.match(out[0][1],/e5/);
});

test('SF.1: höchstens Halbzug 40, Stellungen in der ersten vier FEN-Felder-Notation',()=>{
  const tree={}, moves=Array(11).fill('Nf3 Nf6 Ng1 Ng8').join(' ');
  assert.ok(countGame(tree,tags({BlackElo:'1400'}),moves+' 1-0','human'));
  assert.equal(tree['1400'].nodes.get(start).Nf3[0],10);
  const ep={}; countGame(ep,tags(),'1.e4 a6 2.e5 d5 3.exd6 1-0','human');
  const b=new Chess(); for(const m of ['e4','a6','e5','d5'])b.move(m);
  assert.equal(key(b).split(' ')[3],'d6');
  assert.deepEqual(ep['1400'].nodes.get(key(b)),{exd6:[1,2]});
  const c=new Chess();c.move('e4');assert.equal(key(c).split(' ')[3],'-');
});

test('SF.1: Cache eines gültigen Anfangs übernimmt keine Zählung bei später illegaler Folge',()=>{
  const prefix=Array(3).fill('Nf3 Nf6 Ng1 Ng8').join(' ');
  assert.ok(countGame({},tags(),prefix+' e4 1-0','human'));
  const tree={};assert.equal(countGame(tree,tags(),prefix+' Qh9 1-0','human'),false);
  assert.deepEqual(tree,{});
});

test('SF.2: nur Stellungen der Schlüsselmenge zählen, Partien und Stufen trotzdem vollständig',()=>{
  const b=new Chess(); b.move('e4'); b.move('e5');
  const keys=new Set([key(b)]), tree={};
  assert.ok(countGame(tree,tags({BlackElo:'1400'}),text,'human',keys));
  assert.deepEqual([...tree['1400'].nodes],[[key(b),{Nf3:[1,2]}]]);
  assert.equal(tree['1400'].partien,1); assert.equal(tree['1400'].seiten,2);
});

test('SF.2: unter n = 100 nur [n], sonst höchstens vier Züge ab 3 %, Punkte des Ziehenden 0 bis 1',()=>{
  assert.equal(eintrag({}),null);
  assert.deepEqual(eintrag({e4:[60,70],d4:[39,40]}),[99]);
  const e=eintrag({e4:[50,100],d4:[20,20],c4:[10,10],Nf3:[10,0],g3:[7,7],b3:[3,3]});
  assert.equal(e[0],100); assert.equal(e[1].length,ZUEGE);
  assert.deepEqual(e[1][0],['e4',0.5,null,50],'Punktquote erst ab 100 Partien des Zuges, Zahl immer');
  assert.deepEqual(e[1].map(m=>m[0]),['e4','d4','Nf3','c4']);
  const thirds=eintrag({a3:[100,100],b3:[100,100],c3:[100,100]});
  assert.ok(thirds[1].reduce((s,m)=>s+m[1],0)<=1,'abgerundete Anteile summieren höchstens 1');
  assert.deepEqual(eintrag({e4:[97,97],a3:[2,0],h3:[1,0]})[1].map(m=>m[0]),['e4'],'unter 3 % fällt weg');
  assert.deepEqual(eintrag({e5:[127,100],g6:[34,51]}),[161,[['e5',0.788,0.39,127],['g6',0.211,null,34]]],'London-Kern GM: g6 mit 34 Partien ohne Punktquote');
  assert.deepEqual(eintrag({e4:[100,150]})[1][0],['e4',1,0.75,100]);
});

test('SF.2: Kernstellungen nur mit Stellungen nach den drei häufigsten Antworten je Stufe',()=>{
  const kern=start, kinder=new Chess().moves().map(san=>{const c=new Chess();c.move(san);return [san,key(c)];});
  const plan={keys:new Map([[kern,{von:'k',weg:''}],...kinder.map(([,e])=>[e,{von:'k Antwort',weg:'',kind:true}])]),
    kerne:[{id:'k',epd:kern,kinder}]};
  const t=empty(); t.partien=200;
  t.nodes.set(kern,{e4:[90,90],d4:[60,60],c4:[30,30],Nf3:[20,20]});
  const g=empty(); g.nodes.set(kern,{d4:[50,50]});
  const kind=s=>kinder.find(([m])=>m===s)[1];
  for(const s of ['e4','d4','Nf3'])t.nodes.set(kind(s),{e5:[5,5]});
  const out=bauen({'1400':t,GM:g},plan);
  assert.deepEqual(new Set(Object.keys(out.k)),new Set([kern,kind('e4'),kind('d4')]),'c4 ohne Zählung fehlt, Nf3 ist keine der drei häufigsten');
  assert.deepEqual(out.k[kern].GM,[50]);
  assert.deepEqual(out.stufen.map(s=>s.k),STUFEN.map(s=>s.k));
  assert.equal(out.stufen[0].partien,200);
  assert.deepEqual(JSON.parse(schreiben(out)),out);
});

test('SF.2: Schlüsselmenge aus dem Plan, jede Kernstellung über z nachgespielt',()=>{
  const plan=schluessel();
  assert.deepEqual(plan.fehler,[]);
  assert.equal(plan.kerne.length,PLAN.kurse.length);
  for(const K of PLAN.kurse){
    assert.ok(plan.keys.has(K.kern),K.id);
    const b=new Chess(); for(const m of K.z.split(' '))b.move(m);
    assert.equal(key(b),K.kern,K.id);
  }
  const london=PLAN.kurse.find(K=>K.id==='e-london').hauptfilm;
  const b=new Chess(); london.buch.z.split(' ').slice(0,PLY).forEach(m=>{assert.ok(plan.keys.has(key(b)),m);b.move(m);});
  for(const [epd] of plan.keys) assert.match(epd,/^\S+ [wb] \S+ \S+$/);
});

test('SF.3: kurse/stufen.json gültig: EPD, Anteile, kein Zug unter n = 100, jeder Zug legal, jede Kernstellung, Stufen beschrieben',()=>{
  assert.equal(DATEI.v,1);
  assert.ok(fs.statSync(new URL('../kurse/stufen.json',import.meta.url)).size<=MAX_BYTES);
  assert.deepEqual(DATEI.stufen.map(s=>s.k),STUFEN.map(s=>s.k));
  for(const s of DATEI.stufen){
    for(const f of ['k','von','bis','art','quelle','partien'])assert.ok(f in s,s.k+' '+f);
    assert.ok(['online','brett'].includes(s.art)); assert.ok(s.quelle.length>5);
    assert.ok(Number.isInteger(s.partien)&&s.partien>0,s.k);
  }
  assert.deepEqual(DATEI.stufen.filter(s=>s.art==='brett').map(s=>s.k),['GM']);
  const stufen=new Set(STUFEN.map(s=>s.k));
  for(const [epd,e] of Object.entries(DATEI.k)){
    assert.equal(epd.split(' ').length,4,epd);
    const b=board(epd); assert.equal(key(b),epd,'kanonische EPD '+epd);
    const legal=new Set(b.moves());
    assert.ok(Object.keys(e).length>0,`${epd}: leerer Eintrag`);
    for(const [s,[n,moves,...extra]] of Object.entries(e)){
      assert.ok(stufen.has(s),s); assert.ok(Number.isInteger(n)&&n>0); assert.deepEqual(extra,[]);
      if(n<MIN_N){assert.equal(moves,undefined,`${epd} ${s}: Züge unter n = ${MIN_N}`);continue;}
      assert.ok(moves.length>=1&&moves.length<=ZUEGE);
      assert.ok(moves.reduce((a,m)=>a+m[1],0)<=1+1e-9,`${epd} ${s}: Anteile über 1`);
      for(const [san,anteil,punkte,zahl,...rest] of moves){
        assert.ok(legal.has(san),`${epd} ${s}: ${san} illegal`); assert.deepEqual(rest,[]);
        assert.ok(anteil>=MIN_ANTEIL&&anteil<=1);
        assert.ok(Number.isInteger(zahl)&&zahl>0&&zahl<=n,`${epd} ${s} ${san}: zahl`);
        assert.equal(Math.floor(zahl/n*1000)/1000,anteil,`${epd} ${s} ${san}: anteil passt nicht zu zahl`);
        if(zahl<MIN_N)assert.equal(punkte,null,`${epd} ${s} ${san}: Punktquote unter ${MIN_N} Partien des Zuges`);
        else assert.ok(typeof punkte==='number'&&punkte>=0&&punkte<=1,`${epd} ${s} ${san}: punkte`);
      }
    }
  }
  for(const K of PLAN.kurse){
    assert.ok(DATEI.k[K.kern],'Kernstellung fehlt: '+K.id);
    for(const s of ['1400','2200','2500+'])assert.ok(DATEI.k[K.kern][s],`${K.id} ${s}`);
  }
  const london=PLAN.kurse.find(K=>K.id==='e-london');
  assert.ok(DATEI.k[london.kern]['1400'][1].length>=3,'London mit Zügen der Stufe 1400');
});

test('SF.3: stufen.md nennt Quellen, Lizenzen, jede Stufe mit Partien, Grenzen und drei Beispiele',()=>{
  for(const s of DATEI.stufen){
    assert.ok(DOC.includes(`| ${s.k==='2500+'?'2500+ online':s.k} |`),s.k);
    assert.ok(DOC.includes(`| ${s.partien} |`),s.k+' Partien');
  }
  for(const w of ['CC0','CC BY-SA 4.0','Lichess-Zahlen liegen höher als FIDE-Zahlen','Bullet','Bedenkzeit','Grenzen','online','Brett','n = 100','weniger als 100 Partien','mehr Tage zu zählen'])
    assert.ok(DOC.includes(w),w);
  const ex=DOC.split('## Wo sich das Spiel der Starken unterscheidet')[1].split('## ')[0];
  assert.equal((ex.match(/^\d\. /gm)||[]).length,3);
  const plan=schluessel();
  for(const {epd,low,high} of beispiele(DATEI,plan)){
    assert.ok(ex.includes(epd)); assert.notEqual(low[1][0][0],high[1][1][0][0]);
    assert.ok(low[0]>=MIN_N&&high[1][0]>=MIN_N);
  }
  assert.equal(dokument(DATEI,plan,'x').split('## Wo sich das Spiel der Starken unterscheidet')[1].split('## ')[0],ex,'Beispiele passen zur Datei');
});

test('SF.2: Rohdatei in Teilen gelesen ergibt dieselbe Zählung wie am Stück',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sf-test-')), file=path.join(dir,'a.pgn');
  const one=(r,w,b)=>`[Event "Rated Blitz game"]\n[TimeControl "300+0"]\n[WhiteElo "${w}"]\n[BlackElo "${b}"]\n[Result "${r}"]\n\n1. e4 e5 2. Nf3 ${r}\n\n`;
  fs.writeFileSync(file,one('1-0',1400,1600)+one('0-1',1450,1450)+one('1/2-1/2',1600,2000));
  const b=new Chess(); b.move('e4'); const keys=[start,key(b)];
  try {
    const whole=await scan({file,source:'human',keys});
    const parts=await Promise.all([0,1].map(part=>scan({file,source:'human',keys,part,parts:2})));
    assert.equal(whole.scanned,3); assert.equal(whole.tree['1400'].partien,2);
    assert.deepEqual(Object.fromEntries(whole.tree['1400'].nodes),{[start]:{e4:[2,2]},[key(b)]:{e5:[1,2]}});
    const sum={}; for(const r of parts)for(const [s,t] of Object.entries(r.tree))sum[s]=(sum[s]||0)+t.partien;
    assert.deepEqual(sum,Object.fromEntries(Object.entries(whole.tree).map(([s,t])=>[s,t.partien])));
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});

test('SF.2: Kursdateien mit Falle: s vom Anfang zählt, relative verteidigung.s nicht',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sf-root-'));
  try {
    fs.mkdirSync(path.join(dir,'kurse/plan'),{recursive:true});
    for(const f of ['eroeffnungen','muster'])fs.copyFileSync(new URL(`../kurse/plan/${f}.json`,import.meta.url),path.join(dir,`kurse/plan/${f}.json`));
    // Vergleich mit dem Plan allein, nicht mit dem ganzen Repo: jede weitere Kursdatei bringt eigene Schlüssel mit (ke, Gate 92dd50a0)
    const ohne=schluessel(dir).keys.size;
    fs.copyFileSync(new URL('../kurse/probe-e.json',import.meta.url),path.join(dir,'kurse/e-probe.json'));
    const K=read('kurse/probe-e.json'), plan=schluessel(dir);
    assert.deepEqual(plan.fehler,[]);
    const teil=K.teile.find(t=>t.verteidigung&&t.s), b=new Chess();
    for(const m of teil.s.split(' ').filter(Boolean))b.move(m);
    assert.ok(plan.keys.has(key(b)),'Stellung am Ende von s');
    assert.ok(plan.keys.size>ohne);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
