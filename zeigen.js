// ZG: jede Erklärung auch auf dem Brett (PLAN.md, Abschnitt 18). Rein: ohne DOM, Speicher und Engine.
// schritte(text, fen, {seite, zugNr, letzter}) zerlegt einen Text in Sätze und liefert je Satz, was das Brett zeigt:
//  {text, von, bis, fen, variante, felder:[{feld,at,z}], figuren:[{feld,figur,farbe,at,z}], pfeile:[{von,nach,art,z}],
//   zuege:[{san,von,nach,fenVor,fenNach,variante,at}]}
// fen: Stellung zu Beginn des Satzes (frühere Züge des Absatzes eingerechnet). z: Marke gilt nach den ersten z Zügen des Satzes.
// felder[].letzter: der genannte Zug steht schon auf dem Brett (wird nicht noch einmal gespielt).
// von/bis und at sind Zeichenpositionen [Anfang, Ende) im ganzen Text. san ist englisch (chess.js), Anzeige über de().
// Grundsatz: Nichts Falsches zeigen. Ein Zug erscheint nur, wenn er regelgerecht und eindeutig ist, ein Pfeil nur,
// wenn die Beziehung auf dem Brett besteht. Sonst bleibt höchstens das Feld markiert.
import {Chess} from './chess.js';

const FIG={bauer:'p',bauern:'p',bauers:'p',springer:'n',springers:'n',springern:'n','läufer':'b','läufers':'b','läufern':'b',
 turm:'r',turms:'r','türme':'r','türmen':'r',dame:'q',damen:'q','könig':'k','königs':'k'};
const FIGUR='Bauer[ns]?|Springer[ns]?|Läufer[ns]?|Turms?|Türmen?|Damen?|Königs?';
const PZ='(?:[KQRBNDTLS][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|[a-h][1-8])(?:=[QRBNDTLS])?[+#]?|[0O]-[0O](?:-[0O])?[+#]?';
const RX=new RegExp(`(?<![\\d.…])(?<num>\\d+)\\.(?<nd>\\s?(?:\\.\\.\\.?|…))?\\s?(?<nz>${PZ})(?<na>[!?]{0,2})(?![\\p{L}\\d])`+
 `|(?<dd>\\.\\.\\.|…)\\s?(?<dz>${PZ})(?<da>[!?]{0,2})(?![\\p{L}\\d])`+
 `|(?<![\\p{L}\\d])(?<z>${PZ})(?<za>[!?]{0,2})(?![\\p{L}\\d])`+
 `|(?<![\\p{L}])(?<fn>${FIGUR})\\s+(?:(?<fp>auf|von)\\s+)?(?<fs>[a-h][1-8])(?![\\p{L}\\d])`+
 `|(?<![\\p{L}])(?<fx>${FIGUR})(?![\\p{L}])|(?<w>\\p{L}+)|(?<p>[,;:()–—])`,'gu');
// Beziehungen (PLAN 18, Punkt 3) und Umschreibungen von Zügen (Punkt 4)
const REL=[[/^(hält|hältst|halten)$/,'hält'],[/^(deckt|deckst|decken)$/,'deckt'],[/^(schützt|schützen)$/,'deckt'],
 [/^(greift|greifst|greifen|angreift|angreifen)$/,'greift'],[/^(bedroht|bedrohst|bedrohen)$/,'greift'],
 [/^(fesselt|fesselst|fesseln)$/,'fesselt'],[/^(zielt|zielst|zielen)$/,'zielt'],[/^(kontrolliert|kontrollierst|kontrollieren)$/,'hält']];
const VERB=[[/^(nimmt|nimmst|nehmen|nimm)$/,'nimmt'],[/^(schlägt|schlägst|schlagen)$/,'nimmt'],[/^(tauscht|tauschst|tauschen|tausche)$/,'tauscht'],
 [/^(zieht|ziehst|ziehen|zieh)$/,'zieht'],[/^(rochiert|rochierst|rochieren|rochiere)$/,'rochiert']];
