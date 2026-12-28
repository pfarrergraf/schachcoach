// Faustregeln mit Bedingungen (docs/vision-2500/PLAN.md, Abschnitt 16). Reines Modul: kein DOM, kein Speicher, keine eigene
// Engine. Beschreibung: docs/faustregeln.md.
//
// FR.3 König und Bauer gegen König, exakt: kpk(fen) -> {ergebnis:'gewinn'|'remis', bauer:'w'|'b', grund, endspiel} oder null,
// wenn die Stellung nicht genau zwei Könige und einen Bauern hat. „gewinn“ heißt: die Seite mit dem Bauern gewinnt.
// Das Ergebnis kommt aus einer Rückwärtsanalyse über alle Stellungen (beim ersten Aufruf gerechnet, danach im Speicher) und ist
// damit genau, auch bei Patt, Randbauer und Zugzwang. `grund` ist die Erklärung dazu in der Sprache der Endspiele der App und
// entscheidet nichts: 'quadrat' (der König holt den Bauern nicht ein / holt ihn ein), 'schluesselfelder' (der König steht auf
// einem Schlüsselfeld), 'opposition' (die Könige kämpfen um die Schlüsselfelder bzw. der König steht vor dem Bauern),
// 'randbauer' (der Randbauer gewinnt nicht). Diese Schlüssel sind grobe Übungsverweise, kein Beweis einer aktuellen
// Opposition oder Königsroute. `endspiel` ist die Kennung der passenden Übung in endspiele.js.
export const V=1;

// Rückwärtsanalyse. Weiß hat den Bauern auf den Linien a bis d (Spiegelung), Felder 0..63 = a1..h8.
// Index: ((zug*64 + weißer König)*64 + schwarzer König)*24 + Bauernfeld (Linie + 4*(Reihe-1), Reihen 2..7)
const UNBEKANNT=0,UNGUELTIG=1,REMIS=2,GEWINN=3,N=2*64*64*24;
const L=s=>s&7,R=s=>s>>3,ab=(a,b)=>Math.max(Math.abs(L(a)-L(b)),Math.abs(R(a)-R(b)));
const NACHBAR=Array.from({length:64},(_,s)=>{const n=[];for(let t=0;t<64;t++)if(t!=s&&ab(s,t)==1)n.push(t);return n});
const schlaegt=(p,s)=>R(s)==R(p)+1&&Math.abs(L(s)-L(p))==1;   // weißer Bauer auf p greift s an
const idx=(zug,wk,sk,p)=>((zug*64+wk)*64+sk)*24+L(p)+4*(R(p)-1);

// Weiß wandelt um und der schwarze König ist am Zug: gewinnt die neue Figur (Dame oder Turm)? Dame und Turm gegen König gewinnen
// immer, wenn die Figur nicht sofort geschlagen wird und Schwarz nicht patt ist.
function umwandlungGewinnt(wk,sk,u){
 if(ab(sk,u)==1&&ab(wk,u)>1)return false;
 const strahl=(dl,dr,ziel)=>{let f=L(u)+dl,r=R(u)+dr;while(f>=0&&f<8&&r>=0&&r<8){const s=r*8+f;if(s==ziel)return true;if(s==wk)return false;f+=dl;r+=dr}return false};
 const greift=(art,s)=>{const d=[[1,0],[-1,0],[0,1],[0,-1]];if(art=='q')d.push([1,1],[1,-1],[-1,1],[-1,-1]);return d.some(([a,b])=>strahl(a,b,s))};
 for(const art of['q','r']){const schach=greift(art,sk);
  const zuege=NACHBAR[sk].filter(t=>ab(t,wk)>1&&(t==u?ab(wk,u)>1:!greift(art,t)));
  if(zuege.length||schach)return true}
 return false
}

let TAB=null;
function rechne(){
 const T=new Uint8Array(N),promo=new Uint8Array(N);
 for(let zug=0;zug<2;zug++)for(let wk=0;wk<64;wk++)for(let sk=0;sk<64;sk++)for(let r=1;r<7;r++)for(let f=0;f<4;f++){
  const p=r*8+f,i=idx(zug,wk,sk,p);
  if(wk==sk||wk==p||sk==p||ab(wk,sk)<=1||zug==0&&schlaegt(p,sk)){T[i]=UNGUELTIG;continue}
  if(zug==0){if(r==6&&p+8!=wk&&p+8!=sk){promo[i]=1;if(umwandlungGewinnt(wk,sk,p+8))T[i]=GEWINN}}
  else{if(ab(sk,p)==1&&ab(wk,p)>1){T[i]=REMIS;continue}
   if(!NACHBAR[sk].some(t=>ab(t,wk)>1&&!schlaegt(p,t)))T[i]=schlaegt(p,sk)?GEWINN:REMIS}}
 for(let neu=true;neu;){neu=false;
  for(let zug=0;zug<2;zug++)for(let wk=0;wk<64;wk++)for(let sk=0;sk<64;sk++)for(let r=1;r<7;r++)for(let f=0;f<4;f++){
   const p=r*8+f,i=idx(zug,wk,sk,p);if(T[i]!=UNBEKANNT)continue;let v;
   if(zug==0){let gewinn=false,offen=false;
    const kind=j=>{const w=T[j];if(w==GEWINN)gewinn=true;else if(w==UNBEKANNT)offen=true};
    for(const t of NACHBAR[wk])if(t!=p&&ab(t,sk)>1)kind(idx(1,t,sk,p));
    if(r<6&&p+8!=wk&&p+8!=sk){kind(idx(1,wk,sk,p+8));if(r==1&&p+16!=wk&&p+16!=sk)kind(idx(1,wk,sk,p+16))}
    v=gewinn?GEWINN:offen?UNBEKANNT:REMIS}
   else{let remis=false,offen=false;
    for(const t of NACHBAR[sk]){if(ab(t,wk)<=1||schlaegt(p,t)||t==p)continue;const w=T[idx(0,wk,t,p)];if(w==REMIS)remis=true;else if(w==UNBEKANNT)offen=true}
    v=remis?REMIS:offen?UNBEKANNT:GEWINN}
   if(v!=UNBEKANNT){T[i]=v;neu=true}}}
 for(let i=0;i<N;i++)if(T[i]==UNBEKANNT)T[i]=REMIS;   // kein erzwungener Gewinn: remis
 return T
}

