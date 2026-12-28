// Transfer (docs/vision-2500/PLAN.md, Abschnitt 5): Kur aus fünf Formen, Prüfung ziehen und werten, Status einer Schwäche.
// Reine Funktionen: kein DOM, kein Speicher, Zeit und Zufall kommen als Parameter. Das Modell (kompetenz.js, sc-kompetenz v1)
// wird nie verändert; wer schreibt, bekommt ein neues Modell zurück. Formate und Begründungen: docs/kompetenz.md.
import {K,IDS,KOMPETENZEN,partie,zaehlt,eigeneZuege,vergleich,ladeModell,neuesModell,stand,rang,AKTIV} from './kompetenz.js';
const TAG=864e5;

export const R={
 PRUEF_JE_KLASSE:12,      // 24 Paare, 12 sicher und 12 fehlerhaft: Raten trifft 20 von 24 nur mit 0,08 % Wahrscheinlichkeit
 BESTEHEN:20,             // bestanden ab 20 richtigen …
 BESTEHEN_JE_KLASSE:9,    // … davon mindestens 9 je Urteilsklasse, damit „immer sicher“ oder „immer Fehler“ nicht besteht
 PRUEF_ABSTAND_TAGE:7,    // höchstens eine Prüfung je Kompetenz in 7 Tagen (gezählt ab dem Ziehen)
 SITZT_TAGE:7,            // zwei bestandene Prüfungen mit mindestens 7 Tagen Abstand: kein Kurzzeitgedächtnis
 BASIS_TAGE:90,           // Ausgangswert aus den 90 Tagen vor Kurbeginn, derselben Bedenkzeitklasse, ab K.MIN_ZUEGE eigenen Zügen
 BEHOBEN_PARTIEN:20,      // `behoben` erst ab 20 Partien seit Kurbeginn, auch wenn der Vergleich früher belegt ist
 RUECKFALL_PARTIEN:40,    // `rueckfall`: Quote der letzten 40 Partien seit Kurbeginn wieder beim Ausgangswert oder darüber
 FEHLEN_MAX:200           // Schätzung „noch n Partien“ bis zum Beleg nur bis 200; darüber ist sie wertlos (null)
};

// ---------- Kur aus fünf Formen
export const FORMEN=[
 {id:'A',name:'Original',inhalt:'In der eigenen Stellung den besseren Zug finden',quelle:'fehler'},
 {id:'B',name:'Bestrafe den Zug',inhalt:'Die Stellung nach dem eigenen Fehlzug aus Sicht des Gegners: finde die Widerlegung',quelle:'stockfish'},
 {id:'C',name:'Neue Stellungen',inhalt:'Unbekannte Stellungen: Ist dieser Zug sicher?',quelle:'sicher'},
 {id:'D',name:'Kontrast',inhalt:'Dieselbe Stellung einmal mit einem sicheren und einmal mit einem fehlerhaften Zug',quelle:'kontrast'},
 {id:'E',name:'Ernstfall',inhalt:'Die Stellung gegen den Coach ausspielen',quelle:'coach'}];
// Anteile in Prozent der Kurzeit. `wechsel`: Prüfung sitzt, Partie zieht nicht nach – mehr B und E statt weiterer Paare.
export const MISCHUNG={normal:{A:25,B:15,C:25,D:25,E:10},wechsel:{A:10,B:35,C:10,D:10,E:35}};
// C und D brauchen Ja-Nein-Paare (Karte `sicher`, kontrast.json); die gibt es nur für diese Kompetenzen.
export const MIT_PAAREN=['sicherheit','drohung'];
export const REGELN={
 sicherheit:{id:'regel_sicherheit',text:'Vor jedem Zug: Was hängt nach meinem Zug, und was kann der Gegner schlagen?'},
 drohung:{id:'regel_drohung',text:'Nach jedem Zug des Gegners: Was will er jetzt?'},
 _:{id:'regel_allgemein',text:'Vor jedem Zug einmal Schach, Schlagen und Drohung des Gegners prüfen.'}};
const WECHSEL=['uebung_sitzt','hinweis'];

