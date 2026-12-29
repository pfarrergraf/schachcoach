// Spur MP.5: tools/mitdenken.py pruefen – die Antwort der Einordnung gegen zuordnung.json prüfen (Zitat wörtlich, Züge
// möglich, Engine-Aussage stimmig, Schweigen nie einordnen), Angenommenes zu `denken` zusammenfassen und über meine.py ins
// Profil legen. Erfundene zuordnung.json, ohne Stockfish und GPU.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {spawn} from 'node:child_process';
const ROOT=path.dirname(path.dirname(new URL(import.meta.url).pathname));

async function lauf(args,env=()=>({}),vor=()=>{}){
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'mp5-'));
 try{vor(d);const log=path.join(d,'aus.log');const fd=fs.openSync(log,'w');
  const r=await new Promise(res=>{const c=spawn('uv',['run','--offline','--no-project','--with','chess','python','-B',...args(d)],
   {cwd:ROOT,stdio:['ignore',fd,fd],env:{...process.env,...env(d)}});c.on('error',e=>res({fehlt:e.code=='ENOENT'}));c.on('close',code=>res({code}))});
  fs.closeSync(fd);const dateien={};
  for(const f of ['angenommen.json','pruefung.json'])for(const p of ['paket-1','paket-2']){const q=path.join(d,'meine','denken',p,f);if(fs.existsSync(q))dateien[p+'/'+f]=JSON.parse(fs.readFileSync(q,'utf8'))}
  for(const f of ['denken/denken.json','profil.json']){const q=path.join(d,'meine',f);if(fs.existsSync(q))dateien[f]=JSON.parse(fs.readFileSync(q,'utf8'))}
  return {...r,log:fs.readFileSync(log,'utf8'),dateien}}
 finally{fs.rmSync(d,{recursive:true,force:true})}}
const skip=(t,r)=>r.fehlt?t.skip('uv fehlt'):(r.code&&/offline|cache|No solution/i.test(r.log))?t.skip('python-chess nicht im uv-Zwischenspeicher'):false;
const py=(code,ein)=>lauf(d=>{const f=path.join(d,'ein.json');fs.writeFileSync(f,JSON.stringify(ein));return ['-c','import sys,json; sys.path.insert(0,"tools"); import mitdenken as m\nein=json.load(open(sys.argv[1],encoding="utf-8"))\n'+code,f]});

const F0='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const F2='rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const F4='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
const MATT='rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';  // Weiß ist matt: Stelle ohne Engine-Befund
const S=(id,von,wortlaut,text=wortlaut)=>({id,von,bis:von+900,wortlaut,text,zuege:[],waehrend_gegner:false});
// 1.e4 e5 2.Sf3 Sc6 3.Lb5 – wie MP.4; Stelle 2 verliert viel (Sc3 wäre +3,00), Dh4 droht ernst; Stelle 3 still
const Z={v:1,id:'x1',art:'spiel',beginn:'2026-12-20T10:00:00Z',seite:'w',ergebnis:null,tiefe:9,stellen:[
 {nr:1,ply:0,zugnr:1,fen:F0,zug:'e4',uci:'e2e4',t:5000,bedenkzeit:5000,gegner_t:null,
  beste:[{san:'e4',uci:'e2e4',cp:30},{san:'d4',uci:'d2d4',cp:25},{san:'c4',uci:'c2c4',cp:20}],cp_zug:30,verlust_cp:0,verlust:0,
  drohung:{san:'e5',uci:'e7e5',cp:20,gewinn:0,ernst:false},
  saetze:[S('s1',1000,'Ich fange   mit e vier an.','Ich fange mit e4 an.')]},
 {nr:2,ply:2,zugnr:2,fen:F2,zug:'Sf3',uci:'g1f3',t:15000,bedenkzeit:5000,gegner_t:8000,
  beste:[{san:'Sc3',uci:'b1c3',cp:300},{san:'Lc4',uci:'f1c4',cp:250},{san:'d3',uci:'d2d3',cp:200}],cp_zug:-150,verlust_cp:450,verlust:39.3,
  drohung:{san:'Dh4',uci:'d8h4',cp:-400,gewinn:30.2,ernst:true},
  saetze:[S('s2',9000,'Springer f drei, aber Läufer c vier wäre auch gut.'),S('s3',12000,'Er droht nichts.')]},
 {nr:3,ply:4,zugnr:3,fen:F4,zug:'Lb5',uci:'f1b5',t:30000,bedenkzeit:10000,gegner_t:20000,
  beste:[{san:'Lc4',uci:'f1c4',cp:60},{san:'d4',uci:'d2d4',cp:50},{san:'Lb5',uci:'f1b5',cp:40}],cp_zug:-200,verlust_cp:260,verlust:12,
  drohung:null,saetze:[]}],
 nachher:[S('s4',31000,'Mal sehen, was er macht.')]};
