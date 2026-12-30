// KF.6: Kern im Film, Vertiefungshinweis, Statistiktafel, Falle, Muster, Merkspruch-Schlusstafel, Dauerziel.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bilder,wertVon} from '../kurse.js';
import {kapitelmarken} from '../tools/kurs-meta.mjs';
import {filmwert,kursbilder,drehplan,stattafel,statpfeile,STATFARBEN,dauerHinweis,kursdaten,argumente,serienauftraege,serie,standbildzeiten,serienkennung,filmuebersicht,mainstand,tonblob,stilleAus,tonbefund,tonpruefung} from '../tools/kurs-film.mjs';

const lies=n=>JSON.parse(fs.readFileSync(new URL('../kurse/'+n,import.meta.url)));
const K=lies('probe-e.json'),W=lies('probe-e.wert.json'),daten=kursdaten(K);

test('Kern: tiefer-Teil fehlt, an seiner Stelle zwei Sekunden Hinweis ohne eigenes Kapitel, Nummern wie im ganzen Kurs',()=>{
 const meldungen=[],P=kursbilder(K,W,{...daten,meldungen}),plan=drehplan(P);
 const tief=K.teile.findIndex(T=>T.tiefer);assert.ok(tief>0,'Probekurs hat einen tiefer-Teil');
 assert.equal(P.filter(b=>b.teil===tief).length,0);
 const ganz=bilder(K);
 for(const b of P.filter(b=>!b.tafel))assert.ok(ganz.some(g=>g.nr===b.nr&&g.fen===b.fen&&g.text===b.text),'Kernbild mit Nummer des ganzen Kurses');
 const v=plan.szenen.filter(b=>b.tafel==='vertiefung');assert.equal(v.length,1);
 assert.equal(v[0].frames,60);assert.equal(v[0].ton,null);assert.equal(v[0].phase,'vertiefung');
 assert.equal(v[0].text,`Vertiefung für Stufe ${K.teile[tief].stufe}: Link in der Beschreibung`);
 assert.deepEqual(v[0].a,[]);assert.equal(v[0].marke,'');
 const i=plan.szenen.indexOf(v[0]);assert.equal(v[0].k,plan.szenen[i-1].k);assert.equal(v[0].fen,plan.szenen[i-1].fen);
 assert.equal(v[0].vertiefung.nr,ganz.find(b=>b.teil===tief).nr);
 // Kapitelmarken bleiben gültig: keine Tafel wird zu einem zu kurzen eigenen Kapitel.
 const marken=kapitelmarken(plan.zeitleiste);
 assert.deepEqual(marken.map(m=>m.k),K.teile.filter(T=>!T.tiefer).map(T=>T.k));
 assert.ok(plan.zeitleiste.filter(z=>z.falle).length>0);
 assert.ok(!meldungen.some(m=>/Statistik|Merkspruch/.test(m)),meldungen.join('; '));
});

test('Merkspruch als Schlusstafel: genau drei Sekunden, quer und hochkant, ohne Ton und ohne Pfeile',()=>{
 const spruch=lies('probe-merksprueche.json')['probe-e'].text;
 for(const format of ['quer','hoch']){
  const plan=drehplan(kursbilder(K,W,{...daten,format}),{format,dauer:t=>t?4:0}),s=plan.szenen.at(-1);
  assert.equal(s.tafel,'merkspruch');assert.equal(s.phase,'merkspruch');assert.equal(s.text,spruch);
  assert.equal(s.frames,90);assert.equal(s.ton,null);assert.deepEqual(s.a,[]);assert.equal(s.k,plan.szenen.at(-2).k);
  assert.equal(plan.zeitleiste.at(-1).t1-plan.zeitleiste.at(-1).t0,3);
 }
 const meldungen=[],P=kursbilder(K,W,{meldungen});
 assert.ok(!P.some(b=>b.tafel==='merkspruch'));assert.ok(meldungen.some(m=>/Merkspruch fehlt/.test(m)));
});

