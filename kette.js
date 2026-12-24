// Kofferpacken: Eröffnungslinien in wachsenden Blöcken auswendig lernen, prüfen, wiederholen. Beschreibung und Einbau: docs/kette.md
// Teil 1 (Logik) ist reine Funktionen ohne DOM; Teil 2 (`kettenWahl`, `kettenLauf`) ist die Oberfläche und bekommt alles von app.js
// übergeben (Brett B, say/ask, acts, input, choose, …). Daten: linien.json (tools/linien.py).
import {Chess} from './chess.js';
import * as Ln from './lernen.js';

export const BLOCK={min:2,max:8,std:5};            // Stückgröße in Zügen (ein Zug = Weiß und Schwarz)
export const ETAPPE=5;                             // Warum-Frage alle 5 Züge
export const LEITER=[1,3,7,16,35,80];              // Abstände der Wiederholung in Tagen (Stufe steigt, wenn die Prüfung die gesicherte Tiefe hält)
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

// ---------- 2. Kofferpacken
// Ablauf je Lauf: schritt() liefert abwechselnd {art:'coach'} (Gegnerzug, wird automatisch gespielt) und {art:'du'} (dein Zug, antworte(san)).
// Phasen: zeigen (Coach zeigt den neuen Block) -> spielen (du spielst von vorn bis Ende Block) -> block (geschafft) -> … -> fertig
export function koffer(idx,id,{block=BLOCK.std}={}){const a=auf(idx,id),G=Math.max(BLOCK.min,Math.min(BLOCK.max,block));
 const s={a,G,gelernt:0,ziel:0,pos:0,phase:'zeigen',laeufe:0,fehlerNr:0,fehlZug:new Set,versuche:{},letzterFehler:null,offen:[]};
 s.ziel=Math.min(a.laenge,G);
 s.neuerBlock=()=>{const von=s.gelernt+1,bis=s.ziel,plies=[];for(let p=endePly(a,von-1)*1;p<endePly(a,bis);p++)plies.push({ply:p,san:a.zuege[p],eigen:a.eigen[p],n:zugNr(p),fen:a.fen[p]});return{von,bis,plies}};
 s.starten=()=>{s.pos=0;s.phase='spielen';s.laeufe++;return s};
 s.schritt=()=>{if(s.phase!='spielen')return{art:'aus'};const e=endePly(a,s.ziel);if(s.pos>=e){const alt=s.gelernt;s.gelernt=s.ziel;s.phase=s.gelernt>=a.laenge?'fertig':'block';
   const fr=[];for(let z=ETAPPE;z<=s.gelernt;z+=ETAPPE)if(z>alt&&(a.L.f||{})[z])fr.push(z);s.offen=fr;
   return{art:'ende',gelernt:s.gelernt,fertig:s.phase=='fertig',fragen:fr}}
  const p=s.pos;if(!a.eigen[p]){s.pos++;return{art:'coach',ply:p,san:a.zuege[p],fen:a.fen[p],lan:a.lan[p]}}
  return{art:'du',ply:p,n:zugNr(p),soll:a.zuege[p],fen:a.fen[p],lan:a.lan[p]}};
 // Antwort auf einen 'du'-Schritt. Richtig: weiter. Falsch: Zug zeigen, Block (von vorn) wiederholen.
 s.antworte=san=>{const p=s.pos,soll=a.zuege[p],ok=norm(san)==norm(soll);const n=zugNr(p);
  s.versuche[n]=(s.versuche[n]||0)+1;
  if(ok){s.pos++;return{ok:true,soll,n}}
  s.fehlZug.add(n);s.fehlerNr++;s.letzterFehler={n,soll,gespielt:san,ply:p};s.phase='zeigen';
  return{ok:false,soll,n,gespielt:san,block:s.neuerBlock()}};
 s.weiter=(wieviel=G)=>{if(s.phase!='block')return s;s.ziel=Math.min(a.laenge,s.gelernt+Math.max(1,Math.min(BLOCK.max*2,wieviel)));s.phase='zeigen';return s};
 s.frage=(zug,rng=Math.random)=>frage(a.L,zug,rng);
 // Ergebnis für lernen.js: Zug fehlerfrei in allen Läufen = ok; mit Fehler = falsch (nur Züge bis `gelernt` bzw. bis zum Fehler)
 s.ergebnis=()=>{const ok=[],falsch=[];for(let n=1;n<=Math.max(s.gelernt,s.letzterFehler?.n||0);n++)(s.fehlZug.has(n)?falsch:ok).push(n);
  return{linie:id,gelernt:s.gelernt,laenge:a.laenge,fehler:s.fehlerNr,laeufe:s.laeufe,ok:ok.filter(n=>n<=s.gelernt),falsch}};
 return s}

