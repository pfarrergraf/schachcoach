// Repertoire-Baum („Mein Repertoire“): Baum ansehen, Sparring, Muster-Karten. Beschreibung und Einbau: docs/baum.md
// Teil 1 bis 5 sind reine Funktionen ohne DOM (getestet in tests/baum.test.mjs); Teil 6 (`baumWahl`, `baumAnsehen`, `baumSparring`,
// `musterLauf`) ist die Oberfläche und bekommt alles von app.js übergeben (Brett B, say/ask, acts, input, choose, …).
// Daten: repertoire.json (tools/repertoire.py), ein Graph je Farbe: Zugumstellungen sind verschmolzen, Kanten verweisen auf Knoten.
import {Chess} from './chess.js';
import {de as deStd} from './explain.js';
import {sprechfassung} from './voice.js';
import * as Ln from './lernen.js';
import {wertZahl,wertWorte,wertSatz,bauern,istMatt,uebersicht,QUELLE,QUELLE_SATZ,URTEIL_SATZ} from './kette.js';

export const GEWICHT={abweichung:4,min:.01};          // „mehr Abweichungen“: Abweichungen und Fehler zählen vierfach
export const KIND={t:'typisch',a:'Abweichung',f:'Fehler'};
export const FARBEN={schwarz:'b',weiss:'w'};
export const FARBNAME={schwarz:'Schwarz',weiss:'Weiß'};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const norm=s=>String(s).replace(/[+#!?]/g,'');

// ---------- 1. Daten und Positionen
// baum(daten,'schwarz'|'weiss') -> B. Knotenformat siehe docs/baum.md: g = Gegnerzüge (m, a Anteil, k Art, b Bewertung, c Kosten, n Ziel, t Umstellung, h Hinweis),
// e = eigener Zug (m, ok, q Quelle, v Verlust in cp, n Ziel, bs Bestrafung), a = andere Zweige, no = Notizen (p Plan, f Falle, fz Fallenzüge, m Muster), u Übergang, tr Zugumstellungen.
// ST.3: opt.nameDe übersetzt die rohen Namen der Knoten (nm, wie openings.json) für den Kartentitel; app.js gibt vertiefung.js nameDe
// mit (baum.js kann vertiefung.js nicht laden: vertiefung -> begleiter -> baum)
export function baum(daten,farbe,{nameDe=null}={}){const t=daten?.[farbe];if(!t)throw new Error('Kein Baum für '+farbe);
 return{farbe,seite:t.seite,t,K:t.k,wurzel:t.wurzel,systeme:t.systeme,muster:t.muster||[],pos:null,name:FARBNAME[farbe],sf:daten.sf||null,nameDe}}
// Alle Züge eines Knotens als [san, Zielknoten]; nur Kanten mit Ziel
export const zuege=n=>[...(n.g||[]).filter(k=>k.n).map(k=>[k.m,k.n]),...(n.e?.n?[[n.e.m,n.e.n]]:[]),...(n.a||[]).map(a=>[a.m,a.n])];
// Stellungen: einmal berechnet, erste Ankunft je Knoten (kanonischer Weg). {id, fen, pfad[san], ply, eltern, name}
export function positionen(B){if(B.pos)return B.pos;const P=new Map,c0=new Chess;
 P.set(B.wurzel,{id:B.wurzel,fen:c0.fen(),pfad:[],ply:0,eltern:null,name:null});const q=[B.wurzel];
 for(let i=0;i<q.length;i++){const id=q[i],p=P.get(id),n=B.K[id];
  for(const [san,cid] of zuege(n)){if(P.has(cid))continue;const c=new Chess(p.fen),m=c.move(san);P.set(cid,{id:cid,fen:c.fen(),pfad:[...p.pfad,m.san],ply:p.ply+1,eltern:id,name:B.K[cid].nm||p.name});q.push(cid)}}
 return B.pos=P}
export const eigen=n=>!!n.e;
// Zugfolge als Text: „1.e4 c6 2.d4“ (de = Umwandlung in deutsche Notation); start = Halbzug der ersten Zahl
export function folgeText(sans,de=deStd,start=0){return sans.map((s,i)=>{const p=start+i;return(p%2==0?`${p/2+1}.`:i==0?`${(p-1)/2+1}…`:'')+de(s)}).join(' ')}
export const pfadText=(B,id,de=deStd)=>folgeText(positionen(B).get(id).pfad,de);
export function statistik(B){const K=B.K,P=positionen(B);let eig=0,geg=0,kanten=0,tief=0,fallen=0,ueb=0,tr=0,fehler=0,luecken=0;
 for(const [id,n] of Object.entries(K)){if(n.e)eig++;else if(n.g)geg++;kanten+=(n.g||[]).length;tief=Math.max(tief,P.get(id)?.ply||0);if(n.no?.f)fallen++;if(n.u)ueb++;if(n.tr)tr++;if(n.lu)luecken++;for(const k of n.g||[])if(k.k=='f')fehler++}
 return{knoten:Object.keys(K).length,eigene:eig,gegner:geg,kanten,tiefe:tief,fallen,uebergaenge:ueb,umstellungen:tr,fehlerkanten:fehler,luecken,muster:B.muster.length}}

// ---------- 2. Baum ansehen
// Optionen an einem Knoten: Gegnerzüge (nach Anteil), eigener Zug, andere Zweige. Eintrag: {art:'gegner'|'eigen'|'zweig', san, n (Ziel oder null), …}
export function optionen(B,id){const n=B.K[id],o=[];
 for(const k of [...(n.g||[])].sort((x,y)=>(y.a??0)-(x.a??0)))o.push({art:'gegner',san:k.m,anteil:k.a??null,quelle:k.q||'H',kind:k.k,bew:k.b??null,kosten:k.c??null,gm:!!k.gm,hinweis:k.h||null,n:k.n||null,umstellung:!!k.t,luecke:!!(k.n&&B.K[k.n].lu)});
 if(n.e){o.push({art:'eigen',san:n.e.m,alternativen:n.e.ok||[],quelle:n.e.q,verlust:n.e.v,n:n.e.n||null,umstellung:!!n.e.t,bestrafung:n.e.bs||null});
  for(const a of n.a||[])o.push({art:'zweig',san:a.m,name:a.t,n:a.n})}
 return o}
// „37 % der Spieler deiner Stärke“ bzw. bei Großmeisterzahlen „x % bei Großmeistern“; null ohne Zahl
export function anteilText(o){if(o.anteil==null)return null;const p=Math.round(o.anteil*100);const t=p<1?'unter 1':String(p);return o.quelle=='G'?`${t} % bei Großmeistern`:`${t} % der Spieler deiner Stärke`}
export function notizen(B,id){const n=B.K[id],P=positionen(B).get(id);
 return{plan:n.no?.p||null,falle:n.no?.f||null,fallenZuege:n.no?.fz||null,fallenGegen:n.no?.fa=='g',fallenWert:n.no?.fe??null,muster:n.no?.m||null,uebergang:n.u||null,umstellung:n.tr||null,
  name:P.name&&(B.nameDe?.(P.name)??P.name),lektion:n.l||null,linie:n.kf||null,luecke:!!n.lu,ende:n.x||null,system:n.s!=null?B.systeme[n.s]:null}}
// Zug für Zug durch den Baum. Aktueller Stand: id, fen (echte Stellung, auch nach Zugumstellung), last (letzter Zug), hist.
export function ansicht(B,{start=null}={}){const P=positionen(B);
 const s={B,id:B.wurzel,fen:P.get(B.wurzel).fen,last:null,hist:[]};
 s.knoten=()=>B.K[s.id];s.zuege=()=>optionen(B,s.id);s.notizen=()=>notizen(B,s.id);s.pfad=()=>s.hist.map(h=>h.san);s.name=()=>P.get(s.id).name;
 s.eigen=()=>eigen(B.K[s.id]);s.amZug=()=>new Chess(s.fen).turn();
 s.vor=san=>{const o=s.zuege().find(x=>norm(x.san)==norm(san)&&x.n);if(!o)return false;const c=new Chess(s.fen),m=c.move(o.san);
  s.hist.push({id:s.id,san:m.san,fen:s.fen,last:s.last});s.id=o.n;s.fen=c.fen();s.last=m;return true};
 s.zurueck=()=>{const h=s.hist.pop();if(!h)return false;s.id=h.id;s.fen=h.fen;s.last=h.last;return true};
 s.anfang=()=>{s.id=B.wurzel;s.fen=P.get(B.wurzel).fen;s.last=null;s.hist=[];return s};
 // „Übergang zu …“: zur Stelle springen, an der der Knoten zuerst im Baum steht (kanonischer Weg), Zurück folgt dann diesem Weg
 s.kanonisch=()=>{const p=P.get(s.id),ziel=p.pfad;s.anfang();for(const san of ziel)s.vor(san);return s};
 s.sprung=id=>{const p=P.get(id);if(!p)return false;s.anfang();for(const san of p.pfad)s.vor(san);return s.id==id};
 s.istKanonisch=()=>{const p=P.get(s.id).pfad;return p.length==s.hist.length&&p.every((x,i)=>x==s.hist[i].san)};
 if(start)for(const san of [].concat(start))s.vor(san);
 return s}
// Gehe durch eine Zugfolge von der Wurzel; Rückgabe Knoten-ID oder null (Zug nicht im Baum). Findet auch Zugumstellungen.
export function finde(B,sans){let id=B.wurzel;for(const san of sans){const z=zuege(B.K[id]).find(([m])=>norm(m)==norm(san));if(!z)return null;id=z[1]}return id}

// ---------- 3. Sparring
// Der Coach spielt die Gegnerzüge gewichtet nach Häufigkeit, du antwortest mit deinem Repertoire-Zug.
// Optionen: mehr (mehr Abweichungen), zweig 'haupt'|'alt'|'zufall' (andere Zweige: Beschleunigter Drache, Italienisch), luecken (auch Linien, die du noch nicht kennst), rng.
// Ablauf: schritt() -> {art:'coach',san,…} (Zug ist schon gespielt) | {art:'du',soll,…} (antworte(san) folgt) | {art:'ende',grund}
export function waehle(B,n,{rng=Math.random,mehr=false,luecken=false}={}){
 const kand=(n.g||[]).filter(k=>k.n&&(luecken||!B.K[k.n].lu));if(!kand.length)return null;
 const w=kand.map(k=>{let x=Math.max(GEWICHT.min,k.a??.02);if(mehr&&(k.k=='a'||k.k=='f'))x*=GEWICHT.abweichung;return x});
 let r=rng()*w.reduce((a,b)=>a+b,0);for(let i=0;i<kand.length;i++){r-=w[i];if(r<0)return kand[i]}return kand.at(-1)}
const ENDE_TEXT={t:'Hier endet der Baum. Ab jetzt spielst du nach Plan.',s:'Hier endet die Statistik. Ab jetzt spielst du nach Plan.',m:'Die Partie ist zu Ende.',k:'Hier endet der Baum.'};
export function hinweise(B,id,{kante=null,plan=false}={}){const n=B.K[id],o=[];
 if(kante?.h&&kante.k=='f')o.push({art:'fehler',text:kante.h,wert:kante.c??null});
 if(n.no?.f)o.push({art:n.no.fa=='g'?'falle-gegen':'falle',text:n.no.f,fz:n.no.fz||null,wert:n.no.fe??null});
 if(n.u)o.push({art:'uebergang',text:n.u});
 if(n.tr?.length)o.push({art:'umstellung',text:'Diese Stellung kennst du auch über '+n.tr.slice(0,2).join(' oder ')+'.',wege:n.tr});
 if(plan&&n.no?.p)o.push({art:'plan',text:n.no.p});
 return o}
export function sparring(B,{rng=Math.random,mehr=false,zweig='haupt',luecken=false,plan=true}={}){const P=positionen(B);
 const s={B,id:B.wurzel,fen:P.get(B.wurzel).fen,ply:0,last:null,hist:[],richtig:0,gesamt:0,zuege:[],fehler:[],ende:null,erwartet:null,gesehen:new Set,optionen:{mehr,zweig,luecken,plan},zweigGewaehlt:null};
 const sehen=(id,art)=>{const k=id+'|'+art;if(s.gesehen.has(k))return false;s.gesehen.add(k);return true};
 const spiele=(san,ziel)=>{const c=new Chess(s.fen),m=c.move(san);s.hist.push({id:s.id,san:m.san,fen:s.fen,last:s.last});s.id=ziel;s.fen=c.fen();s.last=m;s.ply++;return m};
 const wahlZweig=n=>{const a=n.a||[];if(!a.length||zweig=='haupt')return{san:n.e.m,n:n.e.n,hauptzug:true};
  const alt=zweig=='alt'||(zweig=='zufall'&&rng()<.5);return alt?{san:a[0].m,n:a[0].n,name:a[0].t,hauptzug:false}:{san:n.e.m,n:n.e.n,hauptzug:true}};
 const aus=(grund,text)=>{s.ende=grund;return{art:'ende',grund,text:text||ENDE_TEXT[grund]||ENDE_TEXT.t,ply:s.ply}};
 s.schritt=()=>{if(s.ende)return{art:'aus'};const n=B.K[s.id];
  if(n.e){const z=wahlZweig(n);
   s.erwartet={san:z.san,n:z.n,ok:(z.hauptzug?n.e.ok:[])||[],fen:s.fen,ply:s.ply,id:s.id,hauptzug:z.hauptzug,name:z.name,quelle:n.e.q};
   if(!z.hauptzug)s.zweigGewaehlt=z.name||z.san;
   return{art:'du',id:s.id,soll:z.san,ok:s.erwartet.ok,ply:s.ply,n:Math.floor(s.ply/2)+1,fen:s.fen,lan:new Chess(s.fen).move(z.san).lan,zweig:z.hauptzug?null:z.name,name:P.get(s.id).name}}
  const k=waehle(B,n,{rng,mehr,luecken});if(!k)return aus(n.x||(n.g?.length?'t':'k'));
  const fen=s.fen,m=spiele(k.m,k.n),ziel=B.K[k.n];
  return{art:'coach',san:m.san,lan:m.lan,fen,nach:s.fen,kante:k,kind:k.k,anteil:k.a??null,id:s.id,ply:s.ply-1,
   hinweise:hinweise(B,s.id,{kante:k,plan:false}).filter(h=>sehen(s.id,h.art)),luecke:!!ziel.lu}};
 // auch = ein zweiter richtiger Zug (CO.11: der stärkere Zug einer Abwägestellung); er zählt wie der Repertoire-Zug, der Baum geht mit diesem weiter
 s.antworte=(san,{auch=null}={})=>{const x=s.erwartet;if(!x)throw new Error('Kein Zug erwartet');
  const ok=norm(san)==norm(x.san)||!!auch&&norm(san)==norm(auch),gut=!ok&&x.ok.some(o=>norm(o)==norm(san));
  s.gesamt++;if(ok)s.richtig++;s.zuege.push({fen:x.fen,san:x.san,ok,gut,id:x.id,nr:Math.floor(x.ply/2)+1,ply:x.ply});
  if(!ok)s.fehler.push({nr:Math.floor(x.ply/2)+1,soll:x.san,gespielt:san,gut,fen:x.fen,id:x.id});
  const vorher=s.id,notizAlt=hinweise(B,vorher,{plan:s.optionen.plan}).filter(h=>h.art=='plan'||h.art=='falle'||h.art=='falle-gegen').filter(h=>sehen(vorher,h.art));
  s.erwartet=null;
  if(x.n){spiele(x.san,x.n);}else s.ende='t';
  const neu=x.n?hinweise(B,x.n).filter(h=>h.art=='uebergang'||h.art=='umstellung').filter(h=>sehen(x.n,h.art)):[];
  return{ok,gut,soll:x.san,gespielt:san,hinweise:[...notizAlt,...neu],zweig:x.name||null}};
 s.bilanz=(de=deStd)=>{const neu=[...new Set(s.fehler.map(f=>f.soll))];
  return{richtig:s.richtig,gesamt:s.gesamt,fehler:s.fehler,neu,
   text:`${s.richtig} von ${s.gesamt} Zügen richtig`+(neu.length?`, neu gelernt: ${neu.map(de).join(', ')}`:'')+'.'}};
 // Ergebnis für lernen.js (uebergabe): jeder gefragte Zug einmal; ok nur bei dem Repertoire-Zug
 s.ergebnis=()=>({farbe:B.farbe,zuege:s.zuege,richtig:s.richtig,gesamt:s.gesamt,ende:s.ende});
 return s}

// ---------- 3a. Buch und Engine im Sparring (RU.9, PLAN 20). Eigene Züge: Quelle e.q (N, L, P, G = Buch; S = Stockfish), Verlust e.v,
// gleichwertige Alternativen e.ok; Gegnerzüge: Anteil a, Bewertung b (Sicht des Nutzers nach dem Zug), Kosten c. Tiefe aus repertoire.json (sf.tiefe).
// Mit linien-wert.json (baum.<farbe>.<Knoten-ID> = [t,e,b,z,d,v,k,u], Spur bt) werden eigene Züge genauer: bester, zweitbester, Abstand.
const tiefeVon=B=>B.sf?.tiefe??16;
const weissAmZug=(B,id)=>positionen(B).get(id).pfad.length%2==0;
export function baumZugInfo(B,id,san,{W=null,de=deStd}={}){const n=B.K[id],t=tiefeVon(B),ply=positionen(B).get(id).pfad.length,nr=`${Math.floor(ply/2)+1}${ply%2?'…':'.'} ${de(san)}`,ws=weissAmZug(B,id);
 let herkunft='Zug im Baum',urteil=null,k=null,cp=null,q=null,eigen=false,sprichQ='';
 if(n.e&&norm(n.e.m)==norm(san)){eigen=true;q=n.e.q;herkunft=QUELLE[q]||herkunft;if(q=='S')herkunft+=`, Tiefe ${t}`;sprichQ=QUELLE_SATZ[q]||'';
  const r=W?.baum?.[B.farbe]?.[id];
  if(r){const [rt,e,b,z,d,v]=r;k=r[6];if(q=='S')herkunft=`${QUELLE.S}, Tiefe ${rt}`;
   urteil=k=='b'?(z?`bester Zug; zweitbester ${de(z)}, ${bauern(d)} schwächer`:'einziger Zug'):k=='g'?`gleichwertig mit ${de(norm(b)==norm(san)?z:b)}`:`${de(b)} ist um ${bauern(v)} besser`;
   cp=istMatt(e)?e:e-(ws?v:-v)}
  else{const v=n.e.v??null;k=v==null?null:v==0?'b':v<=10?'g':'s';
   urteil=v==null?null:v==0?`bester Zug (Tiefe ${t})`:`${bauern(v)} schwächer als der beste Zug (Tiefe ${t})`;
   if(n.e.ok?.length)urteil=(urteil?urteil+'; ':'')+`gleichwertig: ${n.e.ok.map(de).join(', ')}`}}
 else if((n.a||[]).some(a=>norm(a.m)==norm(san))){eigen=true;const a=n.a.find(a=>norm(a.m)==norm(san));herkunft=`anderer Zweig${a.t?': '+a.t:''}`}
 else{const g=(n.g||[]).find(g=>norm(g.m)==norm(san));if(g){herkunft=anteilText({anteil:g.a??null,quelle:g.q||'H'})||(g.gm?'Zug aus Großmeisterpartien':herkunft);
   if(g.c!=null){k=g.c==0?'b':g.c<=10?'g':'s';urteil=g.k=='f'?`Fehler: ${bauern(g.c)} schwächer als der beste Zug`:g.c==0?'bester Zug':g.c<=10?'gleichwertig mit dem besten Zug':`${bauern(g.c)} schwächer als der beste Zug`}
   if(Number.isFinite(g.b))cp=B.seite=='w'?g.b:-g.b}}
 const text=`${nr}: ${herkunft}${urteil?' · '+urteil:''}${cp!=null?` · danach ${wertZahl(cp)}, ${wertWorte(cp)}`:''}`;
 const sprich=[sprichQ,k?URTEIL_SATZ[k]:'',cp!=null?wertSatz(cp):''].filter(Boolean).join(' ');
 return{id,san,ply,eigen,q,herkunft,urteil,cp,text,sprich}}
// Buchende im Baum: vor dem ersten eigenen Stockfish-Zug (e.q = 'S') auf dem Weg. Bewertung: Eintrag aus linien-wert.json, sonst die
// Bewertung nach dem letzten Gegnerzug (kante.b). {zug, ply, cp, tiefe, text, sprich} oder null, wenn der Knoten kein Buchende ist.
export function buchendeBaum(B,id,{kante=null,W=null}={}){const n=B.K[id];if(n?.e?.q!='S')return null;const ply=positionen(B).get(id).pfad.length;
 const r=W?.baum?.[B.farbe]?.[id],zug=Math.floor(Math.max(0,ply-1)/2)+1,t=r?r[0]:tiefeVon(B);
 const cp=r?r[1]:Number.isFinite(kante?.b)?(B.seite=='w'?kante.b:-kante.b):null;
 const text=`Buch endet nach Zug ${zug}`+(cp==null?'':` · es steht ${wertZahl(cp)}, ${wertWorte(cp)} (Stockfish, Tiefe ${t})`)+'. Ab hier schlägt Stockfish die Züge vor.';
 const sprich=`Bis Zug ${zug} ist das Theorie. Danach schlägt die Engine den Zug vor: Hier lernst du Stellungen, keine feste Theorie.`+(cp==null?'':' '+wertSatz(cp));
 return{zug,ply,cp,tiefe:t,text,sprich}}
// Züge eines Sparrings (s.hist) mit Herkunft und Bewertung; buch = vor dem ersten eigenen Stockfish-Zug
export function sparZuege(B,hist,{W=null,de=deStd}={}){let buch=true;return hist.map(h=>{const n=B.K[h.id];if(n?.e&&norm(n.e.m)==norm(h.san)&&n.e.q=='S')buch=false;
 const c=new Chess(h.fen),m=c.move(h.san);return{...baumZugInfo(B,h.id,h.san,{W,de}),fen:h.fen,nach:c.fen(),last:m,buch}})}
// Übersicht je System der Farbe (linien.json über kette.js): nur Systeme im Repertoire, wenn ctx.imRep da ist
export function buchUebersicht(ctx,B){const idx=ctx.idx;if(!idx)return[];return idx.daten.systeme.filter(S=>S.seite==B.seite&&(!ctx.imRep||ctx.imRep(S.gruppe))).map(S=>uebersicht(idx,S.id,ctx.wert||null))}

// ---------- 4. Fortschritt und Übergabe an lernen.js (Zugkarten, `z|<epd>|<SAN>`, gleiche IDs wie Lektions- und Kettenkarten)
export const bstand=stand=>stand.baum??={v:1,f:{}};
export function sparringVerbuchen(stand,farbe,erg,{jetzt=Date.now()}={}){const b=bstand(stand),d=Ln.tag(jetzt),c=b.f[farbe]??={n:0,r:0,g:0,l:d,h:[]};
 c.n++;c.r+=erg.richtig;c.g+=erg.gesamt;c.l=d;c.h=[...c.h,[d,erg.richtig,erg.gesamt]].slice(-20);return c}
export function baumStatus(stand,farbe,{jetzt=Date.now()}={}){const c=stand.baum?.f?.[farbe];if(!c)return{neu:true,tage:null,quote:null,laeufe:0};
 const q=c.h.length?c.h.slice(-5).reduce((a,x)=>a+x[1],0)/Math.max(1,c.h.slice(-5).reduce((a,x)=>a+x[2],0)):null;return{neu:false,tage:Ln.tag(jetzt)-c.l,quote:q,laeufe:c.n}}
// Baustein für „Heute“: ein Sparring je Farbe, wenn es länger als `abstand` Tage her ist oder die Trefferquote unter 85 % liegt. Format wie kette.heuteItems.
export function heuteItems(stand,baeume,{jetzt=Date.now(),abstand=3,max=1}={}){const o=[];
 for(const B of baeume){const st=baumStatus(stand,B.farbe,{jetzt});if(st.neu||st.tage>=abstand||(st.quote!=null&&st.quote<.85&&st.tage>=1))o.push({id:'b|'+B.farbe,typ:'baum',art:'sparring',farbe:B.farbe,seite:B.seite,tage:st.neu?99:st.tage,sek:150})}
 return o.sort((a,b)=>b.tage-a.tage).slice(0,max)}
// RU.5 Zwillinge: Verwechslungen als Paar im Lernstand (stand.ru.p, neben dem Tagesmerker d/s aus RU.4, den kurzFaellig täglich leert).
// Schlüssel `farbe|epd|epd` (sortiert, unterschied.js zwSchluessel); Eintrag {f, a, b, n, t, u, s}: Farbe, beide EPDs, Zahl der
// Verwechslungen, Tage mit fehlerfreiem Durchgang ohne Tipp seit dem letzten Fehler, Tag des letzten Durchgangs, sicher (1), dazu m: Tag
// der letzten Verwechslung.
// Sicher nach SICHER fehlerfreien Durchgängen an verschiedenen Tagen; ein Fehler oder eine neue Verwechslung setzt die Tage zurück
// und öffnet ein sicheres Paar wieder. Höchstens MAX Paare (zuerst fallen sichere, dann die am längsten nicht geübten).
export const ZWILLING={SICHER:3,MAX:40};
const zwTab=stand=>(stand.ru??={}).p??={};
function zwEintrag(stand,k){const P=zwTab(stand);if(!P[k]){const [f,a,b]=k.split('|');P[k]={f,a,b,n:0,t:[],u:null,s:0};const ks=Object.keys(P).filter(x=>x!=k);
  const zl=e=>Math.max(e.u??-1,e.m??-1);if(ks.length>=ZWILLING.MAX)delete P[ks.sort((x,y)=>(P[y].s-P[x].s)||(zl(P[x])-zl(P[y])))[0]]}return P[k]}
// Verwechslung merken (Zug der Stellung b in Stellung a gespielt). Rückgabe der Eintrag oder null.
export function zwMerken(stand,farbe,a,b,{jetzt=Date.now()}={}){if(!stand||!a||!b||a==b)return null;const e=zwEintrag(stand,[farbe,...[a,b].sort()].join('|'));e.n++;e.t=[];e.s=0;e.m=Ln.tag(jetzt);return e}
// Ein Durchgang der Übung: fehlerfrei ohne Tipp zählt den Tag (einmal je Tag), ein Fehler setzt zurück.
export function zwDurchgang(stand,k,{fehler=0,tipp=false,jetzt=Date.now()}={}){const e=zwEintrag(stand,k),d=Ln.tag(jetzt);e.u=d;
 if(fehler){e.t=[];e.s=0}else if(!tipp&&!e.t.includes(d)){e.t.push(d);if(e.t.length>=ZWILLING.SICHER)e.s=1}return e}
// Offene Paare (nicht sicher), die meisten Verwechslungen zuerst, dann die am längsten nicht geübten: [{schluessel, f, a, b, n, t, u}]
export const zwOffen=(stand,farbe=null)=>Object.entries(stand?.ru?.p||{}).filter(([,e])=>!e.s&&(!farbe||e.f==farbe)).map(([k,e])=>({schluessel:k,...e}))
 .sort((x,y)=>y.n-x.n||(x.u??-1)-(y.u??-1)||(x.schluessel<y.schluessel?-1:1));
// Baustein für „Heute“: ein offenes Paar, das heute noch nicht geübt wurde. Liest nur die Tabelle (rechnet nichts). Kartenart wie das
// Sparring ('baum', Kompetenz Eröffnung), art 'zwilling'.
export function zwHeuteItems(stand,{jetzt=Date.now(),max=1}={}){const d=Ln.tag(jetzt);
 return zwOffen(stand).filter(e=>e.u!==d).slice(0,max).map(e=>({id:'zw|'+e.schluessel,typ:'baum',art:'zwilling',paar:e.schluessel,farbe:e.f,seite:e.f=='weiss'?'w':'b',sek:90}))}
const gruppe=B=>`Mein Repertoire (${B.name})`;
export function karte(kat,B,z,ix=null){const P=positionen(B).get(z.id),titel=`Repertoire ${B.name}${P?.name?': '+(B.nameDe?.(P.name)??P.name):''}`,
 ziel={l:'baum:'+B.farbe,art:'main',titel,gruppe:gruppe(B),runde:'baum',nr:z.nr||Math.floor((P?.ply||0)/2)+1},kid=Ln.zugId(z.fen,z.san);let k=kat.karten.get(kid);
 if(!k){const c=new Chess(z.fen),m=c.move(z.san),n=B.K[z.id],ok={};for(const a of n?.e?.ok||[])ok[a]='Auch gut, aber im Repertoire spielst du '+z.san+'.';
  const v=z.vor||vorZuege(B,z.id);k={id:kid,typ:'zug',fen:z.fen,epd:epd(z.fen),soll:m.san,lan:m.lan,seite:B.seite,ok,w:{},ziel:[ziel],vor:v,gruppe:gruppe(B),baum:true};kat.karten.set(kid,k);kat.nach.zug.push(k);
  for(const o of ix?(ix.get(k.epd)||[]):kat.nach.zug)if(o!==k&&o.epd==k.epd&&o.soll!=k.soll){o.mehrdeutig=k.mehrdeutig=true;(o.andere=o.andere||[]).push({soll:k.soll,ziel:k.ziel});(k.andere=k.andere||[]).push({soll:o.soll,ziel:o.ziel})}
  if(ix)(ix.get(k.epd)||ix.set(k.epd,[]).get(k.epd)).push(k)}
 else if(!k.ziel.some(x=>x.l==ziel.l))k.ziel.push(ziel);
 return k}
// die zwei Halbzüge vor dem Knoten (für die Vorschau der Karte): {fen, zuege}
function vorZuege(B,id){const P=positionen(B),p=P.get(id);if(!p||p.pfad.length<2)return null;const c=new Chess,h=p.pfad.slice(0,-2);for(const s of h)c.move(s);return{fen:c.fen(),zuege:p.pfad.slice(-2)}}
// Alle eigenen Züge des Baums als Karten in den Katalog (damit der Planer sie kennt). Gibt die Zahl neuer Karten zurück.
export function registriere(kat,B){let neu=0;const P=positionen(B),ix=new Map;for(const o of kat.nach.zug)(ix.get(o.epd)||ix.set(o.epd,[]).get(o.epd)).push(o);
 for(const [id,n] of Object.entries(B.K)){if(!n.e)continue;const v=kat.karten.size;karte(kat,B,{id,fen:P.get(id).fen,san:n.e.m},ix);if(kat.karten.size>v)neu++}return neu}
// Sparring-Ergebnis verbuchen: richtig = gut, falsch = schwer (Ln.antwort); gefragte Züge als Zugkarten
export function uebergabe(stand,kat,B,erg,{sek:t=3,jetzt=Date.now()}={}){let n=0;
 for(const z of erg.zuege){Ln.antwort(stand,karte(kat,B,z),{ok:z.ok,sek:t,jetzt});n++}sparringVerbuchen(stand,B.farbe,erg,{jetzt});return n}

// ---------- 5. Muster-Karten: typische Muster der ersten Züge, aus den Notizen (daten.<farbe>.muster)
export function musterKarte(B,m){const c=new Chess;for(const s of m.pfad.split(' ').filter(Boolean))c.move(s);const fen=c.fen(),zug=c.turn(),fz=m.fz||[],f=[];
 for(const s of fz){const mv=c.move(s);f.push({san:mv.san,fen:c.fen(),last:mv})}
 return{...m,fen,amZug:zug,seite:B.seite,eigenerZug:zug==B.seite&&fz.length>0,folge:f,sollZug:fz[0]||null}}
export const musterAlle=B=>B.muster.map(m=>musterKarte(B,m));
export function musterZufall(B,{rng=Math.random,n=null,ausser=[]}={}){const a=B.muster.filter(m=>!ausser.includes(m.id));for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return(n?a.slice(0,n):a).map(m=>musterKarte(B,m))}
export const musterPruefe=(k,san)=>!k.eigenerZug||norm(san)==norm(k.sollZug);

// ---------- 6. Oberfläche. ctx = {B (Brett), say, ask, acts, input, choose, pause, alive, bar, line, de, talk (Element #talk), stand, kat, save, hint?, begleite?(farbe, sans) -> [{t, cls, v?}]}
const IC={plan:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
 falle:'<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/>',
 uebergang:'<path d="M4 7h12l-3-3M20 17H8l3 3"/>',umstellung:'<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
 fehler:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
 muster:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 lektion:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M8 7h7"/>',luecke:'<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16v.5"/>',
 weiter:'<path d="M9 5l7 7-7 7"/>',zurueck:'<path d="M15 5l-7 7 7 7"/>',anfang:'<path d="M5 4v16M19 5l-9 7 9 7V5z"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CSS=`.bm{padding:4px 2px}.bm h3{margin:12px 0 4px;font-size:17px}.bm .sub{font-size:14px;color:var(--sec,#6c6c70);margin:2px 0 8px}
.bm .zl{font-variant-numeric:tabular-nums;line-height:1.6;font-size:15px}
.bm .nt{display:flex;gap:10px;align-items:flex-start;margin:8px 0;padding:10px 12px;border-radius:12px;background:var(--fill,#7878801f);font-size:15px;line-height:1.4}.bm .nt .ic{flex:none;margin-top:1px}
.bm .nt.falle{background:#d9822b24}.bm .nt.fehler{background:#15781b1f}.bm .nt.gegen{background:#c3331f22}.bm .nt button{margin-top:6px;min-height:44px}
.bm .zg{display:flex;flex-direction:column;gap:6px;margin:8px 0}
.bm .mv{position:relative;display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;min-height:48px;padding:8px 12px;border-radius:12px;background:var(--fill,#7878801f);text-align:left;overflow:hidden}
.bm .mv b{font-size:17px;font-weight:600;min-width:3.4em}.bm .mv .tx{flex:1;font-size:14px;color:var(--sec,#6c6c70);line-height:1.25}
.bm .mv .bar{position:absolute;left:0;bottom:0;height:3px;background:var(--tint,#0a84ff);opacity:.55}
.bm .mv em{font-style:normal;flex:none;font-size:12px;font-weight:600;padding:2px 8px;border-radius:10px;background:var(--seg-on,#fff);color:var(--sec,#6c6c70)}
.bm .mv.f em{background:#15781b;color:#fff}.bm .mv.a em{background:#d9822b;color:#fff}.bm .mv.eigen{background:#0a84ff26}.bm .mv.eigen b{color:var(--tint,#0a84ff)}
.bm .mv[disabled]{opacity:.55}.bm .mv .ic{flex:none;color:var(--sec,#6c6c70)}
.bm .er{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}.bm .er div{padding:10px;border-radius:12px;background:var(--fill,#7878801f);text-align:center}.bm .er b{display:block;font-size:26px;line-height:1.1}
.bm .tg{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.bm .tg button{min-height:44px;padding:0 12px;border-radius:12px;background:var(--fill,#7878801f);font-size:15px}.bm .tg button.on{background:var(--seg-on,#fff);color:var(--label,#000);box-shadow:0 3px 8px #0000001f;font-weight:600}
.bm .zs{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.bm .zs .zg{font-size:15px;padding:4px 8px;border-radius:8px;background:var(--fill,#7878801f)}.bm .zs .zg.ei{font-weight:600}.bm .zs .zg.sf{font-style:italic;opacity:.8}.bm .zs .zg.on{box-shadow:0 0 0 2px var(--tint,#0a84ff)}
.bm .zs .be{flex-basis:100%;font-size:14px;color:var(--sec,#6c6c70);border-left:3px solid var(--tint,#0a84ff);padding:2px 8px;margin:2px 0}.bm .zi{min-height:1.4em}
.bm .ub{display:flex;flex-direction:column;gap:4px;margin:4px 0 8px}.bm .ub div{font-size:14px;color:var(--sec,#6c6c70);line-height:1.35}.bm .ub b{color:var(--label,inherit);font-weight:600}`;
const stil=()=>{try{if(!document.getElementById('bm-css')){const s=document.createElement('style');s.id='bm-css';s.textContent=CSS;document.head.append(s)}}catch{}};
const boxHTML=(art,text,extra='')=>`<div class="nt ${art=='falle'?'falle':art=='falle-gegen'?'gegen':art=='fehler'?'fehler':''}">${ic(art=='falle-gegen'?'falle':art)}<div>${esc(text)}${extra}</div></div>`;
const cls={falle:'falle','falle-gegen':'falle',fehler:'fehler',uebergang:'uebergang',umstellung:'umstellung',plan:'plan'};

// RU.9 (d): Buch und Engine je System (Zahl der Linien, Buchtiefe, Bewertung am Buchende bzw. Linienende)
export const ubHTML=u=>u.length?`<h3>Buch und Engine je System</h3><div class="ub">${u.map(x=>`<div><b>${esc(x.name)}</b><br>${esc(x.text)}</div>`).join('')}</div>`:'';
// Baum-Menü „Mein Repertoire“: Modus und Optionen. Rückgabe {modus:'ansehen'|'sparring'|'muster'|'zwillinge', mehr, zweig, luecken} oder null (zurück).
export async function baumWahl(ctx,B,{vorgabe={}}={}){stil();const {talk,stand,acts}=ctx,md=ctx.md?.bietet?.()?ctx.md:null,st=statistik(B),bs=baumStatus(stand,B.farbe);const o={mehr:!!vorgabe.mehr,zweig:vorgabe.zweig||'haupt',luecken:!!vorgabe.luecken};
 const alt=Object.values(B.K).find(n=>n.a?.length)?.a[0]?.t,zo=zwOffen(stand,B.farbe).length;
 return new Promise(res=>{const z=()=>{talk.innerHTML=`<div class="bm"><h3>Mein Repertoire: ${esc(B.name)}</h3><div class="sub">${st.knoten} Stellungen, bis Zug ${Math.ceil(st.tiefe/2)}, ${st.fallen} Fallen, ${st.uebergaenge} Übergänge. ${bs.neu?'Noch kein Sparring.':`Letztes Sparring vor ${bs.tage} Tagen${bs.quote!=null?`, ${Math.round(bs.quote*100)} % richtig`:''}.`}</div>
   <div class="zg"><button class="mv" data-m="ansehen"><b>Baum ansehen</b><span class="tx">Jeden Zug und jede Antwort ansehen, mit Plänen und Fallen.</span>${ic('weiter')}</button>
   <button class="mv" data-m="sparring"><b>Sparring</b><span class="tx">Der Coach spielt wie Gegner deiner Stärke, du antwortest aus dem Repertoire.</span>${ic('weiter')}</button>
   <button class="mv" data-m="muster"><b>Muster-Karten</b><span class="tx">${st.muster} typische Muster der ersten Züge.</span>${ic('weiter')}</button>
   <button class="mv" data-m="zwillinge"><b>Ähnliche Stellungen unterscheiden</b><span class="tx">${zo?`${zo} ${zo==1?'Paar':'Paare'}, die du verwechselt hast, im Wechsel üben.`:'Stellungen, die fast gleich aussehen, im Wechsel üben.'}</span>${ic('weiter')}</button></div>
   <h3>Sparring-Einstellungen</h3><div class="tg"><button data-o="mehr" class="${o.mehr?'on':''}" aria-pressed="${o.mehr}">Mehr Abweichungen</button><button data-o="luecken" class="${o.luecken?'on':''}" aria-pressed="${o.luecken}">Auch Linien, die ich noch nicht kenne</button>
   ${alt?`<button data-o="zweig" class="${o.zweig!='haupt'?'on':''}" aria-pressed="${o.zweig!='haupt'}">Auch: ${esc(alt)}</button>`:''}${md?`<button data-o="md" class="${md.gewaehlt()?'on':''}" aria-pressed="${md.gewaehlt()}">Laut mitdenken</button>`:''}</div>${ubHTML(buchUebersicht(ctx,B))}</div>`;
   talk.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>res({modus:b.dataset.m,...o}));
   talk.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const k=b.dataset.o;if(k=='zweig')o.zweig=o.zweig=='haupt'?'zufall':'haupt';else if(k=='md')md.merke(!md.gewaehlt());else o[k]=!o[k];z()})};
  z();acts([['Zurück',()=>res(null)]])})}

const fzSpielen=async(ctx,B,fen,folge,side)=>{const {B:Br,pause,alive}=ctx;for(const f of folge){await pause(750);alive();Br.set(f.fen,{side,last:f.last})}};
function fzFolge(fen,fz){const c=new Chess(fen),o=[];for(const s of fz){const m=c.move(s);o.push({san:m.san,fen:c.fen(),last:m})}return o}

// Baum ansehen: Brett, Gegnerzüge mit Anteil, eigener Zug hervorgehoben, Notizen, vor/zurück. Rückgabe, wenn „Fertig“.
export async function baumAnsehen(ctx,B,{start=null}={}){stil();const {B:Br,ask,acts,talk,pause,alive,de,say}=ctx,side=B.seite,a=ansicht(B,{start});
 for(;;){Br.set(a.fen,{side,last:a.last});const n=a.notizen(),o=a.zuege(),eig=a.eigen();
  const gen=o.filter(x=>x.art=='gegner'),mein=o.find(x=>x.art=='eigen'),zw=o.filter(x=>x.art=='zweig');
  ask(eig?`Dein Zug im Repertoire: ${de(mein.san)}.`:gen.length?'Was spielt dein Gegner?':'Hier endet der Baum.');
  const nt=[];if(n.luecke)nt.push(boxHTML('luecke','Diese Linie kennst du noch nicht. Lerne sie zuerst mit den Lektionen.'));
  if(n.plan)nt.push(boxHTML('plan',n.plan));
  if(n.falle)nt.push(boxHTML(n.fallenGegen?'falle-gegen':'falle',n.falle,n.fallenZuege?`<br><button data-fz="1">Falle zeigen</button>`:''));
  if(n.uebergang)nt.push(boxHTML('uebergang',n.uebergang));
  if(n.umstellung)nt.push(boxHTML('umstellung','Diese Stellung entsteht auch über '+n.umstellung.slice(0,3).join(', ')+'.',!a.istKanonisch()?'<br><button data-kan="1">Zum Hauptweg springen</button>':''));
  if(n.ende&&!gen.length&&!mein)nt.push(boxHTML('plan',n.ende=='s'?'Hier endet die Statistik. Spiel nach Plan weiter.':'Hier endet der Baum. Spiel nach Plan weiter.'));
  const zl=gen.map(x=>{const t=anteilText(x),p=Math.round((x.anteil||0)*100),tag=x.kind=='f'?'Fehler':x.kind=='a'?'Abweichung':'';
   return `<button class="mv ${x.kind||''}" data-z="${esc(x.san)}"${x.n?'':' disabled'}><b>${esc(de(x.san))}</b><span class="tx">${t?esc(t):''}${x.gm?' · Großmeisterzug':''}${x.hinweis?'<br>'+esc(x.hinweis):''}${x.umstellung&&x.n?'<br>Übergang: kommt auch über einen anderen Weg vor':''}${x.luecke?'<br>Noch nicht gelernt':''}${x.n?'':'<br>Baum endet hier'}</span>${tag?`<em>${tag}</em>`:''}<i class="bar" style="width:${Math.min(100,p)}%"></i></button>`}).join('');
  const el=mein?`<button class="mv eigen" data-z="${esc(mein.san)}"${mein.n?'':' disabled'}><b>${esc(de(mein.san))}</b><span class="tx">Dein Repertoire-Zug${mein.alternativen.length?'. Auch gut: '+esc(mein.alternativen.map(de).join(', ')):''}${mein.verlust>=10?`. ${mein.verlust} cp schwächer als der beste Zug`:''}</span>${ic('weiter')}</button>`:'';
  const zz=zw.map(x=>`<button class="mv" data-z="${esc(x.san)}"><b>${esc(de(x.san))}</b><span class="tx">Anderer Zweig: ${esc(x.name||'')}</span>${ic('weiter')}</button>`).join('');
  talk.innerHTML=`<div class="bm"><h3>${esc(n.name||'Grundstellung')}</h3><div class="sub zl">${esc(folgeText(a.pfad(),de)||'Grundstellung')}</div>${nt.join('')}
   ${gen.length?`<h3>Was Gegner spielen</h3><div class="zg">${zl}</div>`:''}${el?`<h3>Dein Zug</h3><div class="zg">${el}${zz}</div>`:''}</div>`;
  const x=await new Promise(res=>{talk.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>res({t:'zug',san:b.dataset.z}));
   talk.querySelector('[data-fz]')?.addEventListener('click',()=>res({t:'falle'}));talk.querySelector('[data-kan]')?.addEventListener('click',()=>res({t:'kan'}));
   acts([['Zurück',()=>res({t:'zurueck'})],['Zum Anfang',()=>res({t:'anfang'})],['Fertig',()=>res({t:'ende'}),1]])});alive();
  if(x.t=='ende'){acts([]);return{id:a.id,pfad:a.pfad()}}
  if(x.t=='zug')a.vor(x.san);else if(x.t=='zurueck')a.zurueck();else if(x.t=='anfang')a.anfang();else if(x.t=='kan')a.kanonisch();
  else if(x.t=='falle'){const f=fzFolge(a.fen,n.fallenZuege);acts([]);await fzSpielen(ctx,B,a.fen,f,side);
   say(n.fallenGegen?'So schlägt er zu. Pass auf, dass du nicht so spielst.':'So bestrafst du ihn.',n.fallenGegen?'trap':'good');await pause(900);Br.set(a.fen,{side,last:a.last})}}}

// RU.9: Zugliste nach dem Sparring (data-i = Index); Marke „Buch endet“ vor dem ersten eigenen Stockfish-Zug
export function sparListeHTML(zl,de=deStd){if(!zl.length)return'';let o='<h3>Die Züge der Partie</h3><div class="zs" aria-label="Züge zum Antippen">';
 zl.forEach((z,i)=>{if(i&&zl[i-1].buch&&!z.buch)o+=`<span class="be">Buch endet nach Zug ${Math.floor((z.ply-1)/2)+1}. Ab hier schlägt Stockfish die Züge vor.</span>`;
  const nr=z.ply%2==0?`${Math.floor(z.ply/2)+1}. `:i?'':`${Math.floor(z.ply/2)+1}… `;o+=`<button class="zg${z.buch?'':' sf'}${z.eigen?' ei':''}" data-i="${i}">${nr}${esc(de(z.san))}</button>`});
 return o+'</div><div class="zi sub" data-zi aria-live="polite"></div>'}
// Text in die Zeile unter der Liste, gesprochen über ctx.ton (keine neue Blase: say() kürzt #talk und verdrängt die Liste)
export function antippen(ctx,zl,side){const {B:Br,talk}=ctx,zi=talk.querySelector?.('[data-zi]'),bs=[...(talk.querySelectorAll?.('[data-i]')||[])];
 bs.forEach(b=>b.onclick=()=>{const z=zl[+b.dataset.i];Br.set(z.nach,{side,last:z.last});for(const x of bs)x.classList?.toggle('on',x===b);if(zi)zi.textContent=z.text;ctx.ton?.(z.sprich)})}
// Sparring: Ablauf wie Kofferpacken (Zeigen, Fragen, Fehler zeigen). Verbucht über uebergabe() und ctx.save(). Rückgabe: Bilanz.
// RU.4: Hilfe in Sparring, Kofferpacken und Zugkarten (unterschied.js: Ur, H = Ur.hilfe(...) oder null). tipp(): nächste Stufe (Merkmal,
// Figur, Zug), ohne H wie bisher die Figur; falsch(m): Verwechslung benennen (Unterschied, Grund, Folge auf dem Brett), Rückgabe
// die Verwechslung oder null (dann wie bisher erklaere); richtig(stand, schluessel): kurzer Unterschied, höchstens einmal je Stellung
// und Tag. Jeder Satz nach dem Zug kommt erst nach dem vorigen (pause), danach steht der neueste Satz im Bild (wie RU.10); nah() holt ihn
// auch nach eigenen Sätzen des Aufrufers ins Bild.
export function ruHilfe(ctx,Ur,H,{side,fen,von=null}){const {B:Br,say,pause,alive,de,talk}=ctx;let ti=0;
 const nah=()=>talk?.lastElementChild?.scrollIntoView?.({block:'nearest'});
 const sp=async(t,c='')=>{if(!t)return;await pause(250);alive();say(de(t),c);nah()};
 const spiele=async S=>{const T=Ur.folgeTexte(S);for(let i=0;i<S.length;i++){const s=S[i];Br.arrows?.([[s.m.from,s.m.to]]);for(const t of T[i])await sp(t);await pause(600);alive();Br.set(s.m.after,{side,last:s.m})}};
 return{
  tipp(){if(!H||!Ur){if(von)ctx.hint?.(von);return null}const x=H.stufen[Math.min(ti++,H.stufen.length-1)];for(const t of x.saetze)say(de(t),'');
   if(x.felder)ctx.hint?.(x.felder[0]);if(x.pfeil)Br.arrows?.([x.pfeil]);nah();return x.art},
  async falsch(m,{spielen=true}={}){const V=Ur&&H&&Ur.verwechslung(H,fen,m.san);if(!V)return null;if(V.art=='verwandte')zwMerken(ctx.stand,side=='w'?'weiss':'schwarz',epd(fen),V.ep);   // RU.5
   await sp(V.saetze[0],V.art=='auch'?'':'trap');if(V.felder.length)Br.hint?.(V.felder);for(const t of V.saetze.slice(1))await sp(t);
   if(spielen&&V.folge?.length&&m.after){await spiele(Ur.schritteVon(m.after,V.folge));await sp(V.ergebnis)}return V},
  async richtig(stand,schluessel){const K=Ur&&H&&Ur.kurzUnterschied(H);if(!K||!Ur.kurzFaellig(stand,schluessel,Ln.tag()))return false;for(const t of K)await sp(t);return true},
  nah}}
export async function baumSparring(ctx,B,opt={}){stil();const {B:Br,say,ask,acts,input,choose,pause,alive,bar,de,talk,stand,kat,save}=ctx,side=B.seite,s=sparring(B,opt),t0=Date.now(),D=ctx.ru||null,Ur=D?await import('./unterschied.js').catch(()=>null):null;
 // erst hier geladen: coachpartie.js importiert baum.js (statisch wäre das ein Ring beim Laden)
 const Co=await import('./coachpartie.js').catch(()=>null);alive();
 const kopf=txt=>{talk.innerHTML=`<div class="bm"><h3>Sparring: ${esc(B.name)}</h3><div class="sub">${txt||''}</div></div>`};
 kopf(`${B.name==='Weiß'?'Du eröffnest.':'Der Coach eröffnet.'} Antworte mit deinem Repertoire-Zug.${opt.mehr?' Mehr Abweichungen sind aktiv.':''}`);
 Br.set(s.fen,{side});acts([]);await ctx.md?.an({art:'sparring',seite:side,fen:s.fen});alive();let letzte=null,buchGesagt=false,nameAlt=null;const gs=new Set;   // MA.3: Aufnahme, wenn gewählt   // CO.12: gs = gezeigte Texte (Begleiter, Hinweise), nameAlt für Co.sparAufbau
 // ST.2: jede Meldung spricht (lange Zugfolgen gekürzt: voice.js sprechfassung), dieselbe Sprechfassung („Dein Zug?“, „Richtig.“, die
 // gekürzte Zugumstellung) höchstens einmal je Lauf, die Zugnummer nie; Buchende spricht über die Aufgabenzeile (be.sprich), die Statistik bleibt stumm
 const gesprochen=new Set,einmal=v=>v&&!gesprochen.has(v)?(gesprochen.add(v),v):null;let abwSag=null;   // abwSag: ein Sprecher der Abwägungen je Lauf
 const zeigeHinweise=async(hw)=>{for(const h of hw){gs.add(h.text);say(h.text,h.art=='falle'||h.art=='falle-gegen'||h.art=='fehler'?(h.art=='falle-gegen'?'trap':'good'):'',einmal(sprechfassung(h.text)));
   if(h.fz){const f=fzFolge(s.fen,h.fz);await choose([['Falle zeigen',1,1],['Weiter',0]]).then(async v=>{alive();if(v){await fzSpielen(ctx,B,s.fen,f,side);await pause(700);Br.set(s.fen,{side,last:s.last})}})}
   else await choose([['Weiter',1,1]]);alive()}};
 for(let guard=0;guard<80;guard++){const x=s.schritt();
  if(x.art=='aus')break;
  if(x.art=='ende'){say(x.text,'',einmal(sprechfassung(x.text)));await pause(500);break}
  if(x.art=='coach'){letzte=x.kante;await pause(520);alive();ctx.md?.zug({san:s.last.san,vor:s.last.before});Br.set(x.nach,{side,last:s.last});bar?.(Math.min(1,s.ply/20));
   for(const b of ctx.begleite?.(B.farbe,s.hist.map(h=>h.san))||[]){gs.add(b.t);say(b.t,b.cls,einmal(b.v??sprechfassung(b.t)))}// Begleiter (BE.3, BE.23: v aus app.js): nach dem Gegnerzug, ohne Eintrag still
   if(x.hinweise.length)await zeigeHinweise(x.hinweise);continue}
  if(x.art=='du'){bar?.(Math.min(1,s.ply/20));
   // CO.12: neuer Name der Stellung -> was der Aufbau des Gegners will (Tafel, Begleiter, Baum, absicht.json), nie mit dem erwarteten Zug
   const ga=Co?.sparAufbau?.(B,x,{nameAlt,gesagt:gs,absicht:ctx.absicht||null,begleiter:ctx.begleiter||null})||null;if(x.name)nameAlt=x.name;if(ga){gs.add(ga.text);say(ga.quelle=='tafel'?de(ga.text):ga.text,'')}   // nur die Tafel steht in SAN
   let be=null;if(!buchGesagt&&!x.zweig){be=buchendeBaum(B,x.id,{kante:letzte,W:ctx.wert||null});if(be){buchGesagt=true;say(be.text,'',null)}}   // RU.9: Buchende mit Bewertung und Tiefe; gesprochen über die Aufgabenzeile
   ask(x.zweig?`Dein Zug (${x.zweig})?`:`Dein Zug im Repertoire? (Zug ${x.n})`,'',be?be.sprich:einmal('Dein Zug?'));
   // RU.4: Tipp in Stufen (Merkmal, Figur, Zug), Verwechslung nach falschem Zug, kurzer Unterschied nach dem richtigen
   const H=Ur?.hilfe(D,B,x.fen,x.soll)||null,hf=ruHilfe(ctx,Ur,H,{side,fen:x.fen,von:x.lan.slice(0,2)});
   acts([['Tipp',()=>hf.tipp()]]);
   const {m}=await input(side);alive();Br.can=null;ctx.md?.zug({san:m.san,vor:x.fen});
   // CO.11: in einer Abwägestellung (Tafel) sind Planzug und stärkerer Zug richtig; beide nebeneinander, dann die Wahl (coachpartie-lauf.js)
   const A=!x.zweig&&Co?Co.abwaegung(x.fen,{},x.soll):null,amA=!!A?.text&&(m.san==A.plan||m.san==A.stark),vorZug=s.last;
   const r=s.antworte(m.san,{auch:amA?A.stark:null});acts([]);
   if(amA){const L=await import('./coachpartie-lauf.js');abwSag??=L.sprecher(ctx);await L.abwaegenUeben(ctx,A,m.san,{rng:opt.rng,last:vorZug,absicht:ga?.quelle=='tafel',sag:abwSag,einmal});alive()}
   else if(!r.ok){const V=r.gut?null:await hf.falsch(m);alive();const c=new Chess(x.fen),mm=c.move(r.soll);Br.set(c.fen(),{side,last:mm});
    {const gut=r.gut||V?.art=='auch',t=gut?`Gut, aber in deinem Repertoire spielst du ${de(r.soll)}.`:`Gesucht war ${de(r.soll)} (Zug ${x.n}).`;say(t,V?'':'trap',gut?t:`Gesucht war: ${de(r.soll)}.`)}const e=ctx.erklaere?.(x.fen,r.soll);if(e?.t)say(`${de(r.soll)}. ${e.t}`);hf.nah();await choose([['Merken',1,1]]);alive()}
   else{const e=ctx.erklaere?.(x.fen,m.san);say(e?.t?`${de(m.san)}. ${e.t}`:'Richtig.','good',e?.t?undefined:einmal('Richtig.'));hf.nah();await pause(e?.t?900:260);alive();hf.nah();await hf.richtig(stand,B.farbe+' '+Ur?.epd(x.fen))}
   if(r.hinweise.length)await zeigeHinweise(r.hinweise);
   Br.set(s.fen,{side,last:s.last});continue}}
 acts([]);ask('');bar?.(null);await ctx.md?.aus();
 const b=s.bilanz(de),erg=s.ergebnis(),zl=sparZuege(B,s.hist,{W:ctx.wert||null,de});if(erg.gesamt){uebergabe(stand,kat,B,erg,{sek:(Date.now()-t0)/1e3/Math.max(1,erg.gesamt)});save?.()}
 talk.innerHTML=`<div class="bm"><h3>Sparring beendet</h3><div class="er"><div><b>${b.richtig} von ${b.gesamt}</b>Züge richtig</div><div><b>${b.neu.length}</b>neu gelernt</div></div>
  <div class="nt plan">${ic('plan')}<div>${esc(b.text)}${b.fehler.length?'<br>Die Züge kommen als Karten in „Heute“ wieder.':''}</div></div>${sparListeHTML(zl,de)}</div>`;
 antippen(ctx,zl,side);   // RU.9: jeder Zug der Partie antippbar, mit Herkunft und Bewertung
 say(b.text,b.richtig==b.gesamt&&b.gesamt?'good':'',null);
 return{...b,ergebnis:erg}}

// RU.5 „Ähnliche Stellungen unterscheiden“: zuerst die eigenen offenen Paare, dann (auch ohne Verwechslung) die Paare mit der größten
// Nähe (unterschied.js zwKandidaten). Rückgabe der Schlüssel des gewählten Paars oder null (zurück).
export async function zwillingWahl(ctx,B,Ur){stil();const {talk,stand,acts,say,de}=ctx,D=ctx.ru,P=stand?.ru?.p||{},offen=zwOffen(stand,B.farbe),eig=new Set(offen.map(p=>p.schluessel));
 const liste=[...offen.map(p=>({...p,eigen:true})),...Ur.zwKandidaten(D,B).filter(p=>!eig.has(p.schluessel)&&!P[p.schluessel]?.s)].slice(0,Math.max(4,Math.min(8,offen.length)))
  .map(p=>({p,G:Ur.zwGruppe(B,p.schluessel)})).filter(x=>x.G);
 const sub=!liste.length?Ur.ZW.keine:offen.length?Ur.ZW.offen:Ur.ZW.neu;
 const klein=({p,G})=>{if(!p.eigen)return Ur.zwUnterschied(B,G)?.text||'';const v=p.n?`${p.n}-mal verwechselt`:'geübt';return`${v}, fehlerfrei an ${p.t.length} von ${ZWILLING.SICHER} Tagen`};
 talk.innerHTML=`<div class="bm"><h3>Ähnliche Stellungen unterscheiden</h3><div class="sub">${esc(sub)}</div><div class="zg">${liste.map((x,i)=>`<button class="mv${x.p.eigen?' eigen':''}" data-z="${i}"><b>${esc(de(x.G[0].zug))} · ${esc(de(x.G[1].zug))}</b><span class="tx">${esc(klein(x))}</span>${ic('weiter')}</button>`).join('')}</div></div>`;
 say(sub);
 return new Promise(res=>{talk.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>res(liste[+b.dataset.z].p.schluessel));acts([['Zurück',()=>res(null)]])})}
// RU.5 Übung zu einem Paar (Schlüssel aus zwillingWahl oder dem Baustein in „Heute“): die Stellungen in zufälliger Reihenfolge, je mit
// Zugfrage (Tipp und Verwechslung wie RU.4), am Ende der Unterschied in einem Satz und beide Bretter im Wechsel. Jede Antwort ins
// Protokoll (y 'zwilling'), der Durchgang in die Tabelle. Rückgabe {fehler, tipp, sicher, n} oder null (ohne Daten oder Stellungen).
export async function zwillingLauf(ctx,B,paar,{rng=Math.random}={}){stil();const {B:Br,say,ask,acts,input,choose,pause,alive,de,talk,stand,save}=ctx,side=B.seite,D=ctx.ru||null,
  Ur=D?await import('./unterschied.js').catch(()=>null):null;alive();if(!Ur)return null;
 const G=Ur.zwGruppe(B,paar,zwOffen(stand,B.farbe));if(!G){say(Ur.ZW.fehlt);return null}
 const Z=Ur.ZW,mit=(t,z)=>de(t.replace('{zug}',z)),nah=()=>talk.lastElementChild?.scrollIntoView?.({block:'nearest'}),sg=(t,c)=>{say(t,c);nah()},o=[...G];
 // wie musterLauf (RU.10): schrumpft der Verlauf („Weiter“ erscheint: 50 px), bleibt der neueste Satz im Bild; abgemeldet am Ende oder
 // sobald die Übung nicht mehr im Verlauf steht
 const ro=typeof ResizeObserver=='function'&&talk?.nodeType==1?new ResizeObserver(()=>talk.querySelector('[data-zw]')?nah():ro.disconnect()):null;ro?.observe(talk);
 for(let i=o.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[o[i],o[j]]=[o[j],o[i]]}
 talk.innerHTML=`<div class="bm" data-zw><h3>Ähnliche Stellungen</h3><div class="sub">${esc(G.length>2?Z.trio:Z.start)}</div></div>`;sg(G.length>2?Z.trio:Z.start);
 let fehler=0,tipp=false;
 for(const x of o){Br.set(x.fen,{side});ask(Z.frage);let h=false;const H=Ur.hilfe(D,B,x.fen,x.zug),hf=ruHilfe({...ctx,stand:null},Ur,H,{side,fen:x.fen,von:x.zt.slice(0,2)});
  acts([['Tipp',()=>{h=tipp=true;return hf.tipp()}]]);const t0=Date.now(),{m}=await input(side);alive();Br.can=null;acts([]);ask('');
  const ok=norm(m.san)==norm(x.zug);if(stand)Ln.log(stand,{k:'a',id:`zw|${B.farbe}|${x.ep}`,y:'zwilling',o:ok?1:0,s:Math.round((Date.now()-t0)/1e3),...(h?{h:1}:{}),...(ok?{}:{f:1}),kp:'eroeffnung'});
  if(ok){say(Z.richtig,'good');hf.nah();await pause(700);alive();continue}
  fehler++;await hf.falsch(m,{spielen:false});alive();const c=new Chess(x.fen),mm=c.move(x.zug);Br.set(c.fen(),{side,last:mm});say(mit(Z.falsch,x.zug),'trap');hf.nah();await choose([['Weiter',1,1]]);alive()}
 const U=Ur.zwUnterschied(B,G);if(U){sg(Z.unterschied);sg(U.text)}
 sg(Z.wechsel);for(let r=0;r<2;r++)for(const x of G.slice(0,2)){Br.set(x.fen,{side});if(U)Br.hint?.(U.felder);if(!r)sg(mit(Z.hier,x.zug));await pause(r?1100:1600);alive()}
 const e=stand?zwDurchgang(stand,paar,{fehler,tipp}):null;sg(fehler?Z.fehler:tipp?Z.mitTipp:e?.s?Z.sicher:Z.morgen,fehler?'':'good');save?.();ro?.disconnect();
 return{fehler,tipp,sicher:!!e?.s,n:G.length}}
// Einstieg aus „Mein Repertoire“: Liste, dann die Übung zum gewählten Paar. ZW_OHNE steht hier und nicht in Ur.ZW: gesagt wird er, wenn
// unterschied.js fehlt (RU.6: unterschied.js nimmt ihn in seine Satzliste auf)
export const ZW_OHNE='Die Daten zu ähnlichen Stellungen sind nicht geladen.';
export async function zwillinge(ctx,B,opt={}){const Ur=ctx.ru?await import('./unterschied.js').catch(()=>null):null;ctx.alive();if(!Ur){ctx.say(ZW_OHNE);return null}
 const k=await zwillingWahl(ctx,B,Ur);ctx.alive();ctx.acts([]);return k?zwillingLauf(ctx,B,k,opt):null}

// Muster-Karten: kurze Karte mit Brett; Titel, Text und Falle werden gesprochen. Bei eigenem Zug: Merkmal und Zugfrage, nach dem Zug
// die Erklärkette (RU.3, unterschied.js musterKette): warum der Zug jetzt geht, was der gespielte Zug bewirkt, die nächsten Züge.
// „Zeig es“ spielt die Zugfolge vor, „Unterschied zeigen“ stellt die ein bis zwei nächsten Verwandten aufs Brett.
// ctx.ru = unterschied.json (fehlt sie, ohne Merkmal und Gründe); ctx.widerlege?(fen, san) -> Folge aus widerlegung.js oder null.
export async function musterLauf(ctx,B,{id=null,n=6,rng=Math.random}={}){stil();const {B:Br,say,ask,acts,input,choose,pause,alive,de,talk}=ctx,side=B.seite,D=ctx.ru||null;
 // erst hier geladen: begleiter.js importiert baum.js, unterschied.js importiert begleiter.js (statisch wäre das ein Ring beim Laden)
 const Ur=await import('./unterschied.js'),Co=await import('./coachpartie.js').catch(()=>null);
 const karten=id?[musterKarte(B,B.muster.find(m=>m.id==id))]:musterZufall(B,{rng,n});let richtig=0,gefragt=0;
 // RU.10: say() hängt den Knopf „Zeig es mir“ erst nach dem Rollen an, die Blase wächst dann unter den sichtbaren Rand (Browser 390×844:
 // 13 px); darum nach jeder Ausgabe den neuesten Satz selbst ins Bild holen
 const nah=()=>talk.lastElementChild?.scrollIntoView?.({block:'nearest'});
 const sag=(t,c='')=>{if(!t)return;say(de(t),c);nah()};
 // ändert der Verlauf seine Höhe (unten wird etwas ein- oder ausgeblendet; Browser: 50 px nach dem ersten Satz), bleibt der neueste Satz
 // im Bild; abgemeldet, sobald keine Musterkarte mehr im Verlauf steht
 const ro=typeof ResizeObserver=='function'&&talk?.nodeType==1?new ResizeObserver(()=>talk.querySelector('[data-mk]')?nah():ro.disconnect()):null;ro?.observe(talk);
 // RU.10: nach dem Zug kommt jeder Satz erst, wenn der vorige gesprochen ist; pause löst dabei den Anker der ersten Blase (BE.8),
 // so steht der neueste Satz immer direkt unter dem Brett
 const sp=async(t,c='')=>{if(!t)return;await pause(250);alive();sag(t,c)};
 // Folge auf dem Brett (Schritte aus Ur.schritteVon): je Zug der Satz mit Spieler, Pfeil, dann der Zug
 // Knöpfe einblenden: die Knopfzeile wächst und verkleinert den Verlauf, darum danach den neuesten Satz wieder ins Bild holen
 const wahl=l=>{const p=choose(l);nah();return p};
 const spiele=async S=>{const T=Ur.folgeTexte(S);for(let i=0;i<S.length;i++){const s=S[i];Br.arrows?.([[s.m.from,s.m.to]]);for(const t of T[i])await sp(t);await pause(600);alive();Br.set(s.m.after,{side,last:s.m})}};
 for(const k of karten){Br.set(k.fen,{side});
  talk.innerHTML=`<div class="bm" data-mk><h3>Muster-Karte</h3><div class="sub">${esc(B.name)}</div></div>`;
  say(k.t,'');say(k.x,'');if(k.f)say(k.f,'trap');nah();
  let K=null;
  if(k.eigenerZug){K=Ur.musterKette(D,B,k,null);const mk=K.merkmal;if(mk&&!(k.x||'').includes(mk)&&!(k.f||'').includes(mk))sag(mk);
   ask(Ur.KARTE.frage,'');acts([['Tipp',()=>ctx.hint?.(new Chess(k.fen).move(k.sollZug).lan.slice(0,2))]]);const {m}=await input(side);alive();Br.can=null;acts([]);ask('');gefragt++;
   // CO.11: in einer Abwägestellung (Tafel) sind Planzug und stärkerer Zug richtig; danach erklärt die Karte den Planzug weiter
   const san=m?.san||null,A=san&&Co?Co.abwaegung(k.fen,{},k.sollZug):null,amA=!!A?.text&&(san==A.plan||san==A.stark);K=Ur.musterKette(D,B,k,amA?k.sollZug:san);if(K.gespielt?.art=='verwandte')zwMerken(ctx.stand,B.farbe,K.gespielt.hier,K.gespielt.ep);let mm=null;try{mm=san&&new Chess(k.fen).move(san)}catch{}
   const gesucht=Ur.KARTE.gesucht.replace('{zug}',k.sollZug);
   if(amA){richtig++;await (await import('./coachpartie-lauf.js')).abwaegenUeben({...ctx,say:(...a)=>{say(...a);nah()}},A,san,{rng});alive()}
   else if(musterPruefe(k,san)){richtig++;await sp(Ur.KARTE.richtig,'good')}
   else if(K.gespielt?.art=='auch')await sp(K.gespielt.saetze[0]);
   else if(K.gespielt){const g=K.gespielt;await sp(g.saetze[0],'trap');for(const t of g.saetze.slice(1))await sp(t);   // Verwechslung: Zug einer Verwandten, Abstand
    if(g.folge?.length&&mm){Br.set(mm.after,{side,last:mm});await spiele(Ur.schritteVon(mm.after,g.folge));await sp(g.ergebnis)}
    await sp(gesucht)}
   else if(mm){// Urteil mit Abstand (wie die Zugkarten), dann was der Zug zulässt und die Folge auf dem Brett; ohne Engine wie bisher
    const R=await ctx.urteile?.(k.fen,mm.san);alive();const U=Ur.zugUrteil(R,k.sollZug);
    if(U){await sp(U.saetze[0],U.art=='ungenau'||U.art=='fehler'?'trap':'');for(const t of U.saetze.slice(1))await sp(t)}else await sp(gesucht,'trap');
    const e=ctx.erklaere?.(k.fen,mm.san);
    if(e?.t)await sp(`${mm.san}. ${e.t}`);
    else if(!U||U.art=='ungenau'||U.art=='fehler'){let W=R?.widerlegung;if(!W?.schritte?.length){W=await ctx.widerlege?.(k.fen,mm.san);alive()}
     if(W?.schritte?.length){Br.set(mm.after,{side,last:mm});await spiele(Ur.schritteVon(mm.after,W.schritte.map(x=>x.san),W.schritte.map(x=>x.satz)));if(W.ergebnis?.art!='nichts')await sp(W.ergebnis?.satz)}}
    if(U&&U.art!='auch')await sp(gesucht)}
   else await sp(gesucht,'trap');
   if(k.folge[0])Br.set(k.folge[0].fen,{side,last:k.folge[0].last});
   for(const t of K.jetzt)await sp(t);
   // die nächsten Züge der Zugfolge: je Zug der Grund, dann der Zug auf dem Brett
   if(K.weiter.length){await sp(K.weiter[0]);for(let j=1;j<K.weiter.length;j++){const i=K.weiterAb+j-1,f=k.folge[i];if(!f)break;if(!i)Br.set(k.fen,{side});
     Br.arrows?.([[f.last.from,f.last.to]]);await sp(K.weiter[j]);await pause(600);alive();Br.set(f.fen,{side,last:f.last})}}}
  else ask('Das Muster: '+k.t,'');
  const zeig=K?Ur.unterschiedZeigen(D,B,k):[];let mehr=[k.folge.length&&['Zeig es','z'],zeig.length&&['Unterschied zeigen','u']].filter(Boolean);
  for(;;){const v=await wahl([...mehr,[k===karten.at(-1)?'Fertig':'Nächste Karte',0,1]]);alive();if(!v)break;mehr=mehr.filter(x=>x[1]!=v);acts([]);
   if(v=='z'){await fzSpielen(ctx,B,k.fen,k.folge,side);await pause(800);Br.set(k.fen,{side})}
   else for(const u of zeig){const c=new Chess(u.fen),mv=c.move({from:u.zt.slice(0,2),to:u.zt.slice(2,4),promotion:u.zt[4]});await pause(250);alive();Br.set(u.fen,{side});Br.hint?.(u.felder);
    for(const t of u.saetze){await sp(t);if(t==Ur.KARTE.dortZug.replace('{zug}',u.zug))Br.arrows?.([[mv.from,mv.to]])}
    // Kartenzug in der ähnlichen Stellung und was er dort zulässt, auf dem Brett gespielt
    if(u.folge){await pause(600);alive();Br.set(u.folge.start,{side,last:u.folge.m});await spiele(Ur.schritteVon(u.folge.start,u.folge.san));await sp(u.ergebnis)}
    await wahl([[u===zeig.at(-1)?'Zurück zur Karte':'Nächste ähnliche Stellung',1,1]]);alive();if(u===zeig.at(-1)){Br.set(k.fen,{side});await sp(Ur.KARTE.zurueck)}}}}
 acts([]);ask('');ro?.disconnect();return{karten:karten.length,gefragt,richtig}}
