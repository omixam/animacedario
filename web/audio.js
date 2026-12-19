// Sound is opt-in and confined to the open card. Use the same timeline
// as the canvas, including while seeking or changing playback rate.
const soundButton=$('#sound')
let audio,source,audioStart,enabled=false,cachedBuffer,cachedKey
function stopSound(){
 if(source){source.stop();source.disconnect();source=null}
}
function toggleSound(on){
 enabled=on
 soundButton.setAttribute('aria-pressed',String(on))
 soundButton.textContent=on?'Silenciar':'Activar sonido'
 if(!on)stopSound()
}
function soundSample(i,t,seconds){
 const x=tau*seconds
 if(i===189||i===190){
  const cut=i===189?.32:.68,f=smooth(clamp((t-cut)*140+.5))
  return (1-f)*Math.sin(220*x)+f*Math.sin(392*x)
 }
 if(i===196)return waveform(seconds)
 if(i===197){
  let s=0
  for(let j=0;j<12;j++)s+=band(j,t)*Math.sin(x*(110+j*66))
  return s*.23
 }
 const g=signalLevel(i,t)
 if(i===194)return g*Math.sin(138*x)
 if(i===195)return g*Math.sin(246*x)
 // A short synthetic vowel source with two formant peaks.
 const j=Math.min(2,Math.floor(t*3))
 const vowel=.4*Math.sin(122*x)+.33*Math.sin([732,244,366][j]*x)+.18*Math.sin([1220,2318,854][j]*x)
 if(i===198)return g*vowel
 return .5*(1-.8*g)*Math.sin(330*x)+g*vowel
}
function startSound(){
 stopSound()
 if(!enabled||!running||!modal.open)return
 const ms=+duration.value,rate=audio.sampleRate
 const key=current+'/'+ms
 if(cachedKey!==key){
  const buffer=audio.createBuffer(1,Math.round(ms*rate/1000),rate)
  const samples=buffer.getChannelData(0)
  for(let n=0;n<samples.length;n++){
   samples[n]=.15*soundSample(current,n/samples.length,n/rate)*Math.min(1,n/160,(samples.length-n)/220)
  }
  cachedBuffer=buffer
  cachedKey=key
 }
 source=audio.createBufferSource()
 source.buffer=cachedBuffer
 source.loop=true
 source.playbackRate.value=+speed.value
 source.connect(audio.destination)
 audioStart=audio.currentTime-elapsed/(1000*speed.value)
 source.start(0,(elapsed%ms)/1000)
}
soundButton.onclick=async()=>{
 if(enabled){toggleSound(false);return}
 audio??=new AudioContext()
 await audio.resume()
 if(!modal.open||soundButton.hidden)return
 toggleSound(true)
 running=true
 controls()
 startSound()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&enabled){running=false;controls();stopSound()}
})
