// Kompetenzmodell v1 (docs/vision-2500/PLAN.md, Abschnitt 3). Reine Funktionen: kein DOM, kein Speicher, die Zeit kommt als Parameter.
// Drei Kanäle je Kompetenz (Übung, Prüfung, Partie), nie zu einer Zahl verrechnet. Formate und Begründungen: docs/kompetenz.md.
export const V=1;
const TAG=864e5;

// Schwellen an einer Stelle. Alle Werte sind Annahmen aus dem Plan und werden nach vier Wochen Messung überprüft.
export const K={
 UEBUNG_TAGE:60,          // Fenster des Übungskanals: lang genug für 20 erste Begegnungen, kurz genug, um Fortschritt zu zeigen
 MIN_BEGEGNUNGEN:20,      // darunter ist der Wilson-Bereich breiter als ±15 Punkte: keine Einstufung
 MIN_ZUEGE:1500,          // eigene Züge je Bedenkzeitklasse; bei üblichen 1–2 Fehlern je 100 Zügen sonst kein stabiler Wert
 WILSON_Z:1.2816,         // zweiseitiger Bereich 80 %: zeigt die Unsicherheit, ohne bei kleinen Mengen alles zu verwischen
 MAX_FEHLER_PARTIE:5,     // wie partien.js (o.length<5): mehr Fehler je Partie speichert der Browser nicht
 MAX_KUREN:2,            // höchstens zwei Kuren gleichzeitig, sonst verdünnt sich die Übungszeit
 VORTEIL_CP:300,          // ab hier gilt eine Stellung als gewonnen (wie `verspielt` in meine.js)
 VERWERTET_UNTER_CP:100,  // Fehler aus Gewinnstellung, nach dem der Vorteil unter diese Grenze fällt: Verwertungsfehler
 VERLUST_DECKEL:1000,     // Mattwerte würden den mittleren Verlust sonst beherrschen
 ZEITNOT_S:30,            // Restzeit unter 30 s: Zeitnot (wie meine.js)
 HASTIG_S:5,              // Zugzeit bis 5 s bei Restzeit ab 60 s: hastig (wie meine.js)
 HASTIG_REST_S:60,
 ZEITNOT_ANTEIL:.1,       // Diagnose: Restzeit unter 10 % der Grundzeit ist Zeitnot, auch wenn sie über 30 s liegt (lange Partien)
 VORSCHNELL_S:2,          // Diagnose: Zugzeit bis 2 s ist in jeder Bedenkzeit zu schnell für einen Zug, der 200 cp kostet
 VORSCHNELL_ANTEIL:.4,    // Diagnose: oder unter 40 % der eigenen mittleren Zugzeit dieser Partie
 LETZTE_PARTIEN:30,       // Diagnose: Fenster für den jüngsten Anteil einer Ursache in ihrer Priorität
 UEBBAR_UNBEKANNT:.5,     // Gewicht eines Fehlers ohne Ursache (oder `unbekannt`) im Anteil übbarer Ursachen; jede Ursache der Liste gilt als übbar
 BELEGT_P:.10             // Rückgang gilt als belegt bis 10 % Irrtumswahrscheinlichkeit (einseitig): 1 von 10 Kuren darf zu Unrecht `behoben` heißen
};

