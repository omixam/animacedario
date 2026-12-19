const $=s=>document.querySelector(s),grid=$('#grid'),modal=$('#modal'),q=$('#q'),demo=$('#demo'),seek=$('#seek'),duration=$('#duration'),amount=$('#amount'),speed=$('#speed')
const icon=path=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+path+'"/></svg>'
const heart=icon('M12 21 3.5 12 A5.6 5.6 0 0 1 12 4.7 A5.6 5.6 0 0 1 20.5 12Z'),pause=icon('M8 5V19M16 5V19'),play=icon('M6 4L20 12 6 20Z')
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.vaSaved||'[]'))}catch{}
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,only=false,category=0,current=0,running=false,elapsed=0,last=0,clock=0
const order=[...new Set([...featured,...data.keys()])]
const groups=['Todos','Tiempo y física','Interfaz','Tipografía','Grafismo','Cámara y montaje']
const group=i=>i<33?1:i<64?2:i>=86?5:i<=76&&![67,68,69].includes(i)?3:4
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ')
const catalog=[...data,...extended]
const index=catalog.map(d=>norm([d.en,d.es,d.cues,d.desc,d.field].join(' ')))
const visible=new Set(),observer=new IntersectionObserver(es=>es.forEach(x=>x.isIntersecting&&x.target.isConnected?visible.add(x.target):visible.delete(x.target)))
const entries=$('#entries'),discipline=$('#discipline'),browse=$('#browse')
let glossary=false
for(const field of new Set(catalog.map(d=>d.field))) discipline.add(new Option(field,field))
discipline.onchange=render
const rows=new Map()
function buildGlossary(){
 if(rows.size)return
 for(const d of [...catalog].sort((a,b)=>a.en.localeCompare(b.en,'es'))){
  const row=document.createElement('details')
  row.innerHTML='<summary><strong>'+d.en+'</strong> <span>· '+d.es+'</span> '+(d.prompt?'<small>Con animación</small>':'')+'</summary>'+
    '<p>'+d.desc+'</p><p class="cues">«'+d.cues.split(', ').join('», «')+'»</p>'+
    '<p>'+(d.prompt?'<a href="#'+d.slug+'">Ver animación</a> · ':'')+'<a href="#glosario/'+d.slug+'">Enlace al término</a></p>'
  entries.append(row)
  rows.set(d.slug,row)
 }
}
const cards=new Map()
 $('#filters').innerHTML=groups.map((n,j)=>'<button class="chip '+(category===j?'on':'')+'" aria-pressed="'+(category===j)+'">'+n+'</button>').join('')
 $('#filters').querySelectorAll('button').forEach((el,j)=>el.onclick=()=>{category=j;render()})
