// Grundmatts als Prüfung: zufällige Stellung, höchstens so viele Züge und so viel eigene Bedenkzeit. Reine Funktionen.
// Die Zuglimits lassen Luft über dem theoretisch längsten Matt (Dame 10, Turm 16, zwei Läufer 19, Läufer und Springer 33 Züge).
import {Chess} from './chess.js';
export const MATTS=[
{id:'dameturm',f:'QR',titel:'Matt mit Dame und Turm',zuege:10,sek:25,tipp:'Dame und Turm geben abwechselnd auf benachbarten Reihen Schach. Dein König wird nicht gebraucht.'},
{id:'tuerme',f:'RR',titel:'Matt mit zwei Türmen',zuege:14,sek:35,tipp:'Ein Turm hält die Reihe, der andere gibt auf der nächsten Schach. Kommt der König nah, geh mit dem Turm auf die andere Brettseite.'},
{id:'dame',f:'Q',titel:'Matt mit der Dame',zuege:16,sek:45,tipp:'Stell die Dame einen Springersprung vom König entfernt auf, bis er am Rand ist. Dann kommt dein König. Achte auf Patt.'},
{id:'turm',f:'R',titel:'Matt mit dem Turm',zuege:26,sek:80,tipp:'Der Turm sperrt den König ein. Stehen sich die Könige direkt gegenüber, treibt ihn ein Turmschach zurück.'},
{id:'laeufer',f:'BB',titel:'Matt mit zwei Läufern',zuege:32,sek:120,tipp:'Die Läufer stehen nebeneinander und bilden eine Wand. Dein König hilft, den anderen in eine Ecke zu treiben.'},
{id:'ls',f:'BN',titel:'Matt mit Läufer und Springer',zuege:50,sek:300,tipp:'Matt geht nur in einer Ecke mit der Feldfarbe deines Läufers. Am Rand führt der Springer den König im Zickzack dorthin.'}];
const farbe=q=>(q%8+(q>>3))%2;
// Zufällige, sicher gewonnene Ausgangsstellung mit Weiß am Zug
export function zufall(M,rnd=Math.random){for(let n=0;n<5e3;n++){const k=[...'Kk'+M.f],q=[];while(q.length<k.length){const x=Math.floor(rnd()*64);if(!q.includes(x))q.push(x)}
 const d=Math.max(Math.abs(q[0]%8-q[1]%8),Math.abs((q[0]>>3)-(q[1]>>3))),nah=x=>Math.max(Math.abs(x%8-q[1]%8),Math.abs((x>>3)-(q[1]>>3)))<=1;if(d<2||q.slice(2).some(nah)||M.f=='BB'&&farbe(q[2])==farbe(q[3]))continue;
 const b=Array(64).fill('');q.forEach((x,i)=>b[x]=k[i]);let f='';for(let r=0;r<8;r++){let e=0;for(let s=0;s<8;s++){const p=b[r*8+s];if(p){if(e)f+=e;e=0;f+=p}else e++}if(e)f+=e;if(r<7)f+='/'}
 // Schwarz darf nicht schon im Schach oder am Rand stehen, sonst wäre es zu leicht
 try{if(new Chess(f+' b - - 0 1').inCheck()||[0,7].includes(q[1]%8)||[0,7].includes(q[1]>>3))continue;const c=new Chess(f+' w - - 0 1');if(!c.moves().length)continue;return c.fen()}catch{}}}
// Genug Material übrig? Sonst ist die Prüfung verloren.
export const reicht=c=>{const p=c.board().flat().filter(x=>x&&x.color=='w').map(x=>x.type);return p.includes('q')||p.includes('r')||p.filter(x=>x=='b').length>1||p.includes('b')&&p.includes('n')};
