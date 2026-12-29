// KN: reproduzierbare Tablebase-Belege, keine Laufzeit-Abhängigkeit der App.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {Chess} from '../chess.js';

export const PILOTEN=['n-turmmatt','n-schluesselfelder','n-lucena'];
const ROOT=new URL('../',import.meta.url);
const ENDPOINT='https://tablebase.lichess.ovh/standard';
const KATEGORIEN=new Set(['win','loss','draw','cursed-win','blessed-loss']);
export const epd=fen=>fen.split(' ').slice(0,4).join(' ');
const kanonisch=fen=>`${epd(new Chess(fen).fen())} 0 1`;
const hash=s=>createHash('sha256').update(s).digest('hex');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
export const wert=k=>k==='win'?1:k==='loss'?-1:0;
const distanz=m=>Math.abs(m.dtm??m.dtz??0);

export function validiere(fen,d){
 const c=new Chess(fen),legal=c.moves().sort();
 if(!KATEGORIEN.has(d?.category)||!Array.isArray(d.moves))throw Error('Ungültige Tablebase-Antwort');
 for(const n of ['dtz','dtm'])if(d[n]!==null&&!Number.isInteger(d[n]))throw Error(`Ungültiges ${n}`);
 if(JSON.stringify(d.moves.map(m=>m.san).sort())!==JSON.stringify(legal))throw Error('Tablebase-Züge unvollständig/illegal');
 for(const m of d.moves){
  if(!KATEGORIEN.has(m.category))throw Error('Unbekannte Zugkategorie');
  for(const n of ['dtz','dtm'])if(m[n]!==null&&!Number.isInteger(m[n]))throw Error(`Ungültiges Zug-${n}`);
 }
 return d;
}

export class Tablebase {
 constructor({cache=path.join(os.tmpdir(),'schachcoach-kurse','kn-tablebase'),offline=false,fetcher=fetch,sleep=pause,now=Date.now}={}){
  Object.assign(this,{cache:path.resolve(cache),offline,fetcher,sleep,now});
  const relativ=path.relative(fileURLToPath(ROOT),this.cache);
  if(!relativ.startsWith('..'+path.sep)&&relativ!=='..'&&!path.isAbsolute(relativ))throw Error('Tablebase-Cache muss außerhalb des Repositories liegen');
  // Auch bei versehentlich parallelen Aufrufern nur eine Anfrage zugleich.
  this.queue=Promise.resolve();this.last=null;this.abfragen=0;
 }
 lade(fen){
  const arbeit=this.queue.then(()=>this._lade(kanonisch(fen)));
  this.queue=arbeit.catch(()=>{});return arbeit;
 }
 async _lade(fen){
  if(new Chess(fen).board().flat().filter(Boolean).length>7)throw Error('Mehr als sieben Steine: separat mit Stockfish Tiefe 30 prüfen');
  const datei=path.join(this.cache,hash(fen)+'.json');
  try{
   const alt=JSON.parse(await fs.readFile(datei,'utf8'));
   if(alt.fen!==fen||alt.url!==`${ENDPOINT}?fen=${encodeURIComponent(fen)}`)throw Error('Cache-Zuordnung falsch');
   validiere(fen,alt.antwort);return alt;
  }catch(e){if(e.code!=='ENOENT')throw e;}
  if(this.offline)throw Error(`Fehlender Offline-Beleg: ${fen}`);
  await fs.mkdir(this.cache,{recursive:true});
  const url=`${ENDPOINT}?fen=${encodeURIComponent(fen)}`;
  for(let versuch=0;versuch<4;versuch++){
   if(this.last!==null)await this.sleep(Math.max(0,500-(this.now()-this.last)));
   this.last=this.now();this.abfragen++;
   const r=await this.fetcher(url,{signal:AbortSignal.timeout(30000)});
   if(r.status===429){
    if(versuch===3)throw Error('Tablebase bleibt gedrosselt; Cache erhalten, später fortsetzen');
    await this.sleep(Math.max(60000,Number(r.headers?.get('retry-after')??0)*1000||0));continue;
   }
   if(!r.ok)throw Error(`Tablebase HTTP ${r.status}: ${fen}`);
   const antwort=validiere(fen,await r.json());
   const beleg={fen,url,stand:new Date(this.now()).toISOString(),antwort};
   await fs.writeFile(datei+'.tmp',JSON.stringify(beleg));await fs.rename(datei+'.tmp',datei);
   return beleg;
  }
 }
}