test('Statistiktafel: höchstens drei Stufen in Dateireihenfolge mit Herkunft, Punkte aus Sicht des Lernenden ab 100 Partien je Zug, Züge als Pfeile, fehlende Stellung gemeldet',()=>{
 const ep='4k3/8/8/8/8/8/8/4K3 b - -';
 const st={stufen:[{k:'1400',art:'online'},{k:'2500+',art:'online'},{k:'GM',art:'brett'},{k:'2000',art:'online',quelle:'Probedaten'}],
  k:{[ep]:{GM:[40],'1400':[520,[['Kd7',0.314,0.5],['Kf7',0.22,0.48],['Ke7',0.12,0.55],['Kd8',0.1,0.5]]],'2500+':[1,[['Kf8',1,1]]],'2000':[300,[['Kf8',0.5,0.6]]]},leer:{}}};
 // Voreinstellung 1400, 2000, Großmeister; Großmeister hat unter 100 Partien, es gibt keine andere Stufe mit Zahlen, also bleibt er.
 assert.deepEqual(stattafel(st,ep,{seite:'w'}),[
  {stufe:'1400',herkunft:'Lichess online',partien:520,zuege:[{san:'Kd7',zug:'Kd7 31 %',farbe:STATFARBEN[1],punkte:'Weiß holt 50 %'},{san:'Kf7',zug:'Kf7 22 %',farbe:STATFARBEN[2],punkte:'Weiß holt 52 %'},{san:'Ke7',zug:'Ke7 12 %',farbe:STATFARBEN[3],punkte:''}]},
  {stufe:'Großmeister',herkunft:'am Brett',partien:40,zuege:[]},
  {stufe:'2000',herkunft:'Probedaten',partien:300,zuege:[{san:'Kf8',zug:'Kf8 50 %',farbe:STATFARBEN[0],punkte:'Weiß holt 40 %'}]}]);
 // Lernender zieht selbst: Punkte unverändert; Stufen des Schritts gehen vor, eine ohne Zahlen rückt hinter Stufen mit Zahlen.
 const selbst=stattafel(st,ep,{seite:'b',wahl:['2500+','1400']});
 assert.deepEqual(selbst.map(z=>z.stufe),['1400','2500+','2000']);assert.equal(selbst[0].zuege[0].punkte,'Schwarz holt 50 %');
 // Pfeile nur zur Stellung auf dem Brett: häufigster kräftig, die anderen blasser, Farbe wie in der Tafel.
 const tafel=stattafel(st,ep,{seite:'w'}),fen=ep+' 0 1';
 assert.deepEqual(statpfeile(tafel,ep,fen),[['e8','f8',STATFARBEN[0]],['e8','d7',STATFARBEN[1]+'8c'],['e8','f7',STATFARBEN[2]+'8c'],['e8','e7',STATFARBEN[3]+'8c']]);
 assert.deepEqual(statpfeile(tafel,ep,'4k3/8/8/8/8/8/8/4K3 w - - 0 1'),[]);
 assert.equal(stattafel(st,'y'),null);assert.equal(stattafel(null,ep),null);
 assert.equal(stattafel(st,'leer'),null,'leerer Eintrag zählt als fehlend');
 // Echte Daten: jede Zeile trägt die Herkunft, Großmeister nur am Brett, nie mehr als drei Zeilen.
 const echt=JSON.parse(fs.readFileSync(new URL('../kurse/stufen.json',import.meta.url))),ek=Object.keys(echt.k).find(e=>echt.k[e].GM&&echt.k[e]['1400']?.[1]);
 const zeilen=stattafel(echt,ek);assert.ok(zeilen.length<=3);assert.ok(zeilen.every(z=>z.herkunft===(z.stufe==='Großmeister'?'am Brett':'Lichess online')));
 const P=kursbilder(K,W,daten),b=P.find(b=>b.stat);
 assert.ok(b.statTafel.length>=2&&b.statTafel.length<=3);assert.equal(b.statTafel[0].stufe,'1400');
 assert.ok(b.statTafel.every(z=>z.zuege.every(x=>!x.punkte||x.punkte.startsWith(K.seite==='b'?'Schwarz holt':'Weiß holt'))));
 assert.ok(b.a.length>=1,'Züge der Tafel als Pfeile');
 const plan=drehplan(P),s=plan.szenen.find(x=>x.stat);
 assert.ok(s.frames>=60+b.statTafel.length*45,'Tafel bekommt Lesezeit je Zeile');
 const meldungen=[],ohne=kursbilder(K,W,{...daten,stufen:{k:{}},meldungen});
 assert.equal(ohne.find(b=>b.stat).statTafel,null);assert.ok(meldungen.some(m=>/keine Statistik/.test(m)));
});

