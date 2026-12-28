'use strict';
const slides=DECK.slides.slice(), chapters=DECK.chapters, films=FILMS, diagrams=MODELS.steps;
let extra=null,detailPage=-1;
const isDetail=()=>extra!==null;
const labels4={
tr:['Biraz daha','Derse dön','Ayrıntı','Dinle','Durdur','Kaynak','Temsili anlatım','Kayıtlar ve kaynaklar','Karşılaştır'],
en:['Explore','Back to lesson','Detail','Listen','Stop','Source','Dramatisation','Credits and sources','Compare'],
es:['Explorar','Volver a clase','Detalle','Escuchar','Parar','Fuente','Dramatización','Créditos y fuentes','Comparar'],
fr:['Explorer','Retour au cours','Détail','Écouter','Arrêter','Source','Récit reconstitué','Crédits et sources','Comparer'],
de:['Vertiefen','Zurück zum Vortrag','Detail','Anhören','Stopp','Quelle','Szenische Erzählung','Quellen und Mitwirkende','Vergleichen']};
const audioLab=new Audio();
function enterPage(p,x=null){
 if(detailPage>=0)slides[detailPage]=DECK.slides[detailPage];
 detailPage=-1;extra=null;
 if(Number.isInteger(x)&&DECK.slides[p]?.more?.rows.length){
   detailPage=p;extra=limit(x,0,steps(DECK.slides[p])-1);slides[p]=DECK.slides[p].more;
 }
}
const linkState=(pair,p,k)=>'#'+pair+'/'+(p+1)+'/'+((extra??k)+1)+(isDetail()?'/more/'+(k+1):'');
function parseState(){
 const [pair,a,b,d,f]=location.hash.slice(1).split('/');
 const p=limit((parseInt(a)||1)-1,0,slides.length-1);
 const step=(parseInt(b)||1)-1;
 enterPage(p,d==='more'?step:null);
 return {pair,p,k:limit(isDetail()?(parseInt(f)||1)-1:step,0,steps(slides[p])-1)};
}
function stopSample(){
 audioLab.pause();
 if(audioLab.readyState>0)audioLab.currentTime=0;
 stage.classList.remove('listening')
}
function prepareSample(sound,lang){
 const btn=$('sample');if(!btn)return;
 btn.hidden=!sound;if(!sound)return;
 const w=labels4[lang];
 const update=()=>{
  const muted=audioLab.paused;
  const label=muted?(sound==='listen'?w[8]:w[3]):w[4];
  btn.innerHTML='<b aria-hidden="true">'+(muted?'♫':'■')+'</b><span>'+label+'</span>';
  btn.title=label;btn.setAttribute('aria-label',label);
  stage.classList.toggle('listening',!muted);
 };
 update();
 audioLab.onplay=audioLab.onpause=audioLab.onended=update;
 btn.onclick=()=>{
  if(!audioLab.paused){stopSample();return}
  audioLab.src='sounds/'+sound+'.m4a';
  audioLab.play().catch(()=>{btn.textContent='↻ '+w[3]});
 };
}
window.addEventListener('pagehide',stopSample);
const $=id=>document.getElementById(id);
const stage=$('stage'), box=stage.parentElement, limit=(n,a,b)=>Math.min(b,Math.max(a,n));
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const count=n=>String(n).padStart(2,'0');
const combos=['en-es','tr-es','tr-en','en-de','en-fr','tr-de','tr-fr','es-de','es-fr','de-fr','en','es','tr','de','fr'];
const langNames={en:'English',es:'Español',tr:'Türkçe',de:'Deutsch',fr:'Français'};
const asPair=p=>p.toUpperCase().replace('-',' + ');
const byID=id=>films.find(f=>f.i===id);

