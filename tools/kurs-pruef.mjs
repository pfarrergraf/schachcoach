// Meisterkurse prüfen (docs/meisterkurse/format.md).
//   node tools/kurs-pruef.mjs <id|alle>            Form, Legalität, Herkunft, Zeichen gegen kurse/<id>.wert.json, Aussagen, Ende des Films
//   node tools/kurs-pruef.mjs <id|alle> --wert     erst fehlende Werte mit Stockfish rechnen (STOCKFISH, höchstens 4 Fäden), dann prüfen
//   node tools/kurs-pruef.mjs <id> --texte         Sätze für die Stimme (JSON-Liste)
//   node tools/kurs-pruef.mjs alle --index         kurse/index.json neu schreiben (ohne Probekurse, mit stufe, merkspruch, schritte, vorhanden; committet nur der Integrator)
//   … --index --frei=<id>[,<id>]                    nach der Gegenlesung: diese Kurse dürfen geprueft werden (neue Kurse bleiben sonst entwurf)
// Musterkurse dürfen in `in` Eröffnungen ohne Kurs nennen, wenn sie in kurse/plan/eroeffnungen.json oder linien.json stehen (Info, kein Hinweis).
// Zusätzlich Hinweise des Nachtrags (Merkspruch, Fallen, Muster, Statistik, Partie …; bei „alle“ auch kursübergreifend; gleiche Satzanfänge nur als Info). Ein Hinweis zählt als Fehler,
// wenn kurse/index.json den Kurs als geprueft führt; im Index steht geprueft nur ohne Fehler und ohne Hinweise, und nur wenn der Kurs schon
// geprueft war oder mit --frei freigegeben ist (Ku.standNeu); ein neuer Kurs kommt als entwurf hinein.
// Dazu Hinweise der Gegenlesung (Ku.regeln: Notation, Bedingungen, aus gegen s, Schlag- und Deckungssätze, gleiche Fragen); sie zählen nie als Fehler
// und ändern den Stand im Index nicht.
// Hinweis (Stimme, KU.6): Sätze aus texte(K), die voice.js mit den Clips von tools/stimme.mjs nicht zerlegen kann; nie ein Fehler.
// Daten: kurse/merksprueche.json, kurse/stufen.json (fehlen sie, fehlt der Eintrag); Probekurse lesen dazu kurse/probe-merksprueche.json, kurse/probe-stufen.json.
// Rückgabe 1, wenn ein Kurs Fehler hat.
import fs from 'node:fs';import * as Ku from '../kurse.js';

const D=new URL('../kurse/',import.meta.url),arg=process.argv.slice(2),flag=k=>arg.includes(k),ziel=arg.find(a=>!a.startsWith('--'))||'alle';
const lies=f=>JSON.parse(fs.readFileSync(new URL(f,D),'utf8')),kann=f=>fs.existsSync(new URL(f,D))?lies(f):null;
// Kursdateien: e-, n-, m- oder probe-<name>.json, ohne Werte und ohne die Probedaten
const DATEN=new Set(['probe-merksprueche','probe-stufen']);
const ids=()=>fs.readdirSync(D).filter(f=>/^(?:[enm]|probe)-[a-z0-9-]+\.json$/.test(f)&&!f.endsWith('.wert.json')).map(f=>f.slice(0,-5)).filter(id=>!DATEN.has(id)).sort();
const buch=JSON.parse(fs.readFileSync(new URL('../book.json',import.meta.url),'utf8'));
const liste=ziel=='alle'?ids():[ziel];
if(flag('--index')&&ziel!='alle'){console.log('--index schreibt den ganzen Index: node tools/kurs-pruef.mjs alle --index');process.exit(1)}

// Werte rechnen: nur Stellungen ohne Eintrag; Matt aus Sicht von Weiß ({matt:+n} Weiß setzt in n matt), sonst {cp, t}
async function werte(id,K){const p=new URL(id+'.wert.json',D),W=fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):{v:1,k:{}},alle=Ku.stellungen(K),neu=alle.filter(f=>!W.k[Ku.epd(f)]);
 if(neu.length){const {pool}=await import('./engine.mjs'),E=await pool(1,{threads:4,hash:256}),ms=1000*(+process.env.KURS_SEKUNDEN||3);
  for(const f of neu){const s=f.split(' ')[1]=='w'?1:-1,[r]=await E.analyse(f,{time:ms}),cp=s*r.cp;
   W.k[Ku.epd(f)]=Math.abs(cp)>9000?{matt:Math.sign(cp)*Math.round((1e4-Math.abs(cp))/10),t:r.depth}:{cp,t:r.depth}}E.close()}
 const keep=new Set(alle.map(Ku.epd)),k={};for(const e of Object.keys(W.k).sort())if(keep.has(e)||W.k[e].tb)k[e]=W.k[e];
 fs.writeFileSync(p,'{"v":1,"k":{\n'+Object.entries(k).map(([e,v])=>JSON.stringify(e)+':'+JSON.stringify(v)).join(',\n')+'\n}}\n');
 console.log(`${id}: ${alle.length} Stellungen, ${neu.length} neu gerechnet`)}

