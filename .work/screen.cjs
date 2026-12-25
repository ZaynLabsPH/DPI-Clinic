const {chromium}=require("playwright");
const path=require("node:path"), {pathToFileURL}=require("node:url");
(async()=>{
 const browser=await chromium.launch({channel:"msedge",headless:true});
 try{
  const checks=process.argv.slice(2);
  await Promise.all(checks.map(async w=>{
   let width=parseInt(w),height=width<640?852:width>=1400?960:850;
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
   page.on("pageerror",e=>console.log("Error",e))
   page.on("console",e=>{if(e.type()=="error")console.log(e.text().substring(0,120))})
   await page.goto(pathToFileURL(path.resolve('../dpi-clinics/dist/index.html')).href);
   await page.evaluate(()=>document.fonts.ready);
   console.log(width,await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.querySelector("h1").offsetHeight]));
   await page.screenshot({path:"shot"+w+".png",fullPage:w.endsWith('f')});
   await page.close()
  }))
 }finally{await browser.close()}
})()
