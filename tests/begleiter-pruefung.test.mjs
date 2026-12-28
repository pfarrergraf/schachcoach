// LB.3: unabhängige Gegenprobe von begleiter.json. Prüft jeden Baustein, jede Drohung und jeden Text nur mit chess.js und eigenen
// Regeln, ohne bausteine()/pruefe()/brett()/angriffe() aus begleiter.js; so fallen auch Fehler des Erzeugers auf.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const R=lies('repertoire.json'),D=lies('begleiter.json'),W=lies('begleiter-wert.json');
const BW=Bm.baum(R,'weiss'),P=Bm.positionen(BW);
const WERT={p:1,n:3,b:3,r:5,q:9,k:100};
// Stellung mit der anderen Seite am Zug (eigener Freizug, ohne begleiter.js); null, wenn die Seite am Zug im Schach steht
const frei=fen=>{if(new Chess(fen).inCheck())return null;const t=fen.split(' ');t[1]=t[1]=='w'?'b':'w';t[3]='-';return new Chess(t.join(' '))};
const san=(c,z)=>{try{return c.move(z)}catch{return null}};
const bauernLinien=(c,farbe)=>new Set(c.board().flat().filter(s=>s&&s.type=='p'&&s.color==farbe).map(s=>s.square[0]));
// Ziele einer Figur, wenn ihre Seite am Zug ist
const ziele=(c,f)=>new Set(c.moves({square:f,verbose:true}).map(m=>m.to));

// Gegenprobe eines Bausteins: Stellung vor dem Gegnerzug, Gegnerzug, Baustein. Liefert null (stimmt) oder den Grund.
function gegenprobe(fq,zug,b){const A=new Chess(fq),N=new Chess(fq),m=san(N,zug);if(!m)return'Zug illegal';
 const g=m.color,w=g=='w'?'b':'w';
 if(b.t=='a'){const s=N.get(b.f),e=N.get(b.z);if(m.flags.includes('k')||m.flags.includes('q'))return'Rochade greift nicht an';
  if(!s||s.color!=g)return'auf f kein Stein der ziehenden Seite';if(!e||e.color!=w)return'auf z keine Einheit der anderen Seite';
  if(!N.attackers(b.z,g).includes(b.f))return'f greift z nicht an';
  const vor=b.f==m.to?m.from:b.f,alt=A.get(b.z);
  if(A.attackers(b.z,g).includes(vor)&&alt&&alt.type==e.type&&alt.color==w)return'Angriff bestand schon vor dem Zug';
  const na=N.attackers(b.z,g).length,nv=N.attackers(b.z,w).length;
  const lohnt=e.type=='k'||e.type!='p'&&WERT[e.type]>=WERT[s.type]||na>nv||e.type=='p'&&s.type!='p'&&na>=nv;
  return lohnt?null:'Angriff ohne Gewicht'}
 if(b.t=='f'){const s=N.get(b.f);if(!s||s.color!=g||!'bq'.includes(s.type))return'auf f kein Läufer und keine Dame';if(b.f==m.to)return'der gezogene Stein gibt nichts frei';
  const Ng=frei(N.fen());if(!Ng)return'kein Freizug möglich';
  const vorher=ziele(A,b.f),nachher=ziele(Ng,b.f);
  if(!nachher.has(m.from))return'kein Weg über das geräumte Feld '+m.from;
  // neue Ziele auf dem Strahl von f über das geräumte Feld (Ld7 gibt die Dame d8 frei, auch wenn sie d6 verliert)
  const xy=q=>[q.charCodeAt(0)-97,+q[1]-1],[fx,fy]=xy(b.f),[mx,my]=xy(m.from),dx=Math.sign(mx-fx),dy=Math.sign(my-fy);
  const aufStrahl=q=>{const [x,y]=xy(q);return Math.sign(x-fx)==dx&&Math.sign(y-fy)==dy&&(dx==0||dy==0||Math.abs(x-fx)==Math.abs(y-fy))};
  if(![...nachher].some(q=>!vorher.has(q)&&aufStrahl(q)))return'keine neuen Ziele über '+m.from;return null}
 if(b.t=='v'){const Ng=frei(N.fen());if(!Ng)return'kein Freizug möglich';const zm=san(Ng,b.z);if(!zm)return'z nach dem Freizug nicht legal';
  if(zm.san!=b.z)return'z nicht in SAN';
  if(!san(new Chess(fq),b.z))return null; // vorher nicht möglich, jetzt möglich
  if(/^O-O/.test(b.z)||zm.from==m.to)return'z war schon vorher möglich';
  if(N.attackers(zm.to,g).includes(m.to)&&!A.attackers(zm.to,g).includes(m.from))return null; // jetzt vom gezogenen Stein gestützt
  return'z war schon vorher möglich und wird nicht neu gestützt'}
 if(b.t=='o'){if(!bauernLinien(A,g).has(b.l))return'vorher kein Bauer auf der Linie';if(bauernLinien(N,g).has(b.l))return'noch ein Bauer auf der Linie';return null}
 return'unbekannter Baustein '+b.t}

