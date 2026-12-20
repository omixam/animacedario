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

// Keep the native summary and animate the answer at its measured height.
function setupDisclosure(panel) {
  const summary = panel.querySelector('summary')
  const closedLabel = summary.textContent
  const openLabel = summary.dataset.openLabel
  const body = panel.querySelector('.disclosure-body')
  const text = body.querySelector('.disclosure-text')
  const style = getComputedStyle(panel)
  const easing = style.getPropertyValue('--disclosure-ease').trim()
  const openingTime = parseFloat(style.getPropertyValue('--disclosure-open'))
  const closingTime = parseFloat(style.getPropertyValue('--disclosure-close'))
  let expanded = panel.open
  let heightMotion
  let textMotion

  panel.classList.add('disclosure-ready')
  function updateExpanded(open) {
    expanded = open
    panel.dataset.expanded = String(open)
    if (openLabel) {
      const label = open ? openLabel : closedLabel
      if (summary.textContent !== label) summary.textContent = label
    }
  }
  updateExpanded(panel.open)

  function settle() {
    panel.open = expanded
    heightMotion?.cancel()
    textMotion?.cancel()
    heightMotion = textMotion = null
    delete panel.dataset.moving
  }

  summary.addEventListener('click', event => {
    if (event.defaultPrevented) return
    event.preventDefault()

    const wasOpen = panel.open
    const startHeight = wasOpen ? parseFloat(getComputedStyle(body).height) : 0
    const currentText = getComputedStyle(text)
    const startOpacity = wasOpen ? currentText.opacity : 0
    const startTransform = wasOpen ? currentText.transform : 'translateY(-5px)'
    updateExpanded(!expanded)

    if (reducedUI.matches) {
      settle()
      return
    }

    heightMotion?.cancel()
    textMotion?.cancel()
    panel.open = true
    panel.dataset.moving = ''
    const fullHeight = parseFloat(getComputedStyle(text).height)
    const endHeight = expanded ? fullHeight : 0
    const fullDuration = expanded ? openingTime : closingTime
    const fraction = Math.min(1, Math.abs(endHeight - startHeight) / (fullHeight || 1))
    const duration = Math.max(100, fullDuration * fraction)
    const timing = { duration, easing, fill: 'both' }

    heightMotion = body.animate([
      { height: `${startHeight}px` }, { height: `${endHeight}px` }
    ], timing)
    textMotion = text.animate([
      { opacity: startOpacity, transform: startTransform },
      { opacity: expanded ? 1 : 0, transform: expanded ? 'translateY(0)' : 'translateY(-5px)' }
    ], timing)
    const currentMotion = heightMotion
    currentMotion.onfinish = () => {
      if (heightMotion === currentMotion) settle()
    }
  }, { capture: true })

  // Keep the native state in sync if the browser opens an answer itself.
  panel.addEventListener('toggle', () => {
    if (heightMotion && panel.open) return
    updateExpanded(panel.open)
    if (heightMotion) settle()
  })
  disclosureStates.set(panel, open => {
    updateExpanded(open)
    settle()
  })
  window.addEventListener('resize', () => { if (heightMotion) settle() })
  reducedUI.addEventListener('change', event => { if (event.matches && heightMotion) settle() })
}
const disclosureStates = new WeakMap()
function setDisclosure(panel, open) {
  const update = disclosureStates.get(panel)
  if (update) update(open)
  else panel.open = open
}
for (const panel of document.querySelectorAll('details')) {
  if (panel.querySelector('.disclosure-body') && Element.prototype.animate) {
    setupDisclosure(panel)
  } else {
    const summary = panel.querySelector('summary')
    const closedLabel = summary.textContent
    if (summary.dataset.openLabel) {
      panel.addEventListener('toggle', () => {
        summary.textContent = panel.open ? summary.dataset.openLabel : closedLabel
      })
    }
  }
}
