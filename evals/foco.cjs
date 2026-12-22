const {chromium,webkit}=require('playwright-core')
const fs=require('node:fs'),assert=require('node:assert/strict')
async function test(engine){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
 const page=await browser.newPage({offline:true})
 for(const file of ['draw','lessons'])await page.addScriptTag({path:'web/'+file+'.js'})
 const result=await page.evaluate(()=>{
  const proto=CanvasRenderingContext2D.prototype, native='filter' in proto
  const sheet=document.createElement('canvas')
  sheet.width=1050;sheet.height=800
  const out=sheet.getContext('2d')
  const rows=[]
  for(const fallback of [false,true]){
   if(fallback)delete proto.filter
   if(fallback && 'filter' in proto)throw Error('No se desactivó el filtro')
   for(const i of [92,166])for(const w of [175,350,780,1400]){
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
    const frames=[],times=[]
    for(let n=0;n<=48;n++){
     const start=performance.now()
     draw(canvas,i,n/48,1,w)
     const pixels=ctx.getImageData(0,0,w,canvas.height).data
     times.push(performance.now()-start)
     if(n===0||n===48||n===12||n===24){
      if(w===350&&n!==48)out.drawImage(canvas,n/12*350,200*((i===166?2:0)+Number(fallback)))
      // Contraste de los bordes de la luna y el pino, o de cada flor.
      const zones=i===92?[[211,32,255,75],[144,55,213,150]]:[[45,39,115,109],[125,56,215,146],[223,72,320,186]]
      frames.push(zones.map(zone=>{
       const [x0,y0,x1,y1]=zone.map(x=>Math.round(x*w/350))
       let sum=0
       for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
        const p=4*(y*w+x)
        sum+=(pixels[p]-pixels[p+4])**2+(pixels[p]-pixels[p+4*w])**2
       }
       return sum
      }))
     }
    }
    rows.push({fallback,i,w,frames,p95:times.sort((a,b)=>a-b)[46]})
   }
  }
  return {native,rows,png:sheet.toDataURL().split(',')[1]}
 })
 fs.writeFileSync('foco-'+engine.name()+'.png',Buffer.from(result.png,'base64'))
 console.log(engine.name(),{native:result.native})
 for(const {fallback,i,w,frames,p95} of result.rows){
  const [a,b,c,d]=frames
  console.log({fallback,i,w,p95},frames.slice(0,3).map(f=>f.map(Math.round)))
  assert.deepEqual(a,d)
  assert(a[0]>c[0]*1.5 && c.at(-1)>a.at(-1)*1.5)
  if(i===166)assert(b[1]>Math.max(a[1],c[1])*1.5)
 }
 }finally{await browser.close()}
}
test(process.argv[2]==='webkit'?webkit:chromium).catch(e=>{console.error(e);process.exitCode=1})
