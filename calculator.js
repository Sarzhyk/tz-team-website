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
const newRoom=id=>({id:String(id),kind:'',area:'',geometry:null,overrides:{},surfaceOff:{}});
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
  const n=quantities[x.id]||0;if(!(n>0)||!validQuantity(x,n))continue;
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



const visualFixtures={
 bath:[['inquiry-bath','bath','Wanna','Ванна'],['inquiry-shower','shower','Prysznic','Душова'],['inquiry-wc','wc','WC','Унітаз'],['inquiry-sink','sink','Umywalka','Умивальник'],['inquiry-tap','tap','Bateria','Змішувач'],['inquiry-mirror','mirror','Lustro','Дзеркало'],['inquiry-hydro','hydro','Hydroizolacja','Гідроізоляція'],['price2026-electric-03','light','Oświetlenie','Освітлення']],
 room:[['price2026-furniture-03','sofa','Łóżko / sofa','Ліжко / диван'],['price2026-furniture-04','wardrobe','Szafa','Шафа'],['price2026-furniture-02','table','Stół / komoda','Стіл / комод'],['price2026-electric-03','light','Oświetlenie','Освітлення'],['price2026-electric-01','socket','Gniazdko','Розетка']],
 kitchen:[['price2026-furniture-07','kitchen','Montaż kuchni','Монтаж кухні'],['inquiry-tap','tap','Bateria','Змішувач'],['price2026-furniture-02','table','Stół / komoda','Стіл / комод'],['price2026-electric-03','light','Oświetlenie','Освітлення'],['price2026-electric-01','socket','Gniazdko','Розетка']]
};

function surfaceIds(kind,surface){
 const tile=['price2026-tile-01','price2026-tile-10'];
 const floor=['price2026-floor-01','price2026-floor-07','price2026-skirting-01'];
 const wall=['price2026-putty-01','price2026-putty-03','price2026-painting-01','price2026-painting-04'];
 if(kind==='bath')return tile;
 if(surface==='floor')return kind==='room'||kind==='floor'?floor:kind==='kitchen'||kind==='tile'?tile:[];
 return ['room','kitchen','walls'].includes(kind)?wall:[];
}
function applySurfaceChoices(room,base,area){
 const off=room.surfaceOff||{};
 if(room.kind==='bath'){
  for(const id of surfaceIds('bath','floor')){
   if(!base[id])continue;
   const floor=Math.min(area,base[id]),wall=Math.max(0,base[id]-floor);
   base[id]=roundQty((off.floor?0:floor)+(off.wall?0:wall));
  }
 }else for(const s of ['floor','wall'])if(off[s])for(const id of surfaceIds(room.kind,s))if(own(base,id))base[id]=0;
}

