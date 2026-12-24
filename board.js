// Brett: Tippen oder Ziehen, Pfeile, Markierungen, Umwandlung.
import {Chess} from './chess.js';
const NS='http://www.w3.org/2000/svg';
export class Board{
 constructor(el){this.el=el;this.side='w';this.pcs={};this.game=new Chess();this.can=null;this.marks={};this.sel=null;
  el.addEventListener('pointerdown',e=>this.down(e));el.addEventListener('pointermove',e=>this.move(e));el.addEventListener('pointerup',e=>this.up(e));el.addEventListener('pointercancel',()=>this.drop());}
 xy(s){const f=s.charCodeAt(0)-97,r=8-s[1];return this.side=='w'?[f,r]:[7-f,7-r]}
 at(e){const b=this.el.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)/b.width*8),y=Math.floor((e.clientY-b.top)/b.height*8);if(x<0||y<0||x>7||y>7)return null;return this.side=='w'?String.fromCharCode(97+x)+(8-y):String.fromCharCode(104-x)+(y+1)}
 put(d,s){const[x,y]=this.xy(s);d.style.transform=`translate(${x*100}%,${y*100}%)`}
 set(fen,{side=this.side,last=null}={}){
  if(side!=this.side){this.side=side;this.el.querySelectorAll('.co').forEach(n=>n.remove());this.coords=0}
  this.game=new Chess(fen);this.sel=null;const want={};
  for(const row of this.game.board())for(const p of row)if(p)want[p.square]=p.color+p.type.toUpperCase();
  const old=this.pcs,neu={};
  for(const s in want)if(old[s]?.t==want[s]){neu[s]=old[s];delete old[s];delete want[s]}
  for(const s in want){let k=(last&&last.to==s&&old[last.from]?.t==want[s])?last.from:Object.keys(old).find(q=>old[q].t==want[s]);
   if(k){neu[s]=old[k];delete old[k]}else{const d=document.createElement('div');d.className='pc';d.style.backgroundImage=`url(pieces/${want[s]}.svg)`;this.el.append(d);neu[s]={t:want[s],d}}}
  for(const s in old)old[s].d.remove();this.pcs=neu;for(const s in neu)this.put(neu[s].d,s);
  if(!this.coords){this.coords=1;for(let i=0;i<8;i++){const f=this.side=='w'?i:7-i;this.co(String.fromCharCode(97+f)+(this.side=='w'?1:8),String.fromCharCode(97+f),'f');this.co((this.side=='w'?'a':'h')+(f+1),f+1,'')}}
  this.last=last;this.arrows([]);this.hints=[];this.draw()}
 co(s,t,c){const d=document.createElement('div');d.className='co '+c;d.textContent=t;this.el.prepend(d);this.put(d,s)}
 mark(s,c){const d=document.createElement('div');d.className='mk '+c;this.el.prepend(d);this.put(d,s)}
 draw(){this.el.querySelectorAll('.mk').forEach(n=>n.remove());
  if(this.sel)for(const m of this.game.moves({square:this.sel,verbose:true}))this.mark(m.to,m.captured?'cap':'dot');
  for(const s of this.hints||[])this.mark(s,'hint');if(this.sel)this.mark(this.sel,'sel');
  if(this.game.isCheck()){const k=this.game.findPiece({type:'k',color:this.game.turn()})[0];this.mark(k,'check')}
  if(this.last){this.mark(this.last.from,'last');this.mark(this.last.to,'last')}}
 hint(sq){this.hints=[].concat(sq);this.draw()}
 arrows(list){this.el.querySelector('svg')?.remove();if(!list.length)return;const v=document.createElementNS(NS,'svg');v.setAttribute('viewBox','0 0 8 8');
  for(const[a,b,c='#15781b']of list){const[x,y]=this.xy(a),[X,Y]=this.xy(b),l=Math.hypot(X-x,Y-y),ux=(X-x)/l,uy=(Y-y)/l,ex=X+.5-ux*.12,ey=Y+.5-uy*.12,bx=ex-ux*.42,by=ey-uy*.42;
   const p=document.createElementNS(NS,'path');p.setAttribute('d',`M${x+.5+ux*.3-uy*.09} ${y+.5+uy*.3+ux*.09}L${bx-uy*.09} ${by+ux*.09}L${bx-uy*.25} ${by+ux*.25}L${ex} ${ey}L${bx+uy*.25} ${by-ux*.25}L${bx+uy*.09} ${by-ux*.09}L${x+.5+ux*.3+uy*.09} ${y+.5+uy*.3-ux*.09}Z`);p.setAttribute('fill',c);p.setAttribute('opacity','.85');v.append(p)}
  this.el.append(v)}
 mine(s){const p=s&&this.game.get(s);return this.can&&p&&p.color==this.game.turn()&&p.color==this.can}
 down(e){if(e.target.closest('#promo'))return;const s=this.at(e);if(!s||!this.can)return;e.preventDefault();
  if(this.sel&&s!=this.sel&&this.legal(this.sel,s))return this.try(this.sel,s);
  if(this.mine(s)){this.was=this.sel==s;this.sel=s;this.drag={s,x:e.clientX,y:e.clientY,d:this.pcs[s].d};try{this.el.setPointerCapture(e.pointerId)}catch{}}else this.sel=null;this.draw()}
 move(e){const g=this.drag;if(!g||(!g.on&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<6))return;g.on=1;g.d.classList.add('drag');const b=this.el.getBoundingClientRect(),q=b.width/8;g.d.style.transform=`translate(${e.clientX-b.left-q/2}px,${e.clientY-b.top-q*.75}px) scale(1.25)`}
 drop(){const g=this.drag;this.drag=null;if(g){g.d.classList.remove('drag');this.put(g.d,g.s)}}
 up(e){const g=this.drag;if(!g)return;const s=this.at(e);this.drop();if(!g.on){if(this.was){this.sel=null;this.draw()}return}if(s&&s!=g.s&&this.legal(g.s,s))this.try(g.s,s)}
 legal(a,b){return this.game.moves({square:a,verbose:true}).find(m=>m.to==b)}
 async try(a,b){let promotion;if(this.legal(a,b).promotion){promotion=await this.promo();if(!promotion)return}this.sel=null;const g=new Chess(this.game.fen()),m=g.move({from:a,to:b,promotion});this.set(g.fen(),{last:m});this.can=null;tick();this.onmove?.(m)}
 promo(){return new Promise(r=>{const d=document.createElement('div');d.id='promo';d.setAttribute('role','dialog');d.ariaLabel='Umwandeln in';const sh=document.createElement('div'),h=document.createElement('p'),row=document.createElement('div');sh.className='sheet';row.className='pcs';h.textContent='Umwandeln in';
  for(const p of 'QRBN'){const b=document.createElement('button');b.style.backgroundImage=`url(pieces/${this.game.turn()+p}.svg)`;b.ariaLabel={Q:'Dame',R:'Turm',B:'Läufer',N:'Springer'}[p];b.onclick=()=>{d.remove();r(p.toLowerCase())};row.append(b)}
  d.onclick=e=>{if(e.target==d){d.remove();r(null)}};sh.append(h,row);d.append(sh);this.el.append(d)})}
}
let ac;export function tick(){try{ac??=new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(110,t+.05);g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.08);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.09)}catch{}}