// Stellung aus der FEN lesen und so drehen, dass Weiß den Bauern auf den Linien a bis d hat.
function lies(fen){
 const [brett,zug]=String(fen||'').trim().split(/\s+/),st={};let r=7,f=0;
 if(!brett||!/^[wb]$/.test(zug||''))return null;
 for(const z of brett){if(z=='/'){r--;f=0}else if(/\d/.test(z))f+=+z;else{if(!'KkPp'.includes(z))return null;if(z in st||r<0||f>7)return null;st[z]=r*8+f;f++}}
 if(!('K' in st&&'k' in st)||('P' in st)==('p' in st))return null;
 const bauer='P' in st?'w':'b',spiegelR=s=>(7-R(s))*8+L(s);
 let wk=st.K,sk=st.k,p=st.P,am=zug=='w'?0:1;
 if(bauer=='b'){wk=spiegelR(st.k);sk=spiegelR(st.K);p=spiegelR(st.p);am=1-am}
 if(R(p)<1||R(p)>6)return null;
 if(L(p)>3){const sp=s=>R(s)*8+7-L(s);wk=sp(wk);sk=sp(sk);p=sp(p)}
 return{bauer,am,wk,sk,p}
}

// Erklärung zum Ergebnis (entscheidet nichts). Schritte des Bauern bis zur Umwandlung, vom Grundfeld aus ein Doppelschritt.
const schritte=p=>R(p)==1?5:7-R(p);
const imQuadrat=(s)=>ab(s.sk,56+L(s.p))<=schritte(s.p)+(s.am==1?1:0);
function schluesselfelder(p){
 const f=L(p),r=R(p);if(f==0)return[49,57];   // Randbauer: b7 und b8
 const reihen=r<=3?[r+2]:r==6?[7]:[r+1,r+2],out=[];
 for(const rr of reihen)for(const ff of[f-1,f,f+1])out.push(rr*8+ff);return out
}
function grund(s,gewinn){
 if(gewinn){if(!imQuadrat(s))return'quadrat';return schluesselfelder(s.p).includes(s.wk)?'schluesselfelder':'opposition'}
 if(L(s.p)==0)return'randbauer';
 return R(s.sk)>R(s.p)&&Math.abs(L(s.sk)-L(s.p))<=1?'opposition':'quadrat'
}
const ENDSPIEL={gewinn:{quadrat:'quadrat',schluesselfelder:'schluesselfelder',opposition:'opposition'},
 remis:{randbauer:'randbauer',opposition:'halten',quadrat:'quadrat'}};

export function kpk(fen){
 const s=lies(fen);if(!s)return null;
 const w=s.wk,k=s.sk;if(w==k||w==s.p||k==s.p||ab(w,k)<=1||s.am==0&&schlaegt(s.p,k))return null;
 TAB||(TAB=rechne());
 const gewinn=TAB[idx(s.am,w,k,s.p)]==GEWINN,ergebnis=gewinn?'gewinn':'remis',g=grund(s,gewinn);
 return{ergebnis,bauer:s.bauer,grund:g,endspiel:ENDSPIEL[ergebnis][g]}
}

// ---------- FR.1 Katalog, Erkennung der Absicht, Abwicklung, Anwendung
// rechne(fen, {alle}) wie in widerlegung.js (übergeben, keine eigene Engine). Rechenweg einer Anwendung:
//   1. Vorrang: widerlegung.urteilKurz (Werte aller Züge vor dem Zug, Nullzug); bei „fehler“ widerlegung.widerlegung. Scheitert der
//      Zug taktisch (die Widerlegung gewinnt Material oder setzt matt), kommt sie zuerst, dann der Satz zur Kontrolle (Blickschule,
//      Frage 4). Ein „fehler“ nur nach der Bewertung, ohne Materialverlust auf dem Brett, hat keinen Vorrang.
//   2. Abwicklung: ab der Stellung nach dem Zug der besten Folge nach, solange der Zug schlägt oder umwandelt oder das Schach eines
//      Schlagzugs pariert (stille Schachs zählen nicht, sonst liefe jede Dauerschach-Folge mit); beim Tausch-Gedanken nimmt der Gegner zuerst auf dem angebotenen Feld (der gewünschte Tausch). Ende beim
//      ersten stillen Zug oder nach ABWICKLUNG_MAX Halbzügen. Dann Endspiel und Ergebnis: König und Bauer gegen König exakt über
//      kpk(), alles andere nach dem Wert der Rechenfunktion (Schwellen in K).
//   Züge in Sätzen als englische SAN wie in widerlegung.js; der Aufrufer übersetzt mit de() aus explain.js.
//   3. Regel prüfen: Endspiel-Regeln vergleichen ihre Vorhersage mit dem Ergebnis der Abwicklung, Zug-Regeln mit dem Abstand des
//      Zugs zum besten (GUT_CP).
import {Chess} from './chess.js';
import * as Wl from './widerlegung.js';
import {SCHRITTE} from './blickschule.js';

export const K={
 ABWICKLUNG_MAX:12, // höchstens so viele Halbzüge der Abwicklung
 GEWINN_CP:200,     // Ende der Abwicklung aus Sicht des Lernenden: ab +2 Bauern gewonnen, ab −2 verloren, dazwischen nicht entschieden
 REMIS_CP:60,       // bis zu diesem Betrag heißt die Stellung „ausgeglichen“
 GUT_CP:50,         // Zug-Regeln: höchstens so weit hinter dem besten Zug ist der Zug gut (wie GLEICH_GUT_CP in widerlegung.js)
 EROEFFNUNG_ZUG:12, // bis zu diesem Zug (Zugnummer der FEN) ist Eröffnung (Bauernraub)
 UNENTWICKELT_MIN:2,// so viele Leichtfiguren noch auf dem Ausgangsfeld: Entwicklung fehlt
 SCHILD_MAX:1,      // höchstens so viele Bauern vor dem König (Nachbarlinien, zwei Reihen): offener König
 RAND_FELDER:4,     // ein Springer am Rand erreicht höchstens so viele Felder
};

