// Sammelt alle festen Coach-Texte -> texte.json {paket:{hash:gesprochener Text}}.  node tools/stimme.mjs <ausgabe.json> [roh.json = Hash -> Originaltext, für tools/tts/serie.py]
import fs from 'fs';import {PATH as LESSONS} from '../lessons.js';import {THEME,speak,de} from '../explain.js';import {hash,norm,sentences,segments,KURZ_UMSTELLUNG} from '../voice.js';
import * as KI from '../kinder/lauf.js';import * as KA from '../kinder/ansicht.js';import * as KP from '../kinder/pruefung.js';import * as KS from '../kinder/stufen.js';
import * as F from '../saetze.js';import {vVon} from '../varianten.js';import {FOLGEN,texte as folgenTexte,bilder} from '../folgen.js';
import {Chess} from '../chess.js';import {texte as kursTexte,bedingungKurz,zugWorte} from '../kurse.js';import {SAETZE as KURS} from '../kurse-lauf.js';import {saetze as zSaetze} from '../zeigen.js';
import {texte as vtTexte,namenTexte,namenDe,lektionFens,anteilText,FEST as VT,was as vtWas} from '../vertiefung.js';import {sprechfassung} from '../voice.js';import {deText} from '../coachpartie-lauf.js';import {FEST as CO,SPRICH as CO_SPRICH,SPRICH_WERTE as CO_WERTE,grundSaetze,LAGE_SPRICH,FOLGE_SPRICH,WO_SPRICH} from '../coachpartie.js';import * as Ur from '../unterschied.js';import {baum,hinweise} from '../baum.js';import {RU9_SAETZE,RU11_NAMEN} from '../kette.js';
import {positionen,zuege as baumZuege} from '../baum.js';import {gegnerSatz} from '../coachpartie.js';import {karten as kursKarten} from '../kurse.js';
import {FOLGEN as BS_FOLGEN,folge as bsFolge} from '../blickschule.js';import {FEST as WL,bauern as wlBauern} from '../widerlegung.js';import {FEST as WA} from '../warum.js';import {KATALOG,kontrolle,FEST as FA} from '../faustregeln.js';import {texte as kapitelTexte,lade as kapitelLade} from '../kapitel.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const P={coach:{},zuege:{}},R={},seen={};const add=(p,t)=>{if(!t)return;const s=speak(t),k=hash(norm(t));if(!norm(t))return;if(seen[k]&&seen[k]!=p){if(seen[k]!='zuege'){delete P[seen[k]][k];p='coach'}else p='zuege'}seen[k]=p;(P[p]??={})[k]=s;R[k]=t.replace(/(^|[^\p{L}\d])\d*…(?=[SLTDKa-h0][a-h1-8x-])/gu,'$1')};
const FIG={S:'Springer',L:'Läufer',T:'Turm',D:'Dame',K:'König'};
for(const n of [...Object.values(FIG),'Bauer'])for(const a of 'abcdefgh')for(let r=1;r<9;r++)for(const v of ['nach','schlägt'])add('zuege',`${n} ${v} ${a}${r}.`);
for(const t of ['Kurze Rochade.','Lange Rochade.','Schach!','Matt!','und wird Dame.','und wird Turm.','und wird Läufer.','und wird Springer.'])add('zuege',t);
for(const L of LESSONS){const a=t=>add(L.id,t);a(L.title.replace(/\.$/,'')+'.');a(L.idea);for(const Q of [L,...[].concat(L.alt||[])]){a(Q.intro);a(Q.end);for(const x of Q.line){if(Array.isArray(x))a(x[1]);else if(x.m){a(x.q);a(x.h);a(x.t);Object.values(x.ok||{}).forEach(a);Object.values(x.w||{}).forEach(w=>a(w[0]))}}}}
for(const [n,t] of Object.values(THEME)){add('coach',n+'.');add('coach',t)}
for(const t of F.alle())add('coach',t);
// Kofferpacken: Warum-Fragen und Erklärungen je System; Nebenvarianten: Texte beim Paket ihrer Lektion
for(const s of json('linien.json').systeme)for(const l of s.linien)for(const f of [...Object.values(l.f||{}),l.fa])if(f){add('kette-'+s.id,f.q);add('kette-'+s.id,f.w)}
for(const L of LESSONS)for(const Q of [L,...[].concat(L.alt||[])])for(const x of Q.line)for(const v of vVon(x))add(L.id,v.t);
for(const[k,e]of Object.entries(json('varianten.json').k))for(const v of e.v)add(k.split(/[~:]/)[0],v.t);
for(const F of FOLGEN)for(const t of folgenTexte(F))add(F.id,t);
// Kapitel (kapitel/*.js): Texte und Folgen, auch die aus den Drehbüchern übernommenen; mit dem Baum alle Sätze aus Baum und Fallen (GE.3)
for(const id of ['vorstoss','goering']){const{KAPITEL}=await import('../kapitel/'+id+'.js');for(const t of kapitelTexte(KAPITEL,kapitelLade(KAPITEL,json('kapitel/'+id+'.json'))))add('kap-'+id,t);for(const F of [...KAPITEL.folgen,...json('kapitel/'+id+'-folgen.json').folgen])for(const t of [F.titel+'.',...folgenTexte(F)])add('kap-'+id,t)}
// Feste Sätze aus Daten und Modulen, die die App zum Teil erst später spricht. Schon Gesammeltes bleibt in seinem Paket.
const neu=(p,t)=>{if(t&&!seen[hash(norm(t))])add(p,t)};
for(const e of Object.values(json('warum.json').e))for(const t of [e.warum,...(e.nicht||[]).map(n=>n.s),e.plan?.s])neu('warum',t&&de(t));
for(const e of Object.values(json('begleiter.json').e))for(const t of [e.gegnerplan,...(e.plaene||[]).map(p=>p.t)])neu('begleiter',t);
// Blickschule: die zwölf Zuschau-Folgen (Sätze stehen durch Aufgabe und Wert fest)
const bsA=json('blickschule.json').a,bsW=json('blickschule-wert.json').w;
for(const id of Object.values(BS_FOLGEN).flat())for(const b of bsFolge(bsA.find(a=>a.id==id),bsW[id]).bilder)for(const x of b.saetze)neu('blickschule',x.t);
// Widerlegung und Warum: ganze Sätze aus FEST (auch mit endlich vielen Werten) und Satzreste, die segments() an eine Zugansage hängt
const fuell=(t,k,l)=>l.map(x=>t.replace('{'+k+'}',x)),ohneZug=t=>t.replace(/^\{(zug|z)\} /,''),figur=['den Springer','den Läufer','den Turm','die Dame'];
for(const t of [...['lageSchach','lageChanceMatt','lageChance','lageRuhig','einzigMatt','einzigLegal','frueher','nichts','offen','absBauer','absRochade','absLuft','faustBauer','faustMehr'].map(k=>WL[k]),
 ...fuell(WL.absEntwickelt,'art',figur),...fuell(WL.absTausch,'was',['den Damentausch','den Turmtausch','einen Figurentausch']),
 ...fuell(WL.ergMatt,'seite',['Weiß','Schwarz']),...fuell(WL.qualitaet,'seite',['Weiß','Schwarz']),...fuell(WL.ergUmwandlung,'art',['Dame','Turm','Läufer','Springer']),
 WA.bester,
 ...['urtGenau','urtGeht','urtFehler','verlockendMatt','verlockendMattGegen','gleichEins'].map(k=>ohneZug(WL[k])),
 ...['spielbar','mattAus','mattEbenso','mattAbwehr','mattZu'].map(k=>ohneZug(WA[k])),
 ...['matt','schach','still','einziger','beste','verlustMatt'].map(k=>WL[k]+'.')])neu('wl',t);
