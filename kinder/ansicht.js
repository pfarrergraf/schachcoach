// Kinderansicht (KZ.2): Startseite für Zugänge mit Altersgruppe. Ein großer nächster Schritt, darunter Weg, Spielen, Aufgaben, Für Eltern;
// Nochmal hören und Tempo sind immer da. Keine Punkte, keine Serie, kein Vergleich. Reine Teile (Texte, nächster Schritt, Weg, HTML) laufen
// ohne DOM; einrichten() hängt die Seite in app.js ein (PAGES.home). Stufen und Lektionen kommen aus kinder/stufen.js (KL); solange es
// fehlt, gelten die Probedaten PROBE in derselben Form (Schnittstelle in TASKS.md und docs/kinder.md).
import * as Zu from '../zugang.js';
import {naechstesTempo} from '../zeigen.js';

// Text je Altersgruppe: {k8, k5?, k11?, k14?}; fehlt die Gruppe, gilt k8. Ein String gilt für alle.
export const tx=(t,g)=>t==null?'':typeof t=='string'?t:(t[g]??t.k8??'');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

// ---------- Probedaten in der Form von kinder/stufen.js (KL): Kennungen der Stufen sind Zahlen. Die echten Stufen gelten, sobald es
// sie gibt; hat eine Stufe dort noch keine Lektionen, stehen ihre Themen als Probelektionen da (sonst wäre der Weg „geschafft“).
const T=(k8,k5)=>k5?{k8,k5}:{k8};
const PROBE_STUFEN=[
 {id:0,titel:T('So ziehen die Figuren','Die Figuren'),themen:['turm','laeufer','dame','koenig','springer','bauer','schlagen']},
 {id:1,titel:T('Schach, Matt und Sonderregeln'),themen:['schach','abwehr','matt','patt','rochade','umwandlung','enpassant']},
 {id:2,titel:T('Nichts verschenken'),themen:['wert','gedeckt','ungedeckt','tausch','drohung']},
 {id:3,titel:T('Matt setzen'),themen:['matt1','mattdame','mattturm','grundreihe','schaefermatt']},
 {id:4,titel:T('Erste Taktik'),themen:['gabel','fesselung','spiess','abzug']},
 {id:5,titel:T('Die Eröffnung'),themen:['mitte','entwicklung','italienisch','schwarz_e4','schwarz_d4','fallen']},
 {id:6,titel:T('Dein erstes Turnier'),themen:['uhr','beruehrt','notation','remis','ruhe']}];
const PROBE_TITEL={turm:'Der Turm',laeufer:'Der Läufer',dame:'Die Dame',koenig:'Der König',springer:'Der Springer',bauer:'Der Bauer',schlagen:'Schlagen',schach:'Schach!',abwehr:'Schach abwehren',
 matt:'Matt',patt:'Patt',rochade:'Die Rochade',umwandlung:'Die Umwandlung',enpassant:'En passant',wert:'Was ist eine Figur wert?',gedeckt:'Gedeckt',ungedeckt:'Ungedeckt',tausch:'Tauschen',drohung:'Was will er?',
 matt1:'Matt in einem Zug',mattdame:'Matt mit der Dame',mattturm:'Matt mit zwei Türmen',grundreihe:'Die Grundreihe',schaefermatt:'Das Schäfermatt',gabel:'Die Gabel',fesselung:'Die Fesselung',spiess:'Der Spieß',abzug:'Der Abzug',
 mitte:'Die Mitte',entwicklung:'Figuren raus',italienisch:'Italienisch',schwarz_e4:'Mit Schwarz gegen e4',schwarz_d4:'Mit Schwarz gegen d4',fallen:'Fallen',
 uhr:'Die Uhr',beruehrt:'Berührt, geführt',notation:'Züge aufschreiben',remis:'Remis',ruhe:'Ruhig bleiben'};
// probe:true: die Lektion (kinder/lauf.js) zeigt dann nur einen ruhigen Satz und hakt nichts ab
const probeLektionen=(ST,stufe)=>(ST.find(s=>s.id===stufe)?.themen||[]).map(th=>({id:stufe+'-'+th,stufe,thema:th,probe:true,titel:T(PROBE_TITEL[th]||th),ziel:T(PROBE_TITEL[th]||th),
  schritte:[{art:'zeig',fen:'8/8/8/8/8/8/8/8 w - - 0 1',seite:'w',text:T('Schau mal.')}]}));
export const PROBE={STUFEN:PROBE_STUFEN,lektionen:(stufe,gruppe)=>probeLektionen(PROBE_STUFEN,stufe)};
// Echte Stufen von KL, je Stufe ohne Lektionen die Probelektionen; fehlt das Modul, die Probedaten. Ein fehlendes Modul ist kein Fehler.
export const mitProbe=m=>({STUFEN:m.STUFEN,lektionen:(stufe,gruppe)=>{const l=m.lektionen(stufe,gruppe);return l?.length?l:probeLektionen(m.STUFEN,stufe)}});
// Lektionen von KL: kinder/stufen/<n>.json je Stufe (m.DATEIEN), die Stufe des Kindes zuerst angefragt, alle geladen, bevor es weitergeht
// (sonst stünde nach der Prüfung eine Probestufe da). lies(n) → Promise<Daten>; eine Datei, die nicht lädt, lässt nur ihre Stufe bei den
// Probelektionen. Stufe 6 „Dein erstes Turnier“ hat keine Datei: ihre Lektionen sind REGELN aus kinder/turnier.js (KZ.11 a). PROBE bleibt
// für Stufen ohne Lektionen und solange das Modul fehlt.
export const REGEL_STUFE=6;
export async function ladeStufen(m,lies,erst=null){const ids=Object.keys(m.DATEIEN||{}).map(Number).sort((a,b)=>(b===erst)-(a===erst)||a-b);
 await Promise.allSettled(ids.map(async n=>{try{m.laden(n,await lies(n))}catch(e){console.warn('Kinder: Stufe',n,'lädt nicht',e?.message||e)}}));
 if(!m.DATEIEN?.[REGEL_STUFE])try{const T=await import('./turnier.js');if(T.REGELN?.length)m.laden(REGEL_STUFE,{l:T.REGELN})}catch(e){console.warn('Kinder: Turnierwissen lädt nicht',e?.message||e)}
 return mitProbe(m)}
