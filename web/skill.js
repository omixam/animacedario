const motion = document.querySelector('#motion')
const toggle = document.querySelector('#toggle')
const modes = document.querySelectorAll('.modes button')
const request = document.querySelector('#request')
const answer = document.querySelector('#answer')
const link = document.querySelector('#example-link')
const exampleContent = document.querySelector('.example-content')
const exampleStage = exampleContent.parentElement
const examples = [
  { question: request.textContent, description: answer.textContent,
    title: link.textContent, href: link.getAttribute('href'), alt: motion.getAttribute('aria-label') },
  { question: '«Haz que las cinco barras suban y bajen en cascada, de izquierda a derecha».',
    description: 'Cada barra empieza un poco después de la anterior. Las cinco vuelven a su altura inicial en el mismo orden.',
    title: 'Stagger · Escalonamiento ↗', href: '../#stagger',
    alt: 'Cinco barras suben y bajan en orden de izquierda a derecha.' },
  { question: '«Se pasa demasiado. Que apenas cruce la línea y tarde lo mismo en volver».',
    description: 'El sobrepaso se reduce del 29 % al 7 % del recorrido. La salida, el destino y la duración se mantienen.',
    title: 'Ver sobrepaso ↗', href: '../#overshoot',
    alt: 'Arriba, el movimiento original. Abajo, un sobrepaso cuatro veces menor en el mismo tiempo.' },
  { question: '«¿Por qué parece que va a tirones? Solo revísalo».',
    description: 'Las dos pausas están programadas. Para detectar tirones reales, mide el tiempo entre fotogramas.',
    title: 'Jank · Falta de fluidez ↗', href: '../#jank',
    alt: 'El punto se queda detenido dos veces y recupera de golpe el recorrido perdido.' }
]
// Let each row take the height of its longest variant at the current width.
function exampleRow(element, field) {
  const values = examples.map((item, index) => {
    const span = document.createElement('span')
    span.textContent = item[field]
    span.setAttribute('aria-hidden', String(index !== 0))
    return span
  })
  element.replaceChildren(...values)
  element.classList.add('variants')
  return index => values.forEach((value, j) => value.setAttribute('aria-hidden', String(index !== j)))
}
const showQuestion = exampleRow(request, 'question')
const showAnswer = exampleRow(answer, 'description')
const showTitle = exampleRow(link, 'title')
let example = 0
let playing = !reducedUI.matches
let position = 1100
let previous = 0
let frame

