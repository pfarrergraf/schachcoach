// Spur MP.3: tools/mitdenken.py – reine Nachbearbeitung der Abschrift (ohne GPU, ohne Ton): Coach-/Lückenzeiten und
// Erfundenes in Stille verwerfen, Züge nur richtigstellen, wenn sie in der Stellung genau einen legalen Zug benennen.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {spawn} from 'node:child_process';
const ROOT=path.dirname(path.dirname(new URL(import.meta.url).pathname));

// spawnSync liefert in der Worker-Sandbox EPERM (tests/be-messung.test.mjs): spawn mit Dateiausgabe.
const PY='import sys,json; sys.path.insert(0,"tools"); import mitdenken as m\n'+
 'f=json.load(open(sys.argv[1],encoding="utf-8"))\n'+
 'print(json.dumps([m.nachbearbeite(c["woerter"],c["kopf"],c.get("sprache")) if "woerter" in c else m.stellung_bei(c["kopf"],c["ms"]) for c in f],ensure_ascii=False))';
async function lauf(faelle){
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'mp3-'));
 try{const ein=path.join(d,'ein.json'),log=path.join(d,'aus.log');fs.writeFileSync(ein,JSON.stringify(faelle));const fd=fs.openSync(log,'w');
  const r=await new Promise(res=>{const c=spawn('uv',['run','--offline','--no-project','--with','chess','python','-B','-c',PY,ein],
   {cwd:ROOT,stdio:['ignore',fd,fd]});c.on('error',e=>res({fehlt:e.code=='ENOENT'}));c.on('close',code=>res({code}))});
  fs.closeSync(fd);return {...r,log:fs.readFileSync(log,'utf8')}}
 finally{fs.rmSync(d,{recursive:true,force:true})}}

// Wörter mit Zeiten: je Wort 300 ms, 100 ms Abstand
const W=(text,ab=0)=>text.split(' ').map((w,i)=>({w,von:ab+i*400,bis:ab+i*400+300}));
const FEN0='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const FEN_E4E5='rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2';
const FEN_LONDON='r1bqkbnr/ppp2ppp/2n5/3pp3/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq e6 0 4';  // 1.d4 d5 2.Lf4 Sc6 3.e3 e5
const FEN_ROCH='r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 6 5'; // 4.O-O möglich
const FEN_SS='rnbqkbnr/pppppppp/8/8/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 0 1';          // zwei Springer können nach d2
const K=(vor,extra={})=>({v:1,fen:FEN0,zuege:[{ply:9,san:'Nf3',vor,t:1e6}],coach:[],luecken:[],...extra});