// Kontrollsatz je Faustregel und die festen Sätze von Denkimpuls und Wiedererkennung; was Feld oder Zug enthält, bleibt stumm
for(const t of new Set(KATALOG.map(r=>kontrolle(r.id))))neu('wl',t);
for(const[k,t]of Object.entries(WL))if(/^(impuls|merk)/.test(k)&&!t.includes('{'))neu('wl',t);
// Blickschule, geführte Form: auch die Sätze der übrigen Aufgaben stehen durch Aufgabe und Wert fest
for(const a of bsA)if(bsW[a.id])for(const b of bsFolge(a,bsW[a.id]).bilder)for(const x of b.saetze)neu('blickschule',x.t);
// Faustregel-Absatz: Gedanke (bzw. Faustregel) und Bedingung stehen je Regel fest; der dritte Satz enthält Züge
for(const r of KATALOG)neu('wl',de(r.regel)); // ST.4: die Regel allein, als letzter Satz eines Urteils (widerlegung.js)
for(const r of KATALOG)for(const t of [(r.art=='rat'?FA.gedanke:FA.faustregel).replace('{regel}',r.regel),FA.bedingung.replace('{gilt}',r.gilt).replace('{nicht}',r.nicht)])neu('wl',de(t));
// Vertiefung (Sätze je Eintrag) und Namen der Eröffnungen an allen Lektions- und Folgenstellungen
for(const t of vtTexte(json('vertiefung.json')))neu('vertiefung',t);
for(const t of namenTexte(json('openings.json'),[...LESSONS.flatMap(lektionFens),...FOLGEN.flatMap(F=>bilder(F).map(b=>b.fen))]))neu('vertiefung',t);
// Coach-Partie, Unterschiede üben (RU.4, RU.5), Kofferpacken (RU.9); Vorlagen mit Platzhalter bleiben stumm
for(const t of Object.values(CO))if(!t.includes('{'))neu('co',t);
// ST: die Coach-Runde setzt Sätze mit Zug, Zahl oder Name aus Bausteinen zusammen (voice.js teile). ST.4: dasselbe für Vertiefung,
// Widerlegung und Warum. Platzhalter mit wenigen Werten (Figur, Seite, Linie, Anteil) stehen im Baustein ausgeschrieben („deckt den Läufer
// auf“), die übrigen (Zug, Feld, Zahl, Material, Name, Titel) sind eigene Bausteine. Teilsätze (klein geschrieben, in liste() mit „und“
// verbunden) auch mit „und“ davor. Satzmelodie: ein Teil vor einem Platzhalter ist offen, sein Text endet auf „…“ (norm lässt es weg,
// der Schlüssel bleibt; OFFEN nennt sie, auch schon aufgenommene)
const AKK=['den Bauern','den Springer','den Läufer','den Turm','die Dame','den König'],FIGD=['dem Bauern','dem Springer','dem Läufer','dem Turm','der Dame','dem König'],
 ANTEIL=[...new Set(Array.from({length:950},(_,i)=>anteilText((i+5)/1000)).filter(Boolean))],
 WERTE={art:AKK.slice(0,5),hinter:AKK,mit:FIGD,dem:FIGD,gegner:['Weiß','Schwarz'],seite:['Weiß','Schwarz'],anteil:ANTEIL,
  wer:['Der Bauer','Der Springer','Der Läufer','Der Turm','Die Dame'],ihn:['ihn','sie']};