const GUT={v:1,paket:'paket-1',stellen:[
 {nr:1,zug:'e4',ursachen:[{art:'richtig_gedacht',satz:'s1',zitat:'mit e vier'}],besser:null,satz:'Guter Start, e5 kommt oft.'},
 {nr:2,zug:'Sf3',ursachen:[{art:'nicht_getraut',satz:'s2',zitat:'Läufer c vier wäre auch gut'},{art:'nicht_gesehen',satz:'s3',zitat:'Er droht nichts.'}],
  besser:'Lc4',satz:'Lc4 war besser, und Dh4 drohte.'}]};
const mit=(f)=>{const a=structuredClone(GUT);f(a);return a};
const st=(a,nr)=>a.stellen.find(s=>s.nr==nr);

test('MP.5: pruefe nimmt eine stimmige Antwort an und weist jeden Regelbruch mit Grund zurück',async t=>{
 const FAELLE=[
  ['gut',GUT,[]],
  ['Leerraum im Zitat egal',mit(a=>st(a,1).ursachen[0].zitat='  mit e   vier '),[]],
  ['ursachen leer erlaubt',mit(a=>{st(a,1).ursachen=[]}),[]],
  ['Version',{...GUT,v:2},['Version fehlt oder ist nicht 1']],
  ['Paket',{...GUT,paket:'anderes'},['Paketname passt nicht']],
  ['falscher Zug',mit(a=>st(a,2).zug='Sc3'),['2:zug ist nicht der gespielte Zug']],
  ['Zug englisch geht auch',mit(a=>st(a,2).zug='Nf3'),[]],
  ['Bruchstück',mit(a=>st(a,1).ursachen[0].zitat='ange mi'),['1:richtig_gedacht: Zitat steht nicht wörtlich im Wortlaut von s1']],
  ['nur aus gelesen',mit(a=>st(a,1).ursachen[0].zitat='mit e4 an'),['1:richtig_gedacht: Zitat steht nicht wörtlich im Wortlaut von s1']],
  ['Zitat leer',mit(a=>st(a,1).ursachen[0].zitat=' '),['1:richtig_gedacht: Zitat steht nicht wörtlich im Wortlaut von s1']],
  ['fremder Satz',mit(a=>st(a,1).ursachen[0].satz='s3'),['1:richtig_gedacht: Satz gehört nicht zu dieser Stelle']],
  ['Satz von nachher',mit(a=>st(a,1).ursachen[0].satz='s4'),['1:richtig_gedacht: Satz gehört nicht zu dieser Stelle']],
  ['drei Ursachen',mit(a=>st(a,2).ursachen.push({art:'ohne_plan',satz:'s2',zitat:'Springer f drei'})),['2:mehr als zwei Ursachen']],
  ['unbekannte Art',mit(a=>st(a,1).ursachen[0].art='pech'),['1:unbekannte Ursache']],
  ['Art doppelt',mit(a=>st(a,2).ursachen[1]={art:'nicht_getraut',satz:'s3',zitat:'droht'}),['2:Ursache nicht_getraut doppelt']],
  ['besser = gespielt',mit(a=>st(a,2).besser='Sf3'),['2:besser ist der gespielte Zug']],
  ['besser nicht unter beste',mit(a=>st(a,2).besser='h3'),['2:besser ist keiner der besten Engine-Züge']],
  ['besser geht nicht',mit(a=>st(a,2).besser='Sd5'),['2:besser geht in der Stellung nicht']],
  ['besser bringt nicht mehr',mit(a=>st(a,1).besser='d4'),['1:besser bringt laut Engine nicht mehr als der gespielte Zug']],
  ['nicht_getraut ohne besser',mit(a=>{st(a,2).besser=null;st(a,2).satz='Hier drohte Dh4.'}),['2:nicht_getraut ohne besser']],
  ['richtig_gedacht bei Verlust',mit(a=>st(a,2).ursachen[1]={art:'richtig_gedacht',satz:'s3',zitat:'droht'}),['2:richtig_gedacht bei Verlust ab 10']],
  ['nicht_gesehen ohne Anlass',mit(a=>st(a,1).ursachen[0].art='nicht_gesehen'),['1:nicht_gesehen ohne Drohung und ohne Verlust']],
  ['stille Stelle eingeordnet',mit(a=>a.stellen.push({nr:3,zug:'Lb5',ursachen:[{art:'nicht_gesehen',satz:'s1',zitat:'Ich'}],besser:null,satz:'x'})),
   ['3:Stelle ohne Gesagtes eingeordnet (Schweigen heißt nichts gesagt)']],
  ['Stelle fehlt',mit(a=>a.stellen.pop()),['2:Stelle mit Gesagtem fehlt']],
  ['Stelle doppelt',mit(a=>a.stellen.push(structuredClone(a.stellen[0]))),['1:Stelle doppelt']],
  ['keine solche Stelle',mit(a=>a.stellen.push({...a.stellen[0],nr:9})),['9:keine solche Stelle']],
  ['satz fehlt',mit(a=>st(a,1).satz=''),['1:satz fehlt']],
  ['satz englisch',mit(a=>st(a,2).satz='Nc3 war besser.'),['2:satz nennt einen Zug, der in der Stellung nicht geht oder nicht deutsch ist']],
  ['satz unmöglicher Zug',mit(a=>st(a,2).satz='Lxf7 ging.'),['2:satz nennt einen Zug, der in der Stellung nicht geht oder nicht deutsch ist']],
  ['satz mit Feld und Rochade',mit(a=>st(a,1).satz='Das Feld e5 ist wichtig, bald kommt Sf3 und O-O… nein, erst e4.'),
   ['1:satz nennt einen Zug, der in der Stellung nicht geht oder nicht deutsch ist']],
 ];
 const r=await py('aus=[]\nfor name,a,_ in ein["faelle"]:\n aus.append([name,[f"{n}:{g}" if n is not None else g for n,g in m.pruefe(ein["z"],a,"paket-1")]])\n'+
  // Stelle ohne Engine-Befund (Partie zu Ende): besser muss null sein, Engine-Regeln entfallen
  'zm={"v":1,"beginn":None,"stellen":[{"nr":1,"fen":ein["matt"],"zug":"Kf2","uci":"e1f2","saetze":[{"id":"s1","wortlaut":"Ich bin matt.","text":"Ich bin matt."}]}],"nachher":[]}\n'+
  'for b in (None,"Kf2"):\n aus.append(["matt "+str(b),[f"{n}:{g}" for n,g in m.pruefe(zm,{"v":1,"paket":"p","stellen":[{"nr":1,"zug":"Kf2","ursachen":[{"art":"richtig_gedacht","satz":"s1","zitat":"matt"}],"besser":b,"satz":"Schade."}]},"p")]])\n'+
  'print(json.dumps(aus,ensure_ascii=False))',{z:Z,matt:MATT,faelle:FAELLE});
 if(skip(t,r))return;
 assert.equal(r.code,0,r.log);const aus=JSON.parse(r.log.trim().split('\n').pop());
 FAELLE.forEach(([name,,soll],i)=>assert.deepEqual(aus[i][1],soll,name));  // O-O geht in der Startstellung nicht, das Feld e5 zählt nicht
 // Matt-Stelle: Kf2 ist dort gar nicht möglich, das prüft schon zug; besser verlangt einen Engine-Befund
 const [m0,m1]=aus.slice(FAELLE.length);
 assert.deepEqual(m0[1],['1:zug ist nicht der gespielte Zug']);
 assert.ok(m1[1].includes('1:besser ohne Engine-Befund (Partie zu Ende)'),JSON.stringify(m1));
});

