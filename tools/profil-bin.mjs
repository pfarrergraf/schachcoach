// Verschlüsselt das Spielerprofil für den Link #profil=…:  node tools/profil-bin.mjs <profil.json> <schlüsseldatei> [zielordner]  -> profil.bin, profil.ver
// profil.bin: gzip, dann AES-GCM mit 12 Byte IV vorn (wie tools/plan.mjs). profil.ver: eine Zeile „<Stand> <sha256 des Klartexts>“.
// Die Schlüsseldatei (22 Zeichen) gehört NIE ins Repository. Sie wird nur angelegt, solange es noch keine profil.bin gibt:
// ein neuer Schlüssel machte den auf den Geräten gespeicherten wertlos.
import fs from 'fs';import zlib from 'zlib';import {webcrypto as w,createHash} from 'crypto';import {pathToFileURL,fileURLToPath} from 'url';
import {pruefen} from '../profil.js';
export async function verpacken(text,k){const o=pruefen(JSON.parse(text)),d=Buffer.from(JSON.stringify(o)),iv=w.getRandomValues(new Uint8Array(12));
 const key=await w.subtle.importKey('raw',Buffer.from(k,'base64url'),'AES-GCM',false,['encrypt']);
 return{bin:Buffer.concat([iv,Buffer.from(await w.subtle.encrypt({name:'AES-GCM',iv},key,zlib.gzipSync(d)))]),ver:`${o.erstellt||o.stand?.bis||''} ${createHash('sha256').update(d).digest('hex')}\n`,n:d.length}}
if(process.argv[1]&&import.meta.url==pathToFileURL(process.argv[1]).href){const[,,src,kf,ziel=fileURLToPath(new URL('..',import.meta.url))]=process.argv;
 if(!src||!kf){console.error('Aufruf: node tools/profil-bin.mjs <profil.json> <schlüsseldatei> [zielordner]');process.exit(2)}
 const bin=ziel.replace(/\/?$/,'/')+'profil.bin',ver=ziel.replace(/\/?$/,'/')+'profil.ver';
 if(!fs.existsSync(kf)){if(fs.existsSync(bin)){console.error('Schlüsseldatei fehlt, profil.bin bleibt unverändert (ein neuer Schlüssel sperrte alle Geräte aus).');process.exit(1)}
  fs.writeFileSync(kf,Buffer.from(w.getRandomValues(new Uint8Array(16))).toString('base64url'),{mode:0o600});console.log('Neue Schlüsseldatei angelegt:',kf)}
 const k=fs.readFileSync(kf,'utf8').trim();if(!/^[\w-]{22}$/.test(k)){console.error('Die Schlüsseldatei enthält keinen Schlüssel aus 22 Zeichen.');process.exit(1)}
 const r=await verpacken(fs.readFileSync(src,'utf8'),k);fs.writeFileSync(bin,r.bin);fs.writeFileSync(ver,r.ver);
 console.log('profil.bin',r.bin.length,'Bytes,',r.n,'Bytes Klartext; Stand',r.ver.split(' ')[0]+'. Link: <Adresse der App>#profil=<Inhalt der Schlüsseldatei>')}
