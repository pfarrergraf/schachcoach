// Spur MP.4: tools/mitdenken.py zuordnen – Sätze dem eigenen Zug zuordnen, vor dem sie fielen; Bedenkzeit, Engine-Befund
// (mit erfundener Engine, ohne Stockfish und GPU) und Arbeitsblatt. Der CLI-Lauf mit echtem Stockfish nur, wenn er da ist.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {spawn} from 'node:child_process';
const ROOT=path.dirname(path.dirname(new URL(import.meta.url).pathname));

// Erfundene Engine: Wert je Zug (UCI) aus der Tabelle, sonst 0; merkt sich jede Anfrage.
const PY='import sys,json; sys.path.insert(0,"tools"); import mitdenken as m, chess\n'+
 'f=json.load(open(sys.argv[1],encoding="utf-8")); aus=[]\n'+
 'for c in f:\n'+
 ' anfragen=[]\n'+
 ' def analyse(fen,n,zuege=None,c=c):\n'+
 '  anfragen.append([fen,n,zuege]); b=chess.Board(fen)\n'+
 '  ms=zuege or [x.uci() for x in b.legal_moves]\n'+
 '  return sorted(((u,c["tabelle"].get(u,0)) for u in ms),key=lambda x:(-x[1],x[0]))[:n]\n'+
 ' z=m.zuordne(c["kopf"],c["abschrift"],analyse,9)\n'+
 ' aus.append({"z":z,"blatt":m.arbeitsblatt(z,"paket-1"),"anfragen":anfragen})\n'+
 'print(json.dumps(aus,ensure_ascii=False))';
async function lauf(args,env=()=>({})){
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'mp4-'));
 try{const log=path.join(d,'aus.log');const fd=fs.openSync(log,'w');
  const r=await new Promise(res=>{const c=spawn('uv',['run','--offline','--no-project','--with','chess','python','-B',...args(d)],
   {cwd:ROOT,stdio:['ignore',fd,fd],env:{...process.env,...env(d)}});c.on('error',e=>res({fehlt:e.code=='ENOENT'}));c.on('close',code=>res({code}))});
  fs.closeSync(fd);return {...r,log:fs.readFileSync(log,'utf8'),d}}
 finally{fs.rmSync(d,{recursive:true,force:true})}}
async function zuordne(faelle){
 return lauf(d=>{const ein=path.join(d,'ein.json');fs.writeFileSync(ein,JSON.stringify(faelle));return ['-c',PY,ein]})}
const skip=(t,r)=>r.fehlt?t.skip('uv fehlt'):(r.code&&/offline|cache|No solution/i.test(r.log))?t.skip('python-chess nicht im uv-Zwischenspeicher'):false;

const F0='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const F1='rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const F2='rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const F3='rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';
const F4='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
// 1.e4 e5 2.Sf3 (deutsch im Kopf) Sc6 3.Lb5; Lücke 9–11 s (Anruf) in der Bedenkzeit vor 2.Sf3
const ZUEGE=[{ply:0,san:'e4',vor:F0,t:5000},{ply:1,san:'e5',vor:F1,t:8000},{ply:2,san:'Sf3',vor:F2,t:15000},
 {ply:3,san:'Nc6',vor:F3,t:20000},{ply:4,san:'Bb5',vor:F4,t:30000}];
const S=(von,wortlaut,text=wortlaut,zuege=[])=>({von,bis:von+900,wortlaut,text,zuege});
const ABSCHRIFT={saetze:[S(1000,'Ich fange mit e vier an.','Ich fange mit e4 an.',[{san:'e4'}]),
 S(5000,'So, jetzt der Springer.'),            // t == von: gehört nicht mehr zu e4 (streng größer), schon Gegnerzeit
 S(7000,'Er spielt bestimmt e fünf.'),         // vor dem Gegnerzug bei 8 s: in seiner Bedenkzeit, zählt für Sf3
 S(22000,'Läufer b fünf greift den Springer an.'),
 S(31000,'Mal sehen, was er macht.')]};        // nach dem letzten eigenen Zug
