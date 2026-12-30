// Kurston packen: audio/kurse/<id>/{index.json,*.bin} (gleiches Format wie audio/index.json, Paketnamen relativ zum Index).
//   node tools/kurs-ton.mjs <texte.json aus tools/stimme.mjs> <Clip-Ordner> <id> [<id>…]   (id = Kurskennung oder fest)
// Fehlende Clips werden übersprungen. audio/kurse/index.json nennt alle Ordner mit Ton (voice.js kursTon fragt nur diese ab).
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const[texte,clips,...ids]=process.argv.slice(2);if(!ids.length){console.error('Aufruf: node tools/kurs-ton.mjs <texte.json> <clips> <id> [<id>…]');process.exit(1)}
const T=JSON.parse(fs.readFileSync(texte)),BASIS=fileURLToPath(new URL('../audio/kurse/',import.meta.url)),PAKETE=fileURLToPath(new URL('pakete.mjs',import.meta.url));
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'kurs-ton-')),'texte.json');
for(const id of ids){const l=T['kurs-'+id];if(!/^[a-z0-9-]+$/.test(id)||!l){console.error(id+': kein Paket kurs-'+id);process.exitCode=1;continue}
 if(!Object.keys(l).some(h=>fs.existsSync(path.join(clips,h+'.m4a')))){console.log(id+': noch kein Clip');continue}
 fs.writeFileSync(tmp,JSON.stringify({[id]:l}));process.stdout.write(id+': '+execFileSync(process.execPath,[PAKETE,tmp,clips,path.join(BASIS,id)],{encoding:'utf8'}))}
fs.rmSync(path.dirname(tmp),{recursive:true,force:true});
fs.mkdirSync(BASIS,{recursive:true});
fs.writeFileSync(path.join(BASIS,'index.json'),JSON.stringify({kurse:fs.readdirSync(BASIS).filter(n=>fs.existsSync(path.join(BASIS,n,'index.json'))).sort()}));