// Zwölf Regeln. art: 'rat' = der Zug folgt der Regel („Dein Gedanke“), 'warnung' = der Zug verstößt gegen sie. pruefung:
// 'endspiel' = Vorhersage gegen das Ergebnis der Abwicklung, 'zug' = Abstand zum besten Zug. verweis: Übung aus endspiele.js
// oder Lektion aus lessons.js (Knopf „Weiterüben“), sonst null. vor: Wort für den Satz zur Kontrolle.
export const KATALOG=[
 {id:'figuren-tauschen',titel:'Mit mehr Material Figuren tauschen',art:'rat',pruefung:'endspiel',vor:'dem Tausch',
  regel:'Mit mehr Material lohnt sich oft ein Figurentausch.',
  gilt:'nach dem Tausch der Vorsprung bleibt und das Endspiel gewonnen ist',
  nicht:'der Gegner beim Tauschen Material zurückholt oder das Endspiel trotz Mehrmaterial nicht zu gewinnen ist',
  verweis:{art:'endspiel',id:'sechste'}},
 {id:'bauern-tauschen',titel:'Im Nachteil Bauern tauschen',art:'rat',pruefung:'zug',vor:'dem Tausch',
  regel:'Mit weniger Material hilft dir oft ein Bauerntausch.',
  gilt:'dem Gegner dadurch Bauern zum Gewinnen fehlen und deine Verteidigung hält',
  nicht:'der Tausch einen gefährlichen Freibauern schafft oder dem Gegner entscheidend die Linien öffnet',
  verweis:{art:'endspiel',id:'falscher-laeufer'}},
 {id:'kpk',titel:'König und Bauer gegen König',art:'rat',pruefung:'endspiel',vor:'dem Zug',
  regel:'König und Bauer gegen König gewinnt oft mit einem aktiven König.',
  gilt:'dein König ein Schlüsselfeld erreicht oder der Bauer allein durchläuft',
  nicht:'der andere König den Bauern aufhält oder gegen einen Randbauern die Umwandlungsecke erreicht',
  verweis:{art:'endspiel',id:'opposition'}},
 {id:'quadrat',titel:'Die Quadratregel',art:'rat',pruefung:'endspiel',vor:'dem Zug',
  regel:'Die Quadratregel zeigt, ob der König einen Freibauern allein einholt.',
  gilt:'der Bauer ungehindert läuft, dem König nichts im Weg steht und du das Zugrecht mitzählst',
  nicht:'Bauern oder der andere König ihm den Weg versperren oder ein zweiter Freibauer ihn ablenkt',
  verweis:{art:'endspiel',id:'quadrat'}},
 {id:'turm-mehrbauer',titel:'Turmendspiel mit einem Mehrbauern',art:'rat',pruefung:'endspiel',vor:'dem Zug',
  regel:'Ein Mehrbauer kann im Turmendspiel gewinnen.',
  gilt:'du die Umwandlung erzwingst, etwa mit einer Turmbrücke in der Lucena-Stellung',
  nicht:'der Gegner eine Remisstellung hält, etwa die Philidor-Stellung',
  verweis:{art:'endspiel',id:'lucena'}},
 {id:'ungleiche-laeufer',titel:'Ungleichfarbige Läufer',art:'rat',pruefung:'endspiel',vor:'dem Tausch',
  regel:'Mit ungleichfarbigen Läufern bleibt es oft remis, auch mit Mehrbauern.',
  gilt:'außer Königen und Bauern nur je ein Läufer bleibt und der Verteidiger die Bauern aufhält',
  nicht:'weit getrennte Freibauern die Verteidigung überfordern oder weitere Figuren den Angriff verstärken',
  verweis:{art:'endspiel',id:'ungleiche-laeufer'}},
 {id:'dame-offen',titel:'Dame und offener König',art:'rat',pruefung:'endspiel',vor:'dem Schach',
  regel:'Gegen einen offenen König zählt mit der Dame das Material weniger: Oft rettet ein Dauerschach.',
  gilt:'du immer wieder Schach geben kannst und der König keinen Schutz findet',
  nicht:'der König den Schachs entkommt oder der Gegner den Damentausch erzwingt',
  verweis:null},
 {id:'springer-rand',titel:'Springer am Rand',art:'warnung',pruefung:'zug',vor:'dem Zug',
  regel:'Ein Springer am Rand ist meist schlecht.',
  gilt:'er dort wenig wirkt und keine wichtige Aufgabe erfüllt',
  nicht:'er dort eine wichtige Drohung aufstellt oder etwas Nötiges deckt',
  verweis:{art:'lektion',id:'noah'}},
 {id:'turm-linie',titel:'Turm auf die offene Linie und die siebte Reihe',art:'rat',pruefung:'zug',vor:'dem Zug',
  regel:'Türme gehören auf offene Linien und auf die siebte Reihe.',
  gilt:'der Turm dort eindringen oder Ziele angreifen kann und keine dringendere Aufgabe wartet',
  nicht:'der Turm dort verloren geht oder an anderer Stelle dringend gebraucht wird',
  verweis:{art:'endspiel',id:'kurze-seite'}},
 {id:'bauernraub',titel:'Entwicklung vor Bauernraub',art:'warnung',pruefung:'zug',vor:'dem Schlagen',
  regel:'In der Eröffnung geht Entwicklung vor Bauernraub.',
  gilt:'der Gegner danach mit Tempo entwickelt und angreift',
  nicht:'der Bauer ohne Gefahr zu holen ist',
  verweis:{art:'lektion',id:'blackburne'}},
 {id:'rochade',titel:'Früh rochieren',art:'rat',pruefung:'zug',vor:'der Rochade',
  regel:'Rochiere früh.',
  gilt:'dein König dort sicherer steht und kein wichtiger Zwischenzug nötig ist',
  nicht:'dabei Material verloren geht oder der König in einen Angriff läuft',
  verweis:{art:'lektion',id:'fried-liver'}},
 {id:'schach',titel:'Schach nur mit Zweck',art:'warnung',pruefung:'zug',vor:'dem Schach',
  regel:'Gib Schach nur mit einem Zweck.',
  gilt:'das Schach ein Tempo verliert oder eine stärkere Fortsetzung auslässt',
  nicht:'das Schach Material gewinnt, einen Angriff stärkt, matt setzt oder ein Dauerschach erzwingt',
  verweis:null},
];
export const REGEL=Object.fromEntries(KATALOG.map(r=>[r.id,r]));
// Reihenfolge der Erkennung: die erste passende Zug-Regel ist die Absicht
export const ZUG_REGELN=['figuren-tauschen','bauern-tauschen','dame-offen','quadrat','bauernraub','rochade','turm-linie','springer-rand','schach'];
// Endspiel-Regeln nach dem Material am Ende der Abwicklung
export const END_REGELN=['kpk','turm-mehrbauer','ungleiche-laeufer'];

