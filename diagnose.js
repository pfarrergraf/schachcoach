// Diagnose v1 (docs/vision-2500/PLAN.md, Abschnitt 4): Hypothese zur Ursache eines Fehlers, Selbstauskunft, Zählung.
// Reine Funktionen: kein DOM, kein Speicher. Die Partie kommt als zweiter Parameter; ohne sie gibt es keine Zeit-Ursache.
// Regel zu fehlenden Daten (streng): Lässt sich die Zeit nicht entscheiden (keine Partie, keine Uhr, keine Grundzeit,
// keine Zugzeit), lautet das Ergebnis `unbekannt`, auch wenn eine spätere Regel passt. Sonst würde weniger Wissen eine
// andere bestimmte Ursache liefern (ein schlagender Einsteller in Zeitnot hieße ohne Partie `gier`). Die passenden
// Regeln stehen trotzdem unter `hypothesen`. Die Schwellen stehen in `K` (kompetenz.js).
import {K,kompetenzenFehler,zaehlt} from './kompetenz.js';

// Geschlossene Liste. `ableitbar:false`: nur aus der Selbstauskunft (oder dem Profil vom PC).
export const URSACHEN=[
 {id:'zeitnot',text:'Unter Zeitdruck entschieden',ableitbar:true},
 {id:'vorschnell',text:'Zu schnell gezogen',ableitbar:true},
 {id:'gier',text:'Material genommen, Antwort nicht geprüft',ableitbar:true},
 {id:'nicht_gesehen',text:'Drohung oder Schlagzug nicht gesehen',ableitbar:true},
 {id:'nicht_gesucht',text:'Eigene Möglichkeit nicht gesucht',ableitbar:true},
 {id:'verwertet_nicht',text:'Gewinnstellung ungenau gespielt',ableitbar:true},
 {id:'plan_fehlt',text:'Plan nicht gekannt',ableitbar:true},
 {id:'falsch_bewertet',text:'Gesehen, aber falsch bewertet',ableitbar:false},
 {id:'verwechselt',text:'Mit ähnlicher Stellung verwechselt',ableitbar:false},
 {id:'nicht_vorstellbar',text:'Endstellung nicht vor Augen',ableitbar:false},
 {id:'unbekannt',text:'Keine Aussage möglich',ableitbar:false}];
export const UIDS=URSACHEN.map(u=>u.id);
// Frage nach einer Fehlerkarte („Was war los?“). `null` = „weiß nicht“: speichert nichts und lässt die Hypothese stehen.
export const SELBST=[{id:'nicht_gesehen',text:'nicht gesehen'},{id:'falsch_bewertet',text:'gesehen und falsch bewertet'},
 {id:'vorschnell',text:'zu schnell'},{id:'zeitnot',text:'Zeitnot'},{id:null,text:'weiß nicht'}];

const GIER=['einsteller','aufgemacht','matt'],SIEHT=['einsteller','drohung','aufgemacht','matt'],SUCHT=['chance','geschenk'];
const r3=x=>Math.round(x*1e3)/1e3,r1=x=>Math.round(x*10)/10,ok=Number.isFinite;

// Mittlere eigene Zugzeit einer Partie in Sekunden, wie `dauer` in partien.js: ck[i-1] − ck[i] + inc ab dem zweiten eigenen Zug.
export function mittlereZugzeit(g){const c=g?.ck;if(!Array.isArray(c))return null;let s=0,n=0;
 for(let i=1;i<c.length;i++)if(ok(c[i-1])&&ok(c[i])){s+=Math.max(0,c[i-1]-c[i]+(g.inc||0));n++}
 return n?s/n:null}

// Restzeit und Zugzeit des Fehlers; fehlen sie am Eintrag, aus der Uhr der Partie (Uhren kommen beim Abgleich auch nachträglich).
function uhr(e,g){const c=g?.ck,i=(e.zug|0)-1;
 const rest=ok(e.rest)?e.rest:i>=0&&ok(c?.[i])?c[i]:null,dauer=ok(e.dauer)?e.dauer:i>=1&&ok(c?.[i-1])&&ok(c?.[i])?Math.max(0,c[i-1]-c[i]+(g.inc||0)):null;
 return{rest,dauer}}

// Zeit-Regeln: {id, grund} bei Zeitnot oder zu schnell, {id:null} wenn keine passt, {offen: grund} wenn nicht zu entscheiden.
function zeit(e,g){if(!g)return{offen:'Ohne Partie keine Aussage zur Zeit.'};const{rest,dauer}=uhr(e,g);
 if(rest==null)return{offen:'Ohne Uhr keine Aussage zur Zeit.'};
 if(rest<K.ZEITNOT_S)return{id:'zeitnot',grund:`Restzeit ${rest} s, unter ${K.ZEITNOT_S} s.`};
 if(!(g.t0>0))return{offen:'Ohne Grundzeit keine Aussage zur Zeitnot.'};
 if(rest<K.ZEITNOT_ANTEIL*g.t0)return{id:'zeitnot',grund:`Restzeit ${rest} s, unter ${100*K.ZEITNOT_ANTEIL} % der Grundzeit von ${g.t0} s.`};
 if(dauer==null)return{offen:'Ohne Zugzeit keine Aussage, ob zu schnell gezogen.'};
 if(dauer<=K.VORSCHNELL_S)return{id:'vorschnell',grund:`Zugzeit ${dauer} s, höchstens ${K.VORSCHNELL_S} s.`};
 const m=mittlereZugzeit(g);if(m==null)return{offen:'Ohne Zugzeiten der Partie keine Aussage, ob zu schnell gezogen.'};
 if(dauer<K.VORSCHNELL_ANTEIL*m)return{id:'vorschnell',grund:`Zugzeit ${dauer} s, unter ${100*K.VORSCHNELL_ANTEIL} % der mittleren Zugzeit von ${r1(m)} s in dieser Partie.`};
 return{id:null}}

