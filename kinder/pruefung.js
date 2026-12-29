// Einstiegsprüfung für Kinder und Einsteiger (PLAN.md 24.2, TASKS.md KL.1). Reines Modul: kein DOM, kein Speicher,
// keine Engine. Die Aufgaben stehen in kinder/pruefung.json und werden einmal mit laden(daten) übergeben.
//
// Ablauf: Beginn in Stufe 2 (die Mitte von 0 bis 4). Jede Stufe bekommt einen Block aus höchstens vier Aufgaben zu
// verschiedenen Themen. Bestanden mit drei richtigen, nicht bestanden mit zwei falschen; nach vier Aufgaben reichen
// 2,5 Punkte (ein Tipp zählt halb). Einmal Pech kostet also keine Stufe. Bestanden: eine Stufe höher, sonst eine tiefer,
// bis die Grenze gefunden ist. Ergebnis-Stufe = die erste Stufe, die noch nicht sitzt (5, wenn alle bis 4 sitzen).
// Danach füllen Aufgaben aus der Ergebnis-Stufe und ihren Nachbarn bis MIN auf; sie ändern die Stufe nicht, nur
// Können und Übungsthemen. Höchstens MAX Aufgaben; ab ZEIT Sekunden kommt keine neue, ein offener Block gilt dann als
// nicht bestanden (lieber zu leicht beginnen als zu schwer).
//
// Zustand z ist reines JSON (abbrechen und später fortsetzen): {v, gruppe, seed, vorher, s, ent, verlauf, fertig}.
// Die Auswahl hängt nur von z ab (Zufall aus seed und Zahl der Antworten), naechste(z) ist also wiederholbar.
// Aufgabe: {id, thema, stufe, art:'zug'|'felder'|'wahl', fen, seite, text, ziel, hilfe, warum, wahl?}
//   seite = Farbe des Kindes (unten auf dem Brett); bei Matt und Patt erkennen ist Schwarz am Zug, das Kind bleibt Weiß.
//   zug: ziel = alle erlaubten Züge (SAN), felder: ziel = alle Felder, die anzutippen sind, wahl: ziel = Index in wahl.
//   warum = kurze Erklärung nach der Antwort (für die Rückmeldung auf dem Brett).
import {STUFEN,NAMEN,stufeVon} from './stufen.js';
export const V=1,START=2,MIN=8,MAX=14,ZEIT=270,BLOCK=4,JA=3,NEIN=2,KNAPP=2.5,OBEN=4;

let D=null;
// Daten aus pruefung.json übergeben; -> Zahl der Aufgaben
export function laden(d){D=d;return d.a.length}
const daten=()=>{if(!D)throw Error('kinder/pruefung: erst laden(daten)');return D};

// vollständige Aufgabe zu einer Kennung (Vorlage des Themas plus eigene Felder)
export function aufgabe(id){const d=daten(),a=d.a.find(x=>x.id==id);if(!a)return null;const t=d.t[a.thema]||{};
 const r={id:a.id,thema:a.thema,stufe:stufeVon(a.thema),art:t.art,fen:a.fen,seite:a.seite||t.seite||a.fen.split(' ')[1],text:a.text||t.text,ziel:a.ziel,hilfe:a.hilfe||t.hilfe,warum:a.warum||t.warum};
 if(t.wahl)r.wahl=t.wahl;return r}

// Zufall in [0,1) aus seed, Schritt und Salz (mulberry32)
function zz(seed,n,salz){let t=(seed^Math.imul(n+1,0x9E3779B1)^Math.imul(salz+7,0x85EBCA6B))>>>0;
 t=t+0x6D2B79F5>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}

export function start({gruppe='k8',seed,vorher=[]}={}){
 return{v:V,gruppe,seed:seed==null?Math.floor(Math.random()*2**31):seed>>>0,vorher:[...vorher],s:START,ent:{},verlauf:[],fertig:false}}

const zeit=z=>z.verlauf.reduce((s,e)=>s+(+e.sek||0),0);
const gefragt=z=>new Set(z.verlauf.map(e=>e.thema));
// Themen einer Stufe, zu denen es Aufgaben gibt
const themen=s=>{const d=daten(),h=new Set(d.a.map(a=>a.thema));return(STUFEN.find(x=>x.id==s)?.themen||[]).filter(t=>h.has(t))};
const punkte=e=>e.ok?(e.tipp?0.5:1):0;

// Urteil über den Block einer Stufe: 'ja' | 'nein' | null
function urteil(z,s){const B=z.verlauf.filter(e=>e.block===s);const p=B.reduce((a,e)=>a+punkte(e),0);
 if(p>=JA)return'ja';if(B.length-p>=NEIN)return'nein';if(B.length>=BLOCK)return p>=KNAPP?'ja':'nein';return null}

