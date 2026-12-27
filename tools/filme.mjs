// Drehbücher für die Videos: zwei „Bücher“, London-System (Weiß) und Caro-Kann (Schwarz). Nur für tools/film.mjs, nicht Teil der App.
// Quellen: „Zeig mir“-Folgen, Lektionsrunden (umgebaut von runde()), Lichess-Aufgaben (CC0) und Meisterpartien. Bewertungen: filme-wert.json {fen:[cp Weiß, Tiefe, bester Zug, cp Zweitbester]}.
// Zugzeichen entstehen aus den Bewertungen, nie von Hand (tests/filme.test.mjs).  node tools/filme.mjs [id …] druckt die Drehbücher.
import fs from 'fs';import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';import {FOLGEN,bilder} from '../folgen.js';import {de} from '../explain.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url)));
export const WERT={...lies('../folgen-wert.json'),...(fs.existsSync(new URL('filme-wert.json',import.meta.url))?lies('filme-wert.json'):{})};
const g=c=>100/(1+Math.exp(-.00368208*c)),PW={p:1,n:3,b:3,r:5,q:9,k:0},M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
export const verlust=m=>{const a=WERT[m.before],b=WERT[m.after];return a&&b?(m.color=='w'?1:-1)*(g(a[0])-g(b[0])):0};
// Zeichen zu einem Zug: Fehler nach Verlust, „!“ für den einzigen guten Zug, „!!“ wenn er dazu Material anbietet
export function zeichen(m,vor){const a=WERT[m.before],b=WERT[m.after];if(!a||!b)return'';const s=m.color=='w'?1:-1,v=verlust(m);if(v>=5)return v>=15?'??':v>=10?'?':'?!';
 if(m.san.endsWith('#'))return'!';if(a[3]==null||m.lan!=a[2]||s*(g(a[0])-g(a[3]))<10)return'';if(vor?.captured&&m.captured&&vor.to==m.to)return'';
 if(m.captured&&(PW[m.captured]>=PW[m.piece]||!new Chess(m.before).attackers(m.to,m.color=='w'?'b':'w').length))return'';
 const c=new Chess(m.after),n=c.moves({verbose:true}).filter(x=>x.to==m.to),opfer=PW[m.piece]-(m.captured?PW[m.captured]:0)>=2&&n.length&&!c.attackers(m.to,m.color).length;return opfer&&s*b[0]>=150?'!!':'!'}
// Pfeile aus dem Text: die gezogene (oder im Text genannte) Figur auf genannte Felder, die sie wirklich angreift
const FIG={Läufer:'b',Turm:'r',Dame:'q',Springer:'n',Bauer:'p',Bauern:'p',König:'k'},FK={S:'n',L:'b',T:'r',D:'q',K:'k'};
function pfeile(c,last,text,side,frage){if(!last)return'';const o=[],lp=c.get(last.to)?.type,f=[...text.matchAll(/(\.\.\.)?([SLTDK]x?)?(?<![a-zäöü])([a-h][1-8])(?![\d])/g)].filter(m=>m[2]?FK[m[2][0]]==lp:!m[1]).map(m=>m[3]).filter(z=>z!=last.from&&(!frage||c.get(z))),src=new Set([last.to]);
 for(const m of text.matchAll(/(Läufer|Turm|Dame|Springer|Bauern?) ([a-h][1-8])/g))if(c.get(m[2])?.type==FIG[m[1]]&&(frage||c.get(m[2]).color==last.color))src.add(m[2]);
 for(const z of new Set(f))for(const q of src){const p=c.get(q);if(p&&q!=z&&c.attackers(z,p.color).includes(q)&&c.get(z)?.color!=p.color&&o.length<3)o.push(q+z+(p.color==side?'':'r'))}return o.join(' ')}
