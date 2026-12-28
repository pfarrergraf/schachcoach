// Faustregeln mit Bedingungen (docs/vision-2500/PLAN.md, Abschnitt 16). Reines Modul: kein DOM, kein Speicher, keine eigene
// Engine. Beschreibung: docs/faustregeln.md.
//
// FR.3 König und Bauer gegen König, exakt: kpk(fen) -> {ergebnis:'gewinn'|'remis', bauer:'w'|'b', grund, endspiel} oder null,
// wenn die Stellung nicht genau zwei Könige und einen Bauern hat. „gewinn“ heißt: die Seite mit dem Bauern gewinnt.
// Das Ergebnis kommt aus einer Rückwärtsanalyse über alle Stellungen (beim ersten Aufruf gerechnet, danach im Speicher) und ist
// damit genau, auch bei Patt, Randbauer und Zugzwang. `grund` ist die Erklärung dazu in der Sprache der Endspiele der App und
// entscheidet nichts: 'quadrat' (der König holt den Bauern nicht ein / holt ihn ein), 'schluesselfelder' (der König steht auf
// einem Schlüsselfeld), 'opposition' (die Könige kämpfen um die Schlüsselfelder bzw. der König steht vor dem Bauern),
// 'randbauer' (Randbauer, der König erreicht die Ecke). `endspiel` ist die Kennung der passenden Übung in endspiele.js.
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
