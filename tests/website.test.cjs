const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const script=fs.readFileSync('site.js','utf8');
const css=fs.readFileSync('site.css','utf8');
const part=(a,b)=>script.slice(script.indexOf(a),script.indexOf(b,script.indexOf(a)));
const prices=JSON.parse(script.match(/const publicPrices=(\[[^\n]+\]);/)[1]);
const geomFields={areaCeilingWork:{value:'none'},areaPerimeterWork:{value:'none'},areaDoorWidth:{value:''}};
const api=vm.runInNewContext("const nf=new Intl.NumberFormat('pl-PL');let lang='pl';"+part('const unitUA=','function templateQuantity(')+part('function roomAreas(','const areaFields=')+part('function tileAreaQuantities(','function areaNumber(')+";({priceRows,totals,roomAreas,tileAreaQuantities,buildTemplateQuantities})",{publicPrices:prices,$:id=>geomFields[id],areaNumber:()=>0});
test('website and price form JavaScript parses',()=>{new vm.Script(script);new vm.Script(fs.readFileSync('price-form.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1]);});
test('calculator covers zero, fixed, renovation, individual and tile surcharge cases',()=>{
 const fixed=prices.find(x=>x.priceMode==='fixed'&&!x.oldOnly&&x.cents>0),old=prices.find(x=>x.oldOnly),base=prices.find(x=>x.baseTile&&x.cents>0),percent=prices.find(x=>x.priceMode==='percent'&&!x.oldOnly),ind=prices.find(x=>x.priceMode==='individual'&&!x.oldOnly);
 assert.equal(api.priceRows(prices,{},'new').length,0);
 assert.equal(api.totals(api.priceRows(prices,{[fixed.id]:2.5},'new')).lo,Math.round(fixed.cents*2.5));
 assert.equal(api.priceRows(prices,{[old.id]:1},'new').length,0);
 assert.equal(api.priceRows(prices,{[old.id]:1},'old').length,1);
 assert.equal(api.totals(api.priceRows(prices,{[percent.id]:1},'new')).pending,1);
 assert.equal(api.totals(api.priceRows(prices,{[base.id]:10,[percent.id]:1},'new')).lo,base.cents*10+Math.round(base.cents*10*percent.percent/100));
 assert.equal(api.totals(api.priceRows(prices,{[ind.id]:1},'new')).pending,1);
});
test('room geometry validates bounds and combines same tile formats',()=>{
 assert.equal(JSON.stringify(api.roomAreas(4,3,2.5,2)),JSON.stringify({floor:12,walls:33}));
 assert.equal(api.roomAreas(-4,3,2.5,2),null);
 assert.equal(api.roomAreas(4,3,2.5,36),null);
 const tile=prices.find(x=>x.baseTile).id;assert.equal(api.tileAreaQuantities({floor:12,walls:33},tile,tile,[tile])[tile],45);
});
test('static HTML has no duplicate IDs',()=>{
 const ids=[...html.split('<script>')[0].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
});
test('draft storage debounces typing, writes once, and clears after reset',()=>{
 let value='1',writes=0,removes=0,seq=0;const timers=new Map();const reset={disabled:true};
 const x={id:'x',type:'text',get value(){return value},hasAttribute:()=>true};
 const nodes={quickRoom:{value:''},quickArea:{value:''},x,resetAll:reset,calcSaved:{}};
 const ctx={calcKey:'test',isCalcDirty:()=>value!=='',calcInputs:()=>[x],publicPrices:[{id:'x'}],areaFields:[],areaFormatFields:[],templateState:{},roomDrafts:[],activeRoomId:'1',roomSerial:1,form:{querySelector:()=>({value:'new'})},localStorage:{setItem(){writes++},removeItem(){removes++}},$:id=>nodes[id],tr:x=>x,setTimeout:fn=>{timers.set(++seq,fn);return seq},clearTimeout:id=>timers.delete(id)};
 vm.createContext(ctx);
 vm.runInContext(part('function syncReset()','function restoreCalc()'),ctx);
 vm.runInContext('queueCalcSave();queueCalcSave();queueCalcSave()',ctx);
 assert.equal(writes,0);assert.equal(timers.size,1);assert.equal(reset.disabled,false);
 for(const f of [...timers.values()])f();
 assert.equal(writes,1);
 vm.runInContext('saveCalc()',ctx);assert.equal(writes,1);
 value='';vm.runInContext('saveCalc()',ctx);assert.equal(removes,1);assert.equal(reset.disabled,true);
});

test('startup assets are external, portfolio thumbnails are local and active focus respects reduced motion',()=>{
 const version=html.match(/name="tzteam-version" content="([^"]+)"/)?.[1];
 assert.ok(version);assert.ok(html.includes('href="./site.css?v='+version+'"'));assert.ok(html.includes('src="./site.js?v='+version+'" defer'));
 assert.doesNotMatch(html,/<style>|<script>/);
 for(let i=1;i<=3;i++)assert.ok(fs.existsSync('assets/portfolio-white-detail-'+i+'-thumb.jpg'));
 assert.match(script,/classList\.toggle\('is-current',index===projectCurrent\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
});

test('review carousel highlights the active mobile card without changing photo scale',()=>{
 assert.match(script,/reviewCards\.forEach\(\(card,index\)=>card\.classList\.toggle\('is-current',index===active\)\)/);
 assert.match(css,/#opinie \.review-card\.is-current\{border-color:/);
});

test('unified templates use approved prices, keep unknown work pending and include renovation demolition',()=>{
 const bath=api.buildTemplateQuantities('bath',6,'new',{floor:6,perimeter:10});
 const total=api.totals(api.priceRows(prices,bath,'new'));
 assert.equal(total.lo,567200);assert.equal(total.pending,5);
 const old=api.buildTemplateQuantities('bath',6,'old',{floor:6,perimeter:10});
 assert.equal(api.totals(api.priceRows(prices,old,'old')).lo,683200);
 assert.equal(api.totals(api.priceRows(prices,old,'old')).pending,6);
 for(const kind of ['bath','room','kitchen','tile','walls']){
  for(const property of ['new','old']){
   const q=api.buildTemplateQuantities(kind,10,property);
   assert.ok(Object.keys(q).length);assert.ok(Object.keys(q).every(id=>prices.some(p=>p.id===id)));
   assert.ok(Object.values(q).every(n=>Number.isFinite(n)&&n>0));
  }
 }
 assert.equal(Object.keys(api.buildTemplateQuantities('bath',0,'new')).length,0);
 assert.equal(api.totals(api.priceRows(prices,api.buildTemplateQuantities('tile',10,'new'),'new')).lo,180000);
});
test('unified template resizing, manual edits, extra rooms and restore do not duplicate quantities',()=>{
 const nodes=Object.fromEntries(prices.map(p=>[p.id,{value:''}]));
 nodes.quickRoom={value:''};nodes.quickArea={value:''};
 const ctx={publicPrices:prices,$:id=>nodes[id],readNumber:x=>x.value.trim()===''?0:Number(x.value),renderTemplate:()=>{}};
 const sync=vm.runInNewContext(part('const quickLabels=','function renderTemplate(')+
  ';({update:syncTemplate,commitRoom:()=>{templateState=freshTemplate()},restore:()=>{templateState=JSON.parse(JSON.stringify(templateState))}})',ctx);
 const set=(kind,area,property='new')=>{nodes.quickRoom.value=kind;nodes.quickArea.value=String(area);sync.update(property)};
 const id='price2026-tile-01',demo='price2026-tile-10';
 set('tile',10);assert.equal(+nodes[id].value,10);
 set('tile',20);assert.equal(+nodes[id].value,20);
 set('tile',20,'old');assert.equal(+nodes[demo].value,20);
 set('tile',20);assert.equal(nodes[demo].value,'');
 nodes[id].value='17';sync.update('new');set('tile',30);assert.equal(+nodes[id].value,17);
 sync.commitRoom();set('',0);set('tile',5);assert.equal(+nodes[id].value,22);
 sync.restore();sync.update('new');assert.equal(+nodes[id].value,22);
 set('tile',6);assert.equal(+nodes[id].value,23);
 set('',0);assert.equal(+nodes[id].value,17);
});

test('walls template takes actual wall area rather than floor area',()=>{
 const q=api.buildTemplateQuantities('walls',30,'new');
 assert.equal(q['price2026-putty-03'],30);
 assert.equal(q['price2026-painting-01'],30);
 assert.equal(q['price2026-painting-04'],30);
 assert.equal(api.totals(api.priceRows(prices,q,'new')).lo,261000);
});
test('saved room templates update independently without duplicating manual work',()=>{
 const ctx={publicPrices:prices};
 const sync=vm.runInNewContext(part('const quickLabels=','function templateQuantity(')+part('function draftQuantities(','function renderRoomChips(')+';({build:buildTemplateQuantities,sync:syncSavedRoom,quantities:draftQuantities,fresh:freshTemplate})',ctx);
 const make=(id,area)=>{const q=sync.build('tile',area,'new');return {id,kind:'tile',area:String(area),values:Object.fromEntries(Object.entries(q).map(([k,n])=>[k,String(n)])),template:{...sync.fresh(),kind:'tile',signature:JSON.stringify(['tile',area,'new',null]),applied:Object.fromEntries(Object.entries(q).map(([k,n])=>[k,{amount:n,total:n}]))}}};
 const a=make('1',10),b=make('2',20);
 a.values['price2026-tile-08']='2';sync.sync(a,'old');sync.sync(b,'old');sync.sync(a,'old');
 assert.equal(sync.quantities(a)['price2026-tile-10'],10);assert.equal(sync.quantities(b)['price2026-tile-10'],20);
 assert.equal(sync.quantities(a)['price2026-tile-08'],2);
 assert.equal(api.totals([...api.priceRows(prices,sync.quantities(a),'old'),...api.priceRows(prices,sync.quantities(b),'old')]).lo,670000);
 sync.sync(a,'new');assert.equal(sync.quantities(a)['price2026-tile-10'],0);assert.equal(sync.quantities(a)['price2026-tile-08'],2);
});

test('catalog filters cover every work group and search both languages without changing prices',()=>{
 const api=vm.runInNewContext(part('const workGroups=','function workChosen(')+';({workMatches,workGroups,workFilters})');
 assert.equal(api.workGroups.length,13);
 assert.ok(prices.every(p=>api.workGroups.some(g=>g[0]===p.category)));
 assert.ok(prices.every(p=>api.workFilters.slice(1).filter(f=>f[3].includes(p.category)).length===1));
 const paint=prices.find(p=>p.id==='price2026-painting-01');
 assert.ok(api.workMatches(paint,'фарбування стін','walls','new'));
 assert.ok(api.workMatches(paint,'malowanie scian','walls','new'));
 assert.ok(!api.workMatches(paint,'','electric','new'));
 const demo=prices.find(p=>p.id==='price2026-tile-10');
 assert.ok(!api.workMatches(demo,'','floor','new'));
 assert.ok(api.workMatches(demo,'','floor','old'));
 assert.ok(prices.filter(p=>api.workMatches(p,'','all','old')).length===prices.length);
});

test('catalog quantity drafts require a positive valid quantity, accept comma decimals and enforce units',()=>{
 const fn=vm.runInNewContext(part('function workDraftQuantity(','function workDraftValue(')+';workDraftQuantity');
 for(const v of ['', '0','-1','abc','2001'])assert.equal(fn(v,2000,false),null);
 assert.equal(fn('12,5',2000,false),12.5);
 assert.equal(fn('2.5',2000,true),null);assert.equal(fn('2',2000,true),2);
});

test('guided calculator resolves movable nodes before detaching the quick fields',()=>{
 const layout=part('function setupShopUI(){','function shopCommit(');
 assert.match(layout,/const areaHost=\$\('catalogAreaHost'\).*roomChips=\$\('roomChips'\).*reset=\$\('resetAll'\)/);
 assert.ok(layout.indexOf("reset=$('resetAll')")<layout.indexOf('quick.append(label,fields)'));
 assert.match(layout,/roomTools\.append\(picker,roomDelete,roomChips\)/);
 assert.match(layout,/actions\.append\(next,reset\)/);
 assert.doesNotMatch(layout,/shopPager|shopNext|shopPrev/);
 assert.match(layout,/manual=document\.createElement\('details'\)/);
});