const ZAHL=/^(Zweite|Dritte|Vierte) (Runde|Möglichkeit)[.:]\s*/;
const ERSATZ=[[/ \(zweite Runde\)/,''],['Derselbe Plan wie in der ersten Runde, nur hat er ein Tempo für ...Dc7 verbraucht.','Der Springer will nach f5 oder g6, zu deinem Läufer.'],[' Wie es weitergeht, übst du in der Lektion zum Springer e7-f5.',''],['Damit entsteht die Struktur dieser Lektion.','Damit entsteht die Carlsbader Struktur.'],
 [' Diese Lektion deckt nur 3.Sc3 ab. Gegen den Vorstoß 3.e5, den Abtausch 3.exd5 und 2.Sf3 gibt es eigene Lektionen.',''],['Dein Lieblingszug gegen 1.e4: Bereite','Bereite'],['Im Netz liest man: jetzt sofort Db3 gegen b7. Ist das eine Falle für ihn oder für dich?','Viele greifen hier sofort mit Db3 den Bauern b7 an. Was ist genauer?']];
const glatt=t=>ERSATZ.reduce((t,[a,b])=>t.replace(a,b),t||'');
export const laenge=F=>bilder(F).reduce((s,b)=>s+(b.text?b.text.length/14+(b.frage?2.8:1.2):b.neben?0:1.35),0);
// Zeichen in eine Zugfolge setzen; nur: bloß Fehlzeichen
const zeichne=(fen,z,nur)=>{const c=new Chess(fen);let l;return z.split(' ').filter(Boolean).map(s=>{const m=c.move(s),q=zeichen(m,l);l=m;return m.san+(nur&&!q.includes('?')?'':q)}).join(' ')};
// Eine Lektionsrunde 'lektion.k' als Kapitel. intro: Satz am Anfang, stumm: so viele Halbzüge ohne Text, fragen/fehler: Höchstzahl, bis: letzter Halbzug, ende: anderer Schluss, t: {Halbzugnummer: Text}
function runde(key,{intro,stumm=6,fragen=3,fehler=2,bis=999,ende,t={},kap='Die Idee',min=26,schluss=true,nur,bei}){
 const[id,k]=key.split('.'),L=LESSONS.find(l=>l.id==id),A=+k?[].concat(L.alt)[k-1]:{line:L.line,at:0,intro:L.idea,end:L.end},vor=L.line.slice(0,A.at).map(M),Z=A.line.slice(0,bis-A.at),T=[];
 // Fehlzüge und Fragen auswählen
 const c=new Chess();vor.forEach(z=>c.move(z));const info=Z.map((x,i)=>{const fen=c.fen(),letzter=c.history({verbose:true}).at(-1),w=Object.entries(x.w||{}).map(([z,[text,folge]])=>{const d=new Chess(fen),m=d.move(z);return{z:m.san,v:verlust(m),text:glatt(text),folge:zeichne(d.fen(),folge||'',1)}}).filter(w=>w.v>=5&&w.text&&(!nur||nur.includes(w.z))),m=c.move(M(x));return{x,i,w,m,q:glatt(t['q'+(A.at+i)]??x.q),t:glatt(t[A.at+i]??(Array.isArray(x)?x[1]:x.t)),mark:zeichen(m,letzter)}});
 const fw=info.flatMap(n=>n.w.map(w=>({n,w}))).sort((a,b)=>b.w.v-a.w.v).slice(0,fehler);for(const n of info)n.w=fw.filter(f=>f.n==n).map(f=>f.w).sort((a,b)=>a.v-b.v);
 const punkte=n=>(n.w.length?20:0)+(/Falle|schnappt|Vorsicht/.test(n.q)?6:0)+(n.mark.startsWith('!')?5:0)+(n.m.color==L.side?1:0)+n.i/100;
 const fq=new Set(info.filter(n=>n.q&&(n.w.length||A.at+n.i>=stumm-1)).sort((a,b)=>punkte(b)-punkte(a)).slice(0,fragen));
 // bei: Zug, nach dem die Einleitung kommt (die Stellung muss zum Satz passen); das Video beginnt dann höchstens drei Halbzüge davor
 const alle=[...vor,...Z.map(M)],ab=Math.max(0,A.at-4),bp=bei?alle.indexOf(bei,ab)+1:0;if(bei&&!bp)throw Error(`${key}: ${bei} kommt nicht vor`);const halt=info.find(n=>n.w.length||fq.has(n)),s0=Math.max(ab,Math.min(bp-3,halt?A.at+halt.i:999)),v0=Math.min(s0,A.at);
 // Schreiben
 let lauf='',K={k:kap,s:alle.slice(0,s0).join(' '),z:[]};T.push(K);const ganz=i=>[...vor,...Z.slice(0,i).map(M)].join(' '),spuel=()=>{if(lauf){K.z.push([lauf.trim(),'']);lauf=''}};
 const d=new Chess(),sag=()=>{if(intro){spuel();K.z.push(intro);intro=''}};if(!bp)sag();vor.slice(0,v0).forEach(z=>d.move(z));for(let i=v0;i<vor.length;i++){lauf+=' '+zeichne(d.fen(),vor[i]);d.move(vor[i]);if(i+1==bp)sag()}
 for(const n of info){if(A.at+n.i<s0){d.move(M(n.x));continue}if(fq.has(n)){spuel();K.z.push(['',n.q,{q:1,a:pfeile(d,d.history({verbose:true}).at(-1),n.q,L.side,1)}])}
  if(n.w.length){spuel();for(const w of n.w)T.push({k:'Hier darfst du nicht hineintappen',s:ganz(n.i),z:[[`${w.z}${w.v>=15?'??':w.v>=10?'?':'?!'} ${w.folge}`.trim(),w.text,{v:1}]]});T.push(K={k:'So geht es richtig',s:ganz(n.i),z:[]})}
  const m=d.move(M(n.x));lauf+=` ${m.san}${n.mark}`;if(n.t&&(n.mark.includes('?')||A.at+n.i>=stumm&&n.t.length>min)){K.z.push([lauf.trim(),n.t,{a:pfeile(d,m,n.t,L.side)}]);lauf=''}if(A.at+n.i+1==bp)sag()}
 spuel();const e=ende??glatt(A.end);if(e)schluss?T.push({k:'Merksatz',s:ganz(Z.length),z:[['',e]]}):K.z.push(e);return T}
