// Desde la raíz del proyecto, con Chrome y playwright-core.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')

async function capture(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:868}})
  await page.goto(pathToFileURL('docs/index.html').href)
  await page.evaluate(()=>document.fonts.ready)
  await page.locator('#grid canvas').first().waitFor()
  await page.evaluate(async()=>{
   await Promise.all(document.getAnimations().map(a=>a.finished))
   clock=320
   paused=true
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  })
  await page.screenshot({path:'docs/animacedario.png'})
 }finally{await browser.close()}
}
capture().catch(error=>{console.error(error);process.exitCode=1})