// Feste Sätze (FR.4 hält docs/faustregeln.md gleich). {regel} usw. aus dem Katalog, Züge und Felder vom Brett.
export const FEST={
 gedanke:'Dein Gedanke: {regel}',
 faustregel:'Dazu gibt es eine Faustregel: {regel}',
 bedingung:'Das gilt, wenn {gilt}, aber nicht, wenn {nicht}.',
 hierAb:'Hier entsteht nach {folge} {endspiel}, {wort}: {grund}',
 hierStill:'Hier entsteht {endspiel}, {wort}: {grund}',
 hierZug:'Hier {wort}: {grund}',
 vorrang:'Der Gedanke war vertretbar, aber vor {vor} steht die Kontrolle. {frage}',
 zugGut:'ist {zug} gut',
 zugTeuer:'kostet {zug} {cp} Bauern gegenüber {best}',
 // Wort zum Ergebnis aus Sicht des Lernenden
 gewinn:'für dich gewonnen',verlust:'für dich verloren',ausgeglichen:'ausgeglichen',besser:'du stehst besser, aber es ist nicht gewonnen',
 schlechter:'du stehst schlechter, aber es ist nicht verloren',
 // Gründe: was hier gilt oder fehlt
 vorsprungBleibt:'Dein Vorsprung bleibt, und das reicht.',
 vorsprungWeg:'Dein Vorsprung ist dabei verloren gegangen.',
 vorsprungReichtNicht:'Der Vorsprung bleibt, reicht hier aber nicht zum Gewinn.',
 kpkGewinn:'Dein König erreicht ein Schlüsselfeld vor dem Bauern.',
 kpkOpposition:'Der andere König hält den Bauern bei bester Verteidigung auf.',
 kpkQuadrat:'Der Bauer läuft dem König davon.',
 kpkEingeholt:'Der König holt den Bauern ein.',
 kpkRandbauer:'Mit dem Randbauern erzwingst du hier keinen Gewinn.',
 quadratStimmt:'Das Quadrat sagt es richtig voraus.',
 quadratTaeuscht:'Das Quadrat täuscht hier, weil andere Bauern oder der König den Weg ändern.',
 lucena:'Nach der Rechnung kannst du den Mehrbauern verwerten.',
 philidor:'Nach der Rechnung hält der Gegner das Turmendspiel remis.',
 turmAbgeschnittenRemis:'Trotz des Mehrbauern hält der Gegner nach der Rechnung remis.',
 turmVorGewinn:'Nach der Rechnung gewinnst du trotz der gegnerischen Verteidigung.',
 laeuferHaelt:'Mit den ungleichfarbigen Läufern hält der Verteidiger.',
 laeuferGewinnt:'Trotz ungleichfarbiger Läufer reicht der Vorsprung hier.',
 dameDauerschach:'Nach der Rechnung hältst du die Stellung trotz des Materialrückstands.',
 dameHaelt:'Nach der Rechnung hältst du die Stellung.',
 dameReichtNicht:'Nach der Rechnung rettet das Damenschach die Stellung nicht.',
 randWenig:'Von {z} aus kann ein Springer höchstens {n} Felder angreifen.',
 randAngriff:'Von {z} aus greift der Springer {art} an.',
 linieOffen:'Die {l}-Linie ist offen.',
 linieSiebte:'Der Turm steht auf der siebten Reihe.',
 linieHalb:'Die {l}-Linie ist nur halb offen.',
 linieAngriff:'Auf {z} wird der Turm angegriffen.',
 raubUnentwickelt:'{n} deiner Leichtfiguren stehen noch auf ihrem Ausgangsfeld.',
 raubSicher:'Der Bauerngewinn hält mit deinen besten Zügen mit.',
 rochadeGut:'Die Rochade hält mit deinen besten Zügen mit.',
 rochadeTeuer:'Die Rochade lässt eine stärkere Fortsetzung aus.',
 schachLeer:'Das Schach lässt eine stärkere Fortsetzung aus.',
 schachZweck:'Das Schach hält mit deinen besten Zügen mit.',
 tauschGut:'Der Bauerntausch hilft dir.',
 tauschSchlecht:'Der Tausch hilft hier dem Gegner.',
 randTrotzdem:'Hier steht der Springer am Rand trotzdem gut.',
 linieAnderswo:'Der Turm wird an anderer Stelle gebraucht.',
 offen:'Die Rechnung ist nicht rechtzeitig fertig geworden.',
};

const anders=f=>f=='w'?'b':'w',WERT={p:1,n:3,b:3,r:5,q:9,k:0};
const fuell=(t,v)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'{'+k+'}');
const fl=q=>q.charCodeAt(0)-97,rg=q=>+q[1]-1,feld=(f,r)=>String.fromCharCode(97+f)+(r+1),dist=(a,b)=>Math.max(Math.abs(fl(a)-fl(b)),Math.abs(rg(a)-rg(b)));
function stuecke(fen){const o=[];for(const [r,z] of fen.split(' ')[0].split('/').entries()){let f=0;for(const c of z){if(/\d/.test(c))f+=+c;else{o.push({q:feld(f,7-r),t:c.toLowerCase(),c:c==c.toUpperCase()?'w':'b'});f++}}}return o}
const zahl=(S,c,t)=>S.filter(s=>s.c==c&&s.t==t).length;
// Materialvorsprung der Seite f in Bauern (Bauer 1, Springer und Läufer 3, Turm 5, Dame 9)
export const material=(fen,f)=>stuecke(fen).reduce((a,s)=>a+(s.c==f?1:-1)*WERT[s.t],0);
const farbe=q=>(fl(q)+rg(q))%2;
// Freibauer: kein gegnerischer Bauer davor auf derselben oder einer Nachbarlinie
function frei(S,s){const v=s.c=='w'?1:-1;return!S.some(o=>o.t=='p'&&o.c!=s.c&&Math.abs(fl(o.q)-fl(s.q))<=1&&(rg(o.q)-rg(s.q))*v>0)}
// Züge des Bauern s bis zur Umwandlung (vom Grundfeld ein Doppelschritt) und sein Umwandlungsfeld
const wegB=s=>{const r=s.c=='w'?rg(s.q):7-rg(s.q);return r==1?5:7-r},zielB=s=>feld(fl(s.q),s.c=='w'?7:0);

