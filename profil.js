// Eigenes Spielerprofil: kommt vom PC (tools/meine.py), wird hier übernommen und getrennt vom Spielstand gespeichert.
// Alles bleibt auf diesem Gerät. Reine Funktionen, bis auf Speicher (localStorage, Schlüssel sc-profil).
import {de,THEME} from './explain.js';
const K='sc-profil',TC={bullet:'Bullet',blitz:'Blitz',rapid:'Schnellschach',klassisch:'Klassisch'},KL={Einsteller:'Figur eingestellt',Drohung:'Drohung übersehen',Taktik:'Taktik verpasst',Zeitnot:'Zeitnot',Schnell:'zu schnell gezogen',Eroeffnung:'Eröffnungsabweichung',Sonst:'sonstiges'};
const key=f=>f.split(' ').slice(0,4).join(' '),pc=x=>Math.round(x)+' %';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let P;
export function profil(){if(P!==undefined)return P;try{P=JSON.parse(localStorage.getItem(K))||null}catch{P=null}return P}
export const loeschen=()=>{P=null;try{localStorage.removeItem(K)}catch{}};
export function pruefen(o){if(!o||typeof o!='object'||o.v!==1||typeof o.stand?.partien!='number'||!Array.isArray(o.fehler)||typeof o.kennzahlen!='object')throw Error('Das ist kein Schachprofil.');
 for(const f of o.fehler)if(typeof f.fen!='string'||typeof f.san!='string')throw Error('Das Profil ist beschädigt.');return o}
// Text aus Datei oder Zwischenablage: reines JSON oder Code „SCP1:…“ (gzip+base64)
export async function lesen(text){const t=String(text).trim();if(t[0]=='{')return pruefen(JSON.parse(t));
 if(!t.startsWith('SCP1:'))throw Error('Das ist weder eine Profildatei noch ein Profilcode.');
 if(typeof DecompressionStream=='undefined')throw Error('Dieses Gerät kann den Code nicht entpacken. Nimm die Datei.');
 const bin=Uint8Array.from(atob(t.slice(5).replace(/\s+/g,'')),c=>c.charCodeAt(0)),s=new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'));
 return pruefen(JSON.parse(await new Response(s).text()))}
export function speichern(o){pruefen(o);localStorage.setItem(K,JSON.stringify(o));P=o}
// Fehlstellungen ins Fehlertraining (S.mist). Doppelte (gleiche Stellung) werden nicht noch einmal aufgenommen.
export function uebernehmen(S,o){let n=0;const have=new Set(S.mist.map(x=>key(x.fen)));
 for(const f of o.fehler){const k=key(f.fen);if(have.has(k))continue;have.add(k);S.mist.push({fen:f.fen,san:f.san,best:f.best,k:f.k,mo:f.mo,next:0,pf:1});n++}return n}
// Hinweis vor einem eigenen Zug in einer Stellung, in der du in deinen Partien oft schlecht gezogen hast
export function hinweis(fen,o=profil()){const h=o?.hinweise?.find(x=>x.k==key(fen));if(!h)return'';
 return`In deinen Partien verlierst du hier oft nach ${de(h.s)} (${h.n} mal gespielt, nur ${h.p} % der Punkte).${h.b?` Versuch lieber ${de(h.b)}.`:''}`}