// Compare the same trajectory and clock, changing only the excursion.
const sample = document.createElement('canvas')
function compare() {
  const width = Math.round(motion.clientWidth * Math.min(devicePixelRatio, 2))
  if (!width) return
  if (motion.width !== width) {
    motion.width = width
    motion.height = Math.round(width * 4 / 7)
  }
  const ctx = motion.getContext('2d')
  ctx.setTransform(width / 350, 0, 0, width / 350, 0, 0)
  ctx.fillStyle = '#edeae4'
  ctx.fillRect(0, 0, 350, 201)
  const t = Math.min(1, position / 2000)
  const opacity = 1 - smooth(clamp((position - 2140) / 240))
  for (const [j, amount] of [1, .25].entries()) {
    const y = 52 + j * 96
    ctx.fillStyle = '#393731'
    ctx.font = '14px OpenMono, monospace'
    ctx.fillText(j ? 'Después' : 'Antes', 2, y + 5)
    ctx.save()
    ctx.beginPath()
    ctx.rect(66, y - 46, 284, 92)
    ctx.clip()
    const layers = opacity < 1 ? [[0, 1], [t, opacity]] : [[t, 1]]
    for (const [phase, alpha] of layers) {
      draw(sample, 16, phase, amount, width)
      ctx.globalAlpha = alpha
      ctx.drawImage(sample, 46, y - 81, 284, 162)
    }
    ctx.restore()
  }
}
function updateToggle() {
  const title = playing ? 'Pausar' : 'Reproducir'
  toggle.querySelector('span').textContent = title
  toggle.querySelector('path').setAttribute('d', playing ? 'M8 5V19M16 5V19' : 'M6 4L20 12 6 20Z')
  toggle.setAttribute('aria-label', title)
  toggle.title = title
}
updateToggle()
function renderExample() {
  if (example === 2) compare()
  else preview(motion, example === 3 ? 61 : example === 0 ? 16 : 0, position, 2000)
}
function step(now) {
  position = (position + Math.min(now - previous, 60)) % (example === 1 ? 2000 : 2380)
  previous = now
  renderExample()
  frame = requestAnimationFrame(step)
}
// A single clipped layer keeps the labels readable wherever the pill passes.
const modeGroup = modes[0].parentElement
const modeIndicator = document.createElement('div')
modeIndicator.className = 'mode-indicator'
modeIndicator.setAttribute('aria-hidden', 'true')
const indicatorLabels = Array.from(modes, button => {
  const label = document.createElement('span')
  label.textContent = button.textContent
  modeIndicator.append(label)
  return label
})
let indicatorMotion
function updateIndicator(animate = false) {
  if (!modeGroup.classList.contains('has-indicator')) return

  const bounds = modeGroup.getBoundingClientRect()
  const areas = Array.from(modes, (button, index) => {
    const rect = button.getBoundingClientRect()
    const area = {
      left: rect.left - bounds.left, top: rect.top - bounds.top,
      width: rect.width, height: rect.height
    }
    const label = indicatorLabels[index]
    for (const [property, value] of Object.entries(area)) label.style[property] = value + 'px'
    return area
  })
  const { left, top, width, height } = areas[example]
  const target = `inset(${top}px ${bounds.width - left - width}px ${bounds.height - top - height}px ${left}px round 20px)`
  const start = getComputedStyle(modeIndicator).clipPath
  indicatorMotion?.cancel()
  modeIndicator.style.clipPath = target

  if (animate && !reducedUI.matches && modeIndicator.animate && start !== target) {
    indicatorMotion = modeIndicator.animate([
      { clipPath: start }, { clipPath: target }
    ], { duration: 340, easing: 'cubic-bezier(.25,.8,.25,1)' })
  }
}
if (CSS.supports('clip-path', 'inset(0 round 20px)')) {
  modeGroup.append(modeIndicator)
  modeGroup.classList.add('has-indicator')
  updateIndicator()
  const observer = new ResizeObserver(() => updateIndicator())
  observer.observe(modeGroup)
  modes.forEach(button => observer.observe(button))
  document.fonts.ready.then(() => updateIndicator())
}

// Preserve the visible content and the current frame during the exit.
let entrance
function slideExample(direction) {
  if (reducedUI.matches || !exampleContent.animate) return

  const outgoing = exampleContent.cloneNode(true)
  outgoing.classList.add('example-exit')
  outgoing.inert = true
  outgoing.setAttribute('aria-hidden', 'true')
  outgoing.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'))
  outgoing.querySelector('canvas').getContext('2d').drawImage(motion, 0, 0)

  // A second selection starts from the position currently on screen.
  const style = getComputedStyle(exampleContent)
  const start = style.transform
  const offset = start === 'none' ? 0 : new DOMMatrixReadOnly(start).m41
  entrance?.cancel()
  exampleStage.prepend(outgoing)

  const distance = (exampleContent.clientWidth + 24) * direction
  const timing = { duration: 340, easing: 'cubic-bezier(.25,.8,.25,1)' }
  const exit = outgoing.animate([
    { transform: start },
    { transform: `translateX(${-distance}px)` }
  ], { ...timing, fill: 'both' })
  exit.onfinish = () => outgoing.remove()

  entrance = exampleContent.animate([
    { transform: `translateX(${offset + distance}px)` },
    { transform: 'translateX(0)' }
  ], timing)
}
function clearExampleSlide() {
  entrance?.cancel()
  exampleStage.querySelectorAll('.example-exit').forEach(element => {
    element.getAnimations().forEach(animation => animation.cancel())
    element.remove()
  })
}
modes.forEach((button, index) => {
  button.onclick = () => {
    if (index === example) return
    slideExample(Math.sign(index - example))
    example = index
    modes.forEach((item, j) => item.setAttribute('aria-pressed', String(index === j)))
    updateIndicator(true)
    const item = examples[index]
    showQuestion(index)
    showAnswer(index)
    showTitle(index)
    link.href = item.href
    motion.setAttribute('aria-label', item.alt)
    position = playing ? 0 : 1100
    renderExample()
  }
})
toggle.onclick = () => {
  playing = !playing
  updateToggle()
  previous = performance.now()
  cancelAnimationFrame(frame)
  renderExample()
  if (playing) frame = requestAnimationFrame(step)
}
reducedUI.addEventListener('change', event => {
  if (event.matches) {
    clearExampleSlide()
    updateIndicator()
    if (playing) toggle.click()
  }
})
window.addEventListener('resize', () => {
  clearExampleSlide()
  renderExample()
})
document.fonts.ready.then(renderExample)
if (playing) frame = requestAnimationFrame(step)