export const OFFEN=new Set;const STUECK=new Set; // schon als ganzer Satz gesammelt (etwa „Dein Zug?“): kein „…“, der Clip gilt für beides
// Werte je Vorlage, wo die Aufrufstelle andere füllt als WERTE (widerlegung.js umwandlung: EIN; ergUmwandlung: ZU; absEntwickelt, warum.js entwickelt: ART der Figur)
const JE=new Map([[WL.umwandlung,{art:['eine Dame','einen Turm','einen Läufer','einen Springer']}],[WL.ergUmwandlung,{art:['Dame','Turm','Läufer','Springer']}],
 [WL.absEntwickelt,{art:['den Springer','den Läufer','den Turm','die Dame']}],[WA.entwickelt,{art:['den Springer','den Läufer','den Turm','die Dame']}]]);
const ausschreiben=(t,W=WERTE)=>{const m=t.match(/\{(\w+)\}(-Linie|\. Reihe)?/g)?.map(x=>x.match(/\{(\w+)\}(.*)/)).find(([,k,r])=>W[k]||k=='l'&&r);if(!m)return[t];
 const [x,k,r]=m,L=k=='l'?(r=='-Linie'?[...'abcdefgh']:[...'12345678']):W[k];return L.flatMap(w=>ausschreiben(t.replace('{'+k+'}',w),W))};
