const $=s=>document.querySelector(s),grid=$('#grid'),modal=$('#modal'),q=$('#q'),demo=$('#demo'),seek=$('#seek'),duration=$('#duration'),amount=$('#amount'),speed=$('#speed')
const icon=path=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+path+'"/></svg>'
const heart=icon('M12 21 3.5 12 A5.6 5.6 0 0 1 12 4.7 A5.6 5.6 0 0 1 20.5 12Z'),pause=icon('M8 5V19M16 5V19'),play=icon('M6 4L20 12 6 20Z')
const clearSearch=$('#clear-search')
clearSearch.innerHTML=$('.close').innerHTML=icon('M5 5L19 19M19 5L5 19')
$('#again').innerHTML=icon('M4 5V11H10M4 11A8 8 0 1 1 5 16')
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
 $('#filters').querySelectorAll('button').forEach((el,j)=>el.onclick=()=>{category=j;render()})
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
  saved.has(d.slug)?saved.delete(d.slug):saved.add(d.slug)
  try{localStorage.vaSaved=JSON.stringify([...saved])}catch{}
  render()
  if(moveFocus)(nearby[at+1]||nearby[at-1]||$('#reset')).focus()
 }
}
function render(){
 clearSearch.hidden=!q.value
 $('#filters').querySelectorAll('button').forEach((el,j)=>{
  el.classList.toggle('on',category===j)
  el.setAttribute('aria-pressed',category===j)
 })
 const fav=$('#favs');fav.innerHTML=heart+'<span>Favoritos'+(saved.size?' ('+saved.size+')':'')+'</span>';fav.className=only?'on':'';fav.setAttribute('aria-pressed',only)
 const words=norm(q.value).split(/ +/).filter(w=>w&&!['que','se','un','una','de','la','el','los','como','quiero','las','en','y','al','con'].includes(w))
 const hits=data.map((d,i)=>words.every(w=>index[i].includes(w)))
 let count=0
 for(const [i,el] of cards){
   const on=saved.has(data[i].slug)
   el.hidden=!hits[i]||(category&&group(i)!==category)||only&&!on
   el.lastChild.classList.toggle('saved',on)
   el.lastChild.setAttribute('aria-pressed',on)
   if(!el.hidden)count++
  }
 if($('#count').textContent!==String(count))$('#count').textContent=count
 $('#count').setAttribute('aria-label',count===1?'1 término':count+' términos')
 $('#empty').hidden=!!count
 $('#empty p').textContent=only&&!saved.size?'Aún no tienes favoritos. Pulsa el corazón de una ficha para guardarla aquí.':
  only?'Ningún favorito coincide con estos filtros.':category?'No hay coincidencias en «'+groups[category]+'».':'No hay coincidencias. Prueba con menos palabras.'
 $('#reset').textContent=only&&saved.size?'Ver todos mis favoritos':category&&q.value.trim()?'Buscar en todas las categorías':'Ver los 200 términos'
}
function controls(){
 let title=paused?'Reproducir':'Pausar'
 $('#pause').innerHTML=(paused?play:pause)+'<span>'+title+'</span>';$('#pause').setAttribute('aria-label',title)
 $('#play').innerHTML=running?pause:play;$('#play').setAttribute('aria-label',running?'Pausar':'Reproducir')
}
reducedUI.addEventListener('change',event=>{
 if(!event.matches)return
 opening?.cancel()
 returning?.finish()
 paused=true
 running=false
 toggleSound(false)
 controls()
})
$('#pause').onclick=()=>{paused=!paused;controls()}
$('#favs').onclick=()=>{only=!only;render()}
$('#reset').onclick=()=>{
 const keepQuery=category&&!only&&q.value.trim()
 only=only&&saved.size>0
 category=0
 if(!keepQuery)q.value=''
 render()
 q.focus()
}
q.oninput=render
clearSearch.onclick=()=>{
 q.value=''
 render()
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
 const note=draft?.active?'Los ajustes no modifican tu texto.':'El prompt se actualiza con los ajustes.'
 if($('#draft-note').textContent!==note)$('#draft-note').textContent=note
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
let opening,returning,activator
const cardOpenDuration=800,cardCloseDuration=600
function cardPose(origin){
 const end=modal.getBoundingClientRect()
 const dx=origin.left+origin.width/2-end.left-end.width/2
 const dy=origin.top+origin.height/2-end.top-end.height/2
 // Fit inside the source without distorting the canvas or typography.
 const scale=Math.min(origin.width/end.width,origin.height/end.height,.85)
 return `translate(${dx}px,${dy}px) scale(${scale})`
}
function unfoldCard(origin){
 opening=modal.animate([
  {transform:cardPose(origin)},
  {transform:'translate(0px,0px) scale(1)'}
 ],{id:'card-open',duration:cardOpenDuration,easing:'cubic-bezier(.2,.8,.2,1)'})
}
function openHash(source){
 const hash=location.hash.slice(1)
 const slug=hash.replace(/^glosario(?:\/|$)/,'')
 if(hash!==slug)history.replaceState(null,'',location.href.split('#')[0]+(slug?'#'+slug:''))
 const i=data.findIndex(x=>x.slug===slug)
 if(i<0){closeCard();return}
 opening?.cancel()
 opening=null
 returning?.cancel()
 returning=null
 modal.classList.remove('returning')
 activator=source || (history.state?.card===slug ? cards.get(i)?.firstChild : null)
 const origin=activator?.getBoundingClientRect()
 const unfold=origin?.width && !reducedUI.matches && !!modal.animate
 modal.classList.toggle('from-card',!!unfold)
 modal.classList.remove('closing')
 toggleSound(false)
 soundButton.hidden=!(i===189||i===190||i>=194)||!window.AudioContext
 current=i;const d=data[i]
 resetCopy($('#link'))
 $('#term').textContent=d.en;$('#spanish').textContent=d.es;$('#desc').textContent=d.desc;$('#phrases').textContent='«'+d.cues.split(', ').slice(0,3).join('», «')+'».'
 $('#expressions').open=false
 $('#all-phrases').textContent='«'+d.cues.split(', ').slice(3).join('», «')+'».'
 $('#expressions').ontoggle=()=>{$('#more').textContent=$('#expressions').open?'Ver menos expresiones':'Ver 7 expresiones más'}
 duration.value=defaultDuration(i);speed.value=1;$('#rate').textContent='1×';amount.min=25;amount.max=180;amount.step=5;amount.value=100
 const draft=drafts.get(current)
 if(draft){duration.value=draft.duration;amount.value=draft.amount}
 $('#extra').hidden=!settings[i];$('#param').textContent=settings[i]||''
 elapsed=paused ? .4*duration.value : 0;running=!paused;controls();refresh();modal.showModal();modal.scrollTop=0;$('.detail').scrollTop=0
 if(unfold)unfoldCard(origin)
}
window.onhashchange=()=>openHash()
modal.onclose=()=>{
 toggleSound(false)
 const slug=data[current].slug
 if(location.hash!=='#'+slug||modal.open)return
 if(history.state?.card===slug)history.back()
 else history.replaceState(null,'',location.href.split('#')[0])
}
// Without top-layer retention a native close can remove the dialog mid-fade.
const holdClose = !CSS.supports('overlay:auto') && !!modal.getAnimations
function closeCard(){
 if(!modal.open || returning || modal.classList.contains('closing'))return
 const origin=activator?.getBoundingClientRect()
 if(origin?.width && !reducedUI.matches && modal.animate){
  // Capture the live pose before removing the opening transform. Re-measure
  // both ends because the dialog and grid can change size while reading.
  const {transform}=getComputedStyle(modal)
  const progress=opening?.effect.getComputedTiming().progress ?? 1
  opening?.cancel()
  opening=null
  toggleSound(false)
  const duration=Math.max(150,cardCloseDuration*progress)
  modal.style.setProperty('--return-time',duration+'ms')
  modal.classList.add('returning')
  const target=cardPose(origin)
  const motion=returning=modal.animate([
   {transform,easing:'cubic-bezier(.35,0,.2,1)'},
   {transform:target}
  ],{id:'card-close',duration,fill:'forwards'})
  motion.onfinish=()=>{
   if(returning!==motion)return
   modal.close()
   motion.cancel()
   returning=null
   modal.classList.remove('returning')
  }
  return
 }
 if(!holdClose){modal.close();return}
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
$('#again').onclick=()=>{elapsed=0;running=true;controls();startSound()}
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
$('#link').onclick=ev=>copy(ev.currentTarget,'https://omixam.github.io/animacedario/#'+data[current].slug)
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
 for(const el of visible){
 const length=defaultDuration(el.i,true)
 const time=paused&&clock===0?length*.4:(clock+800+el.i*137)%(length+(replay.has(el.i)?380:0))
 if(!el.clientWidth)continue
 if(el.stamp!==clock||el.size!==el.clientWidth){preview(el,el.i,time,length);el.stamp=clock;el.size=el.clientWidth}
 }
 }
}