test('Falle und Muster: Kennzeichen mit Seite, Musterzeile mit Titel des Musterkurses',()=>{
 const P=kursbilder(K,W,daten),f=P.filter(b=>b.falle);
 assert.ok(f.length);assert.ok(f.every(b=>b.marke==='Falle · Weiß stellt sie'));
 assert.ok(P.filter(b=>!b.falle).every(b=>b.marke===''));
 assert.equal(daten.musterTitel['probe-m'],lies('probe-m.json').titel);
 const mit=P.filter(b=>!b.tafel&&(b.muster?.length||b.frage?.muster?.length));
 assert.ok(mit.length);assert.ok(mit.every(b=>b.musterZeile==='Muster: '+lies('probe-m.json').titel));
 assert.ok(P.filter(b=>(!b.muster?.length&&!b.frage?.muster?.length)||b.tafel).every(b=>b.musterZeile===''));
 // Ohne Musterdatei: Kennung ohne Vorsilbe, nie leer.
 const teil=structuredClone(K);teil.teile[0].muster=['m-griechisches-geschenk'];
 assert.equal(kursbilder(teil,W)[0].musterZeile,'Muster: griechisches geschenk');
});

test('Musterzeile: nur am markierten Teil oder Schritt, ohne Übertrag auf Nachbarteile und Tafeln',()=>{
 const kurs=structuredClone(K);kurs.teile[4].muster=['probe-m'];
 for(const format of ['quer','hoch']){
  const P=kursbilder(kurs,W,{...daten,format});
  for(const b of P){
   const bezug=!b.tafel&&(b.teil===4||b.muster?.includes('probe-m')||b.frage?.muster?.includes('probe-m'));
   assert.equal(b.musterZeile,bezug?'Muster: '+lies('probe-m.json').titel:'',`${format}, Teil ${b.teil}, Schritt ${b.nr}`);
  }
  if(format==='quer')assert.equal(P[0].musterZeile,'');
  assert.ok(P.some(b=>b.musterZeile),'markierte Schritte bleiben auch in der Kurzfassung sichtbar');
  assert.ok(P.filter(b=>b.frage?.muster?.length).every(b=>b.musterZeile),'Verweis an der Frage gilt vor und nach der Antwort');
 }
 // Der echte London-Kurs nennt das Muster kursweit und am betreffenden Fallenteil, nicht beim Aufbau.
 const L=lies('e-london.json'),P=kursbilder(L,lies('e-london.wert.json'),kursdaten(L));
 assert.equal(P[0].musterZeile,'');
 assert.ok(P.some(b=>b.musterZeile&&b.k==='Das griechische Geschenk'));
 assert.ok(P.filter(b=>!b.tafel).every(b=>Boolean(b.musterZeile)===Boolean(b.muster?.length||b.frage?.muster?.length||L.teile[b.teil].muster?.length)));
});

test('Dauer: Kern quer unter 8 oder über 15 Minuten wird gemeldet, hochkant nicht; --plan ohne Ton',()=>{
 assert.match(dauerHinweis(479),/kürzer als 8 Minuten/);assert.equal(dauerHinweis(479.6),'Kern dauert 7:59 min, kürzer als 8 Minuten');assert.equal(dauerHinweis(480),null);assert.equal(dauerHinweis(900),null);
 assert.match(dauerHinweis(901),/länger als 15 Minuten/);assert.equal(dauerHinweis(960,'quer','eroeffnung'),null);assert.match(dauerHinweis(961,'quer','eroeffnung'),/länger als 16 Minuten/);assert.match(dauerHinweis(901,'quer','endspiel'),/15 Minuten/);assert.equal(dauerHinweis(100,'hoch'),null);
 assert.match(drehplan(kursbilder(K,W,daten)).meldungen[0],/kürzer als 8 Minuten/);
 assert.equal(argumente(['probe-e','--plan']).plan,true);
});

