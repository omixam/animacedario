// Run from the repository root with Chrome and playwright-core.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const http=require('node:http')
const fs=require('node:fs')

async function checkIndicator(page, groupSelector, itemSelector, reduce, indices) {
 const items=page.locator(groupSelector).locator(itemSelector)
 const group=page.locator(groupSelector)
 const pill=group.locator('.mode-indicator')
 for(const index of indices){
  const moves=await items.nth(index).evaluate(element=>{
   const indicator=element.parentElement.querySelector('.mode-indicator')
   element.click()
   const frames=indicator.getAnimations()[0]?.effect.getKeyframes()
   return !!frames && frames[0].clipPath!==frames[1].clipPath
  })
  assert.equal(moves,!reduce)
  await page.waitForFunction(selector=>!document.querySelector(selector+' .mode-indicator').getAnimations().length,groupSelector)
  assert(await items.nth(index).evaluate((element,index)=>{
   const indicator=element.parentElement.querySelector('.mode-indicator')
   const actual=indicator.children[index].getBoundingClientRect()
   const expected=element.getBoundingClientRect()
   return indicator.getAttribute('aria-hidden')==='true' &&
    ['left','top','width','height'].every(key=>Math.abs(actual[key]-expected[key])<.2) &&
    getComputedStyle(indicator).clipPath===indicator.style.clipPath
  },index))
 }
 assert.equal(await pill.count(),1)
}
async function checkPlayback(control, reduce) {
 const label=await control.getAttribute('aria-label')
 const motion=await control.evaluate(button=>{
  const icon=button.querySelector('svg')
  const paths=[...icon.querySelectorAll('path')]
  const bounds=button.getBoundingClientRect()
  button.click()
  const after=button.getBoundingClientRect()
  const animation=paths[1].getAnimations().find(item=>item.transitionProperty==='d')
  return {
   same:icon===button.querySelector('svg') && paths.every((path,index)=>path===button.querySelectorAll('path')[index]),
   stable:bounds.width===after.width && bounds.height===after.height,
   duration:animation?.effect.getTiming().duration
  }
 })
 assert(motion.same && motion.stable)
 assert.equal(motion.duration,reduce?undefined:260)
 assert.notEqual(await control.getAttribute('aria-label'),label)
 await control.press('Enter')
 assert.equal(await control.getAttribute('aria-label'),label)
}
async function checkCopyFeedback(page, selector, idle, reduce) {
 const button=page.locator(selector)
 const initial=await button.evaluate(el=>[el.offsetWidth,el.offsetHeight])
 assert.equal(await button.innerText(),idle)
 await button.press('Enter')
 await page.waitForFunction(selector=>document.querySelector(selector).dataset.copied==='true',selector)
 assert.equal(await button.innerText(),'Copiado')
 assert.deepEqual(await button.evaluate(el=>[el.offsetWidth,el.offsetHeight]),initial)
 const feedback=await button.evaluate(el=>{
  const label=el.querySelector('.copy-label:not(.copy-label-exit)')
  return {
   text:label.getAnimations().length>0,
   check:label.querySelector('path').getAnimations().length>0,
   exit:el.querySelector('.copy-label-exit')?.dataset.caption
  }
 })
 assert.equal(feedback.text,!reduce)
 assert.equal(feedback.check,!reduce)
 assert.equal(feedback.exit,reduce?undefined:idle)
}
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 const server=http.createServer((req,res)=>{
  if(req.url==='/animacedario.zip'){
   res.setHeader('content-type','application/zip')
   res.end(fs.readFileSync('docs/animacedario.zip'))
   return
  }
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
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})
    window.effects=[]
    addEventListener('pagereveal',event=>{
     event.viewTransition?.ready.then(()=>{
      window.effects=document.getAnimations().map(anim=>anim.effect.pseudoElement)
     })
    })
   })
   await page.goto(url)
   await page.evaluate(()=>document.fonts.ready)
   await checkIndicator(page,'#filters','.chip',reduce,[8,2,0])
   await page.waitForFunction(()=>galleryMoves.size===0 && galleryExits.size===0)
   assert.equal(await page.locator('#grid article:not([hidden])').count(),200)
   const reflow=await page.locator('#filters button').nth(3).evaluate(button=>{
    const cards=[...document.querySelectorAll('#grid article')]
    const before=new Map(cards.map(card=>[card,card.getBoundingClientRect()]))
    const canvases=new Map(cards.map(card=>[card,card.querySelector('canvas')]))
    button.click()
    const retained=[...galleryMoves].filter(([card,animation])=>Number(animation.effect.getKeyframes()[0].opacity)===1)
    const deltas=retained.map(([card,animation])=>{
     animation.pause();animation.currentTime=0
     const old=before.get(card),current=card.getBoundingClientRect()
     animation.play()
     return Math.abs(old.left-current.left)+Math.abs(old.top-current.top)
    })
    return {
     moves:galleryMoves.size, exits:galleryExits.size, deltas,
     inert:document.querySelector('.gallery-exits').inert,
     preserved:cards.every(card=>card.querySelector('canvas')===canvases.get(card))
    }
   })
   assert(reflow.inert && reflow.preserved)
   if(reduce){
    assert.equal(reflow.moves+reflow.exits,0)
   }else{
    assert(reflow.moves>0 && reflow.exits>0)
    if(width===1280)assert(reflow.deltas.length>0)
    assert(reflow.deltas.every(value=>value<2))
   }
   await page.locator('#filters button').first().evaluate(button=>button.click())
   await page.waitForFunction(()=>galleryMoves.size===0 && galleryExits.size===0)
   assert.equal(await page.locator('#grid article:not([hidden])').count(),200)
   assert.equal(await page.locator('.gallery-exit').count(),0)
   await checkPlayback(page.locator('#pause'),reduce)
   const q=page.locator('#q')
   const searchMotion=await q.evaluate(input=>{
    input.value='texto';input.dispatchEvent(new Event('input',{bubbles:true}))
    const active=[...galleryMoves.values()]
    const exits=galleryExits.size
    input.value='texto ';input.dispatchEvent(new Event('input',{bubbles:true}))
    return {moves:active.length,exits,same:active.every(animation=>[...galleryMoves.values()].includes(animation))}
   })
   assert(searchMotion.same)
   if(reduce)assert.equal(searchMotion.moves+searchMotion.exits,0)
   else assert(searchMotion.moves>0 && searchMotion.exits>0)
   await q.fill('zzzzzzzz')
   assert.equal(await page.locator('#grid article:not([hidden])').count(),0)
   assert(await page.locator('#empty').isVisible())
   await page.locator('#clear-search').click()
   await page.waitForFunction(()=>galleryMoves.size===0 && galleryExits.size===0)
   assert.equal(await q.inputValue(),'')
   assert.equal(await page.locator('#grid article:not([hidden])').count(),200)
   const cardHeart=page.locator('#grid .save').first()
   await cardHeart.scrollIntoViewIfNeeded()
   const heartMotion=await cardHeart.evaluate(button=>{
    const icon=button.querySelector('svg')
    button.click()
    const addition=heartPulses.get(icon)
    const add=addition?.effect.getKeyframes().map(frame=>Number(frame.scale))
    if(addition){addition.pause();addition.currentTime=85}
    const currentScale=getComputedStyle(icon).scale
    button.click()
    const removal=heartPulses.get(icon)
    const remove=removal?.effect.getKeyframes().map(frame=>Number(frame.scale))
    return {add,remove,continuous:!removal || removal.effect.getKeyframes()[0].scale===currentScale,
     same:icon===button.querySelector('svg'),pressed:button.getAttribute('aria-pressed')}
   })
   assert(heartMotion.continuous && heartMotion.same)
   assert.equal(heartMotion.pressed,'false')
   if(reduce){
    assert.equal(heartMotion.add,undefined)
    assert.equal(heartMotion.remove,undefined)
   }else{
    assert(heartMotion.add.includes(1.12) && heartMotion.add.includes(.88))
    assert(!heartMotion.remove.includes(1.12) && heartMotion.remove.includes(.88))
   }
   await page.waitForFunction(()=>heartPulses.size===0)
   await page.evaluate(()=>{
    const hearts=document.querySelectorAll('#grid .save')
    hearts[0].click();hearts[4].click()
   })
   const favorites=page.locator('#favs')
   await favorites.scrollIntoViewIfNeeded()
   const favMotion=await favorites.evaluate(button=>{
    const icon=button.querySelector('svg')
    button.click()
    return {same:icon===button.querySelector('svg'),
     pulse:icon.getAnimations().some(animation=>animation.effect.getKeyframes().some(frame=>frame.scale)),
     moves:galleryMoves.size+galleryExits.size}
   })
   assert(favMotion.same)
   assert.equal(favMotion.pulse,!reduce)
   assert.equal(favMotion.moves>0,!reduce)
   assert.equal(await favorites.getAttribute('aria-pressed'),'true')
   assert.equal(await page.locator('#grid article:not([hidden])').count(),2)
   await page.waitForFunction(()=>galleryMoves.size===0 && galleryExits.size===0)
   await cardHeart.scrollIntoViewIfNeeded()
   const departure=await cardHeart.evaluate(button=>{
    button.click()
    const clone=galleryExits.get(button.parentElement)?.clone
    return !!clone && heartPulses.has(clone.querySelector('.save svg'))
   })
   assert.equal(departure,!reduce)
   assert.equal(await page.locator('#grid article:not([hidden])').count(),1)
   await favorites.press('Enter')
   await page.waitForFunction(()=>galleryMoves.size===0 && galleryExits.size===0)
   assert.equal(await page.locator('#grid article:not([hidden])').count(),200)
   await page.evaluate(()=>{
    document.querySelectorAll('#grid .save.saved').forEach(button=>button.click())
   })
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
   const download=page.getByRole('link',{name:'Descargar skill',exact:true})
   await download.evaluate(el=>el.addEventListener('click',()=>{
    window.arrowMoves=el.querySelector('path').getAnimations().length>0
   },{once:true}))
   const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')])
   assert.equal(file.suggestedFilename(),'animacedario.zip')
   assert.equal(await file.failure(),null)
   assert.equal(await page.evaluate(()=>window.arrowMoves),!reduce)
   await checkIndicator(page,'.agent-options','label',reduce,[2,1,0])
   assert((await page.locator('#command').innerText()).includes('--agent codex'))
   await checkCopyFeedback(page,'#copy-command','Copiar',reduce)
   assert.equal(await page.evaluate(()=>window.copied),await page.locator('#command').textContent())
   await page.locator('.agent-options label').nth(1).evaluate(label=>label.click())
   assert.equal(await page.locator('#copy-command').innerText(),'Copiar')
   await page.locator('.agent-options label').first().evaluate(label=>label.click())
   const modes=page.locator('.modes button')
   const names=['Crear','Aprender','Refinar','Revisar']
   assert.deepEqual(await modes.allTextContents(),names)
   assert.equal(await modes.first().getAttribute('aria-pressed'),'true')
   assert.deepEqual((await page.locator('.try summary').allTextContents()).slice(0,4).map(s=>s.split(' · ')[0]),names)
   const pos=()=>modes.first().evaluate(el=>[el.offsetLeft,el.offsetTop,el.getBoundingClientRect().top+scrollY])
   const start=await pos()
   for(const i of [1,3,2,0]){
    // Inspect the start of the actual slide before advancing the next tab.
    const transition=await modes.nth(i).evaluate(button=>{
     const buttons=[...document.querySelectorAll('.modes button')]
     const direction=Math.sign(buttons.indexOf(button)-buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'))
     button.click()
     const content=document.querySelector('.example-content:not(.example-exit)')
     const animation=content.getAnimations()[0]
     const clones=document.querySelectorAll('.example-exit')
     const pill=document.querySelector('.modes .mode-indicator')
     const keyframes=pill.getAnimations()[0]?.effect.getKeyframes()
     return {
      pillMoves:!!keyframes && keyframes[0].clipPath!==keyframes[1].clipPath,
      direction, start:animation?.effect.getKeyframes()[0].transform,
      outgoing:clones.length, hidden:[...clones].every(el=>el.inert && el.getAttribute('aria-hidden')==='true')
     }
    })
    assert.equal(await page.locator('#example-link').getAttribute('href'),i===3?'../#jank':'../#overshoot')
    assert.equal(transition.pillMoves,!reduce)
    if(reduce){
     assert.equal(transition.outgoing,0)
     assert.equal(transition.start,undefined)
    }else{
     assert(transition.outgoing>0 && transition.hidden)
     assert.equal(Math.sign(parseFloat(transition.start.slice(11))),transition.direction)
    }
    assert.deepEqual(await pos(),start)
    await page.waitForFunction(()=>!document.querySelector('.example-exit') && !document.querySelector('.example-content').getAnimations().length && !document.querySelector('.modes .mode-indicator').getAnimations().length)
    assert(await modes.nth(i).evaluate(button=>{
     const indicator=button.parentElement.querySelector('.mode-indicator')
     const label=indicator.children[[...button.parentElement.querySelectorAll('button')].indexOf(button)]
     const actual=label.getBoundingClientRect()
     const expected=button.getBoundingClientRect()
     return ['left','top','width','height'].every(key=>Math.abs(actual[key]-expected[key])<.2) &&
      getComputedStyle(indicator).clipPath===indicator.style.clipPath
    }))
   }
   await modes.nth(1).evaluate(button=>{
    const buttons=document.querySelectorAll('.modes button')
    button.click();buttons[3].click();buttons[0].click()
   })
   await page.waitForFunction(()=>!document.querySelector('.example-exit') && !document.querySelector('.example-content').getAnimations().length)
   assert.equal(await page.locator('#example-link').getAttribute('href'),'../#overshoot')
   await checkPlayback(page.locator('#toggle'),reduce)
   const disclosure=page.locator('.try details').last()
   const summary=disclosure.locator('summary')
   const closedHeight=await disclosure.evaluate(el=>el.getBoundingClientRect().height)
   await summary.press('Enter')
   assert.equal(await disclosure.getAttribute('open'),'')
   if(!reduce){
    const continuity=await summary.evaluate(el=>{
     const panel=el.parentElement
     const body=panel.querySelector('.disclosure-body')
     const animation=body.getAnimations()[0]
     animation.pause()
     animation.currentTime=animation.effect.getTiming().duration/2
     const before=body.getBoundingClientRect().height
     el.click()
     const after=body.getBoundingClientRect().height
     return {before,after,full:body.querySelector('.disclosure-text').getBoundingClientRect().height}
    })
    assert(continuity.before>0 && continuity.before<continuity.full)
    assert(Math.abs(continuity.before-continuity.after)<1)
    await page.waitForFunction(()=>!document.querySelector('.try details[data-moving]'))
    assert.equal(await disclosure.getAttribute('open'),null)
    await summary.press('Enter')
    await page.waitForFunction(()=>!document.querySelector('.try details[data-moving]'))
   }else{
    assert.equal(await disclosure.locator('.disclosure-body').evaluate(el=>el.getAnimations().length),0)
   }
   assert(await disclosure.evaluate(el=>el.getBoundingClientRect().height)>closedHeight)
   await summary.press('Space')
   await page.waitForFunction(()=>!document.querySelector('.try details[data-moving]'))
   assert.equal(await disclosure.getAttribute('open'),null)
   assert(Math.abs(await disclosure.evaluate(el=>el.getBoundingClientRect().height)-closedHeight)<1)
   await page.goBack()
   const card=page.locator('.card').first()
   await card.click()
   await page.waitForSelector('dialog[open]')
   const state=await page.locator('dialog').evaluate(el=>{
    const style=getComputedStyle(el)
    return [style.getPropertyValue('--lift').trim(),style.getPropertyValue('--rest-scale').trim()]
   })
   if(reduce)assert.deepEqual(state,['0px','1'])
   await checkPlayback(page.locator('#play'),reduce)
   await checkCopyFeedback(page,'#copy','Copiar prompt',reduce)
   assert.equal(await page.evaluate(()=>window.copied),await page.locator('#prompt').inputValue())
   await page.locator('#prompt').fill('Prueba de copia')
   assert.equal(await page.locator('#copy').innerText(),'Copiar prompt')
   await page.locator('#seek').fill('500')
   assert.equal(await page.locator('#play').getAttribute('aria-label'),'Reproducir')
   const restart=page.locator('#again')
   const rotation=await restart.evaluate(button=>{
    const icon=button.querySelector('svg')
    button.click()
    const animation=icon.getAnimations()[0]
    return {elapsed,running,frames:animation?.effect.getKeyframes().map(frame=>frame.transform),
     duration:animation?.effect.getTiming().duration,same:button.querySelector('svg')===icon}
   })
   assert(rotation.same && rotation.running)
   assert.equal(rotation.elapsed,0)
   if(reduce)assert.equal(rotation.duration,undefined)
   else{
    assert.equal(rotation.duration,400)
    assert.deepEqual(rotation.frames,['rotate(0deg)','rotate(-360deg)'])
    const continuous=await restart.evaluate(button=>{
     const icon=button.querySelector('svg')
     const animation=icon.getAnimations()[0]
     animation.pause();animation.currentTime=165
     const before=new DOMMatrixReadOnly(getComputedStyle(icon).transform)
     button.click()
     const next=icon.getAnimations()[0]
     next.pause();next.currentTime=0
     const after=new DOMMatrixReadOnly(getComputedStyle(icon).transform)
     next.play()
     return Math.abs(before.a-after.a)+Math.abs(before.b-after.b)<.001
    })
    assert(continuous)
   }
   assert.equal(await page.locator('#play').getAttribute('aria-label'),'Pausar')
   const more=page.locator('#more')
   const expressions=page.locator('#expressions')
   assert.equal(await more.innerText(),'Ver 7 expresiones más')
   await more.press('Enter')
   assert.equal(await more.innerText(),'Ver menos expresiones')
   if(!reduce){
    const continuity=await more.evaluate(summary=>{
     const body=summary.parentElement.querySelector('.disclosure-body')
     const animation=body.getAnimations()[0]
     animation.pause()
     const duration=animation.effect.getTiming().duration
     animation.currentTime=duration/2
     const before=body.getBoundingClientRect().height
     summary.click()
     const after=body.getBoundingClientRect().height
     return {duration,before,after}
    })
    assert.equal(continuity.duration,400)
    assert(continuity.before>0 && Math.abs(continuity.before-continuity.after)<1)
    await page.waitForFunction(()=>!document.querySelector('#expressions[data-moving]'))
    assert.equal(await expressions.getAttribute('open'),null)
    assert.equal(await more.innerText(),'Ver 7 expresiones más')
    await more.press('Enter')
   }else{
    assert.equal(await expressions.locator('.disclosure-body').evaluate(el=>el.getAnimations().length),0)
   }
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>!location.hash && !document.querySelector('dialog').open)
   await card.press('Enter')
   await page.waitForSelector('dialog[open]')
   assert.equal(await expressions.getAttribute('open'),null)
   assert.equal(await more.innerText(),'Ver 7 expresiones más')
   assert.equal(await expressions.locator('.disclosure-body').evaluate(el=>el.getAnimations().length),0)
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('dialog')).display==='none')
   assert(await card.evaluate(el=>el===document.activeElement))
   // The longest count must fit without moving the navigation.
   await page.evaluate(()=>{
    const cards=document.querySelectorAll('.card')
    // Populate through the actual favorite controls.
    for(const card of cards)card.nextElementSibling.click()
   })
   for(const w of [320,375,761,931,940,981,1280]){
    await page.setViewportSize({width:w,height:820})
    const header=await page.evaluate(()=>{
     const fav=document.querySelector('#favs')
     const title=document.querySelector('h1')
     return {height:fav.offsetHeight,text:fav.textContent,title:title.innerText,
       hasCount:!!document.querySelector('#count'),scrollWidth:document.documentElement.scrollWidth,innerWidth}
    })
    assert(header.height<=44 && header.text.includes('200') &&
      header.title==='Diccionario visual' && !header.hasCount && header.scrollWidth<=header.innerWidth,
      'Cabecera con 200 favoritos a '+w+' px: '+JSON.stringify(header))
   }
   assert.deepEqual(errors,[])
   await page.close()
   console.log(width,reduce?'reducido':'normal','OK')
  }
 }finally{server.close();await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
