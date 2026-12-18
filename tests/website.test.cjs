const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const calc=require('../calculator.js');
const {publicPrices:prices,estimate,fresh,newRoom,buildTemplateQuantities,geometry,migrate,restore,matches,totalLabel,validQuantity}=calc;
const html=fs.readFileSync('index.html','utf8'),script=fs.readFileSync('site.js','utf8'),css=fs.readFileSync('site.css','utf8');
test('external scripts parse and versioned assets exist',()=>{
 for(const f of ['site.js','calculator-prices.js','calculator.js'])new vm.Script(fs.readFileSync(f,'utf8'));
 const version=html.match(/name="tzteam-version" content="([^"]+)"/)[1];
 for(const f of ['site.js','site.css','calculator.js','calculator-prices.js','calculator.css'])assert.ok(html.includes('./'+f+'?v='+version));
 assert.doesNotMatch(html,/<style>|<script>/);
});
test('all 85 approved prices retained, no duplicate IDs',()=>{
 assert.equal(prices.length,85);assert.equal(new Set(prices.map(p=>p.id)).size,85);
 assert.ok(prices.every(p=>p.max>0&&['fixed','range','from','individual','percent'].includes(p.priceMode)));
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
});
test('empty estimate, fixed rate, and identical displayed total',()=>{
 const s=fresh();assert.equal(estimate(s).rows.length,0);s.rooms[0].overrides['price2026-painting-01']='20';
 assert.equal(estimate(s).summary.lo,64000);assert.equal(totalLabel(estimate(s),'ua'),'640 zł');
});
test('approved bathroom template preserves original estimate and unknown items',()=>{
 const q=buildTemplateQuantities('bath',6,'new',{floor:6,perimeter:10});
 const sum=calc.totals(calc.priceRows(prices,q,'new'));assert.equal(sum.lo,567200);assert.equal(sum.pending,5);
 const old=calc.totals(calc.priceRows(prices,buildTemplateQuantities('bath',6,'old',{floor:6,perimeter:10}),'old'));assert.equal(old.lo,683200);assert.equal(old.pending,6);
});
test('all six templates use existing rates',()=>{
 for(const kind of ['bath','room','kitchen','tile','walls','floor'])for(const property of ['new','old']){
 const q=buildTemplateQuantities(kind,10,property);assert.ok(Object.keys(q).length);assert.ok(Object.keys(q).every(id=>prices.some(p=>p.id===id)));
 }
});
test('renovation-only item, unknown price, range and surcharge',()=>{
 const fixed=prices.find(p=>p.priceMode==='fixed'&&!p.oldOnly),old=prices.find(p=>p.oldOnly),ind=prices.find(p=>p.priceMode==='individual'),range=prices.find(p=>p.priceMode==='range'),tile=prices.find(p=>p.baseTile&&p.priceMode==='fixed'),percent=prices.find(p=>p.priceMode==='percent');
 assert.equal(calc.priceRows(prices,{[old.id]:1},'new').length,0);
 assert.equal(calc.priceRows(prices,{[old.id]:1},'old').length,1);
 assert.equal(calc.totals(calc.priceRows(prices,{[fixed.id]:2,[ind.id]:1},'new')).pending,1);
 const r=calc.priceRows(prices,{[range.id]:2},'new')[0];assert.equal(r.hi,range.maxCents*2);
 assert.equal(calc.totals(calc.priceRows(prices,{[tile.id]:10,[percent.id]:1},'new')).lo,tile.cents*10+Math.round(tile.cents*10*percent.percent/100));
});
test('multiple rooms, explicit removal, manual override and resize remain independent',()=>{
 const s=fresh(),a=s.rooms[0];a.kind='tile';a.area='10';const tile='price2026-tile-01';assert.equal(estimate(s).summary.lo,180000);
 const b=newRoom(2);b.kind='tile';b.area='20';s.rooms.push(b);assert.equal(estimate(s).summary.lo,540000);
 a.overrides[tile]='17';a.area='30';assert.equal(estimate(s).summary.lo,666000);
 a.overrides[tile]='0';a.area='40';assert.equal(estimate(s).summary.lo,360000);
 const restored=restore(JSON.parse(JSON.stringify(s)));assert.equal(estimate(restored).summary.lo,360000);
});
test('migrates legacy saved manual values without duplicating the template',()=>{
 const old={version:6,room:'tile',activeRoomId:'1',values:[{name:'property',value:'new',checked:true},{id:'quickArea',value:'10'},{id:'price2026-tile-01',value:'12'}]};
 const s=migrate(old);assert.equal(estimate(s).summary.lo,216000);s.rooms[0].area='20';assert.equal(estimate(s).summary.lo,216000);
});
test('geometry, comma decimals, bounds and invalid inputs',()=>{
 assert.deepEqual(geometry(4,3,2.5,2),{floor:12,perimeter:14,walls:33});assert.equal(geometry(-4,3),null);
 const p=prices.find(p=>p.id==='price2026-tile-01');assert.ok(validQuantity(p,'12,5'));assert.ok(!validQuantity(p,'-1'));assert.ok(!validQuantity(p,'abc'));assert.ok(!validQuantity(p,String(p.max+1)));
 const s=fresh();s.rooms[0].overrides[p.id]='abc';assert.equal(estimate(s).invalid,true);
});
test('catalog searches both languages and has six nonoverlapping categories',()=>{
 const cats=['walls','tile','floor','bath','electric','mount'];
 assert.ok(prices.every(p=>cats.filter(c=>matches(p,'',c,'old')).length===1));
 const p=prices.find(p=>p.id==='price2026-painting-01');assert.ok(matches(p,'malowanie scian','all','new'));assert.ok(matches(p,'фарбування стін','all','new'));
});
test('legacy markup is removed and inquiry remains available',()=>{
 assert.ok(html.includes('id="c19Mount"'));assert.ok(html.includes('id="leadDialog"'));assert.ok(!html.includes('id="quickRoom"'));
 assert.ok(!script.includes('setupUnifiedUI'));assert.ok(!script.includes('setupShopUI'));assert.ok(script.includes('window.TZCalculator.mount'));
 assert.ok(!fs.readFileSync('calculator.js','utf8').includes('<select'));
});
test('portfolio and review regression guards retained',()=>{
 for(let i=1;i<=3;i++)assert.ok(fs.existsSync('assets/portfolio-white-detail-'+i+'-thumb.jpg'));
 assert.match(script,/classList\.toggle\('is-current',index===projectCurrent\)/);
 assert.match(script,/reviewCards\.forEach\(\(card,index\)=>card\.classList\.toggle\('is-current',index===active\)\)/);
 assert.match(css,/#opinie \.review-card\.is-current\{border-color:/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
});

test('unfinished template cannot present an unrelated manual subtotal as total',()=>{
 const s=fresh();s.rooms[0].kind='bath';s.rooms[0].overrides['price2026-tile-01']='1';const e=estimate(s);
 assert.equal(e.incomplete,true);assert.equal(totalLabel(e,'ua'),'Вкажіть площу');
 s.rooms[0].area='6';assert.equal(estimate(s).incomplete,false);
});

test('exhaustive catalog arithmetic: every rate, property, valid quantity and boundary',()=>{
 for(const p of prices)for(const property of ['new','old'])for(const n of [0,1,2,p.max,p.integer?3:1.25]){
 const rows=calc.priceRows(prices,{[p.id]:n},property);
 if(!n||(p.oldOnly&&property==='new')){assert.equal(rows.length,0,p.id);continue;}
 assert.equal(rows.length,1,p.id);
 const r=rows[0],lo=['individual','percent'].includes(p.priceMode)?null:Math.round(p.cents*n);
 assert.equal(r.lo,lo,p.id);
 assert.equal(r.hi,lo===null||p.priceMode==='from'?null:p.priceMode==='range'?Math.round(p.maxCents*n):lo,p.id);
 }
});
test('template matrix and persistence preserve results across all six types and both property modes',()=>{
 for(const kind of ['bath','room','kitchen','tile','walls','floor'])for(const property of ['new','old'])for(const area of [1,1.25,6,10,25,50,100,250,500]){
 const s=fresh();s.property=property;s.rooms[0].kind=kind;s.rooms[0].area=String(area);
 const e=estimate(s);assert.equal(e.invalid,false,kind+' '+area);assert.ok(e.summary.lo>0);assert.ok(e.summary.hi===null||e.summary.hi>=e.summary.lo);assert.deepEqual(estimate(restore(JSON.parse(JSON.stringify(s)))).summary,e.summary);
 }
});
test('invalid quantities and areas cannot produce actionable estimates',()=>{
 for(const p of prices){if(p.priceMode==='percent')continue;for(const v of ['-1','abc','Infinity','1e3',String(p.max+1)]){
 const s=fresh();s.property='old';s.rooms[0].overrides[p.id]=v;assert.equal(estimate(s).invalid,true,p.id+' '+v);
 }}
 for(const v of ['0','-1','500.01','abc','Infinity']){const s=fresh();s.rooms[0].kind='bath';s.rooms[0].area=v;assert.equal(estimate(s).invalid,true);}
});

test('compact reviews are visible, link to Facebook and do not invent reviews',()=>{
 const block=html.match(/<section class="section" id="opinie"[\s\S]*?<\/section>/)[0];
 assert.match(block,/class="review-summary"/);assert.match(block,/facebook\.com/);assert.doesNotMatch(block,/pexels|review-card|aggregateRating/);
});

test('service discovery and cost guides have durable crawlable URLs',()=>{
 const sitemap=fs.readFileSync('sitemap.xml','utf8');
 const titleSet=new Set(), descriptions=new Set();
 const urls=[...sitemap.matchAll(/<loc>https:\/\/tzteam\.pl(.*?)<\/loc>/g)].map(m=>m[1]);
 assert.ok(urls.length>=12);
 assert.equal(urls.length,new Set(urls).size);
 for(const url of urls){
  const page=fs.readFileSync('.'+url+'index.html','utf8');
  assert.ok(page.includes('rel="canonical" href="https://tzteam.pl'+url+'"'));
  assert.equal((page.match(/<h1\b/g)||[]).length,1);
  titleSet.add(page.match(/<title>(.*?)<\/title>/)[1]);
  descriptions.add(page.match(/name="description" content="([^"]+)"/)[1]);
  JSON.parse(page.match(/ld\+json">([^<]+)/)[1]);
  if(url==='/')continue;
  assert.ok(html.includes('href="'+url+'"'));
  assert.doesNotMatch(page,/\d[ ]*(zł|PLN)/i);
  for(const [,target] of page.matchAll(/href="(\/[a-z0-9-]+\/)"/g))assert.ok(urls.includes(target));
 }
 assert.equal(titleSet.size,urls.length);
 assert.equal(descriptions.size,urls.length);
 new vm.Script(fs.readFileSync('guides.js','utf8'));
});

test('service contacts and artwork remain separate from completed work',()=>{
 for(const [,dir] of fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/tzteam\.pl\/([\w-]+)\/<\/loc>/g)){
  const guide=fs.readFileSync(dir+'/index.html','utf8');
  assert.match(guide,/class="guide-contacts"/);
  for(const target of ['tel:+48732778433','https://m.me/61592581974934'])assert.ok(guide.includes('href="'+target+'"'));
  if(dir==='realizacje')assert.doesNotMatch(guide,/wnetrza\//);
  else assert.match(guide,/class="guide-scene"/);
  for(const [,name] of guide.matchAll(/src="\/(assets\/wnetrza\/[^"]+)"/g)) assert.ok(fs.existsSync(name));
 }
});
