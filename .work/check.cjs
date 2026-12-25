const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const file = process.argv[2] || '../dpi-clinics/dist/index.html';
(async () => {
 const browser = await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.toString()));
 page.on('console',e=>{if (e.type()==='error')errors.push(e.text())});
 await page.addInitScript(()=>{
  window.open=url=>{window.destination=url;return null};
  Object.defineProperty(navigator, 'clipboard', {
    value:{writeText:async txt=>{ if (window.deny) throw Error('Unavailable'); window.clip=txt; }}
  });
 });
 await page.goto(pathToFileURL(path.resolve(file)).href);
 await page.evaluate(()=>document.fonts.ready);
 let sizes=[320,360,374,375,390,412,430,480,540,541,768,780,781,800,850,900,930,931,1024,1025,1080,1181,1280,1366,1440,1600,1920];
 for (const width of sizes){
   await page.setViewportSize({width,height:840});
   let issues=await page.evaluate(()=>{
    let concerns=[];
    if(document.documentElement.scrollWidth>innerWidth) concerns.push('scroll');
    const a=document.querySelectorAll('.hero .actions a');
    if(a[0].offsetTop!==a[1].offsetTop)concerns.push('button wrap');
    let title=document.querySelector('h1');
    if (title.offsetHeight>parseFloat(getComputedStyle(title).fontSize)*2.5) concerns.push('headline wrap');
    for(const el of document.querySelectorAll('.header-inner,.hero-content,.service-icon,.button, address')) if(el.scrollWidth>el.clientWidth+1) concerns.push('overflow '+el.className);
    return concerns;
   });
   if(issues.length) errors.push([width,issues]);
 }
 console.log('Layout checks:',sizes.length, errors);
 await page.setViewportSize({width:390,height:844});
 await page.locator('.menu-toggle').click();
 await page.locator('nav [href="#faqs"]').click();
 assert.equal(await page.locator('.navigation').isVisible(),false);
 await page.waitForFunction(()=>Math.abs(document.querySelector('#faqs').getBoundingClientRect().top-document.querySelector('header').offsetHeight)<2);
 for(const el of await page.locator('summary').all()) {await el.click(); assert(await el.evaluate(x=>x.parentElement.open));await el.click()}
 await page.locator('.brand').click();
 await page.locator('.hero [data-request]').click();
 await page.selectOption('#service',{label:"Internal Medicine"});
 await page.fill('#date','2027-01-18');
 assert.match(await page.inputValue('#draft'),/Internal Medicine on (?:January 18, 2027|18 January 2027)/);
 await page.screenshot({path:"dialog.png"});
 await page.click('#request-form button');
 assert.equal(await page.evaluate(()=>window.clip),await page.inputValue('#draft'));
 assert.equal(await page.evaluate(()=>window.destination),'https://m.me/easyconsultation');
 await page.evaluate(()=>{window.deny=true;window.destination=null});
 await page.fill('#date','');
 await page.click('#request-form button');
 assert.equal(await page.evaluate(()=>window.destination),null);
 assert(await page.locator('.fallback').isVisible());
 assert.match(await page.textContent('#copy-note'),/selected message/);
 await page.keyboard.press('Escape');
 assert(!await page.locator('dialog').isVisible());
 await page.setViewportSize({width:1440,height:930});
 for(const link of await page.locator('nav a').all()){
   await link.click(); await page.waitForTimeout(90);
   assert.equal(await link.getAttribute('aria-current'),'location');
 }
 assert(await page.evaluate(()=>[...document.images].every(el=>el.complete&&el.naturalWidth)));
 assert.equal(errors.length,0);
 console.log('Passed desktop and mobile navigation, FAQ controls, appointment dialog, clipboard success and denial simulation, Messenger URL and local image checks.');
 } finally {await browser.close()}
})();
