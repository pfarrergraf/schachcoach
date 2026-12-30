// Stimme B eines Kurses für den Film (docs/meisterkurse/film.md): Clips und index.json aus audio/ (Kursordner audio/kurse/<id>/, fest/, Hauptindex) nach <Ziel>/<id>/, außerhalb des Repos.
//   node tools/stimme-export.mjs <id> [<id>…]   (in WSL; Ziel: ~/.local/share/schachcoach/kurse/stimme/)
//   dann: node tools/kurs-film.mjs <id> --format quer --clips-dir ~/.local/share/schachcoach/kurse/stimme/<id>
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {bilder} from '../kurse.js';import {segments,hash} from '../voice.js';

const REPO=fileURLToPath(new URL('..',import.meta.url));
export const ZIEL=path.join(os.homedir(),'.local/share/schachcoach/kurse/stimme');
export function exportiere(id,{audio=path.join(REPO,'audio'),ziel=ZIEL}={}){
 if(!/^[a-z0-9-]+$/.test(id))throw Error('Ungültige Kennung: '+id);
 const aus=path.resolve(ziel,id);if(!path.relative(REPO,aus).startsWith('..')&&!path.isAbsolute(path.relative(REPO,aus)))throw Error('Ziel muss außerhalb des Repositorys liegen: '+aus);
 const K=JSON.parse(fs.readFileSync(path.join(REPO,'kurse',id+'.json'))),H=new Map,fehlt=[];
 // Quellen wie in der App (voice.js kursTon): Hauptindex, feste Sätze, Kurs
 const Q=['.','kurse/fest','kurse/'+id].map(d=>path.join(audio,d)).filter(d=>fs.existsSync(path.join(d,'index.json'))).map(d=>({d,x:JSON.parse(fs.readFileSync(path.join(d,'index.json')))}));
 const wo=k=>{const h=hash(k);return Q.find(q=>Object.hasOwn(q.x.clips,h))};
 for(const t of new Set(bilder(K).flatMap(b=>[b.text,b.frage?.q]).filter(Boolean))){const S=segments(t,k=>!!wo(k));if(S)for(const k of S)H.set(hash(k),wo(k));else fehlt.push(t)}
 if(fehlt.length)throw Error(`${id}: ${fehlt.length} Texte ohne Clip, zum Beispiel: ${fehlt[0]}`);
 const packs=new Map,teile=[],clips={};let n=0;
 for(const[h,q]of H){const[p,o,l]=q.x.clips[h],f=path.join(q.d,q.x.packs[p]);if(!packs.has(f))packs.set(f,fs.readFileSync(f));teile.push(packs.get(f).subarray(o,o+l));clips[h]=[0,n,l];n+=l}
 fs.mkdirSync(aus,{recursive:true});fs.writeFileSync(path.join(aus,'kurs.bin'),Buffer.concat(teile));
 fs.writeFileSync(path.join(aus,'index.json'),JSON.stringify({stimme:'B',type:'audio/mp4',packs:['kurs.bin'],clips}));
 return{ordner:aus,clips:H.size,bytes:n}}

if(process.argv[1]?.endsWith('stimme-export.mjs')){const ids=process.argv.slice(2);if(!ids.length){console.error('Aufruf: node tools/stimme-export.mjs <id> [<id>…]');process.exit(1)}
 for(const id of ids){try{const r=exportiere(id);console.log(id,r.clips,'Clips,',(r.bytes/1e6).toFixed(2),'MB ->',r.ordner)}catch(e){console.error(e.message);process.exitCode=1}}}