for(const i of order){
 const d=data[i],el=document.createElement('article'),on=saved.has(d.slug)
 el.innerHTML='<button class="card"><canvas class="art" aria-hidden="true"></canvas><strong>'+d.en+'</strong><small>'+d.es[0].toUpperCase()+d.es.slice(1)+'</small></button><button aria-pressed="'+on+'" aria-label="Favorito · '+d.en+'" class="save '+(on?'saved':'')+'">'+heart+'</button>'
 grid.append(el);const canvas=el.querySelector('canvas');canvas.i=i;observer.observe(canvas)
 el.firstChild.onclick=()=>{location.hash=d.slug}
 cards.set(i,el)
 el.lastChild.onclick=()=>{saved.has(d.slug)?saved.delete(d.slug):saved.add(d.slug);try{localStorage.vaSaved=JSON.stringify([...saved])}catch{}render()}
}
function render(){
 $('#filters').querySelectorAll('button').forEach((el,j)=>{
  el.classList.toggle('on',category===j)
  el.setAttribute('aria-pressed',category===j)
 })
 const fav=$('#favs');fav.innerHTML=heart+'<span>Favoritos'+(saved.size?' ('+saved.size+')':'')+'</span>';fav.className=only?'on':'';fav.setAttribute('aria-pressed',only)
 const words=norm(q.value).split(/ +/).filter(w=>w&&!['que','se','un','una','de','la','el','los','como','quiero','las','en','y','al','con'].includes(w))
 const hits=catalog.map((d,i)=>words.every(w=>index[i].includes(w)))
 let count=0
 if(glossary){
  buildGlossary()
  catalog.forEach((d,i)=>{
   const show=hits[i]&&(!discipline.value||discipline.value===d.field)
   rows.get(d.slug).hidden=!show
   if(show)count++
  })
 }else{
  browse.textContent='Glosario · '+hits.filter(Boolean).length
  for(const [i,el] of cards){
   const on=saved.has(data[i].slug)
   el.hidden=!hits[i]||(category&&group(i)!==category)||only&&!on
   el.lastChild.classList.toggle('saved',on)
   el.lastChild.setAttribute('aria-pressed',on)
   if(!el.hidden)count++
  }
 }
 $('#count').textContent=count
 $('#empty').hidden=!!count
 $('#empty p').textContent=!glossary&&only&&!saved.size?'Pulsa el corazón de una ficha para guardarla.':!glossary&&hits.slice(data.length).some(Boolean)&&!hits.slice(0,data.length).some(Boolean)?'Hay coincidencias en el glosario sin demostración animada.':'Sin coincidencias. Prueba con menos palabras.'
}
function showGlossary(active,slug){
 glossary=active
 grid.hidden=$('#filters').hidden=$('#pause').hidden=$('#favs').hidden=active
 entries.hidden=discipline.hidden=!active
 $('h1').textContent=active?'Glosario':'Diccionario visual'
 browse.href=active?'#':'#glosario'
 browse.textContent='← Diccionario visual'
 $('#reset').textContent=active?'Ver los 200 términos':'Ver los 96 términos'
 if(active){buildGlossary();discipline.value=''}
 const target=active&&rows.get(slug)
 if(target)q.value=''
 render()
 if(target){
  target.open=true
  target.querySelector('summary').focus({preventScroll:true})
  target.scrollIntoView({block:'center'})
 }else window.scrollTo(0,0)
}
function controls(){
 let title=paused?'Reproducir':'Pausar'
 $('#pause').innerHTML=(paused?play:pause)+'<span>'+title+'</span>';$('#pause').setAttribute('aria-label',title)
 $('#play').innerHTML=running?pause:play;$('#play').setAttribute('aria-label',running?'Pausar':'Reproducir')
}
$('#pause').onclick=()=>{paused=!paused;controls()}
$('#favs').onclick=()=>{only=!only;render()}
$('#reset').onclick=()=>{only=false;category=0;discipline.value='';q.value='';render()}
q.oninput=render
const settings={0:'Desfase entre inicios',16:'Sobrepaso',19:'Rigidez relativa',20:'Amortiguación relativa',21:'Masa relativa',11:'Exponente de la curva'}
function refresh(){
 $('#ms').textContent=duration.value+' ms'
 let d=data[current],k=+amount.value/100
 let val=({0:Math.round(.095*k*duration.value)+' ms',16:Math.round(29*k)+' %',11:(1.5+k).toFixed(2)})[current]||amount.value+' %'
 $('#value').textContent=val
 const note=[61,62,63].includes(current)?'':' '+([45,46,51,52,53,54,55,56,57,58,59].includes(current)?'Duración de la demostración':'Duración total')+': '+duration.value+' ms.'
 $('#prompt').value=d.prompt+note+(settings[current]?' '+settings[current]+': '+val+'.':'')+'\nReferencia: '+d.en+' ('+d.es+').'
 $('#copy').textContent='Copiar prompt'
}
function openHash(){
 const i=data.findIndex(x=>x.slug===location.hash.slice(1))
 if(i<0){
  modal.close()
  const [section,slug]=location.hash.slice(1).split('/')
  showGlossary(section==='glosario',slug)
  return
 }
 current=i;const d=data[i]
 $('#term').textContent=d.en;$('#spanish').textContent=d.es;$('#desc').textContent=d.desc;$('#phrases').textContent='«'+d.cues.split(', ').slice(0,3).join('», «')+'».'
 $('#more').href='#glosario/'+d.slug
 duration.value=1600;speed.value=1;$('#rate').textContent='1×';amount.min=25;amount.max=180;amount.step=5;amount.value=100
 $('#extra').hidden=!settings[i];$('#param').textContent=settings[i]||''
 elapsed=paused?640:0;running=!paused;controls();refresh();modal.showModal();modal.scrollTop=0
}
window.onhashchange=openHash
modal.onclose=()=>{if(location.hash==='#'+data[current].slug)history.replaceState(null,'',location.href.split('#')[0]+(glossary?'#glosario/'+data[current].slug:''))}
$('.close').onclick=()=>modal.close()
modal.onclick=ev=>{if(ev.target===modal)modal.close()}
$('#again').onclick=()=>{elapsed=0;running=true;controls()}
$('#play').onclick=()=>{running=!running;if(running&&elapsed>=+duration.value)elapsed=0;controls()}
seek.oninput=()=>{running=false;elapsed=seek.value*duration.value/1000;controls()}
speed.oninput=()=>$('#rate').textContent=speed.value+'×'
duration.oninput=amount.oninput=()=>{elapsed=seek.value*duration.value/1000;refresh()}
async function copy(el,s){
 const old=el.dataset.caption||el.textContent;el.dataset.caption=old
 try{await navigator.clipboard.writeText(s);el.textContent='Copiado ✓';setTimeout(()=>el.textContent=old,1500)}
 catch{window.prompt('Copia este texto',s)}
}
$('#copy').onclick=ev=>copy(ev.currentTarget,$('#prompt').value)
$('#link').onclick=ev=>copy(ev.currentTarget,location.href)
function tick(now){
 requestAnimationFrame(tick)
 const dt=Math.min(64,now-last);last=now
 if(modal.open){
 const length=+duration.value
 if(running)elapsed=(elapsed+dt*speed.value)%(length+(replay.has(current)?380:0))
 seek.value=preview(demo,current,elapsed,length,amount.value/100)*1000
 }else{
 if(glossary)return
 if(!paused)clock+=dt
 for(const el of visible){
 const time=(clock+800+el.i*137)%(replay.has(el.i)?2580:2200)
 if(!el.clientWidth)continue
 if(el.stamp!==clock||el.size!==el.clientWidth){preview(el,el.i,time,2200);el.stamp=clock;el.size=el.clientWidth}
 }
 }
}
controls();render();openHash();requestAnimationFrame(tick)