// Zehn Kompetenzen, Reihenfolge wie im Plan. `kurz`: Name in Schritttiteln (390 px breit). `voraus`: setzt voraus.
export const KOMPETENZEN=[
 {id:'sicherheit',name:'Kontrolle vor dem Zug',kurz:'Kontrolle',voraus:[]},
 {id:'drohung',name:'Drohungen des Gegners erkennen',kurz:'Drohungen',voraus:['sicherheit']},
 {id:'taktik',name:'Eigene Möglichkeiten nutzen',kurz:'Chancen',voraus:['sicherheit']},
 {id:'matt',name:'Mattbilder',kurz:'Mattbilder',voraus:[]},
 {id:'rechnen',name:'Varianten berechnen',kurz:'Rechnen',voraus:['taktik']},
 {id:'eroeffnung',name:'Repertoire verstehen und behalten',kurz:'Repertoire',voraus:[]},
 {id:'plan',name:'Pläne im Mittelspiel',kurz:'Pläne',voraus:[]},
 {id:'verwerten',name:'Vorteil verwerten',kurz:'Verwerten',voraus:['sicherheit']},
 {id:'endspiel',name:'Endspieltechnik',kurz:'Endspiel',voraus:[]},
 {id:'zeit',name:'Zeit einteilen, unter Druck entscheiden',kurz:'Zeit',voraus:[]}];
export const IDS=KOMPETENZEN.map(k=>k.id);
const VORAUS=Object.fromEntries(KOMPETENZEN.map(k=>[k.id,k.voraus]));

// Fehlerart (muster.js) → Kompetenz. `stellung` hängt an der Phase, siehe kompetenzenFehler.
export const ART_KOMPETENZ={einsteller:'sicherheit',aufgemacht:'sicherheit',drohung:'drohung',matt:'drohung',chance:'taktik',geschenk:'taktik',stellung:'plan'};
// Phase (muster.js) → Kompetenz, zusätzlich zur Art.
export const PHASE_KOMPETENZ={auf:'eroeffnung',end:'endspiel'};
// Kartenart (lernen.js) → Kompetenz. `fehler` folgt der Art der Karte, `taktik` den Themen der Aufgabe (beide mit Ersatzwert).
// `blitz` (Musterblitz) ist Übung zur Taktik; `kette` (Kofferpacken), `baum` (Repertoirebaum) und `kapitel` sind Eröffnungsübungen.
// `lektion` und `plan` sind keine Antworten auf eine Aufgabe und zählen nicht.
export const KARTE_KOMPETENZ={zug:'eroeffnung',taktik:'taktik',sicher:'sicherheit',fehler:'sicherheit',endspiel:'endspiel',blitz:'taktik',kette:'eroeffnung',baum:'eroeffnung',kapitel:'eroeffnung',kurs:'eroeffnung'};
export const KARTE_OHNE=['lektion','plan'];
// Themen der Lichess-Aufgaben (puzzles.json) → Kompetenz. Vorrang: matt vor drohung vor endspiel vor taktik.
const MATT_THEMEN=['mateIn1','mateIn2','mateIn3','backRankMate','smotheredMate','operaMate','pillsburysMate','vukovicMate','swallowstailMate','blindSwineMate','bodenMate','arabianMate','triangleMate','epauletteMate','hookMate','cornerMate','killBoxMate','dovetailMate','morphysMate','balestraMate','anastasiaMate','doubleBishopMate'];
const TAKTIK_THEMEN=['sacrifice','fork','kingsideAttack','pin','advancedPawn','attraction','discoveredAttack','deflection','exposedKing','hangingPiece','promotion','skewer','clearance','trappedPiece','doubleCheck','intermezzo','capturingDefender','xRayAttack','attackingF2F7','interference','enPassant'];
export const THEMA_KOMPETENZ={...Object.fromEntries(MATT_THEMEN.map(t=>[t,'matt'])),...Object.fromEntries(TAKTIK_THEMEN.map(t=>[t,'taktik'])),
 defensiveMove:'drohung',quietMove:'drohung',rookEndgame:'endspiel',pawnEndgame:'endspiel',zugzwang:'endspiel'};
// Phasenmarken der Aufgaben sind keine Kompetenz.
export const THEMEN_OHNE=['opening','middlegame','endgame'];
const THEMA_VORRANG=['matt','drohung','endspiel','taktik'];