test('Serie: Kurse aus dem Index nacheinander auf dem Spurport, ein Fehler hält die anderen nicht auf',async()=>{
 const a=serienauftraege(['--stumm'],()=>['n-a','n-b']);
 assert.deepEqual(a.map(x=>x.id+'.'+x.format),['n-a.quer','n-a.hoch','n-b.quer','n-b.hoch']);
 assert.deepEqual(a[1].args,['n-a','--format','hoch','--stumm']);
 assert.deepEqual(serienauftraege(['n-x','--stumm'],()=>{throw Error('Index nicht lesen')}).map(x=>x.id),['n-x','n-x']);
 assert.ok(serienauftraege([],()=>['n-a'],{stimmeDir:'/tmp/kf-kein-ton'}).every(a=>a.args.includes('--stumm')));
 assert.throws(()=>serienauftraege(['--stumm','--format','quer'],()=>['n-a']),/immer quer und hochkant/);
 assert.throws(()=>serienauftraege(['n-a','n-a','--stumm']),/doppelte/);
 const fs2=await import('node:fs'),os=await import('node:os'),path=await import('node:path');
 const tmp=fs2.mkdtempSync(path.join(os.tmpdir(),'kf-serie-'));let laufen=0,hoechst=0;const meta=[];
 try{
  const r=await serie(['n-turmmatt','n-lucena','--stumm'],{kennung:null,stand:null,pruefen:null,index:()=>['n-x','n-lucena'],
   einzeln:async args=>{laufen++;hoechst=Math.max(hoechst,laufen);await new Promise(r=>setTimeout(r,20));laufen--;
    if(args[0]==='n-lucena'&&args[2]==='hoch')throw Error('Hochkant länger als drei Minuten.');
    const z=path.join(tmp,args[0]+'.'+args[2]+'.json');fs2.writeFileSync(z,JSON.stringify([{nr:0,k:'A',t0:0,t1:5,frage:true},{nr:0,k:'A',t0:5,t1:9},{nr:1,k:'A',t0:9,t1:12,tafel:'merkspruch'}]));
    return {video:z.replace('.json','.mp4'),zeitleiste:z,sekunden:12,meldungen:[]}},
   meta:async args=>{meta.push(args.join(' '))},bilder:(video,zeit)=>standbildzeiten(zeit).map(([n])=>n),
   uebersicht:async(out,ids,{schon})=>{meta.push('uebersicht '+ids.join(',')+' '+[...schon].join(','))}});
  assert.equal(hoechst,1);
  assert.deepEqual(r.map(x=>x.fehler?'Fehler':x.standbilder.join('+')),['einstieg+frage+antwort+merkspruch','einstieg+frage+antwort+merkspruch','einstieg+frage+antwort+merkspruch','Fehler']);
  assert.match(r[3].fehler,/drei Minuten/);assert.equal(meta.length,4);assert.ok(meta.includes('n-lucena --format quer'));
  assert.equal(meta[3],'uebersicht n-x,n-lucena,n-turmmatt n-turmmatt.quer,n-turmmatt.hoch,n-lucena.quer');
 }finally{fs2.rmSync(tmp,{recursive:true,force:true})}
 assert.deepEqual(standbildzeiten([{nr:0,k:'A',t0:0,t1:5,frage:true},{nr:0,k:'A',t0:5,t1:9},{nr:1,k:'A',t0:9,t1:12,tafel:'merkspruch'}]),[['einstieg',2.5],['frage',2.5],['antwort',6],['merkspruch',10.5]]);
 assert.deepEqual(standbildzeiten([{nr:0,k:'A',t0:0,t1:4},{nr:1,k:'A',t0:4,t1:10,stat:true},{nr:2,k:'B',t0:10,t1:12,stat:true}]),[['einstieg',2],['statistik',7]]);
 assert.deepEqual(standbildzeiten([{nr:0,k:'A',t0:0,t1:5}]),[['einstieg',2.5]]);assert.deepEqual(standbildzeiten([]),[]);
});