// Stufe, auf die das Ergebnis zeigt (0 bis OBEN+1)
function grenze(z){const nein=Object.keys(z.ent).filter(k=>z.ent[k]=='nein').map(Number);if(!z.fertig)nein.push(z.s);
 if(nein.length)return Math.min(...nein);const ja=Object.keys(z.ent).filter(k=>z.ent[k]=='ja').map(Number);
 return ja.length?Math.min(Math.max(...ja)+1,OBEN+1):START}

function waehle(z,kandidaten){if(!kandidaten.length)return null;const n=z.verlauf.length;
 const t=kandidaten[Math.floor(zz(z.seed,n,1)*kandidaten.length)],A=daten().a.filter(a=>a.thema==t);
 const neu=A.filter(a=>!z.vorher.includes(a.id)),L=neu.length?neu:A;return aufgabe(L[Math.floor(zz(z.seed,n,2)*L.length)].id)}

// -> nächste Aufgabe oder null (Prüfung zu Ende)
export function naechste(z){
 if(z.verlauf.length>=MAX||zeit(z)>=ZEIT)return null;const g=gefragt(z);
 if(!z.fertig)return waehle(z,themen(z.s).filter(t=>!g.has(t)));
 if(z.verlauf.length>=MIN)return null;
 const f=Math.min(grenze(z),OBEN),reihe=[f,f-1,f+1,f-2,f+2,f-3,f+3,f-4,f+4].filter(s=>s>=0&&s<=OBEN);
 for(const s of reihe){const k=themen(s).filter(t=>!g.has(t));if(k.length)return waehle(z,k)}
 return null}

// Antwort auf die Aufgabe, die naechste(z) gerade liefert -> neuer Zustand (z bleibt unverändert)
export function antwort(z,{ok,tipp=false,sek=0}={}){
 const a=naechste(z);if(!a)return z;
 const n={...z,ent:{...z.ent},verlauf:[...z.verlauf,{id:a.id,thema:a.thema,stufe:a.stufe,ok:!!ok,tipp:!!tipp,sek:+sek||0,block:z.fertig?null:z.s}]};
 if(!n.fertig){const u=urteil(n,n.s);
  if(u){n.ent[n.s]=u;const w=u=='ja'?n.s+1:n.s-1;if(w>=0&&w<=OBEN&&n.ent[w]==null)n.s=w;else n.fertig=true}
  else if(zeit(n)>=ZEIT||n.verlauf.length>=MAX){n.ent[n.s]='nein';n.fertig=true}}
 return n}

// Ist die Eingabe richtig? zug: SAN (Schach- und Mattzeichen egal), felder: Liste der Felder, wahl: Index
export function richtig(a,eingabe){const ohne=s=>String(s).replace(/[+#?!]/g,'');
 if(a.art=='zug')return a.ziel.some(m=>ohne(m)==ohne(eingabe));
 if(a.art=='felder'){const e=[...new Set(eingabe||[])];return e.length==a.ziel.length&&e.every(f=>a.ziel.includes(f))}
 if(a.art=='wahl')return+eingabe===a.ziel;return false}

const liste=t=>t.length<2?t.join(''):t.slice(0,-1).join(', ')+' und '+t.at(-1);
const nachStufe=(a,b)=>stufeVon(b)-stufeVon(a);

// -> {stufe, kann:[thema], ueben:[thema], satz:{k8}}; zuerst, was klappt, dann, wo es losgeht. Keine Zahl, keine Note.
export function ergebnis(z){
 const stufe=grenze(z),kann=[],ueben=[];
 for(const e of z.verlauf){const L=e.ok&&!e.tipp?kann:ueben;if(!kann.includes(e.thema)&&!ueben.includes(e.thema))L.push(e.thema)}
 kann.sort((a,b)=>stufeVon(a)-stufeVon(b));ueben.sort((a,b)=>stufeVon(a)-stufeVon(b));
 const titel=(STUFEN.find(s=>s.id==stufe)||STUFEN[0]).titel.k8;
 const top=[...kann].sort(nachStufe).slice(0,2).map(t=>NAMEN[t]);
 const s1=top.length?'Das klappt schon: '+liste(top)+'.':'Wir fangen ganz vorne an.';
 const s2=stufe==0?'Zuerst lernst du, wie die Figuren ziehen.':stufe>OBEN?'Als Nächstes lernst du die Eröffnung.':'Wir starten mit: '+titel+'.';
 return{stufe,kann,ueben,satz:{k8:s1+' '+s2}}}