// Warum-Frage der Etappe `zug` (Linienfeld f): Antworten gemischt, r = Index der richtigen
export function frage(L,zug,rng=Math.random){const f=(L.f||{})[zug];if(!f)return null;
 const o=f.o.map((t,i)=>[t,i==f.r]);for(let i=o.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[o[i],o[j]]=[o[j],o[i]]}
 return{q:f.q,o:o.map(x=>x[0]),r:o.findIndex(x=>x[1]),w:f.w}}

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

// ---------- 6. Oberfläche. ctx = {B, say, ask, acts, input, choose, pause, alive, bar, line, de, talk (Element #talk), stand, kat, idx, save, hint?}
const CSS=`.kt{padding:4px 2px}.kt h3{margin:12px 0 4px;font-size:17px}.kt .rek{font-size:56px;font-weight:700;line-height:1.1;margin:8px 0}.kt .rek small{font-size:20px;font-weight:500;color:var(--secondary,#6c6c70)}
.kt .etap{display:flex;gap:3px;margin:10px 0}.kt .etap i{flex:1;height:8px;border-radius:4px;background:var(--fill,#7878801f)}.kt .etap i.ok{background:#15781b}.kt .etap i.now{background:#0a84ff}.kt .etap i.fa{background:#d9822b}
.kt .li{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;min-height:44px;padding:8px 10px;margin:4px 0;border-radius:10px;background:var(--fill,#7878801f);text-align:left}.kt .li b{font-weight:600}.kt .li span{font-size:14px;opacity:.75;white-space:nowrap}
.kt .zl{font-variant-numeric:tabular-nums;line-height:1.7}`;
const stil=()=>{if(!document.getElementById('kt-css')){const s=document.createElement('style');s.id='kt-css';s.textContent=CSS;document.head.append(s)}};
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const zugText=(a,plies,de)=>plies.map(p=>(p.ply%2==0?`${p.n}. `:`${p.n}… `)+de(p.san)).join('  ');
// Fortschrittsbalken: ein Kästchen je Zug, 5er-Etappen sichtbar (zwischen den Etappen Lücke)
export function balkenHTML(laenge,{gelernt=0,jetzt=0,tiefe=0}={}){let o='<div class="etap" role="img" aria-label="Fortschritt in Etappen">';
 for(let e=0;e<Math.ceil(laenge/ETAPPE);e++){const von=e*ETAPPE+1,bis=Math.min(laenge,von+ETAPPE-1),f=gelernt>=bis?1:Math.max(0,Math.min(1,(gelernt-von+1)/(bis-von+1))),c=tiefe>=bis?'ok':gelernt>=bis?'ok':jetzt>=von&&jetzt<=bis?'now':'';
  o+=`<i class="${c}" style="background-image:linear-gradient(90deg,#15781b ${Math.round(f*100)}%,transparent 0)" title="Zug ${von} bis ${bis}"></i>`}return o+'</div>'}
const segHTML=(wert)=>`<div class="seg" role="radiogroup" aria-label="Stückgröße in Zügen">${[2,3,4,5,6,7,8].map(n=>`<button role="radio" aria-checked="${n==wert}" class="${n==wert?'on':''}" data-b="${n}">${n}</button>`).join('')}</div>`;