// ---------- Endspiel aus dem Material
// -> {art, name}. art: 'kpk' | 'bauern' | 'turm' | 'dame' | 'laeufer-ungleich' | 'laeufer' | 'springer' | 'figuren' | 'koenige'
// Einzahl, Mehrzahl nach „gegen“ (Akkusativ), Mehrzahl nach „mit“ (Dativ): „mit Dame und zwei Türmen gegen Dame und zwei Türme“
const FIGUR={q:['Dame','Damen','Damen'],r:['Turm','Türme','Türmen'],b:['Läufer','Läufer','Läufern'],n:['Springer','Springer','Springern']},ZAHLW=['','ein','zwei','drei','vier'];
const satzFiguren=(S,c,mit=false)=>{const t=['q','r','b','n'].filter(x=>zahl(S,c,x)).map(x=>{const n=zahl(S,c,x);return n==1?FIGUR[x][0]:ZAHLW[n]+' '+FIGUR[x][mit?2:1]});
 return t.length?t.length<2?t[0]:t.slice(0,-1).join(', ')+' und '+t.at(-1):'König'};
export function endspiel(fen){const S=stuecke(fen),F=S.filter(s=>'qrbn'.includes(s.t)),P=S.filter(s=>s.t=='p');
 const sig=c=>['q','r','b','n'].map(t=>zahl(S,c,t)).join('');
 if(!F.length)return!P.length?{art:'koenige',name:'ein Endspiel nur mit den Königen'}:P.length==1?{art:'kpk',name:'König und Bauer gegen König'}:{art:'bauern',name:'ein Bauernendspiel'};
 if(sig('w')==sig('b')){const s=sig('w');
  if(s=='0100')return{art:'turm',name:'ein Turmendspiel'};if(s=='1000')return{art:'dame',name:'ein Damenendspiel'};
  if(s=='0010'){const [a,b]=F;return farbe(a.q)!=farbe(b.q)?{art:'laeufer-ungleich',name:'ein Endspiel mit ungleichfarbigen Läufern'}:{art:'laeufer',name:'ein Läuferendspiel'}}
  if(s=='0001')return{art:'springer',name:'ein Springerendspiel'}}
 return{art:'figuren',name:'eine Stellung mit '+satzFiguren(S,'w',true)+' gegen '+satzFiguren(S,'b')}}

// Ergebnis aus Sicht von ich. cp aus Sicht der Seite am Zug in fen (null: nichts gerechnet). -> {t:'gewinn'|'remis'|'verlust'|'offen', cp, quelle}
export function ergebnisVon(fen,ich,cp){const c=new Chess(fen);
 if(c.isCheckmate())return{t:c.turn()==ich?'verlust':'gewinn',cp:null,quelle:'brett'};
 if(c.isDraw()||c.isStalemate())return{t:'remis',cp:0,quelle:'brett'};
 const k=kpk(fen);if(k){const meins=k.bauer==ich;return{t:k.ergebnis=='remis'?'remis':meins?'gewinn':'verlust',cp:cp==null?null:(c.turn()==ich?cp:-cp)||0,quelle:'kpk',grund:k.grund,endspiel:k.endspiel}}
 if(cp==null)return{t:'offen',cp:null,quelle:null};
 const v=(c.turn()==ich?cp:-cp)||0;return{t:v>=K.GEWINN_CP?'gewinn':v<=-K.GEWINN_CP?'verlust':'remis',cp:v,quelle:'rechne'}}
const wortVon=e=>e.t=='gewinn'?FEST.gewinn:e.t=='verlust'?FEST.verlust:e.cp==null||Math.abs(e.cp)<=K.REMIS_CP?FEST.ausgeglichen:e.cp>0?FEST.besser:FEST.schlechter;

// ---------- Erkennung der Absicht (nur Brett, keine Rechnung)
const START={w:['b1','c1','f1','g1'],b:['b8','c8','f8','g8']};
export const unentwickelt=(fen,f)=>{const S=stuecke(fen);return START[f].filter(q=>S.some(s=>s.q==q&&s.c==f&&'nb'.includes(s.t))).length};
// Bauern vor dem König (Linie des Königs und Nachbarlinien, die zwei Reihen vor ihm)
export function schild(fen,f){const S=stuecke(fen),k=S.find(s=>s.c==f&&s.t=='k'),v=f=='w'?1:-1;
 return S.filter(s=>s.c==f&&s.t=='p'&&Math.abs(fl(s.q)-fl(k.q))<=1&&[1,2].includes((rg(s.q)-rg(k.q))*v)).length}
const nurBauern=S=>S.every(s=>'kp'.includes(s.t));
// FR.5 Eindeutig (nur Brett): Holt der Zug sichtbar Material, meint er eine Taktik und keine Faustregel. -> 'matt' | 'gabel' (die
// gezogene Figur steht sicher und greift mindestens zwei Ziele an: das Schach, gegnerische Figuren (keine Bauern), die ungedeckt oder
// mehr wert sind als sie) | 'schlag' (Schlagzug, auf den nichts legal zurückschlägt, oder eine billigere Figur nimmt eine teurere) | null
const gedeckt=(c,q,f)=>c.attackers(q,f).length>0,nimmt=(c,q)=>c.moves({verbose:true}).some(x=>x.to==q&&x.captured);
function gewinnt(m){const c=new Chess(m.after),ich=m.color,er=anders(ich),A=c.attackers(m.to,er);
 if(m.san.endsWith('#'))return'matt';
 const sicher=A.every(q=>c.get(q).type=='k')&&(!A.length||gedeckt(c,m.to,ich));
 const Z=stuecke(m.after).filter(s=>s.c==er&&'nbrq'.includes(s.t)&&c.attackers(s.q,ich).includes(m.to)&&(WERT[s.t]>WERT[m.piece]||!gedeckt(c,s.q,er)));
 if(sicher&&Z.length+(/\+$/.test(m.san)?1:0)>=2)return'gabel';
 return m.captured&&(WERT[m.captured]>WERT[m.piece]||!nimmt(c,m.to))?'schlag':null}
