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
const eigeneSort=l=>l.sort((a,b)=>P.get(a).ply-P.get(b).ply||P.get(a).pfad.join(' ').localeCompare(P.get(b).pfad.join(' ')));
const eigene=eigeneSort([...G.region].filter(id=>B.K[id].e&&P.get(id).ply<=A.bis&&P.get(id).ply%2==0));
const vorg=new Map;for(const [q,n] of Object.entries(B.K))for(const k of n.g||[])if(k.n){if(!vorg.has(k.n))vorg.set(k.n,[]);vorg.get(k.n).push([q,k])}
const eltern=new Map;for(const [q,n] of Object.entries(B.K))if(n.e?.n){if(!eltern.has(n.e.n))eltern.set(n.e.n,[]);eltern.get(n.e.n).push(q)}
const eigenEpd=new Map(eigene.map(id=>[Bg.epd(P.get(id).fen),id]));
const legal=(fen,m)=>{try{return new Chess(fen).move(m).san}catch{return null}};

// x-Stellungen (BE.3, Entscheidung lb-q1): eigene Stellung nach einem Gegnerzug ab ANTEIL_MIN in der Region (Halbzug < bis), dessen Kante im
// Baum kein Ziel hat. Führt die Kante per Zugumstellung in eine eigene Stellung des Baums, bekommt deren Eintrag nur den Vorgänger in k.
// Kandidaten für den eigenen Zug, in dieser Reihenfolge: der Baumzug der Geschwisterstellungen (andere Gegnerzüge desselben Knotens,
// häufigster zuerst), dann der Baumzug und die ok-Züge der Elternstellung (eigene Stellung vor dem Gegnerknoten), soweit legal.
// Eine Stellung bekommt einen Eintrag mit x, wenn mindestens eine Kante ab ANTEIL_MIN dorthin führt; in k und unter den Kandidaten zählen
// alle Kanten ohne Ziel dorthin (Vorgänger nach Halbzug und Zugfolge).
const xs=new Map,xTrans=[],kantenOhne=[];
for(const q of eigeneSort([...G.region].filter(id=>B.K[id].g&&P.get(id).ply<A.bis)))for(const kn of B.K[q].g)if(!kn.n){
 const fq=P.get(q).fen,san=sanVon(fq,kn.m),fen=nach(fq,san);kantenOhne.push({q,san,fen,E:Bg.epd(fen),a:kn.a||0})}
const xNoetig=new Set(kantenOhne.filter(o=>o.a>=K.ANTEIL_MIN).map(o=>o.E));
for(const {q,san,fen,E} of kantenOhne){
 if(eigenEpd.has(E)){xTrans.push([E,q,san]);continue}if(!xNoetig.has(E))continue;
 if(G.idx.has(E))throw new Error('Zugumstellung in Stellung ohne Eintrag: '+P.get(q).pfad.join(' ')+' '+san);
 if(!xs.has(E))xs.set(E,{fen,ply:P.get(q).ply+1,pfad:[...P.get(q).pfad,san],vorg:[],kand:[]});const x=xs.get(E);x.vorg.push([q,san]);
 const geschw=B.K[q].g.filter(g=>g.n&&B.K[g.n].e).sort((a,b)=>(b.a||0)-(a.a||0)).map(g=>[B.K[g.n].e.m,'geschwister']);
 const elt=(eltern.get(q)||[]).flatMap(p=>[B.K[p].e.m,...(B.K[p].e.ok||[])].map(m=>[m,'eltern']));
 for(const [m,qu] of [...geschw,...elt]){const s=legal(fen,m);if(s&&!x.kand.some(c=>c[0]==s))x.kand.push([s,qu])}}

// Linie aus dem Baum (ohne Korrektur): eigener Zug, häufigste Antwort, … höchstens 2·LINIE_EIGENE−1 Halbzüge, endet mit eigenem Zug.
// zugVon(id) liefert den eigenen Zug (Baum oder besserer Zug); nach einem ersetzten Zug endet die Linie.
function linie(id,zugVon){const o=[],ids=[];let cur=id,fen=P.get(id).fen;
 for(;;){const n=B.K[cur],z=zugVon(cur);o.push(z);ids.push(cur);if(o.length>=2*K.LINIE_EIGENE-1||z!=sanVon(fen,n.e.m)||!n.e.n)break;
  const nx=B.K[n.e.n],u=Bg.ueblich(nx),k=u&&nx.g.find(x=>x.m==u.m);if(!k?.n||!B.K[k.n].e)break;
  fen=nach(fen,z);const a=sanVon(fen,u.m);o.push(a);fen=nach(fen,a);cur=k.n}
 return{sans:o,ids}}

