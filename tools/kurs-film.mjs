// Kursfilme ohne Engine und ohne öffentliche Tondateien. Ein Renderlauf, CPU/libx264.
// node tools/kurs-film.mjs <Kurs-ID> --format quer|hoch --stumm
// node tools/kurs-film.mjs --serie [Kurs-ID …] --stumm   (ohne IDs: alle aus kurse/index.json, je quer und hochkant)
// Alternativ: --clips-dir <externer Stimme-B-Export>, siehe docs/meisterkurse/film.md.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {spawn, spawnSync, execFileSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {bilder, leiste} from '../folgen.js';
import {Chess} from '../chess.js';
import {de,NAME} from '../explain.js';
import {bilder as kuBilder, kurz, kern, wertVon, merkspruch} from '../kurse.js';
import {segments, hash} from '../voice.js';
import {filmordner, pruefeFilmordner, main as metaMain} from './kurs-meta.mjs';

const ROOT=fileURLToPath(new URL('../',import.meta.url));
export const FORMATE={quer:{width:1920,height:1080},hoch:{width:1080,height:1920}};
// Reine Vorprüfung: Der Aufrufer liefert frisch gelesene Quellen und die aktuelle
// serienkennung. Noch kein ffmpeg, keine Dateien und keine Freigabe zur Veröffentlichung.
function reihenauswahl(index){
 const auswahl=index.filter(k=>k.art==='endspiel'&&k.gruppe==='Bauernendspiele'&&k.stand==='geprueft');
 if(!auswahl.length)throw Error('Keine geprüften Bauernendspiele im Index.');
 const ids=new Set(),raenge=new Set();
 for(const k of auswahl){
  if(!/^[a-z0-9-]+$/.test(k.id)||ids.has(k.id)||!Number.isFinite(k.rang)||raenge.has(k.rang))throw Error('Ungültige oder doppelte Kurskennung/Rang.');
  ids.add(k.id);raenge.add(k.rang);
 }
 auswahl.sort((a,b)=>a.rang-b.rang);
 return auswahl;
}
export function reihenplan(index,quellen){
 const auswahl=reihenauswahl(index);
 const segmente=[],kapitel=[],zeitleiste=[];let ende=0;
 const positiv=x=>Number.isFinite(x)&&x>0;
 const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
 const r=x=>Math.round(x*1e6)/1e6;
 for(const k of auswahl){
  const q=quellen[k.id],fail=t=>{throw Error(`${k.id}: ${t}`)};
  if(!q)fail('Quelle fehlt.');
  const {film,ansage,bericht,kennung,zeit}=q;
  if(!film||!ansage||!positiv(film.sekunden)||!positiv(ansage.sekunden)||!sha(film.sha256)||!sha(ansage.sha256))fail('Film/Ansage fehlt oder Dauer/SHA256 ungültig.');
  if(ansage.stimme!=='B')fail('Kapitelansage braucht Stimme B.');
  if(!sha(kennung)||bericht?.kennung!==kennung)fail('Renderbericht fehlt oder ist veraltet.');
  if(!bericht.blobs?.ton||!bericht.pruefung?.ok||!bericht.pruefung.tonspur||!positiv(bericht.pruefung.ton))fail('Geprüfter Kurston fehlt.');
  if(!positiv(bericht.ergebnis?.sekunden)||Math.abs(bericht.ergebnis.sekunden-film.sekunden)>.1||!positiv(bericht.pruefung.bild)||Math.abs(bericht.pruefung.bild-film.sekunden)>.1||Math.abs(bericht.pruefung.ton-film.sekunden)>.1)fail('Filmdauer passt nicht zum Renderbericht/Ton.');
  if(!Array.isArray(zeit)||!zeit.length)fail('Zeitleiste fehlt.');
  let bis=0;
  for(const z of zeit){
   if(!Number.isFinite(z.t0)||!Number.isFinite(z.t1)||z.t0<0||z.t1<=z.t0||Math.abs(z.t0-bis)>.001)fail('Zeitleiste ist ungültig oder lückenhaft.');
   bis=z.t1;
  }
  if(Math.abs(bis-film.sekunden)>.1)fail('Zeitleiste passt nicht zur Filmdauer.');
  const start=ende,sekunde=Math.floor(start);
  if(kapitel.length&&sekunde-kapitel.at(-1).sekunde<10)fail('Kapitelmarken liegen weniger als zehn Sekunden auseinander.');
  kapitel.push({id:k.id,titel:k.titel,t0:start,sekunde,marke:`${Math.floor(sekunde/60)}:${String(sekunde%60).padStart(2,'0')}`,
   url:`https://pfarrergraf.github.io/schachcoach/#kurs=${k.id}`});
  for(const [art,s]of [['ansage',ansage],['film',film]]){
   const t0=ende;ende=r(ende+s.sekunden);
   segmente.push({id:k.id,art,sha256:s.sha256,t0,t1:ende,sekunden:s.sekunden,
    ...(art==='film'?{kennung,blobs:{...bericht.blobs}}:{stimme:'B'})});
   if(art==='ansage')zeitleiste.push({id:k.id,phase:'ansage',t0,t1:ende,ton:s.sekunden});
   else for(const z of zeit)zeitleiste.push({...z,id:k.id,t0:r(t0+z.t0),t1:r(t0+z.t1)});
  }
 }
 if(ende-kapitel.at(-1).t0<10)throw Error('Letztes Kapitel ist kürzer als zehn Sekunden.');
 return {v:1,id:'bauernendspiele',format:'quer',sekunden:ende,segmente,kapitel,zeitleiste};
}
// Dateiaufrufer ohne Rendern/Zusammenbau. Ansagen sind bereits fertige Bild-/Tonsegmente.
// Hashes werden gestreamt, damit auch lange Einzelfilme nicht ganz im RAM liegen.
async function dateisha256(datei){
 const h=createHash('sha256');for await(const teil of fs.createReadStream(datei))h.update(teil);
 return h.digest('hex');
}
const SEGMENTFELDER={
 video:['codec_name','codec_tag_string','profile','level','width','height','pix_fmt','r_frame_rate','time_base','sample_aspect_ratio','field_order','extradata_hash'],
 audio:['codec_name','codec_tag_string','profile','sample_rate','channels','channel_layout','time_base','extradata_hash']
};
export function segmentformat(p){
 const streams=p.streams||[],format={};
 if(streams.length!==2||!['video','audio'].every(art=>streams.some(s=>s.codec_type===art)))throw Error('Segment braucht genau eine Bild- und eine Tonspur.');
 for(const [art,felder]of Object.entries(SEGMENTFELDER)){
  const s=streams.find(s=>s.codec_type===art);
  for(const f of felder)if(s[f]===undefined||s[f]===null||s[f]===''||s[f]==='unknown'||s[f]==='N/A')throw Error(`Segmentformat fehlt: ${art}.${f}`);
  if(!/^SHA256:[a-f0-9]{64}$/i.test(s.extradata_hash))throw Error(`Codec-Konfiguration fehlt: ${art}`);
  if(!/^1\/[1-9][0-9]*$/.test(s.time_base))throw Error(`Ungültige Zeitbasis: ${art}`);
  format[art]=Object.fromEntries(felder.map(f=>[f,s[f]]));
 }
 const v=format.video,a=format.audio;
 if(v.codec_name!=='h264'||v.width!==1920||v.height!==1080||v.pix_fmt!=='yuv420p'||v.r_frame_rate!=='30/1'||a.codec_name!=='aac'||a.profile!=='LC'||!(Number(a.sample_rate)>0)||!(Number(a.channels)>0))throw Error('Segment braucht H.264, 1920×1080, yuv420p, 30 fps und AAC-LC.');
 // Negative DTS durch B-Frames sind erlaubt; der erste sichtbare Frame beginnt bei null.
 if(!p.startpaket?.flags?.includes('K')||p.startpaket.pts_time==null||p.startpaket.pts_time===''||!Number.isFinite(Number(p.startpaket.pts_time))||Math.abs(Number(p.startpaket.pts_time))>.001)throw Error('Segment muss mit Schlüsselbild bei Zeit null beginnen.');
 return format;
}
export function segmentprobe(datei){
 const lesen=args=>JSON.parse(execFileSync('ffprobe',['-v','error',...args,'-of','json',datei],{encoding:'utf8'}));
 const felder=[...new Set(['codec_type','duration',...Object.values(SEGMENTFELDER).flat()])].join(',');
 const p=lesen(['-show_data_hash','sha256','-show_entries',`stream=${felder}:format=duration`]);
 p.startpaket=lesen(['-select_streams','v:0','-read_intervals','%+#1','-show_packets','-show_entries','packet=flags,pts_time,dts_time']).packets?.[0];
 return p;
}
export async function reihendateien({filmDir,stimmeDir,ansagen,index=JSON.parse(fs.readFileSync(path.join(ROOT,'kurse/index.json'),'utf8'))},
 {kennung=serienkennung,stand=mainstand,probe=segmentprobe}={}){
 if(!filmDir||!stimmeDir||!ansagen)throw Error('Reihenplan braucht filmDir, stimmeDir und einen Ansagen-Index.');
 filmDir=pruefeFilmordner(filmDir);
 const ansagenDatei=path.resolve(ansagen),ansagenStand=dateistand(ansagenDatei),A=JSON.parse(fs.readFileSync(ansagenDatei,'utf8'));
 if(A.v!==1||A.stimme!=='B'||!A.segmente||typeof A.segmente!=='object')throw Error('Ansagen-Index braucht v:1, stimme:B und segmente nach Kurs-ID.');
 const auswahl=reihenauswahl(index); // IDs prüfen, bevor sie in Pfade eingehen.
 let referenz;
 const quellen={},dateien=new Map(),staende=new Map([[ansagenDatei,ansagenStand]]),kennungen=[];
 const merken=f=>{if(!staende.has(f))staende.set(f,dateistand(f));return f};
 const lesen=f=>JSON.parse(fs.readFileSync(merken(f),'utf8'));
 const segment=async(datei)=>{
  merken(datei);const p=await probe(datei),sekunden=Number(p.format?.duration);
  if(!Number.isFinite(sekunden)||sekunden<=0)throw Error(`Segmentdauer fehlt: ${datei}`);
  const streams=p.streams||[];
  if(streams.length!==2||!['video','audio'].every(art=>streams.some(s=>s.codec_type===art)))throw Error(`Segment braucht genau eine Bild- und eine Tonspur: ${datei}`);
  for(const s of streams)if(!Number.isFinite(Number(s.duration))||Number(s.duration)<=0||Math.abs(Number(s.duration)-sekunden)>.1)throw Error(`Spurdauer fehlt oder weicht von Segmentdauer ab: ${datei}`);
  let format;try{format=segmentformat(p)}catch(e){throw Error(`${datei}: ${e.message}`)}
  if(referenz&&JSON.stringify(format)!==JSON.stringify(referenz))throw Error(`Codec-/Zeitbasis-Kompatibilität fehlt: ${datei}`);
  referenz??=format;
  return {sekunden,sha256:await dateisha256(datei)};
 };
 for(const k of auswahl){
  if(typeof A.segmente[k.id]!=='string'||!A.segmente[k.id])throw Error(`${k.id}: Fertiges Ansagesegment fehlt im Index.`);
  stand(k.id);
  const a={id:k.id,format:'quer',args:[k.id,'--format','quer','--clips-dir',path.join(stimmeDir,k.id)]};
  const key=kennung(a),name=path.join(filmDir,k.id+'.quer'),bericht=lesen(name+'.render.json'),zeit=lesen(name+'.json');
  if(bericht.kennung!==key)throw Error(`${k.id}: Renderbericht ist veraltet.`);
  kennungen.push([a,key]);
  const filmdatei=name+'.mp4',ansagedatei=path.resolve(path.dirname(ansagenDatei),A.segmente[k.id]);
  // Ein ersetzter Film darf keinen alten erfolgreichen Tonbericht erben.
  if(JSON.stringify(bericht.dateien)!==JSON.stringify([dateistand(merken(filmdatei)),dateistand(name+'.json')]))throw Error(`${k.id}: Film/Zeitleiste seit Tonprüfung geändert.`);
  quellen[k.id]={kennung:key,bericht,zeit,film:await segment(filmdatei),ansage:{...await segment(ansagedatei),stimme:'B'}};
  dateien.set(k.id,{film:filmdatei,ansage:ansagedatei});
 }
 const plan=reihenplan(index,quellen);
 for(const [a,key]of kennungen)if(kennung(a)!==key)throw Error(`${a.id}: Rendereingaben während der Vorprüfung geändert.`);
 for(const [f,s]of staende)if(JSON.stringify(dateistand(f))!==JSON.stringify(s))throw Error(`Quelle während der Vorprüfung geändert: ${f}`);
 return {...plan,codecGeprueft:true,segmentformat:referenz,segmente:plan.segmente.map(s=>({...s,datei:dateien.get(s.id)[s.art]}))};
}
const FPS=30,HZ=24000,TAFEL={vertiefung:2,merkspruch:3},SEITE={w:'Weiß',b:'Schwarz'};
const ff=(args,opt={})=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{maxBuffer:1<<28,...opt});
const lauf=args=>new Promise((resolve,reject)=>{
 const p=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{stdio:['ignore','ignore','pipe']});let fehler='';
 p.stderr.on('data',d=>{fehler=(fehler+d).slice(-6000)});p.on('error',reject);p.on('exit',c=>c?reject(Error('ffmpeg: '+fehler)):resolve());
});
export function argumente(args){
 const [id,...rest]=args;if(!id||!/^[-a-z0-9]+$/.test(id))throw Error('Aufruf: kurs-film.mjs <id> --format quer|hoch --stumm oder --clips-dir <Export> (--plan: nur Dauer und Kapitel, ohne Rendern)');
 const opt={id,format:'quer',stumm:false};
 for(let i=0;i<rest.length;i++){
  const a=rest[i];if(a==='--stumm'){opt.stumm=true;continue}if(a==='--plan'){opt.plan=true;continue}
  if(!['--format','--film-dir','--clips-dir'].includes(a)||!rest[i+1]||rest[i+1].startsWith('--'))throw Error('Unbekannter oder unvollständiger Parameter: '+a);
  opt[{'--format':'format','--film-dir':'filmDir','--clips-dir':'clipsDir'}[a]]=rest[++i];
 }
 if(!FORMATE[opt.format])throw Error('Format muss quer oder hoch sein.');
 if(opt.stumm&&opt.clipsDir)throw Error('--stumm und --clips-dir schließen einander aus.');
 if(!opt.plan&&!opt.stumm&&!opt.clipsDir)throw Error('Stimme-B-Export fehlt: --clips-dir <Export> oder --stumm verwenden.');
 if(opt.filmDir)pruefeFilmordner(opt.filmDir);
 return opt;
}
// Keine Notationszeile: nur der letzte Zug in Worten („Weiß: Bauer nach b6“), der Eigentümer liest Notation nicht im Kopf.
export function zugzeile(h=[]){
 const m=h.at(-1);if(!m)return '';const wer=SEITE[m.color]||'';
 if(/[kq]/.test(m.flags||''))return `${wer} rochiert ${m.flags.includes('k')?'kurz':'lang'}`;
 const ende=m.san?.endsWith('#')?', matt':m.san?.endsWith('+')?', Schach':'';
 return `${wer}: ${NAME[m.piece]} ${m.captured?'schlägt auf':'nach'} ${m.to}${m.promotion?', wird '+NAME[m.promotion]:''}${ende}`;
}
// Bewertung ohne Schachzeichen für Einsteiger: kein „+#8“ und kein nacktes „#“. Engine-Matt (±(1e4−10·N), N Züge) heißt
// an der Leiste „M8“ und in der Zugzeile „Matt in 8 für Weiß“. Genau ±1e4 ist entweder Matt auf dem Brett (die Zugzeile
// sagt schon „matt“) oder ein Tablebase-Gewinn, dessen Entfernung wertVon() nicht mitliefert: dort keine Zahl, nur „Weiß gewinnt“.
export function filmwert(cp,fen){
 const l=leiste(cp);if(Math.abs(cp)<=9000)return l;
 const wer=cp>0?'Weiß':'Schwarz',n=Math.round((1e4-Math.abs(cp))/10);
 if(n>0)return {...l,t:'M'+n,klar:`Matt in ${n} für ${wer}`};
 if(new Chess(fen).isCheckmate())return {...l,t:'Matt'};
 return {...l,t:'Sieg',klar:`${wer} gewinnt`};
}
export function folgenbilder(F,werte){
 return bilder(F).map((b,nr)=>{
  const cp=werte[b.fen]?.[0];if(!Number.isFinite(cp))throw Error('Bewertung fehlt für Bild '+nr);
  return {...b,nr,zeile:zugzeile(b.h),wert:filmwert(cp,b.fen),weiss:cp>=0,felder:[]};
 });
}
// KU liefert Fragen und Antworten bereits getrennt. Das Video zeigt den Kern (kern(K), ohne tiefer-Teile); hochkant davon die Kurzfassung.
// nr bleibt die Nummer im vollständigen Kurs, auch wenn kern()/kurz() Teile entfernen und ihre Bilder neu zählen.
// opt: stufen (kurse/stufen.json), sprueche (kurse/merksprueche.json), musterTitel {<id>: Titel}, meldungen (Liste, wird ergänzt).
const STUFE_NAME={GM:'Großmeister'};
const anteil=x=>`${Math.round(x*100)} %`;
// Tafel „So wird hier gespielt“: je Stufe Herkunft (Lichess online oder am Brett, nie ohne Kennzeichnung), Zahl der Partien und die
// häufigsten Züge; unter 100 Partien keine Anteile, die Punktquote eines Zugs erst, wenn er selbst mindestens 100-mal gespielt wurde.
// Im Film höchstens drei Zeilen: die Stufen des Schritts (statStufen), sonst 1400, 2000, Großmeister; fehlt eine oder hat sie unter 100 Partien,
// rückt die nächste Stufe mit Zahlen nach. Punkte immer aus Sicht des Lernenden (seite), die Züge zugleich als farbige Pfeile.
const HERKUNFT={online:'Lichess online',brett:'am Brett'},WAHL=['1400','2000','GM'];
export const STATFARBEN=['#e8892b','#a35fd8','#1fa8a0','#d6457a'];
export function stattafel(stufen,ep,{seite=null,wahl=WAHL}={}){
 const e=stufen?.k?.[ep];if(!e||typeof e!=='object')return null;
 const meta=new Map((stufen.stufen||[]).map(s=>[s.k,s]));
 const folge=[...new Set([...meta.keys(),...Object.keys(e)])].filter(k=>Array.isArray(e[k])&&Number.isInteger(e[k][0]));
 if(!folge.length)return null;
 const voll=k=>e[k][0]>=100,gewuenscht=k=>wahl.includes(k);
 const rang=[...folge.filter(k=>gewuenscht(k)&&voll(k)),...folge.filter(k=>!gewuenscht(k)&&voll(k)),...folge.filter(k=>gewuenscht(k)&&!voll(k)),...folge.filter(k=>!gewuenscht(k)&&!voll(k))];
 const zeigen=folge.filter(k=>rang.slice(0,3).includes(k));
 // Farbe je Zug: häufigster (größter Anteil in einer gezeigten Zeile) zuerst.
 const max=new Map;for(const k of zeigen)if(voll(k))for(const [san,a]of (e[k][1]||[]).slice(0,3))max.set(san,Math.max(max.get(san)??0,a));
 const farbe=new Map([...max].sort((x,y)=>y[1]-x[1]).slice(0,STATFARBEN.length).map(([san],i)=>[san,STATFARBEN[i]]));
 const zieht=ep.split(' ')[1],sicht=seite||zieht;
 return zeigen.map(k=>{const [n,z=[]]=e[k],m=meta.get(k);
  return {stufe:STUFE_NAME[k]||k,herkunft:m?.quelle==='Probedaten'?'Probedaten':HERKUNFT[m?.art]||'Herkunft offen',partien:n,
   zuege:n<100?[]:z.slice(0,3).map(([san,a,p])=>({san,zug:`${de(san)} ${anteil(a)}`,farbe:farbe.get(san)||'',
    punkte:n*a>=100&&Number.isFinite(p)?`${SEITE[sicht]} holt ${anteil(sicht===zieht?p:1-p)}`:''}))}});
}
// Pfeile der Tafel, nur wenn sie zur Stellung auf dem Brett gehört: häufigster Zug kräftig, die anderen blasser.
export function statpfeile(tafel,ep,fen){
 if(!tafel||fen.split(' ').slice(0,4).join(' ')!==ep)return [];
 const san=new Map;for(const z of tafel)for(const x of z.zuege)if(x.farbe)san.set(x.san,x.farbe);
 return [...san].sort((a,b)=>STATFARBEN.indexOf(a[1])-STATFARBEN.indexOf(b[1])).flatMap(([s,f],i)=>{
  let m=null;try{m=new Chess(fen).move(s)}catch{}return m?[[m.from,m.to,i?f+'8c':f]]:[]});
}
const musterName=(id,titel)=>titel?.[id]||id.replace(/^(m|probe)-/,'').replace(/-/g,' ');
export function kursbilder(K,W,{format='quer',stufen=null,sprueche=null,musterTitel={},meldungen=[]}={}){
 if(!FORMATE[format])throw Error('Format muss quer oder hoch sein.');
 const kurzfilm=format==='hoch',kf=(K.kurzfassung||[]).filter(n=>K.teile[n-1]&&K.teile[n-1].tiefer!==true);
 const imFilm=i=>!kurzfilm||!kf.length||kf.includes(i+1),V=kurzfilm?kurz(kern(K)):kern(K);
 const teile=K.teile.map((_,i)=>i).filter(i=>K.teile[i].tiefer!==true&&imFilm(i));
 if(V.teile.length!==teile.length)throw Error('Kern und Kurzfassung passen nicht zu den Teilen des Kurses.');
 const start=(T,i)=>T.slice(0,i).reduce((n,t)=>n+t.z.length,0),je=new Map;
 for(const b of kuBilder(V)){
  const teil=teile[b.teil],nr=b.nr-start(V.teile,b.teil)+start(K.teile,teil);
  const cp=wertVon(W,b.fen);if(!Number.isFinite(cp))throw Error('Bewertung fehlt für Schritt '+nr);
  let tafel=null;if(b.stat){tafel=stattafel(stufen,b.stat,{seite:K.seite,...b.statStufen?.length?{wahl:b.statStufen}:{}});if(!tafel)meldungen.push(`Schritt ${nr}: keine Statistik für ${b.stat} in kurse/stufen.json, Tafel fehlt`)}
  // Kursweite Verweise gehören in Übersicht und Metadaten; im Film nur den konkreten Bezug zeigen.
  const mz=[...new Set([...(b.muster||[]),...(b.frage?.muster||[]),...(K.teile[teil].muster||[])])];
  if(!je.has(teil))je.set(teil,[]);
  je.get(teil).push({...b,nr,teil,frage:b.frage?{...b.frage,nr}:null,zeile:zugzeile(b.h),wert:filmwert(cp,b.fen),weiss:cp>=0,
   statTafel:tafel,...tafel?{a:statpfeile(tafel,b.stat,b.fen)}:{},marke:b.falle?`Falle · ${SEITE[b.falle.fuer]} stellt sie`:'',
   musterZeile:mz.length?'Muster: '+mz.map(id=>musterName(id,musterTitel)).join(', '):''});
 }
 // An die Stelle eines tiefer-Teils treten zwei Sekunden Hinweis, im Kapitel davor und auf dessen letztem Brett.
 const o=[],karte=(b,x)=>({...b,a:[],felder:[],m:'',frage:null,antwort:false,statTafel:null,marke:'',falle:null,...x});
 for(const [i,T]of K.teile.entries()){
  if(je.has(i)){o.push(...je.get(i));continue}
  if(T.tiefer!==true||!imFilm(i))continue;
  if(!o.length){meldungen.push(`Vertiefung „${T.k}“ steht vor jedem Kernteil: kein Hinweis im Film`);continue}
  o.push(karte(o.at(-1),{tafel:'vertiefung',text:`Vertiefung für Stufe ${T.stufe}: Link in der Beschreibung`,musterZeile:'',vertiefung:{k:T.k,stufe:T.stufe,nr:start(K.teile,i)+1}}));
 }
 const spruch=merkspruch(K,sprueche);
 if(spruch&&o.length)o.push(karte(o.at(-1),{tafel:'merkspruch',text:spruch,musterZeile:''}));
 else meldungen.push('Merkspruch fehlt: keine Schlusstafel');
 return o;
}
// Ziel für den Kern quer: 8 bis 15 Minuten, bei Eröffnungen bis 16 (Hauptfilm samt Fallen, KAI 30.12.). Liefert die Meldung oder null.
export function dauerHinweis(sekunden,format='quer',art=null){
 if(format!=='quer')return null;const m=x=>{const t=Math.floor(x);return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`};
 const bis=art==='eroeffnung'?16:15;
 return sekunden<480?`Kern dauert ${m(sekunden)} min, kürzer als 8 Minuten`:sekunden>bis*60?`Kern dauert ${m(sekunden)} min, länger als ${bis} Minuten`:null;
}
const ZUEGIG=0.8,lesezeit=text=>Math.max(2,Math.ceil(((text||'').trim().split(/\s+/u).filter(Boolean).length/2.5+1)*FPS)/FPS);
// Bei offener Frage steht nur der letzte Zug des Gegners als blauer Pfeil auf dem Brett, nie die Antwort.
export const GEGNERPFEIL='#2f6fd6';
const gegnerzug=(last,fen)=>last?.from&&last.color!==fen.split(' ')[1]?{last,a:[[last.from,last.to,GEGNERPFEIL]]}:{last:null,a:[]};
// Alle Zeiten entstehen in ganzen Videobildern. Die Pause verrät weder Zug noch Pfeile der Antwort.
export function drehplan(P,{format='quer',dauer=()=>0,art=null}={}){
 if(!FORMATE[format])throw Error('Format muss quer oder hoch sein.');
 if(!Array.isArray(P)||!P.length)throw Error('Keine Bilder im Kurs.');
 const s=[];
 for(const [i,b]of P.entries()){
  if(!b.k?.trim()||!b.fen)throw Error('Kapitel oder Stellung fehlt in Bild '+i);
  if(b.frage&&!b.zug){
   const antwort=P[i+1];
   if(!antwort?.antwort||antwort.nr!==b.nr||antwort.zug?.before!==b.fen)throw Error('Frage braucht ihr Antwortbild mit gleicher Nummer.');
   s.push({...b,...gegnerzug(b.last,b.fen),felder:[],m:'',wert:null,text:b.frage.q||b.text||'Was spielst du?',phase:'frage',frames:5*FPS,ton:null});
   continue;
  }
  if(b.frage){
   if(!b.zug?.before)throw Error('Frage braucht eine Stellung vor dem Lösungszug.');
   const frage=typeof b.frage==='object'?b.frage.q:'Was spielst du?';
   const vor=P[i-1]?.fen===b.zug.before?P[i-1].last:null;
   s.push({...b,fen:b.zug.before,...gegnerzug(vor,b.zug.before),felder:[],m:'',zeile:zugzeile((b.h||[]).slice(0,-1)),
    wert:null,text:frage||'Was spielst du?',phase:'frage',frames:5*FPS,ton:null});
  }
  // Tafeln haben feste Längen und keinen Ton: Der Stimme-B-Export enthält den Vertiefungssatz nicht.
  if(b.tafel){s.push({...b,phase:b.tafel,frames:TAFEL[b.tafel]*FPS,ton:null});continue}
  // Züge einer Folge ohne Satz laufen zügig (0,8 s je Halbzug), damit der Mittelteil nicht steht.
  const text=b.text||'',ton=dauer(text),zuegig=!text.trim()&&b.zug&&!b.frage&&!b.antwort&&!b.statTafel?.length;
  const sek=zuegig?ZUEGIG:Math.max(lesezeit(text)+1.5*(b.statTafel?.length||0),ton?ton+1:0);
  if(!Number.isFinite(sek)||!Number.isFinite(ton)||ton<0)throw Error('Ungültige Sprechdauer.');
  s.push({...b,phase:b.frage||b.antwort?'antwort':'text',frames:Math.ceil(sek*FPS),ton:text||null,sprechen:ton});
 }
 // Textbilder unmittelbar vor einer Frage in derselben Stellung verraten nichts: keine Leiste, kein „Matt in 1“.
 for(const [i,b]of s.entries())if(b.phase==='frage')for(let j=i-1;s[j]?.phase==='text'&&s[j].fen===b.fen;j--)s[j]={...s[j],wert:null};
 // Kapitel bekommen mindestens zehn Sekunden; kein künstlicher Kapitelwechsel.
 for(let i=0;i<s.length;){let j=i+1;while(j<s.length&&s[j].k===s[i].k)j++;
  // Auffüllen nie auf einer Tafel, damit sie ihre feste Länge behält.
  const frames=s.slice(i,j).reduce((a,b)=>a+b.frames,0);let z=j-1;while(z>i&&s[z].tafel)z--;
  if(frames<10*FPS)s[z].frames+=10*FPS-frames;i=j;
 }
 let t=0;const zeitleiste=s.map(b=>{const t0=t/FPS;t+=b.frames;return {nr:b.nr,k:b.k,t0,t1:t/FPS,...b.falle?{falle:b.falle.fuer}:{},...b.tafel?{tafel:b.tafel}:{},...b.statTafel?.length?{stat:true}:{},...b.phase==='frage'?{frage:true}:{},...b.sprechen>0?{ton:Math.round(b.sprechen*1000)/1000}:{}}});
 if(format==='hoch'&&t>180*FPS)throw Error('Hochkant länger als drei Minuten. Eine echte Kurzfassung wählen; keine Lesezeit kürzen.');
 const hinweis=dauerHinweis(t/FPS,format,art);
 return {szenen:s,zeitleiste,frames:t,sekunden:t/FPS,meldungen:hinweis?[hinweis]:[]};
}
// Nur feste lokale Assets. Dieser Server kann weder Profil/Plan noch Tonarchive ausliefern.
export function dateiFuerURL(url){
 let name;try{name=decodeURIComponent(new URL(url,'http://127.0.0.1:8992').pathname)}catch{return null}
 if(!['/tools/kurs-film.html','/board.js','/chess.js','/explain.js','/style.css'].includes(name)&&!/^\/pieces\/[wb][KQRBNP]\.svg$/.test(name))return null;
 const p=path.join(ROOT,name);return fs.realpathSync(p)===p?p:null;
}
export async function filmserver(port=8992){
 const srv=http.createServer((q,r)=>{try{const p=dateiFuerURL(q.url);if(!p){r.writeHead(404);return r.end()}
  const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
  r.writeHead(200,{'content-type':type[path.extname(p)]});r.end(fs.readFileSync(p));
 }catch{r.writeHead(404);r.end()}});
 await new Promise((ok,no)=>{
  const fehler=e=>{srv.off('listening',bereit);no(e)},bereit=()=>{srv.off('error',fehler);ok()};
  srv.once('error',fehler);srv.once('listening',bereit);srv.listen(port,'127.0.0.1');
 });
 return srv;
}
export function filmbrowser(profil){
 const chrome=process.env.CHROME||['/usr/bin/chromium','/usr/bin/google-chrome','/home/benjamin_graf/.local/bin/chromium'].find(p=>fs.existsSync(p));
 if(!chrome)throw Error('Chrome/Chromium fehlt (CHROME setzen).');
 // CDP über Pipes, damit kein weiterer lokaler Serverport belegt wird. Software-Rendering ohne GPU.
 const ch=spawn(chrome,['--headless=new','--remote-debugging-pipe','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--hide-scrollbars','--user-data-dir='+profil,'about:blank'],{stdio:['ignore','ignore','pipe','pipe','pipe']});
 let nr=0,puffer='',stderr='';const offen=new Map();
 const fehler=e=>{for(const p of offen.values()){clearTimeout(p.timer);p.no(e)}offen.clear()};
 ch.stderr.on('data',d=>{stderr=(stderr+d).slice(-3000)});ch.on('error',fehler);ch.on('exit',()=>fehler(Error('Chromium beendet: '+stderr)));ch.stdio[3].on('error',fehler);
 ch.stdio[4].setEncoding('utf8');ch.stdio[4].on('data',d=>{puffer+=d.toString();let k;while((k=puffer.indexOf('\0'))>=0){const raw=puffer.slice(0,k);puffer=puffer.slice(k+1);if(!raw)continue;
  let m;try{m=JSON.parse(raw)}catch{fehler(Error('Ungültige Browserantwort'));continue}
  const p=offen.get(m.id);if(p){clearTimeout(p.timer);offen.delete(m.id);m.error?p.no(Error(m.error.message)):p.ok(m.result)}
 }});
 const cdp=(method,params={},sessionId)=>new Promise((ok,no)=>{const id=++nr,timer=setTimeout(()=>{offen.delete(id);no(Error('Browser-Zeitlimit: '+method))},30000);
  offen.set(id,{ok,no,timer});ch.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');});
 return {cdp,async close(){if(ch.exitCode!==null||ch.signalCode)return;const ende=new Promise(r=>{if(ch.exitCode!==null||ch.signalCode)r();else ch.once('exit',r)});
  await cdp('Browser.close').catch(()=>ch.kill());await ende;}};
}
// Ein externer Export verwendet dasselbe Packformat wie voice.js. Reale Pfade müssen außerhalb des Repos bleiben.
function stimmeExport(dir){
 const eingabe=path.resolve(dir);
 if(eingabe.split(path.sep).some(p=>['.cache','audio','_scratch'].includes(p)))throw Error('Stimme-B-Export muss außerhalb der Tabu-Pfade liegen.');
 const root=fs.realpathSync(eingabe),repo=fs.realpathSync(ROOT);
 if(root===repo||root.startsWith(repo+path.sep)||root.split(path.sep).some(p=>['.cache','audio','_scratch'].includes(p)))throw Error('Stimme-B-Export muss außerhalb des Repositorys und der Tabu-Pfade liegen.');
 const lokal=name=>{if(typeof name!=='string'||path.basename(name)!==name||name.startsWith('.'))throw Error('Ungültiger Name im Stimme-B-Export.');
  const p=path.join(root,name),real=fs.realpathSync(p);if(!real.startsWith(root+path.sep)||real.split(path.sep).some(p=>['.cache','audio','_scratch'].includes(p)))throw Error('Stimme-B-Export verlässt seinen Ordner oder zeigt auf einen Tabu-Pfad.');return real};
 const A=JSON.parse(fs.readFileSync(lokal('index.json'),'utf8'));
 if(A.stimme!=='B'||A.type!=='audio/mp4'||!Array.isArray(A.packs)||!A.clips)throw Error('Stimme-B-Export braucht stimme:B, type:audio/mp4, packs und clips.');
 return {A,lokal};
}
export function ladeStimme(dir,decode=bytes=>ff(['-i','pipe:0','-f','s16le','-ac','1','-ar',String(HZ),'-'],{input:bytes})){
 const {A,lokal}=stimmeExport(dir);
 const cache=new Map();return text=>{
  if(!text)return Buffer.alloc(0);if(cache.has(text))return cache.get(text);
  const keys=segments(text,k=>Object.hasOwn(A.clips,hash(k)));if(!keys)throw Error('Stimme-B-Clip fehlt: '+text);
  const pcm=Buffer.concat(keys.map(k=>{const z=A.clips[hash(k)];if(!Array.isArray(z)||z.length!==3||!z.every(Number.isSafeInteger))throw Error('Ungültiger Clipbereich.');
   const [p,o,l]=z;if(p<0||p>=A.packs.length||o<0||l<=0)throw Error('Ungültiger Clipbereich.');
   const bytes=fs.readFileSync(lokal(A.packs[p]));if(o+l>bytes.length)throw Error('Clipbereich außerhalb des Pakets.');return decode(bytes.subarray(o,o+l));}));
  if(!pcm.length||pcm.length%2)throw Error('Ungültiger PCM-Ton.');cache.set(text,pcm);return pcm;
 };
}
export function concatListe(bilder){
 if(!bilder.length)throw Error('Keine Einzelbilder.');
 const zeilen=bilder.map((b,i)=>{
  if(!/^[a-zA-Z0-9._-]+$/.test(b.name)||!Number.isInteger(b.frames)||b.frames<1)throw Error('Ungültiges Einzelbild.');
  // Das letzte Stützbild muss vor dem Schnitt liegen. Genau am Schnitt verwirft ffmpeg es,
  // statt den vorherigen Stand bis zum Filmende zu halten (sichtbar an abweichender Dauer).
  return `file '${b.name}'\noption framerate 30\nduration ${((b.frames-(i===bilder.length-1?1:0))/FPS).toFixed(9)}`;
 });
 zeilen.push(`file '${bilder.at(-1).name}'\noption framerate 30`);return zeilen.join('\n');
}
export function pruefeVideo(probe,format,sekunden){
 const streams=probe.streams||[],v=streams.filter(s=>s.codec_type==='video');
 if(v.length!==1||v[0].width!==FORMATE[format]?.width||v[0].height!==FORMATE[format]?.height||v[0].r_frame_rate!=='30/1')throw Error('Film hat falsche Maße oder Bildrate.');
 if(!Number.isFinite(Number(probe.format?.duration))||Math.abs(Number(probe.format.duration)-sekunden)>1/FPS+.001)throw Error(`Filmdauer ${probe.format?.duration} s stimmt nicht mit der Zeitleiste (${sekunden} s) überein.`);
}
export async function render(F,P,opt){
 const out=opt.filmDir?pruefeFilmordner(opt.filmDir):filmordner();fs.mkdirSync(out,{recursive:true});
 const ton=opt.stumm?()=>Buffer.alloc(0):ladeStimme(opt.clipsDir);
 const plan=drehplan(P,{format:opt.format,art:F.art,dauer:text=>ton(text).length/2/HZ});
 const tmp=fs.mkdtempSync(path.join(out,'render-'));let srv,ch;
 try{
  srv=await filmserver(opt.port??8992);ch=filmbrowser(path.join(tmp,'profil'));
  const {targetId}=await ch.cdp('Target.createTarget',{url:'about:blank'}),{sessionId}=await ch.cdp('Target.attachToTarget',{targetId,flatten:true});
  const c=(m,p)=>ch.cdp(m,p,sessionId),js=async expression=>{const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'Browser-JavaScript fehlgeschlagen');return r.result.value};
  await c('Emulation.setDeviceMetricsOverride',{...FORMATE[opt.format],deviceScaleFactor:1,mobile:false});
  await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]});
  await c('Page.navigate',{url:`http://127.0.0.1:${srv.address().port}/tools/kurs-film.html`});
  for(let i=0;!await js('window.bereit||false');i++){if(i>100)throw Error('Filmseite lädt nicht');await new Promise(r=>setTimeout(r,100))}
  await js(`lade(${JSON.stringify({titel:F.titel,side:F.seite||F.side,format:opt.format})})`);
  const liste=[],spur=opt.stumm?null:Buffer.alloc(Math.ceil(plan.sekunden*HZ)*2);let nr=0,frame=0;
  const foto=async (b,frames,rest=1)=>{await js(`bild(${JSON.stringify(b)},${rest})`);const name=String(nr++).padStart(6,'0')+'.jpg';
   const {data}=await c('Page.captureScreenshot',{format:'jpeg',quality:94});fs.writeFileSync(path.join(tmp,name),Buffer.from(data,'base64'));
   liste.push({name,frames});};
  for(const b of plan.szenen){
   if(b.phase==='frage'){for(let i=0;i<50;i++)await foto(b,3,1-i/50)}else await foto(b,b.frames);
   if(spur&&b.ton){const pcm=ton(b.ton);pcm.copy(spur,Math.round(frame/FPS*HZ)*2)}frame+=b.frames;
  }
  fs.writeFileSync(path.join(tmp,'liste.txt'),concatListe(liste));
  if(spur)fs.writeFileSync(path.join(tmp,'ton.pcm'),spur);
  // Erst vollständig encodieren, dann fertige Dateien veröffentlichen. Bei Fehler bleibt kein halber Film zurück.
  const name=F.id+'.'+opt.format,video=path.join(tmp,'film.mp4');
  await lauf(['-f','concat','-safe','0','-i',path.join(tmp,'liste.txt'),...(spur?['-f','s16le','-ar',String(HZ),'-ac','1','-i',path.join(tmp,'ton.pcm')]:[]),
   '-r',String(FPS),'-c:v','libx264','-threads','4','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',...(spur?['-ar','48000','-c:a','aac','-b:a','160k']:['-an']),'-t',String(plan.sekunden),'-movflags','+faststart',video]);
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,width,height,r_frame_rate','-show_entries','format=duration','-of','json',video],{encoding:'utf8'}));
  pruefeVideo(probe,opt.format,plan.sekunden);
  fs.writeFileSync(path.join(tmp,'zeit.json'),JSON.stringify(plan.zeitleiste,null,2)+'\n');
  fs.renameSync(video,path.join(out,name+'.mp4'));fs.renameSync(path.join(tmp,'zeit.json'),path.join(out,name+'.json'));
  return {video:path.join(out,name+'.mp4'),zeitleiste:path.join(out,name+'.json'),sekunden:plan.sekunden,meldungen:plan.meldungen};
 }finally{if(ch)await ch.close();if(srv)await new Promise(r=>srv.close(r));fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3,retryDelay:100})}
}
// Prüfung nach dem Render: Tonspur da, Ton- gleich Bildlänge (ffprobe je Stream), längste Stille unter −40 dB,
// jede gesprochene Szene der Zeitleiste ({ton: Sprechdauer}) hat ab ihrem Anfang hörbaren Ton.
const STILLE='-40dB',STILLE_MIN=.5,LAENGE_TOL=.1;
export function stilleAus(log,dauer){
 const o=[];let s=null;
 for(const z of String(log).split('\n')){
  let m=z.match(/silence_start: (-?[\d.]+)/);if(m){s=Math.max(0,Number(m[1]));continue}
  m=z.match(/silence_end: ([\d.]+)/);if(m&&s!==null){o.push([s,Number(m[1])]);s=null}
 }
 if(s!==null)o.push([s,dauer]);return o;
}
export function tonbefund({streams=[],stille=[],zeitleiste=[],stumm=false}){
 const v=streams.find(s=>s.codec_type==='video'),a=streams.find(s=>s.codec_type==='audio'),r3=x=>Math.round(x*1000)/1000;
 const bild=v?r3(Number(v.duration)):null,ton=a?r3(Number(a.duration)):null,fehler=[];
 const still=(t0,t1)=>stille.reduce((x,[s,e])=>x+Math.max(0,Math.min(e,t1)-Math.max(s,t0)),0);
 const gesprochen=zeitleiste.filter(z=>z.ton>0);
 const stumme=gesprochen.filter(z=>z.ton-still(z.t0,z.t0+z.ton)<Math.min(.3,z.ton/2)).map(z=>z.nr);
 if(stumm){if(a)fehler.push('Stummer Film hat eine Tonspur.')}
 else{
  if(!a)fehler.push('Tonspur fehlt.');
  else if(!(Math.abs(ton-bild)<=LAENGE_TOL))fehler.push(`Tonlänge ${ton} s weicht von der Bildlänge ${bild} s ab.`);
  if(!gesprochen.length)fehler.push('Zeitleiste nennt keine gesprochene Szene.');
  if(a&&stumme.length)fehler.push('Szene ohne hörbaren Ton: Nr. '+stumme.join(', '));
 }
 return {ok:!fehler.length,tonspur:!!a,bild,ton,laengsteStille:a?r3(stille.reduce((m,[s,e])=>Math.max(m,e-s),0)):null,
  stilleSchwelle:STILLE,szenen:gesprochen.length,stummeSzenen:a?stumme:[],fehler};
}
export function tonpruefung(video,zeitleiste,{stumm=false}={}){
 const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,duration','-of','json',video],{encoding:'utf8'}));
 let stille=[];
 if(streams.some(s=>s.codec_type==='audio')){
  const p=spawnSync('ffmpeg',['-hide_banner','-nostats','-i',video,'-map','0:a:0','-af',`silencedetect=noise=${STILLE}:d=${STILLE_MIN}`,'-f','null','-'],{encoding:'utf8',maxBuffer:1<<26});
  if(p.status!==0)throw Error('Stillesuche fehlgeschlagen: '+String(p.stderr).slice(-500));
  stille=stilleAus(p.stderr,Number(streams.find(s=>s.codec_type==='audio').duration));
 }
 return tonbefund({streams,stille,zeitleiste,stumm});
}
// Probekurse lesen dazu probe-merksprueche.json und probe-stufen.json (wie tools/kurs-pruef.mjs). Fehlende Dateien: leer.
export function kursdaten(K,dir=path.join(ROOT,'kurse')){
 const kann=n=>{try{return JSON.parse(fs.readFileSync(path.join(dir,n),'utf8'))}catch(e){if(e.code==='ENOENT')return null;throw e}};
 let sprueche=kann('merksprueche.json')||{},stufen=kann('stufen.json')||{stufen:[],k:{}};
 if(K.probe){const ps=kann('probe-stufen.json')||{k:{}};sprueche={...sprueche,...kann('probe-merksprueche.json')};
  stufen={...stufen,stufen:[...(stufen.stufen||[]),...(ps.stufen||[]).filter(s=>!(stufen.stufen||[]).some(t=>t.k===s.k))],k:{...stufen.k,...ps.k}}}
 const refs=new Set([...(K.muster||[]),...(K.teile||[]).flatMap(T=>[...(T.muster||[]),...(T.z||[]).flatMap(x=>Array.isArray(x)?x[2]?.muster||[]:x&&typeof x==='object'?x.muster||[]:[])])]);
 const musterTitel={};for(const id of refs)if(/^[a-z0-9-]+$/.test(id)){const M=kann(id+'.json');if(typeof M?.titel==='string')musterTitel[id]=M.titel}
 return {sprueche,stufen,musterTitel};
}
export async function film(args,{port=8992}={}){
 const opt=argumente(args),file=path.join(ROOT,'kurse',opt.id+'.json');
 if(!fs.existsSync(file))throw Error('Kurs nicht gefunden: '+opt.id);
 const K=JSON.parse(fs.readFileSync(file,'utf8'));
 if(K.id!==opt.id)throw Error('Kurskennung passt nicht zur Datei.');
 const W=JSON.parse(fs.readFileSync(path.join(ROOT,'kurse',opt.id+'.wert.json'),'utf8'));
 const meldungen=[],P=kursbilder(K,W,{...opt,...kursdaten(K),meldungen});
 const r=opt.plan?(({sekunden,zeitleiste,meldungen})=>({sekunden,zeitleiste,meldungen}))(drehplan(P,{format:opt.format,art:K.art})):await render(K,P,{...opt,port});
 r.meldungen=[...meldungen,...r.meldungen];return r;
}
// Standbilder je Film zum Ansehen: Einstieg, erste Frage (mitten in der Denkpause), ihre Auflösung, erste Statistiktafel, Schlusstafel mit Merkspruch.
export function standbildzeiten(zeitleiste){
 const i=zeitleiste.findIndex(z=>z.frage),mitte=z=>(z.t0+z.t1)/2,o=zeitleiste.length?[['einstieg',mitte(zeitleiste[0])]]:[];
 if(i>=0){o.push(['frage',zeitleiste[i].t0+2.5]);if(zeitleiste[i+1])o.push(['antwort',zeitleiste[i+1].t0+1])}
 const st=zeitleiste.find(z=>z.stat);if(st)o.push(['statistik',mitte(st)]);
 const m=zeitleiste.find(z=>z.tafel==='merkspruch');if(m)o.push(['merkspruch',mitte(m)]);
 return o;
}
function standbilder(video,zeitleiste){
 const dir=pruefeFilmordner(path.join(path.dirname(video),'standbilder'));fs.mkdirSync(dir,{recursive:true});
 return standbildzeiten(zeitleiste).map(([name,t])=>{const png=path.join(dir,path.basename(video,'.mp4')+'.'+name+'.png');
  ff(['-ss',t.toFixed(3),'-i',video,'-frames:v','1',png]);return png});
}
// Serie: alle Kurse aus kurse/index.json (oder die genannten) je quer und hochkant, höchstens zwei Renderläufe zugleich,
// danach Metadaten und Standbilder. Ein Fehler (z. B. hochkant über drei Minuten) hält die übrigen Filme nicht auf.
// node tools/kurs-film.mjs --serie [id …] --stumm [--film-dir …]
const indexIds=()=>JSON.parse(fs.readFileSync(path.join(ROOT,'kurse','index.json'),'utf8')).filter(k=>['entwurf','geprueft'].includes(k.stand)).map(k=>k.id);
export function serienauftraege(args,index=indexIds,
 {stimmeDir=path.join(os.homedir(),'.local/share/schachcoach/kurse/stimme')}={}){
 const i=args.findIndex(a=>a.startsWith('--')),ids=i<0?args:args.slice(0,i),rest=i<0?[]:args.slice(i);
 if(rest.includes('--format')||rest.includes('--plan'))throw Error('Die Serie rendert immer quer und hochkant; --format und --plan nur beim Einzelaufruf.');
 const liste=ids.length?ids:index();if(!liste.length||new Set(liste).size!==liste.length)throw Error('Kursliste ist leer oder enthält doppelte Kennungen.');
 const auftraege=liste.flatMap(id=>{
  // Kennung vor jeder Pfadbildung prüfen. Vorhandener, aber defekter Export ist ein Fehler statt stiller Ersatz.
  argumente([id,'--stumm']);
  const ton=rest.includes('--stumm')||rest.includes('--clips-dir')?[]:
   fs.existsSync(path.join(stimmeDir,id,'index.json'))?['--clips-dir',path.join(stimmeDir,id)]:['--stumm'];
  return ['quer','hoch'].map(format=>({id,format,args:[id,'--format',format,...rest,...ton]}));
 });
 for(const a of auftraege)argumente(a.args);
 return auftraege;
}
// Inhalt statt Datum: Kurse, abgeleitete Tafeln, Renderer und Tonpakete bestimmen, ob ein Film neu entsteht.
export function serienkennung(a,{kurseDir=path.join(ROOT,'kurse'),quellen=[
 'tools/kurs-film.mjs','tools/kurs-film.html','kurse.js','folgen.js','board.js','chess.js','explain.js','voice.js'
]}={}){
 const opt=argumente(a.args),K=JSON.parse(fs.readFileSync(path.join(kurseDir,opt.id+'.json'),'utf8'));
 const h=createHash('sha256'),add=x=>h.update(JSON.stringify(x)+'\n');
 // Nur der eigene Merkspruch zählt: ein neuer Spruch eines anderen Kurses macht keinen fertigen Film veraltet.
 const d=kursdaten(K,kurseDir);
 add({format:opt.format,stumm:opt.stumm,K,W:JSON.parse(fs.readFileSync(path.join(kurseDir,opt.id+'.wert.json'),'utf8')),...d,sprueche:eigenerSpruch(K,d.sprueche)});
 for(const f of quellen){add(f);h.update(fs.readFileSync(path.join(ROOT,f)))}
 if(!opt.stumm){const {A,lokal}=stimmeExport(opt.clipsDir);add(A);for(const pack of A.packs){add(pack);h.update(fs.readFileSync(lokal(pack)))}}
 return h.digest('hex');
}
// Vor jedem Serienlauf: Kurs, Bewertung und Merksprüche im Worktree müssen dem Stand auf main entsprechen,
// sonst entstünde ein Film aus einem alten Kurs. Die Blob-Hashes stehen danach in <id>.<f>.render.json.
const git=args=>{try{return execFileSync('git',args,{cwd:ROOT,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()||null}catch{return null}};
const eigenerSpruch=(K,sprueche)=>({[K.merksatz]:sprueche?.[K.merksatz]??null});
// Weicht nur merksprueche.json ab, zählt allein der Eintrag dieses Kurses (Merksprüche anderer Kurse ändern den Film nicht).
export function mainstand(id,{ref='main',blob=git,zeige=f=>git(['show',ref+':'+f]),lies=f=>fs.readFileSync(path.join(ROOT,f),'utf8')}={}){
 argumente([id,'--stumm']);const blobs={},ab=[];
 for(const f of ['kurse/'+id+'.json','kurse/'+id+'.wert.json','kurse/merksprueche.json']){
  const hier=blob(['hash-object','--',f]),dort=blob(['rev-parse','--verify','-q',ref+':'+f]);blobs[f]=hier;
  if(hier&&hier===dort)continue;
  if(f==='kurse/merksprueche.json'&&hier&&dort&&!ab.length){
   const K=JSON.parse(lies('kurse/'+id+'.json')),eigen=x=>JSON.stringify(eigenerSpruch(K,JSON.parse(x)));
   if(eigen(lies(f))===eigen(zeige(f)))continue;
  }
  ab.push(`${f} (Worktree ${hier?.slice(0,8)||'fehlt'}, ${ref} ${dort?.slice(0,8)||'fehlt'})`);
 }
 if(ab.length)throw Error(`Kurs ${id} weicht vom Stand auf ${ref} ab: ${ab.join('; ')}. Erst main hereinholen (git merge ${ref}), dann neu starten.`);
 return blobs;
}
// Ton-Index als Git-Blob-Hash, damit er sich mit „git hash-object“ nachprüfen lässt.
export function tonblob(clipsDir){
 const b=fs.readFileSync(stimmeExport(clipsDir).lokal('index.json'));
 return createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
}
const dateistand=f=>{const s=fs.statSync(f);if(!s.isFile()||!s.size)throw Error('Leere oder fehlende Filmdatei: '+f);return [s.size,s.mtimeMs]};
// Übersicht nach der Serie: Metadaten aller vorhandenen Filme neu (außer den eben geschriebenen) und uebersicht.json im Filmordner.
const BILDFOLGE=['einstieg','frage','antwort','statistik','merkspruch'];
function tonspurDa(video){
 try{return JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','a','-show_entries','stream=codec_type','-of','json',video],{encoding:'utf8'})).streams.length>0}
 catch{return null}
}
export async function filmuebersicht(out,ids,{schon=new Set(),meta=metaMain,tonspur=tonspurDa}={}){
 for(const id of ids)argumente([id,'--stumm']);
 const dir=pruefeFilmordner(out),bilderDir=path.join(dir,'standbilder');
 const pngs=fs.existsSync(bilderDir)?fs.readdirSync(bilderDir).filter(n=>n.endsWith('.png')):[];
 const rang=n=>{const i=BILDFOLGE.indexOf(n.split('.').at(-2));return i<0?BILDFOLGE.length:i};
 const liste=[];
 for(const id of ids)for(const format of ['quer','hoch']){
  const name=id+'.'+format,video=path.join(dir,name+'.mp4');
  if(!fs.existsSync(video)){liste.push({id,format,fehlt:true});continue}
  const e={id,format,video:name+'.mp4'};
  try{const z=JSON.parse(fs.readFileSync(path.join(dir,name+'.json'),'utf8'));e.sekunden=z.length?z.at(-1).t1:0}catch{e.sekunden=null}
  e.ton=tonspur(video);e.meta='meta/'+name+'.txt';
  e.standbilder=pngs.filter(n=>n.startsWith(name+'.')).sort((a,b)=>rang(a)-rang(b)||a.localeCompare(b)).map(n=>'standbilder/'+n);
  if(!schon.has(name))try{await meta([id,'--format',format,'--film-dir',dir])}catch(err){e.metaFehler=err.message}
  liste.push(e);
 }
 const ziel=path.join(dir,'uebersicht.json'),tmp=ziel+'.tmp';
 fs.writeFileSync(tmp,JSON.stringify(liste,null,1)+'\n');fs.renameSync(tmp,ziel);
 return liste;
}
export async function serie(args,{einzeln=film,meta=metaMain,bilder=standbilder,parallel=1,kennung=serienkennung,index,stimmeDir,uebersicht=filmuebersicht,stand=mainstand,pruefen=tonpruefung}={}){
 // Der Produktionsport gehört genau einem Renderer; parallele Arbeiter würden denselben Port belegen.
 if(parallel!==1)throw Error('Die Serie rendert nacheinander auf Port 8992.');
 const auftraege=serienauftraege(args,index,{stimmeDir}),ergebnis=[],schon=new Set(),ordner=new Set();
 // Abweichung von main bricht die ganze Serie vor dem ersten Film ab, mit Datei und beiden Hashes in der Meldung.
 const staende=new Map(stand?[...new Set(auftraege.map(a=>a.id))].map(id=>[id,stand(id)]):[]);
 for(const a of auftraege){
  try{
   const opt=argumente(a.args),out=opt.filmDir||filmordner(),name=a.id+'.'+a.format;ordner.add(out);
   const marker=path.join(out,name+'.render.json'),video=path.join(out,name+'.mp4'),zeitleiste=path.join(out,name+'.json');
   const key=kennung?kennung(a):null;let r,uebersprungen=false;
   if(key){try{const alt=JSON.parse(fs.readFileSync(marker,'utf8'));
    if(alt.kennung===key&&JSON.stringify(alt.dateien)===JSON.stringify([dateistand(video),dateistand(zeitleiste)])){
     r={...alt.ergebnis,video,zeitleiste};uebersprungen=true;
    }
   }catch(e){if(!['ENOENT'].includes(e.code)&&!(e instanceof SyntaxError))throw e}}
   if(!r)r=await einzeln(a.args);
   await meta([a.id,'--format',a.format,...opt.filmDir?['--film-dir',opt.filmDir]:[]]);schon.add(name);
   const zeit=JSON.parse(fs.readFileSync(r.zeitleiste,'utf8'));
   const stand=bilder(r.video,zeit),pruefung=pruefen?pruefen(r.video,zeit,{stumm:opt.stumm}):null;
   if(key){
    if(kennung(a)!==key)throw Error('Eingaben während des Renderns geändert; nächster Aufruf rendert erneut.');
    const blobs={...staende.get(a.id),ton:opt.stumm?null:tonblob(opt.clipsDir)};
    const tmp=marker+'.tmp';fs.writeFileSync(tmp,JSON.stringify({kennung:key,dateien:[dateistand(video),dateistand(zeitleiste)],blobs,pruefung,
     ergebnis:{sekunden:r.sekunden,meldungen:r.meldungen}})+'\n');fs.renameSync(tmp,marker);
   }
   // Eine fehlgeschlagene Prüfung steht in render.json und macht den Lauf rot; der Film bleibt zum Ansehen liegen.
   ergebnis.push({id:a.id,format:a.format,video:r.video,sekunden:r.sekunden,standbilder:stand,meldungen:r.meldungen,uebersprungen,stumm:opt.stumm,pruefung,
    ...pruefung&&!pruefung.ok?{fehler:'Tonprüfung: '+pruefung.fehler.join(' ')}:{}});
  }catch(e){ergebnis.push({id:a.id,format:a.format,fehler:e.message})}
 }
 // Die Übersicht umfasst den ganzen Index, nicht nur die eben gerenderten Kurse.
 let alle=[];try{alle=(index||indexIds)()}catch{}
 const ids=[...new Set([...alle,...auftraege.map(a=>a.id)])];
 for(const out of ordner)try{await uebersicht(out,ids,{schon})}catch(e){ergebnis.push({id:'uebersicht',format:'',fehler:e.message})}
 return ergebnis;
}
export async function main(args=process.argv.slice(2)){
 if(args[0]==='--reihenplan'){
  const opt={},namen={'--film-dir':'filmDir','--stimme-dir':'stimmeDir','--ansagen':'ansagen'};
  for(let i=1;i<args.length;i+=2){if(!namen[args[i]]||!args[i+1]||args[i+1].startsWith('--')||opt[namen[args[i]]])throw Error('Reihenplan: unbekannter, doppelter oder unvollständiger Parameter '+args[i]);opt[namen[args[i]]]=args[i+1]}
  return reihendateien(opt);
 }
 if(args[0]==='--serie'){const r=await serie(args.slice(1));
  for(const f of r){if(f.fehler)console.error(`Fehler ${f.id} ${f.format}: ${f.fehler}`);for(const m of f.meldungen||[])console.error(`Hinweis ${f.id} ${f.format}: ${m}`)}
  if(r.some(f=>f.fehler))process.exitCode=1;return r}
 if(!args.includes('--plan'))mainstand(argumente(args).id);
 const r=await film(args);for(const m of r.meldungen)console.error('Hinweis: '+m);
 return r;
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 main().then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e.message);process.exitCode=1});
}
