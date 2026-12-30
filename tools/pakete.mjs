// Clips zu Paketen bündeln -> <ziel>/index.json {packs:[datei], clips:{hash:[paket,start,länge]}, type}. Fehlende Clips werden übersprungen (Coach bleibt dort stumm).
// Große Pakete werden in Stücke von etwa 1 MB geteilt (coach~2.<sha>.bin), damit am Handy nicht viele MB vor dem ersten Satz laden.
// node tools/pakete.mjs texte.json <cache> [ziel=audio] [endung=m4a] [mime=audio/mp4]
import fs from 'fs';import {createHash} from 'crypto';
const T=JSON.parse(fs.readFileSync(process.argv[2])),C=process.argv[3],D=process.argv[4]||'audio',E=process.argv[5]||'m4a',X={packs:[],clips:{},type:process.argv[6]||'audio/mp4'},MAX=1e6;let miss=0,sum=0;fs.mkdirSync(D,{recursive:true});
for(const[n,l]of Object.entries(T)){if(n.startsWith('kurs-'))continue; // Kurston liegt je Kurs unter audio/kurse/ (tools/kurs-ton.mjs)
let b=[],o=0,teil=1;
 const zu=()=>{if(!o)return;const a=Buffer.concat(b),f=`${n}${teil>1?'~'+teil:''}.${createHash('sha256').update(a).digest('hex').slice(0,8)}.bin`;X.packs.push(f);sum+=o;if(!fs.existsSync(`${D}/${f}`))fs.writeFileSync(`${D}/${f}`,a);b=[];o=0;teil++};
 for(const h of Object.keys(l)){const f=`${C}/${h}.${E}`;if(!fs.existsSync(f)){miss++;continue}const d=fs.readFileSync(f);if(o&&o+d.length>MAX)zu();X.clips[h]=[X.packs.length,o,d.length];b.push(d);o+=d.length}
 zu()}
for(const f of fs.readdirSync(D))if(f.endsWith('.bin')&&!X.packs.includes(f))fs.unlinkSync(`${D}/${f}`);
fs.writeFileSync(`${D}/index.json`,JSON.stringify(X));console.log(X.packs.length,'Pakete',(sum/1e6).toFixed(1),'MB, fehlende Clips',miss);