// Zug-Regeln, die zum Zug passen, in der Reihenfolge ZUG_REGELN -> [{id, ..., eindeutig:true}]. Gemeldet wird eine Absicht nur, wenn
// das Muster eindeutig ist; mit o.alle auch die übrigen mit eindeutig:false und warum (Grund, Liste in docs/faustregeln.md).
export function erkenne(fen,zug,{alle=false}={}){const m=Wl.zug(fen,zug);if(!m)return[];const ich=m.color,er=anders(ich),S=stuecke(fen),N=stuecke(m.after),o=[];
 const vor=material(fen,ich),c=new Chess(m.after),c0=new Chess(fen),schach=/\+$/.test(m.san),g=gewinnt(m),art=q=>c.get(q)?.type;
 const neu=(r,w)=>o.push(w?{...r,eindeutig:false,warum:w}:{...r,eindeutig:true}),taktik=g=='matt'||g=='gabel'?g:null;
 const tausch=Wl.absicht(fen,m.san)?.t=='tausch'||m.captured&&m.captured!='p'&&WERT[m.captured]==WERT[m.piece]&&c.attackers(m.to,er).length>0;
 const bauernTausch=m.piece=='p'&&(m.captured=='p'||!m.captured&&(c.attackers(m.to,er).some(q=>N.find(s=>s.q==q)?.t=='p')||[-1,1].some(d=>{const z=feld(fl(m.to)+d,rg(m.to)+(ich=='w'?1:-1));return fl(m.to)+d>=0&&fl(m.to)+d<8&&N.some(s=>s.q==z&&s.t=='p'&&s.c==er)})));
 // Tausch: eine billigere Figur nimmt die angebotene (kein Tausch), oder nichts kann legal nehmen (etwa gefesselt)
 if(tausch&&vor>=1)neu({id:'figuren-tauschen',a:m.piece,n:vor},taktik||(!m.captured&&c.attackers(m.to,er).some(q=>art(q)!='k'&&WERT[art(q)]<WERT[m.piece])?'billiger'
  :!nimmt(c,m.to)?'nimmtNicht':null));
 // Bauerntausch: greift der Bauer danach eine Figur an oder gibt er Schach, ist das der Zweck
 if(bauernTausch&&vor<=-1)neu({id:'bauern-tauschen',n:-vor},taktik||(schach?'schach':N.some(s=>s.c==er&&'nbrq'.includes(s.t)&&c.attackers(s.q,ich).includes(m.to))?'greift':null));
 // Damenschach: holt es Material, ist es kein Dauerschach-Gedanke
 if(m.piece=='q'&&schach&&vor<=-1&&schild(m.after,er)<=K.SCHILD_MAX)neu({id:'dame-offen',n:-vor},g);
 if(nurBauern(S)){const s=N.find(x=>x.q==m.to);
  // Läufer: ohne Schlagzug (das ist ein Tausch) und ohne den König vor dem Bauern (der sperrt, das Quadrat zählt nicht)
  if(m.piece=='p'&&frei(N,s))neu({id:'quadrat',rolle:'laeufer',z:m.to},m.captured?'tausch':N.some(k=>k.t=='k'&&k.c==er&&fl(k.q)==fl(s.q)&&(rg(k.q)-rg(s.q))*(ich=='w'?1:-1)>0)?'gesperrt':null);
  // Jäger: nur, wenn der König dem Umwandlungsfeld näher kommt
  else if(m.piece=='k'){const P=N.filter(x=>x.t=='p'&&x.c==er&&frei(N,x));if(P.length){const p=P.sort((a,b)=>wegB(a)-wegB(b))[0];
   neu({id:'quadrat',rolle:'jaeger',z:p.q},dist(m.to,zielB(p))<dist(m.from,zielB(p))?null:'weg')}}}
 if(m.captured=='p'&&+fen.split(' ')[5]<=K.EROEFFNUNG_ZUG&&unentwickelt(fen,ich)>=K.UNENTWICKELT_MIN)neu({id:'bauernraub',n:unentwickelt(fen,ich)},taktik||(schach?'schach':null));
 // Rochade: ohne gegnerische Dame ist es ein Endspiel, da gilt „früh rochieren“ nicht
 if(/[kq]/.test(m.flags))neu({id:'rochade'},taktik||(schach?'schach':!N.some(s=>s.c==er&&s.t=='q')?'endspiel':null));
 // Turm: weicht er einem Angriff (billigere Figur oder ungedeckt) auf eine andere Linie aus, ist die Linie nicht der Gedanke
 if(m.piece=='r'&&!m.captured){const P=S.filter(s=>s.t=='p'&&fl(s.q)==fl(m.to)),sieb=rg(m.to)==(ich=='w'?6:1),A0=c0.attackers(m.from,er);
  if(!P.some(s=>s.c==ich)||sieb)neu({id:'turm-linie',l:m.to[0],offen:!P.length,siebte:sieb,z:m.to},taktik||(schach?'schach'
   :m.from[0]!=m.to[0]&&(A0.some(q=>c0.get(q).type!='k'&&WERT[c0.get(q).type]<WERT.r)||A0.length&&!gedeckt(c0,m.from,ich))?'flucht':null))}
 if(m.piece=='n'&&'ah'.includes(m.to[0])&&!m.captured)neu({id:'springer-rand',z:m.to},taktik);
 if(schach&&!o.some(x=>x.eindeutig&&(x.id=='dame-offen'||x.id=='figuren-tauschen')))neu({id:'schach'},g);
 return alle?o:o.filter(x=>x.eindeutig)}
// Endspiel-Regel zur Stellung (nach dem Zug oder am Ende der Abwicklung) aus Sicht von ich -> {id, ...} oder null
export function endRegel(fen,ich){const e=endspiel(fen),n=material(fen,ich);
 if(e.art=='kpk'&&n>0)return{id:'kpk'};
 if(e.art=='turm'&&n==1)return{id:'turm-mehrbauer'};
 if(e.art=='laeufer-ungleich'&&n!=0)return{id:'ungleiche-laeufer',n};
 return null}