test('MP.3: Züge richtigstellen nur bei genau einem legalen Zug, sonst Wortlaut',async t=>{
 const r=await lauf([
  {kopf:K(FEN_E4E5),woerter:W('Jetzt Springer eff drei, der greift an.')},
  {kopf:K(FEN_LONDON),woerter:W('Läufer schlägt e fünf, dann mit d nimmt e5.')},
  {kopf:K(FEN_ROCH),woerter:W('Ich mache die kurze Rochade.')},
  {kopf:K(FEN_ROCH),woerter:W('Lange Rochade geht nicht.')},
  {kopf:K(FEN_ROCH),woerter:W('Dame h fünf und Dame d drei gehen nicht, also d drei.')},
  {kopf:K(FEN_SS),woerter:W('Springer d zwei oder Springer b d zwei.')},
  {kopf:K(FEN0),woerter:W('Er spielt sicher e fünf, ich e vier.')},
  {kopf:K(FEN_LONDON),woerter:W('Der Läufer auf c4 wäre schön, Lxe5 geht auch.')},
  {kopf:K(FEN_E4E5),woerter:W('Nf3 oder F6?')},
  {kopf:K(FEN0),woerter:W('Der Läufer kommt nach f vier, der Springer greift e vier an, sonst f vier.')},
  {kopf:K(FEN_ROCH),woerter:W('Jetzt die kurze Rorschade.')},
 ]);
 if(r.fehlt)return t.skip('uv fehlt');
 if(r.code&&/offline|cache|No solution/i.test(r.log))return t.skip('python-chess nicht im uv-Zwischenspeicher');
 assert.equal(r.code,0,r.log);const [a,b,c,d,e,f,g,h,i,j,k]=JSON.parse(r.log.trim().split('\n').pop()).map(x=>x.saetze[0]);
 assert.equal(a.text,'Jetzt Sf3, der greift an.');assert.equal(a.wortlaut,'Jetzt Springer eff drei, der greift an.');
 assert.deepEqual(a.zuege.map(z=>[z.san,z.uci,z.wortlaut,z.vor,z.von,z.bis]),[['Sf3','g1f3','Springer eff drei,',FEN_E4E5,400,1500]]);
 assert.deepEqual(b.zuege.map(z=>z.san),['Lxe5','dxe5']);assert.equal(b.text,'Lxe5, dann mit dxe5.');
 assert.equal(c.text,'Ich mache die O-O.');assert.deepEqual(c.zuege.map(z=>z.uci),['e1g1']);
 assert.equal(d.text,'Lange Rochade geht nicht.');assert.deepEqual(d.zuege,[]);        // nicht möglich: Wortlaut
 assert.deepEqual(e.zuege.map(z=>z.san),['d3']);                                       // „Dame d drei“ wird kein Bauernzug
 assert.equal(e.text,'Dame h fünf und Dame d drei gehen nicht, also d3.');
 assert.deepEqual(f.zuege.map(z=>z.san),['Sbd2']);assert.match(f.text,/^Springer d zwei oder Sbd2\.$/);  // mehrdeutig: Wortlaut
 assert.deepEqual(g.zuege.map(z=>z.san),['e4']);assert.equal(g.text,'Er spielt sicher e fünf, ich e4.'); // Gegnerzug: Wortlaut
 assert.deepEqual(h.zuege.map(z=>z.san),['Lxe5']);assert.match(h.text,/^Der Läufer auf c4 wäre schön, Lxe5 geht auch\.$/);
 assert.deepEqual(i.zuege.map(z=>z.san),['Sf3']);assert.equal(i.text,'Sf3 oder F6?');  // F6 allein: kein Bauernzug möglich
 // Läufer kann noch nicht nach f4; das Feld kurz nach einer Figur ist kein Bauernzug, erst das freistehende „f vier“
 assert.deepEqual(j.zuege.map(z=>z.san),['f4']);assert.equal(j.text,'Der Läufer kommt nach f vier, der Springer greift e vier an, sonst f4.');
 assert.deepEqual(k.zuege.map(z=>z.san),['O-O']);                                     // Hörfehler der Abschrift
});

test('MP.3: Coach, Lücken, Stille und Floskeln verwerfen; Stellung je Zeit',async t=>{
 const kopf={v:1,fen:FEN0,coach:[[5000,7000]],luecken:[[20000,22000]],
  zuege:[{ply:1,san:'e4',vor:FEN0,t:3000},{ply:2,san:'e5',vor:'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',t:4000}]};
 const woerter=[...W('Ich spiele e vier.',0),...W('Springer g fünf wäre gut.',5200),...W('Hallo hier.',20500),
  ...W('Untertitel im Auftrag des ZDF.',30000),...W('Danke danke danke danke danke.',40000),...W('Er droht etwas.',50000),
  ...W('Ganz leise erfunden',60000)];
 const sprache=[[0,2000],[5000,7000],[20000,22000],[30000,32000],[40000,42500],[50000,51500]];
 const r=await lauf([{kopf,woerter,sprache},{kopf,ms:0},{kopf,ms:3500},{kopf,ms:9000},{kopf:{...kopf,zuege:[]},ms:9000}]);
 if(r.fehlt)return t.skip('uv fehlt');
 if(r.code&&/offline|cache|No solution/i.test(r.log))return t.skip('python-chess nicht im uv-Zwischenspeicher');
 assert.equal(r.code,0,r.log);const [ab,s0,s1,s2,s3]=JSON.parse(r.log.trim().split('\n').pop());
 assert.deepEqual(ab.saetze.map(s=>s.text),['Ich spiele e4.','Er droht etwas.']);
 assert.deepEqual(ab.verworfen,{coach:5,luecken:2,stille:3,floskel:5,schleife:5});
 assert.equal(ab.woerter.length,7);assert.ok(ab.woerter.every(w=>Number.isInteger(w.von)&&Number.isInteger(w.bis)));
 assert.equal(s0,FEN0);assert.equal(s1,kopf.zuege[1].vor);
 assert.equal(s2,'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2');assert.equal(s3,FEN0);
});

