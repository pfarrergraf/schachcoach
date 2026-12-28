// Eröffnungsbegleiter (PLAN.md, Abschnitt 13.2): eine Schicht über repertoire.json. Reines Modul ohne DOM und ohne Speicher.
// Daten: repertoire.json (Baum, über baum.js) und begleiter.json (Einträge je eigener Stellung, Schlüssel = EPD, erzeugt von
// tools/begleiter.mjs). Beschreibung und Einbau: docs/begleiter.md.
// Fairness: Begleitung gibt es nur im Spiel gegen den Coach und in der Nachbesprechung beendeter Partien (MODI, darf()).
import {Chess} from './chess.js';
import {positionen,zuege} from './baum.js';

// Schwellen des Piloten (PLAN.md 13.2 und 13.3)
export const KONST={
 GEGNER_BIS:8,        // Halbzug, bis zu dem der Gegner den Aufbau (…c5) gespielt haben muss
 BIS:16,              // letzter Halbzug, den der Begleiter deutet; Einträge für eigene Stellungen bis Halbzug 16
 ANTEIL_MIN:.05,      // jeder Gegnerzug ab 5 % Anteil braucht einen Eintrag
 DECKUNG_MIN:.9,      // die Einträge decken mindestens 90 % der Partien der Region
 MAX_VERLUST:25,      // jeder eigene Zug höchstens 25 cp schlechter als der beste
 DROHUNG_MIN:150,     // `droht` nur, wenn der Freizug mindestens 150 cp kostet
 TIEFE_DROHUNG:18,    // Mindesttiefe für Drohungen
 TIEFE_LUECKE:20,     // Mindesttiefe für eigene Züge in der Lücke …Db6
 TIEFE_BESTAETIGUNG:22, // verliert ein Baumzug mehr als MAX_VERLUST, entscheidet eine Rechnung mit dieser Tiefe
 TIEFE_AUSSERHALB:20,  // Tiefe für den eigenen Zug in Stellungen außerhalb des Baums (Einträge mit x)
 LINIE_EIGENE:3,      // `linie`: der eigene Zug und die nächsten zwei eigenen Züge
 PLAENE_MAX:2,        // höchstens zwei typische Pläne
 GROESSE_MAX:150000,  // begleiter.json in Byte
};
// Aufbauten: eigen = Züge, die man selbst gespielt haben muss; gegner = Zug des Gegners bis Halbzug gegnerBis; bis = letzter Halbzug.
export const AUFBAUTEN=[
 {id:'london-c5',farbe:'weiss',name:'Londoner System gegen frühes …c5',eigen:['d4','Bf4'],gegner:['c5'],gegnerBis:KONST.GEGNER_BIS,bis:KONST.BIS},
];
export const MODI=['coach','nachbesprechung'];
export const darf=modus=>MODI.includes(modus);

