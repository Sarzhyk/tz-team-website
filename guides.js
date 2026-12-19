'use strict';
(() => {
 const host=document.getElementById('c19Mount');
 const toggle=document.getElementById('switchLang');
 let calculator,lang='pl';
 try { if(localStorage.getItem('tz-lang')==='ua') lang='ua'; } catch {}
 function translate(){
  document.documentElement.lang=lang==='ua'?'uk':'pl';
  document.querySelectorAll('[data-pl][data-ua]').forEach(el=>el.textContent=el.dataset[lang]);
  toggle.textContent=lang==='ua'?'Polski':'Українська';
  const title=document.querySelector('h1');
  document.title=(title.dataset[lang+'Title']||title.textContent)+' | TZ TEAM';
  document.querySelector('meta[name="description"]').content=document.querySelector('.intro').textContent;
  calculator?.setLanguage(lang);
 }
 toggle.onclick=()=>{
  lang=lang==='pl'?'ua':'pl';
  try{localStorage.setItem('tz-lang',lang)}catch{}
  translate();
 };
 translate();
 if(!host)return;

 // Use the same release of the calculator, theme, icons and prices as the home page.
 async function mount(){
  const response=await fetch('/',{cache:'no-cache'});
  if(!response.ok)throw Error('Home unavailable');
  const html=await response.text();
  const source=document.createElement('template');
  source.innerHTML=html;
  const fragment=source.content;
  const sprite=fragment.querySelector('svg symbol')?.closest('svg');
  if(sprite)document.body.prepend(sprite);
  const assets=['site.css','calculator.css','calculator-prices.js','calculator.js'];
  for(const name of assets){
   const css=name.endsWith('.css');
   const attr=css?'href':'src';
   const original=Array.from(fragment.querySelectorAll(css?'link[rel=stylesheet]':'script[src]'))
    .find(el=>new URL(el.getAttribute(attr),location.origin).pathname==='/'+name);
   if(!original)throw Error(name);
   const url=new URL(original.getAttribute(attr),location.origin);
   if(url.origin!==location.origin)throw Error(name);
   if(name==='site.css'){
    document.getElementById('themeBase').href=url.href;
    continue;
   }
   await new Promise((resolve,reject)=>{
    const node=document.createElement(css?'link':'script');
    if(css)node.rel='stylesheet';
    node.onload=resolve;
    node.onerror=reject;
    node[attr]=url.href;
    document.head.append(node);
   });
  }
  calculator=window.TZCalculator.mount(host,{
   onInquiry(){
    // Use the existing inquiry form. Never submit or carry personal data in the URL.
    location.assign('/#wycena');
   }
  });
  calculator.setLanguage(lang);
  document.getElementById('fallback').hidden=true;
  host.hidden=false;
 }
 mount().catch(()=>{host.hidden=true;document.getElementById('fallback').hidden=false;});
})();
