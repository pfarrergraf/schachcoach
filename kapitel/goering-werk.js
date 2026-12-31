// GG.7: baut den Übungsbaum des Göring-Gambits abseits der Oberfläche (baue() braucht am Handy mehrere Sekunden). Aufruf über lade() in goering-stand.js.
import {auspacken,baue} from './goering-stand.js';
globalThis.onmessage=async({data:{plan,K}})=>{try{const G=baue(auspacken(await(await fetch(plan)).json()),K);delete G.ziel;postMessage({G})}catch(e){postMessage({fehler:String(e?.stack||e)})}};