export function beste(d){
 // Zugkategorien gelten für die danach ziehende Seite. Cursed win/blessed
 // loss sind unter der 50-Züge-Regel remis und kein gesicherter Gewinn.
 const ziel=wert(d.category);
 return d.moves.filter(m=>-wert(m.category)===ziel);
}
export function gegenwehr(d){
 const z=beste(d);
 // In Verluststellung längstes Matt, ohne DTM längster Weg zum Nullzug.
 // In Remisstellung bleiben sämtliche haltenden Antworten erlaubt.
 if(wert(d.category)!==-1)return z;
 const laengste=Math.max(...z.map(distanz));
 return z.filter(m=>distanz(m)===laengste);
}
function besterLernzug(d,bevorzugt){
 const z=beste(d);if(!z.length)throw Error('Kein zielführender Zug');
 const plan=z.find(m=>m.san===bevorzugt);if(plan)return plan;
 return [...z].sort((a,b)=>distanz(a)-distanz(b)||a.san.localeCompare(b.san,'en'))[0];
}
function projektion(b){
 const d=b.antwort;
 return {fen:b.fen,tb:d.category,dtz:d.dtz,dtm:d.dtm,
  quelle:{art:'tablebase',url:b.url,stand:b.stand,sha256:hash(JSON.stringify(d))},
  zuege:d.moves.map(m=>({san:m.san,tb:m.category,dtz:m.dtz,dtm:m.dtm}))};
}

export async function pilot(e,tb){
 const c=new Chess(e.fen),stellungen={},baum={},auch={},folge=[],fehler=[];
 const lade=async fen=>{
  const b=await tb.lade(fen);stellungen[epd(fen)]=projektion(b);return b.antwort;
 };
 const start=await lade(c.fen());
 const ergebnis=wert(start.category)*(c.turn()===e.seite?1:-1);
 if(ergebnis!==(e.ziel==='gewinn'?1:0))throw Error(`${e.id}: Ziel stimmt nicht mit Tablebase überein`);
 const plaene={
  'n-turmmatt':['Ra4'],
  'n-schluesselfelder':['Kf2'],
  'n-lucena':['Rd1+','Rd4']
 };
 let eigene=0,ende;
 for(let ply=0;ply<160;ply++){
  const d=await lade(c.fen());
  if(c.isCheckmate()){ende='matt';break;}
  if(ply&&folge.at(-1).includes('=')&&wert(d.category)*(c.turn()===e.seite?1:-1)===1){ende='umwandlung';break;}
  if(c.isGameOver())throw Error(`${e.id}: unerwartetes Remis`);
  const key=epd(c.fen());let m;
  if(c.turn()===e.seite){
   m=besterLernzug(d,plaene[e.id]?.[eigene++]);
   auch[key]=beste(d).filter(z=>z.san!==m.san).map(z=>z.san);
   // Für jede akzeptierte Alternative genau eine belegte Gegnerantwort-Ebene.
   // Danach übernimmt bei freiem Spiel die Browser-Engine, wie im Kursformat.
   for(const san of auch[key]){
    const a=new Chess(c.fen());a.move(san);const ad=await lade(a.fen());
    if(ad.moves.length)baum[epd(a.fen())]=gegenwehr(ad).map(z=>z.san);
   }
   if(!fehler.length){
    const schlecht=d.moves.filter(z=>-wert(z.category)<wert(d.category))
     .sort((a,b)=>(b.san.startsWith('R')?1:0)-(a.san.startsWith('R')?1:0)||a.san.localeCompare(b.san,'en'))[0];
    if(schlecht){
     const a=new Chess(c.fen());a.move(schlecht.san);const ad=await lade(a.fen());
     const antwort=gegenwehr(ad)[0];const widerlegung=[];
     if(antwort){a.move(antwort.san);widerlegung.push(antwort.san);await lade(a.fen());}
     fehler.push({fen:c.fen(),m:schlecht.san,tb:-wert(schlecht.category)===-1?'loss':'draw',widerlegung,ende:a.isInsufficientMaterial()?'materialremis':'tablebase'});
    }
   }
  }else{
   const z=gegenwehr(d);baum[key]=z.map(m=>m.san);m=z[0];
  }
  if(!m)throw Error(`${e.id}: keine Fortsetzung`);
  c.move(m.san);folge.push(m.san);
 }
 if(!ende||!fehler.length)throw Error(`${e.id}: Folge oder Fehlzug fehlt`);
 return {...e,stufe:e.id==='n-lucena'?1600:1400,muster:[],pruefung:'tablebase',
  urteil:{tb:ergebnis===1?'win':'draw',dtz:start.dtz,dtm:start.dtm,sicht:'am-zug',quelle:stellungen[epd(e.fen)].quelle},
  plan:plaene[e.id],folge,ende,auch,baum,fehler,stellungen};
}

