// Some engines support named transitions within a document only.
// Keep native links, history, scroll restoration and the browser's page cache.
const reducedUI = matchMedia('(prefers-reduced-motion: reduce)')
const uiStyle = getComputedStyle(document.documentElement)
const uiDuration = name => parseFloat(uiStyle.getPropertyValue(name))
const uiEase = uiStyle.getPropertyValue('--ease-out').trim()

function setupNavigation() {
 const marker = document.querySelector('.current-line')
 if (!marker || !marker.animate) return
 const previous = document.querySelector('.sections a:not([aria-current]):not(:last-child)')
 const main = document.querySelector('main')
 const reducedFrames = [{opacity:0},{opacity:1}]

 function enter(restored) {
  const from = document.referrer && new URL(document.referrer)
  const type = performance.getEntriesByType('navigation')[0]?.type
  if (!restored && type !== 'back_forward' &&
      (type === 'reload' || !from || from.origin !== location.origin ||
       from.pathname !== new URL(previous.href).pathname)) return
  const timing = {duration:uiDuration('--enter'),easing:uiEase}
  const reduced = reducedUI.matches
  const lift = uiStyle.getPropertyValue('--lift').trim()
  main.animate(reduced ? reducedFrames : [
   {opacity:0,transform:'translateY('+lift+')'}, {opacity:1,transform:'none'}
  ], {...timing,id:'page-in'})
  const start = previous.getBoundingClientRect()
  const end = marker.getBoundingClientRect()
  if (!end.width) return
  const dx = start.left - end.left
  marker.animate(reduced ? reducedFrames : [
   {transform:'translateX('+dx+'px) scaleX('+start.width/end.width+')'},
   {transform:'none'}
  ], {...timing,id:'current-line'})
 }

 if ('onpagereveal' in window) {
  addEventListener('pagereveal', event => {
   if (!event.viewTransition) enter(false)
  })
 } else {
  enter(false)
  addEventListener('pageshow', event => { if (event.persisted) enter(true) })
 }
}
setupNavigation()

// Keep native summary semantics and let rapid presses reverse the current motion.
if (Element.prototype.animate && !(CSS.supports('interpolate-size:allow-keywords') &&
 CSS.supports('selector(details::details-content)'))) {
 for (const panel of document.querySelectorAll('details')) {
  const summary = panel.querySelector('summary')
  let animation
  summary.addEventListener('click', event => {
   if (event.defaultPrevented || reducedUI.matches) return
   event.preventDefault()
   if (animation) {
    animation.reverse()
    return
   }
   const opening = !panel.open
   const start = panel.offsetHeight
   panel.open = opening
   const end = panel.offsetHeight
   panel.open = true
   panel.style.overflow = 'clip'
   animation = panel.animate([{height:start+'px'},{height:end+'px'}], {
    duration:uiDuration(opening ? '--enter' : '--exit'),easing:uiEase
   })
   animation.onfinish = () => {
    panel.open = animation.playbackRate > 0 ? opening : !opening
    panel.style.overflow = ''
    animation = null
   }
  })
 }
}