const KONJ=new Set(['und','sowie','oder','dann','aber','sondern','danach','bevor','während','weil','damit','wenn','falls','denn']);
const NOMINATIV=new Set(['der','die','das','ein','eine','dein','deine','sein','seine','ihr','ihre']);
const PRON=new Set(['ihn','ihm','er','sie']);
const AKK=new Set(['den','dem','einen','einem','deinen','deinem','seinen','seinem','ihren','ihrem']);
const WERT={p:1,n:3,b:3,r:5,q:9,k:100};
const RICHT={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};RICHT.q=[...RICHT.b,...RICHT.r];
const xy=s=>[s.charCodeAt(0)-97,+s[1]-1],sq=(x,y)=>x>=0&&x<8&&y>=0&&y<8?String.fromCharCode(97+x)+(y+1):null;

// Felder, die die Figur auf `von` angreift oder deckt (Geometrie, freie Linien; Fesselungen zählen nicht)
export function wirkt(fen,von,nach){const c=typeof fen=='string'?new Chess(voll(fen)):fen,f=c.get(von);if(!f)return false;
 const[x,y]=xy(von),[u,v]=xy(nach),dx=u-x,dy=v-y;if(!dx&&!dy)return false;
 if(f.type=='p')return Math.abs(dx)==1&&dy==(f.color=='w'?1:-1);
 if(f.type=='n')return Math.abs(dx*dy)==2;if(f.type=='k')return Math.max(Math.abs(dx),Math.abs(dy))==1;
 if(!RICHT[f.type].some(([a,b])=>Math.sign(dx)==a&&Math.sign(dy)==b&&(dx*b==dy*a)))return false;
 const sx=Math.sign(dx),sy=Math.sign(dy);for(let i=1;;i++){const s=sq(x+sx*i,y+sy*i);if(s==nach)return true;if(c.get(s))return false}}

// stimmt die Beziehung `art` zwischen der Figur auf `von` und dem Feld `nach`?
export function beziehung(fen,von,nach,art){const c=typeof fen=='string'?new Chess(voll(fen)):fen,f=c.get(von),z=c.get(nach);if(!f)return false;
 if(art=='fesselt'){if(!RICHT[f.type]||!z||z.color==f.color||!wirkt(c,von,nach))return false;
  const[x,y]=xy(von),[u,v]=xy(nach),sx=Math.sign(u-x),sy=Math.sign(v-y);
  for(let i=1;;i++){const s=sq(u+sx*i,v+sy*i);if(!s)return false;const h=c.get(s);if(h)return h.color==z.color&&(h.type=='k'||WERT[h.type]>WERT[z.type])}}
 if(!wirkt(c,von,nach))return false;
 if(art=='deckt')return!z||z.color==f.color;if(art=='greift')return!!z&&z.color!=f.color;return true}

// FEN ergänzen: EPD (vier Felder) bekommt Halbzug 0 und die Zugnummer; zugNr überschreibt die Nummer
function voll(fen,n){const t=fen.trim().split(/\s+/);if(t.length<4)throw new Error('keine Stellung: '+fen);
 return[...t.slice(0,4),t[4]??'0',n??t[5]??'1'].join(' ')}

