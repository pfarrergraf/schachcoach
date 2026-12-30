import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {reihenplan,reihendateien,segmentprobe,segmentformat,main} from '../tools/kurs-film.mjs';

const sha='a'.repeat(64);
const kurs=(id,rang)=>({id,rang,titel:id,art:'endspiel',gruppe:'Bauernendspiele',stand:'geprueft'});
function quelle(sekunden=20.25){
 return {film:{sekunden,sha256:sha},ansage:{sekunden:1.75,sha256:sha,stimme:'B'},kennung:sha,
  bericht:{kennung:sha,blobs:{'kurse/test.json':'blob',ton:'tonblob'},ergebnis:{sekunden},pruefung:{ok:true,tonspur:true,bild:sekunden,ton:sekunden}},
  zeit:[{nr:1,k:'Frage',phase:'frage',t0:0,t1:5,ton:0},{nr:1,k:'Antwort',phase:'antwort',t0:5,t1:sekunden,ton:3}]};
}
test('Reihe: Rangfolge, Kapitel ab Ansage und Szenen um tatsächliche Segmentdauer verschieben',()=>{
 const index=[kurs('b',2),kurs('a',1),{...kurs('matt',0),gruppe:'Grundmatts'},{...kurs('offen',3),stand:'entwurf'}];
 const quellen={a:quelle(60.25),b:quelle(20.5)},vorher=JSON.stringify({index,quellen});
 const p=reihenplan(index,quellen);
 assert.deepEqual(p.segmente.map(s=>[s.id,s.art]),[['a','ansage'],['a','film'],['b','ansage'],['b','film']]);
 assert.equal(p.sekunden,84.25);
 assert.deepEqual(p.kapitel.map(k=>[k.t0,k.marke]),[[0,'0:00'],[62,'1:02']]);
 assert.equal(p.kapitel[1].url,'https://pfarrergraf.github.io/schachcoach/#kurs=b');
 assert.deepEqual(p.zeitleiste.map(z=>[z.t0,z.t1]),[[0,1.75],[1.75,6.75],[6.75,62],[62,63.75],[63.75,68.75],[68.75,84.25]]);
 assert.equal(p.zeitleiste[4].phase,'frage');assert.equal(p.zeitleiste[4].ton,0);
 assert.equal(p.segmente[1].blobs.ton,'tonblob');assert.equal(p.segmente[0].sha256,sha);
 assert.equal(JSON.stringify({index,quellen}),vorher);
});
test('Reihe: echte Indexauswahl enthält genau die sieben geplanten Bauernendspiele',()=>{
 const index=JSON.parse(fs.readFileSync(new URL('../kurse/index.json',import.meta.url)));
 const quellen=Object.fromEntries(index.map(k=>[k.id,quelle()]));
 assert.deepEqual(reihenplan(index,quellen).kapitel.map(k=>k.id),[
  'n-opposition','n-schluesselfelder','n-quadrat','n-sechste','n-halten','n-fern','n-reserve-tempo']);
});
test('Reihe: fehlende, stumme, veraltete oder widersprüchliche Quellen zurückweisen',()=>{
 const falsch=[
  q=>{delete q.film},q=>{delete q.ansage},q=>{q.ansage.stimme='A'},q=>{q.film.sha256='leer'},
  q=>{q.ansage.sekunden=NaN},q=>{q.film.sekunden=-1},q=>{q.kennung='b'.repeat(64)},
  q=>{delete q.bericht},q=>{q.bericht.blobs.ton=null},q=>{q.bericht.pruefung.ok=false},
  q=>{q.bericht.pruefung.tonspur=false},q=>{q.bericht.pruefung.ton=0},
  q=>{q.bericht.pruefung.bild+=1},q=>{q.bericht.pruefung.ton+=1},q=>{q.bericht.ergebnis.sekunden+=1},
  q=>{q.zeit=[]},q=>{q.zeit[0].t0=.1},q=>{q.zeit[1].t0=6},q=>{q.zeit[1].t0=4},
  q=>{q.zeit[1].t1=NaN},q=>{q.zeit[1].t1-=1}
 ];
 assert.throws(()=>reihenplan([kurs('a',1)],{}),/a: Quelle fehlt/);
 for(const aendern of falsch){const q=quelle();aendern(q);assert.throws(()=>reihenplan([kurs('a',1)],{a:q}),/a:/)}
});
test('Reihe: keine mehrdeutige Auswahl und keine zu kurzen YouTube-Kapitel',()=>{
 assert.throws(()=>reihenplan([],{}),/Keine geprüften/);
 for(const index of [[kurs('a',1),kurs('a',2)],[kurs('a',1),kurs('b',1)],[kurs('../a',1)],[kurs('a',NaN)]]){
  assert.throws(()=>reihenplan(index,{}),/Kurskennung\/Rang/);
 }
 const q=quelle(6);q.ansage.sekunden=1;
 assert.throws(()=>reihenplan([kurs('a',1)],{a:q}),/Letztes Kapitel/);
 assert.throws(()=>reihenplan([kurs('a',1),kurs('b',2)],{a:q,b:quelle()}),/zehn Sekunden/);
});

