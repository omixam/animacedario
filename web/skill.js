const motion = document.querySelector('#motion')
const toggle = document.querySelector('#toggle')
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches
let position = 1100
let previous = 0

function renderExample() {
  toggle.textContent = playing ? 'Pausar' : 'Reproducir'
  preview(motion, 16, position, 2000)
}
function step(now) {
  position = (position + Math.min(now - previous, 60)) % 2380
  previous = now
  if (playing) {
    renderExample()
    requestAnimationFrame(step)
  }
}
toggle.onclick = () => {
  playing = !playing
  renderExample()
  if (playing) requestAnimationFrame(step)
}
window.addEventListener('resize', renderExample)
renderExample()
if (playing) requestAnimationFrame(step)

const copyCommand = document.querySelector('#copy-command')
copyCommand.onclick = async () => {
  const cmd = document.querySelector('#command').textContent
  try {
    await navigator.clipboard.writeText(cmd)
    copyCommand.textContent = 'Copiado ✓'
    setTimeout(() => {copyCommand.textContent = 'Copiar'}, 1800)
  } catch {
    window.prompt('Copia el comando', cmd)
  }
}
