// Ordnet einen Fehlzug nach festen Regeln ein. Reine Funktionen, keine Oberfläche.
import {Chess} from './chess.js';
const W={p:1,n:3,b:3,r:5,q:9,k:0};
export const ART={
 einsteller:['Figur eingestellt','Die Figur, die du ziehst, geht auf dem neuen Feld verloren.'],
 drohung:['Drohung übersehen','Dein Gegner drohte schon etwas, und dein Zug kümmert sich nicht darum.'],
 aufgemacht:['Schlag erst ermöglicht','Erst dein Zug macht den Schlag möglich, etwa weil er Schutz wegnimmt oder eine Linie öffnet.'],
 matt:['Mattangriff übersehen','Dein Zug erlaubt ein erzwungenes Matt.'],
 geschenk:['Geschenk liegen gelassen','Du hättest Material einfach schlagen können.'],
 chance:['Eigene Taktik verpasst','Ein starker Zug hätte Material oder Matt gebracht.'],
 stellung:['Stellung verschlechtert','Kein sofortiger Materialverlust, aber deine Stellung kippt.']};
const mat=(c,s)=>c.board().flat().reduce((a,p)=>a+(p?W[p.type]*(p.color==s?1:-1):0),0);
// phase: Eröffnung bis Zug 10, Endspiel bei wenig Material
export function phase(fen){const c=new Chess(fen),n=c.board().flat().reduce((a,p)=>a+(p&&p.type!='p'?W[p.type]:0),0);return n<=26?'end':+fen.split(' ')[5]<=10?'auf':'mitte'}
const uci=(c,u)=>{try{return c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{return null}};
// Materialgewinn der Seite s nach n Halbzügen einer Variante
function win(fen,pv,s,n){const c=new Chess(fen),a=mat(c,s);let k=0;for(const u of pv.slice(0,n)){if(!uci(c,u))break;k++}return[mat(c,s)-a,c.isCheckmate()]}
// Stellung, in der der Gegner einen Freizug bekommt; null, wenn das nicht geht (Schachgebot)
export function freizug(fen){const c=new Chess(fen);if(c.inCheck())return null;const p=fen.split(' ');p[1]=p[1]=='w'?'b':'w';p[3]='-';try{const f=p.join(' ');return new Chess(f).moves().length?f:null}catch{return null}}
// Geht die gezogene Figur in der Variante verloren, auch wenn sie noch einmal ausweicht?
function verloren(after,pv,feld,he){const c=new Chess(after);let s=feld;for(const u of pv.slice(0,5)){const m=uci(c,u);if(!m)return false;if(m.color==he){if(m.captured&&m.to==s)return true}else if(m.from==s)s=m.to}return false}
// fen vor dem Zug, san gespielt; best = {cp,pv} davor, reply = {cp,pv} danach (Sicht des Gegners), frei = {cp,pv} nach Freizug (Sicht des Gegners)
export function art(fen,san,best,reply,frei){const c=new Chess(fen),me=c.turn(),he=me=='w'?'b':'w',m=c.move(san),after=c.fen(),r=reply?.pv||[],b=best?.pv||[],A=best?.cp??0;
 if((reply?.cp??0)>=9e3&&A>-9e3)return'matt';
 const bm=b[0]&&uci(new Chess(fen),b[0]),[gain,mate]=win(fen,b,me,5);if(A>=9e3||mate)return'chance';
 // Bilanz: was der Gegner gewinnt, abzüglich dessen, was der eigene Zug schon geschlagen hat
 const net=win(after,r,he,5)[0]-(W[m.captured]||0),f=frei?.pv?.[0],droht=!!f&&!!r[0]&&A+frei.cp>=150&&(f==r[0]||f.slice(2,4)==r[0].slice(2,4));
 if(net>=1&&W[m.piece]-(W[m.captured]||0)>=1&&verloren(after,r,m.to,he))return'einsteller';
 if(net<1&&bm?.captured&&gain>=2&&new Chess(fen).attackers(bm.to,he).length==0)return'geschenk';
 if(net<1&&(gain>=2||bm?.captured&&gain>=1))return'chance';
 if(droht)return'drohung';if(net>=1)return'aufgemacht';return'stellung'}
// Lage vor dem Zug aus eigener Sicht
export const lage=cp=>cp>=250?'gewonnen':cp<=-250?'verloren':'offen';