// Alle (Stellung vor dem Gegnerzug, Gegnerzug, Baustein) aus begleiter.json
// Vorgänger je Stellung (Schlüssel wie in begleiter.json: FEN ohne Zähler, en passant nur, wenn ein Schlag en passant legal ist), auch über
// Gegnerkanten ohne Ziel im Baum (Einträge mit x und Zugumstellungen)
const schluessel=c=>{const t=c.fen().split(' ');if(t[3]!='-'&&!c.moves({verbose:true}).some(m=>m.flags.includes('e')))t[3]='-';return t.slice(0,4).join(' ')};
const vorg=new Map;for(const [qid,n] of Object.entries(BW.K))for(const e of n.g||[]){const c=new Chess(P.get(qid).fen),m=san(c,e.m);
 if(m){const k=schluessel(c);if(!vorg.has(k))vorg.set(k,[]);vorg.get(k).push({fq:P.get(qid).fen,san:m.san,pfad:P.get(qid).pfad})}}
const FAELLE=[];
for(const [k,r] of Object.entries(D.e))for(const [s,x] of Object.entries(r.k)){const v=(vorg.get(k)||[]).find(o=>o.san==s);
 for(const b of x.er)FAELLE.push({k,v,s,b})}

test('Gegenprobe greift: von Hand geprüfte und falsche Bausteine',()=>{
 const c=new Chess;for(const z of 'd4 d5 Bf4 c5 e3'.split(' '))c.move(z);const f=c.fen();
 assert.equal(gegenprobe(f,'Qb6',{t:'a',f:'b6',z:'b2'}),null);
 assert.ok(gegenprobe(f,'Qb6',{t:'a',f:'b6',z:'d4'}),'d4 liegt hinter c5');
 assert.ok(gegenprobe(f,'Qb6',{t:'a',f:'b6',z:'e3'}),'e3 ist kein Angriff von b6');
 assert.equal(gegenprobe(f,'cxd4',{t:'o',l:'c'}),null);assert.ok(gegenprobe(f,'Qb6',{t:'o',l:'b'}));
 assert.equal(gegenprobe(f,'e6',{t:'f',f:'f8'}),null);assert.ok(gegenprobe(f,'e6',{t:'f',f:'c8'}),'c8 bleibt zu');
 assert.equal(gegenprobe(f,'a6',{t:'v',z:'b5'}),null);assert.ok(gegenprobe(f,'a6',{t:'v',z:'Nc6'}),'…Sc6 ging schon vorher');
 assert.ok(gegenprobe(f,'Qxh1',{t:'o',l:'c'}),'illegaler Zug');
 const g=new Chess;for(const z of 'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2'.split(' '))g.move(z);
 assert.equal(gegenprobe(g.fen(),'Nh5',{t:'a',f:'h5',z:'f4'}),null);assert.equal(gegenprobe(g.fen(),'Be7',{t:'v',z:'O-O'}),null);
 assert.ok(gegenprobe(g.fen(),'cxd4',{t:'a',f:'d4',z:'c3'}),'Bauer gegen Bauer bei gleicher Deckung')});

