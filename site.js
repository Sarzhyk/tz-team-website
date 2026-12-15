const $=id=>document.getElementById(id);let lang='pl',leadEstimate=null,calculator=null;

const brandHome=$('brandHome');
brandHome.addEventListener('contextmenu',e=>e.preventDefault());
brandHome.addEventListener('dragstart',e=>e.preventDefault());
brandHome.addEventListener('click',()=>$('top').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'}));

const tr=(pl,ua)=>lang==='ua'?ua:pl;
const nf=new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2});
const icon=n=>'<svg class="ico" aria-hidden="true"><use href="#'+n+'"/></svg>';

function refreshLead(){
 $('leadAmount').textContent=leadEstimate?leadEstimate.total:'—';
 $('leadScope').textContent=leadEstimate?leadEstimate.scope:'';
}
function leadMessage(){
 if(!leadEstimate)return '';
 return ['Zapytanie o remont — TZ TEAM','Imię: '+$('leadName').value.trim(),'Telefon: '+$('leadPhone').value.trim(),'Miejscowość: '+$('leadCity').value.trim(),...($('leadNotes').value.trim()?['Uwagi: '+$('leadNotes').value.trim()]:[]),'',leadEstimate.msg,...(campaignLine()?['',campaignLine()]:[])].join('\n');
}
function validateLead(){
 if(!leadEstimate)return false;
 const p=$('leadPhone'),digits=p.value.replace(/\D/g,'');
 p.setCustomValidity(digits.length>=7&&digits.length<=15?'':tr('Wpisz prawidłowy numer telefonu.','Введіть коректний номер телефону.'));
 for(const id of ['leadCity'])$(id).setCustomValidity($(id).value.trim()?'':tr('Uzupełnij pole.','Заповніть поле.'));
 return $('leadForm').reportValidity();
}
$('leadClose').addEventListener('click',()=>$('leadDialog').close());
$('leadForm').addEventListener('input',e=>{if(e.target.setCustomValidity)e.target.setCustomValidity('');$('leadStatus').textContent=''});

const leadFiles=$('leadFiles'),leadEndpoint=document.querySelector('meta[name="tz-lead-endpoint"]').content.trim(),leadSitekey=document.querySelector('meta[name="tz-turnstile-sitekey"]').content.trim();
const leadOnline=Boolean(leadEndpoint&&leadSitekey);
$('leadForm').querySelector('.lead-attachments').hidden=!leadOnline;
let leadWidget=null,leadToken='',leadChallengeLoading=false;
function refreshFiles(){
 const files=[...leadFiles.files],size=files.reduce((n,f)=>n+f.size,0);
 const valid=files.length<=5&&size<=10000000&&files.every(f=>/\.(jpe?g|png|webp|pdf)$/i.test(f.name)&&f.size>0);
 leadFiles.setCustomValidity(valid?'':tr('Wybierz maksymalnie 5 plików JPG, PNG, WebP lub PDF (łącznie do 10 MB).','Виберіть до 5 файлів JPG, PNG, WebP або PDF (разом до 10 МБ).'));
 $('leadFileList').textContent=files.map(f=>f.name+' · '+Math.max(1,Math.round(f.size/1024))+' KB').join('\n');$('leadFilesClear').hidden=!files.length;
}
leadFiles.addEventListener('change',()=>{refreshFiles();if(!leadFiles.checkValidity())leadFiles.reportValidity();});
$('leadFilesClear').onclick=()=>{leadFiles.value='';refreshFiles();};
function refreshLeadDelivery(){
 refreshFiles();
 if(leadOnline){
  $('leadAttachHint').textContent=tr('Załączniki zostaną wysłane wraz z zapytaniem.','Вкладення будуть надіслані разом із заявкою.');
  $('leadDeliveryInfo').textContent=tr('Dane i załączniki zostaną przekazane firmie w celu przygotowania wyceny.','Дані та вкладення будуть передані компанії для підготовки кошторису.');
  $('leadForm').querySelector('button[type="submit"] span').textContent=tr('Wyślij zapytanie','Надіслати заявку');
 }
}
function prepareLeadChallenge(){
 if(!leadOnline||leadChallengeLoading||leadWidget!==null)return;
 $('leadChallenge').hidden=false;leadChallengeLoading=true;
 const render=()=>{leadChallengeLoading=false;leadWidget=window.turnstile.render('#leadChallenge',{sitekey:leadSitekey,action:'estimate',theme:'dark',callback:t=>{leadToken=t;},'expired-callback':()=>{leadToken='';},'error-callback':()=>{leadToken='';}});};
 if(window.turnstile){render();return;}
 const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=render;script.onerror=()=>{leadChallengeLoading=false;leadToken='';script.remove();$('leadStatus').textContent=tr('Nie udało się załadować weryfikacji. Spróbuj ponownie.','Не вдалося завантажити перевірку. Спробуйте ще раз.');};document.head.append(script);
}