// Auswahl: System, Linie, Stückgröße. Liefert {linie, block, modus:'lernen'|'pruefen'} oder null (zurück).
export async function kettenWahl(ctx,{system,block=BLOCK.std}){stilx(ctx);const {talk,stand,idx,say,acts}=ctx,S=idx.sys.get(system);let bl=block;
 return new Promise(res=>{const z=()=>{const st=systemStand(stand,idx,system),h=st.linien.map(x=>`<button class="li" data-l="${esc(x.linie.id)}"><b>${esc(x.linie.n||S.name)}</b><span>${x.neu?'neu':`${x.tiefe}/${x.laenge}${x.faellig?' · fällig':''}`}</span></button>`).join('');
  talk.innerHTML=`<div class="kt"><h3>Kofferpacken: ${esc(S.name)}</h3><div>${st.gesichert} von ${st.linien.length} Linien gesichert, ${st.faellig} fällig.</div><h3>Stückgröße</h3>${segHTML(bl)}<h3>Linie wählen</h3>${h}</div>`;
  talk.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{bl=+b.dataset.b;z()});talk.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>res({linie:b.dataset.l,block:bl,modus:'lernen'}))};
  z();acts([['Zurück',()=>res(null)]])})}
const stilx=ctx=>{try{stil()}catch{}};

// Eine Linie lernen: Blöcke, Fehlerbehandlung, Etappenfragen, danach Prüfung. Speichert über ctx.save().
export async function kettenLauf(ctx,id,{block=BLOCK.std,direktPruefung=false}={}){stilx(ctx);
 const {B,say,ask,acts,input,choose,pause,alive,bar,line,de,talk,stand,kat,idx,save}=ctx,a=auf(idx,id),side=a.seite,t0=Date.now();
 const kopf=(s,txt)=>{talk.innerHTML=`<div class="kt"><h3>${esc(a.name||a.S.name)}</h3>${balkenHTML(a.laenge,{gelernt:s?.gelernt||0,jetzt:s?(s.gelernt||0)+1:0,tiefe:status(stand,idx,id).tiefe})}<div>${txt||''}</div></div>`};
 const stellen=(fen,m)=>B.set(fen,{side,last:m||null});
 const spiel=async(plies,sek=650)=>{for(const p of plies){await pause(sek);alive();const c=new Chess(p.fen),m=c.move(p.san);B.set(c.fen(),{side,last:m})}};
 let st=null;
 if(!direktPruefung){
  const s=st=koffer(idx,id,{block});B.set(a.fen[0],{side});
  while(s.phase!='fertig'){
   if(s.phase=='zeigen'){const b=s.neuerBlock();kopf(s,s.letzterFehler?`Noch einmal der Block, Zug ${b.von} bis ${b.bis}.`:`Block ${b.von} bis ${b.bis}: Ich zeige dir die Züge.`);
    B.set(a.fen[endePly(a,b.von-1)],{side});ask(`Zug ${b.von} bis ${b.bis}. Merk dir die Züge.`,'',null);line?.('');say(zugText(a,b.plies,de),'',null);
    await spiel(b.plies);await choose([['Ich habe sie',1,1]]);alive();s.letzterFehler=null;s.starten();B.set(a.fen[0],{side});ask(`Spiele alles von vorn bis Zug ${s.ziel}.`,'',null)}
   const x=s.schritt();
   if(x.art=='coach'){await pause(450);alive();const c=new Chess(x.fen),m=c.move(x.san);B.set(c.fen(),{side,last:m});continue}
   if(x.art=='du'){bar?.(x.ply/endePly(a,s.ziel));acts([['Tipp',()=>{ctx.hint?.(x.lan.slice(0,2))}]]);
    const {m}=await input(side);alive();const r=s.antworte(m.san);
    if(!r.ok){acts([]);const c=new Chess(x.fen),mm=c.move(r.soll);B.set(c.fen(),{side,last:mm});say(`Gesucht war ${de(r.soll)} (Zug ${r.n}). ${abzTxt(a,x.ply,de)}`,'trap',null);await choose([['Block noch einmal',1,1]]);alive()}
    continue}
   if(x.art=='ende'){bar?.(1);kofferVerbuchen(stand,idx,id,s.ergebnis());save?.();
    for(const z of x.fragen)await warumFrage(ctx,s,id,z);
    if(s.phase=='fertig')break;
    kopf(s,`Geschafft: ${s.gelernt} von ${a.laenge} Zügen.`);
    const w=await choose([[`+${s.G} Züge`,s.G,1],['+2',2],['+3',3],['+8',8],['Prüfung',-1],['Schluss',-2]].filter((x,i,l)=>l.findIndex(y=>y[1]==x[1])==i));alive();
    if(w==-1)break;if(w==-2){fertigKoffer(ctx,id,s);return{gelernt:s.gelernt}}
    s.weiter(w)}}
  fertigKoffer(ctx,id,s)}
 return pruefen(ctx,id,st)}