const sp=kann('merksprueche.json')||{},st=kann('stufen.json')||{k:{}},psp=kann('probe-merksprueche.json')||{},pst=kann('probe-stufen.json')||{k:{}};
const daten=K=>K?.probe?{sprueche:{...sp,...psp},stufen:{...st,k:{...st.k,...pst.k}}}:{sprueche:sp,stufen:st};
const alleK={};for(const id of ids()){try{alleK[id]=lies(id+'.json')}catch{}}
const plan0=kann('plan/eroeffnungen.json'),linien=JSON.parse(fs.readFileSync(new URL('../linien.json',import.meta.url),'utf8')),plan=Ku.eroeffnungen(plan0,linien);
const vorhanden=new Map((kann('plan/endspiele.json')||[]).filter(e=>e.vorhanden).map(e=>[e.id,e.vorhanden]));
const frei=new Set((arg.find(a=>a.startsWith('--frei='))||'').slice(7).split(',').filter(Boolean));
const geprueft=new Set((kann('index.json')||[]).filter(e=>e.stand=='geprueft').map(e=>e.id));
const KS=Object.values(alleK).filter(K=>K?.id),Q=ziel=='alle'?Ku.quer(KS,{sprueche:{...sp,...psp}}):{},A=ziel=='alle'?Ku.anfaenge(KS,{sprueche:{...sp,...psp}}):{};

let schlecht=0;const index=[];
for(const id of liste){let K;try{K=lies(id+'.json')}catch(e){console.log(`${id}: nicht lesbar (${e.message})`);schlecht++;continue}
 if(flag('--texte')){console.log(JSON.stringify(Ku.texte(K,daten(K)),null,1));continue}
 if(flag('--wert')){try{Ku.bilder(K)}catch(e){console.log(`${id}: ${e.message}`);schlecht++;continue}await werte(id,K)}
 const wp=new URL(id+'.wert.json',D),wert=fs.existsSync(wp)?JSON.parse(fs.readFileSync(wp,'utf8')):null;
 const F=[...(wert?[]:[`Werte fehlen: node tools/kurs-pruef.mjs ${id} --wert`]),...(K.id!=id?[`Datei ${id}.json, aber id ${K.id}`]:[]),...Ku.pruefe(K,{wert,buch})];
 const H=[...Ku.hinweise(K,{...daten(K),kurse:alleK,eroeffnungen:plan}),...(Q[K.id]||[])];if(geprueft.has(id))F.push(...H.splice(0));
 if(F.length){schlecht++;console.log(`${id}: ${F.length} Fehler`);for(const x of F)console.log('  '+x)}else console.log(`${id}: gut (${Ku.anzahl(K)} Schritte, ${Ku.bilder(K).filter(b=>b.frage).length} Fragen)${H.length?`, ${H.length} Hinweise`:''}`);
 for(const x of H)console.log('  Hinweis: '+x);
 for(const x of Ku.regeln(K,{plan:plan0,linien}))console.log('  Hinweis (Lesung): '+x);
 for(const x of Ku.stimmLuecken(K,daten(K)))console.log(`  Hinweis (Stimme): voice.js kann ${x.length>70?'„'+x.slice(0,67)+'…“':'„'+x+'“'} nicht in Clips zerlegen (Zug am Satzanfang oder nach Doppelpunkt, kein „…“ mitten im Satz)`);
 for(const x of A[K.id]||[])console.log('  Info: '+x);
 for(const r of Ku.inKurse(K,alleK))if(!r.kurs&&plan.has(r.id))console.log(`  Info: in ${r.id} noch ohne Kurs (Verweis als Text)`);
 if(!K.probe)index.push(Ku.eintrag(K,Ku.standNeu(!F.length&&!H.length,geprueft.has(id)?'geprueft':null,frei.has(id)),daten(K).sprueche,vorhanden.get(id)))}
if(flag('--index')){index.sort((a,b)=>a.art.localeCompare(b.art)||a.rang-b.rang);fs.writeFileSync(new URL('index.json',D),'[\n'+index.map(e=>JSON.stringify(e)).join(',\n')+'\n]\n');console.log('kurse/index.json:',index.length,'Kurse')}
process.exit(schlecht?1:0);