const steps=s=>s.rows.length;
const position=(s,k)=>({n:k,text:s.rows[k],frame:null});
function scale() {
 requestAnimationFrame(fitSlide);
 const w=box.clientWidth,h=box.clientHeight;
 stage.style.transform='translate(-50%, -50%) scale('+Math.min(w/1440,h/810)+')';
}
new ResizeObserver(scale).observe(box);scale();
function fit(el,maxHeight,min) {
 if(!el)return;
 let sz=Number.parseFloat(getComputedStyle(el).fontSize);
 while(sz>min && (el.scrollHeight>maxHeight+1||el.scrollWidth>el.clientWidth+1))el.style.fontSize=(sz-=1)+'px';
}
function fitSlide(){
 for(const el of stage.querySelectorAll('.titles,.lex,.thought p'))el.style.fontSize='';
 if(stage.offsetWidth!==1440&&!stage.querySelector('video[data-track]'))return;
 if(stage.querySelector('.reading-slide')){
  const ar=stage.querySelector('.original');
  if(stage.offsetWidth!==1440)return;
  for(const e of [ar,...stage.querySelectorAll('.translation p')])e.style.fontSize='';
  const vault=!!stage.querySelector('.vaultText');fit(ar,vault?294:238,25);
  const columns=Array.from(stage.querySelectorAll('.translation p'));
  for(const e of columns)fit(e,vault?292:356,19);
  const common=Math.min(...columns.map(z=>parseFloat(getComputedStyle(z).fontSize)));
  for(const e of columns)e.style.fontSize=common+'px';
  return;
 }

 const compact=stage.querySelector('.folio');
 const lex=stage.querySelector('.lex');
 if(lex)fit(lex,84,23);
 const h=stage.querySelector('.nameblock'),a=h?.querySelector('.author,.rubric');
 if(h){
  let cap=h.clientHeight-(lex?lex.offsetHeight+22:0);
  for(const x of h.querySelectorAll('.author,.rubric'))cap-=x.offsetHeight+18;
  fit(h.querySelector('.titles'),cap,32);
 }
 const body=stage.querySelector('.thought');
 if(body){
  const ps=Array.from(body.querySelectorAll('p'));
  for(const p of ps)fit(p,compact?(ps.length===1?310:143):p.closest('section').querySelector('strong')?137:183,23);
  const common=Math.min(...ps.map(p=>parseFloat(getComputedStyle(p).fontSize)));
  for(const p of ps)p.style.fontSize=common+'px'
 }
 for(const p of stage.querySelectorAll('.subtitles p'))fit(p,164,21);
}
document.fonts.ready.then(fitSlide);
const repeated=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const mapSVG=MODELS.svg[25];
function diagram(id,index){
 const list=diagrams[id], row=list[index],gold='#f4c878';
 if(row.x) {
  const path=arr=>arr.map(q=>q.x+','+q.y).join(' ');
  return mapSVG.replace('</svg>', '<polyline points="'+path(list)+'" fill="none" stroke="#a59976" stroke-dasharray="5 7" stroke-width="3"/><polyline points="'+path(list.slice(0,index+1))+'" fill="none" stroke="'+gold+'" stroke-width="4"/>'+list.map((p,i)=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="7" stroke="#071827" stroke-width="2" fill="'+(i<=index?gold:'#c8d3cb')+'"/>').join('')+'<circle cx="'+row.x+'" cy="'+row.y+'" r="16" fill="none" stroke="#ffd783" stroke-width="3"/></svg>');
 }
 if(id===45)return MODELS.svg[id].replace('class="astro-rule"','class="astro-rule" transform="rotate('+[-60,-30,0,30,60,120][index]+' 200 200)"');
 if(id===54) {
  const weights=(left,n)=>repeated(n,i=>'<rect x="'+((left?160:600)+(i%4-1.5)*23-10)+'" y="'+(185-Math.floor(i/4)*22)+'" width="20" height="20" rx="3" fill="'+(index===1&&i>=5?'#8e6053':gold)+'"/>');
  return MODELS.svg[id].replace('x + 3 = 8',['x + 3 = 8','x + 3 − 3 = 8 − 3','x = 5'][index]).replace('</svg>','<rect x="114" y="144" width="46" height="61" rx="5" fill="#77c5ca"/><text x="137" y="185" text-anchor="middle" font-size="38" font-family="serif" fill="#102839">x</text>'+(index===2?'':repeated(3,i=>'<rect x="'+(166+i%2*22)+'" y="'+(185-Math.floor(i/2)*22)+'" width="20" height="20" rx="3" fill="'+(index===1?'#8e6053':gold)+'"/>'))+weights(false,index===2?5:8)+'</svg>');
 }
 if(id===23){
  return '<svg viewBox="0 0 440 440"><circle cx="220" cy="220" r="155" fill="none" stroke="#d9b77666" stroke-width="2" stroke-dasharray="6 7"/><image href="rosette.svg" x="151" y="151" width="138" height="138"/>'+repeated(4,i=>'<g transform="rotate('+i*90+' 220 220)"><path d="M318 87l10 20-23-4" stroke="'+gold+'" stroke-width="3" fill="none"/><circle cx="220" cy="65" r="40" fill="'+(index===i?gold:'#11304a')+'" stroke="'+gold+'" stroke-width="2"/><text transform="rotate('+-i*90+' 220 65)" x="220" y="77" text-anchor="middle" font-size="36" fill="'+(index===i?'#102839':gold)+'">'+(i+1)+'</text></g>')+'</svg>';
 }
 const a=[0,.48,.71,.97,1.11],star=i=>[380-320*Math.cos(a[i]*Math.PI),315-272*Math.sin(a[i]*Math.PI)];
 const [x,y]=star(index);
 return '<svg viewBox="0 0 760 460"><defs><radialGradient id="sun"><stop stop-color="#f7c470" stop-opacity=".6"/><stop offset="1" stop-color="#f9c075" stop-opacity="0"/></radialGradient></defs><path d="M60 315A320 272 0 1 1 679 410" stroke="#eac17b99" fill="none" stroke-width="2" stroke-dasharray="8 8"/><path d="M20 315H740" stroke="#a6bfbb" stroke-width="2"/>'+repeated(5,i=>'<circle cx="'+star(i)[0]+'" cy="'+star(i)[1]+'" r="6" fill="#f7db98"/>')+'<circle cx="'+x+'" cy="'+y+'" r="93" fill="url(#sun)"/><circle cx="'+x+'" cy="'+y+'" r="25" fill="'+gold+'"/></svg>';
}
const arabic={14:'کاروان',15:'الجبر',16:'سكّر',17:'قهوة',18:'الكحل',29:'بيت الحكمة',52:'صفر',78:'الكحل',86:'الجبر',130:'الجبر',151:'شكراً'};
const kindLabels={
 account:{tr:'Râvinin hatırası',en:'The narrator’s recollection',es:'Recuerdo del narrador',de:'Erinnerung des Überlieferers',fr:'Souvenir du narrateur'},
 verse:{de:'Koran',fr:'Coran',en:'Qur’an',tr:'Kur’an-ı Kerim',es:'Corán'},
 hadith:{de:'Hadith',fr:'Hadith',en:'Hadith',tr:'Hadis',es:'Hadiz'},
 weak:{de:'Schwache Überlieferungskette',fr:'Chaîne de transmission faible',en:'Weak chain of transmission',tr:'İsnadı zayıf rivayet',es:'Cadena de transmisión débil'}
};
function drawReading(r,langs,p,k){
 const s=slides[p],labels=kindLabels[r.kind],a=langs[0];
 stage.innerHTML='<article class="reading-slide '+(r.kind==='weak'?'is-weak':'')+'">'+
 '<div class="inscription"><img src="rosette.svg" alt=""><a href="'+safe(r.url)+'" target="_blank" rel="noopener">'+safe(r.ref)+' ↗</a><span>'+count(p+1)+' / '+slides.length+'</span></div>'+
 '<div class="original-area"><div class="original" dir="rtl" lang="ar">'+safe(r.ar)+'</div></div>'+
 '<div class="translation">'+langs.map(l=>'<section lang="'+l+'"><div class="code">'+l.toUpperCase()+' &nbsp; · &nbsp; '+safe(labels[l])+'</div><p>'+safe(r[l])+'</p></section>').join('')+'</div>'+
 '<div class="gems">'+repeated(steps(s),j=>'<i class="'+(j===k?'lit':j<k?'past':'')+'"></i>')+'</div></article>';
 readingArt(s,k,langs,r);fitSlide();document.fonts.ready.then(fitSlide);
}

function drawSlide({p,k,pair}){
 stopSample();
 const s=slides[p],langs=pair.split('-'),i=s.id,chapter=chapters[s.ch],r=s.rows[k],art=s.pics[k],l=langs[0],w=labels4[l];
 if(r.ref){drawReading(r,langs,p,k);return}
 const heading=r.heading||s.title,hero=(i===0||!!r.final)&&!isDetail();
 const custom=atelierPanel(r,art)||diagram6(r,langs,art)||illustration5(r,langs,art),map=r.panel||r.quiz||r.zoom||r.diagram||r.orbit||r.experiment||r.model8||r.triad||r.stele,face=/^p[0-9]/.test(art),photo=art.endsWith('.jpg');
 const style=r.panorama?'vista':hero?'cover':map?'chart':r.museum?'folio piece':photo?'photo':face?'folio':r.word||r.listen||r.tale?'object':([2,22,26,37,39,46,77,104,112,115,117,140,149].includes(i)||r.tale)&&!isDetail()?'vista':'object';
 const chapterName=hero?'Konya · Selçuk University':chapter.roman+' &nbsp; / &nbsp; '+safe(chapter.title[l]);
 const source=r.source?'<a class="story-source" target="_blank" rel="noopener noreferrer" href="'+safe(r.source)+'">'+w[5]+' ↗</a>':'';
 const title=langs.map(a=>'<div lang="'+a+'">'+safe(heading[a])+'</div>').join('');
 const word=r.word?'<div class="lex" dir="ltr">'+safe(r.word).split('→').map(v=>'<bdi dir="ltr">'+v.trim()+'</bdi>').join(' <i>→</i> ')+'</div>':'';
 const author=hero?'Dr. Ali Çetinkaya':face&&byID(+art.slice(1).split('.')[0])?byID(+art.slice(1).split('.')[0]).dates:'';
 const rubric=hero&&i===0?{tr:'Bilim, Edebiyat ve Sanat',de:'Wissenschaft, Literatur und Kunst',fr:'Sciences, littérature et arts',en:'Science, Literature & Art',es:'Ciencia, literatura y arte'}[l]:isDetail()?w[2]+' &nbsp; '+(k+1)+' / '+steps(s):'';
 const model=custom||(r.orbit?tusi():r.diagram?'<div class="model">'+diagram(...r.diagram)+'</div>':photo?'<div class="plate"><img src="art/'+art+'" alt=""></div>':'');
 const left=style==='folio'&&[58,72,93,105].includes(i);
 stage.innerHTML='<article class="slide '+style+(r.panel&&/^(star|branch)/.test(r.panel)?' folio starview8':'')+(r.panorama?' foundation8':'')+(r.pen?' reed8':'')+(r.panel?' withArt8 '+(r.panel==='panel'?'wide8':['mirror','bird','tile'].includes(r.panel)?'narrow8':''):'')+(r.condense?' mist':'')+(left?' left':'')+(langs.length===1?' solo':'')+(isDetail()?' extra':'')+'">'+
 '<div class="landscape" style="background-image:url(art/'+art+')"></div><div class="veil"></div>'+model+
 '<div class="mast"><img src="rosette.svg" alt="">Spirit Program<span>'+chapterName+'</span>'+source+'<small>'+count(p+1)+' / '+slides.length+'</small></div>'+
 '<div class="nameblock">'+(rubric?'<div class="rubric">'+rubric+'</div>':'')+'<div class="titles">'+title+'</div>'+word+
 (author?'<div class="author">'+safe(author)+'</div>':'')+'</div>'+
 '<div class="thought">'+langs.map(a=>'<section lang="'+a+'"><div class="code">'+langNames[a]+'</div>'+(r.at?'<strong>'+safe(r.at[a])+'</strong>':'')+'<p>'+safe(r[a])+'</p></section>').join('')+'</div>'+
 (r.sound?'<div class="wave">'+repeated(23,j=>'<i style="--i:'+j+';--n:'+(9+24*Math.abs(Math.sin(j*74)))+'px"></i>')+'</div>':'')+
 '<div class="gems">'+(steps(s)>1?repeated(steps(s),j=>'<i class="'+(j===k?'lit':j<k?'past':'')+'"></i>'):'')+'</div></article>';
 frame6(r,langs);fitSlide();
 const nextArt=s.pics[k+1]||slides[p+1]?.image;
 if(nextArt){let im=new Image();im.src='art/'+nextArt}
}
function scene(f,voice,t){
 return limit(f.timings[voice].filter(n=>n<=t+.015).length-1,0,f[voice].length-1);
}
function renderCaptions(f,voice,pair,t){
 const sub=$('captions'), j=scene(f,voice,t);
 if(!sub)return;
 sub.hidden=false; $('cast').textContent=name7(f,pair.split('-')[0])+'  ·  '+(f.slide7?reel7[pair.split('-')[0]][2]:labels4[pair.split('-')[0]][6]);
 if(sub.hidden){sub.dataset.key='';return;}
 const key=[pair,j,voice].join();
 if(key===sub.dataset.key)return;
 sub.dataset.key=key;
 sub.innerHTML=pair.split('-').map(l=>'<section lang="'+l+'"><b>'+l.toUpperCase()+'</b><p>'+safe(f[l][j])+'</p></section>').join('');
 fitSlide();
}
let blobURL;
function drawFilm(f,voice,pair,muted) {
 stopSample();
 if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null}
 stage.innerHTML='<video playsinline preload="auto" disablepictureinpicture disableremoteplayback></video><div id="cast"></div><div class="subtitles" id="captions"></div>';
 const video=stage.querySelector('video');
 if(f.slide7)video.poster='art/p'+f.i+'.webp';
 video.muted=muted;video.src='films/'+f.i+'-'+voice+'.mp4';
 video.dataset.track=f.i+'-'+voice;
 // Some static servers return the complete file but no HTTP byte ranges.
 if(location.protocol!=='file:')video.addEventListener('loadeddata',async()=>{
  if(video.seekable.length&&video.seekable.end(0)>0)return;
  try{
   const res=await fetch(video.src);
   if(!res.ok)return;
   const data=await res.blob();
   if(!video.isConnected||!video.hasAttribute('src'))return;
   const resume=!video.paused, time=video.currentTime, rate=video.playbackRate;
   blobURL=URL.createObjectURL(data);video.src=blobURL;
   video.playbackRate=rate;video.currentTime=time;
   if(resume)video.play().catch(()=>{});
  }catch{}
 },{once:true});
 renderCaptions(f,voice,pair,0);
 return video;
}
function curtain(visible){
 stage.classList.toggle('curtain',visible);
}
function full(){
 if(document.fullscreenElement)document.exitFullscreen();
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
 else document.documentElement.webkitRequestFullscreen?.();
}
const targetOrigin=location.protocol==='file:'?'*':location.origin;
const validOrigin=e=>e.origin===(location.protocol==='file:'?'null':location.origin);

function tusi(){
 const turn=matchMedia('(prefers-reduced-motion: reduce)').matches?'': '<animateTransform attributeName="transform" type="rotate" from="34" to="394" dur="11s" repeatCount="indefinite"/>';
 const back=turn.replace('from="34" to="394"','from="-68" to="-788"');
 return '<div class="model"><svg viewBox="-280 -204 560 408" fill="none"><circle r="182" fill="#081c2c" stroke="#f1cd8d" stroke-width="2"/><path d="M-182 0H182" stroke="#efca93" stroke-width="2.5" stroke-dasharray="7 5"/><circle r="91" stroke="#a5d3dc55" stroke-dasharray="3 6"/><g transform="rotate(34)">'+turn+'<path d="M0 0H182" stroke="#99cee1"/><circle cx="91" r="91" stroke="#93d6e3" stroke-width="3" fill="#28527055"/><g transform="translate(91 0)"><g transform="rotate(-68)">'+back+'<path d="M0 0H91" stroke="#fbdfab" stroke-width="2.5"/><circle cx="91" r="10" stroke="#ffdb95" fill="#ef9a57" stroke-width="3"/></g><circle r="5" fill="#a4dcea"/></g></g><circle r="4" fill="#fff2dd"/></svg></div>';
}

function findPoint(i,q,lang){
 const s=DECK.slides[i],simple={at:0,deep:0,title:s.title[lang]};
 if(!q)return simple;
 if(/^[0-9]+$/.test(q))return +q===i+1?simple:null;
 const norm=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replaceAll('ı','i');
 const term=norm(q);
 const has=obj=>Object.values(obj||{}).some(x=>typeof x==='string'&&norm(x).includes(term));
 if(has(s.title))return simple;
 for(const deep of [0,1]){
   const rows=deep?s.more.rows:s.rows;
   const at=rows.findIndex(r=>has(r)||has(r.quiz)||has(r.heading)||has(r.at));
   if(at>=0)return {deep,at,title:(rows[at].heading||s.title)[lang]+(deep?' · '+labels4[lang][2]+' '+(at+1):'')};
 }
 return null;
}

// V8 lookup

// Visual studies for the audience and presentation monitors.
const filmMenu={
tr:['Dört ana film','Diğer altı portre','Ayrıntıya git','Babil · Temsili sahne','İştar · Yıldız','Sîn · Hilal','Şamaş · Güneş diski','Mekke'],
en:['Four featured films','Six more portraits','Jump to detail','Babylonia · Reconstruction','Ishtar · Star','Sîn · Crescent','Shamash · Sun disk','Mecca'],
es:['Cuatro cortos principales','Seis retratos más','Ir al detalle','Babilonia · Recreación','Ishtar · Estrella','Sîn · Luna creciente','Shamash · Disco solar','La Meca'],
de:['Vier Hauptfilme','Sechs weitere Porträts','Zum Detail','Babylonien · Rekonstruktion','Ischtar · Stern','Sîn · Mondsichel','Schamasch · Sonnenscheibe','Mekka'],
fr:['Quatre films à découvrir','Six autres portraits','Aller au détail','Babylonie · Reconstitution','Ishtar · Étoile','Sîn · Croissant','Shamash · Disque solaire','La Mecque']};
function makeMenu(lang,render,cls){
 return gallery7(lang,cls.includes('tiles'))+[true,false].map((top,index)=>'<h3 class="reelTitle">'+filmMenu[lang][index]+'</h3><div class="'+cls+(top?' mainFilms':'')+'">'+films.filter(f=>!f.slide7&&!!f.focus===top).map(render).join('')+'</div>').join('');
}
function detailSelect(id,lang,p,k,callback){
 if(!isDetail()||slides[p].rows.length<3)return;
 const b=document.createElement('select');
 const label=(innerWidth<550?'':labels4[lang][2])+' '+(k+1)+'/'+steps(slides[p]);
 b.title=filmMenu[lang][2];b.className='detailPick';b.setAttribute('aria-label',b.title);
 b.add(new Option(label,'',true,true));b.options[0].disabled=true;
 slides[p].rows.forEach((r,j)=>{const name=(r.heading||slides[p].title)[lang];
  const text=r.ref||r[lang]||name;
  b.add(new Option((j+1)+' · '+(r.heading?name+'  /  ':'')+text.slice(0,58)+(text.length>58?'…':''),j))});
 b.onchange=()=>{if(b.value!=='')callback(Number(b.value))};
 $(id).replaceChildren(b);
}
function readingArt(s,k,langs,r){
 const sName=s.pics[k].split('.')[0];
 const ix=['ishtar','sin','shamash'].indexOf(sName);
 const a=stage.firstElementChild;
 if(r.kind==='account')a.classList.add('story8');
 if(s.id===801)a.classList.add('sacred8');
 if(s.id===8)a.classList.add('nightText');
 if(s.id===4)a.classList.add('indigo');
 if(ix<0)return;
 a.classList.add('vaultText','sky'+ix);
 const name=langs.map(l=>'<span lang="'+l+'">'+filmMenu[l][4+ix]+'</span>').join('<i></i>');
 const context=langs.map(l=>'<span lang="'+l+'">'+filmMenu[l][3]+'</span>').join(' &nbsp; / &nbsp; ');
 a.querySelector('.original-area').insertAdjacentHTML('beforeend','<figure class="bas"><img src="art/'+s.pics[k]+'" alt="'+safe(filmMenu[langs[0]][4+ix])+'"><figcaption>'+name+'</figcaption></figure>');
 a.querySelector('.inscription a').insertAdjacentHTML('afterend','<div class="artCredit">'+context+'</div>');
}
function illustration5(r,langs,art){
 const n=langs[0], image=(fn)=>'<image href="art/'+fn+'" width="700" height="392" preserveAspectRatio="xMidYMid slice"/>';
 const svg=(inside)=>'<div class="model study"><svg viewBox="0 0 700 392" role="img" aria-label="'+safe(r[n])+'"><defs><radialGradient id="sun5"><stop stop-color="#fff8af"/><stop offset=".95" stop-color="#ffa247"/><stop offset="1" stop-color="#dd6916"/></radialGradient></defs>'+inside+'</svg></div>';
 if(r.triad)return '<div class="model three">'+['ishtar','sin','shamash'].map((c,i)=>'<div style="background-image:url(art/'+c+'.webp)">'+langs.map(l=>'<b lang="'+l+'">'+filmMenu[l][i+4]+'</b>').join('')+'</div>').join('')+'</div>';
 if(r.model8)return '<div class="model detail8"><img src="art/'+art+'" alt="'+safe(r[langs[0]])+'"></div>';
 if(r.stele)return '<div class="model stele"><img class="stone" src="art/babylon.jpg" alt="Louvre SB 23"><div class="zoomStone"><div class="tablet8">'+(r.reveal8?'<i></i><i></i><i></i>':'')+'</div><small>Meli-Shipak II</small></div></div>';
 if(r.museum)return '<div class="folioPiece"><img alt="'+safe(r[n])+'" src="art/'+art+'"></div>';
 if(r.experiment==='land'){
  let blocks='';
  for(let j=0;j<12;j++){
   const x=j%4,y=Math.floor(j/4);
   const g=x<2?0:y<2?1:2;
   blocks+='<rect class="parcel" x="'+(34+x*158)+'" y="'+(18+y*100)+'" rx="4" width="154" height="96" stroke="#fff5ca" stroke-width="2.3" fill="'+['#208573ad','#d09134bd','#823851d9'][g]+'" style="animation-delay:'+(.1+g*.78)+'s"/>';
  }
  return svg(image(art)+'<rect width="700" height="392" fill="#00231f6b"/>'+blocks+'<path d="M0 334h700v58H0z" fill="#071c22"/>'+['12 × ½ = 6','12 × ⅓ = 4','12 × ⅙ = 2'].map((t,i)=>'<g class="parcel" style="animation-delay:'+(.1+i*.78)+'s"><rect x="'+(49+224*i)+'" y="354" width="18" height="18" fill="'+['#4ec9a4','#edb04f','#db8398'][i]+'"/><text fill="white" x="'+(80+224*i)+'" y="374" font-size="27">'+t+'</text></g>').join(''));
 }
 if(r.experiment==='strings'){
  return svg(image(art)+'<rect width="700" height="392" fill="#051718b8"/>'+[1,2].map((f,i)=>{
   const height=i*147+122;
   let d='';for(let x=0;x<=556;x+=2)d+=(x?' L':'M')+(x+70)+' '+(height-34*Math.sin(x/556*2*Math.PI*f));
   return '<path d="M70 '+height+'h556" stroke="#fff9ed66" stroke-width="1"/><path d="'+d+'" pathLength="1" fill="none" class="traceLine" stroke="'+(i?'#75daca':'#f5c378')+'" stroke-width="4"/><text fill="white" font-size="25" x="70" y="'+(height-54)+'">'+(f*110)+' Hz</text>';
  }).join(''));
 }
 if(r.experiment==='map'){
   const target=langs.map(l=>filmMenu[l][7]).filter((x,i,a)=>a.indexOf(x)===i).join(' · ');
   return '<div class="model direction">'+mapSVG.replace('0 0 1112 470','276 114 462 271').replace('</svg>','<path d="M476 184 Q523 260 553 341" fill="none" stroke="#f4ce81" stroke-width="2.7" pathLength="1" class="traceLine"/><g fill="#f7d388" stroke="#372d21" stroke-width="1.3"><circle cx="476" cy="184" r="4.2"/><circle cx="553" cy="341" r="4.2"/></g><g fill="#fffbee" stroke-linejoin="round" paint-order="stroke" stroke="#001c21" stroke-width="4.5" font-size="16" font-weight="600"><text x="464" y="188" text-anchor="end">Konya</text><text x="563" y="346">'+target+'</text></g></svg>')+'</div>';
 }
 if(r.experiment==='sailing'){
   return svg('<rect width="700" height="392" fill="#103e4c"/>'+repeated(12,i=>'<path d="M0 '+(i*34)+'q44 -17 88 0t88 0t88 0t88 0t88 0t88 0t88 0t88 0" fill="none" stroke="#8fc9d425" stroke-width="1.2"/>')+
   repeated(6,i=>'<g class="wind" stroke="#91c3cd" stroke-width="3" fill="none" style="animation-delay:-'+i*.41+'s" transform="translate('+(73+110*i)+' 32)"><path d="M0 0v50m-8 -10 8 10 8 -10"/></g>')+
   '<path pathLength="1" class="traceLine sail" d="M220 344L487 261L220 178L487 95" fill="none" stroke-width="4" stroke="#ffd279"/>'+repeated(4,i=>'<g transform="translate('+(i%2?487:220)+' '+(344-i*83)+') scale('+(i%2?1:-1)+' 1)"><path d="M-23 6h47l-9 10h-29zM-16 1L7 -30v31z" fill="#fff4d6" stroke="#866e48" stroke-width="1"/></g>'));
 }
 if(r.experiment==='eclipse'){
  return svg('<rect width="700" height="392" fill="#061521"/><g stroke="#f4bf776e" stroke-width="2" fill="none"><path d="M113 100L346 196L624 313M113 292L346 196L624 79"/></g><circle cx="113" cy="196" r="96" fill="url(#sun5)"/><circle cx="83" cy="184" r="96" fill="#061521"/><path d="M346 26V191M346 201V366" stroke="#d7ba7f" stroke-width="7"/><circle cx="346" cy="196" r="4" fill="#ffe4b3"/><g transform="translate(630 196) scale(-.62 -.96)"><circle r="113" fill="#f8d998"/><circle cx="-35" cy="-15" r="113" fill="#061521"/></g><path class="traceLine" d="M195 238L346 196L597 125" pathLength="1" stroke="#ffffcf" stroke-width="3" fill="none"/>');
 }
 return '';
}



// All lesson actions run locally. The public version has no classroom or user identifiers.
const prompts6={
 tr:['Seçiminiz','Doğru yanıt','Birini seçin','Sesleri karşılaştırın','Öğrendiğim ilk kelime','İyiliğe dönüşen bilgi','İrlanda’dan mektup','Yeniden oynat'],
 en:['Your choice','Correct answer','Choose one','Compare the sounds','My first word','Knowledge put to good use','A letter from Ireland','Replay'],
 es:['Tu elección','Respuesta correcta','Elige una opción','Compara los sonidos','Mi primera palabra','Saber para hacer el bien','Una carta de Irlanda','Volver a ver'],
 fr:['Votre choix','Bonne réponse','Faites votre choix','Comparez les sons','Mon premier mot','Le savoir au service des autres','Une lettre d’Irlande','Rejouer'],
 de:['Ihre Wahl','Richtige Antwort','Bitte wählen','Klänge vergleichen','Mein erstes Wort','Mit Wissen Gutes tun','Ein Brief aus Irland','Erneut abspielen']
};
let lastPick=null;
function pickLesson(j) {
 const el=stage.querySelector('[data-vote="'+j+'"]');
 if(!el||el.disabled||document.querySelector('dialog[open]')||document.body.classList.contains('blank'))return;
 lastPick=Number(j);
 if(typeof classroomAdvance==='function') classroomAdvance();
 else if($('next'))$('next').click();
}
stage.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-vote]');
 if(el){ev.preventDefault();pickLesson(el.dataset.vote);return}
 const replay=ev.target.closest('[data-replay]');
 if(replay){const v=replay.querySelector('video');if(v){v.currentTime=0;v.play().catch(()=>{});}}
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.closest('input,select,textarea')||!stage.querySelector('.discovery'))return;
 if(/^[123]$/.test(e.key))pickLesson(+e.key-1);
});
function diagram6(r,langs,art){
 const words=prompts6[langs[0]],label=x=>langs.map(l=>prompts6[l][x]).join(' · ');
 if(r.quiz){
  const done=Number.isInteger(r.answer);
  if(!done)lastPick=null;
  const choices=r.quiz.map((answer,j)=>{
   const right=done&&r.answer===j,miss=done&&!right&&lastPick===j;
   const symbol=right?'✓':miss?'×':String.fromCharCode(65+j);
   return '<button type="button" data-vote="'+j+'" class="'+(right?'correct':miss?'miss':'')+'" '+(done?'disabled':'')+' aria-label="'+safe(answer)+'"><b>'+symbol+'</b><span lang="es">'+safe(answer)+'</span></button>'
  }).join('');
  const artbox=r.blind?(done?'<div class="trio6">'+['v3-hammer','v3-oud','v3-pipes'].map(fn=>'<div style="background-image:url(art/'+fn+'.webp)"></div>').join('')+'</div>':
  '<div class="listen6">'+repeated(3,n=>'<div>'+repeated(22,m=>'<i style="--h:'+(18+64*(.5+.5*Math.sin(m*(.35+n*.08)))*(.51+.49*Math.cos(n*3+m*2.1)))+'%;--t:'+(.055*m)+'s"></i>')+'</div>')+'</div>'):
  art==='maths.webp'?'<img src="art/abacus.webp" alt="105">':'<img alt="" src="art/'+art+'">';
  return '<div class="model discovery"><div class="picture6">'+artbox+'</div><div class="choices6">'+choices+'</div></div>';
 }
 if(r.experiment==='count'){
  return '<div class="model place6"><button type="button" class="rod6" data-replay aria-label="'+words[7]+'"><video class="beads6" aria-hidden="true" poster="art/abacus.webp" src="art/abacus.mp4" muted playsinline preload="none"></video><span aria-hidden="true">↻</span></button><div class="values6"><b>1</b><b>0</b><b>5</b></div></div>'
 }
 if(r.experiment==='name'){
  return '<div class="model lineage6"><b>al-Khwārizmī</b><i>↓</i><b>Algoritmi</b><i>↓</i><b>algorithm</b></div>'
 }
 if(r.experiment==='letter'){
  return '<div class="model gratitude6" lang="en"><small>IRELAND &nbsp; · &nbsp; 1847</small><blockquote>“a worthy example to the other great nations of Europe”</blockquote><div>❖</div></div>'
 }
 if(r.zoom){
  const sets={stars:['0.55 0.435','0.55 0.727'],brass:['0.528 0.575'],clock:['0.47 0.416']};
  return '<div class="model exhibit6 '+r.zoom+'"><img src="art/'+art+'" alt=""><div class="zooms6">'+sets[r.zoom].map((p,j)=>'<div><img src="art/'+art+'" alt="" class="crop6"></div>').join('')+'</div></div>'
 }
 return '';
}
function frame6(r,langs){
 const a=stage.firstElementChild;
 if(r.spirit)a.classList.add(r.final?'entrust6':'dawn6');
 if(r.zoom)a.classList.add('museum6');
 if(r.quiz){
  a.classList.add('quiz6');
  const d=document.createElement('div');d.className='rubric vote6';
  const key=Number.isInteger(r.answer)?1:r.blind?3:2;
  d.textContent=langs.map(l=>prompts6[l][key]).join('  /  ');
  a.querySelector('.nameblock').prepend(d);
 }
 const vid=stage.querySelector('.beads6');
 if(vid&&!window.matchMedia('(prefers-reduced-motion:reduce)').matches){
   vid.muted=true;vid.play().catch(()=>{});
 }
}