test('Jeder Baustein in begleiter.json stimmt auf dem Brett (chess.js)',()=>{
 assert.ok(FAELLE.length>=50,'zu wenige Bausteine: '+FAELLE.length);
 const arten=new Set(FAELLE.map(f=>f.b.t));for(const t of 'afvo')assert.ok(arten.has(t),'keine Bausteine der Art '+t);
 const fehler=[];for(const {k,v,s,b} of FAELLE){if(!v){fehler.push(k+' '+s+': kein Vorgänger im Baum');continue}
  const grund=gegenprobe(v.fq,s,b);if(grund)fehler.push(`${v.pfad.join(' ')} ${s} ${JSON.stringify(b)}: ${grund}`)}
 assert.deepEqual(fehler,[]);
 for(const r of Object.values(D.e))for(const x of Object.values(r.k)){const j=x.er.map(b=>JSON.stringify(b));assert.equal(new Set(j).size,j.length,'doppelter Baustein')}});

test('Jede Linie ist spielbar und wechselt die Seiten',()=>{
 for(const [k,r] of Object.entries(D.e)){const c=new Chess(k+' 0 1');assert.equal(c.turn(),'w',k);
  for(const [i,s] of r.linie.entries()){assert.equal(c.turn(),i%2?'b':'w');const m=san(c,s);assert.ok(m&&m.san==s,'Linie nicht spielbar: '+r.linie.join(' '))}}});

test('Jede Drohung ist mit Tiefe 18 oder mehr belegt und auf dem Brett spielbar; keine Drohung fehlt',()=>{
 let n=0;for(const [k,r] of Object.entries(D.e)){const w=W[k];assert.ok(w&&w.t>=18,'Wert fehlt oder zu flach: '+k);
  const kost=w.f?w.l[0][1]-w.f[0]:null;
  if(!r.droht){assert.ok(kost==null||kost<150,'Drohung fehlt ('+kost+' cp): '+k);continue}
  n++;const d=r.droht;assert.ok(d.cp>=150&&d.cp==kost,'Kosten passen nicht: '+k);
  assert.ok(d.tiefe>=18&&w.f[1]>=18&&d.tiefe==Math.min(w.t,w.f[1]),'zu flach: '+k);
  assert.deepEqual(d.z,w.f[2].slice(0,d.z.length));assert.ok(d.z.length>=1);
  const c=frei(k+' 0 1');assert.ok(c,'Freizug unmöglich: '+k);
  for(const [i,s] of d.z.entries()){assert.equal(c.turn(),i%2?'w':'b');const m=san(c,s);assert.ok(m&&m.san==s,'Drohung nicht spielbar: '+d.z.join(' '))}}
 assert.ok(n>=10,'zu wenige Drohungen: '+n)});

// Großgeschriebene Wörter in gegnerplan und plaene: nur Figuren, Brettbegriffe, Satzanfänge und deutsche Züge, keine Personen
const ERLAUBT=new Set(`Stütze Deshalb Bauernvorstöße So Türme Dein Oft Gegen Angriffe Springern Dir Verfügung Bringe Danach Er Eine Auf Zugleich Weiche Damentausch Dadurch Am Deine
 Angreifer Aufbau Bauer Bauern Bauernhebel Bauernkette Bereite Dame Damenflügel Decke Deckung Der Diagonale Die Druck Du Entwickle Entwicklung Feld
 Figuren Fuß Greif Halte Kette König Linie Läufer Läuferpaar Mit Mitte Nach Nimm Nimmt Pyramide Raum Rochade Schlagen Schlägt Schwarz
 Sicherheit Spannung Spitze Springer Stelle Tausch Tempo Turm Türmen Weg Weicht Weiß Zeit Zentrum`.split(/\s+/).filter(Boolean));
const ZUG=/^[KDTLS][a-h1-8]?x?[a-h][1-8]$/;
test('gegnerplan und plaene: kurze Sätze, ohne Person',()=>{
 const fremd=new Set;for(const r of Object.values(D.e)){assert.ok(r.gegnerplan,'ohne gegnerplan: '+r.id);
  for(const t of [r.gegnerplan,...r.plaene.map(p=>p.t)]){
   const saetze=t.replace(/\.\.\./g,'').split(/[.!?](?:\s|$)/).filter(s=>s.trim());
   assert.ok(saetze.length>=1&&saetze.length<=3,'ein bis drei kurze Sätze: '+t);
   for(const w of t.match(/[A-ZÄÖÜ][A-Za-zÄÖÜäöüß0-9]*/g)||[])if(!ERLAUBT.has(w)&&!ZUG.test(w))fremd.add(w)}}
 assert.deepEqual([...fremd],[],'unbekannte großgeschriebene Wörter (Person?)')});
