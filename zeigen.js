// ZG: jede Erklärung auch auf dem Brett (PLAN.md, Abschnitt 18). Rein: ohne DOM, Speicher und Engine.
// schritte(text, fen, {seite, zugNr, letzter}) zerlegt einen Text in Sätze und liefert je Satz, was das Brett zeigt:
//  {text, von, bis, fen, variante, felder:[{feld,at,z}], figuren:[{feld,figur,farbe,at,z}], pfeile:[{von,nach,art,z,at}],
//   zuege:[{san,von,nach,fenVor,fenNach,variante,plan?,at}], verneint:[at]}  (verneint: Beziehungen, die bewusst keinen Pfeil bekommen)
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

// Variante: Konditional mit Verb am Satzanfang („Nimmt der Läufer ihn, …“), „Wenn“/„Falls“, Frage, Konjunktiv, „kann“.
// ZG.10: auch nach einem Vorspann mit Doppelpunkt ohne Komma („Noch eine Falle: Rochierst du jetzt, stürmt er …“)
export function istVariante(s){const t=s.trim();
 if(/\?\s*["“]?$/.test(t)||/^(Wenn|Falls|Angenommen)\b/.test(t)||/^Nach\s+(\d+\.+\s?|\.\.\.|…)?\S+?\?/.test(t))return true;
 if(/\b(würde|würdest|würden|wäre|wärst|wären|hätte|hättest|hätten|könnte|könntest|könnten|kann|kannst|können|dürfte)\b/i.test(t))return true;
 const m=t.match(/^(?:[^:,]*:\s+)?(\p{Lu}\p{Ll}*(?:t|st))\s+(\p{L}+)/u);
 return!!m&&t.includes(',')&&!/^(Jetzt|Erst|Zuerst|Zuletzt|Nicht|Sonst|Selbst|Fast|Mit|Damit|Somit|Oft|Gut|Statt|Anstatt|Bereit|Seit|Meist)$/.test(m[1])
  &&/^(der|die|das|den|dem|du|er|sie|es|man|Weiß|Weiss|Schwarz|dein\p{L}*|sein\p{L}*|ihr\p{L}*|ein\p{L}*)$/u.test(m[2])}

// SAN aus dem Text für chess.js: deutsche Figuren, 0-0, ohne Zeichen
const san=s=>s.replace(/[!?]+$/,'').replace(/[+#]$/,'').replace(/^0-0-0/,'O-O-O').replace(/^0-0/,'O-O').replace(/^[SLTD]/,c=>({S:'N',L:'B',T:'R',D:'Q'})[c]).replace(/=([SLTD])/,(_,c)=>'='+({S:'N',L:'B',T:'R',D:'Q'})[c]);
const typVon=s=>{const t=san(s);return/^O-O/.test(t)?'k':/^[KQRBN]/.test(t)?t[0].toLowerCase():'p'};
const zielVon=s=>{const m=san(s).match(/([a-h][1-8])(=[QRBN])?$/);return m?m[1]:null};
const rochZiel=(s,c)=>/^O-O/.test(san(s))?(/O-O-O/.test(san(s))?'c':'g')+(c=='w'?'1':'8'):null;
function probe(c,s){try{const k=new Chess(c.fen());return k.move(san(s))}catch{return null}}

export function marken(text,o){const t=[];let w=null;
 for(const m of text.matchAll(RX)){const g=m.groups,a=m.index+o,b=a+m[0].length;
  if(g.nz)t.push({t:'zug',s:g.nz,num:+g.num,schwarz:!!g.nd,a,b,vor:w});
  else if(g.dz)t.push({t:'zug',s:g.dz,num:null,schwarz:true,a,b,vor:w});
  else if(g.z)t.push({t:'zug',s:g.z,nackt:/^[a-h][1-8]$/.test(g.z),a,b,vor:w});
  else if(g.fn)t.push({t:'fig',typ:FIG[g.fn.toLowerCase()],feld:g.fs,fp:g.fp,a,b,vor:w,sa:b-2});
  else if(g.fx)t.push({t:'figx',typ:FIG[g.fx.toLowerCase()],a,b,vor:w});
  else if(g.p)t.push({t:'p',a,b});
  else{const x=g.w,l=x.toLowerCase(),r=REL.find(([e])=>e.test(l)),v=VERB.find(([e])=>e.test(l));
   if(r)t.push({t:'rel',art:r[1],a,b});else if(v)t.push({t:'verb',art:v[1],du:/st$/.test(l),a,b});
   else if(KONJ.has(l))t.push({t:'konj',und:l=='und'||l=='sowie',a,b});else if(l=='zurück')t.push({t:'zurueck',a,b});
   else if(l=='kurz'||l=='kurze')t.push({t:'kurz',a,b});else if(l=='lang'||l=='lange')t.push({t:'lang',a,b});
   else if(PRON.has(l))t.push({t:'pron',a,b});else if(/^(nicht|kein\p{L}*|weder|nie|niemals)$/u.test(l))t.push({t:'neg',a,b});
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
 // Liste: Zug nach einem Zug, dazwischen nur Komma, „und“, „dann“ (Plan einer Seite: „Sbd2, Sf1 und Sg3“, „...h6, ...g5“)
 for(let i=1;i<t.length;i++){if(t[i].t!='zug'||t[i].folge)continue;let j=i-1;while(j>=0&&t[j].t!='zug')j--;
  if(j>=0&&LISTE.test(text.slice(t[j].b-o,t[i].a-o))){t[i].liste=true;t[i].vorZug=t[j]}}
 return t}
const LISTE=/^(?:[\s,]|und\b|sowie\b|dann\b|danach\b|später\b|irgendwann\b|bereitet\b)+$/u;
const DROHT=/(?<!\p{L})(droht|drohen|drohte|Drohung|nichts tust|folgt|folgen|kommt|will|wollen|plant)(?!\p{L})/u;
// Figur in Kurzform („den Lc4“, „greift Le3 und Sd4 an“): Artikel oder Besitzwort davor oder Ziel einer Beziehung
const ARTIKEL=/^(der|die|das|den|dem|des|ein|eine|einen|einem|dein\p{L}*|sein\p{L}*|ihr\p{L}*|zwischen|gegen)$/u;
// bestimmte Figur ohne Feld: Artikel oder Besitzwort, dazu höchstens weiße/schwarze und die Linie eines Bauern („der a-Bauer“)
const WEG=/(?<!\p{L})(weg|fehlt|gegeben|geopfert|opferst|opfert|verloren|verlierst|verliert|gewonnen|gewinnst|gewinnt|kostet|geschlagen|getauscht|abgetauscht)(?!\p{L})/u;
const DET=/(?<![\p{L}])(der|die|das|den|dem|des|dein\p{L}*|sein\p{L}*|ihr\p{L}*)\s+(?:(weiß\p{L}*|schwarz\p{L}*)\s+)?(?:([a-h])-)?$/iu;
// Tipp mit gesuchtem Zug (opt.ziel): Wendungen, in denen die genannte Figur die ziehende ist (Text vor dem Namen im Satz).
// Nominativ und bloßer Name nur im ersten Teilsatz ohne Verneinung („Nicht mit der Dame, sonst nimmt der Läufer sie.“ meint den
// gegnerischen Läufer); dein… in jedem Teilsatz; „mit dem …“ ist das Werkzeug; Akkusativ nur nach Verben, die die eigene Figur
// bewegen (Bring, Entwickle, Zieh …), nie nach Greif, Jag, Frag, Tausch: dort ist es die gegnerische.
const ZADJ=String.raw`(?:(?:ander|eigen|weiß|schwarz|klein|letzt|zweit)\p{L}*\s+)*(?:[a-h]-)?$`;
const ZIEHT=[String.raw`^(?:(?:erst|zuerst|jetzt|wieder|noch)\s+)?(?:darf\s+)?(?<n>der|die)\s+`,String.raw`^(?:(?:erst|zuerst|jetzt|noch|kleiner)\s+)?(?:[a-h]-)?$`,
 String.raw`(?<![\p{L}])(?<n>dein\p{L}*)\s+`,String.raw`(?<![\p{L}])mit\s+(?<n>dem|der|deinem|deiner)\s+`,
 String.raw`^(?:(?:erst|jetzt|nun)\s+)?(?:bring|zieh|entwickl|stell|setz|hol|opfer|führ)e?\s+(?:(?:erst|jetzt|noch)\s+)?(?<n>den|die|das|deinen|deine|dein)\s+`]
 .map((s,i)=>new RegExp(i==1?s:s+ZADJ,'iu'));
const NEGVOR=/(?<![\p{L}])(nicht|kein\p{L}*)\s+(?:mit\s+)?\p{L}+\s+(?:\p{L}+\s+)?(?:[a-h]-)?$/iu;
// ZG.10 Figur ohne Farbe im Text: das letzte Verb vor ihr im Teilsatz, wenn der Lernende handelt – Befehl am Satzanfang (nicht
// „Holt Schwarz“, „Schlägt er“), du-Form auf -st, „Welcher Zug nimmt …“ – und zwischen Verb und Figur nur Füllwörter stehen
// (LUECKE; nicht „Du nimmst und gibst den Bauern nicht zurück“). EIGEN bewegt die eigene Figur, GEGEN trifft die gegnerische,
// NIMMT schlägt sie: dann nur eine, die man schlagen kann (nicht der eben geschlagene Läufer in „Du nimmst den Läufer.“).
// „hol“ nur mit „dir“ oder „zurück“ („Hol dir den Bauern.“); „Hol die Dame aus der Ecke“ bleibt offen. Nur Verbformen, keine
// Hauptwörter („Stellung“, „Sicherheit“). „mit dem …“ ist das Werkzeug (eigen), „gegen die …“ das Ziel (gegnerisch).
const VEND=String.raw`(?:e|e?st|e?t|en|n)?(?![\p{L}])`;
const WIRKT=new RegExp(String.raw`(?<![\p{L}])(?:(?<e>(?:bring|zieh|stell|setz|führ|sicher|aktivier|verbind|schaff|rett|behalt)${VEND}|entwick(?:le|elst|elt|eln)|behält|behältst)|`+
 String.raw`(?<g>(?:greif|jag|frag|befrag|vertreib|verjag|fessel)${VEND}|fessle|triff|triffst|trifft|treffen)|(?<n>nimm|nimmst|nimmt|nehmen|schlag|schlage|schlägst|schlägt|schlagen)|(?<h>hol${VEND}))(?![\p{L}])`,'giu');
// Tausch nur im Tipp (geschlagen()): „Tausche den Springer.“ meint die Figur, die der gesuchte Zug schlägt; ohne ihn ist offen, ob
// die eigene oder die gegnerische gemeint ist („Tausche den schlechten Läufer.“)
const TAUSCHT=new RegExp(String.raw`(?<![\p{L}])(?<t>tausch${VEND})(?![\p{L}])`,'giu');
const DU=/(?<![\p{L}])du(?![\p{L}])/iu,ER=/(?<![\p{L}])(?:er|sie|Weiß|Schwarz)(?![\p{L}])/iu,ZUGFRAGE=/^\s*Welche[rs]?\s+(?:\p{L}*zug|Schach)(?![\p{L}])/iu,
 BEFEHL=/^\s*(?:(?:erst|zuerst|jetzt|nun|dann|noch|also|lieber)\s+)?$/iu,
 LUECKE=/^\s*(?:(?:du|dir|jetzt|erst|zuerst|noch|wieder|erneut|zugleich|gleich|gleichzeitig|dann|nun|auch|sofort|zügig|einfach|also|lieber|danach|dabei|ruhig|endlich|nur)\s+)*$/iu;
const handelt=(v,cl,satz)=>{const w=v[0],vor=cl.slice(0,v.index);
 return BEFEHL.test(vor)&&!/st$/i.test(w)&&(!/t$/i.test(w)||/^(rett|behalt)$/i.test(w))||DU.test(cl)&&/st$/i.test(w)||ZUGFRAGE.test(satz)&&/[^s]t$/i.test(w)};
// Beziehung nach einer Figur im Nominativ: „Der Läufer ist angegriffen.“ (vom Gegner angegriffen), „Der Läufer gibt Schach.“
const ANGEGR=/^\s*(?:(?:ist|wird|steht|bleibt)\s+(?:(?!nicht|kein)\p{L}+\s+){0,2}(?:angegriffen|bedroht)|hängt)(?![\p{L}])/iu,SCHACH=/^\s*gibt\s+(?:\p{L}+\s+)?Schach(?![\p{L}])/iu;
// ZG.10 Angriff durch den eigenen Zug, nach der Figur: „Der Springer wird vertrieben.“, „Die Dame muss wieder ziehen.“, „stellst den Läufer zur Rede“
const NACHJAGT=/^\s*(?:(?:ist|wird|muss)\s+(?:\p{L}+\s+){0,2}(?:vertrieben|verjagt|gejagt|angegriffen|ziehen|weichen)|(?:\p{L}+\s+){0,2}zur\s+Rede)(?![\p{L}])/iu;
const ALTERN=/(?<![\p{L}])gegen(?![\p{L}])[^]*?(?<![\p{L}])gegen(?![\p{L}])/iu;
// ZG.10 verworfener Zug („Sg5 war nicht gut.“, „Statt Lc5 …“, nicht „Statt zu nehmen …“, „...d5 geht vorerst nicht.“): der Satz ist eine
// Variante, der nächste beginnt wieder in der Stellung davor. „geht nicht“ nur, wenn der Satz mit dem Zug beginnt (nicht „Nach 5.d4 geht …“)
const VZ=String.raw`(?:\d+\.+\s?|\.\.\.\s?|…\s?)?(?:[KDTLS][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|[a-h][1-8]|0-0(?:-0)?)(?![\p{L}\d])`;
const VERWORFEN=new RegExp(String.raw`^\s*(?:Statt|Anstatt)\s+${VZ}|(?<![\p{L}])war\s+(?:nicht\s+gut|schlecht|ein\s+Fehler|falsch)(?![\p{L}])|^\s*${VZ}[!?]*\s+geht\s+(?:(?:vorerst|noch|jetzt|hier|so|leider)\s+)*nicht(?![\p{L}])`,'iu');
// ZG.10 Ziele anderer Lektionen („In anderen Lektionen ist hier Sg5 oder d4 das Ziel.“): „hier“ ist die Stellung der Karte, die
// Züge sind Wahlen, keine Folge – nur ihr Zielfeld, auch wenn der Satz zuvor (Titel „Ziel: Zweispringer mit 4.d3“) einen Zug nennt
const WAHL=/^\s*In\s+anderen\s+Lektionen(?![\p{L}])/iu;
const ZWEIT=/[,;:]|(?<![\p{L}])(sonst|dann|wenn|falls|weil|denn|damit|bevor|nachdem|nicht|kein\p{L}*)(?![\p{L}])/iu;

export function schritte(text,fen,opt={}){const f0=voll(fen,opt.zugNr),basis=new Chess(f0),seite=opt.seite||basis.turn(),
 nummer=opt.zugNr!=null||fen.trim().split(/\s+/).length>=6,out=[];let pos=null,hist=[],letzte=null,gp=null;
 // „Er“ ohne Bezug im Text: die Figur des letzten Zugs auf dem Brett (opt.letzter)
 const zm=opt.ziel?probe(basis,opt.ziel):null;
 const l0=(()=>{if(!opt.letzter)return null;const z=rochZiel(opt.letzter,basis.turn()=='w'?'b':'w')||zielVon(opt.letzter),f=z&&basis.get(z);return f&&f.color!=basis.turn()?{feld:z,typ:f.type}:null})();
 const farbe=k=>k.c||(k.du?seite:k.gegner?(seite=='w'?'b':'w'):null);
 for(const S of saetze(text)){if(!pos){pos=new Chess(f0);hist=[];letzte=l0;gp=null}
  // nach einem gedachten Satz (unten): nennt dieser Satz eine Figur auf einem Feld, auf dem sie nur in der gedachten Stellung steht
  // („Gegen ...Sc6: die häufigste Antwort. Der Springer c6 steht …“), spricht er von dieser Stellung weiter
  const T=marken(S.text,S.von);if(gp){if(T.some(k=>k.t=='fig'&&gp.pos.get(k.feld)?.type==k.typ&&pos.get(k.feld)?.type!=k.typ)){pos=gp.pos;hist=gp.hist;letzte=gp.letzte}gp=null}
  const wahl=WAHL.test(S.text);if(wahl){pos=new Chess(f0);hist=[];letzte=l0;gp=null}
  const sv=istVariante(S.text)||VERWORFEN.test(S.text),stand=pos.fen(),hstand=hist.length,lstand=letzte,R={text:S.text,von:S.von,bis:S.bis,fen:stand,variante:sv,felder:[],figuren:[],pfeile:[],zuege:[],verneint:[]};
  let satz=[],echo=null,fehl=false,gedacht=false;
  for(let i=0,kette=false;i<T.length;i++){const k=T[i],g=k.t=='zug'&&/^[KDTLS][a-h][1-8]$/.exec(k.s);
   if(g&&(ARTIKEL.test(k.vor||'')||kette)&&pos.get(k.s.slice(1))?.type==typVon(k.s)&&!probe(pos,k.s)){Object.assign(k,{t:'fig',typ:typVon(k.s),feld:k.s.slice(1),sa:k.a+1,kurz:true});kette=true;continue}
   kette=k.t=='rel'||kette&&(k.t=='fig'||k.t=='konj'&&k.und||k.t=='p'&&S.text[k.a-S.von]==',')}
  const feld=(f,k)=>{if(f&&!R.felder.some(x=>x.feld==f))R.felder.push({feld:f,at:[k.a,k.b],z:R.zuege.length})};
  const spiele=(m,k,plan)=>{const vor=pos.fen();pos.move(m.san);const z={san:m.san,von:m.from,nach:m.to,fenVor:vor,fenNach:pos.fen(),variante:sv||!!plan,at:[k.a,k.b],...(plan?{plan:true}:{})};
   R.zuege.push(z);hist.push(z);letzte={feld:m.to,typ:m.promotion||m.piece};return z};
  const schonDa=k=>{const s=san(k.s);if(hist.length){const l=hist[hist.length-1],m=probe(new Chess(l.fenVor),k.s);return!!m&&m.san==l.san}
   if(opt.letzter)return san(opt.letzter).replace(/[x+#]/g,'')==s.replace(/[x+#]/g,'');
   const z=zielVon(k.s),f=z&&pos.get(z),gegen=pos.turn()=='w'?'b':'w';if(!f||f.color!=gegen||f.type!=typVon(k.s))return false;
   if(k.num!=null&&nummer){const n=+pos.fen().split(' ')[5];return k.schwarz?gegen=='b'&&n==k.num+1:gegen=='w'&&n==k.num}
   return k.schwarz?gegen=='b':true};
  const zug=k=>{if(wahl)return feld(zielVon(k.s)||rochZiel(k.s,pos.turn()),k);if(echo){const m=probe(new Chess(echo.fenVor),k.s);if(m&&m.san==echo.san){echo=null;fehl=false;return}}echo=null;
   if(k.folge&&fehl)return feld(zielVon(k.s),k);fehl=false;
   const n=+pos.fen().split(' ')[5],passt=k.num==null?!k.schwarz||pos.turn()=='b':(k.schwarz?'b':'w')==pos.turn()&&(!nummer||n==k.num);
   // Aufzählung von Eröffnungen („Gegen 1.e4 spielst du Caro-Kann, gegen 1.d4 Slawisch, gegen alles andere ...d5 und ...c6“):
   // jeder Zug mit Nummer nach „gegen“ ist eine Wahl, kein Zug der Folge – nur das Feld, sonst stünde 1.e4 d5 c6 am Brett
   if(passt&&!(k.vor=='gegen'&&k.num!=null&&ALTERN.test(S.text))){const m=probe(pos,k.s);
    // „Se5 greift c6 an“, der Springer steht schon auf e5: kein Zurückschlag Sxe5 des Gegners erfinden (im Text fehlt das x)
    if(m&&!(m.captured&&!/x/.test(k.s)&&schonDa(k)))return spiele(m,k)}
   // Zug der Seite, die nicht am Zug ist, ohne Nummer: die andere Seite setzt aus (Kennzeichen Variante) –
   // im Plan einer Seite (Listenzug derselben Seite wie der eben gespielte: „Sbd2, Sf1 und Sg3“, „Sd8 bereitet Dxa2 vor“)
   // oder als Drohung und Plan des Gegners („Jetzt droht ...a6“, „Gegen ...Db6“, „Dann folgen Dd2 und 0-0-0“)
   const c=pos.turn()=='w'?'b':'w',plan=k.liste&&k.vorZug?.gespielt&&R.zuege.length&&R.zuege[R.zuege.length-1].fenVor.split(' ')[1]==c;
   if(k.num==null&&!pos.inCheck()&&(!k.schwarz||c=='b')&&(plan||!R.zuege.length&&k.vor!='oder'&&(k.vor=='gegen'||DROHT.test(S.text.slice(0,k.a-S.von))))){
    const t=pos.fen().split(' ');t[1]=c;t[3]='-';const p=new Chess(t.join(' ')),m=probe(p,k.s);if(m){pos=p;if(!plan)gedacht=true;return spiele(m,k,true)}}
   // Rochade ohne Feld im Text: Zielfeld des Königs der Seite, die zuletzt gezogen hat
   // steht der Zug schon auf dem Brett, ist seine Figur Bezug für „er“ und Subjekt einer Beziehung („Mit ...c5 greift Schwarz d4 an“)
   const da=schonDa(k),zf=zielVon(k.s)||(da?rochZiel(k.s,pos.turn()=='w'?'b':'w'):null);
   feld(zf,k);if(da&&zf){R.felder.find(x=>x.feld==zf).letzter=true;const f=pos.get(zf);if(f){letzte={feld:zf,typ:f.type};k.gespielt=zf}}else fehl=true};
  // Figur mit Feld: nur, wenn sie dort steht; sonst Gattung ohne Feld und das Feld
  const figur=k=>{const f=pos.get(k.feld);if(f&&f.type==k.typ){if(!R.figuren.some(x=>x.feld==k.feld))R.figuren.push({feld:k.feld,figur:k.typ,farbe:f.color,at:[k.a,k.b],z:R.zuege.length});
    letzte={feld:k.feld,typ:k.typ};return true}feld(k.feld,{a:k.sa,b:k.b});return false};
  // Gattung ohne Feld eindeutig machen: genau eine Figur dieser Art (und Farbe), die test() erfüllt
  const eine=(typ,c,test)=>{const o=[];for(const r of pos.board())for(const f of r)if(f&&f.type==typ&&(!c||f.color==c)&&test(f.square))o.push(f.square);return o.length==1?o[0]:null};
  // Farbe aus dem Text (dein → seite; sein/ihr → Gegner, außer Weiß oder Schwarz steht davor; weiße/schwarze), sonst beim
  // Nominativ die Figur des letzten Zugs, wenn sie von dieser Art ist und der Zug der eigene war (im Tipp ist er der des Gegners); ein Satz nur aus der Figur („Der Turm.“) meint die eigene.
  // Ohne Farbe im Text nur über Verb oder Beziehung (unten), nie die einzige ihrer Art: die einzige Dame ist nach „Schwarz gewinnt die Dame.“
  // die falsche. Nichts bei Mehrzahl und wenn der Satz sagt, dass die Figur weg ist (WEG): sonst träfe es die zweite ihrer Art.
  const bestimmt=k=>{const vt=S.text.slice(0,k.a-S.von),m=DET.exec(vt);if(!m)return null;const a=m[1].toLowerCase(),nm=S.text.slice(k.a-S.von,k.b-S.von),li=m[3];
   if(/^(Damen|Türme|Türmen|Springern|Läufern)$/.test(nm)||k.typ!='q'&&/^(die|deine|seine|ihre)$/.test(a)||nm=='Bauern'&&a=='der')return null;
   const nom=a=='der'&&k.typ!='q'||a=='die'&&k.typ=='q',an=s=>!li||s[0]==li;let c=null;
   if(m[2])c=/^w/i.test(m[2])?'w':'b';else if(/^dein/.test(a))c=seite;
   else if(/^(sein|ihr)/.test(a)){if(T.some(x=>x.t=='seite'&&x.c&&x.a<k.a))return null;c=seite=='w'?'b':'w'}
   else if(nom&&!li&&l0&&l0.typ==k.typ&&pos.get(l0.feld)?.type==k.typ&&pos.get(l0.feld).color==seite)return l0.feld;
   else if(nom&&!vt.slice(0,m.index).trim()&&/^\s*[.!]?\s*$/.test(S.text.slice(k.b-S.von)))c=seite;
   if(WEG.test(S.text))return null;
   // ZG.10 Angriff durch den Zug: im Tipp der gesuchte Zug (opt.ziel), nach dem eigenen Zug dieser (opt.letzter) – „Greif den Läufer an.“, „Fessle den Springer.“,
   // „Du vertreibst den Springer.“, „Die Dame muss ziehen.“ meinen die gegnerische Figur dieser Art, die er angreift, wenn es genau eine ist.
   // Nur in der Stellung, in der der Satz beginnt, und nicht als Werkzeug („mit dem Läufer“).
   {const tl=vt.slice(0,m.index),cl=tl.slice(tl.search(/[^,;:]*$/)),v=[...cl.matchAll(WIRKT)].at(-1),nach=S.text.slice(k.b-S.von);
    const zr=lage(stand)!=lage(f0)?null:zm?(()=>{const p=new Chess(f0);p.move(zm.san);return{p,von:zm.to,f:zm.color}})():l0&&basis.turn()!=seite?{p:pos,von:l0.feld,f:seite}:null;
    if(zr&&!/(?<![\p{L}])mit\s*$/iu.test(cl)&&(v?.groups.g&&LUECKE.test(cl.slice(v.index+v[0].length))||NACHJAGT.test(nach))){
     const o=zr.p.board().flat().filter(f=>f&&f.type==k.typ&&f.color!=zr.f&&(!c||f.color==c)&&an(f.square)&&zr.p.attackers(f.square,zr.f).includes(zr.von));
     if(o.length==1)return o[0].square}}
   // ZG.10 vierter Teil: Beziehung im Satz statt Farbe. Im Nominativ das, was der Satz über die Figur sagt (angegriffen, gibt Schach);
   // sonst das Verb, mit dem der Lernende auf sie wirkt. Unter zwei gleichen entscheidet nur eine Beziehung, die am Brett stimmt.
   const geg=x=>x=='w'?'b':'w',nach=S.text.slice(k.b-S.von);let rb=null,muss=false;
   // „Du nimmst den Läufer.“ direkt nach dem eigenen Schlagzug beschreibt ihn: die geschlagene Figur ist weg, keine andere markieren
   const eben=/x/.test(opt.letzter||'')&&basis.turn()!=seite&&!hstand;
   const kann=(s,z)=>{const t=pos.fen().split(' ');t[1]=pos.get(s).color;t[3]='-';try{return new Chess(t.join(' ')).moves({square:s,verbose:true}).some(m=>m.to==z)}catch{return false}};
   if(nom&&ANGEGR.test(nach))rb=s=>pos.attackers(s,geg(pos.get(s).color)).length>0;
   else if(nom&&SCHACH.test(nach)&&pos.inCheck()){const ks=eine('k',pos.turn(),()=>true);c=geg(pos.turn());rb=s=>pos.attackers(ks,c).includes(s)}
   else if(!c&&(!nom||k.typ=='q')){const tl=vt.slice(0,m.index),cl=tl.slice(tl.search(/[^,;:]*$/)),v=[...cl.matchAll(WIRKT)].at(-1),hv=v&&handelt(v,cl,S.text);
    if(/(?<![\p{L}])mit\s*$/iu.test(cl)){if(/^\s*wohin\s+mit\s*$/iu.test(cl)||hv||DU.test(cl)&&!ER.test(cl))c=seite}
    else if(/(?<![\p{L}])gegen\s*$/iu.test(cl)){if((hv||DU.test(cl)&&!ER.test(cl))&&!/tausch|gibst|opfer/iu.test(cl))c=geg(seite)}
    else if(hv&&LUECKE.test(cl.slice(v.index+v[0].length))&&(!v.groups.h||/(?<![\p{L}])(?:dir|zurück)(?![\p{L}])/iu.test(S.text))){
     const g=v.groups;c=g.e?seite:geg(seite);if(g.n||g.h){if(eben)return null;muss=true;rb=s=>pos.attackers(s,seite).length>0}
     // Ziel im Satz („zieh den Springer nach b8 zurück“): nur eine Figur, die dort steht oder hinkann – sonst meint der Satz eine andere Stellung
     const zf=g.e&&/^[^,;:.!?]*?(?<![\p{L}])nach\s+([a-h][1-8])(?![\p{L}\d])/u.exec(nach)?.[1];if(zf){muss=true;rb=s=>s==zf||kann(s,zf)}}}
   if(!c&&!rb)return null;
   return rb&&eine(k.typ,c,s=>an(s)&&rb(s))||(c&&!muss?eine(k.typ,c,an):null)};
  // ZG.10 Tipp: der gesuchte Zug (opt.ziel, aus f0 regelgerecht) entscheidet zwischen gleichen Figuren, wenn der Satz die ziehende
  // nennt (ZIEHT) – Art und Linie müssen passen, Rochade zählt als König; nur in einem Satz, der in der Stellung des Tipps beginnt.
  // Auch wenn der Satz den Zug selbst umschreibt („Der Bauer schlägt den Springer.“): verdeckt() nimmt den Zug, die Marke (z 0) bleibt.
  const gesucht=k=>{if(!zm||k.typ!=zm.piece||lage(stand)!=lage(f0))return null;const vt=S.text.slice(0,k.a-S.von),nm=S.text.slice(k.a-S.von,k.b-S.von),li=/([a-h])-$/.exec(vt);
   if(li&&li[1]!=zm.from[0]||/^(Damen|Türme|Türmen)$/.test(nm)||NEGVOR.test(vt))return null;
   const fa=/(?<![\p{L}])(weiß|schwarz)\p{L}*\s+(?:[a-h]-)?$/iu.exec(vt);if(fa&&(/^w/i.test(fa[1])?'w':'b')!=seite)return null;
   const i=ZIEHT.findIndex(r=>r.test(vt));if(i<0||i<2&&ZWEIT.test(vt))return null;
   // Geschlecht des Begleitworts: die Dame ist die einzige weibliche Figur („mit der Dame“, „deine Dame“, aber „der Turm“)
   const w=ZIEHT[i].exec(vt).groups?.n?.toLowerCase();if(w&&(k.typ=='q')!=(/^(die|deine|deiner)$/.test(w)||w=='der'&&i==3)||w=='das')return null;
   return basis.get(zm.from)?.type==k.typ?zm.from:null};
  // ZG.10 Tipp mit Schlagen („Nimm den Läufer.“, „Schlag den Bauern.“, „Hol dir den Bauern.“, „Tausche den Springer.“): die Figur, die der gesuchte Zug schlägt –
  // nur als Befehl oder du-Form (handelt), Art, Farbe und Linie passend, nicht in Mehrzahl oder wenn sie weg ist. Wie gesucht() auch,
  // wenn der Satz den Zug umschreibt (exf6 als einziger Zug, der einen Springer schlägt): verdeckt() nimmt den Zug, die Marke bleibt.
  const geschlagen=k=>{if(!zm?.captured||zm.captured!=k.typ||lage(stand)!=lage(f0)||WEG.test(S.text))return null;
   const vt=S.text.slice(0,k.a-S.von),m=DET.exec(vt);if(!m)return null;const a=m[1].toLowerCase(),nm=S.text.slice(k.a-S.von,k.b-S.von);
   if(/^(Damen|Türme|Türmen|Springern|Läufern)$/.test(nm)||k.typ!='q'&&/^(die|deine|seine|ihre)$/.test(a)||nm=='Bauern'&&a=='der'||/^dein/.test(a))return null;
   if(m[2]&&(/^w/i.test(m[2])?'w':'b')==zm.color||/^(sein|ihr)/.test(a)&&T.some(x=>x.t=='seite'&&x.c&&x.a<k.a))return null;
   const tl=vt.slice(0,m.index),cl=tl.slice(tl.search(/[^,;:]*$/)),v=[...cl.matchAll(WIRKT),...cl.matchAll(TAUSCHT)].sort((x,y)=>x.index-y.index).at(-1);
   if(!v||!(v.groups.n||v.groups.t||v.groups.h&&/(?<![\p{L}])(?:dir|zurück)(?![\p{L}])/iu.test(S.text))||!handelt(v,cl,S.text)||!LUECKE.test(cl.slice(v.index+v[0].length)))return null;
   const s=zm.flags.includes('e')?zm.to[0]+zm.from[1]:zm.to;return!m[3]||s[0]==m[3]?s:null};
  const besitz=i=>{const v=T[i-1];return v&&v.t=='seite'&&v.poss&&/^\s*$/.test(text.slice(v.b,T[i].a))?farbe(v):null};
  const rel=i=>{const k=T[i];let j=i+1,sub=null,sc=null;
   // verneinte Beziehung („deckt e5 nicht mehr“, „kein Läufer deckt“): kein Pfeil, im Teilsatz bis zum nächsten Satzzeichen
   let l=i,r=i;while(l>0&&T[l-1].t!='p')l--;while(r<T.length-1&&T[r+1].t!='p')r++;if(T.slice(l,r+1).some(x=>x.t=='neg')){R.verneint.push([k.a,k.b]);return}
   // Subjekt direkt vor dem Verb („Er greift die Dame an“) geht vor einem Subjekt dahinter („Greift der Läufer f7 an“)
   const nom=x=>x&&((x.t=='fig'||x.t=='figx')&&NOMINATIV.has(x.vor)||x.t=='pron'&&/^(er|sie)$/i.test(S.text.slice(x.a-S.von,x.b-S.von)));
   const nx=T[j];if(!nom(T[i-1])&&nom(nx)){sub=nx;j++}
   const ziele=[],arten=[];for(;j<T.length;j++){const x=T[j];if(x.t=='feld')ziele.push(x.feld);
    // Ziel als Gattung („greift die Dame an“): nur, wenn genau eine solche Figur die Beziehung erfüllt; „mit der Dame“ ist kein Ziel
    // Figur vor einer weiteren Beziehung ist deren Subjekt („und seine Dame deckt d4“); ein Besitzwort nach „und“ oder Komma
    // reiht ein weiteres Ziel an („greift deinen Bauern auf a7 und deine Dame auf d8 an“)
    else if((x.t=='figx'||x.t=='fig')&&T[j+1]?.t=='rel')break;
    else if(x.t=='figx'&&!x.kaputt){if(/^(mit|der|dem)$/.test(x.vor||''))break;arten.push(x.typ)}
    else if(x.t=='fig'){const vk=T.slice(i+1,j).filter(y=>y.t!='seite').at(-1),reiht=/^(dein|sein|ihr)/.test(x.vor||'')&&vk&&(vk.t=='konj'||vk.t=='p');
     if(ziele.length&&NOMINATIV.has(x.vor)&&x.vor!='die'&&x.vor!='das'&&!reiht)break;ziele.push(x.feld)}
    else if(x.t=='p'&&S.text[x.a-S.von]==','||x.t=='konj'&&x.und||x.t=='seite')continue;else break}
   if(!sub)for(let h=i-1;h>=0&&!sub;h--){const x=T[h];if(['fig','figx','zug','pron'].includes(x.t)&&!AKK.has(x.vor))sub=x;else if(x.t=='rel'){if(x.sc)sub={t:'erbe',sc:x.sc};break}}
   // Satz beginnt mit der Beziehung („Deckt e5.“, keine Frage): Subjekt ist die zuletzt genannte oder gezogene Figur
   if(!sub&&!T.slice(0,i).some(x=>!['konj','p','neg'].includes(x.t))&&!/\?\s*$/.test(S.text))sub={t:'pron'};
   if(!sub||!ziele.length&&!arten.length)return;
   if(sub.t=='fig')sc=pos.get(sub.feld)?.type==sub.typ?sub.feld:null;else if(sub.t=='pron')sc=letzte&&pos.get(letzte.feld)?.type==letzte.typ?letzte.feld:null;
   else if(sub.t=='zug')sc=sub.gespielt||null;else if(sub.t=='erbe')sc=sub.sc;
   else sc=ziele.length?eine(sub.typ,besitz(T.indexOf(sub)),s=>beziehung(pos,s,ziele[0],k.art)):null;
   if(!sc)return;k.sc=sc;for(const a of arten){const z=eine(a,null,s=>s!=sc&&beziehung(pos,sc,s,k.art));if(z)ziele.push(z)}
   for(const z of ziele)if(beziehung(pos,sc,z,k.art)&&!R.pfeile.some(p=>p.von==sc&&p.nach==z))R.pfeile.push({von:sc,nach:z,art:k.art,z:R.zuege.length,at:[k.a,k.b]})};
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
   // „Txf7 schlägt den Springer auf f7.“: die Umschreibung beschreibt den eben genannten Zug desselben Teilsatzes (gleiches Ziel,
   // kein anderes Subjekt, keine andere Seite, kein „zurück“), sonst spielte sie den Zurückschlag Lxf7 dazu
   if(!zur&&!wer&&ziel&&C.some(x=>x.t=='gz'&&x.nach==ziel&&(!c||c==x.farbe)))return;
   if(L.length!=1)return;const z=spiele(L[0],{a:v.a,b:C[C.length-1].b});echo=z};
  for(let i=0;i<T.length;i++){const k=T[i];
   if(k.t=='p'||k.t=='konj'&&!k.und||k.t=='konj'&&k.und&&satz.some(x=>x.t=='verb')){teil();if(k.t=='konj'&&k.und)continue;continue}
   if(k.t=='konj')continue;
   if(k.t=='zug'){teil();const z=zug(k);if(z)k.gespielt=z.nach;const n=z?.nach||zielVon(k.s);if(n)satz.push({t:'gz',nach:n,farbe:z?.fenVor?.split(' ')[1]||null,a:k.a,b:k.b});continue}
   if(k.t=='fig'&&!figur(k)){k.t='figx';k.kaputt=true;satz.push(k);satz.push({t:'feld',feld:k.feld,vor:k.fp||null,ausFig:true,a:k.sa,b:k.b});continue}
   if(k.t=='feld')feld(k.feld,k);
   if(k.t=='rel'){rel(i);continue}
   satz.push(k)}
  teil();
  // ZG.10 bestimmte Figur ohne Feld („Der Turm.“, „Sein König“, „der a-Bauer“): eine Marke nur, wenn genau eine Figur passt
  for(const k of T){if(k.t!='figx'||k.kaputt)continue;const g=gesucht(k),x=g?null:geschlagen(k),f=g||x||(R.zuege.length?null:bestimmt(k));
   if(f&&!R.figuren.some(x=>x.feld==f)&&!R.pfeile.some(p=>p.von==f||p.nach==f))R.figuren.push({feld:f,figur:k.typ,farbe:g?zm.color:x?(zm.color=='w'?'b':'w'):pos.get(f).color,at:[k.a,k.b],z:0})}
  // Drohung oder Plan des Gegners mit ausgesetztem Zug („Gegen ...Db6“, „Jetzt droht ...a6“) ist gedacht: der nächste Satz
  // („Wer deckt b2?“, „Wie wehrst du mit Tempo ab?“) spricht wieder von der Stellung davor
  if(gedacht&&!sv)gp={pos,hist:[...hist],letzte};
  if(sv||gedacht){pos=new Chess(stand);hist.length=hstand;letzte=lstand}
  out.push(R);if(S.absatz)pos=null}
 return out}

// ZG.2 Ablauf der Vorführung: je Satz ein Bild mit seinen Marken (Stellung zu Satzbeginn), dann je Zug ein Bild nach dem Zug.
// Bild: {satz, fen, last, zug, felder, figuren, letzt, pfeile:[[von,nach,farbe]], variante, ms}. Eine Marke erscheint ab ihrem Zug (z).
// Kennzeichen Variante am Brett nur, wenn der Satz Züge spielt: ohne Zug zeigt das Bild die echte Stellung (etwa eine Frage, ZG.10).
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
  o.push({satz,fen:R.fen,last:R.fen==f0?last:null,zug:null,...marken(0),variante:R.variante&&n>0,ms:Math.max(700,lesen-n*msZug)});
  R.zuege.forEach((m,k)=>o.push({satz,fen:m.fenNach,last:{from:m.von,to:m.nach},zug:m.san,...marken(k+1),variante:R.variante||!!m.variante,ms:msZug}))});
 return o}

// ZG.3 Vorführung zu einem Coach-Text. fen: Stellung, auf die sich der Text bezieht (vom Aufrufer, sonst die des Bretts);
// brett: Stellung des Bretts beim Erscheinen des Texts, last: dessen letzter Zug ({from,to,san}) – gehört nur dazu, wenn fen die
// Stellung des Bretts ist. eingabe: {seite, fen} solange ein Zug aussteht – dann zeigt die Vorführung keine Züge dieser Seite aus
// dieser Stellung (Tipps verraten nichts), Marken und Pfeile ja. ziel: gesuchter Zug eines Tipps (SAN, schritte opt.ziel).
// Ergebnis: {schritte, bilder} (bilder wie ablauf()).
const lage=f=>voll(f).split(' ').slice(0,4).join(' ');
export function vorfuehrung(text,{fen,brett=fen,seite,last=null,eingabe=null,ziel,msZeichen=62}={}){
 const eigen=lage(fen)==lage(brett),sch=schritte(text,fen,{seite,ziel,letzter:eigen?last?.san:undefined});
 return{schritte:sch,bilder:ablauf(eingabe?verdeckt(sch,eingabe.fen,eingabe.seite):sch,{last:eigen&&last?{from:last.from,to:last.to}:null,msZeichen})}}
// ZG.10: zeigt ein Ablauf nur Marken in der Stellung fen (kein Zug, kein anderes Bild), darf er auch bei ausstehendem Zug von selbst laufen
export const nurMarken=(P,fen)=>P.length>0&&P.every(b=>b.zug==null&&lage(b.fen)==lage(fen));
// ZG.5 Folge aus Daten: spielt der Ablauf P den Zug von→nach aus der Stellung fen? Dann führt der Satz zum Zug ihn selbst vor.
export function spieltZug(P,fen,von,nach){const c=new Chess(voll(fen));try{c.move({from:von,to:nach,promotion:'q'})}catch{return false}
 const l=lage(c.fen());return P.some(b=>b.zug!=null&&b.last?.from==von&&b.last?.to==nach&&lage(b.fen)==l)}
// Züge der Seite am Zug aus der Stellung fen entfernen, ebenso alles, was auf ihnen aufbaut (Marken danach, folgende Sätze
// in der so entstandenen Stellung). Züge des Gegners (Drohungen) und Varianten aus anderen Stellungen bleiben.
export function verdeckt(sch,fen,seite){const ziel=lage(fen);let weg=false;
 return sch.map(R=>{if(lage(R.fen)!=ziel)return weg?{...R,felder:[],figuren:[],pfeile:[],zuege:[]}:R;weg=false;
  const j=R.zuege.findIndex(m=>lage(m.fenVor)==ziel&&m.fenVor.split(' ')[1]==seite);if(j<0)return R;weg=!R.variante;
  const bis=x=>x.z<=j;return{...R,zuege:R.zuege.slice(0,j),felder:R.felder.filter(bis),figuren:R.figuren.filter(bis),pfeile:R.pfeile.filter(bis)}})}
// ZG.8 Tempo und Schritte. TEMPI: Tempo der Vorführung und der Stimme; naechstesTempo schaltet vom nächstgelegenen weiter (alte
// Werte wie 0,8 oder 1,25 gehen so in die Reihe über). sprung(P, k, r): Bild, bei dem die Vorführung nach Vor (r>0) bzw. Zurück
// (r<0) von Bild k aus weitermacht. Vor: Anfang des nächsten Satzes, P.length heißt zu Ende. Zurück: Anfang des laufenden Satzes,
// steht sie schon dort, Anfang des vorigen.
export const TEMPI=[1,1.5,2];
export const naechstesTempo=r=>{const i=TEMPI.reduce((a,t,j)=>Math.abs(t-(r||1))<Math.abs(TEMPI[a]-(r||1))?j:a,0);return TEMPI[(i+1)%TEMPI.length]};
export function sprung(P,k,r){const s=P[k]?.satz,an=x=>P.findIndex(b=>b.satz==x);
 if(r>0){const j=P.findIndex((b,i)=>i>k&&b.satz!=s);return j<0?P.length:j}
 const a=an(s);return k>a?a:a>0?an(P[a-1].satz):0}

// ZG.9: Kurzfassung für Bekanntes. Je Erklärung (Stellung und Wortlaut) ein Eintrag im Lernstand (lernen.js, Feld zg): n volle
// Anzeigen, o Ergebnis der nächsten Aufgabe danach (1 richtig, 0 Fehler), t Tag. Nach drei vollen Anzeigen und seither richtig
// gelöst: nur der erste Satz. Ein Fehler macht sie wieder vollständig; jede volle Anzeige wartet erneut auf ein Ergebnis.
const fnv=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
export const kennung=(t,fen)=>fen.split(' ').slice(0,4).join(' ')+'|'+fnv(t);
export const kurz=e=>!!e&&e.n>=3&&e.o===1;
export const ZG_MAX=500;
export function gezeigt(zg,k,{voll=true,tag=0}={}){const e=zg[k]??={n:0};e.t=tag;if(voll){e.n++;delete e.o}
 const ks=Object.keys(zg);if(ks.length>ZG_MAX)ks.filter(x=>x!=k).sort((a,b)=>(zg[a].t||0)-(zg[b].t||0)).slice(0,ks.length-ZG_MAX*.8).forEach(x=>delete zg[x]);return e}
// „Das kann ich schon“: gilt als dreimal gezeigt und seither richtig gelöst (ein Fehler danach macht sie wieder voll)
export function bekannt(zg,k,tag=0){const e=zg[k]??={n:0};e.n=Math.max(e.n||0,3);e.o=1;e.t=tag;return e}
export function verbuche(zg,ks,ok){for(const k of ks)if(zg[k])zg[k].o=ok?1:0}
// neue Antworten im Protokoll des Lernstands seit der Marke (letzter gesehener Eintrag): Antwort k:'a' richtig mit o:1, Lektion k:'l'
// richtig ohne Fehler (e). Erster Aufruf (Marke undefined) und ersetztes Protokoll (Import) setzen nur die Marke.
export function neueAntworten(log,marke){const m=log.at(-1)??null;if(marke===undefined)return{oks:[],marke:m};
 const i=marke===null?-1:log.lastIndexOf(marke);if(marke!==null&&i<0)return{oks:[],marke:m};
 return{oks:log.slice(i+1).filter(e=>e.k=='a'||e.k=='l').map(e=>e.k=='a'?e.o==1:!e.e),marke:m}}
export const erster=t=>saetze(t)[0]?.text??t;
