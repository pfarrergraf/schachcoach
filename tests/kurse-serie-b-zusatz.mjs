// KE.6: Tablebase-Belege für Kursstellungen außerhalb der KN.6-Folge (etwa eine Abweichung mit eigener fen) nach TB_ABLAGE/zusatz/<id>.json
// (Format wie serie/<id>.json) und fehlende Werte in kurse/<id>.wert.json, nur aus diesen Belegen. Nicht im Gate.
// Aufruf: flock ~/.local/share/schachcoach/kurse/tb/netz.lock node tests/kurse-serie-b-zusatz.mjs <id>
import fs from 'node:fs';import path from 'node:path';
const R=new URL('../',import.meta.url).href;
const Ku=await import(R+'kurse.js'),{Chess}=await import(R+'chess.js'),{Tablebase,TB_ABLAGE,epd}=await import(R+'tools/kurs-tb.mjs');
const id=process.argv[2],K=JSON.parse(fs.readFileSync(new URL(`kurse/${id}.json`,R))),wf=new URL(`kurse/${id}.wert.json`,R),W=JSON.parse(fs.readFileSync(wf));
const A=JSON.parse(fs.readFileSync(path.join(TB_ABLAGE,'serie',id+'.json'))),zd=path.join(TB_ABLAGE,'zusatz'),zf=path.join(zd,id+'.json');
const Z=fs.existsSync(zf)?JSON.parse(fs.readFileSync(zf)):{id,stellungen:{}};
const bekannt=new Set([...Object.keys(A.stellungen),...Object.keys(Z.stellungen)]);
const tb=new Tablebase();
const proj=b=>{const d=b.antwort;return{fen:b.fen,tb:d.category,dtz:d.dtz,dtm:d.dtm,quelle:{art:'tablebase',url:b.url,stand:b.stand},zuege:d.moves.map(m=>({san:m.san,tb:m.category,dtz:m.dtz,dtm:m.dtm}))}};
// jede Stellung vor einem Zug des Kurses braucht die Zugliste; jede Kursstellung einen Wert
const vor=new Set(Ku.bilder(K).filter(b=>b.zug).map(b=>Ku.epd(b.zug.before)));
for(const b of Ku.bilder(K).filter(b=>b.frage))vor.add(Ku.epd(b.frage.fen));
const alle=[...new Set([...vor,...Ku.stellungen(K).map(f=>Ku.epd(f))])];
let neu=0;
for(const e of alle){if(bekannt.has(e)||new Chess(e+' 0 1').isGameOver())continue;const b=await tb.lade(e+' 0 1');Z.stellungen[e]=proj(b);bekannt.add(e);neu++}
fs.mkdirSync(zd,{recursive:true});fs.writeFileSync(zf+'.tmp',JSON.stringify(Z));fs.renameSync(zf+'.tmp',zf);
let wneu=0;for(const e of alle){if(W.k[e]||new Chess(e+' 0 1').isGameOver())continue;const t=Z.stellungen[e]||A.stellungen[e];if(!t)throw Error('kein Beleg '+e);
 const s=e.split(' ')[1]=='w'?1:-1,tbw=s==1?t.tb:{win:'loss',loss:'win',draw:'draw'}[t.tb];W.k[e]={tb:tbw,dtz:s*(t.dtz??0)||0,dtm:s*(t.dtm??0)||0};wneu++}
const keys=Object.keys(W.k).sort();
fs.writeFileSync(wf,'{"v":1,"k":{\n'+keys.map(k=>JSON.stringify(k)+':'+JSON.stringify(W.k[k])).join(',\n')+'\n}}\n');
console.log(id,'neue Belege',neu,'neue Werte',wneu,'Abfragen',tb.abfragen,zf);