// Kompetenz einer Aufgabe aus ihren Themen (Text mit Leerzeichen oder Liste). Unbekannte Themen werfen, damit keins still durchfällt.
export function kompetenzAufgabe(themen){const ts=Array.isArray(themen)?themen:String(themen||'').split(' ').filter(Boolean),s=new Set;
 for(const t of ts){if(THEMEN_OHNE.includes(t))continue;const k=THEMA_KOMPETENZ[t];if(!k)throw new Error('Aufgabenthema ohne Kompetenz: '+t);s.add(k)}
 return THEMA_VORRANG.find(k=>s.has(k))||'taktik'}
// Kompetenz einer Karte {typ, themen?, art?}; null, wenn die Kartenart nicht zählt.
export function kompetenzKarte({typ,themen,art}={}){if(KARTE_OHNE.includes(typ))return null;
 if(typ=='taktik'&&themen)return kompetenzAufgabe(themen);
 if(typ=='fehler'&&ART_KOMPETENZ[art])return ART_KOMPETENZ[art];
 if(typ=='kurs'&&art=='endspiel')return'endspiel';   // Meisterkurs (KU.4): art = Kursart; Eröffnungs- und Musterkurse zählen zur Eröffnung
 const k=KARTE_KOMPETENZ[typ];if(!k)throw new Error('Kartenart ohne Kompetenz: '+typ);return k}
const ursache=e=>{const u=e.us||e.ur;return u&&u!='unbekannt'?u:null};   // Selbstauskunft überstimmt die Hypothese
const zeitFehler=e=>ursache(e)?['zeitnot','vorschnell'].includes(ursache(e)):e.rest!=null&&(e.rest<K.ZEITNOT_S||e.dauer!=null&&e.dauer<=K.HASTIG_S&&e.rest>=K.HASTIG_REST_S);
// Kompetenzen eines Fehlereintrags (sc-partien, Speicher e). Ein Fehler kann mehrere speisen: Art und Phase zählen beide,
// `stellung` zählt zu `plan` nur im Mittelspiel. Dazu `verwerten` (Fehler aus Gewinnstellung) und `zeit` (Ursache oder Uhr).
export function kompetenzenFehler(e){if(!e||e.art=='gut')return[];const s=new Set,a=ART_KOMPETENZ[e.art];
 if(a&&(e.art!='stellung'||e.ph=='mitte'))s.add(a);if(PHASE_KOMPETENZ[e.ph])s.add(PHASE_KOMPETENZ[e.ph]);
 if(e.vor>=K.VORTEIL_CP&&e.nach<K.VERWERTET_UNTER_CP)s.add('verwerten');if(zeitFehler(e))s.add('zeit');
 return[...s]}

// Wilson-Bereich für k Treffer aus n, Standard 80 %. Ohne Daten [0, 1].
export function wilson(k,n,z=K.WILSON_Z){if(!n)return[0,1];const p=k/n,z2=z*z,d=1+z2/n,m=(p+z2/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z2/(4*n*n))/d;return[Math.max(0,m-h),Math.min(1,m+h)]}
const r3=x=>Math.round(x*1e3)/1e3;

// Eigene Züge einer Partie aus `mv` und `me`, nie aus dem Fehler. Ein Feld `zn` (Zählung aus TE.2) hat Vorrang.
export function eigeneZuege(g){if(Number.isFinite(g?.zn))return g.zn;if(!g?.mv||!g.me)return null;const n=g.mv.split(' ').filter(Boolean).length;return g.me=='w'?Math.ceil(n/2):Math.floor(n/2)}
export const zaehlt=g=>g&&!/bullet/i.test(g.sp||'')&&(!g.v||g.v=='standard');