// ---------- Stockfish: je Stellung {t Tiefe, l [[san, cp]] beste Züge, z? [san, cp] Baumzug außerhalb l, f [cp aus Sicht von Weiß nach Freizug,
// Tiefe, pv] | 0 (im Schach), b? {t, l, z?} Bestätigung mit TIEFE_BESTAETIGUNG, wenn der Baumzug mehr als MAX_VERLUST verliert}
const tiefe=id=>B.K[id].lu?K.TIEFE_LUECKE:K.TIEFE_DROHUNG;
const brauche=new Set;for(const id of eigene)for(const x of linie(id,c=>sanVon(P.get(c).fen,B.K[c].e.m)).ids)brauche.add(x);
const wert=id=>W[Bg.epd(P.get(id).fen)],bzVon=id=>sanVon(P.get(id).fen,B.K[id].e.m);
const verlust=(w,bz)=>w.l[0][1]-(w.l.find(x=>x[0]==bz)||w.z)[1];
// Ein Pool für den ganzen Lauf (höchstens 4 Prozesse × 4 Fäden), erst beim ersten fehlenden Wert geöffnet
let EP=null;const engine=()=>EP||=(async()=>{if(OHNE)throw new Error('Wert fehlt (ohne --ohne-engine aufrufen)');
 const {pool}=await import('./engine.mjs');const n=Math.min(4,Math.max(1,Math.floor(os.availableParallelism?.()/4||1)));
 console.log('Stockfish mit',n,'×4 Fäden');return pool(n,{exe:process.env.STOCKFISH||os.homedir()+'/.local/bin/stockfish',threads:4,hash:512})})();
async function bewerte(fen,t,multi,bz){const e=await engine(),r=await e.analyse(fen,{depth:t,multi});
 const w={t:Math.min(...r.map(x=>x.depth)),l:r.map(x=>[uciSan(fen,x.pv,1)[0],x.cp])};
 if(!w.l.some(x=>x[0]==bz)){const [s]=await e.analyse(nach(fen,bz),{depth:t-1});w.z=[bz,-s.cp];w.t=Math.min(w.t,s.depth+1)}return w}
await Promise.all([...brauche].filter(id=>!wert(id)||wert(id).t<tiefe(id)).map(async id=>{const fen=P.get(id).fen,t=tiefe(id),w=await bewerte(fen,t,8,bzVon(id));
 const nf=Bg.nullzug(fen);if(nf){const [s]=await (await engine()).analyse(nf,{depth:t});w.f=[-s.cp,s.depth,uciSan(nf,s.pv,4)];w.t=Math.min(w.t,s.depth)}else w.f=0;
 W[Bg.epd(fen)]=w}));
await Promise.all([...brauche].filter(id=>verlust(wert(id),bzVon(id))>K.MAX_VERLUST&&!(wert(id).b?.t>=K.TIEFE_BESTAETIGUNG))
 .map(async id=>{wert(id).b=await bewerte(P.get(id).fen,K.TIEFE_BESTAETIGUNG,3,bzVon(id))}));
// x-Stellungen: {t, l [[san, cp, pv]] mit TIEFE_AUSSERHALB und MultiPV 8, c? [[san, cp, pv]] Kandidaten außerhalb l, f wie oben};
// pv = der Zug und die Hauptvariante danach, höchstens 2·LINIE_EIGENE−1 Halbzüge
// Fehlt nur ein Kandidat, wird nur er nachgerechnet.
const LN=2*K.LINIE_EIGENE-1,xAlt=w=>!w||w.t<K.TIEFE_AUSSERHALB||!w.l[0][2],ohneWert=(w,s)=>!w.l.some(y=>y[0]==s)&&!w.c?.some(y=>y[0]==s);
await Promise.all([...xs].filter(([E,x])=>xAlt(W[E])||x.kand.some(([s])=>ohneWert(W[E],s))).map(async([E,x])=>{const e=await engine(),t=K.TIEFE_AUSSERHALB;
 if(!xAlt(W[E])){const w=W[E];for(const [s] of x.kand)if(ohneWert(w,s)){const fn=nach(x.fen,s),[a]=await e.analyse(fn,{depth:t-1});(w.c||=[]).push([s,-a.cp,[s,...uciSan(fn,a.pv,LN-1)]]);w.t=Math.min(w.t,a.depth+1)}return}
 const r=await e.analyse(x.fen,{depth:t,multi:8});
 const w={t:Math.min(...r.map(y=>y.depth)),l:r.map(y=>{const pv=uciSan(x.fen,y.pv,LN);return[pv[0],y.cp,pv]})};
 for(const [s] of x.kand)if(!w.l.some(y=>y[0]==s)){const fn=nach(x.fen,s),[a]=await e.analyse(fn,{depth:t-1});(w.c||=[]).push([s,-a.cp,[s,...uciSan(fn,a.pv,LN-1)]]);w.t=Math.min(w.t,a.depth+1)}
 const nf=Bg.nullzug(x.fen);if(nf){const [a]=await e.analyse(nf,{depth:t});w.f=[-a.cp,a.depth,uciSan(nf,a.pv,4)];w.t=Math.min(w.t,a.depth)}else w.f=0;
 W[E]=w}));