const stuecke=(p,t)=>{for(const v of ausschreiben(t,{...WERTE,...JE.get(t)})){const S=v.split(/\{\w+\}/),teil=/^[a-zäöü{]/.test(v);
 for(const [i,c] of S.entries()){const L=sentences(c);for(const [j,x0] of L.entries()){const x=x0.replace(/^[\s.,:;!?–()]+|[\s,:;–(]+$/g,'');if(!/\p{L}/u.test(x))continue;
  const offen=i<S.length-1&&j==L.length-1,dazu=teil&&i==0&&j==0?['und '+x]:[];
  for(const y of [x,...dazu]){const k=hash(norm(y)),ganz=seen[k]&&!STUECK.has(k);neu(p,y);if(ganz)continue;STUECK.add(k);if(offen)OFFEN.add(k)}}}}};
for(const t of Object.values(CO))if(t.includes('{'))stuecke('co',t);
for(const F of [VT,WL,WA])for(const t of Object.values(F))if(typeof t=='string')if(t.includes('{'))stuecke('co',t);else neu('vertiefung',t);
neu('co','ist auch ein guter Zug'); // ST.4: Lektion, anderer guter Zug (app.js userMove)
neu('co',KURZ_UMSTELLUNG);neu('co','Gut, aber in deinem Repertoire spielst du');OFFEN.add(hash(norm('Gut, aber in deinem Repertoire spielst du'))); // baum.js, Sparring
for(let n=1;n<=40;n++)neu('co',String(n)); // Zahlen als eigene Bausteine (ST.1: „Zug“ + „3“)
for(let n=41;n<=100;n++)neu('co',String(n)); // ST.4: „in {p} von hundert Partien“
for(let n=1;n<100;n++)neu('co',(n/10).toFixed(1).replace('.',',')); // ST.4: Bauernwerte „um 0,4 Bauern“ (warum.js bauern: eine Stelle nach dem Komma, höchstens 9,9)
for(const a of 'abcdefgh')for(let r=1;r<9;r++)neu('co',a+r); // ST.4: Felder („deckt den Läufer auf“ + „f4“)
// ST.4: Material („Am Ende hast du“ + „einen Turm“ + „und“ + „einen Bauern“ + „mehr“), wie vertiefung.js was() und widerlegung.js
{const EIN=['einen Bauern','einen Springer','einen Läufer','einen Turm','eine Dame'],MEHR=['Bauern','Springer','Läufer','Türme','Damen'],Z=['zwei','drei','vier','fünf','sechs','sieben','acht'];
 for(const t of [...EIN,...Z.map(z=>z+' Bauern'),...MEHR.slice(1).map(m=>'zwei '+m),'und'])neu('co',t)} // mehr als zwei Figuren einer Art Unterschied: kommt nicht vor
// ST.4: „Sf3 läuft in die Falle …“ (coachpartie.js kFalle): der Rest des Satzes mit dem Namen der Falle aus dem Vorrat
const FALLEN=new Set;{for(const f of fs.readdirSync(new URL('../vorrat/',import.meta.url)).filter(f=>/^[a-z]+\.json$/.test(f)))for(const k of Object.values(json('vorrat/'+f).k))for(const z of k.z||[])if(z.fa)FALLEN.add(z.fa);
 for(const n of [...FALLEN].sort())neu('co',deText(CO.kFalle.replace(/^\{zug\} /,'').replace('{name}',n),de))}
for(const n of namenDe(json('repertoire.json')))neu('co',n+'.'); // ST.3: „Eröffnung:“ + Name, wie die Coach-Runde ihn ansagt
// ST.4: Notizen des Repertoires (Plan, Übergang, Zugumstellung, Fallen, Fehler an der Kante, Ende des Baums), wie Sparring und Coach-Runde sie sprechen
const K=new Set;for(const f of ['weiss','schwarz']){const B=baum(json('repertoire.json'),f),T=new Set(['Hier endet der Baum. Ab jetzt spielst du nach Plan.','Hier endet die Statistik. Ab jetzt spielst du nach Plan.','Die Partie ist zu Ende.','Hier endet der Baum.']);
 for(const [id,n] of Object.entries(B.K)){for(const h of hinweise(B,id,{plan:true}))T.add(h.text);for(const k of n.g||[])if(k.h&&k.k=='f')K.add(k.h)}
 for(const t of T)neu('co',sprechfassung(deText(t,de)))}
// Fehler an der Kante („Hier kannst du ihn bestrafen: Tb1.“, „Das ist ein Fehler: er verliert etwa 3,4 Bauerneinheiten. …“): aus Bausteinen,
// ganz nur, was sich so nicht zusammensetzt (die lange Fortsetzung fällt gesprochen weg, voice.js sprechfassung)
for(const t of ['Hier kannst du ihn bestrafen.','Mögliche Fortsetzung:','Das ist ein Fehler:','Bauerneinheiten.'])neu('co',t);neu('co','er verliert etwa');OFFEN.add(hash(norm('er verliert etwa')));
for(const t of K){const w=sprechfassung(deText(t,de));if(!segments(w,k=>!!seen[hash(k)]))neu('co',w)}
// Unterschiede (RU.6): je Eröffnungssystem ein Paket, darin nach Stellung – was nacheinander kommt, liegt im selben Teil
const UG=[]; // SG.2: dieselben Texte ganz, unten
const UD=json('unterschied.json'),UR=json('repertoire.json'),ru6=new Set(Ur.RU6_SAETZE(UD,UR)),slug=t=>String(t||'rest').toLowerCase().replace(/[^a-z0-9äöüß]+/g,'-').replace(/^-|-$/g,'');
for(const farbe of ['weiss','schwarz']){const B=baum(UR,farbe),S=Ur.stellungen(B),weg=x=>x.pfad.join(' ');
 for(const x of [...S.liste].sort((a,b)=>a.sys-b.sys||weg(a).localeCompare(weg(b)))){const g=Ur.gruende(UD,B,x.id);if(!g)continue;
  const L=[g.merkmal,...(g.jetzt||[])];
  for(const v of g.verwandte){const d=S.ix.get(v.id);for(const [a,b] of [[x,d],[d,x]])for(const max of [1,3])L.push(...Ur.unterschied(a,b,{seite:B.seite,max}).map(u=>u.text));L.push(...(v.dortHier?.saetze||[]).slice(0,1),v.dortHier?.ergebnis)}
  for(const t of L)if(t){for(const c of Ur.bausteineVon(de(t)))if(ru6.has(c))neu('ur-'+slug(B.systeme[x.sys]?.id),c);UG.push(['ur-'+slug(B.systeme[x.sys]?.id),de(t)])}}}
for(const t of ru6)neu('ur',t);
for(const t of RU9_SAETZE)neu('ru',t);
// Kofferpacken (RU.11): Namen der Linien
for(const t of RU11_NAMEN(json('linien.json')))neu('ru',t);
// Vorrat-Folgen (vorrat/<system>-folgen.json, Format wie folgen.js)
for(const f of fs.readdirSync(new URL('../vorrat/',import.meta.url)).filter(f=>f.endsWith('-folgen.json')).sort())for(const F of json('vorrat/'+f).folgen)for(const t of folgenTexte(F))neu(F.id,t);
// Coach-Partie (CO.12): was der Gegner will (absicht.json)
for(const e of Object.values(json('absicht.json')))neu('co',e.t&&de(e.t));
// Kinderzugang: eigene Pakete (kinder = Oberfläche, Prüfung, Partie; kinder-k8/k5/k11/k14 = Lektionen je Altersgruppe), damit die Erwachsenen
// sie nicht laden. Die Liste liefert festeSaetze() in kinder/lauf.js, schon so zerlegt, wie voice.js sucht.
const kind=(p,t)=>{for(const x of sentences(String(t??'')))neu(p,x)};
const S=await KA.ladeStufen(KS,n=>json(KS.DATEIEN[n])),PJ=json('kinder/pruefung.json');
for(const g of ['k8','k5','k11','k14']){const{bereiche}=await KI.festeSaetze({S,pruefung:PJ},g,S.STUFEN.map(s=>s.id));
 for(const[b,l]of Object.entries(bereiche))for(const t of l)neu(g=='k8'&&!b.startsWith('stufe')?'kinder':'kinder-'+g,t)}
// Dazu, was festeSaetze() der Gerätestimme überlässt, aber fest steht: die Themenliste im Ergebnis der Prüfung
// Ergebnis der Prüfung: ergebnis().satz für jede Zweier-Aufzählung der Prüfungsthemen und jede Stufe
const th=Object.keys(PJ.t),erg=(v,ent={})=>KP.ergebnis({verlauf:v,ent,fertig:true,s:0}).satz.k8,ok=t=>({thema:t,ok:true});
for(let n=0;n<8;n++)kind('kinder',erg([],n?{[n-1]:'ja'}:{0:'nein'}));
for(const a of th){kind('kinder',erg([ok(a)]));for(const b of th)if(a!=b)kind('kinder',erg([ok(a),ok(b)]))}
// Meisterkurse: je Kurs ein Paket kurs-<id> (lädt nur, wer den Kurs spielt), dazu kurs-fest. Getrennt wie zeigen.js saetze(): so findet segments()
// den ganzen Schritt und die gekürzte Ansage „nur der erste Satz“ (app.js zgKurz). Stumm bleibt, was kurse-lauf.js ohne Stimme zeigt (say(…, null)).
const sprueche=json('kurse/merksprueche.json'),kurs=(p,t)=>{for(const{text:x}of zSaetze(String(t??''))){neu(p,x);const k=hash(norm(x)),q=seen[k];if(q&&q!=p&&q.startsWith('kurs-'))(P[p]??={})[k]=P[q][k]}}; // jeder Kursordner steht für sich
// Übung „Geht das hier?“ (ku-sicht1): „Bedingung: <kurz>“ und „Besser ist: <Zug>.“; solange der Abspieler die Vorlagen noch nicht hat, auch den bisherigen Satz
const BESSER=KURS.besser??'Besser ist: {z}.',FEHLT=KURS.besser?KURS.fehlt:'Bedingung: {t}';
for(const f of fs.readdirSync(new URL('../kurse/',import.meta.url)).filter(f=>/^[enm]-[a-z0-9-]+\.json$/.test(f)&&!f.endsWith('.wert.json')).sort()){const C=json('kurse/'+f);
 for(const t of [...kursTexte(C,{sprueche}),...(C.bedingungen||[]).flatMap(b=>[FEHLT.replace('{t}',bedingungKurz(b)),...(KURS.besser?[]:[KURS.fehlt.replace('{t}',b.text)])])])kurs('kurs-'+C.id,t)
 for(const s of C.gehtNicht||[]){const z=s.besser&&zugWorte(s.fen,s.besser);if(z)kurs('kurs-'+C.id,BESSER.replace('{z}',z))}}
// Feste Sätze des Abspielers (kurse-lauf.js SAETZE, seit KU mit Stimme) nach kurs-fest; ausgenommen Knöpfe, Zeilen und Vorlagen mit Platzhalter.
// Die Vorlagen füllt der Kurs: Zahl der Züge (Übung), Stufe und Titel (Vertiefung), Name (Musterfrage), Startfeld (Tipp in der Musterübung).
const STUMM=new Set('tipp tiefer ja nein geht gehtZeile ja1 nein1 beenden fehlt besser kennst zumKurs zugTipp ueben uebZeile neu hoechstens remisZuege'.split(' '));
for(const[k,t]of Object.entries(KURS))if(!STUMM.has(k))kurs('kurs-fest',t);
for(const f of fs.readdirSync(new URL('../kurse/',import.meta.url)).filter(f=>/^[enm]-[a-z0-9-]+\.json$/.test(f)).sort()){const C=json('kurse/'+f),p='kurs-'+C.id;
 for(const u of C.ueben||[]){const mx=u.zuege??(u.ziel=='remis'?12:null);if(mx!=null&&u.ziel!='halten')kurs(p,(u.ziel=='remis'?KURS.remisZuege:KURS.hoechstens).replace('{n}',mx))}
 for(const T of C.teile)if(T.tiefer)kurs(p,KURS.tiefer.replace('{stufe}',T.stufe??C.stufe??'').replace('{k}',T.k));
 if(C.art=='muster'){kurs(p,KURS.geht.replace('{name}',String(C.titel||'').replace(/^Probe:\s*/,'')));
  for(const S of[...C.geht||[],...C.gehtNicht||[]]){const z=S.geht===false||S.fehlt?S.besser:S.m;if(!z)continue;const m=new Chess(S.fen).move(z.replace(/[!?]+$/,''));kurs(p,KURS.zugTipp.replace('{f}',m.from))}}}
for(const e of Object.values(sprueche))kurs('kurs-'+e.fuer,e.text);
// GG.7: Üben im Göring-Kurs (kapitel/goering-stand.js), Sätze aus dem schlanken Export
{const G=await import('../kapitel/goering-stand.js');for(const t of G.texte(G.auspacken(json('kapitel/goering-plan.json'))))kurs('kurs-e-goering',t)}
// KV.2: Varianten und Fallen im London-Kurs (kapitel/varianten.js)
{const Kv=await import('../kapitel/varianten.js');for(const t of Kv.texte(json('kurse/varianten/e-london.json')))kurs('kurs-e-london',t)}
// Wiederholungskarten (app.js kursKarte): „Tipp: …“, „Richtig.“, „Sf3 ist es nicht.“
for(const t of ['Tipp','Richtig.','Dein Zug.','ist es nicht.'])neu('kurs-fest',t);
// SG.2: jede Blase aus festen Daten zusätzlich ganz, wie sie auf dem Schirm steht und gesprochen wird (ein Clip statt aneinandergereihter Sätze und
// Satzteile). Nur dazu: was schon gesammelt ist, bleibt in seinem Paket (alte Clips gelten weiter). Paket: das angegebene, sonst das des ersten Satzes.
// GANZ zählt je Quelle neue Clips und Zeichen (Sprechtext), für die Schätzung in lanes/status/sg.md.
// VOR: Stand vor SG.2 (tests/sg2.test.mjs prüft, dass nur dazukommt).
export const GANZ={},VOR=Object.fromEntries(Object.entries(P).map(([p,o])=>[p,{...o}]));
const zugVon=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,ganz=(q,p,t)=>{t=String(t??'').trim();if(!norm(t))return;const k=hash(norm(t));if(seen[k])return;
 p??=seen[hash(norm(sentences(t)[0]))];if(!p||p=='zuege')p='coach';neu(p,t);const g=GANZ[q]??={clips:0,zeichen:0};g.clips++;g.zeichen+=P[p][k].length};
// Lektion wie lesson()/userMove() in app.js (und tools/zeigen-abdeckung.mjs): Titel und Idee (auch als Wiederholung), Zug und Erklärung, Zug und Gegnerkommentar.
// Frage, Tipp, Antworten, Einleitung und Schluss stehen schon ganz oben; Warum, Begleiter, Blickschule, Kofferpacken, Folgen ebenso (SG.1: alles ganz).
for(const L of LESSONS){const ti=L.title.replace(/\.$/,'')+'. '+L.idea;ganz('Lektion',L.id,ti);ganz('Lektion',L.id,'Wiederholung. '+ti);
 for(const Q of [{line:L.line,at:0},...[].concat(L.alt||[])]){const c=new Chess;for(const x of L.line.slice(0,Q.at))c.move(zugVon(x));
  for(const x of Q.line){const m=c.move(zugVon(x));if(Array.isArray(x)){if(x[1])ganz('Lektion',L.id,`${de(m.san)}. ${x[1]}`)}else if(typeof x=='object')ganz('Lektion',L.id,`${de(m.san)}. ${x.t||'Richtig.'}`)}}}
// Repertoire: Fehler an der Kante (auch abseits des Plans) ganz, auch wo sie sich aus Bausteinen zusammensetzen ließen; Musterkarten
for(const f of ['weiss','schwarz']){const B=baum(UR,f);for(const n of Object.values(B.K))for(const k of [...(n.g||[]),...(n.a||[])])if(k.h&&k.k=='f')ganz('Repertoire','co',sprechfassung(deText(k.h,de)));
 for(const m of B.muster)ganz('Musterkarten',null,m.x)}
// Coach-Partie im Baum (coachpartie.js lage): Name der Eröffnung, Zug des Gegners und was er will, an jeder Stelle des Repertoires
for(const n of namenDe(UR))ganz('Coach-Partie im Baum','co',CO.lageName.replace('{name}',n));
for(const f of ['weiss','schwarz']){const B=baum(UR,f),Pz=positionen(B);
 for(const p of Pz.values()){if(p.fen.split(' ')[1]==B.seite)continue;for(const [san] of baumZuege(B.K[p.id]))
  for(const t of [CO.lageZug.replace('{zug}',san),gegnerSatz(p.fen,san)])if(t)ganz('Coach-Partie im Baum','co',sprechfassung(deText(t,de)))}}
// Unterschiede (RU.6): jeder Satz sagt ruHilfe (baum.js) als eigene Blase; die Texte, aus denen oben die Bausteine kommen, ganz
for(const [p,t] of UG)ganz('Unterschied',p,t);
// Meisterkurse: jeder Schritt und jede Antwort ganz (kurse-lauf.js say(b.text)), Wiederholungskarten wie app.js kursKarte; je Kurs im eigenen Paket
const kursGanz=(p,t)=>{t=String(t??'').trim();if(!norm(t))return;const k=hash(norm(t)),q=seen[k];if(!q)return ganz('Meisterkurse',p,t);if(q!=p&&q.startsWith('kurs-')&&!P[p]?.[k])(P[p]??={})[k]=P[q][k]};
for(const f of fs.readdirSync(new URL('../kurse/',import.meta.url)).filter(f=>/^[enm]-[a-z0-9-]+\.json$/.test(f)&&!f.endsWith('.wert.json')).sort()){const C=json('kurse/'+f),p='kurs-'+C.id;
 for(const t of kursTexte(C,{sprueche}))kursGanz(p,t); // dieselben Texte wie bilder() b.text, ohne die Stellungen zu rechnen
 for(const k of kursKarten(C))kursGanz(p,`${de(k.san)}. ${k.t||''}`)}
// SG.3: Antworten der Engine in der Vertiefung als ganze Sätze, wo die Werte endlich sind (vertiefung-lauf.js urteil, vertiefung.js ergebnis):
// Abstand zum besten Zug (widerlegung.js bauern, unter der Kappe von zehn Bauern) und das Material am Ende (vertiefung.js was). Material: eine Art
// (Figuren bis zwei, Bauern bis acht), eine Figur und bis drei Bauern, zwei Figuren und bis zwei Bauern; mit Ausgleich („dafür hat Schwarz …“) nur je eine Art.
{const sg3=t=>ganz('Engine-Sätze (SG.3)','vertiefung',t),F=['q','r','b','n'],M=[];
 for(let c=0;c<=1000;c+=10)sg3(VT.abstand.replace('{cp}',wlBauern(c)));
 for(const t of F)for(const n of [1,2])M.push({[t]:n});for(let n=1;n<=8;n++)M.push({p:n});
 for(const t of F){for(const p of [1,2,3])M.push({[t]:1,p});for(const p of [1,2])M.push({[t]:2,p})}
 for(const [i,a] of F.entries())for(const b of F.slice(i+1))for(const p of [0,1,2])M.push(p?{[a]:1,[b]:1,p}:{[a]:1,[b]:1});
 const E=[...F.map(t=>({[t]:1})),{p:1},{p:2},{p:3}];
 for(const g of ['Weiß','Schwarz']){for(const o of M){sg3(VT.ergMehr.replace('{was}',vtWas(o)));sg3(VT.ergWeniger.replace('{gegner}',g).replace('{was}',vtWas(o)))}
  for(const a of E)for(const b of E)if(!(a.p&&b.p)&&vtWas(a)!=vtWas(b))sg3(VT.ergMehrGegen.replace('{was}',vtWas(a)).replace('{gegner}',g).replace('{gegen}',vtWas(b)))}}
// SG.3: Coach-Partie, Vertiefung und Sparring sprechen Sätze mit zwei Zügen oder einer Zahl in der Fassung von coachpartie.js SPRICH: jeder Satz ohne
// Platzhalter ganz („Besser ist dieser Zug.“), die Zugnummer als ganzer Satz („Zug 6.“), je Schlüssel der Satz mit der Zahl je Wert aus SPRICH_WERTE
// („Der Unterschied ist mit 0,3 Bauern klein.“, „Dein Zug steht auf Platz 2.“) und der Satz mit dem Namen der Falle je Falle aus dem Vorrat
{const sg3=t=>ganz('Engine-Sätze (SG.3)','co',t);
 for(const t of Object.values(CO_SPRICH))for(const x of sentences(t))if(!x.includes('{'))sg3(x);
 for(const n of CO_WERTE.nr)sg3('Zug '+n+'.');
 const ZUGF=new Set(['zug','best','haupt','z','anders','antwort','plan']),zahl=k=>{for(const x of sentences(CO_SPRICH[k]))for(const m of x.matchAll(/\{(\w+)\}/g))if(!ZUGF.has(m[1]))return[x,m[0]]};
 for(const k of Object.keys(CO_WERTE))if(k!='nr'){const [x,p]=zahl(k);for(const w of CO_WERTE[k])sg3(x.replace(p,w))}
 const [xf,pf]=zahl('kFalle');for(const n of [...FALLEN].sort())sg3(deText(xf.replace(pf,n),de))}
// SG.3: Gründe der Engine als eigener Satz (coachpartie.js grundSprich): „Das greift den Bauern auf h2 an.“ je Einheit und Feld, die festen Teile je einmal
{const sg3=t=>ganz('Engine-Sätze (SG.3)','co',t);for(const t of [...grundSaetze(),LAGE_SPRICH,...Object.values(FOLGE_SPRICH),...Object.values(WO_SPRICH)])sg3(t)}
// ST.4: offene Teile mit „…“ am Ende (Satzmelodie für die Aufnahme)
for(const k of OFFEN)if(seen[k]){const p=seen[k];P[p][k]=P[p][k].replace(/[\s.…]*$/,'')+' …';R[k]=R[k].replace(/[\s.…]*$/,'')+' …'}
export const TEXTE=P;
if(process.argv[1]?.endsWith('stimme.mjs')){fs.writeFileSync(process.argv[2],JSON.stringify(P));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(R));const v=Object.values(P).flatMap(Object.values);console.log(v.length,'Clips',v.join('').length,'Zeichen')}