const holen=p=>fetch(new URL('../'+p,import.meta.url)).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
let ST=null;export const stufen=()=>ST??=import('./stufen.js').then(m=>m?.STUFEN&&m.lektionen?ladeStufen(m,n=>holen(m.DATEIEN[n]),lesen().stufe):PROBE,()=>PROBE);

// ---------- Stand des Kindes (eigener Schlüssel je Zugang). Die Abläufe (kinder/lauf.js, KZ.3 ff.) schreiben ihn.
// {v:1, einstieg:null|'ja'|'bisschen'|'nein', pruefung:null|{z, ergebnis?}, stufe:<Stufen-id (Zahl)>|null, fertig:{<lektion-id>:'JJJJ-MM-TT'}}
export const STAND='sc-kinder';
const LEER=()=>({v:1,einstieg:null,pruefung:null,stufe:null,fertig:{}});
export function lesen(st=globalThis.localStorage){try{const o=JSON.parse(st?.getItem(Zu.sk(STAND)));if(o?.v===1)return{...LEER(),...o,fertig:o.fertig&&typeof o.fertig=='object'?o.fertig:{}}}catch{}return LEER()}

// Weg: jede Stufe ist fertig, jetzt dran oder kommt später. Keine Zahlen.
export function weg(stand,S,gruppe){const jetzt=aktStufe(stand,S,gruppe);let vorbei=true;
 return S.STUFEN.map(s=>{const l=S.lektionen(s.id,gruppe),fertig=l.length>0&&l.every(x=>stand.fertig[x.id]);if(s.id===jetzt)vorbei=false;
  return{id:s.id,titel:tx(s.titel,gruppe),zustand:s.id===jetzt?'jetzt':fertig||vorbei?'fertig':'spaeter'}})}
// Aktuelle Stufe: die gespeicherte (aus Prüfung oder Weg), ab da die erste mit offener Lektion
function aktStufe(stand,S,gruppe){const ids=S.STUFEN.map(s=>s.id);let i=Math.max(0,ids.indexOf(stand.stufe));
 for(;i<ids.length;i++)if(S.lektionen(ids[i],gruppe).some(x=>!stand.fertig[x.id]))return ids[i];return null}

// Turnierwissen vor einem Turnier (KZ.11 a): ab REGEL_TAGE vor dem eingetragenen Tag je eine offene Lektion der Stufe 6 zwischen den
// anderen, gleich, wie weit der Weg ist (die Stufe des Kindes bleibt). Abwechselnd: seit Beginn dieses Fensters so viele Lektionen
// Turnierwissen wie andere oder weniger, dann Turnierwissen. Reichen die Tage nicht mehr für alle offenen, nur noch Turnierwissen.
// Ohne Termin, am Turniertag und danach: der Weg wie immer. → Lektion der Stufe 6 oder null; heute 'JJJJ-MM-TT'.
export const REGEL_TAGE=28;
export function regelDran(stand,S,gruppe,heute){const d=stand.turnier?.datum;if(!d||!heute)return null;const rest=tageBis(heute,d);
 const R=S.lektionen(REGEL_STUFE,gruppe).filter(x=>!x.probe),offen=R.filter(x=>!stand.fertig[x.id]);
 if(!offen.length||rest<1||rest>REGEL_TAGE&&offen.length<rest)return null;
 const ab=plusTage(d,-Math.max(REGEL_TAGE,offen.length)),seit=Object.entries(stand.fertig).filter(([,t])=>typeof t=='string'&&t>=ab).map(([id])=>id),
  regel=new Set(R.map(x=>x.id)),r=seit.filter(id=>regel.has(id)).length,andere=seit.length-r;
 return offen.length>=rest||r<=andere||!S.STUFEN.some(s=>s.id!==REGEL_STUFE&&S.lektionen(s.id,gruppe).some(x=>!stand.fertig[x.id]))?offen[0]:null}

// Der eine große nächste Schritt. art: einstieg | pruefung | lektion | spielen. heute ('JJJJ-MM-TT', sonst der heutige Tag) zählt nur für
// das Turnierwissen; alle, die denselben Schritt meinen (Startseite, Knopf, Lektion, Elternseite), geben denselben Tag mit.
// tag (KZ.11 c): Trainingsplan für heute {bausteine, raetsel (Rätselthemen, die schon gelernt sind)} oder null. Dann folgt der Schritt dem
// Plan (planSchritt) statt dem Weg und dem Turnierwissen nach regelDran; ohne tag bleibt alles wie oben.
export function naechster(stand,S,gruppe,heute=tagVon(Date.now()),tag=null){
 if(!stand.einstieg)return{art:'einstieg',klein:'Los geht’s',titel:tx(T('Wir fangen an','Los geht’s'),gruppe),satz:tx(T('Tipp auf den großen Knopf, dann fangen wir an.'),gruppe)};
 if(stand.pruefung&&!stand.pruefung.ergebnis)return{art:'pruefung',klein:'Weiter mit',titel:tx(T('Was kannst du schon?'),gruppe),satz:tx(T('Du warst mitten in den ersten Aufgaben. Tipp auf den großen Knopf, dann machen wir dort weiter.'),gruppe)};
 if(tag)return planSchritt(stand,S,gruppe,heute,tag);
 const R=regelDran(stand,S,gruppe,heute);if(R)return lektionSchritt(S,REGEL_STUFE,R,gruppe);
 const sid=aktStufe(stand,S,gruppe);
 if(sid==null)return{art:'spielen',klein:'Weiter mit',titel:tx(T('Eine Partie spielen'),gruppe),satz:tx(T('Du hast den ganzen Weg geschafft. Spiel eine Partie und zeig, was du kannst.'),gruppe)};
 return lektionSchritt(S,sid,S.lektionen(sid,gruppe).find(x=>!stand.fertig[x.id]),gruppe)}
function lektionSchritt(S,sid,l,gruppe){const s=S.STUFEN.find(x=>x.id===sid),st=tx(s.titel,gruppe),lt=tx(l.titel,gruppe);
 return{art:'lektion',klein:'Weiter mit',titel:st,unter:lt!==st?lt:'',id:l.id,stufe:sid,satz:`Weiter mit: ${punkt(st)}${lt!==st?` Heute: ${punkt(lt)}`:''} Tipp auf den großen Knopf.`}}
