// Run from the repository root with Chrome and playwright-core.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const http=require('node:http')
const fs=require('node:fs')

async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 const server=http.createServer((req,res)=>{
  const path={'/':'docs/index.html','/skill/':'docs/skill/index.html'}[req.url]
  if(!path){res.writeHead(404);res.end();return}
  res.setHeader('content-type','text/html; charset=utf-8')
  res.end(fs.readFileSync(path))
 })
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const url='http://127.0.0.1:'+server.address().port+'/'
  for(const [width,reduce] of [[1280,false],[390,false],[390,true]]){
   const page=await browser.newPage({viewport:{width,height:820},reducedMotion:reduce?'reduce':'no-preference'})
   page.setDefaultTimeout(5000)
   const errors=[]
   page.on('pageerror',error=>errors.push(error.message))
   await page.addInitScript(()=>{
    window.effects=[]
    addEventListener('pagereveal',event=>{
     event.viewTransition?.ready.then(()=>{
      window.effects=document.getAnimations().map(anim=>anim.effect.pseudoElement)
     })
    })
   })
   await page.goto(url)
   await page.evaluate(()=>document.fonts.ready)
   const skill=page.locator('.sections a').nth(1)
   const initial=await skill.boundingBox()
   await page.locator('.sections a').first().focus()
   await page.keyboard.press('Tab')
   assert(await skill.evaluate(el=>el.matches(':focus-visible')))
   await page.waitForFunction(()=>getComputedStyle(document.activeElement,'::after').opacity==='1')
   await page.keyboard.press('Enter')
   await page.waitForSelector('#motion')
   await page.waitForFunction(()=>window.effects.includes('::view-transition-new(root)'))
   assert.equal(await page.evaluate(()=>window.effects.includes('::view-transition-group(current-line)')),!reduce)
   await page.evaluate(()=>document.fonts.ready)
   assert.deepEqual(await skill.boundingBox(),initial)
   const modes=page.locator('.modes button')
   const pos=()=>modes.first().evaluate(el=>[el.offsetLeft,el.offsetTop,el.getBoundingClientRect().top+scrollY])
   const start=await pos()
   for(const i of [1,3,2,0]){
    await modes.nth(i).click()
    assert.deepEqual(await pos(),start)
   }
   await page.goBack()
   const card=page.locator('.card').first()
   await card.click()
   await page.waitForSelector('dialog[open]')
   const state=await page.locator('dialog').evaluate(el=>{
    const style=getComputedStyle(el)
    return [style.getPropertyValue('--lift').trim(),style.getPropertyValue('--rest-scale').trim()]
   })
   if(reduce)assert.deepEqual(state,['0px','1'])
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>!location.hash)
   await card.press('Enter')
   await page.waitForSelector('dialog[open]')
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('dialog')).display==='none')
   assert(await card.evaluate(el=>el===document.activeElement))
   assert.deepEqual(errors,[])
   await page.close()
   console.log(width,reduce?'reducido':'normal','OK')
  }
 }finally{server.close();await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