const LON='London-System',CARO='Caro-Kann';
// Zug, nach dem die Einleitung einer Runde gesprochen wird; ohne Eintrag steht sie am Anfang und kündigt nur an
const BEI={'film-l-sd7':['Nd7'],'film-l-ld6':[,'Nbd2'],'film-l-c3db6b':['Qb3','Qc1'],'film-l-b2b':['Qb6','dxc5'],'film-l-tausch-b3':['Qb3'],'film-l-sb5b':['Nb5'],'film-l-sb5c':['Nc3'],'film-l-modern':['Nc3'],'film-l-modern2':['Nc3'],'film-l-c4b3':['Qc2'],'film-l-sc6b':['Bf5','b5'],'film-l-lf5b':['Nc3'],'film-l-lf5c':['c4','c5'],'film-l-cxd4b':['c3','Bd3'],'film-l-g6b':['Be2','h3'],'film-l-geschenk2':['Kg6'],'film-l-geschenk3':['h4'],'film-l-hlinie2':['Ne5'],'film-l-sturm2':['f4'],'film-c-ld3tausch':['e6'],'film-c-h4':['h4'],'film-c-c3':['c3'],'film-c-c4zug':['Be3'],'film-c-sf5':['Bg4'],'film-c-f4':['Bf5'],'film-c-a6':['Bf4'],'film-c-fantasy3':['Bd3','e6'],'film-c-neben':[,'d5'],'film-c-zweimatt':['Nxe4'],'film-c-zweie5':['Nf6'],'film-c-zweilh5':['h3'],'film-c-m-db3':[,'Bf5'],'film-c-m-c5':[,'e6'],'film-c-m-db6':[,'Qb6'],'film-c-m-db6b':['Bf4'],'film-c-m-sf5':[,'Nge7']};
// Video aus einer oder mehreren Runden; kürzt Nebensätze, bis es in ein Kurzvideo (höchstens drei Minuten) passt
function R(id,keys,titel,kurz,intro,o={}){keys=[].concat(keys);intro=[].concat(intro);const L=LESSONS.find(l=>l.id==keys[0].split('.')[0]);let F;for(const min of[26,38,50,62,75]){F={id,buch:L.side=='w'?LON:CARO,side:L.side,titel,kurz,teile:keys.flatMap((k,i)=>runde(k,{min,intro:intro[i],kap:i?'Zweite Variante':'Die Idee',schluss:i==keys.length-1,...(keys.length>1?{fragen:2,fehler:1}:{}),...o,bei:BEI[id]?.[i],...(i<keys.length-1?{ende:undefined}:{}),...(o[k]||{})}))};if(laenge(F)<=150)break}return F}
// Freie Drehbücher: Schritte wie in folgen.js, Zeichen und fehlende Pfeile kommen von selbst dazu
function frei(id,buch,titel,kurz,teile,quelle){const side=buch==LON?'w':'b';let c=new Chess();for(const T of teile){if(T.fen||T.s!=null){c=new Chess(T.fen);(T.s||'').split(' ').filter(Boolean).forEach(z=>c.move(z))}
  T.z=T.z.map(x=>{const[z,t,e={}]=typeof x=='string'?['',x]:x,s=z?z.split(' ').map(san=>{const v=c.history({verbose:true}).at(-1),m=c.move(san);return m.san+zeichen(m,v)}).join(' '):'';return[s,t,{...e,a:e.a??(T.k=='Merksatz'?'':pfeile(c,c.history({verbose:true}).at(-1),t,side,e.q))}]})}
 return{id,buch,side,titel,kurz,teile,quelle}}