test('MP.5: zusammenfassen – Muster erst ab drei Belegen, Stellen mit erster Ursache, Zitat und Tag',async t=>{
 const an=(tag,arten)=>({v:1,paket:'p',tag,stellen:[{nr:1,fen:F2,zug:'Sf3',besser:'Lc4',verlust:39.3,
  ursachen:arten.map(a=>({art:a,satz:'s2',zitat:'Läufer c vier'})),satz:'Lc4 war besser.'},
  {nr:2,fen:F0,zug:'e4',besser:null,verlust:0,ursachen:[],satz:'Gut.'}]});
 const r=await py('print(json.dumps([m.zusammenfassen(ein[:2]),m.zusammenfassen(ein)],ensure_ascii=False))',
  [an('2026-12-21',['nicht_getraut','richtig_gedacht']),an('2026-12-20',['nicht_getraut']),an('2026-12-22',['nicht_getraut','falsch_bewertet'])]);
 if(skip(t,r))return;
 assert.equal(r.code,0,r.log);const [zwei,drei]=JSON.parse(r.log.trim().split('\n').pop());
 assert.equal(zwei.partien,2);assert.deepEqual(zwei.ursachen,[],'zwei Belege sind noch kein Muster');
 assert.equal(drei.partien,3);assert.equal(drei.v,1);
 assert.deepEqual(drei.ursachen.map(u=>[u.art,u.n]),[['nicht_getraut',3]]);assert.match(drei.ursachen[0].satz,/traust dich/);
 assert.equal(drei.stellen.length,3,'Stellen ohne Ursache fehlen');
 assert.deepEqual(drei.stellen.map(s=>s.tag),['2026-12-20','2026-12-21','2026-12-22']);
 assert.deepEqual(Object.keys(drei.stellen[0]),['fen','zug','besser','ursache','gesagt','satz','tag']);
 assert.deepEqual(drei.stellen[0],{fen:F2,zug:'Sf3',besser:'Lc4',ursache:'nicht_getraut',gesagt:'Läufer c vier',satz:'Lc4 war besser.',tag:'2026-12-20'});
});