const copyCommand = document.querySelector('#copy-command')
const command = document.querySelector('#command')
const globalScope = document.querySelector('#global')
let copyTimer
function updateCommand() {
  const agent = document.querySelector('input[name="agent"]:checked').value
  const global = globalScope.checked
  const shared = agent !== 'claude-code'
  const path = (global ? '~/' : '') + (shared ? '.agents' : '.claude') + '/skills/'
  // Keep flags intact on screen and plain spaces in the clipboard.
  const parts = ['npx', '--yes', 'skills', 'add', 'omixam/animacedario',
    '--skill', 'animacedario', '--agent', agent]
  if (global) parts.push('--global')
  parts.push('--yes')
  command.replaceChildren(...parts.flatMap((part, index) => {
    const token = document.createElement('span')
    token.textContent = part
    return index ? [' ', token] : [token]
  }))
  document.querySelector('#destination').textContent =
    (global ? 'Ejecuta el comando desde cualquier carpeta. ' : 'Ejecútalo desde la raíz del proyecto. ') +
    (shared ? 'Codex y Cursor comparten ' : 'Claude Code usa ') + path
  clearTimeout(copyTimer)
  copyCommand.textContent = 'Copiar'
}
document.querySelectorAll('input[name="agent"], #global').forEach(input => {
  input.addEventListener('change', updateCommand)
})
window.addEventListener('pageshow', updateCommand)
updateCommand()
copyCommand.onclick = async () => {
  const cmd = command.textContent
  try {
    await navigator.clipboard.writeText(cmd)
    if (cmd !== command.textContent) return
    clearTimeout(copyTimer)
    copyCommand.textContent = 'Copiado ✓'
    copyTimer = setTimeout(() => {copyCommand.textContent = 'Copiar'}, 1800)
  } catch {
    window.prompt('Copia el comando', cmd)
  }
}

// Las dos flechas del trazado están separadas 18 px. Al terminar coinciden.
const downloadArrow = document.querySelector('.download-icon path')
let drop
downloadArrow.closest('a').addEventListener('click', () => {
  if (reducedUI.matches || !downloadArrow.animate || drop?.playState === 'running') return
  drop = downloadArrow.animate([
    {transform:'translateY(0)', easing:'cubic-bezier(.45,0,.8,.5)'},
    {transform:'translateY(9px)', offset:.4, easing:'cubic-bezier(.16,.8,.32,1)'},
    {transform:'translateY(19px)', offset:.78, easing:'ease-out'},
    {transform:'translateY(18px)'}
  ], 300)
})
reducedUI.addEventListener('change', () => drop?.cancel())

// Keep the native summary and animate the answer at its measured height.
function setupDisclosure(panel) {
  const summary = panel.querySelector('summary')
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
  panel.dataset.expanded = String(expanded)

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
    const startHeight = wasOpen ? body.getBoundingClientRect().height : 0
    const currentText = getComputedStyle(text)
    const startOpacity = wasOpen ? currentText.opacity : 0
    const startTransform = wasOpen ? currentText.transform : 'translateY(-5px)'
    expanded = !expanded
    panel.dataset.expanded = String(expanded)

    if (reducedUI.matches) {
      settle()
      return
    }

    heightMotion?.cancel()
    textMotion?.cancel()
    panel.open = true
    panel.dataset.moving = ''
    const fullHeight = text.getBoundingClientRect().height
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
    heightMotion.onfinish = settle
  }, { capture: true })

  // Keep the native state in sync if the browser opens an answer itself.
  panel.addEventListener('toggle', () => {
    if (heightMotion) return
    expanded = panel.open
    panel.dataset.expanded = String(expanded)
  })
  window.addEventListener('resize', () => { if (heightMotion) settle() })
  reducedUI.addEventListener('change', event => { if (event.matches && heightMotion) settle() })
}
if (Element.prototype.animate) {
  document.querySelectorAll('.try details').forEach(setupDisclosure)
}
