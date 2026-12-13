/* TZ TEAM v19 — calculator state, calculation and UI; independent of site.js. */
(function(root){
'use strict';
const publicPrices=typeof module==='object'&&module.exports?require('./calculator-prices.js'):root.TZPrices;
const nf=new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2});
const quickLabels={bath:{pl:'Łazienka',ua:'Ванна'},room:{pl:'Pokój',ua:'Кімната'},kitchen:{pl:'Kuchnia',ua:'Кухня'},tile:{pl:'Płytki',ua:'Плитка'},walls:{pl:'Ściany',ua:'Стіни'},floor:{pl:'Podłoga',ua:'Підлога'}};
const roundQty=n=>Math.round(n*100)/100;
const byId=new Map(publicPrices.map(p=>[p.id,p]));
const serviceIcons={bath:'bath',room:'quick-living',kitchen:'quick-kitchen',tile:'grid',walls:'paint',floor:'floor'};
const groups=[['walls','Ściany i sufity','Стіни та стелі','paint',['painting','putty','drywall','wall-extra']],['tile','Płytki','Плитка','grid',['tile']],['floor','Podłogi','Підлоги','floor',['floor','skirting','screed']],['bath','Łazienka','Ванна','bath',['sanitary']],['electric','Elektryka','Електрика','lamp',['electric']],['mount','Montaż','Монтаж','mount-drill',['doorinstall','furniture','mount-extra']]];
const propertyLabels={new:{pl:'Stan deweloperski',ua:'Новобудова'},old:{pl:'Rynek wtórny',ua:'Вторинне житло'}};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const parse=v=>{const s=String(v??'').trim().replace(',','.');return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)&&Number.isFinite(Number(s))?Number(s):NaN;};
const newRoom=id=>({id:String(id),kind:'',area:'',geometry:null,overrides:{}});
const fresh=()=>({version:1,property:'new',active:'1',serial:1,rooms:[newRoom(1)]});
const normal=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/[’'ʼ]/g,'');
const validQuantity=(p,v)=>{const n=parse(v);return Number.isFinite(n)&&n>=0&&n<=p.max&&(!p.integer||Number.isInteger(n));};
function geometry(l,w,h=2.5,openings=0){if(![l,w,h,openings].every(Number.isFinite)||l<=0||w<=0||h<=0||openings<0)return null;const floor=roundQty(l*w),perimeter=2*(l+w),walls=roundQty(perimeter*h-openings);return floor>=1&&floor<=500&&walls>=0&&walls<=500?{floor,perimeter,walls}:null;}
const unitUA={"m²":"м²","mb":"пог. м","szt.":"шт.","kpl":"компл."};
// Preserve the approved fixed, ranged and minimum rates; no invented upper bound.
const amountText=(lo,hi,language='pl')=>hi===null?(language==='ua'?'від ':'od ')+nf.format(lo/100)+' zł':hi===lo?nf.format(lo/100)+' zł':nf.format(lo/100)+' – '+nf.format(hi/100)+' zł';
const totals=rows=>{const priced=rows.filter(x=>x.lo!==null);return {count:priced.length,pending:rows.length-priced.length,lo:priced.reduce((n,x)=>n+x.lo,0),hi:priced.some(x=>x.hi===null)?null:priced.reduce((n,x)=>n+x.hi,0)}};
function priceRows(entries,quantities,property){
 const rows=[];let tileLo=0,tileHi=0,tileCount=0;
 const make=(x,n,lo,hi)=>({cat:x.cat,id:x.id,icon:x.icon,pl:x.pl+(x.priceMode==='percent'?' · +'+x.percent+'%':' · '+n+' '+x.unit),ua:x.uk+(x.priceMode==='percent'?' · +'+x.percent+'%':' · '+n+' '+(unitUA[x.unit]||x.unit)),lo,hi});
 for(const x of entries){
  if(x.oldOnly&&property!=='old'||x.priceMode==='percent')continue;
  const n=quantities[x.id]||0;if(!(n>0))continue;
  const lo=x.priceMode==='individual'?null:Math.round(x.cents*n);
  const hi=lo===null||x.priceMode==='from'?null:x.priceMode==='range'?Math.round(x.maxCents*n):lo;
  rows.push(make(x,n,lo,hi));
  if(x.baseTile&&lo!==null){tileCount++;tileLo+=lo;tileHi=tileHi===null||hi===null?null:tileHi+hi;}
 }
 for(const x of entries){if(x.priceMode!=='percent'||!quantities[x.id]||(x.oldOnly&&property!=='old'))continue;rows.push(make(x,1,tileCount?Math.round(tileLo*x.percent/100):null,tileCount&&tileHi!==null?Math.round(tileHi*x.percent/100):null));}
 return rows;
}


function buildTemplateQuantities(kind,area,property,geometry=null){
 if(!Object.prototype.hasOwnProperty.call(quickLabels,kind)||!Number.isFinite(area)||area<1||area>500)return {};
 const old=property==='old',q={},add=(id,n)=>{if(n>0)q[id]=roundQty((q[id]||0)+n)};
 const exact=geometry&&Math.abs(geometry.floor-area)<.011;
 const perimeter=exact?geometry.perimeter:4*Math.sqrt(area);
 const height=2.5,openings=kind==='bath'?2:4;
 const walls=Math.max(0,perimeter*height-openings),paintArea=area+walls;
 const paint=n=>{add('price2026-painting-04',n);add('price2026-painting-01',n)};
 const finish=n=>{if(old)add('price2026-putty-01',n);add('price2026-putty-03',n);paint(n)};
 if(kind==='floor'){add('price2026-floor-01',area);if(old)add('price2026-floor-07',area);return q;}
 if(kind==='tile'){add('price2026-tile-01',area);if(old)add('price2026-tile-10',area);return q;}
 if(kind==='bath'){
  add('price2026-tile-01',area+walls);if(old)add('price2026-tile-10',area+walls);
  paint(area);add('price2026-tile-08',4);add('inquiry-hydro',area+Math.min(walls,6));
  add('inquiry-wc',1);add('inquiry-sink',1);add('inquiry-tap',1);add('inquiry-shower',1);
  if(old)add('inquiry-sanitary-demo',3);
 }else if(kind==='kitchen'){
  add('price2026-tile-01',area);if(old)add('price2026-tile-10',area);finish(paintArea);
 }else if(kind==='room'){
  add('price2026-floor-01',area);if(old)add('price2026-floor-07',area);
  add('price2026-skirting-01',Math.max(0,perimeter-.9));finish(paintArea);
 }else if(kind==='walls'){finish(area);}
 return q;
}

function quantities(room,property){
 const area=parse(room.area),base=buildTemplateQuantities(room.kind,area,property,room.geometry);
 for(const [id,value] of Object.entries(room.overrides)){const p=byId.get(id);if(!p)continue;base[id]=validQuantity(p,value)?parse(value):0;}
 return base;
}
function estimate(state){
 const rooms=state.rooms.map(room=>{
  const q=quantities(room,state.property),rows=priceRows(publicPrices,q,state.property);
  const invalid=Boolean(room.kind&&room.area!==''&&!(parse(room.area)>=1&&parse(room.area)<=500))||Object.entries(room.overrides).some(([id,v])=>{const p=byId.get(id);return p&&(!p.oldOnly||state.property==='old')&&!validQuantity(p,v);});
  return {room,q,rows,invalid,incomplete:Boolean(room.kind&&room.area==='')};
 });
 const rows=rooms.flatMap(r=>r.rows.map(row=>({...row,roomId:r.room.id})));
 return {rooms,rows,summary:totals(rows),invalid:rooms.some(r=>r.invalid),incomplete:rooms.some(r=>r.incomplete)};
}
function cleanRoom(d,id){
 const kind=own(quickLabels,d?.kind)?d.kind:'',area=typeof d?.area==='string'&&d.area.length<=20?d.area:'';
 const overrides={};for(const [key,value] of Object.entries(d?.overrides||{})){const p=byId.get(key);if(p&&typeof value==='string'&&value.length<=20)overrides[key]=value;}
 const g=d?.geometry,geom=g&&Number.isFinite(g.floor)&&Number.isFinite(g.perimeter)&&g.floor>0&&g.perimeter>0?{floor:g.floor,perimeter:g.perimeter}:null;
 return {id,kind,area,geometry:geom,overrides};
}
function restore(value){
 if(!value||value.version!==1||!Array.isArray(value.rooms)||!value.rooms.length)return fresh();
 const rooms=[],seen=new Set();for(const d of value.rooms.slice(0,100)){const id=String(d?.id||'');if(!/^\d{1,8}$/.test(id)||seen.has(id))continue;seen.add(id);rooms.push(cleanRoom(d,id));}
 if(!rooms.length)return fresh();
 return {version:1,property:value.property==='old'?'old':'new',rooms,active:rooms.some(r=>r.id===value.active)?value.active:rooms[0].id,serial:Math.max(...rooms.map(r=>Number(r.id)),1)};
}
function migrate(old){
 if(!old||!Array.isArray(old.values))return fresh();
 const property=old.values.some(v=>v.name==='property'&&v.value==='old'&&v.checked)?'old':'new';
 const values=Object.fromEntries(old.values.filter(v=>v.id).map(v=>[v.id,byId.get(v.id)?.priceMode==='percent'?v.checked:v.value]));
 const oldRooms=[...(Array.isArray(old.roomDrafts)?old.roomDrafts:[]),{id:String(old.activeRoomId||'1'),kind:old.room||'',area:values.quickArea||'',template:old.template,values}];
 const rooms=oldRooms.map((d,i)=>{
  const room=cleanRoom({kind:d.kind,area:String(d.area||''),geometry:d.template?.geometry},String(i+1)),base=buildTemplateQuantities(room.kind,parse(room.area),property,room.geometry);
  for(const p of publicPrices){const v=d.values?.[p.id],n=p.priceMode==='percent'?Number(v===true):parse(v);const expected=base[p.id]||0;
   if(Number.isFinite(n)&&n>0){if(Math.abs(n-expected)>.001)room.overrides[p.id]=String(n);}
   else if(expected>0)room.overrides[p.id]='0';
  }return room;
 });
 return restore({version:1,property,rooms,active:String(rooms.length)});
}
function matches(p,query,category,property){const group=groups.find(g=>g[4].includes(p.category));if(p.oldOnly&&property!=='old'||category!=='all'&&group?.[0]!==category)return false;const h=normal([p.pl,p.uk,group?.[1],group?.[2]].join(' '));return normal(query).trim().split(/\s+/).every(q=>h.includes(q));}
function totalLabel(e,lang){return e.invalid?'—':e.incomplete?(lang==='ua'?'Вкажіть площу':'Podaj powierzchnię'):e.summary.count?amountText(e.summary.lo,e.summary.pending?null:e.summary.hi,lang):e.rows.length?(lang==='ua'?'Уточнюється':'Do wyceny'):'—';}
const api={publicPrices,priceRows,totals,buildTemplateQuantities,geometry,fresh,newRoom,quantities,estimate,restore,migrate,matches,totalLabel,validQuantity};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=id=>'<svg class="c19-icon" aria-hidden="true"><use href="#'+esc(id)+'"/></svg>';
function mount(host,callbacks={}){
 const key='tzteam-calculator-v19';let state=fresh(),lang='pl',category='walls',search='',picked='',sheetMode='catalog',dimOpen=false;
 try{const saved=localStorage.getItem(key);state=saved?restore(JSON.parse(saved)):migrate(JSON.parse(localStorage.getItem('tzteam-calculator-real-prices-v2')||'null'));}catch(e){}
 const t=(pl,ua)=>lang==='ua'?ua:pl, label=r=>quickLabels[r.kind]?.[lang]||t('Inne prace','Окремі роботи'), name=p=>lang==='ua'?p.uk:p.pl;
 const rate=p=>p.priceMode==='individual'?t('Wycena indywidualna','Індивідуальна ціна'):p.priceMode==='percent'?'+'+p.percent+'%':amountText(p.cents,p.priceMode==='range'?p.maxCents:p.priceMode==='from'?null:p.cents,lang)+' / '+(lang==='ua'?unitUA[p.unit]||p.unit:p.unit);
 const active=()=>state.rooms.find(r=>r.id===state.active);
 const find=id=>host.querySelector('#'+id);
 host.innerHTML='<div class="c19-shell"><div class="c19-property" id="c19Property"></div><div id="c19Rooms" hidden></div><h3 class="c19-heading" id="c19Prompt"></h3><div class="c19-services" id="c19Services"></div><div id="c19AreaBlock" hidden><div class="c19-line"><label id="c19AreaLabel" for="c19Area"></label><button class="c19-link" id="c19Measure" type="button"></button></div><div class="c19-input-wrap"><input id="c19Area" inputmode="decimal" maxlength="12" autocomplete="off" placeholder="0"><span>m²</span></div><div id="c19AreaError" class="c19-error" role="status"></div><div id="c19Dimensions" hidden></div><details id="c19Assumptions"><summary id="c19AssumptionsLabel"></summary><p id="c19AssumptionsText"></p></details></div><button id="c19Manual" class="c19-action" type="button"><span id="c19ManualTitle"></span><span aria-hidden="true">+</span></button><button id="c19Basket" class="c19-action" type="button" hidden><span id="c19BasketTitle"></span><span aria-hidden="true">›</span></button><dialog id="c19Sheet" aria-labelledby="c19SheetTitle"><div class="c19-sheet-layout"><header class="c19-sheet-head"><h3 id="c19SheetTitle"></h3><button type="button" id="c19Done"></button></header><div id="c19CatalogTools"><input id="c19Search" type="search" autocomplete="off"><div id="c19Groups" class="c19-groups"></div></div><div class="c19-sheet-scroll"><div id="c19Catalog" class="c19-catalog"></div><div id="c19Selected" hidden></div></div><footer class="c19-sheet-footer"><small id="c19SheetCount"></small><strong id="c19SheetTotal" aria-live="polite"></strong></footer></div></dialog><div id="c19Actions" class="c19-line" hidden><button id="c19AddRoom" class="c19-outline" type="button"></button><button id="c19Reset" class="c19-link" type="button"></button></div><div class="c19-result"><span id="c19TotalLabel"></span><strong id="c19Total" aria-live="polite">—</strong><p id="c19Note"></p><button id="c19Inquiry" class="c19-primary" type="button"></button><button id="c19Messenger" class="c19-secondary" type="button">Messenger</button><p id="c19Status" role="status"></p></div></div>';
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch(e){}};
 const notify=()=>{save();callbacks.onChange?.(estimate(state));};
 function makeMessage(e){
  const rows=e.rooms.flatMap(({room,rows})=>rows.length?[quickLabels[room.kind]?.pl||'Inne prace',...rows.map(r=>r.pl+': '+(r.lo===null?'Do indywidualnej wyceny':amountText(r.lo,r.hi,'pl')))]:room.kind?[quickLabels[room.kind].pl+(room.area?' · '+room.area+' m²':'')]:[]);
  return {total:totalLabel(e,lang),scope:[propertyLabels[state.property][lang],...state.rooms.filter(r=>r.kind||Object.keys(r.overrides).length).map(label)].join(' · '),rows:e.rows,msg:['Dzień dobry, proszę o wycenę remontu.','Rodzaj inwestycji: '+propertyLabels[state.property].pl,...rows,...(e.summary.count&&!e.incomplete?['Orientacyjny koszt wybranych prac: '+totalLabel(e,'pl')]:[]),...(e.summary.pending?['Pozycje do indywidualnej wyceny nie są wliczone w sumę.']:[]),'Bez kosztów materiałów.'].join('\n')};
 }
 function setQuantity(id,v){active().overrides[id]=String(v);notify();refreshTotals();syncCatalog();renderSelected();}
 function refreshTotals(){
  const e=estimate(state),r=active(),q=e.rooms.find(x=>x.room.id===r.id);
  find('c19Total').textContent=totalLabel(e,lang);
  find('c19TotalLabel').textContent=e.summary.pending?t('Suma prac z ustaloną ceną','Сума робіт із відомою ціною'):t('Orientacyjny koszt wybranych prac','Орієнтовна вартість вибраних робіт');
  find('c19Note').textContent=e.incomplete?t('Uzupełnij powierzchnię wszystkich wybranych pomieszczeń.','Вкажіть площу всіх вибраних приміщень.'):e.invalid?t('Sprawdź ilości i powierzchnię w kosztorysie.','Перевірте кількість і площу в кошторисі.'):t('Bez materiałów · cena orientacyjna.','Без матеріалів · орієнтовна ціна.')+(e.summary.pending?' '+t('Nie uwzględniono w sumie prac: ','Не включено в суму робіт: ')+e.summary.pending+'.':'');
  find('c19BasketTitle').textContent=t('Sprawdź i edytuj kosztorys','Переглянути кошторис')+' ('+e.rows.length+')';find('c19SheetCount').textContent=t('Cały kosztorys · ','Увесь кошторис · ')+e.rows.length+t(' poz.',' робіт');find('c19SheetTotal').textContent=totalLabel(e,lang);
  find('c19Basket').hidden=!e.rows.length&&!e.invalid;
  find('c19Actions').hidden=!state.rooms.some(x=>x.kind||Object.keys(x.overrides).length)&&state.rooms.length===1;
  find('c19AddRoom').hidden=!q.rows.length||e.invalid||e.incomplete;
  find('c19AreaError').textContent=r.kind&&r.area!==''&&!(parse(r.area)>=1&&parse(r.area)<=500)?t('Powierzchnia: 1–500 m²','Площа: 1–500 м²'):'';
  find('c19Area').setAttribute('aria-invalid',String(Boolean(find('c19AreaError').textContent)));
  find('c19Inquiry').disabled=e.invalid;find('c19Messenger').disabled=e.invalid;
  find('c19Inquiry').innerHTML=svg('mail')+esc(t('Poproś o dokładną wycenę','Отримати точний кошторис'));
 }
 function syncCatalog(){
  const q=quantities(active(),state.property),rows=priceRows(publicPrices,q,state.property);
  for(const row of find('c19Catalog').querySelectorAll('[data-entry]')){
   const p=byId.get(row.dataset.entry),chosen=q[p.id]>0,button=row.querySelector('[data-work]'),input=row.querySelector('[data-catalog-qty]');
   button.setAttribute('aria-pressed',String(chosen));button.querySelector('.c19-add').textContent=chosen?'✓':'+';
   if(input&&document.activeElement!==input)input.value=own(active().overrides,p.id)?active().overrides[p.id]:q[p.id]||'';
   if(input)input.setAttribute('aria-invalid',String(input.value!==''&&!validQuantity(p,input.value)));
   const cost=rows.find(r=>r.id===p.id);row.querySelector('.c19-inline-cost').textContent=cost?(cost.lo===null?t('Do wyceny','Уточнюється'):amountText(cost.lo,cost.hi,lang)):'';
  }
 }
 function renderCatalog(){
  find('c19Search').placeholder=t('Szukaj pracy…','Знайти роботу…');find('c19Search').setAttribute('aria-label',find('c19Search').placeholder);
  find('c19Groups').innerHTML=groups.map(g=>'<button type="button" data-group="'+g[0]+'" aria-pressed="'+(!search&&category===g[0])+'">'+svg(g[3])+esc(t(g[1],g[2]))+'</button>').join('');
  const items=publicPrices.filter(p=>matches(p,search,search?'all':category,state.property));
  find('c19Catalog').innerHTML=items.length?items.map(p=>'<div class="c19-entry" data-entry="'+p.id+'"><button type="button" class="c19-work" data-work="'+p.id+'"><span class="c19-workicon">'+svg(p.icon)+'</span><span><strong>'+esc(name(p))+'</strong><small>'+esc(rate(p))+'</small></span><span class="c19-add">+</span></button><div class="c19-inline" '+(picked===p.id?'':'hidden')+'>'+(p.priceMode==='percent'?'':'<label class="c19-input-wrap c19-qty"><input data-catalog-qty="'+p.id+'" inputmode="'+(p.integer?'numeric':'decimal')+'" enterkeyhint="done" maxlength="12" placeholder="0" aria-label="'+esc(name(p)+' · '+t('Ilość','Кількість'))+'"><span>'+esc(lang==='ua'?unitUA[p.unit]||p.unit:p.unit)+'</span></label>')+'<small class="c19-inline-cost"></small><button type="button" class="c19-remove" data-clear="'+p.id+'" aria-label="'+esc(t('Usuń ','Видалити ')+name(p))+'">×</button></div></div>').join(''):'<p>'+esc(t('Nie znaleziono prac.','Робіт не знайдено.'))+'</p>';
  if(!items.some(p=>p.id===picked))picked='';
  syncCatalog();
 }
 function openSheet(mode){
  sheetMode=mode;picked='';search='';find('c19Search').value='';renderSheet();
  find('c19Sheet').showModal();find('c19Done').focus({preventScroll:true});
 }
 function renderSheet(){
  const catalog=sheetMode==='catalog';
  find('c19SheetTitle').textContent=catalog?t('Dodaj prace','Додати роботи'):t('Wybrane prace','Вибрані роботи');
  find('c19Done').textContent=t('Gotowe','Готово');
  find('c19CatalogTools').hidden=!catalog;find('c19Catalog').hidden=!catalog;find('c19Selected').hidden=catalog;
  if(catalog)renderCatalog();else renderSelected();
  refreshTotals();
 }
 function renderSelected(){
  const e=estimate(state),hostRows=find('c19Selected'),focused=document.activeElement;
  if(hostRows.contains(focused)&&focused.matches('[data-qty]')){
   for(const cost of hostRows.querySelectorAll('[data-cost]')){const r=e.rows.find(x=>x.roomId===cost.dataset.room&&x.id===cost.dataset.cost);cost.textContent=r?(r.lo===null?t('Do wyceny','Уточнюється'):amountText(r.lo,r.hi,lang)):'—';}
   return;
  }
  hostRows.innerHTML=e.rooms.map(({room,q,rows})=>{
   const ids=publicPrices.filter(p=>(!p.oldOnly||state.property==='old')&&(q[p.id]>0||own(room.overrides,p.id)&&!validQuantity(p,room.overrides[p.id])));
   if(!ids.length)return '';
   return (state.rooms.length>1?'<h4>'+esc(label(room))+'</h4>':'')+ids.map(p=>{const row=rows.find(x=>x.id===p.id),v=own(room.overrides,p.id)?room.overrides[p.id]:q[p.id];return '<div class="c19-selected"><span>'+svg(p.icon)+'</span><div><strong>'+esc(name(p))+'</strong><small>'+esc(rate(p))+'</small></div><button type="button" class="c19-remove" data-remove="'+p.id+'" data-room="'+room.id+'" aria-label="'+esc(t('Usuń ','Видалити ')+name(p))+'">×</button>'+(p.priceMode==='percent'?'<span class="c19-qtyline">+'+p.percent+'%</span>':'<label class="c19-qtyline"><input data-qty="'+p.id+'" data-room="'+room.id+'" value="'+esc(v)+'" inputmode="'+(p.integer?'numeric':'decimal')+'" maxlength="12" aria-label="'+esc(name(p)+' · '+t('Ilość','Кількість'))+'"><small>'+esc(lang==='ua'?unitUA[p.unit]||p.unit:p.unit)+'</small></label>')+'<strong class="c19-cost" data-cost="'+p.id+'" data-room="'+room.id+'">'+esc(row?(row.lo===null?t('Do wyceny','Уточнюється'):amountText(row.lo,row.hi,lang)):'—')+'</strong></div>';}).join('');
  }).join('');
 }
 function renderDimensions(){
  const d=find('c19Dimensions');d.hidden=!dimOpen;if(!dimOpen){d.replaceChildren();return;}
  d.innerHTML='<div class="c19-dimgrid"><label>'+esc(t('Długość (m)','Довжина (м)'))+'<input id="c19Length" inputmode="decimal" placeholder="0"></label><label>'+esc(t('Szerokość (m)','Ширина (м)'))+'<input id="c19Width" inputmode="decimal" placeholder="0"></label>'+(active().kind==='walls'?'<label>'+esc(t('Wysokość (m)','Висота (м)'))+'<input id="c19Height" inputmode="decimal" value="2.5"></label><label>'+esc(t('Otwory (m²)','Прорізи (м²)'))+'<input id="c19Openings" inputmode="decimal" value="0"></label>':'')+'</div><button id="c19ApplyDimensions" type="button" class="c19-outline">'+esc(t('Zastosuj powierzchnię','Застосувати площу'))+'</button><p id="c19DimError" class="c19-error"></p>';
  find('c19ApplyDimensions').onclick=()=>{const r=active(),a=geometry(parse(find('c19Length').value),parse(find('c19Width').value),find('c19Height')?parse(find('c19Height').value):2.5,find('c19Openings')?parse(find('c19Openings').value):0);if(!a||(r.kind==='walls'&&a.walls<1)){find('c19DimError').textContent=t('Sprawdź wymiary.','Перевірте розміри.');return;}r.area=String(r.kind==='walls'?a.walls:a.floor);r.geometry=r.kind==='walls'?null:a;dimOpen=false;notify();render();};
 }
 function render(){
  const r=active();
  find('c19Property').innerHTML=['new','old'].map(p=>'<button type="button" data-property="'+p+'" aria-pressed="'+(state.property===p)+'">'+esc(propertyLabels[p][lang])+'</button>').join('');
  find('c19Prompt').textContent=t('Co remontujesz?','Що ремонтуємо?');
  find('c19Services').innerHTML=Object.keys(quickLabels).map(k=>'<button type="button" data-kind="'+k+'" aria-pressed="'+(r.kind===k)+'">'+svg(serviceIcons[k])+esc(quickLabels[k][lang])+'</button>').join('');
  find('c19Rooms').hidden=state.rooms.length<2;find('c19Rooms').innerHTML=state.rooms.map((room,i)=>'<button type="button" data-switch="'+room.id+'" aria-pressed="'+(state.active===room.id)+'">'+(i+1)+'. '+esc(label(room))+'</button>').join('')+(state.rooms.length>1?'<button type="button" id="c19DeleteRoom" aria-label="'+esc(t('Usuń pomieszczenie','Видалити приміщення'))+'">×</button>':'');
  find('c19AreaBlock').hidden=!r.kind;find('c19AreaLabel').textContent=r.kind==='walls'?t('Powierzchnia ścian','Площа стін'):r.kind==='tile'?t('Powierzchnia płytek','Площа плитки'):t('Powierzchnia podłogi','Площа підлоги');find('c19Area').value=r.area;find('c19Measure').innerHTML=svg('area-ruler')+esc(t('Oblicz powierzchnię','Розрахувати площу'));
  find('c19AssumptionsLabel').textContent=t('Założenia kalkulacji','Умови розрахунку');
  find('c19AssumptionsText').textContent=(['bath','room','kitchen'].includes(r.kind)?t('Wysokość 2,5 m; otwory orientacyjne. Obwód szacowany, jeśli nie podano wymiarów. ','Висота 2,5 м; площа прорізів приблизна. Периметр орієнтовний, якщо не вказано розміри. '):'')+(r.kind==='bath'?t('Prysznic, WC, umywalka i bateria; instalacje i przygotowanie podłoża do ustalenia.','Душ, унітаз, умивальник і змішувач; інженерні мережі та підготовку основи потрібно уточнити.'):r.kind==='room'?t('Panele i listwy; bez instalacji i mebli.','Ламінат і плінтуси; без інженерних мереж та меблів.'):r.kind==='kitchen'?t('Bez mebli, AGD, fartucha i instalacji.','Без меблів, техніки, фартуха та інженерних мереж.'):r.kind==='tile'?t('Standardowy format 30×30–40×40; bez przygotowania podłoża.','Стандартна плитка 30×30–40×40; без підготовки основи.'):r.kind==='floor'?t('Panele laminowane; bez przygotowania podłoża.','Ламінат; без підготовки основи.'):t('Szpachlowanie, gruntowanie i malowanie.','Шпаклювання, ґрунтування та фарбування.'));
  find('c19ManualTitle').innerHTML=svg('mount-drill')+esc(t('Dodaj osobne prace','Додати окремі роботи'));
  find('c19Search').value=search;
  find('c19AddRoom').textContent=t('+ Dodaj pomieszczenie','+ Додати приміщення');find('c19Reset').textContent=t('Wyczyść','Скинути');
  renderDimensions();renderSheet();
 }
 find('c19Manual').onclick=()=>openSheet('catalog');
 find('c19Basket').onclick=()=>openSheet('selected');
 find('c19Done').onclick=()=>find('c19Sheet').close();
 find('c19Sheet').addEventListener('close',()=>{picked='';refreshTotals();(sheetMode==='catalog'?find('c19Manual'):find('c19Basket').hidden?find('c19Manual'):find('c19Basket')).focus({preventScroll:true});});
 find('c19Catalog').oninput=e=>{const input=e.target.closest('[data-catalog-qty]');if(input)setQuantity(input.dataset.catalogQty,input.value===''?'0':input.value);};
 find('c19Sheet').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input:not([type=search])')){e.preventDefault();e.target.blur();}});
 find('c19Area').oninput=e=>{active().area=e.target.value;active().geometry=null;notify();refreshTotals();syncCatalog();renderSelected();};
 find('c19Search').oninput=e=>{search=e.target.value;picked='';renderCatalog();};
 find('c19Measure').onclick=()=>{dimOpen=!dimOpen;renderDimensions();};
 find('c19AddRoom').onclick=()=>{const r=newRoom(++state.serial);state.rooms.push(r);state.active=r.id;dimOpen=false;picked='';search='';notify();render();};
 find('c19Reset').onclick=()=>{if(!confirm(t('Wyczyścić cały kosztorys?','Очистити весь кошторис?')))return;const property=state.property;state=fresh();state.property=property;dimOpen=false;picked='';search='';category='walls';notify();render();};
 find('c19Selected').oninput=e=>{const input=e.target.closest('[data-qty]');if(!input)return;const room=state.rooms.find(r=>r.id===input.dataset.room),p=byId.get(input.dataset.qty);room.overrides[p.id]=input.value===''?'0':input.value;input.setAttribute('aria-invalid',String(input.value!==''&&!validQuantity(p,input.value)));notify();refreshTotals();syncCatalog();renderSelected();};
 find('c19Selected').addEventListener('focusout',e=>{if(e.target.matches('[data-qty]'))setTimeout(renderSelected,0);});
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.property){state.property=b.dataset.property;picked='';notify();render();}
  else if(b.dataset.kind){const r=active();if(r.kind!==b.dataset.kind){if(Object.keys(r.overrides).length&&!confirm(t('Zmienić zakres? Ręczne zmiany w tym pomieszczeniu zostaną usunięte.','Змінити вид ремонту? Ручні зміни в цьому розділі буде скинуто.')))return;r.kind=b.dataset.kind;r.area='';r.geometry=null;r.overrides={};dimOpen=false;category=({bath:'bath',tile:'tile',floor:'floor',walls:'walls',room:'walls',kitchen:'floor'})[r.kind];picked='';search='';notify();render();}}
  else if(b.dataset.group){category=b.dataset.group;search='';picked='';find('c19Search').value='';renderCatalog();}
  else if(b.dataset.work){const p=byId.get(b.dataset.work);if(p.priceMode==='percent'){setQuantity(p.id,quantities(active(),state.property)[p.id]>0?'0':'1');return;}picked=picked===p.id?'':p.id;for(const row of find('c19Catalog').querySelectorAll('[data-entry]'))row.querySelector('.c19-inline').hidden=row.dataset.entry!==picked;if(picked)find('c19Catalog').querySelector('[data-catalog-qty="'+picked+'"]').focus({preventScroll:true});}
  else if(b.dataset.clear){setQuantity(b.dataset.clear,'0');picked='';b.closest('.c19-inline').hidden=true;}
  else if(b.dataset.switch){state.active=b.dataset.switch;picked='';search='';dimOpen=false;notify();render();}
  else if(b.id==='c19DeleteRoom'&&confirm(t('Usunąć pomieszczenie?','Видалити приміщення?'))){state.rooms=state.rooms.filter(r=>r.id!==state.active);state.active=state.rooms[0].id;picked='';dimOpen=false;notify();render();}
  else if(b.dataset.remove){const r=state.rooms.find(r=>r.id===b.dataset.room);r.overrides[b.dataset.remove]='0';notify();refreshTotals();syncCatalog();renderSelected();}
 });
 find('c19Inquiry').onclick=()=>{const e=estimate(state);if(!e.invalid)callbacks.onInquiry?.(makeMessage(e));};
 find('c19Messenger').onclick=async()=>{const e=estimate(state);if(e.invalid)return;const message=makeMessage(e).msg;let copied=false;try{await navigator.clipboard.writeText(message);copied=true;}catch(err){}find('c19Status').textContent=copied?t('Skopiowano wycenę. Wklej ją w Messengerze.','Кошторис скопійовано. Вставте його в Messenger.'):t('Możesz opisać zakres prac w Messengerze.','Опишіть роботи в Messenger.');};
 find('c19Messenger').addEventListener('click',()=>window.open('https://m.me/61592581974934','_blank','noopener,noreferrer'));
 render();
 return {setLanguage(l){lang=l==='ua'?'ua':'pl';render();},snapshot:()=>makeMessage(estimate(state))};
}
root.TZCalculator={mount};
})(typeof globalThis==='object'?globalThis:this);