// Formen der Kur mit Anteilen (Summe 100) für den Planer (KM.5). Bei `uebung_sitzt` oder `hinweis` wechselt die Form und es gibt
// eine Regel für die nächsten Partien als Planschritt.
export function kur(modell,komp){const status=ladeModell(modell).kuren[komp]?.status??null,wechsel=WECHSEL.includes(status),mix=MISCHUNG[wechsel?'wechsel':'normal'];
 const da=FORMEN.filter(f=>MIT_PAAREN.includes(komp)||!['C','D'].includes(f.id)),summe=da.reduce((s,f)=>s+mix[f.id],0);
 const formen=da.map(f=>({...f,anteil:Math.round(100*mix[f.id]/summe)}));formen[0].anteil+=100-formen.reduce((s,f)=>s+f.anteil,0);
 return{komp,status,wechsel,formen,regel:wechsel?REGELN[komp]||REGELN._:null}}

// ---------- Zählung in einem Fenster (gleiche Regeln wie der Partiekanal: ohne Bullet, gedeckelt, eine Bedenkzeitklasse)
export function zaehlung(partien=[],fehler=[],komp,sp,{von=-Infinity,bis=Infinity,letzte=null}={}){const G=new Map;
 for(const g of partien)if(zaehlt(g)&&g.sp==sp&&eigeneZuege(g)!=null&&Number.isFinite(g.at)&&g.at>=von&&g.at<bis)G.set(g.id,g);
 let l=[...G.values()];if(letzte)l=l.sort((a,b)=>a.at-b.at).slice(-letzte);
 const c=partie(l,fehler)[komp]?.klassen?.[sp];return c?{fehler:c.fehler,zuege:c.zuege,partien:c.partien,je100:c.je100}:{fehler:0,zuege:0,partien:0,je100:null}}

// Kur beginnen: Ausgangswert festhalten (nie wieder neu berechnet), Status `training`.
// Ergebnis {ok, modell} oder {ok:false, grund: 'unbekannt'|'laeuft'|'voll'|'basis', basis?}.
export function starteKur(modell,komp,daten={},{jetzt=Date.now(),sp=null}={}){const m=ladeModell(modell);
 if(!IDS.includes(komp)||komp=='rechnen')return{ok:false,grund:'unbekannt'};
 if(AKTIV.includes(m.kuren[komp]?.status))return{ok:false,grund:'laeuft'};
 if(IDS.filter(id=>AKTIV.includes(m.kuren[id]?.status)).length>=K.MAX_KUREN)return{ok:false,grund:'voll'};
 sp??=partie(daten.partien,daten.fehler)[komp].haupt;
 const b=zaehlung(daten.partien,daten.fehler,komp,sp,{von:jetzt-R.BASIS_TAGE*TAG,bis:jetzt});
 if(!sp||b.zuege<K.MIN_ZUEGE)return{ok:false,grund:'basis',basis:b};
 return{ok:true,modell:{...m,kuren:{...m.kuren,[komp]:{start:jetzt,sp,basis:{fehler:b.fehler,zuege:b.zuege,partien:b.partien},status:'training'}}}}}

