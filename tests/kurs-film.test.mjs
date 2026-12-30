import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';
import {FOLGEN} from '../folgen.js';
import {Chess} from '../chess.js';
import {hash,norm} from '../voice.js';
import {kapitelmarken} from '../tools/kurs-meta.mjs';
import {FORMATE,argumente,zugzeile,folgenbilder,kursbilder,drehplan,dateiFuerURL,ladeStimme,pruefeVideo,concatListe,filmserver,GEGNERPFEIL} from '../tools/kurs-film.mjs';

const werte=JSON.parse(fs.readFileSync(new URL('../folgen-wert.json',import.meta.url)));
const F=FOLGEN[0],P=folgenbilder(F,werte);

test('Filmplanung: beide Formate mit echten Bewertungen und lückenlosen Kapitelzeiten',()=>{
 assert.deepEqual(FORMATE,{quer:{width:1920,height:1080},hoch:{width:1080,height:1920}});
 for(const format of ['quer','hoch']){
  const plan=drehplan(P,{format});assert.ok(plan.sekunden>30&&plan.sekunden<=180);
  assert.equal(plan.frames,plan.szenen.reduce((a,b)=>a+b.frames,0));
  assert.equal(plan.zeitleiste[0].t0,0);assert.equal(plan.zeitleiste.at(-1).t1,plan.sekunden);
  for(const [i,z]of plan.zeitleiste.entries()){
   assert.equal(z.nr,P[i].nr);assert.equal(z.k,P[i].k);assert.ok(z.t1>z.t0);
   if(i)assert.equal(z.t0,plan.zeitleiste[i-1].t1);
  }
  assert.ok(kapitelmarken(plan.zeitleiste).length>=3);
 }
 assert.deepEqual(P[0].wert.p>=0&&P[0].wert.p<=100,true);
 assert.throws(()=>folgenbilder(F,{}),/Bewertung fehlt/);
});
test('Frage: volle fünf Sekunden vor dem Lösungszug ohne verräterische Pfeile, danach Begründung',()=>{
 const zug=new Chess().move('e4'),b={nr:7,k:'Plan',fen:zug.after,zug,last:zug,h:[zug],a:[['e2','e4']],felder:['e4'],m:'!',
  frage:{q:'Wie besetzt du das Zentrum?'},text:'Der Bauer besetzt das Zentrum.',wert:{t:'+0,2',p:51},weiss:true};
 const plan=drehplan([b]);const [frage,antwort]=plan.szenen;
 assert.equal(frage.frames,150);assert.equal(frage.fen,zug.before);assert.equal(frage.zeile,'');assert.equal(frage.wert,null);
 assert.deepEqual(antwort.wert,b.wert);
 assert.equal(frage.last,null);assert.deepEqual(frage.a,[]);assert.deepEqual(frage.felder,[]);assert.equal(frage.m,'');
 assert.equal(frage.phase,'frage');assert.equal(frage.text,b.frage.q);assert.equal(frage.ton,null);
 assert.equal(antwort.phase,'antwort');assert.equal(antwort.fen,zug.after);assert.equal(antwort.text,b.text);
 assert.deepEqual(plan.zeitleiste.map(z=>z.nr),[7,7]);assert.equal(plan.zeitleiste[1].t0,5);
 // Steht davor der Zug des Gegners auf dem Brett, zeigt die Frage ihn als blauen Pfeil (nicht die Antwort).
 const c=new Chess();c.move('e4');const e5=c.move('e5'),sf3=c.move('Nf3');
 const vorher={nr:6,k:'Plan',fen:e5.after,last:e5,h:[],a:[['d2','d4']],felder:[],m:'',text:'Schwarz stellt sich in die Mitte.',wert:{t:'0,0',p:50},weiss:true};
 const q=drehplan([vorher,{...b,fen:sf3.after,zug:sf3,last:sf3,a:[['g1','f3']]}]).szenen[1];
 assert.equal(q.phase,'frage');assert.equal(q.last,e5);assert.deepEqual(q.a,[['e7','e5',GEGNERPFEIL]]);
 // Das Textbild davor steht in derselben Stellung: ohne Leiste und ohne Klartext („Matt in 1 für Weiß“), sonst verriete es die Frage.
 const mattVorher={...vorher,wert:{t:'M1',p:100,klar:'Matt in 1 für Weiß'}},vs=drehplan([mattVorher,{...b,fen:sf3.after,zug:sf3,last:sf3,a:[['g1','f3']]}]).szenen;
 assert.equal(vs[0].phase,'text');assert.equal(vs[0].wert,null);assert.equal(vs[0].text,vorher.text);assert.equal(mattVorher.wert.klar,'Matt in 1 für Weiß');
 assert.deepEqual(vs[2].wert,b.wert,'die Auflösung behält ihre Bewertung');
 // Andere Stellung davor (hier die Stellung vor 1…e5): die Bewertung bleibt.
 const anders={...mattVorher,fen:c.history({verbose:true})[0].after},va=drehplan([anders,{...b,fen:sf3.after,zug:sf3,last:sf3,a:[['g1','f3']]}]).szenen;
 assert.deepEqual(va[0].wert,mattVorher.wert);
 // Frage ohne Lösungszug (Antwort im nächsten Bild) in derselben Stellung wie das Textbild davor: ebenso ohne Bewertung.
 const fr={...mattVorher,nr:8,frage:{q:'Was spielt Weiß?',t:'Springer f3.'}},an={...b,nr:8,fen:sf3.after,zug:sf3,last:sf3,frage:null,antwort:true};
 const vf=drehplan([mattVorher,fr,an]).szenen;assert.equal(vf[1].phase,'frage');assert.equal(vf[0].wert,null);assert.deepEqual(vf[2].wert,b.wert);
 // Mehrere Textbilder in derselben Stellung vor der Frage (Einstieg m-f7-f2: Schritt 1 und 2, Frage in Schritt 3): alle ohne Bewertung.
 // Eine andere Stellung dazwischen beendet die Reihe; davor bleibt die Bewertung.
 const zwei=drehplan([anders,{...mattVorher,nr:5},{...mattVorher,nr:6,text:'Läuferspiel, vierter Zug.'},{...b,fen:sf3.after,zug:sf3,last:sf3,a:[['g1','f3']]}]).szenen;
 assert.deepEqual(zwei.map(x=>x.phase),['text','text','text','frage','antwort']);
 assert.deepEqual(zwei[0].wert,mattVorher.wert);assert.equal(zwei[1].wert,null);assert.equal(zwei[2].wert,null);
 assert.equal(plan.sekunden,10);
 assert.throws(()=>drehplan([{...b,zug:null}]),/Antwortbild/);
});
test('Filmplanung: Züge einer Folge ohne Satz laufen zügig (0,8 s je Halbzug), mit Satz bleibt die Lesezeit',()=>{
 const c=new Chess(),z=['d4','d5','Bf4','Nf6'].map(s=>c.move(s)),bild=(m,text)=>({nr:1,k:'Aufbau',fen:m.after,zug:m,last:m,h:[m],a:[],felder:[],m:'',text,wert:{t:'0,0',p:50},weiss:true});
 const s=drehplan([bild(z[0],''),bild(z[1],''),bild(z[2],''),bild(z[3],'Schwarz entwickelt den Springer, und Weiß hat seinen Läufer schon draußen.')]).szenen;
 assert.deepEqual(s.slice(0,3).map(x=>x.frames),[24,24,24]);assert.ok(s[3].frames>=60);
 // Das Kapitel bekommt trotzdem seine zehn Sekunden, aufgefüllt am letzten Bild.
 assert.equal(s.reduce((a,b)=>a+b.frames,0),300);assert.deepEqual(s.slice(0,3).map(x=>x.frames),[24,24,24]);
});
test('Filmplanung: Sprech- und Lesezeit werden nie für die Drei-Minuten-Grenze gekürzt',()=>{
 const kurz={...P[0],text:'Kurzer Satz.'};
 assert.equal(drehplan([kurz],{dauer:()=>12}).sekunden,13);
 const lang={...kurz,text:'Lesen '.repeat(500)};
 assert.ok(drehplan([lang],{format:'quer'}).sekunden>180);
 assert.throws(()=>drehplan([lang],{format:'hoch'}),/drei Minuten/);
 assert.throws(()=>drehplan([kurz],{dauer:()=>NaN}),/Sprechdauer/);
 assert.throws(()=>drehplan([]),/Keine Bilder/);
 assert.throws(()=>drehplan(P,{format:'rund'}),/Format/);
});
test('Zugzeile: keine Notation, nur der letzte Zug in Worten',()=>{
 const c=new Chess();for(const z of 'e4 e5 Nf3 Nc6 Bc4 Bc5'.split(' '))c.move(z);
 assert.equal(zugzeile(c.history({verbose:true})),'Schwarz: Läufer nach c5');
 c.move('O-O');assert.equal(zugzeile(c.history({verbose:true})),'Weiß rochiert kurz');
 const s=new Chess('4k3/8/8/8/8/8/8/R3K3 w Q - 0 1');s.move('O-O-O');assert.equal(zugzeile(s.history({verbose:true})),'Weiß rochiert lang');
 const x=new Chess('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1');x.move('exd5');assert.equal(zugzeile(x.history({verbose:true})),'Weiß: Bauer schlägt auf d5');
 const u=new Chess('8/4P3/8/8/8/8/k7/4K3 w - - 0 1');u.move('e8=Q');assert.equal(zugzeile(u.history({verbose:true})),'Weiß: Bauer nach e8, wird Dame');
 const m=new Chess('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1');m.move('Ra8#');assert.equal(zugzeile(m.history({verbose:true})),'Weiß: Turm nach a8, matt');
 const t=new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 0 1');t.move('Ra8+');assert.equal(zugzeile(t.history({verbose:true})),'Weiß: Turm nach a8, Schach');
 assert.equal(zugzeile([]),'');
});
test('CLI: explizite Stummwahl oder externer Export, gültige Kennung und geschützter Ausgabeort',()=>{
 assert.equal(argumente(['zeig-london-plan','--stumm','--format','hoch']).format,'hoch');
 assert.equal(argumente(['zeig-london-plan','--clips-dir','/tmp/stimme-b']).clipsDir,'/tmp/stimme-b');
 for(const a of [[],['../x','--stumm'],['x'],['x','--stumm','--clips-dir','/tmp/b'],['x','--stumm','--format','rund'],
  ['x','--stumm','--format'],['x','--stumm','--unbekannt'],['x','--stumm','--film-dir','.']])assert.throws(()=>argumente(a));
});
test('Render-Server: nur benötigte öffentliche Assets, keine freien Repositorypfade',()=>{
 for(const name of ['/tools/kurs-film.html','/board.js','/chess.js','/explain.js','/style.css','/pieces/wK.svg'])assert.ok(dateiFuerURL(name));
 for(const name of ['/','/AGENTS.md','/.env','/plan.bin','/profil.bin','/voice.js','/audio/index.json','/.cache/x','/_scratch/x',
  '/tools/../plan.bin','/%2e%2e/plan.bin','/pieces/../../plan.bin','/%E0%A4%A'])assert.equal(dateiFuerURL(name),null);
});
test('Stimme B: externer Packexport zerlegt Sätze und lehnt fehlende Clips und Pfadausbruch ab',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kf-stimme-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const index={stimme:'B',type:'audio/mp4',packs:['coach.bin'],clips:{[hash(norm('Dein König steht sicher.'))]:[0,2,4]}};
 fs.writeFileSync(path.join(dir,'coach.bin'),Buffer.from([9,9,1,2,3,4,9]));
 const write=()=>fs.writeFileSync(path.join(dir,'index.json'),JSON.stringify(index));write();
 const lesen=ladeStimme(dir,b=>b);
 assert.deepEqual(lesen('Dein König steht sicher.'),Buffer.from([1,2,3,4]));assert.equal(lesen('').length,0);
 assert.throws(()=>lesen('Hier fehlt ein Satz.'),/Clip fehlt/);
 index.clips[hash(norm('Dein König steht sicher.'))]=[0,2,99];write();assert.throws(()=>ladeStimme(dir,b=>b)('Dein König steht sicher.'),/außerhalb/);
 index.clips[hash(norm('Dein König steht sicher.'))]=[0,2,4];index.packs=['../fremd'];write();
 assert.throws(()=>ladeStimme(dir,b=>b)('Dein König steht sicher.'),/Ungültiger Name/);
 index.stimme='A';write();assert.throws(()=>ladeStimme(dir),/Stimme-B-Export/);
 assert.throws(()=>ladeStimme(new URL('../',import.meta.url).pathname),/außerhalb/);
});

