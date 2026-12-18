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
  const origin='http://127.0.0.1:'+server.address().port;
  if(width===360){
   // Compare the former hero asset with this release on the same local test server.
   for(const legacy of [true,false]){
    const probe=await browser.newPage({viewport:{width:360,height:820},isMobile:true,hasTouch:true});
    await probe.addInitScript(()=>{
     localStorage.setItem('tz-privacy-v2',JSON.stringify({analytics:false,marketing:false,at:Date.now()}));
     new PerformanceObserver(list=>window.lastPaint=list.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true});
    });
    if(legacy)await probe.route(origin+'/**',async route=>{
     const url=new URL(route.request().url());
     if(!['/','/site.css'].includes(url.pathname))return route.continue();
     const source=fs.readFileSync(url.pathname==='/'?'index.html':'site.css','utf8');
     await route.fulfill({contentType:url.pathname==='/'?'text/html':'text/css',body:source.replaceAll('wnetrza/zima-dom-m.webp','wnetrza/dom-m.webp').replaceAll('zima-szklo.webp','szklo.webp').replaceAll('zima-okno.webp','dab.webp')});
    });
    await probe.goto(origin+'/');
    await probe.waitForTimeout(800);
    console.log('Mobile hero',legacy?'original':'updated',await probe.evaluate(()=>JSON.stringify({lcp:window.lastPaint,bytes:performance.getEntriesByType('resource').filter(e=>/hero-terrace|wnetrza/.test(e.name)).map(e=>[e.name,e.encodedBodySize])})));
    await probe.close();
   }
  }
  await page.goto(origin+'/kalkulator-remontu/index.html');
  await page.locator('#c19Services button').first().waitFor({timeout:8000});
  await page.locator('[data-kind="bath"]').click();
  await page.locator('#c19Area').fill('5');
  const subtotal=await page.locator('#c19Total').textContent();
  assert.match(subtotal,/\d/);
  await page.locator('#switchLang').click();
  assert.equal(await page.locator('#c19Area').inputValue(),'5');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.locator('#switchLang').click();
  await page.locator('#c19Inquiry').click();
  await page.locator('#leadDialog[open]').waitFor({timeout:8000});
  assert.equal(await page.locator('#c19Total').textContent(),subtotal);
  await page.evaluate(()=>localStorage.removeItem('tzteam-calculator-v20'));
  await page.goto(origin+'/remont-lazienki-5-m2/index.html');
  await page.locator('.guide-scene').evaluate(img=>img.decode());
  for(const lang of ['pl','uk']){
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   const actions=page.locator('.guide-contacts a');
   assert.equal(await actions.count(),2);
   const boxes=await actions.evaluateAll(links=>links.map(a=>a.getBoundingClientRect().y));
   assert.equal(boxes[0],boxes[1]);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.locator('#switchLang').click();
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('#c19Services button').first().waitFor();
  await page.evaluate(()=>{document.getElementById('cookieBanner').hidden=true;});
  assert.equal(await page.locator('#c19Services button').count(),6);
  assert.ok(await page.locator('#c20Range').isVisible());assert.deepEqual(await page.locator('.calculator-heading-icon').evaluate(el=>{const a=getComputedStyle(el),b=getComputedStyle(document.querySelector('#kontakt .contact-heading-icon'));return ['width','height','backgroundColor','borderRadius','color'].map(k=>a[k]===b[k]);}),[true,true,true,true,true]);assert.ok(await page.locator('.c19-title > .calculator-heading-icon svg').isVisible());assert.ok(await page.locator('#c19Services button svg').first().isVisible());
  await page.locator('#c20Range').fill('7');assert.equal(await page.locator('#c19Area').inputValue(),'7');assert.ok(await page.locator('#c19Inquiry').isDisabled());
  await page.locator('[data-kind="bath"]').click();assert.equal(await page.locator('#c19Area').inputValue(),'7');
  page.once('dialog',d=>d.accept());await page.locator('#c20Reset').click();assert.ok(await page.locator('#c20Range').isVisible());assert.equal(await page.locator('#c19Area').inputValue(),'');
  for(const selector of ['#c19Services button','#c20Mode button','#c20Property button','.c20-contact button','.hero .cta > .btn']){const boxes=await page.locator(selector).evaluateAll(els=>els.map(x=>({w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height})));assert.ok(boxes.every(x=>Math.abs(x.w-boxes[0].w)<1.1&&Math.abs(x.h-boxes[0].h)<1.1),'asymmetric '+selector);}

  assert.equal(await page.locator('#c19Mount dialog').count(),0);
  assert.ok(await page.locator('#c19Mount').evaluate(el=>{const mode=el.querySelector('#c20Mode'),total=el.querySelector('.c20-display'),contact=el.querySelector('.c20-contact');return mode.getBoundingClientRect().bottom<=total.getBoundingClientRect().top&&total.nextElementSibling===contact;}));
  assert.ok(await page.locator('#c19Inquiry').isDisabled());assert.ok(await page.locator('#c19Messenger').isDisabled());
  await page.locator('#c20Info').click();assert.ok(await page.locator('#c20Explanation').isVisible());await page.locator('#c20Info').click();assert.ok(await page.locator('#c20Explanation').isHidden());
  await page.locator('[data-kind="bath"]').click();assert.equal(await page.locator('#c19Total').textContent(),'— zł');assert.ok(await page.locator('#c20AreaHint').isVisible());assert.ok(await page.locator('#c19Inquiry').isDisabled());
  await page.locator('#c20MeasureToggle').click();assert.ok(await page.locator('#c20Measure').isVisible());await page.locator('#c20Length').fill('-1');await page.locator('#c20Width').fill('2');await page.locator('#c20MeasureApply').click();assert.ok(await page.locator('#c20MeasureError').isVisible());
  await page.locator('#c20Length').fill('3');await page.locator('#c20Width').fill('2');await page.locator('#c20MeasureApply').click();assert.equal(await page.locator('#c19Area').inputValue(),'6');assert.ok(await page.locator('#c20Measure').isHidden());assert.ok(await page.locator('#c20AreaHint').isHidden());
  assert.ok(await page.locator('#opinie .review-summary').isVisible());assert.ok(await page.locator('#approachTitle').isVisible());assert.equal(await page.locator('.tz-approach svg,.tz-approach button,.tz-approach-grid,.hero-promise').count(),0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.ok(await page.locator('#c19Inquiry').isEnabled());assert.ok(await page.locator('#c19Messenger').isEnabled());await page.locator('#c19Inquiry').click();await page.locator('#leadDialog[open]').waitFor();await page.locator('#leadClose').click();
  const bath=await page.locator('#c19Total').textContent();assert.match(bath,/zł/);assert.ok(Number(bath.replace(/[^0-9]/g,''))>=5000);
  await page.locator('[data-kind="kitchen"]').click();await page.locator('#c19Area').fill('12');
  const combined=await page.locator('#c19Total').textContent();assert.notEqual(combined,bath);
  await page.locator('[data-kind="bath"]').click();assert.equal(await page.locator('#c19Area').inputValue(),'6');assert.equal(await page.locator('#c19Total').textContent(),combined);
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
  page.once('dialog',d=>d.accept());await page.locator('#c20Delete').click();assert.equal(await page.locator('#c20Rooms [data-room]').count(),2);
  assert.equal(await page.locator('#c19Mount').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator('#kontakt .tz-contact-mark:visible').count(),4);
  assert.ok(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith(innerWidth<=760?'zima-dom-m.webp':'zima-dom.webp'))));
  for(const img of await page.locator('.room-detail').all()){
   await img.scrollIntoViewIfNeeded();
   await img.evaluate(el=>el.decode());
  }
  const summary=page.locator('.service-directory summary');
  assert.equal(await page.locator('#uslugi a:visible').count(),0);
  assert.ok((await summary.boundingBox()).height<=76);
  await summary.click();
  assert.equal(await page.locator('#uslugi a:visible').count(),11);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await summary.press('Enter');
  assert.equal(await page.locator('#uslugi a:visible').count(),0);
  await page.screenshot({path:'calculator-'+width+'.png',fullPage:false});
  await page.close();
 }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