// ---------- Kanäle
// Übung: nur die erste Begegnung mit einer Karte, ohne Tipp, aus den letzten UEBUNG_TAGE Tagen.
// Antwort: {t (ms), id (Karte), y (Kartenart), o (1 richtig), h? (1 = Tipp), kp? (Kompetenz), th? (Themen), art? (Fehlerart)}.
export function uebung(antworten=[],{jetzt=Date.now()}={}){const erst=new Map;
 for(const a of antworten){if(!a?.id)continue;const b=erst.get(a.id);if(!b||a.t<b.t)erst.set(a.id,a)}
 const von=jetzt-K.UEBUNG_TAGE*TAG,o={};for(const id of IDS)o[id]={k:0,n:0};
 for(const a of erst.values()){if(a.h||a.t<von||a.t>jetzt)continue;let k;try{k=a.kp||kompetenzKarte({typ:a.y,themen:a.th,art:a.art})}catch{k=null}if(!k||!o[k])continue;o[k].n++;if(a.o)o[k].k++}
 for(const id of IDS){const x=o[id];o[id]={...x,anteil:x.n?r3(x.k/x.n):null,bereich:wilson(x.k,x.n).map(r3),genug:x.n>=K.MIN_BEGEGNUNGEN}}
 return o}

// Deckel wie partien.js: je Partie höchstens MAX_FEHLER_PARTIE Fehler (die ersten nach `zug`), je Stellung einmal, `gut` zählt nicht.
// Das Profil vom PC (tools/meine.py) hängt jeden Fehler an; erst mit diesem Deckel sind beide Quellen und beide Fenster vergleichbar.
export function deckel(fehler=[]){const je=new Map;
 for(const [i,e] of fehler.entries()){if(!e?.id||e.art=='gut')continue;(je.get(e.id)??je.set(e.id,[]).get(e.id)).push([i,e])}
 const o=[];for(const l of je.values()){const fen=new Set;let n=0;
  for(const [,e] of l.sort((a,b)=>(a[1].zug??Infinity)-(b[1].zug??Infinity)||a[0]-b[0])){if(n>=K.MAX_FEHLER_PARTIE)break;if(e.fen!=null){if(fen.has(e.fen))continue;fen.add(e.fen)}o.push(e);n++}}
 return o}

// Partie: gezählte Fehler der zugeordneten Arten je 100 eigene Züge, ohne Bullet, je Bedenkzeitklasse getrennt.
// Die Zählung ist gedeckelt (höchstens 5 je Partie, je Stellung einmal) und vor und nach einer Kur dieselbe.
// Zusätze: `verwerten.verspielt` (Partien ab +300 nicht gewonnen), `zeit.aufZeit` (Niederlagen auf Zeit unter allen Niederlagen).
// Partien mit `ungenau` (aus dem Fehlervorrat genähert, TE.2) machen die Klasse ungenau. Fehler ohne Partie zählen nicht.
export function partie(partien=[],fehler=[]){const G=new Map;for(const g of partien)if(zaehlt(g)&&eigeneZuege(g)!=null)G.set(g.id,g);
 const kl={};const box=sp=>kl[sp]??={zuege:0,partien:0,ungenau:false,verspielt:[0,0],aufZeit:[0,0],k:Object.fromEntries(IDS.map(id=>[id,{fehler:0,verlust:0,gewicht:0}]))};
 for(const g of G.values()){const b=box(g.sp);b.zuege+=eigeneZuege(g);b.partien++;if(g.ungenau)b.ungenau=true;if(g.mx>=K.VORTEIL_CP){b.verspielt[1]++;if(g.win!=g.me)b.verspielt[0]++}if(g.win&&g.win!=g.me){b.aufZeit[1]++;if(g.st=='outoftime')b.aufZeit[0]++}}
 for(const e of deckel(fehler)){const g=G.get(e.id);if(!g)continue;const b=kl[g.sp],v=Math.min(K.VERLUST_DECKEL,Math.max(0,(e.vor??0)-(e.nach??0))),w=ursache(e)?1:K.UEBBAR_UNBEKANNT;
  for(const id of kompetenzenFehler(e)){const x=b.k[id];x.fehler++;x.verlust+=v;x.gewicht+=w}}
 const o={};for(const id of IDS){o[id]={klassen:{}};if(id=='rechnen'){o[id].quelle=null;o[id].text='erst in Stufe 2 messbar';continue}
  for(const [sp,b] of Object.entries(kl)){const x=b.k[id],q=wilson(x.fehler,b.zuege);
   o[id].klassen[sp]={fehler:x.fehler,zuege:b.zuege,partien:b.partien,je100:b.zuege?r3(100*x.fehler/b.zuege):null,bereich:q.map(p=>r3(100*p)),
    verlust:x.fehler?Math.round(x.verlust/x.fehler):null,uebbar:x.fehler?r3(x.gewicht/x.fehler):null,genug:b.zuege>=K.MIN_ZUEGE,gedeckelt:true,ungenau:b.ungenau,
    ...(id=='verwerten'?{verspielt:{k:b.verspielt[0],n:b.verspielt[1]}}:{}),...(id=='zeit'?{aufZeit:{k:b.aufZeit[0],n:b.aufZeit[1]}}:{})}}
  const h=Object.entries(o[id].klassen).sort((a,b)=>b[1].zuege-a[1].zuege)[0];o[id].haupt=h?h[0]:null}
 return o}