test('Filmabnahme vor Ausgabe: Maße, Bildrate und echte Dauer müssen zur Zeitleiste passen',()=>{
 const probe={streams:[{codec_type:'video',width:1920,height:1080,r_frame_rate:'30/1'}],format:{duration:'146.0'}};
 assert.doesNotThrow(()=>pruefeVideo(probe,'quer',146));
 assert.throws(()=>pruefeVideo(probe,'hoch',146),/Maße/);
 assert.throws(()=>pruefeVideo({...probe,streams:[{...probe.streams[0],r_frame_rate:'25/1'}]},'quer',146),/Bildrate/);
 assert.throws(()=>pruefeVideo({...probe,format:{duration:'141.766667'}},'quer',146),/Filmdauer/);
 assert.throws(()=>pruefeVideo({...probe,format:{}},'quer',146),/Filmdauer/);
});

test('ffmpeg: variable Standzeiten ergeben exakt dieselbe Dauer wie die Zeitleiste',async t=>{
 const root='/tmp/schachcoach-kurse/film';fs.mkdirSync(root,{recursive:true});
 const dir=fs.mkdtempSync(path.join(root,'kf-zeit-test-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const lauf=(cmd,args)=>new Promise((resolve,reject)=>{
  const log=path.join(dir,cmd+'.log'),fd=fs.openSync(log,'w'),p=spawn(cmd,args,{stdio:['ignore',fd,fd]});fs.closeSync(fd);
  p.on('error',reject);p.on('exit',code=>code?reject(Error(cmd+': '+fs.readFileSync(log,'utf8'))):resolve(fs.readFileSync(log,'utf8')));
 });
 const bilder=[150,32,63,69].map((frames,i)=>({name:i+'.ppm',frames}));
 for(const [i,b]of bilder.entries())fs.writeFileSync(path.join(dir,b.name),Buffer.concat([Buffer.from('P6\n64 64\n255\n'),Buffer.alloc(64*64*3,i*60)]));
 fs.writeFileSync(path.join(dir,'liste.txt'),concatListe(bilder));
 const sek=bilder.reduce((a,b)=>a+b.frames,0)/30,video=path.join(dir,'film.mp4');
 try{
  await lauf('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',path.join(dir,'liste.txt'),'-r','30','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-t',String(sek),video]);
  const probe=JSON.parse(await lauf('ffprobe',['-v','error','-show_entries','format=duration','-of','json',video]));
  assert.ok(Math.abs(Number(probe.format.duration)-sek)<.001,`${probe.format.duration} statt ${sek}`);
 }catch(e){if(e.code==='ENOENT'){t.skip('ffmpeg/ffprobe fehlen');return}throw e}
});

