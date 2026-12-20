const $=s=>document.querySelector(s),grid=$('#grid'),modal=$('#modal'),q=$('#q'),demo=$('#demo'),seek=$('#seek'),duration=$('#duration'),amount=$('#amount'),speed=$('#speed')
const icon=path=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+path+'"/></svg>'
const heart=icon('M12 21 3.5 12 A5.6 5.6 0 0 1 12 4.7 A5.6 5.6 0 0 1 20.5 12Z')
const pauseButton=$('#pause'),favoritesButton=$('#favs')
const updateGalleryPlayback=createPlaybackControl(pauseButton,true)
const updateCardPlayback=createPlaybackControl($('#play'))
favoritesButton.innerHTML=heart+'<span>Favoritos</span>'
const favoriteIcon=favoritesButton.querySelector('svg')
const favoriteLabel=favoritesButton.querySelector('span')
// All favorite hearts share the same pulse and can reverse from their current scale.
const heartPulses=new Map()
function cancelHeartPulse(icon){
 const pulse=heartPulses.get(icon)
 if(!pulse)return
 pulse.cancel()
 heartPulses.delete(icon)
}
function pulseHeart(icon,active,departing=false){
 if(reducedUI.matches || !icon?.animate || !onScreen(icon.getBoundingClientRect()))return
 const currentScale=getComputedStyle(icon).scale
 cancelHeartPulse(icon)
 const frames=[
  {scale:currentScale==='none'?1:currentScale},
  {scale:.88,offset:.24},
  {scale:active?1.12:1,offset:.65},
  {scale:1}
 ]
 // A removed favorite can be represented by an exiting snapshot of its card.
 if(departing){
  frames[0].fill='currentColor'
  frames[2].fill='transparent'
  frames[3].fill='transparent'
 }
 const pulse=icon.animate(frames,{duration:300,easing:'cubic-bezier(.25,.8,.25,1)'})
 heartPulses.set(icon,pulse)
 pulse.onfinish=()=>{
  if(heartPulses.get(icon)===pulse)heartPulses.delete(icon)
 }
}
const clearSearch=$('#clear-search')
clearSearch.innerHTML=$('.close').innerHTML=icon('M5 5L19 19M19 5L5 19')
const restartButton=$('#again')
restartButton.innerHTML=icon('M4 5V11H10M4 11A8 8 0 1 1 5 16')
const restartIcon=restartButton.querySelector('svg')
let restartSpin
function stopRestartSpin(){
 restartSpin?.cancel()
 restartSpin=null
}
function animateRestart(){
 if(reducedUI.matches || !restartIcon.animate)return
 const transform=getComputedStyle(restartIcon).transform
 const matrix=transform==='none'?null:new DOMMatrixReadOnly(transform)
 const angle=matrix?Math.atan2(matrix.b,matrix.a)*180/Math.PI:0
 // Continue from the visible orientation when the user presses again.
 const start=Math.abs(angle)<.001?0:angle>0?angle-360:angle
 const end=start<-270?-720:-360
 stopRestartSpin()
 const animation=restartIcon.animate([
  {transform:`rotate(${start}deg)`},{transform:`rotate(${end}deg)`}
 ],{duration:Math.max(180,400*(start-end)/360),easing:'cubic-bezier(.3,.1,.2,1)'})
 restartSpin=animation
 animation.onfinish=()=>{if(restartSpin===animation)restartSpin=null}
}
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.vaSaved||'[]'))}catch{}
let paused=reducedUI.matches,only=false,category=0,current=0,running=false,elapsed=0,last=0,clock=0
const order=[...new Set([...featured,...data.keys()])]
const groups=['Todos','Tiempo y física','Interfaz','Tipografía','Grafismo','Cámara y montaje','Tradicional','Generativa','3D']
const categories={'Animación tradicional':6,'Física':1,'Componentes':2,'Tipografía':3,'Grafismo y SVG':4,'3D y cámara':8,'Generativa':7,'Montaje y sonido':5}
const group=i=>i>=96?categories[data[i].field]:i<33?1:i<64?2:i>=86?5:i<=76&&![67,68,69].includes(i)?3:4
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ')
const index=data.map(d=>norm([d.en,d.es,d.cues,d.desc,d.field].join(' ')))
// Preserve each card and its focus. Release offscreen backing stores on long scrolls.
const visible=new Set()
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
  const canvas=entry.target
  if(entry.isIntersecting&&canvas.isConnected)visible.add(canvas)
  else if(visible.delete(canvas)){canvas.width=1;canvas.height=1;canvas.stamp=null}
 }
},{rootMargin:'160px 0px'})
const cards=new Map()
 $('#filters').innerHTML=groups.map((n,j)=>'<button class="chip '+(category===j?'on':'')+'" aria-pressed="'+(category===j)+'">'+n+'</button>').join('')