// Optional 3D demonstrations. The original reading and slide records are unchanged.
const reel7={
 tr:['Düzenekler nasıl çalışır?', '3B izle', '3B model', 'Slayt', 'Oynat', 'Üç boyutlu filmler'],
 en:['How things work','Watch in 3D','3D model','Slide','Play','3D films'],
 es:['Cómo funcionan los inventos','Ver en 3D','Modelo 3D','Diapositiva','Reproducir','Vídeos 3D'],
 de:['So funktioniert es','3D-Film','3D-Modell','Folie','Abspielen','3D-Filme'],
 fr:['Comment ça marche','Voir en 3D','Modèle 3D','Diapositive','Lire','Films 3D']
};
function mechanism7(p,k){
 const m=films.find(f=>f.slide7===p+1);
 if(!m)return null;
 if(isDetail())return !m.feature8 && k===0 ? m : null;
 return m.step8===k+1 ? m : null;
}
const name7=(f,l)=>f.names?.[l]||f.name;
const voices7=pair=>[...new Set([...pair.split('-'),'tr','en','es','de','fr'])];
function gallery7(lang,desk){
 const w=reel7[lang];
 const titles={
 tr:['Dersin üç filmi','İki ek keşif'],en:['Three films for the lecture','Two further discoveries'],es:['Tres vídeos para la clase','Dos descubrimientos más'],fr:['Trois films pour le cours','Deux découvertes de plus'],de:['Drei Filme zum Vortrag','Zwei weitere Entdeckungen']
 }[lang];
 return [true,false].map((main,i)=>'<h3 class="reelTitle">'+titles[i]+' <span class="length8">'+(main?'01:12':'00:48')+'</span></h3><div class="machines7 '+(main?'core8':'optional8')+'">'+films.filter(f=>f.slide7&&f.feature8===main).map(f=>
 '<button type="button" '+(desk?'data-do="film/'+f.i+'"':'data-film="'+f.i+'"')+'><span class="still7"><img src="art/p'+f.i+'.webp" alt=""><span aria-hidden="true">▶</span></span><span class="caption7"><small>'+w[3]+' '+f.slide7+' &nbsp; · &nbsp; 0:24</small>'+safe(name7(f,lang))+'</span></button>').join('')+'</div>').join('');
}
function badge7(p,k,l){
 const f=mechanism7(p,k);if(!f)return '';
 const w=reel7[l];
 return '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2 22 7.5v9L12 22 2 16.5v-9zM2 7.5 12 13l10-5.5M12 13v9M7 5l10 5.5"/></svg><span>'+w[1]+'</span>'
}