function formatprobe(dauer){
 return {format:{duration:String(dauer)},startpaket:{flags:'K__',pts_time:'0',dts_time:'-0.066667'},streams:[
  {codec_type:'video',duration:String(dauer),codec_name:'h264',codec_tag_string:'avc1',profile:'High',level:40,width:1920,height:1080,pix_fmt:'yuv420p',r_frame_rate:'30/1',time_base:'1/15360',sample_aspect_ratio:'1:1',field_order:'progressive',extradata_hash:'SHA256:'+sha},
  {codec_type:'audio',duration:String(dauer),codec_name:'aac',codec_tag_string:'mp4a',profile:'LC',sample_rate:'48000',channels:1,channel_layout:'mono',time_base:'1/48000',extradata_hash:'SHA256:'+sha}
 ]};
}
function dateiprobe(t){
 const basis='/tmp/schachcoach-kurse/film';fs.mkdirSync(basis,{recursive:true});
 const dir=fs.mkdtempSync(path.join(basis,'reihe-test-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const name=path.join(dir,'a.quer'),ansagen=path.join(dir,'ansagen.json'),q=quelle();
 const schreiben=(f,o)=>fs.writeFileSync(f,JSON.stringify(o));
 fs.writeFileSync(name+'.mp4','Film-Inhalt');fs.writeFileSync(path.join(dir,'a-ansage.mp4'),'Ansage-Inhalt');
 schreiben(ansagen,{v:1,stimme:'B',segmente:{a:'a-ansage.mp4'}});schreiben(name+'.json',q.zeit);
 q.bericht.dateien=[name+'.mp4',name+'.json'].map(f=>{const s=fs.statSync(f);return [s.size,s.mtimeMs]});
 schreiben(name+'.render.json',q.bericht);
 const aufrufe=[],opt={filmDir:dir,stimmeDir:path.join(dir,'stimme'),ansagen,index:[kurs('a',1)]};
 const deps={stand:id=>aufrufe.push(['stand',id]),kennung:a=>{aufrufe.push(['kennung',a]);return sha},probe:f=>{
  aufrufe.push(['probe',f]);const dauer=f.endsWith('a-ansage.mp4')?1.75:20.25;
  return formatprobe(dauer);
 }};
 return {dir,name,ansagen,opt,deps,aufrufe,schreiben};
}
test('Dateiaufrufer: echte Dateien hashen, frisch messen und Renderkennung mit Stimme-B-Export prüfen',async t=>{
 const f=dateiprobe(t),p=await reihendateien(f.opt,f.deps);
 assert.equal(p.sekunden,22);assert.equal(p.codecGeprueft,true);
 for(const s of p.segmente)assert.equal(s.sha256,createHash('sha256').update(fs.readFileSync(s.datei)).digest('hex'));
 assert.deepEqual(f.aufrufe.filter(a=>a[0]==='probe').map(a=>a[1]),[f.name+'.mp4',path.join(f.dir,'a-ansage.mp4')]);
 assert.equal(f.aufrufe.filter(a=>a[0]==='kennung').length,2);
 assert.deepEqual(f.aufrufe.find(a=>a[0]==='kennung')[1].args,['a','--format','quer','--clips-dir',path.join(f.dir,'stimme/a')]);
 assert.deepEqual(f.aufrufe[0],['stand','a']);
});
test('Dateiaufrufer: ersetzte Dateien und veraltete Kennungen nicht mit altem Tonbericht übernehmen',async t=>{
 const f=dateiprobe(t);
 fs.appendFileSync(f.name+'.mp4','ersetzt');
 await assert.rejects(reihendateien(f.opt,f.deps),/seit Tonprüfung geändert/);
 f.deps.kennung=()=> 'b'.repeat(64);
 await assert.rejects(reihendateien(f.opt,f.deps),/Renderbericht ist veraltet/);
});
test('Dateiaufrufer: Ansagen fehlen, falsche Stimme und ungültige Auswahl früh zurückweisen',async t=>{
 const f=dateiprobe(t);
 for(const [a,fehler] of [[{v:1,stimme:'A',segmente:{a:'a.mp4'}},/stimme:B/],[{v:1,stimme:'B',segmente:{}},/Ansagesegment fehlt/]]){
  f.schreiben(f.ansagen,a);await assert.rejects(reihendateien(f.opt,f.deps),fehler);
 }
 await assert.rejects(reihendateien({...f.opt,index:[kurs('../fremd',1)]},f.deps),/Kurskennung/);
 assert.deepEqual(f.aufrufe,[]);
});
test('Dateiaufrufer: fehlende Spuren, ungleiche oder fehlende Dauern abweisen',async t=>{
 const f=dateiprobe(t);
 for(const [p,fehler] of [
  [{format:{duration:'20.25'},streams:[{codec_type:'video',duration:'20.25'}]},/Bild- und eine Tonspur/],
  [{format:{duration:'N/A'},streams:[]},/Segmentdauer fehlt/],
  [{format:{duration:'20.25'},streams:[{codec_type:'video',duration:'20.25'},{codec_type:'audio',duration:'19'}]},/Spurdauer/]
 ])await assert.rejects(reihendateien(f.opt,{...f.deps,probe:()=>p}),fehler);
});
test('Dateiaufrufer: Änderungen während der Messung oder Hashprüfung erkennen',async t=>{
 const f=dateiprobe(t),probe=f.deps.probe;
 f.deps.probe=datei=>{const p=probe(datei);fs.appendFileSync(f.ansagen,' ');return p};
 await assert.rejects(reihendateien(f.opt,f.deps),/Quelle während der Vorprüfung geändert/);
 let n=0;
 await assert.rejects(reihendateien(f.opt,{...f.deps,probe,kennung:()=>n++? 'b'.repeat(64):sha}),/Rendereingaben während der Vorprüfung geändert/);
});
test('Reihenplan-CLI: nur vollständige und eindeutige Optionen annehmen',async()=>{
 for(const args of [[],['--film-dir'],['--stumm'],['--ansagen','a','--ansagen','b']]){
  await assert.rejects(main(['--reihenplan',...args]),/braucht|Parameter/);
 }
});

test('Segmentformat: fehlende Konfiguration, falsche Maße und fehlenden Schlüsselbildanfang abweisen',()=>{
 for(const aendern of [p=>delete p.streams[0].extradata_hash,p=>p.streams[0].time_base='0/0',p=>p.streams[0].width=1080,
  p=>p.streams[1].profile='HE-AAC',p=>p.startpaket.flags='___',p=>delete p.startpaket,p=>p.startpaket.pts_time='0.1',p=>p.startpaket.pts_time=null]){
  const p=formatprobe(20);aendern(p);assert.throws(()=>segmentformat(p),/fehlt|Zeitbasis|Segment braucht|Schlüsselbild/);
 }
 assert.equal(segmentformat(formatprobe(20)).video.width,1920);
});
test('Dateiaufrufer: abweichende Codeckonfiguration und Zeitbasen zwischen Film und Ansage abweisen',async t=>{
 const f=dateiprobe(t);
 for(const [art,feld,wert]of [['video','time_base','1/90000'],['video','extradata_hash','SHA256:'+'b'.repeat(64)],
  ['audio','sample_rate','24000'],['audio','channel_layout','stereo']]){
  await assert.rejects(reihendateien(f.opt,{...f.deps,probe:datei=>{
   const p=f.deps.probe(datei);if(datei.endsWith('a-ansage.mp4'))p.streams.find(s=>s.codec_type===art)[feld]=wert;return p;
  }}),/Codec-\/Zeitbasis-Kompatibilität/);
 }
});
test('Echte MP4-Segmente: ohne neues Rendern kürzen, Codec-Konfiguration und Schlüsselbild prüfen',t=>{
 const quelle=path.join(os.homedir(),'.local/share/schachcoach/kurse/film/n-opposition.quer.mp4');
 if(!fs.existsSync(quelle)){t.skip('Externer Einzelfilm für Segmenttest fehlt.');return}
 try{execFileSync('ffmpeg',['-version'],{stdio:'ignore'});execFileSync('ffprobe',['-version'],{stdio:'ignore'})}
 catch(e){if(e.code==='ENOENT'){t.skip('ffmpeg/ffprobe fehlen.');return}throw e}
 const dir=fs.mkdtempSync('/tmp/kf-segment-');t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 let referenz;
 for(const [i,dauer]of [1,2].entries()){
  const datei=path.join(dir,`segment-${i}.mp4`);
  execFileSync('ffmpeg',['-v','error','-i',quelle,'-t',String(dauer),'-map','0:v:0','-map','0:a:0','-c','copy',datei],{stdio:'pipe'});
  const p=segmentprobe(datei),format=segmentformat(p);
  assert.ok(Number(p.format.duration)>=dauer);assert.ok(Number(p.format.duration)<dauer+.2);
  if(referenz)assert.deepEqual(format,referenz);referenz=format;
 }
});