const md=t=>{const L=esc(t).split('\n'),o=[];let ul=false;const inl=s=>s.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
 for(const l of L){const m=/^\s*[-*] (.*)/.exec(l);if(m){if(!ul){o.push('<ul style="margin:6px 0 6px 18px;padding:0">');ul=true}o.push('<li>'+inl(m[1])+'</li>');continue}if(ul){o.push('</ul>');ul=false}
  const h=/^#{1,6} (.*)/.exec(l);if(h)o.push('<p style="margin:12px 0 4px"><b>'+inl(h[1])+'</b></p>');else if(l.trim())o.push('<p style="margin:6px 0">'+inl(l)+'</p>')}
 if(ul)o.push('</ul>');return o.join('')};
export const markdown=md;
function zahlen(o){const k=o.kennzahlen,rows=[];for(const t of Object.keys(TC)){const a=k[t+'-alle'];if(a)rows.push(`<div class="meter"><span>${TC[t]}</span><i style="--v:${a.punkte}%"></i><span>${pc(a.punkte)}</span></div><p class="soft" style="margin:0 0 10px;font-size:13px">${a.partien.toLocaleString('de')} Partien, ${a.fehlerPro100.toString().replace('.',',')} Fehler je 100 Züge, ${a.einstellerProPartie.toString().replace('.',',')} eingestellte Figuren je Partie</p>`)}return rows.join('')}
function bilanz(o){const b=(o.bilanz||[]).filter(x=>x.n>=15).sort((a,b)=>a.p-b.p).slice(0,4);return b.map(x=>`<p style="margin:6px 0"><b>${esc(x.o)}</b> mit ${x.f=='w'?'Weiß':'Schwarz'}: ${x.n} Partien, ${pc(x.p)} der Punkte${x.pm?`, oft schwach nach ${esc(de(x.pm.s))}`:''}.</p>`).join('')}
function aufgaben(o){const a=o.aufgaben;if(!a?.n)return'';const v=Object.values(a.verknuepfung||{}).filter(x=>x.aufgQuote!=null&&x.verpasst>=3).sort((p,q)=>q.verpasst-p.verpasst).slice(0,3);
 return`<h3 class="sec">Aufgaben und Partien</h3><div class="card"><p style="margin:0">Du löst ${pc(a.q)} deiner ${a.n.toLocaleString('de')} Aufgaben.</p>${v.map(x=>`<p style="margin:8px 0 0">${esc(x.motiv)}: ${pc(x.aufgQuote)} in Aufgaben gelöst, in Partien aber ${x.verpasst} mal verpasst.</p>`).join('')}</div>`}
// Abschnitt für „Fortschritt“ (Wertungen und Fehlerarten) und Übernahme-Knöpfe
export function abschnitt(o=profil()){
 const uebernahme=`<div class="list"><button class="act" id="pfile">Profil übernehmen (Datei)</button><button class="act" id="pcode">Profil übernehmen (Code)</button></div><input id="pdat" type="file" accept=".json,application/json,text/plain" hidden><label for="pcd">Profilcode</label><textarea id="pcd" rows="3" aria-describedby="pm"></textarea><p id="pm" role="status" class="soft" style="margin:8px 16px 0"></p>`;
 if(!o)return`<h3 class="sec">Deine Partien auswerten lassen</h3><p class="soft" style="margin:0 16px 8px">Auf dem PC erstellte Auswertung deiner Lichess-Partien. Sie bleibt auf diesem Gerät.</p>${uebernahme}`;
 const kl=Object.entries(o.kennzahlen['blitz-alle']?.fehlerKlassen||{}).sort((a,b)=>b[1]-a[1]),sum=kl.reduce((a,x)=>a+x[1],0);
 return`<h3 class="sec">Deine Partien</h3><div class="card">${zahlen(o)}<p class="soft" style="margin:0;font-size:13px">${o.stand.partien.toLocaleString('de')} Partien von ${esc(o.stand.von)} bis ${esc(o.stand.bis)}.</p></div>
 ${kl.length?`<h3 class="sec">Fehlerarten im Blitz</h3><div class="card" style="padding-top:8px;padding-bottom:8px">${kl.map(([k,n])=>`<div class="meter"><span>${KL[k]||k}</span><i style="--v:${n/sum*100}%"></i><span>${pc(n/sum*100)}</span></div>`).join('')}</div>`:''}
 ${aufgaben(o)}${o.bericht?`<h3 class="sec">Dein Coachingbericht</h3><div class="card">${md(o.bericht)}</div>`:''}
 ${bilanz(o)?`<h3 class="sec">Eröffnungen mit schwacher Bilanz</h3><div class="card">${bilanz(o)}</div>`:''}
 <h3 class="sec">Auswertung aktualisieren</h3>${uebernahme}<div class="list"><button class="act" id="pdel">Profil entfernen</button></div>`}
// Knöpfe verdrahten. ctx: {S, save, neu} (neu = Seite neu aufbauen)
export function binden(root,{S,save,neu}){const q=s=>root.querySelector(s),m=t=>{const e=q('#pm');if(e){e.textContent='';setTimeout(()=>{e.textContent=t},60)}};if(!q('#pfile')&&!q('#pdel'))return;
 const nimm=async text=>{try{const o=await lesen(text);speichern(o);const n=uebernehmen(S,o);save();neu(`Profil übernommen. ${n} Fehlstellungen liegen im Fehlertraining.`)}catch(e){q('#pcd')?.setAttribute('aria-invalid','true');m(e.message||'Das hat nicht geklappt.')}};
 q('#pfile')?.addEventListener('click',()=>q('#pdat').click());q('#pdat')?.addEventListener('change',async e=>{const f=e.target.files[0];if(f)nimm(await f.text())});
 q('#pcode')?.addEventListener('click',()=>nimm(q('#pcd').value));q('#pdel')?.addEventListener('click',()=>{loeschen();neu('Profil entfernt.')})}
export{key as fenKey,THEME};