const abzTxt=(a,p,de)=>{const z=(a.L.az||[]).find(x=>x[0]>=p+1&&x[0]<=p+3);return z?`Der Gegner kann hier auch ${de(z[1])} spielen (eigene Variante).`:''};
function fertigKoffer(ctx,id,s){const e=s.ergebnis();uebergabe(ctx.stand,ctx.kat,ctx.idx,id,{ok:e.ok,falsch:e.falsch});ctx.save?.()}
async function warumFrage(ctx,s,id,z){const {say,ask,choose,alive,stand,save}=ctx,f=s.frage(z);if(!f)return;
 ask(`Zug ${z}: ${f.q}`,'',null);const v=await choose(f.o.map((t,i)=>[t,i]));alive();const ok=v==f.r;warumVerbuchen(stand,id,ok);ask('');say(ok?`Richtig. ${f.w}`:`Nicht ganz. ${f.w}`,ok?'good':'trap',null);save?.();await choose([['Weiter',1,1]]);alive()}

// Prüfung: ohne Anzeige, ohne Tipp. Ergebnis wird verbucht und als Zugkarten übergeben. Rückgabe {tiefe, von, rekord, neuerRekord}.
export async function pruefen(ctx,id){stilx(ctx);const {B,say,ask,acts,input,choose,pause,alive,bar,de,talk,stand,kat,idx,save}=ctx,a=auf(idx,id),side=a.seite,vorher=status(stand,idx,id).rekord,t0=Date.now();
 const p=pruefung(idx,id);B.set(a.fen[0],{side});
 talk.innerHTML=`<div class="kt"><h3>Prüfung: ${esc(a.name||a.S.name)}</h3><div>Ohne Anzeige so weit wie möglich. Beim ersten Fehler ist Schluss.</div></div>`;ask('Prüfung: spiel die Linie von vorn, so weit du kommst.','',null);
 for(;;){const x=p.schritt();
  if(x.art=='coach'){await pause(350);alive();const c=new Chess(x.fen),m=c.move(x.san);B.set(c.fen(),{side,last:m});continue}
  if(x.art=='du'){bar?.(x.ply/a.zuege.length);const ab=new Promise(r=>acts([['Aufgeben',()=>r({m:null})]]));const r=await Promise.race([input(side),ab]);alive();B.can=null;if(!r.m){p.aufgeben();break}
   const y=p.antworte(r.m.san);if(!y.ok){const c=new Chess(x.fen),mm=c.move(y.soll);B.set(c.fen(),{side,last:mm});break}continue}
  break}
 const e=p.ergebnis();pruefungVerbuchen(stand,idx,id,{tiefe:e.tiefe,sek:(Date.now()-t0)/1e3});pruefungUebergeben(stand,kat,idx,id,e);save?.();
 const neu=e.tiefe>vorher;acts([]);ask('');bar?.(null);
 talk.innerHTML=`<div class="kt"><h3>${esc(a.name||a.S.name)}</h3><div class="rek">${e.tiefe}<small> von ${a.laenge} Zügen</small></div>${balkenHTML(a.laenge,{gelernt:e.tiefe,tiefe:e.tiefe})}<div>${neu?'Neuer Rekord.':`Rekord: ${Math.max(vorher,e.tiefe)} von ${a.laenge}.`} ${e.fehler?`Dein Zug ${e.fehler.n}: gesucht war ${esc(de(e.fehler.soll))}.`:'Fehlerfrei bis zum Ende.'}</div></div>`;
 say(e.fehler?`${e.tiefe} von ${a.laenge} Zügen. Gesucht war ${de(e.fehler.soll)}.`:`Alle ${a.laenge} Züge. Stark!`,e.tiefe>=a.laenge?'good':'',null);
 return{tiefe:e.tiefe,von:a.laenge,rekord:Math.max(vorher,e.tiefe),neuerRekord:neu,fehler:e.fehler}}