// ---------- Abwicklung
async function werte(rechne,fen,alle){let r;try{r=await rechne(fen,{alle})}catch{return null}return Wl.lies(fen,r)}
// fen = Stellung vor dem Zug, zug = Zug des Lernenden. o.tausch: der Gegner nimmt zuerst auf dem Zielfeld (der gewünschte Tausch),
// wenn er dort schlagen kann (dafür Werte aller Züge). -> {fen, zug, uci, ich, schritte:[{fen, san, uci, nach, seite:'ich'|'er', cp, schlag}],
// ende, endspiel:{art, name}, ergebnis:{t, cp, quelle, grund?}, vor, nach (Materialvorsprung vor dem Zug und am Ende), fertig, tiefe}
export async function abwicklung(fen,zug,rechne,o={}){const m=Wl.zug(fen,zug);if(!m)throw new Error('Zug nicht legal: '+zug);
 const ich=m.color,S=[],max=o.max??K.ABWICKLUNG_MAX,angebot=o.tausch&&!m.captured?m.to:null;let f=m.after,w=null,fertig=true,tiefe=null;
 const t=x=>{if(x?.t!=null)tiefe=tiefe==null?x.t:Math.min(tiefe,x.t)};
 for(let i=0;i<max;i++){const c=new Chess(f);if(c.isGameOver())break;
  w=await werte(rechne,f,i==0&&!!angebot);t(w);if(!w?.z.length){w=null;fertig=false;break}
  let e=w.z[0];if(i==0&&angebot){const x=w.z.find(z=>z.uci.slice(2,4)==angebot&&Wl.zug(f,z.uci).captured);if(x)e=x}
  const mv=Wl.zug(f,e.uci);
  if(!(mv.captured||mv.promotion||c.inCheck()&&S.at(-1)?.schlag))break;
  S.push({fen:f,san:mv.san,uci:e.uci,nach:mv.after,seite:mv.color==ich?'ich':'er',cp:e.cp,schlag:!!mv.captured});f=mv.after;w=null}
 if(!w&&fertig&&!new Chess(f).isGameOver()){w=await werte(rechne,f,false);t(w);if(!w?.z.length){w=null;fertig=false}}
 return{fen,zug:m.san,uci:Wl.uci(m),ich,schritte:S,ende:f,endspiel:endspiel(f),ergebnis:ergebnisVon(f,ich,w?w.z[0].cp:null),
  vor:material(fen,ich),nach:material(f,ich),fertig,tiefe}}

// ---------- Regel prüfen
// x = {regel:{id, …aus erkenne/endRegel}, ab (Abwicklung), verlust (cp hinter dem besten Zug), m (chess.js-Zug)}
// -> {gilt: true|false|null (nicht entschieden), grund (Schlüssel in FEST), v (Platzhalter)}. gilt heißt: Was die Regel verspricht,
// tritt hier ein (Tausch: Vorsprung bleibt und gewinnt; KPK und Turmendspiel: gewonnen; ungleiche Läufer: remis; Dame: nicht
// verloren; Quadrat: die Zählung sagt das Ergebnis richtig voraus; Zug-Regeln: Rat befolgt und gut bzw. Warnung missachtet und teuer).
const vorDem=(S,s,k)=>{const v=s.c=='w'?1:-1;return Math.abs(fl(k.q)-fl(s.q))<=1&&(rg(k.q)-rg(s.q))*v>0};
const ART_AKK={p:'einen Bauern',n:'einen Springer',b:'einen Läufer',r:'einen Turm',q:'die Dame',k:'den König'};
const SPR=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
const sprung=q=>SPR.map(([a,b])=>[fl(q)+a,rg(q)+b]).filter(([a,b])=>a>=0&&a<8&&b>=0&&b<8).map(([a,b])=>feld(a,b));
export function pruefe(x){const {regel:r,ab,m}=x,e=ab.ergebnis,ich=ab.ich,er=anders(ich);
 const endOffen=e.t=='offen',zugGut=x.verlust==null?null:x.verlust<=K.GUT_CP,o=(gilt,grund,v={})=>({gilt,grund,v});
 switch(r.id){
  case'figuren-tauschen':if(ab.nach<1)return o(false,'vorsprungWeg');if(endOffen)return o(null,'offen');
   return e.t=='gewinn'?o(true,'vorsprungBleibt'):o(false,'vorsprungReichtNicht');
  case'kpk':{if(e.quelle!='kpk')return o(null,'offen');const g=e.t=='gewinn';
   return o(g,g?(e.grund=='quadrat'?'kpkQuadrat':'kpkGewinn'):{randbauer:'kpkRandbauer',opposition:'kpkOpposition',quadrat:'kpkEingeholt'}[e.grund])}
  case'quadrat':{if(endOffen)return o(null,'offen');const N=stuecke(m.after);let innen;
   if(r.rolle=='laeufer'){const s=N.find(q=>q.q==r.z),k=N.find(q=>q.t=='k'&&q.c==er);innen=dist(k.q,zielB(s))<=wegB(s)+1;   // er ist am Zug
    const gilt=!innen==(e.t=='gewinn');return o(gilt,gilt?'quadratStimmt':'quadratTaeuscht')}
   const s=N.find(q=>q.q==r.z),k=N.find(q=>q.t=='k'&&q.c==ich);innen=dist(k.q,zielB(s))<=wegB(s);     // der Bauer ist am Zug
   const gilt=innen==(e.t!='verlust');return o(gilt,gilt?'quadratStimmt':'quadratTaeuscht')}
  case'turm-mehrbauer':{if(endOffen)return o(null,'offen');const E=stuecke(ab.ende),P=E.filter(q=>q.t=='p'&&q.c==ich&&frei(E,q)).sort((a,b)=>wegB(a)-wegB(b));
   const k=E.find(q=>q.t=='k'&&q.c==er),vor=!P.length||vorDem(E,P[0],k),g=e.t=='gewinn';
   return o(g,vor?(g?'turmVorGewinn':'philidor'):(g?'lucena':'turmAbgeschnittenRemis'))}
  case'ungleiche-laeufer':{if(endOffen)return o(null,'offen');const gilt=e.t=='remis';return o(gilt,gilt?'laeuferHaelt':'laeuferGewinnt')}
  case'dame-offen':{if(endOffen)return o(null,'offen');const gilt=e.t!='verlust';return o(gilt,gilt?(ab.nach<0?'dameDauerschach':'dameHaelt'):'dameReichtNicht')}
 }
 if(zugGut==null)return o(null,'offen');
 const gilt=REGEL[r.id].art=='rat'?zugGut:!zugGut;
 switch(r.id){
  case'bauern-tauschen':return o(gilt,zugGut?'tauschGut':'tauschSchlecht');
  case'springer-rand':{const N=stuecke(m.after),ziel=sprung(r.z).map(q=>N.find(s=>s.q==q&&s.c==er&&s.t!='p')).filter(Boolean).sort((a,b)=>WERT[b.t]-WERT[a.t]);
   if(gilt)return o(true,'randWenig',{z:r.z,n:sprung(r.z).length});return ziel.length?o(false,'randAngriff',{z:r.z,art:ART_AKK[ziel[0].t]}):o(false,'randTrotzdem')}
  case'turm-linie':if(gilt)return o(true,r.siebte?'linieSiebte':r.offen?'linieOffen':'linieHalb',{l:r.l});
   return new Chess(m.after).attackers(r.z,er).length?o(false,'linieAngriff',{z:r.z}):o(false,'linieAnderswo');
  case'bauernraub':return gilt?o(true,'raubUnentwickelt',{n:r.n}):o(false,'raubSicher');
  case'rochade':return o(gilt,gilt?'rochadeGut':'rochadeTeuer');
  case'schach':return o(gilt,gilt?'schachLeer':'schachZweck');
 }
 throw new Error('keine Regel '+r.id)}