// Hypothese zu einem Fehlereintrag (sc-partien, Speicher e) mit seiner Partie (Speicher g).
// Ergebnis: {ur, grund, hypothesen:[{id, grund}]}. `hypothesen`: jede Regel, deren eigene Bedingung zutrifft, in der Reihenfolge
// der Tabelle; `ur` ist die erste davon, `unbekannt` ohne passende Regel oder wenn die Zeit nicht zu entscheiden ist.
export function diagnose(e,g){if(!e||e.art=='gut')return{ur:'unbekannt',grund:'Kein Fehler.',hypothesen:[]};
 const h=[],z=zeit(e,g),a=e.art;if(z.id)h.push({id:z.id,grund:z.grund});
 if(GIER.includes(a)&&/x/.test(e.san||''))h.push({id:'gier',grund:`${e.san} schlägt; danach ging Material verloren oder Matt kam (${a}).`});
 if(SIEHT.includes(a))h.push({id:'nicht_gesehen',grund:`Fehlerart ${a}: Drohung oder Schlagzug des Gegners.`});
 if(SUCHT.includes(a))h.push({id:'nicht_gesucht',grund:`Fehlerart ${a}: eigene Möglichkeit ausgelassen.`});
 if(e.vor>=K.VORTEIL_CP&&e.nach<K.VERWERTET_UNTER_CP)h.push({id:'verwertet_nicht',grund:`Von ${e.vor} auf ${e.nach} cp: Gewinnstellung aus der Hand gegeben.`});
 if(a=='stellung')h.push({id:'plan_fehlt',grund:'Fehlerart stellung: kein greifbarer taktischer Grund.'});
 if(z.offen)return{ur:'unbekannt',grund:z.offen,hypothesen:h};
 return h.length?{ur:h[0].id,grund:h[0].grund,hypothesen:h}:{ur:'unbekannt',grund:'Keine Regel passt.',hypothesen:h}}

// Eintrag mit gespeicherter Hypothese `ur` (Kopie).
export const bestimme=(e,g)=>({...e,ur:diagnose(e,g).ur});

// Selbstauskunft `us` (Kopie). Sie überstimmt die Hypothese. „Weiß nicht“ (null oder `unbekannt`) löscht eine frühere Antwort
// und speichert nichts: kompetenz.js liest `us||ur`, ein `us:'unbekannt'` würde die Hypothese verdecken.
export function selbst(e,id){const x={...e};delete x.us;if(id==null||id=='unbekannt')return x;
 if(!UIDS.includes(id))throw new Error('Ursache nicht in der Liste: '+id);x.us=id;return x}

// Wirksame Ursache: Selbstauskunft, sonst gespeicherte Hypothese, sonst neu abgeleitet (auch, wenn `ur` noch `unbekannt` war).
const gilt=u=>u&&u!='unbekannt'&&UIDS.includes(u);
export const auskunftGilt=o=>o==null||o.constructor==Object&&Object.values(o).every(gilt);
export const ursache=(e,g)=>gilt(e?.us)?e.us:gilt(e?.ur)?e.ur:diagnose(e,g).ur;

// Zählung der Ursachen über Fehler und Partien (dieselben Partien wie der Partiekanal: ohne Bullet, nur Standard).
// Je Ursache: Zahl, mittlerer Verlust (gedeckelt), Anteil unter den Fehlern der letzten LETZTE_PARTIEN Partien, Priorität
// = Zahl × mittlerer Verlust × Anteil. Je Kompetenz: Zahl je Ursache. `rang`: Ursachen nach Priorität, ohne `unbekannt`.
export function zaehle(fehler=[],partien=[]){const G=new Map;for(const g of partien)if(zaehlt(g))G.set(g.id,g);
 const jung=new Set([...G.values()].sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,K.LETZTE_PARTIEN).map(g=>g.id));
 const u=Object.fromEntries(UIDS.map(id=>[id,{n:0,verlust:0,jung:0}])),kompetenzen={};let n=0,nj=0;
 for(const e of fehler){const g=G.get(e?.id);if(!g||e.art=='gut')continue;const id=ursache(e,g),x=u[id];
  n++;x.n++;x.verlust+=Math.min(K.VERLUST_DECKEL,Math.max(0,(e.vor??0)-(e.nach??0)));if(jung.has(e.id)){nj++;x.jung++}
  for(const k of kompetenzenFehler(e))(kompetenzen[k]??={})[id]=(kompetenzen[k][id]||0)+1}
 const ursachen={};for(const id of UIDS){const x=u[id],verlust=x.n?Math.round(x.verlust/x.n):null,anteil=nj?r3(x.jung/nj):0;
  ursachen[id]={n:x.n,verlust,anteil,prio:x.n?r3(x.n*verlust*anteil):0}}
 const rang=UIDS.filter(id=>id!='unbekannt'&&ursachen[id].n).sort((a,b)=>ursachen[b].prio-ursachen[a].prio||ursachen[b].n-ursachen[a].n);
 return{n,ursachen,kompetenzen,rang}}