// ---------- Prüfung
// Eintrag eines Paars (pruef.json): [id, partie, fen, zug, urteil ('sicher'|'fehler'), strafe (SAN, nur bei 'fehler')].
export const paar=([id,partie,fen,zug,urteil,strafe])=>({id,partie,fen,zug,urteil,strafe:strafe??null});
const san=s=>String(s??'').replace(/[+#!?\s]/g,'');

// 24 neue Paare ziehen: kein schon gezogenes Paar, keine schon gesehene Stellung, je Stellung höchstens ein Paar, 12 je Klasse.
// Die Kennungen kommen schon beim Ziehen nach `gezogen`, damit eine abgebrochene Prüfung nicht neu gewürfelt werden kann.
// Die gezogenen Paare liegen bis zum Ergebnis unter `offen[komp]` ({t, paare, antworten}); solange dort eine Prüfung steht,
// wird nicht neu gezogen, sondern diese mit `fort:true` und den bisherigen Antworten fortgesetzt.
// Ergebnis {ok, paare, antworten, modell, fort?} oder {ok:false, grund:'zu_frueh', ab} bzw. {ok:false, grund:'vorrat', frei:{sicher, fehler}}.
export function ziehe(modell,komp,vorrat=[],{jetzt=Date.now(),rng=Math.random}={}){const m=ladeModell(modell),o=m.offen?.[komp];
 if(o?.paare?.length)return{ok:true,fort:true,paare:o.paare.map(x=>Array.isArray(x)?paar(x):x),antworten:o.antworten??[],modell:m};
 const zuletzt=Math.max(-Infinity,m.ziehung?.[komp]??-Infinity,...m.pruef.filter(p=>p.komp==komp).map(p=>p.t));
 if(jetzt-zuletzt<R.PRUEF_ABSTAND_TAGE*TAG)return{ok:false,grund:'zu_frueh',ab:zuletzt+R.PRUEF_ABSTAND_TAGE*TAG};
 const alle=vorrat.map(x=>Array.isArray(x)?paar(x):x),ids=new Set(m.gezogen),fens=new Set(alle.filter(p=>ids.has(p.id)).map(p=>p.fen));
 const frei=alle.filter(p=>!ids.has(p.id)&&!fens.has(p.fen)&&(p.urteil=='sicher'||p.urteil=='fehler'&&p.strafe));
 for(let i=frei.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[frei[i],frei[j]]=[frei[j],frei[i]]}
 const n={sicher:0,fehler:0},hier=new Set,wahl=[];
 for(const p of frei){if(n[p.urteil]>=R.PRUEF_JE_KLASSE||hier.has(p.fen))continue;hier.add(p.fen);n[p.urteil]++;wahl.push(p)}
 if(n.sicher<R.PRUEF_JE_KLASSE||n.fehler<R.PRUEF_JE_KLASSE)return{ok:false,grund:'vorrat',frei:n};
 return{ok:true,paare:wahl,antworten:[],modell:{...m,gezogen:[...m.gezogen,...wahl.map(p=>p.id)],ziehung:{...m.ziehung,[komp]:jetzt},offen:{...m.offen,[komp]:{t:jetzt,paare:wahl,antworten:[]}}}}}
// Eine Antwort der offenen Prüfung festhalten (je Paar die letzte), damit ein Abbruch nichts verliert.
export function mitAntwort(modell,komp,a){const m=ladeModell(modell),o=m.offen?.[komp];if(!o)return m;
 return{...m,offen:{...m.offen,[komp]:{...o,antworten:[...(o.antworten??[]).filter(x=>x.id!=a.id),a]}}}}

// Werten erst am Ende. antworten: [{id, urteil, strafe?, ms?}]. Eine Antwort „fehler“ zählt nur mit dem bestrafenden Zug;
// fehlt eine Antwort, ist sie falsch. Ergebnis im Format von pruefung() in kompetenz.js, dazu Einzelheiten für die Anzeige.
export function werte(paare,antworten=[],{komp,jetzt=Date.now()}={}){const A=new Map(antworten.map(a=>[a.id,a])),klassen={sicher:[0,0],fehler:[0,0]},einzeln=[];
 for(const p of paare.map(x=>Array.isArray(x)?paar(x):x)){const a=A.get(p.id),ok=!!a&&a.urteil==p.urteil&&(p.urteil=='sicher'||!!san(p.strafe)&&san(a.strafe)==san(p.strafe));
  const k=klassen[p.urteil];if(!k)continue;k[1]++;if(ok)k[0]++;einzeln.push({id:p.id,urteil:p.urteil,antwort:a?.urteil??null,richtig:ok,ms:Number.isFinite(a?.ms)?a.ms:null})}
 const richtig=klassen.sicher[0]+klassen.fehler[0],ms=einzeln.map(e=>e.ms).filter(x=>x!=null);
 return{komp,t:jetzt,klassen,richtig,n:einzeln.length,bestanden:richtig>=R.BESTEHEN&&klassen.sicher[0]>=R.BESTEHEN_JE_KLASSE&&klassen.fehler[0]>=R.BESTEHEN_JE_KLASSE,
  ms:ms.length?Math.round(ms.reduce((s,x)=>s+x,0)/ms.length):null,einzeln}}
// Ergebnis ins Modell übernehmen (ohne Einzelheiten); die offene Prüfung dieser Kompetenz ist damit abgeschlossen.
export function mitPruefung(modell,{komp,t,klassen,richtig,n,bestanden,ms}){const m=ladeModell(modell),{[komp]:_,...offen}=m.offen??{};
 return{...m,pruef:[...m.pruef,{komp,t,klassen,richtig,n,bestanden,ms}],offen}}

// ---------- Status einer Schwäche (Tabelle in Abschnitt 5)
// Übergang aus dem bisherigen Status und den Belegen: `behoben` bleibt, bis die Rückfallbedingung gilt; aus `rueckfall` führt
// nur eine neue Kur. `uebung_sitzt` und `hinweis` wechseln allein nach den Belegen. Prüfungen wie stand(): daten.pruefungen ?? modell.pruef.
export function status(modell,komp,daten={},{jetzt=Date.now()}={}){const m=ladeModell(modell),kur=m.kuren[komp];
 if(!kur?.basis?.zuege||!Number.isFinite(kur.start)||!kur.sp){const genug=stand(neuesModell(),daten,{jetzt}).komp[komp]?.genug;return{komp,status:genug?'beobachtet':'offen',vorher:null}}
 const vorher=kur.status,b=kur.basis,seit=zaehlung(daten.partien,daten.fehler,komp,kur.sp,{von:kur.start}),v=vergleich(b,seit);
 const ok=(daten.pruefungen??m.pruef).filter(p=>p.komp==komp&&p.bestanden&&p.t>=kur.start).sort((x,y)=>x.t-y.t),sitzt=ok.length>=2&&ok.at(-1).t-ok[0].t>=R.SITZT_TAGE*TAG;
 const o={komp,vorher,basis:b,seit,vergleich:v,sitzt,bestanden:ok.length,fehlen:null};
 if(vorher=='rueckfall')return{...o,status:'rueckfall'};
 if(vorher=='behoben'){const l=zaehlung(daten.partien,daten.fehler,komp,kur.sp,{von:kur.start,letzte:R.RUECKFALL_PARTIEN});
  return{...o,letzte:l,status:l.partien>=R.RUECKFALL_PARTIEN&&l.fehler*b.zuege>=b.fehler*l.zuege?'rueckfall':'behoben'}}
 if(!sitzt)return{...o,status:'training'};
 if(v.belegt&&v.richtung=='weniger'&&seit.partien>=R.BEHOBEN_PARTIEN)return{...o,status:'behoben'};
 if(v.richtung=='weniger')return{...o,status:'hinweis',fehlen:fehlen(b,seit)};
 return{...o,status:'uebung_sitzt'}}

// Wie viele Partien noch fehlen, bis der Rückgang belegt wäre, wenn es so weitergeht wie seit Kurbeginn (je Partie gleich viele
// Fehler und Züge). null, wenn das innerhalb von R.FEHLEN_MAX Partien nicht reicht.
export function fehlen(basis,seit){if(!seit?.partien)return null;const f=seit.fehler/seit.partien,z=seit.zuege/seit.partien;
 for(let n=0;n<=R.FEHLEN_MAX;n++){const P=seit.partien+n;if(P<R.BEHOBEN_PARTIEN)continue;if(vergleich(basis,{fehler:Math.round(f*P),zuege:z*P}).belegt)return n}
 return null}

// Alle Kuren neu einstufen. Ergebnis {modell, wechsel:[{komp, von, nach}]}.
export function aktualisiere(modell,daten={},{jetzt=Date.now()}={}){const m=ladeModell(modell),kuren={...m.kuren},wechsel=[];
 for(const komp of Object.keys(kuren)){const s=status(m,komp,daten,{jetzt});if(s.vorher!=null&&s.status!=s.vorher){kuren[komp]={...kuren[komp],status:s.status};wechsel.push({komp,von:s.vorher,nach:s.status})}}
 return{modell:{...m,kuren},wechsel}}

// ---------- Empfehlung für den Planer (KM.5)
// Planschritte im Format von `schritte` in plane() (lernen.js): {id, t, d, x:[aktion, schlüssel], sek} und dazu komp, form, status.
// Kein `art`/`typ`: plane() setzt typ 'plan', und der zählt im Übungskanal nie als Antwort (KARTE_OHNE).
// kur() liest den gespeicherten Status: Wer die Empfehlung holt, stuft vorher mit aktualisiere() neu ein.
export const EMPF={
 ANTEIL:.5,      // höchstens die Hälfte der Einheit für die Kur: fällige Wiederholungen und der Musterblitz (ab 10 Minuten) brauchen den Rest
 MIN_SEK:60,     // kürzer lohnt kein Schritt: Einstieg in die Stellung und eine Aufgabe dauern etwa eine Minute
 MIN_E:180,      // Ernstfall: eine Stellung gegen den Coach ausspielen braucht mindestens drei Minuten
 REGEL_SEK:30    // die Regel lesen und einmal laut sagen
};
// Form → Aktion in app.js (tue). `kontrast` gibt es dort noch nicht (kontrast.json fehlt), `regel` auch nicht: Einhängepunkte für TE.
export const AKTION={A:'fehler',B:'antwort',C:'urteil',D:'kontrast',E:'coach'};
const minSek=f=>f.id=='E'?EMPF.MIN_E:EMPF.MIN_SEK,nr=f=>FORMEN.findIndex(x=>x.id==f.id);

// Zeit einer Kompetenz auf ihre Formen verteilen: nach Anteil; liegt eine Form unter ihrer Mindestzeit, fällt die mit dem kleinsten
// Anteil davon heraus (bei Gleichstand die spätere) und der Rest wird neu verteilt. Ergebnis nach Anteil absteigend, ganze Sekunden.
function verteile(formen,sek){let l=[...formen];
 for(;;){const s=l.reduce((a,f)=>a+f.anteil,0),zu=l.filter(f=>sek*f.anteil/s<minSek(f));if(!zu.length)return l.map(f=>({f,sek:Math.floor(sek*f.anteil/s)})).sort((a,b)=>b.f.anteil-a.f.anteil||nr(a.f)-nr(b.f));
  const raus=zu.reduce((a,f)=>f.anteil<a.anteil||f.anteil==a.anteil&&nr(f)>nr(a)?f:a);l=l.filter(f=>f!==raus);if(!l.length)return[]}}

// Planschritte für eine Einheit von `minuten`. Kompetenzen aus rang().fokus (laufende Kuren zuerst, höchstens zwei), die Kurzeit
// zu gleichen Teilen; bei `wechsel` zuerst die Regel als eigener Schritt. Ohne Fokus oder bei zu wenig Zeit: [].
export function empfehlung(modell,minuten,{daten={},jetzt=Date.now()}={}){const m=ladeModell(modell),fokus=rang(stand(m,daten,{jetzt}),m).fokus;
 const kurSek=Math.floor((minuten||0)*60*EMPF.ANTEIL);if(!fokus.length||kurSek<EMPF.MIN_SEK)return[];
 const je=Math.floor(kurSek/fokus.length),o=[];
 for(const komp of fokus){const k=kur(m,komp),name=KOMPETENZEN.find(x=>x.id==komp).kurz;let rest=je;
  if(k.regel&&rest>=EMPF.REGEL_SEK){o.push({id:`k|${komp}|regel`,t:'Regel für die nächsten Partien',d:k.regel.text,x:['regel',k.regel.id],sek:EMPF.REGEL_SEK,komp,form:'regel',status:k.status});rest-=EMPF.REGEL_SEK}
  for(const {f,sek} of verteile(k.formen,rest))o.push({id:`k|${komp}|${f.id}`,t:`${name}: ${f.name}`,d:f.inhalt,x:[AKTION[f.id],komp],sek,komp,form:f.id,status:k.status})}
 return o}