$('leadForm').addEventListener('submit',async e=>{
 e.preventDefault();refreshFiles();if(!validateLead())return;const files=[...leadFiles.files],body=leadMessage();
 if(!leadOnline){
  const text=body+(files.length?'\n\nPlanowane załączniki (dodaj ręcznie):\n'+files.map(f=>f.name).join('\n'):'');
  trackSite('EmailInquiryOpened','email_inquiry_opened',true);
  $('leadStatus').textContent=files.length?tr('Otwieramy pocztę. Dodaj wybrane pliki ręcznie do wiadomości przed wysłaniem.','Відкриваємо пошту. Прикріпіть вибрані файли вручну перед надсиланням.'):tr('Potwierdź wysłanie w swojej poczcie.','Підтвердьте надсилання у своїй пошті.');
  location.href='mailto:tzteam.pl@gmail.com?subject='+encodeURIComponent('Zapytanie o remont — TZ TEAM')+'&body='+encodeURIComponent(text);return;
 }
 if(!leadToken){prepareLeadChallenge();$('leadStatus').textContent=tr('Dokończ weryfikację i spróbuj ponownie.','Завершіть перевірку та спробуйте ще раз.');return;}
 const payload=new FormData();payload.append('message',body);payload.append('token',leadToken);for(const f of files)payload.append('files',f,f.name);
 const submit=$('leadForm').querySelector('button[type="submit"]');submit.disabled=true;$('leadStatus').textContent=tr('Wysyłanie…','Надсилання…');
 try{const result=await fetch(leadEndpoint,{method:'POST',body:payload});const data=await result.json();if(!result.ok||data.ok!==true)throw Error('send');$('leadStatus').textContent=tr('Zapytanie zostało przyjęte do wysłania.','Заявку прийнято до надсилання.');trackSite('Lead','generate_lead');$('leadForm').reset();refreshFiles();}
 catch(e){$('leadStatus').textContent=tr('Nie udało się wysłać zapytania. Spróbuj ponownie.','Не вдалося надіслати заявку. Спробуйте ще раз.');}
 finally{submit.disabled=false;leadToken='';if(leadWidget!==null&&window.turnstile)window.turnstile.reset(leadWidget);}
});




function closeLangMenu(){ $('langMenu').hidden=true;$('langTrigger').setAttribute('aria-expanded','false'); }
function setLang(l){l=l==='ua'?'ua':'pl';try{localStorage.setItem('tz-lang',l)}catch(e){}lang=l;document.documentElement.lang=l==='ua'?'uk':'pl';document.querySelectorAll('[data-pl][data-ua]').forEach(e=>e.textContent=e.dataset[l]||e.dataset.pl);for(const key of ['pl','ua'])$(key).setAttribute('aria-pressed',String(key===l));$('langCurrent').textContent=l==='ua'?'UKR':'PL';for(const id of ['langSwitch','langTrigger','langMenu'])$(id).setAttribute('aria-label',tr('Wybierz język','Обрати мову'));closeLangMenu();document.title=tr('TZ TEAM — Remonty i wykończenia wnętrz | Warszawa','TZ TEAM — Ремонт та оздоблення | Варшава');calculator?.setLanguage(lang);refreshLeadDelivery();if($('photoDialog').open)renderPhoto(photoCurrent);updateProcessButton();}
$('langTrigger').onclick=()=>{const open=$('langMenu').hidden;$('langMenu').hidden=!open;$('langTrigger').setAttribute('aria-expanded',String(open));};
for(const key of ['pl','ua'])$(key).onclick=()=>{setLang(key);$('langTrigger').focus();};
document.addEventListener('click',e=>{if(!$('langSwitch').contains(e.target))closeLangMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('langMenu').hidden){closeLangMenu();$('langTrigger').focus();}});

