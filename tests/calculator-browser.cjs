const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.mp4':'video/mp4'};
(async()=>{
 const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true});
 try{
 for(const width of [360,390,430,1280]){
  const page=await browser.newPage({viewport:{width,height:width===1280?900:820},isMobile:width!==1280,hasTouch:width!==1280});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('tz-privacy-v2',JSON.stringify({analytics:false,marketing:false,at:Date.now()})));
  await page.goto('http://127.0.0.1:'+server.address().port);
  if(await page.locator('#kalkulator').getAttribute('data-calculator-paused')==='true'){
    assert.ok(await page.locator('#kalkulator').isHidden());
    assert.equal(await page.locator('.hero .cta .primary').getAttribute('href'),'#kontakt');
    // Exercise the retained calculator only in the regression harness during its temporary pause.
    await page.locator('#kalkulator').evaluate(el=>{el.hidden=false;el.style.removeProperty('display');});
  }
  await page.locator('#c27Kind').waitFor();
  const pick=async kind=>{await page.locator('#c27Kind').click();await page.locator('[data-kind="'+kind+'"]').click();};
  await page.evaluate(()=>{document.getElementById('cookieBanner').hidden=true;});
  assert.equal(await page.locator('#c19Services button').count(),6);
  assert.ok(await page.locator('#c20Range').isVisible());assert.deepEqual(await page.locator('.calculator-heading-icon').evaluate(el=>{const a=getComputedStyle(el),b=getComputedStyle(document.querySelector('#kontakt .contact-heading-icon'));return ['width','height','backgroundColor','borderRadius','color'].map(k=>a[k]===b[k]);}),[true,true,true,true,true]);assert.ok(await page.locator('.c19-title > .calculator-heading-icon svg').isVisible());await page.locator('#c27Kind').click();assert.ok(await page.locator('#c19Services button svg').first().isVisible());await page.locator('#c27Kind').click();
  await page.locator('#c20Range').fill('7');assert.equal(await page.locator('#c19Area').inputValue(),'7');assert.ok(await page.locator('#c19Inquiry').isDisabled());
  await pick('bath');assert.equal(await page.locator('#c19Area').inputValue(),'7');
  page.once('dialog',d=>d.accept());await page.locator('#c20Reset').click();assert.ok(await page.locator('#c20Range').isVisible());assert.equal(await page.locator('#c19Area').inputValue(),'');
  for(const selector of ['#c20Mode button','#c20Property button','.c20-contact button','.hero .cta > .btn']){const boxes=await page.locator(selector).evaluateAll(els=>els.map(x=>({w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height})));assert.ok(boxes.every(x=>Math.abs(x.w-boxes[0].w)<1.1&&Math.abs(x.h-boxes[0].h)<1.1),'asymmetric '+selector);}

  assert.ok(await page.locator('#c19Services').isHidden());
  assert.ok(await page.locator('#c19Mount').evaluate(el=>el.querySelector('#c20AreaBlock').getBoundingClientRect().top<el.querySelector('#c21Model').getBoundingClientRect().top));
  assert.equal(await page.locator('#c19Mount dialog').count(),0);
  assert.ok(await page.locator('#c19Mount').evaluate(el=>{const mode=el.querySelector('#c20Mode'),total=el.querySelector('.c20-display'),contact=el.querySelector('.c20-contact');return mode.getBoundingClientRect().bottom<=total.getBoundingClientRect().top&&total.nextElementSibling===contact;}));
  assert.ok(await page.locator('#c19Inquiry').isDisabled());assert.ok(await page.locator('#c19Messenger').isDisabled());
  await page.locator('#c20Info').click();assert.ok(await page.locator('#c20Explanation').isVisible());await page.locator('#c20Info').click();assert.ok(await page.locator('#c20Explanation').isHidden());
  await pick('bath');assert.equal(await page.locator('#c19Total').textContent(),'— zł');assert.ok(await page.locator('#c20AreaHint').isVisible());assert.ok(await page.locator('#c19Inquiry').isDisabled());
  await page.locator('#c20MeasureToggle').click();assert.ok(await page.locator('#c20Measure').isVisible());await page.locator('#c20Length').fill('-1');await page.locator('#c20Width').fill('2');await page.locator('#c20MeasureApply').click();assert.ok(await page.locator('#c20MeasureError').isVisible());
  await page.locator('#c20Length').fill('3');await page.locator('#c20Width').fill('2');await page.locator('#c20MeasureApply').click();assert.equal(await page.locator('#c19Area').inputValue(),'6');assert.ok(await page.locator('#c20Measure').isHidden());assert.ok(await page.locator('#c20AreaHint').isHidden());
  assert.ok(await page.locator('#opinie .review-summary').isVisible());assert.ok(await page.locator('#approachTitle').isVisible());assert.equal(await page.locator('.tz-approach svg,.tz-approach button,.tz-approach-grid,.hero-promise').count(),0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.ok(await page.locator('#c19Inquiry').isEnabled());assert.ok(await page.locator('#c19Messenger').isEnabled());await page.locator('#c19Inquiry').click();await page.locator('#leadDialog[open]').waitFor();await page.locator('#leadClose').click();
  // Fixtures are estimate entries, not cosmetic-only controls.
  const base=await page.locator('#c19Total').textContent();
  assert.equal(await page.locator('#c22Fixtures [aria-expanded="true"]').count(),0);
  await page.locator('[data-scope="finish"]').click();
  assert.ok(await page.locator('#c25-finish').isVisible());
  await page.locator('[data-scope="equipment"]').click();
  assert.ok(await page.locator('#c25-finish').isHidden());
  assert.ok(await page.locator('#c25-equipment').isVisible());
  const tub=page.locator('[data-fixture="inquiry-bath"]');
  assert.equal(await tub.getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('[data-visual="bath"]').count(),0);
  await tub.evaluate(el=>el.dataset.stabilityProbe='keep');
  const beforeY=await tub.evaluate(el=>el.getBoundingClientRect().top+window.scrollY);
  await tub.click();assert.equal(await tub.getAttribute('aria-pressed'),'true');
  assert.equal(await tub.getAttribute('data-stability-probe'),'keep');
  assert.ok(Math.abs((await tub.evaluate(el=>el.getBoundingClientRect().top+window.scrollY))-beforeY)<2,'fixture jumped');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow with fixtures');
  assert.equal(await page.locator('[data-visual="bath"]').count(),1);
  assert.equal(await page.locator('#c19Total').textContent(),base);
  await tub.click();assert.equal(await page.locator('[data-visual="bath"]').count(),0);
  await page.locator('[data-scope="extras"]').click();
  assert.ok(await page.locator('#c25-equipment').isHidden());
  const lamp=page.locator('[data-fixture="price2026-electric-03"]');
  await lamp.click();assert.equal(await page.locator('[data-visual="light"]').count(),1);
  assert.notEqual(await page.locator('#c19Total').textContent(),base);
  await lamp.click();assert.equal(await page.locator('[data-visual="light"]').count(),0);
  assert.equal(await page.locator('#c19Total').textContent(),base);
  await page.locator('[data-scope="equipment"]').click();
  for(const id of ['inquiry-bath','inquiry-shower','inquiry-wc','inquiry-sink','inquiry-mirror','inquiry-tap']){
    const option=page.locator('[data-fixture="'+id+'"]');if(await option.getAttribute('aria-pressed')==='false')await option.click();
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow with all fixtures');
  for(const id of ['inquiry-bath','inquiry-shower','inquiry-wc','inquiry-sink','inquiry-mirror','inquiry-tap']){
    const option=page.locator('[data-fixture="'+id+'"]');if(await option.getAttribute('aria-pressed')==='true')await option.click();
  }
  await page.locator('[data-scope="extras"]').click();
  await page.locator('[data-scope-done="extras"]').click();
  assert.equal(await page.locator('#c22Fixtures [aria-expanded="true"]').count(),0);
  const bath=await page.locator('#c19Total').textContent();assert.match(bath,/zł/);assert.ok(Number(bath.replace(/[^0-9]/g,''))>=5000);
  await page.locator('#c20AddRoom').click();
  await pick('kitchen');
  assert.ok(await page.locator('.c28-empty-preview').isVisible());
  assert.ok(await page.locator('#c22Fixtures').isHidden());
  assert.equal(await page.locator('#c20Rooms [data-room]').count(),2);
  assert.ok(await page.locator('#c19Inquiry').isEnabled(),'completed rooms can be quoted while another draft is incomplete');
  await page.locator('#c19Area').fill('12');
  const combined=await page.locator('#c19Total').textContent();assert.notEqual(combined,bath);
  await page.locator('#c20Rooms [data-room]').first().click();assert.equal(await page.locator('#c19Area').inputValue(),'6');assert.equal(await page.locator('#c19Total').textContent(),combined);
  assert.equal(await page.locator('#c20Rooms [data-room]').count(),2);
  await page.locator('[data-mode="manual"]').click();assert.equal(await page.locator('#c19Total').textContent(),'— zł');
  assert.equal(await page.locator('#c20Groups button').count(),6);assert.ok(await page.locator('#c20Groups').evaluate(el=>getComputedStyle(el).overflowX==='auto'&&parseFloat(getComputedStyle(el).paddingBottom)>=8));
  assert.ok(await page.locator('#c19Inquiry').isDisabled());assert.ok(await page.locator('#c19Messenger').isDisabled());
  await page.locator('#c20Search').fill('60×60');await page.locator('[data-qty="price2026-tile-02"]').fill('2');
  assert.equal(await page.locator('#c19Total').textContent(),'380 zł');
  await page.locator('#c20Selected').click();assert.equal(await page.locator('#c20Catalog [data-qty]').count(),1);
  await page.locator('[data-mode="room"]').click();assert.equal(await page.locator('#c19Total').textContent(),combined);
  await page.locator('[data-mode="manual"]').click();assert.equal(await page.locator('#c19Total').textContent(),'380 zł');
  await page.reload();await page.locator('#c19Total').waitFor();assert.equal(await page.locator('#c19Total').textContent(),'380 zł');
  await page.locator('#langTrigger').click();await page.locator('#ua').click();assert.equal(await page.locator('#c19Inquiry').textContent(),'Написати');
  await page.locator('#c20Selected').click();await page.locator('[data-qty="price2026-tile-02"]').fill('0');assert.equal(await page.locator('#c19Total').textContent(),'— zł');
  assert.ok(await page.locator('#c20Reset').isVisible());
  page.once('dialog',d=>d.dismiss());await page.locator('#c20Reset').click();assert.ok(await page.locator('#c20Reset').isVisible());
  page.once('dialog',d=>d.accept());await page.locator('#c20Reset').click();assert.ok(await page.locator('#c20Reset').isHidden());
  await page.locator('[data-mode="room"]').click();assert.equal(await page.locator('#c19Total').textContent(),combined.replace(/^od /,'від '));
  await page.locator('#c19Area').fill('501');assert.ok(await page.locator('#c19Inquiry').isDisabled());
  await page.locator('#c19Area').fill('6,5');assert.ok(await page.locator('#c19Inquiry').isEnabled());
  await page.locator('#c20Range').fill('15');assert.equal(await page.locator('#c19Area').inputValue(),'15');
  await page.locator('#c20AddRoom').click();assert.equal(await page.locator('#c20Rooms [data-room]').count(),3);
  await pick('tile');await pick('walls');assert.equal(await page.locator('#c20Rooms [data-room]').count(),3,'changing a draft type must not create another room');
  page.once('dialog',d=>d.accept());await page.locator('#c20Delete').click();assert.equal(await page.locator('#c20Rooms [data-room]').count(),2);
  assert.equal(await page.locator('#c19Mount').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  assert.deepEqual(errors,[]);
  await page.screenshot({path:'calculator-'+width+'.png',fullPage:false});
  await page.close();
 }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