// Prüfung: Ergebnisse mit Datum, je Urteilsklasse getrennt. Eintrag: {komp, t, klassen:{sicher:[richtig,n], fehler:[richtig,n]}, bestanden}.
export function pruefung(pruefungen=[]){const o={};for(const id of IDS)o[id]={n:0,bestanden:0,liste:[],letzte:null};
 for(const p of [...pruefungen].sort((a,b)=>a.t-b.t)){const x=o[p.komp];if(!x)continue;x.liste.push({t:p.t,klassen:p.klassen,bestanden:!!p.bestanden});x.n++;if(p.bestanden)x.bestanden++;x.letzte=x.liste.at(-1)}
 return o}

// ---------- Vergleich zweier Zählungen (bedingter Binomialtest, einseitig)
// Ob die Fehlerquote nach Kurbeginn unter dem Ausgangswert liegt. Bei gleicher wahrer Quote verteilen sich die k = k_vorher + k_nachher
// Fehler binomial auf die beiden Zeiträume, mit p = z_vorher / (z_vorher + z_nachher) für „vorher“. Ein Rückgang ist belegt, wenn
// P(X ≥ k_vorher) höchstens K.BELEGT_P ist. Eingaben: {fehler, zuege}. Ohne Fehler oder ohne Züge auf einer Seite: p = 1.
export function binomOben(k,n,p){if(k<=0)return 1;if(k>n||p<=0)return 0;if(p>=1)return 1;
 const lp=Math.log(p),lq=Math.log1p(-p);let l=0;for(let i=1;i<=k;i++)l+=Math.log((n-k+i)/i);l+=k*lp+(n-k)*lq;   // log P(X = k)
 const t=[l];for(let i=k;i<n;i++){l+=Math.log((n-i)/(i+1))+lp-lq;t.push(l)}const m=Math.max(...t);
 return Math.min(1,Math.exp(m)*t.reduce((s,x)=>s+Math.exp(x-m),0))}
export function vergleich(vorher,nachher){const kv=vorher?.fehler|0,kn=nachher?.fehler|0,zv=vorher?.zuege||0,zn=nachher?.zuege||0;
 const qv=zv?r3(100*kv/zv):null,qn=zn?r3(100*kn/zn):null,p=zv&&zn&&kv+kn?binomOben(kv,kv+kn,zv/(zv+zn)):1;
 return{p:Math.round(p*1e4)/1e4,belegt:p<=K.BELEGT_P,vorher:qv,nachher:qn,richtung:qv==null||qn==null?null:qn<qv?'weniger':qn>qv?'mehr':'gleich'}}