// Native horizontal portfolio carousel, grouped photo viewer.
const projectData=[{"p":"Jasna łazienka ze złotymi akcentami","u":"Світла ванна із золотистими акцентами","dp":"Płytki imitujące marmur, ciepła faktura drewna i złota armatura tworzą eleganckie, spójne wnętrze.","du":"Плитка під мармур, тепла текстура дерева та золотиста сантехніка створюють елегантний, цілісний інтер’єр.","photos":["./assets/portfolio-white-detail-1.svg","./assets/portfolio-white-detail-2.svg","./assets/portfolio-white-detail-3.svg","./assets/tz-process-loop.mp4"],"preview":false,"facebookUrl":""},{"p":"Łazienka w czerni i drewnie","u":"Ванна кімната в чорних тонах і дереві","dp":"Nowoczesna łazienka z płytkami imitującymi czarny marmur ze złotymi żyłkami i ciepłą strukturą drewna. Całość uzupełniają kontrastowa ceramika sanitarna, podwieszane meble i dekoracyjne oświetlenie.","du":"Сучасна ванна кімната з плиткою під чорний мармур із золотистими прожилками та теплою текстурою дерева. Інтер’єр доповнюють контрастна сантехніка, підвісні меблі та декоративне освітлення.","photos":["./assets/portfolio-7112.jpg","./assets/portfolio-7113.jpg"],"preview":false,"facebookUrl":""},{"p":"Łazienka z ciemnym kamieniem","u":"Ванна кімната з темним каменем","dp":"Elegancka łazienka z płytkami imitującymi ciemny kamień, jasną podłogą i przeszkloną kabiną prysznicową. Drewniane akcenty, czarna ceramika i podświetlane lustro tworzą spójne wnętrze.","du":"Елегантна ванна кімната з плиткою під темний камінь, світлою підлогою та скляною душовою кабіною. Деревні акценти, чорна сантехніка та підсвічування дзеркала створюють цілісний інтер’єр.","photos":["./assets/portfolio-7625.jpg","./assets/portfolio-7626.jpg"],"preview":false,"facebookUrl":""}];
const track=$('projectTrack'),projectCards=[...track.querySelectorAll('.project-card')];
track.addEventListener('portfolio:updated',()=>{projectCards.splice(0,projectCards.length,...track.querySelectorAll('.project-card'));renderedProject=-1;queueProjectSync();});
const processVideo=$('processVideo'),processAlt=$('processAlt'),processToggle=$('processToggle'),processCard=$('processCard');
const processReduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let processVisible=false,processPausedByUser=false,processFallback=false;
function updateProcessButton(){
 processToggle.setAttribute('aria-label',tr('Powiększ film','Збільшити відео'));
 processToggle.innerHTML='<svg class="ico" aria-hidden="true"><use href="#portfolio-expand"/></svg>';
}
function pauseProcess(){processVideo.pause();processAlt.pause()}
function playProcess(){
 if(!processVideo.getAttribute('src')){processVideo.preload='auto';processVideo.src=processVideo.dataset.src;}
 for(const video of [processVideo]){
  video.muted=true;video.defaultMuted=true;video.defaultPlaybackRate=processFallback?1.15:1;video.playbackRate=processFallback?1.15:1;
  video.play().catch(()=>{if(video===processVideo&&!video.error){updateProcessButton();processToggle.classList.add('needs-play')}});
 }
}
function syncProcessPlayback(){
 if(processVisible&&!document.hidden&&!processReduced.matches&&!navigator.connection?.saveData&&!processPausedByUser&&!$('photoDialog').open&&!$('tzr-dialog').open)playProcess();
 else pauseProcess();
}
processVideo.addEventListener('error',()=>{
 if(processFallback){processToggle.classList.add('needs-play');return;}
 processFallback=true;
 processVideo.parentElement.classList.remove('is-fallback');
 processAlt.hidden=true;
 processVideo.src=processVideo.dataset.fallback;
 if(processVisible&&!document.hidden&&!processPausedByUser&&!processReduced.matches&&!$('photoDialog').open&&!$('tzr-dialog').open)playProcess();
});
processVideo.addEventListener('loadedmetadata',()=>{processVideo.playbackRate=processFallback?1.15:1});
processAlt.addEventListener('loadedmetadata',()=>{processAlt.playbackRate=1.15;if(Number.isFinite(processAlt.duration)&&processAlt.duration>1)processAlt.currentTime=processAlt.duration*.5});
processVideo.addEventListener('play',()=>{processToggle.classList.remove('needs-play');updateProcessButton()});
processVideo.addEventListener('pause',updateProcessButton);
processToggle.addEventListener('click',pauseProcess);
// Load the muted preview shortly before it enters view; pause offscreen.
if('IntersectionObserver' in window){
 const preloadObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){if(!processReduced.matches&&!navigator.connection?.saveData&&!processVideo.getAttribute('src')){processVideo.preload='metadata';processVideo.src=processVideo.dataset.src;}preloadObserver.disconnect();}},{rootMargin:'300px'});
 preloadObserver.observe(processCard);
 const playbackObserver=new IntersectionObserver(entries=>{for(const entry of entries){processVisible=entry.isIntersecting&&entry.intersectionRatio>=.15;syncProcessPlayback();}},{threshold:[0,.15]});
 playbackObserver.observe(processVideo.parentElement);
}else{processVisible=true;syncProcessPlayback();}
document.addEventListener('visibilitychange',syncProcessPlayback);
$('tzr-dialog').addEventListener('close',syncProcessPlayback);
processReduced.addEventListener?.('change',syncProcessPlayback);


