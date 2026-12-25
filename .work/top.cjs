const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true});
await Promise.all([''].map(async endpoint=>{
 const p=await b.newPage({locale:'en-US'}); await p.goto('https://www.facebook.com/easyconsultation/'+endpoint,{waitUntil:'domcontentloaded',timeout:21000});
 await p.waitForTimeout(2500);
 await p.getByRole('button',{name:'Close',exact:true}).first().click({timeout:1700}).catch(()=>{});
 await p.getByText('See more',{exact:true}).first().click({timeout:1400}).catch(()=>{});
 await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(400); await p.screenshot({path:'cover.png'});const result=(await p.locator('body').innerText()).split(/All reactions|Friends/)[0];
 console.log(result.slice(0,2500));
 console.log((await p.locator('img').evaluateAll(els=>els.map(el=>[el.alt.slice(0,350),el.width,el.height]).filter(x=>x[1]>100))).slice(0,5))
}))
await b.close()})()