// ---------- Anwendung
// Größter Materialgewinn des Angreifers entlang der Zeile pv ab start (kein weiterer Aufruf): an jedem seiner Züge, auf den der
// nächste Zug der Zeile nicht zurückschlägt, die Bilanz aus widerlegung.ergebnis; höchstens FOLGE_MAX Halbzüge, Matt zuerst.
// Eigene Hilfe, weil widerlegung.folge schon beim ersten Gewinn endet (im Pflichtfall nach Dxf5+ mit dem Bauern, vor Txd8+).
// -> {art, n, satz, folge:[SAN]} oder null
export function verlustLinie(start,pv,max=Wl.K.FOLGE_MAX){const c=new Chess(start),a=c.turn(),S=[];let best=null;
 for(let i=0;i<Math.min(max,pv.length);i++){const seite=c.turn()==a?'a':'v',m=Wl.zug(c.fen(),pv[i]);if(!m)break;c.move(m.san);
  S.push({seite,umw:m.promotion,san:m.san});if(seite!='a'||pv[i+1]&&Wl.zug(c.fen(),pv[i+1])?.captured)continue;
  const e=Wl.ergebnis(start,c.fen(),a,S),x={...e,folge:S.map(q=>q.san)};if(e.art=='matt')return x;if(!best||e.n>best.n)best=x}
 return best}
const gross=t=>t[0].toUpperCase()+t.slice(1);
// Drei Sätze zur Regel: Gedanke (bzw. Faustregel), Bedingung, was hier herauskommt und welche Bedingung fehlt.
export function saetze(A){const r=REGEL[A.regel.id],P=A.pruefung,E=A.endPruefung,ab=A.abwicklung;
 const s1=fuell(r.art=='rat'?FEST.gedanke:FEST.faustregel,{regel:r.regel}),s2=fuell(FEST.bedingung,{gilt:r.gilt,nicht:r.nicht});
 // Ein erkanntes Endspiel erklärt genauer als „reicht nicht“ / „reicht“
 const G=E&&['vorsprungBleibt','vorsprungReichtNicht'].includes(P.grund)?E:P,grund=fuell(FEST[G.grund],G.v);
 let s3;
 if(r.pruefung=='endspiel'){const wort=ab.ergebnis.t=='offen'?FEST.offen.replace(/\.$/,'').toLowerCase():wortVon(ab.ergebnis);
  s3=ab.schritte.length?fuell(FEST.hierAb,{folge:ab.schritte.map(s=>s.san).join(' '),endspiel:ab.endspiel.name,wort,grund})
   :fuell(FEST.hierStill,{endspiel:ab.endspiel.name,wort,grund})}
 else{const wort=A.verlust==null?FEST.offen.replace(/\.$/,'').toLowerCase():A.verlust<=K.GUT_CP?fuell(FEST.zugGut,{zug:A.zug}):fuell(FEST.zugTeuer,{zug:A.zug,cp:Wl.bauern(A.verlust),best:A.best.san});
  s3=fuell(FEST.hierZug,{wort,grund})}
 return[s1,s2,s3]}
export const kontrolle=r=>fuell(FEST.vorrang,{vor:REGEL[r].vor,frage:SCHRITTE[3].frage});

// fen = Stellung vor dem Zug, zug = Zug des Lernenden (UCI oder SAN). Ohne passende Regel: regel null.
// -> {fen, zug (SAN), uci, regel:{id, …}|null, absicht:[…alle passenden Zug-Regeln], endRegel:{id}|null, abwicklung, pruefung,
//     endPruefung, verlust, best:{san, uci, cp}|null, vorrang (Widerlegung aus widerlegung.js, dazu verlust = verlustLinie entlang
//     der Zeile des Zugs)|null, kontrolle (Satz)|null,
//     saetze:[drei], text, verweis, fertig}
export async function anwendung(fen,zug,rechne){const m=Wl.zug(fen,zug);if(!m)throw new Error('Zug nicht legal: '+zug);
 const A=erkenne(fen,m.san),R=await Wl.urteilKurz(fen,m.san,rechne);let fertig=R.fertig;
 const verlust=R.best&&R.cp!=null?R.best.cp-R.cp:null;let vorrang=null;
 if(R.urteil?.t=='fehler'){const W=await Wl.widerlegung(fen,m.san,rechne);if(!W.fertig)fertig=false;
  if(W.ergebnis.art!='nichts'){const z=R.w.z.find(e=>e.uci==Wl.uci(m));vorrang={...W,verlust:verlustLinie(m.after,z.pv.slice(1))}}}
 let regel=A[0]??null;
 const ab=await abwicklung(fen,m.san,rechne,{tausch:regel?.id=='figuren-tauschen'||regel?.id=='bauern-tauschen'});if(!ab.fertig)fertig=false;
 const end=endRegel(ab.ende,m.color);if(!regel&&end)regel=end;
 const o={fen,zug:m.san,uci:Wl.uci(m),regel,absicht:A,endRegel:end,abwicklung:ab,verlust,best:R.best,vorrang,fertig};
 if(!regel)return{...o,pruefung:null,endPruefung:null,kontrolle:null,saetze:[],text:'',verweis:null};
 const x={ab,m,verlust},pruefung=pruefe({...x,regel}),endPruefung=end&&end.id!=regel.id?pruefe({...x,regel:end}):null;
 const S=saetze({...o,pruefung,endPruefung}),k=vorrang?kontrolle(regel.id):null;
 const G=endPruefung||pruefung,verweis=G.grund=='philidor'?{art:'endspiel',id:'philidor'}:(end||regel).id=='kpk'&&ab.ergebnis.endspiel?{art:'endspiel',id:ab.ergebnis.endspiel}
  :REGEL[(end||regel).id].verweis??REGEL[regel.id].verweis;
 return{...o,pruefung,endPruefung,kontrolle:k,saetze:S,text:vorrang?k:S.join(' '),verweis}}
