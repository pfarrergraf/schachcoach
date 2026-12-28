// Repertoire: Stellung wiedererkennen und unterscheiden (PLAN.md, Abschnitt 17; Format und Maß: docs/unterschied.md).
// Reine Funktionen ohne DOM, Speicher und Engine. Eingabe ist ein Baum aus baum.js (`Bm.baum(daten,farbe)`).
// verwandte(B,id) -> die nächsten Stellungen mit fast gleichem eigenen Aufbau, in denen das Repertoire einen anderen Zug vorsieht,
// unterschied(hier,dort) -> der sichtbare Unterschied als Liste von Feldern mit einem Satz je Eintrag (höchstens drei).
import {Chess} from './chess.js';
import {positionen} from './baum.js';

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
  o.push({id,fen:p.fen,pfad:p.pfad,ply:p.ply,zug:n.e.m,zt,ok:(n.e.ok||[]).map(norm),b,letzt,eig:codes(b,ich),geg:codes(b,er),bau:[...codes(b,'w',true),...codes(b,'b',true)].sort((x,y)=>x-y),
   karte:karten.has(p.pfad.join(' ')),sys:n.s})}
 const ix=new Map(o.map(x=>[x.id,x]));return B.ru={liste:o,ix}}

// Nähe zweier vorbereiteter Stellungen: {naehe, eigen, gegner, bauern, pfad}; null, wenn der eigene Aufbau zu verschieden ist
export function naehe(a,b,{min=0}={}){const eigen=jac(a.eig,b.eig);if(eigen<min)return null;const gegner=jac(a.geg,b.geg),bauern=jac(a.bau,b.bau),pfad=praefix(a.pfad,b.pfad)/Math.max(a.ply,b.ply,1);
 const n=MASS.eigen*eigen+MASS.gegner*gegner+MASS.bauern*bauern+MASS.pfad*pfad;return{naehe:n,eigen,gegner,bauern,pfad}}

// Zug als Von-Nach (e2e4, e7e8q) in einer anderen Stellung spielbar? (SAN allein genügt nicht: Sbd2 hier ist dort vielleicht Sd2)
const legal=(fen,zt)=>{if(!zt)return null;try{return new Chess(fen).move({from:zt.slice(0,2),to:zt.slice(2,4),promotion:zt[4]}).san}catch{return null}};
// Die nächsten Verwandten einer Stellung (Knoten-ID): anderer Repertoire-Zug, eigener Aufbau fast gleich (Nähe ≥ minNaehe).
// Auswahl: zuerst bis zu `karten` Musterkarten mit Nähe ≥ minKarte, dann die nächsten übrigen; je Zug der Verwandten nur eine Stellung
// (sonst füllen Geschwister mit demselben Zug die Liste; gleicher Zug = gleiches Von- und Nach-Feld;
// derselbe SAN-Text gilt ebenfalls als gleicher Zug, weil der Lernende ihn nicht unterscheiden kann). legalHier = Zug der Verwandten ist hier spielbar (Verwechslung möglich),
// legalDort = Zug von hier ist dort spielbar.
export function verwandte(B,id,{n=MASS.n}={}){const S=stellungen(B),a=S.ix.get(id);if(!a)return[];const alle=[];
 for(const b of S.liste){if(b===a||b.zt==a.zt||norm(b.zug)==norm(a.zug))continue;const z=naehe(a,b,{min:MASS.minEigen});if(z&&z.naehe>=MASS.minNaehe)alle.push({id:b.id,zug:b.zug,...z,karte:b.karte})}
 alle.sort((x,y)=>y.naehe-x.naehe||x.id.localeCompare(y.id));const o=[],zuege=new Set,nimm=v=>{const k=S.ix.get(v.id).zt;if(o.length>=n||zuege.has(k))return;zuege.add(k);o.push(v)};
 for(const v of alle)if(v.karte&&v.naehe>=MASS.minKarte&&o.length<MASS.karten)nimm(v);
 for(const v of alle)nimm(v);
 return o.map(v=>{const d=S.ix.get(v.id);return{...v,legalHier:!!legal(a.fen,d.zt),legalDort:!!legal(d.fen,a.zt),unterschied:unterschied(a,d,{seite:B.seite})}})}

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
