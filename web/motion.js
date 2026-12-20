// Some engines support named transitions within a document only.
// Keep native links, history, scroll restoration and the browser's page cache.
const reducedUI = matchMedia('(prefers-reduced-motion: reduce)')
const uiStyle = getComputedStyle(document.documentElement)
const uiDuration = name => parseFloat(uiStyle.getPropertyValue(name))
const uiEase = uiStyle.getPropertyValue('--ease-out').trim()

// Each player retains the same SVG paths and changes only its playback state.
function createPlaybackControl(button, visibleLabel = false) {
  button.classList.add('playback-toggle')
  const icon = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path class="pause-left" d="M8 5 L8 12 L8 19"/><path class="pause-right" d="M16 5 L16 12 L16 19"/></svg>'
  const label = visibleLabel
    ? '<span class="toolbar-label" aria-hidden="true"><span class="pause-label">Pausar</span><span class="play-label">Reproducir</span></span>'
    : '<span class="playback-label" aria-hidden="true"></span>'
  button.innerHTML = icon + label
  const paths = button.querySelectorAll('path')
  const hiddenLabel = button.querySelector('.playback-label')
  const stopMotion = () => button.getAnimations?.({subtree:true}).forEach(animation => animation.cancel())
  reducedUI.addEventListener('change', event => { if (event.matches) stopMotion() })

  return paused => {
    const state = String(paused)
    if (button.dataset.paused === state) return
    const title = paused ? 'Reproducir' : 'Pausar'
    button.dataset.paused = state
    button.setAttribute('aria-label', title)
    button.title = title
    if (hiddenLabel) hiddenLabel.textContent = title
    // SVG attributes also supply the final state if CSS path interpolation is unavailable.
    paths[0].setAttribute('d', paused ? 'M7 5 L7 12 L7 19' : 'M8 5 L8 12 L8 19')
    paths[1].setAttribute('d', paused ? 'M7 5 L19 12 L7 19' : 'M16 5 L16 12 L16 19')
    if (reducedUI.matches) stopMotion()
  }
}

// Clipboard confirmation is shared by the prompt and installation command.
function createCopyControl(button, holdDuration, fallbackTitle) {
  const idleCaption = button.textContent.trim()
  const checkMarkup = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M5 12l4 4 10-10"/></svg>'
  const label = document.createElement('span')
  label.className = 'copy-label'
  label.textContent = idleCaption
  button.classList.add('copy-feedback')
  button.replaceChildren(label)
  button.dataset.copied = 'false'
  let copied = false
  let outgoing
  let motions = []
  let request
  let timer

  function clearMotion() {
    motions.forEach(animation => animation.cancel())
    motions = []
    outgoing?.remove()
    outgoing = null
  }

  function pose(element) {
    const style = getComputedStyle(element)
    return { opacity: style.opacity, transform: style.transform }
  }

  function show(next, animate = true) {
    if (copied === next) {
      if (!animate) clearMotion()
      return
    }

    const caption = next ? 'Copiado' : idleCaption
    const direction = next ? 1 : -1
    const enabled = animate && !reducedUI.matches && label.animate && button.getClientRects().length
    const previousStyle = enabled ? pose(label) : null
    const nextStyle = enabled && outgoing?.dataset.caption === caption
      ? pose(outgoing) : { opacity: 0, transform: `translateY(${direction * 6}px)` }

    clearMotion()
    if (enabled) {
      outgoing = document.createElement('span')
      outgoing.className = 'copy-label copy-label-exit'
      outgoing.setAttribute('aria-hidden', 'true')
      outgoing.dataset.caption = copied ? 'Copiado' : idleCaption
      if (copied) outgoing.innerHTML = checkMarkup
      button.append(outgoing)
    }

    copied = next
    button.dataset.copied = String(copied)
    button.setAttribute('aria-label', caption)
    label.textContent = caption
    if (copied) label.insertAdjacentHTML('beforeend', checkMarkup)
    if (!enabled) return

    const exitLabel = outgoing
    const exit = exitLabel.animate([
      previousStyle, { opacity: 0, transform: `translateY(${direction * -6}px)` }
    ], { duration: 140, easing: 'ease-out', fill: 'both' })
    exit.onfinish = () => {
      if (outgoing === exitLabel) {
        outgoing.remove()
        outgoing = null
      }
    }
    const enter = label.animate([
      nextStyle, { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 210, delay: 45, easing: uiEase, fill: 'backwards' })
    motions = [exit, enter]
    if (copied) {
      const check = label.querySelector('path')
      motions.push(check.animate([
        { strokeDashoffset: 1 }, { strokeDashoffset: 0 }
      ], { duration: 160, delay: 100, easing: uiEase, fill: 'backwards' }))
    }
  }

  function reset(animate = true) {
    clearTimeout(timer)
    request = null
    show(false, animate)
  }

  async function copy(value) {
    clearTimeout(timer)
    const pending = request = Symbol()
    try {
      await navigator.clipboard.writeText(value)
      if (request !== pending) return
      show(true)
      timer = setTimeout(reset, holdDuration)
    } catch {
      if (request !== pending) return
      reset()
      window.prompt(fallbackTitle, value)
    }
  }

  reducedUI.addEventListener('change', event => { if (event.matches) clearMotion() })
  return { copy, reset }
}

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

// A clipped layer carries the light labels wherever the active pill travels.
function createSelectionIndicator(group, items, initialIndex, radius) {
  if (!CSS.supports('clip-path', 'inset(0 round 20px)')) return { select() {} }

  const indicator = document.createElement('div')
  indicator.className = 'mode-indicator'
  indicator.setAttribute('aria-hidden', 'true')
  const labels = Array.from(items, item => {
    const label = document.createElement('span')
    label.textContent = item.textContent.trim()
    indicator.append(label)
    return label
  })
  let selected = initialIndex
  let animation
  group.append(indicator)
  group.classList.add('has-indicator')

  function update(animate = false) {
    const bounds = group.getBoundingClientRect()
    const areas = Array.from(items, (item, index) => {
      const rect = item.getBoundingClientRect()
      const area = {
        left: rect.left - bounds.left, top: rect.top - bounds.top,
        width: rect.width, height: rect.height
      }
      const label = labels[index]
      const style = getComputedStyle(item)
      for (const [property, value] of Object.entries(area)) label.style[property] = value + 'px'
      for (const property of ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing']) {
        label.style[property] = style[property]
      }
      return area
    })
    const { left, top, width, height } = areas[selected]
    const target = `inset(${top}px ${bounds.width - left - width}px ${bounds.height - top - height}px ${left}px round ${radius}px)`
    const start = getComputedStyle(indicator).clipPath
    animation?.cancel()
    indicator.style.clipPath = target

    if (animate && !reducedUI.matches && indicator.animate && start !== target) {
      animation = indicator.animate([
        { clipPath: start }, { clipPath: target }
      ], { duration: 340, easing: 'cubic-bezier(.25,.8,.25,1)' })
    }
  }

  update()
  const observer = new ResizeObserver(() => update())
  observer.observe(group)
  Array.from(items).forEach(item => observer.observe(item))
  document.fonts.ready.then(() => update())
  reducedUI.addEventListener('change', event => { if (event.matches) update() })

  return {
    select(index) {
      if (index < 0 || index === selected) return
      selected = index
      update(true)
    }
  }
}