const filterButtons = Array.from($('#filters').querySelectorAll('button'))
const categoryIndicator = createSelectionIndicator($('#filters'), filterButtons, category, 30)
filterButtons.forEach((el,j)=>el.onclick=()=>{
 if(category===j)return
 category=j
 render(true)
})
for(const i of order){
 const d=data[i],el=document.createElement('article'),on=saved.has(d.slug)
 el.innerHTML='<button class="card"><canvas class="art" aria-hidden="true"></canvas><strong>'+d.en+'</strong><small>'+d.es[0].toUpperCase()+d.es.slice(1)+'</small></button><button aria-pressed="'+on+'" aria-label="Favorito · '+d.en+'" class="save '+(on?'saved':'')+'">'+heart+'</button>'
 grid.append(el);const canvas=el.querySelector('canvas');canvas.i=i;observer.observe(canvas)
 el.firstChild.onclick=()=>{
  // Distinguish cards opened here from a link received directly.
  history.pushState({card:d.slug},'', '#'+d.slug)
  openHash(el.firstChild)
 }
 cards.set(i,el)
 el.lastChild.onclick=()=>{
  const moveFocus=only&&document.activeElement===el.lastChild
  const nearby=moveFocus?[...grid.querySelectorAll('article:not([hidden]) .save')]:[]
  const at=nearby.indexOf(el.lastChild)
  const active=!saved.has(d.slug)
  if(active)saved.add(d.slug)
  else saved.delete(d.slug)
  try{localStorage.vaSaved=JSON.stringify([...saved])}catch{}
  render(true)
  const departing=galleryExits.get(el)?.clone
  const heartIcon=(departing||(!el.hidden?el:null))?.querySelector('.save svg')
  pulseHeart(heartIcon,active,!!departing)
  if(moveFocus)(nearby[at+1]||nearby[at-1]||$('#reset')).focus()
 }
}
// FLIP: preserve the position of visible cards while the grid changes its layout.
const galleryMoves = new Map()
const galleryExits = new Map()
const galleryExitLayer = document.createElement('div')
galleryExitLayer.className = 'gallery-exits'
galleryExitLayer.setAttribute('aria-hidden', 'true')
galleryExitLayer.inert = true
document.body.append(galleryExitLayer)
const galleryEase = 'cubic-bezier(.25,.8,.25,1)'
const emptyState=$('#empty')
let emptyMotion

function onScreen(rect) {
 return rect.width && rect.height && rect.bottom>0 && rect.top<innerHeight
}

function captureGallery() {
 const positions = new Map()
 for(const card of cards.values()){
  if(card.hidden)continue
  const rect=card.getBoundingClientRect()
  if(rect.top>=innerHeight && !galleryMoves.size)break
  if(onScreen(rect))positions.set(card,{rect,opacity:getComputedStyle(card).opacity})
 }
 // Reuse a disappearing card's current pose if a quick reversal brings it back.
 for(const [card,{clone}] of galleryExits){
  if(positions.has(card))continue
  const rect=clone.getBoundingClientRect()
  if(onScreen(rect))positions.set(card,{rect,opacity:getComputedStyle(clone).opacity,exiting:true})
 }
 return positions
}

function cancelGalleryMoves() {
 for(const [card,animation] of galleryMoves){
  animation.cancel()
  card.classList.remove('gallery-moving')
 }
 galleryMoves.clear()
 emptyMotion?.cancel()
 emptyMotion=null
}