let projectCurrent=0,photoProject=0,photoCurrent=0;
function moveGallery(delta){
 const next=photoCurrent+delta,count=projectData[photoProject].photos.length;
 if(next>=count){photoProject=(photoProject+1)%projectData.length;renderPhoto(0);}
 else if(next<0){photoProject=(photoProject-1+projectData.length)%projectData.length;renderPhoto(projectData[photoProject].photos.length-1);}
 else renderPhoto(next);
}
function movePhotoProject(delta){photoProject=(photoProject+delta+projectData.length)%projectData.length;renderPhoto(0);}
function currentProject(){
 const max=Math.max(0,track.scrollWidth-track.clientWidth);
 if(max>2&&track.scrollLeft>=max-2)return projectCards.length-1;
 const start=track.getBoundingClientRect().left;
 let best=0,distance=Infinity;
 for(let i=0;i<projectCards.length;i++){const d=Math.abs(projectCards[i].getBoundingClientRect().left-start);if(d<distance){best=i;distance=d;}}
 return best;
}
let renderedProject=-1,projectScrollFrame=0;
function syncProjects(){
 projectCurrent=currentProject();if(renderedProject===projectCurrent)return;renderedProject=projectCurrent;
 projectCards.forEach((card,index)=>card.classList.toggle('is-current',index===projectCurrent));
 $('projectIndexCurrent').textContent=projectCurrent+1;$('projectIndexTotal').textContent=projectCards.length;
 $('projectPrev').disabled=projectCurrent===0;$('projectNext').disabled=projectCurrent===projectCards.length-1;
}
function queueProjectSync(){if(projectScrollFrame)return;projectScrollFrame=requestAnimationFrame(()=>{projectScrollFrame=0;syncProjects();});}
function moveProject(delta){
 const max=Math.max(0,track.scrollWidth-track.clientWidth),start=track.getBoundingClientRect().left;
 const stops=[...new Set(projectCards.map(card=>Math.round(Math.max(0,Math.min(max,track.scrollLeft+card.getBoundingClientRect().left-start)))))].sort((a,b)=>a-b);
 const left=delta>0?(stops.find(x=>x>track.scrollLeft+2)??max):([...stops].reverse().find(x=>x<track.scrollLeft-2)??0);
 track.scrollTo({left,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
track.addEventListener('scroll',queueProjectSync,{passive:true});
window.addEventListener('resize',queueProjectSync,{passive:true});
queueProjectSync();
const reviewTrack=document.querySelector('#opinie .review-track');
if(reviewTrack){
 const reviewCards=[...reviewTrack.querySelectorAll('.review-card')];
 const reviewMobile=window.matchMedia('(max-width:760px)');
 let reviewFrame=0,reviewCurrent=-2;
 function syncReviews(){
  reviewFrame=0;
  let active=-1;
  if(reviewMobile.matches&&reviewCards.length){
   const max=Math.max(0,reviewTrack.scrollWidth-reviewTrack.clientWidth);
   if(max>2&&reviewTrack.scrollLeft>=max-2)active=reviewCards.length-1;
   else{
    const start=reviewTrack.getBoundingClientRect().left;
    let best=Infinity;
    reviewCards.forEach((card,index)=>{const d=Math.abs(card.getBoundingClientRect().left-start);if(d<best){best=d;active=index}});
   }
  }
  if(active===reviewCurrent)return;
  reviewCurrent=active;
  reviewCards.forEach((card,index)=>card.classList.toggle('is-current',index===active));
 }
 function queueReviews(){if(!reviewFrame)reviewFrame=requestAnimationFrame(syncReviews)}
 reviewTrack.addEventListener('scroll',queueReviews,{passive:true});
 window.addEventListener('resize',queueReviews,{passive:true});
 queueReviews();
}




$('projectPrev').onclick=()=>moveProject(-1);$('projectNext').onclick=()=>moveProject(1);
track.addEventListener('keydown',e=>{if(e.target===track&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();moveProject(e.key==='ArrowRight'?1:-1)}});
function renderPhoto(index){
 const p=projectData[photoProject],count=p.photos.length;photoCurrent=(index+count)%count;
 const image=$('photoLarge'),movie=$('photoMovie'),src=typeof p.photos[photoCurrent]==='string'?p.photos[photoCurrent]:'./assets/work-'+p.photos[photoCurrent]+'.webp';
 const isMovie=/\.mp4$/i.test(src);
 image.hidden=isMovie;movie.hidden=!isMovie;
 if(isMovie){if(movie.dataset.entry!==src){movie.dataset.entry=src;movie.src=processFallback?processVideo.dataset.fallback:src;movie.muted=true;movie.play().catch(()=>{});}}
 else{movie.pause();delete movie.dataset.entry;movie.removeAttribute('src');movie.load();image.referrerPolicy='no-referrer';if(image.getAttribute('src')!==src)image.src=src;image.alt=tr(p.p,p.u);}
 $('photoTitle').textContent=tr(p.p,p.u);$('photoDescription').textContent=tr(p.dp,p.du);if(p.preview)$('photoDescription').textContent+=' · '+tr('Zdjęcie poglądowe: Max Vakhtbovych / Pexels.','Демонстраційне фото: Max Vakhtbovych / Pexels.');
 $('photoProjectCount').textContent=(p.preview?tr('Inspiracja ','Ідея '):tr('Realizacja ','Робота '))+(photoProject+1)+' / '+projectData.length;
 $('photoIndex').textContent=(isMovie?tr('Film ','Відео '):tr('Zdjęcie ','Фото '))+(photoCurrent+1)+' / '+count;
 const dots=$('photoDots');
 if(dots.childElementCount!==count){
  dots.replaceChildren(...p.photos.map((_,i)=>{
   const b=document.createElement('button');b.type='button';b.className='photo-dot';b.onclick=()=>renderPhoto(i);return b;
  }));
 }
 [...dots.children].forEach((b,i)=>{
  b.setAttribute('aria-label',(/\.mp4$/i.test(p.photos[i])?tr('Film ','Відео '):tr('Zdjęcie ','Фото '))+(i+1)+' / '+count);
  if(i===photoCurrent)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
 });
 $('photoPrev').disabled=count<2&&projectData.length<2;$('photoNext').disabled=count<2&&projectData.length<2;
 const fb=$('photoFacebook');fb.hidden=true;fb.removeAttribute('href');const source=$('photoSource');source.hidden=!p.preview;if(p.preview){source.href=p.source;source.setAttribute('aria-label',tr('Źródło zdjęcia: Pexels','Джерело фото: Pexels'));return;}else source.removeAttribute('href');
 const projectFacebookUrl=p.facebookUrl||'https://www.facebook.com/share/1Gb2gmWPMG/?mibextid=wwXIfr';
 $('photoFacebookTitle').textContent='Facebook';
 fb.setAttribute('aria-label',p.facebookUrl?tr('Zobacz post na Facebooku','Переглянути допис у Facebook'):tr('Profil TZ TEAM na Facebooku','Сторінка TZ TEAM у Facebook'));fb.title=fb.getAttribute('aria-label');
 $('photoFacebookMeta').textContent=p.facebookUrl?'TZ TEAM · Facebook':tr('Profil firmy','Профіль компанії');
 try{const link=new URL(projectFacebookUrl);if(link.protocol==='https:'&&['facebook.com','www.facebook.com','m.facebook.com','fb.watch'].includes(link.hostname)){fb.href=link.href;fb.hidden=false}}catch(e){}
 $('photoPrev').setAttribute('aria-label',photoCurrent===0?tr('Poprzednia realizacja — ostatnie zdjęcie','Попередня робота — останнє фото'):tr('Poprzednie zdjęcie','Попереднє фото'));
 $('photoNext').setAttribute('aria-label',photoCurrent===count-1?tr('Następna realizacja — pierwsze zdjęcie','Наступна робота — перше фото'):tr('Następne zdjęcie','Наступне фото'));
}
document.querySelectorAll('#realizacje [data-project]').forEach(btn=>btn.addEventListener('click',()=>{photoProject=Number(btn.dataset.project);$('photoDialog').showModal();pauseProcess();renderPhoto(Number(btn.dataset.photo||0));$('photoClose').focus({preventScroll:true})}));
$('photoMovie').addEventListener('error',()=>{const movie=$('photoMovie'),fallback=processVideo.dataset.fallback;if(!movie.hidden&&movie.getAttribute('src')&&movie.getAttribute('src')!==fallback){movie.src=fallback;movie.play().catch(()=>{})}});
$('photoDialog').addEventListener('close',()=>{const movie=$('photoMovie');movie.pause();delete movie.dataset.entry;movie.removeAttribute('src');movie.load();syncProcessPlayback()});
$('photoClose').onclick=()=>$('photoDialog').close();$('photoPrev').onclick=()=>moveGallery(-1);$('photoNext').onclick=()=>moveGallery(1);
$('photoProjectPrev').onclick=()=>movePhotoProject(-1);$('photoProjectNext').onclick=()=>movePhotoProject(1);
$('photoDialog').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveGallery(e.key==='ArrowRight'?1:-1)}});
$('photoDialog').addEventListener('click',e=>{if(e.target===$('photoDialog')){const rect=e.target.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)e.target.close()}});
let swipeStart=null;
document.querySelector('#photoDialog .photo-stage').addEventListener('touchstart',e=>{if(e.target.closest('.photo-overlay')||e.target.closest('video')){swipeStart=null;return;}if(e.touches.length===1)swipeStart={x:e.touches[0].clientX,y:e.touches[0].clientY};else swipeStart=null},{passive:true});
document.querySelector('#photoDialog .photo-stage').addEventListener('touchcancel',()=>{swipeStart=null},{passive:true});
document.querySelector('#photoDialog .photo-stage').addEventListener('touchend',e=>{if(!swipeStart)return;const dx=e.changedTouches[0].clientX-swipeStart.x,dy=e.changedTouches[0].clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)moveGallery(dx<0?1:-1)},{passive:true});