// Tagesplan (KZ.11 c): die Bausteine von heute der Reihe nach; erledigt ist, was im Stand unter erledigt für heute steht (erledigtDazu, je
// Ablauf beim regulären Ende: lektion, regeln, aufgaben, partie). Rätsel zählen auch für Wiederholen und Leichtes. Wiederholen steht nur vor
// einer Partie oder am Ende für sich (Lektion und Rätsel fangen ohnehin mit den fälligen Karten an); gibt es noch kein Rätselthema, fallen
// Rätsel, Wiederholen und Leichtes weg. Danach, und an einem freien Tag, eine Partie nur nach Lust. Feste Sätze: HEUTE.
export const HEUTE={aufgaben:'Heute löst du Rätsel. Tipp auf den großen Knopf.',wiederholung:'Heute schauen wir uns noch einmal an, was du schon kannst. Tipp auf den großen Knopf.',
 leicht:'Heute machen wir nur etwas Leichtes. Tipp auf den großen Knopf.',partie:'Heute spielst du eine Partie. Tipp auf den großen Knopf.',
 fertig:'Für heute bist du fertig. Wenn du magst, spiel noch eine Partie.',frei:'Heute ist ein freier Tag. Wenn du magst, spiel eine Partie.'};
const HTITEL={aufgaben:'Rätsel',wiederholung:'Wiederholen',leicht:'Etwas Leichtes',partie:'Eine Partie spielen'},RTYP=['aufgaben','wiederholung','leicht'];
export const erledigtDazu=(stand,typ,tag)=>({...stand,erledigt:{tag,l:[...(stand.erledigt?.tag===tag?stand.erledigt.l||[]:[]),typ]}});
// Stand vom Morgen für plan(): ohne die heute fertig gewordenen Lektionen, sonst änderte jede erledigte Lektion den Plan von heute (die letzte
// offene machte aus der Lektion Rätsel, die erste Uhr-Lektion aus der Lektion eine Partie). Startseite und Elternseite rechnen damit.
export const vorHeute=(st,heute)=>({...st,fertig:Object.fromEntries(Object.entries(st.fertig||{}).filter(([,t])=>typeof t!='string'||t<heute))});
export const tagAus=(plan,heute,raetsel=[])=>{const t=Array.isArray(plan)?plan.find(p=>p?.tag===heute):null;return t?{bausteine:t.bausteine||[],raetsel}:null};
function planSchritt(stand,S,gruppe,heute,tag){const B=tag.bausteine,l=[...(stand.erledigt?.tag===heute?stand.erledigt.l||[]:[])],rt=tag.raetsel?.length>0;
 const weg=t=>{const i=l.findIndex(e=>e===t||RTYP.includes(t)&&e==='aufgaben');if(i<0)return false;l.splice(i,1);return true};
 for(let i=0;i<B.length;i++){const t=B[i].typ;
  if(RTYP.includes(t)&&!rt||t==='wiederholung'&&B[i+1]&&B[i+1].typ!=='partie'||weg(t))continue;
  if(t==='lektion'){const sid=aktStufe(stand,S,gruppe);if(sid!=null)return{...lektionSchritt(S,sid,S.lektionen(sid,gruppe).find(x=>!stand.fertig[x.id]),gruppe),heute:t}}
  else if(t==='regeln'){const R=S.lektionen(REGEL_STUFE,gruppe).filter(x=>!x.probe&&!stand.fertig[x.id]),L=R.find(x=>x.thema===B[i].thema)||R[0];if(L)return{...lektionSchritt(S,REGEL_STUFE,L,gruppe),heute:t}}
  else if(HEUTE[t])return{art:t==='partie'?'spielen':'aufgaben',heute:t,klein:'Heute',titel:HTITEL[t],unter:t==='aufgaben'&&B[i].thema?themaName(B[i].thema):'',
   thema:t==='wiederholung'?null:B[i].thema??null,leicht:t==='leicht',satz:HEUTE[t]}}
 const frei=!B.length;return{art:'spielen',heute:frei?'frei':'fertig',klein:frei?'Heute ist frei':'Für heute fertig',titel:'Eine Partie spielen',unter:'Nur wenn du magst',satz:frei?HEUTE.frei:HEUTE.fertig}}
// Satzende nur, wenn der Titel keins hat („Was ist eine Figur wert?“)
const punkt=t=>/[.!?…]$/.test(t)?t:t+'.';

// ---------- Eigene Zeichen (24×24, currentColor)
const I={weg:'<path d="M5 20c0-5 14-5 14-10S9 5 9 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="5" cy="20" r="2.2"/><circle cx="9" cy="3.5" r="2.2"/>',
 spielen:'<path d="M9 21h8v-2.5H9zM10 18h6l-.8-6.5H16V9h-1.6c.9-.7 1.4-1.7 1.4-2.8a3.6 3.6 0 0 0-7.2 0c0 1.1.5 2.1 1.4 2.8H8.4v2.5h2.4z"/>',
 aufgaben:'<path d="M12 2.5a6.5 6.5 0 0 0-3.9 11.7c.6.5.9 1.1.9 1.8v.5h6V16c0-.7.3-1.3.9-1.8A6.5 6.5 0 0 0 12 2.5zM9 18.5h6V20a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z"/>',
 eltern:'<circle cx="8" cy="6.5" r="3"/><circle cx="16.5" cy="9" r="2.4"/><path d="M2.5 20.5c0-4 2.5-6.5 5.5-6.5s5.5 2.5 5.5 6.5zM12.8 20.5c.1-2.2-.5-4.2-1.7-5.6.9-.6 2-.9 3.1-.9h.6c2.9 0 4.7 2.4 4.7 6.5z"/>',
 nochmal:'<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 tempo:'<path d="M12 4a9 9 0 0 0-9 9 9 9 0 0 0 1.6 5.1h14.8A9 9 0 0 0 21 13a9 9 0 0 0-9-9zm0 2.2a6.8 6.8 0 0 1 6.8 6.8c0 1.1-.3 2.2-.7 3.1H5.9a6.8 6.8 0 0 1-.7-3.1A6.8 6.8 0 0 1 12 6.2z"/><path d="M12 14.4 16.6 9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 zurueck:'<path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
 fertig:'<path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'};
