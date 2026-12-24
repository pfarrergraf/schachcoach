// Clips zu Paketen bündeln -> audio/index.json {packs:[datei], clips:{hash:[paket,start,länge]}}.  node tools/pakete.mjs texte.json <cache>
import fs from 'fs';import {createHash} from 'crypto';
const T=JSON.parse(fs.readFileSync(process.argv[2])),C=process.argv[3],X={packs:[],clips:{}};let miss=0,sum=0;fs.mkdirSync('audio',{recursive:true});
for(const[n,l]of Object.entries(T)){if(Object.keys(l).some(h=>!fs.existsSync(`${C}/${h}.ogg`))){miss++;continue}const b=[];let o=0;for(const h of Object.keys(l)){const f=`${C}/${h}.ogg`,d=fs.readFileSync(f);X.clips[h]=[X.packs.length,o,d.length];b.push(d);o+=d.length}
 if(!o)continue;const a=Buffer.concat(b),f=`${n}.${createHash('sha256').update(a).digest('hex').slice(0,8)}.bin`;X.packs.push(f);sum+=o;if(!fs.existsSync('audio/'+f))fs.writeFileSync('audio/'+f,a)}
for(const f of fs.readdirSync('audio'))if(f.endsWith('.bin')&&!X.packs.includes(f))fs.unlinkSync('audio/'+f);
fs.writeFileSync('audio/index.json',JSON.stringify(X));console.log(X.packs.length,'Pakete',(sum/1e6).toFixed(1),'MB, unvollständige Pakete',miss);