const PAKET=(d,name,antwort,roh=false)=>{const p=path.join(d,'meine','denken',name);fs.mkdirSync(p,{recursive:true});
 fs.writeFileSync(path.join(p,'zuordnung.json'),JSON.stringify(Z));
 if(antwort)fs.writeFileSync(path.join(p,'antwort.json'),roh?antwort:JSON.stringify({...antwort,paket:name}))};
test('MP.5: pruefen – angenommen.json, Gründe in pruefung.json, denken.json ins Profil, kein Zitat in der Ausgabe',async t=>{
 const r=await lauf(()=>['tools/mitdenken.py','pruefen'],d=>({MEINE_DIR:path.join(d,'meine'),MITDENKEN_DIR:path.join(d,'privat')}),d=>{
  PAKET(d,'paket-1','```json\n'+JSON.stringify(GUT)+'\n```',true);                  // Codezaun wird abgestreift
  PAKET(d,'paket-2',mit(a=>st(a,1).ursachen[0].zitat='ange mi'));                    // zurückgewiesen
  fs.writeFileSync(path.join(d,'meine','profil.json'),JSON.stringify({v:1,stand:{partien:1}}))});
 if(skip(t,r))return;
 assert.equal(r.code,1,r.log);
 const an=r.dateien['paket-1/angenommen.json'];
 assert.ok(an,r.log);assert.equal(an.tag,'2026-12-20');
 assert.deepEqual(an.stellen.map(s=>[s.nr,s.zug,s.besser,s.ursachen.map(u=>u.art)]),[[1,'e4',null,['richtig_gedacht']],[2,'Sf3','Lc4',['nicht_getraut','nicht_gesehen']]]);
 assert.equal(r.dateien['paket-1/pruefung.json'].angenommen,true);
 assert.ok(!r.dateien['paket-2/angenommen.json']);
 assert.deepEqual(r.dateien['paket-2/pruefung.json'],{v:1,angenommen:false,gruende:[{nr:1,grund:'richtig_gedacht: Zitat steht nicht wörtlich im Wortlaut von s1'}]});
 const dk=r.dateien['denken/denken.json'];assert.equal(dk.partien,1);assert.equal(dk.stellen.length,2);
 assert.deepEqual(r.dateien['profil.json'].denken,dk,'denken liegt im Profil');assert.deepEqual(r.dateien['profil.json'].stand,{partien:1});
 assert.match(r.log,/angenommen: paket-1 – 2 Stellen, 3 Ursachen/);assert.match(r.log,/zurückgewiesen: paket-2 – 1 Gründe/);
 assert.match(r.log,/pruefen: 1 angenommen, 1 zurückgewiesen\./);assert.match(r.log,/ins Profil gelegt/);
 for(const geheim of ['e vier','Läufer c vier','droht nichts','ange mi','Lc4 war besser'])assert.ok(!r.log.includes(geheim),'Ausgabe enthält '+geheim);
});

