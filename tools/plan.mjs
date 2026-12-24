// Verschlüsselt einen persönlichen Plan:  node tools/plan.mjs <plan.json> <schlüsseldatei>  -> plan.bin
// Die Schlüsseldatei (22 Zeichen) wird bei Bedarf angelegt und gehört NIE ins Repository.
import fs from 'fs';import {webcrypto as w} from 'crypto';
const [,,src,kf]=process.argv;if(!fs.existsSync(kf))fs.writeFileSync(kf,Buffer.from(w.getRandomValues(new Uint8Array(16))).toString('base64url'),{mode:0o600});
const k=fs.readFileSync(kf,'utf8').trim(),iv=w.getRandomValues(new Uint8Array(12)),key=await w.subtle.importKey('raw',Buffer.from(k,'base64url'),'AES-GCM',false,['encrypt']);
const d=Buffer.from(JSON.stringify(JSON.parse(fs.readFileSync(src,'utf8'))));fs.writeFileSync(new URL('../plan.bin',import.meta.url),Buffer.concat([iv,Buffer.from(await w.subtle.encrypt({name:'AES-GCM',iv},key,d))]));console.log('plan.bin',d.length,'Bytes Klartext');
