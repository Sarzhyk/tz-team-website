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
 host.innerHTML='<div class="c20-shell"><div id="c20Mode" class="c20-segment"></div><div id="c20Property" class="c20-segment c20-property"></div><div id="c20Rooms" class="c20-rooms" hidden></div><section id="c20Room"><div id="c19Services" class="c20-services"></div><div id="c21Model" class="c21-model"></div><div id="c20AreaBlock" hidden><label for="c19Area" id="c20AreaLabel"></label><div class="c20-area"><input id="c20Range" type="range" min="0" max="50" step="1"><label class="c20-number"><input id="c19Area" inputmode="decimal" enterkeyhint="done" maxlength="12" placeholder="0"><span>m²</span></label></div><button id="c20MeasureToggle" type="button" aria-expanded="false" aria-controls="c20Measure"></button><div id="c20Measure" hidden><div class="c20-measure-grid"><label><span id="c20LengthLabel"></span><span class="c20-number"><input id="c20Length" inputmode="decimal" enterkeyhint="done" maxlength="12" placeholder="0"><span>m</span></span></label><label><span id="c20WidthLabel"></span><span class="c20-number"><input id="c20Width" inputmode="decimal" enterkeyhint="done" maxlength="12" placeholder="0"><span>m</span></span></label></div><button id="c20MeasureApply" type="button"></button><small id="c20MeasureError" role="status" hidden></small></div><small id="c20AreaHint" hidden></small><div id="c20RoomActions" class="c20-line"><button id="c20Review" type="button" class="c20-link"></button><button id="c20AddRoom" type="button" class="c20-link"></button></div></div></section><section id="c20Manual" hidden><input id="c20Search" type="search" autocomplete="off"><div id="c20Groups" class="c20-groups"></div><div class="c20-line"><strong id="c20CatalogTitle"></strong><button id="c20Selected" class="c20-link" type="button"></button></div><div id="c20Catalog" class="c20-catalog" tabindex="0"></div></section><div class="c20-line"><small id="c20Count"></small><button id="c20Reset" type="button" class="c20-reset" hidden></button></div><div class="c20-display"><div class="c20-display-head"><span id="c20TotalLabel"></span><button id="c20Info" type="button" aria-expanded="false" aria-controls="c20Explanation">ⓘ</button></div><strong id="c19Total" aria-live="polite">— zł</strong><small id="c20Note" hidden></small><div id="c20Explanation" hidden><p id="c20ExplanationText"></p><p id="c20Assumptions" hidden></p></div></div><div class="c20-contact"><button id="c19Inquiry" class="c20-primary" type="button"></button><button id="c19Messenger" class="c20-messenger" type="button">Messenger</button></div><p id="c20Status" role="status"></p></div>';
 function save(){try{localStorage.setItem(key,JSON.stringify({mode,...states}));}catch(e){}}
 function change(){save();callbacks.onChange?.(current());}
 function caption(e){return e.invalid||e.incomplete||!e.rows.length?'— zł':totalLabel(e,lang);}
 function message(e){
  const rows=e.rooms.filter(({room,rows})=>room.kind||rows.length).flatMap(({room,rows})=>[label(room)+(room.area?' · '+room.area+' m²':''),...(!e.invalid?rows:[]).map(r=>r.pl+': '+(r.lo===null?'Do indywidualnej wyceny':amountText(r.lo,r.hi,'pl')))]);
  return {total:e.invalid||e.incomplete?'—':caption(e),scope:propertyLabels[state().property][lang],rows:e.invalid?[]:e.rows,msg:['Dzień dobry, proszę o wycenę remontu.','Rodzaj inwestycji: '+propertyLabels[state().property].pl,...rows,...(!e.invalid&&!e.incomplete&&e.summary.count?['Orientacyjny koszt wybranych prac: '+totalLabel(e,'pl')]:[]),...(e.summary.pending?['Pozycje bez ustalonej ceny nie są wliczone.']:[]),'Bez kosztów materiałów.'].join('\n')};
 }

 // A schematic axonometric preview driven by the real estimate state.
 let modelKey='',modelPulse='';
 function drawModel(){
  const hostModel=find('c21Model'),r=active();
  hostModel.hidden=mode!=='room';if(hostModel.hidden)return;
  const valid=parse(r.area)>=1&&parse(r.area)<=500, a=valid?parse(r.area):9;
  const isWall=r.kind==='walls',isFlat=['tile','floor'].includes(r.kind);
  let w=Math.sqrt(a),d=w,h=2.5;
  if(isWall){w=a/h;d=Math.min(2,w*.65);}
  else if(r.geometry&&valid){const half=r.geometry.perimeter/2,disc=Math.max(0,half*half-4*a);w=(half+Math.sqrt(disc))/2;d=a/w;}
  const q=quantities(r,state().property);
  const surfaces=['floor','wall'].map(s=>{
   const ids=surfaceIds(r.kind,s);
   const custom=ids.some(id=>own(r.overrides,id));
   const on=valid&&ids.length>0&&(custom?ids.some(id=>q[id]>0):!r.surfaceOff?.[s]);
   return {s,ids,custom,on};
  });
  const key=JSON.stringify([lang,r.kind,r.area,r.geometry,state().property,surfaces.map(x=>[x.on,x.custom]),modelPulse]);
  if(key===modelKey)return;modelKey=key;
  const [fl,wa]=surfaces;
  const s=Math.min(255/(.866*(w+d+.3)),145/(h+.5*(w+d)+.2)),cx=170+(d-w)*.433*s,cy=23+h*s,th=.13;
  const P=(x,y,z)=>[cx+(x-z)*.866*s,cy+(x+z)*.5*s-y*s];
  const p=xyz=>P(...xyz).map(v=>v.toFixed(2)).join(',');
  const poly=(pts,fill,stroke='none',extra='')=>'<polygon points="'+pts.map(p).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".55" stroke-linejoin="round" '+extra+'/>';
  const line=(a,b,color,op=.7)=>'<line x1="'+P(...a)[0]+'" y1="'+P(...a)[1]+'" x2="'+P(...b)[0]+'" y2="'+P(...b)[1]+'" stroke="'+color+'" stroke-opacity="'+op+'" stroke-width=".65"/>';
  const txt=(x,y,label,fill='#cbb9a4')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="10" text-anchor="middle">'+esc(label)+'</text>';
  let out='<defs><linearGradient id="c21WallA" x2="1" y2="1"><stop stop-color="#a49b8c"/><stop offset="1" stop-color="#6b645b"/></linearGradient><linearGradient id="c21WallB" x2="0" y2="1"><stop stop-color="#b7ad9e"/><stop offset="1" stop-color="#8d8374"/></linearGradient><linearGradient id="c21Slab" x2="1" y2="1"><stop stop-color="#8b8173"/><stop offset="1" stop-color="#565049"/></linearGradient><radialGradient id="c21Shadow"><stop stop-color="#080706" stop-opacity=".64"/><stop offset="1" stop-color="#080706" stop-opacity="0"/></radialGradient></defs>';
  out+='<ellipse cx="170" cy="167" rx="145" ry="25" fill="url(#c21Shadow)"/>';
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
     for(let i=0;i<nx;i++){const x=i*w/nx,X=(i+1)*w/nx,y=j*h/ny,Y=(j+1)*h/ny,g=.009;out+=poly([[x+g,y+g,0],[X-g,y+g,0],[X-g,Y-g,0],[x+g,Y-g,0]],['#d9c9b1','#dfd1bd','#cdbba1'][(i+2*j)%3],'#aa9985','style="--delay:'+Math.min(280,(i+j)*24)+'ms"');}
     for(let i=0;i<nz;i++){const z=i*d/nz,Z=(i+1)*d/nz,y=j*h/ny,Y=(j+1)*h/ny,g=.009;out+=poly([[0,y+g,z+g],[0,y+g,Z-g],[0,Y-g,Z-g],[0,Y-g,z+g]],['#bcaa92','#c9b79e','#c3b09a'][(i+2*j)%3],'#98866f','style="--delay:'+Math.min(280,(i+j)*24)+'ms"');}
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
    const col=wood?['#b3916b','#c2a17d','#aa8965','#bb9872'][(i*3+j)%4]:['#c5ae92','#b9a187','#cbb69b','#bea88d'][(i*3+j)%4];
    out+=poly([[x+g,.005,z+g],[X-g,.005,z+g],[X-g,.005,Z-g],[x+g,.005,Z-g]],col,'#8b765f','style="--delay:'+Math.min(280,(i+j)*22)+'ms"');
    if(wood)out+=line([x+(X-x)*.33,.01,z+g],[x+(X-x)*.33,.01,Z-g],'#6d5237',.30);
   }
   out+='</g>';
  }
  out+='<g pointer-events="none">';
  out+=poly([[0,0,0],[0,.09,0],[0,.09,d],[0,0,d]],'#52483b','none','opacity=".23"');
  out+=poly([[0,0,0],[w,0,0],[w,.09,0],[0,.09,0]],'#52483b','none','opacity=".18"');
  out+=line([0,0,0],[0,h,0],'#5b4f40');out+=line([0,h,0],[0,h,d],'#f1dec4');out+=line([0,h,0],[w,h,0],'#f1dec4');
  if(valid){
   const dim=(a,b,dx,dy,label)=>{let [x,y]=P(...a),[X,Y]=P(...b);return '<g fill="none" stroke="#aa9982" stroke-width=".65"><path d="M'+x+' '+y+'l'+dx+' '+dy+' M'+X+' '+Y+'l'+dx+' '+dy+' M'+(x+dx)+' '+(y+dy)+'L'+(X+dx)+' '+(Y+dy)+'"/></g>'+txt((x+X)/2+dx,(y+Y)/2+dy+10,label);};
   if(!isWall){out+=dim([0,0,d],[w,0,d],-6,10,nf.format(w)+' m');out+=dim([w,0,d],[w,0,0],6,10,nf.format(d)+' m');}
   else {out+=dim([0,0,0],[w,0,0],0,8,nf.format(w)+' m');}
  }
  out+='</g>';
  const textFor=x=>x.s==='floor'?t('Podłoga','Підлога'):t('Ściany','Стіни');
  const controls=surfaces.map(x=>'<button type="button" class="c21-surface-toggle" data-surface="'+x.s+'" aria-pressed="'+x.on+'" '+(r.kind&&!x.ids.length?'disabled':'')+'><span class="c21-indicator"></span>'+esc(textFor(x))+(x.custom?' · '+esc(t('własne','власні')):'')+'</button>').join('');
  hostModel.innerHTML='<div class="c21-scene"><div class="c21-model-head"><span>'+esc(t('MODEL POMIESZCZENIA','МОДЕЛЬ ПРИМІЩЕННЯ'))+'</span><b>'+(valid?esc(nf.format(a))+' m²':'— m²')+'</b></div><svg viewBox="0 0 340 205" role="img" aria-label="'+esc(t('Schemat pomieszczenia','Схема приміщення'))+'">'+out+'</svg><div class="c21-surface-controls">'+controls+'</div></div><small class="c21-model-hint">'+esc(!r.kind?t('Wybierz pomieszczenie lub powierzchnię','Оберіть приміщення або поверхню'):!valid?t('Podaj powierzchnię, aby zobaczyć zakres prac','Вкажіть площу, щоб побачити обсяг робіт'):surfaces.some(x=>x.custom)?t('Własne ilości edytuj w wykazie prac','Власні кількості редагуйте у переліку робіт'):t('Dotknij ściany lub podłogi, aby zmienić zakres','Натисніть на стіну чи підлогу, щоб змінити роботи'))+'</small>';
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

 function refresh(){
  const e=current(),r=active();
  find('c19Total').textContent=caption(e);
  find('c20TotalLabel').textContent=e.summary.pending?t('Suma prac z ustaloną ceną','Сума робіт із відомою ціною'):t('Orientacyjny koszt prac','Орієнтовна вартість робіт');
  find('c20Note').hidden=e.incomplete||(!e.summary.pending&&!e.invalid);find('c20Note').textContent=e.invalid?t('Sprawdź wprowadzone wartości','Перевірте введені значення'):t('Prace poza sumą: ','Робіт поза сумою: ')+e.summary.pending;find('c20Info').setAttribute('aria-label',t('Informacja o wycenie','Інформація про вартість'));find('c20ExplanationText').textContent=t('Orientacyjna cena robocizny, bez materiałów. Ostateczna wycena zależy od zakresu i trudności prac. Pozycje bez ustalonej ceny nie są wliczone do sumy.','Орієнтовна вартість робіт без матеріалів. Остаточна ціна залежить від обсягу та складності робіт. Позиції без встановленої ціни не включені до суми.');
  find('c20Count').textContent=e.rows.length?t('Pozycje: ','Робіт: ')+e.rows.length:'';
  find('c20Reset').hidden=!state().rooms.some(x=>x.kind||x.area||Object.keys(x.overrides).length);
  find('c20Selected').textContent=selected||review?t('Wszystkie prace','Усі послуги'):t('Wybrane','Вибрано')+' ('+e.rows.length+')';
  find('c20Review').textContent=review?t('Wróć do pomieszczenia','До приміщення'):t('Sprawdź prace','Переглянути роботи')+' ('+(e.rooms.find(x=>x.room.id===r.id)?.rows.length||0)+')';
  find('c20Review').hidden=!review&&!e.rooms.find(x=>x.room.id===r.id)?.rows.length&&!e.invalid;
  find('c20AddRoom').hidden=!r.kind||!r.area||e.invalid||e.incomplete||state().rooms.length>=100;
  const ready=!e.invalid&&!e.incomplete&&e.summary.lo>0;find('c19Inquiry').disabled=!ready;find('c19Messenger').disabled=!ready;
  const badArea=r.area!==''&&!(parse(r.area)>=1&&parse(r.area)<=500);find('c19Area').setAttribute('aria-invalid',String(badArea));find('c20AreaHint').hidden=!badArea;find('c20AreaHint').textContent=badArea?t('Wpisz powierzchnię od 1 do 500 m².','Введіть площу від 1 до 500 м².'):'';
  drawModel();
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
  const r=active();
  find('c20Mode').innerHTML=[['room',t('Pomieszczenia','Приміщення')],['manual',t('Rodzaje prac','Види робіт')]].map(([k,v])=>'<button type="button" data-mode="'+k+'" aria-pressed="'+(mode===k)+'">'+esc(v)+'</button>').join('');
  find('c20Property').innerHTML=['new','old'].map(k=>'<button type="button" data-property="'+k+'" aria-pressed="'+(state().property===k)+'">'+esc(propertyLabels[k][lang])+'</button>').join('');
  find('c20Room').hidden=mode!=='room';find('c20Manual').hidden=mode==='room'&&!review;
  find('c19Services').innerHTML=Object.keys(quickLabels).map(k=>'<button type="button" data-kind="'+k+'" aria-pressed="'+(r.kind===k)+'">'+svg(serviceIcons[k])+esc(quickLabels[k][lang])+'</button>').join('');
  find('c20Rooms').hidden=state().rooms.length<2;
  find('c20Rooms').innerHTML=state().rooms.map((x,i)=>'<button type="button" data-room="'+x.id+'" aria-pressed="'+(x.id===r.id)+'">'+(i+1)+'. '+esc(label(x))+'</button>').join('')+(state().rooms.length>1?'<button type="button" id="c20Delete" aria-label="'+esc(t('Usuń pomieszczenie','Видалити приміщення'))+'">×</button>':'');
  find('c20AreaBlock').hidden=false;
  find('c20AreaLabel').textContent=!r.kind?t('Powierzchnia pomieszczenia','Площа приміщення'):r.kind==='walls'?t('Powierzchnia ścian','Площа стін'):r.kind==='tile'?t('Powierzchnia płytek','Площа плитки'):t('Powierzchnia podłogi','Площа підлоги');
  find('c20MeasureToggle').innerHTML='<span class="c20-measure-icon">'+svg('area-ruler')+'</span><span class="c20-measure-copy">'+t('Nie znasz powierzchni?','Не знаєте площу?')+' <strong>'+t('Oblicz ją','Розрахуйте')+'</strong></span>';find('c20LengthLabel').textContent=t('Długość','Довжина');find('c20WidthLabel').textContent=r.kind==='walls'?t('Wysokość','Висота'):t('Szerokość','Ширина');find('c20MeasureApply').textContent=t('Zastosuj powierzchnię','Застосувати площу');find('c20Measure').hidden=true;find('c20MeasureToggle').setAttribute('aria-expanded','false');find('c20Length').value='';find('c20Width').value='';find('c20MeasureError').hidden=true;find('c19Area').value=r.area;syncRange(r.area);find('c20Range').setAttribute('aria-label',find('c20AreaLabel').textContent);
  find('c20Assumptions').hidden=mode!=='room'||!r.kind;find('c20Assumptions').textContent=r.kind==='walls'?t('Szpachlowanie, gruntowanie, malowanie.','Шпаклювання, ґрунтування, фарбування.'):r.kind==='tile'?t('Płytki standardowe, bez przygotowania podłoża.','Стандартна плитка, без підготовки основи.'):r.kind==='floor'?t('Panele laminowane, bez przygotowania podłoża.','Ламінат, без підготовки основи.'):r.kind==='bath'?t('Orientacyjnie: płytki, sufit i wybrane prace sanitarne. Przyjęto prysznic; instalacje do uzgodnienia. Wysokość 2,5 m, szacowany obwód.','Орієнтовно: плитка, стеля та окремі сантехнічні роботи. У шаблоні душ; мережі — за погодженням. Висота 2,5 м, периметр приблизний.'):r.kind==='room'?t('Panele, listwy, szpachlowanie i malowanie. Bez instalacji i mebli. Wysokość 2,5 m, szacowany obwód.','Ламінат, плінтуси, шпаклювання та фарбування. Без мереж і меблів. Висота 2,5 м, периметр приблизний.'):t('Płytki, szpachlowanie i malowanie. Bez mebli, AGD i instalacji. Wysokość 2,5 m, szacowany obwód.','Плитка, шпаклювання та фарбування. Без меблів, техніки та мереж. Висота 2,5 м, периметр приблизний.');
  find('c20AddRoom').textContent=t('+ Dodaj pomieszczenie','+ Додати приміщення');find('c20Reset').innerHTML='<svg class="c19-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8m0-5v5h5"/></svg>'+esc(t('Wyczyść','Скинути'));find('c19Inquiry').innerHTML=svg('mail')+esc(t('Napisz','Написати'));
  find('c20Search').value=query;catalog();refresh();
 }
 function area(v){active().area=v;active().geometry=null;change();refresh();if(review)catalog();}
 function syncRange(v){const el=find('c20Range'),n=Math.max(0,Math.min(50,parse(v)||0));el.value=n;el.style.setProperty('--progress',(n/50*100)+'%');}
 find('c19Area').oninput=e=>{syncRange(e.target.value);area(e.target.value);};
 find('c20Range').oninput=e=>{const v=e.target.value==='0'?'':e.target.value;find('c19Area').value=v;syncRange(v);area(v);};
 find('c20Search').oninput=e=>{query=e.target.value;selected=false;catalog();refresh();};
 host.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[inputmode="decimal"],input[inputmode="numeric"]')&&!e.isComposing){e.preventDefault();e.target.blur();}});
 find('c20Catalog').oninput=e=>{const input=e.target.closest('[data-qty]');if(!input)return;const p=byId.get(input.dataset.qty);active().overrides[p.id]=input.value===''?'0':input.value;input.setAttribute('aria-invalid',String(input.value!==''&&!validQuantity(p,input.value)));change();refresh();};
 find('c20Catalog').addEventListener('focusout',e=>{if(e.target.matches('[data-qty]')&&(selected||review)&&parse(e.target.value||'0')===0)setTimeout(()=>{if(!find('c20Catalog').contains(document.activeElement))catalog();},0);});
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mode){mode=b.dataset.mode;selected=false;review=false;query='';change();render();}
  else if(b.dataset.property){state().property=b.dataset.property;change();render();}
  else if(b.dataset.kind){let r=active();const kind=b.dataset.kind;if(r.kind===kind)return;const existing=state().rooms.find(x=>x.kind===kind);if(existing&&r.kind){state().active=existing.id;state().rooms=state().rooms.filter(x=>x!==r||x.kind||x.area||Object.keys(x.overrides).length);}else{if(r.kind&&(r.area||Object.keys(r.overrides).length)){if(state().rooms.length>=100)return;r=newRoom(++state().serial);state().rooms.push(r);state().active=r.id;}const pendingArea=r.kind?'':r.area;r.kind=kind;r.area=pendingArea;r.geometry=null;r.overrides={};r.surfaceOff={};}review=false;change();render();}
  else if(b.dataset.group){category=b.dataset.group;query='';selected=false;find('c20Search').value='';catalog();refresh();}
  else if(b.dataset.percent){const p=byId.get(b.dataset.percent);active().overrides[p.id]=quantities(active(),state().property)[p.id]>0?'0':'1';change();catalog();refresh();}
  else if(b.dataset.room){state().active=b.dataset.room;review=false;change();render();}
  else if(b.id==='c20Review'){review=!review;query='';render();}
  else if(b.id==='c20Selected'){selected=!selected;query='';find('c20Search').value='';catalog();refresh();}
  else if(b.id==='c20AddRoom'){if(state().rooms.length>=100)return;const r=newRoom(++state().serial);state().rooms.push(r);state().active=r.id;review=false;change();render();}
  else if(b.id==='c20Delete'&&confirm(t('Usunąć pomieszczenie?','Видалити приміщення?'))){state().rooms=state().rooms.filter(r=>r.id!==state().active);state().active=state().rooms[0].id;review=false;change();render();}
  else if(b.id==='c20Reset'&&confirm(t('Wyczyścić ten kosztorys?','Очистити цей кошторис?'))){const p=state().property;states[mode]=fresh();state().property=p;review=false;selected=false;query='';change();render();}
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