function quantities(room,property){
 const area=parse(room.area),base=buildTemplateQuantities(room.kind,area,property,room.geometry);
 applySurfaceChoices(room,base,area);
 for(const [id,value] of Object.entries(room.overrides)){const p=byId.get(id);if(!p)continue;base[id]=validQuantity(p,value)?parse(value):0;}
 return base;
}
function estimate(state){
 const rooms=state.rooms.map(room=>{
  const q=quantities(room,state.property),rows=priceRows(publicPrices,q,state.property);
  const invalid=Boolean(room.kind&&room.area!==''&&!(parse(room.area)>=1&&parse(room.area)<=500))||Object.entries(q).some(([id,v])=>{const p=byId.get(id);return p&&(!p.oldOnly||state.property==='old')&&!validQuantity(p,v);})||Object.entries(room.overrides).some(([id,v])=>{const p=byId.get(id);return p&&(!p.oldOnly||state.property==='old')&&!validQuantity(p,v);});
  return {room,q,rows,invalid,incomplete:Boolean(room.kind&&room.area==='')};
 });
 const rows=rooms.flatMap(r=>r.rows.map(row=>({...row,roomId:r.room.id})));
 return {rooms,rows,summary:totals(rows),invalid:rooms.some(r=>r.invalid),incomplete:rooms.some(r=>r.incomplete)};
}
function cleanRoom(d,id){
 const kind=own(quickLabels,d?.kind)?d.kind:'',area=typeof d?.area==='string'&&d.area.length<=20?d.area:'';
 const overrides={};for(const [key,value] of Object.entries(d?.overrides||{})){const p=byId.get(key);if(p&&typeof value==='string'&&value.length<=20)overrides[key]=value;}
 const g=d?.geometry,geom=g&&Number.isFinite(g.floor)&&Number.isFinite(g.perimeter)&&g.floor>0&&g.perimeter>0?{floor:g.floor,perimeter:g.perimeter}:null;
 return {id,kind,area,geometry:geom,overrides,surfaceOff:{floor:d?.surfaceOff?.floor===true,wall:d?.surfaceOff?.wall===true}};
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
 const key='tzteam-calculator-v20',legacy='tzteam-calculator-v19';
 let mode='room',lang='pl',category='walls',query='',selected=false,review=false;
 let states={room:fresh(),manual:fresh()};
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(saved){states={room:restore(saved.room),manual:restore(saved.manual)};mode=saved.mode==='manual'?'manual':'room';}
  else{
   const old=JSON.parse(localStorage.getItem(legacy)||'null');
   if(old){const v=restore(old),r=v.rooms.filter(x=>['bath','room','kitchen','tile','walls','floor'].includes(x.kind)),m=v.rooms.filter(x=>!['bath','room','kitchen','tile','walls','floor'].includes(x.kind)).map(x=>({...x,kind:'',area:'',geometry:null,overrides:Object.fromEntries(Object.entries(quantities(x,v.property)).map(([id,n])=>[id,String(n)]))}));
    for(const [k,rooms] of [['room',r],['manual',m]])if(rooms.length)states[k]=restore({...v,rooms,active:rooms.some(x=>x.id===v.active)?v.active:rooms[0].id});
    mode=r.some(x=>x.id===v.active)?'room':m.length?'manual':'room';
   }
  }
 }catch(e){}
 const state=()=>states[mode],active=()=>state().rooms.find(r=>r.id===state().active),current=()=>estimate(state());
 const t=(pl,ua)=>lang==='ua'?ua:pl, name=p=>lang==='ua'?p.uk:p.pl,label=r=>quickLabels[r.kind]?.[lang]||t('Osobne prace','Окремі роботи');
 const unit=p=>lang==='ua'?unitUA[p.unit]||p.unit:p.unit;
 const rate=p=>p.priceMode==='individual'?t('Wycena indywidualna','Індивідуальна ціна'):p.priceMode==='percent'?'+'+p.percent+'%':amountText(p.cents,p.priceMode==='range'?p.maxCents:p.priceMode==='from'?null:p.cents,lang)+' / '+unit(p);
 const find=id=>host.querySelector('#'+id);
 host.innerHTML='<div class="c20-shell"><div id="c20Mode" class="c20-segment"></div><div id="c20Rooms" class="c20-rooms" hidden></div><section id="c20Room"><div class="c27-picker"><button id="c27Kind" type="button" aria-expanded="false" aria-controls="c19Services"></button><button id="c20AddRoom" type="button" class="c27-add">+</button><button id="c20Delete" type="button" class="c27-add" hidden>×</button><div id="c19Services" class="c20-services" hidden></div></div><div id="c20Property" class="c20-segment c20-property"></div><div id="c20AreaBlock" hidden><label for="c19Area" id="c20AreaLabel"></label><div class="c20-area"><input id="c20Range" type="range" min="0" max="50" step="1"><label class="c20-number"><input id="c19Area" inputmode="decimal" enterkeyhint="done" maxlength="12" placeholder="0"><span>m²</span></label></div><button id="c20MeasureToggle" type="button" aria-expanded="false" aria-controls="c20Measure"></button><div id="c20Measure" hidden><div class="c20-measure-grid"><label><span id="c20LengthLabel"></span><span class="c20-number"><input id="c20Length" inputmode="decimal" enterkeyhint="done" maxlength="12" placeholder="0"><span>m</span></span></label><label><span id="c20WidthLabel"></span><span class="c20-number"><input id="c20Width" inputmode="decimal" enterkeyhint="done" maxlength="12" placeholder="0"><span>m</span></span></label></div><button id="c20MeasureApply" type="button"></button><small id="c20MeasureError" role="status" hidden></small></div><small id="c20AreaHint" hidden></small></div><div id="c21Model" class="c21-model"></div><section id="c22Fixtures" class="c22-fixtures" hidden></section><div id="c20RoomActions" class="c20-line"><button id="c20Review" type="button" class="c20-link"></button></div></section><section id="c20Manual" hidden><input id="c20Search" type="search" autocomplete="off"><div id="c20Groups" class="c20-groups"></div><div class="c20-line"><strong id="c20CatalogTitle"></strong><button id="c20Selected" class="c20-link" type="button"></button></div><div id="c20Catalog" class="c20-catalog" tabindex="0"></div></section><div class="c20-line"><small id="c20Count"></small><button id="c20Reset" type="button" class="c20-reset" hidden></button></div><div class="c25-bottom"><div class="c20-display"><div class="c20-display-head"><span id="c20TotalLabel"></span><button id="c20Info" type="button" aria-expanded="false" aria-controls="c20Explanation">ⓘ</button></div><strong id="c19Total" aria-live="polite">— zł</strong><small id="c20Note" hidden></small><div id="c20Explanation" hidden><p id="c20ExplanationText"></p><p id="c20Assumptions" hidden></p></div></div><div class="c20-contact"><button id="c19Inquiry" class="c20-primary" type="button"></button><button id="c19Messenger" class="c20-messenger" type="button">Messenger</button></div><p id="c20Status" role="status"></p></div></div>';
 function save(){try{localStorage.setItem(key,JSON.stringify({mode,...states}));}catch(e){}}
 function change(){save();callbacks.onChange?.(current());}
 function caption(e){return e.invalid||!e.rows.length?'— zł':totalLabel({...e,incomplete:false},lang);}
 function message(e){
  const rows=e.rooms.filter(({room,rows})=>room.kind||rows.length).flatMap(({room,rows})=>[label(room)+(room.area?' · '+room.area+' m²':room.kind?' · powierzchnia do ustalenia':''),...(!e.invalid?rows:[]).map(r=>r.pl+': '+(r.lo===null?'Do indywidualnej wyceny':amountText(r.lo,r.hi,'pl')))]);
  return {total:e.invalid?'—':caption(e),scope:propertyLabels[state().property][lang],rows:e.invalid?[]:e.rows,msg:['Dzień dobry, proszę o wycenę remontu.','Rodzaj inwestycji: '+propertyLabels[state().property].pl,...rows,...(!e.invalid&&e.summary.count?[(e.incomplete?'Suma częściowa (niepełny zakres): ':'Orientacyjny koszt wybranych prac: ')+totalLabel({...e,incomplete:false},'pl')]:[]),...(e.summary.pending?['Pozycje bez ustalonej ceny nie są wliczone.']:[]),'Bez kosztów materiałów.'].join('\n')};
 }

 // A schematic axonometric preview driven by the real estimate state.
 let modelKey='',modelPulse='',fixtureKey='',fixtureShape='',openScope='',scopeRoom='',areaFrame=0;
 const previousQty=new Map();
 function drawModel(){
  const hostModel=find('c21Model'),r=active();
  hostModel.hidden=mode!=='room';if(hostModel.hidden)return;
  const valid=parse(r.area)>=1&&parse(r.area)<=500, a=valid?parse(r.area):9;
  if(!valid||!r.kind){const k=JSON.stringify(['empty',lang,r.id,r.kind]);if(modelKey!==k){modelKey=k;hostModel.innerHTML='<div class="c28-empty-preview"><span>'+svg(serviceIcons[r.kind]||'grid')+'</span><small>'+esc(r.kind?t('Podgląd pomieszczenia','Попередній вигляд приміщення'):t('Wybierz pomieszczenie','Оберіть приміщення'))+'</small></div>';}return;}
  const isWall=r.kind==='walls',isFlat=['tile','floor'].includes(r.kind);
  let w=Math.sqrt(a),d=w,h=2.5;
  if(isWall){w=a/h;d=Math.min(2,w*.65);}
  else if(r.geometry&&valid){const half=r.geometry.perimeter/2,disc=Math.max(0,half*half-4*a);w=(half+Math.sqrt(disc))/2;d=a/w;}
  const actualW=w,actualD=d;
  // Keep a readable, representative scene at extreme sizes; calculations always use the real area.
  const furnishingRoom=['bath','room','kitchen'].includes(r.kind);
  if(furnishingRoom){
   const range={bath:[2.85,3.1,4.0,4.1],room:[3.45,3.4,5.0,4.8],kitchen:[3.3,3.1,4.8,4.4]}[r.kind];
   w=Math.max(range[0],Math.min(range[2],w));d=Math.max(range[1],Math.min(range[3],d));
  }
  const schematic=Math.abs(w-actualW)>.015||Math.abs(d-actualD)>.015;
  const q=quantities(r,state().property);
  const surfaces=['floor','wall'].map(s=>{
   const ids=surfaceIds(r.kind,s);
   const custom=ids.some(id=>own(r.overrides,id));
   const on=valid&&ids.length>0&&(custom?ids.some(id=>q[id]>0):!r.surfaceOff?.[s]);
   return {s,ids,custom,on};
  });
  const fixtures=visualFixtures[r.kind]||[],visible=fixtures.filter(([id])=>valid&&q[id]>0).map(x=>x[1]);
  const key=JSON.stringify([lang,r.id,r.kind,r.area,r.geometry,state().property,surfaces.map(x=>[x.on,x.custom]),visible]);
  if(key===modelKey){modelPulse='';return;}modelKey=key;
  if(isWall||isFlat){drawMaterialSample(hostModel,r,valid,a,surfaces);modelPulse='';return;}
  const [fl,wa]=surfaces;
  const s=Math.min(300/(.866*(w+d+.3)),184/(h+.45*(w+d)+.2)),cx=170+(d-w)*.433*s,cy=24+h*s,th=.095;
  const P=(x,y,z)=>[cx+(x-z)*.866*s,cy+(x+z)*.45*s-y*s];
  const p=xyz=>P(...xyz).map(v=>v.toFixed(2)).join(',');
  const poly=(pts,fill,stroke='none',extra='')=>'<polygon points="'+pts.map(p).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".35" stroke-linejoin="round" '+extra+'/>';
  const line=(a,b,color,op=.7)=>'<line x1="'+P(...a)[0]+'" y1="'+P(...a)[1]+'" x2="'+P(...b)[0]+'" y2="'+P(...b)[1]+'" stroke="'+color+'" stroke-opacity="'+op+'" stroke-width=".65"/>';
  const txt=(x,y,label,fill='#cbb9a4')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="10" text-anchor="middle">'+esc(label)+'</text>';
  let out='<defs><linearGradient id="c21WallA" x2="1" y2="1"><stop stop-color="#a49b8c"/><stop offset="1" stop-color="#6b645b"/></linearGradient><linearGradient id="c21WallB" x2="0" y2="1"><stop stop-color="#b7ad9e"/><stop offset="1" stop-color="#8d8374"/></linearGradient><linearGradient id="c21Slab" x2="1" y2="1"><stop stop-color="#8b8173"/><stop offset="1" stop-color="#565049"/></linearGradient><radialGradient id="c21Shadow"><stop stop-color="#080706" stop-opacity=".64"/><stop offset="1" stop-color="#080706" stop-opacity="0"/></radialGradient></defs>';
  out+='<ellipse cx="170" cy="196" rx="153" ry="27" fill="url(#c21Shadow)"/>';
  out+=poly([[0,0,d],[w,0,d],[w,-.17,d],[0,-.17,d]],'#62554a','#a19079');
  out+=poly([[w,0,0],[w,0,d],[w,-.17,d],[w,-.17,0]],'#423a32','#8c7c67');
  out+=poly([[-th,0,d],[0,0,d],[0,h,d],[-th,h,d]],'#8e806d','#bba98e');
  out+=poly([[w,0,0],[w,0,-th],[w,h,-th],[w,h,0]],'#807262','#b5a38b');
  out+=poly([[-th,h,d],[0,h,d],[0,h,0],[-th,h,-th]],'#dccbb1','#efddc3');
  out+=poly([[-th,h,-th],[w,h,-th],[w,h,0],[0,h,0]],'#e0d0b8','#ebd9bf');
  const hit=s=>'class="c21-hit" data-surface="'+s+'"';
  out+=poly([[0,0,0],[0,0,d],[0,h,d],[0,h,0]],'url(#c21WallA)','#c3b39d',hit('wall'));
  out+=poly([[0,0,0],[w,0,0],[w,h,0],[0,h,0]],'url(#c21WallB)','#c3b39d',hit('wall'));
  out+=poly([[0,0,0],[w,0,0],[w,0,d],[0,0,d]],'url(#c21Slab)','#a99983',hit('floor'));
  const tiledWall=r.kind==='bath',wood=['room','floor'].includes(r.kind);
  const group=(surface)=>'<g pointer-events="none" class="'+(modelPulse===surface?'c21-reveal':'')+'">';
  if(wa.on){
   out+=group('wall');
   if(tiledWall){
    const ny=5,nx=Math.min(22,Math.ceil(w/.60)),nz=Math.min(22,Math.ceil(d/.60));
    for(let j=0;j<ny;j++){
     for(let i=0;i<nx;i++){const x=i*w/nx,X=(i+1)*w/nx,y=j*h/ny,Y=(j+1)*h/ny,g=.009;out+=poly([[x+g,y+g,0],[X-g,y+g,0],[X-g,Y-g,0],[x+g,Y-g,0]],['#e4ded2','#e2dacf','#e6dfd4'][(i+2*j)%3],'#bcb2a4','style="--delay:'+Math.min(280,(i+j)*24)+'ms"');}
     for(let i=0;i<nz;i++){const z=i*d/nz,Z=(i+1)*d/nz,y=j*h/ny,Y=(j+1)*h/ny,g=.009;out+=poly([[0,y+g,z+g],[0,y+g,Z-g],[0,Y-g,Z-g],[0,Y-g,z+g]],['#c8c0b3','#c5bdb0','#ccc3b6'][(i+2*j)%3],'#a69c8d','style="--delay:'+Math.min(280,(i+j)*24)+'ms"');}
    }
   }else{
    out+=poly([[0,0,0],[0,0,d],[0,h,d],[0,h,0]],'#bfb1a0');
    out+=poly([[0,0,0],[w,0,0],[w,h,0],[0,h,0]],'#e0d5c5');
   }
   out+='</g>';
  }
  if(fl.on){
   out+=group('floor');
   const nx=Math.min(30,Math.ceil(w/(wood?.20:.60))),nz=Math.min(25,Math.ceil(d/(wood?1.2:.60)));
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    let x=i*w/nx,X=(i+1)*w/nx,z=j*d/nz,Z=(j+1)*d/nz,g=.008;
    const col=wood?['#b19a80','#bda78e','#a99479','#b6a086'][(i*3+j)%4]:['#c6bdae','#c4bbad','#c9c0b2','#c5bcaf'][(i*3+j)%4];
    out+=poly([[x+g,.005,z+g],[X-g,.005,z+g],[X-g,.005,Z-g],[x+g,.005,Z-g]],col,wood?'#917c65':'#a59a8a','style="--delay:'+Math.min(280,(i+j)*22)+'ms"');
    if(wood)out+=line([x+(X-x)*.35,.01,z+g],[x+(X-x)*.35,.01,Z-g],'#79624c',.12);
   }
   out+='</g>';
  }
  out+='<g pointer-events="none">';
  out+=poly([[0,0,0],[0,.09,0],[0,.09,d],[0,0,d]],'#52483b','none','opacity=".23"');
  out+=poly([[0,0,0],[w,0,0],[w,.09,0],[0,.09,0]],'#52483b','none','opacity=".18"');
  out+=line([0,0,0],[0,h,0],'#5b4f40');out+=line([0,h,0],[0,h,d],'#f1dec4');out+=line([0,h,0],[w,h,0],'#f1dec4');
  out+='</g>';if(valid)out+=drawFixtures({P,poly,line,p,w,d,h,visible,pulse:modelPulse,kind:r.kind});out+='<g pointer-events="none">';
  if(valid&&!schematic){
   const dim=(a,b,dx,dy,label)=>{let [x,y]=P(...a),[X,Y]=P(...b);return '<g fill="none" stroke="#aa9982" stroke-width=".65"><path d="M'+x+' '+y+'l'+dx+' '+dy+' M'+X+' '+Y+'l'+dx+' '+dy+' M'+(x+dx)+' '+(y+dy)+'L'+(X+dx)+' '+(Y+dy)+'"/></g>'+txt((x+X)/2+dx,(y+Y)/2+dy+10,label);};
   if(!isWall){out+=dim([0,0,d],[w,0,d],-6,10,nf.format(w)+' m');out+=dim([w,0,d],[w,0,0],6,10,nf.format(d)+' m');}
   else {out+=dim([0,0,0],[w,0,0],0,8,nf.format(w)+' m');}
  }
  out+='</g>';
  const textFor=x=>x.s==='floor'?t('Podłoga','Підлога'):t('Ściany','Стіни');
  const controls=surfaces.map(x=>'<button type="button" class="c21-surface-toggle" data-surface="'+x.s+'" aria-pressed="'+x.on+'" '+(r.kind&&!x.ids.length?'disabled':'')+'><span class="c21-indicator"></span>'+esc(textFor(x))+(x.custom?' · '+esc(t('własne','власні')):'')+'</button>').join('');
  hostModel.innerHTML='<div class="c21-scene"><div class="c21-model-head"><span>'+esc(t('MODEL POMIESZCZENIA','МОДЕЛЬ ПРИМІЩЕННЯ'))+'</span><b>'+(valid?esc(nf.format(a))+' m²':'— m²')+'</b></div><svg viewBox="0 0 340 238" role="img" aria-label="'+esc(t('Schemat pomieszczenia','Схема приміщення'))+'">'+out+'</svg><div class="c21-surface-controls">'+controls+'</div></div><small class="c21-model-hint">'+esc(!r.kind?t('Wybierz pomieszczenie lub powierzchnię','Оберіть приміщення або поверхню'):!valid?t('Podaj powierzchnię, aby zobaczyć zakres prac','Вкажіть площу, щоб побачити обсяг робіт'):surfaces.some(x=>x.custom)?t('Własne ilości edytuj w wykazie prac','Власні кількості редагуйте у переліку робіт'):t('Dotknij ściany lub podłogi, aby zmienić zakres','Натисніть на стіну чи підлогу, щоб змінити роботи'))+'</small>';
  const note=document.createElement('small');note.className='c21-scale-note c26-stable-note';
  note.textContent=schematic&&valid?t('Schemat poglądowy, nie w skali','Умовна схема, не в масштабі')+' · '+nf.format(actualW)+' × '+nf.format(actualD)+' m':'';
  hostModel.querySelector('.c21-scene').append(note);
  modelPulse='';
 }
 find('c21Model').addEventListener('click',e=>{
  const item=e.target.closest('[data-surface]');if(!item||item.disabled)return;
  const r=active(),surface=item.dataset.surface;
  if(!r.kind){host.querySelector('[data-kind="'+(surface==='floor'?'floor':'walls')+'"]')?.click();return;}
  const ids=surfaceIds(r.kind,surface);if(!ids.length)return;
  if(!(parse(r.area)>=1&&parse(r.area)<=500)){find('c19Area').focus();return;}
  if(ids.some(id=>own(r.overrides,id))){review=true;query='';render();find('c20Catalog').scrollIntoView({block:'nearest'});return;}
  r.surfaceOff=r.surfaceOff||{};r.surfaceOff[surface]=!r.surfaceOff[surface];modelPulse=surface;change();refresh();if(review)catalog();
 });



 function drawMaterialSample(hostModel,r,valid,a,surfaces){
  const wall=r.kind==='walls',wood=r.kind==='floor',surface=wall?'wall':'floor',activeSurface=surfaces.find(x=>x.s===surface),on=activeSurface.on;
  const P=(x,y,z)=>[170+(x-z)*36,wall?153+(x+z)*15-y*36:117+(x+z)*19-y*36];
  // A bounded material sample represents a total measured surface, not an invented room length.
  const W=wall?3.15:3.55,D=wall?1.05:2.95,H=2.5;
  const at=pts=>pts.map(v=>P(...v).map(n=>n.toFixed(2)).join(',')).join(' ');
  const poly=(pts,fill,extra='')=>'<polygon points="'+at(pts)+'" fill="'+fill+'" '+extra+'/>';
  const line=(a,b,col,sw=.5)=>'<path d="M'+P(...a).join(',')+'L'+P(...b).join(',')+'" stroke="'+col+'" stroke-width="'+sw+'" fill="none"/>';
  const hit='class="c21-hit" data-surface="'+surface+'" stroke="#b8a995" stroke-width=".45"';
  let svg='<defs><linearGradient id="c24Bare" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9d968b"/><stop offset="1" stop-color="#716c64"/></linearGradient><linearGradient id="c24Paint" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#f3efe5"/><stop offset="1" stop-color="#c4baaa"/></linearGradient><linearGradient id="c24Side"><stop stop-color="#ada293"/><stop offset="1" stop-color="#d1c6b7"/></linearGradient><radialGradient id="c24Shadow"><stop stop-color="#090807" stop-opacity=".65"/><stop offset="1" stop-color="#090807" stop-opacity="0"/></radialGradient></defs>';
  svg+='<ellipse cx="170" cy="205" rx="132" ry="22" fill="url(#c24Shadow)"/>';
  if(wall){
   // Short return is only a cutaway of a wall, never the area divided by height.
   svg+=poly([[-W/2,0,-D/2],[W/2,0,-D/2],[W/2,0,D/2],[-W/2,0,D/2]],'#81766a');
   svg+=poly([[-W/2,0,D/2],[W/2,0,D/2],[W/2,-.14,D/2],[-W/2,-.14,D/2]],'#554b40');
   svg+=poly([[W/2,0,-D/2],[W/2,0,D/2],[W/2,-.14,D/2],[W/2,-.14,-D/2]],'#403a32');
   svg+=poly([[-W/2,0,-D/2],[-W/2,0,D/2],[-W/2,H,D/2],[-W/2,H,-D/2]],on?'url(#c24Side)':'#837e75',hit);
   svg+=poly([[-W/2,0,-D/2],[W/2,0,-D/2],[W/2,H,-D/2],[-W/2,H,-D/2]],on?'url(#c24Paint)':'url(#c24Bare)',hit);
   svg+=poly([[-W/2,H,-D/2],[-W/2,H,D/2],[-W/2-.10,H,D/2],[-W/2-.10,H,-D/2-.10]],'#eee5d6');
   svg+=poly([[-W/2,H,-D/2],[W/2,H,-D/2],[W/2,H,-D/2-.10],[-W/2-.10,H,-D/2-.10]],'#f3e9d8');
   svg+=line([-W/2,.055,-D/2],[W/2,.055,-D/2],'#675d51',1.2);
   if(on){
    const pos=P(0,1.30,-D/2-.001);
    svg+='<g pointer-events="none"><path d="M'+(pos[0]-15)+' '+(pos[1]-14)+'l24 10 0 12 -24 -10Z" fill="#ded2c2" stroke="#a09281" stroke-width=".45"/><path d="M'+(pos[0]+9)+' '+(pos[1]+2)+'l9 4 -1 13 -8 -3 0 13" fill="none" stroke="#756b5c" stroke-width="1.1"/><path d="M'+(pos[0]+9)+' '+(pos[1]+29)+'l0 10" stroke="#9e7954" stroke-width="4" stroke-linecap="round"/></g>';
   }
  }else{
   const x0=-W/2,z0=-D/2;
   svg+=poly([[x0,0,D/2],[W/2,0,D/2],[W/2,-.19,D/2],[x0,-.19,D/2]],'#766451');
   svg+=poly([[W/2,0,z0],[W/2,0,D/2],[W/2,-.19,D/2],[W/2,-.19,z0]],'#554b40');
   svg+=poly([[x0,0,z0],[W/2,0,z0],[W/2,0,D/2],[x0,0,D/2]],'url(#c24Bare)',hit);
   if(on){
    svg+='<g pointer-events="none" class="'+(modelPulse===surface?'c21-reveal':'')+'">';
    const dx=wood?.22:.60,dz=wood?1.16:.60;
    for(let i=0,x=x0;x<W/2-.001;i++,x=x0+i*dx){
     const X=Math.min(W/2,x+dx);
     for(let j=0,z=z0-(wood?(i%3)*dz/3:0);z<D/2-.001;j++,z+=dz){
      const Z=Math.min(D/2,z+dz),zz=Math.max(z,z0),g=.004;if(Z-zz<.01)continue;
      const colors=wood?['#b7a086','#c2ac91','#a99175','#bba489']:['#e4dfd5','#ded7ca','#e0dace','#d8d1c5'];
      svg+=poly([[x+g,.006,zz+g],[X-g,.006,zz+g],[X-g,.006,Z-g],[x+g,.006,Z-g]],colors[(i*3+j)%4],'stroke="'+(wood?'#88715a':'#b8afa1')+'" stroke-width=".32" style="--delay:'+Math.min(250,(i+j)*17)+'ms"');
      if(wood)for(let k=1;k<=2;k++)svg+=line([x+(X-x)*k/3,.008,zz+.008],[x+(X-x)*k/3,.008,Z-.008],'#ad967a',.28);
     }
    }
    svg+='</g>';
   }
  }
  const label=wall?t('Wykończenie ścian','Оздоблення стін'):wood?t('Panele podłogowe','Підлогове покриття'):t('Układanie płytek','Укладання плитки');
  const title=wall?t('FRAGMENT ŚCIANY','ФРАГМЕНТ СТІНИ'):t('PRÓBKA POWIERZCHNI','ЗРАЗОК ПОВЕРХНІ');
  hostModel.innerHTML='<div class="c21-scene c24-sample"><div class="c21-model-head"><span>'+esc(title)+'</span><b>'+(valid?esc(nf.format(a))+' m²':'— m²')+'</b></div><svg viewBox="0 0 340 238" role="img" aria-label="'+esc(label)+'">'+svg+'</svg><div class="c21-surface-controls"><button type="button" class="c21-surface-toggle" data-surface="'+surface+'" aria-pressed="'+on+'"><span class="c21-indicator"></span>'+esc(label)+'</button></div><small class="c21-scale-note">'+esc(t('Próbka materiału · powierzchnia całkowita powyżej','Зразок матеріалу · загальна площа вказана вище'))+'</small></div><small class="c21-model-hint">'+esc(t('Dotknij powierzchni, aby zmienić zakres','Натисніть на поверхню, щоб змінити роботи'))+'</small>';
 }

 function drawFixtures({P:project,poly:polygon,line,p:point,w,d,h,visible,pulse,kind}){
  let transform=a=>a;
  const P=(...a)=>project(...transform(a)),p=a=>point(transform(a)),poly=(pts,...args)=>polygon(pts.map(transform),...args);
  const on=id=>visible.includes(id),parts=[],materials=[];const gradCache=new Map();
  const ceramic=['#f6f4ee','#e2ded4','#bbb7ae'],oak=['#bda58d','#a18a73','#79644f'],metal=['#626561','#414540','#30332f'],fabric=['#ded5c8','#c7b9a8','#ab9b89'],worktop=['#ede8dd','#d8cfc0','#b8ac99'];
  const ring=(x,y,z,W,D,r=.06)=>{
   r=Math.max(.001,Math.min(r,W/2,D/2));let pts=[];
   for(const [cx,cz,start] of [[x+W-r,z+r,-Math.PI/2],[x+W-r,z+D-r,0],[x+r,z+D-r,Math.PI/2],[x+r,z+r,Math.PI]])for(let i=0;i<=6;i++){const a=start+i*Math.PI/12;pts.push([cx+Math.cos(a)*r,y,cz+Math.sin(a)*r]);}
   return pts;
  };
  const path=pts=>'M'+pts.map(p).join('L')+'Z';
  const oval=(x,y,z,rx,rz)=>Array.from({length:40},(_,i)=>[x+rx*Math.cos(i*Math.PI/20),y,z+rz*Math.sin(i*Math.PI/20)]);
  const stroke=(pts,col,width=1)=>'<path d="M'+pts.map(p).join('L')+'" fill="none" stroke="'+col+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>';
  const solid=(x,y,z,W,H,D,C=ceramic,R=.025)=>{
   if(W<=0||D<=0||H<=0)return '';
   const a=ring(x,y,z,W,D,R),b=ring(x,y+H,z,W,D,R);let s='';
   for(let i=0;i<a.length;i++){let j=(i+1)%a.length,A=transform(a[i]),B=transform(a[j]),dx=B[0]-A[0],dz=B[2]-A[2];if(dz-dx>0.00001)s+=poly([a[i],a[j],b[j],b[i]],gradient(dz>Math.abs(dx)?C[2]:C[1],true));}
   return s+poly(b,gradient(C[0]));
  };
  const shadow=(x,z,W,D)=>poly(ring(x-.06,.009,z-.06,W+.12,D+.12,.12),'#392d22','none','opacity=".12" filter="url(#c24Contact)"')+poly(ring(x,.011,z,W,D,.08),'#30251c','none','opacity=".20"');
  const gradient=(color,side=false)=>{
   const key=color+side;if(gradCache.has(key))return gradCache.get(key);
   const id='c24Mat'+gradCache.size, rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
   const tone=f=>'rgb('+rgb.map(v=>Math.min(255,Math.round(v*f))).join(',')+')';
   materials.push('<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(side?'.15':'1')+'" y2="1"><stop stop-color="'+tone(side?1.045:1.07)+'"/><stop offset=".52" stop-color="'+color+'"/><stop offset="1" stop-color="'+tone(side?.86:.94)+'"/></linearGradient>');
   const url='url(#'+id+')';gradCache.set(key,url);return url;
  };
  const rim=(outer,inner,color)=>'<path d="'+path(outer)+path(inner)+'" fill-rule="evenodd" fill="'+color+'" stroke="#c6c2b8" stroke-width=".35"/>';
  const basin=(x,y,z,W,D,H=.08)=>{
   const outer=ring(x,y+H,z,W,D,Math.min(W,D)*.23),inner=ring(x+W*.12,y+H+.001,z+D*.12,W*.76,D*.76,Math.min(W,D)*.22);
   return solid(x,y,z,W,H,D,ceramic,Math.min(W,D)*.23)+poly(inner,'#9ca8a5')+poly(ring(x+W*.22,y+H-.035,z+D*.22,W*.56,D*.56,.08),'#cbd3ce')+poly(oval(x+W*.5,y+H-.03,z+D*.52,.025,.021),'#788681')+rim(outer,inner,'#faf8f2');
  };
  const add=(id,depth,body)=>{if(on(id))parts.push({depth,body:'<g pointer-events="none" data-visual="'+id+'" class="'+(pulse===id?'c22-arrive':'')+'">'+body+'</g>'});};
  const faucet=(x,y,z)=>solid(x-.028,y,z-.028,.056,.025,.056,metal,.02)+stroke([[x,y+.02,z],[x,y+.19,z],[x,y+.23,z+.025],[x,y+.23,z+.15],[x,y+.18,z+.15]],'#343b37',1.35)+stroke([[x+.012,y+.06,z],[x+.012,y+.19,z]],'#9da29a',.4);
  if(kind==='bath'){
   const bx=.065,bz=.10,bw=.78,bd=1.70,bh=.55;
   let outer=ring(bx,bh,bz,bw,bd,.19),inner=ring(bx+.085,bh+.002,bz+.10,bw-.17,bd-.20,.15);
   let bath=shadow(bx,bz,bw,bd)+solid(bx+.055,.025,bz+.055,bw-.11,.16,bd-.11,ceramic,.15)+solid(bx,.14,bz,bw,bh-.14,bd,ceramic,.19);
   bath+=poly(inner,'#9ca9a6')+poly(ring(bx+.16,bh-.12,bz+.20,bw-.32,bd-.40,.12),'#d2d9d2')+poly(oval(bx+bw*.5,bh-.11,bz+bd*.78,.028,.031),'#86918a')+rim(outer,inner,'#fbf9f2');
   bath+=poly(oval(bx+bw*.50,bh-.035,bz+.15,.031,.021),'#89928b')+stroke([[bx+.16,bh-.03,bz+.35],[bx+.16,bh-.03,bz+bd-.35]],'#f3f5ed',.6);
   add('bath',bx+bz+bd*.6,bath);
   const sx=w-1.075,sz=.065,sw=1.00,sd=1.00,gh=2.03;
   let shower=shadow(sx,sz,sw,sd)+solid(sx,.01,sz,sw,.075,sd,ceramic,.035);
   shower+=poly(oval(sx+sw*.5,.09,sz+sd*.5,.06,.06),'#747c76');
   shower+=poly([[sx,.085,sz+sd],[sx+sw,.085,sz+sd],[sx+sw,gh,sz+sd],[sx,gh,sz+sd]],'#afc9c4','#5d7069','fill-opacity=".18"');
   shower+=poly([[sx+sw,.085,sz],[sx+sw,.085,sz+sd],[sx+sw,gh,sz+sd],[sx+sw,gh,sz]],'#c3ddd6','#64796f','fill-opacity=".22"');
   for(const [x,z] of [[sx,sz+sd],[sx+sw,sz+sd],[sx+sw,sz]])shower+=stroke([[x,.085,z],[x,gh,z]],'#414943',1.05);
   shower+=stroke([[sx,gh,sz+sd],[sx+sw,gh,sz+sd],[sx+sw,gh,sz]],'#414943',1.1)+stroke([[sx+sw*.24,1.02,sz+sd],[sx+sw*.24,1.20,sz+sd]],'#3b4540',1.3);
   shower+=stroke([[sx+sw*.50,.91,sz+.015],[sx+sw*.50,1.88,sz+.015],[sx+sw*.50,1.88,sz+.22]],'#414943',1.1)+solid(sx+sw*.5-.11,1.86,sz+.16,.22,.025,.18,metal,.025);
   shower+=poly([[sx+sw*.13,.16,sz+sd+.001],[sx+sw*.19,.16,sz+sd+.001],[sx+sw*.64,gh-.12,sz+sd+.001],[sx+sw*.58,gh-.12,sz+sd+.001]],'#f2f8f4','none','fill-opacity=".19"');
   shower+=stroke([[sx+.06,.085,sz+sd-.06],[sx+sw-.06,.085,sz+sd-.06]],'#b3bdb5',.65);
   add('shower',sx+sz+.4,shower);
   const vx=.99,vz=.045,vw=Math.min(.94,w-2.15),vd=.49;
   let vanity=shadow(vx,vz,vw,vd)+solid(vx,.34,vz,vw,.43,vd,oak,.025)+solid(vx-.015,.77,vz-.008,vw+.03,.035,vd+.025,worktop,.015);
   vanity+=basin(vx+.09,.805,vz+.08,vw-.18,vd-.15,.09)+stroke([[vx+.025,.55,vz+vd+.002],[vx+vw-.025,.55,vz+vd+.002]],'#796653',.6);
   vanity+=stroke([[vx+.28,.69,vz+vd+.004],[vx+.48,.69,vz+vd+.004]],'#544a3d',1)+stroke([[vx+.28,.47,vz+vd+.004],[vx+.48,.47,vz+vd+.004]],'#544a3d',1);
   for(let i=0;i<5;i++)vanity+=stroke([[vx+.04,.38+i*.065,vz+vd+.006],[vx+vw-.04,.38+i*.065,vz+vd+.006]],'#d6bca2',.22);
   add('sink',vx+vz+.24,vanity);
   // Toilet faces the open aisle; cistern against the opposite wall.
   const wcZ=d-.48,ww=.39,wd=.69;
   transform=([x,y,z])=>[.065+z,y,wcZ-x];
   let toilet=shadow(0,0,ww,wd)+solid(.045,.025,.19,ww-.09,.29,.43,ceramic,.13)+solid(0,.30,0,ww,.45,.19,ceramic,.045);
   toilet+=basin(-.005,.31,.17,ww+.01,.52,.135)+poly(oval(ww*.5,.751,.085,.038,.024),'#a1aaa2');
   transform=a=>a;
   add('wc',wcZ+.42,toilet);
   const mx=vx+.025,mw=vw-.05;
   let mirror=poly([[mx,1.01,.008],[mx+mw,1.01,.008],[mx+mw,1.78,.008],[mx,1.78,.008]],'#a9b7b1','#504d45');
   mirror+=poly([[mx+.06,1.06,.012],[mx+.15,1.06,.012],[mx+mw-.08,1.73,.012],[mx+mw-.17,1.73,.012]],'#e6eae0','none','opacity=".63"');
   add('mirror',0,mirror);
   add('tap',vx+vz+.48,on('sink')?faucet(vx+vw*.5,.81,vz+.045):faucet(vx+vw*.5,.84,.075));
   if(on('hydro'))parts.push({depth:-1,body:'<g pointer-events="none" data-visual="hydro">'+poly([[.035,.012,.035],[w-.035,.012,.035],[w-.035,.012,d-.035],[.035,.012,d-.035]],'#6a9c8e','#a0cbb9','fill-opacity=".09" stroke-dasharray="3 2"')+'</g>'});
  }
  if(kind==='room'){
   const x=.13,z=.12,W=2.05,D=.92;
   let couch=shadow(x,z,W,D)+solid(x+.06,.035,z+.06,W-.12,.12,D-.12,metal,.035)+solid(x,.15,z,W,.20,D,fabric,.075)+solid(x,.35,z,W,.48,.20,fabric,.075);
   for(let i=0;i<3;i++){
    let xx=x+.17+i*(W-.34)/3,ww=(W-.34)/3-.018;
    couch+=solid(xx,.35,z+.20,ww,.13,D-.25,fabric,.055)+solid(xx,.48,z+.21,ww,.31,.12,['#e7ded1','#cfc2b0','#b5a694'],.05);
   }
   couch+=solid(x,.31,z+.12,.16,.26,D-.15,fabric,.06)+solid(x+W-.16,.31,z+.12,.16,.26,D-.15,fabric,.06);
   for(let i=0;i<3;i++){const xx=x+.18+i*(W-.34)/3,ww=(W-.34)/3-.035;couch+=stroke([[xx+.02,.47,z+D-.06],[xx+ww-.02,.47,z+D-.06]],'#ede3d5',.55);}
   add('sofa',x+z+D*.55,couch);
   const wx=w-1.15-.12,wz=.12,Ww=1.15,Dw=.60;
   let wardrobe=shadow(wx,wz,Ww,Dw)+solid(wx,.025,wz,Ww,2.04,Dw,oak,.014);
   for(let i=0;i<2;i++)wardrobe+=solid(wx+.015+i*Ww/2,.09,wz+Dw-.004,Ww/2-.03,1.95,.025,['#c0ad96','#aa947b','#89715b'],.008);
   wardrobe+=stroke([[wx+Ww*.46,.90,wz+Dw+.027],[wx+Ww*.46,1.12,wz+Dw+.027]],'#49443d',1.2)+stroke([[wx+Ww*.54,.90,wz+Dw+.027],[wx+Ww*.54,1.12,wz+Dw+.027]],'#49443d',1.2);
   add('wardrobe',wx+wz+.30,wardrobe);
  }
  if(kind==='kitchen'){
   const x=.12,z=.065,W=Math.min(3.0,w-.24),D=.61,N=Math.max(4,Math.floor(W/.55)),module=W/N;
   let cab=shadow(x,z,W,D)+solid(x+.035,.025,z+.035,W-.07,.09,D-.07,metal,.012)+solid(x,.115,z,W,.76,D,oak,.012);
   for(let i=0;i<N;i++){
    let xx=x+i*module+.008;
    cab+=solid(xx,.13,z+D-.003,module-.016,.71,.024,['#c1ad94','#a48a6e','#877058'],.009)+stroke([[xx+module*.36,.77,z+D+.023],[xx+module*.64,.77,z+D+.023]],'#4c443a',.8);
   }
   for(let j=0;j<3;j++)cab+=stroke([[x+.03,.29+j*.17,z+D+.026],[x+module-.03,.29+j*.17,z+D+.026]],'#776653',.55);
   cab+=solid(x-.018,.875,z-.01,W+.036,.045,D+.045,worktop,.013);
   const sx=x+W*.29,sz=z+.19;
   cab+=poly(ring(sx,.921,sz,.46,.32,.055),'#82938b','#b8beb1')+poly(ring(sx+.05,.923,sz+.05,.36,.22,.04),'#bac5bc');
   const hx=x+W*.68,hz=z+.14;
   cab+=poly(ring(hx,.922,hz,.45,.40,.02),'#414844','#64706a');
   for(const dx of [.12,.33])for(const dz of [.10,.30])cab+=poly(oval(hx+dx,.925,hz+dz,.075,.069),'#59625d','#90978b');
   const upper=Math.min(2.40,W);
   for(let i=0;i<4;i++)cab+=solid(x+i*upper/4+.006,1.43,z,upper/4-.012,.58,.34,['#ddd4c4','#c4b8a6','#a69784'],.011);
   add('kitchen',x+z+.32,cab);
   add('tap',x+W*.29+z+.8,faucet(x+W*.29+.23,on('kitchen')?.921:.84,z+.14));
  }
  if(on('table')){
   const W=kind==='room'?1.12:1.18,D=kind==='room'?.60:.76,ht=kind==='room'?.43:.75;
   let x=kind==='room'?.70:Math.max(.16,(w-W)/2),z=kind==='room'?1.65:1.64;
   let s=shadow(x,z,W,D);
   for(const [xx,zz] of [[x+.07,z+.07],[x+W-.12,z+.07],[x+.07,z+D-.12],[x+W-.12,z+D-.12]])s+=solid(xx,.015,zz,.045,ht-.065,.045,oak,.006);
   s+=solid(x,ht-.05,z,W,.05,D,oak,.07);
   add('table',x+z+D*.55,s);
  }
  if(on('socket')){
   const x=w-.60,y=.40;add('socket',0,poly([[x,y,.009],[x+.13,y,.009],[x+.13,y+.09,.009],[x,y+.09,.009]],'#f2eee4','#9f998e')+poly([[x+.04,y+.03,.012],[x+.09,y+.03,.012],[x+.09,y+.06,.012],[x+.04,y+.06,.012]],'#777b70'));
  }
  if(on('light')){
   // Wall-mounted fixture is legible in a cutaway with no ceiling plane.
   const x=w*.50,y=2.13,z=.065,[px,py]=P(x,y,z);
   let glow='<ellipse cx="'+px+'" cy="'+(py+5)+'" rx="14" ry="19" fill="#ffe0a6" opacity=".12"/>';
   glow+=solid(x-.12,y-.045,z-.04,.24,.09,.075,metal,.025)+solid(x-.105,y-.025,z+.015,.21,.05,.10,['#fff2c8','#e6d3a1','#c9ae7d'],.025);
   add('light',0,glow);
  }
  return '<defs><filter id="c24Contact" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>'+materials.join('')+'</defs>'+parts.sort((a,b)=>a.depth-b.depth).map(x=>x.body).join('');
 }
 function renderFixtures(){
  const el=find('c22Fixtures'),r=active(),items=visualFixtures[r.kind]||[],a=parse(r.area),valid=a>=1&&a<=500,q=quantities(r,state().property),base=buildTemplateQuantities(r.kind,a,state().property,r.geometry);
  el.hidden=mode!=='room'||!r.kind||!valid;if(el.hidden){fixtureKey='';fixtureShape='';openScope='';scopeRoom='';return;}
  if(scopeRoom!==r.id+':'+r.kind){scopeRoom=r.id+':'+r.kind;openScope='';}
  const fixtureIds=new Set(items.map(x=>x[0]));
  const finish=publicPrices.filter(p=>!fixtureIds.has(p.id)&&(!p.oldOnly||state().property==='old')&&(own(base,p.id)||own(r.overrides,p.id))).map(p=>[p.id,'',p.pl,p.uk]);
  // Keep the complete price catalogue and the detailed quantity editor intact.
  const groups=[
   ['finish',t('Wykończenie','Оздоблення'),t('Ściany, podłoga i pozostałe prace','Стіни, підлога та інші роботи'),'paint',finish],
   ['equipment',t('Wyposażenie','Обладнання'),r.kind==='bath'?t('Wanna, prysznic, WC i inne','Ванна, душова, унітаз та інше'):t('Montaż wyposażenia','Монтаж обладнання'),r.kind==='bath'?'bath':r.kind==='kitchen'?'quick-kitchen':'quick-living',items.filter(x=>!['hydro','light','socket'].includes(x[1]))],
   ['extras',t('Dodatki','Додаткове'),t('Instalacje i przygotowanie','Мережі та підготовка'),'lamp',items.filter(x=>['hydro','light','socket'].includes(x[1]))]
  ].filter(g=>g[4].length||g[0]==='finish');
  const key=JSON.stringify([lang,r.id,r.kind,valid,openScope,groups.map(g=>g[4].map(([id])=>[id,q[id]||0,r.overrides[id]]))]);if(key===fixtureKey)return;fixtureKey=key;
  const summaryFor=(chosen,empty)=>chosen.length?chosen.slice(0,2).map(x=>t(x[2],x[3])).join(' · ')+(chosen.length>2?' +'+(chosen.length-2):''):empty;
  const optionCaption=(p,on)=> (p.priceMode==='individual'?t('Do wyceny','За запитом'):rate(p))+(on?' · '+nf.format(q[p.id])+' '+unit(p):'');
  const shape=JSON.stringify([lang,r.id,r.kind,groups.map(g=>[g[0],g[4].map(x=>x[0])])]);
  if(shape===fixtureShape){
   for(const [group,title,empty,icon,entries] of groups){
    const head=el.querySelector('[data-scope="'+group+'"]'),body=el.querySelector('#c25-'+group),chosen=entries.filter(([id])=>q[id]>0);
    head.setAttribute('aria-expanded',String(openScope===group));body.hidden=openScope!==group;
    head.querySelector('.c25-summary small').textContent=summaryFor(chosen,empty);
    head.querySelector('.c25-counter').textContent=chosen.length+'/'+entries.length;
    for(const [id,v] of entries){
     const p=byId.get(id),on=q[id]>0,b=body.querySelector('['+(v?'data-fixture':'data-finish')+'="'+id+'"]');
     b.setAttribute('aria-pressed',String(on));b.disabled=!valid||own(r.overrides,id)&&!validQuantity(p,r.overrides[id]);
     b.querySelector('.c22-copy small').textContent=optionCaption(p,on);
     b.querySelector('.c22-check').textContent=on?'✓':'';
    }
   }
   return;
  }
  fixtureShape=shape;
  const panels=[];el.innerHTML='<div class="c27-tabs">'+groups.map(([group,title,empty,icon,entries])=>{
   const chosen=entries.filter(([id])=>q[id]>0),expanded=openScope===group;
   const summary=summaryFor(chosen,empty);
   const options=entries.map(([id,v,pl,ua])=>{
    const p=byId.get(id),on=q[id]>0,custom=own(r.overrides,id)&&!validQuantity(p,r.overrides[id]);
    return '<button type="button" class="c22-option" '+(v?'data-fixture':'data-finish')+'="'+id+'" aria-pressed="'+on+'" '+(!valid||custom?'disabled':'')+' title="'+esc(name(p))+'"><span class="c22-copy"><strong>'+esc(t(pl,ua))+'</strong><small>'+esc(optionCaption(p,on))+'</small></span><span class="c22-check" aria-hidden="true">'+(on?'✓':'')+'</span></button>';
   }).join('');
   panels.push('<div id="c25-'+group+'" class="c25-group-body" '+(!expanded?'hidden':'')+'><div class="c22-grid">'+(options||'<small class="c22-hint">'+esc(t('Podaj powierzchnię, aby wybrać prace.','Вкажіть площу, щоб обрати роботи.'))+'</small>')+'</div>'+(group==='finish'?'<button type="button" class="c25-detail" data-detail="1">'+esc(t('Edytuj ilości prac','Редагувати обсяги робіт'))+'</button>':'')+'<button type="button" class="c25-done" data-scope-done="'+group+'">'+esc(t('Gotowe','Готово'))+' ✓</button></div>');
   return '<button type="button" class="c25-group-head" data-scope="'+group+'" aria-expanded="'+expanded+'" aria-controls="c25-'+group+'"><span class="c25-summary"><strong>'+esc(title)+'</strong><small hidden>'+esc(summary)+'</small></span><span class="c25-counter">'+chosen.length+'/'+entries.length+'</span></button>';
  }).join('')+'</div>'+panels.join('');

 }
 find('c22Fixtures').addEventListener('click',e=>{
  const scope=e.target.closest('[data-scope],[data-scope-done],[data-detail]');
  if(scope){
   if(scope.hasAttribute('data-detail')){review=true;query='';render();find('c20Catalog').scrollIntoView({block:'nearest'});return;}
   const group=scope.dataset.scope||scope.dataset.scopeDone;openScope=openScope===group?'':group;renderFixtures();
   find('c22Fixtures').querySelector('[data-scope="'+group+'"]')?.focus({preventScroll:true});return;
  }
  const b=e.target.closest('[data-fixture],[data-finish]');if(!b||b.disabled)return;
  const r=active(),id=b.dataset.fixture||b.dataset.finish,p=byId.get(id);if(!p)return;
  const entry=(visualFixtures[r.kind]||[]).find(x=>x[0]===id);
  const a=parse(r.area);if(!(a>=1&&a<=500))return;
  const q=quantities(r,state().property),base=buildTemplateQuantities(r.kind,a,state().property,r.geometry),memo=mode+':'+r.id+':'+r.kind+':'+id;
  if(q[id]>0){previousQty.set(memo,{value:q[id],area:a});r.overrides[id]='0';}
  else{
   const saved=previousQty.get(memo);
   const value=saved&&saved.area===a?saved.value:base[id]||1;
   const automatic={...base};applySurfaceChoices(r,automatic,a);
   if(value>0&&automatic[id]===value)delete r.overrides[id];else r.overrides[id]=String(value);
  }
  modelPulse=entry?entry[1]:'';
  change();refresh();if(review)catalog();
  find('c22Fixtures').querySelector('['+(entry?'data-fixture':'data-finish')+'="'+id+'"]')?.focus({preventScroll:true});
 });
 function refresh(){
  const e=current(),r=active();
  find('c19Total').textContent=caption(e);
  find('c20TotalLabel').textContent=e.incomplete&&e.rows.length?t('Suma częściowa','Проміжна сума'):e.summary.pending?t('Suma prac z ustaloną ceną','Сума робіт із відомою ціною'):t('Orientacyjny koszt prac','Орієнтовна вартість робіт');
  find('c20Note').hidden=!e.incomplete&&!e.summary.pending&&!e.invalid;find('c20Note').textContent=e.invalid?t('Sprawdź wprowadzone wartości','Перевірте введені значення'):[e.incomplete?t('Uzupełnij powierzchnię: ','Вкажіть площу: ')+e.rooms.filter(x=>x.incomplete).map(x=>label(x.room)).join(', '):'',e.summary.pending?t('Prace poza sumą: ','Робіт поза сумою: ')+e.summary.pending:''].filter(Boolean).join(' · ');find('c20Info').setAttribute('aria-label',t('Informacja o wycenie','Інформація про вартість'));find('c20ExplanationText').textContent=t('Orientacyjna cena robocizny, bez materiałów. Ostateczna wycena zależy od zakresu i trudności prac. Pozycje bez ustalonej ceny nie są wliczone do sumy.','Орієнтовна вартість робіт без матеріалів. Остаточна ціна залежить від обсягу та складності робіт. Позиції без встановленої ціни не включені до суми.');
  find('c20Count').textContent=e.rows.length?t('Pozycje: ','Робіт: ')+e.rows.length:'';
  find('c20Reset').hidden=!state().rooms.some(x=>x.kind||x.area||Object.keys(x.overrides).length);
  find('c20Selected').textContent=selected||review?t('Wszystkie prace','Усі послуги'):t('Wybrane','Вибрано')+' ('+e.rows.length+')';
  find('c20Review').textContent=review?t('Wróć do pomieszczenia','До приміщення'):t('Sprawdź prace','Переглянути роботи')+' ('+(e.rooms.find(x=>x.room.id===r.id)?.rows.length||0)+')';
  find('c20Review').hidden=!review&&!e.rooms.find(x=>x.room.id===r.id)?.rows.length&&!e.invalid;
  find('c20AddRoom').disabled=!r.kind||!(parse(r.area)>=1&&parse(r.area)<=500)||state().rooms.length>=100;
  const ready=!e.invalid&&e.rows.length>0;find('c19Inquiry').disabled=!ready;find('c19Messenger').disabled=!ready;host.querySelector('.c25-bottom').classList.toggle('c25-ready',ready);
  const badArea=r.area!==''&&!(parse(r.area)>=1&&parse(r.area)<=500);find('c19Area').setAttribute('aria-invalid',String(badArea));find('c20AreaHint').hidden=!badArea&&!(r.kind&&r.area==='');find('c20AreaHint').textContent=badArea?t('Wpisz powierzchnię od 1 do 500 m².','Введіть площу від 1 до 500 м².'):r.kind&&r.area===''?t('Podaj powierzchnię pomieszczenia.','Вкажіть площу приміщення.'):'';
  if(!areaFrame)drawModel();renderFixtures();
 }
 function catalog(){
  const r=active(),q=quantities(r,state().property);
  const included=p=>q[p.id]>0||own(r.overrides,p.id)&&(review||!validQuantity(p,r.overrides[p.id]));
  find('c20Search').placeholder=t('Szukaj usługi…','Знайти послугу…');
  find('c20Search').setAttribute('aria-label',find('c20Search').placeholder);
  find('c20Groups').innerHTML=groups.map(g=>'<button type="button" data-group="'+g[0]+'" aria-pressed="'+(!selected&&!query&&category===g[0])+'">'+svg(g[3])+esc(t(g[1],g[2]))+'</button>').join('');
  const only=mode==='room'||selected;
  const items=publicPrices.filter(p=>matches(p,query,only||query?'all':category,state().property)&&(!only||included(p)));
  find('c20CatalogTitle').textContent=only?t('Wybrane prace','Вибрані роботи'):query?t('Wyniki wyszukiwania','Результати пошуку'):t(groups.find(g=>g[0]===category)[1],groups.find(g=>g[0]===category)[2]);
  find('c20Catalog').innerHTML=items.length?items.map(p=>{
   const val=own(r.overrides,p.id)?r.overrides[p.id]:q[p.id]||'';
   return '<div class="c20-row"><div class="c20-work"><strong>'+esc(name(p))+'</strong><small>'+esc(rate(p))+'</small></div>'+(p.priceMode==='percent'?'<button type="button" class="c20-percent" data-percent="'+p.id+'" aria-pressed="'+Boolean(q[p.id])+'">'+(q[p.id]?'✓':'+')+'</button>':'<label class="c20-number"><input data-qty="'+p.id+'" inputmode="'+(p.integer?'numeric':'decimal')+'" enterkeyhint="done" maxlength="12" placeholder="0" value="'+esc(val==='0'?'':val)+'" aria-label="'+esc(name(p)+' · '+t('Ilość','Кількість'))+'" aria-invalid="'+String(val!==''&&!validQuantity(p,val))+'"><span>'+esc(unit(p))+'</span></label>')+'</div>';
  }).join(''):'<p class="c20-empty">'+esc(t('Brak prac do wyświetlenia.','Немає робіт для відображення.'))+'</p>';
  find('c20Groups').hidden=mode==='room';find('c20Search').hidden=mode==='room';find('c20Selected').hidden=mode==='room';
 }
 function render(){
  if(areaFrame){cancelAnimationFrame(areaFrame);areaFrame=0;}
  const r=active();
  find('c20Mode').innerHTML=[['room',t('Pomieszczenia','Приміщення')],['manual',t('Rodzaje prac','Види робіт')]].map(([k,v])=>'<button type="button" data-mode="'+k+'" aria-pressed="'+(mode===k)+'">'+esc(v)+'</button>').join('');
  find('c20Property').innerHTML=['new','old'].map(k=>'<button type="button" data-property="'+k+'" aria-pressed="'+(state().property===k)+'">'+esc(propertyLabels[k][lang])+'</button>').join('');
  find('c20Room').hidden=mode!=='room';find('c20Manual').hidden=mode==='room'&&!review;
  find('c20Property').hidden=false;
  if(mode==='manual')host.querySelector('.c20-shell').insertBefore(find('c20Property'),find('c20Manual'));else host.querySelector('.c27-picker').after(find('c20Property'));
  find('c27Kind').innerHTML='<span>'+esc(r.kind?label(r):t('Wybierz pomieszczenie','Оберіть приміщення'))+'</span><span class="c25-chevron"></span>';
  find('c27Kind').setAttribute('aria-expanded','false');find('c19Services').hidden=true;
  find('c19Services').innerHTML=Object.keys(quickLabels).map(k=>'<button type="button" data-kind="'+k+'" aria-pressed="'+(r.kind===k)+'">'+svg(serviceIcons[k])+esc(quickLabels[k][lang])+'</button>').join('');
  find('c20Rooms').hidden=mode!=='room'||state().rooms.length<2;
  find('c20Rooms').innerHTML=state().rooms.map((x,i)=>'<button type="button" data-room="'+x.id+'" aria-pressed="'+(x.id===r.id)+'">'+(i+1)+'. '+esc(label(x))+(x.kind&&x.area===''?' · !':'')+'</button>').join('');
  find('c20Delete').hidden=state().rooms.length<2;find('c20Delete').setAttribute('aria-label',t('Usuń bieżące pomieszczenie','Видалити поточне приміщення'));
  find('c20AreaBlock').hidden=false;
  find('c20AreaLabel').textContent=!r.kind?t('Powierzchnia pomieszczenia','Площа приміщення'):r.kind==='walls'?t('Powierzchnia ścian','Площа стін'):r.kind==='tile'?t('Powierzchnia płytek','Площа плитки'):t('Powierzchnia podłogi','Площа підлоги');
  find('c20MeasureToggle').innerHTML=svg('area-ruler')+esc(t('Wymiary','Розміри'));find('c20LengthLabel').textContent=t('Długość','Довжина');find('c20WidthLabel').textContent=r.kind==='walls'?t('Wysokość','Висота'):t('Szerokość','Ширина');find('c20MeasureApply').textContent=t('Zastosuj powierzchnię','Застосувати площу');find('c20Measure').hidden=true;find('c20MeasureToggle').setAttribute('aria-expanded','false');find('c20Length').value='';find('c20Width').value='';find('c20MeasureError').hidden=true;find('c19Area').value=r.area;syncRange(r.area);find('c20Range').setAttribute('aria-label',find('c20AreaLabel').textContent);
  find('c20Assumptions').hidden=mode!=='room'||!r.kind;find('c20Assumptions').textContent=r.kind==='walls'?t('Szpachlowanie, gruntowanie, malowanie.','Шпаклювання, ґрунтування, фарбування.'):r.kind==='tile'?t('Płytki standardowe, bez przygotowania podłoża.','Стандартна плитка, без підготовки основи.'):r.kind==='floor'?t('Panele laminowane, bez przygotowania podłoża.','Ламінат, без підготовки основи.'):r.kind==='bath'?t('Orientacyjnie: płytki, sufit i wybrane prace sanitarne. Wyposażenie wybierasz poniżej; instalacje do uzgodnienia. Wysokość 2,5 m, szacowany obwód.','Орієнтовно: плитка, стеля та окремі сантехнічні роботи. Обладнання обирайте нижче; мережі — за погодженням. Висота 2,5 м, периметр приблизний.'):r.kind==='room'?t('Panele, listwy, szpachlowanie i malowanie. Bez instalacji i mebli. Wysokość 2,5 m, szacowany obwód.','Ламінат, плінтуси, шпаклювання та фарбування. Без мереж і меблів. Висота 2,5 м, периметр приблизний.'):t('Płytki, szpachlowanie i malowanie. Bez mebli, AGD i instalacji. Wysokość 2,5 m, szacowany obwód.','Плитка, шпаклювання та фарбування. Без меблів, техніки та мереж. Висота 2,5 м, периметр приблизний.');
  find('c20AddRoom').textContent='+';find('c20AddRoom').setAttribute('aria-label',t('Dodaj pomieszczenie','Додати приміщення'));find('c20Reset').innerHTML='<svg class="c19-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8m0-5v5h5"/></svg>'+esc(t('Wyczyść','Скинути'));find('c19Inquiry').innerHTML=svg('mail')+esc(t('Napisz','Написати'));
  find('c20Search').value=query;catalog();refresh();
 }
 function area(v){active().area=v;active().geometry=null;change();refresh();if(review)catalog();}
 function syncRange(v){const el=find('c20Range'),n=Math.max(0,Math.min(50,parse(v)||0));el.value=n;el.style.setProperty('--progress',(n/50*100)+'%');}
 find('c19Area').oninput=e=>{syncRange(e.target.value);area(e.target.value);};
 find('c20Range').oninput=e=>{const v=e.target.value==='0'?'':e.target.value;find('c19Area').value=v;syncRange(v);
 if(!areaFrame)areaFrame=requestAnimationFrame(()=>{areaFrame=0;drawModel();});
 area(v);
 };
 find('c20Search').oninput=e=>{query=e.target.value;selected=false;catalog();refresh();};
 host.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[inputmode="decimal"],input[inputmode="numeric"]')&&!e.isComposing){e.preventDefault();e.target.blur();}});
 find('c20Catalog').oninput=e=>{const input=e.target.closest('[data-qty]');if(!input)return;const p=byId.get(input.dataset.qty);active().overrides[p.id]=input.value===''?'0':input.value;input.setAttribute('aria-invalid',String(input.value!==''&&!validQuantity(p,input.value)));change();refresh();};
 find('c20Catalog').addEventListener('focusout',e=>{if(e.target.matches('[data-qty]')&&(selected||review)&&parse(e.target.value||'0')===0)setTimeout(()=>{if(!find('c20Catalog').contains(document.activeElement))catalog();},0);});
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mode){mode=b.dataset.mode;selected=false;review=false;query='';change();render();}
  else if(b.dataset.property){state().property=b.dataset.property;change();render();}
  else if(b.id==='c27Kind'){const menu=find('c19Services');menu.hidden=!menu.hidden;b.setAttribute('aria-expanded',String(!menu.hidden));}
  else if(b.dataset.kind){
   const r=active(),kind=b.dataset.kind;find('c19Services').hidden=true;find('c27Kind').setAttribute('aria-expanded','false');if(r.kind===kind)return;
   if(r.kind&&Object.keys(r.overrides).length&&!confirm(t('Zmienić rodzaj pomieszczenia? Indywidualne pozycje tego pomieszczenia zostaną zastąpione.','Змінити тип приміщення? Індивідуальні роботи цього приміщення буде замінено.')))return;
   r.kind=kind;r.geometry=null;r.overrides={};r.surfaceOff={};review=false;change();render();
  }
  else if(b.dataset.group){category=b.dataset.group;query='';selected=false;find('c20Search').value='';catalog();refresh();}
  else if(b.dataset.percent){const p=byId.get(b.dataset.percent);active().overrides[p.id]=quantities(active(),state().property)[p.id]>0?'0':'1';change();catalog();refresh();}
  else if(b.dataset.room){state().active=b.dataset.room;review=false;change();render();}
  else if(b.id==='c20Review'){review=!review;query='';render();}
  else if(b.id==='c20Selected'){selected=!selected;query='';find('c20Search').value='';catalog();refresh();}
  else if(b.id==='c20AddRoom'){if(state().rooms.length>=100)return;const r=newRoom(++state().serial);state().rooms.push(r);state().active=r.id;review=false;change();render();}
  else if(b.id==='c20Delete'&&confirm(t('Usunąć pomieszczenie?','Видалити приміщення?'))){state().rooms=state().rooms.filter(r=>r.id!==state().active);state().active=state().rooms.find(r=>r.kind&&parse(r.area)>=1&&parse(r.area)<=500)?.id||state().rooms[0].id;review=false;change();render();}
  else if(b.id==='c20Reset'&&confirm(t('Wyczyścić ten kosztorys?','Очистити цей кошторис?'))){openScope='';previousQty.clear();const p=state().property;states[mode]=fresh();state().property=p;review=false;selected=false;query='';change();render();}
 });
 find('c20MeasureToggle').onclick=()=>{const el=find('c20Measure');el.hidden=!el.hidden;find('c20MeasureToggle').setAttribute('aria-expanded',String(!el.hidden));};
 find('c20MeasureApply').onclick=()=>{const l=parse(find('c20Length').value),w=parse(find('c20Width').value),n=roundQty(l*w);const kind=active().kind;const g=['bath','room','kitchen'].includes(kind)?geometry(l,w):null;const error=find('c20MeasureError');if(!(l>0&&w>0&&n>=1&&n<=500)||(['bath','room','kitchen'].includes(kind)&&!g)){error.textContent=t('Sprawdź wymiary (powierzchnia 1–500 m²).','Перевірте розміри (площа 1–500 м²).');error.hidden=false;return;}active().area=String(n);active().geometry=g;change();render();};
 find('c20Info').onclick=()=>{const info=find('c20Explanation');info.hidden=!info.hidden;find('c20Info').setAttribute('aria-expanded',String(!info.hidden));};
 find('c19Inquiry').onclick=()=>callbacks.onInquiry?.(message(current()));
 find('c19Messenger').onclick=()=>{const msg=message(current()).msg;window.open('https://m.me/61592581974934','_blank','noopener,noreferrer');navigator.clipboard?.writeText(msg).then(()=>find('c20Status').textContent=t('Skopiowano opis prac. Wklej go w Messengerze.','Опис робіт скопійовано. Вставте його в Messenger.')).catch(()=>{});};
 save();render();return {setLanguage(l){lang=l==='ua'?'ua':'pl';render();},snapshot:()=>message(current())};
}
root.TZCalculator={mount};
})(typeof globalThis==='object'?globalThis:this);