const ic=(n,px=32)=>`<svg viewBox="0 0 24 24" width="${px}" height="${px}" fill="currentColor" aria-hidden="true">${I[n]}</svg>`;
export const TEMPO_NAME={1:'normal',1.5:'schneller',2:'ganz schnell'};
const tempoName=r=>TEMPO_NAME[r]||'normal';
export const KACHELN=[['weg','Weg','Wo du gerade bist'],['spielen','Spielen','Eine Partie'],['aufgaben','Rätsel','Fünf am Stück'],['eltern','Für Eltern','Mit einer Frage']];
// Immer da: Nochmal hören und Tempo (auch später auf dem Brett, siehe leisteHtml)
export const leisteHtml=rate=>`<div class="kz-leiste" role="group" aria-label="Stimme"><button data-kz="nochmal">${ic('nochmal',26)}Nochmal hören</button><button data-kz="tempo" aria-label="Tempo: ${tempoName(rate)}">${ic('tempo',26)}<span>Tempo: ${tempoName(rate)}</span></button></div>`;

// Startseite. Die Klasse lt braucht tab() in app.js (Fokus auf die Überschrift).
export function startHtml({zugang,schritt,rate=1}){
 return`<div class="pg kd"><h2 class="lt kz-hallo"><span class="zg-z">${Zu.zeichenSvg(zugang.zeichen,36)}</span>Hallo, ${esc(zugang.name)}</h2>
 <p class="kz-satz" id="kz-satz">${esc(schritt.satz)}</p>
 <button class="kz-los" data-kz="los"><small>${esc(schritt.klein)}</small><b>${esc(schritt.titel)}</b>${schritt.unter?`<span>${esc(schritt.unter)}</span>`:''}</button>
 <div class="kz-kacheln">${KACHELN.map(([k,t,u])=>`<button class="kz-kachel" data-kz="${k}">${ic(k,40)}<b>${t}</b><small>${u}</small></button>`).join('')}</div>
 ${leisteHtml(rate)}</div>`}
// Weg: die Stufen als ruhiger Pfad, ohne Zahlen
export function wegHtml({weg:w,rate=1}){const satz=w.some(s=>s.zustand==='jetzt')?'Das ist dein Weg. Der blaue Stein zeigt, wo du gerade bist.':'Das ist dein Weg. Du hast ihn ganz geschafft.';
 return`<div class="pg kd"><button class="kz-zurueck" data-kz="heim">${ic('zurueck',24)}Zurück</button><h2 class="lt" tabindex="-1">Dein Weg</h2><p class="kz-satz" id="kz-satz">${satz}</p>
 <ol class="kz-weg">${w.map(s=>`<li class="kz-${s.zustand}"${s.zustand==='jetzt'?' aria-current="step"':''}><i>${s.zustand==='fertig'?ic('fertig',22):''}</i><b>${esc(s.titel)}</b>${s.zustand==='jetzt'?'<small>Hier bist du</small>':''}</li>`).join('')}</ol>
 ${leisteHtml(rate)}</div>`}
// Abläufe in kinder/lauf.js (je Art eine Funktion; die Kachel aufgaben startet die Rätsel)
export const LAEUFE=['einstieg','pruefung','lektion','spielen','aufgaben'];
// Was noch nicht da ist, zeigt einen ruhigen Satz statt eines Fehlers (aufgaben: Rätsel, solange kein Rätselthema gelernt ist)
export const BALD={los:'Das kommt sehr bald. Dann fangen wir hier zusammen an.',pruefung:'Das kommt sehr bald. Dann machen wir hier weiter.',lektion:'Das kommt sehr bald. Dann lernst du hier Schritt für Schritt.',
 aufgaben:'Bald gibt es hier kleine Rätsel für dich.'};
export const baldHtml=({titel,satz,rate=1})=>`<div class="pg kd"><button class="kz-zurueck" data-kz="heim">${ic('zurueck',24)}Zurück</button><h2 class="lt" tabindex="-1">${esc(titel)}</h2><p class="kz-satz" id="kz-satz">${esc(satz)}</p>${leisteHtml(rate)}</div>`;

// ---------- Für Eltern (KZ.6): hinter der kleinen Hürde. Was sitzt, was als Nächstes kommt, Hilfe am echten Brett, Turnier mit Trainingsplan,
// Übungszeit je Tag, Sichern, Schalter Warnung. Keine Zahl ohne Erklärung. Die Seite ist für Erwachsene und wird nicht gesprochen.
export const schreibenStand=(o,st=globalThis.localStorage)=>st?.setItem(Zu.sk(STAND),JSON.stringify(o));
const z2=n=>String(n).padStart(2,'0');
export const tagVon=t=>{const d=new Date(t);return`${d.getFullYear()}-${z2(d.getMonth()+1)}-${z2(d.getDate())}`};
const alsDatum=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const plusTage=(s,n)=>{const d=alsDatum(s);d.setDate(d.getDate()+n);return tagVon(d)};
const tageBis=(von,bis)=>Math.round((alsDatum(bis)-alsDatum(von))/864e5);
const WT=['So','Mo','Di','Mi','Do','Fr','Sa'],wt=s=>WT[alsDatum(s).getDay()],kurz=s=>{const d=alsDatum(s);return`${d.getDate()}.${d.getMonth()+1}.`};
// Zeitkonto im Stand: zeit:{'JJJJ-MM-TT':sek}. Gezählt wird ein Ablauf vom Start bis zur Rückkehr zum Start, höchstens 30 Minuten
// (ein liegen gelassenes Gerät zählt nicht stundenlang), unter fünf Sekunden gar nicht; behalten werden 60 Tage.
export const ZEIT_MAX=30*60;
export function zeitDazu(stand,t0,t1){const sek=Math.round(Math.min(Math.max(0,t1-t0)/1e3,ZEIT_MAX));if(sek<5)return stand;
 const z={...(stand.zeit||{})},tag=tagVon(t0);z[tag]=(z[tag]||0)+sek;return{...stand,zeit:Object.fromEntries(Object.keys(z).sort().slice(-60).map(k=>[k,z[k]]))}}
