const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const script=fs.readFileSync('site.js','utf8');
const css=fs.readFileSync('site.css','utf8');
const part=(a,b)=>script.slice(script.indexOf(a),script.indexOf(b,script.indexOf(a)));
const prices=JSON.parse(script.match(/const publicPrices=(\[[^\n]+\]);/)[1]);
const api=vm.runInNewContext("const nf=new Intl.NumberFormat('pl-PL');let lang='pl';"+part('const unitUA=','function calculate()')+part('function roomAreas(','const areaFields=')+part('function tileAreaQuantities(','function areaNumber(')+";({priceRows,totals,roomAreas,tileAreaQuantities})");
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
 assert.equal(api.tileAreaQuantities({floor:12,walls:33},'a','a',['a']).a,45);
});
test('static HTML has no duplicate IDs',()=>{
 const ids=[...html.split('<script>')[0].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
});
test('draft storage debounces typing, writes once, and clears after reset',()=>{
 let value='1',writes=0,removes=0,seq=0;const timers=new Map();const reset={disabled:true};
 const ctx={calcKey:'test',isCalcDirty:()=>value!=='',calcInputs:()=>[{id:'x',get value(){return value},hasAttribute:()=>true}],areaFields:[],areaFormatFields:[],form:{dataset:{calcMode:'quick'}},localStorage:{setItem(){writes++},removeItem(){removes++}},$:id=>id==='quickRoom'?{value:'bath'}:reset,setTimeout:fn=>{timers.set(++seq,fn);return seq},clearTimeout:id=>timers.delete(id)};
 vm.createContext(ctx);
 vm.runInContext(part('let calcSaveTimer=','function restoreCalc()'),ctx);
 vm.runInContext('queueCalcSave();queueCalcSave();queueCalcSave()',ctx);
 assert.equal(writes,0);assert.equal(timers.size,1);assert.equal(reset.disabled,false);
 for(const f of [...timers.values()])f();
 assert.equal(writes,1);
 vm.runInContext('saveCalc()',ctx);assert.equal(writes,1);
 value='';vm.runInContext('saveCalc()',ctx);assert.equal(removes,1);assert.equal(reset.disabled,true);
});

test('startup assets are external, portfolio thumbnails are local and active focus respects reduced motion',()=>{
 assert.match(html,/href="\.\/site\.css\?v=14\.00"/);
 assert.match(html,/src="\.\/site\.js\?v=14\.00" defer/);
 assert.doesNotMatch(html,/<style>|<script>/);
 for(let i=1;i<=3;i++)assert.ok(fs.existsSync('assets/portfolio-white-detail-'+i+'-thumb.jpg'));
 assert.match(script,/classList\.toggle\('is-current',index===projectCurrent\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
});

test('review carousel highlights the active mobile card without changing photo scale',()=>{
 assert.match(script,/reviewCards\.forEach\(\(card,index\)=>card\.classList\.toggle\('is-current',index===active\)\)/);
 assert.match(css,/#opinie \.review-card\.is-current\{border-color:/);
});
