// Stimme B eines Kurses für den Film (docs/meisterkurse/film.md): Clips und index.json aus audio/ nach <Ziel>/<id>/, außerhalb des Repos.
//   node tools/stimme-export.mjs <id> [<id>…]   (in WSL; Ziel: ~/.local/share/schachcoach/kurse/stimme/)
//   dann: node tools/kurs-film.mjs <id> --format quer --clips-dir ~/.local/share/schachcoach/kurse/stimme/<id>
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {bilder} from '../kurse.js';import {segments,hash} from '../voice.js';

const REPO=fileURLToPath(new URL('..',import.meta.url));
export const ZIEL=path.join(os.homedir(),'.local/share/schachcoach/kurse/stimme');
export function exportiere(id,{audio=path.join(REPO,'audio'),ziel=ZIEL}={}){
 if(!/^[a-z0-9-]+$/.test(id))throw Error('Ungültige Kennung: '+id);
 const aus=path.resolve(ziel,id);if(!path.relative(REPO,aus).startsWith('..')&&!path.isAbsolute(path.relative(REPO,aus)))throw Error('Ziel muss außerhalb des Repositorys liegen: '+aus);
 const K=JSON.parse(fs.readFileSync(path.join(REPO,'kurse',id+'.json'))),A=JSON.parse(fs.readFileSync(path.join(audio,'index.json'))),has=k=>Object.hasOwn(A.clips,hash(k)),H=new Set,fehlt=[];
 for(const t of new Set(bilder(K).flatMap(b=>[b.text,b.frage?.q]).filter(Boolean))){const S=segments(t,has);if(S)for(const k of S)H.add(hash(k));else fehlt.push(t)}
 if(fehlt.length)throw Error(`${id}: ${fehlt.length} Texte ohne Clip, zum Beispiel: ${fehlt[0]}`);
 const packs=new Map,teile=[],clips={};let n=0;
 for(const h of H){const[p,o,l]=A.clips[h];if(!packs.has(p))packs.set(p,fs.readFileSync(path.join(audio,A.packs[p])));teile.push(packs.get(p).subarray(o,o+l));clips[h]=[0,n,l];n+=l}
 fs.mkdirSync(aus,{recursive:true});fs.writeFileSync(path.join(aus,'kurs.bin'),Buffer.concat(teile));
 fs.writeFileSync(path.join(aus,'index.json'),JSON.stringify({stimme:'B',type:'audio/mp4',packs:['kurs.bin'],clips}));
 return{ordner:aus,clips:H.size,bytes:n}}

if(process.argv[1]?.endsWith('stimme-export.mjs')){const ids=process.argv.slice(2);if(!ids.length){console.error('Aufruf: node tools/stimme-export.mjs <id> [<id>…]');process.exit(1)}
 for(const id of ids){try{const r=exportiere(id);console.log(id,r.clips,'Clips,',(r.bytes/1e6).toFixed(2),'MB ->',r.ordner)}catch(e){console.error(e.message);process.exitCode=1}}}