const AUFG=lies('filme-aufgaben.json');
// Drei Aufgaben je Video: [Id, Text zur Stellung, Text zum Fehler des Gegners, Frage, [Züge, Text] …]
function taktik(id,buch,titel,kurz,merk,...A){const T=A.map(([nr,vor,fehler,frage,...l],i)=>({k:`Aufgabe ${i+1} von ${A.length}`,fen:AUFG[nr].fen,z:[vor,[AUFG[nr].z.split(' ')[0],fehler],['',frage,{q:1}],...l]}));T.push({k:'Merksatz',z:[merk]});return frei(id,buch,titel,kurz,T,'Aufgaben '+A.map(a=>a[0]).join(', ')+' aus der freien Lichess-Datenbank (CC0)')}
const partie=(id,buch,titel,kurz,merk,...T)=>frei(id,buch,titel,kurz,[...T.map(([k,...z])=>({k,z})),{k:'Merksatz',z:[merk]}],'Partie aus der Sammlung von pgnmentor.com, Kommentare selbst geschrieben');
// Notation unter dem Brett: die letzten drei Zugpaare, der aktuelle Zug fett (HTML)
export function zugZeile(h){const n=m=>+m.before.split(' ')[5],ab=h.length?n(h.at(-1))-2:0,o=[];for(const[i,m]of h.entries()){if(n(m)<ab)continue;const s=de(m.san),z=m.color=='w'?`${n(m)}.\u00a0`:!o.length?`${n(m)}…\u00a0`:'';o.push(z+(i==h.length-1?`<b>${s}</b>`:s))}return o.join(' ')}
const alt=(id,buch,titel)=>{const F=FOLGEN.find(f=>f.id==id);return{...F,buch,titel}};
import {londonFilme} from './filme-london.mjs';import {caroFilme} from './filme-caro.mjs';
const H={R,taktik,partie,frei,alt,LON,CARO};
export const FILME=[londonFilme(H),caroFilme(H)].flatMap(b=>b.map((F,i)=>({...F,nr:i+1,von:b.length})));
if(process.argv[1]?.endsWith('filme.mjs')){const w=process.argv.slice(2);for(const F of FILME.filter(f=>!w.length||w.includes(f.id))){console.log(`\n## ${F.nr} ${F.id} | ${F.titel} | ${laenge(F).toFixed(0)} s`);for(const T of F.teile)console.log(`[${T.k}]${T.fen?' '+T.fen:''} `+T.z.map(x=>typeof x=='string'?`{${x}}`:`${x[0]}${x[2]?.m||''} ${x[1]?`{${x[1]}}`:''}${x[2]?.a?` <${x[2].a}>`:''}`).join(' '))}
 console.log('\n'+FILME.length+' Filme, '+FILME.reduce((s,F)=>s+laenge(F),0).toFixed(0)+' s, über 175 s:',FILME.filter(F=>laenge(F)>175).map(F=>F.id).join(' '))}