// Sätze eines Absatzes: Punkt nach einer nackten Zugnummer, „...“ und Abkürzungen beenden keinen Satz
export function saetze(text){const o=[];let a=0;
 for(const m of text.matchAll(/\n+|[.!?…]+(?=\s|$)/g)){const e=m.index+m[0].length;
  if(m[0][0]!='\n'){const vor=text.slice(a,m.index),nach=text.slice(e);
   if(/(^|[\s(])\d+$/.test(vor)||/(^|\s)(z|d|h|B|bzw|usw|evtl|ca|Nr|vgl)$/.test(vor))continue;
   if(nach.trim()&&!/^\s+(["„“'(\p{Lu}\d]|[a-h][1-8](?![\p{L}\d]))/u.test(nach))continue}
  push(a,m[0][0]=='\n'?m.index:e,m[0][0]=='\n');a=e}
 push(a,text.length);return o;
 function push(v,b,abs){let s=v,e=b;while(s<e&&/\s/.test(text[s]))s++;while(e>s&&/\s/.test(text[e-1]))e--;if(e>s)o.push({von:s,bis:e,text:text.slice(s,e),absatz:false});if(abs&&o.length)o[o.length-1].absatz=true}}

// Variante: Konditional mit Verb am Satzanfang („Nimmt der Läufer ihn, …“), „Wenn“/„Falls“, Frage, Konjunktiv, „kann“
export function istVariante(s){const t=s.trim();
 if(/\?\s*["“]?$/.test(t)||/^(Wenn|Falls|Angenommen)\b/.test(t)||/^Nach\s+(\d+\.+\s?|\.\.\.|…)?\S+?\?/.test(t))return true;
 if(/\b(würde|würdest|würden|wäre|wärst|wären|hätte|hättest|hätten|könnte|könntest|könnten|kann|kannst|können|dürfte)\b/i.test(t))return true;
 const m=t.match(/^(\p{Lu}\p{Ll}*(?:t|st))\s+(\p{L}+)/u);
 return!!m&&t.includes(',')&&!/^(Jetzt|Erst|Zuerst|Zuletzt|Nicht|Sonst|Selbst|Fast|Mit|Damit|Somit|Oft|Gut|Statt|Anstatt|Bereit|Seit|Meist)$/.test(m[1])
  &&/^(der|die|das|den|dem|du|er|sie|es|man|Weiß|Weiss|Schwarz|dein\p{L}*|sein\p{L}*|ihr\p{L}*|ein\p{L}*)$/u.test(m[2])}

// SAN aus dem Text für chess.js: deutsche Figuren, 0-0, ohne Zeichen
const san=s=>s.replace(/[!?]+$/,'').replace(/[+#]$/,'').replace(/^0-0-0/,'O-O-O').replace(/^0-0/,'O-O').replace(/^[SLTD]/,c=>({S:'N',L:'B',T:'R',D:'Q'})[c]).replace(/=([SLTD])/,(_,c)=>'='+({S:'N',L:'B',T:'R',D:'Q'})[c]);
const typVon=s=>{const t=san(s);return/^O-O/.test(t)?'k':/^[KQRBN]/.test(t)?t[0].toLowerCase():'p'};
const zielVon=s=>{const m=san(s).match(/([a-h][1-8])(=[QRBN])?$/);return m?m[1]:null};
function probe(c,s){try{const k=new Chess(c.fen());return k.move(san(s))}catch{return null}}

function marken(text,o){const t=[];let w=null;
 for(const m of text.matchAll(RX)){const g=m.groups,a=m.index+o,b=a+m[0].length;
  if(g.nz)t.push({t:'zug',s:g.nz,num:+g.num,schwarz:!!g.nd,a,b});
  else if(g.dz)t.push({t:'zug',s:g.dz,num:null,schwarz:true,a,b});
  else if(g.z)t.push({t:'zug',s:g.z,nackt:/^[a-h][1-8]$/.test(g.z),a,b,vor:w});
  else if(g.fn)t.push({t:'fig',typ:FIG[g.fn.toLowerCase()],feld:g.fs,fp:g.fp,a,b,vor:w,sa:b-2});
  else if(g.fx)t.push({t:'figx',typ:FIG[g.fx.toLowerCase()],a,b,vor:w});
  else if(g.p)t.push({t:'p',a,b});
  else{const x=g.w,l=x.toLowerCase(),r=REL.find(([e])=>e.test(l)),v=VERB.find(([e])=>e.test(l));
   if(r)t.push({t:'rel',art:r[1],a,b});else if(v)t.push({t:'verb',art:v[1],du:/st$/.test(l),a,b});
   else if(KONJ.has(l))t.push({t:'konj',und:l=='und'||l=='sowie',a,b});else if(l=='zurück')t.push({t:'zurueck',a,b});
   else if(l=='kurz'||l=='kurze')t.push({t:'kurz',a,b});else if(l=='lang'||l=='lange')t.push({t:'lang',a,b});
   else if(PRON.has(l))t.push({t:'pron',a,b});
   else if(/^(du|dir|dich)$/.test(l))t.push({t:'seite',du:true,a,b});else if(/^dein/.test(l))t.push({t:'seite',du:true,poss:true,a,b});
   else if(/^(Weiß|Weiss)$/.test(x))t.push({t:'seite',c:'w',a,b});else if(x=='Schwarz')t.push({t:'seite',c:'b',a,b});
   else if(/^(Gegner|Gegners|gegnerisch\p{L}*)$/u.test(x))t.push({t:'seite',gegner:true,poss:/^gegnerisch/.test(x),a,b});
   w=l;continue}
  w=null}
 // ein nacktes Feld ist nur dann ein Bauernzug, wenn es ohne Wort dazwischen neben anderen Zügen steht („1.e4 e5 2.Sf3“)
 for(let n=1;n;){n=0;for(let i=0;i<t.length;i++){const k=t[i];if(k.t!='zug'||!k.nackt)continue;
  const nb=j=>{const x=t[j];if(!x||x.t!='zug'||x.nackt)return false;const l=Math.min(k.a,x.a),r=Math.max(k.a,x.a),[p,q]=l==k.a?[k,x]:[x,k];
   return/^\s*$/.test(text.slice(p.b-o,q.a-o))};if(nb(i-1)||nb(i+1)){k.nackt=false;n++}}}
 for(const k of t)if(k.t=='zug'&&k.nackt){k.t='feld';k.feld=k.s;delete k.nackt}
 // Folge: Zug direkt nach einem Zug; scheitert ein Zug, wird der Rest seiner Folge nicht gespielt
 for(let i=1;i<t.length;i++)if(t[i].t=='zug'&&t[i-1].t=='zug'&&/^\s*$/.test(text.slice(t[i-1].b-o,t[i].a-o)))t[i].folge=true;
 return t}

export function schritte(text,fen,opt={}){const f0=voll(fen,opt.zugNr),basis=new Chess(f0),seite=opt.seite||basis.turn(),
 nummer=opt.zugNr!=null||fen.trim().split(/\s+/).length>=6,out=[];let pos=null,hist=[],letzte=null;
 const farbe=k=>k.c||(k.du?seite:k.gegner?(seite=='w'?'b':'w'):null);
 for(const S of saetze(text)){if(!pos){pos=new Chess(f0);hist=[];letzte=null}
  const sv=istVariante(S.text),stand=pos.fen(),hstand=hist.length,lstand=letzte,R={text:S.text,von:S.von,bis:S.bis,fen:stand,variante:sv,felder:[],figuren:[],pfeile:[],zuege:[]};
  const T=marken(S.text,S.von);let satz=[],echo=null,fehl=false;
  const feld=(f,k)=>{if(f&&!R.felder.some(x=>x.feld==f))R.felder.push({feld:f,at:[k.a,k.b],z:R.zuege.length})};
  const spiele=(m,k)=>{const vor=pos.fen();pos.move(m.san);const z={san:m.san,von:m.from,nach:m.to,fenVor:vor,fenNach:pos.fen(),variante:sv,at:[k.a,k.b]};
   R.zuege.push(z);hist.push(z);letzte={feld:m.to,typ:m.promotion||m.piece};return z};
  const schonDa=k=>{const s=san(k.s);if(hist.length){const l=hist[hist.length-1],m=probe(new Chess(l.fenVor),k.s);return!!m&&m.san==l.san}
   if(opt.letzter)return san(opt.letzter).replace(/[x+#]/g,'')==s.replace(/[x+#]/g,'');
   const z=zielVon(k.s),f=z&&pos.get(z),gegen=pos.turn()=='w'?'b':'w';if(!f||f.color!=gegen||f.type!=typVon(k.s))return false;
   if(k.num!=null&&nummer){const n=+pos.fen().split(' ')[5];return k.schwarz?gegen=='b'&&n==k.num+1:gegen=='w'&&n==k.num}
   return k.schwarz?gegen=='b':true};
  const zug=k=>{if(echo){const m=probe(new Chess(echo.fenVor),k.s);if(m&&m.san==echo.san){echo=null;fehl=false;return}}echo=null;
   if(k.folge&&fehl)return feld(zielVon(k.s),k);fehl=false;
   const n=+pos.fen().split(' ')[5],passt=k.num==null?!k.schwarz||pos.turn()=='b':(k.schwarz?'b':'w')==pos.turn()&&(!nummer||n==k.num);
   if(passt){const m=probe(pos,k.s);if(m)return spiele(m,k)}
   feld(zielVon(k.s),k);if(schonDa(k))R.felder.find(x=>x.feld==zielVon(k.s)).letzter=true;else fehl=true};
  // Figur mit Feld: nur, wenn sie dort steht; sonst Gattung ohne Feld und das Feld
  const figur=k=>{const f=pos.get(k.feld);if(f&&f.type==k.typ){if(!R.figuren.some(x=>x.feld==k.feld))R.figuren.push({feld:k.feld,figur:k.typ,farbe:f.color,at:[k.a,k.b],z:R.zuege.length});
    letzte={feld:k.feld,typ:k.typ};return true}feld(k.feld,{a:k.sa,b:k.b});return false};
  // Gattung ohne Feld eindeutig machen: genau eine Figur dieser Art (und Farbe), die test() erfüllt
  const eine=(typ,c,test)=>{const o=[];for(const r of pos.board())for(const f of r)if(f&&f.type==typ&&(!c||f.color==c)&&test(f.square))o.push(f.square);return o.length==1?o[0]:null};
  const besitz=i=>{const v=T[i-1];return v&&v.t=='seite'&&v.poss&&/^\s*$/.test(text.slice(v.b,T[i].a))?farbe(v):null};
  const rel=i=>{const k=T[i];let j=i+1,sub=null,sc=null;
   const nx=T[j];if(nx&&((nx.t=='fig'||nx.t=='figx')&&NOMINATIV.has(nx.vor)||nx.t=='pron'&&/^(er|sie)$/i.test(S.text.slice(nx.a-S.von,nx.b-S.von)))){sub=nx;j++}
   const ziele=[];for(;j<T.length;j++){const x=T[j];if(x.t=='feld')ziele.push(x.feld);else if(x.t=='fig'){if(ziele.length&&NOMINATIV.has(x.vor)&&x.vor!='die'&&x.vor!='das')break;ziele.push(x.feld)}
    else if(x.t=='p'&&S.text[x.a-S.von]==','||x.t=='konj'&&x.und)continue;else break}
   if(!sub)for(let h=i-1;h>=0&&!sub;h--){const x=T[h];if(['fig','figx','zug','pron'].includes(x.t)&&!AKK.has(x.vor))sub=x;else if(x.t=='rel'){if(x.sc)sub={t:'erbe',sc:x.sc};break}}
   if(!sub||!ziele.length)return;
   if(sub.t=='fig')sc=pos.get(sub.feld)?.type==sub.typ?sub.feld:null;else if(sub.t=='pron')sc=letzte&&pos.get(letzte.feld)?.type==letzte.typ?letzte.feld:null;
   else if(sub.t=='zug')sc=sub.gespielt||null;else if(sub.t=='erbe')sc=sub.sc;
   else sc=eine(sub.typ,besitz(T.indexOf(sub)),s=>beziehung(pos,s,ziele[0],k.art));
   if(!sc)return;k.sc=sc;for(const z of ziele)if(beziehung(pos,sc,z,k.art)&&!R.pfeile.some(p=>p.von==sc&&p.nach==z))R.pfeile.push({von:sc,nach:z,art:k.art,z:R.zuege.length})};
  // Umschreibung am Ende ihres Teilsatzes: genau ein regelgerechter Zug muss passen
  const teil=()=>{const C=satz;satz=[];const v=C.find(x=>x.t=='verb');if(!v||C.some(x=>x.t=='zug'))return;
   let c=null;for(const x of C)if(x.t=='seite'&&!x.poss)c=farbe(x);if(!c&&v.du)c=seite;
   // wer zieht: beim Ziehen die genannte Figur, beim Schlagen das Subjekt (vor dem Verb, „der Läufer“, „mit dem Springer“)
   const fg=x=>x.t=='fig'||x.t=='figx',wer=v.art=='zieht'?C.find(fg):C.find(x=>fg(x)&&(x.a<v.a||NOMINATIV.has(x.vor)&&x.vor!='die'&&x.vor!='das'||x.vor=='dem'||x.vor=='mit'));
   if(wer?.kaputt)return;
   const auf=C.find(x=>x.t=='feld'&&/^(auf|nach)$/.test(x.vor||''));const zur=C.some(x=>x.t=='zurueck');
   let ziel=null,zt=null;
   if(v.art=='nimmt'||v.art=='tauscht'){const pr=C.find(x=>x.t=='pron'),fz=C.find(x=>x.t=='fig'&&x!==wer)||C.find(x=>x.t=='feld'&&x.ausFig&&x.a>v.a),fx=C.find(x=>x.t=='figx'&&x!==wer);
    if(auf)ziel=auf.feld;else if(fz)ziel=fz.feld;else if(pr&&v.a<pr.a&&letzte)ziel=letzte.feld;else if(zur&&hist.length)ziel=hist[hist.length-1].nach;else if(fx)zt=fx.typ;
    if(!ziel&&!zt)return}
   else if(v.art=='zieht'){if(!auf)return;ziel=auf.feld}
   let L=pos.moves({verbose:true});if(c)L=L.filter(m=>m.color==c);
   if(wer){L=L.filter(m=>m.piece==wer.typ);if(wer.t=='fig')L=L.filter(m=>m.from==wer.feld)}
   if(v.art=='nimmt'||v.art=='tauscht')L=L.filter(m=>m.captured&&(!ziel||m.to==ziel)&&(!zt||m.captured==zt));
   if(v.art=='zieht'){L=L.filter(m=>m.to==ziel);if(zur)L=L.filter(m=>(xy(m.to)[1]-xy(m.from)[1])*(m.color=='w'?1:-1)<0)}
   if(v.art=='rochiert'){const kz=C.some(x=>x.t=='kurz'),lg=C.some(x=>x.t=='lang');L=L.filter(m=>/^O-O/.test(m.san)&&(!kz||!/O-O-O/.test(m.san))&&(!lg||/O-O-O/.test(m.san)))}
   if(L.length!=1)return;const z=spiele(L[0],{a:v.a,b:C[C.length-1].b});echo=z};
  for(let i=0;i<T.length;i++){const k=T[i];
   if(k.t=='p'||k.t=='konj'&&!k.und||k.t=='konj'&&k.und&&satz.some(x=>x.t=='verb')){teil();if(k.t=='konj'&&k.und)continue;continue}
   if(k.t=='konj')continue;
   if(k.t=='zug'){teil();const z=zug(k);if(z)k.gespielt=z.nach;continue}
   if(k.t=='fig'&&!figur(k)){k.t='figx';k.kaputt=true;satz.push(k);satz.push({t:'feld',feld:k.feld,vor:k.fp||null,ausFig:true,a:k.sa,b:k.b});continue}
   if(k.t=='feld')feld(k.feld,k);
   if(k.t=='rel'){rel(i);continue}
   satz.push(k)}
  teil();
  if(sv){pos=new Chess(stand);hist.length=hstand;letzte=lstand}
  out.push(R);if(S.absatz)pos=null}
 return out}

// ZG.2 Ablauf der Vorführung: je Satz ein Bild mit seinen Marken (Stellung zu Satzbeginn), dann je Zug ein Bild nach dem Zug.
// Bild: {satz, fen, last, zug, felder, figuren, letzt, pfeile:[[von,nach,farbe]], variante, ms}. Eine Marke erscheint ab ihrem Zug (z).
// Zeit je Satz: Lese- bzw. Sprechdauer (msZeichen je Zeichen, mindestens min), Züge mindestens msZug. last: letzter Zug der
// echten Stellung ({from,to}), sichtbar in Bildern dieser Stellung. Zeigt der Text nichts, ist der Ablauf leer.
export const ZFARBE={'hält':'#1f6fd6',deckt:'#15781b',greift:'#d62b1f',fesselt:'#8a3ffc',zielt:'#e8a800'};
export function ablauf(sch,{last=null,msZeichen=62,msZug=1200,min=1800}={}){
 if(!sch.some(R=>R.felder.length||R.figuren.length||R.pfeile.length||R.zuege.length))return[];
 const o=[],f0=sch[0]?.fen;
 sch.forEach((R,satz)=>{const n=R.zuege.length,lesen=Math.max(min,R.text.length*msZeichen);
  const marken=z=>{const fig=R.figuren.filter(x=>x.z<=z).map(x=>x.feld),fe=R.felder.filter(x=>x.z<=z);
   return{felder:fe.filter(x=>!x.letzter&&!fig.includes(x.feld)).map(x=>x.feld),figuren:fig,letzt:fe.filter(x=>x.letzter).map(x=>x.feld),
    pfeile:R.pfeile.filter(x=>x.z<=z).map(x=>[x.von,x.nach,ZFARBE[x.art]])}};
  o.push({satz,fen:R.fen,last:R.fen==f0?last:null,zug:null,...marken(0),variante:R.variante,ms:Math.max(700,lesen-n*msZug)});
  R.zuege.forEach((m,k)=>o.push({satz,fen:m.fenNach,last:{from:m.von,to:m.nach},zug:m.san,...marken(k+1),variante:R.variante||!!m.variante,ms:msZug}))});
 return o}

// ZG.3 Vorführung zu einem Coach-Text. fen: Stellung, auf die sich der Text bezieht (vom Aufrufer, sonst die des Bretts);
// brett: Stellung des Bretts beim Erscheinen des Texts, last: dessen letzter Zug ({from,to,san}) – gehört nur dazu, wenn fen die
// Stellung des Bretts ist. eingabe: {seite, fen} solange ein Zug aussteht – dann zeigt die Vorführung keine Züge dieser Seite aus
// dieser Stellung (Tipps verraten nichts), Marken und Pfeile ja. Ergebnis: {schritte, bilder} (bilder wie ablauf()).
const lage=f=>voll(f).split(' ').slice(0,4).join(' ');
export function vorfuehrung(text,{fen,brett=fen,seite,last=null,eingabe=null,msZeichen=62}={}){
 const eigen=lage(fen)==lage(brett),sch=schritte(text,fen,{seite,letzter:eigen?last?.san:undefined});
 return{schritte:sch,bilder:ablauf(eingabe?verdeckt(sch,eingabe.fen,eingabe.seite):sch,{last:eigen&&last?{from:last.from,to:last.to}:null,msZeichen})}}
// Züge der Seite am Zug aus der Stellung fen entfernen, ebenso alles, was auf ihnen aufbaut (Marken danach, folgende Sätze
// in der so entstandenen Stellung). Züge des Gegners (Drohungen) und Varianten aus anderen Stellungen bleiben.
export function verdeckt(sch,fen,seite){const ziel=lage(fen);let weg=false;
 return sch.map(R=>{if(lage(R.fen)!=ziel)return weg?{...R,felder:[],figuren:[],pfeile:[],zuege:[]}:R;weg=false;
  const j=R.zuege.findIndex(m=>lage(m.fenVor)==ziel&&m.fenVor.split(' ')[1]==seite);if(j<0)return R;weg=!R.variante;
  const bis=x=>x.z<=j;return{...R,zuege:R.zuege.slice(0,j),felder:R.felder.filter(bis),figuren:R.figuren.filter(bis),pfeile:R.pfeile.filter(bis)}})}