// A contemporary study of recursive ornament. 0 is a single seed.
// For each child, translate 3R/2 in a multiple of 45° and scale by 1/4.
// Descendants live inside discs of radius 2R. Adjacent discs are disjoint,
// and every child disc touches its parent rosette at the outer tip.
function fractalPanel(depth = 0) {
  const d = Math.max(0, Math.min(3, Math.trunc(Number(depth)) || 0));
  const uid = 'shamsa' + d + '-';
  const spin = (count, fn) => Array.from({length:count}, (_, i) =>
    '<g transform="rotate(' + (360*i/count) + ')">' + fn(i) + '</g>').join('');
  const stamp = (id, transform = '') => '<use xlink:href="#'+uid+id+'" transform="'+transform+'"/>';
  const refs = s => s.replaceAll('url(#@', 'url(#' + uid);
  const circle = (r, color, weight) =>
    '<circle cx="0" cy="0" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="'+weight+'"/>';
  const polygon = (r1, r2) => Array.from({length:16}, (_, i) => {
    const angle = i * Math.PI / 8;
    const r = i%2 ? r2 : r1;
    return (i?'L':'M')+(Math.sin(angle)*r).toFixed(4)+','+(-Math.cos(angle)*r).toFixed(4);
  }).join('')+'Z';
  const oct = (r, fill, stroke, weight, ratio = Math.sqrt(2-Math.SQRT2)) =>
    '<path d="'+polygon(r, r*ratio)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+weight+'"/>';
  const little = '<path d="M0 -6 L1.5 -1.5 6 0 1.5 1.5 0 6 -1.5 1.5 -6 0 -1.5 -1.5 Z"/>';
  const flower =
    // The long leaves and the small inset tiles share the same radial grid.
    oct(99.4, '#071d37','#f1cd76',1.1,.651) +
    spin(8, () => '<g transform="rotate(22.5)">'+
      '<path d="M0 -77 L14 -58 0 -34 -14 -58 Z" fill="#063957" stroke="#e9c26b" stroke-width="1.3"/>'+
      '<path d="M0 -73 L9 -58 0 -50 -9 -58 Z" fill="url(#@lapis)" stroke="#e1b766" stroke-width="1"/>'+
      '<path d="M0 -69 L3 -60 0 -55 -3 -60 Z" fill="#8ee6d5"/>'+
      '<circle cy="-81" r="1.3" fill="#ffe5a3"/></g>')+
    oct(93,'#092739','url(#@metal)',3,.635) +
    oct(87,'#156767','#ffebb3',1,.63) +
    spin(8, i => '<path d="M0 -86 L20.9 -50.6 0 -25 -20.9 -50.6 Z" fill="url(#@jade)" stroke="#042c42" stroke-width="1"/>'+
      '<path d="M0 -85 L.1 -28 -20.6 -50.6 Z" fill="#81f9e1" opacity="'+(i%2?'.23':'.14')+'"/>'+
      '<path d="M0 -47 L-9 -56 0 -79 9 -56 Z" fill="#075769" stroke="#e8db94" stroke-width="1"/>'+
      '<path d="M0 -76 L5 -58 0 -54 -5 -58 Z" fill="#85f6e1"/>'+
      '<path d="M0 -75 L0 -55 -4 -58 Z" fill="#42b9ba"/>'+
      '<path d="M0 -89 L0 -93" stroke="#fffad0" stroke-width="1.1"/>'+
      '<rect x="-1.4" y="-51.4" width="2.8" height="2.8" fill="#ffe7a2" transform="rotate(45 0 -50)"/>') +
    spin(8, () => '<g transform="rotate(22.5)">'+
      '<path d="M0 -56 L24 -25 0 -18 -24 -25 Z" fill="url(#@metal)" stroke="#172d36" stroke-width=".9"/>'+
      '<path d="M0 -50 L12 -29 0 -19 -12 -29 Z" fill="url(#@lapis)" stroke="#fff3c6" stroke-width="1.3"/>'+
      '<path d="M0 -46 L4 -32 0 -28 -4 -32 Z" fill="#f3c071"/></g>') +
    oct(45,'url(#@metal)','#15393d',1,.571) +
    oct(38,'url(#@lapis)','#fff3c0',1,.575) +
    spin(8,()=>'<path d="M0 -33 L5 -18 0 -12 -5 -18 Z" fill="#fff0c5" stroke="#cf8d42" stroke-width=".6"/>') +
    oct(17,'#10adac','#f9d38c',1.4,.735)+oct(12,'#063d5e','#fff0bd',1,.6)+
    '<g fill="#fff5bd">'+little+'</g>';
  const corner =
    '<g fill="none" stroke-linejoin="miter">'+
      '<path d="M22 230V49L49 22H279L201 54 132 123 99 202 72 230" stroke="#ac904f" stroke-width=".95"/>'+
      '<path d="M32 159V39H153L87 104Z" fill="#104c6e" stroke="#c7a56b" opacity=".55"/>'+
      '<path d="M38 153V45H147L82 87Z" fill="#117773" stroke="#f4c87c" opacity=".55"/>'+
      '<path d="M22 49L86 49 86 84 49 84 49 22M22 100L100 22 M22 127L127 22M22 154L154 22 M22 181L181 22 M22 208L208 22 M35 22L114 101M22 35L101 114M22 89L74 141M89 22L141 74" stroke="#9ebebe" stroke-width=".7" opacity=".43"/>'+
      '<path d="M22 76L63 34 104 76 63 117Z M22 76H63V117 M63 34V76H104" stroke="#d3b57c" opacity=".72"/>'+
      '<path d="M30 230L45 168 125 87 173 39 230 30" stroke="#d6ba74" stroke-width=".75" opacity=".6"/>'+
      '<path d="M135 60L176 40 152 65 111 84Z M60 135L40 176 65 152 84 111Z" stroke="#b6a578" stroke-width=".7" fill="#198f90" opacity=".74"/>'+
      '<path d="M187 61L137 111 168 71Z M113 141L91 190 100 155Z" fill="url(#@metal)" opacity=".76"/>'+
      '<path d="M35 35L72 54 82 86 53 73Z" stroke="#b99a5e" fill="#0f5266"/>'+
      '<path d="M35 35L72 54 82 86Z" fill="url(#@metal)"/>'+
      '<circle cx="85" cy="85" r="2.3" fill="#eac57f"/>'+
      '<path d="M124 151L119 175 125 204 116 230 103 202Z" fill="#0b807f" stroke="#d2b377" stroke-width=".65"/>'+
      '<path d="M124 151L103 202 116 230Z" fill="#0f4464" stroke="#d2b377" stroke-width=".6"/>'+
      '<path d="M22 230L63 178 55 230 M22 230L55 230 55 220 45 230" stroke="#bd995d" stroke-width=".7" fill="#16446c"/>'+
      '<path d="M55 213L57 199 40 221Z" fill="#cfa45e"/>'+
    '</g>';
  // Recursive references keep the markup small. Each level contains a complete
  // copy of the preceding level centred on each of its eight directions.
  let branch = '<g id="'+uid+'level0">'+stamp('flower')+'</g>';
  for(let j=1; j<=d; ++j) {
    branch += '<g id="'+uid+'level'+j+'">'+
      spin(8,()=>stamp('level'+(j-1),'translate(0 -150) scale(.25)'))+
      stamp('flower')+'</g>';
  }
  return refs('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 720 460" role="img" focusable="false" preserveAspectRatio="xMidYMid meet">'+
    '<defs>'+
    '<radialGradient id="'+uid+'sky" r=".7"><stop stop-color="#104565"/><stop offset=".62" stop-color="#072139"/><stop offset="1" stop-color="#02131f"/></radialGradient>'+
    '<linearGradient id="'+uid+'metal" x1=".12" y1=".08" x2=".85" y2=".91"><stop stop-color="#b97439"/><stop offset=".26" stop-color="#fcd583"/><stop offset=".48" stop-color="#fff7be"/><stop offset=".7" stop-color="#dc9b44"/><stop offset="1" stop-color="#ffeb9c"/></linearGradient>'+
    '<linearGradient id="'+uid+'jade" x2="0" y2="1"><stop stop-color="#68efe6"/><stop offset=".55" stop-color="#0cb8b4"/><stop offset="1" stop-color="#026778"/></linearGradient>'+
    '<linearGradient id="'+uid+'lapis" x2=".25" y2=".95"><stop stop-color="#178bb9"/><stop offset=".52" stop-color="#164997"/><stop offset="1" stop-color="#082471"/></linearGradient>'+
    '<pattern id="'+uid+'tile" width="1" height="1" viewBox="-100 -100 200 200">'+flower+'</pattern>'+
    '<rect id="'+uid+'flower" x="-100" y="-100" width="200" height="200" fill="url(#@tile)"/>'+branch+'</defs>'+
    '<rect width="720" height="460" fill="url(#@sky)"/>'+
    '<rect x="3" y="3" width="714" height="454" stroke="#a3834f" stroke-width=".8" fill="none"/>'+
    '<rect x="6" y="6" width="708" height="448" stroke="#368289" stroke-width=".55" fill="none"/>'+
    ['','translate(720 0) scale(-1 1)','translate(0 460) scale(1 -1)','translate(720 460) scale(-1 -1)'].map(t=>'<g transform="'+t+'">'+corner+'</g>').join('')+
    '<g transform="translate(360 230)">'+
    circle(219,'#7aa7ae',.5) + circle(222.5,'#ba944e',.6) +
    spin(8,()=>'<path fill="none" stroke="#abcfce" opacity=".29" stroke-width=".6" d="M0 -221V-87M0 -109L-77 -77"/>'+
      '<g transform="rotate(22.5)">'+
      '<path d="M0 -218L23 -164 0 -81 -23 -164 Z M0 -218V-81" fill="none" stroke="#e3c47f" opacity=".33" stroke-width=".65"/>'+
      '<path d="M0 -206L4 -186 0 -157 -4 -186 Z" fill="url(#@metal)" opacity=".83"/>'+
      '<circle cy="-150" r="1.7" fill="#eac372"/></g>')+
    stamp('level'+d,'scale(1.08)')+'</g></svg>');
}