if(EP)(await EP).close();

// ---------- Eigener Zug: Baumzug, wenn er höchstens MAX_VERLUST schlechter ist als der beste, sonst der beste (Befund). Verliert er bei
// Tiefe 18 bzw. 20 mehr, entscheidet die Bestätigung b mit TIEFE_BESTAETIGUNG.
const befunde=[],ersetzt=new Map;
function zugVon(id){if(ersetzt.has(id))return ersetzt.get(id);const bz=bzVon(id),w0=wert(id),w=w0.b||w0,v=verlust(w,bz);let z=bz;
 if(v>K.MAX_VERLUST&&w.l[0][0]!=bz){z=w.l[0][0];befunde.push(`${P.get(id).pfad.join(' ')}: Baum ${bz} ${v} cp schlechter als ${z} (Tiefe ${w.t}), Eintrag nimmt ${z}`)}
 else if(w0.b)befunde.push(`${P.get(id).pfad.join(' ')}: Baum ${bz} bei Tiefe ${w0.t} ${verlust(w0,bz)} cp hinter ${w0.l[0][0]}, bei Tiefe ${w.t} nur ${v} cp, Baumzug bleibt`);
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

// ---------- Einträge außerhalb des Baums (x:1): erster Kandidat höchstens MAX_VERLUST hinter dem besten, sonst der beste Zug (q = Quelle)
const xListe=[];
for(const [E,x] of xs){const w=W[E],best=w.l[0][1],v=s=>w.l.find(y=>y[0]==s)||w.c?.find(y=>y[0]==s);
 const kz=x.kand.find(([s])=>best-v(s)[1]<=K.MAX_VERLUST),[zug,q]=kz||[w.l[0][0],'stockfish'],pv=v(zug)[2],L=pv.slice(0,pv.length%2?pv.length:pv.length-1);
 const gr=gruppe(x.fen),k={};
 for(const [vq,san] of x.vorg){const u=Bg.ueblich(B.K[vq]);k[san]={u:u?[u.m,u.a]:null,er:Bg.bausteine(P.get(vq).fen,san,[L[1],L[3]].filter(Boolean)).slice(0,4)}}
 const r={ply:x.ply,zug,linie:L};
 if(w.f){const cost=best-w.f[0];if(cost>=K.DROHUNG_MIN)r.droht={z:w.f[2].slice(0,3),cp:cost,tiefe:Math.min(w.t,w.f[1])}}
 if(!gr)ohneNotiz.push(x.pfad.join(' '));else zaehl[gr.id]=(zaehl[gr.id]||0)+1;
 r.gegnerplan=gr?.gegnerplan||null;r.plaene=(gr?.plaene||[]).slice(0,K.PLAENE_MAX);r.x=1;r.q=q;r.k=k;e[E]=r;
 xListe.push(`${x.pfad.join(' ')}: ${zug} (${q}, ${best-v(zug)[1]} cp hinter ${w.l[0][0]}${x.kand.length?', Kandidaten '+x.kand.map(c=>c[0]).join(' '):''}) [${gr?.id}]`)}
// Zugumstellung einer Kante ohne Ziel in eine eigene Stellung des Baums: Vorgänger in k ergänzen
for(const [E,vq,san] of xTrans){const r=e[E];if(r.k[san])continue;const u=Bg.ueblich(B.K[vq]);
 r.k[san]={u:u?[u.m,u.a]:null,er:Bg.bausteine(P.get(vq).fen,san,[r.linie[1],r.linie[3]].filter(Boolean)).slice(0,4)}}

// ---------- Prüfung: jeder Gegnerzug ab ANTEIL_MIN führt zu einem Eintrag (im Baum oder x)
const ziel=(q,kn)=>Bg.epd(nach(P.get(q).fen,sanVon(P.get(q).fen,kn.m)));
for(const id of [...G.region].filter(id=>B.K[id].g&&P.get(id).ply<A.bis))for(const kn of B.K[id].g)
 if((kn.a||0)>=K.ANTEIL_MIN&&!e[ziel(id,kn)])throw new Error('Gegnerzug ohne Eintrag: '+P.get(id).pfad.join(' ')+' '+kn.m);
// Deckung: Partien fließen von der Wurzel durch den Baum (eigener Zug ganz, Gegnerzüge nach Anteil, Rest = nicht aufgeführte Züge).
// Eine Kante ohne Ziel, die per Zugumstellung in eine Stellung des Baums führt, fließt dorthin weiter.
// „Züge“: an jedem Gegnerknoten der Region der Anteil der Partien, der in eine Stellung mit Eintrag führt (Einträge mit x zählen).
// „Partien“: Anteil der Partien, die die Region betreten und bis Halbzug bis in Stellungen mit Eintrag bleiben. Nach einem Eintrag mit x
// gibt es keinen Baum mehr; vor Halbzug bis zählt die Partie dort als verlassen.
const ids=[...P.keys()].sort((a,b)=>P.get(a).ply-P.get(b).ply),M=new Map([[B.wurzel,1]]);let dm=0,dc=0,ein=0,raus=0,summe11=[],fehl=[];
for(const id of ids){const m=M.get(id)||0,n=B.K[id],p=P.get(id);if(!m||p.ply>=A.bis)continue;
 if(n.e){if(n.e.n){M.set(n.e.n,(M.get(n.e.n)||0)+m);if(!G.region.has(id)&&G.region.has(n.e.n))ein+=m}continue}
 if(!n.g)continue;const s=n.g.reduce((a,k)=>a+(k.a||0),0),S=Math.max(1,s),R=G.region.has(id);if(s>1.0001&&R)summe11.push(`${p.pfad.join(' ')} (${s.toFixed(2)})`);
 let c=0,cp=0;for(const k of n.g){const a=(k.a||0)/S,t=k.n??(R?G.idx.get(ziel(id,k)):null);
  if(t!=null){M.set(t,(M.get(t)||0)+m*a);if(R){if(e[Bg.epd(P.get(t).fen)]){c+=a;cp+=a}}else if(G.region.has(t))ein+=m*a;continue}
  if(!R)continue;if(e[ziel(id,k)]){c+=a;if(p.ply+1>=A.bis)cp+=a}else fehl.push({w:m*a,t:`${p.pfad.join(' ')} ${k.m} (${Math.round((k.a||0)*100)} %)`})}
 if(R){dm+=m;dc+=m*c;raus+=m*(1-cp)}}
const deckung={zuege:+(dc/dm).toFixed(3),partien:+(1-raus/ein).toFixed(3)};
const text='{"v":1,"aufbau":"'+A.id+'","deckung":'+JSON.stringify(deckung)+',"e":{\n'+Object.entries(e).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}}\n';
if(Buffer.byteLength(text)>K.GROESSE_MAX)throw new Error('begleiter.json zu groß: '+Buffer.byteLength(text));
if(ohneNotiz.length)throw new Error('Ohne passende Notiz: '+ohneNotiz.join(' | '));
fs.writeFileSync(U('begleiter.json'),text);
const wk=new Set([...eigene.flatMap(id=>linie(id,zugVon).ids).map(id=>Bg.epd(P.get(id).fen)),...xs.keys()]),wo={};for(const k of Object.keys(W).sort())if(wk.has(k))wo[k]=W[k];
fs.writeFileSync(U(WP),'{\n'+Object.entries(wo).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');
console.log(JSON.stringify({eintraege:Object.keys(e).length,bytes:Buffer.byteLength(text),drohungen:Object.values(e).filter(x=>x.droht).length,
 deckung,deckungMin:K.DECKUNG_MIN,gruppen:zaehl},null,1));
if(befunde.length)console.log('Baumzüge über MAX_VERLUST:\n '+befunde.join('\n '));
if(summe11.length)console.log('Anteile über 1:\n '+summe11.join('\n '));
console.log(`Einträge außerhalb des Baums (x): ${xs.size}, Quellen ${JSON.stringify(xListe.reduce((a,t)=>(a[t.match(/\((\w+),/)[1]]=(a[t.match(/\((\w+),/)[1]]||0)+1,a),{}))}, Zugumstellungen in den Baum: ${xTrans.length}`);
console.log(' '+xListe.join('\n '));
console.log('Ungedeckt nach verlorenen Partien (Anteil an der Region):\n '+fehl.sort((x,y)=>y.w-x.w).slice(0,20).map(g=>`${(100*g.w/dm).toFixed(1)} % ${g.t}`).join('\n '));