export const minutenJeTag=(stand,heute,n=7)=>Array.from({length:n},(_,i)=>{const tag=plusTage(heute,i-n+1);const sek=stand.zeit?.[tag]||0;return{tag,wt:wt(tag),sek,min:Math.round(sek/60)}});
// Trainingsplan: kinder/turnier.js plan() (KG.5); bis es ihn gibt, der Probeplan in derselben Form [{tag, bausteine:[{typ, thema, minuten}]}].
// Probeplan: jeder siebte Tag frei, Partien mit Uhr ab vier Wochen vorher, die letzte Woche kürzer, am Tag davor nur Leichtes.
export const TURNIER_MIN=14,TURNIER_MAX=92,MINUTEN=[10,15,20];
export function probePlan({heute,turnier,minuten=15}){const n=tageBis(heute,turnier),m=MINUTEN.includes(minuten)?minuten:15,plan=[];let ueb=0;
 for(let i=0;i<n;i++){const tag=plusTage(heute,i),rest=n-i;
  if(rest===1){plan.push({tag,bausteine:[{typ:'leicht',thema:'ruhe',minuten:Math.min(10,m)}]});continue}
  if(i%7===6){plan.push({tag,bausteine:[]});continue}ueb++;
  if(rest<=7){plan.push({tag,bausteine:[{typ:'wiederholung',thema:null,minuten:5},{typ:ueb%2?'partie':'aufgaben',thema:null,minuten:m-5-(m>10?5:0)}]});continue}
  plan.push({tag,bausteine:rest<=28&&ueb%3===0?[{typ:'wiederholung',thema:null,minuten:5},{typ:'partie',thema:'uhr',minuten:m-5}]:[{typ:'lektion',thema:null,minuten:m-5},{typ:'wiederholung',thema:null,minuten:5}]})}
 return plan}
let TP=null;export const turnierPlan=()=>TP??=import('./turnier.js').then(m=>typeof m.plan=='function'?m.plan:probePlan,()=>probePlan);
export const TYP={lektion:'Neues lernen',wiederholung:'Wiederholen',partie:'Partie mit Uhr',aufgaben:'Rätsel',leicht:'Etwas Leichtes',regeln:'Turnierwissen'};
export const themaName=t=>PROBE_TITEL[t]||t;
// Hilfe am echten Brett je Stufe (eigene Texte), dazu zwei Sätze, die immer gelten
export const HILFE={0:['Stellen Sie eine Figur allein auf das Brett. Ihr Kind zeigt alle Felder, die sie erreicht.','Spielen Sie nur mit Bauern: Wer zuerst die andere Seite erreicht, gewinnt.'],
 1:['Stellen Sie einen König ins Schach. Ihr Kind findet die drei Auswege: wegziehen, dazwischenstellen, schlagen.','Fragen Sie in der Partie ab und zu: Darfst du noch rochieren?'],
 2:['Fragen Sie vor einem Zug Ihres Kindes: Ist die Figur dort gedeckt?','Lassen Sie es nach Ihrem Zug sagen, was Sie damit vorhaben.'],
 3:['Stellen Sie König und Dame gegen den König auf. Ihr Kind setzt matt, Sie verteidigen sich zäh.','Zeigen Sie das Schäfermatt und lassen Sie Ihr Kind es abwehren.'],
 4:['Suchen Sie gemeinsam Züge, die zwei Figuren zugleich angreifen.','Stellen Sie eine Figur vor ihren König und fragen Sie: Darf sie ziehen?'],
 5:['Spielen Sie die ersten Züge langsam. Ihr Kind sagt zu jedem Zug, warum.','Zählen Sie nach zehn Zügen gemeinsam, wie viele Figuren schon mitspielen.'],
 6:['Spielen Sie mit Uhr, zehn Minuten für jeden, und schreiben Sie die Züge gemeinsam auf.','Üben Sie das Händeschütteln vor und nach der Partie, auch nach einer Niederlage.']};
export const HILFE_IMMER=['Loben Sie, was Ihr Kind gesehen hat, nicht das Ergebnis.','Nach einem Fehler hilft die Frage: Was ist passiert? Mehr nicht.'];
// Modell der Seite (rein). karten: Lernstand der Wiederholungen (sc-kinder-karten), plan: fertiger Plan oder null, tag: wie bei naechster.
export function elternDaten({stand,S,gruppe,karten=null,heute,plan=null,tag=null}){
 const ST=S.STUFEN.map(s=>{const l=S.lektionen(s.id,gruppe).filter(x=>!x.probe);return{id:s.id,titel:tx(s.titel,gruppe),gesamt:l.length,fertig:l.filter(x=>stand.fertig[x.id]).map(x=>tx(x.titel,gruppe))}}).filter(s=>s.fertig.length);
 const e=stand.pruefung?.ergebnis,n=naechster(stand,S,gruppe,heute,tag),jetzt=S.STUFEN.find(s=>s.id===(n.stufe??stand.stufe))||S.STUFEN[0];
 const t=stand.turnier||null,rest=t?.datum?tageBis(heute,t.datum):null;
 return{sitzt:ST,pruefung:e?.kann?.length?e.kann.map(themaName):null,naechster:n,hilfe:[...(HILFE[n.art==='spielen'&&!n.heute?6:jetzt?.id]||HILFE[0]),...HILFE_IMMER],
  wdh:karten?Object.values(karten.karten||{}).filter(c=>c?.typ==='kind').length:0,minuten:minutenJeTag(stand,heute),
  turnier:{datum:t?.datum||'',minuten:t?.minuten||15,rest,plan:rest!=null&&rest>=1?plan:null,min:plusTage(heute,TURNIER_MIN),max:plusTage(heute,TURNIER_MAX)},
  warnen:stand.partie?.warnen!==false,uhr:stand.partie?.uhr!==false}}