for(const id of ['probe-e','probe-n']){
 const K=JSON.parse(fs.readFileSync(new URL('../kurse/'+id+'.json',import.meta.url)));
 const W=JSON.parse(fs.readFileSync(new URL('../kurse/'+id+'.wert.json',import.meta.url)));
 test('KU '+id+': getrennte Fragebilder, volle Zeiten, Bewertungen und stabile Kurzfassungslinks',()=>{
  const ganz=kursbilder(K,W),hoch=kursbilder(K,W,{format:'hoch'});
  for(const [format,P]of [['quer',ganz],['hoch',hoch]]){
   const plan=drehplan(P,{format});
   assert.equal(plan.szenen.length,P.length,'keine verdoppelten Fragen');
   assert.equal(plan.szenen.filter(b=>b.phase==='frage').length,P.filter(b=>b.frage).length);
   for(const [i,b]of plan.szenen.entries()){
    assert.equal(b.nr,P[i].nr);
    if(b.phase!=='frage'){
     let j=i;while(plan.szenen[j]?.phase==='text'&&plan.szenen[j].fen===b.fen)j++;
     const vorFrage=b.phase==='text'&&plan.szenen[j]?.phase==='frage'&&plan.szenen[j].fen===b.fen;
     if(vorFrage)assert.equal(b.wert,null,'Textbild vor der Frage in gleicher Stellung ohne Bewertung');else assert.ok(Number.isFinite(b.wert.p));continue}
    const antwort=plan.szenen[i+1];
    // Die offene Frage verrät nichts: keine Bewertung, und die Zeile nennt den Zug davor, nicht die Antwort.
    assert.equal(b.wert,null);assert.notEqual(b.zeile,antwort.zeile);assert.equal(b.zeile,zugzeile(antwort.h.slice(0,-1)));
    assert.equal(b.frage.nr,b.nr);assert.equal(b.frames,150);assert.equal(b.ton,null);
    // Nur der letzte Zug des Gegners als blauer Pfeil, nie der Lösungszug.
    const vor=antwort.h.at(-2);
    if(vor){assert.equal(b.last.to,vor.to);assert.deepEqual(b.a,[[vor.from,vor.to,GEGNERPFEIL]]);assert.notEqual(vor.color,b.fen.split(' ')[1])}
    else{assert.equal(b.last,null);assert.deepEqual(b.a,[])}
    assert.deepEqual(b.felder,[]);assert.equal(b.m,'');
    assert.equal(antwort.phase,'antwort');assert.equal(b.nr,antwort.nr);
    assert.equal(b.fen,antwort.zug.before);assert.equal(antwort.fen,antwort.zug.after);
    assert.equal(antwort.text,P[i].frage.t);assert.equal(antwort.ton,antwort.text);
   }
   assert.equal(plan.zeitleiste.at(-1).t1,plan.sekunden);
   if(format==='hoch')assert.ok(plan.sekunden<=180);
  }
  for(const b of hoch)assert.ok(ganz.some(g=>g.nr===b.nr&&g.fen===b.fen&&g.text===b.text),'Kurzbild gehört zum ursprünglichen Schritt');
  if(K.kurzfassung)assert.ok(hoch[0].nr>1);
  assert.throws(()=>kursbilder(K,{}),/Bewertung fehlt/);
  const frage=ganz.find(b=>b.frage);
  assert.throws(()=>drehplan([frage]),/Antwortbild/);
  const i=ganz.indexOf(frage);
  assert.throws(()=>drehplan([frage,{...ganz[i+1],nr:999}]),/Antwortbild/);
 });
}


test('Filmserver: parallele Tests erhalten eigene Loopback-Ports und laden nur Filmassets',async t=>{
 const server=[];
 t.after(async()=>{for(const srv of server)await new Promise(r=>srv.close(r))});
 server.push(await filmserver(0));
 server.push(await filmserver(0));
 assert.notEqual(server[0].address().port,server[1].address().port);
 for(const srv of server){
  assert.equal(srv.address().address,'127.0.0.1');
  const basis=`http://127.0.0.1:${srv.address().port}`;
  const seite=await fetch(basis+'/tools/kurs-film.html');
  assert.equal(seite.status,200);assert.match(await seite.text(),/Schachcoach/);
  const fremd=await fetch(basis+'/kurse.js');
  assert.equal(fremd.status,404);await fremd.text();
 }
});
