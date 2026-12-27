// Titel, Beschreibung und Reihenfolge der Videos -> .cache/film/videos.csv (UTF-8 mit BOM, für Excel) und videos.md.  node tools/film-liste.mjs
import fs from 'fs';import {FILME} from './filme.mjs';import {bilder} from '../folgen.js';
const Z=new URL('../.cache/film/',import.meta.url),fertig=id=>fs.existsSync(new URL(id+'.mp4',Z)),q=s=>'"'+String(s).replaceAll('"','""')+'"';
// Reihenfolge: die Bücher im Wechsel, jedes von vorn nach hinten
const B=[...new Set(FILME.map(f=>f.buch))].map(b=>FILME.filter(f=>f.buch==b)),R=FILME.map(f=>[(f.nr-.5)/f.von,B.findIndex(b=>b.includes(f)),f]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
const L=R.map((f,i)=>{const w=f.buch=='London-System',zusatz=` | ${f.buch} ${f.nr}`,titel=f.titel+zusatz,P=bilder(f),erst=P.find(b=>b.text).text;if(titel.length>100)throw Error('Titel zu lang: '+titel);
 return{i:i+1,id:f.id,datei:f.id+'.mp4',titel,text:[erst,`${f.kurz}. Folge ${f.nr} von ${f.von} aus der Reihe „${f.buch}“ ${w?'für Weiß':'für Schwarz'}.`,'Die Leiste neben dem Brett zeigt die Bewertung von Stockfish.',f.quelle?f.quelle+'.':'',`#Schach #${w?'LondonSystem':'CaroKann'} #Schacheröffnung`].filter(Boolean).join('\n\n'),da:fertig(f.id)}});
fs.writeFileSync(new URL('videos.csv',Z),'\ufeff'+['Nr;Datei;Titel;Beschreibung',...L.map(v=>[v.i,q(v.datei),q(v.titel),q(v.text)].join(';'))].join('\r\n'));
fs.writeFileSync(new URL('videos.md',Z),'# Videos in der Reihenfolge zum Veröffentlichen\n\n'+L.map(v=>`## ${v.i}. ${v.titel}\n\n\`${v.datei}\`${v.da?'':' (fehlt noch)'}\n\n${v.text}\n`).join('\n'));
console.log(L.length,'Videos, fertig',L.filter(v=>v.da).length);
