// Erzeugt begleiter.json (Einträge des Eröffnungsbegleiters je eigener Stellung) und begleiter-wert.json (Stockfish-Werte).
// Quelle: repertoire.json (Baum, nur gelesen), tools/begleiter-notizen.json (gegnerplan, plaene nach Brettmustern).
// Nur fehlende Werte werden gerechnet, entfallene fliegen raus; das Gate rechnet nichts neu.
//   node tools/begleiter.mjs                 # rechnet fehlende Werte mit $HOME/.local/bin/stockfish (oder $STOCKFISH)
//   node tools/begleiter.mjs --ohne-engine   # bricht ab, wenn ein Wert fehlt
// Format und Einbau: docs/begleiter.md. Schlüssel und Regeln kommen aus begleiter.js (epd, region, ueblich, bausteine, KONST).
import fs from 'fs';import os from 'os';import {Chess} from '../chess.js';import {baum,positionen} from '../baum.js';
import * as Bg from '../begleiter.js';

const U=p=>new URL('../'+p,import.meta.url),lies=p=>JSON.parse(fs.readFileSync(U(p),'utf8'));
const OHNE=process.argv.includes('--ohne-engine'),K=Bg.KONST,A=Bg.AUFBAUTEN[0];
const B=baum(lies('repertoire.json'),A.farbe),G=Bg.begleiter(B,null,A.id),P=positionen(B),NOT=lies('tools/begleiter-notizen.json');
const WP='begleiter-wert.json',W=fs.existsSync(U(WP))?lies(WP):{};
const sanVon=(fen,z)=>new Chess(fen).move(z).san;
const uciSan=(fen,pv,n=99)=>{const c=new Chess(fen),o=[];for(const u of pv.slice(0,n)){try{o.push(c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)}catch{break}}return o};
const nach=(fen,san)=>{const c=new Chess(fen);c.move(san);return c.fen()};

// Eigene Stellungen der Region (Weiß am Zug, Halbzug ≤ bis) und Vorgänger je Knoten (alle Gegnerkanten im Baum, auch Zugumstellungen)
const eigene=[...G.region].filter(id=>B.K[id].e&&P.get(id).ply<=A.bis&&P.get(id).ply%2==0)
 .sort((a,b)=>P.get(a).ply-P.get(b).ply||P.get(a).pfad.join(' ').localeCompare(P.get(b).pfad.join(' ')));
const vorg=new Map;for(const [q,n] of Object.entries(B.K))for(const k of n.g||[])if(k.n){if(!vorg.has(k.n))vorg.set(k.n,[]);vorg.get(k.n).push([q,k])}

// Linie aus dem Baum (ohne Korrektur): eigener Zug, häufigste Antwort, … höchstens 2·LINIE_EIGENE−1 Halbzüge, endet mit eigenem Zug.
// zugVon(id) liefert den eigenen Zug (Baum oder besserer Zug); nach einem ersetzten Zug endet die Linie.
function linie(id,zugVon){const o=[],ids=[];let cur=id,fen=P.get(id).fen;
 for(;;){const n=B.K[cur],z=zugVon(cur);o.push(z);ids.push(cur);if(o.length>=2*K.LINIE_EIGENE-1||z!=sanVon(fen,n.e.m)||!n.e.n)break;
  const nx=B.K[n.e.n],u=Bg.ueblich(nx),k=u&&nx.g.find(x=>x.m==u.m);if(!k?.n||!B.K[k.n].e)break;
  fen=nach(fen,z);const a=sanVon(fen,u.m);o.push(a);fen=nach(fen,a);cur=k.n}
 return{sans:o,ids}}