// The informational service labels never navigate. The calculator CTA scrolls
// only on deliberate activation, without leaving a fragment in the address.
document.querySelectorAll('.hero .cta a[href="#kalkulator"]').forEach(link=>{
 link.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  $('kalkulator').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
 });
});


// Service-area information, with direct navigation to existing sections.
 $('locationOpen').onclick=()=>{$('locationDialog').showModal()};
 $('locationClose').onclick=()=>$('locationDialog').close();
 function locationNavigate(id){
  $('locationDialog').close();
  const target=$(id),reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(()=>target.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'}));
 }
 $('locationCalc').onclick=()=>locationNavigate('kalkulator');
 $('locationContact').onclick=()=>locationNavigate('kontakt');
 $('locationDialog').addEventListener('click',e=>{
  if(e.target!==$('locationDialog'))return;
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
 });


 // Unified consent and measurement. No provider scripts load until permitted AND configured.
 const metaValue=name=>document.querySelector('meta[name="'+name+'"]').content.trim();
 const metaId=metaValue('tz-meta-pixel'),gaId=metaValue('tz-ga4'),adsId=metaValue('tz-google-ads');
 const consentKey='tz-privacy-v2',sourceKey='tz-campaign-v1';
 let analytics=false,marketing=false,pixelStarted=false,googleStarted=false,gaStarted=false,adsStarted=false,consentBannerTimer=null;
 const tracked={meta:new Set(),ga:new Set()};
 let lastGoogleConsent='',lastGaMarketing=null;
 const validGa=/^G-[A-Z0-9]+$/.test(gaId),validAds=/^AW-\d+$/.test(adsId);
 const denied={ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
 window.dataLayer=window.dataLayer||[];
 function gtag(){window.dataLayer.push(arguments)}
 gtag('consent','default',denied);
 gtag('set','ads_data_redaction',true);
 function storedChoice(){
  try{const v=JSON.parse(localStorage.getItem(consentKey)||'null');return v&&typeof v.analytics==='boolean'&&typeof v.marketing==='boolean'&&Number.isFinite(v.at)&&Date.now()>=v.at&&Date.now()-v.at<180*86400000?v:null}catch(e){return null}
 }
 function campaignSource(){
  if(!marketing)return {};
  const q=new URLSearchParams(location.search),out={};
  for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
   const v=q.get(k);if(v&&/^[a-zA-Z0-9_ .-]{1,120}$/.test(v))out[k]=v;
  }
  try{if(Object.keys(out).length)sessionStorage.setItem(sourceKey,JSON.stringify(out));else return JSON.parse(sessionStorage.getItem(sourceKey)||'{}')}catch(e){}
  return out;
 }
 function campaignLine(){const a=campaignSource();return Object.keys(a).length?'Źródło kampanii: '+Object.entries(a).map(([k,v])=>k+'='+v).join('; '):''}
 function startPixel(){
  if(!marketing||pixelStarted||!/^\d{5,25}$/.test(metaId))return;
  if(!window.fbq){
   const f=function(){f.callMethod?f.callMethod.apply(f,arguments):f.queue.push(arguments)};
   f.push=f;f.loaded=true;f.version='2.0';f.queue=[];window.fbq=f;window._fbq=f;
   const script=document.createElement('script');script.async=true;script.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(script);
  }
  pixelStarted=true;
  window.fbq('consent','grant');window.fbq('set','autoConfig',false,metaId);window.fbq('init',metaId);window.fbq('track','PageView');
 }
 function updateGoogleConsent(){
  const state={analytics_storage:analytics?'granted':'denied',ad_storage:marketing?'granted':'denied',ad_user_data:marketing?'granted':'denied',ad_personalization:marketing?'granted':'denied'};
  const key=JSON.stringify(state);if(key!==lastGoogleConsent){gtag('consent','update',state);lastGoogleConsent=key}
 }
 function startGoogle(){
  const ga=analytics&&validGa,ads=marketing&&validAds;
  if(!ga&&!ads)return;
  updateGoogleConsent();
  if(!googleStarted){
   googleStarted=true;gtag('js',new Date());
   const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ga?gaId:adsId);document.head.appendChild(script);
  }
  if(ga&&!gaStarted){gaStarted=true;lastGaMarketing=marketing;gtag('config',gaId,{send_page_view:false,allow_google_signals:marketing,allow_ad_personalization_signals:marketing});gtag('event','page_view',{send_to:gaId})}
  if(ga&&gaStarted&&lastGaMarketing!==marketing){lastGaMarketing=marketing;gtag('config',gaId,{update:true,send_page_view:false,allow_google_signals:marketing,allow_ad_personalization_signals:marketing})}
  if(ads&&!adsStarted){adsStarted=true;gtag('config',adsId,{send_page_view:false})}
 }
 function trackSite(metaName,gaName,custom=false,params={}){
  if(marketing&&pixelStarted&&typeof window.fbq==='function')window.fbq(custom?'trackCustom':'track',metaName,params);
  if(analytics&&gaStarted)gtag('event',gaName,{...params,send_to:gaId});
 }
 function deleteCookies(test){
  const names=document.cookie.split(';').map(x=>x.trim().split('=')[0]).filter(test);
  const host=location.hostname;
  for(const n of names){
   document.cookie=n+'=; Max-Age=0; path=/';
   document.cookie=n+'=; Max-Age=0; path=/; domain='+host;
   if(host==='www.tzteam.pl'||host==='tzteam.pl')document.cookie=n+'=; Max-Age=0; path=/; domain=.tzteam.pl';
  }
 }
 function clearMarketing(){
  try{sessionStorage.removeItem(sourceKey)}catch(e){}
  if(pixelStarted&&window.fbq)window.fbq('consent','revoke');
  deleteCookies(n=>/^_fb[pc]$|^_gcl(?:_|$)|^_gac_/.test(n));
 }
 function chooseConsent(a,m){
  if(consentBannerTimer!==null){clearTimeout(consentBannerTimer);consentBannerTimer=null}
  const revoke=(analytics&&!a)||(marketing&&!m),loaded=googleStarted||pixelStarted;
  analytics=a;marketing=m;
  let saved=false;try{localStorage.setItem(consentKey,JSON.stringify({analytics:a,marketing:m,at:Date.now()}));saved=true}catch(e){}
  $('cookieBanner').hidden=true;if($('privacyDialog').open)$('privacyDialog').close();
  if(!marketing)clearMarketing();
  if(!analytics)deleteCookies(n=>/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(n));
  if(revoke&&googleStarted){
   updateGoogleConsent();
   if(gaStarted&&!a)window['ga-disable-'+gaId]=true;
  }
  if(revoke&&loaded&&saved){try{sessionStorage.setItem('tz-consent-scroll',String(window.scrollY))}catch(e){}location.reload();return}
  if(gaStarted&&a)window['ga-disable-'+gaId]=false;
  if(pixelStarted&&m&&window.fbq)window.fbq('consent','grant');
  if(marketing){campaignSource();startPixel()}
  startGoogle();
 }
 function setupPrivacy(){
  const choice=storedChoice();analytics=choice?.analytics===true;marketing=choice?.marketing===true;
  $('cookieBanner').hidden=true;
  if(!marketing)clearMarketing();
  if(!analytics)deleteCookies(n=>/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(n));
  if(!choice)consentBannerTimer=setTimeout(()=>{consentBannerTimer=null;$('cookieBanner').hidden=false},3000);
  if(marketing){campaignSource();startPixel()}startGoogle();
 }
 $('cookieAccept').onclick=$('privacyAccept').onclick=()=>chooseConsent(true,true);
 $('cookieReject').onclick=$('privacyReject').onclick=()=>chooseConsent(false,false);
 $('privacySave').onclick=()=>chooseConsent($('consentAnalytics').checked,$('consentMarketing').checked);
 $('cookieMore').onclick=$('privacyOpen').onclick=()=>{$('consentAnalytics').checked=analytics;$('consentMarketing').checked=marketing;$('privacyDialog').showModal()};
 $('privacyClose').onclick=()=>$('privacyDialog').close();
 function trackOnce(metaName,gaName){
  if(marketing&&pixelStarted&&!tracked.meta.has(metaName)){tracked.meta.add(metaName);window.fbq('trackCustom',metaName)}
  if(analytics&&gaStarted&&!tracked.ga.has(gaName)){tracked.ga.add(gaName);gtag('event',gaName,{send_to:gaId})}
 }
 function trackCalculatorStart(){trackOnce('CalculatorStart','calculator_start')}
 function trackCalculator(){
  trackCalculatorStart();
  if(leadEstimate)trackOnce('EstimateCompleted','estimate_completed');
 }
 document.querySelectorAll('[data-calc-target],a[href="#kalkulator"],#locationCalc').forEach(el=>el.addEventListener('click',trackCalculatorStart));
 document.querySelectorAll('.project-detail,.project-cover').forEach(el=>el.addEventListener('click',()=>trackSite('ViewContent','portfolio_view',false,{content_category:'portfolio'})));
 document.querySelectorAll('#kontakt a,.review-link,#locationContact').forEach(el=>el.addEventListener('click',()=>trackSite('Contact','contact_click')));
 // Email intent is emitted by the validated original submit handler.
 // Actual Lead / generate_lead / Google Ads conversion require confirmed receipt and real conversion label.
 setupPrivacy();


 

calculator=window.TZCalculator.mount($('c19Mount'),{
 onChange(e){trackCalculatorStart();if(e.rows.length&&!e.invalid)trackOnce('EstimateCompleted','estimate_completed');},
 onInquiry(estimate){leadEstimate=estimate;refreshLead();refreshLeadDelivery();$('leadStatus').textContent='';$('leadDialog').showModal();$('leadTitle').focus({preventScroll:true});$('leadDialog').scrollTop=0;prepareLeadChallenge();trackSite('EstimateInquiryOpened','estimate_inquiry_opened',true);}
});
let initialLanguage='pl';try{if(localStorage.getItem('tz-lang')==='ua')initialLanguage='ua';}catch(e){}
setLang(initialLanguage);

// Restore position after a consent-revocation reload only.
try{const y=sessionStorage.getItem('tz-consent-scroll');if(y!==null){sessionStorage.removeItem('tz-consent-scroll');const restore=()=>window.scrollTo({top:Math.max(0,Number(y)||0),behavior:'instant'});if(document.readyState==='complete')requestAnimationFrame(restore);else window.addEventListener('load',restore,{once:true});}}catch(e){}
