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
const command = document.querySelector('#command')
const globalScope = document.querySelector('#global')
let copyTimer
function updateCommand() {
  const agent = document.querySelector('input[name="agent"]:checked').value
  const global = globalScope.checked
  const shared = agent !== 'claude-code'
  const path = (global ? '~/' : '') + (shared ? '.agents' : '.claude') + '/skills/'
  command.textContent = 'npx --yes skills add omixam/animacedario --skill vocabulario-animacion --agent ' +
    agent + (global ? ' --global' : '') + ' --yes'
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
