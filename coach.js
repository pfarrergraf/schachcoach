// Begleitcoach: entscheidet aus Bewertungen und Stellungsmerkmalen, ob und was er sagt. Reine Funktionen, ohne Oberfläche.
import {Chess} from './chess.js';
const V={p:1,n:3,b:3,r:5,q:9,k:0};export const key=f=>f.split(' ').slice(0,4).join(' ');
// Stellung -> Lektionszug. Bei Konflikten gewinnt die vertiefte, dann die schon gelernte Lektion.
export function repertoire(LESSONS,rank=()=>0){const R={},M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
 for(const L of [...LESSONS].sort((a,b)=>rank(b)-rank(a)))for(const P of [{line:L.line,at:0},...[].concat(L.alt||[])]){const c=new Chess();L.line.slice(0,P.at).forEach(x=>c.move(M(x)));
  for(const x of P.line){if(typeof x=='object'&&!Array.isArray(x)){const k=L.side+key(c.fen());(R[k]??={L,x,all:new Set}).all.add(x.m)}c.move(M(x))}}
 return R}
export const pieces=c=>c.board().flat().filter(Boolean);
export function endgame(c){const s={w:0,b:0};for(const p of pieces(c))if(p.type!='p')s[p.color]+=V[p.type];return s.w<=13&&s.b<=13}
function passed(P,side){const up=side=='w'?1:-1;return P.filter(p=>p.type=='p'&&p.color==side).some(p=>!P.some(q=>q.type=='p'&&q.color!=side&&Math.abs(q.square.charCodeAt(0)-p.square.charCodeAt(0))<2&&(q.square[1]-p.square[1])*up>0))}
// Hinweise, die nur aus der Stellung folgen, in Reihenfolge ihrer Wichtigkeit
export function planKeys(c,side,e1){const P=pieces(c),my=P.filter(p=>p.color==side),o=[];
 if(e1>=300&&e1<8500){const d=my.reduce((a,p)=>a+V[p.type],0)-P.filter(p=>p.color!=side).reduce((a,p)=>a+V[p.type],0);if(d>=3)o.push('plan_vorteil_material')}
 if(e1<=-300)o.push('plan_nachteil');
 const home=side=='w'?{b1:'n',g1:'n',c1:'b',f1:'b'}:{b8:'n',g8:'n',c8:'b',f8:'b'};if(my.some(p=>home[p.square]==p.type))o.push('plan_figur_zuhause');
 const k=s=>P.find(p=>p.type=='k'&&p.color==s).square.charCodeAt(0)-97,a=k('w'),b=k('b');if((a<=2&&b>=5||b<=2&&a>=5)&&P.filter(p=>p.type=='q').length==2)o.push('plan_ungleiche_rochaden');
 if(my.some(p=>p.type=='r')&&[...'abcdefgh'].some(f=>!P.some(p=>p.square[0]==f&&(p.type=='p'||p.color==side&&'rq'.includes(p.type)))))o.push('plan_offene_linie');
 if(c.turn()==side&&!c.isCheck()&&my.some(p=>'nb'.includes(p.type)&&c.moves({square:p.square}).length<=2))o.push('plan_schlechteste_figur');
 o.push('plan_einstieg','plan_ruhig');return o}
export function endKeys(c,side,e1){const P=pieces(c),n=P.filter(p=>!'kp'.includes(p.type)),o=[];
 if(e1>=500&&!n.some(p=>p.color!=side)&&n.some(p=>p.color==side))o.push('patt_gefahr');
 if(!n.length){if(P.some(p=>p.type=='p'))o.push('endspiel_bauern')}
 else if(n.length==2&&n[0].color!=n[1].color&&n[0].type==n[1].type&&n[0].type!='r')o.push('endspiel_abtausch_warnung');
 if(n.length&&n.every(p=>p.type=='r')&&new Set(n.map(p=>p.color)).size==2)o.push('endspiel_turm');
 if(passed(P,side))o.push('endspiel_freibauer_eigen');return o}
// Wie heikel ist die Stellung vor dem eigenen Zug?  r: beste Züge, thr: Nullzug-Analyse, prev: Bewertung nach dem letzten eigenen Zug
export function critical({r,thr,prev,fen,moves}){const e=i=>r[i]?.cp??-1e4;if(!r[0]||moves<2)return null;
 if(e(0)>8500)return prev!=null&&prev>8500?null:{kind:'chance',key:'chance_matt'};
 if(prev!=null&&e(0)-prev>=150&&e(0)>=100)return{kind:'chance',key:'chance_stufe1'};
 const D=thr?.[0]?thr[0].cp+e(0):0;
 if(D>=200&&e(0)>-600&&(moves<3||e(0)-e(2)>=150)){const u=thr[0].pv[0],p=fen.split(' ');p[1]=p[1]=='w'?'b':'w';p[3]='-';let m=null;try{m=new Chess(p.join(' ')).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{}
  return{kind:'gefahr',key:m&&(m.san.includes('+')||m.san.includes('#')||thr[0].cp>8500)?'gefahr_koenig':m?.captured&&m.captured!='p'?'gefahr_figur_haengt':'gefahr_drohung'}}
 if(e(0)-e(1)>=200&&e(0)>-300&&e(0)<900)return{kind:'einzig',key:'einziger_zug'};
 return null}
export function tipKey(text,san){return/Gabel/.test(text)?'tipp_motiv_gabel':/gewinnt/.test(text)&&san.includes('x')?'tipp_motiv_schlagen':/[+#]/.test(san)?'tipp_motiv_schach':'tipp_motiv_allgemein'}
// Rückblick: bad = [{loss,phase,kind}], crit/solved = kritische Stellen gesamt / allein gelöst
export function summary({bad,crit,solved,help}){const o=[];if(!bad.length)o.push('rueckblick_sauber');
 else{const s=(k)=>{const t={};for(const b of bad)t[b[k]]=(t[b[k]]||0)+Math.min(b.loss,900);return Object.entries(t).sort((a,b)=>b[1]-a[1])[0][0]};o.push('rueckblick_phase_'+s('phase'),'rueckblick_muster_'+s('kind'))}
 let h=help;if(crit>=3){const q=solved/crit;if(q>=.7&&help<2){h++;o.push('hilfe_weniger')}else if(q<.4&&help>0){h--;o.push('hilfe_mehr')}}
 return{keys:o,help:h}}