function removeGalleryExit(card) {
 const exit=galleryExits.get(card)
 if(!exit)return
 exit.animation.cancel()
 cancelHeartPulse(exit.clone.querySelector('.save svg'))
 exit.clone.remove()
 galleryExits.delete(card)
}

function clearGalleryExits() {
 for(const card of galleryExits.keys())removeGalleryExit(card)
}

function settleGallery() {
 cancelGalleryMoves()
 clearGalleryExits()
}

function exitGalleryCard(card, previous) {
 if(previous.exiting || Number(previous.opacity)<.02)return
 removeGalleryExit(card)
 const clone=card.cloneNode(true)
 clone.hidden=false
 clone.classList.add('gallery-exit')
 const {left,top,width,height}=previous.rect
 Object.assign(clone.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
 const canvas=card.querySelector('canvas')
 if(canvas.width>1)clone.querySelector('canvas').getContext('2d').drawImage(canvas,0,0)
 galleryExitLayer.append(clone)
 const animation=clone.animate([
  {opacity:previous.opacity,transform:'translateY(0)'},{opacity:0,transform:'translateY(-6px)'}
 ],{duration:120,easing:'ease-out',fill:'both'})
 galleryExits.set(card,{clone,animation})
 animation.onfinish=()=>{
  if(galleryExits.get(card)?.animation===animation)removeGalleryExit(card)
 }
}

function animateGallery(previous) {
 // Read all destinations before writing transforms, and only animate the viewport.
 const next=[]
 for(const card of cards.values()){
  if(card.hidden)continue
  const rect=card.getBoundingClientRect()
  if(rect.top>=innerHeight)break
  if(onScreen(rect))next.push({card,rect})
 }
 for(const {card,rect} of next){
  const before=previous.get(card)
  previous.delete(card)
  removeGalleryExit(card)
  const canvas=card.querySelector('canvas')
  visible.add(canvas)
  // Paint newly visible backing stores synchronously; live ones keep their phase.
  if(canvas.width<=1 || !canvas.frameDuration || canvas.size!==canvas.clientWidth)renderThumbnail(canvas)
  const dx=before?before.rect.left-rect.left:0
  const dy=before?before.rect.top-rect.top:10
  const opacity=before?Number(before.opacity):0
  if(Math.abs(dx)<.5 && Math.abs(dy)<.5 && opacity===1)continue
  if(before)card.classList.add('gallery-moving')
  const animation=card.animate([
   {transform:`translate(${dx}px,${dy}px)`,opacity},
   {transform:'translate(0,0)',opacity:1}
  ],{
   duration:before?295:230,delay:before?45:110,
   easing:galleryEase,fill:'backwards'
  })
  galleryMoves.set(card,animation)
  animation.onfinish=()=>{
   if(galleryMoves.get(card)!==animation)return
   card.classList.remove('gallery-moving')
   galleryMoves.delete(card)
  }
 }
 for(const [card,state] of previous)exitGalleryCard(card,state)
}

window.addEventListener('resize',settleGallery)
window.addEventListener('scroll',clearGalleryExits,{passive:true})
reducedUI.addEventListener('change',event=>{if(event.matches)settleGallery()})

function render(animateChanges=false){
 const words=norm(q.value).split(/ +/).filter(w=>w&&!['que','se','un','una','de','la','el','los','como','quiero','las','en','y','al','con'].includes(w))
 const next=new Map()
 let layoutChanged=false
 for(const [i,el] of cards){
  const on=saved.has(data[i].slug)
  const hidden=!!(!words.every(w=>index[i].includes(w))||(category&&group(i)!==category)||only&&!on)
  next.set(i,{hidden,on})
  if(el.hidden!==hidden)layoutChanged=true
 }
 const previous=animateChanges===true && layoutChanged && !reducedUI.matches && Element.prototype.animate
  ?captureGallery():null
 const wasEmpty=!emptyState.hidden
 if(previous)cancelGalleryMoves()
 else if(layoutChanged || animateChanges!==true)settleGallery()
 clearSearch.hidden=!q.value
 filterButtons.forEach((el,j)=>{
  el.classList.toggle('on',category===j)
  el.setAttribute('aria-pressed',category===j)
 })
 favoritesButton.classList.toggle('on',only)
 favoritesButton.setAttribute('aria-pressed',String(only))
 const favoriteText='Favoritos'+(saved.size?' ('+saved.size+')':'')
 if(favoriteLabel.textContent!==favoriteText)favoriteLabel.textContent=favoriteText
 favoritesButton.setAttribute('aria-label',favoriteText)
 let count=0
 for(const [i,el] of cards){
   const {hidden,on}=next.get(i)
   if(el.hidden!==hidden)el.hidden=hidden
   if(el.lastChild.classList.contains('saved')!==on){
    el.lastChild.classList.toggle('saved',on)
    el.lastChild.setAttribute('aria-pressed',on)
   }
   if(!el.hidden)count++
  }
 const results=count===1?'1 término':count+' términos'
 if($('#results-status').textContent!==results)$('#results-status').textContent=results
 emptyState.hidden=!!count
 $('#empty p').textContent=only&&!saved.size?'Aún no tienes favoritos. Pulsa el corazón de una ficha para guardarla aquí.':
  only?'Ningún favorito coincide con estos filtros.':category?'No hay coincidencias en «'+groups[category]+'».':'No hay coincidencias. Prueba con menos palabras.'
 $('#reset').textContent=only&&saved.size?'Ver todos mis favoritos':category&&q.value.trim()?'Buscar en todas las categorías':'Ver los 200 términos'
 categoryIndicator.select(category)
 if(previous){
  animateGallery(previous)
  if(!count && !wasEmpty){
   emptyMotion=emptyState.animate([
    {opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}
   ],{duration:230,delay:110,easing:galleryEase,fill:'backwards'})
  }
 }
}
function controls(){
 updateGalleryPlayback(paused)
 updateCardPlayback(!running)
}
reducedUI.addEventListener('change',event=>{
 if(!event.matches)return
 for(const icon of heartPulses.keys())cancelHeartPulse(icon)
 stopRestartSpin()
 settleCard()
 paused=true
 running=false
 toggleSound(false)
 controls()
})
pauseButton.onclick=()=>{paused=!paused;controls()}
favoritesButton.onclick=()=>{
 only=!only
 render(true)
 pulseHeart(favoriteIcon,only)
}
$('#reset').onclick=()=>{
 const keepQuery=category&&!only&&q.value.trim()
 only=only&&saved.size>0
 category=0
 if(!keepQuery)q.value=''
 render(true)
 q.focus()
}
q.oninput=()=>render(true)
clearSearch.onclick=()=>{
 q.value=''
 render(true)
 q.focus({preventScroll:true})
}
q.onkeydown=event=>{
 if(event.key==='Escape'&&q.value&&!event.isComposing){
  event.preventDefault()
  clearSearch.click()
 }
}
function syncSaved(){
 try{saved=new Set(JSON.parse(localStorage.vaSaved||'[]'))}catch{}
 render()
}
window.addEventListener('pageshow',event=>event.persisted?syncSaved():render())
window.addEventListener('storage',event=>{
 if(event.key==='vaSaved'||event.key===null)syncSaved()
})
const settings={0:'Desfase entre inicios',16:'Sobrepaso',19:'Rigidez relativa',20:'Amortiguación relativa',21:'Masa relativa',11:'Exponente de la curva'}
// Drafts stay in this document only. The generated version tracks the controls.
const drafts=new Map(),editor=$('#prompt'),swap=$('#swap')
let generated=''
function syncEditor(){
 const draft=drafts.get(current)
 swap.hidden=!draft
 const action=draft?.active?'Usar ajustes':'Ver mi texto'
 if(swap.textContent!==action)swap.textContent=action
 $('#copy').disabled=!editor.value.trim()
 resetCopy($('#copy'))
}
editor.oninput=()=>{
 drafts.set(current,{text:editor.value,active:true,duration:duration.value,amount:amount.value})
 syncEditor()
}
swap.onclick=()=>{
 const draft=drafts.get(current)
 draft.active=!draft.active
 editor.value=draft.active?draft.text:generated
 syncEditor()
}
function refresh(){
 $('#ms').textContent=duration.value+' ms'
 duration.setAttribute('aria-valuetext',duration.value+' milisegundos')
 let d=data[current],k=+amount.value/100
 let val=({0:Math.round(.095*k*duration.value)+' ms',16:Math.round(29*k)+' %',11:(1.5+k).toFixed(2)})[current]||amount.value+' %'
 $('#value').textContent=val
 amount.setAttribute('aria-valuetext',val)
 const note=[61,62,63].includes(current)?'':' '+([45,46,51,52,53,54,55,56,57,58,59].includes(current)?'Duración de la demostración':'Duración total')+': '+duration.value+' ms.'
 generated=d.prompt+note+(settings[current]?' '+settings[current]+': '+val+'.':'')+'\nReferencia: '+d.en+' ('+d.es+').'
 const draft=drafts.get(current)
 if(draft)Object.assign(draft,{duration:duration.value,amount:amount.value})
 const text=draft?.active?draft.text:generated
 if(editor.value!==text)editor.value=text
 syncEditor()
}
function defaultDuration(i,thumbnail=false){
 if(i===147)return 1000
 if(i===146)return 4000
 if(i===103||i===104)return 2000
 return thumbnail?2200:i>=96?2000:1600
}
const cardOpenDuration=800,cardCloseDuration=600
const sheet=$('.sheet')
const placeholder=document.createElement('div')
placeholder.className='art'
let activator,flight

// Transfer the phase, including the short dissolve at the loop boundary.
function passFrame(from,to,length,k=1){
 const {frameTime,frameDuration}=from
 const time=!frameDuration?0:frameTime>frameDuration?
  length+frameTime-frameDuration:frameTime/frameDuration*length
 preview(to,current,time,length,k)
 return time
}
function cancelFlight(){
 const {art,paper,content}=flight
 flight=null
 for(const motion of [art,paper,...content])motion.cancel()
}
function restoreCanvas(){
 if(!flight)return
 cancelFlight()
 placeholder.replaceWith(demo)
 demo.removeAttribute('style')
}
function landCard(){
 const thumb=activator.querySelector('canvas'),length=defaultDuration(current,true)
 const time=passFrame(demo,thumb,length)
 thumb.shift=time-(clock+800+current*137)%(length+(replay.has(current)?380:0))
 restoreCanvas()
 activator.classList.remove('origin-card')
 modal.close()
}
function flyCanvas(entering){
 const thumb=activator.querySelector('canvas')
 const start=thumb.getBoundingClientRect()
 const panel=modal.getBoundingClientRect()
 const end=flight?.end ?? demo.getBoundingClientRect()
 const dx=start.left-end.left,dy=start.top-end.top
 const small=`translate(${dx}px,${dy}px) scale(${start.width/end.width})`
 const full='translate(0px,0px) scale(1)'
 const crop=`inset(${end.top-panel.top}px ${panel.right-end.right}px ${panel.bottom-end.bottom}px ${end.left-panel.left}px round 12px)`
 const expanded='inset(0px round 24px)'
 const progress=flight?.art.effect.getComputedTiming().progress ?? 1
 const duration=entering?cardOpenDuration:Math.max(150,cardCloseDuration*progress)
 const pose=flight?getComputedStyle(demo).transform:full
 const {clipPath,opacity,transform}=getComputedStyle(sheet)
 const elements=Array.from(sheet.children)
 const alpha=elements.map(el=>getComputedStyle(el).opacity)
 if(flight){
  cancelFlight()
 }else{
  // Lift only the player out of the clipping and scrolling context.
  placeholder.style.width=end.width+'px'
  demo.replaceWith(placeholder)
  modal.append(demo)
  Object.assign(demo.style,{left:(end.left-panel.left)+'px',top:(end.top-panel.top)+'px',width:end.width+'px'})
 }
 if(!entering){
  modal.style.setProperty('--return-time',duration+'ms')
  modal.classList.add('returning')
 }
 const timing={duration,fill:'both',easing:entering?'cubic-bezier(.2,.8,.2,1)':'cubic-bezier(.35,0,.2,1)'}
 const art=demo.animate([{transform:entering?small:pose},{transform:entering?full:small}],
  {...timing,id:entering?'card-open':'card-close'})
 const offset=`translate(${dx+(start.width-end.width)/2}px,${dy+(start.height-end.height)/2}px)`
 const paper=sheet.animate(entering?[
  {clipPath:crop,opacity:0,transform:offset},{opacity:1,offset:.74},{clipPath:expanded,opacity:1,transform:'none'}
 ]:[
  {clipPath:clipPath==='none'?expanded:clipPath,opacity,transform},{clipPath:crop,opacity:0,transform:offset}
 ],{...timing,id:'card-sheet'})
 const content=elements.map((el,i)=>el.animate(entering?
  [{opacity:0},{opacity:1}]:[{opacity:alpha[i]},{opacity:0}],
  {id:'card-content',duration:duration*(entering ? .32 : .25),delay:entering?duration*.28:0,fill:'both',easing:'ease-out'}))
 flight={art,paper,content,entering,end}
 art.onfinish=()=>{
  if(flight?.art!==art)return
  if(entering)restoreCanvas()
  else landCard()
 }
}
function settleCard(){
 if(!flight)return
 if(flight.entering)restoreCanvas()
 else landCard()
}
window.addEventListener('resize',settleCard)
sheet.addEventListener('scroll',settleCard,true)
function openHash(source){
 const hash=location.hash.slice(1)
 const slug=hash.replace(/^glosario(?:\/|$)/,'')
 if(hash!==slug)history.replaceState(null,'',location.href.split('#')[0]+(slug?'#'+slug:''))
 const i=data.findIndex(x=>x.slug===slug)
 if(i<0){closeCard();return}
 stopRestartSpin()
 restoreCanvas()
 activator?.classList.remove('origin-card')
 modal.classList.remove('returning')
 activator=source || (history.state?.card===slug ? cards.get(i)?.firstChild : null)
 const origin=activator?.querySelector('canvas').getBoundingClientRect()
 const unfold=origin?.width && origin.bottom>0 && origin.top<innerHeight && !reducedUI.matches && !!modal.animate
 modal.classList.toggle('from-card',!!unfold)
 modal.classList.remove('closing')
 toggleSound(false)
 soundButton.hidden=!(i===189||i===190||i>=194)||!window.AudioContext
 current=i;const d=data[i]
 $('#term').textContent=d.en;$('#spanish').textContent=d.es;$('#desc').textContent=d.desc;$('#phrases').textContent='«'+d.cues.split(', ').slice(0,3).join('», «')+'».'
 setDisclosure($('#expressions'), false)
 $('#all-phrases').textContent='«'+d.cues.split(', ').slice(3).join('», «')+'».'
 duration.value=defaultDuration(i);speed.value=1;$('#rate').textContent='1×';amount.min=25;amount.max=180;amount.step=5;amount.value=100
 const draft=drafts.get(current)
 if(draft){duration.value=draft.duration;amount.value=draft.amount}
 $('#extra').hidden=!settings[i];$('#param').textContent=settings[i]||''
 // Focus the dialog on touch so the close icon is not preselected.
 modal.autofocus=matchMedia('(pointer:coarse)').matches
 elapsed=paused ? .4*duration.value : 0;running=!paused;controls();refresh();modal.showModal();modal.scrollTop=0;$('.detail').scrollTop=0
 sheet.scrollTop=0
 if(unfold){
  activator.classList.add('origin-card')
  elapsed=passFrame(activator.querySelector('canvas'),demo,+duration.value,amount.value/100)
  flyCanvas(true)
 }
}
window.onhashchange=()=>openHash()
modal.onclose=()=>{
 if(modal.open)return
 stopRestartSpin()
 setDisclosure($('#expressions'), false)
 restoreCanvas()
 activator?.classList.remove('origin-card')
 modal.classList.remove('returning','from-card')
 toggleSound(false)
 const slug=data[current].slug
 if(location.hash!=='#'+slug)return
 if(history.state?.card===slug)history.back()
 else history.replaceState(null,'',location.href.split('#')[0])
}
// Without top-layer retention a native close can remove the dialog mid-fade.
const holdClose = !CSS.supports('overlay:auto') && !!modal.getAnimations
function closeCard(){
 if(!modal.open || flight?.entering===false || modal.classList.contains('closing'))return
 if(modal.classList.contains('from-card')){
  toggleSound(false)
  const origin=activator.querySelector('canvas').getBoundingClientRect()
  const bounds=flight?.end ?? demo.getBoundingClientRect()
  const panel=modal.getBoundingClientRect()
  if(!reducedUI.matches && origin.width && origin.bottom>0 && origin.top<innerHeight &&
     bounds.top>=panel.top && bounds.bottom<=panel.bottom){
   flyCanvas(false)
   return
  }
  // If the player has scrolled out of view, dismiss without scrolling it back.
  restoreCanvas()
  activator.classList.remove('origin-card')
 }else if(!holdClose){modal.close();return}
 toggleSound(false)
 modal.classList.add('closing')
 const fades=modal.getAnimations().filter(a=>a.transitionProperty==='opacity')
 Promise.allSettled(fades.map(a=>a.finished)).then(()=>{
  if(!modal.classList.contains('closing'))return
  modal.close()
  modal.classList.remove('closing')
 })
}
modal.oncancel=ev=>{ev.preventDefault();closeCard()}
$('.close').onclick=closeCard
modal.onclick=ev=>{if(ev.target===modal)closeCard()}
restartButton.onclick=()=>{
 elapsed=0
 running=true
 controls()
 startSound()
 animateRestart()
}
$('#play').onclick=()=>{running=!running;if(running&&elapsed>=+duration.value)elapsed=0;controls();startSound()}
seek.oninput=()=>{running=false;elapsed=seek.value*duration.value/1000;controls();stopSound()}
speed.oninput=()=>{$('#rate').textContent=speed.value+'×';startSound()}
duration.oninput=amount.oninput=()=>{elapsed=seek.value*duration.value/1000;refresh();startSound()}
function resetCopy(el){
 clearTimeout(el.timer)
 el.dataset.caption ||= el.textContent
 if(el.textContent!==el.dataset.caption)el.textContent=el.dataset.caption
 el.request=null
}
async function copy(el,s){
 resetCopy(el)
 const request=el.request=Symbol()
 try{
  await navigator.clipboard.writeText(s)
  if(request!==el.request)return
  el.textContent='Copiado ✓'
  el.timer=setTimeout(()=>resetCopy(el),1500)
 }catch{if(request===el.request)window.prompt('Copia este texto',s)}
}
$('#copy').onclick=ev=>copy(ev.currentTarget,$('#prompt').value)
// Paint the first viewport before the browser captures a page transition.
function primeGallery(){
 for(const card of cards.values()){
  if(card.hidden)continue
  const canvas=card.querySelector('canvas')
  const bounds=canvas.getBoundingClientRect()
  if(bounds.top>innerHeight)break
  if(bounds.bottom>0){
   visible.add(canvas)
   const length=defaultDuration(canvas.i,true)
   preview(canvas,canvas.i,paused?length*.4:(800+canvas.i*137)%length,length)
  }
 }
}
function renderThumbnail(el){
 if(!el.clientWidth)return
 const length=defaultDuration(el.i,true)
 const time=paused&&clock===0&&el.shift==null?length*.4:(clock+800+el.i*137+(el.shift||0))%(length+(replay.has(el.i)?380:0))
 if(el.stamp!==clock||el.size!==el.clientWidth){
  preview(el,el.i,time,length)
  el.stamp=clock
  el.size=el.clientWidth
 }
}
function tick(now){
 requestAnimationFrame(tick)
 const dt=Math.min(64,now-last);last=now
 if(modal.open){
 const length=+duration.value
 if(running&&source)elapsed=((audio.currentTime-audioStart)*1000*speed.value)%length
 else if(running)elapsed=(elapsed+dt*speed.value)%(length+(replay.has(current)?380:0))
 seek.value=preview(demo,current,elapsed,length,amount.value/100)*1000
 }else{
 if(!paused)clock+=dt
 for(const el of visible)renderThumbnail(el)
 }
}
