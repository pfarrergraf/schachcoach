// KN: reproduzierbare Tablebase-Belege, keine Laufzeit-Abhängigkeit der App.
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {Chess} from '../chess.js';

export const PILOTEN=['n-turmmatt','n-schluesselfelder','n-lucena'];
// Volle Tablebase-Tabellen bleiben außerhalb des Repos (aus dem Cache neu erzeugbar).
function ablage(){
 const haupt=path.join(os.homedir(),'.local','share','schachcoach','kurse','tb');
 try{fsSync.mkdirSync(haupt,{recursive:true});fsSync.accessSync(haupt,fsSync.constants.W_OK);return haupt;}
 catch{return path.join(os.tmpdir(),'schachcoach-kurse','tb');}
}
export const TB_ABLAGE=ablage();
const ROOT=new URL('../',import.meta.url);
const ENDPOINT='https://tablebase.lichess.ovh/standard';
const KATEGORIEN=new Set(['win','loss','draw','cursed-win','blessed-loss']);
export const epd=fen=>fen.split(' ').slice(0,4).join(' ');
const kanonisch=fen=>`${epd(new Chess(fen).fen())} 0 1`;
const hash=s=>createHash('sha256').update(s).digest('hex');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
export const wert=k=>k==='win'?1:k==='loss'?-1:0;
// Serien-Ablage nach Inhalt benannt: <id>.<8 Hex des sha256 über den Eintrag aus endspiele.json>.json.
// So liegen alter und neuer Stand nebeneinander; ein Lauf überschreibt nie, was main gerade liest.
export const serieName=e=>`${e.id}.${hash(JSON.stringify(e)).slice(0,8)}.json`;
export const serieDatei=e=>path.join(TB_ABLAGE,'serie',serieName(e));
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
 constructor({cache=path.join(TB_ABLAGE,'roh'),offline=false,fetcher=fetch,sleep=pause,now=Date.now}={}){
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
export function besterLernzug(d,bevorzugt){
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

// Lehrweg je Pilot: `lehre` spielt beide Seiten nach dem Lehrbuch (die
// Tablebase prüft nur, dass jeder eigene Zug das Ziel hält), `plan` bevorzugt
// eigene Züge gegen die zäheste Verteidigung. Ohne `lehre` ist die Folge selbst
// die zäheste Linie. Fehler sind kuratiert und werden gegen die Tablebase geprüft.
export const LEHRE={
 'n-turmmatt':{stufe:1400,plan:['Ra4'],fehler:[
  {vor:'Ra4 Kd5 Kd2 Kc5 Kd3 Kd6 Kd4 Ke6 Ra5 Kd6 Ra6+ Kd7 Ke5 Kc7 Kd5 Kb7 Rc6 Ka7 Kc4 Kb7 Kb5 Ka7 Rb6 Ka8',m:'Ka6',widerlegung:[]},
  {vor:'Ra4 Kd5 Kd2 Kc5 Kd3 Kd6 Kd4 Ke6 Ra5 Kd6 Ra6+ Kd7 Ke5 Kc7 Kd5 Kb7 Rc6 Ka7 Kc4 Kb7 Kb5 Ka7 Rb6 Ka8 Kc6 Ka7 Kc7 Ka8',m:'Rb7',widerlegung:[]}]},
 'n-schluesselfelder':{stufe:1400,plan:['Kf2'],fehler:[
  {vor:'',m:'e4',widerlegung:['Kd6','Kf2','Ke5']},
  {vor:'',m:'Ke1',widerlegung:['Kd5','Kd2','Kd4']}]},
 'n-lucena':{stufe:1600,plan:['Rd1+','Rd4'],
  lehre:['Rd1+','Ke7','Rd4','Ra1','Kc7','Rc1+','Kb6','Rb1+','Kc6','Rc1+','Kb5','Rb1+','Rb4'],fehler:[
  {vor:'Rd1+ Ke7 Kc7 Rc2+ Kb6 Rb2+',m:'Kc5',widerlegung:['Rxb7']},
  {vor:'Rd1+ Ke7 Rd4 Ke6 Kc7 Rc2+ Kb6 Rf2 Kc6 Rf8',m:'b8=Q',widerlegung:['Rxb8']}]}
};

export const SERIE=['n-opposition','n-quadrat','n-damenmatt','n-sechste','n-halten',
 'n-turm-grundreihenmatt','n-fern','n-reserve-tempo','n-springergabel-turm','n-turm-hinter-freibauer',
 'n-philidor','n-vancura','n-kurze-seite','n-falscher-laeufer','n-bauernrennen',
 'n-koenigsdurchbruch','n-turm-aktiver-koenig',
 'n-turm-abschneiden','n-turm-siebte-reihe','n-turm-spiess',
 'n-gedeckter-freibauer','n-laeuferspiess-turm','n-turm-bauer',
 'n-ungleiche-laeufer','n-randbauer','n-turm-abtausch-freibauer','n-vierte-reihe-opposition','n-ferne-opposition',
 'n-dame-spiess','n-matt-statt-patt','n-dame-schlaegt-turm','n-bauernrennen-schach','n-zwei-gegen-einen','n-dame-dauerschach',
 'n-damentausch-freibauer','n-turm-bauern-viertere','n-dame-bauer','n-laeufer-diagonale','n-dame-springerbauer','n-dreieck','n-turm-spiess-randbauer',
 'n-turm-umwandlung-schach','n-turm-verbundene-bauern','n-turm-bauer-mit-schach',
 'n-opposition-bauernopfer','n-passiv-laeuferbauer','n-philidor-von-hinten','n-turm-randbauer-g7','n-springer-bauer-gabel',
 'n-randbauer-abschneiden','n-turm-seitenschach','n-turm-frontal','n-verbundene-freibauern','n-getrennte-freibauern',
 'n-turm-bauern-von-hinten'];
// Vorrang haben die übertragbaren Lehrzüge; die Tablebase darf sie ablehnen.
export const SERIENPLAN={
 'n-opposition':['Kd4'],
 'n-quadrat':['a5','a6','a7','a8=Q'],
 'n-damenmatt':['Qd3'],
 'n-sechste':['Kd6'],
 'n-halten':['Ke7'],
 'n-turm-grundreihenmatt':['Ra8+','Rxb8#'],
 // Der a-Bauer ist Köder; der König geht derweil zum g-Bauern und schlägt auf g6.
 'n-fern':['a5','Kf4','Kg5','Kxg6'],
 'n-reserve-tempo':['h3','h4'],
 'n-springergabel-turm':['Nf6+','Nxg8'],
 'n-turm-hinter-freibauer':['Rb1','b6'],
 // Remis: Turm auf die sechste, nach e6 von hinten Schach geben.
 'n-philidor':['Ra6','Ra1','Rd1+','Re1+'],
 // Turm greift a6 von der Seite an und schacht, sobald der König naht.
 'n-vancura':['Kh7','Rf5+','Rf6+','Rf7+','Rf8+','Rf7+','Rf6+'],
 // König auf die kurze Seite, Turm schacht von der langen.
 'n-kurze-seite':['Kf8','Kg7','Rb7+','Rb6+','Rb7+'],
 // In die Ecke vor dem Bauern, die der Läufer nicht beherrscht.
 'n-falscher-laeufer':['Ke7','Kf7','Kg8','Kh8','Kg8','Kh8'],
 // Sofort laufen: Die Dame auf a8 deckt h1 über die lange Diagonale.
 'n-bauernrennen':['a6','a7','a8=Q'],
 'n-koenigsdurchbruch':['Kd4'],
 'n-turm-aktiver-koenig':['Kf6'],
 // Die d-Linie sperrt den schwarzen König vom Freibauern ab.
 'n-turm-abschneiden':['Rd1'],
 // Aus dem Bauernschach nehmen; der Turm hält den König auf Reihe acht.
 'n-turm-siebte-reihe':['Kxg6'],
 'n-turm-spiess':['Rh1+','Rxh8'],
 // Der gedeckte Freibauer bindet den König; der eigene König holt den h-Bauern.
 'n-gedeckter-freibauer':['Ke3','Kf3','Kg3','Kxh2'],
 'n-laeuferspiess-turm':['Bb2+','Bxh8'],
 // Der Turm sperrt die fünfte Reihe; der Bauer läuft ohne seinen König.
 'n-turm-bauer':['Rf5'],
 // Remis: Der König bleibt vor dem b-Bauern; der Läufer bewacht d1 von weitem,
 // blockiert dann auf d1 und weicht dem König nach c2 aus.
 'n-ungleiche-laeufer':['Bf3','Bg4','Bd1','Bc2'],
 // Remis: Der König bleibt auf der c-Linie und sperrt den anderen in die Ecke.
 'n-randbauer':['Kc2','Kc1','Kc2'],
 // Erst die Türme tauschen (kein Schach), dann der König vor den Bauern, erst danach zieht der Bauer.
 'n-turm-abtausch-freibauer':['Rxd8','Kb6'],
 // Opposition halten; nach dem Bauernvorstoß auf die Umwandlungslinie zurück.
 'n-vierte-reihe-opposition':['Kc6'],
 // Nur Kd4 gewinnt: König aktivieren, bevor die Bauern vorgehen.
 'n-ferne-opposition':['Kd4','Ke5','Kxf5'],
 // Schach auf der langen Diagonale: Erst den König vertreiben, dann die Dame nehmen.
 'n-dame-spiess':['Qb2+','Qxh8'],
 'n-matt-statt-patt':['Qd8#'],
 'n-dame-schlaegt-turm':['Qxd8+'],
 // Die Umwandlung mit Schach gewinnt das Tempo vor dem schwarzen g-Bauern.
 'n-bauernrennen-schach':['d8=Q+'],
 // König aktivieren; den g-Bauern als späteres Reservetempo behalten.
 'n-zwei-gegen-einen':['Kf2','Ke3'],
 // Sofort Schach geben: Jede ruhige Zeit wandelt Schwarz den a-Bauern um.
 'n-dame-dauerschach':['Qe6+'],
 // Aus dem Schach heraus die Damen tauschen; der König geht vor dem Bauern.
 'n-damentausch-freibauer':['Qxd8+','Kf7'],
 // Die Bauern ziehen gemeinsam; gegen das Seitenschach deckt der Turm auf d4.
 'n-turm-bauern-viertere':['g5','Rd4'],
 // Mit Schach den König vor den Bauern zwingen; erst dann den eigenen heranführen.
 'n-dame-bauer':['Qe4+','Qd3+','Qe3+','Kd4'],
 // Der Läufer erreicht von a3 über b4 die Umwandlungsdiagonale e1.
 'n-laeufer-diagonale':['Ba3','Bb4','Bxe1'],
 // Der König nähert sich; auf b5 bewacht die Dame das Umwandlungsfeld b1.
 'n-dame-springerbauer':['Ke4','Qe5','Qd5+','Qb5','Qxb1'],
 // Über d4 und c4 zurück nach d5: gleiche Stellung, diesmal muss Schwarz ziehen.
 'n-dreieck':['Kd4','Kc4','Kd5'],
 // Nur auf h8 droht nach Rxa7 der Spieß Rh7+: Der König steht vor dem Turm.
 'n-turm-spiess-randbauer':['Rh8'],
 // Sofort mit Schach umwandeln: Der schwarze König greift g7 schon an.
 'n-turm-umwandlung-schach':['g8=Q+'],
 // Allein hält der Turm zwei verbundene Bauern auf der dritten Reihe nicht: Der König muss sofort heran.
 'n-turm-verbundene-bauern':['Kb2'],
 // Der König steht auf der siebten Reihe: Der Bauer fällt mit Schach, Schwarz gewinnt kein Tempo.
 'n-turm-bauer-mit-schach':['Rxc7+'],
 // Aus dem Schach f6+ heraus tauschen; danach nimmt nur Kf5 die Opposition.
 'n-opposition-bauernopfer':['gxf6+'],
 // Gegen den Läuferbauern reicht die passive Verteidigung nicht: Nach f6 verliert jeder schwarze Zug.
 'n-passiv-laeuferbauer':['f6'],
 // Rückenschach treibt den König zurück; danach bleibt das Umwandlungsfeld e8 gedeckt.
 'n-philidor-von-hinten':['Rf1+'],
 // g7 und h7 halten die Umwandlung unter Kontrolle; der Turm weicht dem nahenden König aus.
 'n-turm-randbauer-g7':['Kh7','Kg7'],
 // Nach h3 gewinnt das Schach ein Tempo: Der Springer erreicht über g4 das Feld h2.
 'n-springer-bauer-gabel':['Ka2','Ka1','Nf6+','Ng4','Nxh2'],
 // Der König auf b6 hält c7 und b7; der Bauer läuft ohne Umweg durch.
 'n-randbauer-abschneiden':['a6','a7','a8=Q'],
 // Remis: Der König bleibt auf der kurzen Seite, der Turm schacht von der langen Seite aus der Ferne.
 'n-turm-seitenschach':['Ra6+','Ra5+','Ra6+'],
 // Remis: Der Turm schacht von vorn; greift der König ihn an, zieht er auf die achte Reihe und schacht von dort.
 'n-turm-frontal':['Rd6+','Rd8','Rc8+','Rb8+','Rc8+'],
 // e7 steht sofort unter dem Schutz von d6 – derselbe Gedanke wie in den Fehlerfragen.
 'n-verbundene-freibauern':['e7'],
 // Greift der König einen Bauern an, zieht der andere: Nach b6 Kc6 läuft f6, nach Kd6 b7.
 'n-getrennte-freibauern':['b6'],
 // Der Turm steht auf a1 vor dem Bauern und schlägt ihn sofort, dann das Turmmatt.
 'n-turm-bauern-von-hinten':['Rxa4']
};
const SERIENFEHLER={
 // Nach Ra7 genügt h6: Luft, das Matt ist weg, Schwarz behält zwei Mehrbauern.
 'n-turm-grundreihenmatt':[{vor:[],m:'Ra7',n:1}],
 // Die Startstellung verzeiht früh jeden König- und Bauernzug (Tablebase):
 // Der Fehler kommt erst, wenn der König seinem letzten Bauern nicht vorangeht.
 'n-fern':[{vor:'a5 Kc6 Kd4 Kb5 g5 Kxa5 Ke5 Kb5 Kf6 Kc6 Kxg6 Kd7 Kf5 Kd6'.split(' '),m:'Kf4'}],
 'n-damenmatt':[{vor:'Qd3 Ke6 Qe4+ Kf6 Qd5 Kg6 Qe5 Kf7 Qd6 Kg7 Qe6 Kh7 Qf6 Kg8 Qe7 Kh8'.split(' '),m:'Qf7'}],
 // h4 verbraucht beide Tempi auf einmal: Nach h5 steht Weiß selbst im Zugzwang.
 'n-reserve-tempo':[{vor:[],m:'h4'}],
 // a4 läuft mit dem Bauern und lässt die Gabel Sf6+ aus: nur noch remis.
 'n-springergabel-turm':[{vor:[],m:'a4'}],
 // Der König zuerst lässt den Turm seitlich stehen; b7 zu früh nimmt dem Turm die Hilfe.
 'n-turm-hinter-freibauer':[{vor:[],m:'Kd4'},{vor:'Rb1 Kg6 b6 Kf5'.split(' '),m:'b7'}],
 // Turmtausch ins verlorene Bauernendspiel; passiv auf die Grundreihe, wenn
 // der Bauer auf e6 steht; Königszug statt Schach von hinten.
 'n-philidor':[{vor:[],m:'Rh3'},{vor:['Ra6','e6'],m:'Ra8'},{vor:'Ra6 e6 Ra1 Kd6'.split(' '),m:'Kf8'}],
 // König zum Bauern; Turm verlässt die sechste Reihe; Warten statt Schach.
 'n-vancura':[{vor:[],m:'Kf7'},{vor:['Kh7','Kc5'],m:'Rf1'},{vor:'Kh7 Kc5 Rf5+ Kb6'.split(' '),m:'Kg7'}],
 // König auf die lange Seite; Turm greift den Bauern von hinten an.
 'n-kurze-seite':[{vor:[],m:'Kd8'},{vor:'Kf8 Ra8+ Kg7 Ke7'.split(' '),m:'Re1'}],
 // Der König greift den Bauern an, statt in die Ecke zu laufen.
 'n-falscher-laeufer':[{vor:['Ke7','h5'],m:'Kf6'},{vor:'Ke7 h5 Kf7 h6 Kg8 Kg5'.split(' '),m:'Kf7'}],
 // Der König will den Bauern aufhalten und kostet das Tempo: h1=D deckt a8.
 'n-bauernrennen':[{vor:[],m:'Kb2',n:5}],
 // Seitlich eindringen statt mit Kd2 zurückzuweichen.
 'n-koenigsdurchbruch':[{vor:[],m:'Kd2'}],
 // Das sofortige Schach lässt dem schwarzen König Zeit und gibt den Gewinn ab.
 'n-turm-aktiver-koenig':[{vor:[],m:'Ra8+'}],
 // Den Bauern vorschieben, bevor der gegnerische König abgeschnitten ist.
 'n-turm-abschneiden':[{vor:[],m:'e6'}],
 // Das Schach verlassen, ohne den Bauern zu nehmen, gibt den Gewinn ab.
 'n-turm-siebte-reihe':[{vor:[],m:'Ke5'}],
 // Das naheliegende Schach auf der e-Linie verpasst den Turmspieß.
 'n-turm-spiess':[{vor:[],m:'Re5+'}],
 // Der König stützt den Freibauern, statt den h-Bauern aufzuhalten: Er wandelt um.
 'n-gedeckter-freibauer':[{vor:[],m:'Kc4'}],
 // Der König kommt näher und lässt das Schach auf der langen Diagonale aus.
 'n-laeuferspiess-turm':[{vor:[],m:'Kf4'}],
 // Der Turm hinter dem Bauern lässt den König nach vorn: nur remis.
 'n-turm-bauer':[{vor:[],m:'Rb1'}],
 // Der König greift an, statt den b-Bauern zu blockieren: b3 läuft durch.
 // Der Läufer im Zentrum geht verloren: Kxd5, und d2 ist nicht mehr zu halten.
 'n-ungleiche-laeufer':[{vor:[],m:'Ka4',n:1},{vor:['Bf3','d3'],m:'Bd5',n:1}],
 // Der König verlässt die c-Linie: Kb2 befreit den schwarzen König.
 'n-randbauer':[{vor:[],m:'Kd2'}],
 // Nach dem Tausch zu früh b5: Kc7 kommt vor den Bauern, nur remis.
 // Der Turm weicht dem Tausch aus: Rc8+ treibt den König vom Bauern weg, nur remis.
 'n-turm-abtausch-freibauer':[{vor:['Rxd8','Kxd8'],m:'b5'},{vor:[],m:'Rh1'}],
 // Der verfrühte Bauernvorstoß erlaubt der Dame, den Bauern zu nehmen.
 'n-dame-spiess':[{vor:[],m:'g7'}],
 // Ein Königszug lässt die Dame auf der offenen d-Linie ungedeckt.
 'n-dame-schlaegt-turm':[{vor:[],m:'Kb1',n:1}],
 // Ein Königszug erlaubt sofort g1=D: Das Damenendspiel ist nur noch remis.
 'n-bauernrennen-schach':[{vor:[],m:'Ka2'}],
 // Der ruhige Königszug lässt a1=D zu: Schwarz hat zwei Damen.
 'n-dame-dauerschach':[{vor:[],m:'Kf1',n:1}],
 // Nach dem Tausch zu früh e7+: Ke8 steht vor dem Bauern, nur remis.
 // Den Schach mit dem Bauern abdecken lässt Qxd1 zu.
 'n-damentausch-freibauer':[{vor:['Qxd8+','Kxd8'],m:'e7+',n:3},{vor:[],m:'e7',n:1}],
 // g6 zerreißt das Bauernpaar: Kxf6, und ein Bauer allein gewinnt nicht mehr.
 // f7 sieht nach Umwandlung aus, lässt aber den Turm auf e7 hängen.
 'n-turm-bauern-viertere':[{vor:['g5','Ra4+','Rd4','Ra1','f5','Re1+','Kf4','Rf1+','Kg4','Ra1','f6+','Ke6'],m:'g6'},
  {vor:['g5','Ra4+','Rd4','Ra1','f5','Re1+','Kf4','Rf1+','Kg4','Ra1','f6+','Ke6','Re4+','Kf7','Re7+','Kf8'],m:'f7'}],
 // König zu früh heranführen: Der Bauer wandelt um, das Damenendspiel ist remis.
 'n-dame-bauer':[{vor:[],m:'Kc4'},
  {vor:['Qe4+','Kf1'],m:'Kd4'},
  {vor:['Qe4+','Kf1','Qd3+','Ke1'],m:'Ke4'}],
 // Nach e2 muss der Läufer e1 bewachen; ein Königszug lässt die Dame zu.
 'n-laeufer-diagonale':[{vor:['Ba3','e2'],m:'Ka2'}],
 // Der falsche Königsweg erlaubt eine sichere Umwandlung, später sogar mit Schach.
 'n-dame-springerbauer':[{vor:[],m:'Kd4'},{vor:['Ke4','Ka1'],m:'Kd3'}],
 // Der Bauernvorstoß gibt den Zugzwang auf; der falsche Königsweg verliert c5.
 'n-dreieck':[{vor:[],m:'c6+',n:1},{vor:['Kd4','Kc6'],m:'Kc3',n:3}],
 // Erst den König heranführen lässt den Gewinn aus: Schwarz gibt weiter Schach.
 'n-turm-spiess-randbauer':[{vor:[],m:'Kf1'}],
 // Das Umwandlungsfeld zu decken kostet das Tempo: Kxg7.
 'n-turm-umwandlung-schach':[{vor:[],m:'Rb8'}],
 // Den Bauern anzugreifen kostet das Tempo des Königs: d2, und ein Bauer wandelt um.
 'n-turm-verbundene-bauern':[{vor:[],m:'Rh3'}],
 // Der Bauernzug statt Kf5 gibt die Opposition ab; nach Kf5 fxg5 muss der König zurückschlagen.
 'n-opposition-bauernopfer':[{vor:['gxf6+','Kf7'],m:'f5'},{vor:['Kf5','fxg5'],m:'fxg5'}],
 // Kf6 verstellt dem Bauern das Feld f6; f7+ zu früh lässt den König nach f8 vor den Bauern.
 'n-passiv-laeuferbauer':[{vor:[],m:'Kf6'},{vor:['f6','Rd8'],m:'f7+'}],
 // Ohne Rückenschach gewinnt Rh8+; vor e8 darf der König später nicht weichen.
 'n-philidor-von-hinten':[{vor:[],m:'Kd8'},{vor:['Rf1+','Ke5','Kd8','e7+'],m:'Kc7'}],
 // Zur f-Linie oder zur sechsten Reihe weichen erlaubt die Befreiung des Turms auf a8.
 'n-turm-randbauer-g7':[{vor:['Kf1'],m:'Kf7'},{vor:['Kf1','Kh7','Ke1'],m:'Kg6'}],
 // Ein Königszug statt des Springertempos lässt den Randbauern umwandeln.
 'n-springer-bauer-gabel':[{vor:['Ka2','h4','Ka1','h3'],m:'Kb2',n:3},
  {vor:['Ka2','h4','Ka1','h3','Nf6+','Kg6','Ng4','h2'],m:'Ka2',n:3}],
 // Gibt der König b7 frei, holt Schwarz den Randbauern: Kb7 und Kxa7.
 'n-randbauer-abschneiden':[{vor:['a6','Ke7','a7','Kd6','Ka6','Kc7'],m:'Kb5',n:1}],
 // Passiv auf der Grundreihe fehlt dem Turm die Schachdistanz; steht der König auf f6,
 // sperrt e6 das Seitenschach (nur Rf1+ hält); Ke8 läuft vor dem König auf d6 ins Schach Rh8+.
 'n-turm-seitenschach':[{vor:[],m:'Ra8'},{vor:['Ra6+','Kf5','Ra1','Kf6'],m:'Ra6+'},
  {vor:['Ra6+','Kd5','Ra5+','Kd6'],m:'Ke8'}],
 // Re7 bietet den Tausch an: Nach Rxe7+ Kxe7 ist das Bauernendspiel verloren. Steht der König schon auf d6,
 // scheitert das Frontalschach Rd8+ an Ke6 (droht Ra8#). Beide Widerlegungen auf einen Halbzug gekürzt,
 // sonst spielte die eigene Seite den schnellsten Verlust statt der Verteidigung.
 'n-turm-frontal':[{vor:[],m:'Re7',n:1},{vor:['Rd6+','Kc5','Rd8','e4','Rc8+','Kd6'],m:'Rd8+',n:1}],
 // Nebenweg: Weiß holt erst den König, Schwarz greift e6 an. Nebeneinander decken sich die Bauern
 // nicht: Jeder Königszug hält nur remis (Kxe6), nur der Vorstoß gewinnt. Danach deckt d6 den Bauern
 // e7; die Umwandlung mit Schach gibt diese Deckung auf (Kxe8). Widerlegung je ein Halbzug: Danach
 // hält jeder weiße Zug remis, das Werkzeug gäbe sonst ohne Not auch den zweiten Bauern her.
 'n-verbundene-freibauern':[{vor:['Kb2','Kg6','Kc3','Kf6'],m:'Kd4',n:1},
  {vor:['Kb2','Kg6','Kc3','Kf6','e7','Kf7'],m:'e8=Q+',n:1}],
 // Nach Ka2 Kc5 gewinnt jeder weiße Zug; der Fehler kommt erst, wenn der König einen Bauern geschlagen hat.
 // Dann muss der andere sofort laufen (Quadratregel), jeder Königszug hält nur remis. Im zweiten Nebenweg
 // ist f7 ein Köder: Der König geht nach f7 aus dem Weg, nur b6 gewinnt, Kb2 kommt einen Takt zu spät.
 'n-getrennte-freibauern':[{vor:['Ka2','Kc5','Kb3','Kxb5'],m:'Kc3',n:1},{vor:['f6','Ke6','f7','Kxf7'],m:'Kb2',n:1}],
 // Hat der Turm die a-Linie verlassen und der Bauer steht auf a2: Von b3 muss der Turm hinter den
 // Bauern (Ra3), der König kommt zu spät. Von c1 deckt der Turm a1 über die Grundreihe und muss dort
 // bleiben; der Seitenangriff Rc2 gibt a1 frei. Widerlegung je ein Halbzug: a1=Q, danach gewinnt Schwarz.
 'n-turm-bauern-von-hinten':[{vor:['Rb1','a3','Rb3','a2'],m:'Kf3',n:1},{vor:['Rc1','a3','Kf3','a2'],m:'Rc2',n:1}]
};

// Remis-Kurse: Lehrbuchversuche des Angreifers; jede Wahl gilt je Stellung
// weiter, so dass die Folge in eine belegte Zugwiederholung mündet.
export const SERIENGEGNER={
 // Schwarz nimmt den Köder, sobald es geht (gleich zäh wie das Abwarten).
 'n-fern':['Kc5','Kb5','Kxa5'],
 'n-philidor':['e6','Kd6','Ke5','Kd6'],
 'n-philidor-von-hinten':['Ke5','e7+','e8=Q+'],
 'n-vancura':['Kc5','Kb6','Kb7','Kb8','Kc7','Kb6'],
 'n-kurze-seite':['Ra8+','Ke7','Kd6','Kd7','Kd6'],
 // Kh6 wäre Patt: Weiß kommt mit dem falschen Läufer nicht weiter.
 'n-falscher-laeufer':['h5','h6','Kg5','Kg6','h7+','Kh6'],
 // Der König stützt den d-Bauern; der Läufer pendelt zwischen d1 und c2.
 'n-ungleiche-laeufer':['d3','d2','Kd4','Ke3','Kd4'],
 // Nach a2 bleibt Schwarz nur noch das Patt.
 'n-randbauer':['Ka1','a2'],
 // Der König sucht vergeblich Schutz vor den Seitenschachs; die Stellung wiederholt sich.
 'n-turm-seitenschach':['Kd5','Kd6','Kd5'],
 // Der König greift den Turm an und weicht den Schachs von vorn nach b6 und c6 aus; die Stellung wiederholt sich.
 'n-turm-frontal':['Kc5','e4','Kb6','Kc6','Kb6']
};
// Gegenbeispiele zum Kurs: dieselbe Idee eine Linie weiter. Remis endet nach
// den Lehrzügen (Tablebase-Remis), Gewinn mit der Umwandlung; jeder Halbzug belegt.
export const VERGLEICH={
 'n-fern':[
  // Randbauer: Der König läuft nach dem Köder in die Ecke h8.
  {fen:'8/8/2k5/8/1P1K3p/7P/8/8 w - - 0 1',ziel:'remis',
   plan:['b5+','Ke4','Kf4','Kg4','Kxh4','Kg5','Kh6'],gegner:['Kxb5','Kc6','Kd7','Ke7','Kf7','Kg8','Kh8']},
  // g-Bauer: Die Ecke fehlt, der König wird verdrängt.
  {fen:'8/8/2k5/8/1P1K2p1/6P1/8/8 w - - 0 1',ziel:'gewinn',plan:['b5+','Ke4','Kf4','Kxg4']}]
};
export async function vergleich(v,tb,lade){
 const c=new Chess(v.fen),seite=c.turn(),soll=v.ziel==='gewinn'?1:0,folge=[];
 const fuer=d=>wert(d.category)*(c.turn()===seite?1:-1);
 const start=await lade(c.fen());
 if(fuer(start)!==soll)throw Error(`Vergleich ${v.fen}: Ziel stimmt nicht mit Tablebase überein`);
 let eigene=0,fremde=0,ende;
 for(let ply=0;ply<120;ply++){
  const d=await lade(c.fen());
  if(c.isGameOver()){ende=c.isCheckmate()?'matt':c.isStalemate()?'patt':'materialremis';break;}
  const eigen=c.turn()===seite;
  if(soll===0&&eigene>=v.plan.length&&fremde>=v.gegner.length){ende='tablebase';break;}
  let m;
  if(eigen){const san=v.plan[eigene++];m=soll?besterLernzug(d,san):beste(d).find(x=>x.san===san);}
  else{const z=gegenwehr(d),san=v.gegner?.[fremde++];m=z.find(x=>x.san===san)??(soll?z[0]:undefined);}
  if(!m)throw Error(`Vergleich ${v.fen}: Zug ${folge.length} hält das Ergebnis nicht`);
  const zug=c.move(m.san);folge.push(m.san);
  if(fuer(await lade(c.fen()))!==soll)throw Error(`Vergleich ${v.fen}: Folge ändert das Ergebnis`);
  if(soll&&zug.promotion){ende='umwandlung';break;}
 }
 if(!ende)throw Error(`Vergleich ${v.fen}: Folge endet nicht`);
 return {fen:v.fen,tb:soll?'win':'draw',dtz:start.dtz,dtm:start.dtm,folge,ende,
  quelle:projektion(await tb.lade(v.fen)).quelle,schluss:projektion(await tb.lade(c.fen())).quelle};
}
export async function serie(e,tb,{plan=SERIENPLAN[e.id]??[],gegner=SERIENGEGNER[e.id]??[]}={}){
 const stellungen={},auch={},baum={},folge=[],kandidaten=[],wahl={};
 const lade=async fen=>{const b=await tb.lade(fen);stellungen[epd(fen)]=projektion(b);return b.antwort;};
 const c=new Chess(e.fen),start=await lade(c.fen()),soll=e.ziel==='gewinn'?1:0;
 const fuer=(d,c)=>wert(d.category)*(c.turn()===e.seite?1:-1);
 if(fuer(start,c)!==soll)throw Error(`${e.id}: Ziel stimmt nicht mit Tablebase überein`);
 let eigene=0,fremde=0,umw,ende;
 for(let ply=0;ply<=240;ply++){
  const d=await lade(c.fen());
  if(c.isCheckmate()){ende='matt';break;}
  if(c.isGameOver()){
   if(soll!==0)throw Error(`${e.id}: unerwartetes Remis`);
   ende=c.isStalemate()?'patt':c.isInsufficientMaterial()?'materialremis':'tablebase';break;
  }
  if(ply===240)throw Error(`${e.id}: Folge endet nicht`);
  const key=epd(c.fen()),eigen=c.turn()===e.seite;
  let m;
  if(eigen){
   m=besterLernzug(d,wahl[key]??plan[eigene++]);wahl[key]=m.san;
   auch[key]=beste(d).filter(x=>x.san!==m.san).map(x=>x.san);
   for(const san of auch[key]){
    const a=new Chess(c.fen());a.move(san);const ad=await lade(a.fen());
    if(ad.moves.length)baum[epd(a.fen())]=gegenwehr(ad).map(x=>x.san);
   }
   // Keine beliebigen Figureneinsteller: Bauern-/Königstempi und Pattfallen.
   // Nach der Umwandlung keine allgemeinen Damen-Pattfragen in einen
   // Bauernkurs mischen: Die Frage gehört zum eigentlichen Lernmotiv.
   for(const z of umw===undefined&&!SERIENFEHLER[e.id]?.length?d.moves.filter(z=>-wert(z.category)<wert(d.category)):[]){
    const a=new Chess(c.fen()),zug=a.move(z.san);
    if(zug.piece==='k'||zug.piece==='p'&&!zug.promotion||a.isStalemate())kandidaten.push({fen:c.fen(),m:z.san,
     prioritaet:a.isStalemate()?0:zug.piece==='p'?1:2});
   }
  }else{
   const z=gegenwehr(d);baum[key]=z.map(x=>x.san);
   const g=wahl[key]??gegner[fremde++];
   // Im Remis darf der Angreifer seinen Bauern vorbringen, solange das
   // Ergebnis hält. Sonst zeigt die Linie nur nutzloses Königspendeln.
   m=z.find(x=>x.san===g)??(soll===0?[...z].sort((a,b)=>Number(b.san.includes('=Q'))-Number(a.san.includes('=Q'))||Number(/^[a-h]/.test(b.san))-Number(/^[a-h]/.test(a.san))||a.san.localeCompare(b.san,'en'))[0]:z[0]);
   wahl[key]=m.san;
  }
  const zug=c.move(m.san);folge.push(m.san);
  // Eine Umwandlung mit Matt beendet die Folge selbst; bisMatt bliebe leer.
  if(soll===1&&zug.promotion&&umw===undefined&&!c.isCheckmate())umw=folge.length;
  if(fuer(await lade(c.fen()),c)!==soll)throw Error(`${e.id}: Folge verliert das Ziel`);
 }
 // Ein verlockender Fehler muss nicht auf der kürzesten Mattlinie liegen.
 // Den Nebenweg ausdrücklich mitliefern und jeden Aufbauzug belegen.
 for(const f of SERIENFEHLER[e.id]??[]){
  const a=new Chess(e.fen);
  for(const san of f.vor){
   const d=await lade(a.fen());
   if(!beste(d).some(m=>m.san===san))throw Error(`${e.id}: Fehlervorlauf ${san} ändert das Urteil`);
   a.move(san);
  }
  const d=await lade(a.fen());
  if(a.turn()!==e.seite||!d.moves.some(m=>m.san===f.m&&-wert(m.category)<wert(d.category)))throw Error(`${e.id}: kuratierter Zug ist kein Fehler`);
  kandidaten.push({...f,fen:a.fen(),prioritaet:-1});
 }
 const fehler=[];
 for(const f of kandidaten.sort((a,b)=>a.prioritaet-b.prioritaet)){
  if(fehler.length===3)break;
  if(fehler.some(x=>epd(x.fen)===epd(f.fen)||x.m===f.m))continue;
  const a=new Chess(f.fen);a.move(f.m);let d=await lade(a.fen());
  const tbWert=fuer(d,a),widerlegung=[];
  // Bis zu vier beste Halbzüge mit exaktem Schlussurteil; ein Matt wird
  // nur ausgewiesen, wenn es tatsächlich auf dem Brett steht.
  for(let n=0;n<(f.n??4)&&!a.isGameOver();n++){
   const z=a.turn()===e.seite?besterLernzug(d):gegenwehr(d)[0];
   a.move(z.san);widerlegung.push(z.san);d=await lade(a.fen());
   if(fuer(d,a)!==tbWert)throw Error(`${e.id}: Widerlegung ändert das Urteil`);
  }
  fehler.push({fen:f.fen,...(f.vor?{vor:f.vor}:{}),m:f.m,tb:tbWert===-1?'loss':'draw',widerlegung,
   ende:a.isCheckmate()?'matt':a.isStalemate()?'patt':a.isInsufficientMaterial()?'materialremis':'tablebase',
   quelle:stellungen[epd(a.fen())].quelle});
 }
 if(!fehler.length)throw Error(`${e.id}: keine geeignete Fehlzugfrage`);
 const verg=[];for(const v of VERGLEICH[e.id]??[])verg.push(await vergleich(v,tb,lade));
 const {auch:_,baum:__,stellungen:___,...rest}=e;
 const eintrag={...rest,pruefung:'tablebase',urteil:{tb:soll?'win':'draw',dtz:start.dtz,dtm:start.dtm,
  sicht:'am-zug',quelle:stellungen[epd(e.fen)].quelle},plan,
  folge:umw===undefined?folge:folge.slice(0,umw),ende:umw===undefined?ende:'umwandlung',
  ...(umw===undefined?{}:{bisMatt:folge.slice(umw)}),fehler,...(verg.length?{vergleich:verg}:{})};
 // Ein alter Rest aus einem früheren Lauf darf nicht stehen bleiben (Reihenfolge der übrigen Felder bleibt).
 if(umw===undefined)delete eintrag.bisMatt;
 return {eintrag,stellungen,auch,baum};
}

export async function pilot(e,tb){
 const cfg=LEHRE[e.id];if(!cfg)throw Error(`${e.id}: kein Pilot`);
 const stellungen={},baum={},auch={};
 const lade=async fen=>{
  const b=await tb.lade(fen);stellungen[epd(fen)]=projektion(b);return b.antwort;
 };
 const fuer=(d,c)=>wert(d.category)*(c.turn()===e.seite?1:-1);
 const start=await lade(e.fen);
 const ergebnis=fuer(start,new Chess(e.fen));
 if(ergebnis!==(e.ziel==='gewinn'?1:0))throw Error(`${e.id}: Ziel stimmt nicht mit Tablebase überein`);
 // Eine Linie: vorgegebene Züge zuerst, danach eigene Züge nach Plan bzw.
 // kürzestem Gewinn und Gegenzüge mit der zähesten Verteidigung.
 // Mit `bisMatt` läuft die Linie nach der Umwandlung weiter bis zum Matt
 // (kürzestes Matt gegen die längste Abwehr); diese Stellungen landen nur in
 // der Ablage, nicht in auch/baum des Repos.
 const linie=async vorgabe=>{
  const c=new Chess(e.fen),folge=[];let eigene=0,ende,umw;
  for(let ply=0;ply<240;ply++){
   const d=await lade(c.fen());
   if(c.isCheckmate()){ende='matt';break;}
   if(umw===undefined&&ply&&folge.at(-1).includes('=')&&fuer(d,c)===1){
    umw=ply;if(!vorgabe.bisMatt){ende='umwandlung';break;}
   }
   if(c.isGameOver())throw Error(`${e.id}: unerwartetes Remis`);
   const key=epd(c.fen()),z=gegenwehr(d);let m;
   if(umw!==undefined)m=c.turn()===e.seite?besterLernzug(d):z[0];
   else if(c.turn()===e.seite){
    m=vorgabe.lehre?.[ply]!==undefined?beste(d).find(x=>x.san===vorgabe.lehre[ply]):besterLernzug(d,vorgabe.plan?.[eigene]);
    if(!m)throw Error(`${e.id}: Lehrzug ${vorgabe.lehre[ply]} hält das Ziel nicht`);
    eigene++;
    auch[key]=beste(d).filter(x=>x.san!==m.san).map(x=>x.san);
    // Für jede akzeptierte Alternative genau eine belegte Gegnerantwort-Ebene.
    for(const san of auch[key]){
     const a=new Chess(c.fen());a.move(san);const ad=await lade(a.fen());
     if(ad.moves.length)baum[epd(a.fen())]=gegenwehr(ad).map(x=>x.san);
    }
   }else{
    baum[key]=z.map(x=>x.san);
    const san=vorgabe.lehre?.[ply];
    m=san!==undefined?d.moves.find(x=>x.san===san):z[0];
    if(!m)throw Error(`${e.id}: Lehrverteidigung ${san} illegal`);
   }
   c.move(m.san);folge.push(m.san);
  }
  if(!ende)throw Error(`${e.id}: Folge endet nicht`);
  if(umw!==undefined&&vorgabe.bisMatt)return {folge:folge.slice(0,umw),ende:'umwandlung',bisMatt:folge.slice(umw)};
  return {folge,ende};
 };
 const haupt=await linie({...(cfg.lehre?{lehre:cfg.lehre}:{plan:cfg.plan}),bisMatt:e.ziel==='gewinn'});
 const zaeh=cfg.lehre?(await linie({plan:cfg.plan})).folge:undefined;
 const fehler=[];
 for(const f of cfg.fehler){
  const a=new Chess(e.fen);for(const san of f.vor.split(' ').filter(Boolean))a.move(san);
  const fen=a.fen();if(a.turn()!==e.seite)throw Error(`${e.id}: Fehler nicht am Zug`);
  const d=await lade(a.fen()),z=d.moves.find(x=>x.san===f.m);
  if(!z||-wert(z.category)>=wert(d.category)||fuer(d,a)!==(e.ziel==='gewinn'?1:0))throw Error(`${e.id}: ${f.m} ist laut Tablebase kein Fehler`);
  a.move(f.m);let ad=await lade(a.fen());
  for(const san of f.widerlegung){
   // Jeder Gegenzug der Widerlegung muss das gewonnene Ergebnis halten.
   if(a.turn()!==e.seite&&!gegenwehr(ad).some(x=>x.san===san))throw Error(`${e.id}: Widerlegung ${san} hält nicht`);
   a.move(san);ad=await lade(a.fen());
  }
  if(fuer(ad,a)>0)throw Error(`${e.id}: Widerlegung von ${f.m} endet nicht im Verlust des Ziels`);
  const ende=a.isStalemate()?'patt':a.isInsufficientMaterial()?'materialremis':'tablebase';
  if(ende==='patt'!==!f.widerlegung.length)throw Error(`${e.id}: Patt braucht keine, alles andere eine Widerlegung`);
  fehler.push({fen,m:f.m,tb:-wert(z.category)===-1?'loss':'draw',widerlegung:f.widerlegung,ende});
 }
 const {stellungen:_,...rest}=e;
 const eintrag={...rest,stufe:cfg.stufe,muster:e.muster??[],pruefung:'tablebase',
  urteil:{tb:ergebnis===1?'win':'draw',dtz:start.dtz,dtm:start.dtm,sicht:'am-zug',quelle:stellungen[epd(e.fen)].quelle},
  plan:cfg.plan,folge:haupt.folge,ende:haupt.ende,...(haupt.bisMatt?{bisMatt:haupt.bisMatt}:{}),...(zaeh?{zaeh}:{}),auch,baum,fehler};
 return {eintrag,stellungen};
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
 return {...e,stufe:e.stufe??1400,muster:e.muster??[],pruefung:'engine',
  urteil:{ergebnis:'win',cp:start.cp,sicht:'weiss',quelle},
  engine:{varianten,stellungen}};
}

// Engine-Serie bewusst ohne tb/DTM: cp-Grenzen sind berechnete Einschätzungen,
// keine exakten WDL-Kategorien. Vollständige MultiPV nur vor der Umwandlung.
export async function durchbruchSerie(e,analyse,quelle){
 if(e.id!=='n-durchbruch')throw Error('Engine-Serie nur für n-durchbruch');
 const stellungen={},auch={},baum={};
 const lade=async(c,alle=false)=>{
  if(c.isGameOver())return [];
  const key=epd(c.fen()),alt=stellungen[key];
  if(alt&&(!alle||alt.zuege.length===c.moves().length))return alt.zuege;
  const daten=await analyse(c.fen(),{depth:30,multi:alle?99:1});
  const zuege=daten.map(r=>{
   if(r.depth<30||!Number.isFinite(r.cp)||!r.pv?.length)throw Error('Unvollständiger Tiefe-30-Beleg');
   const a=new Chess(c.fen()),pv=r.pv.map(u=>a.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san);
   return {m:pv[0],cp:r.cp*(c.turn()==='w'?1:-1),pv};
  });
  if(!zuege.length||new Set(zuege.map(z=>z.m)).size!==zuege.length||
   alle&&zuege.length!==c.moves().length)throw Error('Unvollständige Engine-Zugtabelle');
  stellungen[key]={fen:c.fen(),tiefe:30,quelle,zuege};return zuege;
 };
 const antwort=async c=>{
  const z=await lade(c);if(z.length)baum[epd(c.fen())]=[z[0].m];
 };
 const linie=async nach=>{
  const c=new Chess(e.fen),folge=[];let umw;
  for(let ply=0;ply<160&&!c.isGameOver();ply++){
   const eigen=c.turn()===e.seite,kern=umw===undefined,z=await lade(c,kern&&eigen||ply===1);
   const m=ply===0?'b6':ply===1&&nach?nach:z[0].m;
   // Die beiden Schlagantworten werden gesondert berechnet, auch wenn die
   // Engine eine davon kürzer widerlegt. Sie sind keine exakten DTM-Gleichen.
   const kandidat=z.find(x=>x.m===m)??(await lade(c,true)).find(x=>x.m===m);
   if(!kandidat||kandidat.cp<200)throw Error('Engine-Linie bestätigt Gewinn nicht');
   if(eigen&&kern){
    auch[epd(c.fen())]=z.filter(x=>x.m!==m&&x.cp>=200).map(x=>x.m);
    for(const san of auch[epd(c.fen())]){
     const a=new Chess(c.fen());a.move(san);await antwort(a);
    }
   }else if(!eigen)await antwort(c);
   const zug=c.move(m);folge.push(m);
   if(zug.promotion&&umw===undefined)umw=folge.length;
  }
  if(!c.isCheckmate()||c.turn()===e.seite)throw Error('Engine-Serie endet nicht im gewonnenen Matt');
  if(umw===undefined)throw Error('Durchbruch ohne Umwandlung');
  return {folge:folge.slice(0,umw),ende:'umwandlung',bisMatt:folge.slice(umw)};
 };
 const haupt=await linie(),varianten=[];
 for(const nach of ['axb6','cxb6'])varianten.push({nach,...await linie(nach)});
 const start=new Chess(e.fen),z=await lade(start,true),fehler=[];
 for(const m of ['a6','c6']){
  const zug=z.find(x=>x.m===m);if(!zug||zug.cp> -200)throw Error('Voreiliger Randbauernzug nicht als Verlust bestätigt');
  const c=new Chess(e.fen);c.move(m);const widerlegung=[];
  for(let n=0;n<4&&!c.isGameOver();n++){
   const [r]=await lade(c);widerlegung.push(r.m);c.move(r.m);
  }
  const schluss=c.isGameOver()?undefined:(await lade(c))[0];
  if(!schluss&&(!c.isCheckmate()||c.turn()!==e.seite))throw Error('Widerlegung endet nicht im Verlust');
  if(schluss&&schluss.cp> -200)throw Error('Widerlegung bestätigt Verlust nicht');
  fehler.push({fen:e.fen,m,ergebnis:'loss',cp:zug.cp,sicht:'weiss',widerlegung,
   ende:c.isStalemate()?'patt':c.isInsufficientMaterial()?'materialremis':'engine',
   schluss:{fen:c.fen(),cp:schluss?.cp??-10000},quelle});
 }
 const eintrag={...e,...haupt,plan:['b6'],fehler,engineSerie:{quelle,varianten}};
 return {eintrag,stellungen,auch,baum};
}

// KN.1/KN.2 Serie: Rang nach Lerngewinn, Gleichstand nach Kennung. Die Ränge
// der Pilotkurse (kurse/n-*.json, Spur ka) dürfen sich dabei nicht verschieben.
export function ordne(liste,pilotRang={}){
 for(const e of liste){const {haeufig:h,verlust:v,uebertragbar:u}=e.lerngewinn;e.gewicht=+(h*v*u).toFixed(6);}
 liste.sort((a,b)=>b.gewicht-a.gewicht||(a.id<b.id?-1:a.id>b.id?1:0));
 liste.forEach((e,i)=>{e.rang=i+1;});
 for(const [id,rang] of Object.entries(pilotRang)){
  const e=liste.find(e=>e.id===id);
  if(e&&e.rang!==rang)throw Error(`${id}: Rang ${e.rang} statt ${rang} wie im Pilotkurs`);
 }
 return liste;
}

// Urteil der Startstellung für offene Einträge mit höchstens sieben Steinen.
// Passt es nicht zum Ziel, bleibt der Eintrag offen und wird gemeldet.
export async function urteil(e,tb){
 const c=new Chess(e.fen);
 if(e.pruefung!=='offen'||c.board().flat().filter(Boolean).length>7)return {eintrag:e};
 const b=await tb.lade(e.fen),d=b.antwort;
 const ergebnis=wert(d.category)*(c.turn()===e.seite?1:-1),soll=e.ziel==='gewinn'?1:0;
 if(ergebnis!==soll)return {eintrag:e,abweichung:`${e.id}: Ziel ${e.ziel}, Tablebase ${d.category} für ${c.turn()} am Zug`};
 return {eintrag:{...e,pruefung:'tablebase',
  urteil:{tb:soll?'win':'draw',dtz:d.dtz,dtm:d.dtm,sicht:'am-zug',quelle:projektion(b).quelle}}};
}

const zahl=x=>String(x).replace('.',',');
export function tabelle(liste){
 return liste.map(e=>{
  const {haeufig:h,verlust:v,uebertragbar:u}=e.lerngewinn;
  const steine=new Chess(e.fen).board().flat().filter(Boolean).length;
  return `| ${e.rang} | ${e.titel} | ${e.gruppe} | ${e.seite} | ${e.ziel} | ${e.urteil?.tb??e.urteil?.ergebnis??'offen'} | ${steine} | ${zahl(h)} × ${zahl(v)} × ${zahl(u)} = ${zahl(e.gewicht)} | ${e.stufe} | ${e.muster.length?e.muster.join(', '):'–'} |`;
 }).join('\n');
}

async function listeMain(tb){
 const ziel=new URL('kurse/plan/endspiele.json',ROOT),liste=JSON.parse(await fs.readFile(ziel));
 const pilotRang={};
 for(const id of PILOTEN){
  try{pilotRang[id]=JSON.parse(await fs.readFile(new URL(`kurse/${id}.json`,ROOT))).rang;}catch(e){if(e.code!=='ENOENT')throw e;}
 }
 const schreibe=async()=>{
  const tmp=new URL('kurse/plan/endspiele.json.tmp',ROOT);
  await fs.writeFile(tmp,JSON.stringify(liste,null,2)+'\n');await fs.rename(tmp,ziel);
 };
 ordne(liste,pilotRang);await schreibe();
 const abweichungen=[];let neu=0;
 for(const [i,e] of liste.entries()){
  const r=await urteil(e,tb);
  if(r.abweichung)abweichungen.push(r.abweichung);
  else if(r.eintrag!==e){liste[i]=r.eintrag;neu++;await schreibe();}
 }
 const doku=new URL('docs/meisterkurse/endspiele.md',ROOT),text=await fs.readFile(doku,'utf8');
 const kopf='| ---: | --- | --- | :---: | --- | --- | ---: | ---: | ---: | --- |\n';
 const a=text.indexOf(kopf);if(a<0)throw Error('Tabellenkopf in endspiele.md fehlt');
 const b=text.indexOf('\n\n',a);
 await fs.writeFile(doku,text.slice(0,a+kopf.length)+tabelle(liste)+text.slice(b));
 console.log(`${liste.length} Einträge geordnet; ${neu} neue Tablebase-Urteile; ${liste.filter(e=>e.pruefung==='offen').length} offen`);
 for(const x of abweichungen)console.log('ABWEICHUNG '+x);
 console.log(`Neue Tablebase-Abfragen: ${tb.abfragen}; Cache: ${tb.cache}`);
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

async function engineSerieMain(){
 const exe=process.env.STOCKFISH;
 if(!exe||!path.isAbsolute(exe))throw Error('STOCKFISH muss einen absoluten nativen Programmpfad nennen');
 const binarySha256=hash(await fs.readFile(exe));
 const dir=path.join(TB_ABLAGE,'engine',binarySha256);await fs.mkdir(dir,{recursive:true});
 const quelleDatei=path.join(dir,'quelle.json');
 let quelle;
 try{quelle=JSON.parse(await fs.readFile(quelleDatei));}catch(e){
  if(e.code!=='ENOENT')throw e;
  quelle={art:'engine',name:'Stockfish',tiefe:30,threads:8,hashMB:256,binarySha256,stand:new Date().toISOString()};
  await fs.writeFile(quelleDatei,JSON.stringify(quelle));
 }
 const {open}=await import('./engine.mjs'),motor=await open({exe,threads:8,hash:256});
 let neu=0;
 try{
  const analyse=async(fen,opts)=>{
   const datei=path.join(dir,hash(JSON.stringify([fen,opts]))+'.json');
   try{return JSON.parse(await fs.readFile(datei));}catch(e){if(e.code!=='ENOENT')throw e;}
   const r=await motor.analyse(fen,opts);neu++;
   await fs.writeFile(datei+'.tmp',JSON.stringify(r));await fs.rename(datei+'.tmp',datei);
   console.log(`Tiefe 30: ${neu} neue Rechnungen, ${fen}, MultiPV ${opts.multi}`);return r;
  };
  const ziel=new URL('kurse/plan/endspiele.json',ROOT),liste=JSON.parse(await fs.readFile(ziel));
  const i=liste.findIndex(e=>e.id==='n-durchbruch');if(i<0)throw Error('Durchbruch fehlt');
  const r=await durchbruchSerie(liste[i],analyse,quelle);liste[i]=r.eintrag;
  const datei=serieDatei(r.eintrag);await fs.mkdir(path.dirname(datei),{recursive:true});
  await fs.writeFile(datei+'.tmp',JSON.stringify({id:r.eintrag.id,...r}));await fs.rename(datei+'.tmp',datei);
  const tmp=new URL('kurse/plan/endspiele.json.tmp',ROOT);
  await fs.writeFile(tmp,JSON.stringify(liste,null,2)+'\n');await fs.rename(tmp,ziel);
  console.log(`n-durchbruch: ${Object.keys(r.stellungen).length} Engine-Belege, Ablage ${datei}, ${neu} neue Rechnungen`);
 }finally{motor.close();}
}

async function main(){
 const args=process.argv.slice(2),offline=args.includes('--offline');
 if(args.length===1&&args[0]==='--durchbruch-serie')return engineSerieMain();
 if(args.length===1&&args[0]==='--durchbruch')return engineMain();
 const ci=args.indexOf('--cache');
 if(args.some((a,i)=>!['--pilot','--liste','--serie','--offline','--cache'].includes(a)&&i!==ci+1)||['--pilot','--liste','--serie'].filter(a=>args.includes(a)).length!==1)throw Error('Aufruf: node tools/kurs-tb.mjs --pilot|--liste|--serie [--offline] [--cache /tmp/…]');
 const cache=ci<0?undefined:args[ci+1];if(ci>=0&&!cache)throw Error('--cache braucht einen Pfad');
 const ziel=new URL('kurse/plan/endspiele.json',ROOT),liste=JSON.parse(await fs.readFile(ziel));
 const tb=new Tablebase({cache,offline});
 if(args.includes('--liste'))return listeMain(tb);
 if(args.includes('--serie')){
  const dir=path.join(TB_ABLAGE,'serie');await fs.mkdir(dir,{recursive:true});
  for(const id of SERIE){
   const i=liste.findIndex(e=>e.id===id);if(i<0)throw Error(`Serieneintrag fehlt: ${id}`);
   const r=await serie(liste[i],tb);liste[i]=r.eintrag;
   const datei=serieDatei(r.eintrag);
   await fs.writeFile(datei+'.tmp',JSON.stringify({id,...r}));await fs.rename(datei+'.tmp',datei);
   const tmp=new URL('kurse/plan/endspiele.json.tmp',ROOT);
   await fs.writeFile(tmp,JSON.stringify(liste,null,2)+'\n');await fs.rename(tmp,ziel);
   console.log(`${id}: ${r.eintrag.folge.length} + ${r.eintrag.bisMatt?.length??0} Halbzüge, ${r.eintrag.ende}, ${r.eintrag.fehler.length} Fehler, ${Object.keys(r.stellungen).length} Belege`);
  }
  console.log(`Neue Tablebase-Abfragen: ${tb.abfragen}; Ablage: ${dir}`);return;
 }
 for(const id of PILOTEN){
  const i=liste.findIndex(e=>e.id===id);if(i<0)throw Error(`Pilot fehlt: ${id}`);
  const {eintrag,stellungen}=await pilot(liste[i],tb);liste[i]=eintrag;
  const beleg=path.join(TB_ABLAGE,id+'.json');
  await fs.writeFile(beleg+'.tmp',JSON.stringify({id,stellungen}));await fs.rename(beleg+'.tmp',beleg);
  // Ein fertiger Pilot bleibt auch bei späterem Netzabbruch erhalten.
  const tmp=new URL('kurse/plan/endspiele.json.tmp',ROOT);
  await fs.writeFile(tmp,JSON.stringify(liste,null,2)+'\n');await fs.rename(tmp,ziel);
  console.log(`${id}: ${eintrag.folge.length} Halbzüge${eintrag.bisMatt?`, bis Matt +${eintrag.bisMatt.length}`:''}${eintrag.zaeh?`, zäh ${eintrag.zaeh.length}`:''}, ${Object.keys(stellungen).length} Belege, ${JSON.stringify(eintrag).length} Bytes`);
 }
 console.log(`Neue Tablebase-Abfragen: ${tb.abfragen}; Cache: ${tb.cache}`);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.cause?`${e.message}: ${e.cause.message}`:e.message);process.exitCode=1;});