// Befehl abschrift ohne GPU: ein Ersatz für kai schreibt roh.json wie der ASR-Schritt
test('MP.3: abschrift legt abschrift.json je Paket ab, überspringt Fertiges, meldet Fehler ohne Pfade',async t=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'mp3-ab-'));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));
 const P=path.join(d,'meine','denken','mitdenken-20261229-1430-abcd1234');fs.mkdirSync(P,{recursive:true});
 fs.writeFileSync(path.join(P,'kopf.json'),JSON.stringify(K(FEN_E4E5,{coach:[[3000,4000]]})));fs.writeFileSync(path.join(P,'ton.webm'),'x');
 const kai=path.join(d,'kai'),roh={modell:'test',woerter:[...W('Jetzt Springer eff drei.'),...W('Coach redet.',3000)],sprache:[[0,5000]]};
 fs.writeFileSync(kai,`#!/usr/bin/env python3\nimport sys,json,os\nif os.environ.get('KAI_FEHLER'): sys.exit('RuntimeError: kaputt in '+sys.argv[-1])\n`+
  `for j in json.load(open(sys.argv[-1])): open(j['aus'],'w').write(${JSON.stringify(JSON.stringify(roh))})\n`,{mode:0o755});
 const lauf2=(extra={})=>{const log=path.join(d,'l'+Math.random().toString(36).slice(2)),fd=fs.openSync(log,'w');
  return new Promise(res=>{const c=spawn('uv',['run','--offline','--no-project','--with','chess','python','-B','tools/mitdenken.py','abschrift'],
   {cwd:ROOT,env:{...process.env,MEINE_DIR:path.join(d,'meine'),MITDENKEN_KAI:kai,...extra},stdio:['ignore',fd,fd]});
   c.on('error',e=>{fs.closeSync(fd);res({fehlt:true})});c.on('close',code=>{fs.closeSync(fd);res({code,log:fs.readFileSync(log,'utf8')})})})};
 const f=await lauf2({KAI_FEHLER:'1'});if(f.fehlt)return t.skip('uv fehlt');
 if(f.code&&/offline|cache|No solution/i.test(f.log)&&!/fehlgeschlagen/.test(f.log))return t.skip('python-chess nicht im uv-Zwischenspeicher');
 assert.equal(f.code,1,f.log);assert.match(f.log,/Abschrift fehlgeschlagen: RuntimeError/);assert.ok(!f.log.includes(d),f.log);
 assert.ok(!fs.existsSync(path.join(P,'abschrift.json')));
 const r=await lauf2();assert.equal(r.code,0,r.log);assert.ok(!r.log.includes(d),r.log);
 assert.match(r.log,/abgeschrieben: mitdenken-20261229-1430-abcd1234 – 1 Sätze, 1 Züge erkannt; verworfen: coach 2/);
 const ab=JSON.parse(fs.readFileSync(path.join(P,'abschrift.json'),'utf8'));
 assert.equal(ab.modell,'test');assert.deepEqual(ab.saetze.map(s=>s.text),['Jetzt Sf3.']);
 assert.deepEqual(fs.readdirSync(path.join(d,'meine','denken')),['mitdenken-20261229-1430-abcd1234']);  // Auftrag aufgeräumt
 const z=await lauf2();assert.equal(z.code,0,z.log);assert.match(z.log,/nichts zu tun/);
});
