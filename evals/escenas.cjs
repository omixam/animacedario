// Run with Node and Playwright installed. No server or network required.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce'})
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const url=pathToFileURL(path.resolve('docs/diccionario.html')).href
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready)
  const result=await page.evaluate(()=>{
   const canvas=document.createElement('canvas')
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   const staticScenes=[],unstable=[],jumps=[],blank=[]
   const fonts=new Set()
   const proto=CanvasRenderingContext2D.prototype
   const fillText=proto.fillText
   proto.fillText=function(...args){
    fonts.add(this.font)
    return fillText.apply(this,args)
   }
   function frame(i,u){
    draw(canvas,i,u,1,140)
    return ctx.getImageData(0,0,140,80).data
   }
   function difference(a,b){
    let error=0
    for(let n=0;n<a.length;n+=4)error+=Math.abs(a[n]-b[n])
    return error/(a.length/4)
   }
   for(let i=0;i<data.length;i++){
    const start=frame(i,0)
    let change=0,previous=start
    for(let n=1;n<=48;n++){
     const next=frame(i,n/48)
     const delta=difference(next,previous)
     if(i>=96&&delta>33)jumps.push([i,n,Math.round(delta)])
     if(i>=96&&!next.some((v,j)=>j%4===0&&v<225))blank.push([i,n])
     change+=delta
     previous=next
    }
    if(!change)staticScenes.push(data[i].slug)
    if(difference(start,frame(i,0))>.01)unstable.push(i)
   }
   proto.fillText=fillText
   const unexpectedFonts=[...fonts].filter(font=>!font.includes('OpenMono'))
   const loaded=[...document.fonts].some(f=>f.family==='OpenMono'&&f.weight==='600'&&f.status==='loaded')
   return {staticScenes,unstable,jumps,blank,unexpectedFonts,loaded}
  })
  console.log(result)
  assert(result.loaded)
  assert.deepEqual(result.unexpectedFonts,[])
  assert.deepEqual(result.staticScenes,[])
  assert.deepEqual(result.unstable,[])
  assert.deepEqual(result.blank,[])
  assert.deepEqual(result.jumps.map(([id,n])=>[id,n]),[[187,24],[189,24],[190,24]])
  for(const width of [320,390,768,1280]){
   await page.setViewportSize({width,height:800})
   assert.equal(await page.locator('.card').count(),200)
   assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
  }
  for(const slug of ['j-cut','l-cut','beat-sync','audio-reactive-animation','waveform','spectrum-analyzer','lip-sync','audio-ducking']){
   await page.goto(url+'#glosario/'+slug)
   await page.locator('#sound').click()
   await page.waitForFunction(()=>enabled&&running&&source&&source.buffer.getChannelData(0).some(x=>Math.abs(x)>.01))
   await page.locator('#speed').fill('0.5')
   await page.locator('#duration').fill('2300')
   await page.locator('#seek').fill('430')
   assert(await page.evaluate(()=>!running&&!source))
   await page.locator('#again').click()
   await page.waitForFunction(()=>source&&elapsed>0)
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>!enabled&&!source&&!location.hash)
  }
  assert.deepEqual(errors,[])
  console.log('200 escenas · 49 instantes · 8 controles de sonido · sin conexión')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