// A proportional alif. One vertical diamond diagonal is one unit.
function lessonAlif(){
 const guide=(x,y,scale,offset)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+
 '<path stroke="#92642f" opacity=".68" fill="none" stroke-width="1.2" stroke-dasharray="4 5" d="M-32 0H84M-32 294H84"/>'+
 '<path fill="#131e24" d="M-15 0Q-3 4 9 20L9 28Q29 23 34 12Q35 35 8 38C8 126 15 207 13 247Q12 281 1 294C3 258 -5 156 -10 74L-14 25Q-17 11 -15 0Z"/>'+
 Array.from({length:7},(_,j)=>'<path class="measureDot" style="--wait:'+(j*.155+offset)+'s" fill="#992f21" d="M64 '+(j*42+1)+'l20 20-20 20-20-20Z"/>').join('')+'</g>';
 return '<svg viewBox="0 0 720 415" xmlns="http://www.w3.org/2000/svg">'+
 '<defs><radialGradient id="paperink"><stop stop-color="#fff5d9"/><stop offset="1" stop-color="#e3c793"/></radialGradient></defs>'+
 '<rect width="720" height="415" fill="url(#paperink)"/><g fill="none" stroke="#977342"><rect x="9" y="9" width="702" height="397"/><rect x="14" y="14" width="692" height="387"/>'+
 '<path d="M350 55V186M350 231V360M350 197l11 11-11 11-11-11Z"/></g>'+
 guide(168,134,.5,.1)+guide(485,60,1,1.35)+'</svg>';
}
function atelierPanel(r,fn){
 const panel=r.panel;if(!panel)return '';
 let inner='';
 if(panel==='alif')inner=lessonAlif();
 if(panel==='panel')inner='<img class="wholeWork" src="art/'+fn+'" alt="The Met · 2024.347">';
 if(panel==='mirror')inner='<div class="inkMirror"><img src="art/'+fn+'" alt="The Met · 2024.347"><i></i></div>';
 if(panel==='bird')inner='<div class="plumage"><img src="art/'+fn+'" alt="The Met · 67.266.7.8r"></div>';
 if(panel==='tile')inner='<img class="wholeWork" src="art/'+fn+'" alt="Darb-i Imam">';
 if(panel.startsWith('star')) inner=fractalPanel(+panel.slice(-1)).replace('viewBox="0 0 720 460"','viewBox="106 0 508 460"').replaceAll('xlink:href="#shamsa'+panel.slice(-1)+'-level0"', 'class="rosetteBirth" xlink:href="#shamsa'+panel.slice(-1)+'-level0"');
 if(panel==='branch') inner=fractalPanel(3).replace('viewBox="0 0 720 460"','viewBox="299 13 122 110"');
 return '<div class="model atelier8 '+panel+'">'+inner+'</div>';
}
