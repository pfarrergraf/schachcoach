// Repertoire: Stellung wiedererkennen und unterscheiden (PLAN.md, Abschnitt 17; Format und Maß: docs/unterschied.md).
// Reine Funktionen ohne DOM, Speicher und Engine. Eingabe ist ein Baum aus baum.js (`Bm.baum(daten,farbe)`).
// verwandte(B,id) -> die nächsten Stellungen mit fast gleichem eigenen Aufbau, in denen das Repertoire einen anderen Zug vorsieht,
// unterschied(hier,dort) -> der sichtbare Unterschied als Liste von Feldern mit einem Satz je Eintrag (höchstens drei).
// gruende(D,B,id) -> Merkmal, warum der Zug jetzt geht, und je Verwandter beide Gründe, aus unterschied.json (D; RU.2).
import {Chess} from './chess.js';
import {positionen,finde,baum,musterKarte,ZW_OHNE} from './baum.js';
import {de} from './explain.js';
import {sentences,moveParts} from './voice.js';
import * as Bg from './begleiter.js';
import * as Wl from './widerlegung.js';
import * as Wa from './warum.js';

// Maß für die Nähe (Begründung in docs/unterschied.md). Summe der Gewichte = 1, dazu der Bonus für Ankerstellungen.
export const MASS={eigen:.45,gegner:.15,bauern:.2,pfad:.2,minEigen:.6,minNaehe:.6,n:3,karten:2,minKarte:.7};
const WERT={q:9,r:5,b:3,n:3,p:1,k:0};
const FIG={k:['König','sein','dein'],q:['Dame','seine','deine'],r:['Turm','sein','dein'],b:['Läufer','sein','dein'],n:['Springer','sein','dein'],p:['Bauer','sein','dein']};
const norm=s=>String(s).replace(/[+#!?]/g,'');
const FELD=i=>'abcdefgh'[i&7]+(8-(i>>3));
const IDX=sq=>(8-+sq[1])*8+'abcdefgh'.indexOf(sq[0]);

// FEN -> 64 Felder ('' oder 'wP', 'bq' …: Farbe + Figur klein)
export function brett(fen){const o=new Array(64).fill(''),z=fen.split(' ')[0].split('/');
 for(let r=0;r<8;r++){let f=0;for(const ch of z[r]){if(ch>='1'&&ch<='8'){f+=+ch;continue}o[r*8+f++]=(ch==ch.toUpperCase()?'w':'b')+ch.toLowerCase()}}return o}
const codes=(b,farbe,nurBauern=false)=>{const o=[];for(let i=0;i<64;i++){const x=b[i];if(x&&x[0]==farbe&&(!nurBauern||x[1]=='p'))o.push(i*8+'pnbrqk'.indexOf(x[1]))}return o};
// Jaccard zweier sortierter Listen
function jac(a,b){if(!a.length&&!b.length)return 1;let i=0,j=0,s=0;while(i<a.length&&j<b.length){if(a[i]==b[j]){s++;i++;j++}else if(a[i]<b[j])i++;else j++}return s/(a.length+b.length-s)}
function praefix(a,b){let i=0;while(i<a.length&&i<b.length&&a[i]==b[i])i++;return i}

// Alle Stellungen des Baums mit eigenem Zug, einmal vorbereitet (am Baum zwischengespeichert).
// karte = Stellung einer Musterkarte (bewusst gelernt, darum bevorzugt verglichen).
export function stellungen(B){if(B.ru)return B.ru;const P=positionen(B),o=[],ich=B.seite,er=ich=='w'?'b':'w',karten=new Set(B.muster.map(m=>m.pfad));
 for(const [id,p] of P){const n=B.K[id];if(!n?.e)continue;const b=brett(p.fen),v=p.eltern!=null?brett(P.get(p.eltern).fen):null,letzt=[];
  if(v)for(let i=0;i<64;i++)if(v[i]!=b[i])letzt.push(FELD(i));
  let zt=null;try{const m=new Chess(p.fen).move(n.e.m);zt=m.from+m.to+(m.promotion||'')}catch{}
  o.push({id,fen:p.fen,pfad:p.pfad,ply:p.ply,zug:n.e.m,zn:norm(n.e.m),zt,ok:(n.e.ok||[]).map(norm),b,letzt,eig:codes(b,ich),geg:codes(b,er),bau:[...codes(b,'w',true),...codes(b,'b',true)].sort((x,y)=>x-y),
   karte:karten.has(p.pfad.join(' ')),sys:n.s})}
 const ix=new Map(o.map(x=>[x.id,x]));return B.ru={liste:o,ix,lz:new Map}}

// Nähe zweier vorbereiteter Stellungen: {naehe, eigen, gegner, bauern, pfad}; null, wenn der eigene Aufbau zu verschieden ist
export function naehe(a,b,{min=0}={}){const eigen=jac(a.eig,b.eig);if(eigen<min)return null;const gegner=jac(a.geg,b.geg),bauern=jac(a.bau,b.bau),pfad=praefix(a.pfad,b.pfad)/Math.max(a.ply,b.ply,1);
 const n=MASS.eigen*eigen+MASS.gegner*gegner+MASS.bauern*bauern+MASS.pfad*pfad;return{naehe:n,eigen,gegner,bauern,pfad}}

// Zug als Von-Nach (e2e4, e7e8q) in einer anderen Stellung spielbar? (SAN allein genügt nicht: Sbd2 hier ist dort vielleicht Sd2)
// Legal? Schnell aus der Geometrie (Brett je Stellung am vorbereiteten Baum S.lz): Figur der Seite am Zug auf dem Ausgangsfeld,
// Zielfeld nicht eigen, Zug nach dem Muster der Figur (Weg frei), danach steht der eigene König nicht im Schach. Rochade und
// Umwandlung prüft chess.js. tests/unterschied-daten.test.mjs vergleicht jedes Ergebnis mit chess.js.
const legal=(S,fen,zt)=>{if(!zt)return false;let x=S.lz.get(fen);if(!x){const t=fen.split(' ');x={B:Bg.brett(fen),f:t[1],ep:t[3]};S.lz.set(fen,x)}
 const {B,f,ep}=x,von=zt.slice(0,2),nach=zt.slice(2,4),p=B[von];if(!p||p.c!=f||B[nach]?.c==f)return false;
 const df=nach.charCodeAt(0)-von.charCodeAt(0),dr=+nach[1]-+von[1],letzte=f=='w'?'8':'1';
 if(p.t=='k'&&Math.abs(df)==2||p.t=='p'&&nach[1]==letzte||zt.length>4)return!!Wl.zug(fen,zt);
 let epWeg=null;
 if(p.t=='p'){const d=f=='w'?1:-1;
  if(df==0){if(B[nach])return false;if(dr==2*d){if(von[1]!=(f=='w'?'2':'7')||B[von[0]+(+von[1]+d)])return false}else if(dr!=d)return false}
  else if(Math.abs(df)==1&&dr==d){if(!B[nach]){if(nach!=ep)return false;epWeg=nach[0]+von[1]}}else return false}
 else if(!Bg.angriffe(B,von).includes(nach))return false;
 const N={...B};delete N[von];if(epWeg)delete N[epWeg];N[nach]=p;const k=p.t=='k'?nach:Object.keys(N).find(q=>N[q].t=='k'&&N[q].c==f);
 return Bg.angreifer(N,k,anders(f)).length==0};
// Die nächsten Verwandten einer Stellung (Knoten-ID): anderer Repertoire-Zug, eigener Aufbau fast gleich (Nähe ≥ minNaehe).
// Auswahl: zuerst bis zu `karten` Musterkarten mit Nähe ≥ minKarte, dann die nächsten übrigen; je Zug der Verwandten nur eine Stellung
// (sonst füllen Geschwister mit demselben Zug die Liste; gleicher Zug = gleiches Von- und Nach-Feld;
// derselbe SAN-Text gilt ebenfalls als gleicher Zug, weil der Lernende ihn nicht unterscheiden kann). legalHier = Zug der Verwandten ist hier spielbar (Verwechslung möglich),
// legalDort = Zug von hier ist dort spielbar.
export function verwandte(B,id,{n=MASS.n}={}){const S=stellungen(B),a=S.ix.get(id);if(!a)return[];const alle=[];
 // Jaccard ≥ minEigen verlangt ähnlich viele eigene Figuren: kürzere Liste / längere ≥ minEigen (spart Vergleiche)
 const ne=a.eig.length;
 for(const b of S.liste){if(b===a||b.zt==a.zt||b.zn==a.zn)continue;const nb=b.eig.length;if((ne<nb?ne/nb:nb/ne)<MASS.minEigen)continue;const z=naehe(a,b,{min:MASS.minEigen});if(z&&z.naehe>=MASS.minNaehe)alle.push([z,b])}
 alle.sort((x,y)=>y[0].naehe-x[0].naehe||(x[1].id<y[1].id?-1:x[1].id>y[1].id?1:0));const o=[],zuege=new Set,nimm=v=>{const k=v[1].zt;if(o.length>=n||zuege.has(k))return;zuege.add(k);o.push(v)};
 for(const v of alle)if(v[1].karte&&v[0].naehe>=MASS.minKarte&&o.length<MASS.karten)nimm(v);
 for(const v of alle){if(o.length>=n)break;nimm(v)}
 return o.map(([z,d])=>({id:d.id,zug:d.zug,...z,karte:d.karte,legalHier:legal(S,a.fen,d.zt),legalDort:legal(S,d.fen,a.zt),unterschied:unterschied(a,d,{seite:B.seite})}))}

// Verwandte für alle Stellungen: Map id -> Liste
export function alleVerwandte(B,opt={}){const o=new Map;for(const s of stellungen(B).liste)o.set(s.id,verwandte(B,s.id,opt));return o}

// Felder des letzten Zugs (vorbereitet: letzt; sonst aus dem Pfad nachgespielt)
function letzte(p){if(p.letzt)return p.letzt;if(!p.pfad?.length)return[];const c=new Chess;for(const s of p.pfad.slice(0,-1))c.move(s);const m=c.move(p.pfad.at(-1));return[m.from,m.to]}
const istVorfahr=(a,b)=>a.ply<b.ply&&praefix(a.pfad,b.pfad)==a.ply;
// Darf die Figur von h nach d gewandert sein? Läufer bleiben auf ihrer Feldfarbe, Bauern höchstens eine Linie daneben.
const passt=(t,h,d)=>t=='b'?((h&7)+(h>>3))%2==((d&7)+(d>>3))%2:t=='p'?Math.abs((h&7)-(d&7))<=1:true;
const gross=t=>t[0].toUpperCase()+t.slice(1);
// Rochade: 'kurz', 'lang' oder null (König auf g/c der Grundreihe, Turm daneben)
function rochiert(b,f){const r=f=='w'?7:0;if(b[r*8+6]==f+'k'&&b[r*8+5]==f+'r')return'kurz';if(b[r*8+2]==f+'k'&&b[r*8+3]==f+'r')return'lang';return null}

// Sichtbarer Unterschied zwischen hier und dort (vorbereitete Stellungen oder {fen, pfad, ply}).
// Liste [{art, farbe, figur, hier, dort, felder, text}], das Wichtigste zuerst: zuerst, was der letzte Zug des Gegners hier verändert hat,
// dann der letzte Zug dort, dann nach Wert der Figur (Gegner vor dir). art: 'steht' (gleiche Figur, anderes Feld), 'rochade',
// 'nurHier' (dort nicht mehr auf dem Brett), 'nurDort' (hier nicht mehr auf dem Brett). hier/dort = Feld der Figur in der jeweiligen Stellung.
export function unterschied(hier,dort,{seite='w',max=3}={}){const H=hier.b||brett(hier.fen),D=dort.b||brett(dort.fen),o=[],lh=new Set(letzte(hier)),ld=new Set(letzte(dort)),
  schon=istVorfahr(dort,hier),noch=istVorfahr(hier,dort),wer=f=>f==seite?2:1,frei=new Set;
 for(const f of['w','b']){const rh=rochiert(H,f),rd=rochiert(D,f);if(rh==rd)continue;const r=f=='w'?7:0,kh=H.indexOf(f+'k'),kd=D.indexOf(f+'k'),ich=f==seite,fe=[FELD(kh),FELD(kd)];
  frei.add(f+'k');for(const x of[rh,rd])if(x){const t=r*8+(x=='kurz'?5:3);frei.add(f+'r'+t).add(f+'r'+(r*8+(x=='kurz'?7:0)));fe.push(FELD(t))}
  const text=rh?(ich?`Du hast schon ${rh} rochiert.`:`Er hat schon ${rh} rochiert.`):(ich?'Du hast noch nicht rochiert.':'Er hat noch nicht rochiert.');
  o.push({art:'rochade',farbe:f,figur:'k',hier:FELD(kh),dort:FELD(kd),felder:[...new Set(fe)],text,wert:4,wer:wer(f)})}
 // übrige Figuren je Farbe und Art paaren (kleinster Abstand zuerst); Türme der Rochade und der König sind oben erfasst
 for(const f of['w','b'])for(const t of'qrbnpk'){const c=f+t,hs=[],ds=[];if(frei.has(c))continue;
  for(let i=0;i<64;i++){if(H[i]==c&&D[i]!=c&&!frei.has(c+i))hs.push(i);if(D[i]==c&&H[i]!=c&&!frei.has(c+i))ds.push(i)}
  const paare=[];for(const h of hs)for(const d of ds)if(passt(t,h,d))paare.push([Math.max(Math.abs((h&7)-(d&7)),Math.abs((h>>3)-(d>>3))),h,d]);paare.sort((x,y)=>x[0]-y[0]||x[1]-y[1]||x[2]-y[2]);
  const uh=new Set,ud=new Set,[name,sein,dein]=FIG[t],Wem=gross(f==seite?dein:sein);
  for(const [,h,d] of paare){if(uh.has(h)||ud.has(d))continue;uh.add(h);ud.add(d);const a=FELD(h),b=FELD(d);
   const text=schon?`${Wem} ${name} steht schon auf ${a}, nicht mehr auf ${b}.`:noch?`${Wem} ${name} steht noch auf ${a}, nicht schon auf ${b}.`:`${Wem} ${name} steht auf ${a} statt auf ${b}.`;
   o.push({art:'steht',farbe:f,figur:t,hier:a,dort:b,felder:[a,b],text,wert:WERT[t],wer:wer(f)})}
  for(const h of hs)if(!uh.has(h))o.push({art:'nurHier',farbe:f,figur:t,hier:FELD(h),dort:null,felder:[FELD(h)],text:`${Wem} ${name} auf ${FELD(h)} ist hier noch auf dem Brett.`,wert:WERT[t],wer:wer(f)});
  for(const d of ds)if(!ud.has(d))o.push({art:'nurDort',farbe:f,figur:t,hier:null,dort:FELD(d),felder:[FELD(d)],text:`${Wem} ${name} von ${FELD(d)} ist hier nicht mehr auf dem Brett.`,wert:WERT[t],wer:wer(f)})}
 const rang=x=>x.felder.some(q=>lh.has(q))?0:x.felder.some(q=>ld.has(q))?1:2;
 const r=o.map(x=>({...x,rang:rang(x)})).sort((a,b)=>a.rang-b.rang||b.wert-a.wert||a.wer-b.wer||a.felder[0].localeCompare(b.felder[0])),w=r.slice(0,max);
 // dein Aufbau ist das Maß der Nähe: steht kein eigener Unterschied in der Auswahl, ersetzt der wichtigste eigene den letzten Eintrag
 const eig=r.find(x=>x.farbe==seite);if(eig&&!w.some(x=>x.farbe==seite)&&w.length==max)w[max-1]=eig;
 return w.map(({wert,wer,rang,...x})=>x)}
export {FELD,IDX};

// ---------- RU.2 Gründe (Daten aus tools/unterschied.mjs in unterschied.json, Engine-Werte eingefroren in unterschied-wert.json)
// Eintrag je Stellung (Schlüssel: EPD, je Farbe): {z: eigener Zug als Von-Nach, m: Merkmal-Baustein, j: [Bausteine für „jetzt“],
// r: [[Zug der Verwandten als Von-Nach, dortHier, hierDort], …]}. dortHier/hierDort: 'a' (geht auch: Abstand unter AUCH_CP oder
// Zug in `ok`), [cp] (Verlust gegen den Repertoire-Zug), [cp, 'uci uci …'] (dazu die Folge nach widerlegung.js ab der Stellung
// nach dem Zug), ['n', Grund?] (Zug dort nicht spielbar; Grund {t:'weg'|'besetzt'|'gesperrt', f}).
export const GRUND={AUCH_CP:30,TIEFE:18,SATZ_MAX:220,JETZT_MAX:2,W_MAX:3,FEHLER_CP:150};
export const epd=fen=>fen.split(' ').slice(0,4).join(' ');
const anders=f=>f=='w'?'b':'w',WB={p:1,n:3,b:3,r:5,q:9,k:100};
const AKK={p:'den Bauern',n:'den Springer',b:'den Läufer',r:'den Turm',q:'die Dame',k:'den König'},
 NOM={p:'der Bauer',n:'der Springer',b:'der Läufer',r:'der Turm',q:'die Dame',k:'der König'},
 DAT={p:'dem Bauern',n:'dem Springer',b:'dem Läufer',r:'dem Turm',q:'der Dame',k:'dem König'},
 EIN={p:'einen Bauern',n:'einen Springer',b:'einen Läufer',r:'einen Turm',q:'die Dame'},
 DEIN={p:'dein Bauer',n:'dein Springer',b:'dein Läufer',r:'dein Turm',q:'deine Dame',k:'dein König'},
 KEIN={p:'kein Bauer',n:'kein Springer',b:'kein Läufer',r:'kein Turm',q:'keine Dame',k:'kein König'};
const fuell=(t,v)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'{'+k+'}');
const zugIn=(fen,m)=>Wl.zug(fen,m);
const ziel=m=>m.flags.includes('e')?m.to[0]+m.from[1]:m.to;
// Felder strikt zwischen a und b auf Linie, Reihe oder Diagonale (sonst leer)
export function zwischen(a,b){const ax=a.charCodeAt(0)-97,ay=+a[1]-1,bx=b.charCodeAt(0)-97,by=+b[1]-1,dx=Math.sign(bx-ax),dy=Math.sign(by-ay),o=[];
 if(!(ax==bx||ay==by||Math.abs(bx-ax)==Math.abs(by-ay)))return o;for(let x=ax+dx,y=ay+dy;x!=bx||y!=by;x+=dx,y+=dy)o.push(String.fromCharCode(97+x)+(y+1));return o}

// Feste Sätze. Der Zug ({zug}, englische SAN; Anzeige übersetzt mit de()) steht am Satzanfang oder allein nach einem Doppelpunkt
// (RU.6: so setzt die Stimme festen Satz und Zugansage zusammen; ein Zug in der Satzmitte bliebe stumm).
export const SATZ={
 // Merkmal: woran man die Stellung erkennt (verrät den eigenen Zug nicht)
 mStart:'Die Partie beginnt, du hast Weiß.',
 mZug:'{zug} war sein letzter Zug.',
 mTeil:'Sein letzter Zug: {zug} {teil}.',
 mSchach:'Er hat dir gerade Schach gegeben.',
 mGeschlagen:'Er hat gerade {ein} geschlagen.',
 mFigur:'Er hat gerade mit {dat} gezogen.',
 // jetzt: welche Bedingung den Zug genau jetzt möglich oder nötig macht
 jZurueck:'{zug} schlägt zurück: Er hat gerade auf {z} geschlagen.',
 jRettet:'{zug} bringt {akk} von {z} in Sicherheit, sein letzter Zug greift dort an.',
 jDeckt:'{zug} deckt {akk} auf {z}, sein letzter Zug greift dort an.',
 jFrei:'{zug} geht erst jetzt: Er hat das Feld {f} geräumt.',
 jGeraeumt:'{zug} geht jetzt, weil {dein} das Feld {f} geräumt hat.',
 jHebel:'{zug} setzt den Hebel gegen den Bauern auf {z}.',
 jGedeckt:'Auf {z} ist {nom} gedeckt.',
 jSicher:'Auf {z} greift keine Figur {akk} an.',
 // dortHier: der Zug der Verwandten in dieser Stellung; hierDort: der Zug von hier in der Verwandten
 hAuch:'{zug} geht hier auch.',
 hKostet:'{zug} kostet hier {cp} Bauern.',
 hEntscheidend:'{zug} verliert hier entscheidend.',
 dAuch:'{zug} geht dort auch.',
 dKostet:'{zug} kostet dort {cp} Bauern.',
 dEntscheidend:'{zug} verliert dort entscheidend.',
 dNicht:'{zug} geht dort nicht.',
 dWeg:'{zug} geht dort nicht: Auf {f} steht dort {kein}.',
 dBesetzt:'{zug} geht dort nicht: Auf {f} steht dort schon eine eigene Figur.',
 dGesperrt:'{zug} geht dort nicht: Der Weg über {f} ist dort versperrt.',
 // dieselben Gründe aus Sicht der gezeigten Stellung (RU.3, „Unterschied zeigen“: das Brett zeigt die Verwandte)
 hNicht:'{zug} geht hier nicht.',
 hWeg:'{zug} geht hier nicht: Auf {f} steht {kein}.',
 hBesetzt:'{zug} geht hier nicht: Auf {f} steht schon eine eigene Figur.',
 hGesperrt:'{zug} geht hier nicht: Der Weg über {f} ist versperrt.',
};

// Kontext einer Stellung mit eigenem Zug: {fen, san, m, p:{fen,san,m} (Stellung vor seinem letzten Zug), g:{…} (vor deinem letzten Zug)}
export function kontext(B,id){const P=positionen(B),x=P.get(id),n=B.K[id];if(!x||!n?.e)return null;const m=zugIn(x.fen,n.e.m);if(!m)return null;
 const vor=k=>{const y=k!=null&&P.get(k);if(!y)return null;return y};const p=vor(x.eltern),g=p&&vor(p.eltern);
 const schritt=(y,san)=>{const mm=y&&zugIn(y.fen,san);return mm?{fen:y.fen,san:mm.san,m:mm}:null};
 return{fen:x.fen,san:m.san,m,seite:B.seite,p:p?schritt(p,x.pfad.at(-1)):null,g:g?schritt(g,x.pfad.at(-2)):null}}

const bedroht=(fen,z,f)=>Bg.angreifer(Bg.brett(fen),z,f).length>0;
// Merkmal-Bausteine. teil: ein Baustein aus widerlegung.js für seinen letzten Zug (Stellung davor), begleiter: Text aus begleiter.json
export const PRUEF_M={
 start:k=>!k.p&&k.seite=='w'&&k.fen.split(' ')[0]=='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR',
 zug:k=>!!k.p,
 teil:(k,b)=>!!k.p&&b.b?.t!='vor'&&Wl.pruefe(k.p.fen,k.p.san,b.b),
 schach:k=>!!k.p&&/[+#]$/.test(k.p.san),
 geschlagen:(k,b)=>!!k.p&&k.p.m.captured==b.a,
 figur:(k,b)=>!!k.p&&k.p.m.piece==b.a,
 begleiter:(k,b)=>typeof b.text=='string'&&b.text.length>0,
 text:(k,b)=>typeof b.text=='string'&&b.text.length>0&&['karte','notiz'].includes(b.q),
};
// vorhandene Texte in Sätze zerlegen (ein Merkmal ist ein Satz)
export const saetze=t=>String(t||'').split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/).map(x=>x.trim()).filter(Boolean);
export function merkmalSatz(k,b){const p=k.p;
 switch(b.t){case'start':return SATZ.mStart;case'zug':return fuell(SATZ.mZug,{zug:p.san});case'schach':return SATZ.mSchach;
  case'teil':return fuell(SATZ.mTeil,{zug:p.san,teil:Wl.teil(p.fen,p.san,b.b)});case'geschlagen':return fuell(SATZ.mGeschlagen,{ein:EIN[b.a]});
  case'figur':return fuell(SATZ.mFigur,{dat:DAT[b.a]});case'begleiter':case'text':return b.text}return null}
// Merkmal-Kandidaten in der Reihenfolge der Wahl (das Werkzeug nimmt den ersten, der den eigenen Zug nicht verrät): vorhandene
// Texte zuerst, je Satz (texte = [{q:'karte'|'notiz', text}]: Musterkarte x und f, Notiz des Baums no.p; begleiter = Gegnerplan
// aus begleiter.json), dann sein letzter Zug
export function merkmale(k,{begleiter=null,texte=[]}={}){const o=[];
 for(const x of texte)for(const t of saetze(x.text))o.push({t:'text',q:x.q,text:t});for(const t of saetze(begleiter))o.push({t:'begleiter',text:t});
 if(k.p){for(const b of Wl.bausteine(k.p.fen,k.p.san,null,false))o.push({t:'teil',b});o.push({t:'zug'});if(/[+#]$/.test(k.p.san))o.push({t:'schach'});
  if(k.p.m.captured)o.push({t:'geschlagen',a:k.p.m.captured});o.push({t:'figur',a:k.p.m.piece})}else o.push({t:'start'});
 return o.filter(b=>PRUEF_M[b.t](k,b))}

// jetzt-Bausteine: Bedingungen am Brett, dazu {t:'w', b:[…]}: was der Zug tut, Bausteine aus warum.js (Satz über Wa.satz)
export const PRUEF_J={
 zurueck:(k,b)=>!!k.p?.m.captured&&ziel(k.p.m)==b.z&&!!k.m.captured&&ziel(k.m)==b.z,
 rettet:(k,b)=>{if(!k.p||k.m.from!=b.z||k.m.piece=='k')return false;const er=anders(k.m.color);
  return bedroht(k.fen,b.z,er)&&Bg.brett(k.p.fen)[b.z]?.c==k.m.color&&!bedroht(k.p.fen,b.z,er)&&!bedroht(k.m.after,k.m.to,er)},
 deckt:(k,b)=>{if(!k.p||b.z==k.m.from)return false;const er=anders(k.m.color),A=Bg.brett(k.fen),N=Bg.brett(k.m.after),s=A[b.z];
  return!!s&&s.c==k.m.color&&s.t!='k'&&bedroht(k.fen,b.z,er)&&Bg.brett(k.p.fen)[b.z]?.c==k.m.color&&!bedroht(k.p.fen,b.z,er)&&
   Bg.angriffe(N,k.m.to).includes(b.z)&&!Bg.angriffe(A,k.m.from).includes(b.z)},
 frei:(k,b)=>!!k.p&&k.p.m.from==b.f&&(b.f==k.m.to&&!k.m.captured||zwischen(k.m.from,k.m.to).includes(b.f)&&k.m.piece!='n'),
 geraeumt:(k,b)=>!!k.g&&k.g.m.from==b.f&&k.g.m.to!=k.m.from&&k.m.piece!='n'&&zwischen(k.m.from,k.m.to).includes(b.f),
 hebel:(k,b)=>{if(k.m.piece!='p'||k.m.captured)return false;const N=Bg.brett(k.m.after),s=N[b.z];return!!s&&s.t=='p'&&s.c!=k.m.color&&Bg.angriffe(N,k.m.to).includes(b.z)},
 gedeckt:(k,b)=>{if(b.z!=k.m.to||!'nbrq'.includes(k.m.piece))return false;const N=Bg.brett(k.m.after),A=Bg.angreifer(N,b.z,anders(k.m.color)),D=Bg.angreifer(N,b.z,k.m.color);
  return A.length>0&&D.length>=A.length&&Math.min(...A.map(q=>WB[N[q].t]))>=WB[k.m.piece]},
 sicher:(k,b)=>b.z==k.m.to&&'nbrq'.includes(k.m.piece)&&!bedroht(k.m.after,b.z,anders(k.m.color)),
 w:(k,b)=>Array.isArray(b.b)&&b.b.length>0&&b.b.length<=GRUND.W_MAX&&b.b.every(x=>Wa.pruefe(k.fen,k.san,x)),
};
export const pruefeJ=(k,b)=>!!PRUEF_J[b?.t]&&!!PRUEF_J[b.t](k,b);
export function jetztSatz(k,b){const m=k.m,N=Bg.brett(m.after),A=Bg.brett(k.fen);
 switch(b.t){case'zurueck':return fuell(SATZ.jZurueck,{zug:k.san,z:b.z});case'rettet':return fuell(SATZ.jRettet,{zug:k.san,akk:AKK[A[b.z].t],z:b.z});
  case'deckt':return fuell(SATZ.jDeckt,{zug:k.san,akk:AKK[A[b.z].t],z:b.z});case'frei':return fuell(SATZ.jFrei,{zug:k.san,f:b.f});
  case'geraeumt':return fuell(SATZ.jGeraeumt,{zug:k.san,dein:DEIN[k.g.m.piece],f:b.f});case'hebel':return fuell(SATZ.jHebel,{zug:k.san,z:b.z});
  case'gedeckt':return fuell(SATZ.jGedeckt,{z:b.z,nom:NOM[N[b.z].t]});case'sicher':return fuell(SATZ.jSicher,{z:b.z,akk:AKK[N[b.z].t]});
  case'w':return Wa.satz(k.fen,k.san,b.b)}return null}
// Alle jetzt-Bausteine, die stimmen, in der Reihenfolge der Wahl: Drohung und Schlagen zuerst, dann geräumte Felder und Hebel
// (das macht den Zug „genau jetzt“ möglich), dann was der Zug tut (warum.js), zuletzt, ob das Zielfeld sicher ist.
// weiter = nächster eigener Zug im Repertoire (für „bereitet … vor“).
export function jetztKandidaten(k,{weiter=null,w=null}={}){const o=[],m=k.m,push=b=>{if(pruefeJ(k,b)&&!o.some(x=>JSON.stringify(x)==JSON.stringify(b)))o.push(b)};
 if(m.captured)push({t:'zurueck',z:ziel(m)});push({t:'rettet',z:m.from});
 const A=Bg.brett(k.fen);for(const z of Object.keys(A).sort())if(A[z].c==m.color)push({t:'deckt',z});
 for(const f of[m.to,...zwischen(m.from,m.to)]){push({t:'frei',f});push({t:'geraeumt',f})}
 const N=Bg.brett(m.after);for(const z of Bg.angriffe(N,m.to).sort())push({t:'hebel',z});
 // aus warum.js: „deckt“ nur, wo der Gegner angreift (sonst nennt der Satz Selbstverständliches wie „deckt den Bauern auf h2“)
 const zur=o.some(b=>b.t=='zurueck'),er=anders(m.color);
 const wb=(w||Wa.bausteine(k.fen,k.san,weiter?[weiter]:[]).filter(b=>b.t!='deckt'||bedroht(m.after,b.z,er))).filter(b=>!(zur&&b.t=='schlaegt')).slice(0,GRUND.W_MAX);if(wb.length)push({t:'w',b:wb});
 // Zielfeld sicher oder gedeckt: nur in der Hälfte des Gegners erwähnenswert
 if(m.color=='w'?+m.to[1]>=5:+m.to[1]<=4){push({t:'gedeckt',z:m.to});push({t:'sicher',z:m.to})}return o}

// Grund, warum ein Zug (Von-Nach) in fen nicht spielbar ist: {t:'weg', f} (eigene Figur nicht auf dem Ausgangsfeld),
// {t:'besetzt', f} (Zielfeld mit eigener Figur besetzt), {t:'gesperrt', f} (Weg versperrt), sonst null
export function nichtGrund(fen,zt,figur){const B=Bg.brett(fen),f=new Chess(fen).turn(),von=zt.slice(0,2),nach=zt.slice(2,4);
 if(B[von]?.c!=f||B[von].t!=figur)return{t:'weg',f:von,a:figur};if(B[nach]?.c==f)return{t:'besetzt',f:nach};
 if(figur!='n'){const s=zwischen(von,nach).find(q=>B[q]);if(s)return{t:'gesperrt',f:s}}return null}
export function pruefeNicht(fen,zt,figur,g){if(!g)return true;const x=nichtGrund(fen,zt,figur);return!!x&&x.t==g.t&&x.f==g.f}

const entsch=cp=>Math.abs(cp)>=Wl.K.LAGE_ENTSCHIEDEN_CP;
// Folge ab der Stellung nach dem Zug zt: {san:[SAN], ergebnis} (Ergebnis auf dem Brett aus widerlegung.js; Angreifer ist, wer nach
// dem Zug am Zug ist); null, wenn ein Zug nicht spielbar ist
export function folgeVon(fen,zt,uciListe){const m=zugIn(fen,zt);if(!m)return null;const c=new Chess(m.after),a=c.turn(),S=[],san=[];
 for(const u of uciListe){const seite=c.turn()==a?'a':'v';let x;try{x=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{return null}san.push(x.san);S.push({seite,umw:x.promotion})}
 return{san,ergebnis:Wl.ergebnis(m.after,c.fen(),a,S)}}
export const folgeSan=(fen,zt,L)=>folgeVon(fen,zt,L)?.san??null;
// Sätze zu einem Grund: {saetze, folge?:[SAN]}. wo='hier' (dortHier: Zug der Verwandten hier) oder 'dort' (hierDort: Zug von hier dort).
// san0 = Zug als SAN aus der Stellung, in der er gespielt wird (für nicht spielbare Züge)
export function grundSaetze(fen,zt,g,wo,san0=null){const m=zugIn(fen,zt),san=m?.san||san0||zt,H=wo=='hier';
 if(g=='a')return{saetze:[fuell(H?SATZ.hAuch:SATZ.dAuch,{zug:san})]};
 if(g?.[0]=='n'){const x=g[1];if(!x)return{saetze:[fuell(H?SATZ.hNicht:SATZ.dNicht,{zug:san})]};
  return{saetze:[fuell(x.t=='weg'?(H?SATZ.hWeg:SATZ.dWeg):x.t=='besetzt'?(H?SATZ.hBesetzt:SATZ.dBesetzt):(H?SATZ.hGesperrt:SATZ.dGesperrt),{zug:san,f:x.f,kein:KEIN[x.a]})]}}
 const [cp,f]=g,o=[fuell(entsch(cp)?(H?SATZ.hEntscheidend:SATZ.dEntscheidend):(H?SATZ.hKostet:SATZ.dKostet),{zug:san,cp:Wl.bauern(cp)})];
 const F=f?folgeVon(fen,zt,f.split(' ')):null;
 if(F?.san.length&&F.ergebnis.art!='nichts')o.push(F.ergebnis.satz);   // die Folge selbst zeigt das Brett (Spieler und Zug je Schritt)
 return F?{saetze:o,folge:F.san,ergebnis:F.ergebnis.art!='nichts'?F.ergebnis.satz:null}:{saetze:o}}

// Alles zu einer Stellung (Knoten-ID) aus den Daten D (unterschied.json): {merkmal, jetzt:[Satz], verwandte:[{…verwandte(), dortHier, hierDort}]}.
// dortHier/hierDort: {art:'auch'|'kostet'|'nicht', cp?, folge?:[SAN], saetze:[Satz]}. null, wenn die Daten nicht zur Stellung passen.
export function gruende(D,B,id){const S=stellungen(B),a=S.ix.get(id),E=a&&D?.[B.farbe]?.[epd(a.fen)];if(!E||E.z!=a.zt)return null;const k=kontext(B,id);
 const art=g=>g=='a'?'auch':g?.[0]=='n'?'nicht':'kostet';
 const grund=(fen,zt,g,wo,san)=>{if(g==null)return null;const x=grundSaetze(fen,zt,g,wo,san),o={art:art(g),saetze:x.saetze};
  if(typeof g[0]=='number')o.cp=g[0];if(x.folge)o.folge=x.folge;if(x.ergebnis)o.ergebnis=x.ergebnis;return o};
 const R=new Map((E.r||[]).map(r=>[r[0],r]));
 const verw=verwandte(B,id).map(v=>{const d=S.ix.get(v.id),r=R.get(d.zt);return{...v,dortHier:r?grund(a.fen,d.zt,r[1],'hier',d.zug):null,hierDort:r?grund(d.fen,a.zt,r[2],'dort',a.zug):null}});
 return{merkmal:E.m?merkmalSatz(k,E.m):null,jetzt:(E.j||[]).map(b=>jetztSatz(k,b)).filter(Boolean),verwandte:verw}}

// ---------- RU.3 Musterkarten: Erklärkette nach dem Zug und „Unterschied zeigen“. Sätze mit englischer SAN (Anzeige mit de()).
// Feste Sätze der Karte (RU.6: eine Liste für tools/stimme.mjs)
export const KARTE={
 frage:'Dein Zug. Welcher Zug setzt das Muster jetzt um?',
 richtig:'Richtig.',
 gesucht:'Gesucht war: {zug}.',
 auch:'{zug} geht hier auch. Das Muster ist aber: {soll}.',
 aehnlich:'{zug} ist der Zug aus einer ähnlichen Stellung.',
 dann:'So geht es weiter.',
 dannZug:'Dann kommt: {zug}.',
 zeige:'Sieht fast gleich aus, aber hier ist ein anderer Zug richtig.',
 dortZug:'Hier spielst du: {zug}.',
 zurueck:'Zurück zur Karte.',
 // RU.10: Urteil über den gespielten Zug (vor dem Abstand), was er zulässt, Spieler je Zug der Folge
 spielbar:'{zug} ist spielbar.',
 ungenau:'{zug} ist ungenau.',
 fehler:'{zug} ist ein Fehler.',
 laesst:'{zug} lässt du damit zu.',
 er:'Er spielt: {zug}.',
 du:'Du spielst: {zug}.',
};
const uci=m=>m.from+m.to+(m.promotion||'');
// Karte k (musterKarte aus baum.js) -> Knoten-ID der Kartenstellung und Gründe, nur wenn der Repertoire-Zug dort der Kartenzug ist
export function karteGruende(D,B,k){const id=finde(B,k.pfad.split(' ').filter(Boolean)),n=id&&B.K[id];
 if(!n?.e||!k.sollZug||norm(n.e.m)!=norm(k.sollZug))return{id,g:null};return{id,g:gruende(D,B,id)}}
// Die nächsten Züge der Zugfolge ab Index ab, je ein Grund aus warum.js (ohne belegbaren Grund: „Dann kommt …“)
export function folgeSaetze(k,ab=1){const o=[];for(let i=ab;i<k.folge.length;i++){const fen=i?k.folge[i-1].fen:k.fen,san=k.folge[i].san,nx=k.folge[i+2]?.san;
  o.push(Wa.satz(fen,san,Wa.bausteine(fen,san,nx?[nx]:[]).slice(0,2))||fuell(KARTE.dannZug,{zug:san}))}
 return o.length?[KARTE.dann,...o]:[]}
// Erklärkette nach dem Zug san auf der Karte k: {richtig, auch, merkmal, jetzt, gespielt, weiter, weiterAb, verwandte}.
// gespielt (nur bei falschem Zug): {art:'verwandte'|'auch', id?, saetze (Verwechslung, Abstand), folge?:[SAN] (ab der Stellung nach dem
// gespielten Zug), ergebnis?}; null = kein Beleg in den Daten (dann Urteil der Engine, erklaere). weiter[j] (j >= 1) gehört zu
// k.folge[weiterAb + j - 1].
export function musterKette(D,B,k,san){const {id,g}=karteGruende(D,B,k),m=san&&zugIn(k.fen,san),richtig=!!m&&norm(m.san)==norm(k.sollZug);
 const n=id&&B.K[id],S=g?stellungen(B):null;let gespielt=null;
 if(m&&!richtig){const v=g?.verwandte.find(v=>v.legalHier&&S.ix.get(v.id)?.zt==uci(m));
  if(v?.dortHier?.art=='auch'||(n?.e?.ok||[]).some(x=>norm(x)==norm(m.san)))gespielt={art:'auch',saetze:[fuell(KARTE.auch,{zug:m.san,soll:k.sollZug})]};
  else if(v){const h=v.dortHier;gespielt={art:'verwandte',id:v.id,ep:epd(S.ix.get(v.id).fen),hier:epd(k.fen),saetze:[fuell(KARTE.aehnlich,{zug:m.san}),...(h?.saetze.slice(0,1)||[])],...(h?.folge?{folge:h.folge,ergebnis:h.ergebnis||null}:{})}}}
 const jetzt=g?.jetzt||[],ab=jetzt.length?1:0;
 return{richtig,auch:gespielt?.art=='auch',merkmal:g?.merkmal||null,jetzt,gespielt,weiter:folgeSaetze(k,ab),weiterAb:ab,verwandte:g?.verwandte||[]}}
// „Unterschied zeigen“: die ersten n Verwandten der Kartenstellung, aus Sicht der Verwandten (das Brett zeigt sie):
// [{id, fen, zug, zt, felder, saetze}] – Unterschied, Zug dort, warum der Kartenzug dort nicht (oder auch) geht.
export function unterschiedZeigen(D,B,k,{n=MASS.karten}={}){const {id,g}=karteGruende(D,B,k);if(!g)return[];const S=stellungen(B),a=S.ix.get(id),E=D[B.farbe][epd(a.fen)],R=new Map((E.r||[]).map(r=>[r[0],r]));
 return g.verwandte.slice(0,n).map(v=>{const d=S.ix.get(v.id),U=unterschied(d,a,{seite:B.seite}),r=R.get(d.zt),gr=r&&r[2]!=null?grundSaetze(d.fen,a.zt,r[2],'hier',a.zug):null;
  const m=gr?.folge&&zugIn(d.fen,a.zt),o={id:v.id,fen:d.fen,zug:d.zug,zt:d.zt,felder:[...new Set(U.flatMap(x=>x.felder))],saetze:[KARTE.zeige,...U.map(x=>x.text),fuell(KARTE.dortZug,{zug:d.zug}),...(gr?.saetze.slice(0,m?1:9)||[])]};
  if(m){o.folge={start:m.after,m,san:gr.folge};o.ergebnis=gr.ergebnis}return o})}

// ---------- RU.10 Urteil über den gespielten Zug und Folge auf dem Brett
// R = Urteil aus widerlegung.js (urteilKurz: zug, cp, best.cp, urteil.t) -> {art:'auch'|'spielbar'|'ungenau'|'fehler', cp, saetze} | null.
// genau heißt hier „geht auch“ (ohne Fehlerton); fehler mit Abstand unter FEHLER_CP heißt ungenau. Abstand zum besten Zug ab AUCH_CP.
export function zugUrteil(R,soll){const t=R?.urteil?.t;if(!t||R.cp==null||!R.best)return null;const z=R.zug,v=Math.max(0,R.best.cp-R.cp);
 if(t=='genau')return{art:'auch',cp:v,saetze:[fuell(KARTE.auch,{zug:z,soll})]};
 const art=t=='geht'?'spielbar':!entsch(v)&&v<GRUND.FEHLER_CP?'ungenau':'fehler',ab=v<GRUND.AUCH_CP?null:fuell(entsch(v)?SATZ.hEntscheidend:SATZ.hKostet,{zug:z,cp:Wl.bauern(v)});
 return{art,cp:v,saetze:[fuell(KARTE[art],{zug:z}),ab].filter(Boolean)}}
// Schritte einer Folge ab start (SAN-Liste): [{fen (davor), san, seite:'a' (wer in start am Zug ist, also er nach deinem Zug)|'v', m, satz}];
// satz aus S (widerlegung.js) oder aus den Bausteinen am Brett (ohne Baustein keiner). Bricht beim ersten nicht spielbaren Zug ab.
export function schritteVon(start,sans,S=[]){const c=new Chess(start),a=c.turn(),o=[];
 for(let i=0;i<sans.length;i++){const fen=c.fen();let m;try{m=c.move(sans[i])}catch{break}const b=S[i]?null:Wl.bausteine(fen,m.san,null,false);
  o.push({fen,san:m.san,seite:m.color==a?'a':'v',m,satz:S[i]||(b.length?Wl.satz({fen,san:m.san,b}):null)})}return o}
// Sätze je Schritt: beim ersten Zug von ihm, wenn er etwas tut (nicht nur ein stiller Zug), was dein Zug zulässt und was sein Zug tut;
// sonst Spieler und Zug
const tut=s=>!!s.satz&&!s.satz.includes(Wl.FEST.still);
export const folgeTexte=S=>S.map((s,i)=>!i&&s.seite=='a'&&tut(s)?[fuell(KARTE.laesst,{zug:s.san}),s.satz]:[fuell(s.seite=='a'?KARTE.er:KARTE.du,{zug:s.san})]);

// ---------- RU.4 Übungen (Sparring, Kofferpacken, Zugkarten): Tipp in Stufen, Verwechslung nach falschem Zug, kurzer Unterschied
// nach dem richtigen Zug. Die Stellung wird über ihre EPD im Baum gefunden (Kofferpacken und Zugkarten kennen keinen Knoten).
// Feste Sätze (RU.6: eine Liste für tools/stimme.mjs); {zug} englische SAN, Anzeige mit de()
export const UEBUNG={
 tipp:'Woran erkennst du die Stellung?',
 figur:'Diese Figur zieht.',
 zug:'Gesucht ist: {zug}.',
 verwechselt:'{zug} ist der Zug aus einer ähnlichen Stellung.',
 dort:'Dort spielst du: {zug}.',
 aehnlich:'Ähnliche Stellung, dort spielst du: {zug}.',
};
// Knoten-ID der Stellung fen mit eigenem Zug (EPD; bei Zugumstellung zuerst der Knoten, dessen Zug soll ist), sonst null
export function knotenVon(B,fen,soll=null){const S=stellungen(B);S.ep??=S.liste.reduce((m,s)=>{const k=epd(s.fen);(m.get(k)||m.set(k,[]).get(k)).push(s);return m},new Map);
 const l=S.ep.get(epd(fen))||[];return(soll&&l.find(s=>s.zn==norm(soll))||l[0])?.id??null}
// Alles für eine Übungsstellung: {id, soll, merkmal, verwandte} (Gründe aus D) oder null, wenn die Stellung nicht im Baum steht
// oder die Daten nicht zu ihr passen. hilfe(...).stufen: Tipp in Stufen [{art:'merkmal'|'figur'|'zug', saetze, felder?, pfeil?}];
// ohne Merkmal beginnt der Tipp bei der Figur.
export function hilfe(D,B,fen,soll=null){if(!D||!B)return null;const id=knotenVon(B,fen,soll);if(!id)return null;const a=stellungen(B).ix.get(id);
 if(soll&&a.zn!=norm(soll))return null;const g=gruende(D,B,id),m=zugIn(a.fen,a.zt);if(!m)return null;
 const stufen=[g?.merkmal&&{art:'merkmal',saetze:[UEBUNG.tipp,g.merkmal]},{art:'figur',saetze:[UEBUNG.figur],felder:[m.from]},{art:'zug',saetze:[fuell(UEBUNG.zug,{zug:m.san})],felder:[m.from],pfeil:[m.from,m.to]}].filter(Boolean);
 const S=stellungen(B);return{id,soll:m.san,zt:a.zt,merkmal:g?.merkmal||null,verwandte:(g?.verwandte||[]).map(v=>({...v,zt:S.ix.get(v.id)?.zt,ep:S.ix.get(v.id)&&epd(S.ix.get(v.id).fen)})),stufen}}
// Nach einem falschen Zug san: ist er der Zug einer Verwandten (hier spielbar)? {art:'auch'|'verwandte', id, zug, dortZug, saetze, felder,
// folge?:[SAN] (ab der Stellung nach dem gespielten Zug), ergebnis?}. art 'auch': geht hier auch (Abstand klein oder in ok).
// Sätze: Verwechslung, der Unterschied (höchstens zwei), dann der Grund (dortHier). null = kein Zug einer Verwandten.
export function verwechslung(H,fen,san){if(!H)return null;const m=zugIn(fen,san);if(!m||norm(m.san)==norm(H.soll))return null;
 const v=H.verwandte.find(v=>v.legalHier&&v.zt==uci(m));if(!v)return null;
 const U=(v.unterschied||[]).slice(0,2),h=v.dortHier,o={id:v.id,ep:v.ep,zug:m.san,dortZug:v.zug,felder:[...new Set(U.flatMap(x=>x.felder))]};
 if(h?.art=='auch')return{...o,art:'auch',saetze:[fuell(UEBUNG.verwechselt,{zug:m.san}),fuell(SATZ.hAuch,{zug:m.san})]};
 return{...o,art:'verwandte',saetze:[fuell(UEBUNG.verwechselt,{zug:m.san}),...U.map(x=>x.text),...(h?.saetze.slice(0,1)||[])],...(h?.folge?{folge:h.folge,ergebnis:h.ergebnis||null}:{})}}
// Nach dem richtigen Zug: ein kurzer Hinweis auf den Unterschied zur nächsten Verwandten [Satz, Unterschied] oder null
export function kurzUnterschied(H){const v=H?.verwandte.find(v=>v.unterschied?.length);return v?[fuell(UEBUNG.aehnlich,{zug:v.zug}),v.unterschied[0].text]:null}
// Höchstens einmal je Stellung und Tag (Merker im Lernstand: stand.ru = {d: Tag, s: [Schlüssel]}). true = jetzt sagen (und gemerkt).
export function kurzFaellig(stand,schluessel,tag){if(!stand)return true;const r=stand.ru??={};if(r.d!==tag){r.d=tag;r.s=[]}if(r.s.includes(schluessel))return false;r.s.push(schluessel);return true}

// ---------- RU.5 Zwillinge üben: zwei oder drei Stellungen, die man verwechselt (oder verwechseln kann), im Wechsel mit Zugfrage.
// Die Tabelle im Lernstand führt baum.js (zwMerken, zwDurchgang, zwOffen), weil die App baum.js fest lädt; hier nur, was den Baum
// und unterschied.json braucht. Paare tragen EPDs, keine Knoten-IDs (die ändern sich mit jeder neuen repertoire.json).
// Feste Sätze (RU.6: eine Liste für tools/stimme.mjs); {zug} englische SAN, Anzeige mit de()
export const ZW={
 start:'Zwei Stellungen, die fast gleich aussehen. In jeder gehört ein anderer Zug.',
 trio:'Drei Stellungen, die fast gleich aussehen. In jeder gehört ein anderer Zug.',
 frage:'Dein Zug. Welcher Zug gehört in diese Stellung?',
 richtig:'Richtig.',
 falsch:'Gesucht war: {zug}.',
 unterschied:'Der Unterschied:',
 wechsel:'Jetzt beide Stellungen im Wechsel.',
 hier:'Hier spielst du: {zug}.',
 sicher:'Fehlerfrei. Das Paar sitzt jetzt sicher.',
 morgen:'Fehlerfrei. Morgen kommt das Paar noch einmal.',
 mitTipp:'Mit Tipp gelöst. Das Paar kommt wieder.',
 fehler:'Noch nicht fehlerfrei. Das Paar kommt bald wieder.',
 fehlt:'Diese Stellungen stehen nicht mehr im Repertoire.',
 // Kopf der Auswahl (baum.js zwillingWahl)
 keine:'Für diese Farbe sind keine ähnlichen Stellungen gefunden.',
 offen:'Zuerst die Stellungen, die du verwechselt hast.',
 neu:'Noch keine Verwechslung. Hier sind die Stellungen, die sich am meisten ähneln.',
};
export const zwSchluessel=(farbe,a,b)=>[farbe,...[a,b].sort()].join('|');
// Stellung (Eintrag aus stellungen(B)) zu einer EPD oder null
export function zwStellung(B,e){const id=knotenVon(B,e+' 0 1');return id?stellungen(B).ix.get(id):null}
// Paare mit der größten Nähe, auch ohne eigene Verwechslung: nur die Stellungen der Musterkarten (bewusst gelernt; über den ganzen
// Baum dauert es Sekunden). Nur Verwandte, deren Zug hier spielbar ist und hier etwas kostet (sonst ist es keine Verwechslung).
// [{schluessel, farbe, a, b, naehe}] nach Nähe absteigend, am Baum zwischengespeichert.
export function zwKandidaten(D,B,{n=Infinity}={}){if(!D)return[];const S=stellungen(B);if(!S.zw){const o=new Map;
  for(const s of S.liste)if(s.karte){const g=gruende(D,B,s.id);for(const v of g?.verwandte||[]){if(!v.legalHier||!v.dortHier||v.dortHier.art=='auch')continue;
   const a=epd(s.fen),b=epd(S.ix.get(v.id).fen),k=zwSchluessel(B.farbe,a,b);if(!o.has(k)||o.get(k).naehe<v.naehe)o.set(k,{schluessel:k,farbe:B.farbe,a,b,naehe:v.naehe})}}
  S.zw=[...o.values()].sort((x,y)=>y.naehe-x.naehe||(x.schluessel<y.schluessel?-1:1))}
 return S.zw.slice(0,n)}
// Die Stellungen einer Übung: das Paar, dazu als Trio die dritte Stellung eines weiteren offenen Paars derselben Farbe, das eine der
// beiden teilt (offen: Liste aus baum.js zwOffen). [{id, fen, zug, zt, ep}] oder null, wenn eine Stellung nicht mehr im Baum steht.
export function zwGruppe(B,paar,offen=[]){const [farbe,a,b]=paar.split('|');if(farbe!=B.farbe)return null;const eps=[a,b];
 const dritt=offen.find(p=>p.schluessel!=paar&&p.f==farbe&&(eps.includes(p.a)!=eps.includes(p.b)));if(dritt)eps.push(eps.includes(dritt.a)?dritt.b:dritt.a);
 const o=[];for(const e of eps){const s=zwStellung(B,e);if(!s){if(o.length<2)return null;continue}o.push({id:s.id,fen:s.fen,zug:s.zug,zt:s.zt,ep:e,s})}
 return o.length>=2?o:null}
// Der Unterschied der beiden ersten Stellungen in einem Satz (das Wichtigste zuerst) mit seinen Feldern, oder null
export function zwUnterschied(B,G){const u=unterschied(G[0].s,G[1].s,{seite:B.seite,max:1})[0];return u?{text:u.text,felder:u.felder}:null}

// ---------- RU.6 Hörbar: alle Sätze dieser Schicht (RU.1 bis RU.5 und RU.10) als Bausteine für tools/stimme.mjs
// ru6Texte(D, R) -> jeder Text, den Musterkarten, Tipp, Verwechslung, kurzer Unterschied und Zwillinge aus den Daten bilden können, so wie
// die App ihn sagt (Züge deutsch). D = unterschied.json, R = repertoire.json. Dazu die Abstände, die das Urteil der Engine (zugUrteil) nennen kann. Nicht dabei: Sätze aus der Widerlegung einer Engine-Folge
// (ctx.widerlege, widerlegung.js) und aus erklaere (eigene Satzlisten). Dauer über das ganze Repertoire: etwa eine halbe Minute.
const BEISPIEL='Nf3';
export function ru6Texte(D,R){const o=new Set,roh=t=>{if(t)o.add(t)},add=t=>{if(t)o.add(de(t))},alle=l=>l.forEach(add);
 for(const T of [SATZ,KARTE,UEBUNG,ZW])for(const t of Object.values(T))if(!/\{(?!zug\}|soll\})/.test(t))add(fuell(t,{zug:BEISPIEL,soll:BEISPIEL}));
 roh(ZW_OHNE);
 for(let cp=GRUND.AUCH_CP;cp<Wl.K.LAGE_ENTSCHIEDEN_CP;cp+=10)add(fuell(SATZ.hKostet,{zug:BEISPIEL,cp:Wl.bauern(cp)}));
 // von einer Folge sagt folgeTexte nur beim ersten Zug mehr als Spieler und Zug (die stehen schon oben als Vorlage); Zugumstellungen
 // und Paare in beiden Richtungen führen oft zur selben Folge
 const schon=new Set,erster=(start,sans)=>{const k=start+'|'+sans?.[0];if(!sans?.length||schon.has(k))return;schon.add(k);alle(folgeTexte(schritteVon(start,sans.slice(0,1))).flat())};
 for(const farbe of ['weiss','schwarz']){const B=baum(R,farbe),S=stellungen(B);
  // Musterkarten (RU.3, RU.10): Kartentext, die Zugfolge mit Gründen, „Unterschied zeigen“ samt erstem Zug der Folge
  for(const k of B.muster.map(m=>musterKarte(B,m))){roh(k.t);roh(k.x);roh(k.f);roh('Das Muster: '+k.t);alle(folgeSaetze(k,0));
   for(const u of unterschiedZeigen(D,B,k)){alle(u.saetze);add(u.ergebnis);if(u.folge)erster(u.folge.start,u.folge.san)}}
  // jede Stellung mit eigenem Zug (RU.3 bis RU.5): Merkmal, jetzt, der Unterschied in beide Richtungen (Zwillinge ordnen das Paar nach
  // EPD), die Verwechslung mit Grund, Ergebnis und erstem Zug der Folge
  for(const a of S.liste){const g=gruende(D,B,a.id);if(!g)continue;add(g.merkmal);alle(g.jetzt);
   for(const v of g.verwandte){const d=S.ix.get(v.id);for(const [x,y] of [[a,d],[d,a]])for(const max of [1,3])alle(unterschied(x,y,{seite:B.seite,max}).map(u=>u.text));
    const h=v.dortHier,m=h?.folge&&v.legalHier&&zugIn(a.fen,d.zt);if(h&&v.legalHier){add(h.saetze[0]);add(h.ergebnis)}if(m)erster(m.after,h.folge)}}}
 return[...o]}
// Bausteine für die Stimme, wie voice.js segments() sie sucht: steht ein Zug am Satzanfang, der Rest des Satzes (die Zugansage kommt aus
// dem Paket zuege), sonst der ganze Satz. Aufruf in tools/stimme.mjs unter wiring; nach jeder neuen repertoire.json oder unterschied.json
// neu vertonen.
export const bausteineVon=t=>sentences(t).map(s=>{const m=moveParts(s);return m?s.slice(m.len).replace(/^[\s.,:!?]+/,''):s}).filter(Boolean);
export const RU6_SAETZE=(D,R)=>[...new Set(ru6Texte(D,R).flatMap(bausteineVon))];