const KOPF={v:1,id:'x1',art:'spiel',beginn:'2026-12-20T10:00:00Z',seite:'w',fen:F0,zuege:ZUEGE,coach:[],luecken:[[9000,11000]]};

test('MP.4: Sätze dem eigenen Zug zuordnen, Bedenkzeit ohne Lücken, Engine-Befund, Arbeitsblatt',async t=>{
 const CHECK='r1bqkbnr/pppp1Qpp/2n5/4p3/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 0 3';    // 3.Dxf7+: Schwarz steht im Schach
 const r=await zuordne([
  // Weiß: 2.Sf3 nicht unter den drei besten (Wert -150) → eigene Anfrage nur mit diesem Zug; Drohung nach Nullzug
  {kopf:KOPF,abschrift:ABSCHRIFT,tabelle:{e2e4:30,d2d4:25,c2c4:20,b1c3:300,f1c4:250,d2d3:200,g1f3:-150,f1b5:40,
   d8h4:400}},
  // Schwarz: dieselbe Partie, eigene Züge e5 und Sc6
  {kopf:{...KOPF,seite:'b',luecken:[]},abschrift:ABSCHRIFT,tabelle:{}},
  // im Schach: kein Nullzug
  {kopf:{...KOPF,seite:'b',fen:CHECK,luecken:[],zuege:[{ply:5,san:'Kxf7',vor:CHECK,t:4000}]},
   abschrift:{saetze:[S(1000,'Ich muss schlagen.')]},tabelle:{}},
 ]);
 if(skip(t,r))return;
 assert.equal(r.code,0,r.log);const [w,b,c]=JSON.parse(r.log.trim().split('\n').pop());
 const st=w.z.stellen;
 assert.deepEqual(st.map(x=>[x.nr,x.zug,x.uci,x.zugnr,x.bedenkzeit]),[[1,'e4','e2e4',1,5000],[2,'Sf3','g1f3',2,5000],[3,'Lb5','f1b5',3,10000]]);
 assert.deepEqual(st.map(x=>x.saetze.map(s=>s.id)),[['s1'],['s2','s3'],['s4']]);
 assert.deepEqual(st[1].saetze.map(s=>s.waehrend_gegner),[true,true]);  // beide vor 1…e5 gesprochen
 assert.deepEqual(w.z.nachher.map(s=>[s.id,s.wortlaut]),[['s5','Mal sehen, was er macht.']]);
 assert.equal(st[0].saetze[0].wortlaut,'Ich fange mit e vier an.');assert.equal(st[0].saetze[0].text,'Ich fange mit e4 an.');
 // 2.Sf3: drei beste aus der Tabelle, gespielter Zug eigens gerechnet, Verlust in Prozentpunkten wie meine.py
 assert.deepEqual(st[1].beste.map(x=>[x.san,x.cp]),[['Sc3',300],['Lc4',250],['d3',200]]);
 assert.equal(st[1].cp_zug,-150);assert.equal(st[1].verlust_cp,450);
 const wp=cp=>50+50*(2/(1+Math.exp(-0.00368208*cp))-1);
 assert.equal(st[1].verlust,Math.round((wp(300)-wp(-150))*10)/10);
 assert.ok(w.anfragen.some(([fen,n,z])=>fen==F2&&n==1&&JSON.stringify(z)=='["g1f3"]'));
 // 1.e4 unter den drei besten (Sc3 300, d3 200, e4 30): Wert aus der Liste, keine eigene Anfrage
 assert.equal(st[0].cp_zug,30);assert.equal(st[0].verlust,Math.round((wp(300)-wp(30))*10)/10);assert.ok(!w.anfragen.some(([fen,,z])=>fen==F0&&z));
 // Drohung: in F2 wäre nach einem Nullzug Dh4 (400) ernst; ohne Werte (Partie als Schwarz) keine ernste Drohung
 assert.equal(st[1].drohung.san,'Dh4');assert.equal(st[1].drohung.ernst,true);assert.equal(st[1].drohung.cp,-400);  // Sicht des Spielers
 assert.equal(st[1].drohung.gewinn,Math.round((wp(400)-wp(-300))*10)/10);
 // Schwarz: eigene Züge e5, Sc6; Bedenkzeit ab dem Gegnerzug
 assert.deepEqual(b.z.stellen.map(x=>[x.zug,x.bedenkzeit,x.saetze.map(s=>s.id)]),[['e5',3000,['s1','s2','s3']],['Sc6',5000,[]]]);
 assert.deepEqual(b.z.nachher.map(s=>s.id),['s4','s5']);
 assert.equal(b.z.stellen[0].drohung.ernst,false);assert.equal(b.z.stellen[0].drohung.gewinn,0);
 assert.match(b.blatt,/Drohung des Gegners: keine \(bester Gegnerzug wäre /);
 // im Schach: keine Drohung, kein Nullzug an die Engine
 assert.equal(c.z.stellen[0].drohung,null);assert.equal(c.z.stellen[0].zug,'Kxf7');
 assert.ok(c.anfragen.every(([fen])=>fen==CHECK),JSON.stringify(c.anfragen));
 // Arbeitsblatt: Anweisung, sechs Ursachen, strenges JSON-Format, Wortlaut wörtlich, Schweigen nicht einordnen
 const bl=w.blatt;
 for(const u of ['nicht_gesehen','falsch_bewertet','falsch_gerechnet','nicht_getraut','ohne_plan','richtig_gedacht'])assert.match(bl,new RegExp('`'+u+'`'));
 assert.match(bl,/## Anweisung/);assert.match(bl,/Schweigen heißt „nichts gesagt“, nie „nicht gesehen“/);
 const js=bl.match(/```json\n([\s\S]*?)\n```/);assert.ok(js);const muster=JSON.parse(js[1]);
 assert.deepEqual(Object.keys(muster),['v','paket','stellen']);assert.equal(muster.paket,'paket-1');
 assert.deepEqual(Object.keys(muster.stellen[0]),['nr','zug','ursachen','besser','satz']);
 assert.deepEqual(Object.keys(muster.stellen[0].ursachen[0]),['art','satz','zitat']);
 assert.match(bl,/`s3` \[7,0 s, in der Bedenkzeit des Gegners\] Wortlaut: „Er spielt bestimmt e fünf\.“/);
 assert.match(bl,/Wortlaut: „Ich fange mit e vier an\.“\n    gelesen: „Ich fange mit e4 an\.“/);
 assert.match(bl,/Sc3 \(\+3,00\), Lc4 \(\+2,50\), d3 \(\+2,00\); gespielt Sf3 \(−1,50\)/);
 assert.match(bl,/Drohung des Gegners: Dh4 \(gewönne/);
 assert.match(bl,/## Nach dem letzten eigenen Zug – nicht einordnen\n\n- `s5`/);
 // Schwarz: Sc6 ohne Gesagtes hat keinen Verlust → steht nicht unter „Ohne Gesagtes“; Zugnummer mit „…“
 assert.doesNotMatch(b.blatt,/Ohne Gesagtes/);assert.match(b.blatt,/### Stelle 1 – Zug 1… e5/);
});

test('MP.4: stiller Zug mit Verlust steht unter „nicht einordnen“, ohne Ursache',async t=>{
 const r=await zuordne([{kopf:KOPF,abschrift:{saetze:[S(1000,'Los geht es.')]},tabelle:{b1c3:300,g1f3:-150,f1b5:300}}]);
 if(skip(t,r))return;
 assert.equal(r.code,0,r.log);const [w]=JSON.parse(r.log.trim().split('\n').pop());
 assert.match(w.blatt,/## Stellen mit Gesagtem \(1\)/);
 assert.match(w.blatt,/## Ohne Gesagtes – nicht einordnen \(1\)\n\nHier hat der Spieler nichts gesagt\. Keine Ursache vergeben, auch nicht `nicht_gesehen`\.\n\n- Stelle 2: Zug 2 Sf3, Verlust/);
});

const SF=[process.env.SF,path.join(os.homedir(),'sf19')].find(p=>p&&fs.existsSync(p));
test('MP.4: zuordnen mit Stockfish schreibt zuordnung.json und arbeitsblatt.md, gibt keinen Text aus dem Ton aus',{skip:!SF&&'Stockfish fehlt'},async t=>{
 const r=await lauf(d=>{
  const p=path.join(d,'meine','denken','mitdenken-20261220-1000-abcdef12');fs.mkdirSync(p,{recursive:true});
  fs.writeFileSync(path.join(p,'kopf.json'),JSON.stringify(KOPF));fs.writeFileSync(path.join(p,'abschrift.json'),JSON.stringify(ABSCHRIFT));
  // kaputtes Paket (Zug geht in der Stellung nicht): gemeldet, die übrigen laufen weiter, Rückgabe 1
  const k=path.join(d,'meine','denken','mitdenken-20261219-0900-00000000');fs.mkdirSync(k,{recursive:true});
  fs.writeFileSync(path.join(k,'kopf.json'),JSON.stringify({...KOPF,zuege:[{...ZUEGE[0],san:'Ke2'}]}));
  fs.writeFileSync(path.join(k,'abschrift.json'),JSON.stringify(ABSCHRIFT));
  // zweiter Lauf ohne --neu: nichts zu tun
  const sh=`python -B tools/mitdenken.py zuordnen --tiefe 6; echo RC=$?; rm -r '${k}'; python -B tools/mitdenken.py zuordnen && `+
   `python -B -c "import json,sys; z=json.load(open(sys.argv[1]+'/zuordnung.json')); b=open(sys.argv[1]+'/arbeitsblatt.md').read(); `+
   `print('STELLEN',len(z['stellen']),z['tiefe'],len(z['stellen'][1]['beste']),'Er spielt bestimmt' in b)" '${p}'`;
  return ['-c',`import subprocess,sys; sys.exit(subprocess.call(${JSON.stringify(sh)},shell=True))`]},
  d=>({MEINE_DIR:path.join(d,'meine'),MITDENKEN_DIR:path.join(d,'privat'),SF}));
 if(skip(t,r))return;
 assert.equal(r.code,0,r.log);
 assert.match(r.log,/nicht zugeordnet: mitdenken-20261219-0900-00000000 \((ValueError|\w*Error)\)/);
 assert.match(r.log,/zuordnen: 1 Arbeitsblätter geschrieben\.\nRC=1/);
 // Stockfish ohne Gedächtnis zwischen den Suchen: dieselbe Stellung kalt und nach einer anderen gleich bewertet
 const e=await lauf(()=>['-c','import sys; sys.path.insert(0,"tools"); import mitdenken as m\n'+
  'e=m.Engine(sys.argv[1],10); F="r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3"\n'+
  'a=e(F); e("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"); e(F,1,["f1c4"]); b=e(F); e.close(); print("GLEICH",a==b,a)',SF]);
 assert.equal(e.code,0,e.log);assert.match(e.log,/GLEICH True/);
 assert.match(r.log,/zugeordnet: mitdenken-20261220-1000-abcdef12 – 3 eigene Züge, 3 mit Gesagtem, 4 Sätze zugeordnet, 1 danach/);
 assert.match(r.log,/zuordnen: nichts zu tun \(1 Pakete schon zugeordnet\)\./);
 assert.match(r.log,/STELLEN 3 6 3 True/);
 const ohne=r.log.replace(/STELLEN.*/,'');
 assert.doesNotMatch(ohne,/Springer|e vier|Mal sehen|\/tmp|denken\//);
});
