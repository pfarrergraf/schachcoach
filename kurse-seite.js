// Die Übersicht kennt nur den kleinen Index, keine Drehbücher und keine Engine.
// Optionale Indexfelder (KF.6): stufe (Kern verständlich ab), merkspruch (Text aus kurse/merksprueche.json).
const ARTEN={eroeffnung:'Eröffnungen',endspiel:'Endspiele',muster:'Muster'},KUERZEL={eroeffnung:'e',endspiel:'n',muster:'m'};
export const STUFEN=[1400,1600,1800,2000,2200,2500];
const STAND={geprueft:'Geprüft',entwurf:'Entwurf',plan:'In Vorbereitung'};
export function kurseAusIndex(daten){
 if(!Array.isArray(daten))throw Error('Kursliste erwartet');
 const ids=new Set;
 return daten.filter(k=>k?.probe!==true).map(k=>{
  if(!k||typeof k.id!=='string'||!/^[enm]-[a-z0-9-]+$/.test(k.id)||ids.has(k.id)||
   !Object.hasOwn(ARTEN,k.art)||k.id[0]!==KUERZEL[k.art]||
   (k.stufe!=null&&!STUFEN.includes(k.stufe))||(k.merkspruch!=null&&typeof k.merkspruch!=='string')||
   !['titel','kurz'].every(s=>typeof k[s]==='string'&&k[s].trim())||!Number.isInteger(k.rang)||k.rang<1)
   throw Error('Ungültiger Kurseintrag');
  ids.add(k.id);return {...k};
 }).sort((a,b)=>a.rang-b.rang||a.id.localeCompare(b.id));
}
// Filter „Deine Stufe“: Kurse, deren Kern bis zu dieser Stufe verständlich ist (ohne Angabe: für alle). Ungültig: kein Filter.
export function stufeAusAdresse(href){const s=Number(new URL(href).searchParams.get('stufe'));return STUFEN.includes(s)?s:null}
export const passtZuStufe=(k,stufe)=>stufe===null||(k.stufe??STUFEN[0])<=stufe;
// Fremde Player und Medien werden auch dann nicht geladen, wenn sie im Index stehen.
export function videoAdresse(adresse,basis){
 if(typeof adresse!=='string'||!adresse.trim())return null;
 try{const b=new URL(basis),u=new URL(adresse,b);
  return /^https?:$/.test(u.protocol)&&u.origin===b.origin&&!u.username&&!u.password&&/\.(mp4|webm|ogv)$/i.test(u.pathname)?u.href:null;
 }catch{return null}
}
export async function zeigeKurse(doc= document,ort=location,laden=fetch){
 const main=doc.querySelector('#inhalt'),titel=doc.querySelector('#titel'),beschreibung=doc.querySelector('#beschreibung');
 const element=(tag,text,klasse)=>{const e=doc.createElement(tag);if(text)e.textContent=text;if(klasse)e.className=klasse;return e};
 const link=(text,href,klasse)=>{const a=element('a',text,klasse);a.href=href;return a};
 const meldung=text=>{const p=element('p',text);p.id='meldung';p.setAttribute('role','status');main.replaceChildren(p);return p};
 try{
  const antwort=await laden('kurse/index.json',{credentials:'omit',mode:'same-origin',redirect:'error'});
  if(!antwort.ok)throw Error('Kursliste nicht erreichbar');
  const kurse=kurseAusIndex(await antwort.json()),id=new URL(ort.href).searchParams.get('k'),stufe=id===null?stufeAusAdresse(ort.href):null;
  const auswahl=id===null?kurse.filter(k=>passtZuStufe(k,stufe)):kurse.filter(k=>k.id===id);
  if(id!==null&&!auswahl.length){
   titel.textContent='Kurs nicht gefunden';doc.title='Kurs nicht gefunden · Schachcoach';
   beschreibung.textContent='Dieser Kurs ist noch nicht in der Übersicht.';
   doc.querySelector('meta[name="description"]').content=beschreibung.textContent;
   meldung('Prüfe die Kursadresse oder wähle einen anderen Kurs.').append(' ',link('Alle Kurse','kurse.html'));
   return;
  }
  main.replaceChildren();
  if(id!==null){const k=auswahl[0];titel.textContent=k.titel;beschreibung.textContent=k.kurz;
   doc.title=k.titel+' · Schachcoach';doc.querySelector('meta[name="description"]').content=k.kurz;
   main.classList.add('einzel');main.append(link('← Alle Kurse','kurse.html','adresse'));
  }else{
   // Filter als einfache Links: jede Auswahl hat eine eigene Adresse und geht ohne Skriptzustand.
   const nav=element('nav',null,'filter');nav.setAttribute('aria-labelledby','filtername');
   const name=element('span','Deine Stufe','filtername');name.id='filtername';nav.append(name);
   for(const s of [null,...STUFEN]){const a=link(s===null?'Alle Stufen':String(s),s===null?'kurse.html':'kurse.html?stufe='+s,'wahl');
    if(s!==null)a.setAttribute('aria-label','Kurse bis Stufe '+s);if(s===stufe)a.setAttribute('aria-current','page');nav.append(a)}
   main.append(nav);
  }
  for(const [art,name]of Object.entries(ARTEN)){
   const liste=auswahl.filter(k=>k.art===art);if(id!==null&&!liste.length)continue;
   const abschnitt=element('section',null,'gruppe'),h=element('h2',name);h.id=art;abschnitt.setAttribute('aria-labelledby',art);abschnitt.append(h);
   const raster=element('div',null,'raster');
   for(const k of liste){
    const karte=element('article',null,'kurs'),kt=element('h3',k.titel);kt.id='kurs-'+k.id;karte.setAttribute('aria-labelledby',kt.id);
    const marken=element('div',null,'marken');marken.append(element('span',Object.hasOwn(STAND,k.stand)?STAND[k.stand]:STAND.plan,'stand'));
    if(k.stufe)marken.append(element('span','ab Stufe '+k.stufe,'stand stufe'));
    karte.append(marken,kt,element('p',k.kurz));
    if(k.merkspruch?.trim()){const m=element('p',null,'merk');m.append(element('strong','Merkspruch: '),k.merkspruch.trim());karte.append(m)}
    const aktionen=element('div',null,'aktionen'),spielen=link('Mitspielen','index.html#kurs='+encodeURIComponent(k.id),'knopf');
    spielen.setAttribute('aria-label',k.titel+': Mitspielen');aktionen.append(spielen);
    if(id===null)aktionen.append(link('Zum Kurs','kurse.html?k='+encodeURIComponent(k.id),'adresse'));
    karte.append(aktionen);
    const adresse=videoAdresse(k.video,ort.href);
    if(adresse){const v=element('video');v.controls=true;v.preload='none';v.playsInline=true;v.setAttribute('aria-label',k.titel+': Kursvideo');v.src=adresse;
     v.append(link('Video öffnen',adresse));karte.append(v)}
    raster.append(karte);
   }
   if(liste.length)abschnitt.append(raster);else abschnitt.append(element('p',stufe===null?'Hier findest du bald die ersten Kurse.':'Für diese Stufe gibt es hier noch keinen Kurs.','leer'));
   main.append(abschnitt);
  }
 }catch{
  meldung('Die Kursübersicht ist gerade nicht verfügbar. Versuch es später erneut.').append(' ',link('Zum Schachcoach','index.html'));
 }finally{main.setAttribute('aria-busy','false')}
}
if(typeof document!=='undefined')zeigeKurse();