const plural=(n,e,m)=>`${n} ${n===1?e:m}`;
const bausteinText=b=>`${plural(b.minuten,'Minute','Minuten')} ${TYP[b.typ]||b.typ}${b.thema&&b.typ!=='leicht'&&b.typ!=='partie'?` (${themaName(b.thema)})`:''}`;
export function elternHtml(m){const N=m.naechster,T=m.turnier,sum=m.minuten.reduce((a,x)=>a+x.min,0),plan=T.plan||[];
 const uebTage=plan.filter(p=>p.bausteine.length).length,schnitt=uebTage?Math.round(plan.reduce((a,p)=>a+p.bausteine.reduce((b,x)=>b+x.minuten,0),0)/uebTage):0;
 const naechst=N.heute&&N.art!=='lektion'?(N.heute==='fertig'?'Für heute hat Ihr Kind alles aus dem Trainingsplan geschafft.':N.heute==='frei'?'Heute ist im Trainingsplan ein freier Tag.'
   :`Heute steht im Trainingsplan als Nächstes: ${TYP[N.heute]}${N.unter?` (${esc(N.unter)})`:''}.`):N.art==='lektion'?`Als Nächstes kommt die Stufe „${esc(N.titel)}“${N.unter?` mit der Lektion „${esc(N.unter)}“`:''}.`:N.art==='spielen'?'Ihr Kind hat den ganzen Weg geschafft. Jetzt helfen vor allem Partien.'
  :N.art==='pruefung'?'Ihr Kind hat die ersten Aufgaben angefangen. Danach weiß die App, wo es losgeht.':'Ihr Kind hat noch nicht angefangen. Zuerst fragt die App, was es schon kann.';
 const sitzt=m.sitzt.length?m.sitzt.map(s=>`<p class="ke-satz">In der Stufe „${esc(s.titel)}“ sind ${s.fertig.length} von ${plural(s.gesamt,'Lektion','Lektionen')} abgeschlossen: ${s.fertig.map(esc).join(', ')}.</p>`).join('')
  :'<p class="ke-satz">Noch ist keine Lektion abgeschlossen.</p>';
 return`<div class="pg kd ke"><button class="kz-zurueck" data-kz="heim">${ic('zurueck',24)}Zurück</button><h2 class="lt" tabindex="-1">Für Eltern</h2>
 <h3 class="sec">Was schon sitzt</h3>${sitzt}${m.pruefung?`<p class="ke-satz">Die erste Prüfung hat gezeigt, was schon klappt: ${m.pruefung.map(esc).join(', ')}.</p>`:''}
 ${m.wdh?`<p class="ke-satz">${plural(m.wdh,'Aufgabe brauchte','Aufgaben brauchten')} beim ersten Mal Hilfe. Die App fragt sie in den nächsten Tagen noch einmal ab, höchstens zwei vor jeder Lektion.</p>`:''}
 <h3 class="sec">Was als Nächstes kommt</h3><p class="ke-satz">${naechst}</p>
 <h3 class="sec">Am echten Brett helfen</h3><ul class="ke-liste">${m.hilfe.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>
 <h3 class="sec">Übungszeit</h3><p class="ke-satz">So lange hat Ihr Kind an den letzten sieben Tagen in der App geübt, vom Start einer Lektion, Prüfung, Partie oder Rätselrunde bis zur Rückkehr zum Start (höchstens 30 Minuten je Mal). Zusammen ${plural(sum,'Minute','Minuten')}; gut sind 10 bis 20 Minuten an den meisten Tagen.</p>
 <ul class="ke-tage">${m.minuten.map(x=>`<li><b>${x.wt} ${kurz(x.tag)}</b> ${x.min?plural(x.min,'Minute','Minuten'):x.sek?'weniger als eine Minute':'nicht geübt'}</li>`).join('')}</ul>
 <h3 class="sec">Turnier</h3><p class="ke-satz">Steht ein Turnier an, plant die App die Tage bis dahin: zwei Wochen bis drei Monate vorher, ein freier Tag je Woche, die letzte Woche ruhiger, am Tag davor nur Leichtes.</p>
 <label for="ke-datum">Tag des Turniers</label><input id="ke-datum" type="date" min="${T.min}" max="${T.max}" value="${esc(T.datum)}">
 <label for="ke-min">Übungszeit je Tag</label><select id="ke-min">${MINUTEN.map(x=>`<option value="${x}"${x===T.minuten?' selected':''}>${x} Minuten</option>`).join('')}</select>
 <p class="ke-satz" role="status" id="ke-tm">${T.rest==null?'Noch kein Turnier eingetragen.':T.rest<1?'Dieses Turnier ist vorbei. Tragen Sie den nächsten Termin ein.':plan.length?`Bis zum Turnier am ${kurz(T.datum)} sind es ${plural(T.rest,'Tag','Tage')}. Davon sind ${uebTage} Übungstage mit im Mittel ${plural(schnitt,'Minute','Minuten')}. Fällt ein Tag aus, wird nichts nachgeholt; der Plan geht einfach weiter.`:'Für diesen Tag gibt es keinen Plan. Wählen Sie einen Tag in zwei Wochen bis drei Monaten.'}</p>
 ${plan.length?`<h4 class="ke-unter">Die nächsten sieben Tage</h4><ul class="ke-tage">${plan.slice(0,7).map(p=>`<li><b>${wt(p.tag)} ${kurz(p.tag)}</b> ${p.bausteine.length?p.bausteine.map(bausteinText).join(', '):'frei'}</li>`).join('')}</ul>`:''}
 <h3 class="sec">Warnung in der Partie</h3><p class="ke-satz">Ist sie an, warnt die App höchstens dreimal je Partie vor einem groben Fehler und nennt den Grund, nicht den besseren Zug. Ihr Kind darf den Zug dann zurücknehmen.</p>
 <button class="zg-gross ke-schalter" data-ke="warnen" role="switch" aria-checked="${m.warnen}">Warnung: ${m.warnen?'an':'aus'}</button>
 <h3 class="sec">Uhr in der Partie</h3><p class="ke-satz">Ist sie an, kann Ihr Kind vor jeder Partie mit Uhr spielen: zehn Minuten je Seite, ohne Rot und ohne Blinken. Ist die Zeit um, endet die Partie ruhig, und die Stärke des Gegners bleibt gleich. Steht im Trainingsplan eine Partie zur Uhr, ist sie vorgewählt.</p>
 <button class="zg-gross ke-schalter" data-ke="uhr" role="switch" aria-checked="${m.uhr}">Uhr: ${m.uhr?'an':'aus'}</button>
 <h3 class="sec">Sichern und mitnehmen</h3><p class="ke-satz">Der Code enthält den ganzen Stand dieses Zugangs. Auf einem anderen Gerät im selben Zugang unter „Für Eltern“ einfügen; er ersetzt den Stand dort.</p>
 <textarea id="ke-code" rows="3" aria-label="Code"></textarea><div class="zg-reihe"><button class="zg-gross" data-ke="export">Code kopieren</button><button class="zg-gross zg-leise" data-ke="import">Code übernehmen</button></div><p class="ke-satz" role="status" id="ke-cm"></p>
 <h3 class="sec">Zugänge</h3><div class="zg-reihe"><button class="zg-gross zg-leise" data-ke="zugaenge">Zugänge verwalten</button></div></div>`}