const norm=s=>String(s).replace(/[+#!?]/g,'');
// EPD ohne Zugzähler; das en-passant-Feld bleibt nur stehen, wenn ein Schlag en passant wirklich legal ist
export function epd(fen){const t=fen.split(' ');
 if(t[3]!=='-'){const c=new Chess(fen);if(!c.moves({verbose:true}).some(m=>m.flags.includes('e')))t[3]='-'}
 return t.slice(0,4).join(' ')}

// Region eines Aufbaus: alle Knoten (eigene und gegnerische), die auf irgendeinem Weg durch den Baum mit allen Zügen aus
// `eigen` und einem Zug aus `gegner` (bis Halbzug gegnerBis) erreicht werden, höchstens bis Halbzug `bis`.
export function region(B,aufbau){const voll=(1<<aufbau.eigen.length)-1,R=new Set,gesehen=new Set,q=[[B.wurzel,0,0,false]];
 const eigeneSeite=B.seite;
 while(q.length){const [id,ply,maske,geg]=q.pop(),k=id+'|'+maske+'|'+geg;if(gesehen.has(k))continue;gesehen.add(k);
  if(maske==voll&&geg)R.add(id);if(ply>=aufbau.bis)continue;
  const amZug=ply%2==0?'w':'b';
  for(const [san,cid] of zuege(B.K[id])){let m=maske,g=geg;
   if(amZug==eigeneSeite){const i=aufbau.eigen.indexOf(norm(san));if(i>=0)m|=1<<i}
   else if(ply+1<=aufbau.gegnerBis&&aufbau.gegner.includes(norm(san)))g=true;
   q.push([cid,ply+1,m,g])}}
 return R}

// begleiter(B, daten, aufbauId) -> G. B = baum(repertoire,'weiss'); daten = begleiter.json ({v, aufbau, e:{epd: Eintrag}}) oder null.
// Eintrag (Rohform): {id?, ply, zug, linie[san], droht?:{z[san], cp, tiefe}, gegnerplan, plaene[{t, l?}], lu?, x?, q?, k:{san: {u:[san, anteil], er:[Baustein]}}}
// x:1 = Stellung außerhalb des Baums (nach einem Gegnerzug ohne Ziel im Baum), dann ohne id; q = Quelle des Zugs: geschwister, eltern, stockfish.
export function begleiter(B,daten,aufbauId=daten?.aufbau||AUFBAUTEN[0].id){const aufbau=AUFBAUTEN.find(a=>a.id==aufbauId);
 if(!aufbau)throw new Error('Unbekannter Aufbau '+aufbauId);if(aufbau.farbe!=B.farbe)throw new Error('Aufbau passt nicht zur Farbe '+B.farbe);
 const idx=new Map;for(const [id,p] of positionen(B))idx.set(epd(p.fen),id);
 return{B,aufbau,daten:daten||{e:{}},idx,region:region(B,aufbau)}}

export const knotenZu=(G,fen)=>G.idx.get(epd(fen))??null;

// Häufigster Gegnerzug eines Gegnerknotens: {m, a} oder null
export function ueblich(n){let b=null;for(const k of n?.g||[])if(k.a!=null&&(!b||k.a>b.a))b=k;return b?{m:b.m,a:b.a}:null}

// Eintrag zur Stellung nach einer Zugfolge ab Grundstellung. Zugumstellungen über die EPD. null, wenn die Stellung keinen
// Eintrag hat (außerhalb der Region, außerhalb des Baums ohne Eintrag mit x, Gegner am Zug, nach Halbzug `bis`). Kein Eintrag wird erfunden.
// ausserhalb = Eintrag mit x (kein Knoten im Baum, id null), quelle = woher der Zug kommt.
export function eintrag(G,sans){const c=new Chess;let last=null;
 for(const s of sans){try{last=c.move(s)}catch{return null}}
 const ply=sans.length;if(ply>G.aufbau.bis||c.turn()!=G.B.seite)return null;
 const e=epd(c.fen()),r=G.daten.e?.[e];if(!r)return null;
 const k=last?r.k?.[last.san]||null:null;
 return{epd:e,id:G.idx.get(e)??r.id??null,ply,fen:c.fen(),gespielt:last?.san||null,ueblich:k?.u?{m:k.u[0],a:k.u[1]}:null,erkennen:k?.er||[],
  zug:r.zug,linie:r.linie||[r.zug],droht:r.droht||null,gegnerplan:r.gegnerplan||null,plaene:r.plaene||[],luecke:!!r.lu,
  ausserhalb:!!r.x,quelle:r.q||null}}

// Gang durch eine Zugfolge: je Halbzug ein Schritt {ply, san, seite, von, nach, art, soll?, ueblich?, anteil?, eintrag}.
// Eigene Züge: soll = Zug des Eintrags (begleiter.json), sonst der Baumzug; art 'repertoire' | 'alternative' (Baumzug, wenn der Eintrag
// einen besseren Zug nennt, oder e.ok) | 'zweig' (n.a) | 'abweichung' | 'unbekannt' (der Baum hat hier keinen
// eigenen Zug; liegt die Stellung außerhalb des Baums, art 'ausserhalb' und soll = Zug des Eintrags mit x oder null). Gegnerzüge: art 'haeufigst' | 'selten' (im Baum, nicht der häufigste) | 'luecke' (führt in eine Lücke lu) |
// 'ausserhalb' (nicht unter den Gegnerzügen des Baums). Liegt schon die Stellung vor dem Zug außerhalb des Baums: art 'ausserhalb'.
// Nach jedem Zug wird die Stellung über die EPD gesucht; der Gang läuft auch außerhalb des Baums weiter, so dass eine Rückkehr
// über Zugumstellung erkannt wird (zurueck: Halbzüge der Rückkehr).
// verlassen {ply, grund} beim ersten Verlassen des Baums, sonst null: grund 'baumende' (bekannter Zug, der Baum geht dort nicht
// weiter) oder 'ausserhalb' (Zug nicht im Baum). ende {ply, grund}: ply = letzter ausgewerteter Halbzug; grund 'bis' (Halbzug bis
// erreicht), 'illegal' (Halbzug ply+1 nicht ausführbar), 'partie' (Zugfolge zu Ende).
const BEKANNT=new Set(['repertoire','alternative','zweig','haeufigst','selten','luecke']);
export function gang(G,sans){const c=new Chess,B=G.B,schritte=[],zurueck=[];let id=B.wurzel,ende=null,verlassen=null;
 for(let i=0;i<sans.length;i++){const ply=i+1;
  if(ply>G.aufbau.bis){ende={ply:i,grund:'bis'};break}
  const n=id!=null?B.K[id]:null,eigenZug=c.turn()==B.seite,vor=c.fen();
  let m;try{m=c.move(sans[i])}catch{ende={ply:i,grund:'illegal'};break}
  const san=m.san,nach=knotenZu(G,c.fen()),s={ply,san,seite:eigenZug?'eigen':'gegner',von:id,nach};
  if(!n){s.art='ausserhalb';if(eigenZug)s.soll=G.daten.e?.[epd(vor)]?.zug||null;else{s.ueblich=null;s.anteil=null}}
  else if(eigenZug){
   if(!n.e){s.art='unbekannt';s.soll=null}
   else{const soll=G.daten.e?.[epd(vor)]?.zug||n.e.m;s.soll=soll;
    s.art=norm(san)==norm(soll)?'repertoire':norm(san)==norm(n.e.m)||(n.e.ok||[]).some(o=>norm(o)==norm(san))?'alternative':(n.a||[]).some(a=>norm(a.m)==norm(san))?'zweig':'abweichung'}}
  else if(!n.g){s.art='unbekannt';s.ueblich=null;s.anteil=null}
  else{const u=ueblich(n),k=n.g.find(x=>norm(x.m)==norm(san));s.ueblich=u;s.anteil=k?.a??null;
   s.art=!k?'ausserhalb':nach!=null&&B.K[nach].lu?'luecke':u&&norm(u.m)==norm(san)?'haeufigst':'selten'}
  s.eintrag=eigenZug?null:eintrag(G,sans.slice(0,ply));
  schritte.push(s);
  if(nach==null&&n&&!verlassen)verlassen={ply,grund:BEKANNT.has(s.art)||s.art=='unbekannt'?'baumende':'ausserhalb'};
  if(nach!=null&&!n)zurueck.push(ply);
  id=nach}
 return{schritte,verlassen,zurueck,ende:ende||{ply:schritte.length,grund:'partie'}}}

// Alle Stellen, an denen der Gegner den häufigsten Weg verließ, solange der Baum dort Gegnerzüge kannte
const abw=g=>g.schritte.filter(s=>s.seite=='gegner'&&s.ueblich&&s.art!='haeufigst').map(s=>({ply:s.ply,gespielt:s.san,ueblich:s.ueblich,art:s.art,anteil:s.anteil,eintrag:s.eintrag}));
export const abzweige=(G,sans)=>abw(gang(G,sans));
// Erste solche Stelle oder null
export const abzweig=(G,sans)=>abzweige(G,sans)[0]||null;

// Nachbesprechung einer beendeten Partie: Abzweig des Gegners, erste eigene Abweichung (gespielter Zug gegen den Zug des
// Repertoires), Lücken, Ende der Begleitung. modus muss 'nachbesprechung' oder 'coach' sein.
export function nachbesprechung(G,sans,{modus='nachbesprechung'}={}){if(!darf(modus))throw new Error('Begleitung nur gegen den Coach und nach der Partie');
 const g=gang(G,sans),ab=abw(g),eig=g.schritte.find(s=>s.seite=='eigen'&&s.art=='abweichung');
 return{schritte:g.schritte,ende:g.ende,verlassen:g.verlassen,zurueck:g.zurueck,abzweig:ab[0]||null,abzweige:ab,
  eigen:eig?{ply:eig.ply,gespielt:eig.san,soll:eig.soll,art:eig.art}:null,
  luecke:g.schritte.some(s=>s.nach!=null&&!!G.B.K[s.nach].lu),
  eintraege:g.schritte.filter(s=>s.eintrag).map(s=>s.eintrag),
  region:g.schritte.some(s=>s.nach!=null&&G.region.has(s.nach))}}

// ---------- Bausteine für `erkennen`: was der letzte Gegnerzug auf dem Brett bewirkt. Reine Geometrie, aus der Stellung vor dem Zug
// (fen) und dem Zug (san). Baustein: {t:'a', f, z} greift an (Figur auf f greift die Einheit auf z neu an; Schach, gleich- oder
// höherwertige Figur, zu wenig gedeckte Figur oder Bauer, den eine Figur angreift, mit mindestens so vielen Angreifern wie Verteidigern) | {t:'o', l} öffnet die Linie l (letzter Bauer der Seite verlässt sie) |
// {t:'f', f} gibt frei (Läufer oder Dame auf f bekommt über das geräumte Feld neue Felder) | {t:'v', z} bereitet vor (Zug z der
// Seite wird nach einem Freizug möglich oder ist jetzt vom gezogenen Stein gestützt). kandidaten = mögliche Folgezüge für 'v'.
export const WERT={p:1,n:3,b:3,r:5,q:9,k:100};
const RICHT={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};RICHT.q=[...RICHT.b,...RICHT.r];RICHT.k=RICHT.q;
const SPR=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
const feld=(x,y)=>x>=0&&x<8&&y>=0&&y<8?String.fromCharCode(97+x)+(y+1):null;
// Brett aus FEN: {e4:{t:'p', c:'w'}, …}
export function brett(fen){const B={},r=fen.split(' ')[0].split('/');
 r.forEach((z,i)=>{let x=0;for(const ch of z){if(/\d/.test(ch))x+=+ch;else{B[feld(x,7-i)]={t:ch.toLowerCase(),c:ch==ch.toLowerCase()?'b':'w'};x++}}});return B}
// Felder, die der Stein auf sq angreift (Strahlen enden am ersten besetzten Feld, das mitzählt)
export function angriffe(B,sq){const s=B[sq];if(!s)return[];const x=sq.charCodeAt(0)-97,y=+sq[1]-1,o=[];
 if(s.t=='p'){const d=s.c=='w'?1:-1;for(const dx of[-1,1]){const f=feld(x+dx,y+d);if(f)o.push(f)}return o}
 if(s.t=='n'){for(const [dx,dy] of SPR){const f=feld(x+dx,y+dy);if(f)o.push(f)}return o}
 for(const [dx,dy] of RICHT[s.t]){let i=1,f;while((f=feld(x+dx*i,y+dy*i))){o.push(f);if(B[f]||s.t=='k')break;i++}}
 return o}
export const angreifer=(B,ziel,farbe)=>Object.keys(B).filter(q=>B[q].c==farbe&&angriffe(B,q).includes(ziel));
export function nullzug(fen){if(new Chess(fen).inCheck())return null;const t=fen.split(' ');t[1]=t[1]=='w'?'b':'w';t[3]='-';return t.join(' ')}
const legal=(fen,z)=>{try{return new Chess(fen).move(z).san}catch{return null}};
export function bausteine(fen,san,kandidaten=[]){const c=new Chess(fen);let m;try{m=c.move(san)}catch{return[]}
 const A=brett(fen),N=brett(c.fen()),g=m.color,w=g=='w'?'b':'w',o=[];
 if(!m.flags.includes('k')&&!m.flags.includes('q')){
  // greift an: neu angegriffene eigene Einheiten (gezogener Stein und Abzug)
  for(const q of Object.keys(N)){if(N[q].c!=g)continue;const vor=q==m.to?m.from:q,alt=new Set(A[vor]?.c==g?angriffe(A,vor):[]);
   for(const z of angriffe(N,q)){const e=N[z];if(!e||e.c!=w||alt.has(z)&&A[z]?.t==e.t&&A[z]?.c==w)continue;
    const na=angreifer(N,z,g).length,nv=angreifer(N,z,w).length;
    if(e.t=='k'||e.t!='p'&&WERT[e.t]>=WERT[N[q].t]||na>nv||e.t=='p'&&N[q].t!='p'&&na>=nv)o.push({t:'a',f:q,z})}}
  // gibt frei: Läufer und Dame sehen über das geräumte Feld weiter
  for(const q of Object.keys(N)){const s=N[q];if(s.c!=g||q==m.to||!'bq'.includes(s.t))continue;
   const alt=new Set(angriffe(A,q));if(angriffe(N,q).some(f=>!alt.has(f))&&angriffe(N,q).includes(m.from))o.push({t:'f',f:q})}}
 // öffnet: Linie ohne Bauern der ziehenden Seite
 const linien=B=>new Set(Object.keys(B).filter(q=>B[q].t=='p'&&B[q].c==g).map(q=>q[0]));const la=linien(A),ln=linien(N);
 for(const l of la)if(!ln.has(l))o.push({t:'o',l});
 // bereitet vor: Folgezug nach einem Freizug der anderen Seite möglich
 const nf=nullzug(c.fen());
 if(nf)for(const k of new Set([...kandidaten,'O-O','O-O-O'])){const z=legal(nf,k);if(!z||o.some(b=>b.t=='v'&&b.z==z))continue;
  const zm=new Chess(nf).move(k),vorher=legal(fen,k);
  const stuetzt=!/^O-O/.test(z)&&zm.from!=m.to&&angriffe(N,m.to).includes(zm.to)&&!angriffe(A,m.from).includes(zm.to);
  if(!vorher||stuetzt)o.push({t:'v',z})}
 return o}
const gleich=(a,b)=>Object.keys(a).length==Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k]);
// Stimmt der Baustein auf dem Brett? (Gegenprobe für Tests und Werkzeug)
export const pruefe=(fen,san,b)=>bausteine(fen,san,b.t=='v'?[b.z]:[]).some(x=>gleich(x,b));
