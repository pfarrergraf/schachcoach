// KV.2: packt kurse/varianten/<kurs>.json abseits der Oberfläche aus (über tausend Stellungen). Aufruf über lade() in varianten.js.
import {auspacken} from './varianten.js';
globalThis.onmessage=async({data:{url}})=>{try{const V=auspacken(await(await fetch(url)).json());delete V.ziel;postMessage({V})}catch(e){postMessage({fehler:String(e?.stack||e)})}};