test('Serie: Kurston je Kurs automatisch, unveränderte Filme werden übersprungen',async()=>{
 const fs2=await import('node:fs'),os=await import('node:os'),path=await import('node:path');
 const tmp=fs2.mkdtempSync(path.join(os.tmpdir(),'kf-serie2-')),stimme=path.join(tmp,'stimme');
 fs2.mkdirSync('/tmp/schachcoach-kurse/film',{recursive:true});const film=fs2.mkdtempSync('/tmp/schachcoach-kurse/film/kf-serie2-');
 fs2.mkdirSync(path.join(stimme,'n-a'),{recursive:true});fs2.writeFileSync(path.join(stimme,'n-a','index.json'),'{}');
 try{
  const a=serienauftraege([],()=>['n-a','n-b'],{stimmeDir:stimme});
  assert.deepEqual(a[0].args,['n-a','--format','quer','--clips-dir',path.join(stimme,'n-a')]);
  assert.deepEqual(a[3].args,['n-b','--format','hoch','--stumm']);
  assert.ok(serienauftraege(['--stumm'],()=>['n-a'],{stimmeDir:stimme}).every(x=>!x.args.includes('--clips-dir')));
  assert.throws(()=>serienauftraege(['../x'],()=>[],{stimmeDir:stimme}),/Aufruf/);
  let k='v1';const gerendert=[];
  const lauf=()=>serie(['n-a','--stumm','--film-dir',film],{kennung:()=>k,stand:id=>({['kurse/'+id+'.json']:'b'+k}),pruefen:()=>({ok:true}),meta:async()=>{},bilder:()=>[],uebersicht:async()=>[],
   einzeln:async args=>{gerendert.push(args[2]);const z=path.join(film,args[0]+'.'+args[2]);
    fs2.writeFileSync(z+'.mp4','film');fs2.writeFileSync(z+'.json','[]');return {video:z+'.mp4',zeitleiste:z+'.json',sekunden:3,meldungen:[]}}});
  let r=await lauf();assert.deepEqual(gerendert,['quer','hoch']);assert.ok(r.every(x=>!x.uebersprungen&&!x.fehler));
  const marke=JSON.parse(fs2.readFileSync(path.join(film,'n-a.hoch.render.json'),'utf8'));
  assert.deepEqual(marke.blobs,{'kurse/n-a.json':'bv1',ton:null});assert.deepEqual(marke.pruefung,{ok:true});
  r=await lauf();assert.equal(gerendert.length,2);assert.ok(r.every(x=>x.uebersprungen&&x.sekunden===3));
  fs2.writeFileSync(path.join(film,'n-a.hoch.mp4'),'anderer film');
  r=await lauf();assert.deepEqual(gerendert,['quer','hoch','hoch']);
  k='v2';r=await lauf();assert.equal(gerendert.length,5);
  await assert.rejects(serie(['n-a','--stumm'],{parallel:2}),/nacheinander/);
 }finally{fs2.rmSync(tmp,{recursive:true,force:true});fs2.rmSync(film,{recursive:true,force:true})}
});

test('Serie: danach Metadaten aller vorhandenen Filme und Filmübersicht neu',async()=>{
 const fs2=await import('node:fs'),path=await import('node:path');
 fs2.mkdirSync('/tmp/schachcoach-kurse/film',{recursive:true});const film=fs2.mkdtempSync('/tmp/schachcoach-kurse/film/kf-uebersicht-');
 try{
  for(const f of ['quer','hoch']){fs2.writeFileSync(path.join(film,'n-a.'+f+'.mp4'),'film');
   fs2.writeFileSync(path.join(film,'n-a.'+f+'.json'),JSON.stringify([{nr:0,k:'A',t0:0,t1:4},{nr:1,k:'A',t0:4,t1:f==='quer'?61.5:30}]))}
  fs2.writeFileSync(path.join(film,'n-c.quer.json'),'[]');// Zeitleiste ohne Film zählt nicht
  fs2.mkdirSync(path.join(film,'standbilder'));
  for(const n of ['n-a.quer.einstieg.png','n-a.quer.frage.png','n-a.hoch.einstieg.png','n-ab.quer.einstieg.png'])fs2.writeFileSync(path.join(film,'standbilder',n),'');
  const meta=[];
  const r=await filmuebersicht(film,['n-a','n-b','n-c'],{schon:new Set(['n-a.quer']),meta:async args=>{meta.push(args.join(' '))},
   tonspur:v=>v.endsWith('quer.mp4')});
  assert.deepEqual(meta,['n-a --format hoch --film-dir '+film]);
  const datei=JSON.parse(fs2.readFileSync(path.join(film,'uebersicht.json'),'utf8'));
  assert.deepEqual(datei,r);
  assert.deepEqual(r.map(x=>x.id+'.'+x.format+(x.fehlt?' fehlt':'')),['n-a.quer','n-a.hoch','n-b.quer fehlt','n-b.hoch fehlt','n-c.quer fehlt','n-c.hoch fehlt']);
  assert.deepEqual(r[0],{id:'n-a',format:'quer',video:'n-a.quer.mp4',sekunden:61.5,ton:true,meta:'meta/n-a.quer.txt',standbilder:['standbilder/n-a.quer.einstieg.png','standbilder/n-a.quer.frage.png']});
  assert.equal(r[1].ton,false);assert.equal(r[1].sekunden,30);assert.deepEqual(r[1].standbilder,['standbilder/n-a.hoch.einstieg.png']);
  // Fehler beim Metadatenlauf eines Films bricht die Übersicht nicht ab, sondern steht am Eintrag.
  const r2=await filmuebersicht(film,['n-a'],{meta:async()=>{throw Error('Merkspruch fehlt')},tonspur:()=>null});
  assert.equal(r2[0].metaFehler,'Merkspruch fehlt');assert.equal(r2[0].ton,null);
  await assert.rejects(filmuebersicht(film,['../x']),/Aufruf/);
 }finally{fs2.rmSync(film,{recursive:true,force:true})}
});