// ---------- Gespeichertes Modell (sc-kompetenz, Version 1)
// kuren: {komp: {start (ms), sp (Bedenkzeitklasse), basis:{fehler, zuege, partien}, status}}; pruef: Prüfungen; gezogen: Kennungen gezogener Prüfpaare.
export const neuesModell=()=>({v:V,kuren:{},pruef:[],gezogen:[]});
export const ladeModell=x=>x&&x.v==V&&x.kuren&&Array.isArray(x.pruef)&&Array.isArray(x.gezogen)?x:neuesModell();
export const AKTIV=['training','uebung_sitzt','hinweis'];   // in diesen Zuständen läuft eine Kur
const aktiv=(modell,id)=>AKTIV.includes(modell?.kuren?.[id]?.status);

// Stand je Kompetenz: drei getrennte Kanäle, dazu der Status. Unter der Mindestmenge steht „zu wenig Daten“ statt einer Einstufung.
// daten: {antworten, partien, fehler, pruefungen?}. Das Profil vom PC hat Vorrang: Wer es hat, übergibt dessen Partien und Fehler
// als `partien`/`fehler` und setzt `profil:true`; die Herkunft steht dann im Ergebnis.
export function stand(modell,daten={},{jetzt=Date.now()}={}){const m=ladeModell(modell),U=uebung(daten.antworten,{jetzt}),Pa=partie(daten.partien,daten.fehler),Pr=pruefung(daten.pruefungen??m.pruef);
 const komp={};for(const k of KOMPETENZEN){const u=U[k.id],p=Pa[k.id],h=p.haupt&&p.klassen[p.haupt],genug=u.genug||!!h?.genug,kur=m.kuren[k.id];
  komp[k.id]={id:k.id,name:k.name,uebung:u.genug?u:{...u,text:'zu wenig Daten'},partie:h?.genug?p:{...p,text:p.text||'zu wenig Daten'},pruefung:Pr[k.id],
   genug,status:kur?.status||(genug?'beobachtet':'offen')}}
 return{v:V,t:jetzt,quelle:daten.profil?'profil':'browser',komp}}

// Rangfolge: Nutzen = Partiequote × mittlerer Verlust in cp × Anteil übbarer Ursachen (Hauptklasse oder `sp`).
// Ohne genug Partiedaten kein Rang. Eine Kompetenz, deren Voraussetzung in einer Kur ist, rückt hinter die Voraussetzung
// und beginnt keine eigene Kur. Fokus: laufende Kuren zuerst, zusammen höchstens MAX_KUREN.
export function rang(st,modell,{sp=null}={}){const m=ladeModell(modell),liste=[],ohne=[];
 for(const id of IDS){const p=st.komp[id].partie,c=p.klassen?.[sp||p.haupt];
  if(!c?.genug||c.je100==null){ohne.push(id);continue}
  const uebbar=c.uebbar??1,nutzen=r3(c.je100*(c.verlust??0)*uebbar);liste.push({id,nutzen,je100:c.je100,verlust:c.verlust,uebbar,aktiv:aktiv(m,id),wartetAuf:VORAUS[id].filter(v=>aktiv(m,v))})}
 liste.sort((a,b)=>b.nutzen-a.nutzen||IDS.indexOf(a.id)-IDS.indexOf(b.id));
 for(const x of [...liste])if(x.wartetAuf.length){const i=liste.indexOf(x),j=Math.max(...x.wartetAuf.map(v=>liste.findIndex(y=>y.id==v)));if(j>i){liste.splice(i,1);liste.splice(j,0,x)}}
 const laufend=IDS.filter(id=>aktiv(m,id)).sort((a,b)=>m.kuren[a].start-m.kuren[b].start).slice(0,K.MAX_KUREN);
 const neu=liste.filter(x=>!x.aktiv&&!x.wartetAuf.length&&x.nutzen>0).slice(0,Math.max(0,K.MAX_KUREN-laufend.length)).map(x=>x.id);
 return{liste,ohne,fokus:[...laufend,...neu],laufend,neu}}