// ---------- Rückfall auf die Sprachausgabe des Geräts, nur im Kinderzugang (Antwort kz-q1): Sätze ohne Clip spricht ausschließlich eine
// lokal vorhandene deutsche Stimme, im eingestellten Tempo, Feldnamen getrennt („c 5“). Ohne solche Stimme bleibt nur der sichtbare Text.
// Abschaltbar (Ton-Einstellungen des Kinderzugangs, eigener Schlüssel je Zugang). Der erste Zugang hat keinen Rückfall.
export const GERAET={schluessel:'sc-geraet',titel:'Gerätestimme',text:'Sätze ohne Aufnahme liest die deutsche Stimme dieses Geräts vor. Gibt es keine, bleibt der Text.'};
export const geraetAn=(st=globalThis.localStorage)=>{try{return st?.getItem(Zu.sk(GERAET.schluessel))!=='aus'}catch{return true}};
export const geraetSetzen=(an,st=globalThis.localStorage)=>{try{st?.setItem(Zu.sk(GERAET.schluessel),an?'an':'aus')}catch{}};
// Text für die Sprachausgabe: Züge in Worten, Feldnamen getrennt
const FIG={S:'Springer',L:'Läufer',T:'Turm',D:'Dame',K:'König',N:'Springer',B:'Läufer',R:'Turm',Q:'Dame'};
export const vorlesbar=t=>String(t??'').replace(/\b0-0-0\b/g,'lange Rochade').replace(/\b0-0\b/g,'kurze Rochade')
 .replace(/\b([SLTDKNBRQ])[a-h]?[1-8]?(x?)([a-h][1-8])\b/g,(_,p,x,z)=>FIG[p]+(x?' schlägt ':' nach ')+z).replace(/\b[a-h]x([a-h][1-8])\b/g,'Bauer schlägt $1')
 .replace(/([1-8])\+/g,'$1, Schach').replace(/([1-8])#/g,'$1, Matt').replace(/\b([a-h])([1-8])\b/g,'$1 $2').replace(/\s+/g,' ').trim();
// Nur lokale deutsche Stimmen (Android meldet de_DE); de-DE und die Standardstimme zuerst
export function stimme(l){const d=[...(l||[])].filter(v=>v?.localService===true&&/^de([-_]|$)/i.test(v.lang||''));
 const de=v=>/^de[-_]DE$/i.test(v.lang);return d.find(v=>de(v)&&v.default)||d.find(de)||d[0]||null}
// sy: speechSynthesis, U: SpeechSynthesisUtterance; an(): Schalter; rate(): Tempo, beim Sprechen gelesen. sprich(t) → Promise<boolean>
// (true: gesprochen); akt hält die laufende Äußerung fest (Chrome räumt sie sonst weg, dann kommt kein onend). Sie endet immer: Ende, Fehler, stopp() oder spätestens nach einer Frist, falls der Browser nichts meldet.
export function geraetStimme({sy=globalThis.speechSynthesis,U=globalThis.SpeechSynthesisUtterance,an=()=>true,rate=()=>1,frist=(s,r)=>4000+s.length*180/r}={}){
 if(!sy||typeof U!='function')return null;let offen=null,akt=null;
 const sprich=t=>{const s=vorlesbar(t),v=an()&&s?stimme(sy.getVoices?.()):null;if(!v)return Promise.resolve(false);offen?.(false);
  return new Promise(res=>{const r=Math.max(.5,Math.min(3,+rate()||1));let uhr=0;const fertig=ok=>{if(offen!==fertig)return;offen=null;akt=null;clearTimeout(uhr);res(ok)};offen=fertig;
   const u=new U(s);u.voice=v;u.lang=v.lang;u.rate=r;u.onend=()=>fertig(true);u.onerror=()=>fertig(false);uhr=setTimeout(()=>{fertig(false);try{sy.cancel()}catch{}},frist(s,r));
   akt=u;try{sy.speak(u)}catch{fertig(false)}})};
 const stopp=()=>{offen?.(false);try{sy.cancel()}catch{}};
 return{sprich,stopp}}

// ---------- Im Browser: in app.js eingehängt. ctx: {S, save, vo, V, app?:()=>{B, say, ask, acts, choose, input, pause, alive, start, tab, talk}}.
// app() wird erst im Ablauf gerufen (alive gehört zur laufenden Übung). Die Abläufe (kinder/lauf.js) lädt die Ansicht erst beim Tippen.
// Liefert die Funktion für PAGES.home. Bindet einmal per Delegation an #page; tab() bleibt unberührt.
export function einrichten(ctx){const{S,save,vo,V}=ctx,seite=document.querySelector('#page');let D=null,letzt='';document.body.classList.add('kind');
 // Rückfall (kz-q1): voice.js ruft opt.ersatz für Sätze ohne Clip und opt.ersatzStopp in hush() (Verdrahtung im Beiblatt). Ein Wechsel des
 // Zugangs lädt die Seite neu, der erste Zugang bekommt den Haken also nie.
 const G=geraetStimme({an:()=>geraetAn(),rate:()=>V.opt.rate});if(G){V.opt.ersatz=G.sprich;V.opt.ersatzStopp=G.stopp}
 const sag=t=>{letzt=t;if(S.voice){V.hush();V.talk(t)}};
 const nochmal=()=>{if(!letzt)return;const o=V.opt.on;V.opt.on=true;V.hush();V.talk(letzt);V.opt.on=o};
 // offen: Unterseite, die gerade zu sehen ist; zeichnet tab('home') neu (lernen(), Einstellungen), bleibt sie stehen
 let offen=null,neu=null;const zeig=(html,satz,neu=null)=>{offen=neu;seite.innerHTML=html;document.querySelector('main').scrollTop=0;seite.querySelector('.lt')?.focus?.({preventScroll:true});if(satz)sag(satz)};
 const heim=()=>{offen=null;const h=home();zeig(h,letzt)};
 const neuStart=()=>{if(!offen&&document.querySelector('#page .kz-hallo'))seite.innerHTML=home()};
 stufen().then(x=>{if(D)return;D=x;neuStart()});
 // Trainingsplan (KZ.11 c): plan() aus kinder/turnier.js und die Rätselthemen aus kinder/lauf.js, erst geladen, wenn ein Turnier eingetragen ist
 // (einmal; neu gezeichnet wird danach einmal, die Stufen zeichnen selbst neu, sobald sie da sind)
 let P=null,RT=null,PL=null;const planLaden=()=>PL??=Promise.all([turnierPlan().then(p=>{P=p}),import('./lauf.js').then(L=>{RT=L.raetselThemen},()=>{})]);
 const heuteTag=st=>{const d=st.turnier?.datum,h=tagVon(Date.now());if(!d||tageBis(h,d)<1)return null;if(!PL){planLaden().then(neuStart);return null}if(!P||!RT||!D)return null;
  try{return tagAus(P({heute:h,turnier:d,minuten:st.turnier.minuten,stand:vorHeute(st,h)}),h,RT(st,D,Zu.aktuell().gruppe))}catch{return null}};
 const schritt=()=>{const st=lesen();return naechster(st,D||PROBE,Zu.aktuell().gruppe,tagVon(Date.now()),heuteTag(st))};
 seite.addEventListener('click',async e=>{const b=e.target.closest('.kd [data-kz]');if(!b)return;const k=b.dataset.kz,g=Zu.aktuell().gruppe;
  if(k==='nochmal')return nochmal();
  if(k==='tempo'){S.rate=naechstesTempo(S.rate);save();vo();const t=tempoName(S.rate);b.querySelector('span').textContent='Tempo: '+t;b.setAttribute('aria-label','Tempo: '+t);letzt=letzt||'So schnell spreche ich jetzt.';return nochmal()}
  if(k==='heim')return heim();
  if(k==='eltern')return eltern();
  if(k==='weg'){const f=()=>wegHtml({weg:weg(lesen(),D||PROBE,g),rate:S.rate});return zeig(f(),'Das ist dein Weg.',f)}
  const s=k==='los'?schritt():null,art=s?s.art:k;
  // Ablauf auf der Bühne; danach führt tab('home') zurück, auf die Seite, die der Ablauf mit seite(renderer, satz) setzt, sonst zum Start
  if(ctx.app&&LAEUFE.includes(art)){offen=null;lauf0=Date.now();const L=await import('./lauf.js');return L[art]({app:ctx.app,S:D||await stufen(),gruppe:g,seite:(f,satz)=>{offen=f;neu=satz},rate:()=>S.rate,...s&&{schritt:s,thema:s.thema,leicht:s.leicht}})}
  const satz=BALD[art]||BALD.los,f=()=>baldHtml({titel:KACHELN.find(x=>x[0]===k)?.[1]||'Gleich geht’s los',satz,rate:S.rate});zeig(f(),satz,f)});
 // Übungszeit: ein Ablauf zählt vom Start bis zur Rückkehr zum Start (tab('home') ruft home())
 let lauf0=0;const buchen=()=>{if(!lauf0)return;const t0=lauf0;lauf0=0;try{schreibenStand(zeitDazu(lesen(),t0,Date.now()))}catch{}};
 // Für Eltern: erst die Hürde auf der Seite, dann die Seite selbst; zeichnet tab('home') neu, bleibt sie stehen (ohne neue Hürde)
 const eltern=async()=>{offen=null;seite.innerHTML=`<div class="pg kd ke"><button class="kz-zurueck" data-kz="heim">${ic('zurueck',24)}Zurück</button><h2 class="lt" tabindex="-1">Für Eltern</h2><div class="ke-h"></div></div>`;
  seite.querySelector('.lt')?.focus?.({preventScroll:true});if(S.voice)V.hush();const h=seite.querySelector('.ke-h');if(!await Zu.frageHuerde(h))return heim();if(!seite.contains(h))return;
  await planLaden();let plan=null;const f=()=>elternHtml(elternDaten({stand:lesen(),S:D||PROBE,gruppe:Zu.aktuell().gruppe,karten:karten(),heute:tagVon(Date.now()),plan,tag:heuteTag(lesen())}));
  const neuPlan=()=>{const t=lesen().turnier,heute=tagVon(Date.now()),r=t?.datum?tageBis(heute,t.datum):0;plan=null;if(r>=1)try{plan=P({heute,turnier:t.datum,minuten:t.minuten,stand:vorHeute(lesen(),heute)})}catch{}};
  const malen=()=>{const y=document.querySelector('main').scrollTop;seite.innerHTML=f();document.querySelector('main').scrollTop=y};
  neuPlan();zeig(f(),'',()=>{neuPlan();return f()});
  seite.onchange=e=>{if(e.target.id!=='ke-datum'&&e.target.id!=='ke-min')return;const d=seite.querySelector('#ke-datum')?.value||'',m=+seite.querySelector('#ke-min')?.value||15,s=lesen(),r=d?tageBis(tagVon(Date.now()),d):0;
   if(d&&!(r>=1&&r<=TURNIER_MAX)){const e=seite.querySelector('#ke-tm');if(e)e.textContent='Bitte einen Tag in den nächsten drei Monaten wählen.';seite.querySelector('#ke-datum').value=s.turnier?.datum||'';return}
   schreibenStand({...s,turnier:d?{datum:d,minuten:m}:null});neuPlan();malen()};
  elternKlick=async b=>{const k=b.dataset.ke,cm=t=>{const e=seite.querySelector('#ke-cm');if(e)e.textContent=t};
   if(k==='warnen'||k==='uhr'){const s=lesen(),p=s.partie||{};schreibenStand({...s,partie:{...p,[k]:p[k]===false}});return malen()}
   if(k==='zugaenge')return Zu.verwalten({ohneHuerde:true});
   if(k==='export'){const x=Zu.exportieren(globalThis.localStorage,Zu.AKT),t=seite.querySelector('#ke-code');t.value=x;try{await navigator.clipboard.writeText(x);cm('Kopiert.')}catch{t.select();cm('Bitte den Code markieren und kopieren.')}return}
   if(k==='import'){try{Zu.importieren(globalThis.localStorage,Zu.AKT,seite.querySelector('#ke-code').value);cm('Übernommen. Die App lädt neu.');setTimeout(()=>location.reload(),600)}catch(e){cm(e.message)}}}};
 let elternKlick=null;seite.addEventListener('click',e=>{const b=e.target.closest('.ke [data-ke]');if(b&&elternKlick)elternKlick(b)});
 // Wiederholungskarten (kinder/lauf.js, KARTEN), nur gezählt
 const karten=()=>{try{return JSON.parse(localStorage.getItem(Zu.sk('sc-kinder-karten')))}catch{return null}};
 function home(){buchen();if(offen){if(neu){sag(neu);neu=null}return offen()}const s=schritt();letzt=s.satz;return startHtml({zugang:Zu.aktuell(),schritt:s,rate:S.rate})}
 return home}
