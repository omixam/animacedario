// Run from the repository root and open the printed loopback URL in a fresh tab.
// The probe is injected into the test server's responses only.
const http = require('node:http')
const fs = require('node:fs')
const assert = require('node:assert/strict')

function probe() {
  let native = false
  addEventListener('pagereveal', event => {
    event.viewTransition?.ready.then(() => { native = true }, () => {})
  })
  addEventListener('pageshow', async event => {
    const number = Number(await (await fetch('/step', {cache:'no-store'})).text())
    const effects = new Set()
    const sample = () => {
      for (const animation of document.getAnimations()) {
        effects.add(animation.animationName || animation.id)
      }
    }
    for (let n = 0; n < 20; n++) {
      sample()
      await new Promise(resolve => setTimeout(resolve, 16))
    }
    const nav = document.querySelectorAll('.sections a')
    const bounds = nav[1].getBoundingClientRect()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const report = {
      number, page:location.pathname, cached:event.persisted, native, reduced,
      fade:effects.has('page-in'),
      marker:effects.has('current-line') || [...effects].some(name => name?.includes('current-line')),
      x:bounds.x, y:bounds.y
    }
    await fetch('/report', {method:'POST', body:JSON.stringify(report)})
    native = false
    if (number === 0) nav[1].click()
    if (number === 1) nav[0].click()
    if (number === 2) history.back()
    if (number === 3) history.forward()
  })
}

const reports = []
const server = http.createServer((req, res) => {
  if (req.url === '/step') return res.end(String(reports.length))
  if (req.url === '/report' && req.method === 'POST') {
    let body = ''
    req.on('data', part => { body += part })
    req.on('end', () => {
      reports.push(JSON.parse(body))
      res.end('ok')
      if (reports.length === 5) {
        server.close()
        console.table(reports)
        assert.deepEqual(reports.map(row => row.page), ['/', '/skill/', '/', '/skill/', '/'])
        for (const row of reports.slice(1)) {
          assert(row.fade, 'Falta el fundido de página')
          if (!row.reduced) assert(row.marker, 'Falta el desplazamiento del subrayado')
          assert(Math.abs(reports[0].x - row.x) < 1 && Math.abs(reports[0].y - row.y) < 1,
            'La navegación cambia de posición')
        }
      }
    })
    return
  }
  const file = req.url === '/' ? 'docs/index.html' : req.url === '/skill/' ? 'docs/skill/index.html' : null
  if (!file) { res.writeHead(404); res.end(); return }
  res.setHeader('content-type','text/html; charset=utf-8')
  res.end(fs.readFileSync(file, 'utf8').replace('<style>', '<script>('+probe.toString()+')()</script><style>'))
})
server.listen(0, '127.0.0.1', () => {
  console.log('http://127.0.0.1:'+server.address().port+'/')
})