test('Merksprüche anderer Kurse: weder Abbruch der main-Prüfung noch veraltete Renderkennung, der eigene Spruch schon',async()=>{
 const os=await import('node:os'),path=await import('node:path');
 const K={id:'n-a',merksatz:'n-a'},spr=(eigen,fremd)=>JSON.stringify({'n-a':{text:eigen,fuer:'n-a'},'n-b':{text:fremd,fuer:'n-b'}});
 const main={'kurse/n-a.json':'aaa','kurse/n-a.wert.json':'www','kurse/merksprueche.json':'mmm'},hier={...main,'kurse/merksprueche.json':'neu'};
 const blob=args=>args[0]==='hash-object'?hier[args[2]]??null:main[args[3].slice(args[3].indexOf(':')+1)]??null;
 const datei=inhalt=>({blob,zeige:f=>f.endsWith('merksprueche.json')?spr('Alt','Alt'):JSON.stringify(K),lies:f=>f.endsWith('merksprueche.json')?inhalt:JSON.stringify(K)});
 assert.deepEqual(mainstand('n-a',datei(spr('Alt','Neu'))),hier);
 assert.throws(()=>mainstand('n-a',datei(spr('Neu','Alt'))),/merksprueche.json \(Worktree neu, main mmm\)/);
 // Weicht schon der Kurs ab, bleibt auch die Merkspruchzeile in der Meldung.
 assert.throws(()=>mainstand('n-a',{...datei(spr('Alt','Neu')),blob:a=>a[0]==='hash-object'&&a[2]==='kurse/n-a.json'?'alt':blob(a)}),/n-a.json \(Worktree alt.*merksprueche.json/);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kf-spruch-'));
 try{
  for(const f of ['n-opposition.json','n-opposition.wert.json'])fs.copyFileSync(new URL('../kurse/'+f,import.meta.url),path.join(dir,f));
  const echt=lies('merksprueche.json'),schreib=o=>fs.writeFileSync(path.join(dir,'merksprueche.json'),JSON.stringify(o));
  const kennung=()=>serienkennung({args:['n-opposition','--format','quer','--stumm']},{kurseDir:dir});
  schreib(echt);const vorher=kennung();
  schreib({...echt,'n-neu':{text:'Ein neuer Spruch eines anderen Kurses.',fuer:'n-neu'}});assert.equal(kennung(),vorher);
  schreib({...echt,'n-opposition':{...echt['n-opposition'],text:'Geänderter eigener Spruch.'}});assert.notEqual(kennung(),vorher);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});

test('Serie: Kurs, Bewertung und Merksprüche müssen dem Stand auf main entsprechen, sonst bricht sie vor dem ersten Film ab',async()=>{
 const main={'kurse/n-a.json':'aaa','kurse/n-a.wert.json':'www','kurse/merksprueche.json':'mmm'};let hier={...main};
 const blob=args=>args[0]==='hash-object'?hier[args[2]]??null:main[args[3].slice(args[3].indexOf(':')+1)]??null;
 assert.deepEqual(mainstand('n-a',{blob}),main);
 hier={...main,'kurse/n-a.json':'alt12345678'};
 assert.throws(()=>mainstand('n-a',{blob}),/Kurs n-a weicht vom Stand auf main ab: kurse\/n-a.json \(Worktree alt12345, main aaa\)\. Erst main hereinholen/);
 hier={...main};delete hier['kurse/merksprueche.json'];
 assert.throws(()=>mainstand('n-a',{blob}),/merksprueche.json \(Worktree fehlt, main mmm\)/);
 assert.throws(()=>mainstand('n-neu',{blob}),/n-neu.json \(Worktree fehlt, main fehlt\)/);
 assert.throws(()=>mainstand('../x',{blob}),/Aufruf/);
 // Echtes Git: hash-object im Worktree und der Blob im Commit stimmen für einen eingecheckten Kurs überein.
 const echt=mainstand('n-turmmatt',{ref:'HEAD'});assert.ok(Object.values(echt).every(h=>/^[0-9a-f]{40}$/.test(h)));
 let gerendert=0;
 await assert.rejects(serie(['n-a','n-b','--stumm'],{kennung:null,pruefen:null,stand:id=>{if(id==='n-b')throw Error('Kurs n-b weicht vom Stand auf main ab');return {}},
  einzeln:async()=>{gerendert++},meta:async()=>{},bilder:()=>[],uebersicht:async()=>[]}),/n-b weicht/);
 assert.equal(gerendert,0);
});

test('Ton-Index als Git-Blob-Hash',async()=>{
 const os=await import('node:os'),path=await import('node:path');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kf-tonblob-'));
 try{fs.writeFileSync(path.join(dir,'index.json'),'{"stimme":"B","type":"audio/mp4","packs":[],"clips":{}}');
  const {execFileSync}=await import('node:child_process');
  assert.equal(tonblob(dir),execFileSync('git',['hash-object','--no-filters',path.join(dir,'index.json')],{encoding:'utf8'}).trim());
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});

test('Tonprüfung: Tonspur, Ton- gleich Bildlänge, längste Stille, jede gesprochene Szene hörbar; Ergebnis in render.json',async()=>{
 // Zeitleiste trägt die Sprechdauer nur mit Ton; stumm bleibt sie wie bisher.
 const P=kursbilder(K,W,{...daten,meldungen:[]});
 assert.ok(!drehplan(P).zeitleiste.some(z=>'ton' in z));
 const mitTon=drehplan(P,{dauer:t=>t?2:0}).zeitleiste;assert.ok(mitTon.some(z=>z.ton===2)&&mitTon.every(z=>!z.tafel&&!z.frage||!z.ton));
 const log='[silencedetect @ 0x1] silence_start: -0.02\n[silencedetect @ 0x1] silence_end: 1.5 | silence_duration: 1.52\nx\n[silencedetect @ 0x1] silence_start: 8';
 assert.deepEqual(stilleAus(log,10),[[0,1.5],[8,10]]);assert.deepEqual(stilleAus('',4),[]);
 const zl=[{nr:0,k:'A',t0:0,t1:4,ton:3},{nr:1,k:'A',t0:4,t1:9,frage:true},{nr:2,k:'A',t0:9,t1:12,ton:2}];
 const st=(v,a)=>[{codec_type:'video',duration:String(v)},...a==null?[]:[{codec_type:'audio',duration:String(a)}]];
 let b=tonbefund({streams:st(12,12.02),stille:[[3.2,9.1]],zeitleiste:zl});
 assert.equal(b.ok,true,b.fehler.join());assert.equal(b.laengsteStille,5.9);assert.equal(b.szenen,2);assert.deepEqual(b.stummeSzenen,[]);
 b=tonbefund({streams:st(12,12.02),stille:[[3.2,11.8]],zeitleiste:zl});assert.deepEqual(b.stummeSzenen,[2]);assert.match(b.fehler.join(),/Nr\. 2/);
 assert.match(tonbefund({streams:st(12,10),stille:[],zeitleiste:zl}).fehler.join(),/Tonlänge 10 s weicht von der Bildlänge 12 s ab/);
 assert.deepEqual(tonbefund({streams:st(12),zeitleiste:zl}).fehler,['Tonspur fehlt.']);
 assert.match(tonbefund({streams:st(12,12),zeitleiste:[]}).fehler.join(),/keine gesprochene Szene/);
 b=tonbefund({streams:st(12),zeitleiste:[],stumm:true});assert.equal(b.ok,true);assert.equal(b.laengsteStille,null);
 assert.match(tonbefund({streams:st(12,12),zeitleiste:[],stumm:true}).fehler.join(),/Stummer Film hat eine Tonspur/);
 // Echter Kurzfilm: 1 s Ton, 3 s Stille, 1 s Ton.
 const {execFileSync}=await import('node:child_process'),os=await import('node:os'),path=await import('node:path');
 try{execFileSync('ffmpeg',['-version'],{stdio:'ignore'})}catch{console.log('# ffmpeg fehlt: echter Kurzfilm übersprungen');return}
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kf-ton-')),video=path.join(tmp,'f.mp4');
 try{
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','lavfi','-i','color=c=black:s=64x64:r=30:d=5','-f','lavfi','-i',
   "aevalsrc='if(lt(t,1)+gte(t,4),0.5*sin(2*PI*440*t),0)':s=48000:d=5",'-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','-shortest',video]);
  const z=[{nr:0,k:'A',t0:0,t1:2,ton:1},{nr:1,k:'A',t0:2,t1:5,ton:2.5}];
  b=tonpruefung(video,z);assert.equal(b.tonspur,true);assert.ok(Math.abs(b.ton-5)<.1&&Math.abs(b.bild-5)<.1,JSON.stringify(b));
  assert.ok(b.laengsteStille>2.7&&b.laengsteStille<3.3,String(b.laengsteStille));assert.deepEqual(b.stummeSzenen,[]);assert.equal(b.ok,true,b.fehler.join());
  b=tonpruefung(video,[{nr:0,k:'A',t0:0,t1:2,ton:1},{nr:1,k:'A',t0:1.5,t1:5,ton:2}]);assert.deepEqual(b.stummeSzenen,[1]);assert.equal(b.ok,false);
  // In der Serie landet der Befund in render.json; ein roter Befund macht den Eintrag rot.
  fs.mkdirSync('/tmp/schachcoach-kurse/film',{recursive:true});const film=fs.mkdtempSync('/tmp/schachcoach-kurse/film/kf-ton-');
  try{
   const r=await serie(['n-a','--stumm','--film-dir',film],{kennung:()=>'k',stand:()=>({}),meta:async()=>{},bilder:()=>[],uebersicht:async()=>[],
    einzeln:async args=>{const n=path.join(film,args[0]+'.'+args[2]);fs.copyFileSync(video,n+'.mp4');fs.writeFileSync(n+'.json','[]');return {video:n+'.mp4',zeitleiste:n+'.json',sekunden:5,meldungen:[]}}});
   assert.match(r[0].fehler,/Tonprüfung: Stummer Film hat eine Tonspur/);
   const marke=JSON.parse(fs.readFileSync(path.join(film,'n-a.quer.render.json'),'utf8'));
   assert.equal(marke.pruefung.ok,false);assert.equal(marke.pruefung.tonspur,true);
  }finally{fs.rmSync(film,{recursive:true,force:true})}
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
});

test('kf-film8: Bewertung ohne Schachzeichen, „M8“ an der Leiste, Klartext für die Zugzeile, Tablebase-Gewinn ohne Zahl',()=>{
 const start='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',matt='rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
 assert.deepEqual(filmwert(1e4-80,start),{t:'M8',p:100,klar:'Matt in 8 für Weiß'});
 assert.deepEqual(filmwert(1e4-120,start),{t:'M12',p:100,klar:'Matt in 12 für Weiß'});
 assert.deepEqual(filmwert(-(1e4-10),start),{t:'M1',p:0,klar:'Matt in 1 für Schwarz'});
 assert.deepEqual(filmwert(-1e4,matt),{t:'Matt',p:0});
 assert.deepEqual(filmwert(1e4,start),{t:'Sieg',p:100,klar:'Weiß gewinnt'});
 assert.deepEqual(filmwert(-1e4,start),{t:'Sieg',p:0,klar:'Schwarz gewinnt'});
 assert.equal(filmwert(130,start).t,'+1,3');assert.equal(filmwert(130,start).klar,undefined);assert.equal(filmwert(0,start).t,'0,0');
 // Echte Kurse in beiden Formaten: nirgends „#“; London hat Engine-Matt, Lucena Tablebase-Gewinn; offene Fragen ohne Leiste und Klartext.
 const ids=JSON.parse(fs.readFileSync(new URL('../kurse/index.json',import.meta.url))).map(e=>e.id??e).filter(id=>fs.existsSync(new URL('../kurse/'+id+'.wert.json',import.meta.url)));
 assert.ok(ids.includes('e-london')&&ids.includes('n-lucena'));
 const t=new Set;
 for(const id of ids){const L=lies(id+'.json'),WL=lies(id+'.wert.json');
  for(const format of ['quer','hoch'])for(const s of kursbilder(L,WL,{...kursdaten(L),format})){
   if(!s.wert)continue;assert.ok(!s.wert.t.includes('#'),id+': '+s.wert.t);if(Math.abs(wertVon(WL,s.fen))>9000)assert.match(s.wert.t,/^(M\d+|Matt|Sieg)$/,id);t.add(id+':'+s.wert.t.replace(/\d+/,'N'))}}
 assert.ok(t.has('e-london:MN')&&t.has('n-lucena:Sieg'),[...t].join());
 const L=lies('e-london.json'),fragen=drehplan(kursbilder(L,lies('e-london.wert.json'),kursdaten(L))).szenen.filter(s=>s.phase==='frage');
 assert.ok(fragen.length>0&&fragen.every(s=>s.wert===null));
});
