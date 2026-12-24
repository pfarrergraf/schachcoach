// Legt die volle Browser-Engine (stockfish.js aus node_modules, Stockfish 19 NNUE) in Teilen nach engine/voll/ und schreibt parts.json.
// GitHub erlaubt Dateien bis 100 MB und warnt ab 50 MB; die WASM hat ~99 MB, deshalb Teile zu 16 MiB. engine.js setzt sie im Browser wieder zusammen.
//   node tools/engine-teilen.mjs
// Nur die Einzel-Thread-Fassung (stockfish-19-single): Die Mehr-Thread-Fassung (stockfish-19, braucht Cross-Origin-Isolation) rechnet zwar 8x so viele Knoten,
// kommt aber in derselben Zeit kaum tiefer (siehe README), kostet nochmal 99 MB im Repo und eine Isolation für die ganze App.
import fs from 'fs';import path from 'path';import crypto from 'crypto';import {createRequire} from 'module';
const bin=path.join(path.dirname(createRequire(import.meta.url).resolve('stockfish')),'bin'),out='engine/voll',PART=16*1024*1024,v=createRequire(import.meta.url)('stockfish/package.json').version;
fs.mkdirSync(out,{recursive:true});const name='stockfish-19-single',man={version:v,part:PART};
{
 const js=fs.readFileSync(path.join(bin,name+'.js')),wasm=fs.readFileSync(path.join(bin,name+'.wasm'));fs.writeFileSync(path.join(out,name+'.js'),js);
 const parts=[];for(let i=0,k=0;i<wasm.length;i+=PART,k++){const b=wasm.subarray(i,i+PART),f=`${name}.wasm.${k}`;fs.writeFileSync(path.join(out,f),b);parts.push({f,n:b.length,h:crypto.createHash('sha256').update(b).digest('hex')})}
 Object.assign(man,{js:name+'.js',jsBytes:js.length,total:wasm.length,parts});console.log(wasm.length,'Bytes in',parts.length,'Teilen')}
fs.writeFileSync(path.join(out,'parts.json'),JSON.stringify(man,null,1));