test('MP.5: pruefen – kaputte Antwort wird zurückgewiesen statt abzubrechen, geänderte Antwort neu geprüft',async t=>{
 const r=await lauf(d=>{fs.writeFileSync(path.join(d,'gut.json'),JSON.stringify(GUT));
   return ['-c','import sys,subprocess,time,shutil; a=[sys.executable,"-B","tools/mitdenken.py","pruefen"]\n'+
    'r1=subprocess.run(a).returncode; r2=subprocess.run(a).returncode; time.sleep(0.05)\n'+
    'shutil.copyfile(sys.argv[1],sys.argv[2]); r3=subprocess.run(a).returncode; print("rc",r1,r2,r3)',
    path.join(d,'gut.json'),path.join(d,'meine','denken','paket-1','antwort.json')]},
  d=>({MEINE_DIR:path.join(d,'meine'),MITDENKEN_DIR:path.join(d,'privat')}),d=>{
   PAKET(d,'paket-1',mit(a=>st(a,1).ursachen[0].art=['x']));PAKET(d,'paket-2',GUT)});
 if(skip(t,r))return;
 assert.match(r.log,/zurückgewiesen: paket-1 – 1 Gründe\n  Antwort: Antwort fehlerhaft \(TypeError\)/,r.log);
 assert.match(r.log,/angenommen: paket-2/,'das andere Paket läuft weiter');
 assert.match(r.log,/pruefen: 0 angenommen, 0 zurückgewiesen\./,'zweiter Lauf: nichts Neues');
 assert.match(r.log,/rc 1 0 0/);assert.equal(r.dateien['paket-1/pruefung.json'].angenommen,true,'korrigierte Antwort ohne --neu geprüft');
 assert.equal(r.dateien['denken/denken.json'].partien,2);
});

test('MP.5: pruefen mit Antwortdatei – Paket aus dem Feld paket, Zurückweisung lässt Angenommenes stehen',async t=>{
 const r=await lauf(d=>{fs.writeFileSync(path.join(d,'falsch.json'),JSON.stringify(mit(a=>st(a,2).besser='h3')));
   fs.writeFileSync(path.join(d,'gut.json'),JSON.stringify(GUT));
   return ['-c','import sys,subprocess; a=[sys.executable,"-B","tools/mitdenken.py","pruefen"]\n'+
    'r1=subprocess.run(a+[sys.argv[1]]).returncode; r2=subprocess.run(a+[sys.argv[2]]).returncode; print("rc",r1,r2)',
    path.join(d,'gut.json'),path.join(d,'falsch.json')]},
  d=>({MEINE_DIR:path.join(d,'meine'),MITDENKEN_DIR:path.join(d,'privat')}),d=>PAKET(d,'paket-1',null));
 if(skip(t,r))return;
 assert.match(r.log,/rc 0 1/,r.log);
 assert.ok(r.dateien['paket-1/angenommen.json'],'erste Antwort angenommen und nach der Zurückweisung noch da');
 assert.equal(r.dateien['paket-1/pruefung.json'].angenommen,false);
 assert.match(r.log,/Stelle 2: besser ist keiner der besten Engine-Züge/);
 assert.match(r.log,/kommt beim nächsten „meine.py profil“ ins Profil/,'ohne profil.json nichts anlegen');assert.ok(!r.dateien['profil.json']);
});

test('MP.5: meine.py profil übernimmt denken beim Neubau',async t=>{
 // Profilbau mit Platzhaltern für die Auswertung: es geht nur darum, dass denken den Neubau übersteht
 const r=await lauf(d=>['-c','import sys,json; sys.path.insert(0,"tools"); import meine as m\n'+
  'm.read_ana=lambda:[{"at":0,"rows":[],"t":"blitz"}]\n'+
  'for f in ("kennzahlen","verlauf","aufgaben_auswerten","lehrreichste","messung"): setattr(m,f,lambda *a,f=f: {"dt":[]} if f=="messung" else [])\n'+
  'm.profil_bauen=lambda g,h:({},[],[]); m.schwarm_karten=lambda g:([],None,{}); m.teilcode=lambda p:""\n'+
  'm.cmd_profil(None); print(json.dumps(json.load(open(m.PROF,encoding="utf8")).get("denken")))'],
  d=>({MEINE_DIR:path.join(d,'meine')}),d=>{fs.mkdirSync(path.join(d,'meine','denken'),{recursive:true});
   fs.writeFileSync(path.join(d,'meine','denken','denken.json'),JSON.stringify({v:1,partien:4,ursachen:[],stellen:[]}))});
 if(skip(t,r))return;
 assert.equal(r.code,0,r.log);assert.deepEqual(JSON.parse(r.log.trim().split('\n').pop()),{v:1,partien:4,ursachen:[],stellen:[]});
});