// Achtsteiniger Durchbruch: Engine-Belege bleiben von exaktem Tablebase-WDL getrennt.
export async function durchbruch(e,analyse,quelle){
 if(e.id!=='n-durchbruch')throw Error('Engine-Prüfung nur für n-durchbruch');
 const stellungen={};
 const lade=async c=>{
  const key=epd(c.fen());if(stellungen[key])return stellungen[key];
  const r=(await analyse(c.fen(),{depth:30,multi:1}))[0];
  if(!r||r.depth<30||!Number.isFinite(r.cp)||!r.pv?.length)throw Error('Unvollständiger Tiefe-30-Beleg');
  const a=new Chess(c.fen()),pv=r.pv.map(u=>a.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san);
  return stellungen[key]={fen:c.fen(),cp:r.cp*(c.turn()==='w'?1:-1),tiefe:r.depth,pv,quelle};
 };
 const start=await lade(new Chess(e.fen));
 if(start.cp<200||start.pv[0]!=='b6')throw Error('Engine bestätigt b6/Gewinn nicht');
 const varianten=[];
 for(const antwort of ['axb6','cxb6']){
  const c=new Chess(e.fen),folge=['b6',antwort];for(const m of folge)c.move(m);
  const nachSchlag=await lade(c);
  if(nachSchlag.cp<200)throw Error('Schlagantwort hält das Gewinnziel nicht');
  let umwandlung=false;
  for(let n=0;n<40&&!umwandlung;n++){
   const r=await lade(c);
   for(const san of r.pv){
    const m=c.move(san);folge.push(san);
    if(m.promotion){umwandlung=true;break;}
    if(c.isGameOver())throw Error('Unerwartetes Ende vor Umwandlung');
   }
  }
  if(!umwandlung)throw Error('Keine Umwandlung in der Engine-Folge');
  const ende=await lade(c);
  if(ende.cp<200)throw Error('Umwandlung nicht als gewonnen berechnet');
  varianten.push({nach:antwort,folge,ende:'umwandlung',fen:c.fen()});
 }
 return {...e,stufe:1400,muster:[],pruefung:'engine',
  urteil:{ergebnis:'win',cp:start.cp,sicht:'weiss',quelle},
  engine:{varianten,stellungen}};
}

async function engineMain(){
 const exe=process.env.STOCKFISH;
 if(!exe||!path.isAbsolute(exe))throw Error('STOCKFISH muss einen absoluten nativen Programmpfad nennen');
 const {open}=await import('./engine.mjs');
 const quelle={art:'engine',name:'Stockfish',tiefe:30,threads:8,hashMB:256,
  binarySha256:hash(await fs.readFile(exe)),stand:new Date().toISOString()};
 const motor=await open({exe,threads:8,hash:256});
 try{
  const ziel=new URL('kurse/plan/endspiele.json',ROOT),liste=JSON.parse(await fs.readFile(ziel));
  const i=liste.findIndex(e=>e.id==='n-durchbruch');if(i<0)throw Error('Durchbruch fehlt');
  liste[i]=await durchbruch(liste[i],(fen,opts)=>motor.analyse(fen,opts),quelle);
  const tmp=new URL('kurse/plan/endspiele.json.tmp',ROOT);
  await fs.writeFile(tmp,JSON.stringify(liste,null,2)+'\n');await fs.rename(tmp,ziel);
  console.log(`n-durchbruch: ${Object.keys(liste[i].engine.stellungen).length} Tiefe-30-Belege, beide Schlagantworten bis Umwandlung`);
 }finally{motor.close();}
}

async function main(){
 const args=process.argv.slice(2),offline=args.includes('--offline');
 if(args.length===1&&args[0]==='--durchbruch')return engineMain();
 const ci=args.indexOf('--cache');
 if(args.some((a,i)=>!['--pilot','--offline','--cache'].includes(a)&&i!==ci+1))throw Error('Aufruf: node tools/kurs-tb.mjs --pilot [--offline] [--cache /tmp/…]');
 const cache=ci<0?undefined:args[ci+1];if(ci>=0&&!cache)throw Error('--cache braucht einen Pfad');
 const ziel=new URL('kurse/plan/endspiele.json',ROOT),liste=JSON.parse(await fs.readFile(ziel));
 const tb=new Tablebase({cache,offline});
 for(const id of PILOTEN){
  const i=liste.findIndex(e=>e.id===id);if(i<0)throw Error(`Pilot fehlt: ${id}`);
  liste[i]=await pilot(liste[i],tb);
  // Ein fertiger Pilot bleibt auch bei späterem Netzabbruch erhalten.
  const tmp=new URL('kurse/plan/endspiele.json.tmp',ROOT);
  await fs.writeFile(tmp,JSON.stringify(liste,null,2)+'\n');await fs.rename(tmp,ziel);
  console.log(`${id}: ${liste[i].folge.length} Halbzüge, ${Object.keys(liste[i].stellungen).length} Belege`);
 }
 console.log(`Neue Tablebase-Abfragen: ${tb.abfragen}; Cache: ${tb.cache}`);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.cause?`${e.message}: ${e.cause.message}`:e.message);process.exitCode=1;});
