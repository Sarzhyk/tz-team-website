(() => {
  'use strict';
  const root = document.getElementById('tz-reels');
  if (!root) return;
  // Paste the exact public Facebook Reel URLs here after publication.
  const items = [
    {id:'skos', title:['Mały metraż. Duża zmiana.','Невелика площа. Великі зміни.'], desc:['Łazienka pod skosem z prysznicem walk-in, odpływem liniowym i czarną armaturą.','Ванна зі скошеною стелею, душем walk-in, лінійним зливом і чорною сантехнікою.'], facebookUrl:''},
    {id:'wanna', title:['Wanna pod świetlikiem.','Ванна під мансардним вікном.'], desc:['Wolnostojąca wanna, płytki o rysunku drewna i czarne płyty z miedzianymi żyłkami.','Окремостояча ванна, плитка під дерево та чорні плити з мідними прожилками.'], facebookUrl:''},
    {id:'prysznic', title:['Prysznic za szkłem.','Душ за склом.'], desc:['Przeszklona kabina, czarne profile, ciemne płytki i drewniane akcenty.','Скляна душова кабіна, чорні профілі, темна плитка та деревні акценти.'], facebookUrl:''},
    {id:'jasna', title:['Jasna łazienka.','Світла ванна кімната.'], desc:['Jasne płytki, praktyczna półka przy wannie i złota armatura.','Світла плитка, практична полиця біля ванни та золотиста сантехніка.'], facebookUrl:''}
  ];
  const media = id => './assets/reels/' + id;
  const lang = () => document.documentElement.lang === 'uk' ? 1 : 0;
  const tr = (pl,ua) => lang() ? ua : pl;
  const make = (tag, cls, text) => { const n=document.createElement(tag); if(cls)n.className=cls; if(text)n.textContent=text; return n; };
  const track = root.querySelector('.tzr-track');
  const dialog = document.getElementById('tzr-dialog');
  const video = dialog.querySelector('video');
  const name = dialog.querySelector('.tzr-title');
  const description = dialog.querySelector('.tzr-desc');
  const fb = dialog.querySelector('.tzr-facebook');
  const status = dialog.querySelector('.tzr-counter');
  const error = dialog.querySelector('.tzr-error');
  const prev = dialog.querySelector('[data-tzr-prev]');
  const next = dialog.querySelector('[data-tzr-next]');
  const close = dialog.querySelector('[data-tzr-close]');
  const cards = [];
  const nav=root.querySelector('.tzr-arrows');
  nav.classList.replace('tzr-arrows','project-nav');
  const scrollPrev=nav.querySelector('[data-tzr-scroll-prev]'), scrollNext=nav.querySelector('[data-tzr-scroll-next]');
  const arrow='<svg class="ico" aria-hidden="true"><use href="#arrow"/></svg>';
  scrollPrev.innerHTML=arrow;scrollPrev.firstElementChild.style.transform='rotate(180deg)';scrollNext.innerHTML=arrow;
  const index=make('span','tzr-index');index.setAttribute('aria-live','polite');index.style.cssText='display:flex;align-items:center;justify-content:center;gap:4px;min-width:29px;font-size:13.8px;font-weight:400;color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums';
  const number=make('strong','','1');number.style.cssText='font-weight:650;color:var(--accent)';index.append(number,make('span','','/'),make('span','',String(items.length)));nav.insertBefore(index,scrollNext);
  let current=0, opener=null, start=null;
  function localized(el, values){el.dataset.pl=values[0];el.dataset.ua=values[1];el.textContent=values[lang()];}
  function validFB(value){try{const url=new URL(value);return url.protocol==='https:' && (url.hostname==='facebook.com'||url.hostname.endsWith('.facebook.com')||url.hostname==='fb.watch');}catch{return false;}}
  function setLink(link,item){link.hidden=!validFB(item.facebookUrl);if(link.hidden){link.removeAttribute('href');}else{link.href=item.facebookUrl;}}
  items.forEach((item,i)=>{
    const card=make('article','tzr-card');
    const btn=make('button','tzr-cover'); btn.type='button';
    const img=make('img'); img.src=media(item.id)+'.webp';img.loading='lazy';img.decoding='async';img.width=720;img.height=1280;img.alt=item.title[lang()];
    const play=make('span','tzr-play');play.setAttribute('aria-hidden','true');play.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>';
    btn.append(img,play);btn.setAttribute('aria-label',tr('Odtwórz: ','Відтворити: ')+item.title[lang()]);
    const h=make('h4');localized(h,item.title);const p=make('p');localized(p,item.desc);
    const body=make('div','tzr-copy');body.append(h,p);
    const link=make('a','tzr-card-link');link.target='_blank';link.rel='noopener noreferrer';localized(link,['Zobacz na Facebooku ↗','Переглянути у Facebook ↗']);setLink(link,item);body.append(link);
    card.append(btn,body);track.append(card);cards.push({btn,img,link,item});
    btn.addEventListener('click',()=>{opener=btn;current=i;dialog.showModal();load(true);close.focus({preventScroll:true});});
  });
  function refresh(){
    const item=items[current];name.textContent=item.title[lang()];description.textContent=item.desc[lang()];status.textContent=`${current+1} / ${items.length}`;video.setAttribute('aria-label',item.title[lang()]);setLink(fb,item);
    prev.disabled=current===0;next.disabled=current===items.length-1;
    close.setAttribute('aria-label',tr('Zamknij','Закрити'));prev.setAttribute('aria-label',tr('Poprzedni film','Попереднє відео'));next.setAttribute('aria-label',tr('Następny film','Наступне відео'));
    cards.forEach(({btn,img,item})=>{img.alt=item.title[lang()];btn.setAttribute('aria-label',tr('Odtwórz: ','Відтворити: ')+item.title[lang()]);});
    error.textContent=tr('Nie można odtworzyć filmu. Spróbuj ponownie.','Не вдалося відтворити відео. Спробуйте ще раз.');
  }
  function load(autoplay){video.pause();error.hidden=true;const item=items[current];video.poster=media(item.id)+'.webp';video.src=media(item.id)+'.mp4';video.load();refresh();if(autoplay)video.play().catch(()=>{});}
  function move(step){const n=current+step;if(n<0||n>=items.length)return;current=n;load(true);if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&video.animate)video.animate([{opacity:.55,transform:`translateX(${step*12}px)`},{opacity:1,transform:'translateX(0)'}],{duration:160,easing:'ease-out'});}
  close.addEventListener('click',()=>dialog.close());prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  video.addEventListener('error',()=>{if(dialog.open&&video.hasAttribute('src'))error.hidden=false;});
  dialog.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load();if(opener)opener.focus({preventScroll:true});opener=null;});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('keydown',e=>{if(e.target===video)return;if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)){e.preventDefault();move(['ArrowDown','ArrowRight'].includes(e.key)?1:-1);}});
  const stage=dialog.querySelector('.tzr-stage');
  stage.style.touchAction='pan-y';
  stage.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
  stage.addEventListener('touchcancel',()=>{start=null;},{passive:true});
  stage.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)move(dx<0?1:-1);},{passive:true});
  // Allow every card to reach the leading snap position, including the last.
  track.style.gridTemplateColumns='none';
  track.style.paddingRight='0';
  let active=0;
  const cardNodes=Array.from(track.children);
  const tail=make('div');tail.setAttribute('aria-hidden','true');tail.style.cssText='pointer-events:none;min-width:0;';track.append(tail);
  function position(i){return cardNodes[i].offsetLeft-cardNodes[0].offsetLeft;}
  function layout(){const gap=parseFloat(getComputedStyle(track).columnGap)||0;const width=Math.max(0,track.clientWidth-cardNodes[0].offsetWidth-gap);tail.style.width=width+'px';tail.style.display=width>0?'block':'none';tail.style.gridColumn='auto';track.style.gridTemplateColumns=cardNodes.map(()=>cardNodes[0].offsetWidth+'px').concat(width>0?[width+'px']:[]).join(' ');sync();}
  function sync(){let best=Infinity;cardNodes.forEach((_,i)=>{const d=Math.abs(track.scrollLeft-position(i));if(d<best){best=d;active=i;}});number.textContent=String(active+1);scrollPrev.disabled=active===0;scrollNext.disabled=active===items.length-1;}
  function scroll(step){const i=Math.max(0,Math.min(items.length-1,active+step));track.scrollTo({left:position(i),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
  scrollPrev.onclick=()=>scroll(-1);scrollNext.onclick=()=>scroll(1);
  track.addEventListener('scroll',sync,{passive:true});
  // Reset explicit columns before measuring responsive card widths.
  function resize(){track.style.gridTemplateColumns='none';layout();}
  window.addEventListener('resize',resize,{passive:true});resize();
  const onLang=()=>{root.querySelectorAll('[data-pl][data-ua]').forEach(el=>el.textContent=el.dataset[lang()?'ua':'pl']);dialog.querySelectorAll('[data-pl][data-ua]').forEach(el=>el.textContent=el.dataset[lang()?'ua':'pl']);refresh();};
  new MutationObserver(onLang).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  onLang();
})();
