// Kofferpacken: Eröffnungslinien in wachsenden Blöcken auswendig lernen, prüfen, wiederholen. Beschreibung und Einbau: docs/kette.md
// Teil 1 (Logik) ist reine Funktionen ohne DOM; Teil 2 (`kettenWahl`, `kettenLauf`) ist die Oberfläche und bekommt alles von app.js
// übergeben (Brett B, say/ask, acts, input, choose, …). Daten: linien.json (tools/linien.py).
import {Chess} from './chess.js';
import * as Ln from './lernen.js';
import {zuegeRichtig} from './saetze.js';
import {sprechfassung} from './voice.js';

export const BLOCK={min:2,max:8,std:5};            // Stückgröße in Zügen (ein Zug = Weiß und Schwarz)
export const ETAPPE=5;                             // Warum-Frage alle 5 Züge
export const LEITER=[1,3,7,16,35,80];              // Abstände der Wiederholung in Tagen (Stufe steigt, wenn die Prüfung die gesicherte Tiefe hält)
export const RUECK=5;                              // nach einem Fehler geht es so viele Züge zurück (nicht an den Anfang)
const epd=f=>f.split(' ').slice(0,4).join(' ');
const norm=s=>String(s).replace(/[+#!?]/g,'');

// ---------- 1. Daten
// idx = {sys:Map, lin:Map}. Linien bleiben unverändert; abgeleitete Werte (Halbzüge, Stellungen) werden einmal berechnet.
export function index(daten){const sys=new Map,lin=new Map,sn=new Map;
 for(const s of daten.systeme){sys.set(s.id,s);for(const l of s.linien){lin.set(l.id,l);sn.set(l.id,s)}}
 return{daten,sys,lin,sn,cache:new Map}}
export const seiteVon=(idx,id)=>idx.sn.get(id).seite;
// Halbzüge und Stellungen: fen[i] = Stellung vor Halbzug i, fen[plies.length] = Endstellung
export function auf(idx,id){let a=idx.cache.get(id);if(a)return a;
 const L=idx.lin.get(id),S=idx.sn.get(id),zuege=L.z.split(' '),c=new Chess,fen=[c.fen()],lan=[];
 for(const z of zuege){const m=c.move(z);lan.push(m.lan);fen.push(c.fen())}
 const seite=S.seite,eigen=zuege.map((_,i)=>(i%2==0)==(seite=='w'));
 a={L,S,id,seite,zuege,fen,lan,eigen,laenge:eigen.filter(Boolean).length,name:L.n};idx.cache.set(id,a);return a}
// Halbzug-Index des eigenen Zugs Nr. n (1-basiert) bzw. des letzten Halbzugs von Zug n (Gegner und eigener)
export const eigenPly=(a,n)=>a.seite=='w'?2*n-2:2*n-1;
export const endePly=(a,n)=>Math.min(a.zuege.length,2*n);          // Halbzüge 0..endePly-1 gehören zu den Zügen 1..n
export const zugNr=ply=>Math.floor(ply/2)+1;
export const rueckZug=n=>Math.max(1,n-RUECK+1);                   // erster Zug der Wiederholung nach einem Fehler bei Zug n

// ---------- 2. Kofferpacken
// Ablauf je Lauf: schritt() liefert abwechselnd {art:'coach'} (Gegnerzug, wird automatisch gespielt) und {art:'du'} (dein Zug, antworte(san)).
// Phasen: zeigen (Coach zeigt den neuen Block) -> spielen (du spielst von vorn bis Ende Block) -> block (geschafft) -> … -> fertig
export function koffer(idx,id,{block=BLOCK.std}={}){const a=auf(idx,id),G=Math.max(BLOCK.min,Math.min(BLOCK.max,block));
 const s={a,G,gelernt:0,ziel:0,pos:0,phase:'zeigen',laeufe:0,fehlerNr:0,fehlZug:new Set,versuche:{},letzterFehler:null,offen:[]};
 s.ziel=Math.min(a.laenge,G);
 s.neuerBlock=()=>{const von=s.gelernt+1,bis=s.ziel,plies=[];for(let p=endePly(a,von-1)*1;p<endePly(a,bis);p++)plies.push({ply:p,san:a.zuege[p],eigen:a.eigen[p],n:zugNr(p),fen:a.fen[p]});return{von,bis,plies}};
 s.starten=()=>{s.pos=0;s.phase='spielen';s.laeufe++;return s};
 s.schritt=()=>{if(s.phase!='spielen')return{art:'aus'};const e=endePly(a,s.ziel);if(s.pos>=e){const alt=s.gelernt;s.gelernt=s.ziel;s.phase=s.gelernt>=a.laenge?'fertig':'block';
   const fr=[];for(let z=ETAPPE;z<=s.gelernt;z+=ETAPPE)if(z>alt&&(a.L.f||{})[z])fr.push(z);
   const fa=a.L.fa;if(fa&&fa.z>alt&&fa.z<=s.gelernt)fr.push('a');   // Abzweigfrage: nach dem Block, in dem die Antwort auf die Abweichung liegt
   fr.sort((x,y)=>(x=='a'?fa.z+.5:x)-(y=='a'?fa.z+.5:y));s.offen=fr;
   return{art:'ende',gelernt:s.gelernt,fertig:s.phase=='fertig',fragen:fr}}
  const p=s.pos;if(!a.eigen[p]){s.pos++;return{art:'coach',ply:p,san:a.zuege[p],fen:a.fen[p],lan:a.lan[p]}}
  return{art:'du',ply:p,n:zugNr(p),soll:a.zuege[p],fen:a.fen[p],lan:a.lan[p]}};
 // Lauf ab Zug n (bis `bis`), z. B. nur die letzten Züge nach einem Fehler
 s.ab=(n,bis=s.ziel)=>{s.ziel=Math.min(a.laenge,bis);s.pos=endePly(a,n-1);s.phase='spielen';s.laeufe++;s.letzterFehler=null;return s};
 // Antwort auf einen 'du'-Schritt. Richtig: weiter. Falsch: Phase 'fehler'; dann ab(von) = letzte Züge wiederholen oder zeigen() = Block ansehen.
 s.antworte=san=>{const p=s.pos,soll=a.zuege[p],ok=norm(san)==norm(soll);const n=zugNr(p);
  s.versuche[n]=(s.versuche[n]||0)+1;
  if(ok){s.pos++;return{ok:true,soll,n}}
  s.fehlZug.add(n);s.fehlerNr++;s.letzterFehler={n,soll,gespielt:san,ply:p};s.phase='fehler';
  return{ok:false,soll,n,gespielt:san,von:rueckZug(n),block:s.neuerBlock()}};
 s.zeigen=()=>{s.phase='zeigen';return s};
 s.weiter=(wieviel=G)=>{if(s.phase!='block')return s;s.ziel=Math.min(a.laenge,s.gelernt+Math.max(1,Math.min(BLOCK.max*2,wieviel)));s.phase='zeigen';return s};
 s.frage=(zug,rng=Math.random)=>frage(a.L,zug,rng);
 // Ergebnis für lernen.js: Zug fehlerfrei in allen Läufen = ok; mit Fehler = falsch (nur Züge bis `gelernt` bzw. bis zum Fehler)
 s.ergebnis=()=>{const ok=[],falsch=[];for(let n=1;n<=Math.max(s.gelernt,s.letzterFehler?.n||0);n++)(s.fehlZug.has(n)?falsch:ok).push(n);
  return{linie:id,gelernt:s.gelernt,laenge:a.laenge,fehler:s.fehlerNr,laeufe:s.laeufe,ok:ok.filter(n=>n<=s.gelernt),falsch}};
 return s}

// Warum-Frage der Etappe `zug` (Linienfeld f): Antworten gemischt, r = Index der richtigen
export function frage(L,zug,rng=Math.random){const f=zug=='a'?L.fa:(L.f||{})[zug];if(!f)return null;
 const o=f.o.map((t,i)=>[t,i==f.r]);for(let i=o.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[o[i],o[j]]=[o[j],o[i]]}
 return{q:f.q,o:o.map(x=>x[0]),r:o.findIndex(x=>x[1]),w:f.w}}
// ZG.5: Stellung der Warum-Frage nach dem eigenen Zug n. Nennt die Frage einen Zug der Linie mit Nummer („Warum spielst du 5.Sbd2“,
// „Du spielst 8…e5“), die Stellung davor, sonst die nach Zug n. ply: Index in a.fen, letzter: der Halbzug davor (SAN). de: SAN → deutsch
export function frageStellung(a,n,q,de){const p=eigenPly(a,+n);if(!(p<a.zuege.length))return null;
 const g=/(\d+)\.(\s?(?:\.\.\.?|…))?\s?([KDTLSa-h0O][^\s,.;:!?]*)/.exec((q||'').replace(/(\d+)…/g,'$1....')),ply=g?2*(+g[1]-1)+(g[2]?1:0):-1;
 const da=ply>=0&&ply<=p&&de(a.zuege[ply])==g[3].replace(/[+#]$/,'')+(a.zuege[ply].match(/[+#]$/)?.[0]||''),h=da?ply:p+1;
 return{ply:h,fen:a.fen[h],letzter:h?a.zuege[h-1]:undefined}}

// ---------- 3. Prüfung: ohne Anzeige so weit wie möglich; beim ersten Fehler Schluss
export function pruefung(idx,id){const a=auf(idx,id),s={a,pos:0,tiefe:0,ende:false,fehler:null};
 s.schritt=()=>{if(s.ende)return{art:'aus'};while(s.pos<a.zuege.length&&!a.eigen[s.pos]){const p=s.pos++;return{art:'coach',ply:p,san:a.zuege[p],fen:a.fen[p],lan:a.lan[p]}}
  if(s.pos>=a.zuege.length){s.ende=true;return{art:'ende',tiefe:s.tiefe,von:a.laenge,voll:true}}
  return{art:'du',ply:s.pos,n:zugNr(s.pos),fen:a.fen[s.pos]}};
 s.antworte=san=>{const p=s.pos,soll=a.zuege[p];if(norm(san)==norm(soll)){s.pos++;s.tiefe++;return{ok:true,tiefe:s.tiefe}}
  s.ende=true;s.fehler={n:zugNr(p),soll,gespielt:san,ply:p};return{ok:false,soll,tiefe:s.tiefe,von:a.laenge,n:zugNr(p),abzweig:abzweigAn(a.L,p)}};
 s.aufgeben=()=>{s.ende=true;return{tiefe:s.tiefe,von:a.laenge}};
 s.ergebnis=()=>({linie:id,tiefe:s.tiefe,von:a.laenge,fehler:s.fehler});
 return s}
// Weicht der Gegner später ab: Abzweigpunkte der Linie bei Halbzug p (nur Hinweis, wenn die Gegnerzüge in einer anderen Variante liegen)
export const abzweigAn=(L,p)=>(L.az||[]).filter(([ply])=>ply>=p-1&&ply<=p+1).map(([ply,san,lid])=>({ply,san,linie:lid}));

// ---------- 3a. Linien-Namen (RU.11): Eine Linie heißt nach dem Zug, mit dem sie sich von allen anderen Linien ihres Systems trennt
// (erster Halbzug nach dem längsten gemeinsamen Anfang mit einer anderen Linie), am Brett gelesen: Figur, Ziel, Schlag, Schach, Angriff.
// Gleiche Namen im System bekommen den früheren Zug, an dem sie sich trennen („über 1…Sf6“), oder „früh“ dazu. linien.json bleibt unverändert.
export const NAME_MAX=40;
const FIG={p:['Bauer','den Bauern','dem Bauern','Bauern'],n:['Springer','den Springer','dem Springer','Springer'],b:['Läufer','den Läufer','dem Läufer','Läufer'],
 r:['Turm','den Turm','dem Turm','Türme'],q:['Dame','die Dame','der Dame','Damen'],k:['König','den König','dem König','Könige']},WERT={p:1,n:3,b:3,r:5,q:9,k:0};
export const deSan=s=>String(s).replace(/[NBRQK]/g,c=>({N:'S',B:'L',R:'T',Q:'D',K:'K'})[c]);
export const zugMarke=(ply,san)=>`${zugNr(ply)}${ply%2?'…':'.'}${deSan(san)}`;
const lcp=(x,y)=>{let i=0;while(i<x.length&&i<y.length&&x[i]==y[i])i++;return i};
// Sätze zu einem Zug am Brett, vom genauesten zum kürzesten; frueh: „früh“ nach dem Verb. eigen: nur Kurzformen (ohne „Er“).
export function zugSaetze(fen,san,{eigen=false,frueh=false}={}){const c=new Chess(fen),m=c.move(san),[N,A,D,P]=FIG[m.piece],to=m.to,schach=c.inCheck(),f=frueh?' früh':'',F=frueh?'Früh: ':'';
 const er=(verb,rest)=>`Er ${verb}${f} ${rest}`;let l=[],k=[];
 if(m.flags.includes('k')||m.flags.includes('q')){const w=m.flags.includes('k')?'kurz':'lang';l=[er('rochiert',w)];k=[`${F}${w=='kurz'?'Kurze':'Lange'} Rochade`]}
 else if(m.captured){const s=schach?' mit Schach':'';
  if(m.captured==m.piece&&m.piece!='p'){l=[er('tauscht',`die ${P} auf ${to}${s}`)];k=[`${F}${N}tausch auf ${to}${s}`]}
  else{l=[er('schlägt',`mit ${D} auf ${to}${s}`),er('schlägt',`auf ${to}${s}`)];k=[`${F}${N} schlägt auf ${to}${s}`]}}
 else if(schach){l=[er('gibt',`mit ${D} auf ${to} Schach`)];k=[`${F}${N} auf ${to} mit Schach`]}
 else{const g=m.color=='w'?'b':'w',ziel=[];
  for(const r of c.board())for(const q of r)if(q&&q.color==g&&q.type!='k'&&c.attackers(q.square,m.color).includes(to)&&(WERT[q.type]>WERT[m.piece]||!c.attackers(q.square,g).length))ziel.push(q);
  ziel.sort((x,y)=>WERT[y.type]-WERT[x.type]);const z=ziel[0];
  if(z){const was=z.type=='p'?z.square:`${FIG[z.type][1]} ${z.square}`;l=[er('greift',`mit ${D} ${was} an`),er('greift',`${was} an`)];k=[`${F}${N} greift ${z.square} an`]}
  else if((m.piece=='n'||m.piece=='b')&&m.from[1]==(m.color=='w'?'1':'8')){l=[er('entwickelt',`${A} nach ${to}`)];k=[`${F}${N} nach ${to}`]}
  else{l=[er(m.piece=='p'||m.piece=='k'?'zieht':'stellt',`${A} nach ${to}`)];k=[`${F}${N} nach ${to}`]}}
 return{saetze:eigen?k:[...l,...k],figur:m.piece,farbe:m.color,nach:to,fenNach:c.fen()}}
// Namen aller Linien eines Systems: Map id -> {name, abzweig ('ab 2…Sc6'), ply, san, eigen, fen, figur, nach}. Wird im Index gemerkt.
export function linienNamen(idx,sid){const ck='nm:'+sid;let o=idx.cache.get(ck);if(o)return o;
 const S=idx.sys.get(sid),ls=S.linien.map(L=>auf(idx,L.id)),info=new Map;
 for(const a of ls){let k=0;for(const b of ls)if(b!==a)k=Math.max(k,lcp(a.zuege,b.zuege));
  k=Math.min(Math.max(k,S.vor?S.vor.split(' ').length-1:0),a.zuege.length-1);   // nie innerhalb der Startzüge des Systems (System mit einer Linie)
  info.set(a.id,{a,k,eigen:a.eigen[k]})}
 const satz=(x,o={},rest='')=>{const s=zugSaetze(x.a.fen[x.k],x.a.zuege[x.k],{eigen:x.eigen,...o}).saetze;return(s.find(t=>(t+rest).length<=NAME_MAX)??s.at(-1))+rest};
 for(const x of info.values())x.name=satz(x);
 // Gleichstand: je Linie die nächste gleichnamige suchen; trennen sie sich vor dem Abzweigzug, kommt dieser frühere Zug dazu, sonst „früh“
 const gruppen=()=>{const g=new Map;for(const x of info.values())g.set(x.name,[...(g.get(x.name)||[]),x]);return[...g.values()].filter(v=>v.length>1)};
 for(const grp of gruppen())for(const x of grp){let d=-1;for(const y of grp)if(y!==x)d=Math.max(d,lcp(x.a.zuege,y.a.zuege));
  x.name=d<x.k?satz(x,{},` (über ${zugMarke(d,x.a.zuege[d])})`):satz(x,{frueh:true})}
 for(const grp of gruppen())for(const x of grp)x.name=satz(x,{},` (${zugMarke(x.k,x.a.zuege[x.k])})`);
 o=new Map;for(const [id,x] of info){const z=zugSaetze(x.a.fen[x.k],x.a.zuege[x.k]);
  o.set(id,{name:x.name,abzweig:'ab '+zugMarke(x.k,x.a.zuege[x.k]),ply:x.k,san:x.a.zuege[x.k],eigen:x.eigen,fen:x.a.fen[x.k],figur:z.figur,nach:z.nach})}
 idx.cache.set(ck,o);return o}
export const linienName=(idx,id)=>linienNamen(idx,idx.sn.get(id).id).get(id);
// Alle Namen beider Farben (für tools/stimme.mjs, falls die Namen vertont werden): Liste ohne Doppel
export const RU11_NAMEN=daten=>{const i=index(daten);return[...new Set(daten.systeme.flatMap(S=>[...linienNamen(i,S.id).values()].map(x=>x.name+'.')))]};

// ---------- 4. Fortschritt (stand.kette, liegt im Lernstand von lernen.js und wird mit ihm gespeichert)
export const kstand=stand=>stand.kette??={v:1,l:{}};
const heute=jetzt=>Ln.tag(jetzt);
// Prüfung verbuchen: gesicherte Tiefe = Ergebnis der letzten Prüfung; Stufe der Leiter steigt, wenn die Tiefe gehalten wurde
export function pruefungVerbuchen(stand,idx,id,{tiefe,jetzt=Date.now(),sek=0}){const k=kstand(stand),a=auf(idx,id),d=heute(jetzt),c=k.l[id]??={rek:0,tf:0,st:0,f:d,l:d,n:0,pr:0,h:[]};
 const gehalten=tiefe>=c.tf&&tiefe>0;c.st=gehalten?Math.min(LEITER.length-1,c.st+(c.pr?1:0)):0;c.tf=tiefe;c.rek=Math.max(c.rek,tiefe);c.pr++;c.l=d;
 c.f=d+LEITER[c.st];c.h=[...c.h,[d,tiefe]].slice(-12);c.voll=tiefe>=a.laenge;if(sek)c.sek=Math.round(sek);return c}
// Kofferpacken verbuchen: Lernstand der Linie (ohne Prüfung): gelernte Tiefe zählt als Rekord erst nach Prüfung, Fälligkeit morgen
export function kofferVerbuchen(stand,idx,id,erg,{jetzt=Date.now()}={}){const k=kstand(stand),d=heute(jetzt),c=k.l[id]??={rek:0,tf:0,st:0,f:d+1,l:d,n:0,pr:0,h:[]};
 c.n++;c.gl=Math.max(c.gl||0,erg.gelernt);c.l=d;if(!c.pr)c.f=d+1;return c}
export function warumVerbuchen(stand,id,ok){const c=kstand(stand).l[id];if(!c)return;c.wq=[(c.wq?.[0]||0)+(ok?1:0),(c.wq?.[1]||0)+1]}
export function status(stand,idx,id,{jetzt=Date.now()}={}){const a=auf(idx,id),c=stand.kette?.l?.[id],d=heute(jetzt);
 if(!c)return{id,laenge:a.laenge,tiefe:0,rekord:0,gelernt:0,faellig:false,neu:true,in:null,voll:false};
 return{id,laenge:a.laenge,tiefe:c.tf,rekord:c.rek,gelernt:c.gl||0,faellig:c.pr>0&&c.f<=d||(!c.pr&&c.f<=d),neu:!c.n&&!c.pr,in:c.f-d,voll:!!c.voll,pruefungen:c.pr}}
// Übersicht je System: Linien mit Status, Zahl gesicherter (Tiefe >= min(20, Länge)) und fälliger Linien
export function systemStand(stand,idx,sid,{jetzt=Date.now()}={}){const S=idx.sys.get(sid),l=S.linien.map(x=>({linie:x,...status(stand,idx,x.id,{jetzt})}));
 return{system:S,linien:l,gesichert:l.filter(x=>x.tiefe>=Math.min(20,x.laenge)).length,faellig:l.filter(x=>x.faellig).length,rekordSumme:l.reduce((t,x)=>t+x.rekord,0)}}
// Fällige Linien für „Heute“ (älteste zuerst); fokus wie in lernen.js (Liste von Gruppen-Anfängen)
export function faelligeLinien(stand,idx,{jetzt=Date.now(),fokus=null,max=2}={}){const d=heute(jetzt),o=[];
 for(const [id,c] of Object.entries(stand.kette?.l||{})){if(!c.pr||c.f>d||!idx.lin.has(id))continue;const S=idx.sn.get(id);if(!Ln.imFokus(S.gruppe,fokus))continue;o.push({id,tiefe:c.tf,tage:d-c.f,gruppe:S.gruppe})}
 return o.sort((x,y)=>y.tage-x.tage).slice(0,max)}
// Baustein für den Plan von lernen.js: {id:'k|<linie>',typ:'kette',art:'faellig',sek,…}; Zeit ≈ 6 s je Zug der gesicherten Tiefe
export const heuteItems=(stand,idx,o)=>faelligeLinien(stand,idx,o).map(x=>({id:'k|'+x.id,typ:'kette',art:'faellig',linie:x.id,tiefe:x.tiefe,gruppe:x.gruppe,seite:idx.sn.get(x.id).seite,sek:Math.max(30,x.tiefe*6)}));

// ---------- 5. Übergabe an lernen.js: eigene Züge der Linie als Zugkarten (`z|<epd>|<SAN>`, gleiche IDs wie Lektionskarten)
const ART='main';
export function karte(kat,idx,id,n){const a=auf(idx,id),p=eigenPly(a,n),san=a.zuege[p],fen=a.fen[p],kid=Ln.zugId(fen,san);let k=kat.karten.get(kid);
 const ziel={l:'kette:'+id,art:ART,titel:`${a.S.name}: ${a.name||a.id}`,gruppe:a.S.gruppe,runde:'kette',nr:n};
 if(!k){const m=p>=2?{fen:a.fen[p-2],zuege:[a.zuege[p-2],a.zuege[p-1]]}:null;
  k={id:kid,typ:'zug',fen,epd:epd(fen),soll:san,lan:a.lan[p],seite:a.seite,ok:{},w:{},ziel:[ziel],vor:m,gruppe:a.S.gruppe,kette:true};kat.karten.set(kid,k);kat.nach.zug.push(k);
  for(const o of kat.nach.zug)if(o!==k&&o.epd==k.epd&&o.soll!=k.soll){o.mehrdeutig=k.mehrdeutig=true;(o.andere=o.andere||[]).push({soll:k.soll,ziel:k.ziel});(k.andere=k.andere||[]).push({soll:o.soll,ziel:o.ziel})}}
 else if(!k.ziel.some(z=>z.l==ziel.l))k.ziel.push(ziel);
 return k}
// Alle eigenen Züge der Linien eines Systems (oder aller) in den Katalog; nötig, damit der Planer Kettenkarten kennt. Gibt die Zahl neuer Karten zurück.
export function registriere(kat,idx,{systeme=null}={}){let neu=0;for(const S of idx.daten.systeme){if(systeme&&!systeme.includes(S.id))continue;
 for(const L of S.linien){const a=auf(idx,L.id);for(let n=1;n<=a.laenge;n++){const v=kat.karten.size;karte(kat,idx,L.id,n);if(kat.karten.size>v)neu++}}}
 return neu}
// Zugkarten verbuchen. ok/falsch = Zugnummern (1-basiert); sek je Zug (Voreinstellung 3 s = „gut“).
export function uebergabe(stand,kat,idx,id,{ok=[],falsch=[],sek=3,jetzt=Date.now()}={}){let n=0;
 for(const z of falsch){Ln.antwort(stand,karte(kat,idx,id,z),{ok:false,sek,jetzt});n++}
 for(const z of ok){Ln.antwort(stand,karte(kat,idx,id,z),{ok:true,sek,jetzt});n++}return n}
// Nach Prüfung: Züge 1..tiefe richtig, Zug tiefe+1 falsch (wenn die Linie so lang ist)
export function pruefungUebergeben(stand,kat,idx,id,erg,{jetzt=Date.now(),sek=3}={}){const a=auf(idx,id),ok=[];for(let n=1;n<=erg.tiefe;n++)ok.push(n);
 const falsch=erg.tiefe<a.laenge&&erg.fehler?[erg.tiefe+1]:[];return uebergabe(stand,kat,idx,id,{ok,falsch,sek,jetzt})}

// ---------- 5a. Buch und Engine (RU.9, PLAN 20): Buchende, Herkunft und Bewertung je Zug, Übersicht je System. Rein, ohne DOM.
// Daten: linien.json (q Quelle je Halbzug, th Halbzüge vor dem ersten Stockfish-Zug, e Bewertung am Linienende, sf.tiefe) und, sobald
// vorhanden, linien-wert.json der Spur bt (docs/buch-und-engine.md): linien.<id>.h[i] = [t,e,b,z,d,v,k,u] je Halbzug, ez am Linienende.
// Ohne linien-wert.json gibt es keine Bewertung am Buchende: dann steht die Bewertung am Linienende da, ausdrücklich so benannt.
export const MATT=10000;
export const QUELLE={V:'Startzug des Systems',L:'Zug aus der Lektion',P:'Systemzug',G:'Zug aus Großmeisterpartien',H:'häufigster Zug von Spielern deiner Stärke',S:'Vorschlag von Stockfish',N:'Festlegung im Repertoire'};
// Feste Sätze (gesprochen; Liste RU9_SAETZE für tools/stimme.mjs)
export const QUELLE_SATZ={V:'Das ist der Startzug des Systems.',L:'Der Zug kommt aus der Lektion.',P:'Das ist ein Systemzug.',G:'Großmeister spielen hier meist diesen Zug.',H:'Spieler deiner Stärke spielen hier meist diesen Zug.',S:'Diesen Zug schlägt Stockfish vor.',N:'Diesen Zug legt dein Repertoire fest.'};
export const URTEIL_SATZ={b:'Das ist der beste Zug.',g:'Ein anderer Zug ist gleichwertig.',s:'Es gibt einen besseren Zug.'};
const STUFE=a=>a<25?null:a<=80?'etwas':a<=200?'deutlich':'klar';   // Grenzen wie docs/buch-und-engine.md („In Worten“)
const FARBE=cp=>cp>0?'Weiß':'Schwarz';
export const istMatt=cp=>Number.isFinite(cp)&&Math.abs(cp)>MATT-1000;
// Bewertung (Weiß-Sicht, Hundertstel) als Zahl „+0,3“, „−1,2“, „0,0“; Matt als „+M3“
export function wertZahl(cp){if(istMatt(cp))return`${cp>0?'+':'−'}M${MATT-Math.abs(cp)}`;const t=(Math.abs(cp)/100).toFixed(1).replace('.',',');return t=='0,0'?t:(cp>0?'+':'−')+t}
export function wertWorte(cp){if(istMatt(cp))return`Matt in ${MATT-Math.abs(cp)} für ${FARBE(cp)}`;const s=STUFE(Math.abs(cp));return s?`${s} besser für ${FARBE(cp)}`:'ausgeglichen'}
// Gesprochen: fester Satz je Stufe und Seite; ende = Bewertung am Linienende (ohne linien-wert.json)
export function wertSatz(cp,{ende=false}={}){
 if(istMatt(cp))return ende?`Am Ende der Linie kann ${FARBE(cp)} mattsetzen.`:`${FARBE(cp)} kann mattsetzen.`;
 const s=STUFE(Math.abs(cp));if(!s)return ende?'Am Ende der Linie ist die Stellung ausgeglichen.':'Die Stellung ist ausgeglichen.';
 return ende?`Am Ende der Linie steht ${FARBE(cp)} ${s} besser.`:`${FARBE(cp)} steht ${s} besser.`}
export const bauern=cp=>`${(Math.abs(cp)/100).toFixed(2).replace('.',',')} Bauern`;
// Werte einer Linie aus linien-wert.json, nur wenn sie zur Linie passen (gleiche Zahl der Halbzüge); sonst null (veraltet oder fehlt)
export function werte(W,L){const w=W?.linien?.[L.id];return w&&Array.isArray(w.h)&&w.h.length==L.z.split(' ').length?w:null}
const sfTiefe=(idx,W,o)=>o?.tiefe??idx?.daten?.sf?.tiefe??18;
// Buchende einer Linie: {zug (letzter Buchzug, wie theorieZug), ply (= th), cp (Weiß-Sicht) oder null, tiefe, wo:'buch'|'linie'|null, ganz, text, sprich}
export function buchende(a,W=null,{tiefe=18}={}){const L=a.L,n=a.zuege.length,th=Math.min(L.th??n,n),w=werte(W,L),zug=th?zugNr(th-1):0,ganz=th>=n;
 let cp=null,t=tiefe,wo=null;
 if(w){wo='buch';if(!ganz){cp=w.h[th][1];t=w.h[th][0]}else{cp=w.ez;t=W.einst?.tiefe??tiefe}}
 else if(Number.isFinite(L.e)){wo='linie';cp=L.e}
 const kopf=ganz?`Die ganze Linie ist Buch (bis Zug ${zugNr(n-1)})`:zug?`Buch endet nach Zug ${zug}`:'Die Linie beginnt mit Stockfish-Zügen';
 const wert=cp==null?'':wo=='buch'?` · es steht ${wertZahl(cp)}, ${wertWorte(cp)} (Stockfish, Tiefe ${t})`:` · am Ende der Linie (Zug ${zugNr(n-1)}) ${wertZahl(cp)}, ${wertWorte(cp)} (Stockfish, Tiefe ${t})`;
 const sprich=[!ganz&&zug?`Bis Zug ${zug} ist das Theorie. Danach schlägt die Engine den Zug vor: Hier lernst du Stellungen, keine feste Theorie.`:'',cp==null?'':wertSatz(cp,{ende:wo=='linie'})].filter(Boolean).join(' ');
 return{zug,ply:th,cp,tiefe:t,wo,ganz,text:kopf+wert,sprich}}
// Ein Zug der Linie (Halbzug ply): Herkunft und Bewertung. {ply,n,san,eigen,buch,q,herkunft,urteil,cp (nach dem Zug, Weiß-Sicht) oder null,text,sprich}
export function zugInfo(a,ply,W=null,{tiefe=18,de=s=>s}={}){const L=a.L,q=(L.q||'')[ply]||'',san=a.zuege[ply],eigen=a.eigen[ply],w=werte(W,L),r=w?.h[ply],weiss=ply%2==0;
 let herkunft=QUELLE[q]||'Zug der Linie',urteil=null,k=null,cp=null;
 if(q=='S')herkunft+=`, Tiefe ${r?r[0]:tiefe}`;
 if(r){const [,e,b,z,d,v]=r;k=r[6];
  if(k=='b')urteil=z?`bester Zug; zweitbester ${de(z)}, ${bauern(d)} schwächer`:'einziger Zug';
  else if(k=='g')urteil=`gleichwertig mit ${de(norm(b)==norm(san)?z:b)}`;
  else urteil=`${de(b)} ist um ${bauern(v)} besser`;
  cp=istMatt(e)?e:e-(weiss?v:-v)}
 else if(eigen&&q!='S'&&Number.isFinite(L.v))urteil=`höchstens ${bauern(L.v)} schwächer als der beste Zug (Tiefe ${tiefe})`;
 const buch=ply<(L.th??Infinity),nr=`${zugNr(ply)}${weiss?'.':'…'} ${de(san)}`;
 const text=`${nr}: ${herkunft}${buch?'':' (nach dem Buch)'}${urteil?' · '+urteil:''}${cp!=null?` · danach ${wertZahl(cp)}, ${wertWorte(cp)}`:''}`;
 const sprich=[QUELLE_SATZ[q]||'',k?URTEIL_SATZ[k]:'',cp!=null?wertSatz(cp):''].filter(Boolean).join(' ');
 return{ply,n:zugNr(ply),san,eigen,buch,q,herkunft,urteil,cp,text,sprich}}
// Übersicht je System (für „Mein Repertoire“): Zahl der Linien, Buchtiefe kürzeste/mittlere (Median)/längste in Zügen, Bewertung am Buchende
export function uebersicht(idx,sid,W=null,o={}){const S=idx.sys.get(sid),t=sfTiefe(idx,W,o),b=S.linien.map(L=>buchende(auf(idx,L.id),W,{tiefe:t})),n=b.length;
 const z=b.map(x=>x.zug).sort((x,y)=>x-y),mittel=Math.round((z[(n-1)>>1]+z[n>>1])/2),cps=b.map(x=>x.cp).filter(x=>x!=null),wo=b.some(x=>x.wo=='buch')?'buch':cps.length?'linie':null;
 const von=cps.length?Math.min(...cps):null,bis=cps.length?Math.max(...cps):null,h=b[0];
 const text=`${n} ${n==1?'Linie':'Linien'} · Buch bis Zug ${z[0]}, ${mittel} und ${z[n-1]} (kürzeste, mittlere, längste)`+(von==null?'':` · ${wo=='buch'?'am Buchende':'am Linienende'}: ${h.cp==null?'':`Hauptlinie ${wertZahl(h.cp)} (${wertWorte(h.cp)}), `}${n==1&&h.cp!=null?'':`alle Linien ${von==bis?wertZahl(von):`${wertZahl(von)} bis ${wertZahl(bis)}`} `}(Stockfish, Tiefe ${t})`).replace(', (',' (');
 return{id:sid,name:S.name,seite:S.seite,linien:n,kurz:z[0],mittel,lang:z[n-1],von,bis,haupt:h.cp,wo,tiefe:t,text}}
// RU.7: feste Sätze, die Kofferpacken, „Baum ansehen“ (baum.js) und die Zugkarten (app.js zugKarte) jetzt sprechen; „Satz:“ steht vor
// einem Zug („fester Satz: Zug.“). Die App schreibt sie als Zeichenkette, damit tools/ton-luecken.mjs sie prüft; tests/ru7.test.mjs hält
// beides gleich.
export const TON=['Beim ersten Fehler ist Schluss.','Bei einem Fehler geht es nur ein paar Züge zurück.',
 'Dein Zug im Repertoire:','Was spielt dein Gegner?','Hier endet der Baum.','So schlägt er zu. Pass auf, dass du nicht so spielst.','So bestrafst du ihn.',
 'Ziel:','Dein Zug.','In anderen Lektionen ist hier ein anderer Zug das Ziel.','Auch gut.','Das Ziel hier:','Spielbar.','Spielbar, Stockfish wertet ihn sogar höher.','Das Repertoire nimmt hier:'];
// Alle festen Sätze dieser Schicht (RU.9, dazu TON aus RU.7) für tools/stimme.mjs
export const RU9_SAETZE=(()=>{const o=new Set([...Object.values(QUELLE_SATZ),...Object.values(URTEIL_SATZ),...TON]);
 for(const ende of [false,true])for(const cp of [0,50,-50,150,-150,300,-300,MATT-1,-(MATT-1)])o.add(wertSatz(cp,{ende}));return[...o]})();

// ---------- 6. Oberfläche. ctx ={B, say, ask, acts, input, choose, pause, alive, bar, line, de, talk (Element #talk), stand, kat, idx, save, hint?}
// Texte laufen über ctx.say/ctx.ask, damit die Trainerstimme mitspricht (Zuglisten bleiben stumm).
const CSS=`.kt{padding:4px 2px}.kt .kh{margin:6px 0 4px;font-size:20px;font-weight:600}.kt .kab{margin:-2px 0 6px;font-size:14px;color:var(--sec,#636366)}.kt .rek{font-size:56px;font-weight:700;line-height:1.1;margin:8px 0}.kt .rek small{font-size:20px;font-weight:500;color:var(--sec,#636366)}
.kt .etap{display:flex;gap:3px;margin:10px 0}.kt .etap i{flex:1;height:8px;border-radius:4px;background-color:var(--fill,#7878801f);background-repeat:no-repeat}.kt .etap i.now{box-shadow:0 0 0 2px var(--tint,#0a84ff)}
.kt .mut{color:var(--sec,#636366);font-size:15px;line-height:1.4;margin:4px 2px}.kt .sec:first-child{margin-top:4px}.kt .les{width:100%}.kt .seg{margin-top:6px}
.kt .zl{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0 2px}.kt .zg{font:inherit;font-size:15px;padding:4px 8px;border-radius:8px;border:0;background:var(--fill,#7878801f);color:inherit}.kt .zg.sf{font-style:italic;opacity:.8}.kt .zg.on{box-shadow:0 0 0 2px var(--tint,#0a84ff)}
.kt .be{flex-basis:100%;font-size:14px;color:var(--sec,#636366);border-left:3px solid var(--tint,#0a84ff);padding:2px 8px;margin:2px 0}.kt .zi{min-height:1.4em}`;
export const stil=()=>{if(typeof document!='undefined'&&!document.getElementById('kt-css')){const s=document.createElement('style');s.id='kt-css';s.textContent=CSS;document.head.append(s)}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Kopf jeder Übung (RU.11): oben der Name der Linie, darunter klein System und Abzweigzug, damit man jederzeit weiß, wo man ist
export const kopfHTML=(idx,a,vor='')=>{const n=linienName(idx,a.id);return`<div class="kh">${esc(vor+n.name)}</div><div class="kab">${esc(a.S.name)} · ${esc(n.abzweig)}</div>`};
// Ein Zug je Nummer: „1. e4 c5  2. Sf3 Sc6“; nur wenn der Block mit Schwarz beginnt „1… c5“
export const zugText=(a,plies,de)=>plies.map((p,i)=>(p.ply%2==0?(i?'  ':'')+`${p.n}.\u00a0`:i?'\u00a0':`${p.n}…\u00a0`)+de(p.san)).join('');
// RU.9: Zugliste zum Antippen (data-p = Halbzug), Buchzüge und Stockfish-Züge unterscheidbar, Buchende als Marke nach dem letzten Buchzug
export function zugListeHTML(a,plies,de,{ende=null}={}){const th=a.L.th??a.zuege.length;let o='<div class="zl" aria-label="Züge zum Antippen">';
 plies.forEach((p,i)=>{const nr=p.ply%2==0?`${p.n}.\u00a0`:i?'':`${p.n}…\u00a0`;o+=`<button class="zg${p.ply<th?'':' sf'}" data-p="${p.ply}">${nr}${esc(de(p.san))}</button>`;
  if(ende&&p.ply==th-1&&th<a.zuege.length)o+=`<span class="be">${esc(ende.text)}</span>`});return o+'</div><div class="zi mut" data-zi aria-live="polite"></div>'}
// Antippen aktivieren: Zug aufs Brett, Herkunft und Bewertung in die Zeile darunter, gesprochen über ctx.ton (ohne neue Blase:
// say() würde #talk kürzen und die Liste verdrängen). Rückgabe: Funktion zum Abschalten (vor dem Nachspielen). Ohne DOM passiert nichts.
export function antippbar(ctx,a,{W=null,tiefe=18}={}){const {B,talk,de}=ctx,z=talk.querySelector?.('[data-zi]'),bs=[...(talk.querySelectorAll?.('[data-p]')||[])];
 bs.forEach(b=>b.onclick=()=>{const p=+b.dataset.p,i=zugInfo(a,p,W,{tiefe,de}),c=new Chess(a.fen[p]),m=c.move(a.zuege[p]);
  B.set(c.fen(),{side:a.seite,last:m});for(const x of bs)x.classList?.toggle('on',x===b);if(z)z.textContent=i.text;ctx.ton?.(i.sprich)});
 return()=>{for(const b of bs){b.onclick=null;b.disabled=true}}}
export const plyListe=(a,von,bis)=>{const o=[];for(let p=von;p<bis;p++)o.push({ply:p,san:a.zuege[p],eigen:a.eigen[p],n:zugNr(p),fen:a.fen[p]});return o};
export const theorieZug=a=>Math.max(1,Math.ceil((a.L?a.L.th:a.th)/2));   // letzter Zug, der noch Theorie ist (danach Motorvorschlag)
// Fortschrittsbalken: ein Kästchen je Etappe (5 Züge), gefüllt nach gelernter bzw. gesicherter Tiefe
export function balkenHTML(laenge,{gelernt=0,jetzt=0,tiefe=0}={}){let o='<div class="etap" role="img" aria-label="Fortschritt in Etappen">';const g=Math.max(gelernt,tiefe);
 for(let e=0;e<Math.ceil(laenge/ETAPPE);e++){const von=e*ETAPPE+1,bis=Math.min(laenge,von+ETAPPE-1),f=g>=bis?1:Math.max(0,Math.min(1,(g-von+1)/(bis-von+1))),c=jetzt>=von&&jetzt<=bis?'now':'';
  o+=`<i class="${c}" style="background-image:linear-gradient(90deg,var(--green,#1a7f37) ${Math.round(f*100)}%,transparent 0)" title="Zug ${von} bis ${bis}"></i>`}return o+'</div>'}
const segHTML=(wert)=>`<div class="seg" role="radiogroup" aria-label="Züge pro Block">${[2,3,4,5,6,7,8].map(n=>`<button role="radio" aria-checked="${n==wert}" class="${n==wert?'on':''}" data-b="${n}">${n}</button>`).join('')}</div>`;
const modusHTML=(m)=>`<div class="seg" role="radiogroup" aria-label="Was möchtest du tun?">${[['lernen','Lernen'],['pruefen','Prüfung']].map(([k,t])=>`<button role="radio" aria-checked="${k==m}" class="${k==m?'on':''}" data-m="${k}">${t}</button>`).join('')}</div>`;
const rowText=(x)=>{const a=x.linie,th=theorieZug(a);return(x.neu?'Neu':x.pruefungen?`Rekord ${x.rekord} von ${x.laenge}`:`Gelernt bis Zug ${x.gelernt}, noch nicht geprüft`)+` · Theorie bis Zug ${Math.min(th,x.laenge)}`};

// Auswahl: Systeme (eines oder mehrere), Modus, Blockgröße, Linie. Liefert {linie, block, modus:'lernen'|'pruefen'} oder null (zurück).
export async function kettenWahl(ctx,{system,systeme,block=BLOCK.std,modus='lernen'}){stil();const {talk,stand,idx,acts}=ctx,ids=systeme||[system];let bl=block,md=modus;
 return new Promise(res=>{const z=()=>{const t=ids.map(sid=>{const S=idx.sys.get(sid),st=systemStand(stand,idx,sid);
   return`<h3 class="sec"><span>${esc(S.name)}</span><span>${st.gesichert} von ${st.linien.length} gesichert${st.faellig?`, ${st.faellig} fällig`:''}</span></h3><div class="list">${st.linien.map(x=>`<button class="les" data-l="${esc(x.linie.id)}"><span class="tx"><b>${esc(linienName(idx,x.linie.id).name)}</b><small>${esc(linienName(idx,x.linie.id).abzweig)} · ${esc(rowText(x))}</small><span class="pb" aria-hidden="true"><i style="--v:${x.laenge?Math.min(100,Math.max(x.tiefe,x.gelernt)/x.laenge*100):0}%"></i></span></span>${x.faellig&&!x.neu?'<em class="verw">fällig</em>':''}</button>`).join('')}</div>`}).join('');
  talk.innerHTML=`<div class="kt"><h3 class="sec"><span>Was möchtest du tun?</span></h3>${modusHTML(md)}${md=='lernen'?`<h3 class="sec"><span>Züge pro Block</span></h3>${segHTML(bl)}<div class="mut">Ich zeige dir einen Block, du spielst ihn nach. Danach kommen Züge dazu, bis die Linie sitzt.</div>`:'<div class="mut">Ohne Anzeige und ohne Tipp, so weit du kommst. Beim ersten Fehler ist Schluss. Dein Rekord bleibt stehen.</div>'}${t}</div>`;
  talk.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{bl=+b.dataset.b;z()});talk.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{md=b.dataset.m;z()});
  talk.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>res({linie:b.dataset.l,block:bl,modus:md}))};
  z();acts([['Zurück',()=>res(null)]])})}

// Eine Linie lernen: Blöcke, Fehlerbehandlung, Warum-Fragen, danach Prüfung. Speichert über ctx.save().
// ST.2: dieselbe Sprechfassung höchstens einmal je Lauf (s = Kofferpacken-Zustand), wiederholt bleibt sie stumm; die Schrift bleibt
const gesagt=new WeakMap,einmal=(s,v)=>{let g=gesagt.get(s);if(!g)gesagt.set(s,g=new Set);return v&&!g.has(v)?(g.add(v),v):null};
export async function kettenLauf(ctx,id,{block=BLOCK.std,direktPruefung=false}={}){stil();
 const {B,say,ask,acts,input,choose,pause,alive,bar,line,de,talk,stand,kat,idx,save}=ctx,a=auf(idx,id),side=a.seite,th=Math.min(theorieZug(a),a.laenge);let hinweis=false;
 const W=ctx.wert||null,tiefe=sfTiefe(idx,W),be=buchende(a,W,{tiefe});
 const kopf=(s,txt,liste='')=>{talk.innerHTML=`<div class="kt">${kopfHTML(idx,a)}${balkenHTML(a.laenge,{gelernt:s?.gelernt||0,jetzt:s?(s.gelernt||0)+1:0,tiefe:status(stand,idx,id).tiefe})}<div class="mut">${esc(txt||'')}</div>${liste}</div>`};
 const spiel=async(plies,sek=650)=>{for(const p of plies){await pause(sek);alive();const c=new Chess(p.fen),m=c.move(p.san);B.set(c.fen(),{side,last:m})}};
 let st=null;
 if(!direktPruefung){
  const s=st=koffer(idx,id,{block});B.set(a.fen[0],{side});
  while(s.phase!='fertig'){
   if(s.phase=='zeigen'){const b=s.neuerBlock();kopf(s,s.letzterFehler?`Noch einmal der Block, Zug ${b.von} bis ${b.bis}.`:`Block: Zug ${b.von} bis ${b.bis}.`,zugListeHTML(a,b.plies,de,{ende:be}));
    B.set(a.fen[endePly(a,b.von-1)],{side});ask(s.letzterFehler?`Noch einmal Zug ${b.von} bis ${b.bis}. Schau genau hin.`:`Zug ${b.von} bis ${b.bis}. Merk dir die Züge.`,'',einmal(s,s.letzterFehler?'Schau noch einmal genau hin.':'Schau zu und merk dir die Züge.'));line?.('');   // Zugliste steht antippbar im Kopf (RU.9)
    if(!hinweis&&th<a.laenge&&b.bis>th){hinweis=true;say(be.text,'',be.sprich)}   // RU.9: Buchende mit Bewertung und Tiefe
    await spiel(b.plies);const aus=antippbar(ctx,a,{W,tiefe});await choose([['Ich habe sie',1,1]]);aus();alive();s.letzterFehler=null;s.starten();B.set(a.fen[0],{side});{const t=`Spiele alles von vorn bis Zug ${s.ziel}.`;ask(t,'',einmal(s,t))}}
   const x=s.schritt();
   if(x.art!='ende'){await zugSpielen(ctx,s,x,true);continue}
   if(x.art=='ende'){bar?.(1);acts([]);kofferVerbuchen(stand,idx,id,s.ergebnis());save?.();
    for(const z of x.fragen)await warumFrage(ctx,s,id,z);
    if(s.phase=='fertig')break;
    kopf(s,`Geschafft: ${s.gelernt} von ${a.laenge} Zügen.`);ask('Wie viele Züge weiter?','',einmal(s,'Wie viele Züge weiter?'));
    const w=await choose([[`+${s.G} Züge`,s.G,1],['+2',2],['+3',3],['+8',8],['Prüfung',-1],['Schluss',-2]].filter((x,i,l)=>l.findIndex(y=>y[1]==x[1])==i));alive();ask('');
    if(w==-1)break;if(w==-2){fertigKoffer(ctx,id,s);return{gelernt:s.gelernt}}
    s.weiter(w)}}
  fertigKoffer(ctx,id,s)}
 return pruefen(ctx,id,st)}
// Ein Schritt des Laufs auf dem Brett. Nach einem Fehler geht es nur wenige Züge zurück, auf Wunsch wird der Block noch einmal gezeigt.
// RU.4: ctx.ru = unterschied.json, ctx.rb = {w, b} Bäume aus baum.js (ohne beides wie bisher). Tipp in Stufen, Verwechslung nach falschem
// Zug, kurzer Unterschied nach dem richtigen (einmal je Stellung und Tag, ohne Bestätigung). Erst hier geladen: unterschied.js und
// baum.js importieren kette.js.
const ruLaden=ctx=>ctx.ru&&ctx.rb?Promise.all([import('./unterschied.js'),import('./baum.js')]).catch(()=>[null,null]):Promise.resolve([null,null]);
async function zugSpielen(ctx,s,x,block=false){const {B,say,ask,acts,input,choose,pause,alive,bar,de}=ctx,a=s.a,side=a.seite;
 if(x.art=='coach'){await pause(450);alive();const c=new Chess(x.fen),m=c.move(x.san);B.set(c.fen(),{side,last:m});return}
 const [Ur,Bm]=await ruLaden(ctx);alive();const H=Ur?.hilfe(ctx.ru,ctx.rb[side],x.fen,x.soll)||null,hf=Bm?.ruHilfe(ctx,Ur,H,{side,fen:x.fen,von:x.lan.slice(0,2)});
 bar?.(x.ply/endePly(a,s.ziel));acts([['Tipp',()=>hf?hf.tipp():ctx.hint?.(x.lan.slice(0,2))]]);
 const {m}=await input(side);alive();const r=s.antworte(m.san);if(r.ok){if(hf){acts([]);await hf.richtig(ctx.stand,(side=='w'?'weiss':'schwarz')+' '+Ur.epd(x.fen));alive()}return}
 acts([]);if(hf){await hf.falsch(m);alive()}const c=new Chess(x.fen),mm=c.move(r.soll);B.set(c.fen(),{side,last:mm});say(`Gesucht war ${de(r.soll)} (Zug ${r.n}).`,'trap',einmal(s,`Gesucht war: ${de(r.soll)}.`));
 {const e=ctx.erklaere?.(x.fen,r.soll);if(e?.t){const t=`${de(r.soll)}. ${e.t}`;say(t,'',einmal(s,sprechfassung(t)))}}hf?.nah();   // Warum dieser Zug (TE.8); bei richtigen Zügen bleibt die Kette ohne Text im Fluss
 const v=await choose([[r.von==1?'Von Zug 1 wiederholen':`Ab Zug ${r.von} wiederholen`,1,1],...(block?[['Block noch einmal zeigen',2]]:[])]);alive();
 if(v==2){s.zeigen();return}
 s.ab(r.von);B.set(a.fen[s.pos],{side});{const t=`Noch einmal ab Zug ${r.von}.`;ask(t,'',einmal(s,t))}}
// Nach einer Prüfung: nur die Stelle mit dem Fehler üben. Beginnt wenige Züge davor und geht bis zur schon gelernten Tiefe.
export async function fehlerRunde(ctx,id,{tiefe}){stil();const {B,say,ask,acts,bar,stand,idx,talk}=ctx,a=auf(idx,id),n=Math.min(a.laenge,tiefe+1),st=status(stand,idx,id),von=rueckZug(n),s=koffer(idx,id);
 s.ab(von,Math.max(n,st.gelernt,st.rekord));talk.innerHTML=`<div class="kt">${kopfHTML(idx,a)}<div class="mut">Zug ${von} bis ${s.ziel}. Bei einem Fehler geht es nur ein paar Züge zurück.</div></div>`;
 B.set(a.fen[s.pos],{side:a.seite});ask(`Noch einmal ab Zug ${von}.`,'',`Noch einmal ab Zug ${von}. Bei einem Fehler geht es nur ein paar Züge zurück.`);
 for(;;){const x=s.schritt();if(x.art=='ende')break;await zugSpielen(ctx,s,x)}
 acts([]);ask('');bar?.(null);say('Geschafft. Diese Züge sitzen jetzt besser.','good');return{fehler:s.fehlerNr}}
function fertigKoffer(ctx,id,s){const e=s.ergebnis();uebergabe(ctx.stand,ctx.kat,ctx.idx,id,{ok:e.ok,falsch:e.falsch});ctx.save?.()}
// Warum-Frage (Etappe 5, 10, 15, 20 oder 'a' = Abweichung des Gegners). Antwort wird verbucht; die Erklärung wird gesprochen.
// ZG.5: Frage und Erklärung stehen in der Stellung, nach der sie fragen (frageStellung), damit die Vorführung dort zeigt; danach wieder das Ende des Blocks.
// ST.2: die Zugnummer der Frage steht nur in der Schrift.
async function warumFrage(ctx,s,id,z){const {B,say,ask,choose,alive,stand,save,de}=ctx,f=s.frage(z);if(!f)return;
 const a=s.a,stell=(i)=>B.set(a.fen[i],{side:a.seite,last:i?new Chess(a.fen[i-1]).move(a.zuege[i-1]):undefined}),q=z=='a'?null:frageStellung(a,z,f.q,de);if(q)stell(q.ply);
 ask(z=='a'?`Der Gegner weicht ab. ${f.q}`:`Zug ${z}: ${f.q}`,'',z=='a'?undefined:f.q);const v=await choose(f.o.map((t,i)=>[t,i]));alive();const ok=v==f.r;warumVerbuchen(stand,id,ok);ask('');say(ok?`Richtig. ${f.w}`:`Nicht ganz. ${f.w}`,ok?'good':'trap');save?.();await choose([['Weiter',1,1]]);alive();if(q)stell(endePly(a,s.gelernt))}

// Prüfung: ohne Anzeige, ohne Tipp. Ergebnis wird verbucht und als Zugkarten übergeben. Rückgabe {tiefe, von, rekord, neuerRekord, fehler, abzweig}.
export async function pruefen(ctx,id){stil();const {B,say,ask,acts,input,pause,alive,bar,de,talk,stand,kat,idx,save}=ctx,a=auf(idx,id),side=a.seite,vorher=status(stand,idx,id).rekord,t0=Date.now();
 const p=pruefung(idx,id);B.set(a.fen[0],{side});let abz=[];
 talk.innerHTML=`<div class="kt">${kopfHTML(idx,a,'Prüfung: ')}<div class="mut">Ohne Anzeige so weit wie möglich. Beim ersten Fehler ist Schluss.</div></div>`;ask('Prüfung. Spiel die Linie von vorn, so weit du kommst.','','Prüfung. Spiel die Linie von vorn, so weit du kommst. Beim ersten Fehler ist Schluss.');
 for(;;){const x=p.schritt();
  if(x.art=='coach'){await pause(350);alive();const c=new Chess(x.fen),m=c.move(x.san);B.set(c.fen(),{side,last:m});continue}
  if(x.art=='du'){bar?.(x.ply/a.zuege.length);const ab=new Promise(r=>acts([['Aufgeben',()=>r({m:null})]]));const r=await Promise.race([input(side),ab]);alive();B.can=null;if(!r.m){p.aufgeben();break}
   const y=p.antworte(r.m.san);if(!y.ok){abz=y.abzweig||[];const c=new Chess(x.fen),mm=c.move(y.soll);B.set(c.fen(),{side,last:mm});break}continue}
  break}
 const e=p.ergebnis();pruefungVerbuchen(stand,idx,id,{tiefe:e.tiefe,sek:(Date.now()-t0)/1e3});pruefungUebergeben(stand,kat,idx,id,e);save?.();
 const neu=e.tiefe>vorher;acts([]);ask('');bar?.(null);
 const alt=abz.map(z=>idx.lin.get(z.linie)).filter(Boolean)[0],th=Math.min(theorieZug(a),a.laenge);
 const txt=`${neu?'Neuer Rekord.':`Rekord: ${Math.max(vorher,e.tiefe)} von ${a.laenge}.`} ${e.fehler?`Bei Zug ${e.fehler.n} war ${de(e.fehler.soll)} gesucht.`:'Fehlerfrei bis zum Ende.'}${alt?` Der Gegner kann hier auch ${de(abz[0].san)} spielen: Übe die Variante „${alt.n}“.`:''}${e.fehler&&e.fehler.n>th?` Ab Zug ${th+1} sind die Züge Engine-Vorschläge, keine feste Theorie.`:''}`;
 talk.innerHTML=`<div class="kt">${kopfHTML(idx,a)}<div class="rek">${e.tiefe}<small> von ${a.laenge} Zügen</small></div>${balkenHTML(a.laenge,{gelernt:e.tiefe,tiefe:e.tiefe})}<div class="mut">${esc(txt)}</div>${zugListeHTML(a,plyListe(a,0,e.fehler?Math.min(a.zuege.length,e.fehler.ply+1):a.zuege.length),de,{ende:buchende(a,ctx.wert||null,{tiefe:sfTiefe(idx,ctx.wert)})})}</div>`;
 antippbar(ctx,a,{W:ctx.wert||null,tiefe:sfTiefe(idx,ctx.wert)});   // RU.9: nach der Prüfung jeder Zug antippbar
 say(e.fehler?`${e.tiefe} von ${a.laenge} Zügen. ${neu?'Neuer Rekord.':''}`.trim():`Alle ${a.laenge} Züge. Stark!`,e.tiefe>=a.laenge?'good':'',e.tiefe>=a.laenge?'Alle Züge richtig. Stark!':zuegeRichtig(e.tiefe)+(neu?' Neuer Rekord.':''));
 return{tiefe:e.tiefe,von:a.laenge,rekord:Math.max(vorher,e.tiefe),neuerRekord:neu,fehler:e.fehler,abzweig:abz,gesichert:status(stand,idx,id).tiefe}}
