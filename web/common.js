document.querySelector('#logo').innerHTML=Array.from({length:12},(_,j)=>
 '<rect x="15.7" y="0" width="4.6" height="14" rx="2.3" fill="currentColor" transform="rotate('+30*j+' 18 18)"/>'
).join('')+'<circle cx="18" cy="18" r="0" fill="currentColor"/>'
// A short dissolve separates standalone demonstrations. Never mix frames
// during scrubbing, continuous loops or the intentionally abrupt Loop example.
const replay=new Set([1,2,3,4,5,6,7,8,11,12,13,14,15,16,17,18,19,20,21,22,24,25,26,27,28,34,35,36,37,47,48,52,54,61,64,66,67,68,73,74,75,78,79,83,84,93,94,95,
 96,97,98,99,101,102,107,109,110,111,112,113,114,115,118,119,120,
 122,123,124,126,128,129,130,131,133,134,135,142,143,144,145,146,151,152,
 165,176,179,182,187,188,191,192,193])
const firstFrame=document.createElement('canvas')
function preview(canvas,i,time,duration,k=1){
 canvas.frameTime=time
 canvas.frameDuration=duration
 const t=clamp(time/duration)
 draw(canvas,i,t,k)
 if(replay.has(i)&&time>duration+140){
  draw(firstFrame,i,0,k,canvas.width)
  const ctx=canvas.getContext('2d')
  ctx.save();ctx.resetTransform()
  ctx.globalAlpha=smooth(clamp((time-duration-140)/240))
  ctx.drawImage(firstFrame,0,0);ctx.restore()
 }
 return t
}