// ---------- Stockfish: je Stellung {t Tiefe, l [[san, cp]] beste Züge, z? [san, cp] Baumzug außerhalb l, f [cp aus Sicht von Weiß nach Freizug, Tiefe, pv] | 0}
const tiefe=id=>B.K[id].lu?K.TIEFE_LUECKE:K.TIEFE_DROHUNG;
const brauche=new Set;for(const id of eigene)for(const x of linie(id,c=>sanVon(P.get(c).fen,B.K[c].e.m)).ids)brauche.add(x);
const fehlt=[...brauche].filter(id=>{const w=W[Bg.epd(P.get(id).fen)];return!w||w.t<tiefe(id)});
if(fehlt.length){if(OHNE)throw new Error(fehlt.length+' Stellungen ohne Wert (ohne --ohne-engine aufrufen)');
 const {pool}=await import('./engine.mjs');const n=Math.min(4,Math.max(1,Math.floor(os.availableParallelism?.()/4||1)));
 const E=await pool(n,{exe:process.env.STOCKFISH||os.homedir()+'/.local/bin/stockfish',threads:4,hash:512});
 console.log('Stockfish:',fehlt.length,'Stellungen mit',n,'×4 Fäden');
 await Promise.all(fehlt.map(async id=>{const fen=P.get(id).fen,t=tiefe(id),r=await E.analyse(fen,{depth:t,multi:8});
  const w={t:Math.min(...r.map(x=>x.depth)),l:r.map(x=>[uciSan(fen,x.pv,1)[0],x.cp])},bz=sanVon(fen,B.K[id].e.m);
  if(!w.l.some(x=>x[0]==bz)){const [s]=await E.analyse(nach(fen,bz),{depth:t-1});w.z=[bz,-s.cp];w.t=Math.min(w.t,s.depth+1)}
  const nf=Bg.nullzug(fen);if(nf){const [s]=await E.analyse(nf,{depth:t});w.f=[-s.cp,s.depth,uciSan(nf,s.pv,4)];w.t=Math.min(w.t,s.depth)}else w.f=0;
  W[Bg.epd(fen)]=w}));
 E.close()}

// ---------- Eigener Zug: Baumzug, wenn er höchstens MAX_VERLUST schlechter ist als der beste, sonst der beste (Befund)
const befunde=[],ersetzt=new Map;
const wert=id=>W[Bg.epd(P.get(id).fen)];
function zugVon(id){if(ersetzt.has(id))return ersetzt.get(id);const fen=P.get(id).fen,bz=sanVon(fen,B.K[id].e.m),w=wert(id);
 const cb=w.l[0][1],cz=(w.l.find(x=>x[0]==bz)||w.z)[1],v=cb-cz;let z=bz;
 if(v>K.MAX_VERLUST&&w.l[0][0]!=bz){z=w.l[0][0];befunde.push(`${P.get(id).pfad.join(' ')}: Baum ${bz} (${v} cp schlechter als ${z}, Tiefe ${w.t}), Eintrag nimmt ${z}`)}
 ersetzt.set(id,z);return z}

// ---------- gegnerplan und plaene nach Brettmustern: erste passende Gruppe der Notizen
const MUSTER=/^(!)?([pnbrqkPNBRQK])@([a-h])([1-8*])$/;
function passt(Bd,tok){const m=tok.match(MUSTER);if(!m)throw new Error('Muster unbekannt: '+tok);
 const [,nicht,ch,f,r]=m,c=ch==ch.toLowerCase()?'b':'w',t=ch.toLowerCase();
 const da=r=='*'?Object.keys(Bd).some(q=>q[0]==f&&Bd[q].t==t&&Bd[q].c==c):Bd[f+r]?.t==t&&Bd[f+r]?.c==c;return nicht?!da:da}
const gruppe=fen=>{const Bd=Bg.brett(fen);return NOT.gruppen.find(g=>g.wenn.every(t=>passt(Bd,t)))||null};

// ---------- Einträge
const e={},ohneNotiz=[],zaehl={};
for(const id of eigene){const p=P.get(id),n=B.K[id],L=linie(id,zugVon).sans,gr=gruppe(p.fen),k={};
 for(const [q,kante] of vorg.get(id)||[]){const fq=P.get(q).fen,san=sanVon(fq,kante.m),u=Bg.ueblich(B.K[q]);
  k[san]={u:u?[u.m,u.a]:null,er:Bg.bausteine(fq,san,[L[1],L[3]].filter(Boolean)).slice(0,4)}}
 const r={id,ply:p.ply,zug:L[0],linie:L},w=wert(id);
 if(w.f){const cost=w.l[0][1]-w.f[0];if(cost>=K.DROHUNG_MIN)r.droht={z:w.f[2].slice(0,3),cp:cost,tiefe:Math.min(w.t,w.f[1])}}
 if(!gr)ohneNotiz.push(p.pfad.join(' '));else zaehl[gr.id]=(zaehl[gr.id]||0)+1;
 r.gegnerplan=gr?.gegnerplan||null;r.plaene=(gr?.plaene||[]).slice(0,K.PLAENE_MAX);if(n.lu)r.lu=1;r.k=k;
 e[Bg.epd(p.fen)]=r}

