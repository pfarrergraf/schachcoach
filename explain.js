// Regelbasierte Erklärungen, ganz ohne KI.
import {Chess} from './chess.js';
export const NAME={p:'Bauer',n:'Springer',b:'Läufer',r:'Turm',q:'Dame',k:'König'};
const NOM={p:'der Bauer',n:'der Springer',b:'der Läufer',r:'der Turm',q:'die Dame',k:'der König'},ART={p:'den Bauern',n:'den Springer',b:'den Läufer',r:'den Turm',q:'die Dame',k:'den König'},VAL={p:1,n:3,b:3,r:5,q:9,k:50};
export const de=s=>s.replace(/O-O/g,'0-0').replace(/0-0-O/g,'0-0-0').replace(/=([NBRQ])/g,(_,p)=>'='+{N:'S',B:'L',R:'T',Q:'D'}[p]).replace(/(^|[\s.(])([NBRQ])(?=[a-h1-8]?x?[a-h][1-8])/g,(_,a,p)=>a+{N:'S',B:'L',R:'T',Q:'D'}[p]);
const LET={a:'Ah',b:'Beh',c:'Zeh',d:'Deh',e:'Eh',f:'Eff',g:'Geh',h:'Ha'},ZIF=['','eins','zwei','drei','vier','fünf','sechs','sieben','acht'];
// Schachnotation so ausschreiben, dass eine Sprachausgabe sie richtig liest
export const speak=t=>t.replace(/\b\d+\.(\.\.)?(?=[SLTDKa-h0])/g,'').replace(/0-0-0/g,'lange Rochade').replace(/0-0/g,'kurze Rochade').replace(/\.\.\./g,'').replace(/\b([SLTDK])([a-h1-8]?)(x?)([a-h][1-8])/g,(_,p,a,x,z)=>({S:'Springer',L:'Läufer',T:'Turm',D:'Dame',K:'König'}[p]+(x?' schlägt ':' ')+z)).replace(/\b([a-h])x([a-h][1-8])/g,(_,a,z)=>LET[a]+' schlägt '+z).replace(/=D/g,' wird Dame').replace(/=S/g,' wird Springer').replace(/([1-8]|wird Dame|wird Springer)\+/g,'$1 Schach').replace(/#/g,' matt').replace(/ %/g,' Prozent').replace(/\b([a-h])([1-8])\b/g,(_,a,z)=>LET[a]+' '+ZIF[z]).replace(/(?<![\p{L}\d])([a-h])(?![\p{L}\d.])/gu,(_,a)=>LET[a]).replace(/\s+/g,' ').trim();
export const mv=(c,u)=>c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
export const line=(fen,ucis,n=4)=>{const c=new Chess(fen),o=[];for(const u of ucis.slice(0,n)){try{o.push(mv(c,u))}catch{break}}return o};
const material=c=>{let s=0;for(const r of c.board())for(const p of r)if(p&&p.type!='k')s+=(p.color=='w'?1:-1)*VAL[p.type];return s};
// Was erreicht die Seite am Zug mit der Folge? -> {text, moves}
export function gain(fen,ucis,cp=0){
 const side=new Chess(fen).turn(),sg=side=='w'?1:-1,ms=line(fen,ucis,6);if(!ms.length)return{text:'',moves:[]};
 const f=ms[0],c=new Chess(f.after),san=de(f.san);let t;
 if(cp>8500){const n=Math.round((1e4-cp)/10);t=n<=1?`${san} ist matt`:`${san} führt zum Matt in ${n} Zügen`}
 else{
  const hit=[];for(const r of c.board())for(const p of r)if(p&&p.color!=side&&c.attackers(p.square,side).includes(f.to)&&(p.type=='k'||VAL[p.type]>VAL[f.piece]||!c.attackers(p.square,p.color).length))hit.push(p);
  hit.sort((a,b)=>'kqrbnp'.indexOf(a.type)-'kqrbnp'.indexOf(b.type));const real=hit.filter(p=>p.type!='p'),base=sg*material(new Chess(fen));let end=0;
  ms.forEach((m,i)=>{if(i%2&&!(ms[i+1]?.captured))end=sg*material(new Chess(m.after))-base});
  if(f.captured&&end>=VAL[f.captured]-.5)t=`${san} gewinnt ${ART[f.captured]}`;
  else if(real.length>1)t=`${san} ist eine Gabel: ${real.slice(0,3).map(p=>NOM[p.type]).join(' und ')} ${real.length>1?'sind gleichzeitig angegriffen':''}`.trim();
  else if(end>=1)t=end==1?`${san} gewinnt einen Bauern`:`${san} gewinnt Material im Wert von etwa ${end} Bauern`;
  else if(c.isCheck())t=`${san} gibt Schach und übernimmt die Initiative`;
  else if(real.length)t=`${san} greift ${ART[real[0].type]} an`;
  else if(f.captured&&cp>=60)t=`${san} schlägt ${ART[f.captured]} und steht danach besser`;
  else if(hit.length)t=`${san} greift ${ART.p} an`;
  else t=`${san} ${cp>=150?'bringt klaren Vorteil':'ist hier der stärkste Zug'}`}
 return{text:t,moves:ms}}
// Allgemeine Eröffnungsregeln, geprüft nach einem Zug in der eigenen Partie
export function principle(h,side){const my=h.filter(m=>m.color==side),n=my.length,l=my[n-1];if(!l||n>12)return'';
 if(l.piece=='q'&&n<=4&&!l.captured)return'Die Dame so früh herauszubringen kostet oft Tempo, weil sie angegriffen wird.';
 if(n<=7&&n>1&&'nb'.includes(l.piece)&&!l.captured&&my[n-2].to==l.from)return'Du hast dieselbe Figur zweimal nacheinander gezogen. In der Eröffnung lieber eine neue entwickeln.';
 if(n==10&&!my.some(m=>/O-O/.test(m.san)))return'Zug 10 und dein König steht noch in der Mitte. Denk an die Rochade.';
 if(/O-O/.test(l.san))return'Rochade erledigt. Jetzt verbinde deine Türme.';return''}
export const THEME={fork:['Gabel','Eine Figur greift zwei Ziele zugleich an.'],pin:['Fesselung','Die gefesselte Figur kann nicht ziehen, ohne Wertvolleres preiszugeben.'],skewer:['Spieß','Die wertvolle Figur muss weichen, dahinter fällt die nächste.'],discoveredAttack:['Abzug','Eine Figur zieht weg und öffnet die Linie der Figur dahinter.'],doubleCheck:['Doppelschach','Nur der König kann ziehen.'],deflection:['Ablenkung','Der Verteidiger wird von seiner Aufgabe weggelockt.'],attraction:['Hinlenkung','Eine Figur wird auf ein schlechtes Feld gezwungen.'],hangingPiece:['Hängende Figur','Eine Figur war ungedeckt. Frag vor jedem Zug: Was steht ungeschützt?'],trappedPiece:['Gefangene Figur','Sie hat kein sicheres Feld mehr.'],backRankMate:['Grundreihenmatt','Dem König fehlt ein Luftloch.'],smotheredMate:['Ersticktes Matt','Die eigenen Figuren nehmen dem König jedes Feld.'],mateIn1:['Matt in 1','Prüfe zuerst jedes Schach.'],mateIn2:['Matt in 2','Erzwungene Züge zuerst: Schachs lassen dem Gegner kaum Auswahl.'],mateIn3:['Matt in 3','Rechne die Schachs bis zum Ende durch.'],sacrifice:['Opfer','Material gegen etwas Größeres.'],capturingDefender:['Verteidiger schlagen','Entferne die Figur, die alles zusammenhält.'],intermezzo:['Zwischenzug','Statt sofort zurückzuschlagen kommt erst eine Drohung.'],quietMove:['Stiller Zug','Kein Schach, kein Schlagen, und trotzdem entscheidend.'],defensiveMove:['Verteidigung','Der einzige Zug, der alles zusammenhält.'],exposedKing:['Offener König','Der König steht ohne Schutz.'],kingsideAttack:['Königsangriff','Die Figuren arbeiten gegen den rochierten König.'],attackingF2F7:['Schwachpunkt f2/f7','Nur der König deckt dieses Feld.'],promotion:['Umwandlung','Der Freibauer entscheidet.'],advancedPawn:['Freibauer','Weit vorgerückte Bauern binden Figuren.'],zugzwang:['Zugzwang','Jeder Zug verschlechtert die Stellung.'],rookEndgame:['Turmendspiel','Aktiver Turm vor Bauerngewinn.'],pawnEndgame:['Bauernendspiel','Zähle Tempi und achte auf die Opposition.'],interference:['Verstellung','Eine Linie des Gegners wird unterbrochen.'],xRayAttack:['Röntgenangriff','Die Figur wirkt durch eine andere hindurch.'],clearance:['Räumung','Ein Feld oder eine Linie wird frei gemacht.'],enPassant:['En passant','Leicht zu übersehen.']};