// ---------- Prüfung: Gegnerzüge ab ANTEIL_MIN, Deckung, Größe
const gegner=[...G.region].filter(id=>B.K[id].g&&P.get(id).ply<A.bis),luecken=[];
for(const id of gegner)for(const kn of B.K[id].g)if((kn.a||0)>=K.ANTEIL_MIN){
 if(!kn.n){luecken.push(`${P.get(id).pfad.join(' ')} ${kn.m} (${Math.round(kn.a*100)} %)`);continue}
 if(!e[Bg.epd(nach(P.get(id).fen,sanVon(P.get(id).fen,kn.m)))])throw new Error('Gegnerzug ohne Eintrag: '+P.get(id).pfad.join(' ')+' '+kn.m)}
// Deckung: Partien fließen von der Wurzel durch den Baum (eigener Zug ganz, Gegnerzüge nach Anteil, Rest = nicht aufgeführte Züge).
// An jedem Gegnerknoten der Region zählt der Anteil der Partien, der in eine Stellung mit Eintrag führt (streng: Züge ohne Ziel im
// Baum zählen als ungedeckt). „Partien“: Anteil der Partien, die die Region betreten und bis Halbzug bis in Stellungen mit Eintrag bleiben.
const ids=[...P.keys()].sort((a,b)=>P.get(a).ply-P.get(b).ply),M=new Map([[B.wurzel,1]]);let dm=0,dc=0,ein=0,raus=0,summe11=[];
for(const id of ids){const m=M.get(id)||0,n=B.K[id],p=P.get(id);if(!m||p.ply>=A.bis)continue;
 if(n.e){if(n.e.n){M.set(n.e.n,(M.get(n.e.n)||0)+m);if(!G.region.has(id)&&G.region.has(n.e.n))ein+=m}continue}
 if(!n.g)continue;const s=n.g.reduce((a,k)=>a+(k.a||0),0),S=Math.max(1,s);if(s>1.0001&&G.region.has(id))summe11.push(`${p.pfad.join(' ')} (${s.toFixed(2)})`);
 let c=0;for(const k of n.g){const a=(k.a||0)/S;if(!k.n)continue;M.set(k.n,(M.get(k.n)||0)+m*a);
  if(G.region.has(id)){if(e[Bg.epd(P.get(k.n).fen)])c+=a}else if(G.region.has(k.n))ein+=m*a}
 if(G.region.has(id)){dm+=m;dc+=m*c;raus+=m*(1-c)}}
const deckung={zuege:+(dc/dm).toFixed(3),partien:+(1-raus/ein).toFixed(3)};

const text='{"v":1,"aufbau":"'+A.id+'","deckung":'+JSON.stringify(deckung)+',"e":{\n'+Object.entries(e).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}}\n';
if(Buffer.byteLength(text)>K.GROESSE_MAX)throw new Error('begleiter.json zu groß: '+Buffer.byteLength(text));
if(ohneNotiz.length)throw new Error('Ohne passende Notiz: '+ohneNotiz.join(' | '));
fs.writeFileSync(U('begleiter.json'),text);
const wk=new Set(eigene.flatMap(id=>linie(id,zugVon).ids).map(id=>Bg.epd(P.get(id).fen))),wo={};for(const k of Object.keys(W).sort())if(wk.has(k))wo[k]=W[k];
fs.writeFileSync(U(WP),'{\n'+Object.entries(wo).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');
console.log(JSON.stringify({eintraege:Object.keys(e).length,bytes:Buffer.byteLength(text),drohungen:Object.values(e).filter(x=>x.droht).length,
 deckung,deckungMin:K.DECKUNG_MIN,gruppen:zaehl},null,1));
if(befunde.length)console.log('Baumzüge über MAX_VERLUST:\n '+befunde.join('\n '));
if(summe11.length)console.log('Anteile über 1:\n '+summe11.join('\n '));
console.log(`Gegnerzüge ab ${K.ANTEIL_MIN*100} % ohne Stellung im Baum (${luecken.length}):\n `+luecken.join('\n '));
